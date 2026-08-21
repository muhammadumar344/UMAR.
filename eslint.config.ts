import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**'],
  },
  js.configs.recommended,
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommendedTypeChecked,
  {
    name: 'app/rules',
    rules: {
      // Spec 64: `any` is not allowed without a deliberate justification.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'vue/multi-word-component-names': 'off',
      // Optional props are typed `prop?: T` and are correctly `undefined` when
      // omitted. Forcing a default would only add noise.
      'vue/require-default-prop': 'off',
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/define-macros-order': ['error', { order: ['defineProps', 'defineEmits'] }],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    name: 'app/i18n-composer',
    files: [
      'src/**/*.vue',
      'src/shared/lib/useLocalizedList.ts',
      'src/shared/lib/useProjectContent.ts',
    ],
    rules: {
      // vue-i18n's `useI18n()` returns pre-bound functions (t / tm / rt), so
      // destructuring them is the documented usage, not an unbound-this hazard.
      '@typescript-eslint/unbound-method': 'off',
    },
  },
  {
    name: 'app/service-layer',
    files: ['src/shared/api/**/*.ts'],
    rules: {
      // Service methods are async by contract, not by implementation. They model
      // the future REST endpoints (spec 41/54), so the signatures must not change
      // when localStorage is swapped for the network.
      '@typescript-eslint/require-await': 'off',
    },
  },
  skipFormatting,
)
