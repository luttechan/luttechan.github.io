const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const closeNav = () => menu.setAttribute('aria-expanded', 'false');
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeNav();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeNav();
    menu.focus();
  }
});
nav.addEventListener('focusout', event => {
  if (!nav.contains(event.relatedTarget) && event.relatedTarget !== menu) closeNav();
});
document.documentElement.classList.add('js');

document.querySelector('#listen').onclick = event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const player = document.createElement('iframe');
  player.title = 'Femme Fatale — M2U × Guriri';
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.src = 'https://www.youtube-nocookie.com/embed/6HH9nv8UPc8?autoplay=1';
  event.currentTarget.replaceWith(player);
  player.focus();
};
// Sweep a circular tube around a trefoil, then shade its reflected studio lights.
function sculpture(canvas) {
  const gl = canvas.getContext('webgl', {alpha:true, antialias:true});
  if (!gl) {
    canvas.style.background = 'url(sculpture.png) center / contain no-repeat';
    return;
  }
  const program = gl.createProgram();
  function shader(type, source) {
    const stage = gl.createShader(type);
    gl.shaderSource(stage, source);
    gl.compileShader(stage);
    if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage));
    gl.attachShader(program, stage);
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec3 position, normal;
    uniform vec2 tilt;
    varying vec3 n, p;
    mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 rotate(vec3 v){
      v.xz=spin(tilt.x)*v.xz;
      v.yz=spin(tilt.y)*v.yz;
      v.xy=spin(.38)*v.xy;
      return v;
    }
    void main(){
      n=rotate(normal);
      p=rotate(position);
      gl_Position=vec4(p.xy*vec2(.231,.26),-p.z*.12,1.);
    }`);
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    varying vec3 n,p;
    void main(){
      vec3 N=normalize(n),V=normalize(vec3(0.,0.,11.)-p);
      vec3 r=reflect(-V,N);
      float y=r.y+.24*sin(4.*r.x+1.2*r.z)+.08*p.x;
      float l=.045+.33*pow(abs(r.x),3.);
      l+=.86*smoothstep(.05,.67,y)*(1.-smoothstep(.68,.73,y));
      l+=.67*exp(-abs(y+.53)*5.)*smoothstep(-.56,-.53,y);
      l+=.9*smoothstep(.91,.94,r.x)+.45*smoothstep(.86,.99,-r.x);
      l+=.7*exp(-abs(y-.88)*42.);
      l+=.45*pow(1.-abs(dot(N,V)),4.);
      l*=smoothstep(-3.6,.6,p.z)*.76+.24;
      gl_FragColor=vec4(vec3(l*.96,l*.98,l*1.035),1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const {sin,cos,PI}=Math;
  const curve=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.12*sin(3*t)];
  const unit=v=>{const d=Math.hypot(...v);return v.map(x=>x/d)};
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const vertices=[], indices=[];
  const rings=240, sides=48;
  for(let i=0;i<=rings;i++){
    const t=i*2*PI/rings, center=curve(t);
    const tangent=unit(curve(t+.0001).map((x,k)=>x-center[k]));
    const u=unit(cross(tangent,[0,0,1])), v=cross(tangent,u);
    for(let j=0;j<=sides;j++){
      const a=j*2*PI/sides;
      const normal=u.map((x,k)=>x*cos(a)+v[k]*sin(a));
      vertices.push(...center.map((x,k)=>x+.73*normal[k]),...normal);
      if(i && j){
        const b=i*(sides+1)+j, c=b-sides-1;
        indices.push(c-1,c,b,b,b-1,c-1);
      }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  ['position','normal'].forEach((name,i)=>{
    const location=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location,3,gl.FLOAT,false,24,i*12);
  });
  gl.enable(gl.DEPTH_TEST);
  const tilt=gl.getUniformLocation(program,'tilt');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let x=0,y=0,dx=0,dy=0,visible=true,frame;
  function draw(time=0){
    const t=reduced.matches?0:time*.00036;
    x+=(dx-x)*.06;
    y+=(dy-y)*.06;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(tilt,.32+.28*sin(t)+x,-.32+.19*sin(1.4*t)+y);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    if(visible && !reduced.matches) frame=requestAnimationFrame(draw);
  }
  function refresh(){cancelAnimationFrame(frame);draw()}
  reduced.addEventListener('change',refresh);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
  const header=canvas.closest('header');
  header.onpointermove=e=>{
    dx=(e.clientX/innerWidth-.5)*1.45;
    dy=(e.clientY/header.offsetHeight-.5)*1.25;
  };
  header.onpointerleave=()=>{dx=dy=0};
  draw();
}
sculpture(document.querySelector('canvas'));
