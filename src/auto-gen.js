/* VidyaStreak Auto-Add Question Generator & Smart Anti-Repeat / Spaced-Repetition Engine
 * - Generates infinite fresh, unique bilingual MCQs across ALL 8 subjects (Math, Physics, Chemistry, Biology, GK/SST, Hindi, English, Sanskrit)
 * - Deduplicates question pools automatically so questions don't repeat back-to-back
 * - Tags wrongly answered questions and interleaves them occasionally (spaced repetition) until mastered (2 consecutive correct answers)
 */
(function (root) {
  'use strict';

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normText(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, '');
  }

  function makeMcq(opts) {
    // opts: { id, subject, examClass, band, ch, diff, qEn, qHi, correctEn, correctHi, wrongEn, wrongHi, expEn, expHi }
    const corrEn = String(opts.correctEn);
    const corrHi = String(opts.correctHi != null ? opts.correctHi : corrEn);
    const seen = new Set([corrEn]);
    const items = [{ en: corrEn, hi: corrHi, ok: true }];
    const wEnList = opts.wrongEn || [];
    const wHiList = opts.wrongHi || wEnList;
    for (let i = 0; i < wEnList.length && items.length < 4; i++) {
      const we = String(wEnList[i]);
      if (seen.has(we)) continue;
      seen.add(we);
      items.push({ en: we, hi: String(wHiList[i] != null ? wHiList[i] : we), ok: false });
    }
    if (items.length < 4) return null;
    const mixed = shuffle(items);
    const ans = mixed.findIndex((x) => x.ok);
    const cid = opts.id || `auto_${opts.subject}_${opts.examClass}_${Date.now().toString(36)}_${randInt(100, 999)}`;
    return {
      id: cid,
      subject: opts.subject,
      band: opts.band || (opts.examClass === 12 ? '11-12' : '9-10'),
      board: 'bseb',
      examClass: opts.examClass || 10,
      autoGen: true,
      guess2027: false,
      ch: `Auto • ${opts.ch}`,
      diff: opts.diff || 'med',
      q: { en: opts.qEn, hi: opts.qHi || opts.qEn },
      opts: { en: mixed.map((x) => x.en), hi: mixed.map((x) => x.hi) },
      ans,
      exp: { en: opts.expEn, hi: opts.expHi || opts.expEn }
    };
  }

  // Numerical distractors around a numeric value
  function numWrongs(val, unit, decimals) {
    const d = decimals || 0;
    const fmt = (n) => (d > 0 ? Number(n).toFixed(d) : String(Math.round(n))) + (unit ? ` ${unit}` : '');
    const deltas = shuffle([-3, -2, -1, 1, 2, 3, 4, 5, -4, 10, -5]);
    const out = [];
    const base = fmt(val);
    const used = new Set([base]);
    for (const del of deltas) {
      const cand = val + (d > 0 ? del * Math.pow(10, -d) * 5 : del);
      if (cand <= 0 && val > 0) continue;
      const f = fmt(cand);
      if (!used.has(f)) {
        used.add(f);
        out.push(f);
      }
      if (out.length === 3) break;
    }
    while (out.length < 3) {
      const f = fmt(val + out.length + 2);
      if (!used.has(f)) { used.add(f); out.push(f); }
    }
    return out;
  }

  // =========================================================================
  // 1) MATH AUTO-GENERATOR (BSEB 10th & 12th)
  // =========================================================================
  function genMath(cls) {
    if (cls === 12) {
      const kind = randInt(1, 5);
      if (kind === 1) {
        // Derivative of a*x^n
        const a = randInt(2, 9);
        const n = randInt(2, 6);
        const c = a * n;
        const p = n - 1;
        const corr = p === 1 ? `${c}x` : `${c}x^${p}`;
        return makeMcq({
          id: `auto_m12_d_${a}_${n}`,
          subject: 'math', examClass: 12, ch: 'Differentiation', diff: 'easy',
          qEn: `What is d/dx (${a}x^${n})?`,
          qHi: `d/dx (${a}x^${n}) का मान क्या होगा?`,
          correctEn: corr,
          wrongEn: [`${a}x^${p}`, `${c}x^${n}`, `${a + n}x^${p}`],
          expEn: `Using d/dx(axⁿ) = a·n·xⁿ⁻¹: ${a}×${n}x^${n - 1} = ${corr}.`,
          expHi: `सूत्र d/dx(axⁿ) = a·n·xⁿ⁻¹ से: ${a}×${n}x^${n - 1} = ${corr}।`
        });
      }
      if (kind === 2) {
        // 2x2 Determinant
        const a = randInt(1, 8), b = randInt(1, 6), c = randInt(1, 6), d = randInt(1, 8);
        const det = a * d - b * c;
        return makeMcq({
          id: `auto_m12_det_${a}_${b}_${c}_${d}`,
          subject: 'math', examClass: 12, ch: 'Determinants', diff: 'easy',
          qEn: `Find the determinant |${a}  ${b}; ${c}  ${d}|:`,
          qHi: `सारणिक |${a}  ${b}; ${c}  ${d}| का मान ज्ञात करें:`,
          correctEn: String(det),
          wrongEn: numWrongs(det, '', 0),
          expEn: `|A| = (${a}×${d}) − (${b}×${c}) = ${a * d} − ${b * c} = ${det}.`,
          expHi: `|A| = (${a}×${d}) − (${b}×${c}) = ${a * d} − ${b * c} = ${det}।`
        });
      }
      if (kind === 3) {
        // Definite integral ∫_0^k c*x dx
        const k = randInt(2, 6);
        const c = pick([2, 4, 6]);
        const val = (c / 2) * k * k;
        return makeMcq({
          id: `auto_m12_int_${c}_${k}`,
          subject: 'math', examClass: 12, ch: 'Definite Integral', diff: 'med',
          qEn: `Evaluate ∫₀^${k} ${c}x dx:`,
          qHi: `∫₀^${k} ${c}x dx का मान क्या है?`,
          correctEn: String(val),
          wrongEn: numWrongs(val, '', 0),
          expEn: `∫${c}x dx = ${c / 2}x². From 0 to ${k}: ${c / 2}×${k}² = ${val}.`,
          expHi: `∫${c}x dx = ${c / 2}x²। सीमा 0 से ${k} रखने पर = ${val}।`
        });
      }
      if (kind === 4) {
        // Dot product of 2D/3D vectors
        const x1 = randInt(1, 5), y1 = randInt(1, 5), x2 = randInt(1, 5), y2 = randInt(1, 5);
        const dot = x1 * x2 + y1 * y2;
        return makeMcq({
          id: `auto_m12_vec_${x1}_${y1}_${x2}_${y2}`,
          subject: 'math', examClass: 12, ch: 'Vectors', diff: 'easy',
          qEn: `Find the dot product (${x1}î + ${y1}ĵ) · (${x2}î + ${y2}ĵ):`,
          qHi: `सदिश (${x1}î + ${y1}ĵ) · (${x2}î + ${y2}ĵ) का अदिश गुणनफल है:`,
          correctEn: String(dot),
          wrongEn: numWrongs(dot, '', 0),
          expEn: `a·b = (${x1}×${x2}) + (${y1}×${y2}) = ${x1 * x2} + ${y1 * y2} = ${dot}.`,
          expHi: `a·b = (${x1}×${x2}) + (${y1}×${y2}) = ${dot}।`
        });
      }
      // Order of differential equation
      const ord = pick([1, 2, 3, 4]);
      const deg = pick([1, 2, 3]);
      return makeMcq({
        id: `auto_m12_ode_${ord}_${deg}`,
        subject: 'math', examClass: 12, ch: 'Differential Eq.', diff: 'easy',
        qEn: `What is the order of the differential equation (d^${ord}y/dx^${ord})^${deg} + y = 0?`,
        qHi: `अवकल समीकरण (d^${ord}y/dx^${ord})^${deg} + y = 0 की कोटि (Order) क्या है?`,
        correctEn: String(ord),
        wrongEn: ['1', '2', '3', '4', '5'].filter((x) => x !== String(ord)).slice(0, 3),
        expEn: `Order is the highest derivative order present, which is ${ord}.`,
        expHi: `उच्चतम अवकलज की कोटि ${ord} है, इसलिए समीकरण की कोटि = ${ord}।`
      });
    }

    // Class 10 Math
    const kind = randInt(1, 5);
    if (kind === 1) {
      // AP nth term
      const a = randInt(1, 12), d = randInt(2, 7), n = randInt(6, 15);
      const ans = a + (n - 1) * d;
      return makeMcq({
        id: `auto_m10_ap_${a}_${d}_${n}`,
        subject: 'math', examClass: 10, ch: 'AP', diff: 'easy',
        qEn: `What is the ${n}th term of the AP: ${a}, ${a + d}, ${a + 2 * d}, ...?`,
        qHi: `समांतर श्रेढ़ी ${a}, ${a + d}, ${a + 2 * d}, ... का ${n}वाँ पद क्या है?`,
        correctEn: String(ans),
        wrongEn: numWrongs(ans, '', 0),
        expEn: `aₙ = a + (n−1)d = ${a} + ${n - 1}×${d} = ${ans}.`,
        expHi: `aₙ = a + (n−1)d = ${a} + ${n - 1}×${d} = ${ans}।`
      });
    }
    if (kind === 2) {
      // Quadratic Discriminant
      const a = randInt(1, 4), b = randInt(3, 9), c = randInt(1, 6);
      const disc = b * b - 4 * a * c;
      return makeMcq({
        id: `auto_m10_qd_${a}_${b}_${c}`,
        subject: 'math', examClass: 10, ch: 'Quadratic Eq.', diff: 'easy',
        qEn: `Find the discriminant (D) of ${a}x² + ${b}x + ${c} = 0:`,
        qHi: `द्विघात समीकरण ${a}x² + ${b}x + ${c} = 0 का विवेचक (D) ज्ञात करें:`,
        correctEn: String(disc),
        wrongEn: [String(disc + 4), String(disc - 8), String(b * b + 4 * a * c)],
        expEn: `D = b² − 4ac = ${b}² − 4(${a})(${c}) = ${b * b} − ${4 * a * c} = ${disc}.`,
        expHi: `D = b² − 4ac = ${b * b} − ${4 * a * c} = ${disc}।`
      });
    }
    if (kind === 3) {
      // Midpoint
      const x1 = randInt(1, 6) * 2, y1 = randInt(1, 6) * 2;
      const x2 = randInt(1, 6) * 2, y2 = randInt(1, 6) * 2;
      if (x1 === x2 && y1 === y2) return genMath(cls);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      return makeMcq({
        id: `auto_m10_mid_${x1}_${y1}_${x2}_${y2}`,
        subject: 'math', examClass: 10, ch: 'Coordinate Geo.', diff: 'easy',
        qEn: `Midpoint of the segment joining (${x1}, ${y1}) and (${x2}, ${y2}) is:`,
        qHi: `बिंदु (${x1}, ${y1}) और (${x2}, ${y2}) का मध्य-बिंदु है:`,
        correctEn: `(${mx}, ${my})`,
        wrongEn: [`(${mx + 1}, ${my})`, `(${mx}, ${my + 2})`, `(${x1 + x2}, ${y1 + y2})`],
        expEn: `Midpoint = ((${x1}+${x2})/2, (${y1}+${y2})/2) = (${mx}, ${my}).`,
        expHi: `मध्य-बिंदु = ((${x1}+${x2})/2, (${y1}+${y2})/2) = (${mx}, ${my})।`
      });
    }
    if (kind === 4) {
      // Distance from origin using Pythagorean triples
      const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]];
      const [px, py, dist] = pick(triples);
      const sx = Math.random() < 0.5 ? -px : px;
      const sy = Math.random() < 0.5 ? -py : py;
      return makeMcq({
        id: `auto_m10_dst_${sx}_${sy}`,
        subject: 'math', examClass: 10, ch: 'Coordinate Geo.', diff: 'easy',
        qEn: `Distance of point (${sx}, ${sy}) from the origin (0, 0) is:`,
        qHi: `बिंदु (${sx}, ${sy}) की मूल बिंदु (0, 0) से दूरी कितनी है?`,
        correctEn: `${dist}`,
        wrongEn: numWrongs(dist, '', 0),
        expEn: `Distance = √(${sx}² + ${sy}²) = √(${px * px + py * py}) = ${dist}.`,
        expHi: `दूरी = √(${sx}² + ${sy}²) = √(${px * px + py * py}) = ${dist} इकाई।`
      });
    }
    // HCF * LCM = a * b
    const a = randInt(4, 15), b = randInt(6, 18);
    const prod = a * b;
    return makeMcq({
      id: `auto_m10_hl_${a}_${b}`,
      subject: 'math', examClass: 10, ch: 'Real Numbers', diff: 'easy',
      qEn: `If the HCF and LCM of two numbers are ${a} and ${b}, what is their product?`,
      qHi: `यदि दो संख्याओं का म.स. (HCF) = ${a} और ल.स. (LCM) = ${b} है, तो उनका गुणनफल होगा:`,
      correctEn: String(prod),
      wrongEn: [String(a + b), String(prod + a), String(Math.max(2, prod - b))],
      expEn: `Product of two numbers = HCF × LCM = ${a} × ${b} = ${prod}.`,
      expHi: `दो संख्याओं का गुणनफल = HCF × LCM = ${a} × ${b} = ${prod}।`
    });
  }

  // =========================================================================
  // 2) PHYSICS AUTO-GENERATOR (Numerical problems!)
  // =========================================================================
  function genPhysics(cls) {
    const kind = randInt(1, 5);
    if (kind === 1) {
      // Ohm's law V = I * R
      const i = randInt(2, 8);
      const r = randInt(3, 12);
      const v = i * r;
      return makeMcq({
        id: `auto_p${cls}_ohm_${i}_${r}`,
        subject: 'physics', examClass: cls, ch: 'Electricity', diff: 'easy',
        qEn: `A current of ${i} A flows through a ${r} Ω resistor. What is the voltage (V)?`,
        qHi: `${r} Ω प्रतिरोध से ${i} A धारा प्रवाहित होने पर विभवांतर (V) क्या होगा?`,
        correctEn: `${v} V`,
        wrongEn: numWrongs(v, 'V', 0),
        expEn: `By Ohm’s law: V = I × R = ${i} × ${r} = ${v} V.`,
        expHi: `ओम के नियम से: V = I × R = ${i} × ${r} = ${v} V।`
      });
    }
    if (kind === 2) {
      // Series resistance
      const r1 = randInt(2, 15), r2 = randInt(2, 15), r3 = randInt(1, 10);
      const rs = r1 + r2 + r3;
      return makeMcq({
        id: `auto_p${cls}_ser_${r1}_${r2}_${r3}`,
        subject: 'physics', examClass: cls, ch: 'Electricity', diff: 'easy',
        qEn: `Three resistors ${r1} Ω, ${r2} Ω, and ${r3} Ω are connected in series. Equivalent resistance is:`,
        qHi: `${r1} Ω, ${r2} Ω और ${r3} Ω के तीन प्रतिरोध श्रेणी क्रम में जुड़े हैं। तुल्य प्रतिरोध होगा:`,
        correctEn: `${rs} Ω`,
        wrongEn: numWrongs(rs, 'Ω', 0),
        expEn: `In series: R = R₁ + R₂ + R₃ = ${r1} + ${r2} + ${r3} = ${rs} Ω.`,
        expHi: `श्रेणी क्रम में: R = ${r1} + ${r2} + ${r3} = ${rs} Ω।`
      });
    }
    if (kind === 3) {
      // Lens power P = 100 / f(cm)
      const f = pick([10, 20, 25, 40, 50, 100]);
      const p = 100 / f;
      const pStr = Number.isInteger(p) ? `${p} D` : `${p.toFixed(1)} D`;
      return makeMcq({
        id: `auto_p${cls}_pow_${f}`,
        subject: 'physics', examClass: cls, ch: 'Optics', diff: 'easy',
        qEn: `What is the power of a convex lens of focal length +${f} cm?`,
        qHi: `+${f} सेमी फोकस दूरी वाले उत्तल लेंस की क्षमता (Power) क्या होगी?`,
        correctEn: pStr,
        wrongEn: [`-${pStr}`, `${(p * 2).toFixed(p % 1 ? 1 : 0)} D`, `${(p / 2).toFixed(1)} D`],
        expEn: `P = 100 / f(cm) = 100 / ${f} = +${pStr}.`,
        expHi: `P = 100 / f(cm) = 100 / ${f} = +${pStr}।`
      });
    }
    if (kind === 4) {
      // Electric charge Q = I * t (or Capacitor Q = C * V for class 12)
      if (cls === 12) {
        const c = randInt(2, 10);
        const v = pick([5, 10, 12, 20]);
        const q = c * v;
        return makeMcq({
          id: `auto_p12_cap_${c}_${v}`,
          subject: 'physics', examClass: 12, ch: 'Electrostatics', diff: 'easy',
          qEn: `A capacitor of ${c} μF is charged to ${v} V. Charge stored is:`,
          qHi: `${c} μF के संधारित्र को ${v} V से आवेशित किया जाए, तो संचित आवेश होगा:`,
          correctEn: `${q} μC`,
          wrongEn: numWrongs(q, 'μC', 0),
          expEn: `Q = C × V = ${c} × ${v} = ${q} μC.`,
          expHi: `Q = C × V = ${c} × ${v} = ${q} μC।`
        });
      }
      const i = randInt(2, 6), t = pick([5, 10, 15, 20, 30]);
      const q = i * t;
      return makeMcq({
        id: `auto_p10_chg_${i}_${t}`,
        subject: 'physics', examClass: 10, ch: 'Electricity', diff: 'easy',
        qEn: `A current of ${i} A flows for ${t} s. How much electric charge passes?`,
        qHi: `${i} A धारा ${t} सेकंड तक प्रवाहित होने पर कितना आवेश गुजरेगा?`,
        correctEn: `${q} C`,
        wrongEn: numWrongs(q, 'C', 0),
        expEn: `Q = I × t = ${i} × ${t} = ${q} C.`,
        expHi: `आवेश Q = I × t = ${i} × ${t} = ${q} कूलॉम।`
      });
    }
    // Electric power P = V * I
    const v = pick([10, 12, 20, 50, 100, 220]);
    const i = randInt(2, 5);
    const w = v * i;
    return makeMcq({
      id: `auto_p${cls}_ew_${v}_${i}`,
      subject: 'physics', examClass: cls, ch: 'Electricity', diff: 'easy',
      qEn: `An appliance draws ${i} A at ${v} V. What is its electric power?`,
      qHi: `कोई विद्युत उपकरण ${v} V पर ${i} A धारा लेता है। इसकी शक्ति क्या होगी?`,
      correctEn: `${w} W`,
      wrongEn: [String(v + i) + ' W', String(w * 2) + ' W', String(Math.round(v / i)) + ' W'],
      expEn: `Power P = V × I = ${v} × ${i} = ${w} W.`,
      expHi: `शक्ति P = V × I = ${v} × ${i} = ${w} वाट।`
    });
  }

  // =========================================================================
  // 3) CHEMISTRY AUTO-GENERATOR
  // =========================================================================
  const MOLAR_DATA = [
    ['H₂O', 18, '2(1) + 16'], ['CO₂', 44, '12 + 2(16)'], ['NaOH', 40, '23 + 16 + 1'],
    ['NaCl', 58.5, '23 + 35.5'], ['H₂SO₄', 98, '2(1) + 32 + 4(16)'], ['CaCO₃', 100, '40 + 12 + 3(16)'],
    ['CH₄', 16, '12 + 4(1)'], ['NH₃', 17, '14 + 3(1)'], ['HCl', 36.5, '1 + 35.5'],
    ['O₂', 32, '2(16)'], ['N₂', 28, '2(14)'], ['CaO', 56, '40 + 16']
  ];
  const ELEMENTS_Z = [
    ['Hydrogen', 'हाइड्रोजन', 'H', 1], ['Helium', 'हीलियम', 'He', 2], ['Lithium', 'लिथियम', 'Li', 3],
    ['Carbon', 'कार्बन', 'C', 6], ['Nitrogen', 'नाइट्रोजन', 'N', 7], ['Oxygen', 'ऑक्सीजन', 'O', 8],
    ['Sodium', 'सोडियम', 'Na', 11], ['Magnesium', 'मैग्नीशियम', 'Mg', 12], ['Aluminium', 'एल्यूमीनियम', 'Al', 13],
    ['Silicon', 'सिलिकॉन', 'Si', 14], ['Phosphorus', 'फॉस्फोरस', 'P', 15], ['Sulphur', 'सल्फर', 'S', 16],
    ['Chlorine', 'क्लोरीन', 'Cl', 17], ['Potassium', 'पोटैशियम', 'K', 19], ['Calcium', 'कैल्शियम', 'Ca', 20],
    ['Iron', 'लोहा', 'Fe', 26], ['Copper', 'ताँबा', 'Cu', 29], ['Zinc', 'जस्ता', 'Zn', 30]
  ];

  function genChemistry(cls) {
    const kind = randInt(1, 3);
    if (kind === 1) {
      const [form, mass, calc] = pick(MOLAR_DATA);
      const dec = Number.isInteger(mass) ? 0 : 1;
      return makeMcq({
        id: `auto_c${cls}_mol_${form.replace(/[^a-zA-Z0-9]/g, '')}`,
        subject: 'chemistry', examClass: cls, ch: 'Mole Concept', diff: 'easy',
        qEn: `What is the molar mass of ${form}?`,
        qHi: `${form} का मोलर द्रव्यमान (Molar Mass) कितना होता है?`,
        correctEn: `${mass} g/mol`,
        wrongEn: numWrongs(mass, 'g/mol', dec),
        expEn: `Molar mass of ${form} = ${calc} = ${mass} g/mol.`,
        expHi: `${form} का मोलर द्रव्यमान = ${calc} = ${mass} g/mol।`
      });
    }
    if (kind === 2) {
      const [en, hi, sym, z] = pick(ELEMENTS_Z);
      return makeMcq({
        id: `auto_c${cls}_z_${sym}`,
        subject: 'chemistry', examClass: cls, ch: 'Periodic Table', diff: 'easy',
        qEn: `What is the atomic number (Z) of ${en} (${sym})?`,
        qHi: `${hi} (${sym}) की परमाणु संख्या (Z) क्या होती है?`,
        correctEn: String(z),
        wrongEn: numWrongs(z, '', 0),
        expEn: `The atomic number of ${en} (${sym}) is ${z}.`,
        expHi: `${hi} (${sym}) का परमाणु क्रमांक ${z} है।`
      });
    }
    // Alkane/Alkene/Alkyne formula
    const n = randInt(1, 7);
    const ser = pick(['alkane', 'alkene', 'alkyne']);
    if (ser === 'alkene' && n === 1) return genChemistry(cls);
    if (ser === 'alkyne' && n === 1) return genChemistry(cls);
    const h = ser === 'alkane' ? 2 * n + 2 : ser === 'alkene' ? 2 * n : 2 * n - 2;
    const lblEn = ser === 'alkane' ? 'alkane' : ser === 'alkene' ? 'alkene' : 'alkyne';
    const lblHi = ser === 'alkane' ? 'ऐल्केन' : ser === 'alkene' ? 'ऐल्कीन' : 'ऐल्काइन';
    const corr = `C${n}H${h}`;
    return makeMcq({
      id: `auto_c${cls}_hc_${ser}_${n}`,
      subject: 'chemistry', examClass: cls, ch: 'Carbon Compounds', diff: 'easy',
      qEn: `What is the molecular formula of the ${lblEn} with n = ${n} carbon atoms?`,
      qHi: `n = ${n} कार्बन परमाणु वाले ${lblHi} का अणुसूत्र क्या होगा?`,
      correctEn: corr,
      wrongEn: [`C${n}H${h + 2}`, `C${n}H${Math.max(2, h - 2)}`, `C${n + 1}H${h}`],
      expEn: `General formula: Alkane CₙH₂ₙ₊₂, Alkene CₙH₂ₙ, Alkyne CₙH₂ₙ₋₂ → ${corr}.`,
      expHi: `सामान्य सूत्र से n = ${n} के लिए सही सूत्र ${corr} होगा।`
    });
  }

  // =========================================================================
  // 4) BIOLOGY AUTO-GENERATOR (Structured verified pairs)
  // =========================================================================
  const BIO_PAIRS = [
    ['Vitamin A', 'विटामिन A', 'Night blindness', 'रतौंधी', 'Deficiency of Vitamin A affects vision in dim light.'],
    ['Vitamin B₁', 'विटामिन B₁', 'Beriberi', 'बेरी-बेरी', 'Thiamine (B₁) deficiency causes Beriberi.'],
    ['Vitamin C', 'विटामिन C', 'Scurvy', 'स्कर्वी', 'Ascorbic acid (Vitamin C) deficiency causes bleeding gums (Scurvy).'],
    ['Vitamin D', 'विटामिन D', 'Rickets', 'रिकेट्स', 'Vitamin D deficiency weakens bones in children (Rickets).'],
    ['Iron', 'आयरन (लोहा)', 'Anaemia', 'एनीमिया (रक्ताल्पता)', 'Iron is needed to make haemoglobin in RBCs.'],
    ['Insulin', 'इंसुलिन', 'Diabetes', 'मधुमेह (डायबिटीज़)', 'Insulin regulates blood glucose levels.']
  ];
  const BIO_ORGANS = [
    ['Mitochondria', 'माइटोकॉन्ड्रिया', 'Powerhouse of the cell (ATP)', 'कोशिका का पावरहाउस (ATP)'],
    ['Ribosome', 'राइबोसोम', 'Protein synthesis', 'प्रोटीन संश्लेषण'],
    ['Chloroplast', 'हरितलवक (क्लोरोप्लास्ट)', 'Photosynthesis', 'प्रकाश संश्लेषण'],
    ['Lysosome', 'लाइसोसोम', 'Suicidal bag of the cell', 'कोशिका की आत्महत्या की थैली'],
    ['Nephron', 'नेफ्रॉन', 'Filtration in kidney', 'वृक्क में रक्त का निस्यंदन']
  ];

  function genBiology(cls) {
    if (Math.random() < 0.55) {
      const [itemEn, itemHi, disEn, disHi, exp] = pick(BIO_PAIRS);
      const others = shuffle(BIO_PAIRS.filter((x) => x[0] !== itemEn)).slice(0, 3);
      return makeMcq({
        id: `auto_b${cls}_def_${itemEn.replace(/[^a-zA-Z0-9]/g, '')}`,
        subject: 'biology', examClass: cls, ch: 'Nutrition & Health', diff: 'easy',
        qEn: `Deficiency of ${itemEn} causes:`,
        qHi: `${itemHi} की कमी से कौन-सा रोग होता है?`,
        correctEn: disEn, correctHi: disHi,
        wrongEn: others.map((x) => x[2]), wrongHi: others.map((x) => x[3]),
        expEn: exp, expHi: `${itemHi} की कमी से ${disHi} रोग होता है।`
      });
    }
    const [oEn, oHi, fEn, fHi] = pick(BIO_ORGANS);
    const others = shuffle(BIO_ORGANS.filter((x) => x[0] !== oEn)).slice(0, 3);
    return makeMcq({
      id: `auto_b${cls}_org_${oEn.replace(/[^a-zA-Z0-9]/g, '')}`,
      subject: 'biology', examClass: cls, ch: 'Cell Biology', diff: 'easy',
      qEn: `What is the main function/identity of ${oEn}?`,
      qHi: `${oHi} का मुख्य कार्य/पहचान क्या है?`,
      correctEn: fEn, correctHi: fHi,
      wrongEn: others.map((x) => x[2]), wrongHi: others.map((x) => x[3]),
      expEn: `${oEn} → ${fEn}.`, expHi: `${oHi} → ${fHi}।`
    });
  }

  // =========================================================================
  // 5) SOCIAL SCIENCE / GK AUTO-GENERATOR
  // =========================================================================
  const CAP_PAIRS = [
    ['Bihar', 'बिहार', 'Patna', 'पटना'], ['Jharkhand', 'झारखंड', 'Ranchi', 'रांची'],
    ['West Bengal', 'पश्चिम बंगाल', 'Kolkata', 'कोलकाता'], ['Uttar Pradesh', 'उत्तर प्रदेश', 'Lucknow', 'लखनऊ'],
    ['Maharashtra', 'महाराष्ट्र', 'Mumbai', 'मुंबई'], ['Gujarat', 'गुजरात', 'Gandhinagar', 'गांधीनगर'],
    ['Rajasthan', 'राजस्थान', 'Jaipur', 'जयपुर'], ['Assam', 'असम', 'Dispur', 'दिसपुर'],
    ['Odisha', 'ओडिशा', 'Bhubaneswar', 'भुवनेश्वर'], ['Tamil Nadu', 'तमिलनाडु', 'Chennai', 'चेन्नई'],
    ['Kerala', 'केरल', 'Thiruvananthapuram', 'तिरुवनंतपुरम'], ['Madhya Pradesh', 'मध्य प्रदेश', 'Bhopal', 'भोपाल']
  ];
  const HIST_YEARS = [
    ['Revolt of 1857', '1857 का प्रथम स्वतंत्रता संग्राम', '1857'],
    ['Partition of Bengal', 'बंगाल विभाजन', '1905'],
    ['Champaran Satyagraha', 'चंपारण सत्याग्रह', '1917'],
    ['Rowlatt Act', 'रॉलेट एक्ट', '1919'],
    ['Poona Pact', 'पूना समझौता', '1932'],
    ['Establishment of UNO', 'संयुक्त राष्ट्र संघ (UNO) की स्थापना', '1945'],
    ['Adoption of Indian Constitution', 'भारतीय संविधान अंगीकृत होना', '1949'],
    ['Right to Information (RTI) Act', 'सूचना का अधिकार (RTI) अधिनियम', '2005']
  ];

  function genGk(cls) {
    if (Math.random() < 0.5) {
      const [sEn, sHi, cEn, cHi] = pick(CAP_PAIRS);
      const others = shuffle(CAP_PAIRS.filter((x) => x[0] !== sEn)).slice(0, 3);
      return makeMcq({
        id: `auto_g${cls}_cap_${sEn.replace(/[^a-zA-Z0-9]/g, '')}`,
        subject: 'gk', examClass: cls, ch: 'Geography • India', diff: 'easy',
        qEn: `What is the capital of ${sEn}?`,
        qHi: `${sHi} की राजधानी क्या है?`,
        correctEn: cEn, correctHi: cHi,
        wrongEn: others.map((x) => x[2]), wrongHi: others.map((x) => x[3]),
        expEn: `The capital of ${sEn} is ${cEn}.`,
        expHi: `${sHi} की राजधानी ${cHi} है।`
      });
    }
    const [eEn, eHi, yr] = pick(HIST_YEARS);
    const others = shuffle(HIST_YEARS.filter((x) => x[2] !== yr)).slice(0, 3).map((x) => x[2]);
    return makeMcq({
      id: `auto_g${cls}_yr_${yr}`,
      subject: 'gk', examClass: cls, ch: 'History • Dates', diff: 'easy',
      qEn: `In which year did "${eEn}" take place?`,
      qHi: `"${eHi}" किस वर्ष हुआ था?`,
      correctEn: yr, wrongEn: others,
      expEn: `${eEn} took place in ${yr}.`,
      expHi: `${eHi} वर्ष ${yr} में हुआ था।`
    });
  }

  // =========================================================================
  // 6) HINDI GRAMMAR AUTO-GENERATOR
  // =========================================================================
  const HI_VILOM = [
    ['आलोक', 'अंधकार'], ['अनुराग', 'विराग'], ['उत्कर्ष', 'अपकर्ष'], ['आयात', 'निर्यात'],
    ['जय', 'पराजय'], ['धर्म', 'अधर्म'], ['सत्य', 'असत्य'], ['स्वाधीन', 'पराधीन'],
    ['सजीव', 'निर्जीव'], ['कृतज्ञ', 'कृतघ्न'], ['वरदान', 'अभिशाप'], ['नूतन', 'पुरातन']
  ];
  const HI_UPSARG = [
    ['अतिरिक्त', 'अति'], ['सुगम', 'सु'], ['निडर', 'नि'], ['अपमान', 'अप'],
    ['संपूर्ण', 'सम्'], ['पराजय', 'परा'], ['अनपढ़', 'अन'], ['प्रबल', 'प्र']
  ];

  function genHindi(cls) {
    if (Math.random() < 0.6) {
      const [w, opp] = pick(HI_VILOM);
      const others = shuffle(HI_VILOM.filter((x) => x[1] !== opp)).slice(0, 3).map((x) => x[1]);
      return makeMcq({
        id: `auto_h${cls}_v_${HI_VILOM.findIndex((x) => x[0] === w)}`,
        subject: 'hindi', examClass: cls, ch: 'व्याकरण • विलोम', diff: 'easy',
        qEn: `What is the antonym (विलोम) of "${w}"?`,
        qHi: `"${w}" शब्द का सही विलोम शब्द क्या है?`,
        correctEn: opp, wrongEn: others,
        expEn: `The opposite (विलोम) of "${w}" is "${opp}".`,
        expHi: `"${w}" का विलोम "${opp}" होता है।`
      });
    }
    const [w, up] = pick(HI_UPSARG);
    const others = shuffle(HI_UPSARG.filter((x) => x[1] !== up)).slice(0, 3).map((x) => x[1]);
    return makeMcq({
      id: `auto_h${cls}_u_${HI_UPSARG.findIndex((x) => x[0] === w)}`,
      subject: 'hindi', examClass: cls, ch: 'व्याकरण • उपसर्ग', diff: 'easy',
      qEn: `Identify the prefix (उपसर्ग) in the word "${w}":`,
      qHi: `"${w}" शब्द में कौन-सा उपसर्ग है?`,
      correctEn: up, wrongEn: others,
      expEn: `"${w}" begins with the prefix (उपसर्ग) "${up}".`,
      expHi: `"${w}" शब्द में "${up}" उपसर्ग जुड़ा है।`
    });
  }

  // =========================================================================
  // 7) ENGLISH GRAMMAR AUTO-GENERATOR
  // =========================================================================
  const EN_SYN = [
    ['Rapid', 'Fast', ['Slow', 'Weak', 'Dull']],
    ['Ancient', 'Old', ['Modern', 'New', 'Fresh']],
    ['Enormous', 'Huge', ['Tiny', 'Small', 'Short']],
    ['Polite', 'Courteous', ['Rude', 'Harsh', 'Cruel']],
    ['Victory', 'Triumph', ['Defeat', 'Loss', 'Failure']],
    ['Abundant', 'Plentiful', ['Scarce', 'Rare', 'Empty']],
    ['Begin', 'Start', ['Stop', 'End', 'Close']],
    ['Fragile', 'Delicate', ['Strong', 'Sturdy', 'Hard']]
  ];
  const EN_ANT = [
    ['Optimistic', 'Pessimistic', ['Hopeful', 'Cheerful', 'Bright']],
    ['Accept', 'Reject', ['Receive', 'Take', 'Agree']],
    ['Expand', 'Contract', ['Grow', 'Increase', 'Widen']],
    ['Transparent', 'Opaque', ['Clear', 'Glassy', 'Bright']],
    ['Generous', 'Selfish', ['Kind', 'Noble', 'Helpful']],
    ['Temporary', 'Permanent', ['Brief', 'Short', 'Momentary']]
  ];

  function genEnglish(cls) {
    if (Math.random() < 0.5) {
      const [word, syn, wrongs] = pick(EN_SYN);
      return makeMcq({
        id: `auto_e${cls}_syn_${word.toLowerCase()}`,
        subject: 'english', examClass: cls, ch: 'Grammar • Synonym', diff: 'easy',
        qEn: `Choose the best synonym of "${word}":`,
        qHi: `"${word}" का सही समानार्थी (Synonym) चुनें:`,
        correctEn: syn, wrongEn: wrongs,
        expEn: `"${syn}" has the closest meaning to "${word}".`,
        expHi: `"${word}" का समानार्थी शब्द "${syn}" होता है।`
      });
    }
    const [word, ant, wrongs] = pick(EN_ANT);
    return makeMcq({
      id: `auto_e${cls}_ant_${word.toLowerCase()}`,
      subject: 'english', examClass: cls, ch: 'Grammar • Antonym', diff: 'easy',
      qEn: `Choose the antonym (opposite) of "${word}":`,
      qHi: `"${word}" का सही विलोम शब्द (Antonym) चुनें:`,
      correctEn: ant, wrongEn: wrongs,
      expEn: `"${ant}" is the opposite of "${word}".`,
      expHi: `"${word}" का विलोम शब्द "${ant}" होता है।`
    });
  }

  // =========================================================================
  // 8) SANSKRIT GRAMMAR AUTO-GENERATOR (Class 10)
  // =========================================================================
  const SK_POOL = [
    ['गच्छति', 'लट् लकार (वर्तमान)', ['लृट् लकार (भविष्यत्)', 'लङ् लकार (भूत)', 'लोट् लकार (आज्ञा)'], 'गम् धातु, लट् लकार, प्रथम पुरुष, एकवचन।'],
    ['पठिष्यति', 'लृट् लकार (भविष्यत्)', ['लट् लकार (वर्तमान)', 'लङ् लकार (भूत)', 'विधिलिङ् लकार'], 'पठ् धातु, लृट् लकार (भविष्यत् काल)।'],
    ['अपठत्', 'लङ् लकार (भूत)', ['लट् लकार (वर्तमान)', 'लृट् लकार (भविष्यत्)', 'लोट् लकार'], 'अपठत् लङ् लकार (भूतकाल) का रूप है।'],
    ['पठतु', 'लोट् लकार (आज्ञा)', ['लट् लकार', 'लङ् लकार', 'लृट् लकार'], 'आज्ञार्थ में लोट् लकार "पठतु" प्रयुक्त होता है।'],
    ['हसित्वा', 'क्त्वा प्रत्यय', ['तुमुन् प्रत्यय', 'ल्यप् प्रत्यय', 'क्त प्रत्यय'], 'हस् + क्त्वा = हसित्वा (हँसकर)।'],
    ['पठितुम्', 'तुमुन् प्रत्यय', ['क्त्वा प्रत्यय', 'ल्यप् प्रत्यय', 'शतृ प्रत्यय'], 'पठ् + तुमुन् = पठितुम् (पढ़ने के लिए)।']
  ];

  function genSanskrit() {
    const [w, corr, wrongs, exp] = pick(SK_POOL);
    return makeMcq({
      id: `auto_sk10_${SK_POOL.findIndex((x) => x[0] === w)}`,
      subject: 'sanskrit', examClass: 10, ch: 'पीयूषम् • व्याकरण', diff: 'easy',
      qEn: `Identify the grammar form/suffix of "${w}":`,
      qHi: `"${w}" शब्द में प्रयुक्त लकार/प्रत्यय पहचानें:`,
      correctEn: corr, wrongEn: wrongs,
      expEn: exp, expHi: exp
    });
  }

  function generateFor(subject, examClass, usedNorms) {
    const cls = Number(examClass) === 12 ? 12 : 10;
    const sub = subject === 'sanskrit' ? 'sanskrit' : (['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english'].includes(subject) ? subject : 'math');
    for (let attempt = 0; attempt < 18; attempt++) {
      let q = null;
      if (sub === 'math') q = genMath(cls);
      else if (sub === 'physics') q = genPhysics(cls);
      else if (sub === 'chemistry') q = genChemistry(cls);
      else if (sub === 'biology') q = genBiology(cls);
      else if (sub === 'gk') q = genGk(cls);
      else if (sub === 'hindi') q = genHindi(cls);
      else if (sub === 'english') q = genEnglish(cls);
      else if (sub === 'sanskrit') q = genSanskrit();
      if (!q) continue;
      const nk = normText(q.q.en);
      if (!usedNorms || !usedNorms.has(nk)) {
        if (usedNorms) usedNorms.add(nk);
        return q;
      }
    }
    return null;
  }

  function autoExpandState(state, existingPool, count, clsFilter, subFilter) {
    if (!state) return 0;
    if (!Array.isArray(state.autoQuestions)) state.autoQuestions = [];
    if (!state.autoStats || typeof state.autoStats !== 'object') {
      state.autoStats = { totalAdded: 0, lastRun: null, feedVersion: 0 };
    }
    const usedNorms = new Set();
    (existingPool || []).forEach((q) => { if (q && q.q && q.q.en) usedNorms.add(normText(q.q.en)); });
    state.autoQuestions.forEach((q) => { if (q && q.q && q.q.en) usedNorms.add(normText(q.q.en)); });

    const targetSubs = subFilter && subFilter !== 'all'
      ? [subFilter]
      : (String(clsFilter) === '12'
          ? ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english']
          : ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english', 'sanskrit']);

    const classes = String(clsFilter) === '10' ? [10] : String(clsFilter) === '12' ? [12] : [10, 12];
    const added = [];
    const want = Math.max(1, Math.min(30, Number(count) || 8));

    for (let i = 0; i < want * 3 && added.length < want; i++) {
      const s = targetSubs[i % targetSubs.length];
      const c = s === 'sanskrit' ? 10 : pick(classes);
      const q = generateFor(s, c, usedNorms);
      if (q) added.push(q);
    }

    if (added.length) {
      state.autoQuestions = added.concat(state.autoQuestions);
      // Keep capped at 240 persisted auto questions to protect localStorage quota
      if (state.autoQuestions.length > 240) {
        state.autoQuestions = state.autoQuestions.slice(0, 240);
      }
      state.autoStats.totalAdded = (Number(state.autoStats.totalAdded) || 0) + added.length;
      const _now = new Date();
      state.autoStats.lastRun = `${_now.getFullYear()}-${String(_now.getMonth() + 1).padStart(2, '0')}-${String(_now.getDate()).padStart(2, '0')}`;
    }
    return added.length;
  }

  // =========================================================================
  // SMART ANTI-REPEAT & SPACED-REPETITION ENGINE (VIDYA_SMART_Q)
  // =========================================================================
  function isEphemeralId(id) {
    return typeof id === 'string' && id.startsWith('mgen-');
  }

  function ensureMemory(state) {
    if (!state.qMemory || typeof state.qMemory !== 'object') state.qMemory = {};
    if (!Array.isArray(state.seenIds)) state.seenIds = [];
    if (!Array.isArray(state.recentQIds)) state.recentQIds = [];
    if (!Array.isArray(state.disabledQIds)) state.disabledQIds = [];
    if (typeof state.quizSeq !== 'number' || !Number.isFinite(state.quizSeq)) state.quizSeq = 0;
    if (state.autoAddEnabled === undefined) state.autoAddEnabled = true;
    return state;
  }

  function dedupePool(pool, disabledIds) {
    const seenIds = new Set();
    const seenEn = new Set();
    const disabled = new Set(Array.isArray(disabledIds) ? disabledIds : []);
    const out = [];
    for (let i = 0; i < (pool || []).length; i++) {
      const q = pool[i];
      if (!q || !q.id || !q.q || !q.q.en) continue;
      if (disabled.has(q.id)) continue;
      if (seenIds.has(q.id)) continue;
      const nk = normText(q.q.en);
      if (seenEn.has(nk)) continue;
      seenIds.add(q.id);
      seenEn.add(nk);
      out.push(q);
    }
    return out;
  }

  function pickQuestions(rawPool, count, state, opts) {
    ensureMemory(state);
    const pool = dedupePool(rawPool, state.disabledQIds);
    const want = count === 'all' ? pool.length : Math.min(Number(count) || 10, Math.max(pool.length, Number(count) || 10));
    const qSeq = state.quizSeq || 0;
    const mem = state.qMemory;
    const seenSet = new Set(state.seenIds);
    const recentSet = new Set(state.recentQIds);
    const allowWrong = !opts || opts.includeWrong !== false;

    const dueWrong = [];
    const unseen = [];
    const seenOld = [];

    for (let i = 0; i < pool.length; i++) {
      const q = pool[i];
      const m = mem[q.id];
      const hasSeen = seenSet.has(q.id) || (m && m.seen > 0);
      if (!hasSeen) {
        unseen.push(q);
      } else if (allowWrong && m && m.wrongTag && !recentSet.has(q.id) && (m.dueAtQuiz || 0) <= qSeq && ((m.lastQuiz || 0) + 3) <= qSeq) {
        dueWrong.push({ q, m });
      } else {
        seenOld.push({ q, m: m || { seen: 1, lastQuiz: 0 } });
      }
    }

    dueWrong.sort((a, b) => (b.m.wrong - a.m.wrong) || ((a.m.dueAtQuiz || 0) - (b.m.dueAtQuiz || 0)));
    const reviewCap = (!allowWrong || count === 'all')
      ? 0
      : (want >= 8 ? Math.min(2, dueWrong.length, Math.max(1, Math.floor(want * 0.15))) : Math.min(dueWrong.length, 1));

    const picked = [];
    const pickedIds = new Set();
    const pickedNorms = new Set();

    // 1. Gently mix at most 1-2 due mistake-tagged Qs (never from recent 100!)
    for (let i = 0; i < dueWrong.length && picked.length < reviewCap; i++) {
      const { q, m } = dueWrong[i];
      const nk = normText(q.q.en);
      if (pickedNorms.has(nk)) continue;
      picked.push(Object.assign({}, q, {
        _reviewTag: true,
        _wrongCount: m.wrong || 1,
        _reviewStreak: m.streak || 0
      }));
      pickedIds.add(q.id);
      pickedNorms.add(nk);
    }

    // 2. Fill primarily with UNSEEN questions (never repeating!)
    const unseenShuf = shuffle(unseen);
    for (let i = 0; i < unseenShuf.length && picked.length < want; i++) {
      const q = unseenShuf[i];
      const nk = normText(q.q.en);
      if (pickedIds.has(q.id) || pickedNorms.has(nk)) continue;
      picked.push(q);
      pickedIds.add(q.id);
      pickedNorms.add(nk);
    }

    // 3. Auto-generate fresh questions if unseen pool is exhausted and autoAdd is enabled
    if (picked.length < want && state.autoAddEnabled && (!opts || opts.autoFill !== false)) {
      const usedNorms = new Set(pickedNorms);
      pool.forEach((q) => usedNorms.add(normText(q.q.en)));
      const subFilter = (opts && opts.subFilter) || 'all';
      const clsFilter = (opts && opts.clsFilter) || 10;
      const targetSubs = subFilter !== 'all'
        ? [subFilter]
        : (String(clsFilter) === '12'
            ? ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english']
            : ['math', 'physics', 'chemistry', 'biology', 'gk', 'hindi', 'english', 'sanskrit']);
      let guard = 0;
      while (picked.length < want && guard < (want - picked.length) * 6) {
        guard++;
        const s = targetSubs[guard % targetSubs.length];
        const c = s === 'sanskrit' ? 10 : (String(clsFilter) === '10' ? 10 : String(clsFilter) === '12' ? 12 : (guard % 2 ? 10 : 12));
        const g = generateFor(s, c, usedNorms);
        if (g && !seenSet.has(g.id) && !pickedIds.has(g.id)) {
          picked.push(g);
          pickedIds.add(g.id);
          usedNorms.add(normText(g.q.en));
          if (!Array.isArray(state.autoQuestions)) state.autoQuestions = [];
          if (state.autoQuestions.length < 240) state.autoQuestions.unshift(g);
        }
      }
    }

    // 4. Fallback if all questions in this filter have been solved:
    // Strongly prefer items NOT in recentSet, then oldest lastQuiz & lowest seen count
    if (picked.length < want && seenOld.length) {
      seenOld.sort((a, b) => {
        const aRec = recentSet.has(a.q.id) ? 1 : 0;
        const bRec = recentSet.has(b.q.id) ? 1 : 0;
        if (aRec !== bRec) return aRec - bRec;
        const diffQ = (a.m.lastQuiz || 0) - (b.m.lastQuiz || 0);
        if (diffQ !== 0) return diffQ;
        return (a.m.seen || 0) - (b.m.seen || 0);
      });
      const bucketSize = Math.min(seenOld.length, Math.max(want * 2, 16));
      const bucket = shuffle(seenOld.slice(0, bucketSize));
      const rest = seenOld.slice(bucketSize);
      const ordered = bucket.concat(rest);
      for (let i = 0; i < ordered.length && picked.length < want; i++) {
        const q = ordered[i].q;
        const nk = normText(q.q.en);
        if (pickedIds.has(q.id) || pickedNorms.has(nk)) continue;
        picked.push(q);
        pickedIds.add(q.id);
        pickedNorms.add(nk);
      }
    }

    return shuffle(picked);
  }

  function recordAnswer(state, q, isCorrect) {
    ensureMemory(state);
    if (!q || !q.id) return 'ok';
    const nextSeq = (state.quizSeq || 0) + 1;

    // Always update recentQIds rolling cooldown (last 100 played questions)
    state.recentQIds = state.recentQIds.filter((id) => id !== q.id);
    state.recentQIds.unshift(q.id);
    if (state.recentQIds.length > 100) state.recentQIds.length = 100;

    // Ephemeral procedural math IDs (mgen-*) never repeat on their own; don't bloat qMemory/seenIds when correct
    if (isEphemeralId(q.id) && isCorrect) {
      return 'ok';
    }

    if (!isEphemeralId(q.id) && !state.seenIds.includes(q.id)) {
      state.seenIds.push(q.id);
      if (state.seenIds.length > 25000) state.seenIds.shift();
    }

    const prev = state.qMemory[q.id] || {
      seen: 0, right: 0, wrong: 0, streak: 0, wrongTag: false, dueAtQuiz: 0, lastQuiz: 0, lastTs: 0
    };
    prev.seen = (prev.seen || 0) + 1;
    prev.lastQuiz = nextSeq;
    prev.lastTs = Date.now();

    let status = 'ok';
    if (isCorrect) {
      prev.right = (prev.right || 0) + 1;
      prev.streak = (prev.streak || 0) + 1;
      if (prev.wrongTag) {
        if (prev.streak >= 2) {
          prev.wrongTag = false;
          prev.dueAtQuiz = 0;
          if (Array.isArray(state.wrongPool)) {
            state.wrongPool = state.wrongPool.filter((id) => id !== q.id);
          }
          status = 'cleared';
        } else {
          prev.dueAtQuiz = nextSeq + 5;
          status = 'progress';
        }
      }
    } else {
      prev.wrong = (prev.wrong || 0) + 1;
      prev.streak = 0;
      prev.wrongTag = true;
      // Return gently after 3-4 quizzes, never immediately on the next quiz!
      const gap = prev.wrong >= 2 ? 3 : 4;
      prev.dueAtQuiz = nextSeq + gap;
      if (!Array.isArray(state.wrongPool)) state.wrongPool = [];
      if (!state.wrongPool.includes(q.id)) state.wrongPool.unshift(q.id);
      if (state.wrongPool.length > 80) state.wrongPool.pop();
      status = 'tagged';
    }

    state.qMemory[q.id] = prev;
    return status;
  }

  function resetSeen(state) {
    ensureMemory(state);
    state.seenIds = [];
    state.recentQIds = [];
    Object.keys(state.qMemory).forEach((id) => {
      const m = state.qMemory[id];
      if (m && !m.wrongTag) delete state.qMemory[id];
      else if (m) { m.seen = 0; m.lastQuiz = 0; }
    });
  }

  function getTaggedCount(state) {
    if (!state || !state.qMemory) return 0;
    return Object.values(state.qMemory).filter((m) => m && m.wrongTag).length;
  }

  function getUnseenStats(state, pool) {
    const clean = dedupePool(pool || [], state && state.disabledQIds);
    const mem = (state && state.qMemory) || {};
    const seenSet = new Set((state && Array.isArray(state.seenIds)) ? state.seenIds : []);
    let seen = 0, tagged = 0, due = 0;
    const seq = (state && state.quizSeq) || 0;
    clean.forEach((q) => {
      const m = mem[q.id];
      if (seenSet.has(q.id) || (m && m.seen > 0)) seen++;
      if (m && m.wrongTag) {
        tagged++;
        if ((m.dueAtQuiz || 0) <= seq && ((m.lastQuiz || 0) + 3) <= seq) due++;
      }
    });
    return { total: clean.length, seen, unseen: Math.max(0, clean.length - seen), tagged, due };
  }

  // Deterministic, synchronized option balancer so A/B/C/D are evenly ~25% each
  // Skips questions whose options refer to positions ("All of the above", "Both A and B", "None of these", etc.)
  const POSITIONAL_OPT_RE = /\b(all of|none of|both\s*\(?[ab]|either\s*\(?[ab]|all the above|none of these|all of these|above)\b|उपरोक्त सभी|इनमें से कोई नहीं|इनमें से सभी|दोनों\s*\(?[कखअआab]|कोई नहीं/i;

  function hashIdSeed(id) {
    const s = String(id || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function balanceOptions(q) {
    if (!q || !q.opts || !Array.isArray(q.opts.en) || q.opts.en.length !== 4) return q;
    if (typeof q.ans !== 'number' || q.ans < 0 || q.ans > 3) return q;
    if (q._optsBalanced) return q;
    const oEn = q.opts.en;
    const oHi = Array.isArray(q.opts.hi) && q.opts.hi.length === 4 ? q.opts.hi : oEn;
    if (oEn.some((t) => POSITIONAL_OPT_RE.test(String(t || ''))) || oHi.some((t) => POSITIONAL_OPT_RE.test(String(t || '')))) {
      q._optsBalanced = true;
      return q;
    }
    let seed = hashIdSeed(q.id || q.q?.en);
    const nextRand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const idxs = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      const tmp = idxs[i];
      idxs[i] = idxs[j];
      idxs[j] = tmp;
    }
    q.opts = {
      en: idxs.map((k) => oEn[k]),
      hi: idxs.map((k) => oHi[k])
    };
    q.ans = idxs.indexOf(q.ans);
    q._optsBalanced = true;
    return q;
  }

  function balanceBank(arr) {
    if (!Array.isArray(arr)) return arr;
    for (let i = 0; i < arr.length; i++) balanceOptions(arr[i]);
    return arr;
  }

  // Balance all static question banks deterministically on load (~25% A/B/C/D)
  balanceBank(root.VIDYA_CORE);
  balanceBank(root.VIDYA_SCIENCE);
  balanceBank(root.VIDYA_BSEB_10);
  balanceBank(root.VIDYA_BSEB_12);
  balanceBank(root.VIDYA_BSEB_2027);
  balanceBank(root.VIDYA_BSEB_EXTRA_OBJ);
  balanceBank(root.VIDYA_BSEB_PRED_OBJ);
  balanceBank(root.VIDYA_BSEB_2027_SUPER_OBJ);
  balanceBank(root.VIDYA_BSEB_PYQ_UPDATE);
  if (root.VIDYA_MATH && Array.isArray(root.VIDYA_MATH.MATH_CURATED)) balanceBank(root.VIDYA_MATH.MATH_CURATED);

  root.VIDYA_AUTO_GEN = {
    generateFor,
    autoExpandState,
    normText
  };

  root.VIDYA_SMART_Q = {
    normText,
    dedupePool,
    pickQuestions,
    recordAnswer,
    resetSeen,
    ensureMemory,
    getTaggedCount,
    getUnseenStats,
    balanceOptions,
    balanceBank
  };
})(typeof window !== 'undefined' ? window : globalThis);
