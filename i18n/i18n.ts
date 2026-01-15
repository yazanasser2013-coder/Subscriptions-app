import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';

// Import all translations
import ar from './translations/ar';
import en from './translations/en';
import hi from './translations/hi';
import es from './translations/es';
import fr from './translations/fr';
import de from './translations/de';
import zh from './translations/zh';
import ja from './translations/ja';
import ko from './translations/ko';
import pt from './translations/pt';
import ru from './translations/ru';
import tr from './translations/tr';
import it from './translations/it';
import nl from './translations/nl';
import pl from './translations/pl';
import id from './translations/id';
import th from './translations/th';
import vi from './translations/vi';
import ms from './translations/ms';
import bn from './translations/bn';
import ur from './translations/ur';
import fa from './translations/fa';
import he from './translations/he';
import sw from './translations/sw';

// Create i18n instance with all translations
const i18n = new I18n({
  ar, // Arabic
  en, // English
  hi, // Hindi
  es, // Spanish
  fr, // French
  de, // German
  zh, // Chinese
  ja, // Japanese
  ko, // Korean
  pt, // Portuguese
  ru, // Russian
  tr, // Turkish
  it, // Italian
  nl, // Dutch
  pl, // Polish
  id, // Indonesian
  th, // Thai
  vi, // Vietnamese
  ms, // Malay
  bn, // Bengali
  ur, // Urdu
  fa, // Persian/Farsi
  he, // Hebrew
  sw, // Swahili
});

// Get device locale
const deviceLocale = Localization.getLocales()[0]?.languageCode ?? 'en';

// Set the locale based on device language
i18n.locale = deviceLocale;

// Enable fallback to default language
i18n.enableFallback = true;

// Default language if translation not found
i18n.defaultLocale = 'en';

// RTL Languages list
const rtlLanguages = ['ar', 'he', 'fa', 'ur'];

// Helper function to check if current language is RTL
export const isRTL = () => rtlLanguages.includes(i18n.locale);

// Helper to get current language
export const getCurrentLanguage = () => i18n.locale;

// Helper to get device language
export const getDeviceLanguage = () => deviceLocale;

// Helper to change language manually (if needed)
export const setLanguage = (lang: string) => {
  i18n.locale = lang;
};

// Get list of supported languages
export const getSupportedLanguages = () => [
  { code: 'ar', name: 'العربية', nativeName: 'Arabic' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'हिंदी', nativeName: 'Hindi' },
  { code: 'es', name: 'Español', nativeName: 'Spanish' },
  { code: 'fr', name: 'Français', nativeName: 'French' },
  { code: 'de', name: 'Deutsch', nativeName: 'German' },
  { code: 'zh', name: '中文', nativeName: 'Chinese' },
  { code: 'ja', name: '日本語', nativeName: 'Japanese' },
  { code: 'ko', name: '한국어', nativeName: 'Korean' },
  { code: 'pt', name: 'Português', nativeName: 'Portuguese' },
  { code: 'ru', name: 'Русский', nativeName: 'Russian' },
  { code: 'tr', name: 'Türkçe', nativeName: 'Turkish' },
  { code: 'it', name: 'Italiano', nativeName: 'Italian' },
  { code: 'nl', name: 'Nederlands', nativeName: 'Dutch' },
  { code: 'pl', name: 'Polski', nativeName: 'Polish' },
  { code: 'id', name: 'Bahasa Indonesia', nativeName: 'Indonesian' },
  { code: 'th', name: 'ไทย', nativeName: 'Thai' },
  { code: 'vi', name: 'Tiếng Việt', nativeName: 'Vietnamese' },
  { code: 'ms', name: 'Bahasa Melayu', nativeName: 'Malay' },
  { code: 'bn', name: 'বাংলা', nativeName: 'Bengali' },
  { code: 'ur', name: 'اردو', nativeName: 'Urdu' },
  { code: 'fa', name: 'فارسی', nativeName: 'Persian' },
  { code: 'he', name: 'עברית', nativeName: 'Hebrew' },
  { code: 'sw', name: 'Kiswahili', nativeName: 'Swahili' },
];

// Export translation function
export const t = (key: string, options?: object) => i18n.t(key, options);

export default i18n;
