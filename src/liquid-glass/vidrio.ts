/**
 * Vidrio líquido en WebGL2: dobla lo que tiene detrás en los bordes, separa un poco
 * los colores, lleva brillo en el filo y une ventanas cercanas como gotas.
 */
export const N_VENTANAS = 4;

export const VERT = `#version 300 es
in vec2 pos; void main(){ gl_Position = vec4(pos,0.,1.); }`;

export const COPIA = `#version 300 es
precision highp float; uniform sampler2D tex; out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy/vec2(textureSize(tex,0));
  // Grano mínimo para que los degradados no salgan en bandas al comprimir.
  float g = fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
  o = vec4(texture(tex,uv).rgb + g/160., 1.);
}`;

export const FRAG = `#version 300 es
precision highp float;
#define N ${N_VENTANAS}
uniform vec2 res;
uniform vec3 cam, cam0;
uniform vec3 portal, portalColor;
uniform sampler2D mundo, hoja;
uniform vec2 centro[N], media[N], panza[N];
uniform vec4 inversa[N];
uniform float unir[N];
uniform vec4 tinte;
uniform vec2 luz;
uniform float peso, muestra;
// Cuánto avanza cada cosa entre dos muestras del desenfoque.
uniform vec3 pasoCam;
uniform vec2 paso[N];
out vec4 o;
float azar;

// Punto de la pantalla -> punto de la ventana en reposo.
vec2 reposo(int i, vec2 p){
  vec2 q = p - centro[i] - paso[i]*azar;
  q = vec2(dot(inversa[i].xy,q), dot(inversa[i].zw,q));
  vec2 u = q/media[i];
  return q - panza[i]*(min(dot(u,u),2.5)-.45);
}
// Caja con esquinas continuas tipo Apple.
float caja(vec2 q, vec2 m){
  float r = min(min(m.x,m.y), 150.);
  // Las formas chicas son círculos exactos; las grandes, esquinas continuas.
  float k = mix(2., 2.6, smoothstep(0.,120.,max(m.x,m.y)-r));
  vec2 d = abs(q) - m + r;
  vec2 e = max(d,0.);
  float l = pow(pow(e.x,k)+pow(e.y,k), 1./k);
  return l + min(max(d.x,d.y),0.) - r;
}
float smin(float a, float b, float k){
  if(k < .5) return min(a,b);
  float h = max(k-abs(a-b),0.)/k;
  return min(a,b) - h*h*k*.25;
}
float campo(vec2 p){
  float d = 1e5;
  for(int i=0;i<N;i++) d = smin(d, caja(reposo(i,p), media[i]), unir[i]);
  return d;
}
// El lienzo de fondo se dibujó con la cámara cam0; aquí se busca un punto del mundo en él.
vec3 fondo(vec2 p, float lod){
  vec2 tam = vec2(textureSize(mundo,0));
  return textureLod(mundo, ((p-cam0.xy)*cam0.z + tam*.5)/tam, lod).rgb;
}
vec3 empanado(vec2 p, float r){
  if(r < 1.) return fondo(p,0.);
  float lod = max(0., log2(r*.55*cam0.z));
  vec3 s = fondo(p,lod)*2.;
  for(int i=0;i<12;i++){
    float a = float(i)*2.39996, q = sqrt((float(i)+.5)/12.)*r;
    s += fondo(p+vec2(cos(a),sin(a))*q, lod);
  }
  return s/14.;
}
void main(){
  // Reparte las muestras al azar por píxel: el rastro sale continuo, sin copias fantasma.
  azar = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))) + muestra*.618034);
  // Todo lo que sigue está en píxeles del mundo: el acercamiento también agranda el vidrio.
  vec3 c = cam + pasoCam*azar;
  float z = c.z;
  vec2 p = (vec2(gl_FragCoord.x, res.y-gl_FragCoord.y) - res*.5)/z + c.xy;
  // Radio negativo: el color cubre todo menos el círculo.
  float dp = (length(p-portal.xy) - abs(portal.z))*sign(portal.z);
  if(portal.z != 0. && dp < -1.){ o = vec4(portalColor*peso, peso); return; }
  float d = campo(p);
  if(d > 260. && portal.z == 0.){ o = vec4(fondo(p,0.)*peso, peso); return; }
  vec2 e = vec2(1.5/z,0.);
  vec2 g = vec2(campo(p+e.xy)-campo(p-e.xy), campo(p+e.yx)-campo(p-e.yx))*z/3.;
  float lg = max(length(g),.35);
  d /= lg;
  vec2 n = g/max(length(g),1e-4);

  vec3 col = fondo(p,0.);
  float grueso = 1e5;
  for(int i=0;i<N;i++) grueso = min(grueso, min(media[i].x,media[i].y));
  float som = clamp(grueso/70., .25, 1.);
  float ds = campo(p-vec2(0.,34.*som));
  col *= 1. - .30*exp(-max(ds,0.)/(50.*som))*smoothstep(-2.,3.,d*z);

  float mascara = smoothstep(.8,-.8,d*z);
  if(mascara > 0.){
    // En una gota chica el borde curvo ocupa menos.
    float banda = clamp(grueso*.85, 10., 62.);
    float t = clamp(-d/banda,0.,1.);
    float curva = pow(1.-t,2.4);
    float dobla = 1.9*banda*curva;
    float turbio = mix(1.5, 27., smoothstep(0.,1.,t));
    vec3 v;
    // Lejos del filo no hay separación de colores: basta mirar una vez.
    if(dobla < 1.) v = empanado(p-n*dobla, turbio);
    else {
      v.r = empanado(p-n*dobla*.86, turbio).r;
      v.g = empanado(p-n*dobla, turbio).g;
      v.b = empanado(p-n*dobla*1.16, turbio).b;
    }
    v = mix(v, tinte.rgb, tinte.a*mix(mix(.45,1.,smoothstep(.75,.95,tinte.a)),1.,t));
    // Color más vivo, para que el tinte no se vea grisáceo.
    v = max(vec3(0.), mix(vec3(dot(v,vec3(.3,.59,.11))), v, 1.28));
    // Luz: filo fino a ambos lados, más un resplandor hacia adentro.
    float l = dot(n, luz);
    float filo = smoothstep(4.6,1.4,abs(d+2.2));
    float lados = pow(max(l,0.),1.6) + .75*pow(max(-l,0.),2.2);
    v += filo*(.16 + .95*lados);
    v += pow(1.-t,3.)*(.05 + .24*pow(max(l,0.),2.));
    v -= pow(1.-t,2.)*.10*pow(max(-l,0.),1.5);
    // Contenido impreso, que se dobla con la ventana.
    for(int i=0;i<N;i++){
      vec2 q = reposo(i,p);
      vec2 dentro = step(abs(q), min(media[i]-6., vec2(510.)));
      if(dentro.x*dentro.y < .5) continue;
      vec2 uv = (vec2(i%2, i/2) + q/1024. + .5)*.5;
      vec4 k = texture(hoja, uv);
      v = v*(1.-k.a) + k.rgb;
    }
    col = mix(col, clamp(v,0.,1.), mascara);
  }
  if(portal.z != 0.) col = mix(col, portalColor, smoothstep(.8,-.8,dp*z));
  o = vec4(col*peso, peso);
}`;
