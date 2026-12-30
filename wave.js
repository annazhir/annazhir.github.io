(() => {
window.setWaveScene=index=>window.dispatchEvent(new CustomEvent('wave-scene',{detail:index}));
for(const canvas of document.querySelectorAll('#wave,.footer-wave')){const hero=canvas.closest('.hero,.footer'),gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)continue;
const vertex=`attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const fragment=`precision highp float;
uniform vec2 res;uniform float clock;uniform float scene;uniform float impulse;uniform vec2 mouse;uniform float hover;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bell(float x,float s){return exp(-x*x/s);}
void main(){
 vec2 p=gl_FragCoord.xy/res;float t=clock*.3;vec3 color=vec3(.001,.003,.014);
 float bowl=.15+.29*pow(abs(p.x-.5)*2.,1.55)+.09*(p.x-.5);
 float localLift=exp(-pow((p.x-mouse.x)/.16,2.))*hover;
 float waveDistance=abs(mouse.y-bowl);
 localLift*=1.-smoothstep(.10,.43,waveDistance);
 bowl+=localLift*.085;
 float depth=exp(-length((p-vec2(.5,.02))*vec2(.9,1.8))*3.);color+=vec3(.001,.016,.27)*depth;
 float phase=scene*.63;float surge=impulse*.09*sin(p.x*7.-t*1.6);
 // Separate luminous filaments: crisp cores, restrained halos, and shared flow within each ribbon.
 for(int i=0;i<64;i++){
  float index=float(i),group=floor(index/16.),strand=mod(index,16.);
  float u=p.x,q=strand/15.-.5;
  float center=bowl+.085*sin(u*6.2+t*.42+group*1.65+phase);
  center+=.055*sin(u*9.-t*.38+group*.9);
  center+=.055*sin(u*3.14159)*sin(u*4.5+group*1.6+phase)+surge;
  float spread=.085+.042*sin(u*5.5+group+t*.25);
  center+=q*spread+.006*sin(u*13.-t*.6+strand*.2+group);
  float d=abs(p.y-center);
  float aa=1.15/res.y;
  float core=1.-smoothstep(.00035,.00035+aa,d);
  float halo=exp(-d*d/.000012);
  float light=.48+.52*pow(.5+.5*sin(u*8.-t*.9+group*1.7+strand*.23+phase),3.);
  float emphasis=.35+.65*pow(.5+.5*cos(q*5.8),2.);
  vec3 tint=mix(vec3(.002,.055,1.),vec3(.015,.8,1.),.5+.5*sin(u*6.-t*.38+group*1.4));
  color+=tint*(core*.43+halo*.055)*light*emphasis;
 }
 for(int i=0;i<4;i++){
  float k=float(i),u=p.x;
  float center=bowl+.085*sin(u*6.2+t*.42+k*1.65+phase)+.055*sin(u*9.-t*.38+k*.9);
  center+=.055*sin(u*3.14159)*sin(u*4.5+k*1.6+phase)+surge;
  float d=p.y-center;
  float caustic=pow(.5+.5*sin(u*8.-t*.9+k*1.7+phase),5.);
  color+=vec3(.002,.26,1.)*bell(d,.0016)*.075;
  color+=vec3(.01,.65,1.)*bell(d,.000025)*caustic*.34;
 }
 float surface=bowl+.035*sin(p.x*10.-t);
 float below=1.-smoothstep(surface-.12,surface+.05,p.y);
 float mesh=pow(.5+.5*sin(p.y*230.+p.x*24.+sin(p.x*12.-t)*9.),22.);
 color+=vec3(.002,.026,.50)*below*(.10+mesh*.10);
 float drift=sin(p.x*13.-t*.8+phase)*.5+.5;color+=vec3(.002,.07,.29)*below*drift*.12;
 vec2 cells=p*vec2(380.,220.);vec2 cell=floor(cells);float rnd=hash(cell);
 vec2 local=fract(cells)-.5;float star=exp(-dot(local,local)*140.)*step(.993,rnd);
 color+=vec3(.21,.42,.8)*star*(.3+.2*sin(t+rnd*60.));
 color=1.-exp(-color*1.9);color+=(hash(gl_FragCoord.xy)-.5)/255.;
 // Fade to the exact page background well before the canvas ends.
 float fade=smoothstep(0.,.11,p.y);color=mix(vec3(.0392157),color,fade);
 gl_FragColor=vec4(color,1.);
}`;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(s));return null}return s}
const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs)continue;const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))continue;gl.useProgram(program);
const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const uniforms={};for(const name of ['res','clock','scene','impulse','mouse','hover'])uniforms[name]=gl.getUniformLocation(program,name);
let width=0,height=0,time=0,last=0,target=0,state=0,pulse=0,kick=0,visible=true,hoverTarget=0,hoverAmount=0;const pointer={x:.5,y:.25},pointerTarget={x:.5,y:.25};const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function resize(){const dpr=Math.min(devicePixelRatio||1,3);width=Math.round(canvas.clientWidth*dpr);height=Math.round(canvas.clientHeight*dpr);canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);render()}
function render(){gl.uniform2f(uniforms.res,width,height);gl.uniform1f(uniforms.clock,time);gl.uniform1f(uniforms.scene,state);gl.uniform1f(uniforms.impulse,pulse);gl.uniform2f(uniforms.mouse,pointer.x,pointer.y);gl.uniform1f(uniforms.hover,hoverAmount);gl.drawArrays(gl.TRIANGLES,0,6)}
window.addEventListener('wave-scene',event=>{target=event.detail;kick=reduced.matches?0:1;});
hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const rect=hero.getBoundingClientRect();pointerTarget.x=(e.clientX-rect.left)/rect.width;pointerTarget.y=1.-(e.clientY-rect.top)/rect.height;hoverTarget=1},{passive:true});hero.addEventListener('pointerleave',()=>{hoverTarget=0});new ResizeObserver(resize).observe(hero);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{threshold:0}).observe(hero);
function frame(stamp){const dt=Math.min((stamp-last)/1000,.05);last=stamp;if(visible&&!document.hidden){if(!reduced.matches){time+=dt*.65;state+=(target-state)*(1.-Math.exp(-dt*2.7));pulse+=(kick-pulse)*(1.-Math.exp(-dt*9.));kick*=Math.exp(-dt*2.2);const follow=1.-Math.exp(-dt*6.);pointer.x+=(pointerTarget.x-pointer.x)*follow;pointer.y+=(pointerTarget.y-pointer.y)*follow;hoverAmount+=(hoverTarget-hoverAmount)*(1.-Math.exp(-dt*4.))}else{state=target;pulse=0;hoverAmount=0}render()}requestAnimationFrame(frame)}resize();requestAnimationFrame(frame);
}
})();
