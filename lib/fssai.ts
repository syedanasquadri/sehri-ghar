// Text for the FSSAI help page. Fees, categories and times were checked on 30 December 2026.
// If FSSAI changes them, change all three languages here.

export const FOSCOS = "https://foscos.fssai.gov.in";

type Guide = {
  label: string;
  dir: "ltr" | "rtl";
  title: string;
  description: string;
  lead: string;
  readyTitle: string;
  ready: string[];
  stepsTitle: string;
  open: string;
  steps: { title: string; text: string }[];
  timeTitle: string;
  time: string;
  careTitle: string;
  care: string[];
  note: string;
  list: string;
};

export const GUIDES = {
  en: {
    label: "English",
    dir: "ltr",
    title: "How to get your FSSAI number",
    description: "A simple guide for home cooks: what to keep ready, how to apply for the ₹100 FSSAI registration, and how long it takes.",
    lead: "You need this number before customers can see your kitchen. It costs ₹100 a year, and you can apply from your phone.",
    readyTitle: "Keep these ready",
    ready: [
      "A passport-size photo",
      "A photo ID, such as Aadhaar, PAN or voter ID",
      "Address proof, only if you cook at a different address from the one on your ID",
    ],
    stepsTitle: "Apply in 5 steps",
    open: "Open the official FSSAI website",
    steps: [
      { title: "Open the official website", text: "Go to foscos.fssai.gov.in. Choose to apply for a new registration, and sign up with your mobile number." },
      { title: "Choose your kind of business", text: "Choose your state. Under Food Services, the closest match for home cooks is “Home Based Canteens/Dabba Wallas”. Don't choose “Caterer”, because that needs a ₹5,000 licence." },
      { title: "Fill in the form", text: "This is Form A. Enter your name, the address where you cook, and your food. Then add your photo and ID." },
      { title: "Pay ₹100", text: "This is the government fee for one year. Save the application number so you can check the status." },
      { title: "Add your number on SehriGhar", text: "When your certificate comes, copy the 14-digit number. Open your private SehriGhar link and add it under “Your kitchen”." },
    ],
    timeTitle: "How long does it take?",
    time: "Usually about 7 days. It can take up to 30 days if an officer checks your kitchen, so apply early.",
    careTitle: "Be careful",
    care: [
      "Use only foscos.fssai.gov.in. Other websites look similar and charge extra.",
      "Never share an OTP with anyone.",
      "Pay the ₹100 every year to keep your number active.",
    ],
    note: "Checked on 30 December 2026. If the official website shows something different, follow the official website.",
    list: "List your food free",
  },
  hi: {
    label: "हिन्दी",
    dir: "ltr",
    title: "FSSAI नंबर कैसे लें",
    description: "घर पर खाना बनाने वालों के लिए आसान गाइड: क्या तैयार रखें, ₹100 वाला FSSAI रजिस्ट्रेशन कैसे करें और कितना समय लगता है।",
    lead: "यह नंबर देने के बाद ही ग्राहक आपकी किचन देख सकेंगे। इसकी फ़ीस ₹100 साल की है और आप अपने फ़ोन से आवेदन कर सकते हैं।",
    readyTitle: "ये चीज़ें तैयार रखें",
    ready: [
      "पासपोर्ट साइज़ फ़ोटो",
      "फ़ोटो वाला पहचान पत्र, जैसे आधार, PAN या वोटर ID",
      "पते का सबूत, सिर्फ़ तब जब आप पहचान पत्र वाले पते से अलग जगह खाना बनाते हों",
    ],
    stepsTitle: "5 आसान कदम",
    open: "FSSAI की सरकारी वेबसाइट खोलें",
    steps: [
      { title: "सरकारी वेबसाइट खोलें", text: "foscos.fssai.gov.in पर जाएँ। नए रजिस्ट्रेशन के लिए आवेदन चुनें और अपने मोबाइल नंबर से अकाउंट बनाएँ।" },
      { title: "अपने काम का प्रकार चुनें", text: "अपना राज्य चुनें। Food Services में घर पर खाना बनाने वालों के लिए सबसे करीब “Home Based Canteens/Dabba Wallas” है। “Caterer” न चुनें, उसके लिए ₹5,000 का लाइसेंस लगता है।" },
      { title: "फ़ॉर्म भरें", text: "यह Form A है। अपना नाम, जहाँ खाना बनाते हैं वहाँ का पता और अपने खाने की जानकारी भरें। फिर फ़ोटो और पहचान पत्र लगाएँ।" },
      { title: "₹100 भरें", text: "यह एक साल की सरकारी फ़ीस है। आवेदन नंबर संभालकर रखें, ताकि आप स्थिति देख सकें।" },
      { title: "SehriGhar पर नंबर डालें", text: "सर्टिफ़िकेट आने पर 14 अंकों का नंबर कॉपी करें। अपना प्राइवेट SehriGhar लिंक खोलें और “Your kitchen” में नंबर डालें।" },
    ],
    timeTitle: "कितना समय लगता है?",
    time: "आम तौर पर करीब 7 दिन। अगर अधिकारी आपकी किचन देखने आएँ, तो 30 दिन तक लग सकते हैं। इसलिए जल्दी आवेदन करें।",
    careTitle: "ध्यान रखें",
    care: [
      "सिर्फ़ foscos.fssai.gov.in इस्तेमाल करें। मिलती-जुलती दूसरी वेबसाइटें ज़्यादा पैसे लेती हैं।",
      "OTP किसी को न बताएँ।",
      "नंबर चालू रखने के लिए हर साल ₹100 भरें।",
    ],
    note: "यह जानकारी 30 दिसंबर 2026 को जाँची गई। अगर सरकारी वेबसाइट पर कुछ अलग लिखा हो, तो वही मानें।",
    list: "अपना खाना मुफ़्त में लिस्ट करें",
  },
  ur: {
    label: "اردو",
    dir: "rtl",
    title: "FSSAI نمبر کیسے لیں",
    description: "گھر پر کھانا بنانے والوں کے لیے آسان گائیڈ: کیا تیار رکھیں، ₹100 والا FSSAI رجسٹریشن کیسے کریں اور کتنا وقت لگتا ہے۔",
    lead: "یہ نمبر دینے کے بعد ہی گاہک آپ کا کچن دیکھ سکیں گے۔ اس کی فیس ₹100 سالانہ ہے اور آپ اپنے فون سے درخواست دے سکتے ہیں۔",
    readyTitle: "یہ چیزیں تیار رکھیں",
    ready: [
      "پاسپورٹ سائز فوٹو",
      "فوٹو والا شناختی کارڈ، جیسے آدھار، PAN یا ووٹر ID",
      "پتے کا ثبوت، صرف تب جب آپ شناختی کارڈ والے پتے سے الگ جگہ کھانا بناتے ہوں",
    ],
    stepsTitle: "5 آسان قدم",
    open: "FSSAI کی سرکاری ویب سائٹ کھولیں",
    steps: [
      { title: "سرکاری ویب سائٹ کھولیں", text: "foscos.fssai.gov.in پر جائیں۔ نئے رجسٹریشن کی درخواست چنیں اور اپنے موبائل نمبر سے اکاؤنٹ بنائیں۔" },
      { title: "اپنے کام کی قسم چنیں", text: "اپنی ریاست چنیں۔ Food Services میں گھر پر کھانا بنانے والوں کے لیے سب سے قریب “Home Based Canteens/Dabba Wallas” ہے۔ “Caterer” نہ چنیں، اس کے لیے ₹5,000 کا لائسنس لگتا ہے۔" },
      { title: "فارم بھریں", text: "یہ Form A ہے۔ اپنا نام، جہاں کھانا بناتے ہیں وہاں کا پتہ اور اپنے کھانے کی معلومات لکھیں۔ پھر فوٹو اور شناختی کارڈ لگائیں۔" },
      { title: "₹100 ادا کریں", text: "یہ ایک سال کی سرکاری فیس ہے۔ درخواست نمبر سنبھال کر رکھیں تاکہ آپ اس کی صورتحال دیکھ سکیں۔" },
      { title: "SehriGhar پر نمبر ڈالیں", text: "سرٹیفکیٹ آنے پر 14 ہندسوں کا نمبر کاپی کریں۔ اپنا پرائیویٹ SehriGhar لنک کھولیں اور “Your kitchen” میں نمبر ڈالیں۔" },
    ],
    timeTitle: "کتنا وقت لگتا ہے؟",
    time: "عام طور پر تقریباً 7 دن۔ اگر افسر آپ کا کچن دیکھنے آئیں تو 30 دن تک لگ سکتے ہیں۔ اس لیے جلدی درخواست دیں۔",
    careTitle: "دھیان رکھیں",
    care: [
      "صرف foscos.fssai.gov.in استعمال کریں۔ ملتی جلتی دوسری ویب سائٹیں زیادہ پیسے لیتی ہیں۔",
      "OTP کسی کو نہ بتائیں۔",
      "نمبر چالو رکھنے کے لیے ہر سال ₹100 ادا کریں۔",
    ],
    note: "یہ معلومات 30 دسمبر 2026 کو جانچی گئیں۔ اگر سرکاری ویب سائٹ پر کچھ الگ لکھا ہو تو اسی کو مانیں۔",
    list: "اپنا کھانا مفت میں لسٹ کریں",
  },
} satisfies Record<string, Guide>;

export type Lang = keyof typeof GUIDES;
export const LANGS = Object.keys(GUIDES) as Lang[];
export const guidePath = (lang: Lang) => (lang === "en" ? "/fssai" : `/fssai/${lang}`);
