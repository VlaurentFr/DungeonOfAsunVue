<script setup lang="ts">
  import {
    NumberField,
    NumberFieldContent,
    NumberFieldDecrement,
    NumberFieldIncrement,
    NumberFieldInput
  } from '@/shared/ui/number-field'
  import { ListeDeroulante } from '@/shared/ui'
  import { computed, nextTick, ref } from 'vue'
  import {
    ATTRIBUTS_ARME,
    CATALOGUE,
    protection as protectionFiche,
    resumeObjet,
    rangPersonnage,
    TYPES_OBJET,
    versObjet,
    type Aventurier,
    type TypeObjet
  } from '@/entities/aventurier'
  import { Infobulle } from '@/shared/ui/tooltip'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  const props = defineProps<{ aventurier: Aventurier }>()

  const SECTIONS: Record<
    TypeObjet,
    { titre: string; exNom: string; libDetail: string; exDetail: string }
  > = {
    arme: {
      titre: 'Armes et focalisateurs',
      exNom: 'Épée de famille, bâton gravé…',
      libDetail: 'Propriétés',
      exDetail: 'Polyvalente, Lançable…'
    },
    armure: {
      titre: 'Armures et boucliers',
      exNom: 'Brigandine rapiécée…',
      libDetail: 'Propriétés',
      exDetail: 'Bruyante, bouclier…'
    },
    objet: {
      titre: 'Autres objets',
      exNom: 'Corde, lanterne, lettre scellée…',
      libDetail: 'Effet',
      exDetail: 'Soigne 1d4 PV, 15 m…'
    }
  }

  // L’index d’origine sert aux boutons : la liste de la fiche reste un seul tableau
  const groupes = computed(() =>
    TYPES_OBJET.map((type) => ({
      type,
      objets: props.aventurier.equipement
        .map((o, i) => ({ o, i }))
        .filter(({ o }) => o.type === type),
      catalogue: CATALOGUE.filter((c) => c.type === type)
    }))
  )

  const protection = computed(() => protectionFiche(props.aventurier))

  // La liste reste sur « Ajouter depuis le wiki… » : chaque choix ajoute l'objet
  function prendre(type: TypeObjet, nom: unknown) {
    const c = CATALOGUE.find((x) => x.type === type && x.nom === nom)
    if (!c) return
    const deja = props.aventurier.equipement.find((o) => o.type === type && o.nom === c.nom)
    if (deja) deja.qte++
    else props.aventurier.equipement.push(versObjet(c))
  }

  const ouvert = ref<TypeObjet | null>(null)
  const vierge = () => ({ nom: '', detail: '', degats: '', attribut: '', pr: 0, malusDex: 0 })
  const brouillon = ref(vierge())
  async function inventer(type: TypeObjet) {
    ouvert.value = ouvert.value === type ? null : type
    brouillon.value = vierge()
    await nextTick()
    document.getElementById(`nom-${type}`)?.focus()
  }
  function creer(type: TypeObjet) {
    const b = brouillon.value
    const nom = b.nom.trim()
    if (!nom) return
    props.aventurier.equipement.push(
      versObjet({
        nom,
        type,
        detail: b.detail.trim(),
        degats: type === 'arme' ? b.degats.trim() : '',
        attribut: type === 'arme' ? b.attribut : '',
        pr: type === 'armure' ? Math.max(0, Math.round(b.pr || 0)) : 0,
        // un malus saisi en positif reste un malus
        malusDex: type === 'armure' ? -Math.abs(Math.round(b.malusDex || 0)) : 0
      })
    )
    ouvert.value = null
  }

  const retirerObjet = (i: number) => props.aventurier.equipement.splice(i, 1)
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-equip"
  >
    <h2
      id="t-equip"
      class="orn-title"
    >
      Équipement
    </h2>
    <label class="ec">
      <span>Éclats de Cristal</span>
      <input
        v-model.number="aventurier.ec"
        type="number"
        min="0"
      />
    </label>

    <section
      v-for="g in groupes"
      :key="g.type"
      class="groupe"
      :aria-labelledby="`t-${g.type}`"
    >
      <h3 :id="`t-${g.type}`">
        {{ SECTIONS[g.type].titre }}
        <span class="nb">{{ g.objets.length }}</span>
        <span
          v-if="g.type === 'armure'"
          class="porte"
          :class="{ depasse: protection.portee > protection.max }"
        >
          PR {{ protection.efficace }} / {{ protection.max }} max<template
            v-if="protection.malusDex"
          >
            · Malus DEX {{ protection.malusDex }}</template
          >
        </span>
      </h3>
      <p
        v-if="g.type === 'armure' && protection.portee > protection.max"
        class="alerte"
      >
        Vos protections cumulent PR {{ protection.portee }}, mais le rang
        {{ rangPersonnage(aventurier).rang }} plafonne la PR à {{ protection.max }} : le surplus est
        sans effet.
      </p>
      <ul
        v-if="g.objets.length"
        class="liste"
      >
        <li
          v-for="{ o, i } in g.objets"
          :key="i"
          :class="{ equipe: o.equipe }"
        >
          <Infobulle
            :texte="
              o.equipe
                ? 'Équipé : cliquer pour le ranger dans le sac'
                : 'Dans le sac : cliquer pour l’équiper'
            "
            ><button
              type="button"
              class="equiper"
              :class="{ on: o.equipe }"
              @click="o.equipe = !o.equipe"
            >
              <span class="sr-only">{{ o.nom }} : </span>{{ o.equipe ? 'Équipé' : 'Sac' }}
            </button></Infobulle
          >
          <div class="nom-objet">
            <strong>{{ o.nom }}</strong>
            <span
              v-if="o.type === 'arme' && (o.degats || o.attribut)"
              class="caracs"
            >
              <span
                v-if="o.degats"
                class="carac"
                ><span class="sr-only">Dégâts </span>{{ o.degats }}</span
              >
              <span
                v-if="o.attribut"
                class="carac"
                ><span class="sr-only">Touche en </span>{{ o.attribut }}</span
              >
            </span>
            <span
              v-else-if="o.type === 'armure'"
              class="caracs"
            >
              <span class="carac">PR {{ o.pr }}</span>
              <span
                v-if="o.malusDex"
                class="carac malus"
                >DEX {{ o.malusDex }}</span
              >
            </span>
            <small v-if="o.detail">{{ o.detail }}</small>
          </div>
          <div class="qte">
            <NumberField
              :model-value="o.qte"
              :min="1"
              :format-options="{ useGrouping: false }"
              @update:model-value="(v) => v !== undefined && (o.qte = v)"
            >
              <NumberFieldContent class="tw:gap-1">
                <NumberFieldDecrement :aria-label="`Un ${o.nom} de moins`" />
                <NumberFieldInput
                  class="tw:w-[3ch]"
                  :aria-label="`Quantité de ${o.nom}`"
                />
                <NumberFieldIncrement :aria-label="`Un ${o.nom} de plus`" />
              </NumberFieldContent>
            </NumberField>
            <button
              type="button"
              class="retirer"
              :aria-label="`Retirer ${o.nom}`"
              @click="retirerObjet(i)"
            >
              ×
            </button>
          </div>
        </li>
      </ul>
      <p
        v-else
        class="vide"
      >
        Rien pour l’instant.
      </p>

      <div class="ajout">
        <ListeDeroulante
          :aria-label="`Ajouter depuis le wiki : ${SECTIONS[g.type].titre}`"
          model-value=""
          @update:model-value="(v: unknown) => prendre(g.type, v)"
        >
          <option value="">Ajouter depuis le wiki…</option>
          <option
            v-for="c in g.catalogue"
            :key="c.nom"
            :value="c.nom"
          >
            {{ c.nom }}{{ resumeObjet(c) ? ` — ${resumeObjet(c)}` : ''
            }}{{ c.prix ? ` (${c.prix})` : '' }}
          </option>
        </ListeDeroulante>
        <button
          type="button"
          class="inventer"
          :aria-expanded="ouvert === g.type"
          @click="inventer(g.type)"
        >
          + Inventer
        </button>
      </div>
      <form
        v-if="ouvert === g.type"
        class="ajout-objet"
        @submit.prevent="creer(g.type)"
      >
        <label class="champ nom-champ">
          Nom
          <input
            :id="`nom-${g.type}`"
            v-model="brouillon.nom"
            type="text"
            maxlength="120"
            :placeholder="SECTIONS[g.type].exNom"
          />
        </label>
        <template v-if="g.type === 'arme'">
          <label class="champ court">
            Dégâts
            <input
              v-model="brouillon.degats"
              type="text"
              maxlength="20"
              placeholder="1d8"
            />
          </label>
          <label class="champ court">
            Attribut
            <ListeDeroulante v-model="brouillon.attribut">
              <option value="">—</option>
              <option
                v-for="a in ATTRIBUTS_ARME"
                :key="a"
                :value="a"
              >
                {{ a }}
              </option>
            </ListeDeroulante>
          </label>
        </template>
        <template v-else-if="g.type === 'armure'">
          <label class="champ court">
            PR
            <input
              v-model.number="brouillon.pr"
              type="number"
              min="0"
              max="20"
            />
          </label>
          <label class="champ court">
            Malus DEX
            <input
              v-model.number="brouillon.malusDex"
              type="number"
              min="-10"
              max="0"
            />
          </label>
        </template>
        <label class="champ detail-champ">
          {{ SECTIONS[g.type].libDetail }}
          <input
            v-model="brouillon.detail"
            type="text"
            maxlength="200"
            :placeholder="SECTIONS[g.type].exDetail"
          />
        </label>
        <button
          type="submit"
          :disabled="!brouillon.nom.trim()"
        >
          Ajouter
        </button>
      </form>
    </section>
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
    gap: var(--spacing-2);
    padding-top: var(--spacing-4);
    border-top: 1px solid var(--divider-color);
  }
  .groupe h3 {
    display: flex;
    align-items: baseline;
    gap: var(--spacing-2);
    margin: 0;
    color: var(--text-primary);
    font-size: var(--font-size-lg);
  }
  .nb {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
  }
  .vide {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .liste {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .porte {
    margin-left: auto;
    color: var(--text-link);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    font-variant-numeric: tabular-nums;
  }
  .porte.depasse {
    color: var(--text-accent);
  }
  .alerte {
    /* les paragraphes du site sont limités à 70ch : l’alerte, elle, suit la carte */
    max-width: none;
    margin: 0;
    padding: var(--spacing-2) var(--spacing-3);
    border: 1px solid var(--color-primary-active);
    border-radius: var(--radius-sm);
    background: var(--color-danger-container);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }
  .equiper {
    flex: none;
    min-width: 5.5rem;
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: transparent;
    border: 1px dashed var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font: inherit;
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    cursor: pointer;
  }
  .equiper:hover {
    border-color: var(--color-secondary-active);
    color: var(--text-secondary);
  }
  .equiper.on {
    background: var(--color-secondary-container);
    border: 1px solid var(--color-secondary);
    color: var(--text-link);
  }
  .nom-objet {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: baseline;
    align-self: center;
    gap: var(--spacing-1) var(--spacing-2);
    min-width: 0;
  }
  .caracs {
    display: inline-flex;
    gap: var(--spacing-1);
  }
  .carac {
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-xs);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .carac.malus {
    border-color: var(--color-primary-active);
    color: var(--text-accent);
  }
  .nom-objet small {
    flex-basis: 100%;
  }
  .liste li:not(.equipe) strong {
    color: var(--text-secondary);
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
  .liste li:last-child {
    border-bottom: 0;
  }
  .liste strong {
    color: var(--text-primary);
  }
  .liste small {
    color: var(--text-muted);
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
  .qte button {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .qte button:hover:not(:disabled) {
    background: var(--state-hover-overlay);
  }
  .qte button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .qte {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--spacing-1);
  }
  .ajout,
  .ajout-objet {
    display: flex;
    gap: var(--spacing-1);
  }
  .ajout :deep(.liste-deroulante) {
    flex: 1 1 0;
    min-width: 0;
  }
  :is(.ajout, .ajout-objet, .ec) input,
  :is(.ajout, .ajout-objet, .ec) :deep(.liste-deroulante) {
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
  :is(.ajout, .ajout-objet) button {
    flex: none;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font: inherit;
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  :is(.ajout, .ajout-objet) button:hover:not(:disabled) {
    border-color: var(--color-secondary-active);
  }
  .ajout-objet button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .inventer[aria-expanded='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
  }
  .ec {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-3);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .ec input {
    width: 8rem;
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
  }
  /* Formulaire d’invention : un champ par caractéristique du type d’objet */
  .ajout-objet {
    flex-wrap: wrap;
    align-items: end;
    gap: var(--spacing-2);
    padding: var(--spacing-3);
    background: var(--bg-surface-container-low);
    border-radius: var(--radius-sm);
  }
  .champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .champ input,
  .champ :deep(.liste-deroulante) {
    width: 100%;
  }
  .nom-champ {
    flex: 2 1 12rem;
  }
  .court {
    flex: 0 1 6.5rem;
  }
  .detail-champ {
    flex: 3 1 14rem;
  }
</style>
