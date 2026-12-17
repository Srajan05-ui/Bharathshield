// Deterministic indicators describe literal surface patterns only; they never prove fraud or safety.
const indicators = [
  { label: 'Mentions an OTP, PIN, CVV or password', pattern: /\b(?:otp|pin|cvv|password)\b/i },
  { label: 'Uses urgency language', pattern: /\b(?:urgent|immediately|right now|act now)\b/i },
  { label: 'Mentions an advance or registration fee', pattern: /\b(?:advance fee|registration fee|processing fee)\b/i },
  { label: 'Contains a web link', pattern: /https?:\/\/[^\s]+/i },
];

export function detectedIndicators(text) {
  return indicators.filter(item => item.pattern.test(text)).map(item => item.label);
}

const indicatorCatalog = [
  {
    id: 'credential_request',
    pattern: /(?:\b(?:otp|one[\s-]?time[\s-]?password|upi[\s-]?pin|pin|cvv|password|passcode)\b|ओटीपी|पिन|पासवर्ड)/i,
    labels: {
      en: { label: 'Request for credentials', reason: 'Explicitly mentions OTP, PIN, CVV, or password.' },
      hi: { label: 'गोपनीय जानकारी (OTP/PIN) की माँग', reason: 'संदेश में OTP, PIN, CVV या पासवर्ड का सीधा उल्लेख है।' },
      mr: { label: 'गोपनीय माहितीची (OTP/PIN) मागणी', reason: 'संदेशात OTP, PIN, CVV किंवा पासवर्डचा थेट उल्लेख आहे.' },
    },
  },
  {
    id: 'urgency',
    pattern: /(?:\b(?:urgent|immediately|right now|act now|within \d+ hours?|blocked|suspended|freeze|frozen|expire)\b|तुरंत|अभी|तत्काळ|ब्लॉक|बंद)/i,
    labels: {
      en: { label: 'Urgency or deadline pressure', reason: 'Uses immediate deadlines or threats of account blocking.' },
      hi: { label: 'जल्दबाज़ी या खाता बंद करने का दबाव', reason: 'तुरंत कार्रवाई करने या खाता ब्लॉक होने की चेतावनी दी गई है।' },
      mr: { label: 'तातडी किंवा खाते बंद करण्याची भीती', reason: 'तात्काळ कृती करण्याचा दबाव किंवा खाते ब्लॉक होण्याची धमकी आहे.' },
    },
  },
  {
    id: 'advance_fee',
    pattern: /(?:\b(?:advance fee|registration fee|processing fee|security deposit|pay now|transfer money|send money)\b|रजिस्ट्रेशन शुल्क|अग्रिम|पैसे भेजें|पैसे पाठवा)/i,
    labels: {
      en: { label: 'Advance fee or payment demand', reason: 'Mentions a registration, processing, or advance transfer.' },
      hi: { label: 'अग्रिम शुल्क या भुगतान की माँग', reason: 'रजिस्ट्रेशन, प्रोसेसिंग या अग्रिम भुगतान का उल्लेख है।' },
      mr: { label: 'अगाऊ शुल्क किंवा पेमेंटची मागणी', reason: 'नोंदणी, प्रोसेसिंग किंवा आगाऊ पैसे पाठवण्याचा उल्लेख आहे.' },
    },
  },
  {
    id: 'impersonation',
    pattern: /(?:\b(?:rbi|bank officer|police|cbi|enforcement directorate|digital arrest|customs|trai|kyc|customer care)\b|पुलिस|डिजिटल अरेस्ट|केवायसी|बैंक अधिकारी|पोलीस|बँक अधिकारी)/i,
    labels: {
      en: { label: 'Possible impersonation / authority claim', reason: 'References a bank, regulator, KYC desk, or law-enforcement authority.' },
      hi: { label: 'बैंक या सरकारी अधिकारी बनने का दावा', reason: 'संदेश में बैंक, RBI, पुलिस, CBI या KYC अधिकारी का नाम लिया गया है।' },
      mr: { label: 'बँक किंवा सरकारी अधिकारी असल्याचे भासवणे', reason: 'संदेशात बँक, RBI, पोलीस, CBI किंवा KYC अधिकाऱ्याचा उल्लेख आहे.' },
    },
  },
  {
    id: 'upi_qr_trap',
    pattern: /(?:\b(?:qr|scan|collect request|receive money|cashback|refund)\b.*\b(?:pin|upi|approve|scan)\b|\b(?:pin|upi)\b.*\b(?:receive|refund|cashback)\b|क्यूआर|स्कैन|पैसे पाने के लिए|पैसे मिळवण्यासाठी)/i,
    labels: {
      en: { label: 'UPI PIN / QR receive-money trap', reason: 'Links receiving money or refunds with scanning a QR code or entering a PIN.' },
      hi: { label: 'पैसे पाने के नाम पर UPI PIN / QR जाल', reason: 'रिफंड या पैसे पाने के लिए QR स्कैन या PIN डालने की बात है।' },
      mr: { label: 'पैसे मिळवण्याच्या नावाखाली UPI PIN / QR सापळा', reason: 'रिफंड किंवा पैसे मिळवण्यासाठी QR स्कॅन किंवा PIN टाकण्यास सांगितले आहे.' },
    },
  },
  {
    id: 'suspicious_link',
    pattern: /(?:https?:\/\/[^\s]+|\b(?:click here|verify account|update kyc|anydesk|teamviewer)\b|लिंक पर क्लिक|लिंकवर क्लिक)/i,
    labels: {
      en: { label: 'Web link or remote-access prompt', reason: 'Includes a clickable URL, verification prompt, or screen-sharing tool.' },
      hi: { label: 'संदिग्ध वेब लिंक या रिमोट-एक्सेस संकेत', reason: 'लिंक खोलने, खाता सत्यापित करने या स्क्रीन-शेयरिंग ऐप का उल्लेख है।' },
      mr: { label: 'संशयास्पद वेब लिंक किंवा रिमोट-अ‍ॅक्सेस संकेत', reason: 'लिंक उघडणे, खाते पडताळणी किंवा स्क्रीन-शेअरिंग अ‍ॅपचा उल्लेख आहे.' },
    },
  },
];

