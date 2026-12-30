#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ANDROID_JAR="${HOME}/.android-sdk/android-34.jar"
BUILD_DIR="${DIR}/android/build"
DIST_DIR="${DIR}/dist"
KEYSTORE="${DIR}/android/vidyastreak-release.jks"
KEY_ALIAS="${VIDYA_KEY_ALIAS:-vidyastreak}"
KS_PASS_FILE="${DIR}/android/.keystore.pass"

if [ ! -f "$ANDROID_JAR" ]; then
  echo "ERROR: Missing $ANDROID_JAR"
  exit 1
fi

# Read keystore password from env var, local chmod-600 file, or interactive prompt (no hardcoded secret).
KS_PASS="${VIDYA_KS_PASS:-}"
if [ -z "$KS_PASS" ] && [ -f "$KS_PASS_FILE" ]; then
  KS_PASS="$(tr -d '\r\n' < "$KS_PASS_FILE")"
fi
if [ -z "$KS_PASS" ]; then
  if [ -t 0 ]; then
    read -r -s -p "Enter keystore password for ${KEY_ALIAS}: " KS_PASS
    echo
  else
    echo "ERROR: Set VIDYA_KS_PASS env var or create ${KS_PASS_FILE} (chmod 600)."
    exit 1
  fi
fi

echo "[1/7] Building latest web bundle (index.html) & syncing public/app/..."
node "${DIR}/build.js"

echo "[2/7] Preparing Android build directories..."
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/gen" "$BUILD_DIR/obj" "$BUILD_DIR/dex" "$BUILD_DIR/assets" "$DIST_DIR"
cp "${DIR}/index.html" "$BUILD_DIR/assets/index.html"

echo "[3/7] Compiling Android resources with aapt2..."
aapt2 compile --dir "${DIR}/android/res" -o "$BUILD_DIR/resources.zip"

echo "[4/7] Linking APK & generating R.java..."
aapt2 link \
  -o "$BUILD_DIR/unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "${DIR}/android/AndroidManifest.xml" \
  -A "$BUILD_DIR/assets" \
  --java "$BUILD_DIR/gen" \
  --auto-add-overlay \
  "$BUILD_DIR/resources.zip"

echo "[5/7] Compiling Java sources & converting to DEX..."
javac --release 11 \
  -classpath "$ANDROID_JAR" \
  -d "$BUILD_DIR/obj" \
  "$BUILD_DIR/gen/com/vidyastreak/app/R.java" \
  "${DIR}/android/java/com/vidyastreak/app/MainActivity.java"

find "$BUILD_DIR/obj" -name '*.class' > "$BUILD_DIR/classes.list"
d8 --lib "$ANDROID_JAR" --min-api 24 --output "$BUILD_DIR/dex" @"$BUILD_DIR/classes.list"

echo "[6/7] Packaging classes.dex & running zipalign..."
cp "$BUILD_DIR/dex/classes.dex" "$BUILD_DIR/classes.dex"
(cd "$BUILD_DIR" && zip -u -0 unsigned.apk classes.dex >/dev/null)
zipalign -f -p 4 "$BUILD_DIR/unsigned.apk" "$BUILD_DIR/aligned.apk"

echo "[7/7] Signing & verifying APK..."
export KS_PASS_ENV="$KS_PASS"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass:env KS_PASS_ENV -keypass:env KS_PASS_ENV \
    -dname "CN=VidyaStreak, OU=Education, O=VidyaStreak, L=India, S=India, C=IN" >/dev/null 2>&1
fi

OUT_APK="${DIST_DIR}/VidyaStreak.apk"
rm -f "$OUT_APK" "${OUT_APK}.idsig"
apksigner sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "env:KS_PASS_ENV" \
  --key-pass "env:KS_PASS_ENV" \
  --out "$OUT_APK" \
  "$BUILD_DIR/aligned.apk"
unset KS_PASS_ENV

echo "=== VERIFYING SIGNATURE ==="
apksigner verify --verbose "$OUT_APK" | head -n 12
echo "=== APK INFO ==="
aapt dump badging "$OUT_APK" | grep -E "^(package:|sdkVersion:|targetSdkVersion:|application-label:|launchable-activity:)"
ls -lh "$OUT_APK"
sha256sum "$OUT_APK"
