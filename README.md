English | [日本語](README.ja.md)

# kotonoha

An app for practicing the phrases you want to remember until you can say them from memory.

Development runs on top of [koba](../koba) (a software factory). The rules are in [CLAUDE.md](CLAUDE.md), and what the app is meant to do is in [docs/requirements.md](docs/requirements.md).

It is a native app for iPhone and Android, built with Expo (React Native). Verification needs macOS with Xcode, CocoaPods, and [Maestro](https://docs.maestro.dev/). CI runs lint, the type check, and the unit tests on Linux; the check on the iOS simulator runs only on a Mac.

```bash
npm install
npm run verify
```