export function explainWarningSigns(text, matches = [], lang = 'en', backendIndicators = []) {
  const locale = ['en', 'hi', 'mr'].includes(lang) ? lang : 'en';
  const foundMap = new Map();

  for (const spec of indicatorCatalog) {
    if (spec.pattern.test(text || '')) {
      const copy = spec.labels[locale];
      foundMap.set(spec.id, { id: spec.id, label: copy.label, reason: copy.reason });
    }
  }

  for (const item of backendIndicators || []) {
    if (item?.indicator && !foundMap.has(item.indicator)) {
      const catalogMatch = indicatorCatalog.find(spec => spec.id === item.indicator);
      const copy = catalogMatch ? catalogMatch.labels[locale] : { label: item.label || item.indicator, reason: item.reason || '' };
      foundMap.set(item.indicator, { id: item.indicator, label: copy.label, reason: copy.reason });
    }
  }

  const seenAdvice = new Set();
  const generalAdvice = [];
  for (const match of matches || []) {
    const sourceTitle = match.title || match.category || 'Guidance';
    for (const sign of match.warning_signs || []) {
      const key = String(sign).trim();
      if (key && !seenAdvice.has(key)) {
        seenAdvice.add(key);
        generalAdvice.push({ text: key, sourceTitle });
      }
    }
  }

  return { found: [...foundMap.values()], generalAdvice };
}

export const recoveryScenarios = {
  money: {
    title: 'I sent money or noticed an unauthorized transaction',
    steps: [
      'Contact your bank or payment provider immediately using an official number you find independently.',
      'Report financial cyber fraud through 1930 or the National Cybercrime Reporting Portal.',
      'Keep transaction IDs, UTR numbers, screenshots, and relevant evidence for your bank or official report.',
    ],
    source: 'https://cybercrime.gov.in/Webform/cyber_suspect.aspx',
  },
  credentials: {
    title: 'I shared an OTP, PIN or password',
    steps: [
      'Contact the affected bank or service through its official channel immediately.',
      'Change affected passwords or UPI PINs using the official app or website; follow the provider’s account-recovery instructions.',
      'Check for unauthorized transactions and report suspected cybercrime through 1930 or the official portal.',
    ],
    source: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2024-0050&pageid=PUBVLNOTES02',
  },
  link: {
    title: 'I clicked a suspicious link',
    steps: [
      'Stop interacting with the site immediately and close the tab; do not enter any more information.',
      'If you entered credentials, change them through the official service and contact the relevant provider.',
      'Monitor bank and messaging accounts for unexpected logins and report suspected cybercrime through the official portal.',
    ],
    source: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2024-0050&pageid=PUBVLNOTES02',
  },
  app: {
    title: 'I installed an unknown or remote-access app',
    steps: [
      'Disconnect mobile data/Wi-Fi temporarily if you suspect active remote control, and stop using the app.',
      'Contact your bank immediately via an official number if financial apps were open or details may be affected.',
      'Uninstall the unknown app or seek device-security help from your device maker or a trusted technician, then report at cybercrime.gov.in.',
    ],
    source: 'https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53185',
  },
};

