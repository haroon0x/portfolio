/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--color-bg) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        'surface-strong': 'rgb(var(--color-surface-strong) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        'border-strong': 'rgb(var(--color-border-strong) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--color-accent) / <alpha-value>)',
          hover: 'rgb(var(--color-accent-hover) / <alpha-value>)',
          muted: 'rgb(var(--color-accent-muted) / <alpha-value>)',
          foreground: 'rgb(var(--color-on-accent) / <alpha-value>)',
        },
        text: {
          primary: 'rgb(var(--color-text) / <alpha-value>)',
          secondary: 'rgb(var(--color-text-secondary) / <alpha-value>)',
          muted: 'rgb(var(--color-text-muted) / <alpha-value>)',
        },
        status: {
          open: 'rgb(var(--color-status-open) / <alpha-value>)',
          merged: 'rgb(var(--color-status-merged) / <alpha-value>)',
          closed: 'rgb(var(--color-status-closed) / <alpha-value>)',
        },
      },
      fontFamily: {
        heading: 'var(--font-heading)',
        body: 'var(--font-body)',
        mono: 'var(--font-mono)',
      },
      fontSize: {
        'mega':       ['clamp(4rem, 10vw, 10rem)',      { lineHeight: '0.82', letterSpacing: '-0.07em' }],
        'hero':       ['clamp(3.1rem, 6.4vw, 7rem)',    { lineHeight: '0.93', letterSpacing: '-0.055em' }],
        'display':    ['clamp(2.6rem, 6vw, 7rem)',      { lineHeight: '0.96', letterSpacing: '-0.055em' }],
        'title':      ['clamp(2.4rem, 5vw, 5.6rem)',    { lineHeight: '0.92', letterSpacing: '-0.055em' }],
        'subtitle':   ['clamp(2.25rem, 4.4vw, 5rem)',   { lineHeight: '1', letterSpacing: '-0.05em' }],
        'heading':    ['clamp(2rem, 3.4vw, 4rem)',      { lineHeight: '1', letterSpacing: '-0.045em' }],
        'section':    ['clamp(1.5rem, 2.4vw, 1.875rem)',{ lineHeight: '1.15', letterSpacing: '-0.035em' }],
        'subsection': ['clamp(1.125rem, 1.6vw, 1.25rem)', { lineHeight: '1.3', letterSpacing: '-0.025em' }],
        'quote':      ['clamp(1.7rem, 3.2vw, 3.75rem)', { lineHeight: '1.08', letterSpacing: '-0.04em' }],
        'quote-lead': ['clamp(2.35rem, 5.4vw, 6.5rem)', { lineHeight: '0.94', letterSpacing: '-0.055em' }],
        'lead':       ['clamp(1.125rem, 1.4vw, 1.25rem)', { lineHeight: '1.75' }],
        'label-xs':   ['0.66rem', { lineHeight: '1' }],
        'label':      ['0.7rem',  { lineHeight: '1.25' }],
        'label-lg':   ['0.75rem', { lineHeight: '1.25' }],
      },
      letterSpacing: {
        'label-tight': '0.1em',
        'label': '0.14em',
        'label-wide': '0.17em',
        'label-widest': '0.2em',
      },
      boxShadow: {
        panel: 'var(--shadow-panel)',
        header: 'var(--shadow-header)',
      },
      borderRadius: {
        panel: 'var(--radius-panel)',
        control: 'var(--radius-control)',
      },
      transitionDuration: {
        fast: '150ms',
        base: '250ms',
        slow: '500ms',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.175, 0.885, 0.32, 1.06)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      // 1-4-9 rhythm scale
      spacing: {
        '1u': '4px',
        '4u': '16px',
        '9u': '36px',
      },
    },
  },
  plugins: [],
};
