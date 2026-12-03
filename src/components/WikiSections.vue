<script setup lang="ts">
  // Rendu commun des sections d'un article du wiki (lore et bestiaire).
  // Remplace les copies du même gabarit dans chaque vue d'article.
  import { getImageUrl } from '@/composables/useImages'
  import { useShowSecret } from '@/composables/useShowSecret'
  import { prixRevente } from '@/composables/useButin'
  import { decouperTermes } from '@/composables/useGlossaire'
  import { lienArticle } from '@/composables/useLienArticle'

  const props = defineProps<{
    sections: any[]
    articleType: string
    articleId: number
  }>()

  const { isShowed, toggleSecret } = useShowSecret()

  // Garde l'état ouvert/fermé des secrets en mémoire (même comportement qu'avant)
  const onToggle = (e: Event, index: number) => {
    const open = (e.target as HTMLDetailsElement).open
    if (open !== isShowed(props.articleType, props.articleId, index)) {
      toggleSecret(props.articleType, props.articleId, index)
    }
  }

  const paragraphes = (content: string | string[]) => ([] as string[]).concat(content)

  // Numéro de figure : rang de la section image parmi les images de l'article
  const numFigure = (sIndex: number) =>
    props.sections.slice(0, sIndex + 1).filter((s) => s.type === 'image').length

  // Relations : échelle fixe Hostile → Allié
  const NIVEAUX = ['Hostile', 'Tendu', 'Neutre', 'Cordial', 'Allié']
  const COULEURS = [
    'var(--color-danger)',
    'var(--color-warning)',
    'var(--text-subtle)',
    'var(--color-info)',
    'var(--color-success)'
  ]
  const parNiveau = (content: any[], n: number) => content.filter((r) => r.level === n)

  // Lieux notables : icône selon le genre de lieu
  const ICONES_LIEU: Record<string, string> = {
    ville: 'fas fa-city',
    ruine: 'fas fa-archway',
    sanctuaire: 'fas fa-place-of-worship',
    antre: 'fas fa-dungeon',
    nature: 'fas fa-tree'
  }
</script>

