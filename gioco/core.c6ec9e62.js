// Nucleo comune agli shader: luce, cielo, ombre, nebbia. Posizioni sempre relative all'occhio.
/* rumore pronto in una tabella 256x256: i quattro angoli della cella in un colpo solo. Molto piu leggero che calcolarlo, soprattutto da compilare sui PC con Windows */
const NOISE=(()=>{const v=new Uint8Array(65536);let s=1234567;for(let i=0;i<65536;i++){s=Math.imul(s,1664525)+1013904223|0;v[i]=(s>>>16)&255}const t=new Uint8Array(262144);for(let j=0;j<256;j++)for(let i=0;i<256;i++){const o=(j*256+i)*4,a=(i+1)&255,b=((j+1)&255)*256;t[o]=v[j*256+i];t[o+1]=v[j*256+a];t[o+2]=v[b+i];t[o+3]=v[b+a]}return{v,t}})();
const COMMON=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;uniform highp sampler2D uNs;
layout(std140)uniform Fr{mat4 uSM,uSN;vec4 a_,b_,c_,d_,e_,f_,g_,h_,i_,j_;mat4 uSD;vec4 kk_;vec4 dl_[6];vec4 dd_[6];vec4 db_;vec4 ds_;vec4 pp_;};
#define uFase pp_.x
#define uDis kk_.y
#define uBt kk_.z
#define uEn kk_.w
#define uQF kk_.x
#define uEye a_.xyz
#define uTime a_.w
#define uSun b_.xyz
#define uNight b_.w
#define uSunC c_.xyz
#define uFog c_.w
#define uZen d_.xyz
#define uPix d_.w
#define uHor e_.xyz
#define uShR e_.w
#define uAmb f_.xyz
#define uHalo f_.w
#define uFogC g_.xyz
#define uExp g_.w
#define uS h_.x
#define uSnR h_.y
#define uLampI h_.z
#define uClock h_.w
uniform mat4 uVP;uniform samplerCube uEnv;
#define uProbe i_.x
#define uEnvW i_.y
#define uCloud i_.z
#define uMistK i_.w
#define uWet j_.x
#define uRain j_.y
#define uDust j_.z
/* un interno aperto nasconde i palazzi che ci cadono dentro: due rettangoli ruotati che si toccano */
bool hid(vec4 H,vec2 o,vec2 s,float a){if(H.w<=0.)return false;vec2 d=o-H.xy;if(dot(d,d)>12000.)return false;vec2 h=vec2(floor(H.w)*.1,fract(H.w)*100.),e=s*.5-.12;float r=a-H.z,C=abs(cos(r)),S=abs(sin(r)),c=cos(H.z),n=sin(H.z);vec2 l=abs(vec2(d.x*c+d.y*n,-d.x*n+d.y*c));if(l.x>h.x+e.x*C+e.y*S||l.y>h.y+e.x*S+e.y*C)return false;c=cos(a);n=sin(a);l=abs(vec2(d.x*c+d.y*n,-d.x*n+d.y*c));return l.x<e.x+h.x*C+h.y*S&&l.y<e.y+h.x*S+h.y*C;}
/* luci della discoteca: teste mobili colorate, luce di fondo a tempo e puntini della palla a specchi */
vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
vec3 disco(vec3 w,vec3 n){if(uDis<=0.)return vec3(0.);vec3 s=vec3(0.);for(int i=0;i<6;i++){vec3 L=dl_[i].xyz-w;float d=length(L);L/=d;float k=dot(-L,dd_[i].xyz);s+=mix(hue(dd_[i].w),vec3(1.),.12)*smoothstep(.955,.990,k)*dl_[i].w*(.18+.82*max(dot(n,L),0.))/(1.+.03*d*d);}float b=exp(-3.5*fract(uBt));s+=mix(hue(ds_.y<0.?uBt*.021+.60:ds_.y),hue(ds_.y<0.?uBt*.021+.90:ds_.z),.5+.5*n.x)*(.085+.11*b*(.4+uEn));s+=vec3(.10,.09,.13)*(.6+.4*n.z);vec3 B=w-db_.xyz;float r=length(B);B/=r;vec2 g=vec2(atan(B.y,B.x)*5.0930+uBt*.22,B.z*11.);float q=smoothstep(.20,.05,length((fract(g)-.5)*vec2(sqrt(max(1.-B.z*B.z,.02)),.8)));s+=vec3(1.,.97,.92)*q*db_.w*max(dot(n,-B),0.)*1.6/(1.+.05*r*r);return s*uDis;}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y);}
float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 t=texelFetch(uNs,ivec2(i)&255,0);t.xy=mix(t.xz,t.yw,f.x);return mix(t.x,t.y,f.y);}
float fbm(vec2 p){float s=.5*ns(p);p=p*2.03+17.;s+=.25*ns(p);p=p*2.03+17.;s+=.125*ns(p);p=p*2.03+17.;return s+.0625*ns(p);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);ivec3 k=ivec3(i);ivec2 b=k.xy+k.z*ivec2(37,17);vec4 t=mix(texelFetch(uNs,b&255,0),texelFetch(uNs,(b+ivec2(37,17))&255,0),f.z);t.xy=mix(t.xz,t.yw,f.x);return mix(t.x,t.y,f.y);}
/* orizzonte: caldo solo dalla parte del sole, dall'altra blu-petrolio */
vec3 oriz(vec3 d,vec3 k){float a=dot(d.xy,uSun.xy)/max(length(d.xy)*length(uSun.xy),1e-3),r=clamp((uHor.r-uHor.b)*1.7,0.,1.);return mix(k,dot(k,vec3(.3,.59,.11))*vec3(.46,.80,1.12),r*smoothstep(.75,-.35,a)*.85);}
vec3 sky(vec3 d){float h=max(d.z,0.);vec3 c0=oriz(d,uHor);float r0=clamp((c0.r-c0.b)*1.7,0.,1.);vec3 c=mix(c0,uZen,pow(h,.36));c=mix(c,vec3(.17,.36,.52)*(c0.r+c0.g)*.55,r0*.55*smoothstep(.0,.14,h)*smoothstep(.75,.18,h));float s=max(dot(d,uSun),0.);return c+uSunC*uHalo*(.085*pow(s,5.)+.24*pow(s,36.)+.55*pow(s,260.))*exp(-h*1.2);}
vec3 env0(vec3 r){return mix(vec3(.42,.34,.25)*(uAmb+uSunC*max(uSun.z,0.)*.6),sky(vec3(r.xy,abs(r.z))),smoothstep(-.12,.04,r.z));}
vec3 envL(vec3 r,float l){if(uEnvW<.5)return env0(r);vec3 t=textureLod(uEnv,r,l).rgb;t*=t;return t/max(1.-t,.02)/(uExp*.5);}
vec3 env(vec3 r){return envL(r,.6);}
/* luce che arriva davvero dalla scena attorno: cielo, muri al sole, asfalto. a: stima semplice */
vec3 irr(vec3 a,vec3 n,vec3 w){if(uEnvW<.5||uProbe>.5)return a;vec3 e=envL(n,6.4)*.62+envL(normalize(n+vec3(0.,0.,.35)),7.)*.38;return mix(a,e*1.12,.72*exp(-dot(w,w)*.00006));}
vec3 tone(vec3 c){if(uProbe>.5){c=max(c,0.)*uExp*.5;return sqrt(c/(1.+c));}c=max(c*uExp*2.35,0.);return sqrt(c/(1.+c));}
vec3 uw(vec3 c,vec3 w,float wl){float d=wl-w.z;if(d<=0.)return c*(.76+.24*smoothstep(0.,.03,-d));vec2 p=w.xy+uEye.xy;float k=1.-abs(ns(p*5.+uTime*vec2(.7,.5))-ns(p*6.3-uTime*vec2(.5,.8)))*2.2;c*=1.+.55*pow(max(k,0.),5.)*max(uSun.z,0.)*exp(-d*1.2);vec3 dp=vec3(.012,.115,.135)*(uAmb*1.1+uSunC*max(uSun.z,0.)*.75);return mix(dp,c*vec3(.50,.86,.92),exp(-d*1.9));}
float mist(float z1,float d){float H=42.,z0=max(uEye.z,0.),dz=z1-z0;float a=exp(-z0/H),b=exp(-max(z1,0.)/H);float k=abs(dz)<.5?a:(a-b)*H/dz;return uMistK*d*k;}
vec3 mistC(vec3 r){return uFogC*1.05+uSunC*.22*pow(max(dot(r,uSun),0.),6.)+uNight*vec3(.10,.065,.035)*(1.-uDust);}
/* fascio della torcia: rischiara quello che incontra */
vec3 torcia(vec3 c,vec3 w){vec3 t=w-dl_[0].xyz;float l=length(t),k=dot(t/max(l,.01),dd_[0].xyz),b=smoothstep(.885,.975,k)*(.72+.28*smoothstep(.985,.997,k))+.10*smoothstep(.55,.9,k);b*=ds_.w/(1.+.045*l*l)*smoothstep(.15,.6,l);return c+(c*vec3(1.06,1.,.88)/(1.+9.*dot(c,vec3(.33)))+vec3(.0025,.0023,.0019))*b*(1.+1.2*uNight)*7.;}
vec3 fin(vec3 c,vec3 w){float d=length(w);if(ds_.w>0.&&uDis<=0.)c=torcia(c,w);if(uMistK>0.&&d>.5){float m=1.-exp(-mist(w.z+uEye.z,d));if(d<=40.)return tone(mix(c,mistC(w/d),m));c=mix(c,mistC(w/d),m);}if(d>40.){vec3 r=w/d;float f=1.-exp(-pow(d*uFog,1.25));vec3 fc=mix(oriz(r,uFogC),sky(normalize(vec3(r.xy,max(r.z,0.)+.02))),.65);c=mix(c,fc,f);}return tone(c);}
// suolo bagnato: piu scuro, pozzanghere, cerchi delle gocce, citta riflessa
vec3 envP(vec3 w,vec3 r,float l,float T){return envL(normalize(w+r*T),l);}
float pudd(vec2 p){return smoothstep(.50,.66,ns(p*.19+4.)*.62+ns(p*.71)*.30+ns(p*2.9)*.08)*smoothstep(.15,.75,uWet);}
vec3 rip(vec2 p,float px){
#ifdef LEG
return vec3(0,0,1);
#else
vec2 g=vec2(0.);if(uRain<.02||px>.03)return vec3(0,0,1);for(int k=0;k<2;k++){vec2 q=p*(k==0?3.1:4.7)+float(k)*7.3,id=floor(q);vec2 f=fract(q);float h=h2(id+float(k)*31.),T=uTime*1.35+h*9.;float n=floor(T);T=fract(T);vec2 c=.5+.28*(vec2(h2(id+n*1.7),h2(id+n*2.9+5.))-.5);vec2 d=f-c;float r=length(d)+1e-4,R=T*.48;float e=exp(-pow((r-R)*22.,2.))*(1.-T)*step(h2(id+n),uRain);g+=d/r*sin((r-R)*48.)*e;}return normalize(vec3(g*.55*smoothstep(.03,.008,px),1.));
#endif
}
`;
const SHADOW=`uniform mediump sampler2DArray uMt;
/* superfici fotografate: due strati ruotati e mescolati, cosi la ripetizione non si vede. torna il colore relativo e il rilievo */
vec4 mT(vec2 u,float L,vec2 a,vec2 b){return textureGrad(uMt,vec3(u,L),a*pp_.z,b*pp_.z);}
#ifdef LEG
vec3 mtl(vec2 p,vec2 of,float L,float sc,float px,float bs,out vec3 nn){nn=vec3(0.,0.,1.);return pow(textureLod(uMt,vec3(p/sc+of,L),log2(max(px/sc*1100.,1.))).rgb,vec3(2.2))*2.;}
#elif defined(TEL)
/* telefono: una presa sola invece di cinque. Quale strato usare lo decide un puntino diverso a ogni fotogramma, la somma nel tempo li mescola; il rilievo viene dai pixel vicini */
vec3 mtl(vec2 p,vec2 of,float L,float sc,float px,float bs,out vec3 nn){vec2 u=p/sc,dx=dFdx(u),dy=dFdy(u);if(L<4.5){float k=smoothstep(.40,.60,ns((p+of)/sc*.47+L*7.3)),z=fract(52.9829*fract(dot(floor(gl_FragCoord.xy*.5)+uFase*5.588,vec2(.06711,.00584))));u+=of;if(k>z){const mat2 R=mat2(.8,-.6,.6,.8);u=R*u*.87+.37;dx=R*dx*.87;dy=R*dy*.87;}}else u+=of;vec4 t=mT(u,L,dx,dy);nn=vec3(0.,0.,1.);
 if(bs>0.&&px<.012*sc){float a=dFdx(t.a),b=dFdy(t.a),d=dx.x*dy.y-dx.y*dy.x;d=abs(d)<1e-12?1e-12:d;vec2 g=vec2(a*dy.y-b*dx.y,dx.x*b-dy.x*a)/d*bs/sc*smoothstep(.012*sc,.004*sc,px);nn=normalize(vec3(clamp(-g,-1.2,1.2),1.));}
 return pow(t.rgb,vec3(2.2))*2.;}
