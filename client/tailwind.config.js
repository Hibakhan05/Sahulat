/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0E1512',
        surface: '#151D19',
        surface2: '#1B2520',
        border: '#26332C',
        forest: '#0F5A3C',
        sage: '#9CC59A',
        sageSoft: '#D2E0D6',
        ivory: '#F2F3EE',
        muted: '#8FA096',
        danger: '#E5736B',
        warning: '#E3B65C',
        success: '#9CC59A'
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
