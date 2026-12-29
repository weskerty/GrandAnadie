// Park Avenue, Harlem viaduct. Surveyed lots are owned by harlemRiver.
// The survey coordinates are in metres, vertical datum NAVD88.
;(()=>{
'use strict'
const {sin,cos,atan2,hypot,round,floor,min,max,abs}=Math
function palette(k){
 const T=k.T
 if(k.shared.parkAvenueSkin)return k.shared.parkAvenueSkin
 const tile=k.tex(768,768,g=>{
   let seed=34903
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
   g.fillStyle='#b5ada1';g.fillRect(0,0,768,768)
   for(let i=0;i<48;i++)for(let j=-1;j<16;j++){
     const x=(j+.5*(i%2))*48,y=i*16
     const a=rnd(),b=rnd(),f=207+a*39-(b>.95?36:0)
     g.fillStyle=`rgb(${f},${f-3-b*22},${f-6-b*25})`
     const d=rnd()*.74
     g.fillRect(x+1,y+.68+d,46,14.36-d)
     g.fillStyle='rgba(255,253,219,.42)'
     g.fillRect(x+1,y+1.06+d,45,.66)
     g.fillStyle='rgba(26,25,28,.34)'
     g.fillRect(x+1,y+14.03,46,1.02)
     g.fillRect(x+46,y+1,1,14)
     for(let q=0;q<11;q++){
       g.fillStyle=rnd()<.6?'rgba(255,250,222,.19)':'rgba(59,49,44,.13)'
       g.fillRect(x+2+rnd()*38,y+1+rnd()*13,1+rnd()*6,.52+rnd()*1.53)
     }
   }
   const im=g.getImageData(0,0,768,768),b=im.data
   for(let i=0;i<b.length;i+=4){
     const t=(rnd()+rnd()-1)*27
     b[i]+=t;b[i+1]+=t;b[i+2]+=t
   }
   g.putImageData(im,0,0)
 },true)
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.anisotropy=8
 const m=new T.MeshStandardMaterial({map:tile,vertexColors:true,roughness:.874})
 m.customProgramCacheKey=()=>'Park Avenue masonry / 1'
 m.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
    float prHash(vec2 uv){
      vec3 p = fract(uv.xyx*vec3(.11369,.13787,.09987));
      p+=dot(p,p.yzx+19.19);
      return fract((p.x+p.z)*p.y);
    }
    float prNoise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(prHash(i),prHash(i+vec2(1,0)),f.x),
                 mix(prHash(i+vec2(0,1)),prHash(i+1.),f.x),f.y);
    }`).replace('#include <map_fragment>',`
    vec2 prUV=vMapUv;
    float prGlass=step(512.,prUV.x);
    float prStone=step(240.,prUV.x)*(1.-prGlass);
    float prOblique=0.;
    vec3 prLight=vec3(0.);
    vec2 prDx=dFdx(prUV),prDy=dFdy(prUV);
    if(prGlass<.5){
      vec2 q=prUV,scale=vec2(3.266,3.572);
      if(prStone<.5){
        vec3 t=textureGrad(map,q/scale,prDx/scale,prDy/scale).rgb;
        // Light grey lime joints, independent of the fired clay.
        vec2 p=q*vec2(16.,48.)/scale;
        p.x+=.5*mod(floor(p.y),2.);
        vec2 f=abs(fract(p)-.5);
        float m=1.-smoothstep(.019,.115,min((.5-f.x)*3.,.5-f.y));
        float fine=1.-smoothstep(.018,.072,max(length(prDx),length(prDy)));
        float mortar=m*fine*.79+.121*(1.-fine);
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(t.x*.958+.347,t.y*.86+.439,t.z*.79+.476),
          vec3(.313,.282,.252)*(.64+.46*t.g),mortar);
      }else if(q.x>352.){
        q.x-=384.;
        float stain=.883+.184*prNoise(q*vec2(5.2,1.48));
        diffuseColor.rgb*=stain*(1.-.052*prNoise(q*31.));
      }else{
        q.x-=256.;
        vec2 cell=q*vec2(.853,1.352);
        vec2 unit=abs(fract(cell)-.5);
        vec2 aa=abs(prDx)+abs(prDy);
        vec2 seam=smoothstep(vec2(.494)-aa*.6,vec2(.499)+aa*.22,unit);
        diffuseColor.rgb*=(.944+.111*prHash(floor(cell)))*mix(1.,.405,max(seam.x,seam.y));
      }
      float uneven=.89+.14*prNoise(q*.33)+.083*prNoise(q*vec2(6.9,.36));
      diffuseColor.rgb*=uneven;
    }else{
      // Each pane is a small perspective-correct room. The blinds and
      // interior grid move independently from the reflected street.
      vec3 N=normalize(vNormal*mat3(viewMatrix));
      vec3 V=normalize(vViewPosition*mat3(viewMatrix));
      vec2 ray=vec2(dot(V,vec3(N.z,0.,-N.x)),V.y);
      float facing=max(.079,abs(dot(V,N)));
      float style=floor((prUV.x-512.)/16.);
      vec2 cell=floor(prUV);
      vec2 st=fract(prUV);
      float id=prHash(cell),id2=prHash(cell+vec2(31,9));
      vec2 farther=st-ray/facing*vec2(1.07,.74);
      float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
      float gasket=smoothstep(.002,.025,edge);
      vec2 b=fract(farther);
      float lit=step(.84,id2);
      vec3 room=mix(vec3(.013,.019,.022),vec3(.176,.127,.072),lit);
      room*=mix(.54,1.8,step(.34,b.y)*step(.165,b.x));
      if(farther.y>1.)room*=vec3(1.51,1.62,1.59);
      float rib=step(.965,b.x)*.66+step(.963,b.y)*.38;
      room*=1.-.71*rib;
      float blind=step(1.-id*id*.829,st.y)*step(.43,id2);
      if(style>.5&&style<1.5)blind=max(blind,1.-step(.588,st.y));
      vec3 shade=mix(vec3(.206,.196,.154),vec3(.411,.455,.447),id);
      if(style>1.5)shade*=vec3(.795,.836,.774);
      float slats=1.-smoothstep(.008,.03,max(abs(prDx.y),abs(prDy.y)));
      shade*=1.-.117*slats*step(.688,fract(st.y*36.));
      room=mix(room,shade,blind*.797);
      vec3 R=reflect(-V,N);
      float a=dot(R,vec3(N.z,0.,-N.x));
      float horizon=R.y+(id-.5)*.024;
      float width=3.87*a;
      float height=.047+.287*prHash(vec2(floor(width),4.));
      vec3 sky=mix(vec3(.789,.801,.805),vec3(.202,.41,.695),smoothstep(-.05,.825,horizon));
      float other=prHash(vec2(floor(width*5.),floor(horizon*12.)));
      vec3 street=mix(vec3(.083,.099,.119),vec3(.29,.251,.24),other);
      if(horizon<.004)street*=.749;
      float skyline=smoothstep(height-.02,height+.009,horizon);
      float rail=1.-smoothstep(.008,.028,abs(horizon+.08));
      vec3 refl=mix(street,sky,skyline)*(1.-.41*rail);
      prOblique=pow(1.-facing,2.6);
      float f=.211+.548*prOblique;
      if(style>1.5)f+=.073;
      vec3 glass=mix(room,refl,f)*vec3(.859,.98,1.099);
      if(style>2.5){
        vec3 frost=style>3.5?vec3(.684,.723,.731):vec3(.32,.453,.476);
        float fogged=style>3.5?.953:mix(.314,.81,1.-smoothstep(.754,.775,st.y));
        glass=mix(glass,frost*(.764+.161*id+.088*st.y),fogged);
      }
      prLight=(glass*.684+vec3(.004,.007,.009))*gasket;
      diffuseColor.rgb=mix(vec3(.009,.012,.012),glass*.329,gasket);
    }
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.326,prGlass);
  `).replace('#include <opaque_fragment>',`outgoingLight+=prLight;
      #include <opaque_fragment>`)
 }
 return k.shared.parkAvenueSkin={wall:m,labels:new Map()}
}
function envelope(k,f,lod,lib){
 const {T,box:B,plane:P,group:G,rod:R}=k
 const near=!lod,far=lod>1,s=f.bin
 const skin=far?null:palette(k)
 const zinc=0x796e62,lead=0x393b3b,iron=0x202628,shadow=0x2b2726,grille=0x73726d
 const brick=0x914d3b,darkClay=0x804638,rum=0x693e35,slate=0x636567
 const c=new T.Color()
 function label(text,x,y,z,w,h,tone='#e9e8df',font='600 78px Arial',shade=null){
   if(!near)return
   const id=[text,tone,font,shade].join('/')
   let mat=skin.labels.get(id)
   if(!mat){
     const W=w/h>13?1024:w/h>6?512:256,H=96
     const map=k.tex(W,H,g=>{
       if(shade){g.fillStyle=shade;g.fillRect(0,0,W,H)}
       g.font=font;g.fillStyle=tone;g.textAlign='center';g.textBaseline='middle'
       g.fillText(text,W*.5,H*.53,W*.978)
     })
     mat=new T.MeshStandardMaterial({map,alphaTest:.38,roughness:.64})
     skin.labels.set(id,mat)
   }
   P(x,y,z,w,h,mat)
 }
 // A segmented wall with punched openings. Stone and clay fragments share
 // their coordinates across adjacent piers, including spandrels and lintels.
 function front(w,lo,hi,tone,detail,start=0){
   const openings=[],pos=[],uv=[],col=[],idx=[]
   const l=-w*.5,r=w*.5
   function quad(a,y,b,Y,z,tint,style=0,seed=0,panes=1){
     if(b-a<.002||Y-y<.002)return
     const n=pos.length/3
     pos.push(a,y,z,b,y,z,b,Y,z,a,Y,z)
     idx.push(n,n+1,n+2,n,n+2,n+3)
     const glass=style>0
     const U=glass?512+(style-1)*16+.002:a+start+(style===-1?256:style===-2?384:0)
     const V=glass?seed+.002:y,X=glass?U+panes-.004:U+b-a,H=glass?V+.996:Y
     uv.push(U,V,X,V,X,H,U,H)
     c.set(tint)
     for(let i=0;i<4;i++)col.push(c.r,c.g,c.b)
   }
   const style=tone===0xb39d8e?-2:(tone>>8&255)>129?-1:0
   function recess(x,y,W,H,count,rail,kind=1,frame=iron,transom=false){
     let a=x-W*.5,b=x+W*.5
     if(a<l+.01||b>r-.01||y<lo+.004||y+H>hi-.045)return
     openings.push([a,b,y,y+H])
     const seed=(Math.abs(Math.round((x+.443*y+f.num)*71))%149)
     const depth=near?.177:.119,jamb=near?.064:.08
     // Jamb sides, grout shadow, then the slightly offset glazing plane.
     quad(a,y,b,y+H,-depth,0xffffff,kind,seed,count)
     for(const j of [-1,1]){
       const z=-depth*.46
       B(x+j*(W-jamb)*.5,y+H*.5,z,jamb,H,depth+.056,frame)
       if(near){
         B(x+j*(W*.5+.006),y+H*.5,-.053,.012,H,.096,0x4f3b31)
         B(x+j*(W*.5-.009),y+H*.5,.012,.018,H,.021,zinc)
       }
     }
     for(const j of [y+jamb*.5,y+H-jamb*.5])
       B(x,j,-depth*.46,W-jamb*2,jamb,depth+.056,frame)
     if(y>f.y+.29){
       B(x,y-.041,.028,W+.105,.079,.133,kind===3?0x847b72:0x6e5541)
       if(near)B(x,y-.009,.079,W+.126,.031,.07,0x7f7569)
     }
     const h=rail?y+H*rail:null
     if(h)B(x,h,-.103,W-jamb*2,near?.054:.07,.062,frame)
     if(transom)B(x,y+H-.387,-.077,W-jamb*2,.059,.063,frame)
     for(let j=1;j<count;j++){
       const u=a+j*W/count
       B(u,y+H*.5,near?-.077:-.044,j%2===0?.079:.053,H-2*jamb,.088,frame)
       if(near&&count<5)B(u+.014,y+H*.5,-.027,.011,H-2*jamb,.014,0x82776c)
     }
   }
   function cut(x,y,W,H){openings.push([x-W*.5,x+W*.5,y,y+H])}
   function vent(x,y,W=.772,H=.568){
     B(x,y,.042,W,H,.078,0x3b3934)
     B(x,y,.087,W-.057,H-.054,.037,0x282b2a)
     if(near){
       const n=round(H/.056)
       for(let j=0;j<n;j++)B(x,y+(j-(n-1)*.5)*(H-.074)/n,.115,W-.078,.024,.046,grille,0,.119)
       for(let d of [-1,1])B(x+(W-.034)*.5*d,y,.102,.033,H,.074,slate)
     }
   }
   function lantern(x,y){
     if(!near)return
     B(x,y,.052,.195,.205,.084,iron)
     B(x,y+.03,.161,.278,.167,.218,lead,0,-.22)
     B(x,y-.055,.202,.22,.032,.116,0xa5a8a2,0,-.22)
   }
   function service(x,y,W,H){
     cut(x,y,W,H)
     B(x,y+H*.5,-.135,W,H,.11,0x64615e)
     B(x,y+H-.075,.125,W+.29,.326,.392,grille)
     for(let side of [-1,1])B(x+side*(W*.5-.037),y+H*.5,-.061,.086,H,.164,lead)
     if(near){
       for(let h=.1;h<H-.169;h+=.093)B(x,y+h,-.074,W-.156,.018,.024,0x444441)
       B(x,y+.063,.027,W,.108,.063,lead)
     }
   }
   function entry(x,y,W,H,frame=iron){
     recess(x,y,W,H,2,.119,2,frame,true)
     for(const s of [-1,1]){
       B(x+s*.137,y+1.073,.016,.038,.498,.055,0x928979)
       if(!near)continue
       for(const t of [-1,1])B(x+s*.137,y+1.073+.214*t,-.032,.032,.032,.091,lead)
     }
   }
   detail({recess,vent,lantern,service,entry,l,r,w,hi,lo,clad:quad})
   const cuts=[...new Set([lo,hi,...openings.flatMap(o=>o.slice(2))])].sort((a,b)=>a-b)
   for(let i=1;i<cuts.length;i++){
     const y=cuts[i-1],Y=cuts[i],mid=(y+Y)*.5
     let a=l
     for(const [u,U] of openings.filter(q=>q[2]<mid&&q[3]>mid).sort((a,b)=>a[0]-b[0])){
       quad(a,y,u,Y,0,tone,style)
       a=U
     }
     quad(a,y,r,Y,0,tone,style)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
   k.add(g,skin.wall)
 }


 function cap(poly,y,mat){
   const tri=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]).flatMap(([a,b,c])=>[a,c,b])
   lib.surf(poly.flatMap(([x,z])=>[x,y,z]),tri,mat)
 }
 function slice(poly,below,above,clay,fn,root=true){
   const q={poly,cap:0x625e58}
   if(far){
     lib.shell(q,clay,below,above)
     return
   }
   const parapet=root?.72:.16,deck=above-parapet
   cap(poly,deck,0x666461)
   for(let i=0;i<poly.length;i++){
     const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length],w=hypot(u-x,v-z)
     if(w<.009)continue
     const a=atan2(z-v,u-x)
     G((x+u)*.5,0,(z+v)*.5,a,()=>{
       front(w,below,above,clay,q=>fn(q,i),round((x+z)*5)*.061%6)
       B(0,above+.057,-.092,w-.005,.112,.298,0x958572)
       B(0,deck+parapet*.5,-.135,w-.223>0?w-.223:w,parapet,.217,0x655851)
       if(near){
         B(0,above-.051,.027,w-.007,.088,.066,0x4a3831)
         B(0,above+.043,.061,w,.035,.031,0x78695c)
       }
     })
   }
 }
 function topBox(x,y,z,w,h,d,a,color=0x766961,fans=0){
   G(x,y,z,a,()=>{
     B(0,h*.5-.028,0,w,h+.056,d,color)
     B(0,h+.036,0,w+.201,.072,d+.201,0x878381)
     B(0,.084,0,w+.186,.138,d+.186,0x554f48)
     if(far)return
     if(fans&&h>1.19){
       const m=Math.min(1.17,h*.51)
       B(0,h*.524,d*.5+.016,w*.763,m,.083,0x313433)
       if(near)for(let j=-5;j<6;j++)B(0,h*.524+j*m*.083,d*.5+.064,w*.726,.033,.037,0x747477)
     }
     if(fans>0){
       const r=Math.min(w/fans,d)*.327
       for(let i=0;i<fans;i++){
         const t=(i+.5-fans*.5)*w/fans
         R(t,h+.043,0,t,h+.23,0,r,0x817c75,16)
         R(t,h+.23,0,t,h+.244,0,r*.929,0x303335,16)
         R(t,h+.24,0,t,h+.289,0,r*.218,slate)
         if(near)for(let j=0;j<8;j++)B(t,h+.251+j*.001,0,r*1.983,.017,.016,slate,j*.392699)
       }
     }
   })
 }
 function exhaust(x,y,z,h=1.7,r=.209){
   R(x,y-.021,z,x,y+.157,z,r*1.61,lead,10)
   R(x,y+.151,z,x,y+h,z,r,grille,12)
   for(let q of [.4,h-.333])R(x,y+q,z,x,y+q+.035,z,r+.018,0x9b9c98,12)
   R(x,y+h-.148,z,x,y+h,z,r*1.32,0x554e46,12)
   R(x,y+h,z,x,y+h+.013,z,r*.966,iron,12)
 }
 function down(x,y,Y,tone=lead){
   if(!near)return
   R(x,y,.109,x,Y,.109,.052,tone)
   for(let a=y+.833;a<Y;a+=2.52)B(x,a,.071,.139,.036,.184,lead)
 }
 function gear(x,y,n=2){
   if(!near)return
   for(let i=0;i<n;i++){
     const X=x+.27*i
     B(X,y+1.452,.08,.217,.432,.146,0x867d6c)
     R(X,y+1.54,.14,X,y+1.54,.204,.071,0x91958d)
     R(X,y+1.54,.204,X,y+1.54,.218,.055,0x444e51)
     R(X,y-.304,.069,X,y+1.385,.069,.026,grille)
     R(X,y+1.535,.069,X,y+2.624,.069,.023,grille)
   }
   R(x-.174,y+2.624,.069,x+n*.27+.084,y+2.624,.069,.036,0x6b6c66)
 }
 function newPark(){
   const y=7.65
   slice(f.poly,y-2,25.204,0x99594b,({recess,vent,lantern,service,entry,w,l,r},i)=>{
     if(i===0)return
     const main=i===1,side=i===2,n=main?7:side?4:i===4?6:1
     const step=(w-(main?.954:side?1.448:1.799))/n
     for(let j=0;j<n;j++){
       const dx=(j+.5-n*.5)*step
       const wide=main?[2,5].includes(j):side?j===1||j===2:j%4===0
       const W=step*(main?wide?.72:.59:side?wide?.814:.627:.566)
       for(let k=0;k<3;k++){
         const h=y+5.52+3.775*k
         recess(dx,h,W,2.227,wide?3:2,.305,1)
         if(near)B(dx,h+2.279,.018,W+.159,.069,.05,0x82493e)
       }
       if(main&&j%3===0||side&&j<3)vent(dx-.074,y+4.522,.528,.543)
       if((main||side)&&j%2===0)lantern(dx+.456,y+4.045)
     }
     if(main){
       // Early-2000s loft. The shopfront is a single run of green-
       // black glazing interrupted by a thicker pier, a door and meters.
       const width=w-1.836,ax=l+.918
       const rhythm=[7.124,8.197,4.104,7.812,7.913]
       let q=ax
       for(let j=0;j<5;j++){
         const W=rhythm[j]*width/36.55
         if(j===2){
           entry(q+.858,y,1.716,3.207,0x273b33)
           recess(q+W*.5+.908,y+.77,W-1.931,2.437,2,.713,2,0x293d36)
           label('1751',q+.859,y+3.506,.016,1.034,.292)
         }else recess(q+W*.5,y+.77,W,2.437,7,.709,2,0x273731)
         q+=W+.365
       }
       gear(l+.241,y)
       down(r-.383,y-.063,25.188,0x684b42)
     }else if(side){
       recess(l+4.414,y+.797,6.771,2.421,6,.709,2,0x273731)
       recess(l+11.71,y+.796,6.852,2.421,6,.709,2,0x273731)
       service(r-2.663,y-.117,4.093,3.72)
       B(r-2.689,y+4.049,.308,4.334,.24,.671,0x80817c)
       down(r-.289,y-.1,25.203)
       gear(l+.388,y)
       if(near)for(let d=0;d<2;d++)vent(l+7.964,y+2.982-d*1.037,.295,.242)
     }else if(i===4)for(let j=-2;j<=2;j++)vent(j*4.723,y+3.297,2.382,.932)
     if(i!==0)B(0,y-.137,.041,w-.113,.134,.096,0x605650)
   })
   const a=f.ends[1].ry
   topBox(-450.7,24.484,-10267.38,11.24,3.448,5.737,a,0x775348,1)
   topBox(-438.82,24.484,-10244.57,4.193,2.329,5.921,a,0x7e7972,2)
   exhaust(-450.9,28.005,-10266.04,1.287,.227)
   exhaust(-439.6,26.899,-10242.19,1.659,.161)
   if(near){
     for(let i=0;i<6;i++)R(-453.54+i*.398,24.678,-10264.71,-452.59+i*.398,24.678,-10246.56,.048,slate)
   }
 }


 function warehouse(){
   const y=7.374
   slice(f.poly,5.1,20.71,0x82503e,({recess,vent,lantern,entry,service,w,l,r},i)=>{
     if(i!==5&&i!==0&&i!==4)return
     const n=i===5?11:10,unit=(w-2.33)/(n+2.267)
     for(let j=0;j<n+2;){
       const big=j===2||j===n-2
       const x=l+1.161+(j+(big?1:.5))*unit
       if(big){
         recess(x,y+4.926,2*unit-.536,6.573,4,.333,1,0x4a3029)
         B(x,y+8.779,-.076,2*unit-.675,.087,.112,0x493127)
         B(x,y+10.351,-.092,2*unit-.675,.041,.066,iron)
       }else{
         for(const h of [y+4.926,y+8.894]){
           recess(x,h,unit-.575,2.605,2,.309,1,0x442c27)
           B(x,h+2.649,.014,unit-.426,.083,.062,rum)
         }
       }
       j+=big?2:1
     }
     B(0,y+4.18,.071,w-.059,.233,.156,0x704331)
     B(0,y+4.308,.065,w-.021,.053,.16,0x916451)
     B(0,y+12.917,.041,w-.037,.194,.115,0x714636)
     if(near){
       B(0,y+4.046,.045,w-.111,.055,.107,0x532f26)
       B(0,y+.16,.014,w-.025,.19,.041,0x574137)
     }
     for(let u of [l+.353,r-.353]){
       B(u,y+9.104,.068,.637,9.076,.177,0x734635)
       B(u,y+13.639,.039,.747,.133,.376,0x987866)
     }
     if(i===0){
       for(const delta of [-3.724,3.724]){
         service(-2.62+delta,y-.043,3.77,3.225)
       }
       entry(-2.62,y,2.272,3.164,0x663a2e)
       if(near){
         B(-2.62,y+3.366,.579,13.556,.081,1.39,0x822e37,0,.302)
         B(-2.62,y+2.988,1.208,13.556,.435,.064,0x702333)
         label('1 0 1     E A S T     •     1 2 3 R D     S T R E E T',-2.62,y+2.996,1.247,7.956,.356,'#f4dfc3')
         for(const u of [-9.36,-4.307,-.99,4.116]){
           R(u,y+3.56,.021,u,y+3.126,1.193,.027,lead)
           R(u,y+2.781,.039,u,y+3.126,1.193,.027,lead)
         }
         gear(l+2.018,y,3)
       }
     }
     if(i===5){
       for(let d=0;d<4;d++)vent(l+3.422+d*7.428,y+1.734,.95,.656)
       for(let j=0;j<2;j++)down(l+4.742+18.34*j,y-.13,y+4.09,0x654639)
     }
     for(let d of [1.018,.326,-.409,-1]){
       lantern(d*(r-1.602),y+3.571)
     }
   })
   topBox(-467.08,19.99,-10420.11,5.815,2.615,3.125,.067,0x77452c)
   exhaust(-468.883,22.685,-10419.83,.51,.161)
   if(near)for(let i=0;i<2;i++)topBox(-448.286+3.534*i,19.99,-10415.56,1.76,.574,2.252,.068,0x928571,1)
 }
 function mill(){
   const y=7.811,a=f.ends[2].ry
   // The roof drops by about a floor near the 120th Street lot line.
   const t=26.89/38.367
   const p=f.poly,[x,z]=p[1],[X,Z]=p[2]
   const a1=[x+(X-x)*t,z+(Z-z)*t],a2=[p[0][0]+(p[3][0]-p[0][0])*t,p[0][1]+(p[3][1]-p[0][1])*t]
   const back=[p[0],p[1],a1,a2],fore=[a1,p[2],p[3],a2]

   function frontage({recess,entry,lantern,clad,l,r,w,hi},i,short){
     if(!short&&i===2||short&&i===3)return
     const face=i===(short?0:1),street=i===(short?1:0)
     const n=round(w/5.355),q=w/n,W=q-1.006,base=y+4.752
     const top=hi-.793,bronze=0x74554a,band=0x874636
     const trim=0x6b6e68
     // A continuous red brick plinth stops at the door and loading bays.
     // The upper stucco piers turn the corner without a change of profile.
     for(let j=0;j<n;j++){
       const x=l+q*(j+.5)
       for(let a=0;a<(short?1:2);a++){
         const h=y+6.28+a*4.367
         recess(x,h,W,2.418,street&&j%2?3:4,.777,4,trim)
         B(x,h-.053,.049,W+.099,.125,.17,bronze)
         if(near)B(x,h+2.445,.017,W+.036,.058,.043,0x85736a)
         // Squared copper plates with diamond insets above each pier.
         if(street||face){
           for(const d of [-1,1]){
             const v=x+d*(q*.5-.25)
             B(v,h+2.137,.031,.496,.562,.093,0x8a5342)
             if(near){
               B(v,h+2.137,.097,.181,.181,.059,0x473833,0,0,.7854)
               B(v,h+2.158,.127,.107,.107,.014,0xae9266,0,0,.7854)
             }
           }
         }
       }
       const entryWay=face&&!short&&j===3
       const garage=street&&!short&&j>=n-2
       if(garage){
         const Y=j===n-1?y+.143:y-.032
         recess(x,Y,W,2.732,3,.255,5,0x473d3b)
         B(x,Y+1.726,.012,W,.093,.122,0x453e3a)
         if(j===n-1)lantern(x,base-.833)
       }else if(entryWay){
         entry(x,y-.058,2.214,3.398,0x45433c)
         clad(x-W*.5,y-.27,x-1.114,y+3.718,.021,band)
         clad(x+1.114,y-.27,x+W*.5,y+3.718,.021,band)
         B(x,y+3.927,.085,W+.085,.49,.195,0x523c34)
         label('CREATIVE CONCEPTS NYC',x,y+3.927,.194,W-.15,.375)
       }else{
         const lower=y+.843
         recess(x,lower,W,2.724,4,.769,4,0x505859)
         clad(x-W*.5,y-.454,x+W*.5,lower-.112,.019,band)
         B(x,lower-.077,.038,W+.017,.128,.123,0x704134)
       }
       for(const d of [-1,1]){
         const u=x+d*(q*.5-.251)
         clad(u-.25,y-.451,u+.25,base-.081,.031,band)
         if(j&&near&&d<0)lantern(u-.182,base-.337)
       }
       if(near){
         B(x,top+.293,-.052,q-.152,.064,.266,0x836754)
         B(x+q*.5-.24,hi-.055,-.081,.475,.412,.413,0x846753)
       }
     }
     B(0,top-.072,.055,w-.013,.097,.16,0x624635)
     B(0,top+.037,.063,w-.006,.107,.208,0x8a5945)
     B(0,base,.072,w-.008,.179,.211,bronze)
     B(0,base-.145,.051,w-.01,.094,.125,0x5f493e)
     if(street&&!short){
       const u=r-q-.334,H=y+5.836,F=hi+.251
       // Rectangular duct offsets over the column to the left of the shutter.
       function duct(a,b,A,Y){
         B((a+A)*.5,(b+Y)*.5,.392,.663,hypot(a-A,b-Y),.564,0xd9d5cd,0,0,atan2(a-A,Y-b))
       }
       duct(u,H,u,F)
       duct(u,H,u+.757,H-1.025)
       duct(u+.757,H-1.025,u+.757,H-1.571)
       if(near){
         B(u+.757,H-1.579,.392,.632,.058,.514,0x434342)
         for(let h=H+.222;h<F-.068;h+=1.372)
           B(u,h,.392,.681,.044,.596,0xaba7a4)
         B(u,F-.036,.085,.718,.191,1.233,0xc2bfb9)
         B(u+.39,y+2.3,.07,.221,.29,.087,0xddddd9)
       }
     }
   }
   slice(back,5.262,23.714,0xb39d8e,(q,i)=>frontage(q,i,false))
   slice(fore,5.26,18.962,0xb39d8e,(q,i)=>frontage(q,i,true))
   topBox(-433.712,22.994,-10196.213,7.661,2.343,10.177,a,0x848386,2)
   topBox(-444.152,18.242,-10187.929,3.42,1.58,1.911,a,0x6d6159)
   exhaust(-450.08,22.99,-10211.76,4.516,.225)
   exhaust(-433.57,25.414,-10197.34,.945)
 }


 if(s===1089077)newPark()
 else if(s===1089527)warehouse()
 else if(s===1086569)mill()
 else return false
 return true
}
const visited=new Set([1089077,1089527,1086569])
window.CityParkFront=(k,f,lod,lib)=>visited.has(f.bin)&&!f.p&&envelope(k,f,lod,lib)
})()
