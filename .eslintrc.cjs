/* eslint-env node */
require('@rushstack/eslint-patch/modern-module-resolution')

module.exports = {
  root: true,
  'extends': [
    'plugin:vue/vue3-essential',
    'eslint:recommended',
    '@vue/eslint-config-typescript',
    '@vue/eslint-config-prettier/skip-formatting'
  ],
  parserOptions: {
    ecmaVersion: 'latest'
  },
  overrides: [
    // Composants de base nommés comme dans shadcn-vue (Button, Dialog…)
    { files: ['src/shared/ui/**/*.vue'], rules: { 'vue/multi-word-component-names': 'off' } }
  ]
}
