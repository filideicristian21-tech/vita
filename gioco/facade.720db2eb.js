// Facciate in rilievo: balconi, solette, lesene, frangisole, cornici e impianti sui tetti attorno al giocatore
const Fac=(()=>{const F={n:0,cells:[],R:430,ok:false},S1=b=>(b*73+41)&255,S2=b=>(b*151+7)&255;
 /* stile dell'edificio: la stessa tabella sta nello shader */
 const style=(t,by,h,w,d)=>{if(h<7||Math.min(w,d)<3.5)return 0;const s=S2(by);return t===4?(s<120?1:s<190?2:3):t===1?(s<150?4:s<205?5:6):t===6?(s<110?5:s<200?4:6):t===2||t===3||t===7?(s<90?7:s<150?8:s<200?9:10):0};
 F.style=style;F.fw=(t,by)=>t===0?4.2:t===2||t===3||t===7?(S1(by)<128?1.55:2.4):t===4?3:3.2+1.2*S1(by)/255;F.fh=t=>t===0?3.3:3.7;
 const K=12;let A=null,cap=0,job=null,at=null,hk=0,buf=null;
 const rnd=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
 function*make(gx,gy,R,cap){const L=[],S=E.D.S,q=v=>(v/65535-.5)*S,raw=E.rawB,dv=new DataView(raw.buffer);let c=0;
  for(const t of E.TB){if(Math.abs(t.x-gx)>1000+R||Math.abs(t.y-gy)>1000+R)continue;for(let i=t.s;i<t.s+t.n;i++){if(!(++c&2047))yield;const o=i*12,x=q(dv.getUint16(o,true));if(x-gx>R||gx-x>R)continue;const y=q(dv.getUint16(o+2,true)),D=Math.hypot(x-gx,y-gy);if(D>R)continue;const T=raw[o+9];if(T===8||T===9||(T===0&&D>250))continue;const a=raw[o+8]/256*Math.PI;L.push({x,y,D,h:dv.getUint16(o+4,true)/10,w:raw[o+6]/2,d:raw[o+7]/2,a,c:Math.cos(a),s:Math.sin(a),t:T,by:raw[o+11],gz:raw[o+10]?Hill.at(x,y):0,j:dv.getUint16(o,true)/65535*913+dv.getUint16(o+2,true)/65535*377})}}
  L.sort((a,b)=>a.D-b.D);yield;
  // corpi con lo stesso centro: quello stretto comincia sopra quello largo
  const cen=new Map();for(const b of L){const k=Math.round(b.x)+','+Math.round(b.y);const l=cen.get(k);l?l.push(b):cen.set(k,[b])}
  for(const l of cen.values())for(const b of l){b.z0=0;b.top=1;for(const o of l){if(o!==b&&o.h<b.h&&o.w>b.w)b.z0=Math.max(b.z0,o.h);if(o.h>b.h)b.top=0}}
  const out=new Map();let n=0;const cs=130;let W=null,B=null,dm=1;const base=(x,y,z,sx,sy,sz,m,fr,yaw)=>{if(sz<=0||sx<=0||sy<=0)return;W.push(B.x+x*B.c-y*B.s-gx,B.y+x*B.s+y*B.c-gy,z+B.gz,yaw===undefined?B.a:B.a+yaw,sx,sy,sz,m,B.j,B.by/255,B.t,fr||R);n++};
  const ring=(D,z,h,m,fr)=>base(0,0,z,2*(B.w+D),2*(B.d+D),h,m,fr);
  /* pezzo su una faccia: k faccia, u centro lungo la faccia, l lunghezza, da o0 a o1 verso fuori */
  const face=(k,u,l,o0,o1,z,h,m,fr)=>{const s=k&1?-1:1,o=(o0+o1)/2,p=o1-o0;if(k<2)base(s*(B.w+o),u,z,p,l,h,m,fr);else base(u,s*(B.d+o),z,l,p,h,m,fr)};
  for(const b of L){if(n>cap)break;if(!(c++&7))yield;if(E.hide[2]&&Math.hypot(b.x-E.hide[0],b.y-E.hide[1])<7)continue;if(SPOTS.some(k=>{const s=E.sets[k];return Math.hypot(s.x-b.x,s.y-b.y)<30}))continue;
   const ck=Math.floor(b.x/cs)*4096+Math.floor(b.y/cs);W=out.get(ck);if(!W)out.set(ck,W=[]);B=b;const{h,w,d,t,by,D}=b,s1=S1(by),s2=S2(by),nf=Math.max(1,Math.round(h/F.fh(t))),fh=h/nf,st=style(t,by,h,w,d),f0=Math.max(1,Math.ceil((b.z0+.5)/fh)),r=k=>rnd(b.j,k);
   const bays=k=>{const Wf=k<2?2*d:2*w,nb=Math.max(1,Math.round(Wf/F.fw(t,by)));return[nb,Wf/nb,Wf]},nr=D<230;
   if(t===0){ // case: camino, sfiati, portico, condizionatore sul fianco
    const pt=((by*37)&255)<222,m=Math.min(w,d),ri=pt?Math.min(m*.40,3.4):0;if(!pt){ring(.07,h-.12,.18,1);ring(.02,h,.55,9)}
    if(D<220){if(pt){const lx=w>=d;if(s1&1)base(lx?w*.45*(s2&1?1:-1):m*.35,lx?m*.35:d*.45*(s2&1?1:-1),h,.75,.75,ri+.75,0,220);for(let i=0;i<2;i++){const u=(r(i+4)-.5)*m*.9,v=(r(i+7)-.5)*.5*m;base(u,v,h+ri*(1-Math.abs(lx?v:u)/m)-.1,.12,.12,.45,3,120)}}
     else base(w*.35*(s1&1?1:-1),d*.3,h+.1,1.3,1.1,.9,4,220);
     const k=(s1>>2)&3,Wf=k<2?2*d:2*w,l=Math.min(3.6,Wf*.42);if(s2<170){face(k,Wf*.12,l,0,1.7,2.55,.16,1,190);for(const e of[-1,1])face(k,Wf*.12+e*(l/2-.12),.14,1.5,1.64,0,2.55,1,130)}
     const k2=(k+1)&3;face(k2,(r(9)-.5)*2,.9,.05,.42,.1,.75,4,120);
     if(s2>190){const q=(k+2)&3,Wg=q<2?2*d:2*w,l2=Math.min(5,Wg*.6);face(q,0,l2,0,2.8,2.5,.13,6,170);for(const e of[-1,1])face(q,e*(l2/2-.15),.14,2.55,2.7,0,2.5,1,120)}}
    continue}
   if(t===5){ring(.18,h-.35,.42,3);if(D<260){for(let i=0;i<4;i++)base((i-1.5)*w*.45,0,h,1.6,Math.min(3,d*.5),1.1,4,240);for(let k=0;k<4;k++){const[nb,f]=bays(k);for(let i=0;i<nb;i++)face(k,(i+.91-nb/2)*f,2.6,0,1.5,5.05,.14,3,200)}}continue}
   const tall=h>60,G_=t===2||t===3||t===7,ph=(G_?h>9:t===1?h>26:h>17);
   // tetto: parapetto, corona, locale macchine, unita di trattamento aria
   ring(t===1||t===6?.38:.10,h-.42,t===1||t===6?.40:.30,t===1||t===6?1:G_?3:1);if(G_&&tall&&b.top&&s1>90)ring(.03,h,3+4*r(3),12);else ring(.02,h,1.15,9);
   if(b.top){const m=Math.min(w,d);if(m>5){base(0,(r(1)-.5)*d*.4,h,w*.8,d*.7,tall?4.2:2.9,0);if(tall&&s1>150){base(0,0,h+3,.7,.7,14+20*r(2),13);base(0,0,h+3,1.6,1.6,3,3)}
     if(D<330){const nu=Math.min(6,Math.floor(w/2.2));for(let i=0;i<nu;i++)for(const e of[-1,1])if(r(i*3+e)<.75)base((i+.5-nu/2)*2.3,e*(d*.72),h+.18,1.7,1.35,1.5,4,300)}if(!tall&&D<260){base(w*.62,-d*.2,h+.3,1.9,1.9,1.9,10,240);base(-w*.62,d*.1,h+.3,1.5,1.5,1.7,10,240)}}}
   // pensilina e fascia sopra il piano terra
   if(b.z0===0&&h>9){if(s1&2)ring(1.15,fh-.02,.20,G_?3:1);else ring(.22,fh-.05,.42,G_?3:1)}
   if(ph){if(!G_&&h>20)ring(.32,h-fh-.1,.35,1);if(!G_&&s1&4)ring(.16,2*fh-.1,.25,1)}else if(st===1||st===2){const Dp=st===1?1.6:1.5,g=tall?2:1;for(let f=Math.max(f0,g);f<nf;f++){ring(Dp,f*fh-.24,.26,1);ring(Dp-.05,f*fh+.02,1.02,st===1?2:14)}ring(Dp,h-.06,.30,1);
     if(st===2)for(let k=0;k<4;k++){const[nb,f]=bays(k);for(let i=2;i<nb;i+=2)face(k,(i-nb/2)*f,.18,0,Dp-.03,Math.max(f0,g)*fh,h-Math.max(f0,g)*fh,1)}
     else if(nr)for(let k=0;k<4;k++){const[nb,f]=bays(k);for(let i=3;i<nb;i+=3)face(k,(i-nb/2)*f,.07,0,Dp-.1,Math.max(f0,g)*fh,h-Math.max(f0,g)*fh,2,230)}
     if(D<110)for(let k=0;k<4;k++){const[nb,f]=bays(k);for(let fl=Math.max(f0,g);fl<Math.min(nf,12);fl++)for(let i=0;i<nb;i++){const v=rnd(b.j+i*7+k,fl);if(v<.16)face(k,(i+.5-nb/2)*f,.75,.85,1.25,fl*fh+.03,.5+v*3,8,110);else if(v<.3)face(k,(i+.5-nb/2)*f,.62,.35,.95,fl*fh+.03,.78,15,110)}}}
   else if(st===3){for(let f=f0;f<=nf;f++){ring(.62,f*fh-.10,.10,3)}if(D<260)for(let k=0;k<4;k++){const[nb,f]=bays(k);for(let i=0;i<=nb;i+=2)face(k,(i-nb/2)*f,.10,0,.55,f0*fh,h-f0*fh,3,250)}}
   else if(st===4){for(let k=0;k<4;k++){const[nb,f]=bays(k);const p=nb>7?3:2,o=(s1>>k)&1;if(nb<2)continue;for(let i=o;i<nb;i+=p){if(D>330)break;const u=(i+.5-nb/2)*f,l=Math.min(f-.25,3.4),sol=s1&4;for(let fl=f0;fl<nf;fl++){if(rnd(b.j+i,fl+k*31)<.06)continue;face(k,u,l,-.1,1.32,fl*fh-.13,.17,1,330);face(k,u,l-.06,-.02,1.28,fl*fh+.04,.98,sol?14:5,sol?320:210);if(D<95&&fl<9){const v=rnd(b.j+i*3+k,fl+9);if(v<.4)face(k,u+l*.28,.7,.75,1.15,fl*fh+.05,.45+v,8,95);if(v>.3&&v<.75)face(k,u-l*.25,.55,.45,1.0,fl*fh+.05,.80,15,95)}}}}
     if(D<150&&t!==4)for(let k=0;k<4;k++){const[nb,f]=bays(k);for(let fl=f0;fl<Math.min(nf,10);fl++)for(let i=0;i<nb;i++)if(rnd(b.j+i*5+k,fl*3)<.13&&((i-((s1>>k)&1))%(nb>7?3:2)))face(k,(i+.12-nb/2)*f,.82,.04,.40,fl*fh+.25,.58,4,150)}
     if(h>13)ring(.14,(nf>2?2:1)*fh-.1,.22,1)}
   else if(st===5){for(let k=0;k<4;k++){const[nb,f]=bays(k);for(let i=0;i<=nb;i++)face(k,(i-nb/2)*f,.55,-.1,.36,fh+.1,h-fh-.4,s1&16?1:0,360)}for(let f=2;f<nf;f+=s1&32?1:2)ring(.20,f*fh-.10,.20,1)}
   else if(st===6){if(D<200)for(let k=0;k<4;k++){const[nb,f]=bays(k);for(let fl=f0;fl<Math.min(nf,14);fl++)for(let i=0;i<nb;i++){const u=(i+.5-nb/2)*f,l=f*.70;face(k,u,l,0,.42,fl*fh+fh*.84,.10,s1&8?3:1,200);if(D<130){face(k,u-l/2,.08,0,.42,fl*fh+fh*.24,fh*.6,s1&8?3:1,130);face(k,u+l/2,.08,0,.42,fl*fh+fh*.24,fh*.6,s1&8?3:1,130)}}}for(let f=2;f<nf;f+=3)ring(.12,f*fh-.08,.16,1)}
   else if(st===7){for(let k=0;k<4;k++){const[nb,f]=bays(k),p=f<2?2:1;for(let i=0;i<=nb;i+=p)face(k,(i-nb/2)*f,.13,-.02,.42,Math.max(b.z0,fh*(tall?1:.98)),h-Math.max(b.z0,fh)+(tall?1.6:0),3,380)}for(let f=f0+9;f<nf;f+=10)ring(.05,f*fh-.02,fh,12)}
   else if(st===8){for(let f=f0;f<nf;f++)ring(.46,f*fh-.09,.11,s1&16?1:3);for(const e of[-1,1])for(const g of[-1,1])base(e*(w+.1),g*(d+.1),b.z0,.9,.9,h-b.z0,3)}
   else if(st===9){for(let f=f0+4;f<nf-2;f+=6)ring(.5,f*fh-.45,.95,1);for(const e of[-1,1])for(const g of[-1,1])base(e*(w-.5),g*(d-.5),b.z0,2.4,2.4,h-b.z0+1.8,1);ring(.5,h-.5,1.7,1);ring(.44,h+1.0,.25,3)}
   else if(st===10){const k=s1&1?0:2;for(const q of[0,1])face(k+q,((s1>>3)&3)*(k?w:d)*.18-(k?w:d)*.27,Math.min(5,(k?w:d)*.45),-.1,.95,b.z0,h-b.z0+3.4,1);for(let f=f0+7;f<nf;f+=8)ring(.06,f*fh-.02,.7,3)}}
  yield;const P=new Float32Array(n*K),C=[];let i=0;for(const[k,l]of out){if(!l.length)continue;let zt=0;for(let j=0;j<l.length;j+=K)zt=Math.max(zt,l[j+2]+l[j+6]);const ky=((k+2048)%4096+4096)%4096-2048,kx=Math.round((k-ky)/4096);C.push({x:(kx+.5)*cs,y:(ky+.5)*cs,s:i,n:l.length/K,h:zt});P.set(l,i*K);i+=l.length/K}
  return{P,C,n:i,a:[gx,gy],R}}
 F.tick=(ms=2.2)=>{const R=G.q<.6?300:G.q<.8?370:430,hh=E.hide[0]+E.hide[2];if(!job&&(!at||Math.hypot(at[0]-G.x,at[1]-G.y)>(G.mode==='car'?75:45)||hk!==hh||Math.abs(R-F.R)>1)){at=[G.x,G.y];hk=hh;F.R=R;job=make(G.x,G.y,R,G.q<.6?4500:G.q<.8?7500:12000)}
  if(!job)return;const t=performance.now();for(;;){const r=job.next();if(r.done){job=null;E.setFac(r.value);F.n=r.value.n;F.ok=true;return}if(performance.now()-t>ms)return}};
 F.now=()=>{at=null;job=null;F.tick(1e9)};return F})();
