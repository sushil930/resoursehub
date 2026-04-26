/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Cal.com grayscale palette
        primary: {
          50:  '#f5f5f5',
          100: '#e5e5e5',
          200: '#d4d4d4',
          300: '#a3a3a3',
          400: '#737373',
          500: '#525252',
          600: '#242424',   // Primary CTA — Cal.com signature charcoal
          700: '#1e1f23',
          800: '#171717',
          900: '#111111',   // Midnight — deepest text
        },
        // Mid-gray for secondary text
        mid: '#898989',
        // Surface tokens
        surface: '#ffffff',
        canvas:  '#ffffff',    // Pure white canvas per Cal.com
      },
      fontFamily: {
        sans: ['var(--font-inter)', '-apple-system', 'system-ui', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
      // Cal.com multi-layered shadow system
      boxShadow: {
        // Level 2 — Ring + Soft (workhorse card shadow)
        'card': [
          'rgba(19,19,22,0.7) 0px 1px 5px -4px',
          'rgba(34,42,53,0.08) 0px 0px 0px 1px',
          'rgba(34,42,53,0.05) 0px 4px 8px 0px',
        ].join(', '),
        // Level 2 hover — deeper
        'card-hover': [
          'rgba(19,19,22,0.7) 0px 2px 8px -4px',
          'rgba(34,42,53,0.10) 0px 0px 0px 1px',
          'rgba(34,42,53,0.08) 0px 8px 16px 0px',
        ].join(', '),
        // Level 3 — Ring + Soft Alt
        'card-alt': [
          'rgba(36,36,36,0.7) 0px 1px 5px -4px',
          'rgba(36,36,36,0.05) 0px 4px 8px',
        ].join(', '),
        // Level 5 — Soft Only
        'soft': 'rgba(34,42,53,0.05) 0px 4px 8px',
        // Navbar — subtle
        'nav': [
          'rgba(34,42,53,0.08) 0px 0px 0px 1px',
          'rgba(34,42,53,0.03) 0px 1px 2px',
        ].join(', '),
        // Dropdown drawer
        'dropdown': [
          'rgba(19,19,22,0.7) 0px 1px 5px -4px',
          'rgba(34,42,53,0.08) 0px 0px 0px 1px',
          'rgba(34,42,53,0.05) 0px 4px 8px',
          'rgba(34,42,53,0.04) 0px 10px 24px',
        ].join(', '),
        // Inset highlight for buttons
        'inset-highlight': 'rgba(255,255,255,0.15) 0px 2px 0px inset',
      },
      letterSpacing: {
        'tight-display': '-0.5px',
        'tight':         '-0.25px',
      },
      borderRadius: {
        'pill': '9999px',
        'micro':  '4px',
        'sm':     '6px',
        'md':     '8px',
        'lg':     '12px',
        'xl':     '16px',
      },
      animation: {
        'fade-in-up': 'fadeInUp 280ms ease both',
        'fade-in':    'fadeIn 200ms ease both',
      },
      keyframes: {
        fadeInUp: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
