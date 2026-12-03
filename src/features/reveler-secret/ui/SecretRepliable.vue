<script setup lang="ts">
  // Bloc Secrets du MJ : replié par défaut, et il se souvient s'il a été ouvert
  // (styles .reveal dans app/styles/components.css).
  import { useShowSecret } from '../api/secretsReveles'

  const props = defineProps<{ type: string; id: number; index: number; titre?: string }>()
  const { isShowed, toggleSecret } = useShowSecret()

  const onToggle = (e: Event) => {
    const open = (e.target as HTMLDetailsElement).open
    if (open !== isShowed(props.type, props.id, props.index)) toggleSecret(props.type, props.id, props.index)
  }
</script>

<template>
  <details
    class="reveal"
    :open="isShowed(type, id, index)"
    @toggle="onToggle"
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
        >{{ titre || 'Secrets du MJ' }}<small>Spoilers</small></span
      >
      <span class="s-action"
        ><span class="s-show">Afficher</span><span class="s-hide">Masquer</span></span
      >
    </summary>
    <slot />
  </details>
</template>
