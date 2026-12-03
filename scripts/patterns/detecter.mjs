// Détection des design patterns Vue utilisés par un fichier du projet.
// Heuristique : on lit des indices dans le code (imports, macros, balises, emplacement FSD),
// on ne comprend pas l'intention. Fonctions pures : la lecture des fichiers est dans scripts/patterns.mjs.
// Chaque identifiant correspond à une section de docs/patterns-vue.md.

/** Catalogue : identifiant → nom affiché et famille. L'ordre est celui des documents. */
export const PATTERNS = [
  // Organisation (emplacement dans l'architecture FSD)
  { id: 'page', nom: 'Page (composant de route)', famille: 'Organisation' },
  { id: 'layout', nom: 'Layout', famille: 'Organisation' },
  { id: 'api-publique', nom: 'API publique (index.ts)', famille: 'Organisation' },
  { id: 'api-croisee', nom: 'API croisée (@x)', famille: 'Organisation' },
  { id: 'config', nom: 'Configuration déclarative', famille: 'Organisation' },
  { id: 'routeur', nom: 'Routeur et routes paresseuses', famille: 'Organisation' },
  // Composants
  { id: 'script-setup', nom: 'Composition API (`<script setup>`)', famille: 'Composants' },
  { id: 'options-api', nom: 'Options API', famille: 'Composants' },
  { id: 'props', nom: 'Props (données descendantes)', famille: 'Composants' },
  { id: 'evenements', nom: 'Événements émis (remontée)', famille: 'Composants' },
  { id: 'v-model-composant', nom: 'v-model sur un composant', famille: 'Composants' },
  { id: 'slot', nom: 'Slots (contenu injecté)', famille: 'Composants' },
  { id: 'slot-a-portee', nom: 'Slots à portée (scoped slots)', famille: 'Composants' },
  { id: 'composant-dynamique', nom: 'Composant dynamique / registre', famille: 'Composants' },
  { id: 'composant-asynchrone', nom: 'Composant asynchrone', famille: 'Composants' },
  { id: 'provide-inject', nom: 'Provide / Inject', famille: 'Composants' },
  { id: 'teleport', nom: 'Teleport', famille: 'Composants' },
  { id: 'conteneur', nom: 'Conteneur (smart component)', famille: 'Composants' },
  { id: 'presentation', nom: 'Présentation (dumb component)', famille: 'Composants' },
  // Réactivité
  { id: 'computed', nom: 'Valeurs calculées (computed)', famille: 'Réactivité' },
  { id: 'watch', nom: 'Observateurs (watch)', famille: 'Réactivité' },
  { id: 'cycle-de-vie', nom: 'Hooks de cycle de vie', famille: 'Réactivité' },
  // Logique et données
  { id: 'composable', nom: 'Composable (useXxx)', famille: 'Logique et données' },
  { id: 'etat-partage', nom: 'État partagé au niveau du module', famille: 'Logique et données' },
  { id: 'persistance', nom: 'Adaptateur de persistance (localStorage)', famille: 'Logique et données' },
  { id: 'depot', nom: 'Dépôt de données (repository)', famille: 'Logique et données' },
  { id: 'logique-pure', nom: 'Logique pure (fonctions sans Vue)', famille: 'Logique et données' }
]

const COUCHES = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']

