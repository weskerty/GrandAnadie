// Civil and criminal courts, Collect Pond, Engine Co 31, Chung Pak and Columbus Park.
// East-West points are measured in the same survey frame as Foley Square.
;(()=>{
'use strict'
const L=window.Landmarks||={},S=[-1,1],{PI,abs,sin,cos,hypot,min,max,atan2,ceil,round}=Math,Q=PI/2,
 X=355.1850895126359,Z=767.127969673402,north=32.595113819782924,
 bone=0xe0d8cb,white=0xf5efdf,stone=0xbcb5aa,gray=0x857b6e,roof=0x635e57,black=0x202326,coal=0x31363a,iron=0x424847,
 steel=0xb7b5aa,slate=0x4a5156,bronze=0x7b5838,brass=0xd1a451,wood=0x804728,red=0xa12221,pine=0x195447,blue=0x27445a,
 gold=0xffc54f,brick=0x8e4935,bread=0xd48a35,glass=0x34454b
function site(name,ids,lon,lat,w,depth,h,model,opt={},stones){
 const bins=ids.map(String)
 L[name]={bins,absoluteY:true,north,lon,lat,w,depth,h,...opt,
   phased:!!stones,phaseMid:!!stones,
   build(k,b,lod=0){k.group(X,0,Z,0,()=>{
     const d=tools(k,b,lod)
     if(stones&&d.mid&&k.isStaging())for(const type of stones)d.tiles(type,true)
     model(d)
     // Other blocks may already use this live sheet. Group new names
     // into a single version change after all the building fronts.
     k.phases(function publishSigns(){
       if(!d.cache.newNames)return
       d.cache.sign.map.needsUpdate=true
       d.cache.newNames=false
     })
   })}
 }
}
function local(x,z,a){return [x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)]}
function rect(x,z,w,v){return [[x-w*.5,z+v*.5],[x+w*.5,z+v*.5],[x+w*.5,z-v*.5],[x-w*.5,z-v*.5]]}
function tools(k,b,lod){
 const d=window.CityTowerKit(k,lod),{B,G,P,R,T,skin,mid,near}=d,F=k.sphere,M=new T.Matrix4(),
  cache=k.shared.centreSouth||={},rng=k.rng(+b.id||5),lit=cache.lit||=new T.MeshBasicMaterial({color:0xffefcd})
 const grade=(x,z)=>k.height?k.height(x+X,z+Z):0
 const foot=(u=0,v=0)=>{
   const a=k.frame().elements
   return k.height?k.height(a[12]+a[0]*u+a[8]*v,a[14]+a[2]*u+a[10]*v)-a[13]:0
 }
 function tiles(type,staged=false){
   if(!mid)return [stone,brick,0x967566,0xe1d1b9,0xa46149][type]
   const key='centreStone'+type
   if(k.shared[key])return k.shared[key]
   const r=k.rng(47594+type),fine=type===1||type===4
   k.sharedSheets(key,paint,()=>{},staged)
   return k.shared[key]
   function paint(k,phase,texture,raster){
     const map=texture(512,512,(c,w,h)=>{
       const colors=[[198,190,177],[136,66,44],[121,99,88],[210,194,172],[174,106,78]][type],
       n=fine?9:4,m=fine?24:8
       c.fillStyle=fine?'#b5a697':'#817972';c.fillRect(0,0,w,h)
       for(let j=0;j<m;j++)for(let i=-1;i<n;i++){
         const u=w/n,v=h/m,x=(i+(j%2)*.5)*u,y=j*v,q=(r()-.6)*(fine?54:23)
         c.fillStyle='rgb('+colors.map(a=>round(a+q)).join(',')+')'
         c.fillRect(x+.79,y+.82,u-.99,v-1.03)
         c.fillStyle='#5e463e4f';c.fillRect(x,y,u,1.444)
         c.fillStyle='#f4e8dc33';c.fillRect(x,y+v-1.1,u,1.09)
       }
       for(let i=0;i<1245;i++){
         c.fillStyle='#49321d09'
         c.fillRect(r()*w,r()*h,.69+4*r(),3+53*r())
       }
       for(let start=0;start<8804;start+=2201)phase(function mottling(){
         for(let i=start;i<start+2201;i++){
           c.fillStyle=i%2?'#43201326':'#fff6e72a';c.fillRect(r()*w,r()*h,.932+r(),.77+r())
         }
         raster(c)
       })
     })
     map.wrapS=map.wrapT=T.RepeatWrapping
     map.repeat.setScalar(fine?.493:.193)
     return new T.MeshStandardMaterial({map,roughness:.85})
   }
 }
 // Grade-following pavers connect the raised work to existing park paths.
 // Foot samples include the landmark elevation and each local rotation.
 function path(x,z,w,h){
    const n=ceil(w/1.46),m=ceil(h/1.46)
    const g=new T.PlaneGeometry(w,h,n,m),p=g.attributes.position,u=g.attributes.uv
    for(let i=0;i<p.count;i++){
        const a=x+p.getX(i),v=z-p.getY(i)
        p.setZ(i,foot(a,v)+.045)
        u.setXY(i,a,-v)
    }
    g.computeVertexNormals()
    k.add(g,tiles(3),M.makeRotationX(-Q).setPosition(x,0,z))
 }
 function windowBay(u,y,v,w,h,wide=false){
   if(!mid)return
   if(near&&wide&&window.CityOfficePane){
     window.CityOfficePane(k)(u,y,v,w,h,32,h,max(1.6,y),3062+round(u*7+y*3),1)
     B(u,y-h*.5-.066,v+.081,w+.225,.116,.273,stone)
     B(u,y,v+.047,.067,h,.11,iron)
     B(u,y+h*.19,v+.049,w,.072,.105,iron)
     return
   }
   if(!cache.bays){
     const r=k.rng(225)
     const map=k.tex(512,768,(c,w,h)=>{
       for(let j=0;j<4;j++)for(let i=0;i<4;i++){
         c.save();c.translate(i*128,j*192)
         const fill=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
         const g=c.createLinearGradient(0,0,22,182)
         const t=round(45+r()*51)
         g.addColorStop(0,'rgb('+t+','+(t+17)+','+(t+24)+')');g.addColorStop(.94,'#1e2d32')
         fill(0,0,128,192,'#242623');fill(7,6,114,179,g)
         if(r()>.15){
            const height=round(r()*117)
            fill(7,9,114,height,'#b9b5a890')
            for(let y=8;y<height+8;y+=5)fill(7,y,114,1,'#05060738')
            fill(7,9+height,114,2,'#aca798')
         }
         if(r()>.42)fill(23,30,34,3,r()>.42?'#fbf1c7ad':'#cee6f276')
         for(let x of [3,121])fill(x,5,2,176,'#aaa598')
         fill(61,3,6,182,'#23231f');fill(6,72,116,6,'#242623')
         fill(6,77,116,1.61,'#a89c8e');fill(4,186,120,4,'#a9a399')
         c.restore()
       }
     })
     cache.bays=Array.from({length:16},(_,i)=>{
       const g=new T.PlaneGeometry(),uv=g.attributes.uv
       for(let j=0;j<4;j++)uv.setXY(j,((i%4)+.009+.982*uv.getX(j))*.25,((i>>2)+.006+.988*uv.getY(j))*.25)
       return g
     })
     cache.mirror=new T.MeshStandardMaterial({map,roughness:.371,metalness:.16})
     window.CityCasement?.court?.(k,cache.mirror,false)
   }
   k.add(cache.bays[Math.floor(rng()*16)],cache.mirror,M.makeScale(w,h,1).setPosition(u,y,v))
   if(near&&wide){
      B(u,y-h*.5-.058,v+.077,w+.235,.115,.294,stone)
      B(u,y,v+.053,.054,h,.108,steel)
   }
 }
 function print(text,x,y,z,w,h,c=white,bg=black,angle=0){
   if(!mid)return
   if(!cache.sign){
     cache.sign=new T.MeshStandardMaterial({map:k.tex(1536,1536,()=>{})})
     cache.cut=new Map()
   }
   const key=text+'-'+c+'-'+bg
   let g=cache.cut.get(key)
   if(!g){
     const i=cache.cut.size,x=(i%4)*512,y=(i>>2)*96
     if(i>=84)throw Error('Centre signs overflow')
     const ctx=cache.sign.map.image.getContext('2d')
     ctx.save();ctx.scale(.75,.75);ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(x,y,512,96)
     ctx.font='bold 78px Cambria, "Microsoft YaHei", Arial, sans-serif'
     ctx.translate(x+256,y+48);ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.scale(466/ctx.measureText(text).width,.923)
     ctx.fillStyle='#'+c.toString(16).padStart(6,'0');ctx.fillText(text,0,2);ctx.restore()
     cache.newNames=true
     g=new T.PlaneGeometry();const uv=g.attributes.uv
     for(let n=0;n<4;n++)uv.setXY(n,(x+4+504*uv.getX(n))/2048,1-(y+92-88*uv.getY(n))/2048)
     cache.cut.set(key,g)
   }
   G(x,y,z,angle,()=>k.add(g,cache.sign,M.makeScale(w,h,1)))
 }
 function fill(points,y,m){
   const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
   k.add(new T.ShapeGeometry(shape),m,M.makeRotationX(-Q).setPosition(0,y,0))
 }
 function edge([x,z],[u,v],fn){
   G((x+u)*.5,0,(z+v)*.5,atan2(z-v,u-x),()=>fn(hypot(u-x,v-z)))
 }
 function shell(points,y,h,wall,custom={},cap=roof){
   fill(points,h,cap)
   for(let i=0;i<points.length;i++)edge(points[i],points[(i+1)%points.length],w=>{
     const face=custom[i]||custom.all
     P(0,(y+h)*.5,0,w,h-y,face&&mid?wall:skin('bands'))
     if(face){
       B(0,h-.157,.067,w+.096,.317,.476,stone)
       if(mid)face(w,i)
     }
   })
 }
 function loft(w,y,h,n,floors,style=0,c=stone){
   const step=w/n,H=(h-y)/floors
   for(let j=0;j<n;j++){
      const x=step*(j+.5-n*.5)
      if(style>0){
        B(x-step*.44,(y+h)*.5,.178,step*.122,h-y,.427,c)
        if(near)B(x-step*.44,h-.658,.224,step*.176,.574,.563,bone)
      }
      for(let i=0;i<floors;i++){
         const v=y+(i+.5)*H
         windowBay(x,v,.053,step*[.61,.672,.723][style],H*.716,near&&(i<2||style===0))
         if(style===2&&i>0){
           P(x,v-.5*H,.046,step*.725,.278*H,coal)
           if(near&&i<5){
              B(x,v-.389*H,.086,step*.719,.086,.114,bronze)
              for(let s of S)B(x+s*.23*step,v-.5*H,.096,.054,.252*H,.11,iron)
           }
         }
      }
   }
   B(0,h-.249,.214,w+.168,.418,.769,c)
   B(0,y+.094,.167,w+.092,.285,.624,c)
   if(style>0)B(0,h-.721,.265,w+.226,.185,.774,bone)
 }
 function arch(x,y,z,r,t,d,col,steps=16){
   for(let i=0;i<steps;i++){
      const a=PI*(i+.5)/steps
      B(x+r*cos(a),y+r*sin(a),z,t,(r+t*.44)*PI/steps,d,col,0,0,a)
   }
 }
 function fin(x,z,y,h,r,col){R(x,y,z,x,y+h,z,r,col,near?9:5)}
 function banner(x,y,z,col=bronze){
   if(!near)return
   R(x,y,z,x,y+3.1,z+3.88,.044,col,6)
   const g=new T.PlaneGeometry(2.987,1.868,14,3),p=g.attributes.position
   for(let i=0;i<p.count;i++){
      const u=p.getX(i)*.33479+.5,v=p.getY(i)
      p.setXYZ(i,.105*u*sin(11*u+v)+u*2.893,v-.337*u,u*.391)
   }
   const mat=cache.stars||=new T.MeshStandardMaterial({side:T.DoubleSide,map:k.tex(304,156,c=>{
      for(let i=0;i<13;i++){c.fillStyle=i%2?'#f4ead3':'#a12225';c.fillRect(0,12*i,304,12)}
      c.fillStyle='#24314c';c.fillRect(0,0,125,84);c.fillStyle='#ffffff'
      for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++)c.fillRect(7+20*i+10*(j%2),4+j*9,3,3)
   })})
   g.computeVertexNormals()
   k.add(g,mat,M.makeTranslation(x,y+2.153,z+3.873))
 }
 return {...d,cache,M,F,grade,foot,lit,rng,tiles,path,windowBay,print,fill,edge,shell,loft,arch,fin,banner}
}


