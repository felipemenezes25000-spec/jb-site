// Ilustração feita com superfícies de contorno e peças de revolução.
// As medidas são proporções visuais, sem escala técnica.
const RAD = Math.PI / 180
const FIRST = 31
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

function geometry() {
  const vertices = []
  const white = [0.88, 0.917, 0.946, 0.34]
  const inset = [0.856, 0.89, 0.931, 0.32]
  const edge = [0.70, 0.74, 0.78, 0.28]
  const dark = [0.23, 0.25, 0.31, 0.18]
  const steel = [0.584, 0.63, 0.703, 0.66]
  const ink = [0.068, 0.096, 0.15, 0.09]
  const shade = (m, f) => [m[0]*f, m[1]*f, m[2]*f, m[3]]
  const triangle = (a,b,c) => vertices.push(...a,...b,...c)

  // Each section describes width, height, depth, corner radius, normal
  // elevation, and finish. Caps use independent normals for flat surfaces.
  function shell(x,y,z, sections, {side=0, roll=0, n=9}={}) {
    const c = Math.cos(roll*RAD), s = Math.sin(roll*RAD)
    function rotate(a,b,d) {
      const u = c*a-s*b, v = s*a+c*b
      return side ? [side*d, v, -side*u] : [u,v,d]
    }
    const rows = sections.map(([w,h,d,r,e,m]) => {
      const points = []
      const ce = Math.cos(e*RAD), se = Math.sin(e*RAD)
      for (let q=0; q<4; q++) {
        for(let i=0; i<=n; i++) {
          const a = (q+i/n)*Math.PI/2
          const u=Math.cos(a), v=Math.sin(a)
          const dx = (q===0 || q===3 ? 1 : -1)*(w/2-r) + u*r
          const dy = (q<2 ? 1 : -1)*(h/2-r) + v*r
          const p = rotate(dx,dy,d)
          points.push([x+p[0], y+p[1], z+p[2], ...rotate(u*ce,v*ce,se), ...m])
        }
      }
      return points
    })
    for(let j=0; j<rows.length-1; j++) {
      const a=rows[j], b=rows[j+1]
      for(let i=0; i<a.length; i++) {
        const k=(i+1)%a.length
        triangle(a[i],a[k],b[i])
        triangle(a[k],b[k],b[i])
      }
    }
    function cap(j,sign) {
      const row=rows[j], d=sections[j][2]
      const p=rotate(0,0,d)
      const normal=rotate(0,0,sign)
      const center=[x+p[0],y+p[1],z+p[2],...normal,...sections[j][5]]
      const end=i=>[...row[i].slice(0,3),...normal,...row[i].slice(6)]
      for(let i=0; i<row.length; i++) triangle(center, end(i), end((i+1)%row.length))
    }
    cap(0,-1)
    cap(rows.length-1,1)
  }

  function box(x,y,z,w,h,d,r,b,m,options) {
    const steps = [[w-2*b,h-2*b,0,Math.max(0,r-b),-90,m],
      [w,h,b,r,0,m],[w,h,d-b,r,0,m]]
    if(b>0) steps.push([w-.586*b,h-.586*b,d-.293*b,Math.max(0,r-.293*b),45,m],
      [w-2*b,h-2*b,d,Math.max(0,r-b),90,m])
    shell(x,y,z,steps,options)
  }
  function disk(x,y,z,r,d,b,m,options) {
    box(x,y,z,2*r,2*r,d,r,b,m,options)
  }

  // Folded cabinet and side covers
  shell(0,0,0,[
    [1.92,1.92,-1.35,.22,-90,edge],
    [1.982,1.982,-1.337,.251,-42,white],
    [2,2,-1.31,.26,0,white],
    [2,2,1.087,.26,0,white],
    [1.995,1.995,1.102,.258,26,white],
    [1.969,1.969,1.112,.245,90,edge]
  ],{n:14})
  for(const side of [-1,1]) {
    const o = {side,n:4}
    box(side*.996,0,-.096,2.291,1.35,.007,.04,.002,edge,o)
    box(side*1.002,0,-.096,2.28,1.338,.009,.034,.004,white,o)
    box(side*1.011,0,-.096,2.14,1.155,.001,.033,0,inset,o)
    box(side*1.012,0,-.096,2.134,1.15,.001,.031,0,shade(white,.985),o)
    for(const z of [-1.18,-.10,.985]) for(const y of [-.625,.625]) {
      disk(side*1.011,y,z,.021,.007,.003,steel,o)
      disk(side*1.018,y,z,.015,.004,.002,edge,o)
      box(side*1.022,y,z,.019,.004,.001,.001,0,dark,{...o,roll:30})
    }
    for (const z of [-1.126,1.107]) {
      box(side*.816,-.984,z-.115,.175,.121,.23,.027,.012,edge)
      box(side*.816,-1.035,z-.111,.162,.032,.22,.014,.007,dark)
    }
  }

  // Front reveal, softly recessed panel and raised rim
  box(0,0,1.103,1.989,1.989,.057,.255,.009,dark)
  shell(0,0,0,[
    [1.976,1.976,1.137,.25,-80,edge],
    [1.996,1.996,1.148,.26,-12,white],
    [2,2,1.25,.26,0,white],
    [1.993,1.993,1.284,.257,19,white],
    [1.971,1.971,1.305,.246,53,white],
    [1.935,1.935,1.315,.228,85,white],
    [1.898,1.898,1.315,.209,90,white],
    [1.852,1.852,1.306,.196,113,white],
    [1.788,1.724,1.277,.175,119,inset],
    [1.755,1.684,1.273,.16,95,inset],
    [1.729,1.658,1.273,.15,90,inset]
  ],{n:12})
  for(const y of [-.573,.573]) {
    box(-.987,y,1.183,.118,.041,.017,.006,.003,dark,{side:-1,n:3})
    box(-.997,y,1.172,.081,.037,.013,.006,.003,steel,{side:-1,n:3})
  }

  // Front console, LCD and tactile keys. No logos, text or readouts.
  shell(0,.038,0,[
    [1.697,.647,1.271,.149,90,shade(inset,.93)],
    [1.655,.612,1.293,.13,47,white],
    [1.618,.58,1.326,.116,42,white],
    [1.585,.552,1.333,.101,83,white],
    [1.555,.523,1.333,.096,94,edge]
  ])
  box(0,.038,1.33,1.558,.533,.009,.104,.003,dark)
  box(0,.038,1.338,1.54,.515,.008,.095,.003,steel)
  box(0,.038,1.345,1.506,.482,.004,.084,.001,shade(steel,1.075))
  box(-.08,.137,1.349,.383,.115,.006,.008,.002,ink)
  box(-.08,.137,1.355,.368,.104,.001,.005,0,[.160,.365,.713,.12])
  for(let i=0;i<5;i++) box(-.08,.10+i*.018,1.356,.355,.003,.001,0,0,[.19,.399,.755,.05],{n:1})
  box(-.513,-.064,1.349,.16,.063,.012,.031,.005,edge)
  box(-.513,-.064,1.361,.102,.025,.001,.012,0,ink)
  for(let i=0;i<4;i++){
    const x=-.274+i*.126, y=-.027
    const bar=(dx,dy,w,roll)=>box(x+dx,y+dy,1.349,w,.014,.003,.004,.001,ink,{roll,n:2})
    if(i===0) {bar(-.01,-.004,.026,-45);bar(.008,.002,.044,49)}
    else if(i===3) {bar(0,0,.048,45);bar(0,0,.048,-45)}
    else {bar(-.01,0,.035,i===1?43:-43);bar(.01,0,.035,i===1?-43:43)}
  }
  const k = .51
  disk(k,.036,1.349,.221,.003,.001,shade(steel,.78),{n:14})
  disk(k,.036,1.352,.207,.015,.006,dark,{n:14})
  disk(k,.036,1.36,.202,.082,.019,white,{n:16})
  disk(k,.036,1.441,.182,.005,.002,inset,{n:16})
  box(k,.036,1.44,.398,.121,.095,.057,.023,white,{roll:-36})

  // The last two triangles are the studio floor.
  const floor=(x,z)=>[x,-1.052,z,0,1,0,0,0,0,-1]
  triangle(floor(-4,-4),floor(4,-4),floor(-4,4))
  triangle(floor(4,-4),floor(4,4),floor(-4,4))
  return new Float32Array(vertices)
}

