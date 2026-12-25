// Stanze private per giocare con gli amici: si entra solo con un codice. Nessun dato viene salvato: tutto resta in memoria finche la stanza e aperta.
import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { WebSocketServer } from 'ws';

const MAX = 6, ALF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', IO = randomBytes(4).toString('hex');
const stanze = new Map(); // codice -> { G: Map(id -> giocatore), rem: Map(istanza -> ...) }
const prove = new Map(); // tentativi per indirizzo, contro chi prova codici a caso
let ctx = null; // contesto di Vercel, serve per la memoria condivisa fra istanze

const num = (v, a, b) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v * 100) / 100)) : 0);
const testo = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const BRUTTE = /\b(cazz\w*|merd\w*|stronz\w*|vaffancul\w*|puttan\w*|troi[ae]|frocio|frocia|negr[oai]|bastard\w*|coglion\w*|fuck\w*|shit\w*|bitch\w*|nigg\w*)\b/gi;
/* niente link, indirizzi, numeri di telefono o parolacce nella chat */
const pulito = t => testo(t, 90).replace(/(https?:\/\/|www\.)\S+/gi, '[link]').replace(/\S+@\S+\.\S+/g, '[indirizzo]').replace(/(\+?\d[\s.\-/]?){7,}/g, '[numero]').replace(BRUTTE, m => m[0] + '•'.repeat(m.length - 1));
const aspetto = l => ({ av: /^[a-z]{1,4}\d{0,2}$/.test(l?.av || '') ? l.av : '', sx: l?.sx === 'f' ? 'f' : 'm', tint: Array.isArray(l?.tint) && l.tint.length === 3 ? l.tint.map(v => num(v, 0, 2)) : null, col: Array.isArray(l?.col) && l.col.length === 3 ? l.col.map(v => num(v, 0, 2)) : [.2, .01, .01] });
const stato = d => (Array.isArray(d) ? [num(d[0], -6e4, 6e4), num(d[1], -6e4, 6e4), num(d[2], -20, 4000), num(d[3], -9, 9), num(d[4], -20, 90), testo(d[5], 8).replace(/[^a-z0-9]/gi, ''), testo(d[6], 8).replace(/[^a-z0-9]/gi, ''), testo(d[7], 24).replace(/[^\w:.\-]/g, '')] : null);
const manda = (ws, o) => { if (ws.readyState === 1 && ws.bufferedAmount < 65536) ws.send(JSON.stringify(o)); };
const tutti = (s, o, tranne) => { for (const p of s.G.values()) if (p.ws && p.id !== tranne) manda(p.ws, o); };
const scheda = p => ({ i: p.id, n: p.n, l: p.l, d: p.d });
const vivi = s => { const L = [...s.G.values()].map(scheda); for (const r of s.rem.values()) L.push(...r.p); return L; };
const codice = () => { let c = ''; for (const b of randomBytes(6)) c += ALF[b % ALF.length]; return c; };

// ---- memoria condivisa: serve solo se due amici finiscono su istanze diverse
const cache = () => { try { return ctx?.cache || globalThis[Symbol.for('@vercel/request-context')]?.get?.()?.cache || null; } catch { return null; } };
const leggi = async k => { const c = cache(); if (!c) return null; try { const v = await c.get(k); return v?.value ?? v ?? null; } catch { return null; } };
const scrivi = async (k, v) => { const c = cache(); if (!c) return; try { await c.set(k, v, { ttl: 20 }); } catch {} };
const ponte = async (c, s) => {
  if (s.occ) return; s.occ = 1;
  try {
    const k = 'vita:' + c, ora = Date.now(), ind = (await leggi(k)) || {};
    const altri = Object.keys(ind).filter(i => i !== IO && ora - ind[i] < 9000);
    if (s.G.size && (!ind[IO] || ora - ind[IO] > 3000)) { const n = { [IO]: ora }; for (const i of altri) n[i] = ind[i]; await scrivi(k, n); }
    s.altri = altri.length;
    if (altri.length || s.rem.size) {
      await scrivi(k + ':' + IO, { t: ora, p: [...s.G.values()].map(scheda), m: s.msg.filter(m => ora - m.o < 8000) });
      for (const i of altri) {
        const r = await leggi(k + ':' + i); if (!r) continue;
        const old = s.rem.get(i), ids = new Set((old?.p || []).map(p => p.i)), now = r.p.filter(p => !s.G.has(p.i));
        for (const p of now) if (!ids.has(p.i)) tutti(s, { t: 'j', p });
        for (const q of ids) if (!now.some(p => p.i === q) && !s.G.has(q)) tutti(s, { t: 'l', i: q });
        const visti = old?.v || new Set(); for (const m of r.m || []) if (!visti.has(m.k)) { visti.add(m.k); tutti(s, m.x); }
        if (r.t !== old?.t) tutti(s, { t: 's', l: now.filter(p => p.d).map(p => [p.i, ...p.d]) });
        s.rem.set(i, { t: r.t, p: now, v: visti });
      }
      for (const [i, r] of s.rem) if (!altri.includes(i)) { for (const p of r.p) if (!s.G.has(p.i)) tutti(s, { t: 'l', i: p.i }); s.rem.delete(i); }
    }
  } finally { s.occ = 0; }
};
const evento = (s, x, tranne) => { tutti(s, x, tranne); s.msg.push({ k: IO + (s.km = (s.km || 0) + 1), o: Date.now(), x }); if (s.msg.length > 20) s.msg.shift(); };

