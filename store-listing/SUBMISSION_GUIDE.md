# VidyaStreak — Free App Website & Store Submission Guide

All files are prepared cleanly! Note that third-party app stores require **your own developer account/login** and their review approval. Follow the steps below to go live **100% free**.

---

## Step 1: Deploy Your Free Download Website on Firebase Hosting

Your website (`public/`), APK (`public/VidyaStreak.apk`), playable web app (`public/app/`), Privacy Policy (`public/privacy.html`), and `firebase.json` are already built and ready.

```bash
cd /data/user/0/ai.antigem/files/home/projects/gemini-flow/vidyastreak

# 1. Login to Firebase (use --no-localhost on Termux/headless)
npx -y firebase-tools@latest login --no-localhost

# 2. Either create a new free Firebase project OR select your existing one
npx -y firebase-tools@latest projects:create vidyastreak-app --display-name "VidyaStreak"
npx -y firebase-tools@latest use vidyastreak-app

# 3. Deploy Hosting!
npx -y firebase-tools@latest deploy --only hosting
```

Once deployed, you will immediately get **free HTTPS URLs**:
- **Download Website:** `https://<PROJECT_ID>.web.app/`
- **Direct APK Link:** `https://<PROJECT_ID>.web.app/VidyaStreak.apk`
- **Playable Web App (PWA):** `https://<PROJECT_ID>.web.app/app/`
- **Privacy Policy (required by stores):** `https://<PROJECT_ID>.web.app/privacy.html`

> Tip: Before final store submission, update the contact sentence in `public/privacy.html` with your real support email, then re-run `deploy --only hosting`.

---

## Step 2: Free Third-Party Android App Stores (No \$25 Google Play Fee!)

Upload `dist/VidyaStreak.apk` + assets from `store-listing/assets/` + copy from `store-listing/LISTING_COPY.md`:

| Platform | Cost | Best For | Portal URL | Notes |
|---|---|---|---|---|
| **Firebase Hosting** | Free (Spark plan) | Your official download site + PWA + Privacy Policy | https://console.firebase.google.com | Ready to deploy now |
| **GitHub Releases** | Free | Permanent APK download mirror + version history | https://github.com/new | Upload `VidyaStreak.apk` as Release `v1.0.0` |
| **Indus Appstore** | Free (PhonePe) | Indian students (English + हिंदी!) | https://developer.indusappstore.com | Best free store for India; supports Hindi listings |
| **APKPure** | Free | Global Android APK discovery | https://developer.apkpure.com | Verify developer account, upload APK + icon + screenshots |
| **Uptodown** | Free | Global trusted APK directory | https://developers.uptodown.com | Fast review, supports English & Hindi |
| **Itch.io** | Free | Instant live page for **both APK & Web HTML5** | https://itch.io/developers | No waiting queue; upload `VidyaStreak.apk` + zip of `public/app/` |
| **Amazon Appstore** | Free | Fire tablets & Android | https://developer.amazon.com/apps-and-games | Free developer registration |
| **F-Droid / IzzyOnDroid** | Free | Open-source Android community | https://f-droid.org | Requires public Git source repo + reproducible build from source (without prebuilt APK) |

---

## Step 3: Submission Checklist

- [ ] **IMPORTANT:** Keep `android/vidyastreak-release.jks` backed up safely and **NEVER** upload it publicly! (You need the same keystore to publish future updates like v1.1.0.)
- [ ] Verify APK SHA-256 matches `fd1f69a215556f147e115c13f8c378bf9b86759df53156653e73d79ff1a4d7f6`.
- [ ] Upload `store-listing/assets/icon-512.png` (512×512).
- [ ] Upload `store-listing/assets/feature-graphic-1024x500.png` (1024×500).
- [ ] Upload all 4 screenshots from `store-listing/assets/screenshot-*.png` (1080×1920).
- [ ] Paste short description, full description (EN & HI), and release notes from `LISTING_COPY.md`.
- [ ] Enter your live Firebase Privacy Policy URL (`https://<PROJECT_ID>.web.app/privacy.html`).
- [ ] Mark **Ads: No**, **In-App Purchases: No**, **Data Collected: None**, **Permissions: None**.

---

## Step 4: Quick Local Test Before Deploy

```bash
cd /data/user/0/ai.antigem/files/home/projects/gemini-flow/vidyastreak/public
python3 -m http.server 8088 --bind 127.0.0.1
```
Open `http://127.0.0.1:8088/` to check the download website, `/app/` for the playable PWA, and `/privacy.html` for the privacy policy.
