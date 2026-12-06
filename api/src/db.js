import 'dotenv/config';
import pg from 'pg';

// Pool partagé par toute l'API. La chaîne de connexion vient de DATABASE_URL (jamais dans le dépôt).
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