#else
vec3 mtl(vec2 p,vec2 of,float L,float sc,float px,float bs,out vec3 nn){vec2 u=p/sc,dx=dFdx(u),dy=dFdy(u);float k=smoothstep(.40,.60,ns((p+of)/sc*.47+L*7.3));if(L>4.5)k=0.;u+=of;const mat2 R=mat2(.8,-.6,.6,.8);vec2 u2=R*u*.87+.37;vec4 t=k<.99?mT(u,L,dx,dy):vec4(0.);if(k>.01)t=mix(t,mT(u2,L,R*dx*.87,R*dy*.87),k);nn=vec3(0.,0.,1.);
 if(bs>0.&&px<.012*sc){float e=max(px/sc,1.2/1024.);vec2 q=k<.5?u:u2;float h0=mT(q,L,dx,dy).a,hx=mT(q+vec2(e,0.),L,dx,dy).a,hy=mT(q+vec2(0.,e),L,dx,dy).a;nn=normalize(vec3(vec2(h0-hx,h0-hy)*bs/(e*sc)*smoothstep(.012*sc,.004*sc,px),1.));}
 return pow(t.rgb,vec3(2.2))*2.;}
#endif
uniform mediump sampler2DArrayShadow uShadow;
const vec2 PD[8]=vec2[8](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893));
#ifdef LEG
/* versione leggera: quattro prese fisse per mappa, niente cicli */
float s4(vec3 p,float L,float k){vec2 o=k/vec2(textureSize(uShadow,0).xy);return .25*(texture(uShadow,vec4(p.xy+o*vec2(-.8,-.3),L,p.z))+texture(uShadow,vec4(p.xy+o*vec2(.3,-.8),L,p.z))+texture(uShadow,vec4(p.xy+o*vec2(.8,.3),L,p.z))+texture(uShadow,vec4(p.xy+o*vec2(-.3,.8),L,p.z)));}
float shad(vec3 w,vec3 n){vec3 q=(uSN*vec4(w+n*.018,1.)).xyz,m=(uSD*vec4(w+n*.07,1.)).xyz,g=(uSM*vec4(w+n*uShR*.0022,1.)).xyz;float a=max(abs(q.x),abs(q.y)),b=max(abs(m.x),abs(m.y)),c=max(abs(g.x),abs(g.y));vec3 h=vec3(.5);
 float r=s4(q*.5+h-vec3(0,0,.00035),0.,1.2),d=s4(m*.5+h-vec3(0,0,.0006),1.,1.),f=s4(g*.5+h-vec3(0,0,.0009),2.,1.);r=uSnR>0.?mix(r,1.,smoothstep(.85,.97,a)):1.;d=uSnR>0.?mix(d,1.,smoothstep(.80,.98,b)):1.;f=uShR>0.&&g.z<1.?mix(f,1.,smoothstep(.85,.98,c)):1.;return uSnR>0.&&a<.97?mix(r,min(d,f),smoothstep(.85,.97,a)):min(d,f);}
