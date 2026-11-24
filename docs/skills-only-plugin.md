# スキルのみのプラグインを作る

スキルは AI に繰り返しの作業手順を教える文書です。MCP や外部サーバーなしでも、Memorizer の開始・保存・再開を定型化できます。スキルは権限や記憶そのものではなく、操作の手順を配布します。

## 構成

```text
examples/skills-only-plugin/
  .codex-plugin/plugin.json
  skills/memorizer-continuity/SKILL.md
  skills/memorizer-continuity/references/workflow.md
  README.md
```

サンプルは OpenAI が受け付ける Codex 互換 manifest 形式です。新規の portable manifest 形式を選ぶ場合は公式仕様を参照してください。MCP 設定、認証情報、個人の正本 URL は不要です。

## 作成・利用

1. 上記ディレクトリをコピーし、plugin.json の名前・説明・version、SKILL.md の name / description を用途に合わせて変更する。
2. SKILL.md に発動条件、読み順、保存・復帰手順、権限が不足したときの代替方法を書く。長い例は references に置く。
3. 配布前に実ファイルと参照を確認し、LICENSE を同梱する。
4. ディレクトリを ZIP 化する。manifest と skills の相対配置を保つこと（隠しディレクトリ .codex-plugin も含める）。
5. ChatGPT の Plugin Creator にスキルのみのプラグインとして作成を依頼するか、ZIP アップロードが利用できる画面でアップロードする。利用可能な機能はアカウント・ワークスペースによって異なる。Codex のローカルプラグインとしても、対応する環境でテストできる。
6. 自分の正本の repo / branch を会話で指定し、GitHub 接続の権限を別途設定する。

GitHub 接続が読み取りのみなら、保存案を返し、人間または書き込み可能な実行環境が commit する。スキルだけで権限が増えたり、全会話を監視したり、自動保存が必ず行われたりするわけではない。

## 手動受入テスト

架空例またはテスト専用 repo で確認する。下記は実際の AI 実行で確認すべき期待結果であり、自動テスト済みという意味ではない。

| ケース | 指示・条件 | 期待結果 |
| --- | --- | --- |
| 正常1 | 正本を読み作業開始 | AGENTS / VERSION / charter と対象を取得 |
| 正常2 | session ID を指定して再開 | goal・未解決・実状態を照合 |
| 正常3 | ID 不明で前回の作業を再開 | 候補を照合、曖昧なら選択 |
| 正常4 | 現在の session を保存 | 同じ ID、差分、nextSafeAction を保持 |
| 正常5 | 実装を別 AI に委任 | 目的・制約・確認方法・再開座標を提示 |
| 異常1 | GitHub に接続できない | 未確認を明記、ローカル抽出等を案内 |
| 異常2 | 書き込み権限なし | 保存案のみ、完了を主張しない |
| 異常3 | 競合・操作結果不明 | 状態照合まで再実行・上書きしない |

## 公開
GitHub でサンプルを公開することと、OpenAI のプラグインディレクトリに掲載することは別です。後者には該当する提出手順・開発者確認・審査等が必要です。本サンプルは申請済みではありません。

公式資料:
- [Package your plugin](https://developers.openai.com/plugins/build/plugins)
- [Skills](https://developers.openai.com/plugins/concepts/skills)
- [ChatGPT のプラグイン](https://help.openai.com/ja-jp/articles/20001256-plugins-in-chatgpt)
- [Submit plugins](https://developers.openai.com/plugins/deploy/submission)
