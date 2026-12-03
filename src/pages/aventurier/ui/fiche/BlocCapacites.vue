<script setup lang="ts">
  import { computed } from 'vue'
  import SORTS from '@/data/rules/spellsAndAbilities.json'
  import ECOLES from '@/data/rules/ecoles.json'
  import { LIBELLES, type Aventurier, type Cle } from '@/entities/aventurier'

  const props = defineProps<{
    aventurier: Aventurier
    oublier: (id: string) => void
  }>()

  const ATTR_ECOLE = ECOLES.martial as Record<string, Cle>
  const jet = (s: (typeof SORTS)[number]) =>
    LIBELLES[s.category === 'Compétence Martiale' ? ATTR_ECOLE[s.subCategory] ?? 'for' : 'int']
  const capacites = computed(() =>
    props.aventurier.capacites.map((id) => SORTS.find((s) => s.id === id)).filter((s) => !!s)
  )
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-cap"
  >
    <h2
      id="t-cap"
      class="orn-title"
    >
      Sorts et compétences
    </h2>
    <ul class="liste">
      <li
        v-for="c in capacites"
        :key="c!.id"
      >
        <div>
          <strong>{{ c!.name }}</strong
          >{{ ' ' }}<small>{{ c!.cost }} · {{ c!.range }} · jet sur {{ jet(c!) }}</small>
          <p>{{ c!.desc }}</p>
        </div>
        <button
          type="button"
          class="retirer"
          :aria-label="`Oublier ${c!.name}`"
          @click="oublier(c!.id)"
        >
          ×
        </button>
      </li>
      <li
        v-if="!capacites.length"
        class="vide"
      >
        Aucune pour l’instant.
      </li>
    </ul>
  </section>
</template>

<style scoped>
  .carte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .carte h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .liste {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .liste li {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-3);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .liste strong {
    color: var(--text-primary);
  }
  .liste small {
    color: var(--text-muted);
  }
  .liste p {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }
  .liste .vide {
    color: var(--text-muted);
    font-style: italic;
  }
  .retirer {
    flex: none;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .retirer:hover {
    border-color: var(--border-default);
    color: var(--text-accent);
  }
</style>
