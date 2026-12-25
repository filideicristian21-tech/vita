// Quando il 3D non parte, il gioco manda qui la causa tecnica (browser, scheda video, errore). Finisce solo nei registri di Vercel: niente nomi, niente partita, nessun archivio.
const visite = new Map();
const CAMPI = ['perche', 'errore', 'scheda', 'browser', 'sistema', 'webgl1', 'webgpu', 'livello', 'finestra', 'schermo', 'memoria', 'storia', 'versione'];
const pulito = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]+/g, ' ').trim().slice(0, n);

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ errore: 'Solo POST' });
  let h = ''; try { h = new URL(req.headers.origin).host; } catch {}
  if (!h || h !== req.headers.host) return res.status(403).json({ errore: 'Origine non valida' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x', ora = Date.now();
  const v = (visite.get(ip) || []).filter((t) => ora - t < 60000);
  if (v.length >= 6) return res.status(429).json({ errore: 'Troppe richieste' });
  v.push(ora); visite.set(ip, v); if (visite.size > 500) visite.clear();
  const b = req.body && typeof req.body === 'object' ? req.body : {}, o = {};
  for (const k of CAMPI) if (b[k] !== undefined) o[k] = pulito(b[k], k === 'storia' ? 700 : 260);
  console.log('DIARIO3D ' + JSON.stringify(o));
  return res.status(200).json({ ok: true });
}
