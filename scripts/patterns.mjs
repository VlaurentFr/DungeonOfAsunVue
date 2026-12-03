// Inventaire des design patterns Vue du projet : quel fichier utilise quel pattern.
// Usage : npm run patterns   → écrit docs/inventaire-patterns.md
// Les explications de chaque pattern sont dans docs/patterns-vue.md (même identifiants).
import fs from 'node:fs'
import path from 'node:path'
import { parse } from '@vue/compiler-sfc'
import { PATTERNS, detecter, emplacement } from './patterns/detecter.mjs'

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const SRC = path.join(RACINE, 'src')
const SORTIE = path.join(RACINE, 'docs/inventaire-patterns.md')
const IGNORES = new Set(['__tests__', 'data', 'assets'])

const parcourir = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return IGNORES.has(e.name) ? [] : parcourir(p)
    return /\.(vue|ts|js)$/.test(e.name) && !/\.(spec|test)\.|\.d\.ts$/.test(e.name) ? [p] : []
  })

// 1. Analyse
const fichiers = parcourir(SRC)
  .map((abs) => {
    const chemin = path.relative(RACINE, abs).split(path.sep).join('/')
    const source = fs.readFileSync(abs, 'utf8')
    let entree = { chemin, script: source, template: '', scriptSetup: false }
    if (abs.endsWith('.vue')) {
      const { descriptor } = parse(source, { filename: abs })
      entree = {
        chemin,
        script: [descriptor.script?.content, descriptor.scriptSetup?.content].filter(Boolean).join('\n'),
        template: descriptor.template?.content ?? '',
        scriptSetup: Boolean(descriptor.scriptSetup)
      }
    }
    return { chemin, ...emplacement(chemin), patterns: detecter(entree) }
  })
  .sort((a, b) => a.chemin.localeCompare(b.chemin))

// 2. Rendu Markdown
const NOM = Object.fromEntries(PATTERNS.map((p) => [p.id, p.nom]))
const lien = (chemin) => `[${chemin.replace(/^src\//, '')}](../${chemin})`
const guide = (id) => `[${NOM[id]}](patterns-vue.md#${id})`
const parPattern = Object.fromEntries(PATTERNS.map((p) => [p.id, fichiers.filter((f) => f.patterns.includes(p.id))]))
const COUCHES = [
  ['app', 'app — démarrage, routeur, layouts'],
  ['pages', 'pages — une tranche par route'],
  ['widgets', 'widgets — blocs réutilisés par plusieurs pages'],
  ['features', 'features — actions de l’utilisateur'],
  ['entities', 'entities — objets métier'],
  ['shared', 'shared — outils et interface sans métier']
]

const l = []
l.push('# Inventaire des design patterns Vue')
l.push('')
l.push(`> Généré par \`npm run patterns\` le ${new Date().toLocaleDateString('fr-FR')} — **ne pas modifier à la main**.`)
l.push('> Explication de chaque pattern : [patterns-vue.md](patterns-vue.md).')
l.push('')
l.push(
  'La détection est heuristique : le script lit des indices dans le code (imports, macros, balises, emplacement FSD), il ne comprend pas l’intention. ' +
    'Les patterns « Conteneur » et « Présentation » en particulier sont une estimation : un composant est compté conteneur s’il va chercher lui-même données, route ou état.'
)
l.push('')
l.push(`${fichiers.length} fichiers analysés dans \`src/\` (hors tests, données JSON et images).`)
l.push('')
l.push('## Résumé')
l.push('')
for (const famille of [...new Set(PATTERNS.map((p) => p.famille))]) {
  l.push(`### ${famille}`)
  l.push('')
  l.push('| Pattern | Fichiers |')
  l.push('|---|---|')
  for (const p of PATTERNS.filter((x) => x.famille === famille)) {
    const n = parPattern[p.id].length
    l.push(`| ${guide(p.id)} | ${n ? `[${n}](#${p.id}-fichiers)` : 'aucun'} |`)
  }
  l.push('')
}

l.push('## Fichiers par pattern')
l.push('')
for (const p of PATTERNS) {
  const liste = parPattern[p.id]
  if (!liste.length) continue
  l.push(`<a id="${p.id}-fichiers"></a>`)
  l.push('')
  l.push(`### ${NOM[p.id]}`)
  l.push('')
  l.push(liste.map((f) => `- ${lien(f.chemin)}`).join('\n'))
  l.push('')
}

l.push('## Patterns par fichier')
l.push('')
for (const [couche, titre] of COUCHES) {
  const liste = fichiers.filter((f) => f.couche === couche)
  if (!liste.length) continue
  l.push(`### ${titre}`)
  l.push('')
  l.push('| Fichier | Patterns |')
  l.push('|---|---|')
  for (const f of liste) l.push(`| ${lien(f.chemin)} | ${f.patterns.map((id) => NOM[id]).join(', ') || '—'} |`)
  l.push('')
}
const horsCouche = fichiers.filter((f) => !f.couche)
if (horsCouche.length) {
  l.push('### Hors couches')
  l.push('')
  for (const f of horsCouche) l.push(`- ${lien(f.chemin)} : ${f.patterns.map((id) => NOM[id]).join(', ') || '—'}`)
  l.push('')
}

fs.mkdirSync(path.dirname(SORTIE), { recursive: true })
fs.writeFileSync(SORTIE, l.join('\n'))
const utilises = PATTERNS.filter((p) => parPattern[p.id].length).length
console.log(`${fichiers.length} fichiers, ${utilises}/${PATTERNS.length} patterns utilisés → ${path.relative(RACINE, SORTIE)}`)