function entry(d,w,y,x,title,color=bronze,ht=5.25){
 const {B,near,print,foot,lit,R}=d
 const lo=foot(x)-.61
 const h=y+ht-lo
 B(x,lo+h*.5,.215,w,h,.544,color)
 B(x,lo+h*.5-.345,.484,w-.597,h-.811,.131,glass)
 const n=max(4,2*round(w/2.84))
 for(let i=0;i<=n;i++){
   const u=x+(i/n-.5)*(w-.493)
   B(u,lo+h*.5,.589,.097,h,.113,color)
   if(near&&i!==n)B(u+(w-.493)/n*.5,lo+1.096,.564,(w-.493)/n-.178,1.218,.044,black)
 }
 B(x,lo+3.424,.589,w,.112,.12,color)
 B(x,y+ht-.55,.585,w+.163,1.052,.393,color)
 print(title,x,y+ht-.591,.809,min(w-.401,title.length*.46),.709,white,color)
 B(x,y+ht+.09,.924,w+.448,.326,1.941,color)
 if(!near)return
 for(let s of S)R(x+s*.171,lo+1.481,.693,x+s*.171,lo+2.186,.693,.029,brass,6)
 for(let j=0;j<5;j++)B(x+w*(j-2)*.183,y+ht-.093,1.274,.474,.056,.189,lit)
}
function criminalEntry(d,wall){
 const {B,G,R,P,print,near,mid,foot,lit}=d
 const bronzePlate=0xad8255
 B(0,5.573,.143,19.581,13.069,.638,wall)
 B(0,6.268,.456,10.044,12.692,.383,coal)
 B(0,6.571,.69,8.686,12.457,.232,0x30414e)
 if(!mid)return
 // The deep setbacks and Art Deco bronze surround of the public opening.
 // Dark bronze linework continues across the reflected building opposite.
 const pane=near&&window.CityOfficePane?.(d.k)
 if(pane)pane(0,7.919,.838,8.412,9.521,8.412,9.521,2.87,44,2)
 for(let s of S){
    const x=s*6.476
    B(x,6.429,.652,4.166,14.284,.962,wall)
    B(s*4.481,6.581,.894,.274,12.986,.476,bronze)
    B(s*4.333,6.581,1.101,.106,12.977,.292,iron)
    for(let j=0;j<3;j++)B(s*(4.696+j*.103),6.71,1.151,.051,13.353,.156,0x948b7d)
    for(let i=0;i<3;i++){
      const u=s*(.829+1.259*i)
      B(u,8.062,.882,.088,9.073,.114,bronze)
      if(near)for(let t of S)P(u+t*.118,8.045,.926,.033,9.076,coal)
      B(u,12.073,.966,.399,1.103,.099,bronze)
    }
    B(s*5.413,8.866,1.244,.638,1.635,.244,bronze)
    if(near)for(let t of S){
       B(s*5.413+.131*t,8.853,1.388,.183,1.117,.163,lit)
       B(s*5.413,8.825+t*.365,1.486,.612,.086,.082,black)
    }
    const X=8.143*s
    B(X,6.314,2.117,2.398,15.385,3.971,wall)
    B(X,.547,2.204,2.659,1.668,4.141,0x868477)
    B(X,1.398,2.224,2.71,.176,4.207,stone)
    for(let j=0;j<3;j++)B(X,13.651+j*.236,2.132,2.521+j*.148,.231,4.072+j*.116,stone)
    if(near)for(let i=0;i<8;i++){
       B(X,2.268+1.387*i,4.123,2.419,.033,.042,0x807567)
       for(let t of S)B(X+1.224*t,2.269+i*1.387,2.081,.079,.029,3.836,gray)
    }
    d.banner(s*11.746,8.4,.342)
 }
 for(let j=0;j<4;j++){
    const Y=4.737+j*1.986
    B(0,Y,.931,8.519,.071,.099,bronze)
    if(near)B(0,Y+.137,.944,8.483,.04,.087,black)
 }
 B(0,3.219,1.012,8.793,1.01,.438,bronzePlate)
 print('NORTH ENTRANCE HALL',0,3.198,1.247,6.564,.557,coal,bronzePlate)
 print('100',0,4.124,.962,1.068,.499,white,coal)
 for(let j=-2;j<=2;j++){
    const x=j*1.59
    B(x,1.278,.791,1.566,2.956,.292,bronze)
    if(pane)pane(x,1.507,.949,1.276,2.137,8.795,2.137,0,41,2,1)
    else P(x,1.488,.948,1.23,2.104,glass)
    if(near){
       B(x,1.217,.984,1.297,.109,.068,bronze)
       R(x+.46,.986,1.089,x+.46,1.683,1.089,.039,brass,6)
       B(x,.226,.971,1.461,.284,.091,bronzePlate)
    }
 }
 B(0,14.586,1.957,20.274,1.025,4.915,wall)
 B(0,15.101,2.012,20.536,.166,5.162,bone)
 print('CRIMINAL COURTS BUILDING',0,14.58,4.422,14.987,.627,0x69635b,stone)
 for(let s of S){
    B(5.613*s,1.531,1.343,1.482,.972,.181,black)
    print('100',5.613*s,1.663,1.448,.781,.332,white,black)
    print('CENTRE STREET',5.613*s,1.33,1.449,1.233,.159,white,black)
 }
}
function criminal(d){
 const {B,G,P,R,mid,near,tiles,shell,loft,skin,volume,plant,grade,banner,fin,print}=d
 const a=grade(51,-162),mat=tiles(0)
 // The long front is canted slightly against Centre Street. The upper
 // wings flank two inset courts. The main entry faces Collect Pond.
 G(48.823,a,-161.83,-1.512,()=>{
   shell(rect(0,-29.47,96.31,58.81),-3,12.17,mat,{all:(w,i)=>{
      if(!i){
        for(let s of S)for(let j=0;j<10;j++){
          const x=s*(12.98+j*3.596)
          d.windowBay(x,3.382,.064,2.148,5.443,true)
          B(x,7.723,.198,2.877,.321,.57,stone)
          d.windowBay(x,9.78,.068,2.153,2.407)
          if(near)for(let k=-2;k<=2;k++)B(x+k*.427,3.311,.213,.043,5.72,.089,bronze)
        }
        criminalEntry(d,mat)
      }else loft(w,.289,12.169,round(w/4.381),3,1)
   }})
   const tower=(x,z,w,v,h,n)=>{
     shell(rect(x,z,w,v),12.146,h,mat,{all:(a,i)=>{
       const bays=round(a/3.804)
       loft(a,12.433,h,bays,n,2,bone)
       for(let s of S){
         B(s*(a/2-.712),(12.237+h)/2,.298,1.31,h-12.13,.752,stone)
         if(near)B(s*(a*.5-.811),h-.374,.437,.748,2.477,.422,bone)
       }
     }})
     if(mid)plant(x,z,w*.373,v*.348,h-.032,2.42,0x7f817f)
   }
   tower(0,-39.516,96.15,38.8,67.96,13)
   for(let s of S)tower(s*37.834,-10.34,20.28,20.583,68.4,13)
   tower(0,-10.25,20.352,20.702,84.2,17)
   volume(0,-21.172,20.106,38.412,68.111,85.368,'bands')
   for(let i=0;i<3;i++){
      const y=85.311+5.83*i
      shell(rect(0,-20.4,18.721-2.13*i,32.838-i*4.584),y,y+5.901,mat,{all:w=>loft(w,y,y+5.9,round(w/3.36),1,1,bone)})
   }
   plant(0,-21.412,10.124,14.857,102.879,4.923,stone)
   if(near)for(let s of S)for(let j=0;j<5;j++)plant(s*(24+j*3.826),-33.43,2.845,5.673,67.875,1.626,steel)
 })

}

