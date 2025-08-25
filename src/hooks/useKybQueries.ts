import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { queryKeys, invalidateQueries } from '@/lib/queryClient';
import { kybApi } from '@/features/kyb/services/kybMock';
import type { KybDraft, DocItem } from '@/features/kyb/schemas/kyb';
import { storage } from '@/lib/storage';
import { useNotifications } from '@/hooks/useNotifications';

// KYB Draft Queries
export const useKybDraft = (draftId?: string) => {
  return useQuery({
    queryKey: draftId ? queryKeys.kyb.draft(draftId) : queryKeys.kyb.drafts(),
    queryFn: async () => {
      if (draftId) {
        // Fetch specific draft from API
        return await kybApi.getDraft(draftId);
      } else {
        // Return local draft from storage
        return storage.get('kyb_draft', null);
      }
    },
    enabled: true,
    staleTime: 1000 * 60 * 2, // 2 minutes for draft data
  });
};

export const useSaveDraft = () => {
  const queryClient = useQueryClient();
  const { notifyAutoSave } = useNotifications();

  return useMutation({
    mutationFn: async (draft: KybDraft) => {
      // Save to local storage immediately for offline support
      storage.set('kyb_draft', draft);
      
      // Then save to API
      return await kybApi.saveDraft(draft);
    },
    onSuccess: (data, variables) => {
      // Update the cache with fresh data
      queryClient.setQueryData(queryKeys.kyb.drafts(), variables);
      
      // Invalidate related queries
      invalidateQueries.kyb.drafts();
      
      // Show notification
      notifyAutoSave();
    },
    onError: (error) => {
      console.error('Failed to save draft:', error);
      // Draft is still saved locally, so user won't lose data
    },
  });
};

export const useSubmitKyb = () => {
  const queryClient = useQueryClient();
  const { notifyApplicationComplete } = useNotifications();

  return useMutation({
    mutationFn: async (draft: KybDraft) => {
      return await kybApi.submitApplication(draft);
    },
    onSuccess: (data) => {
      // Clear local draft after successful submission
      storage.remove('kyb_draft');
      storage.remove('kyb_session_paused_at');
      storage.remove('kyb_return_url');
      
      // Update cache
      queryClient.setQueryData(queryKeys.kyb.status(data.applicationId), data);
      
      // Invalidate drafts
      invalidateQueries.kyb.drafts();
      
      // Show success notification
      notifyApplicationComplete();
    },
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });
};

// File Upload Queries
export const useFileUpload = () => {
  const queryClient = useQueryClient();
  const { notifyDocumentProcessed } = useNotifications();

  return useMutation({
    mutationFn: async (file: File) => {
      return await kybApi.uploadFile(file);
    },
    onSuccess: (data, file) => {
      // Update file cache
      queryClient.setQueryData(queryKeys.files.metadata(data.fileId), {
        ...data,
        name: file.name,
        size: file.size,
        type: file.type,
      });
      
      // Invalidate documents list
      invalidateQueries.kyb.documents();
      
      // Show success notification
      notifyDocumentProcessed(file.name, true);
    },
    onError: (error, file) => {
      notifyDocumentProcessed(file.name, false);
    },
    retry: 2,
  });
};

export const useDocumentHash = (file: File, options?: UseQueryOptions<string>) => {
  return useQuery({
    queryKey: queryKeys.files.upload(file.name + file.size + file.lastModified),
    queryFn: async () => {
      return await kybApi.calculateFileHash(file);
    },
    enabled: !!file,
    staleTime: Infinity, // File hashes never change
    ...options,
  });
};

// KYB Status Queries
export const useKybStatus = (applicationId?: string) => {
  return useQuery({
    queryKey: applicationId ? queryKeys.kyb.status(applicationId) : [],
    queryFn: async () => {
      if (!applicationId) throw new Error('Application ID required');
      return await kybApi.getApplicationStatus(applicationId);
    },
    enabled: !!applicationId,
    refetchInterval: (data) => {
      // Poll more frequently for pending applications
      if (data?.status === 'pending' || data?.status === 'processing') {
        return 1000 * 30; // 30 seconds
      }
      if (data?.status === 'reviewing') {
        return 1000 * 60 * 5; // 5 minutes
      }
      return false; // Don't refetch for completed applications
    },
  });
};

// Optimistic Updates Hook
export const useOptimisticDraftUpdate = () => {
  const queryClient = useQueryClient();

  const updateDraftOptimistically = (updates: Partial<KybDraft>) => {
    queryClient.setQueryData(queryKeys.kyb.drafts(), (old: KybDraft | undefined) => {
      if (!old) return old;
      return { ...old, ...updates };
    });
  };

  const addDocumentOptimistically = (document: DocItem) => {
    queryClient.setQueryData(queryKeys.kyb.drafts(), (old: KybDraft | undefined) => {
      if (!old) return old;
      return {
        ...old,
        documents: [...(old.documents || []), document],
      };
    });
  };

  const removeDocumentOptimistically = (index: number) => {
    queryClient.setQueryData(queryKeys.kyb.drafts(), (old: KybDraft | undefined) => {
      if (!old || !old.documents) return old;
      return {
        ...old,
        documents: old.documents.filter((_, i) => i !== index),
      };
    });
  };

  return {
    updateDraftOptimistically,
    addDocumentOptimistically,
    removeDocumentOptimistically,
  };
};

// Background sync hook for offline support
export const useBackgroundSync = () => {
  const queryClient = useQueryClient();
  const saveDraft = useSaveDraft();

  const syncPendingChanges = async () => {
    const localDraft = storage.get('kyb_draft');
    const lastSyncTime = storage.get('last_sync_time', 0);
    const now = Date.now();

    // Sync if there's a local draft and it's been more than 5 minutes since last sync
    if (localDraft && (now - lastSyncTime) > 5 * 60 * 1000) {
      try {
        await saveDraft.mutateAsync(localDraft);
        storage.set('last_sync_time', now);
      } catch (error) {
        console.error('Background sync failed:', error);
      }
    }
  };

  return { syncPendingChanges };
};

// Custom hook for prefetching related data
export const usePrefetchKybData = () => {
  const queryClient = useQueryClient();

  const prefetchDocumentTypes = async () => {
    await queryClient.prefetchQuery({
      queryKey: ['documentTypes'],
      queryFn: () => kybApi.getDocumentTypes(),
      staleTime: 1000 * 60 * 60, // 1 hour
    });
  };

  const prefetchCountries = async () => {
    await queryClient.prefetchQuery({
      queryKey: ['countries'],
      queryFn: () => kybApi.getCountries(),
      staleTime: 1000 * 60 * 60 * 24, // 24 hours
    });
  };

  return {
    prefetchDocumentTypes,
    prefetchCountries,
  };
};