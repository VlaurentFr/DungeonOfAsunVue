<script setup>
  import PRESSION from '@/data/rules/pressure.json'
  import { Badge } from '@/shared/ui/badge'
</script>

<template>
  <section class="tab-pane">
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <span class="label text-primary">Module optionnel</span>
        <h3>{{ PRESSION.nom_module }}</h3>
        <p class="text-sm">
          Tout le monde a de la Pression en soi. La plupart des gens ne la sentent jamais, jusqu'au
          jour où ils poussent un peu fort. Personne ne sait vraiment où va ce qui s'échappe.
        </p>
        <p class="text-sm">
          Ce module est facultatif. Il ajoute un choix risqué : pousser ses pouvoirs pour agir plus,
          au prix d'une jauge qui monte. Sans lui, tout le reste des règles fonctionne.
        </p>
      </div>
    </div>

    <!-- Deux colonnes indépendantes : hauteurs équilibrées, pas de vide -->
    <div class="cols-2 mb-6">
      <div class="col">
        <!-- Jauge -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-secondary">La jauge</span>
            <div class="sub-box text-sm">
              <strong>Capacité de Pression = SAG + {{ PRESSION.capacite.base }}</strong
              ><br />
              La Pression commence à 0 à chaque combat et retombe à 0 à la fin du combat.
            </div>
            <div class="sub-box text-sm">
              <strong class="text-primary">{{ PRESSION.zone.nom }}</strong> : dès que la Pression
              atteint la moitié de la capacité (arrondie au supérieur), vous gagnez
              <strong>+{{ PRESSION.zone.bonus_seuil }} au seuil</strong> de tous vos jets d'attaque
              et de sort.
            </div>
          </div>
        </div>
        <!-- Éclatement -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-error">{{ PRESSION.eclatement.nom }}</span>
            <p class="text-sm">
              Quand la Pression atteint la capacité, c'est l'{{ PRESSION.eclatement.nom }} : la
              Pression retombe à 0, vous perdez votre <strong>prochaine Action Principale</strong>,
              et vous lancez 1d6. Un Éclatement déjà subi dans le même combat ajoute
              {{ PRESSION.eclatement.escalade }} au jet par Éclatement précédent (maximum 6).
            </p>
            <div class="table-responsive">
              <table class="data-table text-xs">
                <thead>
                  <tr>
                    <th>d6</th>
                    <th>Nom</th>
                    <th>Effet</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="e in PRESSION.eclatement.table"
                    :key="e.d6"
                  >
                    <td class="font-bold text-primary">{{ e.d6 }}</td>
                    <td class="font-bold">{{ e.nom }}</td>
                    <td>{{ e.texte }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div class="col">
        <!-- Gonflé à bloc -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-secondary">Gonflé à bloc</span>
            <p class="text-sm">
              Une fois par tour, vous gagnez une
              <strong>Action Principale supplémentaire</strong> (sans déplacement). En échange, vous
              gagnez de la Pression selon la piste ci-dessous. La piste ne se remet à zéro qu'au
              <strong>repos long</strong> : plus on gonfle de fois dans la journée, plus ça coûte.
            </p>
            <div class="table-responsive">
              <table class="data-table text-xs">
                <thead>
                  <tr>
                    <th>Utilisation</th>
                    <th>Pression gagnée</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="p in PRESSION.piste"
                    :key="p.rang"
                  >
                    <td>{{ p.rang }}</td>
                    <td class="font-bold text-primary">{{ p.texte }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <!-- Décompresser et MJ -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-secondary">{{ PRESSION.decompresser.nom }}</span>
            <p class="text-sm">
              <strong>Action Principale :</strong> vous retirez la moitié de votre Pression
              (arrondie au supérieur). Le meilleur moyen d'éviter l'Éclatement.
            </p>
            <span class="label text-secondary">Pour le MJ</span>
            <div class="sub-box text-sm">{{ PRESSION.mj.usage_budget }}</div>
            <div class="sub-box text-sm">{{ PRESSION.mj.autres_sources }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Le suivi de la jauge vivra dans la fiche de l'aventurier (Builder en pause : pas de lien) -->
    <div class="card card-container card-low suivi-renvoi">
      <span class="label text-primary">Suivi de la Pression</span>
      <p class="text-sm">
        La jauge se suivra dans la fiche de votre aventurier : sa capacité y sera calculée d'après
        votre SAG, et elle se videra d'elle-même au repos long.
      </p>
      <span
        class="renvoi bientot"
        aria-disabled="true"
        >Mes aventuriers <Badge variant="bientot">Bientôt</Badge></span
      >
    </div>
  </section>
</template>

<style scoped>
  .suivi-renvoi .renvoi {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .suivi-renvoi .renvoi {
    gap: var(--spacing-2);
  }
</style>
