<script setup lang="ts">
  // Fiche de suivi : tout se modifie au fil de la campagne, les règles calculent le reste.
  import { computed, ref, watch } from 'vue'
  import { toast } from 'vue3-toastify'
  import CREATION from '@/data/rules/creation.json'
  import { paMax, pvMax, useAventuriers, type Aventurier } from '@/entities/aventurier'
  import {
    donsPermis,
    pointsCapacitesRestants,
    pointsLibresRestants,
    reposCourt,
    reposLong
  } from '@/features/faire-evoluer-aventurier'
  import BlocAttributs from './BlocAttributs.vue'
  import BlocCapacites from './BlocCapacites.vue'
  import BlocCarnet from './BlocCarnet.vue'
  import BlocDons from './BlocDons.vue'
  import BlocEnJeu from './BlocEnJeu.vue'
  import BlocPression from './BlocPression.vue'
  import BlocEquipement from './BlocEquipement.vue'
  import BlocProgression from './BlocProgression.vue'
  import BlocTete from './BlocTete.vue'

  // sauver : où envoyer les modifications (par défaut, le registre local ; une copie de campagne passe la sienne)
  const props = defineProps<{ aventurier: Aventurier; sauver?: (a: Aventurier) => void }>()
  const { enregistrer } = useAventuriers()
  const b = ref<Aventurier>(JSON.parse(JSON.stringify(props.aventurier)))
  watch(b, (v) => (props.sauver ?? enregistrer)(v), { deep: true })

  /* ---------- En jeu ---------- */
  const borne = (v: number, min: number, max: number) =>
    Math.max(min, Math.min(max, Math.round(v) || 0))
  const changerPv = (v: number) => (b.value.etat.pv = borne(v, -99, pvMax(b.value)))
  const changerPa = (v: number) => (b.value.etat.pa = borne(v, 0, paMax(b.value)))
  const changerCorruption = (v: number) => (b.value.etat.corruption = borne(v, 0, 99))
  const changerPression = (
    p: Partial<Pick<Aventurier['etat'], 'pression' | 'gonfles' | 'eclatements'>>
  ) => Object.assign(b.value.etat, p)
  const basculerBlessure = (n: number) =>
    (b.value.etat.blessures = b.value.etat.blessures === n ? n - 1 : n)

  function faireReposCourt() {
    const { gain, aventurier } = reposCourt(b.value)
    b.value = aventurier
    toast.info(
      gain.pv
        ? `Repos court : +${gain.pv} PV et +${gain.pa} PA.`
        : `Repos court : +${gain.pa} PA. La Corruption empêche de soigner les PV.`
    )
  }
  function faireReposLong() {
    b.value = reposLong(b.value)
    toast.info(
      b.value.etat.corruption >= CREATION.corruption.find((s) => s.stade === 'Sombre')!.min
        ? 'Repos long : PA au maximum. La Corruption empêche de soigner les PV.'
        : 'Repos long : PV et PA au maximum.'
    )
  }

  /* ---------- Progression, capacités, dons ---------- */
  const changerXp = (m: string, v: number) => (b.value.maitrises[m] = borne(v, 0, 1_000_000))
  const apprendre = (id: string) => (b.value.capacites = [...b.value.capacites, id])
  const oublier = (id: string) => (b.value.capacites = b.value.capacites.filter((x) => x !== id))

  /* ---------- Onglets ---------- */
  type Onglet = 'perso' | 'sorts' | 'prog' | 'equip' | 'carnet'
  const ONGLETS: { id: Onglet; nom: string }[] = [
    { id: 'perso', nom: 'Personnage' },
    { id: 'sorts', nom: 'Sorts' },
    { id: 'prog', nom: 'Progression' },
    { id: 'equip', nom: 'Équipement' },
    { id: 'carnet', nom: 'Carnet' }
  ]
  const onglet = ref<Onglet>('perso')
  const boutons = ref<HTMLButtonElement[]>([])
  // Le focus ne suit que la navigation au clavier (au clic, il est déjà sur l’onglet)
  function choisir(id: Onglet, suivreFocus = false) {
    onglet.value = id
    if (suivreFocus) boutons.value[ONGLETS.findIndex((o) => o.id === id)]?.focus()
  }
  // Flèches gauche et droite entre les onglets (motif ARIA des onglets)
  function clavier(e: KeyboardEvent, i: number) {
    const pas = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (pas) choisir(ONGLETS[(i + pas + ONGLETS.length) % ONGLETS.length].id, true)
  }
  // Ce qui reste à placer : la pastille de l’onglet concerné le signale où qu’on soit
  const somme = (...n: number[]) => n.reduce((t, x) => t + Math.max(0, x), 0)
  const aPlacer = computed<Partial<Record<Onglet, number>>>(() => {
    const r = pointsCapacitesRestants(b.value)
    return {
      perso: somme(pointsLibresRestants(b.value), donsPermis(b.value) - b.value.dons.length),
      sorts: somme(r.pc, r.pm)
    }
  })
