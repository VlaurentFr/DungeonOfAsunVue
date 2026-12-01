<script lang="ts" setup>
  import { computed } from 'vue'
  import ARTICLES from '@/data/articles_index.json'
  import { getImageUrl } from '@/composables/useImages'

  // Dans le JSON, « link_articles » accepte :
  //   12                          → article 12 du même type que la page
  //   { "type": "monstre", "id": 12 } → article d'un autre type
  type Lien = number | { type: string; id: number }
  const props = defineProps<{ links?: Lien[]; type: string; id: number }>()

  const TYPES: Record<string, { nom: string; url: string }> = {
    histoire: { nom: 'Histoire', url: '/wiki-histoire' },
    cult: { nom: 'Culte', url: '/wiki-cults' },
    faction: { nom: 'Faction', url: '/wiki-factions' },
    peuple: { nom: 'Peuple', url: '/wiki-peuples' },
    divinites: { nom: 'Divinité', url: '/wiki-divinites' },
    monstre: { nom: 'Créature', url: '/wiki-monstre' }
  }

  const articles = computed(() =>
    (props.links ?? [])
      .map((l) => (typeof l === 'number' ? { type: props.type, id: l } : l))
      // Un article qui se cite lui-même (erreur de saisie) n'est pas affiché
      .filter((l) => !(l.type === props.type && l.id === props.id))
      .map(({ type, id }) => ARTICLES.find((a) => a.type === type && a.id === id))
      .filter((a): a is (typeof ARTICLES)[number] => Boolean(a))
      .map((a) => ({
        ...a,
        nomType: TYPES[a.type]?.nom ?? a.type,
        lien: `${a.url ?? TYPES[a.type]?.url ?? '/wiki'}/${a.id}`,
        mj: a.tag === 'Dungeon Master'
      }))
  )
</script>

<template>
  <section
    v-if="articles.length"
    class="related"
    aria-labelledby="titre-related"
  >
    <h2
      id="titre-related"
      class="orn-title section-title"
    >
      À lire aussi
    </h2>
    <ul>
      <li
        v-for="a in articles"
        :key="a.type + a.id"
      >
        <RouterLink :to="a.lien">
          <img
            v-if="getImageUrl(a.image)"
            :src="getImageUrl(a.image)"
            alt=""
          />
          <div class="texte">
            <p class="meta">
              <span class="losange" aria-hidden="true"></span>{{ a.nomType }}
              <span
                v-if="a.mj"
                class="mj"
                >MJ</span
              >
            </p>
            <h3>{{ a.title }}</h3>
            <p class="desc">{{ a.description }}</p>
          </div>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
  .section-title {
    margin: 0 0 var(--spacing-4);
    font-size: var(--font-size-xl);
  }
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: var(--spacing-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  a {
    display: flex;
    gap: var(--spacing-3);
    height: 100%;
    padding: var(--spacing-3);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    color: var(--text-secondary);
    text-decoration: none;
  }
  a:hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
    color: var(--text-secondary);
  }
  img {
    flex: none;
    width: 72px;
    height: 72px;
    object-fit: cover;
    border-radius: var(--radius-sm);
  }
  .texte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    min-width: 0;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
  }
  .mj {
    padding: 0 var(--spacing-1);
    border-radius: var(--radius-sm);
    background: var(--badge-danger-bg);
    color: var(--badge-danger-text);
  }
  h3 {
    margin: 0;
    font-size: var(--font-size-base);
    color: var(--text-primary);
  }
  a:hover h3 {
    color: var(--text-link-hover);
  }
  .desc {
    margin: 0;
    font-size: var(--font-size-sm);
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
  }
</style>
