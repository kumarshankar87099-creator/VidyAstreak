/* VidyaStreak — Customized Study Planner & Quick Revision Flashcards
 * 100% offline-first, CSP-safe, bilingual EN/HI.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(p) {
    return `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  const SUB_LABELS = {
    all: { en: 'All Subjects', hi: 'सभी विषय' },
    math: { en: 'Math', hi: 'गणित' },
    physics: { en: 'Physics', hi: 'भौतिकी' },
    chemistry: { en: 'Chemistry', hi: 'रसायन' },
    biology: { en: 'Biology', hi: 'जीव वि.' },
    hindi: { en: 'Hindi', hi: 'हिंदी' },
    english: { en: 'English', hi: 'अंग्रेज़ी' },
    gk: { en: 'Social / GK', hi: 'सामाजिक वि./GK' },
    sanskrit: { en: 'Sanskrit', hi: 'संस्कृत' }
  };

  const SLOTS = {
    morning: { en: 'Morning', hi: 'सुबह' },
    afternoon: { en: 'Afternoon', hi: 'दोपहर' },
    evening: { en: 'Evening', hi: 'शाम' },
    night: { en: 'Night', hi: 'रात' }
  };

  const DAYS = ['Daily', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DAY_HI = { Daily: 'रोज़', Mon: 'सोम', Tue: 'मंग', Wed: 'बुध', Thu: 'गुरु', Fri: 'शुक्र', Sat: 'शनि', Sun: 'रवि' };

  function todayShortDay() {
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  }

  function localDateKey() {
    const dt = new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function ensurePlan(state) {
    if (!Array.isArray(state.studyPlan)) state.studyPlan = [];
    if (!Array.isArray(state.flashMastered)) state.flashMastered = [];
    return state.studyPlan;
  }

  function getWeakSubjectsSorted(state, cls) {
    const subs = ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english'];
    return subs.map((sid) => {
      const rec = state.stats?.byClassSubject?.[`${cls}:${sid}`] || state.stats?.bySubject?.[sid];
      const acc = (!rec || !rec.qs) ? 50 : Math.round((rec.correct / rec.qs) * 100);
      return { sid, acc };
    }).sort((a, b) => a.acc - b.acc);
  }

  function generateCustomPlan(opts, state) {
    const hi = state.lang === 'hi';
    const cls = Math.min(12, Math.max(1, Number(opts.cls) || state.selectedClass || 10));
    const hours = Math.min(6, Math.max(1, Number(opts.hours) || 2));
    const goal = opts.goal || 'board2027';
    const ranked = getWeakSubjectsSorted(state, cls);
    const totalMins = hours * 60;
    const slotCount = hours >= 4 ? 4 : hours === 3 ? 3 : 2;
    const perSlot = Math.max(20, Math.round(totalMins / slotCount / 5) * 5);
    const slotOrder = ['morning', 'afternoon', 'evening', 'night'];

    const goalTopic = {
      board2027: (s) => (hi ? `${SUB_LABELS[s].hi} — 2027 PYQ व मुख्य सूत्र` : `${SUB_LABELS[s].en} — 2027 PYQ & Core Formulas`),
      weak: (s) => (hi ? `${SUB_LABELS[s].hi} — कमज़ोर टॉपिक अभ्यास` : `${SUB_LABELS[s].en} — Weak Topic Drill`),
      daily: (s) => (hi ? `${SUB_LABELS[s].hi} — रिवीज़न व 10 MCQ` : `${SUB_LABELS[s].en} — Revision & 10 MCQs`)
    };

    const tasks = [];
    for (let i = 0; i < slotCount; i++) {
      const sub = ranked[i % ranked.length].sid;
      tasks.push({
        id: uid('tp'),
        title: (goalTopic[goal] || goalTopic.daily)(sub),
        subject: sub,
        mins: perSlot,
        slot: slotOrder[i],
        day: 'Daily',
        priority: i === 0 ? 'high' : 'med',
        done: false,
        doneDate: ''
      });
    }
    // Add 1 quick flashcard/mistake review block for evening/night
    tasks.push({
      id: uid('tp'),
      title: hi ? 'गलत प्रश्न व फ्लैशकार्ड त्वरित रिवीज़न' : 'Mistakes & Flashcards Quick Review',
      subject: 'all',
      mins: 15,
      slot: 'night',
      day: 'Daily',
      priority: 'high',
      done: false,
      doneDate: ''
    });
    return tasks;
  }

  function isTaskDoneToday(task) {
    const td = localDateKey();
    if (task.day === 'Daily') return task.done && task.doneDate === td;
    return !!task.done;
  }

  function openStudyPlanner(ctx) {
    const { state, saveState, showToast, playTone } = ctx;
    const hi = state.lang === 'hi';
    ensurePlan(state);

    let ov = document.getElementById('plannerOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'plannerOverlay';
      ov.className = 'quiz-overlay sp-overlay';
      document.body.appendChild(ov);
    }

    let tab = 'today'; // today | add | auto
    let autoOpts = { cls: state.selectedClass || 10, hours: 2, goal: 'board2027' };
    let addForm = { title: '', subject: 'math', mins: 30, slot: 'morning', day: 'Daily', priority: 'high' };
    let delConfirm = null;

    const close = () => {
      ov.classList.remove('open');
      if (ctx.renderActiveTab) ctx.renderActiveTab();
    };

    const renderTasksList = (onlyToday) => {
      const tDay = todayShortDay();
      const list = ensurePlan(state).filter((t) => !onlyToday || t.day === 'Daily' || t.day === tDay);
      const doneCnt = list.filter(isTaskDoneToday).length;
      const totalMins = list.reduce((s, t) => s + (Number(t.mins) || 0), 0);
      const pct = list.length ? Math.round((doneCnt / list.length) * 100) : 0;

      return `
        <div class="card sp-prog-card">
          <div class="flex-row" style="justify-content:space-between;align-items:center;">
            <div>
              <strong style="font-size:15px;">${onlyToday ? (hi ? 'आज का लक्ष्य' : "Today's Plan") : (hi ? 'पूरा स्टडी प्लान' : 'Full Schedule')}</strong>
              <div style="font-size:11.8px;color:var(--text-3);">${doneCnt}/${list.length} ${hi ? 'पूरा' : 'done'} • ${totalMins} ${hi ? 'मिनट' : 'min'}</div>
            </div>
            <span class="sp-pct-pill tabular">${pct}%</span>
          </div>
          <div class="asgn-prog-bar"><i style="width:${pct}%"></i></div>
        </div>

        ${list.length ? list.map((t) => {
          const done = isTaskDoneToday(t);
          const subLbl = (SUB_LABELS[t.subject] || SUB_LABELS.all)[hi ? 'hi' : 'en'];
          const slLbl = (SLOTS[t.slot] || SLOTS.morning)[hi ? 'hi' : 'en'];
          const dLbl = hi ? (DAY_HI[t.day] || t.day) : t.day;
          return `
            <div class="card sp-task ${done ? 'done' : ''}">
              <button type="button" class="sp-check ${done ? 'checked' : ''}" data-sp-tog="${esc(t.id)}" aria-label="Toggle task">${done ? '✓' : ''}</button>
              <div style="min-width:0;flex:1;">
                <div class="sp-task-title">${esc(t.title)}</div>
                <div class="sp-task-meta">${esc(subLbl)} • ${esc(slLbl)} • ${esc(dLbl)} • ${t.mins}m ${t.priority === 'high' ? '• 🔥' : ''}</div>
              </div>
              <button type="button" class="text-link-btn" data-sp-del="${esc(t.id)}" style="color:var(--danger);">${delConfirm === t.id ? (hi ? 'पक्का?' : 'Sure?') : '🗑'}</button>
            </div>`;
        }).join('') : `
          <div class="card empty-state">
            ${hi ? 'अभी कोई स्टडी टास्क नहीं है! "स्मार्ट प्लान" से तुरंत अपनी दिनचर्या बनाएँ।' : 'No study tasks yet! Use Smart Plan to build your custom daily schedule in 1 tap.'}
            <div class="mt-12"><button type="button" class="btn btn-primary btn-sm" id="spGoAutoEmptyBtn">✨ ${hi ? 'स्मार्ट प्लान बनाएँ' : 'Build Smart Plan'}</button></div>
          </div>`}
        ${list.some(isTaskDoneToday) ? `<div class="mt-8" style="text-align:right;"><button type="button" class="text-link-btn" id="spClearDoneBtn">${hi ? 'पूरे हुए हटाएँ' : 'Clear Completed'}</button></div>` : ''}
      `;
    };

    const renderAdd = () => `
      <div class="card asgn-form-card">
        <div class="section-title" style="margin-bottom:8px;">➕ ${hi ? 'कस्टम स्टडी टास्क जोड़ें' : 'Add Custom Study Task'}</div>
        <label class="asgn-lbl">${hi ? 'टॉपिक / टास्क का नाम *' : 'Topic / Task Title *'}</label>
        <input type="text" class="asgn-input" id="spTitleInp" maxlength="90" value="${esc(addForm.title)}" placeholder="${hi ? 'जैसे: Ohm नियम व 10 न्यूमेरिकल' : 'e.g. Ohm’s Law + 10 Numericals'}" />
        <div class="asgn-grid-2">
          <div>
            <label class="asgn-lbl">${hi ? 'विषय' : 'Subject'}</label>
            <select class="asgn-select" id="spSubSel">
              ${Object.keys(SUB_LABELS).map((k) => `<option value="${k}" ${addForm.subject === k ? 'selected' : ''}>${esc(SUB_LABELS[k][hi ? 'hi' : 'en'])}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="asgn-lbl">${hi ? 'अवधि (मिनट)' : 'Duration (mins)'}</label>
            <select class="asgn-select" id="spMinsSel">
              ${[15, 20, 30, 45, 60, 90].map((m) => `<option value="${m}" ${Number(addForm.mins) === m ? 'selected' : ''}>${m} min</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="asgn-grid-2">
          <div>
            <label class="asgn-lbl">${hi ? 'समय' : 'Time Slot'}</label>
            <select class="asgn-select" id="spSlotSel">
              ${Object.keys(SLOTS).map((k) => `<option value="${k}" ${addForm.slot === k ? 'selected' : ''}>${esc(SLOTS[k][hi ? 'hi' : 'en'])}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="asgn-lbl">${hi ? 'दिन' : 'Day'}</label>
            <select class="asgn-select" id="spDaySel">
              ${DAYS.map((d) => `<option value="${d}" ${addForm.day === d ? 'selected' : ''}>${esc(hi ? DAY_HI[d] : d)}</option>`).join('')}
            </select>
          </div>
        </div>
        <label class="asgn-lbl">${hi ? 'प्राथमिकता' : 'Priority'}</label>
        <div class="asgn-chip-row">
          ${[['high', hi ? '🔥 उच्च' : '🔥 High'], ['med', hi ? 'मध्यम' : 'Medium'], ['low', hi ? 'सामान्य' : 'Normal']].map(([k, l]) => `<button type="button" class="asgn-chip ${addForm.priority === k ? 'active' : ''}" data-sp-pri="${k}">${l}</button>`).join('')}
        </div>
        <button type="button" class="btn btn-primary w-full mt-12" id="spSaveTaskBtn">💾 ${hi ? 'प्लान में जोड़ें' : 'Add to Study Plan'}</button>
      </div>
    `;

    const renderAuto = () => {
      const weak = getWeakSubjectsSorted(state, autoOpts.cls).slice(0, 2).map((x) => SUB_LABELS[x.sid][hi ? 'hi' : 'en']).join(', ');
      return `
        <div class="asgn-hero">
          <div class="asgn-hero-badge">📅 ${hi ? 'पर्सनलाइज़्ड स्मार्ट टाइमटेबल' : 'PERSONALIZED TIMETABLE'}</div>
          <h3>${hi ? 'कस्टम स्टडी प्लान जनरेटर' : 'Auto-Build Your Study Planner'}</h3>
          <p>${hi ? `आपके कमज़ोर विषयों (${weak}) के आधार पर रोज़ाना का संतुलित शेड्यूल बनाएँ!` : `Builds a balanced daily schedule focused on your weakest subjects (${weak})!`}</p>
        </div>
        <div class="card asgn-form-card">
          <div class="asgn-grid-2">
            <div>
              <label class="asgn-lbl">${hi ? 'कक्षा' : 'Class'}</label>
              <select class="asgn-select" id="spAutoCls">
                ${Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `<option value="${c}" ${Number(autoOpts.cls) === c ? 'selected' : ''}>${hi ? `कक्षा ${c}` : `Class ${c}`}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="asgn-lbl">${hi ? 'रोज़ का समय' : 'Daily Hours'}</label>
              <select class="asgn-select" id="spAutoHrs">
                ${[1, 2, 3, 4].map((h) => `<option value="${h}" ${Number(autoOpts.hours) === h ? 'selected' : ''}>${h} ${hi ? 'घंटे / दिन' : 'hr / day'}</option>`).join('')}
              </select>
            </div>
          </div>
          <label class="asgn-lbl">${hi ? 'मुख्य लक्ष्य' : 'Study Goal'}</label>
          <div class="asgn-chip-row">
            ${[['board2027', hi ? '🎯 2027 बोर्ड' : '🎯 Board 2027'], ['weak', hi ? '📉 कमज़ोर विषय' : '📉 Weak Focus'], ['daily', hi ? '✦ दैनिक रिवीज़न' : '✦ Daily Revision']].map(([k, l]) => `<button type="button" class="asgn-chip ${autoOpts.goal === k ? 'active' : ''}" data-sp-goal="${k}">${l}</button>`).join('')}
          </div>
          <button type="button" class="btn btn-primary w-full mt-12" id="spGenPlanBtn">✨ ${hi ? 'मेरा स्टडी प्लान बनाएँ' : 'Generate Custom Plan'}</button>
        </div>
      `;
    };

    const render = () => {
      let body = '';
      if (tab === 'today') body = renderTasksList(true);
      else if (tab === 'all') body = renderTasksList(false);
      else if (tab === 'add') body = renderAdd();
      else body = renderAuto();

      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="spCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">📅 ${hi ? 'कस्टम स्टडी प्लानर' : 'Custom Study Planner'}</div>
            <div class="quiz-prog-text">${hi ? 'दैनिक लक्ष्य • टाइमटेबल • +5 XP' : 'Daily Timetable • Progress • +5 XP'}</div>
          </div>
          <span class="stat-pill xp tabular">${ensurePlan(state).length}</span>
        </div>
        <div class="asgn-tabs sup-tabs">
          <button type="button" class="${tab === 'today' ? 'active' : ''}" data-sptab="today">📌 ${hi ? 'आज' : 'Today'}</button>
          <button type="button" class="${tab === 'all' ? 'active' : ''}" data-sptab="all">📋 ${hi ? 'सभी' : 'All'}</button>
          <button type="button" class="${tab === 'add' ? 'active' : ''}" data-sptab="add">➕ ${hi ? 'जोड़ें' : 'Add'}</button>
          <button type="button" class="${tab === 'auto' ? 'active' : ''}" data-sptab="auto">✨ ${hi ? 'स्मार्ट' : 'Smart'}</button>
        </div>
        <div class="quiz-scroll"><div class="quiz-inner">${body}</div></div>
      `;

      document.getElementById('spCloseBtn').onclick = close;
      ov.querySelectorAll('[data-sptab]').forEach((b) => { b.onclick = () => { tab = b.dataset.sptab; delConfirm = null; playTone('click'); render(); }; });
      const goA = document.getElementById('spGoAutoEmptyBtn');
      if (goA) goA.onclick = () => { tab = 'auto'; render(); };

      ov.querySelectorAll('[data-sp-tog]').forEach((b) => {
        b.onclick = () => {
          const t = ensurePlan(state).find((x) => x.id === b.dataset.spTog);
          if (!t) return;
          const td = localDateKey();
          const wasDone = isTaskDoneToday(t);
          t.done = !wasDone;
          t.doneDate = t.done ? td : '';
          if (t.done && !wasDone) {
            if (ctx.awardBonusXp) ctx.awardBonusXp(5);
            else state.xp = (state.xp || 0) + 5;
            playTone('correct');
            showToast(hi ? '✅ टास्क पूरा! +5 XP मिला!' : '✅ Task completed! +5 XP earned!');
          } else {
            playTone('click');
          }
          saveState();
          render();
        };
      });
      ov.querySelectorAll('[data-sp-del]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.spDel;
          if (delConfirm !== id) { delConfirm = id; render(); return; }
          state.studyPlan = ensurePlan(state).filter((x) => x.id !== id);
          delConfirm = null;
          saveState();
          render();
        };
      });
      const cd = document.getElementById('spClearDoneBtn');
      if (cd) cd.onclick = () => {
        state.studyPlan = ensurePlan(state).filter((x) => !isTaskDoneToday(x));
        saveState();
        render();
      };

      // Add tab
      const ti = document.getElementById('spTitleInp'); if (ti) ti.oninput = () => { addForm.title = ti.value; };
      const ss = document.getElementById('spSubSel'); if (ss) ss.onchange = () => { addForm.subject = ss.value; };
      const ms = document.getElementById('spMinsSel'); if (ms) ms.onchange = () => { addForm.mins = Number(ms.value); };
      const sl = document.getElementById('spSlotSel'); if (sl) sl.onchange = () => { addForm.slot = sl.value; };
      const ds = document.getElementById('spDaySel'); if (ds) ds.onchange = () => { addForm.day = ds.value; };
      ov.querySelectorAll('[data-sp-pri]').forEach((b) => { b.onclick = () => { addForm.priority = b.dataset.spPri; render(); }; });
      const sv = document.getElementById('spSaveTaskBtn');
      if (sv) sv.onclick = () => {
        const title = addForm.title.trim().slice(0, 90);
        if (!title) { showToast(hi ? 'कृपया टास्क का नाम लिखें।' : 'Please enter a task title.'); return; }
        ensurePlan(state).unshift({
          id: uid('tp'),
          title, subject: addForm.subject, mins: Number(addForm.mins) || 30,
          slot: addForm.slot, day: addForm.day, priority: addForm.priority, done: false, doneDate: ''
        });
        if (state.studyPlan.length > 40) state.studyPlan.length = 40;
        addForm.title = '';
        saveState();
        playTone('correct');
        showToast(hi ? '✅ टास्क जुड़ गया!' : '✅ Task added to planner!');
        tab = 'today';
        render();
      };

      // Auto tab
      const ac = document.getElementById('spAutoCls'); if (ac) ac.onchange = () => { autoOpts.cls = Number(ac.value); render(); };
      const ah = document.getElementById('spAutoHrs'); if (ah) ah.onchange = () => { autoOpts.hours = Number(ah.value); };
      ov.querySelectorAll('[data-sp-goal]').forEach((b) => { b.onclick = () => { autoOpts.goal = b.dataset.spGoal; render(); }; });
      const gp = document.getElementById('spGenPlanBtn');
      if (gp) gp.onclick = () => {
        const created = generateCustomPlan(autoOpts, state);
        state.studyPlan = created.concat(ensurePlan(state).filter((x) => !x.done)).slice(0, 40);
        saveState();
        playTone('finish');
        showToast(hi ? `✅ ${created.length} स्मार्ट स्टडी टास्क तैयार!` : `✅ ${created.length} personalized study tasks created!`);
        tab = 'today';
        render();
      };
    };

    ov.classList.add('open');
    render();
  }

  function buildFlashDeck(deck, subFilter, state, hi) {
    const lang = hi ? 'hi' : 'en';
    const cards = [];

    const addNoteCards = () => {
      const tips = root.VIDYA_OFFLINE && root.VIDYA_OFFLINE.getAllTips ? root.VIDYA_OFFLINE.getAllTips(state) : [];
      tips.forEach((t) => {
        if (subFilter !== 'all' && t.subject !== subFilter) return;
        cards.push({
          id: `fc_${t.id}`,
          tag: t.tag?.[lang] || t.tag?.en || 'Formula Tip',
          sub: t.subject || 'gk',
          front: t.title?.[lang] || t.title?.en || '',
          back: t.body?.[lang] || t.body?.en || ''
        });
      });
      const packs = root.VIDYA_OFFLINE && root.VIDYA_OFFLINE.getAllPacks ? root.VIDYA_OFFLINE.getAllPacks(state) : [];
      packs.forEach((p) => {
        if (subFilter !== 'all' && p.subject !== subFilter) return;
        (p.sections || []).forEach((s, si) => {
          (s.items || []).slice(0, 3).forEach((line, li) => {
            let front = '';
            const colonIdx = line.indexOf(':');
            const arrowIdx = line.indexOf('⇒');
            if (colonIdx > 2 && colonIdx <= 42) {
              front = line.slice(0, colonIdx).trim();
            } else if (arrowIdx > 2 && arrowIdx <= 42) {
              front = line.slice(0, arrowIdx).trim();
            } else {
              const eqIdx = line.indexOf('=');
              if (eqIdx > 2 && eqIdx <= 35 && !line.includes(',')) {
                front = line.slice(0, eqIdx).trim();
              } else {
                front = `${s.h?.[lang] || s.h?.en || p.title?.[lang] || 'Formula'} #${li + 1}`;
              }
            }
            cards.push({
              id: `fc_${p.id}_${si}_${li}`,
              tag: p.type?.[lang] || 'Notes',
              sub: p.subject,
              front,
              back: line
            });
          });
        });
      });
    };

    const gatherObj = () => []
      .concat(root.VIDYA_BSEB_FEATURES ? root.VIDYA_BSEB_FEATURES.getObjBank(state) : [])
      .concat(root.VIDYA_CORE || [])
      .concat(root.VIDYA_SCIENCE || [])
      .concat((root.VIDYA_MATH && root.VIDYA_MATH.MATH_CURATED) || []);

    if (deck === 'formulas') {
      addNoteCards();
    } else if (deck === 'mistakes') {
      const wrongSet = new Set(Array.isArray(state.wrongPool) ? state.wrongPool : []);
      const seen = new Set();
      gatherObj().concat(Object.values(state.cachedQuestions || {})).forEach((q) => {
        if (!q || !q.id || !wrongSet.has(q.id) || seen.has(q.id)) return;
        if (subFilter !== 'all' && q.subject !== subFilter) return;
        seen.add(q.id);
        const ans = ((q.opts?.[lang] || q.opts?.en) || [])[q.ans] || '';
        cards.push({
          id: q.id,
          tag: hi ? 'गलती रिवीज़न' : 'Mistake Review',
          sub: q.subject || 'gk',
          front: q.q?.[lang] || q.q?.en || '',
          back: `${hi ? 'उत्तर:' : 'Answer:'} ${ans}${q.exp?.[lang] || q.exp?.en ? '\n' + (q.exp[lang] || q.exp.en) : ''}`
        });
      });
    } else {
      const seen = new Set();
      gatherObj().forEach((q) => {
        if (!q || !q.id || seen.has(q.id)) return;
        if (subFilter !== 'all' && q.subject !== subFilter) return;
        seen.add(q.id);
        const ans = ((q.opts?.[lang] || q.opts?.en) || [])[q.ans] || '';
        cards.push({
          id: q.id,
          tag: q.ch || q.subject || 'Quiz Card',
          sub: q.subject || 'gk',
          front: q.q?.[lang] || q.q?.en || '',
          back: `${hi ? 'उत्तर:' : 'Answer:'} ${ans}${q.exp?.[lang] || q.exp?.en ? '\n' + (q.exp[lang] || q.exp.en) : ''}`
        });
      });
      return shuffle(cards).slice(0, 30);
    }

    return cards.slice(0, 40);
  }

  function openFlashcards(ctx) {
    const { state, saveState, showToast, playTone } = ctx;
    const hi = state.lang === 'hi';
    ensurePlan(state);

    let ov = document.getElementById('flashOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'flashOverlay';
      ov.className = 'quiz-overlay fc-overlay';
      document.body.appendChild(ov);
    }

    let deckMode = 'formulas'; // formulas | mistakes | quiz
    let subFilter = 'all';
    let deck = buildFlashDeck(deckMode, subFilter, state, hi);
    let idx = 0;
    let flipped = false;

    const rebuild = () => {
      deck = buildFlashDeck(deckMode, subFilter, state, hi);
      idx = 0;
      flipped = false;
      render();
    };

    const close = () => {
      ov.classList.remove('open');
      if (ctx.renderActiveTab) ctx.renderActiveTab();
    };

    const render = () => {
      const masteredSet = new Set(state.flashMastered || []);
      const cur = deck[idx] || null;
      const isMast = cur && masteredSet.has(cur.id);
      const deckMastered = deck.filter((c) => masteredSet.has(c.id)).length;

      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="fcCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">🃏 ${hi ? 'क्विक रिवीज़न फ्लैशकार्ड' : 'Quick Revision Flashcards'}</div>
            <div class="quiz-prog-text">${deck.length ? `${idx + 1}/${deck.length}` : '0'} • ${hi ? 'याद हुए:' : 'Mastered:'} ${deckMastered}</div>
          </div>
          <button class="icon-btn" id="fcShufBtn" title="Shuffle" aria-label="Shuffle">🔀</button>
        </div>
        <div class="asgn-tabs">
          <button type="button" class="${deckMode === 'formulas' ? 'active' : ''}" data-fcdeck="formulas">⚡ ${hi ? 'सूत्र/नोट्स' : 'Formulas'}</button>
          <button type="button" class="${deckMode === 'mistakes' ? 'active' : ''}" data-fcdeck="mistakes">🔁 ${hi ? 'गलतियाँ' : 'Mistakes'}</button>
          <button type="button" class="${deckMode === 'quiz' ? 'active' : ''}" data-fcdeck="quiz">🎯 ${hi ? 'प्रश्न बैंक' : 'Quiz Bank'}</button>
        </div>
        <div class="quiz-scroll">
          <div class="quiz-inner">
            <div class="ol-sub-strip">
              ${Object.keys(SUB_LABELS).map((k) => `<button type="button" class="asgn-chip ${subFilter === k ? 'active' : ''}" data-fcsub="${k}">${esc(SUB_LABELS[k][hi ? 'hi' : 'en'])}</button>`).join('')}
            </div>

            ${cur ? `
              <button type="button" class="fc-card ${flipped ? 'flipped' : ''}" id="fcFlipCard">
                <div class="fc-card-top">
                  <span class="q-tag" style="background:var(--primary-soft);color:var(--primary);">${esc(cur.tag)}</span>
                  <span class="fc-side-pill">${flipped ? (hi ? 'उत्तर' : 'ANSWER') : (hi ? 'प्रश्न' : 'QUESTION')}</span>
                </div>
                <div class="fc-card-body">${esc(flipped ? cur.back : cur.front)}</div>
                <div class="fc-tap-hint">${flipped ? (hi ? 'प्रश्न देखने के लिए टैप करें ↺' : 'Tap to flip back ↺') : (hi ? 'उत्तर देखने के लिए टैप करें ↻' : 'Tap card to reveal answer ↻')}</div>
              </button>

              <div class="fc-rate-row">
                <button type="button" class="btn btn-secondary btn-sm" id="fcAgainBtn">😕 ${hi ? 'फिर से' : 'Again'}</button>
                <button type="button" class="btn btn-secondary btn-sm" id="fcGoodBtn">🙂 ${hi ? 'अच्छा' : 'Good'}</button>
                <button type="button" class="btn btn-primary btn-sm" id="fcMastBtn">${isMast ? '✓ ' : '⚡ '}${hi ? 'याद हो गया' : 'Mastered'}</button>
              </div>

              <div class="fc-nav-row">
                <button type="button" class="btn btn-secondary btn-sm" id="fcPrevBtn" ${idx === 0 ? 'disabled style="opacity:0.45"' : ''}>‹ ${hi ? 'पिछला' : 'Prev'}</button>
                ${root.VIDYA_SUPPORT ? `<button type="button" class="text-link-btn" id="fcReportBtn">⚑ ${hi ? 'गलती रिपोर्ट' : 'Report Card'}</button>` : '<span></span>'}
                <button type="button" class="btn btn-secondary btn-sm" id="fcNextBtn" ${idx >= deck.length - 1 ? 'disabled style="opacity:0.45"' : ''}>${hi ? 'अगला' : 'Next'} ›</button>
              </div>` : `
              <div class="card empty-state">
                ${deckMode === 'mistakes'
                  ? (hi ? 'शानदार! अभी दोहराने के लिए कोई गलत प्रश्न नहीं है।' : 'Awesome! No mistake flashcards pending right now.')
                  : (hi ? 'इस विषय में कोई कार्ड नहीं मिला।' : 'No flashcards found for this filter.')}
              </div>`}
          </div>
        </div>
      `;

      document.getElementById('fcCloseBtn').onclick = close;
      document.getElementById('fcShufBtn').onclick = () => { deck = shuffle(deck); idx = 0; flipped = false; playTone('click'); render(); };
      ov.querySelectorAll('[data-fcdeck]').forEach((b) => { b.onclick = () => { deckMode = b.dataset.fcdeck; playTone('click'); rebuild(); }; });
      ov.querySelectorAll('[data-fcsub]').forEach((b) => { b.onclick = () => { subFilter = b.dataset.fcsub; rebuild(); }; });

      const fc = document.getElementById('fcFlipCard');
      if (fc) fc.onclick = () => { flipped = !flipped; playTone('click'); render(); };
      const prev = document.getElementById('fcPrevBtn');
      if (prev) prev.onclick = () => { if (idx > 0) { idx--; flipped = false; render(); } };
      const next = document.getElementById('fcNextBtn');
      if (next) next.onclick = () => { if (idx < deck.length - 1) { idx++; flipped = false; render(); } };
      const again = document.getElementById('fcAgainBtn');
      if (again) again.onclick = () => {
        if (!cur) return;
        state.flashMastered = (state.flashMastered || []).filter((x) => x !== cur.id);
        if (deck.length > 1) {
          const item = deck.splice(idx, 1)[0];
          if (idx >= deck.length) {
            // Reinsert earlier and advance to start so user does not see same card immediately
            deck.push(item);
            idx = 0;
          } else {
            deck.push(item);
          }
        }
        flipped = false;
        saveState();
        showToast(hi ? 'यह कार्ड फिर आएगा!' : 'Moved to end for review!');
        render();
      };
      const good = document.getElementById('fcGoodBtn');
      if (good) good.onclick = () => {
        flipped = false;
        if (idx < deck.length - 1) idx++;
        else showToast(hi ? '🎉 डेक पूरा हुआ!' : '🎉 Deck completed!');
        render();
      };
      const mast = document.getElementById('fcMastBtn');
      if (mast) mast.onclick = () => {
        if (!cur) return;
        if (!Array.isArray(state.flashMastered)) state.flashMastered = [];
        if (!state.flashMastered.includes(cur.id)) {
          state.flashMastered.push(cur.id);
          if (state.flashMastered.length > 300) state.flashMastered.shift();
          playTone('correct');
        }
        saveState();
        flipped = false;
        if (idx < deck.length - 1) idx++;
        render();
      };
      const rep = document.getElementById('fcReportBtn');
      if (rep) rep.onclick = () => {
        if (cur && root.VIDYA_SUPPORT) {
          root.VIDYA_SUPPORT.openSupport(ctx, {
            tab: 'report',
            cat: 'question',
            qRef: `Flashcard | ${cur.id} | ${cur.sub}`,
            msg: cur.front.slice(0, 140)
          });
        }
      };
    };

    ov.classList.add('open');
    render();
  }

  root.VIDYA_STUDY_TOOLS = {
    openStudyPlanner,
    openFlashcards,
    generateCustomPlan
  };
})(typeof window !== 'undefined' ? window : globalThis);
