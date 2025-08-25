import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '@/lib/i18n';
import { useTranslationCache } from '@/hooks/useTranslationCache';

interface TranslationLoadState {
  [language: string]: {
    [namespace: string]: 'loading' | 'loaded' | 'error' | 'idle';
  };
}

interface LazyTranslationOptions {
  preloadLanguages?: string[];
  preloadNamespaces?: string[];
  cacheStrategy?: 'memory' | 'storage' | 'hybrid';
  fallbackDelay?: number;
}

export const useLazyTranslation = (options: LazyTranslationOptions = {}) => {
  const {
    preloadLanguages = [],
    preloadNamespaces = ['common'],
    cacheStrategy = 'hybrid',
    fallbackDelay = 200,
  } = options;

  const { i18n } = useTranslation();
  const { preloadTranslations } = useTranslationCache();
  const [loadState, setLoadState] = useState<TranslationLoadState>({});
  const [isLoading, setIsLoading] = useState(false);
  const loadingTimeoutRef = useRef<NodeJS.Timeout>();
  const loadedNamespacesRef = useRef<Set<string>>(new Set());

  // Track loading state for a specific language/namespace combination
  const setLoadStateForResource = useCallback((language: string, namespace: string, state: 'loading' | 'loaded' | 'error' | 'idle') => {
    setLoadState(prev => ({
      ...prev,
      [language]: {
        ...prev[language],
        [namespace]: state,
      },
    }));
  }, []);

  // Load a specific namespace for a language
  const loadNamespace = useCallback(async (language: string, namespace: string) => {
    const resourceKey = `${language}:${namespace}`;
    
    // Skip if already loaded or loading
    if (loadedNamespacesRef.current.has(resourceKey) || 
        loadState[language]?.[namespace] === 'loading') {
      return true;
    }

    setLoadStateForResource(language, namespace, 'loading');

    try {
      // Dynamic import for the translation file
      const translations = await import(`@/locales/${language}/${namespace}.json`);
      
      // Add to i18next resource store
      i18n.addResourceBundle(language, namespace, translations.default || translations, true, true);
      
      // Mark as loaded
      loadedNamespacesRef.current.add(resourceKey);
      setLoadStateForResource(language, namespace, 'loaded');
      
      return true;
    } catch (error) {
      console.warn(`Failed to load ${namespace} for ${language}:`, error);
      setLoadStateForResource(language, namespace, 'error');
      
      // Try to load fallback (English) if not already English
      if (language !== 'en') {
        try {
          const fallbackTranslations = await import(`@/locales/en/${namespace}.json`);
          i18n.addResourceBundle(language, namespace, fallbackTranslations.default || fallbackTranslations, true, false);
          setLoadStateForResource(language, namespace, 'loaded');
          return true;
        } catch (fallbackError) {
          console.error(`Failed to load fallback ${namespace}:`, fallbackError);
        }
      }
      
      return false;
    }
  }, [i18n, loadState, setLoadStateForResource]);

  // Load multiple namespaces for a language
  const loadNamespacesForLanguage = useCallback(async (language: string, namespaces: string[]) => {
    const loadPromises = namespaces.map(ns => loadNamespace(language, ns));
    const results = await Promise.all(loadPromises);
    return results.every(result => result === true);
  }, [loadNamespace]);

  // Change language with lazy loading
  const changeLanguage = useCallback(async (language: string, requiredNamespaces: string[] = ['common']) => {
    if (!supportedLanguages.find(lang => lang.code === language)) {
      console.warn(`Unsupported language: ${language}`);
      return false;
    }

    setIsLoading(true);

    // Set loading timeout
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }

    loadingTimeoutRef.current = setTimeout(() => {
      setIsLoading(false);
    }, fallbackDelay);

    try {
      // Load required namespaces first
      await loadNamespacesForLanguage(language, requiredNamespaces);
      
      // Change language
      await i18n.changeLanguage(language);
      
      // Preload additional translations in background
      setTimeout(() => {
        preloadTranslations([
          'common.save',
          'common.cancel',
          'common.submit',
          'common.loading',
          'common.error',
          'common.success',
          'kyb.title',
          'kyb.company.title',
          'kyb.representatives.title',
          'kyb.documents.title',
        ]);
      }, 100);
      
      clearTimeout(loadingTimeoutRef.current);
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error(`Failed to change language to ${language}:`, error);
      clearTimeout(loadingTimeoutRef.current);
      setIsLoading(false);
      return false;
    }
  }, [i18n, loadNamespacesForLanguage, preloadTranslations, fallbackDelay]);

  // Preload languages and namespaces
  const preloadResources = useCallback(async () => {
    const preloadPromises: Promise<boolean>[] = [];

    for (const language of preloadLanguages) {
      for (const namespace of preloadNamespaces) {
        preloadPromises.push(loadNamespace(language, namespace));
      }
    }

    await Promise.all(preloadPromises);
  }, [preloadLanguages, preloadNamespaces, loadNamespace]);

  // Get loading state for a resource
  const getResourceLoadState = useCallback((language?: string, namespace?: string) => {
    const lang = language || i18n.language;
    const ns = namespace || 'common';
    return loadState[lang]?.[ns] || 'idle';
  }, [loadState, i18n.language]);

  // Check if a resource is loaded
  const isResourceLoaded = useCallback((language?: string, namespace?: string) => {
    const lang = language || i18n.language;
    const ns = namespace || 'common';
    const resourceKey = `${lang}:${ns}`;
    return loadedNamespacesRef.current.has(resourceKey);
  }, [i18n.language]);

  // Get available languages with their load states
  const getAvailableLanguages = useCallback(() => {
    return supportedLanguages.map(lang => ({
      ...lang,
      isLoaded: isResourceLoaded(lang.code, 'common'),
      loadState: getResourceLoadState(lang.code, 'common'),
    }));
  }, [isResourceLoaded, getResourceLoadState]);

  // Initialize preloading
  useEffect(() => {
    if (preloadLanguages.length > 0 || preloadNamespaces.length > 0) {
      preloadResources();
    }
  }, [preloadResources]);

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  return {
    loadState,
    isLoading,
    loadNamespace,
    loadNamespacesForLanguage,
    changeLanguage,
    preloadResources,
    getResourceLoadState,
    isResourceLoaded,
    getAvailableLanguages,
    currentLanguage: i18n.language,
  };
};

