import { useEffect, useMemo, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { storage } from '@/lib/storage';

interface CachedTranslation {
  value: string;
  timestamp: number;
  language: string;
  usage: number;
}

interface TranslationCacheEntry {
  [key: string]: CachedTranslation;
}

const TRANSLATION_CACHE_KEY = 'translation_cache';
const CACHE_EXPIRY_TIME = 1000 * 60 * 60 * 24 * 7; // 1 week
const MAX_CACHE_SIZE = 1000;
const USAGE_TRACKING_INTERVAL = 1000 * 60; // 1 minute

class TranslationCache {
  private cache: Map<string, CachedTranslation> = new Map();
  private usageTracker: Map<string, number> = new Map();
  private lastCleanup: number = Date.now();

  constructor() {
    this.loadFromStorage();
    this.startPeriodicCleanup();
  }

  private loadFromStorage() {
    try {
      const cached = storage.get(TRANSLATION_CACHE_KEY, {});
      Object.entries(cached).forEach(([key, value]) => {
        if (this.isValidCacheEntry(value)) {
          this.cache.set(key, value as CachedTranslation);
        }
      });
    } catch (error) {
      console.error('Failed to load translation cache:', error);
    }
  }

  private saveToStorage() {
    try {
      const cacheObject = Object.fromEntries(this.cache);
      storage.set(TRANSLATION_CACHE_KEY, cacheObject);
    } catch (error) {
      console.error('Failed to save translation cache:', error);
    }
  }

  private isValidCacheEntry(entry: any): boolean {
    return (
      entry &&
      typeof entry.value === 'string' &&
      typeof entry.timestamp === 'number' &&
      typeof entry.language === 'string' &&
      typeof entry.usage === 'number' &&
      Date.now() - entry.timestamp < CACHE_EXPIRY_TIME
    );
  }

  private generateKey(key: string, language: string, options?: any): string {
    const optionsKey = options ? JSON.stringify(options) : '';
    return `${language}:${key}:${optionsKey}`;
  }

  get(key: string, language: string, options?: any): string | null {
    const cacheKey = this.generateKey(key, language, options);
    const entry = this.cache.get(cacheKey);
    
    if (!entry || !this.isValidCacheEntry(entry)) {
      this.cache.delete(cacheKey);
      return null;
    }

    // Track usage
    const currentUsage = this.usageTracker.get(cacheKey) || 0;
    this.usageTracker.set(cacheKey, currentUsage + 1);
    
    // Update usage in cache entry periodically
    if (currentUsage % 10 === 0) {
      entry.usage += 10;
      this.cache.set(cacheKey, entry);
    }

    return entry.value;
  }

  set(key: string, value: string, language: string, options?: any): void {
    const cacheKey = this.generateKey(key, language, options);
    
    const entry: CachedTranslation = {
      value,
      timestamp: Date.now(),
      language,
      usage: 1,
    };

    this.cache.set(cacheKey, entry);
    
    // Cleanup if cache is too large
    if (this.cache.size > MAX_CACHE_SIZE) {
      this.cleanup();
    }

    // Save to storage periodically
    if (Date.now() - this.lastCleanup > USAGE_TRACKING_INTERVAL) {
      this.saveToStorage();
      this.lastCleanup = Date.now();
    }
  }

  private cleanup(): void {
    // Remove expired entries first
    const now = Date.now();
    const expiredKeys: string[] = [];
    
    this.cache.forEach((entry, key) => {
      if (now - entry.timestamp > CACHE_EXPIRY_TIME) {
        expiredKeys.push(key);
      }
    });

    expiredKeys.forEach(key => {
      this.cache.delete(key);
      this.usageTracker.delete(key);
    });

    // If still too large, remove least used entries
    if (this.cache.size > MAX_CACHE_SIZE) {
      const sortedEntries = Array.from(this.cache.entries())
        .sort(([, a], [, b]) => a.usage - b.usage);
      
      const entriesToRemove = sortedEntries.slice(0, Math.floor(MAX_CACHE_SIZE * 0.2));
      
      entriesToRemove.forEach(([key]) => {
        this.cache.delete(key);
        this.usageTracker.delete(key);
      });
    }

    this.saveToStorage();
  }

  private startPeriodicCleanup(): void {
    setInterval(() => {
      this.cleanup();
    }, USAGE_TRACKING_INTERVAL);
  }

  clear(): void {
    this.cache.clear();
    this.usageTracker.clear();
    storage.remove(TRANSLATION_CACHE_KEY);
  }

  getStats() {
    const now = Date.now();
    let totalUsage = 0;
    let activeEntries = 0;
    let expiredEntries = 0;

    this.cache.forEach((entry) => {
      totalUsage += entry.usage;
      if (now - entry.timestamp < CACHE_EXPIRY_TIME) {
        activeEntries++;
      } else {
        expiredEntries++;
      }
    });

    return {
      totalEntries: this.cache.size,
      activeEntries,
      expiredEntries,
      totalUsage,
      averageUsage: totalUsage / Math.max(this.cache.size, 1),
      cacheHitRate: this.calculateHitRate(),
    };
  }

  private calculateHitRate(): number {
    // Simple hit rate calculation based on usage patterns
    const totalRequests = this.usageTracker.size;
    const totalHits = Array.from(this.usageTracker.values()).reduce((sum, count) => sum + count, 0);
    return totalRequests > 0 ? totalHits / totalRequests : 0;
  }
}

// Singleton instance
const translationCache = new TranslationCache();

export const useTranslationCache = () => {
  const { t: originalT, i18n } = useTranslation();
  const performanceRef = useRef({ hits: 0, misses: 0, startTime: Date.now() });

  // Enhanced translation function with caching
  const t = useCallback((key: string, options?: any): string => {
    const cached = translationCache.get(key, i18n.language, options);
    
    if (cached !== null) {
      performanceRef.current.hits++;
      return cached;
    }

    // Cache miss - get from i18n
    performanceRef.current.misses++;
    const translated = originalT(key, options);
    
    // Cache the result
    translationCache.set(key, translated, i18n.language, options);
    
    return translated;
  }, [originalT, i18n.language]);

  // Batch translation function for preloading
  const preloadTranslations = useCallback(async (keys: string[], options?: any) => {
    const uncachedKeys = keys.filter(key => 
      translationCache.get(key, i18n.language, options) === null
    );

    if (uncachedKeys.length === 0) return;

    // Batch load translations
    const translations = await Promise.all(
      uncachedKeys.map(key => Promise.resolve(originalT(key, options)))
    );

    // Cache all results
    uncachedKeys.forEach((key, index) => {
      translationCache.set(key, translations[index], i18n.language, options);
    });
  }, [originalT, i18n.language]);

  // Performance metrics
  const getPerformanceStats = useCallback(() => {
    const { hits, misses, startTime } = performanceRef.current;
    const totalRequests = hits + misses;
    const hitRate = totalRequests > 0 ? hits / totalRequests : 0;
    const uptime = Date.now() - startTime;
    
    return {
      hits,
      misses,
      totalRequests,
      hitRate: Math.round(hitRate * 100),
      uptime,
      cacheStats: translationCache.getStats(),
    };
  }, []);

  // Clear cache when language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      // Don't clear entire cache, just mark entries as potentially stale
      // They will be cleaned up naturally
    };

    i18n.on('languageChanged', handleLanguageChange);
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n]);

  return {
    t,
    preloadTranslations,
    getPerformanceStats,
    clearCache: translationCache.clear.bind(translationCache),
    i18n,
  };
};

// Hook for preloading common translations
export const usePreloadCommonTranslations = () => {
  const { preloadTranslations } = useTranslationCache();

  useEffect(() => {
    // Preload common UI translations
    const commonKeys = [
      'common.save',
      'common.cancel',
      'common.submit',
      'common.loading',
      'common.error',
      'common.success',
      'common.warning',
      'common.next',
      'common.back',
      'common.continue',
      'common.autoSaving',
      'common.savedAt',
      // KYB specific
      'kyb.title',
      'kyb.description',
      'kyb.company.title',
      'kyb.representatives.title',
      'kyb.documents.title',
      // Navigation
      'nav.dashboard',
      'nav.settings',
      'nav.help',
    ];

    preloadTranslations(commonKeys);
  }, [preloadTranslations]);
};

export default translationCache;