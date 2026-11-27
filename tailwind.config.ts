import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,vue}',
    './src/**/*.{js,ts,vue}',
    './components/**/*.{js,ts,vue}',
    './layouts/**/*.{js,ts,vue}',
    './pages/**/*.{js,ts,vue}',
    './plugins/**/*.{js,ts,vue}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace']
      },
      colors: {
        /* Layer 2 Semantic Tokens — automatically adapt between Light & Dark */
        backdrop: 'rgb(var(--color-backdrop) / <alpha-value>)',
        canvas: 'rgb(var(--color-canvas) / <alpha-value>)',
        tray: 'rgb(var(--color-tray) / <alpha-value>)',
        'tray-hover': 'rgb(var(--color-tray-hover) / <alpha-value>)',
        pill: 'rgb(var(--color-pill) / <alpha-value>)',
        rule: 'rgb(var(--color-rule) / <alpha-value>)',
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        'ink-2': 'rgb(var(--color-ink-2) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        'accent-strong': 'rgb(var(--color-accent-strong) / <alpha-value>)',
        'accent-fg': 'rgb(var(--color-accent-fg) / <alpha-value>)',
        'on-status': 'rgb(var(--color-on-status) / <alpha-value>)',
        income: {
          DEFAULT: 'rgb(var(--color-income) / <alpha-value>)',
          light: '#34d399',
          dark: '#047857'
        },
        expense: {
          DEFAULT: 'rgb(var(--color-expense) / <alpha-value>)',
          dark: 'rgb(var(--color-expense-strong) / <alpha-value>)',
          light: '#fb7185'
        },
        warning: {
          DEFAULT: 'rgb(var(--color-warning) / <alpha-value>)',
          dark: 'rgb(var(--color-warning-strong) / <alpha-value>)',
          light: '#fbbf24'
        },
        primary: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#0c5742'
        }
      },
      boxShadow: {
        pill: '0 6px 20px -6px rgb(var(--shadow-rgb) / 0.08), 0 1px 2px rgb(var(--shadow-rgb) / 0.04)',
        'pill-hover': '0 10px 26px -8px rgb(var(--shadow-rgb) / 0.13), 0 2px 4px rgb(var(--shadow-rgb) / 0.05)',
        popover: '0 16px 40px -12px rgb(var(--shadow-rgb) / 0.18), 0 2px 6px rgb(var(--shadow-rgb) / 0.06)'
      },
      zIndex: {
        base: '0',
        dropdown: '30',
        sticky: '40',
        nav: '45',
        modal: '50',
        toast: '60'
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '112': '28rem',
        '128': '32rem'
      },
      borderRadius: {
        '4xl': '2rem'
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-down': 'slideDown 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        slideDown: {
          '0%': { transform: 'translateY(-8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        scaleIn: {
          '0%': { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        }
      }
    }
  },
  plugins: []
} satisfies Config
