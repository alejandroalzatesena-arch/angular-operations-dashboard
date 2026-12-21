import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'db.json');
const PORT = Number(process.env.PORT || 3001);

function loadDb() {
  return JSON.parse(readFileSync(DB_PATH, 'utf-8'));
}

function saveDb(db) {
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function getTokenUser(req, db) {
  const auth = req.headers['authorization'] || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1];
  // token format: mock-token-<id>
  const m = token.match(/^mock-token-(\d+)$/);
  if (!m) return null;
  const user = db.users.find((u) => u.id === Number(m[1]));
  return user || null;
}

function requireAuth(req, res, db) {
  const user = getTokenUser(req, db);
  if (!user) {
    json(res, 401, { message: 'No autorizado. Token inválido o ausente.' });
    return null;
  }
  return user;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const method = (req.method || 'GET').toUpperCase();
  const path = url.pathname;

  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    });
    return res.end();
  }

  try {
    const db = loadDb();

    // POST /login
    if (method === 'POST' && path === '/login') {
      const body = await readBody(req);
      const { email, password } = body || {};
      const user = db.users.find((u) => u.email === email && u.password === password);
      if (!user) {
        return json(res, 401, { message: 'Credenciales inválidas.' });
      }
      const { password: _pw, ...safeUser } = user;
      return json(res, 200, { token: `mock-token-${user.id}`, user: safeUser });
    }

    // GET /me (optional helper)
    if (method === 'GET' && path === '/me') {
      const user = requireAuth(req, res, db);
      if (!user) return;
      const { password: _pw, ...safeUser } = user;
      return json(res, 200, safeUser);
    }

    // /records collection
    if (path === '/records') {
      const user = requireAuth(req, res, db);
      if (!user) return;

      if (method === 'GET') {
        // Return full list; client handles query (keeps mock simple & realistic for local)
        return json(res, 200, db.records);
      }

      if (method === 'POST') {
        const body = await readBody(req);
        const nextId = db.records.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
        const record = {
          id: nextId,
          name: String(body.name || ''),
          owner: String(body.owner || ''),
          status: body.status || 'pending',
          priority: body.priority || 'medium',
          category: String(body.category || ''),
          amount: Number(body.amount) || 0,
          updatedAt: body.updatedAt || new Date().toISOString(),
        };
        db.records.push(record);
        saveDb(db);
        return json(res, 201, record);
      }
    }

    // /records/:id
    const recordMatch = path.match(/^\/records\/(\d+)$/);
    if (recordMatch) {
      const user = requireAuth(req, res, db);
      if (!user) return;
      const id = Number(recordMatch[1]);
      const idx = db.records.findIndex((r) => Number(r.id) === id);
      if (idx === -1) return json(res, 404, { message: 'Registro no encontrado.' });

      if (method === 'GET') {
        return json(res, 200, db.records[idx]);
      }

      if (method === 'PATCH' || method === 'PUT') {
        const body = await readBody(req);
        const updated = { ...db.records[idx], ...body, id };
        updated.updatedAt = body.updatedAt || new Date().toISOString();
        db.records[idx] = updated;
        saveDb(db);
        return json(res, 200, updated);
      }

      if (method === 'DELETE') {
        db.records.splice(idx, 1);
        saveDb(db);
        return json(res, 200, { ok: true });
      }
    }

    return json(res, 404, { message: 'Ruta no encontrada.' });
  } catch (err) {
    console.error(err);
    return json(res, 500, { message: 'Error interno del servidor mock.' });
  }
});

server.listen(PORT, () => {
  console.log(`[mock-api] Escuchando en http://localhost:${PORT}`);
  console.log(`[mock-api] Usuario demo: admin@ops.com / admin123`);
});
