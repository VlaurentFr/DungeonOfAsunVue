// Conversion d'une note Obsidian (convention « 00 - Références/Convention des articles.md »)
// en article JSON du wiki. Fonctions pures : la lecture des fichiers est dans obsidian-vers-json.mjs.

const NFC = (s) => s.normalize('NFC')

// Types de la convention → type et dossier du site
export const TYPES = {
  peuple: { site: 'peuple', dossier: 'peuple', url: '/wiki-peuples' },
  faction: { site: 'faction', dossier: 'faction', url: '/wiki-factions' },
  culte: { site: 'cult', dossier: 'cult', url: '/wiki-cults' },
  divinite: { site: 'divinites', dossier: 'univers/divinites', url: '/wiki-divinites' },
  histoire: { site: 'histoire', dossier: 'histoire', url: '/wiki-histoire' },
  personnage: { site: 'personnage', dossier: 'personnage', url: '/wiki-personnages' },
  geographie: { site: 'geographie', dossier: 'geographie', url: '/wiki-geographie' },
  univers: { site: 'univers', dossier: 'univers', url: '/wiki-univers' }
}

// ---------- Frontmatter (sous-ensemble YAML utilisé par la convention) ----------
export function lireFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return { fm: {}, corps: md }
  const fm = {}
  for (const ligne of m[1].split(/\r?\n/)) {
    const k = ligne.match(/^([\w-]+):\s*(.*?)\s*(#.*)?$/)
    if (!k) continue
    let v = k[2]
    if (v.startsWith('[') && v.endsWith(']'))
      v = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean)
    else if (v === 'true' || v === 'false') v = v === 'true'
    else if (/^\d+$/.test(v)) v = Number(v)
    else v = v.replace(/^["']|["']$/g, '')
    fm[k[1]] = v
  }
  return { fm, corps: md.slice(m[0].length) }
}

// ---------- Texte en ligne ----------
const LIEN = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g
const nomDeLien = (cible) => NFC(cible.trim().split('/').pop().replace(/\.md$/, ''))

// Retire la mise en forme Markdown ; note les liens rencontrés dans ctx.liens
export function texte(s, ctx) {
  return s
    .replace(LIEN, (_, cible, alias) => {
      ctx?.liens.push(nomDeLien(cible))
      return alias ?? nomDeLien(cible)
    })
    .replace(/!\[\[[^\]]*\]\]/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/(^|[\s(«])\*(?!\s)(.+?)\*(?=[\s).,;:!?»]|$)/g, '$1$2')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

// Premier lien d'une chaîne → nom de note (sans le retirer)
const premierLien = (s) => {
  const m = s.match(/\[\[([^\]|#]+)/)
  return m ? nomDeLien(m[1]) : null
}

// ---------- Découpage du corps en blocs ----------
// Bloc : { kind: 'titre'|'para'|'liste'|'callout'|'image'|'citationSimple', ... }
export function blocs(corps) {
  const lignes = corps.split(/\r?\n/)
  const out = []
  let i = 0
  while (i < lignes.length) {
    const l = lignes[i]
    if (/^\s*$/.test(l) || /^-{3,}\s*$/.test(l) || /^#\s/.test(l)) { i++; continue }
    const t = l.match(/^#{2,4}\s+(.*)$/)
    if (t) { out.push({ kind: 'titre', texte: t[1].trim() }); i++; continue }
    if (l.startsWith('>')) {
      const groupe = []
      while (i < lignes.length && lignes[i].startsWith('>')) groupe.push(lignes[i].replace(/^>\s?/, '')), i++
      const ent = groupe[0].match(/^\[!([\w-]+)(?:\|([\w-]+))?\][-+]?\s*(.*)$/)
      if (ent) out.push({ kind: 'callout', type: ent[1].toLowerCase(), option: ent[2] ?? '', titre: ent[3].trim(), lignes: groupe.slice(1) })
      else out.push({ kind: 'citationSimple', lignes: groupe })
      continue
    }
    const img = l.match(/^!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\s*$/)
    if (img) { out.push({ kind: 'image', fichier: img[1].trim() }); i++; continue }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const items = []
      while (i < lignes.length && /^\s*([-*]|\d+\.)\s+/.test(lignes[i])) items.push(lignes[i].replace(/^\s*([-*]|\d+\.)\s+/, '')), i++
      out.push({ kind: 'liste', items })
      continue
    }
    const para = []
    while (i < lignes.length && !/^\s*$/.test(lignes[i]) && !/^(#{1,4}\s|>|!\[\[|\s*([-*]|\d+\.)\s)/.test(lignes[i])) para.push(lignes[i]), i++
    out.push({ kind: 'para', texte: para.join(' ') })
  }
  return out
}

// Paragraphes d'un callout (séparés par des lignes vides)
const paragraphes = (lignes, ctx) =>
  lignes.join('\n').split(/\n\s*\n/).map((p) => texte(p.replace(/^\s*[-*]\s+/gm, ''), ctx)).filter(Boolean)
const items = (lignes) => lignes.filter((l) => /^\s*([-*]|\d+\.)\s+/.test(l)).map((l) => l.replace(/^\s*([-*]|\d+\.)\s+/, ''))
const horsListe = (lignes) => lignes.filter((l) => l.trim() && !/^\s*([-*]|\d+\.)\s+/.test(l))
const gras = (l) => l.match(/^\s*\*\*(.+?)\*\*\s*$/)

// ---------- Callouts → sections ----------
// Renvoie { section } , { entete: {...} } ou null (callout ignoré). ctx : { liens, avertir(msg), lien(nom) }
export function callout(b, ctx) {
  const { type, option, titre, lignes } = b
  const T = (s) => texte(s, ctx)
  switch (type) {
    case 'proposition': case 'question': case 'info': case 'success': case 'todo':
      return null
    case 'citation':
      return { entete: { citation: paragraphes(lignes, ctx).join(' ').replace(/^[«"“]\s*|\s*[»"”]$/g, ''), citation_author: T(titre) } }
    case 'bandeau':
      return { entete: { bandeau: items(lignes).map((l) => l.split(/\s*:\s*/)).filter((p) => p.length > 1).map(([a, ...v]) => ({ label: T(a), value: T(v.join(' : ')) })) } }
    case 'fiche': {
      const infos = [], jauges = []
      let groupe = null
      for (const l of lignes) {
        if (!l.trim()) continue
        const g = gras(l)
        if (g) { groupe = T(g[1]); continue }
        const m = l.match(/^\s*[-*]\s+(.+?)\s*:\s*(.+)$/)
        if (!m) { ctx.avertir(`fiche : ligne ignorée « ${l.trim()} »`); continue }
        const j = m[2].match(/^(\d)\s*\/\s*5\s*(?:[—–-]\s*(.*))?$/)
        if (j) { jauges.push({ label: T(m[1]), value: Number(j[1]), text: j[2] ? T(j[2]) : undefined, tone: /danger|menace/i.test(m[1]) ? 'danger' : undefined }); continue }
        const lien = /^\s*\[\[[^\]]+\]\]\s*$/.test(m[2]) ? ctx.lien(premierLien(m[2])) : null
        infos.push({ ...(groupe ? { group: groupe } : {}), label: T(m[1]), value: T(m[2]), ...(lien ? { link: lien } : {}) })
        groupe = null
      }
      return { entete: { fiche: { surname: T(titre) || undefined, infos, jauges } } }
    }
    case 'exergue':
      return { section: { type: 'exergue', content: paragraphes(lignes, ctx).join(' ').replace(/^[«"“]\s*|\s*[»"”]$/g, ''), author: T(titre) || undefined, layout: option === 'marge' ? 'side' : undefined } }
    case 'remarque': case 'note': case 'attention': case 'warning': case 'rumeur': {
      const tone = { attention: 'alerte', warning: 'alerte', rumeur: 'rumeur' }[type]
      return { section: { type: 'banner', subtitle: T(titre) || undefined, content: paragraphes(lignes, ctx).join(' '), tone } }
    }
    case 'retenir':
      return { section: { type: 'retenir', label: T(titre) || undefined, content: items(lignes).map(T) } }
    case 'versions': {
      const content = items(lignes).map((l) => {
        const m = l.match(/^\*\*(.+?)\*\*\s*(?:\(([^)]*)\))?\s*[:—–-]?\s*(.*)$/)
        return m ? { title: T(m[1]), who: m[2] ? T(m[2]) : undefined, content: T(m[3]) } : { title: '', content: T(l) }
      })
      const pied = horsListe(lignes).map(T).join(' ')
      return { section: { type: 'versions', title: T(titre) || undefined, content, footer: pied || undefined } }
    }
    case 'questions':
      return { section: { type: 'questions', content: items(lignes).map((l) => {
        const m = l.match(/^\*\*(.+?)\*\*\s*(.*)$/)
        return m ? { q: T(m[1]), a: T(m[2]) } : { q: T(l), a: '' }
      }) } }
    case 'chiffres':
      return { section: { type: 'chiffres', content: items(lignes).map((l) => {
        const m = l.match(/^\*\*(.+?)\*\*\s*(.*?)(?:\s+[—–]\s+(.*))?$/)
        return m ? { value: T(m[1]), label: T(m[2]), note: m[3] ? T(m[3]) : undefined } : { value: '', label: T(l) }
      }) } }
    case 'figure': {
      const f = lignes.join(' ').match(/!\[\[([^\]|]+)/)
      if (!f) { ctx.avertir('figure sans image'); return null }
      return { section: { type: 'image', content: nomDeLien(f[1]), caption: T(titre) || undefined, layout: option === 'marge' ? 'side' : undefined } }
    }
    case 'voir': {
      const l = ctx.lien(premierLien(titre + ' ' + lignes.join(' ')))
      return l ? { section: { type: 'renvoi', link: l } } : null
    }
    case 'relations': {
      const content = items(lignes).map((l) => {
        const m = l.match(/^(.+?)\s*\((\d)(?:\s*,\s*([^)]*))?\)\s*[:—–-]?\s*(.*)$/)
        if (!m) { ctx.avertir(`relation ignorée « ${l.trim()} »`); return null }
        return { title: T(m[1]), level: Number(m[2]), headline: m[3] ? T(m[3]) : undefined, content: T(m[4]), link: ctx.lien(premierLien(m[1])) ?? undefined }
      }).filter(Boolean)
      return { section: { type: 'relations', title: T(titre) || undefined, display: { liste: 'liste', echiquier: 'echiquier' }[option], content } }
    }
    case 'hierarchie':
      return { section: { type: 'hierarchie', title: T(titre) || undefined, content: items(lignes).map((l) =>
        l.split(/\s*;\s*/).map((e) => {
          const m = e.match(/^(.+?)\s*\(([^)]*)\)\s*$/)
          return m ? { title: T(m[1]), sub: T(m[2]) } : { title: T(e) }
        })) } }
    case 'chronologie': {
      const content = []
      for (const l of lignes) {
        if (!l.trim()) continue
        const ere = gras(l)
        if (ere) { content.push({ era: T(ere[1]) }); continue }
        const m = l.match(/^\s*[-*]\s+\*\*(.+?)\*\*\s*[—–-]?\s*(.*)$/)
        if (!m) { ctx.avertir(`chronologie : ligne ignorée « ${l.trim()} »`); continue }
        const weight = /#sombre\b/.test(m[2]) ? 'sombre' : /#majeur\b/.test(m[2]) ? 'majeur' : undefined
        const reste = m[2].replace(/\s*#(majeur|sombre)\b/g, '')
        const [titreEv, ...suite] = reste.split(/\s+:\s+/)
        content.push({ date: T(m[1]), title: T(titreEv), content: suite.length ? T(suite.join(' : ')) : undefined, weight, link: ctx.lien(premierLien(titreEv)) ?? undefined })
      }
      return { section: { type: 'chronologie', title: T(titre) || undefined, content } }
    }
    case 'cartes':
      return { section: { type: 'cards', title: T(titre) || undefined, style: option === 'embleme' ? 'emblem' : undefined, content: items(lignes).map((l) => {
        const m = l.match(/^\*\*(.+?)\*\*\s*[—–-]\s*(.+?)\s*:\s+(.*)$/) ?? l.match(/^\*\*(.+?)\*\*\s*[—–:-]?\s*(.*)$/)
        if (!m) return { headline: '', title: T(l), content: '' }
        return m.length === 4 ? { headline: T(m[1]), title: T(m[2]), content: T(m[3]) } : { headline: '', title: T(m[1]), content: T(m[2]) }
      }) } }
    case 'caractere': {
      let traits = [], content = [], cur = null
      for (const l of lignes) {
        if (!l.trim()) continue
        const tr = l.match(/^\s*Traits?\s*:\s*(.*)$/i)
        if (tr) { traits = tr[1].split(/\s*,\s*/).filter(Boolean).map((t) => ({ label: T(t.replace(/^!/, '')), neg: t.trim().startsWith('!') || undefined })); continue }
        const g = gras(l)
        if (g) { cur = { title: T(g[1]), items: [] }; content.push(cur); continue }
        const it = l.match(/^\s*[-*]\s+(.*)$/)
        if (it && cur) cur.items.push(T(it[1]))
        else ctx.avertir(`caractère : ligne ignorée « ${l.trim()} »`)
      }
      return { section: { type: 'caractere', title: T(titre) || undefined, traits, content } }
    }
    case 'lieux':
      return { section: { type: 'lieux', title: T(titre) || undefined, content: items(lignes).map((l) => {
        const m = l.match(/^(.+?)\s*\((\w+)(?:\s*,\s*(\d))?\)\s*(?:[—–-]\s*(.+?))?(?:\s*:\s+(.*))?$/)
        if (!m) return { title: T(l) }
        return { title: T(m[1]), kind: m[2], danger: m[3] ? Number(m[3]) : undefined, sub: m[4] ? T(m[4]) : undefined, content: m[5] ? T(m[5]) : undefined, link: ctx.lien(premierLien(m[1])) ?? undefined }
      }) } }
    case 'secret': {
      // Les liens d'un secret ne doivent pas apparaître dans « À lire aussi », qui est public
      const discret = { ...ctx, liens: [] }
      return { section: { type: 'dm-banner', title: texte(titre, discret) || 'Secrets du MJ', content: paragraphes(lignes, discret) } }
    }
    default:
      ctx.avertir(`callout inconnu [!${type}] : ignoré`)
      return null
  }
}

// ---------- Note complète ----------
// lien(nom) → { type, id } si la note liée est publiée, sinon null
export function convertir(md, { lien = () => null } = {}) {
  const { fm, corps } = lireFrontmatter(md)
  const avertissements = []
  const ctx = { liens: [], avertir: (m) => avertissements.push(m), lien }
  const article = { tags: [].concat(fm.etiquettes ?? []), sections: [] }
  const presentation = []
  // « Articles liés » : utile dans Obsidian, doublon de « À lire aussi » sur le site → liens gardés, section non publiée
  const prioritaires = { liens: [] }
  let titreEnCours = null, dansPresentation = false, dansLiens = false
  let texteEnCours = null // section text en cours d'accumulation

  const pousser = (section) => {
    texteEnCours = null
    if (titreEnCours && !section.title && section.type !== 'renvoi') section.title = titreEnCours
    titreEnCours = null
    article.sections.push(section)
  }
  for (const b of blocs(corps)) {
    if (b.kind === 'titre') {
      texteEnCours = null
      dansPresentation = /^présentation$/i.test(NFC(b.texte))
      dansLiens = /^articles liés$/i.test(NFC(b.texte))
      titreEnCours = dansPresentation || dansLiens ? null : texte(b.texte, ctx)
      continue
    }
    if (dansLiens) {
      if (b.kind === 'para') texte(b.texte, prioritaires)
      if (b.kind === 'liste') b.items.forEach((x) => texte(x, prioritaires))
      continue
    }
    if (b.kind === 'para' || b.kind === 'liste') {
      if (dansPresentation) {
        if (b.kind === 'para') presentation.push(texte(b.texte, ctx))
        else presentation.push(...b.items.map((x) => texte(x, ctx)))
        continue
      }
      if (b.kind === 'liste') { pousser({ type: 'list', content: b.items.map((x) => texte(x, ctx)) }); continue }
      if (texteEnCours) { texteEnCours.content.push(texte(b.texte, ctx)); continue }
      const s = { type: 'text', content: [texte(b.texte, ctx)] }
      pousser(s)
      texteEnCours = s
      continue
    }
    if (b.kind === 'image') { pousser({ type: 'image', content: nomDeLien(b.fichier) }); continue }
    if (b.kind === 'citationSimple') { pousser({ type: 'exergue', content: paragraphes(b.lignes, ctx).join(' ').replace(/^[«"“]\s*|\s*[»"”]$/g, '') }); continue }
    const r = callout(b, ctx)
    if (!r) continue
    if (r.entete) Object.assign(article, r.entete)
    else pousser(r.section)
  }
  if (article.fiche) article.fiche.image = fm.image || undefined
  if (presentation.length) article.presentation = presentation
  const propre = nettoyer(article)
  propre.sections ??= [] // la vue d'article attend toujours un tableau
  return { fm, article: propre, presentation, liens: [...new Set([...prioritaires.liens, ...ctx.liens])], avertissements }
}

// Retire les champs undefined / vides pour garder des JSON lisibles
export function nettoyer(o) {
  if (Array.isArray(o)) return o.map(nettoyer)
  if (o && typeof o === 'object')
    return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)).map(([k, v]) => [k, nettoyer(v)]))
  return o
}