const localizedRecovery = {
  en: {
    money: {
      id: 'money',
      badge: 'FINANCIAL EMERGENCY',
      title: 'I sent money or noticed an unauthorized transaction',
      urgencyNote: 'Time matters most for payment holds. Contact your bank and 1930 right away.',
      steps: [
        'Call your bank or payment app’s official helpline (from the back of your card or official app) to freeze or flag the transaction.',
        'Call National Cybercrime Helpline 1930 or submit details on the National Cybercrime Reporting Portal.',
        'Save the UTR/reference number, sender details, date/time, and screenshots as evidence.',
        'Never pay any “recovery agent” or click third-party links promising instant refunds.',
      ],
      sourceTitle: 'National Cybercrime Reporting Portal (Suspect / Incident)',
      source: 'https://cybercrime.gov.in/Webform/cyber_suspect.aspx',
      lastReviewed: '2026-12-16',
    },
    credentials: {
      id: 'credentials',
      badge: 'ACCOUNT SECURITY',
      title: 'I shared an OTP, PIN or password',
      urgencyNote: 'Secure your banking and messaging logins before anyone else uses them.',
      steps: [
        'Call your bank through its official website/card number immediately to lock cards, net banking, or UPI.',
        'Change your banking password, UPI PIN, and email password from the official app or website.',
        'Review recent account activity and linked devices; log out any unrecognized sessions.',
        'If any money moved or fraud was attempted, call 1930 and file on cybercrime.gov.in.',
      ],
      sourceTitle: 'CERT-In Advisory on credential & phishing safety',
      source: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2024-0050&pageid=PUBVLNOTES02',
      lastReviewed: '2026-12-16',
    },
    link: {
      id: 'link',
      badge: 'PHISHING RESPONSE',
      title: 'I clicked a suspicious link',
      urgencyNote: 'Clicking alone is less risky than entering details—stop now and check logins.',
      steps: [
        'Close the page immediately and do not enter phone numbers, OTPs, card numbers, or pairing codes.',
        'If you typed any password or PIN, change it immediately via the real official app or site.',
        'Check WhatsApp/email “Linked Devices” and remove anything you do not recognize.',
        'Keep the message screenshot and report the URL at cybercrime.gov.in.',
      ],
      sourceTitle: 'CERT-In Advisory on malicious links & phishing',
      source: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2024-0050&pageid=PUBVLNOTES02',
      lastReviewed: '2026-12-16',
    },
    app: {
      id: 'app',
      badge: 'DEVICE SAFETY',
      title: 'I installed an unknown or remote-access app',
      urgencyNote: 'Remote-access or APK apps can view screens and OTP notifications.',
      steps: [
        'Turn off Wi-Fi and mobile data temporarily so an unknown remote session cannot continue.',
        'Uninstall the unknown APK or remote-access app (such as screen-sharing tools installed on a caller’s instruction).',
        'Call your bank from another safe phone if banking apps were opened during the session.',
        'Seek device assistance from your manufacturer/trusted technician and report on cybercrime.gov.in.',
      ],
      sourceTitle: 'RBI caution against fraudulent remote-access apps',
      source: 'https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53185',
      lastReviewed: '2026-12-16',
    },
  },
  hi: {
    money: {
      id: 'money',
      badge: 'वित्तीय आपातकाल',
      title: 'मैंने पैसे भेज दिए या अनधिकृत लेनदेन दिखा',
      urgencyNote: 'भुगतान रोकने के लिए समय सबसे महत्वपूर्ण है। तुरंत बैंक और 1930 से संपर्क करें।',
      steps: [
        'अपने बैंक कार्ड के पीछे या आधिकारिक ऐप में दिए नंबर पर तुरंत कॉल करके खाता/कार्ड/UPI होल्ड कराएँ।',
        'राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें या आधिकारिक पोर्टल पर शिकायत दर्ज करें।',
        'UTR नंबर, ट्रांज़ैक्शन समय, कॉल नंबर और स्क्रीनशॉट सबूत के तौर पर सुरक्षित रखें।',
        'पैसे वापस दिलाने का दावा करने वाले किसी भी “रिकवरी एजेंट” को पैसे न दें।',
      ],
      sourceTitle: 'राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल',
      source: 'https://cybercrime.gov.in/Webform/cyber_suspect.aspx',
      lastReviewed: '2026-12-16',
    },
    credentials: {
      id: 'credentials',
      badge: 'खाता सुरक्षा',
      title: 'मैंने OTP, PIN या पासवर्ड साझा कर दिया',
      urgencyNote: 'किसी और के उपयोग से पहले तुरंत अपने बैंकिंग और ईमेल लॉगिन सुरक्षित करें।',
      steps: [
        'आधिकारिक वेबसाइट या कार्ड नंबर से बैंक को तुरंत कॉल करके कार्ड, नेटबैंकिंग या UPI लॉक कराएँ।',
        'आधिकारिक ऐप से अपना बैंकिंग पासवर्ड, UPI PIN और ईमेल पासवर्ड तुरंत बदलें।',
        'हाल के लेनदेन और लॉग-इन डिवाइस जाँचें; अज्ञात सेशन लॉग-आउट करें।',
        'यदि पैसे कटे हैं या प्रयास हुआ है, तो 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।',
      ],
      sourceTitle: 'CERT-In सुरक्षा सलाह',
      source: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2024-0050&pageid=PUBVLNOTES02',
      lastReviewed: '2026-12-16',
    },
    link: {
      id: 'link',
      badge: 'फ़िशिंग सुरक्षा',
      title: 'मैंने एक संदिग्ध लिंक पर क्लिक किया',
      urgencyNote: 'आगे कोई जानकारी न भरें—तुरंत पेज बंद करें और अपने खाते जाँचें।',
      steps: [
        'पेज तुरंत बंद करें; फ़ोन नंबर, OTP, कार्ड विवरण या पेयरिंग कोड बिल्कुल न भरें।',
        'यदि आपने कोई पासवर्ड या PIN डाला है, तो तुरंत असली आधिकारिक ऐप से उसे बदलें।',
        'WhatsApp और ईमेल में “Linked Devices” जाँचें और अज्ञात डिवाइस हटाएँ।',
        'संदेश का स्क्रीनशॉट रखें और संदिग्ध लिंक की रिपोर्ट cybercrime.gov.in पर करें।',
      ],
      sourceTitle: 'CERT-In फ़िशिंग व संदिग्ध लिंक सलाह',
      source: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2024-0050&pageid=PUBVLNOTES02',
      lastReviewed: '2026-12-16',
    },
    app: {
      id: 'app',
      badge: 'डिवाइस सुरक्षा',
      title: 'मैंने अनजान या रिमोट-एक्सेस ऐप इंस्टॉल किया',
      urgencyNote: 'रिमोट-एक्सेस या अनजान APK ऐप आपकी स्क्रीन और OTP देख सकते हैं।',
      steps: [
        'अज्ञात रिमोट सेशन रोकने के लिए कुछ समय के लिए मोबाइल डेटा और Wi-Fi बंद करें।',
        'कॉलर के कहने पर इंस्टॉल किया गया अनजान APK या स्क्रीन-शेयरिंग ऐप तुरंत अनइंस्टॉल करें।',
        'यदि इस दौरान बैंकिंग ऐप खोले गए थे, तो किसी अन्य सुरक्षित फ़ोन से बैंक को कॉल करें।',
        'डिवाइस निर्माता या विश्वसनीय तकनीशियन से जाँच कराएँ और cybercrime.gov.in पर रिपोर्ट करें।',
      ],
      sourceTitle: 'रिमोट-एक्सेस ऐप धोखाधड़ी पर RBI चेतावनी',
      source: 'https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53185',
      lastReviewed: '2026-12-16',
    },
  },
  mr: {
    money: {
      id: 'money',
      badge: 'आर्थिक आणीबाणी',
      title: 'मी पैसे पाठवले किंवा अनधिकृत व्यवहार दिसला',
      urgencyNote: 'पैसे थांबवण्यासाठी वेळ खूप महत्त्वाचा आहे. लगेच बँक आणि 1930 शी संपर्क साधा.',
      steps: [
        'तुमच्या कार्डच्या मागील किंवा अधिकृत अ‍ॅपमधील नंबरवर कॉल करून खाते/कार्ड/UPI तात्काळ ब्लॉक करा.',
        'राष्ट्रीय सायबर गुन्हा हेल्पलाइन 1930 वर कॉल करा किंवा अधिकृत पोर्टलवर तक्रार नोंदवा.',
        'UTR क्रमांक, व्यवहाराची वेळ, कॉल नंबर आणि स्क्रीनशॉट पुरावा म्हणून जतन करा.',
        'पैसे परत मिळवून देण्याचा दावा करणाऱ्या कोणत्याही “रिकव्हरी एजंट”ला पैसे देऊ नका.',
      ],
      sourceTitle: 'राष्ट्रीय सायबर गुन्हा तक्रार पोर्टल',
      source: 'https://cybercrime.gov.in/Webform/cyber_suspect.aspx',
      lastReviewed: '2026-12-16',
    },
    credentials: {
      id: 'credentials',
      badge: 'खाते सुरक्षा',
      title: 'मी OTP, PIN किंवा पासवर्ड शेअर केला',
      urgencyNote: 'इतरांनी वापरण्यापूर्वी लगेच तुमचे बँकिंग आणि ईमेल लॉगिन सुरक्षित करा.',
      steps: [
        'अधिकृत वेबसाइट किंवा कार्डवरील नंबरवरून बँकेला कॉल करून कार्ड, नेटबँकिंग किंवा UPI बंद करा.',
        'अधिकृत अ‍ॅपमधून बँकिंग पासवर्ड, UPI PIN आणि ईमेल पासवर्ड तात्काळ बदला.',
        'अलीकडील व्यवहार आणि लॉगिन केलेली उपकरणे तपासा; अनोळखी सेशन लॉग-आउट करा.',
        'पैसे गेले असल्यास किंवा फसवणुकीचा प्रयत्न झाल्यास 1930 वर कॉल करा व cybercrime.gov.in वर तक्रार करा.',
      ],
      sourceTitle: 'CERT-In सुरक्षा मार्गदर्शन',
      source: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2024-0050&pageid=PUBVLNOTES02',
      lastReviewed: '2026-12-16',
    },
    link: {
      id: 'link',
      badge: 'फिशिंग प्रतिसाद',
      title: 'मी संशयास्पद लिंकवर क्लिक केले',
      urgencyNote: 'पुढे कोणतीही माहिती भरू नका—पेज लगेच बंद करा आणि खाती तपासा.',
      steps: [
        'ब्राउझर टॅब लगेच बंद करा; फोन नंबर, OTP, कार्ड तपशील किंवा पेअरिंग कोड भरू नका.',
        'कोणताही पासवर्ड किंवा PIN टाकला असल्यास खऱ्या अधिकृत अ‍ॅपमधून तात्काळ बदला.',
        'WhatsApp आणि ईमेलमधील “Linked Devices” तपासा आणि अनोळखी डिव्हाइस काढून टाका.',
        'संदेशाचा स्क्रीनशॉट ठेवा आणि लिंकची तक्रार cybercrime.gov.in वर करा.',
      ],
      sourceTitle: 'CERT-In संदिग्ध लिंक मार्गदर्शन',
      source: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2024-0050&pageid=PUBVLNOTES02',
      lastReviewed: '2026-12-16',
    },
    app: {
      id: 'app',
      badge: 'डिव्हाइस सुरक्षा',
      title: 'मी अनोळखी किंवा रिमोट-अ‍ॅक्सेस अ‍ॅप इन्स्टॉल केले',
      urgencyNote: 'रिमोट-अ‍ॅक्सेस किंवा अनोळखी APK अ‍ॅप्स तुमची स्क्रीन आणि OTP वाचू शकतात.',
      steps: [
        'अनोळखी रिमोट नियंत्रण थांबवण्यासाठी तात्पुरते Wi-Fi आणि मोबाइल डेटा बंद करा.',
        'कॉलरच्या सांगण्यावरून घेतलेले अनोळखी APK किंवा स्क्रीन-शेअरिंग अ‍ॅप लगेच अनइन्स्टॉल करा.',
        'दरम्यान बँकिंग अ‍ॅप्स उघडली असल्यास दुसऱ्या सुरक्षित फोनवरून बँकेशी संपर्क साधा.',
        'विश्वासू तंत्रज्ञाकडून डिव्हाइस तपासून घ्या आणि cybercrime.gov.in वर तक्रार नोंदवा.',
      ],
      sourceTitle: 'रिमोट-अ‍ॅक्सेस अ‍ॅप फसवणुकीबाबत RBI इशारा',
      source: 'https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53185',
      lastReviewed: '2026-12-16',
    },
  },
};

