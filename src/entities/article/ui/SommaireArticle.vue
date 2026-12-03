<script setup lang="ts">
  // Sommaire généré depuis les titres des sections (mêmes id que SectionsArticle).
  import { computed } from 'vue'

  const props = defineProps<{ sections: any[]; intro?: string }>()

  const entrees = computed(() =>
    props.sections
      .map((s, i) => ({
        titre: s.title,
        id: s.title || `section-${i}`,
        mj: s.type === 'dm-banner'
      }))
      .filter((e) => e.titre)
  )

  // Temps de lecture approximatif : tous les textes de l'article, 220 mots par minute
  const minutes = computed(() => {
    const mots = (JSON.stringify(props.sections) + (props.intro ?? '')).split(/\s+/).length
    return Math.max(1, Math.round(mots / 220))
  })

  // Le routeur est en mode hash : un lien « #id » changerait de page, on fait défiler à la main
  const aller = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
</script>

<template>
  <nav
    v-if="entrees.length > 2"
    class="sommaire"
    aria-label="Sommaire de l'article"
  >
    <p class="s-top">
      <b>Sommaire</b><small>≈ {{ minutes }} min de lecture</small>
    </p>
    <ol>
      <li
        v-for="e in entrees"
        :key="e.id"
      >
        <button
          type="button"
          :class="{ mj: e.mj }"
          @click="aller(e.id)"
        >
          {{ e.titre }}
        </button>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
  .sommaire {
    padding: var(--spacing-4) var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .s-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-2);
  }
  .s-top b {
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-regular);
  }
  .s-top small {
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: s;
  }
  li {
    counter-increment: s;
  }
  button {
    display: flex;
    gap: var(--spacing-2);
    width: 100%;
    min-height: 32px;
    padding: var(--spacing-1) 0;
    background: none;
    border: 0;
    text-align: left;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    cursor: pointer;
  }
  button::before {
    content: counter(s, upper-roman);
    flex: none;
    width: 26px;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    line-height: 1.7;
    color: var(--color-secondary-active);
  }
  button:hover {
    color: var(--text-primary);
  }
  button.mj::after {
    content: 'MJ';
    margin-left: auto;
    align-self: center;
    padding: 0 6px;
    border-radius: var(--radius-sm);
    background: var(--badge-danger-bg);
    color: var(--badge-danger-text);
    font-size: 0.65rem;
  }
</style>
