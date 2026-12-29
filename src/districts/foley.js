// Foley Square, Centre Street and Federal Plaza. Survey origin and sources in research/foley.md.
;(()=>{
'use strict'
const L=window.Landmarks||={},S=[-1,1],{cos,sin,sqrt,atan2,PI,abs,min,max,round,ceil,hypot}=Math,Q=PI/2
const bronze=0x674b32,green=0x466868,roof=0x625f5b,metal=0x555858,gold=0xd3ae62,
 stone=0xbdb6aa,bone=0xd8cfc0,ivory=0xe5ddce,sand=0xc2ae99,shade=0x807568,dark=0x2d2b29,
 black=0x171a1b,glass=0x2a3940,white=0xf8f4e5,slate=0x515a61,steel=0xaeb3b4,patina=0x72958d
const pCounty=[[-24.7,-12.36],[24.7,-12.36],[48.2,-55.93],[24.1,-98.05],[-24.1,-98.05],[-48.3,-55.93]]
const pFederal=[[-29,-8.66],[29,-8.66],[29,-5.96],[35.62,-5.96],[44.39,-28.45],[15.42,-37.48],
 [15.42,-42.93],[1.47,-42.93],[-10.66,-84.43],[-15.78,-85.31],[-23,-87.34],[-29,-90.69],
 [-34,-90.91],[-41,-88.42],[-46,-82.54],[-47.91,-75.9],[-55.36,-70.8],[-36.58,-5.43],[-29,-5.43]]
function site(name,ids,lon,lat,north,w,depth,h,model,extra={}){
 const bins=ids.map(String)
 const masonry=!!bins.length&&bins[0]!=='1001674'&&bins[0]!=='1087763'
 L[name]={bins,lon,lat,north,w,depth,h,phased:masonry,phaseMid:masonry,...extra,ignoreBins:extra.block?bins:[],
   build(k,b,level=0){
     k.group(b.x,0,b.z,b.ry,()=>{
       const needed=masonry&&level<2
       const draw=()=>model(kit(k,b,level,needed?k.shared.foleyStone:bone))
       if(!needed||k.shared.foleyStone)return draw()
       if(k.sharedSheets)return k.sharedSheets('foleyStone',grain,draw)
       k.shared.foleyStone=grain(k,fn=>fn(),k.tex)
       draw()
     })
   }
 }
}
// Three courts share this pitted granite. Draw each course and streak
// once, then finish the pixels in the same seeded order across frames.
function grain(k,phase,texture){
   const {T}=k,r=k.rng(78691)
   const map=texture(512,512,(c,w,h)=>{
     c.fillStyle='#b4a999';c.fillRect(0,0,w,h)
     for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
       const x=128*i+64*(j%2),y=j*64,g=round(189+r()*23)
       c.fillStyle='rgb('+g+','+(g-9)+','+(g-20)+')';c.fillRect(x+1,y+1,127.44,63.17)
       c.fillStyle='#61534f66';c.fillRect(x,y,127,.86);c.fillRect(x,y,.74,64)
       c.fillStyle='#fffff779';c.fillRect(x+1,y+1,127,.74)
       const f=c.createLinearGradient(x,y,x,y+62)
       f.addColorStop(0,'#34261623');f.addColorStop(.31,'#ddd7c410');f.addColorStop(1,'#ffffff02')
       c.fillStyle=f;c.fillRect(x+1,y+2,127,60)
     }
     for(let i=0;i<1100;i++){
       c.fillStyle='#7858420b';c.fillRect(r()*512,r()*512,1+r()*4,r()*58)
     }
     const data=c.getImageData(0,0,w,h)
     const span=4*w*32
     for(let begin=0;begin<data.data.length;begin+=span)phase(function flecks(){
       for(let i=begin;i<begin+span;i+=4){
         const v=r()>.007?(r()+r()-1)*31:-77
         for(let j=0;j<3;j++)data.data[i+j]+=v
       }
     })
     phase(function finishStone(){c.putImageData(data,0,0)})
   },true)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/5.12,1/5.12)
   return new T.MeshStandardMaterial({map,roughness:.77})
}
function kit(k,b,lod,ashlar){
 const d=window.CityTowerKit(k,lod),{T,B,R,G,P,mid,near}=d,a=k.shared.foley||={},F=k.sphere
 const V=T.Vector3,M=new T.Matrix4(),rnd=k.rng(1074+(+b.id||33))
 const gr=(x,z)=>k.height?k.height(b.x+x*cos(b.ry)+z*sin(b.ry),b.z-x*sin(b.ry)+z*cos(b.ry))-k.height(b.x,b.z):0
 function pixels(w,h,draw){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
   draw(canvas.getContext('2d',{willReadFrequently:true}),w,h)
   const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   return t
 }
 const lit=a.lit||=new T.MeshBasicMaterial({color:0xffefc2})
 function label(text,x,y,z,width,height,color='#3b3128'){
   if(!mid)return
   const m=a[text]||=new T.MeshStandardMaterial({map:k.tex(text.length>45?2048:768,96,(c,w,h)=>{
      c.font='bold 86px Georgia';c.textAlign='center';c.textBaseline='middle';c.translate(w*.5,51)
      c.scale((w-12)/c.measureText(text).width,1);c.fillStyle=color;c.fillText(text,0,0)
    }),alphaTest:.43})
   P(x,y,z,width,height,m)
 }
 function faces(points,fn){
   for(let i=0;i<points.length;i++){
    const [u,v]=points[i],[x,z]=points[(i+1)%points.length]
    G((x+u)/2,0,(z+v)/2,atan2(v-z,x-u),()=>fn(hypot(x-u,z-v),i))
   }
 }
 function fill(p,y,col,holes=[]){
   const path=pts=>pts.map(([x,z])=>new T.Vector2(x,-z))
   const shape=new T.Shape(path(p));shape.holes=holes.map(q=>new T.Path(path(q)))
   k.add(new T.ShapeGeometry(shape),col,M.makeRotationX(-Q).setPosition(0,y,0))
 }
 function band(w,y,h,depth,col){
   B(0,y,(depth-.09)*.5,w+depth*.45,h,depth,col)
 }
 function fin(x,z,y,h,rad,col){
   R(x,y,z,x,y+h,z,rad,col,near?13:7)
 }
 // One material for the bronze steel sash windows. Vary blind height,
 // room brightness and interior light from bay to bay without extra meshes.
 function pane(x,y,z,w,h){
    if(!mid){P(x,y,z,w,h,glass);return}
    if(near&&y<21.3&&window.CityOfficePane){
       window.CityOfficePane(k)(x,y,z,w,h,36,h,max(1.5,y),3072+round(x*11+y*7),2)
       return
    }
    if(!a.panes){
      const r=k.rng(6351)
      const map=pixels(512,768,c=>{
        for(let j=0;j<4;j++)for(let i=0;i<4;i++){
          c.save();c.translate(i*128,j*192)
          const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
          fill(0,0,128,192,'#26201c')
          const sky=c.createLinearGradient(0,0,0,192)
          const t=round(41+r()*28)
          sky.addColorStop(0,'rgb('+t+','+(t+13)+','+(t+22)+')')
          sky.addColorStop(.861,'#243038')
          fill(6,7,116,181,sky)
          if(r()<.79){
            const y=5+round(124*r()**1.88)
            fill(7,8,114,y,r()<.61?'#acb0a591':'#98958971')
            fill(7,y+8,114,2,'#aba99e')
            for(let k=0;k<y;k+=5)fill(7,k+7,113,1,'#29262146')
          }
          if(r()<.67)fill(19,27,34+26*r(),2.8,r()<.5?'#fce8ba96':'#c6d5d670')
          fill(62,5,4,185,'#211f1d')
          for(let y of [55,131]){fill(4,y,119,5,'#231c18');fill(4,y+5,119,1.13,'#877e76')}
          fill(4,187,118,2,'#a29986')
          c.restore()
        }
      })
      a.panes=new T.MeshStandardMaterial({map,roughness:.305,metalness:.17})
      window.CityCasement?.court?.(k,a.panes,true)
      a.bays=Array.from({length:16},(_,i)=>{
        const g=new T.PlaneGeometry(),uv=g.attributes.uv
        for(let j=0;j<4;j++)uv.setXY(j,((i%4)+.008+.984*uv.getX(j))*.25,((i>>2)+.007+.986*uv.getY(j))*.25)
        return g
      })
    }
    k.add(a.bays[Math.floor(rnd()*16)],a.panes,M.makeScale(w,h,1).setPosition(x,y,z))
 }
 function lintel(u,y,z,w,h,frame,ornate=false){
   pane(u,y,z+.056,w,h)
   if(!near)return
   B(u,y,z+.086,.051,h,.058,bronze)
   B(u,y+h*.198,z+.087,w,.061,.051,steel)
   B(u,y-h*.5-.057,z+.131,w+.296,.128,.354,stone)
   if(ornate){
     for(let s of S)B(u+s*(w*.5+.112),y,z+.101,.201,h+.194,.325,frame)
     B(u,y+h*.5+.11,z+.154,w+.57,.229,.51,frame)
   }
 }
 function facade(w,floors,lo,h,n,tint=ashlar,pilaster=false){
   P(0,(h+lo)*.5,0,w,h-lo,tint)
   const stride=w/n,rise=(h-lo)/floors
   if(!mid){
     P(0,(h+lo)*.5,.112,w-.145,h-lo-.27,d.skin('bands'))
     return
   }
   for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    if(pilaster){
      const x=u-stride*.412
      B(x,(h+lo)/2,.17,.399,h-lo,.446,bone)
      if(near)B(x,h-.381,.301,.633,.53,.582,ivory)
    }
    for(let j=0;j<floors;j++){
      const y=lo+rise*(j+.5)
      if(near&&j<3)lintel(u,y,.083,stride*.504,rise*.627,bone,j===0)
      else pane(u,y,.066,stride*.517,rise*.62)
      if(near&&j<2&&rise>2.67&&stride>2.024){
         B(u,y-rise*.208,.177,stride*.515,.071,.086,bronze)
         if(j===1)B(u,y+rise*.332,.115,stride*.59,.176,.324,stone)
      }
    }
   }
   if(near&&rise>2.86&&floors>2){
     band(w,lo+rise*2+.172,.136,.538,bone)
     band(w,lo+rise*2-.012,.16,.388,shade)
     if(pilaster&&w>11)for(let m=0;m<n;m++){
       const x=(m+.5)*stride-w*.5
       B(x,h-.869,.174,stride*.537,.361,.226,sand)
       B(x,h-.902,.301,stride*.44,.214,.053,ivory)
     }
   }
   for(let y of [h-.421,lo+.135])band(w,y,.295,.42,stone)
   band(w,h-.091,.218,.76,bone)
 }
 function lamp(x,z,y){
  if(!near)return
  fin(x,z,y,3.19,.084,black);fin(x,z,y,.766,.165,dark)
  for(let l of [.1,.68,2.94,3.109])fin(x,z,y+l,.123,l>.11?.172:.237,black)
  F(x,y+3.555,z,.263,.41,.263,lit)
  k.night?.light(x,y+3.555,z,0xffdfad,.916,'globe')
  fin(x,z,y+3.885,.114,.231,black);fin(x,z,y+3.981,.177,.069,bronze)
 }
 function flag(x,z,y,h){
  if(!mid)return
  fin(x,z,y,h,.064,bronze)
  if(near)F(x,y+h,z,.119,.127,.119,gold)
  const tex=a.flag||=new T.MeshStandardMaterial({side:T.DoubleSide,map:k.tex(512,272,c=>{
    for(let i=0;i<13;i++){c.fillStyle=i%2?'#eee9da':'#a5222f';c.fillRect(0,i*272/13,512,22)}
    c.fillStyle='#25314b';c.fillRect(0,0,209,147)
    c.fillStyle='#faf5e6'
    for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
     c.beginPath();c.arc(17+35*i+17*(j%2),9+j*16,4.42,0,PI*2);c.fill()
    }
  })})
  const g=new T.PlaneGeometry(1,1,near?19:5,near?7:2),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)+.5,v=.5-p.getY(i)
   p.setXYZ(i,4.04*u,-2.29*v-.51*u+.134*u*sin(7*u+v),u*.311*sin(u*10+v))
  }
  g.computeVertexNormals();k.add(g,tex,M.makeRotationY(.44).setPosition(x,y+h-.278,z))
 }
 return {...d,pane,pixels,a,F,V,M,rnd,gr,ashlar,lit,faces,fill,fin,band,lintel,facade,lamp,flag,label}
}
const state={federal:false,w:15.24,rise:.157,count:32,pitch:.3375,landing:1.667,wall:-12.36,axis:-1.18,r:1.148,spacing:4.131}
const federal={federal:true,w:18.774,rise:.155,count:25,pitch:.331,landing:1.225,wall:-8.66,axis:-1.49,r:1.179,spacing:4.648}
function movement(q){
 const {w,count,rise,pitch,landing,wall,r,spacing,axis}=q
 const bottom=landing+count*pitch
 return {
   walk(u,v){
     if(v<wall-.17||v>bottom+pitch||abs(u)>w+.027&&v>landing||abs(u)>spacing*4.5+1.32)return
     if(v>bottom+.013)return .186
     return .186+min(count,max(1,ceil((bottom-v)/pitch)))*rise
   },
   block(x,z){
     if(z< -100||z>bottom+.4||abs(x)>56)return false
     if(CityGeo.contains(q.federal?pFederal:pCounty,x,z))return true
     if(z>bottom+.153||z<wall)return false
     const u=abs(x)
     if(z<wall+1.195&&u<spacing*4.5+1.063)return true
     if(q.federal&&z<-.214&&u>21.782&&u<28.878)return true
     if(!q.federal&&z>=landing&&z<bottom&&min(abs(u-1.21),abs(u-10.45))<.093)return true
     if(z>landing&&u>w-.16&&u<w+2.22)return true
     if(z<=landing&&u>spacing*4.5+1.06&&u<(q.federal?28.96:20.6))return true
     if(z<=landing&&u>spacing*4.5+1.06&&u<spacing*4.5+1.887)return true
     if(z<=landing&&abs(z-axis)<r+.193){
       for(let j=-4.5;j<=4.5;j++)if(hypot(x-j*spacing,z-axis)<r+.18)return true
     }
     if(!q.federal&&z<=landing&&u>spacing*4.5-r-.22&&u<spacing*4.5+r+.24)return true
     return false
   }
 }
}

