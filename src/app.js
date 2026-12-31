/* VidyaStreak — Class 1–12 Bilingual NCERT Quiz App */
(function () {
  'use strict';

  const STORAGE_KEY = 'vidyastreak_v1';
  const APP_VERSION = '1.4.0';
  const APP_VERSION_CODE = 9;
  window.VIDYA_APP_VERSION = APP_VERSION;
  const OFFICIAL_UPDATE_URL = 'https://vidiya-steak.web.app/';
  let updateCheckStatus = { state: 'idle', msg: '', remoteVer: '', notes: '', canReload: false };
  let swWaitingWorker = null;

  // AdMob Interstitial bridge (active only in the AdMob Gradle APK; safe no-op on Web/PWA)
  const AD_COOLDOWN_MS = 60000;
  let lastAdShownTs = 0;
  let adTimerPending = false;
  window.__vidyaOnAdEvent = (ev) => {
    if (ev === 'shown') lastAdShownTs = Date.now();
  };
  window.VIDYA_ADS = {
    maybeShowAfterQuiz(source) {
      if (!window.VidyaPrint || typeof window.VidyaPrint.showInterstitialAd !== 'function') return false;
      if (adTimerPending || (Date.now() - lastAdShownTs < AD_COOLDOWN_MS)) return false;
      adTimerPending = true;
      setTimeout(() => {
        adTimerPending = false;
        try {
          if (window.VidyaPrint && typeof window.VidyaPrint.showInterstitialAd === 'function') {
            window.VidyaPrint.showInterstitialAd(String(source || 'quiz'));
          }
        } catch (e) {}
      }, 700);
      return true;
    }
  };

  const SUBJECTS = [
    {
      id: 'math', color: '#4F46E5', soft: 'rgba(79,70,229,0.12)',
      name: { en: 'Mathematics', hi: 'गणित' },
      desc: { en: 'Arithmetic, Algebra, Geometry & Calculus', hi: 'अंकगणित, बीजगणित, ज्यामिति व कैलकुलस' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><line x1="8" y1="9" x2="11" y2="9"/><line x1="9.5" y1="7.5" x2="9.5" y2="10.5"/><line x1="13" y1="9" x2="16" y2="9"/><line x1="8" y1="15" x2="11" y2="15"/><line x1="13" y1="14" x2="16" y2="14"/><line x1="13" y1="16.5" x2="16" y2="16.5"/></svg>'
    },
    {
      id: 'gk', color: '#0D9488', soft: 'rgba(13,148,136,0.12)',
      name: { en: 'General Knowledge', hi: 'सामान्य ज्ञान' },
      desc: { en: 'India, World, Space, History & Civics', hi: 'भारत, विश्व, अंतरिक्ष, इतिहास व नागरिक शास्त्र' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>'
    },
    {
      id: 'english', color: '#2563EB', soft: 'rgba(37,99,235,0.12)',
      name: { en: 'English', hi: 'अंग्रेज़ी' },
      desc: { en: 'Grammar, Tenses, Vocab & Literature', hi: 'व्याकरण, काल, शब्दावली व साहित्य' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 8h6M9 12h6"/></svg>'
    },
    {
      id: 'hindi', color: '#EA580C', soft: 'rgba(234,88,12,0.12)',
      name: { en: 'Hindi', hi: 'हिंदी' },
      desc: { en: 'व्याकरण, संधि, समास, मुहावरे व साहित्य', hi: 'व्याकरण, संधि, समास, मुहावरे व साहित्य' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><text x="12" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="currentColor" stroke="none">अ</text></svg>'
    },
    {
      id: 'physics', color: '#7C3AED', soft: 'rgba(124,58,237,0.12)',
      name: { en: 'Physics', hi: 'भौतिक विज्ञान' },
      desc: { en: 'Motion, Force, Light, Electricity & Energy', hi: 'गति, बल, प्रकाश, विद्युत व ऊर्जा' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)"/></svg>'
    },
    {
      id: 'chemistry', color: '#059669', soft: 'rgba(5,150,105,0.12)',
      name: { en: 'Chemistry', hi: 'रसायन विज्ञान' },
      desc: { en: 'Matter, Acids, Elements & Reactions', hi: 'पदार्थ, अम्ल-क्षार, तत्व व अभिक्रियाएँ' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.5L5.2 17A2.8 2.8 0 0 0 7.7 21h8.6a2.8 2.8 0 0 0 2.5-4L14 8.5V3"/><path d="M7.5 15.5h9"/></svg>'
    },
    {
      id: 'biology', color: '#E11D48', soft: 'rgba(225,29,72,0.12)',
      name: { en: 'Biology', hi: 'जीव विज्ञान' },
      desc: { en: 'Plants, Human Body, Cell & Genetics', hi: 'पौधे, मानव शरीर, कोशिका व आनुवंशिकी' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>'
    }
  ];

  const EXTRA_SUB_MAP = {
    sanskrit: {
      id: 'sanskrit', color: '#D97706', soft: 'rgba(217,119,6,0.14)',
      name: { en: 'Sanskrit', hi: 'संस्कृत' },
      desc: { en: 'पीयूषम् साहित्य, संधि, समास, लकार व कारक', hi: 'पीयूषम् साहित्य, संधि, समास, लकार व कारक' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><text x="12" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="currentColor" stroke="none">सं</text></svg>'
    }
  };
  const BANDS = ['1-2', '3-5', '6-8', '9-10', '11-12'];
  const CLASS_TO_BAND = (c) => (c <= 2 ? '1-2' : c <= 5 ? '3-5' : c <= 8 ? '6-8' : c <= 10 ? '9-10' : '11-12');
  const SUB_MAP = Object.assign(Object.fromEntries(SUBJECTS.map((s) => [s.id, s])), EXTRA_SUB_MAP);
  const getSubMeta = (id) => SUB_MAP[id] || { id: String(id || 'gk'), color: '#4F46E5', soft: 'rgba(79,70,229,0.12)', name: { en: String(id || 'Quiz'), hi: String(id || 'क्विज़') }, icon: '' };

  const I18N = {
    en: {
      appSub: 'Class 1–12 • NCERT Quiz',
      navHome: 'Home', navStreak: 'Streak', navProgress: 'Progress', navSettings: 'Settings',
      classLabel: 'Class', selectClass: 'Select Class',
      dayStreak: 'Day Streak', bestStreak: 'Best', days: 'days',
      dailyGoal: 'Daily Goal', goalDone: 'Streak Lit!',
      dailyChallenge: 'Daily Streak Challenge',
      mixedBonus: '10 Mixed Qs • +30 XP',
      quickRevise: 'Revise Wrong',
      modePractice: 'Practice', modeTest: 'Timed Test',
      subjects: 'Subjects (All 7)',
      ncertTag: 'NCERT • CBSE',
      megaTitle: 'All-Subjects Mega Quiz',
      megaSub: 'Test Math, GK, English, Hindi, Physics, Chemistry & Biology together',
      accuracy: 'Accuracy', qsSolved: 'Qs Solved', totalXp: 'Total XP', activeDays: 'Active Days',
      freezeLabel: 'Streak Freezes',
      freezeInfo: 'Protects your streak if you miss 1 day. Earn 1 every 7-day streak (max 3).',
      calendarTitle: 'Study Calendar',
      badgesTitle: 'Achievements',
      masteryTitle: 'Subject Mastery',
      allClasses: 'All Classes', thisClass: 'Class',
      tabOverview: 'Overview', tabBookmarks: 'Bookmarks', tabWrong: 'Wrong Qs', tabHistory: 'History',
      weakHint: 'Focus Tip',
      weakDesc: (sub) => `Practice ${sub} next to boost your overall accuracy!`,
      noBookmarks: 'No bookmarked questions yet. Tap the star icon during any quiz to save tricky questions.',
      noWrong: 'No wrong answers pending review! Keep up the great accuracy.',
      noHistory: 'No quizzes completed yet. Start any subject from Home!',
      startWrongQuiz: 'Practice Wrong Questions',
      clearWrong: 'Clear List',
      revealAns: 'Show Answer', hideAns: 'Hide Answer',
      settingsTitle: 'App Settings',
      soundTitle: 'Sound Effects', soundDesc: 'Subtle chime for right & wrong answers',
      darkTitle: 'Dark Mode', darkDesc: 'Easy on the eyes for night study',
      goalTitle: 'Daily Streak Goal', goalDesc: 'Questions needed each day to keep your streak',
      langTitle: 'Default Language', langDesc: 'Switch between English & हिंदी anytime',
      backupTitle: 'Backup & Restore Progress',
      exportBtn: 'Copy Backup JSON', importBtn: 'Restore JSON',
      resetBtn: 'Reset All Progress',
      exitQuizTitle: 'Leave this quiz?',
      exitQuizBody: 'Your current quiz progress will be lost if you exit now.',
      cancel: 'Cancel', exit: 'Exit', submit: 'Submit Test',
      submitTitle: 'Submit your test?',
      submitBody: (ans, tot) => `You answered ${ans} of ${tot} questions. Submit now to see your score and explanations?`,
      prev: 'Previous', next: 'Next', finish: 'View Result',
      correct: 'Correct!', wrong: 'Not quite right',
      explanation: 'Explanation', bothLang: 'EN+हिं',
      markReview: 'Mark', marked: 'Marked',
      reviewAll: 'All', reviewWrong: 'Wrong', reviewBook: 'Saved',
      retryWrong: 'Retry Wrong', newQuiz: 'New Quiz', backHome: 'Back Home',
      yourAns: 'Your answer', correctAns: 'Correct answer', skipped: 'Skipped',
      easy: 'Easy', med: 'Medium', hard: 'Hard',
      levelPrefix: 'Level',
      noDataDay: 'No quiz activity on this date.'
    },
    hi: {
      appSub: 'कक्षा 1–12 • NCERT क्विज़',
      navHome: 'होम', navStreak: 'स्ट्रीक', navProgress: 'प्रगति', navSettings: 'सेटिंग्स',
      classLabel: 'कक्षा', selectClass: 'कक्षा चुनें',
      dayStreak: 'दिन की स्ट्रीक', bestStreak: 'सर्वश्रेष्ठ', days: 'दिन',
      dailyGoal: 'दैनिक लक्ष्य', goalDone: 'स्ट्रीक सक्रिय!',
      dailyChallenge: 'डेली स्ट्रीक चैलेंज',
      mixedBonus: '10 मिक्स प्रश्न • +30 XP',
      quickRevise: 'गलत दोहराएँ',
      modePractice: 'अभ्यास', modeTest: 'टाइम टेस्ट',
      subjects: 'सभी 7 विषय',
      ncertTag: 'NCERT • CBSE',
      megaTitle: 'सभी विषयों का मेगा क्विज़',
      megaSub: 'गणित, GK, अंग्रेज़ी, हिंदी, भौतिकी, रसायन और जीव विज्ञान एक साथ',
      accuracy: 'सटीकता', qsSolved: 'हल प्रश्न', totalXp: 'कुल XP', activeDays: 'सक्रिय दिन',
      freezeLabel: 'स्ट्रीक फ्रीज़',
      freezeInfo: '1 दिन छूटने पर स्ट्रीक बचाता है। हर 7 दिन की स्ट्रीक पर 1 मिलता है (अधिकतम 3)।',
      calendarTitle: 'अध्ययन कैलेंडर',
      badgesTitle: 'उपलब्धियाँ',
      masteryTitle: 'विषय-वार पकड़',
      allClasses: 'सभी कक्षाएँ', thisClass: 'कक्षा',
      tabOverview: 'सारांश', tabBookmarks: 'बुकमार्क', tabWrong: 'गलत प्रश्न', tabHistory: 'इतिहास',
      weakHint: 'सुझाव',
      weakDesc: (sub) => `अपना स्कोर बढ़ाने के लिए अगला अभ्यास ${sub} का करें!`,
      noBookmarks: 'अभी कोई बुकमार्क नहीं है। क्विज़ में किसी भी प्रश्न को सेव करने के लिए स्टार दबाएँ।',
      noWrong: 'दोहराने के लिए कोई गलत प्रश्न नहीं है! शानदार प्रदर्शन!',
      noHistory: 'अभी कोई क्विज़ पूरा नहीं हुआ। होम से कोई भी विषय शुरू करें!',
      startWrongQuiz: 'गलत प्रश्नों का अभ्यास करें',
      clearWrong: 'सूची साफ करें',
      revealAns: 'उत्तर देखें', hideAns: 'उत्तर छिपाएँ',
      settingsTitle: 'ऐप सेटिंग्स',
      soundTitle: 'ध्वनि प्रभाव', soundDesc: 'सही व गलत उत्तर पर हल्की ध्वनि',
      darkTitle: 'डार्क मोड', darkDesc: 'रात में पढ़ाई के लिए आरामदायक थीम',
      goalTitle: 'दैनिक स्ट्रीक लक्ष्य', goalDesc: 'स्ट्रीक बनाए रखने के लिए रोज़ कितने प्रश्न हल करें',
      langTitle: 'मुख्य भाषा', langDesc: 'कभी भी English और हिंदी में बदलें',
      backupTitle: 'बैकअप व रीस्टोर',
      exportBtn: 'बैकअप JSON कॉपी करें', importBtn: 'JSON रीस्टोर करें',
      resetBtn: 'सारा डेटा रीसेट करें',
      exitQuizTitle: 'क्विज़ छोड़ें?',
      exitQuizBody: 'अभी बाहर निकलने पर इस क्विज़ की प्रगति सेव नहीं होगी।',
      cancel: 'रद्द करें', exit: 'बाहर निकलें', submit: 'टेस्ट सबमिट करें',
      submitTitle: 'टेस्ट सबमिट करें?',
      submitBody: (ans, tot) => `आपने ${tot} में से ${ans} प्रश्नों के उत्तर दिए हैं। परिणाम और व्याख्या देखें?`,
      prev: 'पिछला', next: 'अगला', finish: 'परिणाम देखें',
      correct: 'बिल्कुल सही!', wrong: 'यह सही नहीं है',
      explanation: 'व्याख्या', bothLang: 'EN+हिं',
      markReview: 'चिह्नित', marked: 'चिह्नित ✓',
      reviewAll: 'सभी', reviewWrong: 'गलत', reviewBook: 'सेव किए',
      retryWrong: 'गलत दोबारा करें', newQuiz: 'नया क्विज़', backHome: 'होम पर जाएँ',
      yourAns: 'आपका उत्तर', correctAns: 'सही उत्तर', skipped: 'छोड़ा गया',
      easy: 'आसान', med: 'मध्यम', hard: 'कठिन',
      levelPrefix: 'लेवल',
      noDataDay: 'इस तारीख पर कोई क्विज़ रिकॉर्ड नहीं है।'
    }
  };

  const BADGES = [
    { id: 'first', emoji: '🎯', en: 'First Step', hi: 'पहला कदम', descEn: 'Complete 1 quiz', descHi: '1 क्विज़ पूरा करें', test: (s) => s.history.length >= 1 },
    { id: 'streak3', emoji: '🔥', en: '3-Day Spark', hi: '3 दिन की चिंगारी', descEn: 'Reach 3-day streak', descHi: '3 दिन की स्ट्रीक', test: (s) => s.streak.best >= 3 },
    { id: 'streak7', emoji: '⚡', en: '7-Day Fire', hi: '7 दिन का जोश', descEn: 'Reach 7-day streak', descHi: '7 दिन की स्ट्रीक', test: (s) => s.streak.best >= 7 },
    { id: 'streak30', emoji: '👑', en: '30-Day Legend', hi: '30 दिन के चैंपियन', descEn: 'Reach 30-day streak', descHi: '30 दिन की स्ट्रीक', test: (s) => s.streak.best >= 30 },
    { id: 'perfect', emoji: '💯', en: 'Perfect Score', hi: 'पूरे अंक', descEn: 'Score 100% (5+ Qs)', descHi: '5+ प्रश्न में 100% स्कोर', test: (s) => s.history.some((h) => h.total >= 5 && h.correct === h.total) },
    { id: 'q50', emoji: '📚', en: 'Scholar 50', hi: 'विद्वान 50', descEn: 'Solve 50 questions', descHi: '50 प्रश्न हल करें', test: (s) => s.stats.totalQs >= 50 },
    { id: 'q200', emoji: '🏆', en: 'Master 200', hi: 'मास्टर 200', descEn: 'Solve 200 questions', descHi: '200 प्रश्न हल करें', test: (s) => s.stats.totalQs >= 200 },
    { id: 'all7', emoji: '🌈', en: 'All-Rounder', hi: 'ऑलराउंडर', descEn: 'Try all 7 subjects', descHi: 'सभी 7 विषय हल करें', test: (s) => SUBJECTS.every((sub) => (s.stats.bySubject[sub.id]?.qs || 0) > 0) },
    { id: 'bilingual', emoji: '🌐', en: 'Bilingual Pro', hi: 'द्विभाषी प्रवीण', descEn: 'Switch EN & हिंदी', descHi: 'EN व हिंदी दोनों उपयोग करें', test: (s) => !!s.stats.usedBothLang }
  ];

  // Combine question bank (base static packs + new BSEB PYQ update pack)
  const ALL_BSEB_STATIC = []
    .concat(window.VIDYA_BSEB_10 || [])
    .concat(window.VIDYA_BSEB_12 || [])
    .concat(window.VIDYA_BSEB_2027 || [])
    .concat(window.VIDYA_BSEB_EXTRA_OBJ || [])
    .concat(window.VIDYA_BSEB_PRED_OBJ || [])
    .concat(window.VIDYA_BSEB_2027_SUPER_OBJ || [])
    .concat(window.VIDYA_BSEB_PRED_100_OBJ || [])
    .concat(window.VIDYA_BSEB_PYQ_UPDATE || []);

  const ALL_BSEB = window.VIDYA_SMART_Q ? window.VIDYA_SMART_Q.dedupePool(ALL_BSEB_STATIC) : ALL_BSEB_STATIC;

  const ALL_BSEB_SUBJ_COUNT =
    ((window.VIDYA_BSEB_SUBJ_10 || []).length) +
    ((window.VIDYA_BSEB_SUBJ_12 || []).length) +
    ((window.VIDYA_BSEB_EXTRA_SUBJ || []).length) +
    ((window.VIDYA_BSEB_PRED_SUBJ || []).length) +
    ((window.VIDYA_BSEB_2027_SUPER_SUBJ || []).length) +
    ((window.VIDYA_BSEB_PRED_100_SUBJ || []).length);

  const ALL_SUBJ_1_12_COUNT =
    ((window.VIDYA_SUBJ_1TO5 || []).length) +
    ((window.VIDYA_SUBJ_6TO8 || []).length) +
    ((window.VIDYA_SUBJ_9_11 || []).length) +
    ((window.VIDYA_SUBJ_500 || []).length) +
    ALL_BSEB_SUBJ_COUNT;

  const ALL_CURATED = []
    .concat(window.VIDYA_CORE || [])
    .concat(window.VIDYA_SCIENCE || [])
    .concat((window.VIDYA_MATH && window.VIDYA_MATH.MATH_CURATED) || [])
    .concat(window.VIDYA_BANK_1TO12 || [])
    .concat(ALL_BSEB);

  const Q_BY_ID = Object.fromEntries(ALL_CURATED.map((q) => [q.id, q]));

  function getDynamicBsebPool() {
    const extra = (state && Array.isArray(state.autoQuestions)) ? state.autoQuestions : [];
    const adminQs = (state && Array.isArray(state.adminQuestions)) ? state.adminQuestions : [];
    const merged = ALL_BSEB.concat(adminQs).concat(extra);
    return window.VIDYA_SMART_Q ? window.VIDYA_SMART_Q.dedupePool(merged, state && state.disabledQIds) : merged;
  }

  function findQuestionById(id) {
    if (Q_BY_ID[id]) return Q_BY_ID[id];
    if (state && state.cachedQuestions && state.cachedQuestions[id]) return state.cachedQuestions[id];
    if (state && Array.isArray(state.adminQuestions)) {
      const a = state.adminQuestions.find((q) => q && q.id === id);
      if (a) return a;
    }
    if (state && Array.isArray(state.autoQuestions)) {
      const f = state.autoQuestions.find((q) => q && q.id === id);
      if (f) return f;
    }
    return null;
  }

  function getLocalDateKey(d) {
    const dt = d || new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function dayDiff(k1, k2) {
    const a = parseDateKey(k1);
    const b = parseDateKey(k2);
    return Math.round((b - a) / 86400000);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function defaultState() {
    return {
      lang: 'en',
      theme: 'light',
      sound: true,
      selectedClass: 8,
      mode: 'practice',
      quizLen: 10,
      xp: 0,
      streak: {
        current: 0,
        best: 0,
        freezes: 1,
        lastActiveDate: null,
        dailyGoal: 5,
        lastMilestone: 0
      },
      historyByDate: {},
      stats: {
        totalQs: 0,
        totalCorrect: 0,
        usedBothLang: false,
        bySubject: {},
        byClassSubject: {}
      },
      bookmarks: [],
      wrongPool: [],
      cachedQuestions: {},
      autoQuestions: [],
      autoAddEnabled: true,
      autoUpdateEnabled: true,
      autoApplyUpdate: true,
      lastUpdateCheck: null,
      autoStats: { totalAdded: 0, lastRun: null, feedVersion: 0 },
      accounts: [],
      doubts: [],
      assignments: [],
      supportTickets: [],
      supportContact: { email: 'kumarshankar87099@gmail.com', whatsapp: '' },
      offlineMode: false,
      autoSyncEnabled: true,
      offlinePacks: [],
      revisedPacks: [],
      savedNoteIds: [],
      syncedNotes: [],
      syncedTips: [],
      studyPlan: [],
      flashMastered: [],
      syncMeta: { lastSyncTs: 0, notesFeedVersion: 0, lastStatus: 'idle', lastAdded: 0, dirtyProgress: 0, lastSnapshotTs: 0 },
      events: null,
      qMemory: {},
      seenIds: [],
      recentQIds: [],
      disabledQIds: [],
      adminQuestions: [],
      adminSubjQuestions: [],
      adminPapers: [],
      adminCfg: { pinEnabled: true, pinSalt: '', pinHash: '', customPinSet: false },
      quizSeq: 0,
      history: [],
      learnedSubj: [],
      profile: {
        name: '', avatar: '🎓', board: 'BSEB', targetYear: '2027',
        district: '', provider: 'guest', email: '', loggedIn: false, loginPromptShown: false
      }
    };
  }

  let state = loadState();
  let activeTab = 'home';
  let libSubTab = 'overview';
  let masteryScope = 'class';
  let calDate = new Date();
  let selectedCalKey = getLocalDateKey();
  let quiz = null;
  let quizTimer = null;
  let bothLangMode = false;
  let reviewFilter = 'all';
  let bsebClass = 'all'; // '10' | '12' | 'all'
  let bsebSub = 'all';
  let bsebCount = 25;

  const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;
  const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  const ALLOWED_AVATARS = ['🎓', '🔥', '📚', '🚀', '👑', '🌟', '🧠', '🦉', '🎯', '⚡'];

  function safeInt(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.trunc(n)));
  }

  function sanitizeQuestionObj(q) {
    if (!q || typeof q !== 'object' || !SAFE_ID_RE.test(String(q.id || ''))) return null;
    if (!q.q || typeof q.q !== 'object' || !q.opts || typeof q.opts !== 'object' || !q.exp || typeof q.exp !== 'object') return null;
    if (!Array.isArray(q.opts.en) || q.opts.en.length !== 4) return null;
    const ans = safeInt(q.ans, 0, 3, -1);
    if (ans < 0) return null;
    const subId = SUB_MAP[q.subject] ? q.subject : 'gk';
    const optsEn = q.opts.en.slice(0, 4).map((x) => String(x == null ? '' : x).slice(0, 200));
    const optsHi = Array.isArray(q.opts.hi) && q.opts.hi.length === 4
      ? q.opts.hi.slice(0, 4).map((x) => String(x == null ? '' : x).slice(0, 200))
      : optsEn.slice();
    return {
      id: String(q.id),
      subject: subId,
      band: BANDS.includes(q.band) ? q.band : '9-10',
      ch: String(q.ch || 'General').slice(0, 80),
      diff: ['easy', 'med', 'hard'].includes(q.diff) ? q.diff : 'med',
      guess2027: !!q.guess2027,
      q: { en: String(q.q.en || '').slice(0, 500), hi: String(q.q.hi || q.q.en || '').slice(0, 500) },
      opts: { en: optsEn, hi: optsHi },
      ans,
      exp: { en: String(q.exp.en || '').slice(0, 800), hi: String(q.exp.hi || q.exp.en || '').slice(0, 800) }
    };
  }

  function sanitizeState(parsed) {
    const base = defaultState();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;

    base.lang = parsed.lang === 'hi' ? 'hi' : 'en';
    base.theme = parsed.theme === 'dark' ? 'dark' : 'light';
    base.sound = parsed.sound !== false;
    base.selectedClass = safeInt(parsed.selectedClass, 1, 12, 8);
    base.mode = parsed.mode === 'test' ? 'test' : 'practice';
    base.quizLen = [5, 10, 15, 20].includes(Number(parsed.quizLen)) ? Number(parsed.quizLen) : 10;
    base.xp = safeInt(parsed.xp, 0, 10000000, 0);

    if (parsed.streak && typeof parsed.streak === 'object') {
      base.streak.current = safeInt(parsed.streak.current, 0, 10000, 0);
      base.streak.best = safeInt(parsed.streak.best, 0, 10000, 0);
      base.streak.freezes = safeInt(parsed.streak.freezes, 0, 3, 1);
      base.streak.lastActiveDate = typeof parsed.streak.lastActiveDate === 'string' && DATE_KEY_RE.test(parsed.streak.lastActiveDate)
        ? parsed.streak.lastActiveDate : null;
      base.streak.dailyGoal = [5, 10, 15, 20].includes(Number(parsed.streak.dailyGoal)) ? Number(parsed.streak.dailyGoal) : 5;
      base.streak.lastMilestone = safeInt(parsed.streak.lastMilestone, 0, 10000, 0);
    }

    if (parsed.historyByDate && typeof parsed.historyByDate === 'object' && !Array.isArray(parsed.historyByDate)) {
      const keys = Object.keys(parsed.historyByDate).filter((k) => DATE_KEY_RE.test(k)).slice(-730);
      keys.forEach((k) => {
        const d = parsed.historyByDate[k];
        if (!d || typeof d !== 'object') return;
        base.historyByDate[k] = {
          qs: safeInt(d.qs, 0, 100000, 0),
          correct: safeInt(d.correct, 0, 100000, 0),
          xp: safeInt(d.xp, 0, 1000000, 0),
          quizzes: safeInt(d.quizzes, 0, 10000, 0)
        };
      });
    }

    if (parsed.stats && typeof parsed.stats === 'object') {
      base.stats.totalQs = safeInt(parsed.stats.totalQs, 0, 10000000, 0);
      base.stats.totalCorrect = safeInt(parsed.stats.totalCorrect, 0, 10000000, 0);
      base.stats.usedBothLang = !!parsed.stats.usedBothLang;
      if (parsed.stats.bySubject && typeof parsed.stats.bySubject === 'object' && !Array.isArray(parsed.stats.bySubject)) {
        Object.keys(parsed.stats.bySubject).forEach((sid) => {
          if (!SUB_MAP[sid]) return;
          const v = parsed.stats.bySubject[sid];
          if (!v || typeof v !== 'object') return;
          base.stats.bySubject[sid] = { qs: safeInt(v.qs, 0, 1000000, 0), correct: safeInt(v.correct, 0, 1000000, 0) };
        });
      }
      if (parsed.stats.byClassSubject && typeof parsed.stats.byClassSubject === 'object' && !Array.isArray(parsed.stats.byClassSubject)) {
        Object.keys(parsed.stats.byClassSubject).forEach((k) => {
          const m = /^(\d{1,2}):([a-z]+)$/.exec(k);
          if (!m) return;
          const c = Number(m[1]);
          if (c < 1 || c > 12 || !SUB_MAP[m[2]]) return;
          const v = parsed.stats.byClassSubject[k];
          if (!v || typeof v !== 'object') return;
          base.stats.byClassSubject[k] = { qs: safeInt(v.qs, 0, 1000000, 0), correct: safeInt(v.correct, 0, 1000000, 0) };
        });
      }
    }

    base.bookmarks = Array.isArray(parsed.bookmarks)
      ? Array.from(new Set(parsed.bookmarks.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(0, 150)
      : [];
    base.wrongPool = Array.isArray(parsed.wrongPool)
      ? Array.from(new Set(parsed.wrongPool.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(0, 80)
      : [];
    base.learnedSubj = Array.isArray(parsed.learnedSubj)
      ? Array.from(new Set(parsed.learnedSubj.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(0, 1500)
      : [];
    base.seenIds = Array.isArray(parsed.seenIds)
      ? Array.from(new Set(parsed.seenIds.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(-25000)
      : [];
    base.recentQIds = Array.isArray(parsed.recentQIds)
      ? Array.from(new Set(parsed.recentQIds.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(0, 100)
      : [];
    base.disabledQIds = Array.isArray(parsed.disabledQIds)
      ? Array.from(new Set(parsed.disabledQIds.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(0, 2000)
      : [];
    if (Array.isArray(parsed.adminQuestions)) {
      base.adminQuestions = parsed.adminQuestions.slice(0, 500).map((raw) => {
        const clean = sanitizeQuestionObj(raw);
        if (!clean) return null;
        clean.examClass = safeInt(raw && raw.examClass, 1, 12, 10);
        clean.board = (clean.examClass === 10 || clean.examClass === 12) ? 'bseb' : 'ncert';
        return clean;
      }).filter(Boolean);
    }
    if (Array.isArray(parsed.adminSubjQuestions)) {
      base.adminSubjQuestions = parsed.adminSubjQuestions.slice(0, 500).map((s) => {
        if (!s || typeof s !== 'object' || !SAFE_ID_RE.test(String(s.id || ''))) return null;
        if (!s.q || !s.a) return null;
        const cls = safeInt(s.examClass, 1, 12, 10);
        return {
          id: String(s.id),
          subject: SUB_MAP[s.subject] ? s.subject : 'gk',
          examClass: cls,
          band: CLASS_TO_BAND(cls),
          board: (cls === 10 || cls === 12) ? 'bseb' : 'ncert',
          marks: Number(s.marks) === 5 ? 5 : 2,
          guess2027: cls === 10 || cls === 12,
          ch: String(s.ch || 'Admin Q&A').slice(0, 60),
          q: { en: String(s.q.en || '').slice(0, 500), hi: String(s.q.hi || s.q.en || '').slice(0, 500) },
          a: { en: String(s.a.en || '').slice(0, 1500), hi: String(s.a.hi || s.a.en || '').slice(0, 1500) }
        };
      }).filter(Boolean);
    }
    if (Array.isArray(parsed.adminPapers)) {
      base.adminPapers = parsed.adminPapers.slice(0, 50).map((p) => {
        if (!p || typeof p !== 'object' || !SAFE_ID_RE.test(String(p.id || ''))) return null;
        const title = String(p.title || '').trim().slice(0, 80);
        if (!title) return null;
        return {
          id: String(p.id),
          title,
          cls: p.cls === 'all' ? 'all' : safeInt(p.cls, 1, 12, 10),
          subject: p.subject === 'all' || SUB_MAP[p.subject] ? p.subject : 'all',
          mcqCount: safeInt(p.mcqCount, 5, 100, 30),
          subjCount: safeInt(p.subjCount, 0, 20, 5),
          mins: safeInt(p.mins, 5, 180, 30)
        };
      }).filter(Boolean);
    }
    if (parsed.adminCfg && typeof parsed.adminCfg === 'object') {
      base.adminCfg = {
        pinEnabled: parsed.adminCfg.pinEnabled !== false,
        pinSalt: String(parsed.adminCfg.pinSalt || '').slice(0, 32),
        pinHash: String(parsed.adminCfg.pinHash || '').slice(0, 128),
        customPinSet: !!parsed.adminCfg.customPinSet
      };
    }

    base.autoAddEnabled = parsed.autoAddEnabled !== false;
    base.autoUpdateEnabled = parsed.autoUpdateEnabled !== false;
    base.autoApplyUpdate = parsed.autoApplyUpdate !== false;
    base.lastUpdateCheck = typeof parsed.lastUpdateCheck === 'string' && parsed.lastUpdateCheck.length <= 32 ? parsed.lastUpdateCheck : null;
    base.quizSeq = safeInt(parsed.quizSeq, 0, 1000000, 0);
    if (parsed.events && typeof parsed.events === 'object' && !Array.isArray(parsed.events)) {
      const e = parsed.events;
      base.events = {
        played: safeInt(e.played, 0, 100000, 0),
        wins: safeInt(e.wins, 0, 100000, 0),
        bossWins: safeInt(e.bossWins, 0, 100000, 0),
        bestCombo: safeInt(e.bestCombo, 0, 1000, 0),
        eventXp: safeInt(e.eventXp, 0, 10000000, 0),
        todayDate: typeof e.todayDate === 'string' && DATE_KEY_RE.test(e.todayDate) ? e.todayDate : getLocalDateKey(),
        todayEvents: safeInt(e.todayEvents, 0, 1000, 0),
        todayCombo: safeInt(e.todayCombo, 0, 1000, 0),
        todayBossWin: safeInt(e.todayBossWin, 0, 1000, 0),
        claimed: Array.isArray(e.claimed) ? e.claimed.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)).slice(0, 12) : []
      };
    }
    if (Array.isArray(parsed.doubts)) {
      base.doubts = parsed.doubts.slice(0, 20).map((d) => {
        if (!d || typeof d !== 'object') return null;
        const q = String(d.q || '').trim().slice(0, 260);
        if (!q) return null;
        return {
          q,
          tag: String(d.tag || 'Solved').slice(0, 24),
          ts: safeInt(d.ts, 0, 9999999999999, 0)
        };
      }).filter(Boolean);
    }
    if (Array.isArray(parsed.assignments)) {
      base.assignments = parsed.assignments.slice(0, 25).map((a) => {
        if (!a || typeof a !== 'object') return null;
        const id = String(a.id || '').slice(0, 48);
        if (!id || !SAFE_ID_RE.test(id)) return null;
        const qIds = Array.isArray(a.qIds) ? a.qIds.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)).slice(0, 20) : [];
        const customQs = Array.isArray(a.customQs) ? a.customQs.slice(0, 12).map((raw) => sanitizeQuestionObj(raw)).filter(Boolean) : [];
        const answers = Array.isArray(a.answers) ? a.answers.slice(0, qIds.length).map((x) => (x === 0 || x === 1 || x === 2 || x === 3) ? x : null) : new Array(qIds.length).fill(null);
        const subjIds = Array.isArray(a.subjIds) ? a.subjIds.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)).slice(0, 5) : [];
        const subjDone = Array.isArray(a.subjDone) ? a.subjDone.slice(0, subjIds.length).map((x) => !!x) : new Array(subjIds.length).fill(false);
        const res = (a.result && typeof a.result === 'object') ? {
          correct: safeInt(a.result.correct, 0, 100, 0),
          total: safeInt(a.result.total, 1, 100, 1),
          pct: safeInt(a.result.pct, 0, 100, 0),
          subjBonus: safeInt(a.result.subjBonus, 0, 10, 0),
          xpEarned: safeInt(a.result.xpEarned, 0, 10000, 0),
          grade: ['A+', 'A', 'B', 'C', 'D'].includes(a.result.grade) ? a.result.grade : 'C',
          weakTopics: Array.isArray(a.result.weakTopics) ? a.result.weakTopics.slice(0, 5).map((t) => String(t).slice(0, 60)) : [],
          strongTopics: Array.isArray(a.result.strongTopics) ? a.result.strongTopics.slice(0, 5).map((t) => String(t).slice(0, 60)) : [],
          topWeakSub: String(a.result.topWeakSub || 'all').slice(0, 20),
          summary: String(a.result.summary || '').slice(0, 240)
        } : null;
        return {
          id,
          title: String(a.title || 'AI Assignment').trim().slice(0, 72),
          cls: safeInt(a.cls, 1, 12, base.selectedClass),
          subject: String(a.subject || 'all').slice(0, 20),
          focus: ['adaptive', 'weak', 'mistakes', 'exam2027'].includes(a.focus) ? a.focus : 'adaptive',
          status: ['pending', 'in_progress', 'completed'].includes(a.status) ? a.status : 'pending',
          createdAt: safeInt(a.createdAt, 0, 9999999999999, 0),
          dueTs: a.dueTs ? safeInt(a.dueTs, 0, 9999999999999, 0) : null,
          qIds, customQs, answers, subjIds, subjDone, result: res
        };
      }).filter(Boolean);
    }
    if (Array.isArray(parsed.supportTickets)) {
      base.supportTickets = parsed.supportTickets.slice(0, 30).map((t) => {
        if (!t || typeof t !== 'object') return null;
        const msg = String(t.msg || '').trim().slice(0, 800);
        if (!msg) return null;
        return {
          id: String(t.id || 'VS-0000').replace(/[^A-Za-z0-9\-]/g, '').slice(0, 16),
          cat: ['question', 'bug', 'streak', 'update', 'assignment', 'feedback'].includes(t.cat) ? t.cat : 'bug',
          severity: ['low', 'medium', 'urgent'].includes(t.severity) ? t.severity : 'medium',
          qRef: String(t.qRef || '').slice(0, 120),
          msg,
          diag: String(t.diag || '').slice(0, 1200),
          ts: safeInt(t.ts, 0, 9999999999999, 0),
          status: t.status === 'resolved' ? 'resolved' : 'open'
        };
      }).filter(Boolean);
    }
    if (parsed.supportContact && typeof parsed.supportContact === 'object') {
      const em = String(parsed.supportContact.email || '').trim().slice(0, 90);
      base.supportContact = {
        email: em || 'kumarshankar87099@gmail.com',
        whatsapp: String(parsed.supportContact.whatsapp || '').replace(/[^\d+]/g, '').slice(0, 16)
      };
    }
    if (Array.isArray(parsed.studyPlan)) {
      base.studyPlan = parsed.studyPlan.slice(0, 40).map((t) => {
        if (!t || typeof t !== 'object') return null;
        const id = String(t.id || '').slice(0, 40);
        const title = String(t.title || '').trim().slice(0, 90);
        if (!id || !title) return null;
        return {
          id, title,
          subject: String(t.subject || 'all').slice(0, 20),
          mins: safeInt(t.mins, 5, 240, 30),
          slot: ['morning', 'afternoon', 'evening', 'night'].includes(t.slot) ? t.slot : 'morning',
          day: ['Daily', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].includes(t.day) ? t.day : 'Daily',
          priority: ['high', 'med', 'low'].includes(t.priority) ? t.priority : 'med',
          done: !!t.done,
          doneDate: typeof t.doneDate === 'string' && DATE_KEY_RE.test(t.doneDate) ? t.doneDate : ''
        };
      }).filter(Boolean);
    }
    base.flashMastered = Array.isArray(parsed.flashMastered)
      ? Array.from(new Set(parsed.flashMastered.filter((x) => typeof x === 'string' && x.length <= 64))).slice(0, 300)
      : [];
    base.offlineMode = !!parsed.offlineMode;
    base.autoSyncEnabled = parsed.autoSyncEnabled !== false;
    base.offlinePacks = Array.isArray(parsed.offlinePacks)
      ? Array.from(new Set(parsed.offlinePacks.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(0, 30)
      : [];
    base.revisedPacks = Array.isArray(parsed.revisedPacks)
      ? Array.from(new Set(parsed.revisedPacks.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(0, 30)
      : [];
    base.savedNoteIds = Array.isArray(parsed.savedNoteIds)
      ? Array.from(new Set(parsed.savedNoteIds.filter((x) => typeof x === 'string' && SAFE_ID_RE.test(x)))).slice(0, 100)
      : [];
    base.syncedTips = Array.isArray(parsed.syncedTips)
      ? parsed.syncedTips.slice(0, 60).map((t) => {
          if (!t || typeof t !== 'object') return null;
          const id = String(t.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
          if (!id || !t.title || !t.body) return null;
          return {
            id,
            subject: String(t.subject || 'gk').slice(0, 20),
            tag: { en: String(t.tag?.en || 'Tip').slice(0, 32), hi: String(t.tag?.hi || t.tag?.en || 'टिप').slice(0, 32) },
            title: { en: String(t.title?.en || t.title || '').slice(0, 90), hi: String(t.title?.hi || t.title?.en || t.title || '').slice(0, 90) },
            body: { en: String(t.body?.en || t.body || '').slice(0, 320), hi: String(t.body?.hi || t.body?.en || t.body || '').slice(0, 320) },
            synced: true
          };
        }).filter(Boolean)
      : [];
    base.syncedNotes = Array.isArray(parsed.syncedNotes)
      ? parsed.syncedNotes.slice(0, 30).map((n) => {
          if (!n || typeof n !== 'object') return null;
          const id = String(n.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
          if (!id || !n.title || !Array.isArray(n.sections)) return null;
          const secs = n.sections.slice(0, 8).map((s) => {
            if (!s || !s.h || !Array.isArray(s.items)) return null;
            return {
              h: { en: String(s.h?.en || s.h || '').slice(0, 90), hi: String(s.h?.hi || s.h?.en || s.h || '').slice(0, 90) },
              items: s.items.slice(0, 12).map((it) => String(it || '').slice(0, 240)).filter(Boolean)
            };
          }).filter(Boolean);
          if (!secs.length) return null;
          return {
            id,
            subject: String(n.subject || 'gk').slice(0, 20),
            icon: String(n.icon || '📘').slice(0, 4),
            color: /^#[0-9a-fA-F]{6}$/.test(String(n.color || '')) ? n.color : '#4F46E5',
            type: { en: String(n.type?.en || 'Synced Notes').slice(0, 36), hi: String(n.type?.hi || n.type?.en || 'सिंक नोट्स').slice(0, 36) },
            title: { en: String(n.title?.en || n.title || '').slice(0, 90), hi: String(n.title?.hi || n.title?.en || n.title || '').slice(0, 90) },
            desc: { en: String(n.desc?.en || '').slice(0, 160), hi: String(n.desc?.hi || n.desc?.en || '').slice(0, 160) },
            sections: secs,
            synced: true
          };
        }).filter(Boolean)
      : [];
    if (parsed.syncMeta && typeof parsed.syncMeta === 'object') {
      base.syncMeta = {
        lastSyncTs: safeInt(parsed.syncMeta.lastSyncTs, 0, 9999999999999, 0),
        notesFeedVersion: safeInt(parsed.syncMeta.notesFeedVersion, 0, 10000, 0),
        lastStatus: ['idle', 'synced', 'offline', 'error'].includes(parsed.syncMeta.lastStatus) ? parsed.syncMeta.lastStatus : 'idle',
        lastAdded: safeInt(parsed.syncMeta.lastAdded, 0, 1000, 0),
        dirtyProgress: safeInt(parsed.syncMeta.dirtyProgress, 0, 100000, 0),
        lastSnapshotTs: safeInt(parsed.syncMeta.lastSnapshotTs, 0, 9999999999999, 0)
      };
    }
    if (Array.isArray(parsed.accounts)) {
      base.accounts = parsed.accounts.slice(0, 10).map((a) => {
        if (!a || typeof a !== 'object') return null;
        const name = String(a.name || '').trim().slice(0, 32);
        let contact = String(a.contact || '').trim().toLowerCase().replace(/\s+/g, '').slice(0, 80);
        if (contact && !contact.includes('@')) {
          const digits = contact.replace(/[\-\(\)\.]/g, '');
          if (/^\+91[6-9]\d{9}$/.test(digits)) contact = digits.slice(3);
          else if (/^91[6-9]\d{9}$/.test(digits)) contact = digits.slice(2);
          else if (/^0[6-9]\d{9}$/.test(digits)) contact = digits.slice(1);
          else contact = digits;
        }
        const salt = String(a.salt || '').slice(0, 32);
        const hash = String(a.hash || '').slice(0, 128);
        if (!name || !contact || !salt || !hash) return null;
        return {
          name, contact, salt, hash,
          avatar: ALLOWED_AVATARS.includes(a.avatar) ? a.avatar : '🎓',
          cls: safeInt(a.cls, 1, 12, 10),
          createdAt: safeInt(a.createdAt, 0, 9999999999999, 0)
        };
      }).filter(Boolean);
    }
    if (parsed.autoStats && typeof parsed.autoStats === 'object') {
      base.autoStats = {
        totalAdded: safeInt(parsed.autoStats.totalAdded, 0, 1000000, 0),
        lastRun: typeof parsed.autoStats.lastRun === 'string' && DATE_KEY_RE.test(parsed.autoStats.lastRun) ? parsed.autoStats.lastRun : null,
        feedVersion: safeInt(parsed.autoStats.feedVersion, 0, 10000, 0)
      };
    }
    if (Array.isArray(parsed.autoQuestions)) {
      base.autoQuestions = parsed.autoQuestions.slice(0, 240).map((raw) => {
        const clean = sanitizeQuestionObj(raw);
        if (!clean) return null;
        clean.board = 'bseb';
        clean.examClass = Number(raw && raw.examClass) === 12 ? 12 : 10;
        clean.autoGen = !!(raw && raw.autoGen);
        clean.pyqUpdate = !!(raw && raw.pyqUpdate);
        if (raw && raw.pyqTag) clean.pyqTag = String(raw.pyqTag).slice(0, 32);
        return clean;
      }).filter(Boolean);
    }
    if (parsed.qMemory && typeof parsed.qMemory === 'object' && !Array.isArray(parsed.qMemory)) {
      const mKeys = Object.keys(parsed.qMemory).filter((k) => SAFE_ID_RE.test(k)).slice(-20000);
      mKeys.forEach((id) => {
        const m = parsed.qMemory[id];
        if (!m || typeof m !== 'object') return;
        base.qMemory[id] = {
          seen: safeInt(m.seen, 0, 10000, 0),
          right: safeInt(m.right, 0, 10000, 0),
          wrong: safeInt(m.wrong, 0, 10000, 0),
          streak: safeInt(m.streak, 0, 1000, 0),
          wrongTag: !!m.wrongTag,
          dueAtQuiz: safeInt(m.dueAtQuiz, 0, 1000000, 0),
          lastQuiz: safeInt(m.lastQuiz, 0, 1000000, 0),
          lastTs: safeInt(m.lastTs, 0, 9999999999999, 0)
        };
      });
    }

    if (parsed.cachedQuestions && typeof parsed.cachedQuestions === 'object' && !Array.isArray(parsed.cachedQuestions)) {
      const keep = new Set(base.bookmarks.concat(base.wrongPool));
      Object.keys(parsed.cachedQuestions).forEach((id) => {
        if (!keep.has(id) || Q_BY_ID[id]) return;
        const clean = sanitizeQuestionObj(parsed.cachedQuestions[id]);
        if (clean) base.cachedQuestions[id] = clean;
      });
    }

    if (Array.isArray(parsed.history)) {
      base.history = parsed.history.slice(0, 50).map((h) => {
        if (!h || typeof h !== 'object') return null;
        const titleEn = typeof h.title === 'object' && h.title ? String(h.title.en || 'Quiz').slice(0, 80) : 'Quiz';
        const titleHi = typeof h.title === 'object' && h.title ? String(h.title.hi || titleEn).slice(0, 80) : titleEn;
        return {
          title: { en: titleEn, hi: titleHi },
          cls: safeInt(h.cls, 1, 12, 8),
          mode: ['test', 'omr', 'assignment', 'event'].includes(h.mode) ? h.mode : 'practice',
          correct: safeInt(h.correct, 0, 1000, 0),
          total: safeInt(h.total, 1, 1000, 1),
          pct: safeInt(h.pct, 0, 100, 0),
          xp: safeInt(h.xp, 0, 100000, 0),
          date: typeof h.date === 'string' && DATE_KEY_RE.test(h.date) ? h.date : getLocalDateKey()
        };
      }).filter(Boolean);
    }

    if (parsed.profile && typeof parsed.profile === 'object') {
      const p = parsed.profile;
      base.profile = {
        name: String(p.name || '').trim().slice(0, 32),
        avatar: ALLOWED_AVATARS.includes(p.avatar) ? p.avatar : '🎓',
        board: p.board === 'NCERT/CBSE' ? 'NCERT/CBSE' : 'BSEB',
        targetYear: p.targetYear === '2028' ? '2028' : '2027',
        district: String(p.district || '').trim().slice(0, 40),
        provider: ['guest', 'account', 'google', 'facebook'].includes(p.provider) ? p.provider : 'guest',
        email: String(p.email || '').trim().slice(0, 80),
        loggedIn: !!p.loggedIn,
        loginPromptShown: !!p.loginPromptShown
      };
    }

    return base;
  }

  function pruneCachedQuestions() {
    const keep = new Set(state.bookmarks.concat(state.wrongPool));
    Object.keys(state.cachedQuestions).forEach((id) => {
      if (!keep.has(id) || Q_BY_ID[id]) delete state.cachedQuestions[id];
    });
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return sanitizeState(parsed);
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(opts) {
    try {
      pruneCachedQuestions();
      if (!(opts && opts.skipDirty) && (!navigator.onLine || state.offlineMode)) {
        if (!state.syncMeta || typeof state.syncMeta !== 'object') {
          state.syncMeta = { lastSyncTs: 0, notesFeedVersion: 0, lastStatus: 'idle', lastAdded: 0, dirtyProgress: 0, lastSnapshotTs: 0 };
        }
        state.syncMeta.dirtyProgress = Math.min(9999, (state.syncMeta.dirtyProgress || 0) + 1);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore storage quota errors gracefully
    }
  }

  function t() {
    return I18N[state.lang] || I18N.en;
  }

  // Sound FX (Web Audio API synth)
  let audioCtx = null;
  function playTone(type) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        if (type === 'wrong') navigator.vibrate([16, 28, 16]);
        else if (type === 'correct') navigator.vibrate(10);
        else if (type === 'finish') navigator.vibrate([12, 24, 18]);
      }
    } catch (e) {}
    if (!state.sound) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const seq =
        type === 'correct' ? [[523.25, 0, 0.11], [659.25, 0.08, 0.15]] :
        type === 'wrong' ? [[240, 0, 0.16], [190, 0.09, 0.2]] :
        type === 'finish' ? [[523.25, 0, 0.12], [659.25, 0.1, 0.12], [783.99, 0.2, 0.22], [1046.5, 0.34, 0.28]] :
        [[420, 0, 0.04]];
      seq.forEach(([freq, delay, dur]) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type === 'wrong' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.08, now + delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      });
    } catch (e) {}
  }

  function showToast(msg) {
    const wrap = document.getElementById('toastWrap');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  function openModal({ title, bodyHtml, actions }) {
    const bd = document.getElementById('modalBackdrop');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    const actEl = document.getElementById('modalActions');
    actEl.innerHTML = '';
    actions.forEach((a) => {
      const btn = document.createElement('button');
      btn.className = `btn btn-sm ${a.cls || 'btn-secondary'}`;
      btn.textContent = a.label;
      btn.onclick = () => {
        closeModal();
        if (a.onClick) a.onClick();
      };
      actEl.appendChild(btn);
    });
    bd.classList.add('open');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.remove('open');
  }

  function fireConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const colors = ['#4F46E5', '#F59E0B', '#EF4444', '#10B981', '#EC4899', '#3B82F6'];
    const parts = Array.from({ length: 75 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 140,
      y: h * 0.25 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 9,
      vy: -Math.random() * 7 - 2,
      sz: 5 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.25,
      c: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, w, h);
      parts.forEach((p) => {
        p.vy += 0.22;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - frame / 95);
        ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.65);
        ctx.restore();
      });
      frame++;
      if (frame < 95) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(step);
  }

  // Check Streak health on app open
  function checkStreakContinuity() {
    const today = getLocalDateKey();
    const last = state.streak.lastActiveDate;
    if (!last || state.streak.current === 0) return;
    const diff = dayDiff(last, today);
    if (diff === 2 && state.streak.freezes > 0) {
      // Missed exactly 1 day -> consume freeze automatically!
      const missed = parseDateKey(today);
      missed.setDate(missed.getDate() - 1);
      state.streak.freezes -= 1;
      state.streak.lastActiveDate = getLocalDateKey(missed);
      saveState();
      setTimeout(() => {
        showToast(state.lang === 'hi'
          ? '🧊 स्ट्रीक फ्रीज़ ने आपकी स्ट्रीक बचा ली!'
          : '🧊 Streak Freeze saved your streak!');
      }, 450);
    } else if (diff > 1) {
      state.streak.current = 0;
      state.streak.lastMilestone = 0;
      saveState();
    }
  }

  function getLevelInfo(xp) {
    const levels = [
      { min: 0, en: 'Starter', hi: 'शुरुआती' },
      { min: 150, en: 'Explorer', hi: 'खोजी' },
      { min: 400, en: 'Scholar', hi: 'विद्वान' },
      { min: 800, en: 'Achiever', hi: 'विजेता' },
      { min: 1500, en: 'Topper', hi: 'टॉपर' },
      { min: 2500, en: 'Legend', hi: 'महारथी' }
    ];
    let idx = 0;
    for (let i = 0; i < levels.length; i++) if (xp >= levels[i].min) idx = i;
    const cur = levels[idx];
    const nxt = levels[idx + 1];
    const pct = nxt ? Math.min(100, Math.round(((xp - cur.min) / (nxt.min - cur.min)) * 100)) : 100;
    return { num: idx + 1, name: cur[state.lang], pct, nextXp: nxt ? nxt.min : null };
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Build questions for a quiz (deduplicated + anti-repeat + spaced-repetition mistake tags + auto-gen fallback!)
  function getBsebPool(clsFilter, subFilter) {
    return getDynamicBsebPool().filter((q) => {
      const okCls = clsFilter === 'all' || String(q.examClass) === String(clsFilter);
      const okSub = subFilter === 'all' || q.subject === subFilter;
      return okCls && okSub;
    });
  }

  function buildQuizQuestions({ type, subjectId, cls, count, bsebClsFilter, bsebSubFilter }) {
    const band = CLASS_TO_BAND(cls);
    const bandIdx = BANDS.indexOf(band);
    const smart = window.VIDYA_SMART_Q;

    if (type === 'bseb' || type === 'bseb2027' || type === 'pred2027') {
      const dynBseb = getDynamicBsebPool();
      const base =
        type === 'pred2027'
          ? (window.VIDYA_PRED_2027_BOARD && window.VIDYA_PRED_2027_BOARD.getPredObj
              ? window.VIDYA_PRED_2027_BOARD.getPredObj()
              : [].concat(window.VIDYA_BSEB_PRED_OBJ || []).concat(window.VIDYA_BSEB_2027_SUPER_OBJ || []).concat(window.VIDYA_BSEB_PRED_100_OBJ || [])) :
        type === 'bseb2027' ? dynBseb.filter((q) => q.guess2027) :
        dynBseb;
      const pool = base.filter((q) => {
        const okCls = !bsebClsFilter || bsebClsFilter === 'all' || String(q.examClass) === String(bsebClsFilter);
        const okSub = !bsebSubFilter || bsebSubFilter === 'all' || q.subject === bsebSubFilter;
        return okCls && okSub;
      });
      if (smart) {
        return smart.pickQuestions(pool, count, state, {
          clsFilter: bsebClsFilter || cls,
          subFilter: bsebSubFilter || 'all',
          autoFill: type === 'bseb'
        });
      }
      const take = count === 'all' ? pool.length : Math.min(Number(count), pool.length);
      return shuffle(pool).slice(0, take);
    }

    if (type === 'wrong') {
      const pool = state.wrongPool.map((id) => findQuestionById(id)).filter(Boolean);
      return shuffle(pool).slice(0, Math.min(count, pool.length)).map((q) => {
        const m = (state.qMemory && state.qMemory[q.id]) || {};
        return Object.assign({}, q, { _reviewTag: true, _wrongCount: m.wrong || 1, _reviewStreak: m.streak || 0 });
      });
    }

    const pickForSubject = (sub, n) => {
      const out = [];
      const seen = new Set();
      const dynPool = ALL_CURATED.concat(state.adminQuestions || []).concat(state.autoQuestions || []);
      if (sub === 'math' && window.VIDYA_MATH) {
        // Blend up to 40% curated exact-class math (anti-repeat!), rest fresh procedural exact-class math!
        const exactCurated = dynPool.filter((q) => q.subject === 'math' && Number(q.examClass) === Number(cls));
        const curatedRaw = exactCurated.length >= Math.ceil(n * 0.4)
          ? exactCurated
          : exactCurated.concat(dynPool.filter((q) => q.subject === 'math' && q.band === band && Number(q.examClass) !== Number(cls)));
        const curTake = Math.min(Math.ceil(n * 0.4), curatedRaw.length);
        const curPicked = smart ? smart.pickQuestions(curatedRaw, curTake, state, { autoFill: false }) : shuffle(curatedRaw).slice(0, curTake);
        curPicked.forEach((q) => { out.push(q); seen.add(q.id); seen.add(q.q.en); });
        let guard = 0;
        while (out.length < n && guard < n * 6) {
          guard++;
          const g = window.VIDYA_MATH.generateMathForClass(cls);
          if (!seen.has(g.q.en)) {
            out.push(g);
            seen.add(g.q.en);
          }
        }
        return shuffle(out);
      }

      // Strictly prioritize exact Class (1–12) questions first, then same band, then closest bands — single smart pick!
      const exactCands = dynPool.filter((q) => q.subject === sub && Number(q.examClass) === Number(cls));
      let prioritized = exactCands;
      if (prioritized.length < n) {
        const byDist = BANDS.map((b, i) => ({ b, d: Math.abs(i - bandIdx) })).sort((a, b) => a.d - b.d);
        const extra = [];
        for (const { b } of byDist) {
          dynPool.forEach((q) => {
            if (q.subject === sub && q.band === b && Number(q.examClass) !== Number(cls)) extra.push(q);
          });
          if (prioritized.length + extra.length >= n * 2) break;
        }
        prioritized = prioritized.concat(extra);
      }

      if (smart) {
        return smart.pickQuestions(prioritized, n, state, { clsFilter: cls, subFilter: sub, autoFill: false });
      }
      return shuffle(prioritized).slice(0, n);
    };

    if (type === 'daily' || type === 'mega') {
      const mixed = [];
      const subs = shuffle(SUBJECTS.map((s) => s.id));
      const perSub = Math.max(2, Math.ceil(count / subs.length) + 1);
      const seen = new Set();
      const buckets = subs.map((sid) => pickForSubject(sid, perSub));
      let idx = 0;
      while (mixed.length < count && idx < perSub) {
        for (let b = 0; b < buckets.length && mixed.length < count; b++) {
          const cand = buckets[b][idx];
          if (cand && !seen.has(cand.id)) {
            mixed.push(cand);
            seen.add(cand.id);
          }
        }
        idx++;
      }
      return shuffle(mixed).slice(0, count);
    }

    return pickForSubject(subjectId, count);
  }

  function applyThemeAndLang() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('langEnBtn').classList.toggle('active', state.lang === 'en');
    document.getElementById('langHiBtn').classList.toggle('active', state.lang === 'hi');
    const themeBtn = document.getElementById('themeBtn');
    themeBtn.innerHTML = state.theme === 'dark'
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    document.getElementById('brandSub').textContent = t().appSub;
    document.getElementById('navLblHome').textContent = t().navHome;
    const nb = document.getElementById('navLblBseb');
    if (nb) nb.textContent = 'BSEB';
    const np27 = document.getElementById('navLblPred2027');
    if (np27) np27.textContent = '2027';
    const nr = document.getElementById('navLblRank');
    if (nr) nr.textContent = state.lang === 'hi' ? 'रैंक' : 'Rank';
    const ns = document.getElementById('navLblStreak');
    if (ns) ns.textContent = t().navStreak;
    document.getElementById('navLblProgress').textContent = t().navProgress;
    document.getElementById('navLblSettings').textContent = state.lang === 'hi' ? 'प्रोफ़ाइल' : 'Profile';
    document.getElementById('topStreakVal').textContent = state.streak.current;
    document.getElementById('topXpVal').textContent = state.xp;
    const tlb = document.getElementById('topLoginBtn');
    if (tlb) {
      const p = state.profile || {};
      tlb.textContent = p.loggedIn ? (p.avatar || '🎓') : '👤';
      tlb.classList.toggle('logged-in', !!p.loggedIn);
      tlb.title = p.loggedIn ? (p.name || 'Account') : (state.lang === 'hi' ? 'लॉगिन करें' : 'Login');
      tlb.setAttribute('aria-label', p.loggedIn ? 'Account' : 'Login');
    }
  }

  function renderHome() {
    const tr = t();
    const cls = state.selectedClass;
    const todayKey = getLocalDateKey();
    const todayData = state.historyByDate[todayKey] || { qs: 0, correct: 0, xp: 0 };
    const goal = state.streak.dailyGoal;
    const goalPct = Math.min(100, Math.round((todayData.qs / goal) * 100));
    const lit = todayData.qs >= goal;

    // 7-day strip (Mon–Sun of current week)
    const now = new Date();
    const dow = (now.getDay() + 6) % 7; // Mon=0..Sun=6
    const dayLetters = state.lang === 'hi'
      ? ['सो', 'मं', 'बु', 'गु', 'शु', 'श', 'र']
      : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const weekHtml = dayLetters.map((lbl, idx) => {
      const dt = new Date(now);
      dt.setDate(now.getDate() - dow + idx);
      const key = getLocalDateKey(dt);
      const dRec = state.historyByDate[key];
      const isDone = dRec && dRec.qs >= goal;
      const isToday = key === todayKey;
      return `<div class="week-day ${isDone ? 'done' : ''} ${isToday ? 'today' : ''}">
        <div class="week-dot">${isDone ? '🔥' : dt.getDate()}</div>
        <span>${lbl}</span>
      </div>`;
    }).join('');

    const classPills = Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `
      <button class="class-pill ${c === cls ? 'active' : ''}" data-cls="${c}">
        ${tr.classLabel} ${c}
      </button>
    `).join('');

    const subCards = SUBJECTS.map((s) => {
      const csKey = `${cls}:${s.id}`;
      const cs = state.stats.byClassSubject[csKey] || { qs: 0, correct: 0 };
      const acc = cs.qs > 0 ? Math.round((cs.correct / cs.qs) * 100) : null;
      const mastery = Math.min(100, Math.round((cs.correct / 15) * 100));
      return `
        <button class="subject-card" style="--sub-color:${s.color};--sub-soft:${s.soft}" data-start-sub="${s.id}">
          <div class="subject-top">
            <div class="subject-icon">${s.icon}</div>
            <span class="subject-acc tabular">${acc === null ? tr.classLabel + ' ' + cls : acc + '%'}</span>
          </div>
          <div>
            <div class="subject-name">${escapeHtml(s.name[state.lang])}</div>
            <div class="subject-desc">${escapeHtml(s.desc[state.lang])}</div>
          </div>
          <div class="sub-progress">
            <div class="sub-bar"><i style="width:${mastery}%"></i></div>
            <div class="sub-meta">
              <span class="tabular">${cs.qs} Qs</span>
              <span>${mastery}%</span>
            </div>
          </div>
        </button>`;
    }).join('');

    const wrongCount = state.wrongPool.length;
    const panel = document.getElementById('tab-home');
    panel.innerHTML = `
      <div class="class-strip-wrap">
        <div class="class-strip" id="classStrip">${classPills}</div>
      </div>

      <section class="streak-hero">
        <div class="streak-hero-top">
          <div class="streak-hero-left">
            <div class="flame-badge ${lit ? 'lit' : ''}">
              <svg viewBox="0 0 24 24" fill="${lit ? '#FDE047' : 'rgba(255,255,255,0.75)'}">
                <path d="M12 2c1 3.2 4.6 5.2 5.2 9.4.5 3.8-2.2 6.6-5.2 7-3-.4-5.7-3.2-5.2-7 .3-2.2 1.4-4 2.5-5.4.4 1.4 1.1 2.2 1.8 2.5-.6-2.4.1-4.8.9-6.5z"/>
              </svg>
            </div>
            <div>
              <div class="streak-big-num tabular">${state.streak.current} ${tr.dayStreak}</div>
              <div class="streak-caption">${tr.bestStreak}: ${state.streak.best} ${tr.days} • 🧊 ${state.streak.freezes}</div>
            </div>
          </div>
          <div class="streak-goal-chip ${lit ? 'done' : ''} tabular">
            ${lit ? '✓ ' + tr.goalDone : `${todayData.qs}/${goal} Qs`}
          </div>
        </div>
        <div class="goal-bar-track"><div class="goal-bar-fill" style="width:${goalPct}%"></div></div>
        <div class="week-strip">${weekHtml}</div>
        <div class="hero-cta-row">
          <button class="btn-hero" id="dailyChallengeBtn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg>
            <span>${tr.dailyChallenge}</span>
          </button>
          ${wrongCount > 0 ? `<button class="btn-hero-sec" id="quickWrongBtn">↺ ${tr.quickRevise} (${wrongCount})</button>` : ''}
        </div>
      </section>

      ${window.VIDYA_EVENTS ? window.VIDYA_EVENTS.renderHomeTeaserHtml(state) : ''}

      <section class="doubt-home-card">
        <div style="flex:1;min-width:0;">
          <span class="doubt-home-pill">🤖 ${state.lang === 'hi' ? 'तुरंत हल • 100% ऑफ़लाइन' : 'INSTANT TUTOR • 100% OFFLINE'}</span>
          <h3>${state.lang === 'hi' ? 'लाइव डाउट सॉल्वर' : 'Live Doubt Solver'}</h3>
          <p>${state.lang === 'hi' ? 'गणित समीकरण, Ohm नियम, लेंस क्षमता, संधि-समास या कोई भी विषय लिखें — तुरंत स्टेप-बाय-स्टेप उत्तर!' : 'Type any Math equation, Ohm’s Law, Lens power, or BSEB concept for instant step-by-step help!'}</p>
        </div>
        <button class="btn btn-primary btn-sm" id="openDoubtSolverBtn" style="white-space:nowrap;">💬 ${state.lang === 'hi' ? 'पूछें' : 'Ask Now'}</button>
      </section>

      <section class="home-tools-row">
        <button type="button" class="home-tool-card asgn" id="openAiAssignBtn">
          <div class="home-tool-top">
            <span class="home-tool-ico">📝</span>
            ${(() => {
              const p = window.VIDYA_ASSIGNMENT ? window.VIDYA_ASSIGNMENT.getPendingCount(state) : 0;
              return p > 0 ? `<span class="home-tool-badge tabular">${p} ${state.lang === 'hi' ? 'बाकी' : 'Due'}</span>` : `<span class="home-tool-badge ai">AI</span>`;
            })()}
          </div>
          <strong>${state.lang === 'hi' ? 'AI असाइनमेंट' : 'AI Assignment'}</strong>
          <small>${state.lang === 'hi' ? 'स्मार्ट सेट बनाएँ व होमवर्क हल करें' : 'Generator + Step-by-Step Solver'}</small>
        </button>
        <button type="button" class="home-tool-card sup" id="openSupportBtn">
          <div class="home-tool-top">
            <span class="home-tool-ico">🛠️</span>
            ${(() => {
              const o = Array.isArray(state.supportTickets) ? state.supportTickets.filter((t) => t && t.status !== 'resolved').length : 0;
              return o > 0 ? `<span class="home-tool-badge tabular">${o}</span>` : `<span class="home-tool-badge help">${state.lang === 'hi' ? 'मदद' : 'Help'}</span>`;
            })()}
          </div>
          <strong>${state.lang === 'hi' ? 'हेल्प व सपोर्ट' : 'Help & Support'}</strong>
          <small>${state.lang === 'hi' ? 'दिक्कत रिपोर्ट, FAQ व संपर्क' : 'Fixes, Tickets, Email & WhatsApp'}</small>
        </button>
      </section>

      <section class="ol-home-card ${state.offlineMode ? 'is-off' : ''}">
        <div style="flex:1;min-width:0;">
          <span class="ol-home-pill">${state.offlineMode ? (state.lang === 'hi' ? '📴 ऑफ़लाइन मोड ON' : '📴 OFFLINE MODE ON') : (state.lang === 'hi' ? '📚 ऑफ़लाइन लाइब्रेरी • 8 विषय' : '📚 OFFLINE LIBRARY • 8 PACKS')}</span>
          <h3>${state.lang === 'hi' ? 'स्टडी मटेरियल व डाउनलोड सेंटर' : 'Study Material & Downloads'}</h3>
          <p>${state.lang === 'hi' ? 'सूत्र, नोट्स, व्याकरण व प्रश्न बैंक ऑफ़लाइन पढ़ें या HTML / TXT / PDF डाउनलोड करें!' : 'Read formula sheets, grammar & notes offline or download as HTML, TXT & PDF!'}</p>
        </div>
        <div class="ol-home-btns">
          <button type="button" class="btn btn-primary btn-sm" id="openOfflineNotesBtn">📖 ${state.lang === 'hi' ? 'नोट्स' : 'Notes'}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="openOfflineDlBtn">⬇ ${state.lang === 'hi' ? 'डाउनलोड' : 'Download'}</button>
        </div>
      </section>

      <section class="home-mini-hub">
        <button type="button" class="home-mini-btn" id="openPlannerBtn">
          <span>📅</span>
          <strong>${state.lang === 'hi' ? 'स्टडी प्लानर' : 'Planner'}</strong>
          <small>${Array.isArray(state.studyPlan) ? state.studyPlan.length : 0} ${state.lang === 'hi' ? 'टास्क' : 'tasks'}</small>
        </button>
        <button type="button" class="home-mini-btn" id="openFlashBtn">
          <span>🃏</span>
          <strong>${state.lang === 'hi' ? 'फ्लैशकार्ड' : 'Flashcards'}</strong>
          <small>${Array.isArray(state.flashMastered) ? state.flashMastered.length : 0} ${state.lang === 'hi' ? 'याद' : 'mastered'}</small>
        </button>
        <button type="button" class="home-mini-btn" id="openRankMiniBtn">
          <span>🏆</span>
          <strong>${state.lang === 'hi' ? 'लीडरबोर्ड' : 'Leaderboard'}</strong>
          <small>${state.lang === 'hi' ? 'रैंक देखें' : 'Top Rank'}</small>
        </button>
      </section>

      <div class="quiz-config-bar">
        <div class="segmented" role="tablist">
          <button class="${state.mode === 'practice' ? 'active' : ''}" data-mode="practice">
            ✦ ${tr.modePractice}
          </button>
          <button class="${state.mode === 'test' ? 'active' : ''}" data-mode="test">
            ⏱ ${tr.modeTest}
          </button>
        </div>
        <div class="len-chips">
          ${[5, 10, 15, 20].map((n) => `<button class="len-chip tabular ${state.quizLen === n ? 'active' : ''}" data-len="${n}">${n} Qs</button>`).join('')}
        </div>
      </div>

      <div class="section-head">
        <div class="section-title">${tr.subjects}</div>
        <div class="section-sub">${tr.classLabel} ${cls} • ${tr.ncertTag}</div>
      </div>

      <div class="subject-grid">${subCards}</div>

      <button class="mega-card" id="megaQuizBtn">
        <div class="mega-left">
          <div class="mega-badge">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 15 9 22 9 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9 9 9 12 2"/></svg>
          </div>
          <div>
            <div class="mega-title">${tr.megaTitle}</div>
            <div class="mega-sub">${tr.megaSub}</div>
          </div>
        </div>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
      </button>

      ${(() => {
        const allSubjBank = window.VIDYA_BSEB_FEATURES ? window.VIDYA_BSEB_FEATURES.getSubjBank(state) : [];
        const clsSubj = allSubjBank.filter((q) => String(q.examClass) === String(cls));
        const learnedArr = Array.isArray(state.learnedSubj) ? state.learnedSubj : [];
        const clsLearned = clsSubj.filter((q) => learnedArr.includes(q.id)).length;
        const hi = state.lang === 'hi';
        const clsMcqCount = ALL_CURATED.filter((q) => Number(q.examClass) === Number(cls)).length + (state.adminQuestions || []).filter((q) => Number(q.examClass) === Number(cls)).length;
        return `
        <section class="bseb-card" style="margin-top:12px;border-color:rgba(79,70,229,0.35);">
          <div class="bseb-top">
            <div>
              <span class="bseb-badge" style="color:var(--primary);background:var(--primary-soft);">${hi ? `📄 कक्षा 1–12 प्रश्न-पत्र + क्विज़ • 12,000+ बैंक` : `📄 Class 1–12 Question Papers + Quiz • 12,000+ Bank`}</span>
              <h3 class="bseb-title">${hi ? `कक्षा ${cls} — 10 मॉडल पेपर + विषय पेपर` : `Class ${cls} — 10 Model Papers + Subject Papers`}</h3>
              <p class="bseb-sub">${hi ? `${clsMcqCount}+ MCQ + हल सहित Subjective • Quiz, Timed Test व PDF पेपर डाउनलोड!` : `${clsMcqCount}+ MCQs + Solved Subjective • Play as Quiz, Timed Test or Save PDF!`}</p>
            </div>
            <div class="bseb-count-pill tabular" style="background:linear-gradient(135deg,#4F46E5,#7C3AED);">${clsMcqCount} Qs</div>
          </div>
          <div class="bseb-quick-row bseb-quick-2">
            <button class="bseb-start-btn" id="openPapersHubBtn" style="margin-top:0;background:linear-gradient(135deg,#4F46E5,#7C3AED);">
              📄 ${hi ? `कक्षा ${cls} प्रश्न-पत्र खोलें` : `Open Class ${cls} Papers`}
            </button>
            <button class="bseb-quick-btn" id="openPapersModelBtn">
              ▶ ${hi ? `मॉडल सेट क्विज़` : `Model Set Quiz`}
            </button>
          </div>
        </section>

        <section class="bseb-card" style="margin-top:12px;">
          <div class="bseb-top">
            <div>
              <span class="bseb-badge">${hi ? `📝 कक्षा 1–12 Subjective Q&A • हल सहित` : `📝 Class 1–12 Subjective Q&A • With Solutions`}</span>
              <h3 class="bseb-title">${hi ? `कक्षा ${cls} — ${clsSubj.length} विषयनिष्ठ प्रश्न व हल` : `Class ${cls} — ${clsSubj.length} Solved Subjective Q&A`}</h3>
              <p class="bseb-sub">${hi ? `2 अंक (लघु) व 5 अंक (दीर्घ) • सभी विषय • याद किए: ${clsLearned}/${clsSubj.length} • कुल 1–12: ${allSubjBank.length} Q&A` : `2-Mark (Short) & 5-Mark (Long) • All subjects • Learned: ${clsLearned}/${clsSubj.length} • Total 1–12: ${allSubjBank.length} Q&A`}</p>
            </div>
            <div class="bseb-count-pill tabular">${clsSubj.length} Q&amp;A</div>
          </div>
          <div class="bseb-quick-row bseb-quick-2">
            <button class="bseb-start-btn" id="openClassSubjBtn" style="margin-top:0;">
              📖 ${hi ? `कक्षा ${cls} उत्तर खोलें` : `Open Class ${cls} Q&A`}
            </button>
            <button class="bseb-quick-btn" id="openClassSubjPdfBtn">
              📄 ${hi ? `PDF डाउनलोड` : `PDF (Class ${cls})`}
            </button>
          </div>
        </section>`;
      })()}

      ${(() => {
        const dynAll = getDynamicBsebPool();
        const bsebPool = getBsebPool(bsebClass, bsebSub);
        const bsebPoolLen = bsebPool.length;
        const bseb10Len = getBsebPool('10', 'all').length;
        const bseb12Len = getBsebPool('12', 'all').length;
        const bsebAllLen = dynAll.length;
        const smartStats = window.VIDYA_SMART_Q ? window.VIDYA_SMART_Q.getUnseenStats(state, bsebPool) : { unseen: bsebPoolLen, seen: 0, tagged: 0, due: 0 };
        const autoAddedCount = (state.autoStats && state.autoStats.totalAdded) || (state.autoQuestions || []).length;
        const bsebClsBtns = [
          ['all', state.lang === 'hi' ? `सभी (${bsebAllLen})` : `All (${bsebAllLen})`],
          ['10', state.lang === 'hi' ? `10वीं (${bseb10Len})` : `10th (${bseb10Len})`],
          ['12', state.lang === 'hi' ? `12वीं (${bseb12Len})` : `12th (${bseb12Len})`]
        ].map(([v, l]) => `<button class="bseb-pill ${bsebClass === v ? 'active' : ''}" data-bseb-cls="${v}">${l}</button>`).join('');
        const bsebSubBtns = [
          ['all', state.lang === 'hi' ? 'सभी विषय' : 'All Subjects'],
          ['math', state.lang === 'hi' ? 'गणित' : 'Math'],
          ['physics', state.lang === 'hi' ? 'भौतिकी' : 'Physics'],
          ['chemistry', state.lang === 'hi' ? 'रसायन' : 'Chemistry'],
          ['biology', state.lang === 'hi' ? 'जीव वि.' : 'Biology'],
          ['gk', state.lang === 'hi' ? 'सामाजिक वि./GK' : 'Social/GK'],
          ['hindi', state.lang === 'hi' ? 'हिंदी' : 'Hindi'],
          ['english', state.lang === 'hi' ? 'अंग्रेज़ी' : 'English'],
          ['sanskrit', state.lang === 'hi' ? 'संस्कृत (10वीं)' : 'Sanskrit (10th)']
        ].map(([v, l]) => `<button class="bseb-chip ${bsebSub === v ? 'active' : ''}" data-bseb-sub="${v}">${l}</button>`).join('');
        const bsebLenBtns = [10, 25, 50, 100, 'all'].map((n) => {
          const lbl = n === 'all' ? (state.lang === 'hi' ? `सभी (${bsebPoolLen})` : `All (${bsebPoolLen})`) : `${n} Qs`;
          return `<button class="bseb-chip ${bsebCount === n ? 'active' : ''}" data-bseb-len="${n}">${lbl}</button>`;
        }).join('');
        return `
        <section class="bseb-card">
          <div class="bseb-top">
            <div>
              <span class="bseb-badge">${state.lang === 'hi' ? '🎯 बिहार बोर्ड (BSEB) स्पेशल • PYQ अपडेट' : '🎯 Bihar Board (BSEB) Special • PYQ Updated'}</span>
              <h3 class="bseb-title">${state.lang === 'hi' ? `10वीं व 12वीं PYQ + 2027 गेस (${bsebAllLen} MCQ + ${ALL_BSEB_SUBJ_COUNT} Subjective)` : `10th & 12th PYQ + 2027 Guess (${bsebAllLen} MCQ + ${ALL_BSEB_SUBJ_COUNT} Subj)`}</h3>
              <p class="bseb-sub">${state.lang === 'hi' ? 'बिना दोहराए स्मार्ट क्विज़ • गलती टैग रिवीज़न • ऑटो-ऐड फ्रेश प्रश्न।' : 'Anti-repeat smart quiz • Mistake-tag review • Auto-add fresh Qs.'}</p>
            </div>
            <div class="bseb-count-pill tabular">${bsebPoolLen} Qs</div>
          </div>
          <div class="smart-stats-row">
            <span class="smart-pill fresh tabular">✨ ${state.lang === 'hi' ? `नए शेष: ${smartStats.unseen}` : `Unseen: ${smartStats.unseen}`}</span>
            <span class="smart-pill tag tabular">🔁 ${state.lang === 'hi' ? `गलती टैग: ${smartStats.tagged}` : `Mistake Tag: ${smartStats.tagged}`}</span>
            <span class="smart-pill auto tabular">⚡ ${state.lang === 'hi' ? `ऑटो-ऐड: +${autoAddedCount}` : `Auto-Add: +${autoAddedCount}`}</span>
          </div>
          <div class="bseb-row">${bsebClsBtns}</div>
          <div class="bseb-row bseb-scroll">${bsebSubBtns}</div>
          <div class="bseb-row">${bsebLenBtns}</div>
          <button class="bseb-start-btn" id="startBsebBtn">
            ${state.lang === 'hi'
              ? `🚀 बिहार बोर्ड स्मार्ट क्विज़ (${bsebCount === 'all' ? bsebPoolLen : Math.min(bsebCount, bsebPoolLen)} प्रश्न)`
              : `🚀 Start Smart BSEB Quiz (${bsebCount === 'all' ? bsebPoolLen : Math.min(bsebCount, bsebPoolLen)} Qs)`}
          </button>
          <div class="auto-action-row">
            <button class="auto-add-btn" id="autoAddNowBtn">⚡ ${state.lang === 'hi' ? '+12 नए प्रश्न जोड़ें' : '+12 Auto-Add Qs'}</button>
            <button class="auto-toggle-pill ${state.autoAddEnabled ? 'on' : ''}" id="toggleAutoAddBtn">${state.autoAddEnabled ? (state.lang === 'hi' ? '✓ ऑटो-ऐड ON' : '✓ Auto-Add ON') : (state.lang === 'hi' ? 'ऑटो-ऐड OFF' : 'Auto-Add OFF')}</button>
          </div>
          <div class="bseb-quick-row bseb-quick-4">
            <button class="bseb-quick-btn" id="goSubjHubBtn">📝 ${state.lang === 'hi' ? 'Subj Q&A' : 'Subj Q&A'}</button>
            <button class="bseb-quick-btn" id="goOmrHubBtn">🔘 ${state.lang === 'hi' ? 'OMR सिम' : 'OMR Sim'}</button>
            <button class="bseb-quick-btn" id="goPdfHubBtn">📄 ${state.lang === 'hi' ? 'PDF पेपर' : 'PDF'}</button>
            <button class="bseb-quick-btn" id="goRankBtn">🏆 ${state.lang === 'hi' ? 'रैंक' : 'Rank'}</button>
          </div>
        </section>

        <section class="pred-home-banner">
          <div>
            <span class="pred-home-pill">${state.lang === 'hi' ? '🔥 अलग नया बोर्ड • 100+100 मुख्य विषय' : '🔥 DEDICATED 2027 MAIN BOARD • 100+100 PER SUBJECT'}</span>
            <h3>${state.lang === 'hi' ? '2027 संभावित प्रश्न-पत्र बोर्ड' : '2027 Predicted Paper Board'}</h3>
            <p>${(() => {
              const pObj = window.VIDYA_PRED_2027_BOARD && window.VIDYA_PRED_2027_BOARD.getPredObj
                ? window.VIDYA_PRED_2027_BOARD.getPredObj().length
                : ((window.VIDYA_BSEB_PRED_OBJ || []).length + (window.VIDYA_BSEB_2027_SUPER_OBJ || []).length + (window.VIDYA_BSEB_PRED_100_OBJ || []).length);
              const pSub = window.VIDYA_PRED_2027_BOARD && window.VIDYA_PRED_2027_BOARD.getPredSubj
                ? window.VIDYA_PRED_2027_BOARD.getPredSubj().length
                : ((window.VIDYA_BSEB_PRED_SUBJ || []).length + (window.VIDYA_BSEB_2027_SUPER_SUBJ || []).length + (window.VIDYA_BSEB_PRED_100_SUBJ || []).length);
              return state.lang === 'hi'
                ? `${pObj} Obj + ${pSub} Subj (हर मुख्य विषय 100+100) — क्विज़, उत्तर कुंजी व PDF!`
                : `${pObj} Obj + ${pSub} Subj (100+100 per main subject) — Quiz, Answer Key & PDF!`;
            })()}</p>
          </div>
          <button class="bseb-start-btn pred-start-btn" id="openPred2027Btn">🎯 ${state.lang === 'hi' ? '2027 बोर्ड खोलें →' : 'Open 2027 Board →'}</button>
        </section>`;
      })()}
    `;

    // Bind class selector
    panel.querySelectorAll('[data-cls]').forEach((btn) => {
      btn.onclick = () => {
        state.selectedClass = Number(btn.dataset.cls);
        saveState();
        playTone('click');
        renderHome();
      };
    });
    // Scroll active class pill into view
    const activePill = panel.querySelector('.class-pill.active');
    if (activePill) activePill.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });

    panel.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.onclick = () => {
        state.mode = btn.dataset.mode;
        saveState();
        playTone('click');
        renderHome();
      };
    });
    panel.querySelectorAll('[data-len]').forEach((btn) => {
      btn.onclick = () => {
        state.quizLen = Number(btn.dataset.len);
        saveState();
        playTone('click');
        renderHome();
      };
    });
    panel.querySelectorAll('[data-start-sub]').forEach((btn) => {
      btn.onclick = () => startQuiz({ type: 'subject', subjectId: btn.dataset.startSub, cls: state.selectedClass, count: state.quizLen, mode: state.mode });
    });
    document.getElementById('dailyChallengeBtn').onclick = () =>
      startQuiz({ type: 'daily', cls: state.selectedClass, count: 10, mode: state.mode });
    document.getElementById('megaQuizBtn').onclick = () =>
      startQuiz({ type: 'mega', cls: state.selectedClass, count: state.quizLen, mode: state.mode });
    panel.querySelectorAll('[data-bseb-cls]').forEach((btn) => {
      btn.onclick = () => { bsebClass = btn.dataset.bsebCls; playTone('click'); renderHome(); };
    });
    panel.querySelectorAll('[data-bseb-sub]').forEach((btn) => {
      btn.onclick = () => { bsebSub = btn.dataset.bsebSub; playTone('click'); renderHome(); };
    });
    panel.querySelectorAll('[data-bseb-len]').forEach((btn) => {
      btn.onclick = () => { bsebCount = btn.dataset.bsebLen === 'all' ? 'all' : Number(btn.dataset.bsebLen); playTone('click'); renderHome(); };
    });
    const bsebBtn = document.getElementById('startBsebBtn');
    if (bsebBtn) {
      bsebBtn.onclick = () => startQuiz({
        type: 'bseb',
        cls: bsebClass === '10' ? 10 : bsebClass === '12' ? 12 : state.selectedClass,
        count: bsebCount,
        mode: state.mode,
        bsebClsFilter: bsebClass,
        bsebSubFilter: bsebSub
      });
    }
    const aan = document.getElementById('autoAddNowBtn');
    if (aan) {
      aan.onclick = () => {
        if (!window.VIDYA_AUTO_GEN) return;
        const added = window.VIDYA_AUTO_GEN.autoExpandState(state, ALL_BSEB, 12, bsebClass, bsebSub);
        saveState();
        playTone('click');
        showToast(added > 0
          ? (state.lang === 'hi' ? `⚡ ${added} नए प्रश्न बैंक में जुड़ गए!` : `⚡ Added ${added} fresh questions to your bank!`)
          : (state.lang === 'hi' ? 'सभी संभावित वेरिएशन जुड़ चुके हैं!' : 'All current variations already added!'));
        renderHome();
      };
    }
    const taa = document.getElementById('toggleAutoAddBtn');
    if (taa) {
      taa.onclick = () => {
        state.autoAddEnabled = !state.autoAddEnabled;
        saveState();
        playTone('click');
        showToast(state.autoAddEnabled
          ? (state.lang === 'hi' ? '⚡ ऑटो-ऐड प्रश्न चालू है' : '⚡ Auto-Add Fresh Questions ON')
          : (state.lang === 'hi' ? 'ऑटो-ऐड बंद किया गया' : 'Auto-Add OFF'));
        renderHome();
      };
    }
    const ocs = document.getElementById('openClassSubjBtn');
    if (ocs) ocs.onclick = () => {
      if (window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.openHubSubTab('subjective', { cls: String(state.selectedClass), sub: 'all', marks: 'all' });
      activeTab = 'bseb'; renderActiveTab(); window.scrollTo(0, 0);
    };
    const oph = document.getElementById('openPapersHubBtn');
    if (oph && window.VIDYA_PAPERS) oph.onclick = () => window.VIDYA_PAPERS.openQuestionPapers(getFeatureCtx(), { cls: state.selectedClass });
    const opm = document.getElementById('openPapersModelBtn');
    if (opm && window.VIDYA_PAPERS) opm.onclick = () => window.VIDYA_PAPERS.openQuestionPapers(getFeatureCtx(), { cls: state.selectedClass, kind: 'model' });
    const ocsp = document.getElementById('openClassSubjPdfBtn');
    if (ocsp) ocsp.onclick = () => {
      if (window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.openHubSubTab('pdf', { pdfCls: String(state.selectedClass), pdfSub: 'all', pdfKind: 'subj_all', withAnswers: true });
      activeTab = 'bseb'; renderActiveTab(); window.scrollTo(0, 0);
    };
    const gsh = document.getElementById('goSubjHubBtn');
    if (gsh) gsh.onclick = () => { if (window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.openHubSubTab('subjective', { cls: '10_12', sub: 'all', marks: 'all' }); activeTab = 'bseb'; renderActiveTab(); window.scrollTo(0, 0); };
    const goh = document.getElementById('goOmrHubBtn');
    if (goh) goh.onclick = () => { if (window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.openHubSubTab('omr'); activeTab = 'bseb'; renderActiveTab(); window.scrollTo(0, 0); };
    const gph = document.getElementById('goPdfHubBtn');
    if (gph) gph.onclick = () => { if (window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.openHubSubTab('pdf'); activeTab = 'bseb'; renderActiveTab(); window.scrollTo(0, 0); };
    const grk = document.getElementById('goRankBtn');
    if (grk) grk.onclick = () => { activeTab = 'rank'; renderActiveTab(); window.scrollTo(0, 0); };
    const hob = document.getElementById('homeOpenBlitzBtn');
    if (hob && window.VIDYA_EVENTS) hob.onclick = () => window.VIDYA_EVENTS.startEvent('blitz', getFeatureCtx());
    const hobs = document.getElementById('homeOpenBossBtn');
    if (hobs && window.VIDYA_EVENTS) hobs.onclick = () => window.VIDYA_EVENTS.startEvent('boss', getFeatureCtx());
    const hoa = document.getElementById('homeOpenArenaBtn');
    if (hoa) hoa.onclick = () => { activeTab = 'rank'; renderActiveTab(); window.scrollTo(0, 0); };
    const op27 = document.getElementById('openPred2027Btn');
    if (op27) op27.onclick = () => { activeTab = 'pred2027'; renderActiveTab(); window.scrollTo(0, 0); };
    const ods = document.getElementById('openDoubtSolverBtn');
    if (ods && window.VIDYA_DOUBT_SOLVER) ods.onclick = () => window.VIDYA_DOUBT_SOLVER.openDoubtSolver(getFeatureCtx());
    const oaa = document.getElementById('openAiAssignBtn');
    if (oaa && window.VIDYA_ASSIGNMENT) oaa.onclick = () => window.VIDYA_ASSIGNMENT.openAssignmentStudio(getFeatureCtx(), 'gen');
    const osup = document.getElementById('openSupportBtn');
    if (osup && window.VIDYA_SUPPORT) osup.onclick = () => window.VIDYA_SUPPORT.openSupport(getFeatureCtx(), { tab: 'faq' });
    const oon = document.getElementById('openOfflineNotesBtn');
    if (oon && window.VIDYA_OFFLINE) oon.onclick = () => window.VIDYA_OFFLINE.openOfflineHub(getFeatureCtx(), 'notes');
    const ood = document.getElementById('openOfflineDlBtn');
    if (ood && window.VIDYA_OFFLINE) ood.onclick = () => window.VIDYA_OFFLINE.openOfflineHub(getFeatureCtx(), 'downloads');
    const opb = document.getElementById('openPlannerBtn');
    if (opb && window.VIDYA_STUDY_TOOLS) opb.onclick = () => window.VIDYA_STUDY_TOOLS.openStudyPlanner(getFeatureCtx());
    const ofb = document.getElementById('openFlashBtn');
    if (ofb && window.VIDYA_STUDY_TOOLS) ofb.onclick = () => window.VIDYA_STUDY_TOOLS.openFlashcards(getFeatureCtx());
    const orb = document.getElementById('openRankMiniBtn');
    if (orb) orb.onclick = () => { activeTab = 'rank'; renderActiveTab(); window.scrollTo(0, 0); };
    const qw = document.getElementById('quickWrongBtn');
    if (qw) qw.onclick = () => startQuiz({ type: 'wrong', cls: state.selectedClass, count: Math.min(15, state.wrongPool.length), mode: 'practice' });
  }

  function renderStreak() {
    const tr = t();
    const activeDays = Object.values(state.historyByDate).filter((d) => d.qs > 0).length;
    const lvl = getLevelInfo(state.xp);
    const y = calDate.getFullYear();
    const m = calDate.getMonth();
    const monthName = calDate.toLocaleDateString(state.lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' });
    const firstDow = (new Date(y, m, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const todayKey = getLocalDateKey();
    const wdays = state.lang === 'hi'
      ? ['सोम', 'मंग', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    let cells = '';
    for (let i = 0; i < firstDow; i++) cells += '<div class="cal-cell empty"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const k = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const rec = state.historyByDate[k];
      const lvlCls = !rec || rec.qs === 0 ? '' : rec.qs >= state.streak.dailyGoal * 2 ? 'lvl-3' : rec.qs >= state.streak.dailyGoal ? 'lvl-2' : 'lvl-1';
      cells += `<button class="cal-cell ${lvlCls} ${k === todayKey ? 'today' : ''} ${k === selectedCalKey ? 'selected' : ''}" data-cal="${k}">${d}</button>`;
    }

    const selRec = state.historyByDate[selectedCalKey];
    const selAcc = selRec && selRec.qs ? Math.round((selRec.correct / selRec.qs) * 100) : 0;

    const badgesHtml = BADGES.map((b) => {
      const unlocked = b.test(state);
      return `<div class="badge-card ${unlocked ? 'unlocked' : ''}">
        <div class="badge-emoji">${b.emoji}</div>
        <div class="badge-name">${escapeHtml(state.lang === 'hi' ? b.hi : b.en)}</div>
        <div class="badge-desc">${escapeHtml(state.lang === 'hi' ? b.descHi : b.descEn)}</div>
      </div>`;
    }).join('');

    const panel = document.getElementById('tab-streak');
    panel.innerHTML = `
      <div class="flex-row" style="justify-content:space-between;margin-bottom:10px;">
        <button class="btn btn-secondary btn-sm" id="streakBackHomeBtn">← ${tr.navHome}</button>
        <button class="btn btn-secondary btn-sm" id="streakGoProgBtn">${tr.navProgress} →</button>
      </div>
      <div class="stat-grid four">
        <div class="stat-box">
          <div class="stat-box-label">🔥 ${tr.dayStreak}</div>
          <div class="stat-box-val tabular">${state.streak.current}</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-label">🏆 ${tr.bestStreak}</div>
          <div class="stat-box-val tabular">${state.streak.best}</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-label">📅 ${tr.activeDays}</div>
          <div class="stat-box-val tabular">${activeDays}</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-label">🧊 ${tr.freezeLabel}</div>
          <div class="stat-box-val tabular">${state.streak.freezes}/3</div>
        </div>
      </div>

      <div class="card mt-12">
        <div class="flex-row" style="justify-content:space-between;gap:10px;">
          <div style="min-width:0;flex:1;">
            <div style="font-weight:800;font-size:15px">${tr.levelPrefix} ${lvl.num} — ${escapeHtml(lvl.name)}</div>
            <div style="font-size:12px;color:var(--text-3)">${tr.totalXp}: <strong class="tabular">${state.xp} XP</strong> ${lvl.nextXp ? `(${lvl.nextXp - state.xp} XP → Lv ${lvl.num + 1})` : '• MAX!'}</div>
          </div>
          <span style="font-size:26px;flex-shrink:0;">⭐</span>
        </div>
        <div class="sub-bar mt-8" style="height:8px"><i style="width:${lvl.pct}%;background:linear-gradient(90deg,#4F46E5,#7C3AED)"></i></div>
        <div style="font-size:12px;color:var(--text-3);margin-top:9px">${tr.freezeInfo}</div>
      </div>

      <div class="card mt-12">
        <div class="cal-head">
          <button class="icon-btn" id="calPrev" aria-label="Previous month">‹</button>
          <div class="cal-month">${escapeHtml(monthName)}</div>
          <button class="icon-btn" id="calNext" aria-label="Next month">›</button>
        </div>
        <div class="cal-weekdays">${wdays.map((w) => `<span>${w}</span>`).join('')}</div>
        <div class="cal-grid">${cells}</div>
        <div class="cal-detail">
          <strong>${escapeHtml(selectedCalKey)}</strong>
          <span>${selRec && selRec.qs ? `${selRec.qs} Qs • ${selAcc}% • +${selRec.xp || 0} XP` : tr.noDataDay}</span>
        </div>
      </div>

      <div class="section-head">
        <div class="section-title">${tr.badgesTitle}</div>
        <div class="section-sub tabular">${BADGES.filter((b) => b.test(state)).length}/${BADGES.length}</div>
      </div>
      <div class="badge-grid">${badgesHtml}</div>
    `;

    document.getElementById('calPrev').onclick = () => { calDate.setMonth(calDate.getMonth() - 1); renderStreak(); };
    const sbh = document.getElementById('streakBackHomeBtn');
    if (sbh) sbh.onclick = () => { activeTab = 'home'; renderActiveTab(); window.scrollTo(0, 0); };
    const sgp = document.getElementById('streakGoProgBtn');
    if (sgp) sgp.onclick = () => { activeTab = 'progress'; renderActiveTab(); window.scrollTo(0, 0); };
    document.getElementById('calNext').onclick = () => { calDate.setMonth(calDate.getMonth() + 1); renderStreak(); };
    panel.querySelectorAll('[data-cal]').forEach((btn) => {
      btn.onclick = () => { selectedCalKey = btn.dataset.cal; renderStreak(); };
    });
  }

  function renderProgress() {
    const tr = t();
    const overallAcc = state.stats.totalQs > 0 ? Math.round((state.stats.totalCorrect / state.stats.totalQs) * 100) : 0;

    let bodyHtml = '';
    if (libSubTab === 'overview') {
      const subRows = SUBJECTS.map((s) => {
        const rec = masteryScope === 'all'
          ? (state.stats.bySubject[s.id] || { qs: 0, correct: 0 })
          : (state.stats.byClassSubject[`${state.selectedClass}:${s.id}`] || { qs: 0, correct: 0 });
        const acc = rec.qs > 0 ? Math.round((rec.correct / rec.qs) * 100) : 0;
        return { s, rec, acc };
      });
      const weak = subRows.filter((r) => r.rec.qs > 0).sort((a, b) => a.acc - b.acc)[0]
        || subRows.sort((a, b) => a.rec.qs - b.rec.qs)[0];

      bodyHtml = `
        <div class="stat-grid">
          <div class="stat-box"><div class="stat-box-label">${tr.qsSolved}</div><div class="stat-box-val tabular">${state.stats.totalQs}</div></div>
          <div class="stat-box"><div class="stat-box-label">${tr.accuracy}</div><div class="stat-box-val tabular">${overallAcc}%</div></div>
        </div>
        <div class="card mt-12" style="background:var(--primary-soft);border-color:rgba(79,70,229,0.28)">
          <div style="font-size:12px;font-weight:800;color:var(--primary);text-transform:uppercase">${tr.weakHint}</div>
          <div style="font-size:13.5px;font-weight:700;margin-top:3px">${escapeHtml(tr.weakDesc(weak.s.name[state.lang]))}</div>
          <button class="btn btn-primary btn-sm mt-8" data-go-sub="${weak.s.id}">${escapeHtml(weak.s.name[state.lang])} →</button>
        </div>
        <div class="card mt-12">
          <div class="flex-row flex-wrap" style="justify-content:space-between;gap:8px;margin-bottom:8px">
            <div class="section-title">${tr.masteryTitle}</div>
            <div class="segmented">
              <button class="${masteryScope === 'class' ? 'active' : ''}" data-mscope="class">${tr.thisClass} ${state.selectedClass}</button>
              <button class="${masteryScope === 'all' ? 'active' : ''}" data-mscope="all">${tr.allClasses}</button>
            </div>
          </div>
          ${subRows.map(({ s, rec, acc }) => `
            <div class="mastery-row">
              <div class="subject-icon" style="background:${s.soft};color:${s.color};width:36px;height:36px;border-radius:11px">${s.icon}</div>
              <div class="mastery-body">
                <div class="mastery-top">
                  <span>${escapeHtml(s.name[state.lang])}</span>
                  <span class="tabular">${rec.qs ? `${acc}% (${rec.correct}/${rec.qs})` : '—'}</span>
                </div>
                <div class="sub-bar"><i style="width:${rec.qs ? acc : 0}%;background:${s.color}"></i></div>
              </div>
            </div>
          `).join('')}
        </div>`;
    } else if (libSubTab === 'bookmarks') {
      const items = state.bookmarks.map((id) => findQuestionById(id)).filter(Boolean);
      bodyHtml = items.length === 0
        ? `<div class="card empty-state">${tr.noBookmarks}</div>`
        : items.map((q) => {
            const s = SUB_MAP[q.subject] || SUBJECTS[0];
            return `<div class="card">
              <div class="flex-row" style="justify-content:space-between;margin-bottom:6px">
                <span class="q-tag" style="background:${s.soft};color:${s.color}">${escapeHtml(s.name[state.lang])} • ${escapeHtml(q.ch)}</span>
                <button class="btn btn-sm btn-secondary" data-unbook="${escapeHtml(q.id)}">★</button>
              </div>
              <div style="font-weight:800;font-size:14.5px">${escapeHtml(q.q[state.lang])}</div>
              <div class="mt-8" style="display:none" data-ans-box="${escapeHtml(q.id)}">
                <div style="font-size:13px;font-weight:700;color:var(--success)">${tr.correctAns}: ${escapeHtml((q.opts[state.lang] || q.opts.en)[q.ans])}</div>
                <div style="font-size:12.5px;color:var(--text-2);margin-top:4px">${escapeHtml(q.exp[state.lang])}</div>
              </div>
              <button class="btn btn-sm btn-secondary mt-8" data-toggle-ans="${escapeHtml(q.id)}">${tr.revealAns}</button>
            </div>`;
          }).join('');
    } else if (libSubTab === 'wrong') {
      const items = state.wrongPool.map((id) => findQuestionById(id)).filter(Boolean);
      const curSeq = state.quizSeq || 0;
      bodyHtml = items.length === 0
        ? `<div class="card empty-state">${tr.noWrong}</div>`
        : `
          <div class="card" style="background:var(--warning-soft);border-color:rgba(217,119,6,0.28);margin-bottom:10px;font-size:12.5px;color:var(--text-2);">
            ${state.lang === 'hi'
              ? '🔁 <strong>स्मार्ट गलती टैग:</strong> गलत हुए प्रश्न बीच-बीच में अपने-आप क्विज़ में दोहराए जाते हैं। लगातार <strong>2 बार सही</strong> उत्तर देने पर टैग अपने-आप हट जाएगा!'
              : '🔁 <strong>Smart Mistake Tag:</strong> Missed questions automatically reappear occasionally in quizzes. Answer correctly <strong>2 times in a row</strong> to clear the tag!'}
          </div>
          <div class="flex-row flex-wrap" style="margin-bottom:10px">
            <button class="btn btn-primary btn-sm" id="reviseWrongNow">${tr.startWrongQuiz} (${items.length})</button>
            <button class="btn btn-danger btn-sm" id="clearWrongBtn">${tr.clearWrong}</button>
          </div>
          ${items.map((q) => {
            const s = getSubMeta(q.subject);
            const mem = (state.qMemory && state.qMemory[q.id]) || {};
            const wCnt = mem.wrong || 1;
            const dueGap = Math.max(0, (mem.dueAtQuiz || 0) - curSeq);
            const dueLbl = dueGap === 0
              ? (state.lang === 'hi' ? 'अगले क्विज़ में आ सकता है' : 'Due for review')
              : (state.lang === 'hi' ? `${dueGap} क्विज़ बाद रिवीज़न` : `Due in ${dueGap} quiz${dueGap > 1 ? 'zes' : ''}`);
            return `<div class="card">
              <div class="wrong-meta-row">
                <span class="q-tag" style="background:${s.soft};color:${s.color}">${escapeHtml(s.name[state.lang])} • ${escapeHtml(q.ch)}</span>
                <span class="q-tag review-tag">🔁 ×${wCnt}</span>
                <span class="q-tag" style="margin-left:auto;font-size:10.5px;">${dueLbl}${mem.streak ? ` • ${mem.streak}/2 ✓` : ''}</span>
              </div>
              <div style="font-weight:800;font-size:14px;margin-top:6px">${escapeHtml(q.q[state.lang])}</div>
              <div style="font-size:12.5px;color:var(--success);font-weight:700;margin-top:5px">${tr.correctAns}: ${escapeHtml((q.opts[state.lang] || q.opts.en)[q.ans])}</div>
              <div style="font-size:12px;color:var(--text-2);margin-top:3px">${escapeHtml(q.exp[state.lang])}</div>
              <button class="btn btn-sm btn-secondary mt-8" data-untag="${escapeHtml(q.id)}">✓ ${state.lang === 'hi' ? 'टैग हटाएँ (याद हो गया)' : 'Remove tag (Mastered)'}</button>
            </div>`;
          }).join('')}`;
    } else {
      bodyHtml = state.history.length === 0
        ? `<div class="card empty-state">${tr.noHistory}</div>`
        : `<div class="card">${state.history.slice(0, 30).map((h) => `
            <div class="history-row">
              <div>
                <div style="font-weight:800;font-size:13.5px">${escapeHtml(h.title[state.lang] || h.title.en)}</div>
                <div style="font-size:11.5px;color:var(--text-3)">${tr.classLabel} ${h.cls} • ${h.mode === 'omr' ? 'OMR' : h.mode === 'assignment' ? (state.lang === 'hi' ? 'AI असाइनमेंट' : 'AI Assignment') : h.mode === 'event' ? (state.lang === 'hi' ? 'इवेंट' : 'Event') : h.mode === 'test' ? tr.modeTest : tr.modePractice} • ${escapeHtml(h.date)}</div>
              </div>
              <div style="text-align:right">
                <div class="tabular" style="font-weight:900;color:${h.pct >= 70 ? 'var(--success)' : h.pct >= 40 ? 'var(--warning)' : 'var(--danger)'}">${h.correct}/${h.total} (${h.pct}%)</div>
                <div style="font-size:11px;color:var(--primary);font-weight:700">+${h.xp} XP</div>
              </div>
            </div>`).join('')}</div>`;
    }

    const panel = document.getElementById('tab-progress');
    panel.innerHTML = `
      <div class="pill-tabs">
        <button class="${libSubTab === 'overview' ? 'active' : ''}" data-ltab="overview">${tr.tabOverview}</button>
        <button class="${libSubTab === 'bookmarks' ? 'active' : ''}" data-ltab="bookmarks">${tr.tabBookmarks} (${state.bookmarks.length})</button>
        <button class="${libSubTab === 'wrong' ? 'active' : ''}" data-ltab="wrong">${tr.tabWrong} (${state.wrongPool.length})</button>
        <button class="${libSubTab === 'history' ? 'active' : ''}" data-ltab="history">${tr.tabHistory} (${state.history.length})</button>
      </div>
      <button class="btn btn-secondary btn-sm" id="openStreakTabBtn" style="width:100%;margin-bottom:12px;">🔥 ${state.lang === 'hi' ? 'स्ट्रीक कैलेंडर और बैज देखें' : 'View Streak Calendar & Badges'}</button>
      ${bodyHtml}
    `;
    const ost = document.getElementById('openStreakTabBtn');
    if (ost) ost.onclick = () => { activeTab = 'streak'; renderActiveTab(); window.scrollTo(0, 0); };

    panel.querySelectorAll('[data-ltab]').forEach((b) => { b.onclick = () => { libSubTab = b.dataset.ltab; renderProgress(); }; });
    panel.querySelectorAll('[data-mscope]').forEach((b) => { b.onclick = () => { masteryScope = b.dataset.mscope; renderProgress(); }; });
    panel.querySelectorAll('[data-go-sub]').forEach((b) => {
      b.onclick = () => startQuiz({ type: 'subject', subjectId: b.dataset.goSub, cls: state.selectedClass, count: state.quizLen, mode: state.mode });
    });
    panel.querySelectorAll('[data-unbook]').forEach((b) => {
      b.onclick = () => { state.bookmarks = state.bookmarks.filter((x) => x !== b.dataset.unbook); saveState(); renderProgress(); };
    });
    panel.querySelectorAll('[data-toggle-ans]').forEach((b) => {
      b.onclick = () => {
        const box = panel.querySelector(`[data-ans-box="${CSS.escape(b.dataset.toggleAns)}"]`);
        if (!box) return;
        const open = box.style.display === 'block';
        box.style.display = open ? 'none' : 'block';
        b.textContent = open ? tr.revealAns : tr.hideAns;
      };
    });
    const rw = document.getElementById('reviseWrongNow');
    if (rw) rw.onclick = () => startQuiz({ type: 'wrong', cls: state.selectedClass, count: Math.min(15, state.wrongPool.length), mode: 'practice' });
    const cw = document.getElementById('clearWrongBtn');
    if (cw) cw.onclick = () => {
      state.wrongPool = [];
      if (state.qMemory) Object.values(state.qMemory).forEach((m) => { if (m) { m.wrongTag = false; m.dueAtQuiz = 0; } });
      saveState(); renderProgress(); showToast(state.lang === 'hi' ? 'सूची व गलती टैग साफ किए गए' : 'Wrong list & tags cleared');
    };
    panel.querySelectorAll('[data-untag]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.untag;
        state.wrongPool = state.wrongPool.filter((x) => x !== id);
        if (state.qMemory && state.qMemory[id]) { state.qMemory[id].wrongTag = false; state.qMemory[id].dueAtQuiz = 0; state.qMemory[id].streak = 2; }
        saveState(); renderProgress();
        showToast(state.lang === 'hi' ? '✓ गलती टैग हटाया गया!' : '✓ Mistake tag removed!');
      };
    });
  }

  function recordExternalResult({ title, cls, mode, correct, total, xpEarned, bySub, wrongIds, correctIds, questionsMap }) {
    const safeTotal = Math.max(1, Number(total) || 1);
    const safeCorrect = Math.min(safeTotal, Math.max(0, Number(correct) || 0));
    const safeXp = Math.max(0, Number(xpEarned) || 0);
    const pct = Math.round((safeCorrect / safeTotal) * 100);

    if (bySub && typeof bySub === 'object') {
      Object.entries(bySub).forEach(([sid, rec]) => {
        if (!SUB_MAP[sid] || !rec) return;
        if (!state.stats.bySubject[sid]) state.stats.bySubject[sid] = { qs: 0, correct: 0 };
        state.stats.bySubject[sid].qs += safeInt(rec.total, 0, 500, 0);
        state.stats.bySubject[sid].correct += safeInt(rec.correct, 0, 500, 0);
        const csKey = `${safeInt(cls, 1, 12, state.selectedClass)}:${sid}`;
        if (!state.stats.byClassSubject[csKey]) state.stats.byClassSubject[csKey] = { qs: 0, correct: 0 };
        state.stats.byClassSubject[csKey].qs += safeInt(rec.total, 0, 500, 0);
        state.stats.byClassSubject[csKey].correct += safeInt(rec.correct, 0, 500, 0);
      });
    }

    if (window.VIDYA_SMART_Q) {
      if (Array.isArray(wrongIds)) {
        wrongIds.forEach((id) => {
          const qObj = (questionsMap && questionsMap[id]) || findQuestionById(id) || { id };
          if (questionsMap && questionsMap[id] && !Q_BY_ID[id]) state.cachedQuestions[id] = questionsMap[id];
          window.VIDYA_SMART_Q.recordAnswer(state, qObj, false);
        });
      }
      if (Array.isArray(correctIds)) {
        correctIds.forEach((id) => {
          const qObj = (questionsMap && questionsMap[id]) || findQuestionById(id) || { id };
          window.VIDYA_SMART_Q.recordAnswer(state, qObj, true);
        });
      }
      state.quizSeq = (state.quizSeq || 0) + 1;
    } else if (Array.isArray(wrongIds)) {
      wrongIds.forEach((id) => {
        if (questionsMap && questionsMap[id] && !Q_BY_ID[id]) state.cachedQuestions[id] = questionsMap[id];
        if (!state.wrongPool.includes(id)) state.wrongPool.unshift(id);
        if (state.wrongPool.length > 80) state.wrongPool.pop();
      });
    }

    state.stats.totalQs += safeTotal;
    state.stats.totalCorrect += safeCorrect;
    state.xp += safeXp;

    const todayKey = getLocalDateKey();
    if (!state.historyByDate[todayKey]) state.historyByDate[todayKey] = { qs: 0, correct: 0, xp: 0, quizzes: 0 };
    const td = state.historyByDate[todayKey];
    td.qs += safeTotal;
    td.correct += safeCorrect;
    td.xp += safeXp;
    td.quizzes += 1;
    if (td.qs >= state.streak.dailyGoal && state.streak.lastActiveDate !== todayKey) {
      const last = state.streak.lastActiveDate;
      if (last && dayDiff(last, todayKey) === 1) state.streak.current += 1;
      else state.streak.current = 1;
      state.streak.lastActiveDate = todayKey;
      if (state.streak.current > state.streak.best) state.streak.best = state.streak.current;
      if (state.streak.current % 7 === 0 && state.streak.freezes < 3 && state.streak.current > state.streak.lastMilestone) {
        state.streak.freezes += 1;
        state.streak.lastMilestone = state.streak.current;
      }
    }

    state.history.unshift({
      title: title || { en: 'BSEB OMR Mock', hi: 'बिहार बोर्ड OMR मॉक' },
      cls: safeInt(cls, 1, 12, state.selectedClass),
      mode: ['test', 'omr', 'assignment', 'event'].includes(mode) ? mode : 'omr',
      correct: safeCorrect,
      total: safeTotal,
      pct,
      xp: safeXp,
      date: todayKey
    });
    if (state.history.length > 50) state.history.pop();
    saveState();
    applyThemeAndLang();
    if (pct >= 60) fireConfetti();
  }

  function getFeatureCtx() {
    return {
      state, saveState, applyThemeAndLang, renderActiveTab, showToast, playTone, startQuiz, startCustomQuiz, recordExternalResult,
      openPapers: () => { if (window.VIDYA_PAPERS) window.VIDYA_PAPERS.openQuestionPapers(getFeatureCtx(), { cls: state.selectedClass }); },
      checkUpdates: () => runAutoUpdateCheck(false),
      syncQuestionsFeed: () => syncRemoteQuestionFeed(),
      awardBonusXp: (pts) => {
        state.xp = (state.xp || 0) + Math.max(0, Math.min(50, Number(pts) || 0));
        applyThemeAndLang();
      },
      restoreStateFromJson: (raw) => {
        try {
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !parsed.streak) return false;
          state = sanitizeState(parsed);
          saveState({ skipDirty: true });
          applyThemeAndLang();
          renderActiveTab();
          return true;
        } catch (e) { return false; }
      },
      goTab: (tab) => { activeTab = tab; renderActiveTab(); window.scrollTo(0, 0); }
    };
  }

  function renderSettings() {
    const tr = t();
    const panel = document.getElementById('tab-settings');
    const profHtml = window.VIDYA_BSEB_FEATURES ? window.VIDYA_BSEB_FEATURES.renderProfileSectionHtml(state) : '';
    panel.innerHTML = `
      ${profHtml}
      <div class="card">
        <div class="section-title" style="margin-bottom:6px">${tr.settingsTitle}</div>
        <div class="setting-row">
          <div>
            <div style="font-weight:700;font-size:14px">${tr.soundTitle}</div>
            <div style="font-size:12px;color:var(--text-3)">${tr.soundDesc}</div>
          </div>
          <button class="switch ${state.sound ? 'on' : ''}" id="setSound" aria-label="Toggle Sound"></button>
        </div>
        <div class="setting-row">
          <div>
            <div style="font-weight:700;font-size:14px">${tr.darkTitle}</div>
            <div style="font-size:12px;color:var(--text-3)">${tr.darkDesc}</div>
          </div>
          <button class="switch ${state.theme === 'dark' ? 'on' : ''}" id="setDark" aria-label="Toggle Dark Mode"></button>
        </div>
        <div class="setting-row">
          <div>
            <div style="font-weight:700;font-size:14px">${tr.goalTitle}</div>
            <div style="font-size:12px;color:var(--text-3)">${tr.goalDesc}</div>
          </div>
          <div class="len-chips">
            ${[5, 10, 15, 20].map((g) => `<button class="len-chip ${state.streak.dailyGoal === g ? 'active' : ''}" data-goal="${g}">${g}</button>`).join('')}
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div style="font-weight:700;font-size:14px">${tr.langTitle}</div>
            <div style="font-size:12px;color:var(--text-3)">${tr.langDesc}</div>
          </div>
          <div class="lang-toggle">
            <button class="${state.lang === 'en' ? 'active' : ''}" data-setlang="en">EN</button>
            <button class="${state.lang === 'hi' ? 'active' : ''}" data-setlang="hi">हिंदी</button>
          </div>
        </div>
      </div>

      <div class="card mt-12">
        <div style="font-weight:800;font-size:14.5px;margin-bottom:8px">🛠️ ${state.lang === 'hi' ? 'सहायता, ऑफ़लाइन नोट्स व AI असाइनमेंट' : 'Offline Notes, AI Assignment & Support'}</div>
        <div class="setting-row" style="padding:6px 0 10px;margin-bottom:8px;">
          <div>
            <div style="font-weight:700;font-size:13.2px">📴 ${state.lang === 'hi' ? 'ऑफ़लाइन स्टडी मोड' : 'Offline Study Mode'}</div>
            <div style="font-size:11.5px;color:var(--text-3)">${state.lang === 'hi' ? 'बैकग्राउंड इंटरनेट चेक बंद रखकर डेटा बचाएँ' : 'Pause background checks & save mobile data'}</div>
          </div>
          <button class="switch ${state.offlineMode ? 'on' : ''}" id="setOfflineMode" aria-label="Toggle Offline Mode"></button>
        </div>
        <div class="flex-row flex-wrap">
          <button class="btn btn-primary btn-sm" id="setOpenOfflineBtn">📚 ${state.lang === 'hi' ? 'स्टडी मटेरियल' : 'Study Material'}</button>
          <button class="btn btn-secondary btn-sm" id="setOpenDlBtn">⬇ ${state.lang === 'hi' ? 'डाउनलोड सेंटर' : 'Downloads'}</button>
          <button class="btn btn-secondary btn-sm" id="setOpenAsgnBtn">📝 ${state.lang === 'hi' ? 'AI असाइनमेंट' : 'AI Assignment'}</button>
          <button class="btn btn-secondary btn-sm" id="setOpenSolverBtn">🧮 ${state.lang === 'hi' ? 'होमवर्क सॉल्वर' : 'Homework Solver'}</button>
          <button class="btn btn-secondary btn-sm" id="setOpenPlannerBtn">📅 ${state.lang === 'hi' ? 'स्टडी प्लानर' : 'Study Planner'}</button>
          <button class="btn btn-secondary btn-sm" id="setOpenFlashBtn">🃏 ${state.lang === 'hi' ? 'फ्लैशकार्ड' : 'Flashcards'}</button>
          <button class="btn btn-secondary btn-sm" id="setOpenSupportBtn">🛠️ ${state.lang === 'hi' ? 'हेल्प व FAQ' : 'Help & FAQ'}</button>
          <button class="btn btn-secondary btn-sm" id="setReportIssueBtn">🐞 ${state.lang === 'hi' ? 'दिक्कत रिपोर्ट करें' : 'Report Issue'}</button>
          <button class="btn btn-secondary btn-sm" id="setOpenPapersBtn">📄 ${state.lang === 'hi' ? 'कक्षा 1–12 पेपर' : 'Papers (1–12)'}</button>
        </div>
      </div>

      <div class="card mt-12" style="border-color:rgba(79,70,229,0.35);background:linear-gradient(135deg,rgba(79,70,229,0.08),var(--surface));">
        <div class="flex-row" style="justify-content:space-between;margin-bottom:6px;">
          <div style="font-weight:900;font-size:14.5px;">🛡️ ${state.lang === 'hi' ? 'एडमिन पैनल (Admin Panel)' : 'Admin Panel'}</div>
          <span class="q-tag" style="background:var(--primary-soft);color:var(--primary);">${(state.adminQuestions || []).length + (state.adminSubjQuestions || []).length} ${state.lang === 'hi' ? 'कस्टम' : 'Custom'}</span>
        </div>
        <div style="font-size:12px;color:var(--text-2);margin-bottom:9px;">
          ${state.lang === 'hi' ? 'नए MCQ/Subjective प्रश्न जोड़ें, प्रश्न-पत्र बनाएँ, टिकट हल करें व Anti-Repeat रीसेट करें।' : 'Add MCQs & Solved Subjective Q&A, build custom Question Papers, manage tickets & reset seen history.'}
        </div>
        <button class="btn btn-primary btn-sm" id="openAdminPanelBtn">🛡️ ${state.lang === 'hi' ? 'एडमिन पैनल खोलें' : 'Open Admin Panel'}</button>
      </div>

      <div class="card mt-12">
        <div style="font-weight:800;font-size:14.5px;margin-bottom:8px">${tr.backupTitle}</div>
        <div class="flex-row flex-wrap">
          <button class="btn btn-secondary btn-sm" id="exportBtn">${tr.exportBtn}</button>
          <button class="btn btn-secondary btn-sm" id="importBtn">${tr.importBtn}</button>
          <button class="btn btn-danger btn-sm" id="resetBtn">${tr.resetBtn}</button>
        </div>
      </div>

      <div class="card mt-12" id="updateCard">
        <div class="flex-row" style="justify-content:space-between;margin-bottom:6px;">
          <div style="font-weight:800;font-size:14.5px;">🔄 ${state.lang === 'hi' ? 'इन-बिल्ट ऑटो अपडेट (Auto-Update)' : 'In-Built Auto-Update'}</div>
          <span class="q-tag" style="background:var(--primary-soft);color:var(--primary);">v${APP_VERSION} • #${APP_VERSION_CODE}</span>
        </div>
        <div class="setting-row" style="padding:8px 0;">
          <div>
            <div style="font-weight:700;font-size:13.2px">${state.lang === 'hi' ? 'ऑटो अपडेट चेक' : 'Auto-Check Updates'}</div>
            <div style="font-size:11.5px;color:var(--text-3)">${state.lang === 'hi' ? 'ऐप खुलते ही नया वर्ज़न खुद जाँचें' : 'Automatically check on launch & every 30 min'}</div>
          </div>
          <button class="switch ${state.autoUpdateEnabled ? 'on' : ''}" id="setAutoUpdate" aria-label="Toggle Auto-Update"></button>
        </div>
        <div class="setting-row" style="padding:8px 0;margin-bottom:8px;">
          <div>
            <div style="font-weight:700;font-size:13.2px">${state.lang === 'hi' ? 'ऑटो-अप्लाई (Web/PWA)' : 'Auto-Apply (Web/PWA)'}</div>
            <div style="font-size:11.5px;color:var(--text-3)">${state.lang === 'hi' ? 'क्विज़ न चलने पर नया वर्ज़न खुद लोड करें' : 'Smoothly apply updates when no quiz is open'}</div>
          </div>
          <button class="switch ${state.autoApplyUpdate ? 'on' : ''}" id="setAutoApply" aria-label="Toggle Auto-Apply Update"></button>
        </div>
        <div id="updateStatusText" style="font-size:12.5px;color:var(--text-2);line-height:1.45;margin-bottom:10px;">
          ${escapeHtml(updateCheckStatus.msg || (isNativeApk()
            ? (state.lang === 'hi' ? 'इन-बिल्ट HTTPS अपडेट चेकर सक्रिय है। नया वर्ज़न आते ही ऊपर बैनर दिखेगा।' : 'Built-in HTTPS update checker active. An in-app banner appears when a new build is released.')
            : (state.lang === 'hi' ? 'नए प्रश्न, फीचर्स और सुरक्षा अपडेट की जाँच करें।' : 'Check for new questions, features & security updates.')))}
          ${state.lastUpdateCheck ? `<div style="font-size:11px;color:var(--text-3);margin-top:3px;">${state.lang === 'hi' ? 'आखिरी जाँच:' : 'Last checked:'} ${escapeHtml(state.lastUpdateCheck)}</div>` : ''}
        </div>
        <div class="flex-row flex-wrap">
          <button class="btn btn-primary btn-sm" id="checkUpdateBtn">${updateCheckStatus.state === 'checking' ? (state.lang === 'hi' ? 'जाँच हो रही है…' : 'Checking…') : (state.lang === 'hi' ? '🔄 अभी जाँचें' : '🔄 Check Now')}</button>
          ${updateCheckStatus.canReload ? `<button class="btn btn-secondary btn-sm" id="applyUpdateBtn">⬇ ${isNativeApk() ? (state.lang === 'hi' ? 'डाउनलोड / अपडेट करें' : 'Download Update') : (state.lang === 'hi' ? 'अभी अपडेट व रीलोड करें' : 'Update & Reload')}</button>` : ''}
          <button class="btn btn-secondary btn-sm" id="openUpdateSiteBtn">🌐 ${state.lang === 'hi' ? 'ऑफिशियल लिंक' : 'Official Link'}</button>
        </div>
      </div>

      <div class="card mt-12" style="text-align:center;font-size:12px;color:var(--text-3)">
        <strong>VidyaStreak v${APP_VERSION}</strong> (Build ${APP_VERSION_CODE})<br/>
        Class 1–12 NCERT/CBSE &amp; Bihar Board (BSEB) 2027 • ${ALL_CURATED.length} MCQs + ${ALL_SUBJ_1_12_COUNT} Solved Subj (1–12) • Auto-Add &amp; Auto-Update
      </div>
    `;

    if (window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.bindProfileSection(getFeatureCtx());
    const setOff = document.getElementById('setOfflineMode');
    if (setOff) setOff.onclick = () => {
      state.offlineMode = !state.offlineMode;
      saveState();
      renderSettings();
      showToast(state.offlineMode
        ? (state.lang === 'hi' ? '📴 ऑफ़लाइन मोड चालू!' : '📴 Offline Mode ON!')
        : (state.lang === 'hi' ? '🌐 ऑनलाइन सिंक चालू!' : '🌐 Online sync ON!'));
    };
    const setOl = document.getElementById('setOpenOfflineBtn');
    if (setOl && window.VIDYA_OFFLINE) setOl.onclick = () => window.VIDYA_OFFLINE.openOfflineHub(getFeatureCtx(), 'notes');
    const setDl = document.getElementById('setOpenDlBtn');
    if (setDl && window.VIDYA_OFFLINE) setDl.onclick = () => window.VIDYA_OFFLINE.openOfflineHub(getFeatureCtx(), 'downloads');
    const setAsgn = document.getElementById('setOpenAsgnBtn');
    if (setAsgn && window.VIDYA_ASSIGNMENT) setAsgn.onclick = () => window.VIDYA_ASSIGNMENT.openAssignmentStudio(getFeatureCtx(), 'gen');
    const setSlv = document.getElementById('setOpenSolverBtn');
    if (setSlv && window.VIDYA_ASSIGNMENT) setSlv.onclick = () => window.VIDYA_ASSIGNMENT.openAssignmentStudio(getFeatureCtx(), 'solve');
    const setPl = document.getElementById('setOpenPlannerBtn');
    if (setPl && window.VIDYA_STUDY_TOOLS) setPl.onclick = () => window.VIDYA_STUDY_TOOLS.openStudyPlanner(getFeatureCtx());
    const setFl = document.getElementById('setOpenFlashBtn');
    if (setFl && window.VIDYA_STUDY_TOOLS) setFl.onclick = () => window.VIDYA_STUDY_TOOLS.openFlashcards(getFeatureCtx());
    const setSup = document.getElementById('setOpenSupportBtn');
    if (setSup && window.VIDYA_SUPPORT) setSup.onclick = () => window.VIDYA_SUPPORT.openSupport(getFeatureCtx(), { tab: 'faq' });
    const setRep = document.getElementById('setReportIssueBtn');
    if (setRep && window.VIDYA_SUPPORT) setRep.onclick = () => window.VIDYA_SUPPORT.openSupport(getFeatureCtx(), { tab: 'report' });
    const setPap = document.getElementById('setOpenPapersBtn');
    if (setPap && window.VIDYA_PAPERS) setPap.onclick = () => window.VIDYA_PAPERS.openQuestionPapers(getFeatureCtx(), { cls: state.selectedClass });
    const oap = document.getElementById('openAdminPanelBtn');
    if (oap && window.VIDYA_ADMIN) oap.onclick = () => window.VIDYA_ADMIN.openAdminPanel(getFeatureCtx());
    const sau = document.getElementById('setAutoUpdate');
    if (sau) sau.onclick = () => {
      state.autoUpdateEnabled = !state.autoUpdateEnabled;
      saveState(); renderSettings();
      if (state.autoUpdateEnabled) runAutoUpdateCheck(false);
    };
    const saa = document.getElementById('setAutoApply');
    if (saa) saa.onclick = () => { state.autoApplyUpdate = !state.autoApplyUpdate; saveState(); renderSettings(); };
    const ous = document.getElementById('openUpdateSiteBtn');
    if (ous) ous.onclick = openOfficialUpdatePage;
    const aub = document.getElementById('applyUpdateBtn');
    if (aub) aub.onclick = () => {
      if (isNativeApk()) openOfficialUpdatePage();
      else applyWebUpdateNow();
    };
    const cub = document.getElementById('checkUpdateBtn');
    if (cub) cub.onclick = () => runAutoUpdateCheck(false);
    document.getElementById('setSound').onclick = () => { state.sound = !state.sound; saveState(); renderSettings(); playTone('click'); };
    document.getElementById('setDark').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyThemeAndLang(); renderSettings(); };
    panel.querySelectorAll('[data-goal]').forEach((b) => {
      b.onclick = () => { state.streak.dailyGoal = Number(b.dataset.goal); saveState(); renderSettings(); showToast(`${tr.dailyGoal}: ${state.streak.dailyGoal} Qs`); };
    });
    panel.querySelectorAll('[data-setlang]').forEach((b) => {
      b.onclick = () => {
        if (b.dataset.setlang !== state.lang) state.stats.usedBothLang = true;
        state.lang = b.dataset.setlang;
        saveState();
        applyThemeAndLang();
        renderActiveTab();
      };
    });
    document.getElementById('exportBtn').onclick = () => {
      const json = JSON.stringify(state);
      openModal({
        title: tr.exportBtn,
        bodyHtml: `<textarea class="json-area" id="expJsonArea" readonly>${escapeHtml(json)}</textarea>`,
        actions: [
          { label: tr.cancel, cls: 'btn-secondary' },
          {
            label: state.lang === 'hi' ? 'कॉपी करें' : 'Copy',
            cls: 'btn-primary',
            onClick: () => {
              const fallbackCopy = () => {
                try {
                  const ta = document.createElement('textarea');
                  ta.value = json;
                  ta.style.position = 'fixed';
                  ta.style.opacity = '0';
                  document.body.appendChild(ta);
                  ta.select();
                  const ok = document.execCommand('copy');
                  ta.remove();
                  showToast(ok
                    ? (state.lang === 'hi' ? 'बैकअप कॉपी हो गया!' : 'Backup copied!')
                    : (state.lang === 'hi' ? 'टेक्स्ट चुनकर मैन्युअल कॉपी करें।' : 'Please copy the backup JSON manually.'));
                } catch (err) {
                  showToast(state.lang === 'hi' ? 'टेक्स्ट चुनकर मैन्युअल कॉपी करें।' : 'Please copy the backup JSON manually.');
                }
              };
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(json)
                  .then(() => showToast(state.lang === 'hi' ? 'बैकअप कॉपी हो गया!' : 'Backup copied!'))
                  .catch(fallbackCopy);
              } else {
                fallbackCopy();
              }
            }
          }
        ]
      });
    };
    document.getElementById('importBtn').onclick = () => {
      openModal({
        title: tr.importBtn,
        bodyHtml: `<textarea class="json-area" id="impJsonArea" placeholder='{"lang":"en",...}'></textarea>`,
        actions: [
          { label: tr.cancel, cls: 'btn-secondary' },
          {
            label: tr.importBtn,
            cls: 'btn-primary',
            onClick: () => {
              const raw = document.getElementById('impJsonArea')?.value || '';
              try {
                if (raw.length > MAX_IMPORT_BYTES) throw new Error('too_large');
                const parsed = JSON.parse(raw);
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !parsed.streak || typeof parsed.streak !== 'object') throw new Error('invalid');
                state = sanitizeState(parsed);
                saveState();
                applyThemeAndLang();
                renderActiveTab();
                showToast(state.lang === 'hi' ? 'डेटा सफलतापूर्वक रीस्टोर हुआ!' : 'Progress restored!');
              } catch (e) {
                showToast(state.lang === 'hi' ? 'अमान्य या बहुत बड़ा JSON डेटा!' : 'Invalid or oversized backup JSON!');
              }
            }
          }
        ]
      });
    };
    document.getElementById('resetBtn').onclick = () => {
      openModal({
        title: tr.resetBtn,
        bodyHtml: state.lang === 'hi'
          ? 'क्या आप वाकई सभी स्कोर, स्ट्रीक, बुकमार्क और इतिहास हटाना चाहते हैं?'
          : 'This will clear all scores, streaks, bookmarks, and quiz history. Continue?',
        actions: [
          { label: tr.cancel, cls: 'btn-secondary' },
          {
            label: tr.resetBtn,
            cls: 'btn-danger',
            onClick: () => {
              state = defaultState();
              saveState();
              applyThemeAndLang();
              renderActiveTab();
              showToast(state.lang === 'hi' ? 'प्रगति रीसेट हो गई' : 'Progress reset');
            }
          }
        ]
      });
    };
  }

  function renderActiveTab() {
    document.querySelectorAll('.tab-panel').forEach((el) => el.classList.remove('active'));
    document.getElementById(`tab-${activeTab}`).classList.add('active');
    document.querySelectorAll('.nav-item').forEach((el) => el.classList.toggle('active', el.dataset.tab === activeTab));
    if (activeTab === 'home') renderHome();
    else if (activeTab === 'bseb' && window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.renderBsebHub(getFeatureCtx());
    else if (activeTab === 'pred2027' && window.VIDYA_PRED_2027_BOARD) window.VIDYA_PRED_2027_BOARD.renderPred2027Board(getFeatureCtx());
    else if (activeTab === 'rank' && window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.renderLeaderboard(getFeatureCtx());
    else if (activeTab === 'streak') renderStreak();
    else if (activeTab === 'progress') renderProgress();
    else renderSettings();
  }

  // ================= QUIZ ENGINE =================
  function startQuiz({ type, subjectId, cls, count, mode, bsebClsFilter, bsebSubFilter }) {
    const questions = buildQuizQuestions({ type, subjectId, cls, count, bsebClsFilter, bsebSubFilter });
    if (!questions.length) {
      showToast(state.lang === 'hi' ? 'कोई प्रश्न उपलब्ध नहीं है।' : 'No questions available.');
      return;
    }
    const bsebLabelEn = bsebClsFilter === '10' ? 'BSEB 10th PYQ' : bsebClsFilter === '12' ? 'BSEB 12th PYQ' : 'BSEB 10th & 12th PYQ';
    const bsebLabelHi = bsebClsFilter === '10' ? 'बिहार बोर्ड 10वीं PYQ' : bsebClsFilter === '12' ? 'बिहार बोर्ड 12वीं PYQ' : 'बिहार बोर्ड 10वीं व 12वीं PYQ';
    const title =
      type === 'pred2027' ? { en: '2027 Predicted Paper Quiz', hi: '2027 संभावित पेपर क्विज़' } :
      type === 'bseb2027' ? { en: '2027 Expected Guess Quiz', hi: '2027 संभावित गेस क्विज़' } :
      type === 'bseb' ? { en: bsebLabelEn, hi: bsebLabelHi } :
      type === 'daily' ? { en: 'Daily Streak Challenge', hi: 'डेली स्ट्रीक चैलेंज' } :
      type === 'mega' ? { en: 'Mega Mix (All 7)', hi: 'मेगा मिक्स (सभी 7)' } :
      type === 'wrong' ? { en: 'Wrong Qs Revision', hi: 'गलत प्रश्न रिवीज़न' } :
      getSubMeta(subjectId).name;

    quiz = {
      type,
      subjectId: subjectId || null,
      bsebClsFilter: bsebClsFilter || 'all',
      bsebSubFilter: bsebSubFilter || 'all',
      cls,
      mode: mode || 'practice',
      title,
      questions,
      index: 0,
      answers: new Array(questions.length).fill(null),
      marked: new Array(questions.length).fill(false),
      submitted: false,
      startTime: Date.now(),
      timeLeft: questions.length * 45,
      elapsed: 0
    };
    reviewFilter = 'all';
    document.getElementById('quizOverlay').classList.add('open');
    startQuizTimer();
    renderQuiz();
  }

  function startCustomQuiz({ title, cls, mode, questions }) {
    if (!Array.isArray(questions) || !questions.length) {
      showToast(state.lang === 'hi' ? 'कोई प्रश्न उपलब्ध नहीं है।' : 'No questions available.');
      return;
    }
    quiz = {
      type: 'paper',
      subjectId: null,
      bsebClsFilter: 'all',
      bsebSubFilter: 'all',
      cls: cls || state.selectedClass,
      mode: mode || 'practice',
      title: title || { en: 'Question Paper Quiz', hi: 'प्रश्न-पत्र क्विज़' },
      questions,
      index: 0,
      answers: new Array(questions.length).fill(null),
      marked: new Array(questions.length).fill(false),
      submitted: false,
      startTime: Date.now(),
      timeLeft: questions.length * 45,
      elapsed: 0
    };
    reviewFilter = 'all';
    document.getElementById('quizOverlay').classList.add('open');
    startQuizTimer();
    renderQuiz();
  }

  function startQuizTimer() {
    stopQuizTimer();
    quizTimer = setInterval(() => {
      if (!quiz || quiz.submitted) return;
      quiz.elapsed++;
      if (quiz.mode === 'test') {
        quiz.timeLeft--;
        if (quiz.timeLeft <= 0) {
          quiz.timeLeft = 0;
          submitQuiz();
          return;
        }
      }
      updateTimerPill();
    }, 1000);
  }

  function stopQuizTimer() {
    if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
  }

  function fmtSec(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function updateTimerPill() {
    const el = document.getElementById('quizTimerPill');
    if (!el || !quiz) return;
    if (quiz.mode === 'test') {
      el.textContent = `⏱ ${fmtSec(quiz.timeLeft)}`;
      el.classList.toggle('urgent', quiz.timeLeft <= 30);
    } else {
      el.textContent = `⏱ ${fmtSec(quiz.elapsed)}`;
      el.classList.remove('urgent');
    }
  }

  function renderQuiz() {
    if (!quiz) return;
    if (quiz.submitted) { renderQuizResult(); return; }
    const tr = t();
    const q = quiz.questions[quiz.index];
    const sub = SUB_MAP[q.subject] || SUBJECTS[0];
    const userAns = quiz.answers[quiz.index];
    const isAnswered = userAns !== null;
    const isBookmarked = state.bookmarks.includes(q.id);
    const otherLang = state.lang === 'en' ? 'hi' : 'en';
    const pct = ((quiz.index + 1) / quiz.questions.length) * 100;
    const opts = q.opts[state.lang] || q.opts.en;
    const optsAlt = q.opts[otherLang] || q.opts.en;

    const diffLabel = q.diff === 'easy' ? tr.easy : q.diff === 'hard' ? tr.hard : tr.med;

    const header = document.getElementById('quizHeader');
    header.innerHTML = `
      <button class="icon-btn" id="quizCloseBtn" aria-label="Exit">✕</button>
      <div class="quiz-header-center">
        <div class="quiz-title-text">${escapeHtml(quiz.title[state.lang])}</div>
        <div class="quiz-prog-text tabular">Q ${quiz.index + 1} / ${quiz.questions.length} • ${tr.classLabel} ${quiz.cls}</div>
      </div>
      <div class="flex-row" style="gap:5px">
        <span class="timer-pill tabular" id="quizTimerPill">⏱ ${fmtSec(quiz.mode === 'test' ? quiz.timeLeft : quiz.elapsed)}</span>
        <button class="icon-btn" id="quizLangBtn" style="font-size:10px;font-weight:800;width:auto;padding:0 8px;border-radius:999px;${bothLangMode ? 'background:var(--primary-soft);color:var(--primary);border-color:var(--primary)' : ''}">${tr.bothLang}</button>
      </div>
    `;
    document.getElementById('quizProgFill').style.width = `${pct}%`;

    const body = document.getElementById('quizBody');
    const qChanged = quiz._lastAnimIdx !== quiz.index;
    quiz._lastAnimIdx = quiz.index;
    const keys = ['A', 'B', 'C', 'D'];
    body.innerHTML = `
      <div class="quiz-inner">
        <div class="q-meta-row">
          <span class="q-tag" style="background:${sub.soft};color:${sub.color}">${escapeHtml(sub.name[state.lang])}</span>
          <span class="q-tag">${escapeHtml(q.ch)}</span>
          ${q._reviewTag ? `<span class="q-tag review-tag">🔁 ${state.lang === 'hi' ? `गलती टैग ×${q._wrongCount || 1}` : `Mistake Tag ×${q._wrongCount || 1}`}</span>` : ''}
          ${q.pyqUpdate ? `<span class="q-tag pyq-tag">📌 ${escapeHtml(q.pyqTag || 'BSEB PYQ')}</span>` : ''}
          ${q.autoGen ? `<span class="q-tag auto-tag">⚡ ${state.lang === 'hi' ? 'ऑटो नया' : 'Auto New'}</span>` : ''}
          ${q.guess2027 ? '<span class="q-tag guess-tag">★ 2027 Guess</span>' : ''}
          <span class="q-tag diff-${escapeHtml(q.diff)}">${diffLabel}</span>
          <button class="q-tag" id="quizBookmarkBtn" style="margin-left:auto;cursor:pointer;${isBookmarked ? 'background:var(--warning-soft);color:var(--warning)' : ''}">
            ${isBookmarked ? '★ Saved' : '☆ Save'}
          </button>
        </div>

        <div class="q-card ${qChanged ? 'q-enter' : ''}">
          <div class="q-text">${escapeHtml(q.q[state.lang])}</div>
          ${bothLangMode ? `<div class="q-alt">${escapeHtml(q.q[otherLang])}</div>` : ''}
        </div>

        <div class="options-list">
          ${opts.map((optText, idx) => {
            let cls = '';
            if (quiz.mode === 'practice' && isAnswered) {
              if (idx === q.ans) cls = 'correct';
              else if (idx === userAns) cls = 'wrong';
            } else if (userAns === idx) {
              cls = 'selected';
            }
            const showAlt = bothLangMode && optsAlt[idx] && optsAlt[idx] !== optText;
            return `<button class="opt-btn ${cls}" data-opt="${idx}" ${quiz.mode === 'practice' && isAnswered ? 'disabled' : ''}>
              <span class="opt-key">${keys[idx]}</span>
              <span class="opt-label">${escapeHtml(optText)}${showAlt ? `<span class="opt-alt">${escapeHtml(optsAlt[idx])}</span>` : ''}</span>
            </button>`;
          }).join('')}
        </div>

        ${quiz.mode === 'practice' && isAnswered ? `
          <div class="exp-card ${userAns === q.ans ? 'good' : 'bad'}">
            <div class="exp-title">${userAns === q.ans ? '✓ ' + tr.correct : '✕ ' + tr.wrong}</div>
            <div class="exp-body">
              <strong>${tr.explanation}:</strong> ${escapeHtml(q.exp[state.lang])}
              ${bothLangMode ? `<div style="margin-top:5px;color:var(--text-2);font-size:12.5px">${escapeHtml(q.exp[otherLang])}</div>` : ''}
              <div class="sr-hint">
                ${userAns === q.ans
                  ? (q._reviewTag
                      ? ((q._reviewStreak || 0) >= 1
                          ? (state.lang === 'hi' ? '🎉 शानदार! लगातार 2 बार सही — गलती टैग क्लियर हो जाएगा!' : '🎉 Awesome! 2/2 right — Mistake Tag will be cleared!')
                          : (state.lang === 'hi' ? '✓ बढ़िया! 1/2 सही — 1 बार और सही करने पर टैग हट जाएगा।' : '✓ Nice! 1/2 right — 1 more correct answer clears the tag.'))
                      : (state.lang === 'hi' ? '✓ याद हो गया — यह प्रश्न अब तुरंत दोहराया नहीं जाएगा।' : '✓ Got it — this question won’t repeat back-to-back.'))
                  : (state.lang === 'hi' ? '🔁 गलती टैग लग गया — यह प्रश्न बीच-बीच में कभी रिवीज़न के लिए आएगा।' : '🔁 Tagged for review — this question will return occasionally.')}
              </div>
              <div class="flex-row flex-wrap mt-8">
                <button type="button" class="ask-doubt-inline" id="quizAskDoubtBtn">💬 ${state.lang === 'hi' ? 'डाउट सॉल्वर में देखें' : 'Ask Doubt Solver'}</button>
                <button type="button" class="ask-doubt-inline" id="quizReportBtn">⚑ ${state.lang === 'hi' ? 'गलती रिपोर्ट करें' : 'Report Q'}</button>
              </div>
            </div>
          </div>` : ''}

        ${quiz.mode === 'test' ? `
          <div class="palette-strip">
            ${quiz.questions.map((_, i) => {
              const pCls = i === quiz.index ? 'current' : quiz.marked[i] ? 'marked' : quiz.answers[i] !== null ? 'answered' : '';
              return `<button class="pal-dot ${pCls}" data-jump="${i}">${i + 1}</button>`;
            }).join('')}
          </div>` : ''}
      </div>
    `;

    const isLast = quiz.index === quiz.questions.length - 1;
    const footer = document.getElementById('quizFooter');
    footer.innerHTML = `
      <div class="quiz-footer-inner">
        <button class="btn btn-secondary btn-sm" id="quizPrevBtn" ${quiz.index === 0 ? 'disabled style="opacity:0.4"' : ''}>‹ ${tr.prev}</button>
        ${quiz.mode === 'test'
          ? `<button class="btn btn-secondary btn-sm" id="quizMarkBtn">${quiz.marked[quiz.index] ? tr.marked : tr.markReview}</button>`
          : '<span></span>'}
        ${quiz.mode === 'test'
          ? (isLast
              ? `<button class="btn btn-primary btn-sm" id="quizSubmitBtn">${tr.submit}</button>`
              : `<button class="btn btn-primary btn-sm" id="quizNextBtn">${tr.next} ›</button>`)
          : (isLast
              ? `<button class="btn btn-primary btn-sm" id="quizSubmitBtn" ${!isAnswered ? 'disabled style="opacity:0.5"' : ''}>${tr.finish}</button>`
              : `<button class="btn btn-primary btn-sm" id="quizNextBtn" ${!isAnswered ? 'disabled style="opacity:0.5"' : ''}>${tr.next} ›</button>`)}
      </div>
    `;

    // Bind events
    document.getElementById('quizCloseBtn').onclick = confirmExitQuiz;
    document.getElementById('quizLangBtn').onclick = () => {
      bothLangMode = !bothLangMode;
      if (bothLangMode) { state.stats.usedBothLang = true; saveState(); }
      renderQuiz();
    };
    document.getElementById('quizBookmarkBtn').onclick = () => {
      state.cachedQuestions[q.id] = q;
      if (state.bookmarks.includes(q.id)) state.bookmarks = state.bookmarks.filter((id) => id !== q.id);
      else state.bookmarks.unshift(q.id);
      saveState();
      playTone('click');
      renderQuiz();
    };
    body.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.onclick = () => selectAnswer(Number(btn.dataset.opt));
    });
    body.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.onclick = () => { quiz.index = Number(btn.dataset.jump); renderQuiz(); };
    });
    const prevBtn = document.getElementById('quizPrevBtn');
    if (prevBtn) prevBtn.onclick = () => { if (quiz.index > 0) { quiz.index--; renderQuiz(); body.scrollTop = 0; } };
    const markBtn = document.getElementById('quizMarkBtn');
    if (markBtn) markBtn.onclick = () => { quiz.marked[quiz.index] = !quiz.marked[quiz.index]; renderQuiz(); };
    const nextBtn = document.getElementById('quizNextBtn');
    if (nextBtn) nextBtn.onclick = () => { if (quiz.index < quiz.questions.length - 1) { quiz.index++; renderQuiz(); body.scrollTop = 0; } };
    const qadb = document.getElementById('quizAskDoubtBtn');
    if (qadb && window.VIDYA_DOUBT_SOLVER) {
      qadb.onclick = () => window.VIDYA_DOUBT_SOLVER.openDoubtSolver(getFeatureCtx(), q.q[state.lang] || q.q.en);
    }
    const qrep = document.getElementById('quizReportBtn');
    if (qrep && window.VIDYA_SUPPORT) {
      qrep.onclick = () => window.VIDYA_SUPPORT.openSupport(getFeatureCtx(), {
        tab: 'report',
        cat: 'question',
        qRef: `${q.id} | Class ${quiz.cls} | ${q.subject || ''}`,
        msg: (q.q[state.lang] || q.q.en || '').slice(0, 140)
      });
    }
    const subBtn = document.getElementById('quizSubmitBtn');
    if (subBtn) subBtn.onclick = () => {
      if (quiz.mode === 'test') {
        const answered = quiz.answers.filter((a) => a !== null).length;
        openModal({
          title: tr.submitTitle,
          bodyHtml: tr.submitBody(answered, quiz.questions.length),
          actions: [
            { label: tr.cancel, cls: 'btn-secondary' },
            { label: tr.submit, cls: 'btn-primary', onClick: submitQuiz }
          ]
        });
      } else {
        submitQuiz();
      }
    };
  }

  function selectAnswer(optIdx) {
    if (!quiz || quiz.submitted) return;
    const q = quiz.questions[quiz.index];
    if (quiz.mode === 'practice' && quiz.answers[quiz.index] !== null) return;
    quiz.answers[quiz.index] = optIdx;
    if (quiz.mode === 'practice') {
      playTone(optIdx === q.ans ? 'correct' : 'wrong');
    } else {
      playTone('click');
    }
    renderQuiz();
  }

  function confirmExitQuiz() {
    if (!quiz) return;
    if (quiz.submitted) { closeQuiz(); return; }
    const tr = t();
    openModal({
      title: tr.exitQuizTitle,
      bodyHtml: tr.exitQuizBody,
      actions: [
        { label: tr.cancel, cls: 'btn-secondary' },
        { label: tr.exit, cls: 'btn-danger', onClick: closeQuiz }
      ]
    });
  }

  function syncRemoteQuestionFeed() {
    if (!state.autoAddEnabled || !window.VIDYA_AUTO_GEN) return;
    const todayKey = getLocalDateKey();
    if (!state.autoStats || state.autoStats.lastRun !== todayKey) {
      const added = window.VIDYA_AUTO_GEN.autoExpandState(state, ALL_BSEB, 6, 'all', 'all');
      if (added > 0) {
        saveState();
        if (activeTab === 'home') renderHome();
      }
    }
    if (location.protocol !== 'https:' && location.protocol !== 'http:') return;
    if (state.offlineMode) return;
    fetch('./questions-feed.json?t=' + Date.now(), { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((feed) => {
        if (!feed || !Array.isArray(feed.questions)) return;
        const curVer = (state.autoStats && state.autoStats.feedVersion) || 0;
        const feedVer = safeInt(feed.feedVersion, 0, 10000, 0);
        if (feedVer <= curVer && curVer > 0) return;
        const existingNorms = new Set(ALL_BSEB.concat(state.autoQuestions || []).map((q) => window.VIDYA_AUTO_GEN.normText(q && q.q && q.q.en)));
        let feedAdded = 0;
        feed.questions.forEach((raw) => {
          const clean = sanitizeQuestionObj(raw);
          if (!clean) return;
          clean.board = 'bseb';
          clean.examClass = Number(raw.examClass) === 12 ? 12 : 10;
          clean.pyqUpdate = !!raw.pyqUpdate;
          clean.pyqTag = raw.pyqTag ? String(raw.pyqTag).slice(0, 32) : 'Auto-Feed';
          const nk = window.VIDYA_AUTO_GEN.normText(clean.q.en);
          if (existingNorms.has(nk)) return;
          existingNorms.add(nk);
          state.autoQuestions.unshift(clean);
          feedAdded++;
        });
        if (state.autoQuestions.length > 240) state.autoQuestions = state.autoQuestions.slice(0, 240);
        if (!state.autoStats) state.autoStats = { totalAdded: 0, lastRun: todayKey, feedVersion: 0 };
        state.autoStats.feedVersion = Math.max(curVer, feedVer);
        if (feedAdded > 0) {
          state.autoStats.totalAdded = (state.autoStats.totalAdded || 0) + feedAdded;
          showToast(state.lang === 'hi'
            ? `📥 ${feedAdded} नए बिहार बोर्ड प्रश्न ऑटो-अपडेट हुए!`
            : `📥 Auto-synced ${feedAdded} new BSEB questions!`);
        }
        saveState();
        if (feedAdded > 0 && activeTab === 'home') renderHome();
      })
      .catch(() => {});
  }

  function closeQuiz() {
    stopQuizTimer();
    quiz = null;
    document.getElementById('quizOverlay').classList.remove('open');
    applyThemeAndLang();
    renderActiveTab();

    syncRemoteQuestionFeed();

    if (window.VIDYA_BSEB_FEATURES) {
      const p = window.VIDYA_BSEB_FEATURES.ensureProfile(state);
      const skipped = typeof window.VIDYA_BSEB_FEATURES.wasLoginSkipped === 'function' && window.VIDYA_BSEB_FEATURES.wasLoginSkipped();
      if (!p.loggedIn && !skipped) {
        setTimeout(() => window.VIDYA_BSEB_FEATURES.openLoginModal(getFeatureCtx()), 200);
      }
    }
  }

  function submitQuiz() {
    if (!quiz || quiz.submitted) return;
    stopQuizTimer();
    quiz.submitted = true;

    let correct = 0;
    let newlyTagged = 0;
    let clearedTags = 0;
    const subBreakdown = {};
    quiz.questions.forEach((q, i) => {
      const ok = quiz.answers[i] === q.ans;
      if (ok) correct++;

      // Stats per subject
      if (!state.stats.bySubject[q.subject]) state.stats.bySubject[q.subject] = { qs: 0, correct: 0 };
      state.stats.bySubject[q.subject].qs++;
      if (ok) state.stats.bySubject[q.subject].correct++;

      // Stats per class+subject
      const csKey = `${quiz.cls}:${q.subject}`;
      if (!state.stats.byClassSubject[csKey]) state.stats.byClassSubject[csKey] = { qs: 0, correct: 0 };
      state.stats.byClassSubject[csKey].qs++;
      if (ok) state.stats.byClassSubject[csKey].correct++;

      if (!subBreakdown[q.subject]) subBreakdown[q.subject] = { total: 0, correct: 0 };
      subBreakdown[q.subject].total++;
      if (ok) subBreakdown[q.subject].correct++;

      // Smart anti-repeat memory & spaced-repetition mistake tag
      if (!ok) state.cachedQuestions[q.id] = q;
      if (window.VIDYA_SMART_Q) {
        const resTag = window.VIDYA_SMART_Q.recordAnswer(state, q, ok);
        if (resTag === 'tagged') newlyTagged++;
        else if (resTag === 'cleared') clearedTags++;
      } else {
        if (!ok) {
          if (!state.wrongPool.includes(q.id)) state.wrongPool.unshift(q.id);
          if (state.wrongPool.length > 80) state.wrongPool.pop();
        } else if (quiz.type === 'wrong') {
          state.wrongPool = state.wrongPool.filter((id) => id !== q.id);
        }
      }
    });

    state.quizSeq = (state.quizSeq || 0) + 1;

    // Auto-add fresh questions automatically after completing a quiz!
    let autoAddedNow = 0;
    if (state.autoAddEnabled && window.VIDYA_AUTO_GEN && (quiz.type === 'bseb' || quiz.type === 'mega' || quiz.type === 'daily')) {
      autoAddedNow = window.VIDYA_AUTO_GEN.autoExpandState(
        state,
        ALL_BSEB,
        4,
        quiz.bsebClsFilter || (quiz.cls === 12 ? '12' : '10'),
        quiz.bsebSubFilter || 'all'
      );
    }

    const total = quiz.questions.length;
    const pct = Math.round((correct / total) * 100);
    let xpEarned = correct * 10 + (pct === 100 && total >= 5 ? 25 : 0) + (quiz.type === 'daily' ? 30 : 0);

    state.stats.totalQs += total;
    state.stats.totalCorrect += correct;
    state.xp += xpEarned;

    // Streak update
    const todayKey = getLocalDateKey();
    if (!state.historyByDate[todayKey]) state.historyByDate[todayKey] = { qs: 0, correct: 0, xp: 0, quizzes: 0 };
    const td = state.historyByDate[todayKey];
    const wasLit = td.qs >= state.streak.dailyGoal;
    td.qs += total;
    td.correct += correct;
    td.xp += xpEarned;
    td.quizzes += 1;
    const isNowLit = td.qs >= state.streak.dailyGoal;

    let streakExtended = false;
    let earnedFreeze = false;
    if (isNowLit && state.streak.lastActiveDate !== todayKey) {
      const last = state.streak.lastActiveDate;
      if (last && dayDiff(last, todayKey) === 1) state.streak.current += 1;
      else state.streak.current = 1;
      state.streak.lastActiveDate = todayKey;
      if (state.streak.current > state.streak.best) state.streak.best = state.streak.current;
      streakExtended = true;
      if (state.streak.current % 7 === 0 && state.streak.freezes < 3 && state.streak.current > state.streak.lastMilestone) {
        state.streak.freezes += 1;
        state.streak.lastMilestone = state.streak.current;
        earnedFreeze = true;
      }
    }

    quiz.result = { correct, total, pct, xpEarned, subBreakdown, streakExtended, earnedFreeze, wasLit, isNowLit, newlyTagged, clearedTags, autoAddedNow };

    state.history.unshift({
      title: quiz.title,
      cls: quiz.cls,
      mode: quiz.mode,
      correct,
      total,
      pct,
      xp: xpEarned,
      date: todayKey
    });
    if (state.history.length > 50) state.history.pop();
    saveState();
    applyThemeAndLang();

    playTone('finish');
    if (pct >= 70 || streakExtended) fireConfetti();
    renderQuizResult();
    if (window.VIDYA_ADS) window.VIDYA_ADS.maybeShowAfterQuiz(quiz.type || 'quiz');
  }

  function renderQuizResult() {
    const tr = t();
    const r = quiz.result;
    const circ = 2 * Math.PI * 52;
    const dash = circ * (1 - r.pct / 100);
    const ringColor = r.pct >= 75 ? 'var(--success)' : r.pct >= 45 ? 'var(--warning)' : 'var(--danger)';
    const gradeMsg =
      r.pct >= 90 ? (state.lang === 'hi' ? 'अद्भुत! शानदार प्रदर्शन!' : 'Outstanding! Topper Level!') :
      r.pct >= 70 ? (state.lang === 'hi' ? 'बहुत बढ़िया! ऐसे ही आगे बढ़ें!' : 'Great Job! Keep going!') :
      r.pct >= 40 ? (state.lang === 'hi' ? 'अच्छा प्रयास! थोड़ा और अभ्यास करें।' : 'Good effort! Review & retry.') :
      (state.lang === 'hi' ? 'हार न मानें! व्याख्या पढ़कर फिर से कोशिश करें।' : 'Keep learning! Read explanations & retry.');

    document.getElementById('quizHeader').innerHTML = `
      <button class="icon-btn" id="resCloseBtn" aria-label="Close">✕</button>
      <div class="quiz-header-center">
        <div class="quiz-title-text">${escapeHtml(quiz.title[state.lang])}</div>
        <div class="quiz-prog-text">${tr.classLabel} ${quiz.cls} • ${fmtSec(quiz.elapsed)}</div>
      </div>
      <span class="stat-pill xp tabular">+${r.xpEarned} XP</span>
    `;
    document.getElementById('quizProgFill').style.width = '100%';

    const filteredQs = quiz.questions
      .map((q, idx) => ({ q, idx, ans: quiz.answers[idx], ok: quiz.answers[idx] === q.ans, skip: quiz.answers[idx] === null }))
      .filter(({ q, ok }) =>
        reviewFilter === 'wrong' ? !ok :
        reviewFilter === 'saved' ? state.bookmarks.includes(q.id) : true
      );

    const subBreakHtml = Object.keys(r.subBreakdown).length > 1 ? `
      <div class="card mt-12">
        ${Object.entries(r.subBreakdown).map(([sid, b]) => {
          const s = getSubMeta(sid);
          const p = Math.round((b.correct / b.total) * 100);
          return `<div class="mastery-row">
            <div class="mastery-body">
              <div class="mastery-top"><span>${escapeHtml(s.name[state.lang])}</span><span class="tabular">${b.correct}/${b.total} (${p}%)</span></div>
              <div class="sub-bar"><i style="width:${p}%;background:${s.color}"></i></div>
            </div>
          </div>`;
        }).join('')}
      </div>` : '';

    document.getElementById('quizBody').innerHTML = `
      <div class="quiz-inner">
        <div class="result-hero">
          <div class="score-ring">
            <svg viewBox="0 0 124 124">
              <circle cx="62" cy="62" r="52" fill="none" stroke="var(--surface-2)" stroke-width="11"/>
              <circle cx="62" cy="62" r="52" fill="none" stroke="${ringColor}" stroke-width="11" stroke-linecap="round"
                stroke-dasharray="${circ}" stroke-dashoffset="${dash}"/>
            </svg>
            <div class="score-ring-val">
              <div class="score-ring-pct tabular">${r.pct}%</div>
              <div class="score-ring-sub tabular">${r.correct}/${r.total}</div>
            </div>
          </div>
          <div style="font-size:18px;font-weight:900">${gradeMsg}</div>
          <div style="font-size:13px;color:var(--text-3);margin-top:4px">+${r.xpEarned} XP • ${fmtSec(quiz.elapsed)}</div>
          ${r.streakExtended ? `<div class="streak-banner">🔥 ${state.lang === 'hi' ? `शानदार! आपकी स्ट्रीक अब ${state.streak.current} दिन की हो गई!` : `Streak Extended! You're on a ${state.streak.current}-day streak!`}${r.earnedFreeze ? (state.lang === 'hi' ? ' +1 🧊 फ्रीज़ मिला!' : ' +1 🧊 Freeze earned!') : ''}</div>` : ''}
          ${(r.newlyTagged || r.clearedTags || r.autoAddedNow) ? `
            <div class="smart-stats-row" style="justify-content:center;margin-top:10px;">
              ${r.newlyTagged ? `<span class="smart-pill tag">🔁 ${state.lang === 'hi' ? `${r.newlyTagged} प्रश्न गलती टैग में जुड़े` : `${r.newlyTagged} tagged for review`}</span>` : ''}
              ${r.clearedTags ? `<span class="smart-pill fresh">✓ ${state.lang === 'hi' ? `${r.clearedTags} टैग क्लियर!` : `${r.clearedTags} tag cleared!`}</span>` : ''}
              ${r.autoAddedNow ? `<span class="smart-pill auto">⚡ ${state.lang === 'hi' ? `+${r.autoAddedNow} नए प्रश्न ऑटो-ऐड` : `+${r.autoAddedNow} auto-added`}</span>` : ''}
            </div>` : ''}
        </div>

        ${subBreakHtml}

        <div class="section-head">
          <div class="section-title">${tr.explanation}</div>
        </div>
        <div class="pill-tabs">
          <button class="${reviewFilter === 'all' ? 'active' : ''}" data-rf="all">${tr.reviewAll} (${r.total})</button>
          <button class="${reviewFilter === 'wrong' ? 'active' : ''}" data-rf="wrong">${tr.reviewWrong} (${r.total - r.correct})</button>
          <button class="${reviewFilter === 'saved' ? 'active' : ''}" data-rf="saved">${tr.reviewBook}</button>
        </div>

        ${filteredQs.map(({ q, idx, ans, ok, skip }) => {
          const opts = q.opts[state.lang] || q.opts.en;
          const otherLang = state.lang === 'en' ? 'hi' : 'en';
          return `<div class="review-item ${ok ? 'good' : skip ? 'skip' : 'bad'}">
            <div class="review-q">${idx + 1}. ${escapeHtml(q.q[state.lang])}${bothLangMode ? `<div class="q-alt" style="margin-top:3px;font-weight:600">${escapeHtml(q.q[otherLang])}</div>` : ''}</div>
            <div class="review-ans">
              <span>${tr.yourAns}: <strong style="color:${ok ? 'var(--success)' : 'var(--danger)'}">${skip ? tr.skipped : escapeHtml(opts[ans])}</strong></span>
              ${!ok ? `<span>${tr.correctAns}: <strong style="color:var(--success)">${escapeHtml(opts[q.ans])}</strong></span>` : ''}
            </div>
            <div class="review-exp"><strong>${tr.explanation}:</strong> ${escapeHtml(q.exp[state.lang])}${bothLangMode ? `<div style="margin-top:4px;color:var(--text-2);font-size:12px">${escapeHtml(q.exp[otherLang])}</div>` : ''}</div>
            <div class="flex-row flex-wrap mt-8">
              ${window.VIDYA_DOUBT_SOLVER ? `<button type="button" class="ask-doubt-inline" data-res-doubt="${idx}">💬 ${state.lang === 'hi' ? 'डाउट सॉल्वर' : 'Doubt Solver'}</button>` : ''}
              ${window.VIDYA_SUPPORT ? `<button type="button" class="ask-doubt-inline" data-res-report="${idx}">⚑ ${state.lang === 'hi' ? 'गलती रिपोर्ट' : 'Report Q'}</button>` : ''}
            </div>
          </div>`;
        }).join('') || `<div class="card empty-state">—</div>`}
      </div>
    `;

    const wrongCount = r.total - r.correct;
    document.getElementById('quizFooter').innerHTML = `
      <div class="quiz-footer-inner">
        <button class="btn btn-secondary btn-sm" id="resHomeBtn">${tr.backHome}</button>
        ${wrongCount > 0 ? `<button class="btn btn-secondary btn-sm" id="resRetryWrongBtn">↺ ${tr.retryWrong}</button>` : ''}
        <button class="btn btn-primary btn-sm" id="resNewBtn">${tr.newQuiz}</button>
      </div>
    `;

    document.getElementById('resCloseBtn').onclick = closeQuiz;
    document.getElementById('resHomeBtn').onclick = () => { activeTab = 'home'; closeQuiz(); };
    document.getElementById('resNewBtn').onclick = () => {
      if (quiz.type === 'paper') {
        const clsNow = quiz.cls;
        closeQuiz();
        if (window.VIDYA_PAPERS) window.VIDYA_PAPERS.openQuestionPapers(getFeatureCtx(), { cls: clsNow });
        return;
      }
      if (quiz.type === 'wrong' && state.wrongPool.length === 0) {
        activeTab = 'home';
        closeQuiz();
        showToast(state.lang === 'hi' ? '🎉 सभी गलत प्रश्न क्लियर हो गए!' : '🎉 All wrong questions cleared!');
        return;
      }
      const cfg = {
        type: quiz.type,
        subjectId: quiz.subjectId,
        cls: quiz.cls,
        count: quiz.questions.length,
        mode: quiz.mode,
        bsebClsFilter: quiz.bsebClsFilter,
        bsebSubFilter: quiz.bsebSubFilter
      };
      startQuiz(cfg);
    };
    const rwb = document.getElementById('resRetryWrongBtn');
    if (rwb) rwb.onclick = () => {
      const wrongQs = quiz.questions.filter((q, i) => quiz.answers[i] !== q.ans);
      quiz = {
        type: 'wrong',
        subjectId: null,
        cls: quiz.cls,
        mode: 'practice',
        title: { en: 'Retry Wrong Qs', hi: 'गलत प्रश्न फिर से' },
        questions: wrongQs,
        index: 0,
        answers: new Array(wrongQs.length).fill(null),
        marked: new Array(wrongQs.length).fill(false),
        submitted: false,
        startTime: Date.now(),
        timeLeft: wrongQs.length * 45,
        elapsed: 0
      };
      reviewFilter = 'all';
      startQuizTimer();
      renderQuiz();
    };
    document.querySelectorAll('[data-rf]').forEach((b) => {
      b.onclick = () => { reviewFilter = b.dataset.rf; renderQuizResult(); };
    });
    document.querySelectorAll('[data-res-doubt]').forEach((b) => {
      b.onclick = () => {
        const q = quiz.questions[Number(b.dataset.resDoubt)];
        if (q && window.VIDYA_DOUBT_SOLVER) window.VIDYA_DOUBT_SOLVER.openDoubtSolver(getFeatureCtx(), q.q[state.lang] || q.q.en);
      };
    });
    document.querySelectorAll('[data-res-report]').forEach((b) => {
      b.onclick = () => {
        const q = quiz.questions[Number(b.dataset.resReport)];
        if (q && window.VIDYA_SUPPORT) {
          window.VIDYA_SUPPORT.openSupport(getFeatureCtx(), {
            tab: 'report',
            cat: 'question',
            qRef: `${q.id} | Class ${quiz.cls} | ${q.subject || ''}`,
            msg: (q.q[state.lang] || q.q.en || '').slice(0, 140)
          });
        }
      };
    });
  }

  // ================= IN-BUILT AUTO-UPDATE ENGINE (Web/PWA + Native Android APK) =================
  let updateBannerDismissed = false;
  let autoApplyTimer = null;
  let autoCheckRunning = false;
  let lastAutoCheckTs = 0;

  function isNativeApk() {
    return location.protocol === 'file:' || !!(window.VidyaPrint && typeof window.VidyaPrint.checkNativeUpdate === 'function');
  }

  function openOfficialUpdatePage() {
    if (window.VidyaPrint && typeof window.VidyaPrint.openUpdatePage === 'function') {
      try { window.VidyaPrint.openUpdatePage(); return; } catch (e) {}
    }
    try {
      const w = window.open(OFFICIAL_UPDATE_URL, '_blank', 'noopener,noreferrer');
      if (w) w.opener = null;
    } catch (e) {
      showToast(OFFICIAL_UPDATE_URL);
    }
  }

  function applyWebUpdateNow() {
    if (autoApplyTimer) { clearTimeout(autoApplyTimer); autoApplyTimer = null; }
    if (swWaitingWorker) {
      try { swWaitingWorker.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
    }
    if (window.caches && caches.keys) {
      caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))).finally(() => location.reload());
    } else {
      location.reload();
    }
  }

  function renderUpdateBanner() {
    const el = document.getElementById('updateBanner');
    if (!el) return;
    if (updateBannerDismissed || updateCheckStatus.state !== 'available') {
      el.classList.remove('open');
      el.innerHTML = '';
      return;
    }
    const hi = state.lang === 'hi';
    const verLbl = updateCheckStatus.remoteVer ? `v${updateCheckStatus.remoteVer}` : (hi ? 'नया' : 'New');
    const countingDown = !!autoApplyTimer;
    el.innerHTML = `
      <div class="ub-top">
        <div>
          <div class="ub-title"><span class="ub-dot"></span><span>${hi ? `नया अपडेट तैयार: ${escapeHtml(verLbl)}` : `Update Available: ${escapeHtml(verLbl)}`}</span></div>
          <div class="ub-desc">${escapeHtml(updateCheckStatus.notes || (hi ? 'नए प्रश्न, सुधार और तेज़ प्रदर्शन शामिल हैं।' : 'Includes new questions, fixes & performance improvements.'))}</div>
        </div>
        <button class="ub-close" id="ubCloseBtn" type="button" aria-label="Dismiss">✕</button>
      </div>
      <div class="ub-actions">
        <button class="btn btn-primary btn-sm" id="ubApplyBtn" type="button">⚡ ${isNativeApk() ? (hi ? 'डाउनलोड / अपडेट करें' : 'Download Update') : (hi ? 'अभी अपडेट करें' : 'Update Now')}</button>
        <button class="btn btn-secondary btn-sm" id="ubLaterBtn" type="button">${hi ? 'बाद में' : 'Later'}</button>
      </div>
      ${countingDown ? '<div class="ub-progress"><i></i></div>' : ''}
    `;
    el.classList.add('open');
    const c = document.getElementById('ubCloseBtn');
    const l = document.getElementById('ubLaterBtn');
    const a = document.getElementById('ubApplyBtn');
    if (c) c.onclick = () => { updateBannerDismissed = true; if (autoApplyTimer) { clearTimeout(autoApplyTimer); autoApplyTimer = null; } renderUpdateBanner(); };
    if (l) l.onclick = () => { updateBannerDismissed = true; if (autoApplyTimer) { clearTimeout(autoApplyTimer); autoApplyTimer = null; } renderUpdateBanner(); };
    if (a) a.onclick = () => {
      if (isNativeApk()) openOfficialUpdatePage();
      else applyWebUpdateNow();
    };
  }

  function processRemoteVersionInfo(info, silent) {
    const hi = state.lang === 'hi';
    const nowStr = new Date().toLocaleTimeString(hi ? 'hi-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' });
    state.lastUpdateCheck = `${getLocalDateKey()} ${nowStr}`;
    saveState();

    const localCode = (window.VidyaPrint && typeof window.VidyaPrint.getAppVersionCode === 'function')
      ? safeInt(window.VidyaPrint.getAppVersionCode(), APP_VERSION_CODE, 100000, APP_VERSION_CODE)
      : APP_VERSION_CODE;
    const remoteCode = safeInt(info && info.versionCode, 0, 100000, 0);
    const remoteVer = String((info && info.version) || '').slice(0, 20);
    const noteTxt = (info && info.notes && (info.notes[state.lang] || info.notes.en))
      ? String(info.notes[state.lang] || info.notes.en).slice(0, 260)
      : '';

    if (remoteCode > localCode || swWaitingWorker) {
      updateBannerDismissed = false;
      updateCheckStatus = {
        state: 'available',
        remoteVer: remoteVer || 'New',
        notes: noteTxt,
        canReload: true,
        msg: hi
          ? `🎉 नया अपडेट उपलब्ध है: v${remoteVer || 'New'}! ${noteTxt}`
          : `🎉 Update available: v${remoteVer || 'New'}! ${noteTxt}`
      };
      renderUpdateBanner();
      if (activeTab === 'settings') renderSettings();

      // Auto-apply smoothly on Web/PWA only when no quiz is open
      if (!isNativeApk() && state.autoApplyUpdate && !quiz && !autoApplyTimer) {
        showToast(hi ? `🔄 ऑटो-अपडेट v${remoteVer || 'New'} 3 सेकंड में लागू हो रहा है…` : `🔄 Auto-updating to v${remoteVer || 'New'} in 3s…`);
        autoApplyTimer = setTimeout(() => {
          if (!quiz) applyWebUpdateNow();
          else autoApplyTimer = null;
        }, 3000);
        renderUpdateBanner();
      } else if (!silent) {
        showToast(hi ? `नया अपडेट v${remoteVer || 'New'} उपलब्ध!` : `Update v${remoteVer || 'New'} available!`);
      }
    } else {
      updateCheckStatus = {
        state: 'latest',
        remoteVer: APP_VERSION,
        notes: '',
        canReload: false,
        msg: hi
          ? `✓ आप लेटेस्ट वर्ज़न (v${APP_VERSION}) पर हैं!`
          : `✓ You're on the latest version (v${APP_VERSION})!`
      };
      renderUpdateBanner();
      if (activeTab === 'settings') renderSettings();
      if (!silent) showToast(hi ? 'ऐप पहले से अपडेट है!' : 'App is up to date!');
    }
  }

  let nativeCheckSilent = true;
  window.__vidyaOnNativeUpdate = (payloadStr) => {
    autoCheckRunning = false;
    const hi = state.lang === 'hi';
    try {
      const parsed = JSON.parse(payloadStr);
      if (parsed && parsed.ok && parsed.info) {
        processRemoteVersionInfo(parsed.info, nativeCheckSilent);
        return;
      }
    } catch (e) {}
    updateCheckStatus = {
      state: 'error',
      remoteVer: '',
      notes: '',
      canReload: false,
      msg: hi ? 'इंटरनेट से अपडेट जाँच नहीं हो सकी। बाद में प्रयास करें।' : 'Could not check for updates while offline.'
    };
    if (activeTab === 'settings') renderSettings();
    if (!nativeCheckSilent) showToast(hi ? 'ऑफ़लाइन: अपडेट जाँच नहीं हो सकी' : 'Offline: could not check updates');
  };

  async function runAutoUpdateCheck(silent) {
    if (silent && state.offlineMode) return;
    if (autoCheckRunning) return;
    autoCheckRunning = true;
    lastAutoCheckTs = Date.now();
    const hi = state.lang === 'hi';

    if (!silent) {
      updateCheckStatus = { state: 'checking', msg: hi ? 'अपडेट जाँचा जा रहा है…' : 'Checking for updates…', remoteVer: '', notes: '', canReload: false };
      if (activeTab === 'settings') renderSettings();
    }

    // Native Android APK HTTPS update bridge
    if (location.protocol !== 'https:' && location.protocol !== 'http:') {
      if (window.VidyaPrint && typeof window.VidyaPrint.checkNativeUpdate === 'function') {
        nativeCheckSilent = !!silent;
        try { window.VidyaPrint.checkNativeUpdate(); return; } catch (e) {}
      }
      autoCheckRunning = false;
      if (!silent) {
        openOfficialUpdatePage();
        showToast(hi ? 'ब्राउज़र में ऑफिशियल अपडेट पेज खुल रहा है!' : 'Opening official update page in browser!');
      }
      return;
    }

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.update().catch(() => {});
          if (reg.waiting) swWaitingWorker = reg.waiting;
        }
      }
      const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('http');
      const info = await res.json();
      processRemoteVersionInfo(info, !!silent);
    } catch (err) {
      updateCheckStatus = {
        state: 'error',
        remoteVer: '',
        notes: '',
        canReload: false,
        msg: hi ? 'इंटरनेट से अपडेट जाँच नहीं हो सकी। ऑफिशियल लिंक से जाँचें।' : 'Could not reach update server. Tap Official Link to check manually.'
      };
      if (activeTab === 'settings') renderSettings();
      if (!silent) showToast(hi ? 'अपडेट सर्वर उपलब्ध नहीं है' : 'Update server unreachable');
    } finally {
      autoCheckRunning = false;
    }
  }

  // Global Listeners
  function init() {
    checkStreakContinuity();
    applyThemeAndLang();

    document.getElementById('langEnBtn').onclick = () => {
      if (state.lang !== 'en') { state.lang = 'en'; state.stats.usedBothLang = true; saveState(); applyThemeAndLang(); renderActiveTab(); if (quiz) renderQuiz(); }
    };
    document.getElementById('langHiBtn').onclick = () => {
      if (state.lang !== 'hi') { state.lang = 'hi'; state.stats.usedBothLang = true; saveState(); applyThemeAndLang(); renderActiveTab(); if (quiz) renderQuiz(); }
    };
    document.getElementById('themeBtn').onclick = () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyThemeAndLang();
    };
    document.getElementById('streakPillBtn').onclick = () => { activeTab = 'streak'; renderActiveTab(); };
    const topLoginBtn = document.getElementById('topLoginBtn');
    if (topLoginBtn) {
      topLoginBtn.onclick = () => {
        if (window.VIDYA_BSEB_FEATURES) window.VIDYA_BSEB_FEATURES.openLoginModal(getFeatureCtx());
      };
    }
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.onclick = () => { activeTab = btn.dataset.tab; playTone('click'); renderActiveTab(); window.scrollTo(0, 0); };
    });
    document.getElementById('modalBackdrop').onclick = (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    };

    // Keyboard shortcuts for quiz & overlays
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const pp = document.getElementById('printPreviewOverlay');
        if (pp && pp.classList.contains('open')) {
          pp.classList.remove('open');
          document.body.classList.remove('print-preview-active');
          return;
        }
        const so = document.getElementById('supportOverlay');
        if (so && so.classList.contains('open')) {
          so.classList.remove('open');
          return;
        }
        const adm = document.getElementById('adminOverlay');
        if (adm && adm.classList.contains('open')) {
          adm.classList.remove('open');
          return;
        }
        const qpo = document.getElementById('papersOverlay');
        if (qpo && qpo.classList.contains('open')) {
          qpo.classList.remove('open');
          return;
        }
        const ds = document.getElementById('doubtOverlay');
        if (ds && ds.classList.contains('open')) {
          ds.classList.remove('open');
          return;
        }
        const ao = document.getElementById('assignmentOverlay');
        if (ao && ao.classList.contains('open')) {
          ao.classList.remove('open');
          return;
        }
        const oo = document.getElementById('offlineOverlay');
        if (oo && oo.classList.contains('open')) {
          oo.classList.remove('open');
          return;
        }
        const po = document.getElementById('plannerOverlay');
        if (po && po.classList.contains('open')) {
          po.classList.remove('open');
          return;
        }
        const fo = document.getElementById('flashOverlay');
        if (fo && fo.classList.contains('open')) {
          fo.classList.remove('open');
          return;
        }
        const eo = document.getElementById('eventOverlay');
        if (eo && eo.classList.contains('open')) {
          const eb = document.getElementById('evCloseBtn');
          if (eb) eb.click();
          else eo.classList.remove('open');
          return;
        }
        const lo = document.getElementById('loginOverlay');
        if (lo && lo.classList.contains('open')) {
          if (window.VIDYA_BSEB_FEATURES && typeof window.VIDYA_BSEB_FEATURES.skipLogin === 'function') {
            window.VIDYA_BSEB_FEATURES.skipLogin();
          }
          lo.classList.remove('open');
          return;
        }
        if (document.getElementById('modalBackdrop').classList.contains('open')) {
          closeModal();
          return;
        }
        if (quiz && !quiz.submitted) confirmExitQuiz();
        else if (quiz && quiz.submitted) closeQuiz();
        return;
      }
      if (!quiz || quiz.submitted) return;
      if (document.getElementById('modalBackdrop').classList.contains('open')) return;
      const key = e.key.toLowerCase();
      if (['1', '2', '3', '4'].includes(key)) selectAnswer(Number(key) - 1);
      else if (['a', 'b', 'c', 'd'].includes(key)) selectAnswer(key.charCodeAt(0) - 97);
      else if (key === 'enter' && quiz.mode === 'practice' && quiz.answers[quiz.index] !== null) {
        if (quiz.index < quiz.questions.length - 1) { quiz.index++; renderQuiz(); }
        else submitQuiz();
      }
    });

    // Safe Service Worker registration & in-app update detection (only on http/https)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        if (reg.waiting) {
          swWaitingWorker = reg.waiting;
          updateCheckStatus = {
            state: 'available', remoteVer: 'New', notes: '', canReload: true,
            msg: state.lang === 'hi' ? '🔄 नया अपडेट तैयार है! ऊपर बैनर या Profile में अपडेट दबाएँ।' : '🔄 New update ready! Tap Update Now above or in Profile.'
          };
          renderUpdateBanner();
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              swWaitingWorker = nw;
              updateCheckStatus = {
                state: 'available', remoteVer: 'New', notes: '', canReload: true,
                msg: state.lang === 'hi' ? '🔄 नया अपडेट डाउनलोड हो गया!' : '🔄 New update downloaded!'
              };
              renderUpdateBanner();
              if (state.autoApplyUpdate && !quiz && !autoApplyTimer) {
                showToast(state.lang === 'hi' ? '🔄 ऑटो-अपडेट 3 सेकंड में लागू होगा…' : '🔄 Auto-applying update in 3s…');
                autoApplyTimer = setTimeout(() => { if (!quiz) applyWebUpdateNow(); else autoApplyTimer = null; }, 3000);
                renderUpdateBanner();
              }
            }
          });
        });
      }).catch(() => {});
    }

    // Automatic background update check (on launch + every 30 min + foreground resume)
    if (state.autoUpdateEnabled) {
      setTimeout(() => runAutoUpdateCheck(true), 1800);
    }
    setInterval(() => {
      if (state.autoUpdateEnabled) runAutoUpdateCheck(true);
    }, 30 * 60 * 1000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && state.autoUpdateEnabled && (Date.now() - lastAutoCheckTs > 10 * 60 * 1000)) {
        runAutoUpdateCheck(true);
      }
      if (document.visibilityState === 'visible' && state.autoSyncEnabled && !state.offlineMode && navigator.onLine && window.VIDYA_OFFLINE) {
        window.VIDYA_OFFLINE.syncOnlineData(getFeatureCtx(), false);
      }
    });

    // Auto-sync Notes, Formula Tips, Questions & Offline status the moment device comes back online
    window.addEventListener('online', () => {
      if (state.offlineMode || !state.autoSyncEnabled) return;
      showToast(state.lang === 'hi' ? '🌐 ऑनलाइन! नोट्स व फॉर्मूला टिप्स ऑटो-सिंक हो रहे हैं…' : '🌐 Back online! Auto-syncing notes & formula tips…');
      syncRemoteQuestionFeed();
      if (window.VIDYA_OFFLINE) window.VIDYA_OFFLINE.syncOnlineData(getFeatureCtx(), false);
      if (state.autoUpdateEnabled) runAutoUpdateCheck(true);
    });
    window.addEventListener('offline', () => {
      showToast(state.lang === 'hi' ? '📴 ऑफ़लाइन — नोट्स, सूत्र व क्विज़ बिना इंटरनेट चलेंगे!' : '📴 You are offline — notes, formulas & quizzes stay active!');
    });

    renderActiveTab();
    syncRemoteQuestionFeed();
    if (window.VIDYA_OFFLINE && state.autoSyncEnabled && !state.offlineMode) {
      setTimeout(() => window.VIDYA_OFFLINE.syncOnlineData(getFeatureCtx(), false), 2200);
    }

    if (window.VIDYA_BSEB_FEATURES) {
      const p = window.VIDYA_BSEB_FEATURES.ensureProfile(state);
      const skipped = typeof window.VIDYA_BSEB_FEATURES.wasLoginSkipped === 'function' && window.VIDYA_BSEB_FEATURES.wasLoginSkipped();
      if (!p.loggedIn && !skipped) {
        setTimeout(() => window.VIDYA_BSEB_FEATURES.openLoginModal(getFeatureCtx()), 200);
      }
    }
  }

  init();
})();
