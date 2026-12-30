/* VidyaStreak Events Arena: Mazedaar Live-Style Question Events, Boss Battles, Combo Challenges & Topper Missions */
(function (root) {
  'use strict';

  const LEAGUES = [
    { min: 0, id: 'bronze', emoji: '🥉', en: 'Bronze Scholar', hi: 'ब्रॉन्ज़ स्कॉलर', color: '#CD7F32', bg: 'rgba(205,127,50,0.16)' },
    { min: 300, id: 'silver', emoji: '🥈', en: 'Silver Rising', hi: 'सिल्वर राइज़िंग', color: '#64748B', bg: 'rgba(148,163,184,0.2)' },
    { min: 700, id: 'gold', emoji: '🥇', en: 'Gold Topper', hi: 'गोल्ड टॉपर', color: '#D97706', bg: 'rgba(245,158,11,0.18)' },
    { min: 1200, id: 'diamond', emoji: '💎', en: 'Diamond Legend', hi: 'डायमंड लेजेंड', color: '#2563EB', bg: 'rgba(59,130,246,0.18)' },
    { min: 1800, id: 'champion', emoji: '👑', en: 'Bihar Champion', hi: 'बिहार चैंपियन', color: '#7C3AED', bg: 'rgba(139,92,246,0.2)' }
  ];

  // Weekday rotating spotlight event
  const SPOTLIGHT_BY_DAY = [
    { sub: 'all', en: 'Sunday Maha Mix', hi: 'रविवार महा मिक्स (सभी विषय)', icon: '🌟' },
    { sub: 'math', en: 'Monday Math Storm', hi: 'सोमवार गणित तूफ़ान', icon: '📐' },
    { sub: 'physics', en: 'Tuesday Physics Lab', hi: 'मंगलवार भौतिकी लैब', icon: '⚡' },
    { sub: 'chemistry', en: 'Wednesday Chem Clash', hi: 'बुधवार रसायन क्लैश', icon: '🧪' },
    { sub: 'biology', en: 'Thursday Bio Rush', hi: 'गुरुवार जीव वि. रश', icon: '🧬' },
    { sub: 'gk', en: 'Friday SST & GK Cup', hi: 'शुक्रवार सामाजिक/GK कप', icon: '🌍' },
    { sub: 'hindi', en: 'Saturday Hindi Sangram', hi: 'शनिवार हिंदी संग्राम', icon: '📖' }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getMidnightCountdown() {
    const now = new Date();
    const mid = new Date(now);
    mid.setHours(24, 0, 0, 0);
    const diff = Math.max(0, Math.floor((mid - now) / 1000));
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    return `${h}h ${String(m).padStart(2, '0')}m`;
  }

  function getLeague(xp) {
    let cur = LEAGUES[0];
    let nxt = LEAGUES[1] || null;
    for (let i = 0; i < LEAGUES.length; i++) {
      if (xp >= LEAGUES[i].min) {
        cur = LEAGUES[i];
        nxt = LEAGUES[i + 1] || null;
      }
    }
    const pct = nxt ? Math.min(100, Math.max(0, Math.round(((xp - cur.min) / (nxt.min - cur.min)) * 100))) : 100;
    return { cur, nxt, pct };
  }

  function ensureEventState(state) {
    const tk = todayKey();
    if (!state.events || typeof state.events !== 'object') {
      state.events = {
        played: 0,
        wins: 0,
        bossWins: 0,
        bestCombo: 0,
        eventXp: 0,
        todayDate: tk,
        todayEvents: 0,
        todayCombo: 0,
        todayBossWin: 0,
        claimed: []
      };
    }
    if (state.events.todayDate !== tk) {
      state.events.todayDate = tk;
      state.events.todayEvents = 0;
      state.events.todayCombo = 0;
      state.events.todayBossWin = 0;
      state.events.claimed = [];
    }
    if (!Array.isArray(state.events.claimed)) state.events.claimed = [];
    return state.events;
  }

  function getSpotlight() {
    return SPOTLIGHT_BY_DAY[new Date().getDay()] || SPOTLIGHT_BY_DAY[0];
  }

  function getMissions(ev, hi) {
    return [
      {
        id: 'm_play1',
        emoji: '🎮',
        title: hi ? 'आज 1 Event खेलें' : 'Play 1 Event today',
        cur: Math.min(1, ev.todayEvents || 0),
        goal: 1,
        reward: 35
      },
      {
        id: 'm_combo3',
        emoji: '🔥',
        title: hi ? 'लगातार 3× कॉम्बो बनाएँ' : 'Hit a 3× answer combo',
        cur: Math.min(3, ev.todayCombo || 0),
        goal: 3,
        reward: 45
      },
      {
        id: 'm_boss',
        emoji: '👑',
        title: hi ? '1 Boss / Rival को हराएँ' : 'Defeat 1 Rival Boss',
        cur: Math.min(1, ev.todayBossWin || 0),
        goal: 1,
        reward: 65
      }
    ];
  }

  function renderHomeTeaserHtml(state) {
    const hi = state.lang === 'hi';
    const ev = ensureEventState(state);
    const sp = getSpotlight();
    const lg = getLeague(state.xp || 0);
    const cd = getMidnightCountdown();
    return `
      <section class="ev-home-card">
        <div class="ev-home-top">
          <div>
            <span class="ev-live-pill"><span class="ub-dot"></span> ${hi ? `लाइव इवेंट • ${cd}` : `LIVE EVENT • ${cd}`}</span>
            <h3 class="ev-home-title">${sp.icon} ${esc(hi ? sp.hi : sp.en)}</h3>
            <p class="ev-home-sub">${hi ? `लीग: ${lg.cur.emoji} ${lg.cur.hi} • बॉस बैटल, रैपिड फायर व कॉम्बो XP!` : `League: ${lg.cur.emoji} ${lg.cur.en} • Boss Battle, Rapid Fire & Combo XP!`}</p>
          </div>
          <div class="ev-home-badge tabular">🏆 ${ev.wins}</div>
        </div>
        <div class="ev-home-btns">
          <button class="ev-cta-btn primary" id="homeOpenBlitzBtn">⚡ ${hi ? 'रैपिड फायर' : 'Rapid Fire'}</button>
          <button class="ev-cta-btn boss" id="homeOpenBossBtn">⚔️ ${hi ? 'बॉस बैटल' : 'Boss Battle'}</button>
          <button class="ev-cta-btn ghost" id="homeOpenArenaBtn">${hi ? 'सभी इवेंट्स →' : 'All Events →'}</button>
        </div>
      </section>
    `;
  }

  function renderArenaHtml(state, nextRival) {
    const hi = state.lang === 'hi';
    const ev = ensureEventState(state);
    const lg = getLeague(state.xp || 0);
    const sp = getSpotlight();
    const cd = getMidnightCountdown();
    const wrongCount = Array.isArray(state.wrongPool) ? state.wrongPool.length : 0;
    const missions = getMissions(ev, hi);

    const rivalGap = nextRival ? Math.max(1, (Number(nextRival.xp) || 0) - (Number(state.xp) || 0)) : 0;
    const rivalName = nextRival ? String(nextRival.name || 'Rival').replace(' (Target)', '') : '';

    return `
      <!-- League Card -->
      <div class="ev-league-card" style="--lg-color:${lg.cur.color};--lg-bg:${lg.cur.bg}">
        <div class="ev-lg-top">
          <div class="ev-lg-icon">${lg.cur.emoji}</div>
          <div style="flex:1;min-width:0;">
            <div class="ev-lg-name">${esc(hi ? lg.cur.hi : lg.cur.en)}</div>
            <div class="ev-lg-sub tabular">${lg.nxt ? (hi ? `अगली लीग ${lg.nxt.emoji} ${lg.nxt.hi} के लिए ${lg.nxt.min - state.xp} XP बाकी` : `${lg.nxt.min - state.xp} XP to ${lg.nxt.emoji} ${lg.nxt.en}`) : (hi ? 'आप सबसे बड़ी लीग में हैं!' : 'Top League Unlocked!')}</div>
          </div>
          <div class="ev-cd-chip tabular">⏳ ${cd}</div>
        </div>
        <div class="ev-lg-bar"><i style="width:${lg.pct}%"></i></div>
        <div class="ev-mini-stats">
          <span>🎮 <strong class="tabular">${ev.played}</strong> ${hi ? 'खेले' : 'Played'}</span>
          <span>⚔️ <strong class="tabular">${ev.bossWins}</strong> ${hi ? 'बॉस जीते' : 'Boss KOs'}</span>
          <span>🔥 <strong class="tabular">${ev.bestCombo}×</strong> ${hi ? 'बेस्ट कॉम्बो' : 'Best Combo'}</span>
          <span>⭐ <strong class="tabular">+${ev.eventXp}</strong> XP</span>
        </div>
      </div>

      ${nextRival ? `
        <div class="ev-rival-card">
          <div class="ev-rival-info">
            <span class="ev-rival-ava">${esc(nextRival.avatar || '🌟')}</span>
            <div style="flex:1;min-width:0;">
              <div class="ev-rival-title">${hi ? `अगला लक्ष्य: ${esc(rivalName)}` : `Next Rival: ${esc(rivalName)}`}</div>
              <div class="ev-rival-sub tabular">${hi ? `आगे निकलने के लिए सिर्फ़ <strong>${rivalGap} XP</strong> चाहिए!` : `Only <strong>${rivalGap} XP</strong> behind to overtake!`}</div>
            </div>
            <button class="ev-rival-btn" data-start-event="boss">⚔️ ${hi ? 'हराएँ' : 'Duel'}</button>
          </div>
        </div>` : `
        <div class="ev-rival-card top">
          <div class="ev-rival-info">
            <span class="ev-rival-ava">👑</span>
            <div style="flex:1;">
              <div class="ev-rival-title">${hi ? 'आप #1 चैंपियन हैं!' : 'You are #1 Champion!'}</div>
              <div class="ev-rival-sub">${hi ? 'अपना स्थान बचाने के लिए इवेंट्स खेलते रहें!' : 'Keep winning events to defend your crown!'}</div>
            </div>
          </div>
        </div>`}

      <!-- Fun Events Grid -->
      <div class="section-head" style="margin-top:14px;">
        <div class="section-title">🎪 ${hi ? 'मज़ेदार क्वेश्चन इवेंट्स' : 'Fun Question Events'}</div>
        <div class="section-sub">${hi ? 'XP बूस्टर + कॉम्बो' : 'XP Booster + Combo'}</div>
      </div>
      <div class="ev-grid">
        <button class="ev-card ev-blitz" data-start-event="blitz">
          <span class="ev-badge">2× XP</span>
          <div class="ev-icon">⚡</div>
          <div class="ev-name">${hi ? 'रैपिड फायर ब्लिट्ज़' : 'Rapid Fire Blitz'}</div>
          <div class="ev-desc">${hi ? '8 प्रश्न • 12s हर प्रश्न • कॉम्बो मल्टीप्लायर!' : '8 Qs • 12s each • Combo multiplier!'}</div>
        </button>

        <button class="ev-card ev-boss" data-start-event="boss">
          <span class="ev-badge">+100 XP</span>
          <div class="ev-icon">⚔️</div>
          <div class="ev-name">${hi ? 'टॉपर बॉस बैटल' : 'Topper Boss Battle'}</div>
          <div class="ev-desc">${hi ? `3 लाइफ ❤️❤️❤️ • ${esc(rivalName || 'Champion')} को हराएँ!` : `3 Lives ❤️❤️❤️ • Beat ${esc(rivalName || 'Champion')}!`}</div>
        </button>

        <button class="ev-card ev-spot" data-start-event="spotlight">
          <span class="ev-badge">TODAY</span>
          <div class="ev-icon">${sp.icon}</div>
          <div class="ev-name">${esc(hi ? sp.hi : sp.en)}</div>
          <div class="ev-desc">${hi ? `रोज़ नया विषय • +50 बोनस XP • ${cd}` : `Daily special • +50 bonus XP • ${cd}`}</div>
        </button>

        <button class="ev-card ev-revenge" data-start-event="revenge" ${wrongCount === 0 ? 'data-empty="1"' : ''}>
          <span class="ev-badge">${wrongCount > 0 ? `${wrongCount} Qs` : 'DONE'}</span>
          <div class="ev-icon">🔁</div>
          <div class="ev-name">${hi ? 'गलती बदला ड्यूएल' : 'Mistake Revenge'}</div>
          <div class="ev-desc">${wrongCount > 0 ? (hi ? `${wrongCount} गलत प्रश्नों को क्लियर कर XP जीतें!` : `Rescue ${wrongCount} tagged Qs for bonus XP!`) : (hi ? 'कोई गलत प्रश्न पेंडिंग नहीं! 🎉' : 'All mistake tags cleared! 🎉')}</div>
        </button>
      </div>

      <!-- Daily Event Missions -->
      <div class="card ev-missions-card">
        <div class="ev-m-head">
          <span>🎯 ${hi ? 'आज के मिशन (Claim Bonus XP)' : 'Today’s Missions (Claim Bonus XP)'}</span>
          <span class="ev-cd-chip tabular">⏳ ${cd}</span>
        </div>
        ${missions.map((m) => {
          const done = m.cur >= m.goal;
          const claimed = ev.claimed.includes(m.id);
          const pct = Math.min(100, Math.round((m.cur / m.goal) * 100));
          return `
            <div class="ev-m-row ${done ? 'done' : ''}">
              <div class="ev-m-ico">${m.emoji}</div>
              <div style="flex:1;min-width:0;">
                <div class="ev-m-title">${esc(m.title)}</div>
                <div class="ev-m-bar"><i style="width:${pct}%"></i></div>
                <div class="ev-m-meta tabular">${m.cur}/${m.goal} • +${m.reward} XP</div>
              </div>
              ${claimed
                ? `<span class="ev-claimed-pill">✓ ${hi ? 'मिला' : 'Claimed'}</span>`
                : (done
                    ? `<button class="ev-claim-btn" data-claim-mission="${m.id}" data-claim-xp="${m.reward}">+${m.reward} XP</button>`
                    : `<span class="ev-lock-pill tabular">${pct}%</span>`)}
            </div>`;
        }).join('')}
      </div>
    `;
  }

  // ================= SELF-CONTAINED EVENT ARENA RUNNER OVERLAY =================
  let activeEv = null;
  let evTimer = null;

  function stopEvTimer() {
    if (evTimer) { clearInterval(evTimer); evTimer = null; }
  }

  function getEventOverlay() {
    let ov = document.getElementById('eventOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'eventOverlay';
      ov.className = 'quiz-overlay ev-overlay';
      document.body.appendChild(ov);
    }
    return ov;
  }

  function buildEventQuestions(kind, state) {
    const rawPool = root.VIDYA_BSEB_FEATURES
      ? root.VIDYA_BSEB_FEATURES.getObjBank(state)
      : [];
    const smart = root.VIDYA_SMART_Q;

    if (kind === 'revenge') {
      const ids = Array.isArray(state.wrongPool) ? state.wrongPool : [];
      const map = Object.fromEntries(rawPool.map((q) => [q.id, q]));
      const cached = state.cachedQuestions || {};
      const list = ids.map((id) => map[id] || cached[id]).filter(Boolean);
      return list.slice(0, 8).map((q) => Object.assign({}, q, { _reviewTag: true }));
    }

    const sp = getSpotlight();
    let pool = rawPool.slice();
    if (kind === 'spotlight' && sp.sub !== 'all') {
      const filtered = pool.filter((q) => q.subject === sp.sub);
      if (filtered.length >= 6) pool = filtered;
    } else if (kind === 'boss' || kind === 'blitz') {
      // Mix user's class priority (10 or 12 if chosen, else all)
      const prefCls = (state.selectedClass === 10 || state.selectedClass === 12) ? state.selectedClass : null;
      if (prefCls) {
        const clsPool = pool.filter((q) => Number(q.examClass) === prefCls);
        if (clsPool.length >= 10) pool = clsPool;
      }
    }

    const want = kind === 'boss' ? 7 : 8;
    if (smart) {
      return smart.pickQuestions(pool, want, state, {
        clsFilter: (state.selectedClass === 10 || state.selectedClass === 12) ? state.selectedClass : 'all',
        subFilter: kind === 'spotlight' ? sp.sub : 'all',
        autoFill: true
      });
    }
    return pool.sort(() => Math.random() - 0.5).slice(0, want);
  }

  function startEvent(kind, ctx, rivalName) {
    const { state, showToast, playTone } = ctx;
    const hi = state.lang === 'hi';
    const qs = buildEventQuestions(kind, state);
    if (!qs.length) {
      showToast(kind === 'revenge'
        ? (hi ? '🎉 कोई गलत प्रश्न पेंडिंग नहीं है!' : '🎉 No wrong questions pending!')
        : (hi ? 'कोई प्रश्न उपलब्ध नहीं है।' : 'No questions available.'));
      return;
    }

    const sp = getSpotlight();
    const meta = {
      blitz: { icon: '⚡', title: hi ? 'रैपिड फायर ब्लिट्ज़' : 'Rapid Fire Blitz', perQ: 12, lives: 99, bonus: 30 },
      boss: { icon: '⚔️', title: hi ? `बॉस: ${rivalName || 'टॉपर'}` : `Boss: ${rivalName || 'Topper'}`, perQ: 20, lives: 3, bonus: 100 },
      spotlight: { icon: sp.icon, title: hi ? sp.hi : sp.en, perQ: 22, lives: 99, bonus: 50 },
      revenge: { icon: '🔁', title: hi ? 'गलती बदला ड्यूएल' : 'Mistake Revenge', perQ: 25, lives: 99, bonus: 40 }
    }[kind];

    activeEv = {
      kind,
      meta,
      rivalName: rivalName || '',
      questions: qs,
      index: 0,
      lives: meta.lives,
      combo: 0,
      maxCombo: 0,
      correct: 0,
      wrong: 0,
      scoreXp: 0,
      answered: false,
      pickedOpt: null,
      timeLeft: meta.perQ,
      finished: false,
      won: false,
      ctx,
      wrongIds: [],
      correctIds: [],
      qMap: {}
    };

    playTone('click');
    const ov = getEventOverlay();
    ov.classList.add('open');
    renderEventView();
    startEvTimer();
  }

  function startEvTimer() {
    stopEvTimer();
    evTimer = setInterval(() => {
      if (!activeEv || activeEv.finished || activeEv.answered) return;
      activeEv.timeLeft--;
      const tEl = document.getElementById('evTimerChip');
      if (tEl) {
        tEl.textContent = `⏱ ${activeEv.timeLeft}s`;
        tEl.classList.toggle('urgent', activeEv.timeLeft <= 4);
      }
      if (activeEv.timeLeft <= 0) {
        answerEvent(-1); // timeout counts as wrong
      }
    }, 1000);
  }

  function answerEvent(optIdx) {
    if (!activeEv || activeEv.answered || activeEv.finished) return;
    const { state, playTone } = activeEv.ctx;
    const q = activeEv.questions[activeEv.index];
    activeEv.answered = true;
    activeEv.pickedOpt = optIdx;

    const ok = optIdx === q.ans;
    if (ok) {
      activeEv.correct++;
      activeEv.combo++;
      if (activeEv.combo > activeEv.maxCombo) activeEv.maxCombo = activeEv.combo;
      const mult = activeEv.combo >= 4 ? 3 : activeEv.combo >= 2 ? 2 : 1;
      const base = activeEv.kind === 'blitz' ? 14 : 12;
      activeEv.scoreXp += base * mult;
      activeEv.correctIds.push(q.id);
      playTone('correct');
    } else {
      activeEv.wrong++;
      activeEv.combo = 0;
      activeEv.wrongIds.push(q.id);
      activeEv.qMap[q.id] = q;
      if (activeEv.kind === 'boss') activeEv.lives = Math.max(0, activeEv.lives - 1);
      playTone('wrong');
    }

    renderEventView();
    setTimeout(() => {
      if (!activeEv || activeEv.finished) return;
      const bossDead = activeEv.kind === 'boss' && activeEv.lives <= 0;
      const lastDone = activeEv.index >= activeEv.questions.length - 1;
      if (bossDead || lastDone) finishEvent();
      else {
        activeEv.index++;
        activeEv.answered = false;
        activeEv.pickedOpt = null;
        activeEv.timeLeft = activeEv.meta.perQ;
        renderEventView();
      }
    }, ok ? 850 : 1250);
  }

  function finishEvent() {
    if (!activeEv || activeEv.finished) return;
    stopEvTimer();
    activeEv.finished = true;
    const { state, saveState, applyThemeAndLang, playTone, recordExternalResult } = activeEv.ctx;
    const ev = ensureEventState(state);

    const total = activeEv.questions.length;
    const pct = Math.round((activeEv.correct / Math.max(1, total)) * 100);
    const won = activeEv.kind === 'boss'
      ? (activeEv.lives > 0 && pct >= 55)
      : pct >= 50;
    activeEv.won = won;

    const bonus = won ? activeEv.meta.bonus : Math.round(activeEv.meta.bonus * 0.25);
    const totalXp = activeEv.scoreXp + bonus;
    activeEv.finalXp = totalXp;
    activeEv.bonusXp = bonus;

    ev.played = (ev.played || 0) + 1;
    ev.todayEvents = (ev.todayEvents || 0) + 1;
    ev.eventXp = (ev.eventXp || 0) + totalXp;
    if (won) ev.wins = (ev.wins || 0) + 1;
    if (activeEv.kind === 'boss' && won) {
      ev.bossWins = (ev.bossWins || 0) + 1;
      ev.todayBossWin = (ev.todayBossWin || 0) + 1;
    }
    if (activeEv.maxCombo > (ev.bestCombo || 0)) ev.bestCombo = activeEv.maxCombo;
    if (activeEv.maxCombo > (ev.todayCombo || 0)) ev.todayCombo = activeEv.maxCombo;

    if (typeof recordExternalResult === 'function') {
      const bySub = {};
      activeEv.questions.forEach((q, i) => {
        if (!bySub[q.subject]) bySub[q.subject] = { total: 0, correct: 0 };
        bySub[q.subject].total++;
        if (activeEv.correctIds.includes(q.id)) bySub[q.subject].correct++;
      });
      recordExternalResult({
        title: { en: `Event: ${activeEv.meta.title}`, hi: `इवेंट: ${activeEv.meta.title}` },
        cls: state.selectedClass,
        correct: activeEv.correct,
        total,
        xpEarned: totalXp,
        bySub,
        wrongIds: activeEv.wrongIds,
        correctIds: activeEv.correctIds,
        questionsMap: activeEv.qMap
      });
    } else {
      state.xp = (state.xp || 0) + totalXp;
      saveState();
      applyThemeAndLang();
    }

    playTone('finish');
    renderEventView();
    if (root.VIDYA_ADS) root.VIDYA_ADS.maybeShowAfterQuiz('event_' + activeEv.kind);
  }

  function closeEvent() {
    stopEvTimer();
    const ctx = activeEv ? activeEv.ctx : null;
    activeEv = null;
    const ov = document.getElementById('eventOverlay');
    if (ov) ov.classList.remove('open');
    if (ctx && typeof ctx.renderActiveTab === 'function') ctx.renderActiveTab();
  }

  function renderEventView() {
    if (!activeEv) return;
    const ov = getEventOverlay();
    const { state } = activeEv.ctx;
    const hi = state.lang === 'hi';

    if (activeEv.finished) {
      const pct = Math.round((activeEv.correct / Math.max(1, activeEv.questions.length)) * 100);
      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="evCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">${activeEv.meta.icon} ${esc(activeEv.meta.title)}</div>
            <div class="quiz-prog-text">${hi ? 'इवेंट परिणाम' : 'Event Result'}</div>
          </div>
          <span class="stat-pill xp tabular">+${activeEv.finalXp} XP</span>
        </div>
        <div class="quiz-scroll">
          <div class="quiz-inner ev-result-wrap">
            <div class="ev-res-trophy">${activeEv.won ? '🏆' : '💪'}</div>
            <h2 class="ev-res-title">${activeEv.won ? (hi ? 'ज़बरदस्त जीत!' : 'Victory!') : (hi ? 'अच्छा प्रयास!' : 'Good Fight!')}</h2>
            <p class="ev-res-sub">${activeEv.kind === 'boss' && activeEv.won ? (hi ? 'आपने बॉस को हराकर रैंक बढ़ा ली!' : 'You knocked out the Boss Rival!') : (hi ? 'बेस्ट कॉम्बो और XP आपके लीडरबोर्ड में जुड़ गए!' : 'Your combo XP has been added to your Rank!')}</p>
            <div class="ev-res-grid">
              <div class="ev-res-box"><strong class="tabular">${activeEv.correct}/${activeEv.questions.length}</strong><span>${hi ? 'सही' : 'Correct'}</span></div>
              <div class="ev-res-box"><strong class="tabular">${pct}%</strong><span>${hi ? 'सटीकता' : 'Accuracy'}</span></div>
              <div class="ev-res-box"><strong class="tabular">${activeEv.maxCombo}×</strong><span>${hi ? 'बेस्ट कॉम्बो' : 'Best Combo'}</span></div>
              <div class="ev-res-box"><strong class="tabular">+${activeEv.bonusXp}</strong><span>${hi ? 'बोनस XP' : 'Bonus XP'}</span></div>
            </div>
            <div class="ev-res-actions">
              <button class="btn btn-primary" id="evReplayBtn" style="flex:1;">↻ ${hi ? 'फिर से खेलें' : 'Play Again'}</button>
              <button class="btn btn-secondary" id="evDoneBtn" style="flex:1;">🏆 ${hi ? 'लीडरबोर्ड' : 'Leaderboard'}</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById('evCloseBtn').onclick = closeEvent;
      document.getElementById('evDoneBtn').onclick = closeEvent;
      document.getElementById('evReplayBtn').onclick = () => startEvent(activeEv.kind, activeEv.ctx, activeEv.rivalName);
      return;
    }

    const q = activeEv.questions[activeEv.index];
    const opts = q.opts[state.lang] || q.opts.en;
    const keys = ['A', 'B', 'C', 'D'];
    const pct = ((activeEv.index + 1) / activeEv.questions.length) * 100;
    const heartsHtml = activeEv.kind === 'boss'
      ? `<span class="ev-hearts">${'❤️'.repeat(activeEv.lives)}${'🖤'.repeat(Math.max(0, 3 - activeEv.lives))}</span>`
      : '';
    const comboMult = activeEv.combo >= 4 ? '3×' : activeEv.combo >= 2 ? '2×' : '';

    ov.innerHTML = `
      <div class="quiz-header">
        <button class="icon-btn" id="evCloseBtn" aria-label="Exit">✕</button>
        <div class="quiz-header-center">
          <div class="quiz-title-text">${activeEv.meta.icon} ${esc(activeEv.meta.title)}</div>
          <div class="quiz-prog-text tabular">Q ${activeEv.index + 1}/${activeEv.questions.length} ${heartsHtml}</div>
        </div>
        <span class="timer-pill tabular ${activeEv.timeLeft <= 4 ? 'urgent' : ''}" id="evTimerChip">⏱ ${activeEv.timeLeft}s</span>
      </div>
      <div class="quiz-progress-bar"><i style="width:${pct}%;background:linear-gradient(90deg,#F59E0B,#EF4444)"></i></div>
      <div class="quiz-scroll">
        <div class="quiz-inner">
          <div class="ev-hud-row">
            <span class="smart-pill auto tabular">⭐ +${activeEv.scoreXp} XP</span>
            ${activeEv.combo >= 2 ? `<span class="ev-combo-pill">🔥 ${activeEv.combo} COMBO (${comboMult})</span>` : `<span class="smart-pill">${hi ? 'कॉम्बो बनाएँ!' : 'Build combo!'}</span>`}
            ${q._reviewTag ? `<span class="q-tag review-tag">🔁 ${hi ? 'गलती टैग' : 'Review'}</span>` : ''}
          </div>
          <div class="q-card q-enter">
            <div class="q-text">${esc(q.q[state.lang] || q.q.en)}</div>
          </div>
          <div class="options-list">
            ${opts.map((txt, idx) => {
              let cls = '';
              if (activeEv.answered) {
                if (idx === q.ans) cls = 'correct';
                else if (idx === activeEv.pickedOpt) cls = 'wrong';
              }
              return `<button class="opt-btn ${cls}" data-ev-opt="${idx}" ${activeEv.answered ? 'disabled' : ''}>
                <span class="opt-key">${keys[idx]}</span>
                <span class="opt-label">${esc(txt)}</span>
              </button>`;
            }).join('')}
          </div>
          ${activeEv.answered ? `
            <div class="exp-card ${activeEv.pickedOpt === q.ans ? 'good' : 'bad'}">
              <div class="exp-title">${activeEv.pickedOpt === q.ans ? (hi ? '🔥 सही जवाब!' : '🔥 Nailed it!') : (activeEv.pickedOpt === -1 ? (hi ? '⏱ समय समाप्त!' : '⏱ Time up!') : (hi ? '❌ चूक गए!' : '❌ Missed!'))}</div>
              <div class="exp-body">${esc(q.exp[state.lang] || q.exp.en)}</div>
            </div>` : ''}
        </div>
      </div>
    `;

    document.getElementById('evCloseBtn').onclick = closeEvent;
    ov.querySelectorAll('[data-ev-opt]').forEach((btn) => {
      btn.onclick = () => answerEvent(Number(btn.dataset.evOpt));
    });
  }

  function bindArenaEvents(panel, ctx, rivalName) {
    const { state, saveState, applyThemeAndLang, showToast, playTone, renderActiveTab } = ctx;
    const ev = ensureEventState(state);
    const hi = state.lang === 'hi';

    panel.querySelectorAll('[data-start-event]').forEach((btn) => {
      btn.onclick = () => startEvent(btn.dataset.startEvent, ctx, rivalName);
    });
    panel.querySelectorAll('[data-claim-mission]').forEach((btn) => {
      btn.onclick = () => {
        const curEv = ensureEventState(state);
        const mid = btn.dataset.claimMission;
        const rxp = Number(btn.dataset.claimXp) || 35;
        if (curEv.claimed.includes(mid)) return;
        const validMission = getMissions(curEv, hi).find((m) => m.id === mid && m.cur >= m.goal);
        if (!validMission) {
          renderActiveTab();
          return;
        }
        curEv.claimed.push(mid);
        curEv.eventXp = (curEv.eventXp || 0) + rxp;
        state.xp = (state.xp || 0) + rxp;
        saveState();
        applyThemeAndLang();
        playTone('finish');
        showToast(hi ? `🎉 +${rxp} बोनस XP मिला!` : `🎉 Claimed +${rxp} bonus XP!`);
        renderActiveTab();
      };
    });
  }

  root.VIDYA_EVENTS = {
    getLeague,
    ensureEventState,
    renderHomeTeaserHtml,
    renderArenaHtml,
    bindArenaEvents,
    startEvent
  };
})(typeof window !== 'undefined' ? window : globalThis);
