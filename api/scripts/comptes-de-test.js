// Comptes de test : un MJ, deux joueurs, une campagne avec une fiche par joueur.
// Passe par l'API locale (npm start), donc teste aussi les routes. À lancer sur la base de test uniquement.
// Usage : node scripts/comptes-de-test.js   (relançable : crée ce qui manque, répare les fiches incomplètes)

const BASE = process.env.API_URL ?? 'http://localhost:3000';
// Mot de passe de test, à ne jamais réutiliser ailleurs.
const MOT_DE_PASSE = 'test-campagne-local-2026';
const NOM_CAMPAGNE = 'Campagne de test';
const MJ = 'MJ_Test';
const PERSONNAGES = { Joueur_Aelys: 'Aelys la Lame', Joueur_Brom: 'Brom le Scribe' };

// Le front ignore une fiche sans « attributs » (normaliser) : chaque fiche de test en a une.
const fiche = (nom) => ({ nom, acte: null, attributs: { for: 2, agi: 2, int: 2, cha: 2 } });

async function appel(cookie, methode, chemin, corps) {
  const r = await fetch(BASE + chemin, {
    method: methode,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  const donnees = await r.json().catch(() => null);
  const cookie_recu = r.headers.getSetCookie?.()[0]?.split(';')[0] ?? null;
  return { status: r.status, donnees, cookie: cookie_recu };
}

// Connecte le compte, ou le crée s'il n'existe pas encore.
async function connecter(pseudo) {
  let r = await appel(null, 'POST', '/auth/connexion', { pseudo, password: MOT_DE_PASSE });
  if (r.status === 401) {
    const inscription = await appel(null, 'POST', '/auth/inscription', {
      pseudo,
      password: MOT_DE_PASSE,
      site_web: '',
    });
    if (inscription.status >= 300) throw new Error(`Inscription de ${pseudo} refusée (${inscription.status}).`);
    r = await appel(null, 'POST', '/auth/connexion', { pseudo, password: MOT_DE_PASSE });
  }
  if (!r.cookie) throw new Error(`Connexion de ${pseudo} impossible (${r.status}).`);
  return r.cookie;
}

const verifier = (r, quoi) => {
  if (r.status >= 300) throw new Error(`${quoi} a échoué (${r.status}) : ${JSON.stringify(r.donnees)}`);
  return r.donnees;
};

const mj = await connecter(MJ);
const joueurs = {};
for (const p of Object.keys(PERSONNAGES)) joueurs[p] = await connecter(p);

// Campagne : créée une seule fois
const campagnes = verifier(await appel(mj, 'GET', '/campagnes'), 'Liste des campagnes');
let id = campagnes.find((c) => c.nom === NOM_CAMPAGNE && c.role === 'mj')?.id;
if (!id) id = verifier(await appel(mj, 'POST', '/campagnes', { nom: NOM_CAMPAGNE }), 'Création de la campagne').id;

// Invitations et acceptations ; une invitation déjà faite répond en erreur, ce qui est ignoré
for (const p of Object.keys(PERSONNAGES)) {
  await appel(mj, 'POST', `/campagnes/${id}/invitations`, { pseudo: p });
  await appel(joueurs[p], 'POST', `/campagnes/${id}/accepter`);
}

for (const [p, nom] of Object.entries(PERSONNAGES)) {
  const cookie = joueurs[p];

  // 1. La fiche d'origine sur le compte du joueur (créée, ou réparée si elle est incomplète)
  const liste = verifier(await appel(cookie, 'GET', '/personnages'), `Fiches de ${p}`);
  let origine = liste.find((x) => x.nom === nom);
  if (!origine) {
    origine = verifier(await appel(cookie, 'POST', '/personnages', { nom, data: fiche(nom) }), `Création de ${p}`);
  } else {
    const detail = verifier(await appel(cookie, 'GET', `/personnages/${origine.id}`), `Lecture de ${p}`);
    if (!detail.data?.attributs) {
      verifier(
        await appel(cookie, 'PUT', `/personnages/${origine.id}`, { nom, data: fiche(nom), version: origine.version }),
        `Réparation de ${p}`,
      );
    }
  }

  // 2. Sa copie dans la campagne (créée, ou réparée si elle est incomplète)
  const copie = verifier(await appel(mj, 'GET', `/campagnes/${id}/fiches`), 'Liste des fiches').find(
    (f) => f.pseudo === p,
  );
  if (!copie) {
    verifier(
      await appel(cookie, 'POST', `/campagnes/${id}/fiches`, { personnage_id: origine.id }),
      `Ajout de la fiche de ${p} à la campagne`,
    );
  } else if (!copie.data?.attributs) {
    verifier(
      await appel(cookie, 'PUT', `/campagnes/${id}/fiches/${copie.id}`, { data: fiche(nom) }),
      `Réparation de la copie de ${p}`,
    );
  }
}

console.log(`Campagne « ${NOM_CAMPAGNE} » prête (id ${id}).`);
console.log(`Comptes : ${MJ} (MJ), ${Object.keys(PERSONNAGES).join(', ')} (joueurs).`);
console.log('Mot de passe : défini dans scripts/comptes-de-test.js (constante MOT_DE_PASSE).');
