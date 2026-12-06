<script setup lang="ts">
  import { ListeDeroulante } from '@/shared/ui'
  // En jeu : les monstres de la rencontre, un par un (PV, états, vaincu), et le butin à distribuer.
  // Tout vit dans la séance : le combat survit au rechargement et suit « Nouvelle séance ».
  import { computed, ref, watch } from 'vue'
  import { chargerSections } from '@/entities/monstre'
  import { OBJETS } from '@/entities/objet'
  import { prixRevente } from '@/entities/rencontre'
  import {
    MAX_QTE,
    RARETES,
    ajouterDon,
    individusDeRencontre,
    nomPj,
    useSeance,
    type Individu
  } from '@/entities/seance'
  import { useRencontreSeance } from '../../model/rencontre'
  import BlocDepliable from '../BlocDepliable.vue'

  const { seance, reglages } = useSeance()
  const { lignes, vide } = useRencontreSeance()
  const { nomsPj, butinDonne } = reglages
  const individus = computed(() => seance.value.combat.individus)

  /* ---------- Reprendre la rencontre ---------- */
  // Reconstruire efface les PV saisis : on garde l'ancien combat quelques secondes pour l'annuler
  const ancien = ref<string | null>(null)
  let minuterie: ReturnType<typeof setTimeout> | undefined
  function reprendre() {
    ancien.value = JSON.stringify(seance.value.combat)
    seance.value.combat.individus = individusDeRencontre(seance.value.rencontre)
    clearTimeout(minuterie)
    minuterie = setTimeout(() => (ancien.value = null), 8000)
  }
  function annuler() {
    if (ancien.value) seance.value.combat = JSON.parse(ancien.value)
    ancien.value = null
  }

  /* ---------- PV, états, vaincu ---------- */
  const ETATS = ['À terre', 'Empoisonné', 'Enflammé', 'Immobilisé', 'Entravé', 'Désavantage']
  // Les vaincus passent en bas de liste
  const rangee = computed(() => [...individus.value].sort((a, b) => +a.vaincu - +b.vaincu))
  const debout = computed(() => individus.value.filter((i) => !i.vaincu).length)

  function fixerPv(i: Individu, valeur: unknown) {
    const n = Math.round(Number(valeur))
    if (valeur === '' || !Number.isFinite(n)) return
    const avant = i.pv
    i.pv = Math.min(i.pvMax, Math.max(0, n))
    // À 0 PV on est vaincu ; en remontant depuis 0, on se relève
    if (i.pv === 0) i.vaincu = true
    else if (avant === 0) i.vaincu = false
  }
  const saisiePv = (i: Individu, e: Event) => {
    const champ = e.target as HTMLInputElement
    fixerPv(i, champ.value)
    champ.value = String(i.pv)
  }
  const basculerEtat = (i: Individu, etat: string) => {
    const k = i.etats.indexOf(etat)
    if (k >= 0) i.etats.splice(k, 1)
    else i.etats.push(etat)
  }
  const etatsDe = (i: Individu) => [...ETATS, ...i.etats.filter((e) => !ETATS.includes(e))]
  const etatLibre = ref<Record<string, string>>({})
  function ajouterEtatLibre(i: Individu) {
    const e = (etatLibre.value[i.id] ?? '').trim().slice(0, 30)
    if (e && !i.etats.includes(e) && i.etats.length < 12) i.etats.push(e)
    etatLibre.value[i.id] = ''
  }
  const jauge = (i: Individu) => `${Math.round((i.pv / i.pvMax) * 100)}%`

  /* ---------- Butin des fiches : chargé à la demande ---------- */
  type Objet = { title: string; rarity: string; rate?: string; kind?: string }
  const butins = ref<Record<number, Objet[]>>({})
  watch(
    () => lignes.value.map((l) => l.monstre.id).join(),
    async () => {
      for (const { monstre } of lignes.value) {
        if (butins.value[monstre.id]) continue
        const sections = await chargerSections(monstre.id)
        butins.value[monstre.id] = sections
          .filter((s) => s.type === 'loot')
          .flatMap((s) => s.content)
      }
    },
    { immediate: true }
  )
  const propositions = computed(() =>
    lignes.value.flatMap((l) =>
      (butins.value[l.monstre.id] ?? []).map((o) => ({
        cle: `${l.monstre.title}-${o.title}`,
        nom: o.title,
        rarete: RARETES.includes(o.rarity) ? o.rarity : 'Commun',
        origine: l.monstre.title,
        prix: prixRevente(o.rarity)
      }))
    )
  )
  // Ce qui est déjà donné d'un objet, par PJ : « 3 à Aldo, 1 à Bea »
  const dejaDonne = (nom: string, origine: string) =>
    butinDonne.value
      .filter((d) => d.nom === nom && d.origine === origine)
      .map((d) => `${d.qte} à ${nomPj(nomsPj.value, d.pj)}`)
      .join(', ')

  const borner = (v: unknown) => Math.min(MAX_QTE, Math.max(1, Math.round(Number(v)) || 1))
  function donner(nom: string, rarete: string, origine: string, pj: number, qte: unknown) {
    ajouterDon(butinDonne.value, { nom, rarete, pj, origine, qte: borner(qte) })
  }
  // Quantité et PJ saisis pour chaque proposition de fiche
  const saisie = ref<Record<string, { qte: number; pj: number }>>({})
  const saisieDe = (cle: string) => (saisie.value[cle] ??= { qte: 1, pj: 0 })
  function donnerProposition(p: (typeof propositions.value)[number]) {
    const s = saisieDe(p.cle)
    donner(p.nom, p.rarete, p.origine, s.pj, s.qte)
    s.qte = 1
  }
  const retirerDon = (k: number) => butinDonne.value.splice(k, 1)

  /* ---------- Objet du catalogue ---------- */
  type Entree = { cle: string; table: string; nom: string; rarete: string | null }
  const CATALOGUE: Entree[] = OBJETS.flatMap((t, ti) => {
    const col = t.colonnes.indexOf('Rareté')
    return t.lignes.map((l, li) => ({
      cle: `${ti}-${li}`,
      table: t.titre,
      nom: l[0],
      rarete: col >= 0 && RARETES.includes(l[col]) ? l[col] : null
    }))
  })
  const TABLES = OBJETS.map((t) => ({
    titre: t.titre,
    objets: CATALOGUE.filter((e) => e.table === t.titre)
  }))
  const choixCatalogue = ref('')
  const rareteCatalogue = ref('Commun')
  const pjCatalogue = ref(0)
  const qteCatalogue = ref(1)
  const entree = computed(() => CATALOGUE.find((e) => e.cle === choixCatalogue.value))
  function donnerCatalogue() {
    if (!entree.value) return
    donner(
      entree.value.nom,
      entree.value.rarete ?? rareteCatalogue.value,
      'Catalogue',
      pjCatalogue.value,
      qteCatalogue.value
    )
    choixCatalogue.value = ''
    qteCatalogue.value = 1
  }

  /* ---------- Objet libre ---------- */
  const nomLibre = ref('')
  const rareteLibre = ref('Commun')
  const pjLibre = ref(0)
  const qteLibre = ref(1)
  function donnerLibre() {
    const nom = nomLibre.value.trim().slice(0, 80)
    if (!nom) return
    donner(nom, rareteLibre.value, 'Objet libre', pjLibre.value, qteLibre.value)
    nomLibre.value = ''
    qteLibre.value = 1
  }
