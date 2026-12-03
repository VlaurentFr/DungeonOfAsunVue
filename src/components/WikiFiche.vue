<script setup lang="ts">
  // Fiche d'identité générique : portrait, libellés / valeurs groupés, jauges à 5 crans.
  // Remplace les champs codés en dur des anciennes vues pour les nouvelles catégories.
  import { getImageUrl } from '@/composables/useImages'
  import { lienArticle, type Lien } from '@/composables/useLienArticle'

  export type Fiche = {
    image?: string
    surname?: string
    infos?: { group?: string; label: string; value: string; link?: Lien }[]
    jauges?: {
      label: string
      value: number
      text?: string
      min?: string
      max?: string
      tone?: 'danger'
    }[]
  }

  defineProps<{ fiche: Fiche; titre: string }>()

  type Info = NonNullable<Fiche['infos']>[number]
  // Un « group » ouvre un nouveau bloc qui dure jusqu'au suivant
  const groupes = (infos: Info[] = []) =>
    infos.reduce<{ group?: string; items: Info[] }[]>((acc, info) => {
      if (info.group || !acc.length) acc.push({ group: info.group, items: [] })
      acc[acc.length - 1].items.push(info)
      return acc
    }, [])
</script>

<template>
  <aside class="fiche-gen framed">
    <div class="portrait">
      <img
        v-if="getImageUrl(fiche.image)"
        :src="getImageUrl(fiche.image)"
        :alt="titre"
      />
      <svg
        v-else
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
        aria-hidden="true"
      >
        <path d="M12 3l3 9-3 9-3-9z" />
        <path d="M3 12h4M17 12h4" />
      </svg>
    </div>
    <p class="fiche-nom">{{ titre }}</p>
    <p
      v-if="fiche.surname"
      class="fiche-epithete"
    >
      {{ fiche.surname }}
    </p>

    <template
      v-for="(g, i) in groupes(fiche.infos)"
      :key="i"
    >
      <p
        v-if="g.group"
        class="groupe"
      >
        <span
          class="losange"
          aria-hidden="true"
        ></span
        >{{ g.group }}
      </p>
      <dl>
        <div
          v-for="info in g.items"
          :key="info.label"
          class="ligne"
        >
          <dt>{{ info.label }}</dt>
          <dd>
            <RouterLink
              v-if="lienArticle(info.link)"
              :to="lienArticle(info.link)!.lien"
              >{{ info.value }}</RouterLink
            ><template v-else>{{ info.value }}</template>
          </dd>
        </div>
      </dl>
    </template>

    <div
      v-for="j in fiche.jauges"
      :key="j.label"
      class="jauge"
      :class="j.tone"
    >
      <p class="jauge-head">
        <span>{{ j.label }}</span
        ><b>{{ j.text ?? `${j.value}/5` }}</b>
      </p>
      <div
        class="crans"
        role="meter"
        :aria-label="j.label"
        aria-valuemin="0"
        aria-valuemax="5"
        :aria-valuenow="j.value"
      >
        <i
          v-for="n in 5"
          :key="n"
          :class="{ on: n <= j.value }"
        ></i>
      </div>
      <p
        v-if="j.min || j.max"
        class="crans-legende"
      >
        <span>{{ j.min }}</span
        ><span>{{ j.max }}</span>
      </p>
    </div>
  </aside>
</template>

<style scoped>
  .fiche-gen {
    display: grid;
    gap: var(--spacing-3);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .portrait {
    display: grid;
    place-items: center;
    aspect-ratio: 16 / 10;
    max-height: 220px;
    overflow: hidden;
    border-radius: var(--radius-sm);
    background: radial-gradient(
      circle at 50% 35%,
      var(--bg-surface-container-highest),
      var(--bg-surface-container-lowest) 75%
    );
    color: var(--color-secondary-active);
  }
  /* contain : les blasons et icônes de peuple ne doivent pas être rognés */
  .portrait img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .portrait svg {
    width: 48px;
    height: 48px;
  }
  .fiche-nom {
    margin: 0;
    text-align: center;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
  }
  .fiche-epithete {
    margin: calc(-1 * var(--spacing-2)) 0 0;
    text-align: center;
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }
  dl {
    margin: 0;
  }
  .groupe {
    margin: 0;
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    padding: var(--spacing-3) 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
    color: var(--color-secondary);
  }
  .ligne {
    display: grid;
    grid-template-columns: 105px 1fr;
    gap: var(--spacing-3);
    padding: var(--spacing-2) 0;
    border-top: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .ligne dt {
    color: var(--text-muted);
  }
  .ligne dd {
    margin: 0;
    color: var(--text-primary);
  }
  .jauge-head {
    display: flex;
    justify-content: space-between;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
  .jauge-head b {
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-regular);
    color: var(--text-primary);
  }
  .crans {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
  }
  .crans i {
    height: 8px;
    border-radius: 1px;
    background: var(--bg-surface-container-highest);
  }
  .crans i.on {
    background: var(--color-secondary);
  }
  .danger .crans i.on {
    background: var(--color-danger);
  }
  .crans-legende {
    display: flex;
    justify-content: space-between;
    margin: var(--spacing-1) 0 0;
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }
</style>
