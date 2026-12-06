// Génère les articles du wiki depuis le coffre Obsidian.
// Usage : npm run articles            (écrit les JSON et l'index)
//         npm run articles -- --essai (n'écrit rien, affiche le bilan)
// Le bestiaire (type monstre) n'est jamais touché.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { convertir, lireFrontmatter, TYPES } from './obsidian/convertir.mjs'
import { convertirLivre } from './obsidian/livre.mjs'

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const COFFRE = path.join(RACINE, 'data_sources/asun_universe')
const ARTICLES = path.join(RACINE, 'src/data/articles')
const INDEX = path.join(RACINE, 'src/data/articles_index.json')
const LIVRES = path.join(RACINE, 'src/data/livres')
const LIVRES_INDEX = path.join(RACINE, 'src/data/livres_index.json')
const IMAGES = path.join(RACINE, 'src/assets/images')
const ESSAI = process.argv.includes('--essai')
const IGNORES = ['_archives', '.obsidian', '08 - Campagnes']
const MAX_LIENS = 8
const NFC = (s) => s.normalize('NFC')

const parcourir = (dir, filtre) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return IGNORES.includes(e.name) ? [] : parcourir(p, filtre)
    return filtre(e.name) ? [p] : []
  })

// 1. Notes candidates
const notes = parcourir(COFFRE, (n) => n.endsWith('.md')).map((chemin) => {
  const md = fs.readFileSync(chemin, 'utf8')
  const { fm } = lireFrontmatter(md)
  return { chemin, md, fm, nom: NFC(path.basename(chemin, '.md')), type: TYPES[fm.type] }
})
const publiables = notes.filter((n) => n.type && n.fm.publier === true && !/^à définir/i.test(NFC(String(n.fm.statut ?? ''))))

// 2. Identifiants stables : site-id existant, sinon le suivant libre (écrit dans la note)
const nouveauxIds = []
for (const t of Object.values(TYPES)) {
  const duType = publiables.filter((n) => n.type === t)
  const pris = new Set()
  for (const n of duType) {
    if (Number.isInteger(n.fm['site-id']) && !pris.has(n.fm['site-id'])) pris.add((n.id = n.fm['site-id']))
    else if (n.fm['site-id'] !== undefined) console.warn(`⚠ ${n.nom} : site-id ${n.fm['site-id']} déjà pris, un nouveau sera attribué`)
  }
  let suivant = Math.max(0, ...pris) + 1
  for (const n of duType.filter((x) => x.id === undefined)) {
    n.id = suivant++
    nouveauxIds.push(n)
  }
}
const parNom = new Map(publiables.map((n) => [n.nom, n]))
const lien = (nom) => {
  const n = nom && parNom.get(NFC(nom))
  return n && !n.fm.wip ? { type: n.type.site, id: n.id } : null
}

// 3. Conversion
const images = new Set(parcourir(IMAGES, () => true).map((p) => NFC(path.basename(p))))
const index = JSON.parse(fs.readFileSync(INDEX, 'utf8'))
const typesGeres = new Set(Object.values(TYPES).map((t) => t.site))
const entrees = index.filter((a) => !typesGeres.has(a.type))
const fichiers = new Map() // chemin JSON → contenu
const bilan = []

for (const n of publiables) {
  const { article, presentation, liens, avertissements } = convertir(n.md, { lien })
  const titre = n.fm.titre || n.nom
  const image = n.fm.banniere || n.fm.image || ''
  for (const img of [n.fm.image, n.fm.banniere]) if (img && !images.has(NFC(img))) avertissements.push(`image introuvable : ${img}`)
  const description = presentation[0] ?? article.sections.find((s) => s.type === 'text')?.content?.[0] ?? ''
  if (!description) avertissements.push('pas de présentation')
  entrees.push({ id: n.id, type: n.type.site, title: titre, description, image, ...(n.fm.zone ? { area: n.fm.zone } : {}), url: n.type.url })
  if (n.fm.wip) { bilan.push({ n, avertissements }); continue }
  article.link_articles = [...new Set(liens.map(lien).filter((l) => l && !(l.type === n.type.site && l.id === n.id)).map(JSON.stringify))]
    .slice(0, MAX_LIENS).map((s) => JSON.parse(s))
  fichiers.set(path.join(ARTICLES, n.type.dossier, `article_${n.id}.json`), article)
  bilan.push({ n, avertissements })
}

