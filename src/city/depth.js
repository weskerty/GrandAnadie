/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
window.__RZG=''
window.CityDepth=(T,R)=>{
 const g=R.getContext(),x=g.getExtension('EXT_clip_control')
 const m=new T.Matrix4()
 T.CityDepthType=x?T.FloatType:T.UnsignedIntType
 window.__RZG=x?`
#define RZ 1
#define RZ_Z(a) (1.-(a))
#define RZ_F(a) (1.-(a))
#define RZ_D(a,n,f) ((n)*(f)/((n)+((f)-(n))*(a)))
`:`
#define RZ_Z(a) (.5*(a)+.5)
#define RZ_F(a) (a)
#define RZ_D(a,n,f) ((n)*(f)/((n)+((f)-(n))*(1.-(a))))
`
 const rs=g.renderbufferStorage.bind(g);g.renderbufferStorage=(t,i,w,h)=>rs(t,i===g.DEPTH_COMPONENT24&&w===h&&w>1024?g.DEPTH_COMPONENT16:i,w,h)
 R.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id)
 if(!x)return
 x.clipControlEXT(x.LOWER_LEFT_EXT,x.ZERO_TO_ONE_EXT)
 const f=g.depthFunc.bind(g),c=g.clearDepth.bind(g),p=g.polygonOffset.bind(g)
 const S={[g.LESS]:g.GREATER,[g.LEQUAL]:g.GEQUAL,[g.GREATER]:g.LESS,[g.GEQUAL]:g.LEQUAL}
 g.depthFunc=v=>f(S[v]??v);g.clearDepth=v=>c(1-v);g.polygonOffset=(a,b)=>p(-a,-b)
 g.depthFunc(g.LEQUAL);g.clearDepth(1)
 window.__RZ=v=>{
  const e=v.projectionMatrix.elements,o=m.elements
  for(let i=0;i<4;i++){o[i*4]=e[i*4];o[i*4+1]=e[i*4+1];o[i*4+2]=(e[i*4+3]-e[i*4+2])/2;o[i*4+3]=e[i*4+3]}
  return m
 }
}
