<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, watch } from 'vue'
  import { RouterLink, useRoute } from 'vue-router'
  import { OnClickOutside } from '@vueuse/components'
  import { hasNavbar } from '@/shared/lib'
  import { RechercheArticle } from '@/features/rechercher-article'
  import { ListeMarquePages } from '@/features/marquer-article'
  import { useCompte } from '@/entities/compte'
  import { nbInvitations, rafraichirInvitations } from '@/entities/campagne'

  const route = useRoute()

  // Pastille d'invitations : relue à la connexion et à chaque changement de page
  const { compte } = useCompte()
  watch(
    [() => compte.value?.id, () => route.path],
    ([id]) => (id ? rafraichirInvitations() : (nbInvitations.value = 0)),
    { immediate: true }
  )
  const libelleCompte = computed(() =>
    nbInvitations.value
      ? `Mon compte, ${nbInvitations.value} invitation${
          nbInvitations.value > 1 ? 's' : ''
        } en attente`
      : 'Mon compte'
  )

  // Liens de lecture ; sous 768 px, tous passent dans le menu burger
  const LIENS = [
    { url: '/accueil', name: 'Accueil' },
    { url: '/wiki', name: 'Wiki' },
    { url: '/regles', name: 'Règles du jeu' }
  ]
  // Les outils pour jouer, regroupés dans un menu (le Builder reste en pause)
  const OUTILS: { url: string; name: string; aide: string; bientot?: boolean }[] = [
    { url: '/outils-mj', name: 'Outils du MJ', aide: 'Préparer et mener la séance' },
    { url: '/builder', name: 'Mes aventuriers', aide: 'Fiches et suivi en jeu' },
    { url: '/campagnes', name: 'Mes campagnes', aide: 'Tables, invitations et joueurs' }
  ]

  const actif = (url: string) => route.path.startsWith(url)
  const outilsActif = computed(() => OUTILS.some((o) => !o.bientot && actif(o.url)))

  // Un seul menu ouvert à la fois : « Outils » (ordinateur) ou le burger (téléphone)
  const outilsOuvert = ref(false)
  const burgerOuvert = ref(false)
  const fermer = () => {
    outilsOuvert.value = false
    burgerOuvert.value = false
  }
  watch(() => route.fullPath, fermer)

  const echap = (e: KeyboardEvent) => {
    if (e.key === 'Escape') fermer()
  }
  watch([outilsOuvert, burgerOuvert], ([o, b]) => {
    if (o || b) window.addEventListener('keydown', echap)
    else window.removeEventListener('keydown', echap)
  })
  onBeforeUnmount(() => window.removeEventListener('keydown', echap))
</script>

