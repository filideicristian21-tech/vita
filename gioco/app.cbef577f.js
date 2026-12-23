// Schermo: orizzontale, anche ruotando la pagina quando il telefono resta bloccato in verticale
const APP=(()=>{const R=document.documentElement,A={rot:false,land:false};const $=i=>document.getElementById(i);
 A.size=()=>A.rot?[innerHeight,innerWidth]:[innerWidth,innerHeight];
 // punto dello schermo -> punto dell'app
 A.pt=e=>A.rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
 const lay=()=>{if(A.rot&&innerWidth>innerHeight)A.rot=false;const[w,h]=A.size();A.land=w>h;R.style.setProperty('--W',w+'px');R.style.setProperty('--H',h+'px');R.classList.toggle('rot',A.rot);R.classList.toggle('land',A.land);R.classList.toggle('low',A.land&&h<560);if(A.land)$('turn').hidden=true;if(typeof GMap!=='undefined')GMap.resize();if(typeof UI!=='undefined'&&UI.hud&&typeof G!=='undefined'&&G.ready!==undefined&&$('load').hidden)UI.hud()};
 A.lay=lay;A.full=()=>{const p=matchMedia('(pointer:coarse)').matches;if(!p||!R.requestFullscreen||document.fullscreenElement)return;R.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})};
 A.toggle=()=>{if(A.rot){A.rot=false}else if(innerHeight>innerWidth)A.rot=true;else A.full();lay()};
 A.ask=()=>{$('turn').hidden=A.land||innerWidth>620};
 addEventListener('resize',lay);addEventListener('orientationchange',()=>setTimeout(lay,250));$('tOk').onclick=()=>{A.rot=true;lay();$('turn').hidden=true};$('tNo').onclick=()=>$('turn').hidden=true;lay();return A})();
