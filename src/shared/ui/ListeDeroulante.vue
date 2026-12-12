<script setup lang="ts">
  // Liste déroulante maison : s'écrit comme un <select> (v-model, .number, <option> et <optgroup>
  // dans le slot, attributs transmis au bouton) mais s'affiche avec le Select de shadcn-vue :
  // même rendu dans tous les navigateurs, clavier et lecteurs d'écran gérés par reka-ui.
  // Le bouton porte la classe .liste-deroulante (cible des styles, :deep() dans un composant).
  import { Comment, Fragment, useSlots, type VNode } from 'vue'
  import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue
  } from './select'

  defineOptions({ inheritAttrs: false })

  const props = defineProps<{
    modelValue?: unknown
    modelModifiers?: { number?: boolean }
    disabled?: boolean
    required?: boolean
    placeholder?: string
  }>()
  const emit = defineEmits<{ 'update:modelValue': [valeur: unknown] }>()
  const slots = useSlots()

  // reka réserve '' et null à « aucun choix » : une option « Tous » (value="") ou « À choisir »
  // (:value="null") passe par un jeton, rendu tel quel au parent
  const VIDE = '\u0000vide'
  const NUL = '\u0000nul'
  const versJeton = (v: unknown) => (v === '' ? VIDE : v === null ? NUL : v)
  type Valeur = string | number
  type Option = { valeur: Valeur; libelle: string; desactivee: boolean }
  type Groupe = { label?: string; options: Option[] }

  const texte = (v: unknown): string =>
    typeof v === 'string' || typeof v === 'number'
      ? String(v)
      : Array.isArray(v)
        ? v.map(texte).join('')
        : v && typeof v === 'object' && 'children' in v
          ? texte((v as VNode).children)
          : ''

  // Les v-for et v-if du slot donnent des fragments et des commentaires : on les aplatit
  const aplatir = (vnodes: unknown): VNode[] =>
    Array.isArray(vnodes)
      ? vnodes.flatMap((v: VNode) =>
          v.type === Fragment ? aplatir(v.children) : v.type === Comment ? [] : [v]
        )
      : []

  // Comme un <option> : sans value, la valeur est le texte affiché
  function versOption(v: VNode): Option {
    const libelle = texte(v.children).trim()
    const p = v.props ?? {}
    const brute = 'value' in p ? p.value : libelle
    return {
      valeur: versJeton(brute) as Valeur,
      libelle,
      desactivee: p.disabled != null && p.disabled !== false
    }
  }

  // Appelé pendant le rendu (et non dans un computed) : le slot suit l'état du parent
  function groupes(): Groupe[] {
    const liste: Groupe[] = []
    let libres: Option[] | null = null
    for (const v of aplatir(slots.default?.())) {
      if (v.type === 'optgroup') {
        libres = null
        const options = aplatir(v.children).filter((o) => o.type === 'option')
        liste.push({ label: v.props?.label, options: options.map(versOption) })
      } else if (v.type === 'option') {
        if (!libres) liste.push({ options: (libres = []) })
        libres.push(versOption(v))
      }
    }
    return liste
  }

  const valeur = () => versJeton(props.modelValue) as Valeur | undefined

  function choisir(v: unknown) {
    if (v === VIDE) emit('update:modelValue', '')
    else if (v === NUL) emit('update:modelValue', null)
    else emit('update:modelValue', props.modelModifiers?.number ? Number(v) : v)
  }
</script>

<template>
  <Select
    :model-value="valeur()"
    :disabled="disabled"
    :required="required"
    @update:model-value="choisir"
  >
    <SelectTrigger
      v-bind="$attrs"
      class="liste-deroulante"
    >
      <SelectValue :placeholder="placeholder" />
    </SelectTrigger>
    <SelectContent>
      <template
        v-for="(g, i) in groupes()"
        :key="i"
      >
        <SelectGroup v-if="g.label">
          <SelectLabel>{{ g.label }}</SelectLabel>
          <SelectItem
            v-for="o in g.options"
            :key="o.valeur"
            :value="o.valeur"
            :disabled="o.desactivee"
          >
            {{ o.libelle }}
          </SelectItem>
        </SelectGroup>
        <template v-else>
          <SelectItem
            v-for="o in g.options"
            :key="o.valeur"
            :value="o.valeur"
            :disabled="o.desactivee"
          >
            {{ o.libelle }}
          </SelectItem>
        </template>
      </template>
    </SelectContent>
  </Select>
</template>
