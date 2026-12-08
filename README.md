English | [日本語](README.ja.md)

# kotonoha

An app for practicing the phrases you want to remember until you can say them from memory.

Development runs on top of [koba](../koba) (a software factory). The rules are in [CLAUDE.md](CLAUDE.md), and what the app is meant to do is in [docs/requirements.md](docs/requirements.md).

```bash
npm install
PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install chromium
npm run verify
```
