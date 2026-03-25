---
allowed-tools: Bash(*), Read, Write, Edit, Glob, Grep, AskUserQuestion
description: GitHub repo URLを教えてもらって、.gitを削除し、別repoにpushするコマンド
---

## タスク

現在のプロジェクトを別の GitHub リポジトリに移行する。テンプレートとしてこのリポジトリを使い、新しいリポジトリにクリーンな状態で push する。
非エンジニアの未セットアップ PC でも動作するよう、前提ツールの確認・インストールから行う。

各ステップで **コマンドの存在確認を行い、未インストールなら案内またはインストールする**。ユーザーには進捗を都度報告し、何をやっているか分かるようにする。

---

### Step 1: Git 確認

`git --version` で確認する。未インストールの場合:

- **Mac**: 「Xcode Command Line Tools をインストールします」と案内し、`xcode-select --install` を実行する。インストール完了後 `git --version` で再確認する
- **Linux**: `sudo apt-get install git` または `sudo yum install git` を案内する
- **Windows (WSL 上)**: `sudo apt-get install git` を案内する

### Step 2: GitHub CLI (gh) 確認

`gh --version` で確認する。未インストールの場合:

- **Mac (Homebrew あり)**: `brew install gh` でインストールする
- **Mac (Homebrew なし)**: 先に Homebrew のインストールを案内する。「Homebrew がインストールされていません。インストールしますか？」とユーザーに確認し、了承を得たら `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"` を実行。その後 `brew install gh` を実行する
- **Linux**: `sudo apt-get install gh` または Homebrew 経由 (`brew install gh`) を案内する

インストール後 `gh --version` で再確認する。

### Step 3: GitHub CLI ログイン

`gh auth status` でログイン状態を確認する。未ログインの場合:

- 「GitHub にログインします。ブラウザが開くので認証を完了してください」と案内する
- `gh auth login --web` を実行する
- アカウントを持っていない場合は「https://github.com/signup でアカウントを作成してから再度このコマンドを実行してください」と案内して **終了する**

### Step 4: 移行先リポジトリの確認

ユーザーに AskUserQuestion で以下を確認する:

- 「移行先の GitHub リポジトリ URL を教えてください（例: https://github.com/your-name/my-new-app）」
- 「まだリポジトリを作成していない場合は、先に作成しますか？」

#### リポジトリを新規作成する場合

1. ユーザーに「リポジトリ名を教えてください（例: my-new-app）」と AskUserQuestion で聞く
2. ユーザーに「Public / Private どちらにしますか？」と AskUserQuestion で聞く
3. `gh repo create {リポジトリ名} --private` または `gh repo create {リポジトリ名} --public` で作成する
4. 作成されたリポジトリの URL を控える

#### 既存リポジトリを指定した場合

- URL から `owner/repo` を抽出する（`https://github.com/owner/repo` または `https://github.com/owner/repo.git` の形式に対応）
- `gh repo view {owner/repo}` でリポジトリの存在とアクセス権を確認する。エラーの場合は原因を報告して **終了する**

### Step 5: 現在の変更の確認

移行前に未コミットの変更がないか確認する:

1. `git status` で状態を確認する
2. 未コミットの変更がある場合は、ユーザーに「未コミットの変更があります。これらの変更も含めて移行しますか？」と AskUserQuestion で確認する
   - 含める場合: そのまま続行（Step 6 で新リポジトリに含まれる）
   - 含めない場合: 「変更を退避またはコミットしてから再度このコマンドを実行してください」と案内して **終了する**

### Step 6: .git の削除と再初期化

1. ユーザーに「これから .git ディレクトリを削除し、新しいリポジトリとして初期化します。この操作は元に戻せません。続行しますか？」と AskUserQuestion で確認する
2. 了承を得たら以下を実行する:

```bash
rm -rf .git
git init
git branch -m main
```

### Step 7: 初期コミットの作成

1. `git add -A` で全ファイルをステージングする
2. 初期コミットを作成する:

```bash
git commit -m "Initial commit from product-starter template"
```

### Step 8: リモート設定と push

1. リモートを追加する:

```bash
git remote add origin https://github.com/{owner}/{repo}.git
```

2. push する:

```bash
git push -u origin main
```

> push が失敗した場合、ネットワークエラーであれば最大4回リトライする（2秒、4秒、8秒、16秒の指数バックオフ）。
> リモートに既にコミットがある場合（README 等）は `git pull origin main --allow-unrelated-histories` でマージしてから再度 push する。

### Step 9: 移行後の確認

1. `gh repo view {owner}/{repo} --web` でブラウザでリポジトリを開く
2. push が成功したか確認する

---

### 完了報告

以下をユーザーに報告する:

- 移行先リポジトリの URL
- push されたブランチ（main）
- 「リポジトリの移行が完了しました」というメッセージ
- 「次のステップとして `/init-pj` で開発環境をセットアップできます」という案内
