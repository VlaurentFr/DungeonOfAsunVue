import { Router } from 'express';
import { pool } from './db.js';
import { exigerConnexion } from './auth.js';
import { valideFiche } from './personnages.js';

export const router = Router();

// Toutes les routes exigent une connexion. Une campagne qu'on ne peut pas voir répond 404, sans révéler qu'elle existe.
router.use(exigerConnexion);

const lireData = (data) => (typeof data === 'string' ? JSON.parse(data) : data);

// Quotas contre le remplissage de la base et le spam d'invitations.
// shortcut: comptés sans verrou, deux requêtes simultanées peuvent dépasser d'une unité ; à verrouiller si besoin
const MAX_CAMPAGNES = 20; // campagnes menées par un même MJ
const MAX_JOUEURS = 30; // joueurs et invitations en attente dans une campagne
const MAX_COPIES = 10; // copies d'un même joueur dans une campagne

// Résumé public envoyé par le propriétaire : rang (lettre) et deux entiers, rien d'autre de la fiche.
export function valideResume(resume) {
  const entier = (v) => Number.isInteger(v) && v >= -999 && v <= 9999;
  if (!resume || typeof resume !== 'object' || Array.isArray(resume)) return null;
  const { rang, pv, pa } = resume;
  return typeof rang === 'string' && /^[A-Z]{1,3}$/.test(rang) && entier(pv) && entier(pa) ? { rang, pv, pa } : null;
}

// Vue d'une copie de fiche : complète pour le MJ et son propriétaire,
// réduite (pseudo, nom, résumé public) pour les autres joueurs.
export function vueFiche(copie, role, userId) {
  const reduite = { id: copie.id, pseudo: copie.pseudo, nom: copie.nom, resume: lireData(copie.resume) ?? null };
  if (role !== 'mj' && copie.owner_id !== userId) return reduite;
  return { ...reduite, base_version: copie.base_version, data: lireData(copie.data) };
}

// Rôle dans une campagne : 'mj', 'membre', ou null (campagne absente, ou pas membre accepté).
async function roleDans(campagneId, userId) {
  const [rows] = await pool.query(
    `SELECT c.mj_id, m.statut FROM campaigns c
     LEFT JOIN campaign_members m ON m.campaign_id = c.id AND m.user_id = ?
     WHERE c.id = ?`,
    [userId, campagneId],
  );
  if (!rows.length) return null;
  if (rows[0].mj_id === userId) return 'mj';
  return rows[0].statut === 'membre' ? 'membre' : null;
}

