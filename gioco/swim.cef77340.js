// Il nuoto: stile libero e galleggiamento. Le mani seguono la traiettoria vera della bracciata,
// gomito e spalla si ricavano da li: cosi il braccio non puo girare al contrario.
const Swim=(()=>{const S={},T=Math.PI*2;
const v3={s:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],a:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],m:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l:a=>Math.hypot(a[0],a[1],a[2]),n(a){const l=v3.l(a)||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const cols=(a,b,c)=>new Float32Array([...a,0,...b,0,...c,0,0,0,0,1]),tp=m=>new Float32Array([m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,0,0,0,1]),rot=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]];
const eul=(x,y,z)=>M4.mul(M4.rz(z),M4.mul(M4.rx(x),M4.ry(y)));
/* media fra due rotazioni, riportata ortogonale */
S.mix=(a,b,k)=>{if(k>=1)return b;if(k<=0)return a;const X=v3.n([lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)]);let Y=[lerp(a[4],b[4],k),lerp(a[5],b[5],k),lerp(a[6],b[6],k)];Y=v3.n(v3.a(Y,X,-v3.d(X,Y)));return cols(X,Y,v3.x(X,Y))};
/* spline periodica: chiavi [tempo, x, y, z] */
const spl=(K,t)=>{t-=Math.floor(t);const n=K.length;let i=n-1;for(let j=0;j<n;j++)if(t>=K[j][0])i=j;if(t<K[0][0])i=n-1;const g=j=>{const q=Math.floor(j/n),k=K[((j%n)+n)%n];return[k[0]+q,k[1],k[2],k[3]]};let tt=t;if(t<K[0][0])tt=t+1;const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),h=c[0]-b[0],u=(tt-b[0])/h,o=[];for(let j=1;j<4;j++){const m0=(c[j]-a[j])/(c[0]-a[0])*h,m1=(d[j]-b[j])/(d[0]-b[0])*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[j]+(u3-u2)*m1)}return o};
/* bracciata: polso rispetto alla spalla (fuori, avanti, su) in unita di lunghezza del braccio */
const HAND=[[.00,-.04,.86,.02],[.10,-.05,.97,-.10],[.21,.06,.84,-.42],[.31,.05,.42,-.74],[.41,.00,.00,-.80],[.51,.05,-.42,-.66],[.59,.14,-.72,-.34],[.655,.26,-.70,.04],[.74,.44,-.32,.16],[.83,.42,.16,.20],[.92,.18,.62,.18]];
/* dove punta il gomito: sempre in fuori e in alto */
const POLE=[[.00,.75,.10,.70],[.15,.80,.15,.60],[.31,.85,.25,.50],[.50,.80,.00,.60],[.62,.55,-.20,.85],[.74,.35,.05,1.],[.86,.40,.15,.95]];
/* verso del palmo */
const PALM=[[.00,.15,-.10,-1.],[.12,.10,-.35,-.95],[.25,.0,-.90,-.45],[.45,.0,-1.,-.10],[.60,-.45,-.80,.10],[.75,-.30,-.70,-.60],[.90,.05,-.30,-.95]];
const REST=new Map(),rest=k=>{let r=REST.get(k);if(r)return r;const b=E.rest[k];r={};for(const s of[1,-1]){const o=s>0?5:9,t=s>0?21:22,d0=v3.s(b[o+1],b[o]),f0=v3.s(b[o+2],b[o+1]),h=v3.s(b[o+3],b[o+2]),th=v3.s(b[t],b[o+2]),a=v3.l(d0),c=v3.l(f0),D=v3.n(d0),H=v3.n(v3.x(D,[0,1,0]));const n=v3.n(v3.m(v3.x(h,th),-s));r[s]={a,c,D,H,F:v3.n(f0),B0:tp(cols(D,H,v3.x(D,H))),palm:n,L:a+c}}REST.set(k,r);return r};
/* rotazione minima da a verso b */
const arc=(a,b)=>{const x=v3.x(a,b),s=v3.l(x),c=v3.d(a,b);return s<1e-5?M4.id():M4.ax(x,Math.atan2(s,c))};
/* braccio: M rotazione del torace, sh spalla, tg polso, pole gomito, pw palmo (tutto nel riferimento del corpo) */
const arm=(R,M,sh,tg,pole,pw,sd,cup,wf)=>{const q=R[sd],Mi=tp(M);let t=v3.s(tg,sh),L=v3.l(t);const mx=(q.a+q.c)*.985;if(L>mx){t=v3.m(t,mx/L);L=mx}const mn=q.a*.55;if(L<mn){t=v3.m(t,mn/L);L=mn}const e=v3.m(t,1/L);let p=v3.n(v3.a(pole,e,-v3.d(pole,e)));const c=clamp((q.a*q.a+L*L-q.c*q.c)/(2*q.a*L),-1,1),s=Math.sqrt(1-c*c),u=v3.a(v3.m(e,c),p,s),El=v3.m(u,q.a),f=v3.n(v3.s(t,El)),h=v3.n(v3.x(p,e));
 // dal mondo al torace
 const ul=rot(Mi,u),hl=rot(Mi,h),A=M4.mul(cols(ul,hl,v3.x(ul,hl)),q.B0),MA=M4.mul(M,A),fl=rot(tp(MA),f);let B=arc(q.F,fl);let MB=M4.mul(MA,B);
 const pn=rot(MB,q.palm),w=v3.n(v3.a(pw,f,-v3.d(pw,f))),pf=v3.n(v3.a(pn,f,-v3.d(pn,f)));let tw=Math.atan2(v3.d(v3.x(pf,w),f),v3.d(pf,w));tw=clamp(tw,-1.25,1.25);B=M4.mul(M4.ax(fl,tw*.45),B);
 return[A,B,M4.mul(M4.ax(q.F,tw*.55),M4.rx(wf||0)),M4.rx(cup)]};
