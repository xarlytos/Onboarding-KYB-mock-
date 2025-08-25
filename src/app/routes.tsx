import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Lazy load pages for better performance
const LoginPage = React.lazy(() => import('@/features/kyb/pages/LoginPage').then(m => ({ default: m.LoginPage })));
const KybWizardPage = React.lazy(() => import('@/features/kyb/pages/KybWizardPage').then(m => ({ default: m.KybWizardPage })));
const KybStatusPage = React.lazy(() => import('@/features/kyb/pages/KybStatusPage').then(m => ({ default: m.KybStatusPage })));
const KybResultPage = React.lazy(() => import('@/features/kyb/pages/KybResultPage').then(m => ({ default: m.KybResultPage })));

const LoadingSpinner = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
      <p className="text-gray-600 dark:text-gray-400">Loading...</p>
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/kyb" element={<KybWizardPage />} />
        <Route path="/kyb/status" element={<KybStatusPage />} />
        <Route path="/kyb/result" element={<KybResultPage />} />
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
};