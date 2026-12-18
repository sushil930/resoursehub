import {defineTheme} from '@astryxdesign/core/theme';
import {stoneTheme} from '@astryxdesign/theme-stone';
import {palette} from './paper.palette';

const {neutral, ink} = palette;

const lightDark = (light: string, dark: string): string =>
  `light-dark(${light}, ${dark})`;
const withAlpha = (color: string, alpha: string): string => `${color}${alpha}`;

export const paperTheme = defineTheme({
  name: 'paper',
  extends: stoneTheme,

  typography: {
    scale: {base: 14, ratio: 1.25},
    body: {
      family: 'Figtree',
      fallbacks:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
    heading: {
      family: 'Figtree',
      fallbacks:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      weights: {1: 'semibold', 2: 'semibold', 3: 'semibold', 4: 'medium'},
    },
    code: {
      family: 'JetBrains Mono',
      fallbacks: '"SF Mono", Monaco, Consolas, monospace',
    },
  },

  motion: {
    fast: 150,
    medium: 320,
    slow: 600,
    ratio: 0.75,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },

  tokens: {
    // Academic ink accent & warm archival paper neutrals
    '--color-accent': [ink.light[35], ink.dark[75]],
    '--color-syntax-background': [neutral.light[95], neutral.dark[5]],
    '--color-accent-muted': [
      withAlpha(ink.light[35], '14'),
      withAlpha(ink.dark[75], '20'),
    ],
    '--color-neutral': [
      withAlpha(neutral.light[15], '0c'),
      withAlpha(neutral.dark[95], '14'),
    ],
    '--color-background-surface': [neutral.light[100], neutral.dark[10]],
    '--color-background-body': [neutral.light[95], neutral.dark[5]],
    '--color-overlay': [
      withAlpha(neutral.light[15], '80'),
      withAlpha(neutral.dark[5], 'cc'),
    ],
    '--color-overlay-hover': [
      withAlpha(neutral.light[15], '0a'),
      withAlpha(neutral.dark[95], '0d'),
    ],
    '--color-overlay-pressed': [
      withAlpha(neutral.light[15], '14'),
      withAlpha(neutral.dark[95], '1a'),
    ],
    '--color-background-muted': [neutral.light[90], neutral.dark[25]],

    // Text roles (primary, secondary, disabled)
    '--color-text-primary': [neutral.light[15], neutral.dark[95]],
    '--color-text-secondary': [neutral.light[40], neutral.dark[70]],
    '--color-text-disabled': [neutral.light[85], neutral.dark[40]],
    '--color-text-accent': [ink.light[35], ink.dark[75]],
    '--color-on-dark': neutral.light[100],
    '--color-on-light': [neutral.light[15], neutral.dark[5]],
    '--color-on-accent': [neutral.light[100], neutral.dark[5]],
    '--color-on-success': [neutral.light[100], neutral.dark[10]],
    '--color-on-error': [neutral.light[100], neutral.dark[10]],
    '--color-on-warning': [neutral.light[100], neutral.dark[10]],

    '--color-info': [ink.light[35], ink.dark[75]],
    '--color-info-muted': [ink.light[90], ink.dark[25]],
    '--color-on-info': [neutral.light[100], neutral.dark[5]],
    '--color-text-info': [ink.light[30], ink.dark[90]],
    '--color-on-info-muted': [ink.light[30], ink.dark[90]],

    // Icons
    '--color-icon-accent': [ink.light[35], ink.dark[75]],
    '--color-icon-primary': [neutral.light[15], neutral.dark[95]],
    '--color-icon-secondary': [neutral.light[55], neutral.dark[65]],
    '--color-icon-disabled': [neutral.light[85], neutral.dark[40]],

    // Surfaces
    '--color-background-card': [neutral.light[100], neutral.dark[15]],
    '--color-background-popover': [neutral.light[100], neutral.dark[20]],
    '--color-background-inverted': [neutral.light[15], neutral.dark[95]],

    // Borders & hairlines
    '--color-border': [
      withAlpha(neutral.light[15], '14'),
      withAlpha(neutral.dark[95], '18'),
    ],
    '--color-border-emphasized': [neutral.light[55], neutral.dark[40]],
    '--color-border-control': [neutral.light[55], neutral.dark[50]],

    // Effects & subtle warm contact shadows
    '--color-skeleton': [neutral.light[85], neutral.dark[40]],
    '--color-shadow': [
      withAlpha(neutral.light[15], '12'),
      withAlpha(neutral.dark[0], '4d'),
    ],
    '--color-tint-hover': [neutral.light[0], neutral.dark[100]],
    '--shadow-low': `0 1px 2px ${withAlpha(neutral.light[15], '0d')}, 0 2px 6px ${withAlpha(neutral.light[15], '0a')}`,
    '--shadow-med': `0 2px 4px ${withAlpha(neutral.light[15], '0d')}, 0 6px 16px ${withAlpha(neutral.light[15], '10')}`,
    '--shadow-high': `0 4px 8px ${withAlpha(neutral.light[15], '10')}, 0 12px 24px ${withAlpha(neutral.light[15], '14')}`,
    '--shadow-inset-hover': `inset 0 0 0 2px ${withAlpha(ink.light[35], '30')}`,
    '--shadow-inset-selected': `inset 0 0 0 2px ${withAlpha(ink.light[35], '50')}`,

    // Categorical blue/gray tuned to academic ink + warm paper neutral
    '--color-background-blue': [ink.light[95], ink.dark[20]],
    '--color-border-blue': [ink.light[85], ink.dark[30]],
    '--color-icon-blue': [ink.light[35], ink.dark[85]],
    '--color-text-blue': [ink.light[30], ink.dark[90]],

    '--color-background-gray': [neutral.light[90], neutral.dark[25]],
    '--color-border-gray': [neutral.light[85], neutral.dark[35]],
    '--color-icon-gray': [neutral.light[35], neutral.dark[85]],
    '--color-text-gray': [neutral.light[30], neutral.dark[90]],
  },

  components: {
    button: {
      base: {
        borderRadius: 'var(--radius-element)',
      },
      'variant:secondary': {
        backgroundColor: 'transparent',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--color-border-control)',
        ':hover': {
          backgroundColor: 'var(--color-neutral)',
        },
      },
    },

    token: {
      base: {
        borderRadius: 'var(--radius-inner)',
      },
    },

    badge: {
      base: {
        borderRadius: 'var(--radius-inner)',
      },
    },

    'progress-bar-fill': {
      'variant:accent': {
        backgroundColor: lightDark(ink.light[35], ink.dark[75]),
      },
      'variant:neutral': {
        backgroundColor: lightDark(neutral.light[45], neutral.dark[70]),
      },
      'variant:disabled': {
        backgroundColor: lightDark(neutral.light[55], neutral.dark[65]),
      },
    },

    card: {
      base: {
        padding: 'var(--spacing-4)',
      },
      'variant:muted': {
        '--color-text-secondary': lightDark(
          neutral.light[35],
          neutral.dark[80],
        ),
      },
    },

    section: {
      base: {
        padding: 'var(--spacing-3)',
      },
    },
  },
});
