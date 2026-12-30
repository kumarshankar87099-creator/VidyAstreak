# VidyaStreak — AdMob Gradle Project

This is the full Gradle Android wrapper for **VidyaStreak** with **Google AdMob SDK (`com.google.android.gms:play-services-ads:25.6.0`)** integrated for **Interstitial Ads shown after completing a Quiz, OMR Mock, or Event** (with a 60-second cooldown).

The lightweight Termux build (`../build-apk.sh` / `../android/`) is kept intact and untouched.

## Where to put your real AdMob IDs

Edit **one file**: [`app/src/main/res/values/admob_ids.xml`](app/src/main/res/values/admob_ids.xml)

Production AdMob IDs configured (`pub-8481471190829410`):
- `admob_app_id`: `ca-app-pub-8481471190829410~2761208206`
- `admob_interstitial_unit_id`: `ca-app-pub-8481471190829410/8889777485`

> Tip: Always avoid clicking your own live ads during testing (it can trigger AdMob invalid-traffic suspension). Use Google's Test IDs or register your phone as a test device in AdMob when debugging.

Before releasing to Play Store / real users:
1. Redeploy Firebase Hosting so `https://vidiya-steak.web.app/app-ads.txt` and updated `privacy.html` are live.
2. Remember AdMob/Play Store policies for **student/educational apps** targeting minors (check Google Play Families Policy & AdMob's `RequestConfiguration.setAgeRestrictedTreatment(...)` if targeting children under 13).

## How to build the APK

### Option 1: GitHub Actions (No PC needed)
1. Push the `vidyastreak/` folder as a GitHub repo (or inside your repo).
2. Open the **Actions** tab → **Build VidyaStreak AdMob APK** → download the `VidyaStreak-AdMob-APK` artifact.
3. For a **signed release APK**, add these repository secrets in GitHub → Settings → Secrets → Actions:
   - `KEYSTORE_BASE64`: `base64 -w0 vidyastreak/android/vidyastreak-release.jks`
   - `KEYSTORE_PASS`: your keystore password (from `android/.keystore.pass`)
   - `KEY_ALIAS`: `vidyastreak`

### Option 2: Android Studio / Local PC
1. Open `vidyastreak/android-gradle/` in Android Studio.
2. Run `node ../build.js` first whenever web code changes (Gradle auto-copies `../index.html` into `app/src/main/assets/`).
3. Click **Build → Build APK(s)** or run `gradle :app:assembleDebug`.
