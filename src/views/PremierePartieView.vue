<script setup lang="ts">
  import GUIDE from '@/data/guide/pretires.json'
  import SORTS from '@/data/rules/spellsAndAbilities.json'

  type Cle = 'for' | 'agi' | 'int' | 'cha'
  const ATTRIBUTS: { cle: Cle; nom: string }[] = [
    { cle: 'for', nom: 'FOR' },
    { cle: 'agi', nom: 'DEX' },
    { cle: 'int', nom: 'INT' },
    { cle: 'cha', nom: 'SAG' }
  ]
  // Onglet Moteur : bonus de touche selon le rang de maîtrise
  const BONUS_RANG: Record<string, number> = { E: 0, D: 1, C: 1, B: 2, A: 2, S: 3, M: 3, H: 4 }

  const PERSOS = GUIDE.personnages.map((p) => {
    const bonus = p.bonus_sang as Partial<Record<Cle, number>>
    const total = Object.fromEntries(
      ATTRIBUTS.map(({ cle }) => [cle, p.attributs[cle] + (bonus[cle] ?? 0)])
    ) as Record<Cle, number>
    return {
      ...p,
      total,
      bonus,
      // Onglet Création, au rang C : PV = FOR + DEX + 10 ; PA = (INT + SAG) × 2
      pv: total.for + total.agi + 10,
      pa: (total.int + total.cha) * 2,
      maitrises: p.maitrises.map((m) => ({
        ...m,
        seuil: total[m.attribut as Cle] + BONUS_RANG[m.rang]
      })),
      capacites: p.capacites.map((id) => SORTS.find((s) => s.id === id)).filter((s) => s !== undefined)
    }
  })

  const REGLES = [
    {
      titre: 'Un d20, et il faut faire petit',
      lignes: [
        'Pour réussir, lancez un d20 : il faut faire <strong>moins ou autant que votre Attribut + votre Maîtrise</strong>.',
        'Un <strong>1 naturel</strong> est un Critique Héroïque, un <strong>20 naturel</strong> un Échec Sombre.',
        'Avec l’avantage, lancez 2d20 et gardez le plus bas ; avec le désavantage, le plus haut.'
      ],
      lien: { texte: 'Le moteur de jeu', to: '/regles?tab=tab-engine' }
    },
    {
      titre: 'Quatre attributs, de 1 à 10',
      lignes: [
        '<strong>FOR</strong> : frapper fort, porter lourd, tenir debout.',
        '<strong>DEX</strong> : esquiver, viser, se faufiler.',
        '<strong>INT</strong> : comprendre, déchiffrer, incanter.',
        '<strong>SAG</strong> : percevoir, survivre, résister à Neien.'
      ],
      lien: { texte: 'Le moteur de jeu', to: '/regles?tab=tab-engine' }
    },
    {
      titre: 'Ce qui vous garde en vie',
      lignes: [
        '<strong>PV = [FOR + DEX] + 10</strong> au départ : les coups que vous pouvez encaisser.',
        '<strong>PA = [INT + SAG] × 2</strong> : l’Alwu que vous pouvez canaliser pour vos sorts et techniques.',
        'À 0 PV, c’est l’Agonie. À 6 Blessures, la mort, sans deuxième chance.'
      ],
      lien: { texte: 'La création', to: '/regles?tab=tab-creation' }
    },
    {
      titre: 'Un tour de combat',
      lignes: [
        'L’initiative se fait sur un jet de DEX.',
        'À votre tour : <strong>1 déplacement</strong> (jusqu’à 9 m) et <strong>1 action</strong> (attaque, sort, objet ou fuite).',
        'L’esquive est automatique : votre DEX complique les attaques adverses. L’armure (PR) réduit les dégâts reçus.'
      ],
      lien: { texte: 'Le combat', to: '/regles?tab=tab-combat' }
    },
    {
      titre: 'La Corruption de Neien',
      lignes: [
        'Elle monte quand on s’attarde dans les failles.',
        'Quatre stades : Pur, Entaché, Sombre, Perdu.',
        'À 20 points, votre personnage devient un PNJ monstrueux, au service du MJ.'
      ],
      lien: { texte: 'Corruption et économie', to: '/regles?tab=tab-corruption' }
    },
    {
      titre: 'Les créatures',
      lignes: [
        'Chaque créature a une <strong>Menace de 1 à 5</strong> : plus elle est haute, plus il faut courir.',
        'Le bestiaire présente toutes celles que vous risquez de croiser.'
      ],
      lien: { texte: 'Le bestiaire', to: '/wiki-monstre' }
    }
  ]

  const SOMMAIRE = [
    { id: 'asun', titre: 'Asun en une minute' },
    { id: 'regles', titre: 'Les règles en cinq minutes' },
    { id: 'pretires', titre: 'Quatre personnages prêts à jouer' },
    { id: 'aventure', titre: 'L’aventure d’initiation' },
    { id: 'apres', titre: 'Et après ?' }
  ]
  // Routeur en mode hash : un lien #ancre changerait de route
  const aller = (id: string) => document.getElementById(id)?.scrollIntoView()
  const imprimer = () => window.print()
