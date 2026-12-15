// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const fullZod = { name: 'zod', message: "Import from 'zod/mini': the full build cannot be tree-shaken." };

module.exports = defineConfig([
  {
    ignores: ['dist/', '.angular/', 'locales/', 'src/app/core/http/api-types.ts'],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strict,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: __dirname },
    },
    rules: {
      '@typescript-eslint/no-deprecated': 'error',
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'ds', style: 'camelCase' }],
      '@angular-eslint/component-selector': ['error', [
        { type: 'element', prefix: 'ds', style: 'kebab-case' },
        { type: 'attribute', prefix: 'ds', style: 'camelCase' },
      ]],
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-standalone': 'error',
      '@angular-eslint/no-async-lifecycle-method': 'error',
      '@angular-eslint/consistent-component-styles': 'error',
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-restricted-imports': ['error', {
        paths: [fullZod],
      }],
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true, allowStaticOnly: true }],
      'max-classes-per-file': ['error', 1],
      'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program > FunctionDeclaration, ExportNamedDeclaration > FunctionDeclaration',
          message: 'Behaviour lives in a class: no module-level functions.',
        },
        {
          selector: 'Literal[regex]',
          message: 'No regular expressions: validate with zod or plain string rules.',
        },
      ],
    },
  },
  {
    files: ['src/app/features/*/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        paths: [fullZod],
        patterns: [
          { group: ['@features/*/*', '!@features/environments/console', '../../*/**'], message: 'Another area is reached only through its public index, @features/<area>.' },
        ],
      }],
    },
  },
  {
    files: ['src/app/features/*/ui/**/*.ts', 'src/app/shared/ui/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        paths: [fullZod],
        patterns: [
          { group: ['**/data/**', '@tanstack/*', '@angular/common/http'], message: 'A ui component only draws: it receives data and emits events.' },
          { group: ['@features/*/*', '../../*/**'], message: 'Another area is reached only through its public index, @features/<area>.' },
        ],
      }],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
    },
  },
]);
