<script setup lang="ts">
  import TablePR from '../TablePR.vue'
</script>

<template>
  <section class="tab-pane">
    <!-- Armes Blanches -->
    <div class="card card-low">
      <h3 class="title-md mb-4">Armes de contact et de distance</h3>
      <div class="table-responsive">
        <table class="data-table table-armes">
          <thead>
            <tr>
              <th>Arme</th>
              <th>Dégâts de Base</th>
              <th>Attribut</th>
              <th>Propriétés &amp; Atouts</th>
              <th>Prix</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="font-semibold">Dague d'Obsidienne</td>
              <td class="text-primary font-bold">1d4</td>
              <td>DEX</td>
              <td>Dissimulable</td>
              <td class="text-outline">10 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Cestes de pugiliste</td>
              <td class="text-primary font-bold">1d4</td>
              <td>DEX</td>
              <td>Dissimulable</td>
              <td class="text-outline">10 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Épée Courte Impériale</td>
              <td class="text-primary font-bold">1d6</td>
              <td>FOR</td>
              <td></td>
              <td class="text-outline">25 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Épée Longue des Veilleurs</td>
              <td class="text-primary font-bold">1d8</td>
              <td>FOR</td>
              <td>Polyvalente (1 ou 2 mains)</td>
              <td class="text-outline">40 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Lance d'Obsidienne</td>
              <td class="text-primary font-bold">1d8</td>
              <td>DEX</td>
              <td>Polyvalente (1 ou 2 mains)</td>
              <td class="text-outline">40 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Hache Courte Skurf</td>
              <td class="text-primary font-bold">1d6</td>
              <td>FOR</td>
              <td>Lançable</td>
              <td class="text-outline">25 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Hache de Brèche Morndal</td>
              <td class="text-primary font-bold">1d10</td>
              <td>FOR</td>
              <td>Lourde: Requiert FOR 6+</td>
              <td class="text-outline">60 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Masse Brise-Os</td>
              <td class="text-primary font-bold">1d6</td>
              <td>FOR</td>
              <td></td>
              <td class="text-outline">25 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Marteau Brise-Crâne</td>
              <td class="text-primary font-bold">1d10</td>
              <td>FOR</td>
              <td>Lourde: Requiert FOR 6+</td>
              <td class="text-outline">60 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Arc Composite Lythari</td>
              <td class="text-primary font-bold">1d8</td>
              <td>DEX</td>
              <td>Portée 20m, Tir précis, 2 mains</td>
              <td class="text-outline">30 EC</td>
            </tr>
            <tr>
              <td class="font-semibold">Arc Long Umiyori</td>
              <td class="text-primary font-bold">1d10</td>
              <td>DEX</td>
              <td>Portée 50m, Requiert FOR 5+</td>
              <td class="text-outline">70 EC</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="title-md mb-3">Focalisateurs arcaniques</h3>
      <div class="stack-y">
        <div class="sub-box">
          <strong class="text-primary text-sm block">Fétiche de Sang (120 EC)</strong
          ><span class="text-sm"
            >Sacrifice : Perdez 2 PV pour transformer un échec en réussite (1x par combat).</span
          >
        </div>
        <div class="sub-box">
          <strong class="text-primary text-sm block">Baguette en Bois-Fiel (60 EC)</strong
          ><span class="text-sm">Légère : Se cache facilement dans une manche.</span>
        </div>
        <div class="sub-box">
          <strong class="text-primary text-sm block">Baguette en Cristal (150 EC)</strong
          ><span class="text-sm">Précision : +1 au jet de toucher magique.</span>
        </div>
        <div class="sub-box">
          <strong class="text-primary text-sm block">Sphère de pouvoir (350 EC)</strong
          ><span class="text-sm"
            >Surcharge : Ajoutez +1d8 aux dégâts, mais gagnez +1 Corruption.</span
          >
        </div>
        <div class="sub-box">
          <strong class="text-primary text-sm block">Sceptre de fer (100 EC)</strong
          ><span class="text-sm">Canalisation : -1 au coût en Alwu (1x par Combat).</span>
        </div>
        <div class="sub-box">
          <strong class="text-primary text-sm block">Grimoire de cuir (150 EC)</strong
          ><span class="text-sm">Mémoire : Relancez un jet d'INT raté (1x par jour). </span>
        </div>
        <div class="sub-box">
          <strong class="text-primary text-sm block">Grimoire Scellé d'Asun (400 EC)</strong
          ><span class="text-sm"
            >Savoir : 1x par repos long, permet de doubler (relancer immédiatement) un sort
            lancé.</span
          >
        </div>
      </div>
    </div>

    <!-- Armures -->
    <div class="card card-low mt-8">
      <h3 class="title-md mb-4">Armures et boucliers</h3>
      <p class="text-sm text-outline">
        PR efficace maximale selon le rang du personnage. Au-delà, la PR de l'équipement est sans
        effet.
      </p>
      <TablePR class="mb-4" />
      <div class="grid-4">
        <div class="card card-container">
          <div class="flex-between mb-2">
            <h4 class="title-md">Vêtements épais</h4>
            <span class="text-primary font-bold text-xs">PR 0</span>
          </div>
          <div class="text-xs text-outline">Malus DEX : 0 | Prix : 2 EC</div>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <h4 class="title-md">Cuir Souple</h4>
            <span class="text-primary font-bold text-xs">PR 1</span>
          </div>
          <div class="text-xs text-outline">Malus DEX : 0 | Prix : 20 EC</div>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <h4 class="title-md">Armure Matellasée</h4>
            <span class="text-primary font-bold text-xs">PR 2</span>
          </div>
          <div class="text-xs text-outline">Malus DEX : 0 | Prix : 45 EC</div>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <h4 class="title-md">Cotte de Mailles</h4>
            <span class="text-primary font-bold text-xs">PR 4</span>
          </div>
          <div class="text-xs text-outline">Malus DEX : -1 | Prix : 150 EC</div>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <h4 class="title-md">Plates de Fer</h4>
            <span class="text-primary font-bold text-xs">PR 7</span>
          </div>
          <div class="text-xs text-outline">Malus DEX : -2 | Prix : 250 EC</div>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <h4 class="title-md">Bouclier léger</h4>
            <span class="text-secondary font-bold text-xs">PR +1</span>
          </div>
          <div class="text-xs text-outline">Malus DEX : 0 | Prix : 35 EC</div>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <h4 class="title-md">Pavois (lourd)</h4>
            <span class="text-secondary font-bold text-xs">PR +3</span>
          </div>
          <div class="text-xs text-outline">Malus DEX : -1| Prix : 50 EC</div>
        </div>
      </div>
    </div>

    <!-- Consommables & Qualité -->
    <div class="grid-2 mt-8">
      <div class="card card-container card-low">
        <h3 class="title-md mb-3">Qualité d'équipement</h3>
        <p class="text-sm mb-4">
          Règle : Sur un Échec Sombre (20), l'arme, perd 1 point de Qualité, sur une réussite
          critique d’un assaillant, l'armure et/ou le bouclier perdent 1 point de Qualité. Si la
          Qualité tombe à 0, l'objet est brisé. On répare la Qualité chez un forgeron pour 10 EC /
          point
        </p>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Qualité</th>
                <th>Points (PQ)</th>
                <th>Prix</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="font-semibold">Fortune</td>
                <td class="text-primary font-bold">1</td>
                <td class="text-outline">5 EC</td>
              </tr>
              <tr>
                <td class="font-semibold">Standard</td>
                <td class="text-primary font-bold">3</td>
                <td class="text-outline">Prix Normal</td>
              </tr>
              <tr>
                <td class="font-semibold">Maître</td>
                <td class="text-primary font-bold">5</td>
                <td class="text-outline">Prix x3</td>
              </tr>
              <tr>
                <td class="font-semibold">Légendaire</td>
                <td class="text-primary font-bold">10</td>
                <td class="text-outline">Non Achetable</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="card card-container card-low">
        <h3 class="title-md mb-3">Consommables (en cours d'écriture)</h3>
        <div class="stack-y">
          <div class="sub-box flex-between">
            <div>
              <strong class="text-secondary text-sm block">Sels de Purge</strong
              ><span class="text-xs">Réduit la Corruption de 1d4 points immédiatement.</span>
            </div>
            <span class="text-xs font-bold">120 EC</span>
          </div>
          <div class="sub-box flex-between">
            <div>
              <strong class="text-sm block">Potion de Soin Dilué</strong
              ><span class="text-xs">Restaure 1d6 + 6 PV en action d'urgence.</span>
            </div>
            <span class="text-xs font-bold">25 EC</span>
          </div>
          <!-- <div class="sub-box flex-between">
            <div>
              <strong class="text-sm block">Potion de Soin</strong
              ><span class="text-xs">Restaure 2d6 + 12 PV en action d'urgence.</span>
            </div>
            <span class="text-xs font-bold">50 EC</span>
          </div>
          <div class="sub-box flex-between">
            <div>
              <strong class="text-sm block">Potion de Soin Vital</strong
              ><span class="text-xs">Restaure 4d6 + 24 PV en action d'urgence.</span>
            </div>
            <span class="text-xs font-bold">100 EC</span>
          </div> -->
          <div class="sub-box flex-between">
            <div>
              <strong class="text-sm block">Élixir des Héros</strong
              ><span class="text-xs">Régénère 1d6 + 3 Points d'Alwu (PA).</span>
            </div>
            <span class="text-xs font-bold">25 EC</span>
          </div>
          <!-- <div class="sub-box flex-between">
            <div>
              <strong class="text-sm block">Tonique des Héros</strong
              ><span class="text-xs">Régénère 2d6 + 6 Points d'Alwu (PA).</span>
            </div>
            <span class="text-xs font-bold">50 EC</span>
          </div>
          <div class="sub-box flex-between">
            <div>
              <strong class="text-sm block">Ambroisie des Héros</strong
              ><span class="text-xs">Régénère 4d6 + 12 Points d'Alwu (PA).</span>
            </div>
            <span class="text-xs font-bold">100 EC</span>
          </div> -->
          <div class="sub-box flex-between">
            <div>
              <strong class="text-error text-sm block">Feu Grégeois d'Asun</strong
              ><span class="text-xs">Inflige 2d6 dégâts de zone et brûle pendant 2 tours.</span>
            </div>
            <span class="text-xs font-bold">50 EC</span>
          </div>
        </div>
        <p class="text-sm text-outline">
          Cf:
          <RouterLink
            to="/wiki-object"
            class="text-secondary font-bold lien-wiki"
            >WIKI</RouterLink
          >
          pour liste complète
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
  /* Lien au fil du texte : zone de toucher de 44 px sans décaler la ligne */
  .lien-wiki {
    display: inline-block;
    padding: 12px 4px;
    margin: -12px -4px;
  }

  /* Téléphone : chaque arme devient une fiche (nom, puis dégâts · attribut · prix, puis propriétés)
     au lieu de 5 colonnes coupées. Libellés repris des en-têtes du tableau (à garder alignés). */
  @media (max-width: 600px) {
    .table-armes thead {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
    .table-armes,
    .table-armes tbody {
      display: block;
    }
    .table-armes tr {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--spacing-1) var(--spacing-3);
      padding: var(--spacing-3) 0;
      border-bottom: 1px solid var(--divider-color);
      background: transparent;
    }
    .table-armes td {
      display: flex;
      flex-direction: column;
      padding: 0;
      border: none;
    }
    .table-armes td:nth-child(1) {
      grid-column: 1 / -1;
      font-family: var(--font-family-heading);
      font-size: var(--font-size-base);
    }
    .table-armes td:nth-child(4) {
      grid-column: 1 / -1;
      grid-row: 3;
    }
    .table-armes td:not(:first-child)::before {
      color: var(--text-muted);
      font-size: var(--font-size-xs);
    }
    .table-armes td:nth-child(2)::before {
      content: 'Dégâts';
    }
    .table-armes td:nth-child(3)::before {
      content: 'Attribut';
    }
    .table-armes td:nth-child(4)::before {
      content: 'Propriétés & atouts';
    }
    .table-armes td:nth-child(5)::before {
      content: 'Prix';
    }
  }
</style>
