<template>
  <nav
    class="breadcrumbs"
    aria-label="Fil d'Ariane"
  >
    <ol>
      <li>
        <router-link to="/wiki">Wiki</router-link>
      </li>
      <li
        v-for="(crumb, index) in allCrumbs"
        :key="index"
      >
        <span
          v-if="index === allCrumbs.length - 1"
          aria-current="page"
          >{{ crumb?.label }}</span
        >
        <router-link
          v-else
          :to="{ path: crumb?.path ?? '/' }"
          >{{ crumb?.label }}</router-link
        >
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
  import { hasNavbar } from '@/composables/useNavbar'
  import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { OnClickOutside } from '@vueuse/components'
  import ARTICLES from '@/data/articles_index.json'
  import { useFocusWithin } from '@vueuse/core'

  const route = useRoute()
  const router = useRouter()

  // 1. Récupération de tous les chemins valides
  const allCrumbs = computed(() => {
    const activeCrumbs = route.matched
      .filter((item) => item.meta && item.meta.breadcrumb)
      .map((item) => {
        // 1. Gestion mixte : exécute la fonction si dynamique, sinon prend la chaîne
        const label =
          typeof item.meta.breadcrumb === 'function'
            ? item.meta.breadcrumb(route)
            : item.meta.breadcrumb

        // 2. Résolution du chemin (remplace :id par la vraie valeur s'il y en a)
        let resolvedPath = item.path
        Object.keys(route.params).forEach((key) => {
          if (route.params[key]) {
            resolvedPath = resolvedPath.replace(`:${key}`, route.params[key] as string)
          }
        })

        return {
          label,
          path: resolvedPath
        }
      })

    const crumbs = activeCrumbs[0].path.split('/')
    const other = crumbs.slice(0, crumbs.length - 1)

    let tab = other.map((crumb) => {
      const pathRouting = router.getRoutes().find((r) => '/' + crumb === r.path && r.path !== '/')
      if (pathRouting) {
        const label =
          typeof pathRouting.meta.breadcrumb === 'function'
            ? pathRouting.meta.breadcrumb(route)
            : pathRouting.meta.breadcrumb

        // 2. Résolution du chemin (remplace :id par la vraie valeur s'il y en a)
        let resolvedPath = pathRouting.path
        Object.keys(route.params).forEach((key) => {
          if (route.params[key]) {
            resolvedPath = resolvedPath.replace(`:${key}`, route.params[key] as string)
          }
        })

        return {
          label,
          path: resolvedPath
        }
      }
    })

    tab = tab.filter((item) => !!item)
    return [...tab, ...activeCrumbs]
  })

  // 2. Logique de troncature si plus de 4 éléments
  const visibleCrumbs = computed(() => {
    const crumbs = allCrumbs.value
    if (crumbs.length <= 4)
      return crumbs.map((crumb) => {
        return { isDropdown: false, hiddenItems: [], ...crumb }
      })

    // On garde le premier, et les deux derniers
    return [
      { isDropdown: false, hiddenItems: [], ...crumbs[0] },
      { isDropdown: true, hiddenItems: crumbs.slice(1, -2), ...crumbs[0] },
      { isDropdown: false, hiddenItems: [], ...crumbs.slice(-2) }
    ]
  })
</script>

<style lang="css" scoped>
  ol {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-1) var(--spacing-2);
    margin: 0 0 var(--spacing-6);
    padding: 0;
    list-style: none;
    font-size: var(--font-size-sm);
  }
  li {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    color: var(--text-muted);
  }
  li:not(:last-child)::after {
    content: '›';
    color: var(--text-subtle);
  }
  a {
    color: var(--text-link);
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  a:hover {
    color: var(--text-link-hover);
    text-decoration: underline;
  }
  [aria-current='page'] {
    color: var(--text-primary);
  }
</style>
