// Nucleo comune agli shader: luce, cielo, ombre, nebbia. Posizioni sempre relative all'occhio.
const COMMON=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
layout(std140)uniform Fr{mat4 uSM,uSN;vec4 a_,b_,c_,d_,e_,f_,g_,h_,i_,j_;};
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
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 sky(vec3 d){float h=max(d.z,0.);vec3 c=mix(uHor,uZen,pow(h,.42));float s=max(dot(d,uSun),0.);return c+uSunC*uHalo*(.10*pow(s,5.)+.22*pow(s,40.))*exp(-h*1.5);}
vec3 env0(vec3 r){return mix(vec3(.42,.34,.25)*(uAmb+uSunC*max(uSun.z,0.)*.6),sky(vec3(r.xy,abs(r.z))),smoothstep(-.12,.04,r.z));}
vec3 envL(vec3 r,float l){if(uEnvW<.5)return env0(r);vec3 t=textureLod(uEnv,r,l).rgb;t*=t;return t/max(1.-t,.02)/(uExp*.5);}
vec3 env(vec3 r){return envL(r,.6);}
vec3 tone(vec3 c){if(uProbe>.5){c=max(c,0.)*uExp*.5;return sqrt(c/(1.+c));}c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}
vec3 uw(vec3 c,vec3 w,float wl){float d=wl-w.z;if(d<=0.)return c*(.76+.24*smoothstep(0.,.03,-d));vec2 p=w.xy+uEye.xy;float k=1.-abs(ns(p*5.+uTime*vec2(.7,.5))-ns(p*6.3-uTime*vec2(.5,.8)))*2.2;c*=1.+.55*pow(max(k,0.),5.)*max(uSun.z,0.)*exp(-d*1.2);vec3 dp=vec3(.012,.115,.135)*(uAmb*1.1+uSunC*max(uSun.z,0.)*.75);return mix(dp,c*vec3(.50,.86,.92),exp(-d*1.9));}
vec3 fin(vec3 c,vec3 w){float d=length(w);if(d>40.){vec3 r=w/d;float f=1.-exp(-pow(d*uFog,1.25));vec3 fc=mix(uFogC,sky(normalize(vec3(r.xy,max(r.z,0.)+.02))),.65);c=mix(c,fc,f);}return tone(c);}
`;
const SHADOW=`uniform sampler2DShadow uShadow,uShN;
const vec2 PD[8]=vec2[8](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893));
float shad(vec3 w,vec3 n){float r=1.;vec4 q=uSN*vec4(w+n*.018,1.);vec2 e=abs(q.xy);float ed=max(e.x,e.y);
 float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
 if(uSnR>0.&&ed<.97){vec3 p=q.xyz*.5+.5;float s=0.,o=1.7/float(textureSize(uShN,0).x);p.z-=.00035;for(int i=0;i<8;i++)s+=texture(uShN,p+vec3(R*PD[i]*o,0.));r=s*.125;if(ed<.85)return r;}
 float f=1.;if(uShR>0.){q=uSM*vec4(w+n*uShR*.0022,1.);vec3 p=q.xyz*.5+.5;float e2=max(abs(q.x),abs(q.y));if(e2<.98&&p.z<1.){float s=0.,o=1.2/float(textureSize(uShadow,0).x);p.z-=.0009;for(int i=0;i<4;i++)s+=texture(uShadow,p+vec3(R*PD[i*2]*o,0.));f=mix(s*.25,1.,smoothstep(.85,.98,e2));}}
 return mix(r,f,ed<.97&&uSnR>0.?smoothstep(.85,.97,ed):1.);}
float ggx(vec3 n,vec3 v,vec3 l,float r,float f0){vec3 h=normalize(v+l);float a=r*r,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),d=nh*nh*(a*a-1.)+1.;float D=a*a/(3.1416*d*d),k=a*.5,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k))*.25;return D*G*nl*(f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.));}
`;
