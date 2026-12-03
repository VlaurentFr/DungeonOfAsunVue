// Données légères du bestiaire, partagées par la liste et le générateur de rencontres.
// N'importe que les champs utiles des fiches (pas les fiches entières).
// Vite exige des options de glob littérales : un appel par champ.
import { ARTICLES } from '@/entities/article/@x/monstre'

type Info = { label: string; value: string }
type Attaque = { bonus: number; degats: string }

const MENACE = import.meta.glob('@/data/articles/monstre/article_*.json', {
  eager: true,
  import: 'menace'
}) as Record<string, number>
const ROLE = import.meta.glob('@/data/articles/monstre/article_*.json', {
  eager: true,
  import: 'role'
}) as Record<string, string>
const TEMPLATE = import.meta.glob('@/data/articles/monstre/article_*.json', {
  eager: true,
  import: 'template'
}) as Record<string, string>
const SURNOM = import.meta.glob('@/data/articles/monstre/article_*.json', {
  eager: true,
  import: 'surname'
}) as Record<string, string>
const INFOS = import.meta.glob('@/data/articles/monstre/article_*.json', {
  eager: true,
  import: 'infos'
}) as Record<string, Info[]>
const HABITATS = import.meta.glob('@/data/articles/monstre/article_*.json', {
  eager: true,
  import: 'habitats'
}) as Record<string, string[]>
const PV = import.meta.glob('@/data/articles/monstre/article_*.json', {
  eager: true,
  import: 'pv'
}) as Record<string, number>
const ATTAQUE = import.meta.glob('@/data/articles/monstre/article_*.json', {
  eager: true,
  import: 'attaque'
}) as Record<string, Attaque>
// Les sections (butin…) ne se chargent qu'à la demande
const SECTIONS = import.meta.glob('@/data/articles/monstre/article_*.json', {
  import: 'sections'
}) as Record<string, () => Promise<any[]>>

const cle = (id: number) => Object.keys(MENACE).find((k) => k.endsWith(`/article_${id}.json`)) ?? ''

export const TAILLES = ['Très petite', 'Petite', 'Moyenne', 'Grande', 'Très grande', 'Gigantesque']
// « Très petite » avant « Petite » : la plus longue correspondance gagne
const tailleDe = (texte = '') =>
  [...TAILLES].reverse().find((t) => texte.toLowerCase().startsWith(t.toLowerCase())) ?? ''
const info = (infos: Info[] = [], label: string) => infos.find((i) => i.label === label)?.value ?? ''

// Recherche insensible à la casse et aux accents
export const plat = (s = '') =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
export const trie = (valeurs: string[]) =>
  [...new Set(valeurs.filter(Boolean))].sort((a, b) => a.localeCompare(b))

export const MONSTRES = ARTICLES.filter((a) => a.type === 'monstre').map((a) => {
  const k = cle(a.id)
  return {
    ...a,
    menace: MENACE[k],
    role: ROLE[k],
    template: TEMPLATE[k],
    surnom: SURNOM[k],
    pv: PV[k],
    attaque: ATTAQUE[k],
    groupe: info(INFOS[k], 'Groupe') || 'Autres',
    famille: info(INFOS[k], 'Famille') || 'Autres',
    taille: tailleDe(info(INFOS[k], 'Taille')),
    habitats: HABITATS[k] ?? []
  }
})
export type Monstre = (typeof MONSTRES)[number]

export const chargerSections = (id: number) => SECTIONS[cle(id)]?.() ?? Promise.resolve([])
