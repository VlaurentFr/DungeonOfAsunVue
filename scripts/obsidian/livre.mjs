// Conversion d'une note « livre » de la Bibliothèque d'Eone en JSON (convention : docs/convention-livres.md).
// Un livre est écrit par quelqu'un de l'univers : on garde son point de vue, on ne le transforme pas en article.
// Fonction pure : la lecture des fichiers est dans obsidian-vers-json.mjs.
import { lireFrontmatter, texte } from './convertir.mjs'

const premierLien = (s) => {
  const m = String(s ?? '').match(/\[\[([^\]|#]+)/)
  return m ? m[1].trim().split('/').pop().replace(/\.md$/, '').normalize('NFC') : null
}

/**
 * @param {string} md  note Obsidian
 * @param {{ lien?: (nom: string) => ({ type: string, id: number } | null) }} options
 * @returns {{ livre: object, resume: string, avertissements: string[] }}
 */
export function convertirLivre(md, { lien = () => null } = {}) {
  const { fm, corps } = lireFrontmatter(md)
  const avertissements = []
  const ctx = { liens: [] }

  const preface = []
  const chapitres = []
  let note = ''
  let courant = null // chapitre en cours ; null = avant le premier « ## »
  let paragraphe = []

  const fermer = () => {
    const t = texte(paragraphe.join(' '), ctx)
    if (t) (courant ? courant.paragraphes : preface).push(t)
    paragraphe = []
  }

  const lignes = corps.split(/\r?\n/)
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i]
    if (/^#\s/.test(l)) continue // le titre vient du frontmatter
    const t = l.match(/^##\s+(.*)$/)
    if (t) {
      fermer()
      courant = { titre: texte(t[1], ctx), paragraphes: [] }
      chapitres.push(courant)
      continue
    }
    // Note du bibliothécaire : le seul texte « hors livre », qui situe le parti pris de l'auteur
    if (/^>\s*\[!bibliothecaire\]/i.test(l)) {
      fermer()
      const bloc = []
      while (i + 1 < lignes.length && lignes[i + 1].startsWith('>')) bloc.push(lignes[++i].replace(/^>\s?/, ''))
      note = texte(bloc.join(' '), ctx)
      continue
    }
    if (/^\s*$/.test(l) || /^-{3,}\s*$/.test(l)) fermer()
    else paragraphe.push(l.replace(/^>\s?/, ''))
  }
  fermer()

  const titre = fm.titre ? String(fm.titre) : ''
  if (!titre) avertissements.push('pas de titre (frontmatter « titre »)')
  if (!fm.auteur) avertissements.push('pas d’auteur (frontmatter « auteur »)')
  if (!chapitres.length) avertissements.push('aucun chapitre (« ## »)')
  for (const c of chapitres) if (!c.paragraphes.length) avertissements.push(`chapitre vide : ${c.titre}`)

  const nomAuteur = premierLien(fm.auteur)
  const livre = {
    titre,
    auteur: { nom: texte(String(fm.auteur ?? ''), ctx), lien: nomAuteur ? lien(nomAuteur) : null },
    date: fm.date ? String(fm.date) : '',
    lieu: fm.lieu ? texte(String(fm.lieu), ctx) : '',
    fiabilite: fm.fiabilite ? String(fm.fiabilite) : '',
    note,
    preface,
    chapitres
  }
  const resume = preface[0] ?? chapitres[0]?.paragraphes[0] ?? ''
  return { livre, resume, avertissements }
}
