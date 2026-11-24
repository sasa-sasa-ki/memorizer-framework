# Session contract v1

`memory/sessions/YYYY-MM-DD--<slug>.md` に保存する。slug は小文字英数字とハイフン。開始日と ID を固定する。frontmatter は単純な key: value 形式（複雑な YAML は対象外）。

必須: schema (memorizer.session/v1), id (ファイル名の拡張子を除いた文字列), project (既存の project ID または none), date, updated, status (active / resumable / complete / superseded)。

必須見出し: goal, currentFocus, confirmed, unresolved, resumeState, nextSafeAction, checkpoints。必要に応じて tangents を追加できる。

- goal: 元の目的。明示的に変わったときだけ理由付きで更新する。
- currentFocus: 現在の作業対象。
- confirmed: 実測と根拠。未確認の報告はその旨を明示。
- unresolved: ブロッカー・未検証・未決定。
- resumeState: 対象リポジトリ/branch/commit、変更状態、実行結果または receipt。取得不能なら未確認と記す。結果不明の操作は再実行前に確認する。
- nextSafeAction: 再開時の最初の具体的な操作。complete では完了と明記。
- checkpoints: 意味のある節目を短く追記。長くなったら過去分を archive へ保存し、参照を残す。

## 強化された引継ぎ
新チャットでは (1) 憲章と現行 HEAD (2) session (3) project と関連 decision (4) 実際の対象 repo/PR/receipt を照合し、差異と未確認事項を述べてから次の操作へ進む。並行作業は別 session、同じ session の複数編集は差分を統合する。チャット数では分割しない。

長文脈では最初に goal・confirmed・unresolved・resumeState・nextSafeAction だけを読み、詳細が必要になってから追加資料へ進む。トークン残量を正確に取得できるとは仮定しない。中断が予想されるなら早めに checkpoint を残す。

## 探索と選択
`npm run sessions` は active/resumable の ID・project・status・updated を表示する。`--all` は完了・置換済みも含める。並びは updated の降順であり、目的の一致や再開可否を自動判定するものではない。候補が複数なら goal を読み、対象を確定する。
