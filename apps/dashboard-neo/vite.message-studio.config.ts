import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  root: fileURLToPath(new URL('./message-studio', import.meta.url)),
  base: '/tools/message-studio/',
  publicDir: false,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@open-wa/schema/interactive': fileURLToPath(new URL('../../packages/schema/src/interactive.ts', import.meta.url)),
    },
    dedupe: ['react', 'react-dom'],
  },
  plugins: [tailwindcss(), react()],
  build: {
    outDir: fileURLToPath(new URL('../docs/public/tools/message-studio', import.meta.url)),
    emptyOutDir: true,
  },
});
