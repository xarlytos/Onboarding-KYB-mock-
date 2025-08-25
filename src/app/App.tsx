import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Moon, Sun, Globe } from 'lucide-react';
import { useTheme } from '@/app/providers/ThemeProvider';
import { AppRoutes } from '@/app/routes';

// Import MSW worker setup
import { worker } from '@/mocks/browser';

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { i18n } = useTranslation();

  useEffect(() => {
    // Start MSW in development
    if (import.meta.env.DEV) {
      worker.start({
        onUnhandledRequest: 'bypass',
      }).catch(console.error);
    }
  }, []);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'es' ? 'en' : 'es';
    i18n.changeLanguage(newLang);
  };

  return (
    <BrowserRouter>
      <div className="relative min-h-screen">
        {/* Global Controls */}
        <div className="fixed top-4 right-4 z-50 flex space-x-2 no-print">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 focus-ring"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <Moon size={20} className="text-gray-600 dark:text-gray-400" />
            ) : (
              <Sun size={20} className="text-gray-600 dark:text-gray-400" />
            )}
          </button>

          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 focus-ring"
            aria-label={`Switch to ${i18n.language === 'es' ? 'English' : 'Spanish'}`}
          >
            <Globe size={20} className="text-gray-600 dark:text-gray-400" />
            <span className="ml-1 text-xs font-medium text-gray-600 dark:text-gray-400">
              {i18n.language?.toUpperCase()}
            </span>
          </button>
        </div>

        {/* Main App Content */}
        <AppRoutes />

        {/* Screen Reader Announcements */}
        <div
          id="sr-announcements"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        />
      </div>
    </BrowserRouter>
  );
};

export default App;