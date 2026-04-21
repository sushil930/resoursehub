/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary indigo scale
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        // Warm neutral scale (yellow-brown undertones, per DESIGN.md)
        warm: {
          white: '#f6f5f4',       // warm white — section alternation bg
          dark:  '#31302e',       // warm dark surface
          500:   '#615d59',       // secondary text / descriptions
          300:   '#a39e98',       // placeholder / muted / disabled
        },
        // Surface tokens
        surface: '#ffffff',
        canvas:  '#f8f9fa',       // off-white page canvas
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'system-ui', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
      // Multi-layer shadow stacks with sub-0.05 opacity per DESIGN.md
      boxShadow: {
        // 4-layer card shadow — "felt rather than seen"
        'card': [
          '0px 0.175px 1.04px rgba(0,0,0,0.01)',
          '0px 0.8px 2.925px rgba(0,0,0,0.02)',
          '0px 2.025px 7.847px rgba(0,0,0,0.027)',
          '0px 4px 18px rgba(0,0,0,0.04)',
        ].join(', '),
        // 5-layer deep shadow for hover state
        'card-hover': [
          '0px 1px 3px rgba(0,0,0,0.01)',
          '0px 3px 7px rgba(0,0,0,0.02)',
          '0px 7px 15px rgba(0,0,0,0.02)',
          '0px 14px 28px rgba(0,0,0,0.04)',
          '0px 23px 52px rgba(0,0,0,0.05)',
        ].join(', '),
        // Navbar — subtle ambient
        'nav': [
          '0px 1px 2px rgba(0,0,0,0.02)',
          '0px 2px 6px rgba(0,0,0,0.03)',
        ].join(', '),
        // Dropdown drawer
        'dropdown': [
          '0px 4px 6px rgba(0,0,0,0.03)',
          '0px 10px 24px rgba(0,0,0,0.05)',
          '0px 20px 48px rgba(0,0,0,0.04)',
        ].join(', '),
      },
      letterSpacing: {
        // Compressed display heads per DESIGN.md
        'display':    '-2.125px',
        'display-sm': '-1.875px',
        'section':    '-1.5px',
        'heading':    '-0.625px',
        'card':       '-0.25px',
        'body-lg':    '-0.125px',
        // Badge micro-tracking
        'badge':      '0.125px',
      },
      borderRadius: {
        'pill': '9999px',
        // Scale per DESIGN.md
        'micro':  '4px',   // buttons, inputs
        'sm':     '5px',   // list items, menus
        'md':     '8px',   // small cards
        'lg':     '12px',  // standard cards
        'xl':     '16px',  // hero cards
      },
      animation: {
        'fade-in-up': 'fadeInUp 280ms ease both',
        'fade-in':    'fadeIn 200ms ease both',
      },
      keyframes: {
        fadeInUp: {
          '0%':   { opacity: '0', transform: 'translateY(10px)' },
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
