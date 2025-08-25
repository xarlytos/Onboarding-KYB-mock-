import { useState, useEffect, useCallback } from 'react';
import { storage } from '@/lib/storage';
import { announceToScreenReader } from '@/lib/a11y';

interface NotificationState {
  permission: NotificationPermission;
  supported: boolean;
  enabled: boolean;
}

interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  requireInteraction?: boolean;
  silent?: boolean;
}

const NOTIFICATION_SETTINGS_KEY = 'notification_settings';

export const useNotifications = () => {
  const [state, setState] = useState<NotificationState>(() => ({
    permission: typeof Notification !== 'undefined' ? Notification.permission : 'denied',
    supported: typeof Notification !== 'undefined' && 'serviceWorker' in navigator,
    enabled: storage.get(NOTIFICATION_SETTINGS_KEY, { enabled: false }).enabled,
  }));

  useEffect(() => {
    if (!state.supported) return;

    const updatePermission = () => {
      setState(prev => ({
        ...prev,
        permission: Notification.permission,
      }));
    };

    // Check for permission changes
    const interval = setInterval(updatePermission, 1000);
    return () => clearInterval(interval);
  }, [state.supported]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!state.supported) {
      announceToScreenReader('Notifications are not supported in this browser');
      return false;
    }

    if (state.permission === 'granted') {
      setState(prev => ({ ...prev, enabled: true }));
      storage.set(NOTIFICATION_SETTINGS_KEY, { enabled: true });
      return true;
    }

    try {
      const permission = await Notification.requestPermission();
      setState(prev => ({ 
        ...prev, 
        permission,
        enabled: permission === 'granted'
      }));
      
      if (permission === 'granted') {
        storage.set(NOTIFICATION_SETTINGS_KEY, { enabled: true });
        announceToScreenReader('Notifications enabled successfully');
        return true;
      } else {
        storage.set(NOTIFICATION_SETTINGS_KEY, { enabled: false });
        announceToScreenReader('Notification permission denied');
        return false;
      }
    } catch (error) {
      announceToScreenReader('Failed to request notification permission');
      return false;
    }
  }, [state.supported, state.permission]);

  const sendNotification = useCallback(async (options: NotificationOptions): Promise<boolean> => {
    if (!state.supported || !state.enabled || state.permission !== 'granted') {
      return false;
    }

    try {
      // Try to use service worker for better reliability
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        if (registration.showNotification) {
          await registration.showNotification(options.title, {
            body: options.body,
            icon: options.icon || '/logo.svg',
            badge: '/logo.svg',
            tag: options.tag,
            requireInteraction: options.requireInteraction,
            silent: options.silent,
            data: {
              timestamp: Date.now(),
              url: window.location.href,
            },
          });
          return true;
        }
      }

      // Fallback to basic Notification API
      const notification = new Notification(options.title, {
        body: options.body,
        icon: options.icon || '/logo.svg',
        tag: options.tag,
        requireInteraction: options.requireInteraction,
        silent: options.silent,
      });

      // Auto-close after 5 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => notification.close(), 5000);
      }

      return true;
    } catch (error) {
      console.error('Failed to send notification:', error);
      return false;
    }
  }, [state.supported, state.enabled, state.permission]);

  const toggleNotifications = useCallback(async (enable: boolean): Promise<boolean> => {
    if (!state.supported) return false;

    if (enable && state.permission !== 'granted') {
      return await requestPermission();
    }

    setState(prev => ({ ...prev, enabled: enable }));
    storage.set(NOTIFICATION_SETTINGS_KEY, { enabled: enable });
    
    const message = enable ? 'Notifications enabled' : 'Notifications disabled';
    announceToScreenReader(message);
    
    return true;
  }, [state.supported, state.permission, requestPermission]);

  // Predefined notification templates
  const notifyStatusUpdate = useCallback((status: string, message: string) => {
    return sendNotification({
      title: 'Application Status Update',
      body: `Status: ${status}. ${message}`,
      tag: 'status-update',
      icon: '/logo.svg',
    });
  }, [sendNotification]);

  const notifyDocumentProcessed = useCallback((documentName: string, success: boolean) => {
    return sendNotification({
      title: success ? 'Document Processed' : 'Document Processing Failed',
      body: success 
        ? `${documentName} has been processed successfully`
        : `Failed to process ${documentName}. Please try again.`,
      tag: 'document-processing',
      requireInteraction: !success,
    });
  }, [sendNotification]);

  const notifyApplicationComplete = useCallback(() => {
    return sendNotification({
      title: 'Application Completed',
      body: 'Your KYB application has been submitted successfully!',
      tag: 'application-complete',
      requireInteraction: true,
    });
  }, [sendNotification]);

  const notifyAutoSave = useCallback() => {
    return sendNotification({
      title: 'Progress Saved',
      body: 'Your application progress has been saved automatically',
      tag: 'auto-save',
      silent: true,
    });
  }, [sendNotification]);

  return {
    ...state,
    requestPermission,
    sendNotification,
    toggleNotifications,
    // Predefined notifications
    notifyStatusUpdate,
    notifyDocumentProcessed,
    notifyApplicationComplete,
    notifyAutoSave,
  };
};