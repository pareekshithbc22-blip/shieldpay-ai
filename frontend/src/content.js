import { Globe, Link2, Radar, Scale, ScanSearch } from "lucide-react";

export const CATEGORIES = [
  "Digital Arrest", "Fake Investment", "Ponzi Scheme", "Money Mule Trap", "Task / Job Scam", "Phishing",
  "Malicious App", "UPI / Payment Fraud", "Lottery / Prize Scam", "Impersonation", "Other",
];

export const AGENTS = [
  { id: "red_flag", icon: ScanSearch },
  { id: "link", icon: Link2 },
  { id: "osint", icon: Globe },
  { id: "investigator", icon: Radar },
  { id: "verdict", icon: Scale },
];

export const VERDICTS = {
  SAFE: { color: "var(--safe)", text: "text-safe" },
  SUSPICIOUS: { color: "var(--warn)", text: "text-warn" },
  HIGH_RISK_SCAM: { color: "var(--danger)", text: "text-danger" },
};

export const DEMOS = [
  {
    id: "arrest",
    entity: "",
    message:
      "This is Inspector Raj Verma, CBI Delhi. A parcel booked with your Aadhaar contains illegal drugs and an arrest warrant is issued. You are under digital arrest. Stay on the Skype video call and do not tell anyone. Transfer Rs 2,80,000 to the RBI verification account within 1 hour. UPI: cbi.verification@demo",
  },
  {
    id: "trading",
    entity: "QuantEdge Pro",
    message:
      "Congratulations! You are selected for our VIP stock group run by a SEBI registered expert. Guaranteed 30% weekly returns. Only 10 seats left. Install our trading app from https://quantedge-pro-demo.top/app.apk and deposit Rs 25,000 today to start.",
  },
  {
    id: "bank",
    entity: "",
    message:
      "Rs 1,250.00 debited from A/c XX4821 on 12-Dec-26 via UPI to electricity board. Not you? Call the number printed on your card or visit https://sbi.bank.in. Never share your OTP or PIN with anyone.",
  },
];

