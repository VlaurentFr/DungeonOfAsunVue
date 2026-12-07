<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'
  import { RouterLink, useRoute } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import { ApiError } from '@/shared/api'
  import { useCompte } from '@/entities/compte'
  import { normaliser, resume, type Aventurier } from '@/entities/aventurier'
  import { listerFiches, modifierFiche } from '@/entities/campagne'
  import { FicheVivante } from '@/pages/aventurier'

  const route = useRoute()
  const id = Number(route.params.id)
  const fid = Number(route.params.fid)
  const { compte } = useCompte()

  // Retour vers la page d'où l'on vient (vue-router garde le chemin précédent dans l'historique) ;
  // arrivé directement par un lien, on revient à la campagne
  const precedent = window.history.state?.back as string | null | undefined
  const NOMS: Record<string, string> = { '/builder': 'Mes aventuriers', '/compte': 'Mon compte' }
  const retour = precedent
    ? { to: precedent, nom: NOMS[precedent] ?? 'Retour' }
    : { to: `/compte/campagnes/${id}`, nom: 'La campagne' }
  if (precedent === `/compte/campagnes/${id}`) retour.nom = 'La campagne'

  const fiche = ref<Aventurier | null>(null)
  const introuvable = ref(false)
  let attente: ReturnType<typeof setTimeout> | undefined

  const messageErreur = (err: unknown) =>
    err instanceof ApiError ? err.message : 'Impossible de joindre le serveur.'

  onMounted(async () => {
    try {
      const f = (await listerFiches(id)).find((x) => x.id === fid)
      // Seule ma copie est modifiable : les données complètes ne sont envoyées qu'au MJ et à son propriétaire
      const mienne =
        !!f && !!compte.value && compte.value.pseudo.toLowerCase() === f.pseudo.toLowerCase()
      fiche.value = mienne && f?.data ? normaliser(f.data) : null
      introuvable.value = !fiche.value
    } catch (err) {
      toast.error(messageErreur(err))
    }
  })

  // Sauvegarde automatique : une seconde après la dernière modification. La fiche d'origine n'est pas touchée.
  let aEnvoyer: Aventurier | null = null
  async function envoyer() {
    clearTimeout(attente)
    attente = undefined
    const a = aEnvoyer
    aEnvoyer = null
    if (!a) return
    try {
      const { rang, pv, pa } = resume(a)
      await modifierFiche(id, fid, a, { rang, pv, pa })
    } catch (err) {
      toast.error(`Modification non enregistrée. ${messageErreur(err)}`)
    }
  }
  function sauver(a: Aventurier) {
    aEnvoyer = a
    clearTimeout(attente)
    attente = setTimeout(envoyer, 1000)
  }
  // Quitter la page dans la seconde qui suit une modification ne doit pas la perdre
  onBeforeUnmount(envoyer)
</script>

<template>
  <article class="fiche-campagne">
    <RouterLink
      :to="retour.to"
      class="retour"
      >{{ retour.nom }}</RouterLink
    >

    <template v-if="fiche">
      <p class="discret copie">
        Votre copie dans la campagne. Les modifications sont enregistrées automatiquement, sans
        toucher à votre fiche d’origine.
      </p>
      <h1 class="sr-only">{{ fiche.nom || 'Sans nom' }}, copie de campagne</h1>
      <FicheVivante
        :aventurier="fiche"
        :sauver="sauver"
      />
    </template>

    <p
      v-else-if="introuvable"
      class="discret"
    >
      Cette fiche ne peut pas être modifiée ici : seul son propriétaire modifie sa copie.
    </p>
  </article>
</template>

<style scoped>
  .fiche-campagne {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
    padding-bottom: var(--spacing-16);
  }
  /* Même lien de retour que la fiche d'un aventurier */
  .retour {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    min-height: 44px;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .retour::before {
    content: '←';
    margin-right: var(--spacing-1);
  }
  .retour:hover {
    color: var(--text-link-hover);
  }
  /* Bandeau cuivré : on sait toujours qu'on modifie la copie, pas l'origine */
  .copie {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--bg-surface-container);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
  }
  .discret {
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
</style>
