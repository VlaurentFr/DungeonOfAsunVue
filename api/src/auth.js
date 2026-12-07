import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { pool } from './db.js';

export const router = Router();

const COOKIE = 'session';
const DUREE_MS = 30 * 24 * 3600 * 1000;
const PSEUDO = /^[A-Za-z0-9_-]{3,24}$/;
// Coût bcrypt des mots de passe. Le hash factice utilise le même : la connexion prend le même temps,
// que le pseudo existe ou non.
const COUT_BCRYPT = 12;
const HASH_FACTICE = bcrypt.hashSync('mot-de-passe-factice', COUT_BCRYPT);

const hash = (jeton) => crypto.createHash('sha256').update(jeton).digest('hex');

export function valideMotDePasse(password) {
  if (typeof password !== 'string' || password.length < 10 || password.length > 200) {
    return 'Mot de passe invalide : entre 10 et 200 caractères.';
  }
  return null;
}

export function valideInscription({ pseudo, password }) {
  if (typeof pseudo !== 'string' || !PSEUDO.test(pseudo)) {
    return 'Pseudo invalide : 3 à 24 caractères (lettres, chiffres, _ ou -).';
  }
  return valideMotDePasse(password);
}

async function creerSession(res, userId) {
  // Ménage à chaque connexion : les sessions expirées ne servent plus à rien
  await pool.query('DELETE FROM sessions WHERE expires_at <= NOW()');
  const jeton = crypto.randomBytes(32).toString('base64url');
  // Date d'expiration calculée par la base : pas de décalage de fuseau entre Node et MySQL.
  await pool.query(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))',
    [hash(jeton), userId],
  );
  res.cookie(COOKIE, jeton, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: DUREE_MS,
  });
}

// Renseigne req.user si le cookie correspond à une session valide.
export async function chargerUtilisateur(req, _res, next) {
  const jeton = req.cookies?.[COOKIE];
  if (jeton) {
    const [rows] = await pool.query(
      `SELECT u.id, u.pseudo FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > NOW()`,
      [hash(jeton)],
    );
    req.user = rows[0] ?? null;
  }
  next();
}

export function exigerConnexion(req, res, next) {
  if (!req.user) return res.status(401).json({ erreur: 'Connexion requise.' });
  next();
}

router.post('/inscription', async (req, res, next) => {
  try {
    // Champ piège : un humain ne le remplit pas, un robot si.
    if (req.body?.site_web) return res.status(201).json({ ok: true });

    const { pseudo, password } = req.body ?? {};
    const erreur = valideInscription({ pseudo, password });
    if (erreur) return res.status(400).json({ erreur });

    const passwordHash = await bcrypt.hash(password, COUT_BCRYPT);
    const [resultat] = await pool.query('INSERT INTO users (pseudo, password_hash) VALUES (?, ?)', [
      pseudo,
      passwordHash,
    ]);
    await creerSession(res, resultat.insertId);
    res.status(201).json({ id: resultat.insertId, pseudo });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erreur: 'Ce pseudo est déjà pris.' });
    next(err);
  }
});

router.post('/connexion', async (req, res, next) => {
  try {
    const { pseudo, password } = req.body ?? {};
    // La collation de la colonne rend la comparaison insensible à la casse.
    const [rows] = await pool.query('SELECT id, pseudo, password_hash FROM users WHERE pseudo = ?', [
      String(pseudo ?? ''),
    ]);
    const utilisateur = rows[0];
    const ok = await bcrypt.compare(String(password ?? ''), utilisateur ? utilisateur.password_hash : HASH_FACTICE);
    // Message identique dans les deux cas pour ne pas révéler les pseudos existants.
    if (!utilisateur || !ok) return res.status(401).json({ erreur: 'Pseudo ou mot de passe incorrect.' });

    await creerSession(res, utilisateur.id);
    res.json({ id: utilisateur.id, pseudo: utilisateur.pseudo });
  } catch (err) {
    next(err);
  }
});

router.post('/deconnexion', async (req, res, next) => {
  try {
    const jeton = req.cookies?.[COOKIE];
    if (jeton) await pool.query('DELETE FROM sessions WHERE token_hash = ?', [hash(jeton)]);
    res.clearCookie(COOKIE);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/moi', (req, res) => {
  if (!req.user) return res.status(401).json({ erreur: 'Connexion requise.' });
  res.json(req.user);
});

// Changement de mot de passe : l'actuel est exigé. Les autres appareils sont déconnectés,
// celui-ci garde sa session (un mot de passe volé ne laisse pas de session ouverte ailleurs).
router.put('/mot-de-passe', async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ erreur: 'Connexion requise.' });
    const { actuel, nouveau } = req.body ?? {};
    const erreur = valideMotDePasse(nouveau);
    if (erreur) return res.status(400).json({ erreur: erreur.replace('Mot de passe', 'Nouveau mot de passe') });

    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const ok = await bcrypt.compare(String(actuel ?? ''), rows[0]?.password_hash ?? HASH_FACTICE);
    if (!ok) return res.status(403).json({ erreur: 'Mot de passe actuel incorrect.' });

    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
      await bcrypt.hash(nouveau, COUT_BCRYPT),
      req.user.id,
    ]);
    await pool.query('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', [
      req.user.id,
      hash(req.cookies[COOKIE]),
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Suppression définitive : la base efface en cascade fiches, campagnes, invitations et sessions.
router.delete('/compte', async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ erreur: 'Connexion requise.' });
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const ok = await bcrypt.compare(String(req.body?.password ?? ''), rows[0]?.password_hash ?? HASH_FACTICE);
    if (!ok) return res.status(403).json({ erreur: 'Mot de passe incorrect.' });

    await pool.query('DELETE FROM users WHERE id = ?', [req.user.id]);
    res.clearCookie(COOKIE);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
