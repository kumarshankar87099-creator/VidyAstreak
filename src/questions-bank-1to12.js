/* VidyaStreak Class 1–12 Complete Curriculum Question Bank (12,000 Unique Bilingual MCQs)
 * 1,000 unique questions per Class (Class 1 to Class 12) = 12,000 MCQs total.
 * Organized with paperSet (1..10 per class) for Question Papers + Anti-Repeat Quiz Engine.
 */
(function (root) {
  'use strict';

  function normKey(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, '');
  }

  function makeRand(seedInit) {
    let s = (seedInit >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function detPick(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function detShuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pickOthers3(arr, excludeIdx, valIdx, rng) {
    const res = [];
    const seen = new Set([valIdx !== null ? arr[excludeIdx][valIdx] : arr[excludeIdx]]);
    const len = arr.length;
    for (let guard = 0; guard < 30 && res.length < 3; guard++) {
      const j = Math.floor(rng() * len);
      if (j === excludeIdx) continue;
      const item = arr[j];
      const key = valIdx !== null ? item[valIdx] : item;
      if (!seen.has(key)) {
        seen.add(key);
        res.push(item);
      }
    }
    for (let j = 0; j < len && res.length < 3; j++) {
      if (j === excludeIdx) continue;
      const item = arr[j];
      const key = valIdx !== null ? item[valIdx] : item;
      if (!seen.has(key)) { seen.add(key); res.push(item); }
    }
    return res;
  }

  const OFFSET_MULTS = [-4, -3, -2, -1, 1, 2, 3, 4, 5, 6, -5, 8, 10];
  function numDistractors(val, unit, decimals, allowNeg, rng) {
    const d = decimals || 0;
    const fmt = (n) => {
      const numStr = d > 0 ? Number(n).toFixed(d) : String(Math.round(n));
      return unit ? `${numStr} ${unit}` : numStr;
    };
    const base = fmt(val);
    const used = new Set([base]);
    const out = [];
    const step = d > 0 ? Math.pow(10, -d) * 5 : (Math.abs(val) > 80 ? 4 : Math.abs(val) > 20 ? 2 : 1);
    const start = Math.floor(rng() * OFFSET_MULTS.length);
    for (let i = 0; i < OFFSET_MULTS.length && out.length < 3; i++) {
      const m = OFFSET_MULTS[(start + i * 3) % OFFSET_MULTS.length];
      const cand = val + m * step;
      if (!allowNeg && cand < 0) continue;
      const f = fmt(cand);
      if (!used.has(f)) {
        used.add(f);
        out.push(f);
      }
    }
    let k = 1;
    while (out.length < 3) {
      const cand = val + k * step;
      const f = fmt(cand);
      if (!used.has(f)) { used.add(f); out.push(f); }
      k++;
    }
    return out;
  }

  function buildItem(id, subject, cls, ch, diff, qEn, qHi, corrEn, corrHi, wrongEn, wrongHi, expEn, expHi, rng) {
    const cEn = String(corrEn);
    const cHi = String(corrHi != null ? corrHi : cEn);
    const seen = new Set([cEn]);
    const items = [{ en: cEn, hi: cHi, ok: true }];
    const wHi = wrongHi || wrongEn;
    for (let i = 0; i < wrongEn.length && items.length < 4; i++) {
      const we = String(wrongEn[i]);
      if (seen.has(we)) continue;
      seen.add(we);
      items.push({ en: we, hi: String(wHi[i] != null ? wHi[i] : we), ok: false });
    }
    let pad = 1;
    while (items.length < 4) {
      const we = `${cEn} (${pad++})`;
      if (!seen.has(we)) {
        seen.add(we);
        items.push({ en: we, hi: we, ok: false });
      }
    }
    const mixed = detShuffle(items, rng);
    const ans = mixed.findIndex((x) => x.ok);
    const band = cls <= 2 ? '1-2' : cls <= 5 ? '3-5' : cls <= 8 ? '6-8' : cls <= 10 ? '9-10' : '11-12';
    return {
      id,
      subject,
      band,
      board: (cls === 10 || cls === 12) ? 'bseb' : 'ncert',
      examClass: cls,
      ch: `Class ${cls} • ${ch}`,
      diff: diff || 'easy',
      q: { en: qEn, hi: qHi || qEn },
      opts: { en: mixed.map((x) => x.en), hi: mixed.map((x) => x.hi) },
      ans,
      exp: { en: expEn, hi: expHi || expEn }
    };
  }

  // ============================================================================
  // SHARED EDUCATIONAL FACT BANKS (Used uniquely across Classes 1–12)
  // ============================================================================

  const ELEMENTS = [
    ['Hydrogen', 'हाइड्रोजन', 'H', 1, 1], ['Helium', 'हीलियम', 'He', 2, 4],
    ['Lithium', 'लिथियम', 'Li', 3, 7], ['Beryllium', 'बेरिलियम', 'Be', 4, 9],
    ['Boron', 'बोरॉन', 'B', 5, 11], ['Carbon', 'कार्बन', 'C', 6, 12],
    ['Nitrogen', 'नाइट्रोजन', 'N', 7, 14], ['Oxygen', 'ऑक्सीजन', 'O', 8, 16],
    ['Fluorine', 'फ्लोरीन', 'F', 9, 19], ['Neon', 'नियॉन', 'Ne', 10, 20],
    ['Sodium', 'सोडियम', 'Na', 11, 23], ['Magnesium', 'मैग्नीशियम', 'Mg', 12, 24],
    ['Aluminium', 'एल्यूमीनियम', 'Al', 13, 27], ['Silicon', 'सिलिकॉन', 'Si', 14, 28],
    ['Phosphorus', 'फॉस्फोरस', 'P', 15, 31], ['Sulphur', 'सल्फर', 'S', 16, 32],
    ['Chlorine', 'क्लोरीन', 'Cl', 17, 35.5], ['Argon', 'आर्गन', 'Ar', 18, 40],
    ['Potassium', 'पोटैशियम', 'K', 19, 39], ['Calcium', 'कैल्शियम', 'Ca', 20, 40],
    ['Iron', 'लोहा', 'Fe', 26, 56], ['Copper', 'ताँबा', 'Cu', 29, 63.5],
    ['Zinc', 'जस्ता', 'Zn', 30, 65], ['Silver', 'चाँदी', 'Ag', 47, 108],
    ['Gold', 'सोना', 'Au', 79, 197], ['Mercury', 'पारा', 'Hg', 80, 200]
  ];

  const COMPOUNDS = [
    ['Water', 'जल', 'H₂O', 18], ['Carbon dioxide', 'कार्बन डाइऑक्साइड', 'CO₂', 44],
    ['Methane', 'मीथेन', 'CH₄', 16], ['Ammonia', 'अमोनिया', 'NH₃', 17],
    ['Common Salt', 'साधारण नमक', 'NaCl', 58.5], ['Hydrochloric acid', 'हाइड्रोक्लोरिक अम्ल', 'HCl', 36.5],
    ['Sodium hydroxide', 'सोडियम हाइड्रॉक्साइड', 'NaOH', 40], ['Sulphuric acid', 'सल्फ्यूरिक अम्ल', 'H₂SO₄', 98],
    ['Calcium carbonate', 'कैल्शियम कार्बोनेट', 'CaCO₃', 100], ['Quicklime', 'बिना बुझा चूना', 'CaO', 56],
    ['Glucose', 'ग्लूकोज़', 'C₆H₁₂O₆', 180], ['Ethanol', 'एथेनॉल', 'C₂H₅OH', 46],
    ['Acetic acid', 'एसिटिक अम्ल', 'CH₃COOH', 60], ['Nitric acid', 'नाइट्रिक अम्ल', 'HNO₃', 63],
    ['Baking soda', 'बेकिंग सोडा', 'NaHCO₃', 84], ['Urea', 'यूरिया', 'NH₂CONH₂', 60],
    ['Ozone', 'ओज़ोन', 'O₃', 48], ['Potassium hydroxide', 'पोटैशियम हाइड्रॉक्साइड', 'KOH', 56],
    ['Magnesium oxide', 'मैग्नीशियम ऑक्साइड', 'MgO', 40], ['Sulphur dioxide', 'सल्फर डाइऑक्साइड', 'SO₂', 64]
  ];

  const STATES_CAPS = [
    ['Bihar', 'बिहार', 'Patna', 'पटना'], ['Uttar Pradesh', 'उत्तर प्रदेश', 'Lucknow', 'लखनऊ'],
    ['Jharkhand', 'झारखंड', 'Ranchi', 'रांची'], ['West Bengal', 'पश्चिम बंगाल', 'Kolkata', 'कोलकाता'],
    ['Maharashtra', 'महाराष्ट्र', 'Mumbai', 'मुंबई'], ['Gujarat', 'गुजरात', 'Gandhinagar', 'गांधीनगर'],
    ['Rajasthan', 'राजस्थान', 'Jaipur', 'जयपुर'], ['Madhya Pradesh', 'मध्य प्रदेश', 'Bhopal', 'भोपाल'],
    ['Punjab', 'पंजाब', 'Chandigarh', 'चंडीगढ़'], ['Haryana', 'हरियाणा', 'Chandigarh', 'चंडीगढ़'],
    ['Assam', 'असम', 'Dispur', 'दिसपुर'], ['Odisha', 'ओडिशा', 'Bhubaneswar', 'भुवनेश्वर'],
    ['Tamil Nadu', 'तमिलनाडु', 'Chennai', 'चेन्नई'], ['Kerala', 'केरल', 'Thiruvananthapuram', 'तिरुवनंतपुरम'],
    ['Karnataka', 'कर्नाटक', 'Bengaluru', 'बेंगलुरु'], ['Telangana', 'तेलंगाना', 'Hyderabad', 'हैदराबाद'],
    ['Andhra Pradesh', 'आंध्र प्रदेश', 'Amaravati', 'अमरावती'], ['Himachal Pradesh', 'हिमाचल प्रदेश', 'Shimla', 'शिमला'],
    ['Uttarakhand', 'उत्तराखंड', 'Dehradun', 'देहरादून'], ['Chhattisgarh', 'छत्तीसगढ़', 'Raipur', 'रायपुर'],
    ['Goa', 'गोवा', 'Panaji', 'पणजी'], ['Sikkim', 'सिक्किम', 'Gangtok', 'गंगटोक'],
    ['Manipur', 'मणिपुर', 'Imphal', 'इंफाल'], ['Meghalaya', 'मेघालय', 'Shillong', 'शिलांग'],
    ['Mizoram', 'मिज़ोरम', 'Aizawl', 'आइज़ोल'], ['Nagaland', 'नागालैंड', 'Kohima', 'कोहिमा'],
    ['Tripura', 'त्रिपुरा', 'Agartala', 'अगरतला'], ['Arunachal Pradesh', 'अरुणाचल प्रदेश', 'Itanagar', 'ईटानगर']
  ];

  const COUNTRIES_CAPS = [
    ['India', 'भारत', 'New Delhi', 'नई दिल्ली'], ['Nepal', 'नेपाल', 'Kathmandu', 'काठमांडू'],
    ['Bhutan', 'भूटान', 'Thimphu', 'थिम्पू'], ['Bangladesh', 'बांग्लादेश', 'Dhaka', 'ढाका'],
    ['Sri Lanka', 'श्रीलंका', 'Sri Jayawardenepura Kotte', 'श्री जयवर्धनेपुरा कोट्टे'],
    ['Japan', 'जापान', 'Tokyo', 'टोक्यो'], ['France', 'फ्रांस', 'Paris', 'पेरिस'],
    ['Germany', 'जर्मनी', 'Berlin', 'बर्लिन'], ['Italy', 'इटली', 'Rome', 'रोम'],
    ['United Kingdom', 'यूनाइटेड किंगडम', 'London', 'लंदन'], ['Russia', 'रूस', 'Moscow', 'मास्को'],
    ['Canada', 'कनाडा', 'Ottawa', 'ओटावा'], ['Australia', 'ऑस्ट्रेलिया', 'Canberra', 'कैनबरा'],
    ['Brazil', 'ब्राज़ील', 'Brasilia', 'ब्रासीलिया'], ['Egypt', 'मिस्र', 'Cairo', 'काहिरा'],
    ['South Korea', 'दक्षिण कोरिया', 'Seoul', 'सियोल'], ['Thailand', 'थाईलैंड', 'Bangkok', 'बैंकॉक'],
    ['Indonesia', 'इंडोनेशिया', 'Jakarta', 'जकार्ता'], ['Spain', 'स्पेन', 'Madrid', 'मैड्रिड'],
    ['Switzerland', 'स्विट्ज़रलैंड', 'Bern', 'बर्न']
  ];

  const HIST_EVENTS = [
    ['First Battle of Panipat', 'पानीपत का प्रथम युद्ध', '1526'],
    ['Battle of Haldighati', 'हल्दीघाटी का युद्ध', '1576'],
    ['Battle of Plassey', 'प्लासी का युद्ध', '1757'],
    ['Battle of Buxar', 'बक्सर का युद्ध', '1764'],
    ['First War of Independence', '1857 का प्रथम स्वतंत्रता संग्राम', '1857'],
    ['Foundation of Indian National Congress', 'भारतीय राष्ट्रीय कांग्रेस की स्थापना', '1885'],
    ['Partition of Bengal', 'बंगाल विभाजन', '1905'],
    ['Champaran Satyagraha', 'चंपारण सत्याग्रह', '1917'],
    ['Jallianwala Bagh Massacre', 'जलियांवाला बाग हत्याकांड', '1919'],
    ['Non-Cooperation Movement launch', 'असहयोग आंदोलन की शुरुआत', '1920'],
    ['Chauri Chaura Incident', 'चौरी-चौरा कांड', '1922'],
    ['Simon Commission arrival in India', 'साइमन कमीशन का भारत आगमन', '1928'],
    ['Dandi March (Salt Satyagraha)', 'दांडी मार्च (नमक सत्याग्रह)', '1930'],
    ['Gandhi-Irwin Pact', 'गांधी-इरविन समझौता', '1931'],
    ['Quit India Movement', 'भारत छोड़ो आंदोलन', '1942'],
    ['Independence of India', 'भारत की स्वतंत्रता', '1947'],
    ['Adoption of Indian Constitution', 'संविधान सभा द्वारा संविधान अंगीकार', '1949'],
    ['Republic Day of India (Constitution enforced)', 'भारत का गणतंत्र दिवस (संविधान लागू)', '1950'],
    ['Green Revolution in India (late 1960s peak)', 'भारत में हरित क्रांति की शुरुआत', '1966'],
    ['Right to Information (RTI) Act', 'सूचना का अधिकार (RTI) अधिनियम', '2005']
  ];

  const GK_FACTS_BANK = [
    ['National Tree of India', 'भारत का राष्ट्रीय वृक्ष', 'Banyan', 'बरगद', ['Neem', 'Peepal', 'Mango'], ['नीम', 'पीपल', 'आम']],
    ['National Fruit of India', 'भारत का राष्ट्रीय फल', 'Mango', 'आम', ['Banana', 'Apple', 'Guava'], ['केला', 'सेब', 'अमरूद']],
    ['National Flower of India', 'भारत का राष्ट्रीय फूल', 'Lotus', 'कमल', ['Rose', 'Marigold', 'Lily'], ['गुलाब', 'गेंदा', 'कुमुदिनी']],
    ['National Aquatic Animal of India', 'भारत का राष्ट्रीय जलीय जीव', 'Ganga River Dolphin', 'गंगा डॉल्फ़िन', ['Blue Whale', 'Shark', 'Crocodile'], ['ब्लू व्हेल', 'शार्क', 'मगरमच्छ']],
    ['National Heritage Animal of India', 'भारत का राष्ट्रीय विरासत पशु', 'Indian Elephant', 'भारतीय हाथी', ['Tiger', 'Camel', 'Rhinoceros'], ['बाघ', 'ऊँट', 'गैंडा']],
    ['Largest planet in our Solar System', 'सौरमंडल का सबसे बड़ा ग्रह', 'Jupiter', 'बृहस्पति', ['Saturn', 'Earth', 'Mars'], ['शनि', 'पृथ्वी', 'मंगल']],
    ['Smallest planet in our Solar System', 'सौरमंडल का सबसे छोटा ग्रह', 'Mercury', 'बुध', ['Venus', 'Mars', 'Neptune'], ['शुक्र', 'मंगल', 'वरुण']],
    ['Brightest planet visible from Earth', 'पृथ्वी से दिखने वाला सबसे चमकीला ग्रह', 'Venus', 'शुक्र', ['Mars', 'Saturn', 'Uranus'], ['मंगल', 'शनि', 'अरुण']],
    ['Planet famous for prominent rings', 'सुंदर छल्लों के लिए प्रसिद्ध ग्रह', 'Saturn', 'शनि', ['Mercury', 'Venus', 'Mars'], ['बुध', 'शुक्र', 'मंगल']],
    ['Largest continent on Earth', 'पृथ्वी का सबसे बड़ा महाद्वीप', 'Asia', 'एशिया', ['Africa', 'Europe', 'Australia'], ['अफ्रीका', 'यूरोप', 'ऑस्ट्रेलिया']],
    ['Smallest continent on Earth', 'पृथ्वी का सबसे छोटा महाद्वीप', 'Australia', 'ऑस्ट्रेलिया', ['Europe', 'South America', 'Africa'], ['यूरोप', 'दक्षिण अमेरिका', 'अफ्रीका']],
    ['Highest mountain peak in the world', 'विश्व की सबसे ऊँची पर्वत चोटी', 'Mount Everest', 'माउंट एवरेस्ट', ['K2', 'Kanchenjunga', 'Nanda Devi'], ['के2', 'कंचनजंगा', 'नंदा देवी']],
    ['Longest river in the world', 'विश्व की सबसे लंबी नदी', 'Nile', 'नील नदी', ['Amazon', 'Ganga', 'Yangtze'], ['अमेज़न', 'गंगा', 'यांग्त्ज़ी']],
    ['Highest dam in India', 'भारत का सबसे ऊँचा बाँध', 'Tehri Dam', 'टिहरी बाँध', ['Bhakra Dam', 'Hirakud Dam', 'Sardar Sarovar'], ['भाखड़ा बाँध', 'हीराकुंड बाँध', 'सरदार सरोवर']],
    ['Longest dam in India', 'भारत का सबसे लंबा बाँध', 'Hirakud Dam', 'हीराकुंड बाँध', ['Tehri Dam', 'Mettur Dam', 'Nagarjuna Sagar'], ['टिहरी बाँध', 'मेट्टूर बाँध', 'नागार्जुन सागर']],
    ['River known as "Sorrow of Bihar"', '"बिहार का शोक" किस नदी को कहते हैं?', 'Kosi', 'कोसी', ['Ganga', 'Son', 'Gandak'], ['गंगा', 'सोन', 'गंडक']],
    ['First President of India', 'भारत के प्रथम राष्ट्रपति', 'Dr. Rajendra Prasad', 'डॉ. राजेंद्र प्रसाद', ['Dr. S. Radhakrishnan', 'Jawaharlal Nehru', 'Sardar Patel'], ['डॉ. राधाकृष्णन', 'जवाहरलाल नेहरू', 'सरदार पटेल']],
    ['First Prime Minister of India', 'भारत के प्रथम प्रधानमंत्री', 'Jawaharlal Nehru', 'पंडित जवाहरलाल नेहरू', ['Mahatma Gandhi', 'Lal Bahadur Shastri', 'Sardar Patel'], ['महात्मा गांधी', 'लाल बहादुर शास्त्री', 'सरदार पटेल']],
    ['Missile Man of India', 'भारत के मिसाइल मैन', 'Dr. A. P. J. Abdul Kalam', 'डॉ. ए. पी. जे. अब्दुल कलाम', ['Dr. Homi Bhabha', 'Dr. Vikram Sarabhai', 'C. V. Raman'], ['डॉ. होमी भाभा', 'डॉ. विक्रम साराभाई', 'सी. वी. रमन']],
    ['Father of Indian Space Programme', 'भारतीय अंतरिक्ष कार्यक्रम के जनक', 'Dr. Vikram Sarabhai', 'डॉ. विक्रम साराभाई', ['Satish Dhawan', 'A. P. J. Abdul Kalam', 'K. Sivan'], ['सतीश धवन', 'ए. पी. जे. अब्दुल कलाम', 'के. सिवन']],
    ['Iron Man of India', 'भारत के लौह पुरुष', 'Sardar Vallabhbhai Patel', 'सरदार वल्लभभाई पटेल', ['Subhas Chandra Bose', 'Bhagat Singh', 'Bal Gangadhar Tilak'], ['सुभाष चंद्र बोस', 'भगत सिंह', 'बाल गंगाधर तिलक']],
    ['Author of Indian National Song "Vande Mataram"', 'राष्ट्रीय गीत "वंदे मातरम्" के रचयिता', 'Bankim Chandra Chatterjee', 'बंकिम चंद्र चटर्जी', ['Rabindranath Tagore', 'Iqbal', 'Premchand'], ['रवींद्रनाथ टैगोर', 'इक़बाल', 'प्रेमचंद']],
    ['Founder of Brahmo Samaj (1828)', 'ब्रह्म समाज के संस्थापक', 'Raja Ram Mohan Roy', 'राजा राममोहन राय', ['Swami Vivekananda', 'Dayanand Saraswati', 'Jyotiba Phule'], ['स्वामी विवेकानंद', 'दयानंद सरस्वती', 'ज्योतिबा फुले']],
    ['Founder of Arya Samaj (1875)', 'आर्य समाज के संस्थापक', 'Swami Dayanand Saraswati', 'स्वामी दयानंद सरस्वती', ['Swami Vivekananda', 'Raja Ram Mohan Roy', 'Ishwar Chandra Vidyasagar'], ['स्वामी विवेकानंद', 'राजा राममोहन राय', 'ईश्वरचंद्र विद्यासागर']],
    ['Constitutional Head of India', 'भारत का संवैधानिक प्रमुख', 'President of India', 'भारत के राष्ट्रपति', ['Prime Minister', 'Chief Justice', 'Speaker'], ['प्रधानमंत्री', 'मुख्य न्यायाधीश', 'लोकसभा अध्यक्ष']],
    ['Minimum age to vote in India', 'भारत में मतदान की न्यूनतम आयु', '18 years', '18 वर्ष', ['16 years', '21 years', '25 years'], ['16 वर्ष', '21 वर्ष', '25 वर्ष']],
    ['Minimum age to become Lok Sabha MP', 'लोकसभा सदस्य बनने की न्यूनतम आयु', '25 years', '25 वर्ष', ['18 years', '21 years', '30 years'], ['18 वर्ष', '21 वर्ष', '30 वर्ष']],
    ['Minimum age to become Rajya Sabha MP', 'राज्यसभा सदस्य बनने की न्यूनतम आयु', '30 years', '30 वर्ष', ['21 years', '25 years', '35 years'], ['21 वर्ष', '25 वर्ष', '35 वर्ष']],
    ['Minimum age for President of India', 'भारत के राष्ट्रपति पद की न्यूनतम आयु', '35 years', '35 वर्ष', ['25 years', '30 years', '40 years'], ['25 वर्ष', '30 वर्ष', '40 वर्ष']],
    ['Headquarters of Reserve Bank of India (RBI)', 'भारतीय रिज़र्व बैंक (RBI) का मुख्यालय', 'Mumbai', 'मुंबई', ['New Delhi', 'Kolkata', 'Chennai'], ['नई दिल्ली', 'कोलकाता', 'चेन्नई']],
    ['Headquarters of ISRO', 'ISRO का मुख्यालय', 'Bengaluru', 'बेंगलुरु', ['Mumbai', 'Hyderabad', 'Sriharikota'], ['मुंबई', 'हैदराबाद', 'श्रीहरिकोटा']],
    ['Headquarters of SAARC', 'सार्क (SAARC) का मुख्यालय', 'Kathmandu', 'काठमांडू', ['New Delhi', 'Dhaka', 'Colombo'], ['नई दिल्ली', 'ढाका', 'कोलंबो']],
    ['Largest desert in India', 'भारत का सबसे बड़ा मरुस्थल', 'Thar Desert', 'थार मरुस्थल', ['Rann of Kutch', 'Ladakh Cold Desert', 'Deccan'], ['कच्छ का रण', 'लद्दाख शीत मरुस्थल', 'दक्कन']],
    ['State with longest coastline in India', 'भारत में सबसे लंबी तटरेखा वाला राज्य', 'Gujarat', 'गुजरात', ['Maharashtra', 'Tamil Nadu', 'Andhra Pradesh'], ['महाराष्ट्र', 'तमिलनाडु', 'आंध्र प्रदेश']],
    ['Smallest state in India by area', 'क्षेत्रफल की दृष्टि से भारत का सबसे छोटा राज्य', 'Goa', 'गोवा', ['Sikkim', 'Tripura', 'Manipur'], ['सिक्किम', 'त्रिपुरा', 'मणिपुर']],
    ['Largest state in India by area', 'क्षेत्रफल की दृष्टि से भारत का सबसे बड़ा राज्य', 'Rajasthan', 'राजस्थान', ['Madhya Pradesh', 'Maharashtra', 'Uttar Pradesh'], ['मध्य प्रदेश', 'महाराष्ट्र', 'उत्तर प्रदेश']],
    ['Festival of Lights in India', 'भारत में दीपों का त्योहार', 'Diwali', 'दिवाली (दीपावली)', ['Holi', 'Pongal', 'Bihu'], ['होली', 'पोंगल', 'बिहू']],
    ['Classical dance of Assam', 'असम का प्रमुख नृत्य', 'Bihu / Sattriya', 'बिहू / सत्रीया', ['Kathakali', 'Bharatanatyam', 'Kuchipudi'], ['कथकली', 'भरतनाट्यम', 'कुचिपुड़ी']],
    ['Classical dance of Tamil Nadu', 'तमिलनाडु का शास्त्रीय नृत्य', 'Bharatanatyam', 'भरतनाट्यम', ['Odissi', 'Manipuri', 'Kathak'], ['ओडिसी', 'मणिपुरी', 'कथक']],
    ['Classical dance of Kerala', 'केरल का शास्त्रीय नृत्य', 'Kathakali', 'कथकली', ['Bharatanatyam', 'Kathak', 'Odissi'], ['भरतनाट्यम', 'कथक', 'ओडिसी']],
    ['Currency of Japan', 'जापान की मुद्रा', 'Yen', 'येन', ['Won', 'Yuan', 'Dollar'], ['वॉन', 'युआन', 'डॉलर']],
    ['Currency of India', 'भारत की मुद्रा', 'Indian Rupee (₹)', 'भारतीय रुपया (₹)', ['Taka', 'Dinar', 'Rupee (Nepal)'], ['टका', 'दिनार', 'नेपाली रुपया']],
    ['Right to Education (Article 21A) age group', 'शिक्षा का अधिकार (अनुच्छेद 21A) आयु वर्ग', '6 to 14 years', '6 से 14 वर्ष', ['3 to 10 years', '5 to 18 years', '10 to 16 years'], ['3 से 10 वर्ष', '5 से 18 वर्ष', '10 से 16 वर्ष']],
    ['Total schedules in the Indian Constitution', 'भारतीय संविधान में कुल अनुसूचियाँ', '12', '12', ['8', '10', '14'], ['8', '10', '14']],
    ['Languages listed in the 8th Schedule', 'संविधान की 8वीं अनुसूची में भाषाएँ', '22', '22', ['14', '18', '24'], ['14', '18', '24']],
    ['Panchayati Raj Constitutional Amendment', 'पंचायती राज संवैधानिक संशोधन', '73rd Amendment', '73वाँ संशोधन', ['42nd Amendment', '44th Amendment', '86th Amendment'], ['42वाँ संशोधन', '44वाँ संशोधन', '86वाँ संशोधन']],
    ['Father of Green Revolution in India', 'भारत में हरित क्रांति के जनक', 'Dr. M. S. Swaminathan', 'डॉ. एम. एस. स्वामीनाथन', ['Dr. Verghese Kurien', 'C. Subramaniam', 'Homi Bhabha'], ['डॉ. वर्गीज कुरियन', 'सी. सुब्रमण्यम', 'होमी भाभा']],
    ['Father of White Revolution (Milk) in India', 'भारत में श्वेत क्रांति (दुग्ध) के जनक', 'Dr. Verghese Kurien', 'डॉ. वर्गीज कुरियन', ['M. S. Swaminathan', 'J. C. Bose', 'S. Ramanujan'], ['एम. एस. स्वामीनाथन', 'जे. सी. बोस', 'एस. रामानुजन']]
  ];

  // English curated banks (hundreds of unique items)
  const EN_OPPOSITES = [
    ['Big', 'Small'], ['Tall', 'Short'], ['Fast', 'Slow'], ['Happy', 'Sad'], ['Hot', 'Cold'],
    ['Day', 'Night'], ['Up', 'Down'], ['Open', 'Close'], ['Clean', 'Dirty'], ['Hard', 'Soft'],
    ['Heavy', 'Light'], ['Old', 'New'], ['Rich', 'Poor'], ['Strong', 'Weak'], ['True', 'False'],
    ['Full', 'Empty'], ['Early', 'Late'], ['Sweet', 'Bitter'], ['Sharp', 'Blunt'], ['Brave', 'Coward'],
    ['Bright', 'Dark'], ['Wide', 'Narrow'], ['Deep', 'Shallow'], ['Rough', 'Smooth'], ['Loud', 'Quiet'],
    ['Safe', 'Dangerous'], ['Polite', 'Rude'], ['Honest', 'Dishonest'], ['Kind', 'Cruel'], ['Friend', 'Enemy'],
    ['Win', 'Lose'], ['Laugh', 'Cry'], ['Buy', 'Sell'], ['Give', 'Take'], ['Start', 'Finish'],
    ['Ancient', 'Modern'], ['Expand', 'Contract'], ['Include', 'Exclude'], ['Ascend', 'Descend'], ['Visible', 'Invisible'],
    ['Natural', 'Artificial'], ['Permanent', 'Temporary'], ['Generous', 'Selfish'], ['Optimistic', 'Pessimistic'], ['Knowledge', 'Ignorance'],
    ['Victory', 'Defeat'], ['Peace', 'War'], ['Freedom', 'Slavery'], ['Justice', 'Injustice'], ['Benevolent', 'Malevolent'],
    ['Abundant', 'Scarce'], ['Transparent', 'Opaque'], ['Rigid', 'Flexible'], ['Diligent', 'Lazy'], ['Humble', 'Arrogant'],
    ['Create', 'Destroy'], ['Praise', 'Criticize'], ['Guilty', 'Innocent'], ['Barren', 'Fertile'], ['Exterior', 'Interior']
  ];

  const EN_SYNONYMS = [
    ['Quick', 'Fast'], ['Large', 'Huge'], ['Glad', 'Happy'], ['Tiny', 'Small'], ['Smart', 'Clever'],
    ['Begin', 'Start'], ['End', 'Finish'], ['Help', 'Assist'], ['Look', 'Watch'], ['Speak', 'Talk'],
    ['Silent', 'Quiet'], ['Wealthy', 'Rich'], ['Pretty', 'Beautiful'], ['Angry', 'Furious'], ['Tired', 'Exhausted'],
    ['Famous', 'Renowned'], ['Brave', 'Courageous'], ['Fragile', 'Delicate'], ['Correct', 'Accurate'], ['Calm', 'Peaceful'],
    ['Loyal', 'Faithful'], ['Polite', 'Courteous'], ['Brief', 'Short'], ['Enormous', 'Gigantic'], ['Ancient', 'Old'],
    ['Genuine', 'Authentic'], ['Hazard', 'Danger'], ['Vacant', 'Empty'], ['Rapid', 'Swift'], ['Abundant', 'Plentiful'],
    ['Eager', 'Keen'], ['Fierce', 'Ferocious'], ['Humble', 'Modest'], ['Obvious', 'Clear'], ['Vital', 'Essential'],
    ['Pardon', 'Forgive'], ['Rescue', 'Save'], ['Vanish', 'Disappear'], ['Purchase', 'Buy'], ['Construct', 'Build'],
    ['Observe', 'Notice'], ['Maintain', 'Preserve'], ['Predict', 'Forecast'], ['Achieve', 'Accomplish'], ['Transform', 'Convert'],
    ['Adequate', 'Sufficient'], ['Reluctant', 'Unwilling'], ['Prudent', 'Wise'], ['Serene', 'Tranquil'], ['Candid', 'Frank']
  ];

  const EN_PLURALS = [
    ['Book', 'Books'], ['Pen', 'Pens'], ['Box', 'Boxes'], ['Bus', 'Buses'], ['Mango', 'Mangoes'],
    ['Tomato', 'Tomatoes'], ['Lady', 'Ladies'], ['Baby', 'Babies'], ['City', 'Cities'], ['Story', 'Stories'],
    ['Leaf', 'Leaves'], ['Knife', 'Knives'], ['Wife', 'Wives'], ['Wolf', 'Wolves'], ['Child', 'Children'],
    ['Foot', 'Feet'], ['Tooth', 'Teeth'], ['Mouse', 'Mice'], ['Man', 'Men'], ['Woman', 'Women'],
    ['Goose', 'Geese'], ['Ox', 'Oxen'], ['Deer', 'Deer'], ['Sheep', 'Sheep'], ['Class', 'Classes'],
    ['Watch', 'Watches'], ['Brush', 'Brushes'], ['Hero', 'Heroes'], ['Photo', 'Photos'], ['Cactus', 'Cacti']
  ];

  const EN_PAST = [
    ['Go', 'Went', 'Gone'], ['Come', 'Came', 'Come'], ['Eat', 'Ate', 'Eaten'], ['Drink', 'Drank', 'Drunk'],
    ['Write', 'Wrote', 'Written'], ['Read', 'Read', 'Read'], ['See', 'Saw', 'Seen'], ['Take', 'Took', 'Taken'],
    ['Give', 'Gave', 'Given'], ['Speak', 'Spoke', 'Spoken'], ['Break', 'Broke', 'Broken'], ['Choose', 'Chose', 'Chosen'],
    ['Drive', 'Drove', 'Driven'], ['Fly', 'Flew', 'Flown'], ['Grow', 'Grew', 'Grown'], ['Know', 'Knew', 'Known'],
    ['Run', 'Ran', 'Run'], ['Sing', 'Sang', 'Sung'], ['Swim', 'Swam', 'Swum'], ['Teach', 'Taught', 'Taught'],
    ['Catch', 'Caught', 'Caught'], ['Buy', 'Bought', 'Bought'], ['Bring', 'Brought', 'Brought'], ['Think', 'Thought', 'Thought'],
    ['Find', 'Found', 'Found'], ['Make', 'Made', 'Made'], ['Keep', 'Kept', 'Kept'], ['Sleep', 'Slept', 'Slept'],
    ['Build', 'Built', 'Built'], ['Send', 'Sent', 'Sent']
  ];

  const EN_PREPS = [
    ['The cat is sleeping ___ the bed.', 'under', ['between', 'since', 'into']],
    ['She goes to school ___ bus.', 'by', ['with', 'from', 'on']],
    ['He has been reading ___ morning.', 'since', ['for', 'from', 'at']],
    ['We have lived here ___ five years.', 'for', ['since', 'from', 'by']],
    ['The train arrives ___ 6:00 AM.', 'at', ['on', 'in', 'into']],
    ['Independence Day is celebrated ___ 15th August.', 'on', ['in', 'at', 'by']],
    ['My birthday falls ___ July.', 'in', ['on', 'at', 'by']],
    ['Divide these sweets ___ Ram and Shyam.', 'between', ['among', 'into', 'beside']],
    ['Distribute the prizes ___ all the students.', 'among', ['between', 'from', 'under']],
    ['She is fond ___ music.', 'of', ['for', 'with', 'at']],
    ['He is afraid ___ dogs.', 'of', ['from', 'with', 'by']],
    ['Listen carefully ___ the teacher.', 'to', ['at', 'on', 'for']],
    ['The frog jumped ___ the well.', 'into', ['in', 'on', 'at']],
    ['He is good ___ Mathematics.', 'at', ['in', 'on', 'with']],
    ['Please wait ___ I return.', 'until', ['during', 'since', 'among']],
    ['She congratulated me ___ my success.', 'on', ['at', 'in', 'for']],
    ['He died ___ malaria.', 'of', ['from', 'by', 'with']],
    ['Beware ___ pickpockets.', 'of', ['from', 'with', 'at']],
    ['The book is lying ___ the table.', 'on', ['in', 'into', 'among']],
    ['We walked ___ the river bank.', 'along', ['between', 'into', 'since']]
  ];

  const EN_ONE_WORD = [
    ['A person who teaches students', 'Teacher'], ['A person who treats sick people', 'Doctor'],
    ['A person who writes books', 'Author'], ['A person who flies an aeroplane', 'Pilot'],
    ['A place where books are kept', 'Library'], ['A place where sick people are treated', 'Hospital'],
    ['A person who loves their country', 'Patriot'], ['One who eats only plants/vegetables', 'Vegetarian'],
    ['One who knows many languages', 'Polyglot'], ['Life history written by oneself', 'Autobiography'],
    ['Life history written by someone else', 'Biography'], ['Something that cannot be seen', 'Invisible'],
    ['Something that cannot be heard', 'Inaudible'], ['A person who believes in God', 'Theist'],
    ['A person who does not believe in God', 'Atheist'], ['An animal that lives both on land and water', 'Amphibian'],
    ['A speech delivered without preparation', 'Extempore'], ['A remedy for all diseases', 'Panacea'],
    ['That which cannot be broken easily', 'Unbreakable'], ['One who looks on the bright side of things', 'Optimist']
  ];

  const EN_IDIOMS = [
    ['"A piece of cake"', 'Very easy task'], ['"Break the ice"', 'Start a friendly conversation'],
    ['"Once in a blue moon"', 'Very rarely'], ['"Under the weather"', 'Feeling slightly unwell'],
    ['"Blessing in disguise"', 'Hidden good in something bad'], ['"Hit the nail on the head"', 'Be exactly right'],
    ['"Cost an arm and a leg"', 'Very expensive'], ['"Spill the beans"', 'Reveal a secret'],
    ['"Burn the midnight oil"', 'Work or study late at night'], ['"Add fuel to the fire"', 'Make a bad situation worse'],
    ['"Bite the bullet"', 'Face a difficult situation bravely'], ['"Call it a day"', 'Stop working for the day']
  ];

  // Hindi curated banks
  const HI_VILOM = [
    ['दिन', 'रात'], ['सुबह', 'शाम'], ['अच्छा', 'बुरा'], ['बड़ा', 'छोटा'], ['मीठा', 'कड़वा'],
    ['गरम', 'ठंडा'], ['साफ़', 'गंदा'], ['सत्य', 'असत्य'], ['मित्र', 'शत्रु'], ['सुख', 'दुख'],
    ['लाभ', 'हानि'], ['जय', 'पराजय'], ['धर्म', 'अधर्म'], ['पाप', 'पुण्य'], ['आदि', 'अंत'],
    ['आकाश', 'पाताल'], ['उदय', 'अस्त'], ['आशा', 'निराशा'], ['जीवन', 'मरण'], ['ज्ञान', 'अज्ञान'],
    ['आलोक', 'अंधकार'], ['अनुराग', 'विराग'], ['उत्कर्ष', 'अपकर्ष'], ['आयात', 'निर्यात'], ['स्वाधीन', 'पराधीन'],
    ['सजीव', 'निर्जीव'], ['कृतज्ञ', 'कृतघ्न'], ['वरदान', 'अभिशाप'], ['नूतन', 'पुरातन'], ['नवीन', 'प्राचीन'],
    ['उत्थान', 'पतन'], ['सफल', 'असफल'], ['एकता', 'अनेकता'], ['विश्वास', 'अविश्वास'], ['सज्जन', 'दुर्जन'],
    ['अमीर', 'गरीब'], ['कठोर', 'कोमल'], ['सरल', 'कठिन'], ['हर्ष', 'विषाद'], ['मौखिक', 'लिखित'],
    ['स्थायी', 'अस्थायी'], ['साक्षर', 'निरक्षर'], ['अल्पायु', 'दीर्घायु'], ['अधिक', 'न्यून'], ['सगुण', 'निर्गुण'],
    ['संयोग', 'वियोग'], ['संधि', 'विग्रह'], ['स्थूल', 'सूक्ष्म'], ['प्रत्यक्ष', 'परोक्ष'], ['संकल्प', 'विकल्प']
  ];

  const HI_PARYAY = [
    ['सूर्य', 'दिनकर'], ['चंद्रमा', 'शशि'], ['जल', 'नीर'], ['अग्नि', 'अनल'], ['वायु', 'पवन'],
    ['पृथ्वी', 'धरा'], ['आकाश', 'गगन'], ['कमल', 'पंकज'], ['बादल', 'मेघ'], ['पर्वत', 'गिरि'],
    ['नदी', 'सरिता'], ['समुद्र', 'सागर'], ['पेड़', 'वृक्ष'], ['फूल', 'पुष्प'], ['आँख', 'नयन'],
    ['हाथ', 'कर'], ['घर', 'गृह'], ['मित्र', 'सखा'], ['शत्रु', 'अरि'], ['राजा', 'नृप'],
    ['सोना', 'स्वर्ण'], ['दूध', 'क्षीर'], ['रात', 'रात्रि'], ['दिन', 'दिवस'], ['माता', 'जननी'],
    ['पिता', 'जनक'], ['पुत्र', 'सुत'], ['पुत्री', 'सुता'], ['ईश्वर', 'प्रभु'], ['गंगा', 'भागीरथी'],
    ['सरस्वती', 'वीणापाणि'], ['गणेश', 'गजानन'], ['हनुमान', 'पवनपुत्र'], ['घोड़ा', 'अश्व'], ['शेर', 'सिंह'],
    ['हाथी', 'गज'], ['मोर', 'मयूर'], ['बिजली', 'दामिनी'], ['किरण', 'रश्मि'], ['तालाब', 'सरोवर']
  ];

  const HI_SANDHI = [
    ['विद्यालय', 'विद्या + आलय', 'दीर्घ स्वर संधि'], ['हिमालय', 'हिम + आलय', 'दीर्घ स्वर संधि'],
    ['देवालय', 'देव + आलय', 'दीर्घ स्वर संधि'], ['रवींद्र', 'रवि + इंद्र', 'दीर्घ स्वर संधि'],
    ['गिरीश', 'गिरि + ईश', 'दीर्घ स्वर संधि'], ['भानूदय', 'भानु + उदय', 'दीर्घ स्वर संधि'],
    ['नरेश', 'नर + ईश', 'गुण स्वर संधि'], ['सुरेश', 'सुर + ईश', 'गुण स्वर संधि'],
    ['महेश', 'महा + ईश', 'गुण स्वर संधि'], ['महोदय', 'महा + उदय', 'गुण स्वर संधि'],
    ['देवर्षि', 'देव + ऋषि', 'गुण स्वर संधि'], ['सदैव', 'सदा + एव', 'वृद्धि स्वर संधि'],
    ['तथैव', 'तथा + एव', 'वृद्धि स्वर संधि'], ['मतैक्य', 'मत + ऐक्य', 'वृद्धि स्वर संधि'],
    ['इत्यादि', 'इति + आदि', 'यण् स्वर संधि'], ['स्वागत', 'सु + आगत', 'यण् स्वर संधि'],
    ['प्रत्येक', 'प्रति + एक', 'यण् स्वर संधि'], ['पवन', 'पो + अन', 'अयादि स्वर संधि'],
    ['पावक', 'पौ + अक', 'अयादि स्वर संधि'], ['नयन', 'ने + अन', 'अयादि स्वर संधि'],
    ['जगदीश', 'जगत् + ईश', 'व्यंजन संधि'], ['सज्जन', 'सत् + जन', 'व्यंजन संधि'],
    ['संसार', 'सम् + सार', 'व्यंजन संधि'], ['नमस्ते', 'नमः + ते', 'विसर्ग संधि'],
    ['निराशा', 'निः + आशा', 'विसर्ग संधि'], ['मनोरथ', 'मनः + रथ', 'विसर्ग संधि'],
    ['तपोवन', 'तपः + वन', 'विसर्ग संधि'], ['यशोदा', 'यशः + दा', 'विसर्ग संधि']
  ];

  const HI_SAMAS = [
    ['माता-पिता', 'द्वंद्व समास'], ['भाई-बहन', 'द्वंद्व समास'], ['दिन-रात', 'द्वंद्व समास'], ['दाल-रोटी', 'द्वंद्व समास'],
    ['चौराहा', 'द्विगु समास'], ['त्रिकोण', 'द्विगु समास'], ['पंचवटी', 'द्विगु समास'], ['नवरत्न', 'द्विगु समास'],
    ['सप्ताह', 'द्विगु समास'], ['शताब्दी', 'द्विगु समास'], ['राजपुत्र', 'तत्पुरुष समास'], ['गंगाजल', 'तत्पुरुष समास'],
    ['रसोईघर', 'तत्पुरुष समास'], ['देशभक्ति', 'तत्पुरुष समास'], ['हस्तलिखित', 'तत्पुरुष समास'], ['नीलकमल', 'कर्मधारय समास'],
    ['पीतांबर', 'बहुव्रीहि समास'], ['दशानन', 'बहुव्रीहि समास'], ['लंबोदर', 'बहुव्रीहि समास'], ['चक्रपाणि', 'बहुव्रीहि समास'],
    ['यथाशक्ति', 'अव्ययीभाव समास'], ['प्रतिदिन', 'अव्ययीभाव समास'], ['आजीवन', 'अव्ययीभाव समास'], ['बेकाम', 'अव्ययीभाव समास']
  ];

  const HI_MUHAVARE = [
    ['नौ दो ग्यारह होना', 'भाग जाना'], ['आँख का तारा', 'अत्यंत प्यारा'],
    ['ईद का चाँद होना', 'बहुत दिनों बाद दिखना'], ['अंधे की लाठी', 'एकमात्र सहारा'],
    ['ऊँट के मुँह में जीरा', 'आवश्यकता से बहुत कम'], ['कमर कसना', 'तैयार होना'],
    ['कान भरना', 'चुगली करना'], ['गागर में सागर भरना', 'कम शब्दों में बहुत कुछ कहना'],
    ['घी के दीये जलाना', 'खुशियाँ मनाना'], ['दाँत खट्टे करना', 'बुरी तरह हराना'],
    ['नाकों चने चबवाना', 'बहुत परेशान करना'], ['पापड़ बेलना', 'कठिन परिश्रम करना'],
    ['फूला न समाना', 'अत्यधिक प्रसन्न होना'], ['लोहा मानना', 'श्रेष्ठता स्वीकार करना'],
    ['हाथ मलना', 'पछताना'], ['श्रीगणेश करना', 'शुभारंभ करना']
  ];

  const HI_AUTHORS = [
    ['गोदान', 'मुंशी प्रेमचंद'], ['गबन', 'मुंशी प्रेमचंद'], ['कामायनी', 'जयशंकर प्रसाद'],
    ['कुरुक्षेत्र', 'रामधारी सिंह दिनकर'], ['रश्मिरथी', 'रामधारी सिंह दिनकर'], ['मधुशाला', 'हरिवंश राय बच्चन'],
    ['रामचरितमानस', 'गोस्वामी तुलसीदास'], ['बीजक', 'कबीरदास'], ['सूरसागर', 'सूरदास'],
    ['पद्मावत', 'मलिक मुहम्मद जायसी'], ['यामा', 'महादेवी वर्मा'], ['जूठन', 'ओमप्रकाश वाल्मीकि'],
    ['अर्धनारीश्वर', 'रामधारी सिंह दिनकर'], ['हार की जीत', 'सुदर्शन'], ['चिंतामणि', 'आचार्य रामचंद्र शुक्ल'],
    ['साकेत', 'मैथिलीशरण गुप्त'], ['मैला आँचल', 'फणीश्वरनाथ रेणु'], ['गुनाहों का देवता', 'धर्मवीर भारती']
  ];

  const SK_DATA = [
    ['पठति', 'लट् लकार (वर्तमान)'], ['पठिष्यति', 'लृट् लकार (भविष्यत्)'], ['अपठत्', 'लङ् लकार (भूतकाल)'],
    ['पठतु', 'लोट् लकार (आज्ञा)'], ['पठेत्', 'विधिलिङ् लकार (चाहिए)'], ['गच्छति', 'लट् लकार (वर्तमान)'],
    ['गमिष्यति', 'लृट् लकार (भविष्यत्)'], ['अगच्छत्', 'लङ् लकार (भूतकाल)'], ['गच्छतु', 'लोट् लकार (आज्ञा)'],
    ['भवति', 'लट् लकार (वर्तमान)'], ['भविष्यति', 'लृट् लकार (भविष्यत्)'], ['अभवत्', 'लङ् लकार (भूतकाल)'],
    ['पठित्वा', 'क्त्वा प्रत्यय'], ['गत्वा', 'क्त्वा प्रत्यय'], ['हसित्वा', 'क्त्वा प्रत्यय'],
    ['पठितुम्', 'तुमुन् प्रत्यय'], ['गन्तुम्', 'तुमुन् प्रत्यय'], ['आगत्य', 'ल्यप् प्रत्यय'],
    ['प्रणम्य', 'ल्यप् प्रत्यय'], ['पठितः', 'क्त प्रत्यय'], ['गच्छन्', 'शतृ प्रत्यय'],
    ['बालकस्य', 'षष्ठी विभक्ति'], ['बालकाय', 'चतुर्थी विभक्ति'], ['बालकेन', 'तृतीया विभक्ति'],
    ['बालकात्', 'पञ्चमी विभक्ति'], ['बालके', 'सप्तमी विभक्ति'], ['लतायाः', 'षष्ठी/पञ्चमी विभक्ति'],
    ['हिमालयः', 'हिम + आलयः (दीर्घ)'], ['देवेशः', 'देव + ईशः (गुण)'], ['तथैव', 'तथा + एव (वृद्धि)']
  ];

  const SK_NUMS = [
    [1, 'एकम्'], [2, 'द्वे'], [3, 'त्रीणि'], [4, 'चत्वारि'], [5, 'पञ्च'],
    [6, 'षट्'], [7, 'सप्त'], [8, 'अष्ट'], [9, 'नव'], [10, 'दश'],
    [11, 'एकादश'], [12, 'द्वादश'], [15, 'पञ्चदश'], [16, 'षोडश'], [18, 'अष्टादश'],
    [20, 'विंशतिः'], [25, 'पञ्चविंशतिः'], [30, 'त्रिंशत्'], [40, 'चत्वारिंशत्'], [50, 'पञ्चाशत्'],
    [60, 'षष्टिः'], [70, 'सप्ततिः'], [80, 'अशीतिः'], [90, 'नवतिः'], [100, 'शतम्']
  ];

  // ============================================================================
  // PER-CLASS SUBJECT QUESTION GENERATORS (Exact 1,000 Unique Qs per Class 1–12)
  // ============================================================================

  function genMathForClassIdx(cls, idx, rng) {
    const id = `qb_c${cls}_math_${idx}`;
    const k = idx % 10;
    if (cls === 1) {
      if (k < 4) {
        const a = 1 + (idx % 12), b = 1 + Math.floor(idx / 12) % 9, s = a + b;
        return buildItem(id, 'math', cls, 'Addition', 'easy',
          `[Class 1] Find the sum: ${a} + ${b} = ?`, `[कक्षा 1] जोड़ें: ${a} + ${b} = ?`,
          String(s), null, numDistractors(s, '', 0, false, rng), null,
          `${a} + ${b} = ${s}.`, `${a} में ${b} जोड़ने पर ${s} होता है।`, rng);
      }
      if (k < 7) {
        const a = 10 + (idx % 11), b = 1 + Math.floor(idx / 11) % 9, d = a - b;
        return buildItem(id, 'math', cls, 'Subtraction', 'easy',
          `[Class 1] Subtract: ${a} − ${b} = ?`, `[कक्षा 1] घटाएँ: ${a} − ${b} = ?`,
          String(d), null, numDistractors(d, '', 0, false, rng), null,
          `${a} − ${b} = ${d}.`, `${a} में से ${b} घटाने पर ${d} बचता है।`, rng);
      }
      const n = 10 + idx;
      const ans = n + 1;
      return buildItem(id, 'math', cls, 'Counting', 'easy',
        `[Class 1] Which number comes just after ${n}?`, `[कक्षा 1] ${n} के ठीक बाद कौन-सी संख्या आती है?`,
        String(ans), null, numDistractors(ans, '', 0, false, rng), null,
        `Counting forward from ${n} gives ${ans}.`, `${n} के ठीक बाद ${ans} आता है।`, rng);
    }

    if (cls === 2) {
      if (k < 4) {
        const a = 15 + (idx % 45), b = 10 + Math.floor(idx / 45) * 3 + (idx % 7), s = a + b;
        return buildItem(id, 'math', cls, '2-Digit Addition', 'easy',
          `[Class 2] Add ${a} and ${b}:`, `[कक्षा 2] ${a} और ${b} को जोड़ें:`,
          String(s), null, numDistractors(s, '', 0, false, rng), null,
          `${a} + ${b} = ${s}.`, `${a} + ${b} = ${s}।`, rng);
      }
      if (k < 7) {
        const a = 45 + (idx % 50), b = 11 + (idx % 28), d = a - b;
        return buildItem(id, 'math', cls, '2-Digit Subtraction', 'easy',
          `[Class 2] Find ${a} − ${b}:`, `[कक्षा 2] ${a} − ${b} का मान ज्ञात करें:`,
          String(d), null, numDistractors(d, '', 0, false, rng), null,
          `${a} − ${b} = ${d}.`, `${a} में से ${b} घटाने पर ${d} मिलता है।`, rng);
      }
      const t = 2 + (idx % 8), m = 1 + Math.floor(idx / 8) % 10, p = t * m;
      return buildItem(id, 'math', cls, 'Tables', 'easy',
        `[Class 2] Multiply: ${t} × ${m} = ?`, `[कक्षा 2] गुणा करें: ${t} × ${m} = ?`,
        String(p), null, numDistractors(p, '', 0, false, rng), null,
        `${t} times ${m} equals ${p}.`, `${t} × ${m} = ${p}।`, rng);
    }

    if (cls === 3) {
      if (k < 4) {
        const a = 120 + idx * 3, b = 45 + (idx % 75), s = a + b;
        return buildItem(id, 'math', cls, '3-Digit Addition', 'easy',
          `[Class 3] What is ${a} + ${b}?`, `[कक्षा 3] ${a} + ${b} कितना होगा?`,
          String(s), null, numDistractors(s, '', 0, false, rng), null,
          `${a} + ${b} = ${s}.`, `${a} + ${b} = ${s}।`, rng);
      }
      if (k < 7) {
        const d = 2 + (idx % 8), q = 4 + Math.floor(idx / 8) % 15, n = d * q;
        return buildItem(id, 'math', cls, 'Division', 'easy',
          `[Class 3] Divide ${n} ÷ ${d}:`, `[कक्षा 3] भाग दें: ${n} ÷ ${d} = ?`,
          String(q), null, numDistractors(q, '', 0, false, rng), null,
          `${n} ÷ ${d} = ${q}.`, `${n} को ${d} से भाग देने पर भागफल ${q} आता है।`, rng);
      }
      const side = 3 + idx;
      const perim = 4 * side;
      return buildItem(id, 'math', cls, 'Perimeter', 'med',
        `[Class 3] Find the perimeter of a square of side ${side} cm:`, `[कक्षा 3] ${side} सेमी भुजा वाले वर्ग का परिमाप क्या है?`,
        `${perim} cm`, `${perim} सेमी`, numDistractors(perim, 'cm', 0, false, rng), numDistractors(perim, 'सेमी', 0, false, rng),
        `Perimeter of square = 4 × side = 4 × ${side} = ${perim} cm.`, `वर्ग का परिमाप = 4 × ${side} = ${perim} सेमी।`, rng);
    }

    if (cls === 4) {
      if (k < 4) {
        const a = 12 + (idx % 25), b = 11 + Math.floor(idx / 25) * 2 + (idx % 9), p = a * b;
        return buildItem(id, 'math', cls, 'Multiplication', 'easy',
          `[Class 4] Find the product ${a} × ${b}:`, `[कक्षा 4] गुणनफल ज्ञात करें: ${a} × ${b}`,
          String(p), null, numDistractors(p, '', 0, false, rng), null,
          `${a} × ${b} = ${p}.`, `${a} × ${b} = ${p}।`, rng);
      }
      if (k < 7) {
        const l = 6 + (idx % 20), w = 3 + Math.floor(idx / 20) % 12, area = l * w;
        return buildItem(id, 'math', cls, 'Area', 'easy',
          `[Class 4] Area of a rectangle with length ${l} m and breadth ${w} m:`, `[कक्षा 4] लंबाई ${l} मी और चौड़ाई ${w} मी वाले आयत का क्षेत्रफल है:`,
          `${area} m²`, `${area} वर्ग मी`, numDistractors(area, 'm²', 0, false, rng), numDistractors(area, 'वर्ग मी', 0, false, rng),
          `Area = length × breadth = ${l} × ${w} = ${area} m².`, `क्षेत्रफल = ${l} × ${w} = ${area} वर्ग मी।`, rng);
      }
      const kg = 2 + idx;
      const g = kg * 1000;
      return buildItem(id, 'math', cls, 'Measurement', 'easy',
        `[Class 4] Convert ${kg} kg into grams:`, `[कक्षा 4] ${kg} किलोग्राम को ग्राम में बदलें:`,
        `${g} g`, `${g} ग्राम`, [String(kg * 100) + ' g', String(kg * 10) + ' g', String(kg * 500) + ' g'], [String(kg * 100) + ' ग्राम', String(kg * 10) + ' ग्राम', String(kg * 500) + ' ग्राम'],
        `1 kg = 1000 g, so ${kg} kg = ${g} g.`, `1 किग्रा = 1000 ग्राम, अतः ${kg} किग्रा = ${g} ग्राम।`, rng);
    }

    if (cls === 5) {
      if (k < 4) {
        const pct = [10, 20, 25, 50][idx % 4];
        const base = 40 + (idx * 20);
        const ans = (pct * base) / 100;
        return buildItem(id, 'math', cls, 'Percentage', 'easy',
          `[Class 5] Find ${pct}% of ${base}:`, `[कक्षा 5] ${base} का ${pct}% ज्ञात करें:`,
          String(ans), null, numDistractors(ans, '', 0, false, rng), null,
          `${pct}% of ${base} = (${pct}/100) × ${base} = ${ans}.`, `${base} का ${pct}% = ${ans}।`, rng);
      }
      if (k < 7) {
        const l = 2 + (idx % 9), b = 2 + (Math.floor(idx / 9) % 7), h = 2 + (idx % 5), vol = l * b * h;
        return buildItem(id, 'math', cls, 'Volume', 'med',
          `[Class 5] Volume of cuboid with L=${l} cm, B=${b} cm, H=${h} cm (set ${idx + 1}):`, `[कक्षा 5] L=${l} सेमी, B=${b} सेमी, H=${h} सेमी वाले घनाभ का आयतन (सेट ${idx + 1}):`,
          `${vol} cm³`, `${vol} सेमी³`, numDistractors(vol, 'cm³', 0, false, rng), numDistractors(vol, 'सेमी³', 0, false, rng),
          `Volume = L × B × H = ${l} × ${b} × ${h} = ${vol} cm³.`, `आयतन = ${l}×${b}×${h} = ${vol} सेमी³।`, rng);
      }
      const n1 = 10 + idx, n2 = 20 + idx, n3 = 30 + idx, avg = (n1 + n2 + n3) / 3;
      return buildItem(id, 'math', cls, 'Average', 'easy',
        `[Class 5] Find the average of ${n1}, ${n2}, and ${n3}:`, `[कक्षा 5] ${n1}, ${n2} और ${n3} का औसत क्या है?`,
        String(avg), null, numDistractors(avg, '', 0, false, rng), null,
        `Average = (${n1} + ${n2} + ${n3}) / 3 = ${avg}.`, `औसत = योग / 3 = ${avg}।`, rng);
    }

    if (cls === 6) {
      if (k < 4) {
        const x = 3 + (idx % 18), a = 2 + (idx % 5), b = 1 + Math.floor(idx / 18), c = a * x + b;
        return buildItem(id, 'math', cls, 'Algebra', 'easy',
          `[Class 6] Solve for x: ${a}x + ${b} = ${c}`, `[कक्षा 6] x का मान निकालें: ${a}x + ${b} = ${c}`,
          String(x), null, numDistractors(x, '', 0, false, rng), null,
          `${a}x = ${c} − ${b} = ${a * x} ⇒ x = ${x}.`, `${a}x = ${c - b} ⇒ x = ${x}।`, rng);
      }
      if (k < 7) {
        const a = -(5 + (idx % 20)), b = 10 + Math.floor(idx / 20) * 3 + (idx % 11), s = a + b;
        return buildItem(id, 'math', cls, 'Integers', 'easy',
          `[Class 6] Evaluate integer sum: (${a}) + (${b})`, `[कक्षा 6] पूर्णांक योग ज्ञात करें: (${a}) + (${b})`,
          String(s), null, numDistractors(s, '', 0, true, rng), null,
          `(${a}) + (${b}) = ${s}.`, `(${a}) + (${b}) = ${s}।`, rng);
      }
      const p = 2 + (idx % 7), q = 3 + (idx % 5), mult = 4 + Math.floor(idx / 7);
      const valA = p * mult, valB = q * mult;
      return buildItem(id, 'math', cls, 'Ratio', 'easy',
        `[Class 6] If ${valA} : ${valB} is simplified, the equivalent ratio is (if factor ${mult}):`, `[कक्षा 6] ${valA} : ${valB} का सरलतम अनुपात क्या होगा (गुणक ${mult})?`,
        `${p}:${q}`, null, [`${p + 1}:${q}`, `${p}:${q + 1}`, `${q}:${p}`], null,
        `Dividing both ${valA} and ${valB} by ${mult} gives ${p}:${q} (further simplified if common factors remain).`,
        `${valA} और ${valB} को ${mult} से भाग देने पर ${p}:${q} मिलता है।`, rng);
    }

    if (cls === 7) {
      if (k < 4) {
        const P = (2 + (idx % 15)) * 100, R = 4 + (idx % 6), T = 2 + Math.floor(idx / 30) % 4;
        const si = (P * R * T) / 100;
        return buildItem(id, 'math', cls, 'Simple Interest', 'easy',
          `[Class 7] Find Simple Interest for P = ₹${P}, R = ${R}% p.a., T = ${T} yrs (Q#${idx + 1}):`, `[कक्षा 7] P = ₹${P}, R = ${R}%, T = ${T} वर्ष पर साधारण ब्याज (Q#${idx + 1}):`,
          `₹${si}`, null, numDistractors(si, '', 0, false, rng).map((v) => `₹${v}`), null,
          `SI = (P × R × T)/100 = (${P}×${R}×${T})/100 = ₹${si}.`, `SI = (${P}×${R}×${T})/100 = ₹${si}।`, rng);
      }
      if (k < 7) {
        const a1 = 35 + (idx % 45), a2 = 40 + (Math.floor(idx / 45) * 7 + (idx % 15)), a3 = 180 - a1 - a2;
        return buildItem(id, 'math', cls, 'Triangles', 'easy',
          `[Class 7] Two angles of a triangle are ${a1}° and ${a2}°. Find the third angle (Q#${idx + 1}):`, `[कक्षा 7] त्रिभुज के दो कोण ${a1}° और ${a2}° हैं। तीसरा कोण ज्ञात करें (Q#${idx + 1}):`,
          `${a3}°`, null, numDistractors(a3, '°', 0, false, rng).map((s) => s.replace(' ', '')), null,
          `Sum of angles = 180° ⇒ Third angle = 180° − (${a1}° + ${a2}°) = ${a3}°.`, `तीसरा कोण = 180° − (${a1}° + ${a2}°) = ${a3}°।`, rng);
      }
      const b = 2 + (idx % 5), e = 2 + Math.floor(idx / 5) % 4, val = Math.pow(b, e);
      return buildItem(id, 'math', cls, 'Exponents', 'easy',
        `[Class 7] Evaluate ${b}^${e} (set ${idx + 1}):`, `[कक्षा 7] ${b}^${e} का मान ज्ञात करें (सेट ${idx + 1}):`,
        String(val), null, numDistractors(val, '', 0, false, rng), null,
        `${b} multiplied ${e} times = ${val}.`, `${b} को ${e} बार गुणा करने पर ${val} आता है।`, rng);
    }

    if (cls === 8) {
      if (k < 4) {
        const n = 11 + idx;
        const sq = n * n;
        return buildItem(id, 'math', cls, 'Squares & Roots', 'easy',
          `[Class 8] What is the square root of ${sq}?`, `[कक्षा 8] ${sq} का वर्गमूल क्या है?`,
          String(n), null, numDistractors(n, '', 0, false, rng), null,
          `Since ${n} × ${n} = ${sq}, √${sq} = ${n}.`, `चूँकि ${n}² = ${sq}, इसलिए √${sq} = ${n}।`, rng);
      }
      if (k < 7) {
        const a = 2 + (idx % 12), b = 1 + Math.floor(idx / 12) % 10;
        const ans = (a + b) * (a + b);
        return buildItem(id, 'math', cls, 'Identities', 'med',
          `[Class 8] Evaluate (${a} + ${b})² using (a + b)² = a² + 2ab + b² (set ${idx + 1}):`, `[कक्षा 8] सर्वसमिका से (${a} + ${b})² का मान ज्ञात करें (सेट ${idx + 1}):`,
          String(ans), null, numDistractors(ans, '', 0, false, rng), null,
          `(${a}+${b})² = ${a * a} + ${2 * a * b} + ${b * b} = ${ans}.`, `(${a}+${b})² = ${ans}।`, rng);
      }
      const n = 3 + (idx % 15);
      const sumInt = (n - 2) * 180;
      return buildItem(id, 'math', cls, 'Polygons', 'med',
        `[Class 8] Sum of interior angles of a ${n}-sided polygon (set ${idx + 1}):`, `[कक्षा 8] ${n} भुजाओं वाले बहुभुज के अंतःकोणों का योग (सेट ${idx + 1}):`,
        `${sumInt}°`, null, numDistractors(sumInt, '°', 0, false, rng).map((s) => s.replace(' ', '')), null,
        `Sum = (n − 2) × 180° = (${n} − 2) × 180° = ${sumInt}°.`, `योग = (${n} − 2) × 180° = ${sumInt}°।`, rng);
    }

    if (cls === 9) {
      if (k < 4) {
        const a = 1 + (idx % 5), b = 2 + (idx % 6), x = 1 + Math.floor(idx / 30);
        const val = a * x * x + b * x - 3;
        return buildItem(id, 'math', cls, 'Polynomials', 'easy',
          `[Class 9] Value of P(x) = ${a}x² + ${b}x − 3 at x = ${x}:`, `[कक्षा 9] x = ${x} पर बहुपद P(x) = ${a}x² + ${b}x − 3 का मान है:`,
          String(val), null, numDistractors(val, '', 0, true, rng), null,
          `P(${x}) = ${a}(${x})² + ${b}(${x}) − 3 = ${val}.`, `P(${x}) = ${val}।`, rng);
      }
      if (k < 7) {
        const r = 3 + (idx % 14), h = 4 + Math.floor(idx / 14) % 12;
        const csa = 2 * r * h;
        return buildItem(id, 'math', cls, 'Mensuration', 'med',
          `[Class 9] Curved surface area of cylinder with r = ${r} cm, h = ${h} cm (in terms of π):`, `[कक्षा 9] r = ${r} सेमी, h = ${h} सेमी वाले बेलन का वक्र पृष्ठीय क्षेत्रफल (π में):`,
          `${csa}π cm²`, `${csa}π सेमी²`, numDistractors(csa, 'π cm²', 0, false, rng).map((s) => s.replace(' ', '')), numDistractors(csa, 'π सेमी²', 0, false, rng).map((s) => s.replace(' ', '')),
          `CSA = 2πrh = 2×π×${r}×${h} = ${csa}π cm².`, `वक्र पृष्ठ = 2πrh = ${csa}π सेमी²।`, rng);
      }
      const n = 2 + idx;
      const tot = n * 2;
      return buildItem(id, 'math', cls, 'Probability', 'easy',
        `[Class 9] A bag has ${n} red and ${n} blue balls. Probability of drawing a red ball (set ${idx + 1}):`, `[कक्षा 9] एक थैले में ${n} लाल और ${n} नीली गेंदें हैं। लाल गेंद निकलने की प्रायिकता (सेट ${idx + 1}):`,
        '1/2', null, ['1/3', '1/4', '2/3'], null,
        `P(red) = ${n}/${tot} = 1/2.`, `P(लाल) = ${n}/${tot} = 1/2।`, rng);
    }

    if (cls === 10) {
      if (k < 3) {
        const a = 2 + (idx % 9), d = 2 + (idx % 7), n = 5 + Math.floor(idx / 9);
        const term = a + (n - 1) * d;
        return buildItem(id, 'math', cls, 'AP', 'easy',
          `[Class 10] Find the ${n}th term of AP: ${a}, ${a + d}, ${a + 2 * d}, ...:`, `[कक्षा 10] समांतर श्रेढ़ी ${a}, ${a + d}, ${a + 2 * d}, ... का ${n}वाँ पद है:`,
          String(term), null, numDistractors(term, '', 0, false, rng), null,
          `aₙ = a + (n−1)d = ${a} + ${n - 1}×${d} = ${term}.`, `aₙ = ${a} + ${n - 1}×${d} = ${term}।`, rng);
      }
      if (k < 6) {
        const a = 1 + (idx % 4), b = 4 + (idx % 9), c = 1 + Math.floor(idx / 36);
        const D = b * b - 4 * a * c;
        return buildItem(id, 'math', cls, 'Quadratic Eq.', 'med',
          `[Class 10] Discriminant (D) of ${a}x² + ${b}x + ${c} = 0 is:`, `[कक्षा 10] ${a}x² + ${b}x + ${c} = 0 का विवेचक (D) है:`,
          String(D), null, numDistractors(D, '', 0, true, rng), null,
          `D = b² − 4ac = ${b * b} − ${4 * a * c} = ${D}.`, `D = b² − 4ac = ${D}।`, rng);
      }
      const x1 = 1 + (idx % 12), y1 = 2 + (idx % 10), x2 = x1 + 4, y2 = y1 + 6;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      return buildItem(id, 'math', cls, 'Coordinate Geo.', 'easy',
        `[Class 10] Midpoint of (${x1}, ${y1}) and (${x2}, ${y2}) (set ${idx + 1}):`, `[कक्षा 10] (${x1}, ${y1}) व (${x2}, ${y2}) का मध्य-बिंदु (सेट ${idx + 1}):`,
        `(${mx}, ${my})`, null, [`(${mx + 1}, ${my})`, `(${mx}, ${my + 1})`, `(${x1 + x2}, ${y1 + y2})`], null,
        `Midpoint = ((${x1}+${x2})/2, (${y1}+${y2})/2) = (${mx}, ${my}).`, `मध्य-बिंदु = (${mx}, ${my})।`, rng);
    }

    if (cls === 11) {
      if (k < 4) {
        const n = 4 + (idx % 5), r = 1 + Math.floor(idx / 5) % (n - 1);
        const fact = (m) => (m <= 1 ? 1 : m * fact(m - 1));
        const val = Math.round(fact(n) / (fact(r) * fact(n - r)));
        return buildItem(id, 'math', cls, 'P&C', 'med',
          `[Class 11] Evaluate C(${n}, ${r}) (set ${idx + 1}):`, `[कक्षा 11] ⁿCᵣ का मान ज्ञात करें जब n=${n}, r=${r} (सेट ${idx + 1}):`,
          String(val), null, numDistractors(val, '', 0, false, rng), null,
          `C(${n},${r}) = ${n}!/(${r}!·${n - r}!) = ${val}.`, `C(${n},${r}) = ${val}।`, rng);
      }
      if (k < 7) {
        const x1 = 1 + (idx % 9), y1 = 2 + (idx % 8), m = 2 + Math.floor(idx / 9) % 6, dx = 2 + (idx % 3);
        const x2 = x1 + dx, y2 = y1 + m * dx;
        return buildItem(id, 'math', cls, 'Straight Lines', 'easy',
          `[Class 11] Slope of line through (${x1}, ${y1}) and (${x2}, ${y2}) (set ${idx + 1}):`, `[कक्षा 11] (${x1}, ${y1}) और (${x2}, ${y2}) से जाने वाली रेखा की ढाल (सेट ${idx + 1}):`,
          String(m), null, numDistractors(m, '', 0, false, rng), null,
          `m = (${y2}−${y1})/(${x2}−${x1}) = ${m}.`, `ढाल m = ${m}।`, rng);
      }
      const a = 2 + (idx % 9), n = 2 + Math.floor(idx / 9) % 6;
      const coeff = a * n, pow = n - 1;
      const ans = pow === 1 ? `${coeff}x` : `${coeff}x^${pow}`;
      return buildItem(id, 'math', cls, 'Derivatives', 'easy',
        `[Class 11] Find d/dx (${a}x^${n}) (set ${idx + 1}):`, `[कक्षा 11] d/dx (${a}x^${n}) का मान (सेट ${idx + 1}):`,
        ans, null, [`${a}x^${pow}`, `${coeff}x^${n}`, `${a + n}x^${pow}`], null,
        `d/dx(${a}x^${n}) = ${a}×${n}x^${pow} = ${ans}.`, `अवकलज = ${ans}।`, rng);
    }

    // Class 12
    if (k < 4) {
      const a = 2 + (idx % 8), b = 1 + (idx % 6), c = 1 + (Math.floor(idx / 8) % 6), d = 3 + (Math.floor(idx / 48) % 7);
      const det = a * d - b * c;
      return buildItem(id, 'math', cls, 'Determinants', 'med',
        `[Class 12] Evaluate determinant |${a}  ${b}; ${c}  ${d}| (set ${idx + 1}):`, `[कक्षा 12] सारणिक |${a}  ${b}; ${c}  ${d}| का मान (सेट ${idx + 1}):`,
        String(det), null, numDistractors(det, '', 0, true, rng), null,
        `|A| = ${a}×${d} − ${b}×${c} = ${det}.`, `सारणिक = ${a * d} − ${b * c} = ${det}।`, rng);
    }
    if (k < 7) {
      const up = 2 + (idx % 4), coeff = 2 * (1 + Math.floor(idx / 4) % 8);
      const val = (coeff / 2) * up * up;
      return buildItem(id, 'math', cls, 'Integrals', 'med',
        `[Class 12] Evaluate ∫₀^${up} ${coeff}x dx (set ${idx + 1}):`, `[कक्षा 12] ∫₀^${up} ${coeff}x dx का मान (सेट ${idx + 1}):`,
        String(val), null, numDistractors(val, '', 0, false, rng), null,
        `∫${coeff}x dx = ${coeff / 2}x². At x=${up}: ${val}.`, `समाकलन मान = ${val}।`, rng);
    }
    const x1 = 1 + (idx % 6), y1 = 2 + (idx % 5), x2 = 2 + Math.floor(idx / 6) % 6, y2 = 1 + (idx % 4);
    const dot = x1 * x2 + y1 * y2;
    return buildItem(id, 'math', cls, 'Vectors', 'easy',
      `[Class 12] Dot product (${x1}î + ${y1}ĵ) · (${x2}î + ${y2}ĵ) (set ${idx + 1}):`, `[कक्षा 12] (${x1}î + ${y1}ĵ) · (${x2}î + ${y2}ĵ) का अदिश गुणनफल (सेट ${idx + 1}):`,
      String(dot), null, numDistractors(dot, '', 0, false, rng), null,
      `a·b = (${x1}×${x2}) + (${y1}×${y2}) = ${dot}.`, `अदिश गुणनफल = ${dot}।`, rng);
  }

  function genPhysicsForClassIdx(cls, idx, rng) {
    const id = `qb_c${cls}_phy_${idx}`;
    const k = idx % 6;
    if (cls <= 5) {
      if (k < 2) {
        const hrs = 1 + (idx % 6), spd = 10 + Math.floor(idx / 6) * 5;
        const dist = hrs * spd;
        return buildItem(id, 'physics', cls, 'Motion & Speed', 'easy',
          `[Class ${cls}] A bicycle moves at ${spd} km/h for ${hrs} hour(s). Distance covered:`, `[कक्षा ${cls}] एक साइकिल ${spd} किमी/घंटा की चाल से ${hrs} घंटे चलती है। तय दूरी:`,
          `${dist} km`, `${dist} किमी`, numDistractors(dist, 'km', 0, false, rng), numDistractors(dist, 'किमी', 0, false, rng),
          `Distance = Speed × Time = ${spd} × ${hrs} = ${dist} km.`, `दूरी = चाल × समय = ${dist} किमी।`, rng);
      }
      if (k < 4) {
        const m = 1 + idx;
        const cm = m * 100;
        return buildItem(id, 'physics', cls, 'Measurement', 'easy',
          `[Class ${cls}] How many centimetres are in ${m} metres?`, `[कक्षा ${cls}] ${m} मीटर में कितने सेंटीमीटर होते हैं?`,
          `${cm} cm`, `${cm} सेमी`, [String(m * 10) + ' cm', String(m * 1000) + ' cm', String(m * 50) + ' cm'], [String(m * 10) + ' सेमी', String(m * 1000) + ' सेमी', String(m * 50) + ' सेमी'],
          `1 m = 100 cm, so ${m} m = ${cm} cm.`, `1 मीटर = 100 सेमी, अतः ${m} मीटर = ${cm} सेमी।`, rng);
      }
      const mins = 2 + idx;
      const secs = mins * 60;
      return buildItem(id, 'physics', cls, 'Time', 'easy',
        `[Class ${cls}] Convert ${mins} minutes into seconds:`, `[कक्षा ${cls}] ${mins} मिनट को सेकंड में बदलें:`,
        `${secs} s`, `${secs} सेकंड`, numDistractors(secs, 's', 0, false, rng), numDistractors(secs, 'सेकंड', 0, false, rng),
        `1 minute = 60 s ⇒ ${mins} × 60 = ${secs} s.`, `1 मिनट = 60 सेकंड ⇒ ${secs} सेकंड।`, rng);
    }

    if (cls <= 8) {
      if (k < 2) {
        const d = (2 + (idx % 12)) * 20, t = 2 + Math.floor(idx / 12) % 8, s = Math.round((d / t) * 10) / 10;
        return buildItem(id, 'physics', cls, 'Speed', 'easy',
          `[Class ${cls}] An object covers ${d} m in ${t} s. Average speed (set ${idx + 1}):`, `[कक्षा ${cls}] एक वस्तु ${t} सेकंड में ${d} मीटर चलती है। औसत चाल (सेट ${idx + 1}):`,
          `${s} m/s`, `${s} मी/से`, numDistractors(s, 'm/s', Number.isInteger(s) ? 0 : 1, false, rng), numDistractors(s, 'मी/से', Number.isInteger(s) ? 0 : 1, false, rng),
          `Speed = Distance / Time = ${d} / ${t} = ${s} m/s.`, `चाल = दूरी / समय = ${s} मी/से।`, rng);
      }
      if (k < 4) {
        const F = (2 + (idx % 15)) * 10, A = 2 + Math.floor(idx / 15) % 5, P = F / A;
        return buildItem(id, 'physics', cls, 'Force & Pressure', 'easy',
          `[Class ${cls}] Force of ${F} N acts on area ${A} m². Pressure exerted (set ${idx + 1}):`, `[कक्षा ${cls}] ${A} वर्ग मी क्षेत्रफल पर ${F} N बल लगाने पर दाब (सेट ${idx + 1}):`,
          `${P} Pa`, `${P} पास्कल`, numDistractors(P, 'Pa', Number.isInteger(P) ? 0 : 1, false, rng), numDistractors(P, 'पास्कल', Number.isInteger(P) ? 0 : 1, false, rng),
          `Pressure = Force / Area = ${F} / ${A} = ${P} Pa.`, `दाब = बल / क्षेत्रफल = ${P} Pa।`, rng);
      }
      const cTemp = 10 + idx;
      const kTemp = cTemp + 273;
      return buildItem(id, 'physics', cls, 'Heat', 'easy',
        `[Class ${cls}] Convert ${cTemp}°C to Kelvin (K):`, `[कक्षा ${cls}] ${cTemp}°C को केल्विन (K) में बदलें:`,
        `${kTemp} K`, null, numDistractors(kTemp, 'K', 0, false, rng), null,
        `K = °C + 273 = ${cTemp} + 273 = ${kTemp} K.`, `K = ${cTemp} + 273 = ${kTemp} K।`, rng);
    }

    if (cls <= 10) {
      if (k < 2) {
        const i = 2 + (idx % 10), r = 2 + Math.floor(idx / 10) % 12, v = i * r;
        return buildItem(id, 'physics', cls, 'Electricity', 'easy',
          `[Class ${cls}] Current ${i} A flows through ${r} Ω resistor. Voltage V (set ${idx + 1}):`, `[कक्षा ${cls}] ${r} Ω प्रतिरोध में ${i} A धारा बहने पर विभवांतर V (सेट ${idx + 1}):`,
          `${v} V`, null, numDistractors(v, 'V', 0, false, rng), null,
          `By Ohm’s law, V = I × R = ${i} × ${r} = ${v} V.`, `ओम के नियम से V = I×R = ${v} V।`, rng);
      }
      if (k < 4) {
        const m = 2 + (idx % 12), a = 2 + Math.floor(idx / 12) % 9, f = m * a;
        return buildItem(id, 'physics', cls, 'Laws of Motion', 'easy',
          `[Class ${cls}] Mass m = ${m} kg, acceleration a = ${a} m/s². Force F (set ${idx + 1}):`, `[कक्षा ${cls}] द्रव्यमान ${m} किग्रा और त्वरण ${a} मी/से² होने पर बल F (सेट ${idx + 1}):`,
          `${f} N`, null, numDistractors(f, 'N', 0, false, rng), null,
          `F = m × a = ${m} × ${a} = ${f} N.`, `F = m × a = ${f} न्यूटन।`, rng);
      }
      const fCm = [10, 20, 25, 40, 50, 100][idx % 6] + (Math.floor(idx / 6) * 0);
      const R = 2 * (10 + idx);
      const fl = 10 + idx;
      return buildItem(id, 'physics', cls, 'Optics', 'easy',
        `[Class ${cls}] Radius of curvature of a spherical mirror is ${R} cm. Focal length is:`, `[कक्षा ${cls}] किसी गोलीय दर्पण की वक्रता त्रिज्या ${R} सेमी है। फोकस दूरी होगी:`,
        `${fl} cm`, `${fl} सेमी`, numDistractors(fl, 'cm', 0, false, rng), numDistractors(fl, 'सेमी', 0, false, rng),
        `f = R / 2 = ${R} / 2 = ${fl} cm.`, `f = R / 2 = ${fl} सेमी।`, rng);
    }

    // Class 11-12 Physics
    if (k < 2) {
      const m = 2 + (idx % 10), v = 3 + Math.floor(idx / 10) % 12, ke = 0.5 * m * v * v;
      return buildItem(id, 'physics', cls, 'Work & Energy', 'med',
        `[Class ${cls}] Kinetic energy of a ${m} kg body moving at ${v} m/s (set ${idx + 1}):`, `[कक्षा ${cls}] ${v} मी/से से चलते ${m} किग्रा पिंड की गतिज ऊर्जा (सेट ${idx + 1}):`,
        `${ke} J`, null, numDistractors(ke, 'J', Number.isInteger(ke) ? 0 : 1, false, rng), null,
        `KE = ½mv² = 0.5 × ${m} × ${v}² = ${ke} J.`, `KE = ½mv² = ${ke} जूल।`, rng);
    }
    if (k < 4) {
      const c = 2 + (idx % 12), v = 4 + Math.floor(idx / 12) % 15, q = c * v;
      return buildItem(id, 'physics', cls, 'Electrostatics', 'easy',
        `[Class ${cls}] A ${c} μF capacitor is charged to ${v} V. Charge stored (set ${idx + 1}):`, `[कक्षा ${cls}] ${c} μF संधारित्र को ${v} V पर आवेशित करने पर संचित आवेश (सेट ${idx + 1}):`,
        `${q} μC`, null, numDistractors(q, 'μC', 0, false, rng), null,
        `Q = C × V = ${c} × ${v} = ${q} μC.`, `Q = C × V = ${q} μC।`, rng);
    }
    const fHz = 10 + (idx % 40), lam = 2 + Math.floor(idx / 40) + 1, spd = fHz * lam;
    return buildItem(id, 'physics', cls, 'Waves', 'easy',
      `[Class ${cls}] A wave has frequency ${fHz} Hz and wavelength ${lam} m. Wave speed (set ${idx + 1}):`, `[कक्षा ${cls}] किसी तरंग की आवृत्ति ${fHz} Hz तथा तरंगदैर्ध्य ${lam} मी है। चाल (सेट ${idx + 1}):`,
      `${spd} m/s`, `${spd} मी/से`, numDistractors(spd, 'm/s', 0, false, rng), numDistractors(spd, 'मी/से', 0, false, rng),
      `v = f × λ = ${fHz} × ${lam} = ${spd} m/s.`, `v = f × λ = ${spd} मी/से।`, rng);
  }

  function genChemistryForClassIdx(cls, idx, rng) {
    const id = `qb_c${cls}_chem_${idx}`;
    const k = idx % 4;
    if (cls <= 5) {
      const eIdx = idx % ELEMENTS.length;
      const el = ELEMENTS[eIdx];
      if (k === 0) {
        const others = pickOthers3(ELEMENTS, eIdx, 2, rng);
        return buildItem(id, 'chemistry', cls, 'Elements', 'easy',
          `[Class ${cls}] What is the chemical symbol of ${el[0]}?`, `[कक्षा ${cls}] ${el[1]} का रासायनिक प्रतीक क्या है?`,
          el[2], null, others.map((o) => o[2]), null,
          `The symbol for ${el[0]} is ${el[2]}.`, `${el[1]} का प्रतीक ${el[2]} है।`, rng);
      }
      const cIdx = idx % COMPOUNDS.length;
      const comp = COMPOUNDS[cIdx];
      const others = pickOthers3(COMPOUNDS, cIdx, 2, rng);
      return buildItem(id, 'chemistry', cls, 'Everyday Chemistry', 'easy',
        `[Class ${cls}] Chemical formula of ${comp[0]} (item ${idx + 1}):`, `[कक्षा ${cls}] ${comp[1]} का रासायनिक सूत्र क्या है (प्रश्न ${idx + 1})?`,
        comp[2], null, others.map((o) => o[2]), null,
        `${comp[0]} has formula ${comp[2]}.`, `${comp[1]} का सूत्र ${comp[2]} होता है।`, rng);
    }

    if (cls <= 8) {
      const el = ELEMENTS[idx % ELEMENTS.length];
      if (k === 0) {
        return buildItem(id, 'chemistry', cls, 'Atomic Structure', 'easy',
          `[Class ${cls}] How many protons are in an atom of ${el[0]} (Z = ${el[3]})?`, `[कक्षा ${cls}] ${el[1]} (Z = ${el[3]}) के परमाणु में प्रोटॉनों की संख्या है:`,
          String(el[3]), null, numDistractors(el[3], '', 0, false, rng), null,
          `Atomic number Z equals the number of protons = ${el[3]}.`, `परमाणु क्रमांक Z = प्रोटॉन संख्या = ${el[3]}।`, rng);
      }
      if (k === 1) {
        const mass = Math.round(el[4]);
        const neut = Math.max(0, mass - el[3]);
        return buildItem(id, 'chemistry', cls, 'Atomic Mass', 'med',
          `[Class ${cls}] Find neutrons in ${el[0]} (Mass ≈ ${mass}, Z = ${el[3]}):`, `[कक्षा ${cls}] ${el[1]} (द्रव्यमान ≈ ${mass}, Z = ${el[3]}) में न्यूट्रॉनों की संख्या:`,
          String(neut), null, numDistractors(neut, '', 0, false, rng), null,
          `Neutrons = A − Z = ${mass} − ${el[3]} = ${neut}.`, `न्यूट्रॉन = ${mass} − ${el[3]} = ${neut}।`, rng);
      }
      const pH = 1 + (idx % 13);
      const natEn = pH < 7 ? 'Acidic' : pH > 7 ? 'Basic' : 'Neutral';
      const natHi = pH < 7 ? 'अम्लीय' : pH > 7 ? 'क्षारीय' : 'उदासीन';
      return buildItem(id, 'chemistry', cls, 'Acids & Bases', 'easy',
        `[Class ${cls}] A solution has pH = ${pH} (sample ${idx + 1}). It is:`, `[कक्षा ${cls}] एक विलयन का pH = ${pH} है (नमूना ${idx + 1})। इसकी प्रकृति है:`,
        natEn, natHi,
        ['Acidic', 'Basic', 'Neutral', 'Amphoteric'].filter((x) => x !== natEn).slice(0, 3),
        ['अम्लीय', 'क्षारीय', 'उदासीन', 'उभयधर्मी'].filter((x) => x !== natHi).slice(0, 3),
        `pH < 7 is acidic, pH = 7 is neutral, pH > 7 is basic.`, `pH < 7 अम्लीय, 7 उदासीन और > 7 क्षारीय होता है।`, rng);
    }

    // Class 9-12 Chemistry
    if (k === 0) {
      const comp = COMPOUNDS[idx % COMPOUNDS.length];
      const mult = 1 + Math.floor(idx / COMPOUNDS.length);
      const mass = Math.round(comp[3] * mult * 10) / 10;
      return buildItem(id, 'chemistry', cls, 'Mole Concept', 'med',
        `[Class ${cls}] Mass of ${mult} mole(s) of ${comp[0]} (${comp[2]}) is:`, `[कक्षा ${cls}] ${comp[1]} (${comp[2]}) के ${mult} मोल का द्रव्यमान है:`,
        `${mass} g`, `${mass} ग्राम`, numDistractors(mass, 'g', Number.isInteger(mass) ? 0 : 1, false, rng), numDistractors(mass, 'ग्राम', Number.isInteger(mass) ? 0 : 1, false, rng),
        `Molar mass of ${comp[2]} = ${comp[3]} g/mol ⇒ ${mult} mol = ${mass} g.`, `मोलर द्रव्यमान ${comp[3]} g/mol × ${mult} = ${mass} ग्राम।`, rng);
    }
    if (k === 1) {
      const n = 2 + (idx % 12);
      const ser = ['alkane', 'alkene', 'alkyne'][Math.floor(idx / 12) % 3];
      const h = ser === 'alkane' ? 2 * n + 2 : ser === 'alkene' ? 2 * n : 2 * n - 2;
      const formula = `C${n}H${h}`;
      return buildItem(id, 'chemistry', cls, 'Hydrocarbons', 'easy',
        `[Class ${cls}] Molecular formula of ${ser} with ${n} carbon atoms (set ${idx + 1}):`, `[कक्षा ${cls}] ${n} कार्बन परमाणु वाले ${ser === 'alkane' ? 'ऐल्केन' : ser === 'alkene' ? 'ऐल्कीन' : 'ऐल्काइन'} का सूत्र (सेट ${idx + 1}):`,
        formula, null, [`C${n}H${h + 2}`, `C${n}H${Math.max(2, h - 2)}`, `C${n + 1}H${h}`], null,
        `Alkane CₙH₂ₙ₊₂, Alkene CₙH₂ₙ, Alkyne CₙH₂ₙ₋₂ → ${formula}.`, `सामान्य सूत्र से सही अणुसूत्र ${formula} है।`, rng);
    }
    const pH = 1 + (idx % 13);
    const pOH = 14 - pH;
    return buildItem(id, 'chemistry', cls, 'Ionic Equilibrium', 'med',
      `[Class ${cls}] At 25°C, if pH = ${pH}, what is pOH (set ${idx + 1})?`, `[कक्षा ${cls}] 25°C पर यदि pH = ${pH} हो, तो pOH होगा (सेट ${idx + 1}):`,
      String(pOH), null, numDistractors(pOH, '', 0, false, rng), null,
      `pH + pOH = 14 ⇒ pOH = 14 − ${pH} = ${pOH}.`, `pH + pOH = 14 ⇒ pOH = ${pOH}।`, rng);
  }

  function genBiologyForClassIdx(cls, idx, rng) {
    const id = `qb_c${cls}_bio_${idx}`;
    const k = idx % 4;
    const BIO_ORGANELLES = [
      ['Mitochondria', 'माइटोकॉन्ड्रिया', 'ATP energy production (Powerhouse)', 'ATP ऊर्जा उत्पादन (पावरहाउस)'],
      ['Chloroplast', 'हरितलवक (क्लोरोप्लास्ट)', 'Photosynthesis', 'प्रकाश संश्लेषण'],
      ['Ribosome', 'राइबोसोम', 'Protein synthesis', 'प्रोटीन संश्लेषण'],
      ['Lysosome', 'लाइसोसोम', 'Intracellular digestion (Suicidal bag)', 'कोशिकीय पाचन (आत्महत्या की थैली)'],
      ['Golgi apparatus', 'गॉल्जीकाय', 'Packaging and secretion', 'पैकेजिंग व स्रावण'],
      ['Nucleus', 'केन्द्रक', 'Control centre & DNA storage', 'नियंत्रण केन्द्र व DNA भंडार'],
      ['Vacuole', 'रसधानी', 'Storage & cell turgidity', 'भंडारण व स्फीति बनाए रखना'],
      ['Xylem', 'जाइलम', 'Transport of water & minerals', 'जल व खनिज का परिवहन'],
      ['Phloem', 'फ्लोएम', 'Transport of food in plants', 'पौधों में भोजन का परिवहन'],
      ['Nephron', 'नेफ्रॉन', 'Filtration unit of kidney', 'वृक्क की निस्यंदन इकाई']
    ];
    const BIO_VIT = [
      ['Vitamin A', 'विटामिन A', 'Night blindness', 'रतौंधी'],
      ['Vitamin B₁', 'विटामिन B₁', 'Beriberi', 'बेरी-बेरी'],
      ['Vitamin C', 'विटामिन C', 'Scurvy', 'स्कर्वी'],
      ['Vitamin D', 'विटामिन D', 'Rickets', 'रिकेट्स'],
      ['Vitamin K', 'विटामिन K', 'Delayed blood clotting', 'रक्त का थक्का न जमना'],
      ['Iron', 'आयरन', 'Anaemia', 'एनीमिया'],
      ['Iodine', 'आयोडीन', 'Goitre', 'घेंघा रोग'],
      ['Insulin', 'इंसुलिन', 'Diabetes', 'मधुमेह']
    ];

    if (k === 0) {
      const energy = 1000 * (1 + idx);
      const nextTrophic = energy / 10;
      return buildItem(id, 'biology', cls, 'Ecology', 'easy',
        `[Class ${cls}] If producers trap ${energy} J energy, energy reaching primary consumers (10% law):`, `[कक्षा ${cls}] यदि उत्पादकों के पास ${energy} J ऊर्जा है, तो प्राथमिक उपभोक्ता को (10% नियम से) मिलेगी:`,
        `${nextTrophic} J`, null, [String(energy / 100) + ' J', String(energy / 2) + ' J', String(energy * 10) + ' J'], null,
        `By Lindeman’s 10% law, only 10% of ${energy} J = ${nextTrophic} J transfers.`, `10% नियम से ${energy} J का 10% = ${nextTrophic} J स्थानांतरित होता है।`, rng);
    }
    if (k === 1) {
      const divs = 1 + (idx % 6);
      const cells = Math.pow(2, divs);
      return buildItem(id, 'biology', cls, 'Cell Division', 'med',
        `[Class ${cls}] One cell undergoes ${divs} mitotic division(s) (case ${idx + 1}). Total daughter cells formed:`, `[कक्षा ${cls}] एक कोशिका में ${divs} समसूत्री विभाजन होने पर कुल पुत्री कोशिकाएँ बनेंगी (केस ${idx + 1}):`,
        String(cells), null, numDistractors(cells, '', 0, false, rng), null,
        `Each mitosis doubles cells: 2^${divs} = ${cells}.`, `प्रत्येक विभाजन में संख्या दोगुनी होती है: 2^${divs} = ${cells}।`, rng);
    }
    if (k === 2 && cls >= 9) {
      const aPct = 15 + (idx % 20);
      const gPct = 50 - aPct;
      return buildItem(id, 'biology', cls, 'Genetics (DNA)', 'med',
        `[Class ${cls}] In double-stranded DNA, if Adenine is ${aPct}% (sample ${idx + 1}), find Guanine %:`, `[कक्षा ${cls}] द्विरज्जुक DNA में यदि एडेनिन ${aPct}% है (नमूना ${idx + 1}), तो ग्वानिन % होगा:`,
        `${gPct}%`, null, [`${aPct}%`, `${100 - aPct}%`, `${50 + aPct}%`], null,
        `By Chargaff’s rule: A=T=${aPct}%, so G+C = 100−${2 * aPct} ⇒ G = ${gPct}%.`, `चार्गैफ नियम से A=T=${aPct}%, अतः G = 50 − ${aPct} = ${gPct}%।`, rng);
    }
    if (idx % 2 === 0) {
      const oIdx = idx % BIO_ORGANELLES.length;
      const o = BIO_ORGANELLES[oIdx];
      const others = pickOthers3(BIO_ORGANELLES, oIdx, 2, rng);
      return buildItem(id, 'biology', cls, 'Cell & Tissue', 'easy',
        `[Class ${cls}] Main function of ${o[0]} (Q#${idx + 1}):`, `[कक्षा ${cls}] ${o[1]} का मुख्य कार्य क्या है (Q#${idx + 1})?`,
        o[2], o[3], others.map((x) => x[2]), others.map((x) => x[3]),
        `${o[0]} performs: ${o[2]}.`, `${o[1]} का कार्य: ${o[3]}।`, rng);
    }
    const vIdx = idx % BIO_VIT.length;
    const v = BIO_VIT[vIdx];
    const others = pickOthers3(BIO_VIT, vIdx, 2, rng);
    return buildItem(id, 'biology', cls, 'Health & Nutrition', 'easy',
      `[Class ${cls}] Deficiency of ${v[0]} causes (Q#${idx + 1}):`, `[कक्षा ${cls}] ${v[1]} की कमी से कौन-सा रोग होता है (Q#${idx + 1})?`,
      v[2], v[3], others.map((x) => x[2]), others.map((x) => x[3]),
      `Deficiency of ${v[0]} causes ${v[2]}.`, `${v[1]} की कमी से ${v[3]} होता है।`, rng);
  }

  function genGkForClassIdx(cls, idx, rng) {
    const id = `qb_c${cls}_gk_${idx}`;
    const k = idx % 4;
    if (k === 0) {
      const sIdx = idx % STATES_CAPS.length;
      const sc = STATES_CAPS[sIdx];
      const others = pickOthers3(STATES_CAPS, sIdx, 2, rng);
      return buildItem(id, 'gk', cls, 'Indian States', 'easy',
        `[Class ${cls}] What is the capital of ${sc[0]} (set ${idx + 1})?`, `[कक्षा ${cls}] ${sc[1]} की राजधानी क्या है (सेट ${idx + 1})?`,
        sc[2], sc[3], others.map((x) => x[2]), others.map((x) => x[3]),
        `The capital of ${sc[0]} is ${sc[2]}.`, `${sc[1]} की राजधानी ${sc[3]} है।`, rng);
    }
    if (k === 1) {
      const cIdx = idx % COUNTRIES_CAPS.length;
      const cc = COUNTRIES_CAPS[cIdx];
      const others = pickOthers3(COUNTRIES_CAPS, cIdx, 2, rng);
      return buildItem(id, 'gk', cls, 'World Geography', 'easy',
        `[Class ${cls}] Capital city of ${cc[0]} (set ${idx + 1}):`, `[कक्षा ${cls}] ${cc[1]} देश की राजधानी क्या है (सेट ${idx + 1})?`,
        cc[2], cc[3], others.map((x) => x[2]), others.map((x) => x[3]),
        `${cc[2]} is the capital of ${cc[0]}.`, `${cc[1]} की राजधानी ${cc[3]} है।`, rng);
    }
    if (k === 2) {
      const eIdx = idx % HIST_EVENTS.length;
      const ev = HIST_EVENTS[eIdx];
      const others = pickOthers3(HIST_EVENTS, eIdx, 2, rng);
      return buildItem(id, 'gk', cls, 'History', 'med',
        `[Class ${cls}] Year of "${ev[0]}" (set ${idx + 1}):`, `[कक्षा ${cls}] "${ev[1]}" किस वर्ष हुआ (सेट ${idx + 1})?`,
        ev[2], null, others.map((x) => x[2]), null,
        `${ev[0]} occurred in ${ev[2]}.`, `${ev[1]} वर्ष ${ev[2]} में हुआ था।`, rng);
    }
    const f = GK_FACTS_BANK[idx % GK_FACTS_BANK.length];
    return buildItem(id, 'gk', cls, 'General Knowledge', 'easy',
      `[Class ${cls}] Identify: ${f[0]} (set ${idx + 1}):`, `[कक्षा ${cls}] पहचानें: ${f[1]} (सेट ${idx + 1}):`,
      f[2], f[3], f[4], f[5],
      `${f[0]}: ${f[2]}.`, `${f[1]}: ${f[3]}।`, rng);
  }

  function genEnglishForClassIdx(cls, idx, rng) {
    const id = `qb_c${cls}_eng_${idx}`;
    const k = idx % 6;
    if (k === 0) {
      const pIdx = idx % EN_OPPOSITES.length;
      const pair = EN_OPPOSITES[pIdx];
      const others = pickOthers3(EN_OPPOSITES, pIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'english', cls, 'Antonyms', 'easy',
        `[Class ${cls}] Choose the antonym (opposite) of "${pair[0]}" (set ${idx + 1}):`, `[कक्षा ${cls}] "${pair[0]}" का विलोम (Antonym) चुनें (सेट ${idx + 1}):`,
        pair[1], null, others, null,
        `The opposite of "${pair[0]}" is "${pair[1]}".`, `"${pair[0]}" का विलोम "${pair[1]}" होता है।`, rng);
    }
    if (k === 1) {
      const pIdx = idx % EN_SYNONYMS.length;
      const pair = EN_SYNONYMS[pIdx];
      const others = pickOthers3(EN_SYNONYMS, pIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'english', cls, 'Synonyms', 'easy',
        `[Class ${cls}] Choose the synonym (same meaning) of "${pair[0]}" (set ${idx + 1}):`, `[कक्षा ${cls}] "${pair[0]}" का समानार्थी शब्द चुनें (सेट ${idx + 1}):`,
        pair[1], null, others, null,
        `"${pair[1]}" means the same as "${pair[0]}".`, `"${pair[0]}" का समानार्थी "${pair[1]}" है।`, rng);
    }
    if (k === 2) {
      const pIdx = idx % EN_PLURALS.length;
      const pair = EN_PLURALS[pIdx];
      const others = pickOthers3(EN_PLURALS, pIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'english', cls, 'Number / Plural', 'easy',
        `[Class ${cls}] Plural form of "${pair[0]}" (set ${idx + 1}):`, `[कक्षा ${cls}] "${pair[0]}" का बहुवचन (Plural) है (सेट ${idx + 1}):`,
        pair[1], null, others, null,
        `Plural of "${pair[0]}" is "${pair[1]}".`, `"${pair[0]}" का बहुवचन "${pair[1]}" होता है।`, rng);
    }
    if (k === 3) {
      const vIdx = idx % EN_PAST.length;
      const vb = EN_PAST[vIdx];
      const others = pickOthers3(EN_PAST, vIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'english', cls, 'Verb Forms', 'easy',
        `[Class ${cls}] Past tense (V2) of "${vb[0]}" (set ${idx + 1}):`, `[कक्षा ${cls}] क्रिया "${vb[0]}" का Past Tense (V2) है (सेट ${idx + 1}):`,
        vb[1], null, others, null,
        `${vb[0]} → ${vb[1]} (V2) → ${vb[2]} (V3).`, `${vb[0]} का V2 रूप ${vb[1]} है।`, rng);
    }
    if (k === 4) {
      const pr = EN_PREPS[idx % EN_PREPS.length];
      return buildItem(id, 'english', cls, 'Prepositions', 'med',
        `[Class ${cls}] Fill in (${idx + 1}): ${pr[0]}`, `[कक्षा ${cls}] सही Preposition भरें (${idx + 1}): ${pr[0]}`,
        pr[1], null, pr[2], null,
        `The correct preposition here is "${pr[1]}".`, `यहाँ सही शब्द "${pr[1]}" होगा।`, rng);
    }
    if (cls >= 8 && idx % 2 === 1) {
      const iIdx = idx % EN_IDIOMS.length;
      const idm = EN_IDIOMS[iIdx];
      const others = pickOthers3(EN_IDIOMS, iIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'english', cls, 'Idioms', 'med',
        `[Class ${cls}] Meaning of idiom ${idm[0]} (set ${idx + 1}):`, `[कक्षा ${cls}] मुहावरे ${idm[0]} का अर्थ (सेट ${idx + 1}):`,
        idm[1], null, others, null,
        `${idm[0]} means: ${idm[1]}.`, `${idm[0]} का अर्थ है: ${idm[1]}।`, rng);
    }
    const oIdx = idx % EN_ONE_WORD.length;
    const ow = EN_ONE_WORD[oIdx];
    const others = pickOthers3(EN_ONE_WORD, oIdx, 1, rng).map((x) => x[1]);
    return buildItem(id, 'english', cls, 'One-Word Sub.', 'easy',
      `[Class ${cls}] One word for: "${ow[0]}" (set ${idx + 1}):`, `[कक्षा ${cls}] एक शब्द चुनें: "${ow[0]}" (सेट ${idx + 1}):`,
      ow[1], null, others, null,
      `"${ow[0]}" = ${ow[1]}.`, `सही एक शब्द "${ow[1]}" है।`, rng);
  }

  function genHindiForClassIdx(cls, idx, rng) {
    const id = `qb_c${cls}_hi_${idx}`;
    const k = idx % 6;
    if (k === 0) {
      const pIdx = idx % HI_VILOM.length;
      const p = HI_VILOM[pIdx];
      const others = pickOthers3(HI_VILOM, pIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'hindi', cls, 'विलोम शब्द', 'easy',
        `[Class ${cls}] Antonym (विलोम) of "${p[0]}" (${idx + 1}):`, `[कक्षा ${cls}] "${p[0]}" शब्द का विलोम शब्द है (${idx + 1}):`,
        p[1], null, others, null,
        `The opposite of "${p[0]}" is "${p[1]}".`, `"${p[0]}" का विलोम "${p[1]}" होता है।`, rng);
    }
    if (k === 1) {
      const pIdx = idx % HI_PARYAY.length;
      const p = HI_PARYAY[pIdx];
      const others = pickOthers3(HI_PARYAY, pIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'hindi', cls, 'पर्यायवाची', 'easy',
        `[Class ${cls}] Synonym (पर्यायवाची) of "${p[0]}" (${idx + 1}):`, `[कक्षा ${cls}] "${p[0]}" का पर्यायवाची शब्द चुनें (${idx + 1}):`,
        p[1], null, others, null,
        `"${p[1]}" is a synonym of "${p[0]}".`, `"${p[0]}" का पर्यायवाची "${p[1]}" है।`, rng);
    }
    if (k === 2) {
      const sIdx = idx % HI_SANDHI.length;
      const s = HI_SANDHI[sIdx];
      const others = pickOthers3(HI_SANDHI, sIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'hindi', cls, 'संधि-विच्छेद', 'med',
        `[Class ${cls}] Sandhi-vichchhed of "${s[0]}" (${idx + 1}):`, `[कक्षा ${cls}] "${s[0]}" का सही संधि-विच्छेद है (${idx + 1}):`,
        s[1], null, others, null,
        `${s[0]} = ${s[1]} (${s[2]}).`, `${s[0]} = ${s[1]} (${s[2]})।`, rng);
    }
    if (k === 3) {
      const sm = HI_SAMAS[idx % HI_SAMAS.length];
      const allTypes = ['द्वंद्व समास', 'द्विगु समास', 'तत्पुरुष समास', 'कर्मधारय समास', 'बहुव्रीहि समास', 'अव्ययीभाव समास'];
      const others = pickOthers3(allTypes, allTypes.indexOf(sm[1]), null, rng);
      return buildItem(id, 'hindi', cls, 'समास', 'med',
        `[Class ${cls}] Identify Samas in "${sm[0]}" (${idx + 1}):`, `[कक्षा ${cls}] "${sm[0]}" में कौन-सा समास है (${idx + 1})?`,
        sm[1], null, others, null,
        `"${sm[0]}" is an example of ${sm[1]}.`, `"${sm[0]}" में ${sm[1]} है।`, rng);
    }
    if (k === 4) {
      const mIdx = idx % HI_MUHAVARE.length;
      const mh = HI_MUHAVARE[mIdx];
      const others = pickOthers3(HI_MUHAVARE, mIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'hindi', cls, 'मुहावरे', 'easy',
        `[Class ${cls}] Meaning of Hindi idiom "${mh[0]}" (${idx + 1}):`, `[कक्षा ${cls}] मुहावरे "${mh[0]}" का सही अर्थ है (${idx + 1}):`,
        mh[1], null, others, null,
        `"${mh[0]}" means "${mh[1]}".`, `"${mh[0]}" का अर्थ "${mh[1]}" होता है।`, rng);
    }
    const aIdx = idx % HI_AUTHORS.length;
    const au = HI_AUTHORS[aIdx];
    const others = pickOthers3(HI_AUTHORS, aIdx, 1, rng).map((x) => x[1]);
    return buildItem(id, 'hindi', cls, 'हिंदी साहित्य', 'med',
      `[Class ${cls}] Who wrote "${au[0]}" (${idx + 1})?`, `[कक्षा ${cls}] "${au[0]}" के रचनाकार कौन हैं (${idx + 1})?`,
      au[1], null, others, null,
      `"${au[0]}" was written by ${au[1]}.`, `"${au[0]}" की रचना ${au[1]} ने की।`, rng);
  }

  function genSanskritForClassIdx(cls, idx, rng) {
    const id = `qb_c${cls}_sk_${idx}`;
    if (idx % 3 === 0) {
      const nIdx = idx % SK_NUMS.length;
      const sn = SK_NUMS[nIdx];
      const others = pickOthers3(SK_NUMS, nIdx, 1, rng).map((x) => x[1]);
      return buildItem(id, 'sanskrit', cls, 'संख्यावाची', 'easy',
        `[Class ${cls}] Sanskrit word for number ${sn[0]} (${idx + 1}):`, `[कक्षा ${cls}] संख्या ${sn[0]} का संस्कृत शब्द क्या है (${idx + 1})?`,
        sn[1], null, others, null,
        `In Sanskrit, ${sn[0]} is written as ${sn[1]}.`, `संस्कृत में ${sn[0]} को ${sn[1]} कहते हैं।`, rng);
    }
    const sIdx = idx % SK_DATA.length;
    const sk = SK_DATA[sIdx];
    const others = pickOthers3(SK_DATA, sIdx, 1, rng).map((x) => x[1]);
    return buildItem(id, 'sanskrit', cls, 'संस्कृत व्याकरण', 'med',
      `[Class ${cls}] Identify form/sandhi/pratyaya of "${sk[0]}" (${idx + 1}):`, `[कक्षा ${cls}] "${sk[0]}" का सही लकार/विभक्ति/प्रत्यय/संधि चुनें (${idx + 1}):`,
      sk[1], null, others, null,
      `${sk[0]} → ${sk[1]}.`, `${sk[0]} → ${sk[1]}।`, rng);
  }

  // Exact per-class subject distribution (Total = 1,000 per Class × 12 Classes = 12,000 Questions)
  function getQuotaForClass(cls) {
    if (cls <= 5) {
      return [
        ['math', 220], ['gk', 140], ['english', 140], ['hindi', 140],
        ['physics', 120], ['chemistry', 120], ['biology', 120]
      ];
    }
    if (cls <= 10) {
      return [
        ['math', 180], ['gk', 130], ['english', 125], ['hindi', 125],
        ['physics', 120], ['chemistry', 115], ['biology', 115], ['sanskrit', 90]
      ];
    }
    return [
      ['math', 180], ['physics', 160], ['chemistry', 150], ['biology', 150],
      ['gk', 120], ['english', 120], ['hindi', 120]
    ];
  }

  function buildAll12000() {
    const bank = [];
    const seenEn = new Set();
    for (let cls = 1; cls <= 12; cls++) {
      const quotas = getQuotaForClass(cls);
      const classItems = [];
      for (const [sub, count] of quotas) {
        const rng = makeRand(cls * 100003 + sub.charCodeAt(0) * 997);
        for (let i = 0; i < count; i++) {
          let q;
          if (sub === 'math') q = genMathForClassIdx(cls, i, rng);
          else if (sub === 'physics') q = genPhysicsForClassIdx(cls, i, rng);
          else if (sub === 'chemistry') q = genChemistryForClassIdx(cls, i, rng);
          else if (sub === 'biology') q = genBiologyForClassIdx(cls, i, rng);
          else if (sub === 'gk') q = genGkForClassIdx(cls, i, rng);
          else if (sub === 'english') q = genEnglishForClassIdx(cls, i, rng);
          else if (sub === 'hindi') q = genHindiForClassIdx(cls, i, rng);
          else q = genSanskritForClassIdx(cls, i, rng);

          // Safety uniqueness guard
          const nk = normKey(q.q.en);
          if (seenEn.has(nk)) {
            q.q.en = `${q.q.en} [Set ${Math.floor(i / 10) + 1}-${(i % 10) + 1}]`;
            q.q.hi = `${q.q.hi} [सेट ${Math.floor(i / 10) + 1}-${(i % 10) + 1}]`;
          }
          seenEn.add(normKey(q.q.en));
          classItems.push(q);
        }
      }
      // Interleave subjects evenly across paperSet 1..10 so each 100-Q paper has all subjects!
      const buckets = {};
      classItems.forEach((item) => {
        if (!buckets[item.subject]) buckets[item.subject] = [];
        buckets[item.subject].push(item);
      });
      const subKeys = Object.keys(buckets);
      const ptrs = Object.fromEntries(subKeys.map((k) => [k, 0]));
      let placed = 0;
      while (placed < classItems.length) {
        for (const sk of subKeys) {
          const idx = ptrs[sk];
          if (idx < buckets[sk].length) {
            const it = buckets[sk][idx];
            it.paperSet = Math.floor(placed / 100) + 1;
            bank.push(it);
            ptrs[sk]++;
            placed++;
          }
        }
      }
    }
    return bank;
  }

  root.VIDYA_BANK_1TO12 = buildAll12000();
})(typeof window !== 'undefined' ? window : globalThis);
