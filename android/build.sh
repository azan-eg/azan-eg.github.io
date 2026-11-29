#!/usr/bin/env bash
# Build the Azan APK with the plain Android tools (no Gradle).
# Needs: JDK 17, Android SDK build-tools 34.0.0 + platform android-34.
# Usage: KEYSTORE=/path/azan-release.jks KEYPASS_FILE=/path/pass.txt ./build.sh [out.apk]
set -euo pipefail
cd "$(dirname "$0")"
SDK=${ANDROID_SDK:-$HOME/android}; BT=$SDK/build-tools/34.0.0; PLAT=$SDK/platforms/android-34/android.jar
OUT=${1:-azan.apk}; B=build; rm -rf $B; mkdir -p $B/res $B/gen $B/classes
$BT/aapt2 compile --dir res -o $B/res.zip
$BT/aapt2 link -o $B/base.apk -I $PLAT --manifest AndroidManifest.xml --java $B/gen -R $B/res.zip -A assets --min-sdk-version 21 --target-sdk-version 34 --version-code 13 --version-name 2.2 --auto-add-overlay
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -cp $PLAT -d $B/classes $(find src $B/gen -name '*.java')
$BT/d8 --release --min-api 21 --lib $PLAT --output $B $(find $B/classes -name '*.class')
cp $B/base.apk $B/unsigned.apk
( cd $B && zip -q -u unsigned.apk classes.dex )
$BT/zipalign -f -p 4 $B/unsigned.apk $B/aligned.apk
cp "$KEYPASS_FILE" "${KEYPASS_FILE}.2"
$BT/apksigner sign --ks "$KEYSTORE" --ks-key-alias azan --ks-pass file:"$KEYPASS_FILE" --key-pass file:"${KEYPASS_FILE}.2" --out "$OUT" $B/aligned.apk
$BT/apksigner verify --verbose "$OUT" | head -5
rm -f "${KEYPASS_FILE}.2"
