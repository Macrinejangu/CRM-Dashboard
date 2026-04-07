/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#dde7ff',
          200: '#c3d1ff',
          300: '#9eb1fd',
          400: '#7888fa',
          500: '#5a63f4',
          600: '#4244e8',
          700: '#3735ce',
          800: '#2e2da6',
          900: '#2a2c83',
          950: '#191a4d',
        },
        surface: {
          0:   '#ffffff',
          50:  '#f8f9fc',
          100: '#f0f2f8',
          200: '#e4e7f0',
          800: '#1e2030',
          900: '#141624',
          950: '#0d0f1a',
        },
      },
    },
  },
  plugins: [],
}
