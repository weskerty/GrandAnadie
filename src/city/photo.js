'use strict'
// In-game still camera and local picture collection.
;(()=>{
function photoLens(T,renderer,cam,depth){
  // Run on the resolved game frame. No extra target, AA resolve, shader
  // or texture lookup on the main play path, even after closing the camera.
  let frame=null,bw=0,bh=0
  const zero=new T.Vector2(),pixel=new Uint8Array(4)
  const read=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false})
  const uniforms={src:{value:null},dep:{value:depth},pick:{value:new T.Vector2(-1,-1)},pixel:{value:new T.Vector2()},
    nf:{value:new T.Vector2()},ev:{value:0},blur:{value:0},focus:{value:10},look:{value:0},vignette:{value:0}}
  const scene=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const film=new T.ShaderMaterial({
    name:'Photo · focus and exposure',toneMapped:false,depthWrite:false,depthTest:false,uniforms,
    defines:{...(depth&&{LENS_DEPTH:1}),...(renderer.capabilities.logarithmicDepthBuffer&&{FILM_LOG:1})},
    vertexShader:`varying vec2 uvf;
      void main(){uvf=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 uvf;
      uniform sampler2D src,dep;
      uniform vec2 pick,pixel,nf;
      uniform float ev,blur,focus,look,vignette;
      float metres(vec2 q){
        #ifdef LENS_DEPTH
          float d=texture2D(dep,q).r;
          #ifdef FILM_LOG
           return exp2(d*log2(1.+nf.y))-1.;
          #else
           return RZ_D(d,nf.x,nf.y);
          #endif
        #else
          return 10.;
        #endif
      }
      float circle(float z){
        return blur*clamp((z-focus)/max(z,.18),-1.,1.);
      }
      // A disk in display pixels, in approximately linear light. Reject
      // nearer sharp surfaces when gathering the far background. Taper
      // out-of-focus edges rather than cutting into the focal plane.
      vec3 disk(vec2 st){
        vec3 c=texture2D(src,st).rgb;
        c*=c;
        #ifdef LENS_DEPTH
        float z=metres(st);
        float coc=circle(z);
        float size=abs(coc);
        if(size>.47){
          float w=1.;
          vec3 sum=c;
          vec2 v=vec2(.9963,.086);
          for(int i=0;i<32;i++){
            v=mat2(-.737369,.675490,-.675490,-.737369)*v;
            float r=sqrt((float(i)+.5)/32.);
            vec2 q=clamp(st+v*size*pixel*r,pixel,vec2(1.)-pixel);
            float depth=metres(q);
            float radius=circle(depth);
            float gate=coc<0.?1.:smoothstep(.08,.74,abs(radius)/size);
            gate*=1.-step(0.,coc)*step(radius,0.);
            vec3 s=texture2D(src,q).rgb;
            float gain=1.+.54*smoothstep(.64,.986,max(max(s.r,s.g),s.b));
            sum+=s*s*gate*gain;w+=gate*gain;
          }
          c=mix(c,sum/w,smoothstep(.47,1.67,size));
        }
        #endif
        return c;
      }
      void main(){
        if(pick.x>=0.){
          float z=clamp(log2(1.+metres(pick))/log2(1.+nf.y),0.,1.);
          float bits=floor(z*65535.+.5);
          gl_FragColor=vec4(floor(bits/256.),mod(bits,256.),0.,255.)/255.;
          return;
        }
        vec3 c=disk(uvf);
        float energy=exp2(ev);
        if(ev>0.)c=c*energy/(1.+(energy-1.)*c);
        else c*=energy;
        float y=dot(c,vec3(.231,.691,.078));
        if(look>2.5){
          float grey=dot(c,vec3(.346,.57,.084));
          c=vec3(smoothstep(.012,1.04,pow(grey,.815)));
        }else if(look>1.5){
          c=mix(vec3(y),c,.827);
          c=mix(c*vec3(.73,.94,1.078)+vec3(.005,.013,.018),c*vec3(1.08,1.004,.971),smoothstep(.024,.6,y));
        }else if(look>.5){
          vec3 tones=mix(vec3(.908,.99,1.076),vec3(1.129,.998,.795),smoothstep(.013,.54,y));
          c=max(vec3(0.),(mix(vec3(y),c,1.094)-.136)*1.041+.132);
          c=mix(c*tones+vec3(.009,.005,.0031),c,smoothstep(.64,1.,y));
        }
        vec2 v=(uvf-.5)*1.41421356;
        c*=1.-vignette*smoothstep(.057,1.022,dot(v,v));
        // The framebuffer is already display encoded.
        gl_FragColor=vec4(sqrt(max(c,vec3(0.))),1.);
      }`
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),film)
  quad.frustumCulled=false;scene.add(quad)
  function size(){
    const {width:w,height:h}=renderer.domElement
    if(bw===w&&bh===h)return
    bw=w;bh=h
    frame?.dispose()
    frame=new T.FramebufferTexture(w,h)
    frame.magFilter=frame.minFilter=T.LinearFilter
    frame.generateMipmaps=false
    uniforms.src.value=frame;uniforms.pixel.value.set(1/w,1/h)
  }
  function draw(o,pick){
    if(!o.ev&&!o.blur&&!o.look&&!o.vignette&&!pick)return false
    size()
    const u=uniforms
    u.nf.value.set(cam.near,cam.far)
    renderer.copyFramebufferToTexture(zero,frame)
    if(depth&&pick){
      u.pick.value.set(pick.x,1-pick.y)
      renderer.setRenderTarget(read)
      try{
        renderer.render(scene,quadCam)
        renderer.readRenderTargetPixels(read,0,0,1,1,pixel)
      }finally{renderer.setRenderTarget(null);u.pick.value.set(-1,-1)}
      o.focus=T.MathUtils.clamp((1+cam.far)**((pixel[0]*256+pixel[1])/65535)-1,.18,cam.far)
    }
    u.ev.value=o.ev;u.focus.value=o.focus;u.look.value=o.look
    u.blur.value=depth?Math.min(14,o.blur*bh/870):0;u.vignette.value=o.vignette
    renderer.render(scene,quadCam)
    return true
  }
  return {draw,dispose(){frame?.dispose();frame=null;bw=bh=0;read.dispose();film.dispose();quad.geometry.dispose()}}
}
function controls(depth){
 const paths={
   lens:'M3 7h18M3 17h18M8 4v6M16 14v6',
   grid:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',
   close:'M5 5l14 14M5 19 19 5',
   peek:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
   export:'M12 3v12m-5-5 5 5 5-5M3 14v6h18v-6',
   album:'M6 5h15v14H6zM3 8v13h14M7 17l5-5 3 3 2-2 4 4M17 9h.1',
   center:'M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
   reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',arrow:'M5 12h14M13 6l6 6-6 6',
   back:'M5 12h14M11 6l-6 6 6 6',
   trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
   check:'M4 12l5 5 11-11'
 }
 const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
 const button=(iconId,id,name,title,pressed)=>`<button type="button" data-f="${id}" title="${title}" aria-label="${title}"${pressed!==undefined?' aria-pressed="'+pressed+'"':''}>${icon(iconId)}${name?`<span>${name}</span>`:''}</button>`
 const slider=(id,title,a,b,s=1)=>`<label>${title}<output for="lens-${id}"></output><input type="range" id="lens-${id}" data-tune="${id}" min="${a}" max="${b}" step="${s}"></label>`
 const pills=(field,labels)=>`<div class="ph-list">${labels.map((l,i)=>`<button type="button" data-${field}="${i}">${l}</button>`).join('')}</div>`
 const marks=['tl','tr','bl','br'].map(k=>`<i class="ph-${k}"></i>`).join('')
 return {icon,button,page:`
   <div id="ph-surface" aria-label="Drag to aim${depth?', click to focus':''}"></div>
   <div id="ph-matte"><div id="ph-grid" hidden></div>${marks}</div>
   <div id="ph-focus" hidden></div>
   <div id="ph-overlay">
     <div id="ph-place" class="ph-block">
       <span id="ph-live"></span>
       <div><b id="ph-near">Manhattan</b><span id="ph-meta"></span></div>
     </div>
     <div class="ph-block" id="ph-tools">
      ${button('album','album','City album','City album (B)',false)}
      ${button('lens','lens','Lens','Lens and colour (L)',false)}
      ${button('grid','grid','','Rule of thirds (G)',false)}
      ${button('peek','hide','','Hide controls (H)')}
      ${button('close','exit','','Resume game (Esc)')}
     </div>
     <div id="ph-lens" class="ph-block" hidden>
       <div class="ph-head"><b>Camera</b>${button('reset','reset','Reset','Reset lens and position')}</div>
       ${slider('fov','Zoom',15,115)}
       ${slider('roll','Roll',-35,35,.5)}
       ${slider('ev','Exposure',-1.5,1.5,.05)}
       ${depth?slider('blur','Defocus',0,12,.2)+`<div id="ph-focus-read">${button('center','focus','Focus centre','Focus on centre (F)')}<span></span></div>`:''}
       <small>Frame</small>${pills('aspect',['Full','3:2','Wide','1:1','4:5'])}
       <small>Colour</small>${pills('look',['Natural','Film','Cool','B&W'])}
       ${slider('vignette','Vignette',0,.75,.025)}
     </div>
     <div id="ph-instructions" class="ph-block">
       <div><kbd>WASD</kbd> Move <kbd>Q</kbd><kbd>E</kbd> Height</div>
       <div>Drag to aim${depth?' · Click to focus':''} · Scroll to zoom</div>
     </div>
     <div id="ph-bottom">
       <div id="ph-hint" class="ph-block" hidden></div>
       <div class="ph-block" id="ph-controls">
         <button id="ph-thumbnail" data-f="album" type="button" aria-label="Open city album">${icon('album')}</button>
         <button data-f="snap" id="ph-snap" type="button" title="Take photo (Space)" aria-label="Take photo (Space)"></button>
         ${button('export','save','','Save current frame as JPEG (Enter)')}
       </div>
     </div>
   </div>
   <button type="button" id="ph-return" data-f="hide" hidden>${icon('peek')} Show controls</button>
   <div id="ph-flash"></div>
   <output id="ph-toast" role="status" hidden></output>
   <section id="ph-album" class="ph-block" hidden>
     <div class="ph-head">${button('back','album','Camera','Return to camera')}<b>City album</b><span id="ph-total"></span></div>
     <div id="ph-pages"></div>
     <div id="ph-storage"></div>
   </section>`}
}
function album(k,cam,icon){
 // Location challenges are authored *camera views*. Stand off the kerb
 // at the named vantage, aim down the same sight line and choose a frame.
 // A second stamp rewards seeing the same place under different conditions.
 const list=[
   ['Downtown',['1','morning'],['mott','rain'],['washington','golden'],['bridge','blue'],['oculus','morning'],['oneworld','night']],
   ['Midtown',['flatiron','morning'],['empire','golden'],['times','night'],['central','rain'],['chrysler','blue'],['library','morning']],
   ['Up the avenue',['rockefeller','night'],['radio','blue'],['plaza','golden'],['met','fall'],['guggenheim','morning'],['vessel','night']],
   ['Central Park',['bethesda','golden'],['bow','fall'],['mall-elms','fall'],['gapstow','mist'],['reservoir','blue'],['cherry-grove','spring'],['west-cherries','spring'],['park-air','fall']],
   ['Above the city',['fly','morning'],['midtown-air','golden'],['harbor','night'],['liberty','blue']]
 ]
 const notes={
   golden:'Golden hour',rain:'Rain',night:'After dark',fall:'Fall foliage',morning:'Morning',blue:'Blue hour',mist:'Mist',spring:'Cherry blossom'
 }
 const {T}=k
 const pages=[],entries=new Map(),items=new Map(),prefix='mh.walk.photo.v1.'
 const fwd=new T.Vector3()
 let persistent=true,hint=0
 for(const [district,...rows] of list){
   const section=[]
   for(const [id,sky] of rows){
     const index=hint++
     const view=k.directory.places[id]
     if(!view)continue
     const [name,x,z,alt,yaw,pitch]=view
     const aim=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
     const entry={id,sky,name,x,z,alt,aim,index}
     section.push(entry);entries.set(id,entry)
     try{
       const raw=localStorage.getItem(prefix+id)
       if(!raw)continue
       const photo=JSON.parse(raw)
       if(typeof photo?.src==='string'&&photo.src.length<88000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(photo.src))items.set(id,photo)
     }catch{persistent=false}
   }
   if(section.length)pages.push([district,section])
 }
 function stage(sky){
   const c=k.conditions,h=c.air.hour
   if(sky==='rain')return c.air.rain>.12
   if(sky==='mist')return c.weather==='mist'
   if(sky==='night')return h<5||h>=19.8
   if(sky==='golden')return Math.abs(h-c.times.golden)<.72
   if(sky==='blue')return Math.abs(h-c.times.blue)<.47
   if(sky==='morning')return h>=5.5&&h<11
   if(sky==='fall')return c.air.autumn>.78
   if(sky==='spring')return c.air.spring>.85
   return false
 }
 let current=null,matched=false,special=false
 function update(){
   cam.getWorldDirection(fwd)
   let nearest=null,min=Infinity
   for(const entry of entries.values()){
     const {x,z,alt}=entry
     const y=alt||((k.height?.(x,z)||0)+1.65)
     const scale=alt?Math.max(19,alt*.36):19
     const delta=((cam.position.x-x)**2+(cam.position.z-z)**2)/(scale*scale)+((cam.position.y-y)/(alt?scale:.63*scale))**2
     if(delta<1&&delta<min){nearest=entry;min=delta}
   }
   current=nearest
   if(!current){matched=special=false;return ''}
   const angle=Math.min(.69,cam.fov*.0086)
   matched=fwd.dot(current.aim)>Math.cos(angle)
   special=matched&&stage(current.sky)
   if(!matched){
     const dir=current.aim.clone().applyQuaternion(cam.quaternion.clone().invert())
     const cue=dir.z>0?'Turn around':Math.abs(dir.y)>Math.abs(dir.x)?(dir.y>0?'Tilt up':'Tilt down'):(dir.x<0?'Pan left':'Pan right')
     return cue+'  ·  '+current.name
   }
   const prev=items.get(current.id)
   return (special?'★ ':prev?'✓ ':'')+current.name+(special?'  ·  '+notes[current.sky]:prev?.star?'  ·  Collected':'  ·  ★ '+notes[current.sky])
 }
 function take(src){
   if(!matched)return null
   const {id,name}=current
   const prev=items.get(id)
   const record={src,star:special||!!prev?.star}
   items.set(id,record)
   try{localStorage.setItem(prefix+id,JSON.stringify(record))}catch{persistent=false}
   return (special?'★ ':'')+name+'  ·  '+items.size+' / '+entries.size
 }
 function remove(id){
   items.delete(id)
   try{localStorage.removeItem(prefix+id)}catch{persistent=false}
 }
 function render(root){
   const stars=[...items.values()].filter(o=>o.star).length
   root.querySelector('#ph-total').textContent=items.size+' / '+entries.size+'   ·   '+stars+' ★'
   const pagesNode=root.querySelector('#ph-pages')
   const busy=!!k.fares?.active
   pagesNode.innerHTML=`<p>Choose a preview to visit the spot. Press <kbd>P</kbd> to frame your shot, then <kbd>Space</kbd> to collect it. Match the conditions below for a star.</p>`+
     (busy?'<p class="ph-locked">Finish your activity to travel from the album.</p>':'')+
     pages.map(([name,section])=>`<h3>${name}</h3><div class="ph-spread">`+
       section.map(({id,sky,name,index})=>{
         const shot=items.get(id)
         return `<article class="ph-card">
         <button class="ph-go" type="button" data-visit="${id}"${busy?' disabled':''}>
          <span class="ph-frame">${shot?`<img alt="" src="${shot.src}">`:`<span class="ph-sample" style="background-position:${(index%5)*25}% ${Math.floor(index/5)*20}%"></span>`}<i>${shot?icon('check'):String(index+1).padStart(2,'0')}</i></span>
          <b>${name}</b><em${shot?.star?' class="ph-star"':''}>★ ${notes[sky]}</em>
          ${!busy?icon('arrow'):''}
         </button>
          ${shot?`<button class="ph-delete" type="button" data-remove="${id}" aria-label="Remove ${name} from album" title="Remove from album">${icon('trash')}</button>`:''}
         </article>`
       }).join('')+'</div>').join('')
   root.querySelector('#ph-storage').textContent=persistent?'Only small previews are stored here. Use the download button for a full photo.':'Storage is limited. Previews may last only for this session.'
 }
 return {pages,entries,items,get current(){return current},get matched(){return matched},get special(){return special},render,take,update,remove}
}
window.CityPhoto=function CityPhoto(k,nav){
 const {T,renderer,camera:cam}=k
 const target=k.lens?.target
 const depth=target?.depthTexture
 const ui=controls(!!depth),host=document.createElement('div')
 host.id='city-photo';host.hidden=true
 host.setAttribute('aria-label','Photo mode');host.setAttribute('role','region')
 host.innerHTML=ui.page
 document.body.append(host)
 const $=s=>host.querySelector(s),each=(s,fn)=>host.querySelectorAll(s).forEach(fn)
 const shelf=album(k,cam,ui.icon),screen=$('#ph-surface'),matte=$('#ph-matte')
 const tray=$('#ph-lens'),book=$('#ph-album'),hud=$('#ph-overlay'),focus=$('#ph-focus')
 const toast=$('#ph-toast'),hint=$('#ph-hint'),meta=$('#ph-meta')
 const pin=$('#ph-place'),back=$('#ph-return'),thumb=$('#ph-thumbnail')
 const pressed=(node,x)=>node.setAttribute('aria-pressed',String(!!x))
 const point=new T.Vector3(),drift=new T.Vector3(),forward=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(0,1,0)
 const state={look:0,blur:0,ev:0,focus:12,aspect:0,roll:0,fov:65,vignette:0}
 const ratios=[0,1.5,2.39,1,.8],keys=new Set()
 const clamp=T.MathUtils.clamp,rad=Math.PI/180
 const ranges={zoom:[15,115],roll:[-35,35],ev:[-1.5,1.5],blur:[0,12],vignette:[0,.75]}
 let active=false,start,mouse=null,pick=null,glass=null,origin=null,lastHint='',hide=0,notice=0
 let pitch=0,yaw=0,initialRoll=0,free=true,output=null,serial=0,previewTimer=0
 function snapFrame(){
   const a=ratios[state.aspect]||cam.aspect
   const sx=Math.min(1,a/cam.aspect),sy=Math.min(1,cam.aspect/a)
   matte.style.width=(sx*100)+'%';matte.style.height=(sy*100)+'%'
   const {width,height}=renderer.domElement
   const w=Math.floor(width*sx),h=Math.floor(height*sy)
   return {x:Math.floor((width-w)/2),y:Math.floor((height-h)/2),w,h,sx,sy}
 }
 function show(message,lifetime=2350){
   toast.textContent=message;toast.hidden=false
   clearTimeout(notice);notice=setTimeout(()=>toast.hidden=true,lifetime)
 }
 function setFocus(){
   if(!depth)return
   const d=state.focus
   $('#ph-focus-read > span').textContent=d>=1500?'∞':(d<10?d.toFixed(1):Math.round(d))+' m'
 }
 function setup(){
   each('[data-tune]',b=>{
     const id=b.dataset.tune
     b.value=state[id]
     const val=Number(b.value)
     const desc={ev:(val>0?'+':'')+val.toFixed(2)+' EV',fov:Math.round(18/Math.tan(val*.5*rad)/cam.aspect)+' mm',roll:val+'°',blur:val?'× '+(val/3).toFixed(1):'Off',vignette:Math.round(val*100)+'%'}
     b.previousElementSibling.textContent=desc[id]
     b.setAttribute('aria-valuetext',desc[id])
     b.style.setProperty('--amount',100*(val-Number(b.min))/(Number(b.max)-Number(b.min))+'%')
   })
   for(const field of ['aspect','look'])each('[data-'+field+']',b=>pressed(b,+b.dataset[field]===state[field]))
   setFocus()
   const frame=snapFrame(),f=state.fov
   const lens=Math.round(18/Math.tan(f*.5*rad)/cam.aspect)
   meta.textContent=`${lens} mm  ·  ${frame.w} × ${frame.h}  ·  ${['Natural','Film','Cool','B&W'][state.look]}`
 }
 function zoom(value){state.fov=clamp(value,...ranges.zoom);setup()}
 function setPick(x=.5,y=.5){
   if(!depth)return
   pick={x,y}
   focus.style.left=x*100+'%';focus.style.top=y*100+'%';focus.hidden=false
   clearTimeout(hide);hide=setTimeout(()=>focus.hidden=true,750)
 }
 function reset(){
   const rot=new T.Euler().setFromQuaternion(start.rotation,'YXZ')
   pitch=rot.x;yaw=rot.y;initialRoll=rot.z
   cam.position.copy(start.position);point.copy(cam.position);drift.set(0,0,0)
   Object.assign(state,{fov:clamp(start.fov,15,115),ev:0,look:0,blur:0,focus:10,aspect:0,roll:0,vignette:0})
   keys.clear();pick=null;focus.hidden=true
   update(0);setup()
 }
 function tune(on=tray.hidden){
   tray.hidden=!on
   pressed($('[data-f="lens"]'),on)
   host.classList.toggle('ph-tuning',on)
 }
 function clean(visible=hud.hidden){
   hud.hidden=!visible
   back.hidden=visible
   host.classList.toggle('ph-clean',!visible)
   if(!visible)toast.hidden=focus.hidden=true
 }
 function collection(on=book.hidden){
   book.hidden=!on;mouse=null;keys.clear();drift.set(0,0,0)
   if(on){clearTimeout(notice);toast.hidden=focus.hidden=true;shelf.render(host);$('#ph-pages').scrollTop=0}
   host.classList.toggle('ph-reading',on)
   pressed($('[data-f="album"]'),on)
   if(on)$('#ph-album [data-f=album]').focus({preventScroll:true})
 }
 function open(inAlbum=false){
   if(active||k.directory?.open||k.driveHelp?.open||k.playerCar?.boarding)return false
   if(!k.world||!cam)return false
   nav.releaseCursor()
   active=true;serial++;mouse=null;output=null;pick=null;free=!k.playerCar?.cockpit&&!k.cabView?.inside&&!k.scope
   origin=nav.address?.()||['Manhattan']
   start={position:cam.position.clone(),rotation:cam.quaternion.clone(),fov:cam.fov}
   $('#ph-near').textContent=origin[0]||'Manhattan'
   host.hidden=false;document.body.classList.add('city-framing')
   $('#ph-instructions').classList.toggle('ph-tripod',!free)
   tune(false);collection(!!inAlbum);clean(true)
   toast.hidden=focus.hidden=true
   reset()
   if(!inAlbum)$('[data-f="snap"]').focus({preventScroll:true})
   if(k.lens?.smooth)k.lens.smooth.reset()
   return true
 }
 function close(){
   if(!active)return
   active=false;serial++
   mouse=null;keys.clear();pick=null;output=null;drift.set(0,0,0)
   nav.keys.clear();clearTimeout(notice);clearTimeout(hide)
   if(document.activeElement&&host.contains(document.activeElement))document.activeElement.blur()
   host.hidden=true;document.body.classList.remove('city-framing')
   k.bikeRide?.outside?.()
   cam.position.copy(start.position);cam.quaternion.copy(start.rotation);cam.fov=start.fov
   cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
   k.lens?.smooth?.reset()
   glass?.dispose();glass=null;start=null
 }
 function update(dt){
   if(!active)return
   const held=(a,b)=>Number(keys.has('Key'+a))-Number(keys.has('Key'+b))
   const aim=(a,b)=>Number(keys.has('Arrow'+a))-Number(keys.has('Arrow'+b))
   const pad=window.CityPad
   const editing=pad?.motion&&pad.context==='photo'
   // Capture waits for three resolved frames. A held stick or a residual
   // dolly must not reframe a shot while it settles or a panel has focus.
   const framing=editing&&!output&&book.hidden&&(tray.hidden||hud.hidden)
   if(editing&&!framing)drift.set(0,0,0)
   const sensitivity=framing?(pad.sensitivity??1):0
   if(framing&&pad.lt!==pad.rt){
     const prior=state.fov
     state.fov=clamp(prior*Math.exp((pad.lt-pad.rt)*dt*1.22),...ranges.zoom)
     if(Math.round(prior)!==Math.round(state.fov))setup()
   }
   yaw-=(aim('Right','Left')+(framing?pad.rx*sensitivity:0))*dt*state.fov*.017
   const tilt=framing?pad.ry*sensitivity*(pad.invertY?1:-1):0
   pitch=clamp(pitch+(aim('Up','Down')+tilt)*dt*state.fov*.016,-1.566,1.566)
   cam.rotation.set(pitch,yaw,initialRoll+state.roll*rad,'YXZ')
   if(free&&book.hidden&&(!editing||framing)){
     cam.getWorldDirection(forward)
     side.crossVectors(forward,up).normalize()
     const along=held('W','S')-(framing?pad.ly:0),across=held('D','A')+(framing?pad.lx:0)
     point.set(0,0,0).addScaledVector(forward,along).addScaledVector(side,across).addScaledVector(up,held('E','Q'))
     const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight'))?14:keys.has('AltLeft')?1:4.65
     point.clampLength(0,1).multiplyScalar(speed)
     drift.lerp(point,1-Math.exp(-dt*17))
     if(drift.lengthSq()<1e-6)drift.set(0,0,0)
     cam.position.addScaledVector(drift,dt)
     point.copy(cam.position).sub(start.position)
     if(point.lengthSq()>30*30)cam.position.copy(start.position).add(point.setLength(30))
     const ground=k.height?.(cam.position.x,cam.position.z)
     if(Number.isFinite(ground)&&start.position.y>ground-.6)cam.position.y=Math.max(cam.position.y,Math.min(start.position.y,ground+.124))
   }
   if(cam.fov!==state.fov){cam.fov=state.fov;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld(true)
   if(k.bikeRide?.riding){
     const r=k.bikeRide.bike
     const x=r.x-.248*Math.sin(r.yaw),z=r.z+.248*Math.cos(r.yaw)
     k.bikeRide.outside?.((cam.position.x-x)**2+(cam.position.z-z)**2+(cam.position.y-r.ground-1.534)**2>.19)
   }
   const msg=shelf.update()
   if(msg!==lastHint){hint.hidden=!msg;hint.textContent=lastHint=msg}
 }

 function request(save=false){
   if(output||!book.hidden)return
   output={save,age:0}
   drift.set(0,0,0);keys.clear()
 }
 function renderImage(){
   const {x,y,w,h}=snapFrame(),cache=document.createElement('canvas')
   const ctx=cache.getContext('2d',{alpha:false})
   const resize=limit=>{
     const scale=Math.min(1,limit/Math.max(w,h))
     cache.width=Math.max(1,Math.round(w*scale))
     cache.height=Math.max(1,Math.round(h*scale))
     ctx.imageSmoothingQuality='high';ctx.drawImage(renderer.domElement,x,y,w,h,0,0,cache.width,cache.height)
   }
   // Keep only a single small preview per place. Full files only exist
   // when the player explicitly clicks the download control.
   const save=output.save
   output=null
   resize(344)
   const preview=cache.toDataURL('image/jpeg',.79),msg=shelf.take(preview)
   thumb.style.backgroundImage='url("'+preview+'")'
   thumb.classList.add('ph-filled')
   const flash=$('#ph-flash')
   flash.animate?.([{opacity:.45},{opacity:0}],{duration:245,easing:'ease-out'})
   if(save){
     resize(1920)
     const name=(shelf.current?.name||origin[0]||'Manhattan').replace(/[^\w-]+/g,'-').slice(0,54)
     const stamp=new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')
     cache.toBlob(blob=>{
       if(!blob){show('Unable to save this photo');return}
       const href=URL.createObjectURL(blob),a=document.createElement('a')
       a.href=href;a.download=`Manhattan-${name}-${stamp}.jpg`;a.click()
       setTimeout(()=>URL.revokeObjectURL(href),8000)
     },'image/jpeg',.946)
   }
   show(save?'Saving JPEG'+(msg?'  ·  '+msg:''):(msg||'Preview taken  ·  Enter saves the full frame'))
 }
 function afterDraw(){
   if(!active)return
   if(pick||state.look||state.ev||state.blur||state.vignette){
     glass??=photoLens(T,renderer,cam,depth)
     glass.draw(state,pick)
     if(pick){
       if(!state.blur)state.blur=3.2
       pick=null;setup()
     }
   }
   if(output&&++output.age>=3)renderImage()
 }
 function grid(){
   const n=$('#ph-grid')
   n.hidden=!n.hidden
   pressed($('[data-f="grid"]'),!n.hidden)
 }
 function key(e){
   if(!active||e.metaKey||e.ctrlKey)return false
   const code=e.code
   if(code==='Tab')return true
   if(e.target?.tagName==='INPUT'&&/^Arrow/.test(code))return true
   if(code==='Enter'&&e.target?.tagName==='BUTTON'&&e.target.dataset.f!=='snap')return true
   if(code==='Escape'){
     if(!book.hidden)collection(false)
     else close()
   }else if(code==='KeyP')close()
   else if(code==='KeyB'){if(!e.repeat){clean(true);collection()}}
   else if(!book.hidden)return true
   else if(/^(Key[WASDEQ]|Shift(Left|Right)|AltLeft|Arrow(Up|Down|Left|Right))$/.test(code))keys.add(code)
   else if(!e.repeat){
     if(code==='Space')request()
     if(code==='Enter')request(true)
     if(code==='KeyF')setPick()
     if(code==='KeyR')reset()
     if(code==='KeyH')clean()
     if(code==='KeyL'){clean(true);tune()}
     if(code==='KeyG')grid()
     if(code==='Equal'||code==='NumpadAdd')zoom(state.fov*.91)
     if(code==='Minus'||code==='NumpadSubtract')zoom(state.fov/.91)
   }
   e.preventDefault()
   return true
 }
 addEventListener('blur',()=>{mouse=null;keys.clear();drift.set(0,0,0)})
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('resize',()=>{if(active)setup()})
 each('[data-tune]',b=>b.oninput=()=>{state[b.dataset.tune]=Number(b.value);setup()})
 const actions={
   album:()=>collection(),grid,focus:()=>setPick(),snap:()=>request(),save:()=>request(true),exit:close,
   reset,lens:()=>tune(),hide:()=>clean()
 }
 let remove=null,priorDelete=null
 host.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||!active)return
   b.blur()
   if(b.dataset.f){actions[b.dataset.f]?.();return}
   if(b.dataset.visit&&shelf.entries.has(b.dataset.visit)&&!k.fares?.active){
     const id=b.dataset.visit
     close()
     k.directory.select(id)
     return
   }
   if(b.dataset.remove){
     const id=b.dataset.remove
     if(remove===id){
       remove=null;shelf.remove(id);shelf.render(host)
     }else{
       if(priorDelete)priorDelete.innerHTML=ui.icon('trash')
       remove=id;priorDelete=b;b.innerHTML=ui.icon('check')
       show('Click again to remove the preview',2200)
       clearTimeout(previewTimer)
       previewTimer=setTimeout(()=>{remove=null;b.innerHTML=ui.icon('trash')},2400)
     }
     return
   }
   for(const field of ['look','aspect'])if(b.dataset[field]!==undefined){
     state[field]=Number(b.dataset[field]);setup()
   }
 })
 screen.onwheel=e=>{
   e.preventDefault();zoom(state.fov*Math.exp(e.deltaY*(e.deltaMode? .025:.00114)))
 }
 screen.oncontextmenu=e=>e.preventDefault()
 screen.onpointerdown=e=>{
   if(mouse)return
   document.activeElement?.blur()
   mouse={id:e.pointerId,x:e.clientX,y:e.clientY,total:0,tilt:e.button===2}
   screen.setPointerCapture(e.pointerId)
 }
 screen.onpointermove=e=>{
   if(!mouse||mouse.id!==e.pointerId)return
   const dx=e.clientX-mouse.x,dy=e.clientY-mouse.y
   mouse.x=e.clientX;mouse.y=e.clientY
   mouse.total+=Math.hypot(dx,dy)
   if(mouse.total<3)return
   if(mouse.tilt){state.roll=clamp(state.roll+dx*.16,...ranges.roll);setup();return}
   const speed=rad*state.fov/innerHeight
   yaw-=dx*speed;pitch=clamp(pitch-dy*speed,-1.566,1.566)
 }
 screen.onpointerup=e=>{
   if(mouse&&mouse.id===e.pointerId&&mouse.total<4&&!mouse.tilt){
     const {sx,sy}=snapFrame()
     const x=e.clientX/innerWidth,y=e.clientY/innerHeight
     if(Math.abs(x-.5)<=sx*.5&&Math.abs(y-.5)<=sy*.5)setPick(x,y)
   }
   mouse=null
 }
 screen.onlostpointercapture=()=>{mouse=null}
 return {open,close,update,key,afterDraw,request,collection,shelf,state,get movable(){return free},get active(){return active}}
}
})()