// accetta solo connessioni che partono dal gioco stesso
const nostro = req => { let h = ''; try { h = new URL(req.headers.origin).host; } catch {} return !!h && h === (req.headers['x-forwarded-host'] || req.headers.host); };
const entrabile = req => {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x', ora = Date.now(), v = (prove.get(ip) || []).filter(t => ora - t < 60000);
  v.push(ora); prove.set(ip, v); if (prove.size > 500) prove.delete(prove.keys().next().value);
  return v.length <= 25;
};
// ---- riserva: se la rete blocca i WebSocket, il gioco chiede le novita con richieste normali
const fili = new Map();
class Filo extends EventEmitter {
  constructor() { super(); this.readyState = 1; this.bufferedAmount = 0; this.q = []; this.t = Date.now(); }
  send(s) { if (this.q.length < 200) this.q.push(s); this.emit('coda'); }
  close() { if (this.readyState !== 1) return; this.readyState = 3; this.emit('coda'); this.emit('close'); }
  terminate() { this.close(); }
}
setInterval(() => { const o = Date.now(); for (const [k, f] of fili) if (o - f.t > 12000 || f.readyState !== 1 && !f.q.length) { f.close(); fili.delete(k); } }, 3000).unref();
const posta = async (req, res) => {
  try { ctx = globalThis[Symbol.for('@vercel/request-context')]?.get?.() || ctx; } catch {}
  const fine = (c, o) => { res.statusCode = c; res.end(JSON.stringify(o)); };
  if (!nostro(req)) return fine(403, { errore: 'origine' });
  let b = req.body; if (b === undefined || b === null || typeof b !== 'object') { let t = ''; if (typeof b === 'string') t = b; else for await (const p of req) { t += p; if (t.length > 8192) return fine(413, {}); } try { b = JSON.parse(t); } catch { return fine(400, {}); } }
  let k = b.k, f = fili.get(k);
  if (!k) { if (!entrabile(req)) return fine(429, {}); k = randomBytes(12).toString('hex'); f = new Filo(); fili.set(k, f); collega(f); } else if (!f) return fine(410, {});
  f.t = Date.now(); for (const m of Array.isArray(b.m) ? b.m.slice(0, 12) : []) f.emit('message', JSON.stringify(m).slice(0, 2048));
  if (b.v) f.close(); else if (!f.q.length) await new Promise(r => { const g = () => { clearTimeout(c); f.off('coda', g); r(); }, c = setTimeout(g, b.k ? 220 : 4000); f.on('coda', g); });
  const q = f.q.splice(0); fine(200, { k, x: f.readyState !== 1, q: q.map(s => JSON.parse(s)) });
};

