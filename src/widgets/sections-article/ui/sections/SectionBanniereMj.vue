<script setup lang="ts">
  import { SecretRepliable } from '@/features/reveler-secret'
  import { paragraphes } from '../../lib/paragraphes'

  defineProps<{
    section: any
    index: number
    articleType: string
    articleId: number
  }>()
</script>

<template>
  <SecretRepliable
    :type="articleType"
    :id="articleId"
    :index="index"
    :titre="section.title"
  >
    <p
      v-for="(paragraph, i) in paragraphes(section.content)"
      :key="i"
    >
      {{ paragraph }}
    </p>
  </SecretRepliable>
</template>

<style scoped>
  .reveal p {
    line-height: var(--line-height-relaxed);
  }
</style>
