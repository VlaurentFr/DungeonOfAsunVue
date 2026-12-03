<script setup lang="ts">
  // Lecture d'un livre de la Bibliothèque d'Eone : le texte de l'auteur, tel quel,
  // précédé de la seule voix extérieure, celle du bibliothécaire.
  import { computed, onBeforeUnmount, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import { lienArticle } from '@/entities/article'
  import { chargerLivre, type Livre } from '@/entities/livre'
  import { Fleuron } from '@/shared/ui'
  import { MenuWiki, FilAriane } from '@/widgets/cadre-wiki'

  const route = useRoute()
  const router = useRouter()
  const livre = ref<Livre | null>(null)
  const introuvable = ref(false)

  watch(
    () => route.params.id,
    (id) => {
      if (!id) return
      livre.value = null
      chargerLivre(id as string)
        .then((l) => (livre.value = l))
        .catch(() => {
          introuvable.value = true
          router.push({ name: 'bibliotheque' })
        })
    },
    { immediate: true }
  )
  onBeforeUnmount(() => {
    if (introuvable.value)
      toast.error('Ce livre a été emprunté et jamais rendu.', { theme: 'dark' })
  })

  const auteur = computed(() =>
    livre.value?.auteur.lien ? lienArticle(livre.value.auteur.lien) : null
  )
  const colophon = computed(() =>
    [livre.value?.lieu && `Écrit à ${livre.value.lieu}`, livre.value?.date]
      .filter(Boolean)
      .join(', ')
  )
  // Routeur en mode hash : un lien #ancre changerait de route
  const aller = (i: number) => document.getElementById(`chapitre-${i}`)?.scrollIntoView()
</script>

<template>
  <MenuWiki></MenuWiki>

  <article
    id="wiki_container"
    class="wiki-article livre"
  >
    <FilAriane></FilAriane>

    <template v-if="livre">
      <header class="entete">
        <h1 class="article-title">{{ livre.titre }}</h1>
        <p class="auteur">
          par
          <RouterLink
            v-if="auteur"
            :to="auteur.lien"
            >{{ livre.auteur.nom }}</RouterLink
          ><template v-else>{{ livre.auteur.nom }}</template>
        </p>
        <p
          v-if="colophon"
          class="colophon"
        >
          {{ colophon }}
        </p>
      </header>

      <aside
        v-if="livre.note || livre.fiabilite"
        class="bibliothecaire"
        aria-label="Note du bibliothécaire"
      >
        <p class="bibliothecaire-titre">
          Note du bibliothécaire<span
            v-if="livre.fiabilite"
            class="fiabilite"
            >{{ livre.fiabilite }}</span
          >
        </p>
        <p v-if="livre.note">{{ livre.note }}</p>
      </aside>

      <nav
        v-if="livre.chapitres.length > 1"
        class="table"
        aria-label="Chapitres"
      >
        <p class="table-titre">Table des chapitres</p>
        <ol>
          <li
            v-for="(c, i) in livre.chapitres"
            :key="i"
          >
            <button
              type="button"
              @click="aller(i)"
            >
              {{ c.titre }}
            </button>
          </li>
        </ol>
      </nav>

      <div class="texte">
        <section
          v-if="livre.preface.length"
          class="preface"
        >
          <p
            v-for="(p, i) in livre.preface"
            :key="i"
          >
            {{ p }}
          </p>
        </section>

        <section
          v-for="(c, i) in livre.chapitres"
          :id="`chapitre-${i}`"
          :key="i"
          class="chapitre"
          :class="{ lettrine: i === 0 }"
        >
          <h2 class="chapitre-titre">{{ c.titre }}</h2>
          <p
            v-for="(p, j) in c.paragraphes"
            :key="j"
          >
            {{ p }}
          </p>
        </section>
      </div>

      <footer class="fin">
        <Fleuron />
        <RouterLink
          to="/bibliotheque"
          class="retour"
          >Reposer le livre et retourner aux rayonnages</RouterLink
        >
      </footer>
    </template>
  </article>
</template>

<style scoped>
  /* Une colonne de lecture, comme une page imprimée */
  .livre > * {
    max-width: 68ch;
  }
  .entete {
    margin-top: var(--spacing-4);
  }
  .auteur {
    margin: var(--spacing-3) 0 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-secondary);
  }
  .colophon {
    margin: var(--spacing-1) 0 0;
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }

  /* La voix du bibliothécaire : encadrée, à part du texte de l'auteur */
  .bibliothecaire {
    padding: var(--spacing-4) var(--spacing-5);
    background: var(--bg-surface-container);
    border: 1px dashed var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .bibliothecaire p {
    margin: 0;
  }
  .bibliothecaire-titre {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2) var(--spacing-3);
    margin-bottom: var(--spacing-2) !important;
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .fiabilite {
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    color: var(--text-link);
  }

  .table-titre {
    margin: 0 0 var(--spacing-2);
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .table ol {
    margin: 0;
    padding-left: var(--spacing-6);
    color: var(--text-muted);
  }
  .table button {
    min-height: 32px;
    padding: 0;
    background: none;
    border: 0;
    color: var(--text-link);
    text-align: left;
    cursor: pointer;
  }
  .table button:hover {
    color: var(--text-link-hover);
    text-decoration: underline;
  }

  .texte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-10);
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
  }
  .texte p {
    margin: 0 0 var(--spacing-4);
  }
  .preface {
    font-style: italic;
  }
  .chapitre {
    scroll-margin-top: calc(var(--header-height) + var(--spacing-4));
  }
  .chapitre-titre {
    margin: 0 0 var(--spacing-5);
    font-size: var(--font-size-2xl);
    text-align: center;
  }

  .fin {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-4);
  }
  .fin :deep(.fleuron) {
    margin-top: 0;
    width: 100%;
  }
  .retour {
    font-size: var(--font-size-sm);
  }
</style>