const server = http.createServer((req, res) => { res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json'); if (req.method === 'POST') return posta(req, res).catch(() => { try { res.statusCode = 500; res.end('{}'); } catch {} }); try { ctx = globalThis[Symbol.for('@vercel/request-context')]?.get?.() || ctx; } catch {} res.end(JSON.stringify({ ok: true, istanza: IO, ponte: !!cache() })); });
const wss = new WebSocketServer({ server, maxPayload: 2048, verifyClient: ({ req }) => nostro(req) && entrabile(req) });

function collega(ws) {
  try { ctx = globalThis[Symbol.for('@vercel/request-context')]?.get?.() || ctx; } catch {}
  let s = null, p = null, cod = '', bolli = 40, ult = Date.now(); const cuore = setInterval(() => { if (Date.now() - ult > 45000) ws.terminate(); }, 15000);
  const fuori = () => { clearInterval(cuore); if (!p) return; const q = p; p = null; if (s.G.get(q.id) === q) { s.G.delete(q.id); evento(s, { t: 'l', i: q.id }); if (!s.G.size) { clearInterval(s.tk); clearInterval(s.pt); stanze.delete(cod); } } };
  const attesa = setTimeout(() => { if (!p) ws.close(4001, 'nessun codice'); }, 8000);
  ws.on('message', async raw => {
    const ora = Date.now(); bolli = Math.min(40, bolli + (ora - ult) * .02); ult = ora; if (--bolli < 0) return; // al massimo 20 messaggi al secondo
    let m; try { m = JSON.parse(raw.toString()); } catch { return; }
    if (m?.t === 'e' && !p) {
      clearTimeout(attesa);
      const nuova = !m.c; cod = nuova ? codice() : testo(m.c, 6).toUpperCase(); if (!/^[A-Z2-9]{6}$/.test(cod)) { manda(ws, { t: 'no', x: 'Codice non valido' }); return ws.close(); }
      s = stanze.get(cod);
      /* gli amici vanno messi sulla stessa istanza: se la stanza e altrove il gioco riprova qualche volta, poi si usa il ponte */
      if (!s && !nuova) { const ind = (await leggi('vita:' + cod)) || {}, c_e = Object.keys(ind).some(i => i !== IO && ora - ind[i] < 9000);
        if (c_e && num(m.u, 0, 99) < 8) { manda(ws, { t: 'alt', c: cod }); return ws.close(); }
        if (!m.r && !Object.keys(ind).some(i => ora - ind[i] < 15000)) { manda(ws, { t: 'no', x: 'Stanza non trovata: controlla il codice, oppure chiedi al tuo amico di riaprirla' }); return ws.close(); } }
      s = stanze.get(cod);
      if (!s) { const S = s = { G: new Map(), rem: new Map(), msg: [] }; stanze.set(cod, S); const C = cod;
        S.tk = setInterval(() => { const l = []; for (const q of S.G.values()) if (q.nu) { q.nu = 0; l.push([q.id, ...q.d]); } if (l.length) for (const q of S.G.values()) { const x = l.filter(v => v[0] !== q.id); if (x.length) manda(q.ws, { t: 's', l: x }); } }, 110);
        S.pt = setInterval(() => { S.np = (S.np || 0) + 1; if (S.altri || S.np % 8 === 1) ponte(C, S); }, 380); await ponte(C, S); }
      const id = /^[a-z0-9]{8}$/.test(m.i || '') ? m.i : randomBytes(4).toString('hex');
      if (!s.G.has(id) && vivi(s).length >= MAX) { manda(ws, { t: 'no', x: `La stanza è piena: massimo ${MAX} giocatori` }); return ws.close(); }
      const old = s.G.get(id); p = { id, ws, n: pulito(testo(m.n, 16)) || 'Amico', l: aspetto(m.l), d: old?.d || null, nu: 0 }; s.G.set(id, p); if (old) old.ws.close(4000, 'altrove');
      manda(ws, { t: 'w', i: id, c: cod, z: IO, o: num(m.o, 0, 1440), p: vivi(s).filter(q => q.i !== id), h: s.h ? (s.h.o + (ora - s.h.t) / 1000) % 1440 : null }); if (s.h === undefined) s.h = { o: num(m.o, 0, 1440), t: ora };
      evento(s, { t: 'j', p: scheda(p) }, id); ponte(cod, s); return;
    }
    if (!p) return;
    if (m.t === 's') { const d = stato(m.d); if (d) { p.d = d; p.nu = 1; } }
    else if (m.t === 'm') { const x = pulito(m.x); if (x && ora - (p.um || 0) > 700) { p.um = ora; evento(s, { t: 'm', i: p.id, x }); } }
    else if (m.t === 'g') { const k = testo(m.k, 8).replace(/[^a-z0-9]/gi, ''); if (k && ora - (p.ug || 0) > 500) { p.ug = ora; evento(s, { t: 'g', i: p.id, k }, p.id); } }
    else if (m.t === 'a') { p.l = aspetto(m.l); evento(s, { t: 'a', i: p.id, l: p.l }, p.id); }
    else if (m.t === 'p') manda(ws, { t: 'p' });
  });
  ws.on('close', fuori); ws.on('error', fuori);
}
wss.on('connection', collega);
export default server;
if (process.env.PROVA_LOCALE) server.listen(+process.env.PROVA_LOCALE);
