// The Catalano Aquarium backend.
// Serves the site from public/ and answers /api/* requests for fish names,
// naming requests from visitors, and the family's admin page.
// Secret needed (set in Cloudflare, never in this repo): ADMIN_PASSWORD.

const FISH = [
  ['calico', 'Calico fantail', 'Fantail goldfish', 1],
  ['pearl', 'Orange and white pearlscale', 'Pearlscale goldfish', 2],
  ['red', 'Solid red fantail', 'Fantail goldfish', 3],
  ['peach', 'Pale peach pearlscale', 'Pearlscale goldfish', 4],
  ['celestial', 'Celestial eye', 'Celestial eye goldfish', 5],
];
const BLOCKED = ['fuck', 'shit', 'cunt', 'bitch', 'dick', 'cock', 'pussy', 'wank', 'slut', 'whore', 'nigg', 'fag', 'rape', 'nazi', 'hitler', 'penis', 'vagina', 'arse', 'bastard'];
const NAME_OK = /^[\p{L}\p{N} .,'!?&-]{1,24}$/u;
const SESSION_DAYS = 30;

const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
const clean = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const fail = (status, message) => json({ ok: false, error: message }, status);

async function hmac(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}
// Compare two strings without leaking where they differ.
async function same(a, b) {
  const [x, y] = await Promise.all([hmac('compare', a), hmac('compare', b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

// Create the tables the first time the site runs, and add the starting fish.
let ready = null;
function init(env) {
  if (!ready) {
    ready = (async () => {
      await env.DB.batch([
        env.DB.prepare(`CREATE TABLE IF NOT EXISTS fish (id TEXT PRIMARY KEY, look TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', named_by TEXT NOT NULL DEFAULT '', named_at INTEGER, sort INTEGER NOT NULL DEFAULT 0)`),
        env.DB.prepare(`CREATE TABLE IF NOT EXISTS claims (id INTEGER PRIMARY KEY AUTOINCREMENT, fish_id TEXT NOT NULL, name TEXT NOT NULL, by_name TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL, decided_at INTEGER, who TEXT NOT NULL DEFAULT '')`),
        env.DB.prepare(`CREATE TABLE IF NOT EXISTS logins (who TEXT NOT NULL, at INTEGER NOT NULL)`),
      ]);
      const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM fish').first();
      if (!row.n) {
        await env.DB.batch(FISH.map(([id, look, kind, sort]) =>
          env.DB.prepare('INSERT INTO fish (id, look, kind, name, sort) VALUES (?, ?, ?, ?, ?)').bind(id, look, kind, id === 'calico' ? 'Steve Gills' : '', sort)));
      }
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

// A hashed stand-in for the visitor's address, used only to limit repeat submissions.
async function visitor(request, env) {
  return (await hmac(env.ADMIN_PASSWORD || 'no-password-set', request.headers.get('cf-connecting-ip') || 'unknown')).slice(0, 24);
}
async function body(request) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) return null;
  try { return await request.json(); } catch { return null; }
}
function sameSite(request) {
  const origin = request.headers.get('origin');
  return !origin || origin === new URL(request.url).origin;
}

async function sessionCookie(env) {
  const exp = now() + SESSION_DAYS * 86400;
  return `adm=${exp}.${await hmac(env.ADMIN_PASSWORD, 'session:' + exp)}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
async function signedIn(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = /(?:^|;\s*)adm=(\d+)\.([0-9a-f]{64})(?:;|$)/.exec(request.headers.get('cookie') || '');
  if (!m || Number(m[1]) < now()) return false;
  return same(m[2], await hmac(env.ADMIN_PASSWORD, 'session:' + m[1]));
}

async function listFish(env) {
  const { results } = await env.DB.prepare('SELECT id, look, kind, name, named_by AS by FROM fish ORDER BY sort, id').all();
  return results;
}

async function claim(request, env) {
  const data = await body(request);
  if (!data) return fail(400, 'Something went wrong sending that. Please try again.');
  const fishId = clean(data.fishId), name = clean(data.name), by = clean(data.by);
  if (!name) return fail(400, 'Type a name for the fish first.');
  if (!by) return fail(400, 'Add your own name so we know who named it.');
  if (!NAME_OK.test(name) || !NAME_OK.test(by)) return fail(400, 'Use up to 24 letters, numbers and spaces.');
  const leet = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', '$': 's', '!': 'i' };
  const squashed = (name + ' ' + by).toLowerCase().replace(/[013457@$!]/g, (c) => leet[c]).replace(/[^a-z]/g, '');
  if (BLOCKED.some((w) => squashed.includes(w))) return fail(400, 'Please pick a family-friendly name.');
  const fish = await env.DB.prepare('SELECT id, name FROM fish WHERE id = ?').bind(fishId).first();
  if (!fish) return fail(404, 'We could not find that fish.');
  if (fish.name) return fail(409, 'This fish already has a name.');
  const who = await visitor(request, env), dayAgo = now() - 86400;
  const mine = await env.DB.prepare('SELECT COUNT(*) AS n FROM claims WHERE who = ? AND created_at > ?').bind(who, dayAgo).first();
  if (mine.n >= 5) return fail(429, 'That is enough names from this phone for today. Try again tomorrow.');
  const waiting = await env.DB.prepare(`SELECT COUNT(*) AS n FROM claims WHERE fish_id = ? AND status = 'pending'`).bind(fishId).first();
  if (waiting.n >= 30) return fail(429, 'This fish already has plenty of name ideas waiting.');
  await env.DB.prepare('INSERT INTO claims (fish_id, name, by_name, created_at, who) VALUES (?, ?, ?, ?, ?)').bind(fishId, name, by, now(), who).run();
  return json({ ok: true });
}

async function login(request, env) {
  if (!env.ADMIN_PASSWORD) return fail(503, 'The admin password has not been set in Cloudflare yet.');
  const data = await body(request);
  const who = await visitor(request, env), recent = now() - 900;
  const tries = await env.DB.prepare('SELECT COUNT(*) AS n FROM logins WHERE who = ? AND at > ?').bind(who, recent).first();
  if (tries.n >= 8) return fail(429, 'Too many tries. Wait 15 minutes and try again.');
  if (!data || !(await same(String(data.password ?? ''), env.ADMIN_PASSWORD))) {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO logins (who, at) VALUES (?, ?)').bind(who, now()),
      env.DB.prepare('DELETE FROM logins WHERE at < ?').bind(now() - 86400),
    ]);
    return fail(401, 'That password is not right.');
  }
  return json({ ok: true }, 200, { 'set-cookie': await sessionCookie(env) });
}

async function adminState(env) {
  const { results: claims } = await env.DB.prepare(
    `SELECT c.id, c.fish_id AS fishId, f.look, c.name, c.by_name AS by, c.created_at AS at
     FROM claims c JOIN fish f ON f.id = c.fish_id WHERE c.status = 'pending' ORDER BY c.created_at`).all();
  return json({ ok: true, claims, fish: await listFish(env) });
}

async function decide(env, id, action) {
  const c = await env.DB.prepare(`SELECT id, fish_id, name, by_name FROM claims WHERE id = ? AND status = 'pending'`).bind(id).first();
  if (!c) return fail(404, 'That request has already been dealt with.');
  if (action === 'reject') {
    await env.DB.prepare(`UPDATE claims SET status = 'rejected', decided_at = ? WHERE id = ?`).bind(now(), id).run();
    return json({ ok: true });
  }
  const fish = await env.DB.prepare('SELECT name FROM fish WHERE id = ?').bind(c.fish_id).first();
  if (fish.name) return fail(409, 'This fish already has a name. Remove it first if you want to change it.');
  await env.DB.batch([
    env.DB.prepare('UPDATE fish SET name = ?, named_by = ?, named_at = ? WHERE id = ?').bind(c.name, c.by_name, now(), c.fish_id),
    env.DB.prepare(`UPDATE claims SET status = 'approved', decided_at = ? WHERE id = ?`).bind(now(), id),
    env.DB.prepare(`UPDATE claims SET status = 'rejected', decided_at = ? WHERE fish_id = ? AND status = 'pending'`).bind(now(), c.fish_id),
  ]);
  return json({ ok: true });
}

async function api(request, env, path) {
  const method = request.method;
  await init(env);
  if (path === '/api/fish' && method === 'GET') return json({ ok: true, fish: await listFish(env) });
  if (method !== 'POST' && !(path === '/api/admin/state' && method === 'GET')) return fail(405, 'That is not allowed here.');
  if (method === 'POST' && !sameSite(request)) return fail(403, 'That request came from somewhere else.');
  if (path === '/api/claims') return claim(request, env);
  if (path === '/api/admin/login') return login(request, env);
  if (!path.startsWith('/api/admin/')) return fail(404, 'Not found.');
  if (!(await signedIn(request, env))) return fail(401, 'Please sign in.');
  if (path === '/api/admin/state') return adminState(env);
  if (path === '/api/admin/logout') return json({ ok: true }, 200, { 'set-cookie': 'adm=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict' });
  let m = /^\/api\/admin\/claims\/(\d+)$/.exec(path);
  if (m) {
    const data = await body(request);
    if (!data || !['approve', 'reject'].includes(data.action)) return fail(400, 'Choose approve or reject.');
    return decide(env, Number(m[1]), data.action);
  }
  m = /^\/api\/admin\/fish\/([a-z0-9-]+)\/clear-name$/.exec(path);
  if (m) {
    await env.DB.prepare(`UPDATE fish SET name = '', named_by = '', named_at = NULL WHERE id = ?`).bind(m[1]).run();
    return json({ ok: true });
  }
  return fail(404, 'Not found.');
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/')) {
      try { return await api(request, env, path); }
      catch (e) { console.error(e); return fail(500, 'Something went wrong on our side. Please try again.'); }
    }
    return env.ASSETS.fetch(request);
  },
};
