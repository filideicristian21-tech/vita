// Schermo: orizzontale, anche ruotando la pagina quando il telefono resta bloccato in verticale
// Le misure si leggono da un riquadro reale steso su tutto lo schermo: innerWidth su iPhone puo restare indietro dopo una rotazione o la tastiera
const APP=(()=>{const R=document.documentElement,A={rot:false,land:false};const $=i=>document.getElementById(i);
 const pr=document.createElement('div');pr.id='vp';pr.setAttribute('aria-hidden','true');pr.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;visibility:hidden;pointer-events:none;z-index:-1';document.body.append(pr);
 const typing=()=>{const a=document.activeElement;return!!a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)};
 let VW=0,VH=0;const read=()=>{const r=pr.getBoundingClientRect();let w=Math.round(r.width),h=Math.round(r.height);if(!w||!h){w=innerWidth;h=innerHeight}else if(Math.abs(innerWidth-w)<2&&innerHeight>h&&innerHeight-h<110)h=innerHeight;return[w,h]};
 A.size=()=>A.rot?[VH,VW]:[VW,VH];
 // punto dello schermo -> punto dell'app
 A.pt=e=>A.rot?[e.clientY,VW-e.clientX]:[e.clientX,e.clientY];
 let last='';const lay=force=>{const[a,b]=read();
  // con la tastiera aperta non si rimpicciolisce il mondo
  if(typing()&&a===VW&&b<VH&&!force)return;VW=a;VH=b;if(A.rot&&VW>VH)A.rot=false;const k=VW+'x'+VH+A.rot;if(k===last&&force!==true)return;last=k;const[w,h]=A.size();A.land=w>h;R.style.setProperty('--W',w+'px');R.style.setProperty('--H',h+'px');R.style.setProperty('--VW',VW+'px');R.classList.toggle('rot',A.rot);R.classList.toggle('land',A.land);R.classList.toggle('low',A.land&&h<560);if(A.land)$('turn').hidden=true;if(typeof GMap!=='undefined')GMap.resize();if(typeof UI!=='undefined'&&UI.hud&&typeof G!=='undefined'&&G.ready!==undefined&&$('load').hidden)UI.hud()};
 // rimette a posto pagina spostata o ingrandita (tastiera, doppio tocco)
 const vv=window.visualViewport,mt=document.querySelector('meta[name=viewport]'),mc=mt&&mt.content;let zt=0;const fix=()=>{if(typing())return;if(scrollX||scrollY||R.scrollTop||document.body.scrollTop||(vv&&(vv.offsetTop>1||vv.offsetLeft>1)&&vv.scale<1.02)){scrollTo(0,0);R.scrollTop=0;document.body.scrollTop=0}$('app').scrollTop=0;$('app').scrollLeft=0;if(vv&&vv.scale>1.02&&mt&&Date.now()-zt>1500){zt=Date.now();mt.content='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';setTimeout(()=>mt.content=mc,350)}};
 const chk=()=>{lay();fix()},burst=()=>{for(const t of[0,60,200,450,900,1600,2600])setTimeout(chk,t)};A.lay=()=>lay(true);A.check=chk;
 A.full=()=>{const p=matchMedia('(pointer:coarse)').matches;if(!p||!R.requestFullscreen||document.fullscreenElement)return;R.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{}).finally(burst)};
 A.toggle=()=>{if(A.rot){A.rot=false}else if(VH>VW)A.rot=true;else A.full();lay(true)};
 A.ask=()=>{$('turn').hidden=A.land||VW>620};
 addEventListener('resize',burst);addEventListener('orientationchange',burst);addEventListener('pageshow',burst);addEventListener('focusout',burst);document.addEventListener('visibilitychange',burst);document.addEventListener('fullscreenchange',burst);if(vv)vv.addEventListener('resize',burst);if(window.ResizeObserver)new ResizeObserver(()=>lay()).observe(pr);setInterval(chk,500);
 for(const n of['gesturestart','gesturechange','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
 /* piu dita insieme: con un dito gia sullo schermo il telefono non manda il "clic" al secondo tasto. Qui ogni dito ha la sua storia e il clic lo diamo noi */
 {const D=new Map(),SEL='button,a[href],label,summary,[role=button]',P0=[];const giusto=(r,x,y)=>{const e=document.elementFromPoint(x,y),b=e&&e.closest&&e.closest(SEL);if(!b)return null;if(b===r.b)return b;/* lista ridisegnata mentre il dito era giu: vale il tasto uguale nello stesso posto */return !r.b.isConnected&&b.textContent===r.x?b:null};
  addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!e.isTrusted)return;const b=e.target.closest&&e.target.closest(SEL);const m=D.size>0;if(m)for(const r of D.values())r.m=1;D.set(e.pointerId,{b,x:b?b.textContent:'',px:e.clientX,py:e.clientY,m,s:0})},true);
  addEventListener('pointermove',e=>{const r=D.get(e.pointerId);if(r&&!r.s&&Math.hypot(e.clientX-r.px,e.clientY-r.py)>22)r.s=1},true);
  addEventListener('pointerup',e=>{const r=D.get(e.pointerId);D.delete(e.pointerId);if(!r||!r.b||r.s||!(r.m||!r.b.isConnected))return;const b=giusto(r,e.clientX,e.clientY);if(!b||b.disabled)return;P0.push([b,performance.now()]);if(P0.length>8)P0.shift();setTimeout(()=>{A.mio=1;try{b.click()}finally{A.mio=0}},0)},true);
  addEventListener('pointercancel',e=>D.delete(e.pointerId),true);
  /* se poi arriva anche quello del telefono non si conta due volte */addEventListener('click',e=>{if(A.mio||!e.isTrusted)return;const b=e.target.closest&&e.target.closest(SEL),n=performance.now();if(b&&P0.some(([q,t])=>q===b&&n-t<600)){e.stopImmediatePropagation();e.preventDefault()}},true);
  const via=()=>D.clear();addEventListener('blur',via);document.addEventListener('visibilitychange',via);A.dita=()=>D.size}
 $('tOk').onclick=()=>{A.rot=true;lay(true);$('turn').hidden=true};$('tNo').onclick=()=>$('turn').hidden=true;lay(true);return A})();
