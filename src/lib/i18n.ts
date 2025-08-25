import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Backend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';
import { storage } from '@/lib/storage';

// Language configuration
export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
  dateFormat: string;
  numberFormat: Intl.NumberFormatOptions;
  currencyFormat: Intl.NumberFormatOptions;
}

export const supportedLanguages: LanguageConfig[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    rtl: false,
    dateFormat: 'MM/dd/yyyy',
    numberFormat: { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    },
    currencyFormat: { 
      style: 'currency', 
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    rtl: false,
    dateFormat: 'dd/MM/yyyy',
    numberFormat: { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    },
    currencyFormat: { 
      style: 'currency', 
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    rtl: false,
    dateFormat: 'dd/MM/yyyy',
    numberFormat: { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    },
    currencyFormat: { 
      style: 'currency', 
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    rtl: false,
    dateFormat: 'dd.MM.yyyy',
    numberFormat: { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    },
    currencyFormat: { 
      style: 'currency', 
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  },
  {
    code: 'it',
    name: 'Italian',
    nativeName: 'Italiano',
    flag: '🇮🇹',
    rtl: false,
    dateFormat: 'dd/MM/yyyy',
    numberFormat: { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    },
    currencyFormat: { 
      style: 'currency', 
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇸🇦',
    rtl: true,
    dateFormat: 'dd/MM/yyyy',
    numberFormat: { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    },
    currencyFormat: { 
      style: 'currency', 
      currency: 'SAR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  }
];

// Custom language detector that includes storage
const customLanguageDetector = {
  name: 'customDetector',
  lookup(options: any) {
    // Check storage first
    const storedLanguage = storage.get('selectedLanguage');
    if (storedLanguage && supportedLanguages.find(lang => lang.code === storedLanguage)) {
      return storedLanguage;
    }

    // Fall back to browser detection
    const browserLanguage = navigator.language || navigator.languages?.[0];
    if (browserLanguage) {
      // Extract main language code (e.g., 'en-US' -> 'en')
      const mainLang = browserLanguage.split('-')[0];
      if (supportedLanguages.find(lang => lang.code === mainLang)) {
        return mainLang;
      }
    }

    // Default to English
    return 'en';
  },
  cacheUserLanguage(language: string) {
    storage.set('selectedLanguage', language);
  }
};

// Lazy loading namespace loader
const namespaceLoader = {
  name: 'namespaceLoader',
  
  async loadNamespace(language: string, namespace: string) {
    try {
      // Dynamic import based on language and namespace
      const translations = await import(`@/locales/${language}/${namespace}.json`);
      return translations.default || translations;
    } catch (error) {
      console.warn(`Failed to load namespace ${namespace} for language ${language}:`, error);
      
      // Fallback to English if available
      if (language !== 'en') {
        try {
          const fallback = await import(`@/locales/en/${namespace}.json`);
          return fallback.default || fallback;
        } catch (fallbackError) {
          console.error(`Failed to load fallback namespace ${namespace}:`, fallbackError);
        }
      }
      
      return {};
    }
  }
};

// Initialize i18next
i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: customLanguageDetector.lookup({}),
    fallbackLng: 'en',
    supportedLngs: supportedLanguages.map(lang => lang.code),
    
    debug: process.env.NODE_ENV === 'development',

    interpolation: {
      escapeValue: false, // React already escapes
    },

    detection: {
      order: ['querystring', 'cookie', 'localStorage', 'sessionStorage', 'navigator', 'htmlTag'],
      lookupQuerystring: 'lng',
      lookupCookie: 'i18next',
      lookupLocalStorage: 'selectedLanguage',
      lookupSessionStorage: 'selectedLanguage',
      caches: ['localStorage'],
    },

    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
      
      // Custom request function for better error handling
      request: async (options: any, url: string, payload: any, callback: any) => {
        try {
          const [, , lng, ns] = url.split('/');
          const namespace = ns.replace('.json', '');
          
          const translations = await namespaceLoader.loadNamespace(lng, namespace);
          callback(null, {
            status: 200,
            data: translations
          });
        } catch (error) {
          callback(error, null);
        }
      }
    },

    react: {
      useSuspense: false, // Disable suspense for better loading control
      bindI18n: 'languageChanged',
      bindI18nStore: 'added',
      transEmptyNodeValue: '',
      transSupportBasicHtmlNodes: true,
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'em', 'span']
    },

    // Namespace configuration
    defaultNS: 'common',
    ns: ['common'],
    
    // Load all namespaces on init
    preload: supportedLanguages.map(lang => lang.code),
    
    // Cache translations
    saveMissing: false,
    
    // Pluralization
    pluralSeparator: '_',
    contextSeparator: '_',
  });

// Language change handler
i18n.on('languageChanged', (lng: string) => {
  const languageConfig = supportedLanguages.find(lang => lang.code === lng);
  if (languageConfig) {
    // Update document direction
    document.documentElement.dir = languageConfig.rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lng;
    
    // Update HTML class for CSS styling
    document.documentElement.className = document.documentElement.className
      .replace(/\blang-\w+\b/g, '')
      .replace(/\brtl\b|\bltr\b/g, '') + 
      ` lang-${lng} ${languageConfig.rtl ? 'rtl' : 'ltr'}`;
    
    // Save to storage
    storage.set('selectedLanguage', lng);
    
    // Update page title if needed
    const currentTitle = document.title;
    // You could implement title translation here if needed
  }
});

export default i18n;

// Helper functions for locale-specific formatting
export const getCurrentLanguageConfig = (): LanguageConfig => {
  const currentLang = i18n.language || 'en';
  return supportedLanguages.find(lang => lang.code === currentLang) || supportedLanguages[0];
};

export const isRTL = (): boolean => {
  return getCurrentLanguageConfig().rtl;
};

export const formatNumber = (
  value: number, 
  options?: Intl.NumberFormatOptions,
  locale?: string
): string => {
  const currentLocale = locale || i18n.language || 'en';
  const langConfig = supportedLanguages.find(lang => lang.code === currentLocale);
  const formatOptions = { ...langConfig?.numberFormat, ...options };
  
  return new Intl.NumberFormat(currentLocale, formatOptions).format(value);
};

export const formatCurrency = (
  value: number,
  currency?: string,
  locale?: string
): string => {
  const currentLocale = locale || i18n.language || 'en';
  const langConfig = supportedLanguages.find(lang => lang.code === currentLocale);
  const formatOptions = { 
    ...langConfig?.currencyFormat,
    ...(currency && { currency })
  };
  
  return new Intl.NumberFormat(currentLocale, formatOptions).format(value);
};

export const formatDate = (
  date: Date | string | number,
  options?: Intl.DateTimeFormatOptions,
  locale?: string
): string => {
  const currentLocale = locale || i18n.language || 'en';
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  };
  
  const formatOptions = { ...defaultOptions, ...options };
  
  return new Intl.DateTimeFormat(currentLocale, formatOptions).format(dateObj);
};

export const formatTime = (
  date: Date | string | number,
  options?: Intl.DateTimeFormatOptions,
  locale?: string
): string => {
  const currentLocale = locale || i18n.language || 'en';
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit'
  };
  
  const formatOptions = { ...defaultOptions, ...options };
  
  return new Intl.DateTimeFormat(currentLocale, formatOptions).format(dateObj);
};