#else
float shad(vec3 w,vec3 n){float r=1.;vec4 q=uSN*vec4(w+n*.018,1.);vec2 e=abs(q.xy);float ed=max(e.x,e.y);
 float a=fract(52.9829*fract(dot(gl_FragCoord.xy+uFase*5.588,vec2(.06711,.00584))))*6.283;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
 if(uSnR>0.&&ed<.97){vec3 p=q.xyz*.5+.5;float s=0.,o=1.7/float(textureSize(uShadow,0).x);p.z-=.00035;int nt=uQF<.7?4:8;for(int i=0;i<nt;i++)s+=texture(uShadow,vec4(p.xy+R*PD[i]*o,0.,p.z));r=s/float(nt);if(ed<.85)return r;}
 float f=1.;if(uShR>0.){q=uSM*vec4(w+n*uShR*.0022,1.);vec3 p=q.xyz*.5+.5;float e2=max(abs(q.x),abs(q.y));if(e2<.98&&p.z<1.){float s=0.,o=1.2/float(textureSize(uShadow,0).x);p.z-=.0009;for(int i=0;i<4;i++)s+=texture(uShadow,vec4(p.xy+R*PD[i*2]*o,2.,p.z));f=mix(s*.25,1.,smoothstep(.85,.98,e2));}}
 if(uSnR>0.&&f>.01){q=uSD*vec4(w+n*.07,1.);float e2=max(abs(q.x),abs(q.y));if(e2<.98){vec3 p=q.xyz*.5+.5;float s=0.,o=1.5/float(textureSize(uShadow,0).x);p.z-=.0006;int nt=uQF<.7?3:6;for(int i=0;i<nt;i++)s+=texture(uShadow,vec4(p.xy+R*PD[i+1]*o,1.,p.z));f=min(f,mix(s/float(nt),1.,smoothstep(.80,.98,e2)));}}
 return mix(r,f,ed<.97&&uSnR>0.?smoothstep(.85,.97,ed):1.);}
