<script setup lang="ts">
  // Outils du MJ : un atelier. Le rail porte la séance en cours et range les outils par moment ;
  // le plan de travail montre l'outil ouvert (?outil=…). Tous restent montés (v-show) pour garder
  // leur état quand on passe de l'un à l'autre.
  import { computed, nextTick, onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { useMediaQuery } from '@vueuse/core'
  import BUILDER from '@/data/rules/monsterBuilder.json'
  import { BoutonGrand, Fleuron, ListeDeroulante } from '@/shared/ui'
  import { hasNavbar } from '@/shared/lib'
  import { useSeance } from '@/entities/seance'
  import { MOMENTS, OUTILS, type Outil } from '../config/outils'
  import BlocDepliable from './BlocDepliable.vue'
  import { arrondi, useRencontreSeance } from '../model/rencontre'

  const route = useRoute()
  const { seance, reglages, recommencer, marquerVisite } = useSeance()
  const { nbPj, nomsPj, rangId, difficulteId } = reglages

  const actif = computed(() => {
    const id = route.query.outil
    return OUTILS.find((o) => o.id === id) ?? OUTILS.find((o) => o.id === 'rencontre')!
  })
  const suivant = computed(() => OUTILS[OUTILS.indexOf(actif.value) + 1])
  watch(actif, (o) => marquerVisite(o.id), { immediate: true })

  // Sous-titres vivants : la situation choisie, le coût face au budget
  const { sitrep, budget, total, vide } = useRencontreSeance()
  const aide = (o: Outil) =>
    o.id === 'situation'
      ? sitrep.value?.nom ?? 'Aucune'
      : o.id === 'rencontre'
        ? vide.value
          ? 'Vide'
          : `${arrondi(total.value)} / ${budget.value}`
        : o.id === 'combat'
          ? seance.value.combat.individus.length
            ? `${seance.value.combat.individus.filter((i) => !i.vaincu).length} / ${
                seance.value.combat.individus.length
              } debout`
            : 'Pas de combat'
          : o.aide

  const vu = (id: string) => seance.value.visites.includes(id)
  // La séance repart à zéro, mais l'outil ouvert compte déjà comme visité
  // « Nouvelle séance » efface en un toucher : on garde l'ancienne quelques secondes pour l'annuler
  const ancienne = ref<string | null>(null)
  let minuterie: ReturnType<typeof setTimeout> | undefined
  const nouvelleSeance = () => {
    ancienne.value = JSON.stringify(seance.value)
    recommencer()
    marquerVisite(actif.value.id)
    clearTimeout(minuterie)
    minuterie = setTimeout(() => (ancienne.value = null), 8000)
  }
  const annulerNouvelle = () => {
    if (ancienne.value) Object.assign(seance.value, JSON.parse(ancienne.value))
    ancienne.value = null
  }
  const rangLabel = computed(() => BUILDER.budget.rangs.find((r) => r.id === rangId.value)?.label)
  const diffLabel = computed(
    () => BUILDER.budget.difficultes.find((d) => d.id === difficulteId.value)?.label
  )
  // Sur téléphone, les réglages de la séance se replient (toujours visibles sur grand écran)
  const reglagesOuverts = ref(false)
  // Sous 640 px, le grand bouton « Passer à » prend toute la largeur (variante large de la charte)
  const etroit = useMediaQuery('(max-width: 640px)')

  // Sur téléphone, la rangée des outils défile : on y ramène l'outil ouvert, centré
  // (calcul à la main, comme la barre des chapitres des Règles)
  const rangee = ref<HTMLElement>()
  const centrer = async () => {
    await nextTick()
    const lien = rangee.value?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!rangee.value || !lien) return
    rangee.value.scrollLeft = lien.offsetLeft - (rangee.value.clientWidth - lien.offsetWidth) / 2
  }
  onMounted(() => document.fonts.ready.then(centrer))
  watch(actif, centrer)
</script>

