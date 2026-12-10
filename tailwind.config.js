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
        'mega':       ['clamp(3.5rem, 9vw, 9rem)',      { lineHeight: '0.90', letterSpacing: '-0.06em' }],
        'hero':       ['clamp(2.75rem, 5.8vw, 6rem)',   { lineHeight: '0.95', letterSpacing: '-0.05em' }],
        'display':    ['clamp(2.25rem, 4.6vw, 4.75rem)',{ lineHeight: '0.98', letterSpacing: '-0.04em' }],
        'title':      ['clamp(2.25rem, 4.6vw, 4.75rem)',{ lineHeight: '0.98', letterSpacing: '-0.04em' }],
        'subtitle':   ['clamp(1.875rem, 3.6vw, 3.5rem)',{ lineHeight: '1.02', letterSpacing: '-0.035em' }],
        'heading':    ['clamp(1.5rem, 2.6vw, 2.25rem)', { lineHeight: '1.08', letterSpacing: '-0.03em' }],
        'section':    ['clamp(1.25rem, 1.9vw, 1.625rem)',{ lineHeight: '1.20', letterSpacing: '-0.02em' }],
        'subsection': ['clamp(1.125rem, 1.6vw, 1.25rem)', { lineHeight: '1.3', letterSpacing: '-0.025em' }],
        'quote':      ['clamp(1.7rem, 3.2vw, 3.75rem)', { lineHeight: '1.08', letterSpacing: '-0.04em' }],
        'quote-lead': ['clamp(1.7rem, 3.2vw, 3.75rem)', { lineHeight: '1.08', letterSpacing: '-0.04em' }],
        'lead':       ['clamp(1.125rem, 1.4vw, 1.25rem)', { lineHeight: '1.60' }],
        'label-xs':   ['0.625rem', { lineHeight: '1' }],
        'label':      ['0.75rem', { lineHeight: '1.25' }],
        'label-lg':   ['0.875rem', { lineHeight: '1.25' }],
      },
      letterSpacing: {
        'label-tight': '0.08em',
        'label': '0.12em',
        'label-wide': '0.16em',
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
        reveal: '700ms',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.175, 0.885, 0.32, 1.06)',
        snap: 'cubic-bezier(0.23, 1, 0.32, 1)',
        inout: 'cubic-bezier(0.76, 0, 0.24, 1)',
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