function pond(d){
 const {B,R,G,near,mid,F,fin,k,T,M,grade,print,lit}=d
 if(!mid)return
 G(-15.2,5.22,-157.87,-.2,()=>{
   d.path(0,2,23.772,33.284)
   const water=L.civicPark?.pool?.(k)||k.mat(0x477b77,.172,.408)
   for(let [v,len] of [[-4.71,14.85],[5.807,4.14],[13.583,5.082]]){
     B(0,-.379,v,16.792,.851,len,stone)
     B(0,.062,v,16.08,.09,len-.727,water)
     for(let s of S){
       B(8.186*s,.125,v,.443,.236,len,bone)
       B(0,.127,v+s*(len*.5-.189),15.945,.238,.393,gray)
     }
     if(near){
       const g=new T.PlaneGeometry(15.996,len-.811,57,24),p=g.attributes.position
       for(let j=0;j<p.count;j++)p.setZ(j,.008*sin(5*p.getX(j)+4*p.getY(j))+.011*d.rng())
       g.computeVertexNormals()
       k.add(g,water,M.makeRotationX(-Q).setPosition(0,.127,v))
     }
   }
   // Raised plank deck with stone benches along the landings.
   B(0,-.187,9.482,20.035,.791,3.121,gray)
   for(let j=0;j<89;j++)B((j-44)*.221,.239,9.482,.214,.068,3.07,j%4===2?0x826148:0x957356)
   for(let s of S){
     if(near)for(let i=-8;i<=8;i++)B(i, .705,9.482+s*1.469,.055,1.01,.055,steel)
     for(let h of [.511,.861,1.196])B(0,h,9.482+s*1.47,16.451,.043,.067,steel)
     for(let z of [-7.393,1.893,13.756]){
       B(s*10.63,-.168,z,.655,1.042,3.92,stone)
       B(s*10.63,.379,z,.748,.122,4,wood)
       if(near)for(let j=0;j<4;j++)B(s*10.92,.554+j*.142,z,.049,.107,4.08,wood)
     }
     fin(12.36*s,5.23,-1,4.24,.061,black)
     F(12.36*s,3.39,5.23,.168,.291,.168,lit)
   }
   // Dark edging, joints at the coping and banks of reeds along the outer
   // ends of the basins. Keep the full bridge and its landings unplanted.
   const garden=near&&window.Downtown?.gardenAssets(k)
   if(near){
     for(let s of S){
        for(let z of [-7.393,1.893,13.756]){
          if(garden) d.P(s*10.63,d.foot(s*10.63,z)+.06,z,1.746,4.898,garden.occlusion,0,-Q)
          for(let t of S){
            B(s*10.61,.42,z+1.439*t,.669,.091,.079,black)
            B(s*10.36,.577,z+1.439*t,.071,.375,.068,black)
            B(s*10.617,.736,z+1.439*t,.577,.074,.077,black)
          }
        }
        for(let j=0;j<23;j++){
           const v=-11.716+j*1.231
           if(v>2.69&&v<3.812||v>7.721&&v<11.079)continue
           B(s*8.195,.247,v,.461,.01,.021,gray)
        }
        if(garden)for(let z of [-13.499,17.402]){
           for(let i=0;i<5;i++){
              const x=s*(2.803+i*1.062),y=d.foot(x,z)+.043
              B(x,y-.052,z,1.073,.223,2.077,0x665038)
              for(let j=0;j<9;j++){
                 const xx=x+d.rng()-.5,v=z+(d.rng()-.5)*1.871
                 d.P(xx,y+.323+d.rng()*.285,v,1.211,1.018,j%2?garden.leaves:garden.dark,d.rng()*PI,d.rng()*.692-.28,d.rng()*.351)
              }
           }
        }
        // Ramp down from the surveyed footbridge to the street grade.
        const land=3.18,dx=10.011,H=.273,depth=3.061
        const low=d.foot(s*(dx+land),9.482)+.04
        const a=atan2(H-low,land)
        B(s*(dx+land*.5),.5*(H+low)-.081,9.482,hypot(land,H-low),.158,depth,stone,0,0,-s*a)
        for(let j=1;j<10;j++){
           const f=j/10
           B(s*(dx+land*f),H+(low-H)*f+.002,9.482,.018,.008,depth-.016,gray,0,0,-s*a)
        }
        for(let j=-6;j<=6;j++){
           const x=j*1.314
           B(x,.362,9.482+s*1.471,1.257,.142,.084,bronze)
        }
        for(let z of [1.91,-7.39,13.67]){
           const u=s*9.327
           B(u,d.foot(u,z)-.091,z,1.763,.287,4.882,stone)
        }
     }
   }
   B(-10.687,.343,5.754,2.375,1.56,.184,pine)
   print('COLLECT POND PARK',-10.687,.751,5.853,2.225,.232,white,pine)
   if(near)for(let i=0;i<5;i++)B(-10.799,.502-i*.089,5.85,1.917-d.rng()*.532,.049,.017,stone)
 })
}
function civil(d){
 const {B,P,G,mid,near,grade,shell,tiles,loft,skin,volume,plant,banner,windowBay}=d
 const l=grade(-78,-219)
 d.k.phases(function civilCourt(){
   const y=grade(-14,-190)
   shell(rect(-13.29,-219.696,51.585,59.778),y-3,y+50.5,tiles(3),{all:(w,i)=>{
     loft(w,y+6.338,y+50.412,round(w/3.276),11,1,bone)
     const n=round(w/4.34)
     for(let j=0;j<n;j++)windowBay(w*((j+.5)/n-.5),y+2.805,.071,w/n-.744,5.052,true)
     if(i%2===1){
        entry(d,17.159,y,0,'CIVIL COURT  ·  CITY OF NEW YORK',steel,6.024)
        banner(-11.13,y+5.878,.062)
     }
     for(let s of S)B(s*(w*.5-1.41),y+24.35,.247,2.425,52.1,.737,bone)
   }})
   volume(-13.59,-216.857,40.89,46.19,y+50.456,y+57.47,'bands')
   plant(-13.343,-208.44,12.98,8.557,y+57.423,5.064,slate)
 },function familyCourt(){
   const h=grade(-70,-145)
   volume(-96.05,-143.91,53.185,60.344,h-3,h+48.871,'black')
   volume(-98.43,-145.802,39.87,46.857,h+48.844,h+54.41,'black')
   if(mid)G(-96.05,h,-143.91,0,()=>{
     for(let i=0;i<4;i++)G(0,0,0,i*Q,()=>G(0,0,i%2?26.59:30.176,0,()=>{
        const w=i%2?60.326:53.146
        for(let s of S){
          B(s*(w*.5-4.27),23.532,.119,8.596,50.624,.584,coal)
          B(s*(w*.5-11.17),23.61,.142,1.748,50.823,.519,black)
        }
        for(let j=0;j<11;j++)B(0,6.17+j*4.085,.171,w-.148,1.82,.383,black)
        if(i===1)entry(d,16.193,0,0,'FAMILY COURT',iron,5.951)
     }))
   })
 },function collegeLoft(){
   const college=[[-73.94,-190],[-73.94,-208.14],[-80.83,-208.14],[-80.83,-214.17],[-65.39,-214.17],[-64.14,-250.79],[-95.732,-250.79],[-96.4,-190]]
   shell(college,l-3,l+71.2,tiles(0),{all:(w,i)=>{
      if(w<5)return
      loft(w,l+5.674,l+71.2,round(w/3.611),16,1,bone)
      if(i===4)entry(d,10.763,l,0,'80  LAFAYETTE',iron,5.5)
      else for(let j=0;j<w/4.676-.5;j++)windowBay(-w/2+2.319+j*4.676,l+2.134,.063,2.216,4.63,true)
   }})
   volume(-84.918,-221.811,20.955,50.269,l+71.117,l+78.12,'bands')
 },function cornerLoft(){
   // Ahrens Building on the narrow Franklin corner.
   const ahrens=[[-73.905,-190],[-66.261,-190],[-65.473,-214.145],[-80.752,-214.145],[-80.752,-208.193],[-73.905,-208.193]]
   shell(ahrens,l-2,l+26.1,tiles(4),{all:(w,i)=>{
     if(i!==1&&i!==0)return
     const n=i?6:2
     loft(w,l+4.6,l+26.1,n,6,0)
     for(let j=0;j<n;j++){
       const x=w*((j+.5)/n-.5)
       d.arch(x,l+20.204,.187,1.467,.224,.263,sandstone)
       B(x,l+2.121,.091,3.01,4.434,.183,glass)
     }
     if(i)entry(d,5.7,l,-5.449,'AHRENS',bronze,4.51)
   }})
   plant(-71.353,-210.665,7.691,5.781,l+26.08,3.34,stone)
 },()=>pond(d))
}
const sandstone=0xbe805c


