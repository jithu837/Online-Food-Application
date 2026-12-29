/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        alabaster: '#FAF8F5',
        surface: '#FFFFFF',
        espresso: '#1C1917',
        bronze: {
          DEFAULT: '#B4845C',
          soft: '#F5EDE4',
          muted: '#C8A382',
        },
        sage: {
          DEFAULT: '#3F624D',
          soft: '#EDF2EE',
          muted: '#5D816B',
        },
        taupe: '#78716C',
        stone: {
          border: '#E7E5E4',
          muted: '#A8A29E',
          tint: '#F5F2ED',
        },
        crimson: '#9E3E3E',
      },
      fontFamily: {
        serif: ['CormorantGaramond_600SemiBold'],
        'serif-medium': ['CormorantGaramond_500Medium'],
        'serif-bold': ['CormorantGaramond_700Bold'],
        'serif-italic': ['CormorantGaramond_600SemiBold_Italic'],
        sans: ['PlusJakartaSans_400Regular'],
        'sans-medium': ['PlusJakartaSans_500Medium'],
        'sans-semibold': ['PlusJakartaSans_600SemiBold'],
        'sans-bold': ['PlusJakartaSans_700Bold'],
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '32px',
      },
    },
  },
  plugins: [],
};
