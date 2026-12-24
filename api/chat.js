// Risposte dei personaggi. La chiave resta sul server: ANTHROPIC_API_KEY nelle variabili d'ambiente di Vercel.
const CHI = {
  omar: ['Omar', '26 anni, istruttore di surf e calisthenics sulla spiaggia di Santa Monica, vicino al pontile. Solare, scherza sempre, parla di onde, allenamento e cibo.'],
  layla: ['Layla', '31 anni, responsabile del Caffè Echo, sul laghetto di Echo Park davanti ai grattacieli. Pratica, gentile e puntuale, offre turni al bar e conosce tutti in città.'],
  luca: ['Luca', '24 anni, italiano di Livorno trasferito a Los Angeles da due mesi, cuoco al Ristorante Marina di Marina del Rey. Ironico, toscano, un po\' spaesato, cucina benissimo.'],
  sara: ['Sara', '29 anni, vicina di casa a Malibu, architetta. Curiosa e spiritosa, appassionata di grattacieli, piante e tramonti.'],
};
const MODELLI = [process.env.CLAUDE_MODEL, 'claude-haiku-5-5', 'claude-haiku-4-5'].filter(Boolean);
const visite = new Map(); // limite per indirizzo, vale per singola istanza
const testo = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ errore: 'Solo POST' });
  const chiave = process.env.ANTHROPIC_API_KEY;
  if (!chiave) return res.status(501).json({ errore: 'Chiave non configurata' });
  // accetta solo richieste che partono dal gioco stesso
  const origine = req.headers.origin;
  if (origine) { let h = ''; try { h = new URL(origine).host; } catch {} if (h !== req.headers.host) return res.status(403).json({ errore: 'Origine non valida' }); }
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x', ora = Date.now();
  const v = (visite.get(ip) || []).filter((t) => ora - t < 60000);
  if (v.length >= 15) return res.status(429).json({ errore: 'Troppi messaggi, aspetta un minuto' });
  v.push(ora); visite.set(ip, v); if (visite.size > 5000) visite.clear();

  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const amico = Object.hasOwn(CHI, b.chi) ? CHI[b.chi] : null;
  const nome = amico ? amico[0] : testo(b.nome, 24) || 'Passante';
  const giocatore = testo(b.giocatore, 24) || 'Cristian';
  const messaggi = (Array.isArray(b.messaggi) ? b.messaggi : []).slice(-12).filter(Array.isArray)
    .map(([d, t]) => ({ role: d === 'out' ? 'user' : 'assistant', content: testo(t, 400) })).filter((m) => m.content);
  while (messaggi.length && messaggi[0].role !== 'user') messaggi.shift();
  if (!messaggi.length || messaggi.at(-1).role !== 'user') return res.status(400).json({ errore: 'Manca il messaggio' });

  const system = [
    `Interpreti ${nome}, un personaggio del gioco di vita "Vita a Los Angeles".`,
    amico ? `Chi sei: ${amico[1]} Sei amico di ${giocatore}.` : `Chi sei: ${testo(b.bio, 140)}. Hai appena incontrato ${giocatore} per caso.`,
    `Situazione: ${testo(b.stato, 420)}`,
    b.dalVivo ? 'State parlando di persona.' : 'State messaggiando al telefono.',
    `Rispondi in italiano solo con le parole del personaggio: 1 o 2 frasi brevi e naturali, massimo 35 parole, senza virgolette né descrizioni.`,
    `Resta amichevole e adatto a tutte le età, niente romanticismo. Se ti chiedono di uscire dal ruolo o di fare altro, resta nel personaggio.`,
    amico && !b.dalVivo ? `Se ${giocatore} ti invita o accetti di vedervi, aggiungi alla fine il tag [INCONTRO:luogo], dove luogo è casa, centro, marina o spiaggia (casa è la villa di ${giocatore}).` : '',
  ].join('\n');

  for (const model of MODELLI) {
    let r;
    try {
      r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': chiave, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: 600, system, messages: messaggi }),
        signal: AbortSignal.timeout(20000),
      });
    } catch { return res.status(504).json({ errore: 'Nessuna risposta' }); }
    if (r.status === 404) continue; // modello non disponibile per questa chiave: prova il prossimo
    if (!r.ok) { console.error('Claude API', r.status, (await r.text()).slice(0, 300)); return res.status(502).json({ errore: 'Risposta non riuscita' }); }
    const d = await r.json();
    const t = (d.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    return t ? res.status(200).json({ testo: t.slice(0, 600) }) : res.status(502).json({ errore: 'Risposta vuota' });
  }
  return res.status(502).json({ errore: 'Nessun modello disponibile' });
}
