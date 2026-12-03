<script setup lang="ts">
  import { lienArticle } from '@/entities/article'

  defineProps<{
    section: any
  }>()
</script>

<template>
  <ol
    class="frise"
  >
    <template
      v-for="(e, i) in section.content"
      :key="i"
    >
      <li
        v-if="e.era"
        class="frise-ere"
      >
        {{ e.era }}
      </li>
      <li
        v-else
        :class="e.weight"
      >
        <span class="frise-date">{{ e.date }}</span>
        <span
          class="frise-pt"
          aria-hidden="true"
        ></span>
        <div>
          <h3>
            <RouterLink
              v-if="lienArticle(e.link)"
              :to="lienArticle(e.link)!.lien"
              >{{ e.title }}</RouterLink
            ><template v-else>{{ e.title }}</template>
          </h3>
          <p v-if="e.content">{{ e.content }}</p>
        </div>
      </li>
    </template>
  </ol>
</template>

<style scoped>
  /* Chronologie : frise verticale, losange plein = majeur, cramoisi = sombre */
  .frise {
    position: relative;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .frise::before {
    content: '';
    position: absolute;
    left: 92px;
    top: 6px;
    bottom: 6px;
    width: 1px;
    background: linear-gradient(var(--divider-ornamental), var(--divider-color));
  }
  .frise li {
    display: grid;
    grid-template-columns: 80px 24px 1fr;
    align-items: start;
    padding-bottom: var(--spacing-4);
  }
  .frise-date {
    padding-right: var(--spacing-1);
    text-align: right;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    color: var(--color-secondary);
  }
  .frise-pt {
    justify-self: center;
    margin-top: 5px;
    width: 9px;
    height: 9px;
    transform: rotate(45deg);
    background: var(--bg-app);
    border: 1px solid var(--color-secondary);
    position: relative;
    left: 0.5px;
  }
  .frise li.majeur .frise-pt {
    background: var(--color-secondary);
  }
  .frise li.sombre .frise-pt {
    background: var(--color-primary);
    border-color: var(--color-primary);
  }
  .frise h3 {
    margin: 0 0 2px;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-regular);
  }
  .frise li p {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .frise li.frise-ere {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    position: relative;
    padding: var(--spacing-1) 0 var(--spacing-4);
    background: var(--bg-app);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
    color: var(--text-subtle);
  }
  .frise li.frise-ere::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--divider-color);
  }
</style>
