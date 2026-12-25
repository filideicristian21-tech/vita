# Vita a Los Angeles, pronto per Vercel

È un sito statico con due funzioni: `api/chat.js` (risposte dei personaggi) e `api/stanza.js` (amici online). Non c'è nulla da compilare.

## Metterlo online

1. Carica questa cartella in un repository GitHub.
2. Su Vercel: **Add New > Project**, scegli il repository.
3. Framework Preset: **Other**. Lascia vuoti Build Command e Output Directory.
4. Premi **Deploy**.

Dal computer, in alternativa: `npx vercel --prod` dentro questa cartella.

## Risposte dell'IA nei messaggi

Il gioco funziona anche senza: gli amici usano frasi pronte. Per le risposte vere:

1. Crea una chiave API nella Claude Console.
2. Su Vercel: **Settings > Environment Variables**, aggiungi `ANTHROPIC_API_KEY`.
3. Rifai il deploy.

La chiave resta sul server e non arriva mai al telefono. Le risposte si pagano a consumo sul tuo account: imposta un limite di spesa nella Console prima di condividere il link. La funzione accetta al massimo 15 messaggi al minuto per persona, ma il conteggio vale per singola istanza e non è una protezione completa.

Facoltativo: `CLAUDE_MODEL` per scegliere un altro modello.

## Amici online

`api/stanza.js` tiene aperte le stanze private: si entra solo con un codice di 6 caratteri, massimo 6 giocatori, chat filtrata, niente viene salvato. Usa la libreria `ws` (licenza MIT). Consuma la quota mensile delle funzioni di Vercel finché almeno un giocatore è collegato.

## Sul telefono

Apri il link in Safari o Chrome e scegli **Aggiungi a schermata Home**: si apre a schermo intero.
