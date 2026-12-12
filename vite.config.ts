import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// Politique de sécurité du contenu, posée dans la page au build : GitHub Pages ne permet pas d'envoyer
// d'en-têtes HTTP. Elle n'autorise que le site, l'API, les polices Google et Font Awesome ;
// un script injecté par une faille ne pourrait ni s'exécuter ni envoyer de données ailleurs.
// (Absente en dev : le serveur de Vite injecte ses propres scripts et sa websocket.)
function securiteContenu(apiUrl: string): Plugin {
  const api = new URL(apiUrl).origin
  const politique = [
    "default-src 'self'",
    "script-src 'self' https://use.fontawesome.com",
    // styles en ligne : attributs :style de Vue et feuille injectée par Font Awesome
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    `connect-src 'self' ${api}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ')
  return {
    name: 'securite-contenu',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: politique },
        injectTo: 'head-prepend'
      },
      { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' } }
    ]
  }
}

// L'API visée par le build (mode production, celui de « npm run build ») ; même défaut que src/shared/api/client.ts
const apiUrl = loadEnv('production', process.cwd(), 'VITE_').VITE_API_URL || 'http://localhost:3000'

// https://vitejs.dev/config/
export default defineConfig({
  // <selectedcontent> (select personnalisable) est un élément natif, pas un composant
  plugins: [
    vue({ template: { compilerOptions: { isCustomElement: (t) => t === 'selectedcontent' } } }),
    tailwindcss(),
    securiteContenu(apiUrl)
  ],
  base: '/DungeonOfAsunVue/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
