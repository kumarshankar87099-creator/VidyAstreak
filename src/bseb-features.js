/* VidyaStreak Extension: BSEB Subjective Q&A, 2027 Guess Set, Official OMR Simulator, Safe PDF Exam Paper Generator, Login & Leaderboard */
(function (root) {
  'use strict';

  const AVATARS = ['🎓', '🔥', '📚', '🚀', '👑', '🌟', '🧠', '🦉', '🎯', '⚡'];

  // Clearly-labeled offline practice benchmark peers (for local self-benchmarking until Cloud Firestore is enabled)
  const BENCHMARK_PEERS = [
    { name: 'Aarav Kumar (Target)', avatar: '👑', cls: 10, board: 'BSEB', xp: 1450, streak: 21, acc: 94, benchmark: true },
    { name: 'Priya Singh (Target)', avatar: '🌟', cls: 12, board: 'BSEB', xp: 1280, streak: 18, acc: 91, benchmark: true },
    { name: 'Rohit Yadav (Target)', avatar: '🚀', cls: 10, board: 'BSEB', xp: 1060, streak: 15, acc: 88, benchmark: true },
    { name: 'Ananya Verma (Target)', avatar: '📚', cls: 12, board: 'BSEB', xp: 890, streak: 12, acc: 86, benchmark: true },
    { name: 'Vikash Raj (Target)', avatar: '⚡', cls: 10, board: 'BSEB', xp: 640, streak: 9, acc: 82, benchmark: true },
    { name: 'Neha Kumari (Target)', avatar: '🎯', cls: 12, board: 'BSEB', xp: 450, streak: 7, acc: 79, benchmark: true },
    { name: 'Saurabh Mishra (Target)', avatar: '🧠', cls: 10, board: 'BSEB', xp: 280, streak: 4, acc: 75, benchmark: true }
  ];

  const SUB_META = {
    math: { color: '#4F46E5', soft: 'rgba(79,70,229,0.12)', en: 'Mathematics', hi: 'गणित' },
    physics: { color: '#7C3AED', soft: 'rgba(124,58,237,0.12)', en: 'Physics', hi: 'भौतिकी' },
    chemistry: { color: '#059669', soft: 'rgba(5,150,105,0.12)', en: 'Chemistry', hi: 'रसायन' },
    biology: { color: '#E11D48', soft: 'rgba(225,29,72,0.12)', en: 'Biology', hi: 'जीव विज्ञान' },
    gk: { color: '#0D9488', soft: 'rgba(13,148,136,0.12)', en: 'Social Sci / GK', hi: 'सामाजिक वि./GK' },
    hindi: { color: '#EA580C', soft: 'rgba(234,88,12,0.12)', en: 'Hindi', hi: 'हिंदी' },
    english: { color: '#2563EB', soft: 'rgba(37,99,235,0.12)', en: 'English', hi: 'अंग्रेज़ी' },
    sanskrit: { color: '#D97706', soft: 'rgba(217,119,6,0.14)', en: 'Sanskrit', hi: 'संस्कृत' }
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function fmtSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function getSubjBank(state) {
    const raw = []
      .concat(root.VIDYA_SUBJ_1TO5 || [])
      .concat(root.VIDYA_SUBJ_6TO8 || [])
      .concat(root.VIDYA_SUBJ_9_11 || [])
      .concat(root.VIDYA_BSEB_SUBJ_10 || [])
      .concat(root.VIDYA_BSEB_SUBJ_12 || [])
      .concat(root.VIDYA_BSEB_EXTRA_SUBJ || [])
      .concat(root.VIDYA_BSEB_PRED_SUBJ || [])
      .concat(root.VIDYA_BSEB_2027_SUPER_SUBJ || [])
      .concat(root.VIDYA_BSEB_PRED_100_SUBJ || [])
      .concat(root.VIDYA_SUBJ_500 || [])
      .concat((state && Array.isArray(state.adminSubjQuestions)) ? state.adminSubjQuestions : []);
    const disabled = new Set((state && Array.isArray(state.disabledQIds)) ? state.disabledQIds : []);
    const seen = new Set();
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const s = raw[i];
      if (!s || !s.id || disabled.has(s.id)) continue;
      const key = `${s.examClass}:${String(s.q && s.q.en || '').trim().toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(s);
    }
    return out;
  }

  function matchClassFilter(item, cls) {
    if (cls === 'all') return true;
    if (cls === '10_12') return String(item.examClass) === '10' || String(item.examClass) === '12';
    return String(item.examClass) === String(cls);
  }

  function classFilterLabel(cls, hi) {
    if (cls === 'all') return hi ? 'कक्षा 1–12 (सभी)' : 'Classes 1–12 (All)';
    if (cls === '10_12') return hi ? '10वीं और 12वीं (बोर्ड)' : 'Class 10th & 12th (Board)';
    const n = Number(cls);
    if (n === 10) return hi ? 'कक्षा 10वीं (मैट्रिक)' : 'Class 10th (Matric)';
    if (n === 12) return hi ? 'कक्षा 12वीं (इंटर)' : 'Class 12th (Intermediate)';
    if (n === 9 || n === 11) return hi ? `कक्षा ${n}वीं (बोर्ड/NCERT)` : `Class ${n}th (Board/NCERT)`;
    return hi ? `कक्षा ${n} (NCERT)` : `Class ${n} (NCERT)`;
  }

  function getObjBank(state) {
    const raw = []
      .concat(root.VIDYA_BSEB_10 || [])
      .concat(root.VIDYA_BSEB_12 || [])
      .concat(root.VIDYA_BSEB_2027 || [])
      .concat(root.VIDYA_BSEB_EXTRA_OBJ || [])
      .concat(root.VIDYA_BSEB_PRED_OBJ || [])
      .concat(root.VIDYA_BSEB_2027_SUPER_OBJ || [])
      .concat(root.VIDYA_BSEB_PRED_100_OBJ || [])
      .concat(root.VIDYA_BSEB_PYQ_UPDATE || [])
      .concat(root.VIDYA_BANK_1TO12 || [])
      .concat((state && Array.isArray(state.adminQuestions)) ? state.adminQuestions : [])
      .concat((state && Array.isArray(state.autoQuestions)) ? state.autoQuestions : []);
    return root.VIDYA_SMART_Q ? root.VIDYA_SMART_Q.dedupePool(raw, state && state.disabledQIds) : raw;
  }

  function getGuess2027Obj(state) {
    return getObjBank(state).filter((q) => !!q.guess2027);
  }

  // Local UI state for BSEB hub & leaderboard
  let hubSubTab = 'subjective'; // 'subjective' | 'guess2027' | 'omr' | 'pdf'
  let subjCls = '10';
  let subjSub = 'all';
  let subjMarks = 'all'; // 'all' | '2' | '5' | '2027'
  let subjSearch = '';
  let subjLimit = 40;
  let openIds = new Set();
  let lbFilter = 'all'; // 'all' | '10' | '12'

  // PDF config state
  const VALID_PDF_CLS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '10_12', 'all'];
  const VALID_PDF_KINDS = ['guess2027_obj', 'guess2027_full', 'obj_all', 'subj_all', 'complete'];
  const VALID_PDF_LANGS = ['en', 'hi', 'both'];

  let pdfCfg = {
    cls: '10',
    sub: 'all',
    kind: 'guess2027_full',
    lang: 'both',
    withAnswers: true
  };

  // Official-Style BSEB OMR Simulator state
  let omrCfg = {
    cls: '10',
    sub: 'all',
    totalQs: 20,       // total printed on paper (N)
    choice50: true,    // official BSEB 50% choice rule (answer any K = floor(N/2))
    durationMin: 20,
    guessOnly: false
  };
  let omrSession = null;
  let omrTimer = null;
  let omrView = 'paper'; // 'paper' | 'sheet'
  let omrLastCtx = null;

  function ensureProfile(state) {
    if (!state.profile || typeof state.profile !== 'object') {
      state.profile = {
        name: '',
        avatar: '🎓',
        board: 'BSEB',
        targetYear: '2027',
        district: '',
        provider: 'guest',
        email: '',
        loggedIn: false,
        loginPromptShown: false
      };
    }
    if (!Array.isArray(state.learnedSubj)) state.learnedSubj = [];
    return state.profile;
  }

  function sanitizePdfCfg() {
    if (!VALID_PDF_CLS.includes(pdfCfg.cls)) pdfCfg.cls = '10';
    if (!VALID_PDF_KINDS.includes(pdfCfg.kind)) pdfCfg.kind = 'guess2027_full';
    if (!VALID_PDF_LANGS.includes(pdfCfg.lang)) pdfCfg.lang = 'both';
    if (pdfCfg.sub !== 'all' && !SUB_META[pdfCfg.sub]) pdfCfg.sub = 'all';
    pdfCfg.withAnswers = !!pdfCfg.withAnswers;
  }

  function buildPaperSectionsHtml(cfg, state) {
    sanitizePdfCfg();
    const profile = ensureProfile(state);
    const studentName = profile.name ? esc(profile.name) : 'Student';
    const district = profile.district ? ` • ${esc(profile.district)}` : '';
    const allObj = getObjBank(state);
    const allSubj = getSubjBank(state);

    const matchCls = (item) => matchClassFilter(item, cfg.cls);
    const matchSub = (item) => cfg.sub === 'all' || item.subject === cfg.sub;

    let objList = [];
    let subjList = [];
    let titleEn = '';
    let titleHi = '';
    const isNonBoardCls = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '11'].includes(String(cfg.cls));

    if (cfg.kind === 'guess2027_obj') {
      objList = allObj.filter((q) => q.guess2027 && matchCls(q) && matchSub(q));
      titleEn = 'Bihar Board 2027 Expected Model Paper (Objective)';
      titleHi = 'बिहार बोर्ड 2027 संभावित मॉडल पेपर (वस्तुनिष्ठ)';
    } else if (cfg.kind === 'guess2027_full') {
      objList = allObj.filter((q) => q.guess2027 && matchCls(q) && matchSub(q));
      subjList = allSubj.filter((q) => q.guess2027 && matchCls(q) && matchSub(q));
      titleEn = 'Bihar Board 2027 Model Guess Paper (Objective + Subjective)';
      titleHi = 'बिहार बोर्ड 2027 संभावित गेस पेपर (वस्तुनिष्ठ + विषयनिष्ठ)';
    } else if (cfg.kind === 'obj_all') {
      objList = allObj.filter((q) => matchCls(q) && matchSub(q));
      titleEn = 'Bihar Board PYQ + 2027 Objective Question Bank';
      titleHi = 'बिहार बोर्ड PYQ + 2027 वस्तुनिष्ठ प्रश्न बैंक';
    } else if (cfg.kind === 'subj_all') {
      subjList = allSubj.filter((q) => matchCls(q) && matchSub(q));
      titleEn = isNonBoardCls
        ? `Class ${cfg.cls} Subjective Q&A Bank with Model Answers (2M & 5M)`
        : 'Class 1–12 Subjective Q&A Bank (2-Mark & 5-Mark)';
      titleHi = isNonBoardCls
        ? `कक्षा ${cfg.cls} विषयनिष्ठ प्रश्न-उत्तर बैंक (2 अंक व 5 अंक)`
        : 'कक्षा 1–12 विषयनिष्ठ प्रश्न-उत्तर बैंक (2 अंक व 5 अंक)';
    } else {
      objList = allObj.filter((q) => matchCls(q) && matchSub(q));
      subjList = allSubj.filter((q) => matchCls(q) && matchSub(q));
      titleEn = 'VidyaStreak Complete Master Paper (Class 1–12 Q&A + BSEB PYQs)';
      titleHi = 'विद्यास्ट्रीक संपूर्ण मास्टर पेपर (कक्षा 1–12 प्रश्न-उत्तर + BSEB PYQ)';
    }

    const totalMarks = objList.length + subjList.reduce((acc, s) => acc + s.marks, 0);
    const clsText = classFilterLabel(cfg.cls, false);
    const subText = cfg.sub === 'all' ? 'All Subjects' : (SUB_META[cfg.sub]?.en || cfg.sub);
    const showEn = cfg.lang === 'en' || cfg.lang === 'both';
    const showHi = cfg.lang === 'hi' || cfg.lang === 'both';
    const letters = ['A', 'B', 'C', 'D'];

    const objHtml = objList.length ? `
      <section class="pp-sec">
        <h2>Section A — Objective Questions (${objList.length} × 1 = ${objList.length} Marks)</h2>
        ${objList.map((q, i) => `
          <div class="pp-q-item">
            <div class="pp-q-head">
              <span class="pp-q-num">Q${i + 1}.</span>
              <span class="pp-q-meta">${esc(SUB_META[q.subject]?.en || q.subject)}${q.guess2027 ? ' • 2027 Guess' : ' • PYQ'}</span>
            </div>
            ${showEn ? `<div class="pp-q-en">${esc(q.q.en)}</div>` : ''}
            ${showHi ? `<div class="pp-q-hi">${esc(q.q.hi)}</div>` : ''}
            <div class="pp-opts">
              ${[0, 1, 2, 3].map((k) => {
                const oe = (q.opts.en && q.opts.en[k]) || '';
                const oh = (q.opts.hi && q.opts.hi[k]) || oe;
                const optTxt = cfg.lang === 'hi' ? oh : (cfg.lang === 'both' && oh !== oe ? `${oe} / ${oh}` : oe);
                const isAns = cfg.withAnswers && k === q.ans;
                return `<div class="pp-opt ${isAns ? 'ans' : ''}"><b>(${letters[k]})</b> ${esc(optTxt)}${isAns ? ' ✓' : ''}</div>`;
              }).join('')}
            </div>
            ${cfg.withAnswers ? `<div class="pp-exp"><strong>Ans: (${letters[q.ans]})</strong> — ${showEn ? esc(q.exp.en) : ''}${showEn && showHi ? ' | ' : ''}${showHi ? esc(q.exp.hi) : ''}</div>` : ''}
          </div>
        `).join('')}
      </section>
    ` : '';

    const shortSubj = subjList.filter((s) => s.marks === 2);
    const longSubj = subjList.filter((s) => s.marks === 5);

    const renderSubjBlock = (list, heading, marksLabel) => !list.length ? '' : `
      <section class="pp-sec">
        <h2>${esc(heading)} (${list.length} × ${marksLabel} = ${list.length * marksLabel} Marks)</h2>
        ${list.map((s, i) => `
          <div class="pp-q-item">
            <div class="pp-q-head">
              <span class="pp-q-num">Q${i + 1}.</span>
              <span class="pp-q-meta">${esc(SUB_META[s.subject]?.en || s.subject)} • ${esc(s.ch)} • ${s.marks} Marks${s.guess2027 ? ' • ★ 2027 Expected' : ''}</span>
            </div>
            ${showEn ? `<div class="pp-q-en">${esc(s.q.en)}</div>` : ''}
            ${showHi ? `<div class="pp-q-hi">${esc(s.q.hi)}</div>` : ''}
            ${cfg.withAnswers ? `
              <div class="pp-model-ans">
                <div class="pp-ans-lbl">Model Answer / आदर्श उत्तर:</div>
                ${showEn ? `<p>${esc(s.a.en)}</p>` : ''}
                ${showHi ? `<p>${esc(s.a.hi)}</p>` : ''}
              </div>
            ` : `<div class="pp-ans-lines"></div>`}
          </div>
        `).join('')}
      </section>
    `;

    const subjHtml =
      renderSubjBlock(shortSubj, 'Section B — Short Answer Type Questions', 2) +
      renderSubjBlock(longSubj, 'Section C — Long Answer Type Questions', 5);

    const ansKeyHtml = (cfg.withAnswers && objList.length) ? `
      <section class="pp-sec pp-page-break">
        <h2>Quick Objective Answer Key</h2>
        <div class="pp-key-grid">
          ${objList.map((q, i) => `<div class="pp-key-cell"><span>${i + 1}</span><b>${letters[q.ans]}</b></div>`).join('')}
        </div>
      </section>
    ` : '';

    return {
      titleEn,
      titleHi,
      innerHtml: `
        <div class="pp-head">
          <div class="pp-brand-line">${isNonBoardCls ? `VidyaStreak • Class ${esc(cfg.cls)} NCERT / School Exam Subjective Q&amp;A` : 'VidyaStreak • Class 1–12 &amp; Bihar Board (BSEB) 2027 Practice Set'}</div>
          <h1>${esc(titleEn)}</h1>
          <div class="pp-hi-sub">${esc(titleHi)}</div>
          <div class="pp-meta-bar">
            <span>Class: ${esc(clsText)}</span>
            <span>Subject: ${esc(subText)}</span>
            <span>Full Marks: ${totalMarks}</span>
            <span>Student: ${studentName}${district}</span>
          </div>
        </div>
        <div class="pp-disclaimer">${isNonBoardCls ? 'Prepared for NCERT / Bihar SCERT school exam practice with bilingual model answers. Print dialog → choose "Save as PDF".' : 'Prepared for Bihar Board exam practice &amp; 2027 preparation (high-yield recurring syllabus topics). Print dialog → choose "Save as PDF".'}</div>
        ${objHtml}
        ${subjHtml}
        ${ansKeyHtml}
      `
    };
  }

  const PRINT_PAPER_CSS = `
    @page { size: A4; margin: 12mm; }
    .pp-head { border: 2px solid #1E293B; border-radius: 12px; padding: 14px 16px; text-align: center; margin-bottom: 14px; }
    .pp-brand-line { font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #EA580C; text-transform: uppercase; }
    .pp-head h1 { margin: 4px 0 2px; font-size: 19px; color: #0F172A; }
    .pp-hi-sub { font-size: 14.5px; font-weight: 700; color: #334155; }
    .pp-meta-bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; border-top: 1px dashed #94A3B8; margin-top: 10px; padding-top: 8px; font-size: 12px; font-weight: 700; color: #1E293B; }
    .pp-disclaimer { font-size: 10.5px; color: #64748B; text-align: center; margin-bottom: 14px; }
    .pp-sec { margin-bottom: 18px; }
    .pp-sec h2 { margin: 0 0 10px; padding: 6px 10px; font-size: 14px; background: #F1F5F9; border-left: 4px solid #4F46E5; color: #0F172A; }
    .pp-q-item { border: 1px solid #E2E8F0; border-radius: 8px; padding: 9px 11px; margin-bottom: 9px; page-break-inside: avoid; color: #111827; }
    .pp-q-head { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 3px; }
    .pp-q-num { font-weight: 800; color: #4F46E5; }
    .pp-q-meta { font-size: 10.5px; font-weight: 700; color: #64748B; }
    .pp-q-en { font-weight: 700; margin-bottom: 2px; }
    .pp-q-hi { font-weight: 600; color: #1E293B; margin-bottom: 5px; }
    .pp-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; font-size: 12.2px; }
    .pp-opt.ans { color: #047857; font-weight: 800; }
    .pp-exp { margin-top: 6px; padding: 5px 8px; background: #ECFDF5; border-radius: 6px; font-size: 11.4px; color: #065F46; }
    .pp-model-ans { margin-top: 6px; padding: 7px 9px; background: #F8FAFC; border-left: 3px solid #059669; font-size: 12px; color: #0F172A; }
    .pp-ans-lbl { font-weight: 800; color: #059669; margin-bottom: 3px; font-size: 11.5px; }
    .pp-model-ans p { margin: 2px 0; }
    .pp-ans-lines { height: 50px; border-bottom: 1px dotted #94A3B8; }
    .pp-key-grid { display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; }
    .pp-key-cell { border: 1px solid #CBD5E1; border-radius: 4px; padding: 3px 4px; display: flex; justify-content: space-between; font-size: 11px; color: #0F172A; }
    .pp-page-break { page-break-before: always; }
    @media (max-width: 560px) {
      .pp-opts { grid-template-columns: 1fr; }
      .pp-key-grid { grid-template-columns: repeat(5, 1fr); }
    }
  `;

  function buildPrintablePaperHtml(cfg, state) {
    const built = buildPaperSectionsHtml(cfg, state);
    return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';" />
<title>${esc(built.titleEn)} — VidyaStreak</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 18px; font-family: system-ui, -apple-system, 'Noto Sans Devanagari', 'Segoe UI', Roboto, Arial, sans-serif; color: #111827; background: #fff; line-height: 1.48; font-size: 13px; }
  .toolbar { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; padding: 10px 14px; background: #EEF2FF; border: 1px solid #C7D2FE; border-radius: 12px; margin-bottom: 16px; }
  .toolbar button { border: none; border-radius: 9px; padding: 9px 16px; font-weight: 800; cursor: pointer; font-size: 13px; }
  .btn-print { background: #4F46E5; color: #fff; }
  .btn-close { background: #fff; color: #374151; border: 1px solid #CBD5E1; }
  ${PRINT_PAPER_CSS}
  @media print { .toolbar { display: none !important; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="toolbar">
    <button class="btn-print" id="printPaperBtn" type="button">🖨️ Print / Save as PDF</button>
    <button class="btn-close" id="closePaperBtn" type="button">Close</button>
  </div>
  ${built.innerHtml}
  <script>
    document.getElementById('printPaperBtn').addEventListener('click', function(){ window.print(); });
    document.getElementById('closePaperBtn').addEventListener('click', function(){ window.close(); });
  <\/script>
</body>
</html>`;
  }

  function triggerNativeOrBrowserPrint() {
    if (root.VidyaPrint && typeof root.VidyaPrint.printCurrentPage === 'function') {
      try {
        root.VidyaPrint.printCurrentPage();
        return true;
      } catch (e) {}
    }
    try {
      window.print();
      return true;
    } catch (e) {
      return false;
    }
  }

  function openPrintPreviewModal(innerHtml, titleText, state, toast) {
    let overlay = document.getElementById('printPreviewOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'printPreviewOverlay';
      overlay.className = 'print-preview-overlay';
      document.body.appendChild(overlay);
    }
    const hi = state.lang === 'hi';
    overlay.innerHTML = `
      <div class="print-preview-bar">
        <button class="btn btn-secondary btn-sm" id="ppCloseBtn">✕ ${hi ? 'बंद करें' : 'Close'}</button>
        <div class="pp-bar-title">${esc(titleText)}</div>
        <button class="btn btn-primary btn-sm" id="ppPrintBtn">🖨️ ${hi ? 'PDF सेव करें' : 'Print / PDF'}</button>
      </div>
      <div class="print-preview-scroll">
        <div class="print-preview-sheet">${innerHtml}</div>
      </div>
    `;
    overlay.classList.add('open');
    document.body.classList.add('print-preview-active');

    const close = () => {
      overlay.classList.remove('open');
      document.body.classList.remove('print-preview-active');
    };
    document.getElementById('ppCloseBtn').onclick = close;
    document.getElementById('ppPrintBtn').onclick = () => {
      const ok = triggerNativeOrBrowserPrint();
      if (ok && toast) toast(hi ? 'प्रिंट डायलॉग में "Save as PDF" चुनें!' : 'In print dialog, choose "Save as PDF"!');
    };
  }

  function downloadPdfPaper(state, toast) {
    const built = buildPaperSectionsHtml(pdfCfg, state);
    openPrintPreviewModal(built.innerHtml, built.titleEn, state, toast);
  }

  function downloadHtmlPaper(state, toast) {
    const html = buildPrintablePaperHtml(pdfCfg, state);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    sanitizePdfCfg();
    const fname = `VidyaStreak-BSEB-${pdfCfg.cls}-${pdfCfg.sub}-${pdfCfg.kind}.html`;
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast(state.lang === 'hi' ? 'पेपर डाउनलोड हुआ! ब्राउज़र में खोलकर PDF सेव करें।' : 'Paper downloaded! Open it & tap Print → Save as PDF.');
  }

  // ================= LOGIN / SIGN UP / GUEST PAGE (Offline Local Auth + Firebase Ready) =================
  let skipLoginThisSession = false;

  function wasLoginSkipped() {
    return skipLoginThisSession;
  }

  function skipLogin() {
    skipLoginThisSession = true;
  }

  function normContact(val) {
    let s = String(val || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!s) return '';
    if (!s.includes('@')) {
      const digits = s.replace(/[\-\(\)\.]/g, '');
      if (/^\+91[6-9]\d{9}$/.test(digits)) return digits.slice(3);
      if (/^91[6-9]\d{9}$/.test(digits)) return digits.slice(2);
      if (/^0[6-9]\d{9}$/.test(digits)) return digits.slice(1);
      return digits;
    }
    return s;
  }

  function isValidContact(val) {
    const c = normContact(val);
    if (!c) return false;
    if (/^[6-9]\d{9}$/.test(c)) return true; // Indian 10-digit mobile
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)) return true; // Email
    return false;
  }

  function isValidPin(val) {
    const p = String(val || '').trim();
    return /^\S{4,24}$/.test(p);
  }

  function syncActiveAccountRecord(state) {
    if (!state || !state.profile || state.profile.provider !== 'account' || !Array.isArray(state.accounts)) return;
    const c = normContact(state.profile.email);
    if (!c) return;
    const acc = state.accounts.find((a) => normContact(a.contact) === c);
    if (!acc) return;
    if (state.profile.name) acc.name = state.profile.name;
    if (AVATARS.includes(state.profile.avatar)) acc.avatar = state.profile.avatar;
    const cls = Number(state.selectedClass);
    if (cls >= 1 && cls <= 12) acc.cls = cls;
  }

  function hashPinFallback(pin, salt) {
    const input = `${salt}|vidyastreak_v1|${pin}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (ch + i);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return `f_${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
  }

  async function hashPin(pin, salt) {
    try {
      if (root.crypto && root.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const enc = new TextEncoder().encode(`${salt}|vidyastreak_v1|${pin}`);
        const buf = await root.crypto.subtle.digest('SHA-256', enc);
        const bytes = Array.from(new Uint8Array(buf));
        return 's_' + bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}
    return hashPinFallback(pin, salt);
  }

  function makeSalt() {
    const arr = new Uint8Array(8);
    try {
      if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(arr);
      else for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    } catch (e) {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function maskContact(c) {
    const s = String(c || '');
    if (/^\d{10}$/.test(s)) return s.slice(0, 2) + '••••••' + s.slice(8);
    if (s.includes('@')) {
      const [u, d] = s.split('@');
      return (u.length <= 2 ? u : u.slice(0, 2) + '•••') + '@' + d;
    }
    return s;
  }

  function openLoginModal(ctx, initialTab) {
    const { state, saveState, applyThemeAndLang, renderActiveTab, showToast } = ctx;
    const profile = ensureProfile(state);
    if (!Array.isArray(state.accounts)) state.accounts = [];
    const hi = state.lang === 'hi';

    let backdrop = document.getElementById('loginOverlay');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'loginOverlay';
      backdrop.className = 'login-overlay';
      document.body.appendChild(backdrop);
    }

    const fbReady = !!(root.VIDYA_AUTH_CONFIG && root.VIDYA_AUTH_CONFIG.apiKey && root.firebase && root.firebase.auth);
    let authTab = initialTab || (state.accounts.length > 0 && !profile.loggedIn ? 'login' : (profile.loggedIn ? 'guest' : 'signup'));
    let pickedAva = AVATARS.includes(profile.avatar) ? profile.avatar : '🎓';
    let pickedCls = Number(state.selectedClass) >= 1 && Number(state.selectedClass) <= 12 ? Number(state.selectedClass) : 10;
    let statusMsg = '';
    let statusKind = '';
    let showPin = false;
    let confirmDelContact = '';
    let authBusy = false;

    const close = () => backdrop.classList.remove('open');

    const render = () => {
      const savedHtml = state.accounts.length > 0 ? `
        <div class="saved-acc-wrap">
          <div class="saved-acc-lbl">${hi ? 'सेव किए गए अकाउंट (टैप करके चुनें)' : 'Saved accounts (tap to fill)'}</div>
          <div class="saved-acc-list">
            ${state.accounts.slice(0, 5).map((acc) => {
              const nc = normContact(acc.contact);
              const isConfirm = confirmDelContact === nc;
              return `
              <div class="saved-acc-item">
                <button type="button" class="saved-acc-chip" data-fill-acc="${esc(acc.contact)}">
                  <span>${esc(acc.avatar || '🎓')}</span>
                  <span>${esc(acc.name)}</span>
                </button>
                <button type="button" class="saved-acc-del ${isConfirm ? 'confirm' : ''}" data-del-acc="${esc(acc.contact)}" title="${hi ? 'अकाउंट हटाएँ' : 'Remove saved account'}" aria-label="Remove">${isConfirm ? (hi ? 'हटाएँ?' : 'Del?') : '×'}</button>
              </div>`;
            }).join('')}
          </div>
        </div>` : '';

      const clsOptions = Array.from({ length: 12 }, (_, i) => i + 1)
        .map((c) => `<option value="${c}" ${c === pickedCls ? 'selected' : ''}>${hi ? `कक्षा ${c}` : `Class ${c}`}${c === 10 ? (hi ? ' (मैट्रिक)' : ' (Matric)') : c === 12 ? (hi ? ' (इंटर)' : ' (Inter)') : ''}</option>`)
        .join('');

      let formHtml = '';
      if (authTab === 'login') {
        formHtml = `
          ${savedHtml}
          <div class="login-name-wrap">
            <label for="loginContact">${hi ? 'मोबाइल नंबर (10 अंक) या ईमेल' : 'Mobile Number (10 digits) or Email'}</label>
            <input id="loginContact" type="text" inputmode="email" autocomplete="username" maxlength="80" placeholder="${hi ? 'जैसे: 9876543210 या email@example.com' : 'e.g. 9876543210 or you@example.com'}" value="${esc(profile.email || '')}" />
          </div>
          <div class="login-name-wrap">
            <label for="loginPin">${hi ? 'पिन / पासवर्ड' : 'PIN / Password'}</label>
            <div class="pin-input-wrap">
              <input id="loginPin" type="${showPin ? 'text' : 'password'}" autocomplete="current-password" maxlength="24" placeholder="${hi ? '4–24 अक्षर/अंक' : '4–24 characters'}" />
              <button type="button" class="pin-eye-btn" id="togglePinBtn" aria-label="Show or hide PIN">${showPin ? '🙈' : '👁'}</button>
            </div>
          </div>
          <button class="login-btn guest" id="btnAccountLogin" type="button">
            <span>🔓</span><span>${hi ? 'लॉगिन करें' : 'Sign In'}</span>
          </button>
          ${state.accounts.length > 0 ? `<button type="button" class="login-link-btn" id="btnGoResetPin">${hi ? 'पिन भूल गए? रीसेट करें' : 'Forgot PIN? Reset here'}</button>` : ''}`;
      } else if (authTab === 'reset') {
        formHtml = `
          <div class="login-name-wrap">
            <label for="rsContact">${hi ? 'रजिस्टर्ड मोबाइल नंबर या ईमेल' : 'Registered Mobile or Email'}</label>
            <input id="rsContact" type="text" inputmode="email" maxlength="80" placeholder="${hi ? '9876543210 या email@example.com' : '9876543210 or you@example.com'}" value="${esc(profile.email || '')}" />
          </div>
          <div class="login-name-wrap">
            <label for="rsName">${hi ? 'अकाउंट में सेव पूरा नाम (सत्यापन हेतु)' : 'Saved Full Name (for verification)'}</label>
            <input id="rsName" type="text" maxlength="32" placeholder="${hi ? 'जो नाम साइन अप में डाला था' : 'Exact name used during Sign Up'}" />
          </div>
          <div class="login-two-col">
            <div class="login-name-wrap">
              <label for="rsPin">${hi ? 'नया पिन' : 'New PIN'}</label>
              <div class="pin-input-wrap">
                <input id="rsPin" type="${showPin ? 'text' : 'password'}" autocomplete="new-password" maxlength="24" placeholder="${hi ? '4–24 अक्षर' : '4–24 chars'}" />
                <button type="button" class="pin-eye-btn" id="togglePinBtn" aria-label="Show or hide PIN">${showPin ? '🙈' : '👁'}</button>
              </div>
            </div>
            <div class="login-name-wrap">
              <label for="rsPin2">${hi ? 'दोबारा डालें' : 'Confirm'}</label>
              <input id="rsPin2" type="${showPin ? 'text' : 'password'}" autocomplete="new-password" maxlength="24" placeholder="${hi ? 'वही पिन' : 'Same PIN'}" />
            </div>
          </div>
          <button class="login-btn guest" id="btnResetPinSubmit" type="button">
            <span>🔑</span><span>${hi ? 'नया पिन सेव करें' : 'Save New PIN'}</span>
          </button>
          <button type="button" class="login-link-btn" id="btnBackToLogin">← ${hi ? 'वापस लॉगिन पर जाएँ' : 'Back to Login'}</button>`;
      } else if (authTab === 'signup') {
        formHtml = `
          <div class="login-name-wrap">
            <label for="suName">${hi ? 'पूरा नाम' : 'Full Name'}</label>
            <input id="suName" type="text" maxlength="32" autocomplete="name" placeholder="${hi ? 'जैसे: राहुल कुमार' : 'e.g. Rahul Kumar'}" value="" />
          </div>
          <div class="login-name-wrap">
            <label for="suContact">${hi ? 'मोबाइल नंबर (10 अंक) या ईमेल' : 'Mobile Number (10 digits) or Email'}</label>
            <input id="suContact" type="text" inputmode="email" autocomplete="username" maxlength="80" placeholder="${hi ? '9876543210 या email@example.com' : '9876543210 or you@example.com'}" />
          </div>
          <div class="login-two-col">
            <div class="login-name-wrap">
              <label for="suPin">${hi ? 'पिन / पासवर्ड' : 'PIN / Password'}</label>
              <div class="pin-input-wrap">
                <input id="suPin" type="${showPin ? 'text' : 'password'}" autocomplete="new-password" maxlength="24" placeholder="${hi ? 'कम से कम 4' : 'Min 4 chars'}" />
                <button type="button" class="pin-eye-btn" id="togglePinBtn" aria-label="Show or hide PIN">${showPin ? '🙈' : '👁'}</button>
              </div>
            </div>
            <div class="login-name-wrap">
              <label for="suPin2">${hi ? 'दोबारा डालें' : 'Confirm'}</label>
              <input id="suPin2" type="${showPin ? 'text' : 'password'}" autocomplete="new-password" maxlength="24" placeholder="${hi ? 'वही पिन' : 'Same PIN'}" />
            </div>
          </div>
          <div class="login-row-pick">
            <label for="loginClassSel">${hi ? 'कक्षा चुनें' : 'Select Class'}</label>
            <select id="loginClassSel" class="login-select">${clsOptions}</select>
          </div>
          <div class="login-ava-row" role="group" aria-label="Avatar">
            ${AVATARS.slice(0, 7).map((av) => `<button type="button" class="ava-btn ${pickedAva === av ? 'active' : ''}" data-login-ava="${esc(av)}">${esc(av)}</button>`).join('')}
          </div>
          <button class="login-btn guest" id="btnAccountSignup" type="button">
            <span>✨</span><span>${hi ? 'नया खाता बनाएँ और शुरू करें' : 'Create Account & Start'}</span>
          </button>`;
      } else {
        const isAccSession = profile.loggedIn && profile.provider === 'account';
        formHtml = `
          <div class="login-name-wrap">
            <label for="loginGuestName">${hi ? 'आपका नाम (प्रोफ़ाइल, लीडरबोर्ड व PDF के लिए)' : 'Your Name (for Profile, Leaderboard & PDF)'}</label>
            <input id="loginGuestName" type="text" maxlength="32" autocomplete="name" placeholder="${hi ? 'जैसे: राहुल कुमार' : 'e.g. Rahul Kumar'}" value="${esc(profile.name)}" />
          </div>
          <div class="login-row-pick">
            <label for="loginClassSel">${hi ? 'कक्षा चुनें' : 'Select Class'}</label>
            <select id="loginClassSel" class="login-select">${clsOptions}</select>
          </div>
          <div class="login-ava-row" role="group" aria-label="Avatar">
            ${AVATARS.slice(0, 7).map((av) => `<button type="button" class="ava-btn ${pickedAva === av ? 'active' : ''}" data-login-ava="${esc(av)}">${esc(av)}</button>`).join('')}
          </div>
          <button class="login-btn guest" id="btnGuestLogin" type="button">
            <span>${isAccSession ? '💾' : '👤'}</span><span>${profile.loggedIn ? (hi ? 'प्रोफ़ाइल अपडेट करके जारी रखें' : 'Update & Continue') : (hi ? 'Guest लॉगिन — तुरंत शुरू करें' : 'Continue as Guest — Start Free')}</span>
          </button>`;
      }

      const thirdTabLbl = (profile.loggedIn && profile.provider === 'account') ? (hi ? 'प्रोफ़ाइल' : 'Profile') : 'Guest';

      backdrop.innerHTML = `
        <div class="login-card" role="dialog" aria-modal="true" aria-labelledby="loginTitleHeading">
          <button class="login-close" id="loginCloseBtn" type="button" aria-label="Close">✕</button>
          <div class="login-logo">🔥</div>
          <h2 class="login-title" id="loginTitleHeading">${hi ? 'VidyaStreak अकाउंट' : 'VidyaStreak Account'}</h2>
          <p class="login-sub">${hi ? 'बिहार बोर्ड 10वीं व 12वीं PYQ • स्मार्ट रिवीज़न • 2027 बोर्ड' : 'Bihar Board 10th & 12th PYQ • Smart Revision • 2027 Board'}</p>

          <div class="login-tabs" role="tablist">
            <button type="button" class="${authTab === 'login' || authTab === 'reset' ? 'active' : ''}" data-auth-tab="login">${hi ? 'लॉगिन' : 'Login'}</button>
            <button type="button" class="${authTab === 'signup' ? 'active' : ''}" data-auth-tab="signup">${hi ? 'साइन अप' : 'Sign Up'}</button>
            <button type="button" class="${authTab === 'guest' ? 'active' : ''}" data-auth-tab="guest">${thirdTabLbl}</button>
          </div>

          <div class="login-form-area">${formHtml}</div>

          ${statusMsg ? `<div id="loginStatusMsg" class="login-status ${statusKind}">${esc(statusMsg)}</div>` : `<div id="loginStatusMsg" class="login-status">${hi ? 'सभी खाते इसी फ़ोन में सुरक्षित (PIN हैश सहित) ऑफ़लाइन सेव होते हैं।' : 'Accounts are stored safely offline on this device (salted hashed PIN).'}</div>`}

          ${fbReady ? `
            <div class="login-divider"><span>${hi ? 'या सोशल अकाउंट से' : 'OR SIGN IN WITH'}</span></div>
            <div class="login-social-row">
              <button class="login-btn google" id="btnGoogleLogin" type="button">
                <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"/></svg>
                <span>Google</span>
              </button>
              <button class="login-btn facebook" id="btnFacebookLogin" type="button">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/></svg>
                <span>Facebook</span>
              </button>
            </div>` : ''}

          ${profile.loggedIn
            ? `<button class="login-skip-btn logout" id="btnLogoutModal" type="button">🚪 ${hi ? 'लॉग आउट करें (Switch Account)' : 'Logout / Switch Account'}</button>`
            : `<button class="login-skip-btn" id="btnSkipLogin" type="button">${hi ? 'अभी छोड़ें (Skip for now)' : 'Skip for now'}</button>`}
        </div>
      `;

      // Bind common controls
      document.getElementById('loginCloseBtn').onclick = () => { skipLoginThisSession = true; close(); };
      const skipBtn = document.getElementById('btnSkipLogin');
      if (skipBtn) skipBtn.onclick = () => { skipLoginThisSession = true; close(); };
      backdrop.onclick = (e) => { if (e.target === backdrop) { skipLoginThisSession = true; close(); } };

      backdrop.querySelectorAll('[data-auth-tab]').forEach((btn) => {
        btn.onclick = () => {
          authTab = btn.dataset.authTab;
          statusMsg = ''; statusKind = ''; confirmDelContact = '';
          render();
        };
      });

      const goResetBtn = document.getElementById('btnGoResetPin');
      if (goResetBtn) goResetBtn.onclick = () => { authTab = 'reset'; statusMsg = ''; statusKind = ''; render(); };
      const backLoginBtn = document.getElementById('btnBackToLogin');
      if (backLoginBtn) backLoginBtn.onclick = () => { authTab = 'login'; statusMsg = ''; statusKind = ''; render(); };

      const eyeBtn = document.getElementById('togglePinBtn');
      if (eyeBtn) {
        eyeBtn.onclick = () => {
          const prevC = (document.getElementById('loginContact') || document.getElementById('suContact') || document.getElementById('rsContact') || {}).value || '';
          const prevN = (document.getElementById('suName') || document.getElementById('rsName') || {}).value || '';
          const prevP = (document.getElementById('loginPin') || document.getElementById('suPin') || document.getElementById('rsPin') || {}).value || '';
          const prevP2 = (document.getElementById('suPin2') || document.getElementById('rsPin2') || {}).value || '';
          showPin = !showPin;
          render();
          const cEl = document.getElementById('loginContact') || document.getElementById('suContact') || document.getElementById('rsContact');
          const nEl = document.getElementById('suName') || document.getElementById('rsName');
          const pEl = document.getElementById('loginPin') || document.getElementById('suPin') || document.getElementById('rsPin');
          const p2El = document.getElementById('suPin2') || document.getElementById('rsPin2');
          if (cEl) cEl.value = prevC;
          if (nEl) nEl.value = prevN;
          if (pEl) pEl.value = prevP;
          if (p2El) p2El.value = prevP2;
        };
      }

      backdrop.querySelectorAll('[data-fill-acc]').forEach((btn) => {
        btn.onclick = () => {
          confirmDelContact = '';
          const el = document.getElementById('loginContact');
          if (el) el.value = btn.dataset.fillAcc;
          const pinEl = document.getElementById('loginPin');
          if (pinEl) pinEl.focus();
        };
      });

      backdrop.querySelectorAll('[data-del-acc]').forEach((btn) => {
        btn.onclick = () => {
          const nc = normContact(btn.dataset.delAcc);
          if (confirmDelContact !== nc) {
            confirmDelContact = nc;
            render();
            return;
          }
          state.accounts = state.accounts.filter((a) => normContact(a.contact) !== nc);
          if (normContact(profile.email) === nc && !profile.loggedIn) profile.email = '';
          confirmDelContact = '';
          saveState();
          showToast(hi ? 'सेव किया गया अकाउंट हटाया गया' : 'Saved account removed');
          if (state.accounts.length === 0) authTab = 'signup';
          render();
        };
      });

      const clsSel = document.getElementById('loginClassSel');
      if (clsSel) clsSel.onchange = () => { pickedCls = Number(clsSel.value) || pickedCls; };

      backdrop.querySelectorAll('[data-login-ava]').forEach((btn) => {
        btn.onclick = () => {
          const av = btn.dataset.loginAva;
          if (AVATARS.includes(av)) {
            pickedAva = av;
            backdrop.querySelectorAll('[data-login-ava]').forEach((b) => b.classList.toggle('active', b === btn));
          }
        };
      });

      const setErr = (msg) => {
        statusMsg = msg; statusKind = 'err';
        try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(18); } catch (e) {}
        const el = document.getElementById('loginStatusMsg');
        if (el) {
          el.className = 'login-status err';
          void el.offsetWidth;
          el.className = 'login-status err shake';
          el.textContent = msg;
        }
      };

      const logoutBtn = document.getElementById('btnLogoutModal');
      if (logoutBtn) {
        logoutBtn.onclick = () => {
          profile.loggedIn = false;
          profile.loginPromptShown = false;
          profile.provider = 'guest';
          profile.email = '';
          saveState();
          applyThemeAndLang();
          renderActiveTab();
          showToast(hi ? 'लॉग आउट हो गया!' : 'Logged out!');
          authTab = state.accounts.length > 0 ? 'login' : 'signup';
          statusMsg = hi ? 'लॉग आउट सफल — फिर से लॉगिन करें या नया खाता बनाएँ।' : 'Logged out — sign in again or create a new account.';
          statusKind = 'ok';
          render();
        };
      }

      // Sign In handler
      const btnLogin = document.getElementById('btnAccountLogin');
      if (btnLogin) {
        const doLogin = async () => {
          if (authBusy) return;
          const cRaw = (document.getElementById('loginContact') || {}).value || '';
          const pinRaw = ((document.getElementById('loginPin') || {}).value || '').trim();
          const contact = normContact(cRaw);
          if (!isValidContact(contact)) {
            setErr(hi ? 'कृपया सही 10 अंकों का मोबाइल नंबर या ईमेल डालें।' : 'Please enter a valid 10-digit mobile number or email.');
            return;
          }
          if (!isValidPin(pinRaw)) {
            setErr(hi ? 'पिन/पासवर्ड 4–24 अक्षर/अंक का होना चाहिए (बिना स्पेस)।' : 'PIN/password must be 4–24 non-space characters.');
            return;
          }
          const acc = state.accounts.find((a) => normContact(a.contact) === contact);
          if (!acc) {
            setErr(hi ? 'यह खाता नहीं मिला! "साइन अप" टैब से नया खाता बनाएँ।' : 'Account not found! Tap the "Sign Up" tab to create one.');
            return;
          }
          authBusy = true;
          btnLogin.disabled = true;
          try {
            const h = await hashPin(pinRaw, acc.salt);
            if (h !== acc.hash) {
              setErr(hi ? 'गलत पिन/पासवर्ड! कृपया दोबारा कोशिश करें।' : 'Incorrect PIN/password. Please try again.');
              return;
            }
            profile.name = acc.name;
            profile.email = acc.contact;
            profile.avatar = AVATARS.includes(acc.avatar) ? acc.avatar : '🎓';
            profile.provider = 'account';
            profile.loggedIn = true;
            profile.loginPromptShown = true;
            if (acc.cls >= 1 && acc.cls <= 12) state.selectedClass = acc.cls;
            skipLoginThisSession = false;
            saveState();
            applyThemeAndLang();
            renderActiveTab();
            showToast(hi ? `स्वागत है, ${profile.name}!` : `Welcome back, ${profile.name}!`);
            close();
          } finally {
            authBusy = false;
            if (btnLogin) btnLogin.disabled = false;
          }
        };
        btnLogin.onclick = doLogin;
        const cIn = document.getElementById('loginContact');
        const pIn = document.getElementById('loginPin');
        if (cIn) cIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (pIn) pIn.focus(); } });
        if (pIn) pIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') doLogin(); });
      }

      // Reset PIN handler (offline verification via contact + saved full name)
      const btnReset = document.getElementById('btnResetPinSubmit');
      if (btnReset) {
        const doReset = async () => {
          if (authBusy) return;
          const contact = normContact((document.getElementById('rsContact') || {}).value || '');
          const nameIn = ((document.getElementById('rsName') || {}).value || '').trim().toLowerCase().replace(/\s+/g, ' ');
          const pin1 = ((document.getElementById('rsPin') || {}).value || '').trim();
          const pin2 = ((document.getElementById('rsPin2') || {}).value || '').trim();
          if (!isValidContact(contact)) {
            setErr(hi ? 'सही रजिस्टर्ड मोबाइल नंबर या ईमेल डालें।' : 'Enter a valid registered mobile or email.');
            return;
          }
          const acc = state.accounts.find((a) => normContact(a.contact) === contact);
          if (!acc) {
            setErr(hi ? 'यह खाता इस फ़ोन में नहीं मिला।' : 'Account not found on this device.');
            return;
          }
          const accNameNorm = String(acc.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
          if (!nameIn || nameIn !== accNameNorm) {
            setErr(hi ? 'नाम खाते से मेल नहीं खा रहा है।' : 'Full name does not match this account.');
            return;
          }
          if (!isValidPin(pin1)) {
            setErr(hi ? 'नया पिन 4–24 अक्षर/अंक (बिना स्पेस) का रखें।' : 'New PIN must be 4–24 non-space characters.');
            return;
          }
          if (pin1 !== pin2) {
            setErr(hi ? 'दोनों पिन एक जैसे नहीं हैं!' : 'PINs do not match!');
            return;
          }
          authBusy = true;
          btnReset.disabled = true;
          try {
            acc.salt = makeSalt();
            acc.hash = await hashPin(pin1, acc.salt);
            saveState();
            profile.email = acc.contact;
            authTab = 'login';
            statusMsg = hi ? '✓ नया पिन सेव हो गया! अब लॉगिन करें।' : '✓ New PIN saved! Please sign in now.';
            statusKind = 'ok';
            showToast(hi ? 'पिन रीसेट हो गया!' : 'PIN reset successfully!');
            render();
          } finally {
            authBusy = false;
            if (btnReset) btnReset.disabled = false;
          }
        };
        btnReset.onclick = doReset;
        const r2 = document.getElementById('rsPin2');
        if (r2) r2.addEventListener('keydown', (e) => { if (e.key === 'Enter') doReset(); });
      }

      // Sign Up handler
      const btnSignup = document.getElementById('btnAccountSignup');
      if (btnSignup) {
        const doSignup = async () => {
          if (authBusy) return;
          const nameVal = ((document.getElementById('suName') || {}).value || '').trim().slice(0, 32);
          const contact = normContact((document.getElementById('suContact') || {}).value || '');
          const pin1 = ((document.getElementById('suPin') || {}).value || '').trim();
          const pin2 = ((document.getElementById('suPin2') || {}).value || '').trim();
          if (nameVal.length < 2) {
            setErr(hi ? 'कृपया अपना सही नाम (कम से कम 2 अक्षर) लिखें।' : 'Please enter your name (at least 2 characters).');
            return;
          }
          if (!isValidContact(contact)) {
            setErr(hi ? 'सही 10 अंकों का मोबाइल नंबर या ईमेल पता डालें।' : 'Please enter a valid 10-digit mobile number or email.');
            return;
          }
          if (!isValidPin(pin1)) {
            setErr(hi ? 'पिन/पासवर्ड 4–24 अक्षर/अंक (बिना स्पेस) का रखें।' : 'PIN/password must be 4–24 non-space characters.');
            return;
          }
          if (pin1 !== pin2) {
            setErr(hi ? 'दोनों पिन/पासवर्ड एक जैसे नहीं हैं!' : 'PINs / passwords do not match!');
            return;
          }
          if (state.accounts.some((a) => normContact(a.contact) === contact)) {
            setErr(hi ? 'यह मोबाइल/ईमेल पहले से रजिस्टर्ड है! "लॉगिन" टैब से साइन इन करें।' : 'This mobile/email is already registered! Switch to the "Login" tab.');
            return;
          }
          authBusy = true;
          btnSignup.disabled = true;
          try {
            const salt = makeSalt();
            const hash = await hashPin(pin1, salt);
            const newAcc = { name: nameVal, contact, salt, hash, avatar: pickedAva, cls: pickedCls, createdAt: Date.now() };
            state.accounts.unshift(newAcc);
            if (state.accounts.length > 10) state.accounts = state.accounts.slice(0, 10);

            profile.name = nameVal;
            profile.email = contact;
            profile.avatar = pickedAva;
            profile.provider = 'account';
            profile.loggedIn = true;
            profile.loginPromptShown = true;
            state.selectedClass = pickedCls;
            skipLoginThisSession = false;
            saveState();
            applyThemeAndLang();
            renderActiveTab();
            showToast(hi ? `खाता बन गया! स्वागत है, ${nameVal}!` : `Account created! Welcome, ${nameVal}!`);
            close();
          } finally {
            authBusy = false;
            if (btnSignup) btnSignup.disabled = false;
          }
        };
        btnSignup.onclick = doSignup;
        const nIn = document.getElementById('suName');
        const cIn = document.getElementById('suContact');
        const p1In = document.getElementById('suPin');
        const p2In = document.getElementById('suPin2');
        if (nIn) nIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (cIn) cIn.focus(); } });
        if (cIn) cIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (p1In) p1In.focus(); } });
        if (p1In) p1In.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (p2In) p2In.focus(); } });
        if (p2In) p2In.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSignup(); });
      }

      // Guest / Update Profile handler
      const btnGuest = document.getElementById('btnGuestLogin');
      if (btnGuest) {
        const doGuest = () => {
          const val = ((document.getElementById('loginGuestName') || {}).value || '').trim().slice(0, 32);
          if (val) profile.name = val;
          else if (!profile.name) profile.name = hi ? 'छात्र' : 'Student';
          if (pickedCls >= 1 && pickedCls <= 12) state.selectedClass = pickedCls;
          profile.avatar = pickedAva;
          if (profile.provider !== 'account') profile.provider = 'guest';
          else syncActiveAccountRecord(state);
          profile.loggedIn = true;
          profile.loginPromptShown = true;
          skipLoginThisSession = false;
          saveState();
          applyThemeAndLang();
          renderActiveTab();
          showToast(hi ? `स्वागत है, ${profile.name}!` : `Welcome, ${profile.name}!`);
          close();
        };
        btnGuest.onclick = doGuest;
        const nameEl = document.getElementById('loginGuestName');
        if (nameEl) nameEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') doGuest(); });
      }

      // Social Auth (only shown when Firebase Auth is live)
      const handleSocial = async (providerName) => {
        try {
          const provider = providerName === 'google'
            ? new root.firebase.auth.GoogleAuthProvider()
            : new root.firebase.auth.FacebookAuthProvider();
          const res = await root.firebase.auth().signInWithPopup(provider);
          const u = res.user;
          profile.name = String(u.displayName || profile.name || 'Student').slice(0, 32);
          profile.email = String(u.email || '').slice(0, 80);
          profile.avatar = pickedAva;
          profile.provider = providerName;
          profile.loggedIn = true;
          profile.loginPromptShown = true;
          skipLoginThisSession = false;
          saveState();
          applyThemeAndLang();
          renderActiveTab();
          showToast(hi ? `लॉगिन सफल: ${profile.name}` : `Signed in as ${profile.name}`);
          close();
        } catch (err) {
          setErr(err && err.message ? err.message : 'Sign-in cancelled.');
        }
      };
      const gb = document.getElementById('btnGoogleLogin');
      const fb = document.getElementById('btnFacebookLogin');
      if (gb) gb.onclick = () => handleSocial('google');
      if (fb) fb.onclick = () => handleSocial('facebook');
    };

    backdrop.classList.add('open');
    render();
  }

  // ================= OFFICIAL-STYLE BSEB OMR SIMULATOR =================
  function stopOmrTimer() {
    if (omrTimer) {
      clearInterval(omrTimer);
      omrTimer = null;
    }
  }

  function getOmrPool(state) {
    return getObjBank(state).filter((q) => {
      if (omrCfg.guessOnly && !q.guess2027) return false;
      if (omrCfg.cls !== 'all' && String(q.examClass) !== String(omrCfg.cls)) return false;
      if (omrCfg.sub !== 'all' && q.subject !== omrCfg.sub) return false;
      return true;
    });
  }

  function getBsebDivision(pct, hi) {
    if (pct >= 75) return { label: hi ? 'प्रथम श्रेणी (Distinction ⭐)' : '1st Division • Distinction ⭐', cls: 'dist' };
    if (pct >= 60) return { label: hi ? 'प्रथम श्रेणी (1st Division)' : '1st Division (60%+)', cls: 'div1' };
    if (pct >= 45) return { label: hi ? 'द्वितीय श्रेणी (2nd Division)' : '2nd Division (45–59%)', cls: 'div2' };
    if (pct >= 30) return { label: hi ? 'तृतीय श्रेणी (3rd Division)' : '3rd Division (30–44%)', cls: 'div3' };
    return { label: hi ? 'और अभ्यास करें (<30%)' : 'Needs Practice (<30%)', cls: 'fail' };
  }

  function startOmrExam(ctx) {
    const { state, showToast, playTone } = ctx;
    const hi = state.lang === 'hi';
    const rawPool = getOmrPool(state);
    if (!rawPool.length) {
      showToast(hi ? 'इस चयन के लिए कोई प्रश्न उपलब्ध नहीं है।' : 'No questions available for this selection.');
      return;
    }
    const take = Math.min(omrCfg.totalQs === 'max' ? rawPool.length : Number(omrCfg.totalQs), rawPool.length);
    const questions = root.VIDYA_SMART_Q
      ? root.VIDYA_SMART_Q.pickQuestions(rawPool, take, state, { clsFilter: omrCfg.cls, subFilter: omrCfg.sub, autoFill: !omrCfg.guessOnly })
      : shuffle(rawPool).slice(0, take);
    const required = omrCfg.choice50 && questions.length >= 2 ? Math.ceil(questions.length / 2) : questions.length;
    const durationSec = Math.max(60, Number(omrCfg.durationMin || 20) * 60);

    omrLastCtx = ctx;
    omrSession = {
      cls: omrCfg.cls,
      sub: omrCfg.sub,
      guessOnly: omrCfg.guessOnly,
      choice50: omrCfg.choice50 && questions.length >= 2,
      questions,
      required,
      answers: new Array(questions.length).fill(null),
      timeLeft: durationSec,
      elapsed: 0,
      submitted: false,
      result: null
    };
    omrView = 'paper';
    playTone('click');
    stopOmrTimer();
    omrTimer = setInterval(() => {
      if (!omrSession || omrSession.submitted) return;
      omrSession.elapsed++;
      omrSession.timeLeft--;
      const timerEl = document.getElementById('omrTimerBadge');
      if (timerEl) {
        timerEl.textContent = `⏱ ${fmtSec(omrSession.timeLeft)}`;
        timerEl.classList.toggle('urgent', omrSession.timeLeft <= 120);
      }
      if (omrSession.timeLeft <= 0) {
        omrSession.timeLeft = 0;
        submitOmrExam(omrLastCtx || ctx);
      }
    }, 1000);
    renderBsebHub(ctx);
  }

  function submitOmrExam(ctx) {
    if (!omrSession || omrSession.submitted) return;
    stopOmrTimer();
    omrSession.submitted = true;

    const { state, playTone, applyThemeAndLang } = ctx;
    const qs = omrSession.questions;
    const ans = omrSession.answers;
    const req = omrSession.required;

    // Evaluate strictly up to first `required` answered bubbles (official BSEB rule!)
    let attemptedCount = 0;
    let correct = 0;
    let wrong = 0;
    const evaluatedFlags = new Array(qs.length).fill('unattempted'); // 'correct' | 'wrong' | 'ignored' | 'unattempted'
    const bySub = {};

    for (let i = 0; i < qs.length; i++) {
      const q = qs[i];
      if (ans[i] === null) continue;
      if (attemptedCount >= req) {
        evaluatedFlags[i] = 'ignored';
        continue;
      }
      attemptedCount++;
      if (!bySub[q.subject]) bySub[q.subject] = { total: 0, correct: 0 };
      bySub[q.subject].total++;
      if (ans[i] === q.ans) {
        correct++;
        bySub[q.subject].correct++;
        evaluatedFlags[i] = 'correct';
      } else {
        wrong++;
        evaluatedFlags[i] = 'wrong';
      }
    }

    const unattempted = Math.max(0, req - attemptedCount);
    const pct = req > 0 ? Math.round((correct / req) * 100) : 0;
    const xpEarned = correct * 12 + (pct >= 75 && req >= 5 ? 35 : 0);

    omrSession.result = {
      correct,
      wrong,
      attempted: attemptedCount,
      unattempted,
      required: req,
      totalPrinted: qs.length,
      pct,
      xpEarned,
      bySub,
      evaluatedFlags
    };

    if (typeof ctx.recordExternalResult === 'function') {
      const clsNum = omrSession.cls === '10' ? 10 : omrSession.cls === '12' ? 12 : state.selectedClass;
      ctx.recordExternalResult({
        title: {
          en: `BSEB OMR Mock (${omrSession.cls === 'all' ? '10th+12th' : omrSession.cls + 'th'})`,
          hi: `बिहार बोर्ड OMR मॉक (${omrSession.cls === 'all' ? '10वीं+12वीं' : omrSession.cls + 'वीं'})`
        },
        cls: clsNum,
        correct,
        total: req,
        xpEarned,
        bySub,
        wrongIds: qs.filter((q, i) => evaluatedFlags[i] === 'wrong').map((q) => q.id),
        correctIds: qs.filter((q, i) => evaluatedFlags[i] === 'correct').map((q) => q.id),
        questionsMap: qs.reduce((acc, q, i) => {
          if (evaluatedFlags[i] === 'wrong') acc[q.id] = q;
          return acc;
        }, {})
      });
    } else {
      state.xp += xpEarned;
    }

    applyThemeAndLang();
    playTone('finish');
    renderBsebHub(ctx);
    if (root.VIDYA_ADS) root.VIDYA_ADS.maybeShowAfterQuiz('omr');
  }

  function renderOmrSectionHtml(state) {
    const hi = state.lang === 'hi';
    const profile = ensureProfile(state);
    const letters = ['A', 'B', 'C', 'D'];

    // --- Setup Screen ---
    if (!omrSession) {
      const poolLen = getOmrPool(state).length;
      const printed = Math.min(omrCfg.totalQs === 'max' ? poolLen : Number(omrCfg.totalQs), poolLen);
      const required = omrCfg.choice50 && printed >= 2 ? Math.ceil(printed / 2) : printed;
      const subOpts = [
        ['all', hi ? 'सभी विषय (Full Paper)' : 'All Subjects (Full)'],
        ['math', hi ? 'गणित' : 'Math'],
        ['physics', hi ? 'भौतिकी' : 'Physics'],
        ['chemistry', hi ? 'रसायन' : 'Chemistry'],
        ['biology', hi ? 'जीव वि.' : 'Biology'],
        ['gk', hi ? 'सामाजिक वि./GK' : 'Social/GK'],
        ['hindi', hi ? 'हिंदी' : 'Hindi'],
        ['english', hi ? 'अंग्रेज़ी' : 'English'],
        ['sanskrit', hi ? 'संस्कृत (10वीं)' : 'Sanskrit (10th)']
      ];

      return `
        <div class="omr-card">
          <div class="omr-banner">
            <div class="omr-banner-tag">${hi ? 'बिहार विद्यालय परीक्षा समिति • OMR पैटर्न' : 'BIHAR BOARD (BSEB) • OMR EXAM SIMULATOR'}</div>
            <h3>🔘 ${hi ? 'असली OMR शीट मॉडल टेस्ट' : 'Official-Style OMR Sheet Simulator'}</h3>
            <p>${hi ? '50% विकल्प नियम (जैसे 100 में से कोई 50 प्रश्न), लाइव टाइमर, बबल शीट और डिवीज़न स्कोरकार्ड!' : 'Authentic 50% choice rule, live exam timer, interactive A/B/C/D bubble sheet & BSEB division scorecard!'}</p>
          </div>

          <div class="pdf-lbl">${hi ? 'कक्षा चुनें (1–12)' : 'Exam Class (1–12)'}</div>
          <div class="bseb-row bseb-scroll">
            ${[['all', hi ? 'सभी 1–12' : 'All 1–12'], ['10', hi ? '10वीं मैट्रिक' : '10th Matric'], ['12', hi ? '12वीं इंटर' : '12th Inter'], ...Array.from({ length: 12 }, (_, i) => String(i + 1)).filter((c) => c !== '10' && c !== '12').map((c) => [c, hi ? `कक्षा ${c}` : `Class ${c}`])].map(([v, l]) => `<button class="bseb-pill ${omrCfg.cls === v ? 'active' : ''}" data-omr-cls="${v}" style="flex:0 0 auto;padding:7px 12px;">${l}</button>`).join('')}
          </div>

          <div class="pdf-lbl">${hi ? 'विषय चुनें' : 'Subject'}</div>
          <div class="bseb-row bseb-scroll">
            ${subOpts.map(([v, l]) => `<button class="bseb-chip ${omrCfg.sub === v ? 'active' : ''}" data-omr-sub="${v}">${l}</button>`).join('')}
          </div>

          <div class="pdf-lbl">${hi ? 'पेपर में कुल प्रश्न (N)' : 'Total Questions Printed (N)'}</div>
          <div class="bseb-row">
            ${[10, 20, 40, 50, 'max'].map((n) => `<button class="bseb-chip ${omrCfg.totalQs === n ? 'active' : ''}" data-omr-n="${n}">${n === 'max' ? (hi ? `सभी (${poolLen})` : `Max (${poolLen})`) : n + ' Qs'}</button>`).join('')}
          </div>

          <div class="pdf-lbl">${hi ? 'समय सीमा' : 'Exam Timer'}</div>
          <div class="bseb-row">
            ${[10, 20, 30, 45, 60].map((m) => `<button class="bseb-chip ${omrCfg.durationMin === m ? 'active' : ''}" data-omr-min="${m}">${m} min</button>`).join('')}
          </div>

          <div class="setting-row" style="padding:8px 0;">
            <div>
              <strong style="font-size:13px;">${hi ? 'आधिकारिक 50% विकल्प नियम' : 'Official 50% Choice Rule'}</strong>
              <div style="font-size:11.5px;color:var(--text-3);">${hi ? 'कुल N में से केवल N/2 प्रश्न हल करने होते हैं' : 'Attempt any half (K = N/2) questions — extra bubbles blocked'}</div>
            </div>
            <button class="switch ${omrCfg.choice50 ? 'on' : ''}" id="omrChoiceSwitch" aria-label="50% choice rule"></button>
          </div>

          <div class="setting-row" style="border-bottom:none;padding:8px 0 12px;">
            <div>
              <strong style="font-size:13px;">${hi ? 'केवल 2027 संभावित (Guess) प्रश्न' : '2027 Guess Questions Only'}</strong>
              <div style="font-size:11.5px;color:var(--text-3);">${hi ? 'हाई-यील्ड संभावित मॉडल सेट के लिए' : 'Focus strictly on expected 2027 board picks'}</div>
            </div>
            <button class="switch ${omrCfg.guessOnly ? 'on' : ''}" id="omrGuessSwitch" aria-label="2027 Guess only"></button>
          </div>

          <div class="pdf-preview-stat">
            <span>📋 ${printed} ${hi ? 'प्रश्न' : 'Printed'} → ${hi ? `कोई ${required} हल करें` : `Answer any ${required}`}</span>
            <b>⏱ ${omrCfg.durationMin}m</b>
          </div>

          <button class="bseb-start-btn" id="startOmrBtn" ${poolLen === 0 ? 'disabled style="opacity:0.5"' : ''}>
            🚀 ${hi ? 'OMR परीक्षा शुरू करें' : 'Start OMR Mock Exam'}
          </button>
        </div>
      `;
    }

    // --- Scorecard View (after Submit) ---
    if (omrSession.submitted && omrSession.result) {
      const r = omrSession.result;
      const div = getBsebDivision(r.pct, hi);
      const stu = esc(profile.name || (hi ? 'छात्र' : 'Student'));
      const clsTxt = omrSession.cls === 'all' ? '10th & 12th' : `Class ${omrSession.cls}th`;

      return `
        <div class="omr-card">
          <div class="omr-score-head ${div.cls}">
            <div class="omr-score-tag">${hi ? 'BSEB OMR परीक्षा परिणाम • 2027 मॉडल' : 'BSEB OMR SCORECARD • 2027 MOCK'}</div>
            <div class="omr-big-pct tabular">${r.pct}%</div>
            <div class="omr-div-badge">${esc(div.label)}</div>
            <div class="omr-score-sub">${stu} • ${clsTxt} • +${r.xpEarned} XP</div>
          </div>

          <div class="omr-kpi-grid">
            <div class="omr-kpi good"><strong>${r.correct}/${r.required}</strong><span>${hi ? 'सही / कुल' : 'Marks'}</span></div>
            <div class="omr-kpi bad"><strong>${r.wrong}</strong><span>${hi ? 'गलत' : 'Wrong'}</span></div>
            <div class="omr-kpi"><strong>${r.unattempted}</strong><span>${hi ? 'छूटे' : 'Left'}</span></div>
            <div class="omr-kpi"><strong>${fmtSec(omrSession.elapsed)}</strong><span>${hi ? 'समय' : 'Time'}</span></div>
          </div>

          ${Object.keys(r.bySub).length > 1 ? `
            <div class="omr-sub-break">
              <div class="pdf-lbl">${hi ? 'विषय-वार प्रदर्शन' : 'Subject-wise Accuracy'}</div>
              ${Object.entries(r.bySub).map(([sid, b]) => {
                const sm = SUB_META[sid] || { color: '#4F46E5', en: sid, hi: sid };
                const p = b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
                return `<div class="mastery-row">
                  <div class="mastery-body">
                    <div class="mastery-top"><span>${esc(hi ? sm.hi : sm.en)}</span><span class="tabular">${b.correct}/${b.total} (${p}%)</span></div>
                    <div class="sub-bar"><i style="width:${p}%;background:${sm.color}"></i></div>
                  </div>
                </div>`;
              }).join('')}
            </div>
          ` : ''}

          <div class="flex-row" style="gap:8px;margin:12px 0;">
            <button class="btn btn-primary btn-sm" style="flex:1;" id="omrPrintScoreBtn">🖨️ ${hi ? 'स्कोरकार्ड PDF' : 'Print Scorecard'}</button>
            <button class="btn btn-secondary btn-sm" style="flex:1;" id="omrNewBtn">↺ ${hi ? 'नया OMR टेस्ट' : 'New OMR Test'}</button>
          </div>

          <div class="pdf-lbl">${hi ? 'उत्तर कुंजी व समीक्षा (OMR Answer Key)' : 'OMR Answer Key & Review'}</div>
          <div class="omr-review-list">
            ${omrSession.questions.map((q, i) => {
              const flag = r.evaluatedFlags[i];
              const ua = omrSession.answers[i];
              const opts = q.opts[state.lang] || q.opts.en;
              return `
                <div class="omr-rev-item ${flag}">
                  <div class="omr-rev-top">
                    <b>Q${i + 1}.</b>
                    <span class="omr-flag ${flag}">${flag === 'correct' ? '✓ +1' : flag === 'wrong' ? '✕ 0' : flag === 'ignored' ? 'Ignored' : 'Skipped'}</span>
                  </div>
                  <div class="omr-rev-q">${esc(q.q[state.lang])}</div>
                  <div class="omr-rev-ans">
                    ${ua !== null ? `<span>${hi ? 'आपका' : 'You'}: <b>(${letters[ua]})</b></span>` : `<span>${hi ? 'छोड़ा गया' : 'Not bubbled'}</span>`}
                    <span>${hi ? 'सही' : 'Ans'}: <b style="color:var(--success)">(${letters[q.ans]}) ${esc(opts[q.ans])}</b></span>
                  </div>
                  <div class="omr-rev-exp">${esc(q.exp[state.lang])}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    // --- Active Exam Screen ---
    const filled = omrSession.answers.filter((a) => a !== null).length;
    const req = omrSession.required;
    const pctFilled = Math.min(100, Math.round((filled / req) * 100));

    const headerBar = `
      <div class="omr-active-bar">
        <div class="omr-bar-top">
          <div>
            <div class="omr-bar-title">📋 BSEB OMR • ${omrSession.cls === 'all' ? '10th/12th' : omrSession.cls + 'th'}</div>
            <div class="omr-bar-sub tabular">${hi ? `भरे गए: ${filled} / ${req} (कुल ${omrSession.questions.length})` : `Bubbled: ${filled} / ${req} (of ${omrSession.questions.length})`}</div>
          </div>
          <span class="omr-timer tabular ${omrSession.timeLeft <= 120 ? 'urgent' : ''}" id="omrTimerBadge">⏱ ${fmtSec(omrSession.timeLeft)}</span>
        </div>
        <div class="sub-bar" style="margin:7px 0 9px;height:7px;"><i style="width:${pctFilled}%;background:${filled === req ? 'var(--success)' : 'linear-gradient(90deg,#EA580C,#DC2626)'}"></i></div>
        <div class="omr-view-switch">
          <button class="${omrView === 'paper' ? 'active' : ''}" data-omr-view="paper">📄 ${hi ? 'प्रश्न पत्र' : 'Question Paper'}</button>
          <button class="${omrView === 'sheet' ? 'active' : ''}" data-omr-view="sheet">🔘 ${hi ? 'OMR बबल शीट' : 'OMR Bubble Sheet'}</button>
        </div>
      </div>
    `;

    let contentHtml = '';
    if (omrView === 'paper') {
      contentHtml = `
        <div class="omr-paper-list">
          ${omrSession.questions.map((q, i) => {
            const sm = SUB_META[q.subject] || SUB_META.math;
            const opts = q.opts[state.lang] || q.opts.en;
            const chosen = omrSession.answers[i];
            return `
              <div class="omr-q-card ${chosen !== null ? 'filled' : ''}" id="omr-q-${i}">
                <div class="omr-q-meta">
                  <span class="q-tag" style="background:${sm.soft};color:${sm.color}">${esc(hi ? sm.hi : sm.en)}</span>
                  <span class="q-tag">Q${i + 1}</span>
                  ${q.guess2027 ? `<span class="q-tag guess-tag">★ 2027</span>` : ''}
                  ${chosen !== null ? `<button class="omr-clear-btn" data-omr-clear="${i}">${hi ? 'हटाएँ' : 'Clear'}</button>` : ''}
                </div>
                <div class="omr-q-text">${esc(q.q[state.lang])}</div>
                <div class="omr-opt-grid">
                  ${[0, 1, 2, 3].map((k) => `
                    <button class="omr-opt-btn ${chosen === k ? 'bubbled' : ''}" data-omr-pick="${i}:${k}">
                      <span class="omr-dot">${letters[k]}</span>
                      <span>${esc(opts[k] || '')}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      contentHtml = `
        <div class="omr-sheet">
          <div class="omr-sheet-head">
            <div class="omr-sheet-title">BIHAR SCHOOL EXAMINATION BOARD • OMR ANSWER SHEET</div>
            <div class="omr-sheet-meta">
              <span><b>Name:</b> ${esc(profile.name || 'Student')}</span>
              <span><b>Class:</b> ${omrSession.cls === 'all' ? '10/12' : omrSession.cls + 'th'}</span>
              <span><b>Rule:</b> Any ${req} of ${omrSession.questions.length}</span>
            </div>
          </div>
          <div class="omr-sheet-body">
            ${omrSession.questions.map((_, i) => {
              const chosen = omrSession.answers[i];
              return `
                <div class="omr-sheet-row ${chosen !== null ? 'done' : ''}">
                  <button class="omr-row-num tabular" data-omr-jump="${i}" title="View Question">${String(i + 1).padStart(2, '0')}</button>
                  <div class="omr-bubbles">
                    ${[0, 1, 2, 3].map((k) => `
                      <button class="omr-bubble ${chosen === k ? 'filled' : ''}" data-omr-pick="${i}:${k}" aria-label="Q${i + 1} ${letters[k]}">${letters[k]}</button>
                    `).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    return headerBar + contentHtml + `
      <div class="omr-footer-actions">
        <button class="btn btn-secondary btn-sm" id="omrQuitBtn">✕ ${hi ? 'बाहर निकलें' : 'Cancel'}</button>
        <button class="btn btn-primary btn-sm" style="flex:1;" id="omrSubmitBtn">✓ ${hi ? `OMR सबमिट करें (${filled}/${req})` : `Submit OMR (${filled}/${req})`}</button>
      </div>
    `;
  }

  function buildOmrScorecardHtml(state) {
    const r = omrSession.result;
    const hi = state.lang === 'hi';
    const profile = ensureProfile(state);
    const div = getBsebDivision(r.pct, hi);
    const letters = ['A', 'B', 'C', 'D'];
    return `
      <div class="pp-head">
        <div class="pp-brand-line">VidyaStreak • BSEB Official-Style OMR Scorecard</div>
        <h1>${esc(div.label)}</h1>
        <div class="pp-meta-bar">
          <span>Student: ${esc(profile.name || 'Student')}</span>
          <span>Marks: ${r.correct}/${r.required} (${r.pct}%)</span>
          <span>Wrong: ${r.wrong}</span>
          <span>Time: ${fmtSec(omrSession.elapsed)}</span>
        </div>
      </div>
      <section class="pp-sec">
        <h2>OMR Answer Key (${r.totalPrinted} Questions • 50% Rule: Any ${r.required})</h2>
        ${omrSession.questions.map((q, i) => {
          const flag = r.evaluatedFlags[i];
          const ua = omrSession.answers[i];
          return `<div class="pp-q-item">
            <div class="pp-q-head">
              <span class="pp-q-num">Q${i + 1}.</span>
              <span class="pp-q-meta">${esc(SUB_META[q.subject]?.en || q.subject)} • ${flag.toUpperCase()}</span>
            </div>
            <div class="pp-q-en">${esc(q.q[state.lang])}</div>
            <div class="pp-exp">You: ${ua === null ? '—' : '(' + letters[ua] + ')'} | Correct: <strong>(${letters[q.ans]}) ${esc((q.opts[state.lang] || q.opts.en)[q.ans])}</strong> — ${esc(q.exp[state.lang])}</div>
          </div>`;
        }).join('')}
      </section>
    `;
  }

  // ================= BSEB HUB (Subjective Q&A + 2027 Guess + OMR Sim + PDF) =================
  function renderBsebHub(ctx) {
    const { state, saveState, startQuiz, showToast, playTone, applyThemeAndLang } = ctx;
    const panel = document.getElementById('tab-bseb');
    if (!panel) return;
    const hi = state.lang === 'hi';
    const allSubj = getSubjBank(state);
    const allObj = getObjBank(state);
    const guessObj = getGuess2027Obj(state);
    ensureProfile(state);

    const subOpts = [
      ['all', hi ? 'सभी विषय' : 'All Subjects'],
      ['math', hi ? 'गणित' : 'Math'],
      ['physics', hi ? 'भौतिकी' : 'Physics'],
      ['chemistry', hi ? 'रसायन' : 'Chemistry'],
      ['biology', hi ? 'जीव विज्ञान' : 'Biology'],
      ['gk', hi ? 'सामाजिक वि./GK' : 'Social/GK'],
      ['hindi', hi ? 'हिंदी' : 'Hindi'],
      ['english', hi ? 'अंग्रेज़ी' : 'English'],
      ['sanskrit', hi ? 'संस्कृत (6–10)' : 'Sanskrit (6–10)']
    ];

    const subjTerm = subjSearch.trim().toLowerCase();
    const filteredSubj = allSubj.filter((s) => {
      if (!matchClassFilter(s, subjCls)) return false;
      if (subjSub !== 'all' && s.subject !== subjSub) return false;
      if (subjMarks === '2' && s.marks !== 2) return false;
      if (subjMarks === '5' && s.marks !== 5) return false;
      if (subjMarks === '2027' && !s.guess2027) return false;
      if (subjTerm) {
        const hay = `${s.ch || ''} ${s.q?.en || ''} ${s.q?.hi || ''} ${s.a?.en || ''} ${s.a?.hi || ''}`.toLowerCase();
        if (!hay.includes(subjTerm)) return false;
      }
      return true;
    });
    const visibleSubj = filteredSubj.slice(0, subjLimit);

    const learnedCount = allSubj.filter((s) => state.learnedSubj.includes(s.id)).length;
    const totalBseb = allObj.length + allSubj.length;
    const subjClsOpts = [
      ['all', hi ? `सभी 1–12 (${allSubj.length})` : `All 1–12 (${allSubj.length})`],
      ['10_12', hi ? '10 & 12 बोर्ड' : '10 & 12 Board'],
      ...Array.from({ length: 12 }, (_, i) => {
        const c = String(i + 1);
        return [c, hi ? `कक्षा ${c}` : `Class ${c}`];
      })
    ];

    const topHtml = `
      <div class="hub-hero">
        <span class="hub-pill">${hi ? '🎯 कक्षा 1–12 Subjective + BSEB मास्टर हब' : '🎯 Class 1–12 Subjective + BSEB Hub'}</span>
        <h2 class="hub-title">${hi ? `${totalBseb} प्रश्न • OMR • 2027 गेस • PDF` : `${totalBseb} Qs • OMR • 2027 Guess • PDF`}</h2>
        <p class="hub-sub">${hi ? `${allObj.length} Objective (BSEB) • ${allSubj.length} Subjective (कक्षा 1–12) • ${learnedCount}/${allSubj.length} याद` : `${allObj.length} Objective (BSEB) • ${allSubj.length} Subjective (Class 1–12) • ${learnedCount}/${allSubj.length} Learned`}</p>
        <div class="hub-tabs hub-tabs-4">
          <button class="${hubSubTab === 'subjective' ? 'active' : ''}" data-ht="subjective">📝 ${hi ? 'Subj' : 'Subj Q&A'}</button>
          <button class="${hubSubTab === 'guess2027' ? 'active' : ''}" data-ht="guess2027">🔮 ${hi ? '2027 गेस' : '2027'}</button>
          <button class="${hubSubTab === 'omr' ? 'active' : ''}" data-ht="omr">🔘 ${hi ? 'OMR सिम' : 'OMR Sim'}</button>
          <button class="${hubSubTab === 'pdf' ? 'active' : ''}" data-ht="pdf">📄 ${hi ? 'PDF' : 'PDF'}</button>
        </div>
      </div>
    `;

    let bodyHtml = '';

    if (hubSubTab === 'subjective') {
      const cardsHtml = visibleSubj.map((s) => {
        const sm = SUB_META[s.subject] || SUB_META.math;
        const isOpen = openIds.has(s.id);
        const isLearned = state.learnedSubj.includes(s.id);
        const safeId = esc(s.id);
        return `
          <div class="subj-qa-card ${isOpen ? 'open' : ''} ${isLearned ? 'learned' : ''}">
            <div class="subj-qa-meta">
              <span class="q-tag" style="background:${sm.soft};color:${sm.color}">${esc(hi ? sm.hi : sm.en)}</span>
              <span class="q-tag">Class ${esc(s.examClass)}</span>
              <span class="q-tag">${s.board === 'ncert' ? 'NCERT' : 'BSEB'}</span>
              <span class="q-tag marks-${s.marks === 5 ? 5 : 2}">${esc(s.marks)} ${hi ? 'अंक' : 'Marks'}</span>
              ${s.guess2027 ? `<span class="q-tag guess-tag">★ 2027</span>` : ''}
            </div>
            <button class="subj-qa-q" data-toggle-sq="${safeId}">
              <span>${esc(s.q[state.lang])}</span>
              <span class="sq-arrow">${isOpen ? '−' : '+'}</span>
            </button>
            ${isOpen ? `
              <div class="subj-qa-a">
                <div class="sq-alt">${esc(s.q[state.lang === 'hi' ? 'en' : 'hi'])}</div>
                <div class="sq-ans-lbl">✓ ${hi ? 'हल सहित आदर्श उत्तर (Solved Answer):' : 'Solved Model Answer:'}</div>
                <div class="sq-ans-text" style="white-space:pre-line">${esc(s.a[state.lang])}</div>
                <div class="sq-ans-alt" style="white-space:pre-line">${esc(s.a[state.lang === 'hi' ? 'en' : 'hi'])}</div>
                <div class="sq-actions">
                  <button class="btn-mini ${isLearned ? 'done' : ''}" data-learn-sq="${safeId}">
                    ${isLearned ? (hi ? '✓ याद हो गया (+15 XP)' : '✓ Learned (+15 XP)') : (hi ? '☆ इसे याद चिह्नित करें (+15 XP)' : '☆ Mark Learned (+15 XP)')}
                  </button>
                </div>
              </div>
            ` : ''}
          </div>`;
      }).join('');

      bodyHtml = `
        <div class="bseb-filter-box">
          <input class="asgn-input" id="subjSearchInput" style="margin-bottom:8px;" value="${esc(subjSearch)}" placeholder="${hi ? '🔍 प्रश्न या हल खोजें...' : '🔍 Search subjective questions or solutions...'}" />
          <div class="bseb-row bseb-scroll">
            ${subjClsOpts.map(([v, l]) => `<button class="bseb-pill ${subjCls === v ? 'active' : ''}" data-sq-cls="${v}" style="flex:0 0 auto;padding:7px 12px;">${l}</button>`).join('')}
          </div>
          <div class="bseb-row bseb-scroll">
            ${subOpts.map(([v, l]) => `<button class="bseb-chip ${subjSub === v ? 'active' : ''}" data-sq-sub="${v}">${l}</button>`).join('')}
          </div>
          <div class="bseb-row">
            ${[['all', hi ? 'सभी' : 'All'], ['2', '2 Marks (Short)'], ['5', '5 Marks (Long)'], ['2027', '★ 2027 Expected']].map(([v, l]) => `<button class="bseb-chip ${subjMarks === v ? 'active' : ''}" data-sq-m="${v}">${l}</button>`).join('')}
          </div>
          <div class="flex-row" style="justify-content:space-between;margin-top:6px;flex-wrap:wrap;gap:6px;">
            <span style="font-size:12px;color:var(--text-3);font-weight:700;">${visibleSubj.length} / ${filteredSubj.length} ${hi ? 'प्रश्न' : 'questions'}</span>
            <div class="flex-row">
              <button class="text-link-btn" id="printCurrentSubjPdf">🖨️ ${hi ? 'PDF प्रिंट' : 'PDF'}</button>
              <button class="text-link-btn" id="expandAllSq">${hi ? 'सभी उत्तर खोलें' : 'Show All'}</button>
              <button class="text-link-btn" id="collapseAllSq">${hi ? 'बंद करें' : 'Collapse'}</button>
            </div>
          </div>
        </div>
        <div class="sq-list">${cardsHtml || `<p style="text-align:center;color:var(--text-3);padding:24px">${hi ? 'कोई प्रश्न नहीं मिला।' : 'No matching questions.'}</p>`}</div>
        ${filteredSubj.length > visibleSubj.length ? `<button class="btn btn-secondary w-full mt-12" id="loadMoreSqBtn">${hi ? `और दिखाएँ (${filteredSubj.length - visibleSubj.length} बाकी)` : `Show More (${filteredSubj.length - visibleSubj.length} more)`}</button>` : ''}
      `;
    } else if (hubSubTab === 'guess2027') {
      const g10 = guessObj.filter((q) => q.examClass === 10).length;
      const g12 = guessObj.filter((q) => q.examClass === 12).length;
      const s10 = allSubj.filter((s) => s.examClass === 10 && s.guess2027).length;
      const s12 = allSubj.filter((s) => s.examClass === 12 && s.guess2027).length;

      bodyHtml = `
        <div class="guess-card">
          <div class="guess-head">
            <span>🔮 ${hi ? '2027 बोर्ड परीक्षा विशेष विश्लेषण' : '2027 Board Exam High-Yield Focus'}</span>
          </div>
          <p class="guess-note">${hi ? 'ये प्रश्न बिहार बोर्ड (BSEB) 10वीं एवं 12वीं के सिलेबस और बार-बार आने वाले महत्वपूर्ण टॉपिक्स (संस्कृत सहित) पर आधारित हैं।' : 'Curated from recurring high-weightage Bihar Board (BSEB) Matric & Intermediate syllabus topics (including Class 10 Sanskrit) for 2027 exams.'}</p>

          <div class="guess-grid">
            <div class="guess-box">
              <strong>Class 10th (Matric)</strong>
              <span class="g-num">${g10} MCQs + ${s10} Subj</span>
              <button class="bseb-start-btn" data-gquiz="10">🚀 ${hi ? '10वीं 2027 गेस क्विज़' : 'Start 10th Guess Quiz'}</button>
            </div>
            <div class="guess-box">
              <strong>Class 12th (Inter)</strong>
              <span class="g-num">${g12} MCQs + ${s12} Subj</span>
              <button class="bseb-start-btn" data-gquiz="12">🚀 ${hi ? '12वीं 2027 गेस क्विज़' : 'Start 12th Guess Quiz'}</button>
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%;margin-top:12px;" data-gquiz="all">
            ⚡ ${hi ? `सभी 2027 संभावित प्रश्न खेलें (${guessObj.length} MCQs)` : `Play Complete 2027 Guess Quiz (${guessObj.length} MCQs)`}
          </button>

          <div class="guess-sub-grid">
            ${Object.entries(SUB_META).map(([id, m]) => {
              const cnt = guessObj.filter((q) => q.subject === id).length;
              return `<button class="guess-sub-btn" style="border-color:${m.color}44" data-gsub="${esc(id)}">
                <b style="color:${m.color}">${esc(hi ? m.hi : m.en)}</b>
                <span>${cnt} MCQs • 2027</span>
              </button>`;
            }).join('')}
          </div>
        </div>
      `;
    } else if (hubSubTab === 'omr') {
      bodyHtml = renderOmrSectionHtml(state);
    } else {
      sanitizePdfCfg();
      const matchCls = (item) => matchClassFilter(item, pdfCfg.cls);
      const matchSub = (item) => pdfCfg.sub === 'all' || item.subject === pdfCfg.sub;
      let oCnt = 0, sCnt = 0;
      if (pdfCfg.kind === 'guess2027_obj') oCnt = allObj.filter((q) => q.guess2027 && matchCls(q) && matchSub(q)).length;
      else if (pdfCfg.kind === 'guess2027_full') {
        oCnt = allObj.filter((q) => q.guess2027 && matchCls(q) && matchSub(q)).length;
        sCnt = allSubj.filter((q) => q.guess2027 && matchCls(q) && matchSub(q)).length;
      } else if (pdfCfg.kind === 'obj_all') oCnt = allObj.filter((q) => matchCls(q) && matchSub(q)).length;
      else if (pdfCfg.kind === 'subj_all') sCnt = allSubj.filter((q) => matchCls(q) && matchSub(q)).length;
      else {
        oCnt = allObj.filter((q) => matchCls(q) && matchSub(q)).length;
        sCnt = allSubj.filter((q) => matchCls(q) && matchSub(q)).length;
      }

      bodyHtml = `
        <div class="pdf-card">
          <h3>📄 ${hi ? 'PDF प्रश्न-पत्र डाउनलोडर' : 'Exam Paper PDF Generator'}</h3>
          <p class="hub-sub" style="text-align:left;margin-bottom:12px;">${hi ? 'A4 प्रिंटेबल फॉर्मेट — देवनागरी हिंदी फ़ॉन्ट 100% साफ़! Preview में "Print / Save PDF" दबाएँ।' : 'Clean A4 printable layout with crisp Hindi Devanagari text! Works directly inside Web & Android APK.'}</p>

          <div class="pdf-lbl">${hi ? 'कक्षा चुनें (1–12)' : 'Select Class (1–12)'}</div>
          <div class="bseb-row bseb-scroll">
            ${subjClsOpts.map(([v, l]) => `<button class="bseb-pill ${pdfCfg.cls === v ? 'active' : ''}" data-pdf-cls="${v}" style="flex:0 0 auto;padding:7px 12px;">${l}</button>`).join('')}
          </div>

          <div class="pdf-lbl">${hi ? 'पेपर का प्रकार' : 'Paper Type'}</div>
          <div class="bseb-row">
            ${[
              ['guess2027_full', hi ? '2027 गेस पेपर (Obj+Subj)' : '2027 Guess (Obj+Subj)'],
              ['guess2027_obj', hi ? '2027 Objective' : '2027 Objective'],
              ['obj_all', hi ? 'सभी Objective (PYQ+2027)' : 'All Objective (PYQ+2027)'],
              ['subj_all', hi ? 'सभी Subjective Q&A' : 'All Subjective Q&A'],
              ['complete', hi ? `संपूर्ण मास्टर पैक (${totalBseb} Qs)` : `Complete Pack (${totalBseb} Qs)`]
            ].map(([v, l]) => `<button class="bseb-chip ${pdfCfg.kind === v ? 'active' : ''}" data-pdf-kind="${v}">${l}</button>`).join('')}
          </div>

          <div class="pdf-lbl">${hi ? 'विषय चुनें' : 'Subject'}</div>
          <div class="bseb-row bseb-scroll">
            ${subOpts.map(([v, l]) => `<button class="bseb-chip ${pdfCfg.sub === v ? 'active' : ''}" data-pdf-sub="${v}">${l}</button>`).join('')}
          </div>

          <div class="pdf-lbl">${hi ? 'भाषा' : 'Language'}</div>
          <div class="bseb-row">
            ${[['both', 'EN + हिंदी'], ['hi', 'हिंदी only'], ['en', 'English only']].map(([v, l]) => `<button class="bseb-chip ${pdfCfg.lang === v ? 'active' : ''}" data-pdf-lang="${v}">${l}</button>`).join('')}
          </div>

          <div class="setting-row" style="border-bottom:none;padding:8px 0 14px;">
            <div>
              <strong style="font-size:13.5px;">${hi ? 'उत्तर कुंजी व आदर्श उत्तर शामिल करें' : 'Include Answer Key & Model Answers'}</strong>
            </div>
            <button class="switch ${pdfCfg.withAnswers ? 'on' : ''}" id="pdfAnsSwitch" aria-label="Include Answers"></button>
          </div>

          <div class="pdf-preview-stat">
            <span>📋 ${oCnt} Objective + ${sCnt} Subjective</span>
            <b>${hi ? 'तैयार!' : 'Ready!'}</b>
          </div>

          <button class="btn btn-primary" style="width:100%;" id="btnPrintPdf">
            🖨️ ${hi ? 'PDF Preview खोलें / सेव करें' : 'Open Print Preview / Save PDF'}
          </button>
          <button class="btn btn-secondary" style="width:100%;margin-top:9px;" id="btnDownloadHtml">
            ⬇ ${hi ? 'Offline Printable File (.html) डाउनलोड करें' : 'Download Printable Paper (.html)'}
          </button>
        </div>
      `;
    }

    panel.innerHTML = topHtml + bodyHtml;

    panel.querySelectorAll('[data-ht]').forEach((b) => {
      b.onclick = () => { hubSubTab = b.dataset.ht; playTone('click'); renderBsebHub(ctx); };
    });

    if (hubSubTab === 'subjective') {
      const ssi = document.getElementById('subjSearchInput');
      if (ssi) {
        ssi.oninput = (e) => {
          const pos = e.target.selectionStart;
          subjSearch = e.target.value;
          subjLimit = 40;
          renderBsebHub(ctx);
          const el = document.getElementById('subjSearchInput');
          if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (err) {} }
        };
      }
      const lmsb = document.getElementById('loadMoreSqBtn');
      if (lmsb) lmsb.onclick = () => { subjLimit += 40; renderBsebHub(ctx); };
      panel.querySelectorAll('[data-sq-cls]').forEach((b) => {
        b.onclick = () => { subjCls = b.dataset.sqCls; subjLimit = 40; playTone('click'); renderBsebHub(ctx); };
      });
      panel.querySelectorAll('[data-sq-sub]').forEach((b) => {
        b.onclick = () => { subjSub = b.dataset.sqSub; subjLimit = 40; playTone('click'); renderBsebHub(ctx); };
      });
      panel.querySelectorAll('[data-sq-m]').forEach((b) => {
        b.onclick = () => { subjMarks = b.dataset.sqM; subjLimit = 40; playTone('click'); renderBsebHub(ctx); };
      });
      panel.querySelectorAll('[data-toggle-sq]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.toggleSq;
          if (openIds.has(id)) openIds.delete(id); else openIds.add(id);
          playTone('click');
          renderBsebHub(ctx);
        };
      });
      panel.querySelectorAll('[data-learn-sq]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.learnSq;
          const idx = state.learnedSubj.indexOf(id);
          if (idx === -1) {
            state.learnedSubj.push(id);
            state.xp += 15;
            playTone('correct');
            showToast(hi ? '+15 XP! उत्तर याद चिह्नित।' : '+15 XP! Marked as learned.');
          } else {
            state.learnedSubj.splice(idx, 1);
            state.xp = Math.max(0, (state.xp || 0) - 15);
            showToast(hi ? '−15 XP • याद चिह्न हटाया गया।' : '−15 XP • Unmarked.');
          }
          saveState();
          applyThemeAndLang();
          renderBsebHub(ctx);
        };
      });
      const psp = document.getElementById('printCurrentSubjPdf');
      if (psp) psp.onclick = () => {
        pdfCfg.cls = VALID_PDF_CLS.includes(subjCls) ? subjCls : 'all';
        pdfCfg.sub = subjSub;
        pdfCfg.kind = 'subj_all';
        pdfCfg.withAnswers = true;
        hubSubTab = 'pdf';
        playTone('click');
        renderBsebHub(ctx);
      };
      const ea = document.getElementById('expandAllSq');
      if (ea) ea.onclick = () => { visibleSubj.forEach((s) => openIds.add(s.id)); renderBsebHub(ctx); };
      const ca = document.getElementById('collapseAllSq');
      if (ca) ca.onclick = () => { openIds.clear(); renderBsebHub(ctx); };
    } else if (hubSubTab === 'guess2027') {
      panel.querySelectorAll('[data-gquiz]').forEach((b) => {
        b.onclick = () => {
          const c = b.dataset.gquiz;
          const targetCls = c === '10' ? 10 : c === '12' ? 12 : (state.selectedClass === 12 ? 12 : 10);
          startQuiz({ type: 'bseb2027', cls: targetCls, count: c === 'all' ? 50 : 25, mode: state.mode, bsebClsFilter: c, bsebSubFilter: 'all' });
        };
      });
      panel.querySelectorAll('[data-gsub]').forEach((b) => {
        b.onclick = () => {
          startQuiz({ type: 'bseb2027', cls: state.selectedClass, count: 20, mode: state.mode, bsebClsFilter: 'all', bsebSubFilter: b.dataset.gsub });
        };
      });
    } else if (hubSubTab === 'omr') {
      if (!omrSession) {
        panel.querySelectorAll('[data-omr-cls]').forEach((b) => {
          b.onclick = () => { omrCfg.cls = b.dataset.omrCls; playTone('click'); renderBsebHub(ctx); };
        });
        panel.querySelectorAll('[data-omr-sub]').forEach((b) => {
          b.onclick = () => { omrCfg.sub = b.dataset.omrSub; playTone('click'); renderBsebHub(ctx); };
        });
        panel.querySelectorAll('[data-omr-n]').forEach((b) => {
          b.onclick = () => { omrCfg.totalQs = b.dataset.omrN === 'max' ? 'max' : Number(b.dataset.omrN); playTone('click'); renderBsebHub(ctx); };
        });
        panel.querySelectorAll('[data-omr-min]').forEach((b) => {
          b.onclick = () => { omrCfg.durationMin = Number(b.dataset.omrMin); playTone('click'); renderBsebHub(ctx); };
        });
        const cs = document.getElementById('omrChoiceSwitch');
        if (cs) cs.onclick = () => { omrCfg.choice50 = !omrCfg.choice50; renderBsebHub(ctx); };
        const gs = document.getElementById('omrGuessSwitch');
        if (gs) gs.onclick = () => { omrCfg.guessOnly = !omrCfg.guessOnly; renderBsebHub(ctx); };
        const sb = document.getElementById('startOmrBtn');
        if (sb) sb.onclick = () => startOmrExam(ctx);
      } else if (omrSession.submitted) {
        const pr = document.getElementById('omrPrintScoreBtn');
        if (pr) pr.onclick = () => openPrintPreviewModal(buildOmrScorecardHtml(state), 'BSEB OMR Scorecard', state, showToast);
        const nb = document.getElementById('omrNewBtn');
        if (nb) nb.onclick = () => { omrSession = null; playTone('click'); renderBsebHub(ctx); };
      } else {
        panel.querySelectorAll('[data-omr-view]').forEach((b) => {
          b.onclick = () => { omrView = b.dataset.omrView; playTone('click'); renderBsebHub(ctx); };
        });
        panel.querySelectorAll('[data-omr-pick]').forEach((b) => {
          b.onclick = () => {
            const parts = b.dataset.omrPick.split(':');
            const qi = Number(parts[0]);
            const oi = Number(parts[1]);
            const cur = omrSession.answers[qi];
            if (cur === oi) {
              // Tapping same bubble clears it
              omrSession.answers[qi] = null;
            } else {
              const filledNow = omrSession.answers.filter((a) => a !== null).length;
              if (cur === null && omrSession.choice50 && filledNow >= omrSession.required) {
                playTone('wrong');
                showToast(hi
                  ? `50% नियम: अधिकतम ${omrSession.required} बबल भर सकते हैं! बदलने के लिए पहले एक हटाएँ।`
                  : `50% Choice Rule: Max ${omrSession.required} bubbles allowed! Clear one first.`);
                return;
              }
              omrSession.answers[qi] = oi;
            }
            playTone('click');
            renderBsebHub(ctx);
          };
        });
        panel.querySelectorAll('[data-omr-clear]').forEach((b) => {
          b.onclick = () => {
            omrSession.answers[Number(b.dataset.omrClear)] = null;
            playTone('click');
            renderBsebHub(ctx);
          };
        });
        panel.querySelectorAll('[data-omr-jump]').forEach((b) => {
          b.onclick = () => {
            const qi = Number(b.dataset.omrJump);
            omrView = 'paper';
            renderBsebHub(ctx);
            setTimeout(() => {
              const el = document.getElementById(`omr-q-${qi}`);
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 30);
          };
        });
        const qb = document.getElementById('omrQuitBtn');
        if (qb) qb.onclick = () => {
          const hasAns = omrSession && omrSession.answers.some((a) => a !== null);
          if (hasAns && qb.dataset.confirm !== '1') {
            qb.dataset.confirm = '1';
            qb.textContent = hi ? '⚠ पक्का छोड़ें?' : '⚠ Tap again to quit';
            setTimeout(() => {
              if (qb && qb.dataset.confirm === '1') {
                qb.dataset.confirm = '';
                qb.textContent = hi ? '✕ बाहर निकलें' : '✕ Cancel';
              }
            }, 3500);
            return;
          }
          stopOmrTimer(); omrSession = null; renderBsebHub(ctx);
        };
        const sub = document.getElementById('omrSubmitBtn');
        if (sub) sub.onclick = () => submitOmrExam(ctx);
      }
    } else {
      panel.querySelectorAll('[data-pdf-cls]').forEach((b) => {
        b.onclick = () => { pdfCfg.cls = b.dataset.pdfCls; playTone('click'); renderBsebHub(ctx); };
      });
      panel.querySelectorAll('[data-pdf-kind]').forEach((b) => {
        b.onclick = () => { pdfCfg.kind = b.dataset.pdfKind; playTone('click'); renderBsebHub(ctx); };
      });
      panel.querySelectorAll('[data-pdf-sub]').forEach((b) => {
        b.onclick = () => { pdfCfg.sub = b.dataset.pdfSub; playTone('click'); renderBsebHub(ctx); };
      });
      panel.querySelectorAll('[data-pdf-lang]').forEach((b) => {
        b.onclick = () => { pdfCfg.lang = b.dataset.pdfLang; playTone('click'); renderBsebHub(ctx); };
      });
      document.getElementById('pdfAnsSwitch').onclick = () => { pdfCfg.withAnswers = !pdfCfg.withAnswers; renderBsebHub(ctx); };
      document.getElementById('btnPrintPdf').onclick = () => downloadPdfPaper(state, showToast);
      document.getElementById('btnDownloadHtml').onclick = () => downloadHtmlPaper(state, showToast);
    }
  }

  // ================= LEADERBOARD TAB =================
  function renderLeaderboard(ctx) {
    const { state, playTone } = ctx;
    const panel = document.getElementById('tab-rank');
    if (!panel) return;
    const hi = state.lang === 'hi';
    const profile = ensureProfile(state);

    const acc = state.stats.totalQs > 0 ? Math.round((state.stats.totalCorrect / state.stats.totalQs) * 100) : 0;
    const me = {
      name: profile.name || (hi ? 'आप (नाम जोड़ें)' : 'You (Add Name)'),
      avatar: profile.avatar || '🎓',
      cls: state.selectedClass,
      board: profile.board || 'BSEB',
      xp: state.xp,
      streak: state.streak.current,
      acc,
      isMe: true
    };

    let rows = BENCHMARK_PEERS.slice();
    if (lbFilter !== 'all') rows = rows.filter((r) => String(r.cls) === lbFilter);
    rows.push(me);
    rows.sort((a, b) => b.xp - a.xp || b.streak - a.streak || b.acc - a.acc);
    const myRank = rows.findIndex((r) => r.isMe) + 1;
    const nextRival = myRank > 1 ? rows[myRank - 2] : null;
    const arenaHtml = root.VIDYA_EVENTS ? root.VIDYA_EVENTS.renderArenaHtml(state, nextRival) : '';

    const top3 = rows.slice(0, 3);
    const medal = ['🥇', '🥈', '🥉'];

    panel.innerHTML = `
      <div class="hub-hero rank-hero">
        <span class="hub-pill">${hi ? '🏆 इवेंट्स व लीडरबोर्ड एरिना' : '🏆 Events & Leaderboard Arena'}</span>
        <h2 class="hub-title">${hi ? `आपकी रैंक: #${myRank}` : `Your Rank: #${myRank}`}</h2>
        <p class="hub-sub">${hi ? `⭐ ${state.xp} XP • 🔥 ${state.streak.current} दिन स्ट्रीक • सटीकता ${acc}%` : `⭐ ${state.xp} XP • 🔥 ${state.streak.current}-day streak • ${acc}% accuracy`}</p>
        <div class="bseb-row" style="justify-content:center;margin-top:10px;margin-bottom:0;">
          ${[['all', hi ? 'सभी कक्षा' : 'All Classes'], ['10', 'Class 10th'], ['12', 'Class 12th']].map(([v, l]) => `<button class="bseb-pill ${lbFilter === v ? 'active' : ''}" data-lbf="${v}" style="flex:0 1 auto;padding:7px 14px;">${l}</button>`).join('')}
        </div>
      </div>

      ${arenaHtml}

      <div class="section-head" style="margin-top:14px;">
        <div class="section-title">🏆 ${hi ? 'टॉपर रैंकिंग' : 'Topper Rankings'}</div>
        <div class="section-sub">${hi ? 'लाइव XP बोर्ड' : 'Live XP Board'}</div>
      </div>

      <div class="lb-notice">
        ${hi ? 'नोट: अभी ये स्थानीय अभ्यास बेंचमार्क लक्ष्य (Target) हैं — इवेंट्स खेलकर अपना XP बढ़ाएँ और #1 बनें!' : 'Note: Shows offline practice benchmark targets alongside your real live XP. Play events to climb to #1!'}
      </div>

      <div class="podium-row">
        ${top3.map((p, idx) => `
          <div class="podium-card rank-${idx + 1} ${p.isMe ? 'me' : ''}">
            <div class="p-medal">${medal[idx]}</div>
            <div class="p-ava">${esc(p.avatar)}</div>
            <div class="p-name">${esc(String(p.name).replace(' (Target)', ''))}</div>
            <div class="p-xp tabular">⭐ ${Number(p.xp) || 0}</div>
          </div>
        `).join('')}
      </div>

      <div class="card">
        ${rows.map((r, i) => `
          <div class="lb-row ${r.isMe ? 'me' : ''}">
            <span class="lb-rank tabular">${i < 3 ? medal[i] : '#' + (i + 1)}</span>
            <span class="lb-ava">${esc(r.avatar)}</span>
            <div class="lb-info">
              <div class="lb-name">${esc(r.name)} ${r.isMe ? `<span class="you-pill">${hi ? 'आप' : 'YOU'}</span>` : ''}</div>
              <div class="lb-meta">Class ${esc(r.cls)} • ${esc(r.board)} • 🔥 ${Number(r.streak) || 0} • ${Number(r.acc) || 0}%</div>
            </div>
            <span class="lb-xp tabular">⭐ ${Number(r.xp) || 0}</span>
          </div>
        `).join('')}
      </div>

      <button class="btn btn-secondary" style="width:100%;margin-top:12px;" id="lbEditProfileBtn">
        ✏️ ${hi ? 'प्रोफ़ाइल में अपना नाम बदलें / लॉगिन करें' : 'Edit Profile Name / Login'}
      </button>
    `;

    panel.querySelectorAll('[data-lbf]').forEach((b) => {
      b.onclick = () => { lbFilter = b.dataset.lbf; playTone('click'); renderLeaderboard(ctx); };
    });
    if (root.VIDYA_EVENTS) {
      root.VIDYA_EVENTS.bindArenaEvents(panel, ctx, nextRival ? String(nextRival.name || '').replace(' (Target)', '') : '');
    }
    const ep = document.getElementById('lbEditProfileBtn');
    if (ep) ep.onclick = () => ctx.goTab('settings');
  }

  // ================= PROFILE CARD HTML (injected at top of Settings/Profile tab) =================
  function renderProfileSectionHtml(state) {
    const hi = state.lang === 'hi';
    const profile = ensureProfile(state);
    const providerLbl = profile.provider === 'google'
      ? 'Google'
      : profile.provider === 'facebook'
      ? 'Facebook'
      : profile.provider === 'account'
      ? (hi ? 'खाता' : 'Account') + (profile.email ? ` (${maskContact(profile.email)})` : '')
      : (hi ? 'Guest (ऑफ़लाइन)' : 'Guest (Offline)');
    return `
      <div class="card profile-card">
        <div class="profile-head">
          <div class="profile-ava">${esc(profile.avatar || '🎓')}</div>
          <div style="flex:1;min-width:0;">
            <div class="profile-name">${esc(profile.name || (hi ? 'अपना नाम जोड़ें' : 'Add Your Name'))}</div>
            <div class="profile-meta">${esc(providerLbl)} • ${esc(profile.board || 'BSEB')} • Target ${esc(profile.targetYear || '2027')}${profile.district ? ' • ' + esc(profile.district) : ''}</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="openLoginBtn">${profile.loggedIn ? (hi ? 'खाता' : 'Account') : (hi ? 'लॉगिन' : 'Login')}</button>
        </div>

        <div class="prof-form">
          <label class="prof-lbl">${hi ? 'आपका नाम (Leaderboard व PDF पेपर पर दिखेगा)' : 'Display Name (shown on Leaderboard & PDF papers)'}</label>
          <input class="prof-input" id="profNameInput" type="text" maxlength="32" value="${esc(profile.name)}" placeholder="${hi ? 'जैसे: अमित कुमार' : 'e.g. Amit Kumar'}" />

          <div class="prof-grid">
            <div>
              <label class="prof-lbl">${hi ? 'बोर्ड' : 'Board'}</label>
              <select class="prof-input" id="profBoardSel">
                <option value="BSEB" ${profile.board === 'BSEB' ? 'selected' : ''}>Bihar Board (BSEB)</option>
                <option value="NCERT/CBSE" ${profile.board === 'NCERT/CBSE' ? 'selected' : ''}>NCERT / CBSE</option>
              </select>
            </div>
            <div>
              <label class="prof-lbl">${hi ? 'लक्ष्य वर्ष' : 'Exam Year'}</label>
              <select class="prof-input" id="profYearSel">
                <option value="2027" ${profile.targetYear === '2027' ? 'selected' : ''}>2027</option>
                <option value="2028" ${profile.targetYear === '2028' ? 'selected' : ''}>2028</option>
              </select>
            </div>
          </div>

          <label class="prof-lbl">${hi ? 'जिला / स्कूल (वैकल्पिक)' : 'District / School (optional)'}</label>
          <input class="prof-input" id="profDistInput" type="text" maxlength="40" value="${esc(profile.district)}" placeholder="${hi ? 'जैसे: पटना, बिहार' : 'e.g. Patna, Bihar'}" />

          <label class="prof-lbl">${hi ? 'अवतार चुनें' : 'Choose Avatar'}</label>
          <div class="ava-strip">
            ${AVATARS.map((av) => `<button type="button" class="ava-btn ${profile.avatar === av ? 'active' : ''}" data-pick-ava="${esc(av)}">${esc(av)}</button>`).join('')}
          </div>

          <button class="btn btn-primary" style="width:100%;margin-top:10px;" id="saveProfileBtn">
            💾 ${hi ? 'प्रोफ़ाइल सेव करें' : 'Save Profile'}
          </button>
          ${profile.loggedIn ? `<button class="btn btn-danger btn-sm" style="width:100%;margin-top:6px;" id="profileLogoutBtn">🚪 ${hi ? 'लॉग आउट करें (Login Page खोलें)' : 'Logout (Show Login Page)'}</button>` : ''}
        </div>
      </div>
    `;
  }

  function bindProfileSection(ctx) {
    const { state, saveState, applyThemeAndLang, renderActiveTab, showToast } = ctx;
    const profile = ensureProfile(state);
    const hi = state.lang === 'hi';

    document.querySelectorAll('[data-pick-ava]').forEach((b) => {
      b.onclick = () => {
        const picked = b.dataset.pickAva;
        if (AVATARS.includes(picked)) {
          profile.avatar = picked;
          syncActiveAccountRecord(state);
          saveState();
          renderActiveTab();
        }
      };
    });
    const saveBtn = document.getElementById('saveProfileBtn');
    if (saveBtn) {
      saveBtn.onclick = () => {
        profile.name = document.getElementById('profNameInput').value.trim().slice(0, 32);
        const bv = document.getElementById('profBoardSel').value;
        profile.board = bv === 'NCERT/CBSE' ? 'NCERT/CBSE' : 'BSEB';
        const yv = document.getElementById('profYearSel').value;
        profile.targetYear = yv === '2028' ? '2028' : '2027';
        profile.district = document.getElementById('profDistInput').value.trim().slice(0, 40);
        profile.loggedIn = true;
        syncActiveAccountRecord(state);
        saveState();
        applyThemeAndLang();
        renderActiveTab();
        showToast(hi ? 'प्रोफ़ाइल सेव हो गई!' : 'Profile saved!');
      };
    }
    const lb = document.getElementById('openLoginBtn');
    if (lb) lb.onclick = () => openLoginModal(ctx);
    const lo = document.getElementById('profileLogoutBtn');
    if (lo) {
      lo.onclick = () => {
        profile.loggedIn = false;
        profile.loginPromptShown = false;
        profile.provider = 'guest';
        profile.email = '';
        saveState();
        applyThemeAndLang();
        renderActiveTab();
        openLoginModal(ctx);
      };
    }
  }

  function openHubSubTab(tabName, opts) {
    if (['subjective', 'guess2027', 'omr', 'pdf'].includes(tabName)) hubSubTab = tabName;
    if (opts && typeof opts === 'object') {
      if (opts.cls != null) subjCls = String(opts.cls);
      if (opts.sub != null) subjSub = String(opts.sub);
      if (opts.marks != null) subjMarks = String(opts.marks);
      if (opts.pdfCls != null && VALID_PDF_CLS.includes(String(opts.pdfCls))) pdfCfg.cls = String(opts.pdfCls);
      if (opts.pdfSub != null) pdfCfg.sub = String(opts.pdfSub);
      if (opts.pdfKind != null && VALID_PDF_KINDS.includes(opts.pdfKind)) pdfCfg.kind = opts.pdfKind;
      if (opts.withAnswers != null) pdfCfg.withAnswers = !!opts.withAnswers;
      if (opts.omrCls != null && (opts.omrCls === 'all' || (Number(opts.omrCls) >= 1 && Number(opts.omrCls) <= 12))) omrCfg.cls = String(opts.omrCls);
      if (opts.omrGuessOnly != null) omrCfg.guessOnly = !!opts.omrGuessOnly;
    }
  }

  root.VIDYA_BSEB_FEATURES = {
    AVATARS,
    SUB_META,
    PRINT_PAPER_CSS,
    ensureProfile,
    getObjBank,
    getSubjBank,
    getGuess2027Obj,
    openHubSubTab,
    openPrintPreviewModal,
    renderBsebHub,
    renderLeaderboard,
    renderProfileSectionHtml,
    bindProfileSection,
    openLoginModal,
    wasLoginSkipped,
    skipLogin
  };
})(typeof window !== 'undefined' ? window : globalThis);
