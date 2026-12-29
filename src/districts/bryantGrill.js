// Upper Terrace summer restaurant. Library local coordinates, metres.
// Oct 2025 base plan, rear NYPL line 492.5 pt and centre axis 276.7.
// https://data.cityofnewyork.us/d/5zhs-2jue
// BIN 1089784 ground plan in the library frame is a stepped outline
// x -46.8 to -22.1, -16.3 and -12.8. Returns at z -60.6, -59.1, -55.8.
// North seasonal canopies interpret BINs 1090168 and 1090169 beneath
// a common open frame. Their kitchen / bar distinction is indicative.
// https://bryantpark.org/assets/uploads/documents/general/EXHIBIT_A_Base_Map_with_42nd_St_newsstands_2025.10.10.pdf
// https://bryantpark.org/shop-eat
// https://bryantparkgrillnyc.com/wp-content/uploads/2024/03/Bryant-Park-Grill_Corporate-Events-Brochure23.pdf
// https://pspistudios.com/2019/08/31/wonderful-party-at-bryant-park-rooftop-grill-photography-by-pspi-studios/
// https://sideways.nyc/discover/rzL1foFN0NANHLSWx1qO2/bryant-park-grill
// https://www.iloveny.com/listing/bryant-park-grill/25089/
// Interpreted Grill, south garden, roof reception and north alfresco café.
// Dine-in room, two open entries and the public roof in bryantDining.js.
;(()=>{
'use strict'
const {cos,sin,abs,PI}=Math,H=PI/2,TAU=2*PI,S=[-1,1]
const pine=0x144637,awning=0x20553e,ink=0x1a2824,bronze=0x52422f,brass=0xb99154,
      ivory=0xfff2d7,flax=0xe6d4af,wood=0x703b27,oak=0x9a6041,
      clay=0x94442e
const walls=[],dining=[],troughs=[],posts=[],umbrellas=[]
const mark=(x,z,w,d)=>walls.push([x,z,w/2+.175,d/2+.175])
const table=(x,z,a,y=0,linen=false)=>{
  dining.push([x,z,a,y,linen])
  if(y<1)mark(x,z,1.92*abs(cos(a))+.714*abs(sin(a)),.714*abs(cos(a))+1.92*abs(sin(a)))
}
const planter=(x,z,w,d=.616,h=.594,y=0)=>{
  troughs.push([x,z,w,d,h,y])
  if(y<1)mark(x,z,w,d)
}
const canopy=(x,z,r,c,y=0)=>{
  umbrellas.push([x,z,r,c,y])
  if(y<1)mark(x,z,.116,.116)
}
for(const x of [-14.564,-11.453]){
   table(x,-58.72,.021,0,true)
   canopy(x,-58.029,1.441,flax)
}
planter(-19.19,-59.548,5.248)
planter(-13.314,-60.85,6.321)
// South garden tables and the path from the 40th Street ramp.
for(const x of [-53.554,-50.146]){
 for(const z of [-58.6,-54.91,-51.22]){
   table(x,z,.118*sin(x+z),0,true)
   canopy(x,z+.63,1.619,pine)
 }
}
for(const x of [-53.69,-50.116]){
   planter(x,-48.435,3.199)
   planter(x,-60.84,3.294)
}
planter(-55.474,-57.528,.61,5.735)
planter(-55.474,-50.465,.61,3.45)
// Café. The bar sits under an open timber pergola, behind a broad
// pedestrian aisle. The table rows leave a route clear at x=38.8.
for(const x of [14.01,18.43,22.85,27.27,31.69,36.11,41.49,45.91,50.33,53.79]){
  for(const z of [-58.52,-54.818])table(x,z,.086*cos(x+z))
  if(x!==18.43&&x!==45.91)canopy(x,-57.185,1.677,x<30?pine:ivory)
}
for(const x of [11.6,16.36,21.12,25.88,30.64,35.4,40.16,44.92,49.68,54.44]){
  if(x<35.4||x>40.16)planter(x,-60.814,4.125)
  else planter(x,-60.814,2.23)
  for(const z of [-52.274,-47.74]){
    posts.push([x,z]);mark(x,z,.22,.22)
  }
}
for(const x of [13.98,18.74,47.3,52.06])table(x,-49.69,.022)
mark(33.02,-49.608,22.17,4.115)
for(const x of [16.322,49.715])planter(x,-47.802,9.517)
for(const x of [11.06,55.452]){
  planter(x,-58.735,.595,3.818)
  planter(x,-50.48,.582,5.83)
}
function block(x,z,h){
  if(window.BryantDining?.block(x,z,h))return true
  if(h>window.BryantDining?.deck+.527)return false
  if(z< -62.14||z> -46.68||abs(x)>56.19||abs(x)<9.34)return false
  for(const [X,Z,A,B] of walls)if(abs(x-X)<A&&abs(z-Z)<B)return true
  return false
}
function walk(x,z,grade=1.038,h){
  return window.BryantDining?.walk(x,z,h)??null
}
function build(k,{cache,face,texture,dot,glowing,lamp,treeAO,foliage,bistro},lod=0,grade=1.038){
 const {T,box:B,rod:R,plane:P,group:G}=k
 const near=lod===0,far=lod===2,rich=near&&!k.eco,random=k.rng(3059)
 const wine=0x50271c,cream=0xeedabc
 const phases=k.phases||((...list)=>list.forEach(f=>f()))
 const trimId='grill-terrace-millwork'
 const trim=near&&texture(trimId,1024,192,(c,w,h)=>{
    const rr=k.rng(7943)
    const rect=(u,v,a,b,color)=>{c.fillStyle=color;c.fillRect(u,v,a,b)}
    const text=(s,x,y,w,font,col)=>{c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,w)}
    // Green canvas canopies, brass borders and hand-set lettering.
    for(let i=0;i<2;i++){
      const y=i*96,g=c.createLinearGradient(0,y,0,y+96)
      g.addColorStop(0,'#0e3326');g.addColorStop(.27,'#1f4d39');g.addColorStop(1,'#144938')
      rect(0,y,760,96,g)
      for(let j=0;j<480;j++)rect(756*rr(),y,.56,96,'#d9ccac0d')
      rect(0,y+88,760,2,'#bcb185')
      text('B R Y A N T   P A R K',291,y+48,535,'bold 50px Georgia','#ffedbf')
      text(i?'Café':'Grill',645,y+48,148,'italic 76px Georgia','#fff8de')
    }
    // Sidewalk menu and the lunch specials at the bar.
    for(let i=0;i<2;i++){
      const x=765+i*127
      rect(x,0,127,192,i?'#20352e':'#fff3d4')
      const ink=i?'#fff5da':'#432f27'
      text(i?'CAFÉ':'Grill',x+63,24,114,'italic 23px Georgia',ink)
      for(let j=0;j<4;j++){
        text(['LUNCH','SANDWICHES','DESSERT','DRINKS'][j],x+63,47+j*36,96,'bold 8px Arial',ink)
        for(let a=0;a<4;a++){
          rect(x+13,55+j*36+a*4,42+rr()*37,1,ink)
          rect(x+103,55+j*36+a*4,10,1,ink)
        }
      }
    }
 },{side:T.DoubleSide,alphaTest:.38,roughness:.83},true)
 const quad=near&&new T.PlaneGeometry(),mat=near&&new T.Matrix4(),scale=near&&new T.Vector3()
 function art(i,x,y,z,w,h,a=0){
    if(!near)return
    const [u,v,W,D]=[[3,2,752,91],[3,98,752,91],[769,4,119,183],[896,4,119,183]][i]
    for(let j=0;j<4;j++)quad.attributes.uv.setXY(j,(u+(j%2)*W)/1024,1-(v+(j>1?D:0))/192)
    k.add(quad,trim,mat.makeRotationY(a).scale(scale.set(w,h,1)).setPosition(x,y,z))
 }
 const leafColor=[0x81ab50,0xc9db7a,0x87a764,0xb8d681]
 function sprig(x,y,z,w,h,j,facing=0){
    face(x,y,z,w,h,foliage,facing,.036*sin(j),leafColor[j&3])
 }
 function blooms(x,y,z,r,i){
   const tint=[0xcc3247,0xe96877,0xffbecc,0xfff2d6][i%4]
   const bloom=cache.grillHydrangea??=(()=>{
     // Five cupped petals catch skylight separately.
     const p=[]
     for(let j=0;j<4;j++){
       let X=.553*sin(j*2.47),Y=.373*cos(j*2.47),Z=.538*cos(j*2.47)
       const petal=a=>[X+.33*sin(a),Y+.186+.18*cos(a),Z+.289*cos(a)]
       for(let a=0;a<5;a++)p.push(X,Y,Z,...petal(a*1.257),...petal((a+.94)*1.257))
     }
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setIndex(Array.from({length:p.length/3},(_,i)=>i));g.computeVertexNormals()
     return g
   })()
   k.add(bloom,tint,mat.makeRotationY(i*.83).scale(scale.set(r,r,r)).setPosition(x,y,z))
 }
 function lampAt(x,z,y,w=.181){
   dot(x,y,z,w,w*1.29,w,lamp,glowing)
   B(x,y+w*1.208,z,w*1.245,.055,w*1.245,bronze)
 }
 function shade(x,y,z,w,d){
    if(near&&treeAO)face(x,y+.013,z,w,d,treeAO,0,-H)
 }
 function counter(X,Z,L,alt,barY){
   G(X,barY,Z,0,()=>{
     B(0,.532,.022,L,1.064,.627,wine)
     B(0,1.085,0,L+.129,.113,.869,alt?0xa77d55:0xd9cbb9)
     if(!near)return
     B(0,.18,-.34,L,.057,.138,brass)
     B(0,.919,-.334,L,.062,.087,oak)
     for(let x=-L*.5+.116;x<L*.5;x+=.723)B(x,.549,-.298,.06,.704,.071,wood)
     B(0,1.218,1.771,L+.095,2.408,.427,wine)
     for(let i=-1;i<=1;i++){
        const u=i*L*.334
        B(u,1.762,1.546,L*.282,1.208,.033,0x64361f)
        B(u,1.746,1.518,L*.236,1.119,.044,0x965d35)
     }
     for(let j=0;j<3;j++){
       const y=1.159+j*.444
       B(0,y,1.479,L,.075,.397,oak)
       B(0,y-.052,1.298,L,.043,.051,0xffdb8d)
       if(j===2)B(0,y+.306,1.391,L,.101,.292,oak)
       for(let i=0;i<(rich?4.9:2.45)*L;i++){
         const x=-L/2+.124+i/(rich?4.9:2.45)
         if(x>L/2-.072||random()>.817)continue
         const ht=.16+random()*.096
         const tone=[0x78321a,0x314834,0x9e5529,0x2c433d,0x836627][(j+i)%5]
         // Front-facing silhouettes and foil necks against the bar mirror.
         P(x,y+.046+ht*.5,1.424,.097,ht,tone,PI)
         P(x,y+ht+.082,1.426,.038,.103,tone,PI)
         P(x,y+.15,1.417,.091,.081,[flax,cream,clay][(j+i)%3],PI)
       }
     }
     for(let i=-1;i<=1;i++){
       const u=i*L*.33
       B(u,1.292,.061,.223,.297,.19,brass)
       for(let s of S){
         R(u+s*.061,1.384,-.072,u+s*.091,1.616,.011,.022,bronze,5)
         B(u+s*.063,1.474,-.052,.017,.071,.082,ivory)
       }
     }
     for(let u=-L*.5+.48;u<L*.5;u+=1.923){
        B(u,1.164,-.219,.163,.026,.116,ink)
        art(3,u,1.326,-.226,.174,.262,PI)
     }
   })
 }
 function parasol(x,z,r,col,y){
    if(far)return
    R(x,y,z,x,y+2.974,z,.033,wood,5)
    const g=cache.grillCanvas??=(()=>{
      const p=[],index=[]
      for(let i=0;i<8;i++){
        const begin=p.length/3
        for(const q of [i,i+1]){
          const a=q*PI/4,C=cos(a),Z=sin(a)
          p.push(.03*C,2.937,.03*Z,.676*C,2.662,.676*Z,C,2.412,Z,C,2.296,Z)
        }
        for(let t=0;t<3;t++){
          const a=begin+t
          index.push(a,a+4,a+1,a+1,a+4,a+5,a+1,a+4,a,a+5,a+4,a+1)
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setIndex(index)
      // Do not average the top with the underside.
      const flat=g.toNonIndexed();flat.computeVertexNormals()
      flat.setIndex(Array.from({length:flat.attributes.position.count},(_,i)=>i))
      g.dispose();return flat
    })()
    k.add(g,col,new T.Matrix4().makeScale(r,1,r).setPosition(x,y,z))
    if(!near)return
    if(rich&&y<1)for(let i=0;i<8;i++){
      const a=i*PI/4
      R(x,y+2.677,z,x+cos(a)*r*.98,y+2.387,z+sin(a)*r*.98,.014,brass,3)
    }
    B(x,y+2.957,z,.071,.108,.071,brass)
    shade(x,y+.009,z,2*r,2*r)
 }
 function diningRoom(){window.BryantDining?.build(k,{sprig},lod)}
 function cafe(){
    const M=33.02
    // Open timber pergola and back bar.
    B(M,1.56,-47.927,22.088,3.199,.854,pine)
    for(let [x,z] of posts){
       B(x,1.69,z,.169,3.436,.174,ink)
       B(x,.347,z,.298,.724,.296,pine)
       B(x,3.157,z,.319,.191,.322,pine)
       if(near){
          for(const s of S)B(x+.286*s,2.929,z,.908,.077,.101,pine,0,0,s*.784)
          sprig(x,2.578,z-.119,.537,1.681,5)
          sprig(x+.108,1.932,z-.163,.681,1.37,3)
       }
    }
    for(const z of [-47.74,-52.274])B(M,3.313,z,43.46,.231,.234,pine)
    if(far)return
    for(let i=0;i<=36;i++){
      const x=11.6+i*1.19
      B(x,3.509,-50.013,.101,.178,5.697,0x234431)
      if(!near)continue
      for(let j=0;j<3;j++)sprig(x+random()-.5,3.482+j*.041,-52.694-.07*random(),1.89,1.54,3*j+i,-.18+random()*.44)
      if(i%4===2){
         B(x,2.953,-51.714,.033,.842,.033,bronze)
         lampAt(x,-51.714,2.457,.151)
      }
    }
    B(M,3.609,-49.921,22.396,.064,4.936,awning)
    // Deeper shade over the two inner bays tracks the two surveyed
    // service structures without closing off the alfresco promenade.
    for(const [x,z,w] of [[32.02,-53.98,11.386],[18.98,-57.184,6.681]]){
      const d=-47.114-z
      B(x,3.706,z+d*.5,w,.102,d,0x194333)
      B(x,3.592,z,w,.324,.077,pine)
      for(const s of S)B(x+s*(w*.5-.037),3.575,z+d*.5,.066,.314,d,awning)
      art(1,x,3.574,z-.052,2.936,.279,PI)
    }
    for(let x of [16.36,49.68]){
       B(x,3.267,-52.671,4.081,.597,.1,pine)
       art(1,x,3.274,-52.737,4.01,.538,PI)
    }
    if(!near)return
    counter(M,-51.241,21.881,true,0)
    for(let n=0;n<4;n++){
       const x=M+(n-1.5)*5.191
       B(x,1.417,-49.901,.103,2.749,.098,ink)
       B(x,2.733,-49.945,1.968,.497,.117,oak)
       art(1,x,2.733,-50.014,1.882,.398,PI)
    }
 }
 function garden(){
    if(far)return
    for(const [x,z,w,d,h,y] of troughs){
       B(x,y+h*.5,z,w,h,d,wood)
       B(x,y+h-.017,z,w+.051,.091,d+.047,oak)
       B(x,y+h+.107,z,w-.011,.212,d-.018,0x34502a)
       if(!near)continue
       B(x,y+.067,z,w+.026,.075,d+.026,wine)
       const n=Math.ceil(Math.max(w,d)*1.61)
       for(let i=0;i<n;i++){
          const U=x+(w>d?w*(i+.5-n*.5)/n:0),V=z+(w<d?d*(i+.5-n*.5)/n:0)
          const a=.879+random()*.553
          sprig(U,y+h+.171,V-.112,a,.815,i,w>d?.19:H)
          sprig(U,y+h+.238,V,.976,.866,i+2,(w>d?H:0)+i*.1)
          if(rich&&i%2===0||i%3===1)blooms(U,y+h+.323,V-.198,.113,i)
       }
       if(!y)shade(x,0,z,w+.723,d+.659)
    }
 }
 function tables(){
   if(!near||!bistro)return
   for(const [x,z,a,y,cloth] of dining){
      // CityBistro captures the caller's library frame at creation time.
      // Its chair, plate, feet and seated visitors all share this level.
      const crowd=bistro.table(x,grade+y,z,a)
      shade(x,y+.006,z,2.849,1.664)
      if(cloth)R(x,y+.745,z,x,y+.759,z,.442,ivory,14)
      if(!rich&&crowd===0)continue
      if(cloth||crowd){
        for(let s of S){
           const U=x+.239*cos(a)*s,V=z-.239*sin(a)*s
           R(U,y+.767,V,U,y+.779,V,.12,cloth?0xe6ddc0:ivory,9)
           B(U,y+.791,V,.067,.02,.144,cloth?0xefece0:flax,a)
           if(rich)R(U,y+.759,V+.15,U,y+.874,V+.15,.033,0xd4c5a8,6)
        }
      }
      if(cloth){
         B(x,y+.845,z,.101,.165,.106,pine)
         blooms(x,y+.971,z,.065,1)
      }
   }
 }
 G(0,grade,0,0,()=>{
   phases(diningRoom,cafe,garden,function parasols(){
     for(const a of umbrellas)parasol(...a)
   },function grillSeating(){
     tables()
     if(near)quad.dispose()
   })
 })
}
window.BryantGrill={build,block,walk}
})()
