// Wall & Broad. City footprints and measured elevations in research/wall.md.
;(()=>{
const pi=Math.PI,tau=2*pi,{sin,cos,hypot,atan2,abs,round}=Math,sides=[-1,1]
const iron=0x343335,bronze=0x383833,brass=0x887252,gold=0xd6b26b,stone=0xc6bbae,trim=0xe3dac9,shadow=0x877b6c,base=0x847f7a
const earth=0x876249,brown=0x9e785b,ochre=0xc39977,slate=0x51514e,black=0x211d1d
const rect=(x,z,w,d)=>[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
const palette=(k)=>{
 const m=k.shared.wallDistrict||={},T=k.T
 if(m.iron)return m
 m.iron=k.mat(iron,.46,.45);m.gold=k.mat(0xcfa44c,.35,.52)
 m.glass=window.WallDistrictGlass(k);m.patina=k.mat(0x354a46,.57,.36);m.copper=k.mat(0x528075,.59,.26)
 m.light=new T.MeshStandardMaterial({color:0xffdfab,emissive:0xffb460,emissiveIntensity:.84})
 m.flutes=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const rng=k.rng(1842)
 for(let [id,col] of [['ivory','#d4cbbd'],['marble','#e2dfd9'],['rose','#cdbbb1'],['red','#977156'],['buff','#bdab99']]){
   const map=k.tex(512,256,c=>{
     c.fillStyle=col;c.fillRect(0,0,512,256)
     for(let j=0;j<4;j++){
       for(let i=-1;i<4;i++){
         let x=(i+j%2*.5)*128,y=j*64
         c.fillStyle='rgba(87,62,40,'+rng()*.093+')';c.fillRect(x,y,128,64)
         c.fillStyle='#38302356';c.fillRect(x,y,128,1.38);c.fillRect(x,y,1.26,64)
         c.fillStyle='#fff6';c.fillRect(x,y+1.4,128,1.29);c.fillRect(x+1.3,y,1.21,64)
       }
     }
     for(let j=0;j<1330;j++){
       c.fillStyle=j%2?'#fff1':'#240c0014';c.fillRect(rng()*512,rng()*256,1.5+rng()*6,.4+rng()*2)
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(id==='red'?.292:.192,id==='red'?.584:.384)
   m[id]=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.008,roughness:.78})
 }
 for(const [key,body,face] of [['lightOffice','#c8b9a3','#aea18d'],['darkOffice','#a18a75','#7e6958']]){
   const map=k.tex(512,512,(c,w,h)=>{
     c.fillStyle=body;c.fillRect(0,0,w,h)
     for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64){
       c.fillStyle=face;c.fillRect(x+10,y+1,44,64)
       c.fillStyle='#281e19';c.fillRect(x+11,y+10,42,43)
       c.fillStyle=['#42515a','#736c62','#41474a','#30393e','#3c4041','#55595b'][Math.floor(rng()*6)]
       c.fillRect(x+13,y+14,38,36)
       if(rng()>.65){c.fillStyle=rng()>.85?'#e7c48c':'#8e8a83';c.fillRect(x+13,y+13,38,rng()*22+4)}
       c.fillStyle='#252221';c.fillRect(x+13,y+30,39,2)
       c.fillStyle='#ddd3bb';c.fillRect(x+8,y+53,48,2)
       c.fillStyle='#36271677';c.fillRect(x+9,y+55,46,2)
       for(let j=0;j<5;j++){c.fillStyle='#674e3433';c.fillRect(x,y+j*13,10,1);c.fillRect(x+54,y+j*13,10,1)}
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;m[key]=new T.MeshStandardMaterial({map,roughness:.64})
   if(k.night){
      m[key].customProgramCacheKey=()=>'Wall Street sash'
      m[key].onBeforeCompile=s=>{
        k.night.emission(s)
        s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
           if(nxCycle.x>0.){
             // Eight-by-eight atlas. Recessed panes occupy x 13–51 and
             // y 14–50 of each 64 px tile, crossed by a two-pixel sash.
             float lot=floor(vMapUv.x/16.);
             vec2 cell=vec2(vMapUv.x-lot*16.,vMapUv.y)*8.;
             vec2 pixel=fwidth(vMapUv)*8.;
             vec2 opening=nxOpening(cell,vec2(38.,36.)/64.,pixel);
             float sash=nxOpening(cell-vec2(.0,.015625),vec2(1.,.03125),pixel).y;
             float mask=opening.x*max(.0,opening.y-.914*sash);
             float blind=smoothstep(.061,.371,diffuseColor.r);
             vec3 lit=nxTenancy(cell,lot,.822,pixel);
             outgoingLight+=lit*mask*(.93-.417*blind);
           }
           #include <opaque_fragment>
        `)
      }
   }
 }
 return m
}
// Keep the two colonnades' stone finishes independent of the ordinary
// marble used across the district. Their reliefs share the fluted shafts'
// vertex colours, so carved faces retain the modelling of their shadows.
function portico(k,source,place){
 if(!place||!k.night)return source
 if(source[place])return source[place]
 const exchange=place==='exchangeStone',face=exchange?'marble':'ivory'
 const stone=Object.create(source)
 const body=exchange?`
    float s=sign(nxStone.z),z=abs(nxStone.z);
    float y=nxStone.y,x=nxStone.x+(s>0.?.415:-2.91);
    float pillar=(s>0.?4.6571:4.3271);
    float offset=abs(fract(x/pillar)-.5);
    float span=.142+.0098*max(0.,y-11.696);
    float beam=exp2(-1.322*pow(offset/span,2.));
    float rake=max(.0,dot(nxNormal,vec3(.283,-.324,.874*s)));
    float strength=(.126+.688*beam)/(1.+.049*abs(y-11.709));
    float spill=.37+.12*cos(1.322*x+.33);
    strength=mix(strength,spill,smoothstep(27.41,28.21,y));
    strength*=1.-.357*smoothstep(34.43,39.56,y);
    strength*=smoothstep(18.81,21.326,z)*smoothstep(7.24,11.91,y);
    nxLamp=diffuseColor.rgb*vec3(1.011,.875,.663)*strength*(.244+.912*rake);
 `:`
    float s=sign(nxStone.z),z=abs(nxStone.z),x=nxStone.x,y=nxStone.y;
    float offset=abs(fract(x/3.6771)-.5);
    float beam=exp2(-1.467*pow(offset/(.137+.017*abs(y-3.211)),2.));
    float path=smoothstep(s>0.?17.91:22.41,s>0.?20.13:24.93,z);
    float rake=max(.0,dot(nxNormal,vec3(-.282,-.347,.851*s)));
    float strength=(.142+.611*beam)/(1.+.083*abs(y-3.211));
    float gable=(.49+.102*cos(x*1.711))/(1.+.099*abs(y-16.934));
    strength=mix(strength,gable,smoothstep(13.27,14.92,y));
    nxLamp=diffuseColor.rgb*vec3(1.,.883,.732)*strength*path*(.278+.832*rake);
 `
 const lift=mat=>k.night.wash(mat.clone(),place,body)
 stone[face]=lift(source[face])
 stone.flutes=lift(source.flutes)
 stone.gable=lift(k.mat(exchange?0xb7a797:0xd1c5b2,.839))
 return source[place]=stone
}
function construction(k,b,lod,place){
 const {T,group,box,rod}=k,m=portico(k,palette(k),place),near=lod===0,far=lod>1,glass=m.glass
 const pl=new T.PlaneGeometry(),mat=new T.Matrix4()
 const officeColumn=1+16*(1+(Number(b.id)||0)%97)
 const officeRow=y=>Math.max(0,round(y/29.7))
 let atlasPlate
 function decal(x,y,z,w,h,paint,u=1,v=1,roll=0){
   mat.makeRotationZ(roll).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
   if(k.night&&(paint===m.lightOffice||paint===m.darkOffice)){
      // Integer texture repeats carry a stable address through every
      // setback without changing the stone, blind and sill painting.
      const a=officeColumn,b=officeRow(y-h*.5)
      atlasPlate??=pl.clone()
      atlasPlate.attributes.uv.array.set([a,b+v,a+u,b+v,a,b,a+u,b])
      k.add(atlasPlate,paint,mat)
   }else k.add(pl,paint,mat,u,v)
 }
 function sign(x,y,z,w,h,label,color='#ebcf8a',font='bold',bg=null){
   const key=label+color
   if(!m[key]){
     const map=k.tex(label.length>20?1024:512,96,(c,W,H)=>{
       c.clearRect(0,0,W,H)
       if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
       c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font=font+' 75px Georgia'
       c.shadowColor='#382614';c.shadowBlur=4;c.shadowOffsetY=3
       c.fillText(label,W*.5,H*.526,W*.965)
     })
     m[key]=new T.MeshStandardMaterial({map,roughness:.55,alphaTest:.32})
   }
   decal(x,y,z,w,h,m[key])
 }
 function edge(a,b,fn){
   const [x,z]=a,[X,Z]=b
   group((x+X)/2,0,(z+Z)/2,atan2(z-Z,X-x),()=>fn(hypot(X-x,Z-z)))
 }
 function around(path,fn){for(let i=0;i<path.length;i++)edge(path[i],path[(i+1)%path.length],w=>fn(w,i))}
 function poly(pts,paint,indices){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
   g.setIndex(indices||[0,1,2,0,2,3]);g.computeVertexNormals();k.add(g,paint)
 }
 function cap(path,y,paint){
   const pts=path.map(([x,z])=>new T.Vector2(x,z))
   let idx=T.ShapeUtils.triangulateShape(pts,[]).flatMap(([a,b,c])=>[a,c,b])
   poly(path.map(([x,z])=>[x,y,z]),paint,idx)
 }
 function walls(path,y,Y,finish){
   around(path,w=>decal(0,(y+Y)*.5,0,w+.009,Y-y,finish,w,Y-y))
   cap(path,Y,slate)
 }
 // Three visible faces along joined stone mouldings.
 const moulding=b.id==='1001028'?new T.BoxGeometry():null
 if(moulding)moulding.setIndex([2,3,4].flatMap(i=>Array.from(moulding.index.array).slice(i*6,i*6+6)))
 const mouldingPose=new T.Matrix4(),extent=new T.Vector3()
 function bevel(x0,y0,x1,y1,z,w,d,paint){
   if(b.id==='1001028'){
     k.add(moulding,paint,mouldingPose.makeRotationZ(atan2(y1-y0,x1-x0)).scale(extent.set(hypot(x1-x0,y1-y0)+.014,w,d)).setPosition((x0+x1)/2,(y0+y1)/2,z))
     return
   }
   box((x0+x1)/2,(y0+y1)/2,z,hypot(x1-x0,y1-y0)+.006,w,d,paint,0,0,atan2(y1-y0,x1-x0))
 }
 function pediment(x,y,z,w,h,d,paint,rim){
   const p=[[x-w/2,y,z],[x+w/2,y,z],[x,y+h,z],[x-w/2,y,z-d],[x+w/2,y,z-d],[x,y+h,z-d]]
   poly(p,paint,[0,1,2,5,4,3,0,2,5,0,5,3,2,1,4,2,4,5,3,4,0,4,1,0])
   for(let s of sides){
     bevel(x,y+h,x+s*w/2,y,z+.14,.35,.68,rim)
     if(!far){
       bevel(x,y+h+.24,x+s*(w/2+.33),y+.19,z+.23,.15,.93,rim)
       bevel(x,y+h-.32,x+s*(w/2-.36),y-.19,z+.01,.195,.46,shadow)
     }
   }
   box(x,y,z+.17,w+.58,.34,.83,rim)
 }
 // Revolve stone courses and the concave flutes directly in the mesh.
 function lathe(x,z,prof,paint,n=16,flute=0){
   let p=[],uv=[],idx=[],colors=[]
   for(let j=0;j<prof.length;j++){
     const [y,r]=prof[j]
     for(let i=0;i<=n;i++){
       const a=tau*i/n,R=r*(flute?1-.048*(1-cos(a*flute)):1)
       p.push(x+sin(a)*R,y,z+cos(a)*R);uv.push(i/n*tau*r,y)
       if(flute){
         // Retain self-occlusion between the deep flutes even in shadow.
         const occlusion=(.853+.185*cos(a*flute))*(.896+.119*cos(a))*(j===2?.782:j===0?.837:1)
         colors.push(.825*occlusion,.767*occlusion,.685*occlusion)
       }
       if(i<n&&j+1<prof.length){let a=j*(n+1)+i;idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
   if(flute)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   k.add(g,flute?m.flutes:paint)
 }
 function column(x,z,y,H,r,order='doric',paint=m.marble,smooth=false){
   const richly=order==='corinthian',dor=order==='doric',top=y+H,t=r*(dor?.81:.86)
   let foot=dor?0:.8*r,crown=richly?1.84*r:dor?.68*r:1.06*r
   if(far)return rod(x,y,z,x,top,z,r*.92,trim,7)
   if(!dor){
     box(x,y+r*.193,z,r*2.31,r*.386,r*2.31,paint)
     lathe(x,z,[[y+.31*r,r],[y+.41*r,1.14*r],[y+.56*r,1.15*r],[y+.61*r,r],[y+.72*r,1.056*r],[y+.8*r,r]],paint,near?24:10)
   }
   const F=dor?20:24
   lathe(x,z,[[y+foot,r],[y+.31*H,.982*r],[top-crown,t]],paint,near?(smooth?28:F*4):12,near&&!smooth?F:0)
   let y0=top-crown
   lathe(x,z,[[y0-.07*r,.94*t],[y0,t*1.03],[y0+.093*r,t*1.044],[y0+.147*r,t*.95],[top-.354*r,t*1.24],[top-.226*r,t*1.32]],paint,near?24:10)
   box(x,top-.12*r,z,2.29*r,.26*r,2.29*r,paint)
   if(near&&!dor){
     for(let s of sides){
       const X=x+s*.86*r,Y=top-.477*r
       rod(X,Y,z+.56*r,X,Y,z+1.045*r,.295*r,paint,10)
       rod(X,Y,z+1.04*r,X,Y,z+1.07*r,.19*r,shadow,10)
       rod(X,Y,z+1.06*r,X,Y,z+1.104*r,.125*r,trim,9)
     }
     if(richly)for(let i=0;i<10;i++)group(x,0,z,tau*i/10,()=>{
       box(0,top-1.27*r,.876*r,.209*r,.783*r,.18*r,paint,0,.37)
       for(let s of sides)box(.138*r*s,top-1.074*r,.968*r,.143*r,.518*r,.169*r,trim,0,.27,s*-.43)
       box(0,top-.768*r,1.004*r,.214*r,.257*r,.241*r,paint,0,.38)
     })
   }
 }
 function door(x,y,z,w,h,paint=iron,windows=true){
   box(x,y+h/2,z,w,h,.137,paint)
   if(far)return
   for(let s of sides){
     let X=x+w*.239*s
     box(X,y+.47*h,z+.11,w*.443,h*.915,.119,bronze)
     if(windows)decal(X,y+.57*h,z+.179,w*.369,h*.614,glass)
     if(near){
       box(X,y+.145*h,z+.173,w*.341,h*.14,.064,brass)
       box(x+.112*s,y+h*.4,z+.299,.039,.65,.044,gold)
     }
   }
   if(near)box(x,y+.955*h,z+.096,w*.95,.042,.12,brass)
 }
 function arched(x,y,z,w,h,paint=glass,rim=stone,n=12){
   const r=w*.5,top=y+h-r
   decal(x,(y+top)*.5,z,w,top-y,paint)
   if(far)return
   rod(x,top,z-.147,x,top,z+.008,r,paint,n*2)
   for(let j=0;j<n;j++){
     const a=j*pi/n,b=(j+1)*pi/n,R=r+.136
     bevel(x+R*cos(a),top+R*sin(a),x+R*cos(b),top+R*sin(b),z+.036,.221,.176,j%2?rim:trim)
   }
   for(let s of sides)box(x+(r+.112)*s,(y+top)*.5,z+.017,.224,top-y,.148,rim)
   box(x,top+r+.162,z+.127,.32,.452,.247,rim)
 }
 function office(path,y,Y,floors,pitch=2.5,dark=false,detail=true){
   around(path,(w,i)=>{
     const n=Math.max(1,round(w/pitch))
     decal(0,(y+Y)/2,0,w,Y-y,dark?m.darkOffice:m.lightOffice,n/8,floors/8)
     if(!far){
       box(0,Y-.225,.051,w+.23,.452,.35,dark?0xa28a72:stone)
       if(near&&detail)for(let j=0;j<n;j+=2)box((j/n-.5)*w,(y+Y)/2,.073,.38,Y-y,.23,dark?m.buff:stone)
     }
   })
   cap(path,Y,slate)
 }
 function cloth(x,y,z,w,h,large=false,hoist=0){
   if(!m.flag){
     const map=k.tex(1024,512,(c,W,H)=>{
       c.fillStyle='#f7f4ee';c.fillRect(0,0,W,H)
       c.fillStyle='#ad1837'
       for(let i=0;i<13;i+=2)c.fillRect(0,i*H/13,W,H/13)
       c.fillStyle='#1a305d';c.fillRect(0,0,W*.4,H*7/13)
       for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
         let x=W*.4*(i+(j%2?1:.5))/6,y=H*7*(j+1)/130
         c.fillStyle='#fff';c.beginPath()
         for(let q=0;q<10;q++){
           const r=q%2?6:15,a=q*pi*.2
           c.lineTo(x+r*sin(a),y-r*cos(a))
         }
         c.fill()
       }
       // Narrow turned hems and subtle overlaps between sewn stripes.
       for(let i=1;i<13;i++){
          const x=i<7?W*.4:0,y=i*H/13
          c.fillStyle='#35142125';c.fillRect(x,y-.7,W,.9)
          c.fillStyle='#ffebe827';c.fillRect(x,y+.2,W,.72)
       }
       c.strokeStyle='#edd7cf72';c.lineWidth=1.4;c.setLineDash([4,3])
       c.strokeRect(4,3,W-8,H-6);c.strokeRect(7,6,W-14,H-12)
     })
     m.flag=fabric(k,map,false)
     m.drape=fabric(k,map,true)
   }
   const nx=far?3:large?(near?72:23):(near?23:7),ny=far?2:large?(near?22:7):(near?9:3)
   const g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i)
     const breeze=sin(15*u+1.9*v)+.46*sin(33*u-5*v)+.24*sin(59*u+8*v)
     const wind=sin(8.32*u+2.4*v)+.41*sin(21.6*u+v)+.48*sin(53*u-.66*v)
     const d=large?(.017+.231*(1-v))*(wind+breeze*.263):(.101+.093*u)*breeze*u
     const dip=large?-.123*(sin(pi*u)**2)+.049*(1-v)*breeze:-.374*u+.097*u*breeze
     const delta=hoist?p.getY(i)*.7552*(1-.47*u):0
     p.setXYZ(i,p.getX(i)-sin(hoist)*delta,p.getY(i)+dip,d+cos(hoist)*delta)
   }
   g.computeVertexNormals()
   k.add(g,large?m.drape:m.flag,mat.makeTranslation(x,y,z))
 }
 return {T,m,group,box,rod,near,far,glass,decal,sign,edge,around,poly,cap,walls,bevel,pediment,lathe,column,door,arched,office,cloth,officeColumn,officeRow}
}
// The canopy flag is tied across its long edge. The smaller flags hang
// from a left-hand staff. Propagate the fold outward from the fixed edge
// and perturb the normal with its derivative using the same clock.
function fabric(k,map,drape){
 const m=new k.T.MeshStandardMaterial({map,roughness:.837,side:k.T.DoubleSide})
 m.name=drape?'Broad Street · hanging flag':'Wall Street · staff flags'
 m.customProgramCacheKey=()=>drape?'broad woven vertical':'broad woven along'
 m.onBeforeCompile=s=>{
   s.uniforms.wsTime=k.time||{value:0}
   s.vertexShader='uniform float wsTime;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      float wsWind=wsTime+dot(position.xz*.026,vec2(.029,.065));
      float wsNear=1.-smoothstep(105.,256.,distance(cameraPosition,position));
      float wsAmp=wsNear*${drape?'(.022+.143*pow(1.-uv.y,1.28))*(1.-uv.y)':'(.054+.123*uv.x)*uv.x'};
      float wsU=${drape?'uv.x*19.8+3.84*uv.y-wsWind*1.03':'8.82*uv.x-1.961*uv.y-wsWind*2.057'};
      float wsV=${drape?'33.79*uv.x-6.41*uv.y-wsWind*1.478':'16.926*uv.x+4.036*uv.y-wsWind*3.347'};
      float wsWave=(sin(wsU)+.39*sin(wsV))*wsAmp;
      vec3 wsT=normalize(vec3(normal.z,.000001,-normal.x));
      float wsSlope=(cos(wsU)+.636*cos(wsV))*wsAmp*${drape?'1.032':'3.731'};
      objectNormal=normalize(objectNormal-wsT*wsSlope+vec3(.0,wsWave*.37,.0));`)
     .replace('#include <begin_vertex>',`
       #include <begin_vertex>
       transformed+=normal*wsWave;
       transformed.y+=wsAmp*.42*cos(wsU+1.28);`)
   if(k.night){
     k.night.clock(s)
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       float wsFace=abs(dot(inverseTransformDirection(normal,viewMatrix),normalize(vec3(.859,-.467,-.21))));
       float wsLight=${drape?'.314+.348*pow(1.-vMapUv.y,2.)':'.279'};
       outgoingLight+=diffuseColor.rgb*vec3(1.,.914,.782)*wsLight*(.34+.761*wsFace)*nxCycle.x;
       #include <opaque_fragment>
     `)
   }
 }
 return m
}
// The flags over Wall Street are slung from short rising staffs. Make
// the printing read from both sides without duplicating the moving mesh.
// Share the existing overcast, evening and wind response with Broad Street.
function streetFlag(k,C,label,x,y,z,w,h,tilt,seed){
 const {T,m,box:B,rod:R}=C
 const color=label==='PRINTEMPS'?'#087252':label==='NYSE'?'#122139':'#171717'
 let cloth=m['silk'+label]
 if(!cloth){
   const map=k.tex(384,512,(g,W,H)=>{
     g.fillStyle=color;g.fillRect(0,0,W,H)
     g.save();g.translate(W*.5,H*.5)
     g.rotate(-pi*.5)
     const stock=label==='NYSE'
     g.font=stock?'700 126px Arial':label==='PRINTEMPS'?'bold 73px Georgia':'600 71px Arial'
     g.fillStyle=stock?'#7ad7fb':'#fbfaf6'
     g.textAlign='center';g.textBaseline='middle'
     g.fillText(label,0,stock?-8:3,H*.788)
     if(stock){
       g.fillStyle='#cccabc';g.font='500 18px Arial'
       g.fillText('NEW YORK STOCK EXCHANGE',1,79,H*.768)
     }
     g.restore()
     g.lineWidth=2;g.strokeStyle='#f5f5f121';g.strokeRect(5,5,W-10,H-10)
     g.lineWidth=1;g.setLineDash([3,2]);g.strokeStyle='#ebeae43c';g.strokeRect(9,9,W-18,H-18)
   })
   cloth=m['silk'+label]=fabric(k,map,true)
   cloth.name='Wall Street · '+label+' textile'
   const woven=cloth.onBeforeCompile
   cloth.customProgramCacheKey=()=>'wall printed double'
   cloth.onBeforeCompile=s=>{
     woven(s)
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
       'diffuseColor*=texture2D(map,vec2(gl_FrontFacing?vMapUv.x:1.-vMapUv.x,vMapUv.y));')
   }
 }
 const run=w+.67
 B(x,y,z,.31,.63,.117,iron)
 B(x,y+.076,z+.071,.175,.271,.09,bronze)
 R(x,y,z,x,y+tilt*run,z+run,.041,0x897964,8)
 R(x,y-.195,z,x,y+.204,z+.204/tilt,.023,iron,6)
 const end=z+run,top=y+tilt*run
 R(x,top-.041,end-.053,x,top+.064,end+.069,.069,0xd7bd89,8)
 const g=new T.PlaneGeometry(w,h,12,12),p=g.attributes.position,uv=g.attributes.uv
 for(let j=0;j<p.count;j++){
   const u=uv.getX(j),v=1-uv.getY(j)
   const f=u*w+.48,t=u*8.1+seed
   const wave=.62*sin(t+2*v)+.19*sin(2.4*t-1.43*v)+.25*sin(3.3*t+4*v)
   p.setXYZ(j,x+v*(.126*wave-.29*v),y+tilt*f-.054-h*v-.077*sin(pi*u)+.054*v*wave,z+f-.09*v+.147*v*sin(t*.3+v))
 }
 g.computeVertexNormals()
 k.add(g,cloth)
}
// Integrity Protecting the Works of Man. The attendants are arranged
// in descending pairs, each leaning into the next gesture. The low relief
// is made as one indexed sheet with deep creases and shaded undersides.
function integrity(k,C){
 const {T,m,near,box}=C
 const xyz=[],tint=[],idx=[]
 const section=(rows,n=near?10:6,grain=0,light=1)=>{
   const start=xyz.length/3
   for(let j=0;j<rows.length;j++){
     const [x,y,z,w,d=w]=rows[j]
     for(let i=0;i<n;i++){
       const a=tau*i/n,r=1+grain*(.73*cos(6*a+.25*j)+.37*sin(3*a-.41*j)),v=cos(a)
       xyz.push(x+w*sin(a)*r,31.69+y,1.054+z+d*v*r)
       const l=light*(.834+.163*v)*(j?1:.636)*(grain?(1+1.12*(r-1)):1)
       tint.push(l*.965,l*.881,l*.75)
       if(j){
         const p=start+(j-1)*n+i,q=start+(j-1)*n+(i+1)%n
         idx.push(p,q,p+n,p+n,q,q+n)
       }
     }
   }
 }
 const bead=(x,y,z,w,h,d=w,l=1)=>section([[-1,.04],[-.66,.739],[.035,1],[.66,.739],[1,.034]].map(([u,v])=>[x,y+u*h,z,w*v,d*v]),near?8:5,0,l)
 const rod=(A,B,a,b=a,c=1)=>{
   const [x,y,z]=A,[X,Y,Z]=B
   const t=new T.Vector3(X-x,Y-y,Z-z).normalize(),u=t.clone().cross(Math.abs(t.z)>.96?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize(),v=u.clone().cross(t)
   const h=near?7:4,start=xyz.length/3
   for(const [j,r,l] of (near?[[-.11,a*.77,.91],[.101,a*1.063,.986],[.447,(a+b)*.58,1],[.921,b*1.146,.975],[1.12,b*.66,.9]]:[[0,a,.88],[.416,(a+b)*.562,1],[1,b,.976]])){
     const end=xyz.length/3
     for(let i=0;i<h;i++){
       const p=tau*i/h,f=sin(p),g=cos(p)
       xyz.push(x+j*(X-x)+r*(f*u.x+g*v.x),31.69+y+j*(Y-y)+r*(f*u.y+g*v.y),1.054+z+j*(Z-z)+r*(f*u.z+g*v.z))
       const light=c*l*(.846+.162*g+.154*(f*u.y+g*v.y))
       tint.push(light*.973,light*.895,light*.764)
       if(end!==start){
         const b=end+i,d=end+(i+1)%h
         idx.push(b-h,d-h,b,b,d-h,d)
       }
     }
   }
 }
 const head=(x,y,z,w,look=0)=>{
    section([[0,-.955,.26,.361,.51],[.08,-.716,.16,.617,.731],[.044,-.25,.07,.773,.897],[0,.423,0,.828,.838],[0,.84,-.085,.72,.793],[0,1.095,0,.097,.233]].map(([u,v,p,a,b])=>[x+w*(u+look*v*.236),y+w*v,z+w*p,w*a,w*b]),near?10:6)
    bead(x,y-.853*w,z-.117*w,.544*w,.766*w,.562*w,.782)
    bead(x+look*w*.238,y+.537*w,z-.182*w,.915*w,.823*w,.886*w,.819)
    if(!near)return
    bead(x,y-.485*w,z+.945*w,.266*w,.074*w,.063*w,.507)
    bead(x-w*look*.232,y-.173*w,z+.928*w,.141*w,.297*w,.178*w)
    for(const s of sides){
      bead(x+s*.33*w,y-.038*w,z+.813*w,.227*w,.067*w,.109*w,.461)
      bead(x+s*.33*w,y+.134*w,z+.762*w,.29*w,.119*w,.187*w)
      bead(x+s*.806*w,y-.05*w,z+.123*w,.143*w,.284*w,.182*w)
      bead(x+s*.723*w,y+.408*w,z+.248*w,.194*w,.42*w,.34*w,.887)
    }
 }
 // Central female figure, raised socle, running mantle and spread sleeves.
 box(0,31.812,1.322,3.93,.316,1.222,stone)
 box(0,32.017,1.373,3.317,.161,1.11,trim)
 section([[.16,.323,.414,1.213,.627],[.122,.51,.438,1.294,.718],[.37,1.14,.372,1.046,.681],[.22,1.92,.423,.894,.619],[.08,2.81,.459,.671,.532],[.01,3.27,.372,.613,.444],[0,3.529,.375,.623,.458],[0,3.74,.314,.837,.562],[0,4.104,.297,.947,.639],[0,4.449,.278,.848,.474],[0,4.743,.262,.361,.35],[0,4.914,.27,.32,.292]],near?29:12,.116)
 section([[.129,.907,-.154,1.66,.171],[.132,1.361,-.128,1.972,.324],[.027,2.24,-.168,1.833,.379],[0,3.279,-.117,1.981,.164],[0,4.161,-.158,1.216,.192],[0,4.696,-.141,.744,.23]],near?26:10,.251,.706)
 head(-.059,5.013,.358,.484,-.225)
 for(const s of sides)stage(k,function attendants(){
   rod([s*.664,4.28,.277],[s*1.432,3.844,.517],.393,.29)
   rod([s*1.43,3.844,.517],[s*2.112,3.537,.848],.288,.167)
   bead(s*2.253,3.528,.866,.266,.128,.188)
   section([[s*1.409,2.877,.251,.124,.104],[s*1.297,3.083,.358,.482,.223],[s*1.27,3.608,.254,.561,.351],[s*1.082,4.006,.226,.342,.271]],near?15:6,.114,.869)
   if(near){
     for(let i=0;i<3;i++){
       rod([s*.047,3.189+i*.19,.819],[s*(.619+i*.051),3.44+i*.149,.593],.072,.061,.89)
       rod([s*(.253+i*.186),3.141,.758-i*.04],[s*(.494+i*.256),.56,.995-.107*i],.077,.134,.96)
     }
   }
   // Children with scroll and gear at the feet of Integrity.
   const p=(x,y,z)=>[s*x,y,z]
   bead(...p(2.401,.394,.486),.496,.336,.347)
   rod(p(2.426,.337,.618),p(2.247,1.042,.529),.228,.289)
   head(...p(2.241,1.327,.541),.253,-s*.33)
   for(let d of sides){
      rod(p(2.367,.938,.568+d*.183),p(2.92,.56,.703+d*.213),.091,.079)
      rod(p(2.523,.366,.569+d*.209),p(3.22,.118,.66+d*.148),.143,.079)
   }
   // Each worker leans toward the seated child. One lifts, one reaches.
   bead(...p(3.041+s*.102,1.496,.698),.159,.196,.159)
   bead(...p(4.353,2.171,.136),.582,.617,.459)
   rod(p(4.38,2.213,.192),p(3.482,3.088+s*.115,.242),.449,.619)
   head(...p(3.025,2.977+s*.134,.52),.433,s)
   for(let d of sides){
      const a=d<0,b=p(4.328+d*.217,2.248,.239+d*.087),knee=p(a?3.589:4.969,1.256,.307+.168*d)
      rod(b,knee,.41,.301)
      bead(...knee,.294,.32,.301)
      rod(knee,p(a?4.192:5.441,.214,.629),.272,.162)
      bead(...p(a?4.047:5.242,.127,.655),.383,.147,.242)
      const elbow=s>0&&d>0?p(4.102,3.341,.718):p(3.474+.225*d,2.312,.596+.167*d)
      rod(p(3.559,3.123,.322+.217*d),elbow,.273,.191)
      rod(elbow,s>0&&d>0?p(4.447,2.45,.597):p(3.136+d*.134,1.578,.74+.095*d),.19,.13)
   }
   if(near){
      rod(p(2.611,.176,.69),p(3.178,1.621,.712),.107,.083,.714)
      bead(...p(3.329,1.596,.813),.135,.174,.151)
   }
   stage(k,function recliningFigures(){
   // Upright farm and science figures.
   head(...p(6.216,3.131-s*.106,.139),.327,s*.307)
   section([[6.08,.402,.094,.732,.457],[6.177,.798,.117,.714,.494],[6.316,1.68,.03,.526,.403],[6.272,2.04,.14,.41,.323],[6.217,2.538,.12,.486,.354],[6.233,2.78,.126,.352,.291],[6.201,2.858,.137,.211,.205]].map(([x,...a])=>[s*x,...a]),near?21:9,.102)
   for(let d of sides){
     rod(p(6.216+d*.36,2.527,.215),p(6.241+d*.523,1.952,.442),.171,.143)
     rod(p(6.247+d*.517,1.913,.422),p(6.157+d*.155,1.58+s*.314,.447),.138,.093)
     rod(p(6.12+d*.179,.551,.113),p(6.082+d*.305,.109,.326),.137)
   }
   // Kneeling and reclining figures taper toward each rake.
   head(...p(8.652,2.183,.222),.367,-s)
   bead(...p(8.834,1.109,.147),.732,.775,.507)
   rod(p(8.313,1.749,.202),p(9.129,1.147,.189),.478,.346)
   for(let d of sides){
     rod(p(8.693,1.003,.208),p(8.636+d*.818,.479,.468),.318,.282)
     rod(p(8.636+d*.818,.479,.468),p(8.277+d*.46,.178,.474),.191,.132)
     rod(p(8.712+d*.44,1.778,.312),p(9.128+d*.526,.78,.558),.196,.132)
   }
   head(...p(10.623,1.506,.456),.309,-s)
   rod(p(10.711,1.163,.288),p(12.263,.616,.309),.477,.355)
   rod(p(11.103,1.142,.536),p(10.327,.273,.63),.196,.144)
   rod(p(10.332,.267,.629),p(9.318,.133,.477),.153,.077)
   for(let d of sides){
      rod(p(12.117,.486,.285),p(13.283,.474+.163*d,.347+.172*d),.285,.204)
      rod(p(13.271,.464+.173*d,.331+.172*d),p(15.022+d*.444,.137,.312+.175*d),.216,.107)
   }
   for(let j=0;j<9;j++){
      const x=1.295+j*1.495
      bead(...p(x,.294,-.158),1.074,.938-j*.096,.348,.812)
   }
   })
 })
 stage(k,function assemble(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(idx)
    k.add(g,m.flutes)
 })
}

function stage(k,...jobs){
 if(k.phases)k.phases(...jobs)
 else for(const job of jobs)job()
}
// A small relief atlas keeps the repeated carving legible without
// placing tens of thousands of extra petals up the street.
function exchangeOrnament(k,C,W,step){
 const {T,m,box,rod,bevel,poly,sign}=C
 if(!m.echinus){
   const map=k.tex(768,384,g=>{
      const ellipse=(x,y,w,h,a,col)=>{
        g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=col;g.fill()
      }
      function seed(x,y,r,a,w=.54){
        ellipse(x+2,y+3,r*w,r,a,'#766655')
        ellipse(x,y,r*w,r,a,'#b8a691')
        ellipse(x-1,y-.9,r*w*.677,r*.91,a,'#efe4d4')
        ellipse(x,y,r*w*.18,r*.784,a,'#bfb299')
      }
      function flower(x,y,r){
        for(let i=0;i<9;i++)seed(x+sin(i*tau/9)*r*.594,y+cos(i*tau/9)*r*.594,.514*r,-i*tau/9,.51)
        seed(x,y,r*.319,0,.941)
      }
      for(let y of [256,128,0]){
        g.save();g.beginPath();g.rect(0,y,768,128);g.clip()
        if(y===0){
           // Tapering fruit and leaf swag above the two-leaf doors.
           for(let i=0;i<31;i++){
             const a=i/30,f=sin(pi*a),x=30+a*703
             seed(x,29+56*f,17+13*f,.746*f+i)
             seed(x+11,21+26*f,23+10*f,1.46+.66*cos(a*pi),.423)
             if(i%3===0)flower(x,37+42*f,21+8*f)
           }
           for(let x of [32,736])flower(x,30,27)
        }else if(y===128){
           g.fillStyle='#968471';g.fillRect(0,128,768,128)
           for(let j=-1;j<=6;j++){
             const x=65+j*128
             for(let i=0;i<13;i++){
               const b=i*.383-.542
               seed(x+cos(b)*57,y+66+sin(b)*46,18,b-.248)
             }
             flower(x,y+64,34)
           }
        }else{
           g.fillStyle='#c6baa9';g.fillRect(0,256,768,128)
           for(let i=0;i<8;i++){
             const x=48+i*96
             for(let d=-3;d<=3;d++)seed(x+sin(d*.296)*44,314-.875*cos(d*.336)*17,46-4*abs(d),d*.278,.23)
             flower(x,344,21)
           }
        }
        g.restore()
      }
   })
   m.echinus=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.028,alphaTest:.31,roughness:.881})
 }
 function relief(x,y,z,w,h,row,a=0){
   const g=new T.PlaneGeometry(w,h)
   const uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setY(j,(2-row+.013+.974*uv.getY(j))/3)
   k.add(g.rotateZ(a).translate(x,y,z),m.echinus)
 }
 // Sloping corona, modillions and supporting dentils.
 for(let s of sides){
    const theta=Math.atan2(8.31,17.915)
    relief(s*13.897,29.342,.628,5.948,.959,1)
    for(let i=0;i<3;i++){
       const x=(i+.5)*17.84/3
       relief(s*x,39.635-.46386*x,1.19,6.548,.406,2,-s*theta)
    }
    for(let i=0;i<20;i++){
       const x=(i+.51)*.847,y=38.969-.46386*x
       box(s*x,y,1.018,.444,.404,.71,stone,0,0,-s*theta)
       box(s*x,y-.086,1.376,.401,.18,.089,trim,0,0,-s*theta)
    }
    for(let i=0;i<3;i++)relief(s*(2.793+5.588*i),28.344,.621,5.585,.254,2)
    box(s*16.642,26.55,-.091,3.031,1.058,.593,stone)
    relief(s*16.642,26.61,.231,2.911,.922,2)
    box(s*16.642,25.94,-.118,3.119,.146,.778,trim)
    box(s*16.642,27.101,-.12,3.287,.213,.861,trim)
 }
 for(let j=-3;j<=3;j++){
    const x=j*step,solid=j===0||j===-1
    // Broad Street windows have a raised bracketed keystone and dark reveal.
    box(x,9.311,.188,.522,.524,.221,stone)
    box(x,9.632,.193,.698,.142,.447,trim)
    for(let s of sides){
       box(x+s*.262,9.356,.337,.147,.463,.186,trim,0,.3,-s*.396)
       rod(x+s*.197,9.423,.289,x+s*.197,9.423,.432,.123,stone,9)
       box(x+s*.74,7.131,.173,.16,2.026,.111,0x5d5348)
       box(x+s*.35,7.256,.158,.043,2.086,.062,bronze)
    }
    for(let y of [6.922,7.661,8.159])box(x,y,.185,1.434,.057,.086,bronze)
    // The timber thresholds, narrow straps and transom are individually cast.
    box(x,4.327,.219,2.448,.742,.458,m.marble)
    box(x,3.968,.371,2.584,.116,.29,trim)
    box(x,4.694,.462,2.744,.087,.228,stone)
    relief(x,4.332,.482,2.396,.507,0)
    for(const s of sides){
       box(x+s*1.272,2.169,.287,.111,3.812,.153,trim)
       box(x+s*1.284,4.008,.381,.352,.164,.363,stone)
       box(x+s*1.31,4.553,.643,.236,.227,.258,shadow)
       if(j===0&&window.WallExchange?.build)continue
       if(solid){
          if(s===1)box(x,2.061,.127,2.231,3.881,.126,m.marble)
          box(x+s*1.05,2.117,.21,.087,3.57,.092,stone)
          box(x,2.076+s*1.749,.214,2.026,.083,.096,stone)
       }else{
          const u=x+s*.581
          for(let i=0;i<4;i++)box(u,1.523+i*.612,.266,.956,.039,.041,bronze)
          box(u,2.244,.272,.041,2.63,.044,bronze)
          box(u,.723,.284,.696,.371,.056,0x5b4835)
          for(let t of sides)box(u+t*.444,2.191,.261,.029,3.29,.057,brass)
          box(x+s*.104,1.644,.386,.052,.681,.075,m.gold)
       }
    }
    if(solid&&!(j===0&&window.WallExchange?.build))box(x,2.027,.209,1.926,3.314,.058,m.ivory)
    box(x,.087,.219,2.571,.128,.713,base)
    for(let s of sides){
       box(x+s*1.681,5.812,.856,.348,.648,.327,m.marble)
       box(x+s*1.682,6.108,.856,.422,.169,.398,trim)
    }
 }
 sign(16.972,.574,.145,.783,.227,'M C M I','#5d5140')
 // Flags hang from inclined metal sockets along the balcony.
 for(let x of [-11.11,0,11.11]){
    rod(x,11.079,.111,x,11.514,.455,.119,bronze)
    box(x,11.038,.233,.296,.387,.249,bronze)
 }
}
function stock(k,b,lod){
 const C=construction(k,b,lod,'exchangeStone'),{m,group,box,rod,near,far,glass,decal,sign,walls,column,door,arched,office,pediment,cloth}=C
 const open=near&&!!window.WallExchange?.build
 const path=[[-20.96,19.49],[20.18,19.49],[21.01,-19.68],[-15.17,-19.68],[-14.85,.72],[-19.68,.73]]
 if(open){
   C.around(path,(w,i)=>{if(i)decal(0,18.52,0,w+.009,41.84,m.marble,w,41.84)})
   C.cap(path,39.44,slate)
 }else walls(path,-2.4,39.44,m.marble)
 office(rect(.27,-.56,38.15,36.84),39.42,44.43,2,2.19,true)
 box(.21,44.54,-.51,38.48,.27,37.17,stone)
 box(1.08,45.28,-3.86,25.49,1.42,20.45,0x8c8883)
 if(!far){
   for(let j=-3;j<=3;j++){
      box(1.231+j*3.164,46.389,-4.219,2.818,.622,15.211,0x667372)
      if(near)for(let n=-5;n<=5;n++)box(1.232+j*3.164,46.717,-4.212+n*1.341,2.86,.071,.127,iron)
   }
   for(let j=-3;j<=3;j++)box(j*3.512,45.379,12.741,2.384,1.437,4.248,slate)
   if(!m.graniteSetts)stage(k,function setts(){cobbles(k,m)})
   stage(k,function street(){marketStreet(k,C,b)})
 }
 for(let s of sides){
   const front=s===1,w=front?41.24:36.08,W=front?35.41:33.1
   group(front?-.415:2.91,0,s*22.23,front?0:pi,()=>stage(k,function marketFront(){
     const ornaments=[]
     if(open&&front){
       const width=(w-2.32)*.5
       for(const t of sides){
         box(t*(1.16+width*.5),4.45,-1.54,width,13.08,2.99,m.marble)
         box(t*(1.16+width*.5),.62,-.17,width,.352,.56,stone)
       }
       box(0,7.461,-1.54,2.32,7.058,2.99,m.marble)
     }else{
       box(0,4.45,-1.54,w,13.08,2.99,m.marble)
       box(0,.62,-.17,w,.352,.56,stone)
     }
     box(0,10.82,-.412,w+.18,.66,1.13,m.marble)
     box(0,11.27,-.367,w+.52,.247,1.62,trim)
     box(0,11.47,-.473,w,.142,1.37,shadow)
     box(0,11.58,-.473,w,.105,1.52,m.marble)
     for(let t of sides){
       const x=(W*.5-1)*t
       box(x,19.63,-1.31,2.96,16.12,2.14,m.marble)
       box(x,11.91,-1.27,3.27,.43,2.86,trim)
       box(x,27.17,-1.27,3.31,.83,2.83,m.marble)
       if(front){
         box(19.26*t,25.57,-1.64,2.66,28.21,2.34,m.marble)
         if(!far)for(let j=0;j<7;j++){
           const y=13.41+j*3.99
           decal(19.36*t,y,-.409,1.37,2.12,glass)
           box(19.36*t,y-1.06,-.361,1.57,.108,.31,trim)
         }
       }
     }
     const step=(W-2.81)/7
     if(!far)for(let i=-3;i<=3;i++){
       k.night?.light(i*step,5.119,1.534,0xffddb2,front?1.512:1.046,'wash')
     }
     for(let row of [-3,1])ornaments.push(function exchangeBays(){
     for(let j=row;j<=Math.min(3,row+3);j++){
       let x=j*step
       if(!far){
         if(!front){
           for(let u=0;u<14;u++)box(x,.804+u*.732,.084,step-.032,.029,.052,0x988e7f)
           if(j===-3)door(x,.044,.152,2.798,4.611,bronze)
           else{
              arched(x,1.672,.178,2.166,7.472,glass,stone,11)
              for(let u of [-1,0,1])box(x+.546*u,5.201,.289,.062,6.279,.098,iron)
              for(let u=0;u<5;u++)box(x,2.237+u*1.22,.298,2.147,.084,.103,iron)
              box(x,1.616,.167,2.616,.214,.526,trim)
           }
           if(j!==-3)continue
         }
         if(j!==-1&&j!==0&&front)door(x,.076,.062,2.43,4.47,bronze)
         else if(front&&!(open&&j===0))box(x,2.29,.055,2.28,4.53,.15,stone)
         for(let s of sides){
           box(x+s*1.303,2.325,.116,.162,4.61,.283,stone)
           box(x+s*1.489,2.359,.066,.209,4.588,.182,m.marble)
           box(x+s*1.491,.328,.159,.477,.713,.427,stone)
         }
         arched(x,6.11,.095,1.67,2.87,glass,stone,9)
         box(x,5.07,.36,3.46,.289,1.166,shadow)
         box(x,5.28,.38,3.98,.272,1.33,trim)
         box(x,6.16,.82,3.98,.19,.378,m.marble)
         box(x,4.84,.302,3.33,.192,1.068,m.marble)
         if(near)for(let i=-6;i<=6;i++)box(x+i*.286,5.747,.84,.123,.663,.177,trim)
         if(near)for(let t of sides){
           box(x+1.343*t,4.559,.274,.43,.57,.72,stone)
           box(x+1.343*t,4.18,.219,.31,.23,.58,trim)
           rod(x+1.343*t,4.49,.644,x+1.343*t,4.49,.754,.187,trim)
         }
       }
     }
     if(!far&&row===1){
        if(front){
           const x=-18.226
           arched(x,.424,.143,2.65,8.911,glass,stone,14)
           door(x,.093,.39,2.219,4.591,bronze)
           box(x,4.99,.532,3.372,.484,.477,stone)
           sign(x,4.982,.796,3.014,.315,'STOCK  EXCHANGE','#4e4739')
           for(let s of sides){
              column(x+s*1.59,.417,.156,4.626,.197,'ionic')
              box(s*17.732,1.564,.138,.594,.473,.071,brass)
           }
        }
        box(0,11.837,.095,W-5.382,.069,.11,iron)
        box(0,12.717,.084,W-5.371,.074,.124,bronze)
        if(near)for(let i=-73;i<=73;i++)box(i*(W-5.401)/146,12.281,.107,.035,.849,.051,iron)
     }
     })
     // The trading floor's glass occupies the full recess between the flanking piers.
     box(0,19.49,-2.114,W-4.97,16.39,.97,iron)
     decal(0,19.63,-1.592,W-5.19,15.66,glass)
     if(!far){
       for(let i=-8;i<=8;i++)box(i*(W-5.05)/16,19.63,-1.546,.138,15.86,.16,iron)
       for(let i=0;i<10;i++)box(0,12.22+i*1.61,-1.53,W-5.02,.105,.17,iron)
     }
     for(let j=0;j<6;j+=2)ornaments.push(function capitals(){
       for(let n=j;n<j+2;n++)column((n-2.5)*step,-.72,11.696,16.002,.893,'corinthian',m.marble,!front)
     })
     box(0,29.31,-1.19,W+.51,3.31,3.58,m.marble)
     for(let [y,h,d] of [[27.81,.165,.68],[28.13,.135,.59],[28.49,.126,.693],[30.26,.173,.753],[30.68,.127,.991],[31.12,.376,1.22]]){
       box(0,y,.094,W+.64,h,d,trim)
     }
     if(near)for(let j=-27;j<=27;j++)box(j*(W-.16)/54,30.814,.598,.271,.395,.431,m.marble)
     if(front){
       sign(0,29.377,.66,20.98,1.064,'NEW  YORK  STOCK  EXCHANGE','#e2be72','normal')
       pediment(0,31.37,.69,W+.42,8.31,3.84,m.gable??0xb7a797,trim)
       if(!far){
         ornaments.push(function allegories(){integrity(k,C)})
         if(near)ornaments.push(function carving(){exchangeOrnament(k,C,W,step)})
         if(!near)for(let t of sides)for(let j=0;j<6;j++){
           const x=t*(11.86+j*.949)
           rod(x,29.36,.62,x,29.36,.792,.318,shadow,10)
           rod(x,29.36,.79,x,29.36,.827,.214,m.marble,9)
         }
       }
     }
     box(0,35.58,-2.73,w,8.72,.766,m.marble)
     if(!front&&!far){
       for(let j=-3;j<=3;j++){
          let x=j*step
          box(x,29.355,.68,step*.861,1.372,.286,stone)
          box(x,29.365,.839,step*.782,1.129,.073,m.marble)
          decal(x,35.387,-2.265,2.734,7.411,glass)
          for(let s of sides){
            box(x+1.658*s,35.348,-2.172,.431,7.779,.433,m.marble)
            box(x+.464*s,35.452,-2.168,.086,7.521,.083,bronze)
          }
          for(let y of [33.31,35.443,37.17])box(x,y,-2.161,2.769,.138,.153,iron)
          box(x,35.313,-1.971,3.178,.211,.934,stone)
          box(x,36.32,-1.52,3.154,.067,.107,iron)
          if(near)for(let i=-9;i<=9;i++)box(x+.173*i,35.853,-1.52,.035,.909,.05,iron)
       }
     }
     box(0,39.82,-2.47,w+.23,.34,1.82,trim)
     if(!far){
       box(0,40.95,-2.37,w+.11,.284,.67,stone)
       for(let i=-36;i<=36;i++)box(i*w/73,40.39,-2.35,.175,1.08,.219,trim)
       if(near)for(let i=-16;i<=16;i++)box(i*w/34,39.29,-1.88,.542,.66,.71,stone)
     }
     if(front){
       ornaments.push(function flag(){cloth(0,19.744,.811,20.34,10.514,true)})
       if(!far){
         rod(-11.55,25.01,.826,11.55,25.01,.826,.059,iron,6)
         if(near)for(let j=-10;j<=10;j++){
            const x=j*1.013,y=24.943-.125*(cos(pi*j/20)**2)
            box(x,(y+25.06)/2,.831,.047,25.06-y,.09,m.iron)
            rod(x,y,.78,x,y,.907,.04,brass,6)
         }
         for(let i=-1;i<=1;i++){
           const x=11.11*i
           rod(x,11.28,.286,x,15.88,3.76,.068,iron)
           k.sphere(x,15.94,3.81,.12,.12,.12,gold)
           const angle=i===0?-.58:-.42+i*.23
           group(x,0,3.096,angle,()=>cloth(1.085,15,0,2.17,1.33,false,angle))
         }
       }
     }
     stage(k,...ornaments)
   }))
 }
 if(open)stage(k,function tradeHall(){window.WallExchange.build(k,C,b)})
}
// Cut into each surveyed bay to get physical shadow, return edges,
// and parallax through the brass drums. These are closed office doors.
function streetGlass(k,m){
 if(m.streetGlass)return m.streetGlass
 const glass=districtGlass(k)
 glass.name='Wall Street · showcase glass'
 glass.transparent=true
 glass.depthWrite=false
 glass.userData.noShadow=true
 glass.customProgramCacheKey=()=>k.eco?'redRoom eco':'redRoom'
 const ordinary=glass.onBeforeCompile
 glass.onBeforeCompile=s=>{
   ordinary(s)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     float edge=1.-abs(dot(normalize(faceW),normalize(siteW-cameraPosition)));
     diffuseColor.a=.192+.426*edge*edge;
     outgoingLight=outgoingLight*1.44+vec3(.007,.009,.008);
     #include <opaque_fragment>
   `)
 }
 return m.streetGlass=glass
}
function banking(k,C){
 const {m,T}=C
 if(m.banking)return m.banking
 const gilt=new T.MeshStandardMaterial({color:0xf5c669,metalness:.816,roughness:.213,envMapIntensity:2.22})
 // Raised, burnished edges catch long reflections from the narrow canyon
 // even when the street itself sits in shadow. Modulate the PMREM, so
 // these glints follow exposure in the rain and fade with the sky at dusk.
 gilt.customProgramCacheKey=()=>'Bankers · burnished brass'
 gilt.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 wsRay=normalize(reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix));
      vec3 wsPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
      float wsFire=wsRay.x+wsRay.z*.14+.174*wsRay.y+.013*(wsPoint.x+.8*wsPoint.z);
      float wsFine=clamp(1.-fwidth(wsFire)*12.,.0,1.);
      float wsBay=abs(fract(wsFire*5.433)-.5);
      float wsGlass=1.-smoothstep(.16,.199,wsBay);
      float wsRail=pow(max(0.,cos(wsFire*31.31)),14.);
      float wsBand=1.-smoothstep(.023,.119,abs(wsRay.y-.327));
      float wsReflect=.721+.242*smoothstep(-.61,.61,wsRay.y)+
          wsFine*(.62*wsRail-.323*wsGlass)+.639*wsBand;
      outgoingLight*=wsReflect;
      outgoingLight+=vec3(1.,.663,.226)*(.032+.048*wsFine*wsRail);
      #include <opaque_fragment>
    `)
 }
 const plaster=new T.MeshStandardMaterial({color:0xfff4da,roughness:.643,emissive:0xffecd3,emissiveIntensity:.204})
 const glass=streetGlass(k,m)
 const granite=new T.MeshStandardMaterial({color:0xa59b8c,roughness:.726})
 granite.name='Bankers Trust · honed granite'
 const slab=k.shared.citySlabMap
 if(slab){
   const y=k.frame().elements[13]
   granite.customProgramCacheKey=()=>'Wall Street ashlar'
   granite.onBeforeCompile=s=>{
     s.uniforms.wsSlab={value:slab};s.uniforms.wsLift={value:y}
     s.vertexShader='varying vec3 wsRock;uniform float wsLift;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       wsRock=vec3(position.x*normal.z-position.z*normal.x,position.y-wsLift,abs(normal.y));
     `)
     s.fragmentShader='varying vec3 wsRock;uniform sampler2D wsSlab;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 q=wsRock.xy;
       float h=(q.y-.756)/1.162;
       vec2 cell=vec2((q.x+.563*mod(floor(h),2.))*.482,h);
       vec2 tile=floor(cell);
       vec2 edge=abs(fract(cell+.5)-.5)*vec2(2.074,1.162);
       float seed=fract(dot(tile,vec2(12.1413,7.5817)));
       vec2 dirt=texture2D(wsSlab,q*vec2(.577,.031)).gr;
       vec2 rock=texture2D(wsSlab,q*.519+seed*.633).gr;
       vec2 chip=texture2D(wsSlab,q*.143+seed*.317).gr;
       float distanceToEdge=min(edge.x,edge.y)+.008*(rock.y-.421);
       float aa=max(.001,fwidth(q.y)+fwidth(q.x));
       float chisel=(1.-smoothstep(.002-.43*aa,.006+.43*aa,distanceToEdge))*min(1.,.011/aa);
       float lip=(1.-smoothstep(.006,.029,distanceToEdge))*min(1.,.031/aa);
       float stain=(1.-smoothstep(.0,.781,q.y))*dirt.y+.411*(1.-smoothstep(.011,.394,edge.x));
       vec3 flecks=vec3(.413,.434,.469)+mix(vec3(rock.x),rock.yxx,.296)*1.362+.719*chip.xxy;
       vec3 hue=mix(vec3(1.116,1.019,.976),vec3(.93,.955,1.043),seed);
       float dark=1.-smoothstep(.016,.456+.313*chip.y,q.y);
       vec3 wsFace=flecks*hue*(.963+.57*dirt.x-.367*stain+.174*lip-.698*chisel-.273*dark);
       wsFace*=.913+.226*smoothstep(.14,.551,chip.y);
       diffuseColor.rgb*=mix(wsFace,vec3(.971),wsRock.z);
     `)
   }
 }
 return m.banking={gilt,plaster,glass,granite}
}
function revolving(C,x,z,scale,phase){
 const {m,group:G,box:B,rod:R,lathe,decal}=C,{gilt,glass}=m.banking
 const D=(y,w)=>[y,w*scale]
 G(x,0,z,0,()=>{
    lathe(0,0,[D(.014,1.029),D(.035,1.016),D(.037,.001)],0x46423a,24)
    lathe(0,0,[D(.038,.957),D(2.506,.957)],glass,24)
    lathe(0,0,[D(.038,.982),D(.155,.982),D(.194,.941)],gilt,24)
    lathe(0,0,[D(2.391,.934),D(2.416,1.031),D(2.657,1.031),D(2.703,.968),D(2.714,.063)],gilt,24)
    lathe(0,0,[D(2.478,1.035),D(2.497,1.035)],0x5f4c35,24)
    R(0,.03,0,0,2.499,0,.056,gilt,10)
    R(0,2.409,0,0,2.472,0,.712*scale,m.light,16)
    for(let i=0;i<4;i++)G(0,0,0,pi*.5*i+phase,()=>{
       const X=.454*scale
       for(const y of [.197,2.371])B(X,y,0,X*2,.089,.053,gilt)
       B(X*2,.1+1.195,0,.059,2.295,.059,gilt)
       for(let t of sides)G(X,1.287,0,t<0?pi:0,()=>decal(0,0,.007,1.924*X,2.153,glass))
       R(.091,1.035,.073,2*X-.071,1.035,.073,.02,gilt,6)
       for(const q of [.125,X*2-.108])R(q,1.036,0,q,1.036,.081,.021,gilt,6)
    })
    for(let i=0;i<6;i++){
       const a=pi/4+(i%3)*pi/4+(i>2?pi:0)
       const X=sin(a)*.954*scale,Z=cos(a)*.954*scale
       R(X,.14,Z,X,2.461,Z,.034,gilt,6)
    }
 })
}
function vaultLamp(k,C,x,z,y){
 const {box:B,lathe,rod:R,m}=C,{gilt}=m.banking
 B(x,y,z+.049,.255,.852,.124,0x544738)
 for(let t of sides)B(x,y+.324*t,z+.223,.079,.056,.334,gilt)
 const Z=z+.383
 lathe(x,Z,[[y-.535,.02],[y-.432,.108],[y-.355,.18],[y-.302,.18]],gilt,8)
 lathe(x,Z,[[y+.3,.175],[y+.386,.193],[y+.441,.127],[y+.53,.051],[y+.611,.009]],gilt,8)
 R(x,y-.316,Z,x,y+.327,Z,.16,m.light,8)
 for(let j=0;j<6;j++){
    const X=x+sin(j*pi/3)*.165,A=Z+cos(j*pi/3)*.165
    R(X,y-.334,A,X,y+.315,A,.014,bronze,5)
 }
 k.night?.light(x,y,Z,0xffdead,.673,'lantern')
}
function vestibule(k,C,w,n){
 const {m,box:B,rod:R,decal}=C,{gilt,plaster}=banking(k,C)
 const bank=n===2,h=bank?4.461:5.19,Z=bank?.343:.076
 B(0,.007,-1.859,w+.083,.027,4.38,0x5c5144)
 B(0,h-.02,-1.871,w+.129,.064,4.421,plaster)
 // Coffer lanterns, marble dado, mirrored service wall and narrow uplights.
 B(0,h*.5,-3.876,w+.155,h,.157,m.ivory)
 B(0,h*.37,-3.77,w*.674,h*.651,.114,0x544338)
 for(let i=0;i<6;i++){
    let x=(i-2.5)*w*.094
    B(x,h*.37,-3.679,.021,h*.621,.118,gilt)
 }
 for(let s of sides){
    B(s*(w/2+.132),h*.5,-1.724,.295,h,3.901,m.ivory)
    B(s*(w/2-.07),.422,-1.954,.137,.837,3.941,0x695848)
    B(s*(w/2-.071),.859,-1.922,.149,.08,3.967,gilt)
    B(s*w*.415,h*.492,-3.678,.092,h*.868,.089,m.light)
    B(s*w*.329,h-.11,-1.96,.046,.055,3.574,m.light)
    B(s*(w*.5-.033),h*.498,Z,.134,h,.172,gilt)
    B(s*(w*.5-.106),h*.503,Z+.087,.02,h*.954,.021,0xfcdc99)
 }
 B(0,.032,.227,w+.108,.039,.629,0x706a59)
 for(let i=0;i<5;i++)B(0,.054,.354+i*.037,w-.185,.009,.014,gilt)
 for(let j=0;j<n;j++){
    const X=(j-(n-1)*.5)*(w-.21)/n
    revolving(C,X,bank?-.442:-.595,bank?1.025:1.087,1.013-.712*j)
    R(X,h-.126,-1.854,X,h-.06,-1.854,.337,m.light,13)
 }
 if(bank)B(0,2.182,Z,.141,4.343,.209,gilt)
 // A tall gridded transom, carried all the way over the revolving drums.
 const h0=2.752,h1=h-.162
 decal(0,(h0+h1)*.5,Z,w-.108,h1-h0,m.banking.glass)
 for(let i=0;i<n*4+1;i++)B((i/(4*n)-.5)*(w-.134),(h0+h1)*.5,Z+.062,i%2?.035:.072,h1-h0,.113,gilt)
 for(let Y of [h0,h1])B(0,Y,Z+.06,w,.141,.161,gilt)
 B(0,2.667,Z-.033,w+.04,.161,.427,0x665035)
 B(0,2.646,Z+.192,w+.111,.052,.058,gilt)
}
function annex(k,b,lod){
 const C=construction(k,b,lod),{box,m,glass,near,far,group,rod,column,door,arched,around,walls,office,decal,sign}=C
 const basePlan=[[-14.15,21.77],[3.9,22.08],[14.14,-16.81],[12.09,-21.61],[-13.2,-22.09]]
 if(!near)walls(basePlan,-2,11.55,m.marble)
 else{
    around(basePlan,(w,i)=>{
       if(i!==1&&i!==2)return decal(0,4.775,0,w+.009,13.55,m.marble,w,13.55)
       const x=(w+2.563)*.25,d=(w-2.563)*.5
       for(let s of sides)decal(s*x,4.775,0,d+.017,13.55,m.marble,d,13.55)
       box(0,-.95,-1.991,2.606,2.,4.14,stone)
       box(0,8.337,-.231,2.597,6.429,.462,m.marble)
    })
    C.cap(basePlan,11.55,slate)
 }
 office(basePlan,11.52,40.17,8,2.97)
 const shaft=[[-13.82,12.29],[6.2,12.27],[13.91,-16.81],[11.88,-21.46],[-13.13,-21.82]]
 office(shaft,40.08,89.66,12,2.86)
 office(rect(-.7,-5.68,18.02,26.88),89.54,100.19,3,2.79)
 box(-.64,102.44,-6.55,14.09,4.84,18.13,stone)
 around(basePlan,(w,i)=>{
   if(i===4)return
   box(0,11.15,.13,w+.17,.54,.72,m.marble)
   box(0,40.27,.11,w+.18,.3,.61,stone)
   if(far)return
   const n=[3,7,1,4,0][i],step=w/n
   for(let j=0;j<n;j++){
     const x=step*(j+.5)-w/2
     if(i===2||i===1&&j===3){
       if(near)group(x,.052,0,0,()=>{
         vestibule(k,C,2.567,1)
         for(let s of sides){
           vaultLamp(k,C,1.173*s,.114,3.065)
           box(1.176*s,1.651,.163,.253,.347,.189,m.banking.gilt)
           box(1.176*s,1.651,.262,.223,.313,.028,0x322f29)
           for(let j=0;j<4;j++)box(1.176*s,1.72-.04*j,.28,j===0?.105:.165,j===0?.023:.012,.007,gold)
         }
         box(0,5.531,.149,2.645,.792,.415,0x333132)
         for(let q of [-.367,.367])box(0,5.531+q,.38,2.617,.04,.059,m.banking.gilt)
         sign(0,5.553,.369,2.121,.39,'N Y S E','#f6db96')
         for(let j=-6;j<=6;j++)box(.186*j,6.126,.168,.082,.413,.241,stone)
       })
       else door(x,.11,.174,2.51,5.11,iron)
       for(let s of sides)column(x+1.81*s,.36,.113,6.41,.401)
       box(x,6.83,.26,5.02,.66,1.36,trim)
       sign(x,6.85,.964,4.41,.492,'11  WALL  STREET')
     }else{
       arched(x,.94,.061,step*.517,8.86,glass,stone,8)
       for(let z of [-1,0,1])box(x+.563*z,4.92,.121,.096,7.92,.158,iron)
       for(let y of [2.1,3.81,6.35])box(x,y,.173,w/n*.51,.153,.154,iron)
       if(near&&i===1){
         const W=step*.517
         for(let y of [.749,.841,2.21,3.912])box(x,y,.079,W+.365,y<1?.086:.046,y<1?.413:.377,y<1?trim:brass)
         for(let s of sides){
           box(x+s*(W*.5+.094),4.53,.07,.166,7.31,.226,m.marble)
           box(x+s*(W*.5+.034),4.53,.162,.038,7.36,.061,shadow)
         }
         for(let i=-4;i<=4;i++)box(x+i*.304,1.49,.246,.033,1.187,.032,bronze)
         for(let t of sides)box(x+t*(W*.5+.124),.361,.051,.354,.756,.286,stone)
       }
     }
   }
   box(0,41.08,.117,w+.07,.25,.461,trim)
   for(let j=1;j<w*1.66;j++)box(j*.6-w/2,40.74,.113,.179,.73,.189,stone)
   if(i===1&&near){
     for(let t of sides)streetFlag(k,C,'NYSE',t*step*1.996,6.78,.078,2.24,3.04,.612,t*1.837)
     for(let j=0;j<8;j++){
       let x=w*(j/7-.5)
       box(x,19.47,.241,1.337,15.09,.62,m.marble)
       box(x,26.81,.376,1.68,1.09,.737,trim)
       box(x,27.39,.409,1.86,.21,.933,stone)
       for(let q=-3;q<=3;q++)box(x+q*.141,26.88,.77,.062,.932,.125,shadow)
     }
     box(0,28.04,.205,w,1.07,.849,m.marble)
   }
 })
}
const hallSteps={H:3.222,top:21.44,foot:27.81,bottom:-27.78}
const hallWidth=28.38,hallX=12.87
const hallWalls=[rect(0,25,3.1,5.82)]
for(let side of sides){
 for(let j=0;j<8;j++)hallWalls.push(rect((j-3.5)*hallX/3.5,side===1?20.22:-25.47,1.61,1.62))
 hallWalls.push(rect(side*13.56,24.59,1.24,6.43))
}
function hallWalk(x,z){
 if(abs(x)>14.19||z>28.225||z< -27.78)return
 if(z>27.81)return .008
 const h=window.FederalRotunda?.walk(x,z)
 if(Number.isFinite(h))return h
 if(z>21.44)return Math.min(18,1+Math.floor((27.81-z)*18/6.37))*.179
 if(z>=16.84)return 3.222
 if(z< -26.35)return .209*Math.min(4,1+Math.floor((27.78+z)*4/1.43))
 if(z< -22.38)return .836
}
// Suspended interpretation banners at the three central intercolumniations.
// The hand-drawn building and medallion are original, on one 3-panel atlas.
function memorial(k,C){
 const {T,m,box,cloth,group,rod,near,far}=C
 const peak=20.706,z=20.042
 rod(0,peak-.26,z,0,28.47,z,.076,0x4b4947,8)
 if(!far){
   rod(0,21.428,z,0,21.749,z,.167,iron,8)
   for(let t of sides)rod(0,22.417,z,t*1.814,20.326,z-.237,.029,iron,5)
   group(0,26.737,z,-.374,()=>cloth(2.036,.37,0,4.183,2.16))
   k.sphere(0,28.479,z,.108,.146,.108,gold)
 }
 if(!near)return
 if(!m.history){
   const map=k.tex(768,768,c=>{
     for(let i=0;i<3;i++){
        c.save();c.translate(i*256,0)
        const r=k.rng(1789+97*i),o=i===1
        c.fillStyle='#1e2e56';c.fillRect(0,0,256,768)
        for(let j=0;j<89;j++){
           c.fillStyle=j%2?'#10162b25':'#94a3cc17';c.fillRect(r()*256,0,r()*12,768)
        }
        const white='#fcf3dd',gold='#ceae70',red='#e85454'
        function label(value,y,size,col=white,font='Georgia'){
           c.font=size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(value,128,y,217)
        }
        function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
        function dot(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()}
        for(let y of [7,751])rect(0,y,256,10,red)
        if(!o){
           label('I T   B E G A N',94,26,red,'Arial')
           label('HERE',151,66,white,'Arial')
           for(let y of [241,487])rect(0,y,256,3,gold)
           if(i===0){
             rect(0,244,256,242,'#c8b899')
             for(let n=0;n<8;n++)rect(13+n*3,466-n*4,230-n*6,3,'#836345')
             rect(31,329,194,108,'#73624d')
             rect(23,319,210,14,white)
             for(let n=0;n<7;n++){
                const x=34+n*30
                rect(x,330,12,108,'#ad9770');rect(x,330,8,108,white)
                rect(x-2,332,16,3,white);rect(x-1,435,15,3,'#fff6c9')
             }
             for(let n=0;n<52;n++)rect(16+n*2,317-n,224-4*n,1.5,n%4?'#e0d2af':white)
             rect(0,369,256,7,white);rect(126,247,3,23,'#816345')
           }else{
             rect(0,244,256,242,'#3f312a')
             dot(133,487,119,91,'#161819');rect(86,368,68,47,'#c1936b')
             for(let t of [-1,1])for(let j=0;j<8;j++)dot(117+68*t+j*3,309+j*11,23,31,j%3?'#afa699':'#cec2ab')
             dot(117,333,64,81,'#d6ab7e');dot(109,336,53,72,'#edd5ac')
             dot(118,283,69,24,'#e1d6bc')
             for(let t of [-1,1]){
                dot(97+31*t,326,19,5,'#705444');dot(95+31*t,332,9,5,'#372820')
                dot(117+70*t,349,11,18,'#b18d65')
             }
             dot(91,347,11,24,'#bc9164');dot(92,365,17,6,'#a87b59')
             dot(99,378,22,4,'#85513b')
             for(let j=0;j<27;j++)rect(59+j*2,410+j*2,98-j*3,4,j%3?white:'#c4b294')
           }
           label('first',579,59,red,'Georgia')
           label(i?'PRESIDENT':'CAPITAL',631,31,white,'Arial')
        }else{
           c.scale(1,1.793)
           label('F E D E R A L',82,26);label('H A L L',119,29)
           rect(35,153,186,2,gold);label('NATIONAL MEMORIAL',186,18)
           label('WALL STREET',246,16);label('NEW YORK',268,16)
           label('★',338,37,gold)
           rect(0,410,256,9,red)
        }
        c.restore()
     }
   })
   m.history=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.861,emissive:0x474445,emissiveMap:map})
 }
 for(let j=-1;j<=1;j++){
    const x=hallX*j/3.5,W=1.971,H=j?6.018:3.365,Z=z-.506
    const g=new T.PlaneGeometry(W,H,11,5),p=g.attributes.position,uv=g.attributes.uv
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      uv.setX(i,(u*.987+1.006+j)/3)
      p.setXYZ(i,x+p.getX(i),12.548-H*.5+p.getY(i),Z+(.027+.018*(1-v))*sin(14*u+v+j)+.02*sin(32*u+2*v))
    }
    g.computeVertexNormals();k.add(g,m.history)
    rod(x-W*.52,12.576,Z,x+W*.52,12.576,Z,.034,iron,5)
    rod(x-W*.51,12.535-H,Z,x+W*.51,12.535-H,Z,.023,bronze,5)
    for(let s of sides)rod(x+.722*s,12.536,Z,x+.722*s,13.159,Z,.018,iron,5)
 }
}
// The shallow gable spans both streets. Folding at the centreline
// carries the lantern over the drum without clipping the rake cornices.
function federalRoof(k,C){
 const {m,near,far,box,rod}=C
 const ridge=20.806,slope=3.784/14.31,a=Math.atan(slope),half=14.387
 const y=ridge-half*.5*slope,L=half/Math.cos(a)
 for(let s of sides){
    const x=s*half*.5
    box(x,y,-2.607,L,.201,48.26,0x716d63,0,0,-s*a)
    box(s*14.245,16.789,-2.59,.438,.288,48.402,stone)
    if(!far){
       box(s*14.35,16.562,-2.588,.246,.144,48.25,0x867665)
       for(let j=0;j<30;j++){
         const z=-26.411+1.638*j
         box(x,y+.131,z,L-.013,.087,.078,0x978b7e,0,0,-s*a)
       }
       if(near)for(let j=1;j<9;j++){
          const r=j*1.611
          box(s*r,ridge-r*slope+.098,-2.607,.067,.028,48.276,0x595954,0,0,-s*a)
       }
    }
 }
 box(0,ridge+.108,-2.61,.348,.154,48.251,0x8e8777)
 const N=far?10:near?40:24,Z=4.35
 const drum=new C.T.CylinderGeometry(2.615,2.615,1.101,N,1,true)
 k.add(drum,0x716961,new C.T.Matrix4().makeTranslation(0,20.4555,Z))
 rod(0,20.986,Z,0,21.115,Z,2.724,0x6c706d,N)
 rod(0,21.102,Z,0,21.354,Z,2.183,0x87999c,N)
 if(!far){
   rod(0,21.351,Z,0,21.403,Z,2.213,0x929d9d,N)
   for(let i=0;i<N;i++){
     const a=tau*i/N
     rod(2.21*sin(a),21.387,Z+2.21*cos(a),0,21.692,Z,.033,0x353a39,4)
   }
   k.sphere(0,21.692,Z,.291,.122,.291,0x64685c)
   for(let [x,z,w,d] of [[-6.32,-16.86,1.111,2.986],[2.411,-10.586,.898,1.814],[-3.217,-9.835,1.131,2.028]]){
      const h=ridge-abs(x)*slope+.287
      box(x,h,z,w,.68,d,0x908474)
      box(x,h+.397,z,w+.19,.168,d+.16,0x716357)
      if(near)for(let j=-2;j<=2;j++)box(x+j*w*.169,h+.504,z,.068,.061,d+.132,0x453f36)
   }
 }
}
// The flight is one continuous run of eighteen shallow stone steps. World
// coordinates keep the wear, joints and runoff aligned through the nosing.
function stairStone(k,b,m){
 if(m.stairStone)return m.stairStone
 const T=k.T,rng=k.rng(46723)
 const map=k.tex(192,192,(g,w,h)=>{
    const p=g.createImageData(w,h),d=p.data
    for(let i=0;i<d.length;i+=4){
       const s=191+rng()*64
       d[i]=s+2;d[i+1]=s;d[i+2]=s-2;d[i+3]=255
    }
    g.putImageData(p,0,0)
 },true)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(.911,.941);map.anisotropy=4
 const surface=new T.MeshStandardMaterial({color:0x89837c,map,bumpMap:map,bumpScale:.006,roughness:.777})
 surface.name='Federal Hall · worn steps'
 const origin=new T.Vector4(b.x,b.z,cos(b.ry),sin(b.ry)),Y=k.frame().elements[13]
 surface.onBeforeCompile=s=>{
    s.uniforms.fedBase={value:origin};s.uniforms.fedGrade={value:Y}
    s.vertexShader='varying vec4 fedP;uniform vec4 fedBase;uniform float fedGrade;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec2 q=mat2(fedBase.z,fedBase.w,-fedBase.w,fedBase.z)*(position.xz-fedBase.xy);
       fedP=vec4(q.x,position.y-fedGrade,q.y,abs(normal.y));
    `)
    s.fragmentShader='varying vec4 fedP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float row=floor((27.85-fedP.z)/.353889);
       float face=(row+1.)*.179-fedP.y;
       float slope=fract((27.85-fedP.z)/.353889);
       float x=fedP.x-(mod(row,2.)-.5)*.922;
       float dist=abs(fract(x/1.942+.5)-.5)*1.942;
       float dx=max(.002,fwidth(x));
       float joint=(1.-smoothstep(.003-dx*.5,.003+dx*.5,dist))*min(1.,.008/dx);
       float footpath=min(abs(abs(fedP.x)-3.68),abs(abs(fedP.x)-7.49));
       float wear=(1.-smoothstep(.124,2.139,footpath))*smoothstep(.0,.036,slope);
       float runoff=texture2D(map,vec2(fedP.x*.048,fedP.y*.003)).r;
       float dark=texture2D(map,vec2(fedP.x*.184,row*.021)).r;
       float polish=.917+(runoff-.72)*.37+(dark-.74)*.32;
       polish*=1.-.45*joint;
       polish*=1.-.31*smoothstep(.073,.179,face);
       polish*=.821+.209*smoothstep(1.463,2.317,abs(fedP.x));
       float upper=mix(.713,1.015,fedP.w);
       float lip=1.-smoothstep(.013,.052,abs(face));
       diffuseColor.rgb*=polish*(upper+.239*lip+.202*wear);
    `)
    k.night?.ground(s)
 }
 return m.stairStone=surface
}
function plinthLettering(k,C){
 const {m,T,decal}=C
 if(!m.insetLetters){
    const map=k.tex(1024,256,(g,w,h)=>{
       g.textAlign='center';g.textBaseline='middle'
       for(const [text,y,size] of [['W A S H I N G T O N',68,87],['A P R I L   3 0   ·   1 7 8 9',192,63]]){
          g.font='bold '+size+'px Georgia'
          g.fillStyle='#f9f1dc';g.fillText(text,w*.5,y+4,w*.95)
          g.fillStyle='#544d42';g.fillText(text,w*.5,y,w*.95)
          g.strokeStyle='#3b352c';g.lineWidth=1.062;g.strokeText(text,w*.5,y,w*.95)
       }
    },true)
    map.anisotropy=4
    m.insetLetters=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.82})
    m.insetLetters.userData.noShadow=true
 }
 decal(0,1.618,27.826,2.072,.643,m.insetLetters)
}
function federal(k,b,lod){
 const C=construction(k,b,lod,'federalStone'),{T,m,group,box,rod,near,far,glass,decal,sign,walls,column,door,arched,office,pediment}=C
 const width=hallWidth,H=hallSteps.H
 const open=near&&window.FederalRotunda
 stage(k,function standards(){memorial(k,C)},function lantern(){federalRoof(k,C)})
 if(open)stage(k,function rotunda(){window.FederalRotunda.build(k,C)})
 else{
   box(0,7.832,-2.72,width,17.813,39.28,m.buff)
   box(0,16.45,-2.51,width+.24,.735,46.24,m.ivory)
 }
 for(let s of sides){
   const front=s===1,y0=front?H:.836,z0=front?20.22:25.47,D=front?16.92:22.36
   group(0,0,0,front?0:pi,()=>stage(k,function portico(){
     const h=front?9.92:12.306
     // The projecting plinth ends at the top riser. Its previous full
     // depth duplicated the last tread and the flank of the rotunda.
     const landing=front?hallSteps.top:26.35
     if(!far)for(let j=-3;j<=3;j+=2){
       k.night?.light(j*hallX/3.5,y0+2.59,z0+.681,0xffdeae,1.32,'wash')
       if(front)k.night?.light(j*hallX/3.5,3.691,28.199,0xffcb91,.896,'wash')
     }
     box(0,(y0-1)/2,(landing+D-.21)/2,width+.076,y0+1,landing-D+.21,m.ivory)
     const columns=()=>stage(k,...[0,4].map(j=>function exteriorColumns(){
        for(let n=j;n<j+4;n++)column((n-3.5)*hallX/3.5,z0,y0,h,.934,'doric',m.ivory)
     }))
     box(0,14.798,z0-1.66,width+.142,3.35,5.67,m.ivory)
     for(let [y,w,d] of [[13.23,.29,.24],[14.66,.172,.27],[16.43,.173,.395],[16.68,.18,.614]])box(0,y,z0+1.23,width+.37,w,d,trim)
     if(!far){
       for(let j=-7;j<=7;j++){
         const x=j*1.834
         box(x,15.48,z0+1.215,.744,1.539,.38,m.ivory)
         for(let u of [-1,0,1])box(x+u*.208,15.48,z0+1.403,.062,1.419,.085,shadow)
         if(near)for(let i=-2;i<=2;i++)box(x+.142*i,14.602,z0+1.385,.061,.121,.086,trim)
       }
       for(let j=0;j<7;j++){
         const x=(j-3)*hallX/3.5
         box(x,y0+h-.024,z0-1.75,2.087,.108,3.06,shadow)
         box(x,y0+h-.108,z0-1.75,1.81,.066,2.809,m.ivory)
       }
     }
     pediment(0,16.92,z0+1.314,width+.24,3.784,5.23,m.gable??0xd1c5b2,trim)
     if(near){
        // Horizontal marble joints in the shallow tympanum.
        for(let row=0;row<5;row++){
          const span=12.189-2.377*row,y=17.27+.544*row
          box(0,y,z0+1.321,span*2,.019,.022,0xad9c86)
          for(let j=-8;j<=8;j++){
             const u=1.763*j+(row%2)*.882
             if(abs(u)<span-2.171)box(u,y+.271,z0+1.322,.021,.506,.02,0xb6a591)
          }
        }
        for(let j=-7;j<=7;j++){
           const x=1.834*j
           box(x,16.561,z0+1.493,.782,.276,.577,stone)
           box(x,16.429,z0+1.544,.734,.077,.558,trim)
        }
     }
     if(far)return columns()
     const z=D+.042
     for(let j of [-1,0,1]){
       const x=7.46*j,w=j?2.01:2.93,h=j?4.11:5.22
       if(j===0||front){
         if(j||!open)door(x,y0,z,w,h,bronze,false)
         for(let t of sides)box(x+(w*.5+.163)*t,y0+h*.5,z+.15,.28,h,.34,m.ivory)
         box(x,y0+h+.142,z+.216,w+.71,.29,.48,trim)
         box(x,y0+h+.376,z+.216,w+.95,.143,.591,stone)
       }else for(let q=0;q<2;q++)for(let t of sides){
          const X=x+1.55*t,Y=3.86+q*5.1
          decal(X,Y,z,1.68,3.33,glass)
          if(near){
             box(X,Y-1.729,z+.141,2.127,.158,.437,trim)
             box(X,Y+1.746,z+.104,2.013,.212,.345,m.ivory)
             for(let u of sides)box(X+u*.894,Y,z+.084,.151,3.434,.177,stone)
             box(X,Y,z+.036,.057,3.369,.052,bronze)
             for(let j=-1;j<=1;j++)box(X,Y+j*.843,z+.064,1.63,.059,.042,bronze)
          }
       }
     }
     if(front){
       sign(0,9.404,z+.058,4.13,.488,'FEDERAL HALL','#d6b77d','normal','#342f2a')
       if(near){
         box(0,9.404,z+.014,4.409,.599,.046,bronze)
         box(0,8.928,z+.126,4.496,.088,.458,base)
         for(let s of sides){
            const u=s*7.46
            decal(u,y0+2.158,z+.195,1.777,3.626,glass)
            for(let i=-1;i<=1;i++)box(u+i*.478,y0+2.172,z+.227,.043,3.631,.063,bronze)
            for(let i=0;i<4;i++)box(u,y0+.658+.87*i,z+.224,1.816,.048,.061,bronze)
            box(13.56*s,2.417,27.948,1.13,1.514,.109,bronze)
            box(13.56*s,2.417,28.014,1.04,1.411,.057,0x493f32)
            sign(13.56*s,2.817,28.058,1.019,.154,'FEDERAL HALL','#dcb278')
            sign(13.56*s,2.647,28.061,1.014,.081,'NATIONAL MEMORIAL','#dcb278')
            for(let j=0;j<8;j++)box(13.56*s,2.461-.064*j,28.055,.77+.236*sin(j*.426),.024,.022,brass)
         }
       }
     }
     if(near)for(let j=-3;j<=3;j++){
        const x=j*3.677
        for(let u of [-1,1])for(let d of [z0-.088,z0-3.426])box(x+u*.941,y0+h-.17,d,1.713,.067,.197,stone)
        for(let d of [z0-.188,z0-3.167])box(x,y0+h-.153,d,.288,.211,.297,iron)
     }
     columns()
   }))
 }
 stage(k,function washingtonSteps(){
 // The street paving is .19 m below grade. A granite apron at the foot
 // of the eighteen stairs gives the first step the same rise as the rest.
 box(0,-.115,28.017,hallWidth,.246,.416,0x8d8883)
 if(near)for(let i=-11;i<=11;i++)box(1.212*i,.01,28.017,.011,.006,.41,base)
 // Matching ordinary steps and collision heights, even beside the monument.
 // Tread ends return into the stone cheeks.
 const clearSpan=2*(13.56-1.26/2),granite=near?stairStone(k,b,m):0x766e65
 for(let j=0;j<18;j++){
   let z=27.81-(j+.5)*6.37/18
   box(0,.179*(j+1)/2-.52,z,clearSpan,.179*(j+1)+1.04,6.37/18,granite)
   if(!far)box(0,.179*(j+1)-.022,z+.177,clearSpan,.05,.051,granite)
 }
 for(let j=0;j<4;j++)box(0,.209*(j+1)/2-.32,-27.78+(j+.5)*1.43/4,width,.209*(j+1)+.64,1.43/4,stone)
 for(let s of sides){
   box(13.56*s,1.249,24.66,1.26,4.316,6.44,m.ivory)
   box(13.56*s,3.515,24.66,1.44,.233,6.461,m.marble)
   if(!far){
     for(let i=-4;i<=4;i++)box(14.192*s,8.08,-2.67+4.53*i,.398,10.72,1.96,m.ivory)
     box(14.19*s,13.48,-2.67,.51,.426,39.42,trim)
     rod(11.19*s,.89,27.65,11.19*s,4.12,21.39,.035,iron)
     for(let q=0;q<=6;q++)rod(11.19*s,q*.51,27.65-q*1.041,11.19*s,.91+q*.533,27.65-q*1.041,.026,iron)
   }
 }
 box(0,1.1,25.18,3.16,3.16,5.24,m.ivory)
 box(0,2.759,25.23,3.52,.215,5.41,m.marble)
 box(0,3.591,25.69,1.828,1.63,1.96,m.ivory)
 box(0,4.422,25.69,2.017,.196,2.08,stone)
 box(0,4.57,25.69,1.791,.134,1.84,m.patina)
 if(!far){
   k.night?.light(-2.264,7.865,29.647,0xffe4bf,1.987,'flood')
   k.night?.light(2.061,7.071,27.772,0xffcea8,.662,'wash')
   if(!near){
     rod(0,4.64,25.73,0,7.49,25.73,.413,m.patina,8)
     k.sphere(0,7.832,25.78,.261,.362,.281,m.patina)
     rod(-.26,7.41,25.8,-1.174,6.791,25.945,.148,m.patina,5)
   }
   for(let [y,d,h,w,paint] of [[.164,5.59,.332,3.583,stone],[.396,5.513,.135,3.439,m.ivory],[2.487,5.337,.124,3.351,stone],[2.612,5.44,.081,3.499,trim],[2.887,5.538,.142,3.611,stone]])box(0,y,25.162,w,h,d,paint)
   for(let [y,d,h,w,paint] of [[3.097,2.064,.294,2.053,m.marble],[3.274,2.006,.131,1.961,stone],[4.195,2.064,.146,2.081,trim]])box(0,y,25.69,w,h,d,paint)
   plinthLettering(k,C)
   if(near){
      for(let s of sides){
        for(let i=-8;i<=8;i++)box(1.616*s,2.398,25.225+i*.296,.148,.279,.164,m.marble)
        box(1.42*s,1.214,27.82,.147,1.442,.113,stone)
        for(let n=0;n<9;n++){
           const x=(n+.5)*.159*s
           box(x,2.384,27.859,.096,.283,.158,m.marble)
           box(x,3.968,26.688,.09,.252,.128,stone)
        }
      }
      for(let s of sides){
        group(10.06*s,0,18.536,-.066*s,()=>{
          box(0,4.185,0,1.344,1.92,.133,iron)
          box(0,4.186,.081,1.221,1.776,.054,0x6a6757)
          sign(0,4.825,.127,1.174,.241,'Federal Hall','#f8dfaf','bold','#322826')
          box(0,4.273,.124,1.114,.815,.037,0xac9374)
          for(let j=-3;j<=3;j++)box(j*.124,4.268,.159,.066,.554,.087,m.ivory)
          C.poly([[-.541,4.543,.207],[.541,4.543,.207],[0,4.682,.207]],trim,[0,1,2])
          sign(0,3.644,.136,1.095,.114,'NATIONAL MEMORIAL','#f8dfaf','bold','#282728')
        })
      }
   }
   for(let x of [-2.91,2.91]){
     rod(x,.034,28.07,x,.923,28.07,.048,iron)
     rod(x,.912,28.07,x,.912,27.12,.049,iron)
   }
   if(near)stage(k,function bronzeStatue(){washington(k,C,0,4.634,25.73,3.644)})
 }
 })
}

// Trinity Broadway. The front flight leads to the west end of the nave.
// The arcade follows the 5.36 m pitches established by the side windows.
const naveX=3.45,floorY=.894,porchX=3
const pewRows=[...Array.from({length:11},(_,n)=>18.255-n*1.218),...Array.from({length:11},(_,n)=>2.008-n*1.218)]
const arcades=Array.from({length:9},(_,n)=>20.52-n*5.36)
const gardenFloor=.046
const beds=[
 [-34,-26.8,27,37.23],[-21.224,-11,27,37.23],[-34,-25.617,-3.55,23.41],[-22.591,-12,-3.55,23.41],[-34.1,-25.511,-31.7,-6.917],
 [-7.272,-.56,27.082,30.57],[10.541,22.47,26.448,30.65],
 [18.47,23.476,-6.638,16.577],[27.021,51.112,-33.854,-18.465],[54.655,65.201,-33.854,-18.465],
 [27.024,51.113,-15.788,8.863],[54.65,65.2,-15.788,8.863],
 [27.027,51.119,11.57,29.934],[54.664,65.207,11.57,36.994]
]
function churchStep(x,z){
 if(x<-36.6||x>66.76||z< -35.18||z>39.91)return
 if(z< -15.39&&z> -25.279&&abs(x-naveX)<5.796&&window.TrinityNave?.grade)return window.TrinityNave.grade(z)
 if(z>=36.462)return gardenFloor
 if(z>=33.749&&abs(x-3)<3.19)return .149*Math.min(6,1+Math.floor((36.462-z)/.472))
 if(z<33.749&&z>=23.83&&abs(x-3)<5.978||z<23.995&&z> -26.222&&abs(x-naveX)<11.902)return floorY
 for(let [a,b,c,d] of beds)if(x>=a&&x<=b&&z>=c&&z<=d)return gardenFloor+.112
 return gardenFloor
}
function churchBlock(x,z){
 if(x<-36.94||x>66.9||z<-36.34||z>40.49)return false
 let u=abs(x-naveX),t=abs(x-porchX)
 if(hypot(t-5.46,z-33.19)<1.791)return true
 if(z<34.29&&z>23.954&&t>4.769&&t<6.068)return true
 if(z>=33.794&&z<36.462)return abs(t-3.21)<.184||z<35.671&&t>=(window.TrinityNave?.build&&z>34.461?2.932:1.625)&&t<6.976
 if(z>=23.854&&z<33.796&&t<6.293){
   if(z>31.417&&window.TrinityNave?.build)return t>1.493
   if(z>32.583||z<25.013)return t>1.587
   return t>4.65
 }
 if(z> -26.471&&z<=24.285&&u<12.21){
   if(z< -21.511||u>10.912)return true
   if(z>22.778)return t>1.583
   if(z< -11.265&&window.TrinityNave?.block)return window.TrinityNave.block(x-naveX,z)
   if(z< -15.333&&u>5.033)return true
   if(z< -11.265&&u>5.635)return true
   if(z< -11.545&&z> -16.729&&u>2.837&&u<4.972)return true
   if(z< -16.7&&u<2.967)return true
   if(u>1.582&&u<5.921&&pewRows.some(d=>abs(d-z)<.434))return true
   if(abs(u-6.693)<.749&&arcades.some(v=>abs(v-z)<.676))return true
   return false
 }
 if(z>18.333&&z<24.335&&x>-13.156&&x<19.346)return true
 if(x> -22.375&&x< -8.014&&z>-28.402&&z< -5.33)return true
 if(x>5.162&&x<21.742&&z> -27.915&&z< -8.87)return true
 return yardBlock(x,z)
}
const yardTrees=[[-29.713,20.469],[-29.664,31.49],[-14.231,31.756],[-15.766,10.172],[-30.773,-13.738],[-31.118,-27.597],
 [21.345,4.56],[21.845,15.263],[18.74,28.88],[36.391,25.471],[43.637,27.882],[59.137,24.484],[63.482,17.634],[57.67,3.044],
 [35.741,3.482],[45.118,-12.813],[30.663,-12.573],[31.29,-23.663],[41.36,-28.124],[60.387,-28.399]]
const gates=[[-34.03,-25.377],[-22.317,-2.18],[7.97,25.363],[28.143,66.47]]
function yardBlock(x,z){
   if(abs(x+27.251)<2.119&&abs(z-5.618)<1.804||abs(x-60.117)<2.489&&abs(z-32.021)<2.392)return true
   for(let [a,b,c,d] of beds)if(x>a+.217&&x<b-.217&&z>c+.217&&z<d-.217)return true
   return false
}
function trinityFinish(k,m){
 if(m.abbey)return m.abbey
 const T=k.T,rng=k.rng(18469)
 const map=k.tex(512,512,c=>{
    c.fillStyle='#9e907f';c.fillRect(0,0,512,512)
    for(let j=-1;j<17;j++)for(let i=-1;i<17;i++){
       c.save();c.translate(i*32,j*32)
       c.rotate(pi*.25)
       c.fillStyle=(i+j)%2?'#d2c3ac':['#945a44','#89534a','#7f4940','#b48f74','#73737b','#88847a'][Math.floor(rng()*6)]
       c.fillRect(-21.75,-21.75,43.5,43.5);c.restore()
    }
    for(let i=0;i<17000;i++){
       c.fillStyle=i%2?'#fbf1c515':'#311a1820';c.fillRect(rng()*512,rng()*512,rng()*4.3,1.1)
    }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.2323,.2323)
 const transept=k.tex(512,768,c=>{
    const colors=['#141c72','#364baa','#5a66aa','#341c55','#7c364c','#9c252e','#4e95bc','#87313e','#474b99']
    c.fillStyle='#272435';c.fillRect(0,0,512,768)
    const line=(x,y,X,Y,width,col)=>{c.beginPath();c.strokeStyle=col;c.lineWidth=width;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
    const egg=(x,y,w,h,col,edge='#181526',stroke=1.36)=>{
      c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=stroke;c.stroke()
    }
    for(let j=0;j<72;j++)for(let i=-1;i<35;i++){
       const x=(i+j%2*.5)*16,y=j*11
       c.fillStyle=colors[~~(rng()*colors.length)];c.beginPath();c.moveTo(x-7.53,y);c.lineTo(x,y-10.42);c.lineTo(x+7.53,y);c.lineTo(x,y+10.39);c.fill()
    }
    for(let i=0;i<7;i++){
       let x=(i+.5)*512/7
       for(let s of sides){
          line(x+s*35.86,0,x+s*35.86,768,6.51,'#181421')
          line(x+s*31.28,0,x+s*31.28,768,1.81,'#f1b65d')
          for(let j=0;j<79;j++)egg(x+s*31.56,j*9.78,1.85,2.21,j%2?'#ce5031':'#b4cfe8')
       }
       for(let j=0;j<4;j++){
          let y=138+j*181+abs(i-3)*28
          for(let s of sides){
             for(let l=0;l<3;l++){
                line(x,y-119+l*5,x+s*29.5,y-78+l*5,2.39,l%2?'#efca71':'#46313d')
                line(x+s*27.3,y-80,x+s*27.3,y+29,2.52,'#ffcf88')
             }
          }
          egg(x,y-44,22,23,'#e7b351','#f9dc7e',2.338)
          egg(x,y-46,12,17,(i+j)%2?'#462420':'#805432')
          egg(x,y-42,9.25,12.6,i%2?'#f1bbbb':'#d6ae74')
          egg(x,y-35,5.78,3.11,'#884431')
          for(let s of sides)line(x+2*s,y-42,x+6*s,y-43,1.3,'#161125')
          const color=['#b4372c','#26868a','#0d346c','#da6321','#95558d','#5578a0','#6f2520'][(i*2+j*5)%7]
          egg(x,y+3.6,17.69,38,color)
          for(let s of sides){
             line(x+s*20,y+31,x+s*11,y-23,5,'#e2c6b8')
             line(x+s*4,y+24,x+s*7,y-21,1.77,'#dda55b')
             line(x+s*4,y-4,x+s*15,y-13,4,'#eed4a3')
          }
          for(let s of [-1,0,1])line(x-28,y+47+s*5,x+28,y+47+s*5,3,'#e6bd76')
       }
    }
    for(let i=0;i<58000;i++){c.fillStyle=i%2?'#ffecb526':'#17192862';c.fillRect(rng()*512,rng()*768,2.1,2.2)}
 })
 const panel=k.tex(256,512,c=>{
    c.fillStyle='#443027';c.fillRect(0,0,256,512)
    for(let i=0;i<530;i++){c.fillStyle=i%2?'#1108071f':'#edc5a115';c.fillRect(rng()*256,rng()*512,1.19,27+rng()*137)}
    for(let x of [0,128])for(let y of [0,256]){
       c.fillStyle='#8d6342';c.fillRect(x,y,125,251)
       c.fillStyle='#291813';c.fillRect(x+7,y+7,112,236)
       c.fillStyle='#734229';c.fillRect(x+14,y+14,96,218)
       c.fillStyle='#4a2c1d';c.fillRect(x+18,y+18,88,213)
    }
 })
 function finish(color,emissive,roughness=.7){return new T.MeshStandardMaterial({color,emissive,roughness})}
 const shadowTex=k.tex(96,96,c=>{
    let p=c.createRadialGradient(48,48,2,48,48,47)
    p.addColorStop(0,'#0f0805de');p.addColorStop(.5,'#140d0988');p.addColorStop(1,'#0e0d0900')
    c.fillStyle=p;c.fillRect(0,0,96,96)
 })
 return m.abbey={
   tiles:new T.MeshStandardMaterial({map,roughness:.37,emissiveMap:map,emissive:0x685241}),
   memorial:new T.MeshStandardMaterial({map:transept,emissiveMap:transept,emissive:0xfff8f3,emissiveIntensity:1.24,roughness:.212}),
   window:new T.MeshStandardMaterial({map:transept,emissiveMap:transept,emissive:0xa9a8bd,roughness:.245}),
   panel:new T.MeshStandardMaterial({map:panel,emissiveMap:panel,emissive:0x64442d}),
   ao:new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.67}),
   stone:finish(0xb7b0a2,0x635b52),light:finish(0xe5d9bc,0x807970),
   rim:finish(0x827565,0x453933),wood:finish(0x673721,0x321a11,.52),
   gilt:finish(0xd9b871,0x8c6232,.38),lamp:new T.MeshBasicMaterial({color:0xfff1ce})
 }
}

// Connecticut brownstone worked in deep, irregular horizontal courses. UVs
// derived from whole-site positions so the courses continue around end piers,
// independently of cylinder tessellation and the mesh's local unit dimensions.
function fleck(k,m){
 if(m.noise)return m.noise
 const T=k.T,rng=k.rng(730381),n=256,a=new Uint8Array(n*n*4)
 const s=Array.from({length:7},(_,i)=>Float32Array.from({length:1<<(2*i+2)},()=>rng()))
 function band(j,x,z){
    const size=2<<j,mask=size-1,X=x*size,Y=z*size,A=Math.floor(X),B=Math.floor(Y)
    const t=X-A,u=Y-B,p=s[j]
    return (1-u)*((1-t)*p[A+B*size]+t*p[((A+1)&mask)+B*size])+u*((1-t)*p[A+((B+1)&mask)*size]+t*p[((A+1)&mask)+((B+1)&mask)*size])
 }
 for(let i=0;i<n*n;i++){
    const x=i%n/n,z=(i>>8)/n
    a[i*4]=255*(.38*band(1,x,z)+.24*band(2,x,z)+.187*band(3,x,z)+.129*band(4,x,z)+.064*band(5,x,z))
    a[i*4+1]=255*(.38*band(4,x,z)+.41*band(5,x,z)+.21*band(6,x,z))
    a[i*4+2]=255*rng();a[i*4+3]=255
 }
 const tex=m.noise=new T.DataTexture(a,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
function quarried(k,m){
 const rock=new k.T.MeshStandardMaterial({color:0x9c6750,roughness:.858})
 rock.customProgramCacheKey=()=>'Wall sandstone v4'
 rock.onBeforeCompile=s=>{
   s.uniforms.wStone={value:fleck(k,m)}
   const code='varying vec3 siteStone,stoneAxis;\n'
   s.vertexShader=code+s.vertexShader.replace('#include <begin_vertex>',`
     siteStone=position;
     stoneAxis=normal;
     #include <begin_vertex>
   `)
   s.fragmentShader=code+`
     uniform sampler2D wStone;
     float jointRandom(vec2 q){
       vec3 t=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
       t+=dot(t,t.yzx+23.9);
       return fract((t.x+t.y)*t.z);
     }
   `+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 p=siteStone-vec3(102.773,8.1,1863.463);
     vec2 nl=normalize(stoneAxis.xz+vec2(.00001));
     vec2 uv=vec2(abs(nl.x)>.76?p.z:p.x,p.y);
     if(abs(stoneAxis.y)>.893)uv=p.xz;
     vec3 lichen=texture2D(wStone,uv*.146+vec2(.085,.34)).rgb;
     vec3 noise=texture2D(wStone,uv*vec2(.43,.731)).rgb;
     float sand=texture2D(wStone,uv*vec2(.721,3.281)).g;
     float wash=texture2D(wStone,uv*vec2(.714,.091)).r;
     vec2 local=uv+vec2(.011*(noise.g-.5)+.005*(noise.b-.5),.006*(noise.g-.5)+.002*(lichen.b-.5));
     float h=.391;
     float row=floor((local.y+.068)/h);
     float n=jointRandom(vec2(row,0.));
     float w=.694+n*.617;
     vec2 grid=vec2(local.x/w+.29+.463*mod(row,2.)+n*.211,(local.y+.068)/h);
     vec2 low=fract(grid)*vec2(w,h),high=vec2(w,h)-low;
     float coarse=min(min(low.x,high.x),min(low.y,high.y));
     float pixel=max(.0007,.45*length(fwidth(uv)));
     float depth=mix(.009,.026,smoothstep(.289,.807,noise.g));
     float mask=1.-smoothstep(.025,.095,pixel);
     float edge=smoothstep(depth-pixel,depth+pixel,coarse);
     float shade=jointRandom(floor(grid)),warm=jointRandom(floor(grid)+13.);
     vec3 paint=mix(vec3(.226,.145,.104),vec3(.482,.342,.266),shade*.56+warm*.222+.119);
     float mineral=.902+.719*(lichen.r-.5)+.322*(noise.g-.5)+.211*(sand-.5)+.176*(noise.b-.5)+.216*(wash-.5);
     paint*=max(.32,min(1.36,mineral));
     float stain=smoothstep(.58,.77,wash)*(.192+.316*smoothstep(.6,.83,lichen.r));
     paint*=1.-stain;
     float grime=1.-smoothstep(-.15,1.918,p.y+1.5*(lichen.g-.612));
     paint=mix(paint,paint*vec3(.473,.594,.48),grime*.816);
     vec3 mortar=mix(vec3(.077,.045,.028),vec3(.242,.202,.171),smoothstep(.31,.656,sand));
     vec3 stoneFinish=mix(mortar,paint,.531+.469*edge);
     float lip=smoothstep(.009,.022,coarse)*(1.-smoothstep(.026,.046,coarse));
     stoneFinish*=.676+.324*edge+.29*lip*step(high.y,low.y)-.108*lip*step(low.y,high.y);
     diffuseColor.rgb=mix(paint*.928,stoneFinish,mask);
   `)
 }
 return rock
}
function slateRoof(k,m){
 if(m.sheet)return m.sheet
 const T=k.T,rng=k.rng(167)
 const map=k.tex(512,512,c=>{
    c.fillStyle='#455054';c.fillRect(0,0,512,512)
    for(let x=0;x<512;x+=32){
       let value=106+rng()*29|0
       c.fillStyle='rgb('+value+','+(value+6)+','+(value+8)+')'
       c.fillRect(x+1,0,30,512)
       c.fillStyle='#c3c6b9';c.fillRect(x+2,0,1,512)
       for(let z=0;z<3;z++){c.fillStyle='#57544d';c.fillRect(x+1,20+154*z+rng()*48,31,1)}
    }
    for(let i=0;i<12192;i++){
       c.fillStyle=i%2?'#a899820f':'#393a3814'
       c.fillRect(rng()*512,rng()*512,1.63+rng()*7,1.2+rng()*20)
    }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.134,.134)
 return m.sheet=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.021,roughness:.55,metalness:.183})
}

const churchWalls=gates.map(([a,b])=>rect((a+b)/2,39.82,b-a,.419))
function church(k,b,lod){
 const C=construction(k,b,lod),{T,m,group,box,rod,near,far,decal,poly,lathe,bevel,pediment,door}=C
 const sandstone=far?(k.night?(m.churchRed??=m.red.clone()):m.red):(m.brownstone||=quarried(k,m)),M=3,z=33.81
 k.night?.wash(sandstone,'Trinity sandstone',`
   vec2 nxTower=abs(nxStone.xz-vec2(3.,27.81));
   float nxH=nxStone.y;
   float nxBell=1.-smoothstep(6.43,8.22,max(nxTower.x,nxTower.y));
   float nxAngle=dot(nxNormal,vec3(.364,-.493,.783));
   float nxSide=.156+.637*max(.0,nxAngle)+.25*abs(nxNormal.x);
   float nxArch=exp2(-.35*pow(abs(min(nxTower.x,nxTower.y)-5.46),2.));
   float nxPower=(.221+.729*nxArch)/(1.+.069*abs(nxH-7.167));
   nxPower+=.523/(1.+.177*abs(nxH-33.46));
   float nxSpire=1.012/(1.+.057*abs(nxH-45.319));
   nxPower=mix(nxPower,nxSpire,smoothstep(43.24,47.46,nxH));
   nxPower=mix(.221/(1.+.057*abs(nxH-5.)),nxPower,nxBell);
   nxLamp=diffuseColor.rgb*vec3(1.246,1.007,.771)*nxPower*nxSide;
 `)
 const roof=far?slate:slateRoof(k,m),brace=0x72624d
 const cone=(x,y,z,r,h,n,paint)=>{
   const g=new T.ConeGeometry(r,h,n,1,h<.4)
   k.add(g,paint,new T.Matrix4().makeTranslation(x,y+h/2,z))
 }
 if(!m.lead){
   const rng=k.rng(1846)
   const map=k.tex(256,512,(c,w,h)=>{
     c.fillStyle='#161b24';c.fillRect(0,0,w,h)
     const colors=['#523b35','#364352','#525654','#533b40','#476070','#756758','#483f3e','#76472d']
     for(let y=0;y<34;y++)for(let x=-1;x<=8;x++){
       const X=x*32+(y%2)*16,Y=y*16
       c.fillStyle=colors[Math.floor(rng()*colors.length)]
       c.beginPath();c.moveTo(X-14,Y);c.lineTo(X,Y-15);c.lineTo(X+14,Y);c.lineTo(X,Y+15);c.fill()
     }
     c.strokeStyle='#120e12';c.lineWidth=4
     for(let i=1;i<8;i++){c.beginPath();c.moveTo(0,64*i);c.lineTo(w,64*i);c.stroke()}
   })
   m.lead=new T.MeshStandardMaterial({map,roughness:.31,metalness:.2})
    k.night?.tint(m.lead,'lantern',1.324)
   const dial=k.tex(256,256,c=>{
     c.translate(128,128);c.fillStyle='#151c1a'
     c.beginPath();c.arc(0,0,126,0,tau);c.fill()
     c.strokeStyle='#bf8d4b';c.lineWidth=5
     for(let r of [87,122]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
     c.fillStyle='#f7ce72';c.font='bold 20px Georgia';c.textAlign='center';c.textBaseline='middle'
     for(let t of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
       c.fillText(t,0,-105,47);c.rotate(pi/6)
     }
     if(!k.night){
       c.strokeStyle='#f5cb74';c.lineWidth=7;c.beginPath();c.moveTo(-51,-27);c.lineTo(0,0);c.lineTo(29,-73);c.stroke()
     }
   })
   m.dial=new T.MeshStandardMaterial({map:dial,roughness:.613,alphaTest:.44})
   if(k.night)m.dial.onBeforeCompile=s=>{
     k.night.clock(s)
     s.uniforms.wsHour={get value(){return k.atmosphere?.hour??14.5}}
     s.fragmentShader=`
       uniform float wsHour;
       float wsHand(vec2 p,float turns,float reach,float width,float pixel){
          vec2 dir=vec2(sin(turns*6.2831853),cos(turns*6.2831853));
          float d=length(p-dir*clamp(dot(p,dir),-.034,reach));
          return 1.-smoothstep(width-pixel,width+pixel,d);
       }
     `+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 dial=vMapUv-.5;
       float px=max(.0005,.51*length(fwidth(dial)));
       float big=wsHand(dial,wsHour,.316,.011,px);
       float small=wsHand(dial,wsHour/12.,.223,.016,px);
       float pivot=1.-smoothstep(.024-px,.024+px,length(dial));
       float ink=max(pivot,max(small,big))*(1.-smoothstep(.049,.169,px));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.956,.674,.217),ink);
     `).replace('#include <opaque_fragment>',`
       outgoingLight+=nxCycle.x*diffuseColor.rgb*vec3(1.439,1.145,.73);
       #include <opaque_fragment>
     `)
   }
 }
 // Two joined circular arcs create the pointed tracery rather than a half-circle.
 function lancet(x,y,d,w,h,panes=2,type=0){
   const r=w/2,top=y+h,shoulder=top-r*1.35,H=shoulder-y
   const rim=Math.min(.214,w*.094),mat=type===1?black:m.lead
   decal(x,y+H/2,d,w,H,mat)
   if(far){poly([[x-r,shoulder,d],[x+r,shoulder,d],[x,y+h,d]],0x292628,[0,1,2]);return}
   const n=near?6:4
   for(let s of sides){
     const point=(fraction)=>{
       const t=pi*fraction/3
       return [x+s*r*(2*cos(t)-1),shoulder+(top-shoulder)*sin(t)/sin(pi/3)]
     }
     for(let j=0;j<n;j++){
       const [ax,ay]=point(j/n),[bx,by]=point((j+1)/n)
       const p=[[ax,ay,d],[bx,by,d],[x,shoulder,d]]
       poly(p,0x272631,s===1?[0,1,2]:[0,2,1])
       bevel(ax,ay,bx,by,d+.12,rim,.263,ochre)
       if(near&&w>1.8)bevel(ax+s*.153,ay+.17,bx+s*.153,by+.17,d+.047,rim*.69,.121,earth)
     }
     box(x+s*r,y+H*.5,d+.1,rim,H,.26,ochre)
   }
   box(x,y-.08,d+.083,w+.26,.19,.385,brown)
   if(type===1){
     door(x,y,d+.04,w*.91,H*.91,black,false)
     if(near)for(let j=-3;j<=3;j++)box(x+w*j*.111,y+.46*H,d+.24,.049,.81*H,.088,brass)
   }else if(type===2){
     for(let i=0;i<14;i++)box(x,y+H*(i+.5)/14,d+.068,w*.94,.119,.17,iron,0,-.22)
     box(x,y+.5*H,d+.21,.117,H,.17,ochre)
   }else if(near){
     for(let j=1;j<panes;j++)box(x-r+w*j/panes,y+H*.5,d+.16,rim*.75,H,.205,ochre)
     box(x,y+H*.424,d+.127,w,.188,.235,brown)
     for(let i=0;i<panes;i++){
       let X=x-r+w*(i+.5)/panes
       for(let s of sides)bevel(X+s*r/panes,shoulder-.02,X,shoulder+w*.151,d+.16,.099,.187,brown)
     }
     for(let i=0;i<8;i++){
       let a=i*tau/8,b=(i+1)*tau/8,R=r*.255
       bevel(x+R*sin(a),shoulder+r*.636+R*cos(a),x+R*sin(b),shoulder+r*.636+R*cos(b),d+.137,w*.031,.16,ochre)
     }
   }
 }
 function pinnacle(x,z,y,h,r){
   box(x,y+h*.166,z,r*1.39,h*.34,r*1.39,sandstone)
   box(x,y+h*.31,z,r*1.68,.26,r*1.68,ochre)
   cone(x,y+h*.32,z,r,h*.68,8,earth)
   if(near&&!k.eco)for(let j=0;j<4;j++){
     const R=r*(1-j*.177)
     for(let s of sides)box(x+s*R,y+h*(.37+.109*j),z,.129,.29,.138,ochre,0,0,-s*.38)
   }
   rod(x,y+h-.16,z,x,y+h+.286,z,.065,brass,5)
 }
 function flank(s){
   box(3.45+s*3.6,26.27,-1.01,9.09,.47,50.64,roof,0,0,-s*.642)
   box(3.45+s*9.42,19.87,-1.03,6.02,.45,50.61,roof,0,0,-s*.32)
   group(3.45+s*11.91,0,-.99,s*pi/2,()=>{
     for(let j=-4;j<=4;j++){
       const x=5.36*j
       lancet(x,3.68,.04,3.01,11.3,3)
       box(x+2.46,8.3,.47,.812,17.91,1.03,sandstone)
       box(x+2.46,16.98,.52,.932,.296,1.23,ochre)
       if(near){
         pinnacle(x+2.46,.533,17.04,3.84,.51)
         box(x+2.46,19.542,-1.622,.65,6.52,.67,earth,0,-.697)
       }
     }
     for(let y of [1.25,3.44,15.39,18.84])box(0,y,.116,50.16,.284,.47,ochre)
   })
 }
 const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
 stage(function naveRoof(){
 // The Broadway wall sits behind the clock tower. Keep the outside
 // walls in the first batch so the closed nave can cull its fittings.
 if(!near)box(3.45,8.69,-1.1,23.78,21.4,50.23,sandstone)
 box(3.45,23.836,-1.01,13.93,1.779,50.21,sandstone)
 for(let s of sides)box(3.45+s*6.859,21.656,-1.01,.204,5.591,50.213,sandstone)
 },function southFace(){flank(-1)},function northFace(){flank(1)},function ridge(){
 if(!far){
   for(let z of [24.216,-26.397])for(let s of sides)box(3.45+s*9.497,18.369,z,5.316,4.904,.264,sandstone)
   for(let z of [23.165,-25.12])for(let s of sides)box(3.45+s*9.054,18.72,z,4.311,5.118,.199,sandstone)
   box(3.45,29.143,-1.01,.447,.303,50.721,roof)
   for(let s of sides){
     for(let [x,y] of [[7.267,23.512],[12.211,18.883]]){
       box(3.45+s*x,y,-1.042,.376,.241,50.821,brace)
       box(3.45+s*(x-.108),y+.164,-1.022,.213,.152,50.714,roof)
       for(let d of [-24.381,-8.414,13.113,21.291]){
          let u=3.45+s*x
          if(x>10){
             rod(u,.572,d,u,y,d,.101,brace,7)
             if(near)for(let j=0;j<6;j++)rod(u,1.261+j*2.66,d,u,1.372+j*2.66,d,.137,brass,7)
          }
       }
     }
     if(near)for(let i=-36;i<=36;i+=k.eco?3:1){
        const d=i*.686-1.01
        rod(3.45+s*.036,29.144,d,3.45+s*7.293,23.695,d,.037,0x6c7475,4)
        rod(3.45+s*6.702,21.046,d,3.45+s*12.355,19.196,d,.032,0x606867,4)
     }
   }
 }
 },function sideChapels(){
 // Chapel volumes on the cross axis and their narrow gables.
 for(let [x,d,w,D,H] of [[-15,-16.88,13.83,22.46,12.33],[13.32,-18.64,16.21,17.55,15.16]]){
   if(near){let side=x<0?-1:1,L=side===1?15.24:-8.36,l=x+side*w*.5;box((l+L)/2,H*.5-.69,d,abs(l-L),H+1.38,D,sandstone)}
   else box(x,H*.5-.69,d,w,H+1.38,D,sandstone)
   const l=x+(x<0?-1:1)*w*.5,L=x<0?-8.36:15.24
   pediment(near?(l+L)/2:x,H,d+D*.5,near?abs(l-L):w,4.36,D,earth,brown)
   if(!far){
     let X=near?(l+L)*.5:x,W=near?abs(l-L):w
     for(let s of sides){
       box(X+s*.252*W,H+2.23,d,hypot(W*.5,4.36)+.124,.23,D+.29,roof,0,0,-s*atan2(4.36,W*.5))
       box(X+s*.507*W,H-.072,d,.28,.282,D+.337,brace)
     }
     box(X,H+4.553,d,.312,.232,D+.326,roof)
   }
   if(x<0)for(let s of sides)lancet(x+s*w*.227,2.61,d+D*.5+.06,3.27,H-3.72,2)
   else lancet(18.172,2.61,d+D*.5+.06,3.66,H-3.72,3)
 }
 for(let s of sides){
   box(M+s*(near?13.718:10.12),7.44,21.33,near?4.664:11.86,17.29,4.83,sandstone)
   pediment(M+s*9.54,16.16,23.96,7.97,2.74,near?.61:4.2,brown,ochre)
   lancet(M+s*9.39,.54,24.05,3.14,6.01,1,1)
   lancet(M+s*9.39,7.98,24.05,3.47,6.56,3)
   pinnacle(M+s*13.57,23.28,15.95,5.53,.74)
 }
 if(!far){
   group(3.45,0,-26.297,pi,()=>{
      lancet(0,6.93,.061,9.517,15.394,7)
      for(let s of sides){
         box(s*5.917,10.009,.286,1.045,20.87,.724,sandstone)
         pinnacle(5.92*s,.207,20.34,5.295,.632)
      }
      pediment(0,23.969,.115,14.801,5.184,1.398,earth,brown)
   })
   for(let s of sides)group(3.45+s*6.964,0,-1.01,s*pi/2,()=>{
      for(let j=-4;j<=4;j++)lancet(5.36*j,21.316,.085,1.785,2.591,2)
   })
   for(let [x,d,w,D,H] of [[-15,-16.88,13.83,22.46,12.33],[13.32,-18.64,16.21,17.55,15.16]]){
      let s=x<0?-1:1
      group(x+w*.5*s,0,d,s*pi/2,()=>{
         for(let j=-1;j<=1;j++){
            lancet(j*D*.289,2.654,.078,3.078,H-3.918,2)
            for(let i of sides)box((j+.5*i)*D*.289,H*.433,.341,.473+i*.08,H*.941,.607+i*.043,sandstone)
         }
         for(let y of [1.042,2.409,H-.212])box(0,y,.121,D,.226,.418,ochre)
      })
      group(x,0,d-D*.5,pi,()=>{for(let j of sides)lancet(j*3.12,2.46,.096,3.125,H-3.511,2)})
   }
 }
 },function bellTower(){
 // Bell tower with stepped octagonal angle turrets, paired louvres and a great clock.
 if(near){
    box(M,34.638,27.81,11.94,22.568,12,sandstone)
    box(M,15.662,28.553,11.94,15.483,10.513,sandstone)
 }else box(M,21.97,27.81,11.94,47.91,12,sandstone)
 for(let s of sides)for(let t of sides){
   const x=M+s*5.46,d=27.81+t*5.38
   for(let [y,h,r] of (far?[[-1.26,46.5,1.27]]:[[-1.26,12.79,1.48],[11.53,13.99,1.332],[25.52,8.32,1.223],[33.84,11.48,1.083]])){
     if(near&&t===-1&&y+h<22.71)continue
     rod(x,near&&t===-1?Math.max(22.71,y):y,d,x,y+h,d,r,sandstone,8)
     if(far)continue
     rod(x,y+h-.69,d,x,y+h-.32,d,r+.139,ochre,8)
     rod(x,y+h-.29,d,x,y+h-.089,d,r+.21,brown,8)
   }
   pinnacle(x,d,45.24,9.67,1.082)
   if(!far&&t===1){
     for(let [y,r] of [[.294,1.69],[.634,1.625],[.79,1.552],[2.944,1.541],[7.992,1.56]])rod(x,y-.084,d,x,y+.118,d,r,sandstone,8)
     if(near)for(let i=0;i<5;i++){
       const a=pi*(i-2)*.25,X=x+sin(a)*1.46,Z=d+cos(a)*1.46
       rod(X,1.113,Z,X,7.952,Z,.078,sandstone,7)
     }
   }
 }
 for(let i=0;i<4;i++)group(M,0,27.81,i*pi*.5,()=>{
   if(!far)for(let y of i===2?[24.24,33.56,44.64,45.23]:[9.13,24.24,33.56,44.64,45.23])box(0,y,6.03,10.49,.31,.43,brown)
   if(i!==2){
     if(i===0){
        if(!far)for(let s of sides){
          k.night?.light(s*2.827,3.367,7.892,0xffcca4,1.618,'wash')
          k.night?.light(s*7.956,3.678,7.317,0xffdeb4,1.144,'wash')
        }
       if(!near)lancet(0,.87,6.109,4.67,7.31,1,1)
       for(let s of sides){
         bevel(s*3.42,7.53,0,9.39,6.44,.229,.55,ochre)
         box(s*3.22,4.16,6.34,.521,8.32,.78,sandstone)
         pinnacle(s*3.22,6.37,8.05,3.61,.473)
       }
       for(let j=0;j<6;j++)box(0,-.026+.149*(j+1)*.5,8.41-.472*j,6.37,.149*(j+1)+.036,.487,stone)
     }
     lancet(0,9.57,6.074,5.54,12.77,4)
     if(near)for(let s of sides){
       bevel(s*3.05,18.93,0,23.41,6.24,.189,.194,brown)
       for(let j=0;j<10;j++)box(s*(3.08-j*.32),18.97+j*.456,6.39,.15,.405,.173,ochre,0,0,.362*s)
     }
   }
   box(0,28.76,6.152,4.32,4.32,.3,0x513f32,0,0,pi/4)
   box(0,28.76,6.31,3.956,3.956,.178,brass,0,0,pi/4)
   decal(0,28.76,6.442,3.71,3.71,m.dial)
   if(near)for(let j=0;j<32;j++){
     const a=tau*j/32
     box(1.913*sin(a),28.76+1.913*cos(a),6.49,.099,.195,.12,gold,0,0,-a)
   }
   for(let s of sides){
     lancet(s*1.67,34.59,6.122,2.53,8.627,2,2)
     if(!far)pinnacle(s*3.66,6.108,41.06,5.047,.463)
   }
   if(near)for(let j=-3;j<=3;j++)box(j,46.25,6.038,.68,1.87,.51,sandstone)
 })
 const spire=new T.CylinderGeometry(.182,5.98,37.77,8,1,false)
 k.add(spire,sandstone,new T.Matrix4().makeTranslation(M,64.727,27.81))
 if(!far)for(let i=0;i<8;i++)group(M,0,27.81,i*pi/4,()=>{
   rod(0,45.94,6.023,0,83.62,.186,.136,ochre,6)
   for(let j=0;j<15;j++){
     if(!near&&j%2)continue
     let d=5.65-j*.354
     box(0,48.09+j*2.26,d+.25,.32,.71,.36,brown,.0,.51)
   }
   if(near&&i%2===0){
     box(0,48.52,4.84,2.56,5.84,1.57,sandstone)
     lancet(0,46.72,5.83,1.73,4.41,2,2)
     pediment(0,51.34,5.89,2.82,2.67,2.54,brown,ochre)
   }
 })
 rod(M,83.56,27.81,M,85.66,27.81,.087,m.gold,8)
 box(M,85.04,27.81,1.02,.121,.132,m.gold)
 },function churchyard(){
 yard(k,C)
 },function churchFence(){
 // Churchyard edge and iron railings leave a wide path to the Broadway doors.
 if(!far)for(let [a,b] of gates){
   box((a+b)/2,.119,39.82,b-a,.391,.555,base)
   for(let y of [.51,1.55,1.874])box((a+b)/2,y,39.817,b-a,.047,.063,iron)
   let n=round((b-a)/(near?.171:.784))
   for(let j=0;j<=n;j++){
     const x=a+(b-a)*j/n
     box(x,1.235,39.82,.033,1.917,.039,iron)
     if(near)cone(x,2.158,39.82,.059,.18,5,iron)
   }
   for(let j=0,N=round((b-a)/3.41);j<=N;j++){
     let x=a+(b-a)*j/N
     box(x,1.11,39.819,.112,2.22,.122,iron)
     box(x,2.29,39.819,.173,.119,.184,iron)
   }
 }
 },function sanctuary(){
    if(!near)return
    const room=window.TrinityNave
    if(room?.build)room.build(k,C,{A:naveX,Y:floorY,pewRows,arcades,porch:f=>nave(k,C,f)})
    else nave(k,C)
 })
}

function nave(k,C,finish){
 const {T,m,box:B,rod:R,group:G,poly,bevel,lathe,decal}=C
 const {stone,light,rim,wood,gilt,tiles,memorial,window:windowGlass,panel,ao,lamp}=finish||trinityFinish(k,m)
 const P=k.plane,Y=floorY,A=naveX
 const stain=m.brownstone||m.red
 const detail=new T.IcosahedronGeometry(1,0),M=new T.Matrix4()
 function relief(x,y,z,r,h,d,col,n=8){
   k.add(new T.CylinderGeometry(r*d,r,h,n),col,new T.Matrix4().makeTranslation(x,y+h*.5,z))
 }
 function rib(x,y,z,r,h,d,t,shade,fill,panes=0){
   const n=k.eco?4:5,H=h-r*1.55
   for(let s of sides){
      B(x+s*r,y+H/2,z,t,H,.166,shade)
      for(let i=0;i<n;i++){
         let a=i/n*pi/3,b=(i+1)/n*pi/3
         const X=x+s*r*(2*cos(a)-1),U=x+s*r*(2*cos(b)-1),V=y+H+r*1.55*sin(a)/sin(pi/3),L=y+H+r*1.55*sin(b)/sin(pi/3)
         bevel(X,V,U,L,z,t,.171,shade)
         if(fill)poly([[X,V,z-.096],[U,L,z-.096],[U,y+H,z-.096],[X,y+H,z-.096]],fill,s>0?[0,3,2,0,2,1]:[0,1,2,0,2,3])
      }
   }
   if(panes>1)for(let i=1;i<panes;i++)B(x-r+i*2*r/panes,y+H/2,z,.058,H,.123,shade)
   if(fill&&d)decal(x,y+H/2,z-.114,2*r,H,d)
 }
 // Thick walls, recessed center aisle, split bell tower and entrance.
 B(A,-.2,-1.11,23.78,2.164,50.197,stain)
 B(A,.876,-1.11,22.671,.036,49.327,tiles)
 B(A,11.889,-25.695,23.771,23.698,1.028,stain)
 B(A,11.938,-25.12,22.705,22.71,.183,stone)
 B(A,15.786,23.597,23.717,16.723,.778,stain)
 B(A,15.517,23.139,22.565,15.949,.198,stone)
 B(3,.181,28.896,11.931,1.392,9.824,stain)
 B(3,.885,28.581,10.56,.025,10.54,tiles)
 for(let s of sides){
   B(A+11.561*s,9.063,-1.1,.658,20.721,50.182,stain)
   B(A+11.197*s,9.733,-1.064,.105,18.916,48.579,stone)
   B(3+6.876*s,3.218,23.592,9.815,8.429,.812,stain)
   B(3+6.693*s,4.296,23.109,9.539,6.835,.206,stone)
   B(3+5.478*s,4.179,28.663,.981,10.23,10.803,stain)
   B(3+4.881*s,4.262,28.42,.257,7.101,9.117,rim)
   if(finish){
      B(3+3.941*s,3.025,33.498,4.014,9.941,.61,stain)
   }else{
   B(3+3.883*s,3.025,33.498,4.16,9.941,.61,stain)
   B(3+3.511*s,4.572,33.093,3.882,7.81,.226,stone)
   B(3+2.183*s,3.042,33.888,.934,4.997,.205,stain)
   for(let j=0;j<4;j++)B(3+s*(1.812+.163*j),3.103,33.981+.068*j,.147,4.613,.193,j%2?ochre:brown)
   // Open bronze leaves and panels flanking the glazed lobby.
   G(3+s*1.722,0,33.888,-s*1.432,()=>{
      B(s*.863,3.023,.021,1.678,4.221,.114,bronze)
      for(let i=-1;i<=1;i++)for(let j=0;j<6;j++){
         let x=s*(.854+.472*i),y=1.291+.672*j
         B(x,y,.081,.424,.553,.088,brass)
         B(x,y,.133,.366,.506,.092,bronze)
         k.add(detail,brass,M.makeScale(.082,.134,.064).setPosition(x,y,.159))
      }
      B(s*1.495,2.822,.183,.038,.789,.086,gold)
   })
   }
   G(3+s*1.936,0,24.1,-s*1.445,()=>{
      B(s*.847,3.183,0,1.739,4.509,.123,wood)
      decal(s*.847,3.241,.075,1.55,4.23,panel)
      B(s*1.476,2.613,.108,.065,.747,.093,brass)
   })
   for(let z of (finish?[25.49,27.73,30.02]:[25.49,27.73,30.02,32.24]))G(3+s*4.679,0,z,-s*pi/2,()=>{
      decal(0,3.52,.014,2.166,5.129,panel)
      B(0,3.512,.078,.066,5.181,.068,gilt)
      B(0,4.583,.123,.395,.782,.136,lamp)
      for(let v of sides)B(0,4.586+v*.407,.121,.511,.052,.24,bronze)
   })
 }
 B(3,8.407,28.011,10.514,1.622,10.898,rim)
 if(!finish){
 B(3,7.283,33.638,5.761,3.355,.348,stain)
 B(3,5.446,33.984,3.771,.445,.367,bronze)
 rib(3,.884,34.111,2.27,7.326,null,.209,ochre)
 rib(3,.884,34.269,2.496,7.571,null,.135,brown)
 rib(3,.884,34.393,2.667,7.819,null,.156,ochre)
 rib(3,5.408,34.091,1.868,2.896,null,.129,brass)
 // Bronze tympanum relief and pointed inner entry.
 for(let i=-5;i<=5;i++){
   let x=3+.281*i,h=i===0?1.813:1.356-abs(i)*.109
   relief(x,5.652,34.048,.154,h*.728,.524,bronze)
   k.sphere(x,5.63+h*.82,34.082,.102,.122,.127,brass)
 }
 }
 rib(3,.891,24.053,1.94,6.382,null,.161,stone)
 B(3,6.586,23.764,4.11,2.65,.413,wood)
 for(let j=0;j<5;j++)B(3,7.533,24.829+j*1.731,9.79,.199,.225,wood)
 if(finish)return
 // West window, Astor reredos and altar rail.
 G(A,0,-24.461,0,()=>{
   B(0,10.082,-.348,12.63,20.626,.349,rim)
   B(0,15.642,-.062,10.331,13.628,.143,stone)
   rib(0,7.067,.158,5.214,14.491,memorial,.269,light,null,7)
   decal(0,11.117,.079,10.329,8.111,memorial)
   const tri=new T.BufferGeometry(),p=[],idx=[],uv=[]
   for(let i=0;i<=24;i++){
      let x=(i-12)/12,y=15.171+6.337*Math.sqrt(Math.max(0,1-((abs(x)+1)*.5)**2))/sin(pi/3)
      p.push(x*5.164,15.17,.082,x*5.164,y,.082);uv.push(i/24,.479,i/24,.479+(y-15.171)*.08)
      if(i<24)idx.push(i*2,i*2+2,i*2+3,i*2,i*2+3,i*2+1)
   }
   tri.setAttribute('position',new T.Float32BufferAttribute(p,3));tri.setAttribute('uv',new T.Float32BufferAttribute(uv,2));tri.setIndex(idx);tri.computeVertexNormals();k.add(tri,memorial)
   for(let i=-3;i<=3;i++){
      let x=i*1.476,h=13.17-abs(i)*1.191
      rib(x,7.199,.193,.738,h,null,.096,light)
      B(x,11.653,.175,1.526,.156,.143,rim)
      for(let j of sides)B(x+j*.252,12.193,.132,.037,9.907,.067,rim)
   }
   B(0,3.683,.29,10.701,6.731,.721,light)
   for(let i=-6;i<=6;i++){
      let x=i*.766,h=abs(i)<2?4.008:3.197
      B(x,4.083,.731,.707,2.891,.281,rim)
      B(x,3.799,.883,.597,2.212,.196,light)
      rib(x,2.89,1.04,.376,h,null,.081,gilt)
      k.sphere(x,4.228,1.059,.171,.563,.172,light)
      k.sphere(x,4.918,1.073,.154,.185,.142,light)
      relief(x,3.058,1.072,.241,1.147,.604,light)
      relief(x,2.839+h,1.026,.187,.991,.042,light)
      B(x,2.26,.846,.667,.845,.203,stone)
   }
   for(let y of [1.073,1.386,2.726,2.82,5.931,6.844])B(0,y,1.026,10.681,.086,.417,y===2.82?gilt:light)
   for(let s of sides){
      for(let j=0;j<7;j++){
         const x=s*(.515+j*.776),h=6.365+(j%2)*.813+.199*(6-j)
         B(x,4.777,1.398,.143,3.833,.172,light)
         B(x,5.809,1.449,.294,.181,.412,rim)
         relief(x,5.838,1.44,.215,h-5.838,.045,light)
         relief(x,h,1.441,.052,.229,.571,gilt)
         for(let m=0;m<3;m++)B(x,6.073+m*.189,1.431,.355-.035*m,.089,.311,stone)
      }
   }
   B(0,7.652,1.091,.125,2.118,.128,gilt)
   B(0,8.06,1.092,1.064,.118,.139,gilt)
   B(0,1.569,5.413,4.434,1.162,1.808,light)
   B(0,2.171,5.418,4.562,.115,1.857,stone)
   B(0,1.511,6.352,1.01,1.126,.043,0x82242c)
   B(0,1.591,6.394,.068,.641,.055,gilt)
   B(0,1.715,6.397,.437,.062,.058,gilt)
   for(let s of sides)for(let i=0;i<3;i++){
      let x=s*(1.362+.327*i)
      relief(x,2.193,5.041,.097,.636,.4,gilt)
      relief(x,2.801,5.041,.054,.366,1,lamp)
   }
   for(let j=0;j<3;j++)B(0,.933+j*.033,3.318,10.528,.128+j*.068,7.157-j*.661,rim)
 })
 // Choir stalls, pews and central floor inlays.
 for(let s of sides){
   B(A+s*1.453,.902,3.611,.103,.012,37.476,rim)
   B(A+s*1.564,.902,3.611,.067,.013,37.476,gilt)
   for(let z of pewRows){
      G(A+s*3.783,0,z,0,()=>{
         B(0,1.327,0,4.088,.109,.481,wood)
         B(0,1.54,.214,4.097,.681,.131,wood,0,.111)
         B(0,1.902,.26,4.137,.071,.176,gilt)
         for(let j of sides){
            B(2.002*j,1.299,-.014,.118,.829,.694,wood)
            B(2.002*j,1.709,-.038,.155,.106,.651,wood)
            B(2.002*j,1.775,.202,.103,.408,.19,rim)
         }
         if(!k.eco)P(0,.913,0,6.022,1.514,ao,0,-pi/2)
      })
   }
   for(let j=0;j<2;j++){
      let u=3.638+j*.88
      B(A+s*u,1.501,-13.84,.682,1.153,4.933,wood)
      B(A+s*u,2.337,-13.84,.211,1.071,4.931,wood)
      for(let n=-4;n<=4;n++)B(A+s*(u-.326),1.767,-13.84+n*.532,.101,.718,.087,gilt)
   }
 }
 // Clusters of narrow stone shafts, aisle arches and high vault ribs.
 const span=5.36
 for(let s of sides){
    const X=A+s*6.698
    G(X,0,-1.103,-s*pi/2,()=>{
       B(0,17.318,-.061,44.19,10.179,.126,stone)
       B(0,14.007,.044,44.226,.171,.284,rim)
       B(0,15.127,.041,44.229,.145,.239,light)
    })
    for(let [i,z] of arcades.entries()){
       lathe(X,z,[[Y,.682],[1.132,.682],[1.196,.532],[1.509,.438],[8.192,.423],[8.344,.541],[8.497,.565],[8.738,.461],[8.944,.624]],stone,12)
       for(let j=0;j<6;j++){
          let a=pi*j/3,U=X+.403*sin(a),V=z+.403*cos(a)
          R(U,1.15,V,U,8.446,V,.105,j%2?rim:light,6)
       }
       R(X,8.271,z,X,21.054,z,.227,rim,7)
       if(!k.eco)P(X,.908,z,3.33,3.48,ao,0,-pi/2)
       if(i===8)continue
       G(X,0,z-2.68,-s*pi/2,()=>{
          for(let s of sides)for(let j=0;j<8;j++){
             let a=j*pi/24,b=(j+1)*pi/24
             let x=s*(2*cos(a)-1)*2.691,u=s*(2*cos(b)-1)*2.691,h=9.027+4.171*sin(a)/sin(pi/3),v=9.027+4.171*sin(b)/sin(pi/3)
             poly([[x,h,.04],[u,v,.04],[u,13.271,.04],[x,13.271,.04]],stone,s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3])
          }
          rib(0,8.696,.174,2.691,4.502,null,.309,rim)
          rib(0,8.682,.288,2.552,4.316,null,.126,light)
          rib(0,15.888,.078,1.053,4.109,null,.122,rim,light,2)
          decal(0,17.341,.084,2.018,2.839,windowGlass)
          B(0,15.882,.17,2.329,.141,.212,rim)
          rib(0,3.742,-4.305,1.688,10.661,null,.194,rim,light,3)
          const win=new T.PlaneGeometry(3.362,8.023),uv=win.attributes.uv
          for(let j=0;j<4;j++)uv.setXY(j,((i*3+(s>0?2:1))%5+3*uv.getX(j))/7,.146*(i%3)+.694*uv.getY(j))
          k.add(win,windowGlass,new T.Matrix4().makeTranslation(0,7.761,-4.391))
          B(0,3.633,-4.189,3.46,.167,.386,light)
          B(0,1.895,-4.126,5.26,1.965,.411,wood)
          decal(0,1.949,-3.899,5.117,1.764,panel)
       })
       const u=X-s*1.374,d=z-.461
       R(u,12.431,d,u,20.404,d,.036,bronze,6)
       relief(u,12.273,d,.461,1.517,1,bronze)
       relief(u,12.473,d,.482,1.041,1,lamp)
       for(let n=0;n<8;n++)R(u+.471*sin(n*pi/4),12.356,d+.471*cos(n*pi/4),u+.47*sin(n*pi/4),13.596,d+.47*cos(n*pi/4),.036,bronze,5)
       relief(u,12.141,d,.16,.169,2.955,gilt)
    }
 }
 // Vault springing lines, paired diagonal ridges and pendant bosses.
 B(A,22.656,-1.107,13.169,.338,48.542,light)
 for(let i=0;i<9;i++){
    const z=arcades[i]
    for(let s of sides){
       const point=(t,f)=>[A+s*(1-t)*6.717,16.211+6.133*Math.sqrt(Math.max(0,1-(1-t)**1.63)),z-f*t*2.68]
       for(let f of [-1,0,1]){
          if(f===-1&&i===0||f===1&&i===8)continue
          for(let n=0;n<7;n++){
            const p=point(n/7,f),q=point((n+1)/7,f)
            R(...p,...q,f?.124:.209,rim,5)
            if(!f){
               let t=n/7,a=(n+1)/7
               const point=(r,z1)=>[A+s*6.717*(1-r),16.439+6.133*Math.sqrt(Math.max(0,1-(1-r)**1.63)),z1]
               let p=[point(t,z+2.692),point(t,z-2.691),point(a,z-2.691),point(a,z+2.692)]
               poly(p,light,s===1?[0,2,1,0,3,2]:[0,1,2,0,2,3])
            }
          }
       }
    }
    k.sphere(A,22.257,z,.321,.318,.337,gilt)
    if(i<8)R(A,22.269,z,A,22.269,z-5.36,.143,rim,5)
 }
 B(A,14.917,22.446,12.653,15.051,.382,stone)
 B(A,6.868,22.936,4.662,2.118,.314,rim)
 for(let s of sides){
    B(A+8.752*s,9.043,22.672,4.917,16.677,.541,stone)
    B(A+8.801*s,7.886,22.168,4.489,.321,2.197,light)
    B(A+8.798*s,13.459,-.618,4.697,.326,46.679,light)
    for(let i=0;i<9;i++){
       const z=20.168-i*5.351
       R(A+6.731*s,8.44,z,A+8.746*s,13.231,z,.146,rim,6)
       R(A+10.748*s,8.44,z,A+8.746*s,13.231,z,.146,rim,6)
    }
 }
 // Organ pipes above the entry balcony.
 B(A,9.749,22.538,12.345,4.151,.789,wood)
 B(A,7.659,22.307,12.564,.411,1.971,wood)
 B(A,7.175,22.378,5.62,.497,.483,wood)
 B(A,6.948,22.034,5.573,.118,.139,gilt)
 G(A,0,22.118,pi,()=>C.sign(0,7.222,.02,4.259,.323,'TRINITY  CHURCH'))
 B(A,8.603,21.486,12.511,1.347,.162,wood)
 for(let s of sides)for(let j=0;j<18;j++){
   let x=A+s*(.43+j*.289),h=4.659+3.44*(.5+.5*cos(j*.537))
   R(x,9.164,21.894,x,h+9.164,21.894,.129,tinColor(j),8)
 }
 function tinColor(j){return j%6?light:gilt}
 for(let j=-9;j<=9;j++)B(A+j*.629,8.501,21.345,.064,1.265,.138,gilt)
}


function yard(k,C){
 const {m,T,group:G,box:B,rod:R,lathe,near,far,decal,sign,bevel}=C
 const P=k.plane,L=gardenFloor,rnd=k.rng(1877),garden=!far&&window.Downtown?.gardenAssets?.(k)
 const grass=0x798b4b,silver=0x7f8982,umber=0x82786e,black=0x272529
 const stage=(!far&&k.phases)||((...jobs)=>jobs.forEach(fn=>fn()))
 const native=near&&k.world?.motion?.t?.planted,plants=[]
 if(!far&&!m.sward){
    // Keep monument positions independent of cache state and only share the
    // lawn texture when every phase has finished painting it.
    let ctx
    const rand=k.rng(1881),tones=['#37563240','#66582543','#b6bd5650','#989a3950']
    const map=k.tex(384,384,c=>{
       ctx=c
       c.fillStyle='#708246';c.fillRect(0,0,384,384)
       for(let j=0;j<1700;j++){
          c.fillStyle=j%2?'#4a512810':'#d8c15b19'
          c.fillRect(rand()*384,rand()*384,rand()*38,rand()*19)
       }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.158,.158)
    for(let i=0;i<9;i++)stage(function lawn(){
       ctx.fillStyle=tones[i%tones.length]
       for(let j=0;j<4000;j++)ctx.fillRect(rand()*384,rand()*384,rand()*2+.5,1.1+rand()*4)
       if(i===8){map.needsUpdate=true;m.sward=new T.MeshStandardMaterial({map,roughness:.93})}
    })
 }
 B(15.147,L-.29,2.379,101.879,.58,74.793,garden?.pavement||m.buff)
 B(3.011,.048,37.713,9.547,.033,4.517,stone)
 if(!far)for(let s of sides){
    B(3+s*4.281,.072,37.703,.279,.026,4.438,base)
    for(let j=0;j<8;j++)B(3+s*2.246,.066,35.77+j*.532,3.915,.012,.027,shadow)
 }
 // Planted plots are enclosed by low iron rails and clear aisles.
 const carved=new T.BoxGeometry();carved.setIndex(Array.from(carved.index.array).slice(0,18).concat(Array.from(carved.index.array).slice(24,36)))
 const stamp=new T.Matrix4(),scale=new T.Vector3()
 let idx=0
 for(let [a,b,c,d] of beds)stage(function gravestones(){
    const x=(a+b)/2,z=(c+d)/2,w=b-a,h=d-c
    B(x,L-.081,z,w,.344,h,umber)
    B(x,L+.078,z,w-.322,.078,h-.317,far?grass:m.sward)
    if(!far)for(let s of sides){
       B(a+.157+(s+1)*(w-.314)*.5,L+.466,z,.035,.048,h-.096,iron)
       B(x,L+.467,c+.157+(s+1)*(h-.314)*.5,w-.136,.046,.036,iron)
       for(let j=0,n=Math.ceil(w/2.49);j<=n;j++)B(a+.14+j*(w-.28)/n,L+.282,z+s*(h*.5-.154),.052,.471,.041,iron)
       for(let j=1,n=Math.ceil(h/2.51);j<n;j++)B(x+s*(w*.5-.164),L+.282,c+.14+j*(h-.28)/n,.044,.467,.064,iron)
    }
    if(far)return
    let nx=Math.max(1,Math.floor(w/(near&&!k.eco?2.77:3.921))),nz=Math.max(1,Math.floor(h/(near&&!k.eco?1.679:2.678)))
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
       const X=a+(i+.39+rnd()*.242)*w/nx,Z=c+(j+.346+rnd()*.268)*h/nz
       if(rnd()<.235||hypot(X+27.251,Z-5.618)<3.093||hypot(X-60.117,Z-32.021)<3.397||yardTrees.some(([x,z])=>hypot(x-X,z-Z)<.946))continue
       const H=.406+rnd()*.809,W=.398+rnd()*.344,a0=(rnd()-.5)*.211
       const tone=[0x665d54,0x918478,0x665851,0x7d7670,0xb6aea1,0x90877c,0x616260][~~(rnd()*7)]
       G(X,L+.104,Z,pi*.5+a0,()=>{
          if(idx++%9===1){
             B(0,.137,0,W*1.342,.266,1.75,tone)
             B(0,.29,0,W*1.532,.071,1.833,stone)
          }else{
             B(0,H*.438,0,W,H*.891,.135,tone,0,0,a0)
             if(near){
                k.add(carved,tone,stamp.makeRotationZ(a0).scale(scale.set(W*.683,.207,.129)).setPosition(-a0*H,H*.931,0))
                if(!k.eco&&idx%2)for(let n=0;n<3;n++)P(-a0*H*.7,H*.769-n*.073,.072,W*(.421+n*.02),.018,0x574d43)
             }
          }
          if(near&&garden)P(0,.034,.064,1.452,1.264,garden.occlusion,0,-pi/2)
       })
    }
 })
 stage(function churchyardGrove(){
 for(let [i,[x,z]] of yardTrees.entries()){
    let h=8.673+3.837*(.5+.5*sin(2.372*i)),r=3.659+.16*(i%7)
    if(native||garden){
       if(native)plants.push([x,.112,z,h,r,.321+.093*cos(i*1.479),[3,2,1,6,2][i%5],i*2.394])
       else window.Downtown.branches({k,R,P,near,fine:false},garden,x,z,.088,r,h,9017+1327*i)
       if(near&&garden){
          P(x,.181,z,2.99*r,r*2.55,garden.occlusion,0,-pi/2)
          for(let n=0;n<13;n++){
             let a=n*2.399
             P(x+1.024*sin(a),.774,z+.976*cos(a),2.134,1.718,n%2?garden.dark:garden.leaves,a,.632,0)
          }
       }
    }else{
       R(x,.172,z,x,h-.754,z,.19,0x654427,5)
       let shape=new T.IcosahedronGeometry(1,0)
       k.add(shape,0x4e6734,new T.Matrix4().makeScale(r,r*1.037,r).setPosition(x,h-1.747,z))
    }
 }
 if(native)native(plants,{name:'Trinity Churchyard'})
 },function memorials(){
 // A restrained limestone memorial on the Rector Street side.
 G(-27.251,.166,5.618,pi/2,()=>{
    for(let j=0;j<3;j++)B(0,.164+j*.251,0,3.671-j*.373,.266,2.906-j*.343,j===0?umber:stone)
    B(0,1.446,0,2.676,1.468,1.719,m.marble)
    B(0,2.279,0,3.077,.294,2.045,trim)
    G(0,0,0,pi*.25,()=>lathe(0,0,[[2.389,1.422],[2.647,1.281],[5.737,.234],[5.991,.003]],m.marble,4))
    if(!far){
       for(let s of sides){
          B(1.201*s,1.427,.91,.253,1.443,.262,stone)
          lathe(1.161*s,.619,[[2.402,.187],[2.58,.127],[2.88,.24],[3.036,.239],[3.082,.283],[3.119,.289],[3.203,.07],[3.28,.077],[3.337,0]],stone,10)
       }
       sign(0,1.617,.879,2.119,.164,'ALEXANDER HAMILTON','#635549')
       for(let i=0;i<18;i++){
          let X=.956-1.93*rnd(),Z=.861+.181*rnd()
          R(X,.838,Z,X+.13,.847,Z+.233,.012,0x394828,4)
          k.sphere(X,.85,Z,.063,.058,.085,i%3?0x892221:0xd1b98e)
       }
       for(let i=0;i<7;i++)B(0,1.433-.071*i,.878,(.714+rnd()*.655),.012,.012,0xa29b8c)
       if(garden)P(0,.034,0,6.42,4.92,garden.occlusion,0,-pi/2)
       B(-2.211,.076,.072,1.051,.262,1.919,trim)
    }
 })
 // Northeast Soldiers' Monument, crocketed angle pinnacles.
 G(60.117,.166,32.021,.21,()=>{
    for(let i=0;i<4;i++)B(0,.18+i*.43,0,4.211-i*.367,.451,4.211-i*.367,stone)
    B(0,3.714,0,2.241,4.134,2.241,m.marble)
    for(let i=0;i<4;i++)G(0,0,0,i*pi*.5,()=>{
       B(0,3.464,1.144,1.487,2.551,.155,shadow)
       B(.947,4.428,.947,.412,5.976,.398,trim)
       lathe(.947,.947,[[7.287,.3],[9.789,.032]],stone,5)
       for(let s of sides)bevel(s*1.116,5.482,0,7.236,1.084,.234,.28,stone)
    })
    lathe(0,0,[[5.546,1.263],[7.828,1.048],[12.053,.133]],m.marble,8)
    R(0,11.932,0,0,12.895,0,.087,brass,6)
    B(0,12.594,0,.548,.076,.098,brass)
 })
 if(far)return
 for(let x of [-1.883,7.846,-25.384,-22.3,25.49,28.11]){
    B(x,1.236,39.82,.376,2.681,.388,iron)
    B(x,2.534,39.82,.512,.267,.523,black)
    lathe(x,39.82,[[2.668,.126],[2.839,.21],[2.966,.184],[3.086,.044]],iron,8)
 }
 for(let s of sides){
    G(3+s*6.667,0,39.899,0,()=>{
       B(0,1.516,0,2.65,1.649,.194,black)
       B(0,1.522,.145,2.431,1.43,.13,0x212929)
       sign(0,1.819,.224,2.269,.467,'Trinity Church','#f7f1dd')
       sign(0,1.289,.224,2.037,.16,'BROADWAY  •  WALL STREET','#cfcaab')
       for(let y of [.778,2.274])B(0,y,.222,2.534,.037,.057,gold)
    })
 }
 })
}


// Local reflections in the financial district’s bronze sash windows.
window.WallDistrictGlass=k=>k.shared.wallDistrictGlass??=districtGlass(k)
function districtGlass(k){
 const m=new k.T.MeshStandardMaterial({color:0x334751,roughness:.21,metalness:.13})
 if(k.night){
    m.userData.nightPanes=true
    m.defaultAttributeValues={nxSuite:[0,0,0]}
 }
 m.customProgramCacheKey=()=>k.eco?'wall-glass-small':'wall-glass'
 m.onBeforeCompile=s=>{
   const vars='varying vec3 siteW; varying vec3 faceW;\n'
   s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
     siteW=(modelMatrix*vec4(position,1.)).xyz;
     faceW=mat3(modelMatrix)*normal;
     #include <begin_vertex>
   `)
   s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 N=normalize(faceW);
     if(abs(N.y)<.26){
        vec3 I=normalize(siteW-cameraPosition),R=reflect(I,N),T=vec3(N.z,0.,-N.x);
        float facing=clamp(dot(N,R),.02,1.);
        vec2 ray=vec2(dot(R,T),R.y)/max(.07,facing);
        vec2 panel=vec2(dot(siteW,T),siteW.y);
        vec2 cell=panel/vec2(1.417,1.92);
        float n=fract(sin(dot(floor(cell),vec2(3.71,7.43)))*613.655);
        ray+=.004*(n-.5)+.003*sin(fract(cell)*6.283);
        vec2 p=panel+32.*ray;
        float story=fract(sin(floor(p.x/24.73))*91.43);
        vec2 edge=abs(fract(p/vec2(2.766,3.671))-.5);
        vec2 blur=clamp(fwidth(p)*.168,.004,.296);
        vec2 w=1.-smoothstep(vec2(.297,.347)-blur,vec2(.297,.347)+blur,edge);
        vec3 sky=mix(vec3(.86,.932,1.),vec3(.15,.38,.74),sqrt(max(0.,R.y)));
        vec3 other=mix(vec3(.17,.13,.116),vec3(.598,.56,.47),story)*(1.-.82*w.x*w.y);
        vec3 reflected=mix(other,sky,smoothstep(36.+story*55.,37.+story*55.,p.y));
        #ifdef CITY_LOCAL_GLASS
          reflected=mirrorVista(siteW,N,ray,reflected,sky,.874);
        #endif
        vec2 room=fract((panel+6.8*ray)/vec2(2.875,4.163));
        float lamp=step(.902,room.y)*step(.09,room.x)*step(room.x,.82);
        vec3 interior=lamp*vec3(.101,.064,.026)+vec3(.009,.008,.006);
        #ifdef CITY_INTERIOR
          reflected=nxOutside(reflected);
          interior=nxOutside(interior)+nxRecess(nxPane,N,-I,.81,1.-facing,fwidth(nxPane.xy));
        #endif
        outgoingLight=outgoingLight*.26+interior+reflected*vec3(.701,.861,.943)*(.204+n*.133+.46*pow(1.-facing,3.));
     }
     #include <opaque_fragment>
   `)
   window.CityLocalGlass?.(k,s)
   k.night?.suites(s)
 }
 return m
}
const broadLamps=[[-24.623,29.53],[34.13,28.969],[32.341,45.932],[-16.824,44.733],[12.458,29.284]]
const broadPots=[[-22.967,42.027],[-9.388,41.562],[8.851,41.212],[15.237,39.852],[24.21,41.21]]
const chairs=[[-19.785,39.568],[-15.241,40.562],[-11.547,40.609],[-5.093,40.229],[2.661,39.958],[10.613,39.386],[17.419,39.178],[21.542,41.367],
  [-21.813,38.773],[-17.662,38.441],[-13.451,38.191],[-24.944,41.069]]
const planters=[[-21.71,29.095],[-9.911,29.047],[4.72,28.991],[18.881,28.899],[27.14,28.923]]
// The bench sides and bronze blocks on Broad Street are deliberately
// asymmetrical. Keep the through lanes clear between the small groups.
const benches=[[-7.974,40.073,2.381],[6.189,39.898,3.185],[26.386,38.537,2.823]]
const rails=[[-20.575,-16.348],[-14.236,-11.049],[-8.781,-4.242],[5.949,11.518],[14.895,17.724],[20.213,23.946]]
const streetBronze=[[32.92,30.834],[33.025,32.674],[33.289,38.616],[33.425,40.474],[33.616,42.288]]
// Along Wall Street the kerb turns twice. Keep the pedestals and granite
// troughs on the measured sidewalk, with clear lanes on the cobbles for
// the two crossing routes. Offsets use the same world frame as the setts.
const wallFurniture=[
 ['post',164.05,1868.76],
 ['lamp',164.93,1860.361,-0.1],
 ['post',166.733,1860.651],
 ['post',167.103,1868.595],
 ['post',168.772,1860.898],
 ['post',175.387,1861.579],
 ['garden',176.73,1868.936,-0.027],
 ['bin',184.657,1869.247],
 ['garden',188.427,1860.766,-0.071],
 ['lamp',190.428,1869.823,-0.063],
 ['post',192.612,1869.73],
 ['sign',193.928,1869.959,-0.112],
 ['post',194.98,1863.494],
 ['post',196.929,1863.592],
 ['lamp',205.06,1873.426,-0.152],
 ['garden',215.701,1872.941,-0.144],
 ['post',216.001,1865.749],
 ['sign',219.732,1866.167,-0.113],
 ['post',222.399,1866.478],
 ['lamp',228.194,1867.061,-0.114],
 ['bin',228.527,1874.778],
 ['post',230.878,1867.414],
 ['garden',233.772,1875.611,-0.147],
 ['post',233.205,1867.67],
 ['lamp',235.792,1875.841,-0.147],
 ['garden',245.863,1877.709,-0.147],
 ['post',248.066,1877.647],
 ['bin',249.828,1869.255],
 ['post',250.445,1878.055]
]
const widths={lamp:[.178,.178],post:[.107,.107],bin:[.317,.317],garden:[.761,.414],sign:[.313,.242]}
const sidewalk=wallFurniture.map(([name,x,z,a=0])=>{
 const [w,d]=widths[name]
 return {name,x,z,a,c:cos(a),s:sin(a),w,d}
})
let marketAnchor
function itemAt(u,v){
 const b=marketAnchor
 if(!b)return false
 const x=b.x+b.c*u+b.s*v,z=b.z+b.c*v-b.s*u
 if(z<1859||z>1879||x<162||x>253)return false
 for(const p of sidewalk){
   const X=x-p.x,Z=z-p.z
   if(abs(X)>1||abs(Z)>1)continue
   if(abs(p.c*X-p.s*Z)<p.w+.148&&abs(p.s*X+p.c*Z)<p.d+.148)return true
 }
 return false
}
function curbBlocked(x,z){
 if(itemAt(x,z))return true
 if(z<24||z>46.36||x< -27||x>36)return false
 if(broadLamps.some(([X,Z])=>hypot(x-X,z-Z)<.306))return true
 if(broadPots.some(([X,Z])=>hypot(x-X,z-Z)<.696))return true
 if(chairs.some(([X,Z])=>hypot(x-X,z-Z)<1.139))return true
 if(planters.some(([X,Z])=>abs(x-X)<.828&&abs(z-Z)<.654))return true
 if(benches.some(([X,Z,w])=>abs(x-X)<w*.5+.213&&abs(z-Z)<.531))return true
 if(abs(z-29.071)<.244&&rails.some(([a,b])=>x>a-.205&&x<b+.205))return true
 return streetBronze.some(([X,Z])=>abs(x-X)<.602&&abs(z-Z)<.621)
}
function streetMetal(k,m){
 const T=k.T
 if(m.wornMetal)return m.wornMetal
 const map=k.tex(128,256,(c,w,h)=>{
   const n=k.rng(84109),p=c.createImageData(w,h),d=p.data
   for(let i=0;i<w;i++){
      const stripe=n()*21
      for(let j=0;j<h;j++){
         const a=(j*w+i)*4,q=13*n()+stripe+5*sin(i*.6+j*.007)
         d[a]=130+q;d[a+1]=88+q;d[a+2]=52+q;d[a+3]=255
      }
   }
   c.putImageData(p,0,0)
 },true)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1.178,.941)
 return m.wornMetal=new T.MeshStandardMaterial({map,roughness:.411,metalness:.392})
}
function bronzeSeats(k,C,baseY){
 const {group:G,box:B,rod:R,poly,m,lathe}=C
 const worn=streetMetal(k,m),garden=streetGarden(k)
 const dark=0x322d28,edge=0xb9976f,rail=0x25292b
 const occupants=k.parent?.userData&&(k.parent.userData.bistro??=[])
 for(const [i,[x,z,w]] of benches.entries())G(x,baseY,z,.041,()=>{
    const half=w*.5
    // Thick granite end pieces, tucked steel frame and fine anti-skate pins.
    k.plane(0,.018,0,w+1.19,1.762,garden.occlusion,0,-pi/2)
    B(0,.398,0,w,.141,.618,m.ivory)
    B(0,.308,0,w-.227,.062,.514,0x615b51)
    B(0,.288,0,w-.252,.044,.472,0x383733)
    for(const s of sides){
       B((half-.207)*s,.182,0,.347,.331,.582,m.ivory,0,0,-s*.224)
       B((half-.243)*s,.084,0,.236,.089,.443,0x5c574e)
       B(0,.459,s*.304,w-.037,.016,.029,0xd0c7b7,0,s*.377)
       B((half-.502)*s,.473,0,.022,.013,.606,rail)
       R((half-.502)*s,.458,-.292,(half-.502)*s,.483,-.292,.022,rail,6)
    }
    if(occupants){
       const a=k.frame().elements
       for(const s of (i===1?sides:[i===2?-1:1])){
          const d=.414*s
          occupants.push([a[12]+a[0]*d,a[14]+a[2]*d,atan2(-a[8],-a[10])-.117*s,
             a[13],.469,false,i===1?-.346*s:.265,i===1])
       }
    }
 })
 for(const [i,[x,z]] of streetBronze.entries())G(x,baseY,z,i%2?.104:-.125,()=>{
    k.plane(0,.014,0,1.974,1.794,garden.occlusion,0,-pi/2)
    B(0,.036,0,.585,.085,.607,dark)
    const V=[[-.379,.072,.327],[.329,.059,.296],[.404,.581,.281],[-.292,.869,.246],
       [-.346,.066,-.322],[.327,.065,-.357],[.315,.562,-.336],[-.379,.774,-.191]]
    for(const quad of [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7]]){
       const g=new k.T.BufferGeometry()
       g.setAttribute('position',new k.T.Float32BufferAttribute(quad.flatMap(v=>V[v]),3))
       g.setAttribute('uv',new k.T.Float32BufferAttribute([0,0,.7,0,.7,.66,0,.66],2))
       g.setIndex([0,1,2,0,2,3]);k.add(g,worn)
    }
    for(const [p,q] of [[0,3],[1,2],[3,2],[2,6],[6,7],[7,3]])R(...V[p],...V[q],.0091,edge,5)
 })
 for(const [x,X] of rails){
    const z=29.071,w=X-x,center=(x+X)*.5
    for(let y of [.146,.956,1.098])B(center,y,z,w,y===1.098?.043:.032,.048,rail)
    const count=Math.round(w/.145)
    for(let j=1;j<count;j++){
       const u=x+j*w/count
       B(u,.644,z,.019,1.025,.022,rail)
       if(j%2===0)B(u,1.139,z,.026,.108,.026,0x181c21,0,0,.13)
    }
    const posts=Math.ceil(w/1.97)
    for(let j=0;j<=posts;j++){
       const u=x+j*w/posts
       lathe(u,z,[[.012,.084],[.044,.084],[.061,.058],[.186,.053],[.221,.041],[1.073,.037],[1.106,.054],[1.164,.052],[1.197,.03],[1.225,.016]],m.iron,7)
    }
 }
}
function canalMarkers(k,m){
 const T=k.T
 if(!m.canal){
    const map=k.tex(1024,256,(c,w,h)=>{
       const icons=['H E E R E    G R A C H T       ·       1 6 4 6','B R O A D    S T R E E T       ·       1 6 7 6',
         'B U T T O N W O O D       ·       1 7 9 2','S T O C K    E X C H A N G E       ·       1 9 0 3']
       const rng=k.rng(1833)
       for(let i=0;i<4;i++){
          const y=i*64,grad=c.createLinearGradient(0,y,0,y+64)
          grad.addColorStop(0,'#726d63');grad.addColorStop(.08,'#b8ac9d')
          grad.addColorStop(.33,'#a79b8e');grad.addColorStop(.93,'#9c9487');grad.addColorStop(1,'#706957')
          c.fillStyle=grad;c.fillRect(0,y,w,64)
          c.fillStyle='#d5c9b9';c.font='500 36px Georgia';c.textBaseline='middle';c.textAlign='center'
          c.fillText(icons[i],512,y+33.8,w*.906)
          c.fillStyle='#58524c';c.fillText(icons[i],512,y+32,w*.906)
          for(let X of [36,988]){
             c.save();c.translate(X,y+32);c.rotate(pi*.25)
             c.fillRect(-6,-6,12,12);c.restore()
          }
       }
       for(let j=0;j<8357;j++){
          c.fillStyle=j%2?'#f9ead235':'#372a2725';c.fillRect(rng()*w,rng()*h,2.5,1.3)
       }
    },true)
    m.canal=new T.MeshStandardMaterial({map,roughness:.63})
 }
 for(let i=0;i<4;i++){
    const x=4.336+(2*i-3)*9.798+.531
    const g=new T.PlaneGeometry(2.963,.248),uv=g.attributes.uv
    for(let j=0;j<4;j++)uv.setY(j,1.-(i+(1-uv.getY(j))*.94+.03)/4)
    const M=new T.Matrix4().makeRotationY(-pi*.5).multiply(new T.Matrix4().makeRotationX(-pi*.5))
    k.add(g,m.canal,M.setPosition(x,-.098,35.519))
 }
}
// Course coordinates are in metres. New Street and Nassau split the
// grade, and the curved shoulders change the number of stones across it.
// Reuse the city's scanned granite, aggregate and packed height surfaces.
window.FinancialShowcase=k=>streetGlass(k,k.shared.wallDistrict??={})
window.FinancialSetts=k=>cobbles(k,k.shared.wallDistrict??={})
function cobbles(k,m){
 if(m.graniteSetts)return m.graniteSetts
 const sett=k.shared.citySettMap||k.roadAssets?.street?.map
 const slab=k.shared.citySlabMap||k.roadAssets?.asphalt?.map
 const stone=new k.T.MeshStandardMaterial({roughness:.776,color:sett?0xffffff:0x918b85})
 stone.name='Wall & Broad · granite setts'
 if(!sett||!slab)return m.graniteSetts=stone
 const aoh=!k.eco&&k.shared.citySettProfile?.()
 stone.customProgramCacheKey=()=>k.eco?'Wall-setts-lite':'Wall-setts'
 stone.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{wsPave:{value:sett},wsGrit:{value:slab},wsAoh:{value:aoh||sett},wsHeight:{value:aoh?1:0}})
   s.vertexShader='varying vec4 wsLane;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float broad=step(40.,uv.x);
      wsLane=vec4(uv.x-100.*broad,uv.y,mix(position.x-161.,1948.-position.z,broad),broad);
      // The third alignment is the pedestrian lane from Coenties Alley
      // to Hanover Square. Its Y coordinate follows the bend in metres.
      if(uv.x>180.)wsLane=vec4(uv.x-196.52,203.48-uv.x,uv.y,2.);
      // Separate survey axes for Front and Fulton at the Seaport.
      if(uv.x>280.)wsLane=vec4(uv.x-300.,306.7-uv.x,uv.y,3.);
      if(uv.x>380.)wsLane=vec4(uv.x-400.,413.2-uv.x,uv.y,4.);
      if(uv.x>480.)wsLane=vec4(uv.x-500.,526.901-uv.x,uv.y,5.);
      if(uv.x>580.)wsLane=vec4(uv.x-600.,20.,uv.y,6.);
   `)
   s.fragmentShader=`
    varying vec4 wsLane;
    uniform sampler2D wsPave,wsGrit,wsAoh;
    uniform float wsHeight;
    vec2 wsRandom(vec2 id){
       vec3 a=fract(id.xyx*vec3(.10879,.10611,.11313));
       a+=dot(a,a.yzx+33.33);
       return fract((a.xx+a.yz)*a.zy);
    }
    float wsWear(vec2 t){
       vec2 xy=floor(t),f=fract(t);
       f=f*f*(3.-2.*f);
       return mix(mix(wsRandom(xy).x,wsRandom(xy+vec2(1,0)).x,f.x),
                  mix(wsRandom(xy+vec2(0,1)).x,wsRandom(xy+vec2(1)).x,f.x),f.y);
    }
    float wsJoint(float x,float width,float scale){
       return (1.-smoothstep(width-scale*.52,width+scale*.52,abs(x)))*min(1.,width*2./scale);
    }
   `+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 wsP=wsLane.zx;
      vec3 wsAxis=mix(vec3(.9942,0.,.107),vec3(-.113,0.,-.9935),wsLane.w);
      bool wsPort=wsLane.w>2.5&&wsLane.w<5.5;
      if(wsPort){
         wsAxis=wsLane.w>3.5?vec3(.90733,0.,.42041):vec3(.40246,0.,-.91544);
      }else if(wsLane.w>1.5){
         float a=wsLane.z<20.?.444:wsLane.z<31.?.387:wsLane.z<47.?.245:.207;
         wsAxis=vec3(sin(a),0.,-cos(a));
      }
      if(wsLane.w>4.5)wsAxis=vec3(-.84961,.0,.52741);
      if(wsLane.w>5.5)wsAxis=vec3(-.979592,.0,.200994);
      vec3 wsAcross=vec3(-wsAxis.z,0.,wsAxis.x);
      vec3 wsV=vViewPosition*mat3(viewMatrix);
      vec2 wsDir=vec2(dot(wsAxis,wsV),dot(wsAcross,wsV))/max(.78,abs(wsV.y));
      float wsDrain=wsLane.w>5.5?2.:min(wsLane.x,wsLane.y);
      float wsMask=1.-step(.261,wsDrain);
      vec2 wsB=vec2(wsP.x,wsLane.x);
      vec2 wsDX=dFdx(wsB),wsDY=dFdy(wsB);
      float wsPx=max(.001,max(length(wsDX),length(wsDY)));
      float wsClose=1.-smoothstep(.016,.083,wsPx);
      float wsAge=wsWear(wsP*vec2(.244,.47));
      float wsStain=wsWear(wsP*vec2(1.71,2.83));
      // Upright soldier course along the storm channel and long flat courses between.
      wsB.y+=.016*wsAge+.011*wsStain;
      if(wsMask>.5){
        wsB=vec2(wsDrain,wsP.x+.22);
        wsDX=wsDX.yx;wsDY=wsDY.yx;wsDir=wsDir.yx;
      }
      float wsRow=wsB.y*(wsPort?7.752:6.835)+.5;
      vec2 wsChoice=wsRandom(vec2(floor(wsRow),wsLane.w*16.+wsMask));
      vec2 wsRate=wsPort?vec2(.332+wsChoice.x*.094,7.752/12.):vec2(.246+wsChoice.x*.077,6.835/12.);
      vec2 wsUV=wsB*wsRate+vec2(wsChoice.y,0.);
      wsDX*=wsRate;wsDY*=wsRate;
      vec3 wsStone=textureGrad(wsGrit,wsP*.411,dFdx(wsP)*.411,dFdy(wsP)*.411).rgb;
      vec3 wsProfile=vec3(.841,.75,.701);
      vec2 wsSlope=vec2(0.);
      if(wsClose>.005){
        if(wsHeight>.5&&wsPx<.035){
          float safe=smoothstep(.0,.151,.5-abs(fract(wsRow)-.5));
          vec2 shift=clamp(wsDir*.021,vec2(-.031),vec2(.031))*wsRate*wsClose*safe;
          wsUV+=(textureGrad(wsAoh,wsUV,wsDX,wsDY).b-.792)*shift;
        }
        vec3 a=textureGrad(wsAoh,wsUV-wsRate*vec2(.007,.004),wsDX,wsDY).rgb;
        vec3 b=textureGrad(wsAoh,wsUV+wsRate*vec2(.007,-.004),wsDX,wsDY).rgb;
        vec3 c=textureGrad(wsAoh,wsUV+wsRate*vec2(.0,.008),wsDX,wsDY).rgb;
        vec3 y=mix(vec3(a.g,b.g,c.g),vec3(a.b,b.b,c.b),wsHeight);
        wsProfile=mix(wsProfile,(a+b+c)/3.,wsHeight);
        wsSlope=clamp(vec2((y.x-y.y)*1.681,((y.y+y.x)*.5-y.z)*2.06),vec2(-.386),vec2(.386));
        wsSlope=mix(wsSlope,wsSlope.yx,wsMask)*wsClose;
      }
      float wsTrench=1.-smoothstep(.056,.421,wsDrain+.064*wsStain);
      float wsLine=wsJoint(wsDrain-.261,.012,wsPx);
      float wsFall=(1.-smoothstep(.1,.73,wsDrain))*(.32+.51*wsAge+.49*wsStain);
      float wsHeel=smoothstep(.44,.787,.683*wsAge+.317*wsStain);
      vec3 wsRaw=textureGrad(wsPave,wsUV,wsDX,wsDY).rgb;
      float wsLight=smoothstep(.117,.376,wsRaw.g);
      vec3 wsTone=mix(vec3(wsRaw.g),wsRaw,.367);
      vec3 wsShade=mix(vec3(1.14,1.079,1.046),vec3(.809,.9,.992),wsChoice.x*.46+wsAge*.383+.18*wsMask);
      wsTone=wsTone*wsShade*.855+vec3(.032,.03,.027);
      wsTone*=.897+.233*wsAge+.17*(wsStain-.5)+.559*(wsStone.g-.241);
      wsTone*=1.+wsClose*(.309*(wsProfile.r-.81)+.268*(wsProfile.b-.667));
      wsTone*=1.-.217*wsTrench-.367*wsLine-.201*wsFall-.121*wsMask;
      wsTone=mix(wsTone,wsTone*vec3(.956,.896,.848),wsClose*wsHeel);
      if(wsPort)wsTone=wsTone*vec3(.759,.671,.598)+vec3(.087,.077,.063);
      if(wsLane.w>5.5){
         // The bronze on the tapered island casts soft contact under
         // four splayed feet. The courses turn with the Broadway split.
         vec2 delta=wsP-vec2(.51,3.05);
         float hold=.466*exp(-.793*delta.x*delta.x-.241*delta.y*delta.y);
         vec2 a=delta-vec2(-1.216,1.152),b=delta-vec2(.418,.83);
         vec2 c=delta-vec2(-.622,-1.089),d=delta-vec2(.538,-1.408);
         vec2 rake=vec2(12.21,7.841);
         float sole=min(min(dot(a*a,rake),dot(b*b,rake)),min(dot(c*c,rake),dot(d*d,rake)));
         float bronze=.937*exp(-sole);
         float trample=wsWear(wsP*vec2(.581,.77));
         vec3 laid=wsTone*vec3(.861,.927,.976)+vec3(.043,.04,.036);
         wsTone=mix(wsTone,laid,.192+trample*.687)*(1.-hold)*(1.-bronze);
      }else if(wsLane.w>4.5){
         // South plaza. Broad wheel-friendly flags join both MTA
         // thresholds, the park and the foot of the Custom House stairs.
         float band=max(abs(wsP.y-25.56)-.985,abs(wsP.x+2.312)-24.078);
         float aisle=max(abs(wsP.x)-1.393,13.729-wsP.y);
         float stair=max(abs(wsP.x)-9.763,abs(wsP.y-12.84)-1.511);
         vec2 rear=abs(wsP-vec2(-16.7,19.808))-vec2(6.696,3.716);
         vec2 cab=abs(wsP-vec2(16.218,23.669))-vec2(2.215,1.971);
         float granite=min(min(aisle,band),min(stair,min(max(rear.x,rear.y),max(cab.x,cab.y))));
         vec2 pitch=vec2(1.182,.744);
         vec2 q=wsP/pitch;
         q.x+=.5*mod(floor(q.y),2.);
         vec2 seam=(.5-abs(fract(q)-.5))*pitch;
         vec2 aa=max(fwidth(wsP),vec2(.0008));
         vec2 joint=clamp((vec2(.005)+aa*.5-seam)/aa,vec2(.0),min(vec2(1.),.01/aa));
         float speckle=wsRandom(floor(q)).r;
         vec3 flag=mix(vec3(.193,.189,.181),vec3(.31,.295,.268),speckle);
         flag*=clamp(1.+1.812*(wsStone.g-.241)+.204*(wsAge-.643),.537,1.36);
         flag*=1.-.597*max(joint.x,joint.y);
         flag*=1.-.132*(1.-smoothstep(.072,.761,-granite));
         float marker=min(max(abs(wsP.x+22.69)-.284,abs(wsP.y-19.808)-2.683),max(abs(wsP.x-14.443)-.256,abs(wsP.y-23.669)-.786));
         if(marker<0.){
            float dist=length(fract(wsP/.06)-.5);
            float studs=(1.-smoothstep(.134,.25,dist))*(1.-smoothstep(.012,.044,wsPx));
            flag=mix(flag,vec3(.441,.342,.212)*(.83+studs*.516),.57);
         }
         wsTone=mix(wsTone,flag,1.-smoothstep(-wsPx*.54,wsPx*.54,granite));
         wsTone*=1.-.108*wsJoint(granite,.057,wsPx)-.526*wsJoint(granite,.013,wsPx);
         wsSlope*=smoothstep(-.071,.001,granite);
      }
      diffuseColor.rgb=wsTone;
   `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.91-.207*wsLight-.133*wsHeel-.134*wsFall+.17*(wsProfile.g-.612),.36,.997);
   `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=normalize(normal+mat3(viewMatrix)*(wsAxis*wsSlope.x+wsAcross*wsSlope.y));
   `)
   k.weather?.bind(s,'stone')
   k.night?.ground(s)
 }
 return m.graniteSetts=stone
}
// Only foliage and contact shade are needed here. Avoid cold building
// the full Downtown park wall, hedge and paving maps for this one curb.
function streetGarden(k){
 const m=k.shared.wallDistrict,T=k.T
 if(m.grove)return m.grove
 if(k.shared.libertyGarden)return k.shared.libertyGarden
 const rnd=k.rng(4169)
 const map=k.tex(256,256,g=>{
    for(let i=0;i<14;i++){
       const d=(i-6.5)*.159,l=134+rnd()*75
       g.save();g.translate(128,219);g.rotate(d)
       g.strokeStyle='#6c5749';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-l);g.stroke()
       for(let j=0;j<9;j++){
          const x=(j%2?1:-1)*(9+rnd()*17),y=-l*(j+3)/12
          g.beginPath();g.moveTo(0,y+11);g.lineTo(x,y);g.stroke()
          for(let n=0;n<8;n++){
            g.fillStyle=['#46692d','#7ca349','#6b8a2e','#436a2e','#68913b','#94a93e'][(rnd()*6)|0]
            g.beginPath();g.ellipse(x+rnd()*25-13,y+rnd()*26-12,2.1+rnd()*1.83,3.7+rnd()*3.1,rnd()*2.88,0,tau);g.fill()
          }
       }
       g.restore()
    }
 })
 const leaf=color=>new T.MeshStandardMaterial({map,color,side:T.DoubleSide,alphaTest:.43,roughness:.83,emissive:0x303219,emissiveMap:map})
 const ao=k.tex(96,96,c=>{
    const g=c.createRadialGradient(48,48,1,48,48,48)
    g.addColorStop(0,'#0d0905ca');g.addColorStop(.53,'#110f095a');g.addColorStop(1,'#17120d00')
    c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 return m.grove={leaves:leaf(0xf6ffde),dark:leaf(0xa4c584),occlusion:new T.MeshBasicMaterial({map:ao,transparent:true,opacity:.62,depthWrite:false})}
}
// A single shared print for the black Financial District blades, street
// directory, news boxes, bronze markers and the cast-iron utility covers.
function cornerPrint(k,C){
 const {m,T}=C
 if(!m.streetNames){
   const map=k.tex(768,768,g=>{
     const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
     const ink=(x,y,s,n,c,w=340,f='Arial',wt='bold')=>{
       g.fillStyle=c;g.font=wt+' '+n+'px '+f;g.fillText(s,x,y,w)
     }
     const ring=(x,y,r,c,d=1)=>{
       g.beginPath();g.arc(x,y,r,0,tau)
       if(d){g.strokeStyle=c;g.lineWidth=d;g.stroke()}else{g.fillStyle=c;g.fill()}
     }
     g.textAlign='center';g.textBaseline='middle'
     box(0,0,768,768,'#202328')
     for(const [i,[name,number]] of [
        ['Wall St','1–9 →'],['Broadway','61–90'],['Wall St','11–19'],['New St','01–40'],
        ['Broad St','01–11'],['Wall St','20–40']
     ].entries()){
       const x=i%2*384,y=78*Math.floor(i/2)
       box(x+3,y+3,378,72,'#dfded4')
       box(x+5,y+5,374,68,'#1e282a')
       ink(x+222,y+42,name,55,'#f1f0e8',283)
       ink(x+51,y+47,number,20,'#eeefe4',75)
       ink(x+51,y+25,'MANHATTAN',10,'#e5e2d7',78)
     }
     box(0,240,224,295,'#2a3438')
     ink(112,267,'LOWER',25,'#eff2ec')
     ink(112,294,'MANHATTAN',24,'#e5eae7')
     box(13,313,198,160,'#a3b9be')
     g.save();g.beginPath();g.rect(13,313,198,160);g.clip()
     g.translate(115,386);g.rotate(.28)
     for(let j=0;j<14;j++)for(let i=0;i<12;i++){
       const x=i*23-134,y=j*12-71
       const green=(i+j*7)%13===3
       box(x+y*.12,y,20,10,green?'#869c77':i>8||j>9?'#c5c4ba':'#e5e5dd')
     }
     g.restore();ring(97,399,5,'#c74029',0);ring(97,399,10,'#bf3927',1.9)
     ink(112,493,'WALL ST   /   BROADWAY',13,'#ffffff',192)
     ink(112,516,'FINANCIAL DISTRICT',12,'#b7c7c9',192)
     for(let i=0;i<2;i++){
       const x=i*187+229
       box(x,242,185,256,'#e3dfd4')
       box(x,245,185,30,i?'#a22c22':'#1f4352')
       ink(x+92,259,i?'DAILY PRESS':'The Market',21,'#f7f4e7',171,'Georgia')
       ink(x+92,298,i?'CITY EDITION':'DOWNTOWN',29,'#201f1f',174,'Georgia')
       box(x+8,318,102,78,i?'#72594b':'#566870')
       for(let j=0;j<10;j++)box(x+11+j*9,323+(j*23)%43,7,29,'#242d34')
       for(let j=0;j<16;j++)box(x+115,318+j*5,62,2,'#383839')
       for(let j=0;j<13;j++)for(let a=0;a<3;a++)box(x+7+a*58,402+j*6,54,2,'#383839')
     }
     box(612,248,149,128,'#324937')
     ink(687,280,'KEEP',27,'#cee5d1',142)
     ink(687,310,'NYC',34,'#f0f0e7',142)
     ink(687,344,'CLEAN',28,'#dbebe4',142)
     for(let i=0;i<2;i++){
       const x=118+250*i,y=652
       ring(x,y,114,'#302c29',0)
       for(const [r,col,n] of [[108,'#77736a',8],[103,'#262324',3],[99,'#918578',2],[84,'#6c6156',5],[78,'#302823',4]])ring(x,y,r,col,n)
       for(let j=-5;j<=5;j++)for(let a=-5;a<=5;a++){
         if(a*a+j*j>27)continue
         box(x+j*14-5,y+a*14-5,10,10,'#6d645a')
         box(x+j*14-5,y+a*14-5,10,2,'#9d9082')
       }
       g.save();g.translate(x,y)
       for(let j=0;j<12;j++){
         g.rotate(pi/6);ring(91,0,3.3,'#201d1b',0)
       }
       g.restore()
       box(x-61,y-14,122,28,'#453d34')
       ink(x,y,i?'ELECTRIC':'N.Y.C. SEWER',19,'#b2a69b',112)
     }
   },true)
   m.streetNames=new T.MeshStandardMaterial({map,roughness:.61})
 }
 const rect=new T.PlaneGeometry(),a=rect.attributes.uv,M=new T.Matrix4()
 return function(x,y,z,w,h,u,v,du,dv){
   const U=(u+1)/768,V=1-(v+dv-1)/768,u1=(u+du-1)/768,v1=1-(v+1)/768
   a.array.set([U,v1,u1,v1,U,V,u1,V])
   k.add(rect,m.streetNames,M.makeScale(w,h,1).setPosition(x,y,z))
 }
}
// Seasonal planting in the hanging baskets and grey DOT tubs. A
// double-sided cut-out carries the fine leaflets between the real stems.
function seasonal(k,m){
 if(m.flower)return m.flower
 const T=k.T,seed=k.rng(28232)
 const map=k.tex(288,256,g=>{
   function oval(x,y,a,b,r,c){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill()
   }
   for(let j=0;j<16;j++){
      const x=(j-7.5)*15+144,y=31+seed()*79,h=137+seed()*71,t=(x-144)*.106
      g.strokeStyle='#546933';g.lineWidth=2
      g.beginPath();g.moveTo(x-t*3,h);g.quadraticCurveTo(x+21,115,x,y);g.stroke()
      for(let n=1;n<=6;n++){
         const v=y+(h-y)*n/7,u=x-t*n*.236
         for(let s of sides){
            const rot=s*(1.08+seed()*.78),r=8+seed()*13
            const col=['#384f24','#4b681e','#5b792e','#9ba444','#bac45c','#718c23'][(seed()*6)|0]
            oval(u+s*9,v,r,r*.423,rot,col)
            oval(u+s*9,v,r*.77,.67,rot,'#d6cc709b')
         }
      }
      const petals=[['#df393b','#ed6441'],['#e81b51','#fa6992'],['#ef9962','#f3bae2'],['#eee5ba','#ffefde']][j%4]
      for(let p=0;p<3;p++){
         const u=x+seed()*19-9,v=y+seed()*27-13,r=4+seed()*5
         oval(u,v+3,r*1.71,r*1.531,1.006,'#5c0a1d')
         for(let i=0;i<5;i++)oval(u+cos(i*1.26)*r,v+sin(i*1.26)*r,r*.974,r*.761,i*.94,petals[i%2])
         oval(u,v,2.94,3.12,.22,'#f99e26')
      }
   }
   // Trailing stems hang clear of the lip of the planter.
   for(let j=0;j<13;j++){
      const x=41+seed()*215,n=4+((seed()*7)|0)
      for(let t=0;t<n;t++){
         const X=x+sin(t*.94)*6,y=137+t*10
         oval(X,y,9,6,t*1.4,t%5===0?'#adba4c':t%3?'#658338':'#385325')
      }
   }
 },true)
 map.anisotropy=4
 return m.flower=new T.MeshStandardMaterial({map,alphaTest:.44,side:T.DoubleSide,roughness:.82,emissiveMap:map,emissive:0x716151,emissiveIntensity:.49})
}
function garland(k,C,x,y,z,r,phase){
 const {m}=C
 const paint=seasonal(k,m)
 for(let j=0,n=k.eco?6:9;j<n;j++){
    const a=j*2.397+phase,h=y+.071*cos(a*7),d=.89*r
    k.plane(x+sin(a)*d,h,z+cos(a)*d,r*(1.144+.14*sin(a*4)),r*(1.29+.26*cos(a*2)),paint,a+.164*sin(a*3),.153+.371*sin(a),.195*cos(a*4))
 }
}
function bellBasket(k,C,side){
 const {rod:R,lathe}=C,metal=0x364039
 const z=side*.501,y=2.607
 R(0,y-.115,0,0,y-.115,z,.038,metal,5)
 R(0,y-.418,0,0,y-.13,z,.021,metal,5)
 lathe(0,z,[[y-.292,.063],[y-.24,.198],[y-.097,.297],[y,.343],[y+.021,.308]],metal,11)
 garland(k,C,0,y+.102,z,.379,side+.317)
}
function planterBowl(k,C,index){
 const {lathe,m,rod:R}=C,garden=streetGarden(k)
 const zinc=0x535854
 k.plane(0,.011,0,2.187,2.211,garden.occlusion,0,-pi/2)
 lathe(0,0,[[0,.307],[.056,.335],[.072,.373],[.476,.563],[.651,.602],[.693,.625],[.735,.603],[.737,.571],[.648,.552]],zinc,16)
 lathe(0,0,[[.652,.601],[.667,.623]],0x84867d,16)
 R(0,.547,0,0,.693,0,.536,0x483b2c,14)
 for(let i=0;i<8;i++){
    const a=2.124*i+index
    k.plane(.198*sin(a),.963+.1*cos(a),.198*cos(a),1.032,1.131,i%2?garden.dark:garden.leaves,a,-.331)
 }
 garland(k,C,0,.799,0,.491,index)
}

function walkDetails(k,C,b){
 const {box:B,rod:R,lathe,m,group:G,T}=C,bed=streetGarden(k),steel=0x2b3330,bright=0x69726b
 const ink=cornerPrint(k,C),circle=new T.CircleGeometry(1,24),normal=circle.attributes.uv.array.slice(),M=new T.Matrix4()
 const brass=0xa9946d,hood=0x25332f,bulb=k.night?(m.lampGlass??=k.night.tint(k.mat(0xdedacc,.31,.13).clone(),'lantern',1.233)):0xe5ded1
 function label(i,w,z){
   B(0,0,z,w,.335,.046,0xb9b8b0)
   for(let a of sides)G(0,0,z,a<0?pi:0,()=>ink(0,0,.028,w-.016,.316,i%2*384,78*Math.floor(i/2),384,78))
   for(let x of [-.513,.513])R(x,-.084,z+.028,x,-.084,z+.037,.016,bright,6)
 }
 function lamp(x,z,broad=false){
   // Curled cast-iron arm with a wired opal pendant. The hood, glass
   // diffuser and finial are separate surfaces under an actual light.
   const dir=broad?(z<39?1:-1):(z<1861||x===228.194?1:-1)
   G(0,0,0,-dir*pi*.5,()=>{
     lathe(0,0,[[0,.219],[.077,.219],[.14,.177],[.927,.135],[1.056,.158],[1.096,.143],[1.207,.102],[1.254,.088],[4.22,.073],[4.241,.143],[4.31,.143],[4.351,.091],[5.417,.075],[5.565,.128],[5.591,.058],[5.78,.016]],steel,9)
     if(!C.far)for(let j=0;j<7;j++){
        const a=tau*j/7
        R(.166*sin(a),.131,.166*cos(a),.131*sin(a),.917,.131*cos(a),.012,0x3b433e,4)
     }
     for(const h of [1.052,4.243,5.52])R(0,h,0,0,h+.021,0,.153,bright,9)
     const arc=(a,b,c,d,e,f,r,n)=>{
       let X=a,Y=b
       for(let j=1;j<=n;j++){
         const t=j/n,s=1-t,u=s*s*a+2*s*t*c+t*t*e,v=s*s*b+2*s*t*d+t*t*f
         R(X,Y,0,u,v,0,r,steel,6);X=u;Y=v
       }
     }
     arc(0,4.364,.24,5.388,.912,5.362,.046,7)
     arc(.912,5.362,1.608,5.389,1.604,4.785,.046,7)
     arc(.077,5.36,.95,5.873,1.458,5.186,.027,8)
     arc(.055,4.853,.623,4.415,.815,4.902,.031,7)
     arc(.815,4.902,.964,5.371,.628,5.301,.031,6)
     arc(.04,4.494,.366,4.322,.383,4.659,.026,7)
     R(.733,5.675,0,.733,5.324,0,.03,steel)
     lathe(1.604,0,[[4.455,.314],[4.541,.309],[4.628,.161],[4.682,.108],[4.756,.11],[4.851,.067],[4.875,.004]],hood,13)
     lathe(1.604,0,[[3.986,.015],[4.021,.083],[4.254,.209],[4.398,.225],[4.469,.199]],bulb,14)
     for(let i=0;i<4;i++){
       let a=tau*i/4,u=.224*cos(a),v=.224*sin(a)
       R(1.604+.32*u,4.011,.32*v,1.604+u,4.326,v,.013,hood,5)
       R(1.604+u,4.326,v,1.604+u,4.478,v,.013,hood,5)
     }
     R(1.604,3.96,0,1.604,4.061,0,.067,steel,8)
     k.night?.light(1.604,4.131,0,0xffdb9f,1.72,'lantern')
   })
   if(broad||x<166){
      G(0,0,0,broad?pi*.5:0,()=>{for(let s of sides)bellBasket(k,C,s)})
   }
   if(broad){
      if(x>30||x< -23){
         G(0,3.337,0,0,()=>label(4,1.712,.124))
         G(0,3.713,0,pi*.5,()=>{
            if(x>30)label(5,1.779,.124)
            else{
               B(0,0,.124,1.774,.32,.058,0xe8e1d2)
               for(let t of sides)G(0,0,.124,t<0?pi:0,()=>C.sign(0,0,.036,1.746,.304,'Exchange Pl','#efece8','bold','#202829'))
            }
         })
      }
   }else if(x<166||x===205.06){
      G(0,3.028,0,0,()=>label(x<166?0:2,1.578,.124))
      G(0,3.42,0,pi*.49,()=>label(x<166?1:3,1.841,.129))
   }
 }
 function planter(a){
   const green=0x28433a
   B(0,.126,0,1.373,.195,.672,0x282927)
   B(0,.417,0,1.46,.466,.748,green)
   B(0,.632,0,1.532,.101,.838,0x46504b)
   B(0,.689,0,1.429,.039,.73,0x514635)
   for(let s of sides){
     B(0,.451,.381*s,1.257,.31,.026,0x354c3e)
     B(0,.64,.423*s,1.487,.016,.013,brass)
     for(let d of sides)B(d*.72,.38,.393*s,.037,.518,.037,0x647064)
     for(let j=0;j<5;j++)B((j-2)*.259,.434,.399*s,.015,.27,.021,green)
   }
   for(let j=0;j<16;j++){
     const u=.602*sin(3.389*j),z=.282*cos(j*1.99),r=.14*cos(j*1.7)
     k.plane(u,.951+r,z,.858,.953+r,j%3?bed.dark:bed.leaves,a+j*1.976,.39+.29*cos(j))
   }
   for(let j=0;j<6;j++)k.plane(.57*cos(j*pi/3),.947+.086*sin(a+j),.329*sin(j*pi/3),.67,.65,seasonal(k,m),pi/2-j*pi/3,.131)
   if(!k.eco){
     for(let j=0;j<14;j++){
       const u=.682*sin(2.99*j),Z=.327*cos(j*1.437),h=1.116+.188*sin(j*3.82)
       const bud=j%5?0xf4efe1:0xd7906a
       R(u,.797,Z,u+.08,h,Z,.014,0x506430,4)
       R(u+.08,h-.026,Z,u+.086,h+.018,Z,.048,bud,6)
       R(u+.068,h+.021,Z,u+.063,h+.024,Z,.026,0xe4b657,6)
     }
   }
 }
 function bin(){
   lathe(0,0,[[.002,.32],[.079,.313],[.847,.334],[.915,.354],[.946,.311],[.943,.257],[.729,.252],[.73,0]],0x25312c,12)
   for(let j=0;j<18;j++){
      const a=j*tau/18
      R(.31*sin(a),.057,.31*cos(a),.334*sin(a),.865,.334*cos(a),.016,0x465047,5)
   }
   B(0,.566,.341,.344,.25,.063,hood)
   ink(0,.566,.377,.329,.224,612,248,149,128)
 }
 function boxRack(x){
   if(x<200){
     B(0,.16,0,.539,.314,.36,steel)
     B(0,.371,0,.372,.36,.252,0x354248)
     B(0,.818,0,.563,.698,.434,0x16476c)
     B(0,1.184,0,.603,.072,.48,0x275e84)
     for(let s of sides)G(0,.816,0,pi*s*.5,()=>{
       B(0,0,.281,.405,.585,.027,steel)
       ink(0,0,.299,.364,.522,s<0?229:416,242,185,257)
     })
     ink(0,.811,.223,.428,.578,229,242,185,257)
     R(-.198,.658,.259,-.198,.98,.259,.021,bright)
   }else{
     B(0,.051,0,.474,.088,.714,iron)
     B(0,.942,0,.139,1.862,.654,0x344246)
     for(let s of sides)G(0,1.433,0,s*pi/2,()=>ink(0,0,.073,.604,.819,0,241,224,295))
     B(0,1.88,0,.195,.1,.681,steel)
     B(0,.862,.331,.069,.787,.018,0xf3b425)
   }
 }
 function handle(p){
   const {name,x,z}=p
   if(name==='lamp')lamp(x,z)
   else if(name==='garden')planter(x)
   else if(name==='bin')bin()
   else if(name==='sign')boxRack(x)
   else{
     lathe(0,0,[[.002,.135],[.047,.131],[.124,.096],[.723,.093],[.794,.119],[.833,.119],[.87,.08],[.896,.016]],0x2c3634,9)
     R(0,.715,0,0,.751,0,.101,0xa7a393,9)
   }
   k.plane(0,.013,0,p.w*3.61+.269,p.d*3.41+.295,bed.occlusion,0,-pi*.5)
 }
 G(-b.x,0,-b.z,0,()=>{
   for(let i=0;i<sidewalk.length;i+=6){
     stage(k,function wallFurniture(){
       for(const p of sidewalk.slice(i,i+6))G(p.x,0,p.z,p.a,()=>handle(p))
     })
   }
   stage(k,function serviceCovers(){
     for(const [j,[x,z,r]] of [[164.96,1865.31,.38],[179.76,1866.47,.352],[196.02,1867.118,.424],[219.13,1871.31,.429],[232.98,1870.816,.35],[240.11,1873.96,.409],[245.68,1872.18,.396],[256.634,1875.189,.421],[272.83,1907.718,.395],[270.553,1923.42,.39]].entries()){
       const y=x>262?-.122:-.107
       const uv=circle.attributes.uv
       for(let n=0;n<uv.count;n++)uv.setXY(n,(normal[n*2]*222+7+(j%2)*250)/768,1-(763-normal[n*2+1]*222)/768)
       k.add(circle,m.streetNames,M.makeRotationX(-pi/2).scale(new T.Vector3(r,r,1)).setPosition(x,y+.005,z))
       R(x,y-.059,z,x,y+.003,z,r+.026,0x4d4d48,22)
     }
   })
 })
 G(0,0,0,b.ry,()=>{
    for(const [x,z] of broadLamps)stage(k,function broadStreetLight(){
       G(x,0,z,0,()=>{
          lamp(x,z,true)
          k.plane(0,.013,0,.973,.987,bed.occlusion,0,-pi*.5)
       })
    })
 })
}
// Small contact-scale materials specific to Wall Street. Atlas of
// cross-cut timber palisade pavers, storm grates and cellar doors.
function pavementInlays(k,C){
 const {m,T}=C
 if(m.inlay)return m.inlay
 const map=k.tex(768,768,(c,w,h)=>{
    const random=k.rng(1653),fill=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
    const line=(x,y,X,Y,w,t)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=t;c.stroke()}
    const button=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
    fill(0,0,w,h,'#373331')
    for(let j=0;j<8;j++){
       c.save();c.translate(j%4*128,j>3?128:0)
       fill(3,3,122,122,['#87715b','#806954','#816b56','#615446','#917964','#87705b','#5c5349','#726056'][j])
       c.beginPath();c.rect(3,3,122,122);c.clip()
       const X=5+random()*116,Y=11+random()*101,a=random()
       for(let r=1;r<166;r+=1.35+random()*3.44){
          c.beginPath()
          for(let i=0;i<=30;i++){
             const t=i*tau/30,b=r*(1+.054*sin(3*t+a)+.04*cos(7*t-a))
             c.lineTo(X+b*cos(t)*1.166,Y+b*sin(t))
          }
          c.lineWidth=.7+random()*1.4;c.strokeStyle=random()>.55?'#e8c89330':'#2b1c0d34';c.stroke()
       }
       for(let n=0;n<2+j%3;n++){
          let x=X,y=Y,b=random()*tau
          for(let q=0;q<6;q++){
             let r=(q+1)*19,u=X+r*sin(b)+random()*6,v=Y+r*cos(b)+random()*4
             line(x,y,u,v,.38+q*.36,'#1a120fd4');x=u;y=v
          }
       }
       for(let q=0;q<190;q++)fill(random()*128,random()*128,random()*7+1,random()*1.47,random()>.5?'#342b2556':'#f2ce9e6b')
       fill(3,3,122,2,'#efe3cf7c');fill(3,2,2,121,'#ffe9cb67')
       fill(6,122,119,4,'#39281ca3')
       c.restore()
    }
    fill(0,256,512,256,'#5e5a52');fill(5,261,502,246,'#b7aca0');fill(9,265,494,238,'#716a61')
    for(let j=0;j<3800;j++)fill(6+random()*499,265+random()*236,3.07*random(),1.5*random(),j%2?'#17131280':'#f9e2c490')
    const title=(x,y,s,t)=>{
       c.font='bold '+s+'px Georgia';c.textAlign='center';c.fillStyle='#241e1b';c.fillText(t,x+1.7,y+2,471)
       c.fillStyle='#ece0c7';c.fillText(t,x,y,471)
    }
    title(256,324,27,'1 6 5 3')
    title(256,384,32,'WALL STREET PALISADE')
    line(76,404,436,404,2,'#c8b5a1')
    title(256,445,19,'Northern boundary of New Amsterdam')
    for(let x of [25,487])for(let y of [279,489])button(x,y,5,'#af9b6b')
    // Raised diamonds, hasps, hingepins and worn paint on cellar panels.
    fill(512,0,256,512,'#3c3a36')
    for(let j=0;j<2;j++){
       const x=521+120*j
       fill(x,11,115,490,'#656663')
       for(let i=0;i<43;i++)for(let n=0;n<9;n++){
          const u=x+4+n*12,v=15+i*11,b=(i+n)%2===0?1:-1
          line(u,v+3.9,u+8,v+3.9+b*7,2.71,'#393836')
          line(u,v+2,u+8,v+2+b*7,2.19,'#8e8f8a')
       }
       for(let y of [63,248,426]){
          fill(x+j*88,y,28,27,'#333536');fill(x+j*88,y+1,27,22,'#8c8778')
          fill(x+j*106,y-2,10,33,'#676253')
          button(x+14+j*88,y+10,3,'#494540')
       }
       fill(x+87-j*74,215,21,55,'#313332');fill(x+95-j*74,219,5,47,'#ac977e')
    }
    for(let j=0;j<670;j++)fill(519+random()*237,4+random()*491,1+11*random(),1.5,j%2?'#ffd5b76a':'#130f0b6b')
    fill(0,512,512,256,'#716456');fill(7,519,498,242,'#211e1b');fill(16,527,480,224,'#514a40')
    for(let i=0;i<26;i++){
       const x=21+i*18
       fill(x,541,13,201,'#90816d');fill(x,539,13,201,'#211e1e')
       for(let j=0;j<11;j++)fill(x+2,544+j*18,10,3,'#3d3834')
       if(i%5===0)fill(x+4,536,6,209,'#625443')
    }
    for(let y of [602,675]){fill(19,y,466,9,'#655d56');fill(19,y+7,466,2,'#322920')}
    for(let x of [32,478])for(let y of [533,748])button(x,y,6,'#a0998d')
    // A recessed water valve and the channel round its cap.
    for(const [r,col] of [[127,'#343330'],[119,'#9a8975'],[116,'#5f5a53'],[101,'#2f2a28'],[95,'#705f52'],[86,'#544d44']])button(640,640,r,col)
    for(let i=0;i<14;i++){
       const x=640+cos(i*tau/14)*72,y=640+sin(i*tau/14)*72
       button(x,y,5,'#332f2a');button(x,y-2,4,'#95816b')
    }
    title(640,656,49,'W')
 },true)
 map.anisotropy=4
 m.inlay=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.009,roughness:.652})
 m.inlay.name='Wall Street · marker inlays'
 m.inlay.onBeforeCompile=s=>{k.weather?.bind(s,'stone');k.night?.ground(s)}
 return m.inlay
}

const stockade=[[161.56,196.441,1860.118,1864.109],[196.441,204.734,1864.109,1864.931],[204.734,255.917,1864.931,1870.318],[255.917,277.285,1870.318,1874.371],[277.285,326.572,1874.371,1880.328]]
function utilities(k,C,b){
 const {box:B,rod:R,group:G,T}=C,ink=pavementInlays(k,C)
 const M=new T.Matrix4(),face=new T.PlaneGeometry(),ring=new T.CircleGeometry(1,18)
 function plate(x,y,z,w,h,u,v,a,d,rotation=0){
    const uv=face.attributes.uv.array,right=u+a,bottom=v+d
    const left=u/768,top=1-v/768,l=right/768,r=1-bottom/768
    uv.set([left,top,l,top,left,r,l,r])
    if(rotation)for(let i=0;i<rotation;i++){
       const [a,b,c,d,e,f,g,h]=uv
       uv.set([e,f,a,b,g,h,c,d])
    }
    k.add(face,ink,M.makeRotationX(-pi*.5).scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
 }
 G(-b.x,0,-b.z,0,()=>{
    for(let [x,z,a] of [[181.32,1861.043,-0.104],[214.248,1874.841,2.991],[222.75,1865.064,-0.117],[228.98,1877.192,2.996],[243.516,1867.721,-0.104],[248.619,1868.503,-0.099],[297.9,1874.312,-0.094],[279.523,1926.438,-1.718]])G(x,0,z,a,()=>{
       B(0,-.018,0,1.736,.047,.962,0x534d46)
       plate(0,.009,0,1.711,.934,514,3,251,505,1)
       for(let j of sides){
          B(.79*j,.019,0,.071,.031,.103,0x635d52)
          B(.55*j,.013,-.057,.084,.026,.04,0x6f6452)
       }
    })
    for(let [x,z,a] of [[174.2,1862.111,-0.108],[184.004,1868.332,-0.069],[206.55,1865.439,-0.107],[217.16,1866.617,-0.117],[225.985,1873.477,-0.153],[237.236,1868.779,-0.109],[244.326,1876.332,-0.14],[255.751,1878.061,-0.142],[286.475,1875.972,-0.119],[295.69,1884.458,-0.124],[266.133,1940.118,-1.686],[275.794,1912.623,-1.72],[260.579,1892.493,-1.7]])G(x,z>1889?-.122:-.107,z,a,()=>{
       B(0,-.015,0,.835,.043,.405,0x4b443b)
       plate(0,.009,0,.811,.397,2,514,507,250)
    })
    for(let [x,z] of [[171.006,1860.212],[175.82,1869.616],[184.232,1862.344],[206.776,1872.805],[217.926,1865.46],[233.357,1876.243],[237.203,1867.357],[242.277,1867.619],[246.261,1868.955],[245.023,1878.416],[250.69,1868.161],[250.69,1868.64],[253.832,1879.651],[266.742,1872.238],[275.071,1871.156],[278.516,1926.79]]){
       R(x,-.032,z,x,.004,z,.148,0x464441,18)
       const uv=ring.attributes.uv
       for(let i=0;i<uv.count;i++){
          const X=ring.attributes.position.getX(i),Y=ring.attributes.position.getY(i)
          uv.setXY(i,(640+X*126)/768,(128+Y*126)/768)
       }
       k.add(ring,ink,M.makeRotationX(-pi*.5).scale(new T.Vector3(.14,.14,1)).setPosition(x,.007,z))
    }
    // Historical marker just off the inset blocks, by Federal Hall.
    G(276.749,-.107,1876.992,-.179,()=>{
       B(0,-.013,0,1.526,.044,.789,0x635645)
       plate(0,.012,0,1.495,.749,1,257,508,253)
    })
    const random=k.rng(1657)
    for(const [a,d,x,z] of stockade){
       const len=hypot(d-a,z-x)
       G((a+d)*.5,0,(x+z)*.5+1.722,atan2(x-z,d-a),()=>{
          for(let i=0,n=round(len/.373);i<n;i++){
             const t=(i+.5)/n,bank=Math.floor(random()*8)
             plate((t-.5)*len,-.088,(random()-.5)*.009,len/n-.007,.357,bank%4*128+1,(bank>3?129:1),125,125,Math.floor(random()*4))
          }
       })
    }
 })
}

// Two movable shade parasols among the tables at Exchange Place.
// Parabolic stretch across each scallop, paler lining below the ribs.
function shade(C,warm,phase){
 const {poly,rod:R,lathe}=C
 const frame=0x6e6553,cloth=warm?0xb83726:0xede1c9,lining=warm?0x9b3025:0xcdb99a
 R(0,.725,0,0,2.697,0,.027,frame,8)
 lathe(0,0,[[1.849,.034],[1.862,.057],[1.991,.057],[2.031,.025]],0x464337,8)
 lathe(0,0,[[2.622,.178],[2.698,.041],[2.756,.012]],cloth,10)
 for(let j=0;j<8;j++){
    const a=j*pi*.25+phase,b=a+pi*.25
    const P=(t,s,y)=>[1.246*s*(cos(a)*(1.-t)+cos(b)*t),y,1.246*s*(sin(a)*(1.-t)+sin(b)*t)]
    R(...P(0,.09,2.631),...P(0,1,2.124),.012,frame,4)
    R(0,1.933,0,...P(0,.62,2.322),.011,frame,4)
    function clothPanel(points){
       poly(points,cloth)
       poly(points.reverse(),lining)
    }
    for(let i=0;i<3;i++){
       const q=i/3,r=q+1/3,y=t=>2.144-.041*sin(t*pi)
       clothPanel([P(q,.068,2.657),P(r,.068,2.657),P(r,.536,y(r)+.243),P(q,.536,y(q)+.243)])
       clothPanel([P(q,.536,y(q)+.243),P(r,.536,y(r)+.243),P(r,1,y(r)),P(q,1,y(q))])
       clothPanel([P(q,1,y(q)),P(r,1,y(r)),P(r,1.006,y(r)-.116),P(q,1.006,y(q)-.116)])
       R(...P(q,1.008,y(q)-.113),...P(r,1.008,y(r)-.113),.009,warm?0xe29979:0x9d9480,4)
    }
 }
}
function exchangeVisitors(k,level){
 const d=k.parent?.userData
 if(!d)return
 const visitors=d.outlooks??=[],a=k.frame().elements
 const point=(x,z)=>[a[12]+a[0]*x+a[8]*z,a[14]+a[2]*x+a[10]*z]
 for(const [x,z,tx,tz,tilt] of [
    [-24.5,31.28,6,22.2,-.231],[-23.7,31.52,5,22.9,null],
    [-11.93,32.84,-5,22.3,-.19],[-11.22,32.62,-6,22.3,null],
    [1.193,37.133,0,22,-.285],[2.23,37.245,0,22,null],
    [18.52,31.97,-3,22.5,-.216],[19.416,31.65,1,21.17,null],
    [27.76,37.56,2,23,-.124]
 ])visitors.push([...point(x,z),...point(tx,tz),tilt,a[13]+level])
}

function marketStreet(k,C,b){
 const {box:B,rod:R,group:G,lathe,m,near,far,sign}=C,P=k.plane
 if(far)return
 const paving=cobbles(k,m),level=-.122,slab=0x8e867c,sill=0xbdb1a2,iron=0x242723,patina=0x638570
 // Sloped local street outline, clipped to the two existing granite kerbs.
 function pavingQuad(vertices,Y,tile,uv){
    const g=new k.T.BufferGeometry()
    g.setAttribute('position',new k.T.Float32BufferAttribute(vertices.flatMap(([x,z])=>[x,Y,z]),3))
    g.setAttribute('uv',new k.T.Float32BufferAttribute(uv,2))
    g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();k.add(g,tile)
 }
 const west=x=>29.98-Math.max(x-16,0)*.0163,east=x=>43.555-x*.0348
 const broad=[[-30.77,29.652],[44.184,29.32],[44.184,43.6],[-30.77,44.911]]
 pavingQuad(broad,level,paving,broad.flatMap(([x,z])=>[100+z-west(x),east(x)-z]))
 for(let s of sides){
    B(5.847,level+.009,35.556+s*1.816,70.059,.017,.248,slab)
    B(5.777,level+.019,35.556+s*1.597,69.826,.016,.063,sill)
    B(5.777,level+.021,35.556+s*1.532,69.826,.019,.04,bronze)
 }
 for(let j=-3;j<=3;j++){
    let x=4.336+j*9.798
    B(x,level+.013,35.519,.339,.018,2.984,base)
    if(near)for(let i=-5;i<=5;i++)B(x,level+.031,35.519+i*.246,.276,.013,.047,iron)
 }
 // Wall Street turns fractionally at New and at Nassau.
 G(0,0,0,-b.ry,()=>{
   const lane=[[161.56,1860.46,1868.38],[174,1861.8,1868.292],[181,1862.54,1868.433],[196.441,1864.09,1869.54],
     [204.734,1864.931,1870.491],[220,1866.61,1872.873],[255.917,1870.461,1878.453],[265.5,1873.04,1879.64],
     [277.285,1874.491,1882.41],[326.572,1880.352,1888.957]]
   for(let i=1;i<lane.length;i++){
      const [a,x,h]=lane[i-1],[d,z,H]=lane[i],u=.406
      pavingQuad([[a-b.x,x-u-b.z],[d-b.x,z-u-b.z],[d-b.x,H+u-b.z],[a-b.x,h+u-b.z]],-.107,paving,
        [-u,h-x+u,-u,H-z+u,H-z+u,-u,h-x+u,-u])
   }
   for(const [a,d,x,z] of stockade){
      const len=hypot(d-a,z-x),A=atan2(x-z,d-a)
      G((a+d)/2-b.x,0,(x+z)/2-b.z+1.722,A,()=>{
        B(0,-.108,0,len-.014,.033,.392,near?0x423a30:0x795e49)
        for(let s of sides)B(0,-.096,.194*s,len-.02,.024,.026,s<0?0x5e5042:brass)
      })
   }
   if(near)stage(k,function westKerbs(){walkDetails(k,C,b)},function timber(){utilities(k,C,b)})
 })
 if(!near)return
 stage(k,function canal(){canalMarkers(k,m)})
 stage(k,function broadStreetFurnishings(){bronzeSeats(k,C,level)})
 stage(k,function sidewalk(){
 exchangeVisitors(k,level)
 const garden=streetGarden(k)
 const people=k.parent?.userData&&(k.parent.userData.bistro??=[])
 const Y=k.height?.(b.x,b.z)??8.1
 for(const [i,[x,z]] of chairs.entries()){
    const occupied=i===1||i===3||i===4||i===6||i===9||i===10
    const enamel=[0xb72524,0xc32e24,0xac2821,0xc4352c][i%4],post=0x81231d
    if(people&&occupied)for(let s of (i===10?[-1]:sides)){
       const a=x*.117+b.ry
       const X=b.x+x*cos(b.ry)+z*sin(b.ry)+s*.772*cos(a)+.129*sin(a)
       const Z=b.z+z*cos(b.ry)-x*sin(b.ry)-s*.772*sin(a)+.129*cos(a)
       people.push([X,Z,a+.188*s-s*pi*.5,Y+level,.457,true,.05*s,true])
    }
    G(x,level,z,x*.117,()=>{
       if(occupied){
         for(let s of sides){
            const X=s*.165,Z=i%2?.066:-.05
            R(X,.756,Z,X,.923,Z,.043,0xf1e1c9,7)
            R(X,.791,Z,X,.862,Z,.044,0xa67a56,7)
            R(X,.92,Z,X,.937,Z,.047,0x373330,7)
         }
         B(.026,.764,.172,.209,.012,.164,0xe4ddcd,.12*i)
         B(.047,.774,.17,.155,.015,.084,0x242931,.453)
       }
       if(i===1||i===8)shade(C,i===1,i*1.321)
       lathe(0,0,[[.002,.271],[.023,.281],[.032,.15],[.081,.073],[.686,.039],[.711,.163]],post,9)
       lathe(0,0,[[.711,.023],[.723,.379],[.749,.383],[.757,.357],[.757,.004]],enamel,16)
       for(let t of sides){
          R(-.19,.027,t*.193,.23,.712,-t*.231,.015,enamel,5)
          R(.19,.027,t*.193,-.23,.712,-t*.231,.015,enamel,5)
       }
       if(i===3||i===9){
          G(-.073,0,-.186,.137,()=>{
             B(0,.768,0,.234,.018,.321,0x8b8a88)
             B(0,.78,.071,.209,.008,.121,iron)
             B(.135,.876,0,.014,.216,.325,0xb0b1ad,0,0,-.179)
             B(.124,.878,0,.009,.191,.302,0x252a30,0,0,-.179)
          })
       }
       if(garden)P(0,.029,0,3.051,2.742,garden.occlusion,0,-pi/2)
       for(let s of sides)G(s*.772,0,.129,.188*s-s*pi*.5+pi,()=>{
          for(let j of sides){
             R(j*.203,0,-.243,j*.203,.847,.221,.016,enamel,4)
             R(j*.195,0,.232,j*.195,.463,-.211,.016,post,4)
             R(j*.184,.287,-.088,j*.226,.287,-.088,.021,0xc6ac8e,5)
             for(let t of sides)B(j*.198,.024,t*.234,.041,.045,.042,iron)
          }
          for(let j=-2;j<=2;j++)B(0,.443,j*.081,.473,.027,.066,enamel)
          for(let j=0;j<3;j++)B(0,.639+j*.089,.16+j*.037,.473,.061,.029,enamel,0,.359)
       })
    })
 }
 })
 stage(k,function curbTrees(){
 const garden=streetGarden(k),planted=k.world?.motion?.t?.planted
 const trees=[],random=k.rng(672382)
 for(let [i,[x,z]] of planters.entries()){
    const Y=z<30?.012:level
    G(x,Y,z,0,()=>{
       B(0,.074,0,1.137,.156,.839,0x443f34)
       B(0,.366,0,1.233,.561,.933,0x454c48)
       B(0,.617,0,1.307,.113,.978,0x444947)
       B(0,.676,0,1.175,.053,.852,0x4b432d)
       for(let s of sides){
          B(s*.605,.347,0,.058,.573,.945,0x373f3d,0,0,-s*.067)
          B(0,.347,s*.462,1.222,.567,.052,0x35403a,s*.067)
          B(0,.648,.496*s,1.314,.013,.025,0x7b7e68)
          B(0,.399,.49*s,.907,.239,.018,0x313b37)
          for(let X of [-.493,.493])B(X,.389,.497*s,.013,.343,.023,0x6f715c)
       }
       if(garden){
         garland(k,C,0,.778,0,.462,x)
         P(0,.023,0,3.386,2.218,garden.occlusion,0,-pi/2)
         for(let n=0;n<9;n++)P(.437*cos(n*1.746),.866,.255*sin(n*1.746),1.038,.916,n%2?garden.leaves:garden.dark,n*.887,.168+n*.092)
         if(!planted&&window.Downtown?.branches)window.Downtown.branches({k,R,P,near:true,fine:false},garden,0,0,.624,1.396,3.368,762+i*13)
       }
    })
    trees.push([x,.631,z,3.389+random()*.887,1.25+random()*.356,.103+random()*.034,2,i*1.423])
 }
 if(planted)planted(trees,{name:'Broad Street'})
 for(let [i,[x,z]] of broadPots.entries())G(x,level,z,.118*i,()=>planterBowl(k,C,i))
 })
}

// Patinated coat, cuffed frock, breeches and ceremonial sword in the
// posture of Ward’s public memorial. All profiles are local sculptures.
function washington(k,C,x,y,z,H){
 const {m,T,box:B,rod:R,group:G}=C
 const p=0x4b4139,lit=0x675a4e,dim=0x322e2c,bronze=0x4e4a40,lapel=0x343438,edge=0x766348
 G(x,y,z,0,()=>{
   const scale=H/3.644
   const ell=(a,b,c,r,h,d,paint=p)=>k.sphere(a*scale,b*scale,c*scale,r*scale,h*scale,d*scale,paint)
   const rod=(a,b,r,col=p,n=7)=>R(...a.map(v=>v*scale),...b.map(v=>v*scale),r*scale,col,n)
   function drape(rows,col,n=16,range=[0,tau],folds=0){
     const pts=[],I=[]
     for(let j=0;j<rows.length;j++){
       let [y,w,d,x=0,z=0,r=0]=rows[j]
       for(let i=0;i<=n;i++){
         let a=range[0]+(range[1]-range[0])*i/n,f=1+folds*(cos(11*a+j*.14)+.5*cos(17*a-j*.07))
         pts.push([(x+w*f*sin(a))*scale,(y+r*cos(a))*scale,(z+d*f*cos(a))*scale])
         if(i<n&&j<rows.length-1){const b=j*(n+1)+i;I.push(b,b+1,b+n+2,b,b+n+2,b+n+1)}
       }
     }
     C.poly(pts,col,I)
   }
   for(let s of sides){
      const t=s<0?.171:-.113,X=.284*s
      G(X,0,t,-s*.286,()=>{
        ell(0,.101,.078,.131,.108,.299,dim)
        ell(0,.124,.196,.131,.085,.181,bronze)
        B(0,.187,.211,.161,.035,.109,edge)
        drape([[.099,.136,.179,0,0],[.25,.114,.126],[.446,.112,.123],[.551,.143,.151],[.825,.19,.189,0,-.044],[.934,.177,.162],[1.098,.181,.186],[1.497,.202,.214,-.065*s,-.024],[1.747,.224,.228,-.091*s]],p,12)
        for(let h of [.941,1.031])R(0,h,0,0,h+.054,0,.201,dim,10)
      })
   }
   drape([[1.469,.333,.201],[1.784,.403,.29],[2.045,.318,.263],[2.351,.393,.289],[2.559,.451,.297],[2.766,.434,.237],[2.951,.164,.156],[3.045,.151,.144]],p,22)
   drape([[.601,.558,.523,0,-.176,.143],[.664,.557,.524,0,-.164,.139],[1.145,.527,.492,0,-.091,.067],[1.618,.473,.424,0,-.013],[2.085,.369,.319],[2.441,.458,.341],[2.676,.504,.33],[2.824,.392,.211],[2.917,.206,.232]],lapel,42,[.464,5.82],.041)
   for(let s of sides){
     for(let j=0;j<5;j++){
       let h=1.782+j*.172
       ell(.113*s,h,.291,.031,.032,.027,edge)
     }
     const sh=[s*.421,2.709,.014],el=[s*(s<0?.657:.602),s<0?2.314:2.192,.067],w=[s*(s<0?1.066:.642),s<0?2.163:1.722,s<0?.278:.199]
     ell(...sh,.223,.225,.223)
     rod(sh,el,.192,lapel,10)
     ell(...el,.171,.151,.166,dim)
     rod(el,w,.151,p,10)
     rod(w,w.map((v,i)=>v*.678+.322*el[i]),.187,dim,10)
     if(s<0){
       ell(-1.146,2.168,.295,.149,.06,.091,lit)
       for(let n=0;n<4;n++)rod([-1.156,2.15,.229+n*.039],[-1.394+n*.009,2.174+.011*n,.221+n*.046],.021,lit)
       rod([-1.093,2.179,.336],[-1.235,2.233,.446],.029,lit)
     }else{
       ell(.636,1.629,.216,.092,.154,.093,lit)
       rod([.619,1.955,.227],[.763,.253,-.396],.038,bronze)
       rod([.501,1.606,.189],[.776,1.658,.196],.029,edge)
       ell(.622,1.949,.206,.041,.068,.052,edge)
     }
     rod([s*.371,2.773,.251],[s*.141,2.228,.311],.052,dim)
     rod([s*.192,2.896,.163],[s*.293,2.596,.309],.069,p)
     rod([s*.19,2.901,.101],[s*.119,2.754,.279],.032,lit)
   }
   drape([[2.577,.083,.04,0,.316],[2.686,.126,.043,0,.293],[2.779,.082,.063,0,.244],[2.875,.143,.048,0,.206],[2.927,.163,.073,0,.073]],lit,12)
   // Modulated cheeks and brow with directed nose and tied hair.
   drape([[2.948,.122,.126],[3.076,.141,.152],[3.107,.12,.177,-.021,.063],[3.136,.151,.205,-.018,.066],[3.23,.201,.215,-.013,.054],[3.319,.219,.242,-.011,.033],[3.365,.216,.215,-.015,.051],[3.434,.226,.226,0,.061],[3.558,.191,.207,0,.018],[3.606,.051,.059]],lit,18)
   ell(-.009,3.465,-.075,.243,.207,.234,dim)
   for(let s of sides){
      ell(s*.191,3.421,-.081,.103,.159,.175,p)
      for(let j=0;j<3;j++)ell(s*.212,3.421-.085*j,-.158,.082,.07,.099,bronze)
      ell(s*.219,3.302,.021,.039,.078,.039,lit)
      ell(-.031+.087*s,3.342,.257,.052,.016,.017,dim)
      rod([-.029+s*.036,3.371,.271],[-.029+s*.132,3.388,.227],.018,p)
   }
   ell(-.032,3.292,.273,.036,.081,.046,lit)
   ell(-.028,3.255,.308,.035,.023,.024,p)
   ell(-.031,3.193,.271,.068,.009,.011,dim)
   ell(0,3.139,-.263,.113,.196,.103,dim)
 })
}

// Bronze framed openings with independent recessed lights and projecting sills.
function screen(C,x,y,z,w,h,nx,ny,grille=false,finish=C.glass){
 const {box,near,far,decal}=C
 decal(x,y+h*.5,z,w,h,finish)
 if(far)return
 for(let s of sides){
   box(x+s*w/2,y+h*.5,z+.04,.127,h,.177,bronze)
   box(x,y+h*(s+1)*.5,z+.043,w+.132,.172,.19,bronze)
 }
 if(near){
   for(let i=1;i<nx;i++)box(x+w*(i/nx-.5),y+h*.5,z+.071,.066,h,.093,iron)
   for(let j=1;j<ny;j++)box(x,y+h*j/ny,z+.055,w,.085,.092,iron)
   if(grille){
     for(let i=1,n=round(w/.175);i<n;i++)box(x+w*(i/n-.5),y+h*.5,z+.157,.029,h,.031,bronze)
     for(let j=1;j<ny*2;j++)box(x,y+h*j/(ny*2),z+.164,w,.031,.048,bronze)
   }
 }
}
function morgan(k,b,lod){
 const C=construction(k,b,lod),{box,near,far,walls,m,around,decal,office,door,sign}=C
 // 23 Wall, the low corner of the combined footprint. Five Wall bays and four on Broad.
 const bank=[[-26.748,-5.05],[6.6,-5.05],[13.487,-30.38],[-19.51,-41.167],[-26.78,-35.49]]
 const rest=[[-26.66,39.89],[19.28,41.13],[19.23,10.65],[12.81,10.32],[13.16,6.11],[16.09,6.31],[21.01,-10.5],[22.4,-10.1],[26.76,-25.4],[13.18,-29.31],[6.67,-5.04],[-26.737,-5.04]]
 walls(bank,-1.4,18.86,m.rose)
 walls(rest,-1.7,19.73,m.ivory)
 around(bank,(w,i)=>{
   if(i<2)return
   let n=i===2?5:i===3?1:4,pitch=(w-2.36)/n
   if(!far){
     for(let [y,H,d,paint] of [[.23,.634,.18,base],[2.18,.28,.32,stone],[10.52,.332,.34,stone],[10.93,.432,.29,m.rose],[11.31,.212,.457,trim],[15.24,.14,.38,stone],[15.64,.51,.272,m.rose],[15.97,.162,.631,stone],[16.24,.322,.8,trim],[16.46,.125,.94,stone],[18.74,.31,.32,stone]]){
        box(0,y,.06,w+d,H,d,paint)
     }
     for(let s of sides){
       const x=(w*.5-.78)*s
       box(x,5.56,.12,1.55,10.84,.314,m.rose)
       box(x,10.17,.26,1.66,.314,.354,stone)
       box(x,10.35,.25,1.8,.167,.457,trim)
     }
     if(near)for(let i=1,N=round(w/.387);i<N;i++)box((i/N-.5)*w,15.78,.325,.158,.203,.207,stone)
   }
   for(let j=0;j<n;j++){
     let x=(j-(n-1)*.5)*pitch
     if(i===3){
       box(0,5.09,.036,4.81,9.74,.057,0x514640)
       screen(C,0,4.3,.117,3.81,4.72,4,5,true)
       door(0,.833,.145,3.79,3.61,m.iron,false)
       if(!far){
         for(let s of sides){
           box(s*2.407,5.046,.26,.613,9.09,.586,m.rose)
           box(s*2.088,4.95,.253,.166,8.82,.32,stone)
           box(s*2.98,4.75,.44,.39,1.37,.37,bronze)
           box(s*2.98,4.85,.605,.264,.893,.264,m.light)
           box(s*2.98,5.39,.51,.475,.175,.532,m.iron)
         }
         for(let j=0;j<5;j++)box(0,.086*(j+1)-.04,2.02-.417*j,5.43,.172*(j+1)+.08,.428,stone)
         box(0,9.47,.277,5.58,.637,.557,m.rose)
         box(0,9.806,.31,5.936,.15,.97,stone)
       }
     }else{
       screen(C,x,2.684,.053,3.686,6.704,4,6,true)
       if(!far){
         screen(C,x,.506,.07,3.644,1.311,4,2,true)
         for(let s of sides)box(x+s*1.988,6.07,.135,.208,7.192,.29,m.rose)
         box(x,2.559,.225,4.347,.245,.45,trim)
         box(x,9.59,.123,4.20,.254,.30,stone)
       }
     }
     if(far)continue
     for(let j=0,N=i===3?3:2;j<N;j++)screen(C,x+1.946*(j-(N-1)*.5),11.91,.033,1.494,2.573,2,2)
     box(x,17.616,.026,pitch-.87,1.367,.074,0xb39c90)
     box(x,17.616,.056,pitch-1.15,1.122,.107,m.rose)
   }
   if(i===2&&near){
     // Shallow chips scattered over the lower courses on Wall.
     const rng=k.rng(1920)
     for(let j=0;j<88;j++){
       const x=w*.5-4.7-(rng()-.5)*5.6,y=.57+2.064*rng()
       if(y>1.83||Math.abs(x-pitch*2)>1.93)decal(x,y,.041,.021+rng()*.087,.019+rng()*.064,shadow,1,1,rng())
     }
   }
 })
 // Equitable Trust's monumental base continues the string courses around the bank.
 around(rest,(w,i)=>{
   if(i!==0&&i!==8&&i!==11)return
   const n=i===8?3:i===11?7:8,p=(w-1.36)/n
   for(let j=0;j<n;j++){
     const x=p*(j-(n-1)*.5)
     const main=i===11&&j===3||i===8&&j===1
     screen(C,x,.51,.043,p*.712,9.864,4,6)
     if(main){
       door(x,0,.241,p*.68,3.49)
       box(x,3.891,.293,p*.754,.833,.43,m.iron)
       if(!far)sign(x,3.891,.523,2.83,.428,i===11?'15   BROAD':'35   WALL')
       if(near)box(x,4.431,1.36,p*.925,.201,2.782,bronze)
     }
     if(!far){
       for(let s of sides)screen(C,x+p*s*.172,11.95,.028,p*.27,3.2,2,2)
       box(x-p*.5,8.066,.072,.832,15.83,.372,m.ivory)
       box(x-p*.5,15.59,.148,1.123,.493,.527,stone)
       screen(C,x,16.89,.027,p*.689,1.941,3,2)
     }
   }
   if(!far)for(let y of [.233,10.95,16.18,19.57])box(0,y,.182,w+.446,.452,.517,stone)
 })
 office(rest,19.73,55.06,9,2.53,false)
 office([[-25.98,39.1],[18.1,40.34],[18.12,11.5],[11.17,11.13],[20.94,-24.18],[14.28,-26.1],[6.04,-3.3],[-25.98,-3.3]],55.06,82.13,7,2.49)
 office([[-23.83,37.25],[15.54,38.11],[15.54,13.26],[9.13,12.96],[10.47,-.76],[-23.83,-.76]],82.13,105.94,6,2.52)
 office(rect(-5,17.9,29.93,32.67),105.94,136.17,8,2.51)
 office(rect(-5,17.9,25.69,28.62),136.17,155.41,5,2.44)
 office(rect(-5,17.9,22.04,23.69),155.41,164.3,2,2.448)
 box(-5,166.26,17.9,15.8,4.14,16.25,stone)
}
function forty(k,b,lod){
 const C=construction(k,b,lod),{m,near,far,box,rod,around,office,walls,door,sign,cloth,group,poly,cap,bevel}=C
 const plan=[[-9.6,29.2],[34.64,29.68],[28.57,-29.64],[-34.68,-29.56],[-34.05,-7.74],[-12.81,-8.73]]
 walls(plan,-1.55,26.42,m.ivory)
 around(plan,(w,i)=>{
   if(i!==0&&i!==2){
     if(w>22)for(let j=1;j<=12;j++)screen(C,w*(j/13-.5),9.36,.051,1.83,13.62,1,4)
     return
   }
   const main=i===0,n=main?7:11,p=(w-1.918)/n
   box(0,2.36,.042,w,6.25,.264,0x544e4b)
   for(let j=0;j<n;j++){
      const x=p*(j-(n-1)*.5)
      screen(C,x,.19,.229,p*.922,4.487,4,3)
      if(main||j===3||j===7){
        if(!far&&main&&j>1&&j<5){
          // Curved housings of the three revolving doors.
          const R=1.21
          for(let s of sides)for(let j=0;j<5;j++){
            const a=s*(.717+j*.269)
            group(x+R*sin(a),0,.319+R*cos(a),a,()=>{
              box(0,1.566,0,.341,3.155,.052,m.glass)
              box(-.17,1.566,.025,.038,3.171,.056,brass)
            })
          }
          rod(x,3.114,.438,x,3.376,.438,R+.114,m.iron,20)
          door(x,0,.327,1.764,3.145)
          for(let s of sides)door(x+1.924*s,0,.289,1.267,3.114)
        }else door(x,.054,.275,p*.56,3.24)
      }
      if(!far){
        for(let j=0;j<4;j++)box(x,8.942+4.06*j,.073,p*.951,.765,.191,bronze)
        box(x-p*.5,2.726,.129,.368,5.592,.495,base)
      }
      screen(C,x,5.73,.054,p*.751,15.71,3,8)
      screen(C,x,22.758,.043,p*.741,2.814,3,2)
      if(near){
        for(let j=0;j<3;j++){
          const y=9.4+j*4.039
          box(x,y,.205,p*.758,.78,.213,iron)
          for(let q=-4;q<=4;q++)box(x+p*.073*q,y,.349,.044,.53,.064,brass)
        }
      }
   }
   if(far)return
   for(let j=0;j<=n;j++){
     const x=p*(j-n*.5)
     box(x,13.38,.124,1.351,15.66,.803,m.ivory)
     box(x,6.017,.286,1.596,.78,.934,stone)
     for(let a of [0,1,2])box(x,20.87+.362*a,.271,1.39+.214*a,.363,1.01+.077*a,stone)
     if(near)for(let s of sides){
       box(x+.548*s,13.527,.563,.137,13.837,.155,trim)
       bevel(x,20.04,x+.487*s,20.721,.581,.106,.119,shadow)
     }
   }
   for(let y of [5.625,22.045,26.17])box(0,y,.25,w+.42,.488,1.18,stone)
   for(let s of sides){
     const x=p*s*(main?2:4)
     rod(x,13.72,.66,x,17.81,5.38,.071,iron)
     group(x,0,4.68,-.415,()=>cloth(1.316,16.97,0,2.651,1.624))
   }
   if(main){
     box(0,5.001,.439,27.825,.822,.44,black)
     sign(0,5.009,.678,16.491,.863,'T H E   T R U M P   B U I L D I N G')
   }
 })
 // Broad-backed U with a light court on the Wall Street side, then a free shaft.
 const lightwell=(s)=>[[-9.43+s,28.91-s],[1.93+s*.31,28.96-s],[.461+s*.31,7.01],[19.1-s*.294,7.1],[21.44-s*.294,29.18-s],[34.32-s,29.39-s],[28.413-s,-29.32+s],[-12.48+s,-29.29+s]]
 office(lightwell(0),26.42,64.56,10,2.419)
 office([[-34.06,-8.4],[-12.55,-9.39],[-12.55,-29.29],[-34.33,-29.29]],26.42,62.45,10,2.405)
 office(lightwell(1.31),64.56,96.11,8,2.412)
 office(lightwell(2.87),96.11,136.34,11,2.387)
 if(near)for(let s of sides)for(let j=0;j<4;j++){
   const x=(s>0?23.18:-8.27)+2.65*j
   rod(x,32.4,29.037,x,36.19,32.31,.058,brass)
 }
 const X=9,Z=-6.85
 for(let [y,Y,w,d,n] of [[136.34,173.14,34.18,39.16,10],[173.14,195.43,32.86,37.78,6],[195.43,217.97,30.47,35.19,6],[217.97,230.16,28.38,31.46,3],[230.16,239.16,25.25,27.71,2]]){
    const form=rect(X,Z,w,d)
    office(form,y,Y,n,2.366,y>=230)
    if(!far)around(form,(W,i)=>{
      box(0,Y-.483,.139,W+.59,.488,.613,stone)
      if(near||y>=217)for(let j=-3;j<=3;j++){
        const x=W*j/7.31
        box(x,Y-.701,.311,.741,.741,.314,shadow,0,0,pi*.25)
        if(y>=217){
          box(x,(y+Y)*.5,.203,.727,Y-y-.531,.681,stone)
          box(x,Y-1.341,.322,.827,1.336,1.387,stone,0,-.329)
        }
      }
    })
 }
 // Pitched roof, roof dormers, folded copper seams and finial.
 const roof=(y,w,d,Y,W,D,paint)=>{
    const a=rect(X,Z,w,d),b=rect(X,Z,W,D)
    for(let j=0;j<4;j++){
      const q=(j+1)%4,pt=(a,y)=>[a[0],y,a[1]]
      poly([pt(a[j],y),pt(a[q],y),pt(b[q],Y),pt(b[j],Y)],paint)
      if(!far)rod(...pt(a[j],y),...pt(b[j],Y),.168,m.patina)
    }
    cap(b,Y,paint)
 }
 const copper=k.night?(m.fortyCrown??=k.night.wash(m.copper.clone(),'40 Wall copper',`
    float h=max(0.,nxStone.y-239.);
    float side=.48+.49*abs(dot(nxNormal.xz,vec2(.956,.292)));
    float seam=.704+.296*smoothstep(3.43,4.72,h);
    nxLamp=vec3(.124,.391,.289)*side*seam*exp(-h*.054);
 `)):m.copper
 roof(239.16,25.86,28.42,243.54,21.68,23.39,copper)
 roof(243.54,21.83,23.55,268.46,3.591,3.712,copper)
 if(!far)for(let j=0;j<4;j++)group(X,0,Z,j*pi*.5,()=>{
   const w=j%2?23.55:21.83,d=j%2?21.83:23.55,r=d/2
   box(0,243.62,r,w+.252,.31,.617,m.patina)
   for(let l=-4;l<=4;l++){
     rod(l*w/10,243.72,r,l*.368,268.42,1.848,.071,m.patina,5)
     if(l%2===0){
       box(l*w/11.32,245.11,r-.416,1.4,2.53,1.316,m.patina)
       box(l*w/11.32,245.16,r+.297,.907,1.72,.141,iron)
       box(l*w/11.32,246.423,r-.354,1.49,.18,1.827,m.copper)
     }
   }
 })
 rod(X,268.45,Z,X,271.68,Z,1.66,m.patina,8)
 rod(X,271.6,Z,X,273.68,Z,.817,m.light,8)
 k.sphere(X,274.11,Z,1.007,1.153,1.007,m.patina)
 rod(X,274.5,Z,X,282.56,Z,.151,brass)
}
// The coffee shop at 14 Wall sits behind a second set of tall bars.
// Shared paint sheet for its illuminated fascia, chalk menu and the
// quieter, cast-metal panels on the office side.
function bankLettering(k,C){
 const {m,T,decal}=C
 if(!m.bankInk){
   const map=k.tex(768,512,(c,W,H)=>{
      c.fillStyle='#f4eee1';c.fillRect(0,0,W,H)
      function line(t,x,y,f,col,w){
         c.fillStyle=col;c.font=f;c.textAlign='center'
         c.fillText(t,x,y,w)
      }
      const dark='#262321',milk='#f7eddb',gilt='#edcd91'
      line('10000',384,86,'bold 90px Arial',dark,561)
      line('T E N   T H O U S A N D     C O F F E E',384,112,'bold 23px Arial',dark,610)
      c.fillStyle=dark;c.fillRect(0,124,310,H-124)
      line('B R E W   B A R',155,179,'bold 30px Arial',milk,249)
      for(let j=0;j<9;j++){
         const s=['ESPRESSO','FLAT WHITE','VANILLA LATTE','MATCHA','COLD BREW','BATCH FILTER','DARK CHOCOLATE','PASTRY','WHOLE BEAN'][j]
         line(s,155,221+j*31,(j%3===0?'bold ':'')+' 18px Arial',milk,256)
      }
      c.fillStyle='#564335';c.fillRect(316,123,266,H-123)
      c.fillStyle='#302823';c.fillRect(321,129,256,H-135)
      c.lineWidth=3;c.strokeStyle='#d9bc84';c.strokeRect(332,139,235,H-168)
      line('14',450,273,'104px Georgia',gilt,141)
      line('W A L L',450,337,'bold 35px Georgia',milk,190)
      line('S T R E E T',450,370,'bold 21px Georgia',milk,183)
      line('1 9 1 2',450,443,'24px Georgia',gilt,204)
      for(let y of [153,471])for(let x of [346,554]){c.fillStyle=gilt;c.beginPath();c.arc(x,y,4,0,tau);c.fill()}
      const navy='#194d82'
      line('A',675,285,'bold 174px Arial',navy,158)
      line('RESTAURANT',675,319,'bold 21px Arial',navy,151)
      line('GRADE',675,343,'bold 18px Arial',navy,144)
      line('WEEKDAYS',675,390,'bold 18px Arial',dark,152)
      line('7 A M  –  6 P M',675,411,'15px Arial',dark,151)
      line('WEEKENDS',675,462,'bold 18px Arial',dark,152)
      line('1 0 A M  –  5 P M',675,481,'15px Arial',dark,151)
   },true)
   map.anisotropy=4
   m.bankInk=new T.MeshStandardMaterial({map,roughness:.43,emissiveMap:map,emissive:0xfff1d9,emissiveIntensity:.284})
 }
 const g=new T.PlaneGeometry(),M=new T.Matrix4()
 return function lettering(x,y,z,w,h,i){
   const [u,v,a,b]=[[2,1,764,119],[1,125,308,385],[317,125,263,385],[585,125,181,229],[585,358,181,151]][i]
   const r=u+a,d=v+b
   g.attributes.uv.array.set([u/768,1-v/512,r/768,1-v/512,u/768,1-d/512,r/768,1-d/512])
   k.add(g,m.bankInk,M.makeScale(w,h,1).setPosition(x,y,z))
 }
}
function streetCounter(k,C,w,open,ink){
 const {m,box:B,rod:R,group:G,lathe,decal}=C,{gilt,glass,plaster}=m.banking
 B(0,.011,-2.015,w-.012,.084,4.687,0x9f8a76)
 B(0,4.473,-1.929,w-.009,.119,4.423,plaster)
 B(0,2.252,-3.937,w-.01,4.481,.11,plaster)
 for(let t of sides){
    if(t===(open?-1:1))B(t*(w*.5+.041),2.227,-1.927,.265,4.531,4.44,plaster)
    B(0,4.358,-1.912+t*1.061,w*.951,.088,.171,m.light)
 }
 const seed=k.rng(9500+(open?1:3))
 // Packets on white oak shelving and the back counter.
 for(let j=0;j<3;j++){
    const y=1.241+.475*j
    B(0,y,-3.63,w*.896,.068,.438,0xae855f)
    B(0,y-.051,-3.591,w*.859,.023,.241,m.light)
    for(let i=-7;i<=7;i++){
       const x=i*w*.055
       if((i===0||i===3)&&j<2)continue
       const h=.23+.117*seed()
       B(x,y+.039+h/2,-3.601,.161,h,.143,i%4===1?0x99744d:plaster,seed()*.19)
       B(x,y+h*.581,-3.519,.095,.077,.01,i%3===0?0x935838:0x514941)
    }
 }
 ink(-1.025,3.323,-3.853,.889,1.137,1)
 ink(.439,3.321,-3.854,.888,1.137,1)
 B(0,.511,-2.181,w-.418,.941,.731,plaster)
 B(0,1.01,-2.187,w-.311,.094,.826,0xe3d8c3)
 B(0,.967,-1.807,w-.413,.024,.026,m.light)
 for(let j=0;j<20;j++)B((j-9.5)*.218,.496,-1.812,.016,.871,.04,0xaf9e8d)
 // Curved espresso machine, hoppers, paper cups, tray and pastry case.
 B(-1.101,1.246,-2.13,.844,.368,.463,0x797773)
 R(-1.507,1.392,-2.121,-.692,1.392,-2.121,.158,0xb6b4a8,10)
 B(-1.099,1.252,-1.894,.654,.118,.017,brass)
 for(let i=0;i<6;i++)R(-1.409+.126*i,1.505,-2.076,-1.409+.126*i,1.627,-2.076,.052,plaster,6)
 lathe(-.364,-2.087,[[1.051,.169],[1.221,.121],[1.453,.089],[1.597,.134],[1.623,.023]],0x51362a,8)
 for(let i=0;i<4;i++){
    const x=1.643+i*.127,h=1.339+seed()*.341
    lathe(x,-2.029,[[1.057,.047],[h,.059],[h,.021]],plaster,6)
 }
 B(.771,1.071,-2.166,1.244,.041,.59,brass)
 B(.771,1.591,-2.166,1.248,.046,.592,plaster)
 for(let t of sides)B(.771+.613*t,1.317,-1.889,.024,.534,.02,brass)
 decal(.771,1.31,-1.872,1.202,.501,glass)
 for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
    const q=1.107+.241*j
    if(!i&&j)B(.771,q-.016,-2.168,1.201,.029,.588,0xa59e91)
    R(.77+i*.199,q,-2.078,.77+i*.199,q+.067,-2.078,.077,j?0xab6828:0xcc873b,7)
 }
 const staff=k.parent?.userData
 if(staff){
    const a=k.frame().elements
    const x=open?-.406:.662,z=-2.979
    ;(staff.bistro??=[]).push([a[12]+a[0]*x+a[8]*z,a[14]+a[2]*x+a[10]*z,atan2(a[8],a[10])+(open?.42:-.526),a[13]+.053,0,false,.119,false,'market'])
 }
 if(!open)return
 // Facet the entrance into a pair of swing doors and sidelights.
 const width=w*.74
 for(let s of sides){
    const u=s*.544
    for(let x of [s*width/2,s*1.095,s*.044])B(x,2.196,.409,.099,4.285,.151,bronze)
    B(u,.219,.417,1.028,.352,.074,brass)
    B(s*.19,1.191,.556,.031,.564,.042,gilt)
    for(let j of sides)B(s*.191,1.194+j*.23,.487,.036,.032,.131,gilt)
    B(s*(width*.5+1.092)*.5,.373,.408,width*.5-1.087,.683,.136,0xbdb4a7)
 }
 for(let y of [.047,2.604,3.641,4.415])B(0,y,.431,width+.161,.099,.164,bronze)
 decal(0,2.224,.37,width,4.377,glass)
 B(0,4.039,.499,width+.064,.772,.218,0xe7e1d3)
 ink(0,4.043,.616,width,.714,0)
 ink(1.398,1.754,.388,.193,.257,3)
 ink(-1.393,1.697,.388,.312,.238,4)
 // The A-board sits in the reveal, behind the through path.
 G(2.375,0,.588,-.226,()=>{
    for(let t of sides)B(.021*t,.486,.002,.036,.988,.036,bronze,0,.125)
    for(let s of sides)B(s*.239,.482,.039,.029,1.001,.222,0xa58352)
    B(0,.581,.072,.473,.829,.148,0x534437)
    ink(0,.579,.153,.423,.765,1)
 })
}
function bankBay(k,C,j,p,ink){
 const {m,box:B,rod:R,group:G,lathe,decal,sign}=C
 const {glass,gilt,granite,plaster}=m.banking
 const entry=j===2,shop=j===3,W=entry?p-.561:shop?p*.743:p*.717
 const jamb=(p-W)*.5
 for(let s of sides){
    B(s*(p+W)*.25,2.141,-.196,jamb+.004,4.681,1.011,granite)
    B(s*(W*.5+.019),2.241,.326,.14,4.381,.154,0x403b35)
 }
 B(0,4.887,.048,p-.002,.887,.646,granite)
 if(entry){
    vestibule(k,C,W,2)
    B(0,4.885,.491,p+.078,.874,.388,0x2c2723)
    for(let y of [4.487,5.263])B(0,y,.697,p+.074,.051,.084,gilt)
    sign(0,4.896,.713,3.398,.615,'14  WALL','#ffe2a5')
    for(let s of sides){
       B(s*(W/2+.182),2.142,.415,.421,4.603,.279,granite)
       vaultLamp(k,C,s*(W*.5+.183),.521,3.323)
       B(s*(W/2+.182),1.676,.554,.319,.51,.084,gilt)
       ink(s*(W/2+.182),1.682,.603,.273,.455,2)
    }
    return
 }
 if(j>=3)streetCounter(k,C,p,shop,ink)
 if(shop)return
 if(j<2){
    // The old banking hall has a regular rank of dark walnut desks.
    B(0,2.233,-3.556,p-.01,4.671,.163,0x46352f)
    B(0,.142,-1.763,p-.008,.354,3.937,0x786757)
    B(0,4.419,-1.713,p-.01,.064,3.936,plaster)
    B(0,4.351,-2.971,p*.844,.061,.146,m.light)
    for(let s of sides){
       B(s*p*.389,2.779,-3.421,.116,3.21,.117,m.light)
       B(s*p*.293,2.331,-3.383,.117,3.901,.233,brass)
       B(s*(p*.5-.019),2.272,-1.848,.034,4.619,3.662,m.ivory)
    }
    B(0,1.283,-1.969,p-.715,.677,1.021,0x664633)
    B(0,1.637,-1.969,p-.676,.074,1.092,0xa97c55)
    for(let x of [-1.352,.373,1.329]){
       R(x,1.678,-1.693,x,2.123,-1.693,.018,gilt,5)
       lathe(x,-1.693,[[2.035,.196],[2.293,.124]],m.light,10)
    }
 }
 B(0,.345,.108,p-.011,.846,.984,granite)
 B(0,.858,.06,W+.083,.241,.553,granite)
 B(0,.996,.3,W+.233,.127,.596,granite)
 B(0,4.359,.228,W+.186,.166,.496,granite)
 decal(0,2.657,.323,W,3.334,glass)
 const gate=0x333533
 for(let s of sides){
    B(s*(W/2-.01),2.686,.383,.142,3.293,.075,gate)
    for(let t of [1,3])B(s*t*W/8,2.682,.379,.069,3.281,.086,gate)
 }
 // Spun collars and raised lozenges at the intersections of wrought
 // grille bars. The polished edges stand off the dark painted metal.
 for(let j=-10;j<=10;j++){
    const x=j*W/21
    B(x,2.667,.489,j%4===0?.042:.027,3.288,.041,gate)
    if(j%2===0)for(let y of [1.334,3.889]){
       B(x,y,.516,.085,.085,.053,j%4===0?gilt:brass,0,0,pi*.25)
       B(x,y-.061,.505,.044,.021,.046,0x917c52)
    }
    if(j%4===0)B(x,2.652,.537,.131,.131,.067,brass,0,0,pi*.25)
 }
 for(let y of [1.064,1.336,2.648,3.893,4.278]){
    B(0,y,.451,W,.059,.171,gate)
    B(0,y+.012,.539,W,.011,.014,0x817458)
 }
}
function bankers(k,b,lod){
 const C=construction(k,b,lod),{m,near,far,group,box,rod,around,office,walls,column,bevel,door,sign,cloth}=C
 const x0=8.21,z0=14.951
 const tower=[[-7.44,29.12],[24.34,31.057],[23.91,-.226],[-7.44,-.226]]
 const annex=[[-26.18,27.781],[-7.47,29.123],[-7.47,-.261],[27.24,-.261],[26.34,-29.93],[-27.241,-31.057]]
 function colonnade(w,n,elevation){
   const wall=elevation===0,addition=elevation===2
   const p=(w-4.713)/n
   const frontage=wall&&near
   let ink
   if(frontage){
      const {granite}=banking(k,C)
      ink=bankLettering(k,C)
      box(0,5.699,.117,w,.804,.389,granite)
      box(0,-.694,.023,w,1.387,.326,granite)
      for(let s of sides)box((w/2-1.179)*s,2.589,.112,2.36,5.497,.416,granite)
   }else box(0,2.31,.115,w,7.41,.394,base)
   for(let j=0;j<n;j++){
     const x=(j-(n-1)*.5)*p
     if(!frontage&&(wall&&j===2||addition&&j===2)){
       box(x,2.68,.35,p,5.49,.139,iron)
       for(let t of sides)door(x+t*p*.229,.013,.421,p*.421,4.125,bronze)
       if(!far){
         box(x,2.241,.563,.363,4.408,.446,base)
         box(x,4.883,.59,p,.847,.392,iron)
         sign(x,4.857,.801,p*.857,.479,addition?'16   WALL':'14   WALL')
         for(let s of sides)box(x+p*s*.509,2.589,.491,.342,5.24,.554,shadow)
       }
     }else if(!frontage)screen(C,x,1.022,.33,p*.708,3.241,3,2,true)
     screen(C,x,7.036,.074,p*.89,13.31,4,6)
     if(!far){
       for(let y of [10.27,13.46,16.89])box(x,y,.239,p,.589,.211,base)
       box(x,13.68,.183,.209,13.48,.335,stone)
       for(let s of sides)screen(C,x+s*p*.219,22.54,.028,p*.304,2.376,1,2)
     }
   }
   if(far)return
   for(let s of sides){
     const X=(w/2-.926)*s
     box(X,13.465,.218,1.92,14.22,.644,m.ivory)
     for(let t of sides)box(X+t*.531,13.41,.58,.532,14.31,.27,stone)
     if(!addition){
       rod(X,6.47,.41,X,11.89,6.41,.082,iron)
       group(X,0,5.544,.357,()=>cloth(1.36,11.082,0,2.92,1.705))
     }
   }
   if(wall&&near)for(let s of sides)streetFlag(k,C,'EQUINOX',s*p*1.48,5.19,.603,1.914,2.513,.46,s*3.41)
   for(let j=0;j<=n;j++)column((j-n*.5)*p,.431,6.685,14.09,.692,'ionic',m.ivory)
   for(let [y,H,D] of [[.35,.815,.768],[5.58,.524,.72],[6.047,.479,.815],[6.46,.39,1.237],[21.24,1.112,1.244],[22.015,.443,1.54],[25.415,.653,1.06]]){
     if(y===.35&&(addition||wall)){
        if(frontage)continue
        const X=(2-(n-1)*.5)*p
        for(let s of sides){
           const edge=(w+.33)*.5*s,inner=X+s*p*.444
           box((inner+edge)*.5,y,.308,abs(edge-inner),H,D,base)
        }
     }else box(0,y,.308,w+.33,H+(frontage?.024:0),D,y<6.67?frontage?m.banking.granite:base:stone)
   }
   if(near)for(let j=0,N=round(w/.697);j<N;j++){
     const x=w*((j+.5)/N-.5),a=w/N
     box(x,5.866,.749,a*.672,.087,.126,0xa99c8d)
     box(x+.263*a,6.041,.749,.081,.376,.119,0xada295)
     box(x+.097*a,6.193,.749,a*.444,.079,.109,0xa99c8d)
     box(x,21.901,.995,.212,.247,.221,trim)
   }
   if(frontage)for(let j=0;j<n;j++)group((j-2)*p,0,0,0,()=>stage(k,function bankWindow(){bankBay(k,C,j,p,ink)}))
 }
 if(near){
   around(tower,(w,i)=>{
      const y=i===0?5.173:-1.47
      C.decal(0,(25.58+y)*.5,0,w+.008,25.58-y,m.ivory,w,25.58-y)
   })
   C.cap(tower,25.58,slate)
 }else walls(tower,-1.47,25.58,m.ivory)
 around(tower,(w,i)=>{if(i<=1)stage(k,function officeBase(){colonnade(w,5,i)})})
 stage(k,function bankersTower(){
 office(tower,25.58,109.29,20,3.13)
 office(tower,109.29,130.01,5,3.13)
 if(!far)around(tower,w=>{
   for(let y of [107.87,109.41,127.86,128.53,129.96])box(0,y,.284,w+1.117,.576,1.39,stone)
   for(let j=-2;j<=2;j++){
     const x=j*w/5
     box(x,118.686,.254,.785,17.977,.636,stone)
     box(x,126.961,.417,1.014,1.032,.914,trim)
     if(near)for(let s of sides){
       box(x+s*w*.089,118.65,.404,.188,17.915,.628,trim)
       box(x+s*w*.089,127.214,.495,.47,.528,.882,trim)
     }
   }
 })
 office(rect(x0,z0,26.816,26.81),130.01,135.66,1,2.676)
 for(let j=0;j<7;j++){
   const W=26.731-3.365*j,y=135.66+j*4.134
   box(x0,y+2.068,z0,W,4.136,W,stone)
   if(!far){
     box(x0,y+3.881,z0,W+.228,.49,W+.228,trim)
     if(near)around(rect(x0,z0,W,W),w=>{
       for(let t=1,N=round(w/2.42);t<N;t++)box(w*(t/N-.5),y+1.968,.009,.122,3.024,.138,shadow)
     })
   }
 }
 })
 // The later addition projects beyond the original building onto Nassau.
 stage(k,function bankersAnnex(){
 walls(annex,-1.278,25.58,m.ivory)
 around(annex,(w,i)=>{
   if(i===0)return colonnade(w,3,2)
   if(i!==3&&i!==4)return
   const n=i===3?5:11,p=w/n
   for(let j=0;j<n;j++){
     const x=(j-(n-1)*.5)*p
     screen(C,x,.491,.033,p*.875,8.758,4,5,true)
     if(i===3&&j===2||i===4&&j>8){
       door(x,0,.28,p*.779,3.74,m.iron)
       if(near){
         for(let s of sides)for(let q=0;q<6;q++)bevel(x,5.62-q*.109,x+s*(2.102-.137*q),6.335-q*.219,.395,.077,.142,brass)
         box(x,5.284,.454,.387,.819,.208,brass,0,0,pi*.25)
       }
     }
     if(!far){
       const X=x-p*.5
       rod(X,-.11,.044,X,9.65,.044,.641,m.ivory,12)
       if(near)for(let y of [1.25,7.84,8.18,8.53,9.27])rod(X,y,.044,X,y+.111,.044,.701,stone,12)
     }
   }
   if(!far)box(0,9.818,.249,w+.461,.661,1.117,stone)
   C.decal(0,17.864,.039,w,15.424,m.lightOffice,n/4,.5)
 })
 office(annex,25.58,63.44,9,2.47)
 office([[-24.81,25.328],[-7.59,26.175],[-7.59,-.493],[27.02,-.493],[26.13,-29.72],[-27.09,-30.83]],63.44,84.62,5,2.51)
 office([[-22.932,21.44],[-8.12,22.72],[-8.12,-1.735],[25.81,-1.735],[24.98,-28.41],[-24.683,-29.54]],84.62,102.53,4,2.46)
 box(-.54,104.72,-16.434,43.68,4.553,16.16,stone)
 })
}
// A series of built-out, non-enterable display bays behind the old
// banking hall. The shop windows share a freestanding red-and-gold field
// and a brass display system. All the pattern and merchandise are our own.
function redRoom(k,C){
 const {T,m}=C
 if(m.redRoom)return m.redRoom
 const glass=streetGlass(k,m)
 const map=k.tex(384,512,(g,w,h)=>{
   const random=k.rng(1013)
   const grad=g.createLinearGradient(0,h,0,0)
   for(const [t,v] of [[0,'#681726'],[.35,'#ab3325'],[.67,'#ac4121'],[.91,'#721713'],[1,'#d4864b']])grad.addColorStop(t,v)
   g.fillStyle=grad;g.fillRect(0,0,w,h)
   // A radial sunburst set into separate ranks of tesserae.
   g.save();g.translate(w*.5,222)
   for(let i=0;i<35;i++){
     g.rotate(tau/35)
     g.fillStyle=i%2?'#f8db8877':'#f8a33538'
     g.beginPath();g.moveTo(0,-17);g.lineTo(-8,-189);g.lineTo(0,-365);g.lineTo(8,-170);g.closePath();g.fill()
   }
   for(let i=1;i<=5;i++){
     const r=11*i
     g.fillStyle=['','#532514','#f08931','#672816','#d99b46','#bc8d51'][6-i]
     g.strokeStyle=g.fillStyle;g.lineWidth=3;g.beginPath()
     for(let a=0;a<25;a++)g.lineTo(sin(a*pi/12)*r,cos(a*pi/12)*r*1.181)
     g.stroke()
   }
   g.restore()
   for(let i=0;i<24;i++){
     g.strokeStyle=i%6===0?'#ffc871':'#4515226a';g.lineWidth=i%6===0?4:1.7
     g.beginPath();g.moveTo(-5,341+8*i);g.lineTo(96,383+i*8);g.lineTo(192,326+i*8)
     g.lineTo(288,383+8*i);g.lineTo(389,341+8*i);g.stroke()
   }
   for(let j=0;j<86;j++)for(let i=0;i<49;i++){
     const x=i*8-j%2*4,y=j*6
     g.fillStyle=['#23021234','#dbc08224','#f39a3828','#b85c3c47','#3e001923','#f5be5c4b'][Math.floor(random()*6)]
     g.fillRect(x,y,7.71,5.88)
     if(random()>.81){g.fillStyle='#ffde8970';g.fillRect(x,y,6,.83)}
   }
   const v=g.createRadialGradient(183,279,54,184,257,308)
   v.addColorStop(0,'#edc06c11');v.addColorStop(1,'#190500bd');g.fillStyle=v;g.fillRect(0,0,w,h)
 },true)
 const tile=new T.MeshStandardMaterial({map,roughness:.384,emissiveMap:map,emissive:0xffd39c,emissiveIntensity:.74})
 const glow=new T.MeshStandardMaterial({emissive:0xffcf82,emissiveIntensity:1.41,color:0xe8bb73})
 const ivory=new T.MeshStandardMaterial({color:0xffefcf,emissive:0xffd592,emissiveIntensity:.265,roughness:.511})
 return m.redRoom={glass,tile,glow,ivory}
}
function redVitrine(k,C,display){
 const {group:G,box:B,rod:R,m,lathe,bevel,sign}=C
 const {tile,glow,ivory}=m.redRoom
 const {w,x,z,yaw,id}=display
 const plum=0x602627,wood=0x5c261f,tarnish=0x73532e,deep=0x341717
 const a=w*.5,Y=.911
 const bronze=m.gold
 const silk=[0xf2e8db,0x943923,0xd4ac74,0x1a4736,0x22252a,0x913b2a][id%6]
 function bag(x,y,z,col,r=1){
    B(x,y+.112*r,z,.33*r,.225*r,.117*r,col)
    B(x,y+.195*r,z+.018*r,.344*r,.072*r,.102*r,col,0,-.16)
    B(x,y+.169*r,z+.08*r,.052,.038,.02,bronze)
    B(x,y+.017*r,z,.346*r,.017*r,.127*r,tarnish)
    let u=x-.106*r,v=y+.221*r
    for(let i=1;i<=6;i++){
      const X=x-.106*r*cos(i*pi/6),V=y+(.221+.114*sin(i*pi/6))*r
      R(u,v,z,X,V,z,.011,tarnish,4);u=X;v=V
    }
 }
 // Sculpted satin drape on a bone-coloured headless dress form.
 function dress(x,y,z,col,h){
   G(x,y,z,.159*(id%4-2),()=>{
     R(0,.021,0,0,.061,0,.198,bronze,12)
     R(0,.061,0,0,1.34,0,.018,brass,6)
     lathe(0,0,[[1.223,.096],[1.387,.137],[1.415,.064],[1.573,.054],[1.59,.013]],ivory,11)
     const g=new k.T.BufferGeometry(),points=[],faces=[],n=k.eco?9:16
     const tiers=[[h,.39,.24,.135],[.799,.225,.167,.073],[.925,.171,.127,.03],[1.052,.123,.099,.021],[1.292,.172,.124,.011],[1.341,.189,.107,.014],[1.419,.167,.082,.009],[1.435,.073,.069,0]]
     for(let i=0;i<tiers.length;i++){
       const [H,w,d,l]=tiers[i]
       for(let j=0;j<n;j++){
         const u=tau*j/n,R=1+l*cos(6*u+H*.91)
         points.push(R*w*sin(u),H+.21*l*cos(4*u),R*d*cos(u))
         if(i){
            const b=(i-1)*n+j,c=(i-1)*n+(j+1)%n
            faces.push(b,c,b+n,c,c+n,b+n)
         }
       }
     }
     g.setAttribute('position',new k.T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals()
     k.add(g,col)
     R(0,1.025,0,0,1.063,0,.141,tarnish,9)
     B(0,1.04,.139,.07,.053,.014,bronze)
   })
 }
 G(x,0,z,yaw,()=>{
   // Three storeys of display are visually connected across the transom.
   // The shallow space closes on all five remaining sides.
   B(0,5.39,-2.125,w+.028,9.88,.14,wood)
   k.plane(0,5.495,-2.04,w+.015,9.498,tile)
   B(0,10.263,-1.02,w+.02,.13,2.141,deep)
   B(0,.789,-1.002,w+.036,.166,2.14,deep)
   B(0,.87,-.984,w-.072,.047,2.033,plum)
   for(const s of sides){
     B(s*a,5.441,-1.018,.106,9.63,2.149,deep)
     B(s*(a-.062),5.475,-1.487,.044,9.45,.87,wood)
     B(s*(a-.103),5.5,-1.91,.057,9.39,.143,bronze)
     B(s*(a-.046),5.483,-.451,.022,9.394,.071,bronze)
     B(s*(a-.107),3.296,-1.998,.036,4.692,.045,glow)
     B(s*(a-.201),5.39,-1.994,.03,8.875,.055,bronze)
   }
   for(const y of [3.683,6.821,10.021]){
     B(0,y,-1.023,w+.023,.097,1.912,wood)
     B(0,y-.061,-.473,w-.224,.04,.061,glow)
     B(0,y,.01,w-.09,.107,.101,bronze)
   }
   const row=1+(id%4),mid=row===1||row===3
   if(mid){
     dress(row===1?-.271:.24,Y,-1.331,silk,id%3===0?.483:.203)
     const ix=row===1?.389:-.353
     lathe(ix,-.556,[[Y,.236],[Y+.38,.207],[Y+.437,.246],[Y+.46,.232],[Y+.461,.005]],ivory,12)
     bag(ix,Y+.468,-.556,id%3?0x361f16:0x91652e)
   }else{
     const tone=[silk,0x714532,0x1b2921]
     for(let j=-1;j<2;j++){
       const X=j*w*.245,Z=-.837+(1-abs(j))*(-.427),h=Y+[.519,.775,.341][j+1]
       lathe(X,Z,[[Y,.177],[Y+.056,.208],[h-.083,.208],[h-.047,.236],[h,.221],[h,.003]],j?ivory:bronze,10)
       bag(X,h+.008,Z,tone[j+1],j?.921:1.123)
     }
   }
   // Spun scalloped shades and polished brass lighting stems. Hanging
   // petals read through the two upper lights even at an oblique angle.
   const height=mid?5.331:5.786
   R(0,height,-.967,0,6.824,-.967,.016,bronze)
   lathe(0,-.967,[[height-.31,.056],[height-.164,.317],[height-.108,.301],[height-.038,.381],[height,.292],[height+.16,.081],[height+.173,.01]],ivory,11)
   R(0,height-.387,-.967,0,height-.264,-.967,.091,glow,8)
   if(!k.eco){
     for(let j=-2;j<=2;j++){
       B(j*.28,9.071,-1.491,.063,1.25-.125*abs(j),.068,j%2?bronze:glow)
       R(j*.28,9.66,-1.491,j*.28,10.24,-1.491,.013,brass,4)
     }
   }
   if(id%4===0||id%4===3){
      B(0,3.164,-.335,w-.176,.384,.047,0x095744)
      sign(0,3.165,-.304,w-.337,.233,'P R I N T E M P S','#ece3c3','bold')
   }
   k.night?.light(0,2.43,.28,0xffb362,.576,'wash')
 })
}
function oneWall(k,b,lod){
 const C=construction(k,b,lod),{near,far,m,box,around,group,walls,office,door,sign,poly,cap,bevel,decal}=C
 const original=[[-19.35,2.19],[14.36,1.67],[10.18,-48.89],[8.02,-51.75],[-4.01,-52.776],[-16.16,-51.86],[-19.18,-48.958]]
 const south=[[-14.86,52.77],[19.34,51.45],[14.394,1.694],[-14.711,2.181]]
 const bays=[11,17,1,4,4,1,17]
 // Indent successive window bays 1 in 9. Keep the limestone piers running
 // through all the floors of each setback instead of a regular horizontal grid.
 function fluted(path,y,Y,n,base=false){
   if(far)return office(path,y,Y,n,3.013)
   around(path,(w,i)=>{
     const N=base?bays[i]:Math.max(1,round(w/2.953)),p=w/N,h=Y-y
     if(!near)decal(0,(y+Y)/2,0,w,h,m.lightOffice,N/8,n/8)
     for(let j=0;j<N;j++){
       const x=(j+.5-N/2)*p
       if(near)for(let s of sides){
         const face=new k.T.PlaneGeometry(),a=face.attributes.uv
         const u=k.night?C.officeColumn+j/8:0,v=k.night?C.officeRow(y):0
         for(let q=0;q<4;q++)a.setXY(q,u+(a.getX(q)+(s+1)*.5)/16,v+a.getY(q)*n/8)
         const pose=new k.T.Matrix4().makeRotationY(-s*.11066).scale(new k.T.Vector3(p*.504,h,1))
         pose.setPosition(x+s*p*.25,y+h*.5,-p*.028)
         k.add(face,m.lightOffice,pose)
       }
       if(near||j%2===0){
         box(x-p*.5,(y+Y)*.5,.046,.381,h,.378,trim,pi*.25)
         if(near)for(let s of sides)box(x-p*.5+s*.286,(y+Y)*.5,.071,.189,h,.22,stone)
       }
     }
     box(0,Y-.13,.036,w+.227,.263,.54,trim)
   })
   cap(path,Y,slate)
 }
 const vitrines=[]
 const shopSide=i=>near&&(i===3||i===4||i===6)
 if(near){
   around(original,(w,i)=>{
      if(!shopSide(i))return decal(0,6.24,0,w+.009,16.16,m.ivory,w,16.16)
      const y=10.249
      decal(0,(y+14.32)/2,0,w+.009,14.32-y,m.ivory,w,14.32-y)
      decal(0,-.535,0,w+.009,2.61,m.ivory,w,2.61)
   })
   cap(original,14.32,slate)
   stage(k,function redLight(){redRoom(k,C)})
 }else walls(original,-1.84,14.32,m.ivory)
 around(original,(w,i)=>{
   const n=bays[i],p=w/n
   const [u,v]=original[i],[U,V]=original[(i+1)%original.length]
   const yaw=atan2(v-V,U-u)
   for(let j=0;j<n;j++){
     const x=p*(j+.5-n/2)
     const doorBay=i===3&&j===3||i===4&&j===0
     const display=shopSide(i)&&!doorBay&&(i!==6||j<=8&&j!==4)
     if(shopSide(i)&&!display)decal(x,5.51,0,p,9.477,m.ivory,p,9.477)
     if(doorBay)continue
     if(near&&(i===6&&(j===1||j===6)||i===4&&j===2))streetFlag(k,C,'PRINTEMPS',x+p*.5,7.274,.372,2.42,3.327,.657,j*1.683)
     if(display){
       const enter={w:p*.721,x:(u+U)*.5+x*cos(yaw),z:(v+V)*.5-x*sin(yaw),yaw,id:vitrines.length}
       vitrines.push(enter)
       for(let s of sides)box(x+p*.432*s,5.495,-.234,p*.14,9.555,.482,m.ivory)

     }else screen(C,x,.771,.044,p*.721,9.476,2,4)
     if(!far){
       screen(C,x,11.038,.036,p*.679,2.363,2,2)
       box(x,10.424,.18,p*.873,.47,.443,bronze)
       box(x,3.689,.169,p*.764,.346,.285,iron)
       box(x,6.823,.153,p*.738,.193,.258,brass)
       box(x,.329,.112,p,.88,.31,base)
       box(x-p*.5,6.867,.139,.471,14.63,.527,stone,pi*.25)
       if(near)for(let s of sides){
         box(x+s*p*.388,7.287,.071,.192,13.891,.375,m.ivory)
         for(let q=0;q<3;q++)bevel(x,10.634+.231*q,x+s*p*.279,10.194+.202*q,.394,.123,.113,brass)
       }
     }
     if(i===1&&j===11||i===6&&j===4)door(x,0,.344,p*.742,3.287)
   }
 })
 group(-4.01,0,-52.762,pi,()=>{
    box(0,6.187,.075,5.986,12.471,.197,base)
    screen(C,0,4.067,.244,4.888,6.488,5,4)
    for(let s of sides)door(s*1.104,.471,.361,2.154,3.437)
    if(far)return
    for(let j=0;j<3;j++)box(0,.087*(j+1)-.027,1.449-j*.403,5.315,.174*(j+1)+.058,.461,stone)
    box(0,4.323,.514,4.845,.721,.479,bronze)
    sign(0,4.324,.771,3.871,.532,'ONE  WALL  STREET')
    for(let s of sides)for(let j=0;j<5;j++){
      const x=s*(2.393+j*.228),y=9.336+.415*j,z=.717-j*.105
      box(x,y*.5,z,.241,y,.281,j===0?brass:stone)
      for(let [u,v,U,V] of [[0,0,.24,1.02],[.24,1.02,.4,.668],[.4,.668,.61,2.436],[.61,2.436,.723,1.742],[.723,1.742,1,3.046]]){
        bevel(x*(1-u),y+v,x*(1-U),y+V,z,.226,.293,j===0?brass:trim)
      }
    }
 })
 fluted(original,14.32,81.11,17,true)
 for(let [y,Y,left,right,front,back,n] of [[81.11,96.84,-17.83,10.014,1.19,-51.37,4],[96.84,112.94,-16.681,9.46,-.461,-49.16,4],[112.94,128.12,-14.565,8.17,-1.97,-47.11,4],[128.12,143.33,-13.899,7.237,-5.398,-44.15,4]]){
   const path=[[left,front],[right,front],[right,back+2.01],[right-2.08,back],[left+2.09,back],[left,back+2.01]]
   fluted(path,y,Y,n)
 }
 const X=-3.51,Z=-28.76,d=24.21,w=18.33
 const form=rect(X,Z,w,d)
 fluted(form,143.33,191.68,12)
 walls(form,191.68,198.31,m.ivory)
 around(form,(W,i)=>{
   // Monumental, single folded windows at the four faces of the crown.
   const a=W*.247
   for(let s of sides){
     let p=[[0,191.81,1.409],[s*a,191.81,.142],[s*a,196.14,.142],[0,201.13,1.409]]
     poly(p,m.glass,s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])
     if(!far){
       for(let j=0;j<7;j++){
         const t=j/7
         box(a*s*t,196.47-2.448*t,1.439-t*1.267,.157,9.394-4.939*t,.194,bronze)
       }
       for(let j=0;j<4;j++){
         let x=a+.433*j
         bevel(0,201.04+.349*j,s*x,196.19+.314*j,1.531,.37,.52,trim)
         box(x*s,193.91,.324,.39,5.68+.642*j,.862,m.ivory)
       }
     }
   }
 })
 box(X,199.361,Z,w-2.07,2.156,d-2.073,stone)
 box(X,201.303,Z,w-4.35,1.79,d-4.38,trim)
 box(X,202.85,Z,w-8.134,1.327,d-8.936,stone)
 // The Exchange Place annex and later glass retail pavilion to Broadway.
 walls(south,-1.73,13.72,m.ivory)
 around(south,(W,i)=>{
   if(i===2)return
   const n=i===0?11:16,p=W/n
   for(let j=0;j<n;j++){
     const x=(j+.5-n/2)*p
     if(near)screen(C,x,.218,.061,p*.853,12.421,2,4)
     else decal(x,6.428,.061,p*.853,12.421,m.glass)
     if(i===3&&j===7||i===0&&j===2||i===1&&j===6)door(x,0,.349,p*.833,3.439)
     if(near)box(x-p*.5,6.851,.088,.391,13.78,.553,stone)
   }
 })
 office(south,13.72,40.11,7,3.022)
 office(rect(-1.791,26.21,25.543,45.871),40.11,113.42,19,2.898)
 office(rect(-2.686,26.11,22.119,42.994),113.42,133.27,5,2.74)
 office(rect(-3.24,26.11,19.491,41.51),133.27,141.57,2,2.774)
 group(-14.85,0,27.472,-pi/2,()=>{
   for(let j=0;j<15;j++){
     const x=(j-7)*3.223,h=27.631-Math.max(0,j-6)*2.393
     box(x,h*.5-.61,2.09,3.223,h+1.23,4.327,m.glass)
     if(!far){
       box(x+1.605,h*.5,4.28,.074,h,.198,bronze)
       if(near)for(let y=4.718;y<h;y+=3.782)box(x,y,4.28,3.234,.153,.187,bronze)
       box(x,h,2.19,3.253,.191,4.467,iron)
       if(j===5||j===10)door(x,0,4.386,2.815,3.764)
     }
   }
 })
 for(const vitrine of vitrines)stage(k,function fashionDisplay(){
   const {x,z,yaw,w}=vitrine
   group(x,0,z,yaw,()=>screen(C,0,.771,.044,w,9.476,2,4,false,m.redRoom.glass))
   redVitrine(k,C,vitrine)
 })
}
// Charging Bull. Local +Z runs up Broadway on a 21 degree bearing.
// NYC sidewalk 380000 inner ring and shadow-free curb samples, see
// research/chargingBull.md. Keep the surrounding trafficked lanes intact.
const bullX=.51,bullZ=3.05,bullPave=[
 [-12.53,-8.085,6.1],[-9.22,-6.85,5.42],[-5.46,-5.64,4.66],
 [-1.67,-4.55,3.892],[-.72,-4.313,3.7],[2.16,-3.59,3.116],
 [4.36,-3.11,2.678],[6.02,-2.75,2.342],[9.9,-2.05,1.55],
 [10.41,-1.54,1.45],[10.7,-1.12,.96],[10.89,-.65,.49],[10.95,-.16,0]]
function bullLimits(z){
 if(z< -12.53||z>10.95)return
 for(let i=1;i<bullPave.length;i++){
   const [v,l,r]=bullPave[i-1],[V,L,R]=bullPave[i]
   if(z<=V)return [l+(L-l)*(z-v)/(V-v),r+(R-r)*(z-v)/(V-v)]
 }
}
const bullToe=x=>-12.454-.09037*x
function bullRise(z,x=0){
 if(z>= -10.8)return .018
 return .018-.157*Math.min(1,(z+10.8)/(bullToe(x)+10.8))
}
function bullWalk(x,z){
 if(z< -10.798){
   const end=bullToe(x)
   if(z<end)return
   const t=(-10.8-z)/(-10.8-end),[l,r]=bullLimits(-10.8)
   if(x<l+t*(-7.803-l)||x>r+t*(6.205-r))return
   return bullRise(z,x)
 }
 const edge=bullLimits(z)
 if(edge&&x>=edge[0]&&x<=edge[1])return bullRise(z,x)
}
function bull(k,b,lod){
 const {T,group}=k,near=lod===0
 if(lod>1)return
 const V=T.Vector3,save=k.shared.broadwayBull||={}
 const {max,min,exp}=Math
 const detail=near&&!k.eco
 // Fit the 16 ft 1 in overall length including the extreme tail curl.
 const lengthScale=4.9022/5.04528
 const feet=[[-1.216,1.186],[.418,.854],[-.622,-1.121],[.538,-1.449]]
 // The reflection represents the open sky between two rows of towers.
 // Broad amber wear at the nose, horns and raised folds against a cool
 // shaded belly is carried in the casting, not painted in screen space.
 function finish(){
   const rng=k.rng(1989)
   const tex=k.paintSteps(256,256,function* rubbedMetal(c){
     c.fillStyle='#bca484';c.fillRect(0,0,256,256)
     for(const d of [56,27,11,4])for(let i=0;i<41;i++){
       if(i%12===5)yield
       let x=rng()*256,y=rng()*256
       for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
         const X=x+u*256,Y=y+v*256
         const g=c.createRadialGradient(X,Y,.001,X,Y,d)
         g.addColorStop(0,i%4?'#29211d49':'#66867d78');g.addColorStop(1,'#68573900')
         c.fillStyle=g;c.fillRect(X-d,Y-d,d*2,d*2)
       }
     }
     for(let j=0;j<7127;j++){
       if(j%1192===217)yield
       c.fillStyle=rng()<.51?'#230c002c':'#fffae630';c.fillRect(256*rng(),256*rng(),.77,1.15)
     }
     for(let j=0;j<417;j++){
        const x=rng()*256,y=rng()*256
        c.beginPath();c.moveTo(x,y);c.lineTo(x+3+rng()*5,y+rng()*3)
        c.strokeStyle=j%3?'#210b0731':'#fff3ca4b';c.lineWidth=.29+rng()*.431;c.stroke()
     }
   })
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   const metal=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.00112,vertexColors:true,
     roughness:.329,metalness:.65})
   metal.name='Bowling Green · hand-rubbed bronze'
   metal.customProgramCacheKey=()=>'broadway-burnished-2'
   metal.onBeforeCompile=q=>{
     q.fragmentShader=q.fragmentShader.replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=mix(.376,.191,smoothstep(.347,.782,vColor.r));
     `).replace('#include <opaque_fragment>',`
       vec3 Vb=normalize(vViewPosition);
       vec3 Nb=inverseTransformDirection(normal,viewMatrix);
       vec3 Rb=inverseTransformDirection(reflect(-Vb,normal),viewMatrix);
       float vb=clamp(dot(Vb,normal),0.,1.);
       float fresnel=pow(1.-vb,3.);
       float a=atan(Rb.z,Rb.x)+.206;
       float streetside=abs(cos(a));
       float skyline=.19+.476*streetside+.046*sin(a*14.)+.047*sin(a*8.);
       float sky=smoothstep(skyline-.158,skyline+.17,Rb.y);
               float band=smoothstep(.1,.31,abs(sin(a*38.+1.119)));
        float windows=smoothstep(.038,.641,abs(sin(Rb.y*62.12)));
        float floors=.32+.35*cos(Rb.y*55.)+.103*cos(a*33.)+.362*band*windows;
       vec3 town=mix(vec3(.163,.156,.136),vec3(.307,.298,.283)*(.68+.51*floors),smoothstep(-.61,.08,Rb.y));
       vec3 env=mix(town,vec3(.774,.974,1.169),sky);
               float polished=smoothstep(.319,.658,vColor.r);
               vec3 reflectance=mix(normalize(diffuseColor.rgb+.011)*.901,vec3(.976,.932,.877),.201+fresnel*.519);
       float level=.139+smoothstep(.013,.328,diffuseColor.r);
       float hot=pow(max(dot(Rb,normalize(vec3(.52,.817,.242))),0.),34.);
       float silver=pow(max(dot(Rb,normalize(vec3(.34,.963,-.035))),0.),72.);
       outgoingLight=outgoingLight*1.112+diffuseColor.rgb*(.102+.173*max(.0,Nb.y)+.26*polished)
           +reflectance*env*(.034+.278*fresnel+.133*polished+.067*sky)*level
           +reflectance*vec3(.8,.86,.927)*sky*sky*(.042+.061*polished+.084*fresnel)
           +reflectance*vec3(.986,.928,.821)*hot*(.212+.251*polished)*level
           +reflectance*vec3(.808,.862,.937)*silver*level*(.283+.468*polished)
           +vec3(.877,.789,.625)*sky*polished*(.094+.117*fresnel)*level;
       #include <opaque_fragment>
     `)
   }
   stage(k,function revealBronze(){save.casting=metal})
   return metal
 }
 const metal=save.casting||finish(),X=[1,0,0],Z=[0,0,1]
 function mesh(points,uv,colors,indices,material=metal){
   const g=new T.BufferGeometry()
   for(const [id,data,n] of [['position',points,3],['color',colors,3],['uv',uv,2]])g.setAttribute(id,new T.Float32BufferAttribute(data,n))
   g.setIndex(indices);g.computeVertexNormals();k.add(g,material);g.dispose()
 }
 function strip(w,h,f,close=true){
   const points=[],colors=[],uv=[],indices=[]
   for(let j=0;j<=h;j++)for(let i=0;i<w;i++){
     const [x,y,z,tone=.85]=f(tau*i/w,j/h,j)
     const salt=.942+.034*cos(6.8*x+8.4*z+4.3*y)+.046*sin(13.1*x-9.7*y+4.5*z)
     const q=tone*salt*(.41+.59*min(1,max(0,y*2.8))),m=min(1,max(0,(q-.49)*.77))
     points.push(x,y,z);colors.push(.355*q,.188*q*(.864+.481*m),.137*q*(.744+.13*m))
     uv.push(.725*x+.389*z,.731*y-.442*z+.164*x)
     const a=j*w+i,b=j*w+(i+1)%w
     if(j<h)indices.push(a,b,a+w,b,b+w,a+w)
   }
   if(close)for(let i=1;i<w-1;i++){
     const j=w*h
     indices.push(0,i+1,i,j,j+i,j+i+1)
   }
   mesh(points,uv,colors,indices)
 }
 // Cubic radial and spatial sections. Transport the frame along the curve,
 // avoiding artificial joint rings through the knees, ears and horns.
 function between(rows,t){
   const i=min(rows.length-2,Math.floor(t)),u=t-i
   const a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)]
   return b.map((q,j)=>q+.5*u*(c[j]-a[j]+u*(2*a[j]-5*q+4*c[j]-d[j]+u*(3*(q-c[j])+d[j]-a[j]))))
 }
 function loft(rows,guide=X,tone=1,n=12,sub=3){
   const orient=new V(...guide),v=new V(),p=new V()
   rows=rows.map(([x,y,z,a,b=a,t=tone])=>[x,y,z,a,b,t])
   if(!near){n=min(n,7);sub=1}
   else if(!detail){n=max(6,Math.floor(n*.725));sub=min(sub,2)}
   let sections=[]
   const h=sub*(rows.length-1)
   for(let j=0;j<=h;j++)sections.push(between(rows,j/sub))
   for(let j=0;j<=h;j++){
     const a=sections[max(0,j-1)],b=sections[min(j+1,h)]
     p.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
     v.crossVectors(p,orient).normalize();orient.crossVectors(v,p).normalize()
     sections[j].push(orient.x,orient.y,orient.z,v.x,v.y,v.z)
   }
   strip(n,h,(t,u,j)=>{
     const [x,y,z,a,b,m,dx,dy,dz,ex,ey,ez]=sections[j],A=cos(t)*a,B=sin(t)*b
     return [x+A*dx+B*ex,y+A*dy+B*ey,z+A*dz+B*ez,m*(.92+.127*(cos(t)*dy+sin(t)*ey))]
   })
 }
 // Single continuous mantle from the root of the tail to the nostrils.
 // Each row runs z, centreline, chest floor, spine, half width, wear.
 function mantle(){
   const rows=[
    [-2.211,-.13,1.814,1.902,.056,.68],[-2.165,-.146,1.543,2.166,.256,.81],
    [-2.058,-.16,1.317,2.412,.472,.916],[-1.842,-.17,1.168,2.623,.646,.902],
    [-1.586,-.184,1.153,2.684,.718,.774],[-1.231,-.185,1.221,2.637,.697,.687],
    [-.936,-.147,1.113,2.604,.638,.74],[-.663,-.099,.948,2.63,.639,.69],
    [-.257,-.047,.792,2.646,.722,.76],[.054,-.018,.733,2.584,.816,.8],
    [.392,.004,.615,2.481,.871,.854],[.637,.026,.533,2.308,.854,.851],
    [.85,.058,.584,2.128,.785,.898],[1.077,.098,.717,2.022,.661,.917],
    [1.247,.149,.745,1.992,.583,1.018],[1.489,.195,.722,2.019,.592,1.147],
    [1.678,.221,.688,2.054,.585,1.14],[1.827,.235,.639,2.017,.574,1.18],
    [1.975,.248,.61,1.891,.507,1.24],[2.102,.263,.576,1.671,.411,1.38],
    [2.218,.275,.584,1.342,.319,1.313],[2.356,.286,.616,1.154,.293,1.455],
    [2.451,.29,.674,1.063,.27,1.587],[2.521,.287,.796,1.017,.221,1.754],
    [2.565,.287,.81,.938,.147,1.553],[2.579,.289,.837,.912,.055,1.57]]
   const samples=[]
   for(let j=0;j<rows.length-1;j++){
     const n=detail?(j>=14&&j<22?9:3):near?3:1
     for(let i=0;i<n;i++)samples.push(between(rows,j+i/n))
   }
   samples.push(rows.at(-1))
   strip(detail?60:near?36:12,samples.length-1,(t,f,j)=>{
     const [z,x,lo,hi,w,v]=samples[j],a=cos(t),s=sin(t)
     const bulge=(at,len,e,h)=>exp(-(((z-at)/len)**2+((s-e)/h)**2))
     const ridge=bulge(.51,.553,.14,.479),haunch=bulge(-1.624,.437,.18,.541)
     const ribs=bulge(-.556,.492,.121,.496)*cos(35*z+5*s)
     const furrow=bulge(1.33,.111,-.241,.415),temple=bulge(1.815,.229,.391,.28)
     const hollow=bulge(.02,.377,-.446,.163)
     const eye=bulge(2.032,.144,.135,.147),frown=bulge(2.062,.139,.365,.239)
     const cheek=bulge(1.937,.215,-.206,.171)
     const muscle=.118*ridge+.074*haunch+.019*ribs-.028*furrow-.051*hollow+.028*temple+.043*frown-.03*eye+.028*cheek
     const hh=.5*(hi+lo+(hi-lo)*s)+.029*cos(t*4)*bulge(-1.125,.471,.87,.279)+.034*ridge
     const b=-a*(.028*ridge+.04*haunch)+.024*s*temple
     let dx=b+a*(w+muscle),shine=v*(.882+.14*s+.04*ribs-.206*furrow+.113*ridge-.192*eye+.097*cheek)
     if(z>1.63&&z<2.32){
       // A ridge grown out of the forehead, avoiding a separate brow
       // sitting like a bar on top of the eye.
       const h=1.179+.448*Math.tanh((abs(dx)-.121)*3.8)
       const q=exp(-(((hh-h-.069)/.115)**2+((abs(dx)-.297)/.177)**2+((z-2.04)/.251)**2))
       const bridge=bulge(2.128,.151,.221,.614),ridge=cos(41*dx-4*hh+.36)
       const creases=bulge(1.985,.257,.71,.28)*(.69*cos(57*z+9*abs(dx))+.31*ridge)
       const channel=exp(-((dx/.091)**2))*bridge
       return [x+dx*(1+.076*q+.017*creases),hh+.023*q+.019*creases-.013*channel,
         z+.088*q+.016*creases-.037*channel+.008*bridge*ridge,shine+.111*q+.096*creases-.248*channel]
     }
     return [x+dx,hh,z,shine]
   })
 }
 function legs(){
   for(let j=0;j<4;j++){
     const s=j%2?1:-1,[x,z]=feet[j],front=j<2
     // Cleft front wall and upturned hind lip. A flat contact line keeps
     // each hoof planted independent of the rounded setts underneath.
     const sole=[[-.009,.243,.307,.036,.731],[.022,.243,.3,.033,.827],
       [.151,.215,.264,.013,.907],[.252,.174,.211,-.019,.761],
       [.299,.124,.128,-.068,.47]]
     strip(near?24:8,4,(t,f,i)=>{
       const [y,w,d,v,tone]=sole[i]
       const nick=max(cos(t),0)**52
       return [x+w*sin(t)+v*s,y,z+v+d*cos(t)-.064*nick,tone*(1-.579*nick)]
     })
     if(front){
       const reach=j===0
       loft([[s*.37,2.012,.229,.239,.261,.716],[s*.503,1.789,.27,.386,.443,.862],
         [s*.57,1.502,.313,.372,.441,.913],[s*.621,1.287,.382,.293,.388,.867],
         [s*.646,1.134,.457,.259,.327,.86],[s*.693,.93,.634,.196,.244,.917],
         [s*.716,.832,.699,.182,.224,.963],[s*.716,.774,.712,.211,.224,.994],
         [s*(reach?.917:.54),.583,z-.214,.151,.179,1.01],
         [x-s*.072,.387,z-.099,.129,.173,1.026],
         [x-s*.034,.32,z-.063,.174,.182,.875],
         [x,.248,z-.026,.142,.154,.589]],Z,.9,18,4)
       if(near){
         loft([[s*.783,1.522,.375,.016],[s*.85,1.341,.459,.097,.104],
           [s*.82,1.142,.585,.102,.149],[s*.748,.986,.699,.039]],Z,.973,11)
         loft([[s*.694,1.09,.665,.028],[s*.714,.879,.835,.05],
           [s*(reach?.931:.563),.586,z-.103,.063],[x-s*.126,.429,z-.073,.022]],X,1.107,9)
       }
     }else{
       const lag=j===2?0:-.16
       loft([[-.167+s*.347,2.473,-1.729,.171,.196,.721],[-.173+s*.499,2.176,-1.669,.31,.386,.793],
         [-.137+s*.522,1.795,-1.572,.349,.569,.876],[-.109+s*.591,1.464,-1.423,.308,.531,.879],
         [-.093+s*.583,1.281,-1.391+lag,.251,.401,.781],[-.068+s*.571,1.092,-1.57+lag,.172,.322,.832],
         [-.061+s*.564,.882,-1.782+lag,.148,.21,.971],[-.044+s*.575,.771,-1.84+lag,.153,.198,.917],
         [x,.622,z-.628,.115,.149,.918],[x,.476,z-.377,.112,.138,1.035],
         [x,.367,z-.154,.134,.172,.957],[x,.301,z-.1,.186,.172,.898],
         [x,.245,z-.05,.131,.148,.563]],X,.873,19,4)
       if(near)loft([[-.154+s*.649,2.066,-1.586,.044],[-.133+s*.748,1.837,-1.552,.114],
         [-.109+s*.802,1.566,-1.654,.143],[-.1+s*.77,1.291,-1.685+lag,.088],
         [-.042+s*.687,1.061,-1.86+lag,.014]],X,.872,11)
     }
   }
   loft([[-.15,2.357,-2.014,.113],[-.207,2.619,-2.235,.107],
     [-.339,2.968,-2.263,.086],[-.389,3.186,-2.148,.079],
     [-.326,3.292,-1.94,.071],[-.163,3.327,-1.661,.068],
     [.137,3.269,-1.317,.065],[.352,3.238,-1.07,.057],
     [.417,3.163,-.958,.055],[.4,3.043,-.908,.051],[.334,2.942,-.86,.035]],X,1.031,13,4)
   loft([[.414,3.126,-.929,.044],[.347,2.99,-.853,.098,.089],[.193,2.89,-.729,.127,.103],
       [.093,2.817,-.624,.092,.071],[-.077,2.739,-.559,.01]],Z,.829,14,4)
   if(!near)return
   for(let j=-2;j<=2;j++){
     const q=j*.039
     loft([[.391+q,3.11,-.868,.01],[.29+q,2.968,-.736,.022],
       [.19+q,2.878,-.652,.02],[.04+q,2.796,-.558,.019],[-.048+q,2.754,-.516,.003]],X,.708,6,2)
   }
   // Small folds and tendon shadows on the flank below the tail.
   for(let s of sides){
     loft([[-.146+s*.168,2.527,-1.969,.023],[-.146+s*.237,2.262,-2.079,.103,.048],
       [-.146+s*.283,1.854,-2.106,.132,.074],[-.146+s*.343,1.584,-2.044,.019]],X,.812)
     loft([[-.149+s*.069,1.342,-1.682,.109],[-.117+s*.103,1.196,-1.795,.156,.169],
       [-.078+s*.116,1.029,-1.863,.147,.163],[-.084+s*.127,.923,-1.882,.055,.066]],X,1.23)
   }
 }
 function head(){
   for(let s of sides){
     const at=(x,y,z,...d)=>[.226+s*x,y,z,...d]
     // Broad at the poll, then pitching forward and tapering to bright tips.
     loft([at(.254,1.761,1.61,.239,.267,.929),at(.461,1.824,1.615,.204,.228,1.176),
       at(.669,1.887,1.684,.163,.181,1.486),at(.847,1.992,1.801,.116,.132,1.634),
       at(.963,2.111,1.942,.102,.108,1.758),at(1.021,2.297,2.092,.073,.081,1.943),
       at(1.047,2.489,2.18,.034,.039,2.074),at(1.034,2.636+.032*s,2.219,.006,.006,1.878)],Z,1.571,17,4)
     loft([at(.365,1.371,1.568,.124,.083),at(.537,1.399,1.532,.123,.089),
       at(.776,1.437,1.501,.178,.087),at(.908,1.559,1.416,.078,.063),
       at(.993,1.76,1.341,.013,.015)],Z,1.057,14)
     if(!near)continue
     loft([at(.537,1.446,1.571,.014),at(.706,1.488,1.637,.061,.053),
       at(.825,1.483,1.59,.054,.058),at(.926,1.636,1.481,.004)],Z,.233,9)
     loft([at(.522,1.355,1.576,.011),at(.693,1.381,1.646,.038,.031),
       at(.822,1.416,1.609,.032),at(.913,1.551,1.491,.007)],Z,1.474,8)
     // Eye and eyelid: outer corner recedes around the side of the face.
     const socket=[[.242,.171,-.108,.942],[.196,.127,-.061,1.098],[.146,.091,.009,1.18],
        [.132,.074,.026,1.337],[.12,.051,.017,.618],[.115,.044,.007,.291],
        [.092,.041,.009,.441],[.063,.035,.027,1.017],[.027,.012,.042,1.134],[.002,.002,.037,1.02]]
      strip(detail?36:24,socket.length-1,(t,f,j)=>{
        const [w,h,d,m]=socket[j],u=s*w*cos(t),v=h*sin(t)*(1-.311*abs(cos(t)))
        const high=max(0,sin(t)),ridge=high*exp(-(((j-2.6)/.89)**2))
        const q=s>0?.066:.022,wrinkle=(.007*sin(5*t)+.0017*cos(t*8))*max(0,1-j/4)
        return at(.348+u+.428*(d+q),1.337+.391*u+v+.029*ridge+wrinkle+.014*s,
          2.157-.763*u-.155*v-2.19*u*u+d+.038*ridge+q,m*(1+.133*sin(t)))
      })
      // The swept brow grows into the cheek. It is not a separate eye
      // color; the same cast has a burnished ridge and a dark undercut.
      loft([at(.158,1.286,2.218,.009,.009),at(.283,1.403,2.191,.052,.038),
        at(.412,1.486,2.119,.053,.073),at(.51,1.482,1.931,.042,.111),at(.53,1.457,1.798,.006,.018)],X,1.287,9)
      loft([at(.282,1.133,2.162,.015,.02),at(.4,1.192,2.098,.048,.063),
        at(.458,1.317,1.985,.087,.043),at(.533,1.338,1.803,.017,.044)],X,.824,9)
   }
   const cx=.289
   // Curved cast lip. Its rolled edge turns back into a recessed slot.
   // The chin and nose bridge share one profile through the cheeks.
   const lip=[[.513,.048,.055,2.371,.827],[.553,.13,.155,2.384,.983],
     [.579,.169,.211,2.389,1.012],[.612,.197,.227,2.392,1.193],
     [.632,.21,.224,2.39,.601],[.649,.227,.197,2.388,.137],
     [.683,.236,.192,2.389,.166],[.699,.249,.221,2.392,.793],
     [.715,.26,.241,2.405,1.239],[.751,.267,.251,2.412,1.662],
     [.809,.294,.251,2.423,1.921],[.867,.303,.238,2.427,1.942],
     [.918,.278,.197,2.419,1.911],[.958,.263,.163,2.406,1.689],
     [1.006,.218,.142,2.372,1.554],[1.055,.142,.074,2.318,1.392]]
   // Notched nostrils formed in the skin itself. The shallow outer swell,
   // brighter rubbed rim and shaded concavity turn continuously to the lip.
   const profile=lip.slice(0,9)
   for(let j=9;j<lip.length-1;j++){
     const n=detail?6:near?4:1
     for(let i=0;i<n;i++)profile.push(between(lip,j+i/n))
   }
   profile.push(lip.at(-1))
   strip(detail?94:near?62:12,profile.length-1,(a,f,i)=>{
     const [y,w,r,z,tone]=profile[i],u=sin(a),v=cos(a)
     const Y=.009*u+y+.051*u*u+.006*cos(3*a)
     const A=.296*(Math.min(a,tau-a)-.816)-.173*(Y-.947),B=Y-.936
     const d=hypot(A*.966+.153*B,B*.893)
     const dome=exp(-((d/.109)**2)),rim=exp(-(((d-.064)/.027)**2))
     const well=exp(-((d/.044)**4))
     const lift=.098*dome+.031*rim-.111*well
     return [cx+(w+lift*.622)*u,Y+.241*lift,z+(r+lift*.97)*v,(tone+.198*rim)*(.772+.216*v)*(1-.957*well)]
   })
   if(!near)return
   for(let s of sides){
     loft([[cx+s*.213,.797,2.519,.009],[cx+s*.27,.839,2.442,.052],
       [cx+s*.295,.866,2.357,.068],[cx+s*.299,.827,2.28,.053],
       [cx+s*.281,.743,2.261,.032],[cx+s*.219,.633,2.302,.011]],X,1.283,12)
     loft([[cx+s*.243,.693,2.453,.011],[cx+s*.291,.791,2.409,.029],
       [cx+s*.321,.811,2.344,.037],[cx+s*.316,.754,2.311,.029],
       [cx+s*.284,.663,2.322,.006]],X,.367,9)
   }
 }
 function ground(){
    // The low end meets the northern park lane on its own, slightly
    // oblique datum. The common sett shader carries the four hoof prints.
    const points=[],uv=[],indices=[],colors=[]
    const stages=[],stone=cobbles(k,k.shared.wallDistrict??={})
    const [L,R]=bullLimits(-10.8)
    const n=near?21:3,m=near?6:1
    for(let j=0;j<=m;j++){
       const t=j/m
       stages.push([-10.8,-7.803+t*(L+7.803),6.205+t*(R-6.205),1-t])
    }
    for(let [z,l,r] of bullPave)if(z> -10.8)stages.push([z,l,r,0])
    for(let j=0;j<stages.length;j++){
       const [z,l,r,p]=stages[j]
       const point=(i,h)=>{
          const x=l-.038+(r-l+.076)*i/n,v=z+(bullToe(x)-z)*p
          points.push(x,h??bullRise(v,x),v);uv.push(600+v,x);colors.push(1,1,1)
       }
       for(let i=0;i<=n;i++){
          const a=points.length/3,b=a-n-3
          point(i)
          if(i&&j)indices.push(b-1,a-1,a,b-1,a,b)
       }
       const b=points.length/3
       point(0,-.185);point(n,-.185)
       if(j){
          const a=b-n-3,c=b-n-1,d=a-n-1
          indices.push(a,b,c,a,c,d,a+1,b-1,b+1,a+1,a-1,b-1)
       }
    }
    mesh(points,uv,colors,indices,stone)
 }
 function squareVisitors({line,watch,talk}){
    // The queue hugs the wide west margin. Both curb returns and the
    // direct axis to the park are left open.
    line(-3.008,5.793,-2.931,7.165,7,1.238,.718)
    watch(-1.894,5.631,.76,5.301,'photo',-.017)
    watch(2.214,3.589,.684,4.711,'view',-.026)
    watch(2.517,.629,-.102,2.102,'pair',-.092)
    watch(-1.692,-3.489,.758,2.275,'photo',-.105)
    watch(1.239,-3.262,1.292,2.531,'pair',-.041)
    talk(2.589,-6.404,2.501,3)
    talk(-3.518,-8.019,-1.177,2)
    watch(.259,-9.274,.833,.791,'phone')
 }
 if(near&&k.parent!==k.scene&&k.parent?.userData)(k.parent.userData.parties??=[]).push(['park',squareVisitors])
 stage(k,ground)
 group(bullX,.016,bullZ,0,()=>{
    k.frame().scale(new V(1,1,lengthScale))
    if(near)stage(k,mantle,legs,head)
    else{mantle();legs();head()}
 })
}
function morganSteps(x,z){
 const a=atan2(-5.677,-7.27),u=x+23.145,v=z+38.3285
 const lateral=u*cos(a)-v*sin(a),out=u*sin(a)+v*cos(a)
 if(abs(lateral)<=2.715&&out>.004&&out<2.234)return .172*Math.min(5,1+Math.floor((2.234-out)/.417))
}
function oneSteps(x,z){
 const out=-z-52.762
 if(abs(x+4.01)<2.657&&out>0&&out<1.68)return .174*Math.min(3,1+Math.floor((1.68-out)/.403))
}
// Cart coordinates are in the survey frame. Set the wheels back from
// the south kerb, away from the Nassau and New Street crossings.
// CityVendors supplies visible-only collisions and the people at the carts.
window.WallStalls=[
 [238.032,1876.362,pi-.149,0,0,37],
 [210.478,1872.184,pi-.142,6,0,52],
 [172.736,1869.067,pi-.039,1,0,98],
 // East side of the plaza, set back from the entrance route between
 // the South Ferry subway pavilion and the line of terminal bollards.
 [424.274,2502.064,-1.773108,0,41,115]
]
const registry=window.Landmarks||={}
for(let [name,id,north,draw,extra] of [
 ['bull',null,201,bull,{bins:[],lon:-74.013444,lat:40.70555,w:16,depth:26,h:3.42,phased:true,phaseMid:true,walk:bullWalk,walls:[
   [[-.363,1.109],[.972,1.078],[1.222,1.466],[1.341,3.614],[1.887,4.958],[1.321,5.457],
    [.788,5.68],[.285,5.411],[-.356,4.971],[-.254,4.678],[-.903,4.447],[-.96,4.031],[-.433,3.387]]
 ]}],
 ['oneWall','1000815',31.72,oneWall,{phased:true,walls:[rect(-16.88,27.35,4.49,48.53)],walk:oneSteps}],
 ['bankers','1001025',37.04,bankers,{phased:true}],
 ['fortyWall','1001018',38.2,forty],
 ['morgan','1078988',24.8,morgan,{walk:morganSteps}],
 ['trinity','1001028',-58.25,church,{ignoreBins:['1001028'],walls:churchWalls,walk:churchStep,block:churchBlock,maskTree:(x,z)=>x>66&&x<142&&z>1794&&z<1898,nearRange:105,
   phased:true,phaseMid:true,phaseFar:true,prepareView:(g,e,s)=>window.TrinityNave?.prepareView?.(g,e,s)
 }],
 ['nyse','1078981',-63.8,stock,{phased:true,phaseMid:true,phaseFar:true,
   init(k,b){marketAnchor={x:b.x,z:b.z,c:cos(b.ry),s:sin(b.ry)}
     if(window.WallExchange?.build){window.WallExchange.init(k,b);this.ignoreBins=['1078981']}
   },
   walk:(x,z,y)=>window.WallExchange?.walk?.(x,z,y),
   block:(x,z,y)=>curbBlocked(x,z)||window.WallExchange?.block?.(x,z,y),
   prepareView:(g,e,s)=>window.WallExchange?.prepareView?.(g,e,s)
 }],
 ['exchange','1078982',-63.8,annex],
 ['federalHall','1001020',36.5,federal,{phased:true,phaseMid:true,phaseFar:true,ignoreBins:['1001020'],walls:hallWalls,walk:hallWalk,block:(x,z)=>window.FederalRotunda?.block(x,z)??(abs(x)<14.19&&z> -22.43&&z<16.95)}]
]){
 registry[name]={bins:[id],north,...extra,build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>draw(k,b,lod))}}
}
})()
