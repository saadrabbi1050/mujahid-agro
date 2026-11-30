/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Muspana Gomati"', '"Plus Jakarta Sans"', '"Hind Siliguri"', 'system-ui', 'sans-serif'],
        bangla: ['"Muspana Gomati"', '"Hind Siliguri"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        ivory: {
          50: '#FFFFFF',
          100: '#FAFAF7',
          200: '#F4F5F0',
          300: '#EBECE5',
        },
        brand: {
          50: '#F1F7F4',
          100: '#DCECE4',
          200: '#BBDAC9',
          300: '#8EC1A7',
          400: '#5AA180',
          500: '#358260',
          600: '#23684A',
          700: '#19533B',
          800: '#13422F',
          900: '#0F3526',
          950: '#092218',
        },
        honey: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#F5B73B',
          500: '#E0911E',
          600: '#C47512',
          700: '#9A570E',
        },
      },
      boxShadow: {
        'soft': '0 2px 16px -2px rgba(15, 53, 38, 0.05)',
        'card': '0 14px 34px -12px rgba(15, 53, 38, 0.10)',
        'card-hover': '0 22px 44px -14px rgba(15, 53, 38, 0.16)',
        'float': '0 14px 32px -6px rgba(15, 53, 38, 0.28)',
      },
    },
  },
  plugins: [],
};
