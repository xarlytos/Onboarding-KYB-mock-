import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { supportedLanguages, getCurrentLanguageConfig } from '@/lib/i18n';

interface RTLConfig {
  isRTL: boolean;
  direction: 'ltr' | 'rtl';
  language: string;
  textAlign: 'left' | 'right';
  marginStart: 'ml' | 'mr';
  marginEnd: 'mr' | 'ml';
  paddingStart: 'pl' | 'pr';
  paddingEnd: 'pr' | 'pl';
  borderStart: 'border-l' | 'border-r';
  borderEnd: 'border-r' | 'border-l';
  roundedStart: 'rounded-l' | 'rounded-r';
  roundedEnd: 'rounded-r' | 'rounded-l';
  floatStart: 'float-left' | 'float-right';
  floatEnd: 'float-right' | 'float-left';
}

export const useRTL = (): RTLConfig => {
  const { i18n } = useTranslation();
  const [config, setConfig] = useState<RTLConfig>(() => {
    const langConfig = getCurrentLanguageConfig();
    return createRTLConfig(langConfig.rtl, langConfig.code);
  });

  const createRTLConfig = useCallback((isRTL: boolean, language: string): RTLConfig => ({
    isRTL,
    direction: isRTL ? 'rtl' : 'ltr',
    language,
    textAlign: isRTL ? 'right' : 'left',
    marginStart: isRTL ? 'mr' : 'ml',
    marginEnd: isRTL ? 'ml' : 'mr',
    paddingStart: isRTL ? 'pr' : 'pl',
    paddingEnd: isRTL ? 'pl' : 'pr',
    borderStart: isRTL ? 'border-r' : 'border-l',
    borderEnd: isRTL ? 'border-l' : 'border-r',
    roundedStart: isRTL ? 'rounded-r' : 'rounded-l',
    roundedEnd: isRTL ? 'rounded-l' : 'rounded-r',
    floatStart: isRTL ? 'float-right' : 'float-left',
    floatEnd: isRTL ? 'float-left' : 'float-right',
  }), []);

  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      const langConfig = supportedLanguages.find(lang => lang.code === lng);
      if (langConfig) {
        const newConfig = createRTLConfig(langConfig.rtl, lng);
        setConfig(newConfig);

        // Update document properties
        document.documentElement.dir = newConfig.direction;
        document.documentElement.lang = lng;
        
        // Update CSS classes
        const htmlElement = document.documentElement;
        htmlElement.classList.remove('ltr', 'rtl');
        htmlElement.classList.add(newConfig.direction);
        
        // Update language-specific classes
        htmlElement.className = htmlElement.className
          .replace(/\blang-\w+\b/g, '') + ` lang-${lng}`;
      }
    };

    // Set initial state
    handleLanguageChange(i18n.language);

    // Listen for language changes
    i18n.on('languageChanged', handleLanguageChange);

    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n, createRTLConfig]);

  return config;
};

// Helper hook for RTL-aware class names
export const useRTLClasses = () => {
  const rtl = useRTL();

  const getRTLClass = useCallback((ltrClass: string, rtlClass?: string): string => {
    if (!rtlClass) {
      // Auto-convert common directional classes
      const rtlMap: Record<string, string> = {
        'text-left': 'text-right',
        'text-right': 'text-left',
        'float-left': 'float-right',
        'float-right': 'float-left',
        'ml-': 'mr-',
        'mr-': 'ml-',
        'pl-': 'pr-',
        'pr-': 'pl-',
        'border-l': 'border-r',
        'border-r': 'border-l',
        'rounded-l': 'rounded-r',
        'rounded-r': 'rounded-l',
        'left-': 'right-',
        'right-': 'left-',
      };

      if (rtl.isRTL) {
        for (const [ltr, rtlEquivalent] of Object.entries(rtlMap)) {
          if (ltrClass.includes(ltr)) {
            return ltrClass.replace(ltr, rtlEquivalent);
          }
        }
      }
      return ltrClass;
    }

    return rtl.isRTL ? rtlClass : ltrClass;
  }, [rtl.isRTL]);

  const getMarginStart = useCallback((size: string = '4'): string => {
    return rtl.isRTL ? `mr-${size}` : `ml-${size}`;
  }, [rtl.isRTL]);

  const getMarginEnd = useCallback((size: string = '4'): string => {
    return rtl.isRTL ? `ml-${size}` : `mr-${size}`;
  }, [rtl.isRTL]);

  const getPaddingStart = useCallback((size: string = '4'): string => {
    return rtl.isRTL ? `pr-${size}` : `pl-${size}`;
  }, [rtl.isRTL]);

  const getPaddingEnd = useCallback((size: string = '4'): string => {
    return rtl.isRTL ? `pl-${size}` : `pr-${size}`;
  }, [rtl.isRTL]);

  const getBorderStart = useCallback((width: string = ''): string => {
    const suffix = width ? `-${width}` : '';
    return rtl.isRTL ? `border-r${suffix}` : `border-l${suffix}`;
  }, [rtl.isRTL]);

  const getBorderEnd = useCallback((width: string = ''): string => {
    const suffix = width ? `-${width}` : '';
    return rtl.isRTL ? `border-l${suffix}` : `border-r${suffix}`;
  }, [rtl.isRTL]);

  const getRoundedStart = useCallback((size: string = ''): string => {
    const suffix = size ? `-${size}` : '';
    return rtl.isRTL ? `rounded-r${suffix}` : `rounded-l${suffix}`;
  }, [rtl.isRTL]);

  const getRoundedEnd = useCallback((size: string = ''): string => {
    const suffix = size ? `-${size}` : '';
    return rtl.isRTL ? `rounded-l${suffix}` : `rounded-r${suffix}`;
  }, [rtl.isRTL]);

  const getTextAlign = useCallback((): string => {
    return rtl.isRTL ? 'text-right' : 'text-left';
  }, [rtl.isRTL]);

  const getFloat = useCallback((direction: 'start' | 'end'): string => {
    if (direction === 'start') {
      return rtl.isRTL ? 'float-right' : 'float-left';
    } else {
      return rtl.isRTL ? 'float-left' : 'float-right';
    }
  }, [rtl.isRTL]);

  const getTransform = useCallback((transform: string): string => {
    if (rtl.isRTL && transform.includes('translateX')) {
      // Flip translateX values for RTL
      return transform.replace(/translateX\(([^)]+)\)/g, (match, value) => {
        if (value.startsWith('-')) {
          return `translateX(${value.slice(1)})`;
        } else {
          return `translateX(-${value})`;
        }
      });
    }
    return transform;
  }, [rtl.isRTL]);

  return {
    ...rtl,
    getRTLClass,
    getMarginStart,
    getMarginEnd,
    getPaddingStart,
    getPaddingEnd,
    getBorderStart,
    getBorderEnd,
    getRoundedStart,
    getRoundedEnd,
    getTextAlign,
    getFloat,
    getTransform,
  };
};