export const UI = {
  en: {
    headline: "What did they send you?",
    intro: "Paste the message, link or number that is asking you for money. You get a clear answer before anything leaves your account.",
    messageLabel: "Message or link",
    messagePlaceholder: "Paste the WhatsApp, SMS or email text here",
    entityLabel: "Phone, UPI ID, company or app name (optional)",
    entityPlaceholder: "name@upi or company name",
    shot: "Add a screenshot", shotHint: "Drop it here, paste it, or choose a file. PNG, JPG or WebP, up to 8 MB.",
    remove: "Remove screenshot", language: "Answer in", check: "Check before I pay",
    demos: { arrest: "Try Digital Arrest Scam", trading: "Try Fake Trading App", bank: "Try Legitimate Bank Notice" },
    privacy: "Saved checks have phone numbers, IDs and names removed. With AI on, Google Gemini reads your text and screenshot, so crop out private details first.",
    agents: {
      red_flag: ["Scanning red flags", "Red flags"], link: ["Inspecting links", "Links"],
      osint: ["Verifying reports and registries", "Reports and registries"], investigator: ["Investigating further", "Investigator"], verdict: ["Calculating verdict", "Verdict"],
    },
    waiting: "Waiting", cancel: "Cancel", checking: "Checking", another: "Check another message",
    verdicts: { SAFE: "No scam signs found", SUSPICIOUS: "Suspicious. Do not pay yet", HIGH_RISK_SCAM: "High-risk scam. Do not pay" },
    risk: "Risk score", outOf: "out of 100", why: "Why?", next: "What to do now", evidence: "What each agent found",
    complaint: "Generate 1930 / Cybercrime complaint", call: "Call 1930", signs: ["warning sign", "warning signs"], noSigns: "No warning signs",
    local: "Checked with built-in rules only, without AI.",
    listen: "Listen", stop: "Stop", share: "Ask family on WhatsApp", ask: "Ask AI about this", save: "Print or save as PDF", speak: "Speak",
    trace: "What the Investigator did", byAi: "Chosen by AI", byPlan: "Always checked",
  },
  hi: {
    headline: "आपको क्या भेजा गया है?",
    intro: "जो मैसेज, लिंक या नंबर आपसे पैसे माँग रहा है, उसे यहाँ डालें। पैसे भेजने से पहले आपको साफ़ जवाब मिलेगा।",
    messageLabel: "मैसेज या लिंक",
    messagePlaceholder: "WhatsApp, SMS या ईमेल का टेक्स्ट यहाँ पेस्ट करें",
    entityLabel: "फ़ोन, UPI ID, कंपनी या ऐप का नाम (वैकल्पिक)",
    entityPlaceholder: "name@upi या कंपनी का नाम",
    shot: "स्क्रीनशॉट जोड़ें", shotHint: "यहाँ छोड़ें, पेस्ट करें या फ़ाइल चुनें। PNG, JPG या WebP, 8 MB तक।",
    remove: "स्क्रीनशॉट हटाएँ", language: "जवाब की भाषा", check: "भुगतान से पहले जाँचें",
    demos: { arrest: "डिजिटल अरेस्ट ठगी", trading: "नकली ट्रेडिंग ऐप", bank: "असली बैंक सूचना" },
    privacy: "सहेजी गई जाँच से फ़ोन नंबर, ID और नाम हटा दिए जाते हैं। AI चालू होने पर Google Gemini आपका टेक्स्ट और स्क्रीनशॉट पढ़ता है, इसलिए निजी जानकारी पहले काट दें।",
    agents: {
      red_flag: ["ख़तरे के संकेत देख रहे हैं", "ख़तरे के संकेत"], link: ["लिंक जाँच रहे हैं", "लिंक"],
      osint: ["रिपोर्ट और रजिस्ट्री देख रहे हैं", "रिपोर्ट और रजिस्ट्री"], investigator: ["आगे की जाँच हो रही है", "जाँचकर्ता"], verdict: ["नतीजा निकाल रहे हैं", "नतीजा"],
    },
    waiting: "प्रतीक्षा में", cancel: "रद्द करें", checking: "जाँच जारी है", another: "दूसरा मैसेज जाँचें",
    verdicts: { SAFE: "ठगी का संकेत नहीं मिला", SUSPICIOUS: "संदिग्ध। अभी भुगतान न करें", HIGH_RISK_SCAM: "ठगी का बड़ा ख़तरा। भुगतान न करें" },
    risk: "जोखिम स्कोर", outOf: "100 में से", why: "क्यों?", next: "अब क्या करें", evidence: "हर एजेंट को क्या मिला",
    complaint: "1930 / साइबर क्राइम शिकायत बनाएँ", call: "1930 पर कॉल करें", signs: ["चेतावनी संकेत", "चेतावनी संकेत"], noSigns: "कोई चेतावनी संकेत नहीं",
    local: "यह जाँच बिना AI, केवल तय नियमों से हुई है।",
    listen: "सुनें", stop: "रोकें", share: "WhatsApp पर परिवार से पूछें", ask: "AI से इसके बारे में पूछें", save: "प्रिंट या PDF सहेजें", speak: "बोलें",
    trace: "जाँचकर्ता ने क्या किया", byAi: "AI ने चुना", byPlan: "हमेशा जाँचा जाता है",
  },
  kn: {
    headline: "ನಿಮಗೆ ಏನು ಕಳುಹಿಸಿದ್ದಾರೆ?",
    intro: "ನಿಮ್ಮಿಂದ ಹಣ ಕೇಳುತ್ತಿರುವ ಸಂದೇಶ, ಲಿಂಕ್ ಅಥವಾ ಸಂಖ್ಯೆಯನ್ನು ಇಲ್ಲಿ ಹಾಕಿ. ಹಣ ಹೋಗುವ ಮೊದಲೇ ಸ್ಪಷ್ಟ ಉತ್ತರ ಸಿಗುತ್ತದೆ.",
    messageLabel: "ಸಂದೇಶ ಅಥವಾ ಲಿಂಕ್",
    messagePlaceholder: "WhatsApp, SMS ಅಥವಾ ಇಮೇಲ್ ಪಠ್ಯವನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ",
    entityLabel: "ಫೋನ್, UPI ID, ಕಂಪನಿ ಅಥವಾ ಆ್ಯಪ್ ಹೆಸರು (ಐಚ್ಛಿಕ)",
    entityPlaceholder: "name@upi ಅಥವಾ ಕಂಪನಿ ಹೆಸರು",
    shot: "ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಸೇರಿಸಿ", shotHint: "ಇಲ್ಲಿ ಬಿಡಿ, ಅಂಟಿಸಿ ಅಥವಾ ಫೈಲ್ ಆರಿಸಿ. PNG, JPG ಅಥವಾ WebP, 8 MB ವರೆಗೆ.",
    remove: "ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ತೆಗೆಯಿರಿ", language: "ಉತ್ತರದ ಭಾಷೆ", check: "ಪಾವತಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ",
    demos: { arrest: "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ವಂಚನೆ", trading: "ನಕಲಿ ಟ್ರೇಡಿಂಗ್ ಆ್ಯಪ್", bank: "ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಸೂಚನೆ" },
    privacy: "ಉಳಿಸಿದ ಪರಿಶೀಲನೆಯಿಂದ ಫೋನ್ ಸಂಖ್ಯೆ, ID ಮತ್ತು ಹೆಸರು ತೆಗೆಯಲಾಗುತ್ತದೆ. AI ಆನ್ ಇದ್ದಾಗ Google Gemini ನಿಮ್ಮ ಪಠ್ಯ ಮತ್ತು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಓದುತ್ತದೆ, ಆದ್ದರಿಂದ ಖಾಸಗಿ ವಿವರಗಳನ್ನು ಮೊದಲು ಕತ್ತರಿಸಿ.",
    agents: {
      red_flag: ["ಅಪಾಯದ ಲಕ್ಷಣ ಹುಡುಕುತ್ತಿದೆ", "ಅಪಾಯದ ಲಕ್ಷಣ"], link: ["ಲಿಂಕ್ ಪರಿಶೀಲಿಸುತ್ತಿದೆ", "ಲಿಂಕ್"],
      osint: ["ವರದಿ ಮತ್ತು ನೋಂದಣಿ ನೋಡುತ್ತಿದೆ", "ವರದಿ ಮತ್ತು ನೋಂದಣಿ"], investigator: ["ಹೆಚ್ಚಿನ ತನಿಖೆ ನಡೆಯುತ್ತಿದೆ", "ತನಿಖಾಧಿಕಾರಿ"], verdict: ["ಫಲಿತಾಂಶ ಲೆಕ್ಕ ಹಾಕುತ್ತಿದೆ", "ಫಲಿತಾಂಶ"],
    },
    waiting: "ಕಾಯುತ್ತಿದೆ", cancel: "ರದ್ದುಮಾಡಿ", checking: "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ", another: "ಇನ್ನೊಂದು ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ",
    verdicts: { SAFE: "ವಂಚನೆಯ ಲಕ್ಷಣ ಕಂಡುಬಂದಿಲ್ಲ", SUSPICIOUS: "ಅನುಮಾನಾಸ್ಪದ. ಈಗಲೇ ಪಾವತಿಸಬೇಡಿ", HIGH_RISK_SCAM: "ವಂಚನೆಯ ಹೆಚ್ಚಿನ ಅಪಾಯ. ಪಾವತಿಸಬೇಡಿ" },
    risk: "ಅಪಾಯದ ಅಂಕ", outOf: "100 ರಲ್ಲಿ", why: "ಏಕೆ?", next: "ಈಗ ಏನು ಮಾಡಬೇಕು", evidence: "ಪ್ರತಿ ಏಜೆಂಟ್ ಕಂಡುಕೊಂಡದ್ದು",
    complaint: "1930 / ಸೈಬರ್ ಕ್ರೈಂ ದೂರು ತಯಾರಿಸಿ", call: "1930 ಗೆ ಕರೆ ಮಾಡಿ", signs: ["ಎಚ್ಚರಿಕೆ ಲಕ್ಷಣ", "ಎಚ್ಚರಿಕೆ ಲಕ್ಷಣಗಳು"], noSigns: "ಎಚ್ಚರಿಕೆ ಲಕ್ಷಣ ಇಲ್ಲ",
    local: "AI ಇಲ್ಲದೆ, ನಿಗದಿತ ನಿಯಮಗಳಿಂದ ಮಾತ್ರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ.",
    listen: "ಕೇಳಿ", stop: "ನಿಲ್ಲಿಸಿ", share: "WhatsApp ನಲ್ಲಿ ಕುಟುಂಬವನ್ನು ಕೇಳಿ", ask: "ಇದರ ಬಗ್ಗೆ AI ಕೇಳಿ", save: "ಪ್ರಿಂಟ್ ಅಥವಾ PDF ಉಳಿಸಿ", speak: "ಮಾತನಾಡಿ",
    trace: "ತನಿಖಾಧಿಕಾರಿ ಮಾಡಿದ್ದು", byAi: "AI ಆಯ್ಕೆ", byPlan: "ಯಾವಾಗಲೂ ಪರಿಶೀಲನೆ",
  },
};

