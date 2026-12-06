<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <blockquote
    class="exergue"
    :class="{ 'exergue-side': section.layout === 'side' }"
  >
    <span
      v-if="section.layout !== 'side'"
      class="exergue-orn"
      aria-hidden="true"
      ><span class="losange plein"></span
    ></span>
    <p>{{ section.content }}</p>
    <footer v-if="section.author">— {{ section.author }}</footer>
  </blockquote>
</template>

<style scoped>
  /* Exergue */
  .exergue {
    margin: var(--spacing-6) 0;
    padding: 0 var(--spacing-6);
    text-align: center;
  }
  .exergue-orn {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--spacing-3);
    margin-bottom: var(--spacing-3);
    color: var(--color-secondary-active);
  }

  .exergue-orn .losange {
    transform: rotate(90deg);
  }

  .exergue-orn::before,
  .exergue-orn::after {
    content: '';
    width: 60px;
    height: 1px;
    background: currentColor;
  }
  .exergue p {
    margin: 0 auto;
    max-width: 50ch;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    line-height: 1.45;
    color: var(--text-primary);
  }
  .exergue footer {
    margin-top: var(--spacing-2);
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }
  .exergue.exergue-side {
    float: right;
    width: min(260px, 45%);
    margin: var(--spacing-1) 0 var(--spacing-3) var(--spacing-5);
    padding: 0 0 0 var(--spacing-4);
    text-align: left;
    position: relative;
  }
  .exergue-side::before {
    content: '“';
    position: absolute;
    left: -8px;
    top: -12px;
    font-family: var(--font-family-decorative);
    font-size: 2.6rem;
    color: var(--color-primary);
  }
  .exergue-side p {
    font-size: var(--font-size-lg);
  }

  @media (max-width: 640px) {
    .exergue.exergue-side {
      float: none;
      width: auto;
      margin: var(--spacing-3) 0;
    }
  }
</style>
