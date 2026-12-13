<script setup lang="ts">
  import TablePR from '../TablePR.vue'
  import { Badge } from '@/shared/ui/badge'
</script>

<template>
  <section class="tab-pane">
    <div>
      <div class="grid-2 align-start mb-6">
        <div class="card card-container">
          <div class="stack-y">
            <span class="title-md">Points de Vie (PV)</span>
            <div class="code-box">
              <code class="text-primary font-bold">PV = [FOR + DEX] + 10 + bonus de Rang</code>
            </div>
            <p class="text-sm">
              Le <strong>bonus de Rang</strong> dépend du Rang du personnage (XP totale de toutes
              ses maîtrises). Il est nul jusqu'au rang C :
            </p>
            <div class="grid-5-sm text-center text-xs">
              <div class="sub-box"><strong>B</strong><br />+20 PV</div>
              <div class="sub-box"><strong>A</strong><br />+40 PV</div>
              <div class="sub-box"><strong>S</strong><br />+60 PV</div>
              <div class="sub-box"><strong>M</strong><br />+80 PV</div>
              <div class="sub-box text-primary"><strong>H</strong><br />+100 PV</div>
            </div>
          </div>
        </div>
        <div class="card card-container">
          <div class="stack-y">
            <span class="title-md">Points d'Alwu (PA)</span>
            <div class="code-box">
              <code class="text-secondary font-bold">PA = [INT + SAG] × 2</code>
            </div>
            <p class="text-sm">
              Les PA mesurent l'Alwu que le personnage peut canaliser, la force qui alimente ses
              exploits : sorts, techniques de combat martiales et manœuvres extraordinaires. Sans
              PA, le personnage est épuisé et ne peut plus incanter.
            </p>
          </div>
        </div>
      </div>
      <div class="card card-container card-low mb-6">
        <h4 class="title-md text-error mb-2">Les maîtrises, rang par rang</h4>
        <p class="text-sm">
          Récapitulatif des bonus selon le rang. L'XP forme un pot que le joueur dépense
          immédiatement dans ses maîtrises : le rang d'une maîtrise donne le dé et la touche ; le
          Rang du personnage (XP totale) donne les PV, le plafond de PR, l'attribut, les dons et le
          budget.
        </p>

        <div class="table-wrapper">
          <table class="rules-table data-table">
            <thead>
              <tr>
                <th>Rang</th>
                <th>XP Cumul.</th>
                <th>Dé Bonus</th>
                <th>Bonus Touche</th>
                <th>Total PV</th>
                <th>Dons</th>
                <th>Attr. Bonus</th>
                <th>Pts Comp./Mag.</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="rank-pill rank-e">E</span></td>
                <td>0</td>
                <td>Aucun</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td><span class="rank-pill rank-d">D</span></td>
                <td>8 000</td>
                <td>1D4</td>
                <td>1 (+1)</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td><span class="rank-pill rank-c">C</span></td>
                <td>20 000</td>
                <td>1D6</td>
                <td>1</td>
                <td>0</td>
                <td>1 (+1)</td>
                <td>0</td>
                <td>1</td>
              </tr>
              <tr>
                <td><span class="rank-pill rank-b">B</span></td>
                <td>40 000</td>
                <td>1D8</td>
                <td>2 (+1)</td>
                <td>20 (+20)</td>
                <td>1</td>
                <td>1 (+1)</td>
                <td>2 (+1)</td>
              </tr>
              <tr>
                <td><span class="rank-pill rank-a">A</span></td>
                <td>62 000</td>
                <td>1D10</td>
                <td>2</td>
                <td>40 (+20)</td>
                <td>2 (+1)</td>
                <td>1</td>
                <td>3 (+1)</td>
              </tr>
              <tr>
                <td><span class="rank-pill rank-s">S</span></td>
                <td>82 000</td>
                <td>1D12</td>
                <td>3 (+1)</td>
                <td>60 (+20)</td>
                <td>2</td>
                <td>2 (+1)</td>
                <td>4 (+1)</td>
              </tr>
              <tr>
                <td><span class="rank-pill rank-m">M</span></td>
                <td>100 000</td>
                <td>1D20</td>
                <td>3</td>
                <td>80 (+20)</td>
                <td>3 (+1)</td>
                <td>2</td>
                <td>6 (+2)</td>
              </tr>
              <tr>
                <td><span class="rank-pill rank-h">H</span></td>
                <td>130 000</td>
                <td>2D12</td>
                <td>4 (+1)</td>
                <td>100 (+20)</td>
                <td>3</td>
                <td>3 (+1)</td>
                <td>7 (+1)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <div class="grid-2 align-start mb-6">
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">L'art de ne pas être là</span>
          <h3>Esquive et armure</h3>
          <p class="text-sm">
            Absorption (PR) : L'armure réduit les dégâts fixes contre tout type de dégâts. Une
            attaque qui touche inflige toujours au moins 1 dégât, quelle que soit la PR. La PR
            efficace est plafonnée selon le rang du personnage (3 + palier) ; l'excédent n'a aucun
            effet.
          </p>
          <TablePR />
          <p class="text-sm">
            Les créatures n'ont pas de PR : leur solidité est dans leurs PV. Avec un bouclier, la
            parade est automatique : le bouclier augmente la PR de son porteur.
          </p>
          <p class="text-sm">
            Un score élevé de DEX rend le personnage insaisissable en imposant un malus direct aux
            attaques adverses :
          </p>
          <div class="stack-y text-sm">
            <div class="sub-box flex-between">
              <span>DEX 1 à 4</span><strong>Malus infligé : 0</strong>
            </div>
            <div class="sub-box flex-between">
              <span>DEX 5 à 7</span><strong class="text-primary">Malus attaquant : -1</strong>
            </div>
            <div class="sub-box flex-between">
              <span>DEX 8 à 9</span><strong class="text-primary">Malus attaquant : -2</strong>
            </div>
            <div class="sub-box flex-between">
              <span>DEX 10 à 11</span
              ><strong class="text-secondary font-bold">Malus attaquant : -3</strong>
            </div>
            <div class="sub-box flex-between">
              <span>DEX 12+</span
              ><strong class="text-secondary font-bold">Malus attaquant : -4</strong>
            </div>
          </div>
        </div>
      </div>
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-error">Ça va laisser des traces</span>
          <h3>Soins</h3>
          <p class="text-sm">
            Un soin (sort, potion ou autre) rend ce nombre de PV, sans jamais dépasser votre maximum
            : l'excédent est perdu. Soigner un mort ne sert à rien. Ça a été essayé.
          </p>

          <h3>À 0 PV : l'Agonie</h3>
          <p class="text-sm">
            À 0 PV, le personnage est <strong class="text-error">Mourant</strong> au sol. Il subit
            l'état d'Agonie :
          </p>
          <div class="stack-y text-sm">
            <div class="sub-box">
              • Vouloir agir ou ramper exige un <strong>jet de FOR</strong> (échec = +1 Blessure).
            </div>
            <div class="sub-box">
              • Subir une attaque en agonie = <strong class="text-error">+2 Blessures</strong> (+3
              si Coup Critique).
            </div>
            <div class="sub-box text-error font-bold text-center">
              6 Blessures : mort définitive. Pas de deuxième chance.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Blessures : pleine largeur, causes | paliers -->
    <div class="card card-container card-low mb-6">
      <span class="label text-error">Ça va laisser des traces</span>
      <h3>Blessures et paliers</h3>
      <div class="grid-2 align-start mt-3">
        <div class="stack-y">
          <p class="text-sm">
            Les Blessures ne viennent plus seulement de l'Agonie. Un personnage gagne
            <strong class="text-error">+1 Blessure</strong> quand il subit :
          </p>
          <div class="stack-y text-sm">
            <div class="sub-box">
              • <strong>Un Coup Critique</strong> (1 naturel de l'attaquant).
            </div>
            <div class="sub-box">
              • <strong>Un Coup Grave</strong> : une seule attaque qui lui retire au moins la
              <strong>moitié de ses PV Max</strong> (après PR).
            </div>
            <div class="sub-box">
              Une même attaque ne donne qu'une seule Blessure à ce titre. En Agonie, seules les
              Blessures d'Agonie ci-dessus s'appliquent.
            </div>
          </div>
        </div>
        <div class="stack-y">
          <p class="text-sm">
            Chaque palier atteint retire des points au <strong>seuil</strong> de tous vos jets
            d'attaque, de sort et d'attribut (y compris le jet de FOR de l'Agonie). L'esquive
            passive n'est pas modifiée.
          </p>
          <div class="stack-y text-sm">
            <div class="sub-box flex-between">
              <span>1 à 2 Blessures — Palier I : Égratigné</span>
              <strong class="text-primary">-1 aux seuils</strong>
            </div>
            <div class="sub-box flex-between">
              <span>3 à 4 Blessures — Palier II : Bien abîmé</span>
              <strong class="text-secondary font-bold">-2 aux seuils, déplacement ÷ 2</strong>
            </div>
            <div class="sub-box flex-between">
              <span>5 Blessures — Palier III : Plus très frais</span>
              <strong class="text-error font-bold">-3 aux seuils</strong>
            </div>
            <div class="sub-box">
              Au Palier III, chaque Action Principale exige d'abord un <strong>jet de FOR</strong> :
              en cas d'échec, l'action est perdue.
            </div>
          </div>
        </div>
      </div>
      <p class="text-sm text-outline mt-3">
        Récupération : 1 Blessure guérie par repos complet, en lieu sûr et fortifié.
      </p>
    </div>
    <div class="card card-low mb-6">
      <div class="mb-6">
        <h3 class="title-lg">L'emprise de Neien : les 4 stades de la Corruption</h3>
        <p class="text-sm">
          Chaque immersion prolongée dans les failles d'Asun ronge la chair et l'esprit.
        </p>
      </div>
      <div class="grid-4">
        <div class="card card-container">
          <div class="flex-between mb-2">
            <span class="stat-value text-sm">0 – 5 pts</span>
            <Badge>PUR</Badge>
          </div>
          <h4 class="title-md mb-2">Aura Intacte</h4>
          <p class="text-sm">
            L'esprit est limpide. Aucun signe d'altération visible. Le repos permet la récupération
            normale de tous les PV et PA.
          </p>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <span class="stat-value text-secondary text-sm">6 – 15 pts</span>
            <Badge variant="secondary">ENTACHÉ</Badge>
          </div>
          <h4 class="title-md text-secondary mb-2">Marques Noires</h4>
          <p class="text-sm">
            Veines noircies, cauchemars récurrents, frissons. Désavantage sur les jets de résistance
            mentale contre les créatures du néant.
          </p>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <span class="stat-value text-error text-sm">16 – 19 pts</span>
            <Badge variant="destructive">SOMBRE</Badge>
          </div>
          <h4 class="title-md text-error mb-2">Agonie Psychique</h4>
          <p class="text-sm">
            <strong class="text-error"
              >Impossibilité absolue de soigner ses PV lors des repos.</strong
            >
            Voix lancinantes, paranoïa aiguë, mutation physique partielle.
          </p>
        </div>
        <div class="card card-container">
          <div class="flex-between mb-2">
            <span class="stat-value text-primary font-bold text-sm">20+ pts</span>
            <Badge
              variant="destructive"
              class="tw:font-bold"
              >PERDU</Badge
            >
          </div>
          <h4 class="title-md text-primary mb-2">Damnation</h4>
          <p class="text-sm">
            Perte totale de contrôle. L'aventurier se transforme immédiatement en
            <strong class="text-primary">PNJ monstrueux</strong> hostile au groupe sous contrôle du
            MJ.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
  /* AIDE / TABLEAU DES RÈGLES */
  .help-container {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
  }
  .help-container h3 {
    margin: 0;
    font-size: var(--font-size-base);
    color: var(--text-primary);
  }
  .help-subtitle {
    margin: 0 0 var(--spacing-2);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .table-wrapper {
    width: 100%;
    overflow-x: auto;
  }
  .rules-table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--font-size-sm); /* donnée de tableau : 14 px */
    text-align: center;
  }
  .rules-table th {
    padding: var(--spacing-2) var(--spacing-1);
    background: var(--table-header-bg);
    color: var(--text-accent);
    white-space: nowrap;
  }
  .rules-table tr:hover td {
    background: var(--table-row-hover);
  }

  /* Téléphone : chaque rang devient une fiche « libellé → valeur » au lieu de 8 colonnes
     à faire défiler. Libellés repris des en-têtes du tableau ci-dessus (à garder alignés). */
  @media (max-width: 600px) {
    .rules-table thead {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
    .rules-table,
    .rules-table tbody,
    .rules-table tr {
      display: block;
    }
    .rules-table tr {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0 var(--spacing-4);
      padding: var(--spacing-3) 0;
      border-bottom: 1px solid var(--divider-color);
      background: transparent;
    }
    .rules-table td {
      display: flex;
      justify-content: space-between;
      gap: var(--spacing-2);
      padding: var(--spacing-1) 0;
      border: none;
      text-align: right;
    }
    .rules-table td:first-child {
      grid-column: 1 / -1;
      justify-content: flex-start;
      padding-bottom: var(--spacing-2);
    }
    .rules-table td:not(:first-child)::before {
      color: var(--text-muted);
      text-align: left;
    }
    .rules-table td:nth-child(2)::before {
      content: 'XP cumul.';
    }
    .rules-table td:nth-child(3)::before {
      content: 'Dé bonus';
    }
    .rules-table td:nth-child(4)::before {
      content: 'Bonus touche';
    }
    .rules-table td:nth-child(5)::before {
      content: 'Total PV';
    }
    .rules-table td:nth-child(6)::before {
      content: 'Dons';
    }
    .rules-table td:nth-child(7)::before {
      content: 'Attr. bonus';
    }
    .rules-table td:nth-child(8)::before {
      content: 'Pts comp./mag.';
    }
  }

  /* Rangs : progression du neutre au cramoisi */
  .rank-pill {
    display: inline-block;
    min-width: 24px;
    padding: 2px var(--spacing-2);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-bold);
  }
  .rank-e {
    background: var(--bg-surface-container-highest);
    color: var(--text-secondary);
  }
  .rank-d {
    background: var(--badge-info-bg);
    color: var(--badge-info-text);
  }
  .rank-c {
    background: var(--badge-success-bg);
    color: var(--badge-success-text);
  }
  .rank-b {
    background: var(--badge-warning-bg);
    color: var(--badge-warning-text);
  }
  .rank-a {
    background: var(--badge-secondary-bg);
    color: var(--badge-secondary-text);
  }
  .rank-s {
    background: var(--badge-primary-bg);
    color: var(--badge-primary-text);
  }
  .rank-m {
    background: var(--badge-danger-bg);
    color: var(--badge-danger-text);
    border-color: var(--color-primary-active);
  }
  .rank-h {
    background: var(--color-primary);
    color: var(--color-on-primary);
    border-color: var(--text-accent);
  }
</style>