router.post('/', async (req, res, next) => {
  try {
    const nom = String(req.body?.nom ?? '').trim();
    if (nom.length < 1 || nom.length > 100) {
      return res.status(400).json({ erreur: 'Nom de campagne invalide : 1 à 100 caractères.' });
    }
    const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM campaigns WHERE mj_id = ?', [req.user.id]);
    if (n >= MAX_CAMPAGNES) {
      return res.status(403).json({ erreur: `Limite de ${MAX_CAMPAGNES} campagnes menées atteinte.` });
    }
    const [resultat] = await pool.query('INSERT INTO campaigns (mj_id, nom) VALUES (?, ?)', [req.user.id, nom]);
    res.status(201).json({ id: resultat.insertId, nom });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.nom, c.mj_id, m.statut FROM campaigns c
       LEFT JOIN campaign_members m ON m.campaign_id = c.id AND m.user_id = ?
       WHERE c.mj_id = ? OR m.user_id IS NOT NULL`,
      [req.user.id, req.user.id],
    );
    res.json(
      rows.map((r) => ({
        id: r.id,
        nom: r.nom,
        role: r.mj_id === req.user.id ? 'mj' : r.statut === 'membre' ? 'membre' : 'invitation',
      })),
    );
  } catch (err) {
    next(err);
  }
});

// Seul le MJ supprime sa campagne. Invitations, membres et copies partent avec (ON DELETE CASCADE) ;
// les fiches d'origine des joueurs ne sont pas touchées.
router.delete('/:id', async (req, res, next) => {
  try {
    const [resultat] = await pool.query('DELETE FROM campaigns WHERE id = ? AND mj_id = ?', [
      req.params.id,
      req.user.id,
    ]);
    if (!resultat.affectedRows) return res.status(404).json({ erreur: 'Campagne introuvable.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Seul le MJ invite, par pseudo. Le joueur doit accepter : rien ne lui est affiché avant.
router.post('/:id/invitations', async (req, res, next) => {
  try {
    const [campagne] = await pool.query('SELECT mj_id FROM campaigns WHERE id = ?', [req.params.id]);
    if (!campagne.length || campagne[0].mj_id !== req.user.id)
      return res.status(404).json({ erreur: 'Campagne introuvable.' });

    const [joueurs] = await pool.query('SELECT id FROM users WHERE pseudo = ?', [String(req.body?.pseudo ?? '')]);
    if (!joueurs.length) return res.status(404).json({ erreur: 'Joueur introuvable.' });
    if (joueurs[0].id === req.user.id) return res.status(400).json({ erreur: 'Vous êtes déjà le MJ.' });
    const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM campaign_members WHERE campaign_id = ?', [
      req.params.id,
    ]);
    if (n >= MAX_JOUEURS) {
      return res.status(403).json({ erreur: `Limite de ${MAX_JOUEURS} joueurs et invitations atteinte.` });
    }

    await pool.query('INSERT INTO campaign_members (campaign_id, user_id) VALUES (?, ?)', [
      req.params.id,
      joueurs[0].id,
    ]);
    res.status(201).json({ ok: true });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erreur: 'Ce joueur est déjà invité ou membre.' });
    next(err);
  }
});

router.post('/:id/accepter', async (req, res, next) => {
  try {
    const [resultat] = await pool.query(
      "UPDATE campaign_members SET statut = 'membre' WHERE campaign_id = ? AND user_id = ? AND statut = 'invitation'",
      [req.params.id, req.user.id],
    );
    if (!resultat.affectedRows) return res.status(404).json({ erreur: 'Invitation introuvable.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Refuser une invitation : elle disparaît, le MJ pourra réinviter (dans la limite de MAX_JOUEURS).
router.post('/:id/refuser', async (req, res, next) => {
  try {
    const [resultat] = await pool.query(
      "DELETE FROM campaign_members WHERE campaign_id = ? AND user_id = ? AND statut = 'invitation'",
      [req.params.id, req.user.id],
    );
    if (!resultat.affectedRows) return res.status(404).json({ erreur: 'Invitation introuvable.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Joueurs de la table. Le MJ voit aussi les invitations en attente ; un joueur ne voit que les membres.
router.get('/:id/membres', async (req, res, next) => {
  try {
    const role = await roleDans(req.params.id, req.user.id);
    if (!role) return res.status(404).json({ erreur: 'Campagne introuvable.' });
    const [membres] = await pool.query(
      `SELECT u.id, u.pseudo, m.statut FROM campaign_members m JOIN users u ON u.id = m.user_id
       WHERE m.campaign_id = ? AND (m.statut = 'membre' OR ?) ORDER BY m.joined_at`,
      [req.params.id, role === 'mj'],
    );
    res.json(membres);
  } catch (err) {
    next(err);
  }
});

// Un joueur quitte la table (uid = lui-même), ou le MJ exclut un joueur / annule une invitation.
// Les copies de ce joueur dans la campagne partent avec ; ses fiches d'origine ne sont pas touchées.
router.delete('/:id/membres/:uid', async (req, res, next) => {
  try {
    const role = await roleDans(req.params.id, req.user.id);
    const uid = Number(req.params.uid);
    const quitter = role === 'membre' && uid === req.user.id;
    const exclure = role === 'mj' && uid !== req.user.id;
    if (!quitter && !exclure) return res.status(404).json({ erreur: 'Campagne introuvable.' });

    const [resultat] = await pool.query('DELETE FROM campaign_members WHERE campaign_id = ? AND user_id = ?', [
      req.params.id,
      uid,
    ]);
    if (!resultat.affectedRows) return res.status(404).json({ erreur: 'Joueur introuvable.' });
    await pool.query('DELETE FROM campaign_characters WHERE campaign_id = ? AND owner_id = ?', [req.params.id, uid]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Copie de ma fiche d'origine dans la campagne. La copie est indépendante : aucune synchro automatique.
router.post('/:id/fiches', async (req, res, next) => {
  try {
    if ((await roleDans(req.params.id, req.user.id)) !== 'membre') {
      return res.status(404).json({ erreur: 'Campagne introuvable.' });
    }
    const [origines] = await pool.query('SELECT nom, version, data FROM characters WHERE id = ? AND owner_id = ?', [
      req.body?.personnage_id,
      req.user.id,
    ]);
    if (!origines.length) return res.status(404).json({ erreur: 'Personnage introuvable.' });
    const origine = origines[0];

    const [deja] = await pool.query(
      'SELECT source_character_id FROM campaign_characters WHERE campaign_id = ? AND owner_id = ?',
      [req.params.id, req.user.id],
    );
    if (deja.some((c) => c.source_character_id === Number(req.body.personnage_id))) {
      return res.status(409).json({ erreur: 'Cette fiche est déjà dans la campagne.' });
    }
    if (deja.length >= MAX_COPIES) {
      return res.status(403).json({ erreur: `Limite de ${MAX_COPIES} fiches par joueur dans une campagne.` });
    }

    const [resultat] = await pool.query(
      `INSERT INTO campaign_characters (campaign_id, owner_id, source_character_id, base_version, nom, data)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.params.id,
        req.user.id,
        req.body.personnage_id,
        origine.version,
        origine.nom,
        JSON.stringify(lireData(origine.data)),
      ],
    );
    res.status(201).json({ id: resultat.insertId });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/fiches', async (req, res, next) => {
  try {
    const role = await roleDans(req.params.id, req.user.id);
    if (!role) return res.status(404).json({ erreur: 'Campagne introuvable.' });
    const [copies] = await pool.query(
      `SELECT cc.id, cc.owner_id, cc.nom, cc.base_version, cc.data, cc.resume, u.pseudo
       FROM campaign_characters cc JOIN users u ON u.id = cc.owner_id
       WHERE cc.campaign_id = ?`,
      [req.params.id],
    );
    res.json(copies.map((c) => vueFiche(c, role, req.user.id)));
  } catch (err) {
    next(err);
  }
});

