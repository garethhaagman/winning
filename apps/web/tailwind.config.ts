import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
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
    },
  },
}

export default config
