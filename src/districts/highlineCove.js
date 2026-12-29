'use strict'
// Hudson River Park, Piers 63 through 66. Local X faces inland. The street,
// uplands and piers share the frame of the Chelsea Piers gatehouse.
;(()=>{
const {sin,cos,abs,floor,round,ceil,sqrt,hypot,atan2,max,min,exp,PI:pi}=Math
const tau=2*pi,half=pi*.5,S=[-1,1],mix=(a,b,t)=>a+(b-a)*t,clamp=(q,l=0,h=1)=>max(l,min(q,h))
const smooth=q=>(q=clamp(q),q*q*(3-2*q))
const cream=0xf3e6c5,ivory=0xece8dd,white=0xe7e8df,brass=0xc39236,gold=0xe5b34a,honey=0xec9a3c,orange=0xe7732d
const oxide=0x8c3024,red=0xc03523,berry=0x902d39,plum=0x603045,forest=0x274d3d,pine=0x276b57,teal=0x228c83
const sky=0x72b3c7,blue=0x2d7394,navy=0x273a50,indigo=0x464580,peacock=0x206455,cobalt=0x294572
const steel=0x79868a,chalk=0xd0ccc0,alloy=0x929da0,silver=0xb8bdba,carbon=0x213037,iron=0x364244,black=0x151b1d
const zinc=0x657882,gun=0x48565f,copper=0xa66a39,oak=0x91572a,wood=0x73402b,umber=0x543324,chestnut=0x572d1e
const ash=0x9a9891,stone=0xb6afa1,earth=0x524334,slate=0x66655c,leaf=0x4d6833,moss=0x6d8039
const north=7.9154625363950775,H=3.797
const ids=new Set(),systems={},L=window.Landmarks||={}
const between=(q,l,h,e=.00014)=>q>=l-e&&q<=h+e
const axes=(x,z,a)=>{
 const c=cos(a),s=sin(a)
 return {x,z,a,c,s,at:(u,v)=>[x+c*u+s*v,z-s*u+c*v],uv:(u,v)=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c]}
}
// Contour knots on the east edge follow the changes in direction of
// the dedicated Greenway, at a 2.337 m perpendicular offset.
const bike=[
 -14.857,-17.637,-19.68,-21.304,-22.702,-23.984,-25.146,-26.202,-27.188,-28.119,-29.035,-29.985,
 -30.998,-32.055,-33.175,-34.375,-35.649,-36.986,-38.386,-39.862,-41.384,-42.949,-44.546,-46.136,
 -47.729,-49.27,-50.59,-51.745,-52.778,-53.683,-54.496,-55.295,-56.035,-56.536,-56.929,-57.202,
 -57.302,-57.196,-56.933,-56.601,-56.273,-55.906,-55.516,-55.127,-54.722,-54.296,-53.927,-53.691,
 -53.567,-53.524,-53.54,-53.584,-53.701,-53.984,-54.493,-55.169,-55.945,-56.773,-57.66,-58.585,
 -59.526,-60.461,-61.399,-62.339,-63.23,-64.055,-64.837,-65.601,-66.331,-67.015,-67.673,-68.291,
 -68.843,-69.32,-69.776,-70.219,-70.652,-71.074,-71.488,-71.895,-72.296,-72.692,-73.085,-73.471,
 -73.828,-74.16,-74.476,-74.783,-75.086,-75.38,-75.663,-75.936,-76.199,-76.45,-76.689,-76.917,
 -77.137,-77.352,-77.567,-77.793,-78.024,-78.254,-78.475,-78.682,-78.867,-79.024,-79.15,-79.253,
 -79.337,-79.4,-79.444,-79.469,-79.473,-79.458,-79.424,-79.378,-79.32,-79.245,-79.148,-79.024,
 -78.866,-78.671,-78.432,-78.167,-77.899,-77.628,-77.355,-77.078,-76.799,-76.518,-76.234,-75.948,
 -75.66,-75.37,-75.079,-74.786,-74.491,-74.195,-73.898,-73.6,-73.3,-73,-72.7,-72.398,
 -72.097,-71.795,-71.493,-71.191,-70.889,-70.587,-70.286,-69.985,-69.685,-69.386,-69.088,-68.79,
 -68.494,-68.2,-67.906,-67.615,-67.325,-67.037,-66.751,-66.468,-66.186,-65.907,-65.63,-65.355,
 -65.081,-64.809,-64.538,-64.269,-64.001,-63.733,-63.467,-63.201,-62.936,-62.672,-62.407,-62.143,
 -61.879,-61.614,-61.349,-61.084,-60.818,-60.552,-60.286,-60.021,-59.758,-59.495,-59.233,-58.972,
 -58.711,-58.451,-58.192,-57.932,-57.673,-57.414,-57.154,-56.895,-56.635,-56.374,-56.114,-55.852,
 -55.59,-55.327,-55.063,-54.797,-54.531,-54.263,-53.994,-53.724,-53.451,-53.177,-52.901,-52.624,
 -52.344,-52.061,-51.777,-51.492,-51.204,-50.915,-50.624,-50.332,-50.038,-49.744,-49.448,-49.15,
 -48.852,-48.553,-48.253,-47.953,-47.652,-47.35,-47.048,-46.745,-46.442,-46.139,-45.836,-45.533,
 -45.23,-44.927,-44.624,-44.322,-44.02,-43.719,-43.418,-43.118,-42.819,-42.52,-42.223,-41.925,
 -41.627,-41.329,-41.03,-40.732,-40.434,-40.136,-39.838,-39.541,-39.244,-38.948,-38.652,-38.358,
 -38.065,-37.772,-37.481,-37.192,-36.903,-36.615,
]
function east(z){
 const x=clamp((-z-398)*.5,0,bike.length-1),i=floor(x)
 return mix(bike[i],bike[i+1]??bike[i],x-i)
}
let relief=null
const ground=(x,z)=>relief?relief(...window.ChelseaPiers.world(x,z)):3.74
const edgeY=(x,z)=>z>=-757?H:ground(x,z)+.057
function rectTest(q,x,z,d=0){
 const [cx,cz,w,h,a=0]=q,u=x-cx,v=z-cz
 if(abs(u)>w+h+d||abs(v)>w+h+d)return false
 return abs(u*cos(a)-v*sin(a))<w+d&&abs(u*sin(a)+v*cos(a))<h+d
}
function onLine(x,z,p,q,margin){
 const [u,v]=p,dx=q[0]-u,dz=q[1]-v
 const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz))
 return (x-u-t*dx)**2+(z-v-t*dz)**2<margin**2
}
function owner(key,label,x,z,lon,lat,w,depth,h,bins,data){
 const cfg={x,z,key,...data}
 systems[key]=cfg
 for(let bin of bins)ids.add(bin)
 L[key]={
    label,lon,lat,north,w,depth,h,bins,ignoreBins:bins,absoluteY:true,
    nearRange:57,midRange:261,phased:true,phaseMid:true,phaseFar:true,
    init(k){relief=k.height},
    walk(u,v,eye){return cfg.path(u+x,v+z,eye)},
    block(u,v,eye){return cfg.block(u+x,v+z,eye)},
    build(k,b,lod){build(k,b,cfg,lod)},
    access:{x,z,deck:'walk',route:track=>track.map(([u,v])=>[u-x,v-z])},
    ...(data.prepareView?{prepareView:data.prepareView}:{})
 }
}
const assets=new WeakMap()
function materials(k){
 if(assets.has(k))return assets.get(k)
 const {T}=k,r=k.rng(668291)
 function texture(n,fn,rough=.779,metal=.017){
   const map=k.tex(n,n,fn)
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.anisotropy=k.eco?2:4
   return new T.MeshStandardMaterial({map,roughness:rough,metalness:metal,side:T.DoubleSide})
 }
 function paving(g,n,wood,col,w,d){
    g.fillStyle=wood?'#41372b':'#7c756d';g.fillRect(0,0,n,n)
    const W=n/w,D=n/d
    for(let j=0;j<d;j++)for(let i=-1;i<w;i++){
       const x=(i+(j%2)*.5)*W,y=j*D,h=wood?r()*32-15:r()*13-5
       g.fillStyle='rgb('+col.map(c=>c+h).join(',')+')'
       g.fillRect(x+.514,y+.586,W-1.243,D-1.141)
       g.fillStyle='#ffffff47';g.fillRect(x+1,y+.738,W-1.364,.891)
       if(wood){
          g.fillStyle='#23180f9f'
          for(let a of [x+4.2,x+W-4.1])for(let b of [y+D*.236,y+D*.719]){
             g.beginPath();g.arc(a,b,1.175,0,tau);g.fill()
          }
       }
    }
    for(let i=0;i<4226;i++){
       g.fillStyle=r()>.5?'#34231422':'#fffeda2b'
       g.fillRect(r()*n,r()*n,.84+r()**2*(wood?47:2),.431+r()*1.237)
    }
 }
 const boards=texture(512,(g,n)=>paving(g,n,true,[158,145,126],2,30),.727)
 const granite=texture(256,(g,n)=>paving(g,n,false,[177,173,164],7,13),.791)
 const ashlar=texture(256,(g,n)=>paving(g,n,false,[159,153,144],9,8),.842)
 function field(base,green,strength){
    return texture(green?256:128,(g,n)=>{
       const raw=g.createImageData(n,n)
       for(let j=0;j<n;j++){
          const z=tau*j/n,a=.125*cos(z*8)+.053*sin(z*31)
          for(let i=0;i<n;i++){
             const x=tau*i/n,q=(j*n+i)*4
             const f=.838+strength*(.502*r()+.347*r()+.108*r()-.307)+
                (green?.024*sin(x*3+2*sin(z))+.021*sin(z*2+.7*cos(x))+.018*sin(x*9-z*5)+.071*a:0)
             for(let d=0;d<3;d++)raw.data[q+d]=base[d]*f+(r()-.5)*11
             raw.data[q+3]=255
          }
       }
       g.putImageData(raw,0,0)
       if(green)for(let i=0;i<4509;i++){
          g.fillStyle=i%2?'#e8d77b35':'#2f391f5b'
          const x=r()*n,z=r()*n
          g.fillRect(x,z,.62+r(),.63+r()*2.971)
       }
    },.931,.001)
 }
 const grass=field([95,116,57],true,1.041)
 grass.vertexColors=true
 const chips=field([127,128,123],false,1.121)
 const rocks=field([167,154,147],false,1.17)
 rocks.vertexColors=true
 const fabric=new T.MeshStandardMaterial({color:0x21779f,side:T.DoubleSide,roughness:.981,emissive:0x0b171e})
 const lamps=new T.MeshBasicMaterial({color:0xffefca,toneMapped:false})
 const panels=k.tex(512,1024,g=>{
    const names=['Pier 62','Pier 63 Lawn','Pier 64','Stonefield','W 23 Street','Pier 66','Boathouse','Long Time','Frying Pan','Maritime','Café','Chelsea Piers','W 26 Street','Kayak Launch','River Access','Restrooms']
    g.textAlign='center';g.textBaseline='middle'
    for(let i=0;i<16;i++){
       g.fillStyle=i===9||i===8?'#89221d':'#147dab';g.fillRect(0,64*i,512,64)
       g.fillStyle='#eff2ec';g.font='bold 51px Arial';g.fillText(names[i],261,64*i+34,462)
    }
 })
 const labels=new T.MeshStandardMaterial({map:panels,roughness:.767})
 const suite={fabric,grass,rocks,chips,lamps,boards,granite,ashlar,labels}
 assets.set(k,suite)
 return suite
}
const diffuse={grass:0x70854b,rocks:0x51493f,chips:0x7b7b75,boards:0x928575,granite:0xb1ada3,ashlar:0x9e988e}
function build(k,b,cfg,lod=0){
 const {T,box:B,rod:R,group:G}=k,near=lod===0,far=lod===2,fine=near&&!k.eco
 const m=far?diffuse:materials(k)
 function sheet(p,I,mat,uv,rgb){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    if(rgb)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(I);g.computeVertexNormals();k.add(g,mat);g.dispose()
 }
 function patch(points,mat,uv,reverse=false){
    sheet(points.flat(),points.length===3?(reverse?[0,2,1]:[0,1,2]):(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3]),mat,uv)
 }
 function top(points,y,mat,d=3.276,a=0){
    const c=cos(a)/d,s=sin(a)/d
    const uv=points.flatMap(([x,z])=>[x*c-z*s,x*s+z*c])
    patch(points.map(([x,z])=>[x,y,z]),mat,uv)
 }
 function box(i,j,x,z,mat,y=0,d=3.276,angle=0){top([[i,x],[i,z],[j,z],[j,x]],y,mat,d,angle)}
 function beam(a,b,w,h,col,ex=0){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=hypot(x,z)
    if(hypot(d,y)<.0001)return
    B((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,h,hypot(d,y)+ex,col,atan2(x,z),-atan2(y,d))
 }
 function bar(a,b,r,col,n=6){R(...a,...b,r,col,n)}
 const t={k,b,T,B,R,G,m,near,fine,far,patch,top,box,sheet,beam,bar}
 G(b.x,0,b.z,b.ry,()=>G(-cfg.x,0,-cfg.z,0,()=>cfg.make(t)))
}
function guest(k,x,y,z,angle,seat,role='view'){
 const p=k.frame().elements
 ;(k.parent.userData.diners??=[]).push([p[12]+p[0]*x+p[8]*z,p[14]+p[2]*x+p[10]*z,atan2(p[8],p[10])+angle,p[13]+y,seat,role==='diner',.049*sin(x+z),false,role])
}
// Every green, path and curb is part of the same joined strip. The
// player samples the actual two triangles, including on the cross slopes.
function strip(values,types,point=(x,z)=>[x,z],step=1.81){
 const list=[]
 function add(row){
    for(let r=list.at(-1),i=1;r&&i<row.length;i+=2)if(row[i]<=row[i-2]&&i>1)throw Error('Reversed park path '+row.slice(0,8))
    list.push(row)
 }
 for(let j=1;j<values.length;j++){
    const a=values[j-1],b=values[j],n=ceil((b[0]-a[0])/step)
    if(j===1)add(a)
    for(let i=1;i<=n;i++)add(b.map((v,k)=>mix(a[k],v,i/n)))
 }
 const yAt=(x,z)=>{
    if(!between(z,list[0][0],list.at(-1)[0]))return null
    let low=0,high=list.length-1
    while(low+1<high){
       const j=(low+high)>>1
       if(list[j][0]>z)high=j
       else low=j
    }
    const a=list[low],b=list[high],u=clamp((z-a[0])/(b[0]-a[0]))
    let sx=mix(a[1],b[1],u)
    if(x<sx-.0002)return null
    for(let i=3;i<a.length;i+=2){
       const ex=mix(a[i],b[i],u)
       if(x>ex+.0002){sx=ex;continue}
       const mid=mix(a[i-2],b[i],u)
       const y=mix(a[i-1],b[i+1],u)
       if(x<=mid&&mid-sx>.0001)return mix(mix(a[i-1],b[i-1],u),y,clamp((x-sx)/(mid-sx)))
       if(ex-mid>.0001)return mix(y,mix(a[i+1],b[i+1],u),clamp((x-mid)/(ex-mid)))
       return y
    }
    return null
 }
 const make=(t,materials=types,rotation=0)=>{
    const acc=new Map()
    const c=cos(rotation),s=sin(rotation)
    for(let i=0;i<materials.length;i++){
       const key=materials[i],mat=t.m[key]||key
       if(!mat)continue
       const A=acc.get(mat)||{p:[],I:[],uv:[]}
       const d=key==='grass'?5.69:key==='chips'?2.289:key==='boards'?4.869:3.681
       const {p,I,uv}=A
       for(let j=0;j<list.length;j++){
          const row=list[j],k=p.length/3
          for(let h=1+2*i;h<=3+2*i;h+=2){
             const x=row[h],z=row[0],[u,v]=point(x,z)
             p.push(u,row[h+1],v);uv.push((x*c-z*s)/d,(x*s+z*c)/d)
          }
          if(j)I.push(k-2,k,k+1,k-2,k+1,k-1)
       }
       acc.set(mat,A)
    }
    for(let [mat,{p,I,uv}] of acc){
       let colors
       if(mat===t.m.grass&&!t.far){
          colors=[]
          for(let i=0;i<p.length;i+=3){
             const x=p[i],z=p[i+2],h=p[i+1]
             const q=.954+.151*sin(x*.28+sin(z*.51))+.121*cos(z*.381+.199*x)+.072*cos(x*2.419+z*1.681)
             const d=.097*sin(x*.519+z*.44-h*.26)
             colors.push(q+d,q-d*.333,q-d*.612)
          }
       }
       t.sheet(p,I,mat,uv,colors)
    }
 }
 return {list,yAt,make}
}
function samples(data,maxStep=2){
 const rows=[]
 for(let j=1;j<data.length;j++){
    const a=data[j-1],b=data[j],n=ceil((b[0]-a[0])/maxStep)
    if(j===1)rows.push(a)
    for(let i=1;i<=n;i++)rows.push(b.map((v,k)=>mix(a[k],v,i/n)))
 }
 return rows
}
function fits(line,x,z){
 for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i]
    if(b[0]>=z)return mix(a[1],b[1],clamp((z-a[0])/(b[0]-a[0])))
 }
 return line.at(-1)[1]
}
function stairsRow(row){
 const [x,z,a,w,h]=row
 return [x,z,w*.5,.282,a]
}
// Stainless promenade rail, concrete edge beam and separate battered
// timber fenders. The same knots drive guard contacts at the water.
function edge(line,r=.378){
 return (x,z)=>{
    for(let i=1;i<line.length;i++)if(onLine(x,z,line[i-1],line[i],r))return true
    return false
 }
}
function quay(t,line,{posts=true,rail=true,rings=true}={}){
 const {B,R,G,k,m,near,fine,far,beam,bar}=t
 for(let j=1;j<line.length;j++){
    const [x,z,y=H]=line[j-1],[X,Z,Y=H]=line[j],dx=X-x,dz=Z-z,d=hypot(dx,dz)
    const n=ceil(d/(far?5.34:2.675)),a=atan2(dx,dz)
    const at=(u,h)=>[x+dx*u,mix(y,Y,u)+h,z+dz*u]
    if(posts){
       beam(at(0,-.639),at(1,-.639),.261,1.256,ash)
       beam(at(0,-1.356),at(1,-1.356),.323,.268,slate)
       if(!far)beam(at(0,-1.944),at(1,-1.944),.281,.218,0x484039)
    }
    if(rail){
       bar(at(0,1.076),at(1,1.076),.052,silver,7)
       if(!far){
          beam(at(0,.126),at(1,.126),.067,.059,steel)
          for(let h of near?[.308,.508,.701,.883]:[.349,.814])bar(at(0,h),at(1,h),.0159,alloy,4)
       }
    }
    for(let i=0;i<n;i++){
       const [u,v,w]=at((i+.031)/n,0)
       if(posts&&(i%2===0||far)){
          R(u,-1.081,w,u,v-1.142,w,.259,iron,far?5:7)
          if(near){
             R(u,v-1.635,w,u,v-1.531,w,.294,zinc,7)
             R(u,v-2.557,w,u,v-2.407,w,.286,gun,7)
             R(u,-.23,w,u,.307,w,.267,0x43534a,7)
          }
       }
       if(!far&&rail){
          B(u,v+.541,w,.057,1.069,.096,steel,a)
          B(u,v+.083,w,.119,.117,.171,zinc,a)
          if(fine){
             B(u,v+1.049,w,.131,.096,.09,alloy,a)
             B(u,v+.035,w,.201,.061,.2,gun,a)
          }
       }
    }
    if(rings&&!far&&d>35)for(let i=0;i<d-23;i+=67){
       const [u,v,w]=at((i+22.35)/d,.539)
       G(u,v,w,a,()=>{
          B(0,0,0,.181,.463,.762,red)
          R(-.117,0,0,.116,0,0,.398,red,near?15:8)
          for(let s of S){
             R(s*.109,0,0,s*.128,0,0,.275,white,13)
             R(s*.124,0,0,s*.137,0,0,.177,red,11)
             if(fine)for(let h of [-1,1])B(s*.138,.212*h,0,.009,.142,.047,red)
          }
       })
    }
 }
}
function lamp(t,x,z,angle,y=H,banner=false){
 const {R,B,G,k,m,near,fine,bar}=t
 const pole=0x708d90
 G(x,y,z,angle,()=>{
    R(0,.029,0,0,6.124,0,.081,pole,near?9:6)
    R(0,.016,0,0,.731,0,.173,pole,9)
    R(0,.719,0,0,1.543,0,.124,pole,9)
    B(.127,5.218,0,1.668,.094,.088,pole)
    R(.819,5.211,0,.819,4.74,0,.043,pole,5)
    R(.819,4.693,0,.819,4.769,0,.284,gun,8)
    k.sphere(.819,4.617,0,.174,.158,.174,m.lamps)
    if(banner){
       for(let v of [2.879,4.184])B(-.368,v,0,.81,.042,.047,pole)
       const col=[0x68284d,0x46599c,0x3b897e,0xeebb33,0xee9126,0xa02c22]
       for(let j=0;j<6;j++)B(-.411,3.005+j*.212,0,.624,.212,.014,col[j])
    }
    if(near){
       R(0,5.874,0,.813,5.212,0,.036,pole,5)
       R(-.616,5.219,0,0,5.82,0,.029,pole,5)
       R(0,6.118,0,0,6.293,0,.037,pole,5)
       B(0,.047,0,.478,.086,.461,alloy)
       if(fine)for(let j=0;j<10;j++){
          const u=sin(j*tau/10),v=cos(j*tau/10)
          B(u*.124,1.098,v*.124,.028,.731,.057,pole,j*tau/10)
       }
    }
 })
}
function post(t,row){
 const {B,G,patch,near,m}=t,[x,z,a,labels,y=H]=row
 G(x,y,z,a,()=>{
    B(0,1.586,0,.082,3.166,.074,steel)
    B(0,.065,0,.187,.102,.195,zinc)
    for(let i=0;i<labels.length;i++){
       const [id,angle]=labels[i]
       G(0,2.946-i*.216,0,angle,()=>{
          B(-.594,0,0,1.078,.174,.032,blue)
          B(-.071,0,0,.094,.136,.063,gun)
          patch([[-1.134,.093,.012],[-1.224,0,.012],[-1.134,-.093,.012]],blue)
          if(!near)return
          for(let sign of S)G(0,0,0,sign>0?0:pi,()=>{
             const j=-.594*sign,v=(15-id)/16+.001,w=(16-id)/16-.001
             patch([[j-.523,-.078,.021],[j+.523,-.078,.021],[j+.523,.078,.021],[j-.523,.078,.021]],m.labels,[0,v,1,v,1,w,0,w])
          })
       })
    }
 })
}
// Cleaved stone seat blocks. A slight cant and distinct broken corners
// keep the rocks separate even at the tightly joined ends.
function stoneSeat(t,[x,z,a,w,d,h],y,i=0,tall=false){
 const {k,G,B,m,patch,near,far,sheet}=t,r=k.rng(936123+i*19)
 G(x,y,z,a,()=>{
    const l=w*.5,v=d*.5,ch=.09+r()*.078
    const corners=[[-l,v*(.34+r()*.57)],[-l*.835,v*.953],[l*.779,v],[l,v*.7],
       [l*.99,-v*.579],[l*(.698+r()*.225),-v],[-l*.849,-v*.961],[-l*.992,-v*.613]]
    const p=[],uv=[],I=[]
    const levels=far?[0,1]:tall?[0,.348,.751,1]:[0,.781,1]
    for(let b=0;b<levels.length;b++){
       const j=levels[b]
       for(let [ii,[u,z]] of corners.entries()){
          const e=j===1?1-ch*(tall?1.742:.469):j===0?.969:1
          const dx=(r()-.5)*min(w,.737)*(tall?.354:.076),dz=(r()-.5)*min(d,.637)*(tall?.387:.097)
          const lean=tall?j*(i%2?1:-1)*.189:0
          const px=u*e+dx+lean,py=j*h+(j===0?-.41:(r()-.5)*(tall?.347:.05))+(tall?.234:.041)*z,pz=z*e+dz-lean*.45
          p.push(px,py,pz);uv.push(px*.487+py*.252,pz*.587+py*.203)
          const j0=b*8+ii,j1=b*8+(ii+1)%8
          if(b)I.push(j0-8,j1-8,j1,j0-8,j1,j0)
       }
    }
    const top=(levels.length-1)*8
    for(let j=1;j<7;j++)I.push(top,top+j,top+j+1)
    const tint=(tall?[[1.01,.993,.91],[.841,.738,.611],[.831,.697,.631],[.406,.448,.508],[.799,.477,.419],[.744,.779,.698],[.373,.351,.354]][i%7]:[.274,.255,.239])
    sheet(p,I,m.rocks,uv,p.map((v,j)=>tint[j%3]*(.717+.434*r()+.113*v)))
    if(near&&i%2===0&&!tall)B(-.081,.245,.062,w*.778,min(h*.532,.269),d*.763,earth)
 })
}
function bench(t,row,y,i){
 const {B,G,R,k,m,near,fine}=t,[x,z,a,w=2.323]=row
 G(x,y,z,a,()=>{
    for(let u of S){
       B(w*.371*u,.218,.031,.074,.433,.661,steel)
       B(w*.371*u,.047,.031,.124,.077,.692,gun)
    }
    if(!near){
       B(0,.429,.051,w,.09,.518,alloy)
       B(0,.722,-.268,w,.557,.103,silver,0,-.137)
       return
    }
    for(let j=-3;j<8;j++){
       const a=clamp(j/6.082)*half
       const y=.441+.441*(1-cos(a))+.077*j/7
       const z=j<=0?-.072-j*.113:-.072-.259*sin(a)-.008*j
       B(0,y,z,w-.023,.054,.086,[steel,alloy,0x939994,silver,0x969590][(j+3+i*2)%5],0,a)
    }
    for(let u of S){
       B(w*.371*u,.53,-.192,.083,.286,.101,gun,0,-.624)
       B(w*.371*u,.757,-.351,.067,.388,.072,steel,0,-.157)
       if(fine){
          R(w*.371*u,.297,.186,w*.371*u,.644,.142,.027,alloy,6)
          R(w*.371*u,.644,.142,w*.371*u,.645,-.259,.026,alloy,6)
       }
    }
    if(i%3!==1)guest(k,i%2?.377:-.254,0,.086,0,.467,i%5?'view':'photo')
 })
}
function furniture(t,p,c){
 const {near,far,k}=t
 if(p.stones)k.phases(function stoneSeats(){
    for(let [i,row] of p.stones.entries())stoneSeat(t,row,c(...row),i,p.tall)
 })
 if(far)return
 if(p.lamps)k.phases(function pierLights(){
    for(let [x,z,a,b] of p.lamps)lamp(t,x,z,a,c(x,z),b)
 })
 if(p.benches)k.phases(function pierSeats(){
    for(let [i,row] of p.benches.entries())bench(t,row,c(...row),i)
 })
 for(let row of p.signs||[])post(t,[...row,c(...row)])
}
function obstacles(p){
 const rocks=(p.stones||[]).map(([x,z,a,w,d])=>[x,z,w*.474,d*.468,a])
 const seats=(p.benches||[]).map(([x,z,a,w=2.323])=>[x,z,w*.5,.342,a])
 const dots=[...p.signs||[],...p.lamps||[]]
 return (x,z)=>dots.some(([u,v])=>(x-u)**2+(z-v)**2<.307**2)||rocks.some(q=>rectTest(q,x,z,.106))||seats.some(q=>rectTest(q,x,z,.133))
}
function grove(t,name,points,floorY,flowers=[]){
 const {k,far,near,B,R}=t
 const planted=k.world?.motion?.t?.planted,r=k.rng(637701+points.length)
 const rows=[],cedar=[]
 if(!far)for(let [x,z,height,span,type,trunk=.187] of points){
    const y=floorY(x,z)
    if(y!=null)(type===-1?cedar:rows).push([x,y-.094,z,height,span,trunk,type,tau*r()])
 }
 if(cedar.length)k.phases(function cedarGrove(){cedars(t,cedar)})
 if(rows.length&&planted)k.phases(function waterfrontTrees(){planted(rows,{name,far:!near})})
 if(far){
    for(let [x,z,h,d] of points){
       const y=floorY(x,z)
       if(y!=null&&r()>.494)k.sphere(x,y+.652*h,z,d*.918,h*.298,d*.914,0x526638)
    }
 }
 if(near&&planted&&flowers.length)k.phases(function borders(){
    const garden=window.CityBotanical?.(k,{name:name+' · border',seed:637177+points.length,fine:!k.eco})
    if(!garden)return
    for(let [x,z,a,b,angle,flower,kind,density=1] of flowers){
       const n=min(62,round(a*b*(k.eco?1.441:2.097)*density))
       for(let j=0;j<n;j++){
          const s=sqrt((j+.751)/n),p=j*2.39996,u=(a-.271)*s*cos(p),v=(b-.205)*s*sin(p)
          const X=x+u*cos(angle)+v*sin(angle),Z=z+v*cos(angle)-u*sin(angle)
          const y=floorY(X,Z)
          if(y==null)continue
          const color=typeof flower==='object'?flower[floor(r()*flower.length)]:flower
          const name=kind==='mix'?(j%5===0?'grass':j%4===1?'laurel':'hydrangea'):kind
          const scale=kind==='grass'?.857:1
          garden.add(name,X,y-.109,Z,(.662+r()*.966)*scale,(.491+r()*.606)*scale,color,
             {yaw:p,aspect:.711+r()*.429,foliage:j%19===0?'gold':undefined})
       }
    }
    garden.flush()
 })
}
// Cascading needle sprays on the measured cedar groups at each side of
// the bowl. Fronds share a single cutout. Their V profiles face the sun
// while the tips hang below the inner branch and break the outline.
function cedars(t,list){
 const {k,m,T,B,R,G,near,far,sheet}=t
 if(!list.length||far)return
 if(!m.spruce){
    const map=k.tex(256,256,(g,n)=>{
       const r=k.rng(640092)
       function stroke(x,y,u,v,w,tone){
          g.lineWidth=w;g.strokeStyle=tone;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
       }
       stroke(128,256,126,11,4.391,'#4f5138')
       const tones=['#344e38','#385734','#3b5f42','#49613b','#425c3d','#596a43','#586744','#708152']
       for(let j=0;j<29;j++)for(let side of S){
          const q=(j+.712*r())/29
          const y=248-q*216,l=(.693+r()*.285)*(104-86*q**1.787)*side
          const v=.445*abs(l)+12+r()*13
          stroke(128,y,128+l,y-v,3.423,'#394a2e')
          for(let i=0;i<14;i++){
             const f=i/16.63,x=128+f*l,z=y-v*f
             const d=side*(7+r()*17)
             stroke(x,z,x+d,z-8-r()*22,2.144+r()*3.927,tones[floor(r()*tones.length)])
             stroke(x,z,x+d*1.414,z+7-r()*13,2.914+r()*2.679,tones[floor(r()*tones.length)])
          }
       }
    })
    map.anisotropy=k.eco?2:4
    m.spruce=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.915,alphaTest:.35})
 }
 const r=k.rng(630294),p=[],uv=[],I=[]
 for(let [x,y,z,h,d] of list){
    R(x,y,z,x,y+h*.984,z,.177,0x5a4835,7)
    const levels=near?11:8
    for(let layer=0;layer<levels;layer++){
       const f=(layer+.126*r())/levels,count=near?8:5
       const level=y+h*(.217+.778*f)
       for(let j=0;j<count;j++){
          const a=(j+r()*.382)*tau/count+layer*2.39996,c=cos(a),s=sin(a)
          const span=d*(.792+.306*r())*(1-.901*f**1.469)
          const drop=(.317+.166*r())*span*(1-f*.63)
          const steps=near?4:3
          const point=(q,w)=>{
             const run=span*q,extent=w*span*(.147+.29*sin(q*2.381))
             const dy=span*(.079*q-.12*abs(w))-.26*drop*sin(q*3.56)-drop*q*q+h*.069*f*q
             return [x+run*c-extent*s,level+dy,z+run*s+extent*c]
          }
          if(near&&layer%2===0)R(x,level,z,...point(.621,0),.038,0x493d2e,4)
          for(let j=0;j<=steps;j++){
             const q=j/steps
             for(let w of [-1,0,1]){
                const a=p.length/3
                p.push(...point(q,w));uv.push((w+1)*.5,q)
                if(j&&w!==-1)I.push(a-4,a-1,a,a-4,a,a-3)
             }
          }
       }
    }
 }
 sheet(p,I,m.spruce,uv)
}
const atStem=(points,x,z)=>points.some(([u,v,,,,r=.187])=>(u-x)**2+(v-z)**2<(r+.155)**2)
const gardenColors=[0xb75b71,0xbb3d52,0xe5d0ae,0xf1bfde,0xb7678d]
const lavender=[0x7367b2,0x9281cc,0x685a94,0xcebbd6,0x949ccf]
const gardenLip=-433.519,gateSouth=-398.83
const gardenPath=strip(samples([[gardenLip],[-426],[-415],[-408],[gateSouth]],1.02)
 .map(([z])=>[z,-60.538,H,east(z),H]),['granite'])
