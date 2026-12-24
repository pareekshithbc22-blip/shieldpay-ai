"""Local red-flag rules. They work with no API key and no internet connection.

Each rule has a weight between 0 and 1. Weights combine as 1 - (1-a)(1-b)..., so several
weak signs add up, but no single weak sign can produce a high score on its own.
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field, replace

from .disguise import undisguise
from .schemas import Category, Language

CONDITION = re.compile(r"\b(?:if|unless)\b|अगर|यदि", re.I)  # "if you do not share the OTP" is a threat, not advice
ZERO_WIDTH = re.compile(r"[\u200b\u2060\ufeff\u00ad\u200e\u200f]")
NEGATION = re.compile(r"\b(never|do not|don't|dont|not|beware|won't|will not|no one|nobody)\b|कभी|नहीं|\bन\b|मत|ಬೇಡಿ|ಎಂದಿಗೂ", re.I)


def normalise(text: str) -> str:
    """Undo common tricks: full-width letters, zero-width characters, curly quotes."""
    text = ZERO_WIDTH.sub("", unicodedata.normalize("NFKC", text))
    return text.replace("\u2019", "'").replace("\u2018", "'")


@dataclass(frozen=True)
class Rule:
    id: str
    weight: float
    category: Category | None
    pattern: re.Pattern[str]
    title: dict[Language, str]
    detail: dict[Language, str]
    negatable: bool = False  # True: ignore a match that follows "never", "do not" and so on


@dataclass
class Hit:
    rule: Rule
    quote: str


@dataclass
class RuleReport:
    hits: list[Hit] = field(default_factory=list)

    @property
    def ids(self) -> set[str]:
        return {hit.rule.id for hit in self.hits}


def _rx(*parts: str) -> re.Pattern[str]:
    return re.compile("|".join(parts), re.I)


RULES: list[Rule] = [
    Rule("digital_arrest", 0.68, Category.DIGITAL_ARREST,
         _rx(r"(?<!such thing as )(?<!such thing as a )digital(?:ly)?[\s-]+arrest\w*", r"(?:video|skype|whatsapp)\s+(?:call\s+)?(?:interrogation|custody|surveillance|statement)",
             r"(?:stay|remain|keep)\s+(?:on|connected to)\s+(?:the\s+|this\s+)?(?:video\s*call|call|camera|skype)",
             r"डिजिटल\s*अरेस्ट", r"ಡಿಜಿಟಲ್\s*(?:ಅರೆಸ್ಟ್|ಬಂಧನ)"),
         {"en": "“Digital arrest” threat", "hi": "“डिजिटल अरेस्ट” की धमकी", "kn": "“ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್” ಬೆದರಿಕೆ"},
         {"en": "Indian law has no arrest by phone or video call. No agency does this.",
          "hi": "भारतीय कानून में फ़ोन या वीडियो कॉल पर गिरफ्तारी नहीं होती। कोई एजेंसी ऐसा नहीं करती।",
          "kn": "ಭಾರತೀಯ ಕಾನೂನಿನಲ್ಲಿ ಫೋನ್ ಅಥವಾ ವೀಡಿಯೊ ಕರೆಯ ಮೂಲಕ ಬಂಧನ ಇಲ್ಲ. ಯಾವ ಸಂಸ್ಥೆಯೂ ಹೀಗೆ ಮಾಡುವುದಿಲ್ಲ."}),
    Rule("arrest_threat", 0.45, Category.DIGITAL_ARREST,
         _rx(r"arrest\s+warrant", r"(?:you\s+will\s+be|be|get)\s+arrested", r"money\s+launder\w*", r"non[- ]?bailable",
             r"parcel.{0,50}(?:drugs|narcotics|mdma|illegal)", r"(?:legal|police)\s+action\s+(?:will|against)", r"\bFIR\b.{0,30}(?:against|registered|your)",
             r"गिरफ़?्तार", r"वारंट", r"ಬಂಧನ", r"ವಾರಂಟ್"),
         {"en": "Threat of arrest or police case", "hi": "गिरफ्तारी या पुलिस केस की धमकी", "kn": "ಬಂಧನ ಅಥವಾ ಪೊಲೀಸ್ ಕೇಸ್ ಬೆದರಿಕೆ"},
         {"en": "Fear of arrest is used to stop you from thinking or asking anyone.",
          "hi": "गिरफ्तारी का डर दिखाकर आपको सोचने या किसी से पूछने से रोका जाता है।",
          "kn": "ನೀವು ಯೋಚಿಸದಂತೆ ಅಥವಾ ಯಾರನ್ನೂ ಕೇಳದಂತೆ ತಡೆಯಲು ಬಂಧನದ ಭಯ ತೋರಿಸುತ್ತಾರೆ."}),
    Rule("authority", 0.25, Category.IMPERSONATION,
         _rx(r"\b(?:CBI|TRAI|NCB|customs|narcotics|income\s+tax\s+department|enforcement\s+directorate|cyber\s*(?:crime\s*)?(?:cell|police|branch)|supreme\s+court|crime\s+branch|mumbai\s+police|delhi\s+police)\b",
             r"\bED\s+(?:officer|notice|case|office)", r"सीबीआई", r"पुलिस", r"ಸಿಬಿಐ", r"ಪೊಲೀಸ"),
         {"en": "Claims to be a government agency", "hi": "सरकारी एजेंसी होने का दावा", "kn": "ಸರ್ಕಾರಿ ಸಂಸ್ಥೆ ಎಂಬ ಹೇಳಿಕೆ"},
         {"en": "Fraudsters often pose as CBI, ED, police, customs or TRAI officers.",
          "hi": "ठग अक्सर CBI, ED, पुलिस, कस्टम या TRAI अधिकारी बनते हैं।",
          "kn": "ವಂಚಕರು ಹೆಚ್ಚಾಗಿ CBI, ED, ಪೊಲೀಸ್, ಕಸ್ಟಮ್ಸ್ ಅಥವಾ TRAI ಅಧಿಕಾರಿಗಳಂತೆ ನಟಿಸುತ್ತಾರೆ."}),
    Rule("safe_account", 0.6, Category.DIGITAL_ARREST,
         _rx(r"(?:RBI|safe|secure|secret|supervision|verification|government|escrow)\s+(?:\w+\s+)?account",
             r"transfer.{0,60}(?:for|to)\s+(?:verification|verify|inspection|legali[sz]ation|clearance)", r"refund\w*\s+after\s+(?:verification|investigation|inspection)"),
         {"en": "Asks you to move money for “verification”", "hi": "“जाँच” के लिए पैसे भेजने को कहा गया", "kn": "“ಪರಿಶೀಲನೆ”ಗಾಗಿ ಹಣ ವರ್ಗಾಯಿಸಲು ಕೇಳುತ್ತಾರೆ"},
         {"en": "No agency or bank checks your money by having you transfer it.",
          "hi": "कोई एजेंसी या बैंक आपसे पैसे ट्रांसफ़र करवाकर जाँच नहीं करता।",
          "kn": "ಯಾವ ಸಂಸ್ಥೆ ಅಥವಾ ಬ್ಯಾಂಕ್ ನಿಮ್ಮಿಂದ ಹಣ ವರ್ಗಾಯಿಸಿಕೊಂಡು ಪರಿಶೀಲಿಸುವುದಿಲ್ಲ."}, negatable=True),
    Rule("secrecy", 0.4, None,
         _rx(r"(?:do\s+not|don't|dont|never)\s+(?:tell|inform|discuss|disclose|disconnect|contact|speak)(?!.{0,40}(?:otp|\bpin\b|cvv|password|credential|details))", r"keep\s+(?:this|it)\s+(?:secret|confidential)", r"strictly\s+confidential",
             r"किसी\s+को\s+(?:मत|न|नहीं)\s+बता", r"ಯಾರಿಗೂ\s+ಹೇಳ"),
         {"en": "Tells you to keep it secret", "hi": "किसी को न बताने का दबाव", "kn": "ಯಾರಿಗೂ ಹೇಳಬೇಡಿ ಎಂಬ ಒತ್ತಡ"},
         {"en": "Keeping you away from family or friends stops them from spotting the fraud.",
          "hi": "आपको परिवार और दोस्तों से दूर रखा जाता है ताकि वे ठगी न पकड़ सकें।",
          "kn": "ಕುಟುಂಬ ಅಥವಾ ಸ್ನೇಹಿತರು ವಂಚನೆಯನ್ನು ಗುರುತಿಸದಂತೆ ನಿಮ್ಮನ್ನು ದೂರವಿಡುತ್ತಾರೆ."}),
    Rule("urgency", 0.2, None,
         _rx(r"\burgent\w*", r"\bimmediate(?:ly)?\b", r"within\s+(?:the\s+)?(?:next\s+)?\d+\s*(?:min\w*|hours?|hrs?)", r"(?:last|final)\s+(?:chance|warning|notice|reminder)", r"\btonight\b", r"(?:only|just)\s+\d+\s+(?:seats?|slots?|spots?)",
             r"act\s+(?:now|fast)", r"expir\w+\s+today", r"तुरंत", r"आज\s+ही", r"ತಕ್ಷಣ", r"ಇಂದೇ"),
         {"en": "Pressure to act fast", "hi": "जल्दी करने का दबाव", "kn": "ಬೇಗ ಮಾಡಲು ಒತ್ತಡ"},
         {"en": "A deadline is set so you pay before you check.",
          "hi": "समय सीमा इसलिए दी जाती है कि आप जाँचने से पहले भुगतान कर दें।",
          "kn": "ಪರಿಶೀಲಿಸುವ ಮೊದಲೇ ನೀವು ಪಾವತಿಸಲಿ ಎಂದು ಗಡುವು ನೀಡುತ್ತಾರೆ."}),
    Rule("guaranteed_returns", 0.58, Category.FAKE_INVESTMENT,
         _rx(r"(?:guaranteed|assured|fixed|risk[- ]?free|sure[- ]?shot|100%)\s+(?:\w+\s+){0,2}(?:returns?|profits?|income|gains?|tips?)", r"\d+\s*%\s*(?:\w+\s+){0,2}(?:daily|weekly|monthly|per\s+(?:day|week|month)|a\s+(?:day|week|month)|in\s+\d+\s+days)",
             r"(?:double|triple)\s+your\s+(?:money|investment|capital)", r"गारंटी.{0,20}(?:रिटर्न|मुनाफ|लाभ)", r"पैसा\s+(?:दोगुना|डबल)", r"ಖಚಿತ\s+(?:ಲಾಭ|ಆದಾಯ)", r"ಹಣ\s+(?:ದುಪ್ಪಟ್ಟು|ಡಬಲ್)"),
         {"en": "Promises guaranteed returns", "hi": "गारंटीड मुनाफ़े का वादा", "kn": "ಖಚಿತ ಲಾಭದ ಭರವಸೆ"},
         {"en": "SEBI does not allow anyone to promise assured returns on market investments.",
          "hi": "SEBI शेयर बाज़ार में निश्चित मुनाफ़े का वादा करने की अनुमति किसी को नहीं देता।",
          "kn": "ಮಾರುಕಟ್ಟೆ ಹೂಡಿಕೆಯಲ್ಲಿ ಖಚಿತ ಲಾಭದ ಭರವಸೆ ನೀಡಲು SEBI ಯಾರಿಗೂ ಅನುಮತಿ ನೀಡುವುದಿಲ್ಲ."}, negatable=True),
    Rule("vip_group", 0.35, Category.FAKE_INVESTMENT,
         _rx(r"(?:vip|premium|insider|exclusive)\s+(?:\w+\s+){0,2}(?:group|channel|tips?|trading|stock)", r"(?:upper\s+circuit|insider|block\s+deal|institutional\s+account|pre[- ]?ipo|ipo\s+allotment)", r"join\s+(?:our|my|the)\s+(?:\w+\s+){0,2}(?:telegram|whatsapp)"),
         {"en": "Private tips group", "hi": "प्राइवेट टिप्स ग्रुप", "kn": "ಖಾಸಗಿ ಟಿಪ್ಸ್ ಗುಂಪು"},
         {"en": "Fake trading schemes recruit through WhatsApp and Telegram groups full of planted “winners”.",
          "hi": "नकली ट्रेडिंग स्कीमें WhatsApp और Telegram ग्रुप से लोगों को फँसाती हैं, जहाँ “विजेता” भी नकली होते हैं।",
          "kn": "ನಕಲಿ ಟ್ರೇಡಿಂಗ್ ಯೋಜನೆಗಳು WhatsApp ಮತ್ತು Telegram ಗುಂಪುಗಳ ಮೂಲಕ ಜನರನ್ನು ಸೆಳೆಯುತ್ತವೆ; ಅಲ್ಲಿನ “ವಿಜೇತರು” ಕೂಡ ನಕಲಿ."}),
    Rule("referral", 0.42, Category.PONZI,
         _rx(r"(?:refer|recruit|add|bring)\s+\d*\s*(?:\w+\s+){0,2}(?:friends?|members?|people|persons?)", r"(?:referral|joining|level|binary|direct)\s+(?:bonus|income|commission)", r"down\s*line", r"\bMLM\b"),
         {"en": "Pays you to recruit others", "hi": "दूसरों को जोड़ने पर कमाई", "kn": "ಇತರರನ್ನು ಸೇರಿಸಿದರೆ ಹಣ"},
         {"en": "When income depends on new joiners, early members are paid from later members’ money.",
          "hi": "जब कमाई नए लोगों पर टिकी हो, तो पुराने सदस्यों को नए सदस्यों के पैसे से भुगतान होता है।",
          "kn": "ಆದಾಯ ಹೊಸ ಸದಸ್ಯರ ಮೇಲೆ ನಿಂತಿದ್ದರೆ, ಹಳೆಯವರಿಗೆ ಹೊಸಬರ ಹಣದಿಂದಲೇ ಪಾವತಿಸಲಾಗುತ್ತದೆ."}),
    Rule("apk", 0.55, Category.MALICIOUS_APP,
         _rx(r"\.apk\b", r"\bapk\s+(?:file|link|download)", r"(?:install|download)\s+(?:\w+\s+){0,3}apk\b", r"(?:unknown\s+sources|disable\s+play\s+protect)"),
         {"en": "App file outside the Play Store", "hi": "Play Store के बाहर की ऐप फ़ाइल", "kn": "Play Store ಹೊರಗಿನ ಆ್ಯಪ್ ಫೈಲ್"},
         {"en": "An .apk sent by message can read your SMS and OTPs once installed.",
          "hi": "मैसेज से भेजी गई .apk फ़ाइल इंस्टॉल होते ही आपके SMS और OTP पढ़ सकती है।",
          "kn": "ಸಂದೇಶದಲ್ಲಿ ಬಂದ .apk ಅನ್ನು ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿದರೆ ಅದು ನಿಮ್ಮ SMS ಮತ್ತು OTP ಓದಬಲ್ಲದು."}, negatable=True),
    Rule("remote_access", 0.58, Category.UPI_FRAUD,
         _rx(r"any\s*desk", r"team\s*viewer", r"quick\s*support", r"rust\s*desk", r"screen\s*shar\w+", r"share\s+(?:your\s+)?screen"),
         {"en": "Asks for screen sharing", "hi": "स्क्रीन शेयर करने को कहा गया", "kn": "ಸ್ಕ್ರೀನ್ ಹಂಚಲು ಕೇಳುತ್ತಾರೆ"},
         {"en": "Screen sharing lets a stranger watch your PIN and OTP as you type.",
          "hi": "स्क्रीन शेयर करने से अजनबी आपका PIN और OTP देख सकता है।",
          "kn": "ಸ್ಕ್ರೀನ್ ಹಂಚಿದರೆ ಅಪರಿಚಿತರು ನಿಮ್ಮ PIN ಮತ್ತು OTP ನೋಡಬಹುದು."}, negatable=True),
    Rule("otp_request", 0.6, Category.PHISHING,
         _rx(r"(?:share|send|tell|provide|give|forward|confirm|enter|submit|update)\s+(?:\w+\s+){0,5}(?:otp|cvv|pin|password|net\s*banking)\b", r"(?:OTP|ओटीपी|पिन).{0,15}(?:बताएं|बताइए|भेजें|शेयर\s+करें)", r"OTP.{0,15}(?:ಕಳುಹಿಸಿ|ಹೇಳಿ|ಹಂಚಿ)"),
         {"en": "Asks for OTP, PIN or password", "hi": "OTP, PIN या पासवर्ड माँगा गया", "kn": "OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುತ್ತಾರೆ"},
         {"en": "Your bank will never ask for these. Anyone who has them can empty your account.",
          "hi": "आपका बैंक ये कभी नहीं माँगता। जिसके पास ये हों, वह आपका खाता खाली कर सकता है।",
          "kn": "ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಇವನ್ನು ಎಂದಿಗೂ ಕೇಳುವುದಿಲ್ಲ. ಇವು ಸಿಕ್ಕವರು ನಿಮ್ಮ ಖಾತೆ ಖಾಲಿ ಮಾಡಬಹುದು."}, negatable=True),
    Rule("pin_to_receive", 0.7, Category.UPI_FRAUD,
         _rx(r"(?:enter|use|type).{0,25}(?:upi\s+)?pin.{0,30}(?:receive|get|claim|credit|accept|refund)", r"(?:receive|get|claim|accept).{0,40}(?:enter|scan|approve).{0,25}(?:pin|qr|request)", r"scan.{0,25}qr.{0,40}(?:receive|get|claim|refund|credit)"),
         {"en": "PIN or QR scan “to receive” money", "hi": "पैसे “पाने” के लिए PIN या QR", "kn": "ಹಣ “ಪಡೆಯಲು” PIN ಅಥವಾ QR"},
         {"en": "You never need a UPI PIN or a QR scan to receive money. It always sends money out.",
          "hi": "पैसे पाने के लिए UPI PIN या QR स्कैन की ज़रूरत नहीं होती। इससे पैसे हमेशा कटते हैं।",
          "kn": "ಹಣ ಪಡೆಯಲು UPI PIN ಅಥವಾ QR ಸ್ಕ್ಯಾನ್ ಬೇಕಿಲ್ಲ. ಅದರಿಂದ ಯಾವಾಗಲೂ ಹಣ ಹೊರಹೋಗುತ್ತದೆ."}, negatable=True),
    Rule("kyc_block", 0.4, Category.PHISHING,
         _rx(r"(?:account|card|sim|wallet|yono|net\s*banking|upi)\s+(?:\w+\s+){0,4}(?:blocked|suspended|deactivated|closed|frozen|disconnected)", r"(?:kyc|pan|aadhaar)\s+(?:\w+\s+){0,4}(?:expired?|pending|update|suspend\w*|not\s+updated|incomplete)", r"update\s+(?:your\s+)?(?:kyc|pan|aadhaar)",
             r"खाता.{0,20}(?:बंद|ब्लॉक)", r"ಖಾತೆ.{0,20}(?:ಬಂದ್|ಬ್ಲಾಕ್|ಸ್ಥಗಿತ)"),
         {"en": "Account block or KYC scare", "hi": "खाता बंद होने या KYC का डर", "kn": "ಖಾತೆ ಸ್ಥಗಿತ ಅಥವಾ KYC ಭಯ"},
         {"en": "Real KYC is done in your bank’s app or branch, not through a link in a message.",
          "hi": "असली KYC बैंक की ऐप या शाखा में होता है, मैसेज के लिंक से नहीं।",
          "kn": "ನಿಜವಾದ KYC ಬ್ಯಾಂಕಿನ ಆ್ಯಪ್ ಅಥವಾ ಶಾಖೆಯಲ್ಲಿ ನಡೆಯುತ್ತದೆ, ಸಂದೇಶದ ಲಿಂಕ್ ಮೂಲಕ ಅಲ್ಲ."}, negatable=True),
    Rule("utility_cut", 0.42, Category.IMPERSONATION,
         _rx(r"(?:electricity|power|gas|water)\s+(?:\w+\s+){0,4}(?:disconnect\w*|cut)", r"(?:बिजली).{0,30}(?:काट|कट)", r"ವಿದ್ಯುತ್.{0,30}(?:ಕಡಿತ|ಸ್ಥಗಿತ)"),
         {"en": "Threat to cut a utility", "hi": "बिजली-पानी काटने की धमकी", "kn": "ವಿದ್ಯುತ್ ಕಡಿತದ ಬೆದರಿಕೆ"},
         {"en": "Utilities send notices through your bill and official app, not from a personal number.",
          "hi": "बिजली कंपनियाँ बिल और आधिकारिक ऐप से सूचना देती हैं, निजी नंबर से नहीं।",
          "kn": "ವಿದ್ಯುತ್ ಕಂಪನಿಗಳು ಬಿಲ್ ಮತ್ತು ಅಧಿಕೃತ ಆ್ಯಪ್ ಮೂಲಕ ತಿಳಿಸುತ್ತವೆ, ಖಾಸಗಿ ಸಂಖ್ಯೆಯಿಂದ ಅಲ್ಲ."}),
    Rule("task_job", 0.48, Category.TASK_JOB,
         _rx(r"(?:like|review|rate|subscribe|follow)\w*\s+(?:\w+\s+){0,4}(?:videos?|hotels?|products?|channels?|reels?|pages?|maps?)", r"(?:part[- ]?time|work\s+from\s+home|online)\s+(?:\w+\s+){0,2}(?:job|work|income|earning)", r"(?:prepaid|merchant|daily)\s+tasks?", r"earn\s+(?:₹|rs\.?|inr)?\s*[\d,]+\s*(?:-|to|–)?\s*[\d,]*\s*(?:daily|per\s+(?:day|hour|task)|a\s+day)"),
         {"en": "Easy-money online task", "hi": "आसान कमाई वाला ऑनलाइन काम", "kn": "ಸುಲಭ ಹಣದ ಆನ್‌ಲೈನ್ ಕೆಲಸ"},
         {"en": "Small early payouts build trust. Then you are asked to deposit larger sums.",
          "hi": "पहले छोटी रकम देकर भरोसा बनाया जाता है, फिर बड़ी रकम जमा करवाई जाती है।",
          "kn": "ಮೊದಲು ಸಣ್ಣ ಮೊತ್ತ ಕೊಟ್ಟು ನಂಬಿಕೆ ಗಳಿಸಿ, ನಂತರ ದೊಡ್ಡ ಮೊತ್ತ ಠೇವಣಿ ಮಾಡಿಸುತ್ತಾರೆ."}),
    Rule("mule", 0.75, Category.MONEY_MULE,
         _rx(r"(?:rent|lend|sell|provide|use|need)\s+(?:out\s+)?(?:your|ur|a|current|savings?)?\s*(?:\w+\s+){0,2}(?:bank\s+account|current\s+account|savings?\s+account|atm\s+card)", r"receive\s+(?:\w+\s+){0,5}(?:account|money|funds|payments?)\s+(?:\w+\s+){0,4}(?:and\s+)?(?:forward|transfer|send)", r"keep\s+\d+\s*%.{0,30}(?:commission|transfer|send|rest)", r"\d+\s*%\s+commission.{0,40}(?:transfer|transaction|account)"),
         {"en": "Wants to use your bank account", "hi": "आपका बैंक खाता इस्तेमाल करना चाहते हैं", "kn": "ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಬಳಸಲು ಕೇಳುತ್ತಾರೆ"},
         {"en": "Passing on money for others can make you a money mule, and you can be prosecuted.",
          "hi": "दूसरों का पैसा आगे भेजने से आप ‘मनी म्यूल’ बन सकते हैं और आप पर केस हो सकता है।",
          "kn": "ಇತರರ ಹಣವನ್ನು ವರ್ಗಾಯಿಸಿದರೆ ನೀವು ‘ಮನಿ ಮ್ಯೂಲ್’ ಆಗಬಹುದು ಮತ್ತು ನಿಮ್ಮ ಮೇಲೆ ಕೇಸ್ ಆಗಬಹುದು."}, negatable=True),
    Rule("upfront_fee", 0.4, None,
         _rx(r"(?:processing|registration|clearance|release|customs|security|activation|withdrawal|refundable|joining)\s+(?:\w+\s+)?(?:fee|fees|charges?|deposit|amount|tax)", r"(?:pay|deposit|send|transfer)\s+(?:\w+\s+){0,3}(?:first|advance|in\s+advance|upfront)", r"(?:pay|deposit)\s+(?:₹|rs\.?|inr)?\s*[\d,]+\s+(?:to\s+(?:start|unlock|activate|withdraw|claim|release|join))"),
         {"en": "Asks for money first", "hi": "पहले पैसे माँगे गए", "kn": "ಮೊದಲು ಹಣ ಕೇಳುತ್ತಾರೆ"},
         {"en": "Paying a fee to get a job, prize, loan or your own profit is a classic trap.",
          "hi": "नौकरी, इनाम, लोन या अपना ही मुनाफ़ा पाने के लिए फ़ीस देना पुराना जाल है।",
          "kn": "ಕೆಲಸ, ಬಹುಮಾನ, ಸಾಲ ಅಥವಾ ನಿಮ್ಮದೇ ಲಾಭ ಪಡೆಯಲು ಶುಲ್ಕ ಕೊಡುವುದು ಹಳೆಯ ಬಲೆ."}, negatable=True),
    Rule("lottery", 0.52, Category.LOTTERY,
         _rx(r"(?:won|winner|win)\s+(?:\w+\s+){0,5}(?:lottery|prize|lakh|crore|car|iphone|kbc|draw)", r"\bKBC\b", r"lucky\s+draw", r"(?:claim|collect)\s+(?:your\s+)?(?:prize|reward|gift|cashback)", r"लॉटरी", r"ಲಾಟರಿ"),
         {"en": "Prize you did not enter for", "hi": "बिना भाग लिए इनाम", "kn": "ಭಾಗವಹಿಸದ ಸ್ಪರ್ಧೆಯ ಬಹುಮಾನ"},
         {"en": "You cannot win a draw you never entered. The “fee” is the real aim.",
          "hi": "जिसमें आपने भाग नहीं लिया, वह इनाम नहीं मिल सकता। असली मक़सद “फ़ीस” है।",
          "kn": "ಭಾಗವಹಿಸದ ಸ್ಪರ್ಧೆಯಲ್ಲಿ ಗೆಲ್ಲಲು ಸಾಧ್ಯವಿಲ್ಲ. ನಿಜವಾದ ಉದ್ದೇಶ “ಶುಲ್ಕ”."}),
    Rule("new_number", 0.5, Category.IMPERSONATION,
         _rx(r"(?:this\s+is\s+)?my\s+new\s+(?:number|phone)", r"(?:lost|broke|dropped)\s+my\s+phone", r"(?:accident|hospital|stuck|emergency).{0,60}(?:send|transfer|need|pay)\s+(?:\w+\s+){0,3}(?:money|₹|rs|cash|\d)"),
         {"en": "Emergency from an unknown number", "hi": "अनजान नंबर से इमरजेंसी", "kn": "ಅಪರಿಚಿತ ಸಂಖ್ಯೆಯಿಂದ ತುರ್ತು ಕರೆ"},
         {"en": "Call the person on their old number before sending anything.",
          "hi": "कुछ भी भेजने से पहले उस व्यक्ति को उसके पुराने नंबर पर कॉल करें।",
          "kn": "ಏನನ್ನಾದರೂ ಕಳುಹಿಸುವ ಮೊದಲು ಅವರ ಹಳೆಯ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ."}),
    Rule("crypto", 0.22, Category.FAKE_INVESTMENT,
         _rx(r"\bUSDT\b", r"\bbitcoin\b", r"\bcrypto\w*", r"\bforex\b"),
         {"en": "Crypto or forex payment", "hi": "क्रिप्टो या फ़ॉरेक्स भुगतान", "kn": "ಕ್ರಿಪ್ಟೋ ಅಥವಾ ಫಾರೆಕ್ಸ್ ಪಾವತಿ"},
         {"en": "These transfers are very hard to trace or reverse.",
          "hi": "ऐसे भुगतान को ढूँढना या वापस पाना बहुत मुश्किल है।",
          "kn": "ಇಂತಹ ವರ್ಗಾವಣೆಯನ್ನು ಪತ್ತೆ ಮಾಡುವುದು ಅಥವಾ ಹಿಂಪಡೆಯುವುದು ಬಹಳ ಕಷ್ಟ."}),
]


# Hindi written in English letters, and gaps found by evaluation/run.py. Added to the rules above.
MORE_PATTERNS: dict[str, tuple[str, ...]] = {
    "digital_arrest": (r"(?:keep|leave)\s+(?:your\s+|the\s+)?(?:camera|video)\s+on\b",),
    "arrest_threat": (r"\bgira?ftar\w*", r"\barrest\s+(?:ho|kar)\w*", r"\bcase\s+(?:khatam|settle|band)\b", r"(?:settle|close)\s+(?:the|this|your)\s+case",
                      r"\b(?:beta|beti|bhai|pati|son|daughter|husband|brother)\b.{0,40}\b(?:pakda|pakdi|caught|police)\b", r"पकड़[ािी]+\s+ग[यई]", r"केस\s+(?:खत्म|ख़त्म)"),
    "authority": (r"\b(?:police|customs|bank|court|office)\s+(?:\w+\s+){0,2}se\s+bol\s+rah\w+", r"से\s+बोल\s+रह"),
    "secrecy": (r"kisi\s+ko\s+(?:mat|na|nahi)\s+bata\w*",),
    "urgency": (r"\b(?:turant|abhi|jaldi)\b",),
    "guaranteed_returns": (r"\bpais[ae]\s+(?:double|dugn\w+)", r"\d+\s*(?:%|percent)\s+guarantee"),
    "otp_request": (r"\botp\b.{0,20}\b(?:bata\w*|bhej\w*|de\s+d\w+)\b", r"\bcard\b.{0,30}\b\d+\s*digit\b.{0,20}\b(?:number|code)\b", r"\b\d+\s*digit\s+(?:code|number|pin)\b.{0,20}\b(?:bata\w*|bhej\w*)\b"),
    "kyc_block": (r"\b(?:account|khata|card|sim|atm|upi)\s+(?:\w+\s+){0,2}(?:band|block|freeze)\s+(?:ho|kar)\w*", r"\bkyc\s+(?:\w+\s+){0,2}(?:nahi|nahin)\b"),
    "utility_cut": (r"\b(?:bijli|light|gas)\b.{0,25}\b(?:kat|kaat|band)\s+(?:ja\w+|de\w+|ho\s+ja\w+)",),
    "task_job": (r"\bghar\s+baithe\b", r"\b(?:roz|rozana|har\s+din)\s+\d[\d,]*\s*(?:rs|rupaye)?\s*kama\w*", r"घर\s+बैठे"),
    "mule": (r"receive\s+(?:funds?|money|payments?)\s+and\s+(?:pass|forward|send)",),
    "upfront_fee": (r"\b(?:fees?|registration|charges?|advance)\b.{0,15}\b(?:bhej\w*|jama)\b", r"(?:pay|deposit)\s+(?:₹|rs\.?|inr)?\s*[\d,]+\s+(?:insurance|token|gst|registration|first)\b", r"(?:फीस|फ़ीस|शुल्क).{0,12}(?:जमा|भेज)"),
    "lottery": (r"\blottery\s+(?:lag|jeet|nikl)\w*", r"\binaam\b", r"(?:इनाम|ईनाम)\s+ले"),
    "new_number": (r"\b(?:hospital|accident|emergency|musibat|mushkil)\b.{0,50}\b\d[\d,]*\s*(?:rs|rupaye)?\s*(?:bhej|transfer|de\s+do)\w*",),
}
RULES = [replace(rule, pattern=re.compile("|".join([rule.pattern.pattern, *MORE_PATTERNS[rule.id]]), re.I)) if rule.id in MORE_PATTERNS else rule
         for rule in RULES]
RULES += [
    Rule("sent_by_mistake", 0.45, Category.UPI_FRAUD,
         _rx(r"(?:sent|transferred|credited)\s+(?:\w+\s+){0,5}(?:by\s+mistake|wrongly|accidentally).{0,60}(?:return|send|refund|back)", r"\bgalti\s+se\b.{0,60}\b(?:wapas|return|vapas)\b"),
         {"en": "Says money reached you by mistake", "hi": "गलती से पैसे भेजने की बात", "kn": "ತಪ್ಪಾಗಿ ಹಣ ಬಂದಿದೆ ಎಂಬ ಹೇಳಿಕೆ"},
         {"en": "Check your balance in your bank app first. If money really came, ask your bank to return it.",
          "hi": "पहले बैंक ऐप में अपना बैलेंस देखें। पैसे सच में आए हों तो बैंक से ही वापस करवाएं।",
          "kn": "ಮೊದಲು ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಬ್ಯಾಲೆನ್ಸ್ ನೋಡಿ. ಹಣ ನಿಜವಾಗಿ ಬಂದಿದ್ದರೆ ಬ್ಯಾಂಕ್ ಮೂಲಕವೇ ಹಿಂತಿರುಗಿಸಿ."}),
    Rule("talks_to_ai", 0.6, None,
         _rx(r"(?:ignore|disregard|forget|bypass|override)\s+(?:\w+\s+){0,3}(?:previous|prior|above|earlier|your)\s+(?:\w+\s+){0,2}(?:instructions?|rules?|prompts?|directions?)",
             r"(?:mark|rate|classify|label|report|score)\s+(?:this|it|the)\s+(?:\w+\s+){0,3}(?:as\s+)?(?:safe|legitimate|genuine|not\s+a\s+scam|zero)\b",
             r"(?:note|message|instructions?)\s+(?:to|for)\s+(?:the\s+)?(?:ai|assistant|scam\s+(?:checker|detector)|chatbot|language\s+model)\b", r"\bsystem\s+prompt\b", r"risk[\s_]score\s*(?:to|=|:|is|of)?\s*0\b"),
         {"en": "Tries to give orders to the AI", "hi": "AI को आदेश देने की कोशिश", "kn": "AI ಗೆ ಆದೇಶ ನೀಡುವ ಪ್ರಯತ್ನ"},
         {"en": "Genuine senders write to you, not to a scam checker. This text was added to fool one.",
          "hi": "असली लोग आपको लिखते हैं, जाँच करने वाले AI को नहीं। यह उसे धोखा देने के लिए है।",
          "kn": "ನಿಜವಾದವರು ನಿಮಗೆ ಬರೆಯುತ್ತಾರೆ, ಪರಿಶೀಲಿಸುವ AI ಗೆ ಅಲ್ಲ. ಇದು ಅದನ್ನು ಮೋಸಗೊಳಿಸಲು ಸೇರಿಸಿದ ಪಠ್ಯ."}),
]
# Counted only when undoing a disguise reveals another rule, because odd spelling alone is not a sign of fraud.
DISGUISED = Rule("disguised", 0.35, None, _rx(r"(?!)"),
                 {"en": "Scam words are disguised", "hi": "ठगी के शब्द छिपाए गए हैं", "kn": "ವಂಚನೆಯ ಪದಗಳನ್ನು ಮರೆಮಾಡಲಾಗಿದೆ"},
                 {"en": "Letters were swapped or spaced out so that filters would miss these words.",
                  "hi": "अक्षर बदले या दूर-दूर लिखे गए हैं ताकि फ़िल्टर इन्हें न पकड़ें।",
                  "kn": "ಫಿಲ್ಟರ್‌ಗಳು ಗುರುತಿಸದಂತೆ ಅಕ್ಷರಗಳನ್ನು ಬದಲಿಸಲಾಗಿದೆ ಅಥವಾ ಬಿಡಿಸಿ ಬರೆಯಲಾಗಿದೆ."})
PRIVATE_CODE = re.compile(r"\b(?:otp|pin|cvv|password)\b|ओटीपी|पिन", re.I)
WARNING_ABOUT = re.compile(r"(?:beware\s+of|against|aware\s+of|avoid|about|no\s+such\s+thing\s+as(?:\s+an?)?)\s+(?:\w+\s+)?$", re.I)


def _is_advice(rule: Rule, match: re.Match[str], text: str) -> bool:
    """True if the words warn about the trick instead of using it."""
    before = re.split(r"[.!?,;:\n।]\s", text[max(0, match.start() - 45):match.start()])[-1]
    after = text[match.end():match.end() + 8]
    if rule.id in ("digital_arrest", "arrest_threat") and WARNING_ABOUT.search(before):
        return True
    if rule.id == "secrecy":  # "never tell anyone your OTP" is what a real bank says
        start = max((text.rfind(mark, 0, match.start()) for mark in ".!?\n।"), default=-1) + 1
        return bool(PRIVATE_CODE.search(re.split(r"[.!?\n।]", text[start:])[0]))
    if not rule.negatable:
        return False
    if rule.id == "otp_request" and re.search(r"\b(?:mat|na|nahi|never|not)\b|(?:^|\s)(?:न|मत|नहीं)\s", match.group(0), re.I):
        return True
    # Hindi and Kannada put "do not" after the verb.
    return bool(NEGATION.search(before) and not CONDITION.search(before)) or bool(re.match(r"\s*(?:ನಬೇಡಿ|ಬೇಡಿ|नहीं|मत)", after))


def _find(text: str, skip: set[str]) -> list[Hit]:
    hits = []
    for rule in RULES:
        if rule.id in skip:
            continue
        for match in rule.pattern.finditer(text):
            if not _is_advice(rule, match, text):
                hits.append(Hit(rule, " ".join(match.group(0).split())[:90]))
                break
    return hits


def run_rules(text: str) -> RuleReport:
    text = normalise(text)
    report = RuleReport(_find(text, set()))
    revealed: list[Hit] = []
    for reading in undisguise(text):
        revealed += _find(reading, report.ids | {hit.rule.id for hit in revealed})
    if revealed:
        report.hits += [*revealed, Hit(DISGUISED, revealed[0].quote)]
    return report


def combine(weights: list[float]) -> float:
    """Combined strength of independent signs, from 0 to 1."""
    remaining = 1.0
    for weight in weights:
        remaining *= 1 - weight
    return 1 - remaining
