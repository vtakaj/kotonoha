#!/usr/bin/env bash
# koba-run が、新しい worktree で最初に実行する準備。
# $KOBA_MAIN_DIR は元のリポジトリのフォルダ。
set -euo pipefail

if [ -d node_modules ]; then
  exit 0
fi

# 依存関係が元のフォルダと同じなら、node_modules（E2E 用のブラウザを含む）を複製して使う。
# macOS の APFS では cp -c が中身を共有するので、時間も容量もほとんどかからない。
if [ -d "$KOBA_MAIN_DIR/node_modules" ] && cmp -s package-lock.json "$KOBA_MAIN_DIR/package-lock.json"; then
  cp -cR "$KOBA_MAIN_DIR/node_modules" node_modules
else
  npm ci
  PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install chromium
fi