function hip(d,x,z,w,v,y,h,u,t,col){
 const {T,M,k}=d,g=new T.BoxGeometry(w,h,v),p=g.attributes.position
 for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*u/w);p.setZ(i,p.getZ(i)*t/v)}
 g.computeVertexNormals()
 k.add(g,col,M.makeTranslation(x,y+h*.5,z))
}
function firehouse(d){
 const {B,R,G,T,k,M,near,mid,tiles,windowBay,fin,F,arch,shell,print,lit}=d
 const y=d.grade(-38.3,-277.2)
 G(-38.16,y,-277.24,-1.623,()=>{
   const mat=tiles(3)
   shell(rect(0,-12.9,22.4,25.79),-2,14.38,mat,{all:(w,i)=>{
     if(i===0||i===1){
       const bays=i===0?3:4,step=i?5.75:5.421
       for(let j=0;j<bays;j++){
         const x=(j+.5-bays*.5)*step
         if(i&&j>0){
           windowBay(x,2.841,.098,3.289,3.619,true);arch(x,4.49,.254,1.744,.426,.499,bone,12)
         }else{
           const radius=i===0&&j===1?2.177:1.91
           B(x,1.691,.094,2*radius,4.219,.265,red)
           R(x,3.763,.053,x,3.763,.229,radius,red,32)
           if(near){
             for(let t=-4;t<=4;t++)B(x+t*radius/5,1.794,.237,.044,3.943,.06,0x751b17)
             B(x,3.221,.243,2*radius,.157,.087,bronze)
             B(x,.317,.242,2*radius,.233,.084,0x5c3027)
             for(let t of [-1.5,-.5,.5,1.5]){
               B(x+t*.431*radius,4.069,.261,.386*radius,1.231,.167,black)
               B(x+t*.431*radius,4.076,.358,.318*radius,1.106,.071,glass)
             }
             for(let t of S)fin(x+t*.158,.367,1.009,.686,.031,brass)
           }
           arch(x,3.731,.288,radius+.246,.501,.625,bone)
           for(let s of S)B(x+s*(radius+.225),1.835,.325,.485,3.874,.668,bone)
           B(x,3.782+radius,.494,.631,.844,.461,stone)
         }
         for(let s of S){
            const u=x+s*.937
            windowBay(u,8.531,.155,1.542,2.673,true)
            B(u,10.02,.22,1.923,.294,.524,bone)
         }
         arch(x,9.421,.318,1.995,.246,.355,bone)
         B(x,10.947,.252,1.018,.665,.457,bone)
         if(near){
           R(x,11.11,.521,x,11.11,.715,.411,stone,16)
           for(let t=0;t<7;t++){
             const a=PI*t/6
             B(x+.397*cos(a),11.019+.396*sin(a),.716,.441,.082,.115,bone,0,0,a)
           }
         }
         if(i===0||j%2){
           B(x,14.126,-.126,2.553,3.885,1.605,mat)
           windowBay(x,14.542,.703,1.571,2.05,true)
           hip(d,x,-.264,3.013,2.341,16.019,1.844,.121,1.774,slate)
           fin(x,.531,17.452,.765,.043,iron)
         }
       }
       for(let h of [6.436,6.828,11.834,12.146,13.374,13.816])B(0,h,.103,w+.614,.252,.783,h===13.374?gray:bone)
       if(!i)print('ENGINE  COMPANY  31',0,6.592,.505,6.13,.485,black,bone)
       if(near)for(let z=0;z<w-.3;z+=.451)B(z-w*.5+.256,13.139,.339,.263,.312,.424,bone)
     }else d.loft(w,.718,13.441,6,3,0)
   }})
   hip(d,0,-12.887,23.14,26.451,14.379,7.532,9.918,14.199,slate)
   B(0,21.978,-12.87,10.277,.182,14.329,iron)
   if(near)for(let i=0;i<18;i++)for(let s of S){
      fin(s*5,-19.756+i*.812,21.924,.93,.045,iron)
      fin(i*.581-4.899,-12.847+s*7.121,21.942,.822,.039,iron)
   }
   for(let s of S){
     const x=s*9.755
     fin(x,-.989,-.689,15.574,1.944,bone)
     for(let y of [1.411,6.362,11.499,14.75])fin(x,-.986,y,.455,2.12,stone)
     k.add(new T.CylinderGeometry(.138,2.343,6.165,12),slate,M.makeTranslation(x,18.181,-.98))
     fin(x,-.98,21.173,1.749,.072,iron)
     if(mid)for(let i=-1;i<=1;i++){
       G(x,0,-.989,i*.961,()=>{
         for(let h of [3.451,8.832,13.325])windowBay(0,h,1.936,1.11,h>10?1.502:2.158,true)
         R(0,15.114,2.343,0,21.341,.116,.047,iron,6)
       })
     }
     if(near){
       F(x,22.527,-.98,.185,.197,.185,brass)
       G(s*7.741,0,.641,0,()=>{
          B(0,4.958,.447,.069,.067,1,black);fin(0,.814,3.823,1.162,.035,black)
          F(0,3.646,.813,.172,.244,.172,lit)
           k.night?.light(0,3.646,.813,0xffcf87,.654,'globe')
       })
     }
   }
 })
}
function lafayette(d){
 const {B,R,G,grade,mid,near,loft,tiles,volume,plant,shell,arch,windowBay,print,foot}=d
 function storefront(w,y,title,sub,c,frame=steel){
   const base=foot()
   B(0,(base+y)*.5-1,.125,w,y-base+2,.288,frame)
   const n=round(w/1.716)
   for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),a=foot(x)-.247
      windowBay(x,(a+y-1.38)*.5,.298,w/n-.134,y-1.38-a,true)
   }
   B(0,y-.837,.367,w,1.48,.498,c)
   print(title,0,y-.536,.63,min(w*.83,title.length*.725),.641,bone,c)
   print(sub,0,y-1.225,.631,min(w*.84,sub.length*.438),.438,white,c)
 }
 d.k.phases(()=>firehouse(d),function lawBuildings(){
   const law=[[ -37.482,-291.947],[-2.47,-292.828],[10.777,-293.216],[9.381,-337.182],[-18.362,-336.315],[-17.86,-319.442],[-19.871,-319.398],[-19.88,-317.63],[-36.157,-317.168]]
   const y=grade(11,-315)
   shell(law,y-3.682,y+28.08,tiles(0),{
     2:w=>{
        loft(w,y+5.07,y+28.08,12,6,1,stone)
        for(let [i,t,s,c] of [[-1,'宏興藥房','CHINATOWN PHARMACY',pine],[1,'華美旅行社','HUA MEI TRAVEL',red]]){
           G(i*w*.338,0,0,0,()=>storefront(w*.292,y+5.033,t,s,c))
        }
        entry(d,12.989,y-.359,0,'139  CENTRE',bronze)
     },
     3:w=>{loft(w,y+5.071,y+28.077,8,6,1,bone);storefront(w,y+5.025,'紐約華埠','WALKER   •   CENTRE',blue)},
     8:w=>{loft(w,y+5.07,y+28.077,6,6,1);entry(d,9.931,y,0,'99  LAFAYETTE')}
   })
   volume(-4.362,-313.579,23.36,38.886,y+28.077,y+32.831,'bands')
   plant(-4.126,-312.28,17.93,36.07,y+32.8,2.784,stone)
   plant(3.819,-306.88,4.109,9.196,y+35.552,5.1,slate)
 },function walkerCorner(){
   const corner=[[-36.141,-317.192],[-19.929,-317.641],[-17.962,-319.454],[-18.44,-336.282],[-35.304,-335.766]]
   const c=grade(-36.1,-326)
   shell(corner,c-2.764,c+48.812,tiles(2),{all:(w,i)=>{
      if(i<3)return
      loft(w,c+5.604,c+48.812,5,13,2,stone)
      if(i===4)entry(d,9.726,c,0,'101  LAFAYETTE',black)
      else storefront(w,c+5.62,'茶餐廳','WALKER CAFE',red)
   }})
   plant(-29.51,-321.867,10.144,6.101,c+48.802,4.832,iron)
 },function annexLoft(){
   const annex=[[-4.672,-265.425],[11.639,-265.244],[10.797,-293.137],[-2.474,-292.786],[-6.529,-290.992]]
   const a=grade(11,-279)
   shell(annex,a-2.046,a+31.67,tiles(1),{all:(w,i)=>{
     if(i>1)return
     loft(w,a+5.523,a+31.671,i?7:4,7,0)
     if(i)entry(d,8.218,a,0,'133   CENTRE',iron)
     for(let j of S)for(let t of [0,1,2]){
       const u=j*(w*.5-2.192-t*3.727)
       if(abs(u)<3.666)continue
       windowBay(u,a+2.713,.193,2.148,3.642,true);arch(u,a+4.333,.217,1.171,.289,.326,stone)
     }
   }})
   volume(.149,-281.04,9.987,19.383,a+31.611,a+35.86,'bands')
 },function westFront(){
   const west=[[-75.853,-291.364],[-62.451,-291.292],[-60.93,-335.059],[-75.01,-334.782],[-75.337,-305.692],[-84.409,-305.431],[-84.381,-298.263],[-80.629,-298.142],[-80.748,-291.465]]
   const f=grade(-62,-313)
   shell(west,f-3.06,f+23.914,tiles(3),{all:(w,i)=>{
      if(i!==1&&i!==2)return
      loft(w,f+6.322,f+23.882,i===1?9:3,5,1,bone)
      for(let j=0;j<(i===1?9:3);j++){
        const x=w*((j+.5)/(i===1?9:3)-.5),y=foot(x)-.571
        windowBay(x,(y+f+5.872)*.5,.221,3.484,f+5.872-y,true)
        arch(x,f+4.8,.267,1.839,.353,.44,stone,11)
        B(x,f+20.633,.196,4.277,.399,.575,bone)
      }
      if(i===1)entry(d,8.036,f,-9.788,'94 LAFAYETTE',iron)
   }})
   volume(-67.897,-318.243,13.223,32.639,f+23.873,f+27.185,'bands')
   volume(-64.727,-321.043,7.018,26.891,f+27.155,f+31.284,'bands')
 },function lafayetteLoft(){
   const loft92=[[-76.101,-266.222],[-63.221,-266.055],[-62.532,-291.182],[-75.842,-291.253]]
   const q=grade(-63,-279)
   shell(loft92,q-2.578,q+17.302,tiles(1),{all:(w,i)=>{
     if(i>1)return
     loft(w,q+4.835,q+17.274,i===1?7:4,4,0)
     storefront(w,q+4.718,'龍門海鮮','LAFAYETTE   •   SEAFOOD',0x763a2d)
   }})
 })
}


