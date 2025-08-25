import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import clsx from 'clsx';
import { Mail, Lock, ArrowRight, Loader } from 'lucide-react';
import { kybApi } from '@/features/kyb/services/kybMock';
import { announceToScreenReader } from '@/lib/a11y';

const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  otp: z.string().length(6, 'Code must be 6 digits').regex(/^\d{6}$/, 'Code must contain only numbers').optional(),
});

type LoginForm = z.infer<typeof LoginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<LoginForm>({
    resolver: zodResolver(LoginSchema),
  });

  const sendOtp = async () => {
    const email = getValues('email');
    if (!email) return;

    try {
      setIsLoading(true);
      // Simulate OTP sending
      await new Promise(resolve => setTimeout(resolve, 1000));
      setOtpSent(true);
      announceToScreenReader('Verification code sent to your email');
    } catch (err) {
      setError('Failed to send verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: LoginForm) => {
    try {
      setIsLoading(true);
      setError('');
      
      const result = await kybApi.login(data.email, data.otp);
      
      if (result.ok) {
        announceToScreenReader('Login successful');
        navigate('/kyb');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setError(errorMessage);
      announceToScreenReader(`Login failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="card p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto h-12 w-12 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {t('auth.title')}
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {t('auth.subtitle')}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('auth.email')} <span className="text-error-500">*</span>
              </label>
              <div className="relative">
                <input
                  {...register('email')}
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={clsx(
                    'input-field pl-10',
                    errors.email && 'border-error-300 dark:border-error-600'
                  )}
                  placeholder={t('auth.emailPlaceholder')}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
              {errors.email && (
                <p id="email-error" className="mt-2 text-sm text-error-600 dark:text-error-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* OTP Field - only shown after email verification */}
            {otpSent && (
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('auth.otp')}
                </label>
                <input
                  {...register('otp')}
                  id="otp"
                  type="text"
                  autoComplete="one-time-code"
                  className={clsx(
                    'input-field',
                    errors.otp && 'border-error-300 dark:border-error-600'
                  )}
                  placeholder={t('auth.otpPlaceholder')}
                  maxLength={6}
                  aria-describedby={errors.otp ? 'otp-error' : undefined}
                />
                {errors.otp && (
                  <p id="otp-error" className="mt-2 text-sm text-error-600 dark:text-error-400">
                    {errors.otp.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Check your email for the 6-digit verification code
                </p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-700 rounded-lg p-3" role="alert">
                <p className="text-sm text-error-600 dark:text-error-400">
                  {error}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              {!otpSent ? (
                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={isLoading || !!errors.email}
                  className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors duration-200 focus-ring"
                >
                  {isLoading ? (
                    <Loader className="animate-spin h-4 w-4" />
                  ) : (
                    <>
                      {t('auth.sendOtp')}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors duration-200 focus-ring"
                >
                  {isLoading ? (
                    <Loader className="animate-spin h-4 w-4" />
                  ) : (
                    <>
                      {t('auth.login')}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          {/* Demo Info */}
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              <strong>Demo Mode:</strong> Any email will work. The verification code is optional for testing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};