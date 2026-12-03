import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MONSTRES, TAILLES } from '@/entities/monstre'
import { CHAMPS, NIVEAUX, type Filtres } from '../config/champs'
import { filtrer, grouper, optionsFiltres } from '../lib/filtres'

// Filtres gardés dans l'URL (retour depuis une fiche)
export const useFiltresBestiaire = () => {
  const route = useRoute()
  const router = useRouter()
  const q1 = (v: unknown) => (Array.isArray(v) ? v[0] : v) ?? ''
  const f = reactive(Object.fromEntries(CHAMPS.map((c) => [c, '']))) as Filtres
  const menaces = ref<number[]>([])
  const lireUrl = () => {
    for (const c of CHAMPS) f[c] = String(q1(route.query[c]))
    const m = String(q1(route.query.menace))
      .split(',')
      .map(Number)
      .filter((n) => NIVEAUX.includes(n))
    if (m.join() !== menaces.value.join()) menaces.value = m
  }
  // Aussi quand on revient sur la page avec d'autres filtres (lien, précédent)
  watch(() => route.query, lireUrl, { immediate: true })
  const basculer = (n: number) => {
    menaces.value = menaces.value.includes(n)
      ? menaces.value.filter((m) => m !== n)
      : [...menaces.value, n]
  }

  const options = computed(() => optionsFiltres(MONSTRES, TAILLES, f.groupe))

  // Une famille qui n'existe pas dans le groupe choisi n'a plus de sens
  watch(
    () => f.groupe,
    () => {
      if (f.famille && !options.value.famille.includes(f.famille)) f.famille = ''
    }
  )
  watch([f, menaces], () => {
    const query: Record<string, string> = {}
    for (const c of CHAMPS) if (f[c]) query[c] = f[c]
    if (menaces.value.length) query.menace = [...menaces.value].sort().join(',')
    if (JSON.stringify(query) !== JSON.stringify(route.query)) router.replace({ query })
  })

  const actifs = computed(() => CHAMPS.some((c) => f[c]) || menaces.value.length > 0)
  const effacer = () => {
    for (const c of CHAMPS) f[c] = ''
    menaces.value = []
  }

  const visibles = computed(() => filtrer(MONSTRES, f, menaces.value))
  const groupes = computed(() => grouper(visibles.value))

  return { f, menaces, options, actifs, effacer, basculer, visibles, groupes }
}
