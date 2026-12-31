/* VidyaStreak — AI Assignment Studio (Offline Adaptive Generator + Multi-Question Homework Solver)
 * 100% offline-first, CSP-safe (no eval / no innerHTML injection), bilingual EN/HI.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtNum(n) {
    if (!Number.isFinite(n)) return 'Undefined';
    if (Math.abs(n) < 1e-10) return '0';
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(4)));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function getSubLabel(sid, hi) {
    const m = {
      all: hi ? 'स्मार्ट मिक्स (सभी विषय)' : 'Smart Mix (All Subjects)',
      weak: hi ? 'कमज़ोर विषय (AI चयन)' : 'Weakest Topics (AI Pick)',
      math: hi ? 'गणित' : 'Math',
      physics: hi ? 'भौतिकी' : 'Physics',
      chemistry: hi ? 'रसायन' : 'Chemistry',
      biology: hi ? 'जीव विज्ञान' : 'Biology',
      gk: hi ? 'सामाजिक वि./GK' : 'Social / GK',
      hindi: hi ? 'हिंदी' : 'Hindi',
      english: hi ? 'अंग्रेज़ी' : 'English',
      sanskrit: hi ? 'संस्कृत' : 'Sanskrit'
    };
    return m[sid] || sid;
  }

  function ensureAssignments(state) {
    if (!Array.isArray(state.assignments)) state.assignments = [];
    return state.assignments;
  }

  function getPendingCount(state) {
    return ensureAssignments(state).filter((a) => a && a.status !== 'completed').length;
  }

  // Extra offline word-problem solvers for homework & assignments
  function tryExtraSolver(query, hi) {
    const q = String(query || '').trim();
    const ql = q.toLowerCase();

    // 1. Simple Interest: "P=1000 R=5 T=2" or "SI P 1000 R 5 T 2"
    const pM = ql.match(/\bp\s*=?\s*(\d+(?:\.\d+)?)/);
    const rM = ql.match(/\br\s*=?\s*(\d+(?:\.\d+)?)/);
    const tM = ql.match(/\bt\s*=?\s*(\d+(?:\.\d+)?)/);
    if (pM && rM && tM && !/\bi\s*=/.test(ql)) {
      const P = parseFloat(pM[1]), R = parseFloat(rM[1]), T = parseFloat(tM[1]);
      if (P > 0 && R >= 0 && T > 0) {
        const SI = (P * R * T) / 100;
        const Amt = P + SI;
        return {
          kind: 'solver',
          title: hi ? 'साधारण ब्याज (Simple Interest)' : 'Simple Interest Solution',
          steps: hi
            ? [`दिया है: मूलधन P = ${fmtNum(P)}, दर R = ${fmtNum(R)}%, समय T = ${fmtNum(T)} वर्ष`, `सूत्र: SI = (P × R × T) ÷ 100`, `SI = (${fmtNum(P)} × ${fmtNum(R)} × ${fmtNum(T)}) ÷ 100 = ${fmtNum(SI)}`, `मिश्रधन A = P + SI = ${fmtNum(P)} + ${fmtNum(SI)} = ${fmtNum(Amt)}`]
            : [`Given: P = ${fmtNum(P)}, R = ${fmtNum(R)}%, T = ${fmtNum(T)} yrs`, `Formula: SI = (P × R × T) ÷ 100`, `SI = (${fmtNum(P)} × ${fmtNum(R)} × ${fmtNum(T)}) ÷ 100 = ${fmtNum(SI)}`, `Total Amount A = P + SI = ${fmtNum(Amt)}`],
          answer: `SI = ${fmtNum(SI)}, A = ${fmtNum(Amt)}`
        };
      }
    }

    // 2. Speed / Distance / Time
    const dM = ql.match(/(?:\bd\b|dist(?:ance)?|दूरी)\s*=?\s*(\d+(?:\.\d+)?)/);
    const sM = ql.match(/(?:\bs\b|speed|चाल)\s*=?\s*(\d+(?:\.\d+)?)/);
    const tmM = ql.match(/(?:\bt\b|time|समय)\s*=?\s*(\d+(?:\.\d+)?)/);
    if (((dM ? 1 : 0) + (sM ? 1 : 0) + (tmM ? 1 : 0)) === 2 && !pM && !rM) {
      if (dM && tmM && parseFloat(tmM[1]) > 0) {
        const d = parseFloat(dM[1]), t = parseFloat(tmM[1]), s = d / t;
        return {
          kind: 'solver',
          title: hi ? 'चाल / गति हल (Speed)' : 'Speed Solution',
          steps: [hi ? 'सूत्र: चाल = दूरी ÷ समय' : 'Formula: Speed = Distance ÷ Time', `${fmtNum(d)} ÷ ${fmtNum(t)} = ${fmtNum(s)}`],
          answer: `Speed = ${fmtNum(s)}`
        };
      }
      if (sM && tmM) {
        const s = parseFloat(sM[1]), t = parseFloat(tmM[1]), d = s * t;
        return {
          kind: 'solver',
          title: hi ? 'दूरी हल (Distance)' : 'Distance Solution',
          steps: [hi ? 'सूत्र: दूरी = चाल × समय' : 'Formula: Distance = Speed × Time', `${fmtNum(s)} × ${fmtNum(t)} = ${fmtNum(d)}`],
          answer: `Distance = ${fmtNum(d)}`
        };
      }
      if (dM && sM && parseFloat(sM[1]) > 0) {
        const d = parseFloat(dM[1]), s = parseFloat(sM[1]), t = d / s;
        return {
          kind: 'solver',
          title: hi ? 'समय हल (Time)' : 'Time Solution',
          steps: [hi ? 'सूत्र: समय = दूरी ÷ चाल' : 'Formula: Time = Distance ÷ Speed', `${fmtNum(d)} ÷ ${fmtNum(s)} = ${fmtNum(t)}`],
          answer: `Time = ${fmtNum(t)}`
        };
      }
    }

    // 3. Average / Mean: "avg 10, 20, 30" or "mean of 4, 8, 12"
    const avgM = ql.match(/(?:avg|average|mean|औसत)(?:\s+of|\s+का)?\s*[:=]?\s*([-\d.,\s]+)/);
    if (avgM) {
      const nums = avgM[1].split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n));
      if (nums.length >= 2 && nums.length <= 30) {
        const sum = nums.reduce((a, b) => a + b, 0);
        const mean = sum / nums.length;
        return {
          kind: 'solver',
          title: hi ? 'औसत / माध्य हल (Average)' : 'Average / Mean Solution',
          steps: [
            hi ? `संख्याएँ (${nums.length}): ${nums.map(fmtNum).join(', ')}` : `Values (${nums.length}): ${nums.map(fmtNum).join(', ')}`,
            hi ? `योग = ${fmtNum(sum)}` : `Sum = ${fmtNum(sum)}`,
            hi ? `औसत = योग ÷ संख्या = ${fmtNum(sum)} ÷ ${nums.length} = ${fmtNum(mean)}` : `Average = Sum ÷ Count = ${fmtNum(sum)} ÷ ${nums.length} = ${fmtNum(mean)}`
          ],
          answer: fmtNum(mean)
        };
      }
    }

    // 4. Circle area & circumference: "circle radius 7" or "r = 7cm"
    const cirM = ql.match(/(?:circle|वृत्त).*?(?:r|radius|त्रिज्या)\s*=?\s*(\d+(?:\.\d+)?)/) ||
                 ql.match(/(?:radius|त्रिज्या)\s*=?\s*(\d+(?:\.\d+)?)/);
    if (cirM) {
      const r = parseFloat(cirM[1]);
      if (r > 0) {
        const area = Math.PI * r * r;
        const peri = 2 * Math.PI * r;
        return {
          kind: 'solver',
          title: hi ? 'वृत्त का क्षेत्रफल व परिधि' : 'Circle Area & Circumference',
          steps: [
            `r = ${fmtNum(r)}, π ≈ 3.1416`,
            hi ? `क्षेत्रफल A = πr² = ${fmtNum(area)}` : `Area A = πr² = ${fmtNum(area)}`,
            hi ? `परिधि C = 2πr = ${fmtNum(peri)}` : `Circumference C = 2πr = ${fmtNum(peri)}`
          ],
          answer: `A = ${fmtNum(area)}, C = ${fmtNum(peri)}`
        };
      }
    }

    // 5. Rectangle area & perimeter: "rectangle l=10 b=5"
    const rectL = ql.match(/(?:l|length|लंबाई)\s*=?\s*(\d+(?:\.\d+)?)/);
    const rectB = ql.match(/(?:b|w|breadth|width|चौड़ाई)\s*=?\s*(\d+(?:\.\d+)?)/);
    if (rectL && rectB && /rect|आयत|area|क्षेत्रफल|perim|परिमाप/.test(ql)) {
      const l = parseFloat(rectL[1]), b = parseFloat(rectB[1]);
      if (l > 0 && b > 0) {
        const area = l * b;
        const peri = 2 * (l + b);
        return {
          kind: 'solver',
          title: hi ? 'आयत का क्षेत्रफल व परिमाप' : 'Rectangle Area & Perimeter',
          steps: [
            `l = ${fmtNum(l)}, b = ${fmtNum(b)}`,
            hi ? `क्षेत्रफल = l × b = ${fmtNum(l)} × ${fmtNum(b)} = ${fmtNum(area)}` : `Area = l × b = ${fmtNum(l)} × ${fmtNum(b)} = ${fmtNum(area)}`,
            hi ? `परिमाप = 2(l + b) = 2(${fmtNum(l + b)}) = ${fmtNum(peri)}` : `Perimeter = 2(l + b) = ${fmtNum(peri)}`
          ],
          answer: `A = ${fmtNum(area)}, P = ${fmtNum(peri)}`
        };
      }
    }

    // 6. Profit / Loss: "CP=200 SP=250"
    const cpM = ql.match(/\bcp\s*=?\s*(\d+(?:\.\d+)?)/);
    const spM = ql.match(/\bsp\s*=?\s*(\d+(?:\.\d+)?)/);
    if (cpM && spM) {
      const cp = parseFloat(cpM[1]), sp = parseFloat(spM[1]);
      if (cp > 0) {
        const diff = sp - cp;
        const pct = (Math.abs(diff) / cp) * 100;
        const isProfit = diff >= 0;
        return {
          kind: 'solver',
          title: hi ? (isProfit ? 'लाभ गणना (Profit)' : 'हानि गणना (Loss)') : (isProfit ? 'Profit Calculation' : 'Loss Calculation'),
          steps: [
            `CP = ${fmtNum(cp)}, SP = ${fmtNum(sp)}`,
            isProfit ? `Profit = SP − CP = ${fmtNum(diff)}` : `Loss = CP − SP = ${fmtNum(-diff)}`,
            `${isProfit ? 'Profit' : 'Loss'} % = (${fmtNum(Math.abs(diff))} ÷ ${fmtNum(cp)}) × 100 = ${fmtNum(pct)}%`
          ],
          answer: `${isProfit ? 'Profit' : 'Loss'} = ${fmtNum(Math.abs(diff))} (${fmtNum(pct)}%)`
        };
      }
    }

    return null;
  }

  function solveAssignmentText(rawText, state) {
    const hi = state && state.lang === 'hi';
    const rawLines = String(rawText || '')
      .replace(/\r/g, '\n')
      .split(/\n+/)
      .map((l) => l.replace(/^\s*(?:Q\.?\s*\d+[\.\)\:\-]?|\d+[\.\)\:\-])\s*/i, '').replace(/^\s*(?:solve|find\s+x\s+in|calculate)\s*:?\s*/i, '').trim())
      .filter((l) => l.length >= 2)
      .slice(0, 12);

    if (!rawLines.length) return [];
    return rawLines.map((line) => {
      const ds = root.VIDYA_DOUBT_SOLVER ? root.VIDYA_DOUBT_SOLVER.solveDoubt(line, state) : null;
      const extra = (!ds || !ds.solver) ? tryExtraSolver(line, hi) : null;
      const solver = (ds && ds.solver) ? ds.solver : extra;
      const matches = (ds && Array.isArray(ds.matches)) ? ds.matches.slice(0, 2) : [];
      return {
        q: line.slice(0, 240),
        solver,
        matches
      };
    });
  }

  function getWeakestSubject(state, cls) {
    const subs = ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english'];
    let bestSub = 'math';
    let lowest = 101;
    subs.forEach((sid) => {
      const cs = state.stats?.byClassSubject?.[`${cls}:${sid}`] || state.stats?.bySubject?.[sid];
      if (!cs || cs.qs === 0) {
        if (lowest > 50) { lowest = 50; bestSub = sid; }
        return;
      }
      const pct = Math.round((cs.correct / cs.qs) * 100);
      if (pct < lowest) { lowest = pct; bestSub = sid; }
    });
    return { sub: bestSub, acc: lowest };
  }

  function gatherObjBank(state) {
    const all = []
      .concat(root.VIDYA_BSEB_FEATURES ? root.VIDYA_BSEB_FEATURES.getObjBank(state) : [])
      .concat(root.VIDYA_CORE || [])
      .concat(root.VIDYA_SCIENCE || [])
      .concat((root.VIDYA_MATH && root.VIDYA_MATH.MATH_CURATED) || []);
    const seen = new Set();
    const out = [];
    for (let i = 0; i < all.length; i++) {
      const q = all[i];
      if (!q || !q.id || seen.has(q.id)) continue;
      if (!q.q || !q.opts || typeof q.ans !== 'number') continue;
      seen.add(q.id);
      out.push(q);
    }
    return out;
  }

  function matchesClassBand(q, cls) {
    if (q.examClass) return Number(q.examClass) === cls;
    const band = cls <= 2 ? '1-2' : cls <= 5 ? '3-5' : cls <= 8 ? '6-8' : cls <= 10 ? '9-10' : '11-12';
    if (q.band) return q.band === band;
    if (Array.isArray(q.bands)) return q.bands.includes(band);
    return true;
  }

  function generateAiAssignment(opts, state) {
    const hi = state.lang === 'hi';
    const cls = Math.min(12, Math.max(1, parseInt(opts.cls, 10) || state.selectedClass || 10));
    const focus = ['adaptive', 'weak', 'mistakes', 'exam2027'].includes(opts.focus) ? opts.focus : 'adaptive';
    const count = [5, 8, 10, 12].includes(Number(opts.count)) ? Number(opts.count) : 8;
    const includeSubj = opts.includeSubj !== false;
    const weakInfo = getWeakestSubject(state, cls);
    const chosenSub = opts.subject === 'weak' ? weakInfo.sub : (opts.subject || 'all');

    const bank = gatherObjBank(state);
    const mem = state.qMemory || {};
    const seenSet = new Set(Array.isArray(state.seenIds) ? state.seenIds : []);
    const recentSet = new Set(Array.isArray(state.recentQIds) ? state.recentQIds : []);
    const wrongSet = new Set(Array.isArray(state.wrongPool) ? state.wrongPool : []);

    let pool = bank.filter((q) => chosenSub === 'all' ? true : q.subject === chosenSub);
    if (!pool.length) pool = bank;

    // Score each question for personalized AI selection (strictly anti-repeat!)
    const scored = pool.map((q) => {
      let score = Math.random() * 5;
      const inBand = matchesClassBand(q, cls);
      const isWrong = wrongSet.has(q.id) || (mem[q.id] && mem[q.id].wrongTag);
      const isSeen = seenSet.has(q.id) || ((mem[q.id] && mem[q.id].seen) || 0) > 0;
      const isRecent = recentSet.has(q.id);

      if (inBand) score += 35;
      if (isRecent) score -= 50;
      if (!isSeen) score += 25;
      if (focus === 'mistakes' && isWrong) score += 50;
      if (focus === 'weak' && q.subject === weakInfo.sub) score += 35;
      if (focus === 'exam2027' && (q.super2027 || q.guess2027 || q.pred2027 || q.pyqUpdate)) score += 38;
      if (focus === 'adaptive') {
        if (isWrong && !isRecent) score += 22;
        if (q.subject === weakInfo.sub) score += 18;
      }
      return { q, score };
    });

    scored.sort((a, b) => b.score - a.score);
    let picked = scored.slice(0, count).map((x) => x.q);

    // Fill shortfall with generated math questions when subject is math or all
    const customQs = [];
    if (picked.length < count && (chosenSub === 'math' || chosenSub === 'all') && root.VIDYA_MATH && typeof root.VIDYA_MATH.generateMathForClass === 'function') {
      while (picked.length < count) {
        const gm = root.VIDYA_MATH.generateMathForClass(cls);
        if (!gm || !gm.id) break;
        customQs.push(gm);
        picked.push(gm);
      }
    }

    // Pick up to 2 matching subjective model questions
    let subjIds = [];
    if (includeSubj && root.VIDYA_BSEB_FEATURES && typeof root.VIDYA_BSEB_FEATURES.getSubjBank === 'function') {
      const sBank = root.VIDYA_BSEB_FEATURES.getSubjBank(state);
      const sFiltered = sBank.filter((s) => {
        const subOk = chosenSub === 'all' ? true : s.subject === chosenSub;
        const clsOk = !s.examClass || (cls <= 5 ? s.examClass <= 5 : cls <= 8 ? (s.examClass >= 6 && s.examClass <= 8) : cls <= 10 ? (s.examClass === 9 || s.examClass === 10) : (s.examClass === 11 || s.examClass === 12));
        return subOk && clsOk;
      });
      subjIds = shuffle(sFiltered.length ? sFiltered : sBank).slice(0, 2).map((s) => s.id).filter(Boolean);
    }

    const focusNames = {
      adaptive: hi ? 'AI स्मार्ट अभ्यास' : 'AI Adaptive Practice',
      weak: hi ? 'कमज़ोर विषय बूस्ट' : 'Weak Topic Boost',
      mistakes: hi ? 'गलती सुधार असाइनमेंट' : 'Mistake Recovery Set',
      exam2027: hi ? 'बोर्ड 2027 टारगेट' : 'Board 2027 Target'
    };
    const defaultTitle = `${getSubLabel(chosenSub, hi)} • ${focusNames[focus]}`;
    const title = String(opts.title || '').trim().slice(0, 72) || defaultTitle;

    const dueDays = opts.due === 'tomorrow' ? 1 : opts.due === 'today' ? 0 : null;
    const dueTs = dueDays === null ? null : (Date.now() + (dueDays === 0 ? 6 : 24) * 3600000);

    // Cache picked objective questions inside state.cachedQuestions? Keep customQs inside assignment so it's self-contained
    const assignment = {
      id: uid('asgn'),
      title,
      cls,
      subject: chosenSub,
      focus,
      status: 'pending',
      createdAt: Date.now(),
      dueTs,
      qIds: picked.map((q) => q.id),
      customQs: customQs.slice(0, 12),
      answers: new Array(picked.length).fill(null),
      subjIds,
      subjDone: new Array(subjIds.length).fill(false),
      result: null
    };

    const list = ensureAssignments(state);
    list.unshift(assignment);
    if (list.length > 25) list.length = 25;
    return assignment;
  }

  function makeHint(q, hi) {
    const exp = String((q.exp && (q.exp[hi ? 'hi' : 'en'] || q.exp.en)) || '').trim();
    const ch = String(q.ch || q.subject || '').trim();
    if (!exp) {
      return hi ? `अध्याय "${ch}" की मुख्य परिभाषा और नियम याद करें।` : `Recall the key concept from chapter "${ch}".`;
    }
    const ansTxt = String(((q.opts && (q.opts[hi ? 'hi' : 'en'] || q.opts.en)) || [])[q.ans] || '');
    let safeExp = exp;
    if (ansTxt && ansTxt.length >= 2) {
      safeExp = safeExp.split(ansTxt).join('_____');
    }
    const firstPart = safeExp.split(/[।\.]/)[0] || safeExp;
    const trimmed = firstPart.slice(0, 110);
    return hi ? `💡 हिंट (${ch}): ${trimmed}…` : `💡 Hint (${ch}): ${trimmed}…`;
  }

  function computeGrade(pct) {
    if (pct >= 90) return { g: 'A+', color: '#059669' };
    if (pct >= 75) return { g: 'A', color: '#10B981' };
    if (pct >= 60) return { g: 'B', color: '#4F46E5' };
    if (pct >= 40) return { g: 'C', color: '#D97706' };
    return { g: 'D', color: '#DC2626' };
  }

  function buildFeedback(asgn, qList, hi) {
    const byTopic = {};
    let correct = 0;
    const wrongSubs = {};
    qList.forEach((q, idx) => {
      const ok = asgn.answers[idx] === q.ans;
      if (ok) correct++;
      const tp = q.ch || q.subject || 'General';
      if (!byTopic[tp]) byTopic[tp] = { total: 0, right: 0, sub: q.subject || 'gk' };
      byTopic[tp].total++;
      if (ok) byTopic[tp].right++;
      else wrongSubs[q.subject || 'gk'] = (wrongSubs[q.subject || 'gk'] || 0) + 1;
    });
    const weakTopics = Object.entries(byTopic)
      .filter(([, v]) => v.right < v.total)
      .sort((a, b) => (a[1].right / a[1].total) - (b[1].right / b[1].total))
      .slice(0, 3)
      .map(([k]) => k);
    const strongTopics = Object.entries(byTopic)
      .filter(([, v]) => v.right === v.total)
      .slice(0, 3)
      .map(([k]) => k);
    const topWeakSub = Object.entries(wrongSubs).sort((a, b) => b[1] - a[1])[0]?.[0] || asgn.subject;

    const total = Math.max(1, qList.length);
    const pct = Math.round((correct / total) * 100);
    const subjBonus = (asgn.subjDone || []).filter(Boolean).length;
    const summary = pct >= 85
      ? (hi ? 'शानदार पकड़! अब आप बोर्ड लेवल के कठिन प्रश्नों के लिए तैयार हैं।' : 'Excellent mastery! You are ready for harder board-level sets.')
      : pct >= 60
      ? (hi ? 'अच्छा प्रयास! नीचे दिए गए कमज़ोर अध्यायों का 10 मिनट रिवीज़न करें।' : 'Good progress! Spend 10 minutes revising the missed topics below.')
      : (hi ? 'चिंता न करें — व्याख्या ध्यान से पढ़ें और नीचे "रिकवरी असाइनमेंट" हल करें।' : 'Keep going! Review the explanations and try a quick Recovery Assignment below.');

    return {
      correct, total, pct, subjBonus,
      grade: computeGrade(pct).g,
      weakTopics,
      strongTopics,
      topWeakSub,
      summary
    };
  }

  function resolveQuestions(asgn, state) {
    const bankMap = {};
    gatherObjBank(state).forEach((q) => { bankMap[q.id] = q; });
    if (Array.isArray(asgn.customQs)) {
      asgn.customQs.forEach((q) => { if (q && q.id) bankMap[q.id] = q; });
    }
    return (asgn.qIds || []).map((id) => bankMap[id]).filter(Boolean);
  }

  function resolveSubj(asgn, state) {
    if (!root.VIDYA_BSEB_FEATURES || typeof root.VIDYA_BSEB_FEATURES.getSubjBank !== 'function') return [];
    const sMap = {};
    root.VIDYA_BSEB_FEATURES.getSubjBank(state).forEach((s) => { if (s && s.id) sMap[s.id] = s; });
    return (asgn.subjIds || []).map((id) => sMap[id]).filter(Boolean);
  }

  const SAMPLE_HW = [
    { label: 'Math + Physics Set', text: '1. x^2 - 5x + 6 = 0\n2. I=2 R=5\n3. f = 20cm\n4. 15% of 400' },
    { label: 'SI + Profit + Avg', text: '1. P=1000 R=5 T=2\n2. CP=200 SP=260\n3. avg 10, 20, 30, 40' },
    { label: 'Board Concepts', text: '1. Thales Theorem\n2. Gauss Law\n3. द्वंद्व समास' }
  ];

  function openAssignmentStudio(ctx, startTab) {
    const { state, saveState, showToast, playTone, recordExternalResult } = ctx;
    const hi = state.lang === 'hi';
    ensureAssignments(state);

    let ov = document.getElementById('assignmentOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'assignmentOverlay';
      ov.className = 'quiz-overlay asgn-overlay';
      document.body.appendChild(ov);
    }

    let tab = startTab || 'gen'; // gen | solve | list | run | result
    let activeId = null;
    let genOpts = {
      cls: state.selectedClass || 10,
      subject: 'weak',
      focus: 'adaptive',
      count: 8,
      due: 'tomorrow',
      includeSubj: true,
      title: ''
    };
    let solveText = '';
    let solveResults = [];
    let revealedHints = new Set();
    let deleteConfirmId = null;

    const close = () => {
      ov.classList.remove('open');
      if (ctx.renderActiveTab) ctx.renderActiveTab();
    };

    const getActive = () => ensureAssignments(state).find((a) => a.id === activeId) || null;

    const copyText = (text, okMsg) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => showToast(okMsg));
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
          showToast(okMsg);
        } catch (e) {
          showToast(hi ? 'कृपया टेक्स्ट मैन्युअल कॉपी करें।' : 'Please copy manually.');
        }
      }
    };

    const renderGen = () => {
      const weak = getWeakestSubject(state, genOpts.cls);
      const wrongCnt = Array.isArray(state.wrongPool) ? state.wrongPool.length : 0;
      return `
        <div class="asgn-hero">
          <div class="asgn-hero-badge">🤖 ${hi ? '100% ऑफ़लाइन AI • स्मार्ट अध्ययन योजना' : '100% OFFLINE AI • PERSONALIZED'}</div>
          <h3>${hi ? 'स्मार्ट AI असाइनमेंट जनरेटर' : 'Smart AI Assignment Generator'}</h3>
          <p>${hi
            ? `आपकी कमज़ोरी (${getSubLabel(weak.sub, hi)}) और ${wrongCnt} गलती प्रश्नों के आधार पर तुरंत कस्टम असाइनमेंट बनाएँ!`
            : `Auto-builds a custom assignment from your weakest topic (${getSubLabel(weak.sub, hi)}) & ${wrongCnt} pending mistakes!`}</p>
        </div>

        <div class="card asgn-form-card">
          <label class="asgn-lbl">${hi ? 'असाइनमेंट का नाम (वैकल्पिक)' : 'Assignment Title (optional)'}</label>
          <input type="text" class="asgn-input" id="asgnTitleInp" maxlength="72" value="${esc(genOpts.title)}" placeholder="${hi ? 'जैसे: सोमवार गणित रिवीज़न' : 'e.g. Monday Physics Practice'}" />

          <div class="asgn-grid-2">
            <div>
              <label class="asgn-lbl">${hi ? 'कक्षा' : 'Class'}</label>
              <select class="asgn-select" id="asgnClsSel">
                ${Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `<option value="${c}" ${Number(genOpts.cls) === c ? 'selected' : ''}>${hi ? `कक्षा ${c}` : `Class ${c}`}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="asgn-lbl">${hi ? 'विषय' : 'Subject'}</label>
              <select class="asgn-select" id="asgnSubSel">
                ${['weak', 'all', 'math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english', 'sanskrit']
                  .map((s) => `<option value="${s}" ${genOpts.subject === s ? 'selected' : ''}>${esc(getSubLabel(s, hi))}</option>`).join('')}
              </select>
            </div>
          </div>

          <label class="asgn-lbl">${hi ? 'AI फोकस मोड' : 'AI Focus Mode'}</label>
          <div class="asgn-chip-row">
            ${[
              ['adaptive', hi ? '✨ स्मार्ट मिक्स' : '✨ Adaptive'],
              ['weak', hi ? '📉 कमज़ोर विषय' : '📉 Weak Topic'],
              ['mistakes', hi ? '🔁 गलती सुधार' : '🔁 Mistakes'],
              ['exam2027', hi ? '🎯 2027 बोर्ड' : '🎯 2027 Board']
            ].map(([k, lbl]) => `<button type="button" class="asgn-chip ${genOpts.focus === k ? 'active' : ''}" data-afocus="${k}">${lbl}</button>`).join('')}
          </div>

          <div class="asgn-grid-2">
            <div>
              <label class="asgn-lbl">${hi ? 'प्रश्नों की संख्या' : 'Questions'}</label>
              <div class="asgn-chip-row">
                ${[5, 8, 10, 12].map((n) => `<button type="button" class="asgn-chip ${genOpts.count === n ? 'active' : ''}" data-acnt="${n}">${n}</button>`).join('')}
              </div>
            </div>
            <div>
              <label class="asgn-lbl">${hi ? 'लक्ष्य समय' : 'Due Target'}</label>
              <div class="asgn-chip-row">
                ${[
                  ['today', hi ? 'आज' : 'Today'],
                  ['tomorrow', hi ? 'कल' : 'Tomorrow'],
                  ['none', hi ? 'कोई नहीं' : 'Anytime']
                ].map(([k, l]) => `<button type="button" class="asgn-chip ${genOpts.due === k ? 'active' : ''}" data-adue="${k}">${l}</button>`).join('')}
              </div>
            </div>
          </div>

          <div class="setting-row" style="padding:10px 0 4px;">
            <div>
              <div style="font-weight:700;font-size:13px">${hi ? '+2 लिखित (Subjective) प्रश्न जोड़ें' : 'Include +2 Subjective Model Qs'}</div>
              <div style="font-size:11.5px;color:var(--text-3)">${hi ? 'आदर्श उत्तर के साथ सेल्फ-चेक करें' : 'Self-check with model answers'}</div>
            </div>
            <button type="button" class="switch ${genOpts.includeSubj ? 'on' : ''}" id="asgnSubjTog" aria-label="Toggle subjective"></button>
          </div>

          <button type="button" class="btn btn-primary w-full mt-12" id="asgnGenerateBtn">
            🚀 ${hi ? 'AI असाइनमेंट बनाएँ और शुरू करें' : 'Generate & Start AI Assignment'}
          </button>
        </div>
      `;
    };

    const renderSolve = () => `
      <div class="asgn-hero solve">
        <div class="asgn-hero-badge">🧮 ${hi ? 'स्टेप-बाय-स्टेप होमवर्क सॉल्वर' : 'STEP-BY-STEP HOMEWORK SOLVER'}</div>
        <h3>${hi ? 'AI असाइनमेंट / होमवर्क सॉल्वर' : 'Paste & Solve Any Assignment'}</h3>
        <p>${hi
          ? 'हर लाइन में 1 प्रश्न लिखें (जैसे समीकरण, SI, लाभ-हानि, औसत, ओम का नियम, लेंस, या NCERT प्रश्न) — तुरंत हल पाएँ!'
          : 'Paste one or more questions (one per line) — Math equations, SI, Profit/Loss, Average, Circle, Ohm’s Law, or NCERT/BSEB concepts!'}</p>
      </div>

      <div class="card asgn-form-card">
        <div class="asgn-chip-row" style="margin-bottom:8px;">
          ${SAMPLE_HW.map((s, idx) => `<button type="button" class="asgn-chip" data-sample="${idx}">✦ ${esc(s.label)}</button>`).join('')}
        </div>
        <textarea class="asgn-textarea" id="asgnSolveInp" maxlength="1600" placeholder="${hi ? 'उदाहरण:\n1. x^2 - 5x + 6 = 0\n2. P=1000 R=5 T=2\n3. I=2 R=5\n4. Thales Theorem' : 'Example:\n1. x^2 - 5x + 6 = 0\n2. P=1000 R=5 T=2\n3. avg 10, 20, 30\n4. Thales Theorem'}">${esc(solveText)}</textarea>
        <div class="flex-row flex-wrap mt-8">
          <button type="button" class="btn btn-primary btn-sm" id="asgnSolveRunBtn">✨ ${hi ? 'सभी हल करें' : 'Solve All'}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="asgnSolveClearBtn">${hi ? 'साफ करें' : 'Clear'}</button>
          ${solveResults.length ? `<button type="button" class="btn btn-secondary btn-sm" id="asgnSolveCopyBtn">📋 ${hi ? 'उत्तर कॉपी करें' : 'Copy Solutions'}</button>` : ''}
        </div>
      </div>

      ${solveResults.length ? `
        <div class="asgn-solve-list">
          ${solveResults.map((r, i) => `
            <div class="card asgn-solve-item">
              <div class="asgn-solve-q"><span>Q${i + 1}</span> ${esc(r.q)}</div>
              ${r.solver ? `
                <div class="ds-card solver" style="margin-top:8px;">
                  <div class="ds-card-tag">🧮 ${esc(r.solver.title)}</div>
                  <div class="ds-steps">${r.solver.steps.map((st, si) => `<div class="ds-step"><span>${si + 1}.</span> ${esc(st)}</div>`).join('')}</div>
                  <div class="ds-final">${hi ? 'उत्तर:' : 'Answer:'} <strong>${esc(r.solver.answer)}</strong></div>
                </div>` : ''}
              ${r.matches && r.matches.length ? r.matches.map((m) => {
                const it = m.item;
                const lang = hi ? 'hi' : 'en';
                if (m.type === 'obj') {
                  const ans = ((it.opts && (it.opts[lang] || it.opts.en)) || [])[it.ans] || '';
                  return `<div class="ds-card" style="margin-top:8px;">
                    <div class="ds-card-tag">✓ ${esc(it.ch || it.subject)}</div>
                    <div class="ds-q">${esc(it.q?.[lang] || it.q?.en || '')}</div>
                    <div class="ds-ans"><strong>${hi ? 'सही उत्तर:' : 'Correct:'}</strong> ${esc(ans)}</div>
                    <div class="ds-exp">${esc(it.exp?.[lang] || it.exp?.en || '')}</div>
                  </div>`;
                }
                return `<div class="ds-card subj" style="margin-top:8px;">
                  <div class="ds-card-tag">📝 ${esc(it.marks || 2)} ${hi ? 'अंक • आदर्श उत्तर' : 'Marks • Model Answer'}</div>
                  <div class="ds-q">${esc(it.q?.[lang] || it.q?.en || '')}</div>
                  <div class="ds-exp">${esc(it.a?.[lang] || it.a?.en || '')}</div>
                </div>`;
              }).join('') : ''}
              ${(!r.solver && (!r.matches || !r.matches.length)) ? `
                <div class="asgn-no-match">${hi ? 'सीधा ऑफ़लाइन हल नहीं मिला — छोटे कीवर्ड लिखें या Live Doubt Solver में पूछें।' : 'No direct offline match yet — try shorter keywords, formulas (e.g. P=1000 R=5 T=2), or equations.'}</div>` : ''}
            </div>
          `).join('')}
        </div>` : ''}
    `;

    const renderList = () => {
      const list = ensureAssignments(state);
      const pending = list.filter((a) => a.status !== 'completed').length;
      const done = list.filter((a) => a.status === 'completed');
      const avg = done.length ? Math.round(done.reduce((s, a) => s + ((a.result && a.result.pct) || 0), 0) / done.length) : 0;
      return `
        <div class="asgn-stat-strip">
          <div class="asgn-stat-box"><strong class="tabular">${pending}</strong><span>${hi ? 'बाकी' : 'Pending'}</span></div>
          <div class="asgn-stat-box"><strong class="tabular">${done.length}</strong><span>${hi ? 'पूर्ण' : 'Completed'}</span></div>
          <div class="asgn-stat-box"><strong class="tabular">${avg}%</strong><span>${hi ? 'औसत स्कोर' : 'Avg Score'}</span></div>
        </div>
        ${list.length ? list.map((a) => {
          const answered = (a.answers || []).filter((x) => x !== null).length;
          const total = (a.qIds || []).length;
          const isDone = a.status === 'completed' && a.result;
          const gr = isDone ? computeGrade(a.result.pct) : null;
          const dueLbl = a.dueTs ? new Date(a.dueTs).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }) : '';
          return `
            <div class="card asgn-list-card">
              <div class="asgn-list-top">
                <div style="min-width:0;flex:1;">
                  <div class="asgn-list-title">${esc(a.title)}</div>
                  <div class="asgn-list-meta">
                    ${hi ? `कक्षा ${a.cls}` : `Class ${a.cls}`} • ${esc(getSubLabel(a.subject, hi))} • ${total} Qs${dueLbl ? ` • ${hi ? 'लक्ष्य:' : 'Due:'} ${dueLbl}` : ''}
                  </div>
                </div>
                ${isDone
                  ? `<span class="asgn-grade-pill" style="background:${gr.color}1a;color:${gr.color};border-color:${gr.color}44;">${gr.g} • ${a.result.pct}%</span>`
                  : `<span class="asgn-status-pill">${answered}/${total}</span>`}
              </div>
              <div class="flex-row flex-wrap mt-8">
                ${isDone
                  ? `<button type="button" class="btn btn-primary btn-sm" data-aview="${esc(a.id)}">📊 ${hi ? 'रिपोर्ट देखें' : 'View Report'}</button>
                     <button type="button" class="btn btn-secondary btn-sm" data-aretry="${esc(a.id)}">↺ ${hi ? 'दोबारा हल करें' : 'Retry'}</button>`
                  : `<button type="button" class="btn btn-primary btn-sm" data-arun="${esc(a.id)}">▶ ${answered > 0 ? (hi ? 'आगे बढ़ें' : 'Resume') : (hi ? 'शुरू करें' : 'Start')}</button>`}
                <button type="button" class="btn btn-danger btn-sm" data-adel="${esc(a.id)}" style="margin-left:auto;">${deleteConfirmId === a.id ? (hi ? 'पक्का?' : 'Confirm?') : '🗑'}</button>
              </div>
            </div>`;
        }).join('') : `
          <div class="card empty-state">
            ${hi ? 'अभी कोई असाइनमेंट नहीं है। ऊपर "बनाएँ" टैब से अपना पहला AI असाइनमेंट बनाएँ!' : 'No assignments yet. Open the Generate tab to create your first personalized AI assignment!'}
          </div>`}
      `;
    };

    const renderRunner = () => {
      const a = getActive();
      if (!a) { tab = 'list'; return renderList(); }
      const qList = resolveQuestions(a, state);
      const sList = resolveSubj(a, state);
      const lang = hi ? 'hi' : 'en';
      const answered = (a.answers || []).filter((x) => x !== null).length;
      const pct = qList.length ? Math.round((answered / qList.length) * 100) : 0;
      const keys = ['A', 'B', 'C', 'D'];
      return `
        <div class="card asgn-run-head">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div style="font-weight:900;font-size:15px;">${esc(a.title)}</div>
              <div style="font-size:12px;color:var(--text-3);">${hi ? `कक्षा ${a.cls}` : `Class ${a.cls}`} • ${answered}/${qList.length} ${hi ? 'हल' : 'answered'}</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="asgnBackListBtn">← ${hi ? 'सेव व वापस' : 'Save & Exit'}</button>
          </div>
          <div class="asgn-prog-bar"><i style="width:${pct}%"></i></div>
        </div>

        ${qList.map((q, idx) => {
          const opts = (q.opts && (q.opts[lang] || q.opts.en)) || [];
          const picked = a.answers[idx];
          const showHint = revealedHints.has(idx);
          return `
            <div class="card asgn-q-card">
              <div class="asgn-q-top">
                <span class="q-tag">Q${idx + 1} • ${esc(q.ch || q.subject)}</span>
                <button type="button" class="text-link-btn" data-ahint="${idx}">💡 ${hi ? 'AI हिंट' : 'AI Hint'}</button>
              </div>
              <div class="asgn-q-txt">${esc((q.q && (q.q[lang] || q.q.en)) || '')}</div>
              ${showHint ? `<div class="asgn-hint-box">${esc(makeHint(q, hi))}</div>` : ''}
              <div class="asgn-opts">
                ${opts.map((opt, oi) => `
                  <button type="button" class="asgn-opt ${picked === oi ? 'sel' : ''}" data-aq="${idx}" data-ao="${oi}">
                    <span>${keys[oi]}</span> ${esc(opt)}
                  </button>`).join('')}
              </div>
            </div>`;
        }).join('')}

        ${sList.length ? `
          <div class="section-head" style="margin-top:14px;">
            <div class="section-title">📝 ${hi ? 'लिखित अभ्यास (Subjective)' : 'Written Practice (Self-Check)'}</div>
          </div>
          ${sList.map((s, idx) => `
            <div class="card asgn-q-card">
              <div class="asgn-q-top">
                <span class="q-tag">${esc(s.marks || 2)} ${hi ? 'अंक' : 'Marks'}</span>
                <label class="asgn-check-lbl">
                  <input type="checkbox" data-asubj="${idx}" ${a.subjDone && a.subjDone[idx] ? 'checked' : ''} />
                  ${hi ? 'मैंने लिखकर पूरा किया' : 'Completed'}
                </label>
              </div>
              <div class="asgn-q-txt">${esc(s.q?.[lang] || s.q?.en || '')}</div>
              <details class="asgn-model-ans">
                <summary>${hi ? 'आदर्श उत्तर देखें' : 'Reveal Model Answer'}</summary>
                <div>${esc(s.a?.[lang] || s.a?.en || '')}</div>
              </details>
            </div>`).join('')}` : ''}

        <button type="button" class="btn btn-primary w-full mt-12" id="asgnSubmitBtn">
          ✓ ${hi ? `असाइनमेंट सबमिट करें (${answered}/${qList.length})` : `Submit Assignment (${answered}/${qList.length})`}
        </button>
      `;
    };

    const renderResult = () => {
      const a = getActive();
      if (!a || !a.result) { tab = 'list'; return renderList(); }
      const qList = resolveQuestions(a, state);
      const r = a.result;
      const gr = computeGrade(r.pct);
      const lang = hi ? 'hi' : 'en';
      return `
        <div class="card asgn-res-hero" style="border-color:${gr.color}55;">
          <div class="asgn-res-grade" style="background:${gr.color}18;color:${gr.color};">${gr.g}</div>
          <h3>${esc(a.title)}</h3>
          <div class="asgn-res-score tabular">${r.correct}/${r.total} (${r.pct}%) • +${r.xpEarned || 0} XP</div>
          <p>${esc(r.summary)}</p>
          ${r.strongTopics?.length ? `<div class="asgn-fb-row"><strong>${hi ? '💪 मज़बूत:' : '💪 Strong:'}</strong> ${esc(r.strongTopics.join(', '))}</div>` : ''}
          ${r.weakTopics?.length ? `<div class="asgn-fb-row warn"><strong>${hi ? '🎯 फिर पढ़ें:' : '🎯 Focus Next:'}</strong> ${esc(r.weakTopics.join(', '))}</div>` : ''}
          <div class="flex-row flex-wrap mt-12" style="justify-content:center;">
            ${r.pct < 100 ? `<button type="button" class="btn btn-primary btn-sm" id="asgnRecoveryBtn">⚡ ${hi ? 'रिकवरी असाइनमेंट बनाएँ' : 'Recovery Assignment'}</button>` : ''}
            <button type="button" class="btn btn-secondary btn-sm" id="asgnReportCopyBtn">📋 ${hi ? 'रिपोर्ट कॉपी करें' : 'Copy Report'}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="asgnResBackBtn">${hi ? 'मेरी सूची' : 'All Assignments'}</button>
          </div>
        </div>

        <div class="section-head"><div class="section-title">${hi ? 'उत्तर व व्याख्या' : 'Answers & Explanations'}</div></div>
        ${qList.map((q, idx) => {
          const opts = (q.opts && (q.opts[lang] || q.opts.en)) || [];
          const ua = a.answers[idx];
          const ok = ua === q.ans;
          return `
            <div class="review-item ${ok ? 'good' : ua === null ? 'skip' : 'bad'}">
              <div class="review-q">${idx + 1}. ${esc(q.q?.[lang] || q.q?.en || '')}</div>
              <div class="review-ans">
                <span>${hi ? 'आपका उत्तर:' : 'Yours:'} <strong style="color:${ok ? 'var(--success)' : 'var(--danger)'}">${ua === null ? (hi ? 'छोड़ा' : 'Skipped') : esc(opts[ua])}</strong></span>
                ${!ok ? `<span>${hi ? 'सही:' : 'Correct:'} <strong style="color:var(--success)">${esc(opts[q.ans])}</strong></span>` : ''}
              </div>
              <div class="review-exp">${esc(q.exp?.[lang] || q.exp?.en || '')}</div>
              <div class="flex-row flex-wrap mt-8">
                ${root.VIDYA_DOUBT_SOLVER ? `<button type="button" class="ask-doubt-inline" data-asgn-doubt="${idx}">💬 ${hi ? 'डाउट सॉल्वर' : 'Doubt Solver'}</button>` : ''}
                ${root.VIDYA_SUPPORT ? `<button type="button" class="ask-doubt-inline" data-asgn-report="${idx}">⚑ ${hi ? 'त्रुटि रिपोर्ट' : 'Report Issue'}</button>` : ''}
              </div>
            </div>`;
        }).join('')}
      `;
    };

    const render = () => {
      const pending = getPendingCount(state);
      const showTabs = tab === 'gen' || tab === 'solve' || tab === 'list';
      let content = '';
      if (tab === 'gen') content = renderGen();
      else if (tab === 'solve') content = renderSolve();
      else if (tab === 'list') content = renderList();
      else if (tab === 'run') content = renderRunner();
      else if (tab === 'result') content = renderResult();

      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="asgnCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">📝 ${hi ? 'AI असाइनमेंट स्टूडियो' : 'AI Assignment Studio'}</div>
            <div class="quiz-prog-text">${hi ? 'जनरेटर + सॉल्वर • 100% ऑफ़लाइन' : 'Generator + Solver • 100% Offline'}</div>
          </div>
          <span class="stat-pill xp tabular">${ensureAssignments(state).length}</span>
        </div>
        ${showTabs ? `
          <div class="asgn-tabs">
            <button type="button" class="${tab === 'gen' ? 'active' : ''}" data-atab="gen">✨ ${hi ? 'बनाएँ' : 'Generate'}</button>
            <button type="button" class="${tab === 'solve' ? 'active' : ''}" data-atab="solve">🧮 ${hi ? 'सॉल्वर' : 'Solver'}</button>
            <button type="button" class="${tab === 'list' ? 'active' : ''}" data-atab="list">📋 ${hi ? 'मेरे' : 'Saved'}${pending ? ` (${pending})` : ''}</button>
          </div>` : ''}
        <div class="quiz-scroll" id="asgnScroll">
          <div class="quiz-inner">${content}</div>
        </div>
      `;

      document.getElementById('asgnCloseBtn').onclick = close;
      ov.querySelectorAll('[data-atab]').forEach((b) => {
        b.onclick = () => { tab = b.dataset.atab; deleteConfirmId = null; playTone('click'); render(); };
      });

      // Gen tab bindings
      const tInp = document.getElementById('asgnTitleInp');
      if (tInp) tInp.oninput = () => { genOpts.title = tInp.value; };
      const cSel = document.getElementById('asgnClsSel');
      if (cSel) cSel.onchange = () => { genOpts.cls = Number(cSel.value); render(); };
      const sSel = document.getElementById('asgnSubSel');
      if (sSel) sSel.onchange = () => { genOpts.subject = sSel.value; };
      ov.querySelectorAll('[data-afocus]').forEach((b) => { b.onclick = () => { genOpts.focus = b.dataset.afocus; render(); }; });
      ov.querySelectorAll('[data-acnt]').forEach((b) => { b.onclick = () => { genOpts.count = Number(b.dataset.acnt); render(); }; });
      ov.querySelectorAll('[data-adue]').forEach((b) => { b.onclick = () => { genOpts.due = b.dataset.adue; render(); }; });
      const st = document.getElementById('asgnSubjTog');
      if (st) st.onclick = () => { genOpts.includeSubj = !genOpts.includeSubj; render(); };
      const gb = document.getElementById('asgnGenerateBtn');
      if (gb) gb.onclick = () => {
        const a = generateAiAssignment(genOpts, state);
        saveState();
        activeId = a.id;
        revealedHints = new Set();
        genOpts.title = '';
        tab = 'run';
        playTone('correct');
        showToast(hi ? '✅ AI असाइनमेंट तैयार!' : '✅ AI Assignment ready!');
        render();
      };

      // Solve tab bindings
      const si = document.getElementById('asgnSolveInp');
      if (si) si.oninput = () => { solveText = si.value; };
      ov.querySelectorAll('[data-sample]').forEach((b) => {
        b.onclick = () => {
          solveText = SAMPLE_HW[Number(b.dataset.sample)].text;
          solveResults = solveAssignmentText(solveText, state);
          playTone('click');
          render();
        };
      });
      const sr = document.getElementById('asgnSolveRunBtn');
      if (sr) sr.onclick = () => {
        if (!solveText.trim()) { showToast(hi ? 'कृपया पहले प्रश्न लिखें या पेस्ट करें।' : 'Please enter or paste at least one question.'); return; }
        solveResults = solveAssignmentText(solveText, state);
        playTone('correct');
        render();
      };
      const scl = document.getElementById('asgnSolveClearBtn');
      if (scl) scl.onclick = () => { solveText = ''; solveResults = []; render(); };
      const scp = document.getElementById('asgnSolveCopyBtn');
      if (scp) scp.onclick = () => {
        const lines = solveResults.map((r, i) => {
          const head = `Q${i + 1}: ${r.q}`;
          if (r.solver) return `${head}\n${r.solver.steps.join('\n')}\nAnswer: ${r.solver.answer}`;
          if (r.matches?.length) {
            const it = r.matches[0].item;
            const ans = r.matches[0].type === 'obj'
              ? ((it.opts?.[hi ? 'hi' : 'en'] || it.opts?.en || [])[it.ans] || '')
              : (it.a?.[hi ? 'hi' : 'en'] || it.a?.en || '');
            return `${head}\nAnswer: ${ans}`;
          }
          return `${head}\n(No direct offline match)`;
        });
        copyText(lines.join('\n\n'), hi ? 'उत्तर कॉपी हो गए!' : 'Solutions copied!');
      };

      // Saved list bindings
      ov.querySelectorAll('[data-arun]').forEach((b) => {
        b.onclick = () => { activeId = b.dataset.arun; revealedHints = new Set(); tab = 'run'; render(); };
      });
      ov.querySelectorAll('[data-aview]').forEach((b) => {
        b.onclick = () => { activeId = b.dataset.aview; tab = 'result'; render(); };
      });
      ov.querySelectorAll('[data-aretry]').forEach((b) => {
        b.onclick = () => {
          const a = ensureAssignments(state).find((x) => x.id === b.dataset.aretry);
          if (!a) return;
          a.status = 'pending';
          a.answers = new Array((a.qIds || []).length).fill(null);
          a.subjDone = new Array((a.subjIds || []).length).fill(false);
          a.result = null;
          saveState();
          activeId = a.id;
          revealedHints = new Set();
          tab = 'run';
          render();
        };
      });
      ov.querySelectorAll('[data-adel]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.adel;
          if (deleteConfirmId !== id) { deleteConfirmId = id; render(); return; }
          state.assignments = ensureAssignments(state).filter((x) => x.id !== id);
          deleteConfirmId = null;
          saveState();
          showToast(hi ? 'असाइनमेंट हटा दिया गया' : 'Assignment deleted');
          render();
        };
      });

      // Runner bindings
      const bl = document.getElementById('asgnBackListBtn');
      if (bl) bl.onclick = () => { saveState(); tab = 'list'; render(); };
      ov.querySelectorAll('[data-ahint]').forEach((b) => {
        b.onclick = () => {
          const idx = Number(b.dataset.ahint);
          if (revealedHints.has(idx)) revealedHints.delete(idx);
          else revealedHints.add(idx);
          render();
        };
      });
      ov.querySelectorAll('[data-aq]').forEach((b) => {
        b.onclick = () => {
          const a = getActive();
          if (!a) return;
          const qi = Number(b.dataset.aq), oi = Number(b.dataset.ao);
          a.answers[qi] = oi;
          a.status = 'in_progress';
          saveState();
          playTone('click');
          render();
        };
      });
      ov.querySelectorAll('[data-asubj]').forEach((cb) => {
        cb.onchange = () => {
          const a = getActive();
          if (!a) return;
          if (!Array.isArray(a.subjDone)) a.subjDone = [];
          a.subjDone[Number(cb.dataset.asubj)] = !!cb.checked;
          saveState();
        };
      });
      const subBtn = document.getElementById('asgnSubmitBtn');
      if (subBtn) subBtn.onclick = () => {
        const a = getActive();
        if (!a) return;
        const qList = resolveQuestions(a, state);
        const fb = buildFeedback(a, qList, hi);
        const xpEarned = fb.correct * 10 + fb.subjBonus * 12 + (fb.pct >= 80 ? 20 : 5);
        fb.xpEarned = xpEarned;
        a.status = 'completed';
        a.result = fb;

        // Build stats update for main app
        const bySub = {};
        const wrongIds = [];
        const correctIds = [];
        const questionsMap = {};
        qList.forEach((q, idx) => {
          const sid = q.subject || 'gk';
          if (!bySub[sid]) bySub[sid] = { total: 0, correct: 0 };
          bySub[sid].total++;
          const ok = a.answers[idx] === q.ans;
          if (ok) { bySub[sid].correct++; correctIds.push(q.id); }
          else wrongIds.push(q.id);
          questionsMap[q.id] = q;
        });
        if (typeof recordExternalResult === 'function') {
          recordExternalResult({
            title: { en: `AI Assignment: ${a.title}`, hi: `AI असाइनमेंट: ${a.title}` },
            cls: a.cls,
            mode: 'assignment',
            correct: fb.correct,
            total: fb.total,
            xpEarned,
            bySub,
            wrongIds,
            correctIds,
            questionsMap
          });
        } else {
          saveState();
        }
        playTone('finish');
        tab = 'result';
        render();
        const sc = document.getElementById('asgnScroll');
        if (sc) sc.scrollTop = 0;
      };

      // Result bindings
      const recBtn = document.getElementById('asgnRecoveryBtn');
      if (recBtn) recBtn.onclick = () => {
        const a = getActive();
        if (!a || !a.result) return;
        const na = generateAiAssignment({
          cls: a.cls,
          subject: a.result.topWeakSub || a.subject,
          focus: 'mistakes',
          count: 5,
          due: 'today',
          includeSubj: false,
          title: hi ? 'गलती सुधार रिकवरी सेट' : 'Mistake Recovery Set'
        }, state);
        saveState();
        activeId = na.id;
        revealedHints = new Set();
        tab = 'run';
        render();
      };
      const rcb = document.getElementById('asgnReportCopyBtn');
      if (rcb) rcb.onclick = () => {
        const a = getActive();
        if (!a || !a.result) return;
        const txt = `VidyaStreak AI Assignment Report\nTitle: ${a.title}\nClass: ${a.cls}\nScore: ${a.result.correct}/${a.result.total} (${a.result.pct}%) — Grade ${a.result.grade}\nSummary: ${a.result.summary}\nFocus Next: ${(a.result.weakTopics || []).join(', ') || 'None'}`;
        copyText(txt, hi ? 'रिपोर्ट कॉपी हो गई!' : 'Report copied!');
      };
      const rb = document.getElementById('asgnResBackBtn');
      if (rb) rb.onclick = () => { tab = 'list'; render(); };
      ov.querySelectorAll('[data-asgn-doubt]').forEach((b) => {
        b.onclick = () => {
          const a = getActive();
          const q = a ? resolveQuestions(a, state)[Number(b.dataset.asgnDoubt)] : null;
          if (q && root.VIDYA_DOUBT_SOLVER) root.VIDYA_DOUBT_SOLVER.openDoubtSolver(ctx, q.q?.[hi ? 'hi' : 'en'] || q.q?.en);
        };
      });
      ov.querySelectorAll('[data-asgn-report]').forEach((b) => {
        b.onclick = () => {
          const a = getActive();
          const q = a ? resolveQuestions(a, state)[Number(b.dataset.asgnReport)] : null;
          if (q && root.VIDYA_SUPPORT) {
            root.VIDYA_SUPPORT.openSupport(ctx, {
              tab: 'report',
              cat: 'question',
              qRef: `${q.id} | Class ${a.cls} | ${q.subject || ''}`,
              msg: (q.q?.[hi ? 'hi' : 'en'] || q.q?.en || '').slice(0, 140)
            });
          }
        };
      });
    };

    ov.classList.add('open');
    render();
  }

  root.VIDYA_ASSIGNMENT = {
    openAssignmentStudio,
    getPendingCount,
    solveAssignmentText,
    generateAiAssignment
  };
})(typeof window !== 'undefined' ? window : globalThis);
