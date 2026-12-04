// Index des sections des règles, lu dans les titres <h3> des onglets montés.
// Les ancres viennent du texte du titre : aucun onglet n'a besoin d'être modifié.

// `mots` : mots-clés en plus du titre (ex. « absorption » pour « Esquive et armure »)
export type Section = { id: string; titre: string; onglet: string; mots?: string }

/** Texte sans accents ni casse, pour comparer « agonie » et « Agonie ». */
export const normaliser = (texte: string) =>
  texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/** « À 0 PV : l'Agonie » → « a-0-pv-l-agonie » */
export const ancre = (texte: string) =>
  normaliser(texte)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Donne une ancre à chaque <h3> des onglets ([data-onglet]) et renvoie l'index.
 *  Un titre qui change avec la saisie (nom d'un monstre…) porte data-no-index. */
export function indexerSections(racine: HTMLElement): Section[] {
  const vues = new Set<string>()
  const sections: Section[] = []
  racine.querySelectorAll<HTMLElement>('[data-onglet]').forEach((pane) => {
    pane.querySelectorAll<HTMLHeadingElement>('h3:not([data-no-index])').forEach((h) => {
      const titre = h.textContent?.trim() ?? ''
      if (!titre) return
      let id = ancre(titre)
      for (let n = 2; vues.has(id); n++) id = `${ancre(titre)}-${n}`
      vues.add(id)
      h.id = id
      sections.push({ id, titre, onglet: pane.dataset.onglet! })
    })
  })
  return sections
}

/** Ajoute des mots-clés aux sections visées, sans créer de doublon dans les résultats. */
export const enrichir = (sections: Section[], ajouts: { section: string; mots: string }[]) =>
  sections.map((s) => {
    const mots = ajouts.filter((a) => a.section === s.id).map((a) => a.mots)
    return mots.length ? { ...s, mots: [s.mots, ...mots].filter(Boolean).join(' ') } : s
  })

/** Sections dont le titre ou les mots-clés contiennent tous les mots tapés, dans l'ordre du livre. */
export function rechercher(sections: Section[], requete: string, max = 8): Section[] {
  const mots = normaliser(requete).split(/\s+/).filter(Boolean)
  if (!mots.length) return []
  return sections
    .filter((s) => {
      const texte = normaliser(`${s.titre} ${s.mots ?? ''}`)
      return mots.every((m) => texte.includes(m))
    })
    .slice(0, max)
}