/* braccio che porta il polso in un punto (coordinate del corpo a riposo) */
S.reach=(sx,sd,w,pole,palm,cup,wf)=>{const R=rest(sx),b=E.rest[sx],k=sx[0]==='f'?.92:1,o=b[2];return arm(R,M4.id(),v3.s(b[sd>0?5:9],o),v3.s([w[0]*k,w[1],w[2]],o),pole,palm,sd,cup,wf)};
/* pose complete: matrici locali per osso */
S.pose=(p,dt)=>{const R=rest(p.av||p.sx),b=E.rest[p.av||p.sx],o={},t=G.time+(p.seed||0)*3,u=smooth(0,1,p.swM||0),f=p.sph||0,run=p.swR||0;
 const chain=(m0,m1,m2)=>{const M=M4.mul(M4.mul(m0,m1),m2);const q1=rot(m0,v3.s(b[1],b[0])),q2=rot(M4.mul(m0,m1),v3.s(b[2],b[1])),c=v3.a(q1,q2);return{M,sh:s=>v3.a(c,rot(M,v3.s(b[s>0?5:9],b[2])))}};
 const C={},W={};// stile libero
 if(u>.001){const rl=-(.50+.06*run)*Math.cos(T*(f-.75)),pit=-(Math.PI/2-.07);C[0]=M4.mul(M4.rx(pit),M4.rz(rl*.62));C[1]=eul(.02,0,rl*.16);C[2]=eul(.05,.03*Math.sin(T*f),rl*.22);
  const n=Math.floor(f),br=(n%2===0?1:0)*smooth(.40,.60,f-n)*(1-smooth(.82,.97,f-n)),hd=-rl*.95-br*.92;C[3]=eul(.10,0,hd*.40);C[4]=eul(.16-.10*br,-.10*br,hd*.60);
  const c=chain(C[0],C[1],C[2]);for(const s of[1,-1]){const ph=s>0?f:f+.5,h=spl(HAND,ph),e=spl(POLE,ph),k=spl(PALM,ph),L=R[s].L,sh=c.sh(s),q=ph-Math.floor(ph),cup=.10+.18*smooth(.56,.68,q)*(1-smooth(.86,.98,q)),A=arm(R,c.M,sh,v3.a(sh,[h[0]*s*L,h[1]*L,h[2]*L]),[e[0]*s,e[1],e[2]],[k[0]*s,k[1],k[2]],s,cup,-.12*smooth(.14,.30,q)*(1-smooth(.45,.60,q))),i=s>0?5:9;C[i]=A[0];C[i+1]=A[1];C[i+2]=A[2];C[i+3]=A[3];C[i>5?22:21]=M4.id();C[i>5?24:23]=A[3];
   const kf=T*(f*3)+(s>0?0:Math.PI),am=.19+.05*run,hs=Math.sin(kf),j=s>0?13:17;C[j]=eul(.02+am*hs,-s*.03,-rl*.20);C[j+1]=eul(-(.10+.42*Math.pow(Math.max(0,Math.sin(kf-1.15)),1.4)),0,0);C[j+2]=eul(-.72+.16*Math.sin(kf-1.9),s*.10,0);C[j+3]=eul(-.16,0,0)}C.z=-.115+.018*Math.cos(T*(2*f-.3))}
 if(u<.999){const tt=t*2.5,bob=.028*Math.sin(tt*.5);W[0]=eul(-.20+.03*Math.sin(tt*.5),0,.05*Math.sin(tt*.25));W[1]=eul(.05,0,0);W[2]=eul(.06,.02*Math.sin(tt*.5),0);W[3]=eul(.08,0,0);W[4]=eul(.12+.03*Math.sin(t*.6),0,.18*Math.sin(t*.35));
  const c=chain(W[0],W[1],W[2]);for(const s of[1,-1]){const L=R[s].L,sh=c.sh(s),g=Math.sin(tt),v=Math.cos(tt),A=arm(R,c.M,sh,v3.a(sh,[s*(.44+.27*g)*L,(.60-.10*g*g)*L,(-.40+.05*Math.sin(tt*2))*L]),[s*.75,-.35,-.55],[s*-.38*v,-.05,-1],s,.12,-.10),i=s>0?5:9;W[i]=A[0];W[i+1]=A[1];W[i+2]=A[2];W[i+3]=A[3];W[i>5?22:21]=M4.id();W[i>5?24:23]=A[3];
   const kf=tt*.8+(s>0?0:Math.PI),j=s>0?13:17;W[j]=eul(.62+.24*Math.sin(kf),-s*(.20+.10*Math.cos(kf)),0);W[j+1]=eul(-.95-.45*Math.cos(kf+.4),0,0);W[j+2]=eul(-.25+.25*Math.sin(kf+.8),0,0);W[j+3]=eul(0,0,0)}W.z=-.545+bob}
 for(let i=0;i<25;i++){const a=W[i],c=C[i];o[i]=u>=.999?c:u<=.001?a:S.mix(a||M4.id(),c||M4.id(),u)}
 return{q:o,z:u>=.999?C.z:u<=.001?W.z:lerp(W.z,C.z,u)}};