// Verdict headings in the languages that are not written out in full above.
export const VERDICT_WORDS = {
  bn: ["প্রতারণার লক্ষণ পাওয়া যায়নি", "সন্দেহজনক। এখনই টাকা দেবেন না", "প্রতারণার বড় ঝুঁকি। টাকা দেবেন না"],
  te: ["మోసం సంకేతాలు లేవు", "అనుమానాస్పదం. ఇప్పుడే చెల్లించకండి", "మోసం ప్రమాదం ఎక్కువ. చెల్లించకండి"],
  mr: ["फसवणुकीची चिन्हे नाहीत", "संशयास्पद. आत्ता पैसे देऊ नका", "फसवणुकीचा मोठा धोका. पैसे देऊ नका"],
  ta: ["மோசடி அறிகுறி இல்லை", "சந்தேகம் உள்ளது. இப்போது பணம் செலுத்தாதீர்கள்", "மோசடி ஆபத்து அதிகம். பணம் செலுத்தாதீர்கள்"],
  gu: ["છેતરપિંડીના સંકેત નથી", "શંકાસ્પદ. હમણાં પૈસા ન આપો", "છેતરપિંડીનું મોટું જોખમ. પૈસા ન આપો"],
  ur: ["دھوکے کی علامت نہیں ملی", "مشکوک۔ ابھی ادائیگی نہ کریں", "دھوکے کا بڑا خطرہ۔ ادائیگی نہ کریں"],
  or: ["ଠକେଇର ଚିହ୍ନ ନାହିଁ", "ସନ୍ଦେହଜନକ। ଏବେ ଟଙ୍କା ଦିଅନ୍ତୁ ନାହିଁ", "ଠକେଇର ବଡ଼ ବିପଦ। ଟଙ୍କା ଦିଅନ୍ତୁ ନାହିଁ"],
  ml: ["തട്ടിപ്പിന്റെ ലക്ഷണമില്ല", "സംശയാസ്പദം. ഇപ്പോൾ പണം നൽകരുത്", "തട്ടിപ്പിന് വലിയ സാധ്യത. പണം നൽകരുത്"],
  pa: ["ਠੱਗੀ ਦਾ ਨਿਸ਼ਾਨ ਨਹੀਂ", "ਸ਼ੱਕੀ। ਹਾਲੇ ਪੈਸੇ ਨਾ ਦਿਓ", "ਠੱਗੀ ਦਾ ਵੱਡਾ ਖ਼ਤਰਾ। ਪੈਸੇ ਨਾ ਦਿਓ"],
  as: ["প্ৰৱঞ্চনাৰ চিন নাই", "সন্দেহজনক। এতিয়াই টকা নিদিব", "প্ৰৱঞ্চনাৰ ডাঙৰ আশংকা। টকা নিদিব"],
};
