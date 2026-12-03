<script lang="ts" setup>
  // Liste d'une catégorie du wiki, entièrement pilotée par route.meta :
  // titres, groupes d'articles, champ de filtre (zone ou public / MJ), nombre de colonnes.
  import { computed, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { ARTICLES, CarteArticle } from '@/entities/article'
  import { FiltresArticles } from '@/features/filtrer-articles'
  import { useViewArticle } from '@/features/suivre-lecture'
  import { MenuWiki, FilAriane } from '@/widgets/cadre-wiki'

  type Groupe = { titre: string; type: string }
  type Meta = {
    type: string
    titre: string
    sousTitre: string
    intro: string
    groupes?: Groupe[]
    champ?: 'area' | 'tag'
    colonnes?: 3 | 4
    description?: boolean
  }

  const route = useRoute()
  const { isConsulted } = useViewArticle()
  const meta = computed(() => route.meta as unknown as Meta)

  const groupes = computed(
    () => meta.value.groupes ?? [{ titre: 'Articles', type: meta.value.type }]
  )
  const types = computed(() => groupes.value.map((g) => g.type))
  // Tous les articles n'ont pas « tag » : on lit le champ sans le typer
  const valeur = (a: (typeof ARTICLES)[number]) =>
    meta.value.champ
      ? ((a as Record<string, unknown>)[meta.value.champ] as string | undefined)
      : undefined

  // Les filtres sont les valeurs présentes dans les articles, dans leur ordre d'apparition
  const options = computed(
    () =>
      [
        ...new Set(
          ARTICLES.filter((a) => types.value.includes(a.type))
            .map(valeur)
            .filter(Boolean)
        )
      ] as string[]
  )
  const filtres = ref<string[]>([])
  watch(
    () => route.path,
    () => (filtres.value = [])
  )

  const visibles = (type: string) =>
    ARTICLES.filter(
      (a) => a.type === type && (!filtres.value.length || filtres.value.includes(valeur(a) ?? ''))
    )
</script>

<template>
  <MenuWiki></MenuWiki>

  <article
    id="wiki_container"
    class="wiki-list"
    :class="{ 'cols-3': meta.colonnes !== 4 }"
  >
    <FilAriane></FilAriane>
    <header id="wiki_head">
      <h1 class="orn-title page-title">{{ meta.titre }}</h1>
      <p class="page-subtitle">{{ meta.sousTitre }}</p>
      <p class="page-intro">{{ meta.intro }}</p>
    </header>
    <section
      v-if="options.length > 1"
      id="wiki_filters"
    >
      <h2 class="orn-title section-title">Filtres</h2>
      <FiltresArticles
        v-model="filtres"
        :options="options"
      />
    </section>
    <section
      v-for="(groupe, i) in groupes"
      :id="i === 0 ? 'wiki_articles' : undefined"
      :key="groupe.type"
    >
      <h2 class="orn-title section-title">{{ groupe.titre }}</h2>
      <p
        v-if="!visibles(groupe.type).length"
        class="wip"
      >
        Rien par ici pour l'instant. Les copistes y travaillent.
      </p>
      <ul class="grid-container">
        <li
          v-for="article in visibles(groupe.type)"
          :key="article.id"
          class="grid-item"
        >
          <CarteArticle
            :article="article"
            :etiquette="valeur(article) || undefined"
            :deja-vu="isConsulted(article.type, article.id)"
            :description="meta.description !== false"
          />
        </li>
      </ul>
    </section>
  </article>
</template>