// Modification de MA copie en campagne (les autres joueurs ne peuvent pas la modifier).
router.put('/:id/fiches/:fid', async (req, res, next) => {
  try {
    const [copies] = await pool.query(
      'SELECT nom FROM campaign_characters WHERE id = ? AND campaign_id = ? AND owner_id = ?',
      [req.params.fid, req.params.id, req.user.id],
    );
    if (!copies.length) return res.status(404).json({ erreur: 'Fiche introuvable.' });
    const erreur = valideFiche({ nom: copies[0].nom, data: req.body?.data });
    if (erreur) return res.status(400).json({ erreur });
    // Résumé public facultatif ; absent, l'ancien est gardé
    const resume = req.body.resume === undefined ? undefined : valideResume(req.body.resume);
    if (resume === null) return res.status(400).json({ erreur: 'Résumé invalide.' });

    await pool.query('UPDATE campaign_characters SET data = ?, resume = COALESCE(?, resume) WHERE id = ?', [
      JSON.stringify(req.body.data),
      resume ? JSON.stringify(resume) : null,
      req.params.fid,
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Retirer une copie de la campagne : son propriétaire ou le MJ. La fiche d'origine n'est pas touchée.
router.delete('/:id/fiches/:fid', async (req, res, next) => {
  try {
    const role = await roleDans(req.params.id, req.user.id);
    if (!role) return res.status(404).json({ erreur: 'Campagne introuvable.' });
    const [resultat] = await pool.query(
      'DELETE FROM campaign_characters WHERE id = ? AND campaign_id = ? AND (owner_id = ? OR ?)',
      [req.params.fid, req.params.id, req.user.id, role === 'mj'],
    );
    if (!resultat.affectedRows) return res.status(404).json({ erreur: 'Fiche introuvable.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Action volontaire du joueur : reporter sa copie sur sa fiche d'origine.
// Refusé si l'origine a changé depuis la copie : la réponse contient l'origine pour que le front affiche l'aperçu.
router.post('/:id/fiches/:fid/reporter', async (req, res, next) => {
  try {
    const [copies] = await pool.query(
      `SELECT cc.nom, cc.data, cc.base_version, cc.source_character_id,
              c.version AS origine_version, c.data AS origine_data
       FROM campaign_characters cc LEFT JOIN characters c ON c.id = cc.source_character_id
       WHERE cc.id = ? AND cc.campaign_id = ? AND cc.owner_id = ?`,
      [req.params.fid, req.params.id, req.user.id],
    );
    const copie = copies[0];
    if (!copie) return res.status(404).json({ erreur: 'Fiche introuvable.' });
    if (copie.source_character_id === null) {
      return res.status(409).json({ erreur: "La fiche d'origine n'existe plus." });
    }
    // forcer : le joueur a vu les différences et choisit d'écraser l'origine (version actuelle)
    const forcer = req.body?.forcer === true;
    if (!forcer && copie.origine_version !== copie.base_version) {
      return res.status(409).json({
        erreur: "La fiche d'origine a changé depuis la copie.",
        version_origine: copie.origine_version,
        origine: lireData(copie.origine_data),
      });
    }

    // Mise à jour conditionnelle : échoue si la fiche d'origine a bougé entre-temps.
    const attendue = forcer ? copie.origine_version : copie.base_version;
    const [resultat] = await pool.query(
      'UPDATE characters SET nom = ?, data = ?, version = version + 1 WHERE id = ? AND owner_id = ? AND version = ?',
      [copie.nom, JSON.stringify(lireData(copie.data)), copie.source_character_id, req.user.id, attendue],
    );
    if (!resultat.affectedRows) {
      return res.status(409).json({ erreur: "La fiche d'origine vient d'être modifiée. Rechargez la page." });
    }
    const nouvelleVersion = attendue + 1;
    await pool.query('UPDATE campaign_characters SET base_version = ? WHERE id = ?', [nouvelleVersion, req.params.fid]);
    res.json({ version: nouvelleVersion });
  } catch (err) {
    next(err);
  }
});

// Reprendre la version d'origine : la copie est remplacée par la fiche d'origine (les modifications de la copie sont perdues).
router.post('/:id/fiches/:fid/actualiser', async (req, res, next) => {
  try {
    const [copies] = await pool.query(
      `SELECT cc.source_character_id, c.nom, c.data, c.version AS origine_version
       FROM campaign_characters cc
       LEFT JOIN characters c ON c.id = cc.source_character_id AND c.owner_id = cc.owner_id
       WHERE cc.id = ? AND cc.campaign_id = ? AND cc.owner_id = ?`,
      [req.params.fid, req.params.id, req.user.id],
    );
    const copie = copies[0];
    if (!copie) return res.status(404).json({ erreur: 'Fiche introuvable.' });
    if (copie.source_character_id === null) {
      return res.status(409).json({ erreur: "La fiche d'origine n'existe plus." });
    }

    const data = lireData(copie.data);
    await pool.query('UPDATE campaign_characters SET nom = ?, data = ?, base_version = ? WHERE id = ?', [
      copie.nom,
      JSON.stringify(data),
      copie.origine_version,
      req.params.fid,
    ]);
    res.json({ data, version: copie.origine_version });
  } catch (err) {
    next(err);
  }
});
