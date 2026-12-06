/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--color-bg) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        surface2: 'rgb(var(--color-surface2) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        forest: 'rgb(var(--color-forest) / <alpha-value>)',
        sage: 'rgb(var(--color-sage) / <alpha-value>)',
        sageSoft: 'rgb(var(--color-sage-soft) / <alpha-value>)',
        ivory: 'rgb(var(--color-ivory) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        danger: 'rgb(var(--color-danger) / <alpha-value>)',
        warning: 'rgb(var(--color-warning) / <alpha-value>)',
        success: 'rgb(var(--color-success) / <alpha-value>)',
        onAccent: 'rgb(var(--color-on-accent) / <alpha-value>)'
      },
      fontFamily: {
        sans: ['DM Sans', 'Inter', 'sans-serif']
      },
      boxShadow: {
        soft: '0 18px 50px rgba(0, 0, 0, .18)'
      }
    }
  },
  plugins: []
};
