/* VidyaStreak — Live Offline Smart Doubt Solver (Step-by-Step Math/Physics + Bilingual Q&A Search + Chat History)
 * 100% offline, CSP-safe (no eval / no innerHTML injection), works inside Web/PWA & Android APK.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Hinglish / Hindi / English concept synonym expansion for instant bilingual matching
  const SYNONYMS = {
    'om': ['ohm', 'ओम'], 'ohm': ['ओम', 'resistance', 'प्रतिरोध', 'voltage', 'v=ir'],
    'sandhi': ['संधि', 'vichchhed', 'विच्छेद'], 'samas': ['समास', 'द्वंद्व', 'द्विगु', 'तत्पुरुष', 'बहुव्रीहि'],
    'vidyut': ['electric', 'विद्युत', 'current', 'धारा'], 'prakash': ['light', 'प्रकाश', 'reflection', 'refraction'],
    'darpan': ['mirror', 'दर्पण'], 'lens': ['लेंस', 'dioptre', 'डायोप्टर', 'focal'],
    'aml': ['acid', 'अम्ल', 'litmus'], 'kshar': ['base', 'क्षार', 'alkali'],
    'thels': ['thales', 'bpt', 'थेल्स'], 'thales': ['bpt', 'थेल्स', 'triangle'],
    'gauss': ['गॉस', 'flux', 'फ्लक्स'], 'newton': ['न्यूटन', 'force', 'बल'],
    'bijganit': ['algebra', 'quadratic', 'द्विघात'], 'dwighat': ['quadratic', 'discriminant', 'द्विघात', 'विवेचक'],
    'trikonmiti': ['trig', 'sin', 'cos', 'tan', 'त्रिकोणमिति'],
    'koshika': ['cell', 'कोशिका', 'mitochondria'], 'rudhir': ['blood', 'रक्त'],
    'heart': ['हृदय', 'chamber', 'circulation'], 'hriday': ['heart', 'हृदय'],
    'kidney': ['वृक्क', 'nephron', 'नेफ्रॉन'], 'dna': ['rna', 'डीएनए', 'watson', 'pcr'],
    'vitamin': ['विटामिन', 'scurvy', 'rickets', 'beriberi'], 'ph': ['neutral', 'acid', 'base', 'blood'],
    'kosi': ['कोसी', 'sorrow', 'बिहार का शोक'], 'mazzini': ['मेज़िनी', 'young italy'],
    'bismarck': ['बिस्मार्क', 'germany'], 'gandhi': ['गांधी', 'champaran', 'dandi'],
    'ambedkar': ['अंबेडकर', 'constitution', 'संविधान'], 'dinkar': ['दिनकर', 'ardhnarishwar'],
    'passive': ['voice', 'active'], 'tense': ['काल', 'present', 'past'],
    'alankar': ['अलंकार', 'अनुप्रास', 'यमक'], 'vilom': ['विलोम', 'antonym', 'opposite'],
    'paryayvachi': ['पर्यायवाची', 'synonym'], 'upsarg': ['उपसर्ग', 'prefix'], 'pratyay': ['प्रत्यय', 'suffix'],
    'sammit': ['symmetric', 'skew', 'सममित'], 'lucas': ['ल्यूकास', 'alcohol', 'अल्कोहॉल'],
    'zener': ['ज़ेनर', 'diode', 'voltage regulator'], 'brewster': ['ब्रूस्टर', 'polarisation'],
    'saarc': ['सार्क', 'kathmandu'], 'emergency': ['आपातकाल', '352', '356', '360'],
    'usne': ['लेहना', 'गुलरी', 'guleri', 'lehna'], 'bish': ['मदन', 'खोखा', 'कासू', 'nalin']
  };

  const STOPWORDS = new Set([
    'what', 'is', 'the', 'of', 'in', 'a', 'an', 'to', 'for', 'and', 'or', 'how', 'why', 'who', 'when',
    'where', 'which', 'are', 'was', 'were', 'be', 'do', 'does', 'did', 'can', 'me', 'my', 'please',
    'tell', 'explain', 'give', 'solve', 'find', 'calculate', 'kya', 'hai', 'ka', 'ki', 'ke', 'ko',
    'se', 'me', 'mein', 'par', 'batao', 'bataiye', 'samjhao', 'kise', 'kahte', 'hain', 'aur', 'ya',
    'ek', 'ye', 'yeh', 'wo', 'woh', 'क्या', 'है', 'हैं', 'का', 'की', 'के', 'को', 'में', 'से', 'पर',
    'बताओ', 'बताइए', 'समझाओ', 'किसे', 'कहते', 'और', 'या', 'एक', 'यह', 'वह', 'होता', 'होती'
  ]);

  function fmtNum(n) {
    if (!Number.isFinite(n)) return 'Undefined';
    if (Math.abs(n) < 1e-10) return '0';
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(4)));
  }

  // Safe recursive-descent arithmetic parser (NO eval / NO Function)
  function evalSafeExpr(raw) {
    let s = String(raw || '')
      .replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-')
      .replace(/√\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)')
      .replace(/sqrt\s*\(/gi, 'S(')
      .replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/\s+/g, '');
    if (!s || !/^[0-9+\-*/().^S]+$/.test(s) || s.length > 80) return null;

    let pos = 0;
    const peek = () => s[pos];
    const consume = () => s[pos++];

    function parseExpr() {
      let val = parseTerm();
      while (peek() === '+' || peek() === '-') {
        const op = consume();
        const rhs = parseTerm();
        val = op === '+' ? val + rhs : val - rhs;
      }
      return val;
    }
    function parseTerm() {
      let val = parsePower();
      while (peek() === '*' || peek() === '/') {
        const op = consume();
        const rhs = parsePower();
        if (op === '/') {
          if (rhs === 0) throw new Error('div0');
          val /= rhs;
        } else {
          val *= rhs;
        }
      }
      return val;
    }
    function parsePower() {
      let base = parseUnary();
      if (peek() === '^') {
        consume();
        const exp = parsePower();
        if (Math.abs(exp) > 12) throw new Error('bigexp');
        base = Math.pow(base, exp);
      }
      return base;
    }
    function parseUnary() {
      if (peek() === '-') { consume(); return -parseUnary(); }
      if (peek() === '+') { consume(); return parseUnary(); }
      if (peek() === 'S') {
        consume();
        if (consume() !== '(') throw new Error('syntax');
        const inner = parseExpr();
        if (consume() !== ')') throw new Error('syntax');
        if (inner < 0) throw new Error('negroot');
        return Math.sqrt(inner);
      }
      if (peek() === '(') {
        consume();
        const v = parseExpr();
        if (consume() !== ')') throw new Error('syntax');
        return v;
      }
      const start = pos;
      while (/[0-9.]/.test(peek() || '')) consume();
      if (pos === start) throw new Error('syntax');
      const num = parseFloat(s.slice(start, pos));
      if (!Number.isFinite(num)) throw new Error('num');
      return num;
    }

    try {
      const result = parseExpr();
      if (pos !== s.length || !Number.isFinite(result)) return null;
      return result;
    } catch (e) {
      if (e && e.message === 'div0') return 'div0';
      if (e && e.message === 'negroot') return 'negroot';
      return null;
    }
  }

  function trySolveMathOrPhysics(query, hi) {
    const q = String(query || '').trim();
    const ql = q.toLowerCase();

    // 1. Percentage: "15% of 400" or "400 ka 15%"
    let m = ql.match(/^(\d+(?:\.\d+)?)\s*%\s*(?:of|का)\s*(\d+(?:\.\d+)?)$/) ||
            ql.match(/^(\d+(?:\.\d+)?)\s*(?:ka|का)\s*(\d+(?:\.\d+)?)\s*%$/);
    if (m) {
      const isSecond = /ka|का/.test(ql) && !ql.includes('% of') && !ql.includes('% का');
      const pct = parseFloat(isSecond ? m[2] : m[1]);
      const base = parseFloat(isSecond ? m[1] : m[2]);
      const ans = (pct * base) / 100;
      return {
        kind: 'solver',
        title: hi ? 'प्रतिशत हल (Percentage)' : 'Percentage Solution',
        steps: hi
          ? [`सूत्र: (प्रतिशत ÷ 100) × संख्या`, `(${pct} ÷ 100) × ${base} = ${fmtNum(pct / 100)} × ${base}`, `उत्तर = ${fmtNum(ans)}`]
          : [`Formula: (Percentage ÷ 100) × Value`, `(${pct} ÷ 100) × ${base} = ${fmtNum(pct / 100)} × ${base}`, `Answer = ${fmtNum(ans)}`],
        answer: fmtNum(ans)
      };
    }

    // 2. Quadratic equation: ax^2 + bx + c = 0
    const qNorm = q.replace(/²/g, '^2').replace(/[−–—]/g, '-').replace(/\s+/g, '');
    const qm = qNorm.match(/^([+-]?\d*(?:\.\d+)?)x\^2([+-]\d*(?:\.\d+)?x)?([+-]\d+(?:\.\d+)?)?=0$/i);
    if (qm) {
      const parseCoef = (tok, def) => {
        if (!tok || tok === '+') return def;
        if (tok === '-') return -def;
        return parseFloat(tok);
      };
      const a = parseCoef(qm[1], 1);
      const b = qm[2] ? parseCoef(qm[2].replace(/x/i, ''), 1) : 0;
      const c = qm[3] ? parseFloat(qm[3]) : 0;
      if (a !== 0 && Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
        const D = b * b - 4 * a * c;
        const steps = [
          hi ? `गुणांक: a = ${fmtNum(a)}, b = ${fmtNum(b)}, c = ${fmtNum(c)}` : `Coefficients: a = ${fmtNum(a)}, b = ${fmtNum(b)}, c = ${fmtNum(c)}`,
          `D = b² − 4ac = (${fmtNum(b)})² − 4(${fmtNum(a)})(${fmtNum(c)}) = ${fmtNum(b * b)} − ${fmtNum(4 * a * c)} = ${fmtNum(D)}`
        ];
        let ansStr = '';
        if (D > 0) {
          const r1 = (-b + Math.sqrt(D)) / (2 * a);
          const r2 = (-b - Math.sqrt(D)) / (2 * a);
          steps.push(hi ? 'D > 0 ⇒ मूल वास्तविक और असमान हैं।' : 'D > 0 ⇒ Two distinct real roots.');
          steps.push(`x = (−b ± √D) / 2a = (${fmtNum(-b)} ± √${fmtNum(D)}) / ${fmtNum(2 * a)}`);
          ansStr = `x = ${fmtNum(r1)}, ${fmtNum(r2)}`;
        } else if (D === 0) {
          const r = -b / (2 * a);
          steps.push(hi ? 'D = 0 ⇒ मूल वास्तविक और समान हैं।' : 'D = 0 ⇒ Real and equal roots.');
          steps.push(`x = −b / 2a = ${fmtNum(-b)} / ${fmtNum(2 * a)} = ${fmtNum(r)}`);
          ansStr = `x = ${fmtNum(r)} (equal)`;
        } else {
          steps.push(hi ? 'D < 0 ⇒ कोई वास्तविक मूल नहीं (काल्पनिक मूल)।' : 'D < 0 ⇒ No real roots (complex roots).');
          ansStr = hi ? `D = ${fmtNum(D)} (काल्पनिक मूल)` : `D = ${fmtNum(D)} (no real roots)`;
        }
        return {
          kind: 'solver',
          title: hi ? 'द्विघात समीकरण हल (Quadratic)' : 'Quadratic Equation Step-by-Step',
          steps,
          answer: ansStr
        };
      }
    }

    // 3. Linear equation: ax + b = c
    const lm = qNorm.match(/^([+-]?\d*(?:\.\d+)?)x([+-]\d+(?:\.\d+)?)?=([+-]?\d+(?:\.\d+)?)$/i);
    if (lm) {
      const aTok = lm[1];
      const a = (!aTok || aTok === '+') ? 1 : aTok === '-' ? -1 : parseFloat(aTok);
      const b = lm[2] ? parseFloat(lm[2]) : 0;
      const c = parseFloat(lm[3]);
      if (a !== 0 && Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
        const rhs = c - b;
        const x = rhs / a;
        return {
          kind: 'solver',
          title: hi ? 'रैखिक समीकरण हल (Linear Eq.)' : 'Linear Equation Step-by-Step',
          steps: [
            `${fmtNum(a)}x = ${fmtNum(c)} ${b >= 0 ? '− ' + fmtNum(b) : '+ ' + fmtNum(Math.abs(b))} = ${fmtNum(rhs)}`,
            `x = ${fmtNum(rhs)} ÷ ${fmtNum(a)} = ${fmtNum(x)}`
          ],
          answer: `x = ${fmtNum(x)}`
        };
      }
    }

    // 4. AP nth term: "AP 2, 7, 12 10th term" or "2,7,12 ka 10wa pad"
    const apMatch = ql.match(/(?:ap\s+)?(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?).*?(\d+)\s*(?:th|st|nd|rd|wa|वाँ|वा)/i);
    if (apMatch) {
      const a1 = parseFloat(apMatch[1]);
      const a2 = parseFloat(apMatch[2]);
      const a3 = parseFloat(apMatch[3]);
      const n = parseInt(apMatch[4], 10);
      const d = a2 - a1;
      if (Math.abs((a3 - a2) - d) < 1e-6 && n >= 1 && n <= 1000) {
        const an = a1 + (n - 1) * d;
        const sn = (n / 2) * (2 * a1 + (n - 1) * d);
        return {
          kind: 'solver',
          title: hi ? 'समांतर श्रेढ़ी (AP) हल' : 'AP (Arithmetic Progression) Solution',
          steps: [
            `a = ${fmtNum(a1)}, d = ${fmtNum(a2)} − ${fmtNum(a1)} = ${fmtNum(d)}, n = ${n}`,
            `aₙ = a + (n − 1)d = ${fmtNum(a1)} + (${n - 1})(${fmtNum(d)}) = ${fmtNum(an)}`,
            hi ? `प्रथम ${n} पदों का योग Sₙ = ${fmtNum(sn)}` : `Sum of first ${n} terms Sₙ = ${fmtNum(sn)}`
          ],
          answer: `a_${n} = ${fmtNum(an)}`
        };
      }
    }

    // 5. Ohm's Law numeric solver (e.g. "I=2 R=5", "V=12 R=4", "V=20 I=4")
    const vMatch = ql.match(/\bv\s*=\s*(\d+(?:\.\d+)?)/);
    const iMatch = ql.match(/\bi\s*=\s*(\d+(?:\.\d+)?)/);
    const rMatch = ql.match(/\br\s*=\s*(\d+(?:\.\d+)?)/);
    const ohmCount = (vMatch ? 1 : 0) + (iMatch ? 1 : 0) + (rMatch ? 1 : 0);
    if (ohmCount === 2) {
      if (iMatch && rMatch) {
        const i = parseFloat(iMatch[1]), r = parseFloat(rMatch[1]), v = i * r;
        return {
          kind: 'solver',
          title: hi ? 'ओम का नियम (Voltage V)' : 'Ohm’s Law Solution (V)',
          steps: [`V = I × R`, `V = ${fmtNum(i)} A × ${fmtNum(r)} Ω = ${fmtNum(v)} V`],
          answer: `V = ${fmtNum(v)} V`
        };
      }
      if (vMatch && rMatch && parseFloat(rMatch[1]) > 0) {
        const v = parseFloat(vMatch[1]), r = parseFloat(rMatch[1]), i = v / r;
        return {
          kind: 'solver',
          title: hi ? 'ओम का नियम (Current I)' : 'Ohm’s Law Solution (I)',
          steps: [`I = V ÷ R`, `I = ${fmtNum(v)} V ÷ ${fmtNum(r)} Ω = ${fmtNum(i)} A`],
          answer: `I = ${fmtNum(i)} A`
        };
      }
      if (vMatch && iMatch && parseFloat(iMatch[1]) > 0) {
        const v = parseFloat(vMatch[1]), i = parseFloat(iMatch[1]), r = v / i;
        return {
          kind: 'solver',
          title: hi ? 'ओम का नियम (Resistance R)' : 'Ohm’s Law Solution (R)',
          steps: [`R = V ÷ I`, `R = ${fmtNum(v)} V ÷ ${fmtNum(i)} A = ${fmtNum(r)} Ω`],
          answer: `R = ${fmtNum(r)} Ω`
        };
      }
    }

    // 6. Lens Power: "f = 20cm" or "focal length -25 cm"
    const fm = ql.match(/(?:\bf\b|focal(?:\s*length)?|फोकस)\s*=?\s*([+-]?\d+(?:\.\d+)?)\s*(cm|सेमी|m|मीटर)/);
    if (fm) {
      const val = parseFloat(fm[1]);
      if (val !== 0) {
        const isCm = /cm|सेमी/.test(fm[2]);
        const fCm = isCm ? val : val * 100;
        const p = 100 / fCm;
        const sign = p > 0 ? '+' : '';
        const lensType = p > 0 ? (hi ? 'उत्तल लेंस (Convex)' : 'Convex Lens') : (hi ? 'अवतल लेंस (Concave)' : 'Concave Lens');
        return {
          kind: 'solver',
          title: hi ? 'लेंस क्षमता (Power of Lens)' : 'Lens Power Solution',
          steps: [
            isCm ? `P = 100 / f(cm) = 100 / (${fmtNum(val)})` : `P = 1 / f(m) = 1 / (${fmtNum(val)})`,
            `P = ${sign}${fmtNum(p)} D`,
            hi ? `लेंस का प्रकार: ${lensType}` : `Lens type: ${lensType}`
          ],
          answer: `${sign}${fmtNum(p)} D (${lensType})`
        };
      }
    }

    // 7. Pure arithmetic expression (safe parser — NO eval)
    if (/[0-9]/.test(q) && /[+\-*/×÷^√]|sqrt/i.test(q) && !/[a-zA-Z]{2,}/.test(q.replace(/sqrt/gi, ''))) {
      const cleaned = q.replace(/^solve\s*:?\s*/i, '').replace(/=\s*\??$/, '');
      const val = evalSafeExpr(cleaned);
      if (val === 'div0') {
        return {
          kind: 'solver',
          title: hi ? 'गणना त्रुटि' : 'Math Error',
          steps: [hi ? 'किसी भी संख्या को 0 से भाग नहीं दिया जा सकता।' : 'Division by zero is undefined.'],
          answer: 'Undefined'
        };
      }
      if (val === 'negroot') {
        return {
          kind: 'solver',
          title: hi ? 'वर्गमूल नोट' : 'Square Root Note',
          steps: [hi ? 'ऋणात्मक संख्या का वास्तविक वर्गमूल नहीं होता (काल्पनिक संख्या i)।' : 'Negative numbers have no real square root (use imaginary unit i).'],
          answer: 'Complex / Imaginary'
        };
      }
      if (typeof val === 'number') {
        return {
          kind: 'solver',
          title: hi ? 'तुरंत गणित हल' : 'Instant Math Calculation',
          steps: [`${cleaned} = ${fmtNum(val)}`],
          answer: fmtNum(val)
        };
      }
    }

    return null;
  }

  function tokenize(text) {
    const clean = String(text || '').toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097f=+²³]/g, ' ')
      .split(/\s+/)
      .filter((w) => w && w.length >= 2 && !STOPWORDS.has(w));
    const expanded = new Set(clean);
    clean.forEach((w) => {
      if (SYNONYMS[w]) SYNONYMS[w].forEach((s) => expanded.add(String(s).toLowerCase()));
    });
    return { base: clean, all: Array.from(expanded) };
  }

  function getSearchBanks(state) {
    const obj = []
      .concat(root.VIDYA_BSEB_FEATURES ? root.VIDYA_BSEB_FEATURES.getObjBank(state) : [])
      .concat(root.VIDYA_CORE || [])
      .concat(root.VIDYA_SCIENCE || [])
      .concat((root.VIDYA_MATH && root.VIDYA_MATH.MATH_CURATED) || []);
    const seenObj = new Set();
    const uniqObj = [];
    for (let i = 0; i < obj.length; i++) {
      const q = obj[i];
      if (!q || !q.id || seenObj.has(q.id)) continue;
      seenObj.add(q.id);
      uniqObj.push(q);
    }
    const subj = root.VIDYA_BSEB_FEATURES ? root.VIDYA_BSEB_FEATURES.getSubjBank(state) : [];
    return { obj: uniqObj, subj };
  }

  function searchDoubtBank(query, state) {
    const { base, all } = tokenize(query);
    if (!all.length) return [];
    const { obj, subj } = getSearchBanks(state);
    const qLower = String(query || '').trim().toLowerCase();
    const scored = [];

    const scoreText = (blob, qText, isSuper) => {
      const b = blob.toLowerCase();
      let sc = 0;
      if (qLower.length >= 4 && qText.toLowerCase().includes(qLower)) sc += 25;
      for (const t of base) {
        if (b.includes(t)) sc += 8;
        if (qText.toLowerCase().includes(t)) sc += 6;
      }
      for (const t of all) {
        if (!base.includes(t) && b.includes(t)) sc += 5;
      }
      if (sc > 0 && isSuper) sc += 2;
      return sc;
    };

    for (let i = 0; i < obj.length; i++) {
      const q = obj[i];
      const qt = `${q.q?.en || ''} ${q.q?.hi || ''}`;
      const ansTxt = `${(q.opts?.en && q.opts.en[q.ans]) || ''} ${(q.opts?.hi && q.opts.hi[q.ans]) || ''}`;
      const blob = `${qt} ${ansTxt} ${q.exp?.en || ''} ${q.exp?.hi || ''} ${q.ch || ''} ${q.subject || ''}`;
      const sc = scoreText(blob, qt, !!q.super2027);
      if (sc >= 6) {
        scored.push({ type: 'obj', score: sc, item: q });
      }
    }

    for (let i = 0; i < subj.length; i++) {
      const s = subj[i];
      const qt = `${s.q?.en || ''} ${s.q?.hi || ''}`;
      const blob = `${qt} ${s.a?.en || ''} ${s.a?.hi || ''} ${s.ch || ''} ${s.subject || ''}`;
      const sc = scoreText(blob, qt, !!s.super2027);
      if (sc >= 6) {
        scored.push({ type: 'subj', score: sc, item: s });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 4);
  }

  function solveDoubt(query, state) {
    const hi = state && state.lang === 'hi';
    const cleaned = String(query || '').trim().slice(0, 260);
    if (!cleaned) return null;
    const solverRes = trySolveMathOrPhysics(cleaned, hi);
    const matches = searchDoubtBank(cleaned, state);
    return {
      query: cleaned,
      ts: Date.now(),
      solver: solverRes,
      matches
    };
  }

  const QUICK_CHIPS = [
    { label: 'x^2 - 5x + 6 = 0', q: 'x^2 - 5x + 6 = 0' },
    { label: 'I=2 R=5', q: 'I=2 R=5' },
    { label: 'f = 20cm', q: 'f = 20cm' },
    { label: 'AP 2, 7, 12 10th term', q: 'AP 2, 7, 12 10th term' },
    { label: '15% of 400', q: '15% of 400' },
    { label: 'Thales Theorem', q: 'Thales Theorem BPT' },
    { label: 'संधि / समास', q: 'द्वंद्व समास द्विगु' },
    { label: 'Gauss Law', q: 'Gauss Law flux' },
    { label: 'Lucas Test', q: 'Lucas reagent alcohol' }
  ];

  function ensureDoubts(state) {
    if (!Array.isArray(state.doubts)) state.doubts = [];
    return state.doubts;
  }

  function openDoubtSolver(ctx, prefillQuery) {
    const { state, saveState, showToast, playTone } = ctx;
    const hi = state.lang === 'hi';
    ensureDoubts(state);

    let ov = document.getElementById('doubtOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'doubtOverlay';
      ov.className = 'quiz-overlay doubt-overlay';
      document.body.appendChild(ov);
    }

    const sessionMsgs = [];
    let confirmClear = false;

    const renderResultBubble = (res) => {
      const lang = state.lang === 'hi' ? 'hi' : 'en';
      let parts = '';
      if (res.solver) {
        parts += `
          <div class="ds-card solver">
            <div class="ds-card-tag">🧮 ${esc(res.solver.title)}</div>
            <div class="ds-steps">
              ${res.solver.steps.map((st, idx) => `<div class="ds-step"><span>${idx + 1}.</span> ${esc(st)}</div>`).join('')}
            </div>
            <div class="ds-final">${hi ? 'उत्तर:' : 'Answer:'} <strong>${esc(res.solver.answer)}</strong></div>
          </div>`;
      }
      if (res.matches && res.matches.length) {
        parts += res.matches.map((m) => {
          const it = m.item;
          if (m.type === 'obj') {
            const ansTxt = (it.opts && (it.opts[lang] || it.opts.en) || [])[it.ans] || '';
            return `
              <div class="ds-card">
                <div class="ds-card-tag">${it.super2027 ? '🔥 2027 Super' : '✓ Verified MCQ'} • ${esc(it.ch || it.subject)}</div>
                <div class="ds-q">${esc(it.q?.[lang] || it.q?.en || '')}</div>
                <div class="ds-ans"><strong>${hi ? 'सही उत्तर:' : 'Correct:'}</strong> ${esc(ansTxt)}</div>
                <div class="ds-exp">${esc(it.exp?.[lang] || it.exp?.en || '')}</div>
              </div>`;
          }
          return `
            <div class="ds-card subj">
              <div class="ds-card-tag">📝 ${esc(it.marks || 2)} ${hi ? 'अंक • आदर्श उत्तर' : 'Marks • Model Answer'} • Class ${esc(it.examClass || '')}</div>
              <div class="ds-q">${esc(it.q?.[lang] || it.q?.en || '')}</div>
              <div class="ds-exp">${esc(it.a?.[lang] || it.a?.en || '')}</div>
            </div>`;
        }).join('');
      }
      if (!parts) {
        parts = `
          <div class="ds-card empty">
            <div class="ds-card-tag">💡 ${hi ? 'सुझाव' : 'Tip'}</div>
            <div class="ds-exp">${hi
              ? 'इस प्रश्न का सीधा मिलान अभी ऑफ़लाइन बैंक में नहीं मिला। कृपया छोटे कीवर्ड लिखें जैसे <b>"Ohm"</b>, <b>"Thales"</b>, <b>"संधि"</b>, या गणित प्रश्न सीधे लिखें जैसे <b>"x^2 - 5x + 6 = 0"</b> / <b>"I=2 R=5"</b>!'
              : 'No exact offline match found. Try shorter keywords like <b>"Ohm"</b>, <b>"Thales"</b>, <b>"Gauss"</b>, <b>"Lucas"</b>, or type a math problem like <b>"x^2 - 5x + 6 = 0"</b> or <b>"I=2 R=5"</b>!'}</div>
          </div>`;
      }
      return `<div class="ds-msg bot">${parts}</div>`;
    };

    const close = () => {
      ov.classList.remove('open');
    };

    const render = () => {
      const savedList = ensureDoubts(state).slice(0, 6);
      const msgsHtml = sessionMsgs.length
        ? sessionMsgs.map((m) => `
            <div class="ds-msg user"><div class="ds-bubble-u">${esc(m.query)}</div></div>
            ${renderResultBubble(m)}
          `).join('')
        : `
          <div class="ds-welcome">
            <div class="ds-welcome-ico">🤖</div>
            <h3>${hi ? 'लाइव ऑफ़लाइन डाउट सॉल्वर' : 'Live Instant Doubt Solver'}</h3>
            <p>${hi
              ? 'कोई भी गणित समीकरण, भौतिकी संख्यात्मक प्रश्न, या हिंदी/अंग्रेज़ी/विज्ञान का विषय लिखें — बिना इंटरनेट तुरंत स्टेप-बाय-स्टेप समाधान पाएँ!'
              : 'Type any Math equation, Physics numerical, or BSEB/NCERT concept — get instant step-by-step solutions completely offline!'}</p>
          </div>
          <div class="ds-chip-lbl">${hi ? 'तुरंत आज़माएँ:' : 'Try instantly:'}</div>
          <div class="ds-chips">
            ${QUICK_CHIPS.map((c) => `<button type="button" class="ds-chip" data-ds-chip="${esc(c.q)}">${esc(c.label)}</button>`).join('')}
          </div>
          ${savedList.length ? `
            <div class="ds-hist-head">
              <span>🕒 ${hi ? 'पिछले पूछे गए डाउट्स' : 'Recent Doubts'}</span>
              <button type="button" class="text-link-btn" id="dsClearHistBtn">${confirmClear ? (hi ? 'पक्का हटाएँ?' : 'Confirm?') : (hi ? 'साफ करें' : 'Clear')}</button>
            </div>
            <div class="ds-hist-list">
              ${savedList.map((d) => `<button type="button" class="ds-hist-item" data-ds-chip="${esc(d.q)}">
                <span>💬 ${esc(d.q)}</span>
                <span class="ds-hist-tag">${esc(d.tag || (hi ? 'हल' : 'Solved'))}</span>
              </button>`).join('')}
            </div>` : ''}
        `;

      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="dsCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">💬 ${hi ? 'लाइव डाउट सॉल्वर' : 'Live Doubt Solver'}</div>
            <div class="quiz-prog-text">${hi ? 'तुरंत हल • 100% ऑफ़लाइन व सुरक्षित' : 'Instant Tutor • 100% Offline & Private'}</div>
          </div>
          <button class="icon-btn" id="dsResetChatBtn" title="${hi ? 'नई चैट' : 'New Chat'}" aria-label="New Chat">↺</button>
        </div>
        <div class="quiz-scroll ds-scroll" id="dsScroll">
          <div class="quiz-inner ds-thread">${msgsHtml}</div>
        </div>
        <div class="quiz-footer ds-footer">
          <div class="ds-input-row">
            <input type="text" id="dsInput" class="ds-input" maxlength="260" placeholder="${hi ? 'डाउट लिखें (जैसे: x^2-5x+6=0, Ohm, संधि)...' : 'Ask doubt (e.g. x^2-5x+6=0, I=2 R=5, Thales)...'}" />
            <button type="button" class="btn btn-primary btn-sm ds-send-btn" id="dsSendBtn">➤</button>
          </div>
        </div>
      `;

      document.getElementById('dsCloseBtn').onclick = close;
      document.getElementById('dsResetChatBtn').onclick = () => { sessionMsgs.length = 0; confirmClear = false; render(); };
      const clr = document.getElementById('dsClearHistBtn');
      if (clr) clr.onclick = () => {
        if (!confirmClear) { confirmClear = true; render(); return; }
        state.doubts = [];
        confirmClear = false;
        saveState();
        showToast(hi ? 'डाउट इतिहास साफ हो गया' : 'Doubt history cleared');
        render();
      };

      const ask = (text) => {
        const q = String(text || '').trim();
        if (!q) return;
        const res = solveDoubt(q, state);
        if (!res) return;
        sessionMsgs.push(res);
        // Save lightweight history entry (max 20)
        const tag = res.solver ? 'Math/Phy' : (res.matches.length ? `${res.matches.length} Match` : 'Tip');
        state.doubts = [{ q: res.query, tag, ts: res.ts }]
          .concat(ensureDoubts(state).filter((x) => x.q.toLowerCase() !== res.query.toLowerCase()))
          .slice(0, 20);
        saveState();
        playTone('click');
        render();
        const sc = document.getElementById('dsScroll');
        if (sc) sc.scrollTop = sc.scrollHeight;
      };

      const inp = document.getElementById('dsInput');
      const send = document.getElementById('dsSendBtn');
      if (send) send.onclick = () => ask(inp ? inp.value : '');
      if (inp) inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); ask(inp.value); }
      });
      ov.querySelectorAll('[data-ds-chip]').forEach((b) => {
        b.onclick = () => ask(b.dataset.dsChip);
      });
    };

    ov.classList.add('open');
    render();
    if (prefillQuery) {
      const inp = document.getElementById('dsInput');
      if (inp) inp.value = String(prefillQuery).slice(0, 260);
      const res = solveDoubt(prefillQuery, state);
      if (res) {
        sessionMsgs.push(res);
        render();
        const sc = document.getElementById('dsScroll');
        if (sc) sc.scrollTop = sc.scrollHeight;
      }
    }
  }

  root.VIDYA_DOUBT_SOLVER = {
    evalSafeExpr,
    solveDoubt,
    openDoubtSolver
  };
})(typeof window !== 'undefined' ? window : globalThis);
