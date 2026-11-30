<script lang="ts" setup>
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import ARTICLES from '@/data/articles_index.json'
  import { toast } from 'vue3-toastify'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import WikiSections from '@/components/WikiSections.vue'
  import { useViewArticle } from '@/composables/useViewArticle'
  import { getImageUrl } from '@/composables/useImages'
  import { useMarkArticle } from '@/composables/useMarkArticle'
  import { malusJoueur } from '@/composables/useMonsterBuilder.js'

  const ARTICLE_TYPE = 'monstre'

  const route = useRoute()
  const router = useRouter()
  const { markedArticle, markArticle, unmarkArticle } = useMarkArticle()

  const ARTICLE = ref<any>(null)
  const ARTICLE_BASE = ref<any>(null)

  // Libellés des attributs (clés JSON inchangées : agi = DEX, cha = SAG)
  const ATTRIBUTS = [
    { key: 'for', label: 'FOR' },
    { key: 'agi', label: 'DEX' },
    { key: 'int', label: 'INT' },
    { key: 'cha', label: 'SAG' }
  ]

  const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`)
  const specimen = computed(() => String(ARTICLE_BASE.value?.id ?? '').padStart(3, '0'))
  const famille = computed(() => ARTICLE.value?.tags?.[0])
  const estMarque = computed(() =>
    markedArticle.value.some(
      (art: any) => ARTICLE_BASE.value?.type === art.type && ARTICLE_BASE.value?.id === art.id
    )
  )

  // Malus du joueur pour toucher, selon la DEX du monstre (même barème que le créateur)
  const malus = computed(() => {
    const dex = ARTICLE.value?.attributs?.agi
    if (dex == null) return null
    const m = malusJoueur(dex)
    return m === 0 ? 'aucun malus pour le toucher' : `${m} pour le toucher`
  })

  const errorDetect = ref(false)
  const initData = (type: string) => {
    const articleId = route.params.id

    ARTICLE_BASE.value = ARTICLES.find(
      (article) => article.id === Number(articleId) && article.type === type
    )

    import(`@/data/articles/${type}/article_${articleId}.json`)
      .then((module) => {
        ARTICLE.value = module.default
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
      toast.error('Article non trouvé', {
        theme: 'dark'
      })
    }
  })
</script>

<template>
  <WikiAsideMenu></WikiAsideMenu>

  <div
    id="wiki_container"
    class="wiki-article bestiaire"
    v-if="ARTICLE_BASE && ARTICLE"
  >
    <WikiBreadcrumbs></WikiBreadcrumbs>

    <header class="beast-head">
      <div>
        <div class="tags">
          <span
            v-for="value in ARTICLE.tags"
            :key="value"
            class="tag"
            >{{ value }}</span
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
        <!-- Action liée à la fiche : sous le titre, avec un libellé explicite -->
        <button
          type="button"
          class="save"
          :class="{ saved: estMarque }"
          :aria-pressed="estMarque"
          @click="
            estMarque
              ? unmarkArticle(ARTICLE_BASE.type, ARTICLE_BASE.id)
              : markArticle(ARTICLE_BASE.type, ARTICLE_BASE.id)
          "
        >
          <span
            v-show="estMarque"
            aria-hidden="true"
            ><i class="fas fa-bookmark"></i
          ></span>
          <span
            v-show="!estMarque"
            aria-hidden="true"
            ><i class="far fa-bookmark"></i
          ></span>
          {{ estMarque ? 'Sauvegardée' : 'Sauvegarder' }}
        </button>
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
            :src="getImageUrl(ARTICLE_BASE.image)"
            :alt="ARTICLE_BASE.title"
          />
        </div>
        <figcaption>Croquis réalisé à distance prudente.</figcaption>
      </figure>

      <div class="beast-side">
        <dl class="statblock framed">
          <div
            v-if="ARTICLE.pv != null"
            class="stat"
          >
            <dt>PV</dt>
            <dd>{{ ARTICLE.pv }}</dd>
          </div>
          <div
            v-if="ARTICLE.attaque?.bonus != null"
            class="stat"
          >
            <dt>Touche du MJ</dt>
            <dd>
              1D20 ≤ {{ ARTICLE.attaque.bonus + 10 }}
              <small>({{ signed(ARTICLE.attaque.bonus) }})</small>
            </dd>
          </div>
          <div
            v-if="ARTICLE.attaque?.degats"
            class="stat"
          >
            <dt>Dégâts</dt>
            <dd>{{ ARTICLE.attaque.degats }}</dd>
          </div>
          <div
            v-if="ARTICLE.attributs?.agi != null"
            class="stat"
          >
            <dt>DEX</dt>
            <dd>
              {{ ARTICLE.attributs.agi }} <small>({{ malus }})</small>
            </dd>
          </div>
          <div
            v-if="ARTICLE.role"
            class="stat role"
          >
            <dt>Rôle</dt>
            <dd>{{ ARTICLE.role }}</dd>
          </div>
          <div
            v-if="ARTICLE.template"
            class="stat role"
          >
            <dt>Template</dt>
            <dd>{{ ARTICLE.template }}</dd>
          </div>
          <div
            v-if="ARTICLE.attributs"
            class="attrs"
          >
            <span
              v-for="attr in ATTRIBUTS"
              :key="attr.key"
              >{{ attr.label }} <b>{{ ARTICLE.attributs[attr.key] }}</b></span
            >
          </div>
        </dl>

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

    <WikiSections
      :sections="ARTICLE.sections"
      :article-type="ARTICLE_BASE.type"
      :article-id="ARTICLE_BASE.id"
    ></WikiSections>

    <div
      class="fleuron"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.2"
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
  .beast-quote {
    margin: var(--spacing-3) 0 0;
    color: var(--text-muted);
    font-style: italic;
  }

  /* Bouton Sauvegarder : discret, libellé + icône, état actif cuivré */
  .save {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    margin-top: var(--spacing-4);
    padding: 0 var(--spacing-4);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  .save:hover {
    background: var(--state-hover-overlay);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }
  .save.saved {
    border-color: var(--color-secondary-active);
    color: var(--text-link);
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
  .statblock {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    margin: 0;
    overflow: hidden;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .stat {
    padding: var(--spacing-3) var(--spacing-4);
    border-right: 1px solid var(--divider-color);
    border-bottom: 1px solid var(--divider-color);
  }
  .stat:nth-child(3n) {
    border-right: 0;
  }
  .stat dt {
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .stat dd {
    margin: 0;
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }
  .stat dd small {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-regular);
    color: var(--text-muted);
  }
  .stat.role dd {
    font-family: var(--font-family-heading);
    color: var(--text-link);
  }
  .attrs {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2) var(--spacing-4);
    padding: var(--spacing-3) var(--spacing-4);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .attrs b {
    color: var(--text-primary);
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
    .statblock {
      grid-template-columns: repeat(2, 1fr);
    }
    .stat:nth-child(3n) {
      border-right: 1px solid var(--divider-color);
    }
    .stat:nth-child(2n) {
      border-right: 0;
    }
    .stat dd small {
      display: block;
    }
  }
</style>
