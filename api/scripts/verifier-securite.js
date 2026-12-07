// Vérifications de sécurité contre une API locale lancée avec TRUST_PROXY=1 (base de test uniquement).
// Prérequis : comptes de test créés (node scripts/comptes-de-test.js).
// Usage : API_URL=http://localhost:3001 node scripts/verifier-securite.js
// Ce script crée puis supprime ce qu'il utilise (campagnes jetables, session expirée factice).

import { readFileSync } from 'node:fs';
import { pool } from '../src/db.js';

const BASE = process.env.API_URL ?? 'http://localhost:3001';
const MDP = readFileSync(new URL('./comptes-de-test.js', import.meta.url), 'utf8').match(/MOT_DE_PASSE = '([^']+)'/)[1];

let ip = 0;
const nouvelleIp = () => `203.0.113.${++ip}`; // plage réservée à la documentation
async function appel(cookie, methode, chemin, corps, xff = '198.51.100.1') {
  const r = await fetch(BASE + chemin, {
    method: methode,
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': xff, ...(cookie ? { Cookie: cookie } : {}) },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  return {
    status: r.status,
    donnees: await r.json().catch(() => null),
    cookie: r.headers.getSetCookie?.()[0]?.split(';')[0],
  };
}
const connecter = async (pseudo) =>
  (await appel(null, 'POST', '/auth/connexion', { pseudo, password: MDP }, nouvelleIp())).cookie;
const check = (quoi, obtenu, attendu) => {
  console.log(`${obtenu === attendu ? 'OK   ' : 'ÉCHEC'} ${quoi} : ${obtenu} (attendu ${attendu})`);
  if (obtenu !== attendu) process.exitCode = 1;
};

// 1. Limites par visiteur réel (X-Forwarded-For), pas par proxy
const a = nouvelleIp();
let dernier;
for (let i = 0; i < 21; i++)
  dernier = await appel(null, 'POST', '/auth/connexion', { pseudo: 'Personne', password: 'x' }, a);
check('21e connexion ratée du même visiteur', dernier.status, 429);
check(
  'Un autre visiteur n’est pas bloqué',
  (await appel(null, 'POST', '/auth/connexion', { pseudo: 'Personne', password: 'x' }, nouvelleIp())).status,
  401,
);

// 2. Temps de réponse proche, pseudo existant ou non (même coût bcrypt)
const chrono = async (pseudo) => {
  const t = performance.now();
  await appel(null, 'POST', '/auth/connexion', { pseudo, password: 'mauvais-mot-de-passe' }, nouvelleIp());
  return performance.now() - t;
};
const moyenne = async (pseudo) => ((await chrono(pseudo)) + (await chrono(pseudo)) + (await chrono(pseudo))) / 3;
const existant = await moyenne('Joueur_Brom');
const inconnu = await moyenne('Pseudo_Inconnu');
console.log(`      temps moyen : existant ${existant.toFixed(0)} ms, inconnu ${inconnu.toFixed(0)} ms`);
check('Écart de temps sous 30 %', Math.abs(existant - inconnu) / Math.max(existant, inconnu) < 0.3, true);

// 3. Ménage des sessions expirées à la connexion
await pool.query(
  "INSERT INTO sessions (token_hash, user_id, expires_at) SELECT REPEAT('e', 64), id, NOW() - INTERVAL 1 DAY FROM users WHERE pseudo = 'Joueur_Brom'",
);
const [mj, brom] = [await connecter('MJ_Test'), await connecter('Joueur_Brom')];
const [[{ n: expirees }]] = await pool.query("SELECT COUNT(*) AS n FROM sessions WHERE token_hash = REPEAT('e', 64)");
check('Session expirée effacée à la connexion', expirees, 0);

// 4. Quota de campagnes par MJ (créées puis supprimées)
const creees = [];
let refus;
for (let i = 0; i < 25 && !refus; i++) {
  const r = await appel(mj, 'POST', '/campagnes', { nom: `Jetable ${i}` });
  if (r.status === 201) creees.push(r.donnees.id);
  else refus = r.status;
}
check('Création refusée au-delà de 20 campagnes', refus, 403);

// 5. Refuser une invitation
const jetable = creees[0];
await appel(mj, 'POST', `/campagnes/${jetable}/invitations`, { pseudo: 'Joueur_Brom' });
check('Brom refuse l’invitation', (await appel(brom, 'POST', `/campagnes/${jetable}/refuser`)).status, 200);
check('Refuser deux fois', (await appel(brom, 'POST', `/campagnes/${jetable}/refuser`)).status, 404);
check(
  'Campagne absente pour Brom',
  (await appel(brom, 'GET', '/campagnes')).donnees.some((c) => c.id === jetable),
  false,
);
check(
  'Le MJ peut réinviter',
  (await appel(mj, 'POST', `/campagnes/${jetable}/invitations`, { pseudo: 'Joueur_Brom' })).status,
  201,
);

// 6. Pas deux fois la même fiche dans une campagne
await appel(brom, 'POST', `/campagnes/${jetable}/accepter`);
const origine = (await appel(brom, 'GET', '/personnages')).donnees.find((p) => p.nom === 'Brom le Scribe');
check(
  'Première copie',
  (await appel(brom, 'POST', `/campagnes/${jetable}/fiches`, { personnage_id: origine.id })).status,
  201,
);
check(
  'Même fiche une deuxième fois',
  (await appel(brom, 'POST', `/campagnes/${jetable}/fiches`, { personnage_id: origine.id })).status,
  409,
);

// 7. Membres : qui voit quoi, quitter, exclure
const aelys = await connecter('Joueur_Aelys');
const membres = async (qui) => (await appel(qui, 'GET', `/campagnes/${jetable}/membres`)).donnees;
const idDe = async (pseudo) => (await membres(mj)).find((m) => m.pseudo === pseudo).id;
check('Un non-membre ne voit pas la table', (await appel(aelys, 'GET', `/campagnes/${jetable}/membres`)).status, 404);
await appel(mj, 'POST', `/campagnes/${jetable}/invitations`, { pseudo: 'Joueur_Aelys' });
check('Le MJ voit membres et invitations', (await membres(mj)).length, 2);
check('Un joueur ne voit pas les invitations', (await membres(brom)).length, 1);
check(
  'Brom ne peut pas exclure Aelys',
  (await appel(brom, 'DELETE', `/campagnes/${jetable}/membres/${await idDe('Joueur_Aelys')}`)).status,
  404,
);
check(
  'Aelys invitée ne peut pas « quitter »',
  (await appel(aelys, 'DELETE', `/campagnes/${jetable}/membres/${await idDe('Joueur_Aelys')}`)).status,
  404,
);
check(
  'Le MJ annule l’invitation d’Aelys',
  (await appel(mj, 'DELETE', `/campagnes/${jetable}/membres/${await idDe('Joueur_Aelys')}`)).status,
  200,
);
const idBrom = await idDe('Joueur_Brom');
check('Brom quitte la campagne', (await appel(brom, 'DELETE', `/campagnes/${jetable}/membres/${idBrom}`)).status, 200);
check('Ses copies sont parties avec', (await appel(mj, 'GET', `/campagnes/${jetable}/fiches`)).donnees.length, 0);
check('Brom n’a plus accès', (await appel(brom, 'GET', `/campagnes/${jetable}/fiches`)).status, 404);
check('Quitter deux fois', (await appel(brom, 'DELETE', `/campagnes/${jetable}/membres/${idBrom}`)).status, 404);

// 8. Changement de mot de passe (Brom change puis remet le mot de passe de test)
const brom2 = await connecter('Joueur_Brom'); // deuxième appareil
const changer = (qui, actuel, nouveau) => appel(qui, 'PUT', '/auth/mot-de-passe', { actuel, nouveau }, nouvelleIp());
check('Sans connexion', (await changer(null, MDP, 'nouveau-mot-de-passe-1')).status, 401);
check('Mot de passe actuel faux', (await changer(brom, 'faux', 'nouveau-mot-de-passe-1')).status, 403);
check('Nouveau trop court', (await changer(brom, MDP, 'court')).status, 400);
check('Changement accepté', (await changer(brom, MDP, 'nouveau-mot-de-passe-1')).status, 200);
check('Cet appareil reste connecté', (await appel(brom, 'GET', '/auth/moi')).status, 200);
check('L’autre appareil est déconnecté', (await appel(brom2, 'GET', '/auth/moi')).status, 401);
check(
  'Ancien mot de passe refusé',
  (await appel(null, 'POST', '/auth/connexion', { pseudo: 'Joueur_Brom', password: MDP }, nouvelleIp())).status,
  401,
);
check('Remise du mot de passe de test', (await changer(brom, 'nouveau-mot-de-passe-1', MDP)).status, 200);

for (const id of creees) await appel(mj, 'DELETE', `/campagnes/${id}`);
const [[{ n: restantes }]] = await pool.query("SELECT COUNT(*) AS n FROM campaigns WHERE nom LIKE 'Jetable %'");
check('Campagnes jetables nettoyées', restantes, 0);
await pool.end();
