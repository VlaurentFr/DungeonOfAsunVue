<script lang="ts" setup>
  // Notifications du site, habillées aux tokens (carte sombre, liseré coloré selon le type).
  // On notifie avec toast.success / error / info / warning importé de 'vue-sonner'.
  import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon, XIcon } from '@lucide/vue'
  import { Toaster as Sonner } from 'vue-sonner'
</script>

<template>
  <Sonner
    class="toaster"
    :style="{
      '--normal-bg': 'var(--bg-surface-container-low)',
      '--normal-text': 'var(--text-primary)',
      '--normal-border': 'var(--border-interactive)',
      '--normal-bg-hover': 'var(--bg-surface-container-high)',
      '--normal-border-hover': 'var(--border-strong)',
      '--border-radius': 'var(--card-radius)'
    }"
    theme="dark"
    position="top-right"
    close-button
    :duration="5000"
    :toast-options="{
      closeButtonAriaLabel: 'Fermer la notification',
      closeButtonPosition: 'top-right'
    }"
  >
    <template #success-icon>
      <CircleCheckIcon class="tw:size-4 tw:text-(--color-success)" />
    </template>
    <template #info-icon>
      <InfoIcon class="tw:size-4 tw:text-(--color-info)" />
    </template>
    <template #warning-icon>
      <TriangleAlertIcon class="tw:size-4 tw:text-(--color-warning)" />
    </template>
    <template #error-icon>
      <OctagonXIcon class="tw:size-4 tw:text-(--color-danger)" />
    </template>
    <template #close-icon>
      <XIcon class="tw:size-3" />
    </template>
  </Sonner>
</template>
