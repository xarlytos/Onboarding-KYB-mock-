import { useEffect, useCallback, useRef, useState } from 'react';
import { announceToScreenReader } from '@/lib/a11y';

interface KeyboardNavigationOptions {
  enabled?: boolean;
  trapFocus?: boolean;
  enableArrowKeys?: boolean;
  enableTabNavigation?: boolean;
  enableEscapeKey?: boolean;
  onEscape?: () => void;
  roving?: boolean; // Enable roving tabindex pattern
  orientation?: 'horizontal' | 'vertical' | 'both';
}

interface FocusableElement extends HTMLElement {
  tabIndex: number;
}

export const useKeyboardNavigation = (options: KeyboardNavigationOptions = {}) => {
  const {
    enabled = true,
    trapFocus = false,
    enableArrowKeys = false,
    enableTabNavigation = true,
    enableEscapeKey = false,
    onEscape,
    roving = false,
    orientation = 'both',
  } = options;

  const containerRef = useRef<HTMLElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [focusableElements, setFocusableElements] = useState<FocusableElement[]>([]);

  // Selector for focusable elements
  const focusableSelector = [
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'a[href]',
    '[tabindex]:not([tabindex="-1"])',
    'details',
    'summary',
    '[contenteditable="true"]',
    '[role="button"]:not([aria-disabled="true"])',
    '[role="tab"]:not([aria-disabled="true"])',
    '[role="menuitem"]:not([aria-disabled="true"])',
    '[role="option"]:not([aria-disabled="true"])',
  ].join(', ');

  // Update focusable elements
  const updateFocusableElements = useCallback(() => {
    if (!containerRef.current || !enabled) return;

    const elements = Array.from(
      containerRef.current.querySelectorAll<FocusableElement>(focusableSelector)
    ).filter(el => {
      // Filter out elements that are not visible or accessible
      const style = window.getComputedStyle(el);
      return (
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        !el.hasAttribute('inert') &&
        el.offsetParent !== null
      );
    });

    setFocusableElements(elements);

    // Set up roving tabindex if enabled
    if (roving) {
      elements.forEach((el, index) => {
        el.tabIndex = index === currentIndex ? 0 : -1;
      });
    }

    return elements;
  }, [enabled, roving, currentIndex, focusableSelector]);

  // Move focus to specific index
  const moveFocus = useCallback((index: number, announce = true) => {
    const elements = focusableElements;
    if (!elements.length) return;

    const normalizedIndex = Math.max(0, Math.min(index, elements.length - 1));
    const element = elements[normalizedIndex];

    if (element) {
      element.focus();
      setCurrentIndex(normalizedIndex);

      if (roving) {
        // Update tabindex for roving pattern
        elements.forEach((el, idx) => {
          el.tabIndex = idx === normalizedIndex ? 0 : -1;
        });
      }

      if (announce) {
        // Announce to screen readers
        const elementText = element.textContent || element.ariaLabel || element.title || '';
        const position = `${normalizedIndex + 1} of ${elements.length}`;
        announceToScreenReader(`${elementText} ${position}`);
      }
    }
  }, [focusableElements, roving]);

  // Focus first element
  const focusFirst = useCallback(() => {
    moveFocus(0);
  }, [moveFocus]);

  // Focus last element
  const focusLast = useCallback(() => {
    moveFocus(focusableElements.length - 1);
  }, [moveFocus, focusableElements.length]);

  // Focus next element
  const focusNext = useCallback(() => {
    moveFocus(currentIndex + 1);
  }, [moveFocus, currentIndex]);

  // Focus previous element
  const focusPrevious = useCallback(() => {
    moveFocus(currentIndex - 1);
  }, [moveFocus, currentIndex]);

  // Handle keyboard events
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled || !containerRef.current?.contains(event.target as Node)) {
      return;
    }

    // Handle escape key
    if (enableEscapeKey && event.key === 'Escape') {
      event.preventDefault();
      onEscape?.();
      return;
    }

    // Handle arrow key navigation
    if (enableArrowKeys) {
      switch (event.key) {
        case 'ArrowDown':
          if (orientation === 'vertical' || orientation === 'both') {
            event.preventDefault();
            focusNext();
          }
          break;
        case 'ArrowUp':
          if (orientation === 'vertical' || orientation === 'both') {
            event.preventDefault();
            focusPrevious();
          }
          break;
        case 'ArrowRight':
          if (orientation === 'horizontal' || orientation === 'both') {
            event.preventDefault();
            focusNext();
          }
          break;
        case 'ArrowLeft':
          if (orientation === 'horizontal' || orientation === 'both') {
            event.preventDefault();
            focusPrevious();
          }
          break;
        case 'Home':
          event.preventDefault();
          focusFirst();
          break;
        case 'End':
          event.preventDefault();
          focusLast();
          break;
      }
    }

    // Handle tab navigation for focus trapping
    if (trapFocus && enableTabNavigation && event.key === 'Tab') {
      const elements = focusableElements;
      if (!elements.length) return;

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey) {
        // Shift + Tab: move focus backwards
        if (activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab: move focus forwards
        if (activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }
  }, [
    enabled,
    enableEscapeKey,
    enableArrowKeys,
    enableTabNavigation,
    trapFocus,
    orientation,
    onEscape,
    focusNext,
    focusPrevious,
    focusFirst,
    focusLast,
    focusableElements,
  ]);

  // Handle focus events to track current index
  const handleFocus = useCallback((event: FocusEvent) => {
    if (!enabled || !containerRef.current?.contains(event.target as Node)) {
      return;
    }

    const target = event.target as FocusableElement;
    const index = focusableElements.indexOf(target);
    if (index !== -1) {
      setCurrentIndex(index);
    }
  }, [enabled, focusableElements]);

  // Set up event listeners
  useEffect(() => {
    if (!enabled) return;

    updateFocusableElements();

    // Use capture phase for better event handling
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('focus', handleFocus, true);

    // Update focusable elements when DOM changes
    const observer = new MutationObserver(() => {
      updateFocusableElements();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['disabled', 'tabindex', 'aria-hidden', 'hidden'],
      });
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('focus', handleFocus, true);
      observer.disconnect();
    };
  }, [enabled, handleKeyDown, handleFocus, updateFocusableElements]);

  // Update when options change
  useEffect(() => {
    updateFocusableElements();
  }, [updateFocusableElements]);

  return {
    containerRef,
    focusableElements,
    currentIndex,
    focusFirst,
    focusLast,
    focusNext,
    focusPrevious,
    moveFocus,
    updateFocusableElements,
  };
};