const entryTables=[[-57.84,-429.319],[-50.537,-427.286],[-57.622,-422.737],[-48.446,-422.894],[-51.227,-417.867]]
const entryBeds=[
 [-55.311,-418.914,2.102,5.814,.547],[-44.987,-420.741,2.621,5.51,.303],
 [-49.878,-408.284,2.782,3.849,-.127],[-57.306,-411.493,2.574,3.187,.2],
 [-41.113,-410.431,5.128,2.24,-.372],[-54.677,-432.138,5.357,1.237,-.019],
 [-35.33,-419.367,2.415,5.29,.207],[-46.388,-431.051,2.131,2.214,.029],
 [-28.122,-404.426,3.676,1.633,-.5],[-34.741,-406.826,1.801,2.46,-.964]
].map(q=>[...q,axes(q[0],q[1],q[4])])
const entryTrees=[
 [-44.813,-417.859,9.427,3.171,2],[-45.32,-423.148,11.92,3.973,6],
 [-34.411,-416.983,9.143,3.05,3],[-36.989,-421.822,10.88,4.022,3],
 [-28.561,-404.756,8.883,3.04,19],[-57.418,-410.689,7.67,2.852,1],
 [-50.203,-406.829,10.16,3.853,4],[-46.77,-431.186,12.117,4.139,2],
 [-55.904,-417.96,8.105,2.879,6]
]
function entryBlock(x,z){
 if(z<gardenLip-.069||z>gateSouth+.082||x< -60.83||x>east(z)+.184)return false
 if(entryTables.some(([u,v])=>(x-u)**2+(z-v)**2<1.327**2))return true
 for(let [u,v,a,b,,q] of entryBeds){
    if((u-x)**2+(v-z)**2>(a+b)**2)continue
    const [l,d]=q.uv(x,z)
    if((l/(a+.095))**2+(d/(b+.095))**2<1)return true
 }
 return false
}
function entry(t){
 const {B,R,G,beam,bar,near,far,fine,m,k,patch}=t
 gardenPath.make(t)
 const flowers=[]
 for(let [i,[x,z,a,b,angle,q]] of entryBeds.entries()){
    const n=far?8:near?23:13,h=H+.259
    const knot=(j,y,d=0)=>{
       const [u,v]=q.at((a-d)*cos(j*tau/n),(b-d)*sin(j*tau/n))
       return [u,y,v]
    }
    for(let j=0;j<n;j++){
       patch([knot(j,h),[x,h,z],knot(j+1,h)],0x594b37)
       patch([knot(j,H+.003),knot(j,h),knot(j+1,h),knot(j+1,H+.003)],ash)
       if(!far)beam(knot(j,h+.061),knot(j+1,h+.061),.197,.124,stone,-.015)
    }
    flowers.push([x,z,a-.014,b-.014,angle,i%2?lavender:gardenColors,'mix',1.538])
 }
 grove(t,'Chelsea Entry Garden',entryTrees,()=>H+.263,flowers)
 if(far)return
 k.phases(function blueParasols(){
    for(let [i,[x,z]] of entryTables.entries())G(x,H,z,.644+i*.319,()=>{
       const p=m.fabric
       R(0,.027,0,0,2.721,0,.043,alloy,7)
       R(0,.056,0,0,.714,0,.079,zinc,8)
       R(0,.743,0,0,.792,0,.512,alloy,near?17:9)
       R(0,.041,0,0,.081,0,.162,gun,8)
       R(0,2.627,0,0,2.776,0,.065,steel,7)
       const knot=(i,r,y)=>[r*cos(i*pi*.25),y,r*sin(i*pi*.25)]
       for(let j=0;j<8;j++){
          const A=knot(j,1.455,2.202),V=knot(j+1,1.455,2.202)
          const C=knot(j+.5,1.322,2.123),D=[0,2.693,0]
          patch([C,A,D],p);patch([V,C,D],p)
          if(near){
             bar([0,2.666,0],A,.016,silver,4)
             bar([0,2.229,0],knot(j,.582,2.493),.011,steel,4)
             patch([A,[A[0],2.083,A[2]],[C[0],2.043,C[2]],C],p)
             patch([C,[C[0],2.043,C[2]],[V[0],2.083,V[2]],V],p)
          }
       }
       for(let j=0;j<4;j++)G(0,0,0,j*half,()=>{
          B(0,.438,.837,.444,.047,.463,alloy)
          B(0,.686,1.065,.439,.419,.039,silver,.002,.103)
          for(let u of S){
             const h=u*.176
             bar([h,.437,.838],[h,.071,.838],.027,zinc,5)
             bar([h,.071,.838],[h*.087,.079,0],.021,steel,5)
             if(near)bar([h,.458,1.043],[h,.921,1.103],.018,alloy,5)
          }
          if(near&&(j+i)%2===0)guest(k,0,0,.819,pi,.46,'diner')
          if(fine&&j===0){
             R(.103,.791,.219,.103,.968,.219,.043,white,7)
             R(.103,.958,.219,.103,.983,.219,.051,carbon,7)
          }
       })
    })
 })
}
// The flared northern and southern promenades enclose the broad low
// field. The asymmetric eastern rim rises around the centre of the bowl.
const shore63=[[-163.441,gardenLip],[-147.963,-544.44],[-121.569,-551.076]]
const rim63=edge(shore63,.426)
const west63=z=>z< -544.44?mix(-121.569,-147.963,(z+551.076)/6.636):mix(-147.963,-163.441,(z+544.44)/(544.44+gardenLip))
const knots63=[
 // z, turf lip at river, inland path axis, half width, crown, west bank, east verge
 [-551.076,-113.71,-84.409,3.785,0,0,0],[-547.646,-117.449,-84.756,3.61,.032,0,.214],
 [-544.44,-124.399,-85.279,3.269,.419,.196,.621],[-540.239,-136.143,-86.197,2.891,.994,.669,.918],
 [-535.056,-139.382,-87.774,2.719,1.432,1.078,.977],[-529.671,-140.196,-90.116,2.517,1.535,.847,1.326],
 [-522.635,-139.595,-93.451,2.476,1.662,.483,1.661],[-511.08,-138.013,-98.129,2.458,1.434,.188,1.828],
 [-504.812,-137.781,-99.557,2.527,1.526,.055,1.668],[-502.716,-137.803,-99.74,2.713,1.628,.041,0],
 [-497.373,-138.136,-99.195,2.954,1.723,.045,0],[-489.17,-139.396,-95.891,2.819,1.823,.052,1.439],
 [-483.986,-140.896,-91.847,2.906,1.811,.138,1.463],[-478.119,-143.353,-85.574,3.042,1.739,.164,1.931],
 [-471.872,-146.216,-79.194,2.687,1.637,.262,1.314],[-466.519,-148.486,-74.942,2.548,1.416,.514,0],
 [-461.219,-149.511,-72.074,2.401,1.528,.727,0],[-456.711,-149.423,-70.527,2.529,1.673,1.137,.587],
 [-451.289,-147.665,-68.966,2.582,1.797,1.374,.754],[-446.88,-144.972,-68.021,2.781,1.686,1.54,.897],
 [-442.329,-138.832,-67.22,3.057,1.537,1.316,.958],[-437.296,-127.56,-66.409,2.791,.881,.597,.534],
 [gardenLip,-120.21,-65.51,2.815,0,0,0]
]
const bowlRows=samples(knots63,1.289).map(([z,x,u,w,h,d,e])=>{
 const a=west63(z),b=east(z),l=u-w,r=u+w,v=l-x,j=b-r
 const shade=clamp((z+551.076)/9)*clamp((-433.519-z)/12)
 return [z,a,H,x,H,x+v*.104,H+d,x+v*.268,H+d*.448,x+v*.442,H+.038*shade,
    x+v*.558,H+.069*shade,x+v*.71,H+h*.353,x+v*.834,H+h*.811,x+v*.916,H+h,
    l,H+.074*shade,r,H+.074*shade,r+j*.217,H+e*.722,r+j*.421,H+e,r+j*.72,H+e*.431,
    b-min(j*.11,3.85),H,b,H]
})
const bowl=strip(bowlRows,['granite',...Array(8).fill('grass'),'ashlar',...Array(4).fill('grass'),'ashlar'])
function path63(x,z){
 if(z>gateSouth+.001||z< -551.077||x< -163.448||x> -14.54)return null
 if(z>gardenLip+.0001)return gardenPath.yAt(x,z)
 return bowl.yAt(x,z)
}
const cedar63=[
 [-142.911,-448.466,9.271,4.441,-1],[-138.116,-445.554,10.74,4.813,-1],
 [-130.479,-442.043,10.615,4.692,-1],[-123.284,-439.021,8.641,4.345,3],
 [-115.234,-437.286,10.69,3.986,6],[-105.221,-436.987,8.227,3.981,2],
 [-92.471,-438.567,9.583,3.931,19],[-83.236,-443.017,8.928,4.018,1],
 [-78.180,-448.873,10.649,4.276,4],[-78.869,-455.817,10.377,4.115,6],
 [-85.125,-467.991,9.06,3.746,4],[-94.873,-477.886,10.106,4.14,4],
 [-104.836,-489.869,11.345,4.417,6],[-107.018,-500.511,13.336,4.291,19],
 [-106.449,-508.019,9.969,4.308,4],[-103.919,-519.069,11.971,4.446,1],
 [-98.307,-530.119,10.518,3.953,2],[-92.58,-540.005,9.81,3.662,6],
 [-126.49,-529.924,6.261,3.56,-1],[-129.345,-540.923,7.341,3.073,-1],
 [-136.326,-450.416,6.216,3.057,-1],[-133.097,-446.811,6.543,3.799,-1],
 [-111.289,-539.294,10.452,4.922,1],[-122.065,-534.185,11.794,4.992,-1],
 [-135.016,-531.493,9.443,4.473,-1],[-134.424,-523.537,9.804,4.211,-1],
 [-124.771,-525.403,10.348,4.019,-1],[-132.885,-539.281,8.702,3.849,-1],
 [-116.163,-543.892,9.649,3.927,3],[-99.851,-540.492,11.714,4.823,2],
 [-57.522,-439.297,8.952,3.418,1],[-55.492,-448.339,11.618,4.435,1],
 [-62.081,-455.61,9.419,3.911,19],[-65.583,-451.313,9.732,3.977,3],
 [-67.693,-472.538,10.687,3.722,19],[-72.491,-478.659,10.186,4.21,1],
 [-80.07,-483.244,10.056,4.931,4],[-65.719,-489.069,10.347,4.798,3],
 [-83.564,-493.886,9.934,4.653,19],[-72.609,-508.228,11.907,4.831,3],
 [-62.972,-508.011,10.952,4.176,4],[-85.398,-510.15,11.943,4.254,3],
 [-82.433,-522.88,10.253,4.411,1],[-69.881,-518.226,10.386,4.981,2],
 [-75.775,-532.489,11.741,5.118,4],[-81.477,-542.71,10.416,4.072,1],
 [-50.717,-442.941,10.416,3.58,3],[-49.427,-437.141,9.684,3.472,2]
]
const decor63={
 stones:[
    [-149.027,-453.351,-1.405,4.831,1.109,.561],[-149.277,-458.271,-1.592,4.908,1.143,.59],
    [-148.975,-462.802,-1.751,4.124,1.213,.546],[-147.957,-466.641,-1.93,3.929,1.233,.563],
    [-146.578,-470.014,-2.011,3.412,1.076,.524],[-153.822,-457.623,-1.499,4.942,1.217,.542],
    [-153.493,-462.135,-1.781,4.051,1.488,.581],[-151.872,-464.913,-1.715,3.225,.984,.541],
    [-140.594,-482.225,-1.893,4.916,1.278,.57],[-139.053,-487.336,-1.831,5.622,1.217,.547],
    [-138.213,-492.426,-1.676,4.691,1.131,.551],[-137.832,-497.071,-1.618,4.46,1.323,.558],
    [-137.718,-501.733,-1.533,4.717,1.291,.549],[-137.973,-506.157,-1.451,4.132,1.112,.544],
    [-138.315,-510.638,-1.467,4.834,1.171,.512],[-139.011,-516.381,-1.424,6.517,1.157,.516]
 ],
 lamps:[[-161.403,-439.42,-.139],[-157.283,-469.465,-.138],[-152.93,-500.603,-.138],
    [-148.956,-529.466,-.138],[-128.973,-547.899,1.338],[-62.31,-445.746,3.56,1],
    [-78.715,-474.311,3.681,1],[-95.978,-504.463,3.115,1],[-88.651,-533.798,2.814,1],
    [-55.152,-407.921,3.165],[-63.093,-467.345,2.951],[-62.372,-502.117,2.91]],
 signs:[[-64.841,-459.921,.166,[[0,-half],[1,0],[2,half],[4,pi]]],
    [-142.628,-539.31,.314,[[3,half],[2,half],[0,-half]]],
    [-61.52,-497.43,-.016,[[2,half],[0,-half],[1,0]]],
    [-59.687,-406.144,.286,[[0,0],[1,half],[4,pi]]]],
 benches:[[-147.721,-445.337,-.491],[-103.102,-499.729,-1.543],[-74.984,-454.524,-1.267],
    [-96.062,-524.662,-1.965],[-86.974,-484.447,2.163],[-70.79,-438.142,-1.63]]
}
const objects63=obstacles(decor63)
function block63(x,z){
 if(z>gateSouth+.078||z< -551.34||x< -163.761||x> -14.476)return false
 return rim63(x,z)||objects63(x,z)||entryBlock(x,z)||atStem(cedar63,x,z)
}
function make63(t){
 const {k,far,near}=t
 k.phases(function uplandPath(){entry(t)},function contours(){bowl.make(t,undefined,-.396)},function lowQuay(){quay(t,shore63)})
 furniture(t,decor63,path63)
 const border=[
   [-60.618,-449.64,2.772,7.393,.218,lavender,'grass'],[-125.421,-536.789,7.625,2.762,-.229,gardenColors,'mix'],
   [-80.973,-515.651,7.371,4.558,-.039,lavender,'mix'],[-133.983,-449.828,5.32,2.163,.181,gardenColors,'grass'],
   [-110.34,-505.082,2.407,6.884,.265,lavender,'grass'],[-80.747,-451.467,3.287,4.721,-.708,lavender,'mix'],
   [-68.552,-480.341,3.382,6.251,.34,gardenColors,'mix']
 ]
 grove(t,'Chelsea Lawn Bowl',cedar63,path63,border)
}
owner('chelsea63','Pier 63 · Chelsea Lawn Bowl',-91,-465,-74.00901597743093,40.749201227771856,168,183,18,[],
 {path:path63,block:block63,make:make63})
