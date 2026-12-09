/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cl: {
          deep: 'var(--cl-bg-deep)',
          base: 'var(--cl-bg-base)',
          elevated: 'var(--cl-bg-elevated)',
          surface: 'var(--cl-surface)',
          'surface-hover': 'var(--cl-surface-hover)',
          fg: 'var(--cl-foreground)',
          muted: 'var(--cl-foreground-muted)',
          accent: 'var(--cl-accent)',
          'accent-bright': 'var(--cl-accent-bright)',
          border: 'var(--cl-border)',
          'border-hover': 'var(--cl-border-hover)',
          input: 'var(--cl-input-bg)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Geist Sans', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        'cl-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      boxShadow: {
        'cl-card': 'var(--cl-shadow-card)',
        'cl-card-hover': 'var(--cl-shadow-card-hover)',
        'cl-accent': 'var(--cl-shadow-accent)',
      },
    },
  },
  plugins: [],
};
