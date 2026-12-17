// Interface copy only. Source-linked knowledge and API results retain their reviewed language.
export const languages = { en: 'English', hi: 'हिन्दी (आंशिक)', mr: 'मराठी (अंशतः)' };
export const messages = {
  hi: {
    'Scam check':'संदेश जाँचें','Get guidance':'जानकारी पाएँ','Guidance':'जानकारी','Resources':'संसाधन','Offline':'ऑफ़लाइन',
    'Check a message':'संदेश जाँचें','Explore guidance':'जानकारी देखें','Stay alert.':'सतर्क रहें।','Stay secure.':'सुरक्षित रहें।',
    'DIGITAL SAFETY & FRAUD AWARENESS':'डिजिटल सुरक्षा और धोखाधड़ी जागरूकता',
    'Spot suspicious messages, understand digital fraud and find trusted resources to take your next step.':'संदिग्ध संदेश जाँचें, डिजिटल धोखाधड़ी समझें और भरोसेमंद संसाधन खोजें।',
    'The message you received':'आपको मिला संदेश','Where did you receive it?':'यह संदेश कहाँ मिला?',
    'Other / manual entry':'अन्य / स्वयं लिखें','Please don’t include sensitive information.':'कृपया संवेदनशील जानकारी न लिखें।',
    "Please don't include sensitive information.":'कृपया संवेदनशील जानकारी न लिखें।','Analyze message':'संदेश जाँचें',
    'Search guidance':'जानकारी खोजें','Search saved guidance':'सहेजी गई जानकारी खोजें','Search offline':'ऑफ़लाइन खोजें',
    'Save guidance':'जानकारी सहेजें','Remove saved guidance':'सहेजी जानकारी हटाएँ','Explore resources':'संसाधन देखें',
    'Your privacy matters':'आपकी गोपनीयता महत्वपूर्ण है','MESSAGE ANALYSIS':'संदेश विश्लेषण',
    'Skip to message check':'संदेश जाँच पर जाएँ',
    'Interface and verified guidance are currently in English. You can enter messages in other languages, but results may be limited.':'कुछ इंटरफ़ेस पाठ हिन्दी में हैं। सत्यापित जानकारी और परिणाम अंग्रेज़ी में हैं। अन्य भाषाओं में परिणाम सीमित हो सकते हैं।',
    'Paste the suspicious message here...':'संदिग्ध संदेश यहाँ लिखें...',
    'Try “bank complaint” or “consumer grievance”':'उदाहरण: bank complaint या consumer grievance',
  },
  mr: {
    'Scam check':'संदेश तपासा','Get guidance':'माहिती मिळवा','Guidance':'माहिती','Resources':'संसाधने','Offline':'ऑफलाइन',
    'Check a message':'संदेश तपासा','Explore guidance':'माहिती पहा','Stay alert.':'सावध रहा.','Stay secure.':'सुरक्षित रहा.',
    'DIGITAL SAFETY & FRAUD AWARENESS':'डिजिटल सुरक्षा आणि फसवणूक जनजागृती',
    'Spot suspicious messages, understand digital fraud and find trusted resources to take your next step.':'संशयास्पद संदेश तपासा, डिजिटल फसवणूक समजून घ्या आणि विश्वासार्ह माहिती मिळवा.',
    'The message you received':'तुम्हाला मिळालेला संदेश','Where did you receive it?':'हा संदेश कुठे मिळाला?',
    'Other / manual entry':'इतर / स्वतः लिहा',"Please don't include sensitive information.":'कृपया संवेदनशील माहिती लिहू नका.',
    'Analyze message':'संदेश तपासा','Search guidance':'माहिती शोधा','Search saved guidance':'जतन केलेली माहिती शोधा',
    'Search offline':'ऑफलाइन शोधा','Save guidance':'माहिती जतन करा','Remove saved guidance':'जतन केलेली माहिती काढा','Explore resources':'संसाधने पहा',
    'Your privacy matters':'तुमची गोपनीयता महत्त्वाची आहे','MESSAGE ANALYSIS':'संदेश विश्लेषण','Skip to message check':'संदेश तपासणीकडे जा',
    'Interface and verified guidance are currently in English. You can enter messages in other languages, but results may be limited.':'काही इंटरफेस मजकूर मराठीत आहे. पडताळलेली माहिती आणि निकाल इंग्रजीत आहेत. इतर भाषांतील निकाल मर्यादित असू शकतात.',
    'Paste the suspicious message here...':'संशयास्पद संदेश येथे लिहा...',
    'Try “bank complaint” or “consumer grievance”':'उदाहरण: bank complaint किंवा consumer grievance',
  },
};

export function translatedText(text, language) {
  return messages[language]?.[text] ?? text;
}
