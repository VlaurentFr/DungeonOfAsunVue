<script setup lang="ts">
  // Textes légaux. Éditeur particulier non professionnel : identité confiée à l'hébergeur (LCEN art. 6-III-2).
  import { computed } from 'vue'
  type Section = { titre: string; paragraphes: string[] }
  type Document = { sur: string; titre: string; intro: string; sections: Section[] }

  const DOCUMENTS: Record<'mentions' | 'confidentialite' | 'cgu', Document> = {
    mentions: {
      sur: 'Informations légales',
      titre: 'Mentions légales',
      intro: 'Qui édite ce site et qui l’héberge.',
      sections: [
        {
          titre: 'Éditeur du site',
          paragraphes: [
            'Dungeon of Asun est un site personnel et non commercial, édité par l’auteur de Dungeon of Asun, à titre de particulier.',
            'Conformément à l’article 6, III, 2 de la loi du 21 juin 2004 pour la confiance dans l’économie numérique, l’éditeur a choisi de rester anonyme : son identité a été communiquée à l’hébergeur.',
            'Contact : contact@dungeonofasun.fr.'
          ]
        },
        {
          titre: 'Hébergement',
          paragraphes: [
            'Le site et l’API du compte joueur sont hébergés en France par O2switch, SARL, Chemin des Pardiaux, 63000 Clermont-Ferrand. Téléphone : 04 44 44 60 40. Site : o2switch.fr.'
          ]
        },
        {
          titre: 'Contenus',
          paragraphes: [
            'Les textes, règles et illustrations de Dungeon of Asun sont protégés par le droit d’auteur. Toute reproduction sans accord de l’auteur est interdite.',
            'Les polices Cinzel et Inter sont distribuées sous licence SIL Open Font License ; les icônes Font Awesome Free sous licence CC BY 4.0.'
          ]
        }
      ]
    },
    confidentialite: {
      sur: 'Vos données',
      titre: 'Politique de confidentialité',
      intro: 'Ce que nous recueillons, pourquoi, et comment vous pouvez agir dessus.',
      sections: [
        {
          titre: 'Responsable du traitement',
          paragraphes: [
            'L’auteur de Dungeon of Asun, éditeur du site, joignable à contact@dungeonofasun.fr.'
          ]
        },
        {
          titre: 'Données recueillies',
          paragraphes: [
            'Votre pseudo, la date de création de votre compte, et votre mot de passe. Le mot de passe n’est jamais conservé en clair : seul un hachage irréversible est stocké.',
            'Les fiches de personnages et les campagnes que vous créez ou rejoignez.',
            'Une session de connexion, le temps de rester connecté, pour garder votre accès.',
            'Votre adresse IP, le temps d’une requête, pour limiter les tentatives répétées de connexion ou d’inscription. Elle n’est pas enregistrée en base.'
          ]
        },
        {
          titre: 'Pourquoi',
          paragraphes: [
            'Faire fonctionner votre compte, sauvegarder vos fiches, permettre aux maîtres de jeu d’inviter leurs joueurs et protéger les comptes contre les attaques.'
          ]
        },
        {
          titre: 'Cookies',
          paragraphes: [
            'Un seul cookie est utilisé : celui de la session de connexion, indispensable au fonctionnement du compte. Il n’y a ni cookie publicitaire, ni outil de mesure d’audience : aucun bandeau de consentement n’est donc nécessaire.',
            'Le site garde aussi dans votre navigateur (stockage local) vos marque-pages, votre progression de lecture, les secrets révélés, la séance de maître de jeu en cours et vos fiches de personnages. Ces données restent sur votre appareil, sauf vos fiches, envoyées sur votre compte si vous vous connectez. Vider les données du site dans votre navigateur les efface.',
            'Polices et icônes sont servies par le site lui-même : aucune requête n’est envoyée à un service tiers pendant votre visite.'
          ]
        },
        {
          titre: 'Qui voit quoi',
          paragraphes: [
            'Vos fiches restent privées. Dans une campagne, le maître de jeu voit la fiche complète de chaque joueur ; les autres joueurs ne voient que le nom du personnage et son propriétaire.',
            'Aucune donnée n’est vendue ni transmise à des tiers. Les données sont stockées en France, chez l’hébergeur O2switch.'
          ]
        },
        {
          titre: 'Durée de conservation',
          paragraphes: [
            'Vos données sont conservées tant que votre compte existe. Une session expire au bout de 30 jours. Vous pouvez supprimer votre compte à tout moment depuis « Mon compte » : la suppression est immédiate et définitive.'
          ]
        },
        {
          titre: 'Vos droits',
          paragraphes: [
            'Vous pouvez demander l’accès à vos données, leur rectification, leur effacement ou leur copie, et vous opposer à leur traitement, en écrivant à contact@dungeonofasun.fr. Vous pouvez aussi saisir la CNIL (cnil.fr).'
          ]
        }
      ]
    },
    cgu: {
      sur: 'Conditions d’utilisation',
      titre: 'Conditions générales d’utilisation',
      intro: 'Les règles du compte joueur. En créant un compte, vous les acceptez.',
      sections: [
        {
          titre: 'Objet',
          paragraphes: [
            'Le compte joueur permet de créer, sauvegarder et partager des fiches de personnages et des campagnes de Dungeon of Asun. Le service est gratuit.'
          ]
        },
        {
          titre: 'Inscription',
          paragraphes: [
            'Un compte correspond à une seule personne. Le pseudo ne doit pas usurper un tiers ni être injurieux. Vous êtes responsable de la confidentialité de votre mot de passe.'
          ]
        },
        {
          titre: 'Contenus',
          paragraphes: [
            'Vous êtes responsable de ce que vous saisissez dans vos fiches et vos campagnes. Les contenus illicites, haineux ou portant atteinte à la vie privée d’autrui sont interdits.'
          ]
        },
        {
          titre: 'Disponibilité',
          paragraphes: [
            'Le service est fourni en l’état. Il peut être interrompu pour maintenance ou évolution ; tout changement majeur sera annoncé sur le site.'
          ]
        },
        {
          titre: 'Suppression',
          paragraphes: [
            'Vous pouvez supprimer votre compte à tout moment depuis « Mon compte ». Cette suppression efface vos fiches et vos campagnes, sans retour possible.'
          ]
        },
        {
          titre: 'Droit applicable',
          paragraphes: [
            'Les présentes conditions sont soumises au droit français. Dernière mise à jour : 13 décembre 2026.'
          ]
        }
      ]
    }
  }

  const props = defineProps<{ document: keyof typeof DOCUMENTS }>()
  // Computed : les routes légales partagent ce composant, l'instance est réutilisée au changement de page
  const doc = computed(() => DOCUMENTS[props.document])
</script>

<template>
  <article class="legal">
    <header>
      <p class="sur-titre">{{ doc.sur }}</p>
      <h1 class="orn-title page-title">{{ doc.titre }}</h1>
      <p class="page-intro">{{ doc.intro }}</p>
    </header>

    <section
      v-for="s in doc.sections"
      :key="s.titre"
      class="bloc"
    >
      <h2 class="titre-bloc">{{ s.titre }}</h2>
      <p
        v-for="(p, i) in s.paragraphes"
        :key="i"
      >
        {{ p }}
      </p>
    </section>
  </article>
</template>

<style scoped>
  .legal {
    width: 100%;
    max-width: 760px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-8);
    padding-bottom: var(--spacing-16);
  }
  .sur-titre {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .page-title {
    margin: 0;
    font-size: var(--font-size-4xl);
  }
  .page-intro {
    margin: var(--spacing-3) 0 0;
    color: var(--text-secondary);
  }
  .bloc {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .titre-bloc {
    margin: 0;
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-semibold);
    font-size: var(--font-size-2xl);
  }
  .bloc p {
    margin: 0;
    color: var(--text-secondary);
  }
</style>
