import 'dotenv/config';
import express from 'express';

const app = express();
app.use(express.json({ limit: '200kb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`API à l'écoute sur le port ${port}`);
});
