// Park Avenue spine, 54th to 42nd. Survey frames and grade notes in research/parkAvenue.md.
;(()=>{
'use strict'
const {abs,atan2,cos,sin,min,max,hypot,round,ceil,floor,PI}=Math,Q=PI/2,S=[-1,1]
const ebony=0x252623,bronze=0x53402e,tin=0x899493,brass=0xaa844d,gold=0xd3ab62,pale=0xe1d5bf,stone=0xcabda8,
      gray=0x91887d,taupe=0xaa9a88,brown=0x63483b,glass=0x263d43,green=0x3e7267
const rect=(x,z,w,d)=>[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
const L=window.Landmarks||={}
function register(key,bin,lon,lat,w,depth,h,build,override){
 const id=String(bin)
 L[key]={bins:[id],north:28.5987332,w,depth,h,lon,lat,
   build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>build(context(k,b,lod)))},
   ...(override?{ignoreBins:[id],...override}:{})}
}
// Shared with 375 Park. One program handles the five façade families
// with their measured bay counts, without making five 512 × 1024 maps.
function skin(k,type){
 // Keep the offline, shape-only solar builder independent of city shaders.
 return window.CityParkCurtain?.(k,type)||new k.T.MeshLambertMaterial({color:glass})
}
// Fine coursing and a subtle rough pore pattern remain readable in diffuse light.
function cladding(k,kind){
 const r=k.rng(2833+kind),T=k.T
 const map=k.tex(512,512,c=>{
   c.fillStyle=['#948676','#8e5637','#968e80'][kind];c.fillRect(0,0,512,512)
   const height=kind===1?16:kind===2?128:64,width=2*height
   for(let y=0;y<512;y+=height)for(let x=(y/height%2)*(-width/2);x<512;x+=width){
     const light=(kind===1?56:76)+r()*(kind===1?14:6)
     c.fillStyle='hsl('+(kind===1?18+r()*9:32+r()*6)+','+(kind===1?'34':'22')+'%,'+light+'%)'
     c.fillRect(x+1,y+1,width-1.14,height-1.26)
     c.fillStyle='#fff9de54';c.fillRect(x+1,y+1,width-1,1)
   }
   for(let j=0;j<2;j++){
     c.fillStyle=j?'#fffceb2b':'#31292119'
     for(let i=0;i<4707;i++)c.fillRect(r()*512,r()*512,1+r()*2,1+r())
   }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(kind===1?.36:.19)
 return new T.MeshStandardMaterial({map,roughness:.855,bumpMap:map,bumpScale:.032})
}
// One material program for the brushed piers, recessed lights and
// paving. Keep the survey frame through phased builds. Pavement joints
// then meet across the three rectangles of the open Lever court.
function arcade(k,b,kind){
 const T=k.T,tone=[0x9fa3a1,0x785943,0x98a4ac,0xb1afa7,0x534234,0xd9c5ae]
 const m=new T.MeshLambertMaterial({color:tone[kind]})
 m.name=['Lever House · satin steel','270 Park · bronze','Lever House · porch',
         'Lever House · paving','270 Park · reflector field','270 Park · limestone'][kind]
 m.customProgramCacheKey=()=>k.eco?'Park Avenue metal and stone eco':'Park Avenue metal and stone'
 m.onBeforeCompile=s=>{
   s.uniforms.paBuild={value:new T.Vector3(b.x,k.height?.(b.x,b.z)||0,b.z)}
   s.uniforms.paTurn={value:new T.Vector2(cos(b.ry),sin(b.ry))}
   s.uniforms.paFinish={value:kind}
   const u=k.shared.wallScans?.uniforms,grain=!k.eco&&u?.cwMineral
   if(grain)Object.assign(s.uniforms,{paRock:u.cwMineral,paGrain:u.cwMineralReady})
   const v='varying vec3 paMetres;\n'
   s.vertexShader=v+'uniform vec3 paBuild; uniform vec2 paTurn;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     paMetres=(modelMatrix*vec4(position,1.)).xyz-paBuild;
     paMetres.xz=mat2(paTurn.x,paTurn.y,-paTurn.y,paTurn.x)*paMetres.xz;`)
   s.fragmentShader=v+'uniform float paFinish;\n'+(grain?
      '#define PA_STONE\nuniform float paGrain; uniform sampler2D paRock;\n':'')+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 qPA=paMetres;
     vec2 pPA=qPA.xz;
     float pxPA=max(.001,max(fwidth(pPA.x),fwidth(pPA.y)));
     float yPA=max(.001,fwidth(qPA.y));
     if(paFinish<1.5){
       // Oiled bronze and stainless facing share a soft, vertically
       // stretched reflection of the pavement, traffic and opposite wall.
       vec3 V=normalize(vViewPosition)*mat3(viewMatrix);
       vec3 N=normal*mat3(viewMatrix);
       vec3 R=reflect(-V,N);
       vec2 tilt=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y);
       float eye=tilt.y+.026*sin(11.*qPA.y+tilt.x*4.);
       float street=smoothstep(-.27,.02,eye);
       float roof=smoothstep(.13,.33,eye);
       float band=sin(tilt.x*9.+eye*.63)*.32+.13*sin(tilt.x*22.-eye*1.17);
       vec3 env=mix(vec3(.194,.204,.217),vec3(.441,.391,.329),street);
       float lane=1.-smoothstep(.029,.169,abs(eye));
       env=mix(env,vec3(.201,.266,.347),roof)*(.823+band);
       env+=lane*vec3(.32,.301,.242)*(.58+.398*sin(tilt.x*17.21));
       float base=smoothstep(.141,.734,qPA.y)*(1.-smoothstep(3.293,4.176,qPA.y));
       if(paFinish<.5){
          float grain=.758+.198*sin(3.2*tilt.x+.601*eye)+.062*sin(3.206*qPA.y);
          outgoingLight=outgoingLight*.17+env*grain*(.108+.397*base);
          outgoingLight*=.599+.401*smoothstep(.074,.299,qPA.y);
       }else{
          vec2 cut=abs(fract(vec2(qPA.y/3.713,dot(pPA,vec2(.0752,.0855)))+.5)-.5);
          float weld=1.-.261*(1.-smoothstep(.0,.0026+.17*yPA,cut.x))*min(1.,.021/yPA);
          float head=.398+.602*smoothstep(.04,1.522,qPA.y);
          outgoingLight=(.697*outgoingLight+env*vec3(.349,.238,.173)*(1.-.55*roof))*weld*head;
       }
     }else if(paFinish<2.5||paFinish>3.5&&paFinish<4.5){
       bool warm=paFinish>3.5;
       vec2 grid=warm?vec2(.688,.688):vec2(3.43,3.69);
       vec2 hub=warm?vec2(.0):vec2(-13.,-27.);
       vec2 uv=(pPA-hub)/grid;
       if(warm)uv.x+=mod(floor(uv.y+.5),2.)*.5;
       vec2 point=(fract(uv+.5)-.5)*grid;
       vec2 d=abs(point);
       float r=length(d);
       float width=warm?.289:.121;
       float lip=1.-smoothstep(width-pxPA,width+pxPA,r);
       float bezel=1.-smoothstep(width*.81-pxPA,width*.81+pxPA,r);
       float core=1.-smoothstep(width*.556-pxPA,width*.59+pxPA,r);
       float fade=1.-smoothstep(.26,.77,pxPA/grid.x);
       vec3 field=warm?outgoingLight*.613+vec3(.024,.017,.012):outgoingLight*.68+vec3(.103,.129,.162);
       vec2 seam=abs(fract((pPA-hub)/grid)-.5)*grid;
       float joint=1.-smoothstep(.001,.006+pxPA,min(seam.x,seam.y));
       field*=1.-.32*joint*min(1.,.014/pxPA);
       vec3 ring=mix(field,vec3(.306,.356,.413),lip);
       ring=mix(ring,vec3(.033,.022,.016),bezel);
       vec3 reflected=vec3(.508,.372,.226)*smoothstep(.0,.534,r/width);
       ring=mix(ring,warm?reflected:vec3(.944,.897,.818),core);
       float center=1.-smoothstep(.029-pxPA,.047+pxPA,r);
       ring+=center*vec3(.873,.733,.583);
       if(warm){
         // The perforated bronze soffit is dark around the projecting
         // skirt. The interior baffles receive warmer reflected light.
         float radius=.294;
         float mouth=1.-smoothstep(.013,.042+pxPA*.517,abs(r-radius));
         float p=1.-smoothstep(.22,.58,pxPA);
         float top=smoothstep(-.276,.276,point.y-.65*point.x);
         float throat=.17+.83*smoothstep(.133,.287,r);
         float cove=1.-smoothstep(.0,2.2,length(max(abs(pPA-vec2(1.,0.))-vec2(47.,18.),vec2(.0))));
         vec3 bronze=vec3(.044,.027,.017)*throat+vec3(.261,.189,.113)*mouth*(.21+.79*top);
         bronze+=vec3(.205,.141,.09)*cove*core*.473;
         outgoingLight=mix(vec3(.037,.026,.021)+cove*vec3(.029,.02,.012),bronze,p)+.054*field;
       }else outgoingLight=mix(field,ring,fade);
     }else{
       bool west=paFinish>4.5;
       vec2 stepPA=west?vec2(1.219,1.219):vec2(1.292,1.037);
       vec3 plane=normal*mat3(viewMatrix);
       vec2 metric=abs(plane.y)>.53?pPA:abs(plane.x)>.68?qPA.zy:qPA.xy;
       vec2 chart=(metric-vec2(15.95,-2.12))/stepPA;
       vec2 joint=(.5-abs(fract(chart)-.5))*stepPA;
       vec2 edge=abs(fract(chart/8.+.5)-.5);
       float strip=1.-smoothstep(.113,.117+pxPA*.074,min(edge.x,edge.y));
       float crack=1.-smoothstep(.001,.007+pxPA*.59,min(joint.x,joint.y));
       float tileSeed=fract(dot(floor(chart),vec2(.537,.842)));
       float stain=.0,noise=.0;
       #ifdef PA_STONE
       if(paGrain>.5){
         vec4 chip=texture2D(paRock,metric*1.114);
         vec4 runoff=texture2D(paRock,mat2(.141,.064,-.064,.141)*metric);
         noise=dot(chip.rgb,vec3(.299,.587,.114))-.5;
         stain=runoff.a-.5;
       }
       #endif
       float finish=west?.843:mix(.38,1.,strip);
       finish*=1.+.093*(tileSeed-.5)+.612*noise+.534*stain;
       finish*=1.-.583*crack*min(1.,.012/pxPA);
       if(!west){
          vec2 toe=max(edge*(8.*stepPA)-vec2(.314,.376),vec2(.0));
          float contact=min(length(toe),abs(pPA.x-9.92)+max(.0,abs(pPA.y+15.18)-12.59));
          finish*=.519+.281*smoothstep(.0,.221,contact)+.2*smoothstep(.0,1.21,contact);
       }
       outgoingLight*=max(.06,finish);
       if(west){
          float covered=1.-smoothstep(.0,2.88,length(max(abs(pPA-vec2(1.,0.))-vec2(40.,13.),vec2(.0))));
          outgoingLight+=mix(vec3(.036,.036,.034),vec3(.308,.205,.119),covered)*finish;
       }else outgoingLight+=vec3(.013,.018,.023)*finish;
     }
     #include <opaque_fragment>`)
 }
 return m
}
function context(k,b,lod){
 const {T,box:B,group:G,plane:P,rod:R,sphere:F}=k,near=lod===0,mid=lod<2
 const cache=k.shared.parkAvenue||={},rng=k.rng(+b.id||872367)
 const glow=cache.glow||=new T.MeshBasicMaterial({color:0xffebbf})
 const M=new T.Matrix4(),u=new T.PlaneGeometry()
 const grade=(x,z)=>k.height?k.height(b.x+x*cos(b.ry)+z*sin(b.ry),b.z+z*cos(b.ry)-x*sin(b.ry))-k.height(b.x,b.z):0
 function ring(poly,fn){
   for(let i=0;i<poly.length;i++){
     const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length]
     G((x+X)/2,0,(z+Z)/2,atan2(z-Z,X-x),()=>fn(hypot(X-x,Z-z),i))
   }
 }
 function face(x,y,z,w,h,type,n,f){
   const a=u.attributes.uv
   for(let i=0;i<4;i++)a.setXY(i,i%2?n/8:0,i>1?0:f/8)
   k.add(u,cache[type]||=skin(k,type),M.makeScale(w,h,1).setPosition(x,y,z))
 }
 function tier(x,z,w,d,lo,hi,type,step,levels,edge=stone,pier=.18){
   B(x,(lo+hi)/2,z,w-.13,hi-lo,d-.13,edge)
   ring(rect(x,z,w,d),W=>{
     const n=max(1,round(W/step)),s=W/n
     face(0,(lo+hi)/2,0,W,hi-lo,type,n,levels)
     B(0,hi-.07,0,W+.09,.17,.21,edge)
     if(!mid)return
     if(type===0||type===1||type===4)for(let j=0;j<n;j+=near?1:4)B(-W/2+j*s,(hi+lo)/2,.061,pier,hi-lo,.145,edge)
     if(near&&type===0)for(let i=0;i<levels;i++)B(0,lo+(.21+i)*(hi-lo)/levels,.027,W,.059,.079,tin)
   })
 }
 // Shared canvas signs are batched by message, not instantiated for each storefront.
 function sign(text,x,y,z,w,h,color='#ead9ae',bg='#302a24',font='600 66px Georgia'){
   const mat=cache[text+w/h]||=new T.MeshStandardMaterial({map:k.tex(1024,96,c=>{
     c.fillStyle=bg;c.fillRect(0,0,1024,96)
     c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font=font;c.translate(512,52);c.scale(min(2.88,934/c.measureText(text).width),1);c.fillText(text,0,0)
   },true)})
   k.add(new T.PlaneGeometry(w,h),mat,M.makeTranslation(x,y,z))
 }
 function arch(x,y,z,r,d,hue,N=18,depth=.25,stretch=1){
   for(let i=0;i<N;i++){
      const a=PI*(i+.5)/N,dX=-sin(a),dY=cos(a)*stretch
      B(x+r*cos(a),y+r*sin(a)*stretch,z,2*(r+d*.48)*sin(PI/(2*N))*hypot(dX,dY),d,depth,hue,0,0,atan2(dY,dX))
   }
 }
 function shade(x,y,z,w,h,depth,tint){
   B(x,y,z+depth*.5,w,h,depth,tint)
   if(!mid)return
   B(x,y+h*.5,z+depth*.54,w+.14,.067,depth*1.06,brass)
   B(x,y-h*.5,z+depth*.54,w+.127,.041,depth*1.05,brass)
   if(near)for(let i=-2;i<=2;i++)B(x+i*w*.181,y-h*.5-.048,z+depth*.49,.12,.043,depth*.814,glow)
 }
 function lobby(w,h,style,door=false,n=round(w/1.83),base=2){
   const metal=style===1?tin:bronze
   B(0,(h-base)/2,-.198,w,h+base,.387,glass)
   if(!mid)return
   if(near&&window.CityOfficePane)window.CityOfficePane(k)(0,h/2,.01,w,h,min(w,12),min(h,8),0,floor(rng()*119),style)
   for(let i=0;i<=n;i++)B((i/n-.5)*w,h/2-.113,.063,.082,h+.33,.134,metal)
   B(0,.105,.094,w,.22,.18,metal)
   B(0,2.927,.079,w,.118,.18,metal)
   if(door){
     B(0,2.96,.423,2.556,.194,1.493,metal)
     for(let s of S){
       B(s*1.124,1.459,.354,.133,2.922,.802,metal)
       B(s*.02,1.433,.596,.054,2.76,.066,metal)
       if(near){
         B(s*.127,1.155,.673,.034,.689,.044,brass)
         for(let y of [.891,1.399])B(s*.127,y,.628,.034,.044,.094,brass)
       }
     }
   }
 }
 function panel(x,y,z,w,h,col,trim=stone){
   B(x,y,z,w,h,.124,col)
   if(!mid)return
   for(let s of S){
     B(x+s*w*.5,y,z+.08,.122,h,.172,trim)
     B(x,y+s*h*.5,z+.088,w+.16,.112,.18,trim)
   }
   if(near){
     B(x,y,z+.085,.078,h,.086,ebony)
     B(x,y+h*.201,z+.092,w,.092,.09,ebony)
   }
 }
 function steps(x,y,z,w,d,n,h=.151){
   for(let i=0;i<n;i++)B(x,y-i*h-.96,z+(i+.5)*d,w,1.92,d+.001,i%2?taupe:stone)
 }
 function grate(x,y,z,w,h,n,mat){
   B(x,y,z,w,h,.076,ebony)
   if(near)for(let i=0;i<n;i++)B(x+((i+.5)/n-.5)*w,y,z+.071,.062,h,.087,mat)
 }
 const finish=(base,n=0)=>near?(cache['surface'+n]||=cladding(k,n)):base
 return {k,T,b,B,G,finish,P,R,F,M,near,mid,cache,rng,glow,grade,ring,face,tier,sign,arch,shade,lobby,panel,steps,grate}
}

// One folded cloth sheet serves the flagstaff at 375 and the three
// staffs on the Park Avenue apron. Flanking pennants use plain blue
// cloth since their distant embroidery cannot be read in the survey.
window.CityParkFlag=function(k,x,y,z,w,mode,angle){
 const T=k.T,cloth=k.shared.parkCloth||=new T.MeshStandardMaterial({
   side:T.DoubleSide,roughness:.918,emissive:0x0b0b0b,map:k.tex(304,480,c=>{
     for(let j=0;j<13;j++){
       c.fillStyle=j%2?'#f5f0e8':'#af2229'
       c.fillRect(0,j*160/13,304,160/13+1)
     }
     c.fillStyle='#14284e';c.fillRect(0,0,121.6,86.2)
     c.fillStyle='#f4f1e6'
     for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
       c.beginPath()
       c.arc(10.17+20.3*i+(j%2)*10.15,8.3+j*8.7,2.37,0,PI*2)
       c.fill()
     }
     c.fillStyle='#143566';c.fillRect(0,160,304,160)
     c.fillStyle='#3367a9';c.fillRect(0,320,304,160)
     c.fillStyle='#f4e7d9';c.fillRect(0,0,4,480)
   })
 })
 const sheet=new T.PlaneGeometry(1,1,15,5),{position,uv}=sheet.attributes
 for(let j=0;j<position.count;j++){
   const u=uv.getX(j),v=1-uv.getY(j),phase=u*11.82+v*1.83+.838*mode
   position.setXYZ(j,u*w,-w*(v*.532+u*(.146-.026*sin(phase))),w*u*(.077*sin(phase)+.021*cos(phase*2.471)))
   uv.setY(j,1-(mode+.018+.964*v)/3)
 }
 sheet.computeVertexNormals()
 k.add(sheet,cloth,new T.Matrix4().makeRotationY(angle).setPosition(x,y,z))
}

