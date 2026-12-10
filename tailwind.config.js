/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'] },
      colors: { accent: 'rgb(var(--accent) / <alpha-value>)', 'on-accent': 'rgb(var(--on-accent) / <alpha-value>)' }
    }
  }
};
