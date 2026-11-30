/* Local rendering of the liquid gradient used by the supplied visual reference.
   Palette, seed, turbulence, scale and 5% composition match its published settings. */
(async()=>{
 const canvas=document.querySelector('#liquid-canvas');
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return;
 try{
  const fragment=await fetch('assets/liquid.frag').then(r=>{if(!r.ok)throw Error('Shader unavailable');return r.text()});
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
  const vertex=compile(gl.VERTEX_SHADER,`#version 300 es\nin vec2 position;out vec2 v_uv;void main(){v_uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`);
  const pixel=compile(gl.FRAGMENT_SHADER,fragment);const program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,pixel);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const loc=n=>gl.getUniformLocation(program,n);const uniforms={u_seed:648,u_speed:.3,u_loop:0,u_scale:1.5,u_turbAmp:.6,u_turbFreq:.1,u_turbIter:7,u_waveFreq:3.8,u_distBias:0,u_jellify:0,u_ditherMode:0,u_dither:.05,u_exposure:1.1,u_contrast:1.1,u_saturation:1,u_pixelRatio:1};for(const [n,v]of Object.entries(uniforms))gl.uniform1f(loc(n),v);
  gl.uniform1i(loc('u_colors_length'),5);gl.uniform4fv(loc('u_colors[0]'),new Float32Array([78/255,56/255,155/255,1,144/255,137/255,240/255,1,228/255,201/255,214/255,1,78/255,56/255,155/255,1,144/255,137/255,240/255,1]));
  const time=loc('u_time'),resolution=loc('u_resolution');let visible=true,last=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  new ResizeObserver(()=>{const r=canvas.getBoundingClientRect();canvas.width=Math.round(r.width);canvas.height=Math.round(r.height);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(resolution,canvas.width,canvas.height);draw(performance.now(),true)}).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting},{rootMargin:'100px'}).observe(canvas);
  function draw(ms,force=false){if(force||(!document.hidden&&visible&&ms-last>40)){gl.uniform1f(time,reduced?0:ms/1000);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);last=ms;canvas.dataset.ready='true'}if(!force&&!reduced)requestAnimationFrame(draw)}draw(performance.now());
 }catch(e){console.warn('Liquid background fallback:',e.message)}
})();
// 20px dot field: slow idle motion, a 100px pointer falloff and eased recovery.
// Render in CSS coordinates with a retina backing store; animate visible fields only.
(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const fields=[];let frame=0,last=0;
 const schedule=()=>{if(!frame&&!document.hidden&&fields.some(f=>f.visible))frame=requestAnimationFrame(tick)};
 document.querySelectorAll('.dots').forEach(el=>{
  const canvas=document.createElement('canvas');const ctx=canvas.getContext('2d');if(!ctx)return;
  canvas.className='dot-field';canvas.setAttribute('aria-hidden','true');el.prepend(canvas);el.classList.add('has-dot-canvas');
  const field={el,canvas,ctx,width:0,height:0,dpr:1,visible:false,hover:0,inside:false,x:0,y:0,targetX:0,targetY:0};fields.push(field);
  new ResizeObserver(()=>{field.width=el.clientWidth;field.height=el.clientHeight;field.dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(field.width*field.dpr);canvas.height=Math.round(field.height*field.dpr);ctx.setTransform(field.dpr,0,0,field.dpr,0,0);render(field,performance.now());schedule()}).observe(el);
  el.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||motion.matches)return;const r=el.getBoundingClientRect();field.targetX=e.clientX-r.left;field.targetY=e.clientY-r.top;if(!field.inside){field.x=field.targetX;field.y=field.targetY}field.inside=true;schedule()});
  el.addEventListener('pointerleave',()=>{field.inside=false;schedule()});
  new IntersectionObserver(([entry])=>{field.visible=entry.isIntersecting;if(!field.visible){field.inside=false;field.hover=0}else{render(field,performance.now());schedule()}},{rootMargin:'30px'}).observe(el);
 });
 function render(f,ms){
  const {ctx,width,height}=f;ctx.clearRect(0,0,width,height);const t=motion.matches?0:ms*.00015;
  f.x+=(f.targetX-f.x)*.15;f.y+=(f.targetY-f.y)*.15;f.hover+=((f.inside&&!motion.matches?1:0)-f.hover)*.15;
  for(let x=10;x<width;x+=20)for(let y=10;y<height;y+=20){
   const wave=Math.sin(x*.035+t)*Math.cos(y*.045+t*.8);let dx=0,dy=motion.matches?0:wave*.9;
   const vx=x-f.x,vy=y-f.y,d=Math.hypot(vx,vy);
   if(d<100&&d>.01){const push=(1-d/100)**2*30*f.hover;dx=vx/d*push;dy+=vy/d*push}
   ctx.fillStyle=`rgba(52,73,94,${.42+(motion.matches?0:wave*.12)})`;
   ctx.beginPath();ctx.ellipse(x+dx,y+dy,.6,1,0,0,Math.PI*2);ctx.fill();
  }
 }
 function tick(ms){frame=0;if(document.hidden)return;if(ms-last>32){fields.filter(f=>f.visible).forEach(f=>render(f,ms));last=ms}if(!motion.matches)schedule()}
 motion.addEventListener('change',()=>{fields.forEach(f=>{f.inside=false;f.hover=0;render(f,performance.now())});schedule()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else schedule()});
})();
// A small, fading pointer trail, restricted to the hero like the reference.
(()=>{if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const hero=document.querySelector('.hero');const c=document.createElement('canvas');c.className='pointer-trail';c.setAttribute('aria-hidden','true');hero.append(c);const ctx=c.getContext('2d');let points=[],raf=0;new ResizeObserver(()=>{c.width=hero.clientWidth;c.height=hero.clientHeight}).observe(hero);hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();points.push({x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()});if(!raf)raf=requestAnimationFrame(draw)});function draw(t){ctx.clearRect(0,0,c.width,c.height);points=points.filter(p=>t-p.t<350);for(let i=1;i<points.length;i++){ctx.strokeStyle=`rgba(18,25,28,${(1-(t-points[i].t)/350)*.55})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(points[i-1].x,points[i-1].y);ctx.lineTo(points[i].x,points[i].y);ctx.stroke()}if(points.length){const p=points[points.length-1];ctx.beginPath();ctx.arc(p.x,p.y,3.8,0,Math.PI*2);ctx.fillStyle='#111';ctx.fill();raf=requestAnimationFrame(draw)}else raf=0}})();
