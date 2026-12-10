/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'] },
      colors: { accent: 'rgb(var(--accent) / <alpha-value>)', 'on-accent': 'rgb(var(--on-accent) / <alpha-value>)' }
    }
  },
  plugins: [
    // Layout variants set by src/ui/viewmode.js: <html data-view="web|ios">. Usage: web:columns-2, ios:hidden
    ({ addVariant }) => {
      addVariant('web', 'html[data-view="web"] &');
      addVariant('ios', 'html[data-view="ios"] &');
    }
  ]
};
