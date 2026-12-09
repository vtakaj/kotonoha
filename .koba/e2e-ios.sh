#!/usr/bin/env bash
# End-to-end check on an iOS simulator: build the app, install it, and run the Maestro flows in e2e/.
# Screenshots taken by the flows go in $KOBA_EVIDENCE_DIR.
# Needs Xcode (selected with xcode-select), CocoaPods, and Maestro. A simulator does not start inside the agent's
# sandbox, so this runs through koba-verify, which is excluded from it.
set -euo pipefail

# CocoaPods fails on paths when the locale is not UTF-8 (the case in non-interactive shells).
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8

DEVICE="${KOBA_IOS_DEVICE:-koba-iphone}"
BUNDLE_ID="com.vtakaj.kotonoha"
EVIDENCE="${KOBA_EVIDENCE_DIR:-$PWD/build/evidence}"
mkdir -p "$EVIDENCE" build

# The simulator device. Created once, from the newest iOS runtime installed and an iPhone it supports.
udid() { xcrun simctl list devices -j | node -e '
  const d = JSON.parse(require("fs").readFileSync(0, "utf8")).devices;
  const hit = Object.values(d).flat().find((x) => x.name === process.argv[1] && x.isAvailable);
  if (hit) console.log(hit.udid);' "$DEVICE"; }
if [ -z "$(udid)" ]; then
  read -r RUNTIME TYPE < <(xcrun simctl list runtimes -j | node -e '
    const r = JSON.parse(require("fs").readFileSync(0, "utf8")).runtimes
      .filter((x) => x.isAvailable && x.platform === "iOS")
      .sort((a, b) => a.version.localeCompare(b.version, undefined, { numeric: true })).pop();
    if (!r) { console.error("no iOS simulator runtime is installed"); process.exit(1); }
    const phones = r.supportedDeviceTypes.filter((t) => t.productFamily === "iPhone");
    const type = phones.find((t) => /^iPhone \d+$/.test(t.name) && !phones.some((o) => /^iPhone \d+$/.test(o.name) && parseInt(o.name.slice(7)) > parseInt(t.name.slice(7)))) || phones.pop();
    console.log(r.identifier, type.identifier);')
  echo "e2e-ios: creating the simulator device $DEVICE ($TYPE, $RUNTIME)"
  xcrun simctl create "$DEVICE" "$TYPE" "$RUNTIME" >/dev/null
fi
UDID="$(udid)"

# The native project is generated from app.json and the dependencies; it is not kept in git. It is generated again
# whenever those change: a project generated before a native dependency was added builds an app without it, which
# fails at launch (record 2026-12-09-03).
STAMP="ios/.koba-generated-from"
SOURCES="$(cat app.json package.json package-lock.json | shasum -a 256 | cut -d' ' -f1)"
if [ ! -d ios ] || [ "$(cat "$STAMP" 2>/dev/null)" != "$SOURCES" ]; then
  echo "e2e-ios: generating the ios project (expo prebuild)"
  npx expo prebuild --platform ios --clean --no-install >/dev/null
  echo "$SOURCES" >"$STAMP"
fi
if [ ! -f ios/Pods/Manifest.lock ] || ! cmp -s ios/Podfile.lock ios/Pods/Manifest.lock; then
  echo "e2e-ios: installing pods"
  (cd ios && pod install >/dev/null)
fi

echo "e2e-ios: building for the simulator"
WORKSPACE="$(ls -d ios/*.xcworkspace | head -1)"
SCHEME="$(basename "$WORKSPACE" .xcworkspace)"
if ! xcodebuild -workspace "$WORKSPACE" -scheme "$SCHEME" -configuration Release -sdk iphonesimulator \
  -destination "id=$UDID" -derivedDataPath build/ios CODE_SIGNING_ALLOWED=NO -quiet >build/xcodebuild.log 2>&1; then
  tail -n 40 build/xcodebuild.log
  echo "e2e-ios: the build failed (full log: build/xcodebuild.log)"
  exit 1
fi
APP="$(ls -d build/ios/Build/Products/Release-iphonesimulator/*.app | head -1)"

xcrun simctl boot "$UDID" 2>/dev/null || true
xcrun simctl bootstatus "$UDID" -b >/dev/null
xcrun simctl install "$UDID" "$APP"

echo "e2e-ios: running the flows in e2e/"
export MAESTRO_CLI_NO_ANALYTICS=1 MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED=true
# Maestro's driver can take minutes to start on a cold CI runner ("iOS driver not ready in time"): wait up to 10.
export MAESTRO_DRIVER_STARTUP_TIMEOUT="${MAESTRO_DRIVER_STARTUP_TIMEOUT:-600000}"
# Each run writes to its own folder, so that screenshots of an earlier run are never taken for this one's.
OUT="build/maestro/$(date +%Y%m%d-%H%M%S)"
STATUS=0
maestro --device "$UDID" test --flatten-debug-output --debug-output "$OUT" e2e/ || STATUS=$?
# Maestro keeps the screenshots of each flow under its debug output: copy them to the evidence, pass or fail.
find "$OUT" -path '*/takeScreenshot/*.png' -exec cp {} "$EVIDENCE"/ \;
xcrun simctl terminate "$UDID" "$BUNDLE_ID" 2>/dev/null || true
exit "$STATUS"
