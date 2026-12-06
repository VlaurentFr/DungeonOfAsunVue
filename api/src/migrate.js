import 'dotenv/config';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { configBase } from './db.js';

// Applique une fois chacun des fichiers sql/*.sql, dans l'ordre (suivi dans la table migrations).
// Les DDL MySQL/MariaDB ne peuvent pas être annulés : un fichier en erreur doit être corrigé à la main.
const dossierSql = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'sql');

// multipleStatements : nécessaire pour exécuter un fichier SQL complet (fichiers du projet, pas de saisie utilisateur).
const conn = await mysql.createConnection({ ...configBase, multipleStatements: true });
try {
  await conn.query(
    'CREATE TABLE IF NOT EXISTS migrations (nom VARCHAR(255) PRIMARY KEY, applique_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)',
  );
  const fichiers = (await readdir(dossierSql)).filter((f) => f.endsWith('.sql')).sort();
  for (const fichier of fichiers) {
    const [deja] = await conn.query('SELECT 1 FROM migrations WHERE nom = ?', [fichier]);
    if (deja.length) continue;
    const sql = await readFile(path.join(dossierSql, fichier), 'utf8');
    await conn.query(sql);
    await conn.query('INSERT INTO migrations (nom) VALUES (?)', [fichier]);
    console.log(`Appliqué : ${fichier}`);
  }
  console.log('Migrations à jour.');
} finally {
  await conn.end();
}