// The Stonefield scatter was charted individually on the 2024 orthos.
// Long and short axes follow each exposed rock, with heights estimated
// independently from the oblique shadows.
const shoreStone=[[-121.569,-551.076],[-115.029,-594.727]],rimStone=edge(shoreStone,.443)
const stoneStrip=strip(samples([
 [-594.727,-116,-105,-84.902,2.236,0],[-590.897,-115.96,-101.79,-85.723,1.354,.171],
 [-586.703,-115.26,-96.216,-86.682,1.117,.364],[-581.674,-115.26,-90.998,-88.218,1.032,.482],
 [-575.579,-115.36,-92.593,-90.413,.949,.633],[-570.327,-115.892,-95.441,-93.134,1.017,.681],
 [-565.864,-116.208,-98.791,-96.117,1.124,.797],[-560.614,-116.816,-103.361,-101.387,1.257,.684],
 [-556.616,-117.382,-108.761,-106.199,1.641,.518],[-554.426,-117.512,-111.853,-109.198,1.761,.286],
 [-551.076,-117.52,-114.691,-112.117,2.308,0]
],1.202).map(([z,,,u,w,d])=>{
 const x=mix(-115.029,-121.569,(z+594.727)/43.651),a=east(z),c=x+3.212
 const l=u-w,r=u+w,v=mix(r,a,.52),b=max(a-4.298,r+.787*(a-r)),f=v
 return [z,x,H,c,H,l,H+.004,r,H+.015,f,H+d,b,H+.031,a,H]
}),['granite','chips','granite','grass','grass','ashlar'])
const stoneDecor={
 tall:true,
 stones:[
    [-103.098,-587.463,.148,2.434,2.126,1.545],[-97.776,-587.913,-.433,2.074,1.991,1.809],
    [-94.03,-585.679,-.081,1.931,1.487,1.409],[-91.473,-583.628,.368,2.127,1.759,1.497],
    [-99.046,-583.628,-.17,2.155,1.776,1.16],[-101.922,-583.348,-1.053,2.367,1.458,1.469],
    [-104.646,-582.516,-.941,1.898,1.478,1.173],[-105.994,-580.779,-1.144,1.118,1.022,.969],
    [-103.026,-578.67,.094,2.26,1.983,1.351],[-99.097,-579.101,-.147,2.075,1.874,1.341],
    [-97.312,-580.651,-.133,1.191,1.257,1.013],[-95.791,-581.193,.545,1.586,1.457,1.101],
    [-91.146,-578.281,.161,1.328,1.732,1.519],[-95.092,-576.268,.427,1.958,1.491,1.161],
    [-97.523,-574.352,.371,1.263,1.168,1.061],[-102.078,-576.388,.913,1.678,1.258,1.126],
    [-102.681,-570.781,-.671,3.007,1.527,1.094],[-105.893,-568.137,.052,3.559,1.619,1.102],
    [-114.917,-565.249,-.985,3.044,1.422,1.189],[-115.302,-571.562,-.971,2.598,1.873,1.57],
    [-111.979,-580.505,.066,2.719,1.677,3.128],[-110.813,-584.808,-1.192,4.438,2.335,1.362]
 ],
 lamps:[[-119.154,-561.379,.288],[-114.869,-590.918,.083],[-108.884,-565.119,1.794]],
 signs:[[-109.239,-556.019,.597,[[3,half],[2,half],[1,-half]]]]
}
const stoneObjects=obstacles(stoneDecor)
const native=[
 [-112.546,-566.809,8.834,3.692,1],[-115.642,-561.24,7.586,3.778,4],
 [-106.8,-587.658,8.943,3.783,19],[-100.639,-590.893,8.272,4.216,3],
 [-82.278,-582.324,9.772,3.177,4],[-83.996,-570.219,10.194,3.871,2],
 [-90.734,-559.567,9.213,3.87,6],[-98.264,-554.865,10.484,4.115,2],
 [-80.276,-559.513,11.405,4.245,3]
]
function stoneField(t){
 const {k,far,near,beam}=t
 k.phases(function gravel(){stoneStrip.make(t)},function railing(){quay(t,shoreStone)})
 furniture(t,stoneDecor,stoneStrip.yAt)
 grove(t,'Stonefield · native garden',native,stoneStrip.yAt,[
    [-85.484,-571.524,2.439,8.116,.367,lavender,'mix'],
    [-92.267,-559.381,6.771,2.138,-.792,[0xe1cb8e,0xbbb581,0xb88662],'grass'],
    [-83.529,-556.124,3.196,5.926,.582,lavender,'mix'],
    [-112.418,-570.478,2.095,6.351,.296,lavender,'grass']
 ])
 if(near){
    for(let [y,x,z] of [[3.797,-114.942,-560.934],[3.797,-104.118,-566.311]]){
       t.R(x,y,z,x,y+3.128,z,.056,steel,6)
       k.sphere(x,y+3.183,z,.16,.169,.159,t.m.lamps,6)
    }
    for(let j=1;j<stoneStrip.list.length;j++){
       const a=stoneStrip.list[j-1],b=stoneStrip.list[j]
       beam([a[5],a[6]+.04,a[0]],[b[5],b[6]+.04,b[0]],.069,.087,slate,-.003)
    }
 }
}
const X64=-115.029,Z64=-594.727,L64=152.65,W64=31.011
const d64=143.295/L64,f64=52.62/L64,e64=4.493/W64,h64=32.54/W64,J64=e64*f64+d64*h64
const pick64=(x,z)=>[X64+e64*x+d64*z,Z64-h64*x+f64*z]
const axis64=(x,z)=>[(f64*(x-X64)-d64*(z-Z64))/J64,(h64*(x-X64)+e64*(z-Z64))/J64]
const v64=z=>H+4.572*clamp((-z-1.238)/143.829)
const top64=pick64(W64,0)
const guard64=[[0,0],[0,-L64],[W64,-L64],[W64,0]].map(([u,v])=>[...pick64(u,v),v64(v)])
const fence64=edge(guard64,.419)
// The 15 ft rise is a jointed grade. A diagonal passage connects
// the two lines of trees. At its cusp the south lane opens to a ramp.
const shapes64=[
 [-L64,22.7,23.48,25.338,26.617,0],[-144.812,22.7,23.48,25.338,26.617,0],[-142.279,21.849,22.714,26.713,27.484,.152],
 [-138.915,15.799,18.64,26.711,27.467,.51],[-134.421,10.329,18.47,26.722,27.414,.946],
 [-127.056,6.42,17.84,26.783,27.756,1.14],[-116.679,4.775,17.461,26.848,27.809,1.328],
 [-101.515,4.402,17.284,26.912,27.889,1.11],[-85.769,4.122,17.062,26.883,27.911,.917],
 [-70.669,4.119,16.997,26.801,27.789,.54],[-68.117,4.303,16.107,26.677,27.759,.199],
 [-67.294,4.65,16.081,25.724,27.697,.071],[-64.352,4.786,15.157,21.336,25.842,.052],
 [-60.541,4.876,13.906,17.239,21.543,.097],[-53.81,4.807,6.178,8.638,13.801,.086],
 [-50.745,4.651,4.849,5.194,10.362,.03],[-47.427,4.015,4.21,4.493,8.945,.016],
 [-40.316,1.892,2.952,3.628,8.593,.001],[-35.949,1.426,1.769,2.101,8.793,.037],
 [-30.479,1.541,2.104,2.337,9.361,.141],[-20.236,2.211,3.241,4.114,10.112,.246],
 [-9.639,3.133,4.221,6.59,12.042,.181],[-3.941,3.303,5.825,7.592,13.487,.093],
 [0,3.816,6.075,8.721,14.293,0]
]
const lanes64=shapes64.map(([v,x,u,l,r,h])=>{
 const y=v64(v),a=clamp((68+v)/7)*clamp((-v-1)/9),top=y+a*(1.261+.184*sin(.157*v))
 return [v,0,y,x,y+.008*h,mix(x,u,.47),y+h*.727,u,y+h,l,y,r,y,
   mix(r,28.083,.53),top,28.113,y,W64,y]
})
const select64=(a,b,names)=>strip(lanes64.slice(a,b+1),names.split(' ').map(k=>k==='g'?'grass':'granite'),pick64)
const fields64=[
 select64(0,1,'a a a a a a a a'),
 select64(1,11,'a g g g g g g a'),
 select64(11,16,'a g g g a g g a'),
 select64(16,18,'a a a a a g g a'),
 select64(18,23,'a g g g a g g a')
]
function ramp64(u,v){
 if(!between(u,0,W64)||!between(v,-L64,0))return null
 return fields64[v< -144.812?0:v< -67.294?1:v< -47.427?2:v< -35.949?3:4].yAt(u,v)
}
const uplands64=strip(samples([
 [top64[1],-88.906,3.438,.294],[-621.859,-88.526,3.387,.266],[-613.81,-88.088,3.253,.073],
 [-609.862,-88.126,4.018,0],[-600.883,-87.746,4.165,0],[-594.727,-84.902,2.236,0]
],1.61).map(([z,u,w,h])=>{
 const x=X64+e64*(Z64-z)/h64
 return [z,x,H,mix(x,u-w,.511),H+h,u-w,H,u+w,H,east(z),H]
}),['grass','grass','granite','ashlar'])
// Bulkhead walk between the Pier 64 apron and the boathouse service court.
const cutoff64=-699.102
const along64=z=>top64[0]-(z-top64[1])*.141762
const band64=[[along64(cutoff64),cutoff64],top64],bandFence=edge(band64,.412)
const heel64=strip(samples([[cutoff64,-89.928,2.998,.926],[-684,-91.239,2.951,.918],
 [-653.461,-89.531,3.197,.738],[-635.229,-89.152,3.367,.376],[-632.81,-88.971,3.379,0],[top64[1],-88.906,3.438,0]
],2.05).map(([z,u,w,h])=>{
 const x=along64(z),a=east(z),l=u-w,r=u+w
 return [z,x,H,x+3.761,H,(x+3.761+l)*.5,H+h,l,H,r,H,mix(r,a,.48),H+h*.511,a,H]
}),['granite','grass','grass','ashlar','grass','ashlar'])
const bulkhead64={
 lamps:[[-106.331,-641.613,.182],[-102.262,-670.162,.182]],
 benches:[[-104.252,-649.211,-1.712],[-102.819,-659.352,-1.712],[-100.281,-679.021,-1.712]]
}
const treesBand64=[
 [-101.812,-634.818],[-98.891,-643.124],[-101.647,-654.916],[-95.913,-665.062],
 [-83.611,-659.451],[-79.646,-670.679],[-79.964,-682.476],[-80.074,-693.643],
 [-84.02,-642.441],[-83.672,-650.483]
].map(([x,z],i)=>[x,z,9.571+2.027*cos(i),3.264+.471*sin(i*13),[3,4,6,1][i%4]])
const hitBulkhead=obstacles(bulkhead64)
function path64(x,z){
 if(z<top64[1]&&x>=along64(z)-.0001)return heel64.yAt(x,z)
 if(x> -71.981||x< -258.357||z< -679.898||z> -551.075)return null
 if(z> -594.727)return stoneStrip.yAt(x,z)
 if(z>top64[1]&&x>X64+e64*(Z64-z)/h64)return uplands64.yAt(x,z)
 return ramp64(...axis64(x,z))
}
const decor64={
 lamps:[...[-23.031,-63.512,-96.029,-128.607].map(v=>[...pick64(29.966,v),1.216]),
   ...[-28.872,-67.412,-99.881,-132.459].map(v=>[...pick64(.989,v),-1.929]),
   [...pick64(9.913,-149.389),-.361],[...pick64(23.538,-149.389),-.361],
   [-88.321,-601.115,.245,1],[-90.873,-620.627,.263,1]],
 signs:[[-86.115,-610.671,-.263,[[2,0],[3,-half],[5,half]]],[...pick64(9.831,-50.04),-.364,[[2,0],[5,pi],[4,pi]]]],
 benches:[...[-77.213,-83.481,-95.918,-108.699,-117.453].map(v=>[...pick64(4.669,v),2.797,3.294]),
   ...[-119.349,-99.588,-89.776,-82.55,-61.715,-37.199].map(v=>[...pick64(27.177,v),-.344,3.453]),
   [...pick64(3.872,-143.174),2.791,2.731],[...pick64(26.772,-143.384),-.364,2.731],
   [...pick64(14.151,-142.586),-1.931,3.877]]
}
const objects64=obstacles(decor64)
const trees64=[
 [9.02,-127.631],[13.652,-132.815],[19.726,-136.09],[23.538,-128.479],[17.084,-125.063],
 [8.612,-119.734],[18.904,-116.007],[24.79,-112.222],[7.888,-109.558],[13.475,-109.816],
 [8.238,-101.41],[13.891,-97.713],[23.673,-100.026],[8.574,-92.296],[18.619,-91.229],
 [23.937,-84.958],[15.624,-82.436],[8.427,-80.855],[13.159,-73.812],[23.005,-72.015],
 [7.427,-69.871],[24.772,-58.171],[23.379,-50.443],[16.454,-47.547],[23.067,-39.541],
 [21.317,-27.809],[16.342,-25.027],[23.741,-17.041],[15.471,-13.804],[18.247,-6.557],
 [3.384,-12.706],[4.652,-5.93]
].map(([u,v],i)=>[...pick64(u,v),9.75+2.614*cos(i*9.72),4.094+.587*sin(i*4.95),[3,4,1,6,2][i%5],.183+.049*cos(i*.68)])
function block64(x,z){
 if(z<top64[1]+.2&&z>cutoff64-.24&&(bandFence(x,z)||hitBulkhead(x,z)||atStem(treesBand64,x,z)))return true
 if(x> -71.02||x< -259||z> -550.641||z< -680.431)return false
 if(z> -595.285&&(rimStone(x,z)||stoneObjects(x,z)||atStem(native,x,z)))return true
 return fence64(x,z)||objects64(x,z)||atStem(trees64,x,z)
}
function make64(t){
 const {k,near,far,beam,R}=t
 stoneField(t)
 k.phases(function bulkheadPath(){heel64.make(t);quay(t,band64)})
 furniture(t,bulkhead64,path64)
 grove(t,'Chelsea Cove · bulkhead',treesBand64,path64)
 k.phases(function entryHeel(){uplands64.make(t)},function crossPaths(){
    for(let field of fields64)field.make(t)
 },function loadedDeck(){
    quay(t,guard64)
    for(let v=0;v> -L64;v-=far?11.63:6.091){
       const [u,w]=pick64(.458,v),[U,W]=pick64(W64-.458,v),h=v64(v)-1.096
       beam([u,h,w],[U,h,W],.388,.695,slate)
       if(far)continue
       for(let side of [6.299,15.565,24.677]){
          const [x,z]=pick64(side,v)
          R(x,-.728,z,x,h,z,.377,gun,7)
       }
    }
 })
 furniture(t,decor64,path64)
 grove(t,'Pier 64 · lawn',trees64,path64,[
    [...pick64(9.842,-115.927),7.481,2.773,-.336,lavender,'grass'],
    [...pick64(20.677,-78.912),6.716,3.077,-.328,gardenColors,'mix']
 ])
}
owner('chelsea64','Pier 64 · Stonefield and river overlook',-167,-638,-74.00962516492204,40.75083841633395,203,205,20,
 ['1012254'],{path:path64,block:block64,make:make64})
