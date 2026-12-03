import { describe, expect, it } from 'vitest'
import { convertir, lireFrontmatter, texte } from './convertir.mjs'

const NOTE = `---
type: faction
statut: canon établi
etiquettes: [Faction, Royaume]
image: Lorus_logo.webp
publier: true
site-id: 2
---
# Le Royaume de Lorus

> [!citation] Maxime fondatrice
> « Nul ne doit régner par la seule force. »

> [!fiche] « Le royaume du juste »
> **Pouvoir**
> - Souverain : [[Edes]]
> - Régime : monarchie divine
> - Danger : 3/5 — On y va armé

## Présentation
Lorus est le **premier** grand royaume du [[Le Vieux Monde|Vieux Monde]].

Deuxième paragraphe.

## Histoire
Un paragraphe.

Un autre.

> [!chronologie] Les maximes
> **L'Ère des Royaumes**
> - **An 1** — Fondation : Edes est couronné #majeur
> - **~640** — La troisième maxime #sombre

> [!relations]
> - [[La Nation de Koven]] (2, Tendu) : conflit chronique.
> - **Magters** (3) : on se surveille.

> [!proposition] Invention
> Ne doit jamais sortir.

> [!secret]- La vraie justice
> Edes a commencé par [[Neien]].
`

const liens = { Edes: { type: 'divinites', id: 9 }, 'La Nation de Koven': { type: 'faction', id: 3 } }
const { fm, article, presentation, avertissements } = convertir(NOTE, { lien: (n) => liens[n] ?? null })

describe('convertir', () => {
  it('lit le frontmatter', () => {
    expect(fm).toMatchObject({ type: 'faction', publier: true, 'site-id': 2, etiquettes: ['Faction', 'Royaume'] })
    expect(lireFrontmatter('# sans').fm).toEqual({})
  })

  it('en-tête : citation, fiche avec groupe, lien et jauge', () => {
    expect(article.citation).toBe('Nul ne doit régner par la seule force.')
    expect(article.citation_author).toBe('Maxime fondatrice')
    expect(article.fiche.surname).toBe('« Le royaume du juste »')
    expect(article.fiche.image).toBe('Lorus_logo.webp')
    expect(article.fiche.infos[0]).toEqual({ group: 'Pouvoir', label: 'Souverain', value: 'Edes', link: { type: 'divinites', id: 9 } })
    expect(article.fiche.jauges[0]).toEqual({ label: 'Danger', value: 3, text: 'On y va armé', tone: 'danger' })
  })

  it('présentation séparée, texte nettoyé', () => {
    expect(presentation).toEqual(['Lorus est le premier grand royaume du Vieux Monde.', 'Deuxième paragraphe.'])
  })

  it('sections : titre ## sur le premier bloc, paragraphes regroupés', () => {
    expect(article.sections[0]).toEqual({ type: 'text', title: 'Histoire', content: ['Un paragraphe.', 'Un autre.'] })
    const chrono = article.sections[1]
    expect(chrono.content).toEqual([
      { era: "L'Ère des Royaumes" },
      { date: 'An 1', title: 'Fondation', content: 'Edes est couronné', weight: 'majeur' },
      { date: '~640', title: 'La troisième maxime', weight: 'sombre' }
    ])
  })

  it('relations avec ou sans lien', () => {
    const rel = article.sections.find((s) => s.type === 'relations')
    expect(rel.content).toEqual([
      { title: 'La Nation de Koven', level: 2, headline: 'Tendu', content: 'conflit chronique.', link: { type: 'faction', id: 3 } },
      { title: 'Magters', level: 3, content: 'on se surveille.' }
    ])
  })

  it('ignore les propositions, garde les secrets', () => {
    expect(JSON.stringify(article)).not.toContain('Ne doit jamais sortir')
    expect(article.sections.at(-1)).toEqual({ type: 'dm-banner', title: 'La vraie justice', content: ['Edes a commencé par Neien.'] })
    expect(avertissements).toEqual([])
  })

  it('« Articles liés » : section non publiée, liens placés en tête', () => {
    const r = convertir('## Présentation\nIntro [[B]].\n\n## Articles liés\n- [[A]]\n- [[C]]\n')
    expect(r.article.sections).toEqual([])
    expect(r.liens).toEqual(['A', 'C', 'B'])
  })

  it("les liens d'un secret ne nourrissent pas « À lire aussi »", () => {
    expect(convertir(NOTE).liens).not.toContain('Neien')
  })

  it('texte : liens, gras, italique', () => {
    const ctx = { liens: [] }
    expect(texte('Le **[[Les Valm|Valm]]** et *les* [[Kovraks]].', ctx)).toBe('Le Valm et les Kovraks.')
    expect(ctx.liens).toEqual(['Les Valm', 'Kovraks'])
  })
})
