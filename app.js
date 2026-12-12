const config = window.BOARD_SUPABASE_CONFIG;
const { createClient } = window.supabase || {};

const form = document.querySelector('#post-form');
const authForm = document.querySelector('#auth-form');
const authorInput = document.querySelector('#author');
const messageInput = document.querySelector('#message');
const charCount = document.querySelector('#char-count');
const formStatus = document.querySelector('#form-status');
const authStatus = document.querySelector('#auth-status');
const signOutButton = document.querySelector('#sign-out-button');
const submitButton = form.querySelector('[type="submit"]');
const postList = document.querySelector('#post-list');
const emptyState = document.querySelector('#empty-state');
const postCount = document.querySelector('#post-count');
const authButtons = [...authForm.querySelectorAll('[data-auth-action]')];

let currentUser = null;
let posts = [];
let supabaseClient = null;

function setFormStatus(message, isError = false) {
  formStatus.textContent = message;
  formStatus.classList.toggle('is-error', isError);
}

function setAuthStatus(message, isError = false) {
  authStatus.textContent = message;
  authStatus.classList.toggle('is-error', isError);
}

function updateAuthUI() {
  const signedIn = Boolean(currentUser);
  authorInput.disabled = !signedIn;
  messageInput.disabled = !signedIn;
  submitButton.disabled = !signedIn;
  authForm.hidden = signedIn;
  signOutButton.hidden = !signedIn;
  if (signedIn) setAuthStatus(`${currentUser.email} でログイン中です。`);
  renderPosts();
}

function formatDate(value) {
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(value));
}

function renderPosts() {
  postList.replaceChildren();

  for (const post of posts) {
    const card = document.createElement('article');
    card.className = 'post-card';

    const top = document.createElement('div');
    top.className = 'post-top';
    const avatar = document.createElement('span');
    avatar.className = 'avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = [...post.author.trim()][0] || '？';

    const meta = document.createElement('div');
    meta.className = 'post-meta';
    const author = document.createElement('p');
    author.className = 'post-author';
    author.textContent = post.author;
    const date = document.createElement('time');
    date.className = 'post-date';
    date.dateTime = post.created_at;
    date.textContent = formatDate(post.created_at);
    meta.append(author, date);

    top.append(avatar, meta);
    if (currentUser?.id === post.user_id) {
      const deleteButton = document.createElement('button');
      deleteButton.className = 'delete-button';
      deleteButton.type = 'button';
      deleteButton.textContent = '削除';
      deleteButton.setAttribute('aria-label', `${post.author}さんの投稿を削除`);
      deleteButton.addEventListener('click', () => deletePost(post.id, deleteButton));
      top.append(deleteButton);
    }

    const message = document.createElement('p');
    message.className = 'post-message';
    message.textContent = post.message;

    card.append(top, message);
    postList.append(card);
  }

  postCount.textContent = String(posts.length);
  emptyState.hidden = posts.length > 0;
}

async function loadPosts() {
  const { data, error } = await supabaseClient
    .from('posts')
    .select('id,user_id,author,message,created_at')
    .order('created_at', { ascending: false });

  if (error) {
    setFormStatus('投稿を読み込めませんでした。時間をおいて再読み込みしてください。', true);
    console.error('Could not load posts:', error);
    return;
  }

  posts = data;
  renderPosts();
}

async function deletePost(id, button) {
  if (!currentUser || button.disabled) return;
  button.disabled = true;
  const { error } = await supabaseClient.from('posts').delete().eq('id', id);
  if (error) {
    button.disabled = false;
    setFormStatus('投稿を削除できませんでした。', true);
    console.error('Could not delete post:', error);
    return;
  }
  posts = posts.filter((post) => post.id !== id);
  renderPosts();
  setFormStatus('投稿を削除しました。');
}

authForm.addEventListener('click', (event) => {
  const button = event.target.closest('[data-auth-action]');
  if (button) authForm.dataset.pendingAction = button.dataset.authAction;
});

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const action = authForm.dataset.pendingAction || 'signin';
  delete authForm.dataset.pendingAction;
  const email = authForm.elements.email.value.trim();
  const password = authForm.elements.password.value;

  authButtons.forEach((button) => { button.disabled = true; });
  setAuthStatus(action === 'signup' ? 'アカウントを作成しています…' : 'ログインしています…');
  const result = action === 'signup'
    ? await supabaseClient.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin + window.location.pathname },
    })
    : await supabaseClient.auth.signInWithPassword({ email, password });
  authButtons.forEach((button) => { button.disabled = false; });

  if (result.error) {
    setAuthStatus(result.error.message, true);
    return;
  }

  if (action === 'signup' && !result.data.session) {
    setAuthStatus('確認メールを送信しました。メール内のリンクを開いてからログインしてください。');
    return;
  }
  currentUser = result.data.user;
  updateAuthUI();
  await loadPosts();
});

signOutButton.addEventListener('click', async () => {
  signOutButton.disabled = true;
  const { error } = await supabaseClient.auth.signOut();
  signOutButton.disabled = false;
  if (error) {
    setAuthStatus('ログアウトできませんでした。', true);
    return;
  }
  currentUser = null;
  updateAuthUI();
  setAuthStatus('ログアウトしました。投稿を見るにはログインしてください。');
});

messageInput.addEventListener('input', () => {
  charCount.textContent = `${messageInput.value.length} / 500`;
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setFormStatus('');
  const author = authorInput.value.trim();
  const message = messageInput.value.trim();
  if (!currentUser) {
    setFormStatus('投稿するにはログインしてください。', true);
    return;
  }
  if (!author || !message) {
    setFormStatus('お名前とメッセージを入力してください。', true);
    return;
  }

  submitButton.disabled = true;
  const { data, error } = await supabaseClient.from('posts').insert({
    user_id: currentUser.id,
    author,
    message,
  }).select('id,user_id,author,message,created_at').single();
  submitButton.disabled = false;

  if (error) {
    setFormStatus('投稿できませんでした。ログイン状態を確認してください。', true);
    console.error('Could not create post:', error);
    return;
  }

  posts = [data, ...posts];
  form.reset();
  charCount.textContent = '0 / 500';
  renderPosts();
  setFormStatus('投稿しました。');
});

if (!config || !createClient) {
  setAuthStatus('掲示板の設定を読み込めませんでした。管理者にお問い合わせください。', true);
  authForm.hidden = true;
} else {
  supabaseClient = createClient(config.url, config.publishableKey);
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user ?? null;
    updateAuthUI();
  });
  supabaseClient.auth.getSession().then(async ({ data, error }) => {
    if (error) setAuthStatus('ログイン状態を確認できませんでした。', true);
    currentUser = data.session?.user ?? null;
    updateAuthUI();
    await loadPosts();
  });
  supabaseClient
    .channel('shared-posts')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => loadPosts())
    .subscribe();
}