// Pier 66 and its older rail transfer occupy a second alignment. The
// same axis is used on both sides of the inlet between the two piers.
const sea=axes(-90,-777,-.34895)
const coast66=v=>.698692536+.2111844542*v
const tip66=-796.54552
const bargeY=2.146,panY=5.056,harveyY=2.528
const apron66a=-10.36,apron66b=-51.981
const northTruss=-4.031,southTruss=8.829,centerTruss=2.399
const channelN=-5.316,channelS=10.811
const shipway=(u)=>mix(bargeY,H,clamp((u-apron66b)/(apron66a-apron66b)))
const mouth66=(v)=>sea.at(coast66(v),v)
const shore66a=[
 [[along64(cutoff64),cutoff64],mouth66(channelS)],
 [mouth66(channelN),[along64(tip66),tip66]]
]
const guard66a=shore66a.map(q=>edge(q,.438))
const wall66=axes(-75.969,-739.513,.1023)
const supply66=[wall66.x,wall66.z,7.956,5.482,wall66.a]
const render66=()=>{
 const rows=samples([
    [tip66,0],[-785.762,.14],[-778.547,0],[-771.849,0],[-761.63,.201],
    [-750.446,.266],[-747.141,0],[-732.878,0],[-730.738,.183],
    [-720.643,.493],[cutoff64,.641]
 ],1.337).map(([z,d])=>{
    const a=along64(z),b=east(z),u=a+6.034,v=u+4.617,w=b-4.36
    const h=x=>edgeY(x,z)
    return [z,a,H,u,H,v,H,mix(v,w,.593),H+d,w,h(w),b,h(b)]
 })
 return strip(rows,['granite','granite','grass','grass','ashlar'])
}
let grade66a
const entry66=(x,z)=>z>=tip66&&z<=cutoff64?(grade66a||=render66()).yAt(x,z):null
const upland66={
 lamps:[[-97.187,-712.047,.198],[-93.532,-738.186,.198],[-89.652,-762.471,.198],[-85.181,-786.871,.198]],
 benches:[[-94.117,-706.556,-1.713],[-92.943,-715.839,-1.713],[-89.826,-739.862,-1.713],
    [-87.214,-753.574,-1.713],[-84.921,-766.934,-1.713],[-82.88,-783.534,-1.713]],
 signs:[[-87.066,-768.722,-.35,[[8,0],[5,half],[1,-half]]],[-83.795,-791.825,.141,[[6,half],[4,-half],[2,-half]]]]
}
const inland66a=obstacles(upland66)
const hedge66=[[ -85.021,-706.129],[-78.084,-702.472],[-84.953,-718.224],[-79.671,-725.61],
 [-75.022,-754.047],[-69.772,-758.762],[-78.073,-762.182],[-67.765,-765.661],
 [-75.695,-786.144],[-69.736,-790.483]].map(([x,z],i)=>[x,z,8.234+2.313*cos(i),3.697+.773*sin(i),[3,1,4,19][i%4]])