<template>
  <div class="atelier rules-ui">
    <aside
      class="rail"
      aria-label="Séance et outils"
    >
      <section
        class="seance"
        aria-labelledby="t-seance"
      >
        <div class="seance-tete">
          <h2 id="t-seance">Séance</h2>
          <button
            type="button"
            class="recommencer"
            @click="nouvelleSeance"
          >
            Nouvelle séance
          </button>
        </div>
        <p
          class="annulation"
          aria-live="polite"
        >
          <template v-if="ancienne">
            Séance recommencée.
            <button
              type="button"
              class="recommencer"
              @click="annulerNouvelle"
            >
              Annuler
            </button>
          </template>
        </p>
        <p class="resume">{{ nbPj }} PJ · {{ rangLabel }} · {{ diffLabel }}</p>
        <button
          type="button"
          class="modifier"
          :aria-expanded="reglagesOuverts"
          aria-controls="reglages-seance"
          @click="reglagesOuverts = !reglagesOuverts"
        >
          {{ reglagesOuverts ? 'Masquer les réglages' : 'Modifier la séance' }}
        </button>
        <div
          id="reglages-seance"
          class="reglages"
          :class="{ ferme: !reglagesOuverts }"
        >
          <div class="paire">
            <div class="champ">
              <label for="seance-pj">PJ</label>
              <input
                id="seance-pj"
                v-model.number="nbPj"
                type="number"
                min="1"
                max="8"
              />
            </div>
            <div class="champ">
              <label for="seance-diff">Difficulté</label>
              <ListeDeroulante
                id="seance-diff"
                v-model="difficulteId"
              >
                <option
                  v-for="d in BUILDER.budget.difficultes"
                  :key="d.id"
                  :value="d.id"
                >
                  {{ d.label }}
                </option>
              </ListeDeroulante>
            </div>
          </div>
          <div class="champ">
            <label for="seance-rang">Rang du groupe</label>
            <ListeDeroulante
              id="seance-rang"
              v-model="rangId"
            >
              <option
                v-for="r in BUILDER.budget.rangs"
                :key="r.id"
                :value="r.id"
              >
                {{ r.label }}
              </option>
            </ListeDeroulante>
          </div>
          <BlocDepliable
            libelle="Noms des PJ"
            ouvrir="Modifier"
          >
            <div class="noms">
              <div
                v-for="(_, i) in nomsPj"
                :key="i"
                class="champ"
              >
                <label :for="`seance-nom-${i}`">PJ {{ i + 1 }}</label>
                <input
                  :id="`seance-nom-${i}`"
                  v-model="nomsPj[i]"
                  type="text"
                  maxlength="30"
                  :placeholder="`PJ ${i + 1}`"
                />
              </div>
            </div>
          </BlocDepliable>
        </div>
      </section>

      <nav
        ref="rangee"
        aria-label="Outils du MJ"
        :class="{ hasNavbar }"
      >
        <div
          v-for="m in MOMENTS"
          :key="m.nom"
          class="moment"
        >
          <h2 class="moment-nom">{{ m.nom }}</h2>
          <RouterLink
            v-for="o in m.outils"
            :key="o.id"
            :to="{ query: { outil: o.id } }"
            class="outil"
            :aria-current="actif.id === o.id ? 'page' : undefined"
          >
            <span
              class="noeud"
              :class="{ vu: vu(o.id) }"
              aria-hidden="true"
            ></span>
            <span>
              <span class="outil-nom">{{ o.nom }}</span>
              <span class="outil-aide">{{ aide(o) }}</span>
            </span>
          </RouterLink>
        </div>
      </nav>
    </aside>

    <main class="plan">
      <h1 class="orn-title titre">{{ actif.nom }}</h1>
      <div
        v-for="o in OUTILS"
        v-show="actif.id === o.id"
        :key="o.id"
      >
        <component :is="o.composant" />
      </div>

      <div
        v-if="suivant"
        class="suite"
      >
        <BoutonGrand
          :to="`/outils-mj?outil=${suivant.id}`"
          :large="etroit"
        >
          Passer à : {{ suivant.nom }}
        </BoutonGrand>
      </div>
      <Fleuron />
    </main>
  </div>
</template>

