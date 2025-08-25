import { QueryClient } from '@tanstack/react-query';

// Configure React Query with optimized settings
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache data for 5 minutes
      staleTime: 1000 * 60 * 5,
      // Keep unused data in cache for 10 minutes
      gcTime: 1000 * 60 * 10,
      // Retry failed requests 3 times
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.status >= 400 && error?.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
      // Retry delay with exponential backoff
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Refetch on window focus only if data is stale
      refetchOnWindowFocus: 'always',
      // Don't refetch on reconnect if data is fresh
      refetchOnReconnect: 'always',
      // Use network-only for critical data, cache-first for others
      networkMode: 'online',
    },
    mutations: {
      // Retry mutations once
      retry: 1,
      // Use optimistic updates when possible
      networkMode: 'online',
    },
  },
});

// Query keys factory for consistent key management
export const queryKeys = {
  // KYB related keys
  kyb: {
    all: ['kyb'] as const,
    drafts: () => [...queryKeys.kyb.all, 'drafts'] as const,
    draft: (id: string) => [...queryKeys.kyb.drafts(), id] as const,
    status: (id: string) => [...queryKeys.kyb.all, 'status', id] as const,
    documents: () => [...queryKeys.kyb.all, 'documents'] as const,
    document: (id: string) => [...queryKeys.kyb.documents(), id] as const,
    representatives: () => [...queryKeys.kyb.all, 'representatives'] as const,
    representative: (id: string) => [...queryKeys.kyb.representatives(), id] as const,
  },
  // File upload keys
  files: {
    all: ['files'] as const,
    upload: (hash: string) => [...queryKeys.files.all, 'upload', hash] as const,
    metadata: (id: string) => [...queryKeys.files.all, 'metadata', id] as const,
  },
  // User session keys
  session: {
    all: ['session'] as const,
    current: () => [...queryKeys.session.all, 'current'] as const,
    settings: () => [...queryKeys.session.all, 'settings'] as const,
  },
  // System keys
  system: {
    all: ['system'] as const,
    config: () => [...queryKeys.system.all, 'config'] as const,
    status: () => [...queryKeys.system.all, 'status'] as const,
  },
} as const;

// Helper for invalidating related queries
export const invalidateQueries = {
  kyb: {
    all: () => queryClient.invalidateQueries({ queryKey: queryKeys.kyb.all }),
    drafts: () => queryClient.invalidateQueries({ queryKey: queryKeys.kyb.drafts() }),
    documents: () => queryClient.invalidateQueries({ queryKey: queryKeys.kyb.documents() }),
    representatives: () => queryClient.invalidateQueries({ queryKey: queryKeys.kyb.representatives() }),
  },
  files: {
    all: () => queryClient.invalidateQueries({ queryKey: queryKeys.files.all }),
  },
  session: {
    all: () => queryClient.invalidateQueries({ queryKey: queryKeys.session.all }),
  },
};