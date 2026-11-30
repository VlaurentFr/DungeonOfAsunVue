<script setup lang="ts">
  // Rendu commun des sections d'un article du wiki (lore et bestiaire).
  // Remplace les copies du même gabarit dans chaque vue d'article.
  import { getImageUrl } from '@/composables/useImages'
  import { useShowSecret } from '@/composables/useShowSecret'
  import REWARDS from '@/data/rules/rewards.json'

  const props = defineProps<{
    sections: any[]
    articleType: string
    articleId: number
  }>()

  const { isShowed, toggleSecret } = useShowSecret()

  // Garde l'état ouvert/fermé des secrets en mémoire (même comportement qu'avant)
  const onToggle = (e: Event, index: number) => {
    const open = (e.target as HTMLDetailsElement).open
    if (open !== isShowed(props.articleType, props.articleId, index)) {
      toggleSecret(props.articleType, props.articleId, index)
    }
  }

  const paragraphes = (content: string | string[]) => ([] as string[]).concat(content)

  // Prix de revente du butin : barème des Récompenses, selon la rareté
  const prixRevente = (rarete: string) => {
    if (rarete === 'Légendaire') return 'Invendable'
    const ligne = REWARDS.butin.find((b) => b.rarete === rarete)
    if (!ligne) return null
    return `${rarete === 'Variable' ? '~' : ''}${ligne.valeur} EC`
  }
</script>

