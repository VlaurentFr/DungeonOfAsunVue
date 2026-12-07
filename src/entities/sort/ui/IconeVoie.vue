<script setup lang="ts">
  // Pictogramme d'une voie élémentaire ; losange pour les autres voies
  withDefaults(defineProps<{ voie: string; taille?: number }>(), { taille: 20 })

  const TRACES: Record<string, string> = {
    Feu: 'M12 2.5c.8 3.6 5 5.6 5 10.5a5 5 0 0 1-10 0c0-2.6 1.6-3.8 2-5.6 1 1 1.8 2.2 1.8 3.6 1-1.8 1.6-4.6 1.2-8.5z',
    Eau: 'M12 3l5.6 8.2A6.4 6.4 0 1 1 6.4 11.2z',
    Air: 'M3 8.5h10.5a2.8 2.8 0 1 0-2.8-2.8M3 12.5h15a3 3 0 1 1-3 3M3 16.5h7',
    Terre: 'M2.5 19.5l6.5-12 4 6.5 2.8-3.8 5.7 9.3z',
    Foudre: 'M13.5 2.5L5 13.5h6.2l-1.2 8 8.5-11.2h-6.3z',
    Druidyque: 'M5 19.5C5 10 10.5 4.5 20 4.5c0 9.5-5.5 15-15 15zM5 19.5l8.5-8.5',
    Glace: 'M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4l2.5 2 2.5-2M9.5 20l2.5-2 2.5 2',
    Poison:
      'M12 3.5a7 7 0 0 0-4 12.7v3.3h8v-3.3A7 7 0 0 0 12 3.5zM9.3 11.3h.01M14.7 11.3h.01M10.5 19.5v-2M13.5 19.5v-2'
  }
  // Voies occultes : œil, soleil, étoile
  TRACES['Voie Noire & Nécromancie'] =
    'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5z'
  TRACES['Voie Céleste'] =
    'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8'
  TRACES['Voie Stellaire'] = 'M12 3l2.6 5.6 6.1.7-4.5 4.1 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.1 6.1-.7z'
  // Écoles martiales : marteau, hache, rapière, bouclier, tourbillon, poing, dague, arc
  Object.assign(TRACES, {
    Impact: 'M5 20l8-8M9.5 4.5l6-1.5 3 3-1.5 6z',
    Berserker: 'M5 20L15 7M12 4.5c4-1 7.5 2.5 6.5 6.5-2.5.5-5-1-6.5-3z',
    Tactique: 'M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z',
    Finesse: 'M4 20L17 7M17 7l3-3M14 4.5l5.5 5.5M6.5 14.5l3 3',
    'Danse de combat': 'M12 12a1 1 0 0 1 2 0a3 3 0 0 1-6 0a5 5 0 0 1 10 0a7 7 0 0 1-14 0',
    'Arts Martiaux':
      'M7 11V8a1.5 1.5 0 0 1 3 0v2M10 10V7a1.5 1.5 0 0 1 3 0v3M13 10V8a1.5 1.5 0 0 1 3 0v4M7 11v3a5 5 0 0 0 5 5h.5a4.5 4.5 0 0 0 4.5-4.5V12',
    Assassinat: 'M12 2.5l1.5 11h-3zM8 13.5h8M12 13.5v7',
    Archerie: 'M6 3.5c7 1 12.5 6.5 14.5 14.5M6 3.5L20.5 18M4 20l9-9M4 20h4M4 20v-4'
  })
  const LOSANGE = 'M12 4l7 8-7 8-7-8z'
</script>

<template>
  <svg
    :width="taille"
    :height="taille"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="TRACES[voie] ?? LOSANGE" />
  </svg>
</template>
