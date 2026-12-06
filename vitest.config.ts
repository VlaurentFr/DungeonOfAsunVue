import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      // api/ a ses propres tests (node --test), lancés par « npm test » dans api/
      exclude: [...configDefaults.exclude, 'e2e/*', 'api/**'],
      root: fileURLToPath(new URL('./', import.meta.url))
    }
  })
)