const bakery=[43.22,-340.711,-PI+.05989]
const base=[[33.544,-322.739],[93.707,-326.329],[91.072,-346.589],[72.647,-345.491],[72.781,-342.497],[33.501,-340.115]]
const roomBody={
 absoluteY:false,
 ignoreBins:['1084583'],
 block(x,z){
    const [u,v]=local(x,z,bakery[2])
    if(v>.197)return false
    if(z>23&&z<80&&CityGeo.contains([[39,-262],[94,-265.38],[91,-315.62],[36.5,-312.12]],x+bakery[0],z+bakery[1]))return true
    if(abs(u)<7.794&&v> -13.38){
       if(v>-.53&&abs(u)>1.338)return true
       if(u< -2.288&&v< -2.131||u< -2.312&&u> -7.076&&v> -1.591)return true
       if(v< -10.98||u>6.97)return true
       if(u>3.82&&v< -1.894&&v> -10.771)return true
       return false
    }
    return CityGeo.contains(base,x+bakery[0],z+bakery[1])
 },
 walk(x,z){
    const [u,v]=local(x,z,bakery[2])
    if(v<.311&&v> -13.68&&abs(u)<7.996)return .083
 }
}
function bakeryRoom(d){
 const {B,P,G,R,near,F,k,T,M,fin,lit,print,tiles,cache,rng}=d
 const ivory=0xe9ddc5,mint=0x71978a,orange=0xe4a855,walnut=0x73412a
 const tiled=cache.floor||=new T.MeshStandardMaterial({map:(()=>{
   const t=k.tex(384,384,(c,w,h)=>{
      c.fillStyle='#8a806e';c.fillRect(0,0,w,h)
      for(let j=0;j<6;j++)for(let i=0;i<6;i++){
        c.fillStyle=(i+j)%2?'#e6d7c5':'#ccbaa5'
        c.fillRect(i*64+1,j*64+1,62.951,62.951)
      }
   })
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(.404)
   return t
 })(),roughness:.486})
 B(0,-.071,-6.721,15.987,.308,13.796,tiled)
 B(0,4.261,-6.736,16.094,.214,13.657,bone)
 for(let s of S){
   B(s*7.922,2.023,-6.824,.218,4.228,13.634,ivory)
   B(s*7.797,.705,-6.804,.094,1.378,13.569,walnut)
   B(s*7.791,1.413,-6.808,.113,.091,13.571,brass)
   for(let i=0;i<5;i++){
     const z=-1.291-i*2.472
     B(s*3.237,4.135,z,2.061,.135,.428,steel)
     B(s*3.237,4.055,z,2.002,.035,.372,lit)
   }
 }
 B(0,2.109,-13.469,15.874,4.222,.231,mint)
 for(let t of [-2.5,0,2.5]){
   B(t,1.424,-12.793,2.407,2.71,.911,white)
   B(t,1.469,-12.292,2.211,2.415,.117,glass)
   B(t,2.399,-12.189,2.089,.182,.114,lit)
   for(let j=0;j<4;j++){
     B(t,.608+j*.46,-12.178,2.141,.069,.251,steel)
     for(let i=0;i<7;i++)B(t+.267*(i-3),.794+j*.46,-12.131,.209,.281,.204,[red,orange,white,pine][(j+i)%4])
   }
 }
 B(.646,.715,-11.689,6.721,1.217,1.075,walnut)
 B(.646,1.393,-11.669,6.897,.175,1.22,ivory)
 B(2.46,1.641,-11.739,.618,.364,.657,black)
 B(2.46,1.977,-11.701,.682,.369,.108,coal,0,.17)
 print('龍島餅店',0,3.335,-13.338,3.071,.74,gold,red)
 print('DRAGON LAND BAKERY',0,2.878,-13.291,3.067,.263,red,ivory)
 print('收銀  ·  PAY HERE',2.633,.96,-11.137,1.632,.402,white,pine)
 // Bakery trays, tongs, folded takeaway boxes and glazed buns behind the counter.
 const pastry=k.mat(0xd48433,.392,.05)
 const ball=new T.SphereGeometry(1,8,5)
 function bun(x,y,z,flavour){
    k.add(ball,flavour===1?orange:pastry,M.makeScale(.124,.078,.112).setPosition(x,y,z))
    if(flavour===1)fin(x,z,y+.051,.031,.079,0xffdd6a)
    if(flavour===0)for(let j=-1;j<=1;j++)B(x+.041*j,y+.077,z,.015,.008,.074,ivory,0,0,-.134*j)
    if(flavour===2)B(x,y+.077,z,.035,.009,.041,0xb16829,.248)
 }
 G(-3.286,0,-6.839,Q,()=>{
   B(0,.415,0,8.883,.765,1.426,walnut)
   B(0,.658,.733,8.742,.122,.045,brass)
   B(0,1.196,-.612,8.872,.837,.112,mint)
   for(let y of [.817,1.212,1.659]){
     B(0,y,0,8.943,.069,1.502,steel)
     if(y>1)B(0,y-.051,.557,8.76,.035,.113,lit)
   }
   for(let j=-4;j<=4;j++)B(j*1.099,1.246,.712,.032,.839,.043,steel)
   for(let j=0;j<8;j++)for(let t=0;t<2;t++){
      const u=(j-3.5)*1.097,y=.881+.402*t
      B(u,y,.021,.988,.041,1.007,white)
      for(let i=-1;i<=1;i++)for(let r=-1;r<=1;r++)bun(u+i*.287,y+.087,.076+.267*r,(j+t)%3)
      print(['菠蘿包','蛋撻','叉燒包'][(j+t)%3],u,y+.027,.796,.446,.137,red,white)
   }
   P(0,1.237,.674,8.747,.829,cache.glaze)
   for(let j=0;j<5;j++){
     const u=(j-2)*1.424
     const top=2.74+.261*rng()
     fin(u,.033,top,4.122-top,.009,black)
     B(u,top,.033,.639,.324,.612,j%2?0xf5ac9d:white)
     B(u,top+.153,.033,.676,.057,.669,j%2?ivory:red)
     print('龍島',u,top,.348,.352,.177,red,ivory)
   }
   for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)B(3.395+i*.344,1.721+j*.098,-.031,.318,.095,.364,j%2?ivory:0xf1af9a)
   B(0,.671,-3.915,9.165,1.194,.985,steel)
   for(let i=0;i<3;i++){
     const t=(i-1)*2.927
     B(t,2.727,-4.394,2.795,1.792,.124,red)
     print(['特式麵包','西餅蛋撻','奶茶咖啡'][i],t,3.286,-4.302,2.672,.539,gold,red)
     for(let j=0;j<3;j++)print([['PINEAPPLE BUN    1.75','BBQ PORK BUN   2.50','COCONUT BUN    1.85'],['EGG TART    1.80','CAKE SLICE   3.25','ALMOND COOKIE    1.50'],['MILK TEA    2.75','COFFEE    2.50','ICED LEMON TEA    3.00']][i][j],t,2.834-j*.33,-4.302,2.346,.241,white,red)
   }
 })
 // Front window wedding cakes. Layers vary in size and icing color.
 G(-4.692,0,-.914,0,()=>{
    B(0,.585,0,4.27,1.051,1.064,walnut)
    B(0,1.097,0,4.396,.096,1.136,ivory)
    for(let j=-2;j<=2;j++){
       const x=j*.792,h=1.15
       fin(x,0,h,.027,.329,brass)
       const icing=[0xf0dcc3,0x572d1a,0xf9d6ce,0xeac28e,0xeadfc6][2+j]
       for(let t=0;t<3-abs(j);t++){
          const y=h+.021+t*.185,r=.298-.054*t
          R(x,y,0,x,y+.196,0,r,icing,22)
          R(x,y+.169,0,x,y+.19,0,r+.008,white,22)
          for(let i=0;i<9;i++){
             const a=i*PI/4.5
             k.add(new T.OctahedronGeometry(.031),red,M.makeTranslation(x+(r-.036)*sin(a),y+.209,(r-.036)*cos(a)))
          }
       }
    }
    print('生日蛋糕',0,.655,.544,1.878,.374,gold,red)
 })
 for(let j=0;j<8;j++){
   B(-2.167+(j%4)*.299,1.547+.163*(j>>2),-11.467,.292,.154,.296,j<4?white:0xf2bca9)
   B(-2.167+(j%4)*.299,1.626+.163*(j>>2),-11.467,.305,.037,.312,red)
 }
 for(let j=0;j<4;j++){
   G(7.785,2.485,-3.065-j*2.089,-Q,()=>{
     B(0,0,0,1.411,1.789,.165,bronze)
     B(0,0,.095,1.329,1.702,.071,ivory)
     print(['鳳梨','蓮蓉','杏仁','芝麻'][j],0,.548,.138,.86,.472,red,ivory)
     print(['PINEAPPLE','LOTUS SEED','ALMOND','SESAME'][j],0,-.61,.138,.812,.169,pine,ivory)
     for(let t=0;t<5;t++)k.add(ball,[0xc9a663,0x864723,0xad6034,0x422419][j],M.makeScale(.223,.217,.019).setPosition((t%3-1)*.211,-.233+(t>>1)*.118,.141+t*.016))
   })
 }
 // Maple banquette and round cafe tables.
 B(7.125,.421,-6.269,1.219,.643,8.619,wood)
 B(7.586,1.065,-6.269,.227,.828,8.606,red)
 for(let j=0;j<4;j++){
   const z=-3.065-j*2.089
   B(7.044,.788,z,1.124,.126,1.974,0xad4839)
   fin(5.756,z,.074,.793,.091,steel);fin(5.756,z,.086,.054,.314,black)
   R(5.756,.873,z,5.756,.932,z,.702,ivory,26)
   fin(5.612,z-.141,.936,.177,.081,white)
   B(5.883,1.063,z+.069,.24,.273,.121,steel)
   fin(4.694,z,.096,.458,.061,black);fin(4.694,z,.549,.093,.348,red)
   B(4.391,.909,z,.088,.764,.681,wood)
 }
}

