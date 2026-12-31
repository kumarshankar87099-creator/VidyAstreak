/* VidyaStreak Dedicated Board: 2027 Predicted Question Paper & PYQ Trend Analysis Board */
(function (root) {
  'use strict';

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

  // Board UI state
  let boardCls = '10';          // '10' | '12' | 'all'
  let boardSubTab = 'analysis'; // 'analysis' | 'objective' | 'subjective' | 'paper'
  let filterSub = 'all';
  let filterMarks = 'all';      // 'all' | '2' | '5'
  let predQuizLen = 50;         // 25 | 50 | 100
  let showAnsKey = false;
  let objKeyLimit = 40;
  let subjLimit = 40;
  let predSearch = '';
  let openSubjIds = new Set();
  let paperLang = 'both';       // 'both' | 'hi' | 'en'
  let paperWithAns = true;
  let paperSub = 'all';

  function getPredObj() {
    return []
      .concat(root.VIDYA_BSEB_PRED_OBJ || [])
      .concat(root.VIDYA_BSEB_2027_SUPER_OBJ || [])
      .concat(root.VIDYA_BSEB_PRED_100_OBJ || []);
  }

  function getPredSubj() {
    return []
      .concat(root.VIDYA_BSEB_PRED_SUBJ || [])
      .concat(root.VIDYA_BSEB_2027_SUPER_SUBJ || [])
      .concat(root.VIDYA_BSEB_PRED_100_SUBJ || []);
  }

  function getPurePyqObj() {
    return []
      .concat(root.VIDYA_BSEB_10 || [])
      .concat(root.VIDYA_BSEB_12 || [])
      .concat(root.VIDYA_BSEB_PYQ_UPDATE || [])
      .concat((root.VIDYA_BSEB_EXTRA_OBJ || []).filter((q) => !q.guess2027));
  }

  function matchCls(item, cls) {
    return cls === 'all' || String(item.examClass) === String(cls);
  }

  function computePyqAnalysis(cls) {
    const pyq = getPurePyqObj().filter((q) => matchCls(q, cls));
    const predO = getPredObj().filter((q) => matchCls(q, cls));
    const predS = getPredSubj().filter((s) => matchCls(s, cls));

    const chFreq = {};
    const pyqBySub = {};
    pyq.forEach((q) => {
      pyqBySub[q.subject] = (pyqBySub[q.subject] || 0) + 1;
      const chClean = String(q.ch || '')
        .replace(/^BSEB \d+th[^•]*•\s*(?:2027(?: Guess)?\s*•\s*)?/, '')
        .trim();
      const key = `${q.subject}||${chClean}`;
      chFreq[key] = (chFreq[key] || 0) + 1;
    });

    const topChapters = Object.entries(chFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([k, count]) => {
        const [sub, ch] = k.split('||');
        return { sub, ch, count };
      });

    const predObjBySub = {};
    const predSubjBySub = {};
    predO.forEach((q) => { predObjBySub[q.subject] = (predObjBySub[q.subject] || 0) + 1; });
    predS.forEach((s) => { predSubjBySub[s.subject] = (predSubjBySub[s.subject] || 0) + 1; });

    const subKeys = cls === '12'
      ? ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english']
      : ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english', 'sanskrit'];

    const subRows = subKeys.map((sid) => ({
      sid,
      pyq: pyqBySub[sid] || 0,
      predO: predObjBySub[sid] || 0,
      predS: predSubjBySub[sid] || 0
    }));

    return {
      pyqCount: pyq.length,
      predObjCount: predO.length,
      predSubjCount: predS.length,
      topChapters,
      maxCh: topChapters.length ? topChapters[0].count : 1,
      subRows
    };
  }

  function buildPredictedPaperHtml(state) {
    const profile = (state && state.profile) || {};
    const stuName = profile.name ? esc(profile.name) : 'Student';
    const district = profile.district ? ` • ${esc(profile.district)}` : '';
    const objList = getPredObj().filter((q) => matchCls(q, boardCls) && (paperSub === 'all' || q.subject === paperSub));
    const subjList = getPredSubj().filter((s) => matchCls(s, boardCls) && (paperSub === 'all' || s.subject === paperSub));
    const shortS = subjList.filter((s) => s.marks === 2);
    const longS = subjList.filter((s) => s.marks === 5);
    const totalMarks = objList.length + subjList.reduce((acc, s) => acc + s.marks, 0);
    const showEn = paperLang === 'en' || paperLang === 'both';
    const showHi = paperLang === 'hi' || paperLang === 'both';
    const letters = ['A', 'B', 'C', 'D'];
    const clsLabel = boardCls === 'all' ? 'Class 10th & 12th' : boardCls === '10' ? 'Class 10th (Matric)' : 'Class 12th (Intermediate)';

    const objHtml = `
      <section class="pp-sec">
        <h2>Section A — 2027 Predicted Objective MCQs (${objList.length} × 1 = ${objList.length} Marks)</h2>
        ${objList.map((q, i) => `
          <div class="pp-q-item">
            <div class="pp-q-head">
              <span class="pp-q-num">Q${i + 1}.</span>
              <span class="pp-q-meta">${esc(SUB_META[q.subject]?.en || q.subject)} • ${esc(q.prob)} • ${esc(q.pyqRef)}</span>
            </div>
            ${showEn ? `<div class="pp-q-en">${esc(q.q.en)}</div>` : ''}
            ${showHi ? `<div class="pp-q-hi">${esc(q.q.hi)}</div>` : ''}
            <div class="pp-opts">
              ${[0, 1, 2, 3].map((k) => {
                const oe = (q.opts.en && q.opts.en[k]) || '';
                const oh = (q.opts.hi && q.opts.hi[k]) || oe;
                const txt = paperLang === 'hi' ? oh : (paperLang === 'both' && oh !== oe ? `${oe} / ${oh}` : oe);
                const isAns = paperWithAns && k === q.ans;
                return `<div class="pp-opt ${isAns ? 'ans' : ''}"><b>(${letters[k]})</b> ${esc(txt)}${isAns ? ' ✓' : ''}</div>`;
              }).join('')}
            </div>
            ${paperWithAns ? `<div class="pp-exp"><strong>Ans: (${letters[q.ans]})</strong> — ${showEn ? esc(q.exp.en) : ''}${showEn && showHi ? ' | ' : ''}${showHi ? esc(q.exp.hi) : ''}</div>` : ''}
          </div>
        `).join('')}
      </section>
    `;

    const subjBlock = (list, heading, marks) => !list.length ? '' : `
      <section class="pp-sec">
        <h2>${esc(heading)} (${list.length} × ${marks} = ${list.length * marks} Marks)</h2>
        ${list.map((s, i) => `
          <div class="pp-q-item">
            <div class="pp-q-head">
              <span class="pp-q-num">Q${i + 1}.</span>
              <span class="pp-q-meta">${esc(SUB_META[s.subject]?.en || s.subject)} • ${esc(s.ch)} • ${esc(s.prob)} • ${s.marks}M</span>
            </div>
            ${showEn ? `<div class="pp-q-en">${esc(s.q.en)}</div>` : ''}
            ${showHi ? `<div class="pp-q-hi">${esc(s.q.hi)}</div>` : ''}
            ${paperWithAns ? `
              <div class="pp-model-ans">
                <div class="pp-ans-lbl">Model Answer / आदर्श उत्तर:</div>
                ${showEn ? `<p style="white-space:pre-line">${esc(s.a.en)}</p>` : ''}
                ${showHi ? `<p style="white-space:pre-line">${esc(s.a.hi)}</p>` : ''}
              </div>
            ` : `<div class="pp-ans-lines"></div>`}
          </div>
        `).join('')}
      </section>
    `;

    const keyHtml = paperWithAns ? `
      <section class="pp-sec pp-page-break">
        <h2>2027 Predicted Objective Answer Key</h2>
        <div class="pp-key-grid">
          ${objList.map((q, i) => `<div class="pp-key-cell"><span>${i + 1}</span><b>${letters[q.ans]}</b></div>`).join('')}
        </div>
      </section>
    ` : '';

    return {
      titleEn: `BSEB 2027 Predicted Question Paper — ${clsLabel}`,
      innerHtml: `
        <div class="pp-head">
          <div class="pp-brand-line">VidyaStreak • 2027 Predicted Target Board Paper</div>
          <h1>Bihar Board 2027 Expected Model Paper</h1>
          <div class="pp-hi-sub">बिहार बोर्ड 2027 संभावित प्रश्न-पत्र (PYQ विश्लेषण आधारित)</div>
          <div class="pp-meta-bar">
            <span>Class: ${esc(clsLabel)}</span>
            <span>Full Marks: ${totalMarks}</span>
            <span>Obj: ${objList.length} • Subj: ${subjList.length}</span>
            <span>Student: ${stuName}${district}</span>
          </div>
        </div>
        <div class="pp-disclaimer">Curated from previous year (PYQ) frequency &amp; syllabus weightage analysis for 2027 board preparation. Print dialog → "Save as PDF".</div>
        ${objHtml}
        ${subjBlock(shortS, 'Section B — Short Answer Type Questions (2 Marks)', 2)}
        ${subjBlock(longS, 'Section C — Long Answer Type Questions (5 Marks)', 5)}
        ${keyHtml}
      `
    };
  }

  function openPaperPreview(state, toast) {
    const built = buildPredictedPaperHtml(state);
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
        <div class="pp-bar-title">${esc(built.titleEn)}</div>
        <button class="btn btn-primary btn-sm" id="ppPrintBtn">🖨️ ${hi ? 'PDF सेव करें' : 'Print / PDF'}</button>
      </div>
      <div class="print-preview-scroll">
        <div class="print-preview-sheet">${built.innerHtml}</div>
      </div>
    `;
    overlay.classList.add('open');
    document.body.classList.add('print-preview-active');
    document.getElementById('ppCloseBtn').onclick = () => {
      overlay.classList.remove('open');
      document.body.classList.remove('print-preview-active');
    };
    document.getElementById('ppPrintBtn').onclick = () => {
      if (root.VidyaPrint && typeof root.VidyaPrint.printCurrentPage === 'function') {
        try { root.VidyaPrint.printCurrentPage(); } catch (e) {}
      } else {
        try { window.print(); } catch (e) {}
      }
      if (toast) toast(hi ? 'प्रिंट डायलॉग में "Save as PDF" चुनें!' : 'In print dialog, choose "Save as PDF"!');
    };
  }

  function downloadPaperFile(state, toast) {
    const built = buildPredictedPaperHtml(state);
    const css = (root.VIDYA_BSEB_FEATURES && root.VIDYA_BSEB_FEATURES.PRINT_PAPER_CSS) || '';
    const html = `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';" />
<title>${esc(built.titleEn)} — VidyaStreak</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 18px; font-family: system-ui, -apple-system, 'Noto Sans Devanagari', 'Segoe UI', Roboto, Arial, sans-serif; color: #111827; background: #fff; line-height: 1.48; font-size: 13px; }
  .toolbar { display: flex; gap: 10px; justify-content: flex-end; padding: 10px 14px; background: #EEF2FF; border-radius: 12px; margin-bottom: 16px; }
  .toolbar button { border: none; border-radius: 9px; padding: 9px 16px; font-weight: 800; cursor: pointer; font-size: 13px; }
  .btn-print { background: #7C3AED; color: #fff; }
  .btn-close { background: #fff; color: #374151; border: 1px solid #CBD5E1; }
  ${css}
  @media print { .toolbar { display: none !important; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="toolbar">
    <button class="btn-print" id="printPaperBtn" type="button">🖨️ Print / Save PDF</button>
    <button class="btn-close" id="closePaperBtn" type="button">Close</button>
  </div>
  ${built.innerHtml}
  <script>
    document.getElementById('printPaperBtn').addEventListener('click', function(){ window.print(); });
    document.getElementById('closePaperBtn').addEventListener('click', function(){ window.close(); });
  <\/script>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VidyaStreak-BSEB-2027-Predicted-${boardCls}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    if (toast) toast(state.lang === 'hi' ? '2027 मॉडल पेपर डाउनलोड हुआ!' : '2027 Predicted Paper downloaded!');
  }

  function renderPred2027Board(ctx) {
    const { state, saveState, startQuiz, showToast, playTone, applyThemeAndLang } = ctx;
    const panel = document.getElementById('tab-pred2027');
    if (!panel) return;
    const hi = state.lang === 'hi';
    if (!Array.isArray(state.learnedSubj)) state.learnedSubj = [];

    const predObjAll = getPredObj().filter((q) => matchCls(q, boardCls));
    const predSubjAll = getPredSubj().filter((s) => matchCls(s, boardCls));
    const learnedPred = predSubjAll.filter((s) => state.learnedSubj.includes(s.id)).length;
    const totalPred = predObjAll.length + predSubjAll.length;
    const veryHighCnt = predObjAll.filter((q) => q.prob === 'Very High').length + predSubjAll.filter((s) => s.prob === 'Very High').length;
    const analysis = computePyqAnalysis(boardCls);

    const subKeys = boardCls === '12'
      ? ['all', 'math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english']
      : ['all', 'math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english', 'sanskrit'];
    if (!subKeys.includes(filterSub)) filterSub = 'all';

    const heroHtml = `
      <div class="hub-hero pred-hero">
        <span class="hub-pill">${hi ? '🎯 2027 टारगेट बोर्ड • PYQ विश्लेषण आधारित' : '🎯 2027 Target Board • PYQ Trend Based'}</span>
        <h2 class="hub-title">${hi ? '2027 संभावित प्रश्न-पत्र बोर्ड' : '2027 Predicted Paper Board'}</h2>
        <p class="hub-sub">${hi ? `${predObjAll.length} Objective + ${predSubjAll.length} Subjective • ${veryHighCnt} Very High Priority • ${learnedPred}/${predSubjAll.length} याद किए` : `${predObjAll.length} Objective + ${predSubjAll.length} Subjective • ${veryHighCnt} Very High Priority • ${learnedPred}/${predSubjAll.length} Learned`}</p>
        <div class="bseb-row" style="justify-content:center;margin:10px 0 0;">
          ${[['10', hi ? '10वीं मैट्रिक' : '10th Matric'], ['12', hi ? '12वीं इंटर' : '12th Inter'], ['all', hi ? 'दोनों' : 'Both']].map(([v, l]) => `<button class="pred-cls-pill ${boardCls === v ? 'active' : ''}" data-pcls="${v}">${l}</button>`).join('')}
        </div>
        <div class="hub-tabs hub-tabs-4">
          <button class="${boardSubTab === 'analysis' ? 'active' : ''}" data-ptab="analysis">📊 ${hi ? 'विश्लेषण' : 'Analysis'}</button>
          <button class="${boardSubTab === 'objective' ? 'active' : ''}" data-ptab="objective">⚡ ${hi ? 'Obj क्विज़' : 'Obj Quiz'}</button>
          <button class="${boardSubTab === 'subjective' ? 'active' : ''}" data-ptab="subjective">✍️ ${hi ? 'Subj Q&A' : 'Subj Q&A'}</button>
          <button class="${boardSubTab === 'paper' ? 'active' : ''}" data-ptab="paper">📄 ${hi ? 'पेपर PDF' : 'Paper PDF'}</button>
        </div>
      </div>
    `;

    let bodyHtml = '';

    if (boardSubTab === 'analysis') {
      const chBars = analysis.topChapters.map((c) => {
        const sm = SUB_META[c.sub] || SUB_META.math;
        const w = Math.max(12, Math.round((c.count / analysis.maxCh) * 100));
        return `
          <div class="pred-bar-row">
            <div class="pred-bar-top">
              <span><b style="color:${sm.color}">${esc(hi ? sm.hi : sm.en)}</b> • ${esc(c.ch)}</span>
              <span class="tabular">${c.count} PYQs</span>
            </div>
            <div class="sub-bar" style="height:8px;"><i style="width:${w}%;background:${sm.color}"></i></div>
          </div>
        `;
      }).join('');

      const covRows = analysis.subRows.map((r) => {
        const sm = SUB_META[r.sid] || SUB_META.math;
        return `
          <div class="pred-cov-row">
            <div class="pred-cov-sub">
              <span class="pred-dot" style="background:${sm.color}"></span>
              <b>${esc(hi ? sm.hi : sm.en)}</b>
            </div>
            <div class="pred-cov-nums tabular">
              <span class="cov-pill">${r.pyq} PYQ</span>
              <span class="cov-pill obj">+${r.predO} Obj</span>
              <span class="cov-pill subj">+${r.predS} Subj</span>
            </div>
          </div>
        `;
      }).join('');

      bodyHtml = `
        <div class="pred-note-box">
          <strong>${hi ? '📊 विश्लेषण नोट:' : '📊 Honest Prep Note:'}</strong>
          ${hi
            ? `हमने पिछले वर्षों के <b>${analysis.pyqCount} PYQs</b> की आवृत्ति (frequency) और छूटे हुए महत्वपूर्ण टॉपिक्स का विश्लेषण करके ये <b>${totalPred} संभावित 2027 प्रश्न</b> तैयार किए हैं। (यह स्मार्ट तैयारी सेट है, लीक पेपर नहीं।)`
            : `Built by analyzing <b>${analysis.pyqCount} previous-year questions (PYQs)</b> to target recurring high-weightage chapters &amp; syllabus gaps — producing <b>${totalPred} curated 2027 expected questions</b>. (Smart study set, not a leaked paper.)`}
        </div>

        <div class="pred-cta-pair">
          <button class="bseb-start-btn pred-start-btn" data-pquiz="all">⚡ ${hi ? `2027 संभावित क्विज़ (${Math.min(predQuizLen, predObjAll.length)} Qs)` : `Start 2027 Predicted Quiz (${Math.min(predQuizLen, predObjAll.length)} Qs)`}</button>
          <button class="btn btn-secondary" style="width:100%;" id="predGoPdfQuick">📄 ${hi ? 'संपूर्ण 2027 मॉडल पेपर PDF' : 'Open Full 2027 Model Paper PDF'}</button>
          <button class="btn btn-secondary" style="width:100%;" id="predAskDoubtBtn">💬 ${hi ? 'लाइव डाउट सॉल्वर खोलें' : 'Open Live Doubt Solver'}</button>
        </div>

        <div class="card mt-12">
          <div class="section-title" style="margin-bottom:8px;">🔥 ${hi ? 'सबसे ज़्यादा पूछे जाने वाले चैप्टर (PYQ Trend)' : 'Top Recurring Chapters (PYQ Trend)'}</div>
          ${chBars || `<p style="font-size:12.5px;color:var(--text-3)">No PYQ data</p>`}
        </div>

        <div class="card mt-12">
          <div class="section-title" style="margin-bottom:8px;">📚 ${hi ? 'विषय-वार PYQ बनाम 2027 Predicted' : 'Subject-wise PYQ vs 2027 Predicted'}</div>
          ${covRows}
        </div>
      `;
    } else if (boardSubTab === 'objective') {
      const subCards = subKeys.filter((k) => k !== 'all').map((sid) => {
        const sm = SUB_META[sid];
        const list = predObjAll.filter((q) => q.subject === sid);
        const subjCnt = predSubjAll.filter((s) => s.subject === sid).length;
        const vh = list.filter((q) => q.prob === 'Very High').length;
        const qTake = Math.min(predQuizLen, list.length);
        return `
          <div class="pred-sub-card" style="border-top:3px solid ${sm.color}">
            <div class="pred-sub-name" style="color:${sm.color}">${esc(hi ? sm.hi : sm.en)}</div>
            <div class="pred-sub-cnt">${list.length} Obj + ${subjCnt} Subj • ${vh} 🔥</div>
            <button class="btn-mini" style="width:100%;margin-top:6px;" data-pquiz="${esc(sid)}">${hi ? `क्विज़ (${qTake} Qs)` : `Quiz (${qTake} Qs)`}</button>
          </div>
        `;
      }).join('');

      const pTerm = predSearch.trim().toLowerCase();
      const filteredObj = predObjAll.filter((q) => {
        if (filterSub !== 'all' && q.subject !== filterSub) return false;
        if (pTerm) {
          const hay = `${q.ch || ''} ${q.q?.en || ''} ${q.q?.hi || ''}`.toLowerCase();
          if (!hay.includes(pTerm)) return false;
        }
        return true;
      });
      const visObj = filteredObj.slice(0, objKeyLimit);
      const letters = ['A', 'B', 'C', 'D'];

      bodyHtml = `
        <div class="card">
          <div class="flex-row flex-wrap" style="justify-content:space-between;gap:8px;margin-bottom:8px;">
            <div class="section-title">⚡ ${hi ? 'सभी विषयों की 2027 क्विज़ (100+100)' : '2027 Predicted Objective Quiz (100/Sub)'}</div>
            <div class="len-chips">
              ${[25, 50, 100].map((n) => `<button class="len-chip tabular ${predQuizLen === n ? 'active' : ''}" data-pqlen="${n}">${n} Qs</button>`).join('')}
            </div>
          </div>
          <button class="bseb-start-btn pred-start-btn" data-pquiz="all">🚀 ${hi ? `फुल 2027 Predicted क्विज़ शुरू करें (${Math.min(predQuizLen, predObjAll.length)} Qs)` : `Play Full 2027 Predicted Quiz (${Math.min(predQuizLen, predObjAll.length)} Qs)`}</button>
          <div class="pred-sub-grid">${subCards}</div>
        </div>

        <div class="card mt-12">
          <div class="flex-row" style="justify-content:space-between;margin-bottom:8px;">
            <div class="section-title">🗝 ${hi ? 'उत्तर कुंजी व व्याख्या' : 'Answer Key &amp; Explanations'}</div>
            <button class="btn btn-sm ${showAnsKey ? 'btn-primary' : 'btn-secondary'}" id="togglePredAnsKey">${showAnsKey ? (hi ? 'छिपाएँ' : 'Hide') : (hi ? 'सभी उत्तर देखें' : 'Show Key')}</button>
          </div>
          <input class="asgn-input" id="predSearchInput" style="margin-bottom:8px;" value="${esc(predSearch)}" placeholder="${hi ? '🔍 प्रश्न या विषय खोजें...' : '🔍 Search 2027 questions...'}" />
          <div class="bseb-row bseb-scroll">
            ${subKeys.map((k) => `<button class="bseb-chip ${filterSub === k ? 'active' : ''}" data-psub="${esc(k)}">${k === 'all' ? (hi ? 'सभी' : 'All') : esc(hi ? SUB_META[k].hi : SUB_META[k].en)}</button>`).join('')}
          </div>
          ${showAnsKey ? `
            <div style="font-size:11.5px;color:var(--text-3);font-weight:700;margin:6px 0;">${visObj.length} / ${filteredObj.length} ${hi ? 'उत्तर दिखाए गए' : 'answers shown'}</div>
            <div class="sq-list" style="margin-top:8px;">
              ${visObj.map((q, i) => {
                const sm = SUB_META[q.subject] || SUB_META.math;
                const opts = q.opts[state.lang] || q.opts.en;
                return `
                  <div class="pred-key-item">
                    <div class="subj-qa-meta">
                      <span class="q-tag" style="background:${sm.soft};color:${sm.color}">${esc(hi ? sm.hi : sm.en)}</span>
                      <span class="q-tag prob-${q.prob === 'Very High' ? 'vh' : 'h'}">${q.prob === 'Very High' ? '🔥 90%+' : '⭐ 80%+'}</span>
                      <span class="q-tag">${esc(q.pyqRef)}</span>
                    </div>
                    <div style="font-weight:800;font-size:13.5px;margin-bottom:4px;">Q${i + 1}. ${esc(q.q[state.lang])}</div>
                    <div style="font-size:12.5px;font-weight:800;color:var(--success);margin-bottom:3px;">✓ (${letters[q.ans]}) ${esc(opts[q.ans])}</div>
                    <div style="font-size:12px;color:var(--text-2);line-height:1.45;">${esc(q.exp[state.lang])}</div>
                  </div>
                `;
              }).join('')}
            </div>
            ${filteredObj.length > visObj.length ? `<button class="btn btn-secondary w-full mt-12" id="pMoreObjBtn">${hi ? `और उत्तर देखें (${filteredObj.length - visObj.length} बाकी)` : `Show More (${filteredObj.length - visObj.length} more)`}</button>` : ''}
          ` : `<p style="font-size:12.5px;color:var(--text-3);margin:8px 0 0;">${hi ? 'उत्तर देखने के लिए ऊपर "सभी उत्तर देखें" दबाएँ या पहले क्विज़ खेलें!' : 'Tap "Show Key" above to read answers & explanations, or practice in Quiz mode first!'}</p>`}
        </div>
      `;
    } else if (boardSubTab === 'subjective') {
      const pTerm = predSearch.trim().toLowerCase();
      const filteredSubj = predSubjAll.filter((s) => {
        if (filterSub !== 'all' && s.subject !== filterSub) return false;
        if (filterMarks === '2' && s.marks !== 2) return false;
        if (filterMarks === '5' && s.marks !== 5) return false;
        if (pTerm) {
          const hay = `${s.ch || ''} ${s.q?.en || ''} ${s.q?.hi || ''} ${s.a?.en || ''}`.toLowerCase();
          if (!hay.includes(pTerm)) return false;
        }
        return true;
      });
      const visSubj = filteredSubj.slice(0, subjLimit);

      const cards = visSubj.map((s) => {
        const sm = SUB_META[s.subject] || SUB_META.math;
        const isOpen = openSubjIds.has(s.id);
        const isLearned = state.learnedSubj.includes(s.id);
        const sid = esc(s.id);
        return `
          <div class="subj-qa-card ${isOpen ? 'open' : ''} ${isLearned ? 'learned' : ''}">
            <div class="subj-qa-meta">
              <span class="q-tag" style="background:${sm.soft};color:${sm.color}">${esc(hi ? sm.hi : sm.en)}</span>
              <span class="q-tag">Class ${esc(s.examClass)}</span>
              <span class="q-tag marks-${s.marks === 5 ? 5 : 2}">${s.marks} ${hi ? 'अंक' : 'Marks'}</span>
              <span class="q-tag prob-${s.prob === 'Very High' ? 'vh' : 'h'}">${s.prob === 'Very High' ? '🔥 Very High' : '⭐ High'}</span>
            </div>
            <div class="pred-pyq-ref">📌 ${esc(s.pyqRef)}</div>
            <button class="subj-qa-q" data-ptog="${sid}">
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
                  <button class="btn-mini ${isLearned ? 'done' : ''}" data-plearn="${sid}">
                    ${isLearned ? (hi ? '✓ याद हो गया (+15 XP)' : '✓ Learned (+15 XP)') : (hi ? '☆ इसे याद चिह्नित करें (+15 XP)' : '☆ Mark Learned (+15 XP)')}
                  </button>
                </div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      bodyHtml = `
        <div class="bseb-filter-box">
          <input class="asgn-input" id="predSearchInput" style="margin-bottom:8px;" value="${esc(predSearch)}" placeholder="${hi ? '🔍 2027 Subjective प्रश्न या उत्तर खोजें...' : '🔍 Search 2027 subjective Q&A...'}" />
          <div class="bseb-row bseb-scroll">
            ${subKeys.map((k) => `<button class="bseb-chip ${filterSub === k ? 'active' : ''}" data-psub="${esc(k)}">${k === 'all' ? (hi ? 'सभी विषय' : 'All Subjects') : esc(hi ? SUB_META[k].hi : SUB_META[k].en)}</button>`).join('')}
          </div>
          <div class="bseb-row">
            ${[['all', hi ? 'सभी' : 'All'], ['2', '2 Marks (Short)'], ['5', '5 Marks (Long)']].map(([v, l]) => `<button class="bseb-chip ${filterMarks === v ? 'active' : ''}" data-pmarks="${v}">${l}</button>`).join('')}
          </div>
          <div class="flex-row" style="justify-content:space-between;margin-top:6px;">
            <span style="font-size:12px;color:var(--text-3);font-weight:700;">${visSubj.length} / ${filteredSubj.length} ${hi ? 'प्रश्न' : 'predicted Q&A'}</span>
            <div class="flex-row">
              <button class="text-link-btn" id="pExpandAll">${hi ? 'सभी खोलें' : 'Show All'}</button>
              <button class="text-link-btn" id="pCollapseAll">${hi ? 'बंद करें' : 'Collapse'}</button>
            </div>
          </div>
        </div>
        <div class="sq-list">${cards || `<p style="text-align:center;color:var(--text-3);padding:20px;">No questions.</p>`}</div>
        ${filteredSubj.length > visSubj.length ? `<button class="btn btn-secondary w-full mt-12" id="pMoreSubjBtn">${hi ? `और प्रश्न देखें (${filteredSubj.length - visSubj.length} बाकी)` : `Show More (${filteredSubj.length - visSubj.length} more)`}</button>` : ''}
      `;
    } else {
      if (!subKeys.includes(paperSub)) paperSub = 'all';
      const pObj = predObjAll.filter((q) => paperSub === 'all' || q.subject === paperSub);
      const pSubj = predSubjAll.filter((s) => paperSub === 'all' || s.subject === paperSub);
      const totalMarks = pObj.length + pSubj.reduce((acc, s) => acc + s.marks, 0);
      bodyHtml = `
        <div class="pdf-card">
          <h3>📄 ${hi ? '2027 संभावित मॉडल पेपर (PDF)' : '2027 Predicted Model Paper (PDF)'}</h3>
          <p class="hub-sub" style="text-align:left;margin-bottom:12px;">${hi ? 'A4 प्रिंटेबल फॉर्मेट — किसी भी विषय का 100 Obj + 100 Subj (हल सहित) पेपर और Answer Key एक साथ!' : 'Clean A4 printable exam paper — 100 Obj + 100 Solved Subj per main subject with Answer Key!'}</p>

          <div class="pdf-lbl">${hi ? 'विषय चुनें' : 'Select Subject'}</div>
          <div class="bseb-row bseb-scroll">
            ${subKeys.map((k) => `<button class="bseb-chip ${paperSub === k ? 'active' : ''}" data-ppapersub="${esc(k)}">${k === 'all' ? (hi ? 'सभी विषय' : 'All Subjects') : esc(hi ? SUB_META[k].hi : SUB_META[k].en)}</button>`).join('')}
          </div>

          <div class="pdf-preview-stat">
            <span>📋 ${pObj.length} Obj + ${pSubj.length} Subj = ${totalMarks} Marks</span>
            <b>2027</b>
          </div>

          <div class="pdf-lbl">${hi ? 'भाषा चुनें' : 'Paper Language'}</div>
          <div class="bseb-row">
            ${[['both', 'EN + हिंदी'], ['hi', 'हिंदी only'], ['en', 'English only']].map(([v, l]) => `<button class="bseb-chip ${paperLang === v ? 'active' : ''}" data-plang="${v}">${l}</button>`).join('')}
          </div>

          <div class="setting-row" style="border-bottom:none;padding:8px 0 12px;">
            <strong style="font-size:13.5px;">${hi ? 'उत्तर कुंजी व आदर्श उत्तर शामिल करें' : 'Include Answer Key & Model Answers'}</strong>
            <button class="switch ${paperWithAns ? 'on' : ''}" id="pAnsSwitch" aria-label="Include answers"></button>
          </div>

          <button class="bseb-start-btn pred-start-btn" id="pOpenPdfBtn">🖨️ ${hi ? 'A4 PDF Preview / Save PDF' : 'Open Print Preview / Save PDF'}</button>
          <button class="btn btn-secondary" style="width:100%;margin-top:9px;" id="pDownloadHtmlBtn">⬇ ${hi ? 'Printable Paper (.html) डाउनलोड करें' : 'Download Printable Paper (.html)'}</button>
          <button class="btn btn-primary" style="width:100%;margin-top:9px;" id="pLaunchOmrBtn">🔘 ${hi ? '2027 OMR मॉक परीक्षा दें (50% नियम)' : 'Take 2027 OMR Mock (50% Choice Rule)'}</button>
        </div>
      `;
    }

    panel.innerHTML = heroHtml + bodyHtml;

    panel.querySelectorAll('[data-pcls]').forEach((b) => {
      b.onclick = () => { boardCls = b.dataset.pcls; objKeyLimit = 40; subjLimit = 40; playTone('click'); renderPred2027Board(ctx); };
    });
    panel.querySelectorAll('[data-ptab]').forEach((b) => {
      b.onclick = () => { boardSubTab = b.dataset.ptab; playTone('click'); renderPred2027Board(ctx); };
    });
    panel.querySelectorAll('[data-pqlen]').forEach((b) => {
      b.onclick = () => { predQuizLen = Number(b.dataset.pqlen) || 50; playTone('click'); renderPred2027Board(ctx); };
    });
    panel.querySelectorAll('[data-pquiz]').forEach((b) => {
      b.onclick = () => {
        const sub = b.dataset.pquiz;
        startQuiz({
          type: 'pred2027',
          cls: boardCls === '10' ? 10 : boardCls === '12' ? 12 : state.selectedClass,
          count: predQuizLen,
          mode: state.mode,
          bsebClsFilter: boardCls,
          bsebSubFilter: sub
        });
      };
    });
    const psi = document.getElementById('predSearchInput');
    if (psi) {
      psi.oninput = (e) => {
        const pos = e.target.selectionStart;
        predSearch = e.target.value;
        objKeyLimit = 40;
        subjLimit = 40;
        renderPred2027Board(ctx);
        const el = document.getElementById('predSearchInput');
        if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (err) {} }
      };
    }
    const pmob = document.getElementById('pMoreObjBtn');
    if (pmob) pmob.onclick = () => { objKeyLimit += 40; renderPred2027Board(ctx); };
    const pmsb = document.getElementById('pMoreSubjBtn');
    if (pmsb) pmsb.onclick = () => { subjLimit += 40; renderPred2027Board(ctx); };
    panel.querySelectorAll('[data-ppapersub]').forEach((b) => {
      b.onclick = () => { paperSub = b.dataset.ppapersub; playTone('click'); renderPred2027Board(ctx); };
    });
    panel.querySelectorAll('[data-psub]').forEach((b) => {
      b.onclick = () => { filterSub = b.dataset.psub; objKeyLimit = 40; subjLimit = 40; playTone('click'); renderPred2027Board(ctx); };
    });
    panel.querySelectorAll('[data-pmarks]').forEach((b) => {
      b.onclick = () => { filterMarks = b.dataset.pmarks; subjLimit = 40; playTone('click'); renderPred2027Board(ctx); };
    });
    const pgp = document.getElementById('predGoPdfQuick');
    if (pgp) pgp.onclick = () => { boardSubTab = 'paper'; playTone('click'); renderPred2027Board(ctx); };
    const pad = document.getElementById('predAskDoubtBtn');
    if (pad && root.VIDYA_DOUBT_SOLVER) pad.onclick = () => root.VIDYA_DOUBT_SOLVER.openDoubtSolver(ctx);
    const tak = document.getElementById('togglePredAnsKey');
    if (tak) tak.onclick = () => { showAnsKey = !showAnsKey; playTone('click'); renderPred2027Board(ctx); };
    panel.querySelectorAll('[data-ptog]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.ptog;
        if (openSubjIds.has(id)) openSubjIds.delete(id); else openSubjIds.add(id);
        playTone('click');
        renderPred2027Board(ctx);
      };
    });
    panel.querySelectorAll('[data-plearn]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.plearn;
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
        renderPred2027Board(ctx);
      };
    });
    const ea = document.getElementById('pExpandAll');
    if (ea) ea.onclick = () => {
      predSubjAll.filter((s) => (filterSub === 'all' || s.subject === filterSub) && (filterMarks === 'all' || String(s.marks) === filterMarks))
        .slice(0, subjLimit)
        .forEach((s) => openSubjIds.add(s.id));
      renderPred2027Board(ctx);
    };
    const ca = document.getElementById('pCollapseAll');
    if (ca) ca.onclick = () => { openSubjIds.clear(); renderPred2027Board(ctx); };
    panel.querySelectorAll('[data-plang]').forEach((b) => {
      b.onclick = () => { paperLang = b.dataset.plang; playTone('click'); renderPred2027Board(ctx); };
    });
    const pas = document.getElementById('pAnsSwitch');
    if (pas) pas.onclick = () => { paperWithAns = !paperWithAns; renderPred2027Board(ctx); };
    const pop = document.getElementById('pOpenPdfBtn');
    if (pop) pop.onclick = () => openPaperPreview(state, showToast);
    const pdh = document.getElementById('pDownloadHtmlBtn');
    if (pdh) pdh.onclick = () => downloadPaperFile(state, showToast);
    const plo = document.getElementById('pLaunchOmrBtn');
    if (plo) plo.onclick = () => {
      if (root.VIDYA_BSEB_FEATURES && root.VIDYA_BSEB_FEATURES.openHubSubTab) {
        root.VIDYA_BSEB_FEATURES.openHubSubTab('omr', { omrCls: boardCls, omrGuessOnly: true });
      }
      ctx.goTab('bseb');
    };
  }

  root.VIDYA_PRED_2027_BOARD = {
    getPredObj,
    getPredSubj,
    computePyqAnalysis,
    renderPred2027Board
  };
})(typeof window !== 'undefined' ? window : globalThis);
