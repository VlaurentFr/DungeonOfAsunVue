<template>
  <div class="bookmark-trigger">
    <button
      type="button"
      aria-label="Articles sauvegardés"
      @click="openList()"
    >
      <i
        class="far fa-bookmark"
        aria-hidden="true"
      ></i>
      <span
        v-if="articles.length"
        class="count"
        >{{ articles.length }}</span
      >
    </button>
  </div>

  <!-- Rendue dans <body> : dans la barre de navigation (flou d'arrière-plan, translation),
       le fond « plein écran » restait enfermé dans la barre -->
  <Teleport to="body">
    <transition name="fade">
      <div
        v-if="isOpen"
        class="backdrop"
      >
        <OnClickOutside @trigger="closeList">
          <dialog
            open
            class="dialog"
            aria-modal="true"
            aria-labelledby="bookmark-title"
          >
            <p
              id="bookmark-title"
              class="dialog-title orn-title"
            >
              Articles sauvegardés
            </p>
            <ul
              v-if="articles.length"
              ref="listeRef"
              class="list"
            >
              <li
                v-for="article of articles"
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
              v-else
              class="empty"
            >
              Aucun signet pour l'instant. Utilisez l'icône
              <i
                class="far fa-bookmark"
                aria-hidden="true"
              ></i>
              d'un article pour le retrouver ici.
            </p>
          </dialog>
        </OnClickOutside>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { OnClickOutside } from '@vueuse/components'
  import { ARTICLES } from '@/entities/article'
  import { useMarkArticle } from '../api/marquePages'

  const route = useRoute()
  const isOpen = ref(false)
  const listeRef = ref<HTMLElement | null>(null)
  const index = ref(-1)
  const { markedArticle } = useMarkArticle()

  // Signets résolus vers leur article (ignore ceux dont l'article n'existe plus)
  const articles = computed(() =>
    markedArticle.value
      .map((m: any) => ARTICLES.find((art) => art.id === m.id && art.type === m.type))
      .filter((a): a is (typeof ARTICLES)[number] => !!a)
  )

  const openList = () => (isOpen.value = true)
  const closeList = () => (isOpen.value = false)

  watch(route, closeList)

  // Échap ferme ; flèches pour parcourir (Entrée ouvre nativement le lien focalisé)
  function handleKeydown(event: KeyboardEvent): void {
    const links = listeRef.value?.querySelectorAll('a')
    if (event.key === 'Escape') {
      closeList()
    } else if (links?.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      index.value = (index.value + step + links.length) % links.length
      links[index.value].focus()
    }
  }

  watch(isOpen, (visible) => {
    index.value = -1
    if (visible) window.addEventListener('keydown', handleKeydown)
    else window.removeEventListener('keydown', handleKeydown)
  })

  onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<style lang="css" scoped>
  .bookmark-trigger button {
    position: relative;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    background: transparent;
    color: var(--navigation-text);
    border: none;
    border-radius: var(--radius-sm);
    cursor: pointer;
  }
  .bookmark-trigger button:hover {
    background: var(--state-hover-overlay);
    color: var(--navigation-text-hover);
  }
  .count {
    position: absolute;
    top: 6px;
    right: 4px;
    min-width: 16px;
    height: 16px;
    padding: 0 3px;
    border-radius: var(--radius-full);
    background: var(--color-secondary);
    color: var(--color-on-secondary);
    font-size: 10px;
    font-weight: var(--font-weight-bold);
    line-height: 16px;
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

  .list {
    list-style: none;
    margin: 0;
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
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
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