/** Couche et tranche FSD d'un chemin relatif à la racine (« src/entities/monstre/… ») */
export function emplacement(chemin) {
  const parts = chemin.replace(/\\/g, '/').replace(/^src\//, '').split('/')
  const couche = COUCHES.includes(parts[0]) ? parts[0] : ''
  const tranche = couche && couche !== 'app' && parts.length > 2 ? parts[1] : ''
  return { couche, tranche }
}

// Indices qu'un composant gère un état ou dépend de l'extérieur (route, stockage, dépôt).
// Lire un JSON de règles statique ne compte pas : c'est une donnée de référence, pas un état.
const SIGNES_CONTENEUR = [
  /\buseRoute\(|\buseRouter\(/,
  /\buse[A-Z]\w*\(/, // un composable (useStorage, useViewArticle, useFiltresBestiaire…)
  /import\.meta\.glob/,
  /\b(charger|trouver)[A-Z]\w*\(/, // dépôt d'une entité
  /\blocalStorage\b/,
  /\btoast\./
]
// Macros et hooks de Vue qui ressemblent à use… mais ne sont pas des composables
const PAS_COMPOSABLE = /\buse(Attrs|Slots|CssModule|Id|TemplateRef)\(/g

/**
 * @param {{ chemin: string, script: string, template: string, scriptSetup: boolean }} f
 *   script : contenu des blocs <script> (ou du fichier .ts/.js) ; template : bloc <template> (vide hors .vue)
 * @returns {string[]} identifiants de PATTERNS, dans l'ordre du catalogue
 */
export function detecter({ chemin, script = '', template = '', scriptSetup = false }) {
  const p = chemin.replace(/\\/g, '/')
  const vue = p.endsWith('.vue')
  const trouves = new Set()
  const a = (id, cond) => cond && trouves.add(id)
  const importeVue = /from ['"]vue['"]/.test(script)

  // Organisation
  a('page', /\/pages\/[^/]+\/ui\/\w+Page\.vue$/.test(p))
  a('layout', /\/layouts\//.test(p))
  a('api-publique', /\/index\.ts$/.test(p) && /^\s*export\s/m.test(script) && !/function|=>/.test(script))
  a('api-croisee', /\/@x\//.test(p))
  a('config', /\/config\//.test(p))
  a('routeur', /\/app\/router\//.test(p))

  if (vue) {
    a('script-setup', scriptSetup)
    a('options-api', /export default\s*(defineComponent\()?\s*\{[\s\S]*\b(data|methods|computed)\s*[(:]/.test(script))
    a('props', /\bdefineProps\b/.test(script))
    a('evenements', /\bdefineEmits\b/.test(script) || /\$emit\(/.test(template))
    // v-model simple (modelValue) ou nommé (v-model:titre) : une prop et son événement update:prop
    const modeles = [...script.matchAll(/['"]update:(\w+)['"]/g)].map((m) => m[1])
    a(
      'v-model-composant',
      /\bdefineModel\s*[<(]/.test(script) || modeles.some((nom) => new RegExp(`\\b${nom}\\??\\s*:`).test(script))
    )
    a('slot', /<slot\b/.test(template))
    // un slot qui transmet des données à son parent : attribut lié autre que name
    a('slot-a-portee', /<slot\b[^>]*\s(:|v-bind)(?!name\b)[\w-]*=/.test(template))
    a('composant-dynamique', /<component\b[^>]*\s(:is|v-bind:is)=/.test(template))
    a('teleport', /<Teleport\b/i.test(template))
  }
  a('composant-asynchrone', /\bdefineAsyncComponent\b/.test(script))
  a('provide-inject', /\b(provide|inject)\(/.test(script))

  // Réactivité
  a('computed', /\bcomputed\(/.test(script))
  a('watch', /\b(watch|watchEffect)\(/.test(script))
  a('cycle-de-vie', /\bon(Before)?(Mount|Unmount|Update)(ed)?\(/.test(script))

  // Logique et données
  const exporteUse = /export\s+(const|function)\s+use[A-Z]|export\s*\{[^}]*\buse[A-Z]/.test(script)
  a('composable', !vue && exporteUse && importeVue)
  // ref / reactive / useStorage déclarés hors de toute fonction : partagés par tous ceux qui importent le module
  a('etat-partage', !vue && /^(export\s+)?const\s+\w+\s*=\s*(ref|reactive|shallowRef|useStorage)\b/m.test(script))
  a('persistance', /\buseStorage\b|\blocalStorage\b/.test(script))
  a('depot', !vue && /\/api\//.test(p) && (/import\.meta\.glob/.test(script) || /from ['"]@\/data\//.test(script)))
  a(
    'logique-pure',
    !vue && !importeVue && !/\/api\/|\/index\.ts$|\/@x\/|\/router\//.test(p) && /export\s+(const|function)/.test(script)
  )

  // Rôle d'un composant : conteneur s'il va chercher données ou état, présentation sinon
  if (vue && !trouves.has('page') && !trouves.has('layout')) {
    const sansMacros = script.replace(PAS_COMPOSABLE, '')
    const conteneur = SIGNES_CONTENEUR.some((r) => r.test(sansMacros))
    a('conteneur', conteneur)
    a('presentation', !conteneur)
  }

  return PATTERNS.map((x) => x.id).filter((id) => trouves.has(id))
}