function whiteStreetWorks(d){
 // A construction-stage interpretation of the void left by demolition
 // south of Chung Pak. Public paving and all existing entrances stay clear.
 const {B,P,R,G,T,k,M,near,mid,grade,foot,print,fin,edge,rng}=d
 const fence=0x1e473a,ochre=0xc48637
 const corners=[[39,-262],[94,-265.38],[91,-315.62],[36.5,-312.12]]
 for(let i=0;i<4;i++)edge(corners[i],corners[(i+1)%4],w=>{
   const n=ceil(w/(mid?2.443:12.374))
   for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),y=foot(x)
      B(x,y+1.423,0,w/n+.021,4.326,.097,j%4===3?0x20483c:fence)
      if(!mid)continue
      B(x-w/n*.5,y+1.331,.078,.083,4.469,.127,0x14342b)
      B(x,y+3.412,.074,w/n+.017,.189,.145,steel)
      if(j%4===2){
         print('WHITE STREET',x,y+2.536,.091,1.536,.297,white,fence)
         print('CONSTRUCTION',x,y+2.227,.095,1.59,.243,black,0xdab345)
         B(x,y+1.702,.09,1.581,.766,.045,bone)
         if(near)for(let t=0;t<6;t++)B(x-.107,y+1.98-.099*t,.121,1.243-rng()*.234,.028,.026,gray)
      }
      if((i===0||i===3)&&j%3===0){
        B(x,y+.127,.564,1.537,.829,.613,0xe26124)
        B(x,y+.593,.564,1.39,.129,.487,white)
        B(x,y+.711,.564,1.374,.118,.456,0xe67432)
      }
   }
 })
 const a=grade(58,-288)
 for(let j=0;j<5;j++){
    const x=48+9*j,z=-280+(j%3)*3.288,y=grade(x,z)
    B(x,y+.572,z,6.284,1.514,2.581,stone)
    if(mid)for(let i=0;i<12;i++)R(x-2.889,y+1.345,z-1.07+.19*i,x+2.889,y+1.345,z-1.07+.19*i,.081,bronze,5)
 }
 for(let j=0;j<4;j++){
    const x=67+j*5.821,y=grade(x,-303)
    B(x,y+1.222,-303,4.133,3.417,7.891,steel)
    B(x,y+3.011,-303,4.274,.228,8.043,bone)
    if(mid)B(x,y+1.769,-299.024,2.954,1.086,.094,glass)
 }
 G(56,a,-291,-.758,()=>{
   B(0,.754,0,4.798,2.085,6.482,coal)
   B(0,2.78,0,3.855,2.517,4.766,ochre)
   B(1.071,4.589,.345,1.974,1.224,2.308,glass)
   B(1.071,5.273,.345,2.147,.172,2.564,ochre)
   if(!mid){
      R(0,3.378,0,0,27.153,13.444,.577,ochre,5)
      return
   }
   for(let u of S)for(let v of [0,1]){
      R(u*.793,3.378-v*1.168,0, u*.793,27.153-v*1.168,13.444,.096,ochre,5)
      for(let j=0;j<16;j++){
         const x=u*.793,y=3.378+j*1.486,z=j*.84
         if(v)R(x,y,z,x,y-1.168,z,.061,ochre,5)
         else R(x,y-(j%2)*1.168,z,x,y+1.486-((j+1)%2)*1.168,z+.84,.052,ochre,5)
         if(u>0)R(-x,y-v*1.168,z,x,y-v*1.168,z,.044,ochre,5)
      }
   }
   for(let s of S){
     R(s*.561,4.592,-1.784,s*.561,27.117,13.356,.031,black,6)
     fin(s*.111,13.38,14.377,12.666,.032,black)
   }
   B(0,14.336,13.38,.481,.664,.417,ochre)
 })
}

