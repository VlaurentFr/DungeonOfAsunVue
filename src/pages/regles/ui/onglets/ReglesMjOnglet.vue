<script setup>
  // Règles du MJ : ce qui se lit (barèmes, budget, XP). Les calculateurs sont dans les Outils du MJ.
  import { ref, computed } from 'vue'
  import BUILDER from '@/data/rules/monsterBuilder.json'
  import R from '@/data/rules/rewards.json'

  const xpTotale = ref(40000)

  // Rang d'après l'XP totale
  const rangDeXp = computed(() => {
    let courant = R.xp.seuils[0]
    for (const s of R.xp.seuils) if (Number(xpTotale.value) >= s.xp) courant = s
    const idx = R.xp.seuils.indexOf(courant)
    return { courant, suivant: R.xp.seuils[idx + 1] || null }
  })

  function fmt(n) {
    return Number(n).toLocaleString('fr-FR')
  }
  function sessionsPourRang(i) {
    if (i === 0) return null
    return ((R.xp.seuils[i].xp - R.xp.seuils[i - 1].xp) / R.xp.xp_moyenne_session).toFixed(1)
  }
</script>

<template>
  <section class="tab-pane">
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <h3>Préparer et récompenser</h3>
        <p class="text-sm">
          Les barèmes du MJ : créer un monstre, chiffrer une rencontre, récompenser une séance. Les
          calculateurs qui s'en servent sont rangés dans les Outils du MJ.
        </p>
        <RouterLink
          :to="{ path: '/outils-mj', query: { outil: 'rencontre' } }"
          class="vers-outil"
          >Ouvrir les Outils du MJ</RouterLink
        >
      </div>
    </div>

    <!-- Créer un monstre -->
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <h3>Créer un monstre : Menace × Rôle × Modèle</h3>
        <p class="text-sm">
          On choisit une Menace, un Rôle et un Modèle : les statistiques se calculent seules. Cette
          méthode sert aux créatures originales. Les monstres convertis de D&amp;D gardent leurs
          propres règles de conversion.
        </p>
        <div class="grid-2">
          <div class="card card-container card-low">
            <div class="stack-y">
              <span class="label text-secondary">Base par Menace</span>
              <div class="table-responsive">
                <table class="data-table text-xs">
                  <thead>
                    <tr>
                      <th>Menace</th>
                      <th>PV</th>
                      <th>Bonus</th>
                      <th>Dégâts moy.</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(b, n) in BUILDER.menace"
                      :key="n"
                    >
                      <td class="font-bold text-primary">{{ n }}</td>
                      <td>{{ b.pv }}</td>
                      <td>+{{ b.bonus }}</td>
                      <td>{{ b.degats }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="card card-container card-low">
            <div class="stack-y">
              <span class="label text-secondary">Rappels du bestiaire</span>
              <ul class="stack-y text-sm">
                <li class="sub-box">
                  <strong>Pas de PR :</strong> les créatures n'ont ni maîtrise ni PR, leur solidité
                  est dans leurs PV.
                </li>
                <li class="sub-box">
                  <strong>Touche du MJ :</strong> d20 ≤ bonus d'attaque + 10 (20 ou plus =
                  automatique). Le bonus généré est plafonné à +{{
                    BUILDER.plafonds.bonus_attaque_max
                  }}.
                </li>
                <li class="sub-box">
                  <strong>Malus du joueur pour toucher :</strong> DEX du monstre 1-5 aucun, 6-8 :
                  −2, 9-10 : −4.
                </li>
                <li class="sub-box">
                  <strong>Coût de rencontre :</strong> coût de la Menace (1, 2, 5, 10, 25 pour les
                  Menaces 1 à 5) × facteur du rôle (Gros Dur ×0,9, Cogneur ×1,3, Cracheur ×0,95,
                  Embrouilleur ×0,7, Dorloteur ×0,5) × facteur du modèle (Menu Fretin ×0,7, Vieux
                  Routier ×1,15, Costaud ×2,2, Gros Bonnet ×3, Barbouillé ×1,25). Les capacités des
                  rôles ne sont pas comptées dans ces facteurs. Le budget se calcule dans l'outil
                  Rencontre.
                </li>
              </ul>
            </div>
          </div>
        </div>
        <RouterLink
          :to="{ path: '/outils-mj', query: { outil: 'monstres' } }"
          class="vers-outil"
          >Ouvrir le créateur de monstres</RouterLink
        >
      </div>
    </div>

    <!-- Budget de rencontre -->
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <h3>Budget de rencontre</h3>
        <p class="text-sm">
          Le budget se calcule à partir du nombre de PJ, du rang du personnage, de la difficulté
          voulue et de la situation choisie. Une rencontre le dépense : chaque créature coûte sa
          Menace × son rôle × son modèle.
        </p>
        <span class="label text-secondary">Coût de la Menace</span>
        <div class="grid-2 text-xs">
          <div
            v-for="(c, n) in BUILDER.budget.cout_menace"
            :key="n"
            class="sub-box flex-between"
          >
            <span>Menace {{ n }}</span
            ><strong class="text-primary">{{ c }}</strong>
          </div>
        </div>
        <p class="text-sm">
          Le coût est multiplié par le rôle (Gros Dur ×0,9, Cogneur ×1,3, Cracheur ×0,95,
          Embrouilleur ×0,7, Dorloteur ×0,5) et par le modèle (Menu Fretin ×0,7, Vieux Routier
          ×1,15, Costaud ×2,2, Gros Bonnet ×3, Barbouillé ×1,25).
        </p>
        <p class="text-sm text-outline">
          Rangs M et H non calibrés. Le budget repose sur des simulations sans capacités ni soins,
          avec la PR plafonnée selon le rang : en jeu, il est juste à environ 15 % près.
        </p>
        <RouterLink
          :to="{ path: '/outils-mj', query: { outil: 'rencontre' } }"
          class="vers-outil"
          >Ouvrir l’outil Rencontre</RouterLink
        >
      </div>
    </div>

    <!-- Récompenses -->
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <h3>Récompenses et XP</h3>
        <ul class="stack-y text-sm">
          <li
            v-for="(r, i) in R.regles"
            :key="i"
            class="sub-box"
          >
            {{ r }}
          </li>
        </ul>
      </div>
    </div>

    <!-- XP par session -->
    <div class="grid-2 mb-6">
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">XP gagnée par session</span>
          <div class="table-responsive">
            <table class="data-table text-xs">
              <thead>
                <tr>
                  <th>Type de session</th>
                  <th>Socle</th>
                  <th>Total typique</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="s in R.xp.sessions"
                  :key="s.id"
                >
                  <td>{{ s.label }}</td>
                  <td class="font-bold text-primary">{{ fmt(s.socle) }}</td>
                  <td>{{ fmt(s.total_typique) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="table-responsive">
            <table class="data-table text-xs">
              <thead>
                <tr>
                  <th>Défi</th>
                  <th>XP</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="d in R.xp.defis"
                  :key="d.id"
                >
                  <td>{{ d.label }}</td>
                  <td class="font-bold text-primary">{{ fmt(d.xp) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-sm">
            Coup d'éclat : D6 × {{ R.xp.eclat.valeur_par_point }} XP,
            {{ R.xp.eclat.max_par_session }} au maximum par session. XP de session plafonnée à
            {{ fmt(R.xp.plafond_session) }}.
          </p>
        </div>
      </div>

      <!-- Rang et rythme -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Rang du personnage et rythme</span>
          <div class="table-responsive">
            <table class="data-table text-xs">
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>XP cumulée</th>
                  <th>Sessions depuis le rang précédent</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(s, i) in R.xp.seuils"
                  :key="s.rang"
                >
                  <td class="font-bold text-primary">{{ s.rang }}</td>
                  <td>{{ fmt(s.xp) }}</td>
                  <td>{{ sessionsPourRang(i) ?? '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-sm">
            Sessions calculées avec {{ fmt(R.xp.xp_moyenne_session) }} XP par session en moyenne. La
            campagne démarre au rang C ({{ fmt(R.xp.depart) }} XP).
          </p>
          <label class="text-xs">XP totale du personnage (toutes ses maîtrises)</label>
          <input
            v-model="xpTotale"
            type="number"
            min="0"
            step="500"
            class="sub-box"
          />
          <div class="sub-box text-sm">
            Rang du personnage : <strong class="text-primary">{{ rangDeXp.courant.rang }}</strong>
            <span v-if="rangDeXp.suivant">
              — prochain rang ({{ rangDeXp.suivant.rang }}) dans
              {{ fmt(rangDeXp.suivant.xp - Number(xpTotale)) }} XP
            </span>
          </div>
        </div>
      </div>
    </div>
    <p class="mb-6">
      <RouterLink
        :to="{ path: '/outils-mj', query: { outil: 'recompenses' } }"
        class="vers-outil"
        >Ouvrir le calculateur de fin de séance</RouterLink
      >
    </p>
  </section>
</template>

<style scoped>
  .vers-outil {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    min-height: 44px;
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .vers-outil::after {
    content: '\00a0→';
  }
  .vers-outil:hover {
    color: var(--text-link-hover);
  }
</style>
