<script lang="ts" setup>
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
</script>
<template>
  <WikiAsideMenu></WikiAsideMenu>

  <article id="wiki_container" class="rules-ui">
    <WikiBreadcrumbs></WikiBreadcrumbs>
    <details class="accordion-item">
      <summary class="accordion-item__summary">
        <span class="accordion-item__summary-title">
          <p>Consommables</p>
        </span>
        <span class="row-line"></span>
        <i class="fas fa-chevron-down"></i>
      </summary>
      <div class="accordion-item__content">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Propriétés</th>
                <th>Prix</th>
                <th>Rareté</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="font-semibold">Sels de Purge</td>
                <td>Réduit la jauge de Corruption de 1d4 points.</td>
                <td class="text-outline">120 EC</td>
                <td class="text-outline">Très rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Bandages</td>
                <td>Soigne 1d4 PV.</td>
                <td class="text-outline">5 EC</td>
                <td class="text-outline">Commun</td>
              </tr>
              <tr>
                <td class="font-semibold">Potion de soin diluée</td>
                <td>Soigne 1d6+6 PV.</td>
                <td class="text-outline">25 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Potion de soin</td>
                <td>Soigne 2d6+12 PV.</td>
                <td class="text-outline">50 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Potion de soin Vital</td>
                <td>Soigne 4d6+24 PV.</td>
                <td class="text-outline">100 EC</td>
                <td class="text-outline">Très rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Élixir des Héros</td>
                <td>Soigne 1d6+3 PE.</td>
                <td class="text-outline">25 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Tonique des Héros</td>
                <td>Soigne 2d6+6 PE.</td>
                <td class="text-outline">50 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Ambroisie des Héros</td>
                <td>Soigne 4d6+12 PE.</td>
                <td class="text-outline">100 EC</td>
                <td class="text-outline">Très rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Feu grégeois</td>
                <td>Liquide collant enflammé : 2d6 dégâts de feu de zone, puis brûle pendant 2 tours.</td>
                <td class="text-outline">50 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Antidote</td>
                <td>Soigne empoisonnement.</td>
                <td class="text-outline">25 EC</td>
                <td class="text-outline">Commun</td>
              </tr>
              <tr>
                <td class="font-semibold">Acide</td>
                <td>Inflige 2d6 dégâts d'acide.</td>
                <td class="text-outline">50 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Poison (Fiole)</td>
                <td>Liquide empoisonnant (1d4 / tours, dégâts de poison).</td>
                <td class="text-outline">50 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Poison (Huile)</td>
                <td>Huile pour armes, empoisonnant (1d4 / tours, dégâts de poison).</td>
                <td class="text-outline">100 EC</td>
                <td class="text-outline">Très rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Kit crochetage</td>
                <td>Permet de crocheter une serrure - Jet de DEX.</td>
                <td class="text-outline">50 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Kit de Réparation</td>
                <td>Permet de réparer de 1d4 PQ un équipement.</td>
                <td class="text-outline">20 EC</td>
                <td class="text-outline">Commun</td>
              </tr>
              <tr>
                <td class="font-semibold">Chaînes</td>
                <td>Chaînes en fer de 2m.</td>
                <td class="text-outline">10 EC</td>
                <td class="text-outline">Commun</td>
              </tr>
              <tr>
                <td class="font-semibold">Cordes en chanvre</td>
                <td>Corde en chanvre de 2m.</td>
                <td class="text-outline">5 EC</td>
                <td class="text-outline">Commun</td>
              </tr>
              <tr>
                <td class="font-semibold">Livre de sort (lvl 1)</td>
                <td>Permet d'apprendre un sort de niveau 1.</td>
                <td class="text-outline">500 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Livre de sort (lvl 2)</td>
                <td>Permet d'apprendre un sort de niveau 2 (nécessite les autres avant).</td>
                <td class="text-outline">875 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Livre de sort (lvl 3)</td>
                <td>Permet d'apprendre un sort de niveau 3 (nécessite les autres avant).</td>
                <td class="text-outline">1750 EC</td>
                <td class="text-outline">Très Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Livre de sort (lvl 4)</td>
                <td>Permet d'apprendre un sort de niveau 4 (nécessite les autres avant).</td>
                <td class="text-outline">3500 EC</td>
                <td class="text-outline">Très Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Parchemin de sort (lvl 1)</td>
                <td>Permet de lancer un sort de niveau 1 (consommable).</td>
                <td class="text-outline">50 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Parchemin de sort (lvl 2)</td>
                <td>Permet de lancer un sort de niveau 2 (consommable).</td>
                <td class="text-outline">90 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
              <tr>
                <td class="font-semibold">Parchemin de sort (lvl 3)</td>
                <td>Permet de lancer un sort de niveau 3 (consommable).</td>
                <td class="text-outline">175 EC</td>
                <td class="text-outline">Rare</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </details>
    <details class="accordion-item">
      <summary class="accordion-item__summary">
        <span class="accordion-item__summary-title">
          <p>Arsenal d'armes</p>
        </span>
        <span class="row-line"></span>
        <i class="fas fa-chevron-down"></i>
      </summary>
      <div class="accordion-item__content">
        <div class="table-responsive">
          <table class="data-table">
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
                <td>Lourde: Requiert FOR 6+ (2 mains)</td>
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
                <td>Lourde: Requiert FOR 6+ (2 mains)</td>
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
      </div>
    </details>
    <details class="accordion-item">
      <summary class="accordion-item__summary">
        <span class="accordion-item__summary-title">
          <p>Arsenal d'équipement</p>
        </span>
        <span class="row-line"></span>
        <i class="fas fa-chevron-down"></i>
      </summary>
      <div class="accordion-item__content">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Armure / Protection</th>
                <th>Protection (PR)</th>
                <th>Malus DEX</th>
                <th>Prix</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="font-semibold">Vêtements épais</td>
                <td class="text-primary font-bold">PR 0</td>
                <td>0</td>
                <td class="text-outline">2 EC</td>
              </tr>
              <tr>
                <td class="font-semibold">Cuir Souple</td>
                <td class="text-primary font-bold">PR 1</td>
                <td>0</td>
                <td class="text-outline">20 EC</td>
              </tr>
              <tr>
                <td class="font-semibold">Armure Matelassée</td>
                <td class="text-primary font-bold">PR 2</td>
                <td>0</td>
                <td class="text-outline">45 EC</td>
              </tr>
              <tr>
                <td class="font-semibold">Cotte de Mailles</td>
                <td class="text-primary font-bold">PR 4</td>
                <td>-1</td>
                <td class="text-outline">150 EC</td>
              </tr>
              <tr>
                <td class="font-semibold">Plates de Fer</td>
                <td class="text-primary font-bold">PR 7</td>
                <td>-2</td>
                <td class="text-outline">250 EC</td>
              </tr>
              <tr>
                <td class="font-semibold">Bouclier léger</td>
                <td class="text-primary font-bold">PR +1</td>
                <td>0</td>
                <td class="text-outline">35 EC</td>
              </tr>
              <tr>
                <td class="font-semibold">Pavois (lourd)</td>
                <td class="text-primary font-bold">PR +3</td>
                <td>-1</td>
                <td class="text-outline">50 EC</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </details>
  </article>
</template>

<style scoped>
  .row-line {
    background-color: white;
    height: 1px;
    width: 100%;
    margin: 0px 16px;
  }

  article {
    margin-left: 250px;
  }
  #wiki_container {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: inherit;
  }
  .accordion-item {
    margin-top: 6px;
    background-color: #1e2022;
    border-radius: 8px;
    width: 100%;
  }
  .accordion-item__summary {
    padding: 12px;
    cursor: pointer;

    display: flex;
    justify-content: space-between;
    align-items: center;

    font-weight: 700;
    font-size: 1rem;
    line-height: 1.5ch;
    transition: color 300ms ease-in-out;
  }
  .accordion-item__summary:hover {
    color: var(--red-text);
    transition: all 300ms ease-in-out;
  }
  .accordion-item__summary:hover .row-line {
    background-color: var(--red-text);
  }
  .accordion-item__summary-title {
    width: stretch;
  }
</style>

<style lang="scss" scoped>
  /* --- Design System / Variables CSS du Thème (Material Dark) --- */
  article {
    color: var(--text-main);
    font-family: 'Inter', sans-serif;
    width: 100%;
  }

</style>