export const formatRelativeTime = (
  date: Date | string | number,
  locale?: string
): string => {
  const currentLocale = locale || i18n.language || 'en';
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);
  
  // Use Intl.RelativeTimeFormat for modern browsers
  if ('RelativeTimeFormat' in Intl) {
    const rtf = new Intl.RelativeTimeFormat(currentLocale, { numeric: 'auto' });
    
    if (diffInSeconds < 60) {
      return rtf.format(-diffInSeconds, 'second');
    } else if (diffInSeconds < 3600) {
      return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
    } else if (diffInSeconds < 86400) {
      return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
    } else if (diffInSeconds < 2592000) {
      return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
    } else if (diffInSeconds < 31536000) {
      return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month');
    } else {
      return rtf.format(-Math.floor(diffInSeconds / 31536000), 'year');
    }
  } else {
    // Fallback for older browsers
    return formatDate(dateObj, { dateStyle: 'short' }, locale);
  }
};

export const formatFileSize = (bytes: number, locale?: string): string => {
  const currentLocale = locale || i18n.language || 'en';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  
  if (bytes === 0) return '0 B';
  
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, i);
  
  return `${formatNumber(size, { maximumFractionDigits: 1 }, currentLocale)} ${units[i]}`;
};

export const formatPercentage = (value: number, locale?: string): string => {
  const currentLocale = locale || i18n.language || 'en';
  return new Intl.NumberFormat(currentLocale, { 
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1
  }).format(value / 100);
};