<template>
  <nav
    :class="{ isDisplayed: hasNavbar }"
    aria-label="Navigation principale"
  >
    <div class="nav-inner">
      <RouterLink
        id="main-title"
        to="/accueil"
        aria-label="Dungeon of Asun, accueil"
        ><img
          src="@/assets/images/logo/01-logo/web/svg/symbole-dungeon-of-asun-blanc.svg"
          alt=""
      /></RouterLink>

      <!-- Ordinateur : liens + menu « Outils » -->
      <ul class="liens">
        <li
          v-for="lien of LIENS"
          :key="lien.url"
        >
          <RouterLink
            :to="lien.url"
            class="nav-link"
            :class="{ active: actif(lien.url) }"
            :aria-current="actif(lien.url) ? 'page' : undefined"
          >
            <span
              class="losange"
              aria-hidden="true"
            ></span>
            {{ lien.name }}
          </RouterLink>
        </li>
        <li class="outils">
          <OnClickOutside @trigger="outilsOuvert = false">
            <button
              type="button"
              class="nav-link"
              :class="{ active: outilsActif }"
              :aria-expanded="outilsOuvert"
              aria-controls="menu-outils"
              @click="outilsOuvert = !outilsOuvert"
            >
              <span
                class="losange"
                aria-hidden="true"
              ></span>
              Outils
              <span
                class="chevron"
                :class="{ ouvert: outilsOuvert }"
                aria-hidden="true"
              ></span>
            </button>
            <ul
              v-show="outilsOuvert"
              id="menu-outils"
              class="menu"
            >
              <li
                v-for="o of OUTILS"
                :key="o.url"
              >
                <span
                  v-if="o.bientot"
                  class="menu-lien bientot"
                  aria-disabled="true"
                >
                  <span class="menu-nom">
                    {{ o.name }} <span class="bientot-badge">Bientôt</span>
                  </span>
                  <span class="menu-aide">{{ o.aide }}</span>
                </span>
                <RouterLink
                  v-else
                  :to="o.url"
                  class="menu-lien"
                  :aria-current="actif(o.url) ? 'page' : undefined"
                >
                  <span class="menu-nom">{{ o.name }}</span>
                  <span class="menu-aide">{{ o.aide }}</span>
                </RouterLink>
              </li>
            </ul>
          </OnClickOutside>
        </li>
      </ul>

      <div class="nav-actions">
        <RechercheArticle icon-only></RechercheArticle>
        <ListeMarquePages></ListeMarquePages>
        <RouterLink
          to="/compte"
          class="compte-icone"
          :aria-label="libelleCompte"
          :title="libelleCompte"
          :aria-current="actif('/compte') ? 'page' : undefined"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="8"
              r="4"
            />
            <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
          <span
            v-if="nbInvitations"
            class="pastille"
            aria-hidden="true"
            >{{ nbInvitations > 9 ? '9+' : nbInvitations }}</span
          >
        </RouterLink>
        <!-- Téléphone : tous les liens dans un menu burger -->
        <OnClickOutside
          class="burger-zone"
          @trigger="burgerOuvert = false"
        >
          <button
            type="button"
            class="burger"
            :aria-expanded="burgerOuvert"
            aria-controls="menu-mobile"
            :aria-label="burgerOuvert ? 'Fermer le menu' : 'Ouvrir le menu'"
            @click="burgerOuvert = !burgerOuvert"
          >
            <!-- SVG plutôt que Font Awesome : son script remplace l'icône une fois, Vue ne pourrait plus la changer -->
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path
                v-if="burgerOuvert"
                d="M6 6l12 12M18 6L6 18"
              />
              <path
                v-else
                d="M4 7h16M4 12h16M4 17h16"
              />
            </svg>
          </button>
          <div
            v-show="burgerOuvert"
            id="menu-mobile"
            class="panneau"
          >
            <ul>
              <li
                v-for="lien of LIENS"
                :key="lien.url"
              >
                <RouterLink
                  :to="lien.url"
                  class="menu-lien"
                  :aria-current="actif(lien.url) ? 'page' : undefined"
                >
                  <span class="menu-nom">{{ lien.name }}</span>
                </RouterLink>
              </li>
            </ul>
            <p class="panneau-titre">Outils</p>
            <ul>
              <li
                v-for="o of OUTILS"
                :key="o.url"
              >
                <span
                  v-if="o.bientot"
                  class="menu-lien bientot"
                  aria-disabled="true"
                >
                  <span class="menu-nom">
                    {{ o.name }} <span class="bientot-badge">Bientôt</span>
                  </span>
                  <span class="menu-aide">{{ o.aide }}</span>
                </span>
                <RouterLink
                  v-else
                  :to="o.url"
                  class="menu-lien"
                  :aria-current="actif(o.url) ? 'page' : undefined"
                >
                  <span class="menu-nom">{{ o.name }}</span>
                  <span class="menu-aide">{{ o.aide }}</span>
                </RouterLink>
              </li>
            </ul>
          </div>
        </OnClickOutside>
      </div>
    </div>
  </nav>
</template>

