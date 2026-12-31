import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => fs.readFileSync(path.join(dir, rel), 'utf8');

const css = read('css/style.css');
const mathGen = read('src/math-gen.js');
const qCore = read('src/questions-core.js');
const qSci = read('src/questions-science.js');
const qBank1to12 = read('src/questions-bank-1to12.js');
const qBseb10 = read('src/questions-bseb-10.js');
const qBseb12 = read('src/questions-bseb-12.js');
const qBseb2027 = read('src/questions-bseb-2027.js');
const qBsebExtra = read('src/questions-bseb-extra.js');
const qBsebPred2027 = read('src/questions-bseb-pred-2027.js');
const qBseb2027Super = read('src/questions-bseb-2027-super.js');
const qBsebPred2027_100 = read('src/questions-bseb-pred-2027-100.js');
const qBsebPyqUpdate = read('src/questions-bseb-pyq-update.js');
const autoGen = read('src/auto-gen.js');
const doubtSolver = read('src/doubt-solver.js');
const aiAssignment = read('src/ai-assignment.js');
const supportCenter = read('src/support-center.js');
const offlineLibrary = read('src/offline-library.js');
const studyTools = read('src/study-tools.js');
const qSubj1to5 = read('src/questions-subj-1to5.js');
const qSubj6to8 = read('src/questions-subj-6to8.js');
const qSubj9to11 = read('src/questions-subj-9to11.js');
const qSubj500 = read('src/questions-subj-500.js');
const qBsebSubj10 = read('src/questions-bseb-subj-10.js');
const qBsebSubj12 = read('src/questions-bseb-subj-12.js');
const bsebFeatures = read('src/bseb-features.js');
const pred2027Board = read('src/pred-2027-board.js');
const eventsArena = read('src/events-arena.js');
const questionPapers = read('src/question-papers.js');
const adminPanel = read('src/admin-panel.js');
const appJs = read('src/app.js');

const iconSvg = read('icon.svg');
const iconDataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSvg.trim());

const html = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none';" />
  <meta name="theme-color" content="#4F46E5" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="VidyaStreak" />
  <title>VidyaStreak — Class 1–12 Bilingual Quiz</title>
  <link rel="icon" type="image/svg+xml" href="${iconDataUri}" />
  <link rel="apple-touch-icon" href="./apple-touch-icon.png" />
  <link rel="manifest" href="./manifest.webmanifest" />
  <style>
${css}
  </style>
