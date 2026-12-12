<script setup lang="ts">
  import { computed, ref } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import { LIBELLES, manqueDon, type Aventurier, type Cle } from '@/entities/aventurier'
  import { donsPermis } from '@/features/faire-evoluer-aventurier'
  import { ListeDeroulante } from '@/shared/ui'

  // Le joueur ajoute et retire lui-même dons et handicaps. Un don officiel exige ses prérequis
  // d’attributs ; le nombre de dons permis reste une indication. Il peut aussi en inventer.
  // Les listes écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  const props = defineProps<{ aventurier: Aventurier }>()

  const estPerso = (nom: string) => nom in props.aventurier.textesPerso
  const texteDon = (nom: string) =>
    props.aventurier.textesPerso[nom] ?? CREATION.dons.liste.find((d) => d.nom === nom)?.texte
  const texteHandicap = (nom: string) =>
    props.aventurier.textesPerso[nom] ?? CREATION.handicaps.find((h) => h.nom === nom)?.texte
  const permis = computed(() => donsPermis(props.aventurier))
  const requis = (r: Partial<Record<Cle, number>> | null) =>
    Object.entries(r ?? {})
      .map(([c, v]) => `${LIBELLES[c as Cle]} ${v}`)
      .join(', ')
  const donsLibres = computed(() =>
    CREATION.dons.liste
      .filter((d) => !props.aventurier.dons.includes(d.nom))
      .map((d) => ({ ...d, manque: manqueDon(props.aventurier, d.nom) }))
  )
  const handicapsLibres = computed(() =>
    CREATION.handicaps.filter((h) => !props.aventurier.handicaps.includes(h.nom))
  )

  const don = ref('')
  const handicap = ref('')
  function ajouterDon() {
    if (!don.value || manqueDon(props.aventurier, don.value).length) return
    props.aventurier.dons = [...props.aventurier.dons, don.value]
    don.value = ''
  }
  function ajouterHandicap() {
    if (!handicap.value) return
    props.aventurier.handicaps = [...props.aventurier.handicaps, handicap.value]
    handicap.value = ''
  }
  // Retirer un don ou handicap inventé efface aussi sa description
  function oublierTexte(nom: string) {
    if (!estPerso(nom)) return
    const { [nom]: _, ...reste } = props.aventurier.textesPerso
    props.aventurier.textesPerso = reste
  }
  function retirerDon(nom: string) {
    props.aventurier.dons = props.aventurier.dons.filter((d) => d !== nom)
    oublierTexte(nom)
  }
  function retirerHandicap(nom: string) {
    props.aventurier.handicaps = props.aventurier.handicaps.filter((h) => h !== nom)
    oublierTexte(nom)
  }

  /* ---------- Don ou handicap inventé ---------- */
  const PRIS = [
    ...CREATION.dons.liste.map((d) => d.nom),
    ...CREATION.handicaps.map((h) => h.nom)
  ].map((n) => n.toLowerCase())
  const nouveau = ref<Record<'don' | 'handicap', { nom: string; texte: string }>>({
    don: { nom: '', texte: '' },
    handicap: { nom: '', texte: '' }
  })
  const ouvert = ref<'don' | 'handicap' | null>(null)
  // Nom vide, déjà pris (officiel ou déjà sur la fiche) : refusé, avec la raison
  function erreurNom(type: 'don' | 'handicap') {
    const nom = nouveau.value[type].nom.trim()
    if (!nom) return ''
    const surFiche = [...props.aventurier.dons, ...props.aventurier.handicaps].map((n) =>
      n.toLowerCase()
    )
    if (PRIS.includes(nom.toLowerCase()))
      return 'Ce nom existe déjà dans les règles : choisissez-le dans la liste.'
    if (surFiche.includes(nom.toLowerCase())) return 'Ce nom est déjà sur la fiche.'
    return ''
  }
  function creer(type: 'don' | 'handicap') {
    const { nom, texte } = nouveau.value[type]
    if (!nom.trim() || erreurNom(type)) return
    props.aventurier.textesPerso = { ...props.aventurier.textesPerso, [nom.trim()]: texte.trim() }
    if (type === 'don') props.aventurier.dons = [...props.aventurier.dons, nom.trim()]
    else props.aventurier.handicaps = [...props.aventurier.handicaps, nom.trim()]
    nouveau.value[type] = { nom: '', texte: '' }
    ouvert.value = null
  }
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-dons"
  >
    <h2
      id="t-dons"
      class="orn-title"
    >
      Dons et handicaps
    </h2>
    <p class="indication">
      Selon les règles : {{ CREATION.dons.initiaux }} de départ, +{{
        CREATION.dons.par_handicap
      }}
      par handicap, +1 aux rangs {{ CREATION.dons.sans_handicap_aux_rangs.join(' et ') }}.
    </p>

    <div class="groupe">
      <h3>
        Dons
        <span
          class="compte"
          :class="{ manque: aventurier.dons.length < permis }"
          :title="`${aventurier.dons.length} don(s) sur ${permis} permis par les règles`"
          >{{ aventurier.dons.length }} / {{ permis }}</span
        >
      </h3>
      <ul class="liste">
        <li
          v-for="d in aventurier.dons"
          :key="d"
        >
          <div>
            <strong>{{ d }}</strong
            ><span
              v-if="estPerso(d)"
              class="invente"
              >inventé</span
            >
            <p v-if="texteDon(d)">{{ texteDon(d) }}</p>
            <span
              v-if="manqueDon(aventurier, d).length"
              class="ecart"
              >Demande {{ manqueDon(aventurier, d).join(', ') }}.</span
            >
          </div>
          <button
            type="button"
            class="retirer"
            :aria-label="`Retirer le don ${d}`"
            @click="retirerDon(d)"
          >
            ×
          </button>
        </li>
        <li
          v-if="!aventurier.dons.length"
          class="vide"
        >
          Aucun don pour l’instant.
        </li>
      </ul>
      <form
        class="ajout"
        @submit.prevent="ajouterDon"
      >
        <ListeDeroulante
          v-model="don"
          aria-label="Don à ajouter"
        >
          <option value="">Ajouter un don…</option>
          <option
            v-for="d in donsLibres"
            :key="d.nom"
            :value="d.nom"
            :disabled="d.manque.length > 0"
          >
            {{ d.nom
            }}{{
              d.manque.length
                ? ` (demande ${d.manque.join(', ')})`
                : d.requis
                  ? ` (${requis(d.requis)})`
                  : ''
            }}
          </option>
        </ListeDeroulante>
        <button
          type="submit"
          :disabled="!don"
        >
          Ajouter
        </button>
      </form>
      <button
        v-if="ouvert !== 'don'"
        type="button"
        class="inventer"
        @click="ouvert = 'don'"
      >
        + Inventer un don
      </button>
      <form
        v-else
        class="perso"
        @submit.prevent="creer('don')"
      >
        <input
          v-model="nouveau.don.nom"
          type="text"
          maxlength="80"
          placeholder="Nom du don"
          aria-label="Nom du don inventé"
          required
        />
        <textarea
          v-model="nouveau.don.texte"
          rows="2"
          maxlength="1000"
          placeholder="Effet (facultatif)"
          aria-label="Effet du don inventé"
        ></textarea>
        <p
          v-if="erreurNom('don')"
          class="ecart"
          role="alert"
        >
          {{ erreurNom('don') }}
        </p>
        <div class="perso-actions">
          <button
            type="submit"
            :disabled="!nouveau.don.nom.trim() || !!erreurNom('don')"
          >
            Ajouter le don
          </button>
          <button
            type="button"
            class="annuler"
            @click="ouvert = null"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>

    <div class="groupe">
      <h3>Handicaps</h3>
      <ul class="liste">
        <li
          v-for="h in aventurier.handicaps"
          :key="h"
          class="handicap"
        >
          <div>
            <strong>{{ h }}</strong
            ><span
              v-if="estPerso(h)"
              class="invente"
              >inventé</span
            >
            <p v-if="texteHandicap(h)">{{ texteHandicap(h) }}</p>
          </div>
          <button
            type="button"
            class="retirer"
            :aria-label="`Retirer le handicap ${h}`"
            @click="retirerHandicap(h)"
          >
            ×
          </button>
        </li>
        <li
          v-if="!aventurier.handicaps.length"
          class="vide"
        >
          Aucun handicap.
        </li>
      </ul>
      <form
        class="ajout"
        @submit.prevent="ajouterHandicap"
      >
        <ListeDeroulante
          v-model="handicap"
          aria-label="Handicap à ajouter"
        >
          <option value="">Ajouter un handicap…</option>
          <option
            v-for="h in handicapsLibres"
            :key="h.nom"
            :value="h.nom"
          >
            {{ h.nom }}
          </option>
        </ListeDeroulante>
        <button
          type="submit"
          :disabled="!handicap"
        >
          Ajouter
        </button>
      </form>
      <button
        v-if="ouvert !== 'handicap'"
        type="button"
        class="inventer"
        @click="ouvert = 'handicap'"
      >
        + Inventer un handicap
      </button>
      <form
        v-else
        class="perso"
        @submit.prevent="creer('handicap')"
      >
        <input
          v-model="nouveau.handicap.nom"
          type="text"
          maxlength="80"
          placeholder="Nom du handicap"
          aria-label="Nom du handicap inventé"
          required
        />
        <textarea
          v-model="nouveau.handicap.texte"
          rows="2"
          maxlength="1000"
          placeholder="Effet (facultatif)"
          aria-label="Effet du handicap inventé"
        ></textarea>
        <p
          v-if="erreurNom('handicap')"
          class="ecart"
          role="alert"
        >
          {{ erreurNom('handicap') }}
        </p>
        <div class="perso-actions">
          <button
            type="submit"
            :disabled="!nouveau.handicap.nom.trim() || !!erreurNom('handicap')"
          >
            Ajouter le handicap
          </button>
          <button
            type="button"
            class="annuler"
            @click="ouvert = null"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  </section>
