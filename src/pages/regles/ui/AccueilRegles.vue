<script setup lang="ts">
  // Accueil des règles : recherche, règles réflexes, Fiche récap et sommaire des chapitres
  import { BoutonGrand } from '@/shared/ui'
  import { GROUPES, ONGLETS } from '../config/onglets'
  import { REFLEXES } from '../config/reflexes'
  import type { Section } from '../lib/sections'
  import RechercheRegles from './RechercheRegles.vue'

  defineProps<{ sections: Section[] }>()

  // Les chapitres de la Fiche récap ont déjà leur grand bouton
  const groupes = GROUPES.filter((g) => g.nom !== 'Mémo')
  // « III. Combat, dégâts et survie » → « III » et « Combat, dégâts et survie »
  const numero = (long: string) => long.split('. ')[0]
  const numeroDe = (id: string) => numero(ONGLETS.find((o) => o.id === id)?.long ?? '')
</script>

<template>
  <header class="tete rules-head">
    <div class="ligne">
      <h1 class="orn-title page-title">Les Règles</h1>
      <RouterLink
        to="/premiere-partie"
        class="nouveau"
        >Nouveau ? <span class="long">Commencez par la </span>Première partie</RouterLink
      >
    </div>
    <p class="page-subtitle">Le codex complet, du premier jet de dé au dernier soupir</p>
  </header>

  <RechercheRegles :sections="sections" />

  <div class="colonnes">
    <section aria-labelledby="titre-reflexes">
      <h2
        id="titre-reflexes"
        class="filet"
      >
        Règles réflexes
      </h2>
      <p class="chapeau">Celles qu’on cherche toujours au pire moment.</p>
      <ul class="reflexes">
        <li
          v-for="r in REFLEXES"
          :key="r.section"
        >
          <RouterLink :to="{ query: { tab: r.onglet, section: r.section } }">
            <span class="nom">{{ r.titre }}</span>
            <span class="resume">{{ r.resume }}</span>
            <span
              class="renvoi"
              aria-hidden="true"
              >{{ numeroDe(r.onglet) }} →</span
            >
          </RouterLink>
        </li>
      </ul>
    </section>

    <aside aria-label="Chapitres">
      <BoutonGrand
        to="/regles?tab=tab-sheet"
        large
      >
        Fiche récap
      </BoutonGrand>
      <nav
        v-for="g in groupes"
        :key="g.nom"
        :aria-label="`Chapitres ${g.nom}`"
        class="groupe"
      >
        <h2
          class="nom-groupe"
          :class="{ mj: g.nom === 'MJ' }"
        >
          {{ g.nom }}
        </h2>
        <RouterLink
          v-for="o in g.onglets"
          :key="o.id"
          :to="{ query: { tab: o.id } }"
          class="chapitre"
        >
          <span class="num">{{ numero(o.long) }}</span
          >{{ o.long.split('. ').slice(1).join('. ') }}
        </RouterLink>
      </nav>
    </aside>
  </div>
</template>

<style scoped>
  .tete {
    margin-bottom: var(--spacing-6);
  }
  /* Titre et lien sur la même ligne, sous-titre dessous */
  .ligne {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-1) var(--spacing-6);
  }
  .tete .page-title {
    margin: 0;
  }
  .tete .page-subtitle {
    margin: var(--spacing-1) 0 0;
  }
  /* En ligne (pas flex) : la flèche suit le dernier mot quand le lien passe sur deux lignes */
  .nouveau {
    display: inline-block;
    padding: var(--spacing-3) 0;
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .nouveau::after {
    content: '\00a0→'; /* espace insécable : la flèche ne part jamais seule à la ligne */
  }
  /* Sur téléphone : « Nouveau ? Première partie → », sur une seule ligne */
  @media (max-width: 600px) {
    .nouveau .long {
      display: none;
    }
  }
  .nouveau:hover {
    color: var(--text-link-hover);
  }

  .colonnes {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: var(--spacing-12);
    margin-top: var(--spacing-10);
  }

  /* Titre suivi d'un filet cuivré qui s'estompe */
  .filet {
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .filet::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, var(--color-secondary), transparent);
  }
  .chapeau {
    margin: var(--spacing-1) 0 var(--spacing-3);
    color: var(--text-muted);
  }

  .reflexes {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .reflexes a {
    display: grid;
    grid-template-columns: 9rem minmax(0, 1fr) 3.5rem;
    align-items: center;
    gap: var(--spacing-5);
    min-height: 64px;
    padding: var(--spacing-3) var(--spacing-2);
    border-bottom: 1px solid var(--divider-color);
    color: var(--text-primary);
    text-decoration: none;
  }
  .reflexes a:hover {
    background: var(--state-hover-overlay);
  }
  .nom {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
  }
  .resume {
    color: var(--text-secondary);
    text-wrap: pretty;
  }
  .renvoi {
    color: var(--color-secondary);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    text-align: right;
    white-space: nowrap;
  }
  .reflexes a:hover .renvoi {
    color: var(--text-link-hover);
  }

  aside {
    align-self: start;
    padding: var(--spacing-6);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
  }
  .groupe {
    margin-top: var(--spacing-5);
  }
  .nom-groupe {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
    color: var(--color-secondary);
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
  }
  /* Cramoisi clair : le cramoisi plein tombe sous 4,5:1 en 12 px */
  .nom-groupe.mj {
    color: var(--color-on-primary-container);
  }
  .chapitre {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 44px;
    color: var(--text-secondary);
    font-family: var(--font-family-heading);
    text-decoration: none;
  }
  .chapitre:hover {
    color: var(--text-primary);
  }
  .num {
    width: 2.25rem;
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
  }

  @media (max-width: 900px) {
    .colonnes {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--spacing-8);
      margin-top: var(--spacing-8);
    }
    .reflexes a {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: var(--spacing-1) var(--spacing-4);
    }
    .resume {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
</style>
