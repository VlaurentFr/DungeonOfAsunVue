import 'dotenv/config';
import mysql from 'mysql2/promise';

// Configuration lue variable par variable (jamais dans le dépôt) : pas d'URL à encoder, donc pas de piège
// avec les caractères spéciaux du mot de passe. connectTimeout : une base injoignable échoue vite.
export const configBase = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectTimeout: 5000,
};

// Pool partagé par toute l'API.
export const pool = mysql.createPool({ ...configBase, connectionLimit: 5 });
