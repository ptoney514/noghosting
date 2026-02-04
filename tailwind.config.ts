import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1a2332',
          50: '#f4f6f8',
          100: '#e8ebf0',
          200: '#c7d0db',
          300: '#a6b4c6',
          400: '#647d9c',
          500: '#1a2332',
          600: '#171f2d',
          700: '#141a26',
          800: '#10151f',
          900: '#0d1119',
        },
        coral: {
          DEFAULT: '#e8725a',
          50: '#fef5f3',
          100: '#fde8e4',
          200: '#fbd5cd',
          300: '#f7b8aa',
          400: '#f09179',
          500: '#e8725a',
          600: '#d35a42',
          700: '#b14733',
          800: '#923d2d',
          900: '#79372b',
        },
        green: {
          DEFAULT: '#4caf82',
          50: '#f0fdf6',
          100: '#dcfce9',
          200: '#bbf7d4',
          300: '#86efb3',
          400: '#4caf82',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        amber: {
          DEFAULT: '#e6a23c',
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#e6a23c',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'DM Sans', 'system-ui', 'sans-serif'],
        serif: ['var(--font-source-serif)', 'Source Serif 4', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
export default config
