[English](README.md) | 日本語

# kotonoha

覚えたいフレーズを、そらで言えるまで練習するためのアプリ。

開発は [koba](../koba)（ソフトウェアファクトリ）の上で進める。決まりは [CLAUDE.md](CLAUDE.md) に、アプリが目指すものは [docs/requirements.ja.md](docs/requirements.ja.md) にある。

iPhone と Android のネイティブアプリで、Expo（React Native）で作る。検証には、Xcode、CocoaPods、[Maestro](https://docs.maestro.dev/) を入れた macOS が要る。CI は Linux で lint、型検査、単体テストを回す。iOS シミュレータでの確認は Mac の上でだけ回る。

```bash
npm install
npm run verify
```
