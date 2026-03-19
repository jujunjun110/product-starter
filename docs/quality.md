# Quality Check Rules

vitest + TypeScript + dependency-cruiser によるコード品質チェック規約。

---

## Quality Check 一覧

| チェック | ツール | 対象 | コマンド |
|---|---|---|---|
| Unit テスト | vitest | domain, application | `pnpm test:unit` |
| Integration テスト | vitest | infrastructure（DB 接続） | `pnpm test:integration` |
| 型チェック | `tsc --noEmit` | 全ソース | `pnpm typecheck` |
| 依存方向チェック | dependency-cruiser | 全ソース | `pnpm depcruise` |

### verify コマンド

`pnpm verify` — lint → prisma generate → typecheck → unit test → depcruise

コード変更後は必ず実行し、全パスすることを確認する。

---

## TypeCheck

- `tsc --noEmit` で型エラーがないことを確認する
- `any` の使用は原則禁止
- CI で必ず実行。型エラーがある PR はマージ不可

---

## dependency-cruiser

`architecture.md` の依存方向ルールを自動検証する。

| ルール | 内容 |
|---|---|
| domain → 外部層 | 禁止 |
| application → infrastructure | 禁止（Gateway interface 経由のみ） |
| presentation/loaders, actions → domain | 禁止 |
| presentation/loaders, actions → infrastructure | 禁止（composition 経由で解決） |
| presentation/composition → 全層 | **許可**（Composition Root として全層を参照可） |
| frontend → backend/presentation 以外 | 禁止 |

---

## テスト方針

### ディレクトリ構造

```
apps/webapp/test/
├── unit/                          # 外部依存なし（モック）
│   ├── domain/models/
│   └── application/usecases/
└── integration/                   # DB 接続
    └── infrastructure/repositories/
```

---

### Unit テスト

対象: domain（全部）、application（全部）

- 外部依存なしで実行可能
- Gateway はモックする
- Domain 層: モデルのファクトリメソッド・バリデーション・ビジネスロジックを検証
- Application 層: UseCase の入出力と Gateway 呼び出しを検証

---

### Integration テスト

対象: infrastructure（Repository 等）

#### 実行条件

| 対象 | 環境変数 | スキップ条件 |
|---|---|---|
| Repository (DB) | `INTEGRATION_TEST=true` + `DATABASE_URL` | 未設定時スキップ |

- `describe.skipIf` で環境変数未設定時にスキップ

---

## 実行方法

```sh
# Unit テストのみ（常時実行可能）
pnpm test:unit

# Integration テスト（要 DB 接続）
pnpm test:integration

# 全品質チェック
pnpm verify
```
