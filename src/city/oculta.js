/*! Ciudad Sin Ley - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
window.CityOculta=(k,R,scene,cam)=>{
 const T=k.T,g=R.getContext(),st=R.state,Q=[],esp=[],I=new WeakMap(),v0=new T.Vector3(),fin=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false}))
 const S=window.__OC={on:true,dib:0,sal:0,caj:0,ocu:0}
 fin.frustumCulled=false;fin.renderOrder=-1e6;fin.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));fin.name='Oculta';scene.add(fin)
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},pr=g.createProgram()
 g.attachShader(pr,sh(g.VERTEX_SHADER,'#version 300 es\nuniform mat4 m;uniform vec3 a,b;void main(){vec3 p=vec3(gl_VertexID&1,(gl_VertexID>>1)&1,(gl_VertexID>>2)&1);gl_Position=m*vec4(mix(a,b,p),1.);}'))
 g.attachShader(pr,sh(g.FRAGMENT_SHADER,'#version 300 es\nprecision mediump float;out vec4 c;void main(){c=vec4(1.);}'))
 g.linkProgram(pr)
 const uM=g.getUniformLocation(pr,'m'),uA=g.getUniformLocation(pr,'a'),uB=g.getUniformLocation(pr,'b'),va=g.createVertexArray(),ib=g.createBuffer()
 const v1=g.getParameter(g.VERTEX_ARRAY_BINDING)
 g.bindVertexArray(va);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint8Array([0,1,2,2,1,3,4,6,5,5,6,7,0,4,1,1,4,5,2,3,6,6,3,7,0,2,4,4,2,6,1,5,3,3,5,7]),g.STATIC_DRAW);g.bindVertexArray(v1)
 const r0=R.renderBufferDirect,d0=R.render,vp=new T.Matrix4(),bx=new T.Box3(),ex=new T.Vector3(),ant=new T.Vector3(1e9,0,0)
 let act=false,n=0,gr=new Map()
 const caja=(o,e)=>{
  const q=o.geometry;if(o.isInstancedMesh){if(!o.boundingBox){if(o.instanceMatrix.usage!==T.StaticDrawUsage)return false;o.computeBoundingBox()}bx.copy(o.boundingBox)}
  else{if(!q.boundingBox)q.computeBoundingBox();bx.copy(q.boundingBox);const s=q.boundingSphere;if(s&&s.radius>bx.getSize(v0).length()*.56){v0.setScalar(s.radius);bx.setFromCenterAndSize(s.center,v0.multiplyScalar(2))}}
  bx.applyMatrix4(o.matrixWorld);if(!(bx.min.x>-1e7&&bx.max.x<1e7))return false
  bx.expandByScalar(.6);e.a[0]=bx.min.x;e.a[1]=bx.min.y;e.a[2]=bx.min.z;e.b[0]=bx.max.x;e.b[1]=bx.max.y;e.b[2]=bx.max.z;return true
 }
 const ficha=o=>{
  let p=o;while(p.parent&&p.parent!==scene)p=p.parent
  const e={o,a:new Float32Array(3),b:new Float32Array(3),oc:false,q:false,f:0,g:p,x:o.matrixWorld.elements[12],z:o.matrixWorld.elements[14],no:!o.frustumCulled||o.isSkinnedMesh||o.isBatchedMesh||(o.isInstancedMesh&&o.instanceMatrix.usage!==T.StaticDrawUsage)}
  if(!e.no&&!caja(o,e))e.no=true
  I.set(o,e);return e
 }
 const dentro=(a,b)=>{const c=cam.matrixWorld.elements,m=1.2;return c[12]>a[0]-m&&c[12]<b[0]+m&&c[13]>a[1]-m&&c[13]<b[1]+m&&c[14]>a[2]-m&&c[14]<b[2]+m}
 const pide=(L,f)=>{const q=Q.pop()||g.createQuery();g.beginQuery(g.ANY_SAMPLES_PASSED,q);f();g.endQuery(g.ANY_SAMPLES_PASSED);for(const e of L)e.q=true;esp.push([q,L,n])}
 const lee=()=>{
  let i=0
  for(;i<esp.length;i++){
   const[q,L,f]=esp[i];if(f===n||!g.getQueryParameter(q,g.QUERY_RESULT_AVAILABLE))break
   const v=g.getQueryParameter(q,g.QUERY_RESULT);for(const e of L){e.q=false;e.oc=!v}
   Q.push(q)
  }
  esp.splice(0,i)
 }
 const cajas=()=>{
  if(!gr.size)return
  const pv=g.getParameter(g.VERTEX_ARRAY_BINDING);st.useProgram(pr);g.bindVertexArray(va);st.buffers.color.setMask(false);st.buffers.depth.setMask(false);st.buffers.depth.setTest(true);st.setCullFace(0)
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const p=window.__RZ?window.__RZ({projectionMatrix:vp}):vp;g.uniformMatrix4fv(uM,false,p.elements)
  const una=(L,a,b)=>{S.caj++;pide(L,()=>{g.uniform3fv(uA,a);g.uniform3fv(uB,b);g.drawElements(g.TRIANGLES,36,g.UNSIGNED_BYTE,0)})}
  for(const[,L]of gr){
   if(L.v||L.length<3){for(const e of L)if((e.o.id+n)%2===0||e.f<n-1)una([e],e.a,e.b);continue}
   const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const e of L)for(let i=0;i<3;i++){if(e.a[i]<a[i])a[i]=e.a[i];if(e.b[i]>b[i])b[i]=e.b[i]}
   if(dentro(a,b)){for(const e of L)una([e],e.a,e.b)}else una([...L],a,b)
  }
  st.buffers.color.setMask(true);g.bindVertexArray(pv);R.info.render.calls+=0
 }
 const grupo=e=>{let G=gr.get(e.g);if(!G){G=[];G.v=0;gr.set(e.g,G)}return G}
 window.__OCT=o=>{
  if(!act)return false
  const e=I.get(o);if(!e||e.no)return false
  const w=o.matrixWorld.elements;if(w[12]!==e.x||w[14]!==e.z){e.x=w[12];e.z=w[14];if(!caja(o,e)){e.no=true;return false}}
  if(!e.oc)return false
  if(e.f<n-30||dentro(e.a,e.b)){e.oc=false;return false}
  S.ocu++;if(!e.q)grupo(e).push(e);e.f=n;return true
 }
 R.renderBufferDirect=function(c,s,ge,m,o,p){
  if(o===fin){if(act)cajas();return}
  if(!act||c!==cam)return r0.apply(R,arguments)
  const e=I.get(o)||ficha(o)
  if(e.no){S.dib++;return r0.apply(R,arguments)}
  const G=grupo(e)
  e.f=n;G.v++;S.dib++
  if(e.q||(o.id+n)%8||p||Array.isArray(o.material))return r0.apply(R,arguments)
  const A=arguments;pide([e],()=>r0.apply(R,A))
 }
 R.render=function(s,c){
  const t=R.getRenderTarget()
  if(!S.on||s!==scene||c!==cam||!t||act)return d0.apply(R,arguments)
  act=true;n++;gr.clear();S.dib=S.caj=S.ocu=0;lee()
  const w=cam.matrixWorld.elements;ex.set(w[12],w[13],w[14]);if(ex.distanceToSquared(ant)>900)scene.traverse(o=>{const e=I.get(o);if(e)e.oc=false});ant.copy(ex)
  try{d0.apply(R,arguments)}finally{act=false}
 }
}
