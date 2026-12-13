<script setup lang="ts">
  import { Switch } from '@/shared/ui/switch'
  // Une seule liste de rencontre : créatures du bestiaire (générées ou ajoutées) et lignes sur mesure.
  // Elle vit dans la séance : elle survit au rechargement et suit « Nouvelle séance ».
  import { BoutonGrand, ListeDeroulante } from '@/shared/ui'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import BUILDER from '@/data/rules/monsterBuilder.json'
  import SITREPS from '@/data/rules/sitreps.json'
  import RENCONTRES from '@/data/rules/rencontres.json'
  import { MONSTRES, trie, chargerSections, buildMonster } from '@/entities/monstre'
  import { useSeance } from '@/entities/seance'
  import { arrondi, monstreDe, useRencontreSeance } from '../../model/rencontre'
  import { Button } from '@/shared/ui/button'
  import {
    prixRevente,
    composer,
    coutSurMesure,
    cout,
    decoder,
    encoder,
    ROLES,
    EFFECTIF_MAX,
    type LigneSurMesure
  } from '@/entities/rencontre'
  import { Infobulle } from '@/shared/ui/tooltip'

  const B = BUILDER.budget
  const HABITATS = trie(MONSTRES.flatMap((m) => m.habitats))
  const GROUPES = trie(MONSTRES.map((m) => m.groupe))
  const ACCROCHES = RENCONTRES.accroches as Record<string, string[]>
  const MAX = 99

  /* ---------- Réglages : ceux du groupe et la situation viennent de la séance ---------- */
  const { nbPj, rangId, difficulteId, sitrepId, pressionId, potionsId, compositionId } =
    useSeance().reglages
  const {
    rencontre,
    sitrep,
    budget,
    creatures,
    surMesure,
    lignes,
    depenseSurMesure,
    poidsSurMesure,
    total,
    effectif,
    avis,
    vide
  } = useRencontreSeance()
  const habitat = ref('')
  const groupe = ref('')
  const melange = ref(false)

  const candidats = computed(() =>
    MONSTRES.filter(
      (m) =>
        (!habitat.value || m.habitats.includes(habitat.value)) &&
        (!groupe.value || m.groupe === groupe.value)
    )
  )
  const reste = computed(() => Math.max(0, arrondi(budget.value - depenseSurMesure.value)))
  const ecart = computed(() =>
    budget.value > 0 ? Math.round(((total.value - budget.value) / budget.value) * 100) : 0
  )

  /* ---------- Génération ---------- */
  const accroche = ref('')
  const tentee = ref(false)
  const pioche = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]

  function tirerAccroche() {
    const h = habitat.value || pioche(lignes.value[0]?.monstre.habitats ?? HABITATS)
    accroche.value = pioche(ACCROCHES[h] ?? [])
  }

  // Garde les créatures verrouillées et les lignes sur mesure ; ne dépense que le budget restant
  function composerRencontre() {
    tentee.value = true
    retiree.value = null
    const res = composer({
      candidats: candidats.value,
      budget: budget.value - depenseSurMesure.value,
      verrous: lignes.value.filter((l) => l.verrou),
      melange: melange.value,
      effectifMax: Math.max(0, EFFECTIF_MAX - poidsSurMesure.value)
    })
    rencontre.value.creatures = res.map((l) => ({ id: l.monstre.id, qte: l.qte, verrou: l.verrou }))
    tirerAccroche()
  }

  /* ---------- Édition de la liste ---------- */
  type Creature = (typeof creatures.value)[number]
  // Dernière ligne retirée, pour pouvoir l'annuler (oubliée dès qu'on ajoute ou relance)
  const retiree = ref<{ sorte: 'creature' | 'surMesure'; i: number; ligne: any } | null>(null)

  // Une espèce a au plus une ligne verrouillée et une libre : on fusionne si besoin
  function verrouiller(c: Creature) {
    const jumelle = creatures.value.find((x) => x !== c && x.id === c.id && x.verrou === !c.verrou)
    if (!jumelle) return (c.verrou = !c.verrou)
    jumelle.qte = Math.min(MAX, jumelle.qte + c.qte)
    creatures.value.splice(creatures.value.indexOf(c), 1)
  }
  const changerQte = (l: { qte: number }, delta: number) => {
    l.qte = Math.max(1, Math.min(MAX, l.qte + delta))
  }
  function retirer(sorte: 'creature' | 'surMesure', i: number) {
    const liste = sorte === 'creature' ? creatures.value : surMesure.value
    retiree.value = { sorte, i, ligne: liste[i] }
    liste.splice(i, 1)
  }
  function annulerRetrait() {
    if (!retiree.value) return
    const { sorte, i, ligne } = retiree.value
    ;(sorte === 'creature' ? creatures.value : surMesure.value).splice(i, 0, ligne)
    retiree.value = null
  }
  // La liste reste sur « Choisir… » (model-value fixe) : chaque choix ajoute une créature
  function ajouterCreature(valeur: unknown) {
    const id = Number(valeur)
    if (!monstreDe(id)) return
    retiree.value = null
    const libre = creatures.value.find((c) => c.id === id && !c.verrou)
    if (libre) changerQte(libre, 1)
    else creatures.value.push({ id, qte: 1, verrou: false })
  }
  function ajouterSurMesure() {
    retiree.value = null
    surMesure.value.push({ nom: '', menace: 1, role: 'tireur', template: 'pietaille', qte: 1 })
  }
  const statsSurMesure = (l: LigneSurMesure) => {
    const m = buildMonster(l)
    return `${m.pv} PV · +${m.bonus} · ${m.degats}`
  }

  /* ---------- Tactique : une ligne par rôle présent ---------- */
  const tactiques = computed(() => {
    const noms = [
      ...lignes.value.map((l) => l.monstre.role),
      ...surMesure.value.map((l) => (BUILDER.roles as Record<string, { nom: string }>)[l.role].nom)
    ]
    return trie(noms).map((nom) => ({ nom, texte: ROLES[nom]?.description ?? '' }))
  })

  /* ---------- Butin : chargé à la demande depuis les fiches ---------- */
  type Objet = { title: string; rarity: string; rate?: string; kind?: string }
  const butins = ref<Record<number, Objet[]>>({})
  watch(
    () => creatures.value.map((c) => c.id).join(),
    async () => {
      for (const { id } of creatures.value) {
        if (butins.value[id]) continue
        const sections = await chargerSections(id)
        butins.value[id] = sections.filter((s) => s.type === 'loot').flatMap((s) => s.content)
      }
    },
    { immediate: true }
  )
  const butin = computed(() =>
    lignes.value.flatMap((l) =>
      (butins.value[l.monstre.id] ?? []).map((o) => ({
        ...o,
        de: l.monstre.title,
        prix: prixRevente(o.rarity)
      }))
    )
  )

  /* ---------- Lien partageable et arrivée depuis une fiche ---------- */
  // Le lien (`r=`) porte les créatures du bestiaire ; les lignes sur mesure restent dans la séance
  const route = useRoute()
  const router = useRouter()
  const q = (k: string) => {
    const v = route.query[k]
    return String((Array.isArray(v) ? v[0] : v) ?? '')
  }
  onMounted(() => {
    if (q('pj')) nbPj.value = Math.min(8, Math.max(1, Number(q('pj')) || 4))
    if (B.rangs.some((r) => r.id === q('rang'))) rangId.value = q('rang')
    if (B.difficultes.some((d) => d.id === q('diff'))) difficulteId.value = q('diff')
    if (HABITATS.includes(q('hab'))) habitat.value = q('hab')
    if (GROUPES.includes(q('grp'))) groupe.value = q('grp')
    if (SITREPS.sitreps.some((s) => s.id === q('sit'))) sitrepId.value = q('sit')
    melange.value = q('mix') === '1'
    // Un lien identique à la séance ne l'écrase pas (il ne sait pas ce qui est verrouillé)
    if (q('r') && q('r') !== encoder(lignes.value)) {
      rencontre.value.creatures = decoder(q('r'), MONSTRES).map((l) => ({
        id: l.monstre.id,
        qte: l.qte,
        verrou: false
      }))
    }
    if (q('r') || creatures.value.length) tentee.value = true
    // « Composer une rencontre autour de cette créature » depuis sa fiche
    const avec = MONSTRES.find((m) => m.id === Number(q('avec')))
    if (avec) {
      habitat.value = avec.habitats[0] ?? ''
      groupe.value = ''
      rencontre.value.creatures = [{ id: avec.id, qte: 1, verrou: true }]
      composerRencontre()
    }
  })
  watch(
    [nbPj, rangId, difficulteId, habitat, groupe, sitrepId, melange, creatures],
    () => {
      const query: Record<string, string> = {
        outil: 'rencontre',
        pj: String(nbPj.value),
        rang: rangId.value,
        diff: difficulteId.value
      }
      if (habitat.value) query.hab = habitat.value
      if (groupe.value) query.grp = groupe.value
      if (sitrepId.value) query.sit = sitrepId.value
      if (melange.value) query.mix = '1'
      if (lignes.value.length) query.r = encoder(lignes.value)
      // Rencontre est l'outil ouvert par défaut : sans ?outil=, l'adresse est aussi la sienne
      if ((route.query.outil ?? 'rencontre') === 'rencontre') router.replace({ query })
    },
    { deep: true }
  )