function column(d,u,v,y,H,r){
 const {B,R,T,M,F,k,fin,near,mid,shaft:bone,capital:ivory}=d
 if(!mid){B(u,y+H*.5,v,r*1.84,H,r*1.84,bone);return}
 B(u,y+.221,v,2.263*r,.446,2.263*r,stone)
 B(u,y+H-.214,v,2.455*r,.422,2.455*r,ivory)
 const h=H-2.7
 if(!near){fin(u,v,y+.423,H-.89,r,bone);return}
 // Sections follow an entasis curve. Each flute has a recessed bed and
 // raised arrises so the shadows change naturally crossing the staircase.
 const n=24*5,verts=[],indices=[]
 for(let j=0;j<4;j++)for(let i=0;i<n;i++){
   const t=[0,.243,.7,1][j],a=i*2*PI/n
   const radius=r*(1-.111*t+.029*sin(t*PI))*[1,.968,.934,.934,.968][i%5]
   verts.push(u+radius*cos(a),y+.93+h*t,v+radius*sin(a))
   const A=j*n+i,C=A+n,D=j*n+(i+1)%n
   if(j<3)indices.push(A,C,D,D,C,D+n)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices)
 k.add(g,bone)
 for(let [a,t,rr] of [[.448,.16,1.178],[.597,.109,1.055],[.703,.194,1.112],[.881,.091,1.038],[H-1.86,.183,.971],[H-1.734,1.134,.916],[H-.654,.21,1.134]])
    fin(u,v,y+a,t,rr*r,a===.597?shade:ivory)
 for(let j=0;j<14;j++){
   const a=j*PI/7,c=cos(a),s=sin(a)
   B(u+r*.963*s,y+H-1.15,v+r*.963*c,.312,1.087,.194,stone,a,.426)
   B(u+r*1.181*s,y+H-.76,v+r*1.181*c,.316,.25,.324,ivory,a,.236)
 }
 for(let s of S)for(let t of S)B(u+s*r*.943,y+H-.603,v+t*r*.944,.429,.43,.426,bone,PI*.25,0,.364)
}
function relief(d,x,y,z,h,n,col){
 const {k,B,T,M,R,G}=d
 G(x,y,z,0,()=>{
   const s=n%2?1:-1
   const arc=sin(n*1.277)
   const robe=new T.CylinderGeometry(.127*h,.196*h,.593*h,8,1)
   k.add(robe,col,M.makeRotationZ(.071*arc).setPosition(0,.284*h,0))
   for(let j=-1;j<=1;j++)B(.062*j*h,.319*h,.157*h,.033*h,.567*h,.059*h,col,0,-.119,-.079*j)
   B(0,.639*h,0,.284*h,.341*h,.255*h,col,0,.19,.124*arc)
   R(0,.739*h,0,.041*arc*h,.937*h,0,.052*h,col,6)
   const face=new T.SphereGeometry(1,7,5)
   k.add(face,col,M.makeScale(.079*h,.095*h,.091*h).setPosition(.031*h*arc,.905*h,0))
   for(let arm of S){
    const a=arm*s>0?.744+.122*arc:.543-.116*arc
    R(arm*.106*h,.755*h,0,arm*.231*h,a*h,.072*h,.056*h,col,6)
    R(arm*.23*h,a*h,.072*h,arm*(.208+.071*arc)*h,(a+.128)*h,.157*h,.043*h,col,6)
   }
 })
}
function pediment(d,y){
 const {P,B,k,T,R,M,near,mid,shaft:bone,capital:ivory}=d
 const shape=new T.Shape();shape.moveTo(-21.31,0);shape.lineTo(21.31,0);shape.lineTo(0,6.18);shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:12.98,bevelEnabled:false})
 k.add(g,0xa4927e,M.makeTranslation(0,y,-12.48))
 for(let s of S){
   const a=-s*atan2(6.18,21.31)
   B(s*10.678,y+3.124,-5.758,22.47,.417,13.81,bone,0,0,a)
   B(s*10.689,y+3.427,-5.766,22.634,.219,13.923,ivory,0,0,a)
   if(near)for(let j=0;j<43;j++){
     const x=.27+j*.487
     B(s*x,y+5.672-x*.291,.783,.196,.34,.4,stone,0,0,a)
   }
 }
 if(near)for(let i=0;i<14;i++){
   const x=(i-6.5)*2.45,h=(5.63-abs(x)*.284)*.869
   relief(d,x,y+.237,.981,h,i,ivory)
 }
 for(let s of [0,-1,1]){
    const u=19.913*s,v=y+(s?1.312:6.864)
    B(u,v-.091,.002,1.735,.492,1.336,stone)
    if(near)relief(d,u,v+.138,.18,s?2.956:3.753,33+s,0xc4b5a1)
    else B(u,v+1.355,.18,.84,2.82,.774,stone)
 }
}
function stateEntrance(d,q,y,top){
 const {B,G,P,R,F,ashlar,lit,fin,near,mid,label}=d
 const {wall,spacing}=q
 if(!mid)return
 // Six high lights, three arched bronze thresholds and riveted vestibules
 // below the much smaller rectangular windows in the top of the loggia.
 G(0,y,wall,0,()=>{
   const grille=0x3c372d,bronzeBlack=0x322b21
   for(let i=-4;i<=4;i++){
     const x=i*spacing
     if(i%2===0&&abs(i)<3){
        const w=3.994,r=w*.5,base=5.362
        B(x,base*.5,.202,w+.164,base,.437,grille)
        const tris=near?22:12
        const poly=new d.T.Shape()
        poly.moveTo(x+r,base)
        for(let j=1;j<=tris;j++)poly.lineTo(x+r*cos(j*PI/tris),base+r*sin(j*PI/tris))
        poly.closePath()
        d.k.add(new d.T.ShapeGeometry(poly),bronzeBlack,new d.T.Matrix4().makeTranslation(0,0,.442))
        for(let j=0;j<tris;j++){
           const a=(j+.5)*PI/tris
           B(x+2.148*cos(a),base+2.148*sin(a),.318,.381,2.153*PI/tris-.011,.562,bone,0,0,a)
           if(near)B(x+1.939*cos(a),base+1.939*sin(a),.474,.084,1.953*PI/tris,.092,bronze,0,0,a)
        }
        B(x,base+2.106,.416,.473,.588,.584,stone)
        B(x,base+.056,.437,4.798,.178,.736,stone)
        for(let t of S){
           B(x+t*2.19,base*.5,.214,.44,base,.656,ashlar)
           B(x+t*2.203,.357,.309,.587,.756,.781,bone)
           B(x+t*2.202,base-.198,.38,.566,.193,.868,stone)
           B(x+t*1.852,2.633,.49,.109,5.236,.188,bronze)
           B(x+t*.719,1.548,.54,1.396,3.077,.114,bronze)
           d.pane(x+t*.719,1.922,.609,1.164,1.875)
           B(x+t*.719,.496,.606,1.173,.727,.094,bronzeBlack)
           B(x+t*.719,.506,.663,1.026,.576,.063,grille)
           fin(x+t*.163,.759,.958,.909,.031,gold)
           if(near){
              B(x+t*.719,.158,.705,1.179,.117,.031,bronze)
              for(let j=0;j<5;j++)B(x+t*(.236+.245*j),1.93,.624,.042,1.926,.075,bronze)
              for(let j=0;j<3;j++)B(x+t*.719,1.392+j*.529,.624,1.223,.042,.072,bronze)
           }
        }
        B(x,3.181,.58,3.067,.256,.214,bronzeBlack)
        if(near)label(i===0?'ENTRANCE':'60     CENTRE     STREET',x,3.183,.698,1.788,.21,'#d8bc87')
        if(near)for(let j=-5;j<=5;j++){
          const r=j*.318,H=5.269+sqrt(3.627-r*r)
          B(x+r,(H+3.378)*.5,.498,.045,H-3.378,.09,bronze)
          for(let m=0;m<5;m++)B(x+r,3.52+m*.342,.563,.157,.143,.083,bronze,0,0,PI/4)
        }
        if(near)for(let j=-4;j<=4;j++){
          const a=PI*(j+5)/10
          R(x,base,.548,x+1.89*cos(a),base+1.89*sin(a),.548,.023,bronze,5)
        }
        if(near)G(x,0,3.406,0,()=>{
           fin(0,0,5.857,top-y-5.899,.031,bronze)
           fin(0,0,5.694,.182,.416,dark)
           fin(0,0,4.671,1.033,.329,lit)
           d.k.night?.light(0,5.168,0,0xffda9d,1.379,'globe')
           for(let j=0;j<8;j++)fin(.317*sin(j*PI/4),.317*cos(j*PI/4),4.62,1.182,.03,bronzeBlack)
           fin(0,0,4.52,.178,.399,dark)
           fin(0,0,4.308,.312,.156,bronze)
        })
     }
     if(i===0)continue
     const u=x-.201*Math.sign(i)
     B(u,13.648,.102,2.006,3.555,.192,stone)
     d.pane(u,13.648,.219,1.688,3.234)
     if(near){
       B(u,11.852,.106,2.217,.166,.477,bone)
       for(let n=-1;n<=1;n++)B(u+n*.396,13.648,.249,.03,3.264,.056,bronzeBlack)
       for(let n=-1;n<=1;n++)B(u,13.642+n*.827,.244,1.701,.047,.071,bronzeBlack)
     }
   }
   if(near){
     for(let s of S){
       B(s*3.465,2.356,.166,.797,1.16,.12,bronze)
       B(s*3.465,2.356,.236,.718,1.081,.076,bronzeBlack)
       label('NEW YORK',s*3.465,2.68,.284,.549,.095,'#dbc187')
       label('COUNTY',s*3.465,2.531,.284,.441,.092,'#dbc187')
       for(let j=0;j<6;j++)P(s*3.465,2.362-j*.07,.281,.51-(j%3)*.029,.023,0xb39b71)
     }
     for(let n=0;n<5;n++)B(0,8.617+n*.131,.082+.018*n,39.11,.097,.197+.074*n,n%2?bone:stone)
   }
 })
}
function portico(d,q){
 const {B,G,R,F,P,near,mid,ashlar,T,k,M,lamp,label,lit,fin}=d
 const {w,count,rise,pitch,landing,wall,axis,r,spacing,federal:f}=q
 const y=.186+count*rise,bottom=landing+count*pitch,H=f?20.883:19.384
 const top=y+H,width=f?57.875:42.674
 const face=f?.249:.973
 // The landing has one recessed uplight per front column. Sample its
 // grazing light on the flutes, then the much softer return off the
 // cornice. Use the same two tones and shader for both courthouses.
 const cache=d.a[f?'federalPortico':'statePortico']??={}
 const marble=c=>k.night?(cache[c]??=k.night.wash(k.mat(c).clone(),'Foley portico',`
    float h=nxStone.y-courtBay.x,cap=h-courtBay.y;
    float axis=abs(fract(nxStone.x/courtBay.z)-.5)*courtBay.z;
    float beam=1.-smoothstep(.103,1.253+.056*h,axis);
    float face=.626+.389*nxNormal.z+.165*nxNormal.x;
    float reach=1.-smoothstep(.21,7.,courtBay.w-nxStone.z);
    float foot=(.092+.224*beam)/(1.+.154*max(.0,h-1.19));
    float reflected=.123/(1.+.174*abs(cap-1.23));
    float reliefLight=cap<.0?foot+.789*reflected:reflected*(.861+.325*beam);
    nxLamp=diffuseColor.rgb*vec3(1.,.812,.612)*reliefLight*reach*face;
 `,s=>{
    s.uniforms.courtBay={value:new T.Vector4(y,H,spacing,axis)}
    s.fragmentShader='uniform vec4 courtBay;\n'+s.fragmentShader
 })):c
 d.shaft=marble(bone);d.capital=marble(ivory)
 if(mid)B(0,-.162,bottom+pitch*.49,w*2,.696,pitch*1.03,stone)
 B(0,(y-2.18)/2,(landing+wall)/2,width-.519,y+2.18,landing-wall,ashlar)
 B(0,y-.094,(landing+wall)*.5,width-.394,.188,landing-wall+.185,bone)
 if(near){
   if(!f){
     // Paired slope rails straddle the central walking aisle.
     for(let side of S)for(let n=0;n<2;n++){
       const x=side*(1.21+n*9.24),b=bottom-.17
       for(let y0 of [.52,.964])R(x,y+y0,landing,x,.186+y0,b,.037,dark,6)
       for(let i=0;i<=5;i++){
         const z=landing+i*(b-landing)/5,h=y-(y-.186)*i/5
         fin(x,z,h-.154,1.148,.036,dark)
       }
     }
   }
   for(let j=0;j<count;j++){
     const z=bottom-(j+.5)*pitch,h=.186+rise*(j+1)
     B(0,h*.5-.53,z,w*2,h+1.06,pitch+.0008,j%4===1?stone:0xc8c0b6)
     B(0,h-.058,z+pitch*.5,w*2,.048,.016,0x9f9588)
     for(let i=-4;i<=4;i++)B((i+(j%2)*.46)*w*.206,h+.002,z,.012,.004,pitch-.002,shade)
   }
 }else B(0,(y+.186)*.5-.235,(bottom+landing)/2,w*2,.451,hypot(bottom-landing,y-.186),stone,0,atan2(y-.186,bottom-landing))
 for(let s of S){
    const x=(w+1.06)*s,L=bottom-landing
    B(x,(y-1.771)/2,(bottom+landing)*.5,2.12,y+1.771,L,ashlar)
    B(x,y+.302,(bottom+landing)*.5,2.332,.629,L+.181,bone)
    B(x,y+.712,(bottom+landing)*.5,2.513,.214,L+.304,stone)
    B(x,y+.672,bottom-.87,2.45,1.637,2.286,ashlar)
    if(f)B(x,y+2.018,bottom-.87,2.617,1.126,2.587,bone)
    else lamp(x,bottom-.86,y+1.511)
    if(near){
      for(let j=0;j<4;j++){
       const d0=(.05+.29*j)*L,t=landing+d0,yy=y+.975-d0*rise/pitch
       fin(s*(w-.234),t,yy-1.137,1.16,.039,bronze)
      }
      R(s*(w-.234),y+1.04,landing,s*(w-.234),1.226,bottom,.054,bronze,8)
    }
 }
 for(let i=0;i<10;i++){
   const u=(i-4.5)*spacing,z=axis+1.175*r+.237
   column(d,u,axis,y,H,r)
   if(mid&&i>0&&i<9){
     if(near){
       fin(u,z,y,.015,.182,bronze)
       fin(u,z,y+.015,.007,.134,lit)
     }
     k.night?.light(u,y+.17,z,0xffdfb5,.249,'wash')
   }
 }
 if(!f)for(let i=1;i<=3;i++)for(let s of S)column(d,s*4.5*spacing,axis-i*3.283,y,H,r)
 for(let [offset,h,dep,c] of [[.22,.43,.27,ivory],[.73,.583,.341,bone],[1.368,.774,.421,stone],[2.156,.803,.608,bone],[2.832,.614,.9,ivory],[3.297,.32,1.188,bone]]){
   B(0,top+offset,(face+wall)/2,width+dep,h,face-wall+dep,c===ivory?d.capital:c===bone?d.shaft:c)
 }
 const lineY=top+1.786
 if(!f){
    // Washington's dedication as it appears on the portico.
    B(0,lineY,1.302,38.93,1.317,.238,d.capital)
    label('THE TRUE ADMINISTRATION OF JUSTICE IS THE FIRMEST PILLAR OF GOOD GOVERNMENT',0,lineY+.055,1.444,36.854,.701)
    pediment(d,top+3.534)
 }else{
    label('UNITED STATES COURT HOUSE',0,lineY+.141,.735,22.636,.787)
    B(0,top+4.16,-3.69,width,1.522,8.586,bone)
    for(let t of S)for(let j of [0,1]){
       const u=t*(23.24+j*3.62)
       R(u,top+1.711,.51,u,top+1.711,.75,.91,shade,20)
       if(near)F(u,top+1.76,.815,.388,.595,.136,bone)
    }
 }
 if(!mid)return
 if(!f)stateEntrance(d,q,y,top)
 // Broad bronze casements, grille transoms and paired doors behind the colonnade.
 if(f)for(let i=0;i<9;i++){
   const x=(i-4)*spacing
   const door=i===2||i===4||i===6
   B(x,y+H*.5,wall+.193,spacing*.79,H-.845,.457,ashlar)
   for(let j=0;j<3;j++){
    const yy=y+3.474+j*5.94
    B(x,yy,wall+.446,2.621,5.239,.134,bronze)
    d.pane(x,yy,wall+.572,2.383,4.982)
    if(near){
     for(let t of [-1,0,1]){
      B(x+t*.619,yy,wall+.602,.061,5.002,.063,bronze)
      B(x,yy+1.228*t,wall+.62,2.432,.067,.059,bronze)
     }
     B(x,yy+2.66,wall+.516,2.97,.236,.541,bone)
    }
   }
   if(door){
     k.night?.light(x,y+3.114,wall+1.431,0xffdab1,.663,'store')
     B(x,y+1.934,wall+.683,2.561,3.873,.27,bronze)
     for(let s of S){
       B(x+s*.586,y+1.935,wall+.866,1.097,3.61,.16,dark)
       d.pane(x+s*.586,y+2.39,wall+.994,.849,1.959)
       B(x+s*.586,y+.731,wall+.972,.821,.746,.07,bronze)
       fin(x+s*.148,wall+1.034,y+.921,.878,.031,gold)
     }
     if(near)label(i===4?'ENTRANCE':'COURT',x,y+4.161,wall+.78,1.893,.395,'#e6c178')
   }
 }
 if(near){
   const n=round(width/.508)
   for(let i=0;i<n;i++)B(width*((i+.5)/n-.5),top+2.574,face+.493,.213,.297,.391,ivory)
   for(let j=0;j<4;j++)for(let i=0;i<10;i++){
     const z=face+(wall-face)*(j+.5)/4,x=(i-4.5)*spacing
     B(x,top-.079,z,spacing-.3,.183,2.279,stone)
     B(x,top-.194,z,spacing-.86,.139,1.927,bone)
     if(j===2&&i%2===1){
       fin(x,z,top-1.322,1.276,.039,bronze);F(x,top-1.573,z,.258,.369,.259,lit)
     }
   }
 }
}


