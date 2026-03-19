---
allowed-tools: Bash(*), Read, Write, Edit, Glob, Grep
description: ローカル開発環境を初期化する（DB起動・マイグレーション・シード）
---

## タスク

ローカル開発環境の初期セットアップを行う。

### 前提確認

1. **Docker が起動しているか確認**: `docker info` を実行する。起動していなければ「Docker Desktop を起動してください」と案内して終了する。

2. **Supabase CLI が入っているか確認**: `supabase --version` を実行する。入っていなければ `brew install supabase/tap/supabase` でインストールする。

3. **pnpm install 済みか確認**: `node_modules/` が存在するか確認する。なければ `pnpm install` を実行する。

### セットアップ手順

4. **Supabase 初期化**: `supabase/config.toml` が存在しない場合のみ `supabase init` を実行する（対話プロンプトにはすべて N で回答）。

5. **ポート競合の確認と解決**: `supabase start` を実行する。ポート競合エラーが出た場合は:
   - `supabase/config.toml` 内の全ポートを **+1000** ずつオフセットする（例: 54321 → 55321, 55321 → 56321）
   - 対象ポート: `[api] port`, `[db] port`, `[db] shadow_port`, `[db.pooler] port`, `[studio] port`, `[inbucket] port`, `[analytics] port`, `[edge_runtime] inspector_port`
   - 再度 `supabase start` を試みる。それでも失敗したらさらに +1000 して再試行（最大3回）

6. **`.env.local` の生成**: `apps/webapp/.env.local` を作成する。DB ポートは `supabase/config.toml` の `[db] port` の値を使う。
   ```
   DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:{db_port}/postgres"
   DIRECT_URL="postgresql://postgres:postgres@127.0.0.1:{db_port}/postgres"
   ```
   既に `.env.local` が存在する場合は、`DATABASE_URL` と `DIRECT_URL` の行だけ更新し、他の環境変数（`ANTHROPIC_API_KEY` 等）は保持する。

7. **マイグレーション実行**: 環境変数を export してから実行する。
   ```bash
   export DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:{db_port}/postgres"
   export DIRECT_URL="postgresql://postgres:postgres@127.0.0.1:{db_port}/postgres"
   cd apps/webapp && pnpm prisma migrate dev --name init
   ```
   既にマイグレーション済みの場合は `pnpm prisma migrate dev` のみ（`--name` なし）で差分適用する。

8. **シード投入**: 同じ環境変数を export した状態で実行する。
   ```bash
   pnpm prisma db seed
   ```

9. **動作確認**: `pnpm dev` を起動して http://localhost:3000 にアクセスできることを確認し、URLをユーザーに報告する。

### 完了報告

以下をユーザーに報告する:
- Supabase Studio の URL（例: http://127.0.0.1:55323）
- アプリの URL（http://localhost:3000）
- DB ポート番号
- 「`pnpm dev` で開発サーバーを起動できます」という案内
