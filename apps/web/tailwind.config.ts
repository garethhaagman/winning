import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", 'Georgia', 'serif'],
      },
      colors: {
        page: 'rgb(var(--color-page) / <alpha-value>)',
        foreground: 'rgb(var(--color-foreground) / <alpha-value>)',
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        surfaceAlt: 'rgb(var(--color-surface-alt) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        accentForeground: 'rgb(var(--color-accent-foreground) / <alpha-value>)',
        success: 'rgb(var(--color-success) / <alpha-value>)',
        successForeground:
          'rgb(var(--color-success-foreground) / <alpha-value>)',
        danger: 'rgb(var(--color-danger) / <alpha-value>)',
        dangerForeground: 'rgb(var(--color-danger-foreground) / <alpha-value>)',
      },
      spacing: {
        'space-2xs': 'var(--space-2xs)',
        'space-xs': 'var(--space-xs)',
        'space-sm': 'var(--space-sm)',
        'space-md': 'var(--space-md)',
        'space-lg': 'var(--space-lg)',
        'space-xl': 'var(--space-xl)',
        'space-2xl': 'var(--space-2xl)',
        'space-page-x': 'var(--space-page-x)',
        'space-page-y': 'var(--space-page-y)',
        'space-section': 'var(--space-section)',
        'space-card': 'var(--space-card)',
        'space-control-x': 'var(--space-control-x)',
        'space-control-y': 'var(--space-control-y)',
        'space-header': 'var(--space-header)',
      },
      borderRadius: {
        control: 'var(--radius-control)',
        panel: 'var(--radius-panel)',
        dialog: 'var(--radius-dialog)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        surface: 'var(--shadow-surface)',
        overlay: 'var(--shadow-overlay)',
      },
    },
  },
}

export default config
