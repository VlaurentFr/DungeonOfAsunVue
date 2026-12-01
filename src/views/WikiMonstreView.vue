<script lang="ts" setup>
  import { computed, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import ARTICLES from '@/data/articles_index.json'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import { useViewArticle } from '@/composables/useViewArticle'
  import { getImageUrl } from '@/composables/useImages'

  type Info = { label: string; value: string }

  // N'importe que les champs utiles des fiches (pas les fiches entières).
  // Vite exige des options de glob littérales : un appel par champ.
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
  const cle = (id: number) => Object.keys(MENACE).find((k) => k.endsWith(`/article_${id}.json`)) ?? ''

  const TAILLES = ['Très petite', 'Petite', 'Moyenne', 'Grande', 'Très grande', 'Gigantesque']
  // « Très petite » avant « Petite » : la plus longue correspondance gagne
  const tailleDe = (texte = '') =>
    [...TAILLES].reverse().find((t) => texte.toLowerCase().startsWith(t.toLowerCase())) ?? ''
  const info = (infos: Info[] = [], label: string) => infos.find((i) => i.label === label)?.value ?? ''
  // Recherche insensible à la casse et aux accents
  const plat = (s = '') =>
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()

  const MONSTRES = ARTICLES.filter((a) => a.type === 'monstre').map((a) => {
    const k = cle(a.id)
    return {
      ...a,
      menace: MENACE[k],
      role: ROLE[k],
      template: TEMPLATE[k],
      surnom: SURNOM[k],
      groupe: info(INFOS[k], 'Groupe') || 'Autres',
      famille: info(INFOS[k], 'Famille') || 'Autres',
      taille: tailleDe(info(INFOS[k], 'Taille')),
      habitats: HABITATS[k] ?? []
    }
  })

  const trie = (valeurs: string[]) => [...new Set(valeurs.filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const NIVEAUX = [1, 2, 3, 4, 5]

  /* ---------- Filtres, gardés dans l'URL (retour depuis une fiche) ---------- */
  const route = useRoute()
  const router = useRouter()
  const CHAMPS = ['q', 'groupe', 'famille', 'habitat', 'taille', 'role', 'template'] as const
  const q1 = (v: unknown) => (Array.isArray(v) ? v[0] : v) ?? ''
  const f = reactive(Object.fromEntries(CHAMPS.map((c) => [c, '']))) as Record<(typeof CHAMPS)[number], string>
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
    menaces.value = menaces.value.includes(n) ? menaces.value.filter((m) => m !== n) : [...menaces.value, n]
  }

  const OPTIONS = computed(() => ({
    groupe: trie(MONSTRES.map((m) => m.groupe)),
    famille: trie(MONSTRES.filter((m) => !f.groupe || m.groupe === f.groupe).map((m) => m.famille)),
    habitat: trie(MONSTRES.flatMap((m) => m.habitats)),
    taille: TAILLES.filter((t) => MONSTRES.some((m) => m.taille === t)),
    role: trie(MONSTRES.map((m) => m.role)),
    template: trie(MONSTRES.map((m) => m.template))
  }))
  const SELECTS = [
    { champ: 'groupe', libelle: 'Groupe', tous: 'Tous' },
    { champ: 'famille', libelle: 'Famille', tous: 'Toutes' },
    { champ: 'habitat', libelle: 'Habitat', tous: 'Tous' },
    { champ: 'taille', libelle: 'Taille', tous: 'Toutes' },
    { champ: 'role', libelle: 'Rôle', tous: 'Tous' },
    { champ: 'template', libelle: 'Template', tous: 'Tous' }
  ] as const

  // Une famille qui n'existe pas dans le groupe choisi n'a plus de sens
  watch(
    () => f.groupe,
    () => {
      if (f.famille && !OPTIONS.value.famille.includes(f.famille)) f.famille = ''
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

  const visibles = computed(() => {
    const q = plat(f.q.trim())
    return MONSTRES.filter(
      (m) =>
        (!q || plat(`${m.title} ${m.surnom} ${m.famille} ${m.groupe}`).includes(q)) &&
        (!f.groupe || m.groupe === f.groupe) &&
        (!f.famille || m.famille === f.famille) &&
        (!f.habitat || m.habitats.includes(f.habitat)) &&
        (!f.taille || m.taille === f.taille) &&
        (!f.role || m.role === f.role) &&
        (!f.template || m.template === f.template) &&
        (!menaces.value.length || menaces.value.includes(m.menace))
    )
  })

  /* ---------- Regroupement : groupe > famille > créatures (par Menace) ---------- */
  const GROUPES = computed(() =>
    trie(visibles.value.map((m) => m.groupe)).map((groupe) => {
      const membres = visibles.value.filter((m) => m.groupe === groupe)
      return {
        groupe,
        nb: membres.length,
        familles: trie(membres.map((m) => m.famille)).map((famille) => ({
          famille,
          monstres: membres
            .filter((m) => m.famille === famille)
            .sort((a, b) => a.menace - b.menace || a.title.localeCompare(b.title))
        }))
      }
    })
  )
  const ancre = (s: string) => 'groupe-' + plat(s).replace(/[^a-z0-9]+/g, '-')
  // Le routeur est en mode hash : un vrai lien #ancre changerait de route
  const aller = (groupe: string) => document.getElementById(ancre(groupe))?.scrollIntoView()

  const { isConsulted } = useViewArticle()
</script>

<template>
  <WikiAsideMenu></WikiAsideMenu>

  <article
    id="wiki_container"
    class="wiki-list bestiaire-list"
  >
    <WikiBreadcrumbs></WikiBreadcrumbs>
    <header id="wiki_head">
      <h1 class="orn-title page-title">Le Bestiaire</h1>
      <p class="page-subtitle">de crocs, de bave et de mauvaises surprises</p>
      <p class="page-intro">Découvrez les monstres et créatures de Dungeon of Asun</p>
    </header>

    <section
      class="traque framed"
      aria-labelledby="titre-traque"
    >
      <h2
        id="titre-traque"
        class="orn-title section-title"
      >
        Traquer une créature
      </h2>

      <label
        class="champ recherche"
        for="recherche-monstre"
      >
        <span class="libelle">Nom, surnom ou famille</span>
        <input
          id="recherche-monstre"
          v-model="f.q"
          type="search"
          placeholder="Gobelutin, le Chapardeur…"
          autocomplete="off"
        />
      </label>

      <div class="selects">
        <label
          v-for="s in SELECTS"
          :key="s.champ"
          class="champ"
        >
          <span class="libelle">{{ s.libelle }}</span>
          <select v-model="f[s.champ]">
            <option value="">{{ s.tous }}</option>
            <option
              v-for="o in OPTIONS[s.champ]"
              :key="o"
              :value="o"
            >
              {{ o }}
            </option>
          </select>
        </label>
      </div>

      <div
        class="filters"
        role="group"
        aria-label="Filtrer par Menace"
      >
        <button
          v-for="n in NIVEAUX"
          :key="n"
          type="button"
          class="chip"
          :aria-pressed="menaces.includes(n)"
          @click="basculer(n)"
        >
          Menace {{ n }}
        </button>
      </div>

      <div class="bilan">
        <p
          aria-live="polite"
          class="compte"
        >
          <strong>{{ visibles.length }}</strong>
          {{ visibles.length > 1 ? 'créatures' : 'créature' }} sur {{ MONSTRES.length }}
        </p>
        <button
          v-if="actifs"
          type="button"
          class="effacer"
          @click="effacer"
        >
          Effacer les filtres
        </button>
      </div>

      <nav
        v-if="GROUPES.length > 1"
        class="sommaire"
        aria-label="Aller au groupe"
      >
        <a
          v-for="g in GROUPES"
          :key="g.groupe"
          :href="'#' + ancre(g.groupe)"
          @click.prevent="aller(g.groupe)"
          >{{ g.groupe }} <span class="nb">{{ g.nb }}</span></a
        >
      </nav>
    </section>

    <p
      v-if="!GROUPES.length"
      class="vide"
    >
      Rien ne rôde avec ces critères. Pour l'instant.
      <button
        type="button"
        class="effacer"
        @click="effacer"
      >
        Effacer les filtres
      </button>
    </p>

    <section
      v-for="g in GROUPES"
      :id="ancre(g.groupe)"
      :key="g.groupe"
      class="groupe"
    >
      <h2 class="orn-title section-title">
        {{ g.groupe }} <span class="nb">{{ g.nb }}</span>
      </h2>

      <div
        v-for="fam in g.familles"
        :key="fam.famille"
        class="famille"
      >
        <!-- Famille unique au nom du groupe (Gelées, Blops) : titre redondant -->
        <h3 v-if="fam.famille !== g.groupe">
          <span
            class="losange"
            aria-hidden="true"
          ></span
          >{{ fam.famille }}
          <span class="nb">{{ fam.monstres.length }}</span>
        </h3>
        <ul class="grid-container">
          <li
            v-for="monstre in fam.monstres"
            :key="monstre.id"
            class="grid-item"
          >
            <RouterLink :to="{ path: (monstre.url ?? '/wiki-monstre') + '/' + monstre.id }">
              <img
                v-if="getImageUrl(monstre.image)"
                :src="getImageUrl(monstre.image)"
                alt=""
              />
              <p
                class="consulted"
                v-if="isConsulted(monstre.type, monstre.id)"
              >
                <i
                  class="far fa-eye"
                  aria-hidden="true"
                ></i>
                Déjà vu
              </p>
              <span
                v-if="monstre.menace"
                class="menace"
                >Menace {{ monstre.menace }}</span
              >
              <h5>{{ monstre.title }}</h5>
              <span
                v-if="monstre.role"
                class="role"
                >{{ monstre.role }} · {{ monstre.template }}</span
              >
              <p>{{ monstre.description }}</p>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>
  </article>
</template>

<style scoped>
  /* ---------- Panneau de recherche ---------- */
  .traque {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-6);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .traque .section-title {
    margin: 0;
  }
  .champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    min-width: 0;
  }
  .libelle {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .champ :is(input, select) {
    width: 100%;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font-size: var(--font-size-sm);
  }
  .champ :is(input, select):hover {
    border-color: var(--input-border-hover);
  }
  .recherche input {
    font-size: var(--font-size-base);
  }
  .selects {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-3);
  }
  @media (min-width: 640px) {
    .selects {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  .bilan {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-2);
    padding-top: var(--spacing-3);
    border-top: 1px solid var(--divider-color);
  }
  .compte {
    margin: 0;
    color: var(--text-secondary);
  }
  .compte strong {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
  .effacer {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: transparent;
    border: 0;
    color: var(--text-link);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .effacer:hover {
    color: var(--text-link-hover);
  }

  /* Raccourcis vers chaque groupe */
  .sommaire {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1) var(--spacing-4);
  }
  .sommaire a {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    min-height: 44px;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .sommaire a:hover {
    color: var(--text-link-hover);
    text-decoration: underline;
  }

  .vide {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }

  /* ---------- Groupes et familles ---------- */
  .groupe {
    scroll-margin-top: calc(var(--header-height) + var(--spacing-4));
  }
  .famille + .famille {
    margin-top: var(--spacing-6);
  }
  .famille h3 {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-3);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }

  /* Petit tampon de Menace, rappel de la fiche */
  .menace {
    align-self: flex-start;
    padding: 0 var(--spacing-2);
    border: 1px solid var(--color-primary);
    border-radius: var(--radius-sm);
    background: var(--color-danger-container);
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
  }
  .bestiaire-list h5 {
    font-family: var(--font-family-decorative);
  }
  .role {
    font-size: var(--font-size-xs);
    color: var(--text-link);
  }
  .nb {
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
</style>