</template>

<style scoped>
  .carte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .carte h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .groupe {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .groupe + .groupe {
    margin-top: var(--spacing-3);
  }
  .groupe h3 {
    margin: 0;
    font-size: var(--font-size-base);
    color: var(--text-primary);
  }
  .compte {
    margin-left: var(--spacing-2);
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-regular);
    font-variant-numeric: tabular-nums;
  }
  /* Encore un don à choisir : même accent que les pastilles « à placer » */
  .compte.manque {
    color: var(--text-accent);
    font-weight: var(--font-weight-semibold);
  }
  .liste {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .liste li {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-3);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .liste strong {
    color: var(--text-primary);
  }
  .liste p {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }
  .liste .handicap strong {
    color: var(--text-accent);
  }
  .liste .vide {
    color: var(--text-muted);
    font-style: italic;
  }
  .ecart {
    display: block;
    margin-top: var(--spacing-1);
    color: var(--color-warning);
    font-size: var(--font-size-xs);
  }
  .retirer {
    flex: none;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .retirer:hover {
    border-color: var(--border-default);
    color: var(--text-accent);
  }
  .indication {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .indication strong {
    color: var(--text-accent);
    font-weight: var(--font-weight-semibold);
  }
  .ajout {
    display: flex;
    gap: var(--spacing-1);
  }
  .ajout :deep(.liste-deroulante) {
    flex: 1 1 0;
    min-width: 0;
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
    /* les select du site sont en flex : sans ça, le texte colle en haut */
    align-items: center;
  }
  .ajout button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    white-space: nowrap;
    cursor: pointer;
  }
  .ajout button:hover:not(:disabled),
  .ajout :deep(.liste-deroulante:hover:not(:disabled)) {
    border-color: var(--color-secondary-active);
  }
  .ajout button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .invente {
    margin-left: var(--spacing-2);
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  /* Inventer : lien discret sous la liste, qui ouvre un petit formulaire */
  .inventer {
    align-self: flex-start;
    min-height: 36px;
    padding: 0;
    background: none;
    border: 0;
    color: var(--text-link);
    font: inherit;
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  .inventer:hover {
    text-decoration: underline;
  }
  .perso {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    padding: var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
  }
  .perso :is(input, textarea) {
    min-height: 44px;
    padding: var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
    resize: vertical;
  }
  .perso :is(input, textarea)::placeholder {
    color: var(--input-placeholder);
  }
  .perso .ecart {
    margin: 0;
  }
  .perso-actions {
    display: flex;
    gap: var(--spacing-2);
  }
  .perso-actions button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--color-secondary);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .perso-actions button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .perso-actions .annuler {
    background: transparent;
    border-color: var(--border-default);
    color: var(--text-secondary);
  }
  @media (max-width: 640px) {
    .ajout {
      flex-wrap: wrap;
    }
    .ajout :deep(.liste-deroulante) {
      flex-basis: 100%;
    }
  }
</style>
