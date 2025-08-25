import React, { useState, memo, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Globe, Check, Loader2, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { supportedLanguages, getCurrentLanguageConfig, formatDate } from '@/lib/i18n';
import { useLazyTranslation } from '@/hooks/useLazyTranslation';
import { useRTL, useRTLClasses } from '@/hooks/useRTL';
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';
import { announceToScreenReader } from '@/lib/a11y';

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'inline' | 'modal' | 'compact';
  showFlags?: boolean;
  showNativeNames?: boolean;
  showLoadingState?: boolean;
  className?: string;
  onLanguageChange?: (language: string) => void;
}

export const LanguageSwitcher = memo<LanguageSwitcherProps>(({
  variant = 'dropdown',
  showFlags = true,
  showNativeNames = true,
  showLoadingState = true,
  className,
  onLanguageChange,
}) => {
  const { t, i18n } = useTranslation();
  const { changeLanguage, isLoading, getAvailableLanguages } = useLazyTranslation({
    preloadLanguages: ['en', 'es'], // Preload common languages
    preloadNamespaces: ['common'],
  });
  const { isRTL } = useRTL();
  const { getTextAlign, getMarginStart, getMarginEnd } = useRTLClasses();

  const [isOpen, setIsOpen] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const currentLanguage = getCurrentLanguageConfig();
  const availableLanguages = getAvailableLanguages();

  const { containerRef } = useKeyboardNavigation({
    enabled: isOpen,
    enableArrowKeys: true,
    enableEscapeKey: true,
    orientation: 'vertical',
    onEscape: () => setIsOpen(false),
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageSelect = useCallback(async (languageCode: string) => {
    if (languageCode === i18n.language || isChanging) return;

    setIsChanging(true);
    setIsOpen(false);

    try {
      const success = await changeLanguage(languageCode, ['common']);
      
      if (success) {
        onLanguageChange?.(languageCode);
        const selectedLang = supportedLanguages.find(lang => lang.code === languageCode);
        announceToScreenReader(
          `Language changed to ${selectedLang?.name || languageCode}`
        );
      } else {
        announceToScreenReader('Failed to change language. Please try again.');
      }
    } catch (error) {
      console.error('Language change failed:', error);
      announceToScreenReader('Failed to change language. Please try again.');
    } finally {
      setIsChanging(false);
    }
  }, [i18n.language, isChanging, changeLanguage, onLanguageChange]);

  const toggleDropdown = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleDropdown();
    }
  }, [toggleDropdown]);

  // Compact variant - just a button with current flag
  if (variant === 'compact') {
    return (
      <button
        type="button"
        className={clsx(
          'inline-flex items-center justify-center w-10 h-10 rounded-xl glass hover:glass-strong focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-200 hover:scale-105',
          {
            'opacity-50 cursor-not-allowed': isChanging || isLoading,
          },
          className
        )}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        disabled={isChanging || isLoading}
        aria-label={t('common.selectLanguage', `Select language. Current: ${currentLanguage.name}`)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {isChanging || isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : showFlags ? (
          <span className="text-lg" role="img" aria-label={currentLanguage.name}>
            {currentLanguage.flag}
          </span>
        ) : (
          <Globe className="w-4 h-4" />
        )}
      </button>
    );
  }

  // Inline variant - horizontal list of options
  if (variant === 'inline') {
    return (
      <div className={clsx('inline-flex items-center gap-2', className)} role="radiogroup" aria-label={t('common.selectLanguage', 'Select language')}>
        {availableLanguages.map((lang) => (
          <button
            key={lang.code}
            type="button"
            className={clsx(
              'inline-flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 hover:scale-105',
              {
                'bg-gradient-primary text-white shadow-lg': 
                  lang.code === i18n.language,
                'glass hover:glass-strong text-neutral-700 dark:text-neutral-300':
                  lang.code !== i18n.language,
                'opacity-50 cursor-not-allowed': isChanging && lang.code !== i18n.language,
              }
            )}
            onClick={() => handleLanguageSelect(lang.code)}
            disabled={isChanging && lang.code !== i18n.language}
            role="radio"
            aria-checked={lang.code === i18n.language}
            aria-label={`${lang.name} (${lang.nativeName})`}
          >
            {showFlags && (
              <span className="text-sm" role="img" aria-label={lang.name}>
                {lang.flag}
              </span>
            )}
            
            <span className="font-sans text-body-sm font-medium">
              {showNativeNames ? lang.nativeName : lang.name}
            </span>

            {lang.code === i18n.language && (
              <Check className="w-3 h-3" />
            )}

            {showLoadingState && lang.loadState === 'loading' && (
              <Loader2 className="w-3 h-3 animate-spin" />
            )}

            {showLoadingState && lang.loadState === 'error' && (
              <AlertTriangle className="w-3 h-3 text-warning-500" />
            )}
          </button>
        ))}
      </div>
    );
  }

  // Dropdown variant (default)
  return (
    <div ref={dropdownRef} className={clsx('relative inline-block', className)}>
      {/* Trigger button */}
      <button
        type="button"
        className={clsx(
          'inline-flex items-center gap-2 px-6 py-3 rounded-xl glass hover:glass-strong focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-200 hover:scale-105 text-neutral-700 dark:text-neutral-300',
          {
            'opacity-50 cursor-not-allowed': isChanging || isLoading,
          },
          getTextAlign()
        )}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        disabled={isChanging || isLoading}
        aria-label={t('common.selectLanguage', `Select language. Current: ${currentLanguage.name}`)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {isChanging || isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            {showFlags && (
              <span className="text-sm" role="img" aria-label={currentLanguage.name}>
                {currentLanguage.flag}
              </span>
            )}
            
            <span className="font-sans text-body-sm font-medium">
              {showNativeNames ? currentLanguage.nativeName : currentLanguage.name}
            </span>
            
            <ChevronDown 
              className={clsx('w-4 h-4 transition-transform', {
                'transform rotate-180': isOpen,
                'rtl:scale-x-flip': isRTL,
              })} 
            />
          </>
        )}
      </button>

      {/* Dropdown menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={containerRef}
            className={clsx(
              'absolute z-50 mt-2 min-w-full glass-strong rounded-xl shadow-2xl backdrop-blur-xl',
              isRTL ? 'left-0' : 'right-0'
            )}
            role="listbox"
            aria-label={t('common.availableLanguages', 'Available languages')}
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            <div className="py-1 max-h-60 overflow-y-auto">
              {availableLanguages.map((lang, index) => (
                <button
                  key={lang.code}
                  type="button"
                  className={clsx(
                    'w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/10 focus:outline-none focus:bg-white/10 transition-all duration-200 rounded-lg mx-2 my-1',
                    {
                      'bg-gradient-primary text-white': lang.code === i18n.language,
                      'opacity-50 cursor-not-allowed': isChanging && lang.code !== i18n.language,
                      'text-neutral-700 dark:text-neutral-300': lang.code !== i18n.language,
                    },
                    getTextAlign()
                  )}
                  onClick={() => handleLanguageSelect(lang.code)}
                  disabled={isChanging && lang.code !== i18n.language}
                  role="option"
                  aria-selected={lang.code === i18n.language}
                  aria-label={`${lang.name} (${lang.nativeName})`}
                  tabIndex={isOpen ? 0 : -1}
                >
                  {showFlags && (
                    <span 
                      className="text-lg flex-shrink-0" 
                      role="img" 
                      aria-label={lang.name}
                    >
                      {lang.flag}
                    </span>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={clsx(
                          'font-sans text-body-sm font-medium',
                          lang.code === i18n.language 
                            ? 'text-white' 
                            : 'text-neutral-900 dark:text-neutral-100'
                        )}>
                          {lang.name}
                        </div>
                        {showNativeNames && lang.name !== lang.nativeName && (
                          <div className={clsx(
                            'font-sans text-caption',
                            lang.code === i18n.language 
                              ? 'text-white/80' 
                              : 'text-neutral-500 dark:text-neutral-400'
                          )}>
                            {lang.nativeName}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {lang.code === i18n.language && (
                          <Check className="w-4 h-4 text-white" />
                        )}
                        
                        {showLoadingState && lang.loadState === 'loading' && (
                          <Loader2 className="w-4 h-4 animate-spin text-primary-500" />
                        )}
                        
                        {showLoadingState && lang.loadState === 'error' && (
                          <AlertTriangle className="w-4 h-4 text-warning-500" title="Failed to load" />
                        )}
                        
                        {showLoadingState && lang.loadState === 'loaded' && lang.code !== i18n.language && (
                          <div className="w-2 h-2 rounded-full bg-success-400" title="Ready" />
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Footer with loading info */}
            {showLoadingState && (isLoading || isChanging) && (
              <div className="border-t border-white/10 px-4 py-3 mx-2 mt-2">
                <div className="flex items-center gap-2 font-sans text-caption text-neutral-500 dark:text-neutral-400">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>
                    {isChanging ? t('common.changingLanguage', 'Changing language...') : t('common.loadingTranslations', 'Loading translations...')}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

// Language status indicator component
interface LanguageStatusProps {
  className?: string;
}

export const LanguageStatus = memo<LanguageStatusProps>(({ className }) => {
  const { t, i18n } = useTranslation();
  const currentLanguage = getCurrentLanguageConfig();
  const { isRTL } = useRTL();

  return (
    <div className={clsx('inline-flex items-center gap-2 font-sans text-caption text-neutral-500 dark:text-neutral-400', className)}>
      <Globe className="w-3 h-3" />
      <span>{currentLanguage.name}</span>
      {isRTL && (
        <span className="px-1.5 py-0.5 bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded font-sans text-caption font-medium">
          RTL
        </span>
      )}
      <span className="opacity-50">•</span>
      <span>{formatDate(new Date(), { dateStyle: 'short' })}</span>
    </div>
  );
});

// Language preference component for settings
interface LanguagePreferencesProps {
  className?: string;
  showAdvancedOptions?: boolean;
}

export const LanguagePreferences = memo<LanguagePreferencesProps>(({ 
  className,
  showAdvancedOptions = false 
}) => {
  const { t } = useTranslation();
  const { getAvailableLanguages, preloadResources } = useLazyTranslation();
  const availableLanguages = getAvailableLanguages();

  const handlePreloadAll = useCallback(() => {
    preloadResources();
    announceToScreenReader(t('common.preloadingTranslations', 'Preloading translations for all languages'));
  }, [preloadResources, t]);

  return (
    <div className={clsx('space-y-6', className)}>
      <div>
        <h3 className="font-sans text-h3 text-neutral-900 dark:text-neutral-100 mb-4">
          {t('settings.language.title', 'Language Preferences')}
        </h3>
        
        <LanguageSwitcher
          variant="inline"
          showFlags={true}
          showNativeNames={true}
          showLoadingState={true}
        />
      </div>

      {showAdvancedOptions && (
        <div className="space-y-4">
          <h4 className="font-sans text-h5 text-neutral-700 dark:text-neutral-300">
            {t('settings.language.advanced', 'Advanced Options')}
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="font-sans text-body-sm text-neutral-600 dark:text-neutral-400">
                {t('settings.language.loadedLanguages', 'Loaded Languages')}
              </label>
              <div className="font-sans text-body-sm">
                {availableLanguages.filter(lang => lang.isLoaded).length} / {availableLanguages.length}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="font-sans text-body-sm text-neutral-600 dark:text-neutral-400">
                {t('settings.language.preloadAll', 'Preload All')}
              </label>
              <button
                type="button"
                onClick={handlePreloadAll}
                className="px-3 py-1 font-sans text-body-sm bg-primary-500 text-white rounded hover:bg-primary-600 transition-colors"
              >
                {t('common.preload', 'Preload')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

LanguageSwitcher.displayName = 'LanguageSwitcher';
LanguageStatus.displayName = 'LanguageStatus';
LanguagePreferences.displayName = 'LanguagePreferences';