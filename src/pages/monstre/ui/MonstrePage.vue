<script lang="ts" setup>
  import { MenuWiki, FilAriane } from '@/widgets/cadre-wiki'
  import { ArticlesLies } from '@/widgets/articles-lies'
  import { Fleuron } from '@/shared/ui'
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { chargerArticle, trouverArticle } from '@/entities/article'
  import { toast } from 'vue-sonner'
  import { SectionsArticle } from '@/widgets/sections-article'
  import { BoutonMarquePage } from '@/features/marquer-article'
  import { useViewArticle } from '@/features/suivre-lecture'
  import { getImageUrl } from '@/shared/lib'
  import { BlocStats } from '@/entities/monstre'
  import { Badge } from '@/shared/ui/badge'

  const ARTICLE_TYPE = 'monstre'

  const route = useRoute()
  const router = useRouter()

  const ARTICLE = ref<any>(null)
  const ARTICLE_BASE = ref<any>(null)

  const specimen = computed(() => String(ARTICLE_BASE.value?.id ?? '').padStart(3, '0'))
  const famille = computed(() => ARTICLE.value?.tags?.[0])

  const errorDetect = ref(false)
  const initData = (type: string) => {
    const articleId = route.params.id as string

    ARTICLE_BASE.value = trouverArticle(type, articleId)

    chargerArticle(type, articleId)
      .then((fiche) => {
        ARTICLE.value = fiche
      })
      .catch(() => {
        errorDetect.value = true
        router.push({ name: 'wiki' })
      })
      .finally(() => {
        if (!useViewArticle().isConsulted(type, articleId) && !errorDetect.value) {
          useViewArticle().consultArticle(type, articleId)
        }
      })
  }

  watch(
    () => route.params.id,
    () => {
      if (route.path.startsWith('/wiki-monstre/')) initData(ARTICLE_TYPE)
    }
  )

  onMounted(() => {
    initData(ARTICLE_TYPE)
  })

  onBeforeUnmount(() => {
    if (errorDetect.value) {
      toast.error("Cet article s'est perdu dans les archives.")
    }
  })
</script>

<template>
  <MenuWiki></MenuWiki>

  <div
    id="wiki_container"
    class="wiki-article bestiaire"
    v-if="ARTICLE_BASE && ARTICLE"
  >
    <FilAriane></FilAriane>

    <header class="beast-head">
      <div>
        <div class="tags">
          <Badge
            v-for="(value, i) in ARTICLE.tags"
            :key="value"
            :variant="i === 0 ? 'destructive' : 'default'"
            class="tw:uppercase tw:tracking-(--letter-spacing-wide)"
            >{{ value }}</Badge
          >
        </div>
        <h1 class="beast-name">{{ ARTICLE_BASE.title }}</h1>
        <p
          v-if="ARTICLE.surname"
          class="beast-epithet"
        >
          {{ ARTICLE.surname }}
        </p>
        <p
          v-if="ARTICLE.citation"
          class="beast-quote"
        >
          « {{ ARTICLE.citation }} »<span v-if="ARTICLE.citation_author">
            · {{ ARTICLE.citation_author }}</span
          >
        </p>
        <div class="beast-actions">
          <BoutonMarquePage
            :article-type="ARTICLE_BASE.type"
            :article-id="ARTICLE_BASE.id"
          ></BoutonMarquePage>
          <RouterLink
            class="rencontre"
            :to="{ path: '/outils-mj', query: { outil: 'rencontre', avec: ARTICLE_BASE.id } }"
          >
            <span
              class="losange"
              aria-hidden="true"
            ></span
            >Composer une rencontre autour
          </RouterLink>
        </div>
      </div>
      <div
        v-if="ARTICLE.menace"
        class="stamp"
      >
        <span>Menace</span>
        <b>{{ ARTICLE.menace }}</b>
        <span v-if="famille">{{ famille }}</span>
        <span class="num">Spécimen n° {{ specimen }}</span>
      </div>
    </header>

    <div class="beast-top">
      <figure class="portrait-wrap">
        <div class="portrait framed">
          <img
            v-if="getImageUrl(ARTICLE_BASE.image)"
            :src="getImageUrl(ARTICLE_BASE.image)"
            :alt="ARTICLE_BASE.title"
          />
          <!-- Pas d'illustration : emplacement orné plutôt qu'une image cassée -->
          <svg
            v-else
            class="sans-croquis"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1"
            aria-hidden="true"
          >
            <path d="M12 3l3 9-3 9-3-9z" />
            <path d="M3 12h4M17 12h4" />
            <circle
              cx="12"
              cy="12"
              r="1.5"
              fill="currentColor"
            />
          </svg>
        </div>
        <figcaption>
          {{
            getImageUrl(ARTICLE_BASE.image)
              ? 'Croquis réalisé à distance prudente.'
              : "Pas encore de croquis : le dessinateur n'est pas revenu."
          }}
        </figcaption>
      </figure>

      <div class="beast-side">
        <BlocStats :article="ARTICLE"></BlocStats>

        <dl
          v-if="ARTICLE.infos?.length"
          class="identity"
        >
          <template
            v-for="info in ARTICLE.infos"
            :key="info.label"
          >
            <dt>{{ info.label }}</dt>
            <dd>{{ info.value }}</dd>
          </template>
        </dl>
      </div>
    </div>

    <section class="presentation-text lettrine">
      <h2 class="orn-title section-title">Présentation</h2>
      <p
        v-for="(paragraph, i) in ARTICLE.presentation?.length
          ? ARTICLE.presentation
          : [ARTICLE_BASE.description]"
        :key="i"
      >
        {{ paragraph }}
      </p>
    </section>

    <SectionsArticle
      :sections="ARTICLE.sections"
      :article-type="ARTICLE_BASE.type"
      :article-id="ARTICLE_BASE.id"
    ></SectionsArticle>
    <ArticlesLies
      :links="ARTICLE.link_articles"
      :type="ARTICLE_BASE.type"
      :id="ARTICLE_BASE.id"
    ></ArticlesLies>

    <Fleuron />
  </div>
