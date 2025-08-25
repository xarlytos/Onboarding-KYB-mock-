import { http, HttpResponse, delay } from 'msw';
import { mockData } from './data';
import type { KybStatus } from '@/features/kyb/schemas/kyb';

// Simulamos un store temporal para el estado
const mockState = {
  user: null as any,
  kybDraft: mockData.emptyDraft,
  kybStatus: 'draft' as KybStatus,
  uploadProgress: new Map<string, number>(),
  statusCheckCount: 0,
};

export const handlers = [
  // Auth endpoints
  http.post('/api/auth/login', async ({ request }) => {
    await delay(300);
    const body = await request.json() as { email: string; otp?: string };
    
    if (!body.email) {
      return HttpResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // If OTP is provided, validate it's 6 digits
    if (body.otp && (body.otp.length !== 6 || !/^\d{6}$/.test(body.otp))) {
      return HttpResponse.json(
        { error: 'Verification code must be 6 digits' },
        { status: 400 }
      );
    }
    mockState.user = { email: body.email, id: 'user-1' };
    return HttpResponse.json({ 
      ok: true, 
      user: mockState.user 
    });
  }),

  http.post('/api/auth/logout', async () => {
    await delay(200);
    mockState.user = null;
    return HttpResponse.json({ ok: true });
  }),

  // KYB Draft endpoints
  http.get('/api/kyb/draft', async () => {
    await delay(200);
    return HttpResponse.json(mockState.kybDraft);
  }),

  http.post('/api/kyb/draft', async ({ request }) => {
    await delay(Math.random() * 300 + 200);
    const draft = await request.json();
    mockState.kybDraft = { ...mockState.kybDraft, ...draft };
    return HttpResponse.json({ 
      ok: true, 
      draft: mockState.kybDraft,
      savedAt: new Date().toISOString()
    });
  }),

  // File upload endpoint
  http.post('/api/kyb/upload', async ({ request }) => {
    await delay(Math.random() * 500 + 300);
    
    // Simulamos fallo 10% de las veces
    if (Math.random() < 0.1) {
      return HttpResponse.json(
        { error: 'Upload failed. Please try again.' },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return HttpResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const fileId = `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    return HttpResponse.json({
      ok: true,
      fileId,
      fileName: file.name,
      fileSize: file.size,
      uploadedAt: new Date().toISOString()
    });
  }),

  // KYB submission
  http.post('/api/kyb/submit', async ({ request }) => {
    await delay(500);
    const submission = await request.json();
    
    mockState.kybStatus = 'pending';
    mockState.statusCheckCount = 0;
    
    return HttpResponse.json({
      ok: true,
      submissionId: `sub-${Date.now()}`,
      status: 'pending',
      submittedAt: new Date().toISOString()
    });
  }),

  // KYB status polling
  http.get('/api/kyb/status', async () => {
    await delay(300);
    mockState.statusCheckCount++;

    // Simulamos progresión de estados
    if (mockState.kybStatus === 'pending') {
      if (mockState.statusCheckCount >= 3) {
        // Después de 3 polls, cambiamos a un estado final aleatorio
        const finalStates: KybStatus[] = ['approved', 'needs_more_info', 'rejected'];
        const weights = [0.7, 0.2, 0.1]; // 70% approved, 20% needs_more_info, 10% rejected
        const random = Math.random();
        
        if (random < weights[0]) {
          mockState.kybStatus = 'approved';
        } else if (random < weights[0] + weights[1]) {
          mockState.kybStatus = 'needs_more_info';
        } else {
          mockState.kybStatus = 'rejected';
        }
      }
    }

    const statusData = {
      status: mockState.kybStatus,
      submittedAt: new Date(Date.now() - mockState.statusCheckCount * 5000).toISOString(),
      updatedAt: new Date().toISOString(),
      estimatedCompletion: mockState.kybStatus === 'pending' 
        ? new Date(Date.now() + (5 - mockState.statusCheckCount) * 60000).toISOString()
        : null,
      events: [
        {
          type: 'submitted',
          timestamp: new Date(Date.now() - mockState.statusCheckCount * 5000).toISOString(),
          description: 'KYB submission received'
        },
        ...(mockState.statusCheckCount > 1 ? [{
          type: 'processing',
          timestamp: new Date(Date.now() - (mockState.statusCheckCount - 1) * 5000).toISOString(),
          description: 'Documents under review'
        }] : []),
        ...(mockState.kybStatus !== 'pending' ? [{
          type: mockState.kybStatus,
          timestamp: new Date().toISOString(),
          description: mockState.kybStatus === 'approved' 
            ? 'KYB verification completed successfully'
            : mockState.kybStatus === 'needs_more_info'
            ? 'Additional information required'
            : 'KYB verification was not successful'
        }] : [])
      ]
    };

    return HttpResponse.json(statusData);
  }),

  // Health check
  http.get('/api/health', async () => {
    await delay(100);
    return HttpResponse.json({ status: 'ok', timestamp: new Date().toISOString() });
  }),
];