#!/bin/bash
# Builds the Android application: android/build.sh <Android SDK folder> <keystore> <file with its password> <out.apk>
# Needs platforms/android-34, build-tools/36.0.0 and a JDK 17 or later. No Gradle, no library.
# The keystore must be the one of the versions before: a telephone refuses an update signed by another key.
set -euo pipefail
SDK=$(realpath "$1"); KEY=$(realpath "$2"); WORD=$(realpath "$3"); OUT=$(realpath -m "$4"); cd "$(dirname "$0")"
BT=$SDK/build-tools/36.0.0; JAR=$SDK/platforms/android-34/android.jar; W=$(mktemp -d)
mkdir -p "$W/assets/terrain" "$W/classes"
cp -r ../terrain/{index.html,app.js,store.js,gps.js,app.css,opening.js,film.js,sw.js,manifest.webmanifest,lib} "$W/assets/terrain/"; mkdir "$W/assets/terrain/image"; cp ../terrain/image/index.json "$W/assets/terrain/image/"
"$BT/aapt2" compile --dir res -o "$W/res.zip"
"$BT/aapt2" link --java "$W/gen" -I "$JAR" --manifest AndroidManifest.xml -A "$W/assets" -o "$W/a.apk" "$W/res.zip"
javac -nowarn -source 11 -target 11 -Xlint:-options -encoding UTF-8 -classpath "$JAR" -d "$W/classes" $(find src "$W/gen" -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$W" $(find "$W/classes" -name '*.class')
(cd "$W" && zip -qj a.apk classes.dex)
"$BT/zipalign" -f -p 4 "$W/a.apk" "$W/b.apk"
"$BT/apksigner" sign --ks "$KEY" --ks-pass "file:$WORD" --out "$OUT" "$W/b.apk"
"$BT/apksigner" verify --min-sdk-version 26 "$OUT"; ls -l "$OUT"
