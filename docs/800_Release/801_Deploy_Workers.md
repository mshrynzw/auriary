# Cloudflare Workers へのデプロイ

画面と Server Actions は Next.js 16 のまま、OpenNext（`@opennextjs/cloudflare`）で Workers に載せます。データベースは D1 の binding `DB` です。AWS 向けの `open-next` パッケージは使いません。

感情分析 API は Railway のままです。この手順の対象外です。

## 現状

空の遠隔 D1 `auriary`（リージョン APAC）と、Worker `auriary-production` は作成済みです。公開 URL は `https://auriary-production.iq87io25.workers.dev` です。`iq87io25@gmail.com` のユーザーと日記 339 件（削除済みを含む）を、ローカル D1 からコピーしてあります。入出金明細は `t_bank_transactions` にあり、公開側には直近 42 件だけ入っていたので、Supabase の 1,551 件から足りない分を足しました。いま有効な明細は 1,551 件です。同じ内容をローカル D1 にも入れました。パスワードはローカルで設定したハッシュのままです。Supabase は変更していません。

`wrangler.jsonc` のトップレベルの `database_id` はローカル用のプレースホルダです。本番の ID は `env.production` にあります。トップレベルを変えると、ローカルの SQLite ファイルが別物になります。

指示があるまで、次はしません。

- Supabase のデータを消す
- 本番 D1 へ日記やユーザーを入れる
- 既存ユーザーのパスワードを移す。Supabase のパスワードハッシュは使えない

## ローカル

パッケージマネージャは pnpm 10 以降です。`pnpm-workspace.yaml` の `allowBuilds` を pnpm 9 は読めません。

```bash
pnpm install
pnpm d1:migrate:local
pnpm dev
```

閲覧者向けの公開設定は `migrations/0005_viewer_share.sql` です。本番の D1 `auriary` には適用済みです。Worker `auriary-production` にも、この公開設定を読む版を出しています。新たにマイグレーションを足したときは、デプロイの前に `env.production` の D1 へ適用します。

`pnpm dev` は `next dev` です。`next.config.ts` の `initOpenNextCloudflareForDev()` が、wrangler のローカル D1 を binding `DB` として渡します。binding が取れない開発時だけ、`.wrangler` 配下の SQLite を直接開きます。

型の生成:

```bash
pnpm cf-typegen
```

`cloudflare-env.d.ts` は binding の名前用です。Workers のランタイム型を Next.js の型チェックへ混ぜると DOM の型が壊れるため、`tsconfig.json` には入れていません。

## 本番ビルド

```bash
pnpm preview
pnpm deploy
```

画面に出す版は、ビルドしたコミットの git タグです。形は `v1.14.20261211` です。先頭は `v` にし、ゼロ埋めはしません。最初の数がメジャーで、上げた回だけ真ん中を 0 から始めます。真ん中は、前回の数に「前回のタグより後のコミット数」を足します。タグが付いているコミット自体は数えません。末尾は、タグを付けた年月日です。タグを付けたコミットで `pnpm deploy` すると、そのタグがアバターメニューの末尾（モバイルはサイドメニューの末尾）に出ます。タグの無いコミットのビルドと `pnpm dev` では `dev` と出ます。`package.json` の `version` は画面に使いません。

`pnpm deploy` は、ビルドのあいだだけ `getMiddlewareManifest` が null を返すようにしてから `opennextjs-cloudflare build` し、そのあと `opennextjs-cloudflare deploy --env production` を実行します。この差し替えをしないと、公開した Worker が存在しない `middleware-manifest.json` を読んで 500 になります。ビルド後に Next のファイルは元に戻します。公開先の D1 は `env.production` です。`preview` はローカルの workerd で、トップレベルのプレースホルダ ID を使います。

この Windows では、OpenNext が `node_modules` のシンボリックリンクをコピーするときに権限不足で止まります。シンボリックリンクを作れる環境でビルドしてください。画面は `next/image` を使わないため、`sharp` は `stubs/sharp` に置き換えています。ネイティブの画像変換は Workers では動きません。

増分キャッシュ用の R2 は作りません。画面は動的で、`open-next.config.ts` のキャッシュは `dummy` です。

## Windows

シンボリックリンクを作れない Windows 環境では、OpenNext が `node_modules` のシンボリックリンクをコピーするときに `EPERM` で失敗します（`next build` 自体は成功します）。

基本的には WSL（Windows Subsystem for Linux）や、Windows の開発者モードを有効にしてシンボリックリンクを作成できる環境でビルド・デプロイしてください。

やむを得ず通常の Windows 環境で `pnpm deploy` を実行する場合の注意点と一時回避策:

1. `node_modules/.pnpm/@opennextjs+aws@.../node_modules/@opennextjs/aws/dist/build/copyTracedFiles.js` の `symlinkSync(symlink, to)` の `catch (e)` で `e.code === "EPERM"` のときに、ディレクトリなら `symlinkSync(real, to, "junction")`、ファイルなら `copyFileAndMakeOwnerWritable(real, to)` にフォールバックさせるとビルドを通せます。
2. デプロイ完了後は、`node_modules` を汚したままにしないようパッチを元に戻してください。
3. バンドル時に `react-dom` 配下の `scheduler` シンボリックリンクコピーで `EPERM` のエラーログが出ることがありますが、Worker のバンドルとデプロイ自体は完了します。公開後は対象 URL の応答を確認してください。

## 秘密情報

パスワード、セッション、サービスロール鍵を `NEXT_PUBLIC_` に置かない。Workers の秘密は `wrangler secret` に置く。ログに平文パスワード、パスワードハッシュ、セッショントークンを出さない。
