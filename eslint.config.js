const js = require('@eslint/js')
const globals = require('globals')

module.exports = [
  {
    ignores: ['node_modules/**', 'dist/**', 'coverage/**', '.nyc_output/**', 'UI/**'],
  },
  js.configs.recommended,
  {
    // API server and its tests (ES modules compiled by Babel)
    files: ['server/**/*.js', 'swagger.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^(req|res|next|err|done)$', caughtErrors: 'none' }],
      eqeqeq: ['error', 'smart'],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
  {
    files: ['server/test/**/*.js'],
    languageOptions: {
      globals: { ...globals.mocha },
    },
  },
  {
    // React frontend sources (JSX)
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser },
    },
    rules: {
      // Core no-unused-vars does not see JSX usage, so a component used only
      // as <Component /> would be reported as unused.
      'no-unused-vars': 'off',
    },
  },
  {
    // CommonJS config files
    files: ['*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
  },
]