function walker(d){
 d.G(0,-d.k.frame().elements[13],0,0,()=>whiteStreetWorks(d))
 const {B,P,R,G,mid,near,windowBay,print,loft,edge,shell,tiles,fill,plant,lit,fin}=d
 const wall=tiles(4)
 fill(base,12.72,roof)
 for(let j=0;j<base.length;j++)edge(base[j],base[(j+1)%base.length],w=>{
   if(j===4){
      if(near){
        P(0,8.515,0,w,8.409,wall)
        for(let s of S){
          const width=s===1?1.768:21.631
          P(s*(w-width)*.5,1.853,0,width,5.076,wall)
        }
      }else P(0,5.914,0,w,13.611,wall)
   }else P(0,5.583,0,w,14.273,mid?wall:d.skin('bands'))
   if(!mid)return
   if(w>6){
      loft(w,5.301,12.73,round(w/3.741),2,0,stone)
      if(j!==4){
        const n=round(w/4.13)
        for(let i=0;i<n;i++)windowBay(w*((i+.5)/n-.5),2.214,.127,w/n-.509,4.275,true)
      }
   }
 })
 shell([[59.11,-324.33],[93.592,-326.421],[91.004,-346.571],[72.68,-345.421],[72.8,-342.465],[58.019,-341.653]],12.708,39.502,wall,
   {all:w=>{if(w>4)loft(w,13.631,38.871,round(w/3.282),9,0)}})
 plant(80.137,-330.834,7.701,6.341,39.494,6.123,steel)
 G(bakery[0],0,bakery[1],bakery[2],()=>{
   if(!mid)return
   const glazing=d.cache.glaze||=new d.T.MeshStandardMaterial({color:0x96bcc8,roughness:.18,metalness:.32,transparent:true,opacity:.115,side:d.T.DoubleSide,depthWrite:false})
   glazing.userData.noShadow=true
   for(let s of S){
     B(s*4.636,.392,.11,6.198,.676,.251,red)
     if(!near)windowBay(s*4.639,1.921,.387,6.139,2.431)
     for(let x of [1.55,3.688,5.821,7.82])B(s*x,1.632,.159,.078,3.247,.134,brass)
     B(s*4.628,2.784,.113,6.239,.091,.212,bronze)
     B(s*7.939,2.419,.023,.41,5.071,.455,wall)
     if(near){
       P(s*4.647,1.926,.135,6.143,2.512,glazing)
       P(s*1.487,1.538,.657,1.286,2.879,glazing,Q)
       for(let y of [.221,1.307,2.953])B(s*1.487,y,.685,.088,y<.3?.274:.088,1.348,brass)
       B(s*1.487,1.528,1.35,.081,2.88,.067,bronze)
       fin(s*1.412,1.247,1.112,.589,.027,brass)
       print('歡迎',s*1.43,1.827,.691,.319,.333,gold,red,-s*Q)
       for(let x of [2.041,6.293]){
          fin(s*x,.895,2.758,.676,.02,brass)
          d.F(s*x,2.573,.912,.264,.307,.263,red)
          for(let y of [2.281,2.833])fin(s*x,.914,y,.058,.158,brass)
          fin(s*x,.914,2.051,.241,.038,gold)
       }
     }
   }
   B(0,4.095,.204,15.767,1.743,.585,red)
   B(0,4.994,.269,15.923,.153,.81,brass)
   print('龍 島 餅 店',0,4.395,.511,6.471,1.012,gold,red)
   print('DRAGON LAND BAKERY',0,3.675,.513,7.833,.424,white,red)
   print('125',-6.917,3.712,.513,.865,.344,white,red)
   B(0,3.294,.783,15.823,.117,1.594,0x862827,0,.176)
   B(0,3.118,1.536,15.823,.206,.133,red)
   if(near){
     bakeryRoom(d)
     for(let s of S){
       for(let i=0;i<6;i++)B(s*(.64+i*1.31),3.371,.808,.031,.038,1.591,0xbb5651,0,.176)
       for(let j=0;j<8;j++)B(s*(1.866+j*.763),.461,.251,.657,.322,.035,0x761818)
       B(s*4.569,.789,.202,6.068,.083,.249,bronze)
       for(let x of [2.041,6.293])for(let i=0;i<9;i++){
          const t=i*PI/4.5
          R(s*x+.195*sin(t),2.37,.914+.195*cos(t),s*x+.267*sin(t),2.57,.914+.267*cos(t),.009,0x722021,4)
          R(s*x+.267*sin(t),2.57,.914+.267*cos(t),s*x+.196*sin(t),2.781,.914+.196*cos(t),.009,0x71231d,4)
       }
     }
     print('新鮮出爐',4.446,1.566,.173,1.184,.367,gold,red)
     print('FRESH BAKED',4.446,1.282,.175,1.184,.183,red,white)
     for(let i=0;i<9;i++)B(-7.067+i*1.755,3.151,.424,.627,.063,.17,lit)
   }
   for(let j=0;j<3;j++){
      const x=-11.717-j*7.188,c=[pine,blue,0x982f29][j]
      B(x,2.388,.29,7.142,5.477,.712,coal)
      for(let i=-2;i<=2;i++)windowBay(x+i*1.321,1.817,.731,1.263,3.338,true)
      B(x,4.171,.384,7.057,1.421,.834,c)
      print(['新華藥房','中華書局','茶 餐 廳'][j],x,4.425,.821,3.804,.696,white,c)
      print(['CHUNG PAK PHARMACY','BOOKS  &  STATIONERY','RICE   •   NOODLES'][j],x,3.839,.821,4.917,.36,white,c)
   }
 })
}