// Suspension over an open court, short end of slab toward Park.
const leverPosts=[],leverWalls=[rect(-9.65,-15.2,39.1,25.2),rect(20.62,24.04,4.11,7.87)]
for(let x of [-13,-5.3,5.21,15.95,26.24])for(let z of [-27.4,-19.52,-10.98,-2.12,7.32,17.36,26.84]){
  if((x<11&&z<0)||(x>0&&x<10&&z>0&&z<20))continue
  leverPosts.push([x,z]);leverWalls.push(rect(x,z,.59,.75))
}
for(let x of [1.6,10])leverWalls.push(rect(x,8,6.5,10.8))
function foliage(k,cache){
 const {T}=k,rng=k.rng(66772)
 const leaf=cache.leaf||=k.shared.seagram?.leaf||new T.MeshStandardMaterial({alphaTest:.4,side:T.DoubleSide,map:k.tex(192,192,c=>{
          for(let a=0;a<1650;a++){
            const t=rng()*PI*2,d=91*Math.sqrt(rng()),v=96+sin(t)*d
            c.fillStyle='hsl('+(73+rng()*26)+',42%,'+(16+.12*(190-v)+rng()*19)+'%)'
            c.beginPath();c.ellipse(96+cos(t)*d,v,3+rng()*3,1+rng()*2,t,0,PI*2);c.fill()
          }
       })})
 return leaf
}
function lever({k,b,T,B,G,R,F,P,M,near,mid,cache,rng,glow,ring,face,tier,sign,lobby}){
 const steel=mid?(cache.steel||=arcade(k,b,0)):tin
 tier(1.61,-10.2,54.8,16.15,9.25,82.48,0,1.48,19,steel,.076)
 B(-20.41,50.57,-18.293,10.44,82.34,.522,0x5a615e)
 B(1.61,88.031,-10.2,54.79,11.103,16.16,0x364b51)
 ring(rect(1.61,-10.2,54.82,16.19),W=>{
   B(0,93.582,.053,W,.167,.244,tin)
   if(mid){
     for(let j=0;j<round(W/1.48);j++)B(.5*W-j*W/round(W/1.48),88.04,.033,.074,11.042,.073,tin)
     for(let j=0;j<29;j++)B(0,82.713+.363*j,.044,W,.096,.109,0x70827e)
   }
 })
 const outer=[[-17.44,30.27],[29.03,30.27],[29.03,-30.15],[-29.12,-30.15],[-29.12,1.572],[-17.44,1.572]]
 for(let p of [outer,rect(5.28,7.861,20.42,18.267).reverse()])ring(p,W=>{
   face(0,6.768,0,W,4.983,0,round(W/1.45),1)
   for(let y of [4.337,9.205])B(0,y,.019,W,.211,.184,steel)
   if(mid)for(let i=0,n=round(W/1.45);i<n;i++)B((.5-i/n)*W,6.78,.058,.082,4.91,.113,steel)
 })
 const blocks=[[-29.12,29.03,-30.15,-1.272],[-29.12,-4.93,-1.272,1.572],[-17.44,-4.93,1.572,16.995],[15.49,29.03,-1.272,16.995],[-17.44,29.03,16.995,30.27]]
 for(let [x,X,z,Z] of blocks){
   B((x+X)/2,6.825,(z+Z)/2,X-x-.031,4.78,Z-z-.03,0x5c635b)
   const soffit=mid?(cache.porcelain||=arcade(k,b,2)):0xbbbcb8
   B((x+X)/2,4.302,(z+Z)/2,X-x-.021,.21,Z-z-.021,soffit)
 }
 B(near?-13.84:-9.65,1.75,-15.2,near?30.71:39.09,5.05,25.18,0x29302f)
 B(20.62,1.71,24.04,4.11,5.06,7.87,0x232827)
 if(!mid)return
 B(22.688,1.251,24.13,.067,2.56,2.427,steel)
 // Recessed service pair in dark stone at the 53rd Street end. The
 // stainless opening is intentionally subordinate to the glazed lobby.
 if(near){
   const nero=cache.champlain||=new T.MeshStandardMaterial({
     roughness:.353,metalness:.156,emissive:0x161d1e,map:k.tex(256,512,c=>{
       c.fillStyle='#475250';c.fillRect(0,0,256,512)
       let r=k.rng(1035732)
       for(let i=0;i<427;i++){
         let x=r()*288-25,y=r()*512
         c.strokeStyle=i%3?'#191a1a44':'#bdc3ae5b'
         c.lineWidth=.42+r()*.56;c.beginPath();c.moveTo(x,y)
         for(let j=0;j<7;j++)c.lineTo(x+=8*r()-2,y-=7*r())
         c.stroke()
       }
     })
   })
   ring(rect(20.62,24.04,4.12,7.881),W=>{
     const n=round(W/1.062)
     for(let j=0;j<n;j++)P(W*((j+.5)/n-.5),2.121,.008,W/n-.014,4.174,nero)
     B(0,.279,.026,W,.312,.063,steel)
   })
   B(22.738,1.347,24.13,.054,2.442,.047,ebony)
   for(let s of S)B(22.799,1.167,24.13+s*.115,.088,.531,.039,steel)
 }
 for(let [x,z] of leverPosts){
   B(x,1.909,z,.592,4.605,.756,steel)
   if(near){
     for(let s of S)B(x+s*.296,2.05,z-.268,.032,4.195,.025,ebony)
     B(x,.136,z,.622,.071,.799,ebony)
     B(x,4.133,z,.627,.041,.791,ebony)
   }
 }
 // Lever Club on the podium. Keep a rail around the court opening.
 const leaf=foliage(k,cache)
 for(let p of [outer,rect(5.28,7.861,20.42,18.267).reverse()])ring(p,W=>{
   B(0,9.334,-.176,W,.302,.421,tin)
   B(0,10.434,-.198,W,.074,.079,steel)
   for(let j=0,n=ceil(W/(near?1.733:4.02));j<=n;j++)
     B((j/n-.5)*(W-.24),9.933,-.198,.049,1.037,.048,steel)
 })
 for(let [x,z,angle,n] of [[5.808,28.696,0,10],[27.17,10.05,Q,8],[-15.472,15.48,Q,5],[.91,-28.19,0,10]]){
   G(x,9.21,z,angle,()=>{
     for(let j=0;j<n;j++){
       const u=(j+.5-n*.5)*4.199
       B(u,.369,0,4.143,.735,1.292,0x777e79)
       B(u,.723,0,4.211,.074,1.329,tin)
       B(u,.771,0,4.016,.091,1.107,0x394b22)
       for(let i=0;i<(near?11:4);i++)
         P(u+3.561*(rng()-.5),.966+rng()*.198,.661*(rng()-.5),1.684,1.609,leaf,rng()*PI,.284-rng()*.521,.741*(rng()-.5))
       if(j%2)continue
       const h=2.279+rng()*1.372
       B(u,h*.49+.344,0,.103,h-.634,.127,0x695643)
       for(let i=0;i<(near?7:4);i++){
         let a=i*2.389,u1=u+.852*sin(a),v=.782*cos(a),y=h-.863+.212*i
         if(near)R(u,1.68+.147*i,0,u1,y,v,.041,brown,4)
         for(let j=0;j<3;j++)P(u1,y+.494,v,1.927,2.48,leaf,a+2.12*j,.641*(rng()-.5),rng()-.5)
       }
     }
   })
 }
 if(!near){
   G(9.92,0,-15.18,Q,()=>lobby(25.12,4.164,1,true,16))
   G(.244,0,-2.571,0,()=>lobby(19.16,4.18,1,false))
   G(-1.242,0,-27.844,PI,()=>lobby(21.941,4.18,1,false))
   return
 }
 // True three-sided display lobby seen through the clear plate glass.
 // The dark service core, seats and desk remain behind the fixed doors.
 const clear=cache.leverGlass||=window.CityParkLobby?.(k,true)||new T.MeshBasicMaterial({transparent:true,opacity:.23})
 function windowRow(w,n){
   P(0,2.115,0,w,4.151,clear)
   for(let i=0;i<=n;i++)B(w*(i/n-.5),2.152,.011,.061,4.097,.112,steel)
   for(let h of [.167,4.113])B(0,h,.011,w,.091,.141,steel)
 }
 G(9.92,0,-15.18,Q,()=>{
   windowRow(25.12,16)
   for(let x of [-6.28,6.28])B(x,2.091,.048,.621,4.189,.417,steel)
   for(let x of [-3.14,0,3.14]){
     B(x,2.991,.149,3.137,.118,.351,steel)
     for(let s of S){
       B(x+s*1.473,1.56,.175,.096,2.849,.256,steel)
       B(x+s*.135,1.251,.198,.038,.793,.061,steel)
       B(x+s*.721,.303,.058,1.371,.257,.093,tin)
     }
   }
   const cut=cache.leverLetters||=new T.MeshStandardMaterial({alphaTest:.45,side:T.DoubleSide,map:k.tex(768,96,c=>{
     c.fillStyle='#171d1d';c.textAlign='center';c.textBaseline='middle';c.font='58px Georgia'
     c.fillText('L E V E R    H O U S E',384,49,708)
   })})
   P(0,3.513,.121,6.727,.831,cut)
 })
 G(5.719,0,-2.571,0,()=>windowRow(8.407,5))
 G(5.719,0,-27.844,PI,()=>windowRow(8.407,5))
 B(5.741,.024,-15.18,8.546,.204,25.161,0xaaa393)
 for(let i=-7;i<=7;i++){
   const z=-15.18+i*1.674
   B(1.557,2.114,z,.067,4.117,1.662,abs(i)<2?0x9d7350:0x3b4241)
   B(1.616,2.114,z+.803,.086,4.118,.029,steel)
   if(i%2)B(5.741,4.158,z,6.118,.085,.107,glow)
 }
 B(4.666,.671,-15.18,.927,1.07,6.422,0x654830)
 B(4.666,1.245,-15.18,1.11,.086,6.636,0xd6c9ac)
 B(5.15,.309,-15.18,.043,.133,6.425,glow)
 for(let s of S){
   B(3.32,.437,-15.18+8.17*s,1.044,.558,4.197,ebony)
   B(2.893,.733,-15.18+8.17*s,.218,.816,4.197,0x41362a)
   B(5.281,.335,-15.18+8.17*s,1.284,.465,2.098,brown)
   B(5.281,.601,-15.18+8.17*s,1.369,.083,2.242,stone)
 }
 for(let j=-2;j<=2;j++){
   let x=4.96+6.71*j
   B(x,10.027,23.644,1.024,.092,2.458,brown)
   B(x,9.639,23.644,.362,.745,1.684,tin)
   for(let s of S)for(let t of S){
     B(x+s*.937,9.717,23.644+t*.651,.574,.124,.587,pale)
     B(x+s*1.227,9.991,23.644+t*.651,.095,.661,.587,brown)
     B(x+s*.937,9.481,23.644+t*.651,.407,.441,.353,gray)
   }
 }
 // Both surfaces use the same local joint grid, down to the milled groove.
 const apron=cache.apron||=arcade(k,b,3)
 for(let [x,X,z,Z] of [[-17.38,28.89,-2.49,30.22],[10.01,28.89,-30.12,-2.49]]){
   B((x+X)/2,.048,(z+Z)/2,X-x,.156,Z-z,apron)
 }
 const courtyard=[],sprig=new T.PlaneGeometry(.931,1.106)
 for(let x of [1.6,10]){
   B(x,.251,8,6.517,.325,10.144,0xaaafa2)
   B(x,.431,8,6.25,.106,9.88,0x38522f)
   for(let j of S){
     B(x, .563,8+j*5.141,6.591,.233,.623,pale)
     for(let i=0;i<84;i++){
       M.makeRotationFromEuler(new T.Euler(rng()-.6,rng()*PI,rng()-.5,'YXZ'))
       k.add(sprig,leaf,M.setPosition(x+rng()*5.71-2.85,.532+rng()*.37,8+4.1*j+(rng()-.5)*.92))
     }
   }
   for(let j of S){
     let z=8+j*2.185
     courtyard.push([x,.416,z,7.19+rng()*1.144,2.357+.297*rng(),.236,3,2*PI*rng()])
   }
 }
 k.world?.motion?.t?.planted?.(courtyard,{name:'Lever House · court'})
}
register('lever',1035732,-73.97291089626,40.75960037998,59,61,94,lever,{walls:leverWalls,walk(x,z){
 if(x<=28.91&&x> -17.38&&z<=30.22&&z> -30.1&&(x>10||z> -2.49))return .126
}})