function building66(t){
 const {k,m,B,G,R,near,far,beam}=t
 G(wall66.x,H,wall66.z,wall66.a,()=>{
    B(0,2.338,0,15.852,4.791,10.874,0x84705d)
    B(0,4.793,0,16.098,.316,11.071,slate)
    B(0,4.961,0,15.849,.081,10.831,0x879393)
    if(far)return
    for(let side of S){
       G(0,0,0,side>0?0:pi,()=>{
          B(0,.206,5.472,15.873,.428,.142,ash)
          for(let j=-4;j<=4;j++){
             B(j*1.663,3.648,5.475,1.503,.947,.061,carbon)
             B(j*1.663,3.655,5.515,1.419,.877,.041,0x3a4f4f)
             if(near){
                B(j*1.663,3.657,5.543,.041,.887,.018,alloy)
                B(j*1.663,3.671,5.541,1.412,.049,.019,steel)
             }
          }
          B(0,3.093,5.513,15.782,.107,.185,gun)
       })
       G(0,0,0,side*half,()=>{
          B(-1.049,1.52,7.953,5.791,3.055,.115,iron)
          B(-1.056,1.429,8.027,5.491,2.857,.054,steel)
          B(3.416,1.156,7.991,1.31,2.315,.121,navy)
          if(near)for(let i=0;i<18;i++)B(-1.056,i*.149+.071,8.067,5.442,.037,.026,0x697273)
       })
    }
    for(let j=-3;j<=3;j++)B(j*2.205,5.055,0,.034,.111,10.864,zinc)
    B(4.214,5.238,2.164,1.848,.488,1.104,alloy)
    R(4.219,5.397,2.179,4.219,5.584,2.179,.408,iron,10)
 })
}
function shoreWorks(t){
 const {k,G,m,near,far,B}=t
 k.phases(function marineCourt(){
    ;(grade66a||=render66()).make(t)
    for(let line of shore66a)quay(t,line)
 },function serviceBlock(){building66(t)})
 furniture(t,upland66,entry66)
 grove(t,'Pier 66a · shade',hedge66,entry66,[
   [-83.742,-707.299,3.371,5.127,.176,gardenColors,'mix'],[-77.328,-759.673,2.195,4.142,-.161,lavender,'mix'],
   [-74.648,-789.164,3.184,4.028,-.117,lavender,'grass']
 ])
}
const redOxide=0xa31a22,shipRed=0xb72931,burgundy=0x712125,coal=0x1f272a
const pale=0xe3e2d8,powder=0x81999f,dryOak=0x796757,drySteel=0x725f4c
function vesselKit(t){
 const {m,T,k,far,near,patch,G}=t
 if(!far&&!m.marine){
    const r=k.rng(662441)
    const timber=k.tex(512,128,(g,w,h=128)=>{
       g.fillStyle='#66574a';g.fillRect(0,0,512,128)
       for(let i=0;i<2016;i++){
          const v=43+r()*102
          g.fillStyle='rgba('+v+','+(v*.879)+','+(v*.714)+','+(.253+r()*.37)+')'
          g.fillRect(r()*512,r()*128,6+r()**2*124,.488+r()*1.245)
       }
       for(let j=0;j<19;j++){
          const x=r()*.819*512,z=r()*128
          g.lineWidth=1.104;g.strokeStyle='#2e29237f'
          g.beginPath();g.moveTo(x,z);g.lineTo(x+41,z+2);g.lineTo(x+94,z-1);g.stroke()
       }
    })
    timber.wrapS=timber.wrapT=T.RepeatWrapping;timber.anisotropy=k.eco?2:4
    m.bleached=new T.MeshStandardMaterial({map:timber,roughness:.913,side:T.DoubleSide})
    m.canvas=new T.MeshStandardMaterial({color:0xe9dfc9,roughness:.887,side:T.DoubleSide})
    m.cerulean=new T.MeshStandardMaterial({color:0x2d749b,roughness:.861,side:T.DoubleSide})
    const ink=k.tex(1024,1024,g=>{
       g.textAlign='center';g.textBaseline='middle'
       const names=['FRYING PAN','JOHN J. HARVEY','FIRE FIGHTER','PIER 66  MARITIME','BAR & GRILL','G R I L L','LACKAWANNA','B & O','LIGHTSHIP   115','HRCS','BOATHOUSE','HUDSON RIVER COMMUNITY SAILING','KAYAKS','PADDLE','LONG TIME','NEW YORK']
       for(let [i,label] of names.entries()){
          const p=(i%2)*512,j=floor(i/2)*128
          g.fillStyle=i===3?'#16435f':i===4?'#a35936':i===10?'#20475c':i===11?'#dbded7':'#77362200'
          g.fillRect(p,j,512,128)
          g.fillStyle=i===1||i===2||i===9||i===11?'#212b2c':'#efece4'
          g.font='900 '+(i===0?124:i===3||i===11?51:81)+'px Arial'
          g.fillText(label,p+256,j+69,488)
       }
    })
    m.marine=new T.MeshStandardMaterial({map:ink,alphaTest:.55,roughness:.785,side:T.DoubleSide})
    const steel=k.tex(512,256,(g)=>{
       g.fillStyle='#ba3037';g.fillRect(0,0,512,256)
       for(let j=0;j<4;j++){
          const y=64*j
          g.fillStyle=j%2?'#631e271f':'#fec8a112';g.fillRect(0,y,512,64)
          g.fillStyle='#53172284';g.fillRect(0,y,512,1.313)
          g.fillStyle='#ed897040';g.fillRect(0,y+1.31,512,1.106)
          const x=58+j%2*256;g.fillStyle='#5e222557';g.fillRect(x,y,1.259,64)
          for(let l=0;l<35;l++){
             const v=2.554+l*14.61
             g.fillStyle='#371d237d';g.fillRect(v,y+4.113,2.241,2.146)
             g.fillStyle='#f3957b63';g.fillRect(v+.644,y+4.221,1.041,1.5)
          }
       }
       for(let j=0;j<2856;j++){
          const x=512*r(),y=256*r()
          g.fillStyle=j%2?'#8a1b241d':'#fdc3a815'
          g.fillRect(x,y,.821+r()*2.491,1.128+r()**4*19.166)
       }
    })
    steel.wrapS=steel.wrapT=T.RepeatWrapping;steel.anisotropy=k.eco?2:4
    m.hull=new T.MeshStandardMaterial({map:steel,roughness:.683,metalness:.19,side:T.DoubleSide})
    m.netInk=new T.MeshStandardMaterial({color:0x31464d,roughness:.261,metalness:.201})
 }
 if(far)t.naval={wood:dryOak,canvas:cream,canvasB:blue,window:gun}
 else t.naval={wood:m.bleached,canvas:m.canvas,canvasB:m.cerulean,window:m.netInk}
 t.letter=(id,x,y,z,w,h,a=0)=>{
    if(far)return
    const u=(id%2)*.5+.002,v=1-(floor(id/2)+1)*.125+.002
    G(x,y,z,a,()=>patch([[-w*.5,-h*.5,0],[w*.5,-h*.5,0],[w*.5,h*.5,0],[-w*.5,h*.5,0]],m.marine,[u,v,u+.496,v,u+.496,v+.121,u,v+.121]))
 }
}
function transfer(t){
 const {k,B,R,m,G,bar,beam,top,patch,naval,near,far,fine,letter}=t
 const A=apron66a,D=apron66b,N=channelN,Q=channelS
 top([[A,N],[A,Q],[coast66(Q),Q],[coast66(N),N]],H,m.granite,3.461)
 if(!far)for(let x of [-7.43,-4.16]){
    B(x,H-.844,2.806,1.043,1.629,15.922,ash)
    for(let j=-1;j<=1;j++)R(x,-1.102,2.791+j*5.684,x,H-1.533,2.791+j*5.684,.429,iron,7)
 }
 // A lowered apron meets the floating deck. Keep both sets of parallel
 // crossing boards and the rails inlaid instead of superposed on the wood.
 const at=(x,z,h=0)=>[x,shipway(x)+h,z]
 const lanes=[[-1.55,-.116],[4.852,6.285]]
 const bounds=[N,-1.621,-1.479,-.189,-.043,4.778,4.925,6.212,6.361,Q]
 for(let i=0;i+1<bounds.length;i++){
    const z=bounds[i],v=bounds[i+1]
    const points=[at(D,z),at(D,v),at(A,v),at(A,z)]
    patch(points,i%2?steel:m.boards,[z/3.869,0,v/3.869,0,v/3.869,10.744,z/3.869,10.744])
    if(near&&i%2)for(let u of [z+.021,v-.021])beam(at(D,u,.017),at(A,u,.017),.031,.031,gun,-.023)
 }
 for(let z of [N,Q]){
    beam(at(D,z,-.513),at(A,z,-.513),.452,.972,iron)
    beam(at(D,z,-.227),at(A,z,-.227),.51,.138,drySteel)
    beam(at(A,z,-.713),[coast66(z),H-.713,z],.322,1.367,ash)
    const edge=[[coast66(z),z,H],[A,z,H],[D,z,bargeY]]
    quay(t,edge,{posts:false,rings:false})
 }
 if(far){
    for(let z of [northTruss,centerTruss,southTruss])beam(at(A,z,3.948),at(-40.756,z,3.948),.381,.347,dryOak)
    return
 }
 for(let [i,z] of [northTruss,centerTruss,southTruss].entries())k.phases(function bridgeTruss(){
    const x=-40.756,d=(A-x)/9
    const top=4.238
    const anchor=(a,h,v=0)=>at(a,z+v,h)
    for(let p of [top,.171])beam(anchor(A,p),anchor(x,p),.508,.397,naval.wood)
    for(let j=0;j<10;j++){
       const u=x+j*d
       B(u,shipway(u)+top*.5,z,.233,top-.044,.179,drySteel)
       for(let h of [.445,top-.416]){
          B(u,shipway(u)+h,z,.494,.381,.486,iron)
          if(near)for(let v of S){
             R(u,shipway(u)+h,z+v*.238,u,shipway(u)+h,z+v*.275,.074,alloy,6)
             if(fine)B(u+v*.174,shipway(u)+h,z+.252,.044,.284,.044,gun)
          }
       }
       if(j<9){
          // Half-depth diagonal pairs sit on opposite truss faces.
          beam(anchor(u,.421,.143),anchor(u+d,top-.374,.143),.239,.33,naval.wood)
          beam(anchor(u,top-.351,-.139),anchor(u+d,.424,-.139),.223,.337,naval.wood)
          for(let v of S){
             bar(anchor(u+.177,.471,v*.283),anchor(u+.187,top-.381,v*.283),.023,gun,4)
             if(fine)bar(anchor(u+d-.184,.421,v*.291),anchor(u+d-.181,top-.328,v*.291),.026,gun,4)
          }
       }
    }
    for(let h of [.198,.439,.689,.922])for(let v of S)bar(anchor(x,h,.312*v),anchor(A,h,.312*v),.013,steel,4)
    for(let u of [x+.371,A-.372]){
       B(u,shipway(u)+4.54,z,1.325,.174,.681,zinc)
       R(u,shipway(u)+4.424,z-.479,u,shipway(u)+4.424,z+.472,.113,iron,7)
       for(let v of S)R(u,shipway(u)+4.421,z+v*.316,u,shipway(u)+4.421,z+v*.357,.291,drySteel,9)
    }
    if(i===1){
       B(A+.294,H+1.451,z,.058,.834,.641,red)
       letter(7,A+.331,H+1.474,z,.537,.274,half)
    }
 })
 for(let z of [N+.52,Q-.649]){
    R(A+.741,H,z,A+.741,H+2.198,z,.061,gun,6)
    B(A+.732,H+1.766,z,.098,.551,1.866,navy)
    letter(3,A+.802,H+1.751,z,1.787,.497,half)
 }
}
function transferHit(u,v){
 if(v<channelN-.13||v>channelS+.13||u>coast66(v)+.183||u<apron66b-.129)return false
 if(v<channelN+.309||v>channelS-.309)return true
 if(u>=-41.154&&u<apron66a+.446&&[northTruss,centerTruss,southTruss].some(z=>abs(z-v)<.484))return true
 if(abs(u-apron66a-.747)<.223&&(v<channelN+1.761||v>channelS-1.772))return true
 return false
}
const boatWest=-152.662,boatN=-4.918,boatS=11.13
const steps66={u:-58.231,n:17,d:.407,b:8.871,c:10.754}
steps66.a=steps66.u-steps66.n*steps66.d
steps66.start=steps66.a-2.268
const exit66=(steps66.a+steps66.start)*.5
const tableRows=[]
for(let i=0;i<7;i++){
 const u=-119.64-i*4.241
 for(let v of [-1.7,2.57,8.009])tableRows.push([u,v,.254*i+.13*v])
}
for(let i=0;i<6;i++)tableRows.push([-84.761-i*4.623,7.814,.113*i+.13])
for(let i=0;i<7;i++)tableRows.push([-84.123-i*4.146,-2.817,.177*i+.07])
for(let x of [-60.876,-76.711])tableRows.push([x,-2.933,-.191])
const booths=[[-71.998,2.183,6.541,2.04],[-96.427,2.148,14.094,1.442],
  [-136.737,10.499,8.484,.567],[-57.621,2.145,1.647,1.849]]
const uprights=[]
for(let u of [-81.86,-94.991,-97.83,-110.928])for(let v of [.089,9.802])uprights.push([u,v])
for(let i=0;i<8;i++)for(let v of [-3.491,9.761])uprights.push([-114.464-i*4.709,v])
for(let u of [-61.801,-81.163,-102.462,-115.772,-138.168,-148.161])uprights.push([u,-4.317])
const bargeEntries=[[-51.981,-4.918],[-148.641,-4.918],[-152.662,-.39],[-152.662,7.517],
 [-149.419,11.13],[steps66.start,11.13]]
