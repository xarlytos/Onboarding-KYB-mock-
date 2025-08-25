import { useState, useEffect, useCallback } from 'react';
import { storage } from '@/lib/storage';

interface HighContrastState {
  isEnabled: boolean;
  mode: 'auto' | 'forced-on' | 'forced-off';
  systemPreference: boolean;
}

const HIGH_CONTRAST_STORAGE_KEY = 'high_contrast_mode';
const HIGH_CONTRAST_CLASS = 'high-contrast';

export const useHighContrast = () => {
  const [state, setState] = useState<HighContrastState>(() => {
    const stored = storage.get(HIGH_CONTRAST_STORAGE_KEY, { mode: 'auto' });
    return {
      isEnabled: false,
      mode: stored.mode,
      systemPreference: false,
    };
  });

  // Detect system high contrast preference
  const detectSystemPreference = useCallback(() => {
    if (typeof window === 'undefined') return false;
    
    // Check for Windows high contrast mode
    const windowsHighContrast = window.matchMedia('(prefers-contrast: high)');
    
    // Check for forced colors (Windows high contrast)
    const forcedColors = window.matchMedia('(forced-colors: active)');
    
    // Check for reduced motion (often correlates with accessibility needs)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    return windowsHighContrast.matches || forcedColors.matches;
  }, []);

  // Update high contrast mode
  const updateHighContrastMode = useCallback((enabled: boolean) => {
    const htmlElement = document.documentElement;
    
    if (enabled) {
      htmlElement.classList.add(HIGH_CONTRAST_CLASS);
      // Also add forced-colors class for additional styling
      htmlElement.classList.add('forced-colors');
    } else {
      htmlElement.classList.remove(HIGH_CONTRAST_CLASS);
      htmlElement.classList.remove('forced-colors');
    }
    
    setState(prev => ({ ...prev, isEnabled: enabled }));
  }, []);

  // Initialize and listen for system changes
  useEffect(() => {
    const systemPreference = detectSystemPreference();
    
    setState(prev => ({
      ...prev,
      systemPreference,
      isEnabled: prev.mode === 'forced-on' || (prev.mode === 'auto' && systemPreference),
    }));

    // Listen for system preference changes
    const mediaQueries = [
      window.matchMedia('(prefers-contrast: high)'),
      window.matchMedia('(forced-colors: active)'),
    ];

    const handleChange = () => {
      const newSystemPreference = detectSystemPreference();
      setState(prev => {
        const newState = {
          ...prev,
          systemPreference: newSystemPreference,
          isEnabled: prev.mode === 'forced-on' || (prev.mode === 'auto' && newSystemPreference),
        };
        return newState;
      });
    };

    mediaQueries.forEach(mq => mq.addEventListener('change', handleChange));

    return () => {
      mediaQueries.forEach(mq => mq.removeEventListener('change', handleChange));
    };
  }, [detectSystemPreference]);

  // Apply high contrast mode when enabled state changes
  useEffect(() => {
    updateHighContrastMode(state.isEnabled);
  }, [state.isEnabled, updateHighContrastMode]);

  // Toggle high contrast mode
  const toggle = useCallback(() => {
    const newMode = state.isEnabled ? 'forced-off' : 'forced-on';
    setState(prev => ({
      ...prev,
      mode: newMode,
      isEnabled: newMode === 'forced-on',
    }));
    
    storage.set(HIGH_CONTRAST_STORAGE_KEY, { mode: newMode });
  }, [state.isEnabled]);

  // Set specific mode
  const setMode = useCallback((mode: HighContrastState['mode']) => {
    setState(prev => ({
      ...prev,
      mode,
      isEnabled: mode === 'forced-on' || (mode === 'auto' && prev.systemPreference),
    }));
    
    storage.set(HIGH_CONTRAST_STORAGE_KEY, { mode });
  }, []);

  // Reset to auto mode
  const resetToAuto = useCallback(() => {
    setMode('auto');
  }, [setMode]);

  return {
    isEnabled: state.isEnabled,
    mode: state.mode,
    systemPreference: state.systemPreference,
    toggle,
    setMode,
    resetToAuto,
  };
};

