/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
window.CityDuerme=(()=>{
 let w,n=0;const P=new Map(),Z=new WeakMap(),V=new WeakMap(),S={dormidos:0,crudo:0,png:0,despiertos:0}
 const C2=[CanvasRenderingContext2D.prototype,OffscreenCanvasRenderingContext2D.prototype],G=WebGL2RenderingContext.prototype
 const cam=(o,f,q)=>{const a=o[f];o[f]=function(...x){for(let i=0;i<x.length;i++)if(x[i]&&typeof x[i]==='object'){const z=Z.get(x[i]);if(z)x[i]=z.im}return a.apply(this,x)}}
 for(const o of C2){cam(o,'drawImage');cam(o,'createPattern')}
 cam(G,'texSubImage2D');cam(G,'texImage2D');cam(G,'texSubImage3D');cam(window,'createImageBitmap')
 const png=async c=>{
  const b=await createImageBitmap(c)
  if(!w){w=new Worker(URL.createObjectURL(new Blob(['onmessage=async({data:{i,b}})=>{let r=null;try{const c=new OffscreenCanvas(b.width,b.height);c.getContext("2d").drawImage(b,0,0);b.close();r=await c.convertToBlob({type:"image/png"})}catch(e){}postMessage({i,r})}'],{type:'text/javascript'})));w.onmessage=({data:{i,r}})=>{P.get(i)?.(r);P.delete(i)}}
  return new Promise(r=>{P.set(++n,r);w.postMessage({i:n,b},[b])})
 }
 const PR=['fillStyle','strokeStyle','font','textAlign','textBaseline','direction','lineWidth','lineCap','lineJoin','miterLimit','lineDashOffset','globalAlpha','globalCompositeOperation','imageSmoothingEnabled','imageSmoothingQuality','shadowBlur','shadowColor','shadowOffsetX','shadowOffsetY','filter','letterSpacing','fontKerning']
 const lee=g=>[PR.map(p=>g[p]),g.getTransform(),g.getLineDash()],pone=(g,[a,t,l])=>{PR.forEach((p,i)=>{if(a[i]!==undefined)g[p]=a[i]});g.setTransform(t);g.setLineDash(l)}
 const PU=new Set(['constructor','measureText','getTransform','getLineDash','setLineDash','setTransform','transform','resetTransform','translate','scale','rotate','getContextAttributes','isContextLost','save','restore','createLinearGradient','createRadialGradient','createConicGradient','createPattern','createImageData']),SA=['toBlob','toDataURL','convertToBlob','transferToImageBitmap','captureStream']
 async function duerme(c){
  const v=V.get(c)||{n:0};if(v.ya||v.n>1||c.isConnected||!c.width)return
  V.set(c,v);v.ya=1
  const g=c.getContext('2d');if(!g){v.n=9;return}
  const W=c.width,H=c.height,FN=[];let sucio=false,z=null
  const abre=()=>{
   for(const f of FN)delete g[f];for(const f of SA)delete c[f];delete c.width;delete c.height;v.ya=0;v.n++;sucio=true
   if(!z)return
   Z.delete(c);S.dormidos--;S.crudo-=W*H*4/1e6;S.png-=z.blob.size/1e6;S.despiertos++
   const e=lee(g);c.width=W;c.height=H;g.drawImage(z.im,0,0);pone(g,e);z=null
  }
  const O=Object.getPrototypeOf(g);for(const f of Object.getOwnPropertyNames(O)){const d=Object.getOwnPropertyDescriptor(O,f);if(typeof d.value!=='function'||PU.has(f))continue;FN.push(f);g[f]=function(...a){abre();return O[f].apply(g,a)}}
  for(const f of SA)if(c[f])c[f]=function(...a){abre();return c[f](...a)}
  const an=v=>({configurable:true,get:()=>v[0]?W:H,set:x=>{abre();c[v[0]?'width':'height']=x}})
  Object.defineProperty(c,'width',an([1]));Object.defineProperty(c,'height',an([0]))
  try{
   const blob=await png(c);if(sucio)return
   if(!blob||blob.size>W*H*3){abre();v.n=9;return}
   const im=new Image(),u=URL.createObjectURL(blob);im.decoding='async'
   try{await new Promise((r,x)=>{im.onload=r;im.onerror=x;im.src=u})}finally{URL.revokeObjectURL(u)}
   if(sucio)return
   const e=lee(g);delete c.width;delete c.height;c.width=c.height=0;pone(g,e)
   Object.defineProperty(c,'width',an([1]));Object.defineProperty(c,'height',an([0]))
   z={im,blob};Z.set(c,z);S.dormidos++;S.crudo+=W*H*4/1e6;S.png+=blob.size/1e6
  }catch(x){if(!sucio)abre();v.n=9}
 }
 return{puede:c=>{const v=V.get(c);return !v||!v.ya&&v.n<2},duerme,blob:c=>Z.get(c)?.blob,S}
})()
window.CityMemoria=(k,R,scene,cam)=>{
 const T=k.T,pr=R.properties,F=new WeakMap(),CD=window.CityDuerme,v=new T.Vector3(),S=window.__ME={on:true,z:CD.S,full:0,baja:0,cambios:0,paso:0}
 let ya=0,pila=[],mats=new Map(),D=new Map(),fin=0,ocu=false,t0=0
 const sirve=t=>{const i=t.image;return t.isTexture&&!t.isRenderTargetTexture&&!t.isVideoTexture&&!t.isDataTexture&&!t.isDepthTexture&&t.mapping===T.UVMapping&&t.format===T.RGBAFormat&&t.type===T.UnsignedByteType&&!t.premultiplyAlpha&&!t.onUpdate&&t.version>0&&t.version<9&&i?.width*i?.height>=131072&&(i instanceof HTMLCanvasElement||i instanceof OffscreenCanvas)}
 const usa=m=>{
  let l=mats.get(m);if(l)return l
  mats.set(m,l=[]);const pon=t=>{if(t?.isTexture&&sirve(t))l.push(t)}
  for(const q in m)pon(m[q])
  const u=m.uniforms||pr.get(m).uniforms;if(u)for(const q in u){const x=u[q]?.value;Array.isArray(x)?x.forEach(pon):pon(x)}
  return l
 }
 const mira=o=>{
  if(!o.material||!o.geometry)return
  let l=[];for(const m of Array.isArray(o.material)?o.material:[o.material])l=l.concat(usa(m));if(!l.length)return
  let d=0;const b=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere
  if(b&&o.frustumCulled&&!o.isSkinnedMesh&&b.radius>=0){v.copy(b.center).applyMatrix4(o.matrixWorld);d=Math.max(0,v.distanceTo(cam.position)-b.radius*o.matrixWorld.getMaxScaleOnAxis())}
  for(const t of l){let e=D.get(t.source);if(!e)D.set(t.source,e={d,l:new Set()});e.l.add(t);if(d<e.d)e.d=d}
 }
 const cambia=async(s,e,n)=>{
  const l=[...e.l],t=l[0],f=F.get(s)||{n:1,t:0},ver=s.version,ori=t.image,W=Math.max(1,ori.width/n|0),H=Math.max(1,ori.height/n|0)
  if(l.some(a=>a.flipY!==t.flipY||pr.get(a).__version!==a.version))return
  ocu=true
  try{
   const b=await createImageBitmap(CD.blob(ori)||ori,{imageOrientation:t.flipY?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none',...(n>1?{resizeWidth:W,resizeHeight:H,resizeQuality:'high'}:{})})
   if(s.version!==ver||t.image!==ori||l.some(a=>pr.get(a).__version!==a.version)){b.close();return}
   s.data=b
   try{for(const a of l)a.dispose();for(const a of l)R.initTexture(a)}finally{s.data=ori;b.close()}
   f.n=n;f.v=ver;F.set(s,f);S.cambios++
  }catch(x){f.no=1;F.set(s,f)}finally{ocu=false}
 }
 const decide=()=>{
  const z=Math.tan(cam.fov*Math.PI/360)/.7;let mejor,val=0;S.full=S.baja=0
  for(const[s,e]of D){
   const t=[...e.l][0],f=F.get(s);let n=f&&f.v===s.version?f.n:1;const d=e.d*z,sube=[...e.l].some(a=>pr.get(a).__version!==a.version)
   if(f&&f.v!==s.version){f.n=1;f.v=s.version;f.t=performance.now()}
   if(sube){if(f)f.n=1;continue}
   if(ya<4&&CD.puede(t.image)&&performance.now()-(f?.t??(F.set(s,{n:1,v:s.version,t:performance.now()}),1e12))>4000){ya++;CD.duerme(t.image).then(()=>{ya--})}
   S[n>1?'baja':'full']+=t.image.width*t.image.height*5.33/1e6/n/n
   if(f?.no)continue
   const q=d<(n>1?210:270)?1:d<(n>4?560:700)?4:8;if(q===n)continue
   const p=q<n?1e9-d:t.image.width*t.image.height/1e3;if(p>val){val=p;mejor=[s,e,q]}
  }
  return mejor
 }
 k.memoria=()=>{
  if(!S.on||ocu)return
  if(!pila.length){
   const h=performance.now();if(fin){fin=0;const m=decide();S.paso=performance.now()-h;D=new Map();mats=new Map();if(m){t0=h;cambia(...m);return}t0=h+500}
   if(h<t0)return
   pila=[scene];fin=1
  }
  for(let i=0;i<350&&pila.length;i++){const o=pila.pop();mira(o);for(const c of o.children)pila.push(c)}
 }
}