const bargeEnd=[[steps66.a,11.13],[-51.981,11.13]]
const westEnd=v=>boatWest+max(0,-.39-v)*.887999+max(0,v-7.517)*.89759
function bargeFloor(u,v){
 if(u<steps66.start||u>steps66.u||v<steps66.b)return bargeY
 const n=clamp(ceil((steps66.u-u)/steps66.d),0,steps66.n)
 return bargeY+n*(panY-bargeY)/steps66.n
}
function bargeHit(u,v,eye){
 const s=steps66
 if(u>apron66b+.091||v<boatN-.118||v>boatS+.204||u<westEnd(v)-.155)return false
 if(v<boatN+.348||u<westEnd(v)+.432)return true
 if(u<s.start+.174||u>s.a-.174){
    if(v>boatS-.349)return true
 }else if(v>s.c&&eye<panY+.441)return true
 if(v>s.b-.203&&v<s.b+.17&&u>s.start-.194&&u<s.u+.162)return true
 if(u<s.start+.18&&u>s.start-.187&&v>s.b-.154)return true
 if(u>s.a-.174&&u<s.a+.176&&v>s.c-.151)return true
 if(u> -113.621&&u< -79.209&&v>3.431&&v<4.254)return true
 for(let q of booths)if(rectTest(q,u,v,.166))return true
 for(let [x,z] of uprights)if((x-u)**2+(z-v)**2<.359**2)return true
 for(let [x,z] of tableRows)if((x-u)**2+(z-v)**2<1.494**2)return true
 return false
}
function bargeBase(t){
 const {G,B,R,m,k,top,patch,near,far,beam,bar,letter}=t
 const y=bargeY
 const fenders=(line)=>line.map(([u,v])=>[u,v,y])
 const q=bargeEntries,e=bargeEnd
 top([[q[1][0],boatN],[q[1][0],boatS],[apron66b,boatS],[apron66b,boatN]],y,m.boards,4.223)
 top([q[1],q[2],q[3],[q[1][0],7.517]],y,m.boards,4.223)
 top([[q[1][0],7.517],q[3],q[4],[q[1][0],boatS]],y,m.boards,4.223)
 for(let line of [q,e]){
    quay(t,fenders(line),{posts:false,rings:false})
    for(let i=1;i<line.length;i++){
       const [a,b]=line[i-1],[u,v]=line[i]
       beam([a,.686,b],[u,.686,v],.391,2.861,0x493833)
       beam([a,1.812,b],[u,1.812,v],.415,.268,dryOak)
       if(!far){
          const n=max(1,round(hypot(a-u,b-v)/3.181))
          for(let j=0;j<n;j++){
             const x=mix(a,u,j/n),z=mix(b,v,j/n)
             B(x,1.037,z,.551,1.823,.519,coal)
             if(near)B(x,1.933,z,.623,.116,.57,iron)
          }
       }
    }
 }
 B(exit66,.917,boatS,2.289,2.39,.411,coal)
 B(apron66b,.671,3.114,.244,2.655,15.879,coal)
 if(far)return
 for(let u of [-145.091,-112.579,-81.301,-54.885]){
    R(u,.058,boatN-.746,u,7.003,boatN-.746,.457,0x504039,8)
    R(u,6.686,boatN-.746,u,7.094,boatN-.746,.479,ash,8)
    for(let h of [1.417,1.667,2.782])R(u,h,boatN-.746,u,h+.151,boatN-.746,.492,iron,8)
 }
 for(let u of [-60.981,-81.073,-97.277,-131.899,-148.198]){
    R(u,bargeY,boatN+.632,u,bargeY+4.919,boatN+.632,.061,iron,6)
    for(let s of S){
       bar([u,bargeY+4.913,boatN+.632],[u+s*.964,bargeY+4.388,boatN+.632],.044,iron,5)
       R(u+s*.964,bargeY+4.133,boatN+.632,u+s*.964,bargeY+4.419,boatN+.632,.235,gun,7)
       k.sphere(u+s*.964,bargeY+4.122,boatN+.632,.144,.099,.144,t.m.lamps)
    }
 }
}
function gangway(t){
 const {B,R,bar,beam,k,near,far}=t
 const s=steps66,h=(panY-bargeY)/s.n,v=(s.b+s.c)*.5
 for(let i=0;i<s.n;i++){
    const y=bargeY+(i+1)*h,x=s.u-(i+.5)*s.d
    B(x,y-h*.5,v,s.d+.001,h,s.c-s.b,i%2?0x756658:0x7e7061)
    if(near)B(x+s.d*.5-.029,y+.011,v,.051,.019,s.c-s.b-.139,0xcdaf68)
 }
 const d=s.a-s.start
 B(exit66,panY-.147,(s.b+13.428)*.5,d,.294,13.428-s.b,steel)
 B(exit66,panY-.445,v,d-.166,.304,s.c-s.b-.17,gun)
 for(let u of [s.start+.141,s.a-.151])for(let z of [s.b+.159,s.c-.149]){
    B(u,(bargeY+panY)*.5-.061,z,.115,panY-bargeY-.238,.111,iron)
 }
 for(let z of [s.b,s.c]){
    beam([s.u,bargeY+.063,z],[s.a,panY-.237,z],.153,.319,gun)
    for(let y of [.563,1.044])bar([s.u,bargeY+y,z],[s.a,panY+y,z],.034,steel,6)
    for(let j=0;j<=5;j++){
       const x=mix(s.u,s.a,j/5),h=mix(bargeY,panY,j/5)
       B(x,h+.467,z,.068,1.167,.064,alloy)
    }
 }
 quay(t,[[s.a,s.b,panY],[s.start,s.b,panY],[s.start,13.432,panY]],{posts:false})
 quay(t,[[s.a,s.c,panY],[s.a,13.432,panY]],{posts:false})
 if(!far){
    B(s.u,bargeY+.438,s.b-.061,.087,.854,.097,gun)
    B(s.u,bargeY+.868,s.b-.061,.087,.273,1.091,burgundy)
    t.letter(0,s.u+.055,bargeY+.867,s.b-.061,.972,.149,half)
 }
}
function snackCounter(t){
 const {G,B,R,near,fine,far,beam,letter,naval,k}=t
 G(-96.427,bargeY,2.148,0,()=>{
    B(0,.544,0,27.942,1.093,2.718,0x695140)
    B(0,1.108,0,28.113,.136,3.047,dryOak)
    B(0,2.684,0,27.871,.415,2.74,drySteel)
    B(0,2.943,0,28.364,.165,3.234,zinc)
    if(far)return
    B(0,1.826,-.942,26.781,1.292,.089,coal)
    for(let i=-3;i<=3;i++){
       const x=i*4.479
       for(let d of S)B(x,1.831,d*1.163,.136,1.643,.141,iron)
       letter(i===0?4:5,x,2.698,1.389,1.784,.363)
       if(!near)continue
       B(x,1.747,.052,.673,1.091,.467,0x919c9c)
       B(x,2.061,.307,.536,.183,.086,carbon)
       for(let j=-2;j<=2;j++){
          const u=x+.98+j*.188,y=1.537+.077*cos(47*j+i)
          const tint=[0x784a2b,0x26503a,0x992321,0x455861,0x24432e][(i+j+10)%5]
          R(u,1.179,-.787,u,y,-.787,.064,tint,6)
          R(u,y-.013,-.787,u,y+.129,-.787,.033,tint,6)
          if(fine)R(u,1.297,-.787,u,1.398,-.787,.067,cream,6)
       }
       B(x-1.131,1.411,.78,.641,.393,.126,iron,0,-.207)
       B(x-1.131,1.427,.84,.573,.323,.038,navy,0,-.207)
       R(x-1.137,1.18,.819,x-1.137,1.292,.819,.059,carbon,6)
    }
    for(let j=-10;j<=10;j++){
       const x=1.259*j
       R(x,.046,1.859,x,.712,1.859,.049,coal,6)
       R(x,.699,1.859,x,.787,1.859,.226,dryOak,near?11:6)
       if(near){
          R(x,.061,1.859,x,.093,1.859,.24,iron,8)
          R(x,.312,1.859,x,.348,1.859,.139,steel,8)
          if(fine&&j%3===0){
             R(x,1.185,1.197,x,1.382,1.197,.056,cream,7)
             R(x,1.374,1.197,x,1.387,1.197,.05,0x7e4931,7)
          }
       }
    }
 })
}
function diningTable(t,row,i){
 const {B,R,bar,G,k,near,fine,far}=t,[u,v,a]=row
 G(u,bargeY,v,a,()=>{
    R(0,.031,0,0,.802,0,.077,coal,6)
    R(0,.766,0,0,.831,0,.749,i%3?0xaf7545:0x995e36,near?13:7)
    if(!near)return
    R(0,.029,0,0,.082,0,.319,iron,8)
    R(0,.763,0,0,.784,0,.762,umber,13)
    for(let j=0;j<4;j++)G(0,0,0,j*half,()=>{
       B(0,.47,.983,.415,.049,.447,0x373938)
       B(0,.691,1.203,.456,.434,.049,0x313738,.001,.112)
       for(let s of S){
          const x=.156*s
          B(x,.251,1.153,.039,.511,.043,coal,0,-.088)
          B(x,.225,.805,.043,.467,.041,gun,0,.071)
          if(fine)bar([x,.437,1.143],[s*.203,.881,1.213],.021,coal,5)
       }
       if(fine){
          B(0,.931,1.234,.443,.054,.039,iron)
          for(let j=-1;j<=1;j++)B(j*.113,.672,1.158,.026,.287,.027,0x51504b,.001,.112)
       }
       if((i%3===0&&j%2===0||i%5===2&&j===1||i%7===4&&j%2===1)&&i!==3){
          guest(k,0,0,.983,pi,.494,'diner')
          R(.113,.831,.439,.113,.998,.439,.048,i%2?cream:0x986129,6)
          R(.113,.994,.439,.113,1.013,.439,.053,ivory,6)
          R(-.101,.833,.337,-.101,.851,.337,.154,white,9)
          B(-.101,.899,.337,.161,.089,.124,0xac6834)
       }
    })
 })
}
function canvasRoof(t){
 const {k,B,R,naval,bar,beam,patch,near,far,fine,m}=t
 for(let u of [-88.425,-104.379]){
    const x=u-7.003,X=u+7.003
    const ht=bargeY+3.222,y=ht+1.032,A=.021,D=9.911
    for(let [a,b] of [[A,1],[D,-1]]){
       patch([[x,ht,a],[X,ht,a],[X-2.123,y,a+4.945*b],[x+2.124,y,a+4.945*b]],naval.canvas)
       patch([[x,ht,a],[x,ht-.218,a],[X,ht-.218,a],[X,ht,a]],naval.canvas)
       if(!far){
          bar([x,ht,a],[X,ht,a],.069,pale)
          for(let n=0;n<=6;n++){
             const v=mix(x,X,n/6)
             bar([v,ht-.036,a],[mix(x+2.12,X-2.12,n/6),y-.024,a+4.945*b],.039,alloy,5)
          }
       }
    }
    for(let s of S){
       const l=u+7.003*s
       patch([[l,ht,A],[l,ht,D],[l-s*2.121,y,(A+D)*.5]],naval.canvas)
       patch([[l,ht,A],[l,ht-.216,A],[l,ht-.216,D],[l,ht,D]],naval.canvas)
    }
 }
 for(let [u,v] of uprights){
    if(u< -113||v< -3)continue
    R(u,bargeY,v,u,bargeY+3.247,v,.087,alloy,6)
 }
 const l=-147.427,r=-114.462,N=-3.823,D=10.157
 const h=bargeY+3.414,H=h+1.462
 // Covered west terrace. A raised timber ridge and a pair of long
 // translucent canvas wings leave the outer columns open to the river.
 for(let s of S){
    const v=s>0?D:N,z=3.167+s*1.426
    patch([[l,h,v],[r,h,v],[r,H,z],[l,H,z]],naval.canvasB)
    patch([[l,h-.366,v],[r,h-.366,v],[r,h,v],[l,h,v]],naval.canvasB)
    if(far)continue
    beam([l,h-.184,v],[r,h-.184,v],.119,.252,gun)
    beam([l,H-.138,z],[r,H-.138,z],.184,.206,dryOak)
    for(let j=0;j<15;j++){
       const x=l+(r-l)*j/14
       beam([x,h-.116,v],[x,H-.147,z],.136,.196,naval.wood)
       if(j%2===0){
          B(x,bargeY+1.696,v-s*.331,.167,3.496,.178,iron)
          beam([x,h-1.117,v-s*.348],[x,h+.313,v-s*2.264],.123,.171,iron)
       }
       if(near){
          const u=v-s*.926
          R(x,h-.773,u,x,h+.069,u,.022,black,4)
          k.sphere(x,h-.822,u,.113,.153,.117,m.lamps)
          R(x,h-.756,u,x,h-.689,u,.102,gun,7)
       }
    }
 }
 patch([[l,H,1.739],[r,H,1.739],[r,H,4.595],[l,H,4.595]],naval.canvas)
 B(-136.737,bargeY+.626,10.499,16.819,1.238,1.095,dryOak)
 B(-136.737,bargeY+1.247,10.499,16.973,.121,1.136,gun)
 if(near)for(let i=0;i<9;i++){
    const x=-129.126-i*1.866
    R(x,bargeY+.984,10.442,x,bargeY+2.353,10.442,.053,alloy,6)
    R(x,bargeY+2.278,10.442,x,bargeY+2.351,10.442,.219,gun,7)
 }
}
function caboose(t){
 const {G,B,R,k,near,fine,far,bar,beam,naval,letter}=t
 G(-71.998,bargeY,2.183,0,()=>{
    B(0,.515,0,12.603,.249,3.059,coal)
    for(let x of [-4.837,-3.842,3.842,4.837])for(let s of S){
       R(x,.341,s*.846,x,.341,s*1.225,.343,iron,near?12:6)
       R(x,.347,s*1.182,x,.347,s*1.262,.143,0x393735,7)
    }
    B(0,1.889,0,10.111,2.632,2.995,redOxide)
    B(0,3.241,0,12.412,.204,3.227,coal)
    B(-.641,3.782,0,2.718,1.015,2.306,shipRed)
    B(-.641,4.293,0,2.886,.166,2.541,iron)
    R(2.767,3.244,.56,2.767,4.57,.56,.137,gun,8)
    R(2.767,4.533,.56,2.767,4.641,.56,.184,black,8)
    if(far)return
    for(let s of S)G(0,0,0,s>0?0:pi,()=>{
       // Black Erie diamond, yellow treads, hand brake and rivet rails.
       B(.072,2.044,1.541,1.268,1.268,.021,carbon,0,0,.7853982)
       R(.071,2.045,1.546,.071,2.045,1.579,.617,pale,near?19:9)
       B(-.184,2.06,1.599,.162,.924,.041,coal)
       for(let j=-1;j<=1;j++)B(.072,2.065+.387*j,1.599,.571,.142,.039,coal)
       for(let u of [-5.529,5.58]){
          for(let j=0;j<3;j++){
             const z=1.612+j*.217
             B(u,.616-j*.173,z,1.04,.073,.223,coal)
             B(u,.623-j*.173,z+.119,.948,.054,.046,0xf0af25)
          }
          B(u,.127,1.754,.761,.176,.166,black)
          for(let r of S)bar([u+r*.479,.231,2.089],[u+r*.479,.674,1.468],.034,coal,4)
       }
       if(!near)return
       for(let y of [.833,1.653,2.988])B(0,y,1.524,9.884,.041,.041,0x8d2225)
       for(let u of [-4.841,-1.364,1.453,4.779]){
          for(let j=0;j<11;j++)R(u,.775+j*.204,1.509,u,.775+j*.204,1.553,.022,burgundy,5)
       }
    })
    if(near){
       for(let h of [0,.47]){
          bar([6.17,0,-1.191+h],[5.119,3.689,-1.191+h],.041,oak,5)
          for(let j=0;j<3;j++)R(5.943,1.128,-1.436+j*.39,5.943,3.033,-1.436+j*.39,.015,iron,4)
       }
       for(let j=0;j<10;j++)bar([6.138-.099*j,.171+.341*j,-1.221],[6.138-.099*j,.171+.341*j,-.647],.029,dryOak,5)
       const u=6.352
       R(u-.039,.709,.784,u-.039,1.943,.784,.067,coal,7)
       for(let j=0;j<10;j++){
          const ring=(i)=>[u,1.946+.348*cos(i*tau/10),.784+.348*sin(i*tau/10)]
          bar(ring(j),ring(j+1),.024,coal,5)
          if(j%2===0)bar([u,1.946,.784],ring(j),.02,coal,4)
       }
       for(let z of S){
          R(5.828,2.084,1.247*z,5.828,2.317,1.247*z,.207,copper,9)
          for(let j=0;j<6;j++)k.sphere(5.829+.178*sin(j),2.33+.076*cos(j*8.45),1.248*z+.187*cos(j),.148,.169,.149,j%2?moss:leaf)
       }
    }
    for(let s of S)G(0,0,0,s<0?pi:0,()=>{
       for(let u of [-3.361,-2.211,2.489,3.647]){
          B(u,2.207,1.529,.902,1.134,.109,ivory)
          B(u,2.181,1.591,.783,1.013,.051,naval.window)
          if(near)B(u,2.457,1.631,.81,.071,.029,cream)
       }
       if(near)B(.059,.827,1.518,9.983,.039,.091,shipRed)
       for(let u of [-1,1])B((-1.23+.517*u)*s,3.833,1.18,.797,.58,.069,naval.window)
       G(0,0,0,half,()=>{
          B(0,1.938,5.083,1.105,2.463,.12,burgundy)
          B(0,2.37,5.162,.824,1.173,.074,naval.window)
          B(0,1.451,5.946,1.443,.061,.067,coal)
          for(let j of [-1,1]){
             B(j*1.273,1.88,5.903,.081,2.606,.081,carbon)
             if(near)B(j*.682,1.068,5.948,.048,.793,.048,iron)
          }
       })
       if(near)for(let u of [-4.785,-4.246,-1.583,1.892,4.503])B(u,1.848,1.503,.062,2.348,.062,burgundy)
    })
 })
 G(-57.621,bargeY,2.145,0,()=>{
    B(0,.646,0,3.081,1.269,3.614,navy)
    B(0,1.267,0,3.351,.117,3.862,dryOak)
    B(0,2.826,0,3.862,.152,4.032,naval.canvas)
    for(let u of S)for(let v of S)B(1.236*u,2.093,1.414*v,.086,1.529,.096,steel)
    if(!far){
       B(1.577,.681,0,.03,.682,2.331,gun)
       letter(4,1.602,.684,0,2.205,.641,half)
    }
 })
}
const lightship={x:-66.347,z:17.848,y:panY,profile:[
 [-20.307,.063],[-19.486,.677],[-17.259,2.023],[-14.934,2.941],[-10.647,3.866],[-8.224,4.373],
 [-5.616,4.42],[-1.083,4.42],[1.185,4.42],[6.746,4.42],[10.217,4.233],[14.23,3.728],
 [16.764,3.175],[18.952,2.144],[20.058,1.141],[20.307,.177]
]}
const fireboat={x:-116.738,z:16.184,y:harveyY,profile:[
 [-19.812,.058],[-18.174,1.276],[-15.519,2.285],[-10.815,3.114],[-5.477,3.617],[3.113,3.683],
 [9.14,3.558],[14.235,3.119],[17.978,2.614],[19.183,1.566],[19.812,.738]
]}
const panRooms=[[-2.147,0,4.002,2.232],[-12.119,0,1.074,1.535],
 [7.849,0,1.083,1.131],[3.223,0,.958,.883],[12.681,-.055,.81,.842]]
