# 公開前チェック

GitHub リポジトリを public に切り替える前に、以下を確認してください。

- README（日英）、作者表記、LICENSE、CHANGELOG、CONTRIBUTING が揃っている。
- framework の配布用 repo と利用者の正本は分離され、架空の例以外の実データを含まない。
- Git の全 branch / tag / 履歴、添付、コミット著者メタデータ、外部 URL を見直し、公開してよい情報のみか確認する。
- Node.js 22 以上で npm test / npm run verify / npm run sessions / npm run context が動く。
- 新規 private repo をテンプレートから作る手順と、GitHub の読取・保存権限不足時の手順が明確である。
- スキル ZIP に manifest・SKILL.md・references・LICENSE が含まれる。実環境でのスキル受入テストは別途行う。
- 公開者が最終承認してから visibility を変更する。プラグイン公開は別途申請する。

検査ツールは形式の検証であり、文書の事実性・全秘密情報の不存在・AI の動作を保証しない。
