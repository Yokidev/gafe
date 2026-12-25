import react from '@vitejs/plugin-react';
import {defineConfig} from 'vitest/config';

export default defineConfig({
  base: './',   // la versión compilada funciona en cualquier carpeta de un servidor
  plugins: [react()],
  test: {
    include: ['pruebas/**/*.prueba.{js,jsx}'],
  },
});
