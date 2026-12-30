/* Procedural NCERT Class 1–12 Math Question Generator + Curated Conceptual Math */
(function (root) {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[randInt(0, arr.length - 1)];
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function buildNumericOptions(correct, spread, allowNeg) {
    const set = new Set([correct]);
    const deltas = [spread, -spread, spread * 2, -spread * 2, 1, -1, 2, -2, 3, -3, 5, -5, 10, -10];
    for (let i = 0; i < 40 && set.size < 4; i++) {
      const d = pick(deltas);
      const val = correct + d;
      if (!allowNeg && val < 0) continue;
      if (val !== correct) set.add(val);
    }
    let k = 1;
    while (set.size < 4) {
      if (allowNeg || correct + k >= 0) set.add(correct + k);
      k++;
    }
    const arr = Array.from(set).sort(() => Math.random() - 0.5);
    return { opts: arr.map(String), ans: arr.indexOf(correct) };
  }

  function buildStringOptions(correct, pool) {
    const uniq = Array.from(new Set([correct, ...pool.filter((x) => x !== correct)]));
    while (uniq.length < 4) uniq.push(correct + ' (' + uniq.length + ')');
    const chosen = [correct];
    const rest = uniq.slice(1).sort(() => Math.random() - 0.5);
    while (chosen.length < 4 && rest.length) chosen.push(rest.shift());
    const shuffled = chosen.sort(() => Math.random() - 0.5);
    return { opts: shuffled, ans: shuffled.indexOf(correct) };
  }

  let genSeq = 0;
  function makeMathQ(cls, ch, diff, qEn, qHi, optsEn, optsHi, ans, expEn, expHi) {
    genSeq++;
    return {
      id: `mgen-${cls}-${genSeq}-${Math.random().toString(36).slice(2, 6)}`,
      subject: 'math',
      band: cls <= 2 ? '1-2' : cls <= 5 ? '3-5' : cls <= 8 ? '6-8' : cls <= 10 ? '9-10' : '11-12',
      ch,
      diff,
      q: { en: qEn, hi: qHi },
      opts: { en: optsEn, hi: optsHi || optsEn },
      ans,
      exp: { en: expEn, hi: expHi }
    };
  }

  function generateMathForClass(cls) {
    const c = Number(cls);
    const kind = randInt(0, 3);

    if (c === 1) {
      if (kind === 0) {
        const a = randInt(2, 10), b = randInt(2, 9), s = a + b;
        const { opts, ans } = buildNumericOptions(s, 1, false);
        return makeMathQ(c, 'Addition', 'easy',
          `What is ${a} + ${b}?`, `${a} + ${b} कितना होता है?`, opts, opts, ans,
          `Count ${b} forward from ${a}: ${a} + ${b} = ${s}.`,
          `${a} से ${b} आगे गिनने पर ${a} + ${b} = ${s} मिलता है।`);
      }
      if (kind === 1) {
        const a = randInt(8, 18), b = randInt(2, a - 1), d = a - b;
        const { opts, ans } = buildNumericOptions(d, 1, false);
        return makeMathQ(c, 'Subtraction', 'easy',
          `What is ${a} − ${b}?`, `${a} − ${b} का मान क्या है?`, opts, opts, ans,
          `Subtract ${b} from ${a}: ${a} − ${b} = ${d}.`,
          `${a} में से ${b} घटाने पर ${d} बचता है।`);
      }
      if (kind === 2) {
        const step = pick([2, 5]);
        const start = step * randInt(1, 5);
        const nxt = start + step * 3;
        const { opts, ans } = buildNumericOptions(nxt, step, false);
        return makeMathQ(c, 'Number Patterns', 'easy',
          `Find the next number: ${start}, ${start + step}, ${start + step * 2}, ?`,
          `अगली संख्या बताइए: ${start}, ${start + step}, ${start + step * 2}, ?`, opts, opts, ans,
          `Each number increases by ${step}. So ${start + step * 2} + ${step} = ${nxt}.`,
          `हर बार संख्या ${step} बढ़ रही है। इसलिए ${start + step * 2} + ${step} = ${nxt}।`);
      }
      const a = randInt(11, 20), b = randInt(11, 20);
      const ansVal = Math.max(a, b);
      const smaller = a === b ? a - 1 : Math.min(a, b);
      const swap = Math.random() < 0.5;
      const first = swap ? smaller : ansVal;
      const second = swap ? ansVal : smaller;
      const set = new Set([ansVal, smaller]);
      let cand = smaller - 1;
      while (set.size < 4 && cand >= 1) {
        set.add(cand);
        cand -= randInt(1, 2);
      }
      let extra = 1;
      while (set.size < 4) { set.add(extra++); }
      const arr = Array.from(set).sort(() => Math.random() - 0.5);
      const opts = arr.map(String);
      const ans = arr.indexOf(ansVal);
      return makeMathQ(c, 'Numbers 1–20', 'easy',
        `Which number is greater: ${first} or ${second}?`,
        `कौन-सी संख्या बड़ी है: ${first} या ${second}?`, opts, opts, ans,
        `${ansVal} comes after ${smaller} on the number line, so ${ansVal} is greater.`,
        `संख्या रेखा पर ${ansVal}, ${smaller} के बाद आता है, इसलिए ${ansVal} बड़ा है।`);
    }

    if (c === 2) {
      if (kind === 0) {
        const a = randInt(23, 68), b = randInt(12, 31), s = a + b;
        const { opts, ans } = buildNumericOptions(s, 5, false);
        return makeMathQ(c, '2-Digit Addition', 'easy',
          `Solve: ${a} + ${b} = ?`, `हल करें: ${a} + ${b} = ?`, opts, opts, ans,
          `Add ones and tens carefully: ${a} + ${b} = ${s}.`,
          `इकाई और दहाई को जोड़ने पर ${a} + ${b} = ${s} प्राप्त होता है।`);
      }
      if (kind === 1) {
        const a = randInt(40, 95), b = randInt(12, 36), d = a - b;
        const { opts, ans } = buildNumericOptions(d, 4, false);
        return makeMathQ(c, '2-Digit Subtraction', 'easy',
          `Solve: ${a} − ${b} = ?`, `हल करें: ${a} − ${b} = ?`, opts, opts, ans,
          `${a} minus ${b} equals ${d}.`,
          `${a} में से ${b} घटाने पर ${d} आता है।`);
      }
      if (kind === 2) {
        const a = randInt(2, 5), b = randInt(3, 9), p = a * b;
        const { opts, ans } = buildNumericOptions(p, a, false);
        return makeMathQ(c, 'Multiplication Tables', 'easy',
          `What is ${a} × ${b}?`, `${a} × ${b} कितना होगा?`, opts, opts, ans,
          `Adding ${a} a total of ${b} times gives ${p}.`,
          `${a} को ${b} बार जोड़ने पर ${p} मिलता है।`);
      }
      const tens = randInt(2, 9), ones = randInt(1, 9), num = tens * 10 + ones;
      const pv = tens * 10;
      const { opts, ans } = buildNumericOptions(pv, 10, false);
      return makeMathQ(c, 'Place Value', 'easy',
        `What is the place value of ${tens} in ${num}?`,
        `${num} में ${tens} का स्थानीय मान क्या है?`, opts, opts, ans,
        `In ${num}, the digit ${tens} is in the tens place, so its place value is ${tens} × 10 = ${pv}.`,
        `${num} में ${tens} दहाई के स्थान पर है, इसलिए इसका स्थानीय मान ${pv} है।`);
    }

    if (c === 3) {
      if (kind === 0) {
        const a = randInt(120, 480), b = randInt(110, 390), s = a + b;
        const { opts, ans } = buildNumericOptions(s, 10, false);
        return makeMathQ(c, '3-Digit Addition', 'easy',
          `Find the sum: ${a} + ${b}`, `योग ज्ञात कीजिए: ${a} + ${b}`, opts, opts, ans,
          `Adding hundreds, tens, and ones: ${a} + ${b} = ${s}.`,
          `सैकड़ा, दहाई और इकाई को जोड़ने पर ${s} मिलता है।`);
      }
      if (kind === 1) {
        const b = randInt(3, 9), q = randInt(4, 12), a = b * q;
        const { opts, ans } = buildNumericOptions(q, 2, false);
        return makeMathQ(c, 'Division', 'easy',
          `Divide: ${a} ÷ ${b} = ?`, `भाग दें: ${a} ÷ ${b} = ?`, opts, opts, ans,
          `Since ${b} × ${q} = ${a}, we get ${a} ÷ ${b} = ${q}.`,
          `क्योंकि ${b} × ${q} = ${a}, इसलिए ${a} ÷ ${b} = ${q}।`);
      }
      if (kind === 2) {
        const side = randInt(4, 15), p = 4 * side;
        const { opts, ans } = buildNumericOptions(p, 4, false);
        return makeMathQ(c, 'Perimeter', 'med',
          `What is the perimeter of a square of side ${side} cm?`,
          `${side} सेमी भुजा वाले वर्ग का परिमाप कितना है?`, opts.map((x) => `${x} cm`), opts.map((x) => `${x} सेमी`), ans,
          `Perimeter of a square = 4 × side = 4 × ${side} = ${p} cm.`,
          `वर्ग का परिमाप = 4 × भुजा = 4 × ${side} = ${p} सेमी।`);
      }
      const a = randInt(6, 9), b = randInt(6, 12), p = a * b;
      const { opts, ans } = buildNumericOptions(p, a, false);
      return makeMathQ(c, 'Multiplication', 'easy',
        `Find the product: ${a} × ${b}`, `गुणनफल बताइए: ${a} × ${b}`, opts, opts, ans,
        `${a} multiplied by ${b} equals ${p}.`,
        `${a} गुणा ${b} = ${p}।`);
    }

    if (c === 4) {
      if (kind === 0) {
        const l = randInt(5, 16), w = randInt(3, 12), area = l * w;
        const { opts, ans } = buildNumericOptions(area, w, false);
        return makeMathQ(c, 'Area & Perimeter', 'med',
          `Area of a rectangle of length ${l} cm and breadth ${w} cm is:`,
          `लंबाई ${l} सेमी और चौड़ाई ${w} सेमी वाले आयत का क्षेत्रफल है:`,
          opts.map((x) => `${x} cm²`), opts.map((x) => `${x} वर्ग सेमी`), ans,
          `Area = length × breadth = ${l} × ${w} = ${area} cm².`,
          `आयत का क्षेत्रफल = लंबाई × चौड़ाई = ${l} × ${w} = ${area} वर्ग सेमी।`);
      }
      if (kind === 1) {
        const a = randInt(14, 32), b = randInt(11, 19), p = a * b;
        const { opts, ans } = buildNumericOptions(p, 10, false);
        return makeMathQ(c, 'Multiplication', 'med',
          `Calculate: ${a} × ${b}`, `गणना करें: ${a} × ${b}`, opts, opts, ans,
          `${a} × ${b} = ${p}.`,
          `${a} × ${b} = ${p}।`);
      }
      if (kind === 2) {
        const d = pick([4, 5, 6, 8, 10]), a = randInt(1, d - 1), b = randInt(1, d - a);
        const correct = `${a + b}/${d}`;
        const { opts, ans } = buildStringOptions(correct, [`${a + b}/${d * 2}`, `${a + b + 1}/${d}`, `${Math.max(1, a + b - 1)}/${d}`, `${a * b}/${d}`]);
        return makeMathQ(c, 'Fractions', 'med',
          `Add the fractions: ${a}/${d} + ${b}/${d}`,
          `भिन्नों को जोड़ें: ${a}/${d} + ${b}/${d}`, opts, opts, ans,
          `With like denominators, add numerators: (${a} + ${b})/${d} = ${correct}.`,
          `समान हर होने पर अंशों को जोड़ते हैं: (${a} + ${b})/${d} = ${correct}।`);
      }
      const n = randInt(2, 9), m = randInt(3, 8);
      const val = n * m;
      const { opts, ans } = buildNumericOptions(val, n, false);
      return makeMathQ(c, 'Multiples & Factors', 'easy',
        `What is the ${m}th multiple of ${n}?`,
        `${n} का ${m}वाँ गुणज कौन-सा है?`, opts, opts, ans,
        `The ${m}th multiple of ${n} is ${n} × ${m} = ${val}.`,
        `${n} का ${m}वाँ गुणज = ${n} × ${m} = ${val}।`);
    }

    if (c === 5) {
      if (kind === 0) {
        const a = pick([4, 6, 8, 10, 12]), b = pick([6, 9, 12, 15, 18]);
        const ansVal = lcm(a, b);
        const { opts, ans } = buildNumericOptions(ansVal, Math.min(a, b), false);
        return makeMathQ(c, 'LCM & HCF', 'med',
          `What is the LCM of ${a} and ${b}?`,
          `${a} और ${b} का लघुत्तम समापवर्त्य (LCM) क्या है?`, opts, opts, ans,
          `Smallest common positive multiple of ${a} and ${b} is ${ansVal}.`,
          `${a} और ${b} का सबसे छोटा सार्व गुणज ${ansVal} है।`);
      }
      if (kind === 1) {
        const pct = pick([10, 20, 25, 50, 75]);
        const base = pick([40, 80, 120, 200, 400]);
        const val = (pct * base) / 100;
        const { opts, ans } = buildNumericOptions(val, 5, false);
        return makeMathQ(c, 'Percentage', 'med',
          `What is ${pct}% of ${base}?`, `${base} का ${pct}% कितना होगा?`, opts, opts, ans,
          `${pct}% of ${base} = (${pct}/100) × ${base} = ${val}.`,
          `${base} का ${pct}% = (${pct}/100) × ${base} = ${val}।`);
      }
      if (kind === 2) {
        const l = randInt(3, 8), b = randInt(2, 6), h = randInt(2, 5);
        const vol = l * b * h;
        const { opts, ans } = buildNumericOptions(vol, 6, false);
        return makeMathQ(c, 'Volume', 'med',
          `Volume of a cuboid of dimensions ${l}×${b}×${h} cm is:`,
          `${l}×${b}×${h} सेमी विमाओं वाले घनाभ का आयतन है:`,
          opts.map((x) => `${x} cm³`), opts.map((x) => `${x} घन सेमी`), ans,
          `Volume = l × b × h = ${l} × ${b} × ${h} = ${vol} cm³.`,
          `घनाभ का आयतन = ल. × चौ. × ऊँ. = ${vol} घन सेमी।`);
      }
      const a = pick([12, 16, 18, 24, 30]), b = pick([18, 24, 36, 42]);
      const h = gcd(a, b);
      const { opts, ans } = buildNumericOptions(h, 2, false);
      return makeMathQ(c, 'LCM & HCF', 'med',
        `Find the HCF of ${a} and ${b}.`, `${a} और ${b} का महत्तम समापवर्तक (HCF) ज्ञात करें।`, opts, opts, ans,
        `The greatest number dividing both ${a} and ${b} exactly is ${h}.`,
        `${a} और ${b} दोनों को पूर्णतः विभाजित करने वाली सबसे बड़ी संख्या ${h} है।`);
    }

    if (c === 6) {
      if (kind === 0) {
        const a = randInt(-15, -2), b = randInt(5, 20), s = a + b;
        const { opts, ans } = buildNumericOptions(s, 3, true);
        return makeMathQ(c, 'Integers', 'easy',
          `Evaluate: (${a}) + ${b}`, `मान ज्ञात करें: (${a}) + ${b}`, opts, opts, ans,
          `Moving ${b} units right from ${a} gives ${s}.`,
          `${a} से ${b} कदम दाईं ओर जाने पर ${s} मिलता है।`);
      }
      if (kind === 1) {
        const x = randInt(3, 14), a = randInt(4, 15), b = x + a;
        const { opts, ans } = buildNumericOptions(x, 2, false);
        return makeMathQ(c, 'Simple Algebra', 'med',
          `Solve for x: x + ${a} = ${b}`, `x का मान बताइए: x + ${a} = ${b}`, opts, opts, ans,
          `x = ${b} − ${a} = ${x}.`,
          `x = ${b} − ${a} = ${x}।`);
      }
      if (kind === 2) {
        const m = randInt(2, 5), a = randInt(2, 6), b = randInt(3, 8);
        const total = m * (a + b);
        const shareA = m * a;
        const { opts, ans } = buildNumericOptions(shareA, m, false);
        return makeMathQ(c, 'Ratio & Proportion', 'med',
          `If ₹${total} is divided in the ratio ${a}:${b}, what is the first share?`,
          `यदि ₹${total} को ${a}:${b} के अनुपात में बाँटा जाए, तो पहला भाग क्या होगा?`,
          opts.map((x) => `₹${x}`), opts.map((x) => `₹${x}`), ans,
          `Sum of ratio = ${a + b}. First share = (${a}/${a + b}) × ${total} = ₹${shareA}.`,
          `अनुपातों का योग = ${a + b}। पहला भाग = (${a}/${a + b}) × ${total} = ₹${shareA}।`);
      }
      const x = randInt(2, 10), coeff = randInt(2, 5), cnst = randInt(1, 9);
      const val = coeff * x + cnst;
      const { opts, ans } = buildNumericOptions(val, coeff, false);
      return makeMathQ(c, 'Algebraic Expressions', 'med',
        `Find the value of ${coeff}x + ${cnst} when x = ${x}.`,
        `x = ${x} पर ${coeff}x + ${cnst} का मान क्या है?`, opts, opts, ans,
        `${coeff}(${x}) + ${cnst} = ${coeff * x} + ${cnst} = ${val}.`,
        `${coeff}(${x}) + ${cnst} = ${coeff * x} + ${cnst} = ${val}।`);
    }

    if (c === 7) {
      if (kind === 0) {
        const p = pick([500, 1000, 1500, 2000, 2500]);
        const r = pick([4, 5, 6, 8, 10]);
        const t = pick([2, 3, 4]);
        const si = (p * r * t) / 100;
        const { opts, ans } = buildNumericOptions(si, 50, false);
        return makeMathQ(c, 'Simple Interest', 'med',
          `Find Simple Interest on ₹${p} at ${r}% p.a. for ${t} years.`,
          `₹${p} पर ${r}% वार्षिक दर से ${t} वर्ष का साधारण ब्याज ज्ञात करें।`,
          opts.map((x) => `₹${x}`), opts.map((x) => `₹${x}`), ans,
          `SI = (P × R × T)/100 = (${p} × ${r} × ${t})/100 = ₹${si}.`,
          `साधारण ब्याज = (मूलधन × दर × समय)/100 = ₹${si}।`);
      }
      if (kind === 1) {
        const a1 = randInt(35, 75), a2 = randInt(35, 75), a3 = 180 - a1 - a2;
        const { opts, ans } = buildNumericOptions(a3, 10, false);
        return makeMathQ(c, 'Triangles', 'easy',
          `Two angles of a triangle are ${a1}° and ${a2}°. Find the third angle.`,
          `किसी त्रिभुज के दो कोण ${a1}° और ${a2}° हैं। तीसरा कोण क्या है?`,
          opts.map((x) => `${x}°`), opts.map((x) => `${x}°`), ans,
          `Angle sum of a triangle is 180°. So 180° − (${a1}° + ${a2}°) = ${a3}°.`,
          `त्रिभुज के तीनों कोणों का योग 180° होता है। अतः तीसरा कोण = ${a3}°।`);
      }
      if (kind === 2) {
        const base = randInt(2, 4), e1 = randInt(2, 4), e2 = randInt(1, 3);
        const correct = `${base}^${e1 + e2}`;
        const { opts, ans } = buildStringOptions(correct, [`${base}^${e1 * e2}`, `${base * 2}^${e1 + e2}`, `${base}^${e1 + e2 + 1}`, `${base}^${Math.abs(e1 - e2)}`]);
        return makeMathQ(c, 'Exponents & Powers', 'med',
          `Simplify using laws of exponents: ${base}^${e1} × ${base}^${e2}`,
          `घातांक नियम से सरल करें: ${base}^${e1} × ${base}^${e2}`, opts, opts, ans,
          `For same base, add exponents: a^m × a^n = a^(m+n) = ${base}^${e1 + e2}.`,
          `समान आधार होने पर घातें जुड़ती हैं: ${base}^(${e1}+${e2}) = ${correct}।`);
      }
      const nums = [randInt(4, 12), randInt(4, 12), randInt(4, 12), randInt(4, 12), randInt(4, 12)];
      const sum = nums.reduce((a, b) => a + b, 0);
      const rem = sum % 5;
      if (rem !== 0) nums[4] += (5 - rem);
      const mean = nums.reduce((a, b) => a + b, 0) / 5;
      const { opts, ans } = buildNumericOptions(mean, 1, false);
      return makeMathQ(c, 'Data Handling', 'med',
        `Find the mean of: ${nums.join(', ')}`,
        `माध्य (Mean) ज्ञात करें: ${nums.join(', ')}`, opts, opts, ans,
        `Mean = Sum / Count = ${nums.reduce((a, b) => a + b, 0)} / 5 = ${mean}.`,
        `माध्य = योग / संख्या = ${nums.reduce((a, b) => a + b, 0)} / 5 = ${mean}।`);
    }

    if (c === 8) {
      if (kind === 0) {
        const n = randInt(11, 25), sq = n * n;
        const { opts, ans } = buildNumericOptions(n, 2, false);
        return makeMathQ(c, 'Squares & Roots', 'easy',
          `What is √${sq}?`, `√${sq} का मान क्या है?`, opts, opts, ans,
          `Since ${n} × ${n} = ${sq}, √${sq} = ${n}.`,
          `क्योंकि ${n}² = ${sq}, इसलिए √${sq} = ${n}।`);
      }
      if (kind === 1) {
        const x = randInt(2, 12), a = randInt(2, 6), b = randInt(3, 10);
        const rhs = a * x - b;
        const { opts, ans } = buildNumericOptions(x, 2, false);
        return makeMathQ(c, 'Linear Equations', 'med',
          `Solve: ${a}x − ${b} = ${rhs}`, `हल करें: ${a}x − ${b} = ${rhs}`, opts, opts, ans,
          `${a}x = ${rhs + b} ⇒ x = ${rhs + b}/${a} = ${x}.`,
          `${a}x = ${rhs + b} ⇒ x = ${x}।`);
      }
      if (kind === 2) {
        const n = pick([5, 6, 8, 9, 10, 12]);
        const sumAng = (n - 2) * 180;
        const { opts, ans } = buildNumericOptions(sumAng, 180, false);
        return makeMathQ(c, 'Quadrilaterals & Polygons', 'med',
          `Sum of interior angles of a ${n}-sided polygon is:`,
          `${n} भुजाओं वाले बहुभुज के अंतःकोणों का योग है:`,
          opts.map((x) => `${x}°`), opts.map((x) => `${x}°`), ans,
          `Formula: (n − 2) × 180° = (${n} − 2) × 180° = ${sumAng}°.`,
          `सूत्र: (n − 2) × 180° = ${sumAng}°।`);
      }
      const n = randInt(3, 10), cb = n * n * n;
      const { opts, ans } = buildNumericOptions(n, 1, false);
      return makeMathQ(c, 'Cubes & Cube Roots', 'med',
        `Find the cube root ∛${cb}.`, `घनमूल ∛${cb} ज्ञात करें।`, opts, opts, ans,
        `${n} × ${n} × ${n} = ${cb}, so ∛${cb} = ${n}.`,
        `${n}³ = ${cb}, इसलिए ∛${cb} = ${n}।`);
    }

    if (c === 9) {
      if (kind === 0) {
        const a = randInt(1, 3), b = randInt(-4, 5), cnst = randInt(-5, 6), x = randInt(1, 3);
        const val = a * x * x + b * x + cnst;
        const { opts, ans } = buildNumericOptions(val, 2, true);
        const bStr = b >= 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`;
        const cStr = cnst >= 0 ? `+ ${cnst}` : `− ${Math.abs(cnst)}`;
        return makeMathQ(c, 'Polynomials', 'med',
          `If p(x) = ${a}x² ${bStr} ${cStr}, find p(${x}).`,
          `यदि p(x) = ${a}x² ${bStr} ${cStr} हो, तो p(${x}) ज्ञात करें।`, opts, opts, ans,
          `Substitute x = ${x}: ${a}(${x}²) ${bStr.replace('x', `(${x})`)} ${cStr} = ${val}.`,
          `x = ${x} रखने पर p(${x}) = ${val} प्राप्त होता है।`);
      }
      if (kind === 1) {
        const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]];
        const [dx, dy, dist] = pick(triples);
        const x1 = randInt(0, 4), y1 = randInt(0, 4);
        const x2 = x1 + dx, y2 = y1 + dy;
        const { opts, ans } = buildNumericOptions(dist, 2, false);
        return makeMathQ(c, 'Coordinate Geometry', 'med',
          `Distance between (${x1}, ${y1}) and (${x2}, ${y2}) is:`,
          `बिंदुओं (${x1}, ${y1}) और (${x2}, ${y2}) के बीच की दूरी है:`, opts, opts, ans,
          `d = √[(${dx})² + (${dy})²] = √${dx * dx + dy * dy} = ${dist}.`,
          `दूरी सूत्र से d = √(${dx}² + ${dy}²) = ${dist}।`);
      }
      if (kind === 2) {
        const r = randInt(2, 7), h = randInt(3, 10);
        const csaCoeff = 2 * r * h;
        const { opts, ans } = buildStringOptions(`${csaCoeff}π`, [`${r * h}π`, `${r * r * h}π`, `${2 * r * r}π`, `${(2 * r * h) + r}π`]);
        return makeMathQ(c, 'Surface Areas', 'med',
          `Curved surface area of a cylinder (r = ${r}, h = ${h}) is:`,
          `बेलन (r = ${r}, h = ${h}) का वक्र पृष्ठीय क्षेत्रफल है:`, opts, opts, ans,
          `CSA of cylinder = 2πrh = 2π(${r})(${h}) = ${csaCoeff}π.`,
          `बेलन का वक्र पृष्ठ = 2πrh = ${csaCoeff}π।`);
      }
      const x = pick([-4, -2, 3, 5]), y = pick([-5, -1, 2, 6]);
      const quad = x > 0 && y > 0 ? 'I' : x < 0 && y > 0 ? 'II' : x < 0 && y < 0 ? 'III' : 'IV';
      const { opts, ans } = buildStringOptions(`Quadrant ${quad}`, ['Quadrant I', 'Quadrant II', 'Quadrant III', 'Quadrant IV']);
      return makeMathQ(c, 'Coordinate Geometry', 'easy',
        `In which quadrant does the point (${x}, ${y}) lie?`,
        `बिंदु (${x}, ${y}) किस चतुर्थांश में स्थित है?`,
        opts, opts.map((o) => o.replace('Quadrant', 'चतुर्थांश')), ans,
        `Signs (${x > 0 ? '+' : '−'}, ${y > 0 ? '+' : '−'}) correspond to Quadrant ${quad}.`,
        `चिह्न (${x > 0 ? '+' : '−'}, ${y > 0 ? '+' : '−'}) चतुर्थांश ${quad} में होते हैं।`);
    }

    if (c === 10) {
      if (kind === 0) {
        const a = randInt(2, 10), d = randInt(2, 7), n = randInt(6, 15);
        const term = a + (n - 1) * d;
        const { opts, ans } = buildNumericOptions(term, d, false);
        return makeMathQ(c, 'Arithmetic Progression', 'med',
          `Find the ${n}th term of the AP: ${a}, ${a + d}, ${a + 2 * d}, ...`,
          `समांतर श्रेणी (AP) ${a}, ${a + d}, ${a + 2 * d}, ... का ${n}वाँ पद ज्ञात करें।`, opts, opts, ans,
          `aₙ = a + (n−1)d = ${a} + (${n - 1})(${d}) = ${term}.`,
          `aₙ = a + (n−1)d = ${a} + ${n - 1} × ${d} = ${term}।`);
      }
      if (kind === 1) {
        const a = randInt(1, 3), b = randInt(2, 9), cnst = randInt(1, 6);
        const disc = b * b - 4 * a * cnst;
        const { opts, ans } = buildNumericOptions(disc, 4, true);
        return makeMathQ(c, 'Quadratic Equations', 'med',
          `Find the discriminant (D) of ${a}x² + ${b}x + ${cnst} = 0.`,
          `${a}x² + ${b}x + ${cnst} = 0 का विविक्तकर (D) ज्ञात करें।`, opts, opts, ans,
          `D = b² − 4ac = ${b}² − 4(${a})(${cnst}) = ${b * b} − ${4 * a * cnst} = ${disc}.`,
          `D = b² − 4ac = ${b * b} − ${4 * a * cnst} = ${disc}।`);
      }
      if (kind === 2) {
        const trig = [
          ['sin 30°', '1/2'], ['cos 60°', '1/2'], ['tan 45°', '1'],
          ['sin 90°', '1'], ['cos 0°', '1'], ['tan 60°', '√3'],
          ['sin 60°', '√3/2'], ['cos 30°', '√3/2'], ['tan 30°', '1/√3']
        ];
        const [expr, val] = pick(trig);
        const { opts, ans } = buildStringOptions(val, ['0', '1/2', '1', '√3', '√3/2', '1/√3']);
        return makeMathQ(c, 'Trigonometry', 'easy',
          `What is the exact value of ${expr}?`, `${expr} का सटीक मान क्या है?`, opts, opts, ans,
          `From the standard NCERT trigonometric table, ${expr} = ${val}.`,
          `मानक त्रिकोणमितीय सारणी के अनुसार ${expr} = ${val}।`);
      }
      const n1 = randInt(2, 8), n2 = randInt(3, 9), tot = n1 + n2;
      const g = gcd(n1, tot);
      const correct = `${n1 / g}/${tot / g}`;
      const { opts, ans } = buildStringOptions(correct, [`${n2 / gcd(n2, tot)}/${tot / gcd(n2, tot)}`, `1/${tot}`, `${n1}/${n2}`, `1/2`]);
      return makeMathQ(c, 'Probability', 'easy',
        `A bag has ${n1} red and ${n2} blue balls. Probability of picking a red ball is:`,
        `एक थैले में ${n1} लाल और ${n2} नीली गेंदें हैं। लाल गेंद निकलने की प्रायिकता है:`, opts, opts, ans,
        `P(red) = ${n1}/${tot} = ${correct}.`,
        `P(लाल) = अनुकूल परिणाम / कुल परिणाम = ${n1}/${tot} = ${correct}।`);
    }

    if (c === 11) {
      if (kind === 0) {
        const n = randInt(4, 7), r = randInt(2, n - 1);
        const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
        const val = Math.round(fact(n) / (fact(r) * fact(n - r)));
        const { opts, ans } = buildNumericOptions(val, 3, false);
        return makeMathQ(c, 'Permutations & Combinations', 'med',
          `Evaluate ⁿCᵣ for n = ${n}, r = ${r} (i.e., C(${n}, ${r})).`,
          `C(${n}, ${r}) का मान ज्ञात कीजिए।`, opts, opts, ans,
          `C(${n},${r}) = ${n}! / (${r}! × ${n - r}!) = ${val}.`,
          `C(${n},${r}) = ${n}! / (${r}! × ${n - r}!) = ${val}।`);
      }
      if (kind === 1) {
        const a = randInt(2, 6), n = randInt(2, 5);
        const derivCoeff = a * n;
        const correct = n === 2 ? `${derivCoeff}x` : `${derivCoeff}x^${n - 1}`;
        const { opts, ans } = buildStringOptions(correct, [`${a}x^${n - 1}`, `${derivCoeff}x^${n}`, `${a * (n + 1)}x^${n - 1}`, `${n}x^${n - 1}`]);
        return makeMathQ(c, 'Limits & Derivatives', 'med',
          `Find d/dx of ${a}x^${n}.`, `${a}x^${n} का अवकलज (d/dx) ज्ञात कीजिए।`, opts, opts, ans,
          `Using power rule d/dx(axⁿ) = anxⁿ⁻¹, we get ${correct}.`,
          `घात नियम d/dx(axⁿ) = anxⁿ⁻¹ से उत्तर ${correct} प्राप्त होता है।`);
      }
      if (kind === 2) {
        const re = pick([3, 4, 5, 6, 8]), im = pick([4, 3, 12, 8, 15]);
        const mod = Math.sqrt(re * re + im * im);
        if (Number.isInteger(mod)) {
          const { opts, ans } = buildNumericOptions(mod, 2, false);
          return makeMathQ(c, 'Complex Numbers', 'easy',
            `Find the modulus |z| of complex number z = ${re} + ${im}i.`,
            `सम्मिश्र संख्या z = ${re} + ${im}i का मापांक |z| ज्ञात करें।`, opts, opts, ans,
            `|z| = √(${re}² + ${im}²) = √${re * re + im * im} = ${mod}.`,
            `|z| = √(${re}² + ${im}²) = ${mod}।`);
        }
        const a = randInt(2, 4), r = pick([2, 3]), val = a * Math.pow(r, 3);
        const { opts, ans } = buildNumericOptions(val, a * r, false);
        return makeMathQ(c, 'Sequences (GP)', 'med',
          `Find the 4th term of the GP with a = ${a} and common ratio r = ${r}.`,
          `प्रथम पद a = ${a} और सार्व अनुपात r = ${r} वाली गुणोत्तर श्रेणी (GP) का चौथा पद है:`, opts, opts, ans,
          `a₄ = a·r³ = ${a} × ${r}³ = ${val}.`,
          `a₄ = a·r³ = ${a} × ${Math.pow(r, 3)} = ${val}।`);
      }
      const x1 = randInt(1, 4), y1 = randInt(1, 4), m = randInt(2, 5), dx = randInt(1, 3);
      const x2 = x1 + dx, y2 = y1 + m * dx;
      const { opts, ans } = buildNumericOptions(m, 1, false);
      return makeMathQ(c, 'Straight Lines', 'easy',
        `Slope of the line passing through (${x1}, ${y1}) and (${x2}, ${y2}) is:`,
        `बिंदुओं (${x1}, ${y1}) और (${x2}, ${y2}) से गुजरने वाली रेखा की ढाल (slope) है:`, opts, opts, ans,
        `Slope m = (y₂−y₁)/(x₂−x₁) = (${y2}−${y1})/(${x2}−${x1}) = ${m}.`,
        `ढाल m = (${y2}−${y1})/(${x2}−${x1}) = ${m}।`);
    }

    // Class 12
    if (kind === 0) {
      const a = randInt(2, 7), b = randInt(1, 5), c1 = randInt(1, 5), d = randInt(2, 7);
      const det = a * d - b * c1;
      const { opts, ans } = buildNumericOptions(det, 3, true);
      return makeMathQ(c, 'Determinants', 'med',
        `Find the determinant of 2×2 matrix [[${a}, ${b}], [${c1}, ${d}]].`,
        `2×2 आव्यूह [[${a}, ${b}], [${c1}, ${d}]] का सारणिक ज्ञात करें।`, opts, opts, ans,
        `|A| = (${a})(${d}) − (${b})(${c1}) = ${a * d} − ${b * c1} = ${det}.`,
        `|A| = ad − bc = ${a * d} − ${b * c1} = ${det}।`);
    }
    if (kind === 1) {
      const a1 = randInt(-3, 5), a2 = randInt(-3, 5), a3 = randInt(-3, 5);
      const b1 = randInt(-3, 5), b2 = randInt(-3, 5), b3 = randInt(-3, 5);
      const dot = a1 * b1 + a2 * b2 + a3 * b3;
      const { opts, ans } = buildNumericOptions(dot, 2, true);
      return makeMathQ(c, 'Vector Algebra', 'med',
        `Find a·b if a = (${a1}, ${a2}, ${a3}) and b = (${b1}, ${b2}, ${b3}).`,
        `यदि a = (${a1}, ${a2}, ${a3}) और b = (${b1}, ${b2}, ${b3}) हो, तो a·b ज्ञात करें।`, opts, opts, ans,
        `a·b = (${a1})(${b1}) + (${a2})(${b2}) + (${a3})(${b3}) = ${dot}.`,
        `अदिश गुणनफल a·b = ${a1 * b1} + (${a2 * b2}) + (${a3 * b3}) = ${dot}।`);
    }
    if (kind === 2) {
      const n = randInt(1, 3), upper = randInt(2, 4);
      const coeff = n + 1;
      const val = Math.pow(upper, n + 1);
      const { opts, ans } = buildNumericOptions(val, 4, false);
      return makeMathQ(c, 'Definite Integrals', 'hard',
        `Evaluate ∫₀^${upper} ${coeff}x^${n} dx.`,
        `निश्चित समाकलन ∫₀^${upper} ${coeff}x^${n} dx का मान ज्ञात करें।`, opts, opts, ans,
        `Antiderivative of ${coeff}x^${n} is x^${n + 1}. Evaluating from 0 to ${upper} gives ${upper}^${n + 1} − 0 = ${val}.`,
        `${coeff}x^${n} का समाकलन x^${n + 1} है। सीमा 0 से ${upper} रखने पर उत्तर ${val} है।`);
    }
    const vals = [
      ['sin⁻¹(1/2)', 'π/6'], ['cos⁻¹(1/2)', 'π/3'], ['tan⁻¹(1)', 'π/4'],
      ['sin⁻¹(1)', 'π/2'], ['cos⁻¹(0)', 'π/2'], ['tan⁻¹(√3)', 'π/3']
    ];
    const [expr, ansStr] = pick(vals);
    const { opts, ans } = buildStringOptions(ansStr, ['π/6', 'π/4', 'π/3', 'π/2', 'π']);
    return makeMathQ(c, 'Inverse Trigonometry', 'med',
      `Principal value of ${expr} is:`, `${expr} का मुख्य मान क्या है?`, opts, opts, ans,
      `Using principal value branch, ${expr} = ${ansStr}.`,
      `मुख्य मान शाखा के अनुसार ${expr} = ${ansStr}।`);
  }

  const MATH_CURATED = [
    ['m1', 'math', '1-2', 'Shapes', 'easy', 'How many sides does a triangle have?', 'त्रिभुज की कितनी भुजाएँ होती हैं?', ['2', '3', '4', '5'], null, 1, 'A triangle always has 3 straight sides and 3 corners.', 'त्रिभुज की हमेशा 3 भुजाएँ और 3 कोने होते हैं।'],
    ['m2', 'math', '1-2', 'Time', 'easy', 'How many days are there in one week?', 'एक सप्ताह में कितने दिन होते हैं?', ['5', '6', '7', '8'], null, 2, 'There are 7 days in a week: Monday to Sunday.', 'एक सप्ताह में सोमवार से रविवार तक 7 दिन होते हैं।'],
    ['m3', 'math', '3-5', 'Angles', 'easy', 'What is a 90° angle called?', '90° के कोण को क्या कहते हैं?', ['Acute angle', 'Right angle', 'Obtuse angle', 'Straight angle'], ['न्यून कोण', 'समकोण', 'अधिक कोण', 'ऋजु कोण'], 1, 'An angle measuring exactly 90° is called a right angle.', 'ठीक 90° माप वाले कोण को समकोण कहते हैं।'],
    ['m4', 'math', '3-5', 'Prime Numbers', 'med', 'Which is the smallest prime number?', 'सबसे छोटी अभाज्य संख्या कौन-सी है?', ['0', '1', '2', '3'], null, 2, '2 is the smallest prime number and the only even prime.', '2 सबसे छोटी अभाज्य संख्या है और एकमात्र सम अभाज्य संख्या है।'],
    ['m5', 'math', '6-8', 'Identities', 'med', '(a + b)² is equal to:', '(a + b)² किसके बराबर है?', ['a² + b²', 'a² + 2ab + b²', 'a² − 2ab + b²', '2a + 2b'], null, 1, 'Standard algebraic identity: (a + b)² = a² + 2ab + b².', 'मानक सर्वसमिका: (a + b)² = a² + 2ab + b²।'],
    ['m6', 'math', '6-8', 'Triangles', 'easy', 'Sum of interior angles of any quadrilateral is:', 'किसी भी चतुर्भुज के अंतःकोणों का योग होता है:', ['180°', '270°', '360°', '540°'], null, 2, 'A quadrilateral splits into 2 triangles, so 2 × 180° = 360°.', 'चतुर्भुज दो त्रिभुजों में बँटता है, इसलिए योग 360° होता है।'],
    ['m7', 'math', '9-10', 'Circles', 'med', 'The angle subtended by a semicircle at the circumference is:', 'अर्धवृत्त द्वारा परिधि पर बनाया गया कोण होता है:', ['45°', '60°', '90°', '180°'], null, 2, 'By Thales theorem, any angle in a semicircle is a right angle (90°).', 'अर्धवृत्त में बना कोण हमेशा समकोण (90°) होता है।'],
    ['m8', 'math', '9-10', 'Trigonometry', 'easy', 'sin²θ + cos²θ is equal to:', 'sin²θ + cos²θ का मान है:', ['0', '1', '2', 'tan θ'], null, 1, 'This is the fundamental Pythagorean trigonometric identity: sin²θ + cos²θ = 1.', 'यह मूलभूत त्रिकोणमितीय सर्वसमिका है: sin²θ + cos²θ = 1।'],
    ['m9', 'math', '11-12', 'Matrices', 'easy', 'If A is an identity matrix of order 3, what is |A|?', 'यदि A कोटि 3 का तत्समक आव्यूह है, तो |A| का मान क्या है?', ['0', '1', '3', '−1'], null, 1, 'The determinant of any identity matrix Iₙ is always 1.', 'किसी भी तत्समक आव्यूह का सारणिक सदैव 1 होता है।'],
    ['m10', 'math', '11-12', 'Calculus', 'easy', 'What is the derivative of sin x with respect to x?', 'x के सापेक्ष sin x का अवकलज क्या है?', ['cos x', '−cos x', '−sin x', 'tan x'], null, 0, 'Standard derivative: d/dx(sin x) = cos x.', 'मानक अवकलज: d/dx(sin x) = cos x।']
  ].map(([id, subject, band, ch, diff, qEn, qHi, optsEn, optsHi, ans, expEn, expHi]) => ({
    id, subject, band, ch, diff,
    q: { en: qEn, hi: qHi },
    opts: { en: optsEn, hi: optsHi || optsEn },
    ans,
    exp: { en: expEn, hi: expHi }
  }));

  root.VIDYA_MATH = { generateMathForClass, MATH_CURATED };
})(window);