function racquet({k,T,M,cache,finish,B,G,R,P,F,near,mid,ring,grade,lobby,arch,panel,shade,sign,grate}){
 const brick=near?(cache.mead||=cladding(k,0)):0xbfaa8f
 const windows=mid&&(cache.racquetSash||=(()=>{
   const mat=new T.MeshStandardMaterial({map:k.tex(192,256,c=>{
     const g=c.createLinearGradient(0,0,0,256)
     g.addColorStop(0,'#253338');g.addColorStop(.31,'#7b8b89');g.addColorStop(.34,'#5c6565');g.addColorStop(1,'#293331')
     c.fillStyle=g;c.fillRect(0,0,192,256)
     c.fillStyle='#ad956731';c.fillRect(4,3,184,49)
     c.fillStyle='#2f261f';for(let i=0;i<4;i++)c.fillRect(i*64,0,4,256)
     for(let i=0;i<5;i++)c.fillRect(0,i*64,192,4)
   }),roughness:.335})
   return window.CityTowerGlazing?.(k,mat,[1,1,.462,.461],[.199,.224,.244,.251],2)||mat
 })())
 const flag=mid&&(cache.racquetFlag||=new T.MeshStandardMaterial({side:T.DoubleSide,map:k.tex(192,256,c=>{
   c.fillStyle='#16355c';c.fillRect(0,0,192,256);c.fillStyle='#ac302b';c.fillRect(0,128,192,128)
   c.strokeStyle='#f5ebd9';c.lineWidth=4;c.beginPath();c.arc(96,128,36,0,2*PI);c.stroke()
 })}))
 B(0,2.125,0,30.88,7.26,62,stone)
 B(0,17.716,0,30.814,23.96,61.937,brick)
 B(-1.566,31.179,0,24.42,3.19,57.2,0x817567)
 B(-2.266,33.25,0,20.03,1.18,55.24,0x535656)
 ring(rect(0,0,30.89,62.05),(W,i)=>{
   let n=i%2?11:5,s=W/n
   for(let [y,h,d,c] of [[5.77,.341,.664,pale],[17.62,.377,.765,stone],[26.59,.422,.55,stone],[29.86,.566,1.67,stone]])B(0,y,-.017,W+.23,h,d,c)
   if(!mid){
     for(let j=0;j<n;j++){
       const x=(j+.5)*s-W/2
       P(x,2.6,.136,3.24,4.415,glass)
       P(x,9.426,.139,3.051,4.38,glass)
       P(x,14.788,.146,2.073,2.14,glass)
     }
     return
   }
   if(near)for(let j=0;j<12;j++)B(0,.266+j*.462,.026,W,.427,.072,0xc6b79f)
   if(near)for(let p of S)for(let j=0;j<19;j++)B((W/2-.438)*p,6.402+j*.589,.114,j%2?.82:1.144,.57,.25,stone)
   for(let j=0;j<n;j++)G((j+.5)*s-W/2,0,0,0,()=>{
     let D=i===1&&j===5,log=i===1&&abs(j-5)<=1,x=(j+.5)*s-W/2
     let y=i===1?grade(15.4,-x):i===3?grade(-15.4,x):grade(i===0?x:-x,i===0?31:-31)
     if(near||D)G(0,y,.103,0,()=>lobby(D?3.458:3.22,4.686-y,2,D,4))
     else B(0,2.293,.128,3.22,4.948,.082,glass)
     B(0,4.963,.162,3.653,.241,.382,pale)
     if((i===1&&abs(j-5)>1)||(i===2&&j<3)){
       const blue=0x112644
       B(0,3.759,1.086,s-.093,.084,2.067,blue,0,.313)
       B(0,3.298,2.06,s-.087,.357,.078,blue)
       if(near)for(let side of S)R(side*(s/2-.136),3.327,2.009,side*(s/2-.136),3.327,.093,.032,ebony,4)
     }
     if(log){
       B(0,9.26,.038,s-.146,6.188,.251,0x483b32)
       k.add(new T.CircleGeometry(2.707,23,0,PI),0x2c241e,M.makeTranslation(0,12.153,.163))
       P(0,12.817,.194,2.855,1.249,windows)
       panel(0,9.42,.217,2.96,5.379,glass,brown)
       P(0,9.42,.288,2.842,5.186,windows)
       for(let side of S)B(side*(s*.5-.311),9.163,.419,.59,6.21,.819,stone)
       arch(0,12.191,.492,2.788,.678,pale,18,.939)
       B(0,7.052,.847,s,.201,.323,pale)
       for(let a=-5;a<=5;a++)B(a*.394,6.616,.833,.148,.795,.142,stone)
     }else{
       panel(0,9.366,.061,3.123,4.521,glass,pale)
       panel(0,14.772,.062,2.114,2.17,glass,stone)
       P(0,9.366,.133,2.991,4.351,windows)
       P(0,14.772,.134,1.987,2.032,windows)
       if(near)for(let side of S)for(let a=0;a<9;a++)B(side*1.723,7.37+.494*a,.218,a%2?.348:.548,.459,.418,stone)
       B(0,11.739,.289,4.046,.377,.598,stone)
     }
     if(i%2){
       arch(0,22.793,.126,2.424,.421,pale,near?17:9,.185)
       B(2.432,20.276,.114,.409,5.016,.158,stone)
       if(abs(j-5)<=2){
         panel(0,20.277,.102,1.418,1.929,glass)
         P(0,20.277,.178,1.304,1.803,windows)
       }
       panel(0,28.128,.115,1.661,1.966,glass)
       P(0,28.128,.192,1.556,1.842,windows)
     }
     if(near&&j<n-1)for(let side of S){
       R(s/2-side*.502,27.458,.25,s/2+side*.257,28.329,.25,.059,pale)
       F(s/2+side*.337,28.493,.266,.227,.35,.091,pale)
     }
     if(D){
       shade(0,3.44,0,3.47,.37,4.167,0x273630)
       sign('3 7 0    P A R K    A V E N U E',0,3.44,4.186,2.94,.298)
       grate(0,4.31,.271,3.149,1.321,20,bronze)
       for(let t of S)R(t*1.56,-.4,3.839,t*1.56,3.44,3.839,.044,brass)
       F(0,17.63,.65,.892,1.162,.318,stone)
       R(0,17.01,.96,0,22.12,5.91,.073,taupe)
       P(.094,20.184,5.037,2.292,3.023,flag,Q,.182,-.196)
     }
   })
   if(near)for(let j=0;j<n*6;j++)B((j+.5)*s/6-W/2,29.344,.357,.243,.442,.693,pale)
 })
}
register('racquet',1035713,-73.97321600948,40.75891017766,31,62,34,racquet)

