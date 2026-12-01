<script lang="ts" setup>
  import { computed, ref } from 'vue'
  import ARTICLES from '@/data/articles_index.json'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import { useViewArticle } from '@/composables/useViewArticle'
  import { getImageUrl } from '@/composables/useImages'

  // N'importe que les champs utiles des fiches (pas les 54 fiches entières).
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
  const cle = (id: number) => Object.keys(MENACE).find((k) => k.endsWith(`/article_${id}.json`)) ?? ''

  const MONSTRES = ARTICLES.filter((a) => a.type === 'monstre').map((a) => ({
    ...a,
    menace: MENACE[cle(a.id)],
    role: ROLE[cle(a.id)],
    template: TEMPLATE[cle(a.id)]
  }))

  const NIVEAUX = [1, 2, 3, 4, 5]
  const filtres = ref<number[]>([])
  const basculer = (n: number) => {
    filtres.value = filtres.value.includes(n)
      ? filtres.value.filter((f) => f !== n)
      : [...filtres.value, n]
  }
  const visibles = computed(() =>
    filtres.value.length ? MONSTRES.filter((m) => filtres.value.includes(m.menace)) : MONSTRES
  )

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

    <section>
      <h2 class="orn-title section-title">Filtrer par Menace</h2>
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
          :aria-pressed="filtres.includes(n)"
          @click="basculer(n)"
        >
          Menace {{ n }}
        </button>
      </div>
    </section>

    <section>
      <h2 class="orn-title section-title">
        Fiches techniques <span class="nb">{{ visibles.length }}</span>
      </h2>
      <ul class="grid-container">
        <li
          v-for="monstre in visibles"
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
    </section>
  </article>
</template>

<style scoped>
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
