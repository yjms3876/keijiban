const STORAGE_KEY = 'minna-board-posts-v1';

const form = document.querySelector('#post-form');
const authorInput = document.querySelector('#author');
const messageInput = document.querySelector('#message');
const charCount = document.querySelector('#char-count');
const formStatus = document.querySelector('#form-status');
const postList = document.querySelector('#post-list');
const emptyState = document.querySelector('#empty-state');
const postCount = document.querySelector('#post-count');

function readPosts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((post) => (
      post && typeof post.id === 'string' && typeof post.author === 'string'
      && typeof post.message === 'string' && Number.isFinite(post.createdAt)
    )) : [];
  } catch {
    return [];
  }
}

let posts = readPosts();

function savePosts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    return true;
  } catch {
    formStatus.textContent = '保存できませんでした。ブラウザーの保存容量をご確認ください。';
    return false;
  }
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(timestamp));
}

function renderPosts() {
  postList.replaceChildren();
  const sortedPosts = [...posts].sort((a, b) => b.createdAt - a.createdAt);

  for (const post of sortedPosts) {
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
    const date = document.createElement('p');
    date.className = 'post-date';
    date.dateTime = new Date(post.createdAt).toISOString();
    date.textContent = formatDate(post.createdAt);
    meta.append(author, date);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = '削除';
    deleteButton.setAttribute('aria-label', `${post.author}さんの投稿を削除`);
    deleteButton.addEventListener('click', () => deletePost(post.id));

    const message = document.createElement('p');
    message.className = 'post-message';
    message.textContent = post.message;

    top.append(avatar, meta, deleteButton);
    card.append(top, message);
    postList.append(card);
  }

  postCount.textContent = String(posts.length);
  emptyState.hidden = posts.length > 0;
}

function deletePost(id) {
  posts = posts.filter((post) => post.id !== id);
  if (savePosts()) renderPosts();
}

messageInput.addEventListener('input', () => {
  charCount.textContent = `${messageInput.value.length} / 500`;
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  formStatus.textContent = '';
  const author = authorInput.value.trim();
  const message = messageInput.value.trim();

  if (!author || !message) {
    formStatus.textContent = 'お名前とメッセージを入力してください。';
    return;
  }

  posts.push({
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    author,
    message,
    createdAt: Date.now(),
  });

  if (savePosts()) {
    form.reset();
    charCount.textContent = '0 / 500';
    renderPosts();
    formStatus.textContent = '投稿しました。';
  }
});

renderPosts();
