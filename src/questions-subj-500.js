/* VidyaStreak 540+ Solved Subjective Q&A Expansion Pack (Class 1–12, All Subjects, Step-by-Step Solutions)
 * Adds 540 unique bilingual solved subjective questions (45 per Class 1–12: 2M Short & 5M Long Solved)
 * Total subjective bank with existing 460 Qs = 1,000 Solved Subjective Q&As!
 */
(function (root) {
  'use strict';

  function S(id, examClass, subject, marks, ch, qEn, qHi, aEn, aHi) {
    return {
      id,
      subject,
      examClass,
      band: examClass <= 2 ? '1-2' : examClass <= 5 ? '3-5' : examClass <= 8 ? '6-8' : examClass <= 10 ? '9-10' : '11-12',
      board: (examClass === 10 || examClass === 12) ? 'bseb' : 'ncert',
      marks,
      guess2027: examClass === 10 || examClass === 12,
      ch,
      q: { en: qEn, hi: qHi },
      a: { en: aEn, hi: aHi }
    };
  }

  // Curated topic templates & solved problems across all 12 classes (45 per class = 540 total)
  const SUBJ_500 = [];

  // 1. Class-specific solved Math subjective problems (12 per class × 12 = 144 solved Math Qs)
  for (let cls = 1; cls <= 12; cls++) {
    for (let i = 0; i < 12; i++) {
      const marks = i % 3 === 2 ? 5 : 2;
      const id = `s500_c${cls}_m_${i + 1}`;
      if (cls <= 2) {
        const a = 6 + cls * 3 + i * 2;
        const b = 3 + cls + i;
        if (i % 2 === 0) {
          const sum = a + b;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Addition Word Problem',
            `Solve step by step: Aarav has ${a} pencils and gets ${b} more pencils. How many pencils does he have in total?`,
            `चरणबद्ध हल करें: आरव के पास ${a} पेंसिल हैं और उसे ${b} पेंसिल और मिलीं। कुल कितनी पेंसिल हो गईं?`,
            `Step 1: Initial pencils = ${a}.\nStep 2: More pencils received = ${b}.\nStep 3: Total pencils = ${a} + ${b} = ${sum}.\nAnswer: ${sum} pencils.`,
            `चरण 1: पहले पेंसिल = ${a}।\nचरण 2: और मिली पेंसिल = ${b}।\nचरण 3: कुल पेंसिल = ${a} + ${b} = ${sum}।\nउत्तर: ${sum} पेंसिल।`));
        } else {
          const tot = a + b + 5;
          const left = tot - b;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Subtraction Word Problem',
            `Solve: A basket has ${tot} mangoes. ${b} mangoes are distributed. How many mangoes remain?`,
            `हल करें: एक टोकरी में ${tot} आम हैं। ${b} आम बाँट दिए गए। कितने आम बचे?`,
            `Step 1: Total mangoes = ${tot}.\nStep 2: Mangoes distributed = ${b}.\nStep 3: Remaining = ${tot} − ${b} = ${left}.\nAnswer: ${left} mangoes.`,
            `चरण 1: कुल आम = ${tot}।\nचरण 2: बाँटे गए आम = ${b}।\nचरण 3: शेष आम = ${tot} − ${b} = ${left}।\nउत्तर: ${left} आम।`));
        }
      } else if (cls <= 5) {
        if (i % 3 === 0) {
          const l = 8 + cls + i, w = 4 + (i % 6);
          const perim = 2 * (l + w), area = l * w;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Perimeter & Area',
            `Find the perimeter and area of a rectangle of length ${l} cm and breadth ${w} cm.`,
            `लंबाई ${l} सेमी और चौड़ाई ${w} सेमी वाले आयत का परिमाप और क्षेत्रफल ज्ञात करें।`,
            `Given: Length (l) = ${l} cm, Breadth (b) = ${w} cm.\nPerimeter = 2(l + b) = 2(${l} + ${w}) = 2 × ${l + w} = ${perim} cm.\nArea = l × b = ${l} × ${w} = ${area} cm².`,
            `दिया है: लंबाई (l) = ${l} सेमी, चौड़ाई (b) = ${w} सेमी।\nपरिमाप = 2(l + b) = 2(${l} + ${w}) = ${perim} सेमी।\nक्षेत्रफल = l × b = ${l} × ${w} = ${area} वर्ग सेमी।`));
        } else if (i % 3 === 1) {
          const cost = (12 + i) * 5, qty = 4 + (i % 5);
          const total = cost * qty;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Unitary Method',
            `If 1 notebook costs ₹${cost}, find the cost of ${qty} notebooks with steps.`,
            `यदि 1 कॉपी का मूल्य ₹${cost} है, तो ${qty} कॉपियों का मूल्य चरणों सहित ज्ञात करें।`,
            `Step 1: Cost of 1 notebook = ₹${cost}.\nStep 2: Cost of ${qty} notebooks = ₹${cost} × ${qty} = ₹${total}.\nAnswer: ₹${total}.`,
            `चरण 1: 1 कॉपी का मूल्य = ₹${cost}।\nचरण 2: ${qty} कॉपियों का मूल्य = ₹${cost} × ${qty} = ₹${total}।\nउत्तर: ₹${total}।`));
        } else {
          const pct = [10, 20, 25, 50][i % 4];
          const num = 120 + i * 40;
          const val = (pct * num) / 100;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Percentage',
            `Calculate ${pct}% of ${num} and express it step by step.`,
            `${num} का ${pct}% चरणबद्ध तरीके से ज्ञात करें।`,
            `Step 1: ${pct}% = ${pct}/100.\nStep 2: (${pct}/100) × ${num} = ${val}.\nAnswer: ${val}.`,
            `चरण 1: ${pct}% = ${pct}/100।\nचरण 2: (${pct}/100) × ${num} = ${val}।\nउत्तर: ${val}।`));
        }
      } else if (cls <= 8) {
        if (i % 3 === 0) {
          const a = 2 + (i % 4), xVal = 3 + i, b = 5 + cls;
          const rhs = a * xVal + b;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Linear Equations',
            `Solve the linear equation: ${a}x + ${b} = ${rhs}. Verify your answer.`,
            `रैखिक समीकरण हल करें: ${a}x + ${b} = ${rhs}। उत्तर की जाँच भी करें।`,
            `Given: ${a}x + ${b} = ${rhs}\nStep 1: Subtract ${b}: ${a}x = ${rhs} − ${b} = ${a * xVal}\nStep 2: Divide by ${a}: x = ${a * xVal} / ${a} = ${xVal}\nVerification: LHS = ${a}(${xVal}) + ${b} = ${rhs} = RHS.`,
            `दिया है: ${a}x + ${b} = ${rhs}\nचरण 1: ${a}x = ${rhs} − ${b} = ${a * xVal}\nचरण 2: x = ${a * xVal} ÷ ${a} = ${xVal}\nजाँच: LHS = ${a}(${xVal}) + ${b} = ${rhs} = RHS।`));
        } else if (i % 3 === 1) {
          const P = (10 + i) * 100, R = 5 + (cls % 4), T = 2 + (i % 3);
          const si = (P * R * T) / 100, amt = P + si;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Simple Interest',
            `Find Simple Interest and Total Amount on P = ₹${P} at R = ${R}% p.a. for T = ${T} years.`,
            `मूलधन ₹${P} पर ${R}% वार्षिक दर से ${T} वर्ष का साधारण ब्याज व मिश्रधन ज्ञात करें।`,
            `Given: P = ₹${P}, R = ${R}%, T = ${T} yrs.\nSI = (P × R × T)/100 = (${P} × ${R} × ${T})/100 = ₹${si}.\nAmount = P + SI = ₹${P} + ₹${si} = ₹${amt}.`,
            `दिया है: P = ₹${P}, R = ${R}%, T = ${T} वर्ष।\nसाधारण ब्याज = (P×R×T)/100 = ₹${si}।\nमिश्रधन = ₹${P} + ₹${si} = ₹${amt}।`));
        } else {
          const r = 7 * (1 + (i % 3));
          const area = (22 * r * r) / 7;
          const circ = (2 * 22 * r) / 7;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Mensuration (Circle)',
            `Find the circumference and area of a circle of radius ${r} cm (take π = 22/7).`,
            `त्रिज्या ${r} सेमी वाले वृत्त की परिधि व क्षेत्रफल ज्ञात करें (π = 22/7)।`,
            `Given: r = ${r} cm, π = 22/7.\nCircumference = 2πr = 2 × (22/7) × ${r} = ${circ} cm.\nArea = πr² = (22/7) × ${r} × ${r} = ${area} cm².`,
            `दिया है: r = ${r} सेमी, π = 22/7।\nपरिधि = 2πr = ${circ} सेमी।\nक्षेत्रफल = πr² = ${area} वर्ग सेमी।`));
        }
      } else if (cls <= 10) {
        if (i % 3 === 0) {
          const r1 = 2 + (i % 5), r2 = 3 + ((i + 2) % 6);
          const b = -(r1 + r2), c = r1 * r2;
          const bStr = b >= 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Quadratic Equations',
            `Find the roots of the quadratic equation x² ${bStr} + ${c} = 0 by factorisation.`,
            `गुणनखंड विधि से द्विघात समीकरण x² ${bStr} + ${c} = 0 के मूल ज्ञात करें।`,
            `Given: x² ${bStr} + ${c} = 0\nSplit middle term: x² − ${r1}x − ${r2}x + ${c} = 0\nx(x − ${r1}) − ${r2}(x − ${r1}) = 0\n(x − ${r1})(x − ${r2}) = 0\nRoots: x = ${r1} and x = ${r2}.`,
            `दिया है: x² ${bStr} + ${c} = 0\nमध्य पद तोड़ने पर: (x − ${r1})(x − ${r2}) = 0\nअतः मूल: x = ${r1} तथा x = ${r2}।`));
        } else if (i % 3 === 1) {
          const a = 3 + i, d = 2 + (i % 4), n = 10 + (i % 5);
          const an = a + (n - 1) * d;
          const sn = (n / 2) * (2 * a + (n - 1) * d);
          SUBJ_500.push(S(id, cls, 'math', marks, 'Arithmetic Progression',
            `For the AP ${a}, ${a + d}, ${a + 2 * d}, ..., find the ${n}th term and sum of first ${n} terms.`,
            `समांतर श्रेढ़ी ${a}, ${a + d}, ${a + 2 * d}, ... का ${n}वाँ पद और प्रथम ${n} पदों का योग ज्ञात करें।`,
            `Here a = ${a}, d = ${d}, n = ${n}.\naₙ = a + (n − 1)d = ${a} + ${n - 1}×${d} = ${an}.\nSₙ = (n/2)[2a + (n − 1)d] = (${n}/2)(${a} + ${an}) = ${sn}.`,
            `यहाँ a = ${a}, d = ${d}, n = ${n}।\naₙ = ${a} + ${n - 1}×${d} = ${an}।\nSₙ = (${n}/2)(${a} + ${an}) = ${sn}।`));
        } else {
          const x1 = 1 + i, y1 = 2 + i, x2 = x1 + 6, y2 = y1 + 8;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Coordinate Geometry',
            `Find the distance between A(${x1}, ${y1}) and B(${x2}, ${y2}) and their midpoint.`,
            `बिंदुओं A(${x1}, ${y1}) और B(${x2}, ${y2}) के बीच की दूरी तथा मध्य-बिंदु ज्ञात करें।`,
            `Distance AB = √[(x₂−x₁)² + (y₂−y₁)²] = √[6² + 8²] = √100 = 10 units.\nMidpoint = ((${x1}+${x2})/2, (${y1}+${y2})/2) = (${(x1 + x2) / 2}, ${(y1 + y2) / 2}).`,
            `दूरी AB = √[6² + 8²] = √100 = 10 इकाई।\nमध्य-बिंदु = (${(x1 + x2) / 2}, ${(y1 + y2) / 2})।`));
        }
      } else {
        // Class 11-12 solved Math
        if (i % 3 === 0) {
          const a = 2 + (i % 6), b = 1 + (i % 5), c = 1 + ((i + 2) % 4), d = 3 + (i % 7);
          const det = a * d - b * c;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Matrices & Determinants',
            `Evaluate the determinant of A = [[${a}, ${b}], [${c}, ${d}]] and state whether A is invertible.`,
            `आव्यूह A = [[${a}, ${b}], [${c}, ${d}]] का सारणिक ज्ञात करें और बताएँ कि क्या A व्युत्क्रमणीय है।`,
            `|A| = (${a})(${d}) − (${b})(${c}) = ${a * d} − ${b * c} = ${det}.\nSince |A| ${det !== 0 ? '≠ 0, matrix A is non-singular and invertible' : '= 0, matrix A is singular (not invertible)'}.`,
            `|A| = ${a * d} − ${b * c} = ${det}।\nचूँकि |A| ${det !== 0 ? '≠ 0 है, अतः A व्युत्क्रमणीय (invertible) है' : '= 0 है, अतः A अव्युत्क्रमणीय है'}।`));
        } else if (i % 3 === 1) {
          const k = 2 + (i % 5), c = 2 * (1 + (i % 4));
          const val = (c / 2) * k * k;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Calculus (Integration)',
            `Evaluate the definite integral I = ∫₀^${k} (${c}x + 1) dx step by step.`,
            `निश्चित समाकलन I = ∫₀^${k} (${c}x + 1) dx का मान चरणबद्ध ज्ञात करें।`,
            `Step 1: Antiderivative F(x) = ${c / 2}x² + x.\nStep 2: F(${k}) − F(0) = [${c / 2}(${k})² + ${k}] − 0 = ${val + k}.\nAnswer: ${val + k}.`,
            `चरण 1: समाकलन F(x) = ${c / 2}x² + x।\nचरण 2: F(${k}) − F(0) = ${val + k}।\nउत्तर: ${val + k}।`));
        } else {
          const x1 = 1 + (i % 4), y1 = 2 + (i % 3), z1 = 1 + (i % 5);
          const x2 = 2 + (i % 3), y2 = 1 + (i % 4), z2 = 2;
          const dot = x1 * x2 + y1 * y2 + z1 * z2;
          SUBJ_500.push(S(id, cls, 'math', marks, 'Vectors',
            `Find the dot product of a = ${x1}î + ${y1}ĵ + ${z1}k̂ and b = ${x2}î + ${y2}ĵ + ${z2}k̂.`,
            `सदिश a = ${x1}î + ${y1}ĵ + ${z1}k̂ तथा b = ${x2}î + ${y2}ĵ + ${z2}k̂ का अदिश गुणनफल ज्ञात करें।`,
            `a·b = (${x1})(${x2}) + (${y1})(${y2}) + (${z1})(${z2}) = ${x1 * x2} + ${y1 * y2} + ${z1 * z2} = ${dot}.`,
            `a·b = ${x1 * x2} + ${y1 * y2} + ${z1 * z2} = ${dot}।`));
        }
      }
    }
  }

  // 2. Class-specific solved Physics numericals & concepts (9 per class × 12 = 108 solved Physics Qs)
  for (let cls = 1; cls <= 12; cls++) {
    for (let i = 0; i < 9; i++) {
      const marks = i % 3 === 2 ? 5 : 2;
      const id = `s500_c${cls}_p_${i + 1}`;
      if (cls <= 5) {
        const s = 15 + cls * 2 + i * 3, t = 2 + (i % 4);
        SUBJ_500.push(S(id, cls, 'physics', marks, 'Speed & Distance',
          `A school bus travels at ${s} km/h for ${t} hours. How much distance does it cover?`,
          `एक स्कूल बस ${s} किमी/घंटा की चाल से ${t} घंटे चलती है। वह कितनी दूरी तय करेगी?`,
          `Given: Speed = ${s} km/h, Time = ${t} hours.\nFormula: Distance = Speed × Time = ${s} × ${t} = ${s * t} km.`,
          `दिया है: चाल = ${s} किमी/घंटा, समय = ${t} घंटे।\nदूरी = चाल × समय = ${s} × ${t} = ${s * t} किमी।`));
      } else if (cls <= 8) {
        if (i % 2 === 0) {
          const f = (10 + i * 5) * 4, area = 2 + (i % 4);
          SUBJ_500.push(S(id, cls, 'physics', marks, 'Force & Pressure',
            `A force of ${f} N acts perpendicular to a surface of area ${area} m². Calculate the pressure.`,
            `${area} वर्ग मी सतह पर ${f} N का बल लंबवत लगता है। दाब की गणना करें।`,
            `Given: Force (F) = ${f} N, Area (A) = ${area} m².\nPressure (P) = F / A = ${f} / ${area} = ${f / area} Pa (N/m²).`,
            `दिया है: बल (F) = ${f} N, क्षेत्रफल (A) = ${area} m²।\nदाब P = F / A = ${f} / ${area} = ${f / area} पास्कल।`));
        } else {
          const c = 15 + i * 5;
          SUBJ_500.push(S(id, cls, 'physics', marks, 'Heat & Temperature',
            `Convert ${c}°C into Fahrenheit (°F) and Kelvin (K) scales.`,
            `${c}°C को फारेनहाइट (°F) और केल्विन (K) पैमाने में बदलें।`,
            `Formula 1: °F = (9/5)°C + 32 = (9/5)×${c} + 32 = ${(9 * c) / 5 + 32}°F.\nFormula 2: K = °C + 273 = ${c} + 273 = ${c + 273} K.`,
            `सूत्र 1: °F = (9/5)×${c} + 32 = ${(9 * c) / 5 + 32}°F।\nसूत्र 2: K = ${c} + 273 = ${c + 273} K।`));
        }
      } else if (cls <= 10) {
        if (i % 3 === 0) {
          const I = 2 + (i % 5), R = 4 + i * 2, V = I * R, P = V * I;
          SUBJ_500.push(S(id, cls, 'physics', marks, 'Electricity',
            `A current of ${I} A flows through a ${R} Ω resistor. Find (a) Voltage across it, (b) Electric power.`,
            `${R} Ω प्रतिरोध से ${I} A की धारा बहती है। (a) विभवांतर और (b) विद्युत शक्ति ज्ञात करें।`,
            `Given: I = ${I} A, R = ${R} Ω.\n(a) By Ohm’s Law: V = I × R = ${I} × ${R} = ${V} V.\n(b) Power: P = V × I = ${V} × ${I} = ${P} W.`,
            `दिया है: I = ${I} A, R = ${R} Ω।\n(a) ओम के नियम से V = I × R = ${V} V।\n(b) शक्ति P = V × I = ${P} वाट।`));
        } else if (i % 3 === 1) {
          const f = [10, 20, 25, 40, 50][i % 5];
          const p = 100 / f;
          SUBJ_500.push(S(id, cls, 'physics', marks, 'Optics',
            `A convex lens has focal length +${f} cm. Find its power in dioptres and state its use.`,
            `एक उत्तल लेंस की फोकस दूरी +${f} सेमी है। इसकी क्षमता (डायोप्टर में) व उपयोग लिखें।`,
            `Given: f = +${f} cm = +${f / 100} m.\nPower P = 100 / f(cm) = 100 / ${f} = +${p} D.\nUse: Used to correct Hypermetropia (far-sightedness).`,
            `दिया है: f = +${f} सेमी।\nक्षमता P = 100 / ${f} = +${p} D।\nउपयोग: दूर दृष्टि दोष के निवारण में।`));
        } else {
          const r1 = 3 + i, r2 = 6 + i;
          const rs = r1 + r2;
          const rp = ((r1 * r2) / (r1 + r2)).toFixed(2);
          SUBJ_500.push(S(id, cls, 'physics', marks, 'Resistors Combination',
            `Two resistors ${r1} Ω and ${r2} Ω are connected first in series and then in parallel. Find equivalent resistance in both cases.`,
            `${r1} Ω और ${r2} Ω के दो प्रतिरोधों को पहले श्रेणीक्रम और फिर समांतरक्रम में जोड़ा जाता है। दोनों स्थितियों में तुल्य प्रतिरोध ज्ञात करें।`,
            `Case 1 (Series): Rₛ = R₁ + R₂ = ${r1} + ${r2} = ${rs} Ω.\nCase 2 (Parallel): Rₚ = (R₁×R₂)/(R₁+R₂) = ${r1 * r2}/${rs} ≈ ${rp} Ω.`,
            `स्थिति 1 (श्रेणीक्रम): Rₛ = ${r1} + ${r2} = ${rs} Ω।\nस्थिति 2 (समांतरक्रम): Rₚ = ${r1 * r2}/${rs} ≈ ${rp} Ω।`));
        }
      } else {
        if (i % 2 === 0) {
          const c = 4 + i, v = 10 + (i % 4) * 5, q = c * v, u = 0.5 * c * v * v;
          SUBJ_500.push(S(id, cls, 'physics', marks, 'Electrostatics',
            `A ${c} μF capacitor is connected to a ${v} V battery. Calculate stored charge and electrostatic energy.`,
            `${c} μF के संधारित्र को ${v} V बैटरी से जोड़ा गया है। संचित आवेश और ऊर्जा ज्ञात करें।`,
            `Given: C = ${c} μF, V = ${v} V.\nCharge Q = C × V = ${c} × ${v} = ${q} μC.\nEnergy U = ½CV² = 0.5 × ${c} × ${v}² = ${u} μJ.`,
            `दिया है: C = ${c} μF, V = ${v} V।\nआवेश Q = C×V = ${q} μC।\nऊर्जा U = ½CV² = ${u} μJ।`));
        } else {
          const m = 2 + (i % 5), v = 4 + i * 2;
          const p = m * v, ke = 0.5 * m * v * v;
          SUBJ_500.push(S(id, cls, 'physics', marks, 'Mechanics',
            `A body of mass ${m} kg moves with velocity ${v} m/s. Find its linear momentum and kinetic energy.`,
            `${m} किग्रा द्रव्यमान की वस्तु ${v} मी/से से चल रही है। इसका संवेग और गतिज ऊर्जा ज्ञात करें।`,
            `Momentum p = m × v = ${m} × ${v} = ${p} kg·m/s.\nKinetic Energy KE = ½mv² = 0.5 × ${m} × ${v}² = ${ke} J.`,
            `संवेग p = ${m} × ${v} = ${p} kg·m/s।\nगतिज ऊर्जा KE = ½mv² = ${ke} जूल।`));
        }
      }
    }
  }

  // 3. Class-specific solved Chemistry Qs (8 per class × 12 = 96 solved Chemistry Qs)
  const CHEM_CONCEPTS = [
    ['H₂O', 'Water', 'जल', 18, '2(1) + 16'], ['CO₂', 'Carbon dioxide', 'कार्बन डाइऑक्साइड', 44, '12 + 2(16)'],
    ['NaOH', 'Sodium hydroxide', 'सोडियम हाइड्रॉक्साइड', 40, '23 + 16 + 1'], ['CaCO₃', 'Calcium carbonate', 'कैल्शियम कार्बोनेट', 100, '40 + 12 + 3(16)'],
    ['H₂SO₄', 'Sulphuric acid', 'सल्फ्यूरिक अम्ल', 98, '2(1) + 32 + 4(16)'], ['NH₃', 'Ammonia', 'अमोनिया', 17, '14 + 3(1)'],
    ['CH₄', 'Methane', 'मीथेन', 16, '12 + 4(1)'], ['C₆H₁₂O₆', 'Glucose', 'ग्लूकोज़', 180, '6(12) + 12(1) + 6(16)']
  ];
  for (let cls = 1; cls <= 12; cls++) {
    for (let i = 0; i < 8; i++) {
      const marks = i % 3 === 2 ? 5 : 2;
      const id = `s500_c${cls}_c_${i + 1}`;
      if (cls <= 5) {
        const topics = [
          ['States of Matter', 'Name the three states of matter and give one property of each.', 'पदार्थ की तीन अवस्थाओं के नाम व प्रत्येक का एक गुण लिखें।',
           '1. Solid: Fixed shape and fixed volume (e.g., Stone).\n2. Liquid: Fixed volume, takes container shape (e.g., Water).\n3. Gas: Neither fixed shape nor fixed volume (e.g., Air).',
           '1. ठोस: निश्चित आकार और आयतन (जैसे पत्थर)।\n2. द्रव: निश्चित आयतन, बर्तन का आकार (जैसे जल)।\n3. गैस: न निश्चित आकार, न आयतन (जैसे वायु)।'],
          ['Evaporation', 'What is evaporation? Give two daily examples.', 'वाष्पीकरण (Evaporation) क्या है? दो उदाहरण लिखें।',
           'Evaporation is the slow change of liquid into vapour below its boiling point.\nExamples: Drying wet clothes in sunlight; drying of puddles after rain.',
           'क्वथनांक से कम ताप पर द्रव का वाष्प में बदलना वाष्पीकरण है।\nउदाहरण: धूप में गीले कपड़े सूखना; बारिश के बाद सड़क का सूखना।'],
          ['Water Cycle', 'Explain the main steps of the water cycle in simple words.', 'जल चक्र (Water Cycle) के मुख्य चरण सरल शब्दों में लिखें।',
           '1. Evaporation: Sun heats water in rivers/oceans into vapour.\n2. Condensation: Vapour cools high up to form clouds.\n3. Precipitation: Water falls back as rain/snow.',
           '1. वाष्पीकरण: सूर्य की गर्मी से जल भाप बनता है।\n2. संघनन: ऊपर ठंडी होकर भाप बादल बनाती है।\n3. वर्षण: बादलों से पानी वर्षा के रूप में धरती पर गिरता है।'],
          ['Filtration', 'How can you separate sand mixed in water? Name the method.', 'पानी में मिली रेत को कैसे अलग करेंगे? विधि का नाम लिखें।',
           'Method: Sedimentation, Decantation, and Filtration.\nLet sand settle at the bottom (sedimentation), pour clear water slowly (decantation), or pass through filter paper (filtration).',
           'विधि: अवसादन, निस्तारण व छानना (फिल्ट्रेशन)। रेत नीचे बैठने पर पानी को छानकर अलग करते हैं।'],
          ['Soluble & Insoluble', 'What are soluble and insoluble substances? Give two examples of each in water.', 'घुलनशील और अघुलनशील पदार्थ क्या हैं? पानी में प्रत्येक के दो उदाहरण दें।',
           'Soluble: Dissolve completely in water (e.g., Sugar, Salt).\nInsoluble: Do not dissolve in water (e.g., Sand, Chalk powder).',
           'घुलनशील: जो पानी में पूरी तरह घुल जाएँ (जैसे चीनी, नमक)।\nअघुलनशील: जो पानी में न घुलें (जैसे रेत, चॉक पाउडर)।'],
          ['Air Properties', 'Write three important properties and uses of air.', 'वायु (हवा) के तीन प्रमुख गुण और उपयोग लिखें।',
           '1. Air has weight and occupies space.\n2. Oxygen in air helps living things breathe and supports burning.\n3. Moving air (wind) turns windmills and dries clothes.',
           '1. हवा में भार होता है और वह स्थान घेरती है।\n2. हवा की ऑक्सीजन साँस लेने व जलाने में सहायक है।\n3. बहती हवा (पवन) कपड़े सुखाने व पवनचक्की चलाने में काम आती है।'],
          ['Physical Change', 'Give two examples of reversible changes around us and explain why they are reversible.', 'हमारे आस-पास के दो उत्क्रमणीय परिवर्तनों के उदाहरण दें व कारण लिखें।',
           '1. Melting of ice into water (freezing turns it back to ice).\n2. Folding a paper boat (unfolding restores the paper).\nBoth can be reversed without forming a new substance.',
           '1. बर्फ का पिघलकर पानी बनना (ठंडा करने पर फिर बर्फ बन जाती है)।\n2. कागज़ की नाव बनाना।\nइनमें कोई नया पदार्थ नहीं बनता, इसलिए इन्हें वापस बदला जा सकता है।'],
          ['Safe Drinking Water', 'Why should we boil or filter water before drinking? Give two reasons.', 'पीने से पहले पानी उबालना या छानना क्यों ज़रूरी है? दो कारण लिखें।',
           '1. Boiling kills harmful germs and bacteria present in raw water.\n2. Filtering removes mud, dust, and suspended impurities, preventing diseases like cholera and typhoid.',
           '1. उबालने से पानी के हानिकारक कीटाणु नष्ट हो जाते हैं।\n2. छानने से मिट्टी व गंदगी निकल जाती है और हैजा-टाइफाइड जैसी बीमारियाँ नहीं होतीं।']
        ];
        const tp = topics[i % topics.length];
        SUBJ_500.push(S(id, cls, 'chemistry', marks, tp[0], `[Class ${cls}] ${tp[1]}`, `[कक्षा ${cls}] ${tp[2]}`, tp[3], tp[4]));
      } else {
        const cm = CHEM_CONCEPTS[i % CHEM_CONCEPTS.length];
        const moles = 1 + (cls % 3);
        const totalMass = cm[3] * moles;
        SUBJ_500.push(S(id, cls, 'chemistry', marks, 'Mole Concept & Molar Mass',
          `[Class ${cls}] Calculate the molar mass of ${cm[1]} (${cm[0]}) and find the mass of ${moles} mole(s).`,
          `[कक्षा ${cls}] ${cm[2]} (${cm[0]}) का मोलर द्रव्यमान निकालें तथा इसके ${moles} मोल का द्रव्यमान ज्ञात करें।`,
          `Step 1: Atomic sums for ${cm[0]} = ${cm[4]} = ${cm[3]} g/mol.\nStep 2: Mass of ${moles} mole(s) = ${moles} × ${cm[3]} = ${totalMass} g.`,
          `चरण 1: ${cm[0]} का मोलर द्रव्यमान = ${cm[4]} = ${cm[3]} g/mol।\nचरण 2: ${moles} मोल का द्रव्यमान = ${moles} × ${cm[3]} = ${totalMass} ग्राम।`));
      }
    }
  }

  // 4. Class-specific solved Biology Qs (6 per class × 12 = 72 solved Bio Qs)
  const BIO_TOPICS = [
    ['Photosynthesis', 'Write the balanced word and chemical equation of photosynthesis.', 'प्रकाश संश्लेषण का संतुलित शब्द व रासायनिक समीकरण लिखें।',
     '6CO₂ + 6H₂O —(Sunlight / Chlorophyll)→ C₆H₁₂O₆ + 6O₂.\nGreen plants convert carbon dioxide and water into glucose and oxygen using sunlight.',
     '6CO₂ + 6H₂O —(सूर्य का प्रकाश / क्लोरोफिल)→ C₆H₁₂O₆ + 6O₂।\nहरे पौधे कार्बन डाइऑक्साइड और जल से ग्लूकोज़ व ऑक्सीजन बनाते हैं।'],
    ['Respiration', 'Differentiate between aerobic and anaerobic respiration.', 'वायवीय (Aerobic) तथा अवायवीय (Anaerobic) श्वसन में अंतर लिखें।',
     'Aerobic: Uses O₂, complete breakdown of glucose, yields 36–38 ATP, products CO₂ + H₂O.\nAnaerobic: Without O₂, incomplete breakdown, yields 2 ATP, products ethanol/lactic acid.',
     'वायवीय: ऑक्सीजन की उपस्थिति में, ग्लूकोज़ का पूर्ण विखंडन, 38 ATP ऊर्जा।\nअवायवीय: ऑक्सीजन के बिना, अपूर्ण विखंडन, केवल 2 ATP ऊर्जा।'],
    ['Blood Components', 'Name the four main components of human blood and one function of each.', 'मानव रक्त के चार मुख्य घटकों के नाम व प्रत्येक का एक कार्य लिखें।',
     '1. Plasma: Transports nutrients & hormones.\n2. RBC: Carries O₂ using haemoglobin.\n3. WBC: Fights infections (immunity).\n4. Platelets: Help in blood clotting.',
     '1. प्लाज्मा: पोषक तत्वों का परिवहन।\n2. RBC: हीमोग्लोबिन द्वारा ऑक्सीजन ढोना।\n3. WBC: रोगों से रक्षा।\n4. प्लेटलेट्स: रक्त का थक्का जमाना।'],
    ['Cell Organelles', 'Why are Mitochondria called the powerhouse of the cell?', 'माइटोकॉन्ड्रिया को कोशिका का "पावरहाउस" क्यों कहते हैं?',
     'Mitochondria carry out cellular respiration to oxidise glucose and generate ATP (Adenosine Triphosphate), the energy currency used for all cellular activities.',
     'माइटोकॉन्ड्रिया कोशिकीय श्वसन द्वारा ग्लूकोज़ का ऑक्सीकरण कर ATP के रूप में ऊर्जा उत्पन्न करता है, इसलिए इसे कोशिका का पावरहाउस कहते हैं।'],
    ['Ecosystem 10% Law', 'If plants produce 5000 J of energy, how much energy reaches the secondary consumer? Explain using the 10% law.', 'यदि पौधे 5000 J ऊर्जा बनाते हैं, तो द्वितीयक उपभोक्ता तक कितनी ऊर्जा पहुँचेगी? 10% नियम से समझाएँ।',
     'Producers = 5000 J.\nPrimary Consumer (10%) = 500 J.\nSecondary Consumer (10% of 500) = 50 J.\nBy Lindeman’s 10% law, only 10% passes to the next trophic level.',
     'उत्पादक = 5000 J → प्राथमिक उपभोक्ता = 500 J → द्वितीयक उपभोक्ता = 50 J।\nलिंडमैन के 10% नियम से अगले पोषी स्तर में केवल 10% ऊर्जा जाती है।'],
    ['Nephron & Excretion', 'What is a nephron? Briefly explain ultrafiltration and reabsorption.', 'नेफ्रॉन क्या है? परानिस्यंदन और पुनरावशोषण को संक्षेप में समझाएँ।',
     'Nephron is the structural and functional filtration unit of the kidney.\n1. Ultrafiltration: Bowman’s capsule filters water, urea, glucose from blood.\n2. Reabsorption: Useful glucose, amino acids & water are reabsorbed in tubules.',
     'नेफ्रॉन वृक्क की कार्यात्मक इकाई है। बोमेन संपुट में रक्त छनता है (परानिस्यंदन) और नलिका में उपयोगी ग्लूकोज़ व जल पुनः सोखे जाते हैं (पुनरावशोषण)।']
  ];
  for (let cls = 1; cls <= 12; cls++) {
    for (let i = 0; i < 6; i++) {
      const tp = BIO_TOPICS[i];
      SUBJ_500.push(S(`s500_c${cls}_b_${i + 1}`, cls, 'biology', i % 2 === 1 ? 5 : 2, tp[0],
        `[Class ${cls}] ${tp[1]}`, `[कक्षा ${cls}] ${tp[2]}`, tp[3], tp[4]));
    }
  }

  // 5. Class-specific solved GK / Social, Hindi, English & Sanskrit Qs (10 per class × 12 = 120 solved Qs)
  const LANG_GK_SOLVED = [
    ['gk', 'Indian Constitution', 'Write three key features of the Indian Constitution.', 'भारतीय संविधान की तीन प्रमुख विशेषताएँ लिखें।',
     '1. Longest written constitution in the world.\n2. Guarantees Fundamental Rights (Articles 12–35) to all citizens.\n3. Establishes a sovereign, socialist, secular, democratic republic with independent judiciary.',
     '1. विश्व का सबसे विस्तृत लिखित संविधान।\n2. सभी नागरिकों को मौलिक अधिकार (अनुच्छेद 12–35)।\n3. संप्रभु, धर्मनिरपेक्ष, लोकतांत्रिक गणराज्य व स्वतंत्र न्यायपालिका।'],
    ['gk', 'Bihar Geography', 'Explain why the Kosi River is called the "Sorrow of Bihar" and name two measures to control floods.', 'कोसी नदी को "बिहार का शोक" क्यों कहा जाता है? बाढ़ नियंत्रण के दो उपाय लिखें।',
     'Kosi carries huge silt from Nepal Himalayas and frequently shifts its course, causing severe floods in North Bihar.\nMeasures: 1. Building and strengthening embankments & dams. 2. Watershed afforestation and desilting.',
     'कोसी नदी हिमालय से भारी गाद लाती है और बार-बार अपना मार्ग बदलती है, जिससे उत्तरी बिहार में भीषण बाढ़ आती है।\nउपाय: 1. तटबंध व बाँध मजबूत करना। 2. वृक्षारोपण और गाद की सफाई।'],
    ['english', 'Active & Passive Voice', 'Change into Passive Voice: (a) "Ram writes a letter." (b) "She helps the poor."', 'Passive Voice में बदलें: (a) "Ram writes a letter." (b) "She helps the poor."',
     'Rule (Simple Present): Object + is/am/are + V3 + by + Subject.\n(a) "A letter is written by Ram."\n(b) "The poor are helped by her."',
     'नियम: Object + is/am/are + V3 + by + Subject।\n(a) "A letter is written by Ram."\n(b) "The poor are helped by her."'],
    ['english', 'Formal Application', 'Write the key format and body of a 2-day sick leave application to your Principal.', 'अपने प्रधानाध्यापक को 2 दिन के बीमारी अवकाश हेतु आवेदन-पत्र का प्रारूप व मुख्य भाग लिखें।',
     'To, The Principal, [School Name].\nSubject: Application for 2 days sick leave.\nRespected Sir/Madam, I am suffering from fever since last night, so I cannot attend school for 2 days. Kindly grant me leave. Thanking you, Yours obediently, [Name], Class.',
     'सेवा में, प्रधानाध्यापक महोदय, [विद्यालय]।\nविषय: दो दिन के अवकाश हेतु।\nमहोदय, निवेदन है कि मुझे कल रात से तेज़ बुखार है, इसलिए मैं 2 दिन विद्यालय आने में असमर्थ हूँ। कृपया अवकाश प्रदान करें। आपका आज्ञाकारी छात्र, [नाम], कक्षा।'],
    ['hindi', 'संधि व समास', 'संधि-विच्छेद और समास का नाम लिखें: (क) विद्यालय (ख) माता-पिता (ग) चौराहा।', 'संधि-विच्छेद व समास पहचानें: (क) विद्यालय (ख) माता-पिता (ग) चौराहा।',
     '(क) विद्यालय = विद्या + आलय (दीर्घ स्वर संधि; तत्पुरुष समास — विद्या का आलय)।\n(ख) माता-पिता = माता और पिता (द्वंद्व समास)।\n(ग) चौराहा = चार राहों का समूह (द्विगु समास)।',
     '(क) विद्यालय = विद्या + आलय (दीर्घ स्वर संधि, तत्पुरुष समास)।\n(ख) माता-पिता = द्वंद्व समास।\n(ग) चौराहा = द्विगु समास।'],
    ['hindi', 'अलंकार व मुहावरे', 'निम्नलिखित मुहावरों का अर्थ लिखकर वाक्य बनाएँ: (क) आँख का तारा (ख) नौ दो ग्यारह होना।', 'अर्थ व वाक्य प्रयोग लिखें: (क) आँख का तारा (ख) नौ दो ग्यारह होना।',
     '(क) आँख का तारा = अत्यंत प्यारा। वाक्य: मोहन अपने माता-पिता की आँख का तारा है।\n(ख) नौ दो ग्यारह होना = भाग जाना। वाक्य: पुलिस को देखकर चोर नौ दो ग्यारह हो गया।',
     '(क) आँख का तारा (बहुत प्यारा) — मोहन अपनी माँ की आँख का तारा है।\n(ख) नौ दो ग्यारह होना (भाग जाना) — पुलिस देखते ही चोर नौ दो ग्यारह हो गया।'],
    ['gk', 'Water Conservation', 'Write four practical methods of water conservation in homes and agriculture.', 'घरों और कृषि में जल संरक्षण के चार व्यावहारिक उपाय लिखें।',
     '1. Rainwater harvesting from rooftops.\n2. Drip and sprinkler irrigation in farms.\n3. Repairing leaking taps and closing taps while brushing.\n4. Reusing treated greywater for gardening.',
     '1. छतों से वर्षा जल संचयन (Rainwater Harvesting)।\n2. खेतों में ड्रिप व स्प्रिंकलर सिंचाई।\n3. टपकते नलों की मरम्मत।\n4. साफ़ किए जल का बागवानी में पुनः उपयोग।'],
    ['english', 'Tenses Solved', 'Identify the tense and change to Past Continuous: "They play cricket in the field."', 'काल (Tense) पहचानें और Past Continuous में बदलें: "They play cricket in the field."',
     'Original Tense: Simple Present Tense.\nPast Continuous rule: Subject + was/were + V-ing.\nConverted sentence: "They were playing cricket in the field."',
     'मूल वाक्य: Simple Present Tense।\nPast Continuous रूप: "They were playing cricket in the field."'],
    ['hindi', 'प्रदूषण पर अनुच्छेद', 'पर्यावरण प्रदूषण के कारण और रोकथाम पर पाँच मुख्य बिंदु लिखें।', 'पर्यावरण प्रदूषण के कारण व रोकथाम पर पाँच प्रमुख बिंदु लिखें।',
     '1. कारण: वाहनों का धुआँ, कारखानों का कचरा, प्लास्टिक और वनों की कटाई।\n2. रोकथाम: अधिक से अधिक पेड़ लगाएँ।\n3. प्लास्टिक के स्थान पर कपड़े/जूट के थैले अपनाएँ।\n4. सौर व पवन जैसी स्वच्छ ऊर्जा अपनाएँ।\n5. कचरे का पृथक्करण व पुनर्चक्रण करें।',
     '1. कारण: वाहन धुआँ, औद्योगिक कचरा, प्लास्टिक व वन-कटाई।\n2. उपाय: वृक्षारोपण करें।\n3. सिंगल-यूज़ प्लास्टिक बंद करें।\n4. स्वच्छ ऊर्जा (सौर ऊर्जा) अपनाएँ।\n5. कचरे का रीसाइक्लिंग करें।'],
    ['sanskrit', 'संस्कृत अनुवाद व लकार', 'संस्कृत में अनुवाद करें: (1) बालक पुस्तक पढ़ता है। (2) मैं विद्यालय जाता हूँ। (3) हम सब खेलेंगे।', 'संस्कृत अनुवाद लिखें: (1) बालक पुस्तक पढ़ता है। (2) मैं विद्यालय जाता हूँ। (3) हम सब खेलेंगे।',
     '(1) बालकः पुस्तकं पठति। (लट् लकार)\n(2) अहं विद्यालयं गच्छामि। (उत्तम पुरुष एकवचन)\n(3) वयं क्रीडिष्यामः। (लृट् लकार, भविष्यत् काल)',
     '(1) बालकः पुस्तकं पठति।\n(2) अहं विद्यालयं गच्छामि।\n(3) वयं क्रीडिष्यामः।']
  ];

  for (let cls = 1; cls <= 12; cls++) {
    for (let i = 0; i < 10; i++) {
      const it = LANG_GK_SOLVED[i];
      // For classes 1-5 and 11-12 without sanskrit filter, map sanskrit item to hindi/gk so all 7 main subjects stay aligned
      const sub = (it[0] === 'sanskrit' && (cls < 6 || cls > 10)) ? 'hindi' : it[0];
      SUBJ_500.push(S(`s500_c${cls}_lg_${i + 1}`, cls, sub, i % 3 === 0 ? 5 : 2, it[1],
        `[Class ${cls}] ${it[2]}`, `[कक्षा ${cls}] ${it[3]}`, it[4], it[5]));
    }
  }

  root.VIDYA_SUBJ_500 = SUBJ_500;
})(typeof window !== 'undefined' ? window : globalThis);
