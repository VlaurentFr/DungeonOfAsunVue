<script setup lang="ts">
  import { paragraphes } from '../../lib/paragraphes'
  import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger
  } from '@/shared/ui/accordion'

  defineProps<{
    section: any
  }>()
</script>

<template>
  <!-- Contenu gardé dans la page (caché « until-found ») : Ctrl+F trouve et déplie les réponses -->
  <Accordion
    type="multiple"
    :unmount-on-hide="false"
  >
    <AccordionItem
      v-for="(q, i) in section.content"
      :key="i"
      :value="String(i)"
      class="question"
    >
      <AccordionTrigger class="declencheur">
        <span class="q">{{ q.q }}</span>
        <template #icon>
          <span class="q-action"
            ><span class="s-show">Afficher</span><span class="s-hide">Masquer</span></span
          >
        </template>
      </AccordionTrigger>
      <AccordionContent>
        <p
          v-for="(paragraph, j) in paragraphes(q.a)"
          :key="j"
        >
          {{ paragraph }}
        </p>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
</template>

<style scoped>
  /* Questions repliables : verbe + chevron, comme les secrets */
  .question {
    border-bottom: 1px solid var(--divider-color);
  }
  .question:first-of-type {
    border-top: 1px solid var(--divider-color);
  }
  .question :deep(.declencheur) {
    min-height: 48px;
    font-family: var(--font-family-heading);
    font-size: inherit;
    color: var(--text-primary);
  }
  .question .q {
    flex: 1;
  }
  .q-action {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    color: var(--text-link);
  }
  .q-action::after {
    content: '';
    width: 6px;
    height: 6px;
    border-right: 1.5px solid currentColor;
    border-bottom: 1.5px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .question[data-state='open'] .q-action::after {
    transform: translateY(1px) rotate(-135deg);
  }
  .question .s-hide,
  .question[data-state='open'] .s-show {
    display: none;
  }
  .question[data-state='open'] .s-hide {
    display: inline;
  }
  .question :deep(.declencheur:hover) .q-action {
    color: var(--text-link-hover);
  }
  .question p {
    margin: 0 0 var(--spacing-3) var(--spacing-5);
    max-width: 75ch;
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
  }
</style>