function county(d){
 const {B,P,R,G,k,T,M,facade,faces,fill,near,mid,flag,ashlar,band}=d
 const phase=k.phases||(fn=>fn())
 const inner=pCounty.map(([x,z])=>[x*.694,(z+55.8)*.694-55.8]).reverse()
 faces(pCounty,(w,i)=>{
   if(i===0)P(0,12.6,0,w,33.2,ashlar)
   else facade(w,6,-4,29.2,11,ashlar,true)
   if(mid){
    if(i!==0){band(w,4.665,.651,.764,bone);band(w,25.169,.519,.383,ivory)}
    band(w,28.726,.274,.668,ivory)
   }
 })
 fill(pCounty,29.2,roof,[inner]);fill(inner,2,stone)
 faces(inner,w=>P(0,15.6,0,w,27.2,mid?d.skin('bands'):stone))
 // Six open courts, a spoke for each angle of Guy Lowell's hexagon.
 phase(()=>G(0,0,-55.8,0,()=>{
   for(let i=0;i<6;i++)G(0,0,0,(i+.5)*PI/3,()=>{
      d.volume(0,24,6.282,19,1.8,29.234,mid?'bands':stone)
   })
   const drum=(y,h,r,top,col)=>k.add(new T.CylinderGeometry(top,r,h,mid?48:20),col,M.makeTranslation(0,y+h*.5,0))
   drum(1.92,30.2,17.31,17.31,stone)
   drum(31.916,.648,17.87,17.87,bone)
   drum(32.505,3.381,17.627,9.41,patina)
   drum(35.845,1.667,9.501,9.501,green)
   drum(37.471,1.849,9.731,4.443,patina)
   drum(39.29,.366,4.596,4.596,green)
   drum(39.609,.637,4.37,.104,glass)
   if(mid)for(let i=0;i<32;i++)G(0,0,0,i*PI/16,()=>{
      B(0,30.582,17.304,1.573,2.014,.242,glass)
      R(0,32.61,17.627,0,35.961,9.4,.059,green,5)
      R(0,37.559,9.74,0,39.35,4.44,.042,green,5)
   })
 }))
 phase(()=>portico(d,state))
 phase(()=>flag(-19.274,-16.88,29.1,13.763))
}
function marshal(d){
 const {B,P,R,G,T,k,M,facade,faces,fill,fin,near,mid,flag,ashlar,band}=d
 const phase=k.phases||(fn=>fn())
 const courts=[
   [[-20.8,-14],[-29,-14],[-33.8,-37],[-20.8,-39]],
   [[19,-14],[18.5,-28],[33.56,-27.65],[28.83,-14]],
   [[-21,-48],[-14.1,-71.13],[-35.23,-76.13],[-42.91,-69],[-37.5,-48]]
 ]
 faces(pFederal,(w,i)=>{
   if(i===0)P(0,13.179,0,w,34.36,ashlar)
   else if(w>10)facade(w,6,-4,30.359,round(w/4.097),ashlar,true)
   else{
     P(0,13.179,0,w,34.36,ashlar)
     if(w>4)P(0,15.44,.049,2.003,23.45,d.skin('bands'))
   }
   if(mid){band(w,4.241,.664,.71,bone);band(w,26.201,.519,.529,ivory);band(w,29.754,.766,.673,stone)}
 })
 fill(pFederal,30.359,roof,courts)
 for(const p of courts){
   fill(p,4.1,shade)
   faces(p,w=>P(0,17.23,0,w,26.26,d.skin('bands')))
 }
 for(let s of S){
    const x=s*25.429
    B(x,14.431,-4.518,6.879,21.226,8.434,ashlar)
    if(mid){
      for(let i=0;i<4;i++)d.pane(x,7.827+i*4.659,-.171,3.193,3.584)
      flag(x,-4.981,30.137,11.644)
      B(x,4.943,-4.553,6.94,1.879,8.79,bone)
    }
 }
 phase(()=>portico(d,federal))
 phase(()=>G(-1.234,0,-25.01,0,()=>{
   const perimeter=(w,fn)=>{for(let i=0;i<4;i++)G(0,0,0,i*Q,()=>G(0,0,w*.5,0,fn))}
   perimeter(31.667,()=>{
     facade(31.667,24,30.246,130.88,9,ashlar,true)
     for(let y of [36.728,122.841,128.392,129.609])band(31.67,y,.519,.625,bone)
     if(mid)for(let i of S)B(i*15.17,80.58,.279,1.374,99.326,.734,bone)
   })
   B(0,131.365,0,33.321,1.099,33.321,stone)
   B(0,131.958,0,33.595,.515,33.595,ivory)
   perimeter(27.6,()=>{
     P(0,140.367,0,27.602,16.521,stone)
     for(let j=-3;j<=3;j++){
       const x=j*3.716
       P(x,139.988,.112,2.427,11.213,d.skin('black'))
       if(mid){
         B(x-1.771,140.156,.339,.648,14.22,.816,bone)
         B(x,144.126,.275,2.637,.192,.62,stone)
         fin(x,2.227,132.156,1.812,.462,stone)
         k.add(new T.CylinderGeometry(.61,.372,.939,8),bone,M.makeTranslation(x,134.1,2.227))
       }
     }
     band(27.6,146.918,.646,1.255,ivory);band(27.6,148.085,.896,1.558,bone)
   })
   // Four uplights on each parapet pick up the hip and its copper ribs.
   const roofTile=k.mat(0xc1954a,.52,.38)
   const tile=k.night?(k.shared.foley.marshalTile??=k.night.wash(roofTile.clone(),'Foley gilded hip',`
      bool cap=nxStone.y>172.;
      float t=clamp(cap?(nxStone.y-174.076)/3.742:(nxStone.y-148.521)/18.457,.0,1.);
      float side=min(abs(nxStone.x),abs(nxStone.z));
      float course=side/max(.23,cap?mix(3.83,.135,t):mix(14.2,3.456,t));
      float beam=.5-.5*cos(12.56637*course);
      float turn=dot(nxNormal,vec3(.249,.156,.155));
      float wash=(.196+.114*beam*(1.-t)+.048*t)*(1.-.62*t);
      nxLamp=vec3(1.,.625,.263)*wash*(1.+turn)*(cap?1.426:1.);
   `)):roofTile
   const hip=(y,h,a,b)=>k.add(new T.CylinderGeometry(b/Math.SQRT2,a/Math.SQRT2,h,4,1,false,PI/4),tile,M.makeTranslation(0,y+h*.5,0))
   hip(148.521,18.457,28.4,6.912)
   if(mid)for(let j=0;j<4;j++)G(0,0,0,j*Q,()=>{
      for(let i=-8;i<=8;i++)R(i*1.77,148.64,14.212,i*.431,166.951,3.529,.073,gold,5)
      B(0,153.145,11.574,3.448,2.06,.301,bronze,0,-.526)
   })
   B(0,167.214,0,7.74,.714,7.74,bone)
   for(let x of [-2.75,0,2.75])for(let z of [-2.75,0,2.75])if(x||z)fin(x,z,167.469,6.251,.473,bone)
   B(0,173.74,0,7.679,.715,7.679,ivory)
   hip(174.076,3.742,7.66,.27);fin(0,0,177.79,2,.237,gold)
 }))
}