</script>

<template>
  <article class="guide">
    <header class="guide-head">
      <p class="sur-titre">Nouveau à la table ?</p>
      <h1 class="orn-title page-title">Première partie</h1>
      <p class="page-subtitle">Jouer ce soir, sans avoir tout lu</p>
      <p class="page-intro">
        Un monde en une minute, les règles en cinq, et quatre héros prêts à mourir pour vous. De préférence pas tout de suite.
      </p>
      <nav
        class="sommaire no-print"
        aria-label="Sommaire du guide"
      >
        <a
          v-for="(s, i) in SOMMAIRE"
          :key="s.id"
          :href="'#' + s.id"
          @click.prevent="aller(s.id)"
          ><span class="num">{{ i + 1 }}</span>{{ s.titre }}</a
        >
      </nav>
    </header>

    <!-- 1. Le monde -->
    <section
      id="asun"
      class="bloc"
    >
      <p class="sur-titre">avant de lancer le premier dé</p>
      <h2 class="orn-title section-title">Asun en une minute</h2>
      <div class="texte lettrine">
        <p>Asun est un monde que les dieux protègent. Personne ne vous a dit à quel prix.</p>
        <p>
          Sous ses royaumes s’ouvrent des failles et des gouffres, où la Corruption de Neien ronge la chair et
          l’esprit de ceux qui s’y attardent. C’est pourtant là que tout se joue : on y trouve les Éclats de Cristal,
          la seule monnaie qui vaille encore quelque chose, et des créatures qui n’ont pas lu le même livre de
          contes que vous.
        </p>
        <p>
          Vous incarnez des aventuriers issus de l’un des onze peuples d’Asun. Certains frappent, d’autres visent,
          d’autres encore canalisent l’Alwu, la force qui permet les exploits.
        </p>
        <p>
          Le ton ? Un JDR tactique où les gobelins volent tes bottes et les gelées sentent la fraise. Et où l’on
          meurt quand même, si l’on n’y prend pas garde.
        </p>
      </div>
    </section>

    <!-- 2. Les règles -->
    <section
      id="regles"
      class="bloc"
    >
      <p class="sur-titre">tout ce qu’il faut pour survivre au premier combat</p>
      <h2 class="orn-title section-title">Les règles en cinq minutes</h2>
      <div class="regles">
        <div
          v-for="r in REGLES"
          :key="r.titre"
          class="regle framed"
        >
          <h3>
            <span
              class="losange"
              aria-hidden="true"
            ></span
            >{{ r.titre }}
          </h3>
          <ul>
            <!-- eslint-disable-next-line vue/no-v-html -- textes fixes écrits dans ce fichier -->
            <li
              v-for="l in r.lignes"
              :key="l"
              v-html="l"
            ></li>
          </ul>
          <RouterLink
            :to="r.lien.to"
            class="go no-print"
            >{{ r.lien.texte }}</RouterLink
          >
        </div>
      </div>
    </section>

    <!-- 3. Les prétirés -->
    <section
      id="pretires"
      class="bloc"
    >
      <p class="sur-titre">choisissez, imprimez, jouez</p>
      <h2 class="orn-title section-title">Quatre personnages prêts à jouer</h2>
      <div class="pretires-head">
        <p class="aide">
          Rang C, 25 points d’attributs et 20 000 XP de maîtrise : ils sortent tout droit de l’onglet Création.
        </p>
        <button
          type="button"
          class="btn-grand secondaire no-print"
          @click="imprimer"
        >
          <span
            class="losange"
            aria-hidden="true"
          ></span
          >Imprimer les fiches<span
            class="losange"
            aria-hidden="true"
          ></span>
        </button>
      </div>

      <div class="fiches">
        <article
          v-for="p in PERSOS"
          :key="p.id"
          class="fiche framed"
          :aria-labelledby="'fiche-' + p.id"
        >
          <header class="fiche-head">
            <p class="archetype">{{ p.peuple }} · {{ p.surnom_peuple }}</p>
            <h3 :id="'fiche-' + p.id">{{ p.archetype }}</h3>
            <p class="accroche">{{ p.accroche }}</p>
          </header>

          <dl class="attributs">
            <div
              v-for="a in ATTRIBUTS"
              :key="a.cle"
            >
              <dt>{{ a.nom }}</dt>
              <dd>
                {{ p.total[a.cle] }}
                <small v-if="p.bonus[a.cle]">dont +{{ p.bonus[a.cle] }} Sang</small>
              </dd>
            </div>
          </dl>

          <dl class="jauges">
            <div>
              <dt>PV</dt>
              <dd>{{ p.pv }}</dd>
            </div>
            <div>
              <dt>PA</dt>
              <dd>{{ p.pa }}</dd>
            </div>
            <div>
              <dt>Rang</dt>
              <dd>{{ p.rang }}</dd>
            </div>
          </dl>

          <dl class="details">
            <div>
              <dt>Trait</dt>
              <dd>
                <strong>{{ p.trait.nom }}</strong> : {{ p.trait.texte }}
              </dd>
            </div>
            <div>
              <dt>Maîtrise</dt>
              <dd
                v-for="m in p.maitrises"
                :key="m.nom"
              >
                <strong>{{ m.nom }} {{ m.rang }}</strong> : réussite sur d20 ≤ {{ m.seuil }}
              </dd>
            </div>
            <div v-if="p.capacites.length">
              <dt>{{ p.maitrises[0]?.nom === 'Magie' ? 'Sort' : 'Capacité' }}</dt>
              <dd
                v-for="c in p.capacites"
                :key="c.id"
              >
                <strong>{{ c.name }}</strong> ({{ c.cost }}, {{ c.range }}) : {{ c.desc }}
              </dd>
            </div>
            <div>
              <dt>{{ p.dons.length > 1 ? 'Dons' : 'Don' }}</dt>
              <dd
                v-for="d in p.dons"
                :key="d.nom"
              >
                <strong>{{ d.nom }}</strong> : {{ d.texte }}
              </dd>
            </div>
            <div v-if="p.handicaps.length">
              <dt>Handicap</dt>
              <dd
                v-for="h in p.handicaps"
                :key="h.nom"
              >
                <strong>{{ h.nom }}</strong> : {{ h.texte }}
              </dd>
            </div>
            <div>
              <dt>Métier</dt>
              <dd>
                <strong>{{ p.metier.nom }}</strong> : {{ p.metier.texte }}
              </dd>
            </div>
            <div>
              <dt>Équipement</dt>
              <dd
                v-for="e in p.equipement"
                :key="e.nom"
              >
                <strong>{{ e.nom }}</strong> · {{ e.detail }}
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </section>

    <!-- 4. L'aventure -->
    <section
      id="aventure"
      class="bloc no-print"
    >
      <p class="sur-titre">la première descente</p>
      <h2 class="orn-title section-title">
        L’aventure d’initiation <span class="bientot-badge">Bientôt</span>
      </h2>
      <p class="vide">
        Une aventure d’une heure et demie, prête à jouer avec les quatre personnages ci-dessus. Elle est encore
        dans les failles. On envoie quelqu’un la chercher.
      </p>
    </section>

    <!-- 5. La suite -->
    <section
      id="apres"
      class="bloc no-print"
    >
      <h2 class="orn-title section-title">Et après ?</h2>
      <div class="suites">
        <RouterLink
          to="/regles"
          class="suite framed"
        >
          <h3>Les règles complètes</h3>
          <p>Le codex entier, des maîtrises aux sorts.</p>
          <span class="go">Lire les règles</span>
        </RouterLink>
        <RouterLink
          to="/wiki-monstre"
          class="suite framed"
        >
          <h3>Le bestiaire</h3>
          <p>Savoir ce qui vous attend. Ou ce qui vous mange.</p>
          <span class="go">Ouvrir le bestiaire</span>
        </RouterLink>
        <RouterLink
          to="/wiki"
          class="suite framed"
        >
          <h3>Le wiki</h3>
          <p>Peuples, factions, cultes et vieilles histoires.</p>
          <span class="go">Explorer le wiki</span>
        </RouterLink>
        <div
          class="suite framed bientot"
          aria-disabled="true"
        >
          <h3>Le Builder <span class="bientot-badge">Bientôt</span></h3>
          <p>Créer votre propre personnage, étape par étape.</p>
        </div>
      </div>
    </section>

    <div
      class="fleuron no-print"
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
  </article>
