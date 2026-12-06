// Fiche de créature : note Obsidian ⇄ JSON du bestiaire (src/data/articles/monstre).
// Fonctions pures : la lecture/écriture des fichiers est dans scripts/creatures.mjs.
import { blocs, lireFrontmatter, texte } from './convertir.mjs'

const NFC = (s) => s.normalize('NFC')
const GRIS = '#a3a9b1'
// Les couleurs ne sont pas écrites dans la note : elles viennent de l'intitulé
const CARTES = { Habitat: ['Où', '#e8553d'], Comportement: ['Comment', '#c2660a'], 'Signes de présence': ['Indices', '#6f9fd8'] }
const FORCES = { Faiblesses: '#c2660a', Résistances: '#6f9fd8', Immunités: GRIS }
const CAPACITES = { Action: '#34D399', Attaque: '#e8553d', Invocation: '#e8553d', Passive: '#6f9fd8', Réaction: '#c2660a' }
export const RARETES = { Commun: '#5fb37c', 'Peu commun': '#6f9fd8', Rare: '#c2660a', 'Très rare': '#e8553d', Légendaire: '#e8553d', Variable: '#5fb37c' }
const ATTRIBUTS = ['for', 'agi', 'int', 'cha']
const MILIEUX = 'Milieux (filtre)'
const SEP = ' ; '

// ---------- JSON → note ----------
// titreDe(lien) → titre de l'article lié (pour écrire [[…]]), ou null
export function versNote(a, { id, title }, titreDe = () => null) {
  const [cartes, forces, capacites, butin, conseil, secret] = a.sections
  const liste = (items) => items.map((l) => `- ${l}`).join('\n')
  const liens = a.link_articles.map(titreDe).filter(Boolean)
  return `---
type: creature
titre: ${title}
surnom: ${a.surname}
image: ${a.image}
menace: ${a.menace}
role: ${a.role}
template: ${a.template}
pv: ${a.pv}
${ATTRIBUTS.map((k) => `${k}: ${a.attributs[k]}`).join('\n')}
attaque-bonus: ${a.attaque.bonus}
attaque-degats: ${a.attaque.degats}
etiquettes: ${a.tags.join(SEP)}
publier: true
site-id: ${id}
tags: [asun/creature]
---
# ${title}

> [!citation] ${a.citation_author}
> ${a.citation}

> [!fiche]
${a.infos.map((i) => `> - ${i.label} : ${i.value}`).join('\n')}
> - ${MILIEUX} : ${a.habitats.join(SEP)}

## Présentation
${a.presentation.join('\n\n')}

## Habitat et comportement
${liste(cartes.content.map((c) => `**${c.title}** : ${c.content}`))}

## Forces et faiblesses
${liste(forces.content.map((c) => `**${c.headline}** : ${c.content}`))}

## Capacités
${liste(capacites.content.map((c) => `**${c.headline} — ${c.title}** : ${c.content}`))}

## Butin et dépouilles
${liste(butin.content.map((c) => `**${c.title}** (${c.kind}, ${c.rarity}, ${c.rate}) : ${c.content}`))}

## Conseil de chasseur
${conseil.content}

## Secrets
> [!secret]
> ${secret.content}
${liens.length ? `\n## Articles liés\n${liste(liens.map((t) => `[[${t}]]`))}\n` : ''}`
}