function plaza(d){
 const {B,R,T,k,M,mid,near,G,a,rnd}=d
 const n=mid?96:32
 const slab=(r,y,h,c)=>R(0,y-h,0,0,y,0,r,c,n)
 const basalt=k.mat(0x26272c,.22,.29)
 // End the stone pass before the fountain consumes the rest of rnd.
 // Keep this canvas private until every row has been written.
 if(mid&&!a.pavers){
   const phase=k.phases||(fn=>fn())
   const map=d.pixels(768,768,(c,w,h)=>{
     c.fillStyle='#908880';c.fillRect(0,0,w,h)
     const pitch=w/33,sh=h/38
     for(let start=-2;start<=34;start+=8)phase(function paverCourses(){
       for(let i=start;i<Math.min(start+8,35);i++)for(let j=-2;j<=40;j++){
         const y=j*sh+sh*.5*(i%2),x=i*pitch,t=round(169+38*rnd())
         c.beginPath()
         for(let u=0;u<6;u++)c.lineTo(x+pitch*.65*cos(u*PI/3),y+sh*.56*sin(u*PI/3))
         c.closePath();c.fillStyle='rgb('+t+','+(t-6)+','+(t-13)+')';c.fill()
       }
     })
     phase(function pits(){
       const image=c.getImageData(0,0,w,h),p=image.data,span=4*w*48
       for(let start=0;start<p.length;start+=span)phase(function paverGrain(){
         for(let i=start;i<start+span;i+=4){
           const v=(rnd()-.5)*29
           p[i]+=v;p[i+1]+=v;p[i+2]+=v
         }
         if(start+span===p.length)c.putImageData(image,0,0)
       })
     })
   })
   phase(function fountain(){
     a.pavers=new T.MeshStandardMaterial({roughness:.811,map})
     plaza(d)
   })
   return
 }
 slab(13.49,.226,1.027,stone)
 if(mid){
   const mat=a.pavers
   const ring=(r1,r2,y,c)=>k.add(new T.RingGeometry(r1,r2,n),c,M.makeRotationX(-Q).setPosition(0,y,0))
   ring(7.1,13.486,.232,mat)
   // Spread onto the sloping grass without bridging across Centre Street.
   const apron=new T.RingGeometry(13.45,20.6,n,6),pts=apron.attributes.position
   for(let i=0;i<pts.count;i++){
      const x=pts.getX(i),z=-pts.getY(i),r=hypot(x,z),f=(r-13.45)/7.15
      const w=1-f*.235*max(0,x/r),u=x*w
      pts.setXYZ(i,u,-z,(1-f)*.226+f*(d.gr(u,z)+.026))
   }
   apron.computeVertexNormals()
   k.add(apron,mat,M.makeRotationX(-Q))
   const curb=new T.CylinderGeometry(20.596,20.596,1,n,1,true),pos=curb.attributes.position
   for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),z=pos.getZ(i),u=x*(1-.235*max(0,x/20.596))
     pos.setXYZ(i,u,d.gr(u,z)+pos.getY(i)-.475,z)
   }
   curb.computeVertexNormals();k.add(curb,stone)
   for(let r of [8.69,9.12,11.91,13.16])ring(r,r+.131,.241,slate)
   for(let i=0;i<24;i++)G(0,0,0,i*PI/12,()=>{
     d.fill([[-.438,8.29],[.438,8.29],[0,13.379]],.246,slate)
     if(i%6!==0){
       for(let u of [0,1,2])G(0,0,0,(u-1)*.087,()=>{
         B(0,.426,12.24,1.041,.389,.774,slate)
         B(0,.661,12.24,1.073,.106,.831,0x353a3e)
       })
     }else if(near){
       R(0,.239,10.611,0,.26,10.611,.831,bronze,48)
       R(0,.256,10.611,0,.27,10.611,.748,green,48)
       for(let t=0;t<12;t++)B(.633*sin(t*PI/6),.274,10.611+.633*cos(t*PI/6),.129,.015,.074,gold,t*PI/6)
     }
   })
 }
 slab(7.756,.781,.576,0x353338)
 slab(7.332,.786,.289,basalt)
 const wave=L.civicPark?.pool?.(k)||(a.pool||=k.mat(0x668386,.136,.36))
 const spray=k.mat(0xd4eff1,.211,.214)
 const water=new T.CircleGeometry(7.232,n,0,2*PI)
 k.add(water,wave,M.makeRotationX(-Q).setPosition(0,.81,0))
 slab(3.41,1.273,.582,basalt)
 if(mid){
   for(let i=0;i<36;i++)G(0,0,0,i*PI/18,()=>{
     const jet=(i%3!==1),Z=jet?6.701:5.735,H=jet?2.237:1.168
     const strip=new T.QuadraticBezierCurve3(new T.Vector3(0,.799,Z),new T.Vector3(0,.814+H*2,Z-.992),new T.Vector3(0,1.044,3.295))
     k.add(new T.TubeGeometry(strip,near?16:6,.034,near?5:3),spray)
     if(near){
       d.fin(0,Z,.756,.154,.092,bronze)
       for(let j=0;j<14;j++){
          const t=rnd(),p=strip.getPoint(t),q=.212*t
          k.add(new T.OctahedronGeometry(.014+.019*rnd()),spray,M.makeTranslation((rnd()-.5)*q,p.y-q*rnd(),p.z+q*rnd()))
       }
     }
   })
   if(near){
     const g=new T.RingGeometry(3.428,7.19,112,16),p=g.attributes.position
     for(let i=0;i<p.count;i++){
       const r=hypot(p.getX(i),p.getY(i))
       p.setZ(i,.022*sin(29*r)+rnd()*.027)
     }
     g.computeVertexNormals()
     k.add(g,wave,M.makeRotationX(-Q).setPosition(0,.853,0))
   }
 }
 if(mid){
   const garden=window.Downtown?.gardenAssets(k)
   for(let j=0;j<60;j++)G(0,0,0,j*PI/30,()=>{
      B(0,.749,7.547,.77,.081,.441,j%3?0x35383b:0x27282a)
      if(near){
         B(0,.541,7.722,.766,.372,.091,j%2?0x363739:0x333637)
         B(0,.314,7.746,.773,.088,.064,0x57585b)
      }
   })
   if(garden&&near)for(let t of [-1,1]){
      // Two curved beds to the west, leaving the four main routes free.
      for(let j=0;j<11;j++)G(0,0,0,-Q+t*(.369+j*.082),()=>{
         const offset=.369+j*.082
         const y=d.gr(-21.349*cos(offset),t*21.349*sin(offset))
         B(0,y+.051,21.549,1.812,.591,1.78,stone)
         B(0,y+.358,21.549,1.796,.062,1.449,0x47392a)
         for(let m=0;m<7;m++){
            const p=(m%3-1)*.642
            d.P(p,y+.685+rnd()*.19,21.042+rnd()*.936,1.403,1.293,m%2?garden.leaves:garden.dark,rnd()*PI,rnd()*.65-.243,rnd()*.42-.18)
         }
         for(let s of S)B(0,y+.402,21.549+s*.824,1.835,.122,.126,bone)
      })
      for(let angle of [.48,1.033]){
         const a=-Q+t*angle,x=20.373*sin(a),z=20.373*cos(a)
         d.lamp(x,z,d.gr(x,z))
      }
   }
 }
 // Interpret the silhouettes of canoe, antelope and sail in polished black stone.
 G(0,0,0,-.514,()=>{
   const shard=(xy,z,thick)=>{
     const shape=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)))
     const g=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:near,bevelSegments:1,bevelSize:.035,bevelThickness:.039})
     k.add(g,basalt,M.makeTranslation(0,0,z-thick*.5))
   }
   shard([[-4.966,5.392],[-2.241,3.524],[.646,2.741],[2.514,3.275],[4.934,4.66],[3.345,2.221],[1.022,1.484],[-1.535,1.36],[-3.852,2.909]],0,2.033)
   shard([[-1.407,1.261],[1.769,1.286],[.64,9.12],[-.352,10.463],[-1.233,7.595]],0,1.5)
   shard([[.207,3.4],[1.44,9.14],[1.245,12.735],[.612,15.424],[.061,12.693],[-.191,7.9]],.519,.768)
   shard([[.329,4.51],[-.116,10.44],[-1.823,15.83],[-1.437,10.71],[-2.394,7.397],[-2.993,6.217],[-1.647,6.549]],-.524,1.084)
   shard([[.391,6.777],[2.216,8.173],[3.269,10.2],[2.25,6.434],[.464,4.767]],-.479,.879)
 })
}


