#version 300 es
precision highp float;
// D. A low eye over the water and a second view below the meniscus.
out vec4 colour;
uniform vec2 resolution;
uniform float scroll, time, aspect, sun, skyline, level, lettered, night;
uniform vec3 pearl, abyss, deep, tidal, surface;
uniform vec3 taps[3];

float sat(float n) {return clamp(n,0.,1.);}
float gauss(float v){return exp(-v*v);}
float hash(vec2 x){
  vec3 p=fract(vec3(x.xyx)*vec3(.1031,.1013,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec2 p) {
  vec2 n=floor(p),v=fract(p);
  v=v*v*(3.-2.*v);
  return mix(mix(hash(n),hash(n+vec2(1,0)),v.x),mix(hash(n+vec2(0,1)),hash(n+1.),v.x),v.y);
}
const mat2 rot=mat2(.803,-.596,.596,.803);
float haze(vec2 p) {
  float a=.532,value=0.;
  for(int i=0;i<4;i++){value+=a*noise(p);p=rot*p*2.11+2.72;a*=.5;}
  return value;
}
float contact(vec2 uv) {
  float v=0.;
  for(int i=0;i<3;i++){
    vec3 ring=taps[i];
    if(ring.z<0.)continue;
    vec2 delta=(uv-ring.xy)*vec2(aspect,1.);
    float d=length(delta);
    v+=sin(119.*(d-.35*ring.z))*gauss(12.*(d-.35*ring.z))*exp(-1.88*ring.z);
  }
  return v;
}

// Long gravity waves followed by smaller, wind-driven ripples. The slope
// of each wave contributes to the surface normal used by the reflection.
float swellHeight(vec2 x,float t) {
  return .047*sin(dot(x,vec2(.65,1.62))+.68*t)
        +.032*sin(dot(x,vec2(-1.89,2.96))+.85*t)
        +.014*sin(dot(x,vec2(3.35,4.85))-1.07*t)
        +.010*sin(dot(x,vec2(.46,7.05))+.93*t);
}
vec3 ocean(vec2 pos,float t,float farAmp){
  float h=0.,amp=.088,freq=1.26,speed=.89;
  vec2 grad=vec2(0.);
  vec2 dir=normalize(vec2(.56,1.));
  vec2 q=pos;
  const mat2 turn=mat2(-.704,.710,-.710,-.704);
  for(int i=0;i<11;i++) {
    float phase=freq*dot(q,dir)+speed*t+float(i)*9.831;
    float crest=exp(1.14*(sin(phase)-1.));
    vec2 slope=dir*(amp*freq*crest*cos(phase));
    grad+=slope;
    h+=amp*(crest-.44);
    q-=slope*.112;
    dir=turn*dir;
    speed*=1.192;
    freq*=1.835;
    amp*=.50*farAmp;
  }
  return vec3(grad,h);
}
vec3 sea(vec2 uv,float line,float trackX,float click) {
  float y=max(uv.y-line,.00001);
  float x=(uv.x-.5)*aspect;
  float k=1.+.33*smoothstep(.05,.36,scroll);
  float dist=.77/(y+.008);
  vec2 ray=vec2(x*.97,1.);
  float z=dist;
  float t=time+scroll*5.8;
  vec2 move=vec2(.08*time,-scroll*5.75);
  // Intersect broad waves first. Finer bands shade the tangent plane.
  for(int i=0;i<4;i++){
    float wave=swellHeight(z*ray+move,t);
    z=mix(z,dist*(1.-wave*k*smoothstep(.017,.19,y)),.59);
  }
  vec2 p=ray*z+move;
  vec3 n=ocean(p,t,mix(.78,.997,smoothstep(.00,.09,y)));
  vec2 slopes=n.xy;
  slopes.x*=.99;slopes.y*=1.17;
  slopes+=vec2(.065,.26)*click;
  float cover=1.-smoothstep(.10,.95,y);
  vec3 normal=normalize(vec3(-slopes.x,1.,-slopes.y));
  vec3 view=normalize(vec3(ray.x,-y,1.));
  vec3 r=reflect(view,normal);
  float fresnel=pow(sat(1.-dot(normal,-view)),3.);
  vec3 lightDir=normalize(vec3((trackX-.5)*aspect*.97,.185,1.));
  float spec=sat(dot(r,lightDir));
  float diffuse=sat(dot(normal,normalize(vec3(.6,.55,-.65))));
  float visibility=smoothstep(.002,.072,y);
  float dither=hash(gl_FragCoord.xy);
  vec3 water=mix(abyss,deep,sat(.23+diffuse*.48+4.*n.z));
  water=mix(water,tidal,sat(.16+diffuse*.49+1.75*n.z));
  vec3 sky=mix(pearl,surface,smoothstep(-.12,.47,r.y));
  sky=mix(sky,tidal,.89*smoothstep(.08,.72,r.y));
  sky=mix(sky,deep,smoothstep(.28,.83,r.y));
  float face=smoothstep(.0,.20,r.y);
  water=mix(water,sky,sat(fresnel*.62+face*.45));
  water=mix(water,surface,.22*cover);
  float track=gauss((uv.x-trackX)*aspect*3.05);
  float blaze=pow(spec,115.)*.82+pow(spec,590.)*1.18+pow(spec,1300.)*1.24;
  blaze+=.125*pow(spec,22.)+.16*track*gauss(y*7.);
  water+=pearl*blaze*(.71+.21*dither)*(.48+.52*track);
  water+=surface*.14*sat(8.*n.z)*diffuse;
  water=mix(water,pearl,.28*exp(-25.*y));
  water=mix(mix(surface,pearl,.50+.42*track),water,.30+.70*visibility);
  return water;
}
vec3 below(vec2 uv,float seam,float trackX,float click) {
  float y=max(.0,uv.y-max(-.06,seam));
  float x=(uv.x-trackX)*aspect;
  float t=time*.6+3.7*scroll;
  float depth=exp(-y*4.);
  vec2 waterUV=vec2(x,1.)/max(.065,y+.058);
  vec3 n=ocean(waterUV*.72-vec2(.21*t,.8*t),t,.91);
  float clouds=haze(vec2(x*1.63,y*3.8)+t*.084);
  float path=x/(y+.45)+.035*clouds;
  float bands=noise(vec2(path*32.+1.2,t*.11))*.45+noise(vec2(path*79.,t*.15))*.20+
    noise(vec2(path*7.,-t*.083))*.35;
  float sunbeam=gauss(x/(.29+.9*y));
  float caustic=sat(.32+n.x*1.64+n.y*2.5+click*.4);
  vec3 c=mix(abyss,deep,sat(.55*clouds+.68*depth+.38*sunbeam));
  c=mix(c,tidal,depth*(.78+caustic*.2));
  c+=surface*pow(bands,2.)*sunbeam*(.32+.46*depth)*exp(-2.3*y);
  c+=surface*sunbeam*pow(caustic,3.)*.82*exp(-13.*y);
  c+=pearl*pow(caustic,6.)*.23*exp(-18.*y);
  float hazeGlow=gauss(x/.14)*exp(-12.*y);
  c+=pearl*.36*hazeGlow;
  c=mix(c,abyss,.30*smoothstep(.06,.56,y));
  return c;
}
void main(){
  vec2 uv=vec2(gl_FragCoord.x/resolution.x,1.-gl_FragCoord.y/resolution.y);
  float x=(uv.x-.5)*aspect;
  float ripple=contact(uv);
  float turn=smoothstep(.02,.42,1.-level);
  float seam=level+turn*(.041*sin(uv.x*7.+time*.57+scroll*4.)+.023*cos(uv.x*18.+2.*scroll)+.013*noise(vec2(uv.x*65.,time*.3))+.012*ripple);
  vec3 c;
  if(uv.y>seam){
    c=below(uv,seam,sun,ripple);
    c+=surface*.52*exp(-75.*(uv.y-seam));
  }else{
    float glow=gauss((uv.x-sun)*aspect*2.35)*gauss((uv.y-skyline)*6.);
    vec3 sky=mix(pearl,surface,.26*smoothstep(.0,skyline+.05,uv.y));
    sky=mix(sky,pearl,glow);
    if(uv.y<skyline)c=sky;
    else c=mix(sky,sea(uv,skyline,sun,ripple),smoothstep(0.,.025,uv.y-skyline));
    c+=pearl*.31*exp(-145.*(seam-uv.y));
  }
  c=mix(c,pearl,.87*gauss((uv.y-seam)*422.));
  c=mix(c,abyss,night*lettered*(1.-smoothstep(.30,.64,uv.y))*(1.-smoothstep(.66,1.,uv.x)));
  c+=(hash(gl_FragCoord.xy)-.5)*.012;
  colour=vec4(c,1.);
}