#endif
float ggx(vec3 n,vec3 v,vec3 l,float r,float f0){vec3 h=normalize(v+l);float a=r*r,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),d=nh*nh*(a*a-1.)+1.;float D=a*a/(3.1416*d*d),k=a*.5,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k))*.25;return D*G*nl*(f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.));}
`;
const LIGHTS=`uniform vec4 uLt[6];
vec3 lampSpec(vec3 w,vec3 n,vec3 v,float r,float f0){if(uLampI<.002)return vec3(0.);vec3 s=vec3(0.);for(int i=0;i<6;i++){vec3 d=uLt[i].xyz-w;float r2=dot(d,d);s+=vec3(1.,.72,.45)*ggx(n,v,d/sqrt(r2),r,f0)*uLt[i].w/(r2+.3);}return s*uLampI;}
/* luce vera delle sei lampade piu vicine: superfici e chiome */
vec3 lampD(vec3 w,vec3 n){if(uLampI<.002)return vec3(0.);float L=0.;for(int i=0;i<6;i++){vec3 d=uLt[i].xyz-w;float q=dot(d,d);L+=max(dot(n,d)/sqrt(q),0.)*uLt[i].w/(q+2.);}return L*uLampI*vec3(1.,.77,.52);}
vec3 lampF(vec3 w){if(uLampI<.002)return vec3(0.);float L=0.;for(int i=0;i<6;i++){vec3 d=uLt[i].xyz-w;L+=uLt[i].w/(dot(d,d)+9.);}return L*uLampI*vec3(1.,.77,.52)*.55;}
`;const WETG=`vec3 wetG(vec3 col,vec3 w,vec2 p,float px,float pk,float rough,float T){float pu=pudd(p)*pk;vec3 v=-normalize(w);vec3 n=mix(vec3(0,0,1),rip(p,px),pu*.9+.1);float mr=smoothstep(.02,.002,px);n=normalize(n+vec3(ns(p*60.)-.5,ns(p*60.+7.)-.5,0.)*.10*mr*(1.-pu)*rough);float nv=max(dot(n,v),.02);float F=.02+.98*pow(1.-nv,5.);col*=mix(1.,.52,uWet*(.72+.28*pu));vec3 r=reflect(-v,n);r.z=abs(r.z);vec3 e=envP(w,r,mix(4.4,.25+1.6*smoothstep(.02,.3,px),pu),T);float s=uLampI*.9+uNight;vec3 l=lampSpec(w,n,v,mix(.26,.07,pu),.03)*1.3;return mix(col,e,clamp((F*mix(.80,1.05,pu)+mix(.035,.05,pu))*uWet,0.,.95))+l*uWet;}
`;
const NEGOZIO=/*negozi*/`
/* vetrine: stanze vere calcolate prima, tre piani in profondita piu pavimento. u: metri lungo il muro e altezza dal pavimento, rd: sguardo (destra, su, dentro), ty: che negozio e */
uniform mediump sampler2DArray uNe;
vec4 ne_(float x,float y,float ty,float l){return textureLod(uNe,vec3(x/6.4,y,ty),l);}
/* tende di casa: p metri dal centro della finestra, h mezza misura, s seme; colore e quanto coprono */
vec4 tenda(vec2 p,vec2 h,float s,float px){float k=fract(s*7.31),q=fract(s*13.7);if(k<.20)return vec4(0.);float fi=smoothstep(.030,.006,px),al;vec3 c=q<.38?vec3(.66,.63,.57):q<.62?vec3(.56,.56,.55):q<.78?vec3(.38,.33,.27):q<.90?vec3(.20,.24,.28):vec3(.45,.31,.23);
 if(k>.66&&k<.88){/* veneziane abbassate a meta */float bl=h.y-2.*h.y*(.30+.72*fract(s*41.)),f=fract(p.y/.05);al=smoothstep(bl-.01,bl+.01+px,p.y)*mix(.88,smoothstep(.0,.16,f),fi);c=mix(vec3(.62,.61,.58),c,step(.7,q))*mix(.86,.60+.52*f,fi);if(p.y<bl+.035)c*=.8;return vec4(c,al);}
 float w=p.x*47.+1.6*sin(p.x*8.+s*20.)+.45*sin(p.y*1.9+s*8.+p.x*5.),pl=.5+.5*sin(w);c*=mix(.82,mix(.46,1.08,pl*(.74+.26*sin(w*.37+s*5.))),fi)*(1.-.35*smoothstep(.22,.0,h.y-p.y));
 if(k<.50){float a=h.x*(.50+.32*fract(s*29.))+.035*sin(p.y*2.1+s*9.)+.03*(h.y-p.y);al=smoothstep(.0,.015+px,abs(p.x)-a);}
 else if(k<=.66){/* velo leggero */c=mix(c,vec3(.64,.635,.61)*mix(.86,.66+.36*pl,fi),.85);al=.70+.14*(1.-pl)*fi;}
 else{float g=q>.5?1.:-1.,a=h.x*(.9-1.3*fract(s*29.));al=smoothstep(.0,.015+px,p.x*g+a-.0);}
 return vec4(c,al);}