<template>
  <div class="wiki-sections">
    <section
      v-for="(section, sIndex) in sections"
      :key="sIndex"
      :id="section.title || `section-${sIndex}`"
      class="wiki-section"
      :class="`type-${section.type}`"
    >
      <h2
        v-if="section.title?.length && section.type !== 'dm-banner'"
        class="orn-title section-title"
      >
        {{ section.title }}
      </h2>

      <template v-if="section.type === 'text'">
        <p
          v-for="(paragraph, i) in paragraphes(section.content)"
          :key="i"
        >
          {{ paragraph }}
        </p>
      </template>

      <ul
        v-else-if="section.type === 'list'"
        class="section-list"
      >
        <li
          v-for="(item, i) in section.content"
          :key="i"
        >
          {{ item }}
        </li>
      </ul>

      <img
        v-else-if="section.type === 'image'"
        class="section-image"
        :src="getImageUrl(section.content)"
        alt=""
      />

      <details
        v-else-if="section.type === 'dm-banner'"
        class="reveal"
        :open="isShowed(articleType, articleId, sIndex)"
        @toggle="onToggle($event, sIndex)"
      >
        <summary>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M8 .8l1.3 1.1 1.7-.3.7 1.6 1.6.7-.3 1.7L14.1 7l-1.1 1.3.3 1.7-1.6.7-.7 1.6-1.7-.3L8 13.2 6.7 12.1l-1.7.3-.7-1.6-1.6-.7.3-1.7L1.9 7 3 5.6l-.3-1.7 1.6-.7.7-1.6 1.7.3z"
            />
            <path
              fill="var(--bg-app)"
              d="M8 4.2l.9 1.9 2.1.3-1.5 1.5.4 2.1L8 9l-1.9 1 .4-2.1L5 6.4l2.1-.3z"
            />
          </svg>
          <span class="s-label"
            >{{ section.title || 'Secrets du MJ' }}<small>Spoilers</small></span
          >
          <span class="s-action"
            ><span class="s-show">Afficher</span><span class="s-hide">Masquer</span></span
          >
        </summary>
        <p
          v-for="(paragraph, i) in paragraphes(section.content)"
          :key="i"
        >
          {{ paragraph }}
        </p>
      </details>

      <aside
        v-else-if="section.type === 'banner'"
        class="note"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M20 3C12 4 7 9 5 17l-1 4 4-1c8-2 12-8 12-17z" />
          <path d="M5 17l7-7" />
        </svg>
        <div>
          <p
            v-if="section.subtitle"
            class="note-title"
          >
            {{ section.subtitle }}
          </p>
          <p>{{ section.content }}</p>
        </div>
      </aside>

      <div
        v-else-if="section.type === 'cards'"
        class="cards"
      >
        <div
          v-for="(card, i) in section.content"
          :key="i"
          class="mini-card"
          :style="{ '--accent': card.color }"
        >
          <h3 class="mini-card-head">{{ card.headline }}</h3>
          <p
            v-if="card.title"
            class="mini-card-title"
          >
            {{ card.title }}
          </p>
          <p>{{ card.content }}</p>
        </div>
      </div>

      <div
        v-else-if="section.type === 'politique_list_long'"
        class="entries"
      >
        <div
          v-for="(entry, i) in section.content"
          :key="i"
          class="entry"
          :style="{ '--accent': entry.color }"
        >
          <p class="entry-head">
            <span class="pastille">{{ entry.headline }}</span>
            <strong v-if="entry.title">{{ entry.title }}</strong>
          </p>
          <p>{{ entry.content }}</p>
        </div>
      </div>

      <div
        v-else-if="section.type === 'politique_list'"
        class="table-wrap"
      >
        <table class="relations">
          <thead>
            <tr>
              <th scope="col">Puissance</th>
              <th scope="col">Relation</th>
              <th scope="col">Situation</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(entry, i) in section.content"
              :key="i"
              :style="{ '--accent': entry.color }"
            >
              <th scope="row">{{ entry.title }}</th>
              <td><span class="pastille">{{ entry.headline }}</span></td>
              <td>{{ entry.content }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <template v-else-if="section.type === 'loot'">
        <div class="loot">
          <div
            v-for="(item, i) in section.content"
            :key="i"
            class="loot-item"
            :style="{ '--rarity': item.color }"
          >
            <strong class="loot-name">{{ item.title }}</strong>
            <div
              v-if="prixRevente(item.rarity)"
              class="price"
              :class="{ none: item.rarity === 'Légendaire' }"
            >
              <small>Revente</small>
              <strong>{{ prixRevente(item.rarity) }}</strong>
            </div>
            <div class="meta">
              <span class="rarity">{{ item.rarity }}</span>
              <span v-if="item.kind">{{ item.kind }}</span>
              <span v-if="item.rate">{{ item.rate }}</span>
            </div>
            <p>{{ item.content }}</p>
          </div>
        </div>
        <p class="loot-note">
          Prix de revente selon la rareté (barème des Récompenses). Un objet vendu rapporte sa valeur
          entière, partagée entre les PJ.
        </p>
      </template>
    </section>
  </div>
</template>

<style scoped>
  .wiki-sections {
    display: flex;
    flex-direction: column;
  }
  .section-title {
    margin: var(--spacing-10) 0 var(--spacing-4);
    font-size: var(--font-size-2xl);
  }
  .wiki-section > p {
    margin: 0 0 var(--spacing-3);
    max-width: 75ch;
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
  }

  .section-list {
    margin: 0 0 var(--spacing-3);
    padding-left: var(--spacing-6);
    color: var(--text-secondary);
  }
  .section-list li {
    margin-bottom: var(--spacing-2);
  }
  .section-list li::marker {
    color: var(--color-secondary);
  }

  .section-image {
    width: 100%;
    border-radius: var(--card-radius);
    margin: var(--spacing-4) 0;
  }

  .type-dm-banner {
    margin-top: var(--spacing-6);
  }
  .reveal p {
    line-height: var(--line-height-relaxed);
  }

  /* Note / conseil : icône plume, pas de bordure collée */
  .note {
    display: flex;
    gap: var(--spacing-3);
    align-items: flex-start;
    margin: var(--spacing-6) 0;
    padding: var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .note svg {
    flex: none;
    width: 22px;
    height: 22px;
    margin-top: 2px;
    color: var(--color-secondary);
  }
  .note p {
    margin: 0;
    color: var(--text-secondary);
    font-style: italic;
  }
  .note .note-title {
    margin-bottom: var(--spacing-1);
    font-family: var(--font-family-heading);
    font-style: normal;
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-link);
  }

  /* Cartes : la couleur du lore passe par un losange devant le titre */
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--spacing-3);
  }
  .mini-card {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .mini-card-head {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-primary);
  }
  .mini-card-head::before {
    content: '';
    flex: none;
    width: 6px;
    height: 6px;
    background: var(--accent, var(--color-secondary));
    transform: rotate(45deg);
  }
  .mini-card-title {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .mini-card p {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  /* Entrées (politique, capacités) : pastille colorée */
  .entries {
    display: grid;
    gap: var(--spacing-2);
  }
  .entry {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .entry-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
  }
  .entry-head strong {
    color: var(--text-primary);
  }
  .entry > p:last-child {
    margin: 0;
    color: var(--text-secondary);
  }
  .pastille {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);
    color: var(--text-secondary);
  }
  .pastille::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: var(--radius-full);
    background: var(--accent, var(--color-secondary));
  }

  .table-wrap {
    overflow-x: auto;
  }
  .relations {
    width: 100%;
    border: none;
    border-collapse: collapse;
    font-size: var(--font-size-sm);
  }
  .relations th,
  .relations td {
    padding: var(--spacing-3);
    text-align: left;
    border: none;
    border-top: 1px solid var(--table-border);
    height: auto;
    margin: 0;
  }
  .relations thead th {
    background: var(--table-header-bg);
    color: var(--text-accent);
    border-top: none;
  }
  .relations tbody th {
    color: var(--text-primary);
    white-space: nowrap;
  }
  .relations td {
    color: var(--table-text);
  }

  /* Butin : nom + méta à gauche, prix aligné à droite */
  .loot {
    display: grid;
    gap: var(--spacing-2);
  }
  .loot-item {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--spacing-1) var(--spacing-4);
    align-items: start;
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .loot-name {
    color: var(--text-primary);
  }
  .loot-item .meta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1) var(--spacing-3);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .loot-item .rarity {
    color: var(--rarity, var(--text-secondary));
    font-weight: var(--font-weight-medium);
  }
  .loot-item .rarity::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: var(--spacing-1);
    border-radius: var(--radius-full);
    background: currentColor;
  }
  .price {
    grid-row: 1 / span 2;
    grid-column: 2;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .price small {
    display: block;
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .price strong {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-warning-text);
    white-space: nowrap;
  }
  .price.none strong {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-regular);
    color: var(--text-subtle);
  }
  .loot-item p {
    grid-column: 1 / -1;
    margin: var(--spacing-1) 0 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .loot-note {
    margin: var(--spacing-2) 0 0;
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }
</style>
