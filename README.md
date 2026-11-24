# Memorizer Framework

[English](README.en.md) · 開発者: **佐々木 (Sasaki)** · [GitHub](https://github.com/sasa-sasa-ki)

**GitHub を外部記憶にする、人間と AI のための継続開発フレームワーク。**

チャットをまたいでも、何を目指し、どこまで進み、次に何をすべきかを再構成できる Markdown ベースの土台です。AI の会話記憶や特定のモデル、専用サーバーに依存しません。

- セッションはチャット単位ではなく、目的・作業文脈単位で維持。
- 現在の状態、採択済み判断、未確定メモ、履歴を分離。
- Git の履歴と検証済みの再開点で中断・並行作業に対応。
- 通常の運用は Markdown の編集だけ。Node.js 22 以上は任意の検査・コンテキスト抽出にのみ必要。外部 API、追加パッケージ、常駐サービス不要。

## 5 分で始める

1. このリポジトリから独立した **private** リポジトリを作る（Use this template が利用可能なら選択。なければ clone して自分の新規リポジトリへ push）。共有元に個人の記録を書かない。
2. `profile/current.md` と `charters/charter.md` を自分用に整える。サンプルは架空のプロジェクトなので、運用時に置き換える。
3. ChatGPT の設定 → プラグイン → GitHub を接続し、自分のリポジトリにアクセスを許可する。利用できる画面・権限はプランによって異なる。
4. 新しいチャットの最初に、次の指示を送る（必要ならプロジェクトの指示にも登録）。

```text
GitHub の OWNER/REPO の main を外部記憶の正本として使用してください。
最初に AGENTS.md と VERSION、charters/charter.md を取得し、今回の対象に必要なファイルだけを読み、
現在の目標・確認済み状態・未解決事項・次の一手を整理してください。
書き込み権限がなければ変更案をファイルパス付きで出してください。
```

5. 作業の節目で「現在のセッションを保存して」と指示する。別チャットでは「このセッションを引き継いで：<ファイルパス>」と指示する。

標準の ChatGPT GitHub 接続は読み取り用です。保存は Codex、Git CLI、権限を持つ別の連携、または GitHub のファイル編集画面を利用してください。保存結果の commit を確認するまでは保存済みとは扱いません。読み取りだけでも引継ぎは可能です。詳細は [ChatGPT 導入ガイド](docs/chatgpt.md) を参照。

## ディレクトリ構造

```text
AGENTS.md                     AI が最初に読む唯一の入口
VERSION                       フレームワークの形式バージョン
charters/charter.md           人間が定める協働原則
profile/current.md            持続的な作業上の選好
projects/<id>/project.md      プロジェクトの現在状態
memory/
  inbox/                      未確定の記録
  sessions/                   継続文脈・再開点
  decisions/                  採択済みの判断
  problems/                   未解決の問題
  incidents/                  発生した障害・復旧
  reports/                    検証結果・報告
  archive/                    過去の記録
manage/                       形式・運用契約
templates/                    新規記録用ひな形
docs/                         導入・運用ガイド
scripts/                      任意の検査・抽出ツール
test/                         自動テスト
```

## 引継ぎの仕組み

```mermaid
flowchart LR
    A[チャット A] --> B[同じ session を更新]
    B --> C[Git commit]
    C --> D[チャット B]
    D --> E[憲章と現在状態を再取得]
    E --> F[nextSafeAction から再開]
    F --> B
```

session のファイル名は開始日と文脈 ID で固定。日付が変わっても同じ目的なら同じファイルを更新します。長期的な判断は decisions、現状は project.md に反映し、session には参照と進捗を残します。過去のチャット全文をコピーする仕組みではありません。

[架空プロジェクトの引継ぎ例](memory/sessions/2026-01-01--example-notes.md) / [セッション形式](manage/session.md) / [運用ガイド](docs/operations.md)

## 実際の運用から生まれた設計

開発者の佐々木が日常のAI協働開発で運用する Memorizer の考え方を、個人情報・専用環境を含まない形に一般化しました。原則は「正本を先に読む」「意味のある差分を保存する」「再開前に実状態と照合する」です。

- 通常チャットは相談・設計・調査を担当し、実装は必要に応じて Codex やローカルの実行環境に委ねる。
- 確定方針は decision、暫定情報は inbox、現状は project、作業過程は session に残す。
- まとまった作業は節目でチェックポイントを残し、再開時は同一の session を更新する。
- リポジトリや実行結果を正本の記述だけで判断しない。未確認は未確認とする。

具体的な一日の流れ、分業、引継ぎ、週次整理は [実践運用例](docs/daily-workflow.md) を参照。

## スキルだけのプラグイン

[サンプル](examples/skills-only-plugin/) は MCP サーバーを持たず、正本の読み方・保存・再開の手順だけを配布します。利用者の GitHub 接続や書き込み権限は別途必要です。[作り方](docs/skills-only-plugin.md) を参照してください。

## 任意の補助コマンド

Node.js 22 以上で、依存パッケージのインストールなしに実行できます。

```sh
npm test
npm run verify
npm run sessions
npm run context -- 2026-01-01--example-notes
```

verify は基本ファイル・セッションの形式と参照先を確認し、sessions は再開可能なセッションの一覧を表示します。context は指定セッション・関連プロジェクト・憲章をまとめて標準出力に出します。出力はその時点のローカルファイルであり、リモートの最新状態や記載事項の真実性を保証しません。ChatGPT に GitHub 接続できない場合にも貼り付けて使えます。

## 公開とプライバシー

フレームワークの配布用リポジトリと、自分の実データ用リポジトリを分けてください。公開前には現在のファイルだけでなく Git 履歴、添付、URL、第三者情報も確認してください。秘密情報をコミットしないこと。private は秘密情報の保管庫ではありません。

## 開発・貢献

開発者: 佐々木 (Sasaki) / [sasa-sasa-ki](https://github.com/sasa-sasa-ki)。[変更履歴](CHANGELOG.md)・[貢献ガイド](CONTRIBUTING.md)・[公開前チェック](docs/release-checklist.md)。

## License

[MIT License](LICENSE). 商用・個人利用、改変、再配布が可能です。実データや第三者コンテンツの公開許諾を意味しません。

Memorizer Framework は独立したコミュニティ向けの土台であり、OpenAI や GitHub の公式製品ではありません。
