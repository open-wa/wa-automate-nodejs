import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  root: fileURLToPath(new URL('./message-studio', import.meta.url)),
  base: command === 'serve' ? '/tools/message-studio/' : '/tools/message-studio-editor/',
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
    outDir: fileURLToPath(new URL('../docs/public/tools/message-studio-editor', import.meta.url)),
    emptyOutDir: true,
  },
}));