<style scoped>
  .atelier {
    display: grid;
    grid-template-columns: 300px minmax(0, 1fr);
    gap: var(--spacing-10);
    width: 100%;
    padding-bottom: var(--spacing-16);
    color: var(--text-primary);
  }

  /* ---------- Rail ---------- */
  .rail {
    position: sticky;
    top: calc(var(--header-height) + var(--spacing-4));
    align-self: start;
    /* Un rail collant plus haut que la fenêtre ne se lirait jamais en entier */
    max-height: calc(100vh - var(--header-height) - var(--spacing-8));
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
  }
  .seance {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    padding: var(--spacing-5);
    background: var(--bg-surface-container);
    border-radius: var(--radius-sm);
  }
  .reglages {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .seance-tete {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-2);
  }
  .paire {
    display: grid;
    grid-template-columns: 5rem minmax(0, 1fr);
    gap: var(--spacing-2);
  }
  .noms {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
  }
  .champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
  }
  /* Le résumé double les champs sur grand écran : il ne sert que replié, sur téléphone */
  .resume {
    display: none;
  }
  .modifier {
    display: none;
  }
  .seance h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }
  .resume {
    margin: 0 0 var(--spacing-2);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .seance label {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .seance input,
  .seance :deep(.liste-deroulante) {
    width: 100%;
    min-height: 44px;
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font-size: var(--font-size-base);
  }
  .recommencer {
    flex: none;
    min-height: 44px;
    padding: 0;
    background: none;
    border: none;
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
  }
  .recommencer:hover {
    color: var(--text-link-hover);
  }
  /* Vide (hauteur nulle) hors des 8 secondes qui suivent une nouvelle séance */
  .annulation {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }

  /* Outils reliés par un seul fil cuivré, du premier au dernier nœud, à travers les moments ;
     nœud plein = déjà ouvert dans cette séance. Les titres de moment s'alignent sur les noms
     d'outils pour laisser passer le fil. */
  nav {
    position: relative;
  }
  nav::before {
    content: '';
    position: absolute;
    /* centre du premier nœud : titre de moment (18 + 4 px) + moitié d'un outil (56 / 2) */
    top: 50px;
    bottom: 28px;
    left: calc(var(--spacing-3) + 6px);
    width: 2px;
    background: var(--color-secondary-active);
  }
  .moment-nom {
    margin: 0 0 var(--spacing-1);
    padding-left: calc(var(--spacing-3) + 14px + var(--spacing-4));
    line-height: 18px;
    color: var(--color-secondary);
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
  }
  .moment + .moment {
    margin-top: var(--spacing-4);
  }
  .outil {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
    min-height: 56px;
    padding: var(--spacing-2) var(--spacing-3);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    text-decoration: none;
  }
  .outil:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .outil[aria-current='page'] {
    background: var(--bg-surface-container-high);
    color: var(--text-primary);
  }
  .noeud {
    position: relative;
    z-index: 1;
    flex: none;
    width: 14px;
    height: 14px;
    background: var(--bg-app);
    border: 2px solid var(--color-secondary);
    transform: rotate(45deg);
  }
  .noeud.vu {
    background: var(--color-secondary);
  }
  .outil-nom {
    display: block;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-base);
  }
  .outil-aide {
    display: block;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }

  /* ---------- Plan de travail ---------- */
  .titre {
    margin: 0 0 var(--spacing-6);
    font-size: var(--font-size-3xl);
  }
  .suite {
    display: flex;
    justify-content: center;
    margin-top: var(--spacing-10);
    padding-top: var(--spacing-6);
    border-top: 1px solid var(--divider-color);
  }

  /* Téléphone et tablette : la séance se résume en une carte repliable, les outils deviennent
     une rangée collée sous la navigation (comme la barre des chapitres des Règles) */
  @media (max-width: 960px) {
    .atelier {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--spacing-4);
    }
    .rail {
      display: contents;
    }
    .resume {
      display: block;
      margin: 0;
    }
    nav::before {
      display: none;
    }
    .modifier {
      display: inline-flex;
      align-items: center;
      align-self: flex-start;
      min-height: 44px;
      padding: 0;
      background: none;
      border: none;
      color: var(--text-link);
      font-weight: var(--font-weight-medium);
      cursor: pointer;
    }
    .reglages.ferme {
      display: none;
    }
    nav {
      position: sticky; /* repère des offsetLeft du centrage */
      top: 0;
      z-index: 10;
      display: flex;
      gap: var(--spacing-1);
      overflow-x: auto;
      background: var(--bg-app);
      border-top: 1px solid var(--divider-color);
      border-bottom: 1px solid var(--divider-color);
      scrollbar-width: none;
      transition: top var(--transition-slow);
    }
    nav.hasNavbar {
      top: var(--header-height);
    }
    .moment {
      display: contents;
    }
    .moment-nom,
    .outil-aide {
      display: none;
    }
    .outil {
      flex: none;
      gap: var(--spacing-2);
      min-height: 48px;
    }
  }
</style>
