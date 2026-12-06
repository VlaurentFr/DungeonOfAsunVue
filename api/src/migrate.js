import 'dotenv/config';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { pool } from './db.js';

// Applique dans l'ordre les fichiers sql/*.sql, un seul fois chacun (suivi dans la table migrations).
const dossierSql = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'sql');

const client = await pool.connect();
try {
  await client.query(
    'CREATE TABLE IF NOT EXISTS migrations (nom text PRIMARY KEY, applique_le timestamptz NOT NULL DEFAULT now())',
  );
  const fichiers = (await readdir(dossierSql)).filter((f) => f.endsWith('.sql')).sort();
  for (const fichier of fichiers) {
    const deja = await client.query('SELECT 1 FROM migrations WHERE nom = $1', [fichier]);
    if (deja.rowCount) continue;
    const sql = await readFile(path.join(dossierSql, fichier), 'utf8');
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO migrations (nom) VALUES ($1)', [fichier]);
      await client.query('COMMIT');
      console.log(`Appliqué : ${fichier}`);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    }
  }
  console.log('Migrations à jour.');
} finally {
  client.release();
  await pool.end();
}
