/* VidyaStreak Class 1–12 Question Papers Hub (120 Model Sets + Subject Papers + Custom Admin Papers)
 * Integrates 12,000+ MCQs and 1,000+ Solved Subjective Q&As with Quiz, Timed Exam & PDF Paper Preview.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const SUB_INFO = {
    math: { en: 'Mathematics', hi: 'गणित', color: '#4F46E5' },
    physics: { en: 'Physics', hi: 'भौतिकी', color: '#7C3AED' },
    chemistry: { en: 'Chemistry', hi: 'रसायन विज्ञान', color: '#059669' },
    biology: { en: 'Biology', hi: 'जीव विज्ञान', color: '#E11D48' },
    gk: { en: 'GK / Social Sci', hi: 'सामान्य ज्ञान / SST', color: '#0D9488' },
    hindi: { en: 'Hindi', hi: 'हिंदी', color: '#EA580C' },
    english: { en: 'English', hi: 'अंग्रेज़ी', color: '#2563EB' },
    sanskrit: { en: 'Sanskrit', hi: 'संस्कृत', color: '#D97706' }
  };

  function getAllMcqs(state) {
    const raw = []
      .concat(root.VIDYA_BANK_1TO12 || [])
      .concat(root.VIDYA_CORE || [])
      .concat(root.VIDYA_SCIENCE || [])
      .concat((root.VIDYA_MATH && root.VIDYA_MATH.MATH_CURATED) || [])
      .concat(root.VIDYA_BSEB_10 || [])
      .concat(root.VIDYA_BSEB_12 || [])
      .concat(root.VIDYA_BSEB_2027 || [])
      .concat(root.VIDYA_BSEB_EXTRA_OBJ || [])
      .concat(root.VIDYA_BSEB_PRED_OBJ || [])
      .concat(root.VIDYA_BSEB_2027_SUPER_OBJ || [])
      .concat(root.VIDYA_BSEB_PRED_100_OBJ || [])
      .concat(root.VIDYA_BSEB_PYQ_UPDATE || [])
      .concat((state && Array.isArray(state.adminQuestions)) ? state.adminQuestions : []);
    return root.VIDYA_SMART_Q ? root.VIDYA_SMART_Q.dedupePool(raw, state && state.disabledQIds) : raw;
  }

  function getAllSubj(state) {
    const base = root.VIDYA_BSEB_FEATURES ? root.VIDYA_BSEB_FEATURES.getSubjBank() : [];
    const custom = (state && Array.isArray(state.adminSubjQuestions)) ? state.adminSubjQuestions : [];
    const disabled = new Set((state && Array.isArray(state.disabledQIds)) ? state.disabledQIds : []);
    return base.concat(custom).filter((s) => s && s.id && !disabled.has(s.id));
  }

  function getPapersForClass(cls, state) {
    const c = Number(cls) || 8;
    const allMcqs = getAllMcqs(state);
    const allSubj = getAllSubj(state);
    const clsBank = (root.VIDYA_BANK_1TO12 || []).filter((q) => Number(q.examClass) === c);
    const clsSubj = allSubj.filter((s) => Number(s.examClass) === c);
    const papers = [];

    // 1. Custom Admin Papers for this class (or all classes)
    const customPapers = (state && Array.isArray(state.adminPapers)) ? state.adminPapers : [];
    customPapers.forEach((p) => {
      if (Number(p.cls) !== c && p.cls !== 'all') return;
      const pool = allMcqs.filter((q) => (p.cls === 'all' || Number(q.examClass) === c) && (p.subject === 'all' || q.subject === p.subject));
      const mcqs = pool.slice(0, Math.min(pool.length, Number(p.mcqCount) || 25));
      const subjs = clsSubj.filter((s) => p.subject === 'all' || s.subject === p.subject).slice(0, Number(p.subjCount) || 5);
      papers.push({
        id: p.id,
        kind: 'custom',
        cls: c,
        subject: p.subject || 'all',
        title: { en: p.title, hi: p.title },
        subtitle: { en: `Admin Custom Paper • ${p.mins || 30} min`, hi: `एडमिन कस्टम पेपर • ${p.mins || 30} मिनट` },
        mcqs,
        subjs
      });
    });

    // 2. 10 Full-Syllabus Model Question Papers (100 MCQs + Solved Subjective Qs each)
    const examNamesEn = [
      'Annual Model Paper Set 1', 'Annual Model Paper Set 2', 'Half-Yearly Exam Paper',
      'Pre-Board / Mastery Set 4', 'Full Syllabus Paper Set 5', 'Practice Question Paper 6',
      'Revision Model Paper 7', 'High-Yield Exam Set 8', 'Board Pattern Paper 9', 'Final Mega Paper Set 10'
    ];
    const examNamesHi = [
      'वार्षिक मॉडल पेपर सेट 1', 'वार्षिक मॉडल पेपर सेट 2', 'अर्धवार्षिक परीक्षा पेपर',
      'प्री-बोर्ड / मास्टरी सेट 4', 'पूर्ण पाठ्यक्रम पेपर सेट 5', 'अभ्यास प्रश्न-पत्र सेट 6',
      'रिवीज़न मॉडल पेपर 7', 'हाई-यील्ड परीक्षा सेट 8', 'बोर्ड पैटर्न पेपर 9', 'फाइनल मेगा पेपर सेट 10'
    ];

    for (let setNo = 1; setNo <= 10; setNo++) {
      const mcqs = clsBank.filter((q) => q.paperSet === setNo);
      const subjStart = ((setNo - 1) * 6) % Math.max(1, clsSubj.length);
      const subjs = [];
      for (let j = 0; j < Math.min(8, clsSubj.length); j++) {
        subjs.push(clsSubj[(subjStart + j) % clsSubj.length]);
      }
      papers.push({
        id: `qp_c${c}_set${setNo}`,
        kind: 'model',
        cls: c,
        subject: 'all',
        title: { en: `Class ${c} — ${examNamesEn[setNo - 1]}`, hi: `कक्षा ${c} — ${examNamesHi[setNo - 1]}` },
        subtitle: {
          en: `100 MCQs + ${subjs.length} Solved Subjective Q&A`,
          hi: `100 MCQ + ${subjs.length} हल सहित विषयनिष्ठ प्रश्न`
        },
        mcqs,
        subjs
      });
    }

    // 3. Subject-wise Question Papers for Class c
    const subKeys = c <= 5
      ? ['math', 'gk', 'english', 'hindi', 'physics', 'chemistry', 'biology']
      : c <= 10
        ? ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english', 'sanskrit']
        : ['math', 'physics', 'chemistry', 'biology', 'gk', 'english', 'hindi'];

    subKeys.forEach((sid) => {
      const sm = SUB_INFO[sid] || { en: sid, hi: sid };
      const subMcqs = allMcqs.filter((q) => (Number(q.examClass) === c || (!q.examClass && q.subject === sid)) && q.subject === sid).slice(0, 60);
      const subSubjs = clsSubj.filter((s) => s.subject === sid).slice(0, 10);
      if (subMcqs.length > 0) {
        papers.push({
          id: `qp_c${c}_sub_${sid}`,
          kind: 'subject',
          cls: c,
          subject: sid,
          title: { en: `Class ${c} ${sm.en} Question Paper`, hi: `कक्षा ${c} ${sm.hi} प्रश्न-पत्र` },
          subtitle: {
            en: `${subMcqs.length} MCQs + ${subSubjs.length} Solved Subjective Q&A`,
            hi: `${subMcqs.length} MCQ + ${subSubjs.length} हल सहित उत्तर`
          },
          mcqs: subMcqs,
          subjs: subSubjs
        });
      }
    });

    return papers;
  }

  function buildSolvedPaperPrintHtml(paper, state, withAnswers) {
    const profile = (state && state.profile) || {};
    const stuName = profile.name ? esc(profile.name) : 'Student';
    const letters = ['A', 'B', 'C', 'D'];
    const totalMarks = paper.mcqs.length + paper.subjs.reduce((a, s) => a + (Number(s.marks) || 2), 0);
    const shortS = paper.subjs.filter((s) => Number(s.marks) !== 5);
    const longS = paper.subjs.filter((s) => Number(s.marks) === 5);
    const lang = state.lang === 'hi' ? 'hi' : 'en';

    const objHtml = paper.mcqs.length ? `
      <section class="pp-sec">
        <h2>Section A — Objective Questions (${paper.mcqs.length} × 1 = ${paper.mcqs.length} Marks)</h2>
        ${paper.mcqs.map((q, i) => `
          <div class="pp-q-item">
            <div class="pp-q-head">
              <span class="pp-q-num">Q${i + 1}.</span>
              <span class="pp-q-meta">${esc(SUB_INFO[q.subject]?.en || q.subject)} • ${esc(q.ch || '')}</span>
            </div>
            <div class="pp-q-en">${esc(q.q.en)}</div>
            <div class="pp-q-hi">${esc(q.q.hi)}</div>
            <div class="pp-opts">
              ${[0, 1, 2, 3].map((k) => {
                const oe = (q.opts.en && q.opts.en[k]) || '';
                const oh = (q.opts.hi && q.opts.hi[k]) || oe;
                const txt = lang === 'hi' ? oh : (oh !== oe ? `${oe} / ${oh}` : oe);
                const isAns = withAnswers && k === q.ans;
                return `<div class="pp-opt ${isAns ? 'ans' : ''}"><b>(${letters[k]})</b> ${esc(txt)}${isAns ? ' ✓' : ''}</div>`;
              }).join('')}
            </div>
            ${withAnswers ? `<div class="pp-exp"><strong>Ans: (${letters[q.ans]})</strong> — ${esc(q.exp[lang] || q.exp.en)}</div>` : ''}
          </div>
        `).join('')}
      </section>
    ` : '';

    const renderSubjBlock = (list, heading, marks) => !list.length ? '' : `
      <section class="pp-sec">
        <h2>${esc(heading)} (${list.length} × ${marks} = ${list.length * marks} Marks)</h2>
        ${list.map((s, i) => `
          <div class="pp-q-item">
            <div class="pp-q-head">
              <span class="pp-q-num">Q${i + 1}.</span>
              <span class="pp-q-meta">${esc(SUB_INFO[s.subject]?.en || s.subject)} • ${s.marks} Marks</span>
            </div>
            <div class="pp-q-en">${esc(s.q.en)}</div>
            <div class="pp-q-hi">${esc(s.q.hi)}</div>
            ${withAnswers ? `
              <div class="pp-model-ans">
                <div class="pp-ans-lbl">Solved Answer / हल सहित उत्तर:</div>
                <p style="white-space:pre-line">${esc(s.a.en)}</p>
                <p style="white-space:pre-line;color:#334155">${esc(s.a.hi)}</p>
              </div>
            ` : '<div class="pp-ans-lines"></div>'}
          </div>
        `).join('')}
      </section>
    `;

    return `
      <div class="pp-head">
        <div class="pp-brand-line">VidyaStreak • Class 1–12 Question Paper &amp; Solved Answers</div>
        <h1>${esc(paper.title.en)}</h1>
        <div class="pp-hi-sub">${esc(paper.title.hi)}</div>
        <div class="pp-meta-bar">
          <span>Class: ${paper.cls}</span>
          <span>Full Marks: ${totalMarks}</span>
          <span>Objective: ${paper.mcqs.length} | Subjective: ${paper.subjs.length}</span>
          <span>Student: ${stuName}</span>
        </div>
      </div>
      ${objHtml}
      ${renderSubjBlock(shortS, 'Section B — Short Answer Type Questions (Solved)', 2)}
      ${renderSubjBlock(longS, 'Section C — Long Answer Type Questions (Solved)', 5)}
    `;
  }

  function openQuestionPapers(ctx, opts) {
    const { state, showToast, playTone, startCustomQuiz } = ctx;
    let selCls = (opts && opts.cls) ? Number(opts.cls) : (state.selectedClass || 8);
    let filterKind = (opts && opts.kind) || 'all'; // 'all' | 'model' | 'subject' | 'custom'
    let quizLenChoice = 25;
    let previewPaper = null;
    let previewAnswers = true;

    let ov = document.getElementById('papersOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'papersOverlay';
      ov.className = 'quiz-overlay ol-overlay';
      document.body.appendChild(ov);
    }

    const close = () => {
      ov.classList.remove('open');
      if (ctx.renderActiveTab) ctx.renderActiveTab();
    };

    const render = () => {
      const hi = state.lang === 'hi';
      const papers = getPapersForClass(selCls, state);
      const filtered = papers.filter((p) => filterKind === 'all' || p.kind === filterKind);
      const seenSet = new Set(Array.isArray(state.seenIds) ? state.seenIds : []);

      if (previewPaper) {
        const htmlContent = buildSolvedPaperPrintHtml(previewPaper, state, previewAnswers);
        ov.innerHTML = `
          <div class="quiz-header">
            <button class="icon-btn" id="qpBackBtn" aria-label="Back">←</button>
            <div class="quiz-header-center">
              <div class="quiz-title-text">${esc(previewPaper.title[state.lang] || previewPaper.title.en)}</div>
              <div class="quiz-prog-text">${previewPaper.mcqs.length} MCQs + ${previewPaper.subjs.length} Solved Subj</div>
            </div>
            <button class="btn btn-primary btn-sm" id="qpPrintBtn">🖨️ PDF</button>
          </div>
          <div class="quiz-scroll">
            <div class="quiz-inner">
              <div class="card mb-10 flex-row flex-wrap" style="justify-content:space-between;padding:10px 12px;">
                <label class="asgn-check-lbl">
                  <input type="checkbox" id="qpAnsToggle" ${previewAnswers ? 'checked' : ''} />
                  <span>${hi ? 'उत्तर कुंजी व हल दिखाएँ' : 'Show Answer Key & Solved Answers'}</span>
                </label>
                <div class="flex-row">
                  <button class="btn btn-primary btn-sm" id="qpPlayNowBtn">▶ ${hi ? 'क्विज़ खेलें' : 'Play Quiz'}</button>
                </div>
              </div>
              <div class="print-preview-sheet" style="padding:14px;">${htmlContent}</div>
            </div>
          </div>
        `;
        document.getElementById('qpBackBtn').onclick = () => { previewPaper = null; render(); };
        document.getElementById('qpAnsToggle').onchange = (e) => { previewAnswers = !!e.target.checked; render(); };
        document.getElementById('qpPrintBtn').onclick = () => {
          if (root.VIDYA_BSEB_FEATURES) {
            root.VIDYA_BSEB_FEATURES.openPrintPreviewModal(htmlContent, previewPaper.title.en, state, showToast);
          }
        };
        document.getElementById('qpPlayNowBtn').onclick = () => {
          if (typeof startCustomQuiz === 'function') {
            ov.classList.remove('open');
            startCustomQuiz({
              title: previewPaper.title,
              cls: previewPaper.cls,
              mode: state.mode,
              questions: previewPaper.mcqs.slice(0, Math.min(previewPaper.mcqs.length, quizLenChoice))
            });
          }
        };
        return;
      }

      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="qpCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">📄 ${hi ? 'कक्षा 1–12 प्रश्न-पत्र व क्विज़' : 'Class 1–12 Question Papers + Quiz'}</div>
            <div class="quiz-prog-text">${hi ? `कक्षा ${selCls} • 1,000+ प्रश्न • 10 मॉडल सेट + विषय पेपर` : `Class ${selCls} • 1,000+ Qs • 10 Model Sets + Subject Papers`}</div>
          </div>
          <span class="q-tag" style="background:var(--primary-soft);color:var(--primary)">${filtered.length} ${hi ? 'पेपर' : 'Sets'}</span>
        </div>

        <div class="quiz-scroll">
          <div class="quiz-inner">
            <div class="class-strip" style="margin-bottom:8px;">
              ${Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `
                <button class="class-pill ${c === selCls ? 'active' : ''}" data-qp-cls="${c}">
                  ${hi ? `कक्षा ${c}` : `Class ${c}`}
                </button>
              `).join('')}
            </div>

            <div class="card mb-10" style="padding:11px 12px;">
              <div class="flex-row flex-wrap" style="justify-content:space-between;gap:8px;">
                <div class="bseb-row" style="margin:0;">
                  ${[
                    ['all', hi ? 'सभी पेपर' : 'All'],
                    ['model', hi ? 'मॉडल सेट (10)' : 'Model Sets (10)'],
                    ['subject', hi ? 'विषय पेपर' : 'Subject Papers'],
                    ['custom', hi ? 'एडमिन कस्टम' : 'Admin Custom']
                  ].map(([k, l]) => `<button class="bseb-chip ${filterKind === k ? 'active' : ''}" data-qp-kind="${k}">${l}</button>`).join('')}
                </div>
                <div class="len-chips">
                  ${[20, 25, 50, 100].map((n) => `<button class="len-chip tabular ${quizLenChoice === n ? 'active' : ''}" data-qp-len="${n}">${n} Qs</button>`).join('')}
                </div>
              </div>
            </div>

            <div class="ol-pack-list">
              ${filtered.map((p) => {
                const unseen = p.mcqs.filter((q) => !seenSet.has(q.id)).length;
                const sm = SUB_INFO[p.subject];
                const badgeColor = sm ? sm.color : '#4F46E5';
                return `
                  <div class="card ol-pack-card" style="margin-bottom:0;">
                    <div class="ol-pack-top">
                      <div class="ol-pack-ico" style="background:${badgeColor}1f;color:${badgeColor}">${p.kind === 'custom' ? '🛡️' : p.kind === 'model' ? '📋' : '📘'}</div>
                      <div style="flex:1;min-width:0;">
                        <div class="ol-pack-tags">
                          <span class="q-tag" style="background:${badgeColor}1f;color:${badgeColor}">${p.kind === 'model' ? (hi ? 'मॉडल पेपर' : 'Model Paper') : p.kind === 'custom' ? (hi ? 'कस्टम' : 'Custom') : esc(sm ? sm[state.lang] : p.subject)}</span>
                          <span class="q-tag tabular">${p.mcqs.length} MCQ • ${p.subjs.length} Subj</span>
                          <span class="smart-pill fresh tabular">${hi ? `नए: ${unseen}` : `Unseen: ${unseen}`}</span>
                        </div>
                        <div class="ol-pack-title">${esc(p.title[state.lang] || p.title.en)}</div>
                        <div class="ol-pack-desc">${esc(p.subtitle[state.lang] || p.subtitle.en)}</div>
                      </div>
                    </div>
                    <div class="flex-row flex-wrap mt-8">
                      <button class="btn btn-primary btn-sm" data-qp-play="${esc(p.id)}:practice">▶ ${hi ? 'क्विज़' : 'Quiz'}</button>
                      <button class="btn btn-secondary btn-sm" data-qp-play="${esc(p.id)}:test">⏱ ${hi ? 'टेस्ट' : 'Timed Test'}</button>
                      <button class="btn btn-secondary btn-sm" data-qp-view="${esc(p.id)}">📄 ${hi ? 'पेपर + हल' : 'Paper + Solve'}</button>
                    </div>
                  </div>
                `;
              }).join('') || `<div class="card empty-state">${hi ? 'इस श्रेणी में कोई कस्टम पेपर नहीं है। Admin Panel से बनाएँ!' : 'No custom papers yet. Create one in Admin Panel!'}</div>`}
            </div>
          </div>
        </div>
      `;

      document.getElementById('qpCloseBtn').onclick = close;
      ov.querySelectorAll('[data-qp-cls]').forEach((b) => {
        b.onclick = () => { selCls = Number(b.dataset.qpCls); playTone('click'); render(); };
      });
      ov.querySelectorAll('[data-qp-kind]').forEach((b) => {
        b.onclick = () => { filterKind = b.dataset.qpKind; playTone('click'); render(); };
      });
      ov.querySelectorAll('[data-qp-len]').forEach((b) => {
        b.onclick = () => { quizLenChoice = Number(b.dataset.qpLen); playTone('click'); render(); };
      });
      ov.querySelectorAll('[data-qp-view]').forEach((b) => {
        b.onclick = () => {
          const found = filtered.find((x) => x.id === b.dataset.qpView);
          if (found) { previewPaper = found; playTone('click'); render(); }
        };
      });
      ov.querySelectorAll('[data-qp-play]').forEach((b) => {
        b.onclick = () => {
          const [pid, mode] = b.dataset.qpPlay.split(':');
          const found = filtered.find((x) => x.id === pid);
          if (!found || !found.mcqs.length) {
            showToast(hi ? 'इस पेपर में प्रश्न उपलब्ध नहीं हैं।' : 'No questions in this paper.');
            return;
          }
          const take = Math.min(quizLenChoice, found.mcqs.length);
          // Pick unseen first within this exact Question Paper!
          const picked = root.VIDYA_SMART_Q
            ? root.VIDYA_SMART_Q.pickQuestions(found.mcqs, take, state, { autoFill: false, includeWrong: false })
            : found.mcqs.slice(0, take);
          ov.classList.remove('open');
          if (typeof startCustomQuiz === 'function') {
            startCustomQuiz({
              title: found.title,
              cls: found.cls,
              mode: mode === 'test' ? 'test' : 'practice',
              questions: picked
            });
          }
        };
      });
      const activePill = ov.querySelector('.class-pill.active');
      if (activePill) activePill.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
    };

    ov.classList.add('open');
    render();
  }

  root.VIDYA_PAPERS = {
    getPapersForClass,
    openQuestionPapers,
    getAllMcqs,
    getAllSubj
  };
})(typeof window !== 'undefined' ? window : globalThis);