</template>

<style scoped>
  .guide {
    width: 100%;
    max-width: 1040px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-12);
    padding-bottom: var(--spacing-16);
    color: var(--text-secondary);
  }

  /* ---------- En-tête ---------- */
  .sur-titre {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .page-title {
    margin: 0;
    font-size: var(--font-size-4xl);
  }
  .page-subtitle {
    margin: var(--spacing-3) 0 var(--spacing-2);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .page-intro {
    max-width: 60ch;
    margin: 0;
  }
  .sommaire {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1) var(--spacing-5);
    margin-top: var(--spacing-6);
  }
  .sommaire a {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .sommaire a:hover {
    color: var(--text-link-hover);
    text-decoration: underline;
  }
  .num {
    display: inline-grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
  }

  .bloc {
    scroll-margin-top: calc(var(--header-height) + var(--spacing-4));
  }
  .section-title {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin: 0 0 var(--spacing-6);
    font-size: var(--font-size-2xl);
  }

  /* ---------- 1. Le monde ---------- */
  .texte {
    max-width: 68ch;
  }
  .texte p {
    margin: 0 0 var(--spacing-4);
    font-size: var(--font-size-lg);
    line-height: 1.7;
  }
  .texte p:first-child {
    color: var(--text-primary);
  }

  /* ---------- 2. Les règles ---------- */
  .regles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: var(--spacing-4);
  }
  .regle {
    display: flex;
    flex-direction: column;
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .regle h3,
  .suite h3 {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-3);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .regle ul {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding-left: var(--spacing-4);
  }
  .regle li {
    font-size: var(--font-size-sm);
  }
  .regle li :deep(strong) {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
  .go {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-top: auto;
    padding-top: var(--spacing-3);
    color: var(--text-link);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    text-decoration: none;
  }
  .go::after {
    content: '→';
    margin-left: var(--spacing-1);
    transition: transform var(--transition-fast);
  }
  .go:hover,
  .suite:hover .go {
    color: var(--text-link-hover);
  }
  .go:hover::after,
  .suite:hover .go::after {
    transform: translateX(3px);
  }

  /* ---------- 3. Les prétirés ---------- */
  .pretires-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-4);
    margin-bottom: var(--spacing-6);
  }
  .aide {
    max-width: 52ch;
    margin: 0;
    color: var(--text-muted);
  }
  .fiches {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(440px, 1fr));
    gap: var(--spacing-6);
  }
  .fiche {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-6);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    break-inside: avoid;
  }
  .fiche-head h3 {
    margin: var(--spacing-1) 0;
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
  }
  .archetype {
    margin: 0;
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-link);
  }
  .accroche {
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
    font-size: var(--font-size-sm);
  }
  dl {
    margin: 0;
  }
  .attributs,
  .jauges {
    display: grid;
    gap: var(--spacing-2);
  }
  .attributs {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .jauges {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .attributs > div,
  .jauges > div {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: var(--spacing-2);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    text-align: center;
  }
  .attributs dt,
  .jauges dt {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-muted);
  }
  .attributs dd,
  .jauges dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
  }
  .attributs small {
    display: block;
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .jauges dd {
    color: var(--text-accent);
  }
  .details {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    padding-top: var(--spacing-4);
    border-top: 1px solid var(--divider-color);
  }
  .details > div {
    display: grid;
    grid-template-columns: 7.5rem 1fr;
    gap: var(--spacing-1) var(--spacing-3);
  }
  .details dt {
    grid-column: 1;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .details dd {
    grid-column: 2;
    margin: 0;
    font-size: var(--font-size-sm);
  }
  .details strong {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }

  /* ---------- 4 et 5 ---------- */
  .vide {
    max-width: 60ch;
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }
  .suites {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--spacing-4);
  }
  .suite {
    display: flex;
    flex-direction: column;
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    color: var(--text-secondary);
    text-decoration: none;
  }
  a.suite:hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
    color: var(--text-secondary);
  }
  .suite p {
    margin: 0;
    font-size: var(--font-size-sm);
  }
  .suite.bientot h3 {
    color: inherit;
  }

  @media (max-width: 768px) {
    .guide {
      gap: var(--spacing-10);
    }
    .fiches {
      grid-template-columns: 1fr;
    }
    .fiche {
      padding: var(--spacing-4);
    }
    .details > div {
      grid-template-columns: 1fr;
    }
    .details dt,
    .details dd {
      grid-column: 1;
    }
  }

  /* ---------- Impression : le guide et les fiches, en noir sur blanc ---------- */
  @media print {
    :global(nav),
    :global(.skip-link),
    .no-print {
      display: none !important;
    }
    :global(body),
    :global(#app),
    :global(#container) {
      background: none !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    .guide,
    .guide :is(h1, h2, h3, p, li, dt, dd, strong, small, span) {
      color: CanvasText !important;
      text-shadow: none !important;
    }
    .guide :is(.regle, .fiche, .attributs > div, .jauges > div) {
      background: none !important;
      border-color: GrayText !important;
      box-shadow: none !important;
    }
    .fiches {
      grid-template-columns: 1fr;
    }
    .fiche {
      break-before: page;
    }
  }
</style>
