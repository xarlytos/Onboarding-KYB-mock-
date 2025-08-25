import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { KybDraft } from '@/features/kyb/schemas/kyb';

// UI State Interface
interface UIState {
  // Global loading states
  isLoading: boolean;
  loadingMessage: string;
  
  // Navigation state
  currentStep: number;
  completedSteps: Set<number>;
  
  // Modal states
  modals: {
    onboarding: boolean;
    resumeSession: boolean;
    confirmDialog: boolean;
  };
  
  // Sidebar and layout
  sidebarOpen: boolean;
  
  // Theme and preferences
  theme: 'light' | 'dark' | 'system';
  language: string;
  
  // Notification preferences
  notifications: {
    enabled: boolean;
    sound: boolean;
    desktop: boolean;
  };
  
  // Form state
  formDirty: boolean;
  lastAutoSave: number | null;
}

// Application State Interface
interface AppState extends UIState {
  // Actions for UI state
  setLoading: (loading: boolean, message?: string) => void;
  setCurrentStep: (step: number) => void;
  markStepCompleted: (step: number) => void;
  openModal: (modal: keyof UIState['modals']) => void;
  closeModal: (modal: keyof UIState['modals']) => void;
  toggleSidebar: () => void;
  setTheme: (theme: UIState['theme']) => void;
  setLanguage: (language: string) => void;
  updateNotificationSettings: (settings: Partial<UIState['notifications']>) => void;
  setFormDirty: (dirty: boolean) => void;
  updateLastAutoSave: () => void;
  
  // Reset functions
  resetUIState: () => void;
  resetFormState: () => void;
}

const initialUIState: UIState = {
  isLoading: false,
  loadingMessage: '',
  currentStep: 0,
  completedSteps: new Set<number>(),
  modals: {
    onboarding: false,
    resumeSession: false,
    confirmDialog: false,
  },
  sidebarOpen: false,
  theme: 'system',
  language: 'en',
  notifications: {
    enabled: false,
    sound: true,
    desktop: true,
  },
  formDirty: false,
  lastAutoSave: null,
};

// Main application store
export const useAppStore = create<AppState>()(
  devtools(
    persist(
      subscribeWithSelector(
        immer((set, get) => ({
          ...initialUIState,
          
          // UI Actions
          setLoading: (loading: boolean, message = '') =>
            set((state) => {
              state.isLoading = loading;
              state.loadingMessage = message;
            }),
            
          setCurrentStep: (step: number) =>
            set((state) => {
              state.currentStep = step;
            }),
            
          markStepCompleted: (step: number) =>
            set((state) => {
              state.completedSteps.add(step);
            }),
            
          openModal: (modal: keyof UIState['modals']) =>
            set((state) => {
              state.modals[modal] = true;
            }),
            
          closeModal: (modal: keyof UIState['modals']) =>
            set((state) => {
              state.modals[modal] = false;
            }),
            
          toggleSidebar: () =>
            set((state) => {
              state.sidebarOpen = !state.sidebarOpen;
            }),
            
          setTheme: (theme: UIState['theme']) =>
            set((state) => {
              state.theme = theme;
            }),
            
          setLanguage: (language: string) =>
            set((state) => {
              state.language = language;
            }),
            
          updateNotificationSettings: (settings: Partial<UIState['notifications']>) =>
            set((state) => {
              Object.assign(state.notifications, settings);
            }),
            
          setFormDirty: (dirty: boolean) =>
            set((state) => {
              state.formDirty = dirty;
            }),
            
          updateLastAutoSave: () =>
            set((state) => {
              state.lastAutoSave = Date.now();
            }),
            
          // Reset functions
          resetUIState: () =>
            set((state) => {
              Object.assign(state, initialUIState);
            }),
            
          resetFormState: () =>
            set((state) => {
              state.formDirty = false;
              state.currentStep = 0;
              state.completedSteps.clear();
            }),
        }))
      ),
      {
        name: 'app-store',
        partialize: (state) => ({
          theme: state.theme,
          language: state.language,
          notifications: state.notifications,
          completedSteps: Array.from(state.completedSteps), // Convert Set to Array for serialization
        }),
        onRehydrateStorage: () => (state) => {
          if (state && Array.isArray(state.completedSteps)) {
            // Convert Array back to Set on rehydration
            state.completedSteps = new Set(state.completedSteps);
          }
        },
      }
    ),
    {
      name: 'app-store',
    }
  )
);

// Performance monitoring store
interface PerformanceState {
  componentRenderCounts: Map<string, number>;
  slowRenders: Array<{ component: string; duration: number; timestamp: number }>;
  recordRender: (component: string, duration: number) => void;
  getComponentStats: (component: string) => { renders: number; avgDuration: number };
  clearStats: () => void;
}

export const usePerformanceStore = create<PerformanceState>()(
  devtools(
    (set, get) => ({
      componentRenderCounts: new Map(),
      slowRenders: [],
      
      recordRender: (component: string, duration: number) => {
        const state = get();
        const currentCount = state.componentRenderCounts.get(component) || 0;
        
        set((state) => ({
          componentRenderCounts: new Map(state.componentRenderCounts).set(component, currentCount + 1),
          slowRenders: duration > 16 // More than one frame at 60fps
            ? [...state.slowRenders.slice(-50), { component, duration, timestamp: Date.now() }]
            : state.slowRenders,
        }));
      },
      
      getComponentStats: (component: string) => {
        const state = get();
        const renders = state.componentRenderCounts.get(component) || 0;
        const componentSlowRenders = state.slowRenders.filter(r => r.component === component);
        const avgDuration = componentSlowRenders.length > 0
          ? componentSlowRenders.reduce((sum, r) => sum + r.duration, 0) / componentSlowRenders.length
          : 0;
        
        return { renders, avgDuration };
      },
      
      clearStats: () => set({ componentRenderCounts: new Map(), slowRenders: [] }),
    }),
    {
      name: 'performance-store',
    }
  )
);

// Selectors for optimized subscriptions
export const useCurrentStep = () => useAppStore((state) => state.currentStep);
export const useCompletedSteps = () => useAppStore((state) => state.completedSteps);
export const useTheme = () => useAppStore((state) => state.theme);
export const useLanguage = () => useAppStore((state) => state.language);
export const useNotificationSettings = () => useAppStore((state) => state.notifications);
export const useFormDirty = () => useAppStore((state) => state.formDirty);
export const useModals = () => useAppStore((state) => state.modals);
export const useLoading = () => useAppStore((state) => ({ 
  isLoading: state.isLoading, 
  loadingMessage: state.loadingMessage 
}));

// Action selectors
export const useAppActions = () => useAppStore((state) => ({
  setLoading: state.setLoading,
  setCurrentStep: state.setCurrentStep,
  markStepCompleted: state.markStepCompleted,
  openModal: state.openModal,
  closeModal: state.closeModal,
  toggleSidebar: state.toggleSidebar,
  setTheme: state.setTheme,
  setLanguage: state.setLanguage,
  updateNotificationSettings: state.updateNotificationSettings,
  setFormDirty: state.setFormDirty,
  updateLastAutoSave: state.updateLastAutoSave,
  resetUIState: state.resetUIState,
  resetFormState: state.resetFormState,
}));