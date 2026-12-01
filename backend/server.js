require('dotenv').config();

const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = Number(process.env.PORT) || 3000;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
});

app.use(express.json({ limit: '10kb' }));

app.get('/api/produtos', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nome, preco::text AS preco FROM produtos ORDER BY id DESC'
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post('/api/produtos', async (req, res, next) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
  const preco = typeof body.preco === 'string' ? body.preco.trim().replace(',', '.') : '';
  const valor = Number(preco);

  if (!nome || nome.length > 200) {
    return res.status(400).json({ error: 'Informe um nome com até 200 caracteres.' });
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(preco) || !Number.isFinite(valor) || valor <= 0 || valor > 99999999.99) {
    return res.status(400).json({ error: 'Informe um preço válido maior que zero, com até duas casas decimais.' });
  }

  try {
    const { rows } = await pool.query(
      'INSERT INTO produtos (nome, preco) VALUES ($1, $2) RETURNING id, nome, preco::text AS preco',
      [nome, preco]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/produtos/:id', async (req, res, next) => {
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res.status(400).json({ error: 'Identificador de produto inválido.' });
  }

  try {
    const { rowCount } = await pool.query('DELETE FROM produtos WHERE id = $1', [req.params.id]);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Produto não encontrado.' });
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Corpo JSON inválido.' });
  }
  console.error('Erro na API:', error);
  if (res.headersSent) {
    return;
  }
  res.status(500).json({ error: 'Erro interno ao acessar os produtos.' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`API de produtos disponível na porta ${port}.`);
});

process.on('SIGTERM', async () => {
  await pool.end();
  process.exit(0);
});