// Saint Bartholomew's, cross plan with a polychrome tiled drum.
function stBarts({finish,k,T,B,G,P,R,F,M,near,mid,arch,sign,steps,tier,glow,panel}){
 const brick=finish(0xba7e5e,1),red=0x95492f,cream=finish(0xd3bfab),blue=0x254956
 function tileRoof(w,y,z,d,h){
   for(let s of S)B(s*w/4,y+h*.5,z,hypot(w*.5,h)+.193,.29,d,red,0,0,-s*atan2(h,w*.5))
   if(mid)for(let j=0;j<9;j++)B(0,y+(j+.5)*h/9,z,w*(1-(j+.5)/9),h/9,d-.363,brick)
 }
 function roundel(x,y,z,r){
   F(x,y,z,r,r,.197,blue)
   if(!mid)return
   for(let j=0;j<16;j++){
     const a=PI*j/8
     B(x+.98*r*cos(a),y+.98*r*sin(a),z+.076,.423*r,.13*r,.364,pale,0,0,Q+a)
     B(x+.555*r*cos(a),y+.555*r*sin(a),z+.215,.829*r,.05*r,.091,cream,0,0,a)
   }
   F(x,y,z+.226,.247*r,.247*r,.099,gold)
 }
 G(-27.96,0,-9.17,-Q,()=>{
   B(0,5.11,-28.51,29.28,13.38,56.026,brick)
   B(0,15.441,-25.06,17.453,8.928,49.863,brick)
   tileRoof(18.21,19.88,-25.09,50.445,4.626)
   B(0,9.47,-38.06,41.14,21.12,17.01,brick)
   G(0,0,-38.06,Q,()=>tileRoof(17.61,19.932,0,41.61,4.746))
   R(0,2,-49,0,18.59,-49,9.831,brick,12)
   R(0,18.62,-38.065,0,29.711,-38.065,9.641,brick,8)
   for(let y of [23.642,24.252,29.14,29.86])R(0,y,-38.065,0,y+.336,-38.065,10.023,cream,8)
   // Coloured copper and tile pattern follows meridians of the octagon.
   for(let j=0;j<(mid?10:4);j++){
     let N=mid?10:4,a=j*Q/N,b=(j+1)*Q/N
     let g=new T.CylinderGeometry(9.648*cos(b),9.648*cos(a),8.45*(sin(b)-sin(a)),8)
     k.add(g,[0x477267,0xbd8a46,0x9c5942,0x274d50,0xb27b45][j%5],M.makeTranslation(0,30+4.225*(sin(a)+sin(b)),-38.065))
   }
   if(near)for(let j=0;j<8;j++)G(0,0,-38.065,j*PI/4+PI/8,()=>{
     for(let i of [-1,0,1]){
       panel(i*2.07,26.205,8.957,1.26,2.863,blue,pale)
       arch(i*2.07,27.636,9.033,.692,.262,pale,10,.376)
       F(i*2.07,27.548,8.986,.576,.61,.11,blue)
     }
     G(0,0,0,PI/8,()=>{
       for(let t=0;t<10;t++){
         let a=t*PI/20,b=a+PI/20
         R(0,30+8.45*sin(a),9.648*cos(a),0,30+8.45*sin(b),9.648*cos(b),.117,gold,5)
       }
     })
   })
   R(0,38.38,-38.065,0,41.84,-38.065,.103,brass)
   B(0,40.784,-38.065,.206,.201,1.54,gold)
   for(let s of S){
     B(s*11.91,12.297,-25.671,7.13,.351,50.31,red,0,0,-s*.232)
     G(s*20.59,0,-38.036,s*Q,()=>roundel(0,14.38,.079,3.756))
     if(mid)for(let i=0;i<5;i++)G(s*8.743,0,-3.369-i*5.657,s*Q,()=>{
       panel(0,15.539,.042,3.568,3.123,blue,pale)
       F(0,17.061,.036,1.792,1.853,.077,blue)
       arch(0,17.099,.107,1.867,.321,pale,12)
       for(let j of S)B(j*.593,16.032,.158,.121,4.647,.146,pale)
       B(2.596,16.12,.112,.611,7.656,.617,brick)
       B(2.597,6.091,6.054,1.11,12.64,1.141,brick)
       panel(0,6.151,5.967,1.86,5.402,glass,pale)
     })
   }
   B(0,6.929,-.185,28.968,10.428,.711,cream)
   B(0,17.216,-.038,17.466,6.161,.526,brick)
   roundel(0,16.446,.409,2.683)
   if(!mid)return
   steps(0,2.512,.24,29.89,.433,10,.151)
   for(let i of [-1,0,1]){
     let x=i*7.499,w=i?3.18:4.739,y=i?6.53:7.612
     B(x,(2.531+y)/2,.264,w,y-2.531,.319,bronze)
     F(x,y,.282,w/2,w/2,.211,0x775543)
     for(let j=0;j<(near?4:1);j++){
       let r=w*.5+.203+.228*j,z=.38+j*.148,c=[bronze,pale,taupe,stone][j]
       arch(x,y,z,r,.241,c,near?23:10,.381)
       for(let s of S){
         R(x+s*r,2.487,z,x+s*r,y,z,.139,c,near?8:4)
         B(x+s*r,y-.102,z,.333,.33,.406,pale)
         B(x+s*r,2.812,z,.343,.544,.416,taupe)
       }
     }
     B(x,y-.087,.509,w+.07,.285,.336,stone)
     if(near){
       for(let a=0;a<4;a++)for(let f=0;f<4;f++){
         let H=(y-2.89)/4,u=x+(a-1.5)*w*.248,v=2.594+(f+.5)*H
         B(u,v,.452,w*.205,H*.891,.091,0x75614a)
         B(u,v,.509,w*.181,H*.781,.036,0x483e33)
         F(u,v,.552,w*.055,.257,.072,0x846842)
       }
       for(let s of S){
         B(x+s*.122,3.69,.626,.051,.609,.095,brass)
         B(x+s*(w/2+1.537),5.937,.736,.416,.772,.359,glow)
       }
     }
   }
   for(let y of [11.17,12.073,12.498])B(0,y,.61,29.462,.269,1.441,pale)
   if(near){
     for(let p of S)for(let j=0;j<3;j++){
       let X=p*(9.531+j*1.425)
       R(X,6.84,.426,X,9.422,.426,.144,taupe)
       B(X,9.576,.428,.384,.272,.452,pale)
       arch(X-p*.726,9.65,.491,.701,.147,pale,8,.27)
     }
     for(let j=-25;j<=25;j++){
     F(j*.56,11.661,.603,.219,.356,.195,taupe)
     B(j*.56,12.337,1.017,.144,.536,.672,cream)
   }
   }
   for(let s of S)for(let j=0;j<2;j++){
     let x=s*(5.661+j*1.167)
     panel(x,15.968,.289,.712,3.125,blue,pale)
     arch(x,17.531,.444,.402,.208,pale,9)
   }
   for(let s of S){
     B(s*12.58,4.343,.613,1.525,2.041,.211,bronze)
     sign('S T.   B A R T ’ S',s*12.58,4.579,.73,1.45,.252)
     B(s*12.58,4.012,.733,1.071,.743,.031,stone)
     if(near)for(let j=0;j<5;j++)B(s*12.58,4.256-j*.113,.752,.93-.053*(j%3),.036,.011,brown)
   }
 })
 // Community House with recessed south terrace, split upper storeys.
 tier(13.579,20.645,34.376,18.44,-1.72,16.71,3,3.356,5,brick)
 tier(17.454,20.473,26.161,16.374,16.71,21.22,3,3.262,1,brick)
 if(mid){
   B(-16.031,.359,19.011,24.256,1.889,22.318,stone)
   for(let s of S)B(-15.97,1.575,19.011+10.78*s,24.21,.568,.633,cream)
   if(near)for(let i=0;i<4;i++)for(let j=0;j<2;j++){
     let x=-24.53+i*5.047,z=15.012+j*7.128
     R(x,1.321,z,x,3.876,z,.035,bronze)
     k.add(new T.CylinderGeometry(.122,1.983,.742,8),0xe0d2ae,M.makeTranslation(x,4.028,z))
     R(x,2.038,z,x,2.117,z,.682,brown,12)
     for(let s of S){
       B(x+s*.914,1.582,z,.52,.56,.533,bronze)
       B(x+s*1.143,2.012,z,.066,.483,.511,brown)
     }
   }
 }
}
register('stBarts',1036450,-73.9731420402,40.75724263009,64,61,42,stBarts,{walls:[rect(-1.15,-9.17,54.47,29.31),rect(10.13,-9.17,17.03,41.14),rect(13.57,20.64,34.38,18.45)],
 walk(x,z){
   if(x<=-28.21&&x> -32.56&&abs(z+9.17)<14.93)return 2.512-.151*floor((-28.2-x)/.433)
   if(x> -28.16&&x< -4&&z>7.87&&z<30.16)return 1.304
 }})