// High contrast CSS variables and utilities
export const highContrastStyles = `
  .high-contrast {
    /* Override all colors with high contrast versions */
    --color-primary: #0000ff;
    --color-primary-hover: #000080;
    --color-success: #008000;
    --color-warning: #ffff00;
    --color-error: #ff0000;
    --color-info: #0000ff;
    
    --color-background: #ffffff;
    --color-surface: #ffffff;
    --color-text: #000000;
    --color-text-secondary: #000000;
    
    --border-color: #000000;
    --shadow-color: transparent;
    
    /* Ensure all interactive elements have strong borders */
    button, input, select, textarea, [role="button"] {
      border: 2px solid #000000 !important;
      background-color: #ffffff !important;
      color: #000000 !important;
    }
    
    button:hover, [role="button"]:hover {
      background-color: #000000 !important;
      color: #ffffff !important;
    }
    
    button:focus, input:focus, select:focus, textarea:focus, [role="button"]:focus {
      outline: 3px solid #0000ff !important;
      outline-offset: 2px !important;
    }
    
    /* Links */
    a, [role="link"] {
      color: #0000ff !important;
      text-decoration: underline !important;
    }
    
    a:visited, [role="link"]:visited {
      color: #800080 !important;
    }
    
    a:hover, [role="link"]:hover {
      color: #ff0000 !important;
    }
    
    /* Remove all background images and gradients */
    * {
      background-image: none !important;
      box-shadow: none !important;
      text-shadow: none !important;
    }
    
    /* Ensure proper contrast for status indicators */
    .bg-success-50, .bg-success-100, .bg-success-500 {
      background-color: #008000 !important;
      color: #ffffff !important;
    }
    
    .bg-error-50, .bg-error-100, .bg-error-500 {
      background-color: #ff0000 !important;
      color: #ffffff !important;
    }
    
    .bg-warning-50, .bg-warning-100, .bg-warning-500 {
      background-color: #ffff00 !important;
      color: #000000 !important;
    }
    
    .bg-primary-50, .bg-primary-100, .bg-primary-500 {
      background-color: #0000ff !important;
      color: #ffffff !important;
    }
  }
  
  .high-contrast.dark {
    --color-background: #000000;
    --color-surface: #000000;
    --color-text: #ffffff;
    --color-text-secondary: #ffffff;
    
    --border-color: #ffffff;
    
    button, input, select, textarea, [role="button"] {
      border: 2px solid #ffffff !important;
      background-color: #000000 !important;
      color: #ffffff !important;
    }
    
    button:hover, [role="button"]:hover {
      background-color: #ffffff !important;
      color: #000000 !important;
    }
    
    a, [role="link"] {
      color: #00ffff !important;
    }
    
    a:visited, [role="link"]:visited {
      color: #ff00ff !important;
    }
    
    a:hover, [role="link"]:hover {
      color: #ffff00 !important;
    }
  }
`;

// Inject high contrast styles
export const injectHighContrastStyles = () => {
  if (typeof document === 'undefined') return;
  
  const existingStyle = document.getElementById('high-contrast-styles');
  if (existingStyle) return;
  
  const style = document.createElement('style');
  style.id = 'high-contrast-styles';
  style.textContent = highContrastStyles;
  document.head.appendChild(style);
};

// High contrast settings component hook
export const useHighContrastSettings = () => {
  const { isEnabled, mode, systemPreference, toggle, setMode, resetToAuto } = useHighContrast();
  
  const settings = [
    {
      id: 'auto',
      label: 'Follow system settings',
      description: 'Automatically enable high contrast when system setting is active',
      active: mode === 'auto',
      onClick: () => setMode('auto'),
    },
    {
      id: 'forced-on',
      label: 'Always on',
      description: 'Keep high contrast mode always enabled',
      active: mode === 'forced-on',
      onClick: () => setMode('forced-on'),
    },
    {
      id: 'forced-off',
      label: 'Always off',
      description: 'Keep high contrast mode always disabled',
      active: mode === 'forced-off',
      onClick: () => setMode('forced-off'),
    },
  ];
  
  return {
    isEnabled,
    mode,
    systemPreference,
    settings,
    toggle,
    resetToAuto,
  };
};