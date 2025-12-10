/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: '#3ECF8E',
        dark: '#1E1E1E',
        grayMid: '#4B5563',
        grayLight: '#E5E7EB'
      },
      boxShadow: {
        soft: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)'
      },
      borderRadius: {
        xl: '1rem'
      }
    }
  },
  plugins: []
}