function worth(d){
 const {B,G,R,mid,near,flag,faces,fill,band,facade,volume,ashlar,entrance,plant}=d
 const health=[[-69.9,26.97],[-7.43,26.97],[-7.43,-27.02],[-69.9,-27.02]]
 const leff=[[21.578,26.25],[141.3,26.25],[141.3,7.5],[114.43,-24.85],[21.578,-24.85]]
 for(let [p,h,n] of [[health,31.2,8],[leff,43.61,10]]){
   const c=p===health
   const courts=c?[]:[43.76,84.317].map(x=>[[x,14],[x,-14],[x+19,-14],[x+19,14]])
   faces(p,(w,i)=>{
     const side=c?i===1:i===4
     const front=i===0||side
     facade(w,n,-3.66,h,round(w/3.981),c?ashlar:sand,true)
     if(!mid)return
     band(w,6.031,.745,.738,bone);band(w,h-4.324,.415,.75,ivory)
     if(front){
       const width=c?12.95:16.262
       B(0,2.372,.694,width,11.518,1.043,ashlar)
       entrance(0,1.23,0,width-3.785,c?'DEPARTMENT OF HEALTH':side?'80 CENTRE STREET':'LOUIS J. LEFKOWITZ BUILDING',bronze)
       for(let s of S){
         B(s*(width*.5-.719),2.036,1.23,1.381,11.617,.805,bone)
         if(near)R(s*(width*.5-.719),7.016,1.622,s*(width*.5-.719),7.016,1.713,.501,bronze,16)
       }
       B(0,8.077,1.09,width+.248,.631,1.244,ivory)
     }
   })
   fill(p,h,roof,courts)
   for(let hole of courts){
     fill(hole,8,roof)
     faces(hole,w=>d.P(0,25.803,0,w,35.62,d.skin('bands')))
   }
 }
 volume(-38.76,0,55,47,31.13,39.49,'bands')
 volume(-38.79,0,48.43,39.119,39.389,43.48,'bands')
 plant(-39.2,8.57,18.357,13.72,43.43,11.29,stone)
 plant(90.2,20,25.1,8.75,43.516,2.81,shade)
 flag(-9.5,.025,31.11,11.399);flag(24.319,-1.001,43.52,11.09)
}
function javits(d){
 const {B,G,R,P,mid,near,faces,fill,volume,entrance,flag,plant,gr}=d
 for(let [x,z,w,v,y] of [[-3.98,-2.69,31.98,92.147,164],[-33.283,-2.917,26.676,73.436,177.49]]){
   volume(x,z,w,v,-5,9.351,'black')
   volume(x,z,w+.55,v+.615,9.305,y-4.03,'plate')
   plant(x,z,w+.593,v+.666,y-4.09,4.131,stone)
   if(mid)G(x,0,z,0,()=>faces([[-w/2,v/2],[w/2,v/2],[w/2,-v/2],[-w/2,-v/2]],a=>{
     const n=round(a/2.341)
     for(let i=0;i<=n;i++){
       const u=(i/n-.5)*a
       B(u,(y+5.321)*.5,.425,.439,y-13.162,.486,ivory)
       if(i%3===0)B(u,2.01,.58,.82,15.197,.944,bone)
     }
     for(let j=9.6;j<y-4.21;j+=4.69)B(0,j,.441,a+.326,.631,.174,stone)
   }))
 }
 for(let j of S)volume(-56.47,-2.531+22.91*j,6.841,30.1,-4,72.935,'steel')
 volume(-62.244,-3.16,5.68,15.816,-4,47.739,'plate')
 volume(-49.868,12.811,7.067,14.993,-4,41.949,'black')
 volume(49.427,36.905,49.56,37.67,-4,33.161,'black')
 volume(18.27,22.64,13.106,4.246,-4,15.216,'plate')
 volume(81.403,31.94,14.248,6.321,-4,10.48,stone)
 volume(83.98,40.269,9.021,10.827,-4,9.18,'black')
 if(mid){
  G(49.427,0,36.905,0,()=>faces([[-24.78,18.835],[24.78,18.835],[24.78,-18.835],[-24.78,-18.835]],w=>{
    for(let i=0;i<=6;i++)B((i/6-.5)*w,14.554,.253,.78,37.243,1.026,stone)
    B(0,32.579,.117,w+.903,1.301,.964,bone)
  }))
  entrance(88.522,40.312,Q,9.21,'COURT OF INTERNATIONAL TRADE',bronze)
  entrance(13.17,-2.3,Q,22.611,'26 FEDERAL PLAZA',steel,7.64)
  flag(22.4,-18.144,gr(22.4,-18.144),19.03)
  for(let i=0;i<6;i++){
    const x=28.765+6.21*i,z=-12.27+sin(i*.97)*7.076
    const y=gr(x,z)
    R(x,y-.79,z,x,y+.547,z,2.791,stone,24)
    R(x,y+.545,z,x,y+.611,z,2.618,0x707846,24)
    if(near)for(let j=0;j<10;j++){
       const a=.628319*j
       B(x+2.765*sin(a),y+.578,z+2.765*cos(a),1.685,.107,.44,slate,a)
    }
  }
 }
}
function moynihan(d){
 const {B,P,R,G,mid,near,entrance,volume,plant,flag,faces,band}=d
 volume(-3.31,-18.425,28.1,57.493,-4,50.59,'bands')
 volume(-2.43,25.892,56.64,31.67,-4,128.421,'black')
 volume(-1.953,25.847,51.924,29.51,128.348,135.812,'plate')
 volume(18.987,44.061,19.603,4.225,-4,21.3,'steel')
 for(let s of S)for(let t of S)plant(-1.948+21.785*s,25.87+t*11.197,7.682,6.933,135.77,4.419,sand)
 const outline=[]
 for(let i=0;i<=12;i++){
   const t=PI*i/12
   outline.push([-22.078-12.621*sin(t),25.91+12.97*cos(t)])
 }
 faces(outline,(w,i)=>{
   if(i===12)return
   P(0,26.74,0,w,61.46,d.skin('plate'))
   if(mid)B(-w/2,26.767,.065,.49,61.55,.48,sand)
 })
 d.fill(outline,57.47,slate)
 G(-2.43,0,25.892,0,()=>faces([[-28.32,15.835],[28.32,15.835],[28.32,-15.835],[-28.32,-15.835]],(w,i)=>{
   for(let t of S)B(t*(w*.5-1.729),62.494,.307,3.423,131.823,.988,sand)
   for(let h of [54.464,60.8,118.191,127.516])band(w,h,1.87,1.01,bone)
   if(mid){
     const n=i%2?8:14
     for(let j=1;j<n;j++)B((j/n-.5)*w,62.216,.126,.788,131.433,.821,sand)
     for(let y=10.39;y<122;y+=4.163)B(0,y,.131,w,.932,.32,0xaa9583)
   }
 }))
 entrance(-7.137,42.327,0,21.41,'DANIEL PATRICK MOYNIHAN COURTHOUSE',bronze)
 flag(-21.98,40.178,128.2,11.474)
}
site('countyCourt',[1085748],-74.00213013829784,40.71441788835038,105.78474256979429,100,197,43,county,movement(state))
site('marshall',[1001677],-74.002696729997,40.713893961814755,144.80316841820334,110,180,179.8,marshal,movement(federal))
site('foley',[],-74.00288694236549,40.714442814349034,32.595113819782924,60,65,16,plaza,{phased:true,phaseMid:true,
 block:(x,z)=>{
    const r=hypot(x,z)
    if(r<7.78)return true
    if(x>0||r<20.609||r>22.478)return false
    const a=atan2(abs(z),-x)
    return a>.331&&a<1.228
 },
 init(k,b){
    const base=k.height?.(b.x,b.z)||0
    this.apron=(x,z,f)=>.226+f*((k.height?.(b.x+x,b.z+z)||0)-base-.2)
 },
 walk(x,z){
    if(abs(x)>20.6||abs(z)>20.6)return
    const r=hypot(x,z)
    if(r<=13.484)return r>11.77&&r<12.677&&abs(x)>1.619&&abs(z)>1.619?.713:.234
    if(r>20.6||!this.apron)return
    let f=(r-13.45)/7.15
    if(x>0){
      // Match the paving's narrower profile along Centre Street.
      let lo=f,hi=1
      for(let j=0;j<8;j++){
         const mid=(lo+hi)/2,a=13.45+7.15*mid,u=sqrt(a*a-z*z)
         if(u*(1-.235*mid*u/a)<x)lo=mid
         else hi=mid
      }
      f=hi
      if(f===1)return
    }
    return this.apron(x,z,f)
 }
})
site('moynihanCourt',[1087763],-74.00069834432989,40.713771994615925,32.595113819782924,77,103,140.2,moynihan)
site('worthCourts',[1001831,1001830],-74.00194598934992,40.71549616148614,32.0221560246521,286,60,54.8,worth)
site('federalPlaza',[1001674,1079223],-74.00404569915332,40.715370158321846,32.88159271734833,180,122,182,javits)
})()

