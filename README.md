# みんなの掲示板

メールアドレスでログインして投稿する、端末間で投稿を共有できる掲示板です。

## 掲示板を使う

公開ページ: <https://yjms3876.github.io/keijiban/>

### 新規登録・ログイン

1. 掲示板を開き、メールアドレスとパスワードを入力します。
2. 初めて使う場合は「新規登録」を押します。
3. 届いた確認メールのリンクを開いて、メールアドレスを確認します。
4. 掲示板に戻り、同じメールアドレスとパスワードで「ログイン」します。

すでにアカウントがある場合は、手順1のあと「ログイン」を押してください。

### 投稿する

1. ログイン後、「お名前」と「メッセージ」を入力します。
2. 「投稿する」を押します。

お名前は30文字まで、メッセージは500文字まで入力できます。投稿日時は自動で表示されます。投稿はSupabaseに保存され、ほかの端末にも反映されます。

### 投稿を削除する・ログアウトする

- ログイン中は、自分が投稿した内容に「削除」ボタンが表示されます。そのボタンから削除できます。
- ほかの利用者の投稿は削除できません。
- 利用を終えるときは「ログアウト」を押します。

## 運営者向け設定

このサイトはGitHub Pagesで公開し、投稿・認証・リアルタイム同期にSupabaseを使用しています。

- `supabase-config.js` にブラウザー用のProject URLとPublishable keyを設定します。Secret keyや`service_role` keyは公開しないでください。
- SupabaseのSQL Editorで `supabase-schema.sql` を実行すると、投稿テーブル、Row Level Security (RLS) ポリシー、Realtime Publicationを設定できます。
- Supabase AuthenticationでEmail認証とメール確認を有効にします。
- AuthenticationのURL ConfigurationでSite URLとRedirect URLに `https://yjms3876.github.io/keijiban/` を登録します。
- HTML、CSS、JavaScriptなどをGitHubリポジトリのmainブランチへコミットすると、GitHub Pagesに公開されます。

## 主なファイル

- `index.html`: 掲示板画面
- `style.css`: 画面デザイン
- `app.js`: 認証、投稿、削除、リアルタイム同期
- `supabase-config.js`: Supabase接続設定
- `supabase-schema.sql`: Supabaseデータベース設定
