<script setup lang="ts">
  // Fiche qui se remplit au fil de la création : ce qui manque reste en pointillés.
  import { computed } from 'vue'
  import SORTS from '@/data/rules/spellsAndAbilities.json'
  import { CLES, LIBELLES, type Aventurier } from '../model/types'
  import {
    attributsFinaux,
    bonusSang,
    maitrisesActives,
    paMax,
    peupleDe,
    pvMax,
    rangPersonnage
  } from '../lib/calculs'

  const props = defineProps<{ aventurier: Aventurier }>()
  const a = computed(() => props.aventurier)
  const f = computed(() => attributsFinaux(a.value))
  const sang = computed(() => bonusSang(a.value))
  const capacites = computed(() =>
    a.value.capacites.map((id) => SORTS.find((s) => s.id === id)).filter((s) => !!s)
  )
</script>

<template>
  <aside
    class="parchemin"
    aria-label="Fiche en cours"
  >
    <p class="entete">Registre de la guilde · fiche d’inscription</p>
    <h2 :class="{ vide: !a.nom }">{{ a.nom || 'Sans nom' }}</h2>
    <p
      class="peuple"
      :class="{ vide: !peupleDe(a) }"
    >
      {{ peupleDe(a) ? `${peupleDe(a)!.nom} · ${peupleDe(a)!.espece}` : 'Peuple à choisir' }}
    </p>

    <dl class="attributs">
      <div
        v-for="c in CLES"
        :key="c"
      >
        <dt>{{ LIBELLES[c] }}</dt>
        <dd>
          {{ f[c] }}<small v-if="sang[c]"> +{{ sang[c] }}</small>
        </dd>
      </div>
    </dl>

    <dl class="jauges">
      <div>
        <dt>PV</dt>
        <dd>{{ pvMax(a) }}</dd>
      </div>
      <div>
        <dt>PA</dt>
        <dd>{{ paMax(a) }}</dd>
      </div>
      <div>
        <dt>Rang</dt>
        <dd>{{ rangPersonnage(a).rang }}</dd>
      </div>
    </dl>

    <dl class="lignes">
      <div>
        <dt>Trait</dt>
        <dd :class="{ vide: !peupleDe(a) }">{{ peupleDe(a)?.trait.nom ?? '…' }}</dd>
      </div>
      <div>
        <dt>Maîtrises</dt>
        <dd :class="{ vide: !maitrisesActives(a).length }">
          {{
            maitrisesActives(a)
              .map((m) => `${m.nom} ${m.rang} (+${m.touche})`)
              .join(', ') || '…'
          }}
        </dd>
      </div>
      <div>
        <dt>Capacités</dt>
        <dd :class="{ vide: !capacites.length }">
          {{ capacites.map((c) => c!.name).join(', ') || '…' }}
        </dd>
      </div>
      <div>
        <dt>Dons</dt>
        <dd :class="{ vide: !a.dons.length }">{{ a.dons.join(', ') || '…' }}</dd>
      </div>
      <div v-if="a.handicaps.length">
        <dt>Handicaps</dt>
        <dd>{{ a.handicaps.join(', ') }}</dd>
      </div>
      <div>
        <dt>Métier</dt>
        <dd :class="{ vide: !a.metier }">{{ a.metier || '…' }}</dd>
      </div>
      <div>
        <dt>Équipement</dt>
        <dd :class="{ vide: !a.equipement.length }">
          {{
            a.equipement.map((e) => (e.qte > 1 ? `${e.qte} × ${e.nom}` : e.nom)).join(', ') || '…'
          }}
        </dd>
      </div>
    </dl>
  </aside>
</template>

<style scoped>
  .parchemin {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    padding: var(--spacing-5);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
  }
  /* Filet cuivré en double, comme un cadre de registre */
  .parchemin::before {
    content: '';
    position: absolute;
    inset: 5px;
    border: 1px solid var(--divider-ornamental);
    border-radius: var(--radius-xs);
    pointer-events: none;
  }
  .entete {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  h2 {
    margin: 0;
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }
  .peuple {
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
  /* Encre pas encore posée */
  .vide {
    color: var(--text-muted) !important;
    font-style: italic;
  }
  dl {
    margin: 0;
  }
  .attributs,
  .jauges {
    display: grid;
    gap: var(--spacing-2);
  }
  .attributs {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .jauges {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .attributs > div,
  .jauges > div {
    padding: var(--spacing-1);
    background: var(--bg-surface-container-low);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    text-align: center;
  }
  .attributs dt,
  .jauges dt {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .attributs dd,
  .jauges dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .attributs small {
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
    color: var(--text-accent);
  }
  .jauges dd {
    color: var(--text-accent);
  }
  .lignes {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    padding-top: var(--spacing-3);
    border-top: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .lignes > div {
    display: grid;
    grid-template-columns: 6.5rem 1fr;
    gap: var(--spacing-2);
  }
  .lignes dt {
    color: var(--text-muted);
  }
  .lignes dd {
    margin: 0;
    color: var(--text-primary);
  }
</style>
