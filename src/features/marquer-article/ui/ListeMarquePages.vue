<template>
  <div class="bookmark-trigger">
    <button
      type="button"
      aria-label="Articles sauvegardés"
      @click="isOpen = true"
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

  <Dialog v-model:open="isOpen">
    <DialogContent
      class="tw:gap-3 tw:p-4 tw:sm:max-w-[520px]"
      :aria-describedby="undefined"
    >
      <DialogTitle class="orn-title">Articles sauvegardés</DialogTitle>
      <!-- Command sans champ : flèches pour parcourir, Entrée pour ouvrir -->
      <Command v-if="articles.length">
        <CommandList class="tw:max-h-[50vh]">
          <CommandItem
            v-for="article of articles"
            :key="article.type + article.id"
            :value="article.type + article.id"
            class="resultat"
            @select="router.push(article.url + '/' + article.id)"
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
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ARTICLES } from '@/entities/article'
  import { Command, CommandItem, CommandList } from '@/shared/ui/command'
  import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog'
  import { useMarkArticle } from '../api/marquePages'

  const route = useRoute()
  const router = useRouter()
  const isOpen = ref(false)
  const { markedArticle } = useMarkArticle()

  // Signets résolus vers leur article (ignore ceux dont l'article n'existe plus)
  const articles = computed(() =>
    markedArticle.value
      .map((m: any) => ARTICLES.find((art) => art.id === m.id && art.type === m.type))
      .filter((a): a is (typeof ARTICLES)[number] => !!a)
  )

  watch(route, () => (isOpen.value = false))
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
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
</style>
