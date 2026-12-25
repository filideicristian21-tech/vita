// Grafica: cinque livelli scelti dal giocatore, nitidezza che si adatta da sola e contatore dei fotogrammi
const Graf=(()=>{const g={},K='vita-grafica';
/* q: ricchezza della scena. dp: limite dei pixel dello schermo. res: nitidezza. ms: bordi lisci. om: mappe d'ombra. gr,g1: raggio dell'erba. tr,ta: alberi in 3D e distanza dei lontani.
   lod: quanto lontano restano i dettagli. au,pk,pe: auto in marcia, parcheggiate, passanti. sp: ogni quanti fotogrammi si rifanno i riflessi. od: ogni quanti le ombre che si muovono. ds: distanza degli oggetti di strada */
const P={basso:{n:'Basso',d:'Il più leggero, per telefoni vecchi',qf:.35,q:.5,dp:2,res:.55,ms:2,om:1024,gr:8,g1:3,tr:26,ta:900,ld:2.4,l2:14,au:8,pk:10,pe:10,sp:5,od:2,ao:0,ds:.7,hd:0},
medio:{n:'Medio',d:'Fluido e pulito',qf:.6,q:.61,dp:2,res:.70,ms:2,om:1536,gr:11,g1:4.2,tr:44,ta:1300,ld:3.4,l2:22,au:12,pk:16,pe:18,sp:3,od:1,ao:0,ds:.85,hd:0},
alto:{n:'Alto',d:'Tutti gli effetti, buon equilibrio',qf:.8,q:.82,dp:2,res:.86,ms:4,om:1536,gr:15,g1:5.4,tr:64,ta:2000,ld:4.6,l2:32,au:18,pk:26,pe:28,sp:2,od:1,ao:1,ds:1,hd:0},
ultra:{n:'Ultra',d:'Nitido e pieno di dettagli',qf:1,q:1,dp:2,res:1,ms:4,om:2048,gr:18,g1:6.4,tr:84,ta:2600,ld:6,l2:44,au:24,pk:36,pe:32,sp:1,od:1,ao:1,ds:1.15,hd:0},
estremo:{n:'Estremo',d:'Il massimo: scalda e consuma di più',qf:1.4,q:1.2,dp:3,res:.92,ms:4,om:3072,gr:23,g1:8,tr:120,ta:4000,ld:9,l2:70,au:32,pk:48,pe:32,sp:1,od:1,ao:1,ds:1.35,hd:1}};
g.P=P;const sc=[Math.min(screen.width,screen.height),devicePixelRatio||1],ph=matchMedia('(pointer:coarse)').matches;
/* prima volta: un iPhone recente parte da Alto, un telefono piccolo da Medio */
const S={k:!ph?'ultra':sc[1]>=3&&sc[0]>=390?'alto':'medio',ad:1,fps:1,lim:0,m:0};try{const s=JSON.parse(localStorage.getItem(K)||'null');if(s&&P[s.k]){Object.assign(S,s);if(!s.m)S.fps=Math.max(1,S.fps)}}catch{}S.m=1;
g.s=S;g.p=P[S.k];g.v=1;g.hd=()=>g.p.hd;g.hd0=g.p.hd;/* texture in alta: solo Estremo sui telefoni, si caricano all'avvio */g.lo=()=>sc[0]<500&&!g.hd0;
/* se l'avvio precedente si e interrotto a meta (memoria finita), si scende di un livello da soli */try{if(localStorage.getItem('vita-avvio')==='1'){const L=Object.keys(P),i=L.indexOf(S.k);if(i>1){S.k=L[i-1];g.p=P[S.k];g.hd0=g.p.hd;g.sceso=g.p.n}}localStorage.setItem('vita-avvio','1')}catch{}
g.vivo=()=>{try{localStorage.removeItem('vita-avvio')}catch{}};addEventListener('pagehide',()=>g.vivo());const salva=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch{}};
g.set=k=>{if(!P[k])return;S.k=k;g.p=P[k];g.v++;salva();lento=veloce=0;g.r=1;g.onda&&g.onda()};if(g.sceso)salva();
g.ad=v=>{S.ad=v?1:0;if(!v)g.r=1;salva()};g.fps=v=>{S.fps=v;salva();t0=0};g.lim=v=>{S.lim=v;salva()};
/* r: quota di nitidezza lasciata dall'adattamento, 1 = quella del livello scelto */
g.r=1;let lento=0,veloce=0,t0=0,n=0,cp=0,mx=0,el=null,lt=0;g.testo='';
g.scala=()=>[Math.min(devicePixelRatio||1,g.p.dp),g.p.res*g.r];
/* chiamato a ogni giro: false = questo giro si salta (limite di 30) */
g.giro=t=>{if(S.lim&&t-lt<1000/S.lim-3)return false;lt=t;return true};
let vv=0;g.conta=(raw,ms)=>{if(vv<9){vv+=Math.min(raw,.1);if(vv>=9)g.vivo()}n++;cp+=ms;mx=Math.max(mx,raw);const now=performance.now();
 if(S.ad&&raw<.4){const tg=S.lim?1/S.lim:1/60;if(raw>tg*1.45)lento++;else if(raw<tg*1.12)veloce++;if(lento>24){g.r=Math.max(.55,g.r*.90);lento=veloce=0}if(veloce>360){if(g.r<1)g.r=Math.min(1,g.r*1.06);lento=veloce=0}if(veloce>90&&lento)lento=0}
 if(now-t0>500){const f=n*1000/(now-t0);g.f=f;{/* il tasto sullo schermo: mostra gli FPS e apre le impostazioni della grafica */if(!el){el=document.createElement('button');el.id='fps';el.setAttribute('aria-label','Grafica e FPS');el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="12" r="6.4"/><path d="M12 2.600v3M12 18.400v3M2.600 12h3M18.400 12h3M5.350 5.350l2.100 2.100M16.550 16.550l2.100 2.100M18.650 5.350l-2.100 2.100M7.450 16.550l-2.100 2.100"/></svg><span></span>';el.onclick=()=>{Snd.click();if(UI.phoneOpen()&&g.ap){g.ap=0;UI.phone(false);return}UI.phone(true);UI.app('graf');g.ap=1};document.getElementById('app').append(el)}el.hidden=!!(G.start||G.cine||G.face);const c=E.cv;g.testo=!S.fps?'Grafica':Math.round(f)+' FPS · '+(S.fps<2?g.p.n:'')+(S.fps>1?(cp/n).toFixed(1)+' ms · '+c.width+'×'+c.height+' · '+g.p.n+(g.r<.995?' '+Math.round(g.r*100)+'%':''):'');el.lastChild.textContent=g.testo;el.dataset.v=!S.fps?'':f>50?'b':f>28?'m':'l'}t0=now;n=0;cp=0;mx=0}};
return g})();
