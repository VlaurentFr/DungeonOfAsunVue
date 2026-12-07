import { Router } from 'express';
import { pool } from './db.js';
import { exigerConnexion } from './auth.js';

export const router = Router();

// shortcut: quota fixe par compte, sans verrou : une création simultanée peut le dépasser d'une unité, à relever si besoin
const MAX_PERSONNAGES = 30;

export function valideFiche({ nom, data }) {
  if (typeof nom !== 'string' || nom.trim().length < 1 || nom.trim().length > 100) {
    return 'Nom invalide : 1 à 100 caractères.';
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Données de fiche invalides.';
  return null;
}

// MariaDB renvoie le JSON sous forme de texte, MySQL 8 sous forme d'objet.
const lireData = (data) => (typeof data === 'string' ? JSON.parse(data) : data);

// Toutes les routes exigent une connexion, et chaque requête filtre sur owner_id :
// un personnage d'un autre joueur répond 404, sans révéler son existence.
router.use(exigerConnexion);

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nom, version, updated_at FROM characters WHERE owner_id = ? ORDER BY updated_at DESC',
      [req.user.id],
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { nom, data } = req.body ?? {};
    const erreur = valideFiche({ nom, data });
    if (erreur) return res.status(400).json({ erreur });

    const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM characters WHERE owner_id = ?', [req.user.id]);
    if (n >= MAX_PERSONNAGES)
      return res.status(403).json({ erreur: `Limite de ${MAX_PERSONNAGES} personnages atteinte.` });

    const [resultat] = await pool.query('INSERT INTO characters (owner_id, nom, data) VALUES (?, ?, ?)', [
      req.user.id,
      nom.trim(),
      JSON.stringify(data),
    ]);
    res.status(201).json({ id: resultat.insertId, nom: nom.trim(), version: 1 });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT id, nom, version, data FROM characters WHERE id = ? AND owner_id = ?', [
      req.params.id,
      req.user.id,
    ]);
    if (!rows.length) return res.status(404).json({ erreur: 'Personnage introuvable.' });
    res.json({ ...rows[0], data: lireData(rows[0].data) });
  } catch (err) {
    next(err);
  }
});

// Modification avec contrôle de version : le client envoie la version qu'il a lue.
// Si quelqu'un (le joueur, depuis un autre onglet) a modifié la fiche entre-temps, réponse 409.
router.put('/:id', async (req, res, next) => {
  try {
    const { nom, data, version } = req.body ?? {};
    const erreur = valideFiche({ nom, data });
    if (erreur) return res.status(400).json({ erreur });
    if (!Number.isInteger(version)) return res.status(400).json({ erreur: 'Version manquante.' });

    const [resultat] = await pool.query(
      'UPDATE characters SET nom = ?, data = ?, version = version + 1 WHERE id = ? AND owner_id = ? AND version = ?',
      [nom.trim(), JSON.stringify(data), req.params.id, req.user.id, version],
    );
    if (resultat.affectedRows) return res.json({ id: Number(req.params.id), version: version + 1 });

    const [existe] = await pool.query('SELECT 1 FROM characters WHERE id = ? AND owner_id = ?', [
      req.params.id,
      req.user.id,
    ]);
    if (!existe.length) return res.status(404).json({ erreur: 'Personnage introuvable.' });
    res.status(409).json({ erreur: 'Cette fiche a été modifiée ailleurs. Rechargez-la avant de sauvegarder.' });
  } catch (err) {
    next(err);
  }
});

// Supprimer sa fiche d'origine ne touche pas aux copies en campagne (le lien est simplement retiré).
router.delete('/:id', async (req, res, next) => {
  try {
    const [resultat] = await pool.query('DELETE FROM characters WHERE id = ? AND owner_id = ?', [
      req.params.id,
      req.user.id,
    ]);
    if (!resultat.affectedRows) return res.status(404).json({ erreur: 'Personnage introuvable.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