function deckSpan(q,u){
 const profile=q.profile,x=u-q.x
 if(x<profile[0][0]||x>profile.at(-1)[0])return 0
 for(let j=1;j<profile.length;j++){
    const [b,v]=profile[j]
    if(x>b)continue
    const [a,l]=profile[j-1]
    return mix(l,v,(x-a)/(b-a))
 }
 return 0
}
function panDeck(u,v){
 if(between(u,steps66.start,steps66.a)&&between(v,boatS,13.441))return panY
 const width=deckSpan(lightship,u)
 return width>0&&abs(v-lightship.z)<width+.0001?panY:null
}
function panHit(u,v){
 const q=lightship,width=deckSpan(q,u),x=u-q.x,z=v-q.z
 if(between(u,steps66.start-.148,steps66.a+.148)&&between(v,boatS,13.827)){
    if(u<steps66.start+.174||u>steps66.a-.174)return true
    return false
 }
 if(!width||abs(z)>width+.137)return false
 if(abs(z)>width-.369||abs(x)>18.517)return true
 return panRooms.some(row=>rectTest(row,x,z,.174))||abs(x+8.704)<.371&&abs(z)<.379
}
function vessel(t,q,pan){
 const {B,G,R,near,far,fine,beam,bar,patch,letter,k,m}=t
 const y=q.y,rim=pan?.839:.433,N=q.profile.length
 G(q.x,0,q.z,0,()=>{
    const shell=pan?shipRed:0xb12c30,shade=pan?0x74202b:burgundy
    const knees=pan?[-1.239,.333,1.247,5.053]:[-1.013,.21,1.15,2.526]
    const flare=[.659,.856,.972,1]
    const band=[0x492826,shade,far?shell:m.hull]
    const point=(x,d,n,s)=>[x*(.548+.452*flare[n]),knees[n],s*d*flare[n]]
    const sill=x=>rim+max(0,(abs(x)-11.934))**2*(pan?.009:.004)
    for(let i=1;i<N;i++){
       const [a,l]=q.profile[i-1],[b,d]=q.profile[i]
       const deck=[[a,y,-l],[a,y,l],[b,y,d],[b,y,-d]]
       const uv=deck.flatMap(([x,,v])=>[x/3.713,v/3.713])
       patch(deck,m.boards,uv)
       for(let s of S){
          for(let j=0;j<3;j++)patch([point(a,l,j,s),point(b,d,j,s),point(b,d,j+1,s),point(a,l,j+1,s)],band[j],[a/5.9,0,b/5.9,0,b/5.9,1,a/5.9,1],s<0)
          const open=pan&&s<0&&i===8
          if(open)continue
          const g=(x,l,h)=>[x,y+h,l*s]
          const A=g(a,l,sill(a)),C=g(b,d,sill(b))
          patch([g(a,l,-.019),g(b,d,-.019),C,A],shell,null,s<0)
          patch([A,C,g(b,d,.001),g(a,l,.001)],shade,null,s<0)
          beam(A,C,.099,.072,pan?coal:pale,.014)
          if(far)continue
          const n=max(1,ceil((b-a)/1.924))
          bar(g(a,l,sill(a)+.407),g(b,d,sill(b)+.407),.031,coal,5)
          if(near)bar(g(a,l,sill(a)+.196),g(b,d,sill(b)+.196),.015,iron,4)
          bar(g(a,l,pan?-2.562:-.323),g(b,d,pan?-2.562:-.323),.044,pan?0xe34237:ivory,5)
          for(let j=0;j<n;j++){
             const x=mix(a,b,j/n),w=mix(l,d,j/n)
             R(x,y+sill(x)-.04,s*w,x,y+sill(x)+.422,s*w,.029,carbon,5)
             if(pan&&near&&abs(x)>7.784){
                R(x,y-.358,s*(w-.063),x,y-.358,s*(w+.035),.122,0xc95d48,8)
                R(x,y-.358,s*(w+.019),x,y-.358,s*(w+.063),.085,black,8)
             }
          }
       }
    }
    for(let s of S){
       const [x,d]=s===1?q.profile.at(-1):q.profile[0]
       for(let j=0;j<3;j++)patch([point(x,d,j,1),point(x,d,j,-1),point(x,d,j+1,-1),point(x,d,j+1,1)],band[j],[0,0,.17,0,.17,1,0,1],s<0)
       R(x,y-.144,0,x,y+1.652,0,.076,black,7)
    }
    if(pan&&!far)letter(0,-.398,3.671,4.442,14.761,3.119)
    if(!far)for(let x of pan?[-10.116,9.764]:[-11.05,11.12]){
       const w=deckSpan(q,q.x+x)
       for(let s of S){
          B(x,y+.122,s*(w-.227),.679,.142,.284,gun)
          for(let d of S){
             R(x+d*.198,y+.146,s*(w-.219),x+d*.198,y+.417,s*(w-.219),.069,iron,6)
             R(x+d*.198,y+.383,s*(w-.219),x+d*.198,y+.437,s*(w-.219),.094,black,6)
          }
          if(s>0){
             bar([x,y+sill(x),w],[x+.2,y*.314,w+.479],.028,earth,5)
             R(x+.18,y*.432,w+.473,x+.013,y*.8,w+.397,.207,black,8)
          }else{
             bar([x,y+.366,-w+.218],[x+4,bargeY+.299,boatS-q.z],.033,earth,5)
             R(x+4,bargeY+.069,boatS-q.z,x+4,bargeY+.47,boatS-q.z,.108,iron,6)
          }
       }
    }
 })
}
function deckHouse(t,x,z,w,h,d,whitework=true){
 const {B,G,R,near,far,fine,k,naval,bar}=t
 G(x,0,z,0,()=>{
    B(0,h*.5,0,w,h,d,whitework?pale:0xdacfa8)
    B(0,h+.062,0,w+.159,.169,d+.187,coal)
    B(0,h+.157,0,w+.083,.043,d+.116,whitework?ivory:powder)
    if(far)return
    for(let s of S){
       const n=max(2,round(w/1.117)),l=round(d/1.236)
       for(let j=0;j<n;j++){
          const u=mix(-w*.5,w*.5,(j+.5)/n)
          B(u,h*.691,(d*.5+.017)*s,w*.728/n,h*.324,.059,iron)
          B(u,h*.691,(d*.5+.054)*s,w*.637/n,h*.277,.031,naval.window)
          if(near)B(u,h*.523,(d*.5+.057)*s,w*.799/n,.051,.09,steel)
          if(fine)B(u,h*.742,(d*.5+.071)*s,w*.647/n,.023,.025,steel)
       }
       for(let j=0;j<l;j++){
          const v=mix(-d*.5,d*.5,(j+.5)/l)
          B((w*.5+.033)*s,h*.691,v,.051,h*.326,d*.776/l,iron)
          B((w*.5+.067)*s,h*.691,v,.029,h*.274,d*.696/l,naval.window)
       }
       if(near)for(let j=0;j<4;j++){
          const u=mix(-w*.5,w*.5,(.5+j)/4)
          R(u,h+.174,d*.449*s,u,h+.737,d*.449*s,.031,steel,5)
       }
       bar([-w*.47,h+.729,d*.449*s],[w*.47,h+.729,d*.449*s],.031,alloy,5)
    }
 })
}
function lightTower(t){
 const {k,R,G,B,m,near,far,fine,bar,beam,letter,naval}=t
 G(lightship.x,panY,lightship.z,0,()=>{
    deckHouse(t,-2.147,0,7.878,2.685,4.327)
    deckHouse(t,-12.119,0,2.097,2.167,2.922,false)
    R(3.223,0,0,3.223,7.232,0,.784,pale,near?15:9)
    R(3.223,7.178,0,3.223,7.7,0,.862,coal,near?15:9)
    R(3.223,7.684,0,3.223,7.819,0,.519,black,11)
    B(-8.704,1.046,0,.412,2.131,.486,iron)
    R(-8.704,.08,0,-8.704,15.916,0,.202,0xc89746,8)
    R(-8.704,15.649,0,-8.704,15.967,0,.921,iron,near?14:8)
    R(-8.704,15.936,0,-8.704,17.179,0,.449,far?gold:m.lamps,9)
    R(-8.704,17.151,0,-8.704,17.363,0,.762,drySteel,11)
    R(-8.704,17.322,0,-8.704,18.12,0,.039,coal,5)
    for(let z of S){
       R(-8.704,11.873,0,-8.704,11.873,z*2.941,.074,iron,6)
       bar([-8.704,15.494,0],[-8.704,11.859,z*2.903],.022,coal,4)
       bar([-8.704,11.859,z*2.903],[-11.942,1.036,z*3.548],.018,iron,4)
       bar([-8.704,15.542,0],[-16.242,1.011,z*2.161],.021,gun,4)
    }
    R(7.849,.033,0,7.849,3.754,0,.899,white,11)
    R(7.849,3.639,0,7.849,3.991,0,.944,gun,11)
    R(12.681,.124,0,12.681,3.739,0,.608,white,10)
    const roof=(u,v,y)=>[u,y,v]
    for(let s of S){
       t.patch([roof(9.071,0,3.414),roof(9.071,s*2.911,2.726),roof(16.47,s*2.313,2.726),roof(16.47,0,3.422)],naval.canvas)
       for(let u of [9.672,13.619,16.079])R(u,.042,s*2.34,u,2.796,s*2.34,.032,alloy,5)
    }
    if(far)return
    for(let i=0;i<8;i++){
       const x=-8.704+.799*cos(i*tau/8),z=.799*sin(i*tau/8)
       R(x,15.925,z,x,16.892,z,.038,gun,5)
       bar([x,16.867,z],[-8.704+.799*cos((i+1)*tau/8),16.867,.799*sin((i+1)*tau/8)],.032,gun,5)
    }
    for(let s of S){
       R(-7.014,.02,s*.867,-7.014,3.746,s*.867,.152,0xe8bc4d,8)
       R(-7.014,3.693,s*.867,-7.517,3.842,s*.867,.249,0xd8a83b,9)
       R(-7.517,3.842,s*.867,-7.573,3.861,s*.867,.223,coal,8)
       R(5.112,0,.776*s,5.112,3.662,.776*s,.172,0xe4c455,7)
       R(5.119,3.622,.776*s,5.473,3.913,.776*s,.261,gold,8)
       R(5.443,3.87,.776*s,5.514,3.938,.776*s,.21,coal,8)
       bar([-8.704,14.152,.05*s],[3.21,7.473,.62*s],.018,coal,4)
       bar([3.219,7.472,.623*s],[8.951,1.137,4.084*s],.018,gun,4)
    }
    letter(8,-2.113,1.029,2.191,3.676,.593)
    // Lantern tower ladder and the two deck ventilators.
    if(near){
       for(let s of S)bar([-8.467,.109,s*.189],[-8.467,15.913,s*.189],.028,gun,4)
       for(let i=1;i<43;i++)bar([-8.466,i*.366,-.187],[-8.466,i*.366,.187],.021,steel,4)
       for(let z of S)for(let x of [-13.611,10.478]){
          B(x,.63,2.563*z,1.378,.382,.434,wood)
          B(x,.858,2.563*z,1.422,.048,.471,alloy)
       }
    }
 })
}
function fireMonitors(t){
 const {R,B,G,near,far,fine,bar,beam,k,letter}=t
 G(fireboat.x,harveyY,fireboat.z,0,()=>{
    deckHouse(t,-1.819,0,14.317,2.448,4.811)
    G(-4.736,2.646,0,0,()=>deckHouse(t,0,0,5.467,2.471,4.216))
    B(7.196,.831,0,6.381,1.781,3.416,ivory)
    for(let u of [1.516,4.691]){
       R(u,1.543,0,u,5.817,0,.786,shipRed,11)
       R(u,5.674,0,u,6.194,0,.841,black,10)
       R(u,5.524,0,u,5.647,0,.812,ivory,11)
    }
    R(-4.14,4.966,0,-4.14,10.881,0,.092,steel,6)
    R(-4.14,8.264,-1.456,-4.14,8.264,1.456,.064,iron,5)
    for(let [x,y,z,a] of [[-13.39,0,0,-half],[-6.023,5.318,0,-half],[10.081,1.744,-.802,half],[10.136,1.744,.861,.94],[14.449,.021,0,half]]){
       G(x,y,z,a,()=>{
          R(0,0,0,0,1.257,0,.183,shipRed,8)
          R(0,.068,0,0,.136,0,.312,red,9)
          R(0,1.189,-.339,0,1.376,.868,.151,red,7)
          R(0,1.374,.864,0,1.463,1.376,.104,silver,7)
          if(near){
             R(.231,1.143,.088,-.231,1.143,.088,.243,burgundy,9)
             for(let s of S)R(s*.103,.766,0,s*.263,1.296,-.623,.037,red,5)
          }
       })
    }
    if(far)return
    for(let z of S){
       bar([-4.138,9.715,0],[-14.131,.941,z*2.369],.023,coal,4)
       bar([-4.131,9.726,0],[11.138,1.831,z*1.416],.021,gun,5)
       for(let j=0;j<7;j++){
          const x=-8.02+j*1.742
          R(x,.704,z*2.367,x,.704,z*2.446,.194,steel,8)
          R(x,.704,z*2.431,x,.704,z*2.47,.144,black,8)
       }
    }
    letter(1,-4.627,3.362,2.13,4.779,.694)
    for(let u of [-10.642,11.284])for(let z of S){
       R(u,.69,z*1.874,u,1.177,z*1.874,.494,redOxide,10)
       R(u,1.161,z*1.874,u,1.215,z*1.874,.421,gun,10)
    }
 })
}
function path66a(x,z,eye){
 if(x< -239||x> -53.796||z< -838.313||z>cutoff64+.011)return null
 if(x>=along64(z)-.0001&&z>=tip66)return entry66(x,z)
 const [u,v]=sea.uv(x,z)
 if(between(v,channelN,channelS)&&between(u,apron66b,coast66(v)))return shipway(u)
 if(between(u,westEnd(v),apron66b)&&between(v,boatN,boatS))return bargeFloor(u,v)
 return panDeck(u,v)
}
function block66a(x,z,eye){
 if(x< -239||x> -53.791||z< -838.411||z>cutoff64+.198)return false
 if(z>=tip66-.171&&x>=along64(z)-.561){
    if(rectTest(supply66,x,z,.193)||inland66a(x,z)||guard66a.some(f=>f(x,z))||atStem(hedge66,x,z))return true
 }
 const [u,v]=sea.uv(x,z)
 return transferHit(u,v)||bargeHit(u,v,eye)||panHit(u,v)
}
function make66a(t){
 const {G,k,far,near}=t
 vesselKit(t)
 shoreWorks(t)
 G(sea.x,0,sea.z,sea.a,()=>{
    k.phases(function tracks(){transfer(t)},function grill(){bargeBase(t)},function steps(){gangway(t)},
       function floatCar(){caboose(t)},function counter(){snackCounter(t)},function canopies(){canvasRoof(t)})
    if(!far)for(let j=0;j<tableRows.length;j+=5)k.phases(function maritimeLunch(){
       for(let i=j;i<min(j+5,tableRows.length);i++)diningTable(t,tableRows[i],i)
    })
    k.phases(function lightshipHull(){vessel(t,lightship,true)},function lantern(){lightTower(t)},
       function fireHull(){vessel(t,fireboat,false)},function monitors(){fireMonitors(t)})
 })
}
owner('chelsea66a','Pier 66a · Maritime and Frying Pan',-145,-772,-74.00914897039102,40.75200631333638,
 197,156,26,['1087096'],{path:path66a,block:block66a,make:make66a})
// Pier 66 slips. The timber walk has a measured 2.13% skew from the
// boathouse grid. Its terminal notch opens for the steel tide wheel.
const wharfSouth=u=>-19.551+.0213*(u-coast66(-19.551))
const wharfNorth=u=>-25.681+.0213*min(0,u+40.624)
const quayLimit=-933.482
const onshoreY=z=>H-min(1.327,max(0,-z-820)*.01348)
const inGate66=v=>coast66(v)
const jettyCap=-160.293,gateCap=-155.347,eastCap=-146.947
const houseW=-37.316,houseE=-10.754,houseN=-41.718,houseS=-25.107
const nBerth=-42.562,sBerth=-25.681
const westPier=-40.624,westFloat=-61.18,gangStart=-53.13,lowDock=1.183
const floatNorth=-43.31,floatSouth=-30.061
const berthPoint=mouth66(nBerth)
const height66=v=>mix(lowDock,H,clamp((v-gangStart)/(westPier-gangStart)))
const wheelX=-157.894,wheelZ=-30.42,wheelY=3.277,diameter=7.9248
const wheelA=wheelZ-4.793,wheelB=wheelZ+4.793
const ledge66=[
 [[jettyCap,-43.839],[eastCap,-43.839],[eastCap,wharfNorth(eastCap)],[-40.624,wharfNorth(-40.624)]],
 [[westFloat,floatNorth],[gangStart,floatNorth],[gangStart,-37.352]],
 [[gangStart,-33.494],[gangStart,floatSouth],[westFloat,floatSouth],[westFloat,floatNorth]],
 [[gangStart,-37.352],[westPier,-37.352]],[[gangStart,-33.494],[westPier,-33.494]],
 [[westPier,-37.352],[westPier,nBerth],[coast66(nBerth),nBerth]],
 [[westPier,-33.494],[westPier,wharfNorth(westPier)]],
 [[jettyCap,-43.839],[jettyCap,wheelA],[gateCap,wheelA],[gateCap,wheelB],[gateCap,wharfSouth(gateCap)],[coast66(-19.551),-19.551]]
]
const barrier66=ledge66.map(q=>edge(q,.384))
const boundaries66=[
 [[along64(tip66),tip66],mouth66(-19.551)],
 [berthPoint,[along64(quayLimit),quayLimit]]
]
const boundaryHit66=boundaries66.map(q=>edge(q,.383))
const newGrove=[
 [-70.542,-802.671],[-64.273,-802.921],[-68.308,-812.468],[-60.421,-810.63],
 [-64.112,-824.584],[-71.324,-829.636],[-63.463,-836.172],[-68.724,-845.257],
 [-56.012,-846.277],[-64.865,-854.633],[-59.543,-861.298],[-55.278,-871.147],
 [-63.116,-879.776],[-49.939,-895.538],[-56.816,-898.297],[-59.271,-908.72],
 [-48.981,-910.813],[-54.081,-919.842],[-49.408,-930.128]
].map(([x,z],i)=>[x,z,8.973+1.417*sin(i),3.837+.489*cos(i*5.4),[3,1,6,19][i%4]])
function riverArea66(){
 const knots=[[quayLimit,.343],[-905,.391],[-887,0],[-879,0],[-845,.877],
    [-827,.642],[-820,.041],[-812,.311],[-804.37,0],[tip66,0]]
 return strip(samples(knots,1.19).map(([z,h])=>{
    const x=along64(z),v=east(z),y=onshoreY(z)
    const b=v-6.042,c=x+6.657,r=mix(b,c,.513)
    return [z,x,y,c,y,r,mix(y,edgeY(b,z),.5)+h,b,edgeY(b,z),v,edgeY(v,z)]
 }),['granite','grass','grass','ashlar'])
}
let upperArea
const shoreGrade=(x,z)=>z<quayLimit||z>tip66+.0001?null:(upperArea||=riverArea66()).yAt(x,z)
const upperDecor={
 lamps:[[-81.504,-824.469,.139,1],[-79.772,-839.747,.139],[-75.917,-864.718,.139],
    [-71.814,-894.644,.139],[-67.792,-923.121,.139]],
 benches:[[-77.167,-833.947,-1.71],[-75.641,-846.682,-1.71],[-72.28,-871.396,-1.71],
    [-68.307,-892.537,-1.71],[-66.15,-906.863,-1.71]],
 signs:[[-79.452,-801.652,.074,[[5,0],[6,0],[8,-half]]],[-68.689,-886.415,.32,[[5,-half],[6,-half],[12,pi]]]]
}
const upperHit=obstacles(upperDecor)
const teak66={benches:[[-46.781,wharfNorth(-46.781)+.917,.015],[-62.241,wharfNorth(-62.241)+.917,.015],
 [-82.713,wharfNorth(-82.713)+.917,.015],[-109.654,wharfNorth(-109.654)+.917,.015],
 [-131.312,wharfNorth(-131.312)+.917,.015],[-149.551,-39.723,-.964],
 [-156.924,-42.335,.053]],lamps:[[-43.911,wharfSouth(-43.911)-.688,1.477],
 [-67.218,wharfSouth(-67.218)-.688,1.477],[-93.784,wharfSouth(-93.784)-.688,1.477],
 [-119.226,wharfSouth(-119.226)-.688,1.477],[-142.783,wharfSouth(-142.783)-.688,1.477],[-149.54,-41.481,-.724]]}