function waldorf({finish,B,G,F,R,near,mid,tier,lobby,grade,sign,shade,panel,grate,glow,ring}){
 const wall=finish(0xc1b6a5,2),copper=0x5b7770
 B(0,6.219,0,122.32,16.812,60.391,wall)
 tier(0,0,122.37,60.45,14.61,46.2,2,2.555,9,stone)
 for(let s of S){
   tier(46.46*s,0,24.45,56.421,46.2,61.377,2,2.453,4,wall)
   tier(45.6*s,0,19.322,50.15,61.377,s<0?76.111:67.2,2,2.418,s<0?4:2,wall)
 }
 tier(0,0,57.63,59.329,46.2,87.5,2,2.522,11,stone)
 tier(0,0,44.237,52.348,87.5,115.3,2,2.491,8,stone)
 tier(0,0,37.449,45.837,115.3,136.08,2,2.51,6,stone)
 for(let s of S){
   const z=s*11.76
   tier(0,z,33.02,20.251,136.08,153.138,2,2.534,5,stone)
   tier(0,z,28.61,17.804,153.138,162.65,2,2.42,3,stone)
   B(0,166.003,z,23.29,7.19,16.22,copper)
   B(0,173.09,z,19.56,7.19,14.87,0x405f5c)
   B(0,180.14,z,14.383,7.068,11.116,copper)
   B(0,184.82,z,11.425,2.508,9.416,0x405a57)
   R(0,185.97,z,0,190.53,z,.16,brass)
   if(mid)for(let j of S){
     for(let i=-3;i<=3;i++){
       B(2.465*i,170.023,z+j*7.542,.611,14.416,.663,copper)
       B(1.818*i,180.333,z+j*5.564,.341,6.963,.415,green)
     }
     for(let i=-2;i<=2;i++)B(j*9.827,170.024,z+i*2.723,.615,14.416,.616,copper)
   }
 }
 if(!mid)return
 ring(rect(0,0,122.37,60.45),(W,i)=>{
   const N=i%2?11:21
   for(let j=0;j<N;j++){
     let x=W*((j+.5)/N-.5),s=W/N,center=abs(x)<7.044
     let d=i===1?grade(61,-x):i===3?grade(-61,x):grade(!i?x:-x,!i?30:-30)
     G(x,d,0,0,()=>{
       lobby(s*.766,5.145,2,center)
       if(!center){
         grate(0,5.565,.058,s*.781,.773,21,brass)
         panel(0,9.481,.025,s*.583,5.062,glass,bronze)
         if(near){
           for(let j=0;j<8;j++)B((j-3.5)*s*.073,9.484,.245,.056,5.066,.065,brass)
           for(let j of S)B(j*s*.32,9.486,.231,.13,5.482,.318,stone)
         }
       }
     })
     B(x+s/2,6.048,.177,.613,16.65,.471,stone)
     if(!center)B(x+s/2,30.235,.157,.436,31.67,.412,wall)
   }
   for(let y of [13.852,14.518,45.725])B(0,y,.153,W+.463,.291,.451,stone)
   const Y=i===3?grade(-61.15,0):i===1?grade(61.15,0):grade(0,30)
   G(0,Y,.169,0,()=>{
     B(0,9.253,.161,16.312,8.359,.509,finish(stone,2))
     shade(0,4.487,.021,17.37,.689,4.762,bronze)
     sign('W A L D O R F    A S T O R I A',0,4.5,4.814,10.8,.689,'#ffdf94','#423023')
     sign('WALDORF   ASTORIA',0,10.648,.426,12.615,1.394,'#805d33','#cabda8')
     for(let j of S){
       R(j*7.89,4.596,4.624,j*7.89,7.479,.232,.054,brass)
       B(j*8.36,7.032,.348,.637,11.596,.671,bronze)
       B(j*8.36,8.439,.771,.453,3.641,.594,glow)
       for(let u of S)B(j*8.36+u*.23,8.439,1.056,.067,3.691,.089,brass)
       for(let y of [6.49,10.35])B(j*8.36,y,.881,.743,.257,.819,brass)
       for(let y of [9.49,11.673])B(0,y,.503,13.391,.117,.16,brass)
       for(let y=0;y<4;y++)B(j*6.32,6+y*.438,.49,2.09-.283*y,.277,.154,brass)
       if(near)for(let p of [1.4,4.19,6.8]){
         R(j*p,-.212,3.642,j*p,.938,3.642,.081,bronze)
         F(j*p,.94,3.642,.103,.103,.103,brass)
       }
     }
     if(near)for(let n=-14;n<=14;n++)for(let j of S)B(n*.331,7.049,.502,2.435,.041,.09,bronze,0,0,j*1.1)
   })
 })
}
register('waldorf',1084771,-73.97334741752,40.75651088351,123,61,191,waldorf)

