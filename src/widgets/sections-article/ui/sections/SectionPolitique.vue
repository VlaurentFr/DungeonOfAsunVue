<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <div
    v-if="section.type === 'politique_list_long'"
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
    v-else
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
          <td>
            <span class="pastille">{{ entry.headline }}</span>
          </td>
          <td>{{ entry.content }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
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
</style>