export function getRecoveryScenarios(lang = 'en') {
  return localizedRecovery[lang] || localizedRecovery.en;
}

const upiScenariosData = {
  en: [
    {
      id: 'pin-to-receive',
      title: '“Enter your UPI PIN to receive money”',
      riskTag: 'HIGH RISK PATTERN',
      guidance: 'RBI warns that you NEVER need to enter your UPI PIN to receive money. Entering a UPI PIN only authorizes money going OUT of your account.',
      nextSteps: [
        'Cancel the screen immediately without entering your PIN.',
        'Block or report the sender inside your UPI app.',
        'If you already entered your PIN and money left, call 1930 and your bank at once.',
      ],
      sourceTitle: 'RBI BE(A)WARE Fraud Awareness Booklet',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'qr-refund',
      title: '“Scan this QR code to claim a refund or prize”',
      riskTag: 'QR TRAP',
      guidance: 'Scanning a QR code in a payment app initiates an outgoing payment, not an incoming credit. Legitimate refunds return directly to the original payment source.',
      nextSteps: [
        'Do not scan any QR code sent to you to “receive” funds.',
        'Verify any merchant refund only inside the official app where you ordered.',
      ],
      sourceTitle: 'NPCI UPI Fraud Awareness',
      sourceUrl: 'https://www.npci.org.in/fraud-awareness',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'collect-request',
      title: '“Approve this Collect / Request Money prompt to get paid”',
      riskTag: 'COLLECT DEBIT',
      guidance: 'A UPI Collect request asks YOU to pay the sender. Approving it with your PIN deducts money from your linked bank account.',
      nextSteps: [
        'Tap Decline / Reject on unexpected Collect requests.',
        'Never confuse a “Request” notification with an incoming credit SMS.',
      ],
      sourceTitle: 'RBI BE(A)WARE Fraud Awareness Booklet',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'screen-share-upi',
      title: '“Install a screen-sharing app so support can fix UPI”',
      riskTag: 'REMOTE TAKEOVER',
      guidance: 'Customer support never asks you to install screen-sharing or remote-access apps. Attackers use them to watch OTPs and UPI screens.',
      nextSteps: [
        'End the call and uninstall any requested remote-access app.',
        'Use only the help section inside your official UPI or bank app.',
      ],
      sourceTitle: 'RBI BE(A)WARE Fraud Awareness Booklet',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
  ],
  hi: [
    {
      id: 'pin-to-receive',
      title: '“पैसे प्राप्त करने के लिए अपना UPI PIN डालें”',
      riskTag: 'उच्च जोखिम पैटर्न',
      guidance: 'RBI स्पष्ट करता है कि पैसे प्राप्त करने के लिए कभी भी UPI PIN नहीं डालना पड़ता। PIN डालने से पैसा आपके खाते से बाहर जाता है।',
      nextSteps: [
        'PIN डाले बिना तुरंत स्क्रीन बंद करें।',
        'अपने UPI ऐप में भेजने वाले को ब्लॉक या रिपोर्ट करें।',
        'यदि PIN डाल दिया है और पैसे कट गए हैं, तो तुरंत बैंक और 1930 पर कॉल करें।',
      ],
      sourceTitle: 'RBI BE(A)WARE धोखाधड़ी जागरूकता पुस्तिका',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'qr-refund',
      title: '“रिफंड या इनाम पाने के लिए यह QR कोड स्कैन करें”',
      riskTag: 'QR जाल',
      guidance: 'पेमेंट ऐप में QR कोड स्कैन करने से भुगतान कटता है, पैसा आता नहीं है। असली रिफंड सीधे पुराने भुगतान माध्यम में वापस आता है।',
      nextSteps: [
        'पैसे “पाने” के लिए भेजा गया कोई भी QR कोड स्कैन न करें।',
        'रिफंड की स्थिति केवल आधिकारिक ऑर्डर ऐप के अंदर ही जाँचें।',
      ],
      sourceTitle: 'NPCI UPI धोखाधड़ी जागरूकता',
      sourceUrl: 'https://www.npci.org.in/fraud-awareness',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'collect-request',
      title: '“पैसे पाने के लिए यह Collect / Request Money अनुरोध स्वीकार करें”',
      riskTag: 'कलेक्ट डेबिट',
      guidance: 'UPI Collect अनुरोध का अर्थ है कि आपसे पैसे माँगे जा रहे हैं। PIN डालकर स्वीकार करने पर आपके खाते से पैसे कटेंगे।',
      nextSteps: [
        'अज्ञात Collect अनुरोध को तुरंत Decline / Reject करें।',
        'किसी भी “Request” नोटिफिकेशन को पैसा आने का SMS न समझें।',
      ],
      sourceTitle: 'RBI BE(A)WARE धोखाधड़ी जागरूकता पुस्तिका',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'screen-share-upi',
      title: '“UPI ठीक करने के लिए स्क्रीन-शेयरिंग ऐप इंस्टॉल करें”',
      riskTag: 'रिमोट नियंत्रण',
      guidance: 'असली ग्राहक सेवा कभी स्क्रीन-शेयरिंग या रिमोट-एक्सेस ऐप इंस्टॉल करने को नहीं कहती। ठग इससे OTP और PIN देख लेते हैं।',
      nextSteps: [
        'कॉल तुरंत काटें और ऐसा कोई भी ऐप अनइंस्टॉल करें।',
        'सहायता के लिए केवल अपने आधिकारिक बैंक या UPI ऐप के अंदर मौजूद Help विकल्प चुनें।',
      ],
      sourceTitle: 'RBI BE(A)WARE धोखाधड़ी जागरूकता पुस्तिका',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
  ],
  mr: [
    {
      id: 'pin-to-receive',
      title: '“पैसे मिळवण्यासाठी तुमचा UPI PIN टाका”',
      riskTag: 'उच्च धोका प्रकार',
      guidance: 'RBI स्पष्ट सांगते की पैसे मिळवण्यासाठी कधीही UPI PIN टाकावा लागत नाही. PIN टाकल्याने तुमच्या खात्यातून पैसे बाहेर जातात.',
      nextSteps: [
        'PIN न टाकता स्क्रीन तात्काळ बंद करा.',
        'तुमच्या UPI अ‍ॅपमध्ये पाठवणाऱ्याला ब्लॉक किंवा रिपोर्ट करा.',
        'आधीच PIN टाकून पैसे कटले असतील, तर लगेच बँक आणि 1930 वर कॉल करा.',
      ],
      sourceTitle: 'RBI BE(A)WARE फसवणूक जागरूकता पुस्तिका',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'qr-refund',
      title: '“रिफंड किंवा बक्षीस मिळवण्यासाठी हा QR कोड स्कॅन करा”',
      riskTag: 'QR सापळा',
      guidance: 'पेमेंट अ‍ॅपमध्ये QR कोड स्कॅन केल्यास पैसे खात्यातून जातात, मिळत नाहीत. खरा रिफंड थेट मूळ पेमेंट खात्यात जमा होतो.',
      nextSteps: [
        'पैसे “मिळवण्यासाठी” पाठवलेला कोणताही QR कोड स्कॅन करू नका.',
        'रिफंडची स्थिती फक्त अधिकृत ऑर्डर अ‍ॅपमध्येच तपासा.',
      ],
      sourceTitle: 'NPCI UPI फसवणूक जागरूकता',
      sourceUrl: 'https://www.npci.org.in/fraud-awareness',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'collect-request',
      title: '“पैसे मिळवण्यासाठी ही Collect / Request Money विनंती मंजूर करा”',
      riskTag: 'कलेक्ट डेबिट',
      guidance: 'UPI Collect विनंती म्हणजे तुमच्याकडून पैसे मागणे होय. PIN टाकून मंजूर केल्यास तुमच्या बँक खात्यातून पैसे कट होतात.',
      nextSteps: [
        'अनोळखी Collect विनंती तात्काळ Decline / Reject करा.',
        'कोणत्याही “Request” सूचनेला पैसे जमा झाल्याचा SMS समजू नका.',
      ],
      sourceTitle: 'RBI BE(A)WARE फसवणूक जागरूकता पुस्तिका',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
    {
      id: 'screen-share-upi',
      title: '“UPI दुरुस्त करण्यासाठी स्क्रीन-शेअरिंग अ‍ॅप इन्स्टॉल करा”',
      riskTag: 'रिमोट नियंत्रण',
      guidance: 'अधिकृत ग्राहक सेवा कधीही स्क्रीन-शेअरिंग किंवा रिमोट-अ‍ॅक्सेस अ‍ॅप इन्स्टॉल करण्यास सांगत नाही. फसवणूक करणारे त्यातून OTP पाहतात.',
      nextSteps: [
        'कॉल लगेच कट करा आणि असे कोणतेही अ‍ॅप काढून टाका.',
        'मदतीसाठी फक्त तुमच्या अधिकृत बँक किंवा UPI अ‍ॅपमधील Help विभाग वापरा.',
      ],
      sourceTitle: 'RBI BE(A)WARE फसवणूक जागरूकता पुस्तिका',
      sourceUrl: 'https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf',
      lastReviewed: '2026-12-16',
    },
  ],
};

export function getUpiScenarios(lang = 'en') {
  return upiScenariosData[lang] || upiScenariosData.en;
}

export function evaluateUpiFlow({ expectingMoney, askedForPinOrQr }, lang = 'en') {
  const verdict = {
    en: {
      danger: {
        status: 'stop',
        headline: 'STOP — This authorizes money leaving your account',
        detail: 'RBI BE(A)WARE guidance confirms you never enter a UPI PIN, scan a QR code, or approve a Collect request to receive money.',
        action: 'Close the payment prompt immediately. Verify incoming credits only by checking your bank balance or transaction history.',
      },
      safeCheck: {
        status: 'caution',
        headline: 'Still verify independently before acting',
        detail: 'If you are paying someone, confirm the verified receiver name inside your UPI app before entering your PIN. Never enter a PIN while on a suspicious call.',
        action: 'Take your time and double-check the recipient details.',
      },
    },
    hi: {
      danger: {
        status: 'stop',
        headline: 'रुकें — इससे आपके खाते से पैसे कट जाएँगे',
        detail: 'RBI BE(A)WARE स्पष्ट करता है कि पैसे प्राप्त करने के लिए कभी UPI PIN, QR स्कैन या Collect स्वीकृति की आवश्यकता नहीं होती।',
        action: 'भुगतान स्क्रीन तुरंत बंद करें। पैसे आए हैं या नहीं, यह केवल अपने बैंक बैलेंस या पासबुक में देखें।',
      },
      safeCheck: {
        status: 'caution',
        headline: 'फिर भी कार्रवाई से पहले स्वतंत्र रूप से जाँचें',
        detail: 'यदि आप स्वयं किसी को भुगतान कर रहे हैं, तो PIN डालने से पहले UPI ऐप में प्राप्तकर्ता का नाम ध्यान से जाँचें।',
        action: 'जल्दबाज़ी न करें और प्राप्तकर्ता का विवरण जांचें।',
      },
    },
    mr: {
      danger: {
        status: 'stop',
        headline: 'थांबा — यामुळे तुमच्या खात्यातून पैसे वजा होतील',
        detail: 'RBI BE(A)WARE नुसार पैसे मिळवण्यासाठी कधीही UPI PIN, QR स्कॅन किंवा Collect मंजुरी लागत नाही.',
        action: 'पेमेंट स्क्रीन लगेच बंद करा. पैसे आले आहेत का हे फक्त बँक बॅलन्स किंवा व्यवहार इतिहासात पहा.',
      },
      safeCheck: {
        status: 'caution',
        headline: 'तरीही कृती करण्यापूर्वी स्वतंत्रपणे खात्री करा',
        detail: 'जर तुम्ही स्वतः कोणाला पैसे देत असाल, तर PIN टाकण्यापूर्वी अ‍ॅपमधील प्राप्तकर्त्याचे नाव नीट तपासा.',
        action: 'घाई करू नका आणि प्राप्तकर्त्याचा तपशील तपासा.',
      },
    },
  };
  const copy = verdict[lang] || verdict.en;
  return expectingMoney && askedForPinOrQr ? copy.danger : copy.safeCheck;
}

const offlineKitData = {
  en: {
    lastReviewed: '2026-12-16',
    contacts: [
      { label: 'National Cybercrime Helpline (24×7)', value: '1930', href: 'tel:1930', note: 'Call immediately for financial cyber fraud.' },
      { label: 'National Cybercrime Reporting Portal', value: 'cybercrime.gov.in', href: 'https://cybercrime.gov.in/Webform/cyber_suspect.aspx', note: 'Report online fraud or suspect identifiers.' },
      { label: 'RBI Complaint Management System (CMS)', value: 'rbi.org.in CMS', href: 'https://www.rbi.org.in/scripts/FS_Overview.aspx?fn=2745', note: 'Banking & payment-system grievances.' },
      { label: 'National Consumer Helpline', value: '1915', href: 'tel:1915', note: 'Consumer shopping & service disputes.' },
    ],
    emergencyChecklist: [
      'Freeze cards/UPI immediately using your bank’s official phone number (from card back or passbook).',
      'Call 1930 right away for financial fraud and note down the UTR / transaction ID.',
      'Do not share any follow-up OTP, PIN, or install remote-access apps.',
      'When back online, submit screenshots and reference numbers on cybercrime.gov.in.',
    ],
  },
  hi: {
    lastReviewed: '2026-12-16',
    contacts: [
      { label: 'राष्ट्रीय साइबर अपराध हेल्पलाइन (24×7)', value: '1930', href: 'tel:1930', note: 'वित्तीय साइबर धोखाधड़ी पर तुरंत कॉल करें।' },
      { label: 'राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल', value: 'cybercrime.gov.in', href: 'https://cybercrime.gov.in/Webform/cyber_suspect.aspx', note: 'ऑनलाइन धोखाधड़ी या संदिग्ध विवरण रिपोर्ट करें।' },
      { label: 'RBI शिकायत प्रबंधन प्रणाली (CMS)', value: 'rbi.org.in CMS', href: 'https://www.rbi.org.in/scripts/FS_Overview.aspx?fn=2745', note: 'बैंक व भुगतान प्रणाली से जुड़ी शिकायतें।' },
      { label: 'राष्ट्रीय उपभोक्ता हेल्पलाइन', value: '1915', href: 'tel:1915', note: 'ऑनलाइन खरीदारी और सेवा विवाद।' },
    ],
    emergencyChecklist: [
      'बैंक कार्ड या पासबुक पर दिए आधिकारिक नंबर से तुरंत कार्ड/UPI ब्लॉक कराएँ।',
      'वित्तीय धोखाधड़ी होने पर तुरंत 1930 पर कॉल करें और UTR / ट्रांज़ैक्शन ID लिख लें।',
      'कोई नया OTP या PIN साझा न करें और कोई रिमोट-एक्सेस ऐप इंस्टॉल न करें।',
      'इंटरनेट उपलब्ध होने पर स्क्रीनशॉट और संदर्भ संख्या cybercrime.gov.in पर अपलोड करें।',
    ],
  },
  mr: {
    lastReviewed: '2026-12-16',
    contacts: [
      { label: 'राष्ट्रीय सायबर गुन्हा हेल्पलाइन (24×7)', value: '1930', href: 'tel:1930', note: 'आर्थिक सायबर फसवणुकीसाठी तात्काळ कॉल करा.' },
      { label: 'राष्ट्रीय सायबर गुन्हा तक्रार पोर्टल', value: 'cybercrime.gov.in', href: 'https://cybercrime.gov.in/Webform/cyber_suspect.aspx', note: 'ऑनलाइन फसवणूक किंवा संशयित माहिती नोंदवा.' },
      { label: 'RBI तक्रार व्यवस्थापन प्रणाली (CMS)', value: 'rbi.org.in CMS', href: 'https://www.rbi.org.in/scripts/FS_Overview.aspx?fn=2745', note: 'बँक व पेमेंट तक्रारींसाठी.' },
      { label: 'राष्ट्रीय ग्राहक हेल्पलाइन', value: '1915', href: 'tel:1915', note: 'ऑनलाइन खरेदी आणि सेवा तक्रारी.' },
    ],
    emergencyChecklist: [
      'बँक कार्ड किंवा पासबुकवरील अधिकृत नंबरवरून तात्काळ कार्ड/UPI बंद करा.',
      'आर्थिक फसवणुकीसाठी लगेच 1930 वर कॉल करा आणि UTR / व्यवहार क्रमांक जपून ठेवा.',
      'पुढील कोणताही OTP किंवा PIN देऊ नका आणि रिमोट-अ‍ॅक्सेस अ‍ॅप घेऊ नका.',
      'इंटरनेट सुरू झाल्यावर स्क्रीनशॉट व तपशील cybercrime.gov.in वर नोंदवा.',
    ],
  },
};

export function getOfflineSafetyKit(lang = 'en') {
  return offlineKitData[lang] || offlineKitData.en;
}

export function getSampleMessages(lang = 'en') {
  const samples = {
    en: [
      { label: 'KYC block + OTP', text: 'URGENT: Your bank KYC is suspended. Share your OTP immediately or click https://verify-kyc.example to avoid account freeze.' },
      { label: 'UPI PIN to receive ₹5,000', text: 'Congratulations! Scan this QR code and enter your UPI PIN to receive cashback refund of Rs 5000 right now.' },
      { label: 'Job registration fee', text: 'Your CV is selected for work from home job. Pay registration fee immediately via UPI to start earning.' },
    ],
    hi: [
      { label: 'KYC बंद + OTP', text: 'तुरंत ध्यान दें: आपका बैंक KYC बंद हो रहा है। अभी अपना OTP साझा करें या लिंक https://verify-kyc.example पर क्लिक करें।' },
      { label: 'UPI PIN से पैसे पाने का झाँसा', text: 'बधाई हो! पैसे पाने के लिए यह QR कोड स्कैन करें और अपना UPI PIN डालें।' },
      { label: 'नौकरी रजिस्ट्रेशन शुल्क', text: 'घर बैठे नौकरी के लिए आपका चयन हुआ है। तुरंत रजिस्ट्रेशन शुल्क UPI से भेजें।' },
    ],
    mr: [
      { label: 'KYC बंद + OTP', text: 'तात्काळ सूचना: तुमचे बँक KYC बंद केले जात आहे. लगेच OTP शेअर करा किंवा लिंकवर क्लिक करा.' },
      { label: 'UPI PIN ने पैसे मिळवण्याचा सापळा', text: 'अभिनंदन! रिफंड आणि पैसे मिळवण्यासाठी QR कोड स्कॅन करा आणि तुमचा UPI PIN टाका.' },
      { label: 'नोकरी नोंदणी शुल्क', text: 'घरबसल्या कामासाठी तुमची निवड झाली आहे. तात्काळ नोंदणी शुल्क पाठवा.' },
    ],
  };
  return samples[lang] || samples.en;
}