<style scoped>
  .compte-icone {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    color: inherit;
  }
  /* Invitations en attente : pastille cuivrée, la couleur de ce qui attend une réponse */
  .pastille {
    position: absolute;
    top: -2px;
    right: -4px;
    min-width: 20px;
    height: 20px;
    padding: 0 4px;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    background: var(--color-secondary);
    border: 2px solid var(--bg-app);
    border-radius: 999px;
    color: var(--bg-app);
    font-size: 10px;
    font-weight: var(--font-weight-bold);
    line-height: 1;
  }
  .compte-icone[aria-current='page'] {
    opacity: 1;
  }
  nav {
    position: fixed;
    top: 0;
    width: 100%;
    height: var(--header-height);
    display: flex;
    justify-content: center;
    z-index: 999;
    background: var(--header-bg);
    border-bottom: 1px solid var(--divider-color);
    backdrop-filter: blur(6px);
    transition: transform var(--transition-slow);
  }
  nav:not(.isDisplayed) {
    transform: translateY(-100%);
  }

  .nav-inner {
    width: 100%;
    max-width: var(--nav-max-width);
    padding: 0 var(--spacing-6);
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
  }

  #main-title {
    display: flex;
    align-items: center;
    min-height: 44px;
    margin-right: auto;
  }
  #main-title img {
    width: 44px;
    height: auto;
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .liens {
    display: flex;
    gap: var(--spacing-1);
  }

  .nav-link {
    background: none;
    border: none;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-3) 0 0;
    border-radius: var(--radius-sm);
    color: var(--navigation-text);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    text-decoration: none;
    white-space: nowrap;
  }
  .nav-link .losange {
    background: transparent;
  }
  a.nav-link:hover {
    color: var(--navigation-text-hover);
    background: var(--state-hover-overlay);
  }
  a.nav-link:hover .losange {
    background: var(--color-secondary-active);
  }
  /* Actif : texte plein + losange cuivré plein, comme les onglets des règles */
  .nav-link.active {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
  .nav-link.active .losange {
    background: var(--color-secondary);
  }

  .nav-actions {
    display: flex;
    align-items: center;
    margin-left: var(--spacing-4);
  }

  /* Menu « Outils » : liste déroulante sous le bouton */
  .outils {
    position: relative;
  }
  .chevron {
    width: 7px;
    height: 7px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .chevron.ouvert {
    transform: translateY(2px) rotate(-135deg);
  }
  .menu,
  .panneau {
    background: var(--bg-surface-container-high);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-lg);
  }
  .menu {
    position: absolute;
    top: calc(100% + var(--spacing-2));
    right: 0;
    min-width: 260px;
    padding: var(--spacing-1);
  }
  .menu-lien {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 52px;
    padding: var(--spacing-2) var(--spacing-3);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    text-decoration: none;
  }
  a.menu-lien:hover {
    background: var(--state-hover-overlay);
  }
  .menu-lien[aria-current='page'] .menu-nom {
    color: var(--text-link);
  }
  .menu-nom {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-base);
  }
  .menu-aide {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .menu-lien.bientot .menu-aide {
    color: inherit;
  }

  /* Burger : téléphone seulement */
  .burger-zone {
    position: static;
  }
  .burger {
    display: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    background: none;
    border: none;
    color: var(--navigation-text);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .panneau {
    position: absolute;
    top: var(--header-height);
    right: var(--spacing-2);
    left: var(--spacing-2);
    max-height: calc(100vh - var(--header-height) - var(--spacing-4));
    overflow-y: auto;
    padding: var(--spacing-2);
  }
  .panneau-titre {
    margin: var(--spacing-3) var(--spacing-3) var(--spacing-1);
    padding-top: var(--spacing-3);
    border-top: 1px solid var(--divider-color);
    color: var(--color-secondary);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
  }

  @media (max-width: 768px) {
    .nav-inner {
      padding: 0 var(--spacing-2);
      gap: 0;
    }
    .liens {
      display: none;
    }
    .burger {
      display: inline-flex;
    }
    .nav-actions {
      margin-left: 0;
    }
  }
  @media (min-width: 769px) {
    .burger-zone {
      display: none;
    }
  }
</style>