vec3 negozio(vec2 u,vec3 rd,float ty,float px){vec3 r=rd/max(rd.z,.02);float S=float(textureSize(uNe,0).x),l=max(log2(max(px,1e-5)*S/6.4)+pp_.y*.7,0.),e=(.5+exp2(l)*.5)/2048.;float a=0.;vec3 c=vec3(0.);vec2 h=u+r.xy*.70;
 if(h.y>0.&&h.y<2.){vec4 t=ne_(h.x,clamp((1304.+(1.-h.y*.5)*448.)/2048.,.63672+e,.85547-e),ty,l);a=smoothstep(.30,.72,t.a);c=t.rgb*t.rgb*a;}
 if(a<.99){h=u+r.xy*1.75;if(h.y>0.&&h.y<1.8){vec4 t=ne_(h.x,clamp((800.+(1.-h.y/1.8)*504.)/2048.,.39063+e,.63672-e),ty,l);float b=smoothstep(.30,.72,t.a)*(1.-a);c+=t.rgb*t.rgb*b;a+=b;}}
 if(a<.99){float zf=r.y<-1e-3?-u.y/r.y:99.,zc=r.y>1e-3?(2.85-u.y)/r.y:99.;vec3 q;
  if(zf<3.15){vec4 t=ne_(u.x+r.x*zf,clamp((1752.+zf/3.4*296.)/2048.,.85547+e,1.-e),ty,l);q=t.rgb*t.rgb;}
  else if(zc<3.15){vec2 g=vec2((fract((u.x+r.x*zc)/1.6)-.5)*1.6,min(abs(zc-.95),abs(zc-2.45)));float d=length(g);q=ty>10.5?vec3(.40,.39,.37)*(1.15-.13*zc):vec3(.36,.345,.32)*(.75+.5*exp(-d*2.2))+vec3(5.,4.3,3.3)*smoothstep(.075,.055,d);}
  else{h=u+r.xy*3.15;vec4 t=ne_(h.x,clamp((1.-h.y/2.85)*800./2048.,e,.39063-e),ty,l);q=t.rgb*t.rgb;}
  c+=q*(1.-a);}
 return c;}
`;