const pavilion=[156.72,-207.49,.124],deck=.639
function park(d){
 const {B,P,G,R,k,T,M,grade,mid,near,lit,arch,print,fin,tiles}=d
 G(pavilion[0],deck,pavilion[1],pavilion[2],()=>{
    const wall=tiles(0)
    B(0,-1.541,0,34.04,3.051,9.048,wall)
    B(0,-.094,0,34.293,.188,9.226,bone)
    hip(d,0,0,35.61,10.943,4.721,2.962,25.401,.381,slate)
    B(0,4.546,0,35.661,.454,10.947,wood)
    B(0,7.706,0,25.813,.243,.47,iron)
    if(near)for(let t of S){
       for(let j=-36;j<=36;j++)B(j*.344,6.293,2.792*t,.075,.077,6.094,0x59615f,0,t*.514)
       for(let i=0;i<11;i++)B(0,4.823+i*.257,t*(5.411-i*.462),35.319-i*.91,.079,.137,0x626464)
       for(let j=-15;j<=15;j++)B(j*1.093,4.491,t*5.295,.195,.15,.481,0x9d6546)
    }
    for(let s of S){
      G(0,0,0,s>0?0:PI,()=>{
        for(let t of S)for(let j=0;j<4;j++){
          const x=t*(3.31+j*4.31)
          B(x,.276,3.754,1.619,.572,1.483,stone)
          B(x,2.206,3.754,1.271,3.881,1.198,wall)
          B(x,3.994,3.747,1.524,.497,1.507,bone)
          if(mid)B(x,4.224,3.74,1.937,.206,1.737,gray)
        }
        if(mid){
          arch(0,1.671,3.806,2.901,.524,1.451,bone,24)
          B(0,4.613,3.883,.791,.893,1.611,stone)
          for(let j=-16;j<=16;j++)B(j*1.04,4.21,4.436,.211,.241,1.782,bronze,0,.136)
          for(let i=0;i<3;i++){
            const z=4.605+(.5+i)*.418,y=-(i+1)*.159
            B(0,y-.792,z,5.25,1.584,.42,bone)
          }
          for(let t of S){
             B(t*10.247,.937,4.172,13.652,.082,.083,black)
             if(near)for(let j=0;j<62;j++)B(t*(3.463+.216*j),.456,4.172,.032,.924,.054,iron)
             B(t*2.72,-.209,5.086,.254,1.87,1.426,stone)
             R(t*2.725,1.003,4.311,t*2.725,.451,5.906,.049,black,8)
          }
        }
      })
      B(s*16.637,2.217,0,.681,4.483,6.424,wall)
      if(near)for(let j=0;j<3;j++)for(let t of S){
         B(s*(5.354+j*3.895),.276,t*3.172,2.961,.566,.552,wood)
      }
    }
    if(!mid)return
    B(0,4.076,5.365,4.26,.642,.102,pine)
    d.path(0,9.149,34.799,9.239)
    d.path(0,-7.925,5.313,6.734)
    print('COLUMBUS PARK',0,4.081,5.428,3.698,.424,white,pine)
    if(near){
      for(let i=-3;i<=3;i++){
        B(4.069*i,4.142,0,.198,.307,8.141,wood)
        B(4.069*i,3.976,0,.877,.076,.326,lit)
      }
      const garden=window.Downtown?.gardenAssets(k)
      if(garden)for(let s of S){
        for(let j=0;j<8;j++){
          const x=s*(4.228+j*1.587),z=5.157,h=d.foot(x,z)
          B(x,h-.074,z,1.593,.459,1.038,0x634433)
          for(let t=0;t<6;t++){
            P(x+(d.rng()-.5)*1.535,h+.423,z+(d.rng()-.5)*.842,1.268,1.055,t%2?garden.leaves:garden.dark,d.rng()*PI,.21-d.rng()*.461,.274*d.rng())
          }
          B(x,h+.093,z+.493,1.59,.189,.106,stone)
        }
      }
      // Game tables on the south promenade. Original Xiangqi boards with river.
      const board=d.cache.board||=new T.MeshStandardMaterial({map:k.tex(256,288,c=>{
         c.fillStyle='#cf995b';c.fillRect(0,0,256,288)
         c.strokeStyle='#692c1c';c.lineWidth=2.5;c.beginPath()
         for(let j=0;j<10;j++){c.moveTo(16,18+j*28);c.lineTo(240,18+j*28)}
         for(let i=0;i<9;i++)for(let y of [18,158]){c.moveTo(16+i*28,y);c.lineTo(16+i*28,y+112)}
         c.stroke();c.fillStyle='#6c3224';c.font='bold 19px serif';c.fillText('楚 河',38,149);c.fillText('漢 界',159,149)
      })})
      for(let t of S)for(let j=0;j<3;j++){
        const x=t*(5.228+3.724*j),z=9.822+(j%2)*.683,y=d.foot(x,z)
        if(garden)P(x,y+.062,z,2.397,4.338,garden.occlusion,0,-Q)
        fin(x,z,y-.618,1.347,.189,stone)
        B(x,y+.787,z,1.253,.141,1.297,slate)
        P(x,y+.862,z,.724,.801,board,0,-Q)
        for(let s of S){
          fin(x,z+s*1.098,y-.43,.939,.168,stone)
          B(x,y+.542,z+s*1.098,.694,.109,.565,stone)
          for(let i=0;i<10;i++)fin(x+((i*3+i%4)%9-4)*.079,z+s*(.349-(i%4)*.078),y+.868,.037,.0359,s>0?red:bone)
        }
      }
    }
 })
}
site('criminalCourt',[1079000],-74.00090654842379,40.715947927982164,77,107,108,criminal,{
 block(x,z){
   if(x> -23||abs(z)>11)return false
   const [u,v]=local(x+28.177,z+.83,-1.512)
   return v>-.28&&(abs(u)<6.88&&v<1.386||abs(abs(u)-8.143)<1.375&&v<4.343)
 }
})
site('collectPond',[1001833,1001842,1001870,1001871],-74.00197233877648,40.71670178829338,178,147,78.3,civil,{
 walk(x,z){
   const [u,v]=local(x-28.8,z-25.13,-.2)
   if(abs(v-9.482)<1.56&&abs(u)<13.191)return 5.493-max(0,abs(u)-10.011)*.142
 },
 block(x,z){
   const [u,v]=local(x-28.8,z-25.13,-.2)
   if(abs(abs(u)-10.63)<.453&&[-7.393,1.893,13.756].some(z=>abs(v-z)<2.06))return true
   return abs(u)<8.431&&((v> -12.199&&v<2.792)||(v>3.71&&v<8.137)||(v>10.849&&v<16.179))
 }
},[3,0,4])
site('engine31',[1002355,1002356,1002357,1002358,1002329,1002330],-74.00111069865982,40.71754364578163,111,79,54,lafayette,{},[3,0,2,1])
site('walkerBakery',[1084583],-74.00009793378811,40.71747517565434,104,163,45.5,walker,roomBody)
site('columbusPavilion',[1079268],-73.99981572200723,40.715913906346685,46,46,10.91,park,{
  absoluteY:false,
  ignoreBins:['1079268'],
  walk(x,z){
    const [u,v]=local(x,z,pavilion[2])
    if(abs(u)<17.137&&abs(v)<4.611)return deck
    if(abs(u)<2.616&&abs(v)<5.865)return deck-.159*ceil((abs(v)-4.61)/.418)
  },
  block(x,z){
    const [u,v]=local(x,z,pavilion[2]),a=abs(u),b=abs(v)
    if(a>17.426||b>12.123)return false
    if(a>16.183&&b<4.579)return true
    if(b>2.82&&b<4.698&&a>2.421)return true
    if(b>=4.698&&b<5.9&&a>2.48&&a<2.923)return true
    return v>8.4&&v<12.06&&[5.228,8.952,12.676].some(t=>abs(a-t)<.696)
  }
})
})()