// Hook for managing focus within modals
export const useFocusManagement = (isOpen: boolean) => {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const modalRef = useRef<HTMLElement>(null);

  const { focusFirst, containerRef } = useKeyboardNavigation({
    enabled: isOpen,
    trapFocus: true,
    enableEscapeKey: false, // Modal should handle escape separately
    enableTabNavigation: true,
  });

  useEffect(() => {
    if (isOpen) {
      // Store the currently focused element
      previousFocusRef.current = document.activeElement as HTMLElement;
      
      // Focus the first focusable element in the modal
      setTimeout(() => {
        focusFirst();
      }, 100);
    } else {
      // Restore focus to the previously focused element
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }
  }, [isOpen, focusFirst]);

  return {
    modalRef: containerRef,
    focusFirst,
  };
};

// Hook for implementing skip links
export const useSkipLinks = () => {
  const skipLinksRef = useRef<HTMLElement>(null);
  
  const skipToContent = useCallback((targetId: string) => {
    const target = document.getElementById(targetId);
    if (target) {
      target.focus();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      announceToScreenReader(`Skipped to ${target.textContent || targetId}`);
    }
  }, []);

  const skipToNavigation = useCallback(() => {
    skipToContent('main-navigation');
  }, [skipToContent]);

  const skipToMain = useCallback(() => {
    skipToContent('main-content');
  }, [skipToContent]);

  return {
    skipLinksRef,
    skipToContent,
    skipToNavigation,
    skipToMain,
  };
};

// Hook for keyboard shortcuts
interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
  action: (event: KeyboardEvent) => void;
  description: string;
  enabled?: boolean;
}

export const useKeyboardShortcuts = (shortcuts: KeyboardShortcut[]) => {
  const [isEnabled, setIsEnabled] = useState(true);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!isEnabled) return;

    // Don't trigger shortcuts when user is typing in form fields
    const target = event.target as HTMLElement;
    const isFormField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
                       target.contentEditable === 'true';
    
    if (isFormField) return;

    for (const shortcut of shortcuts) {
      if (
        shortcut.enabled !== false &&
        event.key.toLowerCase() === shortcut.key.toLowerCase() &&
        !!event.ctrlKey === !!shortcut.ctrlKey &&
        !!event.altKey === !!shortcut.altKey &&
        !!event.shiftKey === !!shortcut.shiftKey &&
        !!event.metaKey === !!shortcut.metaKey
      ) {
        event.preventDefault();
        shortcut.action(event);
        
        // Announce shortcut activation
        announceToScreenReader(`Shortcut activated: ${shortcut.description}`);
        break;
      }
    }
  }, [isEnabled, shortcuts]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const enableShortcuts = useCallback(() => setIsEnabled(true), []);
  const disableShortcuts = useCallback(() => setIsEnabled(false), []);

  return {
    isEnabled,
    enableShortcuts,
    disableShortcuts,
  };
};

// Utility for creating accessible buttons with keyboard support
export const useAccessibleButton = (onClick?: () => void) => {
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    // Activate button on Enter or Space
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick?.();
    }
  }, [onClick]);

  return {
    role: 'button',
    tabIndex: 0,
    onKeyDown: handleKeyDown,
    onClick,
  };
};