// Hook for lazy loading specific namespaces
export const useLazyNamespace = (namespace: string, autoLoad: boolean = true) => {
  const { i18n } = useTranslation();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNamespace = useCallback(async () => {
    if (isLoaded || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      // Check if already loaded in i18next
      const hasResource = i18n.hasResourceBundle(i18n.language, namespace);
      if (hasResource) {
        setIsLoaded(true);
        setIsLoading(false);
        return;
      }

      // Dynamic import
      const translations = await import(`@/locales/${i18n.language}/${namespace}.json`);
      
      // Add to i18next
      i18n.addResourceBundle(
        i18n.language, 
        namespace, 
        translations.default || translations,
        true,
        true
      );
      
      setIsLoaded(true);
    } catch (err) {
      const errorMessage = `Failed to load namespace ${namespace} for ${i18n.language}`;
      setError(errorMessage);
      console.warn(errorMessage, err);

      // Try fallback
      if (i18n.language !== 'en') {
        try {
          const fallback = await import(`@/locales/en/${namespace}.json`);
          i18n.addResourceBundle(
            i18n.language,
            namespace,
            fallback.default || fallback,
            true,
            false
          );
          setIsLoaded(true);
          setError(null);
        } catch (fallbackErr) {
          console.error(`Failed to load fallback for ${namespace}:`, fallbackErr);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [i18n, namespace, isLoaded, isLoading]);

  // Auto-load on mount if enabled
  useEffect(() => {
    if (autoLoad) {
      loadNamespace();
    }
  }, [autoLoad, loadNamespace]);

  // Reload when language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      setIsLoaded(false);
      setError(null);
      if (autoLoad) {
        setTimeout(loadNamespace, 50); // Small delay to ensure language is fully changed
      }
    };

    i18n.on('languageChanged', handleLanguageChange);
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n, loadNamespace, autoLoad]);

  return {
    isLoaded,
    isLoading,
    error,
    loadNamespace,
  };
};

// Performance monitoring for translation loading
export const useTranslationPerformance = () => {
  const [metrics, setMetrics] = useState({
    totalLoadTime: 0,
    averageLoadTime: 0,
    loadCount: 0,
    failureCount: 0,
    cacheHitRate: 0,
  });

  const recordLoadTime = useCallback((loadTime: number, success: boolean = true) => {
    setMetrics(prev => {
      const newLoadCount = prev.loadCount + 1;
      const newTotalTime = prev.totalLoadTime + loadTime;
      const newFailureCount = success ? prev.failureCount : prev.failureCount + 1;

      return {
        totalLoadTime: newTotalTime,
        averageLoadTime: newTotalTime / newLoadCount,
        loadCount: newLoadCount,
        failureCount: newFailureCount,
        cacheHitRate: ((newLoadCount - newFailureCount) / newLoadCount) * 100,
      };
    });
  }, []);

  const resetMetrics = useCallback(() => {
    setMetrics({
      totalLoadTime: 0,
      averageLoadTime: 0,
      loadCount: 0,
      failureCount: 0,
      cacheHitRate: 0,
    });
  }, []);

  return {
    metrics,
    recordLoadTime,
    resetMetrics,
  };
};