// 3 bis. Bibliothèque d'Eone : les livres (type: livre) ont leur propre dossier et leur propre index
const livres = notes.filter((n) => n.fm.type === 'livre' && n.fm.publier === true)
{
  const pris = new Set()
  for (const n of livres) if (Number.isInteger(n.fm['site-id']) && !pris.has(n.fm['site-id'])) pris.add((n.id = n.fm['site-id']))
  let suivant = Math.max(0, ...pris) + 1
  for (const n of livres.filter((x) => x.id === undefined)) {
    n.id = suivant++
    nouveauxIds.push(n)
  }
}
const indexLivres = []
for (const n of livres) {
  const { livre, resume, avertissements } = convertirLivre(n.md, { lien })
  fichiers.set(path.join(LIVRES, `livre_${n.id}.json`), livre)
  indexLivres.push({ id: n.id, titre: livre.titre, auteur: livre.auteur.nom, date: livre.date, lieu: livre.lieu, fiabilite: livre.fiabilite, resume })
  bilan.push({ n, avertissements })
}

// 4. Anciens JSON des types gérés qui ne correspondent plus à aucune note
const obsoletes = Object.values(TYPES).flatMap((t) => {
  const dir = path.join(ARTICLES, t.dossier)
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((f) => /^article_.*\.json$/.test(f)).map((f) => path.join(dir, f)).filter((p) => !fichiers.has(p))
})
if (fs.existsSync(LIVRES))
  obsoletes.push(...fs.readdirSync(LIVRES).filter((f) => /^livre_.*\.json$/.test(f)).map((f) => path.join(LIVRES, f)).filter((p) => !fichiers.has(p)))

// 5. Écriture
const ordre = (a, b) => a.type.localeCompare(b.type) || a.id - b.id
if (!ESSAI) {
  for (const [p, a] of fichiers) {
    fs.mkdirSync(path.dirname(p), { recursive: true })
    fs.writeFileSync(p, JSON.stringify(a, null, 2) + '\n')
  }
  for (const p of obsoletes) fs.rmSync(p)
  fs.writeFileSync(INDEX, JSON.stringify(entrees.sort(ordre), null, 2) + '\n')
  fs.writeFileSync(LIVRES_INDEX, JSON.stringify(indexLivres.sort((a, b) => a.id - b.id), null, 2) + '\n')
  // L'identifiant attribué est noté dans la note, pour que l'adresse de l'article ne change plus
  for (const n of nouveauxIds) {
    const md = n.md.replace(/^(---\r?\n[\s\S]*?)(\r?\n---)/, `$1\nsite-id: ${n.id}$2`)
    fs.writeFileSync(n.chemin, md)
  }
}

// 6. Bilan
const parType = {}
for (const { n } of bilan) parType[n.type?.site ?? 'livre'] = (parType[n.type?.site ?? 'livre'] ?? 0) + 1
console.log(`${ESSAI ? '[ESSAI] ' : ''}${bilan.length} articles : ${Object.entries(parType).map(([t, c]) => `${t} ${c}`).join(', ')}`)
if (nouveauxIds.length) console.log(`Nouveaux identifiants : ${nouveauxIds.map((n) => `${n.nom} → ${n.type?.site ?? 'livre'} ${n.id}`).join(' ; ')}`)
if (obsoletes.length) console.log(`Supprimés (plus de note correspondante) : ${obsoletes.map((p) => path.relative(path.join(RACINE, 'src/data'), p)).join(', ')}`)
for (const { n, avertissements } of bilan) if (avertissements.length) console.log(`⚠ ${n.nom}\n   - ${avertissements.join('\n   - ')}`)
const ignorees = notes.filter((n) => n.type && !publiables.includes(n))
if (ignorees.length) console.log(`Non publiées (publier: false ou statut à définir) : ${ignorees.length}`)
