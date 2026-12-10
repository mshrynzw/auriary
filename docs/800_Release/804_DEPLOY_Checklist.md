# デプロイ前チェックリスト

現行のデプロイ先は Cloudflare Workers（`auriary-production`）+ D1（`auriary`）です。手順の詳細は [801_Deploy_Workers.md](./801_Deploy_Workers.md) を参照してください。

## 公開前の確認

- [ ] `pnpm types` と `pnpm lint` が通る
- [ ] `pnpm test:unit`、`pnpm test:integration`、`pnpm test:e2e` が通る
- [ ] `wrangler.jsonc` のトップレベル `database_id`（ローカル用プレースホルダ）を変更していない
- [ ] スキーマ変更がある場合は本番 D1（`env.production`）へのマイグレーション方針を確認した
- [ ] 秘密情報を `NEXT_PUBLIC_` やログ（平文パスワード、ハッシュ、セッショントークン）に出していない
- [ ] 感情分析 API の URL は Railway のままである
- [ ] Windows でデプロイする場合は [801_Deploy_Workers.md](./801_Deploy_Workers.md) の「Windows」セクションを確認する

## 公開後の確認

- [ ] `pnpm deploy` が正常終了し、新しい Version ID が発行された
- [ ] 公開 URL（`https://auriary-production.iq87io25.workers.dev`）の `/login` などが HTTP 200 を返す
- [ ] 変更した画面・機能が本番環境で期待どおりに動作する
- [ ] Windows で一時パッチを当てた場合は `node_modules` を元に戻した
