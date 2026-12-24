// Viaggio rapido: la telecamera sale in cielo, attraversa la citta e scende dove hai scelto
const Volo=(()=>{const V={on:null},S=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)},key=(K,x)=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;return lerp(K[i][1],K[i+1][1],S(K[i][0],K[i+1][0],x))},ang=(a,b,k)=>a+wrap(b-a)*k;
 const basis=(e,y,p,fov)=>{const c=Math.cos(p),f=[Math.cos(y)*c,Math.sin(y)*c,Math.sin(p)],r=[Math.sin(y),-Math.cos(y),0];return{e,f,r,u:[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],fov}};
 /* posto della macchina: corsia giusta della strada piu vicina */
 const lane=p=>{const r=Street.road(p.x,p.y,260)||Street.road(p.x,p.y,1600);if(!r)return null;const o=r.W<8?r.W*.33:3.6;return{x:r.x+r.uy*o,y:r.y-r.ux*o,a:Math.atan2(-r.ux,r.uy)}};
 /* posto a piedi: dal lato da cui si arriva, cosi la telecamera non attraversa il palazzo */
 const spot=(p,yt)=>{const r0=p.r?p.r+14:0;G.x=p.x;G.y=p.y;bAt=null;bv();for(let r=r0;r<r0+170;r+=7)for(let k=0;k<18;k++){const a=yt+Math.PI+(k%2?1:-1)*Math.ceil(k/2)*.349,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(sdf(x,y)<7||Street.onRoad(x,y,1.5)||blds.some(b=>Math.hypot(x-b.x,y-b.y)<Math.max(b.w,b.d)*1.42+3))continue;return[x,y]}return freeSpot(p)};
 V.go=p=>{if(G.act||V.on||G.start)return;if(G.talk||G.face)return UI.toast('Finisci prima quello che stai facendo');if(G.inn)Street.leave();if(G.mode==='seat')stand();if(G.mode==='ride')Ride.off(1);const d=Math.hypot(p.x-G.x,p.y-G.y);if(d<60)return UI.toast('Sei già qui');
  const v0=E.lastB||{e:[G.x,G.y,G.z+2],f:[1,0,-.1],fov:.9},T=clamp(4.4+d/8500,4.6,8.2),H=clamp(180+d*.115,240,4300),drv=G.mode==='car',q=drv?lane(p):null;if(drv&&!q){UI.toast('Lì non arriva nessuna strada: scendi dalla macchina e riprova')
   return}
  V.on={p,T,H,d,drv,q,e0:[...v0.e],y0:Math.atan2(v0.f[1],v0.f[0]),p0:Math.asin(clamp(v0.f[2],-1,1)),fov:v0.fov,yt:Math.atan2(p.y-G.y,p.x-G.x),k:0,e1:null};if(drv){car.v=0;DRV.auto=false;DRV.g=DRV.b=DRV.l=DRV.r=0}GMap.dest&&GMap.dest.id===p.id&&GMap.clear();G.dr=null;G.cam.p=null;G.joy&&(G.joy[0]=G.joy[1]=0);
  G.act={label:'In volo verso '+p.n+' · tocca per saltare',dur:T,k:0,mins:Math.round(Math.min(40,3+d/1100)),fx:{},volo:1,mid(){land()},end(){done()}};Snd.fly&&Snd.fly(T);document.body.classList.add('fly');UI.hud()};
 const land=()=>{const o=V.on;if(!o||o.e1)return;const p=o.p;Street.reset();bAt=null;if(o.drv){Object.assign(car,{x:o.q.x,y:o.q.y,a:o.q.a,v:0,w:0});G.x=car.x;G.y=car.y;G.a=car.a;o.y1=car.a+Math.PI/2;car.z=floor(car.x,car.y);o.e1=[car.x-Math.cos(o.y1)*7.2,car.y-Math.sin(o.y1)*7.2,2.7+Math.max(car.z,floor(car.x-Math.cos(o.y1)*7.2,car.y-Math.sin(o.y1)*7.2))];o.p1=-.17}
  else{if(PLACE[p.id]){const s=set(p.id);[G.x,G.y]=W2(s,...(p.id==='casa'?[-2.7,-14]:[4,-16]));G.a=s.a;o.y1=s.a+Math.PI/2}else{[G.x,G.y]=p.vp||spot(p,o.yt);const w=Math.hypot(p.x-G.x,p.y-G.y)>6?Math.atan2(p.y-G.y,p.x-G.x):o.yt;G.a=w-Math.PI/2;o.y1=w}o.e1=[G.x-Math.cos(o.y1)*3.4,G.y-Math.sin(o.y1)*3.4,2.05+Math.max(floor(G.x,G.y),floor(G.x-Math.cos(o.y1)*3.4,G.y-Math.sin(o.y1)*3.4))];o.p1=-.08}G.z=G.gz=floor(G.x,G.y);G.v=0;G.swim=false;bAt=null;G.cam.yaw=o.y1;G.cam.pi=o.drv?.19:.08};
 const done=()=>{land();const o=V.on;V.on=null;G.act=null;G.cam.p=null;document.body.classList.remove('fly');UI.toast('Sei arrivato: '+o.p.n);Snd.ding();UI.save();UI.hud()};
 V.skip=()=>{if(V.on&&G.act&&G.act.volo&&V.on.k>.12&&V.on.k<.80){land();G.act.mid=null;G.act.k=Math.max(G.act.k,.80)}};
 /* inquadratura del volo */
 V.view=()=>{const o=V.on;if(!o||!G.act||!G.act.volo)return null;const k=o.k=clamp(G.act.k,0,1),a=o.e0,b=o.e1||[o.p.x-Math.cos(o.yt)*4,o.p.y-Math.sin(o.yt)*4,2+Hill.at(o.p.x,o.p.y)],m=S(.13,.80,k),up=Math.pow(S(0,.44,k),2.1)*Math.pow(1-S(.56,1,k),2.1);const z=lerp(a[2],b[2],k)+o.H*up;
  const y=ang(ang(o.y0,o.yt,S(.03,.36,k)),o.y1===undefined?o.yt:o.y1,S(.70,.97,k)),pi=key([[0,o.p0],[.17,-1.22],[.42,-.50],[.60,-.62],[.82,-1.20],[1,o.p1===undefined?-.1:o.p1]],k);
  const roll=Math.sin(Math.PI*S(.2,.8,k))*.0;return basis([lerp(a[0],b[0],m),lerp(a[1],b[1],m),Math.max(z,.6+Hill.at(lerp(a[0],b[0],m),lerp(a[1],b[1],m)))],y,pi+roll,lerp(o.fov,1.02,S(0,.2,k)*(1-S(.84,1,k))))};
 /* elenco dei posti per il telefono */
 V.list=()=>GMap.pins().map(p=>({...p,dist:Math.hypot(p.x-G.x,p.y-G.y)})).filter(p=>p.dist>60).sort((a,b)=>(b.main||0)-(a.main||0)||a.dist-b.dist);
 addEventListener('pointerdown',()=>V.skip(),true);return V})();
