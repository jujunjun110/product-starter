# Frontend Rules

Next.js App Router + shadcn/ui + Tailwind CSS におけるフロントエンド規約。

---

## ディレクトリ構成

`apps/webapp/src/` 配下:

| ディレクトリ | 責務 |
|---|---|
| `app/` | ページ。Server Component でデータ取得 |
| `frontend/components/` | React コンポーネント。`'use client'` でクライアントを明示 |
| `frontend/components/ui/` | shadcn/ui コンポーネント |
| `frontend/hooks/` | カスタム hooks |
| `frontend/lib/` | クライアント側 util |
| `backend/` | サーバーサイド DDD 構造（`architecture.md` 参照） |

---

## Server Components / Client Components

- **デフォルトは Server Component。** `'use client'` は必要な場合のみ付与
- Client Component が必要なケース: ユーザーインタラクション（フォーム操作、ボタン制御等）、リアルタイム更新
- **初期データは必ず Server Component** (page.tsx + loader) で取得

---

## データフロー

### 読み取り

page.tsx → loader (`backend/presentation/loaders/`) → UseCase → Repository

**loader は BFF として振る舞う。** ページに必要なデータは loader で一括取得し、クライアントからの追加 fetch を最小限にする。

### 副作用

Client Component / form → action (`backend/presentation/actions/`, `'use server'`) → UseCase → Gateway / Repository

---

## UI スタック

- **shadcn/ui**: コンポーネントライブラリ。`frontend/components/ui/` に配置
- **Tailwind CSS**: スタイリング。カスタム CSS は原則不要
- **Lucide React**: アイコン。`lucide-react` からインポートして使用
- **Biome**: lint / format（タブインデント、シングルクォート、セミコロン必須）
