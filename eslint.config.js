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

export default defineConfig([
  globalIgnores(['dist']),
  js.configs.recommended,
  hooks.configs.flat.recommended,
  {
    languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}},
    rules: {'no-empty': ['error', {allowEmptyCatch: true}]},
  },
  {files: ['src/!(nucleo)/**', 'src/*', 'pruebas/**'], languageOptions: {globals: globals.browser}},
  soloReglas,
]);
