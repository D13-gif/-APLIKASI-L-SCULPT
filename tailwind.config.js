/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Dark studio palette — near-black, not pure #000
        ink: {
          950: '#0a0c10',
          900: '#0e1117',
          850: '#13171f',
          800: '#171c26',
          750: '#1c2230',
          700: '#222a3a',
        },
        edge: '#2a3344',
        moss: {
          400: '#34d399',
          300: '#6ee7b7',
        },
      },
      borderRadius: {
        xl: '12px',
      },
    },
  },
  plugins: [],
}