</template>

<style scoped>
  /* Fiche monstre : le seul endroit audacieux (nom burlesque, tampon, cadres) */
  .beast-head {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--spacing-6);
    align-items: start;
  }
  .beast-name {
    margin: 0;
    font-family: var(--font-family-decorative);
    font-size: clamp(2.5rem, 7vw, 4rem);
    line-height: 1;
  }
  .beast-epithet {
    margin: var(--spacing-2) 0 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  /* Sauvegarder + aller au générateur de rencontres, même allure */
  .beast-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--spacing-2);
  }
  .rencontre {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-4);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .rencontre:hover {
    background: var(--state-hover-overlay);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }
  .beast-quote {
    margin: var(--spacing-3) 0 0;
    color: var(--text-muted);
    font-style: italic;
  }

  /* Étiquette de bocal / tampon */
  .stamp {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: var(--spacing-2) var(--spacing-4);
    transform: rotate(-6deg);
    border: 3px double var(--color-primary);
    border-radius: var(--radius-sm);
    background: var(--color-danger-container);
    box-shadow: var(--shadow-sm);
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    text-align: center;
  }
  .stamp b {
    font-size: var(--font-size-3xl);
    line-height: 1;
  }
  .stamp span {
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
  }
  .stamp .num {
    margin-top: var(--spacing-1);
    padding-top: 2px;
    border-top: 1px solid currentColor;
    opacity: 0.8;
  }

  .beast-top {
    display: grid;
    grid-template-columns: 260px 1fr;
    gap: var(--spacing-6);
    align-items: stretch;
  }
  .portrait-wrap {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
  }
  .portrait {
    flex: 1;
    display: grid;
    place-items: center;
    min-height: 220px;
    overflow: hidden;
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    background: radial-gradient(
      circle at 50% 40%,
      var(--bg-surface-container),
      var(--bg-surface-container-lowest) 70%
    );
  }
  .portrait img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .sans-croquis {
    width: 64px;
    height: 64px;
    color: var(--color-secondary-active);
  }
  .portrait-wrap figcaption {
    font-size: var(--font-size-xs);
    font-style: italic;
    text-align: center;
    color: var(--text-subtle);
  }

  .beast-side {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
  }
  .identity {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: var(--spacing-1) var(--spacing-4);
    margin: 0;
    font-size: var(--font-size-sm);
  }
  .identity dt {
    color: var(--text-muted);
  }
  .identity dd {
    margin: 0;
    color: var(--text-primary);
  }

  .presentation-text p + p {
    margin-top: var(--spacing-3);
  }

  @media (max-width: 768px) {
    .beast-head,
    .beast-top {
      grid-template-columns: 1fr;
    }
    .stamp {
      justify-self: start;
    }
  }
</style>
