/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'bbh-sans-bartle': ['BBH Sans Bartle', 'sans-serif'],
        'rowdies': ['Rowdies', 'cursive'],
        'permanent-marker': ['Permanent Marker', 'cursive'],
        'montserrat-alternates': ['Montserrat Alternates', 'sans-serif'],
        'bungee-spice': ['Bungee Spice', 'cursive'],
        'jacquard-12': ['Jacquard 12 Charted', 'serif'],
        'wall-poet': ['Wall Poet', 'cursive'],
        'kenia': ['Kenia', 'sans-serif'],
        'keania-one': ['Keania One', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