</script>

<template>
  <div class="fiche-vivante">
    <BlocTete :aventurier="b" />

    <BlocEnJeu
      :aventurier="b"
      :changer-pv="changerPv"
      :changer-pa="changerPa"
      :changer-corruption="changerCorruption"
      :basculer-blessure="basculerBlessure"
      :faire-repos-court="faireReposCourt"
      :faire-repos-long="faireReposLong"
    />
    <BlocPression
      :aventurier="b"
      :changer-pression="changerPression"
    />

    <section class="sections">
      <div
        class="onglets"
        role="tablist"
        aria-label="Sections de la fiche"
      >
        <button
          v-for="(o, i) in ONGLETS"
          :id="`onglet-${o.id}`"
          :key="o.id"
          ref="boutons"
          type="button"
          role="tab"
          :aria-selected="onglet === o.id"
          :aria-controls="`panneau-${o.id}`"
          :tabindex="onglet === o.id ? 0 : -1"
          @click="choisir(o.id)"
          @keydown="clavier($event, i)"
        >
          {{ o.nom }}
          <span
            v-if="aPlacer[o.id]"
            class="pastille"
            :aria-label="`${aPlacer[o.id]} à placer`"
            >{{ aPlacer[o.id] }}</span
          >
        </button>
      </div>

      <div
        v-show="onglet === 'perso'"
        id="panneau-perso"
        role="tabpanel"
        aria-labelledby="onglet-perso"
        class="colonnes"
      >
        <div class="col">
          <BlocAttributs :aventurier="b" />
        </div>
        <div class="col">
          <BlocDons :aventurier="b" />
        </div>
      </div>
      <div
        v-show="onglet === 'sorts'"
        id="panneau-sorts"
        role="tabpanel"
        aria-labelledby="onglet-sorts"
      >
        <BlocCapacites
          :aventurier="b"
          :apprendre="apprendre"
          :oublier="oublier"
        />
      </div>
      <div
        v-show="onglet === 'prog'"
        id="panneau-prog"
        role="tabpanel"
        aria-labelledby="onglet-prog"
      >
        <BlocProgression
          :aventurier="b"
          :changer-xp="changerXp"
          :ouvrir="(o) => choisir(o, true)"
        />
      </div>
      <div
        v-show="onglet === 'equip'"
        id="panneau-equip"
        role="tabpanel"
        aria-labelledby="onglet-equip"
      >
        <BlocEquipement :aventurier="b" />
      </div>
      <div
        v-show="onglet === 'carnet'"
        id="panneau-carnet"
        role="tabpanel"
        aria-labelledby="onglet-carnet"
      >
        <BlocCarnet :aventurier="b" />
      </div>
    </section>
  </div>
</template>

<style scoped>
  .fiche-vivante,
  .sections {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
  }
  /* Onglets de la page de compte, en plus haut pour le doigt */
  .onglets {
    display: flex;
    gap: var(--spacing-2);
    overflow-x: auto;
    border-bottom: 1px solid var(--border-default);
    scrollbar-width: none;
  }
  .onglets button {
    flex: none;
    min-height: 44px;
    padding: var(--spacing-2) var(--spacing-4);
    background: none;
    border: 0;
    color: var(--text-secondary);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .onglets button:hover {
    color: var(--text-primary);
  }
  .onglets button[aria-selected='true'] {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
    box-shadow: inset 0 -2px 0 var(--color-secondary);
  }
  .pastille {
    display: inline-grid;
    place-items: center;
    min-width: 20px;
    height: 20px;
    margin-left: var(--spacing-1);
    padding: 0 6px;
    border-radius: 10px;
    background: var(--color-primary);
    color: var(--color-on-primary);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
  }
  .colonnes {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--spacing-6);
    align-items: start;
  }
  @media (min-width: 1024px) {
    .colonnes {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
    min-width: 0;
  }
</style>