</head>
<body>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        <div class="brand-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M12 2.5c1 3 4.4 4.9 5 8.9.4 3.5-2 6.2-5 6.6-3-.4-5.4-3.1-5-6.6.3-2 1.3-3.7 2.4-5 .3 1.3 1 2 1.7 2.3-.5-2.2.1-4.5.9-6.2z" fill="#FDE047"/>
            <path d="M4.5 18.8c2.5-1 5-1 7.5 0 2.5-1 5-1 7.5 0v2.4c-2.5-1-5-1-7.5 0-2.5-1-5-1-7.5 0v-2.4z" fill="#FFFFFF"/>
          </svg>
        </div>
        <div class="brand-text">
          <span class="brand-name">VidyaStreak</span>
          <span class="brand-sub" id="brandSub">Class 1–12 • NCERT Quiz</span>
        </div>
      </div>

      <div class="topbar-actions">
        <button class="stat-pill streak tabular" id="streakPillBtn" title="Daily Streak">
          <span>🔥</span><span id="topStreakVal">0</span>
        </button>
        <div class="stat-pill xp tabular" title="XP">
          <span>⭐</span><span id="topXpVal">0</span>
        </div>
        <div class="lang-toggle" role="group" aria-label="Language">
          <button id="langEnBtn" class="active">EN</button>
          <button id="langHiBtn">हिंदी</button>
        </div>
        <button class="icon-btn" id="themeBtn" aria-label="Toggle Theme"></button>
        <button class="icon-btn top-login-btn" id="topLoginBtn" aria-label="Login" title="Login / Account">👤</button>
      </div>
    </header>

    <div id="updateBanner" class="update-banner" role="status" aria-live="polite"></div>

    <main class="main">
      <section id="tab-home" class="tab-panel active"></section>
      <section id="tab-bseb" class="tab-panel"></section>
      <section id="tab-pred2027" class="tab-panel"></section>
      <section id="tab-rank" class="tab-panel"></section>
      <section id="tab-streak" class="tab-panel"></section>
      <section id="tab-progress" class="tab-panel"></section>
      <section id="tab-settings" class="tab-panel"></section>
    </main>
  </div>

  <nav class="bottom-nav" aria-label="Main Navigation">
    <div class="bottom-nav-inner">
      <button class="nav-item active" data-tab="home">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>
        <span id="navLblHome">Home</span>
      </button>
      <button class="nav-item" data-tab="bseb">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/></svg>
        <span id="navLblBseb">BSEB</span>
      </button>
      <button class="nav-item" data-tab="pred2027">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>
        <span id="navLblPred2027">2027</span>
      </button>
      <button class="nav-item" data-tab="rank">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>
        <span id="navLblRank">Rank</span>
      </button>
      <button class="nav-item" data-tab="progress">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
        <span id="navLblProgress">Progress</span>
      </button>
      <button class="nav-item" data-tab="settings">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span id="navLblSettings">Profile</span>
      </button>
    </div>
  </nav>

  <!-- Full-screen Quiz Overlay -->
  <div class="quiz-overlay" id="quizOverlay">
    <div class="quiz-header" id="quizHeader"></div>
    <div class="quiz-progress-bar"><i id="quizProgFill" style="width:0%"></i></div>
    <div class="quiz-scroll" id="quizBody"></div>
    <div class="quiz-footer" id="quizFooter"></div>
  </div>

  <!-- In-page Modal -->
  <div class="modal-backdrop" id="modalBackdrop">
    <div class="modal-box">
      <div class="modal-title" id="modalTitle"></div>
      <div class="modal-body" id="modalBody"></div>
      <div class="modal-actions" id="modalActions"></div>
    </div>
  </div>

  <!-- Confetti & Toast -->
  <canvas class="confetti-canvas" id="confettiCanvas"></canvas>
  <div class="toast-wrap" id="toastWrap"></div>

  <script>
${mathGen}
${qCore}
${qSci}
${qBank1to12}
${qBseb10}
${qBseb12}
${qBseb2027}
${qBsebExtra}
${qBsebPred2027}
${qBseb2027Super}
${qBsebPred2027_100}
${qBsebPyqUpdate}
${autoGen}
${doubtSolver}
${aiAssignment}
${supportCenter}
${offlineLibrary}
${studyTools}
${qSubj1to5}
${qSubj6to8}
${qSubj9to11}
${qSubj500}
${qBsebSubj10}
${qBsebSubj12}
${bsebFeatures}
${pred2027Board}
${eventsArena}
${questionPapers}
${adminPanel}
${appJs}
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');

// Sync built PWA assets into public/app/
const pubAppDir = path.join(dir, 'public', 'app');
fs.mkdirSync(pubAppDir, { recursive: true });
for (const asset of ['index.html', 'sw.js', 'manifest.webmanifest', 'version.json', 'questions-feed.json', 'notes-feed.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
  const src = path.join(dir, asset);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(pubAppDir, asset));
}
if (fs.existsSync(path.join(dir, 'version.json'))) {
  fs.copyFileSync(path.join(dir, 'version.json'), path.join(dir, 'public', 'version.json'));
}
if (fs.existsSync(path.join(dir, 'questions-feed.json'))) {
  fs.copyFileSync(path.join(dir, 'questions-feed.json'), path.join(dir, 'public', 'questions-feed.json'));
}
if (fs.existsSync(path.join(dir, 'notes-feed.json'))) {
  fs.copyFileSync(path.join(dir, 'notes-feed.json'), path.join(dir, 'public', 'notes-feed.json'));
}
console.log('Built index.html & synced public/app/:', (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1), 'KB');