</script>

<template>
  <section class="tab-pane rencontres">
    <div class="grid-2 calc mb-6">
      <!-- Réglages -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <h3>Générer la rencontre</h3>
          <p class="situation">
            <span v-if="sitrep">
              Situation : <strong>{{ sitrep.nom }}</strong> (×{{ sitrep.modif_budget }} sur le
              budget)
            </span>
            <span v-else>Aucune situation</span>
            <RouterLink :to="{ query: { outil: 'situation' } }">
              {{ sitrep ? 'Changer' : 'Choisir une situation' }}
            </RouterLink>
          </p>
          <p class="text-sm">
            Le budget vient des réglages de la séance et de la situation. Le générateur pioche dans
            le bestiaire de quoi le dépenser, en formant une bande crédible plutôt qu’un zoo.
          </p>

          <div class="champs">
            <label>
              <span>Habitat</span>
              <ListeDeroulante v-model="habitat">
                <option value="">Tous</option>
                <option
                  v-for="h in HABITATS"
                  :key="h"
                  :value="h"
                >
                  {{ h }}
                </option>
              </ListeDeroulante>
            </label>
            <label>
              <span>Groupe de créatures</span>
              <ListeDeroulante v-model="groupe">
                <option value="">Tous</option>
                <option
                  v-for="g in GROUPES"
                  :key="g"
                  :value="g"
                >
                  {{ g }}
                </option>
              </ListeDeroulante>
            </label>
          </div>

          <label class="case">
            <Switch v-model="melange" />
            <span>Mélange libre (ignorer les groupes de créatures)</span>
          </label>

          <details class="avances">
            <summary>
              <span class="ouvrir">Afficher les réglages avancés</span
              ><span class="fermer">Masquer les réglages avancés</span>
            </summary>
            <div class="champs">
              <label>
                <span>Usage de la Pression</span>
                <ListeDeroulante v-model="pressionId">
                  <option
                    v-for="u in B.pression_usage"
                    :key="u.id"
                    :value="u.id"
                  >
                    {{ u.label }} (×{{ u.mult }})
                  </option>
                </ListeDeroulante>
              </label>
              <label>
                <span>Potions de soin</span>
                <ListeDeroulante v-model="potionsId">
                  <option
                    v-for="u in B.potions_usage"
                    :key="u.id"
                    :value="u.id"
                  >
                    {{ u.label }} (×{{ u.mult }})
                  </option>
                </ListeDeroulante>
              </label>
              <label>
                <span>Composition du groupe</span>
                <ListeDeroulante v-model="compositionId">
                  <option
                    v-for="g in B.composition_groupe"
                    :key="g.id"
                    :value="g.id"
                  >
                    {{ g.label }} (×{{ g.mult }})
                  </option>
                </ListeDeroulante>
              </label>
            </div>
          </details>

          <BoutonGrand
            @click="composerRencontre"
            large
            ornement="aucun"
          >
            {{ creatures.length ? 'Relancer' : 'Générer la rencontre' }}
          </BoutonGrand>
          <p
            v-if="surMesure.length || creatures.some((c) => c.verrou)"
            class="text-xs"
          >
            Les créatures verrouillées et les lignes sur mesure restent à chaque relance.
            <template v-if="surMesure.length">
              Le générateur ne dépense que le reste du budget : {{ reste }}.
            </template>
          </p>
        </div>
      </div>

      <!-- Bilan : le seul décompte de la rencontre -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <h3>Budget</h3>
          <div class="sub-box flex-between">
            <span>Coût total / budget</span>
            <strong class="text-primary">{{ arrondi(total) }} / {{ budget }}</strong>
          </div>
          <p
            class="verdict"
            :class="avis.niveau"
            aria-live="polite"
          >
            <span
              class="losange"
              aria-hidden="true"
            ></span
            >{{ avis.texte
            }}<template v-if="total > 0"> ({{ ecart > 0 ? '+' : '' }}{{ ecart }} %)</template>
          </p>
          <div class="sub-box flex-between">
            <span>Créatures (Menu Fretin : ½)</span>
            <strong>{{ effectif }} / {{ EFFECTIF_MAX }}</strong>
          </div>
          <p class="text-sm">
            Budget = {{ nbPj }} PJ × budget par PJ selon le rang et la difficulté<template
              v-if="sitrep"
            >
              × {{ sitrep.modif_budget }} (situation)</template
            >. Coût d’une créature = Menace × rôle × modèle.
          </p>
          <p class="text-sm text-outline">
            La difficulté monte très vite au-dessus du budget : au rang B, 3 monstres de Menace 3
            donnent environ 99 % de victoire, 4 monstres environ 65 %, 5 monstres moins de 10 %.
          </p>

          <blockquote
            v-if="accroche"
            class="accroche"
          >
            {{ accroche }}
          </blockquote>
        </div>
      </div>
    </div>

    <!-- La liste -->
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <h3>La rencontre</h3>

        <div class="ajouts">
          <label class="ajout">
            <span>Ajouter une créature du bestiaire</span>
            <ListeDeroulante
              model-value=""
              @update:model-value="ajouterCreature"
            >
              <option value="">Choisir…</option>
              <option
                v-for="m in candidats"
                :key="m.id"
                :value="m.id"
              >
                {{ m.title }} (Menace {{ m.menace }})
              </option>
            </ListeDeroulante>
          </label>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            @click="ajouterSurMesure"
          >
            Ajouter une ligne sur mesure
          </Button>
        </div>

        <p
          v-if="vide"
          class="vide"
        >
          <template v-if="tentee && depenseSurMesure >= budget">
            Les lignes sur mesure dépensent déjà tout le budget.
          </template>
          <template v-else-if="tentee">
            Rien dans {{ habitat ? `« ${habitat} »` : 'le bestiaire'
            }}{{ groupe ? ` (${groupe})` : '' }} ne tient dans ce budget. Élargissez l’habitat ou le
            groupe, ou montez la difficulté : ces créatures-là sont trop grosses pour ce groupe.
            Pour l’instant.
          </template>
          <template v-else>
            Rien pour l’instant : générez une rencontre, ou ajoutez des créatures et des lignes sur
            mesure.
          </template>
        </p>

        <ul
          v-if="!vide"
          class="lignes"
        >
          <li
            v-for="(c, i) in creatures"
            :key="`${c.id}-${c.verrou}`"
            class="ligne"
          >
            <div class="ident">
              <RouterLink :to="`/wiki-monstre/${c.id}`">{{ monstreDe(c.id)?.title }}</RouterLink>
              <small>
                {{ monstreDe(c.id)?.famille }} · Menace {{ monstreDe(c.id)?.menace }} ·
                {{ monstreDe(c.id)?.role }} · {{ monstreDe(c.id)?.template }} ·
                {{ monstreDe(c.id)?.pv }} PV · +{{ monstreDe(c.id)?.attaque?.bonus }} ·
                {{ monstreDe(c.id)?.attaque?.degats }}
              </small>
            </div>
            <div class="qte">
              <button
                type="button"
                :aria-label="`Retirer un ${monstreDe(c.id)?.title}`"
                :disabled="c.qte <= 1"
                @click="changerQte(c, -1)"
              >
                −
              </button>
              <strong>{{ c.qte }}</strong>
              <button
                type="button"
                :aria-label="`Ajouter un ${monstreDe(c.id)?.title}`"
                :disabled="c.qte >= MAX"
                @click="changerQte(c, 1)"
              >
                +
              </button>
            </div>
            <span class="cout">{{ arrondi(cout(monstreDe(c.id)!) * c.qte) }}</span>
            <div class="outils">
              <Infobulle :texte="c.verrou ? 'Déverrouiller' : 'Garder à la relance'"
                ><button
                  type="button"
                  :aria-pressed="c.verrou"
                  :aria-label="`${c.verrou ? 'Déverrouiller' : 'Verrouiller'} ${
                    monstreDe(c.id)?.title
                  }`"
                  @click="verrouiller(c)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                  >
                    <rect
                      x="5"
                      y="11"
                      width="14"
                      height="10"
                      rx="1"
                    />
                    <path :d="c.verrou ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'" />
                  </svg></button
              ></Infobulle>
              <Infobulle texte="Retirer de la rencontre"
                ><button
                  type="button"
                  :aria-label="`Retirer ${monstreDe(c.id)?.title} de la rencontre`"
                  @click="retirer('creature', i)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg></button
              ></Infobulle>
            </div>
          </li>

          <li
            v-for="(l, i) in surMesure"
            :key="`sur-mesure-${i}`"
            class="ligne"
          >
            <div class="ident">
              <input
                v-model="l.nom"
                type="text"
                maxlength="60"
                placeholder="Nom (facultatif)"
                :aria-label="`Nom de la ligne sur mesure ${i + 1}`"
              />
              <small>Sur mesure · {{ statsSurMesure(l) }}</small>
            </div>
            <div class="qte">
              <button
                type="button"
                aria-label="Retirer un exemplaire"
                :disabled="l.qte <= 1"
                @click="changerQte(l, -1)"
              >
                −
              </button>
              <strong>{{ l.qte }}</strong>
              <button
                type="button"
                aria-label="Ajouter un exemplaire"
                :disabled="l.qte >= MAX"
                @click="changerQte(l, 1)"
              >
                +
              </button>
            </div>
            <span class="cout">{{ arrondi(coutSurMesure(l)) }}</span>
            <div class="outils">
              <Infobulle texte="Retirer de la rencontre"
                ><button
                  type="button"
                  :aria-label="`Retirer la ligne sur mesure ${l.nom || i + 1} de la rencontre`"
                  @click="retirer('surMesure', i)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg></button
              ></Infobulle>
            </div>
            <div class="profil-menus">
              <ListeDeroulante
                v-model.number="l.menace"
                aria-label="Menace"
              >
                <option
                  v-for="n in 5"
                  :key="n"
                  :value="n"
                >
                  Menace {{ n }}
                </option>
              </ListeDeroulante>
              <ListeDeroulante
                v-model="l.role"
                aria-label="Rôle"
              >
                <option
                  v-for="(r, id) in BUILDER.roles"
                  :key="id"
                  :value="id"
                >
                  {{ r.nom }}
                </option>
              </ListeDeroulante>
              <ListeDeroulante
                v-model="l.template"
                aria-label="Modèle"
              >
                <option
                  v-for="(t, id) in BUILDER.templates"
                  :key="id"
                  :value="id"
                >
                  {{ t.nom }}
                </option>
              </ListeDeroulante>
            </div>
          </li>
        </ul>

        <p
          class="retrait"
          aria-live="polite"
        >
          <template v-if="retiree">
            Ligne retirée.
            <Button
              type="button"
              variant="secondary"
              size="sm"
              @click="annulerRetrait"
            >
              Annuler
            </Button>
          </template>
        </p>

        <template v-if="tactiques.length">
          <h3>Tactique</h3>
          <ul class="stack-y text-sm">
            <li
              v-for="t in tactiques"
              :key="t.nom"
              class="sub-box"
            >
              <strong>{{ t.nom }} :</strong> {{ t.texte }}
            </li>
          </ul>
        </template>
      </div>
    </div>

    <!-- Butin -->
    <div
      v-if="butin.length"
      class="card card-container card-low mb-6"
    >
      <div class="stack-y">
        <h3>Butin possible</h3>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Sur</th>
                <th>Objet</th>
                <th>Rareté</th>
                <th>Fréquence</th>
                <th>Revente</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(o, i) in butin"
                :key="i"
              >
                <td>{{ o.de }}</td>
                <td class="nom">{{ o.title }}</td>
                <td>{{ o.rarity }}</td>
                <td>{{ o.rate }}</td>
                <td class="prix">{{ o.prix ?? '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="text-sm">
          Prix de revente selon la rareté (barème des Récompenses), par objet trouvé.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
  .champs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-3);
  }
  .champs label,
  .case,
  .ajout {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    min-width: 0;
    margin: 0;
  }
  .champs label > span,
  .ajout > span {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .case {
    flex-direction: row;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    cursor: pointer;
  }

  /* Situation de la séance : rappel, avec le chemin pour la changer */
  .situation {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-1) var(--spacing-3);
    margin: 0;
    color: var(--text-secondary);
  }
  .situation a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }

  /* Réglages avancés : repliable qui montre qu'il s'ouvre */
  .avances summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-3);
    border: 1px dashed var(--border-default); /* dépliable = bloc en pointillé (DESIGN.md) */
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font-size: var(--font-size-sm);
    cursor: pointer;
    list-style: none;
  }
  .avances summary::-webkit-details-marker {
    display: none;
  }
  .avances summary::after {
    content: '';
    width: 7px;
    height: 7px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .avances[open] summary::after {
    transform: translateY(2px) rotate(-135deg);
  }
  /* Le verbe suit l'état : « Afficher… » fermé, « Masquer… » ouvert */
  .avances .fermer,
  .avances[open] .ouvrir {
    display: none;
  }
  .avances[open] .fermer {
    display: inline;
  }
  .avances[open] .champs {
    margin-top: var(--spacing-2);
  }

  .btn-grand {
    margin-top: var(--spacing-2);
  }

  /* Verdict : losange coloré selon l'écart au budget */
  .verdict {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0;
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .verdict .losange {
    flex: none;
  }
  .verdict.ok .losange {
    background: var(--color-success);
  }
  .verdict.facile .losange {
    background: var(--color-info);
  }
  .verdict.dur .losange {
    background: var(--color-warning);
  }
  .verdict.danger .losange {
    background: var(--color-danger);
  }

  .accroche {
    margin: var(--spacing-2) 0 0;
    padding: var(--spacing-3) var(--spacing-4);
    border-left: 0;
    background: var(--bg-surface-container);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-style: italic;
  }
  .accroche::before {
    content: '« ';
    color: var(--text-accent);
  }
  .accroche::after {
    content: ' »';
    color: var(--text-accent);
  }

  .vide {
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }

  /* Ajouts : une créature du bestiaire, ou une ligne chiffrée à la main */
  .ajouts {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--spacing-3);
  }
  .ajout {
    flex: 1 1 16rem;
  }

  /* La liste : une rangée par ligne, qui passe à la ligne sur téléphone */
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
    flex: 1 1 14rem;
    min-width: 0;
  }
  .ident a {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    min-height: 44px;
    font-weight: var(--font-weight-semibold);
  }
  .ident small {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .cout {
    min-width: 3.5ch;
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }
  .profil-menus {
    display: grid;
    flex: 1 0 100%;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--spacing-2);
  }
  .ligne input,
  .ligne :deep(.liste-deroulante),
  .ajout :deep(.liste-deroulante) {
    width: 100%;
    min-height: 44px;
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font-size: var(--font-size-base);
  }

  /* Zone d'annulation : vide (hauteur nulle) tant qu'aucune ligne n'a été retirée */
  .retrait {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin: 0;
    color: var(--text-secondary);
  }

  td.nom {
    text-align: left;
  }
  td.prix {
    white-space: nowrap;
  }
  .qte,
  .outils {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
  }
  .qte strong {
    min-width: 2ch;
    text-align: center;
  }
  .qte button,
  .outils button {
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
  .qte button:hover:not(:disabled),
  .outils button:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .qte button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .outils button[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--text-link);
  }
  .outils svg {
    width: 18px;
    height: 18px;
  }

  @media (max-width: 640px) {
    .champs,
    .profil-menus {
      grid-template-columns: 1fr;
    }
  }
</style>
