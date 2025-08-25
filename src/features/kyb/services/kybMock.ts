import type { KybDraft, KybStatus } from '@/features/kyb/schemas/kyb';

const API_BASE = '/api';

// Simulated retry with exponential backoff
const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt === maxRetries - 1) break;
      
      const delay = baseDelay * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError!;
};

export const kybApi = {
  // Auth
  login: async (email: string, otp?: string) => {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    
    if (!response.ok) {
      let error;
      try {
        const text = await response.text();
        error = text ? JSON.parse(text) : { error: 'Login failed' };
      } catch (parseError) {
        error = { error: 'Login failed' };
      }
      throw new Error(error.error || 'Login failed');
    }
    
    try {
      const text = await response.text();
      return text ? JSON.parse(text) : { ok: true };
    } catch (parseError) {
      return { ok: true };
    }
  },

  logout: async () => {
    const response = await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
    });
    return response.json();
  },

  // Draft management
  getDraft: async (): Promise<KybDraft> => {
    const response = await fetch(`${API_BASE}/kyb/draft`);
    return response.json();
  },

  saveDraft: async (draft: Partial<KybDraft>) => {
    return retryWithBackoff(async () => {
      const response = await fetch(`${API_BASE}/kyb/draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save draft');
      }
      
      return response.json();
    });
  },

  // File upload with retry
  uploadFile: async (
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<{ fileId: string; fileName: string; fileSize: number }> => {
    return retryWithBackoff(async () => {
      const formData = new FormData();
      formData.append('file', file);

      // Simulate progress
      const progressInterval = setInterval(() => {
        const progress = Math.min(Math.random() * 100, 90);
        onProgress?.(progress);
      }, 200);

      try {
        const response = await fetch(`${API_BASE}/kyb/upload`, {
          method: 'POST',
          body: formData,
        });

        clearInterval(progressInterval);
        onProgress?.(100);

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Upload failed');
        }

        return response.json();
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      }
    }, 2, 1500);
  },

  // KYB submission
  submitKyb: async (draft: KybDraft) => {
    const response = await fetch(`${API_BASE}/kyb/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Submission failed');
    }

    return response.json();
  },

  // Status polling
  getStatus: async () => {
    const response = await fetch(`${API_BASE}/kyb/status`);
    
    if (!response.ok) {
      throw new Error('Failed to get status');
    }
    
    return response.json();
  },

  // Health check
  healthCheck: async () => {
    const response = await fetch(`${API_BASE}/health`);
    return response.json();
  },
};