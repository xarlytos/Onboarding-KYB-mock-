import React, { useEffect } from 'react';
import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import { storage } from '@/lib/storage';

// Import translations
import esCommon from '@/locales/es/common.json';
import enCommon from '@/locales/en/common.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      es: {
        common: esCommon,
      },
      en: {
        common: enCommon,
      },
    },
    lng: storage.get('language', 'es'),
    fallbackLng: 'es',
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
  });

interface I18nProviderProps {
  children: React.ReactNode;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({ children }) => {
  const { ready } = useTranslation();

  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      storage.set('language', lng);
    };

    i18n.on('languageChanged', handleLanguageChange);
    
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, []);

  if (!ready || !i18n.isInitialized) {
    return null;
  }

  return <>{children}</>;
};

export default I18nProvider;