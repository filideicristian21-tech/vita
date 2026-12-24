// Passo, corsa e postura: i piedi restano piantati dove toccano terra, ginocchia e caviglie si ricavano da li
const Gait=(()=>{const g={},T=Math.PI*2;
 /* lunghezza del ciclo (due passi) in metri alla velocita data, per una persona alta 1,80 */
 g.stride=v=>lerp(1.50*Math.pow(clamp(v,.25,3)/1.4,.46),1.02+.46*v,smooth(2.05,2.7,v));
 g.adv=(p,v,dt)=>{p.ph+=v*dt*T/(Moca.ok?Moca.stride(p,Math.max(v,.25)):g.stride(v))};
 const cub=(K,x)=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],h=c[0]-b[0],u=clamp((x-b[0])/h,0,1),m0=(c[1]-a[1])/((c[0]-a[0])||1)*h,m1=(d[1]-b[1])/((d[0]-b[0])||1)*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[1]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[1]+(u3-u2)*m1};
 /* inclinazione del piede: punta su positiva. Appoggio e volo */
 const WS=[[0,.33],[.10,.12],[.19,0],[.36,0],[.56,-.03],[.74,-.17],[.90,-.58],[1,-.92]],WF=[[0,-.92],[.16,-.88],[.34,-.48],[.52,-.10],[.68,.08],[.86,.28],[1,.33]],RS=[[0,.10],[.14,0],[.42,0],[.62,-.18],[.82,-.55],[1,-.95]],RF=[[0,-.95],[.22,-1.25],[.48,-1.05],[.70,-.40],[.88,.06],[1,.10]];
 const geo=new Map(),G0=k=>{let r=geo.get(k);if(r)return r;const R=E.rest[k];r={};for(const s of[1,-1]){const h=s>0?13:17,a=R[h],b=R[h+1],c=R[h+2],d=R[h+3],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[c[0]-b[0],c[1]-b[1],c[2]-b[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];r[s]={h,L1:Math.hypot(...t),L2:Math.hypot(...q),a1:Math.atan2(t[1],Math.hypot(t[0],t[2])),a2:Math.atan2(q[1],Math.hypot(q[0],q[2])),l0:Math.atan2(w[0],-w[2]),off:[a[0]-R[0][0],a[1]-R[0][1],a[2]-R[0][2]],A:c,B:d,heel:-.085,ball:Math.min(.125,d[1]+.02)}}r.z0=R[0][2];r.x0=R[0][0];r.y0=R[0][1];r.leg=Math.hypot(R[15][0]-R[13][0],R[15][1]-R[13][1],R[15][2]-R[13][2]);geo.set(k,r);return r};g.geo=G0;
 const tp=m=>new Float32Array([m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,0,0,0,1]);
 /* caviglia nello spazio del corpo: tallone o avampiede fermi a terra, piede inclinato di th */
 const ank=(q,x,y,th,lift)=>{const pv=th>0?q.heel:q.ball,ay=q.A[1]-pv,az=q.A[2],c=Math.cos(th),s=Math.sin(th);return[x,y+pv+ay*c-az*s,ay*s+az*c+lift]};
 /* gamba: PM rotazione del bacino, hp anca, a caviglia, th piede, toe dita */
 const leg=(Q,q,PM,hp,a,th,toe,out)=>{const dx=a[0]-hp[0],dy=a[1]-hp[1],dz=a[2]-hp[2],dn=Math.hypot(dx,dz),mx=(q.L1+q.L2)*.9985;let r=Math.hypot(dn,dy);r=clamp(r,Math.abs(q.L1-q.L2)+.12,mx);const ps=Math.atan2(dy,dn),ph=q.l0-Math.atan2(dx,-dz),A1=Math.acos(clamp((q.L1*q.L1+r*r-q.L2*q.L2)/(2*q.L1*r),-1,1)),A2=Math.acos(clamp((q.L2*q.L2+r*r-q.L1*q.L1)/(2*q.L2*r),-1,1)),t1=ps+A1-q.a1,t2=ps-A2-q.a2;Q[q.h]=M4.mul(tp(PM),M4.mul(M4.ry(ph),M4.rx(t1)));Q[q.h+1]=M4.rx(t2-t1);Q[q.h+2]=M4.mul(M4.rx(th-t2),M4.mul(M4.ry(-ph),M4.rz(out)));Q[q.h+3]=M4.rx(toe)};
 g.leg=leg;g.ank=ank;const PMx=b=>M4.mul(M4.rz(b[2]),M4.mul(M4.rx(b[0]),M4.ry(b[1])));
 /* passo o corsa. B sono gli angoli gia ammorbiditi del busto */
 g.walk=(p,B)=>{const q0=G0(p.av||p.sx),v=p.v/(p.sc||1),r=smooth(2.0,2.9,v),am=smooth(.05,.9,v),st=lerp(.62,lerp(.40,.31,smooth(2.6,5,v)),r),SL=g.stride(p.v)/(p.sc||1),R=SL*st,k0=q0.leg/.84,Q={},PM=PMx(B[0]),F=[];const sty=p.seed*7.7%1,wd=lerp(.052+.022*sty,.030,r);
  let top=1e9;for(const s of[1,-1]){const q=q0[s],u=(((p.ph/T+(s>0?0:.5))%1)+1)%1;let th,y,lift=0,on=0;const yA=R*lerp(.455,.36,r),yB=yA-R;if(u<st){const x=u/st;th=lerp(cub(WS,x),cub(RS,x),r);y=yA-SL*u;on=1}else{const x=(u-st)/(1-st);th=lerp(cub(WF,x),cub(RF,x),r);const m=-SL*(1-st)*lerp(.55,.45,r),x2=x*x,x3=x2*x;y=(2*x3-3*x2+1)*yB+(x3-2*x2+x)*m+(-2*x3+3*x2)*yA+(x3-x2)*m;lift=lerp(.030*Math.sin(Math.PI*Math.pow(x,.85)),lerp(.20,.34,smooth(2.6,5.2,v))*Math.pow(Math.sin(Math.PI*Math.pow(x,.80)),1.25),r)}
   th*=lerp(.45,1,am);const h=M4.pt(PM,q.off),a=ank(q,s*wd,y,th,lift*am);F.push([s,q,h,a,th,u,on])}
  // il corpo passa sopra la gamba d'appoggio come un pendolo e oscilla di lato verso di lei
  const f=p.ph,sx=Math.sin(f)*lerp(.020,.010,r)*am;let z=q0.z0*lerp(.994,.955,r)+lerp(-.016*Math.cos(2*f-.55),.030*Math.cos(2*f-T*st),r)*am;
  for(const[s,q,h,a,th,u,on]of F){if(!on)continue;const dx=a[0]-h[0]-sx,dy=a[1]-h[1],L=(q.L1+q.L2)*lerp(.996,.985,r),zz=a[2]-h[2]+Math.sqrt(Math.max(.05,L*L-dx*dx-dy*dy)),e=lerp(1,0,smooth(.86,1,u/st));top=Math.min(top,zz+(1-e)*.05)}
  if(top<9){const d=.012,m=(z+top-Math.sqrt((z-top)*(z-top)+d*d))/2;z=m+d*.3}
  for(const[s,q,h,a,th,u,on]of F)leg(Q,q,PM,[h[0]+sx,h[1],h[2]+z],a,th,Math.max(0,on?-th*.92:-th*.55*Math.max(0,1-(u-st)/(1-st)*2.4)),-s*lerp(.10,.03,r)*(.5+sty));
  return{q:Q,sx,z}};
 /* in piedi: peso che passa da una gamba all'altra, piedi fermi */
 g.stand=(p,B,t)=>{const q0=G0(p.av||p.sx),Q={},PM=PMx(B[0]),sw=p.sw||0,F=p.seed*3.3%1;const sx=sw*.040+.004*Math.sin(t*.9);let z=q0.z0*1.001-.007*Math.abs(sw);const L=[];for(const s of[1,-1]){const q=q0[s],free=clamp(-s*sw,0,1);const x=s*(.098+.030*free),y=free*(.055+.05*F)-.018+(s>0?.012:-.012),h=M4.pt(PM,q.off);const a=ank(q,x,y,0,0),dx=a[0]-h[0]-sx,dy=a[1]-h[1],Lm=(q.L1+q.L2)*.9982;z=Math.min(z,a[2]-h[2]+Math.sqrt(Math.max(.05,Lm*Lm-dx*dx-dy*dy)));L.push([s,q,h,a,free])}for(const[s,q,h,a,free]of L)leg(Q,q,PM,[h[0]+sx,h[1],h[2]+z],a,0,0,-s*(.12+.16*free));return{q:Q,sx,z}};
 /* braccia, busto e testa durante il passo */
 g.upper=(p,b,arms,t)=>{const v=p.v,r=smooth(2.0,2.9,v),am=smooth(.1,1.1,v),f=p.ph,s1=p.seed*5.1%1,s2=p.seed*9.7%1,sg=p.sx==='f'?1:0,c=Math.cos(f),s=Math.sin(f);const yw=lerp(.085+.03*sg,.11,r)*am,ls=lerp(.045+.030*sg,.05,r)*am,tr=p.trn||0,ac=p.acc_||0;
  // f=0 appoggio del destro davanti: bacino ruotato con il destro avanti, spalle al contrario
  b[0]=[-lerp(.035,.13+.04*smooth(3,5.5,v),r)*am-ac*.030,s*ls*-1+tr*.05*Math.min(1.6,v),c*yw+tr*.05];const th=lerp(.085+.05*s1,.17,r)*am;b[1]=[lerp(.012,-.02,r)-ac*.010,s*ls*.55,-c*yw*.75];b[2]=[lerp(.010,.0,r)+.010*Math.cos(2*f)*am,s*ls*.35,-c*(th*.55)+tr*.06];b[3]=[lerp(.028,.05,r),s*ls*.18,-c*(th*.45)+tr*.06];
  const lx=p.lk?p.lk[0]:0,ly=p.lk?p.lk[1]:0;b[4]=[lerp(-.015,.075,r)+ac*.03+ly+.012*Math.cos(2*f+.6)*am,s*-ls*.4,c*th*.55+tr*.22+lx+.05*Math.sin(t*.41+p.seed*9)*(1-r)];
  for(const e of[1,-1]){const q=f+(e>0?0:Math.PI),C=-Math.cos(q-.12),Cl=-Math.cos(q-.55),i=e>0?5:9,A=lerp(.27+.16*s2,.66,r)*am*(e>0?1:.86+.28*s1);const as=A*C+lerp(-.135,-.12,r);b[i]=[as,-e*lerp(.035+.04*s1,-.03,r),lerp(.05,.10,r)*e];b[i+1]=[lerp(.02+.10*s2+(.17+.12*s1)*(Cl*.5+.5),1.42+.20*Cl,r),0,lerp(.12,.30,r)*e];b[i+2]=[.06*Cl,0,0];b[i+3]=[lerp(.46+.16*s2,.95,r),0,0]}};
 /* sguardo e gesti di chi sta fermo: un gesto ogni tanto, diverso per ciascuno */
 const H=(a,b)=>{const s=Math.sin(a*91.7+b*47.3)*43758.5453;return s-Math.floor(s)};
 g.idle=(p,b,arms,t,dt,me)=>{const T0=8.5+3*(p.seed*3.7%1),tt=t+p.seed*31,n=Math.floor(tt/T0),x=tt/T0-n,h0=g.__h===undefined?H(n,p.seed):g.__h,h=me&&h0>=.45&&h0<.55?.9:h0,e=g.__h===undefined?smooth(.10,.20,x)*smooth(.80,.68,x):1,wk=smooth(0,.12,x);const side=k=>H(k,p.seed+3)<.46?-1:H(k,p.seed+3)<.86?1:.15;p.sw=lerp(side(n-1),side(n),wk*wk*(3-2*wk))*(me?.75:1);const w=p.sw,br=Math.sin(t*1.45);
  b[0]=[.012,w*.052,.03*w+.02*Math.sin(t*.31)];b[1]=[-.010,-w*.040,-.015*w];b[2]=[.010+br*.012,-w*.030,-.02*w];b[3]=[.030+br*.008,-w*.012,0];
  // la testa si gira a scatti lenti, poi si ferma
  const m=tt*.23,mi=Math.floor(m),mf=smooth(0,.16,m-mi),q=k=>(H(k,p.seed+7)-.5)*(H(k,p.seed+11)<.35?1.15:.42);b[4]=[-.02+.05*(H(mi,p.seed+2)-.5)+.01*br,w*.03,lerp(q(mi-1),q(mi),mf)*(me?.55:1)];
  arms(1,-.08+.02*br,-.02,.06+.10*(p.seed*4.9%1));arms(-1,-.06+.02*br,-.025,.09+.08*(p.seed*6.1%1));b[8]=[.46,0,0];b[12]=[.50,0,0];p.ar=null;if(p.umb||p.tel)return;
  const nod=(i,a)=>{const c=b[i]||[0,0,0];b[i]=c.map((v,j)=>lerp(v,a[j],e))},both=f=>{p.ar={w:e,1:f(1),[-1]:f(-1)}},M=(s,q)=>q&&[[q[0][0]*s,q[0][1],q[0][2]],[q[1][0]*s,q[1][1],q[1][2]],[q[2][0]*s,q[2][1],q[2][2]],q[3],q[4]||0];
  if(h<.13){/* guarda l'orologio */p.ar={w:e,1:M(1,[[.035,.285,1.235],[.7,-.1,-1],[0,-.35,-1],.35])};nod(4,[-.34,0,.06]);nod(3,[-.06,0,0])}
  else if(h<.27)both(s=>M(s,[[.198,.070,.985],[.6,-1,0],[-1,-.1,0],.30]));
  else if(h<.37){const s=p.seed*8.3%1<.5?1:-1;p.ar={w:e,[s]:M(s,[[.225,.030,1.075],[1,-.45,-.1],[-.9,.1,-.5],.25,-.35])}}
  else if(h<.45){const u=Math.sin(t*7)*smooth(.3,.35,x)*smooth(.62,.55,x);p.ar={w:e,[-1]:M(-1,[[.135,-.045+.012*u,1.625+.012*u],[.9,.5,.2],[-1,.2,0],.35,.25])};nod(4,[-.13,-.07,.10])}
  else if(h<.55){both(s=>M(s,s>0?[[.050,-.150,.985],[1,-.12,-.1],[0,1,0],.45]:[[.045,-.172,.945],[1,-.12,-.1],[0,1,0],.45]));nod(2,[.03,0,0])}
  else if(h<.67){both(s=>M(s,s>0?[[-.085,.185,1.175],[.9,.1,-.7],[0,-1,.1],.35]:[[-.105,.225,1.225],[.9,.1,-.7],[0,-1,.1],.35]));nod(2,[-.02,0,0])}
  else if(h<.72){const u=Math.sin(x*22);for(const s of[1,-1])nod(s>0?5:9,[-.12+.08*u,-s*.10,0]);nod(4,[.10*u,.16*Math.cos(x*22),0])}};
 /* chi parla muove le mani a frasi, chi ascolta annuisce */
 g.talk=(p,b,arms,t)=>{const tt=t*.62+p.seed*17,n=Math.floor(tt),x=tt-n,h=H(n,p.seed+1),h0=H(n-1,p.seed+1),e=smooth(0,.30,x),a=lerp(h0,h,e),beat=Math.sin(t*(4.6+p.seed%1))*.5+Math.sin(t*2.9+1)*.5,R=lerp(H(n-1,5+p.seed),H(n,5+p.seed),e),on=smooth(.15,.45,a),o2=smooth(.55,.80,R);
  const hw=(s,k,q,bt)=>[[s*(.165+.075*q),.215+.115*k,1.075+.10*k+.045*bt+.03*q],[s*.7,-.9,-.5],[s*(-.75+.5*q),.15,.35+.6*k],.22+.18*(1-k),.10*bt];p.ar={w:Math.max(on,o2)*.98,1:on>.02?hw(1,on*(.45+.55*a),R,beat):null,[-1]:o2>.02?hw(-1,o2*(.45+.55*R),a,-beat):null,k1:on,k2:o2};
  const nod=smooth(.62,.9,H(n,p.seed+4));b[4]=[-.02+.055*Math.sin(t*5.2)*nod+.02*beat,.05*(R-.5)+(p.sw||0)*.03,.14*(a-.5)];b[3]=[.03+.02*on,0,.05*(R-.5)]};
 /* braccia guidate dalla mano: si mescolano con quelle libere */
 g.reach=(p,B,Q,dt)=>{const ar=p.pose==='idle'||p.pose==='talk'?p.ar:null;for(const s of[1,-1]){const st=p.aq||(p.aq={}),c=st[s]||(st[s]={w:0,m:null}),tg=ar&&ar[s],w=tg?ar.w*(ar.k1===undefined?1:s>0?ar.k1:ar.k2):0;c.w+=clamp(w-c.w,-dt*3.2,dt*2.6);if(c.w<.004)continue;if(tg)c.m=Swim.reach(p.av||p.sx,s,...tg);if(!c.m)continue;const e=c.w*c.w*(3-2*c.w),i=s>0?5:9;for(let k=0;k<4;k++){const a=B[i+k]||[0,0,0];let m=M4.mul(M4.rz(a[2]),M4.mul(M4.rx(a[0]),M4.ry(a[1])));if(k===0)m=M4.mul(m,M4.ry(s*.50));Q[i+k]=Swim.mix(m,c.m[k],e)}}};
 return g})();