<template>
  <div class="wiki-sections">
    <section
      v-for="(section, sIndex) in sections"
      :key="sIndex"
      :id="section.title || `section-${sIndex}`"
      class="wiki-section"
      :class="`type-${section.type}`"
    >
      <h2
        v-if="section.title?.length && section.type !== 'dm-banner'"
        class="orn-title section-title"
      >
        {{ section.title }}
      </h2>

      <template v-if="section.type === 'text'">
        <p
          v-for="(paragraph, i) in paragraphes(section.content)"
          :key="i"
        >
          <template
            v-for="(m, j) in decouperTermes(paragraph)"
            :key="j"
            ><span
              v-if="m.def"
              class="terme"
              tabindex="0"
              :data-def="m.def"
              >{{ m.texte }}</span
            ><template v-else>{{ m.texte }}</template></template
          >
        </p>
      </template>

      <ul
        v-else-if="section.type === 'list'"
        class="section-list"
      >
        <li
          v-for="(item, i) in section.content"
          :key="i"
        >
          {{ item }}
        </li>
      </ul>

      <figure
        v-else-if="section.type === 'image'"
        class="figure"
        :class="{ 'figure-side': section.layout === 'side' }"
      >
        <img
          :src="getImageUrl(section.content)"
          :alt="section.caption ?? ''"
        />
        <figcaption v-if="section.caption">
          <b>Fig. {{ numFigure(sIndex) }}</b>{{ section.caption }}
        </figcaption>
      </figure>

      <blockquote
        v-else-if="section.type === 'exergue'"
        class="exergue"
        :class="{ 'exergue-side': section.layout === 'side' }"
      >
        <span
          v-if="section.layout !== 'side'"
          class="exergue-orn"
          aria-hidden="true"
          ><span class="losange plein"></span
        ></span>
        <p>{{ section.content }}</p>
        <footer v-if="section.author">— {{ section.author }}</footer>
      </blockquote>

      <div
        v-else-if="section.type === 'chiffres'"
        class="kpis"
      >
        <div
          v-for="(k, i) in section.content"
          :key="i"
          class="kpi"
        >
          <b>{{ k.value }}</b>
          <small>{{ k.label }}</small>
          <em v-if="k.note">{{ k.note }}</em>
        </div>
      </div>

      <div
        v-else-if="section.type === 'retenir'"
        class="retenir framed"
      >
        <p class="retenir-titre">
          <span
            class="losange plein"
            aria-hidden="true"
          ></span
          >{{ section.label || 'À retenir' }}
        </p>
        <ul>
          <li
            v-for="(item, i) in section.content"
            :key="i"
          >
            {{ item }}
          </li>
        </ul>
      </div>

      <template v-else-if="section.type === 'versions'">
        <div class="versions">
          <div
            v-for="(v, i) in section.content"
            :key="i"
            class="version"
          >
            <p
              v-if="v.who"
              class="version-qui"
            >
              {{ v.who }}
            </p>
            <h3>{{ v.title }}</h3>
            <p>{{ v.content }}</p>
          </div>
        </div>
        <p
          v-if="section.footer"
          class="versions-foot"
        >
          {{ section.footer }}
        </p>
      </template>

      <template v-else-if="section.type === 'questions'">
        <details
          v-for="(q, i) in section.content"
          :key="i"
          class="question"
        >
          <summary>
            <span class="q">{{ q.q }}</span
            ><span class="q-action"
              ><span class="s-show">Afficher</span><span class="s-hide">Masquer</span></span
            >
          </summary>
          <p
            v-for="(paragraph, j) in paragraphes(q.a)"
            :key="j"
          >
            {{ paragraph }}
          </p>
        </details>
      </template>

      <template v-else-if="section.type === 'relations'">
        <div
          v-if="section.display !== 'liste'"
          class="echiquier"
        >
          <div
            v-for="(nom, n) in NIVEAUX"
            :key="nom"
            class="echiquier-col"
            :style="{ '--c': COULEURS[n] }"
          >
            <p class="echiquier-h">{{ nom }}</p>
            <span
              v-for="r in parNiveau(section.content, n + 1)"
              :key="r.title"
              class="echiquier-chip"
              >{{ r.title }}</span
            >
          </div>
        </div>
        <div
          v-if="section.display !== 'echiquier'"
          class="rel-list"
        >
          <div
            v-for="(r, i) in section.content"
            :key="i"
            class="rel"
            :style="{ '--c': COULEURS[r.level - 1] }"
          >
            <RouterLink
              v-if="lienArticle(r.link)"
              :to="lienArticle(r.link)!.lien"
              class="rel-nom"
              >{{ r.title }}</RouterLink
            >
            <strong
              v-else
              class="rel-nom"
              >{{ r.title }}</strong
            >
            <span
              class="rel-niveau"
              :title="`${NIVEAUX[r.level - 1]} (${r.level}/5)`"
            >
              <span
                class="rel-bar"
                aria-hidden="true"
                ><i
                  v-for="n in 5"
                  :key="n"
                  :class="{ on: n <= r.level }"
                ></i
              ></span>
              <small>{{ r.headline || NIVEAUX[r.level - 1] }}</small>
            </span>
            <p>{{ r.content }}</p>
          </div>
        </div>
      </template>

      <div
        v-else-if="section.type === 'hierarchie'"
        class="orga"
      >
        <div
          v-for="(niveau, i) in section.content"
          :key="i"
          class="orga-niv"
        >
          <div
            v-for="(n, j) in niveau"
            :key="j"
            class="orga-n"
            :class="{ top: i === 0 }"
          >
            <b>{{ n.title }}</b>
            <span v-if="n.sub">{{ n.sub }}</span>
          </div>
        </div>
      </div>

      <ol
        v-else-if="section.type === 'chronologie'"
        class="frise"
      >
        <template
          v-for="(e, i) in section.content"
          :key="i"
        >
          <li
            v-if="e.era"
            class="frise-ere"
          >
            {{ e.era }}
          </li>
          <li
            v-else
            :class="e.weight"
          >
            <span class="frise-date">{{ e.date }}</span>
            <span
              class="frise-pt"
              aria-hidden="true"
            ></span>
            <div>
              <h3>
                <RouterLink
                  v-if="lienArticle(e.link)"
                  :to="lienArticle(e.link)!.lien"
                  >{{ e.title }}</RouterLink
                ><template v-else>{{ e.title }}</template>
              </h3>
              <p v-if="e.content">{{ e.content }}</p>
            </div>
          </li>
        </template>
      </ol>

      <RouterLink
        v-else-if="section.type === 'renvoi' && lienArticle(section.link)"
        :to="lienArticle(section.link)!.lien"
        class="renvoi"
      >
        <img
          v-if="getImageUrl(lienArticle(section.link)!.image)"
          :src="getImageUrl(lienArticle(section.link)!.image)"
          alt=""
        />
        <span
          v-else
          class="renvoi-vide"
          aria-hidden="true"
        ></span>
        <span>
          <small>Voir aussi · {{ lienArticle(section.link)!.nomType }}</small>
          <b>{{ lienArticle(section.link)!.title }}</b>
        </span>
        <span
          class="renvoi-fl"
          aria-hidden="true"
          >→</span
        >
      </RouterLink>

      <template v-else-if="section.type === 'caractere'">
        <ul
          v-if="section.traits?.length"
          class="traits"
        >
          <li
            v-for="t in section.traits"
            :key="t.label"
            class="trait"
            :class="{ neg: t.neg }"
          >
            {{ t.label }}
          </li>
        </ul>
        <div class="psy">
          <div
            v-for="(col, i) in section.content"
            :key="i"
            class="psy-col"
          >
            <h3>
              <span
                class="losange plein"
                aria-hidden="true"
              ></span
              >{{ col.title }}
            </h3>
            <ul>
              <li
                v-for="(item, j) in col.items"
                :key="j"
              >
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </template>

      <div
        v-else-if="section.type === 'lieux'"
        class="lieux"
      >
        <div
          v-for="(l, i) in section.content"
          :key="i"
          class="lieu"
        >
          <span
            class="lieu-ico"
            aria-hidden="true"
          >
            <i :class="ICONES_LIEU[l.kind] ?? ICONES_LIEU.nature"></i>
          </span>
          <div>
            <h3>
              <RouterLink
                v-if="lienArticle(l.link)"
                :to="lienArticle(l.link)!.lien"
                >{{ l.title }}</RouterLink
              ><template v-else>{{ l.title }}</template>
            </h3>
            <span
              v-if="l.sub"
              class="lieu-type"
              >{{ l.sub }}</span
            >
            <p v-if="l.content">{{ l.content }}</p>
          </div>
          <span
            v-if="l.danger"
            class="lieu-danger"
            :title="`Danger ${l.danger}/5`"
          >
            <span class="sr-only">Danger {{ l.danger }} sur 5</span>
            <i
              v-for="n in 5"
              :key="n"
              class="losange"
              :class="{ plein: n <= l.danger }"
              aria-hidden="true"
            ></i>
          </span>
        </div>
      </div>

      <details
        v-else-if="section.type === 'dm-banner'"
        class="reveal"
        :open="isShowed(articleType, articleId, sIndex)"
        @toggle="onToggle($event, sIndex)"
      >
        <summary>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M8 .8l1.3 1.1 1.7-.3.7 1.6 1.6.7-.3 1.7L14.1 7l-1.1 1.3.3 1.7-1.6.7-.7 1.6-1.7-.3L8 13.2 6.7 12.1l-1.7.3-.7-1.6-1.6-.7.3-1.7L1.9 7 3 5.6l-.3-1.7 1.6-.7.7-1.6 1.7.3z"
            />
            <path
              fill="var(--bg-app)"
              d="M8 4.2l.9 1.9 2.1.3-1.5 1.5.4 2.1L8 9l-1.9 1 .4-2.1L5 6.4l2.1-.3z"
            />
          </svg>
          <span class="s-label"
            >{{ section.title || 'Secrets du MJ' }}<small>Spoilers</small></span
          >
          <span class="s-action"
            ><span class="s-show">Afficher</span><span class="s-hide">Masquer</span></span
          >
        </summary>
        <p
          v-for="(paragraph, i) in paragraphes(section.content)"
          :key="i"
        >
          {{ paragraph }}
        </p>
      </details>

      <aside
        v-else-if="section.type === 'banner'"
        class="note"
        :class="section.tone"
      >
        <svg
          v-if="section.tone === 'alerte'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M12 3l10 18H2z" />
          <path d="M12 10v5M12 18v.5" />
        </svg>
        <svg
          v-else-if="section.tone === 'rumeur'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M4 5h16v11H9l-5 4z" />
          <path d="M8 9h8M8 12h5" />
        </svg>
        <svg
          v-else
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M20 3C12 4 7 9 5 17l-1 4 4-1c8-2 12-8 12-17z" />
          <path d="M5 17l7-7" />
        </svg>
        <div>
          <p
            v-if="section.subtitle"
            class="note-title"
          >
            {{ section.subtitle }}
          </p>
          <p>{{ section.content }}</p>
        </div>
      </aside>

      <div
        v-else-if="section.type === 'cards'"
        class="cards"
      >
        <div
          v-for="(card, i) in section.content"
          :key="i"
          class="mini-card"
          :class="{ emblem: section.style === 'emblem' }"
          :style="{ '--accent': card.color }"
        >
          <span
            v-if="section.style === 'emblem'"
            class="emblem-ico"
            aria-hidden="true"
            ><span>{{ (card.title || card.headline || '?').replace(/^(L[ae] |L'|Les )/, '')[0] }}</span></span
          >
          <h3 class="mini-card-head">{{ card.headline }}</h3>
          <p
            v-if="card.title"
            class="mini-card-title"
          >
            {{ card.title }}
          </p>
          <p>{{ card.content }}</p>
        </div>
      </div>

      <div
        v-else-if="section.type === 'politique_list_long'"
        class="entries"
      >
        <div
          v-for="(entry, i) in section.content"
          :key="i"
          class="entry"
          :style="{ '--accent': entry.color }"
        >
          <p class="entry-head">
            <span class="pastille">{{ entry.headline }}</span>
            <strong v-if="entry.title">{{ entry.title }}</strong>
          </p>
          <p>{{ entry.content }}</p>
        </div>
      </div>

      <div
        v-else-if="section.type === 'politique_list'"
        class="table-wrap"
      >
        <table class="relations">
          <thead>
            <tr>
              <th scope="col">Puissance</th>
              <th scope="col">Relation</th>
              <th scope="col">Situation</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(entry, i) in section.content"
              :key="i"
              :style="{ '--accent': entry.color }"
            >
              <th scope="row">{{ entry.title }}</th>
              <td><span class="pastille">{{ entry.headline }}</span></td>
              <td>{{ entry.content }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <template v-else-if="section.type === 'loot'">
        <div class="loot">
          <div
            v-for="(item, i) in section.content"
            :key="i"
            class="loot-item"
            :style="{ '--rarity': item.color }"
          >
            <strong class="loot-name">{{ item.title }}</strong>
            <div
              v-if="prixRevente(item.rarity)"
              class="price"
              :class="{ none: item.rarity === 'Légendaire' }"
            >
              <small>Revente</small>
              <strong>{{ prixRevente(item.rarity) }}</strong>
            </div>
            <div class="meta">
              <span class="rarity">{{ item.rarity }}</span>
              <span v-if="item.kind">{{ item.kind }}</span>
              <span v-if="item.rate">{{ item.rate }}</span>
            </div>
            <p>{{ item.content }}</p>
          </div>
        </div>
        <p class="loot-note">
          Prix de revente selon la rareté (barème des Récompenses). Un objet vendu rapporte sa valeur
          entière, partagée entre les PJ.
        </p>
      </template>
    </section>
  </div>
</template>

<style scoped>
  /* Bloc (pas flex) : une figure ou un exergue en marge doit flotter sur les sections suivantes */
  .wiki-sections {
    display: flow-root;
  }
  .section-title {
    margin: var(--spacing-10) 0 var(--spacing-4);
    font-size: var(--font-size-2xl);
  }
  .wiki-section > p {
    margin: 0 0 var(--spacing-3);
    max-width: 75ch;
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
  }

  .section-list {
    margin: 0 0 var(--spacing-3);
    padding-left: var(--spacing-6);
    color: var(--text-secondary);
  }
  .section-list li {
    margin-bottom: var(--spacing-2);
  }
  .section-list li::marker {
    color: var(--color-secondary);
  }

  /* Glossaire : définition au survol ou au focus */
  .terme {
    position: relative;
    color: var(--text-primary);
    border-bottom: 1px dotted var(--color-secondary);
    cursor: help;
  }
  .terme:hover::after,
  .terme:focus::after {
    content: attr(data-def);
    position: absolute;
    left: 0;
    top: calc(100% + 6px);
    z-index: 3;
    width: min(260px, 70vw);
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    line-height: var(--line-height-normal);
    color: var(--text-secondary);
  }

  /* Figure : pleine largeur ou en marge (le texte suivant coule autour) */
  .figure {
    margin: var(--spacing-2) 0 var(--spacing-4);
  }
  .figure img {
    display: block;
    width: 100%;
    border-radius: var(--radius-sm);
  }
  .figure figcaption {
    display: flex;
    gap: var(--spacing-2);
    margin-top: var(--spacing-2);
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }
  .figure figcaption b {
    font-family: var(--font-family-heading);
    font-style: normal;
    font-weight: var(--font-weight-regular);
    color: var(--color-secondary);
  }
  /* Seul le texte coule autour d'un élément en marge ; les blocs composés passent dessous */
  .wiki-section:not(.type-text):not(.type-image):not(.type-exergue) {
    clear: both;
  }
  .figure-side {
    float: left;
    width: min(240px, 45%);
    margin: var(--spacing-1) var(--spacing-5) var(--spacing-3) 0;
  }

  /* Exergue */
  .exergue {
    margin: var(--spacing-6) 0;
    padding: 0 var(--spacing-6);
    text-align: center;
  }
  .exergue-orn {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--spacing-3);
    margin-bottom: var(--spacing-3);
    color: var(--color-secondary-active);
  }
  .exergue-orn::before,
  .exergue-orn::after {
    content: '';
    width: 60px;
    height: 1px;
    background: currentColor;
  }
  .exergue p {
    margin: 0 auto;
    max-width: 50ch;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    line-height: 1.45;
    color: var(--text-primary);
  }
  .exergue footer {
    margin-top: var(--spacing-2);
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }
  .exergue.exergue-side {
    float: right;
    width: min(260px, 45%);
    margin: var(--spacing-1) 0 var(--spacing-3) var(--spacing-5);
    padding: 0 0 0 var(--spacing-4);
    text-align: left;
    position: relative;
  }
  .exergue-side::before {
    content: '“';
    position: absolute;
    left: -8px;
    top: -12px;
    font-family: var(--font-family-decorative);
    font-size: 2.6rem;
    color: var(--color-primary);
  }
  .exergue-side p {
    font-size: var(--font-size-lg);
  }

  /* Chiffres clés */
  .kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--spacing-3);
  }
  .kpi {
    padding: var(--spacing-3) var(--spacing-4);
    text-align: center;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .kpi b {
    display: block;
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-3xl);
    font-weight: var(--font-weight-regular);
    line-height: 1.1;
    color: var(--text-primary);
  }
  .kpi small {
    display: block;
    margin-top: var(--spacing-1);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .kpi em {
    display: block;
    margin-top: var(--spacing-1);
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }

  /* À retenir */
  .retenir {
    padding: var(--spacing-5) var(--spacing-6) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .retenir-titre {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin: 0 0 var(--spacing-3);
    font-family: var(--font-family-heading);
    color: var(--text-link);
  }
  .retenir ul {
    display: grid;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .retenir li {
    display: flex;
    gap: var(--spacing-3);
    align-items: baseline;
    color: var(--text-secondary);
  }
  .retenir li::before {
    content: '';
    flex: none;
    width: 6px;
    height: 6px;
    border: 1px solid var(--color-secondary);
    transform: rotate(45deg) translateY(-2px);
  }

  /* Versions concurrentes */
  .versions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: var(--spacing-3);
  }
  .version {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .version-qui {
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
    color: var(--text-subtle);
  }
  .version h3 {
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-regular);
  }
  .version p:last-child {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .versions-foot {
    margin: var(--spacing-3) 0 0;
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }

  /* Questions repliables : verbe + chevron, comme les secrets */
  .question {
    border-bottom: 1px solid var(--divider-color);
  }
  .question:first-of-type {
    border-top: 1px solid var(--divider-color);
  }
  .question summary {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 48px;
    list-style: none;
    cursor: pointer;
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .question summary::-webkit-details-marker {
    display: none;
  }
  .question .q {
    flex: 1;
  }
  .q-action {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    color: var(--text-link);
  }
  .q-action::after {
    content: '';
    width: 6px;
    height: 6px;
    border-right: 1.5px solid currentColor;
    border-bottom: 1.5px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .question[open] .q-action::after {
    transform: translateY(1px) rotate(-135deg);
  }
  .question .s-hide,
  .question[open] .s-show {
    display: none;
  }
  .question[open] .s-hide {
    display: inline;
  }
  .question summary:hover .q-action {
    color: var(--text-link-hover);
  }
  .question > p {
    margin: 0 0 var(--spacing-3) var(--spacing-5);
    max-width: 75ch;
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
  }

  /* Relations : échiquier (résumé) puis liste (détail) */
  .echiquier {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: var(--spacing-2);
    margin-bottom: var(--spacing-5);
  }
  .echiquier-col {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
  }
  .echiquier-h {
    margin: 0;
    padding: var(--spacing-1) 0;
    border-bottom: 2px solid var(--c);
    text-align: center;
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    color: var(--text-secondary);
  }
  .echiquier-chip {
    padding: var(--spacing-1) var(--spacing-2);
    text-align: center;
    font-size: var(--font-size-sm);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
  }
  .rel {
    display: grid;
    grid-template-columns: minmax(120px, 160px) 110px 1fr;
    gap: var(--spacing-3);
    align-items: baseline;
    padding: var(--spacing-3) 0;
    border-top: 1px solid var(--divider-color);
  }
  .rel-nom {
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-regular);
    color: var(--text-primary);
  }
  a.rel-nom {
    color: var(--text-link);
  }
  .rel-niveau small {
    display: block;
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .rel-bar {
    display: flex;
    gap: 2px;
  }
  .rel-bar i {
    width: 14px;
    height: 6px;
    background: var(--bg-surface-container-highest);
  }
  .rel-bar i.on {
    background: var(--c);
  }
  .rel p {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  /* Hiérarchie */
  .orga {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .orga-niv {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--spacing-3);
    padding-top: var(--spacing-5);
  }
  .orga-niv::before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    width: 1px;
    height: var(--spacing-5);
    background: var(--color-secondary-active);
  }
  .orga-niv:first-child {
    padding-top: 0;
  }
  .orga-niv:first-child::before {
    display: none;
  }
  .orga-n {
    min-width: 150px;
    padding: var(--spacing-2) var(--spacing-4);
    text-align: center;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .orga-n.top {
    border-color: var(--color-secondary-active);
  }
  .orga-n b {
    display: block;
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-regular);
    color: var(--text-primary);
  }
  .orga-n span {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }

  /* Chronologie : frise verticale, losange plein = majeur, cramoisi = sombre */
  .frise {
    position: relative;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .frise::before {
    content: '';
    position: absolute;
    left: 92px;
    top: 6px;
    bottom: 6px;
    width: 1px;
    background: linear-gradient(var(--divider-ornamental), var(--divider-color));
  }
  .frise li {
    display: grid;
    grid-template-columns: 80px 24px 1fr;
    align-items: start;
    padding-bottom: var(--spacing-4);
  }
  .frise-date {
    padding-right: var(--spacing-1);
    text-align: right;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    color: var(--color-secondary);
  }
  .frise-pt {
    justify-self: center;
    margin-top: 5px;
    width: 9px;
    height: 9px;
    transform: rotate(45deg);
    background: var(--bg-app);
    border: 1px solid var(--color-secondary);
    position: relative;
    left: 0.5px;
  }
  .frise li.majeur .frise-pt {
    background: var(--color-secondary);
  }
  .frise li.sombre .frise-pt {
    background: var(--color-primary);
    border-color: var(--color-primary);
  }
  .frise h3 {
    margin: 0 0 2px;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-regular);
  }
  .frise li p {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .frise li.frise-ere {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    position: relative;
    padding: var(--spacing-1) 0 var(--spacing-4);
    background: var(--bg-app);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
    color: var(--text-subtle);
  }
  .frise li.frise-ere::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--divider-color);
  }

  /* Renvoi vers un article */
  .renvoi {
    display: grid;
    grid-template-columns: 56px 1fr auto;
    gap: var(--spacing-4);
    align-items: center;
    max-width: 520px;
    padding: var(--spacing-2) var(--spacing-4) var(--spacing-2) var(--spacing-2);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    text-decoration: none;
  }
  .renvoi:hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
  }
  .renvoi img,
  .renvoi-vide {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-container-high);
  }
  .renvoi small {
    display: block;
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
    color: var(--text-subtle);
  }
  .renvoi b {
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-regular);
    color: var(--text-primary);
  }
  .renvoi-fl {
    color: var(--text-link);
  }

  /* Caractère et motivations */
  .traits {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-3);
    padding: 0;
    list-style: none;
  }
  .trait {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    padding: 2px var(--spacing-3);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .trait::before {
    content: '';
    width: 5px;
    height: 5px;
    transform: rotate(45deg);
    background: var(--color-secondary);
  }
  .trait.neg::before {
    background: var(--color-primary);
  }
  .psy {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--spacing-3);
  }
  .psy-col {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .psy-col h3 {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-2);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-regular);
    color: var(--text-link);
  }
  .psy-col ul {
    margin: 0;
    padding-left: var(--spacing-5);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .psy-col li::marker {
    color: var(--color-secondary);
  }

  /* Lieux notables */
  .lieux {
    display: grid;
    gap: var(--spacing-2);
  }
  .lieu {
    display: grid;
    grid-template-columns: 36px 1fr auto;
    gap: var(--spacing-3);
    align-items: start;
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .lieu-ico {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-container-high);
    color: var(--color-secondary);
  }
  .lieu h3 {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-regular);
  }
  .lieu-type {
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }
  .lieu p {
    margin: var(--spacing-1) 0 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .lieu-danger {
    display: flex;
    gap: 6px;
    margin-top: 6px;
  }
  .lieu-danger .losange {
    width: 8px;
    height: 8px;
    border-color: var(--color-danger);
  }
  .lieu-danger .losange.plein {
    background: var(--color-danger);
  }

  /* Notes typées : la couleur passe par l'icône */
  .note.alerte svg,
  .note.alerte .note-title {
    color: var(--color-danger-text);
  }
  .note.rumeur svg,
  .note.rumeur .note-title {
    color: var(--color-info-text);
  }
  .note.rumeur p:last-child {
    font-style: italic;
  }

  /* Cartes avec emblème */
  .mini-card.emblem {
    display: grid;
    grid-template-columns: 40px 1fr;
    column-gap: var(--spacing-3);
  }
  .mini-card.emblem > :not(.emblem-ico) {
    grid-column: 2;
  }
  .emblem-ico {
    grid-row: span 3;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 1px solid var(--color-secondary-active);
    transform: rotate(45deg) scale(0.75);
  }
  .emblem-ico span {
    transform: rotate(-45deg);
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-xl);
    color: var(--color-secondary);
  }
  .mini-card.emblem .mini-card-head::before {
    display: none;
  }

  @media (max-width: 640px) {
    .echiquier {
      grid-template-columns: 1fr;
    }
    .echiquier-col {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
    }
    .echiquier-h {
      flex-basis: 100%;
      text-align: left;
    }
    .rel {
      grid-template-columns: 1fr auto;
    }
    .rel p {
      grid-column: 1 / -1;
    }
    .figure-side,
    .exergue.exergue-side {
      float: none;
      width: auto;
      margin: var(--spacing-3) 0;
    }
  }

  .type-dm-banner,
  .type-retenir,
  .type-renvoi {
    margin-top: var(--spacing-6);
  }
  .reveal p {
    line-height: var(--line-height-relaxed);
  }

  /* Note / conseil : icône plume, pas de bordure collée */
  .note {
    display: flex;
    gap: var(--spacing-3);
    align-items: flex-start;
    margin: var(--spacing-6) 0;
    padding: var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .note svg {
    flex: none;
    width: 22px;
    height: 22px;
    margin-top: 2px;
    color: var(--color-secondary);
  }
  .note p {
    margin: 0;
    color: var(--text-secondary);
    font-style: italic;
  }
  .note .note-title {
    margin-bottom: var(--spacing-1);
    font-family: var(--font-family-heading);
    font-style: normal;
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-link);
  }

  /* Cartes : la couleur du lore passe par un losange devant le titre */
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--spacing-3);
  }
  .mini-card {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .mini-card-head {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-primary);
  }
  .mini-card-head::before {
    content: '';
    flex: none;
    width: 6px;
    height: 6px;
    background: var(--accent, var(--color-secondary));
    transform: rotate(45deg);
  }
  .mini-card-title {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .mini-card p {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  /* Entrées (politique, capacités) : pastille colorée */
  .entries {
    display: grid;
    gap: var(--spacing-2);
  }
  .entry {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .entry-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
  }
  .entry-head strong {
    color: var(--text-primary);
  }
  .entry > p:last-child {
    margin: 0;
    color: var(--text-secondary);
  }
  .pastille {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);
    color: var(--text-secondary);
  }
  .pastille::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: var(--radius-full);
    background: var(--accent, var(--color-secondary));
  }

  .table-wrap {
    overflow-x: auto;
  }
  .relations {
    width: 100%;
    border: none;
    border-collapse: collapse;
    font-size: var(--font-size-sm);
  }
  .relations th,
  .relations td {
    padding: var(--spacing-3);
    text-align: left;
    border: none;
    border-top: 1px solid var(--table-border);
    height: auto;
    margin: 0;
  }
  .relations thead th {
    background: var(--table-header-bg);
    color: var(--text-accent);
    border-top: none;
  }
  .relations tbody th {
    color: var(--text-primary);
    white-space: nowrap;
  }
  .relations td {
    color: var(--table-text);
  }

  /* Butin : nom + méta à gauche, prix aligné à droite */
  .loot {
    display: grid;
    gap: var(--spacing-2);
  }
  .loot-item {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--spacing-1) var(--spacing-4);
    align-items: start;
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .loot-name {
    color: var(--text-primary);
  }
  .loot-item .meta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1) var(--spacing-3);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .loot-item .rarity {
    color: var(--rarity, var(--text-secondary));
    font-weight: var(--font-weight-medium);
  }
  .loot-item .rarity::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: var(--spacing-1);
    border-radius: var(--radius-full);
    background: currentColor;
  }
  .price {
    grid-row: 1 / span 2;
    grid-column: 2;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .price small {
    display: block;
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .price strong {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-warning-text);
    white-space: nowrap;
  }
  .price.none strong {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-regular);
    color: var(--text-subtle);
  }
  .loot-item p {
    grid-column: 1 / -1;
    margin: var(--spacing-1) 0 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .loot-note {
    margin: var(--spacing-2) 0 0;
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }
</style>
