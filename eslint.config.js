import { defineConfig } from 'eslint/config'
import * as config from '@lvce-editor/eslint-config'

export default defineConfig([
  ...config.default,
  {
    rules: {
      'no-console': 'off',
      'no-restricted-syntax': 'off',
    },
  },
  {
    // The root "overrides" pins @playwright/test to 1.60.0 because
    // @lvce-editor/test-with-playwright-worker (via test-with-playwright ^12) pins 1.57.0,
    // which is not compatible with Node 26 (see #141).
    files: ['package.json'],
    rules: {
      'eslint-config/no-overrides': 'off',
    },
  },
])
