import { plat, trie } from '@/entities/monstre'
import type { Filtres } from '../config/champs'

// Seuls les champs lus ici : garde les fonctions testables sans charger tout le bestiaire
export interface Filtrable {
  title: string
  surnom?: string
  famille: string
  groupe: string
  habitats: string[]
  taille: string
  role?: string
  template?: string
  menace?: number
}

export const optionsFiltres = (monstres: Filtrable[], tailles: string[], groupe: string) => ({
  groupe: trie(monstres.map((m) => m.groupe)),
  famille: trie(monstres.filter((m) => !groupe || m.groupe === groupe).map((m) => m.famille)),
  habitat: trie(monstres.flatMap((m) => m.habitats)),
  taille: tailles.filter((t) => monstres.some((m) => m.taille === t)),
  role: trie(monstres.map((m) => m.role ?? '')),
  template: trie(monstres.map((m) => m.template ?? ''))
})

export const filtrer = <T extends Filtrable>(monstres: T[], f: Filtres, menaces: number[]): T[] => {
  const q = plat(f.q.trim())
  return monstres.filter(
    (m) =>
      (!q || plat(`${m.title} ${m.surnom} ${m.famille} ${m.groupe}`).includes(q)) &&
      (!f.groupe || m.groupe === f.groupe) &&
      (!f.famille || m.famille === f.famille) &&
      (!f.habitat || m.habitats.includes(f.habitat)) &&
      (!f.taille || m.taille === f.taille) &&
      (!f.role || m.role === f.role) &&
      (!f.template || m.template === f.template) &&
      (!menaces.length || menaces.includes(m.menace as number))
  )
}

// groupe > famille > créatures (par Menace puis par nom)
export const grouper = <T extends Filtrable>(monstres: T[]) =>
  trie(monstres.map((m) => m.groupe)).map((groupe) => {
    const membres = monstres.filter((m) => m.groupe === groupe)
    return {
      groupe,
      nb: membres.length,
      familles: trie(membres.map((m) => m.famille)).map((famille) => ({
        famille,
        monstres: membres
          .filter((m) => m.famille === famille)
          .sort(
            (a, b) => (a.menace as number) - (b.menace as number) || a.title.localeCompare(b.title)
          )
      }))
    }
  })

export const ancre = (s: string) => 'groupe-' + plat(s).replace(/[^a-z0-9]+/g, '-')
