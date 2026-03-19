# Infrastructure Rules

pnpm workspace + Vercel + Supabase によるインフラ規約。

---

## monorepo 構成

pnpm workspace で管理。`apps/` 配下にアプリを配置する。

```
project-root/
├── apps/webapp/         # Next.js App Router アプリ
├── pnpm-workspace.yaml
├── biome.json           # 共有 lint/format 設定
└── package.json         # workspace scripts
```

---

## デプロイ

| 環境 | トリガー | プラットフォーム |
|---|---|---|
| Preview | PR 作成 / 更新 | Vercel（自動生成、PR ごとに一意の URL） |
| Production | main ブランチへの push | Vercel（自動デプロイ） |

### Vercel 設定

- Framework Preset: Next.js
- Root Directory: `apps/webapp`
- Install Command: `pnpm install --frozen-lockfile`

---

## データベース

- **Supabase** PostgreSQL
- **Prisma** でスキーマ管理。`prisma/schema.prisma` をソース・オブ・トゥルースとする
- ORM 型 ↔ ドメインモデル変換は infrastructure 層が担当（`architecture.md` 参照）

### ローカル開発環境

開発中は **Supabase CLI によるローカル Supabase** を使用する。

```bash
supabase start          # ローカル Supabase 起動（Docker）
prisma migrate dev      # マイグレーション作成 & ローカル DB に適用
```

`supabase start` で起動すると、接続情報（DB URL 等）が表示される。これを `apps/webapp/.env.local` に設定する。

### スキーマ変更のルール

DB スキーマの変更は **必ず `prisma migrate dev` 経由** で行うこと。`prisma db push` は使用禁止。

---

## 外部 API 依存の扱い

外部 API（LLM 等）に依存する Gateway は、**必ず Stub 実装を用意する。**

### ルール

1. **Gateway interface に対して、本番実装と Stub 実装の 2 つを作る**
2. **Composition Root（`composition.ts`）で環境変数に応じて注入先を切り替える**
   - 環境変数が設定済み → 本番実装を注入
   - 環境変数が未設定 → Stub 実装を注入
3. **Stub 実装はテスト可能な固定値を返す**（下流の処理が正常に完了する値）

### 環境変数の配置

| ファイル | 内容 | Git 管理 |
|---|---|---|
| `apps/webapp/.env.local` | Supabase 接続情報 + API キー（開発者ごと） | `.gitignore` |
| `apps/webapp/.env.test` | テスト用（外部 API キーなし → Stub 動作） | コミット可 |

---

## 初期セットアップ（エンジニア向け）

新プロジェクト作成時のセットアップ手順:

1. リポジトリを clone し `pnpm install`
2. Supabase CLI をインストール: `brew install supabase/tap/supabase`
3. ローカル Supabase を起動: `supabase init && supabase start`
4. `.env.local` を作成し DB_URL を設定:
   ```
   DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
   DIRECT_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
   ```
5. マイグレーション実行: `pnpm db:migrate`
6. 動作確認: `pnpm dev`

### Vercel 連携

1. Vercel にプロジェクトをインポート
2. Root Directory を `apps/webapp` に設定
3. 環境変数に `DATABASE_URL`, `DIRECT_URL` を設定
4. Build Command: `pnpm build:vercel`

---

## CI/CD

GitHub Actions: `pnpm install` → `lint` → `typecheck` → `test`

全パスで PR マージ可能 → main merge で Vercel 自動デプロイ。

---

## セキュリティ

- `.env` / シークレットは **Vercel 環境変数で管理。コミット厳禁**
- サービスロールキーはサーバーサイドのみ使用（`NEXT_PUBLIC_` prefix を付けない）
