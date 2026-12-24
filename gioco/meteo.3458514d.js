// Meteo: sereno, nuvoloso, nebbia bassa, vento di Santa Ana con polvere, pioggia con strade bagnate e temporali
const Meteo=(()=>{const T={sereno:{n:'Sereno',cloud:0,mist:0,rain:0,dust:0,wind:1.2},nuvole:{n:'Nuvoloso',cloud:.82,mist:0,rain:0,dust:0,wind:2.4},nebbia:{n:'Nebbia',cloud:.10,mist:.0125,rain:0,dust:0,wind:.5},sabbia:{n:'Vento di Santa Ana',cloud:.45,mist:.0145,rain:0,dust:1,wind:13},pioggia:{n:'Pioggia',cloud:1,mist:.0016,rain:1,dust:0,wind:4.2}};
const S={k:'sereno',mode:'auto',T,wx:{cloud:0,mist:0,wet:0,rain:0,dust:0,flash:0,lens:0,wind:[1,.4]},next:110,seen:0};
const MSG={pioggia:'Sta arrivando la pioggia',nebbia:'Sale la nebbia dall’oceano',sabbia:'Si alza il vento di Santa Ana, aria piena di polvere',nuvole:'Il cielo si copre',sereno:'Torna il sereno'};
S.set=(k,now)=>{if(!T[k])return;if(k!==S.k&&!now&&!G.start)UI.toast(MSG[k]);S.k=k;if(now){const w=S.wx,t=T[k];w.cloud=t.cloud;w.mist=t.mist;w.rain=t.rain;w.dust=t.dust;w.wet=t.rain}};
S.cycle=()=>{const L=['auto',...Object.keys(T)],i=(L.indexOf(S.mode)+1)%L.length;S.mode=L[i];if(S.mode==='auto')S.next=60;else S.set(S.mode);return S.name()};S.name=()=>S.mode==='auto'?'Automatico, ora '+T[S.k].n.toLowerCase():T[S.mode].n;
const pick=()=>{const h=(G.t/60)%24,r=Math.random();let v=S.seen;try{v=v||localStorage.getItem('vita-meteo')}catch{}if(!v){S.seen=1;try{localStorage.setItem('vita-meteo','1')}catch{}return'pioggia'}S.seen=1;if(S.k!=='sereno'&&r<.62)return'sereno';const q=Math.random();if(h>4&&h<9.5&&q<.45)return'nebbia';return q<.40?'pioggia':q<.60?'sabbia':q<.80?'nuvole':q<.90?'nebbia':'sereno'};
let bolt=9,thun=0;S.step=dt=>{if(G.start)return;const w=S.wx,t=T[S.k];if(S.mode==='auto'){S.next-=dt;if(S.next<0){const k=pick();S.set(k);S.next=k==='sereno'?170+Math.random()*150:95+Math.random()*80}}
 const a=(k,v,s)=>{w[k]+=clamp(v-w[k],-dt*s,dt*s)};a('cloud',t.cloud,.055);a('rain',t.rain&&w.cloud>.75?t.rain:0,.07);a('dust',t.dust,.05);w.mist+=(t.mist-w.mist)*Math.min(1,dt*.16);if(Math.abs(w.mist)<2e-5&&!t.mist)w.mist=0;w.wet=clamp(w.wet+(w.rain>.15?dt*.05*w.rain:-dt*.011),0,1);
 const v=t.wind*(1+.35*Math.sin(G.time*.5)+.2*Math.sin(G.time*1.7)),an=.6+.25*Math.sin(G.time*.05);w.wind[0]+=(Math.cos(an)*v-w.wind[0])*Math.min(1,dt*.6);w.wind[1]+=(Math.sin(an)*v-w.wind[1])*Math.min(1,dt*.6);
 const out=!G.inn&&S.roof()<.3;a('lens',out?w.rain*(G.cam.pi<.0||G.mode==='car'?.9:.6):0,.35);
 // fulmine: lampo doppio, poi il tuono in ritardo
 w.flash=Math.max(0,w.flash-dt*5);if(w.rain>.7){bolt-=dt;if(bolt<0){bolt=11+Math.random()*22;w.flash=1;S.f2=.13;thun=.6+Math.random()*2.6;S.td=thun}}if(S.f2>0){S.f2-=dt;if(S.f2<=0)w.flash=.8}if(thun>0){thun-=dt;if(thun<=0)Snd.thunder(1.1-S.td*.22)}
 Snd.weather(w.rain*(out?1:.35),w.dust*(out?1:.3),out?1:0);
 // chi e all'aperto si bagna
 if(w.rain>.3&&out&&G.mode==='walk'&&!G.swim)me.wet=Math.min(.75,(me.wet||0)+dt*.03*w.rain)};
S.roof=()=>{const l=light(G.x,G.y);return G.inn?1:l[2]};
/* la luce del giorno sotto le nuvole, nella nebbia e nella sabbia */
S.light=V=>{const w=S.wx,c=w.cloud,d=w.dust,f=smooth(0,.012,w.mist)*(1-d);if(c+d+f<.001)return;const day=1-V.night,mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),L=v=>v.map(x=>x*(.10+.90*day)),k=clamp(c*.985+d*.86,0,.985);
 const gr=L([.345,.375,.42]),gz=L([.25,.28,.33]);V.hor=mx(V.hor,gr,c*.9);V.zen=mx(V.zen,gz,c*.92);V.fogc=mx(V.fogc,gr,c*.9);V.amb=mx(V.amb,L([.30,.325,.365]).map((v,i)=>v+(V.night>.5?V.amb[i]*.6:0)),c*.85);V.sc=V.sc.map(v=>v*(1-k));V.halo*=1-.9*c;
 if(d>0){const s=L([.60,.40,.225]);V.hor=mx(V.hor,s,d*.95);V.zen=mx(V.zen,L([.50,.34,.20]),d*.92);V.fogc=mx(V.fogc,s,d);V.amb=mx(V.amb,L([.36,.265,.17]),d*.8)}if(f>0){V.fogc=mx(V.fogc,L([.60,.63,.655]),f*.85);V.sc=V.sc.map(v=>v*(1-.35*f));V.hor=mx(V.hor,V.fogc,f*.5)}
 if(w.flash>.01){const q=w.flash*w.flash;V.amb=V.amb.map((v,i)=>v+q*[.55,.62,.80][i]);V.hor=V.hor.map((v,i)=>v+q*[.45,.5,.65][i]);V.fogc=V.fogc.map((v,i)=>v+q*[.30,.34,.44][i])}};
return S})();