// ---------- note → JSON ----------
// lien(nom) → { type, id } si l'article existe, sinon null
export function depuisNote(md, { lien = () => null } = {}) {
  const { fm, corps } = lireFrontmatter(md)
  const avertissements = []
  const avertir = (m) => avertissements.push(m)
  const ctx = { liens: [] }
  const T = (s) => texte(s, ctx)
  const num = (k) => {
    const n = Number(fm[k])
    if (fm[k] === undefined || fm[k] === '' || Number.isNaN(n)) avertir(`frontmatter : « ${k} » manquant ou non numérique`)
    return n
  }
  const couleur = (table, cle, quoi) => table[cle] ?? (avertir(`${quoi} inconnu « ${cle} » (couleur grise)`), GRIS)

  const parTitre = {}
  let citation = null, fiche = [], secret = '', titre = null
  for (const b of blocs(corps)) {
    if (b.kind === 'titre') { titre = NFC(b.texte); parTitre[titre] ??= []; continue }
    if (b.kind === 'callout' && b.type === 'citation') citation = b
    else if (b.kind === 'callout' && b.type === 'fiche') fiche = b.lignes
    else if (b.kind === 'callout' && b.type === 'secret') secret = texte(b.lignes.join(' '), { liens: [] }) // un secret ne nourrit pas « À lire aussi », qui est public
    else if (titre) parTitre[titre].push(b)
  }
  const paras = (t) => (parTitre[t] ?? []).filter((b) => b.kind === 'para').map((b) => T(b.texte))
  // « - **Intitulé** (détails) : texte »
  const items = (t) => (parTitre[t] ?? []).flatMap((b) => (b.kind === 'liste' ? b.items : [])).map((l) => {
    const m = l.match(/^\*\*(.+?)\*\*\s*(?:\(([^)]*)\))?\s*:\s*(.*)$/)
    if (!m) { avertir(`${t} : ligne ignorée « ${l} »`); return null }
    return { nom: NFC(m[1].trim()), details: m[2], texte: T(m[3]) }
  }).filter(Boolean)
  if (!parTitre['Présentation']) avertir('pas de ## Présentation')

  const infos = [], habitats = []
  for (const l of fiche) {
    const m = l.match(/^\s*[-*]\s+(.+?)\s+:\s+(.*)$/)
    if (!m) { if (l.trim()) avertir(`fiche : ligne ignorée « ${l.trim()} »`); continue }
    if (NFC(m[1]) === MILIEUX) habitats.push(...m[2].split(/\s*;\s*/).map(T).filter(Boolean))
    else infos.push({ label: T(m[1]), value: T(m[2]) })
  }

  const article = {
    citation: citation ? T(citation.lignes.join(' ')) : '',
    citation_author: citation ? T(citation.titre) : '',
    // « ; » et non une liste [a, b] : une étiquette peut contenir une virgule
    tags: String(fm.etiquettes ?? '').split(/\s*;\s*/).filter(Boolean),
    surname: fm.surnom ?? '',
    image: fm.image ?? '',
    menace: num('menace'),
    role: fm.role ?? '',
    template: fm.template ?? '',
    pv: num('pv'),
    attributs: Object.fromEntries(ATTRIBUTS.map((k) => [k, num(k)])),
    attaque: { bonus: num('attaque-bonus'), degats: String(fm['attaque-degats'] ?? '') },
    infos,
    habitats,
    presentation: paras('Présentation'),
    link_articles: [],
    sections: [
      { title: 'Habitat et comportement', title_border: '#34D399', type: 'cards', content: items('Habitat et comportement').map((c) => {
        const [headline, color] = CARTES[c.nom] ?? (avertir(`carte inconnue « ${c.nom} »`), ['', GRIS])
        return { headline, title: c.nom, content: c.texte, color }
      }) },
      { title: 'Forces et faiblesses', type: 'cards', content: items('Forces et faiblesses').map((c) =>
        ({ headline: c.nom, title: '', content: c.texte, color: couleur(FORCES, c.nom, 'intitulé') })) },
      { title: 'Capacités', type: 'politique_list_long', content: items('Capacités').map((c) => {
        const [headline, ...reste] = c.nom.split(' — ')
        if (!reste.length) avertir(`capacité sans « Type — Nom » : « ${c.nom} »`)
        return { headline, title: reste.join(' — '), content: c.texte, color: couleur(CAPACITES, headline, 'type de capacité') }
      }) },
      { title: 'Butin et dépouilles', type: 'loot', content: items('Butin et dépouilles').map((c) => {
        const [kind = '', rarity = '', rate = ''] = (c.details ?? '').split(/\s*,\s*/)
        if (!c.details) avertir(`butin sans (type, rareté, fréquence) : « ${c.nom} »`)
        return { title: c.nom, rarity, color: couleur(RARETES, rarity, 'rareté'), kind, rate, content: c.texte, link_article: null }
      }) },
      { title: '', type: 'banner', subtitle: 'Conseil de chasseur', content: paras('Conseil de chasseur').join(' ') },
      { title: 'Secrets', type: 'dm-banner', content: secret }
    ]
  }
  // Liens : ceux de « Articles liés » puis ceux du texte ; un monstre se note par son seul numéro
  const prioritaires = { liens: [] }
  for (const b of parTitre['Articles liés'] ?? []) for (const l of b.kind === 'liste' ? b.items : [b.texte ?? '']) texte(l, prioritaires)
  const vus = new Set()
  for (const nom of [...prioritaires.liens, ...ctx.liens]) {
    const l = lien(nom)
    if (!l) { avertir(`lien vers un article inconnu : [[${nom}]]`); continue }
    const k = JSON.stringify(l)
    if (vus.has(k)) continue
    vus.add(k)
    article.link_articles.push(l.type === 'monstre' ? l.id : l)
  }
  return { fm, article, avertissements }
}
