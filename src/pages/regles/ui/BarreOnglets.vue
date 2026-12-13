<script setup lang="ts">
  import { ListeDeroulante } from '@/shared/ui'
  // Barre des chapitres d'une rangée, collée sous la navigation (bureau) ;
  // menu déroulant collé lui aussi sous 768 px. Styles .tabbar dans app/styles/components.css
  import { nextTick, onMounted, ref, watch } from 'vue'
  import { hasNavbar } from '@/shared/lib'
  import type { Groupe } from '../config/onglets'
  import { Infobulle } from '@/shared/ui/tooltip'

  const props = defineProps<{ groupes: Groupe[]; actif: string }>()
  const emit = defineEmits<{ changer: [id: string] }>()

  // Sous ~1330 px la rangée défile : on y ramène l'onglet actif, centré.
  // Calcul à la main : scrollIntoView ferait aussi défiler la page.
  const barre = ref<HTMLElement>()
  const centrer = async () => {
    await nextTick()
    const tab = barre.value?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!barre.value || !tab) return
    barre.value.scrollLeft = tab.offsetLeft - (barre.value.clientWidth - tab.offsetWidth) / 2
  }
  // Cinzel élargit les onglets en arrivant : on recentre une fois les polices chargées
  onMounted(() => document.fonts.ready.then(centrer))
  watch(() => props.actif, centrer)
</script>

<template>
  <!-- Comme le menu du wiki : collée sous la navigation, ou tout en haut quand elle se masque -->
  <div
    class="tabbar-colle"
    :class="{ hasNavbar }"
  >
    <nav
      ref="barre"
      class="tabbar"
      aria-label="Chapitres des règles"
    >
      <div
        v-for="groupe in groupes"
        :key="groupe.nom"
        class="tabgroup"
        :class="{ mj: groupe.nom === 'MJ', memo: groupe.nom === 'Mémo' }"
      >
        <span class="tabgroup-name">{{ groupe.nom }}</span>
        <Infobulle
          v-for="onglet in groupe.onglets"
          :key="onglet.id"
          :texte="onglet.long"
          ><button
            type="button"
            class="tab"
            :aria-current="actif === onglet.id ? 'page' : undefined"
            @click="emit('changer', onglet.id)"
          >
            {{ onglet.court }}
          </button></Infobulle
        >
      </div>
    </nav>
    <label
      class="sr-only"
      for="tab-select"
      >Chapitre des règles</label
    >
    <ListeDeroulante
      id="tab-select"
      class="tabselect"
      :model-value="actif"
      @update:model-value="(v: unknown) => emit('changer', v as string)"
    >
      <optgroup
        v-for="groupe in groupes"
        :key="groupe.nom"
        :label="groupe.nom"
      >
        <option
          v-for="onglet in groupe.onglets"
          :key="onglet.id"
          :value="onglet.id"
        >
          {{ onglet.long }}
        </option>
      </optgroup>
    </ListeDeroulante>
  </div>
</template>
