<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { RouterLink } from 'vue-router'
  import { resume, useAventuriers } from '@/entities/aventurier'
  import { listerPersonnages, type PersonnageCompte } from '@/entities/campagne'

  const personnages = ref<PersonnageCompte[]>([])
  const pret = ref(false)
  const { liste } = useAventuriers()

  onMounted(async () => {
    personnages.value = await listerPersonnages().catch(() => [])
    pret.value = true
  })

  // La fiche de ce navigateur qui porte ce nom : on ouvre directement sa fiche et on montre son résumé.
  // shortcut: rapprochement par nom (le lien compte ↔ navigateur n'est pas exposé) ; deux homonymes ouvrent le premier.
  const locale = (p: PersonnageCompte) => liste.value.find((a) => a.nom.trim() === p.nom.trim())
  const meta = (p: PersonnageCompte) => {
    const a = locale(p)
    if (!a) return ''
    const r = resume(a)
    return [r.peuple, `Rang ${r.rang}`, r.principale].filter(Boolean).join(' · ')
  }
</script>

<template>
  <section
    class="panneau carte framed"
    aria-labelledby="t-personnages"
  >
    <h2
      id="t-personnages"
      class="orn-title"
    >
      Mes personnages <span class="nb">{{ personnages.length }}</span>
    </h2>
    <p
      v-if="pret && !personnages.length"
      class="discret"
    >
      Aucun personnage sur votre compte pour le moment. Créez-en un dans
      <RouterLink to="/builder">Mes aventuriers</RouterLink>.
    </p>
    <ul
      v-else
      class="lignes"
    >
      <li
        v-for="p in personnages"
        :key="p.id"
      >
        <RouterLink
          :to="locale(p) ? `/builder/${locale(p)!.id}` : '/builder'"
          class="ligne"
        >
          <span class="texte">
            <span class="nom">{{ p.nom || 'Sans nom' }}</span>
            <span
              v-if="meta(p)"
              class="meta"
              >{{ meta(p) }}</span
            >
          </span>
          <span
            class="aller"
            aria-hidden="true"
          ></span>
        </RouterLink>
      </li>
    </ul>
    <RouterLink
      to="/builder"
      class="pied"
      >Tous mes aventuriers</RouterLink
    >
  </section>
</template>

<style scoped>
  /* Panneau du compte : carte à équerres, lignes réglées entièrement cliquables */
  .panneau {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .panneau h2 {
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-xl);
  }
  .nb {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
  }
  .lignes {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .lignes li + li {
    border-top: 1px solid var(--divider-color);
  }
  .ligne {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 56px;
    padding: var(--spacing-2) var(--spacing-2);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    text-decoration: none;
  }
  .ligne:hover {
    background: var(--state-hover-overlay);
  }
  .texte {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .nom {
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-lg);
    overflow-wrap: anywhere;
  }
  .meta {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  /* Chevron cuivré : la ligne mène quelque part */
  .aller {
    flex: none;
    width: 8px;
    height: 8px;
    margin-right: var(--spacing-2);
    border-top: 2px solid var(--text-link);
    border-right: 2px solid var(--text-link);
    transform: rotate(45deg);
    transition: transform var(--transition-fast);
  }
  .ligne:hover .aller {
    transform: translateX(3px) rotate(45deg);
  }
  .pied {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-top: auto;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .pied::after {
    content: '→';
    margin-left: var(--spacing-1);
  }
  .pied:hover {
    color: var(--text-link-hover);
  }
  .discret {
    margin: 0;
    color: var(--text-secondary);
  }
  .discret a {
    color: var(--text-link);
    text-underline-offset: 3px;
  }
</style>
