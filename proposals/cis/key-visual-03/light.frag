#version 300 es
precision highp float;
precision highp sampler2D;
out vec4 paint;
uniform vec2 size;
uniform float sun,clock,depth,ratio,kind,reading,textEdge,textTop;
uniform vec3 pearl,ink,blue,light,raised;
uniform sampler2D heights;

float sat(float n){return clamp(n,0.,1.);}
float bell(float n){return exp(-n*n);}
float ridge(vec2 p){
 vec3 s=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 s+=dot(s,s.yzx+33.33);
 return fract((s.x+s.y)*s.z);
}
float noise(vec2 x){
 vec2 p=floor(x),f=fract(x);
 f=f*f*(3.-2.*f);
 return mix(mix(ridge(p),ridge(p+vec2(1,0)),f.x),mix(ridge(p+vec2(0,1)),ridge(p+1.),f.x),f.y);
}
float roof(float u){
 int last=textureSize(heights,0).x-1;
 float x=sat(u)*float(last);
 int i=int(x);
 return mix(texelFetch(heights,ivec2(i,0),0).r,texelFetch(heights,ivec2(min(i+1,last),0),0).r,fract(x));
}
vec2 slope(vec2 x,float t){
 // Refraction at the underside of a long swell, with progressively
 // shorter wind ripples. The projected normal sets the light intensity.
 vec2 n=vec2(0.);
 vec2 d=vec2(.438,.899);
 float a=.42,f=1.38;
 mat2 turn=mat2(-.681,.732,-.732,-.681);
 for(int i=0;i<7;i++){
  float s=dot(x,d)*f+t+float(i)*10.31;
  vec2 b=d*(a*cos(s)*exp(1.23*(sin(s)-1.)));
  n+=b;
  x-=b*.24;
  d=turn*d;t*=1.24;a*=.82;f*=1.922;
 }
 return n;
}
void main(){
 vec2 uv=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
 float y=uv.y-roof(uv.x);
 if(y<-.032){paint=vec4(ink,1);return;}
 y=max(0.,y);
 float t=clock*.33+depth*1.61;
 float x=(uv.x-sun)*ratio;
 float height=max(.04,uv.y-roof(sun)+.23);
 float q=(x+.19*y)/height;
 float zoom=1./(.08+y);
 vec2 lens=vec2(x*1.16,1.)*zoom;
 vec2 n=slope(lens+vec2(.31*t,-.12*t),t);
 float haze=noise(uv*vec2(4.*ratio,3.)+.093*t);
 float skew=q+.023*haze-.021*sin(.54*t);
 float shaft=0.;
 shaft+=noise(vec2(6.*skew,.19*t))*.41;
 shaft+=noise(vec2(21.*skew,-.20*t))*.31;
 shaft+=noise(vec2(50.*skew,.18*t))*.20;
 shaft+=noise(vec2(122.*skew,.31*t))*.08;
 float bright=smoothstep(.23,.92,shaft);
 float lambert=sat(.24+.62*n.x+1.11*n.y);
 float crown=exp(-9.3*y);
 float beam=bell((x+.18*y)/(.298+.52*y));
 float track=bell((x+.12*y)/(.12+.30*y));
 float glint=pow(lambert,3.)*exp(-13.*y);
 float radiance=(.12+bright*.61)*beam*exp(-1.26*y)+bright*.37*track*exp(-.63*y);
 vec3 deep=mix(ink,raised,sat(.25+.39*haze+.46*beam));
 deep=mix(deep,blue,.61*exp(-3.03*y)+.11*crown);
 vec3 c=deep;
 if(kind<.5){
  c+=light*(radiance*.12+.12*glint);
  c+=pearl*(.11*crown*track+.12*exp(-68.*y));
 }else if(kind<1.5){
  c+=light*(radiance*1.04+glint*(.52+.57*beam));
  c+=pearl*(.43*crown*track+.14*exp(-27.*y)+.13*exp(-116.*y));
 }else{
  c=mix(pearl,light,sat(.34*crown+.38*exp(-3.2*y)+.12*haze));
  c=mix(c,pearl,sat(radiance*.96+.72*glint));
  c=mix(c,blue,sat(.21*crown*(1.-lambert)+.18*exp(-120.*y)));
 }
 float margin=1.-smoothstep(textEdge-.008,textEdge+.22,uv.x);
 float clean=reading*max(smoothstep(.02,.28,y)*(1.-smoothstep(.24,1.34,uv.x)),margin*smoothstep(textTop-.157,textTop-.046,uv.y));
 if(kind<1.5)c=mix(c,ink,clean*.772);
 if(kind>1.5)c=mix(c,pearl,clean*.67);
 c+=(ridge(gl_FragCoord.xy)-.5)*.011;
 paint=vec4(c,1.);
}
