import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'

// https://vitejs.dev/config/
export default defineConfig({
  // <selectedcontent> (select personnalisable) est un élément natif, pas un composant
  plugins: [vue({ template: { compilerOptions: { isCustomElement: (t) => t === 'selectedcontent' } } }), vueJsx()],
  base: '/DungeonOfAsunVue/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
