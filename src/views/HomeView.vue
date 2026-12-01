<script setup lang="ts">
  import ARTICLES from '@/data/articles_index.json'

  const nbCreatures = ARTICLES.filter((a) => a.type === 'monstre').length

  const PORTES = [
    {
      titre: 'Le Wiki',
      texte: 'Peuples, factions, cultes et vieilles histoires.',
      aparte: 'Certaines pages sont réservées au MJ. Pour de bonnes raisons.',
      action: 'Explorer le wiki',
      to: '/wiki'
    },
    {
      titre: 'Les Règles',
      texte: 'Un d20, quatre attributs, et de quoi survivre au premier combat.',
      aparte: "Le deuxième, c'est votre problème.",
      action: 'Lire les règles',
      to: '/regles'
    },
    {
      titre: 'Le Bestiaire',
      texte: `${nbCreatures} créatures, presque toutes mignonnes.`,
      aparte: 'Presque.',
      action: 'Ouvrir le bestiaire',
      to: '/wiki-monstre'
    }
  ]
</script>

<template>
  <div class="home">
    <div
      class="hero-bg"
      aria-hidden="true"
    ></div>

    <section class="hero">
      <h1>
        <img
          class="hero-logo"
          src="../assets/images/logo/01-logo/web/svg/logo-dungeon-of-asun-horizontal-couleur.svg"
          alt="Dungeon of Asun"
        />
      </h1>
      <p class="lead">
        Un JDR tactique où les gobelins volent tes bottes et les gelées sentent la fraise.
      </p>
      <p class="omen">Les dieux protègent le monde. On ne vous a pas dit à quel prix.</p>
      <div class="ctas">
        <RouterLink
          class="btn-grand primaire"
          to="/premiere-partie"
          ><span
            class="losange"
            aria-hidden="true"
          ></span
          >Jouer ce soir<span
            class="losange"
            aria-hidden="true"
          ></span
        ></RouterLink>
        <RouterLink
          class="btn-grand secondaire"
          to="/regles"
          ><span
            class="losange"
            aria-hidden="true"
          ></span
          >Lire les règles<span
            class="losange"
            aria-hidden="true"
          ></span
        ></RouterLink>
      </div>
    </section>

    <section aria-labelledby="commencer">
      <h2
        id="commencer"
        class="orn-title section-title"
      >
        Par où commencer
      </h2>
      <div class="doors">
        <RouterLink
          v-for="porte in PORTES"
          :key="porte.to"
          :to="porte.to"
          class="door framed"
        >
          <h3>
            <span
              class="losange"
              aria-hidden="true"
            ></span
            >{{ porte.titre }}
          </h3>
          <p>{{ porte.texte }}</p>
          <p class="aparte">{{ porte.aparte }}</p>
          <span class="go">{{ porte.action }}</span>
        </RouterLink>
      </div>
    </section>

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
  .home {
    width: 100%;
    padding-bottom: var(--spacing-16);
  }

  /* Illustration en fond, fondue dans le charbon */
  .hero-bg {
    position: absolute;
    inset: 0 0 auto;
    height: min(100vh, 900px);
    z-index: -1;
    background:
      linear-gradient(0deg, var(--bg-app) 8%, var(--hero-veil-mid) 60%, var(--hero-veil-top)),
      url(../assets/images/hero.png) top / cover no-repeat;
  }

  .hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: var(--spacing-12) 0 var(--spacing-16);
  }
  .hero h1 {
    margin: 0;
  }
  .hero-logo {
    display: block;
    width: min(560px, 100%);
    height: auto;
  }
  .lead {
    max-width: 40ch;
    margin: var(--spacing-8) 0 var(--spacing-2);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
    text-shadow: var(--shadow-text);
  }
  .omen {
    margin: 0 0 var(--spacing-8);
    color: var(--text-accent);
    font-style: italic;
  }
  .ctas {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--spacing-4);
  }

  .section-title {
    font-size: var(--font-size-2xl);
    margin: 0 0 var(--spacing-6);
  }

  .doors {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: var(--spacing-4);
  }
  .door {
    display: flex;
    flex-direction: column;
    padding: var(--spacing-6);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    color: var(--text-secondary);
    text-decoration: none;
  }
  .door:hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
    color: var(--text-secondary);
  }
  .door h3 {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-2);
    font-size: var(--font-size-xl);
  }
  .door p {
    margin: 0;
  }
  .door .aparte {
    margin-top: var(--spacing-3);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
    font-style: italic;
  }
  /* Affordance de lien : verbe + flèche */
  .door .go {
    margin-top: auto;
    padding-top: var(--spacing-4);
    color: var(--text-link);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }
  .door .go::after {
    content: '→';
    display: inline-block;
    margin-left: var(--spacing-1);
    transition: transform var(--transition-fast);
  }
  .door:hover .go {
    color: var(--text-link-hover);
  }
  .door:hover .go::after {
    transform: translateX(3px);
  }

  @media (max-width: 768px) {
    .hero {
      padding-top: var(--spacing-6);
    }
    .lead {
      font-size: var(--font-size-lg);
    }
    /* Pleine largeur, moins la place des fils de chaque côté */
    .ctas .btn-grand {
      flex: 1 1 calc(100% - 2 * var(--btn-fil));
    }
  }
</style>
