import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import {defineConfig, globalIgnores} from 'eslint/config';

// El núcleo son reglas puras: ni React, ni navegador, ni las demás capas
const soloReglas = {
  files: ['src/nucleo/**'],
  languageOptions: {globals: globals['shared-node-browser']},
  rules: {
    'no-restricted-imports': ['error', {patterns: ['react*', '../*']}],
    'no-restricted-globals': ['error', 'setTimeout', 'setInterval', 'console', 'fetch'],
  },
};

// Las salas usan las reglas y el protocolo, pero no saben nada de la interfaz. sala.js, además, no conoce Cloudflare ni la hora
const soloServidor = {
  files: ['servidor/**'],
  languageOptions: {globals: globals.serviceworker},
  rules: {'no-restricted-imports': ['error', {patterns: ['react*', '**/componentes/**', '**/aplicacion/**', '**/animaciones/**', '**/sonido/**']}]},
};
const salaPura = {
  files: ['servidor/sala.js'],
  languageOptions: {globals: globals['shared-node-browser']},
  rules: {'no-restricted-globals': ['error', 'setTimeout', 'setInterval', 'console', 'fetch', 'Date', 'crypto']},
};

export default defineConfig([
  globalIgnores(['dist', '.wrangler', '.cloudflare']),
  js.configs.recommended,
  hooks.configs.flat.recommended,
  {
    languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}},
    rules: {'no-empty': ['error', {allowEmptyCatch: true}]},
  },
  {files: ['src/!(nucleo)/**', 'src/*', 'pruebas/**'], languageOptions: {globals: globals.browser}},
  {files: ['*.config.js'], languageOptions: {globals: globals.node}},
  soloReglas,
  soloServidor,
  salaPura,
  {files: ['servidor/SalaDurable.js'], languageOptions: {globals: {WebSocketPair: 'readonly', WebSocketRequestResponsePair: 'readonly'}}},
]);
