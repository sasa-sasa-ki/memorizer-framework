# ChatGPT から使う

## 接続
自分用 private リポジトリを準備し、ChatGPT の設定から GitHub を接続して対象 repo のアクセスを許可する。共有元を編集する必要はない。通常チャットに GitHub が出ない場合は、対応する利用画面またはローカル抽出を使う。

公式: https://help.openai.com/ja-jp/articles/11145903-connecting-github-to-chatgpt

## 開始プロンプト
```text
OWNER/REPO の main を今回の正本にします。
AGENTS.md、VERSION、charters/charter.md を取得し、対象の profile/project/session を必要な分だけ読んでください。
取得した branch/commit（確認できる場合）、現在状態、未確認事項を示し、作業を始めてください。
```

## 保存プロンプト
```text
現在の文脈を同じ session にチェックポイントとして保存してください。
goal は維持し、confirmed / unresolved / resumeState / nextSafeAction を更新してください。
書き込みできない場合は対象ファイル、読み取った base、変更後の全文を提示してください。
書き込み結果が確認できた場合だけ保存済みと報告してください。
```

標準 GitHub 接続は読み取り用。書き込み可能な実行面（Codex、Git CLI、GitHub エディタ等）へ変更案を渡し、同じ repo へ commit する。必要なら commit の URL を元チャットへ渡す。

## 再開プロンプト
```text
OWNER/REPO の main の AGENTS.md と憲章を読み直し、
memory/sessions/<session-id>.md を引き継いでください。
関連 project、実リポジトリの branch/commit、未解決事項を照合し、
nextSafeAction から再開してください。差異や確認不能な状態は明示してください。
```

## 接続が利用できない場合
Git で最新状態を確認したローカル clone で npm run context -- <session-id> を実行し、必要な内容を新チャットに貼る。外部サービスへの送信前に自分が共有してよい内容だけか確認する。
