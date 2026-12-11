import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'dist-ssr/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
      'eslint.config.js',
      'public/theme-init.js',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ['src/**/*.ts', 'src/**/*.tsx', 'e2e/**/*.ts', '*.config.ts'],
  })),
  {
    files: ['src/**/*.ts', 'src/**/*.tsx', 'e2e/**/*.ts', '*.config.ts'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.strict.rules,
      'react/no-danger': 'error',
      eqeqeq: ['error', 'always'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-expect-error': 'allow-with-description' },
      ],
    },
  },
  {
    files: ['src/features/**', 'src/app/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/admin/**', '@/admin/**'],
              message: 'Public app and feature modules must never import from src/admin.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/admin/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/features/**', '**/app/**', '../api/**', '**/src/api/**', '**/context/**'],
              message:
                'Admin portal may only import from components/ui, lib, styles, and its own folder.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    ignores: ['src/**/*.test.*', 'src/test/**'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message: 'Use src/api/ (or src/admin/api/) instead of calling fetch directly.',
        },
        {
          name: 'localStorage',
          message: 'Use src/lib/storage.ts instead of accessing localStorage directly.',
        },
        {
          name: 'sessionStorage',
          message: 'Use src/lib/storage.ts instead of accessing sessionStorage directly.',
        },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'window',
          property: 'fetch',
          message: 'Use src/api/ (or src/admin/api/) instead of calling window.fetch directly.',
        },
        {
          object: 'window',
          property: 'localStorage',
          message: 'Use src/lib/storage.ts instead of accessing localStorage directly.',
        },
        {
          object: 'window',
          property: 'sessionStorage',
          message: 'Use src/lib/storage.ts instead of accessing sessionStorage directly.',
        },
      ],
    },
  },
  {
    files: ['src/api/**/*.ts', 'src/admin/api/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'localStorage',
          message: 'Use src/lib/storage.ts instead of accessing localStorage directly.',
        },
        {
          name: 'sessionStorage',
          message: 'Use src/lib/storage.ts instead of accessing sessionStorage directly.',
        },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'window',
          property: 'localStorage',
          message: 'Use src/lib/storage.ts instead of accessing localStorage directly.',
        },
        {
          object: 'window',
          property: 'sessionStorage',
          message: 'Use src/lib/storage.ts instead of accessing sessionStorage directly.',
        },
      ],
    },
  },
  {
    files: ['src/lib/storage.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message: 'Use src/api/ (or src/admin/api/) instead of calling fetch directly.',
        },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'window',
          property: 'fetch',
          message: 'Use src/api/ (or src/admin/api/) instead of calling window.fetch directly.',
        },
      ],
    },
  },
  {
    files: ['e2e/**/*.ts'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      'react-hooks/rules-of-hooks': 'off',
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: globals.node,
    },
  },
);
