import { useState, useEffect, useCallback, useRef } from 'react';
import { storage } from '@/lib/storage';
import { announceToScreenReader } from '@/lib/a11y';
import type { KybDraft } from '@/features/kyb/schemas/kyb';

const DRAFT_STORAGE_KEY = 'kyb_draft';
const AUTOSAVE_DELAY = 2000; // 2 seconds

const deepEqual = (a: any, b: any): boolean => {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  if (typeof a !== 'object' || typeof b !== 'object') return a === b;
  
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  
  if (keysA.length !== keysB.length) return false;
  
  for (const key of keysA) {
    if (!keysB.includes(key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }
  
  return true;
};

export const useKybDraft = () => {
  const [draft, setDraft] = useState<KybDraft>(() => {
    const savedDraft = storage.get(DRAFT_STORAGE_KEY, {
      company: {
        name: '',
        taxId: '',
        country: '',
        address: '',
      },
      representatives: [],
      documents: [],
      status: 'draft' as const,
    });
    
    // Migrate existing representatives to ensure they have all required fields
    if (savedDraft.representatives && savedDraft.representatives.length > 0) {
      savedDraft.representatives = savedDraft.representatives.map((rep: any) => ({
        ...rep,
        country: rep.country || 'ES', // Default to Spain if missing
        ownershipPct: typeof rep.ownershipPct === 'number' ? rep.ownershipPct : undefined,
      }));
    }
    
    return savedDraft;
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const lastSavedDraftRef = useRef<KybDraft>(draft);

  // Autosave with debounce - only when there are real changes
  useEffect(() => {
    if (!hasUnsavedChanges || deepEqual(draft, lastSavedDraftRef.current)) {
      if (hasUnsavedChanges && deepEqual(draft, lastSavedDraftRef.current)) {
        setHasUnsavedChanges(false);
      }
      return;
    }

    setIsAutoSaving(true);
    const timeoutId = setTimeout(() => {
      storage.set(DRAFT_STORAGE_KEY, draft);
      lastSavedDraftRef.current = { ...draft };
      setHasUnsavedChanges(false);
      setIsAutoSaving(false);
      setLastSavedAt(new Date());
      announceToScreenReader('Draft saved automatically');
    }, AUTOSAVE_DELAY);

    return () => clearTimeout(timeoutId);
  }, [draft, hasUnsavedChanges]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const updateDraft = useCallback((updates: Partial<KybDraft>) => {
    setDraft(prev => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
  }, []);

  const updateCompany = useCallback((company: KybDraft['company']) => {
    updateDraft({ company });
  }, [updateDraft]);

  const updateRepresentatives = useCallback((representatives: KybDraft['representatives']) => {
    updateDraft({ representatives });
  }, [updateDraft]);

  const updateDocuments = useCallback((documents: KybDraft['documents']) => {
    updateDraft({ documents });
  }, [updateDraft]);

  const saveDraft = useCallback(async () => {
    try {
      setIsAutoSaving(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      storage.set(DRAFT_STORAGE_KEY, draft);
      lastSavedDraftRef.current = { ...draft };
      setHasUnsavedChanges(false);
      setLastSavedAt(new Date());
      announceToScreenReader('Draft saved successfully');
    } catch (error) {
      announceToScreenReader('Failed to save draft. Please try again.');
      throw error;
    } finally {
      setIsAutoSaving(false);
    }
  }, [draft]);

  const saveAndContinueLater = useCallback(async () => {
    try {
      await saveDraft();
      // Store session data for continuation
      storage.set('kyb_session_paused_at', new Date().toISOString());
      storage.set('kyb_return_url', window.location.pathname);
      announceToScreenReader('Progress saved. You can continue later from where you left off.');
      return true;
    } catch (error) {
      announceToScreenReader('Failed to save progress. Please try again.');
      return false;
    }
  }, [saveDraft]);

  const discardDraft = useCallback(() => {
    storage.remove(DRAFT_STORAGE_KEY);
    setDraft({
      company: {
        name: '',
        taxId: '',
        country: '',
        address: '',
      },
      representatives: [],
      documents: [],
      status: 'draft',
    });
    setHasUnsavedChanges(false);
    setLastSavedAt(null);
    announceToScreenReader('Draft discarded');
  }, []);

  const loadDraft = useCallback(() => {
    const savedDraft = storage.get(DRAFT_STORAGE_KEY);
    if (savedDraft) {
      setDraft(savedDraft);
      lastSavedDraftRef.current = savedDraft;
      setHasUnsavedChanges(false);
    }
  }, []);

  const checkForPreviousSession = useCallback(() => {
    const pausedAt = storage.get('kyb_session_paused_at');
    const returnUrl = storage.get('kyb_return_url');
    if (pausedAt && returnUrl) {
      const pausedDate = new Date(pausedAt);
      return {
        pausedAt: pausedDate,
        returnUrl,
        canResume: true
      };
    }
    return { canResume: false };
  }, []);

  const clearPreviousSession = useCallback(() => {
    storage.remove('kyb_session_paused_at');
    storage.remove('kyb_return_url');
  }, []);

  return {
    draft,
    updateDraft,
    updateCompany,
    updateRepresentatives,
    updateDocuments,
    saveDraft,
    saveAndContinueLater,
    discardDraft,
    loadDraft,
    checkForPreviousSession,
    clearPreviousSession,
    hasUnsavedChanges,
    isAutoSaving,
    lastSavedAt,
  };
};