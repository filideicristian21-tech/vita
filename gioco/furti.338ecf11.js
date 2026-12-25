// Auto degli altri da rubare, e colpi che arrivano davvero anche ai passanti
const Furti=(()=>{const F={},X=X6,R=Math.random,H=Math.hypot,PI=Math.PI;const libero=()=>!X.M&&!Missioni.ora()&&!Scena.ora&&!Guida.sim&&!Spari.mis&&!Legge.film&&!G.inn&&!G.start&&!G.cine;
 Object.assign(Legge.RE,{auto:['Furto d’auto',8,1.35,420],rapina:['Rapina d’auto',14,1.9,700],ferim:['Ferimento con arma da fuoco',18,2.1,900],agente:['Attacco a un agente',26,2.6,1400]});
 // ---- colpi sui passanti. I bambini non si toccano: il colpo su di loro non esiste
 const FR=['«Aiuto!»','«Mi ha colpito!»','«Chiamate un’ambulanza!»','«Non sparare!»'];
 F.bersaglio=p=>p&&p!==me&&!p.nem&&!p.kid&&!p.amico6&&!p.swimmer&&!p.out;F.vita=p=>p.vi===undefined?100:p.vi;
 F.colpito=(p,dm,d,at,z)=>{if(!F.bersaglio(p)||p.rag&&p.rag.st===0&&p.vi<=0)return;p.vi=F.vita(p)-dm;const f=[d[0],d[1]],l0=H(...f)||1;f[0]/=l0;f[1]/=l0;const a=p.a,l=[f[0]*Math.cos(a)+f[1]*Math.sin(a),-f[0]*Math.sin(a)+f[1]*Math.cos(a)];
  FX.smoke(at,[-d[0]*.8,-d[1]*.8,.3],.05,.55,[.42,.40,.38],.5,.7);Snd.thud(.35);const ag=p.k==='agente';if(!p.spr){p.spr=1;Legge.reato(ag?'agente':'ferim')}if(!p.rag)Mosse.colpo(p,[-l[1],l[0]*.6,(R()-.5)*1.4],6+dm*.06);
  const giu=p.vi<=0,cade=giu||z==='gambe'&&R()<.75||dm>55;if(p.rider){Lotta.ko(p,f[0],f[1],2.4,.6);if(giu){p.ko=1e4;p.out=1}p.stT=G.time;return giu}
  if(cade){if(!p.rag){Lotta.casa(p);p.st=null;if(!p.friend)p.sit=-1;p.seated=0;p.az=null;Rag.shove(p,f,z==='testa'?1.5:2.1,z==='testa'?.2:.45)}p.stT=G.time;if(giu){if(p.friend){p.ko=9;p.vi=100;setTimeout(()=>UI.toast(p.n+': «Ma sei impazzito?!»'),900)}else{p.ko=1e4;p.out=1;p.fu=0;Snd.thud(.6)}}else{p.ko=3.5+R()*2;p.fu=1}}
  else if(!ag&&!p.friend){Lotta.casa(p);p.st=null;p.sit=-1;p.seated=0;Lotta.fuga(p,G.x,G.y);p.az.stun=.35}
  if(!giu&&!ag&&p.d<20&&R()<.6)UI.toast(p.n+': '+FR[R()*4|0]);return giu};
 /* chi e rimasto ferito si rialza e scappa; chi e a terra resta li finche non arrivano i soccorsi */
 X.H.step.push(dt=>{for(const p of NPC){if(p.fu&&!p.rag&&p.S){p.fu=0;if(p.k!=='agente'&&!p.friend)Lotta.fuga(p,G.x,G.y)}if(p.out&&p.stT!==undefined&&!p.nem){const t=G.time-p.stT,fw=[-Math.sin(G.cam.yaw-PI/2),Math.cos(G.cam.yaw-PI/2)],dx=p.x-G.x,dy=p.y-G.y,d=H(dx,dy),dietro=dx*fw[0]+dy*fw[1]<-2;if(d>130||t>30&&(d>45||dietro)||t>150){Object.assign(p,{out:0,ko:0,rag:null,vi:100,spr:0,stT:undefined,az:null,rea:0,rea2:0});if(p.k==='agente'||p.rub6)p.via6=1;else if(p.wk){p.seg=undefined;p.hide=true;p.d=1e9;p.x=1e6}else p.S=null}}else if(p.vi<100&&!p.rag&&!p.out&&p.d>70){p.vi=100;p.spr=0}}
  if(NPC.some(p=>p.via6))X.via_(p=>p.via6)});
 // ---- auto
 G.x6.rub=null;G.x6.mia=null;const S=()=>G.x6;let mia=null;const TOLTE=[];F.mia=()=>mia;const CAMPI=['m7','h7','sup','vt'];
 const applica0=Officina.applica;Officina.applica=()=>{if(car.rub)return;applica0()};for(const k of['vm','acc','gr'])if(Officina[k]){const f=Officina[k];Officina[k]=()=>car.rub?(car.sup?1.12:1):f()}
 const prendi=o=>{for(const k of CAMPI)car[k]=o[k];car.col=[...o.col];car.colF=undefined;car.nocol=1;car.mod=undefined;Object.assign(car,{x:o.x,y:o.y,z:o.z||.045,a:o.a,v:0,steer:0,roll2:0,pitch:0,on:0})};
 const foto=()=>({x:car.x,y:car.y,z:car.z,a:car.a,col:[...car.col],m7:car.m7,h7:car.h7,sup:car.sup,vt:car.vt,mod:car.mod,nocol:1,v:0,roll2:0,e:car.own6||77,fermo6:1,d:0});
 const metti=o=>{Street.cars=Street.cars.filter(c=>c!==o);Street.cars.push(o)};
 /* la tua auto resta dove l'hai lasciata, segnata sulla mappa */
 const lascia=()=>{const s=S();if(!car.rub){mia=foto();mia.mia6=1;s.mia=[mia.x,mia.y,mia.a,s.fuel,s.gomme];metti(mia)}else{const o=foto();o.d=0;metti(o)}};
 const segnaR=()=>{S().rub={m7:car.m7,h7:car.h7,sup:car.sup?1:0,vt:car.vt||0,col:car.col}};
 F.torna=(qui)=>{if(!car.rub)return;const s=S(),m=s.mia||[car.x,car.y,car.a,.8,1];if(!qui)metti(foto());Street.cars=Street.cars.filter(c=>c!==mia);for(const k of CAMPI)car[k]=undefined;car.sup=1;car.nocol=undefined;car.rub=0;[car.x,car.y,car.a]=m;if(qui)[car.x,car.y,car.a]=qui;car.z=floor(car.x,car.y)+.045;car.v=0;s.fuel=m[3]===undefined?.8:m[3];s.gomme=m[4]===undefined?1:m[4];mia=null;s.mia=null;s.rub=null;applica0();UI.hud()};
 /* il guidatore: esce, cade di lato, si rialza e scappa */
 const autista=(o,x,y)=>{const p=newP(R()<.62?'m':'f',NPC.length+Math.floor(R()*90));Object.assign(p,{k:'autista',rub6:1,sit:-1,x,y,a:o.a+PI/2,v:0,d:2,hide:false,pose:'idle',t6:0,x6:(p,dt)=>{p.d=H(p.x-G.x,p.y-G.y);p.hide=p.d>120||!!G.inn;p.t6+=dt;if(!p.f6&&p.G&&p.G[0]){p.f6=1;Rag.shove(p,[-Math.cos(o.a),-Math.sin(o.a)],1.9,.35);p.ko=1.2;p.fu=1}if(p.t6>25&&p.d>38||p.d>110)p.via6=1;p.v=0;p.pose='shock';p.gz=floor(p.x,p.y);return !p.hide}});p.S=null;NPC.push(p);return p};
 const FA=['«Ehi! La mia macchina!»','«Fermati! Ladro!»','«Aiuto, mi hanno rubato l’auto!»'];
 const parti=(o,fuel)=>{lascia();Street.cars=Street.cars.filter(c=>c!==o);prendi(o);car.rub=1;S().fuel=fuel;S().gomme=1;segnaR();G.act=null;enterCar();UI.save()};
 const porta=o=>{const s=1.42;G.x=o.x-Math.cos(o.a)*s;G.y=o.y-Math.sin(o.a)*s;G.a=o.a-PI/2;G.v=0};
 F.ruba=c=>{if(!libero()||G.act||X.gi)return;const mov=!c.park&&!c.fermo6;if(c.mia6)return F.riprendi();const o=mov?{x:c.x,y:c.y,z:c.z||.045,a:c.a,col:[...c.col],m7:c.m7,h7:c.h7,sup:c.sup?1:0,vt:c.vt,nocol:1,v:0,roll2:c.roll2||0,e:c.e,brake:1,fermo6:1,d:0}:c;
  if(mov){if(c.loc)c.seg=undefined;else c.q=null;c.d=1e9;metti(o);porta(o);G.cam.yaw=o.a+PI/2+.55;const x=o.x-Math.cos(o.a)*1.25-Math.sin(o.a)*-.75,y=o.y-Math.sin(o.a)*1.25+Math.cos(o.a)*-.75;let f=0;doing({pose:'cook',label:'Tiri fuori il guidatore…',dur:1.7,mins:1,fx:{},end(){parti(o,.35+R()*.6)}});setTimeout(()=>{if(f++)return;autista(o,x,y);Snd.clack&&Snd.clack();Legge.reato('rapina');for(const p of NPC)if(p.S&&!p.hide&&!p.az&&!p.rag&&!p.friend&&!p.seated&&!p.x6&&p.d<16&&!p.kid&&!p.rider&&R()<.7)Lotta.fuga(p,G.x,G.y);setTimeout(()=>UI.toast(FA[R()*3|0]),700)},750)}
  else if(c.fermo6){porta(o);parti(o,.5)}
  else{porta(o);G.cam.yaw=o.a+PI/2+.55;X.barra({txt:'Forza la serratura: fermati nella zona verde',btn:'Forza',zona:[.48,.66],sp:1.1,n:2}).then(r=>{const ok=r.v>.68;TOLTE.push([o.x,o.y]);if(TOLTE.length>40)TOLTE.shift();if(!ok){Snd.squillo&&Snd.squillo();Legge.reato('auto');UI.toast('È scattato l’allarme!')}else{const v=NPC.some(p=>!p.hide&&p.d<14&&p.S&&!p.seated);if(v&&R()<.55){Legge.reato('auto');UI.toast('Qualcuno ti ha visto e ha chiamato la polizia')}else UI.toast('Aperta: nessuno se n’è accorto')}doing({pose:'cook',label:'Colleghi i fili…',dur:1.4,mins:2,fx:{},end(){parti(o,.25+R()*.7)}})})}};
 F.riprendi=()=>{if(!mia)return;F.torna();enterCar();UI.toast('Sei di nuovo sulla tua auto')};
 const vel=c=>Math.abs(c.cv===undefined?c.v||0:c.cv);
 F.vicina=()=>{let b=null,bd=3.1;for(const c of[...Street.cars,...(Street.moving||[])]){if(c.x===undefined||c.vt&&c.vt!=='polizia'||c.pol||c.a===undefined||Street.cars.includes(c)?0:vel(c)>5.5)continue;const m=!c.park&&!c.fermo6;if(m&&c.vt)continue;const d=H(c.x-G.x,c.y-G.y),e=d-(m?.9:0);if(e<bd){bd=e;b=c}}return b};
 X.H.opt.push(o=>{if(G.mode!=='walk'||G.swim||!libero())return;const c=F.vicina();if(c)o.push([c.mia6?.4:1.15,c.mia6?'Riprendi la tua auto':c.fermo6?'Sali su quest’auto':'Ruba l’auto',()=>F.ruba(c)]);if(car.rub){const s=set('casa'),[x,y]=W2(s,5.7,-10);if(H(x-G.x,y-G.y)<4.5&&!(mia&&H(mia.x-x,mia.y-y)<6))o.push([1.6,'Fatti riportare qui la tua auto',()=>{const q=[x,y,s.a+PI];if(H(car.x-x,car.y-y)<4)return UI.toast('Prima sposta quella rubata');F.torna(q);UI.toast('La tua auto è di nuovo a casa')}])}});
 X.H.pins.push(P=>{const m=S().mia;if(car.rub&&m)P.push({id:'mia6',n:'La tua auto',d:'È rimasta qui quando ne hai presa un’altra',x:m[0],y:m[1]})});
 /* la zona si ricostruisce quando ti sposti: le auto rubate non ricompaiono, la tua resta al suo posto */
 let ref=null;X.H.step.push(()=>{if(Legge.film&&car.rub)F.torna();if(ref===Street.cars)return;if(TOLTE.length)Street.cars=Street.cars.filter(c=>!c.park||!TOLTE.some(t=>H(t[0]-c.x,t[1]-c.y)<1));if(mia&&H(mia.x-G.x,mia.y-G.y)<260&&!Street.cars.includes(mia))Street.cars.push(mia);ref=Street.cars});
 const l0=X.load;X.load=o=>{l0(o);const r=S().rub;if(r&&r.col&&r.col.length===3){for(const k of['m7','h7'])car[k]=r[k]===null?undefined:r[k];car.sup=r.sup;car.vt=r.vt||undefined;car.col=r.col;car.nocol=1;car.mod=undefined;car.rub=1;const m=S().mia;if(m){mia={x:m[0],y:m[1],a:m[2],z:.045,col:[.2,.006,.005],sup:1,nocol:1,v:0,roll2:0,e:77,fermo6:1,mia6:1,d:0};const c0={...car};car.rub=0;applica0();mia.col=[...car.col];mia.mod=car.mod;car.col=c0.col;car.mod=undefined;car.rub=1}}};
 return F})();
