/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', 'ui-sans-serif', 'system-ui'],
        'display': ['Inter Tight', 'Inter', 'ui-sans-serif', 'system-ui'],
        'mono': ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular'],
      },
      fontSize: {
        'display-1': ['4rem', { lineHeight: '1.1', letterSpacing: '-0.025em', fontWeight: '800' }],
        'display-2': ['3.5rem', { lineHeight: '1.1', letterSpacing: '-0.025em', fontWeight: '800' }],
        'display-3': ['3rem', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
        'h1': ['2.5rem', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '800' }],
        'h2': ['2rem', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '700' }],
        'h3': ['1.5rem', { lineHeight: '1.4', letterSpacing: '-0.01em', fontWeight: '600' }],
        'h4': ['1.25rem', { lineHeight: '1.4', fontWeight: '600' }],
        'h5': ['1.125rem', { lineHeight: '1.5', fontWeight: '600' }],
        'h6': ['1rem', { lineHeight: '1.5', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.6', fontWeight: '400' }],
        'body': ['1rem', { lineHeight: '1.6', fontWeight: '400' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5', fontWeight: '400' }],
        'caption': ['0.75rem', { lineHeight: '1.4', fontWeight: '500' }],
        'overline': ['0.75rem', { lineHeight: '1.4', fontWeight: '600', letterSpacing: '0.05em' }],
      },
      letterSpacing: {
        'tightest': '-0.075em',
        'tighter': '-0.05em',
        'tight': '-0.025em',
        'normal': '0',
        'wide': '0.025em',
        'wider': '0.05em',
        'widest': '0.1em',
      },
      lineHeight: {
        'extra-tight': '1.1',
        'tight': '1.2',
        'snug': '1.3',
        'normal': '1.4',
        'relaxed': '1.5',
        'loose': '1.6',
        'extra-loose': '1.8',
      },
      colors: {
        primary: {
          50: '#f0f2ff',
          100: '#e5e8ff',
          200: '#d1d9ff',
          300: '#b4beff',
          400: '#9396ff',
          500: '#4F46E5',
          600: '#4338ca',
          700: '#3730a3',
          800: '#312e81',
          900: '#1e1b4b',
          950: '#0f0d2a',
        },
        secondary: {
          50: '#f0fdf9',
          100: '#ccfdf7',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#10B981',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e',
        },
        accent: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#F97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#10B981',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
          950: '#450a0a',
        },
        neutral: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
        'gradient-secondary': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
        'gradient-accent': 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
        'gradient-radial': 'radial-gradient(ellipse at center, var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
        'glass-border': 'linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)',
      },
      backdropBlur: {
        'xs': '2px',
        'glass': '12px',
        'glass-strong': '20px',
      },
      animation: {
        'pulse-slow': 'pulse 3s infinite',
        'bounce-slow': 'bounce 2s infinite',
        'shimmer': 'shimmer 2s infinite linear',
        'gradient': 'gradient 6s ease infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(79, 70, 229, 0.3)' },
          '100%': { boxShadow: '0 0 30px rgba(79, 70, 229, 0.6)' },
        },
      },
    },
  },
  plugins: [
    // RTL support plugin
    function({ addUtilities, addBase, theme }) {
      // Base RTL styles
      addBase({
        '[dir="rtl"]': {
          direction: 'rtl',
        },
        '[dir="ltr"]': {
          direction: 'ltr',
        },
      });

      // RTL-specific utilities
      addUtilities({
        // Logical properties for margins
        '.ms-0': { 'margin-inline-start': '0' },
        '.ms-1': { 'margin-inline-start': theme('spacing.1') },
        '.ms-2': { 'margin-inline-start': theme('spacing.2') },
        '.ms-3': { 'margin-inline-start': theme('spacing.3') },
        '.ms-4': { 'margin-inline-start': theme('spacing.4') },
        '.ms-5': { 'margin-inline-start': theme('spacing.5') },
        '.ms-6': { 'margin-inline-start': theme('spacing.6') },
        '.ms-8': { 'margin-inline-start': theme('spacing.8') },
        '.ms-10': { 'margin-inline-start': theme('spacing.10') },
        '.ms-12': { 'margin-inline-start': theme('spacing.12') },
        '.ms-16': { 'margin-inline-start': theme('spacing.16') },
        '.ms-auto': { 'margin-inline-start': 'auto' },

        '.me-0': { 'margin-inline-end': '0' },
        '.me-1': { 'margin-inline-end': theme('spacing.1') },
        '.me-2': { 'margin-inline-end': theme('spacing.2') },
        '.me-3': { 'margin-inline-end': theme('spacing.3') },
        '.me-4': { 'margin-inline-end': theme('spacing.4') },
        '.me-5': { 'margin-inline-end': theme('spacing.5') },
        '.me-6': { 'margin-inline-end': theme('spacing.6') },
        '.me-8': { 'margin-inline-end': theme('spacing.8') },
        '.me-10': { 'margin-inline-end': theme('spacing.10') },
        '.me-12': { 'margin-inline-end': theme('spacing.12') },
        '.me-16': { 'margin-inline-end': theme('spacing.16') },
        '.me-auto': { 'margin-inline-end': 'auto' },

        // Logical properties for padding
        '.ps-0': { 'padding-inline-start': '0' },
        '.ps-1': { 'padding-inline-start': theme('spacing.1') },
        '.ps-2': { 'padding-inline-start': theme('spacing.2') },
        '.ps-3': { 'padding-inline-start': theme('spacing.3') },
        '.ps-4': { 'padding-inline-start': theme('spacing.4') },
        '.ps-5': { 'padding-inline-start': theme('spacing.5') },
        '.ps-6': { 'padding-inline-start': theme('spacing.6') },
        '.ps-8': { 'padding-inline-start': theme('spacing.8') },
        '.ps-10': { 'padding-inline-start': theme('spacing.10') },
        '.ps-12': { 'padding-inline-start': theme('spacing.12') },
        '.ps-16': { 'padding-inline-start': theme('spacing.16') },

        '.pe-0': { 'padding-inline-end': '0' },
        '.pe-1': { 'padding-inline-end': theme('spacing.1') },
        '.pe-2': { 'padding-inline-end': theme('spacing.2') },
        '.pe-3': { 'padding-inline-end': theme('spacing.3') },
        '.pe-4': { 'padding-inline-end': theme('spacing.4') },
        '.pe-5': { 'padding-inline-end': theme('spacing.5') },
        '.pe-6': { 'padding-inline-end': theme('spacing.6') },
        '.pe-8': { 'padding-inline-end': theme('spacing.8') },
        '.pe-10': { 'padding-inline-end': theme('spacing.10') },
        '.pe-12': { 'padding-inline-end': theme('spacing.12') },
        '.pe-16': { 'padding-inline-end': theme('spacing.16') },

        // Logical properties for borders
        '.border-s': { 'border-inline-start-width': '1px' },
        '.border-e': { 'border-inline-end-width': '1px' },
        '.border-s-0': { 'border-inline-start-width': '0' },
        '.border-e-0': { 'border-inline-end-width': '0' },
        '.border-s-2': { 'border-inline-start-width': '2px' },
        '.border-e-2': { 'border-inline-end-width': '2px' },

        // Text alignment
        '.text-start': { 'text-align': 'start' },
        '.text-end': { 'text-align': 'end' },

        // Float utilities
        '.float-start': { 'float': 'inline-start' },
        '.float-end': { 'float': 'inline-end' },

        // RTL-specific transforms
        '.rtl\\:scale-x-flip': {
          '.rtl &': {
            transform: 'scaleX(-1)',
          },
        },

        // Glassmorphism utilities
        '.glass': {
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        },
        '.glass-strong': {
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
        },
        '.glass-dark': {
          background: 'rgba(0, 0, 0, 0.1)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        },
        '.glass-primary': {
          background: 'rgba(79, 70, 229, 0.1)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(79, 70, 229, 0.2)',
        },
        '.glass-secondary': {
          background: 'rgba(16, 185, 129, 0.1)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(16, 185, 129, 0.2)',
        },

        // Gradient text utilities
        '.text-gradient-primary': {
          background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
        },
        '.text-gradient-secondary': {
          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
        },
        '.text-gradient-accent': {
          background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
        },

        // Direction-aware positioning
        '.inset-inline-start-0': { 'inset-inline-start': '0' },
        '.inset-inline-end-0': { 'inset-inline-end': '0' },
        '.start-0': { 'inset-inline-start': '0' },
        '.end-0': { 'inset-inline-end': '0' },
        '.start-4': { 'inset-inline-start': theme('spacing.4') },
        '.end-4': { 'inset-inline-end': theme('spacing.4') },

        // Border radius
        '.rounded-s': { 
          'border-start-start-radius': theme('borderRadius.DEFAULT'),
          'border-end-start-radius': theme('borderRadius.DEFAULT')
        },
        '.rounded-e': { 
          'border-start-end-radius': theme('borderRadius.DEFAULT'),
          'border-end-end-radius': theme('borderRadius.DEFAULT')
        },
        '.rounded-s-lg': { 
          'border-start-start-radius': theme('borderRadius.lg'),
          'border-end-start-radius': theme('borderRadius.lg')
        },
        '.rounded-e-lg': { 
          'border-start-end-radius': theme('borderRadius.lg'),
          'border-end-end-radius': theme('borderRadius.lg')
        },
      });

      // RTL variant utilities
      addUtilities({
        '.rtl\\:hidden': {
          '.rtl &': {
            display: 'none',
          },
        },
        '.ltr\\:hidden': {
          '.ltr &': {
            display: 'none',
          },
        },
        '.rtl\\:block': {
          '.rtl &': {
            display: 'block',
          },
        },
        '.ltr\\:block': {
          '.ltr &': {
            display: 'block',
          },
        },
      });
    }
  ],
};