// The stone shop drawings show a flared stair facing each avenue,
// straight cross-street flights and open approaches between the fans.
// Piecewise interpolation uses the same cross sections as the mesh.
const jpDeck=.982,jpHalf=16.18,jpRun=.814,jpCross=7,jpCuts=48
const jpLip=Array.from({length:jpCuts+1},(_,i)=>{
 const z=jpHalf*(i*2/jpCuts-1)
 return 6.91+.887*cos(.213*z)+.298*cos(.432*z)
})
function jpEdge(z){
 const q=(z/jpHalf+1)*jpCuts*.5,i=min(jpCuts-1,max(0,floor(q)))
 return jpLip[i]+(jpLip[i+1]-jpLip[i])*(q-i)
}
const avenueStairs=[{s:1,x:42,n:5,depth:.816,rise:.127},{s:-1,x:-40,n:8,depth:.647,rise:.139}]
const jpCrossY=(x,i)=>jpDeck+(.092+.00452*x-jpDeck)*i/jpCross
function jpWalk(x,z){
 const a=abs(z)
 if(x>=-40&&x<=42){
   if(a<14.629||a>jpHalf+jpRun*jpCross)return
   return jpCrossY(x,max(0,ceil((a-jpHalf)/jpRun)))
 }
 if(a>jpHalf)return
 const stair=avenueStairs[+(x<0)]
 const i=max(0,ceil(((x-stair.x)*stair.s-jpEdge(z))/stair.depth))
 if(i<=stair.n)return jpDeck-i*stair.rise
}
// The municipal map still marks a depressed service footprint around
// the old building. Span it with paving on the survey's own triangle
// grid. Each walkway then meets the bottom riser at sidewalk height.
const jpSite=[-53.38,58.31,-27.11,32.42],jpBed=.027
function jpInit(k,b){
 const h=k.height
 if(!h)return
 const c=cos(b.ry),s=sin(b.ry),y=h(b.x,b.z)
 const [l,r,n,d]=jpSite
 this.walk=(x,z)=>{
   if(x<l||x>r||z<n||z>d)return
   return jpWalk(x,z)??(h(b.x+c*x+s*z,b.z+c*z-s*x)-y+jpBed)
 }
}
function jpPaving(k,b,stone){
 const h=k.height
 if(!h?.polygon)return
 const [l,r,n,d]=jpSite,c=cos(b.ry),s=sin(b.ry),y=h(b.x,b.z)
 const outline=[[l,d],[r,d],[r,n],[l,n]].map(([x,z])=>[b.x+c*x+s*z,b.z+c*z-s*x])
 const paving=parkQuads(k.T)
 const local=([X,Z])=>[c*(X-b.x)-s*(Z-b.z),h(X,Z)-y+jpBed,c*(Z-b.z)+s*(X-b.x)]
 h.polygon(outline,p=>paving.polygon(p.map(local)))
 for(let j=0;j<4;j++)h.line(outline[j],outline[(j+1)%4],(a,b)=>{
   const A=local(a),B=local(b)
   paving.face([A[0],A[1]-.083,A[2]],[B[0],B[1]-.083,B[2]],B,A)
 })
 k.add(paving.mesh(),stone)
}
const fanCols=[],jpWalls=[rect(1,0,82,29.28)]
for(const side of S){
 for(const x of [-41.5,0,41.5]){
   const z=18.45*side
   fanCols.push([x,z])
   jpWalls.push(rect(x,z,3.676,2.611))
 }
 for(const {s,x,n,depth} of avenueStairs){
   const length=jpLip[0]+n*depth
   jpWalls.push(rect(x+s*length*.5,side*(jpHalf+.213),length,.426))
   jpWalls.push(rect(x+s*.213,side*(jpHalf+jpRun*jpCross*.5),.426,jpRun*jpCross))
 }
}
// Append independent quads to one small batch. No scene nodes per
// piece of a tread, folded casing or trapezoidal window.
function parkQuads(T){
 const vertices=[],index=[]
 function face(a,b,c,d){
   const j=vertices.length/3
   vertices.push(...a,...b,...c,...d)
   index.push(j,j+1,j+2,j,j+2,j+3)
 }
 function polygon(p){
   const offset=vertices.length/3
   for(const pt of p)vertices.push(...pt)
   for(let i=1;i<p.length-1;i++)index.push(offset,offset+i,offset+i+1)
 }
 function mesh(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setIndex(index)
   g.computeVertexNormals()
   return g
 }
 return {face,mesh,polygon}
}
function jp({cache,k,b,T,M,B,R,G,P,near,mid,rng,glow,ring,tier,sign,grade}){
 const frame=near?(cache.alloy||=arcade(k,b,1)):0x795d49,brace=0x997760,tone=0x4e4034
 const mosaic=mid?(cache.coffer||=arcade(k,b,4)):tone
 const cutStone=mid?(cache.landing||=arcade(k,b,5)):stone
 // Trading floor and a stack of east/west setbacks, native z-depth retained.
 const levels=[[24.25,111.1,112.1,51.95,14],[111.1,187.45,94.12,51.13,12],
 [187.45,255.02,78.65,50.31,10],[255.02,316.282,62.53,49.09,9],
 [316.282,362.27,46.246,46.86,7],[362.27,401.89,30.41,43.9,6],[401.89,423,16.74,41.74,3]]
 const phase=k.phases||((...steps)=>steps.forEach(fn=>fn()))
 // This tower often enters the 41st Street skyline before any of the
 // other Park Avenue skins or lettered entrances have been drawn.
 phase(function parkBronze(){cache[1]||=skin(k,1)})
 for(let [lo,hi,w,d,n] of levels)phase(function tradingFloor(){
   tier(0,0,w,d,lo,hi,1,1.716,n,tone,.102)
   for(let s of S){
     B(s*(w*.5-.237),(lo+hi)*.5,0,.91,hi-lo,d*.044,frame)
     B(s*w*.5,lo+.564,0,1.12,1.194,d,frame)
     G(s*(w*.5+.243),0,0,s*Q,()=>{
       for(let j of S)for(let h of [0,1]){
         const D=d*.476,H=(hi-lo)*.5
         B(j*D/2,lo+H*(h+.5),.053,hypot(D,H),.923,.812,brace,0,0,atan2(H,j*(h?-D:D)))
       }
     })
     for(let a of S)B(s*(w*.5-.26),(lo+hi)*.5,a*(d*.5-.192),1.141,hi-lo,.921,frame)
     if(mid)for(let i=0;i<n;i++){
       B(0,lo+i*(hi-lo)/n,s*d*.5,w,.507,.44,frame)
       B(s*w*.5,lo+i*(hi-lo)/n,0,.432,.509,d,frame)
     }
   }
 })
 phase(function fanColumns(){
   B(0,24.314,0,112.368,.879,52.283,frame)
   if(!mid){
     B(1,10.482,0,81.711,26.773,29.049,glass)
     return
   }
   B(0,23.79,0,111.967,.194,51.947,mosaic)
   // A folded bronze jacket, with alternating returns to keep the
   // reveals distinct at the foot where members merge.
   const jacket=parkQuads(T),section=[[-.424,-.5],[.424,-.5],[.5,-.424],[.5,.424],
      [.424,.5],[-.424,.5],[-.5,.424],[-.5,-.424]]
   for(let j=0;j<8;j++){
     const [x,z]=section[j],[X,Z]=section[(j+1)%8]
     jacket.face([x,-.5,z],[x,.5,z],[X,.5,Z],[X,-.5,Z])
   }
   const girder=jacket.mesh(),trim=new T.BoxGeometry()
   const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),scale=new T.Vector3(),center=new T.Vector3()
   function arm(x,z,u,v,end,i){
     Y.set(u-x,23.511,v-z)
     const length=Y.length(),depth=2.079-.078*i,width=end?2.096:1.611
     Y.normalize()
     Z.set(end?Math.sign(x):0,0,end?0:Math.sign(z))
     X.crossVectors(Y,Z).normalize()
     Z.crossVectors(X,Y)
     center.set((x+u)*.5,12.7235,(z+v)*.5)
     M.makeBasis(X,Y,Z).scale(scale.set(width,length,depth)).setPosition(center)
     k.add(girder,frame,M)
     if(!near)return
     for(const s of S){
       const line=center.clone().addScaledVector(X,s*.339*width).addScaledVector(Z,depth*.5+.009)
       M.makeBasis(X,Y,Z).scale(scale.set(.044,length-.055,.048)).setPosition(line)
       k.add(trim,0x32261f,M)
     }
   }
   for(const [x,z] of fanCols){
     const s=Math.sign(x),side=Math.sign(z)
     B(x,.146,z,3.676,1.864,2.611,cutStone)
     B(x,1.053,z,3.726,.132,2.67,cutStone)
     B(x,1.407,z,3.193,.633,2.073,frame)
     const tips=x?[55.331,41.266,27.634,13.864]:[-13.857,0,13.857]
     for(let i=0;i<tips.length;i++)arm(x,z,x?s*tips[i]:tips[i],side*25.192,false,i)
     if(x)arm(x,z,s*55.287,side*.436,true,1)
   }
 })
 if(!mid)return
 phase(function parkAprons(){
   jpPaving(k,b,cutStone)
   B(1,.225,0,82,1.514,2*jpHalf,cutStone)
   // The side flights follow the grade along the block instead of
   // leaving a large final drop at the Madison end.
   for(let i=1;i<=jpCross;i++){
     const ang=atan2(jpCrossY(42,i)-jpCrossY(-40,i),82)
     for(const side of S){
       const z=side*(jpHalf+(i-.5)*jpRun)
       B(1+.694*sin(ang),jpCrossY(1,i)-.694*cos(ang),z,82/cos(ang),1.388,jpRun,cutStone,0,0,ang)
     }
   }
   for(const {s,x,n,depth,rise} of avenueStairs)G(x,0,0,s*Q,()=>{
     const step=near?1:4,pieces=parkQuads(T),edge=jpLip[0]+n*depth
     for(let i=0;i<=n;i++)for(let j=0;j<jpCuts;j+=step){
       const u=(j*2/jpCuts-1)*jpHalf,v=((j+step)*2/jpCuts-1)*jpHalf
       const a=jpLip[j]+i*depth,b=jpLip[j+step]+i*depth
       const level=jpDeck-i*rise,base=i===n?-.619:jpDeck-(i+1)*rise
       pieces.face([u,level,a],[v,level,b],[v,level,i?b-depth:0],[u,level,i?a-depth:0])
       pieces.face([u,base,a],[v,base,b],[v,level,b],[u,level,a])
     }
     k.add(pieces.mesh(),cutStone)
     for(const side of S){
       B(side*(jpHalf+.213),.55,edge*.5,.426,1.67,edge,cutStone)
       B(side*(jpHalf+.213),1.421,edge*.5,.471,.116,edge+.016,cutStone)
       B(side*(jpHalf+.221+.5*jpCross*jpRun),.486,.213,jpCross*jpRun-.442,1.52,.426,cutStone)
       if(!near)continue
       for(let i=0;i<4;i++)R(side*(jpHalf+.213),1.476,1+i*(edge-2)/3,
                              side*(jpHalf+.213),2.025,1+i*(edge-2)/3,.034,frame,6)
       R(side*(jpHalf+.213),2.025,.902,side*(jpHalf+.213),2.025,edge-.884,.042,frame,6)
     }
   })
 })
 phase(function tradingLobby(){
   const letters=cache.parkLogo||=new T.MeshBasicMaterial({alphaTest:.331,map:k.tex(896,96,c=>{
     c.textAlign='center';c.textBaseline='middle';c.font='79px Georgia'
     c.fillStyle='#38291d';c.fillText('JPMorganChase',450,51,863)
     c.fillStyle='#ffeacf';c.fillText('JPMorganChase',448,49,863)
   })})
   const clear=cache.fanGlass||=window.CityParkLobby?.(k,false,true)||
       new T.MeshBasicMaterial({transparent:true,opacity:.38})
   // The lobby fans sit outside a continuous inclined glass wall.
   // With the supports moved to their bases the avenue doors line
   // up with each other through the entire length of the building.
   ring(rect(1,0,82,29.28),(W,i)=>{
     const end=i%2,depth=end?8.832:4.973,top=W+2*(end?4.973:8.832)
     const low=5.496,high=23.711,H=high-low,Y=(high+low)*.5
     const panels=parkQuads(T)
     panels.face([-W*.5,jpDeck,0],[W*.5,jpDeck,0],[W*.5,low,0],[-W*.5,low,0])
     panels.face([-W*.5,low,0],[W*.5,low,0],[top*.5,high,depth],[-top*.5,high,depth])
     k.add(panels.mesh(),clear)
     const n=end?13:35
     for(let j=0;j<n;j++){
       const f=j/n-.5,dx=(top-W)*f
       B(f*W,(jpDeck+low)*.5,.056,.084,low-jpDeck,.142,frame)
       B(f*(top+W)*.5,Y,depth*.5+.059,.128,hypot(dx,H,depth),.196,frame,0,atan2(depth,H),atan2(-dx,hypot(depth,H)))
     }
     B(0,low,.071,W,.247,.245,frame)
     B(0,high-.149,depth,W+(top-W)*.991,.427,.511,frame)
     if(near)for(let j=1;j<=3;j++){
       const v=j*.25
       B(0,low+v*H,depth*v+.011,W+(top-W)*v,.046,.075,0x463d34)
     }
     const positions=end?[0]:[-20.85,20.85]
     for(const x of positions)G(x,0,0,0,()=>{
       const span=end?22.317:17.482,D=end?5.679:4.335
       B(0,5.543,D*.5,span,.337,D,frame)
       R(-span*.5,5.546,D,span*.5,5.546,D,.191,brace,12)
       if(near)for(const side of S){
         R(side*span*.5,5.546,.023,side*span*.5,5.546,D,.178,brace,10)
         B(0,5.357,D*(.5+.29*side),span-.6,.023,.076,glow)
         B(side*5.461,3.063,.124,.136,4.16,.148,frame)
       }
       P(0,4.846,.232,8.772,.921,letters)
       B(0,4.306,.119,11.212,.193,.362,frame)
       if(!near)return
       for(let j=-2;j<=2;j++){
          const a=j*2.131
          B(a,1.089,.111,2.071,.174,.129,0x382d27)
          for(const side of S){
            B(a+side*.963,2.717,.101,.113,3.117,.135,0x473930)
            B(a+side*.037,2.702,.116,.043,3.022,.114,0x372d26)
            const pull=a+side*.128
            R(pull,1.897,.268,pull,2.734,.268,.031,frame,6)
            for(const y of [1.964,2.678])B(pull,y,.144,.048,.051,.253,brace)
          }
       }
     })
   })
 })
 phase(function hall(){
   // Keep sight lines through the middle, behind the closed staff doors.
   B(1,1.914,0,28.123,2.198,15.588,cutStone)
   for(const s of S){
     for(let j=0;j<14;j++){
       const h=jpDeck+(14-j)*.145
       B(1+s*(14.252+j*.363),h-.961,0,.361,1.922,15.593,cutStone)
     }
     for(const side of S){
       const x=1+s*8.39,z=side*10.846
       B(x,9.337,z,21.019,16.81,6.491,cutStone)
       B(x,17.85,z,20.866,.201,6.471,glow)
       for(const off of [-8.42,8.42]){
         B(x+off,11.766,z-side*3.359,.943,23.911,.666,frame)
         for(const sign of S)B(x+off+sign*2.813,12.292,z-side*3.437,.826,23.803,.572,frame,0,0,-sign*.242)
       }
       if(!near)continue
       B(1+s*19.35,3.603,z,.873,5.42,6.661,cutStone)
       B(1+s*19.27,10.94,z,.23,9.349,6.579,cutStone)
       G(1+s*19.43,10.92,z,s*Q,()=>{
         // Original colour studies inside the raised entrance.
         const colors=[0x784b37,0xdb873d,0x2f776e,0xbe3722,0x3b5c78,0xd4b154,0x204555,0xe8c778]
         for(let v=0;v<8;v++)for(let u=0;u<5;u++){
           const f=(u-2)*1.164,g=(v-3.5)*1.076
           P(f,g,.012,1.161,1.072,colors[floor(rng()*8)])
           if(rng()<.516)P(f,g,.027,.703,.702,colors[floor(rng()*8)],0,0,PI*.25)
         }
       })
       for(let j=0;j<6;j++){
          const x1=1+s*(24.782+j*.99)
          B(x1,1.592,side*8.091,.458,1.24,2.711,frame)
          B(x1,2.233,side*8.091,.488,.067,2.811,glow)
       }
     }
   }
 })
 if(!near)return
 phase(function parkEdges(){
   // Set the staffs into the existing southern parapet, leaving both
   // the axis and each side of the stair clear.
   for(const [x,h,w,mode] of [[46.798,11.852,2.327,1],[49.327,14.658,3.174,0],[51.913,11.812,2.367,2]]){
     const z=jpHalf+.213
     R(x,1.417,z,x,h,z,.064,brace,8)
     R(x,h,z,x,h+.105,z,.102,gold,7)
     window.CityParkFlag(k,x,h-.15,z,w,mode,4.021+.148*mode)
   }
   // Retain the existing line of curb bollards and keep the two direct
   // approaches free of the old raised boxes across the stair wings.
   for(const s of S)for(let j=-13;j<=13;j++){
     if(abs(j)<=3)continue
     const x=j*3.959,z=s*26.581,y=grade(x,z)
     R(x,y-.11,z,x,y+1.055,z,.164,frame)
     R(x,y+.951,z,x,y+1.019,z,.169,brace)
   }
 })
}
register('jpmorgan',1091010,-73.97598193177,40.75599710657,113,53,423,jp,{walls:jpWalls,init:jpInit,walk:jpWalk,phased:true,phaseMid:true})