// Hook for RTL-aware animations
export const useRTLAnimation = () => {
  const rtl = useRTL();

  const getSlideDirection = useCallback((direction: 'left' | 'right'): 'left' | 'right' => {
    if (rtl.isRTL) {
      return direction === 'left' ? 'right' : 'left';
    }
    return direction;
  }, [rtl.isRTL]);

  const getRotateDirection = useCallback((degrees: number): number => {
    // Flip rotation for RTL (useful for arrows, chevrons, etc.)
    return rtl.isRTL ? -degrees : degrees;
  }, [rtl.isRTL]);

  const getSlideInVariants = useCallback(() => {
    const direction = rtl.isRTL ? -1 : 1;
    return {
      initial: { opacity: 0, x: 20 * direction },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -20 * direction },
    };
  }, [rtl.isRTL]);

  const getSlideInFromSideVariants = useCallback((side: 'start' | 'end' = 'end') => {
    const multiplier = side === 'start' ? -1 : 1;
    const direction = rtl.isRTL ? -multiplier : multiplier;
    return {
      initial: { opacity: 0, x: 100 * direction },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: 100 * direction },
    };
  }, [rtl.isRTL]);

  return {
    isRTL: rtl.isRTL,
    getSlideDirection,
    getRotateDirection,
    getSlideInVariants,
    getSlideInFromSideVariants,
  };
};

// Utility function to create RTL-aware CSS
export const createRTLCSS = (ltrCSS: string, rtlCSS?: string): string => {
  if (!rtlCSS) return ltrCSS;
  
  return `
    .ltr { ${ltrCSS} }
    .rtl { ${rtlCSS} }
  `;
};

// Common RTL utilities
export const rtlUtils = {
  // Flip margin/padding classes
  flipSpacing: (className: string): string => {
    return className
      .replace(/\bml-(\w+)\b/g, 'temp-ml-$1')
      .replace(/\bmr-(\w+)\b/g, 'ml-$1')
      .replace(/\btemp-ml-(\w+)\b/g, 'mr-$1')
      .replace(/\bpl-(\w+)\b/g, 'temp-pl-$1')
      .replace(/\bpr-(\w+)\b/g, 'pl-$1')
      .replace(/\btemp-pl-(\w+)\b/g, 'pr-$1');
  },

  // Flip positioning classes
  flipPositioning: (className: string): string => {
    return className
      .replace(/\bleft-(\w+)\b/g, 'temp-left-$1')
      .replace(/\bright-(\w+)\b/g, 'left-$1')
      .replace(/\btemp-left-(\w+)\b/g, 'right-$1');
  },

  // Flip text alignment
  flipTextAlign: (className: string): string => {
    return className
      .replace(/\btext-left\b/g, 'temp-text-left')
      .replace(/\btext-right\b/g, 'text-left')
      .replace(/\btemp-text-left\b/g, 'text-right');
  },

  // Flip border radius
  flipBorderRadius: (className: string): string => {
    return className
      .replace(/\brounded-l(-\w+)?\b/g, 'temp-rounded-l$1')
      .replace(/\brounded-r(-\w+)?\b/g, 'rounded-l$1')
      .replace(/\btemp-rounded-l(-\w+)?\b/g, 'rounded-r$1')
      .replace(/\brounded-tl(-\w+)?\b/g, 'temp-rounded-tl$1')
      .replace(/\brounded-tr(-\w+)?\b/g, 'rounded-tl$1')
      .replace(/\btemp-rounded-tl(-\w+)?\b/g, 'rounded-tr$1')
      .replace(/\brounded-bl(-\w+)?\b/g, 'temp-rounded-bl$1')
      .replace(/\brounded-br(-\w+)?\b/g, 'rounded-bl$1')
      .replace(/\btemp-rounded-bl(-\w+)?\b/g, 'rounded-br$1');
  }
};