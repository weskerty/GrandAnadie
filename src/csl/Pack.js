/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
const T=window.THREE;
export const NH=17,PADRE=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14,0],uK={value:0};
export function material(tx,o={}){
  const U={uX:{value:tx},uPi:{value:new T.Color(1,1,1)},uDa:{value:0},uLu:{value:0},uK},m=new T.MeshStandardMaterial({side:o.doble?T.DoubleSide:T.FrontSide,transparent:!!o.vidrio,depthWrite:!o.vidrio,roughness:1,metalness:0});m.U=U;m.name='CSL';
  m.customProgramCacheKey=()=>'csl'+(o.vidrio?1:0);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='attribute vec4 x;attribute vec3 color;varying vec4 vX;varying vec3 vC,vO;varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvX=vec4(x.xy,x.z,x.z>.5?x.w:0.);vC=color;vU=uv;vO=position;');
    s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray uX;uniform vec3 uPi;uniform float uDa,uLu,uK;varying vec4 vX;varying vec3 vC,vO;varying vec2 vU;\nfloat hz(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.72)))*43758.5);}float hn(vec3 p){vec3 i=floor(p),f=fract(p),e=vec3(1.,0.,0.);f=f*f*(3.-2.*f);return mix(mix(mix(hz(i),hz(i+e.xyy),f.x),mix(hz(i+e.yxy),hz(i+e.xxy),f.x),f.y),mix(mix(hz(i+e.yyx),hz(i+e.xyx),f.x),mix(hz(i+e.yxx),hz(i+1.),f.x),f.y),f.z);}\n'+s.fragmentShader
      .replace('#include <color_fragment>',`float l=floor(vX.x+.5),f=floor(vX.y+.5);vec4 t=vec4(1.);if(l>.5)t=texture(uX,vec3(vU,l-1.));float hj=step(16.,f);f=mod(f,16.);float br=step(8.,f);f=mod(f,8.);float vi=step(4.,f);f=mod(f,4.);float em=step(2.,f),pi=mod(f,2.);if(hj>.5&&t.a<.45)discard;
vec3 c=vC*vC*t.rgb;c=mix(c,c*uPi,pi);c=mix(c,vec3(.03,.027,.025),uDa>.01?clamp(uDa*(.25+1.3*smoothstep(.62-uDa*.45,.8,hn(vO*2.3)*.6+hn(vO*7.)*.4)),0.,.97):0.);if(vi>.5)c*=.25;diffuseColor.rgb=c;${o.vidrio?'diffuseColor.a=.62;':''}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=vX.z>.5?vX.z/255.:mix(.8,.38,br);if(pi>.5)roughnessFactor=clamp(roughnessFactor,.2,.34);if(vi>.5)roughnessFactor=.07;roughnessFactor=mix(roughnessFactor,.9,min(1.,uDa));')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vX.z>.5?vX.w/255.:0.;if(pi>.5)metalnessFactor=max(metalnessFactor,.12);if(vi>.5)metalnessFactor=0.;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=c*em*max(0.,.35+uK*1.6+uLu);');window.walk.k.night?.ground?.(s);};
  if(!o.vidrio)window.walk.k.inMotion?.(m);return m;
}
export async function PK1(url,{lado=512,ani=4,gl}={}){
  const r=await fetch(new URL(url+'.bin',import.meta.url));if(!r.ok)throw Error(url);const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o0=4+n,L=Math.min(lado,j.L),D=j.ly.length||1,px=new Uint8Array(L*L*4*D);
  const c=document.createElement('canvas');c.width=c.height=L;const x=c.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<j.ly.length;i++){const[o,l]=j.ly[i],im=await createImageBitmap(new Blob([new Uint8Array(b,o0+o,l)],{type:'image/webp'}),{resizeWidth:L,resizeHeight:L,premultiplyAlpha:'none'});x.clearRect(0,0,L,L);x.drawImage(im,0,0);im.close();px.set(x.getImageData(0,0,L,L).data,i*L*L*4);}
  const tx=new T.DataArrayTexture(px,L,L,D);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;tx.generateMipmaps=true;tx.anisotropy=ani;tx.onUpdate=()=>{tx.image.data=tx.onUpdate=null;};tx.needsUpdate=true;if(gl)gl.initTexture(tx);
  const GE=new Map(),de=(q,C,o,n)=>new C(b,o0+o,n);
  const geo=q=>{let g=GE.get(q);if(g)return g;g=new T.BufferGeometry();const p=de(q,Uint16Array,q.p,q.c*3),P=new Float32Array(q.c*3),u=q.u!=null?de(q,Uint16Array,q.u,q.c*2):new Uint16Array(q.c*2),U=new Float32Array(q.c*2);for(let i=0;i<q.c*3;i++)P[i]=q.m[i%3]+p[i]/65535*q.s[i%3];for(let i=0;i<q.c*2;i++)U[i]=q.um[i%2]+u[i]/65535*q.us[i%2];
    g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(de(q,Int8Array,q.n,q.c*3),3,true));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(de(q,Uint8Array,q.k,q.c*3),3,true));g.setAttribute('x',new T.BufferAttribute(de(q,Uint8Array,q.x,q.c*(q.xn||2)),q.xn||2));
    if(q.sk!=null){const s=new T.InterleavedBuffer(de(q,Uint8Array,q.sk,q.c*8),8);g.setAttribute('skinIndex',new T.InterleavedBufferAttribute(s,4,0,false));g.setAttribute('skinWeight',new T.InterleavedBufferAttribute(s,4,4,true));}
    g.setIndex(new T.BufferAttribute(q.w===4?de(q,Uint32Array,q.i,q.t):de(q,Uint16Array,q.i,q.t),1));g.boundingSphere=new T.Sphere(new T.Vector3(...q.m.map((v,i)=>v+q.s[i]/2)),Math.hypot(...q.s)/2);GE.set(q,g);return g;};
  return{it:j.it,tx,geo,libre(){GE.forEach(g=>g.dispose());GE.clear();tx.dispose();}};
}