// The New York Central Building. Offset of 6.16 m is the surveyed shaft axis.
// Street-grade pedestrian passages beside the two vehicle portals stay open.
const axis=6.16,hw=[rect(axis,0,13.22,60.12)]
for(let s of S){
 hw.push(rect(axis+s*18.575,0,4.17,60.12))
 let edge=axis+s*25.42
 hw.push(rect((edge+s*52)/2,0,abs(edge-s*52),60.12))
}
function helmsley({finish,k,T,M,B,G,P,R,F,near,mid,cache,tier,face,ring,lobby,sign,shade,arch,glow,panel}){
 const copper=0x698579,limestone=finish(0xd1c3a6)
 B(0,18.055,0,103.91,7.71,60.21,limestone)
 for(let p of hw){
   let x=(p[0][0]+p[1][0])/2,w=p[1][0]-p[0][0]
   B(x,6.568,0,w,15.493,59.998,limestone)
 }
 const phase=k.phases||(fn=>fn())
 phase(function helmsleyBase(){
   tier(axis,0,42.11,60.157,21.897,62.09,3,2.316,11,limestone)
   for(let s of S)for(let t of S){
     let l=axis+s*21.111,r=s*51.969
     tier((l+r)/2,19.071*t,abs(l-r),22.11,21.897,62.09,3,2.256,11,limestone)
   }
 })
 phase(function helmsleyCrown(){
   tier(axis,-2.061,39.32,44.387,62.092,125.101,3,2.302,16,limestone)
   tier(axis,-2.061,35.244,40.256,125.101,137.88,3,2.21,3,limestone)
   B(axis,140.215,-2.061,34.981,4.724,39.844,stone)
   for(let [w,d,y] of [[104.66,60.741,21.814],[104.2,60.427,22.421],[40.21,45.26,124.983],[36.87,41.73,138.622],[35.88,41.328,142.198]])B(w>80?0:axis,y,w>80?0:-2.061,w,.588,d,limestone)
   const roof=new T.CylinderGeometry(6.44,18.613,13.822,8)
   k.add(roof,copper,M.makeRotationY(PI/8).scale(new T.Vector3(1,1,1.137)).setPosition(axis,149.238,-2.061))
   for(let [w,y,H,c] of [[6.58,156.49,.779,gold],[4.32,159.466,5.241,copper],[4.794,162.189,.714,brass],[2.915,164.366,3.7,copper],[1.91,166.572,.943,gold],[.131,169.39,5.292,brass]])R(axis,y-H/2,-2.061,axis,y+H/2,-2.061,w,c,8)
   if(mid){
     for(let i=0;i<8;i++){
       let a=(i+.5)*PI/4
       R(axis+18.795*sin(a),142.361,-2.061+21.163*cos(a),axis+6.447*sin(a),156.371,-2.061+7.39*cos(a),.15,gold)
     }
     for(let s of S)for(let j=-7;j<=7;j++)for(let y of [123.89,137.567,141.374]){
       B(axis+j*2.314,y,-2.06+s*(y>125?20.21:22.244),.651,.814,.945,stone)
     }
   }
 })
 for(let s of S){
   phase(function archFront(){
     G(axis,0,s*30.131,s===1?0:PI,()=>{
       for(let j of S){
         const x=j*11.545
         arch(x,9.628,.093,5.473,1.084,pale,mid?23:8,.842)
         for(let a of S)B(x+a*5.423,4.29,.147,.918,10.65,.721,limestone)
         if(!mid)continue
         if(near)for(let i=0;i<8;i++){
           let p=i*.611,H=4.739-Math.sqrt(4.739**2-p**2)
           if(i)for(let a of S)B(x+a*(p+.305),14.326-H*.5,.013,.613,H+.482,.55,stone)
         }
         B(x,15.153,.469,.941,1.66,.854,limestone)
         arch(j*23.046,5.682,.296,2.682,.781,pale,15,.682)
         B(j*23.046,11.117,-.129,4.781,6.58,.381,stone)
         panel(j*23.046,11.017,.115,2.952,3.511,glass,bronze)
         for(let a of S)B(j*23.046+a*2.73,2.83,.206,.679,6.406,.632,stone)
         B(j*23.046,5.313,.222,4.683,.914,.426,bronze)
         sign('GRAND  CENTRAL  NORTH',j*23.046,5.31,.45,4.344,.521)
         let farEdge=51.87-s*j*axis,N=round((farEdge-25.42)/5.02),w=(farEdge-25.42)/N
         for(let i=0;i<N;i++)G(j*(25.42+(i+.5)*w),0,0,0,()=>{
           lobby(w*.773,5.704,2)
           panel(0,9.906,0,w*.649,6.658,glass,bronze)
           B(w/2,6.807,.173,.477,14.66,.496,pale)
           if(near)for(let n=0;n<23;n++)B(w/2,.02+n*.589,.429,.694,.559,.112,limestone)
         })
         B(j*5.617,7.353,1.061,.547,4.723,.762,glow)
       }
       if(!mid)return
       if(near){
         for(let a of S){
           let end=51.76-s*a*axis,n=round((end-16.64)/3.246)
           for(let i=0;i<n;i++)G(a*(16.64+(i+.5)*(end-16.64)/n),0,0,0,()=>{
             panel(0,17.592,.048,1.886,3.739,glass,taupe)
             B(0,19.682,.172,2.236,.21,.361,pale)
             B(0,15.54,.23,2.182,.21,.42,stone)
           })
         }
         for(let j=-15;j<=15;j++){
           B(j*2.36,61.253,.241,.816,1.167,.619,pale)
           B(j*2.36,61.117,.561,.449,.789,.482,taupe)
         }
       }
       lobby(11.798,6.548,2,true,8)
       for(let j=-1;j<=1;j++){
         panel(j*3.709,10.873,.068,3.164,7.862,glass,bronze)
         if(near)for(let i=-5;i<=5;i++)B(j*3.709+i*.261,10.876,.267,.068,7.868,.176,brass)
       }
       shade(0,5.585,.194,12.384,.722,2.973,bronze)
       sign('2 3 0    P A R K    A V E N U E',0,5.579,3.181,8.013,.681)
       if(s===-1){
         const clock=cache.clock||=new T.MeshBasicMaterial({map:k.tex(256,256,c=>{
           c.fillStyle='#b28b52';c.fillRect(0,0,256,256)
           c.translate(128,128);c.fillStyle='#f2e4c2';c.beginPath();c.arc(0,0,118,0,2*PI);c.fill()
           c.fillStyle='#312c2d';c.font='bold 24px Georgia';c.textAlign='center'
           for(let i=1;i<=12;i++)c.fillText(i,94*sin(i*PI/6),-94*cos(i*PI/6)+8)
           for(let a of [PI/3,-PI/3]){c.save();c.rotate(a);c.fillRect(-3,a<0?-57:-78,6,a<0?65:87);c.restore()}
         })})
         k.add(new T.CircleGeometry(1.422,40),clock,M.makeTranslation(0,19.649,1.715))
         for(let j of S){
           F(j*3.226,19.621,1.012,1.267,1.75,.826,pale)
           F(j*2.866,21.548,1.077,.54,.619,.582,stone)
           R(j*3.912,19.233,.982,j*6.23,18.529,1.442,.494,stone)
           R(j*3.219,20.71,1.437,j*1.13,20.644,1.492,.236,stone)
           for(let n=0;n<7;n++)B(j*(4.192+n*.38),19.624+n*.19,.423,.287,2.338,.588,stone,0,0,-j*.448)
         }
         B(0,17.719,.525,15.02,.682,1.361,pale)
       }
     })
   })
   phase(function archSide(){
     if(mid)G(axis+s*23.044,0,0,0,()=>{
       B(0,5.817,0,4.782,.723,60.153,stone)
       B(0,9.923,0,4.846,7.962,60.032,taupe)
       for(let i=-4;i<=4;i++){
         B(0,5.406,i*6.498,.391,.171,.391,glow)
         if(near)for(let t of S)G(t*2.346,-.137,i*6.498,-t*Q,()=>{
           lobby(5.862,4.4,i%2?2:1,i%3===0)
           B(0,4.59,.083,6.482,.477,.267,bronze)
           if(i%2===0){
             B(-3.069,2.011,.126,.295,4.44,.202,taupe)
             B(-3.069,2.782,.318,.154,.824,.172,glow)
           }
           if(!i)sign('45TH ST    •    230 PARK    •    46TH ST',0,4.59,.241,4.684,.338)
         })
       }
     })
   })
 }
 phase(function approaches(){
   // Accessible sidewalks run under the elevated roads, separately from the vehicle deck.
   if(mid)for(let s of S)G(51.976*s,0,0,s*Q,()=>{
     B(0,6.33,-.115,60.13,16.331,.182,limestone)
     for(let i=-5;i<=5;i++)G(5.281*i,-.38,0,0,()=>{
       lobby(4.113,5.803,2)
       panel(0,10.048,.08,3.422,5.941,glass,stone)
     })
   })
   if(!mid)return
   for(let s of S){
     const X=axis+11.545*s
     // Approach rises from Park, then meets the bridge spanning 45th Street.
     const a=atan2(5.842,60.162),length=hypot(5.842,60.162)
     B(X,1.883,0,8.521,1.376,length,0x57585b,0,-a)
     for(let t of S){
       B(X+t*4.136,2.919,0,.33,.876,length,gray,0,-a)
       B(X+t*4.138,3.441,0,.34,.172,length,pale,0,-a)
       if(near)for(let i=0;i<11;i++)B(X+t*3.45,14.139,i*5.54-27.76,.188,.199,3.171,glow)
     }
     B(X,2.604,0,.137,.017,length,pale,0,-a)
   }
 })
}
register('helmsley',1036185,-73.97610398669,40.75439945457,105,62,172,helmsley,{phased:true,phaseMid:true,walls:hw,walk(x,z){if(abs(z)<30.17&&abs(abs(x-axis)-11.545)<4.16)return 2.608+.0971*z}})

