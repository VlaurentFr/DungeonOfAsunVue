// Bestiaire : génère les fiches de créatures du site depuis le coffre Obsidian (notes « type: creature »).
// Usage : npm run creatures                  (notes → JSON et index)
//         npm run creatures -- --essai       (n'écrit rien, affiche le bilan)
//         npm run creatures -- --exporter    (JSON → notes, pour les créatures qui n'ont pas encore de note ; n'écrase rien)
// Format d'une note : voir scripts/obsidian/creature.mjs (versNote).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { lireFrontmatter } from './obsidian/convertir.mjs'
import { depuisNote, versNote } from './obsidian/creature.mjs'

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const COFFRE = path.join(RACINE, 'data_sources/asun_universe')
const BESTIAIRE = path.join(COFFRE, '10 - Bestiaire')
const MONSTRES = path.join(RACINE, 'src/data/articles/monstre')
const INDEX = path.join(RACINE, 'src/data/articles_index.json')
const IMAGES = path.join(RACINE, 'src/assets/images')
const ESSAI = process.argv.includes('--essai')
const IGNORES = ['_archives', '.obsidian']
const NFC = (s) => s.normalize('NFC')
const URL_MONSTRE = '/wiki-monstre'

const parcourir = (dir, filtre) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return IGNORES.includes(e.name) ? [] : parcourir(p, filtre)
    return filtre(e.name) ? [p] : []
  })

const index = JSON.parse(fs.readFileSync(INDEX, 'utf8'))
const notes = parcourir(COFFRE, (n) => n.endsWith('.md'))
  .map((chemin) => ({ chemin, md: fs.readFileSync(chemin, 'utf8') }))
  .map((n) => ({ ...n, fm: lireFrontmatter(n.md).fm, nom: NFC(path.basename(n.chemin, '.md')) }))
  .filter((n) => n.fm.type === 'creature')

if (process.argv.includes('--exporter')) exporter()
else importer()

// ---------- JSON → notes ----------
function exporter() {
  const dejaNotees = new Set(notes.map((n) => n.fm['site-id']))
  const titreDe = (l) => {
    const [type, id] = typeof l === 'number' ? ['monstre', l] : [l.type, l.id]
    return index.find((a) => a.type === type && a.id === id)?.title ?? null
  }
  const crees = []
  for (const e of index.filter((a) => a.type === 'monstre' && !dejaNotees.has(a.id))) {
    const fichier = path.join(MONSTRES, `article_${e.id}.json`)
    if (!fs.existsSync(fichier)) { console.warn(`⚠ ${e.title} : ${path.basename(fichier)} introuvable`); continue }
    const a = JSON.parse(fs.readFileSync(fichier, 'utf8'))
    const groupe = a.infos.find((i) => i.label === 'Groupe')?.value || 'Autres'
    const nomFichier = e.title.replace(/[\\/:*?"<>|]/g, '-')
    const chemin = path.join(BESTIAIRE, groupe, `${nomFichier}.md`)
    if (fs.existsSync(chemin)) { console.warn(`⚠ ${path.relative(COFFRE, chemin)} existe déjà sans site-id ${e.id} : ignoré`); continue }
    crees.push(chemin)
    if (ESSAI) continue
    fs.mkdirSync(path.dirname(chemin), { recursive: true })
    fs.writeFileSync(chemin, versNote(a, e, titreDe))
  }
  console.log(`${ESSAI ? '[ESSAI] ' : ''}${crees.length} notes créées dans ${path.relative(RACINE, BESTIAIRE)}`)
}

// ---------- notes → JSON ----------
function importer() {
  const publiables = notes.filter((n) => n.fm.publier !== false)
  // Identifiants stables : site-id de la note, sinon le suivant libre (écrit dans la note)
  const pris = new Set(index.filter((a) => a.type === 'monstre').map((a) => a.id))
  const ids = new Set()
  const nouveaux = []
  for (const n of publiables) {
    const id = n.fm['site-id']
    if (Number.isInteger(id) && !ids.has(id)) ids.add((n.id = id))
    else if (id !== undefined) console.warn(`⚠ ${n.nom} : site-id ${id} déjà pris, un nouveau sera attribué`)
  }
  let suivant = Math.max(0, ...pris, ...ids) + 1
  for (const n of publiables.filter((x) => x.id === undefined)) nouveaux.push(Object.assign(n, { id: suivant++ }))

  const parTitre = new Map(index.map((a) => [NFC(a.title), { type: a.type, id: a.id }]))
  for (const n of publiables) parTitre.set(NFC(n.fm.titre || n.nom), { type: 'monstre', id: n.id })
  const lien = (nom) => parTitre.get(NFC(nom)) ?? null
  const images = new Set(parcourir(IMAGES, () => true).map((p) => NFC(path.basename(p))))

  const fichiers = new Map()
  const entrees = new Map()
  const bilan = []
  for (const n of publiables) {
    const { article, avertissements } = depuisNote(n.md, { lien })
    if (article.image && !images.has(NFC(article.image))) avertissements.push(`image introuvable : ${article.image}`)
    article.link_articles = article.link_articles.filter((l) => l !== n.id) // pas de lien vers soi-même
    fichiers.set(path.join(MONSTRES, `article_${n.id}.json`), article)
    entrees.set(n.id, { id: n.id, type: 'monstre', title: n.fm.titre || n.nom, description: article.presentation[0] ?? '', image: article.image, url: URL_MONSTRE })
    bilan.push({ n, avertissements })
  }
  // Une créature encore sans note garde son JSON et son entrée d'index : rien n'est supprimé
  const sansNote = index.filter((a) => a.type === 'monstre' && !entrees.has(a.id))
  const nouvelIndex = [...index.filter((a) => a.type !== 'monstre'), ...sansNote, ...entrees.values()]
    .sort((a, b) => a.type.localeCompare(b.type) || a.id - b.id)

  if (!ESSAI) {
    for (const [p, a] of fichiers) fs.writeFileSync(p, JSON.stringify(a, null, 2) + '\n')
    fs.writeFileSync(INDEX, JSON.stringify(nouvelIndex, null, 2) + '\n')
    for (const n of nouveaux) fs.writeFileSync(n.chemin, n.md.replace(/^(---\r?\n[\s\S]*?)(\r?\n---)/, `$1\nsite-id: ${n.id}$2`))
  }

  console.log(`${ESSAI ? '[ESSAI] ' : ''}${bilan.length} créatures générées`)
  if (nouveaux.length) console.log(`Nouveaux identifiants : ${nouveaux.map((n) => `${n.nom} → ${n.id}`).join(' ; ')}`)
  if (sansNote.length) console.log(`Sans note (JSON conservé tel quel) : ${sansNote.map((a) => a.title).join(', ')}`)
  for (const { n, avertissements } of bilan) if (avertissements.length) console.log(`⚠ ${n.nom}\n   - ${avertissements.join('\n   - ')}`)
}
