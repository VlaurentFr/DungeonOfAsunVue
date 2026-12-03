<script lang="ts" setup>
  import { MenuWiki, FilAriane } from '@/widgets/cadre-wiki'
  import { useViewArticle } from '@/features/suivre-lecture'
  import { ancre, FiltresBestiaire, useFiltresBestiaire } from '@/features/filtrer-bestiaire'
  import { MONSTRES, CarteMonstre } from '@/entities/monstre'

  const {
    f,
    menaces,
    options,
    actifs,
    effacer,
    basculer,
    visibles,
    groupes: GROUPES
  } = useFiltresBestiaire()

  // Le routeur est en mode hash : un vrai lien #ancre changerait de route
  const aller = (groupe: string) => document.getElementById(ancre(groupe))?.scrollIntoView()

  const { isConsulted } = useViewArticle()
</script>

<template>
  <MenuWiki></MenuWiki>

  <article
    id="wiki_container"
    class="wiki-list bestiaire-list"
  >
    <FilAriane></FilAriane>
    <header id="wiki_head">
      <h1 class="orn-title page-title">Le Bestiaire</h1>
      <p class="page-subtitle">de crocs, de bave et de mauvaises surprises</p>
      <p class="page-intro">Découvrez les monstres et créatures de Dungeon of Asun</p>
    </header>

    <section
      class="traque framed"
      aria-labelledby="titre-traque"
    >
      <h2
        id="titre-traque"
        class="orn-title section-title"
      >
        Traquer une créature
      </h2>

      <FiltresBestiaire
        :filtres="f"
        :menaces="menaces"
        :options="options"
        @maj="(champ, valeur) => (f[champ] = valeur)"
        @basculer="basculer"
      ></FiltresBestiaire>

      <div class="bilan">
        <p
          aria-live="polite"
          class="compte"
        >
          <strong>{{ visibles.length }}</strong>
          {{ visibles.length > 1 ? 'créatures' : 'créature' }} sur {{ MONSTRES.length }}
        </p>
        <button
          v-if="actifs"
          type="button"
          class="effacer"
          @click="effacer"
        >
          Effacer les filtres
        </button>
      </div>

      <nav
        v-if="GROUPES.length > 1"
        class="sommaire"
        aria-label="Aller au groupe"
      >
        <a
          v-for="g in GROUPES"
          :key="g.groupe"
          :href="'#' + ancre(g.groupe)"
          @click.prevent="aller(g.groupe)"
          >{{ g.groupe }} <span class="nb">{{ g.nb }}</span></a
        >
      </nav>
    </section>

    <p
      v-if="!GROUPES.length"
      class="vide"
    >
      Rien ne rôde avec ces critères. Pour l'instant.
      <button
        type="button"
        class="effacer"
        @click="effacer"
      >
        Effacer les filtres
      </button>
    </p>

    <section
      v-for="g in GROUPES"
      :id="ancre(g.groupe)"
      :key="g.groupe"
      class="groupe"
    >
      <h2 class="orn-title section-title">
        {{ g.groupe }} <span class="nb">{{ g.nb }}</span>
      </h2>

      <div
        v-for="fam in g.familles"
        :key="fam.famille"
        class="famille"
      >
        <!-- Famille unique au nom du groupe (Gelées, Blops) : titre redondant -->
        <h3 v-if="fam.famille !== g.groupe">
          <span
            class="losange"
            aria-hidden="true"
          ></span
          >{{ fam.famille }}
          <span class="nb">{{ fam.monstres.length }}</span>
        </h3>
        <ul class="grid-container">
          <CarteMonstre
            v-for="monstre in fam.monstres"
            :key="monstre.id"
            :monstre="monstre"
            :deja-vu="isConsulted(monstre.type, monstre.id)"
          ></CarteMonstre>
        </ul>
      </div>
    </section>
  </article>
</template>

<style scoped>
  /* ---------- Panneau de recherche ---------- */
  .traque {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-6);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .traque .section-title {
    margin: 0;
  }
  .bilan {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-2);
    padding-top: var(--spacing-3);
    border-top: 1px solid var(--divider-color);
  }
  .compte {
    margin: 0;
    color: var(--text-secondary);
  }
  .compte strong {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
  .effacer {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: transparent;
    border: 0;
    color: var(--text-link);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .effacer:hover {
    color: var(--text-link-hover);
  }

  /* Raccourcis vers chaque groupe */
  .sommaire {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1) var(--spacing-4);
  }
  .sommaire a {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    min-height: 44px;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .sommaire a:hover {
    color: var(--text-link-hover);
    text-decoration: underline;
  }

  .vide {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }

  /* ---------- Groupes et familles ---------- */
  .groupe {
    scroll-margin-top: calc(var(--header-height) + var(--spacing-4));
  }
  .famille + .famille {
    margin-top: var(--spacing-6);
  }
  .famille h3 {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-3);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }

  .nb {
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
</style>
