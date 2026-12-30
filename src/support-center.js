/* VidyaStreak — Help & Support Center (FAQ + Troubleshooter + Issue Tickets + Diagnostics + Direct Email/WhatsApp)
 * 100% offline-first, CSP-safe, bilingual EN/HI, zero hardcoded fake contact info.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ensureTickets(state) {
    if (!Array.isArray(state.supportTickets)) state.supportTickets = [];
    return state.supportTickets;
  }

  const DEFAULT_SUPPORT_EMAIL = 'kumarshankar87099@gmail.com';

  function ensureContact(state) {
    if (!state.supportContact || typeof state.supportContact !== 'object') {
      state.supportContact = { email: DEFAULT_SUPPORT_EMAIL, whatsapp: '' };
    }
    if (!String(state.supportContact.email || '').trim()) {
      state.supportContact.email = DEFAULT_SUPPORT_EMAIL;
    }
    return state.supportContact;
  }

  function buildDiagnostics(state) {
    const appVer = root.VIDYA_APP_VERSION || '1.3.1';
    const isApk = location.protocol === 'file:' || !!(root.VidyaPrint && typeof root.VidyaPrint.checkNativeUpdate === 'function');
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const lines = [
      `App: VidyaStreak v${appVer} (${isApk ? 'Android APK' : 'Web/PWA'})`,
      `Date: ${now}`,
      `Class: ${state.selectedClass || 8} | Lang: ${state.lang || 'en'} | Theme: ${state.theme || 'light'}`,
      `Streak: ${state.streak?.current || 0} (Best: ${state.streak?.best || 0}, Goal: ${state.streak?.dailyGoal || 5})`,
      `XP: ${state.xp || 0} | Qs Solved: ${state.stats?.totalQs || 0} | Wrong Pool: ${(state.wrongPool || []).length}`,
      `Auto-Add Qs: ${(state.autoQuestions || []).length} | Assignments: ${(state.assignments || []).length}`,
      `Screen: ${window.innerWidth}x${window.innerHeight} | Online: ${navigator.onLine ? 'Yes' : 'No'}`
    ];
    return lines.join('\n');
  }

  function getFaqs(hi) {
    return [
      {
        id: 'streak',
        q: hi ? '🔥 मेरी स्ट्रीक नहीं बढ़ी या टूट गई?' : '🔥 Why did my streak reset or not increase?',
        a: hi
          ? 'स्ट्रीक बढ़ाने के लिए रोज़ का Daily Goal (जैसे 5 प्रश्न) पूरा करना ज़रूरी है। 1 दिन छूटने पर 🧊 स्ट्रीक फ्रीज़ अपने आप इस्तेमाल होता है (हर 7 दिन की स्ट्रीक पर 1 फ्रीज़ मिलता है)।'
          : 'You must complete your Daily Goal (e.g., 5 Qs/day) to extend your streak. If you miss 1 day, a 🧊 Streak Freeze auto-saves you (earned every 7-day streak, max 3).',
        action: 'settings',
        actionLbl: hi ? 'Daily Goal बदलें' : 'Adjust Daily Goal'
      },
      {
        id: 'update',
        q: hi ? '🔄 नया अपडेट नहीं दिख रहा / पुराना ऐप खुल रहा है?' : '🔄 New update not showing or old version stuck?',
        a: hi
          ? 'इंटरनेट चालू करें और Settings → In-Built Auto-Update → Check Now दबाएँ। Web/PWA में नीचे दिया "कैश रिफ्रेश" बटन दबाकर भी ताज़ा वर्ज़न लोड कर सकते हैं।'
          : 'Turn on internet and tap Check Now inside Settings → In-Built Auto-Update. On Web/PWA you can also refresh the offline cache below.',
        action: 'update',
        actionLbl: hi ? 'अपडेट जाँचें' : 'Check Updates'
      },
      {
        id: 'wrongq',
        q: hi ? '❓ किसी प्रश्न या उत्तर में गलती दिखे तो क्या करें?' : '❓ Found a wrong question, typo, or answer?',
        a: hi
          ? 'क्विज़ की व्याख्या में "⚑ Report" बटन दबाएँ या यहाँ "रिपोर्ट" टैब में Question ID व विवरण लिखकर टिकट सेव/शेयर करें।'
          : 'Tap "⚑ Report" right inside any quiz explanation, or submit a Question Error ticket in the Report tab so it can be fixed quickly.',
        action: 'report_q',
        actionLbl: hi ? 'गलत प्रश्न रिपोर्ट करें' : 'Report Question'
      },
      {
        id: 'backup',
        q: hi ? '💾 डेटा खोने से कैसे बचाएँ (Backup/Restore)?' : '💾 How do I backup or restore my progress?',
        a: hi
          ? 'VidyaStreak 100% ऑफ़लाइन लोकल स्टोरेज में डेटा सेव करता है। फ़ोन बदलने या ऐप हटाने से पहले Settings → Backup JSON कॉपी करके सुरक्षित रखें।'
          : 'Progress is stored locally on your device. Before clearing browser data or switching phones, copy your Backup JSON in Settings and restore it anytime.',
        action: 'settings',
        actionLbl: hi ? 'Settings खोलें' : 'Open Settings'
      },
      {
        id: 'assignment',
        q: hi ? '📝 AI असाइनमेंट और सॉल्वर कैसे काम करते हैं?' : '📝 How do AI Assignment & Homework Solver work?',
        a: hi
          ? 'AI Assignment आपकी कमज़ोरी और गलतियों के आधार पर ऑफ़लाइन स्मार्ट टेस्ट बनाता है, हिंट देता है, स्कोर ग्रेड करता है और रिकवरी सेट सुझाता है। Solver में एक-एक लाइन में सवाल पेस्ट करके स्टेप-बाय-स्टेप हल पाएँ।'
          : 'AI Assignment builds personalized practice sets from your weak topics & mistakes with hints, auto-grading, and recovery sets. The Solver breaks down pasted homework questions line-by-line completely offline.',
        action: 'assignment',
        actionLbl: hi ? 'AI असाइनमेंट खोलें' : 'Open AI Assignment'
      },
      {
        id: 'sound',
        q: hi ? '🔊 आवाज़ नहीं आ रही या डार्क मोड बदलना है?' : '🔊 No sound or want to change theme/language?',
        a: hi
          ? 'ऊपर हेडर से EN/हिंदी और थीम बदल सकते हैं, या नीचे के त्वरित बटन से तुरंत Sound/Dark Mode चालू-बंद करें।'
          : 'Switch EN/हिंदी or Theme from the top bar, or toggle Sound Effects and Dark Mode directly from the Quick Fix buttons below.',
        action: 'settings',
        actionLbl: hi ? 'सेटिंग्स देखें' : 'Open Settings'
      }
    ];
  }

  function catLabel(cat, hi) {
    const map = {
      question: hi ? 'गलत प्रश्न / उत्तर' : 'Wrong Question / Answer',
      bug: hi ? 'ऐप बग / हैंग' : 'App Bug / Freeze',
      streak: hi ? 'स्ट्रीक / XP दिक्कत' : 'Streak / XP Issue',
      update: hi ? 'अपडेट / इंस्टॉल' : 'Update / Install',
      assignment: hi ? 'AI असाइनमेंट / सॉल्वर' : 'AI Assignment / Solver',
      feedback: hi ? 'सुझाव / फीडबैक' : 'Suggestion / Feedback'
    };
    return map[cat] || map.bug;
  }

  function openSupport(ctx, opts) {
    const { state, saveState, showToast, playTone, applyThemeAndLang, renderActiveTab } = ctx;
    const hi = state.lang === 'hi';
    ensureTickets(state);
    ensureContact(state);

    let ov = document.getElementById('supportOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'supportOverlay';
      ov.className = 'quiz-overlay sup-overlay';
      document.body.appendChild(ov);
    }

    const initOpts = opts || {};
    let tab = initOpts.tab || 'faq'; // faq | report | tickets | contact
    let faqQuery = '';
    let form = {
      cat: initOpts.cat || 'bug',
      severity: 'medium',
      qRef: String(initOpts.qRef || '').slice(0, 120),
      msg: String(initOpts.msg || '').slice(0, 800),
      includeDiag: true
    };
    let deleteConfirmId = null;
    let editContactOpen = false;

    const close = () => { ov.classList.remove('open'); };

    const copyText = (text, msg) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => showToast(msg));
      } else {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
          showToast(msg);
        } catch (e) {
          showToast(hi ? 'कृपया टेक्स्ट मैन्युअल कॉपी करें।' : 'Please copy manually.');
        }
      }
    };

    const makeTicketText = (t) => {
      const lines = [
        `VidyaStreak Support Ticket #${t.id}`,
        `Category: ${catLabel(t.cat, false)} | Priority: ${t.severity}`,
        t.qRef ? `Ref / Question: ${t.qRef}` : '',
        `Problem: ${t.msg}`,
        t.diag ? `\n--- Diagnostics ---\n${t.diag}` : ''
      ].filter(Boolean);
      return lines.join('\n');
    };

    const openExternal = (url) => {
      if (root.VidyaPrint && typeof root.VidyaPrint.openExternalUrl === 'function') {
        try { root.VidyaPrint.openExternalUrl(url); return; } catch (e) {}
      }
      try {
        const w = window.open(url, '_blank', 'noopener,noreferrer');
        if (w) w.opener = null;
      } catch (e) {
        copyText(url, hi ? 'लिंक कॉपी हुआ' : 'Link copied');
      }
    };

    const sendEmail = (text, subject) => {
      const email = (ensureContact(state).email || DEFAULT_SUPPORT_EMAIL).trim();
      // Copy report first so user never loses it even if no email app is configured on the device
      copyText(text, hi ? `📋 रिपोर्ट कॉपी + ${email} के लिए ईमेल तैयार!` : `📋 Report copied + opening email to ${email}!`);
      const mailUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.slice(0, 1500))}`;
      openExternal(mailUrl);
    };

    const sendWhatsApp = (text) => {
      const num = (ensureContact(state).whatsapp || '').replace(/\D/g, '');
      if (!num || num.length < 10) {
        editContactOpen = true;
        tab = 'contact';
        showToast(hi ? 'पहले Contact टैब में WhatsApp नंबर जोड़ें!' : 'Set a WhatsApp number in Contact tab first.');
        render();
        return;
      }
      copyText(text, hi ? '📋 रिपोर्ट कॉपी + WhatsApp खुल रहा है!' : '📋 Report copied + opening WhatsApp!');
      const waNum = num.length === 10 ? `91${num}` : num;
      const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(text.slice(0, 1500))}`;
      openExternal(waUrl);
    };

    const renderFaq = () => {
      const q = faqQuery.trim().toLowerCase();
      const items = getFaqs(hi).filter((f) => !q || `${f.q} ${f.a}`.toLowerCase().includes(q));
      return `
        <div class="sup-hero">
          <div class="sup-hero-badge">🛠️ ${hi ? '24×7 ऑफ़लाइन सहायता केंद्र' : 'INSTANT HELP & FIXES'}</div>
          <h3>${hi ? 'कोई दिक्कत है? तुरंत ठीक करें!' : 'Need Help? Fix It Fast'}</h3>
          <p>${hi ? 'नीचे सामान्य समस्याओं के तुरंत समाधान हैं, या सीधे रिपोर्ट टिकट बनाएँ।' : 'Find instant fixes below, run diagnostics, or file a support ticket.'}</p>
        </div>

        <div class="sup-quick-fixes">
          <button type="button" class="sup-fix-btn" id="supFixSound">
            <span>${state.sound ? '🔊' : '🔇'}</span>
            <strong>${hi ? 'साउंड' : 'Sound'}</strong>
            <small>${state.sound ? 'ON' : 'OFF'}</small>
          </button>
          <button type="button" class="sup-fix-btn" id="supFixTheme">
            <span>${state.theme === 'dark' ? '🌙' : '☀️'}</span>
            <strong>${hi ? 'थीम' : 'Theme'}</strong>
            <small>${state.theme === 'dark' ? 'Dark' : 'Light'}</small>
          </button>
          <button type="button" class="sup-fix-btn" id="supFixDiag">
            <span>📋</span>
            <strong>${hi ? 'डायग्नोस्टिक' : 'Diagnostics'}</strong>
            <small>${hi ? 'कॉपी करें' : 'Copy'}</small>
          </button>
          <button type="button" class="sup-fix-btn" id="supFixReport">
            <span>🐞</span>
            <strong>${hi ? 'रिपोर्ट' : 'Report'}</strong>
            <small>${hi ? 'टिकट लिखें' : 'New Ticket'}</small>
          </button>
        </div>

        <input type="text" class="asgn-input sup-search" id="supFaqSearch" value="${esc(faqQuery)}" placeholder="${hi ? '🔎 दिक्कत खोजें (जैसे: streak, update, backup)...' : '🔎 Search help (e.g. streak, update, backup)...'}" />

        <div class="sup-faq-list">
          ${items.map((f) => `
            <details class="card sup-faq-item">
              <summary>${esc(f.q)}</summary>
              <div class="sup-faq-body">
                <p>${esc(f.a)}</p>
                <button type="button" class="btn btn-secondary btn-sm" data-faqact="${esc(f.action)}">${esc(f.actionLbl)} →</button>
              </div>
            </details>`).join('') || `<div class="card empty-state">${hi ? 'कोई मिलान नहीं मिला — "रिपोर्ट" टैब में समस्या लिखें।' : 'No matching FAQ — file a ticket in the Report tab.'}</div>`}
        </div>
      `;
    };

    const renderReport = () => `
      <div class="card asgn-form-card">
        <div class="section-title" style="margin-bottom:8px;">🐞 ${hi ? 'समस्या / त्रुटि रिपोर्ट करें' : 'Report a Problem / Question Error'}</div>
        <div class="asgn-grid-2">
          <div>
            <label class="asgn-lbl">${hi ? 'समस्या का प्रकार' : 'Issue Category'}</label>
            <select class="asgn-select" id="supCatSel">
              ${['bug', 'question', 'streak', 'update', 'assignment', 'feedback']
                .map((c) => `<option value="${c}" ${form.cat === c ? 'selected' : ''}>${esc(catLabel(c, hi))}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="asgn-lbl">${hi ? 'प्राथमिकता' : 'Priority'}</label>
            <select class="asgn-select" id="supSevSel">
              <option value="low" ${form.severity === 'low' ? 'selected' : ''}>${hi ? 'सामान्य (Low)' : 'Low'}</option>
              <option value="medium" ${form.severity === 'medium' ? 'selected' : ''}>${hi ? 'मध्यम (Medium)' : 'Medium'}</option>
              <option value="urgent" ${form.severity === 'urgent' ? 'selected' : ''}>${hi ? 'ज़रूरी (Urgent)' : 'Urgent'}</option>
            </select>
          </div>
        </div>

        <label class="asgn-lbl">${hi ? 'प्रश्न ID / स्क्रीन (वैकल्पिक)' : 'Question ID / Screen (optional)'}</label>
        <input type="text" class="asgn-input" id="supRefInp" maxlength="120" value="${esc(form.qRef)}" placeholder="${hi ? 'जैसे: bseb10_phy_4 या Home Screen' : 'e.g. bseb10_phy_4 or Home Screen'}" />

        <label class="asgn-lbl">${hi ? 'क्या दिक्कत आ रही है?' : 'Describe the problem *'}</label>
        <textarea class="asgn-textarea" id="supMsgInp" maxlength="800" placeholder="${hi ? 'कृपया विस्तार से लिखें कि क्या समस्या हुई और इसे कैसे दोबारा देख सकते हैं...' : 'Explain what went wrong or what improvement you need...'}">${esc(form.msg)}</textarea>

        <div class="setting-row" style="padding:10px 0 4px;">
          <div>
            <div style="font-weight:700;font-size:13px">${hi ? 'ऑटो डायग्नोस्टिक जोड़ें' : 'Include Device Diagnostics'}</div>
            <div style="font-size:11.2px;color:var(--text-3)">${hi ? 'सिर्फ ऐप वर्ज़न, क्लास, थीम व स्ट्रीक (कोई पासवर्ड नहीं)' : 'App version, class, theme & stats only (no personal data)'}</div>
          </div>
          <button type="button" class="switch ${form.includeDiag ? 'on' : ''}" id="supDiagTog" aria-label="Toggle diagnostics"></button>
        </div>

        <div class="sup-submit-grid">
          <button type="button" class="btn btn-primary w-full" id="supSaveBtn">💾 ${hi ? 'टिकट सेव करें व नोटिफिकेशन भेजें' : 'Save Ticket & Notify Support'}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="supCopyRepBtn">📋 ${hi ? 'रिपोर्ट कॉपी' : 'Copy Report'}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="supMailRepBtn">✉️ ${hi ? 'Email भेजें' : 'Email'}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="supWaRepBtn">💬 WhatsApp</button>
        </div>
        <div style="font-size:11px;color:var(--text-3);margin-top:8px;line-height:1.4;">
          ${hi
            ? `त्रुटि सूचना (Error notification) सीधे <strong>${esc(ensureContact(state).email)}</strong> पर आपके ईमेल ऐप के माध्यम से तैयार होगी।`
            : `Error notifications open pre-addressed to <strong>${esc(ensureContact(state).email)}</strong> in your email app (no background server required).`}
        </div>
      </div>
    `;

    const renderTickets = () => {
      const list = ensureTickets(state);
      return list.length ? list.map((t) => {
        const dt = new Date(t.ts || Date.now()).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' });
        const resolved = t.status === 'resolved';
        return `
          <div class="card sup-ticket-card ${resolved ? 'resolved' : ''}">
            <div class="asgn-list-top">
              <div style="min-width:0;flex:1;">
                <div class="asgn-list-title">#${esc(t.id)} • ${esc(catLabel(t.cat, hi))}</div>
                <div class="asgn-list-meta">${dt} • ${esc(t.severity)}${t.qRef ? ` • ${esc(t.qRef)}` : ''}</div>
              </div>
              <span class="sup-t-badge ${resolved ? 'done' : ''}">${resolved ? (hi ? 'हल हो गया' : 'Resolved') : (hi ? 'ओपन' : 'Open')}</span>
            </div>
            <div class="sup-ticket-msg">${esc(t.msg)}</div>
            <div class="flex-row flex-wrap mt-8">
              <button type="button" class="btn btn-primary btn-sm" data-tmail="${esc(t.id)}">✉️ ${hi ? 'ईमेल भेजें' : 'Notify Email'}</button>
              <button type="button" class="btn btn-secondary btn-sm" data-tcopy="${esc(t.id)}">📋 ${hi ? 'कॉपी' : 'Copy'}</button>
              <button type="button" class="btn btn-secondary btn-sm" data-tresolve="${esc(t.id)}">${resolved ? (hi ? 'फिर खोलें' : 'Reopen') : (hi ? '✓ हल मानें' : '✓ Resolve')}</button>
              <button type="button" class="btn btn-danger btn-sm" data-tdel="${esc(t.id)}" style="margin-left:auto;">${deleteConfirmId === t.id ? (hi ? 'पक्का?' : 'Confirm?') : '🗑'}</button>
            </div>
          </div>`;
      }).join('') : `
        <div class="card empty-state">
          ${hi ? 'अभी कोई सेव टिकट नहीं है। "रिपोर्ट" टैब में समस्या लिखकर सेव करें।' : 'No saved support tickets yet. Submit one from the Report tab.'}
        </div>`;
    };

    const renderContact = () => {
      const c = ensureContact(state);
      const diag = buildDiagnostics(state);
      return `
        <div class="card asgn-form-card">
          <div class="section-title" style="margin-bottom:6px;">📞 ${hi ? 'सीधा संपर्क (Direct Support)' : 'Direct Support Channels'}</div>
          <p style="font-size:12.5px;color:var(--text-2);margin:0 0 12px;">
            ${hi
              ? 'Email या WhatsApp से सीधे डायग्नोस्टिक रिपोर्ट भेजें।'
              : 'Send your issue and diagnostic summary directly via Email or WhatsApp.'}
          </p>
          <div class="sup-contact-grid">
            <button type="button" class="sup-contact-card" id="supDirectMailBtn">
              <span class="sup-c-ico">✉️</span>
              <div>
                <strong>${hi ? 'Email सपोर्ट' : 'Email Support'}</strong>
                <small>${c.email ? esc(c.email) : (hi ? 'सेट करने के लिए नीचे भरें' : 'Tap Configure below to set')}</small>
              </div>
            </button>
            <button type="button" class="sup-contact-card wa" id="supDirectWaBtn">
              <span class="sup-c-ico">💬</span>
              <div>
                <strong>${hi ? 'WhatsApp सपोर्ट' : 'WhatsApp Support'}</strong>
                <small>${c.whatsapp ? esc(c.whatsapp) : (hi ? 'सेट करने के लिए नीचे भरें' : 'Tap Configure below to set')}</small>
              </div>
            </button>
            <button type="button" class="sup-contact-card" id="supSiteBtn">
              <span class="sup-c-ico">🌐</span>
              <div>
                <strong>${hi ? 'ऑफिशियल वेबसाइट' : 'Official Website'}</strong>
                <small>vidiya-steak.web.app</small>
              </div>
            </button>
          </div>
          <div class="mt-12">
            <button type="button" class="text-link-btn" id="supToggleEditContact">${editContactOpen ? '▲ ' : '⚙ '}${hi ? 'Support Email / WhatsApp सेट करें' : 'Configure Support Email / WhatsApp'}</button>
            ${editContactOpen ? `
              <div class="sup-config-box">
                <label class="asgn-lbl">Support Email</label>
                <input type="email" class="asgn-input" id="supCfgEmail" maxlength="90" value="${esc(c.email)}" placeholder="support@yourdomain.com" />
                <label class="asgn-lbl">WhatsApp Number (with country code)</label>
                <input type="tel" class="asgn-input" id="supCfgWa" maxlength="16" value="${esc(c.whatsapp)}" placeholder="919876543210" />
                <button type="button" class="btn btn-primary btn-sm mt-8" id="supCfgSaveBtn">💾 ${hi ? 'सेव करें' : 'Save Contact'}</button>
              </div>` : ''}
          </div>
        </div>

        <div class="card mt-12">
          <div class="flex-row" style="justify-content:space-between;margin-bottom:6px;">
            <div style="font-weight:800;font-size:13.5px;">🩺 ${hi ? 'आपका डिवाइस डायग्नोस्टिक' : 'System Diagnostics'}</div>
            <button type="button" class="text-link-btn" id="supCopyDiagBoxBtn">📋 ${hi ? 'कॉपी' : 'Copy'}</button>
          </div>
          <pre class="sup-diag-pre">${esc(diag)}</pre>
        </div>
      `;
    };

    const render = () => {
      const openCnt = ensureTickets(state).filter((t) => t.status !== 'resolved').length;
      let content = '';
      if (tab === 'faq') content = renderFaq();
      else if (tab === 'report') content = renderReport();
      else if (tab === 'tickets') content = renderTickets();
      else if (tab === 'contact') content = renderContact();

      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="supCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">🛠️ ${hi ? 'हेल्प और सपोर्ट सेंटर' : 'Help & Support Center'}</div>
            <div class="quiz-prog-text">${hi ? 'त्वरित समाधान • रिपोर्ट • संपर्क' : 'Quick Fixes • Tickets • Contact'}</div>
          </div>
          <button class="icon-btn" id="supQuickCopyBtn" title="Copy Diagnostics" aria-label="Copy Diagnostics">📋</button>
        </div>
        <div class="asgn-tabs sup-tabs">
          <button type="button" class="${tab === 'faq' ? 'active' : ''}" data-stab="faq">💡 FAQ</button>
          <button type="button" class="${tab === 'report' ? 'active' : ''}" data-stab="report">🐞 ${hi ? 'रिपोर्ट' : 'Report'}</button>
          <button type="button" class="${tab === 'tickets' ? 'active' : ''}" data-stab="tickets">🎫 ${hi ? 'टिकट' : 'Tickets'}${openCnt ? ` (${openCnt})` : ''}</button>
          <button type="button" class="${tab === 'contact' ? 'active' : ''}" data-stab="contact">📞 ${hi ? 'संपर्क' : 'Contact'}</button>
        </div>
        <div class="quiz-scroll" id="supScroll">
          <div class="quiz-inner">${content}</div>
        </div>
      `;

      document.getElementById('supCloseBtn').onclick = close;
      document.getElementById('supQuickCopyBtn').onclick = () => copyText(buildDiagnostics(state), hi ? 'डायग्नोस्टिक कॉपी हो गया!' : 'Diagnostics copied!');
      ov.querySelectorAll('[data-stab]').forEach((b) => {
        b.onclick = () => { tab = b.dataset.stab; deleteConfirmId = null; playTone('click'); render(); };
      });

      // FAQ bindings
      const fs = document.getElementById('supFixSound');
      if (fs) fs.onclick = () => { state.sound = !state.sound; saveState(); playTone('click'); render(); };
      const ft = document.getElementById('supFixTheme');
      if (ft) ft.onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); if (applyThemeAndLang) applyThemeAndLang(); render(); };
      const fd = document.getElementById('supFixDiag');
      if (fd) fd.onclick = () => copyText(buildDiagnostics(state), hi ? 'डायग्नोस्टिक कॉपी हो गया!' : 'Diagnostics copied!');
      const fr = document.getElementById('supFixReport');
      if (fr) fr.onclick = () => { tab = 'report'; render(); };
      const fSearch = document.getElementById('supFaqSearch');
      if (fSearch) fSearch.oninput = () => { faqQuery = fSearch.value; render(); const el = document.getElementById('supFaqSearch'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
      ov.querySelectorAll('[data-faqact]').forEach((b) => {
        b.onclick = () => {
          const act = b.dataset.faqact;
          if (act === 'settings') { close(); if (ctx.goTab) ctx.goTab('settings'); }
          else if (act === 'update') {
            close();
            if (ctx.goTab) ctx.goTab('settings');
            if (ctx.checkUpdates) ctx.checkUpdates();
          }
          else if (act === 'report_q') { form.cat = 'question'; tab = 'report'; render(); }
          else if (act === 'assignment' && root.VIDYA_ASSIGNMENT) { close(); root.VIDYA_ASSIGNMENT.openAssignmentStudio(ctx, 'gen'); }
        };
      });

      // Report bindings
      const sc = document.getElementById('supCatSel');
      if (sc) sc.onchange = () => { form.cat = sc.value; };
      const ss = document.getElementById('supSevSel');
      if (ss) ss.onchange = () => { form.severity = ss.value; };
      const sr = document.getElementById('supRefInp');
      if (sr) sr.oninput = () => { form.qRef = sr.value; };
      const sm = document.getElementById('supMsgInp');
      if (sm) sm.oninput = () => { form.msg = sm.value; };
      const sd = document.getElementById('supDiagTog');
      if (sd) sd.onclick = () => { form.includeDiag = !form.includeDiag; render(); };

      const buildDraftTicket = () => ({
        id: `VS-${Math.floor(1000 + Math.random() * 9000)}`,
        cat: form.cat,
        severity: form.severity,
        qRef: form.qRef.trim().slice(0, 120),
        msg: form.msg.trim().slice(0, 800),
        diag: form.includeDiag ? buildDiagnostics(state) : '',
        ts: Date.now(),
        status: 'open'
      });

      const sv = document.getElementById('supSaveBtn');
      if (sv) sv.onclick = () => {
        if (form.msg.trim().length < 5) {
          showToast(hi ? 'कृपया समस्या कम से कम 5 अक्षरों में लिखें।' : 'Please describe the issue (at least 5 characters).');
          return;
        }
        const tk = buildDraftTicket();
        const list = ensureTickets(state);
        list.unshift(tk);
        if (list.length > 30) list.length = 30;
        saveState();
        form.qRef = '';
        form.msg = '';
        playTone('correct');
        showToast(hi ? `✅ टिकट #${tk.id} सेव! Email तैयार हो रहा है…` : `✅ Ticket #${tk.id} saved! Opening email alert…`);
        sendEmail(makeTicketText(tk), `VidyaStreak Error Alert: ${catLabel(tk.cat, false)} (#${tk.id})`);
        tab = 'tickets';
        render();
      };
      const cr = document.getElementById('supCopyRepBtn');
      if (cr) cr.onclick = () => copyText(makeTicketText(buildDraftTicket()), hi ? 'सपोर्ट रिपोर्ट कॉपी हुई!' : 'Support report copied!');
      const mr = document.getElementById('supMailRepBtn');
      if (mr) mr.onclick = () => {
        const tk = buildDraftTicket();
        sendEmail(makeTicketText(tk), `VidyaStreak Support: ${catLabel(tk.cat, false)} (${tk.id})`);
      };
      const wr = document.getElementById('supWaRepBtn');
      if (wr) wr.onclick = () => sendWhatsApp(makeTicketText(buildDraftTicket()));

      // Tickets bindings
      ov.querySelectorAll('[data-tmail]').forEach((b) => {
        b.onclick = () => {
          const tk = ensureTickets(state).find((x) => x.id === b.dataset.tmail);
          if (tk) sendEmail(makeTicketText(tk), `VidyaStreak Error Alert: ${catLabel(tk.cat, false)} (#${tk.id})`);
        };
      });
      ov.querySelectorAll('[data-tcopy]').forEach((b) => {
        b.onclick = () => {
          const tk = ensureTickets(state).find((x) => x.id === b.dataset.tcopy);
          if (tk) copyText(makeTicketText(tk), hi ? 'टिकट कॉपी हुआ!' : 'Ticket copied!');
        };
      });
      ov.querySelectorAll('[data-tresolve]').forEach((b) => {
        b.onclick = () => {
          const tk = ensureTickets(state).find((x) => x.id === b.dataset.tresolve);
          if (!tk) return;
          tk.status = tk.status === 'resolved' ? 'open' : 'resolved';
          saveState();
          playTone('click');
          render();
        };
      });
      ov.querySelectorAll('[data-tdel]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.tdel;
          if (deleteConfirmId !== id) { deleteConfirmId = id; render(); return; }
          state.supportTickets = ensureTickets(state).filter((x) => x.id !== id);
          deleteConfirmId = null;
          saveState();
          showToast(hi ? 'टिकट हटा दिया गया' : 'Ticket deleted');
          render();
        };
      });

      // Contact bindings
      const dm = document.getElementById('supDirectMailBtn');
      if (dm) dm.onclick = () => sendEmail(`Hi VidyaStreak Support,\n\n[Describe your issue here]\n\n--- Diagnostics ---\n${buildDiagnostics(state)}`, 'VidyaStreak App Support');
      const dw = document.getElementById('supDirectWaBtn');
      if (dw) dw.onclick = () => sendWhatsApp(`Hi VidyaStreak Support,\n\n--- Diagnostics ---\n${buildDiagnostics(state)}`);
      const sb = document.getElementById('supSiteBtn');
      if (sb) sb.onclick = () => openExternal('https://vidiya-steak.web.app/');
      const tec = document.getElementById('supToggleEditContact');
      if (tec) tec.onclick = () => { editContactOpen = !editContactOpen; render(); };
      const cdb = document.getElementById('supCopyDiagBoxBtn');
      if (cdb) cdb.onclick = () => copyText(buildDiagnostics(state), hi ? 'डायग्नोस्टिक कॉपी हो गया!' : 'Diagnostics copied!');
      const csb = document.getElementById('supCfgSaveBtn');
      if (csb) csb.onclick = () => {
        const em = (document.getElementById('supCfgEmail')?.value || '').trim().slice(0, 90);
        const wa = (document.getElementById('supCfgWa')?.value || '').replace(/[^\d+]/g, '').slice(0, 16);
        if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) {
          showToast(hi ? 'कृपया सही ईमेल पता दर्ज करें।' : 'Please enter a valid email address.');
          return;
        }
        state.supportContact = { email: em || DEFAULT_SUPPORT_EMAIL, whatsapp: wa };
        saveState();
        editContactOpen = false;
        playTone('correct');
        showToast(hi ? 'संपर्क जानकारी सेव हो गई!' : 'Support contact saved!');
        render();
      };
    };

    ov.classList.add('open');
    render();
    if (renderActiveTab) {
      // keep background synced if user closes later
    }
  }

  root.VIDYA_SUPPORT = {
    openSupport,
    buildDiagnostics
  };
})(typeof window !== 'undefined' ? window : globalThis);
