# Work item 004: Registering, practising, and records work again on the Expo app

## Request

Rebuild what specs 001 to 003 delivered (registering a phrase and seeing it in the list, practice with the timed reveal, recording whether it could be said) on the Expo (React Native) base, so that it runs as a native iPhone app.

## Requirements served

R-1, R-2, R-3, and R-11 in [docs/requirements.md](../docs/requirements.md).

## Background

The owner asked for native apps and ruled out a PWA. [Decision 001](../docs/decisions/001-native-app-with-expo.md) moved the base to Expo; after that move the app has one empty screen. Nothing new is added here: the first purpose, practising output, has to work again before any new requirement is started.

## What is already decided

- The behaviour and the screen words are those of specs 001 to 003
- The data shapes of a phrase and of an attempt do not change
- Data stays on the device, in SQLite, through the gateway in `src/storage/`. No cloud ([decision 002](../docs/decisions/002-cloud-and-costs.md))
- Data saved by the web app is not carried over. Nobody but the owner used it, on a development machine
- Verified on an iOS simulator only. Android comes later
