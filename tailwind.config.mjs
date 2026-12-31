/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#2563EB',
          'blue-dark': '#1D4ED8',
          ink: '#101828',
          pale: '#DBEAFE',
          cloud: '#F8FAFC',
          slate: '#64748B',
        },
      },
      fontFamily: {
        heading: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(37, 99, 235, 0.25)',
        'glow-lg': '0 20px 60px -15px rgba(37, 99, 235, 0.3)',
        card: '0 1px 3px rgba(16, 24, 40, 0.06), 0 10px 30px -10px rgba(16, 24, 40, 0.08)',
      },
    },
  },
  plugins: [],
};
