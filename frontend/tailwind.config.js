/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        multiplique: {
          primary: '#8B4513', // Marrom principal da marca
          secondary: '#D2B48C', // Bege/tan
          accent: '#CD853F', // Peru/bronze
          light: '#F5E6D3', // Bege claro
          dark: '#654321', // Marrom escuro
          orange: '#FF8C00', // Laranja para gráficos
          cream: '#FFF8DC', // Creme
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}