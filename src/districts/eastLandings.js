'use strict'
;(()=>{
 // East River terminals. Piers use the same metre coordinates for survey
 // alignment, collision, ferry gate tests and construction. Local X points
 // out towards the river, Z along the berth. See research/ferries.md.
 const {abs,min,max,hypot,atan2,PI,cos,sin,ceil}=Math
 const {project,inverse,theta,radians}=CityGeo
 const sites=window.Landmarks||{}
 const anchor=project(-74.0016,40.70555)
 const angle=theta+40.12*radians,co=cos(angle),si=sin(angle)
 const stops=[{
   id:'pier-11',title:'Wall Street · Pier 11',x:764.541,z:2024.879,y:1.381,
   yaw:1.983065,pitch:.081,fov:65,radius:160,entry:[757.774,2020.815,753.954,2019.627],
   gate(x,z){
     const u=(x-anchor[0])*co-(z-anchor[1])*si+465.15
     const v=(x-anchor[0])*si+(z-anchor[1])*co
     // Keep the causeway cut-out and the tapered public apron in
     // agreement with seaportPiers.js, including the Island Pond.
     const p=sites.pier11
     return p?Number.isFinite(p.walk(u,v+31.195)):abs(u)<10.55&&v> -114.6&&v<52.44
   }
 }]
 const sides=[-1,1],floatY=1.022,piers=[]
 const graphite=0x27323c,steel=0x68757a,chrome=0xb5bfbf,navy=0x163d5a,
   blue=0x20769c,sea=0x4db7c1,white=0xe4e6df,oak=0xaa7951,yellow=0xedbd4c,
   amber=0xef7328,rubber=0x25272b,deck=0x9a9b97,concrete=0x848682
 function terminal(key,id,title,X,Z,ux,uz,root,rise,crest,gate,end,center,half,left,right,eyeU,eyeV,low,high,calls){
   const d=hypot(ux,uz),dx=ux/d,dz=uz/d,ry=atan2(-dz,dx)
   const [lon,lat]=inverse(X,Z)
   const lowV=center-half,highV=center+half
   const xz=(u,v)=>[X+u*dx-v*dz,Z+u*dz+v*dx]
   const uv=(x,z)=>[(x-X)*dx+(z-Z)*dz,(z-Z)*dx-(x-X)*dz]
   const obstacles=[]
   const barrier=(u,v,a,b)=>obstacles.push([u-a*.5-.214,v-b*.5-.214,u+a*.5+.214,v+b*.5+.214])
   function height(u){
     if(u>=gate)return floatY
     if(u>crest)return high+(floatY-high)*(u-crest)/(gate-crest)
     if(u>rise)return high
     return low+(high-low)*(u-root)/(rise-root)
   }
   function contains(u,v,r=0){
     return u>=root&&u<=end+r&&(
       u>=gate-r&&v>=left-r&&v<=right+r||u<=gate+r&&v>=lowV-r&&v<=highV+r)
   }
   function floor(u,v){
     if(contains(u,v))return height(u)
   }
   function blocked(u,v){
     if(!contains(u,v,.31))return false
     if(u>end-.32||v<left+.32||v>right-.32)return true
     if(u<gate+.32&&(v<lowV+.32||v>highV-.32))return true
     for(const [a,b,c,d] of obstacles)if(u>a&&u<c&&v>b&&v<d)return true
     return false
   }
   const [x,z]=xz(eyeU,eyeV)
   const stop={id,title,x,z,y:floatY,yaw:atan2(dx,-dz),pitch:-.022,fov:65,
      entry:[...xz(root+1.86,center),...xz(root-4.31,center)],
      radius:ceil(hypot(end-root,right-left)),gate(x,z){return contains(...uv(x,z))}}
   const q={key,id,title,stop,X,Z,dx,dz,ry,root,rise,crest,gate,end,center,half,left,right,lowV,highV,eyeU,eyeV,
      calls,obstacles,barrier,height,floor,blocked,xz,uv}
   layout(q)
   piers.push(q);stops.push(stop)
   sites[key]={label:title+' · River ferry',lon,lat,north:(theta-ry)/radians,
     bins:[],w:2*end+10,depth:right-left+19,h:8.8,
     absoluteY:true,phased:true,phaseMid:true,nearRange:192,midRange:547,
     walk:floor,block:blocked,
     build(k,b,lod=0){
       k.group(b.x,0,b.z,b.ry,()=>k.phases(
          function terminalDeck(){platform(k,q,lod)},
          function terminalRoof(){shelter(k,q,lod)},
          function terminalTrim(){finishing(k,q,lod)}
       ))
     }
   }
 }
 function layout(q){
   const {root,gate,end,half,left,right,center,barrier}=q
   const x=gate+1.722,y=gate+2.811
   // Leave a clear sight line between entrance and boarding gate.
   q.bays=[];q.tickets=[];q.beams=[];q.posts=[]
   for(const s of sides)barrier(q.rise,center+s*min(half-.2115,3.327),.22,.22)
   for(const s of sides){
     const v0=center+s*(half+.94),v1=s<0?left+1.615:right-1.615
     const n=max(1,ceil(abs(v1-v0)/5.8))
     for(let i=0;i<=n;i++){
       const z=v0+(v1-v0)*i/n
       q.beams.push([x,z]);barrier(x,z,.24,.24)
       if(i<n){
         const v=z+(v1-v0)*.5/n
         if(i===0&&s<0){
           q.tickets.push([y,v]);barrier(y,v,.77,1.8)
         }else{
           q.bays.push([y,v]);barrier(y,v,.753,2.42)
         }
       }
     }
   }
   const n=max(1,ceil((gate-root)/11.84))
   for(let i=0;i<n;i++){
     const s=i%2?1:-1,u=root+4+(gate-root-7)*i/max(1,n-1),v=center+s*(half-.255)
     q.posts.push([u,v,s]);barrier(u,v,.185,.185)
   }
 }


 // Unpainted non-slip deck coating. Position the service joints and
 // light falloff in the same local frame as the measured gangway.
 const materials=new WeakMap(),signalPages=new WeakMap()
 function surfacing(k,q){
   if(!k.daylight)return deck
   let map=materials.get(k)
   if(!map)materials.set(k,map=new Map())
   if(map.has(q))return map.get(q)
   const {T}=k
   const m=new T.MeshStandardMaterial({color:deck,roughness:.787})
   m.name='River ferry • aluminium deck with bonded grit'
   m.customProgramCacheKey=()=> 'east-terminal-grit-1'
   m.onBeforeCompile=s=>{
     s.uniforms.gwAxis={value:new T.Vector4(q.X,q.Z,q.dx,q.dz)}
     s.uniforms.gwSpan={value:new T.Vector4(q.gate,q.end,q.center,q.half)}
     s.uniforms.gwRoof={value:new T.Vector4(q.left+.57,q.right-.57,canopy(q)+1.722,q.root)}
     s.uniforms.gwLight=k.daylight.uniforms.nyNight
     s.fragmentShader=`
       uniform vec4 gwAxis,gwSpan,gwRoof;
       uniform float gwLight;
       float gwHash(vec2 q){
         vec3 a=fract(q.xyx*vec3(.1683,.1531,.1097));
         a+=dot(a,a.yzx+17.17);
         return fract((a.x+a.y)*a.z);
       }
     `+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
       vec2 sh=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz-gwAxis.xy;
       vec2 gwLocal=vec2(dot(sh,gwAxis.zw),dot(sh,vec2(-gwAxis.w,gwAxis.z)));
       vec2 gwRelative=gwLocal-vec2(gwSpan.x,gwSpan.z);
       float gwEdge=min(min(gwRelative.x+.21,gwRoof.z-gwRelative.x),
                        min(gwLocal.y-gwRoof.x,gwRoof.y-gwLocal.y));
       float gangwayOpen=1.-smoothstep(-.16,.47,gwEdge);
       float gwRate=length(fwidth(gwLocal));
       float gwNear=1.-smoothstep(.006,.034,gwRate);
       float gangwayGrain=(gwHash(floor(128.*gwLocal))-.5)*gwNear;
       float gwChips=(gwHash(floor(46.*gwLocal))-.5)*(1.-smoothstep(.011,.063,gwRate));
       float gwRub=sin(gwLocal.x*.61+.043*sin(gwLocal.y*11.13))*sin(gwLocal.y*2.71+.183*cos(gwLocal.x*3.354));
       float gwWeight=gwRelative.x<.0?gwSpan.w-abs(gwRelative.y):gwSpan.y-gwLocal.x;
       float gwContact=smoothstep(.0,.31,gwWeight);
       float gwAlong=1.-smoothstep(.0,.52,abs(abs(gwRelative.y)-1.327));
       float gwFade=smoothstep(.0,.64,abs(gwRelative.x));
       diffuseColor.rgb*=(1.+.127*gangwayGrain+.067*gwChips+.044*gwRub-.051*gwAlong)
         *(.767+.233*gwContact)*(.827+.173*gwFade);
       diffuseColor.rgb*=mix(.94,1.,gangwayOpen);
       float gwUnder=1.-smoothstep(.0,3.3,abs(gwRelative.x-3.042));
       float gwLamps=.757+.243*cos(1.423*gwLocal.y);
       float gwFlank=1.-smoothstep(.0,3.7,max(.0,gwWeight));
       vec3 gwGlow=vec3(.073,.069,.055)*gwLight*(gwUnder*gwLamps+.37*gwFlank);
     `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       totalEmissiveRadiance+=gwGlow;
     `)
     k.weather?.bind(s,'landing')
   }
   map.set(q,m)
   return m
 }
 // One immutable sign page for all three terminals. The front face,
 // reduced-size marshalling signs and fare screens use the same atlas.
 function stationSigns(k){
   if(typeof document==='undefined'||!k.tex)return null
   if(signalPages.has(k))return signalPages.get(k)
   const {T}=k
   const tex=k.tex(512,512,c=>{
     const lines=['EAST 34TH STREET','STUYVESANT COVE','EAST 90TH STREET',
       'EXPRESS   ·   EAST RIVER   ·   WATERFRONT   ·   UPTOWN','UPTOWN','EXPRESS    ·    UPTOWN','BOARDING','TICKETS']
     c.textBaseline='middle'
     c.fillStyle='#122f47';c.fillRect(0,0,512,512)
     for(let i=0;i<8;i++){
       const y=64*i
       if(i<3){
         c.fillStyle='#247ea9';c.fillRect(0,y+2,93,60)
         c.fillStyle='#ffffff';c.textAlign='center';c.font='bold 21px Arial'
         c.fillText('BAY',47,y+21);c.fillText('FERRY',47,y+43)
         c.fillStyle='#72cbcf';c.fillRect(94,y+2,4,60)
       }
       const base=i<3?104:7,width=i<3?402:498
       c.fillStyle=i<3?'#eff3ef':i===6?'#f5cb6a':'#cedede'
       c.textAlign='center';c.font=i===3?'bold 17px Arial':i>=6?'bold 44px Arial':'bold 35px Arial'
       c.fillText(lines[i],base+width*.5,y+33,width-8)
       c.fillStyle='#6dc5ca';c.fillRect(base,y+59,width,2)
     }
   })
   const m=new T.MeshStandardMaterial({map:tex,color:0xf1f3ed,roughness:.543})
   m.name='River ferry • route panels'
   if(k.daylight) {
     m.customProgramCacheKey=()=> 'east-terminal-board-1'
     m.onBeforeCompile=s=>{
       s.uniforms.gwLight=k.daylight.uniforms.nyNight
       s.fragmentShader='uniform float gwLight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*(.074+.38*gwLight);')
     }
   }
   const planes=[]
   for(let i=0;i<8;i++){
     const g=new T.PlaneGeometry(1,1),uv=g.attributes.uv
     for(let j=0;j<4;j++)uv.setY(j,1.-(i+.04+.92*(1-uv.getY(j)))/8)
     planes.push(g)
   }
   const basis=new T.Matrix4(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0),pos=new T.Vector3(),size=new T.Vector3()
   function sign(i,x,y,z,w,h,side){
     q.setFromAxisAngle(axis,side*PI*.5)
     k.add(planes[i],m,basis.compose(pos.set(x,y,z),q,size.set(w,h,1)))
   }
   signalPages.set(k,sign)
   return sign
 }

 // The ticket guest touches the right hand column at three measured
 // heights. One small, locally drawn screen serves every machine.
 function touchscreen(k){
   if(typeof document==='undefined'||!k.tex)return null
   if(k.shared.eastLCD)return k.shared.eastLCD
   const texture=k.tex(480,352,c=>{
     const fill=(x,y,w,h,c0)=>{c.fillStyle=c0;c.fillRect(x,y,w,h)}
     const type=(text,x,y,px,color,heavy=true)=>{
       c.fillStyle=color;c.font=(heavy?'bold ':'')+px+'px Arial'
       c.fillText(text,x,y)
     }
     fill(0,0,480,352,'#d8ebed')
     fill(0,0,480,57,'#14384f')
     fill(0,56,480,4,'#38b2b1')
     type('RIVER FERRY',17,36,24,'#ffffff')
     type('TICKETS',371,35,20,'#d7e3dd')
     fill(0,60,193,240,'#96c9d1')
     c.strokeStyle='#e5ebde';c.lineCap='round';c.lineWidth=34
     for(const path of [[-7,211,92,103,113,72],[47,281,89,205,164,119],[18,184,5,119,55,73]]){
       c.beginPath();c.moveTo(path[0],path[1])
       c.lineTo(path[2],path[3]);c.lineTo(path[4],path[5]);c.stroke()
     }
     c.strokeStyle='#22657b';c.lineWidth=4;c.beginPath()
     const stops=[[26,269],[48,206],[108,177],[122,135],[156,96]]
     for(const [x,y] of stops)c.lineTo(x,y)
     c.stroke()
     for(const [x,y] of stops){
       c.beginPath();c.arc(x,y,6,0,2*PI);c.fillStyle='#eef4e9';c.fill();c.stroke()
     }
     type('Select a ticket',212,90,23,'#123950')
     for(const [label,y,index] of [['Single ride',122,0],['10-trip pack',186,1],['More options',243,2]]){
       fill(212,y-22,245,46,index?'#f6faf7':'#15708d')
       type(label,228,y+8,20,index?'#16384c':'#f3faf7')
       type('›',425,y+9,31,index?'#207793':'#ffffff')
     }
     fill(0,299,480,53,'#123448')
     type('English     Español     Français',18,331,18,'#ddecef',false)
     type('Help',412,331,18,'#aadbd4')
   })
   const material=new k.T.MeshStandardMaterial({color:0xa8c0c3,map:texture,
     emissive:0xffffff,emissiveMap:texture,emissiveIntensity:.542,roughness:.38})
   material.name='River ferry • ticket kiosk screen'
   return k.shared.eastLCD=material
 }
 function directions(k,p,lod){
   const {box:B,rod:R}=k,{gate,left,right,rise,height,center,half,tickets,beams}=p
   const sky=piers.indexOf(p)
   const label=lod>1?null:stationSigns(k)
   const cap=(u,y,z,i,w,h)=>{
     B(u,y,z,.159,h+.074,w+.127,navy)
     if(label)for(const s of sides)label(i,u+s*.087,y,z,w,h,s)
   }
   const high=height(rise)
   const entry=min(2*half-.423,6.654)
   for(const side of sides){
     const z=center+side*entry*.5
     B(rise,high+1.521,z,.176,3.042,.181,navy)
     B(rise,high+.416,z,.215,.81,.218,chrome)
   }
   cap(rise,high+3.464,center,sky,entry+.197,.843)
   if(lod>1)return
   const lower=gate+.49,m=3.965
   cap(lower,m,center,sky,5.064,.619)
   cap(lower,m-.529,center,sky+3,5.064,.309)
   for(const side of sides){
     R(lower,3.694,center+side*2.309,lower,4.657,center+side*2.309,.038,steel)
     const z=side>0?right-2.154:left+2.154
     B(gate+1.731,2.572,z,.105,2.887,.153,steel)
     const u=gate+1.722+canopy(p)
     cap(u+.171,curve(canopy(p))-.222,z-side*1.843,sky,5.119,.591)
   }
   for(const [u,v] of tickets){
     B(u,2.908,v,.133,.313,1.81,navy)
     if(label)label(7,u+.074,2.908,v,1.71,.24,1)
   }
   const lit=k.shared.eastTubes??=new k.T.MeshStandardMaterial({color:0xfff9e1,emissive:0xffe3ae,emissiveIntensity:.9})
   B(gate+3.659,curve(1.937)-.188,(left+right)*.5,.169,.065,right-left-2.537,steel)
   B(gate+3.659,curve(1.937)-.23,(left+right)*.5,.115,.028,right-left-2.662,lit)
   if(lod)return
   for(const s of sides){
     const v=center+s*3.244
     B(p.end-.117,1.815,v,.245,1.58,.202,navy)
     B(p.end-.117,2.603,v,.258,.167,.222,lit)
   }
   cap(p.end-.132,1.917,center,6,2.747,.329)
   for(const [u,v] of beams){
     B(u-.139,2.281,v,.106,.875,.154,blue)
     B(u-.206,2.273,v,.036,.161,.141,yellow)
   }
 }
 function platform(k,q,lod){
   const {box:B,rod:R}=k,{height,gate,root,rise,crest,center,half,left,right,end}=q
   const near=lod===0,far=lod>1,w=2*half
   const grit=far?deck:surfacing(k,q)
   function incline(a,b){
     const h=height(a),H=height(b),dy=H-h,tilt=atan2(dy,b-a),length=hypot(dy,b-a),m=(a+b)*.5
     const plank=(y,t,z,d,c)=>B(m,(h+H)*.5+y,z,length,t,d,c,0,0,tilt)
     plank(-.147,.294,center,w,grit)
     for(const s of sides){
       plank(-.401,.41,center+(half-.27)*s,.323,graphite)
       plank(-.166,.27,center+(half+.039)*s,.142,steel)
       if(!far){
         plank(.042,.126,center+(half-.078)*s,.154,chrome)
         plank(.009,.014,center+(half-.481)*s,.142,yellow)
       }
     }
     if(near){
       const n=ceil(length/1.393)
       for(let i=1;i<n;i++){
         const u=a+(b-a)*i/n
         B(u,height(u)+.009,center,.017,.018,w-.36,steel,0,0,tilt)
       }
     }
   }
   incline(root,rise);incline(rise,crest);incline(crest,gate)
   // Fixed bed piles and transverse caps stay under the gangway. The
   // outer apron rides on a separate black-sided landing float.
   const n=ceil((crest-rise)/8)
   for(let i=0;i<=n;i++){
     const u=rise+(crest-rise)*i/n,y=height(u)-.452
     B(u,y-.222,center,.693,.442,w-.051,concrete)
     for(const s of sides)B(u,.5*(y-1.49),center+s*(half-.807),.522,y+1.49,.524,0x675948)
   }
   const mid=(end+gate)*.5,z=(left+right)*.5
   B(mid,.022,z,end-gate,1.476,right-left,graphite)
   B(mid,floatY-.166,z,end-gate,.332,right-left,grit)
   for(const s of sides){
     B(mid,.799,z+s*((right-left)*.5+.04),end-gate,.29,.121,white)
     B(mid+s*((end-gate)*.5+.049),.74,z,.115,.407,right-left,navy)
   }
   for(const v of [left+.88,center-4.394,center+4.394,right-.88]){
     const u=end+.228
     R(u,-1.23,v,u,3.46,v,.273,graphite,far?5:10)
     R(u,3.46,v,u,3.714,v,.279,white,far?5:10)
     if(!far){
       B(u,.217,v,.66,1.52,.768,rubber)
       B(u,1.094,v,.624,.234,.68,steel)
     }
   }
   if(far)return
   const n2=ceil((right-left)/3.237)
   for(let i=0;i<n2;i++){
     const v=left+(right-left)*(i+.5)/n2
     B(end+.213,.182,v,.224,1.443,.413,rubber)
     if(near)B(end+.231,.922,v,.229,.096,.415,yellow)
   }
   B(end-.73,floatY+.009,z,.232,.02,right-left-.19,yellow)
   if(near){
     for(let u=gate+.861;u<end-.3;u+=1.72)B(u,floatY+.007,z,.019,.017,right-left-.104,steel)
     for(let v=left+1.39;v<right-.3;v+=1.4)B(mid,floatY+.009,v,end-gate-.104,.014,.021,steel)
   }
 }
 function shelter(k,q,lod){
   const {box:B,rod:R}=k,{gate,center,left,right,beams,bays,tickets}=q
   const x=gate+1.722,z=(right+left)*.5,length=right-left-1.14
   const far=lod>1
   // Shallow curved flight of transverse ribs with a rear rain gutter
   // and an upturned leading edge facing the river.
   const p=canopy(q),n=far?2:6
   for(let i=0;i<n;i++){
     const a=-1.932+(p+1.932)*i/n,b=-1.932+(p+1.932)*(i+1)/n
     const y=curve(a),Y=curve(b),mid=x+(a+b)*.5
     B(mid,(y+Y)*.5,z,hypot(b-a,Y-y)+.024,.138,length,white,0,0,atan2(Y-y,b-a))
   }
   B(x+p,curve(p)-.11,z,.173,.319,length+.12,navy)
   B(x-1.942,curve(-1.94)-.096,z,.201,.243,length+.194,blue)
   for(const [u,v] of beams){
     B(u,2.768,v,.215,3.557,.23,white)
     if(!far){
       B(u,1.135,v,.429,.223,.442,graphite)
       R(u,3.199,v,u+p*.725,curve(p*.725)-.147,v,.073,steel)
       R(u,3.177,v,u-1.81,curve(-1.81)-.119,v,.063,steel)
       for(let i=0;i<n;i++){
         const a=-1.932+(p+1.932)*i/n,b=-1.932+(p+1.932)*(i+1)/n
         R(x+a,curve(a)-.139,v,x+b,curve(b)-.139,v,.079,chrome,6)
       }
     }
   }
   if(far)return
   for(const [u,v] of bays){
     B(u,1.419,v,.698,.081,2.404,graphite)
     B(u-.317,1.704,v,.061,.571,2.393,oak,0,0,.155)
     for(const s of sides)B(u,1.222,v+s*.928,.372,.398,.071,steel)
     for(let i=-1;i<2;i++)B(u+.209*i,1.493,v,.202,.058,2.391,oak)
   }
   for(const [u,v] of tickets){
     for(const s of sides){
       const t=v+s*.43
       B(u,1.919,t,.645,1.788,.784,blue)
       B(u+.323,2.147,t,.028,.838,.719,graphite)
       B(u+.342,2.272,t,.022,.428,.59,sea)
       B(u+.342,1.865,t-.103,.024,.102,.204,yellow)
       B(u+.363,1.609,t,.119,.069,.656,steel)
       if(!lod){
         const screen=touchscreen(k)
         if(screen)k.plane(u+.358,2.272,t,.583,.422,screen,.5*PI)
         B(u+.36,1.866,t-.104,.018,.031,.168,graphite)
         B(u+.36,1.881,t+.169,.018,.127,.163,navy)
         B(u+.373,1.916,t+.186,.011,.014,.087,sea)
         B(u+.399,1.682,t,.12,.084,.417,graphite)
         B(u+.46,1.688,t,.007,.014,.324,steel)
         for(const s of sides)B(u+.342,2.272,t+.309*s,.036,.514,.021,graphite)
       }
     }
   }
 }
 function finishing(k,q,lod){
   directions(k,q,lod)
   if(lod>1)return
   const {box:B,rod:R}=k,{root,rise,crest,gate,end,lowV,highV,left,right,height,posts,center}=q
   function rail(u,v,a,b,color=chrome){
     const y=height(u),Y=height(a)
     const wide=hypot(a-u,b-v)
     if(wide<.073)return
     const n=ceil(wide/(lod?3.9:2.356))
     for(let j=0;j<=n;j++){
       const t=j/n
       B(u+(a-u)*t,y+(Y-y)*t+.58,v+(b-v)*t,.067,1.16,.066,steel)
     }
     R(u,y+1.149,v,a,Y+1.149,b,.042,color,6)
     for(const h of lod?[.647]:[.249,.471,.697,.917])R(u,y+h,v,a,Y+h,b,lod?.031:.018,steel,4)
   }
   for(const v of [lowV+.08,highV-.08]){
     rail(root,v,rise,v);rail(rise,v,crest,v);rail(crest,v,gate,v)
   }
   rail(gate,left+.08,gate,lowV+.08);rail(gate,highV-.08,gate,right-.08)
   for(const v of [left+.08,right-.08])rail(gate,v,end-.08,v)
   // Gates remain closed at the end of each berth. Transfers are made
   // through the boarding action, never directly into water.
   rail(end-.08,left+.08,end-.08,center-3.271)
   rail(end-.08,center+3.271,end-.08,right-.08)
   rail(end-.08,center-3.271,end-.08,center+3.271,yellow)
   for(const [u,v,s] of posts){
     const y=height(u)
     B(u,y+1.66,v,.136,3.318,.142,graphite)
     B(u,y+3.311,v-.429*s,.198,.149,1.09,steel)
     B(u,y+3.236,v-.591*s,.171,.051,.674,k.shared.eastTubes)
   }
 }

 terminal('east34Landing','east-34-ferry','East 34th Street',
   860,-3388,1,.017,-8.4,1.2,34,51,63.1,-1.83,5.95,-30,21.5,56.6,-4.12,1.40,1.643,
   ['East River','Express','Waterfront','Uptown'])
 terminal('stuyvesantLanding','stuyvesant-ferry','Stuyvesant Cove',
   1429.93,-2125.2,.724,-.690,-14,-1.26,50,67,79.2,0,2.95,-16.5,16.5,74.5,0,1.537,1.594,
   ['Uptown'])
 terminal('east90Landing','east-90-ferry','East 90th Street',
   918,-7825,.692,-.722,-22.83,-15.91,4.17,21.5,36.7,8.92,3.125,-8,26.2,31.4,8.92,1.64,1.694,
   ['Express','Uptown'])
 function canopy(q){return q.key==='east34Landing'?6.842:5.236}
 function curve(u){return 4.564+.047*u*u+.081*u}
 function at(x,z){
   if(x<815||x>1513||z> -2072||z< -7900)return null
   for(const p of piers)if(abs(x-p.X)<108&&abs(z-p.Z)<108)return p
   return null
 }
 function covered(x,z){
   const p=at(x,z)
   if(!p)return null
   const [u,v]=p.uv(x,z),t=u-p.gate-1.722
   return t>=-1.932&&t<=canopy(p)&&v>p.left+.57&&v<p.right-.57?curve(t)+.069:null
 }
 function walk(x,z){
   const p=at(x,z)
   return p?p.floor(...p.uv(x,z))??null:null
 }
 // The central accessible aisle remains clear of every stationary visitor.
 // Place waiting groups on the outer apron and seats against the canopy.
 function footpaths(){
   const routes=[],stations=[]
   for(const p of piers){
     const {title:name,key,gate,center,left,right,root,end}=p
     const a=root+1.418,b=gate+4.502,n=ceil((b-a)/3.18),points=[]
     const [x,z]=p.xz((a+b)*.5,center)
     for(let i=0;i<=n;i++){
       const u=a+(b-a)*i/n
       points.push([...p.xz(u,center+1.274),p.height(u)])
     }
     routes.push({name,key,x,z,points,closed:false,twoWay:true,range:106})
     function wait(pose,u,v,U,V,seatHeight){
       const [x,z]=p.xz(u,v),[lookX,lookZ]=p.xz(U,V)
       stations.push({name,key,x,y:p.height(u),z,lookX,lookZ,seatHeight,range:76,pose})
     }
     wait('luggage',end-2.14,center-6.27,end+15,center-6.92)
     wait('pair',end-1.872,center+7.351,end+12,center+7.903)
     wait('photo',end-1.781,left+2.31,end+16,left-11)
     for(const [u,v] of p.tickets)wait('stand',u+.927,v+.43,u,v+.43)
     for(const [i,[u,v]] of p.bays.entries()){
       if(i%3===2)continue
       wait('sit',u+.027,v-.557,u+8,v-.661,.5)
     }
     wait('phone',gate+4.11,right-3.22,end-4.78,right-1.54)
   }
   return {routes,stations}
 }
 window.CityEastLandings={stops,piers,covered,walk,floor:walk,footpaths}
})()
