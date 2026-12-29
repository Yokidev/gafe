import {cloudflare} from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vitest/config';

export default defineConfig({
  base: './',   // la versión compilada funciona en cualquier carpeta de un servidor
  plugins: [react(), !process.env.VITEST && cloudflare()],   // las pruebas usan las salas sin Cloudflare
  test: {
    include: ['pruebas/**/*.prueba.{js,jsx}'],
  },
});
