<script setup lang="ts">
  // Filtres d'une liste du wiki (zone, public / MJ) : une puce par valeur, plusieurs actives à la fois
  import { Puce } from '@/shared/ui'

  // v-model à la main : defineModel n'est pas encore stable dans Vue 3.3
  const props = defineProps<{ options: string[]; modelValue: string[] }>()
  const emit = defineEmits<{ 'update:modelValue': [actifs: string[]] }>()

  const basculer = (option: string) =>
    emit(
      'update:modelValue',
      props.modelValue.includes(option)
        ? props.modelValue.filter((o) => o !== option)
        : [...props.modelValue, option]
    )
</script>

<template>
  <div
    class="filters"
    role="group"
    aria-label="Filtres"
  >
    <Puce
      v-for="option in options"
      :key="option"
      :active="modelValue.includes(option)"
      :mj="option === 'Dungeon Master'"
      @click="basculer(option)"
    >
      {{ option }}
    </Puce>
  </div>
</template>
