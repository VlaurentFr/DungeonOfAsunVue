import { useScroll } from '@vueuse/core'
import { ref, watch } from 'vue'

/** Barre de navigation visible : masquée quand on descend, réaffichée quand on remonte */
const hasNavbar = ref(true)

const useNavbar = () => {
  const { directions } = useScroll(document)

  watch(directions, (sens) => {
    if (sens.top) hasNavbar.value = true
    else if (sens.bottom) hasNavbar.value = false
  })
}

export { useNavbar, hasNavbar }
