/* VidyaStreak Admin Panel (PIN-Protected Content, Question Papers, Subjective Q&A, Tickets & Diagnostics)
 * 100% offline-first, CSP-safe (zero eval/inline handlers), bilingual EN/HI.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hashPinFallback(pin, salt) {
    const input = `${salt}|vidya_admin_v1|${pin}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 ^= ch; h1 = Math.imul(h1, 16777619) >>> 0;
      h2 ^= (ch + i); h2 = Math.imul(h2, 2246822519) >>> 0;
    }
    return `adm_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
  }

  async function hashAdminPin(pin, salt) {
    try {
      if (root.crypto && root.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const enc = new TextEncoder().encode(`${salt}|vidya_admin_v1|${pin}`);
        const buf = await root.crypto.subtle.digest('SHA-256', enc);
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}
    return hashPinFallback(pin, salt);
  }

  function ensureAdminCfg(state) {
    if (!state.adminCfg || typeof state.adminCfg !== 'object') {
      state.adminCfg = { pinEnabled: true, pinSalt: '', pinHash: '', customPinSet: false };
    }
    if (!Array.isArray(state.adminQuestions)) state.adminQuestions = [];
    if (!Array.isArray(state.adminSubjQuestions)) state.adminSubjQuestions = [];
    if (!Array.isArray(state.adminPapers)) state.adminPapers = [];
    if (!Array.isArray(state.disabledQIds)) state.disabledQIds = [];
    if (!state.supportContact || typeof state.supportContact !== 'object') {
      state.supportContact = { email: 'kumarshankar87099@gmail.com', whatsapp: '' };
    }
    return state.adminCfg;
  }

  const SUBS = [
    ['math', 'Math / गणित'],
    ['physics', 'Physics / भौतिकी'],
    ['chemistry', 'Chemistry / रसायन'],
    ['biology', 'Biology / जीव वि.'],
    ['gk', 'GK / SST'],
    ['english', 'English / अंग्रेज़ी'],
    ['hindi', 'Hindi / हिंदी'],
    ['sanskrit', 'Sanskrit / संस्कृत']
  ];

  let adminUnlockedSession = false;

  function openAdminPanel(ctx) {
    const { state, saveState, showToast, playTone, applyThemeAndLang, renderActiveTab } = ctx;
    ensureAdminCfg(state);

    let ov = document.getElementById('adminOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'adminOverlay';
      ov.className = 'quiz-overlay admin-overlay';
      document.body.appendChild(ov);
    }

    let tab = 'dash'; // 'dash' | 'questions' | 'papers' | 'tickets' | 'security'
    let qSubMode = 'add_mcq'; // 'add_mcq' | 'add_subj' | 'browse' | 'bulk'
    let browseCls = 'all';
    let browseSub = 'all';
    let browseSearch = '';
    let editingMcqId = null;
    let editingSubjId = null;
    let ticketFilter = 'all'; // 'all' | 'open' | 'resolved'
    let pinErr = '';

    const close = () => {
      ov.classList.remove('open');
      if (renderActiveTab) renderActiveTab();
    };

    const getMcqsRaw = () => {
      const base = root.VIDYA_PAPERS
        ? []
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
            .concat(root.VIDYA_BSEB_PYQ_UPDATE || [])
        : [];
      return (state.adminQuestions || []).concat(base);
    };

    const getSubjsRaw = () => {
      const base = root.VIDYA_BSEB_FEATURES ? root.VIDYA_BSEB_FEATURES.getSubjBank() : [];
      return (state.adminSubjQuestions || []).concat(base);
    };

    const renderLockScreen = () => {
      const hi = state.lang === 'hi';
      const cfg = ensureAdminCfg(state);
      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="admCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">🛡️ ${hi ? 'एडमिन पैनल लॉक' : 'Admin Panel Access'}</div>
            <div class="quiz-prog-text">${hi ? 'शिक्षक व ऐप प्रबंधन केंद्र' : 'Content, Papers & App Control'}</div>
          </div>
          <span></span>
        </div>
        <div class="quiz-scroll">
          <div class="quiz-inner" style="max-width:440px;margin-top:20px;">
            <div class="card" style="padding:20px;text-align:center;">
              <div style="font-size:40px;margin-bottom:8px;">🛡️</div>
              <h3 style="margin:0 0 6px;font-size:18px;font-weight:900;">${hi ? 'एडमिन पिन डालें' : 'Enter Admin PIN'}</h3>
              <p style="margin:0 0 14px;font-size:12.5px;color:var(--text-3);">
                ${cfg.customPinSet
                  ? (hi ? 'अपना कस्टम एडमिन पिन दर्ज करें।' : 'Enter your custom Admin PIN to continue.')
                  : (hi ? 'डिफ़ॉल्ट एडमिन पिन: <strong>2027</strong> (अंदर जाकर बदल सकते हैं)' : 'Default Admin PIN: <strong>2027</strong> (can be changed inside)')}
              </p>
              <input class="asgn-input" id="admPinInput" type="password" inputmode="numeric" maxlength="20" placeholder="${hi ? 'पिन लिखें (उदा. 2027)' : 'Enter PIN (e.g. 2027)'}" style="text-align:center;font-size:18px;letter-spacing:0.15em;" />
              ${pinErr ? `<div class="login-status err mt-8">${esc(pinErr)}</div>` : ''}
              <button class="btn btn-primary w-full mt-12" id="admUnlockBtn">🔓 ${hi ? 'एडमिन पैनल खोलें' : 'Unlock Admin Panel'}</button>
              ${!cfg.customPinSet ? `<button class="btn btn-secondary btn-sm w-full mt-8" id="admQuickUnlockBtn">⚡ ${hi ? 'डिफ़ॉल्ट पिन (2027) से तुरंत खोलें' : 'Quick Unlock (Default 2027)'}</button>` : ''}
            </div>
          </div>
        </div>
      `;
      document.getElementById('admCloseBtn').onclick = close;
      const tryUnlock = async (val) => {
        const pin = String(val || '').trim();
        if (!pin) {
          pinErr = hi ? 'कृपया पिन दर्ज करें।' : 'Please enter PIN.';
          renderLockScreen();
          return;
        }
        if (!cfg.customPinSet) {
          if (pin === '2027') {
            adminUnlockedSession = true;
            pinErr = '';
            playTone('correct');
            render();
          } else {
            pinErr = hi ? 'गलत पिन! डिफ़ॉल्ट पिन 2027 है।' : 'Incorrect PIN! Default PIN is 2027.';
            playTone('wrong');
            renderLockScreen();
          }
          return;
        }
        const h = await hashAdminPin(pin, cfg.pinSalt);
        if (h === cfg.pinHash) {
          adminUnlockedSession = true;
          pinErr = '';
          playTone('correct');
          render();
        } else {
          pinErr = hi ? 'गलत एडमिन पिन!' : 'Incorrect Admin PIN!';
          playTone('wrong');
          renderLockScreen();
        }
      };
      document.getElementById('admUnlockBtn').onclick = () => tryUnlock(document.getElementById('admPinInput').value);
      const pinEl = document.getElementById('admPinInput');
      pinEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(pinEl.value); });
      const qb = document.getElementById('admQuickUnlockBtn');
      if (qb) qb.onclick = () => tryUnlock('2027');
      setTimeout(() => { if (pinEl) pinEl.focus(); }, 60);
    };

    const render = () => {
      const hi = state.lang === 'hi';
      const cfg = ensureAdminCfg(state);
      if (cfg.pinEnabled && !adminUnlockedSession) {
        renderLockScreen();
        return;
      }

      const allMcqs = getMcqsRaw();
      const allSubjs = getSubjsRaw();
      const disabledSet = new Set(state.disabledQIds || []);
      const seenCount = Array.isArray(state.seenIds) ? state.seenIds.length : 0;
      const openTickets = (state.supportTickets || []).filter((t) => t && t.status !== 'resolved').length;

      let bodyHtml = '';

      if (tab === 'dash') {
        const classRows = Array.from({ length: 12 }, (_, i) => i + 1).map((c) => {
          const cMcqs = allMcqs.filter((q) => Number(q.examClass) === c && !disabledSet.has(q.id));
          const cSubj = allSubjs.filter((s) => Number(s.examClass) === c && !disabledSet.has(s.id));
          return `
            <div class="pred-cov-row">
              <div class="pred-cov-sub"><strong>${hi ? `कक्षा ${c}` : `Class ${c}`}</strong></div>
              <div class="pred-cov-nums">
                <span class="cov-pill obj tabular">${cMcqs.length} MCQ</span>
                <span class="cov-pill subj tabular">${cSubj.length} Subj</span>
                <span class="cov-pill tabular">10+ Papers</span>
              </div>
            </div>
          `;
        }).join('');

        bodyHtml = `
          <div class="asgn-stat-strip">
            <div class="asgn-stat-box"><strong class="tabular">${allMcqs.length}</strong><span>${hi ? 'कुल MCQ' : 'Total MCQs'}</span></div>
            <div class="asgn-stat-box"><strong class="tabular">${allSubjs.length}</strong><span>${hi ? 'Subjective हल' : 'Solved Subj'}</span></div>
            <div class="asgn-stat-box"><strong class="tabular">${(state.adminQuestions || []).length + (state.adminSubjQuestions || []).length}</strong><span>${hi ? 'एडमिन प्रश्न' : 'Admin Added'}</span></div>
          </div>

          <div class="asgn-stat-strip">
            <div class="asgn-stat-box"><strong class="tabular">${seenCount}</strong><span>${hi ? 'देखे गए प्रश्न' : 'Seen Tracked'}</span></div>
            <div class="asgn-stat-box"><strong class="tabular">${disabledSet.size}</strong><span>${hi ? 'बंद प्रश्न' : 'Disabled Qs'}</span></div>
            <div class="asgn-stat-box"><strong class="tabular">${openTickets}</strong><span>${hi ? 'खुले टिकट' : 'Open Tickets'}</span></div>
          </div>

          <div class="card">
            <div style="font-weight:900;font-size:14.5px;margin-bottom:8px;">⚡ ${hi ? 'एडमिन त्वरित नियंत्रण (Quick Fixes)' : 'Admin Quick Maintenance'}</div>
            <div class="flex-row flex-wrap">
              <button class="btn btn-primary btn-sm" id="admAddMcqFast">+ ${hi ? 'नया MCQ जोड़ें' : 'Add New MCQ'}</button>
              <button class="btn btn-secondary btn-sm" id="admAddSubjFast">+ ${hi ? 'नया Subjective जोड़ें' : 'Add Subjective'}</button>
              <button class="btn btn-secondary btn-sm" id="admResetSeenBtn">🔄 ${hi ? 'देखे प्रश्न रीसेट (Anti-Repeat)' : 'Reset Seen History'}</button>
              <button class="btn btn-secondary btn-sm" id="admClearDisabledBtn">✓ ${hi ? 'सभी बंद प्रश्न चालू करें' : 'Enable All Disabled Qs'}</button>
              <button class="btn btn-secondary btn-sm" id="admExportBundleBtn">📦 ${hi ? 'एडमिन डेटा कॉपी' : 'Copy Admin JSON'}</button>
            </div>
          </div>

          <div class="card mt-12">
            <div style="font-weight:900;font-size:14.5px;margin-bottom:6px;">📊 ${hi ? 'कक्षा 1–12 प्रश्न बैंक सारांश' : 'Class 1–12 Question Bank Summary'}</div>
            ${classRows}
          </div>
        `;
      } else if (tab === 'questions') {
        const subTabsHtml = `
          <div class="bseb-row" style="margin-bottom:10px;">
            <button class="bseb-chip ${qSubMode === 'add_mcq' ? 'active' : ''}" data-adm-qm="add_mcq">${editingMcqId ? '✏️ Edit MCQ' : (hi ? '+ नया MCQ' : '+ Add MCQ')}</button>
            <button class="bseb-chip ${qSubMode === 'add_subj' ? 'active' : ''}" data-adm-qm="add_subj">${editingSubjId ? '✏️ Edit Subj' : (hi ? '+ Subjective हल' : '+ Add Solved Subj')}</button>
            <button class="bseb-chip ${qSubMode === 'browse' ? 'active' : ''}" data-adm-qm="browse">🔍 ${hi ? 'खोजें / प्रबंधित करें' : 'Browse & Manage'}</button>
            <button class="bseb-chip ${qSubMode === 'bulk' ? 'active' : ''}" data-adm-qm="bulk">📥 ${hi ? 'बल्क JSON' : 'Bulk JSON'}</button>
          </div>
        `;

        if (qSubMode === 'add_mcq') {
          const ed = editingMcqId ? (state.adminQuestions || []).find((x) => x.id === editingMcqId) : null;
          bodyHtml = subTabsHtml + `
            <div class="card asgn-form-card">
              <div style="font-weight:900;font-size:15px;margin-bottom:8px;">${ed ? (hi ? 'MCQ प्रश्न संपादित करें' : 'Edit MCQ Question') : (hi ? 'नया MCQ प्रश्न जोड़ें (Class 1–12)' : 'Add New MCQ Question (Class 1–12)')}</div>
              <div class="asgn-grid-2">
                <div>
                  <label class="asgn-lbl">${hi ? 'कक्षा (1–12)' : 'Class (1–12)'}</label>
                  <select class="asgn-select" id="admMcqCls">
                    ${Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `<option value="${c}" ${(ed ? ed.examClass : state.selectedClass) === c ? 'selected' : ''}>Class ${c}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="asgn-lbl">${hi ? 'विषय' : 'Subject'}</label>
                  <select class="asgn-select" id="admMcqSub">
                    ${SUBS.map(([id, lbl]) => `<option value="${id}" ${(ed ? ed.subject : 'math') === id ? 'selected' : ''}>${lbl}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="asgn-grid-2">
                <div>
                  <label class="asgn-lbl">${hi ? 'अध्याय / चैप्टर' : 'Chapter'}</label>
                  <input class="asgn-input" id="admMcqCh" value="${esc(ed ? ed.ch : '')}" placeholder="e.g. Algebra / Electricity" />
                </div>
                <div>
                  <label class="asgn-lbl">${hi ? 'कठिनाई स्तर' : 'Difficulty'}</label>
                  <select class="asgn-select" id="admMcqDiff">
                    <option value="easy" ${ed && ed.diff === 'easy' ? 'selected' : ''}>Easy</option>
                    <option value="med" ${!ed || ed.diff === 'med' ? 'selected' : ''}>Medium</option>
                    <option value="hard" ${ed && ed.diff === 'hard' ? 'selected' : ''}>Hard</option>
                  </select>
                </div>
              </div>
              <label class="asgn-lbl">${hi ? 'प्रश्न (English) *' : 'Question (English) *'}</label>
              <textarea class="asgn-textarea" id="admMcqQEn" style="min-height:64px;" placeholder="Enter question in English">${esc(ed ? ed.q.en : '')}</textarea>
              <label class="asgn-lbl">${hi ? 'प्रश्न (हिंदी — वैकल्पिक)' : 'Question (Hindi — optional)'}</label>
              <textarea class="asgn-textarea" id="admMcqQHi" style="min-height:64px;" placeholder="हिंदी में प्रश्न लिखें">${esc(ed ? ed.q.hi : '')}</textarea>

              <div class="asgn-grid-2">
                <div>
                  <label class="asgn-lbl">Option A *</label>
                  <input class="asgn-input" id="admOpt0" value="${esc(ed ? ed.opts.en[0] : '')}" placeholder="Option A" />
                </div>
                <div>
                  <label class="asgn-lbl">Option B *</label>
                  <input class="asgn-input" id="admOpt1" value="${esc(ed ? ed.opts.en[1] : '')}" placeholder="Option B" />
                </div>
                <div>
                  <label class="asgn-lbl">Option C *</label>
                  <input class="asgn-input" id="admOpt2" value="${esc(ed ? ed.opts.en[2] : '')}" placeholder="Option C" />
                </div>
                <div>
                  <label class="asgn-lbl">Option D *</label>
                  <input class="asgn-input" id="admOpt3" value="${esc(ed ? ed.opts.en[3] : '')}" placeholder="Option D" />
                </div>
              </div>

              <label class="asgn-lbl">${hi ? 'सही उत्तर चुनें' : 'Correct Option'}</label>
              <select class="asgn-select" id="admMcqAns">
                ${['A', 'B', 'C', 'D'].map((l, idx) => `<option value="${idx}" ${ed && ed.ans === idx ? 'selected' : ''}>Option ${l}</option>`).join('')}
              </select>

              <label class="asgn-lbl">${hi ? 'व्याख्या / हल (Explanation)' : 'Explanation / Solution'}</label>
              <textarea class="asgn-textarea" id="admMcqExp" style="min-height:64px;" placeholder="Step-by-step explanation...">${esc(ed ? ed.exp.en : '')}</textarea>

              <div class="flex-row mt-12">
                <button class="btn btn-primary" style="flex:1;" id="admSaveMcqBtn">💾 ${ed ? (hi ? 'अपडेट करें' : 'Update MCQ') : (hi ? 'MCQ सेव करें' : 'Save MCQ')}</button>
                ${ed ? `<button class="btn btn-secondary" id="admCancelEditMcqBtn">${hi ? 'रद्द करें' : 'Cancel'}</button>` : ''}
              </div>
            </div>
          `;
        } else if (qSubMode === 'add_subj') {
          const ed = editingSubjId ? (state.adminSubjQuestions || []).find((x) => x.id === editingSubjId) : null;
          bodyHtml = subTabsHtml + `
            <div class="card asgn-form-card">
              <div style="font-weight:900;font-size:15px;margin-bottom:8px;">${ed ? (hi ? 'Subjective प्रश्न संपादित करें' : 'Edit Subjective Q&A') : (hi ? 'नया Subjective प्रश्न (हल सहित) जोड़ें' : 'Add Solved Subjective Q&A')}</div>
              <div class="asgn-grid-2">
                <div>
                  <label class="asgn-lbl">${hi ? 'कक्षा (1–12)' : 'Class (1–12)'}</label>
                  <select class="asgn-select" id="admSubjCls">
                    ${Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `<option value="${c}" ${(ed ? ed.examClass : state.selectedClass) === c ? 'selected' : ''}>Class ${c}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="asgn-lbl">${hi ? 'विषय' : 'Subject'}</label>
                  <select class="asgn-select" id="admSubjSub">
                    ${SUBS.map(([id, lbl]) => `<option value="${id}" ${(ed ? ed.subject : 'math') === id ? 'selected' : ''}>${lbl}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="asgn-grid-2">
                <div>
                  <label class="asgn-lbl">${hi ? 'अंक (Marks)' : 'Marks'}</label>
                  <select class="asgn-select" id="admSubjMarks">
                    <option value="2" ${!ed || ed.marks === 2 ? 'selected' : ''}>2 Marks (Short)</option>
                    <option value="5" ${ed && ed.marks === 5 ? 'selected' : ''}>5 Marks (Long)</option>
                  </select>
                </div>
                <div>
                  <label class="asgn-lbl">${hi ? 'अध्याय' : 'Chapter'}</label>
                  <input class="asgn-input" id="admSubjCh" value="${esc(ed ? ed.ch : '')}" placeholder="Chapter name" />
                </div>
              </div>
              <label class="asgn-lbl">${hi ? 'प्रश्न (English) *' : 'Question (English) *'}</label>
              <textarea class="asgn-textarea" id="admSubjQEn" style="min-height:64px;" placeholder="Enter question...">${esc(ed ? ed.q.en : '')}</textarea>
              <label class="asgn-lbl">${hi ? 'प्रश्न (हिंदी — वैकल्पिक)' : 'Question (Hindi — optional)'}</label>
              <textarea class="asgn-textarea" id="admSubjQHi" style="min-height:64px;" placeholder="हिंदी में प्रश्न...">${esc(ed ? ed.q.hi : '')}</textarea>
              <label class="asgn-lbl">${hi ? 'हल सहित उत्तर (English) *' : 'Solved Answer (English) *'}</label>
              <textarea class="asgn-textarea" id="admSubjAEn" style="min-height:90px;" placeholder="Write complete step-by-step solved answer...">${esc(ed ? ed.a.en : '')}</textarea>
              <label class="asgn-lbl">${hi ? 'हल सहित उत्तर (हिंदी — वैकल्पिक)' : 'Solved Answer (Hindi — optional)'}</label>
              <textarea class="asgn-textarea" id="admSubjAHi" style="min-height:90px;" placeholder="हिंदी में चरणबद्ध हल लिखें...">${esc(ed ? ed.a.hi : '')}</textarea>
              <div class="flex-row mt-12">
                <button class="btn btn-primary" style="flex:1;" id="admSaveSubjBtn">💾 ${ed ? (hi ? 'अपडेट करें' : 'Update Q&A') : (hi ? 'Subjective सेव करें' : 'Save Subjective Q&A')}</button>
                ${ed ? `<button class="btn btn-secondary" id="admCancelEditSubjBtn">${hi ? 'रद्द करें' : 'Cancel'}</button>` : ''}
              </div>
            </div>
          `;
        } else if (qSubMode === 'browse') {
          const term = browseSearch.trim().toLowerCase();
          const matchedMcqs = allMcqs.filter((q) => {
            if (!q || !q.id) return false;
            if (browseCls !== 'all' && String(q.examClass) !== String(browseCls)) return false;
            if (browseSub !== 'all' && q.subject !== browseSub) return false;
            if (term) {
              const hay = `${q.id} ${q.ch || ''} ${q.q?.en || ''} ${q.q?.hi || ''}`.toLowerCase();
              if (!hay.includes(term)) return false;
            }
            return true;
          }).slice(0, 35);

          const matchedSubj = (state.adminSubjQuestions || []).filter((s) => {
            if (browseCls !== 'all' && String(s.examClass) !== String(browseCls)) return false;
            if (browseSub !== 'all' && s.subject !== browseSub) return false;
            if (term) {
              const hay = `${s.id} ${s.ch || ''} ${s.q?.en || ''} ${s.q?.hi || ''}`.toLowerCase();
              if (!hay.includes(term)) return false;
            }
            return true;
          }).slice(0, 20);

          const customIdSet = new Set((state.adminQuestions || []).map((q) => q.id));

          bodyHtml = subTabsHtml + `
            <div class="card mb-10" style="padding:12px;">
              <input class="asgn-input" id="admBrowseSearch" value="${esc(browseSearch)}" placeholder="${hi ? 'प्रश्न या ID खोजें...' : 'Search by keyword or ID...'}" />
              <div class="asgn-grid-2 mt-8">
                <select class="asgn-select" id="admBrowseCls">
                  <option value="all">${hi ? 'सभी कक्षाएँ (1–12)' : 'All Classes (1–12)'}</option>
                  ${Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `<option value="${c}" ${String(browseCls) === String(c) ? 'selected' : ''}>Class ${c}</option>`).join('')}
                </select>
                <select class="asgn-select" id="admBrowseSub">
                  <option value="all">${hi ? 'सभी विषय' : 'All Subjects'}</option>
                  ${SUBS.map(([id, lbl]) => `<option value="${id}" ${browseSub === id ? 'selected' : ''}>${lbl}</option>`).join('')}
                </select>
              </div>
            </div>

            ${matchedSubj.length ? `
              <div class="section-head"><div class="section-title">📝 Custom Subjective (${matchedSubj.length})</div></div>
              ${matchedSubj.map((s) => `
                <div class="card">
                  <div class="flex-row" style="justify-content:space-between;margin-bottom:4px;">
                    <span class="q-tag">Class ${s.examClass} • ${esc(s.subject)} • ${s.marks}M</span>
                    <div class="flex-row">
                      <button class="btn btn-secondary btn-sm" data-adm-edits="${esc(s.id)}">✏️</button>
                      <button class="btn btn-danger btn-sm" data-adm-dels="${esc(s.id)}">🗑</button>
                    </div>
                  </div>
                  <div style="font-weight:800;font-size:13.5px;">${esc(s.q[state.lang] || s.q.en)}</div>
                </div>
              `).join('')}
            ` : ''}

            <div class="section-head"><div class="section-title">📋 MCQs (${matchedMcqs.length} shown)</div></div>
            ${matchedMcqs.map((q) => {
              const isCustom = customIdSet.has(q.id);
              const isDis = disabledSet.has(q.id);
              return `
                <div class="card" style="${isDis ? 'opacity:0.55;' : ''}">
                  <div class="flex-row flex-wrap" style="justify-content:space-between;margin-bottom:5px;">
                    <span class="q-tag">${isCustom ? '🛡️ Admin' : 'Built-in'} • C${q.examClass || '?'} • ${esc(q.subject)}</span>
                    <div class="flex-row">
                      ${isCustom
                        ? `<button class="btn btn-secondary btn-sm" data-adm-editq="${esc(q.id)}">✏️</button>
                           <button class="btn btn-danger btn-sm" data-adm-delq="${esc(q.id)}">🗑</button>`
                        : `<button class="btn ${isDis ? 'btn-primary' : 'btn-secondary'} btn-sm" data-adm-togq="${esc(q.id)}">${isDis ? 'Enable' : 'Disable'}</button>`}
                    </div>
                  </div>
                  <div style="font-weight:800;font-size:13.5px;">${esc(q.q[state.lang] || q.q.en)}</div>
                  <div style="font-size:11.5px;color:var(--success);margin-top:4px;">✓ ${esc((q.opts[state.lang] || q.opts.en)[q.ans])}</div>
                </div>
              `;
            }).join('') || `<div class="card empty-state">${hi ? 'कोई प्रश्न नहीं मिला।' : 'No matching questions.'}</div>`}
          `;
        } else {
          bodyHtml = subTabsHtml + `
            <div class="card asgn-form-card">
              <div style="font-weight:900;font-size:15px;margin-bottom:6px;">📥 ${hi ? 'बल्क JSON इम्पोर्ट (MCQs)' : 'Bulk JSON Import (MCQs)'}</div>
              <p style="font-size:12px;color:var(--text-3);margin:0 0 8px;">Paste JSON array of objects with <code>q:{en,hi}, opts:{en:[4],hi:[4]}, ans:0..3, subject, examClass, exp:{en,hi}</code>.</p>
              <textarea class="json-area" id="admBulkJson" style="min-height:140px;" placeholder='[{"examClass":10,"subject":"math","q":{"en":"2+2=?","hi":"2+2=?"},"opts":{"en":["2","3","4","5"],"hi":["2","3","4","5"]},"ans":2,"exp":{"en":"2+2=4","hi":"2+2=4"}}]'></textarea>
              <button class="btn btn-primary w-full mt-12" id="admBulkImportBtn">📥 ${hi ? 'इम्पोर्ट करें' : 'Import Questions'}</button>
            </div>
          `;
        }
      } else if (tab === 'papers') {
        const customPapers = state.adminPapers || [];
        bodyHtml = `
          <div class="card asgn-form-card">
            <div style="font-weight:900;font-size:15px;margin-bottom:8px;">📄 ${hi ? 'नया कस्टम प्रश्न-पत्र बनाएँ' : 'Create Custom Question Paper'}</div>
            <label class="asgn-lbl">${hi ? 'पेपर का शीर्षक *' : 'Paper Title *'}</label>
            <input class="asgn-input" id="admPaperTitle" placeholder="e.g. Class 10 Weekly Test Paper 1" />
            <div class="asgn-grid-2">
              <div>
                <label class="asgn-lbl">${hi ? 'कक्षा (1–12)' : 'Class (1–12)'}</label>
                <select class="asgn-select" id="admPaperCls">
                  ${Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `<option value="${c}" ${state.selectedClass === c ? 'selected' : ''}>Class ${c}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="asgn-lbl">${hi ? 'विषय' : 'Subject'}</label>
                <select class="asgn-select" id="admPaperSub">
                  <option value="all">All Subjects (Full Paper)</option>
                  ${SUBS.map(([id, lbl]) => `<option value="${id}">${lbl}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="asgn-grid-2">
              <div>
                <label class="asgn-lbl">${hi ? 'MCQ संख्या' : 'MCQ Count'}</label>
                <input class="asgn-input" id="admPaperMcq" type="number" min="5" max="100" value="30" />
              </div>
              <div>
                <label class="asgn-lbl">${hi ? 'Subjective संख्या' : 'Subjective Count'}</label>
                <input class="asgn-input" id="admPaperSubj" type="number" min="0" max="20" value="5" />
              </div>
            </div>
            <button class="btn btn-primary w-full mt-12" id="admCreatePaperBtn">+ ${hi ? 'प्रश्न-पत्र सेव करें' : 'Create Question Paper'}</button>
          </div>

          <div class="section-head"><div class="section-title">📋 ${hi ? `कस्टम प्रश्न-पत्र (${customPapers.length})` : `Custom Papers (${customPapers.length})`}</div></div>
          ${customPapers.map((p) => `
            <div class="card">
              <div class="flex-row" style="justify-content:space-between;">
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:900;font-size:14px;">${esc(p.title)}</div>
                  <div style="font-size:11.5px;color:var(--text-3);">Class ${esc(p.cls)} • ${esc(p.subject)} • ${p.mcqCount} MCQ + ${p.subjCount} Subj</div>
                </div>
                <button class="btn btn-danger btn-sm" data-adm-delpaper="${esc(p.id)}">🗑</button>
              </div>
            </div>
          `).join('') || `<div class="card empty-state">${hi ? 'अभी कोई कस्टम पेपर नहीं बनाया गया है।' : 'No custom papers created yet.'}</div>`}
          <button class="btn btn-secondary w-full mt-12" id="admOpenPapersHubBtn">📄 ${hi ? 'सभी कक्षा 1–12 प्रश्न-पत्र देखें' : 'Open All Class 1–12 Papers Hub'}</button>
        `;
      } else if (tab === 'tickets') {
        const tickets = (state.supportTickets || []).filter((t) => ticketFilter === 'all' || (ticketFilter === 'open' ? t.status !== 'resolved' : t.status === 'resolved'));
        bodyHtml = `
          <div class="card asgn-form-card mb-10">
            <div style="font-weight:900;font-size:14.5px;margin-bottom:6px;">📧 ${hi ? 'सपोर्ट संपर्क सेटिंग्स' : 'Support Contact Settings'}</div>
            <div class="asgn-grid-2">
              <div>
                <label class="asgn-lbl">Support Email</label>
                <input class="asgn-input" id="admSupEmail" value="${esc(state.supportContact.email || '')}" />
              </div>
              <div>
                <label class="asgn-lbl">WhatsApp (optional)</label>
                <input class="asgn-input" id="admSupWa" value="${esc(state.supportContact.whatsapp || '')}" placeholder="+91..." />
              </div>
            </div>
            <button class="btn btn-primary btn-sm mt-8" id="admSaveContactBtn">💾 ${hi ? 'संपर्क सेव करें' : 'Save Contact'}</button>
          </div>

          <div class="bseb-row" style="margin-bottom:10px;">
            ${[['all', hi ? 'सभी' : 'All'], ['open', hi ? 'खुले (Open)' : 'Open'], ['resolved', hi ? 'हल (Resolved)' : 'Resolved']].map(([v, l]) => `<button class="bseb-chip ${ticketFilter === v ? 'active' : ''}" data-adm-tf="${v}">${l}</button>`).join('')}
          </div>

          ${tickets.map((t) => `
            <div class="card sup-ticket-card ${t.status === 'resolved' ? 'resolved' : ''}">
              <div class="flex-row" style="justify-content:space-between;gap:8px;">
                <div>
                  <strong>${esc(t.id)}</strong> • <span class="q-tag">${esc(t.cat)}</span> <span class="q-tag">${esc(t.severity)}</span>
                </div>
                <span class="sup-t-badge ${t.status === 'resolved' ? 'done' : ''}">${t.status === 'resolved' ? 'Resolved' : 'Open'}</span>
              </div>
              ${t.qRef ? `<div style="font-size:11.5px;color:var(--primary);margin-top:4px;font-weight:700;">Ref: ${esc(t.qRef)}</div>` : ''}
              <div class="sup-ticket-msg">${esc(t.msg)}</div>
              <div class="flex-row mt-8">
                <button class="btn btn-secondary btn-sm" data-adm-togt="${esc(t.id)}">${t.status === 'resolved' ? '↺ Reopen' : '✓ Mark Resolved'}</button>
                <button class="btn btn-danger btn-sm" data-adm-delt="${esc(t.id)}">🗑 Delete</button>
              </div>
            </div>
          `).join('') || `<div class="card empty-state">${hi ? 'कोई टिकट नहीं है।' : 'No support tickets found.'}</div>`}
        `;
      } else {
        bodyHtml = `
          <div class="card asgn-form-card">
            <div style="font-weight:900;font-size:15px;margin-bottom:8px;">🔐 ${hi ? 'एडमिन सुरक्षा व पिन' : 'Admin Security & PIN'}</div>
            <div class="setting-row" style="padding:8px 0;">
              <div>
                <div style="font-weight:700;font-size:13.5px;">${hi ? 'एडमिन पिन लॉक' : 'Admin PIN Lock'}</div>
                <div style="font-size:11.5px;color:var(--text-3);">${hi ? 'खोलने से पहले पिन माँगें' : 'Require PIN before opening Admin Panel'}</div>
              </div>
              <button class="switch ${cfg.pinEnabled ? 'on' : ''}" id="admPinLockSwitch" aria-label="Toggle PIN Lock"></button>
            </div>
            <label class="asgn-lbl">${hi ? 'नया एडमिन पिन सेट करें (4–20 अक्षर/अंक)' : 'Set New Admin PIN (4–20 chars)'}</label>
            <input class="asgn-input" id="admNewPin" type="password" maxlength="20" placeholder="New Admin PIN" />
            <button class="btn btn-primary btn-sm mt-8" id="admSaveNewPinBtn">🔑 ${hi ? 'नया पिन सेव करें' : 'Save New PIN'}</button>
            ${cfg.customPinSet ? `<button class="btn btn-secondary btn-sm mt-8" id="admResetPinDefBtn">↺ ${hi ? 'डिफ़ॉल्ट पिन (2027) पर वापस करें' : 'Reset to Default PIN (2027)'}</button>` : ''}
          </div>
        `;
      }

      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="admCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">🛡️ ${hi ? 'VidyaStreak एडमिन पैनल' : 'VidyaStreak Admin Panel'}</div>
            <div class="quiz-prog-text">${allMcqs.length} MCQs • ${allSubjs.length} Subj • ${openTickets} Tickets</div>
          </div>
          <button class="icon-btn" id="admLockNowBtn" title="Lock">🔒</button>
        </div>

        <div class="asgn-tabs" style="grid-template-columns:repeat(5,1fr);">
          <button class="${tab === 'dash' ? 'active' : ''}" data-adm-tab="dash">📊 ${hi ? 'डैशबोर्ड' : 'Dash'}</button>
          <button class="${tab === 'questions' ? 'active' : ''}" data-adm-tab="questions">❓ ${hi ? 'प्रश्न' : 'Qs'}</button>
          <button class="${tab === 'papers' ? 'active' : ''}" data-adm-tab="papers">📄 ${hi ? 'पेपर' : 'Papers'}</button>
          <button class="${tab === 'tickets' ? 'active' : ''}" data-adm-tab="tickets">🎫 ${hi ? 'टिकट' : 'Tickets'}</button>
          <button class="${tab === 'security' ? 'active' : ''}" data-adm-tab="security">🔐 ${hi ? 'सुरक्षा' : 'Sec'}</button>
        </div>

        <div class="quiz-scroll">
          <div class="quiz-inner">${bodyHtml}</div>
        </div>
      `;

      document.getElementById('admCloseBtn').onclick = close;
      document.getElementById('admLockNowBtn').onclick = () => { adminUnlockedSession = false; render(); };
      ov.querySelectorAll('[data-adm-tab]').forEach((b) => {
        b.onclick = () => { tab = b.dataset.admTab; playTone('click'); render(); };
      });

      if (tab === 'dash') {
        document.getElementById('admAddMcqFast').onclick = () => { tab = 'questions'; qSubMode = 'add_mcq'; render(); };
        document.getElementById('admAddSubjFast').onclick = () => { tab = 'questions'; qSubMode = 'add_subj'; render(); };
        document.getElementById('admResetSeenBtn').onclick = () => {
          if (root.VIDYA_SMART_Q && typeof root.VIDYA_SMART_Q.resetSeen === 'function') {
            root.VIDYA_SMART_Q.resetSeen(state);
          } else {
            state.seenIds = [];
            state.recentQIds = [];
          }
          saveState();
          playTone('finish');
          showToast(hi ? '✓ सभी 12,000+ प्रश्न फिर से Fresh हो गए!' : '✓ Seen history reset — all 12,000+ Qs fresh!');
          render();
        };
        document.getElementById('admClearDisabledBtn').onclick = () => {
          state.disabledQIds = [];
          saveState();
          showToast(hi ? 'सभी प्रश्न पुनः सक्रिय किए गए!' : 'All disabled questions re-enabled!');
          render();
        };
        document.getElementById('admExportBundleBtn').onclick = () => {
          const bundle = JSON.stringify({
            adminQuestions: state.adminQuestions || [],
            adminSubjQuestions: state.adminSubjQuestions || [],
            adminPapers: state.adminPapers || [],
            disabledQIds: state.disabledQIds || []
          }, null, 2);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(bundle).then(() => showToast(hi ? 'एडमिन JSON कॉपी हो गया!' : 'Admin JSON copied!')).catch(() => showToast('Copy failed'));
          } else showToast('Clipboard unavailable');
        };
      } else if (tab === 'questions') {
        ov.querySelectorAll('[data-adm-qm]').forEach((b) => {
          b.onclick = () => {
            qSubMode = b.dataset.admQm;
            if (qSubMode !== 'add_mcq') editingMcqId = null;
            if (qSubMode !== 'add_subj') editingSubjId = null;
            playTone('click');
            render();
          };
        });

        const saveMcq = document.getElementById('admSaveMcqBtn');
        if (saveMcq) saveMcq.onclick = () => {
          const cls = Math.min(12, Math.max(1, Number(document.getElementById('admMcqCls').value) || 10));
          const subject = document.getElementById('admMcqSub').value || 'math';
          const ch = document.getElementById('admMcqCh').value.trim().slice(0, 60) || 'Admin Added';
          const diff = document.getElementById('admMcqDiff').value || 'med';
          const qEn = document.getElementById('admMcqQEn').value.trim().slice(0, 500);
          const qHi = document.getElementById('admMcqQHi').value.trim().slice(0, 500) || qEn;
          const opts = [0, 1, 2, 3].map((i) => document.getElementById(`admOpt${i}`).value.trim().slice(0, 200));
          const ans = Number(document.getElementById('admMcqAns').value) || 0;
          const expTxt = document.getElementById('admMcqExp').value.trim().slice(0, 800) || `Correct answer: ${opts[ans]}`;
          if (!qEn || opts.some((o) => !o)) {
            showToast(hi ? 'कृपया प्रश्न और चारों विकल्प भरें!' : 'Please enter the question and all 4 options!');
            return;
          }
          const band = cls <= 2 ? '1-2' : cls <= 5 ? '3-5' : cls <= 8 ? '6-8' : cls <= 10 ? '9-10' : '11-12';
          const obj = {
            id: editingMcqId || `adm_q_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            subject,
            band,
            examClass: cls,
            board: (cls === 10 || cls === 12) ? 'bseb' : 'ncert',
            ch,
            diff,
            q: { en: qEn, hi: qHi },
            opts: { en: opts, hi: opts.slice() },
            ans,
            exp: { en: expTxt, hi: expTxt }
          };
          if (editingMcqId) {
            const idx = state.adminQuestions.findIndex((x) => x.id === editingMcqId);
            if (idx >= 0) state.adminQuestions[idx] = obj;
            else state.adminQuestions.unshift(obj);
            editingMcqId = null;
          } else {
            state.adminQuestions.unshift(obj);
          }
          saveState();
          playTone('correct');
          showToast(hi ? '✓ MCQ प्रश्न सेव हो गया!' : '✓ MCQ saved to Question Bank!');
          render();
        };
        const cMcq = document.getElementById('admCancelEditMcqBtn');
        if (cMcq) cMcq.onclick = () => { editingMcqId = null; render(); };

        const saveSubj = document.getElementById('admSaveSubjBtn');
        if (saveSubj) saveSubj.onclick = () => {
          const cls = Math.min(12, Math.max(1, Number(document.getElementById('admSubjCls').value) || 10));
          const subject = document.getElementById('admSubjSub').value || 'math';
          const marks = Number(document.getElementById('admSubjMarks').value) === 5 ? 5 : 2;
          const ch = document.getElementById('admSubjCh').value.trim().slice(0, 60) || 'Admin Q&A';
          const qEn = document.getElementById('admSubjQEn').value.trim().slice(0, 500);
          const qHi = document.getElementById('admSubjQHi').value.trim().slice(0, 500) || qEn;
          const aEn = document.getElementById('admSubjAEn').value.trim().slice(0, 1500);
          const aHi = document.getElementById('admSubjAHi').value.trim().slice(0, 1500) || aEn;
          if (!qEn || !aEn) {
            showToast(hi ? 'कृपया प्रश्न और हल सहित उत्तर भरें!' : 'Please enter both question and solved answer!');
            return;
          }
          const obj = {
            id: editingSubjId || `adm_sq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            subject,
            examClass: cls,
            band: cls <= 2 ? '1-2' : cls <= 5 ? '3-5' : cls <= 8 ? '6-8' : cls <= 10 ? '9-10' : '11-12',
            board: (cls === 10 || cls === 12) ? 'bseb' : 'ncert',
            marks,
            guess2027: cls === 10 || cls === 12,
            ch,
            q: { en: qEn, hi: qHi },
            a: { en: aEn, hi: aHi }
          };
          if (editingSubjId) {
            const idx = state.adminSubjQuestions.findIndex((x) => x.id === editingSubjId);
            if (idx >= 0) state.adminSubjQuestions[idx] = obj;
            else state.adminSubjQuestions.unshift(obj);
            editingSubjId = null;
          } else {
            state.adminSubjQuestions.unshift(obj);
          }
          saveState();
          playTone('correct');
          showToast(hi ? '✓ Subjective उत्तर सेव हो गया!' : '✓ Subjective Q&A saved!');
          render();
        };
        const cSubj = document.getElementById('admCancelEditSubjBtn');
        if (cSubj) cSubj.onclick = () => { editingSubjId = null; render(); };

        const bs = document.getElementById('admBrowseSearch');
        if (bs) bs.oninput = (e) => { browseSearch = e.target.value; render(); };
        const bc = document.getElementById('admBrowseCls');
        if (bc) bc.onchange = (e) => { browseCls = e.target.value; render(); };
        const bsub = document.getElementById('admBrowseSub');
        if (bsub) bsub.onchange = (e) => { browseSub = e.target.value; render(); };

        ov.querySelectorAll('[data-adm-editq]').forEach((b) => {
          b.onclick = () => { editingMcqId = b.dataset.admEditq; qSubMode = 'add_mcq'; render(); };
        });
        ov.querySelectorAll('[data-adm-delq]').forEach((b) => {
          b.onclick = () => {
            state.adminQuestions = (state.adminQuestions || []).filter((x) => x.id !== b.dataset.admDelq);
            saveState(); showToast('Deleted MCQ'); render();
          };
        });
        ov.querySelectorAll('[data-adm-edits]').forEach((b) => {
          b.onclick = () => { editingSubjId = b.dataset.admEdits; qSubMode = 'add_subj'; render(); };
        });
        ov.querySelectorAll('[data-adm-dels]').forEach((b) => {
          b.onclick = () => {
            state.adminSubjQuestions = (state.adminSubjQuestions || []).filter((x) => x.id !== b.dataset.admDels);
            saveState(); showToast('Deleted Subjective Q&A'); render();
          };
        });
        ov.querySelectorAll('[data-adm-togq]').forEach((b) => {
          b.onclick = () => {
            const qid = b.dataset.admTogq;
            if (state.disabledQIds.includes(qid)) state.disabledQIds = state.disabledQIds.filter((x) => x !== qid);
            else state.disabledQIds.push(qid);
            saveState(); render();
          };
        });

        const bi = document.getElementById('admBulkImportBtn');
        if (bi) bi.onclick = () => {
          try {
            const parsed = JSON.parse(document.getElementById('admBulkJson').value || '[]');
            if (!Array.isArray(parsed)) throw new Error('not_array');
            let added = 0;
            parsed.slice(0, 200).forEach((raw, idx) => {
              if (!raw || !raw.q || !raw.opts || !Array.isArray(raw.opts.en) || raw.opts.en.length !== 4) return;
              const cls = Math.min(12, Math.max(1, Number(raw.examClass) || 10));
              const ans = Math.min(3, Math.max(0, Number(raw.ans) || 0));
              state.adminQuestions.unshift({
                id: raw.id && /^[a-zA-Z0-9_-]{1,64}$/.test(raw.id) ? raw.id : `adm_b_${Date.now().toString(36)}_${idx}`,
                subject: raw.subject || 'gk',
                band: cls <= 2 ? '1-2' : cls <= 5 ? '3-5' : cls <= 8 ? '6-8' : cls <= 10 ? '9-10' : '11-12',
                examClass: cls,
                board: (cls === 10 || cls === 12) ? 'bseb' : 'ncert',
                ch: String(raw.ch || 'Bulk Import').slice(0, 60),
                diff: ['easy', 'med', 'hard'].includes(raw.diff) ? raw.diff : 'med',
                q: { en: String(raw.q.en || ''), hi: String(raw.q.hi || raw.q.en || '') },
                opts: { en: raw.opts.en.slice(0, 4).map(String), hi: (raw.opts.hi || raw.opts.en).slice(0, 4).map(String) },
                ans,
                exp: { en: String(raw.exp?.en || ''), hi: String(raw.exp?.hi || raw.exp?.en || '') }
              });
              added++;
            });
            saveState();
            playTone('finish');
            showToast(hi ? `✓ ${added} प्रश्न इम्पोर्ट हुए!` : `✓ Imported ${added} questions!`);
            render();
          } catch (e) {
            showToast(hi ? 'अमान्य JSON डेटा!' : 'Invalid JSON array!');
          }
        };
      } else if (tab === 'papers') {
        document.getElementById('admCreatePaperBtn').onclick = () => {
          const title = document.getElementById('admPaperTitle').value.trim().slice(0, 80);
          if (!title) { showToast(hi ? 'शीर्षक लिखें!' : 'Enter paper title!'); return; }
          const cls = Math.min(12, Math.max(1, Number(document.getElementById('admPaperCls').value) || 10));
          const subject = document.getElementById('admPaperSub').value || 'all';
          const mcqCount = Math.min(100, Math.max(5, Number(document.getElementById('admPaperMcq').value) || 30));
          const subjCount = Math.min(20, Math.max(0, Number(document.getElementById('admPaperSubj').value) || 5));
          state.adminPapers.unshift({
            id: `adm_p_${Date.now().toString(36)}`,
            title,
            cls,
            subject,
            mcqCount,
            subjCount,
            mins: Math.max(15, mcqCount)
          });
          saveState();
          playTone('correct');
          showToast(hi ? '✓ कस्टम प्रश्न-पत्र तैयार!' : '✓ Custom Question Paper created!');
          render();
        };
        ov.querySelectorAll('[data-adm-delpaper]').forEach((b) => {
          b.onclick = () => {
            state.adminPapers = (state.adminPapers || []).filter((p) => p.id !== b.dataset.admDelpaper);
            saveState(); showToast('Deleted paper'); render();
          };
        });
        document.getElementById('admOpenPapersHubBtn').onclick = () => {
          ov.classList.remove('open');
          if (ctx.openPapers) ctx.openPapers();
        };
      } else if (tab === 'tickets') {
        document.getElementById('admSaveContactBtn').onclick = () => {
          state.supportContact.email = document.getElementById('admSupEmail').value.trim().slice(0, 90) || 'kumarshankar87099@gmail.com';
          state.supportContact.whatsapp = document.getElementById('admSupWa').value.replace(/[^\d+]/g, '').slice(0, 16);
          saveState();
          showToast(hi ? 'संपर्क जानकारी सेव!' : 'Contact saved!');
        };
        ov.querySelectorAll('[data-adm-tf]').forEach((b) => {
          b.onclick = () => { ticketFilter = b.dataset.admTf; render(); };
        });
        ov.querySelectorAll('[data-adm-togt]').forEach((b) => {
          b.onclick = () => {
            const t = (state.supportTickets || []).find((x) => x.id === b.dataset.admTogt);
            if (t) t.status = t.status === 'resolved' ? 'open' : 'resolved';
            saveState(); render();
          };
        });
        ov.querySelectorAll('[data-adm-delt]').forEach((b) => {
          b.onclick = () => {
            state.supportTickets = (state.supportTickets || []).filter((x) => x.id !== b.dataset.admDelt);
            saveState(); render();
          };
        });
      } else {
        document.getElementById('admPinLockSwitch').onclick = () => {
          cfg.pinEnabled = !cfg.pinEnabled;
          saveState();
          render();
        };
        document.getElementById('admSaveNewPinBtn').onclick = async () => {
          const np = (document.getElementById('admNewPin').value || '').trim();
          if (np.length < 4 || /\s/.test(np)) {
            showToast(hi ? 'पिन 4–20 अक्षर/अंक (बिना स्पेस) का होना चाहिए!' : 'PIN must be 4–20 non-space characters!');
            return;
          }
          const salt = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
          cfg.pinSalt = salt;
          cfg.pinHash = await hashAdminPin(np, salt);
          cfg.customPinSet = true;
          cfg.pinEnabled = true;
          saveState();
          playTone('correct');
          showToast(hi ? '✓ नया एडमिन पिन सेव हो गया!' : '✓ New Admin PIN saved!');
          render();
        };
        const rdef = document.getElementById('admResetPinDefBtn');
        if (rdef) rdef.onclick = () => {
          cfg.customPinSet = false;
          cfg.pinSalt = '';
          cfg.pinHash = '';
          saveState();
          showToast(hi ? 'डिफ़ॉल्ट पिन 2027 लागू किया गया' : 'Reset to default PIN 2027');
          render();
        };
      }
    };

    ov.classList.add('open');
    render();
  }

  root.VIDYA_ADMIN = {
    openAdminPanel,
    ensureAdminCfg
  };
})(typeof window !== 'undefined' ? window : globalThis);