</script>

<template>
  <section class="tab-pane">
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <div class="flex-between">
          <h3 class="titre-bloc">
            Monstres
            <small v-if="individus.length">{{ debout }} / {{ individus.length }} debout</small>
          </h3>
          <button
            type="button"
            class="btn btn-surface btn-sm"
            :disabled="vide"
            @click="reprendre"
          >
            Reprendre la rencontre
          </button>
        </div>
        <p
          class="annulation"
          aria-live="polite"
        >
          <template v-if="ancien">
            Combat reconstruit depuis la rencontre.
            <button
              type="button"
              class="btn btn-surface btn-sm"
              @click="annuler"
            >
              Annuler
            </button>
          </template>
        </p>

        <p
          v-if="!individus.length"
          class="vide"
        >
          <template v-if="vide">
            Aucune rencontre en cours : sans monstre, pas de combat.
            <RouterLink :to="{ query: { outil: 'rencontre' } }">Composer une rencontre</RouterLink>
          </template>
          <template v-else>
            La rencontre est prête : « Reprendre la rencontre » en fait une liste de monstres à
            suivre.
          </template>
        </p>

        <ul
          v-else
          class="lignes"
        >
          <li
            v-for="i in rangee"
            :key="i.id"
            class="ligne"
            :class="{ vaincu: i.vaincu }"
          >
            <div class="ident">
              <strong class="nom">{{ i.nom }}</strong>
              <span
                class="jauge"
                role="meter"
                :aria-label="`PV de ${i.nom}`"
                aria-valuemin="0"
                :aria-valuemax="i.pvMax"
                :aria-valuenow="i.pv"
              >
                <span :style="{ width: jauge(i) }"></span>
              </span>
              <small v-if="i.etats.length">{{ i.etats.join(', ') }}</small>
            </div>
            <div class="pv">
              <button
                type="button"
                :aria-label="`Retirer 1 PV à ${i.nom}`"
                :disabled="i.pv <= 0"
                @click="fixerPv(i, i.pv - 1)"
              >
                −
              </button>
              <input
                type="number"
                min="0"
                :max="i.pvMax"
                :value="i.pv"
                :aria-label="`PV actuels de ${i.nom}`"
                @change="saisiePv(i, $event)"
              />
              <span class="max">/ {{ i.pvMax }}</span>
              <button
                type="button"
                :aria-label="`Ajouter 1 PV à ${i.nom}`"
                :disabled="i.pv >= i.pvMax"
                @click="fixerPv(i, i.pv + 1)"
              >
                +
              </button>
            </div>
            <button
              type="button"
              class="btn btn-surface btn-sm"
              :aria-pressed="i.vaincu"
              :aria-label="`${i.nom} : vaincu`"
              @click="i.vaincu = !i.vaincu"
            >
              Vaincu
            </button>
            <BlocDepliable
              class="etats"
              :libelle="`États de ${i.nom}`"
              ouvrir="Modifier"
            >
              <div class="puces">
                <button
                  v-for="e in etatsDe(i)"
                  :key="e"
                  type="button"
                  class="puce"
                  :aria-pressed="i.etats.includes(e)"
                  @click="basculerEtat(i, e)"
                >
                  {{ e }}
                </button>
              </div>
              <form
                class="libre"
                @submit.prevent="ajouterEtatLibre(i)"
              >
                <label class="champ-saisie">
                  <span>Autre état</span>
                  <input
                    v-model="etatLibre[i.id]"
                    type="text"
                    class="sub-box"
                    maxlength="30"
                    placeholder="Ex. : Terrifié"
                  />
                </label>
                <button
                  type="submit"
                  class="btn btn-surface btn-sm"
                >
                  Ajouter
                </button>
              </form>
            </BlocDepliable>
          </li>
        </ul>
      </div>
    </div>

    <div class="card card-container card-low">
      <div class="stack-y">
        <h3 class="titre-bloc">Butin</h3>

        <h4>Sur les fiches de la rencontre</h4>
        <ul
          v-if="propositions.length"
          class="lignes"
        >
          <li
            v-for="p in propositions"
            :key="p.cle"
            class="ligne"
          >
            <div class="ident">
              <strong>{{ p.nom }}</strong>
              <small>{{ p.rarete }} · {{ p.origine }} · {{ p.prix ?? '?' }}</small>
              <small
                v-if="dejaDonne(p.nom, p.origine)"
                class="donne"
              >
                Donné : {{ dejaDonne(p.nom, p.origine) }}
              </small>
            </div>
            <form
              class="formulaire don"
              @submit.prevent="donnerProposition(p)"
            >
              <label class="champ-saisie">
                <span>Quantité</span>
                <input
                  v-model.number="saisieDe(p.cle).qte"
                  type="number"
                  class="sub-box"
                  min="1"
                  :max="MAX_QTE"
                />
              </label>
              <label class="champ-saisie">
                <span>Donner à</span>
                <ListeDeroulante
                  v-model.number="saisieDe(p.cle).pj"
                  class="sub-box"
                >
                  <option
                    v-for="(_, k) in nomsPj"
                    :key="k"
                    :value="k"
                  >
                    {{ nomPj(nomsPj, k) }}
                  </option>
                </ListeDeroulante>
              </label>
              <button
                type="submit"
                class="btn btn-surface btn-sm"
                :aria-label="`Donner ${p.nom}`"
              >
                Donner
              </button>
            </form>
          </li>
        </ul>
        <p
          v-else
          class="vide"
        >
          <template v-if="vide">
            Pas de rencontre, donc pas de butin de fiche.
            <RouterLink :to="{ query: { outil: 'rencontre' } }">Composer une rencontre</RouterLink>
          </template>
          <template v-else
            >Rien à proposer : tout est donné, ou ces fiches n'ont pas de butin.</template
          >
        </p>

        <BlocDepliable
          libelle="Ajouter un objet du catalogue"
          ouvrir="Ouvrir"
        >
          <form
            class="formulaire"
            @submit.prevent="donnerCatalogue"
          >
            <label class="champ-saisie">
              <span>Objet</span>
              <ListeDeroulante
                v-model="choixCatalogue"
                class="sub-box"
                required
              >
                <option value="">Choisir…</option>
                <optgroup
                  v-for="t in TABLES"
                  :key="t.titre"
                  :label="t.titre"
                >
                  <option
                    v-for="e in t.objets"
                    :key="e.cle"
                    :value="e.cle"
                  >
                    {{ e.nom }}{{ e.rarete ? ` (${e.rarete})` : '' }}
                  </option>
                </optgroup>
              </ListeDeroulante>
            </label>
            <label
              v-if="entree && !entree.rarete"
              class="champ-saisie"
            >
              <span>Rareté (ce catalogue n'en donne pas)</span>
              <ListeDeroulante
                v-model="rareteCatalogue"
                class="sub-box"
              >
                <option
                  v-for="r in RARETES"
                  :key="r"
                >
                  {{ r }}
                </option>
              </ListeDeroulante>
            </label>
            <label class="champ-saisie">
              <span>Quantité</span>
              <input
                v-model.number="qteCatalogue"
                type="number"
                class="sub-box"
                min="1"
                :max="MAX_QTE"
              />
            </label>
            <label class="champ-saisie">
              <span>Donner à</span>
              <ListeDeroulante
                v-model.number="pjCatalogue"
                class="sub-box"
              >
                <option
                  v-for="(_, k) in nomsPj"
                  :key="k"
                  :value="k"
                >
                  {{ nomPj(nomsPj, k) }}
                </option>
              </ListeDeroulante>
            </label>
            <button
              type="submit"
              class="btn btn-surface btn-sm"
              :disabled="!entree"
            >
              Donner
            </button>
          </form>
        </BlocDepliable>

        <BlocDepliable
          libelle="Objet libre"
          ouvrir="Ouvrir"
        >
          <form
            class="formulaire"
            @submit.prevent="donnerLibre"
          >
            <label class="champ-saisie">
              <span>Nom de l'objet</span>
              <input
                v-model="nomLibre"
                type="text"
                class="sub-box"
                maxlength="80"
                required
              />
            </label>
            <label class="champ-saisie">
              <span>Rareté</span>
              <ListeDeroulante
                v-model="rareteLibre"
                class="sub-box"
              >
                <option
                  v-for="r in RARETES"
                  :key="r"
                >
                  {{ r }}
                </option>
              </ListeDeroulante>
            </label>
            <label class="champ-saisie">
              <span>Quantité</span>
              <input
                v-model.number="qteLibre"
                type="number"
                class="sub-box"
                min="1"
                :max="MAX_QTE"
              />
            </label>
            <label class="champ-saisie">
              <span>Donner à</span>
              <ListeDeroulante
                v-model.number="pjLibre"
                class="sub-box"
              >
                <option
                  v-for="(_, k) in nomsPj"
                  :key="k"
                  :value="k"
                >
                  {{ nomPj(nomsPj, k) }}
                </option>
              </ListeDeroulante>
            </label>
            <button
              type="submit"
              class="btn btn-surface btn-sm"
            >
              Donner
            </button>
          </form>
        </BlocDepliable>

        <h4>Donné</h4>
        <ul
          v-if="butinDonne.length"
          class="lignes"
        >
          <li
            v-for="(d, k) in butinDonne"
            :key="`${k}-${d.pj}-${d.origine}-${d.nom}`"
            class="ligne"
          >
            <div class="ident">
              <strong>{{ d.qte }} × {{ d.nom }}</strong>
              <small>{{ d.rarete }} · {{ d.origine }}</small>
            </div>
            <span class="destinataire">→ {{ nomPj(nomsPj, d.pj) }}</span>
            <button
              type="button"
              class="btn btn-surface btn-sm"
              :aria-label="`Annuler le don de ${d.nom}`"
              @click="retirerDon(k)"
            >
              Annuler le don
            </button>
          </li>
        </ul>
        <p
          v-else
          class="vide"
        >
          Rien n'est encore donné.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
  .titre-bloc {
    display: flex;
    align-items: baseline;
    gap: var(--spacing-3);
    margin: 0;
  }
  .titre-bloc small {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-base);
  }
  h4 {
    margin: var(--spacing-2) 0 0;
    font-size: var(--font-size-base);
  }
  .vide {
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }
  .annulation {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin: 0;
    color: var(--text-secondary);
  }

  .lignes {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .ligne {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2) var(--spacing-4);
    padding: var(--spacing-3) 0;
    border-bottom: 1px solid var(--divider-color);
  }
  .ligne:last-child {
    border-bottom: 0;
  }
  .ident {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    flex: 1 1 12rem;
    min-width: 0;
  }
  .ident small {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .ligne.vaincu .nom {
    color: var(--text-muted);
    text-decoration: line-through;
  }
  .ligne.vaincu .jauge span {
    background: var(--text-subtle);
  }
  .destinataire {
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }

  /* Jauge : filet de PV restants, sans bordure doublée */
  .jauge {
    display: block;
    height: 6px;
    background: var(--bg-surface-container-high);
    border-radius: var(--radius-sm);
    overflow: hidden;
  }
  .jauge span {
    display: block;
    height: 100%;
    background: var(--color-danger);
    transition: width var(--transition-normal);
  }

  .pv {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
  }
  .pv .max {
    color: var(--text-muted);
    min-width: 4ch;
  }
  .pv button {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    cursor: pointer;
  }
  .pv button:hover:not(:disabled) {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .pv button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .pv input {
    flex: none;
    width: 4.5rem !important;
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font-size: var(--font-size-base);
    text-align: center;
  }
  .btn[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    color: var(--text-link);
  }

  .etats {
    flex: 1 0 100%;
  }
  .puces {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
    margin-bottom: var(--spacing-3);
  }
  .puce {
    min-height: 44px;
    padding: 0 var(--spacing-4);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-base);
    cursor: pointer;
  }
  .puce[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--text-primary);
  }
  .libre,
  .formulaire {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--spacing-3);
  }
  .libre .champ-saisie,
  .formulaire .champ-saisie {
    flex: 1 1 12rem;
  }
  .don {
    flex: 1 1 18rem;
  }
  .don .champ-saisie:first-child {
    flex: 0 0 6rem;
  }
  .donne {
    color: var(--text-link);
  }
</style>
