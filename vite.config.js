import { defineConfig } from 'vite';

// base './' so the same build works on GitHub Pages (sub-path) and inside a Capacitor iOS shell.
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2020' },
  test: { environment: 'node', include: ['tests/**/*.test.js'] }
});