// ---- schizzi, schiuma e onde lasciate dal corpo
const N=900,D=Array.from({length:N},()=>({l:0})),buf=new Float32Array(N*5);let di=0;S.foam=[];
S.drop=(x,y,z,vx,vy,vz,s,l)=>{const d=D[di=(di+1)%N];Object.assign(d,{x,y,z,vx,vy,vz,s,l,L:l})};
S.splash=(x,y,wl,n,pw,a)=>{for(let i=0;i<n;i++){const q=Math.random()*T,r=Math.random();S.drop(x+Math.cos(q)*.07,y+Math.sin(q)*.07,wl+.01,Math.cos(q)*pw*.55*r+(a?a[0]:0),Math.sin(q)*pw*.55*r+(a?a[1]:0),pw*(.45+.75*Math.random()),.006+.016*Math.random()*Math.random(),.35+.35*Math.random())}};
S.ring=(x,y,k,f)=>{S.foam.unshift([x,y,0,k,f||0]);if(S.foam.length>16)S.foam.pop()};
S.tick=(p,dt)=>{// p nuota: eventi legati alla fase
 const far=p.d>30,bw=(i,l)=>boneW(p,i,l);if(!p.S||!p.G)return;const u=p.swM||0;p.fx=(p.fx||0)-dt;
 if(u>.5){const h=Math.floor((p.sph||0)*2);if(h!==p.sh){p.sh=h;const i=h%2===0?8:12,w=bw(i);S.ring(w[0],w[1],1);if(!far){S.splash(w[0],w[1],p.wl,p===me?13:6,.95,[-Math.sin(p.a)*.5,Math.cos(p.a)*.5]);if(p===me)Snd.stroke()}}
  if(p.fx<0){p.fx=.075;for(const i of[16,20]){const w=bw(i);if(w[2]>p.wl-.13){if(Math.random()<.6)S.ring(w[0],w[1],.55);if(!far)S.splash(w[0],w[1],p.wl,3,.75)}}for(const i of[6,7,10,11]){const w=bw(i);if(w[2]>p.wl+.05&&!far&&Math.random()<.55)S.drop(w[0],w[1],w[2]-.03,p.v*-Math.sin(p.a)*.6,p.v*Math.cos(p.a)*.6,0,.007+.006*Math.random(),.6)}const w=bw(3);S.ring(w[0],w[1],.35)}}
 else if(p.fx<0){p.fx=.5;const w=bw(Math.random()<.5?8:12);S.ring(w[0],w[1],.4)}};
S.step=(dt,wl)=>{let n=0;for(const d of D){if(d.l<=0)continue;d.l-=dt;d.vz-=9.8*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.z<wl&&d.vz<0){d.l=0;continue}const o=n++*5;buf[o]=d.x;buf[o+1]=d.y;buf[o+2]=d.z;buf[o+3]=d.s;buf[o+4]=clamp(d.l/d.L*2,0,1)}S.n=n;S.buf=buf;if(S.bulge)S.bulge.t+=dt;for(const f of S.foam)f[2]+=dt;S.foam=S.foam.filter(f=>f[2]<(f[4]?4.5:2.6))};
return S})();