const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
attribute vec4 finish;
uniform vec4 spin;
uniform vec4 frame;
varying mediump vec3 space;
varying mediump vec3 local;
varying mediump vec3 norm;
varying mediump vec4 coat;
vec3 turn(vec3 p) {
  vec2 q = vec2(p.x*spin.x + p.z*spin.y, p.z*spin.x - p.x*spin.y);
  return vec3(q.x, p.y*spin.z - q.y*spin.w, q.y*spin.z + p.y*spin.w);
}
void main(){
  local = position;
  space = turn(position);
  norm = turn(normal);
  coat = finish;
  float w = 1.0-space.z/8.4;
  gl_Position = vec4(space.xy*frame.xy+w*frame.zw, -space.z/8.0, w);
}`
const fragmentSource = `
precision mediump float;
varying mediump vec3 space;
varying mediump vec3 local;
varying mediump vec3 norm;
varying mediump vec4 coat;
float rounded(vec2 p, vec2 size, float r){
  vec2 q = abs(p)-size+vec2(r);
  return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-r;
}
float soft(float x, float r){return exp(-x*x/(r*r));}
void main() {
  if (coat.a < 0.0) {
    float d = rounded(local.xz - vec2(.018,0.),vec2(.99,1.28),.15);
    float a = .155*soft(max(d,0.),.27) + .137*soft(max(d+.05,0.),.085);
    float f = length(abs(local.xz)-vec2(.816,1.10));
    a += .29*soft(f,.135);
    gl_FragColor=vec4(vec3(.13,.15,.20)*a,a);
    return;
  }
  vec3 N=normalize(norm);
  vec3 V=normalize(vec3(0.,0.,8.4)-space);
  vec3 R=reflect(-V,N);
  vec3 key=normalize(vec3(.56,.78,.57));
  vec3 fill=normalize(vec3(-.88,.36,.19));
  float diff= .796 + .20*dot(key,N) + .065*dot(fill,N) - .004*N.y + .032*space.y;
  float front = smoothstep(.65,.90,abs(N.z));
  float rim=pow(1.-clamp(dot(V,N),0.,1.),3.);
  float boxes=.30*soft(R.y-.70,.19)+.29*soft(R.x+.83,.1)+.14*soft(R.x-.59,.17);
  boxes+=.13*soft(R.y+.63,.09);
  float sheen=pow(max(0.,dot(R,key)),16.)*.57 + pow(max(0.,dot(R,fill)),24.)*.42;
  if (local.z > 1.269 && local.z < 1.35) {
    float lip = rounded(local.xy,vec2(.877,.841),.155);
    float panel = rounded(local.xy-vec2(.0,.038),vec2(.836,.309),.13);
    float dial = length(local.xy - vec2(.496,.018))-.203;
    diff -= .056*soft(lip,.092)+.09*soft(panel,.039);
    diff -= .23*soft(max(.0,dial),.043)*smoothstep(1.335,1.348,local.z);
  }
  if (local.z>1.44 && local.z<1.449) {
    vec2 uv=local.xy-vec2(.50,.025);
    vec2 q=vec2(.809*uv.x-.588*uv.y,.588*uv.x+.809*uv.y);
    diff -= .235*soft(max(.0,rounded(q,vec2(.194,.057),.05)),.047);
  }
  vec3 rgb=coat.rgb*diff;
  rgb+=vec3(.98,.995,1.)*coat.a*(.7*boxes+sheen+rim*.43);
  rgb+=front*max(0.,space.y)*.031;
  gl_FragColor=vec4(rgb,1.);
}`

// Fit by projecting both ends of the case at each yaw. No clipping when
// rotating a portrait canvas or when controls resize after the fonts load.
function project(deg, width, height) {
  const yaw=deg*RAD, tilt=(2.2+8.5*Math.sin(deg*RAD*2))*RAD
  const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(tilt),v=Math.sin(tilt)
  let l=Infinity, b=Infinity, r=-Infinity, t=-Infinity
  for(const x of [-1,1]) for(const y of [-1.06,1]) for(const z of [-1.35,1.33]) {
    const h=z*c-x*s
    const p=1-(h*u+y*v)/8.4
    const a=(x*c+z*s)/p, d=(y*u-h*v)/p
    l=Math.min(l,a);r=Math.max(r,a)
    b=Math.min(b,d);t=Math.max(t,d)
  }
  const scale=Math.min(width*.89/(r-l),height*.831/(t-b))
  return {
    spin:[c,s,u,v],
    frame:[2*scale/width,2*scale/height,-(l+r)*scale/width,-(b+t)*scale/height]
  }
}

function renderer(canvas) {
  const gl = canvas.getContext('webgl',{alpha:true, antialias:true, depth:true, premultipliedAlpha:true})
  if (!gl) throw new Error('WebGL indisponível')
  const program=gl.createProgram(), buffer=gl.createBuffer()
  function destroy(){
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
    if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  try {
    for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
      const shader=gl.createShader(type)
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error('WebGL não pôde preparar a cena')
    gl.useProgram(program)
    const data=geometry()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    for(const [name,n,offset] of [['position',3,0],['normal',3,12],['finish',4,24]]) {
      const i=gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,offset)
    }
    const spin=gl.getUniformLocation(program,'spin')
    const frame=gl.getUniformLocation(program,'frame')
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0,0,0,0)
    const count=data.length/10
    const draw=angle=>{
      const w=canvas.width,h=canvas.height
      const p=project(angle,w,h)
      gl.viewport(0,0,w,h)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform4fv(spin,p.spin)
      gl.uniform4fv(frame,p.frame)
      gl.drawArrays(gl.TRIANGLES,0,count)
    }
    return {draw,destroy}
  } catch(error) {
    destroy()
    throw error
  }
}

// The same surfaces, lighting and camera rendered ahead of time for devices
// without WebGL. Fetch the first view on demand, then progressively fill
// the range, giving priority to the two presets and nearby orientations.
async function sequence(canvas, refresh) {
  const ctx=canvas.getContext('2d')
  if (!ctx) throw new Error('Visualização indisponível')
  const frames=new Map()
  const pending=new Set()
  const degrees=index=>index===10?FIRST:3*index
  let closed=false, last=-1, size='', seek=FIRST
  function load(index) {
    return new Promise((resolve,reject)=>{
      const image=new Image()
      pending.add(image)
      image.decoding='async'
      image.onload=()=>{
        pending.delete(image)
        if(!closed) frames.set(index,image)
        resolve()
      }
      image.onerror=()=>{
        pending.delete(image)
        reject(new Error('Falha ao carregar a vista da autoclave'))
      }
      image.src='/model/angles/'+index+'.webp'
    })
  }
  await load(10)
  const presets=[0,30,5,20,15,25]
  const remaining=Array.from({length:31},(_,i)=>i).filter(i=>i!==10 && !presets.includes(i))
  async function preload(){
    while(!closed && (presets.length || remaining.length)) {
      const distance=i=>Math.abs(degrees(i)-seek)
      const i=presets.shift() ?? remaining.sort((a,b)=>distance(a)-distance(b)).shift()
      try {
        await load(i)
        if(!closed && (last<0 || distance(i)<distance(last))) refresh()
      } catch { /* Keep the closest available view. */ }
    }
  }
  for(let i=0;i<3;i++) preload()
  function draw(angle) {
    seek=angle
    let index=10
    for(const i of frames.keys()){
      if(Math.abs(degrees(i)-angle)<Math.abs(degrees(index)-angle)) index=i
    }
    const width=canvas.width, height=canvas.height
    const nextSize=width+'x'+height
    if(index===last && size===nextSize) return
    last=index
    size=nextSize
    const image=frames.get(index)
    const w=image.naturalWidth,h=image.naturalHeight
    const view=degrees(index)
    // Preserve the live scene's framing, including during a resize.
    const scale=project(view,width,height).frame[0]*width/(project(view,w,h).frame[0]*w)
    ctx.fillStyle='#f5f5f5'
    ctx.fillRect(0,0,width,height)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,(width-w*scale)/2,(height-h*scale)/2,w*scale,h*scale)
  }
  function destroy(){
    closed=true
    for(const image of pending) {
      image.removeAttribute('src')
    }
    pending.clear()
    frames.clear()
  }
  return {draw,destroy}
}

const layout = `
<style>
:host {
  display:block;
  width:100%;
  height:100%;
  min-height:0;
  font:600 12px/1.3 Manrope,Arial,sans-serif;
  color:#1a1c1e;
  background:#f4f4f5;
  user-select:none;
  -webkit-user-select:none;
  container-type:inline-size;
}
*,*::before,*::after { box-sizing:border-box }
.view {
  height:100%;
  display:grid;
  grid-template-rows:minmax(0,1fr) auto auto;
  justify-items:center;
  gap:10px;
  padding-bottom:16px;
}
canvas {
  display:block;
  width:100%;
  height:100%;
  min-width:0;
  min-height:0;
  outline-offset:-4px;
  cursor:grab;
  touch-action:pinch-zoom pan-y;
}
canvas:active {cursor:grabbing}
.hint {display:flex; gap:7px; align-items:center; color:#51565c;}
nav {
  display:flex;
  max-width:calc(100% - 16px);
  padding:4px;
  border:1px solid #dddfe2;
  border-radius:40px;
  background:white;
  box-shadow:0 2px 6px rgba(26,28,30,.035);
}
button {
  appearance:none;
  cursor:pointer;
  font:inherit;
  font-weight:750;
  font-size:13px;
  color:#3f4347;
  background:white;
  border:none;
  padding:0 16px;
  min-height:40px;
  border-radius:30px;
  transition:background .16s,color .16s;
}
button:hover { background:#eeeff1 }
button[aria-pressed=true] { background:#e0141b; color:#fff }
button[aria-pressed=true]:hover { background:#c40e15 }
button:focus-visible,canvas:focus-visible { outline:2px solid #a5090c }
button:focus-visible { outline-offset:2px }
@container(max-width:370px) {
  .view { gap:7px; padding-bottom:10px }
  button { font-size:12px; padding:0 11px }
}
@container(max-width:272px) {
  button { font-size:11px; padding:0 6px }
}
@media(prefers-reduced-motion: reduce) {button {transition:none}}
</style>
<div class="view">
  <canvas tabindex="0" role="slider" aria-label="Girar ilustração da autoclave" aria-describedby="hint"
    aria-valuemin="0" aria-valuemax="90" aria-valuenow="31"></canvas>
  <div class="hint" id="hint">
    <svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7.5 12C3.9 11.5 1 10 1 8c0-2.1 4-4 9-4s9 1.9 9 4c0 1.7-2.6 3.2-6.2 3.9M5.2 9.4 8 12l-3 2"/>
    </svg>
    Arraste para girar
  </div>
  <nav aria-label="Ângulo de visualização">
    <button type="button" data-angle="0">Frente</button>
    <button type="button" data-angle="31">Perspectiva</button>
    <button type="button" data-angle="90">Lateral</button>
  </nav>
</div>`

/** Mount into an empty, sized container. Returns a synchronous disposer. */
export async function mount(element) {
  const host=document.createElement('div')
  const tree=host.attachShadow({mode:'open'})
  tree.innerHTML=layout
  let canvas=tree.querySelector('canvas')
  const buttons=Array.from(tree.querySelectorAll('button'))
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  const listeners=new AbortController()
  const opts={signal:listeners.signal}
  let graphics, observer, disposed=false
  let angle=FIRST, target=FIRST, drag=null, raf=0
  let from=FIRST, started=0, moving=false

  function dispose(){
    if(disposed) return
    disposed=true
    cancelAnimationFrame(raf)
    listeners.abort()
    observer?.disconnect()
    host.remove()
    graphics?.destroy()
    graphics=null
  }
  function paint(){
    raf=0
    if(disposed) return
    if(moving) {
      const t=clamp((performance.now()-started)/490,0,1)
      angle=from+(target-from)*(1-Math.pow(1-t,3))
      if(t>=1 || motion.matches) {angle=target; moving=false}
    }
    graphics.draw(angle)
    const value=Math.round(angle)
    canvas.setAttribute('aria-valuenow',String(value))
    canvas.setAttribute('aria-valuetext',value===0?'Frente':value===90?'Lateral':value+' graus')
    for(const button of buttons) {
      button.setAttribute('aria-pressed',String(Number(button.dataset.angle)===Math.round(target)))
    }
    if(moving) queue()
  }
  function queue(){
    if(!raf && !disposed) raf=requestAnimationFrame(paint)
  }
  function resize(){
    if(disposed) return
    const w=canvas.clientWidth, h=canvas.clientHeight
    if(!w || !h) return
    const scale=Math.min(2,window.devicePixelRatio || 1,1500/Math.max(w,h))
    const rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale))
    if(canvas.width===rw && canvas.height===rh) return
    canvas.width=rw
    canvas.height=rh
    queue()
  }
  function rotate(next,animate){
    target=clamp(next,0,90)
    from=angle
    started=performance.now()
    moving=animate && !motion.matches && Math.abs(angle-target)>.5
    if(!moving) angle=target
    queue()
  }
  try {
    try {
      graphics=renderer(canvas)
    } catch {
      // A canvas which already acquired a WebGL context cannot switch to 2D.
      const replacement=canvas.cloneNode(false)
      canvas.replaceWith(replacement)
      canvas=replacement
      graphics=await sequence(canvas,queue)
    }
    element.appendChild(host)
    canvas.addEventListener('webglcontextlost',()=>{
      dispose()
      element.dispatchEvent(new CustomEvent('modelerror',{bubbles:true}))
    },opts)
    for(const button of buttons) {
      button.addEventListener('click',()=>rotate(Number(button.dataset.angle),true),opts)
    }
    canvas.addEventListener('keydown',event=>{
      const step=event.shiftKey?15:5
      const actions={ArrowRight:target+step,ArrowLeft:target-step,ArrowUp:target+step,
        ArrowDown:target-step,Home:0,End:90,PageUp:target+15,PageDown:target-15}
      if(!Object.hasOwn(actions,event.key)) return
      event.preventDefault()
      rotate(actions[event.key],false)
    },opts)
    canvas.addEventListener('pointerdown',event=>{
      if(!event.isPrimary || event.button!==0) return
      canvas.setPointerCapture(event.pointerId)
      moving=false
      drag={x:event.clientX,id:event.pointerId,start:angle}
    },opts)
    canvas.addEventListener('pointermove',event=>{
      if(!drag || event.pointerId!==drag.id) return
      const delta=(event.clientX-drag.x)*145/Math.max(1,canvas.clientWidth)
      rotate(drag.start+delta,false)
    },opts)
    const stop=event=>{if(drag?.id===event.pointerId) drag=null}
    for(const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type,stop,opts)
    observer=new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    cancelAnimationFrame(raf)
    paint()
    return dispose
  } catch(error) {
    dispose()
    throw error
  }
}
