#!/usr/bin/env bash
# このプロジェクトの検証。koba-verify から呼ばれる。終了コード 0 が合格。
# 証拠（スクリーンショットなど）は $KOBA_EVIDENCE_DIR に置く。
set -euo pipefail

echo "== lint"
npm run --silent lint

echo "== 単体テスト"
npm run --silent test

echo "== E2E（型の検査とビルドを含む）"
npm run --silent e2e
