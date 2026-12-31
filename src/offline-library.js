/* VidyaStreak — Offline Mode, Study Material Library & Download Center
 * 100% offline-first, CSP-safe, bilingual EN/HI, works on Web/PWA & Android APK.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Curated bilingual Class 1–12 NCERT / BSEB High-Yield Study Material Packs
  const STUDY_PACKS = [
    {
      id: 'pack_math',
      subject: 'math',
      icon: '📐',
      color: '#4F46E5',
      type: { en: 'Formula Sheet', hi: 'सूत्र संग्रह' },
      title: { en: 'Mathematics Complete Formula Sheet', hi: 'गणित संपूर्ण सूत्र संग्रह' },
      desc: { en: 'Algebra, Quadratic, AP, Trig, Mensuration, Coordinate & Probability', hi: 'बीजगणित, द्विघात, AP, त्रिकोणमिति, क्षेत्रमिति, निर्देशांक व प्रायिकता' },
      sections: [
        {
          h: { en: '1. Algebra Identities', hi: '1. बीजगणित सर्वसमिकाएँ' },
          items: [
            '(a + b)² = a² + 2ab + b²',
            '(a − b)² = a² − 2ab + b²',
            'a² − b² = (a + b)(a − b)',
            '(a + b)³ = a³ + b³ + 3ab(a + b)',
            '(a − b)³ = a³ − b³ − 3ab(a − b)',
            'a³ + b³ = (a + b)(a² − ab + b²)',
            'a³ − b³ = (a − b)(a² + ab + b²)'
          ]
        },
        {
          h: { en: '2. Quadratic Equations & AP', hi: '2. द्विघात समीकरण व समांतर श्रेढ़ी (AP)' },
          items: [
            'ax² + bx + c = 0 ⇒ D = b² − 4ac (Discriminant / विवेचक)',
            'x = (−b ± √D) / 2a',
            'D > 0: Real & distinct roots | D = 0: Real & equal | D < 0: No real roots',
            'α + β = −b/a,  αβ = c/a',
            'AP nth term: aₙ = a + (n − 1)d',
            'AP sum: Sₙ = (n/2)[2a + (n − 1)d] = (n/2)(a + l)'
          ]
        },
        {
          h: { en: '3. Trigonometry Essentials', hi: '3. त्रिकोणमिति के मुख्य सूत्र' },
          items: [
            'sin θ = P/H,  cos θ = B/H,  tan θ = P/B',
            'sin²θ + cos²θ = 1 | 1 + tan²θ = sec²θ | 1 + cot²θ = cosec²θ',
            'sin 0°=0, sin 30°=1/2, sin 45°=1/√2, sin 60°=√3/2, sin 90°=1',
            'cos 0°=1, cos 30°=√3/2, cos 45°=1/√2, cos 60°=1/2, cos 90°=0',
            'tan 0°=0, tan 30°=1/√3, tan 45°=1, tan 60°=√3, tan 90°=∞'
          ]
        },
        {
          h: { en: '4. Mensuration (2D & 3D)', hi: '4. क्षेत्रमिति (2D व 3D)' },
          items: [
            'Circle: Area = πr², Circumference = 2πr',
            'Cylinder: CSA = 2πrh, TSA = 2πr(r + h), Vol = πr²h',
            'Cone: CSA = πrl, TSA = πr(r + l), Vol = (1/3)πr²h, l = √(r² + h²)',
            'Sphere: SA = 4πr², Vol = (4/3)πr³',
            'Hemisphere: CSA = 2πr², TSA = 3πr², Vol = (2/3)πr³'
          ]
        },
        {
          h: { en: '5. Coordinate, Stats & Probability', hi: '5. निर्देशांक, सांख्यिकी व प्रायिकता' },
          items: [
            'Distance: √[(x₂ − x₁)² + (y₂ − y₁)²]',
            'Midpoint: ((x₁ + x₂)/2, (y₁ + y₂)/2)',
            'Mean = Σfᵢxᵢ / Σfᵢ | Relationship: 3 Median = Mode + 2 Mean',
            'P(E) = Favourable / Total  (0 ≤ P(E) ≤ 1) | P(E) + P(not E) = 1'
          ]
        }
      ]
    },
    {
      id: 'pack_physics',
      subject: 'physics',
      icon: '⚡',
      color: '#7C3AED',
      type: { en: 'Laws & SI Units', hi: 'नियम व SI मात्रक' },
      title: { en: 'Physics Key Formulas & SI Units', hi: 'भौतिक विज्ञान सूत्र व SI मात्रक' },
      desc: { en: 'Electricity, Optics, Motion, Force, Magnetism & Class 12 Electrostatics', hi: 'विद्युत, प्रकाशिकी, गति, बल, चुंबकत्व व स्थिर वैद्युतिकी' },
      sections: [
        {
          h: { en: '1. Electricity & Ohm’s Law', hi: '1. विद्युत धारा व ओम का नियम' },
          items: [
            'V = I × R  (Ohm’s Law / ओम का नियम)',
            'Series: Rₛ = R₁ + R₂ + R₃ | Parallel: 1/Rₚ = 1/R₁ + 1/R₂ + 1/R₃',
            'Electric Power: P = VI = I²R = V²/R',
            'Joule Heating: H = I²Rt  |  Charge: Q = I × t = n × e (e = 1.6×10⁻¹⁹ C)',
            '1 kWh = 3.6 × 10⁶ Joule (1 Unit)'
          ]
        },
        {
          h: { en: '2. Optics (Mirror & Lens)', hi: '2. प्रकाशिकी (दर्पण व लेंस)' },
          items: [
            'Mirror Formula: 1/v + 1/u = 1/f  |  Magnification: m = −v/u = hᵢ/hₒ',
            'Lens Formula: 1/v − 1/u = 1/f  |  Magnification: m = v/u',
            'Power of Lens: P = 1/f(m) = 100/f(cm)  [Unit: Dioptre D]',
            'Snell’s Law: n = sin i / sin r = c / v  (c = 3×10⁸ m/s)',
            'Convex Lens: P > 0 (Hypermetropia) | Concave Lens: P < 0 (Myopia)'
          ]
        },
        {
          h: { en: '3. Mechanics & Class 12 Core', hi: '3. यांत्रिकी व कक्षा 12 मुख्य सूत्र' },
          items: [
            'v = u + at,  s = ut + ½at²,  v² = u² + 2as',
            'F = ma,  p = mv,  W = F·s cos θ,  KE = ½mv²,  PE = mgh',
            'Coulomb’s Law: F = (1/4πε₀) q₁q₂ / r²',
            'Gauss’s Law: Φ = q / ε₀',
            'Capacitor: C = Q/V,  U = ½CV² | De Broglie: λ = h/p'
          ]
        },
        {
          h: { en: '4. Important SI Units Table', hi: '4. महत्वपूर्ण SI मात्रक' },
          items: [
            'Force (बल): Newton (N) | Work / Energy: Joule (J) | Power: Watt (W)',
            'Current (धारा): Ampere (A) | Voltage: Volt (V) | Resistance: Ohm (Ω)',
            'Charge: Coulomb (C) | Capacitance: Farad (F) | Magnetic Field: Tesla (T)',
            'Frequency: Hertz (Hz) | Pressure: Pascal (Pa) | Electric Flux: N·m²/C'
          ]
        }
      ]
    },
    {
      id: 'pack_chemistry',
      subject: 'chemistry',
      icon: '🧪',
      color: '#059669',
      type: { en: 'Quick Revision', hi: 'त्वरित रिवीज़न' },
      title: { en: 'Chemistry Formulas, pH & Reactions', hi: 'रसायन विज्ञान सूत्र, pH व अभिक्रियाएँ' },
      desc: { en: 'Common compounds, pH scale, periodic trends & organic tests', hi: 'प्रमुख यौगिक, pH मान, आवर्त सारणी व कार्बनिक परीक्षण' },
      sections: [
        {
          h: { en: '1. Must-Know Chemical Formulas', hi: '1. महत्वपूर्ण रासायनिक सूत्र' },
          items: [
            'Baking Soda: NaHCO₃ | Washing Soda: Na₂CO₃·10H₂O',
            'Bleaching Powder: CaOCl₂ | Plaster of Paris: CaSO₄·½H₂O',
            'Gypsum: CaSO₄·2H₂O | Quicklime: CaO | Slaked Lime: Ca(OH)₂',
            'Blue Vitriol: CuSO₄·5H₂O | Vinegar: CH₃COOH | Glucose: C₆H₁₂O₆'
          ]
        },
        {
          h: { en: '2. pH Scale Cheat Sheet', hi: '2. pH मान सारणी' },
          items: [
            'pH < 7: Acidic (अम्ल — नीला लिटमस लाल)',
            'pH = 7: Neutral (उदासीन — शुद्ध जल)',
            'pH > 7: Basic (क्षार — लाल लिटमस नीला)',
            'Gastric Juice: ~1.2 | Lemon: ~2.2 | Milk: ~6.4 | Blood: 7.4 | NaOH: ~14'
          ]
        },
        {
          h: { en: '3. Organic Chemistry & Name Tests', hi: '3. कार्बनिक रसायन व प्रमुख परीक्षण' },
          items: [
            'Alkane: CₙH₂ₙ₊₂ | Alkene: CₙH₂ₙ | Alkyne: CₙH₂ₙ₋₂',
            'Lucas Reagent (ZnCl₂ + HCl): Distinguishes 1°, 2°, 3° alcohols (3° instant turbidity)',
            'Tollen’s Test: Aldehydes give Silver Mirror; Ketones do not',
            'Molarity M = moles / L | Molality m = moles / kg solvent'
          ]
        }
      ]
    },
    {
      id: 'pack_biology',
      subject: 'biology',
      icon: '🧬',
      color: '#E11D48',
      type: { en: 'Short Notes', hi: 'संक्षिप्त नोट्स' },
      title: { en: 'Biology High-Yield Revision Notes', hi: 'जीव विज्ञान महत्वपूर्ण नोट्स' },
      desc: { en: 'Cell, Heart, Nephron, Vitamins, Hormones & Genetics', hi: 'कोशिका, हृदय, नेफ्रॉन, विटामिन, हार्मोन व आनुवंशिकी' },
      sections: [
        {
          h: { en: '1. Cell Organelles & Nicknames', hi: '1. कोशिकांग व उनके उपनाम' },
          items: [
            'Mitochondria (माइटोकॉन्ड्रिया): Powerhouse of the cell (ATP)',
            'Ribosome (राइबोसोम): Protein factory',
            'Lysosome (लाइसोसोम): Suicidal bag (आत्महत्या की थैली)',
            'Chloroplast: Kitchen of plant cell | Nucleus: Brain/Control centre'
          ]
        },
        {
          h: { en: '2. Human Body Systems', hi: '2. मानव शरीर तंत्र' },
          items: [
            'Human Heart: 4 chambers (2 Atria + 2 Ventricles), Normal BP: 120/80 mmHg',
            'Kidney unit: Nephron (नेफ्रॉन) | Brain unit: Neuron (न्यूरॉन)',
            'Universal Donor: O− | Universal Acceptor: AB+',
            'Photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (in Chloroplast)'
          ]
        },
        {
          h: { en: '3. Vitamins & Deficiency Diseases', hi: '3. विटामिन व कमी से रोग' },
          items: [
            'Vit A: Night Blindness (रतौंधी) | Vit B₁: Beriberi (बेरी-बेरी)',
            'Vit C: Scurvy (स्कर्वी) | Vit D: Rickets (रिकेट्स)',
            'Vit K: Poor blood clotting | Iron: Anaemia | Iodine: Goitre (घेंघा)'
          ]
        },
        {
          h: { en: '4. Genetics & DNA/RNA', hi: '4. आनुवंशिकी व DNA/RNA' },
          items: [
            'DNA Bases: A=T, G≡C (Double Helix — Watson & Crick)',
            'RNA: Single strand, Uracil (U) replaces Thymine (T)',
            'Mendel’s Ratios: Monohybrid 3:1 (phenotypic), 1:2:1 (genotypic) | Dihybrid 9:3:3:1'
          ]
        }
      ]
    },
    {
      id: 'pack_hindi',
      subject: 'hindi',
      icon: 'अ',
      color: '#EA580C',
      type: { en: 'Vyakaran Notes', hi: 'व्याकरण व साहित्य' },
      title: { en: 'Hindi Vyakaran & Sahitya Notes', hi: 'हिंदी व्याकरण व साहित्य नोट्स' },
      desc: { en: 'संधि, समास ट्रिक, अलंकार, उपसर्ग-प्रत्यय व प्रमुख लेखक', hi: 'संधि, समास ट्रिक, अलंकार, उपसर्ग-प्रत्यय व बिहार बोर्ड लेखक सूची' },
      sections: [
        {
          h: { en: '1. संधि के प्रकार (Quick Trick)', hi: '1. संधि के प्रकार (आसान ट्रिक)' },
          items: [
            'स्वर संधि (5 भेद): दीर्घ (आ/ई/ऊ), गुण (ए/ओ/अर्), वृद्धि (ऐ/औ), यण (य/व/र), अयादि',
            'उदाहरण: विद्यालय = विद्या + आलय (दीर्घ) | गणेश = गण + ईश (गुण)',
            'व्यंजन संधि: जगन्नाथ = जगत् + नाथ | सज्जन = सत् + जन',
            'विसर्ग संधि: मनोहर = मनः + हर | नमस्ते = नमः + ते'
          ]
        },
        {
          h: { en: '2. समास पहचानने की ट्रिक', hi: '2. समास पहचानने की ट्रिक' },
          items: [
            'अव्ययीभाव: पहला पद अव्यय (यथाशक्ति, प्रतिदिन)',
            'तत्पुरुष: कारक चिह्न का लोप (राजपुत्र = राजा का पुत्र)',
            'कर्मधारय: विशेषण-विशेष्य (नीलकमल)',
            'द्विगु: पहला पद संख्यावाचक (चौराहा, पंचवटी)',
            'द्वंद्व: दोनों पद प्रधान / योजक (-) (माता-पिता, दिन-रात)',
            'बहुव्रीहि: तीसरा अर्थ निकले (दशानन = रावण, लंबोदर = गणेश)'
          ]
        },
        {
          h: { en: '3. अलंकार व प्रमुख लेखक (BSEB)', hi: '3. अलंकार व प्रमुख लेखक-रचना' },
          items: [
            'अनुप्रास: एक वर्ण की आवृत्ति | यमक: एक शब्द अनेक बार अलग अर्थ में',
            'उपमा: सा, सी, से, सम समानतावाचक शब्द',
            'प्रेमचंद: गोदान, पूस की रात | दिनकर: उर्वशी, अर्धनारीश्वर',
            'चंद्रधर शर्मा गुलेरी: उसने कहा था | फणीश्वरनाथ रेणु: मैला आँचल'
          ]
        }
      ]
    },
    {
      id: 'pack_english',
      subject: 'english',
      icon: '📖',
      color: '#2563EB',
      type: { en: 'Grammar Cheat Sheet', hi: 'व्याकरण गाइड' },
      title: { en: 'English Grammar & Writing Guide', hi: 'अंग्रेज़ी व्याकरण व लेखन गाइड' },
      desc: { en: '12 Tenses, Active/Passive, Narration & Modals', hi: '12 Tense सूत्र, Voice, Narration व Modals नियम' },
      sections: [
        {
          h: { en: '1. Tense Quick Formula Table', hi: '1. Tense मुख्य सूत्र' },
          items: [
            'Simple Present: S + V1(s/es) + O | Simple Past: S + V2 + O | Future: S + will/shall + V1 + O',
            'Continuous: Present (is/am/are + V4) | Past (was/were + V4) | Future (will be + V4)',
            'Perfect: Present (has/have + V3) | Past (had + V3) | Future (will have + V3)',
            'Perfect Continuous: has/have/had been + V4 + since/for'
          ]
        },
        {
          h: { en: '2. Voice & Narration Shortcuts', hi: '2. Voice व Narration नियम' },
          items: [
            'Active → Passive: Object becomes Subject + be-form + V3 + by + Agent',
            'Ex: She writes a letter → A letter is written by her.',
            'Indirect Speech: Universal truths do NOT change tense.',
            'Time shifts: now→then, today→that day, yesterday→the previous day, tomorrow→the next day'
          ]
        },
        {
          h: { en: '3. Subject-Verb & Prepositions', hi: '3. महत्वपूर्ण व्याकरण नियम' },
          items: [
            'Either/Neither + singular noun takes singular verb (Neither boy is here).',
            'Fixed Prepositions: Good AT, Fond OF, Afraid OF, Proud OF, Listen TO, Depend ON.'
          ]
        }
      ]
    },
    {
      id: 'pack_gk',
      subject: 'gk',
      icon: '🌍',
      color: '#0D9488',
      type: { en: 'Exam Notes', hi: 'परीक्षा नोट्स' },
      title: { en: 'Social Science, Bihar & GK Notes', hi: 'सामाजिक विज्ञान, बिहार व GK नोट्स' },
      desc: { en: 'Modern History, Constitution Articles, Rivers & Bihar Special', hi: 'आधुनिक इतिहास, संविधान अनुच्छेद, नदियाँ व बिहार स्पेशल' },
      sections: [
        {
          h: { en: '1. Freedom Movement Timeline', hi: '1. भारतीय स्वतंत्रता संग्राम समयरेखा' },
          items: [
            '1857: First War of Independence | 1885: Indian National Congress founded',
            '1905: Partition of Bengal | 1917: Champaran Satyagraha (Bihar)',
            '1919: Jallianwala Bagh | 1920: Non-Cooperation | 1930: Dandi March',
            '1942: Quit India Movement | 15 Aug 1947: Independence | 26 Jan 1950: Republic'
          ]
        },
        {
          h: { en: '2. Indian Constitution Essentials', hi: '2. भारतीय संविधान मुख्य अनुच्छेद' },
          items: [
            'Art 14–18: Right to Equality | Art 19–22: Freedom | Art 21A: Free Education',
            'Art 32: Constitutional Remedies (Heart & Soul — Dr. B.R. Ambedkar)',
            'Art 352: National Emergency | Art 356: President’s Rule | Art 360: Financial',
            'Fundamental Duties: Art 51A (42nd Amendment, 1976)'
          ]
        },
        {
          h: { en: '3. Bihar & Geography Quick Facts', hi: '3. बिहार व भूगोल मुख्य तथ्य' },
          items: [
            'Sorrow of Bihar (बिहार का शोक): Kosi River | Longest River of India: Ganga',
            'Capital: Patna | Districts: 38 | High Court: Patna (1916)',
            'SAARC HQ: Kathmandu | UN HQ: New York | WHO HQ: Geneva'
          ]
        }
      ]
    },
    {
      id: 'pack_sanskrit',
      subject: 'sanskrit',
      icon: 'सं',
      color: '#D97706',
      type: { en: 'Class 10 Guide', hi: 'कक्षा 10 गाइड' },
      title: { en: 'Sanskrit Vyakaran & Piyusham Notes', hi: 'संस्कृत व्याकरण व पीयूषम् नोट्स' },
      desc: { en: 'लकार, कारक-विभक्ति सूत्र व प्रमुख पाठ-रचना', hi: 'लकार, कारक-विभक्ति सूत्र व प्रमुख पाठ' },
      sections: [
        {
          h: { en: '1. पाँच मुख्य लकार (पठ् धातु)', hi: '1. पाँच मुख्य लकार' },
          items: [
            'लट् लकार (वर्तमान): पठति, पठतः, पठन्ति',
            'लृट् लकार (भविष्यत्): पठिष्यति, पठिष्यतः, पठिष्यन्ति',
            'लङ् लकार (भूतकाल): अपठत्, अपठताम्, अपठन्',
            'लोट् (आज्ञा): पठतु | विधिलिङ् (चाहिए): पठेत्'
          ]
        },
        {
          h: { en: '2. कारक-विभक्ति पहचान', hi: '2. कारक व विभक्ति' },
          items: [
            'कर्ता (प्रथमा) – ने | कर्म (द्वितीया) – को | करण (तृतीया) – से/के द्वारा',
            'सम्प्रदान (चतुर्थी) – के लिए | अपादान (पञ्चमी) – से (अलग)',
            'सम्बन्ध (षष्ठी) – का, के, की | अधिकरण (सप्तमी) – में, पर'
          ]
        }
      ]
    }
  ];

  const BUILTIN_TIPS = [
    {
      id: 'btip_math_quad',
      subject: 'math',
      tag: { en: 'Formula Tip', hi: 'सूत्र ट्रिक' },
      title: { en: 'Discriminant (D) Shortcut', hi: 'विवेचक (D) शॉर्ट ट्रिक' },
      body: {
        en: 'For ax² + bx + c = 0: D = b² − 4ac. D > 0 ⇒ 2 distinct real roots; D = 0 ⇒ equal roots (−b/2a); D < 0 ⇒ imaginary roots.',
        hi: 'D = b² − 4ac याद रखें: D > 0 ⇒ 2 वास्तविक अलग मूल; D = 0 ⇒ समान मूल (−b/2a); D < 0 ⇒ कोई वास्तविक मूल नहीं।'
      }
    },
    {
      id: 'btip_phy_mirror',
      subject: 'physics',
      tag: { en: 'Sign Trick', hi: 'चिह्न ट्रिक' },
      title: { en: 'Mirror vs Lens Formula', hi: 'दर्पण बनाम लेंस सूत्र' },
      body: {
        en: 'Mirror has PLUS: 1/v + 1/u = 1/f. Lens has MINUS: 1/v − 1/u = 1/f. Object distance u is always negative!',
        hi: 'दर्पण में PLUS (+): 1/v + 1/u = 1/f। लेंस में MINUS (−): 1/v − 1/u = 1/f। वस्तु दूरी u हमेशा ऋणात्मक!'
      }
    },
    {
      id: 'btip_chem_litmus',
      subject: 'chemistry',
      tag: { en: 'Board Favorite', hi: 'बोर्ड फेवरेट' },
      title: { en: 'pH & Litmus Memory Aid', hi: 'pH व लिटमस ट्रिक' },
      body: {
        en: 'Acid: pH < 7, Blue → Red. Base: pH > 7, Red → Blue. Neutral (pure water): pH = 7. Human blood pH ≈ 7.4.',
        hi: 'ट्रिक "अनिल": अम्ल नीला को लाल करे (pH < 7)। क्षार लाल को नीला करे (pH > 7)। रक्त का pH ≈ 7.4।'
      }
    },
    {
      id: 'btip_bio_cell',
      subject: 'biology',
      tag: { en: 'Quick Recall', hi: 'त्वरित याद' },
      title: { en: 'Cell Organelles 1-Liner', hi: 'कोशिकांग 1-लाइनर' },
      body: {
        en: 'Mitochondria = ATP Powerhouse | Ribosome = Protein Factory | Lysosome = Suicidal Bag | Chloroplast = Plant Kitchen.',
        hi: 'माइटोकॉन्ड्रिया = ऊर्जा घर (ATP) | राइबोसोम = प्रोटीन फैक्ट्री | लाइसोसोम = आत्महत्या की थैली।'
      }
    }
  ];

  let syncInFlight = false;

  function ensureOfflineState(state) {
    if (typeof state.offlineMode !== 'boolean') state.offlineMode = false;
    if (typeof state.autoSyncEnabled !== 'boolean') state.autoSyncEnabled = true;
    if (!Array.isArray(state.offlinePacks)) state.offlinePacks = [];
    if (!Array.isArray(state.revisedPacks)) state.revisedPacks = [];
    if (!Array.isArray(state.savedNoteIds)) state.savedNoteIds = [];
    if (!Array.isArray(state.syncedNotes)) state.syncedNotes = [];
    if (!Array.isArray(state.syncedTips)) state.syncedTips = [];
    if (!state.syncMeta || typeof state.syncMeta !== 'object') {
      state.syncMeta = { lastSyncTs: 0, notesFeedVersion: 0, lastStatus: 'idle', lastAdded: 0, dirtyProgress: 0, lastSnapshotTs: 0 };
    }
  }

  function sanitizeTip(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = String(raw.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    if (!id || !raw.title || !raw.body) return null;
    return {
      id,
      subject: String(raw.subject || 'gk').slice(0, 20),
      tag: {
        en: String(raw.tag?.en || 'Tip').slice(0, 32),
        hi: String(raw.tag?.hi || raw.tag?.en || 'टिप').slice(0, 32)
      },
      title: {
        en: String(raw.title?.en || raw.title || '').slice(0, 90),
        hi: String(raw.title?.hi || raw.title?.en || raw.title || '').slice(0, 90)
      },
      body: {
        en: String(raw.body?.en || raw.body || '').slice(0, 320),
        hi: String(raw.body?.hi || raw.body?.en || raw.body || '').slice(0, 320)
      },
      synced: true
    };
  }

  function sanitizeNotePack(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = String(raw.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    if (!id || !raw.title || !Array.isArray(raw.sections)) return null;
    const secs = raw.sections.slice(0, 8).map((s) => {
      if (!s || !s.h || !Array.isArray(s.items)) return null;
      return {
        h: {
          en: String(s.h?.en || s.h || '').slice(0, 90),
          hi: String(s.h?.hi || s.h?.en || s.h || '').slice(0, 90)
        },
        items: s.items.slice(0, 12).map((it) => String(it || '').slice(0, 240)).filter(Boolean)
      };
    }).filter(Boolean);
    if (!secs.length) return null;
    return {
      id,
      subject: String(raw.subject || 'gk').slice(0, 20),
      icon: String(raw.icon || '📘').slice(0, 4),
      color: /^#[0-9a-fA-F]{6}$/.test(String(raw.color || '')) ? raw.color : '#4F46E5',
      type: {
        en: String(raw.type?.en || 'Synced Notes').slice(0, 36),
        hi: String(raw.type?.hi || raw.type?.en || 'सिंक नोट्स').slice(0, 36)
      },
      title: {
        en: String(raw.title?.en || raw.title || '').slice(0, 90),
        hi: String(raw.title?.hi || raw.title?.en || raw.title || '').slice(0, 90)
      },
      desc: {
        en: String(raw.desc?.en || '').slice(0, 160),
        hi: String(raw.desc?.hi || raw.desc?.en || '').slice(0, 160)
      },
      sections: secs,
      synced: true
    };
  }

  function getAllPacks(state) {
    ensureOfflineState(state);
    const byId = new Map();
    STUDY_PACKS.forEach((p) => byId.set(p.id, p));
    state.syncedNotes.forEach((p) => { if (p && p.id) byId.set(p.id, p); });
    return Array.from(byId.values());
  }

  function getAllTips(state) {
    ensureOfflineState(state);
    const byId = new Map();
    state.syncedTips.forEach((t) => { if (t && t.id) byId.set(t.id, t); });
    BUILTIN_TIPS.forEach((t) => { if (!byId.has(t.id)) byId.set(t.id, t); });
    return Array.from(byId.values());
  }

  function formatSyncTime(ts, hi) {
    if (!ts) return hi ? 'अभी तक सिंक नहीं हुआ' : 'Not synced yet';
    try {
      return new Date(ts).toLocaleString(hi ? 'hi-IN' : 'en-IN', {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return hi ? 'सिंक पूर्ण' : 'Synced';
    }
  }

  async function syncOnlineData(ctx, manual) {
    if (!ctx || !ctx.state) return { ok: false, added: 0 };
    const { state, saveState, showToast } = ctx;
    const hi = state.lang === 'hi';
    ensureOfflineState(state);

    if (syncInFlight) return { ok: false, added: 0 };
    if (!manual && (state.offlineMode || !state.autoSyncEnabled)) return { ok: false, added: 0 };
    if (!navigator.onLine) {
      state.syncMeta.lastStatus = 'offline';
      saveState();
      if (manual && showToast) showToast(hi ? '📴 आप ऑफ़लाइन हैं — इंटरनेट जुड़ते ही ऑटो-सिंक होगा।' : '📴 Offline — auto-sync will run as soon as you reconnect.');
      return { ok: false, added: 0 };
    }

    syncInFlight = true;
    let added = 0;
    try {
      if (typeof ctx.syncQuestionsFeed === 'function') {
        try { ctx.syncQuestionsFeed(); } catch (e) {}
      }

      if (location.protocol === 'https:' || location.protocol === 'http:') {
        const res = await fetch('./notes-feed.json?t=' + Date.now(), { cache: 'no-store' });
        if (res && res.ok) {
          const feed = await res.json();
          if (feed && typeof feed === 'object') {
            const incomingTips = Array.isArray(feed.tips) ? feed.tips.map(sanitizeTip).filter(Boolean) : [];
            const incomingNotes = Array.isArray(feed.notes) ? feed.notes.map(sanitizeNotePack).filter(Boolean) : [];

            const tipMap = new Map(state.syncedTips.map((t) => [t.id, t]));
            incomingTips.forEach((t) => {
              if (!tipMap.has(t.id)) added++;
              tipMap.set(t.id, t);
            });
            state.syncedTips = Array.from(tipMap.values()).slice(0, 60);

            const noteMap = new Map(state.syncedNotes.map((n) => [n.id, n]));
            incomingNotes.forEach((n) => {
              if (!noteMap.has(n.id)) added++;
              noteMap.set(n.id, n);
            });
            state.syncedNotes = Array.from(noteMap.values()).slice(0, 30);

            state.syncMeta.notesFeedVersion = Number(feed.feedVersion) || state.syncMeta.notesFeedVersion || 1;
          }
        }
      }

      const flushed = state.syncMeta.dirtyProgress || 0;
      state.syncMeta.dirtyProgress = 0;
      state.syncMeta.lastSyncTs = Date.now();
      state.syncMeta.lastSnapshotTs = state.syncMeta.lastSyncTs;
      state.syncMeta.lastStatus = 'synced';
      state.syncMeta.lastAdded = added;
      try {
        localStorage.setItem('vidyastreak_sync_snapshot_v1', JSON.stringify(state));
      } catch (e) {}
      saveState({ skipDirty: true });

      if (showToast && (manual || added > 0 || flushed > 0)) {
        const msg = (added > 0 || flushed > 0)
          ? (hi ? `🔄 ऑटो-सिंक पूर्ण! +${added} नए नोट्स/टिप्स व ${flushed} ऑफ़लाइन अपडेट सुरक्षित!` : `🔄 Auto-synced! +${added} notes/tips & ${flushed} offline updates snapshotted!`)
          : (hi ? '✅ नोट्स, फॉर्मूला टिप्स व छात्र प्रगति अप-टू-डेट है!' : '✅ Notes, formula tips & student progress are up to date!');
        showToast(msg);
      }
      return { ok: true, added, flushed };
    } catch (err) {
      state.syncMeta.lastStatus = 'error';
      saveState();
      if (manual && showToast) showToast(hi ? 'सिंक नहीं हो सका — ऑफ़लाइन नोट्स उपलब्ध हैं।' : 'Sync unavailable right now — offline notes remain ready.');
      return { ok: false, added: 0 };
    } finally {
      syncInFlight = false;
    }
  }

  function estimateStorageKb() {
    try {
      let bytes = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        bytes += (k ? k.length : 0) + (localStorage.getItem(k) || '').length;
      }
      return Math.max(1, Math.round((bytes * 2) / 1024));
    } catch (e) {
      return 0;
    }
  }

  function packToText(pack, hi) {
    const lang = hi ? 'hi' : 'en';
    const lines = [
      `=== ${pack.title[lang] || pack.title.en} ===`,
      `${pack.desc[lang] || pack.desc.en}`,
      ''
    ];
    pack.sections.forEach((sec) => {
      lines.push(`## ${sec.h[lang] || sec.h.en}`);
      sec.items.forEach((it) => lines.push(`- ${it}`));
      lines.push('');
    });
    lines.push('--- VidyaStreak Offline Study Pack ---');
    return lines.join('\n');
  }

  function packToBodyHtml(pack, hi) {
    const lang = hi ? 'hi' : 'en';
    return `
      <div class="ol-print-pack">
        <h2>${esc(pack.title[lang] || pack.title.en)}</h2>
        <p class="ol-p-desc">${esc(pack.desc[lang] || pack.desc.en)}</p>
        ${pack.sections.map((sec) => `
          <div class="ol-p-sec">
            <h3>${esc(sec.h[lang] || sec.h.en)}</h3>
            <ul>${sec.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
          </div>
        `).join('')}
      </div>
    `;
  }

  function wrapStandaloneHtml(title, innerHtml) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(title)}</title>
<style>
body{font-family:system-ui,-apple-system,'Noto Sans Devanagari',sans-serif;max-width:820px;margin:0 auto;padding:20px;color:#111827;background:#F8FAFC;line-height:1.55;}
.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-bottom:2px solid #4F46E5;padding-bottom:12px;margin-bottom:18px;}
h1{margin:0;font-size:22px;color:#312E81;}
button{background:#4F46E5;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;}
.ol-print-pack,.qbox{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;margin-bottom:14px;page-break-inside:avoid;}
.ol-print-pack h2{margin:0 0 4px;font-size:18px;color:#4F46E5;}
.ol-p-desc{margin:0 0 10px;color:#64748B;font-size:13px;}
.ol-p-sec h3{margin:10px 0 5px;font-size:14.5px;color:#0F172A;}
ul{margin:4px 0 0;padding-left:20px;} li{margin:4px 0;font-size:13.5px;}
.qbox h4{margin:0 0 6px;font-size:14px;} .qbox .ans{color:#059669;font-weight:700;font-size:13px;margin-top:4px;} .qbox .exp{color:#475569;font-size:12.5px;margin-top:3px;}
.foot{text-align:center;color:#94A3B8;font-size:12px;margin-top:20px;}
@media print{.no-print{display:none!important;} body{background:#fff;padding:8px;}}
</style>
</head>
<body>
<div class="top">
  <h1>📚 ${esc(title)}</h1>
  <button class="no-print" onclick="window.print()">🖨️ Print / Save as PDF</button>
</div>
${innerHtml}
<div class="foot">VidyaStreak Offline Study Material • Class 1–12 NCERT / BSEB • Works 100% Offline</div>
</body>
</html>`;
  }

  function isNativeWebViewApk() {
    return location.protocol === 'file:' || !!(root.VidyaPrint && typeof root.VidyaPrint.checkNativeUpdate === 'function');
  }

  function triggerDownload(content, filename, mime, toast, hi) {
    if (isNativeWebViewApk()) {
      copyText(
        content,
        toast,
        hi
          ? `📋 Android ऐप में फ़ाइल सेव करने के लिए Print/PDF इस्तेमाल करें — ${filename} की सामग्री कॉपी हो गई!`
          : `📋 Copied ${filename} to clipboard! (Use Print/PDF button to save as PDF on Android)`,
        hi
      );
      return true;
    }
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 600);
      if (toast) toast(hi ? `✅ डाउनलोड शुरू: ${filename}` : `✅ Downloaded: ${filename}`);
      return true;
    } catch (e) {
      copyText(content, toast, hi ? '📋 सामग्री क्लिपबोर्ड पर कॉपी हो गई!' : '📋 Copied content to clipboard!', hi);
      return false;
    }
  }

  function copyText(text, toast, okMsg, hi) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast && toast(okMsg)).catch(() => toast && toast(okMsg));
      return;
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      if (toast) toast(okMsg);
    } catch (e) {
      if (toast) toast(hi ? 'कृपया मैन्युअल कॉपी करें।' : 'Please copy manually.');
    }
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
      seen.add(q.id);
      out.push(q);
    }
    return out;
  }

  function buildRevisionBooklet(kind, cls, sub, state, hi) {
    const lang = hi ? 'hi' : 'en';
    const allObj = gatherObjBank(state);
    const allSubj = root.VIDYA_BSEB_FEATURES ? root.VIDYA_BSEB_FEATURES.getSubjBank(state) : [];
    let qs = [];
    let ss = [];
    let title = '';

    if (kind === 'all_notes') {
      title = hi ? 'VidyaStreak सभी विषय सूत्र व नोट्स बुकलेट' : 'VidyaStreak All-Subjects Notes & Formulas Booklet';
      const allP = getAllPacks(state);
      const html = allP.map((p) => packToBodyHtml(p, hi)).join('');
      const txt = allP.map((p) => packToText(p, hi)).join('\n\n');
      return { title, html, txt, filename: 'VidyaStreak-All-Notes' };
    }
    if (kind === 'guess2027') {
      title = hi ? 'BSEB 2027 सुपर गेस व PYQ पैक' : 'BSEB 2027 Super Guess & PYQ Pack';
      qs = allObj.filter((q) => q.super2027 || q.guess2027 || q.pred2027 || q.pyqUpdate).slice(0, 60);
      ss = allSubj.filter((s) => s.super2027 || s.guess2027).slice(0, 15);
    } else if (kind === 'saved_qs') {
      title = hi ? 'मेरे बुकमार्क व गलत प्रश्न पैक' : 'My Bookmarks & Wrong Questions Pack';
      const idSet = new Set([].concat(state.bookmarks || []).concat(state.wrongPool || []));
      qs = allObj.filter((q) => idSet.has(q.id));
      Object.values(state.cachedQuestions || {}).forEach((q) => {
        if (q && idSet.has(q.id) && !qs.some((x) => x.id === q.id)) qs.push(q);
      });
    } else {
      title = hi ? `कक्षा ${cls} रिवीज़न पैक (${sub === 'all' ? 'सभी विषय' : sub})` : `Class ${cls} Revision Pack (${sub === 'all' ? 'All Subjects' : sub})`;
      const band = cls <= 2 ? '1-2' : cls <= 5 ? '3-5' : cls <= 8 ? '6-8' : cls <= 10 ? '9-10' : '11-12';
      qs = allObj.filter((q) => {
        const subOk = sub === 'all' || q.subject === sub;
        const clsOk = q.examClass ? (cls <= 10 ? Number(q.examClass) === 10 || cls >= 8 : Number(q.examClass) === 12) : (!q.bands || q.bands.includes(band));
        return subOk && clsOk;
      }).slice(0, 50);
      ss = allSubj.filter((s) => (sub === 'all' || s.subject === sub) && (!s.examClass || Math.abs(Number(s.examClass) - cls) <= 2)).slice(0, 12);
    }

    const keys = ['A', 'B', 'C', 'D'];
    let html = '';
    let txtLines = [`=== ${title} ===`, `Total MCQ: ${qs.length} | Subjective: ${ss.length}`, ''];

    qs.forEach((q, idx) => {
      const qt = q.q?.[lang] || q.q?.en || '';
      const opts = (q.opts?.[lang] || q.opts?.en) || [];
      const ans = opts[q.ans] || '';
      const exp = q.exp?.[lang] || q.exp?.en || '';
      html += `<div class="qbox"><h4>Q${idx + 1}. ${esc(qt)}</h4><div>${opts.map((o, i) => `<div><b>${keys[i]}.</b> ${esc(o)}</div>`).join('')}</div><div class="ans">✓ ${hi ? 'उत्तर:' : 'Ans:'} ${esc(keys[q.ans] || '')}) ${esc(ans)}</div>${exp ? `<div class="exp">${esc(exp)}</div>` : ''}</div>`;
      txtLines.push(`Q${idx + 1}. ${qt}`);
      opts.forEach((o, i) => txtLines.push(`  ${keys[i]}. ${o}`));
      txtLines.push(`  Ans: ${keys[q.ans] || ''}) ${ans}`);
      if (exp) txtLines.push(`  Note: ${exp}`);
      txtLines.push('');
    });

    if (ss.length) {
      html += `<h2>📝 ${hi ? 'लिखित प्रश्न व आदर्श उत्तर' : 'Subjective Questions & Model Answers'}</h2>`;
      txtLines.push('--- Subjective Questions ---');
      ss.forEach((s, idx) => {
        const qt = s.q?.[lang] || s.q?.en || '';
        const at = s.a?.[lang] || s.a?.en || '';
        html += `<div class="qbox"><h4>S${idx + 1}. (${esc(s.marks || 2)} Marks) ${esc(qt)}</h4><div class="exp">${esc(at)}</div></div>`;
        txtLines.push(`S${idx + 1}. (${s.marks || 2}m) ${qt}\nAns: ${at}\n`);
      });
    }

    if (!qs.length && !ss.length) {
      html = `<div class="qbox">${hi ? 'इस चयन में अभी कोई प्रश्न नहीं मिला। दूसरा विषय/कक्षा चुनें।' : 'No matching items found for this selection. Try another class or subject.'}</div>`;
    }

    return {
      title,
      html,
      txt: txtLines.join('\n'),
      filename: `VidyaStreak-${kind}-C${cls}-${sub}`
    };
  }

  function openOfflineHub(ctx, startTab) {
    const { state, saveState, showToast, playTone, applyThemeAndLang } = ctx;
    const hi = state.lang === 'hi';
    ensureOfflineState(state);

    let ov = document.getElementById('offlineOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'offlineOverlay';
      ov.className = 'quiz-overlay ol-overlay';
      document.body.appendChild(ov);
    }

    let tab = startTab || 'notes'; // notes | downloads | saved | mode | read
    let subFilter = 'all';
    let query = '';
    let activePackId = null;
    let fontScale = 1;
    let dlCls = state.selectedClass || 10;
    let dlSub = 'all';

    const close = () => {
      ov.classList.remove('open');
      if (ctx.renderActiveTab) ctx.renderActiveTab();
    };

    const printHtml = (title, innerHtml) => {
      if (root.VIDYA_BSEB_FEATURES && typeof root.VIDYA_BSEB_FEATURES.openPrintPreviewModal === 'function') {
        root.VIDYA_BSEB_FEATURES.openPrintPreviewModal(innerHtml, title, state, showToast);
      } else {
        triggerDownload(wrapStandaloneHtml(title, innerHtml), `${title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40)}.html`, 'text/html;charset=utf-8', showToast, hi);
      }
    };

    const renderPackCard = (p) => {
      const lang = hi ? 'hi' : 'en';
      const isSaved = state.offlinePacks.includes(p.id);
      const isRev = state.revisedPacks.includes(p.id);
      return `
        <div class="card ol-pack-card" style="border-left:4px solid ${p.color};">
          <div class="ol-pack-top">
            <div class="ol-pack-ico" style="background:${p.color}1a;color:${p.color};">${p.icon}</div>
            <div style="min-width:0;flex:1;">
              <div class="ol-pack-tags">
                <span class="q-tag" style="background:${p.color}18;color:${p.color};">${esc(p.type[lang])}</span>
                ${p.synced ? `<span class="q-tag" style="background:var(--primary-soft);color:var(--primary);">🌐 ${hi ? 'सिंक' : 'Synced'}</span>` : ''}
                ${isSaved ? `<span class="q-tag" style="background:var(--success-soft);color:var(--success);">⬇ ${hi ? 'ऑफ़लाइन सेव' : 'Saved'}</span>` : ''}
                ${isRev ? `<span class="q-tag">✓ ${hi ? 'पढ़ लिया' : 'Revised'}</span>` : ''}
              </div>
              <div class="ol-pack-title">${esc(p.title[lang])}</div>
              <div class="ol-pack-desc">${esc(p.desc[lang])}</div>
            </div>
          </div>
          <div class="flex-row flex-wrap mt-8">
            <button type="button" class="btn btn-primary btn-sm" data-ol-read="${p.id}">📖 ${hi ? 'पढ़ें' : 'Read'}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-ol-save="${p.id}">${isSaved ? '✓ ' + (hi ? 'सेव है' : 'Saved') : '⬇ ' + (hi ? 'सेव करें' : 'Save')}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-ol-dlhtml="${p.id}">📄 HTML</button>
            <button type="button" class="btn btn-secondary btn-sm" data-ol-print="${p.id}">🖨 PDF</button>
          </div>
        </div>
      `;
    };

    const renderNotes = () => {
      const lang = hi ? 'hi' : 'en';
      const q = query.trim().toLowerCase();
      const allPacks = getAllPacks(state);
      const filtered = allPacks.filter((p) => {
        if (subFilter !== 'all' && p.subject !== subFilter) return false;
        if (!q) return true;
        const blob = `${p.title.en} ${p.title.hi} ${p.desc.en} ${p.desc.hi} ${p.sections.map((s) => `${s.h.en} ${s.h.hi} ${s.items.join(' ')}`).join(' ')}`.toLowerCase();
        return blob.includes(q);
      });
      const tips = getAllTips(state).filter((t) => subFilter === 'all' || t.subject === subFilter);
      const subBtns = [
        ['all', hi ? 'सभी' : 'All'],
        ['math', hi ? 'गणित' : 'Math'],
        ['physics', hi ? 'भौतिकी' : 'Physics'],
        ['chemistry', hi ? 'रसायन' : 'Chem'],
        ['biology', hi ? 'जीव' : 'Bio'],
        ['hindi', hi ? 'हिंदी' : 'Hindi'],
        ['english', hi ? 'अंग्रेज़ी' : 'Eng'],
        ['gk', hi ? 'GK/SST' : 'GK/SST'],
        ['sanskrit', hi ? 'संस्कृत' : 'Sanskrit']
      ];
      return `
        <div class="ol-hero">
          <div class="ol-hero-badge">📚 ${hi ? '100% ऑफ़लाइन स्टडी मटेरियल' : '100% OFFLINE STUDY MATERIAL'}</div>
          <h3>${hi ? 'नोट्स, सूत्र टिप्स व डाउनलोड लाइब्रेरी' : 'Notes, Formula Tips & Offline Packs'}</h3>
          <p>${hi ? 'ऑनलाइन आते ही नए नोट्स व फॉर्मूला टिप्स अपने आप सिंक हो जाते हैं — और बिना इंटरनेट भी चलते हैं!' : 'New notes & formula tips auto-sync when online, and stay ready offline anytime!'}</p>
        </div>

        <div class="ol-sync-bar">
          <div class="ol-sync-txt">
            <strong>${navigator.onLine && !state.offlineMode ? '🔄' : '📴'} ${hi ? 'सिंक स्थिति:' : 'Sync:'}</strong>
            <span>${esc(formatSyncTime(state.syncMeta?.lastSyncTs, hi))}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="olSyncNowTopBtn">🔄 ${hi ? 'सिंक करें' : 'Sync Now'}</button>
        </div>

        ${tips.length ? `
          <div class="section-head" style="margin:6px 0 8px;">
            <div class="section-title" style="font-size:14px;">⚡ ${hi ? 'फॉर्मूला टिप्स व शॉर्ट ट्रिक्स' : 'Formula Tips & Shortcuts'}</div>
            <div class="section-sub">${tips.length} ${hi ? 'टिप्स' : 'tips'}</div>
          </div>
          <div class="ol-tips-strip">
            ${tips.map((t) => `
              <div class="ol-tip-card">
                <div class="ol-tip-top">
                  <span class="q-tag" style="background:var(--warning-soft);color:var(--warning);">${t.synced ? '🌐 ' : '⚡ '}${esc(t.tag[lang] || t.tag.en)}</span>
                  <button type="button" class="text-link-btn" data-ol-copytip="${esc(t.id)}">📋</button>
                </div>
                <strong>${esc(t.title[lang] || t.title.en)}</strong>
                <p>${esc(t.body[lang] || t.body.en)}</p>
              </div>
            `).join('')}
          </div>` : ''}

        <input type="text" class="asgn-input" id="olSearchInp" value="${esc(query)}" placeholder="${hi ? '🔎 सूत्र या टॉपिक खोजें (जैसे: Ohm, संधि, Tense, pH)...' : '🔎 Search notes (e.g. Ohm, Tense, pH, Trigonometry)...'}" />
        <div class="ol-sub-strip">
          ${subBtns.map(([k, l]) => `<button type="button" class="asgn-chip ${subFilter === k ? 'active' : ''}" data-ol-sub="${k}">${l}</button>`).join('')}
        </div>

        <div class="ol-pack-list">
          ${filtered.map(renderPackCard).join('') || `<div class="card empty-state">${hi ? 'कोई नोट नहीं मिला।' : 'No matching notes found.'}</div>`}
        </div>
      `;
    };

    const renderReader = () => {
      const p = getAllPacks(state).find((x) => x.id === activePackId);
      if (!p) { tab = 'notes'; return renderNotes(); }
      const lang = hi ? 'hi' : 'en';
      const isSaved = state.offlinePacks.includes(p.id);
      const isRev = state.revisedPacks.includes(p.id);
      return `
        <div class="card ol-reader-bar">
          <button type="button" class="btn btn-secondary btn-sm" id="olBackNotesBtn">← ${hi ? 'वापस' : 'Back'}</button>
          <div class="flex-row" style="gap:6px;">
            <button type="button" class="btn btn-secondary btn-sm" id="olFontDecBtn">A-</button>
            <button type="button" class="btn btn-secondary btn-sm" id="olFontIncBtn">A+</button>
            <button type="button" class="btn btn-secondary btn-sm" id="olRevBtn">${isRev ? '✓' : '○'} ${hi ? 'पढ़ लिया' : 'Revised'}</button>
          </div>
        </div>
        <div class="card ol-reader-card" style="font-size:${(fontScale * 14).toFixed(1)}px;">
          <div class="ol-pack-tags" style="margin-bottom:6px;">
            <span class="q-tag" style="background:${p.color}18;color:${p.color};">${p.icon} ${esc(p.type[lang])}</span>
          </div>
          <h2 class="ol-reader-title">${esc(p.title[lang])}</h2>
          <p class="ol-reader-sub">${esc(p.desc[lang])}</p>
          ${p.sections.map((sec) => `
            <div class="ol-sec-box">
              <h4>${esc(sec.h[lang])}</h4>
              <ul>${sec.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
            </div>
          `).join('')}
          <div class="flex-row flex-wrap mt-12">
            <button type="button" class="btn btn-primary btn-sm" data-ol-save="${p.id}">${isSaved ? '✓ ' + (hi ? 'ऑफ़लाइन सेव है' : 'Saved Offline') : '⬇ ' + (hi ? 'ऑफ़लाइन सेव करें' : 'Save Offline')}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-ol-dlhtml="${p.id}">📄 HTML</button>
            <button type="button" class="btn btn-secondary btn-sm" data-ol-dltxt="${p.id}">📝 TXT</button>
            <button type="button" class="btn btn-secondary btn-sm" data-ol-print="${p.id}">🖨 PDF</button>
            <button type="button" class="btn btn-secondary btn-sm" data-ol-copy="${p.id}">📋 ${hi ? 'कॉपी' : 'Copy'}</button>
            ${p.subject !== 'sanskrit' && ctx.startQuiz ? `<button type="button" class="btn btn-secondary btn-sm" id="olPracticeSubBtn">🎯 ${hi ? 'क्विज़ शुरू करें' : 'Practice Quiz'}</button>` : ''}
          </div>
        </div>
      `;
    };

    const renderDownloads = () => {
      const objCnt = gatherObjBank(state).length;
      const savedQsCnt = new Set([].concat(state.bookmarks || []).concat(state.wrongPool || [])).size;
      return `
        <div class="ol-hero dl">
          <div class="ol-hero-badge">⬇ ${hi ? 'ऑफ़लाइन डाउनलोड सेंटर' : 'OFFLINE DOWNLOAD CENTER'}</div>
          <h3>${hi ? 'बुकलेट, प्रश्न बैंक व बैकअप डाउनलोड करें' : 'Download Study Packs & Question Banks'}</h3>
          <p>${hi ? 'PDF (Print), HTML बुकलेट, हल्की TXT फ़ाइल या पूरा JSON बैकअप एक टैप में सेव करें।' : 'Export offline-ready HTML booklets, printable PDFs, lightweight TXT notes, or full JSON backup.'}</p>
        </div>

        <div class="card asgn-form-card mb-10">
          <div style="font-weight:900;font-size:14.2px;margin-bottom:4px;">📘 ${hi ? '1. सभी विषय सूत्र व नोट्स मेगा बुकलेट' : '1. All-Subjects Formula & Notes Booklet'}</div>
          <div style="font-size:12px;color:var(--text-3);margin-bottom:9px;">${STUDY_PACKS.length} ${hi ? 'विषय • एक ही ऑफ़लाइन फ़ाइल' : 'subjects combined in 1 offline file'}</div>
          <div class="flex-row flex-wrap">
            <button type="button" class="btn btn-primary btn-sm" data-dl="all_notes:html">📄 HTML</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl="all_notes:txt">📝 TXT</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl="all_notes:pdf">🖨 Print / PDF</button>
          </div>
        </div>

        <div class="card asgn-form-card mb-10">
          <div style="font-weight:900;font-size:14.2px;margin-bottom:6px;">🎯 ${hi ? '2. कस्टम कक्षा रिवीज़न पैक डाउनलोड' : '2. Custom Class Revision Pack'}</div>
          <div class="asgn-grid-2" style="margin-bottom:8px;">
            <select class="asgn-select" id="olDlClsSel">
              ${Array.from({ length: 12 }, (_, i) => i + 1).map((c) => `<option value="${c}" ${Number(dlCls) === c ? 'selected' : ''}>${hi ? `कक्षा ${c}` : `Class ${c}`}</option>`).join('')}
            </select>
            <select class="asgn-select" id="olDlSubSel">
              ${[['all', hi ? 'सभी विषय' : 'All'], ['math', 'Math'], ['physics', 'Physics'], ['chemistry', 'Chemistry'], ['biology', 'Biology'], ['gk', 'Social/GK'], ['hindi', 'Hindi'], ['english', 'English'], ['sanskrit', 'Sanskrit']]
                .map(([v, l]) => `<option value="${v}" ${dlSub === v ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div class="flex-row flex-wrap">
            <button type="button" class="btn btn-primary btn-sm" data-dl="class_pack:html">📄 HTML</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl="class_pack:txt">📝 TXT</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl="class_pack:pdf">🖨 Print / PDF</button>
          </div>
        </div>

        <div class="card asgn-form-card mb-10">
          <div style="font-weight:900;font-size:14.2px;margin-bottom:4px;">🔥 ${hi ? '3. BSEB 2027 सुपर गेस व PYQ पैक' : '3. BSEB 2027 Super Guess & PYQ Pack'}</div>
          <div style="font-size:12px;color:var(--text-3);margin-bottom:9px;">${objCnt}+ ${hi ? 'उपलब्ध प्रश्न बैंक से मुख्य गेस प्रश्न' : 'curated high-yield questions with answers'}</div>
          <div class="flex-row flex-wrap">
            <button type="button" class="btn btn-primary btn-sm" data-dl="guess2027:html">📄 HTML</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl="guess2027:txt">📝 TXT</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl="guess2027:pdf">🖨 Print / PDF</button>
          </div>
        </div>

        <div class="card asgn-form-card mb-10">
          <div style="font-weight:900;font-size:14.2px;margin-bottom:4px;">⭐ ${hi ? '4. मेरे बुकमार्क व गलत प्रश्न पैक' : '4. My Bookmarks & Wrong Qs Pack'}</div>
          <div style="font-size:12px;color:var(--text-3);margin-bottom:9px;">${savedQsCnt} ${hi ? 'सेव/गलत प्रश्न' : 'saved or mistake questions'}</div>
          <div class="flex-row flex-wrap">
            <button type="button" class="btn btn-primary btn-sm" data-dl="saved_qs:html">📄 HTML</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl="saved_qs:txt">📝 TXT</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl="saved_qs:pdf">🖨 Print / PDF</button>
          </div>
        </div>

        <div class="card asgn-form-card">
          <div style="font-weight:900;font-size:14.2px;margin-bottom:4px;">💾 ${hi ? '5. पूरा ऐप प्रोग्रेस बैकअप (.json)' : '5. Full App Progress Backup (.json)'}</div>
          <div style="font-size:12px;color:var(--text-3);margin-bottom:9px;">${hi ? 'स्ट्रीक, XP, बुकमार्क, असाइनमेंट और नोट्स फ़ाइल में सेव करें।' : 'Export streaks, XP, bookmarks, assignments & notes to a file.'}</div>
          <div class="flex-row flex-wrap">
            <button type="button" class="btn btn-primary btn-sm" id="olDlBackupBtn">⬇ ${hi ? 'JSON डाउनलोड करें' : 'Download Backup JSON'}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="olOpenPdfHubBtn">📄 ${hi ? 'BSEB पेपर जनरेटर' : 'BSEB Paper Generator'}</button>
          </div>
        </div>
      `;
    };

    const renderSaved = () => {
      const allPacks = getAllPacks(state);
      const savedList = allPacks.filter((p) => state.offlinePacks.includes(p.id));
      const revPct = Math.round((state.revisedPacks.length / Math.max(1, allPacks.length)) * 100);
      return `
        <div class="asgn-stat-strip">
          <div class="asgn-stat-box"><strong class="tabular">${savedList.length}</strong><span>${hi ? 'सेव पैक' : 'Saved Packs'}</span></div>
          <div class="asgn-stat-box"><strong class="tabular">${state.revisedPacks.length}/${allPacks.length}</strong><span>${hi ? 'पढ़ लिए' : 'Revised'}</span></div>
          <div class="asgn-stat-box"><strong class="tabular">${revPct}%</strong><span>${hi ? 'प्रगति' : 'Progress'}</span></div>
        </div>
        ${savedList.length ? `
          <div class="flex-row" style="justify-content:flex-end;margin-bottom:8px;">
            <button type="button" class="btn btn-secondary btn-sm" id="olSaveAllBtn">⬇ ${hi ? `सभी ${allPacks.length} पैक सेव करें` : `Save All ${allPacks.length} Packs`}</button>
          </div>
          ${savedList.map(renderPackCard).join('')}` : `
          <div class="card empty-state">
            ${hi ? 'अभी कोई पैक ऑफ़लाइन सेव नहीं है। सभी नोट्स एक टैप में सेव करें:' : 'No offline packs pinned yet. Save all study packs in one tap:'}
            <div class="mt-12"><button type="button" class="btn btn-primary btn-sm" id="olSaveAllBtn">⬇ ${hi ? `सभी ${allPacks.length} स्टडी पैक ऑफ़लाइन सेव करें` : `Save All ${allPacks.length} Study Packs`}</button></div>
          </div>`}
      `;
    };

    const renderMode = () => {
      const objCnt = gatherObjBank(state).length;
      const subjCnt = root.VIDYA_BSEB_FEATURES ? root.VIDYA_BSEB_FEATURES.getSubjBank(state).length : 0;
      const allPacks = getAllPacks(state);
      const allTips = getAllTips(state);
      const kb = estimateStorageKb();
      const online = navigator.onLine;
      const isApk = location.protocol === 'file:' || !!(root.VidyaPrint && typeof root.VidyaPrint.checkNativeUpdate === 'function');
      return `
        <div class="card asgn-form-card">
          <div class="setting-row" style="padding:4px 0 10px;">
            <div>
              <div style="font-weight:900;font-size:14.5px;">🔄 ${hi ? 'ऑनलाइन आने पर ऑटो-सिंक' : 'Auto-Sync When Online'}</div>
              <div style="font-size:11.8px;color:var(--text-3);margin-top:2px;">
                ${hi
                  ? 'इंटरनेट जुड़ते ही नए नोट्स, फॉर्मूला टिप्स और प्रश्न बैंक अपने आप सिंक होकर ऑफ़लाइन सेव हो जाएँ।'
                  : 'Automatically syncs latest notes, formula tips & question feed for offline use as soon as you go online.'}
              </div>
            </div>
            <button type="button" class="switch ${state.autoSyncEnabled ? 'on' : ''}" id="olAutoSyncToggle" aria-label="Toggle Auto-Sync"></button>
          </div>
          <div class="setting-row" style="padding:10px 0 12px;">
            <div>
              <div style="font-weight:900;font-size:14.5px;">📴 ${hi ? 'ऑफ़लाइन स्टडी मोड (Offline Mode)' : 'Offline Study Mode'}</div>
              <div style="font-size:11.8px;color:var(--text-3);margin-top:2px;">
                ${hi
                  ? 'चालू होने पर बैकग्राउंड अपडेट/इंटरनेट चेक बंद हो जाते हैं — डेटा बचेगा और ऐप तेज़ चलेगा।'
                  : 'Pauses background network & update checks to save data and run purely offline.'}
              </div>
            </div>
            <button type="button" class="switch ${state.offlineMode ? 'on' : ''}" id="olModeToggle" aria-label="Toggle Offline Mode"></button>
          </div>
          <div class="ol-status-pill ${state.offlineMode ? 'off' : 'on'}">
            ${state.offlineMode
              ? (hi ? '📴 ऑफ़लाइन मोड सक्रिय — 0 मोबाइल डेटा उपयोग' : '📴 Offline Mode ACTIVE — zero background data usage')
              : (online ? (hi ? `🟢 ऑनलाइन • अंतिम सिंक: ${esc(formatSyncTime(state.syncMeta?.lastSyncTs, hi))}` : `🟢 Online • Last sync: ${esc(formatSyncTime(state.syncMeta?.lastSyncTs, hi))}`) : (hi ? '🟠 इंटरनेट बंद — ऑफ़लाइन कैश से चल रहा है' : '🟠 No Internet — running smoothly from offline cache'))}
          </div>
          <div class="flex-row flex-wrap mt-12">
            <button type="button" class="btn btn-primary btn-sm" id="olSyncNowModeBtn">🔄 ${hi ? 'अभी सिंक करें (Notes + Tips)' : 'Sync Notes & Tips Now'}</button>
          </div>
        </div>

        <div class="card mt-12">
          <div style="font-weight:900;font-size:14.2px;margin-bottom:10px;">📦 ${hi ? 'ऑफ़लाइन रेडीनेस सारांश' : 'Offline Readiness Summary'}</div>
          <div class="ol-stat-grid">
            <div><strong class="tabular">${objCnt}</strong><span>${hi ? 'ऑब्जेक्टिव प्रश्न' : 'Objective Qs'}</span></div>
            <div><strong class="tabular">${subjCnt}</strong><span>${hi ? 'लिखित प्रश्न' : 'Subjective Qs'}</span></div>
            <div><strong class="tabular">${allPacks.length}</strong><span>${hi ? 'स्टडी नोट्स पैक' : 'Study Packs'}</span></div>
            <div><strong class="tabular">${allTips.length}</strong><span>${hi ? 'फॉर्मूला टिप्स' : 'Formula Tips'}</span></div>
          </div>
          <div style="font-size:12px;color:var(--text-2);margin-top:10px;line-height:1.45;">
            ${hi
              ? `लोकल स्टोरेज: ${kb} KB • पेंडिंग ऑफ़लाइन अपडेट: ${state.syncMeta?.dirtyProgress || 0} • अंतिम स्नैपशॉट: ${esc(formatSyncTime(state.syncMeta?.lastSnapshotTs, hi))}। क्रॉस-डिवाइस ट्रांसफ़र के लिए Download → Backup JSON का उपयोग करें (क्लाउड अकाउंट सिंक के लिए Firestore बाद में जुड़ सकता है)।`
              : `Local storage: ${kb} KB • Pending offline changes: ${state.syncMeta?.dirtyProgress || 0} • Last progress snapshot: ${esc(formatSyncTime(state.syncMeta?.lastSnapshotTs, hi))}. Use Download → Backup JSON to transfer across phones (cross-device cloud sync requires Firestore).`}
          </div>
          <div class="flex-row flex-wrap mt-12">
            <button type="button" class="btn btn-primary btn-sm" id="olSaveAllModeBtn">⬇ ${hi ? `सभी ${allPacks.length} पैक सेव करें` : `Pin All ${allPacks.length} Study Packs`}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="olRestoreSnapBtn">↺ ${hi ? 'स्नैपशॉट रीस्टोर' : 'Restore Snapshot'}</button>
            ${!isApk ? `<button type="button" class="btn btn-secondary btn-sm" id="olCacheRefreshBtn">🔄 ${hi ? 'ऑफ़लाइन कैश रिफ्रेश' : 'Refresh Offline Cache'}</button>` : ''}
          </div>
        </div>
      `;
    };

    const render = () => {
      const showTabs = tab !== 'read';
      let content = '';
      if (tab === 'notes') content = renderNotes();
      else if (tab === 'read') content = renderReader();
      else if (tab === 'downloads') content = renderDownloads();
      else if (tab === 'saved') content = renderSaved();
      else if (tab === 'mode') content = renderMode();

      ov.innerHTML = `
        <div class="quiz-header">
          <button class="icon-btn" id="olCloseBtn" aria-label="Close">✕</button>
          <div class="quiz-header-center">
            <div class="quiz-title-text">📚 ${hi ? 'ऑफ़लाइन स्टडी व डाउनलोड' : 'Offline Study & Downloads'}</div>
            <div class="quiz-prog-text">${state.offlineMode ? (hi ? '📴 ऑफ़लाइन मोड ON' : '📴 Offline Mode ON') : (hi ? 'नोट्स • सूत्र • PDF/HTML/TXT' : 'Notes • Formulas • PDF/HTML/TXT')}</div>
          </div>
          <span class="stat-pill xp tabular">${state.offlinePacks.length}/${getAllPacks(state).length}</span>
        </div>
        ${showTabs ? `
          <div class="asgn-tabs sup-tabs">
            <button type="button" class="${tab === 'notes' ? 'active' : ''}" data-oltab="notes">📖 ${hi ? 'नोट्स' : 'Notes'}</button>
            <button type="button" class="${tab === 'downloads' ? 'active' : ''}" data-oltab="downloads">⬇ ${hi ? 'डाउनलोड' : 'Download'}</button>
            <button type="button" class="${tab === 'saved' ? 'active' : ''}" data-oltab="saved">⭐ ${hi ? 'सेव' : 'Saved'}</button>
            <button type="button" class="${tab === 'mode' ? 'active' : ''}" data-oltab="mode">📴 ${hi ? 'मोड' : 'Mode'}</button>
          </div>` : ''}
        <div class="quiz-scroll" id="olScroll">
          <div class="quiz-inner">${content}</div>
        </div>
      `;

      document.getElementById('olCloseBtn').onclick = close;
      ov.querySelectorAll('[data-oltab]').forEach((b) => {
        b.onclick = () => { tab = b.dataset.oltab; playTone('click'); render(); };
      });

      const doSyncNow = async () => {
        await syncOnlineData(ctx, true);
        render();
      };
      const st1 = document.getElementById('olSyncNowTopBtn');
      if (st1) st1.onclick = doSyncNow;
      const st2 = document.getElementById('olSyncNowModeBtn');
      if (st2) st2.onclick = doSyncNow;
      ov.querySelectorAll('[data-ol-copytip]').forEach((b) => {
        b.onclick = () => {
          const t = getAllTips(state).find((x) => x.id === b.dataset.olCopytip);
          if (t) {
            const lang = hi ? 'hi' : 'en';
            copyText(`${t.title[lang] || t.title.en}\n${t.body[lang] || t.body.en}`, showToast, hi ? 'फॉर्मूला टिप कॉपी हो गई!' : 'Formula tip copied!', hi);
          }
        };
      });
      const ast = document.getElementById('olAutoSyncToggle');
      if (ast) ast.onclick = () => {
        state.autoSyncEnabled = !state.autoSyncEnabled;
        saveState();
        showToast(state.autoSyncEnabled
          ? (hi ? '🔄 ऑटो-सिंक चालू हो गया!' : '🔄 Auto-Sync enabled!')
          : (hi ? '⏸ ऑटो-सिंक रोका गया' : '⏸ Auto-Sync paused'));
        render();
      };

      const si = document.getElementById('olSearchInp');
      if (si) si.oninput = () => {
        query = si.value;
        render();
        const el = document.getElementById('olSearchInp');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
      ov.querySelectorAll('[data-ol-sub]').forEach((b) => { b.onclick = () => { subFilter = b.dataset.olSub; render(); }; });
      ov.querySelectorAll('[data-ol-read]').forEach((b) => {
        b.onclick = () => { activePackId = b.dataset.olRead; tab = 'read'; playTone('click'); render(); };
      });
      ov.querySelectorAll('[data-ol-save]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.olSave;
          if (state.offlinePacks.includes(id)) {
            state.offlinePacks = state.offlinePacks.filter((x) => x !== id);
            showToast(hi ? 'ऑफ़लाइन सेव सूची से हटाया गया' : 'Removed from offline saved');
          } else {
            state.offlinePacks.push(id);
            playTone('correct');
            showToast(hi ? '✅ ऑफ़लाइन पढ़ने के लिए सेव हो गया!' : '✅ Saved for offline reading!');
          }
          saveState();
          render();
        };
      });
      ov.querySelectorAll('[data-ol-dlhtml]').forEach((b) => {
        b.onclick = () => {
          const p = getAllPacks(state).find((x) => x.id === b.dataset.olDlhtml);
          if (!p) return;
          const title = p.title[hi ? 'hi' : 'en'];
          triggerDownload(wrapStandaloneHtml(title, packToBodyHtml(p, hi)), `VidyaStreak-${p.subject}-Notes.html`, 'text/html;charset=utf-8', showToast, hi);
        };
      });
      ov.querySelectorAll('[data-ol-dltxt]').forEach((b) => {
        b.onclick = () => {
          const p = getAllPacks(state).find((x) => x.id === b.dataset.olDltxt);
          if (!p) return;
          triggerDownload(packToText(p, hi), `VidyaStreak-${p.subject}-Notes.txt`, 'text/plain;charset=utf-8', showToast, hi);
        };
      });
      ov.querySelectorAll('[data-ol-print]').forEach((b) => {
        b.onclick = () => {
          const p = getAllPacks(state).find((x) => x.id === b.dataset.olPrint);
          if (!p) return;
          printHtml(p.title[hi ? 'hi' : 'en'], packToBodyHtml(p, hi));
        };
      });
      ov.querySelectorAll('[data-ol-copy]').forEach((b) => {
        b.onclick = () => {
          const p = getAllPacks(state).find((x) => x.id === b.dataset.olCopy);
          if (p) copyText(packToText(p, hi), showToast, hi ? 'नोट्स कॉपी हो गए!' : 'Notes copied!', hi);
        };
      });

      // Reader bindings
      const bn = document.getElementById('olBackNotesBtn');
      if (bn) bn.onclick = () => { tab = 'notes'; render(); };
      const fd = document.getElementById('olFontDecBtn');
      if (fd) fd.onclick = () => { fontScale = Math.max(0.85, fontScale - 0.1); render(); };
      const fi = document.getElementById('olFontIncBtn');
      if (fi) fi.onclick = () => { fontScale = Math.min(1.4, fontScale + 0.1); render(); };
      const rb = document.getElementById('olRevBtn');
      if (rb) rb.onclick = () => {
        if (!activePackId) return;
        if (state.revisedPacks.includes(activePackId)) state.revisedPacks = state.revisedPacks.filter((x) => x !== activePackId);
        else { state.revisedPacks.push(activePackId); playTone('correct'); }
        saveState(); render();
      };
      const prq = document.getElementById('olPracticeSubBtn');
      if (prq) prq.onclick = () => {
        const p = getAllPacks(state).find((x) => x.id === activePackId);
        if (p && ctx.startQuiz) {
          close();
          ctx.startQuiz({ type: 'subject', subjectId: p.subject, cls: state.selectedClass || 10, count: 10, mode: 'practice' });
        }
      };

      // Download Center bindings
      const dc = document.getElementById('olDlClsSel');
      if (dc) dc.onchange = () => { dlCls = Number(dc.value); };
      const ds = document.getElementById('olDlSubSel');
      if (ds) ds.onchange = () => { dlSub = ds.value; };
      ov.querySelectorAll('[data-dl]').forEach((b) => {
        b.onclick = () => {
          const [kind, fmt] = b.dataset.dl.split(':');
          const bk = buildRevisionBooklet(kind, dlCls, dlSub, state, hi);
          if (fmt === 'html') triggerDownload(wrapStandaloneHtml(bk.title, bk.html), `${bk.filename}.html`, 'text/html;charset=utf-8', showToast, hi);
          else if (fmt === 'txt') triggerDownload(bk.txt, `${bk.filename}.txt`, 'text/plain;charset=utf-8', showToast, hi);
          else printHtml(bk.title, bk.html);
        };
      });
      const dbk = document.getElementById('olDlBackupBtn');
      if (dbk) dbk.onclick = () => {
        const dt = new Date().toISOString().slice(0, 10);
        triggerDownload(JSON.stringify(state), `VidyaStreak-Backup-${dt}.json`, 'application/json;charset=utf-8', showToast, hi);
      };
      const oph = document.getElementById('olOpenPdfHubBtn');
      if (oph) oph.onclick = () => {
        close();
        if (root.VIDYA_BSEB_FEATURES) root.VIDYA_BSEB_FEATURES.openHubSubTab('pdf');
        if (ctx.goTab) ctx.goTab('bseb');
      };

      // Saved & Mode bindings
      const saveAll = () => {
        const all = getAllPacks(state);
        state.offlinePacks = all.map((p) => p.id);
        saveState();
        playTone('correct');
        showToast(hi ? `✅ सभी ${all.length} स्टडी पैक ऑफ़लाइन सेव हो गए!` : `✅ All ${all.length} study packs saved offline!`);
        render();
      };
      const sa1 = document.getElementById('olSaveAllBtn');
      if (sa1) sa1.onclick = saveAll;
      const sa2 = document.getElementById('olSaveAllModeBtn');
      if (sa2) sa2.onclick = saveAll;
      let snapConfirm = false;
      const rsBtn = document.getElementById('olRestoreSnapBtn');
      if (rsBtn) rsBtn.onclick = () => {
        let raw = null;
        try { raw = localStorage.getItem('vidyastreak_sync_snapshot_v1'); } catch (e) {}
        if (!raw) {
          showToast(hi ? 'अभी कोई स्नैपशॉट सेव नहीं है — पहले "Sync Now" दबाएँ।' : 'No snapshot saved yet — tap "Sync Now" first.');
          return;
        }
        if (!snapConfirm) {
          snapConfirm = true;
          rsBtn.textContent = hi ? 'पक्का रीस्टोर करें?' : 'Confirm Restore?';
          return;
        }
        if (ctx.restoreStateFromJson && ctx.restoreStateFromJson(raw)) {
          snapConfirm = false;
          playTone('correct');
          showToast(hi ? '✅ प्रगति स्नैपशॉट से रीस्टोर हो गई!' : '✅ Progress restored from snapshot!');
          render();
        } else {
          showToast(hi ? 'स्नैपशॉट रीस्टोर नहीं हो सका।' : 'Could not restore snapshot.');
        }
      };

      const mt = document.getElementById('olModeToggle');
      if (mt) mt.onclick = () => {
        state.offlineMode = !state.offlineMode;
        saveState();
        if (applyThemeAndLang) applyThemeAndLang();
        playTone('click');
        showToast(state.offlineMode
          ? (hi ? '📴 ऑफ़लाइन मोड चालू हो गया!' : '📴 Offline Mode enabled!')
          : (hi ? '🌐 ऑनलाइन सिंक चालू हो गया!' : '🌐 Online sync enabled!'));
        render();
      };

      const cr = document.getElementById('olCacheRefreshBtn');
      if (cr) cr.onclick = async () => {
        try {
          if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg) await reg.update();
          }
          if (window.caches && caches.open) {
            const cache = await caches.open('vidyastreak-offline-manual');
            await cache.addAll(['./index.html', './manifest.webmanifest', './icon-192.png']).catch(() => {});
          }
          playTone('correct');
          showToast(hi ? '✅ ऑफ़लाइन कैश अपडेट हो गया!' : '✅ Offline cache refreshed!');
        } catch (e) {
          showToast(hi ? 'कैश रिफ्रेश के लिए इंटरनेट चाहिए।' : 'Internet needed to refresh cache.');
        }
      };
    };

    ov.classList.add('open');
    render();
  }

  root.VIDYA_OFFLINE = {
    STUDY_PACKS,
    BUILTIN_TIPS,
    getAllPacks,
    getAllTips,
    syncOnlineData,
    openOfflineHub
  };
})(typeof window !== 'undefined' ? window : globalThis);
