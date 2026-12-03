<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <aside
    class="note"
    :class="section.tone"
  >
    <svg
      v-if="section.tone === 'alerte'"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M12 3l10 18H2z" />
      <path d="M12 10v5M12 18v.5" />
    </svg>
    <svg
      v-else-if="section.tone === 'rumeur'"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8 9h8M8 12h5" />
    </svg>
    <svg
      v-else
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
</template>

<style scoped>
  /* Notes typées : la couleur passe par l'icône */
  .note.alerte svg,
  .note.alerte .note-title {
    color: var(--color-danger-text);
  }
  .note.rumeur svg,
  .note.rumeur .note-title {
    color: var(--color-info-text);
  }
  .note.rumeur p:last-child {
    font-style: italic;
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
</style>
