<template>
  <div
    class="search-trigger"
    :class="{ iconOnly: iconOnly }"
  >
    <button
      type="button"
      :aria-label="iconOnly ? 'Rechercher un article' : undefined"
      @click="openSearch()"
    >
      <i
        class="fas fa-search"
        aria-hidden="true"
      ></i
      >{{ !iconOnly ? 'Rechercher un article…' : '' }}
    </button>
  </div>

  <!-- Rendue dans <body> : dans la barre de navigation (flou d'arrière-plan, translation),
       le fond « plein écran » restait enfermé dans la barre -->
  <Teleport to="body">
    <transition name="fade">
      <div
        v-if="searchOpenned"
        class="backdrop"
      >
        <OnClickOutside @trigger="closeSearch">
          <dialog
            open
            class="dialog"
            aria-modal="true"
            aria-labelledby="search-title"
          >
            <p
              id="search-title"
              class="dialog-title orn-title"
            >
              Rechercher dans le wiki
            </p>
            <label
              for="searchBar"
              class="sr-only"
              >Rechercher un article</label
            >
            <input
              v-model="searchQuery"
              type="search"
              ref="searchbar"
              id="searchBar"
              autocomplete="off"
              placeholder="Un peuple, une faction, un monstre…"
            />
            <ul
              ref="listeRef"
              class="list"
            >
              <li
                v-for="article of comp__ARTICLES"
                :key="article.type + article.id"
              >
                <RouterLink :to="article.url + '/' + article.id">
                  <span class="result-head">
                    <strong>{{ article.title }}</strong>
                    <span class="result-type">{{ article.type }}</span>
                  </span>
                  <span class="result-desc">
                    {{ article.description.slice(0, 90)
                    }}{{ article.description.length > 90 ? '…' : '' }}
                  </span>
                </RouterLink>
              </li>
            </ul>
            <p
              v-if="searchQuery && !comp__ARTICLES.length"
              class="empty"
            >
              Rien dans les archives pour « {{ searchQuery }} ». Essayez un autre mot.
            </p>
            <p class="hint">
              <kbd>↑</kbd> <kbd>↓</kbd> pour parcourir · <kbd>Entrée</kbd> pour ouvrir ·
              <kbd>Échap</kbd> pour fermer
            </p>
          </dialog>
        </OnClickOutside>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { OnClickOutside } from '@vueuse/components'
  import { ARTICLES } from '@/entities/article'
  import { useFocusWithin } from '@vueuse/core'
  import { searchQuery } from '../model/recherche'

  defineProps({
    iconOnly: {
      type: Boolean,
      required: false,
      default: false
    }
  })

  const route = useRoute()
  const router = useRouter()

  watch(route, async () => {
    await nextTick()
    closeSearch()
  })

  const searchbar = ref<HTMLElement | null>(null)
  const searchOpenned = ref(false)

  const openSearch = async () => {
    searchOpenned.value = true
    await nextTick()
    if (searchbar.value) {
      searchbar.value.focus()
    }
  }

  const closeSearch = () => {
    searchOpenned.value = false
  }
  const listeRef = ref<HTMLElement | null>(null)
  const index = ref(-1)

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      closeSearch()
    } else if (event.key === 'Enter' && comp__ARTICLES.value.length && focusedSearchBar) {
      router.push(comp__ARTICLES.value[0].url + '/' + comp__ARTICLES.value[0].id)
    } else if (event.key === 'ArrowUp') {
      if (index.value === 0 && listeRef.value?.querySelectorAll('a')) {
        index.value = listeRef.value?.querySelectorAll('a')?.length - 1 || 0
      } else {
        index.value--
      }

      listeRef.value?.querySelectorAll('a')?.[index.value].focus()
    } else if (event.key === 'ArrowDown' && listeRef.value?.querySelectorAll('a')) {
      if (index.value < listeRef.value?.querySelectorAll('a')?.length - 1) {
        index.value++
      } else {
        index.value = 0
      }
      listeRef.value?.querySelectorAll('a')?.[index.value].focus()
    }
  }
  const { focused: focusedSearchBar } = useFocusWithin(searchbar)

  watch(searchOpenned, (visible) => {
    if (visible) {
      window.addEventListener('keydown', handleKeydown)
    } else {
      window.removeEventListener('keydown', handleKeydown)
    }
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown)
  })

  const comp__ARTICLES = computed(() => {
    if (searchQuery.value === '') return []
    else {
      const filteredArticles = ARTICLES.filter(
        (article) =>
          article.description.toUpperCase().includes(searchQuery.value.toUpperCase()) ||
          article.title.toUpperCase().includes(searchQuery.value.toUpperCase())
      )
      const result: typeof ARTICLES = []
      filteredArticles.map((article) => {
        if (result.some((a) => a.id === article.id && a.type === article.type)) return
        result.push(article)
      })
      return result
    }
  })
</script>

<style lang="css" scoped>
  .search-trigger button {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    width: 100%;
    min-height: 44px;
    padding: 0 var(--spacing-4);
    background: var(--input-bg);
    color: var(--input-placeholder);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    cursor: pointer;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .search-trigger button:hover {
    border-color: var(--input-border-hover);
    color: var(--text-secondary);
  }
  .iconOnly button {
    width: 44px;
    justify-content: center;
    padding: 0;
    background: transparent;
    border-color: transparent;
    color: var(--navigation-text);
  }
  .iconOnly button:hover {
    background: var(--state-hover-overlay);
    border-color: transparent;
    color: var(--navigation-text-hover);
  }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 1500;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 15vh var(--spacing-4) 0;
    background: var(--bg-overlay);
  }

  .dialog {
    position: static;
    width: 100%;
    max-width: 520px;
    margin: 0;
    padding: var(--spacing-4);
    background: var(--card-bg);
    color: var(--text-primary);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    box-shadow: var(--shadow-xl);
  }
  .dialog-title {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    margin: 0 0 var(--spacing-3);
  }
  #searchBar {
    width: 100%;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
  }
  #searchBar::placeholder {
    color: var(--input-placeholder);
  }

  .list {
    list-style: none;
    margin: var(--spacing-3) 0 0;
    padding: 0;
    max-height: 50vh;
    overflow: auto;
  }
  .list a {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    padding: var(--spacing-3);
    border-radius: var(--radius-sm);
    text-decoration: none;
    color: var(--text-secondary);
  }
  .list a:hover,
  .list a:focus-visible {
    background: var(--card-bg-hover);
    color: var(--text-secondary);
  }
  .result-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--spacing-3);
  }
  .result-head strong {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
  .result-type {
    flex: none;
    font-size: var(--font-size-xs);
    color: var(--text-link);
    text-transform: capitalize;
  }
  .result-desc {
    font-size: var(--font-size-sm);
  }

  .empty {
    margin: var(--spacing-4) 0 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .hint {
    margin: var(--spacing-3) 0 0;
    color: var(--text-subtle);
    font-size: var(--font-size-xs);
  }
  kbd {
    font-family: var(--font-family-body);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-xs);
    padding: 0 var(--spacing-1);
  }
  @media (max-width: 768px) {
    .hint {
      display: none;
    }
  }

  .fade-enter-active,
  .fade-leave-active {
    transition: opacity var(--transition-normal);
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
</style>
