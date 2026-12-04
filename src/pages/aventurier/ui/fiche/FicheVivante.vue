<script setup lang="ts">
  // Fiche de suivi : tout se modifie au fil de la campagne, les règles calculent le reste.
  import { ref, watch } from 'vue'
  import { toast } from 'vue3-toastify'
  import CREATION from '@/data/rules/creation.json'
  import { paMax, pvMax, useAventuriers, type Aventurier } from '@/entities/aventurier'
  import { reposCourt, reposLong } from '@/features/faire-evoluer-aventurier'
  import BlocAttributs from './BlocAttributs.vue'
  import BlocCapacites from './BlocCapacites.vue'
  import BlocCarnet from './BlocCarnet.vue'
  import BlocCorrections from './BlocCorrections.vue'
  import BlocDons from './BlocDons.vue'
  import BlocEnJeu from './BlocEnJeu.vue'
  import BlocPression from './BlocPression.vue'
  import BlocEquipement from './BlocEquipement.vue'
  import BlocProgression from './BlocProgression.vue'
  import BlocTete from './BlocTete.vue'

  const props = defineProps<{ aventurier: Aventurier }>()
  const { enregistrer } = useAventuriers()
  const b = ref<Aventurier>(JSON.parse(JSON.stringify(props.aventurier)))
  watch(b, (v) => enregistrer(v), { deep: true })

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

  /* ---------- Progression ---------- */
  const changerXp = (m: string, v: number) => (b.value.maitrises[m] = borne(v, 0, 1_000_000))
  const apprendre = (id: string) => (b.value.capacites = [...b.value.capacites, id])
  const oublier = (id: string) => (b.value.capacites = b.value.capacites.filter((x) => x !== id))
  const ajouterDon = (nom: string) => (b.value.dons = [...b.value.dons, nom])

  /* ---------- Corrections du MJ ---------- */
  const basculerHandicap = (nom: string) =>
    (b.value.handicaps = b.value.handicaps.includes(nom)
      ? b.value.handicaps.filter((h) => h !== nom)
      : [...b.value.handicaps, nom])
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

    <div class="colonnes">
      <div class="col">
        <BlocAttributs :aventurier="b" />
        <BlocCapacites
          :aventurier="b"
          :oublier="oublier"
        />
        <BlocDons :aventurier="b" />
      </div>

      <div class="col">
        <BlocProgression
          :aventurier="b"
          :changer-xp="changerXp"
          :apprendre="apprendre"
          :ajouter-don="ajouterDon"
        />
        <BlocEquipement :aventurier="b" />
      </div>
    </div>

    <BlocCarnet :aventurier="b" />

    <BlocCorrections
      :aventurier="b"
      :changer-xp="changerXp"
      :basculer-handicap="basculerHandicap"
    />
  </div>
</template>

<style scoped>
  .fiche-vivante {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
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
