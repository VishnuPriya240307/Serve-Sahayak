import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Detailed translations would live in separate JSON files in production
const resources = {
  en: {
    translation: {
      "Welcome": "Welcome",
      "Login": "Login",
      "Signup": "Signup",
      "Home": "Home",
      "Wallet": "My Wallet",
      "Applications": "My Applications",
      "Schemes": "Govt Schemes",
      "Apply": "Apply Now",
      "Upload": "Upload Document"
    }
  },
  hi: {
    translation: {
      "Welcome": "स्वागत है",
      "Login": "लॉग इन करें",
      "Signup": "साइन अप करें",
      "Home": "होम",
      "Wallet": "मेरा वॉलेट",
      "Applications": "मेरे आवेदन",
      "Schemes": "सरकारी योजनाएं",
      "Apply": "अभी आवेदन करें",
      "Upload": "दस्तावेज़ अपलोड करें"
    }
  },
  ta: {
    translation: {
      "Welcome": "வரவேற்கிறோம்",
      "Login": "உள்நுழைக",
      "Signup": "பதிவு செய்க",
      "Home": "முகப்பு",
      "Wallet": "எனது பணப்பை",
      "Applications": "எனது விண்ணப்பங்கள்",
      "Schemes": "அரசு திட்டங்கள்",
      "Apply": "இப்போதே விண்ணப்பிக்கவும்",
      "Upload": "ஆவணத்தை பதிவேற்றவும்"
    }
  }
  // And similarly for te, kn, ml, mr, gu, bn, pa, or
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // default language
    fallbackLng: "en",
    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;