const teakHit=obstacles(teak66)
const gear66=[
 [-24.056,-27.764,13.106,2.714],
 [-24.032,-40.298,13.134,1.122],
 [-19.653,-32.612,2.834,1.067],[-26.673,-31.721,1.175,.117],[-31.471,-32.612,2.484,1.067]
]
const eastWall66=[
 [houseW,houseS,houseW,-31.284],[houseW,-38.919,houseW,houseN],
 [houseE,houseN,houseE,-38.919],[houseE,-31.284,houseE,houseS],
 [houseW,houseN,houseE,houseN],[houseW,houseS,houseE,houseS]
]
function slipFloor(u,v){
 if(u<jettyCap||u>coast66(v)+.0002)return null
 if(u<=eastCap&&v>=-43.839&&v<=wharfSouth(u)){
    if(u<=gateCap&&v>wheelA)return null
    return H
 }
 if(u>=eastCap&&v<=wharfSouth(u)+.0001&&v>=wharfNorth(u))return H
 if(u>=westPier&&v>=nBerth&&v<=sBerth)return H
 if(between(u,westFloat,gangStart)&&between(v,floatNorth,floatSouth))return lowDock
 if(between(u,gangStart,westPier)&&between(v,-37.352,-33.494))return height66(u)
 return null
}
function slipBarrier(u,v){
 if(teakHit(u,v)||barrier66.some(f=>f(u,v)))return true
 if(u>westFloat-.13&&u<gangStart+1.779&&v<floatNorth+4.681&&v>floatNorth-.197)return true
 if(u>houseW-.38&&u<houseE+.38&&v>houseN-.383&&v<houseS+.399){
    for(let [a,b,c,d] of eastWall66)if(onLine(u,v,[a,b],[c,d],.299))return true
    return gear66.some(q=>rectTest(q,u,v,.193))
 }
 return false
}
function path66(x,z){
 if(z>tip66+.00008||z<quayLimit||x< -237.641||x> -37.984)return null
 if(x>=along64(z)-.0002)return shoreGrade(x,z)
 const [u,v]=sea.uv(x,z)
 return slipFloor(u,v)
}
function block66(x,z){
 if(z>tip66+.323||z<quayLimit-.112||x< -237.713||x> -37.174)return false
 if(x>=along64(z)-.633){
    if(atStem(newGrove,x,z)||upperHit(x,z)||boundaryHit66.some(f=>f(x,z)))return true
 }
 return slipBarrier(...sea.uv(x,z))
}
function kayakDeck(t){
 const {B,G,R,beam,bar,patch,box,top,near,far,fine,m,k}=t
 const a=jettyCap,b=eastCap,w=westPier
 const D=wharfSouth,E=wharfNorth
 const slope=.0213
 for(let [u,v] of [[gateCap,b],[b,w]]){
    const z=u===gateCap?-43.839:E(u),h=u===gateCap?-43.839:E(v)
    top([[u,z],[u,D(u)],[v,D(v)],[v,h]],H,m.boards,4.389,-.027)
 }
 box(a,gateCap,-43.839,wheelA,m.boards,H,4.389,-.027)
 top([[w,nBerth],[w,D(w)],[coast66(-19.551),-19.551],[coast66(nBerth),nBerth]],H,m.boards,4.389,-.027)
 box(westFloat,gangStart,floatNorth,floatSouth,m.granite,lowDock,3.36)
 patch([[gangStart,lowDock,-37.352],[gangStart,lowDock,-33.494],[w,H,-33.494],[w,H,-37.352]],m.boards,[0,0,1,0,1,3.521,0,3.521])
 for(let [i,line] of ledge66.entries()){
    quay(t,line.map(([u,v])=>[u,v,i===1||i===2?lowDock:i===3||i===4?height66(u):H]),{posts:i!==3&&i!==4,rings:i===7})
 }
 for(let u=-152.144;u< -43.631;u+=5.479){
    const n=D(u),s=E(u)
    beam([u,H-.695,n],[u,H-.695,s],.392,.361,gun)
    if(!far){
       for(let v of [s+.591,n-.591]){
          B(u,H-1.688,v,.398,3.317,.372,0x675748)
          beam([u,H-1.514,v],[u+2.633,H-.153,v],.179,.174,0x725946)
       }
    }
 }
 if(far)return
 for(let v of [-37.352,-33.494])beam([gangStart,lowDock-.21,v],[w,H-.21,v],.229,.332,iron)
 for(let u of [-61.681,-55.965]){
    R(u,-1.175,-43.977,u,5.349,-43.977,.344,0x413e37,9)
    R(u,5.156,-43.977,u,5.424,-43.977,.362,silver,9)
    R(u,1.081,-43.977,u,1.441,-43.977,.38,zinc,9)
 }
 // Low sailing float off the northern rail. Tideway piles flank its
 // haunches. A single aluminum boarding slope rests on the east end.
 box(-113.717,-93.494,-35.177,-32.098,m.granite,.899)
 B(-103.621,.378,-33.651,20.206,1.013,3.091,0x8f846e)
 B(-98.175,.392,-31.191,9.339,.971,1.97,dryOak)
 for(let i=0;i<2;i++){
    const z=-35.291+i*4.903
    for(let u of [-111.368,-96.293]){
       R(u,-1.364,z,u,5.327,z,.229,coal,8)
       R(u,5.129,z,u,5.387,z,.245,white,8)
    }
 }
 const x=-125.666,z=-93.722
 const left=-30.451,right=-28.671
 patch([[x,H,left],[x,H,right],[z,.958,right],[z,.958,left]],m.boards,[0,0,1,0,1,7.999,0,7.999])
 for(let v of [left,right]){
    beam([x,H-.1,v],[z,.822,v],.19,.303,gun)
    for(let j of [.435,.918])bar([x,H+j,v],[z,.958+j,v],.031,alloy,5)
    for(let i=0;i<15;i++){
       const u=mix(x,z,i/14),h=mix(H,.958,i/14)
       B(u,h+.423,v,.047,.972,.047,steel)
    }
 }
 const panel=t.letter
 panel(14,gateCap+.171,H+.617,wheelZ,1.42,.324,half)
}
function kayaks(t){
 const {k,T,G,R,B,sheet,near,far,bar,beam}=t
 function boat(length,width,tint,seat=true){
    const p=[],I=[],U=[]
    for(let j=0;j<=10;j++){
       const f=j/10,x=(f-.5)*length,w=width*max(.013,sin(f*pi)**.82)
       const y=.127*cos(f*tau)+.062
       for(let i=0;i<7;i++){
          const a=tau*i/7
          const h=(i===0&&seat?.071:.187)*cos(a)
          const idx=p.length/3
          p.push(x,y+h,w*sin(a))
          U.push(f,i/7)
          if(j){
             const q=idx+(i===6?-6:1)
             I.push(idx-7,q,idx,q,idx-7,q-7)
          }
       }
    }
    sheet(p,I,tint,U)
    if(seat){
       k.sphere(-.197,.138,0,.602,.048,.239,black,8)
       B(-.61,.236,0,.11,.198,.319,gun,0,-.111)
       for(let x of [-1.329,1.215])B(x,.219,0,.06,.047,.436,navy)
    }
 }
 const tones=[0xce3423,0xf2b530,0xeb7424,0x27758e,0x46a3a2,0xb6cc43,0x823e57,0xe98438]
 const racks=[[-34.456,-40.388],[-29.171,-40.388],[-23.873,-40.388],[-18.738,-40.388],[-13.623,-40.388],[-31.431,-32.655],[-19.664,-32.655]]
 for(let [i,[x,z]] of racks.entries()){
    G(x,H,z,0,()=>{
       for(let u of S){
          B(u*1.363,1.896,-.141,.091,3.921,.089,gun)
          B(u*1.359,.047,.166,.191,.111,1.312,steel)
          for(let j=0;j<5;j++)B(u*1.361,.27+j*.717,.224,.093,.064,1.121,alloy)
       }
       for(let j=0;j<5;j++){
          const tint=tones[(j+3*i)%8]
          if(!near)B(0,.659+j*.719,.414,4.469,.361,.566,tint)
          else G(0,.532+j*.718,.327,0,()=>boat(4.522,.358,tint))
       }
    })
 }
 for(let i=0;i<3;i++)G(-57.923,lowDock+.376,-39.786-i*1.084,.055*i,()=>boat(4.49,.386,tones[i+1]))
 if(near)for(let i=0;i<6;i++)G(-27.553+i*.354,H,-31.726,.034*i,()=>{
    B(0,1.341,0,.051,2.675,.054,zinc)
    B(0,2.667,0,.167,.494,.062,i%2?gold:blue)
    B(0,.29,0,.181,.505,.071,i%2?gold:blue)
 })
}
function boatHouse(t){
 const {G,B,R,bar,beam,k,naval,near,far,fine,letter}=t
 const a=houseW,b=houseE,x=(a+b)*.5,z=(houseN+houseS)*.5,len=b-a,wide=houseS-houseN
 G(0,H,0,0,()=>{
    B(x,7.463,z,len+.517,.313,wide+.49,0x8fa0a4)
    B(x,7.136,z,len+.357,.241,wide+.348,gun)
    B(x,2.742,-27.841,len-.156,5.538,5.072,0x856e55)
    B(x,5.608,-27.841,len-.191,.175,5.221,iron)
    for(let [u,v,V] of [[a,houseN,-38.919],[a,-31.284,houseS],[b,houseN,-38.919],[b,-31.284,houseS]]){
       B(u,3.527,(v+V)*.5,.331,7.045,V-v,powder)
    }
    for(let u of [a,b]){
       B(u,5.572,-35.101,.321,2.943,7.695,gun)
       B(u,4.312,-35.101,.475,.383,7.621,steel)
       if(!far)for(let j=0;j<7;j++){
          B(u,5.541+j*.202,-35.107,.394,.147,7.293,0x8b9d9e)
       }
    }
    const panes=[a,-33.615,-30.846,-27.092,-24.272,-20.668,-17.785,-14.091,b]
    for(let v of [houseN,houseS]){
       for(let j=0;j<panes.length-1;j++){
          const u=panes[j],U=panes[j+1],q=(u+U)*.5
          const glazed=j%2===1
          B(q,3.458,v,U-u,6.924,.186,glazed?naval.window:powder)
          B(u,3.455,v,.217,7.117,.282,gun)
          if(far)continue
          if(glazed){
             B(q,2.813,v,U-u-.108,.147,.29,alloy)
             B(q,5.467,v,U-u-.119,.151,.334,steel)
             for(let s of S)B(q+s*.479,3.411,v,.055,6.82,.241,alloy)
          }else if(near)for(let k=0;k<10;k++)B(mix(u,U,(k+.5)/10),3.484,v,.041,6.85,.207,0x697f86)
       }
    }
    if(far)return
    B(x,4.824,houseS+.206,21.29,1.328,.17,navy)
    letter(11,x,4.817,houseS+.312,21.139,1.158)
    letter(10,b+.202,4.881,-35.059,6.826,.956,half)
    letter(9,a-.211,4.912,-35.059,3.514,.928,-half)
    for(let i=0;i<13;i++){
       const u=mix(a,b,(i+.5)/13)
       B(u,7.668,z,.051,.096,wide+.32,silver)
       B(u,6.869,z,.166,.236,wide,iron)
       if(i%2===0){
          bar([u,6.776,-41.341],[u,6.067,-30.861],.046,alloy)
          B(u,6.016,-35.397,.217,.128,4.172,t.m.lamps)
       }
    }
    for(let u of [-32.866,-25.812,-18.673,-13.896]){
       B(u,1.349,-30.416,1.722,2.724,.149,navy)
       B(u,1.699,-30.529,1.414,1.103,.074,naval.window)
       if(near)B(u+.547,1.105,-30.608,.24,.063,.142,alloy)
    }
    B(-24.49,3.712,-30.493,8.417,.762,.116,navy)
    letter(12,-24.49,3.716,-30.562,7.728,.711,pi)
    if(near)for(let x of [-15.316,-24.583,-33.287]){
       B(x,.922,houseS+.256,.726,1.833,.223,iron)
       B(x,1.37,houseS+.412,.776,.077,.39,alloy)
       R(x,1.411,houseS+.384,x,1.414,houseS+.384,.109,gun,8)
    }
 })
 if(!far)k.phases(function boatRacks(){kayaks(t)})
}
// The axle rotates in local X. One rigid transformation per batch
// keeps all three sets of hoops, eight arms and paddles on the same hub.
const wheelPhase=t=>.0731*t+.607*sin(.099*t)+.034*cos(.226*t)
function longTime(t){
 const {k,T,G,B,R,m,bar,beam,near,far,letter}=t
 const x=wheelX,y=wheelY,z=wheelZ
 const rich=0x665a3d
 B(gateCap+.043,H+.458,z,.179,.905,1.661,slate)
 B(gateCap+.123,H+.645,z,.057,.491,1.558,brass)
 B(jettyCap+.129,y-.142,z,.623,.491,2.081,stone)
 B(gateCap-.296,y-.116,z,.606,.601,1.871,ash)
 R(jettyCap-.449,y,z,gateCap+.113,y,z,.162,rich,10)
 for(let a of [jettyCap+.066,gateCap-.364]){
    const w=a<jettyCap+.3?.724:.568
    B(a,y-.236,z,w,.311,1.264,gun)
    R(a-w*.552,y,z,a+w*.552,y,z,.339,zinc,11)
    for(let e of S){
       const v=z+e*.993
       R(a,-.827,v,a,y-.204,v,.249,0x39473b,8)
       beam([a,y-.344,v],[a,-.516,z+e*2.146],.269,.24,0x66523b)
    }
 }
 const color=far?drySteel:(m.wheel||=new T.MeshStandardMaterial({metalness:.463,roughness:.427,color:0x736349,side:T.DoubleSide}))
 if(!far)color.userData.coveWheel=true
 G(x,y,z,0,()=>{
    if(!far){
       const p=k.frame().elements
       k.parent.userData.tidal={axis:new T.Vector3(p[0],p[1],p[2]).normalize(),centre:new T.Vector3(p[12],p[13],p[14]),
          delta:new T.Vector3(),last:-1,clock:k.time||{value:0}}
    }
    const point=(u,r,a)=>[u,cos(a)*r,sin(a)*r]
    const length=diameter*.5
    R(-1.536,0,0,1.526,0,0,.196,color,11)
    for(let side of S){
       const u=side*.941,n=near?48:far?16:24
       for(let r of far?[length]:[1.62,3.013,length]){
          for(let j=0;j<n;j++)bar(point(u,r,j*tau/n),point(u,r,(j+1)*tau/n),r===length?.057:.043,color,5)
       }
       for(let j=0;j<8;j++){
          const a=pi*.125+j*pi*.25
          beam(point(u,.091,a),point(u,length,a),.098,.137,color)
          if(!far){
             const A=point(u,1.651,a),D=point(u,3.941,a)
             bar(A,point(u,2.836,a-.161),.021,color,4)
             bar(D,point(u,2.836,a-.161),.022,color,4)
             beam(point(.041*side,.089,a),point(u,3.103,a),.087,.113,color)
          }
       }
    }
    for(let j=0;j<8;j++){
       const a=pi*.125+j*pi*.25
       for(let r of [3.019,3.957])bar(point(-1.043,r,a),point(1.043,r,a),.059,color,5)
       const v=point(0,3.469,a)
       B(...v,1.855,.837,.061,color,0,a)
       if(near)for(let i=1;i<4;i++)bar(point(-.913,3.055+i*.233,a-.012),point(.912,3.055+i*.233,a-.012),.047,color,5)
    }
 })
}
function tideView(group,eye){
 const q=group?.userData?.tidal
 if(!q||!eye||q.centre.distanceToSquared(eye)>177**2)return
 if(!q.parts)q.parts=group.children.filter(o=>o.material?.userData?.coveWheel)
 const time=q.clock.value
 if(q.last===time||!q.parts.length)return
 const a=wheelPhase(time)
 q.last=time
 for(let part of q.parts){
    part.matrix.makeRotationAxis(q.axis,a)
    q.delta.copy(q.centre).applyMatrix4(part.matrix).multiplyScalar(-1).add(q.centre)
    part.matrix.setPosition(q.delta)
    part.matrixWorldNeedsUpdate=true
 }
}
function make66(t){
 const {k,G,B,near,far,beam}=t
 vesselKit(t)
 k.phases(function northWalking(){
    ;(upperArea||=riverArea66()).make(t)
    for(let q of boundaries66){
       const n=ceil(abs(q[0][1]-q[1][1])/18),line=[]
       for(let j=0;j<=n;j++){
          const z=mix(q[0][1],q[1][1],j/n)
          line.push([along64(z),z,onshoreY(z)])
       }
       quay(t,line)
    }
 })
 furniture(t,upperDecor,shoreGrade)
 grove(t,'Hudson River Park · sailing',newGrove,shoreGrade,[
    [-62.91,-832.471,3.741,6.312,.161,lavender,'mix'],[-56.302,-857.843,2.632,8.187,.205,gardenColors,'grass'],
    [-52.699,-905.273,3.191,7.346,.17,lavender,'mix']
 ])
 G(sea.x,0,sea.z,sea.a,()=>{
    k.phases(function pier(){kayakDeck(t)},function hangar(){boatHouse(t)},function waterwheel(){longTime(t)})
    furniture(t,teak66,()=>H)
 })
}
owner('chelsea66','Pier 66 · Boathouse and Long Time',-147,-850,-74.00904535927693,40.752704481785706,
 227,181,14,['1087749'],{path:path66,block:block66,make:make66,prepareView:tideView})
const paths={chelsea63:[
 [[-161.038,-434.097],[-156.626,-463.294],[-153.491,-482.727],[-145.519,-541.398],[-119.008,-548.643]],
 [[-66.037,-424.997],[-65.71,-434.775],[-68.547,-448.799],[-72.195,-461.479],[-77.661,-470.319],[-91.857,-483.637],[-98.211,-493.794],[-99.701,-501.506],[-98.109,-511.017],[-87.284,-530.989],[-84.463,-548.186]]
],
chelsea64:[
 [[-119.018,-551.221],[-117.945,-559.462],[-118.122,-566.037],[-117.418,-571.862],[-115.311,-578.289],[-113.024,-592.438],[-108.266,-599.898],[-105.338,-604.79],[-111.012,-606.491],pick64(10.836,-2.849),pick64(6.214,-23.777),pick64(5.221,-38.617),pick64(2.228,-54.076),pick64(2.102,-106.419),pick64(2.417,-132.543),pick64(1.946,-144.19),pick64(3.608,-146.318),pick64(13.983,-146.84)],
 [[-86.106,-626.918],[-91.608,-623.152],[-104.334,-622.879],pick64(29.031,-2.245),pick64(29.029,-88.258),pick64(29.099,-123.675),pick64(29.14,-143.412),pick64(26.141,-146.551),pick64(15.398,-146.441)],
 [[-88.201,-631.808],[-89.213,-653.717],[-90.855,-678.193],[-89.192,-696.843]]
],
chelsea66a:[
 [[-88.694,-701.429],[-88.295,-710.138],[-88.139,-732.312],[-86.151,-744.013],[-83.278,-763.166],[-80.659,-776.129],[-79.728,-793.382]],
 [[6.274,5.546],[-38.413,5.546],[-51.838,5.539],[-80.52,5.546],[-109.559,5.579],[-145.971,5.472],[-149.956,4.653]].map(p=>sea.at(...p)),
 [[-9.728,-1.122],[-36.357,-1.043],[-54.241,-.768],[-78.674,-.738]].map(p=>sea.at(...p))
],
chelsea66:[
 [-798.747,-820.222,-842.445,-887.351,-929.582].map(z=>[along64(z)+2.571,z]),
 [[-1.265,-22.349],[-30.688,-22.563],[-42.771,-22.951],[-87.727,-23.738],[-141.479,-24.936],[-151.097,-25.031],[-152.128,-29.883],[-151.64,-40.712]].map(q=>sea.at(...q)),
 [[-5.932,-35.782],[-39.351,-35.641],[-53.586,-35.546],[-58.377,-35.62]].map(q=>sea.at(...q))
]}
const picnic=(name,spots)=>{
 const p=L[name],{x,z}=p.access
 p.picnic=spots.map(([u,v,yaw,type])=>[u-x,v-z,yaw,type])
}
picnic('chelsea63',[
 [-114.215,-453.841,-1.826],[-96.67,-449.422,-1.622,'visit'],[-116.638,-464.341,-1.189,'solo'],
 [-129.773,-470.552,-.714],[-98.327,-472.296,-.843],[-109.884,-477.17,2.314,'talk'],
 [-120.952,-483.275,-1.827,'solo'],[-128.905,-489.678,-1.186],[-115.141,-495.496,-.94],
 [-123.978,-505.77,-1.424,'visit'],[-112.617,-513.545,-1.799],[-128.341,-514.178,-.523,'talk'],
 [-110.162,-461.923,-.437],[-93.986,-458.257,-1.721,'solo'],[-111.492,-527.883,-1.569]
])
picnic('chelsea64',[
 [...pick64(17.26,-131.014),-1.716],[...pick64(20.859,-108.376),-2.084,'solo'],
 [...pick64(12.084,-87.527),-1.287],[...pick64(18.442,-69.78),-1.686,'solo'],
 [...pick64(23.597,-34.022),-2.242],[...pick64(17.536,-38.372),-1.967,'talk']
])
window.ChelseaCove={systems,ids,paths,pick64,axis64,sea,lightship,fireboat,deckSpan,panY,bargeY,exit66,steps66,wheelPhase,wheelX,wheelY,wheelZ,diameter}
})()
