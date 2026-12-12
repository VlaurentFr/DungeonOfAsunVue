<template>
  <div
    class="search-trigger"
    :class="{ iconOnly: iconOnly }"
  >
    <button
      type="button"
      :aria-label="iconOnly ? 'Rechercher un article' : undefined"
      @click="ouvert = true"
    >
      <i
        class="fas fa-search"
        aria-hidden="true"
      ></i
      >{{ !iconOnly ? 'Rechercher un article…' : '' }}
    </button>
  </div>

  <Dialog v-model:open="ouvert">
    <DialogContent class="tw:gap-3 tw:p-4 tw:sm:max-w-[520px]">
      <DialogTitle class="orn-title">Rechercher dans le wiki</DialogTitle>
      <Command>
        <CommandInput
          v-model="searchQuery"
          aria-label="Rechercher un article"
          placeholder="Un peuple, une faction, un monstre…"
        />
        <CommandList class="tw:mt-3 tw:max-h-[50vh]">
          <CommandItem
            v-for="article of resultats"
            :key="article.type + article.id"
            :value="article.type + article.id"
            class="resultat"
            @select="ouvrir(article)"
          >
            <span class="result-head">
              <strong>{{ article.title }}</strong>
              <span class="result-type">{{ article.type }}</span>
            </span>
            <span class="result-desc">
              {{ article.description.slice(0, 90) }}{{ article.description.length > 90 ? '…' : '' }}
            </span>
          </CommandItem>
        </CommandList>
      </Command>
      <p
        v-if="searchQuery && !resultats.length"
        class="empty"
      >
        Rien dans les archives pour « {{ searchQuery }} ». Essayez un autre mot.
      </p>
      <DialogDescription class="hint">
        <kbd>↑</kbd> <kbd>↓</kbd> pour parcourir · <kbd>Entrée</kbd> pour ouvrir ·
        <kbd>Échap</kbd> pour fermer
      </DialogDescription>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ARTICLES } from '@/entities/article'
  import { Command, CommandInput, CommandItem, CommandList } from '@/shared/ui/command'
  import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'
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
  const ouvert = ref(false)

  watch(route, () => (ouvert.value = false))

  const ouvrir = (article: (typeof ARTICLES)[number]) => router.push(article.url + '/' + article.id)

  const resultats = computed(() => {
    if (searchQuery.value === '') return []
    const q = searchQuery.value.toUpperCase()
    const filtres = ARTICLES.filter(
      (article) =>
        article.description.toUpperCase().includes(q) || article.title.toUpperCase().includes(q)
    )
    // un même article peut figurer dans plusieurs catégories
    return filtres.filter(
      (a, i) => filtres.findIndex((b) => b.id === a.id && b.type === a.type) === i
    )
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
  .resultat {
    flex-direction: column;
    align-items: stretch;
    gap: var(--spacing-1);
    padding: var(--spacing-3);
    color: var(--text-secondary);
    cursor: pointer;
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
</style>
