var e=1.08,t=[-2.65,1.32],n=[.48,1.76,12.1],r=2*Math.PI,i=(e,t)=>e.map((e,n)=>e+t[n]),a=(e,t)=>e.map((e,n)=>e-t[n]),o=(e,t)=>e.map(e=>e*t),s=e=>o(e,1/(Math.hypot(...e)||1)),c=([e,t,n],[r,i,a])=>[t*a-n*i,n*r-e*a,e*i-t*r],l=(e,t,n)=>i(e,o(a(t,e),n)),u=(e,t,n)=>s(c(a(t,e),a(n,e)));function d(e){let t=new Int16Array(e),n=0;return Array.from({length:12},()=>{let e=t[n++],r=t[n++];if(e<=0||r<=0||n+e*3+r>t.length)throw Error(`Incomplete prison mesh`);let i=Array.from({length:e},()=>[t[n++]/8192,t[n++]/8192,t[n++]/8192]),a=t.subarray(n,n+r);return n+=r,{v:i,i:a}})}function f(f){let[p,m,...h]=d(f),g=h.pop(),_=[],v=[],y=7243,b=()=>(y=Math.imul(y,16807)>>>0)/4294967296,x=e=>(b()-.5)*e,S=()=>o([.48+x(.055),.443,.428+x(.045)],.83+b()*.33),C=[.23,.163,.125],w=[.54,.325,.135],T=[.116,.099,.112];function E(e,t,n,r,i,a=0,o=[1,1,1,1]){let s=u(e,t,n),c=(e,t)=>_.push(...e,...s,...i,a,o[t],0);c(e,0),c(t,1),c(n,2),r&&(c(n,2),c(r,3),c(e,0))}function D(e,t,n,r,i=[1,1,1],a=b()){for(let[o,s]of[[-1,-1],[1,-1],[1,1],[1,1],[-1,1],[-1,-1]])v.push(...e,t,n,a,...i,r,o,s)}function O(e,t,n,r){D([e,.011,t],n,r,10)}function k(e,t,n,r,i=0){let a=e.v.map(t);for(let t=0;t<e.i.length;t+=3){let c=[a[e.i[t]],a[e.i[t+1]],a[e.i[t+2]]],d=u(...c);i&&d.reduce((e,t,n)=>e+t*c[0][n],0)<0&&(d=o(d,-1));let f=typeof n==`function`?n(t):n;for(let e of c)_.push(...e,...l(d,s(e),i),...f,r,1,0)}}function A(e,t,n,r,a=2,o=S(),s=.037,c=0){let l=Math.min(s,t*.17,n*.17,r*.4),u=(t,n,r)=>i(e,a===2?[t,n,r]:a===1?[t,-r,n]:[-r,n,t]),d=[];for(let e=0;e<4;e++){let i=[1,1,-1,-1][e],a=[-1,1,1,-1][e],o=l*(.6+b()*1.8);for(let s of[e%2,1-e%2]){let e=i*(t*.5-(s?0:o)),c=a*(n*.5-(s?o:0)),f=l*(.55+.85*b());d.push([u(e,c,r),u(e,c,f),u(e-i*f,c-a*f,x(l*.45))])}}for(let t=0;t<8;t++){let n=d[t],r=d[(t+1)%8];E(n[0],r[0],r[1],n[1],o,c,[.27,.27,.67,.67]),E(n[1],r[1],r[2],n[2],o,c,[.6,.6,1,1]),E(n[2],r[2],e,null,o,c,[.92,.92,1])}}function j(e,t,n,l=C,u=1,d=7){let f=s(a(t,e)),p=s(c(f,Math.abs(f[1])>.95?[1,0,0]:[0,1,0])),m=c(p,f),h=e=>i(o(p,n*Math.cos(r*e/d)),o(m,n*Math.sin(r*e/d)));for(let n=0;n<d;n++){let r=h(n),a=h(n+1);E(i(e,r),i(t,r),i(t,a),i(e,a),l,u)}}function M(e,t,n,a,s=C,c=14){let l=a=>i(e,i(o(t,Math.cos(r*a/c)),o(n,Math.sin(r*a/c))));for(let e=0;e<c;e++)j(l(e),l(e+1),a,s,1,6)}function N(e,t,n,r,i,a=2){for(let o=n;o<r-.01;){let n=Math.min(r-o,.41+b()*.18),s=e;for(;s<t-.01;){let e=Math.min(t-s,.54+b()*.61);t-s-e<.29&&(e=t-s);let r=i+x(.056);A(a===2?[s+e/2,o+n/2,r]:[r,o+n/2,s+e/2],e-.009,n-.011,.29,a),s+=e}o+=n}let o=(e,t)=>a===2?[e,t,i+.13]:[i-.13,t,e];E(o(e,n),o(t,n),o(t,r),o(e,r),T)}E([-6,-.045,-2],[6,-.045,-2],[6,-.045,14],[-6,-.045,14],T);for(let e=-1;e<13;){let t=.68+b()*.32,n=e<5?3.5:5.6;for(let r=-n-b();r<n;){let n=.69+b()*.68;A([r+n/2,e>7?0:x(.007),e+t/2],n-.009,t-.008,.14,1,S(),.022),r+=n}e+=t}N(-3.1,-.65,0,.97,3.38),N(.65,3.8,0,.97,3.38),N(-3.1,3.8,.97,5.4,3.38),N(-1,3.45,0,.77,-2.52,0),N(-1,3.45,3.03,5.2,-2.52,0),N(-1,.68,.77,3.03,-2.52,0),N(2.85,3.45,.77,3.03,-2.52,0);for(let e of[.77,3.04])A([-2.48,e,1.76],.84,2.41,.21,1,S());for(let e=.02;e<.67;e+=.32)A([-2.39,e+.13,1.75],2.35,.315,.26,0);for(let e of[.69,2.83])for(let t=0;t<5;t++)A([-2.425,.97+t*.45,e],.33,.445,.49,0);for(let e=.72;e<2.91;e+=.32)j([-2.29,.75,e],[-2.29,3.14,e],.036);for(let e of[1.34,2.42])j([-2.29,e,.56],[-2.29,e,3.1],.045);E([-3.4,-1,-2],[-3.4,-1,4],[-3.4,6,4],[-3.4,6,-2],[.25,.31,.46],6);function P(e,t,n,r){let i=_.length;if(N(t,n,0,r,-Math.abs(e),0),e>0)for(let e=i;e<_.length;e+=12)_[e]*=-1,_[e+3]*=-1}P(3.42,-.5,3.5,5);for(let e of[-1,1]){P(e*.63,3.55,5.52,.98);for(let t=0;t<2;t++)A([e*.725,.172+.35*t,3.245],.267,.345,.35);P(e*5.05,5.4,13.2,6);for(let t of[2.38,3.91]){for(let n=0;n<9;n++)A([e*t,.32+n*.64,11.98],.62,.635,.72);for(let n of[.18,.48,3.81,4.2])A([e*t,n,11.82],.83,.218,.75,2,S(),.035)}}for(let e=3.35;e<5.47;e+=.51)E([-.71,.933,e],[.71,.933,e],[.71,.933,e+.52],[-.71,.933,e+.52],S());let F=(e,t,n)=>[(t?.887:.595)*Math.cos(e),.59+(t?.579:.326)*Math.sin(e),n];for(let e=0;e<11;e++){let t=e*Math.PI/11,n=(e+1)*Math.PI/11,r=3.19+x(.1),a=F(t,!1,r),s=F(n,!1,r),c=F(n,!0,r),u=F(t,!0,r),d=o(S(),1.17),f=o(i(i(a,s),i(c,u)),.25),p=[a,s,c,u],m=p.map(e=>i(l(e,f,.17),[0,0,-.033]));E(...m,d),p.forEach((e,t)=>{let n=(t+1)%4;E(e,p[n],m[n],m[t],d,0,[.49,.57,1,1])}),E(a,s,F(n,!1,3.68),F(t,!1,3.68),d),E(c,u,F(t,!0,3.49),F(n,!0,3.49),d),E(a,u,F(t,!0,3.53),F(t,!1,3.53),d),E(s,c,F(n,!0,3.53),F(n,!1,3.53),d)}N(-5.5,5.5,0,6.5,12.8),E([-6,5.25,4],[6,5.25,4],[6,5.25,14],[-6,5.25,14],T);function I(e,t,n,r){for(let i=0;i<r;i++)M([e,t+i*.148,n],i%2?[.061,0,.024]:[.014,0,.063],[0,.104,0],.017,C,10);M([e,t-.2,n],[.116,0,.024],[0,.126,0],.026),j([e,t-.09,n],[e,t-.15,n],.045),O(e,n,.18,.16)}I(-.785,1.27,2.6,23),I(1.95,1.08,2.99,26),I(-3.19,1.08,10.93,22),I(3.4,1.68,11.02,20);for(let e=0;e<10;e++){let t=-.42-e*.175,n=1.235-e*.047;M([t,e%2?.066:.031,n],[.128,0,.055],e%2?[0,.05,0]:[-.028,0,.061],.021,C,10),O(t,n,.18,.1)}for(let e=0;e<20;e++){let t=(e,t,n=.196)=>[-.145+n*Math.cos(e),t,1.315+n*Math.sin(e)],n=.48+e*.261,r=n+.261;E(t(n,0),t(r,0),t(r,.135),t(n,.135),C,1),j(t(n,.135),t(r,.135),.012,w),j(t(n,.012),t(r,.012),.012),e%4||j(t(n,.068,.193),t(n,.068,.216),.021,w)}O(-.145,1.315,.29,.27);function L(e,t,n){let a=[e,.012,t],o=S(),s=Array.from({length:7},(e,t)=>i(a,[Math.cos(t*r/7)*n*(1+x(.45)),0,Math.sin(t*r/7)*n])),c=s.map(e=>i(l(a,e,.63),[n*.1,n*(.68+x(.35)),0]));for(let e=0;e<7;e++){let t=(e+1)%7;E(s[e],s[t],c[t],c[e],o,0,[.36,.37,1,1]),E(c[e],c[t],i(a,[n*.14,n*.82,0]),null,o)}O(e,t,n*1.54,n*1.41)}for(let e=0;e<135;e++){let t=e%2?-1:1,n=e%7==0;L(t*(.84+b()*1.6),3.12-b()**2*2.16,(n?.094:.014)+b()**3*(n?.27:.058)),e<70&&L(t*(2.33+b()*2.26),6+b()*2.35,.035+b()**3*.28)}for(let e of[[.43,1.51,.098],[.59,1.73,.06],[.37,1.78,.036],[-.29,1.94,.051],[.7,2.1,.03]])L(...e);function R(e,t,n,r){let a=[e,t,n];for(let e=0;e<r;e++){let t=i(a,[x(.137),-.109,x(.028)]);if(j(a,t,.009,[.181,.155,.08],0,4),b()<.84){let n=e%2?1:-1,r=o([.21,.277,.148],.62+b()*.88),a=i(t,[n*(.052+b()*.09),-.207,-.057]),s=i(l(t,a,.46),[0,0,-.043]);for(let e of[-1,1]){let o=i(s,[e*.073,n*e*.032,.032]),c=i(l(t,o,.57),[e*.028,.017,0]),u=i(l(s,o,.78),[0,-.022,0]);E(t,c,s,null,r),E(c,o,s,null,r),E(s,o,u,null,r),E(s,u,a,null,r)}}a=t}}for(let e=0;e<9;e++)R(1.12+b()*.99,4,3.09,17+b()*18),R(-2.32+b()*.55,3.7,3.14,8+b()*12),R((e%2?1:-1)*(2+b()*1.15),5.25,11.65,5+b()*26);for(let[e,t,n,r]of[[-1.58,1.4,3.31,.93],[-2.41,1.49,11.92,1],[2.41,1.49,11.92,1]]){k(g,([i,a,o])=>[e+r*i,t+r*a,n-r*o],e=>e<3720?C:e<5580?w:e<6216?T:[1,.36,.05],1);let a=[e,t+.51*r,n-.49*r];D(i(a,[0,.17,0]),.95,.95,11);for(let e=0;e<7;e++)D(i(a,[x(.19)*r,.224*r,x(.16)]),.117*r,(.26+b()*.14)*r,12);for(let e=0;e<12;e++)D(a,.009,.019,13)}let z=([e,t,r])=>i(n,[e*.72,t*.72,-r*.72]);k(m,z,[1,1,1],4),h.forEach((e,t)=>{k(e,z,o([.41,.394,.46],.8+b()*.33),3);let r=z(o(e.v.reduce(i),1/e.v.length)),a=(4-t)*Math.PI/9,s=(e,t)=>[r[0]+e*Math.cos(a)+t*Math.sin(a),r[1]+t*Math.cos(a)-e*Math.sin(a),n[2]-.365];for(let e of[-1,1])j(s(0,.165),s(e*.084,0),.012,w,5),j(s(0,-.165),s(e*.084,0),.012,w,5);j(s(0,-.071),s(0,.071),.015,w,5),D(s(0,0),.275,.31,14),O(r[0],n[2],.54,.5)}),k(p,t=>o(t,2*e),[.43,.421,.398],2,.46);for(let e=0;e<91;e++)D([0,0,0],.009+b()*.019,.017+b()*.02,15);for(let e=0;e<42;e++)D([0,0,0],.05+b()*.158,.06+b()*.12,16);for(let e=0;e<28;e++)D([0,0,0],.014+b()*.019,.013+b()*.014,17);for(let e=0;e<65;e++)D([x(4.5),b()*2.8,b()*5.4],.004+b()*.006,.008,18);let B=Math.hypot(...t),V=t[0]/B,H=t[1]/B;function U(n){let r=B*n/e,i=Math.cos(r),a=Math.sin(r),o=Math.max(...p.v.map(([t,n,r])=>(a*(V*t+H*r)-i*n)*2*e));return{center:[-.54+t[0]*n,o,9.28+t[1]*n],rotation:[V,H,a,i]}}return{vertices:new Float32Array(_.concat(v)),opaque:_.length/12,roll:U}}function p(e){let t=e.createProgram();for(let[n,r]of[[e.VERTEX_SHADER,`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tint;
layout(location=3) in float material;
layout(location=4) in vec2 detail;
uniform vec3 eye, rock, gate;
uniform vec4 rotation;
uniform vec2 angles;
uniform float aspect, focal, time, activation, roll;
out vec3 p, surface, n, color;
out vec2 uv;
flat out int kind;
out float strength;

vec3 rotateRock(vec3 v) {
  vec2 axis = rotation.xy;
  float along = dot(axis,v.xz);
  float delta = (rotation.w-1.)*along + rotation.z*v.y;
  v.xz += delta*axis;
  v.y = rotation.w*v.y - rotation.z*along;
  return v;
}

void main() {
  vec3 forward = vec3(sin(angles.x)*cos(angles.y),sin(angles.y),cos(angles.x)*cos(angles.y));
  vec3 right = vec3(cos(angles.x),0.,-sin(angles.x));
  vec3 up = cross(forward,right);
  kind=int(material);
  p=position; n=normal; surface=p; color=tint; uv=detail; strength=1.;
  if(kind==2) {
    p=rock+rotateRock(position);
    n=rotateRock(normal);
  }
  if(kind>=10) {
    float seed=normal.z;
    float a=seed*251.;
    float f=fract(seed+time*.69);
    if(kind==10) {
      p.xz+=detail*normal.xy;
    } else {
      if(kind==12) {
        p.x+=sin(a+time*8.)*.035*(detail.y+1.);
        p.y+=.05*sin(time*10.+a)*(detail.y+1.);
      }
      if(kind==13) {
        p+=vec3(.13*sin(a+f*3.),f*.93,.12*cos(a)) ;
        strength=sin(f*3.14159);
      }
      if(kind==14) strength=activation;
      if(kind==15) {
        f=fract(seed+time*.23);
        a+=f*2.;
        p=gate+vec3(cos(a)*1.66,sin(a)*2.06,-.54)*(1.-f);
        strength=sin(f*3.14159)*activation;
      }
      if(kind==16 || kind==17) {
        f=fract(seed+roll*(kind==16?5.:8.));
        p=rock+vec3(.5*cos(a)+.64*f,-rock.y+.048,.44*sin(a)+.46);
        p.y+=kind==16?f*.39:1.1*f*(1.-f);
        strength=sin(f*3.14159)*smoothstep(0.,.04,roll)*(1.-smoothstep(.9,1.,roll));
      }
      if(kind==18) {
        p.y+=.12*sin(time*.64+a);
        p.x+=.08*cos(time*.42+a);
        strength=.37+.24*sin(a+time*1.4);
      }
      p+=(right*normal.x*detail.x + up*normal.y*detail.y);
    }
  }
  vec3 delta = p-eye;
  float z=dot(delta,forward);
  gl_Position=vec4(dot(delta,right)*focal/aspect,dot(delta,up)*focal,z*1.0025-.05006,z);
}
`],[e.FRAGMENT_SHADER,`#version 300 es\r
precision highp float;\r
in vec3 p, surface, n, color;\r
in vec2 uv;\r
in float strength;\r
flat in int kind;\r
uniform sampler2D stone;\r
uniform vec3 eye, rock, gate;\r
uniform vec2 resolution;\r
uniform float time, activation, pulse;\r
out vec4 frag;\r
\r
float grain(vec2 q) { return texture(stone,q).r; }\r
float sq(float a) { return a*a; }\r
\r
// Port of CavePortalVortex, with a gradually igniting rim and dormant face.\r
vec3 vortex() {\r
  vec2 q=(p.xy-gate.xy)/vec2(1.23,1.85);\r
  float r=max(.003,length(q)), angle=atan(q.y,q.x);\r
  float distortion=sin(angle*5.+r*19.+time*.65)*.12;\r
  float depth=log(1.+r*4.);\r
  float spiral=.5+.5*sin(24.*depth+angle*3.+distortion+time*1.46);\r
  float threads=pow(.5+.5*sin(angle*9.-depth*14.-time*.82),5.);\r
  float edge=smoothstep(.74,.98,r+distortion*.25);\r
  float tunnel=smoothstep(.065,.91,r);\r
  vec3 mist=vec3(.35,.15,.86), rim=vec3(.21,.65,1.);\r
  vec3 v=mist*tunnel*(.14+.30*spiral+.10*threads)\r
      +rim*(edge*(.31+.26*threads)+.13*threads*tunnel);\r
  float energy=smoothstep(.22,1.,activation);\r
  return vec3(.047,.035,.084) + v*(.29+energy*1.22)\r
      +rim*edge*activation*.19 + mist*energy*.09;\r
}\r
\r
vec4 particle() {\r
  float d=dot(uv,uv);\r
  float soft=sq(max(0.,1.-d));\r
  if(kind==10) return vec4(.025,.015,.022,soft*.74);\r
  if(kind==11) return vec4(1.,.45,.087,soft*.18+.31*exp(-d*10.));\r
  if(kind==12) {\r
    float t=uv.y*.5+.5;\r
    float mask=1.-smoothstep(.42,1.,abs(uv.x)+t*.5+.145*sin(uv.y*8.+time*7.+p.z*33.));\r
    float fire=mask*smoothstep(0.,.19,t)*(1.-smoothstep(.55,1.,t));\r
    return vec4(1.,.34+.6*fire,.055+fire*.49,fire);\r
  }\r
  if(kind==13) return vec4(1.,.66,.22,soft*strength);\r
  if(kind==14) return vec4(.37,.52,1.,soft*strength*.42);\r
  if(kind==15) return vec4(.6,.83,1.,soft*strength);\r
  if(kind==16) return vec4(.58,.43,.33,soft*strength*.31);\r
  if(kind==17) return vec4(.23,.18,.16,step(d,.8)*strength);\r
  return vec4(.99,.80,.51,soft*strength);\r
}\r
\r
vec3 lamp(vec3 pos, vec3 normal, vec3 view, vec3 hue, float shine) {\r
  vec3 l=pos-p;\r
  float d=dot(l,l);\r
  l*=inversesqrt(.0001+d);\r
  float diffuse=max(0.,dot(l,normal));\r
  float spec=pow(max(0.,dot(normal,normalize(l+view))),24.)*shine;\r
  return hue*(.18+.87*diffuse+spec)/(.27+d);\r
}\r
\r
vec3 shade() {\r
  if(kind==4) return vortex();\r
  if(kind==5) return mix(vec3(.52,.39,.24),vec3(.62,.94,1.1),smoothstep(.0,.36,activation));\r
  if(kind==6) return color*(.54+.36*grain(p.zy*.38)+.2*p.y);\r
  vec3 view=normalize(eye-p);\r
  vec3 N=normalize(n);\r
  if(dot(N,view)<0.) N=-N;\r
  vec3 axis=abs(N);\r
  vec3 u=axis.x>axis.z && axis.x>axis.y?vec3(0,0,1):vec3(1,0,0);\r
  vec3 v=axis.y>max(axis.x,axis.z)?vec3(0,0,1):vec3(0,1,0);\r
  bool metal=kind==1;\r
  vec2 q=vec2(dot(surface,u),dot(surface,v))*.28;\r
  if(kind==2) {\r
    // Blend three local projections to keep the grain fixed to the rolling facets.\r
    vec3 weights=pow(abs(normalize(surface)),vec3(3.));\r
    weights/=dot(weights,vec3(1.));\r
    vec3 s=surface*.49;\r
    float grain3=dot(weights,vec3(grain(s.zy),grain(s.xz),grain(s.xy)));\r
    float fleck=dot(weights,vec3(grain(s.zy*4.3),grain(s.xz*4.3),grain(s.xy*4.3)));\r
    float grit=dot(weights,vec3(grain(s.zy*13.),grain(s.xz*13.),grain(s.xy*13.)));\r
    vec3 slate=color*clamp(.94+1.73*(grain3-.5)+1.11*(fleck-.5)+.68*(grit-.5),.3,1.53);\r
    vec3 key=lamp(vec3(-2.54,3.29,7.82),N,view,vec3(4.23,3.05,2.28),.32);\r
    vec3 rim=lamp(vec3(2.17,2.7,10.18),N,view,vec3(1.06,1.77,3.47),.32);\r
    vec3 torch=lamp(vec3(-2.41,2.29,11.26),N,view,vec3(2.8,1.13,.46),.38);\r
    return slate*(vec3(.32,.32,.393)+key+rim+torch)*(.34+.66*smoothstep(.0,.82,p.y));\r
  }\r
  float noise=grain(q);\r
  float coarse=grain(q*.47+.37);\r
  float fine=grain(q*3.83);\r
  float grit=grain(q*11.2);\r
  float weather=clamp(noise*1.12+coarse*1.04+fine*.95+grit*.81-.97,.36,1.64);\r
  vec2 pixel=vec2(.0018,0.);\r
  vec2 bump=vec2(grain(q+pixel)-grain(q-pixel),grain(q+pixel.yx)-grain(q-pixel.yx));\r
  N=normalize(N+(u*bump.x+v*bump.y)*(metal?.39:1.36));\r
  vec3 base=color*weather;\r
  float moss=smoothstep(.51,.75,coarse+.17*(.6-noise)+.1*(1.-uv.x));\r
  if(kind==0) base=mix(base,base*vec3(.46,.63,.27),moss*clamp(.81-p.y*.23,.25,.87));\r
\r
  float gloss=metal?4.6:.22+smoothstep(.41,.68,fine)*.56;\r
  float flicker=.98+.035*sin(time*8.6)+.028*sin(time*13.3);\r
  vec3 fire=vec3(1.,.475,.16)*flicker;\r
  vec3 light=vec3(.31,.315,.358)+max(0.,N.y)*vec3(.085,.08,.11);\r
  if(p.z<6.) {\r
    light+=lamp(vec3(-1.58,2.165,2.68),N,view,fire*2.73,gloss);\r
    light+=lamp(vec3(-2.28,1.72,1.6),N,view,vec3(.53,.77,1.25),gloss);\r
    light+=lamp(vec3(.05,.42,4.05),N,view,vec3(.65,.33,1.29)*smoothstep(2.25,3.24,p.z),gloss);\r
    light+=lamp(vec3(.36,1.,.3),N,view,vec3(.63,.465,.37),gloss);\r
    // Narrow cast shadows behind the hanging chain and the window ledge.\r
    float wall=smoothstep(3.25,3.35,p.z)*smoothstep(.35,.55,p.y);\r
    light*=1.-.46*wall*exp(-sq((p.x+.63)/.089));\r
    light*=1.-.54*(1.-smoothstep(-2.44,-1.91,p.x))*(1.-smoothstep(.43,.79,p.y));\r
    float corner=smoothstep(.0,.33,abs(p.z-3.34)+abs(p.y));\r
    light*=mix(.31,1.,max(corner,1.-smoothstep(.5,.79,abs(p.x))));\r
  } else {\r
    light+=lamp(vec3(-2.41,2.29,11.26),N,view,fire*2.53,gloss);\r
    light+=lamp(vec3(2.41,2.29,11.26),N,view,fire*2.41,gloss);\r
\r
    light+=lamp(vec3(-2.2,3.25,7.4),N,view,vec3(2.7,1.84,1.2),gloss);\r
    light+=lamp(vec3(1.71,2.9,8.6),N,view,vec3(.92,1.31,2.54),gloss);\r
    light+=lamp(gate-vec3(0,0,.96),N,view,vec3(.62,.85,2.25)*(.29+activation*1.69),gloss);\r
    float contact=length((p.xz-rock.xz)*vec2(.92,1.));\r
    light*=mix(.12,1.,smoothstep(.15,1.56,contact+p.y*.48));\r
    if(kind==3) light+=activation*vec3(.11,.15,.51);\r
    if(kind==0) light+=vec3(.26,.46,1.23)*activation*exp(-abs(p.x-gate.x)*1.7-abs(p.z-gate.z)*.52);\r
  }\r
  float occlusion=uv.x*(.66+.34*smoothstep(.01,.39,p.y+axis.y*.39));\r
  vec3 result=base*light*occlusion;\r
  if(metal) result+=vec3(.21,.16,.09)*pow(1.-abs(dot(N,view)),2.);\r
  return result/(.83+result*.43);\r
}\r
void main() {\r
  if(kind>=10) { frag=particle(); return; }\r
  vec2 screen=gl_FragCoord.xy/resolution-.5;\r
  vec3 c=shade();\r
  float fog=smoothstep(2.,12.,distance(p,eye))*.28;\r
  c=mix(c,vec3(.28,.23,.36),fog);\r
  c*=1.-.82*dot(screen,screen);\r
  c+=pulse*vec3(.31,.13,.54)*dot(screen,screen);\r
  frag=vec4(c,1.);\r
}\r
`]]){let i=e.createShader(n);e.shaderSource(i,r),e.compileShader(i),e.attachShader(t,i),e.deleteShader(i)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS)){let n=e.getAttachedShaders(t).map(t=>e.getShaderInfoLog(t));throw Error(n.join(` `)+e.getProgramInfoLog(t))}return e.useProgram(t),n=>e.getUniformLocation(t,n)}async function m(e,t){let r=e.getContext(`webgl2`,{alpha:!1,antialias:!0,powerPreference:`low-power`});if(!r)throw Error(`WebGL 2 unavailable`);let i=async e=>{let n=await fetch(`mechanic/${e}`,{signal:t});if(!n.ok)throw Error(e);return n},[a,o]=await Promise.all([i(`prison.bin`).then(e=>e.arrayBuffer()),i(`stone.webp`).then(e=>e.blob()).then(createImageBitmap)]),{vertices:s,opaque:c,roll:l}=f(a),u=p(r),d=Object.fromEntries(`eye angles focal aspect resolution rock rotation time activation pulse roll`.split(` `).map(e=>[e,u(e)]));r.uniform3fv(u(`gate`),n),r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,s,r.STATIC_DRAW);let m=0;return[3,3,3,1,2].forEach((e,t)=>{r.enableVertexAttribArray(t),r.vertexAttribPointer(t,e,r.FLOAT,!1,48,m),m+=e*4}),r.bindTexture(r.TEXTURE_2D,r.createTexture()),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,o),o.close(),r.generateMipmap(r.TEXTURE_2D),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.enable(r.DEPTH_TEST),r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA),r.clearColor(.08,.065,.109,1),({pose:t,travel:n,energy:i,pulse:a},o)=>{let u=Math.min(devicePixelRatio,1.65,1240/Math.max(1,e.clientWidth)),f=Math.max(1,Math.round(e.clientWidth*u)),p=Math.max(1,Math.round(e.clientHeight*u));(f!==e.width||p!==e.height)&&(e.width=f,e.height=p,r.viewport(0,0,f,p));let[m,h,g,_,v,y]=t,{center:b,rotation:x}=l(n);r.uniform3f(d.eye,m,h,g),r.uniform2f(d.angles,_,v),r.uniform1f(d.focal,1/Math.tan(y*Math.PI/360)),r.uniform1f(d.aspect,f/p),r.uniform2f(d.resolution,f,p),r.uniform3fv(d.rock,b),r.uniform4fv(d.rotation,x),r.uniform1f(d.time,o),r.uniform1f(d.activation,i),r.uniform1f(d.pulse,a),r.uniform1f(d.roll,n),r.clear(r.COLOR_BUFFER_BIT|r.DEPTH_BUFFER_BIT),r.drawArrays(r.TRIANGLES,0,c),r.enable(r.BLEND),r.depthMask(!1),r.drawArrays(r.TRIANGLES,c,s.length/12-c),r.depthMask(!0),r.disable(r.BLEND)}}export{m as createRenderer};