'use strict'
// The Strand, 826–828 Broadway at East 12th Street. See
// research/strand.md for sources, floor conventions and interpretation.
;(()=>{
const L=window.Landmarks||={},sides=[-1,1]
const {PI:pi,abs,min,max,floor,ceil,round,sqrt,atan2,hypot,sin,cos}=Math
const half=pi/2,tau=pi*2
const BN=()=>window.UnionBooks
const id=1009208,X=101.60501264090807,Z=-1470.2654035474272,A=-1.1787261367127893
const c=cos(A),s=sin(A),F=.099,eye=1.655
const W=7.112,D=45.912,end=45.021,H=45.47
const edge=.344817417,west=.0396251,angle=atan2(1,edge),span=hypot(end,15.524)
const stages=[-3.769,0,3.147,6.049,10.323,14.511]
const heights=[0,6.049,10.323,14.511,18.242,21.959,25.671,29.388,33.105,37.176,41.247,H]
const gate=3.619,sell=-34.887,ax=-3.324,az=-12.179
const inside=([x,z])=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
const loom=[0,1,3,4],names=['Strand Underground','Main floor','Art & Photography','Rare Book Room']
const lifts=loom.flatMap((q,i)=>loom.map((l,j)=>q===l?null:{
   bank:'The Strand',building:'The Strand',x:ax,z:az,y:F+stages[q],r:1.108,
   fromFloor:i,toFloor:j,name:names[j],duration:2.104+.357*abs(i-j),
   landingLabel:'Strand · '+names[i],deckLabel:'Strand · '+names[i],
   to:{x:ax,z:az,y:F+stages[l],yaw:j===3?1.479:j===0?.697:2.189,pitch:-.029,fov:69}
})).flat().filter(Boolean)
const red=0xad1422,wine=0x731d26,scarlet=0xd6222e,brick=0x914c37,buff=0xb29372,linen=0xeee9df,pale=0xcfc4ae,
     cream=0xefdcbc,stone=0xb6a997,wood=0x925631,oak=0xaf7142,walnut=0x552e21,mahogany=0x48241a,book=0x201e1d,
     steel=0x999b9d,grey=0x5b5854,brass=0xb79458,iron=0x373737,black=0x17191c,blue=0x2c415c,white=0xfaf7eb,
     brown=0x683627,green=0x385047,amber=0xe9be76,bronze=0x7b664a,flax=0xf3e6c5
const WHITE=0,WOOD=1,STEEL=2,GOLD=3,STOCK=4,COVER=5,PAGES=6,SIGN=7,LAMP=8,SHADE=9,GLASS=10,CLOTH=11,
      LEAF=12,CAKE=13,UP=14,DOWN=15,DOOR=16,GRILLE=17,FLEX=18,PORCELAIN=19,MURAL=20,GRAIN=21
const clamp=(a,b,q)=>max(a,min(b,q))
const step=(a,b,q)=>{const v=clamp(0,1,(q-a)/(b-a));return v*v*(3-2*v)}
const floorAt=y=>y< -1.943?0:y<1.509?1:y<4.612?2:y<8.164?3:4
const right=z=>W-edge*z,left=z=>-W-west*z
const plan=(x,z,m=.06)=>z<.014-m&&z> -D+m&&x>left(z)+m&&x<min(22.586,right(z))-m
const south=(u,v)=>[W+cos(angle)*u+sin(angle)*v,-sin(angle)*u+cos(angle)*v]
const along=(x,z)=>[(x-W)*cos(angle)-z*sin(angle),(x-W)*sin(angle)+z*cos(angle)]
const lists=Array.from({length:5},()=>({boxes:[],cases:[],columns:[],tables:[],props:[],seats:[]}))
const escal=[-.877,1.014],width=1.501,entry=-13.572,land=-18.739,deep=-20.067
const runs=[{x:escal[0],s:deep,e:entry,n:22},{x:escal[1],s:entry,e:land,n:18},
   {x:escal[0],s:land,e:entry,n:18},{x:escal[1],s:entry,e:deep,n:24}]
for(let i=0;i<4;i++){
   const r=runs[i]
   r.step=(r.e-r.s)/r.n;r.dy=(stages[i+1]-stages[i])/r.n
   r.y=stages[i];r.j=i
}
const stairs=(r,z)=>r.y+r.dy*clamp(0,r.n,round((z-r.s)/r.step+.431))
const onStair=(x,z,h)=>{
   if(z>entry+.176||z<deep-.169||x< -1.87||x>2.018)return null
   for(let r of runs)if(abs(x-r.x)<width*.5+.127&&z>=min(r.s,r.e)-.213&&abs(stairs(r,z)-h)<.513)return r
   return null
}
function box(j,x,z,w,d,ry=0){
   const b=[x,z,w*.5+.062,d*.5+.063,cos(ry),sin(ry)]
   lists[j].boxes.push(b)
}
function shelf(j,x,z,w,h,yaw=0,both=false,kind=0){
   const r={x,z,w,h,yaw,d:both?.681:.371,n:max(1,round(w/1.138)),both,kind,id:lists[j].cases.length}
   lists[j].cases.push(r);box(j,x,z,w,r.d,yaw)
}
function island(j,x,z,w,d,kind=0,yaw=0){
   let u={x,z,w,d,yaw,kind,id:lists[j].tables.length}
   lists[j].tables.push(u);box(j,x,z,w,d,yaw)
}
function column(j,x,z,r=.227){lists[j].columns.push([x,z,r])}
function chair(j,x,z,yaw=0,kind=0){
   lists[j].seats.push({x,z,yaw,kind})
   column(j,x,z,kind===1?.444:.311)
}
const prop=(j,x,z,w,d,type,angle=0)=>{
   lists[j].props.push({x,z,w,d,type,angle})
   box(j,x,z,w,d,angle)
}
const carts=[]
for(let u of [2.013,3.317,4.617,7.336,8.687,10.036,13.747,15.163,16.527,19.412,20.781,22.14,25.119,26.412,29.433,30.716,32.053]){
   carts.push([...south(u,.693),angle+.021*sin(u*3.43)])
}
for(let x of [-2.777,-1.41,.027,1.423,5.689])carts.push([x,.792,.034*cos(x)])
const shelfRows=[-5.166,-11.616,-17.936,-24.193,-30.536,-36.918,-43.146]
for(let j of [0,1,3,4]){
   // The rectangular shelf aisles stay within the two diverging long
   // sides of this trapezoid. The corner by Broadway remains open.
   for(let z of shelfRows)for(let x of [-2.964,3.762,10.443,17.162]){
      if(x>right(z)-.949||x< -2&&z===-17.936)continue
      if(j===4&&(z> -22.22||x<0))continue
      column(j,x,z)
   }
   box(j,-3.622,-15.449,3.027,4.774)
   for(let z of [-23.887,-31.363,-38.782]){
      if(j===4)continue
      shelf(j,left(z)+.491,z,6.809,j===1?3.447:2.442,half-.0397)
   }
   if(j!==4)for(let x of [-1.419,5.661,12.786,19.341])shelf(j,x,-45.363,x===19.341?5.311:6.647,j===1?3.279:2.479)
   if(j===0){
      for(let x of [-4.665,-1.915,.703,3.104,5.924])shelf(j,x,-6.408,5.881,2.345,half,true)
      prop(j,4.911,-16.386,1.114,6.291,'under')
      for(let x of [7.598,9.713])shelf(j,x,-16.057,6.644,2.347,half,true)
      for(let x of [-3.907,-1.361,1.237,4.539,6.814,9.277,12.476])for(let z of [-26.998,-34.731,-41.281]){
         if(x===12.476&&z===-26.998)continue
         shelf(j,x,z,5.691,2.381,half,true)
      }
      for(let x of [15.037,17.969])shelf(j,x,-40.16,6.097,2.419,half,true)
   }else if(j===1){
      box(j,-5.818,-1.089,1.641,1.541)
      box(j,-.753,-.779,6.193,.889)
      box(j,5.512,-.784,1.533,.971)
      for(let x of [2.472,4.787])box(j,x,-1.977,.137,.524)
      prop(j,-4.425,-6.238,1.049,8.214,'checkout')
      shelf(j,-6.04,-11.707,2.157,2.773,half)
      island(j,.039,-4.106,2.989,2.097,1)
      island(j,.011,-8.663,3.237,1.713,2)
      island(j,6.827,-4.766,1.013,4.054,3,-.291)
      island(j,7.388,-10.116,1.244,3.649)
      island(j,6.753,-15.97,2.817,2.139,1)
      prop(j,9.527,-21.068,1.029,5.884,'ask')
      shelf(j,3.139,-17.986,1.221,2.119,half)
      for(let x of [-3.947,-1.323,1.23,4.531,7.21])for(let z of [-26.538,-33.537,-40.683]){
         shelf(j,x,z,5.526,x===-3.947?2.959:3.218,half,true)
      }
      for(let x of [9.616,12.226])for(let z of [-29.543,-38.886])shelf(j,x,z,5.961,2.247,half,true)
      prop(j,15.213,-36.483,1.133,5.688,'buyback')
      prop(j,17.792,-44.061,5.647,1.196,'coffee')
      island(j,17.927,-40.861,3.111,1.249,1)
   }else if(j===3){
      for(let x of [-4.696,-1.331,1.217,4.764]){
         shelf(j,x,-.538,2.214,2.36,pi)
      }
      box(j,-1.409,-4.034,4.514,.613)
      shelf(j,-6.046,-7.03,7.961,2.253,half-.04)
      prop(j,-1.419,-6.227,3.823,1.139,'art')
      island(j,-.284,-9.256,3.224,1.117,2)
      for(let t of [5.731,8.794])for(let z of [-8.911,-15.403,-20.443])island(j,t,z,1.138,3.499,2)
      for(let x of [-3.716,-1.368,1.195,4.693,7.592,9.863])for(let z of [-26.739,-33.484,-40.583])shelf(j,x,z,5.666,j===3&&x>7?1.809:2.161,half,true)
      for(let z of [-31.176,-37.189,-42.179])shelf(j,12.084,z,3.818,1.647,half,true)
      prop(j,15.328,-37.374,2.749,1.06,'kids')
      for(let x of [15.019,18.127])island(j,x,-41.767,1.789,1.186,4)
   }else{
      // An enclosed office and conservation area leave a public path
      // from the lift and stairs into the rare-book room.
      box(j,.497,-5.112,21.553,10)
      box(j,-5.587,-17.412,1.417,13.477)
      box(j,8.536,-15.681,11.477,11.469)
      box(j,-3.472,-33.358,4.871,23.505)
      for(let z of [-25.274,-32.177,-39.198])shelf(j,-.724,z,6.124,3.488,half)
      for(let x of [2.933,10.037,17.028])shelf(j,x,-45.162,6.479,3.481)
      for(let u of [25.78,31.991,38.234,44.36]){
         const [x,z]=south(u,-.644)
         shelf(j,x,z,5.829,3.462,angle+pi)
      }
      box(j,2.013,-43.911,.702,1.682)
      for(let [u,v] of [[2.126,-26.698],[8.313,-36.536]])column(j,u,v,.219)
      prop(j,11.681,-27.138,1.018,5.266,'rare')
      prop(j,5.426,-30.991,2.193,1.12,'folio')
      island(j,4.684,-40.263,3.316,1.817,5)
      island(j,11.174,-40.113,3.178,1.446,5)
      for(let z of [-25.644,-35.641])for(let x of [2.173,8.338])chair(j,x,z,x<5?half:-half,1)
   }
}
// A narrow balcony covers only the stair and elevator part of the
// double-height shop, so the full bookshelves are visible from above.
box(2,-3.622,-15.449,3.027,4.774)
shelf(2,-5.087,-20.158,3.159,2.071,half)
shelf(2,3.832,-15.969,5.778,2.033,-half)
island(2,.102,-21.723,2.893,.668,2)
const landing=[ax,az]
function mezz(x,z,m=0){return x> -5.568+m&&x<4.418-m&&z> -22.411+m&&z< -11.204-m}
function walk(x,z,Y){
   if(!plan(x,z,-.018)){
      if(abs(x-gate)<1.341&&z>-.044&&z<1.31)return F*step(1.288,.18,z)
      return null
   }
   const feet=Y-F-eye,r=onStair(x,z,feet)
   let j=floorAt(feet)
   if(j===2&&!mezz(x,z))j=1
   return F+(r?stairs(r,z):stages[j])
}
function block(x,z,Y){
   if(x< -8||x>25.677||z>2.124||z< -46.28)return false
   const h=Y-F-eye,j=floorAt(h)
   if(h> -1.277&&h<1.921&&z>-.284&&abs(x-gate)<.812)return false
   if(z> -1.447||x>right(z)-1.421){
      for(let [u,v,t] of carts){
         const dx=x-u,dz=z-v
         if(abs(dx*cos(t)-dz*sin(t))<.683&&abs(dx*sin(t)+dz*cos(t))<.398)return true
      }
   }
   if(!plan(x,z,-.039))return false
   if(h> -1&&h<1.5&&z>-.578&&abs(x-gate)<.865)return false
   if(!plan(x,z,.314))return true
   if(j===2&&!mezz(x,z,.211))return true
   if(x> -1.871&&x<1.978&&z<entry+.134&&z>(j===2?land:deep)-.137){
      const r=onStair(x,z,h)
      if(r&&abs(x-r.x)<width*.5-.09)return false
      if(j===1&&x>0&&z<land-.133)return false
      return true
   }
   for(let [u,v,r] of lists[j].columns)if((x-u)**2+(z-v)**2<r*r)return true
   for(let [u,v,w,d,c,s] of lists[j].boxes){
      const dx=x-u,dz=z-v
      if(abs(dx*c-dz*s)<w&&abs(dx*s+dz*c)<d)return true
   }
   return false
}
// The terrain/paving cut is entirely inside the main floor walls.
window.StrandOpening=world=>`{
   vec2 t=(${world})-vec2(101.605013,-1470.265404);
   if(abs(t.x)<52.&&abs(t.y)<20.){
      vec2 v=mat2(${c.toFixed(8)},${s.toFixed(8)},${(-s).toFixed(8)},${c.toFixed(8)})*t;
      if(v.y<-.081&&v.y> -45.786&&v.x> -7.019-.039625*v.y&&v.x<min(22.48,7.024-.344817*v.y))discard;
   }
}`

const variants=new WeakMap(),furnitureMap=new WeakSet(),live=new WeakMap()
const RACK=22,NAME=23,SPINES=24,HUE=25,DUST=26,RUBBER=27,PIPES=28,PANEL=29,NEON=30
const title=['STRAND BOOKSTORE','STRAND','OLD','RARE','NEW','BOOKS','BOUGHT','& SOLD',
 '18    MILES    OF    BOOKS','CHECKOUT','ASK US','NEW YORK','ART','ART BOOKS','PHOTOGRAPHY','SELL YOUR BOOKS',
 'STRAND  UNDERGROUND','WORLD LANGUAGES','NEW FICTION','BEST OF THE WEEK','SPECIAL','RARE BOOK ROOM','18 MILES OF BOOKS','B R O O K L Y N',
 'ROASTING COMPANY','WORLD HISTORY','BIOGRAPHY','ARCHITECTURE','FILM & DRAMA','FASHION','GRAPHIC DESIGN','COOKBOOKS',
 'CHILDREN’S BOOKS','GIFTS & TOTES','MYSTERY','SIGNED EDITIONS','ESSAYS','PHILOSOPHY','SCIENCE','MUSIC & DANCE',
 'ART MONOGRAPHS','PRINTS','FIRST EDITIONS','ANTIQUES','ILLUSTRATED BOOKS','DESIGN','TRAVEL','POETRY',
 '826','DIRECTORY','STRAND CAFÉ','RARE BOOKS','MEZZANINE','DOWNSTAIRS','UPSTAIRS','HISTORY',
 'THREE GENERATIONS • SINCE 1927','NYC','STRAND BOOKS','THE NEW YORK SHELF','CLASSICS','FICTION','JOURNALS','BROADWAY']
function ink(a){
   const {k,T,mat}=a
   if(variants.has(k.shared))return variants.get(k.shared)
   const texture=typeof document==='undefined'?null:k.tex(1024,2048,(g,w,h)=>{
      for(let q=0;q<64;q+=8)BN().phase(k,function houseType(){
         for(let i=q;i<q+8;i++){
            const x=i%2*512,y=floor(i/2)*64
            g.fillStyle=i===48?'#cfc5b4':i>=40&&i<=47?'#5d261d':i===52||i===53||i===54?'#242629':'#ae121e'
            g.fillRect(x,y,512,64)
            g.fillStyle=i===48?'#39291f':i>=40&&i<=47?'#e4c17e':'#fff6e7'
            g.textAlign='center';g.textBaseline='middle'
            const font=i>=40&&i<=48?'bold 44px Georgia':i===1?'900 56px Arial':'bold 49px Arial'
            g.font=font
            const t=title[i],spaced=t.length<9&&i!==1?t.split('').join(' '):t
            if(i===1||i===58){
               const rows=i===1?[t]:['STRAND','BOOKS']
               for(let n=0;n<rows.length;n++){
                  g.save();g.font='900 '+(i===1?26:21)+'px Arial'
                  g.translate(x+256,y+(i===1?34:21+n*25));g.scale((i===1?331:419)/g.measureText(rows[n]).width,1)
                  g.fillText(rows[n],0,0);g.restore()
               }
            }else g.fillText(spaced,x+256,y+34,482)
            if(i===1){
               g.lineWidth=2.25;g.strokeStyle='#fff8ee'
               g.beginPath();g.ellipse(x+256,y+32,231,29.6,0,0,tau);g.stroke()
            }
         }
      })
   },true)
   const paper=new T.MeshStandardMaterial({map:texture,emissiveMap:texture,emissive:0xffe3ce,emissiveIntensity:.227,roughness:.79})
   paper.name='Strand · lettering'
   const catalog={texture,paper}
   BN().phase(k,function storeType(){variants.set(k.shared,catalog)})
   return catalog
}
function finish(a){
   const {T,k,layer,mat,b}=a
   const atlas=a.atlas=ink(a),m=mat.furniture
   if(a.near&&!furnitureMap.has(m)){
      const original=m.onBeforeCompile
      m.name='Strand · bookcases'
      m.customProgramCacheKey=()=> 'Strand shelves 1'
      m.onBeforeCompile=g=>{
         original(g)
         g.uniforms.strandInk={value:atlas.texture}
         g.vertexShader=g.vertexShader.replace('float base=bsVariant<.5?1.773*(floor(kwItem.y*.5)-1.):0.;','float base=3.619;')
         g.fragmentShader='uniform sampler2D strandInk;\n'+g.fragmentShader
            .replace('float nearWindow=smoothstep(-11.,-.44,v.z)+1.-smoothstep(-56.,-47.,v.z);',
               'float nearWindow=smoothstep(-1.,0.,v.y)*(smoothstep(-11.,-.77,v.z)+smoothstep(-9.,-.11,v.x-7.112+.344817*v.z));')
            .replace('float height=v.y>16.221?v.y-16.322:v.y>11.143?v.y-11.207:v.y>6.427?v.y-6.486:v.y;',
               'float height=v.y>10.26?v.y-10.323:v.y>6.?v.y-6.049:v.y>3.1?v.y-3.147:v.y<-.091?v.y+3.769:v.y;')
            .replace('float rim=pow(',`
               if((type==23.||type==30.)&&abs(bsFace.z)>.9){
                  vec2 p=vec2(mod(id,2.)*512.+2.+uv.x*508.,2046.-floor(id*.5)*64.-uv.y*60.);
                  color=texture2D(strandInk,p/vec2(1024.,2048.)).rgb;
               }else if((type==22.||type==24.||type==25.)&&abs(bsFace.z)>.95){
                  vec4 area=vec4(mod(id,2.)*1024.,floor(id*.5)*96.,1024.,96.);
                  vec3 c=bsPrint(area,uv);
                  float d=dot(c,vec3(.218,.691,.091));
                  if(type==24.)c=vec3(.105,.052,.025)*(.43+d*2.61)+vec3(.383,.227,.071)*smoothstep(.69,.949,d);
                  if(type==25.)c=diffuseColor.rgb*(.317+d*1.129)+.044*smoothstep(.751,.981,d);
                  color=c*(.317+.72*smoothstep(.0,.193,uv.y))*(.562+.438*smoothstep(.017,.123,min(uv.x,1.-uv.x)));
               }else if(type==26.){
                  color*=.81+.211*p;
               }else if(type==27.){
                  color*=.57+.46*step(.081,fract(uv.x*33.));
               }else if(type==28.)glitter=.147;
               else if(type==29.){
                  float t=fract(uv.x*41.);
                  color*=.819+.19*smoothstep(.02,.833,t);
               }
               if(v.y>10.219)lighting*=vec3(1.168,.981,.772)*(.728+pool*.394);
               if(v.y<-.589)lighting*=vec3(.811,.887,.919);
               float rim=pow(`)
            .replace('if(type==8.)','if(type==30.)outgoingLight+=color*.589;\nif(type==8.)')
      }
      furnitureMap.add(m)
   }
   if(a.near&&!furnitureMap.has(mat.floor)){
      const f=mat.floor,orig=f.onBeforeCompile,contacts=mask(k)
      f.name='Strand · worn boards'
      f.customProgramCacheKey=()=> 'Strand oak 1'
      f.onBeforeCompile=g=>{
         orig(g)
         g.uniforms.bsMask.value=contacts
         g.fragmentShader=g.fragmentShader.replace('float ao=bsWood>.5?1.:1.-texture2D(bsMask,maskUv).r;',`
            vec2 xy=clamp((vec2(7.5,1.)+vec2(p.x,-p.y))/vec2(31.,48.),vec2(.003),vec2(.997));
            vec2 layer=vec2(step(-.71,u)-step(5.7,u)+step(10.,u),step(5.7,u));
            maskUv=(xy+layer)*.5;
            float ao=u>2.55&&u<5.28?.86:1.-texture2D(bsMask,maskUv).r;
         `).replace('grout=smoothstep(.467,.5,max(uv2.x,uv2.y))*w;',`
            grout=smoothstep(.467,.5,max(uv2.x,uv2.y))*w;
            if(u<-.7||(u>3.&&u<4.2)){
               float patina=sin(p.x*1.6)*cos(p.y*2.)+.317*cos(p.x*9.+p.y*.4)*sin(p.y*3.3+p.x);
               color=vec3(.249,.215,.177)*(.887+.227*patina);
               grout*=.077;
            }
            if(u>10.)color*=vec3(.843,.67,.571);
         `)
      }
      furnitureMap.add(f)
   }
   const image=new T.PlaneGeometry(),M=new T.Matrix4(),p=new T.Vector3(),e=new T.Euler(),rot=new T.Quaternion(),scale=new T.Vector3()
   a.sign=(tag,x,y,z,w,h,yaw=0,rx=0,rz=0)=>{
      const X=tag%2*512,Y=floor(tag/2)*64,uv=image.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,(X+(i%2===0?2:510))/1024,1-(Y+(i<2?2:62))/2048)
      k.add(image,atlas.paper,M.compose(p.set(x,y,z),rot.setFromEuler(e.set(rx,yaw,rz,'YXZ')),scale.set(w,h,1)))
   }
   a.fit=i=>{
      const p=layer(i)
      if(!p.sign)p.sign=(tag,x,y,z,w,h,d=.036,yaw=0,rx=0,rz=0,bright=false)=>p.item('box',x,y,z,w,h,d,red,bright?NEON:NAME,tag,yaw,rx,rz)
      return p
   }
   if(!a.near)return
   const d=a.inst
   d.offset=F
   d.active=(x,z,y)=>floorAt(y-eye)
   d.visible=(x,z,y,l,active)=>{
      const outside=!plan(x,z,-.213),stair=x> -5.86&&x<5.186&&z< -8.746&&z> -23.824
      if(outside){
         if(z< -51||x< -42||x>43||z>39||y>24)return false
         return l===8||l===7&&z<23||l===1&&z<27||l===3&&y>3.771
      }
      if(l===8)return z> -8||x>right(z)-6
      if(l===7)return true
      return l===active||active===1&&l===2||active===2&&l===1||stair&&abs(l-active)===1
   }
   d.update=(x,z,y,t)=>{
      mat.open.value=abs(y-eye)<1.69?step(3.067,1.331,abs(z+.16))*step(3.12,1.668,abs(x-gate)):0
      d.folio?.(x,z,y,t)
   }
}

function fleur(a,x,y,z,r,c){
   if(!a.near)return
   a.cylinder(x,y,z,r*.798,r*.414,r*.798,c,8,0,half)
   for(let j=0;j<6;j++){
      const u=j*tau/6
      a.B(x+cos(u)*r*.644,y+sin(u)*r*.644,z,r*.683,r*.429,r*.291,c,0,0,u)
   }
}
function wreath(a,x,y,z,r){
   const {B,near}=a
   if(!near)return
   for(let i=0;i<9;i++){
      const u=i*tau/9
      B(x+r*.833*cos(u),y+r*.833*sin(u),z+(i%2)*.013,.126,.16,.123,i%2?pale:buff,0,0,u+.279)
   }
   for(let t of sides)B(x+t*r*.439,y-r-.033,z,.083,.17,.117,0xb59f83,0,0,t*.58)
}
const faces=[
   {span:14.224,off:-W,n:2,bounds:[-6.641,0,6.568]},
   {span,off:0,n:8,bounds:[.597,6.617,12.696,18.798,24.89,30.971,37.053,43.151,47.134]}
]
function wrap(a,q,fn){q?a.G(W,0,0,angle,fn):fn()}
function profile(a,q){
   const {B,near,far,mat}=a
   const {n,bounds:b}=faces[q]
   for(let i=0;i<=n;i++){
      const x=b[i],corner=q?!i:i===n,wide=!i||i===n
      if(corner&&q)continue
      const w=corner?1.108:wide?.912:.94
      B(x,6.782,-.107,w,15.441,.639,mat.stone)
      B(x,.243,-.061,w+.069,1.377,.703,stone)
      B(x,8.792,.054,w+.239,.514,.453,pale)
      B(x,9.104,.063,w+.309,.161,.467,stone)
      if(near){
         for(let r=1;r<=17;r++){
            const y=.517+r*.746
            if(y>8.119&&y<9.742||y>4.393&&y<6.068)continue
            B(x,y,.213,w-.009,.697,.073,r%2?0xc3b59f:0xcabca7)
         }
         for(let t of [-1,0,1])fleur(a,x+t*.304,8.834,.302,.126,0xd1bda6)
      }
      B(x,23.63,-.068,w-.051,18.387,.604,mat.brick)
      B(x,14.638,.035,w+.077,.444,.584,mat.stone)
      B(x,14.92,.038,w+.149,.113,.643,pale)
      B(x,32.318,.047,w+.133,.476,.521,stone)
      B(x,32.684,.049,w+.339,.219,.692,pale)
      B(x,37.128,-.107,w-.073,8.111,.536,mat.stone)
      B(x,43.172,-.121,w,3.744,.531,mat.brick)
      if(!far){
         for(let s of sides){
            a.cylinder(x+.309*s,32.426,.322,.338,.269,.338,mat.stone,9,0,half)
            B(x+.34*s,36.819,.151,.103,6.57,.083,pale)
            B(x+.291*s,40.59,.182,.167,.58,.203,pale,0,0,-.17*s)
         }
         B(x,40.377,.099,w+.043,.441,.344,mat.stone)
         B(x,40.769,.09,w+.254,.192,.529,pale)
      }
      if(near){
         for(let j=-2;j<=2;j++)B(x+.117*j,36.717,.185,.071,6.497,.079,j%2?pale:stone)
         wreath(a,x,43.07,.203,.271)
      }
   }
   for(let [y,h,d,c] of [[5.883,.211,.483,pale],[6.056,.12,.591,stone],
      [9.299,.252,.546,mat.stone],[9.721,.367,.636,stone],[10.006,.12,.836,pale],
      [13.983,.213,.611,mat.stone],[14.273,.221,.759,stone],[14.473,.106,.811,pale],
      [32.841,.186,.691,mat.stone],[33.05,.177,.874,pale],[33.221,.112,.739,stone],
      [40.98,.166,.691,pale],[41.201,.264,.771,mat.stone],[41.424,.127,.849,pale],
      [44.483,.216,.742,mat.stone],[44.82,.473,.789,0x746e62],[45.242,.372,1.761,0x767067],
      [45.516,.176,2.111,0x474848]]){
      const trim=faces[q].off,W0=faces[q].span,d0=d*.5+.129
      const delta=d0*.707
      // Two mitred ends at the acute street corner. No coincident
      // returns of horizontal courses on the two elevations.
      const x0=q?-delta:trim,x1=q?W0:W0+trim+delta
      const z0=.099-d*.5,z1=.099+d*.5
      const lo=q?-.714*z0:x0,hi=q?x1:trim+W0+.714*z0
      const U=q?-.714*z1:x0,V=q?x1:trim+W0+.714*z1
      const P=[[lo,y-h*.5,z0],[hi,y-h*.5,z0],[V,y-h*.5,z1],[U,y-h*.5,z1]]
      const Q=P.map(([x,y,z])=>[x,y+h,z])
      a.panel(P,c);a.panel(Q,c,true)
      for(let i=0;i<4;i++){
         if(q&&i===3||!q&&i===1)continue
         let r=(i+1)%4
         a.panel([P[i],Q[i],Q[r],P[r]],c)
      }
   }
   if(far)return
   for(let i=0;i<n;i++){
      const u=b[i],v=b[i+1],count=round((v-u)/.331)
      for(let j=0;j<count;j++){
         const x=u+(v-u)*(j+.5)/count
         if(near)B(x,9.527,.351,.151,.167,.183,pale)
         if(j%2===0){
            B(x,44.892,.492,.301,.363,.634,0x766b5c)
            if(near)B(x,44.771,.391,.181,.239,.632,0x82796c)
         }
         if(near)B(x,45.094,.698,.123,.193,.471,0x9d917e)
      }
   }
}
function bay(a,q,n){
   const {B,P,mat,near,far}=a
   const f=faces[q],U=f.bounds[n],V=f.bounds[n+1],x=(U+V)*.5
   const width=V-U-.892,count=q&&n===7?2:3
   for(let j=1;j<11;j++){
      const h=heights[j+1]-heights[j],y=heights[j]
      const base=j<3,lo=j>=3&&j<=7,c=base?mat.stone:mat.brick
      const open=near&&base
      const d=j===1?.341:j===2?.462:lo?.259:.347
      const inset=base?.141:lo?.183:.231
      const span=(width-inset*2-(count-1)*d)/count
      const sill=y+(base?.527:.58),high=y+h-(j===2?.671:j===1?.971:j===10?1.031:.782),hh=high-sill
      if(open){
         B(x,y+.264,-.139,width,.536,.382,mat.stone)
         B(x,(high+y+h)*.5,-.133,width+.023,h-(high-y)+.023,.406,mat.stone)
      }else B(x,y+h*.5,-.181,width,h,.401,c)
      B(x,sill-.011,.024,width-.012,.115,.439,stone)
      if(!far)B(x,high+.049,.022,width-.018,.117,.357,j>=7?pale:base?stone:buff)
      if(open)for(let t of sides)B(x+t*(width-inset)*.5,sill+hh*.5,-.027,inset,hh,.374,mat.stone)
      for(let i=0;i<count;i++){
         const u=x+(i+.5-count*.5)*(span+d)
         if(open)P(u,sill+hh*.5,-.069,span,hh,mat.clear)
         else B(u,sill+hh*.5,.045,span,hh,.058,mat.glass)
         if(!far){
            for(let t of sides)B(u+t*(span*.5-.043),sill+hh*.5,.098,.078,hh,.098,iron)
            B(u,sill+hh*.629,.113,span-.087,.073,.097,iron)
            if(near){
               B(u,sill+.077,.114,span-.063,.082,.113,iron)
               B(u,high-.061,.119,span-.037,.095,.118,brown)
               if(j>=3&&(i+n*3+j*5)%7===0){
                  B(u,sill+.134,.217,.633,.301,.292,0xa7a498)
                  for(let v=0;v<5;v++)B(u,sill+.046+.042*v,.371,.561,.013,.022,grey)
               }
            }
         }
         if(i<count-1){
            const X=u+(span+d)*.5
            B(X,sill+hh*.5,.038,d,hh,.278,base||j>7?mat.stone:buff)
            if(near&&j===2)for(let t=0;t<4;t++)B(X,sill+hh*(t+.5)/4,.193,d-.013,hh*.226,.066,0xc7b99f)
            if(near&&j===1){
               for(let y of [sill+.112,high-.136])B(X,y,.091,d+.096,.187,.316,pale)
               a.cylinder(X,high-.201,.239,.167,.133,.167,stone,8,0,half)
            }
         }
      }
      if(near&&lo&&j<7){
         wreath(a,x,high+.427,.085,.219)
         for(let t of sides)B(x+t*1.127,high+.474,.071,1.46,.399,.126,0xbba07b)
      }
      if(near&&j===8){
         for(let i=0;i<14;i++){
            const f=(i+.5)/14
            B(x+(f-.5)*width*.81,high+.511-.242*sin(pi*f),.198,.313,.102,.137,pale,0,0,-.27*cos(pi*f))
         }
         fleur(a,x,high+.244,.22,.147,pale)
      }
      if(j===7||j===10)for(let i=0;i<count;i++){
         const X=x+(i+.5-count*.5)*(span+d)
         B(X,high+.173,.112,span-.061,.261,.237,pale)
         if(near)B(X,high+.214,.226,.188,.371,.137,stone)
      }
   }
}

function office(a){
   const {B,P,cylinder,near,mat}=a
   const x=-5.344
   B(x,2.477,-.491,2.386,5.443,.192,mat.stone)
   B(x,1.501,-.362,2.079,3.208,.102,bronze)
   for(let s of sides){
      const u=x+s*.466
      B(u,1.411,-.247,.866,2.673,.092,brass)
      B(u,1.592,-.192,.744,2.127,.069,mat.glass)
      B(u,.299,-.181,.812,.333,.098,bronze)
      if(near){
         cylinder(x+s*.132,1.141,-.077,.046,.482,.046,brass,8)
         B(u,1.317,-.124,.744,.068,.037,brass)
      }
      B(x+s*1.09,1.997,.096,.351,4.367,.384,mat.stone)
      B(x+s*1.09,.452,.132,.468,.972,.466,stone)
      B(x+s*1.09,4.194,.122,.592,.376,.517,mat.stone)
      B(x+s*1.09,4.427,.149,.687,.149,.594,pale)
      if(near)fleur(a,x+s*1.09,4.193,.393,.166,0xd1bda9)
   }
   B(x,3.019,-.266,1.891,.467,.107,mat.glass)
   B(x,3.844,-.048,1.927,1.217,.29,mat.stone)
   a.sign(48,x,3.84,.105,.619,.256)
   B(x,4.611,.076,2.922,.369,.511,mat.stone)
   B(x,4.878,.106,3.066,.172,.594,pale)
   B(x,5.101,.127,3.324,.254,.714,stone)
   if(near)for(let j=-7;j<=7;j++)a.cylinder(x+j*.177,4.691,.377,.096,.106,.096,pale,8)
   B(x,5.49,-.066,2.729,.629,.461,mat.stone)
   B(x,1.844,-.019,2.061,.057,.229,0x9f8155)
}
function store(a,q){
   const {B,G,P,mat,near,far}=a
   const rows=q?faces[1].bounds:[-4.261,.001,6.486]
   if(!q)office(a)
   for(let i=0;i<rows.length-1;i++){
      const u=rows[i],v=rows[i+1],x=(u+v)*.5,w=v-u
      const loading=q&&(i===5||i===6),count=q&&i<7?4:3
      B(x,5.496,-.139,w,.991,.377,mat.stone)
      B(x,4.863,-.068,w-.281,.343,.287,iron)
      B(x,3.197,-.051,w-.332,.147,.228,iron)
      if(near)P(x,4.022,-.144,w-.611,1.469,mat.clear)
      else B(x,4.033,-.213,w-.587,1.477,.062,mat.glass)
      if(!q&&i===1){
         for(let s of sides){
            const g=gate+s*1.04,x0=s<0?.418:g-.093,x1=s<0?g+.116:6.133
            const w=x1-x0,x=(x0+x1)*.5
            B(x,.191,-.117,w,.407,.311,iron)
            B(g-s*.139,1.639,-.027,.133,3.196,.244,black)
            if(near)P(x,1.783,-.117,w,2.783,mat.clear)
            else B(x,1.781,-.156,w,2.789,.088,mat.glass)
         }
         B(gate,2.955,-.073,2.123,.401,.207,black)
         a.sign(1,gate,2.948,.039,.736,.284)
         B(gate,-.092,.169,2.121,.151,.794,0xb3a793)
         if(!near)B(gate,1.339,-.332,1.962,2.727,.098,mat.glass)
         else door(a)
      }else if(loading){
         B(x,1.523,-.256,w-.601,3.54,.206,0x424245)
         if(i===5){
            B(x,1.526,-.124,2.331,3.186,.134,0x245c54)
            for(let s of sides){
               B(x+s*.581,1.696,-.017,1.007,2.073,.111,mat.glass)
               B(x+s*.163,1.364,.056,.063,.527,.072,brass)
            }
            a.sign(15,x,2.869,.038,2.209,.282)
         }else{
            if(near)for(let j=0;j<17;j++)B(x,.033+j*.178,-.079,w-.87,.137,.071,j%2?grey:0x494b48)
            B(x,1.461,-.112,.109,3.116,.228,iron)
         }
      }else{
         B(x,.192,-.065,w-.516,.586,.268,iron)
         if(near)P(x,1.825,-.131,w-.626,2.696,mat.clear)
         else B(x,1.822,-.117,w-.611,2.738,.08,mat.glass)
         for(let n=1;n<count;n++)B(u+.32+(w-.64)*n/count,2.613,-.039,.084,4.677,.146,black)
      }
      if(!far){
         B(x,3.257,.036,w-.436,.036,.091,0x6b5541)
         for(let s of sides)B(x+s*(w*.5-.461),2.687,.035,.08,4.311,.129,0x393431)
      }
   }
}
function door(a){
   const p=a.fit(1)
   for(let i=0;i<2;i++){
      const s=i?1:-1,x=gate+s*.407
      function metal(u,y,z,w,h,d,c=black){p.item('box',u,y,z,w,h,d,c,DOOR,i)}
      for(let t of sides){
         metal(x+t*.364,1.367,-.256,.076,2.726,.107)
         metal(gate+s*.149,1.184,-.257+t*.137,.041,.669,.047,steel)
         for(let y of [.889,1.477])metal(gate+s*.149,y,-.257+t*.097,.038,.042,.09,steel)
      }
      metal(x,.151,-.255,.778,.303,.111)
      metal(x,.164,-.188,.678,.146,.021,steel)
      metal(x,1.081,-.252,.677,.061,.119)
      metal(x,2.661,-.252,.761,.177,.126)
      metal(x,1.427,-.256,.197,.101,.021,red)
      metal(x,1.423,-.237,.141,.03,.017,white)
   }
}
function canopy(a,q){
   const {B,G,near,far,sign,panel}=a
   const depth=1.849,delta=depth*.714
   const x0=q?0:-4.088,x1=q?span-.069:W,u=q?-delta:x0,v=q?x1:x1+delta
   const y=3.417,h=1.419
   const top=[[x0,y+h+.614,.021],[x1,y+h+.614,.021],[v,y+h,depth],[u,y+h,depth]]
   panel(top,scarlet,true);panel(top,red)
   const base=[[x0,y,.018],[x1,y,.018],[v,y,depth],[u,y,depth]]
   panel(base,0x611a1a)
   B((v+u)*.5,y+h*.5+.012,depth-.033,v-u,h-.024,.066,red)
   B((v+u)*.5,y+.044,depth-.053,v-u,.077,.117,wine)
   const pick=q?1:0,side=q?x1:x0
   panel([base[pick],base[3-pick],top[3-pick],top[pick]],wine,!q)
   if(q){
      sign(0,4.462,4.134,depth+.01,7.144,.707)
      for(let j=0;j<3;j++)sign(5+j,-.324,4.481-j*.346,depth+.01,1.131,.307)
      sign(8,14.128,4.127,depth+.011,9.479,.655)
      sign(1,20.239,4.089,depth+.01,1.581,.971)
      sign(0,25.961,4.139,depth+.011,7.829,.638)
      sign(15,34.181,4.13,depth+.01,6.747,.621)
      sign(8,42.827,4.129,depth+.011,8.488,.653)
   }else{
      sign(1,-3.112,4.133,depth+.011,1.638,.928)
      sign(0,2.12,4.127,depth+.011,7.873,.706)
      for(let j=0;j<3;j++)sign(j+2,7.334,4.49-j*.347,depth+.01,1.016,.315)
   }
   if(far)return
   const N=round((x1-x0)/1.746)
   for(let i=0;i<N;i++){
      const x=x0+(x1-x0)*(i+.5)/N
      B(x,3.395,.937,.031,.046,1.787,iron)
      B(x,4.122,depth-.011,.023,1.348,.028,0x8c1621)
      if(near){
         a.cylinder(x,3.367,1.174,.229,.099,.229,0x353538,8)
         a.cylinder(x,3.301,1.174,.183,.027,.183,a.mat.glow,8)
         a.R(x,5.454,.109,x,4.816,depth,.026,wine)
      }
   }
}
function streetFlag(a,q){
   const {B,R,G,near,far,sign,mat}=a
   if(far)return
   G(q?6.609:-.436,10.599,.19,0,()=>{
      B(0,.099,.118,.211,.532,.231,iron)
      R(0,.116,.176,.001,1.507,3.476,.05,0xc3bdb0)
      a.k.sphere(0,1.515,3.483,.092,.092,.092,brass)
      const z0=.649,z1=3.244,H=3.027
      R(0,.32,z0,.01,-2.458,z0,.021,brass)
      function pt(i,t){
         return [.164*sin(i*.797+t*.867)+.171*t, .335+.133*i-t*H,z0+(z1-z0)*i/8-.307*t]
      }
      // UVs on the pleated cloth keep lettering attached front and back.
      for(let t of sides){
         const positions=[],tex=[],indices=[]
         for(let i=0;i<=8;i++)for(let r=0;r<=1;r++){
            const u=t<0?1-r:r,v=t<0?1-i/8:i/8
            positions.push(...pt(i,r))
            tex.push((2+508*u)/1024,1-(29*64+2+60*v)/2048)
            if(r===0&&i<8){
               const j=i*2
               const f=[j,j+1,j+2,j+1,j+3,j+2]
               indices.push(...(t<0?f.reverse():f))
            }
         }
         const g=new a.T.BufferGeometry()
         g.setAttribute('position',new a.T.Float32BufferAttribute(positions,3))
         g.setAttribute('uv',new a.T.Float32BufferAttribute(tex,2))
         g.setIndex(indices);g.computeVertexNormals()
         a.k.add(g,a.atlas.paper);g.dispose()
      }
   })
}

function plate(a,y,h,material,cut=[],inset=.096){
   // Exact tapered floor plate, split into spans at the stairwell
   // lips. Every face uses its own winding for flat slab normals.
   const P=a.panel,m=material
   const ends=[-inset,-D+inset,...cut.flatMap(o=>[o.z0,o.z1])].sort((a,b)=>b-a)
   const points=(z0,z1,x0,x1)=>[[x0??left(z0)+inset,y,z0],[x1??right(z0)-inset,y,z0],[x1??right(z1)-inset,y,z1],[x0??left(z1)+inset,y,z1]]
   const span=(z0,z1,x0,x1)=>{
      if(z0-z1<.001)return
      const top=points(z0,z1,x0,x1),bottom=top.map(([x,y,z])=>[x,y-h,z])
      P(top,m);P(bottom,m,true)
      for(let i of [0,1,2,3]){
         if(i===0&&z0< -inset-.005||i===2&&z1> -D+inset+.005)continue
         const j=(i+1)%4
         P([bottom[i],bottom[j],top[j],top[i]],m)
      }
   }
   for(let i=1;i<ends.length;i++){
      const z0=ends[i-1],z1=ends[i],z=(z0+z1)*.5
      const rows=cut.filter(c=>z>c.z1&&z<c.z0).sort((a,b)=>a.x0-b.x0)
      let start
      for(let r of rows){
         if(start===undefined||r.x0-start>.001)span(z0,z1,start,r.x0)
         start=r.x1
      }
      span(z0,z1,start)
   }
   for(let {z0,z1,x0,x1} of cut)for(let z of [z0,z1]){
      P([[x0,y-h,z],[x1,y-h,z],[x1,y,z],[x0,y,z]],m,z===z0)
   }
}
function roof(a){
   const {B,R,mat,near,far}=a
   plate(a,H-.269,.362,mat.zinc,[],.149)
   B(-7.966,45.113,-42.093,7.109,.28,7.48,mat.zinc)
   if(far)return
   B(-2.776,47.077,-15.799,3.926,3.913,5.667,mat.brick)
   B(-2.771,49.137,-15.786,4.202,.201,5.936,0x60615d)
   B(-8.091,46.875,-42.053,5.984,3.824,6.174,mat.brick)
   B(-8.087,48.819,-42.048,6.174,.124,6.574,mat.zinc)
   for(let t=0;t<3;t++){
      const x=1.476+t*5.243,z=-34.038
      B(x,45.313,z,4.291,.322,15.493,grey)
      for(let s of sides)B(x+s*.986,45.813,z,2.149,.174,15.179,mat.glass,0,0,-s*.346)
      if(near)for(let i=0;i<11;i++){
         const v=z+(i-5)*1.476
         for(let s of sides)B(x+s*.986,45.913,v,2.189,.124,.127,steel,0,0,-s*.346)
      }
   }
   for(let t=0;t<4;t++){
      const x=t%2?5.794:2.176,z=t<2?-9.357:-14.739
      B(x,45.952,z,2.849,1.683,4.027,mat.zinc)
      for(let s of sides)a.cylinder(x,46.829,z+s*.95,1.438,.123,1.438,grey,12)
      if(near){
         for(let j=0;j<10;j++)B(x,45.409+j*.127,z+2.083,2.56,.053,.163,steel)
         R(x,45.442,z-2.15,x,45.426,z-4.901,.131,grey)
      }
   }
   B(-2.456,45.442,-29.282,2.389,.697,14.996,mat.zinc)
}
function body(a){
   const {B,G,mat,near,far}=a
   const y=(H-4.649)*.5,h=H+4.649
   const panel=mat.brick
   G(-W,0,0,-atan2(west,1),()=>B(.139,y,-19.11,.242,h,38.283,panel))
   B(-8.518,y,-38.316,6.061,h,.185,panel)
   B(-11.46,y,-42.104,.207,h,7.479,panel)
   B(4.631,y,-45.783,32.172,h,.227,panel)
   B(21.691,y,-45.358,1.979,h,.242,panel,-.451)
   B(-8.529,y,-42.186,5.67,h-.238,7.513,panel)
   if(!near){
      plate(a,44.938,49.08,mat.brick,[],.302)
   }else{
      B(0,-2.176,-.168,14.048,4.293,.243,mat.stone)
      wrap(a,1,()=>B(23.828,-2.292,-.18,47.513,4.351,.271,mat.stone))
      plate(a,44.971,30.53,mat.brick,[],.311)
      const cuts=[
         [],[{x0:-1.669,x1:-.088,z0:entry,z1:deep}],
         [],[{x0:-1.669,x1:-.088,z0:entry,z1:land}],
         [{x0:.213,x1:1.811,z0:entry,z1:deep}]
      ]
      for(let j of loom)plate(a,stages[j],.221,mat.floor,cuts[j])
      const base=stages[2]
      for(let [x0,x1,z0,z1] of [[-5.568,-1.686,-22.411,-11.204],[1.824,4.418,-22.411,-11.204],
         [-1.686,1.824,-22.411,land],[-1.686,1.824,entry,-11.204]]){
         B((x0+x1)*.5,base-.116,(z0+z1)*.5,x1-x0,.232,z1-z0,mat.floor)
      }
   }
   if(far)return
   for(let i=0;i<11;i++){
      const top=heights[i+1],y=heights[i],h=top-y
      for(let j=0;j<7;j++){
         const x=-7.49+j*4.346
         B(x,y+h*.512,-45.961,1.221,h*.581,.144,mat.glass)
         B(x,y+h*.239,-45.982,1.542,.153,.259,stone)
         if(near)B(x,y+h*.571,-46.052,1.233,.064,.067,iron)
      }
   }
}
function stairsModel(a){
   const p=a.fit(7)
   for(let r of runs){
      const x=r.x,n=r.n,len=abs(r.step),rise=r.dy,dir=Math.sign(r.step)
      const depth=abs(r.e-r.s),height=n*rise
      for(let i=0;i<n;i++){
         const y=r.y+rise*(i+1),z=r.s+r.step*(i+.5)
         p.box(x,y-.122,z,width,.241,len-.001,0x5b5046,GRAIN)
         p.box(x,y-.036,z,width+.018,.072,len+.009,r.j===0?0x786858:0x958874,GRILLE)
         p.box(x,y-.024,z-dir*(len*.5-.018),width+.011,.052,.044,0xc4af7d,GOLD)
      }
      const mid=(r.s+r.e)*.5
      p.box(x,r.y+height*.5-.273,mid,width+.171,.357,hypot(height,depth)+.043,0x382620,WOOD,0,-atan2(height*dir,depth))
      for(let t of sides){
         const u=x+t*(width*.5+.034)
         p.box(u,r.y+height*.5+.07,mid,.109,.36,hypot(height,depth)+.073,wine,STEEL,0,-atan2(height*dir,depth))
         for(let i=0;i<n;i++){
            const z=r.s+r.step*(i+.5),y=r.y+rise*(i+.62)
            p.rod(u,y+.036,z,u,y+.984,z,.019,wine,STEEL)
         }
         p.rod(u,r.y+1.018,r.s,u,r.y+height+1.018,r.e,.048,oak,WOOD)
         p.rod(u,r.y+.942,r.s,u,r.y+height+.942,r.e,.022,brown,WOOD)
         for(let [y,z] of [[r.y,r.s],[r.y+height,r.e]]){
            p.pill(u,y+.537,z,.079,1.069,.079,0x633022,WOOD)
            p.ball(u,y+1.069,z,.128,.126,.128,oak,WOOD)
         }
      }
   }
   function rail(x,z,X,Z,h){
      const n=ceil(hypot(x-X,z-Z)/.153)
      for(let i=0;i<=n;i++){
         const u=x+(X-x)*i/n,v=z+(Z-z)*i/n
         p.rod(u,h+.117,v,u,h+1.03,v,.019,wine,STEEL)
      }
      for(let d of [.114,.966])p.bar(x,h+d,z,X,h+d,Z,.027,wine,STEEL)
      p.rod(x,h+1.044,z,X,h+1.044,Z,.049,oak,WOOD)
   }
   for(let x of [-5.487,4.352])rail(x,-11.271,x,-22.349,stages[2])
   for(let z of [-11.278,-22.362])rail(-5.492,z,4.329,z,stages[2])
   for(let [j,x0,x1,z] of [[0,-1.726,1.81,entry],[4,-1.697,1.867,entry]]){
      const y=stages[j]
      rail(x0,z,x1,z,y)
      for(let x of [x0,x1])rail(x,z,x,deep,y)
   }
   for(let j of [1,3]){
      const y=stages[j]
      rail(-1.726,entry,-1.726,deep,y)
      rail(1.819,entry,1.819,deep,y)
      rail(-1.718,deep,.012,deep,y)
      if(j===3)rail(.015,deep,1.832,deep,y)
   }
   // A history display runs along the stairwell beside the red elevator.
   a.G(-2.067,0,-15.456,half,()=>{
      for(let i=0;i<4;i++){
         const x=-1.66+i*1.063,y=1.363+.263*i
         p.box(x,y,0,.951,1.461,.083,0x754936,WOOD)
         p.box(x,y,.051,.901,1.371,.061,flax,PAGES)
         p.item('box',x,y+.036,.106,.763,1.083,.037,white,COVER,[18,57,28,61][i])
      }
      p.sign(56,-.051,3.268,.078,3.786,.287,.058)
   })
   for(let j=0;j<5;j++){
      const y=stages[j]
      if(j===2)continue
      p.sign(j===4?21:j===3?13:j===0?16:52,-.036,y+2.257,entry+.034,2.661,.326,.042)
      for(let s of sides)p.bar(s*1.148,y+2.371,entry,s*1.148,stages[j+1]-.31,entry,.012,steel)
   }
}

function mask(k){
   const u=k.eco?8:16,w=31*u,h=48*u,W=w*2,H=h*2
   const pixels=new Uint8Array(W*H),T=k.T,map=new T.DataTexture(pixels,W,H,T.RedFormat)
   map.magFilter=map.minFilter=T.LinearFilter
   map.name='Strand · contact'
   for(let [i,j] of loom.entries()){
      const ox=i%2*w,oy=floor(i/2)*h
      const darken=(x,z,a,b,c,s,r=.518)=>{
         const cx=(7.5+x)*u,cz=(1-z)*u,DX=(abs(a*c)+abs(b*s)+r)*u,DZ=(abs(a*s)+abs(b*c)+r)*u
         const l=max(0,floor(cx-DX)),U=min(w,ceil(cx+DX)),m=max(0,floor(cz-DZ)),V=min(h,ceil(cz+DZ))
         for(let k=m;k<V;k++)for(let t=l;t<U;t++){
            const dx=(t+.5-cx)/u,dz=(cz-k-.5)/u
            const u0=max(0,abs(dx*c-dz*s)-a),v0=max(0,abs(dx*s+dz*c)-b)
            const d=1-sqrt(u0*u0+v0*v0)/r
            if(d<=0)continue
            const idx=(oy+k)*W+ox+t
            pixels[idx]=max(pixels[idx],round(187*d*d))
         }
      }
      const q=lists[j]
      for(let n=0;n<q.boxes.length;n+=6)BN().phase(k,function bookShadow(){
         for(let r=n;r<min(n+6,q.boxes.length);r++){
            const [x,z,w,d,c,s]=q.boxes[r]
            if(d>5&&j===4)continue
            darken(x,z,w-.113,d-.113,c,s)
         }
      })
      BN().phase(k,function postShadow(){
         for(let [x,z,r] of q.columns)darken(x,z,r-.061,r-.061,1,0,.481)
      })
   }
   BN().phase(k,function shadowAtlas(){map.needsUpdate=true})
   return map
}
function ceiling(a,j){
   const y=stages[j],q=lists[j],p=a.fit(j),t=(j===1?stages[3]:stages[j+1])-.249,h=t-y
   // Narrow triangular ceiling strips follow the original wedge rather
   // than extending a rectangular room through the sales windows.
   if(j===2){
      p.box(-5.37,y+1.287,-16.731,.223,2.624,10.812,linen)
      p.box(3.997,y+1.192,-16.381,.15,2.308,5.901,white)
      for(let n=0;n<6;n++){
         const x=-4.981+n*1.491
         p.box(x,y+2.562,-19.497,1.243,.086,.291,white)
         p.box(x,y+2.501,-19.498,1.107,.038,.172,0xfffbd9,LAMP)
      }
      p.sign(52,-.076,y+2.097,-21.927,3.018,.481)
      return
   }
   const broad=angle
   const leftX=(z)=>left(z)+.195
   a.G(-W,y,0,-atan2(west,1),()=>{
      p.box(.251,h*.5,-22.862,.096,h,45.373,j===4?0x755240:linen,GRAIN)
      p.box(.283,.124,-22.891,.119,.237,45.387,j===4?mahogany:wood,WOOD)
   })
   p.box(8.681,y+h*.5,-45.621,27.991,h,.184,linen,GRAIN)
   p.box(8.644,y+.128,-45.493,27.94,.251,.119,walnut,WOOD)
   if(j===0){
      p.box(0,y+h*.5,-.273,13.753,h,.157,linen)
      wrap(a,1,()=>{
         p.box(23.809,y+h*.5,-.38,46.927,h,.171,0xe3d3b9,GRAIN)
         p.box(23.787,y+.149,-.286,46.92,.243,.164,0xa29677)
      })
   }
   if(j===4){
      p.box(1.091,y+h*.5,-10.073,12.713,h,.201,0xe6ded0)
      p.box(2.747,y+h*.5,-15.78,.213,h,11.383,0xd2b792,GRAIN)
      p.box(8.442,y+h*.5,-21.493,11.53,h,.183,0xdac1a1,GRAIN)
      p.box(-1.346,y+h*.5,-33.501,.216,h,23.938,0xc8ac85,GRAIN)
      p.box(-4.909,y+h*.5,-17.445,.182,h,13.189,cream)
      p.box(-3.351,y+h*.5,-23.66,4.012,h,.186,linen)
      p.box(.94,y+3.287,-22.373,4.643,1.446,.417,0x5b3a29,WOOD)
      for(let s of sides){
         const x=1.049+1.598*s
         p.box(x,y+1.463,-22.376,.291,2.91,.471,walnut,WOOD)
         p.box(x+.748*s,y+1.73,-22.389,1.183,3.462,.228,0xddbf90)
         for(let r=0;r<2;r++){
            p.item('box',x+.743*s,y+1.254+r*.803,-22.179,.419,.636,.063,white,COVER,28+r)
         }
      }
      p.sign(21,1.024,y+2.865,-22.133,3.053,.393)
   }
   // Cast-iron colonnade and the retained grey column by the main aisle.
   for(let [x,z] of q.columns){
      if(!shelfRows.includes(z))continue
      const archive=j===1&&x===3.762&&z===-17.936
      const tint=archive?0x62615e:j===0?0xcec3a9:white
      p.pill(x,y+h*.5,z,.361,h,.361,tint)
      p.pill(x,y+.173,z,.429,.342,.429,tint)
      p.pill(x,t-.327,z,.436,.312,.436,tint)
      p.pill(x,t-.176,z,.564,.113,.564,tint)
      p.box(x,t-.083,z,.697,.161,.694,tint)
      if(archive){
         p.pill(x,y+1.951,z,.368,1.174,.368,0x7d2c23)
         for(let l=0;l<4;l++)p.sign([1,48,57,63][l],x,y+1.521+l*.247,z+.183,.326,.137,.018)
      }
   }
   for(let i=0;i<30;i++){
      const z=-.885-i*1.515
      const l=leftX(z),r=right(z)-.191
      const rear=j===4&&z< -21
      const slab=(x,X)=>p.box((x+X)*.5,t-.021,z,X-x,.073,1.517,rear?0xc9bb9c:white)
      if(z< -12.457&&z> -21.154){slab(l,-1.784);slab(1.884,r)}
      else slab(l,r)
      if(i%4===0){
         const span=(x,X)=>p.box((x+X)*.5,t-.198,z,X-x,.277,.328,linen)
         if(z< -12.41&&z> -21.294){span(l,-1.821);span(1.928,r)}
         else span(l,r)
      }
   }
   const glows=[0xfbffd1,0xfff8df,0xf4ebdc]
   const work=j===0||j===1
   for(let x=-5.644;x<20.22;x+=2.719){
      const z0=min(-.655,-max(0,(x-6.453)/edge))
      const lines=x> -2.346&&x<2.196?[[z0,-12.781],[-20.874,-45.341]]:[[z0,-45.341]]
      for(let [u,v] of lines){
         if(u-v<.434)continue
         if(j!==4){
            p.rod(x,t-.287,u,x,t-.287,v,.033,j===0?grey:red,PIPES)
            if(x< -3.94||x>5&&x<8)p.rod(x+.337,t-.356,u,x+.337,t-.356,v,.141,0xe2ddd1)
         }
         const count=floor((u-v)/3.189)
         for(let r=0;r<count;r++){
            const z=u-(r+.5)*(u-v)/count
            if(j===4&&z< -21.713)continue
            const y0=j===1&&z> -20?3.902:t-.676
            const lamp=(j===1&&z> -19.213&&x<7.2)||j===3&&z> -21.56||j===4
            if(lamp){
               p.rod(x,y0+.014,z,x,t-.126,z,.014,grey)
               p.pill(x,y0+.128,z,.184,.189,.184,white)
               p.item('cup',x,y0-.041,z,.429,.226,.429,linen,WHITE,-1,0,pi)
               p.pill(x,y0-.153,z,.399,.073,.399,glows[(r+j)%3],LAMP)
               if(j===1||j===3){
                  p.bar(x-.361,t-.333,z,x+.238,t-.338,z,.019,steel)
               }
            }else{
               p.box(x,y0,z,.161,.093,2.837,0xb7b3a7,STEEL)
               for(let d of sides){
                  p.bar(x,y0,z+1.18*d,x,t-.132,z+1.18*d,.012,grey)
                  p.box(x+.037*d,y0-.064,z,.049,.042,2.741,0xfff5df,LAMP)
               }
            }
         }
      }
   }
}
function elevator(a,j){
   const p=a.fit(j),y=stages[j],h=stages[j+1]-y
   p.box(-3.622,y+h*.5,-15.449,3.018,h-.01,4.723,0xd7d0c7,GRAIN)
   const z=-13.069
   p.box(ax,y+1.289,z,1.841,2.578,.113,grey,STEEL)
   for(let s of sides){
      p.box(ax+s*.409,y+1.217,z+.063,.801,2.42,.097,red,STEEL)
      p.box(ax+s*.423,y+1.228,z+.117,.697,2.268,.018,0xab1827,STEEL)
   }
   p.box(ax,y+2.523,z+.079,1.854,.141,.154,red)
   p.box(ax+.992,y+1.133,z+.096,.139,.419,.123,steel,STEEL)
   for(let s of sides)p.pill(ax+.992,y+1.146+s*.074,z+.173,.063,.021,.063,s===1?amber:ink,s===1?SHADE:STEEL,0,half)
   p.box(-4.649,y+1.481,z+.04,.648,1.091,.093,cream)
   for(let t=0;t<5;t++)p.sign([49,21,13,0,16][t],-4.65,y+1.876-t*.192,z+.103,.592,.123,.036)
}
function garland(a){
   const p=a.fit(4),y=stages[4]
   for(let i=0;i<6;i++){
      const z=-23.819-i*3.966,end=right(z)-.89
      const point=t=>[-.879+t*(end+.849),y+3.569-.477*abs(sin(pi*t*2)),z+.168*cos(t*pi*3)]
      let last=point(0)
      const n=ceil(end/.556)
      for(let t=1;t<=n;t++){
         const next=point(t/n),[x,h,v]=next
         p.bar(...last,...next,.011,0x292927,STEEL)
         p.pill(x,h-.063,v,.053,.109,.053,0x714929)
         p.ball(x,h-.136,v,.089,.113,.089,0xffde87,LAMP)
         if(t%3===0)p.ball(x,h-.174,v,.046,.027,.046,brilliantColor(),LAMP)
         last=next
      }
   }
   function brilliantColor(){return 0xfff4ce}
   for(let x of [2.446,9.437,16.141]){
      p.box(x,y+.792,-44.179,1.151,.291,.391,walnut,WOOD)
      p.rod(x,y+.915,-44.156,x,y+1.473,-44.156,.024,brass,GOLD)
      p.item('cup',x,y+1.493,-44.153,.496,.337,.496,0xfacc83,SHADE,-1,0,pi)
   }
}

function rack(a,j,item){
   const q=lists[j],p=a.fit(j)
   const {x,z,w,d,h,yaw,n,both,id}=item
   const rare=j===4,basement=!j,trim=rare?0x765338:basement?0x4a392b:0x9d643b
   const shelves=max(3,floor((h-.157)/.309)),H=(h-.181)/shelves,unit=w/n
   const tag=rare?40+id%8:basement?[17,25,29,36,37,38,39,55,46][id%9]:
      j===3?[12,13,30,32,29,14,38,45][id%8]:j===2?53:[60,61,35,34,11,27,28,36,47][id%9]
   a.G(x,stages[j],z,yaw,()=>{
      p.box(0,h*.5,both?0:-d*.5+.03,w,h,.056,rare?0x261b15:mahogany,WOOD)
      p.box(0,.071,0,w,.137,d+.024,rare?walnut:wood,WOOD)
      p.box(0,h+.019,0,w+.023,.122,d+.061,trim,WOOD)
      for(let i=0;i<=n;i++){
         const u=unit*(i-n*.5)
         p.box(u,h*.5,0,i===0||i===n?.059:.039,h,d+.009,trim,WOOD)
         if(rare)for(let t of [.216,h-.217])p.box(u,t,d*.5,.093,.093,.089,brass,GOLD)
      }
      for(let r=0;r<shelves;r++)p.box(0,.147+r*H,0,w-.011,.032,d+.024,trim,WOOD)
      if(rare){
         p.box(0,h+.109,0,w+.072,.068,d+.103,0x855f3e,WOOD)
         p.box(0,h+.176,0,w+.109,.071,d+.149,walnut,WOOD)
      }
      for(let s of both?sides:[1]){
         const z0=s*(d*.5-.142),dir=s<0?pi:0
         if(w>1.13)p.sign(tag,0,h+.124,s*(d*.5-.017),min(w*.78,rare?1.817:1.641),.219,.069,dir)
         for(let i=0;i<n;i++){
            const u=unit*(i+.5-n*.5)
            for(let r=0;r<shelves;r++){
               const key=i*9+r*17+id*29+5*(s+1)+j*3
               const h0=H-.049-(key%7)*.005,y=.167+H*r
               p.item('box',u,y+h0*.5,z0-s*.012*cos(key),unit-.064,h0,.218,white,rare?SPINES:RACK,key%16,dir)
               if(key%(a.eco?9:rare?6:3)===1){
                  const t=u+unit*.309*sin(i*5+r+id)
                  const v=d*.5+.016
                  p.item('box',t,y+h0*.518,v*s,h0*.634,h0*.966,.034,cream,COVER,(key+21)%64,dir,-.17)
                  if(!a.eco)p.box(t+.113,y+h0*.439,v*s,.03,h0*.86,.041,rare?walnut:blue,WOOD,dir,0,.116)
               }
               if(!a.eco&&key%7===0){
                  p.box(u+.198,y-.024,s*(d*.5+.018),.184,.044,.018,white,PAGES)
                  p.box(u+.198,y-.023,s*(d*.5+.031),.144,.016,.014,red)
               }
            }
         }
      }
      if(both&&(j===0||j===1)&&w>2.117){
         for(let s of sides){
            const u=s*(w*.5+.038)
            p.box(u,h*.518,0,.039,h*.886,d*.903,walnut,WOOD)
            for(let i=0;i<3;i++)p.item('box',u+.05*s,h*(.301+.221*i),0,.356,.521,.062,white,COVER,(id*11+i*5)%64,half*s)
            p.sign(tag,u+.049*s,h-.114,0,.555,.168,.042,half*s)
         }
      }
   })
}
function hardbacks(a,j,t){
   const {x,z,w,d,yaw,kind,id}=t,p=a.fit(j)
   const height=kind===4?.649:.792,tint=kind===5?walnut:id%2?0x94643d:oak
   a.G(x,stages[j],z,yaw,()=>{
      const count=max(2,floor(w/.287)),M=max(1,floor(d/.363))
      p.box(0,height-.044,0,w,.079,d,tint,WOOD)
      p.box(0,.095,0,w-.103,.116,d-.107,brown,WOOD)
      p.box(0,height*.488,0,w-.181,height-.139,d-.163,walnut,WOOD)
      for(let s of sides){
         const N=max(1,round(w/1.201))
         for(let i=0;i<N;i++){
            const u=w*(i+.5-N*.5)/N
            p.box(u+w/(2*N)-.06,height*.501,s*(d*.5-.063),.109,height-.194,.145,tint,WOOD)
            p.item('box',u-.013,.336,s*(d*.5-.048),w/N-.181,.341,.091,white,j===4?SPINES:STOCK,(i+id+s+16)%16)
         }
      }
      const pile=BN().pile
      for(let u=0;u<count;u++)for(let v=0;v<M;v++){
         const x=w*(u+.5-count*.5)/count,z=d*(v+.5-M*.5)/M
         const n=u*19+v*11+id*41+j*3
         const tag=kind===4?32+n%8:n%64
         const scale=kind===2?1.234:1.069
         const h=pile(p,x,height+.006,z,tag,a.eco?2:3+n%5,scale,n%2?.179:-.127)
         if((u+v+id)%4===0)p.item('box',x,h+.133,z,.177,.265,.041,white,COVER,tag,z<0?pi:0,-.139)
      }
      if(kind===5)return
      const sign=id%3===0?19:kind===4?32:kind===2?18:id%2?35:20
      p.box(0,height+.331,0,.039,.661,.039,steel,STEEL)
      for(let s of sides)p.sign(sign,0,height+.663,.027*s,min(w*.812,1.06),.229,.053,s<0?pi:0)
   })
}
function cart(a,pose,index){
   const [x,z,yaw]=pose,p=a.fit(8)
   const X=world(x,z),y=a.k.height(...X)-a.y
   a.G(x,y-.002,z,yaw,()=>{
      const body=0xd8d3c6
      p.box(0,.657,0,1.127,1.102,.073,0x595656,STEEL)
      p.box(0,.164,0,1.156,.098,.551,grey,STEEL)
      for(let s of sides){
         p.box(s*.558,.69,0,.058,1.103,.541,body,STEEL)
         p.box(s*.595,.679,0,.042,1.114,.093,red,STEEL)
         p.sign(1,s*.612,1.089,0,.449,.236,.033,s*half)
         p.box(0,1.217,s*.045,1.177,.066,.071,steel,STEEL)
         for(let t of sides){
            const x=s*.491,z=t*.193
            p.pill(x,.086,z,.129,.083,.129,0x2a292a,STEEL,0,0,half)
            p.pill(x+s*.05,.086,z,.052,.027,.052,steel,STEEL,0,0,half)
         }
         for(let k=0;k<3;k++){
            const y=.217+k*.323
            p.box(0,y,s*.156,1.086,.021,.271,0xc1b7a1,STEEL,0,.084*s)
            p.item('box',0,y+.137,s*.144,1.049,.249,.177,white,STOCK,(index*3+k+6+s)%16,s<0?pi:0)
            for(let b=0;b<2;b++){
               const u=.252*(2*b-1)+sin(3*k+index)*.061
               p.item('box',u,y+.147,s*.249,.177,.253,.031,white,COVER,(index*7+k*4+b+5*s+31)%64,s<0?pi:0,-.113)
            }
            p.box(0,y+.034,s*.304,1.114,.038,.037,steel,STEEL)
         }
      }
      if(index%3===0){
         p.pill(0,1.316,0,.038,.233,.038,iron,STEEL)
         p.sign(20,0,1.431,0,.587,.171,.036)
      }
   })
}
function till(a,j,t){
   const {x,z,w,d,type}=t,p=a.fit(j)
   const across=w>d,span=across?w:d,angle=across?(type==='art'?pi:0):type==='checkout'?half:-half
   const thickness=min(w,d)
   a.G(x,stages[j],z,angle,()=>{
      p.box(0,.464,0,span,.913,thickness-.101,0x805530,WOOD)
      p.box(0,.937,0,span+.033,.081,thickness,oak,WOOD)
      p.box(0,.078,0,span+.015,.153,thickness-.088,walnut,WOOD)
      const n=max(1,round(span/1.193))
      for(let i=0;i<n;i++){
         const u=span*(i+.5-n*.5)/n,v=thickness*.5
         p.item('box',u,.324,v-.017,span/n-.101,.289,.154,white,STOCK,(i*3+4)%16)
         p.item('box',u,.699,v-.03,span/n-.081,.297,.17,white,STOCK,(i*5+11)%16)
         p.box(u,.502,v+.015,span/n-.026,.048,.196,oak,WOOD)
         p.box(u+span/(2*n)-.027,.531,v+.017,.054,.714,.147,brown,WOOD)
      }
      for(let i=0;i<max(1,floor(span/1.558));i++){
         const u=i*1.618-(floor(span/1.558)-1)*.796
         BN().terminal(p,u,.981,-.14)
         if(type==='coffee'){
            p.box(u+.411,1.186,-.106,.634,.437,.516,steel,STEEL)
            p.box(u+.415,1.207,.168,.453,.197,.051,book,GLASS)
            p.item('cup',u+.211,1.091,.273,.091,.18,.091,white,PORCELAIN)
         }else{
            p.box(u+.472,1.122,.326,.221,.123,.231,iron,STEEL,0,-.357)
            p.box(u+.475,1.161,.371,.177,.089,.126,0x91ac9d,SHADE,0,-.357)
            for(let n=0;n<3;n++)p.item('box',u-.539+n*.133,1.104,.316,.104,.19,.033,white,COVER,(n+i*5)%64,0,-.206)
         }
      }
      if(type==='checkout')return
      const tag=({checkout:9,under:16,ask:10,art:13,coffee:23,buyback:15,kids:32,rare:21})[type]
      const h=2.592
      p.sign(tag,0,h,0,min(span*.886,4.228),.427,.096,0,0,0,true)
      for(let s of sides)p.rod(s*min(span*.394,1.971),h+.197,0,s*min(span*.394,1.971),j===1?5.618:stages[j+1]-stages[j]-.231,0,.014,steel)
      if(type==='coffee')p.sign(24,0,h-.316,.002,2.417,.253,.087)
   })
}
function piles(a,j){
   const {phase}=BN(),q=lists[j]
   for(let i=0;i<q.cases.length;i+=3)phase(a.k,function shelving(){
      for(let n=i;n<min(i+3,q.cases.length);n++)rack(a,j,q.cases[n])
   })
   for(let t of q.tables)phase(a.k,function island(){hardbacks(a,j,t)})
   for(let t of q.props)if(t.type!=='folio')phase(a.k,function service(){till(a,j,t)})
}

function checkout(a){
   const p=a.fit(1)
   // A rainbow of spine colours stands out behind the long desk.
   const palette=[0xb01932,0xbd4439,0xce6024,0xdba23e,0xb7b43c,0x769f46,0x49815a,0x378f8a,0x488b91,
      0x427ea7,0x3d5c88,0x45377d,0x624278,0x884778,0xbf5475]
   a.G(-6.068,0,-6.279,half,()=>{
      p.box(0,2.149,0,8.241,4.273,.391,0x9c1420)
      p.box(0,.694,.227,8.273,1.317,.533,walnut,WOOD)
      for(let n=0;n<5;n++){
         p.box(0,.713+.419*n,.239,8.111,.048,.436,wood,WOOD)
         for(let i=0;i<15;i++)p.item('box',.532*(i-7),.919+n*.419,.379,.526,.364,.213,palette[i],HUE,(i*3+5*n)%16)
      }
      p.sign(9,.894,3.537,.227,5.008,.832,.094)
      p.pill(-2.899,3.517,.296,.613,.072,.613,iron,STEEL,0,half)
      p.pill(-2.899,3.517,.348,.538,.049,.538,white,0,0,half)
      for(let n=0;n<12;n++){
         const t=pi*n/6
         p.box(-2.899+.227*sin(t),3.517+.227*cos(t),.382,.016,.041,.014,black,0,0,0,-t)
      }
      p.bar(-2.899,3.517,.389,-3.019,3.553,.389,.012,iron)
      p.bar(-2.899,3.517,.399,-2.849,3.721,.399,.011,iron)
   })
   p.box(-5.846,2.918,-1.089,1.653,5.931,1.567,0xddd2b9)
   p.box(-.753,.447,-.767,6.203,.891,.836,brown,WOOD)
   p.box(5.529,.44,-.78,1.518,.863,.961,walnut,WOOD)
   for(let i=0;i<16;i++){
      const x=-3.673+i*.389
      p.item('box',x,1.193,-.524,.327,.514,.067,white,COVER,(7*i+23)%64,0,-.071)
      p.item('box',x,1.656,-.899,.309,.423,.061,white,COVER,(11*i+3)%64,0,-.162)
   }
   p.sign(1,-1.531,2.292,-.733,2.187,1.179,.053)
   for(let s of sides)p.bar(-1.531+s*.814,2.828,-.739,-1.531+s*.814,4.539,-.739,.013,steel)
   for(let x of [2.472,4.787])BN().postFrame(p,x,0,-1.977)
   // Original front-of-store bag wall and the remaining grey column.
   for(let i=0;i<12;i++){
      const z=-2.515-i*.362
      const c=[cream,black,0xe29d34,flax,0xab2434,blue][i%6]
      p.box(-5.558,2.774,z,.094,.418,.326,c,CLOTH)
      p.sign(1,-5.492,2.755,z,.245,.129,.013,half)
      for(let t of sides)p.rod(-5.56,2.966,z+t*.087,-5.627,3.129,z+t*.046,.014,c,CLOTH)
   }
   p.rod(-5.634,3.135,-2.327,-5.634,3.135,-6.718,.021,brass,GOLD)
   for(let v of [-2.351,-6.696])p.rod(-5.633,3.139,v,-6.019,3.139,v,.034,iron,STEEL)
   // Suspended banners seen across the two-storey sales room.
   for(let [x,z,h,w,t] of [[-1.71,-10.933,4.064,3.445,1],[4.938,-21.194,3.688,4.883,10],[7.648,-31.611,3.87,3.146,18],
      [2.449,-38.212,4.022,3.584,55],[13.663,-36.122,3.733,3.407,15]]){
      p.sign(t,x,h,z,w,t===1?1.781:.697,.096)
      for(let s of sides)p.bar(x+s*w*.391,h+.147,z,x+s*w*.391,5.666,z,.012,iron)
   }
}
function gallery(a){
   const p=a.fit(3),y=stages[3]
   a.G(-1.409,y,-4.034,pi,()=>{
      p.box(0,1.632,0,4.514,3.287,.239,0x963222)
      for(let i=0;i<3;i++){
         const x=(i-1)*1.371
         p.box(x,2.512,.114,1.181,1.33,.087,brown,WOOD)
         p.item('box',x,2.516,.175,.79,1.229,.053,cream,COVER,15+i*2)
         for(let n=0;n<5;n++){
            p.item('box',x,.212+n*.346,.246,1.298,.313,.24,white,STOCK,(n+7*i)%16)
            p.box(x,.057+n*.346,.258,1.397,.047,.391,oak,WOOD)
         }
      }
   })
   // Oversized framed jackets and a run of art monographs line the
   // west wall, visible from the landing above the mezzanine.
   for(let i=0;i<5;i++)a.G(left(-3.834-i*1.461)+.331,y+3.021,-3.834-i*1.461,half-.0397,()=>{
      p.box(0,0,0,1.032,1.238,.061,0x564035,WOOD)
      p.box(0,0,.046,.923,1.148,.053,flax,PAGES)
      p.item('box',0,0,.096,.671,.989,.04,white,COVER,[29,10,18,14,35][i])
   })
   // Wind around the children's room rug and reading chairs.
   p.box(16.189,y+.016,-34.197,4.08,.026,4.048,0x243e64,CLOTH)
   p.box(16.189,y+.031,-34.197,3.868,.019,3.822,0x2f446e,CLOTH)
   for(let q=0;q<19;q++){
      const x=16.183+1.785*sin(2.167*q),z=-34.187+1.709*cos(3.847*q)
      p.pill(x,y+.046,z,.217,.016,.217,[red,amber,0x436582][q%3])
   }
   for(let n=0;n<6;n++){
      const x=13.653+n*.764
      p.bar(x,y+2.979,-34.218,x,y+3.938,-34.218,.012,white)
      for(let i=0;i<5;i++){
         const t=i*tau/5
         p.box(x+.063*sin(t),y+2.973+.063*cos(t),-34.218,.123,.274,.041,[amber,red,0x39616d][n%3],GRAIN,0,0,-t)
      }
   }
}
function library(a){
   const p=a.fit(4)
   for(let {x,z,yaw} of lists[4].seats)a.G(x,stages[4],z,yaw,()=>{
      const c=0x472c23
      p.box(0,.289,0,.781,.326,.721,c,CLOTH)
      p.box(0,.478,.033,.718,.164,.683,0x644137,CLOTH)
      p.box(0,.77,-.314,.809,.776,.213,c,CLOTH,0,-.146)
      for(let s of sides){
         p.box(s*.367,.558,0,.148,.414,.749,c,CLOTH)
         p.pill(s*.369,.799,0,.169,.777,.169,0x573425,CLOTH,0,half)
         for(let t of sides)p.pill(s*.331,.104,t*.297,.088,.204,.088,brown,WOOD)
      }
      for(let i=-2;i<=2;i++)for(let n=0;n<3;n++)p.ball(i*.126,.691+n*.141,-.211,.029,.029,.027,brass,GOLD)
   })
   for(let [x,z] of [[2.126,-26.698],[8.313,-36.536]]){
      const y=stages[4]
      p.pill(x,y+.044,z,.383,.087,.383,brass,GOLD)
      p.rod(x,y+.059,z,x,y+1.614,z,.032,brass,GOLD)
      p.item('cup',x,y+1.616,z,.562,.409,.562,0xe9bf87,SHADE,-1,0,pi)
      p.ball(x,y+1.473,z,.179,.174,.179,0xffc965,LAMP)
   }
   for(let t of sides){
      const x=2.013+.319*t,y=stages[4]
      p.bar(x,y+.049,-43.082,x,y+3.437,-44.846,.039,oak,WOOD)
      for(let i=0;i<10;i++)if(t>0){
         const f=(i+.61)/10
         p.box(2.013,y+.049+3.387*f,-43.082-1.764*f,.634,.041,.189,wood,WOOD)
      }
      p.pill(x,y+.087,-43.083,.127,.068,.127,iron,STEEL,0,0,half)
   }
}

const folioX=5.426,folioZ=-30.991
const folios=[
   ['TWELFTH STREET','The bookseller','At the corner, a red awning shelters a narrow library on wheels.','Follow the glass to the sales floor and find the grey column.','826  BROADWAY'],
   ['UNION SQUARE','The market','The tents open on the north plaza. The early deliveries are in.','Across the street a stone oriel catches the morning sun.','EAST  17TH  STREET'],
   ['MADISON SQUARE','The prow','Two long streets meet at a point. Behind the corner windows the rooms grow wider.','Watch the afternoon shadow slide across the paving.','FIFTH  AVENUE'],
   ['MIDTOWN','The mast','The last windows give way to a terrace and a needle of steel.','Look south along the avenue. The first chapter is just out of sight.','WEST  34TH  STREET']
]
const atlases=new WeakMap()
function folioState(k){
   if(live.has(k.shared))return live.get(k.shared)
   const d={index:0,start:-20,turn:false}
   d.menu={label:'Turn page',trigger:()=>{
      if(d.turn)return
      d.start=k.time?.value||0
      d.turn=true
   }}
   live.set(k.shared,d)
   return d
}
function pageTime(d,t){
   const f=clamp(0,1,(t-d.start)/.969)
   if(d.turn&&f===1){
      d.index=(d.index+1)%folios.length
      d.turn=false
   }
   return d.turn?f:0
}
const [readX,readZ]=world(folioX,folioZ)
function stop(k,x,z,y){
   if(abs(x-readX)>2.324||abs(z-readZ)>2.443||!k.world)return null
   const [u,v]=inside([x,z])
   if(abs(u-folioX)>1.511||v<folioZ+.59||v>folioZ+2.196)return null
   const d=folioState(k)
   d.site||=k.world.marks?.places?.find(o=>o.name==='strand')
   if(!d.site||abs(y-d.site.Y-F-eye-stages[4])>.463)return null
   pageTime(d,k.time?.value||0)
   d.menu.label=d.turn?'Turning…':'Turn page · '+folios[(d.index+1)%4][1]
   return d.menu
}
function pictureBook(a){
   const {k,T}=a
   if(atlases.has(k.shared))return atlases.get(k.shared)
   const map=typeof document==='undefined'?null:k.tex(2048,1024,(g,W,H)=>{
      const ink='#372718',red='#8d2f21',light='#f3e0b9',slate='#385058',tan='#bc8c62'
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
      function text(value,x,y,size,color=ink,face='Georgia',w=409){
         g.textBaseline='middle';g.textAlign='center';g.font=size+'px '+face;g.fillStyle=color;g.fillText(value,x,y,w)
      }
      function line(x,y,u,v,r=2,color=ink){
         g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=r;g.strokeStyle=color;g.stroke()
      }
      function disk(x,y,r,c){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()}
      function poly(pts,c){
         g.beginPath();for(let [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()
      }
      for(let i=0;i<8;i++)BN().phase(k,function engraving(){
         g.save();g.translate((i%4)*512,floor(i/4)*512)
         g.beginPath();g.rect(0,0,512,512);g.clip()
         const rand=k.rng(19816+i),j=floor(i/2),t=folios[j]
         rect(0,0,512,512,light)
         for(let r=0;r<872;r++)rect(rand()*512,rand()*512,1+rand()*2,rand()<.7?.49:1.5,rand()<.5?'#e7d4af':'#f9eac9')
         for(let d of [22,28]){
            g.strokeStyle=d===22?red:tan;g.lineWidth=d===22?2:1;g.strokeRect(d,d,512-2*d,512-2*d)
         }
         if(!(i%2)){
            text('A   W A L K   U P T O W N',256,64,18,red)
            text(['I','II','III','IV'][j],256,113,27,ink)
            text(t[1],256,167,44,ink)
            line(153,211,237,211,1,red);line(275,211,359,211,1,red)
            poly([[243,211],[256,202],[269,211],[256,220]],red)
            function para(body,y){
               const words=body.split(' ')
               let section=''
               for(let word of words){
                  if((section+' '+word).length>31){text(section,256,y,22);section=word;y+=27}
                  else section+=section?' '+word:word
               }
               if(section)text(section,256,y,22)
            }
            para(t[2],252);para(t[3],352)
            text(t[0],256,453,16,red)
         }else{
            rect(54,52,404,354,'#bdcbc2')
            disk(346,131,64,'#ddb57d')
            for(let x=54;x<447;x+=32){
               const h=37+rand()*116
               rect(x,399-h,20+rand()*17,h,rand()>.5?'#81877b':'#9a9a86')
            }
            if(j===0){
               poly([[73,83],[258,68],[258,377],[73,363]],'#cbb18a')
               poly([[258,68],[432,119],[432,346],[258,377]],'#8b7a61')
               for(let r=0;r<4;r++)for(let x=0;x<9;x++){
                  const u=91+x*39,v=104+44*r+max(0,x-4)*5
                  rect(u,v,22,31,slate);line(u+11,v,u+11,v+31,1,tan)
                  line(u,v+16,u+22,v+16,1,tan)
               }
               rect(83,305,327,52,slate)
               poly([[77,269],[258,273],[440,294],[440,319],[258,310],[77,305]],red)
               text('STRAND   BOOKSTORE',170,289,18,light,'Arial',157)
               for(let x=91;x<418;x+=44){
                  rect(x,349,36,29,light);rect(x+17,349,3,29,red)
                  for(let n=0;n<5;n++)rect(x+5+n*5,341,4,11,n%2?tan:slate)
               }
            }else if(j===1){
               rect(146,127,231,229,'#984f35')
               for(let r=0;r<5;r++)for(let n=0;n<6;n++)rect(155+n*37,141+r*41,23,31,slate)
               rect(217,169,87,93,light)
               for(let n=0;n<3;n++)for(let r=0;r<2;r++)rect(226+n*24,178+r*43,18,34,slate)
               poly([[141,128],[165,79],[357,79],[381,128]],slate)
               for(let x=74;x<403;x+=99){
                  rect(x,335,88,44,'#62543a')
                  poly([[x-4,338],[x+44,287],[x+94,338]],light)
                  for(let n=0;n<7;n++)disk(x+9+n*12,366,7,n%2?red:'#a28729')
               }
            }else if(j===2){
               poly([[105,193],[352,59],[352,395],[105,342]],'#c7a676')
               poly([[352,59],[389,112],[389,354],[352,395]],'#977650')
               for(let i=0;i<17;i++)for(let n=0;n<11;n++){
                  const u=120+n*21,h=8+n*.75
                  rect(u,204-n*11+i*h,9,h*.697,slate)
               }
               line(105,195,350,61,11,ink);line(107,207,354,76,6,tan)
               line(353,61,353,390,7,light)
            }else{
               for(let n=0;n<6;n++){
                  const w=219-n*31,y=306-n*39
                  rect(255-w*.5,y,w,390-y,n%2?tan:'#9b754d')
                  for(let u=-w/2+8;u<w*.5-5;u+=11)rect(255+u,y+8,5,385-y,slate)
               }
               rect(242,88,23,62,ink);rect(251,47,6,62,slate)
            }
            for(let n=0;n<184;n++){
               const x=55+rand()*400,y=62+rand()*334
               line(x,y,x+6,y-2,.47,'#69543b')
            }
            rect(51,398,411,9,ink)
            text(t[4],256,448,21,red)
         }
         g.restore()
      })
   })
   const mat=new T.MeshBasicMaterial({map,color:0xfff8de});mat.userData.noShadow=true
   mat.name='Uptown · illustrated folio'
   BN().phase(k,function binding(){atlases.set(k.shared,mat)})
   return mat
}
function folio(a){
   const {k,T}=a,p=a.fit(4),v=stages[4]
   p.box(folioX,v+.469,folioZ,2.11,.916,1.062,mahogany,WOOD)
   p.box(folioX,v+.914,folioZ,2.207,.112,1.147,oak,WOOD)
   p.sign(44,folioX,v+.549,folioZ+.541,1.479,.221,.048)
   for(let s of sides){
      p.box(folioX+s*.899,v+1.039,folioZ-.207,.166,.296,.439,wood,WOOD)
      p.box(folioX+s*.449,v+1.126,folioZ,.903,.079,.983,wine,WOOD,0,.306)
      p.box(folioX+s*.437,v+1.209,folioZ+.024,.836,.112,.864,flax,PAGES,0,.306)
      p.box(folioX+s*.436,v+1.064,folioZ+.456,.928,.061,.047,brass,GOLD)
   }
   const mat=pictureBook(a),state=folioState(k),frame=k.frame().clone()
   const width=.839,depth=.852,rows=7,count=18
   const mount=new T.Matrix4().makeRotationX(.306).setPosition(folioX,v+1.287,folioZ+.05)
   function page(name,side){
      const g=new T.BufferGeometry(),xyz=new T.Float32BufferAttribute(new Float32Array((rows+1)*(count+1)*3),3)
      const uv=new T.Float32BufferAttribute(new Float32Array((rows+1)*(count+1)*2),2),idx=[]
      for(let i=0;i<count;i++)for(let t=0;t<rows;t++){
         const a=i*(rows+1)+t,b=a+rows+1
         if(side>0)idx.push(a,a+1,b,a+1,b+1,b)
         else idx.push(a,b,a+1,a+1,b,b+1)
      }
      g.setIndex(idx);g.setAttribute('position',xyz);g.setAttribute('uv',uv)
      const mesh=new T.Mesh(g,mat)
      mesh.name='Uptown · '+name
      mesh.matrixAutoUpdate=false
      mesh.matrix.multiplyMatrices(frame,mount);mesh.frustumCulled=false
      k.parent.add(mesh)
      let last=-1,bend=999
      return (active,i,t=0)=>{
         mesh.visible=active
         if(!active||last===i&&t===bend)return
         const theta=t*pi
         for(let u=0;u<=count;u++)for(let r=0;r<=rows;r++){
            const p=u/count,q=r/rows,J=u*(rows+1)+r
            const fold=sin(theta)*sin(pi*p)*(.089+.06*(1-q))
            xyz.setXYZ(J,cos(theta)*p*width,.027*sin(p*pi)+.854*p*sin(theta)+fold,depth*(q-.5))
            if(last!==i)uv.setXY(J,(i%4+.01+.98*(side<0?1-p:p))/4,1-(floor(i/4)+.012+.976*q)/2)
         }
         xyz.needsUpdate=true
         if(last!==i)uv.needsUpdate=true
         bend=t;last=i
      }
   }
   const left=page('left leaf',-1),right=page('right leaf',1),face=page('turning recto',1),back=page('turning verso',-1)
   a.inst.folio=(x,z,y,t)=>{
      const f=pageTime(state,t),i=state.index,n=(i+1)%4,show=abs(y-v)<4.79&&abs(x-folioX)<16.7&&abs(z-folioZ)<16.7
      const turn=state.turn&&f>.011&&f<.988
      left(show,2*(f>.986?n:i),1)
      right(show,2*(f>.011?n:i)+1)
      face(show&&turn,2*i+1,f)
      back(show&&turn,2*n,f)
   }
   a.inst.folio(folioX,folioZ,v+1.655,k.time?.value||0)
}

function model(k,b,lod){
   const {kit,phase}=BN()
   const a=kit(k,b,id,lod,k.height(b.x,b.z)+F,1)
   finish(a)
   phase(k,function structure(){body(a)},function rooftop(){roof(a)})
   for(let q=0;q<2;q++){
      phase(k,function ribbonCourses(){wrap(a,q,()=>profile(a,q))})
      for(let i=0;i<faces[q].n;i++)phase(k,function loftBay(){wrap(a,q,()=>bay(a,q,i))})
      phase(k,function glassAndStorefront(){wrap(a,q,()=>store(a,q))},
         function redCanvas(){wrap(a,q,()=>canopy(a,q))},
         function houseFlag(){wrap(a,q,()=>streetFlag(a,q))})
   }
   if(!a.near)return
   for(let j=0;j<5;j++){
      phase(k,function ceilingAndPipes(){ceiling(a,j)},function liftBank(){elevator(a,j)})
      piles(a,j)
   }
   phase(k,function stairwell(){stairsModel(a)},function rainbow(){checkout(a)},function Arts(){gallery(a)},
      function rareStacks(){library(a)},function readingLights(){garland(a)},function rareFolio(){folio(a)})
   for(let i=0;i<carts.length;i+=6)phase(k,function sidewalk(){
      for(let j=i;j<min(i+6,carts.length);j++)cart(a,carts[j],j)
   })
   phase(k,a.finish)
}
L.strand={
   label:'The Strand · Broadway',bins:[String(id)],ignoreBins:[String(id)],
   lon:-73.99096621254148,lat:40.73330375509779,north:100.13114665518623,
   w:68,depth:102,h:H,nearRange:123,midRange:308,phased:true,phaseMid:true,phaseFar:true,
   walk,block,lifts,
   build(k,b,lod){k.group(b.x,F,b.z,b.ry,()=>model(k,b,lod))},
   prepareView(group,eye,site){BN().view(group,eye,site)}
}
const people=[
   [-5.364,-3.501,F,half,0,'register'],[-5.364,-6.361,F,half,0,'register'],[-5.364,-9.143,F,half,0,'register'],
   [10.291,-20.647,F,-half,0,'clerk'],[16.297,-36.177,F,-half,0,'clerk'],
   [17.806,-44.847,F,0,0,'clerk'],[6.031,-16.384,F+stages[0],-half,0,'register'],
   [-1.247,-5.171,F+stages[3],pi,0,'clerk'],[15.493,-38.437,F+stages[3],0,0,'clerk'],
   [12.684,-26.778,F+stages[4],-half,0,'clerk']
]
window.StrandBooks={active:true,stop,people,lists,lifts,runs,stairs,gate,stages,landing,carts,plan,mezz,F,width,
   read:[folioX,folioZ+1.411],folioState}
})()