// 200 Park. Long faces normal to the avenue, with three separate facets each.
function viaduct(s){
   const path=[[.115+s*11.545,-78.583],[.115+s*12.06,-74.86],
       [.113+s*15.567,-70.869],[s*38.953,-62.717],[s*43.294,-58.747],
       [s*44.287,-54.161],[s*44.386,36.581],[s*46.824-.835,57.26],
       [s*46.82-1.401,126.03],[s*46.106-1.533,144.228],
       [s*44.961-1.52,148.961],[s*42.762-1.487,151.731]]
   return path
}
const metWalls=[rect(0,-.605,82.04,110.46)]
for(let s of S){
 const p=viaduct(s)
 for(let i=4;i<p.length-1;i++){
   let [x,z]=p[i],[X,Z]=p[i+1],w=hypot(X-x,Z-z)
   if(w>14)for(let j=8;j<w;j+=18.122)metWalls.push(rect(x+(X-x)*j/w,z+(Z-z)*j/w,.92,.989))
 }
}
function metlife({finish,k,T,M,B,G,R,F,ring,near,mid,tier,sign,lobby,panel,shade,face,glow}){
 const cement=0xa99d88,light=finish(0xc0b7a6,2)
 const covered=near&&!!window.CentralTracks
 if(covered){
    // A short public boarding platform runs into the south plinth. Retain
    // the real shell at all heights, with a clear volume for the room.
    B(0,7.543,-.605,82.044,4.218,110.41,0x334247)
    for(let s of S)B(s*26.114,1.953,-.605,29.816,6.962,110.41,0x334247)
    B(0,1.933,-45.808,22.41,6.932,20.004,0x334247)
 }else B(0,4.062,-.605,82.044,11.18,110.41,0x334247)
 tier(0,-2.38,90.342,107.31,9.617,42.456,4,2.928,8,light,.386)
 B(0,42.684,-2.38,90.794,.59,107.95,cement)
 if(mid){
   for(let s of S)for(let j=-3;j<=3;j++){
     B(j*9.624,43.237,s*39.047,8.083,.742,7.426,taupe)
     if(near){
       R(j*9.624,43.372,s*39.047,j*9.624,44.081,s*39.047,2.158,gray,12)
       R(j*9.624,44.091,s*39.047,j*9.624,44.121,s*39.047,1.951,ebony,12)
       for(let a=0;a<7;a++)B(j*9.624,44.161,s*39.047,.072,.068,3.996,tin,a*PI/7)
     }
   }
 }
 const oct=[[ -44.85,13.44],[-16.017,24.42],[16.017,24.42],[44.85,13.44],[44.85,-13.44],[16.017,-24.42],[-16.017,-24.42],[-44.85,-13.44]]
 G(0,0,-9.84,0,()=>{
   for(let y of [43.003,244.887]){
     let geo=new T.ShapeGeometry(new T.Shape(oct.map(([x,z])=>new T.Vector2(x,-z))))
     k.add(geo,cement,M.makeRotationX(-Q).setPosition(0,y,0))
   }
   ring(oct,(w,i)=>{
     const n=round(w/2.375)
     face(0,138.383,0,w,190.821,4,n,47)
     B(0,239.26,-.229,w,11.367,.537,cement)
     for(let y of [44.56,115.13,179.062,233.616]){
       B(0,y,.138,w+.437,2.814,.921,cement)
       B(0,y+.369,.624,w+.46,1.436,.143,0x635e55)
       if(mid)for(let j=-2;j<=2;j++)B(0,y+.353+j*.264,.761,w,.121,.291,taupe)
     }
     if(mid)for(let j=0;j<n;j+=near?1:2){
       let x=w*(j/n-.5)
       B(x,138.368,.214,.429,190.82,.431,light)
       if(near)B(x+.266,138.368,.15,.073,190.821,.256,gray)
     }
     if(i===1||i===5)sign('MetLife',0,239.568,.097,30.94,7.813,'#f6f4ee','#a99d88','bold 87px Arial')
     else if(i===3||i===7)sign('MetLife',0,239.568,.097,23.713,6.226,'#eee9dc','#a99d88','bold 79px Arial')
   })
 })
 if(!mid)return
 ring(rect(0,-.605,82.125,110.638),(W,i)=>{
   for(let j=0,n=i%2?14:11;j<n;j++)G(((j+.5)/n-.5)*W,0,0,0,()=>{
     if(covered&&i===0&&abs(j-5)<2){
        G(0,5.491,0,0,()=>lobby(W/n-.616,3.395,1,false,undefined,0))
        B(-W/n*.5,7.731,.438,1.251,4.301,1.314,light)
        return
     }
     lobby(W/n-.616,8.891,1,i===2&&abs(j-5)<2)
     B(-W/n*.5,4.567,.438,1.251,10.627,1.314,light)
   })
   if(i===2){
     shade(0,4.794,.641,28.802,.724,4.012,ebony)
     sign('2 0 0    P A R K    A V E N U E',0,4.79,4.671,12.601,.714)
   }
 })
 // Deck coordinates converted from the footprint and GCT's 29 degree frame.
 // These are elevated roadways only. Ground-level sidewalks pass below.
 for(let s of S){
   const path=viaduct(s)
   for(let i=0;i<path.length-1;i++){
     let [x,z]=path[i],[X,Z]=path[i+1],w=hypot(X-x,Z-z)
     G((X+x)/2,0,(z+Z)/2,atan2(X-x,Z-z),()=>{
       let width=i>=6?5.291:7.654,H=6.123+i*.001
       B(0,H-.424,0,width,.844,w+(i>=6?.704:1.764),0x535456)
       B(0,H+.006,0,.111,.018,w,pale)
       for(let t of S){
         if(i>=9&&t===-s)continue
         let u=t*(width/2-.071)
         for(let [v,h] of [[-.585,.633],[.124,.298],[1.024,.144]])B(u,H+v,0,.235,h,w+.781,0x6c766c)
         for(let j=0;j<w;j+=near?1.17:7.77)B(u,H+.641,j-w*.5,.137,.905,.152,0x7a8073)
         if(near){
           B(u,H+.652,0,.092,.058,w,0x717263)
           for(let j=.585;j<w-.101;j+=1.17)B(u,H+.618,j-w*.5,.059,.819,.074,0x525c51)
         }
       }
       if(w>14&&i>3)for(let j=8;j<w;j+=18.122){
         B(0,2.201,j-w/2,.92,6.173,.989,stone)
         B(0,4.997,j-w/2,width*.84,.653,1.137,taupe)
         if(near)B(0,4.609,j-w/2,2.921,.099,.327,glow)
       }
     })
   }
 }
}
register('metlife',1085630,-73.97665720931,40.75351435689,92,114,246,metlife,{walls:metWalls})

// Raised Park Avenue malls from 46th to 57th. Positions are measured
// between curb edges in the Seagram frame. The surveyed trees stay put.
// Keep both ends open for signals and pedestrian refuges. Short openings
// in the plantings divide the long beds into two, with no fence collider.
const malls=[
 [397.888,53,-52.985,-53.475,4.737],[318.092,53,-52.475,-52.95,4.247],
 [238.855,52,-52.045,-52.26,4.031],[159.219,52,-51.165,-51.60,4.742],
 [79.666,53,-50.78,-51.135,4.721],[-.105,52,-50.125,-50.65,4.786],
 [-79.537,52,-49.62,-50.015,4.778],[-159.264,52,-49.015,-49.38,4.831],
 [-238.536,53,-48.485,-48.815,4.801],[-319.113,54,-47.97,-48.01,4.039]
]
function mallGreenery(k){
 const {T}=k,r=k.rng(390375)
 function paint(leaf){
  const map=k.tex(512,256,c=>{
    if(!leaf){c.fillStyle='#384325';c.fillRect(0,0,512,256)}
    function petal(x,y,s,col,l=.57){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,s,s*l,r()*PI,0,2*PI);c.fill()
    }
    for(let i=0;i<(leaf?972:4219);i++){
      const x=r()*512,h=leaf?cos(x*.06)*12+79+24*cos(x*.187):0,y=h+(256-h)*r(),size=2+5.74*r()
      const light=leaf?(1-(y-h)/214)*20:r()*9
      const tint=['#344324','#4a5b2a','#76863e','#97a24c','#606f36','#465327']
      petal(x,y,size,tint[min(5,max(0,floor((light+r()*18)*.139)))])
    }
    if(leaf)for(let i=0;i<58;i++){
      let x=10+492*r(),y=44+142*r(),color=['#ea614c','#f4af51','#ef9a46','#cf452b','#ffe795'][floor(r()*5)]
      c.fillStyle='#455f33';c.fillRect(x-1,y,2.1,245-y)
      for(let j=0;j<6;j++)petal(x+cos(j*1.05)*5,y+sin(j*1.05)*4,5.115,color,.866)
      petal(x,y,2.786,'#f6cd76',.9)
    }
  })
  if(!leaf){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.436,.802)}
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:leaf?.41:0})
  mat.emissiveMap=map;mat.emissive.setHex(0x5f6046)
  return mat
 }
 return [paint(false),paint(true)]
}
for(let i=0;i<malls.length;i+=2){
 const z=(malls[i][0]+malls[i+1][0])*.5,x=malls[i][2]
 const [lon,lat]=CityGeo.inverse(-80.565+x*cos(.06975)+z*sin(.06975),-4679.35+z*cos(.06975)-x*sin(.06975))
 L['parkMall'+(46+i)]={
   bins:[],lon,lat,north:28.5987332,w:10,depth:141,h:2,nearRange:94,midRange:350,
   build(k,b,lod){
     const {box:B,plane:P,group:G}=k,S0=k.height?.(b.x,b.z)||0,C=cos(b.ry),D=sin(b.ry),r=k.rng(4612+i)
     const [hedge,flowers]=lod===2?[]:k.shared.avenueMall||=mallGreenery(k)
     const grade=(u,v)=>k.height?k.height(b.x+C*u+D*v,b.z+C*v-D*u)-S0:0
     G(b.x,0,b.z,b.ry,()=>{
       for(let [a,l,left,right,width] of malls.slice(i,i+2)){
         const U=t=>(left+right)*.5-x+(right-left)*t/l
         const V=t=>a-z+t
         for(let side of S){
           const n=lod===0?17:lod===1?8:3,d=(l*.5-1.391)/n
           for(let j=0;j<n;j++){
             const t=side*(1.391+d*(j+.5)),u=U(t),v=V(t),H=grade(u,v)
             if(lod===2){B(u,H+.089,v,width-.5,.519,d+.018,0x586238);continue}
             const edge=j===0||j===n-1
             const high=edge?.295:.655+.041*Math.sin(t*.614)
             B(u,H-.112,v,width,.612,d+.017,0x514435)
             B(u,H+high*.46,v,width-1.284,high+.041,d+.009,hedge)
             if(!lod)for(let s of S){
               const x=u+s*(width*.5-.084)
               B(x,H+.087,v,.178,.365,d-.008,0xaaa298)
               for(let j=0;j<3;j++)P(x-s*(.246+.188*j),H+.309+r()*.127,v+(.52-r())*.134,d*(.869+r()*.331),.659+r()*.209,flowers,Q*s+(r()-.5)*.225,-.173-r()*.32,(r()-.5)*.132)
               P(x-s*.49,H+.469,v,d+.078,.796,flowers,Q+.075,Q-.429)
             }
             if(edge){
               const vz=v+d*side*(j===0?-.5:.5)
               B(u,H+.07,vz,width,.423,.146,gray)
               if(!lod)for(let q=0;q<5;q++)for(let col=-2;col<=2;col++){
                 let a=u+(col+(r()-.5)*.235)*width*.166,v=vz+(j===0?1:-1)*side*(.242+q*.226+.074*r())
                 P(a,H+.35+r()*.137,v,1.06+r()*.327,.659+r()*.271,flowers,r()*PI,(r()-.5)*.493,(r()-.5)*.229)
               }
             }
           }
         }
       }
     })
   }
 }
}

})()
