import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { router as auth, chargerUtilisateur } from './auth.js';
import { router as personnages } from './personnages.js';
import { router as campagnes } from './campagnes.js';

const app = express();
app.disable('x-powered-by');

// En-têtes de sécurité : l'API ne sert que du JSON, elle n'a rien à charger ni à afficher dans un cadre
app.use((_req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
  });
  // HTTPS imposé au navigateur pour un an, seulement en production (en local, l'API tourne en HTTP)
  if (process.env.NODE_ENV === 'production') res.set('Strict-Transport-Security', 'max-age=31536000');
  next();
});

// Derrière le serveur de l'hébergeur, l'adresse du visiteur arrive dans X-Forwarded-For :
// sans ce réglage, tous les visiteurs auraient l'IP du proxy et partageraient les mêmes limites.
// TRUST_PROXY = nombre de proxys devant l'API (1 sur un hébergement mutualisé, 0 en local).
app.set('trust proxy', Number(process.env.TRUST_PROXY) || 0);

// Le front (domaine principal) appelle l'API (sous-domaine) : seule son origine est autorisée, avec les cookies.
const origineFront = process.env.FRONT_ORIGIN;
app.use((req, res, next) => {
  if (origineFront) {
    res.set('Access-Control-Allow-Origin', origineFront);
    res.set('Access-Control-Allow-Credentials', 'true');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.set('Vary', 'Origin');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
  }
  next();
});

app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());

// Limitation par IP : création de comptes très lente, connexion limitée pour contrer le devinage.
// Limite générale large (une synchro complète fait quelques dizaines d'appels) contre l'abus en rafale.
app.use(rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
const limiteInscription = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});
const limiteConnexion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});
app.use('/auth/inscription', limiteInscription);
app.use('/auth/connexion', limiteConnexion);
// La suppression et le changement de mot de passe vérifient aussi un mot de passe : même limite contre le devinage
app.use('/auth/compte', limiteConnexion);
app.use('/auth/mot-de-passe', limiteConnexion);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use(chargerUtilisateur);
app.use('/auth', auth);
app.use('/personnages', personnages);
app.use('/campagnes', campagnes);

app.use((err, _req, res, _next) => {
  // Erreurs du client (JSON mal formé, par exemple) : 4xx, sans détail interne. Le reste : 500.
  if (err.status && err.status < 500) return res.status(err.status).json({ erreur: 'Requête invalide.' });
  console.error(err);
  res.status(500).json({ erreur: 'Erreur interne.' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`API à l'écoute sur le port ${port}`);
});
