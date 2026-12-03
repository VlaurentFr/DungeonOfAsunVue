import GLOSSAIRE from '@/data/glossaire.json'

export type Morceau = { texte: string; def?: string }

const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Découpe un paragraphe en morceaux ; les termes du glossaire portent leur définition.
// Seule la première occurrence de chaque terme est marquée, pour ne pas souligner tout le texte.
export const decouperTermes = (texte: string, glossaire: Record<string, string> = GLOSSAIRE) => {
  const termes = Object.keys(glossaire).sort((a, b) => b.length - a.length)
  if (!termes.length) return [{ texte }]
  const re = new RegExp(`(?<![\\p{L}])(${termes.map(echapper).join('|')})(?![\\p{L}])`, 'gu')
  const vus = new Set<string>()
  const morceaux: Morceau[] = []
  let dernier = 0
  for (const m of texte.matchAll(re)) {
    if (vus.has(m[0])) continue
    vus.add(m[0])
    if (m.index! > dernier) morceaux.push({ texte: texte.slice(dernier, m.index) })
    morceaux.push({ texte: m[0], def: glossaire[m[0]] })
    dernier = m.index! + m[0].length
  }
  if (dernier < texte.length) morceaux.push({ texte: texte.slice(dernier) })
  return morceaux
}
