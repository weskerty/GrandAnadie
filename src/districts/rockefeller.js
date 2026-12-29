'use strict'
// 30 Rockefeller Plaza, the Channel Gardens and Radio City.
// Survey frame -73.97880, 40.75875, +X towards Fifth, +Z towards 49th.
;(()=>{
 const lm=window.Landmarks||={},cache=new WeakMap()
 const limestone=0xc8bca8,pale=0xdad0bf,middle=0xb0a38f,bronze=0x695239,brass=0xc79b52
 const granite=0x514f49,black=0x1a2229,alloy=0x6c7778,glass=0x243542,silver=0xbec6cc
 const texts=['ROCKEFELLER CENTER','30  ROCKEFELLER  PLAZA','TOP OF THE ROCK','NBC  STUDIOS',
 'T H E   R I N K','British Empire Building','LA MAISON FRANÇAISE','C H A N N E L    G A R D E N S',
 'R A D I O   C I T Y','M U S I C   H A L L','BOX OFFICE','S T A G E   D O O R',
 '1250   AVENUE OF THE AMERICAS','R O C K    C E N T E R','F I F T H   A V E N U E','50   ROCKEFELLER   PLAZA',
 'C A F É','S T U D I O   S H O P','B O O K S','F L O R I S T',
 'P A T I S S E R I E','F I N E    T I M E P I E C E S','T H E   G R I L L','C O F F E E   B A R',
 'TONIGHT      •      8 PM','LIVE   IN   NEW   YORK','RADIO CITY MUSIC HALL','TICKETS',
 '30','610','620','1270']
 function graphics(c,rand,section){
  const rect=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)}
  const disk=(x,y,r,a)=>{c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
  const shape=(p,col)=>{c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()}
  const grad=(x,y,X,Y,...col)=>{let g=c.createLinearGradient(x,y,X,Y);col.forEach((v,j)=>g.addColorStop(j/(col.length-1),v));return g}
  c.textAlign='center';c.textBaseline='middle'
  function neon(text,x,y,size,width){
   c.save()
   c.translate(x,y);c.font='900 '+size+'px Arial'
   c.scale(Math.min(1,width/c.measureText(text).width),1)
   c.fillStyle='#770810';c.fillText(text,0,0)
   c.shadowBlur=10;c.lineJoin='round';c.shadowColor='#ff0008'
   for(const [thick,color] of [[11,'#e30c1c'],[5,'#ff5131'],[2.4,'#fffbd2']]){
    c.strokeStyle=color;c.lineWidth=thick;c.strokeText(text,0,0)
   }
   c.restore()
  }
  function stripe(x,y,w,h){
   rect(x,y,w,h,'#085bfa');rect(x+w*.18,y+h*.17,w*.64,h*.66,'#70bafa')
   rect(x+w*.34,y+h*.34,w*.32,h*.32,'#dffbff')
  }
  const stroke=(p,w,col)=>{
    c.beginPath();for(const [x,y] of p)c.lineTo(x,y)
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  if(section<2){
  texts.forEach((s,j)=>{
   if((j<8)!==(section===0))return
   let x=j%4*512,y=Math.floor(j/4)*128
   rect(x,y,512,128,j===24||j===25?'#dddbaf':j===10?'#621525':'#1b2023')
   if(j===8||j===9||j===26){
    neon(s.replaceAll('  ',' '),x+256,y+70,108,466)
   }else{
    c.font=j>=24&&j<=25?'bold 61px Arial':j<8?'bold 61px serif':'600 63px Arial'
    c.fillStyle=j===24||j===25?'#151214':j===10?'#fff6e2':'#fce2a2'
    c.fillText(s,x+256,y+67,453)
   }
  })
  if(section===0)return
  // Vertical channel letters and flanking blue neon on a glazed black blade.
  c.save();c.translate(0,1024);rect(0,0,256,1024,'#12192a')
  for(let j=0;j<3;j++)for(let x of [6+j*11,244-j*11])stripe(x,3,6,1018)
  for(let [j,s] of [...'RADIOCITY'].entries())neon(s,128,84+j*101+(j>4?48:0),97,127)
  c.restore()
  return
  }
  if(section===2){
  c.save();c.translate(256,1024)
  for(let i=0;i<2;i++){
    c.save();c.translate(384*i,384)
    c.beginPath();c.rect(1,1,382,126);c.clip()
    rect(0,0,384,128,grad(0,0,0,128,'#413828','#7b7357','#302c23'))
    for(let j=0;j<12;j++){
       stroke([[0,38+j*9],[66,49+j*10],[194,1+j*9],[312,45+j*9],[384,41+j*9]],1,'#948563')
    }
    disk(192,27,22,'#b4904a');disk(192,27,20,'#dfbc72')
    for(let j=-10;j<=10;j++)stroke([[192+j*15,0],[192+j*2,24]],1.1,'#d0ac6b')
    const n=i?5:9
    for(let j=0;j<n;j++){
      const y=29+Math.abs(j-(n-1)*.5)*4+(j%2)*6
      c.save();c.translate(192+(j-(n-1)*.5)*(i?67:41),y)
      c.scale((j<n/2?1:-1)*(i?1.72:1),1)
      c.shadowColor='#211f19';c.shadowBlur=2;c.shadowOffsetY=1;c.shadowOffsetX=1
      // Alternating poses, tools, brass facets and fluted drapery.
      const tint=grad(-14,-12,13,86,'#f7d992','#dda956','#9d6f32','#b39048')
      const light='#e9c578',dark='#886228'
      stroke([[-10,78],[-7,56],[-3,35],[5,19]],6,light)
      stroke([[13,78],[7,56],[6,37],[4,19]],6,tint)
      shape([[-4,7],[9,4],[13,12],[8,25],[12,41],[-7,47],[-3,25],[-10,15]],tint)
      shape([[-5,26],[9,20],[15,24],[17,59],[11,67],[5,42],[0,66],[-15,72],[-8,53]],tint)
      for(let q=-2;q<=2;q++)stroke([[q*3+2,26],[q*5+2,43],[q*7,59]],1.1,q%2?dark:light)
      if(j%3===0){
         stroke([[-5,9],[-18,18],[-21,-6]],5,light)
         stroke([[11,8],[18,25],[6,32]],5,tint)
         stroke([[-24,31],[-13,-11]],2,'#c39d56');stroke([[-26,-14],[-7,-9]],4,light)
      }else if(j%3===1){
         stroke([[-6,11],[-10,27],[9,22],[13,5]],5,light)
         stroke([[11,8],[19,23],[15,38]],5,tint)
         for(let q=-1;q<=1;q++)stroke([[13,32],[10+q*5,1]],1.7,light)
      }else{
         stroke([[-4,9],[-18,33],[-12,46]],5,tint)
         stroke([[11,8],[19,15],[22,-12]],4,light)
         stroke([[20,-14],[26,-19],[28,-14]],2,light)
      }
      shape([[-6,6],[-7,-2],[-4,-9],[6,-9],[9,-3],[6,0],[7,7],[2,10]],light)
      shape([[-7,-1],[-7,-7],[2,-12],[9,-9],[10,-5],[0,-5],[-3,2]],dark)
      stroke([[0,-3],[6,-1],[8,2],[4,4]],1,dark)
      c.restore()
    }
    for(let j=0;j<1400;j++)rect(rand()*384,rand()*128,rand()*2,rand()*2,j%2?'#170f0745':'#fff6df29')
    for(let j=0;j<2;j++)rect(2,5+j*116,381,1.5,'#c5a771')
    c.restore()
  }
  c.restore()
  return
  }
  // Storefront views. Concentrated pools of warm light, displays and bronze ribs.
  for(let i=0;i<5;i++){
   c.save()
   c.translate(i<2?1024+i*512:256+(i-2)*576,i<2?1024:1536)
   const w=i<2?512:576
   c.beginPath();c.rect(0,0,w,512);c.clip()
   if(i===4){
     // Looking through three successive vestibules. Bronze on the reveal,
     // perspective terrazzo quadrants and warm recessed ceiling panels.
     rect(0,0,w,512,grad(0,0,0,512,'#16191b','#63513b','#271a16','#53402c'))
     for(let j=0;j<6;j++){
       const dx=33*j,z=19*j
       rect(dx,24+z,w-dx*2,420-2*z,grad(0,0,w,0,'#241912','#77603f','#d4b889','#9e7544','#48341e'))
       rect(dx+9,31+z,w-18-dx*2,406-2*z,'#1e1d1c')
       rect(dx+11,43+z,w-22-dx*2,3,'#c8a275')
       rect(dx+19,46+z,w-38-dx*2,7,'#f6e1ac')
       for(const x of [dx+15,w-dx-29]){
          rect(x,68+z,14,309-2*z,grad(x,0,x+14,0,'#c6a166','#866a45','#4f3928'))
          rect(x+4,79+z,5,179-2*z,'#fff3ce')
       }
     }
     rect(203,171,170,161,'#756149')
     for(let x=211;x<373;x+=42){
       rect(x,187,37,144,grad(x,0,x+36,0,'#161b1f','#564837','#765e43','#2e2a22'))
       rect(x-1,176,39,7,'#ffebc4')
       rect(x+4,246,2,25,'#f5ce95')
     }
     shape([[0,512],[203,332],[373,332],[w,512]],grad(0,332,0,512,'#564633','#ad9268','#76644e'))
     for(let j=0;j<6;j++)stroke([[203+34*j,332],[115*j,512]],2,'#51412c')
     for(let j=0;j<7;j++)stroke([[203-5.6*j*j,332+5*j*j],[373+5.6*j*j,332+5*j*j]],2,'#523d28')
     rect(0,0,w,512,grad(0,0,w,512,'#66798132','#d5e0bb18','#19202563'))
     c.restore();continue
   }
   rect(0,0,w,512,grad(0,0,0,512,'#142530','#74634c','#312820','#191d22'))
   for(let j=0;j<5;j++){
    const x=j*w/5
    rect(x+3,84,w/5-7,316,grad(x,0,x+w/5,0,'#332016','#9f794e','#463123'))
    for(let row=0;row<5;row++){
     let y=98+row*59
     rect(x+5,y,w/5-10,4,'#f0cf82')
     if(i===1||i===3)for(let col=0;col<6;col++){
      rect(x+8+col*(w/5-13)/6,y+10+rand()*9,10,41,['#712a15','#cfb883','#803b20','#42261d','#1c2929'][Math.floor(rand()*5)])
     }
     rect(x+6,y+50,w/5-12,5,'#2e1d13')
    }
   }
   for(let x of [w*.18,w*.5,w*.82]){
    rect(x,0,3,95,'#4d3f36');disk(x,94,25,'#ffd788');disk(x,92,19,'#fff7df')
    if(i===0){
     rect(x-42,318,85,127,'#3c3630');rect(x-42,315,85,6,'#ce9d5e')
     disk(x,274,31,'#e9d3ac');rect(x-7,296,14,19,'#936f48')
    }
   }
   rect(0,409,w,103,grad(0,412,0,512,'#2d2422','#6c6159'))
   if(i===2){rect(55,260,w-110,159,'#332922');rect(40,255,w-80,9,'#dbbb87')}
   rect(0,0,w,512,grad(0,0,w,512,'#a4cddb36','#a6b9cb1a','#040b1245','#9cbcd039'))
   for(let x of [0,w*.5-3,w-6])rect(x,0,6,512,'#16191b')
   c.restore()
  }
 }
 // The repeat has four bays and six stories. Recess and aluminum spandrels
 // remain visible at the mid LOD when the actual stone fins are culled.
 function elevations(c,r){
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   c.save();c.translate(i*160,j*176)
   c.fillStyle=['#b7ae99','#c0b49f','#c5bca9','#c6bca7'][i]
   c.fillRect(0,0,160,176)
   c.fillStyle='#a39987';for(let y=0;y<176;y+=44)c.fillRect(0,y,160,1.6)
   c.fillStyle='#766e63';c.fillRect(19,0,123,176)
   c.fillStyle='#342f2f';c.fillRect(25,0,112,176)
   c.fillStyle='#534f47';c.fillRect(29,0,104,46)
   for(let a=0;a<6;a++){
    c.fillStyle=a%2?'#393839':'#706b63';c.fillRect(31+a*16.5,2,14,40)
    c.fillStyle='#938e81';c.fillRect(31+a*16.5,3,1.8,37)
   }
   const g=c.createLinearGradient(0,46,0,173)
   g.addColorStop(0,'#161d23');g.addColorStop(1,r()<.16?'#8a806b':['#334754','#384853','#45515b','#445562'][i])
   c.fillStyle=g;c.fillRect(30,50,100,121)
   if(r()<.49){
    c.fillStyle=r()<.72?'#82837d':'#9d9482'
    c.fillRect(31,50,97,15+r()*62)
   }
   c.fillStyle='#282a2b';c.fillRect(29,107,102,5);c.fillRect(79,48,3,126)
   c.fillStyle='#afa793';c.fillRect(27,172,107,3)
   c.fillStyle='#090b1036';c.fillRect(27,0,10,174)
   c.restore()
  }
 }
 // A separate lightweight tower material keeps the retail and garden atlases
 // out of the skyline pass. Every setback gets its own whole window bays.
 const skylineBank=new WeakMap()
 function highrise(k){
   let rows=skylineBank.get(k.shared)
   if(rows)return rows
   const T=k.T,q=new T.PlaneGeometry(),M=new T.Matrix4(),rand=k.rng(305143)
   const facade=typeof document==='undefined'?null:k.tex(640,1056,c=>elevations(c,rand))
   if(facade){
     facade.wrapS=facade.wrapT=T.RepeatWrapping
     facade.anisotropy=k.eco?2:6
   }
   const far=new T.MeshStandardMaterial({map:facade,roughness:.633})
   const profile=far.clone()
   far.name='Rockefeller • masonry ribbons'
   profile.name='Rockefeller • casements'
   profile.userData.noShadow=true
   profile.customProgramCacheKey=()=>'Rockefeller window bays 4'
   profile.onBeforeCompile=s=>{
     if(!facade)return
     window.CityLocalGlass?.(k,s,true)
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 plazaV=normalize(vViewPosition);
       vec3 plazaP=cameraPosition-inverseTransformDirection(plazaV,viewMatrix)*length(vViewPosition);
       vec3 plazaN=inverseTransformDirection(normal,viewMatrix);
       vec3 plazaR=inverseTransformDirection(reflect(-plazaV,normal),viewMatrix);
       vec2 ij=vMapUv*vec2(4.,6.),bay=fract(ij),aa=min(vec2(.125),fwidth(ij));
       float edge=pow(1.-clamp(abs(dot(plazaV,normal)),0.,1.),3.3);
       float keep=1.-smoothstep(.164,.54,aa.x+aa.y);
       float glass=smoothstep(.177-aa.x,.201+aa.x,min(bay.x,1.-bay.x));
       glass*=smoothstep(.024-aa.y,.049+aa.y,bay.y)*(1.-smoothstep(.691-aa.y,.725+aa.y,bay.y));
       glass*=smoothstep(.004-aa.x,.018+aa.x,abs(bay.x-.5))*smoothstep(.006-aa.y,.022+aa.y,abs(bay.y-.378));
       float room=fract(sin(dot(floor(ij),vec2(26.164,19.531)))*14717.29);
       float pale=fract(sin(dot(floor(ij),vec2(76.315,17.353)))*3477.581);
       vec3 sky=mix(vec3(.122,.143,.162),vec3(.452,.555,.668),smoothstep(-.017,.25,plazaR.y));
       #ifdef CITY_LOCAL_GLASS
         if(keep*glass>.017){
           vec2 slope=vec2(dot(plazaR.xz,vec2(plazaN.z,-plazaN.x)),plazaR.y)/max(.087,dot(plazaN,plazaR));
           slope.x+=.004*sin(bay.x*12.556)*sin(bay.y*11.61);
           sky=mirrorVista(plazaP,plazaN,slope,sky,sky,.94);
         }
       #endif
       float slat=step(.473,room)*smoothstep(.167+.521*pale-aa.y,.187+.521*pale+aa.y,bay.y);
       float lamp=step(.918,pale)*smoothstep(.472,.501,bay.y)*(1.-smoothstep(.534,.546,bay.y));
       float recess=smoothstep(.136,.271,min(bay.x,1.-bay.x));
       vec3 inside=mix(vec3(.017,.017,.021),vec3(.164,.151,.134),slat);
       inside+=(1.-slat)*lamp*vec3(.69,.509,.278);
       #ifdef CITY_INTERIOR
         sky=nxOutside(sky);
         inside=nxOutside(inside);
       #endif
       vec3 tint=inside+vec3(.931,.978,1.)*sky*(.139+.337*edge);
       outgoingLight*=.968+.076*room;
       outgoingLight=mix(outgoingLight,tint*(.62+.38*recess),glass*keep);
       #include <opaque_fragment>`)
   }
   // Both levels of detail use the same four-by-six painted grid. The
   // opening stops below the next spandrel, with a vertical sash and a
   // meeting rail. As the tower recedes, integrate those widths per pixel.
   if(k.night&&facade)for(const mat of [profile,far]){
      const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey()
      mat.customProgramCacheKey=()=>key+'/Rockefeller evening'
      mat.onBeforeCompile=function(s,renderer){
         prior.call(this,s,renderer);k.night.emission(s)
         const vars='varying vec2 rcCourse;\n'
         s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           rcCourse=vec2(floor(dot(position.xz,normal.xz)*.573+31.5),position.y);
         `)
         s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
           if(nxCycle.x>.0){
             vec2 bays=vMapUv*vec2(4.,6.);
             vec2 delta=fwidth(bays);
             vec2 st=bays+vec2(.0,.128);
             vec2 opening=nxOpening(st,vec2(.618,.668),delta);
             vec2 bars=nxOpening(st-vec2(.0,.006),vec2(.023,.034),delta);
             vec2 aperture=max(vec2(0.),opening-bars);
             float glassArea=aperture.x*aperture.y;
             // The upper setbacks are visible beyond the Channel Gardens.
             float h=rcCourse.y,crown=smoothstep(187.,241.,h);
             float bank=1.-smoothstep(.192,.487,abs(fract(.2*bays.x)-.5));
             float uplight=.04+.061*smoothstep(106.,121.,h)+.292*crown;
             float pier=(.476+.524*bank)*(1.-glassArea);
             vec3 lamp=nxTenancy(bays,rcCourse.x,.927,delta);
             float blind=smoothstep(.061,.332,diffuseColor.r);
             outgoingLight+=lamp*glassArea*(.977-.529*blind);
             outgoingLight+=diffuseColor.rgb*vec3(1.11,.848,.589)*uplight*pier*nxCycle.x;
           }
           #include <opaque_fragment>
         `)
      }
   }
   function rect(w,h,n,r,seed,lod){
     const uv=q.attributes.uv
     const u=seed/4,v=seed/6
     uv.setXY(0,u,v+r/6);uv.setXY(1,u+n/4,v+r/6);uv.setXY(2,u,v);uv.setXY(3,u+n/4,v)
     k.add(q,lod===2?far:profile,M.makeScale(w,h,1))
   }
   function wall(x,z,w,d,lo,hi,r,narrow=false,lod=2){
     const h=hi-lo,y=lo+h/2
     k.plane(x,hi,z,w,d,0x807a72,0,-Math.PI/2)
     if(!(lo===7.72&&w===89.25))k.plane(x,lo,z,w,d,middle,0,Math.PI/2)
     for(let i=0;i<4;i++){
       if(i===1&&lo===7.72&&w===89.25){
          const edge=x+w/2
          for(let s of [-1,1])k.group(edge,y,z+s*22.167,Math.PI/2,()=>{
             rect(12.846,h,6,6,s*18,lod)
          })
          continue
       }
       const a=i*Math.PI/2,L=i%2?d:w,D=i%2?w:d
       const n=Math.max(1,Math.round((L-1)/(narrow?2.48:2.08)))
       k.group(x+Math.sin(a)*D*.5,y,z+Math.cos(a)*D*.5,a,()=>{
           rect(L-1,h-.506,n,r,Math.floor(hi*.57)+i*37,lod)
           for(let t of [-1,1]){
             k.plane(t*(L*.5-.25),0,0,.5,h,limestone)
             k.plane(0,t*(h*.5-.1265),0,L-1,.253,t>0?pale:middle)
           }
           if(lod===2){
             k.plane(0,h*.5-.246,.113,L,.465,0xbab09f)
             if(h>14){
               const count=Math.floor(n/5)
               for(let j=1;j<=count;j++){
                 const dx=5*j
                 if(dx>=n-1)continue
                 k.plane((L-1)*(dx/n-.5),0,.136,.514,h-.537,0xd6c8ab)
               }
             }
           }
       })
     }
   }
   rows={wall,profile,far}
   skylineBank.set(k.shared,rows)
   return rows
 }
 // Observatory levels 67, 69 and 70. The terracotta walks, glass
 // windbreaks, framing, service deck and aerials are exterior details.
 function roof(k,lod){
    const B=k.box,P=k.plane,R=k.rod,G=k.group,m=highrise(k),T=k.T
    const copper=0x966f5c,rim=0x574738,iron=0x353536
    if(!m.letters){
       const map=typeof document==='undefined'?null:k.tex(512,128,(c,w,h)=>{
          c.font='84px Arial';c.textAlign='center';c.textBaseline='middle'
          c.shadowColor='#1d1917';c.shadowOffsetX=2;c.shadowOffsetY=2;c.fillStyle='#fffcf5'
          c.fillText('C O M C A S T',256,86,500)
          const colors=['#e38c45','#df594f','#a5509e','#5b86ae','#69a895','#adb660']
          for(let j=0;j<6;j++){
            c.save();c.translate(256,51);c.rotate((j-2.5)*.454)
            c.fillStyle=colors[j];c.beginPath();c.ellipse(0,-26,5.58,19.183,0,0,2*Math.PI);c.fill();c.restore()
          }
       })
       m.letters=new T.MeshStandardMaterial({map,alphaTest:.219,emissiveMap:map,emissive:0xaaa597})
       k.night?.tint(m.letters,'sign',1.19)
       m.letters.userData.noShadow=true
    }
    observation(k,lod,m.letters)
 }
 // The December 2021 and April 2022 LPC submissions for 30 Rockefeller
 // Plaza show the U-shaped terrace, Beam and the revised 70th floor.
 // West is -X, north is -Z. v measures south of the roof centreline.
 const floorY=.116
 const Y67=245.66,Y69=250.81,Y70=254.52,ax=-70,az=-5.46,podRise=9.144
 const flights=[
   {x:-79.08,v:7.02,ux:0,uz:-1,len:8.52,w:3.91,n:30,y:Y67,end:Y69},
   {x:-48.05,v:-.825,ux:-1,uz:0,len:6.47,w:2.42,n:22,y:Y69,end:Y70}
 ]
 let raised=0
 const pods=new Set()
 function extend(t){
   raised=Math.max(0,Math.min(1,t))*podRise
   for(let move of pods)move(raised)
 }
 const hallCall={x:-71.156,z:-11.598,y:floorY},lookout={...hallCall,y:Y67}
 const lowerShuttle={x:-43.25,z:az+2.614,y:Y69},upperShuttle={x:-39.24,z:az,y:Y70}
 const pod={x:ax,z:az,y:Y70}
 const visitorLifts=[
   {name:'Top of the Rock',...hallCall,r:1.78,to:{...lookout,yaw:1.643,pitch:.015,fov:73},duration:6,fromFloor:1,toFloor:67},
   {name:'30 Rock lobby',...lookout,r:1.726,to:{...hallCall,yaw:0,pitch:.021,fov:74},duration:6,fromFloor:67,toFloor:1},
   {name:'Open observation deck',...lowerShuttle,r:1.29,to:{...upperShuttle,yaw:1.57,pitch:-.087,fov:72},duration:2,fromFloor:69,toFloor:70},
   {name:'Grand viewing terrace',...upperShuttle,r:1.48,to:{...lowerShuttle,yaw:Math.PI,pitch:-.068,fov:72},duration:2,fromFloor:70,toFloor:69},
   {name:'Skylift',...pod,r:1.159,to:{...pod,y:Y70+podRise,yaw:3.016,pitch:-.159,fov:74},duration:12,fromFloor:70,toFloor:71,openAir:true,turns:1,progress:t=>extend(t)},
   {name:'Skylift return',...pod,y:Y70+podRise,r:1.698,to:{...pod,yaw:1.57,pitch:-.076,fov:74},duration:9,fromFloor:71,toFloor:70,openAir:true,turns:1,progress:t=>extend(1-t)}
 ]
 const viewers=[[-64.21,-1],[-47.5,1],[-58.855,1],[-74.87,1],[-33.652,-1],[-23.549,1],[-19.415,-1]]
 const shafts=[[-64,1],[-59,1],[-54,1],[-49,1],[-44,1],[-64,-1],[-59,-1],[-54,-1],[-49,-1],[-44,-1]]
 function levelAt(x,z,eye){
    const v=z-az,a=Math.abs(v),feet=eye-1.655,r=Math.hypot(x-ax,v)
    if(x< -88.1||x> -12.494||a>11.164)return null
    if(raised>1&&Math.abs(feet-Y70)<.41&&r>1.85)extend(0)
    if(feet>Y70+.66)return r<1.402&&raised>.59?Y70+raised:null
    for(let f of flights){
       if(feet<f.y-.713||feet>f.end+.713)continue
       const h=(x-f.x)*f.ux+(v-f.v)*f.uz,t=Math.abs((x-f.x)*f.uz-(v-f.v)*f.ux)
       if(h<-.13||h>f.len+.13||t>f.w*.5+.207)continue
       if(t>f.w*.5-.222||f.n===30&&t<.219)return null
       return f.y+Math.max(0,Math.min(f.n,Math.ceil(h*f.n/f.len)))*(f.end-f.y)/f.n
    }
    if(Math.abs(feet-Y70)<.71){
       if(x< -83.565||a>3.298)return null
       if(r<1.762){
          if(raised>.38)return null
          // The gated side of the circular platform faces east.
          if(r>1.29&&!(x>ax&&a<.638))return null
          return Y70+raised
       }
       if(x> -46.847&&x< -40.518&&a<1.83)return null
       if(x< -81.102&&a<2.415)return null
       if(a>2.343&&viewers.some(([u,s])=>Math.abs(x-u)<.55&&v*s>0))return null
       return Y70
    }
    if(Math.abs(feet-Y69)<.71){
       if(x> -36.079||x< -88.027||a>10.957)return null
       if(x< -81.089&&a<2.418)return null
       if(x> -84.56&&x< -35.633&&a>3.384&&a<4.397){
          if(![-74.182,-47.121,-39.373].some(u=>Math.abs(u-x)<1.051))return null
       }
       if(x> -71.898&&x< -55.486&&a<3.729)return null
       if(x> -46.68&&x< -40.604&&a<1.709)return null
       if(x> -62.497&&x< -48.751&&v< -6.863&&v> -9.44)return null
       if(a<4.971&&v>3.912&&[-67.44,-58.43,-42.586].some(u=>Math.abs(u-x)<2.074))return null
       return Y69
    }
    if(Math.abs(feet-Y67)>.71||x< -87.845||x>(a<3.426?-12.584:-15.915)||a>10.928)return null
    if(x> -36.101&&x< -35.024&&a>3.826&&Math.abs(a-7.55)>1.06)return null
    if(x> -35.955&&a>3.372&&a<4.358&&Math.abs(x+25.301)>1.056)return null
    if(x> -76.723&&x< -72.331&&v> -8.314&&v< -3.96)return null
    if(x> -67.443&&x< -45.497&&a<1.825)return null
    if(a>3.048&&a<4.189&&shafts.some(([u,s])=>Math.abs(x-u)<.594&&v*s>0))return null
    if(x> -27.946&&a>1.831&&a<3.961){
       if([-22.23,-17.676,-14.392].some(u=>Math.abs(x-u)<1.562))return null
       if(a>2.53&&(Math.abs(x+27.346)<.577||Math.abs(x+19.939)<.577))return null
    }
    if(a<1.837&&x> -33.272&&x< -28.689)return null
    return Y67
 }
 // 67 arrival gallery and east terraces, 69 grand promenade, 70 open
 // promenade. Full-height glazing only on the two lower terraces.
 function observation(k,lod,billboard){
   const {T,box:B,rod:R,plane:P,group:G}=k,A=Math.PI,Q=A/2,S=[-1,1],D=0x28292d
   const near=lod===0,fine=near&&!k.eco,clay=0xb97f66,steel=0x919397
   // Preserve the first two setbacks and thin, linear upper profile even
   // beyond walking distance. Do not instantiate the interior map here.
   if(lod===2){
      const {wall}=highrise(k)
      wall(-62.18,az,53.32,23.21,245.52,Y69,1)
      wall(-48.34,az,72.54,7.94,Y69,Y70,1)
      wall(-23.93,az,23.73,7.75,245.52,Y69,1)
      for(let s of S){
         P(-50.45,248.16,az+s*12.111,19.536,4.883,billboard,s>0?0:A)
         B(-61.9,Y69+.436,az+s*11.46,52.85,.907,.369,limestone)
         B(-48.27,Y70+.414,az+s*3.826,72.633,.838,.338,pale)
         B(-25.114,Y67+.031,az+s*7.74,19.871,.174,7.375,clay)
      }
      B(-43.65,Y70+1.723,az,5.735,3.446,3.015,alloy)
      return
   }
   const {art,plane,tiles,m,shade}=api(k,lod)
   const labels=['TOP OF THE ROCK','67    •    ARRIVALS','69    •    TERRACE','70    •    OBSERVATION DECK',
     'SKYLIFT','THE BEAM','THE WEATHER ROOM','ELEVATOR   •   LOBBY',
     'TERRACES   69   &   70    ›','UP   70    ›','‹    DOWN   67','‹    ELEVATOR    ›',
     'NORTH    •    CENTRAL PARK','SOUTH    •    EMPIRE STATE','‹    RETURN TO 69','‹    EAST TERRACES    ›']
   if(!m.tour){
     const map=typeof document==='undefined'?null:k.tex(512,512,c=>{
        c.font='bold 21px Arial';c.textAlign='center';c.textBaseline='middle'
        labels.forEach((t,i)=>{
           const y=32*i
           c.fillStyle='#20262a';c.fillRect(0,y,512,32)
           c.fillStyle='#af9358';c.fillRect(0,y+1,512,1);c.fillRect(0,y+30,512,1)
           c.fillStyle='#fff5d6';c.fillText(t,256,y+16.5,473)
        })
     })
     m.tour=new T.MeshBasicMaterial({map})
     const deck=typeof document==='undefined'?null:k.tex(512,512,c=>{
        const rng=k.rng(7067)
        c.fillStyle='#694a40';c.fillRect(0,0,512,512)
        for(let i=0;i<10;i++)for(let j=0;j<10;j++){
          const x=i*51.2,y=j*51.2,n=168+Math.floor(rng()*24)
          c.fillStyle='rgb('+n+','+(n-67)+','+(n-83)+')';c.fillRect(x+.69,y+.85,50,49.9)
          c.fillStyle='#ffcba691';c.fillRect(x+1.4,y+1.7,48.1,.72)
          c.fillStyle='#e3b19470';c.fillRect(x+1.4,y+2,.83,47.2)
          for(let a=0;a<80;a++){
             c.fillStyle=rng()>.51?'#713f2536':'#e8c4aa45'
             c.fillRect(x+49*rng(),y+49*rng(),rng()*2.5,.65+rng()*1.4)
          }
        }
     })
     if(deck){deck.wrapS=deck.wrapT=T.RepeatWrapping;deck.anisotropy=k.eco?2:8}
     m.prom=new T.MeshStandardMaterial({map:deck,roughness:.674,bumpMap:deck,bumpScale:.014})
     m.prom.onBeforeCompile=s=>{k.weather?.bind(s,'terrace');k.night?.ground(s)}
     m.wind=new T.MeshStandardMaterial({color:0x719ca6,transparent:true,depthWrite:false,opacity:.084,roughness:.216,metalness:.38,side:T.DoubleSide})
     m.wind.userData.noShadow=true
     m.wind.onBeforeCompile=s=>{
        const sky=k.daylight?.uniforms?.nySkyLight
        if(sky)s.uniforms.rcSkyLight=sky
        s.fragmentShader=(sky?'uniform vec3 rcSkyLight;\n':'const vec3 rcSkyLight=vec3(1.);\n')+
        s.fragmentShader.replace('#include <opaque_fragment>',`
           float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.18);
           vec3 D=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
           vec3 light=mix(vec3(.056,.096,.104),vec3(.43,.608,.758),smoothstep(-.08,.32,D.y));
           #ifdef NY_SKY_AVAILABLE
             light=nySky(D,light,2.34);
           #else
             light*=rcSkyLight;
           #endif
           outgoingLight=.35*outgoingLight+light;
           diffuseColor.a=.086+edge*.46;
           #include <opaque_fragment>`)
        k.weather?.glazing?.(s,'rock')
        k.skyProbe?.(s)
     }
   }
   const tag=(i,x,y,z,w,h)=>plane(x,y,z,w,h,m.tour,.006,1-(i+1)/16+.001,.994,1-i/16-.001)
   const runs=(a,b,y,l,r,mat)=>{
      const x=(a+b)/2,z=(l+r)/2,w=b-a,d=r-l
      B(x,y-.117,z,w,.224,d,mat?clay:middle)
      if(mat)plane(x,y,z,w,d,m.prom,a/3.515,l/3.515,b/3.515,r/3.515,-Q)
      else tiles(x,z,w,d,y)
   }
   // Low limestone coping with repeated cast aluminium shields and
   // rimless laminated panes. The upper promenade has a waist-high rail.
   // A rolled, fluted chevron with a central ridge. Each facet gets a
   // separate normal; the old rail pierced the shield on the inside.
   const shield=new T.BufferGeometry(),relief=[]
   if(near){
     const ring=[[-.244,1.167],[-.098,1.228],[0,1.244],[.098,1.228],[.244,1.167],
       [.214,.956],[.137,.829],[0,.731],[-.137,.829],[-.214,.956]]
     for(let i=0;i<ring.length;i++){
       const [x,y]=ring[i],[X,Y]=ring[(i+1)%ring.length]
       const facet=(r,v,u,t)=>[r*u,.998+(v-.998)*u,t]
       for(const [s1,z1,s2,z2] of [[1,-.165,.836,-.196],[.836,-.196,.712,-.18],[.712,-.18,.008,-.24]]){
         const a=facet(x,y,s1,z1),b=facet(X,Y,s1,z1),c=facet(x,y,s2,z2),d=facet(X,Y,s2,z2)
         relief.push(...a,...b,...c,...c,...b,...d)
       }
     }
     shield.setAttribute('position',new T.Float32BufferAttribute(relief,3));shield.computeVertexNormals()
   }
   function edge(x,y,v,w,a,upper=false){
     const n=Math.max(1,Math.round(w/(upper?2.69:2.347))),d=w/n
     G(x,y,v,a,()=>{
       B(0,.261,.081,w,.641,.447,limestone)
       B(0,.604,.068,w+.137,.093,.497,pale)
       B(0,.226,-.186,w,.292,.131,0x666463)
       if(upper){
         B(0,1.083,-.114,w,.093,.074,alloy)
         B(0,1.144,-.114,w,.039,.093,silver)
         B(0,.816,-.123,w,.051,.062,steel)
       }else if(!near)P(0,1.551,-.266,w,2.721,m.wind)
       if(!near)return
       for(let i=0;i<n;i++){
          const u=(i+.5)*d-w*.5
          B(u,.939,.175,.632,.692,.428,limestone)
          B(u,1.291,.171,.649,.081,.457,pale)
          B(u,.964,-.079,.539,.588,.156,0x57524a)
          if(upper||fine)k.add(shield,0xa69d8c,m.M.makeTranslation(u,0,0))
          else{
             // Three low-cost lozenges preserve the cast shield in Eco.
             P(u,.995,-.169,.365,.365,0x958f81,A,0,.785)
             P(u,.994,-.173,.289,.289,0xb8ac97,A,0,.785)
             P(u,.975,-.177,.181,.181,0x99988e,A,0,.785)
          }
          P(u,1.225,-.187,.568,.046,0x988f82,A)
          P(u,.699,-.171,.556,.044,0x7d7973,A)
          if(upper){
             B(u-d*.5,.89,-.131,.047,.509,.057,alloy)
             shade(u,.017,-.24,1.424,1.489)
          }else{
             // Two exposed laminate edges, separated by an open slot.
             // A horizontal safety rail belongs only on the open 70th.
             P(u,1.628,-.266,d-.062,2.563,m.wind)
             B(u,2.908,-.266,d-.062,.006,.027,0x91b7b4)
             B(u,.371,-.274,d-.043,.089,.066,0x697679)
             for(const s of S){
                const t=u+s*(d*.5-.032)
                B(t,1.645,-.266,.009,2.519,.029,0x437069)
                B(t-s*.103,.509,-.264,.09,.203,.097,steel)
                if(fine)P(t-s*.103,.514,-.316,.067,.17,silver,A)
             }
          }
       }
     })
   }
   function liftDoor(x,y,v,a,name){
     G(x,y,v,a,()=>{
       B(0,1.726,.011,2.743,3.462,.083,D)
       for(let s of S){
          B(s*.51,1.432,.086,.992,2.842,.089,bronze)
          B(s*1.032,1.432,.159,.053,2.878,.052,brass)
          B(s*1.166,1.386,.141,.109,.376,.041,alloy)
          B(s*1.166,1.391,.168,.056,.072,.022,m.pearl)
          if(near)for(let i=0;i<4;i++)P(s*(.073+i*.089),1.394,.147,.032,2.672,brass)
       }
       B(0,.054,.136,2.075,.053,.24,alloy)
       tag(name,0,3.118,.081,2.427,.293)
       B(0,3.358,.127,2.703,.067,.172,m.pearl)
     })
   }
   // Cut openings through both slabs. Stepped treads and the navigation
   // surface share a profile to avoid catching on a moving level boundary.
   function stairs(f){
      const {x,v,w,y,end,n,len,ux,uz}=f,d=len/n,h=(end-y)/n,esc=n===30
      G(x,y,v,esc?0:Q,()=>{
        for(let i=0;i<n;i++){
           const u=(i+.5)*d,H=(i+1)*h
           B(0,H-.153,-u,w,.304,d-.0001,esc?steel:pale)
           if(near){
              B(0,H-.016,-u+d*.5-.037,w,.039,.068,esc?D:alloy)
              P(0,H-h*.42,-u+d*.5-.001,w,.089,esc?0x525456:middle)
           }
        }
        const slope=Math.atan2(end-y,len),L=Math.hypot(len,end-y)
        B(0,(end-y)/2-.311,-len/2,w,.42,L+.118,D,0,slope)
        for(let s of (esc?[-1,0,1]:S)){
           const X=s*(w/2-.05)
           B(X,(end-y)/2+.558,-len/2,.118,.768,L,esc?alloy:limestone,0,slope)
           for(let a of [.216,1.061])B(X,(end-y)/2+a,-len/2,.157,.117,L+.447,a>.3?D:silver,0,slope)
           for(let t of [0,1])B(X,(end-y)*t+.571,-len*t,.161,1.081,.22,steel)
           if(!s)continue
           B(X,end-y+.541,-len/2,.081,1.09,len,pale)
           B(X,end-y+1.096,-len/2,.099,.086,len,silver)
        }
        B(0,end-y+.536,0,w,.999,.151,pale)
        B(0,end-y+1.078,0,w,.086,.177,alloy)
        if(near){
          B(0,2.763,.241,w,.447,.118,D)
          tag(esc?8:9,0,2.781,.312,w-.166,.288)
          const rise=end-y-3.12
          for(let s of S)B(s*w*.432,2.93+rise/2,.247,.034,rise+.196,.036,bronze)
          G(0,2.77,.169,A,()=>tag(esc?10:14,0,0,0,w-.166,.292))
        }
      })
   }
   function screen(x,y,z,w,h,a,gaps=[]){
      G(x,y,z,a,()=>{
         let last=-w*.5
         for(const gap of [...gaps.sort((a,b)=>a-b),w*.5+1.339]){
            const span=gap-1.339-last
            if(span>.01){
               const mid=last+span*.5,n=Math.ceil(span/2.222)
               P(mid,h/2,0,span,h,m.wind)
               for(let Y of [.228,h-.266])B(mid,Y,0,span,.487,.214,limestone)
               B(mid,2.976,.027,span,.133,.228,bronze)
               for(let j=0;j<=n;j++){
                  const X=last+span*j/n
                  B(X,h*.5,0,.126,h,.184,bronze)
                  if(near)B(X,h*.5,.108,.043,h,.039,brass)
               }
            }
            if(gap<w*.5)B(gap,h/2+1.454,0,2.683,h-2.908,.237,limestone)
            last=gap+1.339
         }
      })
   }
   G(0,0,az,0,()=>{
      runs(-88.84,-35.52,Y67,-11.702,11.702,false)
      runs(-35.52,-15.16,Y67,-11.702,-3.936,true)
      runs(-35.52,-15.16,Y67,3.936,11.702,true)
      runs(-35.52,-12.08,Y67,-3.936,3.936,false)
      B(-88.539,Y67+2.61,0,.626,5.357,23.717,limestone)
      for(let s of S)k.phases(function terraceParapets(){
         const a=s<0?A:0
         screen(-62.11,Y67,s*11.623,52.926,Y69-Y67,a)
         edge(-25.314,Y67,s*11.563,20.554,a)
         edge(-15.283,Y67,s*7.781,7.606,Q)
         screen(-35.55,Y67,s*7.774,7.589,Y69-Y67,Q,[s*.222])
         G(-50.45,245.623,s*11.927,a,()=>{
          B(0,.211,.218,32.07,.223,1.056,bronze)
          P(0,2.729,.653,19.536,4.883,billboard)
          if(near){
             for(let j=-11;j<=11;j++)B(j*1.327,.516,.547,.814,.292,.547,alloy,0,-.51)
             for(let j=-4;j<=4;j++)B(j*2.241,1.248,.179,.111,2.394,.101,D)
          }
         })
         screen(-23.866,Y67,s*3.936,23.371,Y70-Y67,a,[(25.301-23.866)*-s])
         edge(-62.17,Y69,s*11.614,53.264,a)
         edge(-35.69,Y69,s*7.726,7.733,Q)
         screen(-60.102,Y69,s*3.923,48.884,Y70-Y69,a,[-74.182,-47.121,-39.373].map(X=>(X+60.102)*s))
         edge(-48.289,Y70,s*3.815,72.511,a,true)
      })
      k.phases(function balconiesAndStairs(){
      screen(-12.149,Y67,0,7.821,Y70-Y67,Q)
      edge(-88.722,Y69,0,23.124,-Q)
      edge(-84.423,Y70,0,7.602,-Q,true);edge(-12.157,Y70,0,7.602,Q,true)
      // Two west escalators, the east stair, and a shuttle elevator.
      runs(-88.84,-81.035,Y69,-11.747,11.747,true)
      runs(-81.035,-77.125,Y69,-11.747,-1.5,true)
      runs(-81.035,-77.125,Y69,7.02,11.747,true)
      runs(-77.125,-35.56,Y69,-11.747,11.747,true)
      runs(-84.55,-54.52,Y70,-3.963,3.963,true)
      runs(-54.52,-48.05,Y70,-3.963,-2.035,true)
      runs(-54.52,-48.05,Y70,.385,3.963,true)
      runs(-48.05,-12.07,Y70,-3.963,3.963,true)
      flights.forEach(stairs)
      B(-74.523,Y67+2.481,-6.138,3.764,4.977,3.894,granite)
      liftDoor(-72.621,Y67,-6.138,Q,7)
      B(-56.47,Y67+2.439,0,21.447,4.87,3.08,granite)
      // Complete the heavy upper-floor furnishings in subsequent phases.
      B(-63.632,Y69+1.729,0,15.631,3.479,7.38,limestone)
      B(-82.81,Y69+3.53,0,2.984,7.075,4.062,alloy)
      B(-43.657,Y69+3.538,0,5.394,7.136,2.914,granite)
      B(-43.657,Y70+3.417,0,5.819,.245,3.425,middle)
      liftDoor(-43.25,Y69,1.484,0,3)
      liftDoor(-40.933,Y70,0,Q,14)
      if(near){
         // A pale coffered underside over the arrival concourse.
         P(-56.43,Y69-.252,0,41.024,22.774,0xdacdb4,0,Q)
         B(-82.513,Y69-.242,0,2.374,.083,20.984,limestone)
         for(let [x,s] of shafts){
           B(x,Y67+2.462,s*3.584,.717,4.963,.731,limestone)
           B(x,Y67+.235,s*3.584,.806,.484,.821,bronze)
           B(x,Y67+4.651,s*3.584,.976,.571,.913,brass)
           B(x,Y67+4.551,s*3.584,.885,.257,.878,bronze)
           B(x,Y67+.495,s*3.584,.789,.061,.799,brass)
           shade(x,Y67+.017,s*3.584,2.142,2.227)
           if(fine)for(let t of S){
             P(x+t*.255,Y67+2.446,s*3.21,.022,3.846,0xa09582,s<0?0:A)
             P(x+t*.255,Y67+2.446,s*3.952,.022,3.846,0x968872,s<0?A:0)
           }
         }
         for(let s of S){
            const a=s<0?A:0
            G(-56.47,Y67,s*1.581,a,()=>{
               B(0,2.814,.041,21.483,.281,.139,bronze)
               B(0,.345,.091,21.46,.156,.188,bronze)
               B(0,.433,.137,21.439,.038,.071,brass)
               B(0,2.636,.104,21.454,.041,.112,m.pearl)
               crystalWall(s)
               for(let u of [-7.678,0,7.553]){
                 B(u,3.112,.097,5.689,.539,.122,0x282625)
                 B(u,3.593,.169,5.642,.063,.198,brass)
               }
               B(0,3.559,.127,21.519,.116,.254,m.pearl)
               tag(s===1?0:1,0,3.158,.184,5.314,.486)
               tag(s<0?7:8,-7.678,3.158,.184,4.959,.415)
               tag(15,7.553,3.158,.184,4.848,.424)
            })
            for(let j=0;j<13;j++){
               const x=-73.128+j*2.992
               B(x,Y67+4.768,s*7.533,.684,.246,6.734,pale)
               B(x,Y67+4.636,s*7.533,.132,.058,5.779,m.pearl)
            }
            for(let j=0;j<5;j++){
               const x=-33.67+j*4.749
               B(x,Y67+4.389,s*3.878,.489,8.667,.564,limestone)
               for(let z of [1.653,6.345])B(x,Y67+z,s*4.261,.091,1.98,.261,brass)
            }
            for(let j=0;j<7;j++){
               const x=-70.997+j*2.442
               B(x,Y69+1.792,s*3.976,.713,3.586,.449,pale)
               B(x,Y69+3.088,s*4.194,.969,.353,.162,limestone)
            }
            G(-63.263,Y69,s*4.043,a,()=>tag(s>0?13:12,0,3.082,.285,5.229,.347))
            for(let j=0;j<9;j++)B(-46.074+j*.588,Y70+1.693,s*1.495,.388,3.113,.101,alloy)
         }
      }
      },function weatherRoom(){weather()},function terraceFixtures(){details()})
   })
   // A continuous run of folded, luminous glass faces wraps each side
   // of the arrival core. The carved facets catch the view as you pass.
   function crystalWall(side){
      if(!m.crystal){
        m.crystal=new T.MeshStandardMaterial({vertexColors:true,metalness:.23,roughness:.263})
        m.crystal.onBeforeCompile=s=>{
          s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 refl=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
            float slit=fract(4.25*refl.x+refl.y*.311);
            float strip=smoothstep(.28,.375,slit)*(1.-smoothstep(.491,.601,slit));
            float skylight=smoothstep(-.014,.34,refl.y);
            float arc=smoothstep(.918,.964,abs(sin(refl.y*3.14+refl.x*9.)));
            float fibres=fract((refl.x+.22*refl.y)*11.7);
            float etch=smoothstep(.28,.42,fibres)*(1.-smoothstep(.42,.609,fibres));
            outgoingLight=outgoingLight*.382+diffuseColor.rgb*(.326+.179*strip+.276*skylight+.125*etch)+.172*arc*strip;
            #include <opaque_fragment>`)
        }
      }
      const rng=k.rng(side>0?37644:36521)
      const n=48,r=6,points=[],tints=[],color=new T.Color(),Q=[]
      for(let i=0;i<=n;i++)for(let j=0;j<=r;j++){
        const u=i/n,h=j/r,y=.451+2.16*h
        Q.push([21.348*(u-.5),y+(j&&j<r?.183*Math.sin(i*.483+j*.347):0),
          .073+(i%2?.063:.004)+rng()*.037])
      }
      function facet(a,b,c){
        points.push(...Q[a],...Q[b],...Q[c])
        color.setHex([0x99b2b5,0xa5b3ba,0xbbcfc9,0xc1c9c2,0x9daaaa,0x84979d,0xbeccc2][Math.floor(rng()*7)])
        for(let i=0;i<3;i++)tints.push(color.r,color.g,color.b)
      }
      for(let i=0;i<n;i++)for(let j=0;j<r;j++){
        const k=i*(r+1)+j,l=k+r+1
        if((j+i)%2){facet(k,l,k+1);facet(k+1,l,l+1)}
        else{facet(k,l,l+1);facet(k,l+1,k+1)}
      }
      const sheet=new T.BufferGeometry()
      sheet.setAttribute('position',new T.Float32BufferAttribute(points,3))
      sheet.setAttribute('color',new T.Float32BufferAttribute(tints,3));sheet.computeVertexNormals()
      k.add(sheet,m.crystal);sheet.dispose()
      for(let i=-4;i<=4;i++){
         const u=i*2.368
         B(u,1.533,.135,.027,2.164,.104,0x889797)
         for(let j=0;j<5;j++){
           const d=.018+.034*rng()
           P(u+rng()*1.62-.823,.632+rng()*1.798,.184,d,d,m.pearl,0,0,.785)
         }
      }
   }
   function weather(){
     // A double-height cafe beside the east terraces. Tall glazed bays,
     // warm-metal counter, leather booths and a narrow central aisle.
     if(!near)return
     const walnut=0x533225,cognac=0x975c39,chestnut=0x764833,br=0xb07c43
     G(-30.96,Y67,0,0,()=>{
       B(-1.853,4.252,0,.367,8.631,3.037,pale)
       B(-1.581,2.782,0,.559,5.633,3.131,walnut)
       B(-1.288,2.39,0,.048,2.441,2.784,0x282932)
       for(let s of S){
          B(-1.87,4.071,1.51*s,.343,8.071,.143,br)
          B(-1.252,2.471,s*1.314,.145,3.141,.066,brass)
          B(-1.161,2.51,s*1.366,.062,2.886,.04,m.pearl)
          B(-.057,.596,s*1.496,3.669,1.052,.061,chestnut)
       }
       B(1.627,.529,0,.776,1.048,3.081,walnut)
       B(1.615,1.087,0,.976,.108,3.173,0xd2b894)
       B(2.085,.588,0,.078,.937,3.022,chestnut)
       if(fine)for(let i=-17;i<=17;i++)B(2.121,.581,i*.085,.049,.953,.022,br)
       B(2.128,1.061,0,.058,.085,3.096,brass)
       for(let j=0;j<3;j++){
          B(-1.175,1.641+j*.683,0,.394,.062,2.639,brass)
          B(-1.059,1.587+j*.683,0,.105,.043,2.598,m.pearl)
          for(let i=-5;i<=5;i++){
            const c=[0x234945,0xb1af9e,0x99603b,0x333935][(i+j+13)%4]
            const h=1.689+j*.683
            B(-1.092,h+.111,i*.206,.117,.224,.119,c)
            B(-1.092,h+.274,i*.206,.047,.119,.052,c)
            P(-1.027,h+.112,i*.206,.075,.112,pale,Q)
          }
       }
       G(-1.231,3.994,0,Q,()=>tag(6,0,0,0,3.007,.342))
       for(let i of [-1,0,1]){
          B(1.053,5.531,.928*i,.048,5.916,.048,br)
          R(1.053,2.57,i*.928,1.053,2.733,i*.928,.272,bronze,10)
          R(1.053,2.543,i*.928,1.053,2.582,i*.928,.24,m.pearl,10)
       }
       for(let i=0;i<4;i++){
          R(1.752,1.141,.141*i-.283,1.752,1.276,.141*i-.283,.057,pale,9)
       }
       B(1.569,1.27,.967,.54,.269,.53,steel)
       B(1.793,1.388,-.962,.057,.303,.478,black,0,0,.214)
     })
     for(let s of S){
       for(let [i,x] of [-22.23,-17.676,-14.392].entries()){
         const v=s*2.886
         G(x,Y67,v,0,()=>{
           shade(0,.016,0,3.093,2.841)
           B(0,.811,0,.922,.094,1.499,chestnut)
           B(0,.783,0,.937,.043,1.507,brass)
           R(0,.008,0,0,.766,0,.083,bronze,7)
           for(let t of S){
              B(t*.953,.251,0,.682,.474,1.525,walnut)
              B(t*.947,.487,0,.663,.139,1.476,cognac)
              B(t*1.264,.716,0,.155,.879,1.573,walnut)
              B(t*1.153,.819,0,.12,.577,1.513,chestnut,0,0,-t*.132)
              R(t*1.208,1.096,-.759,t*1.208,1.097,.761,.079,cognac,8)
              B(t*.266,.868,-.261*s,.237,.019,.152,0xf0e4ca)
           }
           R(0,.865,.267,0,1.047,.267,.054,0x6e8d7d,7)
           for(let j=-1;j<=1;j++){
              B(.051*j,1.128,.27,.019,.19,.021,0x48603e,0,0,-.442*j)
              B(.064*j,1.211,.262,.071,.086,.074,j===0?0xf7e5ae:0xb8b472)
           }
         })
       }
       for(let x of [-27.346,-19.939]){
         const v=s*3.123
         R(x,Y67,v,x,Y67+.566,v,.348,bronze,10)
         const g=m.leafG
         for(let i=-2;i<=2;i++)k.add(g,m.leaf,m.M.makeRotationZ(i*.424).scale(new T.Vector3(.202,.781,.275)).setPosition(x-i*.179,Y67+1.122,v))
         shade(x,Y67+.013,v,1.528,1.475)
       }
       for(let j=0;j<10;j++)B(-34.061+j*2.287,Y67+8.478,s*2.921,2.18,.077,.249,m.pearl)
       B(-23.734,Y67+8.458,2.377*s,22.755,.386,.817,pale)
       B(-23.734,Y67+8.249,2.595*s,22.784,.06,.112,brass)
     }
   }
   function details(){
      if(near){
        // Fluted shuttle head house, stair return and wayfinding.
        for(let s of S){
         G(-82.81,Y70,s*2.049,s===1?0:A,()=>{
            B(0,3.312,.043,3.214,.239,.239,limestone)
            for(let j=-5;j<=5;j++)B(j*.236,1.84,.082,.131,2.584,.133,steel)
         })
         G(-43.657,Y70,s*1.571,s===1?0:A,()=>{
            B(0,.198,.042,5.473,.401,.195,limestone)
            B(0,3.11,.042,5.496,.204,.184,pale)
            tag(0,0,1.602,.139,3.798,.354)
         })
         G(-63.051,Y69,s*3.793,s>0?0:A,()=>{
            for(let j=-2;j<=2;j++){
              art(j*2.584,1.733,.084,1.877,2.532,34+((j+3)%4))
              B(j*2.584,3.098,.137,1.822,.051,.046,m.pearl)
            }
         })
        }
        G(-81.281,Y70,0,Q,()=>{
           B(0,1.678,.017,2.764,2.776,.093,bronze)
           for(let j=-8;j<=8;j++)B(0,1.667+j*.146,.132,2.633,.077,.177,alloy,0,-.437)
           tag(4,0,1.745,.254,2.761,.421)
           B(0,3.312,.045,4.245,.267,.227,pale)
        })
        G(-46.384,Y70,0,-Q,()=>{
           B(0,1.778,.05,2.737,2.714,.123,D)
           for(let j=-4;j<=4;j++)B(j*.295,1.784,.158,.158,2.529,.106,alloy)
           tag(3,0,1.771,.266,2.681,.311)
        })
        // Small lamps and transfer signs visible at both points of arrival.
        G(-71.231,Y67,-2.094,Q,()=>{
           B(0,3.258,.031,2.296,.459,.078,black)
           for(let j of S)B(j*.891,4.234,.032,.039,1.517,.039,bronze)
           tag(8,0,3.258,.081,2.187,.243)
           G(0,0,0,A,()=>tag(7,0,3.258,.013,2.198,.242))
        })
      }
      // Two riveted beams installed on the north terrace.
      for(let u of [-59.08,-52.014])G(u,Y69,-8.174,0,()=>{
         R(0,.014,0,0,.165,0,.871,alloy,12)
         R(0,.135,0,0,.931,0,.228,D,12)
         B(0,1.051,0,5.935,.268,.133,0x494d53)
         for(const s of S)B(0,1.05+s*.151,0,5.989,.059,.523,steel)
         if(near){
           shade(0,.015,0,2.621,1.739)
           for(let j=-3;j<=3;j++){
             const x=.815*j
             B(x,1.232,.018,.664,.099,.449,0x413d39)
             B(x,1.415,.245,.572,.291,.085,bronze)
             for(let s of S){
                B(x+.258*s,1.231,0,.062,.075,.48,D)
                B(x+.288*s,1.172,-.275,.071,.231,.061,alloy)
                P(x+.288*s,1.066,.07,.039,.037,silver)
             }
           }
           if(u< -55)tag(5,0,.883,.278,1.614,.226)
         }
      })
      if(!near)return
      // Slatted seating faces the rail. Fixed glass viewers stay outside
      // the central lane on 70 so the ESB and Park views are unobstructed.
      for(let x of [-67.44,-58.43,-42.586]){
         for(let j=-3;j<=3;j++)B(x,Y69+.474,4.559+j*.081,3.692,.074,.069,0x946843)
         for(let j=0;j<5;j++)B(x,Y69+.59+j*.096,4.283-j*.036,3.731,.081,.076,0xa48259)
         for(let t of [-1,0,1]){
           B(x+t*1.643,Y69+.218,4.533,.049,.455,.463,D)
           B(x+t*1.643,Y69+.68,4.539,.047,.056,.478,bronze)
           B(x+t*1.643,Y69+.522,4.711,.038,.31,.044,bronze)
         }
         shade(x,Y69+.014,4.57,4.27,1.347)
      }
      shield.dispose()
      const egg=new T.SphereGeometry(1,12,9)
      for(let [x,s] of viewers)G(x,Y70,s*2.941,s>0?0:A,()=>{
         shade(0,.018,0,1.382,.978)
         for(let [y,h,r,col] of [[.014,.107,.328,steel],[.111,.164,.278,alloy],[.252,.893,.113,alloy],[1.114,.153,.163,silver]]){
           R(0,y,0,0,y+h,0,r,col,14)
         }
         k.add(egg,steel,m.M.makeScale(.239,.285,.136).setPosition(0,1.413,0))
         for(let s of S){
           R(s*.11,1.481,-.155,s*.11,1.481,.212,.094,alloy,12)
           R(s*.11,1.483,-.16,s*.11,1.483,.218,.067,D,12)
           B(s*.177,1.279,.011,.073,.244,.076,silver)
           if(fine)R(s*.061,1.457,-.124,s*.061,1.457,-.192,.038,D,11)
         }
         B(0,1.309,-.133,.154,.061,.036,black)
      })
      egg.dispose()
      // The sky platform is its own tiny batch. Kinematic transforms move
      // it and its telescoping mast in lockstep with the shared camera.
      const floor=k.frame().elements[13]+Y70
      const stem=k.inGroup('Skylift • telescoping shaft',()=>{
         for(let j=0;j<5;j++){
            const y=Y70+j*1.79
            R(ax,y,0,ax,y+1.83,0,1.258-j*.145,j?steel:bronze,28)
            R(ax,y+1.723,0,ax,y+1.817,0,1.278-j*.145,brass,28)
         }
      })
      const disc=k.inGroup('Skylift • viewing platform',()=>{
        G(ax,Y70,0,0,()=>{
           R(0,-.259,0,0,.004,0,1.741,bronze,40)
           R(0,.001,0,0,.019,0,1.634,steel,40)
           R(0,.016,0,0,.026,0,1.073,0xb18a50,32)
           for(let i=0;i<24;i++){
              if(i>=4&&i<8)continue
              const a=(i+.5)*A/12
              G(1.697*Math.sin(a),0,1.697*Math.cos(a),a,()=>{
                 B(0,.106,.009,.456,.175,.067,brass)
                 B(0,1.267,.009,.455,.063,.071,brass)
                 B(-.221,.695,.007,.023,1.101,.035,bronze)
                 P(0,.702,0,.449,1.117,m.wind)
              })
           }
        })
      })
      const move=h=>{
         const sy=Math.max(.0003,h/podRise)
         stem.scale.y=sy
         stem.position.y=floor*(1-sy)-.016
         disc.position.y=h
         stem.visible=h>.06
         stem.updateMatrix();disc.updateMatrix()
      }
      move(raised)
      pods.add(move)
      disc.children[0]?.geometry.addEventListener('dispose',()=>pods.delete(move))
      for(let s of S){
         B(ax,Y70+.477,s*1.609,.977,.913,.237,bronze)
         G(ax,Y70,s*1.609,s<0?A:0,()=>tag(4,0,.57,.139,.957,.168))
      }
   }
 }
 // Five landmarks use the same signs. Decode their lossless sheet while
 // the district modules load. The first user chooses the finished bitmap
 // or starts the original staged painter. Never replace visible lettering.
 // Rebuild after art changes with node qa/landmarkLetters.cjs --write.
 const letteringBank=new WeakMap()
 let readyLetters=null,claimed=false
 if(typeof createImageBitmap==='function'&&typeof fetch==='function')loadLetters()
 async function loadLetters(){
    try{
       const response=await fetch('./data/rockefeller-letters.png',{priority:'low'})
       if(!response.ok||claimed)return
       const sheet=await createImageBitmap(await response.blob(),{
         imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'
       })
       if(claimed||sheet.width!==2048||sheet.height!==2048)sheet.close()
       else readyLetters=sheet
    }catch{} // Offline or unsupported image decoder. The painter stays available.
 }
 function letters(k,until){
    if(typeof document==='undefined')return null
    let job=letteringBank.get(k.shared)
    if(!job){
       claimed=true
       if(readyLetters){
          const map=new k.T.Texture(readyLetters)
          readyLetters=null
          map.colorSpace=k.T.SRGBColorSpace
          map.anisotropy=4
          map.needsUpdate=true
          job={next:4,map}
          k.prepare?.queueTexture?.(map)
       }else{
          job={next:0,rng:k.rng(305143+96)}
          job.map=k.tex(2048,2048,c=>{job.context=c},true)
       }
       job.map.name='Rockefeller · lettering'
       letteringBank.set(k.shared,job)
    }
    while(job.next<until){
       graphics(job.context,job.rng,job.next)
       if(++job.next===4){
          job.map.needsUpdate=true
          k.prepare?.queueTexture?.(job.map)
          job.context=null;job.rng=null
       }
    }
    return job.map
 }
 function prepareLettering(k,fn){
   const page=letteringBank.get(k.shared)
   if(page?.next===4){
      // A long trip may have retired the device copy of this page.
      k.prepare?.queueTexture?.(page.map)
      fn();return
   }
   k.phases(function inscriptions(){letters(k,1)},function neonSigns(){letters(k,2)},
      function sculpture(){letters(k,3)},function displays(){letters(k,4)},fn)
 }
 function get(k){
  let m=cache.get(k.shared);if(m)return m
  const T=k.T,rand=k.rng(305143)
  const tex=(a,b,draw)=>typeof document==='undefined'?null:k.tex(a,b,draw)
  const profile=highrise(k).profile
  const paving=tex(512,512,c=>{
   c.fillStyle='#77736d';c.fillRect(0,0,512,512)
   for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64){
    let a=Math.floor(185+rand()*28);c.fillStyle='rgb('+a+','+(a-6)+','+(a-16)+')';c.fillRect(x,y,63,63)
   }
   for(let j=0;j<2;j++){
    c.fillStyle=j===0?'#ffffff29':'#30271922'
    for(let i=0;i<3600;i++)c.fillRect(rand()*512,rand()*512,1.63,1.63)
   }
  })
  if(paving)paving.wrapS=paving.wrapT=T.RepeatWrapping
  if(paving)paving.anisotropy=k.eco?2:6
  const sign=new T.MeshBasicMaterial({map:letters(k,4),color:0xfffbf6})
  sign.userData.noShadow=profile.userData.noShadow=true
  const gold=new T.MeshStandardMaterial({color:0xffc858,metalness:.59,roughness:.231,emissive:0x924902,emissiveIntensity:.208})
  gold.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      // Warm, high-contrast reflections of the stone walls and ice
      // bring back gilded edges even when the plaza is in shade.
      vec3 look=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 brass=vec3(1.,.594,.121);
      float skyLight=smoothstep(.607,.685,look.y);
      float iceLight=1.-smoothstep(-.568,-.26,look.y);
      float tier=fract(atan(look.x,look.z)*4.);
      float pier=smoothstep(.29,.43,tier)*(1.-smoothstep(.51,.754,tier));
      float edge=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
      float shine=.064+.563*skyLight+.382*iceLight+.151*pier+.096*edge;
      outgoingLight=outgoingLight*.713+shine*brass;
      #include <opaque_fragment>`)
  }
  const deck=new T.MeshStandardMaterial({map:paving,roughness:.7})
  deck.onBeforeCompile=s=>k.night?.ground(s)
  const pool=new T.MeshStandardMaterial({color:0x4e8b8f,roughness:.21,metalness:.15})
  const shopGlass=new T.MeshStandardMaterial({color:0x89999d,opacity:.227,transparent:true,depthWrite:false,roughness:.129,metalness:.294})
  shopGlass.onBeforeCompile=s=>{
   k.night?.emission(s)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 r=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
    float side=atan(r.x,r.z);
    float f=abs(dot(normal,normalize(vViewPosition)));
    vec2 u=fract(vec2(side*12.,asin(r.y)*4.11));
    float p=step(.39,u.x)*step(.22,u.y);
    vec3 wall=mix(vec3(.34,.322,.25),vec3(.079,.122,.148),p);
    vec3 env=mix(wall,vec3(.476,.627,.773),smoothstep(.51,.551,r.y));
    #ifdef CITY_INTERIOR
      env=nxOutside(env);
    #endif
    outgoingLight+=env;
    diffuseColor.a=.18+.174*(1.-f);
    #include <opaque_fragment>`)
  }
  const neon=new T.MeshBasicMaterial({color:0x64c5ff})
  const pearl=new T.MeshBasicMaterial({color:0xffe7a1})
  k.night?.tint(neon,'sign',1.26)
  k.night?.tint(pearl,'lantern',.829)
  const contact=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,47)
   g.addColorStop(0,'#1710196d');g.addColorStop(.5,'#231f222e');g.addColorStop(1,'#29202900')
   c.fillStyle=g;c.fillRect(0,0,96,96)
  })})
  contact.userData.noShadow=true
  const leaf=new T.MeshStandardMaterial({color:0x34512c,roughness:.97})
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide})
  cloth.onBeforeCompile=s=>{
   s.uniforms.rockTime=k.time||{value:0}
   s.vertexShader='uniform float rockTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    transformed.z+=.14*uv.x*sin(rockTime*2.2+uv.x*5.+position.x*.7);
    transformed.y+=.065*uv.x*sin(rockTime*2.7+uv.x*3.+position.z*.48);
   `)
  }
  cloth.customProgramCacheKey=()=> 'rcFlag1'
  k.night?.wash(cloth,'Rink flags',`
    float side=abs(nxNormal.z*.793+nxNormal.x*.47);
    nxLamp=diffuseColor.rgb*vec3(.86,.947,1.09)*(.132+.172*side);
  `)
  m={profile,sign,gold,deck,pool,neon,pearl,leaf,cloth,shopGlass,contact,g:new T.PlaneGeometry(),M:new T.Matrix4(),leafG:new T.IcosahedronGeometry(1,0)}
  cache.set(k.shared,m);return m
 }
 function api(k,lod){
  const T=k.T,m=get(k),B=k.box,P=k.plane,R=k.rod
  function plane(x,y,z,w,h,mat,u,v,U,V,rot=0){
   const {g,M}=m
   for(let a=0;a<4;a++)g.attributes.uv.setXY(a,a%2?U:u,a>1?v:V)
   M.makeRotationX(rot);const e=M.elements;e[0]=w;e[5]*=h;e[6]*=h
   k.add(g,mat,M.setPosition(x,y,z))
  }
  function art(x,y,z,w,h,i){
   let [u,v,W,H]=i<32?[i%4*512,Math.floor(i/4)*128,512,128]
     :i===32?[0,1024,256,1024]:i===33?[256,1024,768,384]
     :i===39||i===40?[256+(i-39)*384,1408,384,128]
     :i<36?[1024+(i-34)*512,1024,512,512]:[256+(i-36)*576,1536,576,512]
   plane(x,y,z,w,h,m.sign,(u+3)/2048,1-(v+H-3)/2048,(u+W-3)/2048,1-(v+3)/2048)
  }
  const tiles=(x,z,w,d,y=.043)=>plane(x,y,z,w,d,m.deck,0,0,w/6.6,d/6.6,-Math.PI*.5)
  function arch(x,z,w,d,lo,hi,rows,narrow=false){
   let h=hi-lo
   highrise(k).wall(x,z,w,d,lo,hi,rows,narrow,lod)
   for(let side=0;side<4;side++){
    if(side===1&&lo===7.72&&w===89.25)continue
    const span=side%2?d:w,offset=side%2?w:d,ry=side*Math.PI/2
    k.group(x+Math.sin(ry)*offset/2,0,z+Math.cos(ry)*offset/2,ry,()=>{
     const count=Math.max(1,Math.round((span-1)/(narrow?2.48:2.08)))
     const dx=(span-1)/count
     if(lod===1&&h>20)for(let i=5;i<count-1;i+=5)P(-span/2+.5+i*dx,(lo+hi)*.5,.173,.518,h-.489,pale)
     B(0,hi-.243,.07,span-(lo===7.72&&w===89.25 ? .041:0),.428,.187,pale)
     if(lod)return
     for(let i=0;i<=count;i++){
      let sx=-span/2+.5+i*dx
      const grouped=i%5===0
      B(sx,(lo+hi)/2,.108,grouped ? .524:.306,h-.4,grouped ? .34:.223,i%3?limestone:pale)
      if(grouped){
       B(sx,hi-.642,.202,.414,.864,.26,pale)
       P(sx,hi-.641,.339,.075,.529,middle)
      }
     }
    })
   }
  }
  function shop(w,n,first=16,h=7.68,garden=0,entry=false,opening=0){
   const dx=w/n
   if(!opening)B(0,h*.5,.02,w,h,.144,granite)
   else for(let t of [-1,1]){
      const W=w*.5-dx-t*opening
      B(opening+t*(dx+W*.5),h*.5,.02,W,h,.144,granite)
   }
   for(let i=0;i<n;i++){
    const x=(i+.5)*dx-w*.5,a=dx-.49
    if(opening&&Math.abs(x-opening)<dx)continue
    B(x,h*.51,.11,a,h*.913,.15,black)
    if(lod)continue
    k.night?.light(x,2.496,.867,i%4===0?0xffeada:0xffce91,entry?1.21:.783,'store')
    if(entry&&i>=1&&i<=3){
      // Avenue-side revolving bronze doors below the canopy, with
      // overhead transoms and illuminated strips in the soffit.
      art(x,2.29,.22,a-.05,4.34,38)
      B(x,4.982,.274,dx-.024,1.196,.16,black)
      B(x,4.45,.415,dx-.06,.169,.487,bronze)
      B(x,4.324,.469,a-.124,.074,.289,m.pearl)
      B(x,3.16,.343,a-.025,.171,.284,bronze)
      for(let j=-4;j<=4;j++){
         B(x+j*a/9,3.801,.309,.044,1.143,.105,brass)
         if(j%2===0)B(x+j*a/9,3.783,.29,.162,1.095,.092,alloy)
      }
      for(let d of [-1,1]){
        B(x+d*a*.492,1.671,.345,.138,3.301,.161,bronze)
        B(x+d*a*.247,1.546,.35,.073,2.987,.111,brass)
        P(x+d*a*.237,1.706,.435,.448*a,2.637,m.shopGlass)
        B(x+d*.15,1.184,.461,.047,.713,.067,brass)
      }
      B(x,.188,.335,a,.31,.162,bronze)
      B(x,1.613,.366,.072,3.105,.173,alloy)
      B(x,1.072,.429,a,.083,.063,bronze)
      B(x,2.685,.44,a,.069,.063,brass)
      B(x-dx*.5,h*.5,.182,.246,h,.305,middle)
      B(x-dx*.5,2.387,.392,.117,4.628,.154,bronze)
      continue
    }
    const tag=garden?16+((Math.floor(i/2)+garden)%8):first+(i%8)
    art(x,2.34,.209,a-.18,4.19,34+(garden?(tag+2)%5:(i+first)%5))
    if(!garden||i%2===0)art(x,5.024,.238,Math.min(a-.19,4.26),.8,tag)
    art(x,h*.5+2.53,.214,a-.17,1.48,34+i%5)
    B(x,4.524,.271,a,.158,.225,bronze)
    B(x,.273,.244,a,.41,.16,bronze)
    for(let q of [-1,1]){
     B(x+q*a*.297,2.414,.25,.055,4.146,.11,bronze)
     B(x+q*.13,1.155,.337,.032,.75,.061,brass)
    }
    B(x,2.374,.252,.082,4.354,.119,bronze);B(x,2.846,.259,a,.071,.098,bronze)
    B(x-a*.5-.255,h*.5,.185,.391,h,.331,limestone)
    if(garden){
     B(x,4.357,.474,a,.148,.483,black)
     B(x,4.249,.514,a*.929,.045,.348,m.pearl)
     if(i%3!==1){
      const color=[0x60524a,0x565455,0x55443b,0x3d4d49][(garden+i)%4]
      B(x,.386,.499,a,.18,.719,color)
      for(let d of [-1,0,1]){
        const px=x+d*a*.318,H=.699+.36*((i+d+garden)%3)
        B(px,.459+H*.5,.486,a*.23,H,.472,color)
        B(px,.464+H,.486,a*.239,.052,.49,brass)
        if(tag===18||tag===21){
         for(let j=-4;j<=4;j++)B(px+j*.078,.671+H,.479,.067,.339+.11*Math.sin(i+j),.262,[bronze,pale,0x314238,0x8b4d3c][(j+5+i)%4])
        }else if(tag===19){
         R(px,.477+H,.472,px,.786+H,.472,.171,0x966047)
         for(let p=-1;p<=1;p++)shrub(px+p*.176,.871+H,.461,.241,.226,.195)
        }else{
         B(px,.687+H,.485,.453,.375,.271,tag%2?black:pale)
         B(px,.684+H,.632,.196,.092,.025,brass)
         R(px,.852+H,.484,px,.97+H,.484,.056,brass)
        }
      }
      P(x,2.376,.905,a,3.807,m.shopGlass)
      for(let d of [-1,1])B(x+a*.485*d,2.41,.566,.119,3.887,.683,bronze)
     }else{
      B(x,3.33,.332,a,.119,.132,brass)
      for(let s of [-1,1]){
       P(x+s*a*.241,1.794,.364,a*.466,2.926,m.shopGlass)
       R(x+s*.179,.74,.44,x+s*.179,1.661,.44,.023,brass)
      }
     }
    }
   }
   B(0,h-.19,.19,w,.245,.318,middle)
  }
  function shrub(x,y,z,w,h,d){
   k.add(m.leafG,m.leaf,m.M.makeScale(w,h,d).setPosition(x,y,z))
  }
  const shade=(x,y,z,w,h)=>plane(x,y,z,w,h,m.contact,0,0,1,1,-Math.PI/2)
  return {B,P,R,art,plane,tiles,arch,shop,m,shrub,shade}
 }
 const site={lon:-73.9788,lat:40.75875,north:29,w:336,depth:75}
 const frame=(k,b,fn)=>k.group(b.x,0,b.z,b.ry,fn)
 const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 const wings=[
  [-86,-6,160,53,0,7.72,0],
  [-50.55,-5.72,89.25,57.18,7.72,32.89,6],
  [-120.46,-6.21,50.44,56.88,7.72,39.27,0],
  [-156.28,-1.77,21.06,52.71,7.72,64.62,14],
  [-53.91,-5.46,99.31,31.81,32.89,127.36,25],
  [-54.68,-5.46,95.12,29.68,127.36,161.68,9],
  [-54.03,-5.46,89.43,27.56,161.68,195.98,9],
  [-52.98,-5.46,81.19,25.32,195.98,230.24,9],
  [-52,-5.46,73.68,23.81,230.24,245.52,4],
 ]
  // Adapted circulation from the Landmarks Commission's ground-floor
 // designation plan, page 5. Only the public observation lift is usable.
 // https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20260915/30-Rockefeller-Plaza.pdf
 const px=-4.186,pz=-5.474,cross=76.8465,lift=[21.88,32.99,44.1,55.21,66.32]
 function room(u,d){
    const w=Math.abs(u),v=u>0?29.106:28.349
    if(d< -2.608||d>81.429)return false
    if(d<1.634)return w<.912
    if(d<15.618&&w<13.985){
       if(Math.abs(d-3.491)<1.032&&(Math.abs(w-3.778)<1.011||Math.abs(w-10.654)<1.021))return false
       if(d>11.952&&w<5.131)return false
       if(d>14.657&&Math.abs(w-6.663)<.761)return false
       return true
    }
    if(d>72.617){
       if(w>v-1.308)return w<v+.623&&Math.abs(d-cross)<.918
       if(w<13.413)return true
       return Math.abs(d-cross)<4.389
    }
    if(w>8.35&&w<13.441)return true
    return w<8.529&&lift.some(x=>Math.abs(d-x)<1.986)
 }
 const hallGate={
   ignoreBins:['1076262'],lifts:visitorLifts,
   // Distinguish the sheltered arrival gallery from the three outdoor
   // setbacks. Sampling the roof must never move the Skylift platform.
   rainRoof(x,z){
     const a=Math.abs(z-az)
     if(x< -108||x>2||a>28)return null
     if(Math.abs(x+43.657)<2.91&&a<1.713||Math.abs(x+82.81)<1.492&&a<2.031)return Y70+3.54
     if(x>=-84.55&&x<=-12.07&&a<=3.963)return Y70
     if(x>=-88.84&&x<=-35.52&&a<=11.747)return Y69
     if(x>=-35.52&&x<=-15.16&&a<=11.702)return Y67
     return Y67-25
   },
   init(k,b){this.rcOutline=b.poly.map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry))},
   block(x,z,eye){
     if(eye>240&&x> -90&&x< -10&&Math.abs(z-az)<13)return levelAt(x,z,eye)===null
     if(x< -167.22||x> -3.503||z< -35.13||z>25.028)return false
     const d=px-x,u=pz-z
     if(room(u,d))return false
     if(d>-.564&&d<81.716&&Math.abs(u)<14.373)return true
     if(Math.abs(d-cross)<5.02&&u> -28.675&&u<29.41)return true
     return CityGeo.contains(this.rcOutline,x,z)
   },
   walk(x,z,eye){
     if(eye>240&&x> -90&&x< -10&&Math.abs(z-az)<13)return levelAt(x,z,eye)
     const d=px-x,u=pz-z
     // The actual granite treads run 7.55 m across the entrance, not
     // just along the narrow lane between the revolving doors.
     if(d<=-.17&&d>=-2.346&&Math.abs(u)<3.7755)
        return d<=-1.66?.2755:d<=-1.2035?.218:.168
     if(d< -2.346&&d> -2.61&&Math.abs(u)<1.041)return .302
     if(!room(u,d))return null
     const edge=(u>0?29.106:28.349)-Math.abs(u)
     if(edge<.543)return edge<-.18?-.022:.049
     return floorY
   }
 }

 // The landmark describes Champlain marble, bronze trim and a lined
 // black terrazzo floor. These panels are original studies in amber,
 // charcoal and gilded plaster, rather than scans of the protected art.
 // https://www.rockefellercenter.com/leasing/30-rockefeller-plaza/
 function lobbySurfaces(k,m){
    if(m.lobby)return m.lobby
    const T=k.T,r=k.rng(193305)
    function stone(floor){
      const map=k.tex(256,256,(c,w,h)=>{
        const bits=c.createImageData(w,h),d=bits.data
        const sin=[],cos=[]
        if(!floor)for(let i=0;i<w;i++){sin[i]=Math.sin(i*.04909)*.56;cos[i]=Math.cos(i*.12272)*.105}
        for(let row=0;row<h;row+=32)k.phases(function stoneGrain(){
          for(let j=row;j<row+32;j++)for(let i=0;i<w;i++){
            const q=4*(j*w+i),grain=r()
            let v
            if(floor)v=37+grain*12+(grain>.915?18+52*r():0)
            else{
              const phase=j*.04909+sin[i]
              const stria=Math.sin(phase+cos[i]+.58*Math.cos(i*.02454+phase*3))
              const a=5*Math.sin(i*.04909+phase*.5)+6*stria+(stria>.843?Math.pow(stria,55)*41:0)
              v=97+grain*21+a
            }
            d[q]=v+5;d[q+1]=v;d[q+2]=v-(floor?0:6);d[q+3]=255
          }
        })
        k.phases(function joints(){
          c.putImageData(bits,0,0)
          c.fillStyle=floor?'#ac905d':'#4b473d'
          for(let axis=0;axis<2;axis++){
             c.fillRect(0,0,256,floor?1.5:1)
             if(floor){c.fillStyle='#896949';c.fillRect(8,9,238,.825);c.fillRect(8,247,238,.825)}
             c.translate(256,0);c.rotate(Math.PI/2)
          }
        })
      })
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.repeat.set(floor ? .398:.619,floor ? .613:.722)
      const material=new T.MeshStandardMaterial({map,roughness:floor ? .255:.486,emissiveMap:map,emissive:floor?0x58462d:0x846f51})
      if(floor){
        const local=k.frame().clone().invert()
        material.customProgramCacheKey=()=>'Rockefeller terrazzo'
        material.onBeforeCompile=s=>{
          s.uniforms.floorMatrix={value:local}
          s.fragmentShader='uniform mat4 floorMatrix;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
             vec3 eyeAt=(floorMatrix*vec4(cameraPosition,1.)).xyz;
             vec3 wp=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
             vec3 point=(floorMatrix*vec4(wp,1.)).xyz;
             vec3 dir=normalize(point-eyeAt);
             dir.y=abs(dir.y)+.015;
             vec3 ray=point+dir*(5.022/dir.y);
             float glow=smoothstep(.11,.43,dir.y);
             float well=exp(-.67*pow(abs(abs(ray.x)-11.),2.));
             float pulse=smoothstep(.452,.866,cos(1.144*ray.z));
             float door=point.z> -15.?smoothstep(.42,.792,cos(ray.x*1.019)):0.;
             float grain=cos(ray.x*8.21+ray.z*.83)*.027;
             float gold=(.019+.169*well*(.31+.69*pulse)+.035*door)*(.529+.622*glow+grain);
             gold+=.116*smoothstep(.52,.89,sin(ray.x*1.03+ray.z*.726))*exp(-.032*abs(ray.z+6.3))*smoothstep(.331,.815,dir.y);
             float flake=texture2D(map,vMapUv).r;
             outgoingLight+=gold*vec3(1.,.64,.314)*(.81+.84*flake);
             #include <opaque_fragment>`)
        }
      }
      return material
    }
    const makePoster=()=>k.tex(896,896,(c,w,h)=>{
       function rect(x,y,W,H,t){c.fillStyle=t;c.fillRect(x,y,W,H)}
       function shape(p,color){
          c.beginPath();for(let [x,y] of p)c.lineTo(x,y);c.closePath();c.fillStyle=color;c.fill()
       }
       function arc(x,y,R,color,d,start=0,stop=Math.PI*2){
          c.strokeStyle=color;c.lineWidth=d;c.beginPath();c.arc(x,y,R,start,stop);c.stroke()
       }
       function beam(x,y,X,Y,d,t){
          c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=d;c.strokeStyle=t;c.stroke()
       }
       for(let row=0;row<2;row++){
          c.save();c.translate(0,row*448)
          c.beginPath();c.rect(0,0,w,448);c.clip()
          const X=row?452:515,Y=row?211:136
          let g=c.createRadialGradient(X,Y,23,X,Y,461)
          g.addColorStop(0,'#fff4ca');g.addColorStop(.36,'#d9b275');g.addColorStop(.81,'#a06838');g.addColorStop(1,'#613c29')
          rect(0,0,w,448,g)
          for(let i=0;i<44;i++){
             const a=i*Math.PI/22
             shape([[X,Y],[X+652*Math.cos(a),Y+652*Math.sin(a)],[X+654*Math.cos(a+.053),Y+656*Math.sin(a+.053)]],i%2?'#f7e4a927':'#62352224')
          }
          for(let j=0;j<13;j++)arc(X,Y,44+j*27,'#73462793',j%3?1.6:4.569)
          for(let i=0;i<124;i++){
             const x=r()*910,y=r()*466
             if(Math.hypot(x-X,y-Y)>110)arc(x,y,9+43*r(),'#ffffff19',r()*14,2.82,5.853)
          }
          if(!row){
             // A skyline rises from the sweep of the bridge cables.
             for(let n=0;n<3;n++)for(let j=0;j<39;j++){
                let x=j*24+9*r(),y=228+113*r()+n*19
                if(j%5===2)y-=93
                const t=['#9f7357','#70503a','#473326'][n]
                rect(x,y,27,448-y,t);rect(x+4,y-14,18,18,t)
                for(let p=0;p<8;p++)rect(x+4,y+12*p,14,4,'#c89d6588')
             }
             for(let x of [174,716]){
                for(let t of [-1,1]){
                   const k=x+t*23
                   beam(k,39,k+8*t,446,13,'#4c3227');beam(k+5,39,k+8*t+5,446,3,'#c79153')
                }
                for(let i=0;i<11;i++)for(let t of [-1,1])beam(x+t*21,51+32*i,x-t*21,83+32*i,5,'#39281d')
             }
             for(let r=0;r<4;r++){
                c.lineWidth=r%2?2:7;c.strokeStyle=r%2?'#ffe695':'#583729';c.beginPath()
                c.moveTo(0,211+r*7);c.lineTo(174,54+r*7);c.quadraticCurveTo(432,403+r*21,716,54+r*7);c.lineTo(898,211+r*7);c.stroke()
             }
             for(let i=0;i<29;i++){
                const u=(i+1)/30,x=174+542*u
                beam(x,56+688*u*(1-u),x,319,1.47,'#33251d')
             }
             beam(0,337,896,300,17,'#211916')
             beam(0,329,896,292,4.117,'#d1a368')
          }
          // Stepped machinery silhouettes and stylised human figures
          // reach toward the radial centre of the composition.
          for(let s of [-1,1]){
             c.save()
             if(s<0){c.translate(896,0);c.scale(-1,1)}
             if(row)c.rotate(.13)
             for(let d=0;d<3;d++){
               const x=d*114+31,y=row?219+Math.sin(d)*90:371-d*25
               arc(x,y,82,'#2c211fcc',21);arc(x,y,62,'#e2be73',4);arc(x,y,42,'#482f25',13)
               for(let i=0;i<14;i++){
                 const a=Math.PI*i/7
                 beam(x+39*Math.cos(a),y+39*Math.sin(a),x+85*Math.cos(a),y+85*Math.sin(a),5.1,'#32251c')
               }
             }
             for(let j=0;j<3;j++){
               c.save();c.translate(151+j*88,row?196+j*39:392+j*34);c.rotate(row ? .388-j*.105:.252-j*.108)
               const dark=['#34241f','#4e352b','#291d18'][j],light='#a66b3b'
               shape([[-47,66],[-25,-52],[-44,-136],[0,-158],[24,-139],[21,-89],[45,-61],[77,44],[51,51],[5,-27],[-8,67]],dark)
               shape([[-21,-52],[-31,-118],[-9,-85],[11,-144],[12,-74],[32,-42]],light)
               shape([[-38,-129],[-84,-94],[-126,-166],[-82,-126],[-27,-163],[35,-154],[99,-222],[112,-221],[66,-159],[15,-113]],dark)
               shape([[7,-153],[35,-158],[86,-205],[53,-159]],'#e2b374')
               arc(-14,-173,16.8,dark,25)
               shape([[-19,-174],[5,-186],[11,-159],[-7,-154]],light)
               c.restore()
             }
             c.restore()
          }
          for(let j=0;j<6220;j++)rect(r()*896,r()*448,1+r()*3,r()*2.4,j%2?'#fff3cc21':'#120e1025')
          c.restore()
       }
    })
    // Record the visitor-hall material set only after all textures are
    // complete. A jump during painting never leaves half-ready surfaces.
    let floor,base
    const out={}
    k.phases(function hallPanels(){
      out.poster=makePoster()
    },function hallFloor(){
      floor=stone(true)
    },function hallStone(){
      base=stone(false)
    },function hallFinish(){
      const poster=out.poster
      const artwork=new T.MeshStandardMaterial({map:poster,emissiveMap:poster,emissive:0xce954e,roughness:.465})
      const onyx=new T.MeshStandardMaterial({color:0xecd6b4,emissive:0xd49b54,emissiveIntensity:.417,roughness:.49})
      const panel=new T.MeshStandardMaterial({color:0xc1a785,emissive:0x815a31,roughness:.672})
      const bronze=k.mat(0x916642,.31,.318)
      const gold=new T.MeshStandardMaterial({color:0xd5bb80,emissive:0xd69c4b,emissiveIntensity:.205,metalness:.227,roughness:.351})
      m.lobby={floor,base,artwork,onyx,panel,bronze,gold}
    })
 }
 function publicHall(k,a){
    const {B,R,P,m,art,plane,shade}=a,G=k.group,half=Math.PI/2
    G(px,0,pz,half,()=>{
       lobbySurfaces(k,m)
       k.phases(function eastGallery(){
       const {floor,base,artwork,onyx,panel,bronze:metal,gold}=m.lobby
       const light=m.pearl
       function lamp(x,y,z,w,d){
         B(x,y+.032,z,w+.127,.088,d+.127,metal)
         B(x,y-.049,z,w,.091,d,light)
         if(!k.eco)B(x,y-.099,z,w*.661,.015,d*.683,onyx)
       }
       function ledger(x,z,w,r,h=4.324){
         G(x,0,z,r,()=>{
            B(0,h*.5,-.071,w,h,.142,base)
            B(0,.246,.038,w,.296,.089,black)
            B(0,.429,.077,w,.053,.055,metal)
            B(0,h-.247,.041,w,.172,.162,metal)
            B(0,h-.092,.083,w,.047,.132,light)
         })
       }
       // Interior face of the entrance. Backlit fluted panels in the
       // original three bronze frames also close the views from the galleries.
       for(let t of [-1,0,1]){
          const width=t===0?7.376:5.486,top=t===0?10.304:8.833
          G(t*10.757,0,-.841,Math.PI,()=>{
             const h=top-3.661
             B(0,3.661+h*.5,.044,width,h,.066,onyx)
             for(let i=0;i<=9;i++){
                const u=width*(i/9-.5)
                B(u,3.661+h*.5,.12,.043,h,.048,metal)
                if(i<9)B(u+.044,3.661+h*.5,.143,.045,h,.084,light)
             }
             for(let i=0;i<=8;i++){
                B(0,3.661+h*i/8,.159,width,.033,.074,alloy)
             }
             B(0,3.489,.035,width,.261,.341,metal)
             B(0,3.292,.146,width,.117,.27,light)
             for(let s of [-1,1]){
                let W=width/2-.923
                const x=s*(width*.25+.461)
                B(s*(width/2-.064),1.746,.147,.191,3.469,.331,metal)
                if(t){
                   B(x,1.769,.339,W,3.225,.087,0x373534)
                   P(x,1.781,.403,W-.096,2.993,m.shopGlass)
                }else{
                   P(x,1.781,.403,W-.096,2.993,m.channel.pane)
                   B(x,1.742,.412,.074,3.191,.051,metal)
                   B(x,1.104,.452,W-.138,.026,.128,gold)
                }
                for(let q of [-1,1])B(x+q*.454*W,1.726,.437,.067,3.262,.091,gold)
                B(x,1.096,.448,W,.066,.103,metal)
                B(x,3.047,.448,W,.066,.103,metal)
                B(x,.211,.426,W,.198,.104,metal)
             }
             if(t){
                B(0,1.769,.325,1.891,3.279,.122,0x526471)
                P(0,1.781,.403,1.824,2.993,m.shopGlass)
                B(0,1.703,.437,.067,3.262,.091,gold)
                B(0,1.096,.448,1.944,.066,.103,metal)
             }
          })
       }
       for(let s of [-1,1]){
          B(s*5.822,5.086,-1.849,4.196,10.52,.321,onyx)
          B(s*5.822,1.014,-1.946,4.202,2.05,.201,base)
          B(s*5.822,2.094,-2.079,4.245,.11,.084,metal)
          for(let t of [-1,1]){
             for(let i=0;i<3;i++)B(s*5.822+(1.738+i*.125)*t,5.216,-2.063,.071,10.174,.124,metal)
          }
          B(s*5.822,3.496,-2.116,1.938,1.562,.126,metal)
          G(s*5.822,3.496,-2.199,Math.PI,()=>art(0,0,0,1.678,1.391,s>0?39:40))
          B(s*10.831,9.585,-1.18,5.684,1.544,.301,panel)
       }
       // Lobby and exhibition wall. Cheeks turn back on both sides.
       B(0,floorY-.098,-7.812,28.942,.196,15.982,floor)
       B(0,10.494,-8.111,29.122,.276,15.434,panel)
       plane(0,10.331,-8.031,28.913,15.294,artwork,.009,.008,.991,.491,half)
       for(let t of [-1,1]){
          ledger(t*14.267,-7.816,15.976,-t*half)
          B(t*14.308,7.318,-7.808,.225,6.078,16.13,panel)
          B(t*14.183,7.187,-7.815,.123,5.69,14.911,onyx)
          B(t*14.097,4.719,-7.782,.251,.132,15.973,gold)
          B(t*14.115,4.814,-7.785,.274,.058,15.97,light)
          for(let j=0;j<6;j++){
             B(t*14.066,7.187,-1.583-2.51*j,.174,5.664,.078,metal)
          }
          B(t*11.694,7.346,-15.884,7.157,6.008,.357,panel)
          B(t*11.686,5.185,-15.609,6.882,1.817,.253,onyx)
          B(t*11.641,6.203,-15.618,6.88,.15,.376,metal)
          B(t*11.648,6.312,-15.605,6.898,.078,.376,light)
          art(t*11.197,5.063,-15.468,4.027,.497,t>0?2:3)
          for(let x of [3.778,10.654])G(x*t,0,-3.491,0,()=>{
             shade(0,floorY+.017,0,3.87,3.677)
             B(0,5.238,0,1.357,10.252,1.433,panel)
             B(0,.239,0,1.601,.282,1.594,metal)
             for(let j=0;j<4;j++)G(0,0,0,j*half,()=>{
                for(let i=-3;i<=3;i++){
                   const d=.694+.044*(3-Math.abs(i))
                   B(i*.193,5.087,d,.178,9.668,.173,onyx)
                   if(!k.eco)P(i*.193+.058,5.161,d+.097,.032,9.687,gold)
                }
                for(let i=0;i<3;i++)B(0,9.951+i*.093,.743+i*.047,1.676+i*.102,.1,.238,metal)
                B(0,10.225,.799,1.954,.085,.339,light)
             })
          })
       }
       B(0,5.166,-16.211,16.246,10.414,.798,base)
       plane(0,6.311,-15.789,16.182,7.944,artwork,.009,.501,.991,.995)
       B(0,2.302,-15.756,16.32,.122,.165,metal)
       B(0,2.348,-15.641,16.24,.03,.066,light)
       B(0,10.12,-15.593,16.634,.182,.338,gold)
       for(let s of [-1,1]){
         B(s*8.119,5.28,-16.081,.079,10.261,.681,gold)
         B(s*6.653,.61,-15.32,.954,1.005,.793,base)
         R(s*6.663,1.06,-15.312,s*6.663,1.873,-15.312,.126,metal,12)
         if(!k.eco){
            for(let j=-4;j<=4;j++){
               const x=s*6.663+j*.076,y=1.925+.222*Math.sin(j*9.732)
               R(s*6.663,1.379,-15.312,x,y,-15.32,.012,0x47512b,4)
               k.sphere(x,y,-15.313,.098,.119,.076,j%2?0xcfa729:0xedd465)
            }
         }
       }
       B(0,.648,-12.793,9.649,1.051,1.121,base)
       B(0,1.203,-12.791,9.921,.113,1.194,metal)
       B(0,.202,-12.193,9.818,.179,.088,black)
       B(0,1.119,-12.219,9.497,.024,.057,light)
       art(0,.739,-12.211,3.285,.468,0)
       for(let j=-1;j<=1;j++){
          B(j*2.598,1.462,-12.952,.521,.342,.074,black,0,-.24)
          B(j*2.598,1.321,-12.974,.151,.139,.167,metal)
          B(j*2.598+.83,1.427,-12.691,.041,.397,.071,metal)
          B(j*2.598+.83,1.641,-12.691,.415,.113,.114,light)
       }
       // Two side galleries connect the grand hall to the transverse hall.
       B(0,floorY-.101,-48.728,27.698,.202,65.819,floor)
       B(0,4.496,-48.893,27.911,.318,65.236,panel)
       for(let s of [-1,1]){
          ledger(s*13.926,-44.455,57.434,-s*half)
          for(let j=0;j<10;j++){
             const z=-18.929-5.524*j
             lamp(s*11.041,4.219,z,1.159,3.574)
             for(let t of [-1,1])B(s*(11.092+t*2.062),4.27,z,.064,.064,5.524,metal)
             G(s*13.789,0,z,-s*half,()=>{
               B(0,1.976,.032,3.723,2.637,.147,metal)
               art(0,1.991,.119,3.562,2.515,34+j%5)
               P(0,1.98,.181,3.486,2.512,m.shopGlass)
               B(0,3.397,.174,3.901,.111,.512,metal)
               B(0,3.326,.278,3.751,.061,.188,light)
               if(j%3===1)art(0,3.685,.136,3.31,.415,s<0?3:2)
             })
          }
          const end=s>0?29.106:28.349,H=end-13.849
          B(s*(13.849+H*.5),floorY-.079,-cross,H,.158,9.907,floor)
          B(s*(13.851+H*.5),4.494,-cross,H,.318,9.917,panel)
          ledger(s*(13.872+H*.5),-cross+4.773,H,Math.PI)
          for(let i=0;i<3;i++)lamp(s*(15.917+i*4.59),4.191,-cross,2.974,2.226)
          for(let i=0;i<5;i++){
             let x=s*(15.631+2.69*i)
             for(let t of [-1,1]){
                B(x,2.223,-cross+t*4.661,.202,4.216,.144,panel)
                B(x,2.637,-cross+t*4.518,.171,1.198,.173,light)
                B(x,2.655,-cross+t*4.422,.033,1.264,.045,metal)
             }
          }
       }
       // Bronze direction boards identify the public bank in the north hall.
       for(let [d,arrow] of [[17.135,0],[63.067,-1],[69.689,1]]){
          G(11.063,0,-d,arrow===1?Math.PI:0,()=>{
             B(0,3.355,0,3.119,.556,.098,black)
             for(let s of [-1,1]){
               B(s*.97,3.933,0,.047,.763,.052,gold)
               B(0,3.355+s*.276,0,3.119,.033,.132,gold)
             }
             art(.151,3.355,.063,2.493,.361,2)
             const H=arrow===0?0:arrow===1?-Math.PI*.5:Math.PI*.5
             for(let s of [-1,1]){
                B(-1.251+s*.063*Math.cos(H),3.355+s*.063*Math.sin(H),.079,.044,.177,.048,light,0,0,H+s*.785)
             }
             if(arrow!==0)G(0,0,0,Math.PI,()=>art(0,3.349,.061,2.539,.387,2))
             else G(0,0,0,Math.PI,()=>art(0,3.349,.061,2.993,.393,0))
          })
       }
       ledger(-.371,-81.654,57.745,0)
       for(let j=-3;j<=3;j++){
          const x=j*7.106
          if(j%2===0){
             B(x,2.037,-81.481,5.625,2.921,.256,metal)
             plane(x,2.032,-81.328,5.521,2.811,artwork,.01,j ? .012:.508,.99,j ? .49:.99)
          }else{
             B(x,2.074,-81.527,4.621,3.529,.191,metal)
             art(x,2.101,-81.419,4.423,3.358,36)
          }
          lamp(x,4.176,-cross,3.989,1.838)
       }
       // Four breaks between elevator banks permit cross-circulation.
       let left=15.801
       for(let j=0;j<=lift.length;j++){
          const right=j===lift.length?72.352:lift[j]-2.194
          const center=(left+right)*.5,len=right-left
          B(0,2.174,-center,16.384,4.322,len,base)
          for(let t of [-1,1]){
             G(t*8.214,0,-center,t*half,()=>{
               B(0,.228,0,len,.223,.082,black)
               B(0,3.969,.031,len,.203,.139,metal)
               if(j>0&&j<lift.length){
                  B(0,2.125,.081,len*.698,1.311,.116,black)
                  art(0,2.138,.147,len*.641,.747,j%2?3:0)
               }
             })
          }
          if(j===lift.length)break
          const d=lift[j]
          for(let h=-1;h<=1;h++)lamp(h*5.468,4.253,-d,3.384,.57)
          for(let s of [-1,1]){
             B(s*8.278,3.956,-d,.398,.817,4.443,metal)
             B(s*8.279,3.546,-d,.444,.058,4.314,light)
             G(0,0,-d-s*2.141,s>0?0:Math.PI,()=>{
               for(let i=-2;i<=2;i++)G(i*3.062,0,0,0,()=>{
                  B(0,1.665,0,2.267,3.175,.184,metal)
                  B(0,1.678,.101,1.979,3.025,.034,black)
                  for(let t of [-1,1]){
                    B(t*.472,1.665,.128,.929,2.96,.033,bronze)
                    B(t*.934,1.683,.15,.043,2.949,.051,gold)
                    if(!k.eco)for(let q=0;q<3;q++)P(t*(.134+.144*q),1.69,.156,.047,2.83,gold)
                  }
                  // Radial stepped bronze relief to each door, with floor
                  // indicators, a brushed sill and a separate call panel.
                  for(let t of [-1,1]){
                    const panelX=t*1.164
                    if(!k.eco)for(let n=0;n<4;n++){
                       const dx=.767-.134*n
                       B(t*(.479-n*.072),2.105+n*.124,.163,.034,Math.hypot(.83,dx),.019,metal,0,0,-t*Math.atan2(dx,.83))
                    }
                    B(panelX,1.381,.153,.103,.361,.046,metal)
                    P(panelX,1.398,.186,.052,.149,light)
                    B(t*.468,.188,.158,.964,.104,.067,alloy)
                    B(t*.524,.294,.164,.813,.018,.015,gold)
                  }
                  B(0,.132,.296,2.102,.041,.462,alloy)
                  B(0,3.31,.08,2.316,.117,.363,gold)
                  B(0,3.475,.082,.779,.211,.173,black)
                  B(i%2 ? .115:-.115,3.475,.18,.141,.091,.027,light)
                  if(j===4&&i===2&&s===1){
                     B(0,3.736,.151,2.596,.398,.167,black)
                     art(0,3.733,.243,2.406,.318,2)
                     B(0,3.937,.182,2.599,.037,.147,gold)
                  }
               })
             })
          }
          left=d+2.194
       }
       })
    })
 }
 // Original studies for the Sound and Light panels, and the cast block
 // screen under the sculpture. Recess each block into its metal came.
 // Keep the new limestone artwork on a dedicated page. The general
 // Rockefeller lettering can come from either the offline sheet or its
 // live painter, both of which predate these granite panels.
 function eastAtlas(k,m){
    if(m.casting)return
    const page=k.paintSteps(1024,1024,function*(c){
       const rect=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)}
       const shape=(p,col)=>{
          c.beginPath();for(const [x,y] of p)c.lineTo(x,y)
          c.closePath();c.fillStyle=col;c.fill()
       }
       const grad=(x,y,X,Y,...col)=>{
          let g=c.createLinearGradient(x,y,X,Y)
          col.forEach((v,j)=>g.addColorStop(j/(col.length-1),v))
          return g
       }
       c.save();reliefStudy(c);c.restore()
       ribbonType(c)
       yield
       c.save();c.translate(0,512)
       c.beginPath();c.rect(0,0,768,384);c.clip()
       const rnd=(n)=>{const t=Math.sin(n*73.77+67)*7363.126;return t-Math.floor(t)}
       rect(0,0,768,384,grad(0,0,0,384,'#666162','#807a79','#968e8d','#706e6c'))
       for(let i=0;i<3308;i++){
          if(i%720===719)yield
          const t=rnd(7*i)*768,Y=rnd(11*i)*384
          const w=.7+rnd(3*i)*2.06
          rect(t,Y,w,w*(.3+rnd(i)),i%5<2?'#2920274e':'#fff9eb4a')
          rect(768-t,Y,w*.47,w*.74,i%5<2?'#29202752':'#fff9eb6b')
       }
       for(let x of [0,189,381,573,767])rect(x,0,1.38,384,'#46424695')
       for(let y of [83,204,327])rect(0,y,768,1.14,'#4e414570')
       c.textAlign='center'
       c.textBaseline='middle'
       const slab=grad(70,83,214,291,'#bc873a','#ffe1a5','#ce9a4e','#fff6bd','#cba153')
       c.font='37px Georgia'
       for(let j=0;j<2;j++){
          const x=190,y=145+j*39
          const text=j?'B U I L D I N G':'C O M C A S T'
          c.fillStyle='#3a291c';c.fillText(text,x+1.12,y+1.86,293)
          c.fillStyle='#926332';c.fillText(text,x+.82,y+.89,294)
          c.fillStyle=slab;c.fillText(text,x,y,293)
       }
       for(let j=0;j<6;j++){
          c.save();c.translate(190,116);c.rotate((j-2.5)*.473)
          shape([[0,0],[-5,-15],[-4,-22],[0,-25],[5,-21],[5,-15]],'#735227')
          shape([[0,-1],[-5,-16],[-4,-22],[0,-26],[5,-22],[4,-15]],slab)
          c.restore()
       }
       rect(0,294,768,3,'#734e3c')
       rect(0,297,768,3,'#ba825d')
       rect(0,300,768,2,'#e9ca96')
       rect(0,304,768,10,'#736a65')
       rect(0,314,768,70,'#433f3f')
   
       c.restore()
    },true)
    let owned=true
    function release(){if(owned)page.dispose();owned=false}
    k.onStageCancel?.(release)
    k.phases(function eastInk(){
       if(m.casting)return release()
       page.anisotropy=k.eco?2:6
       owned=false
       m.casting=new k.T.MeshStandardMaterial({map:page,emissiveMap:page,emissive:0x362716,emissiveIntensity:.347,roughness:.682})
       m.casting.name='30 Rock • stone reliefs and lettering'
       k.prepare?.queueTexture?.(page)
    })
 }
 function reliefStudy(c){
   const grad=(x,y,X,Y,colors)=>{
      const g=c.createLinearGradient(x,y,X,Y)
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
   }
   const line=(p,w,col,fill=false)=>{
     c.beginPath();for(const [x,y] of p)c.lineTo(x,y)
     if(fill){c.closePath();c.fillStyle=col;c.fill()}
     else{c.strokeStyle=col;c.lineWidth=w;c.stroke()}
   }
   const gold='#ecc173',earth='#67584a',chalk='#ded5bd'
   for(let i=0;i<2;i++){
     c.save();c.translate(0,i*256)
     c.beginPath();c.rect(0,0,512,256);c.clip()
     if(i){c.translate(512,0);c.scale(-1,1)}
     c.fillStyle=grad(0,0,0,260,['#6a5b49','#aba08b','#928272','#6a5946']);c.fillRect(0,0,512,256)
     for(let n=0;n<17;n++){
       if(i){
         const x=248+n*34
         line([[308,131],[x-26,29],[x,47],[x+42,-11]],n%3?3:8,n%3?gold:chalk)
       }else{
         c.beginPath();c.arc(351,84,15+n*13,-1.42,1.07)
         c.lineWidth=n%2?6:3;c.strokeStyle=n%2?earth:gold;c.stroke()
       }
       const y=132+n*8
       line([[0,y-39],[87,y-89],[202,y+18],[354,y-4],[425,y-32],[552,y-15]],n%2?5:2,n%2?'#b7a587':chalk)
     }
     const h=grad(0,5,90,245,['#978168','#e7ddbf','#a5947f','#d2bea1','#776456'])
     const cut=pts=>{line(pts,15,earth);line(pts,1,h,true);line(pts,3,chart)}
     const chart='#e4d3ac'
     cut([[54,193],[37,140],[114,113],[230,151],[286,82],[310,109],[266,189],[178,174],[89,148],[71,195]])
     cut([[91,216],[153,116],[227,156],[270,190],[207,207],[160,156],[117,212]])
     cut([[186,198],[259,98],[296,66],[315,93],[269,183],[226,204]])
     cut([[286,79],[310,38],[344,35],[369,54],[353,64],[360,80],[347,82],[347,99],[316,98],[310,112]])
     line([[313,72],[338,61],[348,66],[338,75],[317,76]],1,earth,true)
     line([[329,69],[339,68]],3,chalk)
     line([[352,89],[341,85]],4,earth)
     for(let j=0;j<7;j++)line([[317+j*6,34],[301+j*4,43],[277+j*4,62],[221+j*6,65+j*3]],5,j%2?earth:gold)
     const p=i?[[271,112],[341,127],[395,47],[405,26],[429,8],[393,96],[346,154],[279,141]]:
          [[274,109],[332,150],[410,136],[432,138],[451,162],[420,153],[335,186],[259,145]]
     cut(p)
     for(let n=0;n<4;n++)line([[272,117+n*6],[330,139+n*6],[404,126+n*5-(i?85:0)]],2,gold)
     for(let n=0;n<3;n++)line([[0,226+n*9],[144,218+n*9],[299,233+n*9],[511,186+n*9]],5,n%2?earth:gold)
     c.restore()
   }
   // The east relief is laid over five independent scalloped clouds,
   // a zodiac course and the carved three-line promise from Isaiah.
   c.save();c.translate(512,0);c.scale(2.56,512/240)
   c.beginPath();c.rect(0,0,200,240);c.clip()
   c.fillStyle=grad(43,0,180,197,['#6c372f','#773933','#643128','#48271f'])
   c.fillRect(0,0,200,240)
   function wind(x,y,r,rot,count){
      c.save();c.translate(x,y);c.rotate(rot)
      c.beginPath()
      c.moveTo(-.612*r,.196*r)
      c.bezierCurveTo(-r,-.085*r,-.723*r,-.688*r,-r*.347,-.68*r)
      c.bezierCurveTo(-r*.089,-r,r*.264,-r*.789,r*.32,-r*.632)
      c.bezierCurveTo(.801*r,-.765*r,r,-.367*r,r*.804,r*.007)
      c.lineTo(0,r*.137);c.closePath()
      c.fillStyle=['#a17548','#c69d62','#7a6453'][count%3];c.fill()
      for(const [w,t] of [[8.723,'#301e1d'],[6.75,'#161419'],[3.24,'#b68847'],[1.48,'#f0d282']]){
         c.lineWidth=w;c.strokeStyle=t;c.stroke()
      }
      c.restore()
   }
   wind(-13,64,89,.506,1);wind(-5,64,61,.403,2)
   wind(209,61,67,-.349,2);wind(213,96,73,-.448,0)
   wind(83,178,88,.219,1);wind(71,181,76,.132,2)
   for(let i=0;i<14;i++){
      const t=Math.PI*(i-13.5)/23
      c.save();c.translate(67+87*Math.cos(t),183+87*Math.sin(t));c.rotate(t)
      shapeTri(-3.6,-5,-3.6,5,1.8,0);c.restore()
   }
   for(let j of [0,1,2]){
      wind(j*-16+16,151+17*j,94,.411,j)
      wind(207,156+17*j,69,-.472,j)
   }
   c.fillStyle='#713c2a';c.fillRect(0,151,200,89)
   for(let j=0;j<14;j++){
     c.beginPath();c.arc(4+j*14.72,152,7.555,Math.PI,2*Math.PI)
     c.fillStyle=grad(0,145,0,152,['#c88f4c','#fff0ac','#9e6333']);c.fill()
   }
   function shapeTri(x,y,X,Y,u,v){
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineTo(u,v);c.closePath()
      c.fillStyle='#f8ca7d';c.fill()
   }
   c.fillStyle=grad(0,150,0,240,['#633c2c','#a56f4d','#b88760','#84573c']);c.fillRect(0,153,200,87)
   for(let j=0;j<13;j++){
      const x=j*16.67
      line([[x,162],[x+8.28,171],[x,180],[x-8.27,171]],1,'#211617',true)
      line([[x,162],[x+8.28,171],[x,171],[x-8.27,171]],1,'#53332a',true)
      shapeTri(x-8.27,163,x+8.27,163,x,158.4)
   }
   c.textAlign='center';c.textBaseline='middle'
   for(let [word,x,y,w] of [
     ['WISDOM',35.7,187.5,69],['AND',81,188.9,21],['KNOWLEDGE',154.2,187.5,89],
     ['SHALL BE THE',100,207.8,122],['STABILITY OF THY TIMES',100,227.4,198]]){
      c.font=word==='AND'?'bold 8px Georgia':'bold 16px Arial'
      c.fillStyle='#f5d698';c.fillText(word,x+.35,y+.5,w)
      c.fillStyle='#191212';c.fillText(word,x,y,w)
   }
   for(let [x,y] of [[100,187],[6,207],[24,207],[176,207],[194,207]]){
      for(let j=0;j<5;j++){
        const u=8*Math.cos(j*Math.PI/5),v=8*Math.sin(j*Math.PI/5)
        line([[x-u,y-v],[x+u,y+v]],1.96,'#231818')
      }
   }
   c.restore()
 }
 // Original low-relief model at the east portal, normalized to the
 // incised back panel. Each row is x, y, depth, width, thickness.
 function wisdomCarving(k,a,full){
   const {R,m}=a,T=k.T
   const sand=0xd3ba94,warm=0xdfc69f,pale=0xe5d2b2,shade=0xac8663,dark=0x6b4a38
   const anchor=(x,y,z)=>[(x-100)*.0368,10.952+(240-y)*.03589,.237+.02346*z]
   function cast(color,n,...list){
     const positions=[],faces=[]
     if(!full)n=Math.min(n,6)
     for(let i=0;i<list.length;i++){
        const [x,y,z,w,h=w*.572]=list[i]
        const before=list[Math.max(0,i-1)],after=list[Math.min(list.length-1,i+1)]
        const dx=after[0]-before[0],dy=after[1]-before[1],r=Math.hypot(dx,dy)
        for(let j=0;j<n;j++){
           const t=j*2*Math.PI/n,d=w*Math.cos(t)/r
           positions.push(...anchor(x+dy*d,y-dx*d,z+Math.sin(t)*h))
           if(i){
              const v=i*n+j,b=i*n+(j+1)%n
              faces.push(v-n,b-n,v,v,b-n,b)
           }
        }
     }
     const last=(list.length-1)*n
     for(let j=1;j<n-1;j++)faces.push(0,j+1,j,last,last+j,last+j+1)
     const q=new T.BufferGeometry()
     q.setAttribute('position',new T.Float32BufferAttribute(positions,3))
     q.setIndex(faces);q.computeVertexNormals()
     k.add(q,color);q.dispose()
   }
   function cut(c,r,...list){
      for(let i=1;i<list.length;i++)R(...anchor(...list[i-1]),...anchor(...list[i]),r,c,full?6:4)
   }
   // The curved knee and abdomen sit behind the outstretched right arm.
   cast(sand,12,[86,41,4,7],[89,45,5,29],[94,53,5,41,7],[98,62,5,36,8],
      [101,78,4,30,6],[102,94,4,22,6],[105,110,3,19,5],[107,122,2,8])
   cast(sand,10,[96,106,3,8],[109,106,4,13],[128,99,5,13],[141,95,5,13],
      [149,97,4,11],[152,101,5,7],[152,107,5,4])
   cast(warm,11,[144,93,6,4],[144,98,6,10],[146,104,7,12],[148,118,7,11],
      [149,131,5,8],[151,147,3,3],[153,149,2,.89])
   cast(warm,11,[59,51,7,6],[52,57,9,14,9],[53,69,10,16,7],[66,91,11,11],
      [71,108,12,11,7],[78,121,13,8],[90,142,14,6],[94,152,14,6])
   cast(warm,11,[140,48,8,4],[137,54,10,12],[133,64,11,13],[115,83,14,11],
      [103,91,15,11],[97,92,15,11],[88,89,15,11],[72,81,16,9,6],[46,72,16,6])
   cast(pale,9,[29,62,17,5],[33,63,18,9],[43,66,18,10],[49,71,17,7],[53,74,15,5])
   cast(warm,8,[91,144,15,6],[96,151,16,8],[102,158,17,10],[107,164,15,6],[107,166,14,2])
   // Flying beard strips on the north shoulder.
   for(let i=0;i<4;i++)cast(i%2?warm:sand,7,[89,53+i*2,15,2.7],[111,46+i*4,15,3.9],
      [125,38+i*5,14,3.9],[131,34+i*5,13,4],[151,25+i*6,12,4],
      [157,20+i*6,11,4.1],[183,7+i*7,9,4.5],[198,4+i*7,7,4])
   cast(warm,12,[98,2,8,6],[98,4,10,13],[97,13,11,14,8],[94,23,14,12],
      [92,30,15,11],[88,40,14,10],[87,52,15,12],[85,57,14,5])
   for(let i=-2;i<=2;i++){
      const x=98+i*5
      cut(m.gold,.081,[x,5,17],[x+(i*1.54),-5+Math.abs(i),17.5])
      cast(m.gold,5,[x-2,5,16,1],[x,1,18,3],[x+i*.62,-1.9,19,1.1])
   }
   // The compass crosses the inscription at two distinct depths.
   for(let s of [-1,1]){
      cut(dark,.119,[99,157,11],[101+s*97,239,4])
      cut(m.gold,.069,[100,157,13],[100+s*98,239,6])
      cut(m.gold,.024,[100+s*3,157,12],[100+s*22,174,10])
   }
   if(!full)return
   for(let i=0;i<4;i++){
      const h=59+4.38*i,T=8.6+i*1.74
      cast(warm,7,[36,h+4,18,3],[25,h,18,2.46],[17,h-.8,18,2.12],[T,h+.7,17,1.73],[T-.8,h+1,17,.63])
      cast(pale,8,[91+i*3,151,19,2.12],[91+i*3,161,20,2.26],
         [87+i*3,167-i*.38,19,1.77],[85+i*3,170-i*.8,18,.91])
   }
   cast(warm,7,[48,64,20,1.6],[37,57,20,2.72],[30,53,20,2.12],[25,52,19,.7])
   cast(warm,7,[100,151,18,2.84],[108,155,18,3.16],[115,162,15,2.17],[115,164,14,.9])
   cut(shade,.039,[93.1,15,20],[99,21,21],[105,19,20])
   cut(shade,.043,[82,14,18],[88,18,20],[94,17,20])
   cut(dark,.021,[93,21,21],[89,21,21],[87,19,21])
   cut(dark,.025,[97,23,21],[101,23,20],[103,22,20])
   cast(pale,7,[95,18,20,.7],[94,21,21,1.2],[92,27,22,2.4],[90,29,22,1])
   cut(dark,.023,[86,32,21],[91,31,22],[96,33,20])
   for(let i=0;i<6;i++){
      const x=83+i*3
      cast(i%3?sand:warm,6,[x,27+Math.abs(i-2),20,1.64],[x-1,36,20,2.18],
           [x-4,49,19,2.34],[x-3,56-1.94*Math.abs(i-1),18,.93])
   }
   cut(shade,.026,[83,97,10],[96,101,10],[116,100,10])
   cut(shade,.041,[69,51,12],[77,65,12],[86,68,13])
   cut(shade,.031,[59,68,15],[66,85,16],[77,102,17])
   cut(shade,.036,[126,60,18],[118,74,19],[100,88,19])
   cut(shade,.043,[139,101,14],[141,108,14],[145,124,12])
 }
 function studioDoors(k,a,w,main){
    const {B,R,P,m,shade}=a,pi=Math.PI
    const brassWarm=0xbe9555,dark=0x242022,bronzeGray=0x423730
    const metal=m.copper??=k.mat(0x996d43,.271,.422)
    // A recessed, warm-lit ceiling. Small barrel lamps are shielded by
    // the weatherstrip and meet the turnstiles at their common axis.
    B(0,3.524,-.413,w+.083,.298,2.426,dark)
    B(0,3.59,.466,w+.052,.102,.489,0x574631)
    B(0,3.636,.702,w+.024,.043,.073,metal)
    B(0,3.411,.477,w+.051,.123,.489,bronzeGray)
    B(0,3.364,.498,w-.082,.031,.376,0xa47e51)
    B(0,3.369,-.419,w-.073,.046,1.241,0x392d23)
    for(let i=0;i<6;i++){
       const x=(i-2.5)*(w-.46)/6
       R(x,3.351,.154,x,3.326,.154,.116,dark,9)
       R(x,3.325,.154,x,3.31,.154,.082,m.pearl,9)
    }
    if(!main){
       if(!window.CityShopDepth?.bay?.(k,0,1.741,-1.071,w,3.267,{x:0,w,h:3.267,seed:308,salon:10,entrySide:0}))
          B(0,1.733,-1.091,w,3.277,.067,0x241e19)
       P(0,1.729,-.416,1.747,3.212,m.channel.pane)
       B(0,1.69,-.428,.069,3.301,.121,metal)
       B(0,.143,-.357,1.722,.187,.136,bronzeGray)
       B(0,1.071,-.334,1.702,.128,.091,metal)
       for(let s of [-1,1])R(s*.177,.68,-.302,s*.177,1.532,-.302,.024,brassWarm,6)
    }
    for(let s of [-1,1]){
       const r=main?1.061:.801,axis=main?2.366:1.838,z=main?-.551:-.404
       const pivot=axis*s,post=main?1.096:.919
       B(s*post,1.685,-.146,main?.211:.152,3.373,1.093,bronzeGray)
       B(s*post,1.743,.408,.085,3.169,.039,metal)
       B(s*(w/2-.075),1.732,-.114,.132,3.363,1.389,dark)
       B(s*(w/2-.114),1.736,.573,.106,3.374,.074,bronzeGray)
       B(s*(w/2-.146),1.711,.607,.022,3.367,.029,brassWarm)
       for(let x of [post, w*.5-.1]){
         B(s*x,.178,.427,.222,.264,.118,bronzeGray)
         B(s*x,.321,.43,.223,.045,.132,metal)
       }
       if(main){
          // Folded-back center doors. Nothing enters the 1.824 m aisle.
          for(let t of [-1,1])B(s*1.043,1.734,-.887+t*.554,.098,3.324,.087,metal)
          B(s*1.053,1.075,-.883,.071,.139,1.23,bronzeGray)
          P(s*1.024,1.735,-.918,1.103,3.259,m.channel.pane,-s*pi*.5)
          R(s*.974,.712,-.454,s*.974,1.572,-.454,.027,brassWarm,7)
          B(s*1.236,1.428,.362,.13,.356,.107,dark)
          B(s*1.236,1.492,.421,.096,.09,.037,m.pearl)
       }
       // Segmented bronze shell with an open front and four radial
       // glass leaves. Preserve sightlines into the public lobby.
       R(pivot,.096,z,pivot,.136,z,r+.018,0x2b2723,18)
       R(pivot,.121,z,pivot,3.31,z,.067,metal,8)
       R(pivot,3.246,z,pivot,3.298,z,r+.044,metal,18)
       R(pivot,3.167,z,pivot,3.251,z,r+.018,0x282421,18)
       R(pivot,3.151,z,pivot,3.182,z,r*.891,m.pearl,18)
       const panels=16,A=pi*2/panels,d=2*r*Math.tan(A*.5)
       for(let i=0;i<panels;i++){
          const t=A*(i+.5)
          if(Math.cos(t)<-.83)continue
          k.group(pivot+Math.sin(t)*r,0,z+Math.cos(t)*r,t,()=>{
             B(0,3.124,0,d+.005,.192,.086,metal)
             B(0,3.213,.043,d+.014,.038,.036,brassWarm)
             B(0,3.069,.041,d+.004,.052,.024,0xa57640)
             if(Math.abs(Math.sin(t))<.669)return
             P(0,1.609,.006,d-.008,2.864,m.channel.pane)
             B(0,.147,0,d+.002,.148,.079,0x736348)
             B(d*.494,1.671,0,.026,2.99,.049,metal)
             B(0,1.093,.012,d,.046,.051,bronzeGray)
          })
       }
       for(let j=0;j<4;j++)k.group(pivot,0,z,j*pi*.5+s*.627,()=>{
          P(.002,1.628,r*.495,r-.081,2.788,m.channel.pane,(j%2?1:-1)*pi*.5)
          B(0,1.645,r-.064,.073,2.931,.071,metal)
          B(0,1.481,r-.101,.118,.088,.033,bronzeGray)
          B(0,2.999,r*.487,.066,.073,r-.026,metal)
          B(0,2.917,r*.487,.098,.048,r-.056,brassWarm)
          B(0,1.071,r*.487,.084,.153,r-.047,metal)
          B(0,1.127,r*.499,.097,.027,r-.071,brassWarm)
          B(0,.218,r*.487,.087,.185,r-.049,bronzeGray)
          R(.074,1.031,.181,.074,1.031,r-.139,.022,brassWarm,6)
       })
       shade(pivot,.149,z+.151,2.622,2.816)
    }
    B(0,.086,.259,w,.067,.434,0x403935)
    B(0,.132,.483,w,.022,.082,0xb39667)
    for(let i=0;i<11;i++)B(0,.139,-.277-i*.119,main?1.818:1.66,.018,.039,0x544942)
    if(main){
       B(0,.116,-.866,1.843,.036,1.361,0x282621)
       B(0,.129,.097,1.842,.026,.054,brassWarm)
    }
 }
 // The three cast-glass fields have 240 units. Each casting is a
 // faceted fan with a folded edge and narrow lead return. The diagonal
 // bronze arc crosses the mold seams only on the central field.
 function corning(k,a,x,y,z,w,h,center,lod){
    const {B,m}=a,T=k.T
    if(!m.corning){
       const glass=new T.MeshStandardMaterial({color:0x3c3129,metalness:.337,roughness:.256})
       glass.name='30 Rock • cast screens'
       glass.onBeforeCompile=s=>{
          k.night?.clock(s)
          s.vertexShader='varying vec2 castUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             castUV=uv;
          `)
          s.fragmentShader='varying vec2 castUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
             vec3 vCast=normalize(vViewPosition);
             vec3 hCast=inverseTransformDirection(reflect(-vCast,normal),viewMatrix);
             float mainBay=1.-step(1.5,castUV.x);
             vec2 st=castUV-vec2(2.-2.*mainBay,0.);
             // The seams carry long splintered diagonal folds. Fine mold
             // striations are coherent from panel to panel, unlike the
             // changing reflected streaks from the opposite buildings.
             vec2 ray=st-vec2(.051,.962);
             float radius=length(ray);
             float angle=atan(ray.x,-ray.y);
             float band=floor(radius*7.72);
             float fan=floor(angle*5.7);
             float seed=fract(sin(71.33*band+56.214*fan)*8528.64);
             float fold=fract(4.03*st.x-4.93*st.y+seed*.41+radius*1.527);
             float grain=abs(fract(radius*7.72)-.5)*2.;
             float sharp=mix(fold,1.-fold,step(.5,grain));
             float split=.15+grain*.45+sharp*.5;
             float edge=1.-clamp(dot(vCast,normal),0.,1.);
             float flash=hCast.z+.6*sharp-.228*split;
             float rake=smoothstep(.21,.77,hCast.y+.326*seed);
             vec2 f=abs(fract(vec2(flash*1.213,(hCast.y+.277*grain)*2.78))-.5);
             float web=smoothstep(.32,.476,max(f.x,f.y));
             float cut=step(.872,grain)*(.073+.921*smoothstep(.81,.93,sharp));
             vec3 sky=mix(vec3(.184,.144,.116),vec3(.267,.395,.576),rake);
             vec3 reflection=sky*(.053+.413*cut+.22*web)*split;
             float diamond=1.-2.*abs(fract(angle*12.87)-.5);
             float width=.001+.022*diamond;
             float inset=radius-.891-width*.14;
             float line=abs(inset)-width;
             float aa=max(.001,fwidth(line)*.526);
             float gilt=(1.-smoothstep(-aa,aa,line))*mainBay;
             float ridge=mix(.86,.38,step(.0,inset));
             vec3 warm=vec3(.811,.502,.157)*ridge*(.57+.812*split);
             vec3 transmittance=vec3(.007,.007,.006)+vec3(.018,.012,.003)*seed;
             vec3 litGlass=.218*outgoingLight+reflection*(.511+.622*edge)+transmittance;
             #ifdef CITY_LIGHT_CLOCK
               litGlass=mix(litGlass,vec3(.474,.342,.153)*(.303+.465*web+.168*cut),nxCycle.x);
               warm*=1.+nxCycle.x*.61;
             #endif
             outgoingLight=mix(litGlass,warm,gilt);
             #include <opaque_fragment>
          `)
       }
       glass.customProgramCacheKey=()=> 'castGlassEast2'
       m.corning=glass
    }
    const cols=6,rows=center?20:10,dx=w/cols,dy=h/rows
    B(x,y,z-.096,w+.038,h+.047,.167,0x1b1816)
    const pos=[],uv=[]
    for(let i=0;i<cols;i++){
       for(let j=0;j<rows;j++){
          const r=k.rng((i+j*cols+31)%84+614)
          const middle=[.179+.609*r(),.226+.558*r(),.014+r()*.027]
          const edge=[[0,0,.012],[1,0,.011],[1,1,.013],[0,1,.011]]
          if(!lod)edge.splice((j+i)%2?1:3,0,[.132+r()*.739,(i+j)%2?0:1,.019])
          for(let t=0;t<edge.length;t++)for(let [u,v,d] of [edge[t],edge[(t+1)%edge.length],middle]){
             const X=(u+i)/cols,Y=(v+j)/rows
             pos.push(x+w*(X-.5),y+h*(Y-.5),z+d)
             uv.push(X+(center?0:2),Y)
          }
       }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.computeVertexNormals();k.add(g,m.corning)
    if(!lod){
       for(let i=0;i<=cols;i++){
          const X=x-w/2+i*dx
          B(X,y,z+.041,.039,h+.054,.099,0x403932)
          B(X-.009,y,z+.093,.009,h+.013,.014,0x9b8868)
       }
       for(let j=0;j<=rows;j+=center?4:2){
          const Y=y-h/2+dy*j
          B(x,Y,z+.024,w,.033,.061,0x463d33)
          if(j%4===0)for(let i=0;i<cols;i++)B(x-w/2+(i+.5)*dx,Y,z+.057,.063,.047,.041,bronze)
       }
    }
    for(let s of [-1,1]){
       B(x+s*w/2,y,z+.023,.118,h+.134,.178,0x37312d)
       B(x+s*(w/2-.052),y,z+.115,.024,h+.087,.025,bronze)
    }
 }
 // Four storefront modules turn onto the plaza. The broad inner
 // openings are the shop entrances and the narrow outer bays are
 // display cases. See the 2020 LPC storefront survey, nos. 33–36.
 const studioLetter=[
    'F·A·O  SCHWARZ','J.CREW','TOP OF THE ROCK','LOUIS MARTIN JEWELERS',
    'NBC STUDIOS','COFFEE','LA MAISON DU CHOCOLAT','ROCKEFELLER CENTER',
    'THE SHOP AT NBC STUDIOS','30 ROCKEFELLER PLAZA','THE RAINBOW ROOM','OBSERVATION DECK'
 ]
 function ribbonType(c){
    c.save();c.textBaseline='middle';c.textAlign='center'
    for(let i=0;i<studioLetter.length;i++){
       const y=512+i*32
       c.fillStyle='#171519';c.fillRect(768,y,256,32)
       c.font=i===1?'bold 25px Georgia':'23px Georgia'
       c.fillStyle='#8e6d4f';c.fillText(studioLetter[i],896.5,y+18,241)
       c.fillStyle='#ffdf96';c.fillText(studioLetter[i],896,y+16,241)
    }
    // The lower margin is split between the cross-street names and
    // four distinct skyline views on the observation ticket displays.
    const captions=['STUDIO OPTIX','Allen Edmonds','BARBERINO’S','T U M I',
       'MOLESKINE','P I Q','30 ROCKEFELLER PLAZA','THE RINK SHOP']
    for(let i=0;i<captions.length;i++){
       const x=i%2*256,y=896+Math.floor(i/2)*32
       c.fillStyle='#191718';c.fillRect(x,y,256,32)
       c.font=i===3||i===5?'bold 24px Arial':'23px Georgia'
       c.fillStyle='#f7da9d';c.fillText(captions[i],x+128,y+17,245)
    }
    c.save();c.translate(512,896)
    c.beginPath();c.rect(0,0,512,128);c.clip()
    const sky=c.createLinearGradient(0,0,0,128)
    sky.addColorStop(0,'#528dbf');sky.addColorStop(.32,'#a4cee8')
    sky.addColorStop(.5,'#f6c59f');sky.addColorStop(1,'#cc9783')
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    rect(0,0,512,128,sky)
    for(let j=0;j<4;j++){
       const step=4+j*3,palette=['#718d9e','#466f92','#395069','#263b50']
       for(let i=0;i*step<540;i++){
          const x=i*step-9-j*3,y=49+j*16+17*Math.sin(i*17.137+j*3.39)
          rect(x,y,step+.415,91,palette[j]);rect(x+1,y+1,step*.21,72,'#d3b293')
          if(j===3)for(let q=0;q<step*.72;q+=3)rect(x+q+4,y+4,1.4,41,'#7990a4')
       }
       if(j===1){
          for(const [x,Y] of [[124,14],[277,22],[379,35]]){
             rect(x-9,Y+25,18,78,'#2e4151');rect(x-6,Y+16,12,31,'#2e4151')
             rect(x-4,Y+6,8,22,'#2e4151');rect(x-1,Y-5,2,35,'#2e4151')
             rect(x-3,Y+11,4,65,'#bddfe7')
          }
       }
    }
    c.restore()
    c.restore()
 }
 function studioSign(a,id,x,y,z,w,h){
    const u=id<12?.751:(id%2)*.25+.001
    const v=1-(id<12?512+id*32:896+Math.floor((id-12)/2)*32)/1024
    a.plane(x,y,z,w,h,a.m.casting,u,v-.029,u+.248,v-.002)
 }
 // Illustrated toy-town panorama and luminous lettering share one
 // staged sheet. This keeps the street portals in the same draw as
 // their freestanding side text and the small display backgrounds.
 function studioPage(k,m){
   if(m.studioPage)return
   const atlas=k.paintSteps(1024,1024,function*(c){
      const random=k.rng(301949)
      const grad=(a,b,...colors)=>{
         const r=c.createLinearGradient(0,a,0,b)
         colors.forEach((col,i)=>r.addColorStop(i/(colors.length-1),col))
         return r
      }
      const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      const ring=(x,y,r,color)=>{
         c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
      }
      const line=(x,y,X,Y,w,col)=>{
         c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
      }
      const poly=(col,...xy)=>{
         c.beginPath()
         for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
         c.closePath();c.fillStyle=col;c.fill()
      }
      const cream='#ffe0a8',red='#ad2530',navy='#243248',warm='#dc9856',night='#211d26'
      c.save();c.beginPath();c.rect(0,0,1024,512);c.clip()
      rect(0,0,1024,512,grad(0,371,'#321f2b','#354e70','#997380','#e2a962','#f7ddaa'))
      for(let i=0;i<148;i++){
         const x=random()*1024,y=random()*251,r=1+random()*3
         if(i%6)ring(x,y,r*.41,cream)
         else{
           line(x-r,y,x+r,y,1.3,cream)
           line(x,y-r*1.87,x,y+r*1.87,1.26,cream)
         }
      }
      ring(674,107,36,cream)
      for(let i=0;i<45;i++){
        const x=random()*1024,y=208+81*random(),w=26+39*random()
        rect(x,y,w,139,'#64424a')
        rect(x+5,y-5,w-10,8,'#64424a')
        if(i%3)rect(x+w*.5,y-21,3,21,'#64424a')
      }
      yield
      let index=0
      for(let x=-22;x<1024;){
         let w=33+47*random(),h=109+139*random(),y=384-h
         const tower=++index%4===1
         const a=[navy,red,'#71272e','#405472','#754233'][index%5]
         rect(x,y,w,h,a)
         rect(x+w*.8,y+5,w*.2,h-3,night)
         rect(x,y,w,5,cream)
         rect(x+3,y+7,w-5,2.1,warm)
         if(tower){
            rect(x+6,y-15,w-15,16,a);rect(x+11,y-27,w-25,13,a)
            poly(a,x+11,y-27,x+w*.49,y-79,x+w-14,y-27)
            line(x+w*.49,y-89,x+w*.49,y-27,1.52,warm)
            ring(x+w*.49,y-89,2.7,cream)
         }
         for(let j=0;j<w*.59;j+=9)for(let t=13;t<h-9;t+=16)
            rect(x+6+j,y+t,4.373,8.15,random()<.63?cream:night)
         x+=w-3.37
         if(index%6===0)yield
      }
      // A moonlit toy train crosses the viaduct above the shelves.
      rect(0,356,1024,153,'#482b26')
      rect(0,356,1024,8,'#e6b86a')
      for(let j=-1;j<9;j++){
         const x=63+j*125
         ring(x,422,53,'#98633f');ring(x,422,48,'#412e2e')
         rect(x-53,423,106,89,'#98633f');rect(x-48,422,96,91,'#412e2e')
         for(let i=0;i<8;i++)ring(x-46+13*i,398+18*Math.cos(i*.877-1.496),2.6,cream)
      }
      for(let j=0;j<7;j++){
         const x=193+j*107,A=j%2?red:'#193934'
         for(let q=-1;q<2;q++){
            ring(x+q*34,344,10.7,navy);ring(x+q*34,344,7.09,cream);ring(x+q*34,344,3,red)
         }
         rect(x-52,332,110,7,warm);rect(x-45,298,91,36,A);rect(x-48,293,97,6,night)
         for(let q=0;q<5;q++){
             rect(x-41+17*q,302,11,17,cream);rect(x-40+17*q,302,10,4,warm)
         }
      }
      rect(72,313,86,24,red);rect(107,295,34,29,navy);rect(79,291,15,23,night)
      rect(71,291,29,6,warm);rect(103,291,43,7,red);rect(112,302,21,13,cream)
      for(let x of [83,104,126]){ring(x,344,10,night);ring(x,344,6,cream)}
      for(let x of [63,51,31,13])ring(x,232+x*.8,14,'#efe7d0a1')
      for(let i=0;i<14;i++){
         const x=i*78-17
         rect(x,0,77,19,i%2?red:cream)
         poly(i%2?red:cream,x,19,x+39,52,x+77,19)
         ring(x+39,22,4.819,'#cc8d50')
      }
      rect(0,0,1024,7,'#523017')
      rect(0,487,1024,28,'#33201a');rect(0,487,1024,4,cream)
      c.restore();yield
      const lines=[
       'OBSERVATION  DECK','30 ROCKEFELLER PLAZA','RAINBOW ROOM',
       'TOP  OF  THE  ROCK','N B C','S T U D I O S','THE TONIGHT SHOW','STARRING JIMMY FALLON'
      ]
      c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
      for(let i=0;i<lines.length;i++){
         const y=512+i*64,w=i===4?227:i===5?505:991,blue=i===0||i===3||i===6
         const text=lines[i]
         c.font=(i===4?'bold 60px ':'bold 55px ')+'Arial'
         let scale=w/c.measureText(text).width
         c.save();c.translate(512,y+32);c.scale(scale,1)
         const stroke=(e,t,dy)=>{c.strokeStyle=t;c.lineWidth=e/Math.max(1,scale*.5);c.strokeText(text,0,dy)}
         stroke(9.5,'#16191d',1.74)
         stroke(4.631,blue?'#22477c':'#8e251f',.162)
         c.fillStyle=blue?'#488bda':'#d8432e';c.fillText(text,0,0)
         stroke(1.4,blue?'#bdf3ff':'#ffce91',-.086)
         c.restore()
         yield
      }
      c.restore()
   },true)
   let own=true
   const release=()=>{if(own)atlas.dispose();own=false}
   k.onStageCancel?.(release)
   k.phases(function unveil(){
     if(m.studioPage)return release()
     atlas.anisotropy=k.eco?2:6
     m.studioPage=new k.T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,
         emissive:0xfff4e7,emissiveIntensity:.467,roughness:.507,alphaTest:.34})
     m.studioPage.name='Rockefeller • street lettering and toy windows'
     own=false
     k.prepare?.queueTexture?.(atlas)
   })
 }
 function toyWall(k,a,w,h,z,variant){
   const {B,R,m}=a,ivory=0xf1d8a2,red=0x9b1d25,green=0x285846
   const gold=0xd7aa58,coal=0x27242b
   const edge=variant%2?.154:.003
   a.plane(0,.161+h*.5,z,w,h,m.studioPage,edge,.504,variant%3?.996:.816,.997)
   // Lacquered shelves of toys and gift cartons recede behind the
   // cabinet glazing. The central aisle stays visually open.
   const count=Math.floor((w-.34)/.35)
   for(let j=0;j<2;j++){
      const y=.277+j*.418
      B(0,y,z+.227,w-.127,.07,.366,0x6b3721)
      B(0,y+.012,z+.414,w-.137,.027,.033,gold)
      for(let i=0;i<count;i++){
         const x=.345*(i-(count-1)*.5)
         if(variant===0&&Math.abs(x)<.777)continue
         const H=.241+.083*Math.cos((i+j*5.223)*3.48)
         const col=[red,green,ivory,0x345874][(i+j+variant)%4]
         B(x,y+.037+H*.5,z+.191,.311,H,.229,col)
         B(x,y+.031+H,z+.201,.319,.041,.235,0xc2a256)
         B(x,y+.041+H*.5,z+.326,.043,H+.011,.011,gold)
      }
   }
   if(variant===0){
      // Ivory keys and two wheel rims visible through the entrance.
      B(0,.516,z+.529,1.526,.612,.387,red)
      for(let i=0;i<13;i++){
         const x=(i-6)*.115
         B(x,.871,z+.618,.108,.061,.385,ivory)
         if(![2,6].includes(i%7)&&i<12)B(x+.055,.91,z+.584,.059,.047,.245,coal)
      }
      for(let s of [-1,1]){
         R(s*.521,.271,z+.411,s*.521,.271,z+.729,.156,coal,10)
         R(s*.521,.271,z+.731,s*.521,.271,z+.759,.087,gold,9)
      }
   }
 }
 function screenCraft(k,a,type){
    const {B,R,m}=a,{profile,done}=channelCraft(k,a)
    const ivory=0xffe8b7,snow=0xfaf4e0,red=0xbb2029,navy=0x202e46,coal=0x2c201e
    const black=0x1a1619,gold=0xe6b750,azure=0x4877a7
    function cylinder(x,y,z,r,h,col,shine=.331){
       profile(x,y,z,10,[[0,r,r,col],[h,r,r,col],[h,.002,.002,col]],false,shine)
    }
    function drum(x,y,z,r,h){
       cylinder(x,y,z,r,h,red)
       cylinder(x,y-.013,z,r+.017,.037,navy)
       cylinder(x,y+h-.036,z,r+.019,.051,ivory)
       for(let n=0;n<12;n++){
          const point=i=>[x+(r+.012)*Math.sin(i*Math.PI/6),y+(i%2?.028:h-.029),z+(r+.012)*Math.cos(i*Math.PI/6)]
          if(n<4||n>8)R(...point(n),...point(n+1),.007,gold,4)
       }
    }
    function box(x,y,z,w,h,tone,ribbon){
       B(x,y+h/2,z,w,h,w*.864,tone)
       B(x,y+h-.034,z,w+.022,.071,w*.864+.021,tone)
       B(x,y+h/2,z+w*.437+.018,w*.155,h+.027,.018,ribbon)
       B(x,y+h+.014,z,w*.159,.023,w*.857,ribbon)
       B(x,y+h+.016,z,w+.017,.024,w*.159,ribbon)
       for(let s of [-1,1])R(x,y+h+.031,z,x+s*w*.226,y+h+.067,z,.018,ribbon,5)
    }
    if(type==='rocket'){
       // Candy-red launch fins and a continuous cast hull with a raised
       // circular porthole. The model is entirely behind the shop glass.
       const z=-.783
       drum(0,.172,z,.513,.239)
       profile(0,.416,z,15,[
          [0,.247,.206,navy],[.063,.249,.207,coal],[.154,.189,.162,gold],[.232,.254,.217,red],
          [.261,.287,.244,snow],[.852,.412,.351,ivory],[1.247,.436,.371,snow],
          [1.624,.416,.353,ivory],[1.677,.413,.349,gold],[1.694,.422,.357,red],
          [1.769,.398,.348,red],[1.963,.326,.274,red],[2.228,.157,.141,red],[2.361,.039,.037,gold]
       ],false,.791)
       cylinder(0,2.745,z,.018,.274,gold)
       for(let s of [-1,1]){
          const tip=s*.57
          profile(0,.436,z,7,[[0,.039,.014,red,tip],[.193,.094,.041,red,tip],
             [.474,.167,.056,red,s*.474],[.649,.162,.046,red,s*.418],[1.121,.044,.027,red,s*.386]])
          R(tip,.411,z,tip,.5,z,.051,gold,7)
          drum(s*.724,.168,z+.218,.284,.422)
          box(s*.736,.608,z+.212,.351,.237,s>0?red:azure,gold)
          box(s*.927,.171,-.234,.315,.287,s>0?ivory:red,navy)
       }
       profile(0,1.654,z+.321,14,[
          [0,.224,.224,navy],[.049,.219,.219,red],[.066,.189,.189,gold],
          [.062,.166,.166,navy],[.082,.141,.141,0x345066],[.103,.039,.039,0x619cbc],[.109,.001,.001,0x91b5d3]
       ],true,.841)
       for(let n=0;n<8;n++){
          const x=.191*Math.sin(n*Math.PI/4),Y=1.654+.191*Math.cos(n*Math.PI/4)
          R(x,Y,z+.366,x,Y,z+.396,.016,ivory,6)
       }
       for(let j=0;j<6;j++){
          const x=(j%2?1:-1)*(.718+.2*Math.sin(j*4.617)),Y=1.31+j*.234
          const Z=-.694-j%3*.122
          R(x,Y,Z,x,3.151,Z,.003,gold,4)
          for(let t of [0,1,2]){
             const u=.105*Math.cos(t*Math.PI/3),v=.105*Math.sin(t*Math.PI/3)
             R(x-u,Y-v,Z,x+u,Y+v,Z,.011,m.pearl,4)
          }
       }
    }else if(type==='guardsman'){
       const z=-.407
       drum(0,.162,z,.291,.18)
       for(let s of [-1,1]){
          cylinder(s*.086,.343,z,.081,.614,navy)
          cylinder(s*.091,.342,z,.084,.296,black)
          cylinder(s*.094,.623,z,.093,.037,gold)
          B(s*.094,.397,z+.092,.155,.111,.227,black)
          cylinder(s*.233,.88,z,.072,.491,red)
          cylinder(s*.233,.846,z,.076,.093,snow)
          cylinder(s*.233,.776,z,.063,.089,ivory)
          cylinder(s*.219,1.344,z,.093,.089,gold)
          cylinder(s*.214,1.403,z,.093,.049,navy)
       }
       profile(0,.85,z,12,[[0,.172,.127,red],[.067,.174,.127,red],
          [.105,.171,.136,navy],[.147,.161,.137,navy],[.151,.158,.13,red],
          [.515,.204,.148,red],[.57,.148,.124,red],[.611,.134,.109,ivory]])
       B(0,.984,z+.137,.081,.071,.023,gold)
       for(let y of [1.088,1.163,1.238,1.313]){
         B(0,y,z+.14,.244,.018,.022,gold)
         for(let s of [-1,1])R(s*.118,y,z+.127,s*.118,y,z+.162,.019,gold,5)
       }
       cylinder(0,1.448,z,.147,.274,0xf7cd91)
       cylinder(0,1.714,z,.179,.341,navy)
       cylinder(0,1.701,z,.189,.042,gold)
       cylinder(0,2.022,z,.183,.064,gold)
       for(let s of [-1,1]){
          R(s*.052,1.609,z+.127,s*.052,1.609,z+.155,.018,black,6)
          R(0,1.535,z+.151,s*.106,1.521,z+.139,.018,coal,5)
          R(.114*s,1.45,z,.13*s,1.702,z,.031,snow,5)
       }
       B(0,1.578,z+.152,.037,.079,.036,red)
       B(0,1.489,z+.15,.132,.042,.014,snow)
       R(0,1.87,z+.137,0,1.87,z+.194,.07,gold,8)
       R(0,2.017,z,.019,2.274,z,.043,red,6)
    }else{
       for(let s of [-1,1]){
          const x=s*.191
          drum(x,.144,-.581,.209,s===1?.605:.329)
          for(let j=0;j<3;j++)box(x,(s===1?.765:.493)+j*.217,-.578,.31-j*.027,.203,
            [red,azure,snow][(j+1+(s<0?1:0))%3],j%2?red:gold)
       }
    }
    done()
 }
 function cornerShops(k,a,lod,s){
    const {B,P,R,m}=a,north=s>0,sign=north?1:0
    const iron=0x342827,steel=0x69493a,bronzed=0xc29c62,shirt=0xeee4cc
    const {stone}=lod?{}:channelApi(k,a,0)
    const atelier=!lod&&globalThis.CityFifthAtelier?.(k)
    const W=11.233
    // Turn the portal's bookend back to meet the two recessed shops.
    B(-s*(W*.5-.05),3.84,.826,.223,7.672,2.062,limestone)
    B(-s*(W*.5-.039),1.773,.948,.266,3.514,2.177,0x817b77)
    B(0,3.801,-1.703,W,7.861,.216,0x332920)
    const end=(north?29.027:28.271)-21.79,returnWidth=end-W*.5
    B(s*(end-returnWidth*.5),3.821,-.713,returnWidth+.038,7.847,1.974,limestone)
    B(s*(end-returnWidth*.5),1.752,-.69,returnWidth+.042,3.586,2.024,0x7c6e63)
    for(let [u,w] of [[-5.063,1.036],[1.634,1.285],[5.303,.579]]){
       const x=s*u
       B(x,3.813,-.671,w,7.771,1.977,limestone)
       B(x,1.736,-.659,w+.013,3.591,2.029,0x76716c)
       if(lod)continue
       stone(x,5.604,.332,w-.017,4.138)
       a.plane(x,1.778,.367,w-.016,3.495,m.casting,.396,.156,.692,.494)
       for(let j=0;j<4;j++)B(x,3.603+j*1.114,.335,w-.013,.014,.02,0x867666)
    }
    B(0,7.61,-.616,W+.051,.204,1.662,limestone)
    for(let entry of [true,false]){
       const x=s*(entry?-1.777:3.647),w=entry?5.571:2.733
       k.group(x,0,0,0,()=>{
          B(0,3.972,.041,w+.059,.637,.396,iron)
          B(0,4.869,-.621,w+.031,1.183,1.837,limestone)
          B(0,6.536,.009,w+.019,2.281,.112,0x30302e)
          B(0,4.381,.301,w+.042,.114,.119,0x92826e)
          B(0,5.392,.299,w+.046,.139,.122,0x9f8b77)
          B(0,.108,.131,w+.031,.191,.223,granite)
          if(lod){
             B(0,1.898,-.173,w,3.422,.316,0x463d34)
             studioSign(a,sign,0,3.971,.257,north?1.289:entry?3.126:2.222,.426)
             return
          }
          stone(0,4.891,.315,w+.022,.907)
          B(0,6.491,.094,w-.114,1.978,.079,north?0x655134:0x354764)
          P(0,6.49,.144,w-.112,1.991,m.channel.pane)
          for(let j=0;j<=(entry?3:2);j++){
             const X=(j/(entry?3:2)-.5)*(w-.041)
             B(X,6.488,.129,.048,2.097,.062,steel)
          }
          if(!north)toyWall(k,a,w,3.419,-1.51,entry?0:1)
          else if(!window.CityShopDepth?.bay?.(k,0,1.928,-1.51,w,3.448,
             {x:0,w,h:3.448,seed:549,salon:8,entrySide:0})){
             a.art(0,1.928,-1.508,w,3.448,34)
          }
          B(0,.129,-.65,w,.075,1.729,north?0xc59c6b:0x946746)
          B(0,3.603,-.638,w,.091,1.755,0xa47e57)
          B(0,3.574,-.674,w-.254,.058,.051,m.pearl)
          for(let t of [-1,1]){
             B(t*(w/2-.026),1.924,-.617,.097,3.543,1.745,0x5b4435)
             B(t*(w/2-.051),1.935,.248,.084,3.483,.134,iron)
             B(t*(w/2-.078),1.928,.319,.019,3.457,.027,steel)
          }
          B(0,3.933,.274,w-.073,.446,.094,0x161517)
          for(const y of [3.673,3.717,4.167,4.213]){
             B(0,y,.293,w+.014,.04,.089,y<3.7||y>4.2?steel:iron)
          }
          studioSign(a,sign,0,3.938,.34,north?1.312:entry?3.214:2.244,.363)
          for(let i=-1;i<=1;i++)R(i*w*.266,3.555,-.519,i*w*.266,3.492,-.491,.089,m.pearl,7)
          const portal=3.232
          if(entry){
             // Bronze framed outer leaves, clear transom and aligned
             // inner door pair, mullions, kickplates and vertical pulls.
             P(0,3.14,.108,portal,.883,m.channel.pane)
             B(0,2.668,.144,portal+.109,.149,.156,iron)
             B(0,2.683,.229,portal+.137,.036,.027,bronzed)
             for(let t of [-1,1]){
                const d=(w-portal)*.5,center=t*(portal+d)*.5
                P(center,1.893,.157,d-.111,3.393,m.channel.pane)
                P(t*portal*.25,1.357,.058,portal*.5-.091,2.463,m.channel.pane)
                B(t*portal*.5,1.911,.103,.125,3.493,.229,iron)
                B(t*portal*.5,1.366,.204,.116,2.431,.048,bronzed)
                B(t*.041,1.358,.089,.077,2.484,.116,steel)
                B(t*.047,1.347,.155,.062,2.472,.035,bronzed)
                B(t*portal*.25,.231,.122,portal*.5-.109,.196,.062,bronzed)
                B(t*portal*.25,2.533,.097,portal*.5-.133,.134,.116,bronzed)
                B(t*portal*.25,1.127,.087,portal*.5-.097,.094,.084,steel)
                for(let y of [.846,1.412])R(t*.21,y,.063,t*.21,y,.257,.018,steel,6)
                R(t*.21,.766,.244,t*.21,1.49,.244,.027,bronzed,8)
                B(t*1.595,1.361,-.984,.062,2.392,.139,steel)
                B(t*1.595,1.372,-.936,.043,2.423,.077,bronzed)
                B(t*.819,2.564,-.986,1.614,.068,.053,iron)
                if(north){
                   for(let i=0;i<5;i++){
                      const Y=.364+.386*i
                      B(center,Y,-.566,.883,.041,.521,0x966340)
                      for(let j=0;j<3;j++)B(center-.127,Y+.058+.076*j,-.556,.45,.073,.37,
                        [0xa8b7c7,shirt,0x5c5144,0x8e8478,0x8b5124][(i+j)%5])
                   }
                }else k.group(center,0,-.174,0,()=>screenCraft(k,a,t>0?'guardsman':'presents'))
             }
             B(0,.121,-.025,portal+.067,.044,.661,0xa68b67)
             B(0,.176,-.677,portal-.141,.026,1.166,0x4e4036)
          }else{
             P(0,1.909,.133,w-.111,3.389,m.channel.pane)
             if(north&&atelier){
                R(-1.104,2.491,-1.254,1.104,2.491,-1.254,.021,bronzed,7)
                for(let h of [-1.101,1.101])R(h,1.224,-1.253,h,2.51,-1.253,.021,bronzed,7)
                for(let j=-5;j<=5;j++){
                   const x=j*.181
                   R(x,2.324,-1.208,x,2.486,-1.259,.01,bronzed,5)
                   B(x,1.873,-1.21,.149,.977,.338,[0xaea083,0x414851,shirt,0xdaded9,0xcd9062][(j+5)%5])
                }
                for(let j=-1;j<=1;j++){
                   const x=j*.723,Y=j===0?.486:.274
                   B(x,(Y+.166)/2,-.511,.681,Y-.166,.827,0xc59763)
                   B(x,Y,-.511,.698,.047,.838,0xd7b082)
                   atelier.outfit(x,Y+.026,-.527,.113*j,['suit','trench','cocktail'][j+1],
                      [shirt,0x565a33,0x99714c][j+1],[0x31363d,0x474e2d,0xa99e8e][j+1],.975,0xf4e7cc)
                }
                atelier.bag(-.442,.204,-.11,.039,0x9b3926,0xc8a256,.374,.267,.136)
             }else if(!north)screenCraft(k,a,'rocket')
          }
          k.night?.light(0,2.452,.395,north?0xffd097:0xffb16e,.939,'store')
       })
    }
 }
 // Roll the horizontal bands around the corners of a projecting box.
 // Offset each metal tier in both dimensions, so even looking along a
 // side at a shallow angle the fine ribs have distinct silhouettes.
 function marqueeBody(k,w,h,d,y,r,finish,closed=true){
    const pos=[],idx=[],half=w*.5,S=[]
    S.push([-half,0])
    for(const s of [-1,1])for(let i=0;i<=6;i++){
       const a=(s===-1?Math.PI:Math.PI*.5)-Math.PI*.5*i/6
       S.push([s*(half-r)+r*Math.cos(a),d-r+r*Math.sin(a)])
    }
    S.push([half,0])
    for(let j=0;j<S.length;j++){
       const [x,z]=S[j],q=pos.length/3
       pos.push(x,y-h*.5,z,x,y+h*.5,z)
       if(j)idx.push(q-2,q,q+1,q-2,q+1,q-1)
    }
    if(closed)for(let s of [-1,1]){
       const start=pos.length/3,Y=y+s*h*.5
       for(const [x,z] of S)pos.push(x,Y,z)
       for(let i=1;i<S.length-1;i++){
          const j=i+start
          if(s>0)idx.push(start,j,j+1);else idx.push(start,j+1,j)
       }
    }
    const g=new k.T.BufferGeometry()
    g.setAttribute('position',new k.T.Float32BufferAttribute(pos,3))
    g.setIndex(idx);g.computeVertexNormals()
    k.add(g,finish);g.dispose()
 }
 function neonLetter(a,id,x,y,z,w,h){
    const half=(id===4?113.5:id===5?252.5:497)/1024
    a.plane(x,y,z,w,h,a.m.studioPage,.5-half,.5-(id+1)*.0625+.001,.5+half,.5-id*.0625-.001)
 }
 function studioMarquee(k,a,lod,sixth=false){
   const {B,P,R,m}=a
   const w=sixth?7.794:11.823,t=sixth?7.395:10.126,d=sixth?3.726:5.711,r=sixth?.438:.697
   const height=sixth?4.582:4.953
   const iron=0x262930,metal=0x454748,chrome=k.mat(0xb4a996,.328,.441)
   const dd=sixth?d-.237:d-.988
   marqueeBody(k,w,.939,d,height+.467,r,metal)
   marqueeBody(k,t,sixth?.966:1.624,dd,height+(sixth?1.426:1.719),r*.881,iron)
   if(lod)return
   // Three stacked bands of chrome over a warm-white strip soffit.
   k.phases(function roundedReturns(){
     for(let j=0;j<=4;j++)marqueeBody(k,w+.063,.055,d+.041,height+.077+j*.207,r+.027,chrome)
     for(let j=0;j<=4;j++)marqueeBody(k,t+.057,.038,dd+.039,height+1.061+j*.216,r*.881+.022,chrome)
     const count=sixth?6:8
     for(let j=0;j<count;j++){
        const x=(j-(count-1)*.5)*(w-1.021)/count
        B(x,height-.033,d*.506,.765,.097,d-.694,iron)
        B(x,height-.103,d*.496,.391,.068,d-.957,m.pearl)
        B(x,height-.104,d*.926,.412,.074,.096,bronze)
        for(let s of [-1,1])B(x+s*.237,height-.057,d*.492,.036,.187,d-.893,metal)
     }
     for(let s of [-1,1])B(s*(w*.5-.334),height-.021,(d-.99)*.5,.094,.098,d-1.197,bronze)
   },function bronzeNeon(){
     if(sixth){
        neonLetter(a,6,0,height+1.467,dd+.114,6.563,.631)
        neonLetter(a,7,0,height+.426,d+.106,6.735,.423)
        return
     }
     // The 49th and 50th Street faces both have the red address beneath
     // the blue observation deck letters. Walking past reveals NBC,
     // the Rainbow Room and Top of the Rock on the two end returns.
     neonLetter(a,0,0,height+1.554,dd+.167,7.019,.555)
     neonLetter(a,1,0,height+.449,d+.151,7.639,.462)
     for(let s of [-1,1]){
        k.group(s*(t*.5+.132),height,dd*.475,s*Math.PI*.5,()=>{
           neonLetter(a,2,0,2.367,0,3.711,.443)
           neonLetter(a,3,0,1.545,.019,3.794,.487)
        })
        k.group(s*(w*.5+.127),height,d*.434,s*Math.PI*.5,()=>{
           neonLetter(a,4,-1.182*s,.482,.003,1.78,.944)
           neonLetter(a,5,.967*s,.461,.004,2.314,.478)
        })
        k.night?.light(s*2.476,height-.35,2.88,0xffe1a0,.816,'store')
        k.night?.light(s*(w*.5+.249),height+.373,d*.54,0xff5630,.342,'wash')
     }
   })
 }
 function landmarkPort(k,a,lod){
    const {B,m,P,R}=a
    const {stone}=lod?{}:channelApi(k,a,0)
    B(0,8.709,.229,9.883,10.979,.238,limestone)
    for(let t of [-1,1]){
       B(t*4.299,6.656,.327,1.499,13.376,.396,middle)
       B(t*4.26,1.715,.419,1.488,3.486,.329,0x7d7870)
       if(lod)continue
       stone(t*4.299,8.281,.546,1.48,9.583)
       B(t*4.299,2.134,.632,.629,1.493,.126,0x212326)
       for(let i=0;i<4;i++)B(t*4.299,2.501-i*.139,.701,.394,.023,.026,i===0?brass:silver)
       B(t*4.299,1.707,.724,.493,.045,.042,brass)
       for(let h=0;h<8;h++)B(t*4.299,3.524+h*1.15,.55,1.42,.018,.011,0x8e7d66)
       // Narrow limestone shoulders carry the stepped facets above the
       // window. Their changing thickness reads against the sky at dusk.
       const x=t*4.299
       for(let i=-2;i<=2;i++){
          const X=x+i*.215,H=2.48-.218*Math.abs(i),Z=.65+.103*(2-Math.abs(i))
          B(X,12.887,Z,.197,H,.213,i%2?0xb3a18a:0xc1af97)
          R(X,11.722,Z,X+t*.202,12.637,Z+.087,.102,limestone,5)
          B(X,13.917-.123*Math.abs(i),Z+.074,.174,.424,.179,pale,0,.187*i)
       }
       B(x,11.427,.682,1.246,.238,.471,pale)
       B(x,14.143,.569,1.369,.157,.369,limestone)
    }
    B(0,9.642,.398,6.986,4.218,.141,0x26323b)
    if(!lod){
       P(0,9.688,.496,6.765,4.028,m.channel.pane)
       for(let i=-3;i<=3;i++)B(i*1.133,9.632,.537,.045,4.217,.084,0x44392e)
       for(let y of [7.706,9.187,11.656])B(0,y,.516,6.961,.061,.102,bronze)
       stone(0,12.749,.357,6.928,1.833)
    }else B(0,1.774,.027,7.048,3.584,.113,0x242124)
    B(0,.042,.628,7.145,.074,.718,granite)
    studioMarquee(k,a,lod)
    if(!lod)k.phases(function entryDoors(){studioDoors(k,a,7.031,true)})
 }
 function windowDress(k,a,number,w,door){
    const {B,R,P,m}=a
    const red=0xb13733,cream=0xf1e1c2,dark=0x322422,walnut=0x7a4930,brass=0xb8904c
    const {profile,done}=channelCraft(k,a)
    const atelier=globalThis.CityFifthAtelier?.(k)
    const base=door?.192:.449
    const west=number<8||number>25
    function panel(X,y,z,W,H){
       const start=(number*43)%199,end=start+285
       a.plane(X,y,z,W,H,m.casting,.503+start/1024,.003,.503+end/1024,.122)
    }
    if(number===23){
       // The diagonal stair and its bronze handrail behind the glass
       // immediately east of the observation entrance.
       const run=Math.min(w-.21,5.264),d=run/13
       for(let j=0;j<13;j++){
          const h=.176*j+.264
          B(run*.5-(j+.5)*d,.326+h*.5,-.759,d,h,.874,0x7d6756)
          B(run*.5-j*d,.33+h,-.759,.041,.018,.897,0xc6b495)
       }
       R(run*.5,1.36,-.347,-run*.5,3.599,-.347,.043,brass,7)
       for(let j=0;j<7;j++){
          const x=run*.5-2*j*d,y=1.36+.347*j
          R(x,y-.826,-.347,x,y,-.347,.021,walnut,5)
       }
       return
    }
    if(number>=8&&number<=10||number===24||number===25){
       const H=door?2.053:2.592
       for(let s of [-1,1]){
          const x=s*(w*.264+(door?.406:0)),W=w*(door?.3:.445)
          B(x,1.932,-.695,W,H,.143,dark)
          panel(x,1.941,-.61,W-.083,H-.117)
          B(x,1.182,-.569,W*.811,.397,.057,0x254775)
          studioSign(a,2,x,1.18,-.527,W*.787,.302)
       }
       return
    }
    if(number>=11&&number<=16){
       const toy=number===11?'guardsman':number===14?'rocket':'presents'
       const z=toy==='rocket'?.066:-.067
       for(let s of [-1,1]){
          const x=s*(number===11?w*.331:w*.254)
          if(number===11||number===14&&s===-1||number===12&&s===1){
             k.group(x,base-.149,z,0,()=>screenCraft(k,a,toy))
          }else{
             // Stacked ribboned boxes in the neighboring window.
             for(let j=0;j<5;j++){
                const size=.689-j*.064,q=x+.056*Math.cos(j*3),Y=base+.137+.283*j
                const C=[red,cream,0x18383a,0x2f4263,0xb56b32][(j+number)%5]
                B(q,Y,-.468,size,.271,.42,C)
                B(q,Y,-.241,.049,.267,.039,brass)
                B(q,Y+.11,-.47,size+.043,.046,.469,C)
             }
          }
       }
       if(number===11){
          // Clock over the 49th Street toy-store doors.
          const center=2.969
          profile(0,center,-.393,18,[
             [-.086,.492,.492,red],[0,.477,.477,red],[.019,.463,.463,brass],
             [.037,.429,.429,cream],[.041,.012,.012,cream]],true,.484)
          for(let j=0;j<12;j++){
             const x=.36*Math.cos(j*Math.PI/6),y=center+.36*Math.sin(j*Math.PI/6)
             B(x,y,-.319,.023,.071,.038,dark,0,0,j*Math.PI/6-Math.PI*.5)
          }
          R(0,center,-.321,-.19,center+.161,-.321,.025,0x243248,5)
          R(0,center,-.32,.217,center+.25,-.32,.016,0x243248,5)
          done()
       }
       return
    }
    if(number>=17&&number<=22&&atelier){
       for(let s of [-1,1]){
          const x=s*w*.271
          if(number===19||number===21||number%2&&s>0){
             R(x-.637,2.327,-.677,x+.637,2.327,-.677,.019,brass,6)
             for(let j=-3;j<=3;j++){
                const u=x+.174*j
                B(u,1.728,-.631,.148,1.031,.373,
                   [0xebe1ce,0x526570,0x92816b,0x493a2f,0x806053][(number+j)%5])
                R(u,2.233,-.63,u,2.332,-.677,.013,brass,4)
             }
             B(x,.716,-.631,1.337,.511,.759,0x8f704f)
             B(x,.978,-.636,1.372,.031,.789,cream)
             atelier.bag(x,1.009,-.291,s*.13,0x795637,brass,.44,.31,.179)
          }else{
             const index=(number+(s<0?2:1))%4
             B(x,base+.053,-.604,.896,.112,.883,cream)
             atelier.outfit(x,base+.116,-.592,-s*.223,['trench','suit','jacket','lounge'][index],
               [0x836b4b,0xbab2a5,0x394236,0xd6c6b2][index],[0x5b5a45,0x343535,0xcbbea0,0x5e4832][index],
               .992,0xead9b7)
          }
       }
       return
    }
    if(!west)return
    const c=number===7||number===26
    for(let s of [-1,1]){
       const x=s*w*(door?.302:.254),wide=Math.min(w*(door?.277:.414),1.881),D=-.621
       B(x,base+.277,D,wide,.555,.674,number===7?0xdda04f:walnut)
       B(x,base+.562,D,wide+.014,.066,.709,cream)
       if(number===5||number===6){
          const H=number===5?.846:.706
          const y=base+.62
          B(x,y+H*.5,D,.511,H,.358,dark)
          B(x,y+H*.5,D+.183,.456,H-.087,.021,0x4d4740)
          for(let i=-2;i<=2;i++)B(x+i*.082,y+H*.5,D+.196,.032,H-.156,.028,0x272526)
          for(let i of [-1,1]){
             R(x+i*.108,y+H,D,x+i*.108,y+H+.337,D,.016,silver,5)
             B(x+i*.196,y,D,.081,.067,.176,black)
          }
          B(x,y+H+.337,D,.263,.044,.058,black)
          B(x,y+H-.178,D+.243,.121,.045,.015,0x962418)
          if(atelier)atelier.bag(x+.533*s,y,D,.157*s,0x241d1b,silver,.353,.278,.163)
       }else if(number===27||number===28||number===1){
          // A brass-glass counter with alternating heights of display busts.
          for(let i=-1;i<=1;i++){
             const u=x+i*wide*.287,y=base+.593,H=.234+(1-Math.abs(i))*.16
             B(u,y+H*.5,D,.334,H,.392,0x4d3527)
             const stone=number===1?0x9b8472:cream
             profile(u,y+H,D,8,[
                [0,.063,.051,stone],[.086,.091,.067,stone],
                [.179,.164,.104,stone],[.272,.098,.079,stone],[.358,.069,.064,stone]
             ])
             for(let t of [-1,1])R(u+t*.087,y+H+.295,D+.083,u,y+H+.127,D+.114,.009,brass,5)
             B(u,y+H+.118,D+.134,.038,.052,.027,0xe9f3f7,0,0,.749)
          }
          P(x,base+1.022,D+.353,wide,.828,m.channel.pane)
          B(x,base+1.459,D,wide,.024,.713,brass)
       }else{
          for(let shelf=0;shelf<3;shelf++){
             const y=base+.598+.397*shelf
             if(shelf)B(x,y,D,wide-.081,.038,.533,brass)
             for(let j=-1;j<=1;j++){
                const H=c?.134:.278,u=x+j*wide*.277
                const color=[red,cream,0x675a44,0x1f3333,0xa37654][(number+j+shelf)%5]
                B(u,y+.016+H*.5,D,wide*.218,H,.289,color)
                B(u,y+.026+H,D,wide*.237,.035,.326,c?0xe0a638:dark)
                B(u,y+H*.5,D+.163,.096,H-.051,.022,cream)
             }
          }
       }
    }
    done()
 }
 // Existing street survey, pages 31 and 61. The two 140 m facades
 // had a uniform register of 28 narrow units. The actual 16 units have
 // different corner, door and display widths, in particular the thin
 // shop setbacks numbered 4, 16, 17 and 29.
 const shopSigns=[-1,12,13,-1,14,15,15,6,2,2,2,0,0,0,0,0,0,1,1,1,1,1,1,2,11,2,9,3,3,16,-1,-1,17]
 const lettersWidth=[3.475,1.634,3.019,4.614,2.965,1.718,4.876,4.384,
   4.571,4.113,3.982,4.016,3.178,3.184,2.174,1.394,2.342,1.118]
 function studioWindow(k,a,lod,index,w){
    const {B,P,R,m}=a
    const {stone}=lod?{}:channelApi(k,a,0)
    const door=[1,2,4,6,7,11,24,26,27,29,31,32].includes(index)
    const label=shopSigns[index],W=w-Math.min(1.702,w*.281),jewels=index===27||index===28
    const toys=index>=11&&index<=16
    const base=door?.164:.401,top=3.728,dy=top-base,mid=base+dy*.5
    const iron=0x342a26,milled=0x80684c,foil=0xc79e57
    B(0,3.797,-1.552,w-.003,7.873,.218,0x473b2e)
    B(0,5.792,-.47,w-.006,4.074,1.317,limestone)
    B(0,5.999,.205,W,2.466,.206,0x272d30)
    for(let s of [-1,1]){
       const x=s*(w+W)*.25,h=(w-W)*.5
       B(x,2.199,-.547,h-.005,4.472,1.789,limestone)
       B(x,.304,-.492,h+.003,.672,1.744,0x7a736e)
       if(!lod){
          stone(x,2.549,.364,h-.009,3.842)
          if(s>0&&index%3===2){
              // Paired fire department connection outlets on selected
              // granite piers, with cast brass caps and chain eyes.
              R(x,.559,.352,x,.559,.494,.137,0x483c2f,9)
              for(let t of [-1,1]){
                 R(x,.559,.449,x+t*.12,.573,.573,.064,milled,6)
                 R(x+t*.121,.573,.561,x+t*.131,.575,.621,.072,foil,7)
              }
          }
       }
    }
    B(0,4.012,.203,W+.011,.517,.166,iron)
    if(label>=0)studioSign(a,label,0,4.011,.303,Math.min(W-.219,lettersWidth[label]),.329)
    if(lod){
       B(0,1.914,-.021,W,3.733,.264,index%3===0?0x725847:0x42464b)
       B(0,1.958,.135,.064,3.692,.084,milled)
       return
    }
    for(let x of [-1,1]){
       B(x*(W*.5-.033),mid,.166,.099,dy+.047,.174,iron)
       B(x*(W*.5-.049),mid,.252,.019,dy-.045,.025,milled)
    }
    // Continuous return at the top of the storefront aperture.
    stone(0,4.543,.263,w-.008,.314)
    stone(0,7.493,.266,w-.005,.494)
    B(0,4.709,.265,w-.009,.117,.274,0x897965)
    B(0,7.237,.263,w-.009,.144,.248,0x655746)
    P(0,5.989,.348,W-.084,2.312,m.channel.pane)
    for(let q=0;q<4;q++)B((q/3-.5)*(W-.014),5.99,.359,.054,2.358,.091,0x483c33)
    B(0,6.92,.315,W-.014,.132,.122,0x28241f)
    for(const y of [3.711,3.803,4.21,4.27]){
       B(0,y,.304,W+.061,.039,.048,y===3.711||y===4.21?iron:milled)
    }
    B(0,base-.106,-.527,W,.198,1.61,0x886a48)
    B(0,base*.5,.123,W,base,.292,0x8c796a)
    B(0,base,.279,W,.031,.087,milled)
    B(0,top-.026,-.561,W,.088,1.544,0xa0845e)
    B(0,top-.088,-.453,W-.318,.049,.052,m.pearl)
    if(door){
       const opening=index===24||index===11?2.346:Math.min(1.624,W*.509)
       B(0,2.553,.18,W-.021,.132,.183,iron)
       B(0,2.577,.281,W-.059,.038,.033,foil)
       P(0,3.111,.137,W-.095,1.044,m.channel.pane)
       for(let s of [-1,1]){
          const flank=(W-opening)/2
          P(s*(W+opening)*.25,1.336,.155,flank-.051,2.383,m.channel.pane)
          P(s*opening*.25,1.311,.097,opening*.5-.061,2.355,m.channel.pane)
          B(s*opening*.5,1.342,.156,.117,2.527,.229,milled)
          B(s*opening*.5,1.336,.271,.039,2.451,.024,foil)
          B(s*.045,1.323,.148,.066,2.421,.149,milled)
          B(s*opening*.25,.248,.129,opening*.5-.084,.196,.108,foil)
          B(s*opening*.25,2.439,.126,opening*.5-.076,.107,.095,foil)
          for(let h of [.805,1.452])R(s*.179,h,.142,s*.179,h,.318,.019,milled,5)
          R(s*.179,.743,.318,s*.179,1.528,.318,.021,foil,7)
          B(s*(W+opening)*.25,.298,.081,flank-.063,.316,.213,0x847056)
       }
       B(0,.122,.321,opening+.187,.074,.36,0x785d46)
       if(index===24){
          B(0,.086,.991,3.134,.085,2.283,0x9d2c28)
          B(0,.139,1.218,2.908,.022,1.699,0xc8343c)
          a.plane(0,.155,1.194,2.098,.324,m.casting,.751,.41,.999,.436,-Math.PI*.5)
       }
    }else{
       P(0,mid,.173,W-.085,dy-.013,m.channel.pane)
       const count=W>4.26?3:2
       for(let j=1;j<count;j++){
          B((j/count-.5)*W,mid,.145,.053,dy+.019,.126,iron)
          B((j/count-.5)*W-.014,mid,.214,.011,dy+.018,.022,milled)
       }
    }
    if(door||jewels)k.night?.light(0,2.312,.361,jewels?0xffdda4:0xffd8a2,.828,'store')
    k.phases(function cases(){
       if(toys)toyWall(k,a,W-.051,3.441,-1.363,index)
       else{
          const salon=index>=17&&index<=22||index===30?8:label===2||label===11?10:
            jewels?9:index===1?6:index===7?3:10
          if(!window.CityShopDepth?.bay?.(k,0,mid,-1.366,W-.029,dy,{x:0,w:W-.029,h:dy,seed:4171+index,salon,entrySide:0}))
             a.art(0,mid,-1.361,W-.029,dy,34+(index%5))
       }
       windowDress(k,a,index,W,door)
    })
 }
 function studioRow(k,a,lod,s,opening){
   const half=69.713,gap=5.063
   function run(x,X,first,ratios){
      const scale=(X-x)/ratios.reduce((sum,r)=>sum+r,0)
      for(let j=0;j<ratios.length;j++){
         const w=ratios[j]*scale,center=x+w/2
         k.phases(function oneStorefront(){
            k.group(center,0,0,0,()=>studioWindow(k,a,lod,first+j,w))
         })
         x+=w
      }
   }
   if(s>0){
      run(-half,opening-gap,1,[1.088,1.083,1.107,.674,1.088,1.091,1.063])
      run(opening+gap,half,8,[1,1,1,1,1,1,1,1,.653])
   }else{
      run(-half,opening-gap,17,[.634,1,1,1,1,1,1,1,1])
      run(opening+gap,half,26,[1,1,1,.587,1,1,1])
   }
 }
 // Original glass-tile study for the three-bay west return. A
 // continuous blue and gold frieze curls onto both wings. The smaller
 // pieces are resolved at walk distance and fade together from Sixth.
 function sixthGlass(k,m){
    if(m.sixth)return
    const map=k.paintSteps(1024,256,function*(c){
       const sky=c.createLinearGradient(0,0,0,256)
       sky.addColorStop(0,'#132738');sky.addColorStop(.48,'#334047');sky.addColorStop(1,'#192632')
       c.fillStyle=sky;c.fillRect(0,0,1024,256)
       const navy='#122131',warm='#d6a449',gold='#f4ce80',rose='#b85b40'
       const opal='#7aa2a0',tile='#9c8260',beige='#e7c48a'
       const pen=(width,col)=>{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
       const stroke=(width,col,...coords)=>{
          c.beginPath();c.moveTo(coords[0],coords[1])
          for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);pen(width,col)
       }
       const fill=(col,...coords)=>{
          c.beginPath()
          for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
          c.closePath();c.fillStyle=col;c.fill();pen(1.17,navy)
       }
       const disk=(col,x,y,r)=>{
          c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
       }
       for(let i=0;i<130;i++){
          const q=(i*31+95)%997,Y=(i*81+7)%245
          disk(i%2===0?warm:beige,q,Y,.717+i%3*.582)
       }
       for(let h of [-1,1]){
          c.save();c.translate(512,0);c.scale(h,1)
          for(let i=0;i<17;i++){
             c.beginPath();c.moveTo(5,77+i*6)
             c.bezierCurveTo(162,-81+i*8,206,192+i*5,327,112+i*5)
             c.bezierCurveTo(403,84+i*4,453,14+i*3,542,24+i*6)
             pen(i%4?.899:4.63,[warm,tile,opal,rose][i%4])
          }
          for(let i=0;i<9;i++){
             c.beginPath();c.arc(0,174,101+i*9,Math.PI*1.45,Math.PI*1.99)
             pen(i%3==1?4.11:2,[tile,gold,warm][i%3])
          }
          for(let i=0;i<9;i++){
            const x=35+i*55,Y=31+(i*63)%159
            fill(gold,x-29,Y,x-8,Y-4,x+11,Y-4,x+24,Y,x+5,Y+3)
          }
          for(let i=0;i<5;i++){
             c.beginPath();c.moveTo(149,65+i*2)
             c.bezierCurveTo(127,124+i*4,171,185+i*9,254,138+i*9)
             pen(i%2?4:2,i%2?gold:rose)
          }
          // Abstract amber figures bent towards the central light.
          for(const [dx,dy,H] of [[383,46,1.11],[184,93,.776]]){
             c.save();c.translate(dx,dy);c.scale(H,H)
             fill(rose,-27,29,5,21,15,58,22,94,-14,134,-96,147,-52,121,-31,82,-44,61)
             fill(gold,-29,21,-12,18,6,38,4,79,-15,89,-27,65,-44,47)
             fill(warm,-29,54,-44,69,-81,67,-103,36,-121,33,-102,61,-86,82,-25,86,-11,77)
             fill(beige,-14,26,-24,11,-20,-3,0,-6,9,9,5,18,-1,22,18,49,16,77,37,109,13,125,7,103,2,50)
             fill(opal,-27,79,5,87,-4,121,-26,142,-89,147,-67,158,-123,163,-95,133,-52,120)
             fill(navy,-23,0,-14,-9,8,-6,11,10,3,25,-2,8)
             stroke(2,navy,-21,7,-15,10,-9,9)
             for(let i=0;i<4;i++)stroke(1.52,gold,-11+i*4,82,-29+i*4,112,-89,140+i*2)
             c.restore()
          }
          c.restore()
          yield
       }
       c.save();c.translate(512,0)
       disk(warm,0,232,79);disk(opal,0,232,73)
       for(let i=0;i<5;i++){
          c.beginPath();c.ellipse(0,232,10+14*i,71,0,Math.PI,Math.PI*2);pen(1.86,navy)
          c.beginPath();c.ellipse(0,232,74,14*i,0,Math.PI,Math.PI*2);pen(1.46,navy)
       }
       disk(gold,0,41,23);disk(rose,0,41,18)
       fill(rose,-19,54,0,59,21,51,47,69,36,117,24,90,31,151,21,190,-24,190,-46,146,-22,84,-41,121,-51,67)
       for(let j of [-1,1]){
          c.save();c.scale(j,1)
          fill('#406460',2,56,26,71,19,115,41,178,18,200,6,173)
          fill(beige,29,59,48,58,75,31,89,23,79,44,51,70,29,80)
          for(let i=0;i<5;i++)stroke(2,i%2?gold:navy,3+4*i,77,5+i*3,117,12+6*i,183)
          c.restore()
       }
       fill(beige,-13,28,1,22,13,31,9,49,0,56,-11,48)
       fill(navy,-13,40,-16,24,-6,14,12,18,17,32,4,26,-10,28,-10,38)
       stroke(2,navy,-10,35,-3,37,-2,43,2,44,7,35)
       c.restore()
       yield
       // Lay the tesserae slightly off the orthogonal grid.
       const rand=k.rng(1250)
       for(let y=0;y<256;y+=3){
          const trend=rand()*5
          for(let x=-3;x<1025;x+=3){
             const q=x+trend,h=y+Math.sin(q*.064+y*.168)*1.32
             c.fillStyle=rand()<.6?'#1c161852':'#fff2ac50'
             c.fillRect(q,h,2.461,2.56)
             c.fillStyle='#100e1622';c.fillRect(q,h,2.936,.483)
          }
          if(y%21===0)yield
       }
    },true)
    let active=true
    function close(){if(active)map.dispose();active=false}
    k.onStageCancel?.(close)
    k.phases(function enamel(){
       if(m.sixth)return close()
       active=false
       m.sixth=new k.T.MeshStandardMaterial({map,roughness:.449,metalness:.148,
          emissiveMap:map,emissive:0xe49e55,emissiveIntensity:.236})
       m.sixth.name='Sixth Avenue • tile study'
       k.prepare?.queueTexture?.(map)
    })
 }
 function sixthStudio(k,a,lod){
   const {B,P,R,m,art}=a,pi=Math.PI
   const {stone}=lod?{}:channelApi(k,a,0)
   const gray=0x817b72,bronzed=0x544536,black=0x222427
   const parcels=!lod?window.CityBotanical?.(k,{name:'Sixth studio',seed:1250,fine:false}):null
   const angle=k.frame().elements,yaw=Math.atan2(angle[8],angle[10])
   B(0,7.572,-.787,52.826,.316,2.109,limestone)
   B(0,.039,-.684,52.873,.193,1.952,gray)
   for(let s of [-1,1]){
     for(let [x,w] of [[6.252,1.647],[12.908,1.928],[20.144,1.662],[25.943,1.022]]){
       B(s*x,3.874,-.803,w,7.753,2.059,limestone)
       B(s*x,.457,-.772,w+.021,.876,2.093,gray)
       if(lod)continue
       stone(s*x,4.218,.24,w-.012,6.685)
       for(let j=0;j<6;j++)B(s*x,1.54+j*1.123,.243,w-.024,.014,.014,middle)
     }
     k.group(s*9.549,0,0,0,()=>{
       B(0,1.828,-1.574,5.387,3.684,.18,0x333436)
       B(0,3.559,-.666,5.196,.249,1.378,bronzed)
       if(!lod){
          if(!window.CityShopDepth?.bay?.(k,0,1.768,-1.397,4.872,3.168,
             {x:0,w:4.872,h:3.168,seed:s>0?844:122,salon:10,entrySide:0})){
             art(0,1.768,-1.391,4.83,3.163,37)
          }
          P(0,1.808,-.717,4.956,3.269,m.channel.pane)
          for(let q=-2;q<=2;q++)B(q*1.219,1.837,-.703,.05,3.495,.083,bronzed)
          B(0,.521,-.735,4.861,.761,.27,black)
          studioSign(a,s<0?4:7,0,3.553,.049,3.697,.249)
          // Projected display boxes end behind the piers and planting.
          for(let j=-2;j<=2;j++){
             const c=[0xb7634a,0x29424d,0xdecfb0,0xbd8e49,0x262a32][j+2]
             const h=.798+(1+j%2)*.163
             B(j*.871,1.04,-.836,.753,.249,.297,bronzed)
             B(j*.871,1.211+h*.5,-.914,.676,h,.081,c)
             for(let r=0;r<3;r++)B(j*.871,1.57+h*.5-r*.071,-.864,.472-r*.073,.024,.021,0xcebb97)
          }
       }
     })
     for(let j=0;j<2;j++){
        const X=s*(j===0?16.576:23.222),W=j===0?5.52:4.554
        B(X,5.963,-.706,W,3.084,1.558,limestone)
        B(X,6.201,.084,W-.187,2.081,.128,0x313639)
        B(X,4.125,-.023,W,.658,.294,0x292421)
        B(X,2.131,-1.459,W,4.311,.226,0x473e35)
        if(lod)continue
        if(!window.CityShopDepth?.bay?.(k,X,1.966,-1.325,W-.074,3.542,
          {x:X,w:W-.074,h:3.542,seed:s===1?519+j:112+j,salon:s>0?6:10,entrySide:0})){
             art(X,1.963,-1.317,W-.074,3.528,38)
        }
        B(X,2.009,-.129,.086,3.417,.104,bronzed)
        B(X,2.816,-.133,W-.026,.071,.09,bronzed)
        B(X,.303,-.121,W,.45,.217,gray)
        B(X,.205,-.655,W,.125,1.417,granite)
        P(X,1.987,-.164,W-.039,3.558,m.channel.pane)
        P(X,6.161,.159,W-.244,1.994,m.channel.pane)
        for(let q of [-1,1]){
           B(X+q*W*.282,1.994,-.124,.079,3.636,.146,bronzed)
           B(X+q*W*.183,6.183,.173,.048,1.947,.046,bronzed)
           B(X+q*W*.237,.838,-.601,W*.364,.608,.614,0x49341f)
           B(X+q*W*.237,1.163,-.604,W*.373,.077,.634,limestone)
           for(let u=-1;u<=1;u++){
              const A=X+q*W*.237+u*.344
              B(A,1.41,-.57,.28,.473,.209,[0x924d42,0xc8b49d,0x454d53][u+1])
              B(A,1.457,-.449,.171,.1,.014,0xdec492)
           }
        }
        if(j===1){
           B(X,2.024,-.099,1.182,3.311,.09,black)
           P(X,1.906,-.042,1.024,2.879,m.channel.pane)
           R(X+.42,.835,.093,X+.42,1.643,.093,.026,brass,7)
        }
        for(let i=-1;i<=1;i++)B(X+W*.242*i,3.777,-.43,.279,.041,.373,m.pearl)
     }
   }
   // Both the outer mural and portal glass sit behind the clipped
   // planting. The queue furniture stays inside the existing return.
   for(let i of [-1,0,1]){
      const x=i*9.538,w=i?4.863:10.931
      B(x,5.551,-.611,w,3.914,.188,0x392f27)
      if(!lod){
         const u=i<0?.003:i===0?.215:.789,v=i<0?.211:i===0?.785:.997
         a.plane(x,5.551,-.491,w-.019,3.868,m.sixth,u,.004,v,.997)
         for(let q of [-1,1]){
            B(x+q*w*.492,5.567,-.228,.067,3.861,.535,bronzed)
            B(x,5.567+q*1.917,-.213,w,.026,.583,bronze)
         }
      }
   }
   if(lod)B(0,1.737,-.704,10.964,3.585,.139,0x271f1c)
   else{
      for(let s of [-1,1]){
         B(s*4.061,1.829,-.828,2.858,3.431,.106,0x212d32)
         P(s*4.042,1.883,-.761,2.713,3.166,m.channel.pane)
         B(s*4.076,1.733,-.714,.074,3.206,.073,bronzed)
         B(s*6.252,1.841,.266,.734,1.634,.104,black)
         studioSign(a,4,s*6.252,2.326,.337,.691,.094)
         for(let q=0;q<6;q++)B(s*6.252,2.151-q*.122,.349,.558-(q%3)*.055,.025,.043,silver)
         for(let dx of [4.799,10.249]){
           const x=s*dx
           B(x,.474,-.189,1.414,.748,.676,0x403932)
           B(x,.881,-.179,1.467,.088,.727,0x5f5948)
           for(let j=-4;j<=4;j++)B(x+j*.145,.482,.154,.012,.692,.023,0x292827)
           parcels?.add('laurel',x,.925,-.163,1.314,.653,0x89945b,{aspect:.47,yaw})
         }
      }
      k.group(0,0,-.348,0,()=>studioDoors(k,a,5.453,false))
      parcels?.flush()
   }
   k.group(0,-.426,-.015,0,()=>studioMarquee(k,a,lod,true))
 }
 function mainFront(k,a,lod){
    const {B,P,art,m,arch}=a
    // Deep entrance bays and split granite piers beneath the masonry
    // surround. Only the main central door leads into the public hall.
    k.group(px,0,pz,Math.PI/2,()=>{
       // Two independent banks. Low grazing light frames Wisdom, then
       // narrow throw fixtures continue up the thirteen mullioned bays.
       const faceStone=k.night?(m.wisdomStone??=k.night.wash(k.mat(limestone,.833).clone(),'Wisdom piers',`
          float x=abs(nxStone.x),y=nxStone.y;
          float mainPier=min(abs(x-5.821),abs(x-15.318));
          float ledge=abs(y-3.562);
          float beam=exp2(-1.67*pow(mainPier/(.58+.122*ledge),2.));
          float power=(.125+.747*beam)/(1.+.093*ledge);
          float bank=1.-smoothstep(.084,.508,abs(fract(x/4.666)-.5));
          float upper=(.287+.393*bank)/(1.+.174*max(.0,y-16.619));
          float intensity=mix(power,upper,smoothstep(16.45,16.812,y));
          nxLamp=diffuseColor.rgb*vec3(.948,.751,.491)*intensity*(.281+.719*max(.0,nxNormal.z));
       `)):limestone
       const veneer=lod?null:channelApi(k,a,0)
       const dressed=(x,y,z,w,h)=>veneer?.stone(x,y,z,w,h)
       function plaque(x,W,lettered){
          const u=lettered?0:384
          a.plane(x,1.746,.37,W,3.493,m.casting,
             (u+3)/1024,1-865/1024,(u+378)/1024,1-516/1024)
          B(x,.429,.381,W+.019,.049,.042,0x62554d)
          B(x,.496,.391,W+.016,.048,.042,0x96745e)
          B(x,.536,.401,W+.011,.019,.032,0xba825a)
       }
       B(0,24.617,-.814,32.12,16.446,1.715,faceStone)
       B(0,17.615,-.117,7.422,6.451,.403,faceStone)
       dressed(0,26.002,.089,32.053,12.817)
       for(let s of [-1,1]){
          k.night?.light(s*5.821,3.616,1.076,0xffdcac,1.226,'wash')
          k.night?.light(s*10.711,4.281,1.337,0xffdda8,.847,'wash')
          B(s*15.318,8.454,-.839,1.686,16.904,1.791,faceStone)
          B(s*5.821,8.592,-.859,4.242,17.209,1.816,faceStone)
          B(s*5.821,1.743,.071,4.279,3.511,.524,granite)
          B(s*14.192,4.782,-.133,1.126,9.68,.538,granite)
          B(s*14.111,5.153,-1.013,1.495,10.359,1.611,faceStone)
          B(s*14.861,1.757,.084,2.566,3.539,.542,granite)
          B(s*10.757,13.247,-.887,6.723,7.447,1.816,faceStone)
          plaque(s*5.818,4.277,true)
          plaque(s*14.864,2.573,false)
          const x=s*10.752
          // Deep wing reveals. Slim brass door heads sit back from the
          // granite piers, giving a continuous shadow line at eye height.
          for(let q of [-1,1]){
             B(x+q*2.755,4.754,-.434,.213,9.62,1.108,0x858172)
             B(x+q*2.688,1.783,-.359,.109,3.569,1.294,0x46403b)
             B(x+q*2.727,3.546,-.303,.097,.055,1.237,bronze)
          }
          B(x,9.483,-.434,5.735,.263,1.197,0x887767)
          B(x,9.606,.092,5.69,.063,.241,middle)
          B(x,9.461,.152,5.714,.049,.094,pale)
          a.plane(x,10.766,.132,5.532,2.209,m.casting,.002,s>0?.502:.752,.498,s>0?.748:.998)
          for(let t of [-1,1])B(x+t*2.79,10.731,.122,.047,2.263,.114,middle)
          if(lod){
             B(x,1.756,-.457,5.611,3.552,.118,0x2d2824)
             for(let d of [-1.792,-.889,.889,1.792])B(x+d,1.756,-.371,.133,3.512,.116,bronze)
          }else{
             dressed(s*5.821,11.543,.102,4.224,16.078)
             dressed(s*14.876,11.563,.17,2.544,16.007)
             dressed(x,15.724,.094,5.582,7.671)
             for(let t of [-1,1]){
                const edge=s*5.821+t*2.103
                B(edge,1.773,.211,.077,3.51,.301,0x83776e)
                B(edge,9.984,.114,.051,12.945,.059,pale)
                for(let i=0;i<3;i++){
                   const Y=.361+1.133*i
                   B(edge,Y,.343,.089,.024,.083,0x5d5149)
                }
             }
             for(let row=0;row<14;row++){
                const Y=3.526+row*1.137
                B(s*5.824,Y,.104,4.211,.013,.013,0x988570)
                B(s*14.896,Y,.169,2.5,.018,.016,0x9b8874)
                const t=(row%2?1:-1)
                B(s*5.813+t*.654,Y+.57,.11,.014,1.124,.014,0x988770)
                if(row>=8)B(x,Y,.101,5.496,.017,.015,0xa38d77)
                B(s*14.81+t*.612,Y+.566,.174,.014,1.124,.014,0xa48a71)
             }
          }
          corning(k,a,x,6.421,-.374,5.294,5.629,false,lod)
       }
       // Copper field behind the hand-modeled relief. The inscription
       // and two compass points occupy the lowest third of this bay.
       B(0,15.277,-.062,7.422,8.647,.361,0x754632)
       a.plane(0,15.258,.19,7.366,8.621,m.casting,.501,.502,.999,.998)
       if(lod){
          B(0,1.821,-.596,7.381,3.686,.152,0x201f1f)
          for(let x of [-2.283,-1.088,1.088,2.283])B(x,1.778,-.419,.132,3.551,.224,bronze)
       }
       corning(k,a,0,7.291,.014,7.279,7.149,true,lod)
       for(let s of [-1,1])B(s*3.693,15.313,.141,.063,8.72,.184,pale)
       B(0,10.885,.059,7.374,.079,.263,0x604332)
       B(0,19.622,.109,7.47,.066,.131,middle)
       // The center pair of clerestory windows starts above the crown.
       // The next range descends into the eight piers on either side.
       for(let j=-6;j<6;j++){
          const x=(j+.5)*2.314,h0=Math.abs(x)<4.091?20.642:14.876
          const h1=32.429,dy=(h1-h0)*.5,base=(h1+h0)*.5
          B(x,base,.143,1.334,2*dy,.189,0x423d35)
          if(!lod){
             P(x,base,.247,1.245,dy*2-.154,m.shopGlass)
             for(let t of [-1,1])B(x+t*.674,base,.193,.05,2*dy+.095,.13,0x82735d)
             const n=h0>19?3:4
             for(let i=0;i<n;i++){
                const y=h0+i*2*dy/n
                B(x,y+.172,.257,1.279,.346,.089,0x40362e)
                B(x,y+.349,.27,1.286,.041,.105,0x76634a)
                B(x,y+1.457,.269,1.243,.047,.075,0x3f3429)
             }
          }
       }
       B(0,32.585,.143,32.144,.132,.271,middle)
       B(0,.122,2.003,7.551,.307,.686,middle)
       B(0,.098,1.438,7.551,.24,.532,middle)
       B(0,.08,.687,7.551,.176,1.033,granite)
       B(0,.281,2.321,7.564,.01,.07,0x9f907a)
       B(0,.225,1.646,7.557,.011,.069,0xbaafa2)
       B(0,.171,1.161,7.557,.011,.059,0x98846b)
       if(!lod)for(let s of [-1,1])k.phases(function wingEntrance(){
          k.group(s*10.752,0,-.237,0,()=>studioDoors(k,a,5.326,false))
       })
       k.phases(function centralRelief(){wisdomCarving(k,a,!lod)})
       if(!lod)k.phases(function mainVestibule(){studioDoors(k,a,7.371,true)})
    })
 }
 lm.rockefeller={...site,...hallGate,phased:true,phaseMid:true,bins:['1076262'],h:264,build(k,b,lod=0){frame(k,b,()=>{
  const B=k.box
  if(lod===2){
   const {wall}=highrise(k)
   for(const [x,z,w,d,lo,hi,n] of wings){
     if(n)wall(x,z,w,d,lo,hi,n)
     else if(lo>240)wall(x,z,w,d,lo,hi,1)
     else B(x,(lo+hi)*.5,z,w,hi-lo,d,lo?0xb4ab9d:0x45423f)
   }
   roof(k,lod)
   return
  }
  prepareLettering(k,function thirtyRock(){
  const {art,arch,shop,m,P}=api(k,lod)
  k.phases(function terraceAndCrown(){
   roof(k,lod)
  },function towerAndStudios(){
  for(const [x,z,w,d,lo,hi,rows] of wings)if(!lo)continue;else if(rows||lo>240)arch(x,z,w,d,lo,hi,rows||1)
  else B(x,(lo+hi)*.5,z,w,hi-lo,d,limestone)
  // Full-depth street aprons behind the storefronts and the deep studio walls.
  B(-116.281,3.831,-5.812,59.172,7.66,53.969,limestone)
  B(-41.896,3.831,-26.408,68.167,7.66,12.612,limestone)
  B(-41.896,3.831,15.558,68.167,7.66,10.873,limestone)
  B(-77.481,7.138,-5.957,113.567,1.148,56.53,granite)
  B(-155.926,3.824,-1.843,18.203,7.65,52.87,middle)
  },function eastMaterials(){
   eastAtlas(k,m)
   if(!lod){channelSkins(k,m);studioPage(k,m);sixthGlass(k,m)}
  },function exhibitionAndArcade(){
   if(!lod)publicHall(k,api(k,lod))
  },function streetFrontages(){
  // Keep nested rows and their returns in the same order in the
  // streamed and one-pass builds. Each phase draws before scheduling.
  for(const s of [-1,1]){
   const ry=s===1?0:Math.PI,z=s===1?22.875:-34.58
   k.group(-76.04,0,z,ry,()=>{
    studioRow(k,api(k,lod),lod,s,-s*4.9925)
    k.phases(function marqueeBays(){
     k.group(-s*4.9925,0,.094,0,()=>landmarkPort(k,api(k,lod),lod))
    },function sideRibs(){
     for(let j=-6;j<=6;j++){
     const a=j*4.79+s*(-44.14)
     if(a*s< -68||a*s> -25)continue
     B(a,23.45,.08,.359,30.77,.341,pale)
     if(!lod)P(a,23.46,.257,.089,30.12,middle)
     }
    })
   })
   k.phases(function studiosWest(){
     k.group(-156.05,0,s===1?24.72:-28.286,ry,()=>shop(20.83,4))
   })
  }
  k.phases(function sixthAvenue(){
   k.group(-166.95,0,-1.79,-Math.PI/2,()=>sixthStudio(k,api(k,lod),lod))
  })
  k.group(px,0,pz,Math.PI/2,()=>{
    for(let s of [-1,1])k.phases(function plazaShops(){
       k.group(s*21.79,0,-1.706,0,()=>cornerShops(k,api(k,lod),lod,s))
    })
  })
  k.phases(function thirtyMain(){mainFront(k,api(k,lod),lod)},function studioRoof(){
  if(!lod){
   // Rooftop equipment over the recording studios.
   for(let i=0;i<13;i++){
    let x=-137+i%4*10,z=-22+Math.floor(i/4)*14
    B(x,40.35,z,6.53,2.13,5.35,alloy);B(x,41.45,z,6.67,.172,5.49,silver)
   }
  }
  })
  })
  })
 })}}
 // 620 and 610. The long fronts share an eighteen-window module and
 // four shop openings to each side of a recessed secondary entrance.
 const sideBuildings=[[83,-25.184,60.15,21.008,5],[82.94,14.093,59.914,20.919,6]]
 // Text, sign width, shared parallax-room trade, display finish, typography.
 const channelStores=[
  ['C O L E  H A A N',2.82,8,0x47332c,1],
  ['M I C H A E L   K O R S',3.18,8,0x2e2b24,1],
  ['SWAROVSKI',2.21,28,0xbaa69b,2],
  ['N . P E A L',1.93,8,0x373b31,2],
  ['T O D D   S N Y D E R',2.69,8,0x4c3424,1],
  ['L A D U R \u00c9 E',2.04,1,0x86a483,2],
  ['TIFFANY & CO.',2.43,28,0x77c4bd,2],
  ['C R E E D',1.67,31,0x5f4934,2],
  ['kate spade',1.82,8,0x914f64,2],
  ['Aesop',1.26,10,0x866e50,2],
  ['T O U S',1.4,28,0x9e7973,1],
  ['T R U D O N',2,31,0x25544b,2],
  ['620',.65],['610',.65],['MCMXXXIII',1.37],['ROCKEFELLER CENTER',2.2]
 ]
 function channelSkins(k,m){
   if(m.channel)return
   const T=k.T,r=k.rng(193310)
   const tex=(w,h,fn)=>typeof document==='undefined'?null:k.tex(w,h,fn)
   // Stone repeats on world units across reveals, sills and the jambs.
   // Keep the texture independent of the shop atlas and of the tower glass.
   const map=tex(512,512,c=>{
     const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
     fill(0,0,512,512,'#938775')
     for(let j=0;j<8;j++)for(let i=0;i<4;i++){
       const x=i*128,y=j*64,v=Math.floor(206+13*r())
       fill(x+.43,y+.42,127.37,63.26,'rgb('+v+','+(v-10)+','+(v-29)+')')
       fill(x+.4,y+1,127,1,'#fffeec25')
       for(let q=0;q<13;q++){
         fill(x+r()*92,y+2+r()*57,7+r()*27,1+r()*1.6,q%3?'#976e470c':'#fffbea0d')
       }
     }
     for(let i=0;i<98;i++){
       let x=r()*511,y=r()*448
       const t=c.createLinearGradient(0,y,0,y+61)
       t.addColorStop(0,'#382b170d');t.addColorStop(1,'#382b1700')
       fill(x,y,1+r()*5,61,t)
     }
     for(let i=0;i<2157;i++)fill(r()*511,r()*511,1.5*r()+.72,r()+.63,i%2?'#fff7e034':'#52432f2d')
   })
   if(map){map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=k.eco?2:6}
   const stone=new T.MeshStandardMaterial({map,roughness:.858})
   stone.name='Channel Gardens • Indiana limestone'
   const type=tex(1024,512,c=>{
     c.textAlign='center';c.textBaseline='middle'
     for(let i=0;i<channelStores.length;i++){
       const [t,w,,,font]=channelStores[i],y=i*32+16
       c.font=(font===1?'bold 23px Arial':'24px Georgia')
       c.fillStyle=i<2||i===14?'#292621':'#ffe6ab'
       c.fillText(t,256,y,w*84)
     }
     // Reuse the second half of this single shop atlas for the gold
     // garden fascias, the Kors campaign transfer and a crystal vignette.
     for(let i=0;i<2;i++){
        c.font='bold 23px Arial';c.fillStyle='#ecd6a5'
        c.fillText(channelStores[i][0],768,400+32*i,channelStores[i][1]*84)
     }
     c.fillStyle='#281f17'
     c.font='italic bold 77px Georgia'
     c.fillText('JET SET',768,54,438)
     c.fillText('LOUNGE',768,113,438)
     c.font='bold 16px Arial';c.fillText('M I C H A E L   K O R S',768,157)
     c.fillStyle='#141512';c.fillRect(514,187,506,189)
     const foil=c.createRadialGradient(762,268,11,775,292,177)
     foil.addColorStop(0,'#835c3e');foil.addColorStop(.6,'#1f464c');foil.addColorStop(1,'#0a1a22')
     c.fillStyle=foil;c.fillRect(515,188,504,187)
     for(let i=0;i<43;i++){
        const t=(i-21)*.047,x=766+115*Math.sin(t),y=71+216*Math.cos(t)
        c.fillStyle=i%2?'#f7ead2':'#957552'
        c.beginPath();c.arc(x,y,3.02,0,6.284);c.fill()
     }
     // Cut pendant on deep teal velvet. Alternating facets remain distinct
     // as the room recedes, without a bright flickering point at distance.
     for(let l=0;l<10;l++){
        const a=l*.62832,b=a+.62832
        c.fillStyle=['#afccd1','#dbe4e1','#a39882','#f3feff','#8aafba'][l%5]
        c.beginPath();c.moveTo(766,310)
        c.lineTo(766+18*Math.cos(a),316+26*Math.sin(a))
        c.lineTo(766+18*Math.cos(b),316+26*Math.sin(b));c.fill()
     }
     c.fillStyle='#f2e9d6';c.font='17px Georgia';c.fillText('S W A R O V S K I',767,358)
     c.font='15px Arial';c.fillText('R O C K E F E L L E R     C E N T E R',768,470)
     c.fillText('N E W   Y O R K',768,489)
   })
   if(type)type.anisotropy=k.eco?2:8
   const signs=new T.MeshBasicMaterial({map:type,alphaTest:.29})
   signs.name='Channel Gardens • brass lettering'
   signs.userData.noShadow=true
   // The vitrines have their own spotlights even in the afternoon
   // shadow of 30 Rock. All ceramics, glass and jewellery share one batch.
   const stock=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   stock.userData.noShadow=true
   stock.name='Channel Gardens • display lighting'
   stock.onBeforeCompile=s=>{
      const src='varying vec3 lightN,lightV;varying float lacquer;\n'
      s.vertexShader=src+s.vertexShader.replace('#include <project_vertex>',`
         lightN=normalMatrix*normal;
         lightV=-(modelViewMatrix*vec4(position,1.)).xyz;
         lacquer=uv.x;
         #include <project_vertex>`)
      s.fragmentShader=src+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 N=normalize(lightN),V=normalize(lightV);
         vec3 L=normalize(vec3(.31,.91,.443));
         float top=max(0.,dot(N,L));
         float rim=1.-min(1.,abs(dot(V,N)));
         float glint=pow(max(0.,dot(N,normalize(V+L))),34.);
         outgoingLight*=vec3(.91,.866,.84)+vec3(.443,.359,.221)*top;
         outgoingLight+=vec3(1.,.962,.83)*(.056+.42*lacquer)*(glint+.28*rim*rim*rim);
         #include <opaque_fragment>`)
   }
   // The room shader already accounts for a rear glass return. Place a
   // very light, Fresnel-weighted coating at the actual front of the shop.
   // This also reflects the opposite façade over the physical merchandise.
   const pane=new T.MeshStandardMaterial({color:0x69747a,metalness:.199,roughness:.091,
      opacity:.113,transparent:true,depthWrite:false})
   pane.name='Channel Gardens • plate glass'
   pane.userData.noShadow=true
   pane.onBeforeCompile=s=>{
      window.CityLocalGlass?.(k,s,true)
      k.night?.emission(s)
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 V=normalize(vViewPosition);
         vec3 N=inverseTransformDirection(normal,viewMatrix);
         vec3 R=inverseTransformDirection(reflect(-V,normal),viewMatrix);
         vec3 pos=cameraPosition-inverseTransformDirection(V,viewMatrix)*length(vViewPosition);
         float angle=max(.073,abs(dot(V,normal)));
         vec2 slope=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/angle;
         float along=dot(pos.xz,vec2(N.z,-N.x));
         slope.x+=.004*sin(pos.y*2.34)*sin(along*3.29);
         vec3 sky=vec3(.56,.729,.876);
         vec3 wall=vec3(.234,.261,.288);
         #ifdef CITY_LOCAL_GLASS
           wall=mirrorVista(pos,N,slope,wall,sky,.918);
         #endif
         #ifdef CITY_INTERIOR
           wall=nxOutside(wall);
         #endif
         float edge=pow(1.-min(angle,1.),3.);
         outgoingLight=wall*.934+outgoingLight*.241;
         diffuseColor.a=.112+.218*edge;
         #include <opaque_fragment>`)
   }
   m.channel={stone,signs,stock,pane}
 }
 function channelApi(k,a,lod){
   const {B,P,plane,m}=a
   function stone(x,y,z,w,h){
     plane(x,y,z,w,h,m.channel.stone,(x-.5*w)/6.61,y/6.26-h/12.52,(x+.5*w)/6.61,y/6.26+h/12.52)
   }
   function sign(i,x,y,z,h=.317,foil=false){
     const w=channelStores[i][1],u=(w*42+2)/1024
     const c=foil?.75:.25,j=foil?i+12:i
     plane(x,y,z,w*h/.317,h,m.channel.signs,c-u,1-(j*32+31.3)/512,c+u,1-(j*32+.7)/512)
   }
   // Stone spandrels, deep steel sashes. At middle distance keep the
   // measured window modules and continuous sills, omit hidden reveals.
   function upperWall(span,n,lo,hi,rows,seed,portal){
     const dx=span/n,rise=(hi-lo)/rows,win=1.596,jamb=dx-win
     for(let i=0;i<=n;i++){
       const w=i&&i<n?jamb:(jamb*.5+.235)
       const x=dx*i-span*.5+(i===0?1:i===n?-1:0)*(w*.5-.235)
       const sill=portal&&i===n/2?lo+rise:lo
       if(!lod)for(let s of [-1,1]){
          if(i===0&&s<0||i===n&&s>0)continue
          P(x+s*w/2,(sill+hi)/2,.138,.194,hi-sill,limestone,s*Math.PI*.5)
       }
       stone(x,(sill+hi)/2,.235,w,hi-sill)
     }
     for(let i=0;i<n;i++){
       const x=dx*(i+.5)-span*.5,u=(i+seed)%4
       for(let j=0;j<rows;j++){
         if(portal&&!j&&Math.abs(x)<dx)continue
         const y=lo+rise*j,v=(j+seed)%6,H=Math.min(2.413,rise*.632)
         if(!lod){
           P(x,y+H,.121,win,.144,middle,0,Math.PI*.5)
           P(x,y+.071,.148,win,.18,bronze,0,-Math.PI*.5)
           P(x,y+.039,.238,win,.077,bronze)
         }
         stone(x,y+(rise+H)/2,.19,win,rise-H)
         plane(x,y+H*.5,.054,win,H,m.profile,(u+.156)*.25,(v+.005)/6,(u+.846)*.25,(v+.744)/6)
         if(!lod&&lo<21&&j<2){
           for(let s of [-1,1])P(x+s*.389,y+H*.5,.065,.025,H-.038,black)
         }
       }
     }
     B(0,hi-.104,.223,span+.492,.202,.148,pale)
     if(!lod)B(0,hi-.237,.209,span+.472,.05,.096,middle)
   }
   return {stone,sign,upperWall}
 }
 // Physical merchandise sits between the parallax room and the outside
 // pane. The end bays leave a full return to the perpendicular shop.
 function channelCraft(k,a){
   const {T}=k,{m}=a,position=[],color=[],uv=[],faces=[],C=new T.Color()
   // A profile consists of axis position, two radii, finish, then optional
   // offset and gain. Rotating the axis makes the cut crystal wall cases.
   function profile(x,y,z,n,cuts,front=false,gloss=.15){
     for(let j=0;j<cuts.length;j++){
       const [u,r,d,tone,cx=0,cz=0,gain=1]=cuts[j],start=position.length/3
       C.set(tone)
       for(let i=0;i<n;i++){
          const arc=(i+.5)*Math.PI*2/n,X=x+cx+Math.cos(arc)*r,V=Math.sin(arc)*d
          if(front)position.push(X,y+cz+V,z+u)
          else position.push(X,y+u,z+cz-V)
          const g=gain*(.919+.078*Math.sin(arc*2.141))
          color.push(C.r*g,C.g*g,C.b*g);uv.push(gloss,0)
          if(!j)continue
          const q=start+i,Q=start+(i+1)%n
          faces.push(q-n,Q-n,Q,q-n,Q,q)
       }
     }
   }
   function done(){
     if(!faces.length)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(position,3))
     g.setAttribute('color',new T.Float32BufferAttribute(color,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces)
     g.computeVertexNormals()
     k.add(g,m.channel.stock)
   }
   function liner(x,y,z,w,h,tint){
      const b=position.length/3
      C.set(tint)
      for(let i=0;i<9;i++){
         const j=i%3,q=(i-j)/3
         position.push(x+(j-1)*.5*w,y+(q-1)*.5*h,z)
         const g=[.469,.712,.469,.691,1.075,.734,.622,1.17,.56][i]
         color.push(C.r*g,C.g*g,C.b*g);uv.push(.014,0)
         if(j&&q)faces.push(b+i-4,b+i-3,b+i,b+i-4,b+i,b+i-1)
      }
   }
   return {profile,liner,done}
 }
 function channelPresentation(k,a,t,w,h,entry,fifth,seed){
   const {B,R,m,plane}=a,atelier=globalThis.CityFifthAtelier?.(k)
   const {profile,liner,done}=channelCraft(k,a)
   const rim=0xe3bb7a,lacquer=0x352a24,ivory=0xf9edd7
   const trim=channelStores[t][3],sides=[-1,1],cream=0xe5dacc
   const base=t===2||t===1||t===10?0xe5dbcb:t===5?0xbcc2a0:t===6?0xbad6d0:0x956e4c
   const right=w*.5-.024
   // Front stop, side linings, head, a recessed lighting rail and
   // blockwork sill. The floor at doorways continues through the entry.
   for(let s of sides){
      B(s*right,h*.5,-.321,.059,h+.051,.843,base)
      B(s*(right-.028),h*.5,-.526,.023,h,.046,bronze)
   }
   B(0,-.018,-.333,w+.069,.062,.891,base)
   B(0,h-.024,-.323,w+.073,.064,.864,cream)
   B(0,h-.073,-.462,w-.309,.039,.058,black)
   B(0,h-.079,-.018,w-.143,.061,.137,0x383633)
   B(0,h-.111,-.012,w-.186,.018,.091,m.pearl)
   for(let j=-2;j<=2;j++){
      const x=j*w*.197,y=h-.187+.036*(j%2)
      R(x,h-.08,-.462,x,y,-.462,.018,bronze,5)
      R(x,y,-.462,x,y-.159,-.378,.053,black,7)
      R(x,y-.163,-.375,x,y-.172,-.372,.044,m.pearl,7)
   }
   // Vary the large silhouettes from bay to bay. Door jambs reserve the
   // whole central 1.7 m, including the inward reach of the handles.
   const positions=entry?[-1.596,1.596]:[-1.397,0,1.397]
   function stand(x,height,width,hue,cap=ivory,d=.474){
      B(x,.044,-.359,width*.938,.069,d-.042,lacquer)
      B(x,.044+height/2,-.359,width-.033,height-.06,d-.034,hue)
      B(x,height-.017,-.359,width+.012,.044,d+.018,cap)
      B(x,height-.074,-.127+(.478-d)*.5,width-.044,.017,.018,brass)
   }
   function bust(x,y,z,scale,clay,jewel){
      // Tapered velvet forms. The chain follows both shoulders into
      // a different bevelled drop for each group of cases.
      const s=scale
      profile(x,y,z,8,[[0,.1*s,.081*s,clay],[.165*s,.139*s,.074*s,clay],
         [.29*s,.18*s,.08*s,clay],[.342*s,.068*s,.063*s,clay],[.398*s,.063*s,.067*s,clay],
         [.402*s,.003,.003,clay]])
      for(let side of sides){
         R(x+side*.106*s,y+.327*s,z+.062*s,x+side*.067*s,y+.196*s,z+.081*s,.0051*s,rim,4)
         R(x+side*.067*s,y+.196*s,z+.081*s,x,y+.158*s,z+.087*s,.0054*s,brass,4)
      }
      profile(x,y+.13*s,z+.096*s,7,[[-.018,.017*s,.031*s,brass],[.002,.029*s,.038*s,rim],
              [.021,.024*s,.034*s,jewel],[.038,.002,.002,jewel,0,0,2]],true,1)
   }
   if(t===2){
      // Piccolo, 620 Fifth. Two pairs of octagonal illuminated cases
      // flank the larger suspended campaign panel in the display window.
      function gemFrame(x,y,r,poster,number){
         const z=-.331
         profile(x,y,z,8,[[-.216,r,r,0x91816a],[-.204,r*1.054,r*1.054,0xdbc698],
           [-.011,r*1.054,r*1.054,0xd6c8b0],[.037,r*1.008,r*1.008,rim],
           [.046,r*.978,r*.978,0xfff2dc],[.043,r*.939,r*.939,0xe8e5d5],
           [.036,r*.87,r*.87,0xfff5e7,0,0,1.71],[.017,r*.836,r*.836,0xf7dbc0],
           [-.126,r*.763,r*.763,0xefdfd1],[-.134,r*.749,r*.749,0xb7b8b3],
           [-.131,.001,.001,0xe5ded2]],true,.637)
         if(poster){
            B(x,y,z-.068,r*1.059,r*1.35,.095,0x5e4d42)
            plane(x,y,z-.009,r*1.028,r*1.314,m.channel.signs,.653,140/512,.848,323/512)
         }else{
            const tone=number%2?0x303532:0x9b8070
            B(x,y-r*.473,z-.027,r*.681,.048,.172,ivory)
            bust(x,y-r*.47+.026,z-.022,r*2.016,tone,number===1?0x24978b:0xb1d5ee)
         }
      }
      for(let s of sides){
         const x=s*(entry?1.613:1.11)
         B(x,h*.49,-.51,.036,h*.966,.056,bronze)
         B(x,.047,-.503,.33,.056,.223,brass)
         gemFrame(x,.536,.424,false,s+1)
         gemFrame(x,1.495,.424,false,s>0?3:1)
      }
      if(!entry){
         // A lit silk return stops short of the left edge, where the
         // view into the salon continues past the suspended cases.
         const left=-1.757,width=right-left
         liner(left+width*.5,h*.5,-.674,width,h,0xe2c899)
         for(let j=0;j<4;j++){
            const x=left+j*width*.25
            B(x,h*.5,-.653,j?.009:.042,h,.035,0xad946e)
            B(x+width*.125,h-.241,-.623,width*.25-.184,.019,.029,m.pearl)
         }
         B(left+width*.5,.077,-.627,width,.138,.046,0xb4a282)
         B(0,h*.5,-.519,.058,h-.093,.058,bronze)
         B(0,.043,-.503,.491,.059,.291,brass)
         gemFrame(0,1.011,.639,true,0)
      }
   }else if(t===6||t===10){
      // Pale green lacquer for Tiffany and soft blush leather for TOUS.
      const soft=t===6?0x68c7c8:0xdcaf9d,deep=t===6?0x153f49:0x633d33
      for(let j=0;j<positions.length;j++){
         const x=positions[j],Y=.438+.137*((j+seed)%3),s=j%2?1:-1
         stand(x,Y,1.094,soft,ivory)
         for(let d of sides){
            B(x+.524*d,Y+.401,-.492,.015,.774,.029,brass)
            B(x+.524*d,Y+.896,-.492,.015,.202,.029,brass,0,0,d*.242)
         }
         B(x,Y+.999,-.492,1.011,.024,.027,brass)
         bust(x-.091*s,Y+.008,-.367,1.417,deep,t===6?0x96e8f3:0xf8a479)
         for(let q=0;q<2;q++){
            const u=x+.291*s,y=Y+.084+q*.122
            B(u,y,-.417,.226,.126,.164,soft)
            B(u,y+.051,-.413,.235,.042,.172,cream)
            B(u-.022,y,-.321,.036,.127,.014,rim)
         }
         B(x-.24*s,Y+.038,-.157,.153,.08,.011,ivory,0,-.291)
      }
   }else if(t===0){
      // Full-size almond-toe loafers on a stepped wall of walnut shelves.
      const loafer=(x,y,z,leather,s)=>{
         const sole=0x2b211e
         profile(x,y,z,10,[[0,.151,.06,sole],[.016,.164,.069,sole],
             [.024,.162,.071,0xc69963],[.034,.159,.068,leather],
             [.048,.151,.066,leather],[.064,.122,.061,leather,-.023*s],
             [.088,.098,.057,leather,-.052*s],[.108,.071,.046,leather,-.084*s],
             [.104,.062,.038,sole,-.087*s],[.079,.001,.001,0xad7b4e,-.087*s]],false,.691)
         B(x+.023*s,y+.083,z,.023,.013,.106,0xcaad79,0,0,-s*.317)
      }
      for(let j=0;j<positions.length;j++){
         const x=positions[j],n=entry?3:j===1?2:3
         const u=entry?1.18:1.073,H=j===1?.779:.483
         stand(x,H,u,0x665241,cream)
         if(!entry&&j===1&&atelier){
            atelier.bag(0,H+.01,-.386,.21,0x76402b,rim,.52,.392,.198)
            continue
         }
         for(let s of sides){
            B(x+s*(u*.5-.039),H+.662,-.612,.022,1.341,.037,brass)
            B(x+s*(u*.5-.039),H+1.334,-.449,.022,.019,.319,bronze)
         }
         for(let i=0;i<n;i++){
            const y=H+i*.617
            if(i){
               B(x,y-.018,-.379,u-.012,.033,.454,0x8b6545)
               B(x,y-.031,-.165,u-.023,.018,.028,brass)
               B(x,y-.036,-.237,u-.078,.008,.011,m.pearl)
            }
            const skin=[0x955334,0x2d2421,0x672d22,0x604c3f][(seed+j+i)%4],s=(seed+j+i)%2?1:-1
            loafer(x+.242*s,y+.007,-.299,skin,s)
            B(x-.197*s,y+.084,-.389,.368,.152,.236,ivory)
            B(x-.197*s,y+.15,-.387,.38,.05,.248,lacquer)
            loafer(x-.197*s,y+.177,-.386,skin,s)
         }
      }
   }else if(t===1&&!entry&&!fifth){
      // Michael Kors on the garden side. The campaign transfer stays on
      // the glass. Stock and rails remain visible behind it when oblique.
      liner(0,h*.5,-.709,w,h,0xe1d6bc)
      for(let s of sides){
         const x=s*1.819
         B(x,1.284,-.662,.874,2.56,.041,cream)
         for(let j=0;j<4;j++){
            const y=.461+.524*j
            B(x,y,-.44,.845,.034,.417,lacquer)
            B(x,y-.026,-.323,.79,.011,.034,m.pearl)
            atelier?.bag(x-.052*s,y+.019,-.416,s*.293,[0x261f1e,0x823522,0xd8b084,0x41222b][j],rim,.366,.242,.114)
         }
      }
      for(let j=0;j<4;j++)B(0,.49+j*.566,-.461,2.463,.017,.167,0x989993)
      for(let s of sides)B(s*1.197,1.343,-.465,.019,2.633,.021,0xad9281)
      plane(0,1.432,.057,1.719,.783,m.channel.signs,.506,337/512,.989,.997)
   }else if(t===1||t===3||t===4||t===8){
      const pinkCoat=t===8,wool=t===3
      const cloth=pinkCoat?[0x781e3a,0x3b4744]:wool?[0xdbc8a7,0x604132]:
                   t===4?[0x364640,0x41434e]:[0x412830,0x232d38]
      for(let j=0;j<positions.length;j++){
         const x=positions[j],s=j%2?1:-1
         const show=entry||j===1||j===0&&t===4
         if(show){
            const h=.168+(j+seed)%2*.098
            stand(x,h,.809,t===1?cream:0x514035,cream,.6)
            const look=pinkCoat?'cocktail':wool||t===1&&j===0?'trench':j?'suit':'jacket'
            atelier?.outfit(x,h+.008,-.389,-.262*s,look,cloth[j%2],t===1?0x382926:j?0xb4a487:0xdcc9ae,.989)
            B(x+.254*s,h+.104,-.123,.142,.163,.022,0xb39b74,0,-.194)
            continue
         }
         stand(x,.573,.954,trim)
         for(let s of sides)B(x+s*.456,1.172,-.52,.017,1.171,.031,brass)
         for(let i=0;i<3;i++){
            const y=.58+.531*i
            if(i)B(x,y-.018,-.387,.947,.032,.391,0x977e5a)
            if(t===1||t===8)atelier?.bag(x+.043*s,y,-.342,-.24*s,[0x41221c,0xc7ab88,0x7e492f][i])
            else for(let a=0;a<3;a++){
               const w=[0xe3d3b2,0x8d6f48,0x22352c][(i+a)%3]
               B(x+.008*a,y+.033+a*.066,-.364,.428,.071,.313,w,.009*a)
               B(x-.114,y+.042+a*.066,-.199,.061,.029,.009,cream)
            }
         }
      }
   }else if(t===5){
      // Ladurée. Pastel gift boxes, ribboned towers and rounded macaron
      // trays beneath the fluted, green enamel and brass pastry case.
      const ganache=[0xa3b373,0xa36141,0xd78a81,0xd3af68,0x986258,0x708d72]
      for(let j=0;j<positions.length;j++){
         const x=positions[j],s=j%2?1:-1
         stand(x,.666,1.179,0x83a18c,rim,.568)
         for(let q=-3;q<=3;q++){
            B(x+.141*q,.338,-.083,.117,.448,.024,0xadc399)
            const dye=ganache[(j+q+6)%6]
            for(let i=0;i<3;i++){
               const y=.735+i*.094
               profile(x+.141*q,y,-.183-i*.126,7,[[-.044,.046,.046,dye],[-.027,.058,.058,dye],
                    [-.007,.058,.058,0xe4d8bc],[.011,.058,.058,0xe8c79a],[.027,.057,.057,dye],
                    [.042,.018,.018,dye]])
            }
         }
         for(let i=0;i<3;i++)B(x,.678+.094*i,-.183-i*.126,1.053,.021,.13,ivory)
         for(let y of [1.037,1.097])B(x,y,-.341,1.19,.018,.53,brass)
         for(let u of sides)B(x+u*.561,.893,-.098,.014,.398,.022,rim)
         for(let i=0;i<3;i++){
            const u=x+.176*s,y=1.182+i*.164,r=.206-.03*i
            const box=[0xc06671,0xd8aa63,0x90b391][(i+j)%3]
            profile(u,y,-.367,10,[[-.08,r,r,box],[.055,r,r,box],[.06,r+.019,r+.019,rim],
                   [.079,r+.019,r+.019,rim],[.081,.001,.001,box]])
            B(u,y,-.356+r,.029,.162,.019,ivory)
         }
      }
   }else{
      // Creed, Aesop and Trudon. Vary stopper, body and label tones with
      // the shop, keeping individual vessels to a six-sided silhouette.
      const hue=t===7?0x7e806c:t===9?0x633112:0x183524
      const lid=t===7?rim:t===9?0x231a16:0xd5ad74
      for(let j=0;j<positions.length;j++){
         const x=positions[j],H=.611+.104*((j+seed)%2)
         stand(x,H,1.103,t===9?0x8e7152:trim,t===7?ivory:brass)
         B(x,H+.541,-.621,1.119,1.121,.054,t===9?0xc4ad82:0x3f3a30)
         for(let i=0;i<2;i++){
            const y=H+.015+i*.537
            if(i){
               B(x,y-.02,-.367,1.117,.041,.471,0x816a49)
               B(x,y-.04,-.198,1.051,.017,.02,m.pearl)
            }
            for(let q=-2;q<=2;q++){
               const u=x+.188*q,Y=.173+.042*((4+q+j+i)%3)
               profile(u,y,-.369,6,[[0,.072,.063,hue],[Y,.077,.067,hue],[Y+.038,.037,.042,lid],
                      [Y+.089,.042,.041,lid],[Y+.103,.002,.002,lid]],false,.842)
               B(u,y+Y*.49,-.305,.101,.108,.009,ivory)
               B(u,y+Y*.49,-.298,.059,.026,.009,trim)
               if(t===9)B(u+.021,y+Y+.092,-.381,.103,.022,.028,lid)
            }
         }
      }
   }
   done()
 }
 function channelDisplay(k,a,skin,lod,t,x,w,entry,fifth,y0,seed,vitrine){
    const {B,P,m}=a,bronzed=0x403226
    const [,,salon,tint]=channelStores[t]
    const low=entry?y0:.38+y0,top=fifth?4.26:4.69
    const paneH=top-low-.198,cy=low+.1+.5*paneH
    k.night?.light(x,cy+.416,.996,t===6?0xcff5ed:t===5?0xffebdc:0xffd49c,entry?1.588:1.069,'store')
    const dark=t===5?0x354937:t===11?0x15342a:t===6?0x222929:0x1f1d1b
    if(lod){
       P(x,(top+low)*.5,.09,w,top-low,dark)
       a.art(x,cy,.117,w-.176,paneH,36+seed%3)
       if(!fifth)P(x,top+.165,.284,w,.421,dark)
       if(entry){
          P(x,low+2.53,.14,w-.162,.12,dark)
          for(let j=-1;j<=1;j++)P(x+j*.832,cy,.146,.085,paneH,dark)
       }
       return
    }
    const roomZ=vitrine?-.739:.11
    B(x,(top+low)*.5,vitrine?-.841:.011,w,top-low,.157,dark)
    const door=entry?1.695:0,side=(w-door)*.5,hw=w-.2
    if(!lod){
       for(let s of [-1,1]){
          B(x+s*(w/2-.053),cy,.197,.103,top-low,.217,bronzed)
          B(x+s*(w/2-.127),cy,.145,.034,top-low,.068,dark)
          B(x+s*(w/2+.027),cy,.30,.057,top-low+.106,.116,dark)
       }
       B(x,top-.05,.187,w,.14,.21,dark)
       B(x,top-.16,.176,hw,.028,.022,brass)
       if(!entry)B(x,low-.026,.18,w,.189,.263,bronzed)
       for(let s of [-1,1]){
          const u=x+s*(w*.5-side*.5)
          B(u,low+.11,.128,side-.133,.132,.045,tint)
          B(u,low+.175,.156,side-.142,.019,.04,brass)
       }
    }
    if(!window.CityShopDepth?.bay?.(k,x,cy,roomZ,hw,paneH,{x,w:hw,h:paneH,seed,salon,entrySide:0})){
       a.art(x,cy,roomZ,hw,paneH,36+seed%3)
    }
    if(vitrine){
       k.group(x,low+.1,0,0,()=>{
          channelPresentation(k,a,t,hw,paneH,entry,fifth,seed)
       })
       P(x,cy,.084,hw,paneH,m.channel.pane)
    }
    if(entry){
       const h=2.527,yy=low+h/2
       B(x,low+h,.148,hw,.101,.106,dark)
       B(x,low+h+.06,.148,door,.024,.058,tint)
       for(let s of [-1,1]){
          B(x+s*door*.5,cy,.151,.081,paneH,.111,dark)
          if(!lod){
             B(x+s*.023,yy,.166,.037,h,.062,dark)
             B(x+s*door*.25,low+.14,.163,.796,.181,.095,bronzed)
             B(x+s*door*.5,yy,.213,.017,h,.022,brass)
             B(x+s*.09,low+1.211,.289,.038,.839,.048,brass)
             for(let l of [-1,1])B(x+s*.09,low+1.211+l*.339,.226,.038,.043,.103,bronze)
          }
       }
    }else if(!lod&&seed%3===0)B(x,cy,.146,.053,paneH,.062,dark)
    if(!fifth){
       B(x,top+.176,.19,w,.418,.281,dark)
       if(!lod){
          B(x,top+.365,.316,w,.026,.056,bronzed)
          B(x,top+.036,.315,w,.018,.063,bronze)
          if(entry||t===2||t===1||seed%3===0){
             const jet=t===1&&vitrine
             if(jet)for(let i=-2;i<=2;i++)B(x+1.641,top+.186+i*.052,.335,1.453,.024,.017,0x423a32)
             skin.sign(t,x-(jet?.687:0),top+.177,.346,t===1?.279:.313,t<2)
          }
       }
    }else if(!lod)skin.sign(t,x,top+.458,.375,.48)
 }
 // Shadow boxes and carved corner blocks are in front of the cadastral
 // hull. Only the two long garden walls advance into the promenade.
 function channelGround(k,a,skin,lod,span,face,label){
   const north=label===5,east=face===1,west=face===3
   const long=!(face%2),garden=long&&(north?face===0:face===2)
   const {B,P,m}=a,foot=garden?.315:.083,height=6.367
   const code=north?0:1
   const stores=east?[code,code]:west?(north?[4,4,5]:[6,6,11]):
     garden?(north?[5,4,4,3,2,2,0,0]:[1,10,8,9,7,11,6,6]):
     north?[0,0,2,2,3,3,4,4]:[11,11,8,8,1,1,1,1]
   const jobs=[],count=long?9:3,dx=span/count,portal=(count-1)/2
   const opening=east?4.866:long?4.967:5.12
   const upper=east?4.251:5.079
   const pier=(left,right)=>{
      const x=(left+right)*.5,w=right-left
      if(!lod)B(x,3.152,.054,w-.038,6.401,.503,limestone)
      skin.stone(x,3.505,.336,w,5.694)
      if(lod)P(x,.299,.338,w,.711,granite)
      else B(x,.299,.16,w,.711,.373,granite)
      if(!lod){
        B(x,.643,.314,w,.057,.074,0x726a60)
        if(Math.abs(x)<span*.47){
          B(x,5.786,.457,.514,.161,.289,black,0,.28)
          B(x,5.732,.531,.437,.047,.122,m.pearl,0,.28)
          B(x,5.599,.353,.321,.288,.043,granite)
        }
      }
   }
   let edge=-span*.5-.336
   for(let j=0;j<count;j++){
     const gate=!west&&j===portal,x=dx*(j-portal)
     const w=gate?(east?6.236:4.185):opening
     pier(edge,x-w*.5)
     edge=x+w*.5
     if(gate)continue
     if(!lod)B(x,(height+upper)/2,.064,w,height-upper,.516,limestone)
     skin.stone(x,(height+upper)/2,.336,w,height-upper)
     const i=west||j<portal?j:j-1,t=stores[i]
     const entry=!west&&!(garden&&t===1)&&(east?j>0:i===0||stores[i-1]!==t)
     if(!entry){
       if(lod)P(x,.5*foot+.163,.329,w,foot+.448,granite)
       else B(x,.5*foot+.163,.088,w,foot+.448,.482,granite)
     }
     const seed=811*label+face*41+j
     jobs.push(function shopFront(){channelDisplay(k,a,skin,lod,t,x,w,entry,east,foot,seed,garden||east||west)})
   }
   // Each outside corner has a single exposed face per side.
   pier(edge,span*.5+.336)
   B(0,height+.011,.288,span+.682,.133,.239,middle)
   B(0,height+.074,.34,span+.679,.044,.191,pale)
   if(!lod){
     B(0,height-.085,.312,span+.68,.023,.138,bronze)
     if(east)skin.sign(14,north?-9.772:9.772,1.124,.351,.17)
   }
   k.phases(...jobs)
   if(!west)k.phases(function secondaryEntry(){channelPortal(k,a,skin,lod,label,east,garden,foot)})
 }
 // Lee Lawrie's garden reliefs. A small profiled ribbon mesh catches light
 // along the gilded contours, over the matching blue and gold lintels.
 function channelRelief(k,a,british,front){
   const {B,m}=a,gold=m.gold,T=k.T,ink=0x214244
   const v=[],ix=[]
   const strip=(z,...pts)=>{
      const n=v.length/3
      for(let j=0;j<pts.length;j++){
        const [x,y,r]=pts[j],p=pts[Math.max(0,j-1)],q=pts[Math.min(j+1,pts.length-1)]
        const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1
        const dx=r*(q[1]-p[1])/d,dy=r*(p[0]-q[0])/d
        v.push(x-dx,y-dy,z,x,y,z+r*.572,x+dx,y+dy,z)
        if(j)for(let s=0;s<2;s++){
           const i=n+j*3+s
           ix.push(i-3,i-2,i,i,i-2,i+1)
        }
      }
   }
   if(front){
      // Paired supporters around a quartered shield.
      B(0,.498,-.037,.721,.775,.125,gold)
      for(let s of [-1,1]){
         B(s*.166,.643,.041,.309,.318,.042,s<0?0x872c21:0xd3a229)
         B(s*.166,.291,.041,.309,.318,.042,s<0?0x153e63:0x8d2922)
         strip(.057,[.37*s,.032,.065],[.774*s,.121,.082],[.667*s,.359,.174],[.796*s,.656,.191],[.649*s,.843,.118],[.484*s,.762,.037])
         strip(.061,[.809*s,.464,.093],[.416*s,.621,.049])
         strip(.062,[.733*s,.252,.068],[1.03*s,.434,.054],[1.026*s,.653,.014])
         strip(.076,[.028*s,.139,.028],[.301*s,.441,.021])
         strip(.081,[.154*s,.534,.033],[.068*s,.658,.061],[.231*s,.702,.012])
      }
      strip(.056,[-.339,.939,.031],[0,.929,.073],[.335,.946,.022])
      for(let j=-2;j<=2;j++)strip(.064,[.121*j,.921,.054],[.128*j,1.073,.023])
   }else if(british){
      // Mercury in flight, solar rays and the rising wave.
      for(let j=0;j<=19;j++){
         const t=(j+.5)*Math.PI/20
         strip(.011,[-.715+.359*Math.cos(t),.263*Math.sin(t),.018],[-.715+1.14*Math.cos(t),1.127*Math.sin(t),.006])
      }
      for(let j=-4;j<5;j++){
         const x=.422*j
         B(x,.073,.027,.41,.121,.083,ink,0,0,.213)
         strip(.093,[x-.199,.104,.025],[x+.017,.19,.036],[x+.174,.149,.009])
      }
      strip(.102,[-1.22,.331,.024],[-.896,.431,.071],[-.519,.646,.12],[.041,.671,.15],[.446,1.004,.124],[.823,1.362,.077],[.912,1.404,.01])
      strip(.115,[-.13,.749,.104],[.413,.628,.1],[.603,.904,.069],[.509,1.293,.021])
      strip(.154,[-.983,1.251,.024],[-.514,1.097,.059],[.227,.96,.095],[.491,1.001,.131],[.861,.842,.087],[1.415,1.01,.04],[1.685,1.033,.009])
      strip(.164,[.61,1.073,.052],[.82,1.133,.146],[.928,1.091,.116],[1.017,1.069,.008])
      for(let j=0;j<4;j++)strip(.18,[.903,1.126,.029],[.662-j*.117,1.319,.058],[.484-j*.112,1.532,.003])
   }else{
      // The Sower's windswept skirt, cap and scattered seed.
      strip(.089,[-.323,.149,.043],[-.179,.434,.118],[.074,1.076,.236],[.351,1.275,.084])
      strip(.095,[.064,.887,.131],[.354,.26,.115],[.515,.042,.049])
      for(let j=0;j<8;j++)strip(.117+j*.003,[.119,.941,.091],[-.391+j*.086,.653,.091],[-.838+.114*j,.313,.095],[-1.145+.163*j,.128,.022])
      strip(.159,[-1.26,1.232,.022],[-.842,1.116,.061],[-.317,1.056,.082],[.165,1.148,.076],[.638,.984,.086],[.978,1.243,.048],[1.173,1.311,.007])
      strip(.162,[.254,1.21,.073],[.37,1.328,.143],[.463,1.379,.118],[.521,1.487,.028])
      strip(.19,[.605,1.435,.016],[.314,1.494,.102],[.057,1.32,.006])
      for(let j=0;j<19;j++){
         const x=.814+.053*j,y=1.195-.456*(x-.787)**2-.072*(j%4)
         strip(.152,[x,y,.023],[x+.062,y-.051,.009])
      }
   }
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute(v,3));shape.setIndex(ix)
   k.add(shape,gold)
 }
 function channelPortal(k,a,skin,lod,label,fifth,garden,base){
   const {B,P,art,plane,m}=a,north=label===5,stone=0xcebfaa
   const brassDark=0x463629,W=fifth?6.236:4.185,threshold=base+.019
   const j=fifth?1.832:1.611
   // Three operable-width glass doors beneath the vertically fluted fascia.
   B(0,3.13,lod?-.114:-.894,W,6.465,.187,black)
   if(lod)art(0,base+1.755,.052,j*2,3.546,38)
   else {
      const seed=label*47+(fifth?25:garden?84:3)
      if(!window.CityShopDepth?.bay?.(k,0,base+1.619,-.774,j*2,3.167,
             {x:0,w:j*2,h:3.167,seed,office:true,entrySide:0})){
         art(0,base+1.619,-.774,j*2,3.167,38)
      }
      B(0,base+.023,-.282,j*2,.061,1.039,0x8b7453)
      B(0,base+.074,-.28,j*1.93,.031,.667,0x362d2a)
      B(0,base+2.907,-.313,j*2,.089,1.041,brassDark)
      B(0,base+3.237,-.129,j*2,.527,.126,black)
      for(let col of [-1,0,1]){
         const x=col*j*.662
         B(x,base+2.836,-.354,.053,.045,.727,m.pearl)
         B(x,base+2.678,.179,.418,.134,.121,brassDark)
         B(x,base+2.637,.252,.339,.022,.028,brass)
      }
      for(let s of [-1,1]){
         B(s*j,base+1.432,-.352,.092,2.858,.913,bronze)
         B(s*(j-.072),base+1.452,-.381,.054,2.751,.774,0x9c8051)
         B(s*(j-.105),base+1.795,-.251,.046,.814,.127,m.pearl)
         B(s*j*.334,base+1.491,-.723,.041,2.794,.049,brass)
      }
   }
   for(let s of [-1,1]){
      const w=W/2-j,h=fifth?8.812:4.227
      B(s*(j+w*.5),h/2,.114,w,h,.432,stone)
      skin.stone(s*(j+w*.5),h/2,.344,w,h)
      if(!lod){
         B((j+.023)*s,h/2,.287,.094,h,.215,middle)
         B((j+.138)*s,h/2,.336,.075,h,.124,pale)
         B((j+.291)*s,h/2,.35,.05,h,.084,limestone)
         B((j-.044)*s,h/2,.119,.109,h,.117,brassDark)
      }
   }
   B(0,threshold,.192,j*2,.084,.42,granite)
   B(0,base+3.14,.148,j*2,.457,.214,brassDark)
   skin.sign(north?12:13,0,base+3.14,.272,.371)
   if(!lod){
      const dx=j*2/3
      for(let i=-1;i<=1;i++){
         const x=dx*i,y=base+1.466
         B(x,base+.19,.119,dx-.106,.227,.12,brassDark)
         P(x,y,.192,dx-.081,2.564,m.channel.pane)
         for(let s of [-1,1]){
           B(x+s*(dx*.5-.056),y,.166,.09,2.848,.203,brassDark)
           B(x+s*(dx*.5-.056),y,.272,.026,2.765,.018,brass)
           B(x+s*.302,y-.129,.281,.032,.691,.034,m.gold)
           for(let t of [-1,1])B(x+s*.302,y-.129+t*.278,.239,.029,.032,.085,brass)
         }
      }
   }
   if(fifth){
      B(0,6.231,.038,3.709,5.704,.167,black)
      if(north){
         for(let i=0;i<3;i++){
            const u=(256+8+122*i)/2048
            plane(0,4.412+1.676*i,.138,3.387,1.636,m.sign,u,515/2048,u+121/2048,637/2048)
         }
         for(let s of [-1,1])B(s*.579,6.145,.174,.12,5.127,.126,black)
      }else art(0,6.095,.145,3.517,5.244,40)
      B(0,8.995,.261,W,.438,.459,stone)
      B(0,9.145,.494,3.832,.163,.466,bronze)
      B(0,9.248,.644,3.811,.053,.186,north?0x732724:brass)
      B(0,9.868,.262,W,1.418,.218,limestone)
      if(!lod){
         if(north)k.group(0,9.338,.413,0,()=>channelRelief(k,a,north,true))
         else{
            art(0,9.879,.393,3.482,.431,6)
            for(let s of [-1,1])B(s*2.021,9.793,.393,.048,1.218,.078,brass)
         }
      }
      return
   }
   B(0,3.916,.142,W-.881,.53,.271,black)
   B(0,5.25,.141,W,2.181,.361,limestone)
   skin.stone(0,5.25,.336,W,2.181)
   B(0,4.259,.411,W+.055,.202,.618,north?0x1a333a:0x46504a)
   B(0,4.139,.441,W+.052,.053,.566,brass)
   if(!lod){
      for(let i=-9;i<=9;i++){
         const x=i*.214
         B(x,4.318,.728,.146,.146,.044,north?0x12656a:0x543226,0,0,.7854)
         B(x,4.193,.754,.081,.081,.032,m.gold,0,0,.7854)
      }
      if(garden)k.group(0,4.41,.372,0,()=>channelRelief(k,a,north,false))
      else{
         // Emblems over the 50th and 49th Street doors.
         for(let x of [-1.12,0,1.12]){
            B(x,5.19,.35,.81,1.049,.063,north?0x19444f:0x233747)
            if(north){
              for(let j=-1;j<=1;j++)B(x+.062*j,5.217+.199*j,.399,.493,.081,.052,m.gold,0,0,.201)
            }else{
              B(x,5.209,.414,.124,.761,.088,m.gold,0,0,.033)
              for(let s of [-1,1])B(x+s*.171,5.193,.413,.108,.419,.088,m.gold,0,0,.641*s)
            }
         }
      }
      art(0,3.853,.293,2.94,.314,label)
   }
 }
 // Three flags on each Fifth Avenue front. The hoist follows the angled
 // pole and the folded fly hangs below it, clear of signs and doorways.
 function avenueStandards(k,a,lod,span){
   const {T}=k,{B,R,m}=a
   const C=new T.Color(),F=new T.BufferGeometry()
   for(let j=-1;j<=1;j++){
     const x=j*span/6,h=j?11.609:16.233
     B(x,h,.327,.464,1.133,.309,black)
     R(x,h,.34,x,h+3.017,4.582,.061,silver,6)
     if(!lod)k.sphere(x,h+3.063,4.621,.153,.153,.153,m.gold)
     R(x,h+3.397,.216,x,h+1.581,2.543,.014,bronze,4)
     const p=[],c=[],uv=[],ix=[]
     const vertex=(u,v)=>{
       const d=.443*Math.sin(8*u-2.431*v+j*.776)+.197*Math.sin(u*17.49+v)
       p.push(x+v*(.558+d),h+.887+1.94*u-4.168*v-.151*v*d,1.639+2.673*u+.57*v-.166*v*d)
       // Anchor displacement to the slanted staff.
       uv.push(v,u);c.push(C.r,C.g,C.b)
     }
     function patch(u,v,du,dv,ink){
       C.set(ink)
       const n=p.length/3
       vertex(u,v);vertex(u+du,v);vertex(u,v+dv);vertex(u+du,v+dv)
       ix.push(n,n+1,n+2,n+2,n+1,n+3)
     }
     const cols=lod?2:8
     for(let i=0;i<13;i++)for(let l=0;l<cols;l++)patch(i/13,l/cols,1/13,1/cols,i>=6&&l/cols<.375?0x173258:i%2?0xfff4df:0xaf2036)
     F.setAttribute('position',new T.Float32BufferAttribute(p,3))
     F.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     F.setAttribute('color',new T.Float32BufferAttribute(c,3))
     F.setIndex(ix);F.computeVertexNormals();k.add(F,m.cloth)
   }
 }
 const channelTier=[
    [0,0,6.463,23.381,4,18,6],
    [0,6.684,23.39,27.769,1,18,4],
    [8,6.684,27.781,32.60,1,8,4]
 ]
 function channelHouse(k,a,lod,w,d,label){
    const {B,shrub}=a,skin=channelApi(k,a,lod)
    const inset=lod?.566:2.073
    B(0,3.118,0,w-inset,6.561,d-inset,limestone)
    for(const [top,cut,lo,hi] of channelTier){
      const span=top?w*(top/18):w,center=(span-w)*.5
      B(center,(lo+hi)*.5,0,span-.099,hi-lo,d-cut-.099,pale)
      B(center,hi+.023,0,span+.099,.041,d-cut+.051,0x81786b)
    }
    const deckW=w*10/18
    B((-w+deckW*.8)*.5,34.438,0,deckW*.734,3.657,10.154,middle)
    B((w-deckW)*.5,27.887,0,deckW-.822,.197,d-7.39,0x486236)
    for(let side=0;side<4;side++){
       const ry=side*Math.PI*.5
       const long=side%2===0
       k.group(Math.sin(ry)*w*.5,0,Math.cos(ry)*d*.5,ry,()=>{
          k.phases(function lowerStorefronts(){channelGround(k,a,skin,lod,long?w:d,side,label)})
          if(side===1)k.phases(function flagpoles(){avenueStandards(k,a,lod,d)})
       })
       for(const [top,cut,lo,hi,stories,n,sides] of channelTier){
         const span=top?w*top/18:w,center=(span-w)*.5
         k.group(center+Math.sin(ry)*span*.5,0,Math.cos(ry)*(d-cut)*.5,ry,()=>{
           k.phases(function officeWindows(){
              skin.upperWall(long?span:d-cut,long?n:sides,lo,hi,stories,side+label,side===1&&!cut)
           })
         })
       }
    }
    k.phases(function parterres(){
      const c=(w-deckW)*.5
      B(c,28.017,0,deckW-.789,.109,12.921,limestone)
      for(let s of [-1,1]){
         B(c,28.322,s*6.386,deckW-.779,.727,.689,0x3b5029)
         B(c,28.16,s*6.909,deckW-.58,.626,.221,pale)
         if(lod){
            B(c,28.273,s*3.274,deckW-1.553,.387,4.192,0x53683a)
            continue
         }
         for(let j=0;j<4;j++){
            const x=c+(j-1.5)*7.743,z=s*3.364
            B(x,28.147,z,6.334,.157,4.309,0x566c32)
            for(let dir of [-1,1]){
              B(x,28.334,z+dir*1.973,6.46,.278,.497,0x354b2b)
              B(x+dir*3.022,28.334,z,.447,.316,3.513,0x405b32)
            }
            if(!lod){
               for(let dir of [-1,1])shrub(x+1.55*dir,28.802,z,.853,.891,.869)
               B(x,28.234,z,.968,.293,1.856,0x7a8786)
            }
         }
      }
      if(!lod)for(let j=-2;j<=2;j++){
        B(c+j*6.24,28.117,0,1.508,.153,1.583,middle)
        B(c+j*6.24,28.278,0,1.174,.281,1.286,0x455c35)
      }
    })
 }
 lm.channelGardens={...site,phased:true,phaseMid:true,bins:['1075692','1082656'],
  walls:[rect(83,-14.25,60,.92),rect(83,3.17,60,.92)],
  build(k,b,lod=0){
   frame(k,b,()=>{
     if(lod===2){
       for(const [x,z,w,d] of sideBuildings){
          const wall=highrise(k).wall
          wall(x,z,w,d,0,23.38,5,true)
          wall(x,z,w,d-6.684,23.39,27.77,1,true)
          wall(x-w*5/18,z,w*8/18,d-6.684,27.781,32.6,1,true)
          k.box(x-w*5/18,34.438,z,w*.402,3.657,10.154,middle)
       }
       return
     }
     prepareLettering(k,function channelFronts(){
       const a=api(k,lod)
       k.phases(function carbonate(){channelSkins(k,a.m)})
       for(const [x,z,w,d,label] of sideBuildings)k.group(x,0,z,0,()=>{
          k.phases(function aisles(){channelHouse(k,a,lod,w,d,label)})
       })
     })
   })
 }}
 // Three-dimensional folded flag strips, each backed by a fine steel halyard.
 // At the start of the skating season the poles around the square
 // normally carry the international set. Build the blazons as small
 // drawings on a single cloth atlas. The regional motifs and stripe
 // orders vary by pole. Tiny seals are indicated at this viewing scale.
 function international(k,m){
  if(m.rinkFlags)return
  const atlas=k.paintSteps(1024,1024,function*(c){
    const tones={
      r:'#d5182b',w:'#fffef6',g:'#078040',y:'#ffd233',b:'#1556a5',k:'#1b1a19',
      n:'#143473',a:'#68b8e5',t:'#0f9486',o:'#ff8828',v:'#801f43',f:'#32692c',
      i:'#f1a237',h:'#0271b3',s:'#78ac4a',l:'#aa2539',z:'#ef4b2e'
    }
    const flags=[
       'FR:vbwr','SE:xby','ZA:hrb','JP:w','GH:hryg','IL:w','US:w','IT:vgwr',
       'BE:vkyr','BG:hwgr','CN:r','IE:vgwo','DK:xrw','ES:hryyr','CA:vrwwr','CH:r',
       'DE:hkry','BR:g','UK:n','CL:hwr','NO:xrwn','NG:vgwg','IS:xbwr','PL:hwr',
       'AU:n','FI:xwb','AR:hawa','CM:vgry','GR:b','AT:hrwr','KR:w','UA:hby',
       'EE:hbkw','CI:vowg','PT:vggrrr','MX:vgwr','PE:vrwr','BD:f','IN:hiwg','GM:hrrwbbwgg',
       'BY:hrrg','CO:hyybr','ID:hrw','RO:vbyr','TR:r','NE:howg','SN:vgyr','NZ:n',
       'CZ:hwr','HU:hrwg','PK:vwfff','NL:hrwb','TH:hrwnnwr','LU:hrwa','SG:hrw','VE:hybr',
       'SA:g','KE:hkkwrrwgg','LV:hllwll','QA:vwvvv','AL:r','BS:haya','MY:r','BH:vwrrr',
       'LA:hrnnr','SO:a','TD:vnyr','SK:hwbr','LT:hygr','JM:g','ET:hgyr','CD:h',
       'DO:hbr','MV:r','BW:haawkwaa','PH:hbr','RS:hrnw','SY:hgwk','TL:r','AZ:habg',
       'MN:vrbr','BJ:hyr','AM:hrbo','AG:r','FJ:a','TN:r','BA:b','GY:g',
       'BF:hrg','KZ:t','UY:w','MA:r','GE:w','MM:hygr','BO:hryg','CY:w',
       'MK:r','VN:r','TZ:g','IR:hgwr','GT:vawa','KN:g','TT:r','JO:hkwg',
       'ER:t','GA:hgyb','PY:hrwb','MU:hrbyg','ML:vgyr','GN:vryg','BI:g','SI:hwbr',
       'PA:w','RW:hbbyg','CR:hbwrrwb','CV:b','KW:hgwr','CU:b','SR:hggwrrrwgg','MR:hrgggggr',
       'SC:b','ZM:g','LB:hrwwr','DJ:hag','SD:hrwk','SZ:hbyrrryb','AE:hgwk','BB:vbyb'
    ]
    const rect=(t,x=0,y=0,w=120,h=80)=>{c.fillStyle=tones[t];c.fillRect(x,y,w,h)}
    const disc=(t,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=tones[t];c.fill()}
    function shape(t,...points){
       c.beginPath();c.moveTo(points[0],points[1])
       for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
       c.closePath();c.fillStyle=tones[t];c.fill()
    }
    function stripe(t,x,y,u,v,w){
       c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=tones[t];c.lineWidth=w;c.stroke()
    }
    function star(t,x=60,y=40,r=10,n=5){
       const points=[]
       for(let i=0;i<n*2;i++){
          const f=i*Math.PI/n,b=i%2?r*.415:r
          points.push(x+b*Math.sin(f),y-b*Math.cos(f))
       }
       shape(t,...points)
    }
    function orbit(t,x,y,r,n,radius){
       for(let j=0;j<n;j++){
         const a=j*2*Math.PI/n
         star(t,x+r*Math.sin(a),y-r*Math.cos(a),radius)
       }
    }
    function bands(p){
       const code=p[0],q=p.slice(1),n=q.length
       if(!n)return rect(code)
       if(code==='x'){
          rect(q[0])
          for(let i=1;i<n;i++){
             const h=i===1?16:8
             rect(q[i],39-h/2,0,h);rect(q[i],0,40-h/2,120,h)
          }
       }else for(let i=0;i<n;i++){
          if(code==='h')rect(q[i],0,i*80/n,120,80/n+.15)
          else rect(q[i],i*120/n,0,120/n+.15,80)
       }
    }
    function triangle(t,w=53){shape(t,0,0,w,40,0,80)}
    function jack(){
       rect('n')
       for(let i of [-1,1]){
          stripe('w',0,40+i*40,120,40-i*40,14)
          stripe('r',0,40+i*40,120,40-i*40,5)
       }
       for(let t of ['w','r']){
          const r=t==='w'?13:8
          rect(t,60-r,0,2*r);rect(t,0,40-r,120,2*r)
       }
    }
    function moon(t,b,x,y,r,s='w'){
       disc(t,x,y,r);disc(b,x+r*.398,y-r*.067,r*.837)
       star(s,x+1.15*r,y,.469*r)
    }
    function shield(t,x,y,b){
       shape(t,x-6,y-7,x+6,y-7,x+5,y+3,x,y+8,x-5,y+3)
       rect(b,x-4,y-4,8,2);rect(b,x-1,y-6,2,10)
    }
    function draw(code,p){
       bands(p)
       switch(code){
         case 'US':
            for(let i=0;i<13;i+=2)rect('r',0,i*80/13,120,80/13)
            rect('n',0,0,51,43)
            for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++)
               star('w',4+i*8.54+(j%2)*4.27,j*4.67+2.45,1.929)
            break
         case 'CA':
            shape('r',60,10,65,21,72,18,68,36,76,27,78,31,86,29,83,39,87,41,
               72,53,74,57,61,55,62,69,58,69,59,55,46,57,48,53,33,41,37,39,34,29,
               42,31,44,27,52,36,48,18,55,21)
            break
         case 'UK':jack();break
         case 'FJ':case 'NZ':case 'AU':
            c.save();c.scale(.5,.5);jack();c.restore()
            if(code==='FJ'){shield('w',86,39,'r');break}
            if(code==='AU')star('w',30,59,12,7)
            for(let [x,y] of [[89,14],[73,34],[103,28],[89,64]]){
               const nz=code==='NZ'
               star('w',x,y,6.9,nz?5:7)
               if(nz)star('r',x,y,4.8)
            }
            break
         case 'JP':disc('r',60,40,24);break
         case 'LA':disc('w',60,40,16);break
         case 'NE':disc('o',60,40,11);break
         case 'BD':disc('r',52,40,22);break
         case 'TR':moon('w','r',42,40,21);break
         case 'TN':disc('w',60,40,20);moon('r','w',57,40,15,'r');break
         case 'SG':disc('w',20,20,15);disc('r',26,20,13);orbit('w',28,20,9,5,3);break
         case 'AZ':moon('w','r',56,40,12);break
         case 'MV':rect('g',19,18,82,44);disc('w',63,40,17);disc('g',69,40,17);break
         case 'PK':moon('w','f',69,41,22);break
         case 'IN':disc('n',60,40,11);disc('w',60,40,9);orbit('n',60,40,6,12,2);break
         case 'AR':star('y',60,40,12,16);disc('i',60,40,6);break
         case 'BR':
            shape('y',9,40,60,7,111,40,60,73);disc('n',60,40,20)
            stripe('w',41,34,78,45,3)
            for(let i=0;i<9;i++)disc('w',48+2.9*i,44+6*Math.sin(i*2.3),1)
            break
         case 'CH':rect('w',53,14,14,52);rect('w',34,33,52,14);break
         case 'IL':
            rect('b',0,8,120,8);rect('b',0,64,120,8)
            for(let j of [-1,1]){
               const Y=40+j*9,V=40-j*18
               stripe('b',44,Y,76,Y,3);stripe('b',44,Y,60,V,3);stripe('b',76,Y,60,V,3)
            }
            break
         case 'CN':star('y',20,21,13)
            for(let i=0;i<4;i++)star('y',36+7*Math.sin(i*1.047),7+i*9,4)
            break
         case 'CL':rect('n',0,0,39,40);star('w',20,20,12);break
         case 'ZA':
            for(const [t,d] of [['w',37],['g',24]]){
               for(const y of [0,80])stripe(t,0,y,57,40,d)
               rect(t,51,40-d/2,69,d)
            }
            triangle('y',43);triangle('k',33);break
         case 'GR':
            for(let j=1;j<9;j+=2)rect('w',0,80*j/9,120,80/9)
            rect('b',0,0,44.5,44.5);rect('w',17.6,0,9,44.5);rect('w',0,17.6,44.5,9);break
         case 'KR':
            disc('b',60,40,19);disc('r',56,34,12);disc('r',66,31,10);disc('b',67,43,8)
            for(let x of [-1,1])for(let y of [-1,1])for(let j=0;j<3;j++)
               stripe('k',60+x*(25+4*j),40+y*29,60+x*(36+4*j),40+y*14,2.7)
            break
         case 'CZ':triangle('n',60);break
         case 'BS':triangle('k',46);break
         case 'JO':triangle('r');star('w',18,40,7,7);break
         case 'SD':triangle('g',36);break
         case 'AE':rect('r',0,0,29);break
         case 'KW':shape('k',0,0,30,26,30,54,0,80);break
         case 'TZ':case 'TT':case 'CD':case 'KN':{
            const red=code==='TT',d=red?0:80
            if(!red)shape(code==='KN'?'r':'h',120,80,120,0,0,80)
            stripe(red?'w':'y',0,d,120,80-d,29)
            stripe(code==='CD'?'r':'k',0,d,120,80-d,20)
            if(code==='CD')star('y',21,20,13)
            if(code==='KN'){star('w',40,53,11);star('w',80,27,11)}
            break
         }
         case 'ES':disc('y',34,31,6);shield('r',34,41,'w');break
         case 'PT':disc('y',48,40,17);shield('r',48,40,'w');break
         case 'MX':disc('f',60,39,11);disc('w',60,37,9);star('i',60,36,9,6);break
         case 'SK':case 'RS':case 'SI':shield('r',30,30,'w');break
         case 'DO':
            rect('r',60,0,60,40);rect('b',60,40,60,40)
            rect('w',54,0,12,80);rect('w',0,34,120,12);shield('g',60,40,'r');break
         case 'JM':case 'BI':
            triangle(code==='JM'?'k':'g',60)
            shape(code==='JM'?'k':'g',120,0,60,40,120,80)
            if(code==='BI'){
               shape('r',0,0,60,40,120,0);shape('r',0,80,60,40,120,80)
            }
            for(const y of [0,80])stripe(code==='JM'?'y':'w',0,y,120,80-y,11)
            if(code==='BI'){disc('w',60,40,18);orbit('r',60,40,10,3,6)}
            break
         case 'VE':
            for(let i=0;i<8;i++){
               const ang=(i-3.5)*.348
               star('w',60+18*Math.sin(ang),50-18*Math.cos(ang),3.6)
            }
            break
         case 'CM':case 'BF':star('y');break
         case 'GH':star('k',60,40,14);break
         case 'SN':star('g');break
         case 'MA':star('g',60,40,19);star('r',60,40,10);break
         case 'RW':star('y',98,21,13,24);break
         case 'VN':star('y',60,40,23);break
         case 'SR':star('y',60,40,16);break
         case 'MM':case 'SO':star('w',60,40,24);break
         case 'QA':case 'BH':{
            const n=code==='QA'?9:5
            for(let i=0;i<n;i++)shape('w',29,79*i/n,42,80*(i+.5)/n,29,80*(i+1)/n)
            break
         }
         case 'KE':
            for(let y of [13,67])stripe('w',48,y,72,80-y,2)
            shape('l',60,13,68,39,60,67,52,39);disc('w',60,40,3);break
         case 'AL':
            for(let s of [-1,1])shape('k',60,39,60+4*s,20,60+11*s,20,60+6*s,29,60+17*s,26,
               60+23*s,20,60+21*s,39,60+6*s,47,60+11*s,60,60,56)
            break
         case 'SA':
            for(let i=0;i<13;i++)rect('w',28+i*5,28+(i*3)%6,3,9+i%4)
            rect('w',27,41,66,2);rect('w',38,52,46,3);rect('w',76,50,2,9);break
         case 'MY':
            for(let j=1;j<14;j+=2)rect('w',0,j*80/14,120,80/14)
            rect('n',0,0,59,46);moon('y','n',23,23,15,'y');break
         case 'PH':triangle('w',58);star('y',22,40,15,8);break
         case 'ER':rect('b',0,40,120,40);triangle('r',120);orbit('y',29,40,12,14,3);break
         case 'ET':disc('b',60,40,18);star('y',60,40,15);break
         case 'SY':for(let x of [38,60,82])star('r',x,40,11);break
         case 'BA':
            shape('y',22,0,99,0,99,80)
            for(let j=0;j<9;j++)star('w',10+9*j,9*j,5);break
         case 'TL':triangle('y',64);triangle('k',45);star('w',18,40,11);break
         case 'GY':triangle('w',120);triangle('y',111);triangle('k',62);triangle('r',53);break
         case 'GE':rect('r',54,0,12);rect('r',0,34,120,12)
            for(let x of [28,92])for(let y of [17,63]){
               rect('r',x-2,y-9,4,18);rect('r',x-9,y-2,18,4)
            }
            break
         case 'BY':rect('w',0,0,14);for(let j=0;j<9;j++)star('r',7,j*9,6,4);break
         case 'GT':case 'PY':case 'CY':
            disc('g',60,43,9);disc('w',60,40,9);star('i',60,39,9,6);break
         case 'MK':for(let j=0;j<8;j++){
            const a=j*Math.PI/4
            shape('y',60,40,60+89*Math.cos(a-.135),40+89*Math.sin(a-.135),60+89*Math.cos(a+.135),40+89*Math.sin(a+.135))
         }
         disc('r',60,40,15);disc('y',60,40,11);break
         case 'KZ':rect('y',8,0,4);star('y',65,36,17,24);disc('y',65,36,10);break
         case 'MN':disc('y',19,27,6);rect('y',8,37,22,19);break
         case 'IR':shape('r',51,35,60,39,69,35,66,44,60,49,54,44);break
         case 'UY':
            for(let j=1;j<9;j+=2)rect('b',0,80*j/9,120,80/9)
            rect('w',0,0,44,44);star('y',22,22,18,17);disc('i',22,22,8);break
         case 'PA':
            rect('r',60,0,60,40);rect('b',0,40,60,40)
            star('b',30,20,14);star('r',90,60,14);break
         case 'BJ':rect('g',0,0,45);break
         case 'AG':
            shape('k',0,0,60,80,120,0);star('y',60,29,19,12)
            shape('b',20,27,60,80,100,27);shape('w',31,42,60,80,89,42);break
         case 'CU':
            rect('w',0,16,120,16);rect('w',0,48,120,16)
            triangle('r',59);star('w',20,40,12);break
         case 'DJ':triangle('w',54);star('r',21,40,11);break
         case 'LB':
            shape('g',60,21,72,37,67,37,79,51,41,51,53,37,48,37);rect('g',57,45,6,14);break
         case 'CV':
            rect('w',0,39,120,16);rect('r',0,44,120,6);orbit('y',46,47,18,10,4);break
         case 'MR':disc('y',60,36,19);disc('g',60,31,18);star('y',60,32,9);break
         case 'SC':
            shape('y',0,80,40,0,120,0);shape('r',0,80,80,0,120,0,120,80)
            shape('w',0,80,120,26,120,80);shape('g',0,80,120,52,120,80);break
         case 'ZM':
            rect('r',76,43,15,37);rect('k',91,43,15,37);rect('o',106,43,14,37)
            shape('o',76,18,93,24,114,17,93,34);break
         case 'SZ':disc('k',60,40,13);disc('w',56,40,8);break
         case 'BB':
            rect('k',58,25,4,31);rect('k',50,40,20,4)
            stripe('k',50,42,47,31,3);stripe('k',70,42,73,31,3);break
       }
    }
    for(let i=0;i<flags.length;i++){
       c.save();c.translate(128*(i%8),64*Math.floor(i/8));c.scale(128/120,.8)
       c.beginPath();c.rect(0,0,120,80);c.clip()
       draw(...flags[i].split(':'));c.restore()
       if(i%8===7)yield
    }
  },true)
  let hold=true
  function release(){if(hold)atlas.dispose();hold=false}
  k.onStageCancel?.(release)
  k.phases(function raise(){
     if(m.rinkFlags)return release()
     hold=false
     const cotton=new k.T.MeshStandardMaterial({map:atlas,roughness:.876,side:k.T.DoubleSide})
     cotton.name='Rink • international standards'
     cotton.onBeforeCompile=s=>{
        s.uniforms.rockTime=k.time||{value:0}
        s.vertexShader='uniform float rockTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          float u=(fract(uv.x*8.)-.03125)/.9375;
          float wave=-2.21*rockTime+u*5.713+position.x*.746+position.z*.352;
          transformed.xz+=vec2(-.056,.073)*u*sin(wave);
          transformed.y+=.069*u*sin(wave+.65);
        `)
     }
     cotton.customProgramCacheKey=()=> 'rcInternational1'
     k.night?.wash(cotton,'Rink standards',`
        float side=abs(nxNormal.z*.793+nxNormal.x*.47);
        nxLamp=diffuseColor.rgb*vec3(.86,.947,1.09)*(.132+.172*side);
     `)
     m.rinkFlags=cotton
     k.prepare?.queueTexture?.(atlas)
  })
 }
 function flags(k,a){
   const {R,B,m}=a,{T}=k,seed=k.rng(903)
   const sheet=new T.PlaneGeometry(1,1,8,4),{position:p,uv}=sheet.attributes,base=uv.clone()
   let index=0
   function pole(x,z){
      const i=index++,n=(i*53+7)%128,phase=seed()*6.283
      const h=6.421+Math.sin(i*.931)*.036,w=1.497+seed()*.091,len=1.076+seed()*.045
      R(x,.375,z,x,h,z,.031,0x47423d,6)
      R(x+.046,.778,z-.021,x+.051,h-.054,z-.018,.008,0xc4ad84,4)
      R(x,.254,z,x,.625,z,.071,0x564f42,7)
      B(x,.338,z,.169,.145,.164,0x7f765e)
      B(x,h+.036,z,.082,.082,.082,brass)
      const slack=.334+seed()*.253
      const gust=.154+seed()*.161
      for(let v=0;v<p.count;v++){
        const u=base.getX(v),t=base.getY(v)
        uv.setXY(v,((n%8)+.03125+u*.9375)/8,1-(Math.floor(n/8)+.943-t*.886)/16)
        const fold=phase+u*8.72+t*1.023
        const billow=u*gust*Math.sin(fold)+.061*(1-t)*Math.cos(phase+u*4.2)
        const sag=u*(u*slack+.068*Math.sin(fold)+.084*(1-t))
        p.setXYZ(v,.028+w*u-.142*u*(1-t),len*t-sag,billow)
      }
      sheet.computeVertexNormals()
      k.add(sheet,m.rinkFlags||m.cloth,m.M.makeRotationY(-.721+Math.sin(i*.584)*.191)
         .setPosition(x,h-len-.096,z))
   }
  // Each strip uses the same seeded wave sequence and vertex buffers.
  // Yield between groups before the skaters are committed to this batch.
  for(let j=0;j<24;j+=8)k.phases(function flagEnds(){
   for(let i=j;i<j+8;i++)for(let z of [-25.88,13.858])pole(16.15+1.344*i,z)
  })
  for(let j=0;j<28;j+=7)k.phases(function flagSides(){
   for(let i=j;i<j+7;i++){
    const z=-24.13+i*1.366
    if(Math.abs(z+6.03)<2.9)continue
    for(let x of [15.89,47.66])pole(x,z)
   }
  })
  for(let j=0;j<14;j+=7)k.phases(function flagStreets(){
   for(let i=j;i<j+7;i++)for(let z of [-35.88,24.18])pole(17.6+i*2.18,z)
  })
 }
 // Prometheus is viewed most often from the ice and the Channel
 // Gardens opposite. Its west elevation, with fire on the raised right
 // arm and the head looking down and to the visitor's right, is shown in
 // the city's January 2020 study, page 53. Measurements are in metres.
 function goldLeaf(k){
    const g=new k.T.MeshStandardMaterial({color:0xe1ab4b,metalness:.848,roughness:.169,side:k.T.DoubleSide})
    g.name='Lower Plaza • gilded bronze'
    g.customProgramCacheKey=()=>'prometheus.gilding.1'
    g.onBeforeCompile=s=>{
       k.night?.clock(s)
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 V=normalize(vViewPosition);
          vec3 N=inverseTransformDirection(normal,viewMatrix);
          vec3 R=inverseTransformDirection(reflect(-V,normal),viewMatrix);
          vec3 P=cameraPosition-inverseTransformDirection(vViewPosition,viewMatrix);
          float edge=pow(1.-clamp(abs(dot(normal,V)),0.,1.),3.);
          float az=atan(R.x,R.z);
          float strut=sin(21.*az+sin(35.*R.y)*.29);
          float shadows=.089+.091*smoothstep(-.36,.13,strut);
          float wall=smoothstep(-.18,-.093,R.y)*(1.-smoothstep(.266,.398,R.y));
          float window=1.-smoothstep(.11,.45,abs(fract(10.1*R.y+.032*sin(az*21.))-.5));
          vec3 sky=vec3(.731,.687,.525)*(.583+.281*R.y);
          vec3 ice=vec3(1.034,.841,.48)*(.349-.451*R.y);
          vec3 plaza=vec3(1.,.568,.172)*(shadows+.094*window);
          vec3 scene=mix(ice,sky,smoothstep(-.153,.319,R.y));
          scene=mix(scene,plaza,wall);
          float shine=pow(max(0.,dot(R,normalize(vec3(.794,.41,-.347)))),81.);
          float flash=pow(max(0.,dot(R,normalize(vec3(.553,.351,.766)))),69.);
          float seam=1.-smoothstep(.036,.093,abs(strut));
          float grain=.017*sin(dot(P,vec3(72.41,21.5,43.1)))*sin(P.y*96.2);
          vec3 gold=vec3(1.,.753,.278);
          float gain=.919+.074*N.y+grain;
          #ifdef CITY_LIGHT_CLOCK
            gain*=1.-.265*nxCycle.x;
          #endif
          outgoingLight=outgoingLight*.727+gain*(gold*scene+vec3(1.,.812,.376)*(.107*edge+.168*seam))
             +vec3(1.,.94,.659)*(1.163*shine+.786*flash);
          #include <opaque_fragment>`)
    }
    return g
 }
 function prometheus(k,a,lod){
  const {B,R,m}=a,T=k.T,g=m.promGold??=goldLeaf(k),S=k.sphere
  const shape=new T.SphereGeometry(1,12,8),M=new T.Matrix4(),quat=new T.Quaternion()
  const start=new T.Vector3(),end=new T.Vector3(),scale=new T.Vector3(),axis=new T.Vector3(0,1,0)
  function form(p,q,r,d=r){
   start.set(...p);end.set(...q);const len=start.distanceTo(end)
   const center=start.clone().lerp(end,.5)
   quat.setFromUnitVectors(axis,end.sub(start).normalize())
   k.add(shape,g,M.compose(center,quat,scale.set(r,len*.612,d)))
  }
  // Sweep tapered, locally elliptical sections perpendicular to a
  // continuous spine. The varying shoulder and forearm radii preserve
  // the silhouette on the rink and from above without piling on joints.
  function carve(rows,n=8,mat=g){
    const pos=[],idx=[],v=(r)=>new T.Vector3(...r)
    const Z=new T.Vector3(0,0,1)
    for(let i=0;i<rows.length;i++){
      const [x,y,z,w,h=w]=rows[i]
      const D=v(rows[Math.min(rows.length-1,i+1)]).sub(v(rows[Math.max(0,i-1)])).normalize()
      const X=Z.clone().cross(D).normalize(),Y=D.clone().cross(X).normalize()
      for(let j=0;j<n;j++){
        const t=j*2*Math.PI/n,c=w*Math.cos(t),s=h*Math.sin(t)
        pos.push(x+X.x*c+Y.x*s,y+X.y*c+Y.y*s,z+X.z*c+Y.z*s)
        if(!i)continue
        const p=i*n+j,q=i*n+(j+1)%n
        idx.push(p-n,q-n,p,p,q-n,q)
      }
    }
    const last=(rows.length-1)*n
    for(let j=1;j<n-1;j++)idx.push(0,j+1,j,last,last+j,last+j+1)
    const mesh=new T.BufferGeometry()
    mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    mesh.setIndex(idx);mesh.computeVertexNormals()
    k.add(mesh,mat);mesh.dispose()
  }
  function ribbon(points,r=.036,mat=g){
   for(let j=1;j<points.length;j++)R(...points[j-1],...points[j],r,mat,7)
  }
  k.group(19.58,lower+.049,rinkZ,Math.PI/2,()=>{
   for(let j of [-1,1]){
      k.night?.light(j*3.577,1.602,1.864,0xffca68,.947,'wash')
      k.night?.light(j*1.38,.647,.361,0x96dfff,.568,'wash')
   }
   // Massing, the inclined zodiac and the stepped basin remain legible
   // from the distant streets. No new block or route is introduced.
   const redstone=0x79504a,stone=0xa9a19a
   B(0,2.638,-2.51,16.842,5.264,.183,redstone)
   B(0,5.298,-2.437,16.921,.063,.378,0x543b34)
   B(0,.17,-.107,9.954,.339,4.548,granite)
   B(0,.341,-.218,9.72,.272,4.183,stone)
   B(0,.496,-.383,9.517,.097,3.856,m.pool)
   for(let s of [-1,1]){
      B(s*4.873,.447,-.167,.212,.354,4.11,stone)
      B(s*4.878,.612,-.169,.227,.061,4.173,pale)
      B(s*4.603,.814,-1.882,.713,.921,.534,stone)
   }
   B(0,.206,2.071,9.861,.244,.251,stone)
   B(0,.359,1.812,9.807,.149,.286,pale)
   B(0,.489,1.574,9.608,.137,.239,stone)
   // The mountain is fluted irregularly and splits at its summit.
   carve([[-.056,.516,-.148,1.684,.94],[-.035,.696,-.132,1.69,.932],[-.071,1.119,-.175,1.516,.822],
      [-.169,1.718,-.187,1.137,.676],[-.107,2.411,-.179,.591,.448],[.06,2.83,-.121,.292,.17]],lod?9:16)
   carve([[.998,.539,-.183,.784,.772],[.949,.671,-.169,.749,.735],[1.064,1.992,-.245,.248,.348],
      [1.019,2.279,-.261,.113,.193],[.982,2.337,-.243,.031,.049]],lod?6:11)
   const slope=.535
   // A broad, oblique zodiac band rather than a vertical halo. The
   // outer lips are proud of the relief, with all stars on the same axis.
   const hoop=new T.LatheGeometry([[1.932,-.209],[2.017,-.209],[2.042,-.186],[2.042,-.145],[2.009,-.127],
       [2.009,.139],[2.041,.151],[2.041,.188],[2.015,.211],[1.949,.211],[1.928,.176],[1.932,-.209]]
       .map(([r,h])=>new T.Vector2(r,h)),lod?32:72)
   k.add(hoop,g,M.makeRotationX(slope).setPosition(0,2.289,-.237))
   if(lod){
      form([.028,3.22,.137],[1.612,4.338,.225],.357)
      S(1.808,4.654,.247,.341,.42,.317,g)
      form([1.279,4.091,0],[3.234,4.189,-.127],.141)
      form([.441,3.296,.216],[-2.239,3.517,.47],.219)
      form([.381,3.134,.009],[.332,2.256,.153],.236)
      form([.372,2.228,.136],[-.803,2.265,.376],.163)
      return
   }
   k.phases(function westInscription(){
      a.plane(0,2.638,-2.401,16.824,5.221,m.legend,.004,.004,.996,.495)
      // Raised evergreen boxes built flat against the inscription. Their
      // gold lips stop inside the retaining wall's existing hit profile.
      const leaves=window.CityBotanical?.(k,{name:'Prometheus Court',seed:1687,fine:false})
      const arr=k.frame().elements,yaw=Math.atan2(arr[8],arr[10])
      for(let s of [-1,1]){
         B(s*8.389,2.622,-2.247,.099,5.174,.054,0x69433a)
         B(s*6.89,.939,-2.302,2.878,1.822,.172,granite)
         B(s*6.89,.957,-2.229,2.846,1.757,.094,0x94816d)
         B(s*6.89,1.96,-2.304,2.878,.361,.264,brass)
         B(s*6.89,2.131,-2.307,2.916,.059,.279,g)
         B(s*6.89,1.791,-2.293,2.903,.054,.251,bronze)
         for(let q=0;q<4;q++){
            const h=1.794+.357*Math.sin(q*1.746+s*.52),x=s*(5.806+q*.716)
            profileTree(x,2.113,-2.292,h)
         }
         function profileTree(x,y,z,h){
            const foliage=0x243822
            carve([[x,y,z,.337,.106],[x,y+.46*h,z,.379,.11],
               [x,y+.78*h,z,.216,.086],[x+.012,y+.977*h,z,.041,.032]],7,foliage)
            if(leaves){
               leaves.add('laurel',x,y,z,.832,h*.811,0xceb345,{aspect:.274,yaw})
               leaves.add('laurel',x,y+h*.488,z,.537,h*.527,0xceb345,{aspect:.388,yaw})
            }
         }
         B(s*4.414,1.279,-2.202,.714,1.622,.189,granite)
         B(s*4.416,2.111,-2.101,.782,.137,.371,stone)
         for(let j=0;j<5;j++)B(s*4.412,.743+j*.224,-2.068,.662,.042,.148,bronze)
      }
      leaves?.flush()
   },function zodiac(){
      const co=Math.cos(slope),si=Math.sin(slope)
      const belt=(angle,h,r)=>[r*Math.sin(angle),2.289+h*co-r*si*Math.cos(angle),-.237+h*si+r*co*Math.cos(angle)]
      const symbols=[
         [-2,0,-3,2,-2,3,0,2,0,-3,0,2,2,3,3,2,2,0],
         [-3,3,-2,2,0,1,2,2,3,3,2,2,0,1,-2,0,-2,-2,0,-3,2,-2,2,0,0,1],
         [-3,3,-1,2,-1,-2,-3,-3,-1,-2,1,-2,3,-3,1,-2,1,2,3,3,1,2,-1,2],
         [-3,-1,-2,1,1,2,3,2,1,2,0,1,1,0,2,1,1,2],
         [-2,-2,-3,0,-1,1,0,0,-1,2,0,3,2,2,1,-1,2,-2,3,-1],
         [-3,2,-2,1,-2,-1,-2,1,-1,2,0,1,0,-1,0,1,1,2,2,1,2,-2,3,-3],
         [-3,-2,3,-2,3,0,1,0,2,2,0,3,-2,2,-1,0,-3,0],
         [-3,2,-2,1,-2,-2,-2,1,-1,2,0,1,0,-2,0,1,1,2,2,1,2,-2,3,-1],
         [-3,-3,3,3,1,3,3,3,3,1,3,3,-1,-1,-2,1,0,-2],
         [-3,2,-2,2,-1,-2,0,2,1,2,2,1,2,-2,0,-3,-1,-2,1,0,3,0,3,-1,1,-2],
         [-3,1,-2,2,0,1,1,2,3,1,3,-1,1,0,0,-1,-2,0,-3,-1],
         [-2,3,-1,1,-1,-1,-2,-3,-1,-1,-1,0,1,0,1,-1,2,-3,1,-1,1,1,2,3]]
      for(let i=0;i<12;i++){
         const t=Math.PI*i/6,sign=symbols[i]
         for(let j=2;j<sign.length;j+=2)
            ribbon([belt(t+sign[j-2]*.034,sign[j-1]*.043,2.043),belt(t+sign[j]*.034,sign[j+1]*.043,2.043)],.027)
         const u=t+Math.PI/12
         for(let j=0;j<3;j++){
            const dx=.048*Math.cos(j*Math.PI/3),dy=.108*Math.sin(j*Math.PI/3)
            ribbon([belt(u-dx,-dy,2.033),belt(u+dx,dy,2.033)],.019)
         }
      }
   },function bearer(){
      // Pose is built along the weight-bearing diagonals. The near knee
      // points left and the other shin folds behind the pleated scarf.
      carve([[.051,3.139,-.013,.183],[.208,3.298,.016,.471,.436],[.513,3.487,.106,.395,.381],
         [.789,3.704,.162,.339,.316],[.968,3.857,.188,.391,.344],[1.128,4.066,.134,.475,.367],
         [1.287,4.187,.107,.516,.359],[1.417,4.284,.073,.48,.304],[1.509,4.327,.096,.32,.269],
         [1.645,4.389,.118,.192,.182],[1.738,4.491,.132,.16,.151]],17)
      form([1.015,4.398,.323],[1.336,4.126,.422],.16,.11)
      form([1.222,4.047,.414],[1.565,4.094,.299],.118,.137)
      form([.787,3.781,.424],[1.022,4.071,.425],.071,.102)
      form([.917,3.647,.408],[1.199,3.907,.419],.081,.103)
      carve([[.428,3.46,.111,.231],[.224,3.387,.214,.344,.333],[-.043,3.365,.348,.324,.316],
         [-.492,3.302,.433,.264,.281],[-.761,3.282,.481,.194,.227],[-.916,3.291,.509,.171,.215],
         [-1.057,3.361,.536,.163,.176],[-1.316,3.457,.558,.186,.175],[-1.603,3.539,.566,.166,.149],
         [-2.007,3.596,.551,.099,.099],[-2.142,3.614,.564,.096],[-2.269,3.62,.589,.121,.137],
         [-2.34,3.651,.592,.081,.125]],13)
      carve([[.278,3.326,-.115,.208],[.36,3.109,-.041,.346,.289],[.402,2.764,.062,.292,.267],
         [.412,2.427,.074,.231,.234],[.392,2.266,.088,.191,.221],[.298,2.154,.123,.168,.188],
         [.107,2.163,.136,.168],[-.226,2.191,.174,.181],[-.523,2.239,.199,.127],
         [-.661,2.226,.213,.093],[-.784,2.221,.221,.103]],13)
      carve([[-.799,2.347,.214,.109],[-.776,2.245,.21,.136],[-.719,2.069,.244,.11],
         [-.723,1.967,.254,.139],[-.68,1.799,.266,.071,.106]],11)
      for(let i=0;i<5;i++){
         const z=.47+.054*i
         form([-2.299,3.625,z],[-2.418+.004*i,3.675+.009*i,z],.033)
         form([-.736+i*.036,1.872,.251],[-.762+i*.048,1.768+.012*i,.294],.034)
      }
      // The elbow doubles back to bear the flame. The leading hand is
      // open and nearly horizontal, with the farther palm turned down.
      carve([[1.335,4.321,.098,.156],[1.161,4.429,.124,.251],[.953,4.49,.199,.204],[.702,4.467,.292,.164],
         [.493,4.443,.337,.123],[.378,4.466,.368,.114],[.46,4.579,.438,.122],
         [.59,4.706,.486,.141],[.737,4.847,.524,.108],[.886,4.996,.557,.082],
         [.921,5.112,.543,.124],[.916,5.219,.562,.117],[.928,5.265,.561,.071]],12)
      carve([[1.41,4.136,-.046,.147],[1.597,4.094,-.097,.226],[1.819,4.009,-.107,.172],
         [2.001,3.953,-.093,.161],[2.129,3.92,-.088,.143],[2.231,3.93,-.06,.126],
         [2.482,3.981,-.029,.144],[2.732,4.039,-.004,.111],[2.923,4.079,.046,.083],
         [3.027,4.133,.049,.113],[3.118,4.218,.076,.096],[3.176,4.259,.061,.071]],12)
      for(let i=0;i<4;i++){
         const h=i*.043
         carve([[3.083,4.109+h,.059,.034],[3.193,4.178+h,.063,.031],
            [3.277,4.194+h,.061,.029],[3.352-i*.008,4.202+h,.052,.019]],6)
         carve([[.816+i*.056,5.134,.586,.042],[.804+i*.063,5.241,.646,.037],
            [.819+i*.057,5.331,.635,.03],[.814+i*.063,5.347,.583,.021]],6)
      }
      form([3.009,4.121,.118],[3.211,4.123,.172],.035)
      form([.976,5.104,.61],[.886,5.263,.661],.037)
      for(let i=0;i<7;i++){
         const x=.772+i*.057,z=.544+.067*Math.sin(i*1.72),h=.298+.08*Math.cos(i*2.34)
         carve([[x,5.183,z,.032],[x-.003,5.323,z,.094],[x-.011,5.379,z,.081],
            [x-.112,5.373+h*.41,z,.053],[x-.219,5.303+h*.67,z+.053,.038],
            [x-.264,5.306+h,z+.039,.005]],7)
      }
   },function features(){
      // The chin tilts forward. Sweep the locks off the forehead, in the
      // same direction as the scarf, with a continuous neck behind it.
      const point=(x,y,z)=>[1.82+x*.908+y*.396+.041*z,4.689-x*.409+y*.883-z*.188,.246+y*.214+z*.969]
      const sweep=(rows,n=8)=>carve(rows.map(([x,y,z,...a])=>[...point(x,y,z),...a]),n)
      sweep([[0,-.378,.162,.097,.116],[0,-.308,.145,.194,.173],[0,-.221,.084,.245,.225],
        [0,-.087,.045,.286,.274],[0,.022,.016,.298,.294],[0,.121,-.011,.301,.312],
        [0,.207,-.017,.277,.285],[0,.274,-.011,.194,.208],[0,.309,-.013,.041,.056]],16)
      sweep([[0,.062,.298,.036],[-.012,.007,.324,.029],[-.011,-.115,.365,.054],
        [-.024,-.144,.337,.052],[0,-.163,.298,.021]],8)
      for(let s of [-1,1]){
         sweep([[s*.024,.014,.313,.023],[s*.108,.033,.289,.039],[s*.178,.046,.251,.031],
            [s*.224,.048,.202,.01]])
         form(point(s*.038,-.035,.309),point(s*.165,-.01,.264),.019,.025)
         form(point(s*.258,-.128,.006),point(s*.305,.007,.012),.062,.046)
         form(point(s*.194,-.064,.237),point(s*.128,-.177,.26),.047,.043)
         for(let j=0;j<7;j++){
            const t=j/6,x=.018+.235*t
            sweep([[s*x,.127-.061*t,.29-.134*t*t,.014],[s*(x+.02),.218-.099*t,.257-.089*t*t,.059],
              [s*(x+.058),.312-.161*t,.123-.072*t,.069],[s*(x+.046),.341-.199*t,-.068,.056],
              [s*(x+.004),.254-.274*t,-.221+.103*t,.039],[s*(x-.031),.153-.255*t,-.273+.076*t,.012]],7)
         }
      }
      form(point(-.084,-.207,.308),point(.062,-.204,.304),.017,.026)
      form(point(-.067,-.233,.305),point(.047,-.232,.302),.017,.019)
   },function mantles(){
      // Broad rippled ribbons with a returning hem and curled ends. Use
      // a single continuous surface per scarf so the folds catch daylight
      // all the way from the hip to the loose ends.
      function drape(x0,y0,z0,width,reach,top){
         const xyz=[],index=[],rows=22,cuts=20
         for(let i=0;i<=rows;i++)for(let j=0;j<=cuts;j++){
            const t=i/rows,f=j/cuts-.5,free=t*t*t,a=f*9.09+.317
            const x=x0-reach*t+.097*Math.sin(t*3.67)+.186*free*Math.cos(a)
            const y=y0+Math.sin(t*5.775)*.129-.127*t+f*width*(1.-.57*free)
               +free*.19*Math.sin(a)+(top?.251*t*t:.142*Math.sin(3.4*t))
            const z=z0+.241*Math.sin(t*3.621)+.036*Math.cos(28.*f)+.056*Math.cos(a)
               +free*(.178*Math.cos(a)-.199*Math.sin(a))
            xyz.push(x,y,z)
            const q=xyz.length/3-1
            if(i&&j)index.push(q-cuts-2,q-cuts-1,q,q,q-1,q-cuts-2)
         }
         const geom=new T.BufferGeometry()
         geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geom.setIndex(index)
         geom.computeVertexNormals();k.add(geom,g);geom.dispose()
      }
      drape(.667,3.878,.082,.232,1.731,true)
      drape(.611,2.971,.457,.386,2.794,false)
      carve([[.442,3.741,.295,.043],[.581,3.612,.447,.057],[.648,3.471,.449,.053],[.688,3.31,.346,.04]],8)
   },function cascades(){
      // Water spills over the lower two nosings. Wind and the small
      // trajectories break up the edge, leaving the lettering unobscured.
      const rnd=k.rng(30215)
      for(let i=0;i<52;i++){
         const x=(i-25.5)*.152,height=.41+rnd()*.354
         R(x,.527,1.277,x,.577,1.277,.022,0x4e4940,5)
         if(i%3===1)continue
         const arc=[]
         for(let j=0;j<=5;j++){
            const u=j/5
            arc.push([x+.025*u,.552+height*3.782*u*(1.-u),-1.47+u*.331])
         }
         ribbon(arc,.014+rnd()*.013,m.spray)
      }
      for(let s of [-1,1])for(let i=0;i<4;i++){
         const arc=[]
         for(let j=0;j<=9;j++){
            const t=j/9
            arc.push([s*(4.393-i*.18-.872*t),1.279+1.299*t-2.011*t*t,-1.741+t*2.691])
         }
         ribbon(arc,.021,m.spray)
      }
      // Use the same animated water material as the Channel Gardens.
      for(let i=0;i<55;i++){
         const x=-4.589+i*.17
         const v=20+rnd(),p=a.m.g,uv=p.attributes.uv
         uv.setXY(0,v+.572,1);uv.setXY(1,v,1);uv.setXY(2,v+.572,0);uv.setXY(3,v,0)
         M.makeRotationZ(Math.PI/2);M.scale(scale.set(.327,.19+rnd()*.063,1))
         k.add(p,m.spray,M.setPosition(x,.391,1.764+rnd()*.048))
         if(i%3===1)S(x,.535,-1.406,.127,.045,.161,m.spray)
      }
   })
  })
 }
 const planterRows=Array.from({length:6},(_,i)=>57.56+i*9.356)
 // Early skating season. A flat terrain cut is framed by the actual
 // pavilions. Both descend from a common east belvedere to a walkable ring.
 const lower=-3.958,upper=.302,rinkX=31.52,rinkZ=-6.03
 const deckW=16.98,deckE=46.67,deckN=-25.94,deckS=13.88
 const treads=25,step=.316,landing=1.202,start=1.89,finish=start+treads*step+landing
 const deckHeight=i=>upper-(upper-lower)*i/treads
 const depthAt=i=>start+i*step+(i>12?landing:0)
 function descent(z){
   const t=Math.abs(z-rinkZ)-start
   if(t<=0)return upper
   const n=t<=12*step?t:t<=12*step+landing?12*step:t-landing
   return deckHeight(Math.min(treads,Math.ceil(n/step-1e-5)))
 }
 const iceW=8.992,iceL=18.59,iceR=3.32
 function edge(x,z){
   const dx=Math.abs(x-rinkX)-(iceW-iceR),dz=Math.abs(z-rinkZ)-(iceL-iceR)
   return Math.hypot(Math.max(0,dx),Math.max(0,dz))+Math.min(Math.max(dx,dz),0)-iceR
 }
 function frozen(k,a,b){
   const cf=Math.cos(b.ry).toFixed(7),sf=Math.sin(b.ry).toFixed(7)
   const {T}=k,{m}=a
   if(m.dash)return
   // Keep each CPU canvas private until all its strokes are complete.
   // A cancelled build can reuse completed pages from earlier phases.
   function paint(key,w,h,draw,publish){
     if(m[key])return
     const texture=k.tex(w,h,draw,true)
     let held=true
     function discard(){if(held)texture.dispose();held=false}
     k.onStageCancel?.(discard)
     k.phases(function finishPage(){
        if(m[key])return discard()
        publish(texture)
        held=false
        k.prepare?.queueTexture?.(texture)
     })
   }
   k.phases(function rinkSurface(){
     paint('ice',512,1024,c=>{
        const r=k.rng(19361225)
        const g=c.createLinearGradient(0,0,0,1024)
        g.addColorStop(0,'#91a6b4');g.addColorStop(.33,'#b3c1cb');g.addColorStop(.68,'#adbfc9');g.addColorStop(1,'#889ead')
        c.fillStyle=g;c.fillRect(0,0,512,1024)
        c.textAlign='center';c.save();c.translate(256,512);c.rotate(-Math.PI/2)
        c.fillStyle='#46637e77';c.font='bold 34px Georgia';c.fillText('T H E   R I N K',0,0)
        c.font='bold 12px Arial';c.fillText('R O C K E F E L L E R   C E N T E R',0,23)
        c.restore()
        // The long paired cuts follow the public circuit. Shorter turns
        // cross both lanes and break up the more polished centre patch.
        const count=k.eco?724:1290
        for(let i=0;i<count;i+=144)k.phases(function bladeTracks(){
          for(let j=i;j<Math.min(count,i+144);j++){
             const t=r()*6.283
             let x,y,rx,ry,tilt,end
             if(j%3===0){
               rx=112+r()*117;ry=221+rx*1.032
               x=238+r()*36;y=485+r()*54;tilt=(r()-.5)*.192;end=t+.033+r()*.341
             }else{
               x=r()*512;y=r()*1024;rx=ry=22+r()*169;tilt=0;end=t+.094+r()*.895
             }
             c.beginPath();c.ellipse(x,y,rx,ry,tilt,t,end)
             c.strokeStyle=j%4===0?'#3d657556':'#f6ffff7a'
             c.lineWidth=.39+r()*.79;c.stroke()
             if(j%5===0){
               c.beginPath();c.ellipse(x,y,rx+2.73,ry+2.73,tilt,t,end)
               c.strokeStyle='#e4ffff46';c.lineWidth=1.29;c.stroke()
             }
          }
        })
        k.phases(function iceStripes(){
          for(let i=0;i<21;i++){
            c.fillStyle=i%2?'#5b7a920d':'#ffffff11';c.fillRect(i*25,0,24,1024)
            c.fillStyle='#e4faff33';c.fillRect(i*25,0,1,1024)
          }
          for(const y of [249,775])for(let i=0;i<188;i++){
            c.fillStyle=i%3?'#f2ffff9b':'#46627764'
            c.fillRect(511-95*r()*r(),y+48*(r()-r()),.63+r()*.91,.7+r()*1.97)
          }
        })
        // Store fine gouges in the same texture's unused alpha channel.
        // A second UV scale separates those marks from lettering and
        // long strokes without allocating a second texture or canvas.
        for(let n=0;n<(k.eco?3:5);n++)k.phases(function cutCrystal(){
          c.save();c.globalCompositeOperation='destination-out'
          for(let i=0;i<166;i++){
            const x=r()*512,y=r()*1024,t=6.283*r(),R=r()*213+17,w=.126+r()*.916
            c.beginPath();c.arc(x,y,R,t,t+w)
            c.strokeStyle=i%3?'#000000b3':'#0000007a';c.lineWidth=.45+r()*1.37;c.stroke()
            if(i%4===0){
              c.beginPath();c.arc(x,y,R+2.6,t,t+w*.9)
              c.lineWidth=.5;c.stroke()
            }
          }
          c.restore()
        })
     },ice=>{
       ice.wrapS=ice.wrapT=T.RepeatWrapping
       m.ice=new T.MeshStandardMaterial({map:ice,roughness:.267,metalness:.057})
       m.ice.onBeforeCompile=s=>{
          k.night?.clock(s)
         s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          // Reflect the four nearest faces in a lightly resurfaced sheet.
          // Use rink UVs as a local metric frame so the west gilding moves
          // with the observer instead of being painted into the ice.
          vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          vec2 ray=vec2(dot(r.xz,vec2(${cf},-${sf})),dot(r.xz,vec2(${sf},${cf})));
          vec2 floorPos=(vMapUv-.5)*vec2(17.984,-37.18);
          vec2 rcRim=abs(floorPos)-vec2(5.672,15.27);
          float rcWall=length(max(rcRim,0.))+min(max(rcRim.x,rcRim.y),0.);
          float rcEtch=1.-texture2D(map,vMapUv*vec2(3.71,3.03)+vec2(.17,.41)).a;
          float rcFrost=clamp(.62*(1.-diffuseColor.a)+rcEtch*1.27,0.,1.);
          float rcShavings=smoothstep(2.81,3.326,rcWall+.19*rcFrost);
          diffuseColor.a=1.;
          vec2 border=mix(vec2(-14.19,-19.79),vec2(11.178,19.79),step(vec2(0.),ray));
          vec2 travel=abs(border-floorPos)/max(abs(ray),vec2(.0001));
          float d=min(travel.x,travel.y);
          vec2 hit=floorPos+ray*d;
          float spread=clamp(d*.055,.13,1.);
          float cut=dot(diffuseColor.rgb,vec3(.25,.58,.17))-.494+.253*rcFrost;
          hit.x+=cut*spread*.94;
          hit.y+=cut*spread*1.48;
          float height=clamp(r.y*d+cut*spread*2.46,0.,19.);
          float gate=step(travel.x,travel.y);
          float frontSide=gate*step(ray.x,0.);
          float u=mix(hit.x,hit.y,gate);
          float posts=smoothstep(.278,.486,abs(fract(u*.806)-.5));
          float entryBoost=step(0.,floorPos.y)*.066+.088;
          vec3 bay=mix(vec3(.267,.239,.212),vec3(.091,.125,.142),gate);
          bay*=1.14-.416*posts;
          bay+=entryBoost*vec3(1.,.78,.39)*smoothstep(1.62,2.11,height);
          vec3 floorMirror=mix(bay,vec3(.371,.347,.293),smoothstep(2.64,3.23,height));
          float bronzeFace=frontSide*(1.-smoothstep(7.95,8.68,abs(u)));
          floorMirror=mix(floorMirror,vec3(.164,.086,.066),bronzeFace);
          float hoop=1.-smoothstep(.46,.976,abs(length(vec2(u,(height-2.18)*1.241))-1.956));
          float arms=exp2(-pow(abs(height-3.774+u*.18),2.)*2.39)*(1.-smoothstep(2.4,4.2,abs(u)));
          float glint=frontSide*max(arms,hoop*.76);
          floorMirror+=glint*vec3(.998,.547,.119);
          float foliage=(1.-gate)*smoothstep(3.61,4.151,height);
          floorMirror=mix(floorMirror,vec3(.108,.143,.081),foliage);
          vec2 mesh=abs(fract(vec2(u*.319,height*.288))-.5);
          float upper=smoothstep(.186,.415,max(mesh.x,mesh.y));
          vec3 tower=mix(vec3(.107,.154,.205),vec3(.342,.301,.272),upper);
          floorMirror=mix(floorMirror,tower,smoothstep(4.65,6.,height));
          // The claret cap and a narrow vertical seam in each glass pane
          // sit in front of the dining room and the west gilt reflection.
          vec2 rcReach=(vec2(8.992,18.59)-sign(ray)*floorPos)/max(abs(ray),vec2(.0001));
          float rcDistance=min(rcReach.x,rcReach.y);
          float rcBar=r.y*rcDistance+.289*cut;
          float rcCap=1.-smoothstep(.038,.158,abs(rcBar-1.008));
          float rcPost=1.-smoothstep(.019,.083,abs(fract(u/1.86)-.5));
          floorMirror=mix(floorMirror,vec3(.312,.386,.43),rcPost*.38*(1.-smoothstep(.86,1.08,rcBar)));
          floorMirror=mix(floorMirror,vec3(.284,.075,.054),rcCap*.63);
          float up=pow(clamp(1.-dot(normalize(vViewPosition),normal),0.,1.),1.86);
          float rcGlaze=(.087+up*.463)*(1.-.477*rcFrost)*(1.-.69*rcShavings);
          outgoingLight*=vec3(.891,.982,1.064)*(1.+.356*rcFrost+.31*rcShavings);
          outgoingLight=mix(outgoingLight,floorMirror,rcGlaze);
          #ifdef CITY_LIGHT_CLOCK
            // Paired pools across the ice, with reflection from the
            // gilded figure along the short western edge.
            vec2 q=abs(vMapUv-.5);
            vec2 delta=q-vec2(.232,.256);
            float spill=exp2(-dot(delta*delta,vec2(29.,46.)));
            float gold=exp2(-44.*q.y*q.y-11.*vMapUv.x);
            vec3 lamps=vec3(.714,.922,1.069)*(.143+.197*spill)+vec3(.69,.419,.162)*gold;
            outgoingLight+=lamps*diffuseColor.rgb*nxCycle.x;
          #endif
          #include <opaque_fragment>`)
       }
       m.ice.customProgramCacheKey=()=> 'lowerIce2'
     })
   },function greenRoof(){
     paint('sedum',384,128,c=>{
        const r=k.rng(2709)
        c.fillStyle='#536340';c.fillRect(0,0,384,128)
        for(let i=0;i<4300;i+=1075)k.phases(function sedumTexture(){
         for(let j=i;j<i+1075;j++){
          c.fillStyle=['#26392154','#afad7454','#67774640','#151d1648'][j%4]
          c.fillRect(r()*384,r()*128,.6+r()*7.4,.65+r()*6.7)
         }
        })
        k.phases(function plantStrips(){
          for(let y of [13,112]){
            c.fillStyle='#2a321a';c.fillRect(2,y,380,2)
            c.fillStyle='#848061';c.fillRect(4,y-1,376,1)
          }
        })
     },canopy=>{
       m.sedum=new T.MeshStandardMaterial({map:canopy,roughness:.88})
     })
   },function rinkLettering(){
     paint('legend',1024,512,c=>{
       const rand=k.rng(1950)
       c.textAlign='center'
       const words=['T H E    R I N K','S K A T E    R E N T A L','THE CONCOURSE','ROCKEFELLER CENTER',
         'J U P I T E R','N A R O','5 0   S T R E E T','4 9   S T R E E T']
       for(let i=0;i<8;i++){
         const x=i%2*512,y=Math.floor(i/2)*64
         if(i===2||i===3){
            c.font='bold 41px Arial'
            c.fillStyle='#b9ae98';c.fillText(words[i],x+256,y+49,491)
            c.fillStyle='#211d18';c.fillText(words[i],x+256,y+47,491)
            continue
         }
         c.fillStyle=i===4?'#863a2b':i===5?'#3a4645':'#1f292b';c.fillRect(x,y,512,64)
         c.fillStyle='#ebd7a4';c.font=i===0?'bold 38px Georgia':i===4?'33px Georgia':'bold 26px Arial'
         c.fillText(words[i],x+256,y+42,467)
         c.fillRect(x+12,y+5,487,1);c.fillRect(x+12,y+59,487,1)
       }
       // Long incised lines along the upper edge of the granite. The
       // center remains free of lettering where the statue crosses it.
       const dusk=c.createLinearGradient(0,256,0,512)
       dusk.addColorStop(0,'#865952');dusk.addColorStop(.28,'#74483e')
       dusk.addColorStop(.74,'#663d33');dusk.addColorStop(1,'#3f2a24')
       c.fillStyle=dusk;c.fillRect(0,256,1024,256)
       for(let x=0;x<1024;x+=128)for(let y of [256,292,374,456]){
          const h=y===256?36:82
          c.fillStyle='#391d1838';c.fillRect(x,y,128,1.27);c.fillRect(x,y,1.14,h)
          c.fillStyle=rand()>.5?'#fcddc00c':'#1e131114'
          c.fillRect(x+1,y+1,127,h-1)
       }
       for(let j=0;j<7800;j+=1300)k.phases(function reliefGrain(){
          for(let i=j;i<j+1300;i++){
             c.fillStyle=i%2?'#d3b6a02d':'#22101037'
             c.fillRect(rand()*1024,256+rand()*256,rand()*2.3,rand()*1.9)
          }
       })
       k.phases(function dedication(){
          function line(s,y){
             c.font='13px Arial'
             for(let i=0;i<s.length;i++){
                const x=512+795*((i+.5)/s.length-.5)
                c.fillStyle='#4c2c22';c.fillText(s[i],x+1,y+1)
                c.fillStyle='#e7c793';c.fillText(s[i],x,y)
             }
          }
          line('PROMETHEUS, TEACHER IN EVERY ART, BROUGHT THE FIRE',273)
          line('THAT HATH PROVED TO MORTALS A MEANS TO MIGHTY ENDS',289)
       })
     },sheet=>{
       sheet.anisotropy=k.eco?2:8
       m.legend=new T.MeshStandardMaterial({map:sheet,alphaTest:.26,roughness:.49,emissive:0x261908,emissiveIntensity:.284})
       m.dash=new T.MeshStandardMaterial({color:0x9dc9db,roughness:.11,metalness:.14,opacity:.204,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
     })
   })
 }
 // The optional playable route queries these same lanes in plaza space.
 // Pass k.time.value (seconds) and reuse one result object per visitor.
 const skaterHeight=[1.013,.941,1.064,.973,1.034,.969,.905,1.079,.983,.949,1.021]
 const skaterCount=eco=>eco?6:skaterHeight.length
 const lanePhase=j=>Math.fround((Math.floor(j/3)+(j%3)*.26+.035*Math.sin(j*7))*Math.PI/2)
 function skater(j,seconds,out){
   const lane=j%3,F=Math.fround
   const phase=F(lanePhase(j)+F(F(seconds)*F(F(.158)+F(.031)*lane)))
   const tau=F(2*Math.PI),a=phase-F(tau*Math.floor(phase/tau))
   const W=4.83+1.42*lane,L=12.61+1.91*lane,c=Math.cos(a),s=Math.sin(a)
   const dx=-W*s,dz=L*c,d=Math.sqrt(dx*dx+dz*dz)
   out.x=rinkX+W*c;out.z=rinkZ+L*s
   out.fx=dx/d;out.fz=dz/d;out.r=.37*skaterHeight[j]
   return out
 }
 // Both existing passes use the same track, cadence and boot sockets.
 // Roles 0/1 are trouser legs, 2/3 boots, 4/5 sleeves, 6/7 gloves,
 // 8 the torso and 9 the head. The fractional part stores body scale.
 const rinkMotion=`
   void rockLap(vec2 attr,float clock,out vec2 center,out mat2 heading,
                out vec2 beat,out float arc,out float drive,out float role,out float height){
     float lane=floor(attr.y),part=fract(attr.y)*16.;
     role=floor(part);
     height=fract(part)+.65;
     float t=mod(attr.x+clock*(.158+.031*lane),6.2831853);
     vec2 sweep=vec2(cos(t),sin(t)),radii=vec2(4.83,12.61)+lane*vec2(1.42,1.91);
     center=radii*sweep;
     vec2 f=normalize(radii*vec2(-sweep.y,sweep.x));
     heading=mat2(f.y,-f.x,f.x,f.y);
     // Integer cycles per lap keep the limb phase continuous across zero.
     // On the slower, tighter turns the free foot recovers close to the boot.
     float cycle=t*(19.+2.*lane)+4.08*sweep.x*sweep.y+attr.x*5.14;
     beat=vec2(sin(cycle),cos(cycle));
     arc=sweep.y*sweep.y;
     drive=(1.-.37*arc)*(.917+.083*cos(7.*attr.x));
     arc*=arc;
   }
   vec3 rockShoe(vec2 beat,float side,float drive,out mat2 yaw,out mat2 tip){
     float shift=side*beat.x;
     float press=drive*smoothstep(-.14,.92,shift);
     float lift=max(0.,-side*beat.y)*smoothstep(-.57,.51,shift)*drive;
     vec2 turn=normalize(vec2(1.,side*(.065+.357*press-.169*lift)));
     yaw=mat2(turn.x,-turn.y,turn.y,turn.x);
     vec2 pitch=normalize(vec2(1.,.352*lift));
     tip=mat2(pitch.x,pitch.y,-pitch.y,pitch.x);
     return vec3(side*(.096+.215*press+.022*lift),
                 .001+.135*lift,.039-.313*press-.092*lift);
   }
   void rockBalance(vec2 beat,float arc,float drive,out vec3 pelvis,out mat3 core){
     float load=beat.x*drive;
     pelvis=vec3(-.078*load-.024*arc,.832-.041*load*load,-.043);
     float lean=-.063*load-.091*arc;
     float twist=.085*load,pitch=.021+.036*drive;
     core=mat3(1.,-lean,-twist,lean,1.,pitch,twist,-pitch,1.);
   }
   void rockLeg(vec3 foot,mat2 yaw,mat2 tip,float side,vec3 pelvis,out vec3 ankle,out vec3 knee,out vec3 hip){
     ankle=vec3(0.,.163,-.021);
     ankle.yz=tip*ankle.yz;
     ankle.xz=yaw*ankle.xz;
     ankle+=foot;
     hip=pelvis+vec3(side*.097,0.,0.);
     // Solve the knee in a turned-out plane. Both links keep their
     // length through the recovery stroke, including in the shadow.
     vec3 span=hip-ankle;
     float l2=dot(span,span),along=.5-.028872/l2;
     vec3 front=vec3(side*.14,0.,1.);
     vec3 outward=normalize(front-span*(dot(front,span)/l2));
     knee=ankle+span*along+outward*sqrt(max(.001,.133225-l2*along*along));
   }
   void rockArm(vec2 beat,float side,float drive,float phase,vec3 pelvis,mat3 core,
                out vec3 wrist,out vec3 elbow,out vec3 shoulder){
     float guard=.47+.41*cos(phase*6.41);
     float reach=side*drive*dot(beat,vec2(.785,-.392));
     shoulder=pelvis+core*vec3(side*.192,.452,.117);
     vec3 upper=normalize(vec3(side*(.364+.591*guard),-.954+.218*guard,.623*reach-.117));
     vec3 lower=normalize(vec3(side*(.067+.411*guard),-.801+.583*guard+.211*reach,.671+.553*reach));
     elbow=shoulder+upper*.294;
     wrist=elbow+lower*.257;
   }
 `
 // All skaters share one batch. Bend continuous sleeves and trousers
 // around their joints, keeping the wrist and ankle sockets locked to
 // the corresponding gloves and skates. No per-frame CPU skinning.
 function skaters(k,b,m){
   const T=k.T
   if(!m.skating){
     m.skating=new T.MeshStandardMaterial({roughness:.87,vertexColors:true})
     m.skating.onBeforeCompile=s=>{
        s.uniforms.rockClock=k.time||{value:0}
        s.vertexShader='uniform float rockClock;\n'+rinkMotion+s.vertexShader
          .replace('#include <beginnormal_vertex>',`
            #include <beginnormal_vertex>
            vec2 onTrack,rcBeat;
            mat2 rotateTrack;
            float rcArc,rcDrive,rcPart,rcHeight;
            rockLap(uv,rockClock,onTrack,rotateTrack,rcBeat,rcArc,rcDrive,rcPart,rcHeight);
            float rcSide=mod(rcPart,2.)*2.-1.;
            vec3 rcPoint=position;
            vec3 rcPelvis;
            mat3 rcCore;
            rockBalance(rcBeat,rcArc,rcDrive,rcPelvis,rcCore);
            if(rcPart<8.){
              vec3 rcBase,rcJoint,rcTop;
              if(rcPart<4.){
                mat2 shoeYaw,shoePitch;
                vec3 foot=rockShoe(rcBeat,rcSide,rcDrive,shoeYaw,shoePitch);
                rockLeg(foot,shoeYaw,shoePitch,rcSide,rcPelvis,rcBase,rcJoint,rcTop);
                if(rcPart>=2.){
                  rcPoint.yz=shoePitch*rcPoint.yz;
                  rcPoint.xz=shoeYaw*rcPoint.xz;
                  objectNormal.yz=shoePitch*objectNormal.yz;
                  objectNormal.xz=shoeYaw*objectNormal.xz;
                  rcPoint+=foot;
                }
              }else{
                // A novice holds the palms out. Stronger skaters tuck
                // the elbow and counter the push with the opposite arm.
                rockArm(rcBeat,rcSide,rcDrive,uv.x,rcPelvis,rcCore,rcBase,rcJoint,rcTop);
              }
              if(rcPart<2.||rcPart>=4.){
                float u=rcPart>=6.?0.:position.y;
                vec3 axis=normalize(mix(rcJoint-rcBase,rcTop-rcJoint,smoothstep(.39,.61,u)));
                vec3 right=normalize(vec3(axis.y,-axis.x,0.));
                mat3 cut=mat3(right,axis,cross(right,axis));
                objectNormal=cut*objectNormal;
                if(rcPart>=6.)rcPoint=rcBase+cut*rcPoint;
                else{
                  vec3 seam=u<.5?mix(rcBase,rcJoint,u*2.):mix(rcJoint,rcTop,u*2.-1.);
                  rcPoint=seam+cut*vec3(position.x,0.,position.z);
                }
              }
            }else{
              if(rcPart>8.5){
                // Chin, eyes, glasses, knitted cap and ears move together.
                float look=-.293*rcArc+.103*rcBeat.y+.045*cos(7.*uv.x);
                vec2 headAxis=normalize(vec2(1.,look));
                mat2 glance=mat2(headAxis.x,-headAxis.y,headAxis.y,headAxis.x);
                rcPoint.xz=glance*rcPoint.xz;
                objectNormal.xz=glance*objectNormal.xz;
                rcPoint+=vec3(0.,1.551,.167);
              }
              rcPoint=rcPelvis+rcCore*(rcPoint-vec3(0.,.855,-.043));
              objectNormal=rcCore*objectNormal;
            }
            objectNormal.xz=rotateTrack*objectNormal.xz;
          `).replace('#include <begin_vertex>',`
            #include <begin_vertex>
            transformed=rcHeight*rcPoint;
            transformed.xz=onTrack+rotateTrack*transformed.xz;
          `)
     }
     m.skating.customProgramCacheKey=()=> 'rinkSkaters1'
   }
   const count=skaterCount(k.eco),capacity=count*2440
   const points=new Float32Array(capacity*3),normals=new Float32Array(capacity*3)
   const uv=new Float32Array(capacity*2),colors=new Float32Array(capacity*3),indices=new Uint16Array(count*9780)
   let vertex=0,indexAt=0
   const ball=new T.SphereGeometry(1,7,5),spot=new T.SphereGeometry(1,6,4)
   const rod=new T.CylinderGeometry(.955,1,1,5,1,true)
   const cube=new T.BoxGeometry(),color=new T.Color(),V=T.Vector3
   const up=new V(0,1,0),vec=new V(),n=new V(),q=new T.Quaternion(),M=new T.Matrix4(),N=new T.Matrix3(),Q=new T.Matrix4()
   // An inexpensive swept section for cloth, heads and boots. Creases
   // and colour variation share the animated batch and its single clock.
   const profiles=new Map()
   function profile(key,rings,n=9){
      if(profiles.has(key))return profiles.get(key)
      const g=new T.BufferGeometry(),P=[],I=[],C=[]
      for(let r=0;r<rings.length;r++){
         const [y,w,d,z=0,gain=1]=rings[r]
         for(let i=0;i<n;i++){
            const arc=2*Math.PI*i/n,c=Math.cos(arc),s=Math.sin(arc)
            // Sweep the hairline forward unevenly across the temples.
            const curl=key==='sweep'&&r===2?Math.max(0,c):0
            P.push(w*s,y-curl*(.017+.019*s),z+d*c+curl*.019)
            C.push(gain*(.929+.07*c))
            if(!r)continue
            const k=r*n+i,b=r*n+(i+1)%n
            I.push(k-n,b-n,k,k,b-n,b)
         }
      }
      const last=(rings.length-1)*n
      for(let j=1;j<n-1;j++)I.push(0,j+1,j,last,last+j,last+j+1)
      g.setAttribute('position',new T.Float32BufferAttribute(P,3))
      g.setAttribute('shade',new T.Float32BufferAttribute(C,1))
      g.setIndex(I);g.computeVertexNormals()
      profiles.set(key,g)
      return g
   }
   const head=profile('head',[
       [-.126,.034,.043,.051,.61],[-.106,.061,.078,.023,.78],[-.061,.079,.101,.006],
       [-.026,.086,.109],[.011,.084,.099,.002,.828],[.036,.086,.107],
       [.094,.077,.089,-.01],[.123,.042,.048,-.013,.767]
   ],12)
   const nose=profile('nose',[
       [-.052,.008,.011,.106,.63],[-.042,.017,.013,.114,.86],[-.033,.013,.018,.114],
       [.007,.008,.007,.099,.91],[.022,.01,.006,.099]
   ],7)
   const sweep=profile('sweep',[
       [-.084,.076,.043,-.046,.63],[-.035,.098,.074,-.042,.77],[.055,.099,.106,-.013,.89],
       [.094,.094,.108,-.009],[.127,.078,.077,-.016],[.138,.031,.038,-.013]
   ])
   const regular=profile('parka',[
       [.783,.201,.146,-.039,.597],[.819,.226,.171,-.035],[.871,.219,.174,-.025],
       [.908,.216,.15,-.011,.726],[.979,.197,.142,.01],[1.065,.183,.137,.021,.825],
       [1.174,.215,.148,.045],[1.264,.231,.155,.063],[1.327,.246,.133,.083,.923],
       [1.36,.211,.109,.099],[1.398,.081,.078,.12,.616]
   ],10)
   const padded=profile('puffer',[
       [.848,.226,.158,-.019,.487],[.872,.239,.171,-.014],[.948,.243,.17,-.01],
       [.976,.224,.153,.007,.463],[.998,.229,.167,.011],[1.039,.226,.166,.016],
       [1.069,.211,.153,.027,.69],[1.105,.236,.171,.037],[1.142,.233,.178,.047],
       [1.17,.223,.166,.049,.653],[1.212,.239,.169,.068],[1.256,.248,.165,.076],
       [1.277,.236,.157,.074,.672],[1.32,.257,.165,.084],[1.361,.225,.131,.092],
       [1.397,.103,.121,.12,.7]
   ],9)
   const cap=profile('hat',[
      [.018,.1,.114,.006,.514],[.025,.111,.128,.003],[.067,.112,.13,.006],
      [.072,.1,.118,.004,.792],[.121,.091,.101,-.007],[.157,.062,.066,-.012],[.172,.022,.019,-.031]
   ])
   const boot=profile('boot',[
      [.054,.06,.15,.043,.41],[.059,.066,.153,.046,.84],[.086,.065,.14,.054],
      [.109,.062,.112,.033,.957],[.141,.057,.083,.002],[.168,.059,.077,-.01,.773],
      [.202,.063,.081,-.013],[.221,.068,.084,-.011,.727],[.24,.063,.072,-.013]
   ],9)
   const sole=profile('welt',[
      [.038,.057,.141,.042,.54],[.044,.066,.156,.043],[.059,.067,.154,.043,.78]
   ],9)
   // The two continuous tubes use the same normalized joint at .5.
   const trousers=profile('trousers',[
      [.092,.072,.073,0,.39],[.109,.079,.081],[.148,.076,.078,.003,.8],
      [.181,.07,.072,-.005,.956],[.258,.079,.076,-.011],[.36,.078,.076,-.006],
      [.433,.075,.072,.006,.72],[.472,.078,.077,.006],[.493,.08,.081,.01,.792],
      [.519,.082,.086,.006],[.598,.085,.084],[.752,.098,.106,-.01],
      [.886,.105,.119,-.009,.799],[1.049,.095,.108,-.016,.44]
   ],8)
   const sleeve=profile('sleeve',[
      [-.025,.055,.055,0,.57],[.018,.059,.058],[.076,.059,.059,0,.77],
      [.091,.074,.072],[.163,.069,.07,0,.79],[.325,.081,.082],
      [.417,.07,.073,-.004,.685],[.459,.078,.08,-.007],
      [.515,.069,.074,-.003,.77],[.553,.086,.091,0,.97],[.741,.082,.084,0,.836],
      [.955,.099,.098],[1.059,.079,.081],[1.114,.046,.049]
   ],8)
   const mitten=profile('mitten',[
      [-.156,.015,.021,.031,.72],[-.138,.029,.044,.019],[-.105,.032,.052,.006],
      [-.063,.036,.053],[-.037,.029,.045,0,.715],[-.033,.042,.054],[.021,.043,.049]
   ],7)
   const drape=profile('drape',[
      [1.122,.039,.018,.208,.62],[1.133,.044,.019,.21],[1.213,.042,.028,.237],
      [1.279,.039,.024,.247],[1.344,.053,.039,.247],[1.421,.039,.034,.223,.74]
   ],7)
   const blades=[],phases=[]
   const attire=[0x526652,0x9e392b,0x283b52,0xbeaa8b,0x203c38,0xc58639,0x735a70,0x354a6a,0x91384f,0xe3d8c2,0x564a42]
   const knits=[0xcdb985,0xdac8a6,0x922f35,0x2b3d48,0xc09770,0x433d4c,0xebd9ba,0x913729,0x33454b,0x754645,0xca9d5a]
   const body=8,face=9
   function visitor(j){
      const lane=j%3,a=lanePhase(j),size=skaterHeight[j]
      const packed=part=>lane+(part+size-.65)/16
      for(const [d,u] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
         blades.push(.847*d,0,1.047*u);phases.push(a,packed(body))
      }
      const coat=attire[j],pants=[0x2b3338,0x29292b,0x354459,0x493f35,0x2a2f3b][j%5],scarf=knits[j]
      const tone=[1,0,2,3,1,3,0,1,2,1,3][j]
      const skin=[0xa46850,0xdeac85,0x794939,0xc28e71][tone]
      const hair=j===8?0x281e1a:[0x241e18,0x4e3429,0x694936][j%3]
      const stubble=j===2||j===10,headWidth=.986+.041*Math.cos(j*4.83)
      function piece(g,col,x,y,z,w,h,d,part=body,rot=null){
         const base=vertex
         M.makeScale(w,h,d);if(rot)M.premultiply(Q.makeRotationFromQuaternion(rot))
         M.setPosition(x,y,z);N.getNormalMatrix(M);color.set(col)
         const attrs=g.attributes,tag=packed(part)
         for(let i=0;i<attrs.position.count;i++,vertex++){
           vec.fromBufferAttribute(attrs.position,i).applyMatrix4(M)
           n.fromBufferAttribute(attrs.normal,i).applyMatrix3(N).normalize()
           const q=vertex*3,slot=vertex*2,shade=attrs.shade?.getX(i)??1
           if(part===face)vec.x*=headWidth
           points[q]=vec.x;points[q+1]=vec.y;points[q+2]=vec.z
           normals[q]=n.x;normals[q+1]=n.y;normals[q+2]=n.z
           uv[slot]=a;uv[slot+1]=tag
           colors[q]=color.r*shade;colors[q+1]=color.g*shade;colors[q+2]=color.b*shade
           if(g===head){
             if(stubble&&vec.y<-.05){
               const jaw=vec.y<-.1
               colors[q]*=jaw?.55:.82;colors[q+1]*=jaw?.65:.86;colors[q+2]*=jaw?.72:.94
             }else if(i>=36&&i<48&&vec.z>0){
               colors[q]*=1.035;colors[q+1]*=.859;colors[q+2]*=.871
             }
           }
         }
         for(const i of g.index.array)indices[indexAt++]=base+i
      }
      function seam(u,v,r,col,part=body){
        const diff=vec.set(v[0]-u[0],v[1]-u[1],v[2]-u[2]),l=diff.length()
        q.setFromUnitVectors(up,diff.normalize())
        piece(rod,col,(u[0]+v[0])/2,(u[1]+v[1])/2,(u[2]+v[2])/2,r,l*1.07,r,part,q)
      }
      const padding=j%3!==1,hoodie=j%3===0
      const wide=.936+.069*Math.sin(j*4)
      piece(padding?padded:regular,coat,0,0,0,wide,1,1)
      piece(ball,pants,0,.839,-.018,.194,.119,.132)
      const zip=padding?[[.865,.157],[1.061,.186],[1.237,.246],[1.328,.259]]:
                         [[.819,.141],[1.06,.166],[1.262,.224],[1.334,.224]]
      for(let n=1;n<zip.length;n++)seam([0,...zip[n-1]],[0,...zip[n]],.005,0x464143)
      piece(cube,0xbdb191,.004,1.287,padding?.255:.227,.014,.039,.008)
      // The whole face shares the gaze pivot. Cheeks, nose and eyelids
      // are separate volumes so the profile still reads in side light.
      piece(head,skin,0,0,0,1,1,1,face)
      piece(nose,skin,0,0,0,1,1,1,face)
      piece(sweep,hair,0,.016,-.002,1,1,1,face)
      piece(rod,skin,0,1.444,.136,.067,.125,.073)
      const hat=j%4===2?0x273c45:scarf
      if(j%4){
        piece(cap,hat,0,.022,-.001,1,j%2?.944:1.035,1,face)
        if(j%2)piece(ball,hat,0,.193,-.032,.04,.044,.04,face)
      }else if(j){
        piece(ball,hair,0,-.064,-.09,.078,.104,.05,face)
        if(j===8)piece(ball,hair,0,-.125,-.141,.049,.123,.059,face)
        else piece(ball,hair,0,.089,-.086,.068,.061,.059,face)
      }
      const lips=[0x713c33,0xa2594d,0x482529,0x8f4e42][tone]
      piece(spot,lips,0,-.072,.104,.022,.005,.005,face)
      const knit=hoodie?coat:scarf
      piece(ball,knit,0,1.391,.061,.176,.104,.184)
      piece(rod,knit,0,1.407,.124,.148,.071,.159)
      piece(rod,knit,.01,1.448,.127,.135,.037,.142)
      if(!hoodie){
         piece(drape,scarf,.086,0,padding?0:-.021,1,1,1)
         for(let v of [0,.014])piece(cube,0xc4ac85,.086,1.145+v,padding?.232:.211,.074,.005,.008)
      }
      const glasses=j===0||j===3||j===10
      if(glasses)seam([-.017,.008,.111],[.017,.008,.111],.0026,hair,face)
      for(let s of [-1,1]){
        const leg=s<0?0:1,bootID=leg+2,arm=leg+4,palm=leg+6
        q.setFromAxisAngle(up,.28*s)
        piece(spot,hair,s*.034,.002,.094,.013,.0047,.0042,face,q)
        piece(spot,hair,s*.038,.024,.095,.019,.004,.006,face,q)
        piece(spot,skin,s*.082,-.019,-.001,.014,.023,.015,face)
        if(glasses){
           const lens=[.018,0,.111,.022,-.016,.109,.053,-.016,.098,.065,.003,.094,.063,.014,.094,.018,.014,.111,.018,0,.111]
           for(let n=3;n<lens.length;n+=3)
             seam([lens[n-3]*s,lens[n-2],lens[n-1]],[lens[n]*s,lens[n+1],lens[n+2]],.0022,hair,face)
           seam([s*.065,.011,.095],[s*.088,.004,.003],.0024,hair,face)
        }
        if(j===4||j===8)piece(ball,hat,s*.092,-.012,0,.031,.056,.051,face)
        const glove=j%3?0x29282b:0x674736
        piece(sleeve,coat,0,0,0,wide,1,1,arm)
        piece(mitten,glove,0,0,0,1,1,1,palm)
        piece(spot,glove,-s*.032,-.065,.037,.018,.039,.02,palm)
        piece(trousers,pants,0,0,0,j%2?.928:1,1,1,leg)
        // Navy rental shells and private black or ivory figure skates.
        // The sole, lace ladder, runner posts and both ends of the blade
        // all rotate around one rigid socket, independent of the trouser.
        const shoe=j%4===1?0xe1dccc:j%4===0?0x28272b:0x243a55
        const lace=j%4===1?0xaea596:0x96a0a2
        piece(boot,shoe,0,0,0,1,1,1,bootID)
        piece(sole,j%4===1?0x624331:0x191a1c,0,0,0,1,1,1,bootID)
        const laceFront=[.159,.123,.098,.085,.076,.071,.072]
        for(let n=0;n<6;n++){
           const x=n%2?.027:-.027,y=.099+n*.017
           seam([x,y,laceFront[n]],[-x,y+.017,laceFront[n+1]],.0035,lace,bootID)
        }
        for(let d of [-1,1])piece(cube,0x686d70,0,.031,.039+d*.084,.022,.035,.036,bootID)
        piece(cube,0x84919a,0,.008,.025,.009,.016,.247,bootID)
        seam([0,.008,.148],[0,.029,.183],.0065,0x778289,bootID)
      }
   }
   // A single visitor per production slice. Only the two finished
   // drawables become visible, even if the site is cancelled mid-build.
   for(let j=0;j<count;j++)k.phases(function tailorSkater(){visitor(j)})
   k.phases(function attachSkaters(){
   if(vertex>capacity||indexAt>indices.length)throw Error('Rink mesh capacity exceeded')
   const g=new T.BufferGeometry()
   for(const [name,arr,d] of [['position',points,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
     g.setAttribute(name,new T.BufferAttribute(arr.subarray(0,vertex*d),d))
   g.setIndex(new T.BufferAttribute(indices.subarray(0,indexAt),1));g.boundingSphere=new T.Sphere(new V(),18.1)
   const mesh=new T.Mesh(g,m.skating)
   const c=Math.cos(b.ry),s=Math.sin(b.ry)
   mesh.name='Rink · public skating'
   mesh.position.set(b.x+c*rinkX+s*rinkZ,(k.height?.(b.x,b.z)??0)+lower+.065,b.z-s*rinkX+c*rinkZ)
   mesh.rotation.y=b.ry;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.updateMatrix()
   // One adaptive receiver per skater. Fit the old contact quad to the
   // projected pose and the reflected shins. Occluders in the existing
   // directional shadow map stop the direct cast under the buildings.
   if(!m.bladeAO){
     const shadowLayer=new T.ShadowMaterial({color:0x162237,transparent:true,depthWrite:false,
        polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
     shadowLayer.name='Rockefeller ice contact'
     shadowLayer.customProgramCacheKey=()=> 'rinkContact2'
     shadowLayer.userData.noShadow=true
     shadowLayer.blending=T.CustomBlending
     shadowLayer.blendSrc=T.SrcAlphaFactor;shadowLayer.blendDst=T.OneMinusSrcAlphaFactor
     shadowLayer.blendSrcAlpha=T.ZeroFactor;shadowLayer.blendDstAlpha=T.OneFactor
     const contact=`
       varying vec4 rcBase,rcBounds,rcLeft,rcRight,rcMirrors;
       varying vec4 rcTorso,rcKnees,rcAnkles,rcShoulders,rcElbows,rcHands;
       varying vec2 rcLight;
     `
     shadowLayer.onBeforeCompile=s=>{
       const sky=k.daylight?.uniforms
       s.uniforms.clockRink=k.time||{value:0}
       s.uniforms.rcSun=sky?.nySunDir||{value:new T.Vector3(-.395,1.18,.84).normalize()}
       s.uniforms.rcDirect=sky?.nyDirect||{value:1}
       s.vertexShader=rinkMotion+contact+`
         uniform float clockRink;
         uniform vec3 rcSun;
         uniform float rcDirect;
         vec2 rcProject(vec3 p,vec2 dir){return p.xz+dir*p.y;}
         void rcSidePose(float side,vec2 beat,float drive,vec3 pelvis,mat3 core,vec2 dir,vec3 eye,
                         out vec4 edge,out float lift,out vec2 reflection,out vec2 shoe,
                         out vec2 shin,out vec2 arm,out vec2 bend,out vec2 hand){
           mat2 yaw,tip;
           vec3 foot=rockShoe(beat,side,drive,yaw,tip);
           vec3 ankle,knee,hip,wrist,elbow,shoulder;
           rockLeg(foot,yaw,tip,side,pelvis,ankle,knee,hip);
           rockArm(beat,side,drive,uv.x,pelvis,core,wrist,elbow,shoulder);
           edge=foot.xzxz+vec4(yaw*vec2(0.,-.098),yaw*vec2(0.,.157));
           lift=foot.y;
           // Mirror the knee through the plane of the ice. As the view
           // gets more oblique the worn surface loses the far end first.
           vec2 d=eye.xz-knee.xz;
           reflection=knee.xz+d*min(1.33/max(.01,length(d)),knee.y/max(.2,eye.y+knee.y));
           shoe=rcProject(ankle,dir);
           shin=rcProject(knee,dir);
           arm=rcProject(shoulder,dir);
           bend=rcProject(elbow,dir);
           hand=rcProject(mix(elbow,wrist,1.395),dir);
         }
       `+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
       .replace('#include <begin_vertex>',`
          float arc,drive,role,height;
          vec2 beat,c;
          mat2 heading;
          rockLap(uv,clockRink,c,heading,beat,arc,drive,role,height);
          vec3 pelvis;
          mat3 core;
          rockBalance(beat,arc,drive,pelvis,core);
          vec3 eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
          eye.xz=(eye.xz-c)*heading;
          eye/=height;
          float strength=smoothstep(.07,.31,rcSun.y)*clamp(rcDirect,0.,1.);
          vec2 axis=(rcSun*mat3(modelMatrix)).xz*heading;
          vec2 ray=strength>.001?-axis/max(.38,rcSun.y):vec2(0.);
          rcLight=vec2(strength,smoothstep(3.,21.,length(eye)));
          vec3 head=pelvis+core*vec3(0.,.732,.209);
          rcTorso=vec4(rcProject(pelvis,ray),rcProject(head,ray));
          rcSidePose(-1.,beat,drive,pelvis,core,ray,eye,rcLeft,rcBase.z,rcMirrors.xy,
                     rcAnkles.xy,rcKnees.xy,rcShoulders.xy,rcElbows.xy,rcHands.xy);
          rcSidePose(1.,beat,drive,pelvis,core,ray,eye,rcRight,rcBase.w,rcMirrors.zw,
                     rcAnkles.zw,rcKnees.zw,rcShoulders.zw,rcElbows.zw,rcHands.zw);
          vec2 lo=min(vec2(-.94),min(rcMirrors.xy,rcMirrors.zw)-.37);
          vec2 hi=max(vec2(.94),max(rcMirrors.xy,rcMirrors.zw)+.37);
          lo=min(lo,min(rcTorso.zw-.48,min(rcHands.xy,rcHands.zw)-.38));
          hi=max(hi,max(rcTorso.zw+.48,max(rcHands.xy,rcHands.zw)+.38));
          vec4 bends=min(rcElbows,rcShoulders);
          lo=min(lo,min(bends.xy,bends.zw)-.36);
          bends=max(rcElbows,rcShoulders);
          hi=max(hi,max(bends.xy,bends.zw)+.36);
          vec2 uv0=position.xz/vec2(.847,1.047);
          rcBase.xy=mix(lo,hi,.5+.5*uv0);
          vec2 icePoint=c+heading*(rcBase.xy*height);
          rcBounds=vec4(icePoint,uv0);
          vec3 transformed=vec3(icePoint.x,.0046,icePoint.y);
       `)
       s.fragmentShader=contact+`
         float rcCapsule(vec2 p,vec2 q,float r){
           vec2 u=rcBase.xy-p,v=q-p;
           float t=clamp(dot(u,v)/max(.00001,dot(v,v)),0.,1.);
           vec2 d=u-t*v;
           return 1.-smoothstep(.38*r*r,1.91*r*r,dot(d,d));
         }
         // Elbow to cuff to mitten. The glove narrows at the wrist and
         // casts a softer edge than the parts contacting the ice.
         float rcSleeve(vec2 p,vec2 q){
           vec2 u=rcBase.xy-p,v=q-p;
           float t=clamp(dot(u,v)/max(.00001,dot(v,v)),0.,1.);
           float r=.077-.034*t-.013*max(0.,1.-6.*abs(t-.748));
           vec2 d=u-t*v;
           return 1.-smoothstep(.07*r*r,2.88*r*r,dot(d,d));
         }
         float rcRunner(vec4 edge,float gap,vec2 mirrored){
           vec2 v=edge.zw-edge.xy,u=rcBase.xy-edge.xy;
           vec2 d=u-v*clamp(dot(u,v)/max(dot(v,v),.00001),0.,1.);
           float h=max(0.,gap-.001),w=.036+.049*rcLight.y+.21*h;
           float tight=exp2(-dot(d,d)/(w*w)-37.*h);
           float soft=exp2(-dot(d,d)/(.016+.17*h)-8.*h);
           vec2 a=.5*(edge.xy+edge.zw),b=mirrored-a;
           float t=clamp(dot(rcBase.xy-a,b)/max(.001,dot(b,b)),0.,1.);
           vec2 delta=rcBase.xy-a-t*b;
           float trace=exp2(-dot(delta,delta)/(.009+.077*t))*(1.-t)*(1.-t);
           return .608*tight+.349*soft+.296*trace;
         }
       `+s.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',`
         vec2 edge=abs(rcBounds.xy)-vec2(5.672,15.27);
         float clip=1.-smoothstep(3.21,3.31,length(max(edge,0.)));
         clip*=1.-smoothstep(.891,.997,max(abs(rcBounds.z),abs(rcBounds.w)));
         if(clip<=0.)discard;
         float feet=max(rcRunner(rcLeft,rcBase.z,rcMirrors.xy),rcRunner(rcRight,rcBase.w,rcMirrors.zw));
         vec2 beneath=rcBase.xy-.25*(rcLeft.xy+rcLeft.zw+rcRight.xy+rcRight.zw);
         float ambient=.353*exp2(-dot(beneath,beneath)*7.92);
         float total=ambient+(1.-ambient)*min(.954,feet);
         if(rcLight.x>.001){
           vec2 chest=.5*(rcShoulders.xy+rcShoulders.zw);
           float body=rcCapsule(rcTorso.xy,chest,.222);
           body=max(body,rcCapsule(chest,rcTorso.zw,.123));
           body=max(body,rcCapsule(rcTorso.zw,rcTorso.zw,.143));
           body=max(body,rcCapsule(rcShoulders.xy,rcShoulders.zw,.119));
           body=max(body,rcCapsule(rcShoulders.xy,rcElbows.xy,.081));
           body=max(body,rcCapsule(rcShoulders.zw,rcElbows.zw,.081));
           body=max(body,rcSleeve(rcElbows.xy,rcHands.xy));
           body=max(body,rcSleeve(rcElbows.zw,rcHands.zw));
           body=max(body,rcCapsule(rcTorso.xy,rcKnees.xy,.107));
           body=max(body,rcCapsule(rcTorso.xy,rcKnees.zw,.107));
           body=max(body,rcCapsule(rcKnees.xy,rcAnkles.xy,.081));
           body=max(body,rcCapsule(rcKnees.zw,rcAnkles.zw,.081));
           body=max(body,rcCapsule(rcAnkles.xy,.5*(rcLeft.xy+rcLeft.zw),.072));
           body=max(body,rcCapsule(rcAnkles.zw,.5*(rcRight.xy+rcRight.zw),.072));
           if(body>.002)total+=(1.-total)*.689*body*rcLight.x*getShadowMask();
         }
         if(total<.002)discard;
         vec3 tint=color+rcLight.x*vec3(.023,.043,.082)*(1.-min(feet,1.));
         gl_FragColor=vec4(tint,clip*total);
       `)
     }
     m.bladeAO=shadowLayer
   }
   const padG=new T.BufferGeometry()
   padG.setAttribute('position',new T.Float32BufferAttribute(blades,3))
   padG.setAttribute('uv',new T.Float32BufferAttribute(phases,2))
   padG.boundingSphere=g.boundingSphere.clone()
   const shade=new T.Mesh(padG,m.bladeAO)
   shade.name='Blade shadows'
   shade.receiveShadow=true
   mesh.add(shade)
   k.parent.add(mesh)
   })
 }
 // The two BIN polygons include the gardens above the restaurants.
 // Their footprint is retained. On the street the skyline belongs to
 // flagpoles, planted beds, the glass elevator covers and the trees.
 // North/south site plans in the April 2020 study, pages 31–32.
 function gardenTerrace(k,a,lod,s){
    const {B,P,R,m,shade,shrub,tiles}=a,pi=Math.PI
    const x0=s<0?16.706:17.298,x1=s<0?47.111:47.178
    const x=(x0+x1)/2,w=x1-x0,start=s<0?-25.895:13.737
    const depth=s<0?10.411:11.031,z=u=>start+s*u
    const floor=.293,rail=0x352c20,edge=0x817466,gray=0x92887c
    const olive=0x344528
    B(x,.159,z(depth*.5),w,.259,depth,middle)
    tiles(x,z(depth*.5),w,depth-.014,floor)
    const foliage=lod?null:window.CityBotanical?.(k,{name:s<0?'North Garden':'South Garden',seed:s<0?620:610,fine:false})
    function bed(xa,xb,r,v,soil,kind){
       const center=(xa+xb)/2,len=xb-xa,D=v-r,Z=z((r+v)*.5)
       B(center,soil*.5-.02,Z,len,soil-.023,D,gray)
       B(center,soil-.079,Z,len+.019,.091,D+.028,edge)
       B(center,soil-.024,Z,len+.043,.058,D+.059,kind==='rim'?rail:pale)
       B(center,soil+.021,Z,len-.104,.061,D-.132,0x334229)
       P(center,soil+.067,Z,len-.118,D-.141,m.sedum,0,-pi/2)
       const along=len>D,span=along?len:D
       const tidy=kind==='rim',line=kind==='box'||tidy
       const count=Math.max(1,Math.floor(span/(tidy?1.25:line?1.36:1.542)))
       if(tidy||line)B(center,soil+.203,Z,len-.197,.224,D-.217,olive)
       if(lod){
          if(line)B(center,soil+.421,Z,len-.173,.297,D-.204,0x536f3b)
          else for(let i=0;i<count;i++){
             const t=(i+.5)/count-.5
             shrub(center+(along?len*t:0),soil+.494,Z+(along?0:D*t),.71,.608,.69)
          }
          return
       }
       const rd=k.rng(1701+Math.floor(xa*31+r*51))
       if(foliage){
          for(let i=0;i<count;i++){
             const t=(i+.5)/count-.5,u=center+(along?len*t:0),q=Z+(along?0:D*t)
             const broad=kind==='box'?1.75:tidy?1.43:1.662
             const H=tidy?.53+.124*rd():line?.794+.14*rd():.89+.27*rd()
             foliage.add(line?'laurel':'hydrangea',u,soil+.052,q,broad,H,0xf0e7d3,
                {yaw:(along?0:pi*.5)+.087*rd(),aspect:Math.max(.45,Math.min(1,(along?D:len)/broad))})
          }
       }else for(let j=0;j<count;j++){
          const t=(j+.5)/count-.5
          shrub(center+(along?len*t:0),soil+.366,Z+(along?0:D*t),.763,.366,.64)
       }
    }
    bed(x0+.091,x1-.084,.099,1.238,.488,'rim')
    bed(x0+.149,x0+1.821,1.454,depth-.16,.623,'box')
    bed(x0+1.881,x1-.126,depth-1.435,depth-.132,.704,'box')
    bed(x0+1.954,x0+4.735,depth-3.117,depth-1.464,.764,'bloom')
    bed(25.281,41.756,4.284,depth-1.512,.824,'trees')
    bed(x1-1.168,x1-.097,1.453,depth-1.492,.736,'box')
    // Dark slatted benches line the existing planter edge. Everything
    // stays behind the curb and the near edge of the rink balustrade.
    for(let j=0;j<3;j++){
       const u=28.471+j*5.279
       B(u,.451,z(3.938),4.743,.302,.624,gray)
       if(lod)continue
       for(let p=0;p<5;p++)B(u,.627,z(3.714+p*.117),4.714,.073,.111,0x7d5435)
       B(u,.557,z(3.627),4.736,.062,.051,rail)
       shade(u,.317,z(3.894),5.442,1.277)
       B(u,.961,z(4.571),4.611,.218,.131,0x626044)
       for(let p=-1;p<=1;p++)foliage?.add('laurel',u+p*1.493,.873,z(4.917),1.637,.753,0xddd2a7,{aspect:.716})
    }
    for(let j=0;j<5&&!lod;j++){
       const u=26.021+j*3.726
       foliage?.add('hydrangea',u,.858,z(depth-2.366),1.493,.924,0xf8edcf)
       foliage?.add('grass',u+.587,.865,z(depth-2.703),1.035,.96,0xe9d8b2)
    }
    // Slender seasonal street trees. These sit only in the continuous
    // soil bed so no trunk or root crosses a pedestrian or vehicle route.
    const trees=k.world?.motion?.t
    if(trees?.planted)trees.planted([0,1,2].map(j=>{
       const h=[7.819,7.276,8.327][j]+s*.261
       return [27.562+5.352*j,.831,z(6.38+Math.sin(j*2.01+s)*.451),h,h*.302,.155,6,j*2.741+s*.38]
    }),{name:s<0?'North Terrace':'South Terrace',far:!!lod||k.eco})
    // The western stair enclosure and dark lowered cover are visible
    // through its side guards. It is outside the public entrance routes.
    const stair=x0+5.744
    B(stair,.365,z(4.313),6.391,.139,3.542,gray)
    B(stair,.438,z(4.325),5.972,.059,3.175,0x342f29)
    if(!lod){
       for(let i=0;i<15;i++){
          const u=stair-2.716+i*.391
          B(u,.498,z(4.325),.352,.062,2.927,0x585348)
          B(u-.173,.521,z(4.325),.038,.059,2.918,bronze)
       }
       for(let t of [-1,1]){
          const Z=z(4.33+1.536*t)
          R(stair-3.131,1.426,Z,stair+3.131,1.426,Z,.043,bronze,8)
          R(stair-3.131,.772,Z,stair+3.131,.772,Z,.041,rail,7)
          for(let i=0;i<=9;i++){
             const u=stair-3.12+i*.693
             B(u,.929,Z,.052,1.073,.052,rail)
          }
       }
       for(let u of [stair-3.079,stair+3.079]){
          B(u,.736,z(4.312),.129,.861,3.342,middle)
          R(u,1.43,z(2.727),u,1.43,z(5.908),.043,bronze,8)
          R(u,.994,z(4.324),u,1.422,z(4.324),.037,rail,7)
       }
    }
    const u=43.886,Z=z(depth-3.63)
    B(u,1.865,Z,2.547,3.289,2.911,0x48514c)
    B(u,3.496,Z,2.897,.196,3.196,rail)
    B(u,3.649,Z,2.793,.114,3.096,0x494943)
    if(!lod){
       for(let j=0;j<4;j++){
          const axis=j%2===0,W=axis?2.717:2.996
          k.group(u,0,Z,j*pi*.5,()=>{
             const d=axis?1.499:1.331
             for(let t of [-1,1]){
                const w=W*.224
                B(w*t,1.881,d,.423*W,2.946,.063,0x51615f)
                B((W*.5-.026)*t,1.899,d,.066,3.227,.079,rail)
                B((W*.5-.086)*t,1.898,d+.039,.036,3.207,.026,bronze)
                R(.116*t,1.17,d+.109,.116*t,1.882,d+.109,.028,brass,7)
             }
             P(0,1.857,d+.059,W-.14,2.917,m.channel.pane)
             B(0,1.776,d+.072,.061,2.856,.055,bronze)
             B(0,.447,d+.051,W-.066,.276,.118,rail)
             B(0,2.976,d+.064,W-.054,.41,.134,rail)
             const label=axis?s<0?4:5:s<0?6:7
             a.plane(0,2.983,d+.141,W-.167,.284,m.legend,
                label%2*.5+.004,1-(Math.floor(label/2)+1)*.125+.005,
                label%2*.5+.496,1-Math.floor(label/2)*.125-.005)
             B(0,3.19,d+.121,W-.086,.023,.064,m.pearl)
          })
       }
    }
    foliage?.flush()
 }
 // Pale returns enclose a continuous line of dark bronze glazing. On
 // the west the low concourse portals flank the raised Prometheus beds.
 // Each restaurant borrows a metre behind its wall for the front tables.
 // The projecting piers and rails stay behind the original circulation line.
 function rinkBay(k,a,legend,side,sigma){
   const {B,P,R,m}=a,{stone}=channelApi(k,a,0)
   const west=side==='west',east=side==='east',restaurant=!east&&!west
   const north=restaurant&&sigma<0,brassTrim=0xc5a76a,glassMetal=0x443930
   const band=restaurant?3.023:west?2.442:2.583
   const depth=restaurant?-.932:.026,face=restaurant?.13:.145
   const count=restaurant?4:1,size=restaurant?6.561:west?7.62:5.96
   const span=size*count,front=restaurant?29.892:west?11.275:8.3
   const cap=restaurant?4.133:4.221,diners=[]
   // Real stone mass at both ends of the glazing line. The upper ribbon
   // has long ashlar courses and fine brass register lines at the doors.
   const outer=(span+front)/4,block=(front-span)/2
   for(const s of [-1,1]){
     B(s*outer,band*.5,(depth+.285)*.5,block,band,.285-depth,middle)
     stone(s*outer,band*.5,.294,block,band-.008)
     B(s*outer,.142,.291,block+.014,.287,.053,0x69605a)
     if(!restaurant)B(s*outer,band*.707,.311,block,.009,.014,0x82766c)
   }
   B(0,(band+cap)/2,.121,front,cap-band,.331,0x968e80)
   stone(0,(band+cap)/2,.298,front-.021,cap-band-.013)
   B(0,cap-.038,.266,front+.019,.071,.115,0x71675c)
   B(0,band-.023,.16,span+.018,.083,.241,glassMetal)
   B(0,band-.038,.284,span+.008,.026,.026,brassTrim)
   for(let j=0;j<count*2-1;j++){
      if(!restaurant&&j===0)continue
      B((j+1-count)*size*.5,band+(cap-band)*.487,.301,.013,cap-band-.107,.012,0x837564)
   }
   for(let j=0;j<=count;j++){
      const x=(j-count*.5)*size
      const w=restaurant?.478:.196
      B(x,(band+.31)*.5,.271,w,band+.316,.155,granite)
      stone(x,(band+.289)*.5,.354,w,band+.293)
      B(x,band+.307,.279,w+.019,.055,.168,pale)
      if(restaurant)B(x,.123,.352,w+.024,.257,.034,0x786961)
   }
   if(west){
      legend(2,0,3.331,.328,3.542,.404)
      legend(3,0,2.991,.328,4.607,.396)
      for(let s of [-1,1])B(s*2.54,3.286,.325,.076,.092,.079,brassTrim)
   }else if(east){
      legend(sigma===1?1:0,0,3.194,.319,3.277,.431)
      for(let s of [-1,1]){
        B(s*2.602,3.209,.316,.27,.291,.157,bronze)
        B(s*2.602,3.218,.394,.225,.238,.104,m.pearl)
      }
   }
   function brassDoor(x,w){
      const l=w-.067,tone=0x4b4132
      const f=face+.064
      B(x,1.192,f-.066,.047,2.356,.077,tone)
      B(x,2.357,f-.066,w,.083,.089,tone)
      for(let h of [-1,1]){
        B(x+h*l*.5,1.179,f-.044,.048,2.29,.082,tone)
        B(x+h*w*.254,.133,f-.041,l*.492,.206,.067,0x72644e)
        B(x+h*w*.254,.224,f-.015,l*.489,.023,.039,brassTrim)
        const X=x+h*.139
        for(let y of [.736,1.418])R(X,y,f-.033,X,y,f+.089,.018,bronze,5)
        R(X,.671,f+.087,X,1.485,f+.087,.026,brassTrim,7)
      }
   }
   const n=restaurant?5:6,h=band-.144
   const gap=restaurant?.364:.167,W=size-gap,step=W/n
   for(let j=0;j<count;j++){
      const x=(j+.5-count*.5)*size,y=h*.5+.067
      const seed=(north?632:east?543:913)+j*9
      if(!window.CityShopDepth?.bay?.(k,x,y,depth,W,h,
         {x,w:W,h,seed,salon:restaurant?(north?3:5):10,entrySide:0})){
         a.art(x,y,depth,W,h,restaurant?37:34)
      }
      // Keep room lighting and Fresnel reflections independent. The front
      // glass is uninterrupted except for its narrow physical sashes.
      P(x,y,face,W,h,m.channel.pane)
      B(x,.077,face-.008,W+.002,.168,.15,glassMetal)
      B(x,.16,face+.042,W,.029,.068,0x948062)
      for(let t=0;t<=n;t++){
         B(x+(t-n*.5)*step,y,face-.02,.062,h+.073,.128,glassMetal)
         if(restaurant)B(x+(t-n*.5)*step-.018,y,face+.043,.012,h+.043,.021,0x98784f)
      }
      if(!restaurant)brassDoor(x,step*2)
      else{
        B(x,.025,(depth+face)*.5,W,.096,face-depth+.068,north?0x80503a:0x65533c)
        B(x,band-.047,(depth+face)*.5,W,.143,face-depth+.024,0x866543)
        for(let s of [-1,1])B(x+s*(W*.5-.043),y,(depth+face)*.5,.083,h+.059,face-depth+.022,0x483833)
        const entry=j===(north?1:2)
        if(entry){
           const cx=x+(north?1:-1)*step*.5
           brassDoor(cx,step*2)
           legend(north?4:5,cx,2.66,face+.028,step*1.616,.217)
           B(cx,2.659,face+.009,step*1.643,.24,.027,0xbb9659)
        }
        diners.push(function diningRoom(){
           rinkDining(k,a,x,north,entry,j,step)
        })
      }
   }
   if(diners.length)k.phases(...diners)
 }
 // Jupiter's white drapes, ochre vases and tulips on the 50th Street
 // side. Across the rink, dark dining chairs and low ceramic settings
 // against a ribbed oak screen. Only these front tables are modelled.
 function rinkDining(k,a,x,north,entry,j,step){
   const {B,R,m}=a,{profile,done}=channelCraft(k,a)
   const cream=0xf4e5c7,clay=north?0xcb5926:0x67746b
   const metal=north?0xd6b56c:0xaba38f,wood=north?0xae653b:0x3f3227
   const white=north?0xf3e1d2:0xcec0a8
   const tone=north?0x8e3422:0x3b3937,p =.411
   const reed=north?0xc29259:0x8e6a42,dark=0x322e28
   const cloth=north?0xdbd2c4:0x513526
   for(const s of [-1,1]){
      const X=x+s*(2.5*step-.093)
      if(!north){
         for(let q=0;q<6;q++)B(X-s*(q+.5)*.051,1.477,-.404,
           .034,2.831,.469, q%2?wood:reed)
      }else{
         // A drape drawn back at the tie. Its profile is shaded into folds
         // where it rolls against the mullion.
         for(let i=0;i<3;i++)profile(X-s*(.067+i*.106),.073,-.467+(i%2)*.046,5,[
           [0,.093,.18,tone],[.237,.096,.147,north?0xa64331:tone],
           [1.228,.068,.084,tone,s*(.028+i*.052)],[1.312,.063,.089,metal,s*(.028+i*.052)],
           [1.334,.067,.094,metal,s*(.028+i*.052)],
           [2.667,.106,.132,0xa8523b,-s*i*.044],[2.866,.109,.129,0x753421,-s*i*.047]
         ])
      }
      const Xc=x+s*1.5*step
      const lampY=1.863+.174*((j+(s<0?1:0))%2)
      R(Xc,2.892,-.433,Xc,lampY,-.433,.0095,dark,5)
      profile(Xc,lampY,-.433,9,north?[
         [-.036,.184,.184,metal],[0,.162,.162,reed],[.102,.103,.103,metal],[.138,.066,.066,wood]
      ]:[
         [-.12,.12,.12,cream],[-.092,.151,.151,cream],[.105,.168,.168,white],[.134,.094,.094,wood]
      ],false,.457)
      if(north)R(Xc,lampY-.086,-.433,Xc,lampY-.032,-.433,.091,m.pearl,7)
      else R(Xc,lampY-.13,-.433,Xc,lampY-.108,-.433,.103,m.pearl,8)
      if(entry&&s===(north?1:-1))continue
      const t=x+s*step,z=-p
      // Brass pedestal, ring foot, apron and drape in a single turned mesh.
      profile(t,0,z,10,[
        [.064,.271,.246,dark],[.123,.251,.231,wood],[.146,.069,.067,wood],
        [.693,.049,.048,metal],...(north?[
            [.705,.356,.307,0xbcab99],[.413,.392,.341,cloth],[.728,.379,.332,white]
        ]:[[.713,.392,.308,wood]]),
        [.793,.379,.311,cloth],[.804,.343,.293,north?white:wood],[.806,.008,.008,north?white:wood]
      ])
      for(const hand of [-1,1]){
         const a=t+hand*.496,z0=z+hand*.061
         // Splayed bentwood side chair with curved back, rush seat and cushion.
         for(const v of [-1,1]){
           const Z=z0+.171*v
           R(a+.199*hand,.072,Z,a+.144*hand,.838,Z,.021,wood,5)
           R(a-.201*hand,.076,Z,a-.144*hand,.483,Z,.022,wood,5)
           R(a+.154*hand,.847,Z,a+.206*hand,.857,z0,.029,reed,5)
         }
         B(a,.471,z0,.347,.071,.379,wood)
         B(a,.515,z0,.336,.065,.368,north?cream:tone)
         B(a+hand*.143,.745,z0,.036,.161,.316,reed)
         const d=t+hand*.19
         profile(d,.808,z,8,[
            [0,.073,.08,cream],[.036,.118,.12,white],[.045,.113,.12,white],
            [.036,.099,.101,cream],[.029,.01,.009,0xdfc7a1]
         ])
         R(d,.802,z-.179,d,.946,z-.179,.013,metal,5)
         profile(d,.929,z-.179,6,[[0,.018,.018,metal],[.051,.036,.037,cream],[.098,.033,.031,metal]],false,.843)
      }
      profile(t,.805,z+.075,8,[
          [0,.039,.043,clay],[.074,.071,.072,clay],[.116,.047,.046,clay],
          [.137,.026,.026,clay],[.162,.035,.035,metal]],false,.73)
      for(let f=-1;f<=1;f++){
         const y=north?1.132+.102*Math.sin(j+f*5.18):1.027+.038*f
         R(t,.963,z+.075,t+.064*f,y,z+.052,.006,0x47532e,4)
         const petal=north?(f===0?0xe16147:0xe8ba59):cream
         profile(t+.064*f,y,z+.052,5,[[-.021,.013,.014,0x465331],[.019,.029,.03,petal],
           [.062,.018,.021,petal,.011*f]],false,.26)
      }
   }
   done()
 }
 // An early-season rental display tucked beneath the east overlook.
 // The equipment is an illustration, not a surveyed inventory.
 // https://www.iloveny.com/listing/the-rink-at-rockefeller-center/124620/
 // https://www.rockefellercenter.com/family-and-kids-guide
 function rentalDisplay(k,a,legend){
   const {B,R}=a,{profile,done}=channelCraft(k,a)
   const dark=0x23272b,navy=0x233b54,paper=0xf1e8ce,oak=0x9f6843,trim=0xbb9162
   // Side-on boots occupy only the 20 cm recess in the collision wall.
   // Two empty slots break the repeated pairs. The well stays completely
   // out of the walking lane, including the rink-facing pull handles.
   const center=-.195,pitch=.352
   B(center,.826,.081,2.541,1.202,.05,0x312b26)
   B(center,1.339,.128,2.573,.188,.096,0x273336)
   legend(1,center,1.346,.179,1.361,.164)
   for(let s of [-1,1])B(center+s*1.268,.826,.171,.046,1.23,.164,oak)
   for(let h of [.391,.802,1.214]){
     B(center,h,.17,2.497,.042,.159,oak)
     B(center,h+.012,.251,2.474,.009,.01,trim)
   }
   for(let j=-3;j<=3;j++){
     const x=center+j*pitch
     if(j<3)B(x+pitch*.5,.807,.172,.014,.791,.151,0x594133)
     B(x,.382,.253,.063,.014,.008,brass)
     for(let row=0;row<2;row++){
       if(row===0?(j===-2||j===2):j===0)continue
       const sign=j<0?1:-1,y=.415+row*.411,z=.174
       const cloth=j===1&&row?paper:navy
       B(x,y+.008,z,.253,.015,.011,0xa0a6a9)
       for(let s of [-1,1])B(x+s*.086,y+.037,z,.033,.049,.025,0x7f898f)
       profile(x,y,z,8,[
         [.057,.143,.052,dark],[.073,.148,.061,0x66665c],
         [.085,.152,.061,cloth],[.12,.139,.057,cloth],
         [.157,.092,.054,cloth,-sign*.044],[.193,.069,.055,cloth,-sign*.071],
         [.245,.077,.061,cloth,-sign*.07],[.26,.073,.062,dark,-sign*.071],
         [.266,.041,.04,0x161819,-sign*.071]
       ])
       for(let n=0;n<3;n++){
          const t=x+sign*(.042-.03*n)
          R(t,y+.142+n*.029,z+.036,t-sign*.028,y+.111+n*.029,z+.055,.0044,0xc8c2ac,4)
       }
     }
   }
   // A penguin skating aid awaiting the next family. The bright beak,
   // runners, paired hand grips and low centre of mass read from the ice.
   const x=1.339,z=.153,orange=0xdf8328,ink=0x16242c
   B(x,.037,z,.393,.062,.171,ink)
   B(x,.074,z,.357,.027,.162,orange)
   profile(x,0,z,12,[
     [.082,.124,.071,dark],[.216,.151,.086,ink],[.459,.121,.076,ink],
     [.583,.096,.069,ink],[.599,.106,.076,0xa02f28],[.657,.103,.076,0xb1352c],
     [.664,.091,.07,ink],[.746,.107,.073,ink],[.821,.076,.06,ink],[.845,.006,.006,ink]
   ])
   profile(x,.341,z+.052,11,[[0,.113,.207,paper],[.024,.099,.192,paper],[.039,.063,.127,paper],[.044,.005,.008,paper]],true)
   profile(x,.717,z+.057,8,[[0,.046,.022,orange],[.038,.008,.006,orange]],true)
   for(let s of [-1,1]){
     const X=x+s*.045
     profile(X,.762,z+.061,8,[[0,.019,.022,paper],[.009,.014,.016,paper],[.011,.009,.011,ink],[.012,.003,.003,ink]],true)
     R(x+s*.099,.506,z,x+s*.168,.327,z,.024,ink,6)
     R(x+s*.074,.694,z,x+s*.127,.793,z,.016,ink,6)
     R(x+s*.121,.788,z,x+s*.202,.801,z,.023,dark,6)
   }
   done()
 }
 function parade(k,a,lod){
   const {m,B,R,P,plane,tiles,shade}=a,pi=Math.PI
   const lo=lower,hi=upper,rail=0x7e493f,post=0x877b64,red=0x9a3028
   const iceY=lo+.065
   const legend=(i,x,y,z,w,h)=>plane(x,y,z,w,h,m.legend,i%2*.5+.004,1-(Math.floor(i/2)+1)*.125+.005,i%2*.5+.496,1-Math.floor(i/2)*.125-.005)
   // Rounded ice perimeter. The same profile is used for walking and gates.
   const X=rinkX,Z=rinkZ,w=iceW,l=iceL,r=iceR
   tiles(31.825,Z,29.98,40.06,lo)
   const pos=[X,iceY,Z],uv=[.5,.5],faces=[],points=[]
   for(let j=0;j<4;j++){
      const x=X+(j<2?1:-1)*(w-r),z=Z+(j%3?1:-1)*(l-r)
      function add(u,v){points.push([u,v]);pos.push(u,iceY,v);uv.push((u-X)/w*.5+.5,.5-(v-Z)/l*.5)}
      const samples=lod?4:8
      for(let n=0;n<=samples;n++){
        const f=pi*.5*(j-1+n/samples)
        add(x+r*Math.cos(f),z+r*Math.sin(f))
      }
      if(!j)for(const d of [-10.65,-8.47,8.47,10.65])add(X+w,Z+d)
   }
   for(let i=0;i<points.length;i++)faces.push(0,(i+1)%points.length+1,i+1)
   const g=new k.T.BufferGeometry()
   g.setAttribute('position',new k.T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new k.T.Float32BufferAttribute(uv,2));g.setIndex(faces);k.add(g,m.ice)
   const border=(x,z,u,v)=>{
      const L=Math.hypot(u-x,v-z),mid=(z+v)*.5-Z
      const gate=Math.abs(mid)>8.47&&Math.abs(mid)<10.65&&x===X+w&&u===x
      if(gate)return
      const n=lod?1:Math.ceil(L/1.88)
      k.group((x+u)*.5,lo,(z+v)*.5,Math.atan2(z-v,u-x),()=>{
        B(0,.077,0,L+.006,.137,.087,0xe2e6dc)
        B(0,1.069,0,L+.009,.069,.079,red)
        if(!lod){
          P(0,.586,0,L,.904,m.dash)
          for(let j=0;j<n;j++){
             const X=(j/n-.5)*L
             B(X,.575,0,.035,.994,.063,silver)
             if(L>2){
               B(X,.187,0,.074,.091,.081,alloy)
               B(X,.985,0,.071,.046,.076,0x9da6a4)
             }
          }
          if(L>2){
             B(0,.132,.039,L-.009,.019,.017,0x84969b)
             B(0,1.034,.031,L-.007,.012,.018,0x5a2626)
          }
        }
      })
   }
   for(let i=0;i<points.length;i++)border(...points[i],...points[(i+1)%points.length])
   // East landing and two parallel stair runs. Separate treads, split by a
   // level landing. The upper landing is open to the Channel Gardens.
   B(44.675,(lo+hi)*.5,Z,3.989,hi-lo,start*2,limestone)
   const sx=44.679,sz=3.914
   for(let s of [-1,1]){
      const z=d=>Z+s*d
      for(let j=0;j<treads;j++){
         const from=depthAt(j),to=depthAt(j+1),y=deckHeight(j+1)
         if(j<treads-1)B(sx,(y+lo-.24)*.5,z((from+to)*.5),sz,y-lo+.24,to-from,pale)
         if(!lod){
            B(sx,y-.028,z(to-.026),sz+.021,.044,.054,granite)
            B(sx,y+.003,z(to-.071),sz-.098,.009,.037,bronze)
         }
      }
      const outer=42.613
      for(const x of [outer,46.548]){
        const at=(d,y)=>[x,y+.997,z(d)]
        for(const [d,y,D,Y] of [[start,hi,start+12*step,deckHeight(12)],[start+12*step,deckHeight(12),start+12*step+landing,deckHeight(12)],[start+12*step+landing,deckHeight(12),finish,lo]]){
           R(...at(d,y),...at(D,Y),.048,bronze,7)
           if(!lod)R(x,y+.31,z(d),x,Y+.31,z(D),.031,post,5)
        }
        for(let j=0;j<=treads;j+=lod?5:1){
           const y=deckHeight(j),d=depthAt(j)
           B(x,y+.4,z(d),.039,1.19,.04,post)
        }
      }
      for(let j=0;j<treads;j++){
        const d=depthAt(j+1),y=deckHeight(j)
        B(outer,(y+lo+.08)*.5,z((d+depthAt(j))*.5),.192,y-lo+.09,d-depthAt(j),middle)
      }
   }
   // Lower east face and guardrail. Keep a central break leading to the stairs.
   function guard(x,z,L,top,ry){
     k.group(x,top,z,ry,()=>{
       B(0,.118,0,L,.232,.289,middle)
       B(0,.26,0,L+.017,.069,.321,pale)
       B(0,1.063,0,L,.079,.069,bronze)
       if(!lod){
         B(0,.412,0,L,.036,.057,alloy)
         const n=Math.ceil(L/.195)
         for(let j=0;j<=n;j++)B((j/n-.5)*(L-.035),.655,0,j%7 ? .02:.054,.786,j%7 ? .027:.064,alloy)
       }
     })
   }
   guard(42.67,Z,start*2,hi,pi/2)
   // Reflected ice and the warmer light on the Channel Gardens side of
   // the balustrade pick out the treads and visitors at the overlook.
   if(!lod)for(const side of [-1,1]){
      k.night?.light(42.374,hi+.847,Z+side*2.93,0xbce1ff,.394,'wash')
      k.night?.light(46.628,hi+2.484,Z+side*4.486,0xffdcae,.397,'wash')
   }
   for(const s of [-1,1])guard(46.81,Z+s*(19.91+start)*.5,19.91-start-.03,hi,pi/2)
   for(let s of [-1,1])guard(16.808,Z+s*14.147,11.439,hi,pi/2)
   B(46.852,(hi+lo-.032)*.5,Z,.371,hi-lo-.032,39.967,middle)
   B(16.806,(hi+lo-.032)*.5,Z,.376,hi-lo-.032,39.94,granite)
   const fronts=[]
   if(!lod){
     fronts.push(function rentalShelves(){
       k.group(42.623,lo,Z,-pi/2,()=>rentalDisplay(k,a,legend))
     })
     // Rubber skate guards and padded return posts. Both gate centres
     // and the full stair landing remain open, including on tight turns.
     for(let s of [-1,1]){
       const z=Z+s*9.56
       B(41.522,lo+.007,z,1.987,.014,2.075,0x32383b)
       for(let t of [-1,1]){
         B(41.527,lo+.016,z+t*.946,1.937,.006,.031,0xc39457)
         B(X+w,lo+.552,z+t*1.09,.098,1.102,.116,0x303c44)
         B(X+w,lo+1.093,z+t*1.09,.112,.044,.124,red)
         B(X+w,lo+.115,z+t*1.09,.106,.146,.12,alloy)
       }
       for(let i=0;i<7;i++)B(40.694+i*.274,lo+.016,z,.008,.006,1.824,0x495255)
       B(X+w,lo+.035,z,.078,.07,2.043,0x687275)
     }
   }
   for(const s of [-1,1]){
     const z=Z+19.939*s
     B(31.83,(lo+.016)*.5,z+(lod?0:1.081)*s,29.92,.09-lo,.22,granite)
     if(lod)continue
     fronts.push(function diningFront(){
       k.group(31.83,lo,z,s>0?pi:0,()=>rinkBay(k,a,legend,'restaurant',s))
     },function concourse(){
       k.group(17.008,lo,Z+s*14.008,pi/2,()=>rinkBay(k,a,legend,'west',s))
       k.group(46.629,lo,Z+s*15.486,-pi/2,()=>rinkBay(k,a,legend,'east',s))
     })
   }
   if(!lod){
     k.group(42.623,lo,Z,-pi/2,()=>{
       B(0,2.102,.006,3.586,4.054,.064,middle)
       channelApi(k,a,0).stone(0,2.102,.049,3.572,4.047)
       for(let i=1;i<5;i++)B(0,i*.807,.053,3.519,.012,.013,0x877c6b)
       B(0,2.317,.07,3.051,.748,.087,bronze)
       legend(0,0,2.313,.118,2.981,.694)
       legend(3,0,1.773,.069,2.77,.236)
       for(const x of [-1.65,1.65])B(x,2.104,.063,.04,3.88,.032,brass)
     })
     shade(19.578,lo+.012,Z,6.161,15.326)
     k.phases(...fronts)
   }
 }
 // No flower cards in the medium shell. For a near arrival, prepare
 // 8,260 leaves in order, exposing no half-painted atlas on cancellation.
 function plantBorder(k,m){
   if(m.border)return
   // Six small transparent specimens share one map. A nested phase never
   // publishes a half-painted border to another Rockefeller job.
   const pi=Math.PI,r=k.rng(601)
   const paint=k.tex(768,512,c=>{
     const oval=(x,y,w,h,t,col)=>{
       c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,t,0,pi*2);c.fill()
     }
     const line=(x,y,u,v,d,col)=>{
       c.strokeStyle=col;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
     }
     const leaf=['#839839','#61983f','#617c30','#8eac44','#528137','#8eac46','#678b33']
     function shrub(i){
        const t=r()*pi*2,radius=Math.sqrt(r()),x=128+86*radius*Math.cos(t),y=132+90*radius*Math.sin(t)
        const w=6+r()*7,h=2+r()*3,a=.6*(r()-.5)
        const color=leaf[Math.floor(r()*leaf.length)]
        oval(x,y,25,25,t,i?'#255138':'#425321')
        for(let j=0;j<22;j++){
           const b=j*2.399+a,d=6+r()*21
           oval(x+d*Math.cos(b),y+d*Math.sin(b),w,h,b,i?
             ['#3e7846','#4f8653','#42652b','#6f8e43','#689146','#28603b'][j%6]:color)
           if(!(j%3))oval(x+(d+1)*Math.cos(b),y-2+d*Math.sin(b),w*.71,h*.263,b,'#ecff9069')
        }
     }
     function cedar(j){
        const h=(j+6)/131,y=11+h*236,x=128+Math.sin(j*37)*87*h**.75
        const d=(x-128)*.45
        line(127,y+.119*(246-y),x,y,3,'#24431a')
        for(let n=0;n<18;n++){
           const q=r(),bx=x-q*d+(r()-.5)*(4+23*h),by=y+13*q+(r()-.5)*28
           oval(bx,by,7+9*r(),1.8+1.47*r(),-pi*.5+(x-128)*.009+.65*(r()-.5),
            ['#2c5723','#355825','#53732e','#608533','#73962b','#275932'][n%6])
        }
     }
     function floret(i,n){
        const a=n*2.4,b=r(),x=128+101*Math.sqrt(b)*Math.cos(a),y=128+94*Math.sqrt(b)*Math.sin(a)
        if(i===3){
          const petal=['#f0c5be','#fff6cc','#f5ddde','#e88e92','#d18391','#f699bd'][n%6]
          oval(x,y+4,11,11,0,'#a75067')
          for(let t=0;t<4;t++){
             const q=pi*.5*t+a
             oval(x+6*Math.cos(q),y+6*Math.sin(q),6,4.56,q,petal)
          }
          oval(x,y,2.46,2.46,0,'#fdfaab')
        }else{
          const w=11+7*r()
          for(let t=0;t<10;t++){
             const q=pi*.2*t+a
             oval(x+w*.63*Math.cos(q),y+w*.63*Math.sin(q),w*.63,3.62,q,t%2?'#fddd28':'#ffd051')
          }
          oval(x,y,5.41,5.41,0,'#984119')
          oval(x-1,y-2,3.6,2.1,0,'#efa624')
        }
     }
     function lilies(j){
        const x=42+r()*172,y=51+r()*153,w=14+r()*24
        oval(x,y,w,w*.78,.17,'#254b26')
        oval(x,y-3,w,w*.78,.17,['#639843','#4d7c3a','#4d8b4a','#81aa53'][j%4])
        for(let i=0;i<9;i++){
           const t=i*.74
           line(x,y-3,x+.92*w*Math.cos(t),y-3+.647*w*Math.sin(t),1.37,'#adcb7377')
        }
        if(!(j%9)){
           for(let i=0;i<7;i++){
              const q=i*.897
              oval(x+9*Math.cos(q),y+8*Math.sin(q),10,4,q,'#f8efdc')
           }
           oval(x,y,5,5,0,'#ffd995')
        }
     }
     c.lineCap='round'
     for(let i=0;i<6;i++){
       const count=[102,96,125,136,40,28][i],step=i===3?36:12
       for(let j=0;j<count;j+=step)k.phases(function summerLeaves(){
         c.save();c.translate(i%3*256,i<3?0:256)
         c.beginPath();c.rect(5,6,246,244);c.clip()
         for(let n=j;n<Math.min(j+step,count);n++){
            if(i<=1)shrub(i)
            else if(i===2)cedar(n)
            else if(i===5)lilies(n)
            else floret(i,n)
         }
         c.restore()
       })
     }
   },true)
   k.phases(function borderReady(){
     m.border||=new k.T.MeshStandardMaterial({map:paint,emissiveMap:paint,emissive:0x777767,alphaTest:.4,side:k.T.DoubleSide,roughness:.896})
   })
 }
 // The striped umbrellas grow from sockets on the inside of the stone
 // ledge. Pedestrian space and the seating line remain unobstructed.
 function channelParasol(k,a,x,z){
   const {R,m}=a,T=k.T,dome=new T.BufferGeometry(),v=[],colors=[],uv=[]
   const white=new T.Color(0xfdf5de),blue=new T.Color(0x00afbc)
   const point=(i,r,drop)=>[x+r*Math.cos(i*Math.PI/6),3.588-drop,z+r*Math.sin(i*Math.PI/6)]
   const face=(a,b,c,tint)=>{
      v.push(...a,...b,...c)
      for(let n=0;n<3;n++){colors.push(tint.r,tint.g,tint.b);uv.push(0,0)}
   }
   R(x,1.086,z,x,3.666,z,.032,0x88623c,6)
   R(x,3.483,z,x,3.625,z,.066,brass,8)
   for(let i=0;i<12;i++){
      const tint=i%2?blue:white
      const A=point(i,1.314,.603),B=point(i+1,1.314,.603)
      const L=point(i,.481,.282),H=point(i+1,.481,.282)
      face(point(i,0,0),H,L,tint)
      face(L,H,B,tint);face(L,B,A,tint)
      R(x,3.481,z,...A,.016,0xd9c69a,4)
      R(x,2.991,z,...L,.013,0xa58c68,4)
      // Scalloped trim follows the straight outside edge of the rib.
      let p=A,q=[A[0],A[1]-.059,A[2]]
      for(let j=1;j<=4;j++){
         const t=j/4,n=A.map((e,g)=>e+(B[g]-e)*t),u=[n[0],n[1]-.059-.109*Math.sin(t*Math.PI),n[2]]
         face(p,n,q,tint);face(q,n,u,tint);p=n;q=u
      }
   }
   dome.setAttribute('position',new T.Float32BufferAttribute(v,3))
   dome.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   dome.setAttribute('uv',new T.Float32BufferAttribute(uv,2));dome.computeVertexNormals()
   k.add(dome,m.cloth)
 }
 // Chambellan's six fountains. Basin numbering here runs west to east.
 // Continuous rings make a single cast skin over each flared jaw, torso,
 // arm or fin. The tapered contours need very few samples at this scale.
 function fountainhead(k,m,i){
   const T=k.T,p=[],c=[],f=[]
   if(!m.bronzeRiders){
      const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.339,metalness:.422})
      material.name='Channel Gardens • bronze fountainheads'
      material.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 V=normalize(vViewPosition);
          vec3 refl=inverseTransformDirection(reflect(-V,normal),viewMatrix);
          float rim=pow(1.-clamp(dot(normal,V),0.,1.),3.);
          float sky=smoothstep(.417,.77,refl.y);
          float brass=pow(max(0.,dot(refl,vec3(.312,.914,.256))),28.);
          vec3 reflection=mix(vec3(.037,.044,.032),vec3(.246,.325,.409),sky);
          reflection+=brass*vec3(.292,.224,.137);
          outgoingLight+=reflection*(.436+.586*rim)+diffuseColor.rgb*.176;
          #include <opaque_fragment>`)
      }
      m.bronzeRiders=material
   }
   const side=new T.Vector3(),dir=new T.Vector3(),other=new T.Vector3()
   const tint=[0x504e45,0x4b594e,0x716344,0x303d37,0x4d5d56].map(v=>new T.Color(v))
   function profile(points,n=7,ink=0){
     const {r,g,b}=tint[ink],start=p.length/3
     for(let j=0;j<points.length;j++){
        const a=points[Math.max(0,j-1)],q=points[Math.min(points.length-1,j+1)]
        const [x,y,z,rx,ry=rx]=points[j]
        dir.set(q[0]-a[0],q[1]-a[1],q[2]-a[2]).normalize()
        if(!j){
           side.set(0,0,1)
           if(Math.abs(dir.z)>.89)side.set(0,1,0)
        }
        side.addScaledVector(dir,-side.dot(dir))
        if(side.lengthSq()<.003)side.set(1,0,0).addScaledVector(dir,-dir.x)
        side.normalize();other.crossVectors(dir,side)
        for(let l=0;l<n;l++){
           const u=2*Math.PI*l/n,ca=Math.cos(u),sa=Math.sin(u)
           const a=rx*ca,d=ry*sa
           p.push(x+side.x*a+other.x*d,y+side.y*a+other.y*d,z+side.z*a+other.z*d)
           const h=.937+.217*(side.y*ca+other.y*sa)+.116*Math.sin((l+j)*.538)
           c.push(r*h,g*h,b*h)
           if(j){
             const j0=start+(j-1)*n,A=j0+l,B=j0+(l+1)%n
             f.push(A,B,A+n,A+n,B,B+n)
           }
        }
     }
   }
   // Paired jaws around the actual origin of the jet. The tails,
   // curled dorsal crests and gill fins vary from west to east.
   const long=i===1||i===2,w=i===0||i===5?.117:.087
   profile([[.538,.18,0,.028],[.344,.143,0,.059,.071],[.236,.134,0,.132,.113],
            [.069,.153,0,.162,.148],[-.107,.163,0,.139,.132],[-.323,.206,0,.113,.105],
            [-.416,.234,0,.121,.117],[-.459,.251,0,.106,.084]],10,4)
   profile([[-.355,.211,0,.087,.071],[-.431,.267,0,.132,.084],[-.506,.313,0,w,.041],
            [-.569,.353,0,w*.69,.029],[-.62,long?.371:.422,0,.024,.021],[-.634,long?.383:.439,0,.004]],9,0)
   profile([[-.351,.174,0,.081,.068],[-.434,.171,0,.112,.055],[-.536,.18,0,w,.028],
            [-.605,.208,0,w*.584,.019],[-.647,.237,0,.002]],8,4)
   for(let s of [-1,1]){
      profile([[-.46,.312,s*.099,.001],[-.448,.31,s*.108,.033],[-.425,.302,s*.119,.032],[-.411,.299,s*.117,.003]],7,2)
      profile([[-.447,.31,s*.133,.001],[-.439,.31,s*.138,.018],[-.423,.305,s*.136,.006]],7,3)
      for(let j=0;j<3;j++){
         const x=j*.032
         profile([[-.394+x,.294,s*.075,.004],[-.373+x,.211,s*.128,.012],[-.327+x,.168,s*.112,.004]],5,j%2?4:2)
         profile([[.087,.182,s*.132,.004],[.179,.157+j*.029,s*.166,.021],[.289,.153+j*.042,s*.239,.01]],5)
      }
   }
   const up=i%2?.334:.182
   profile([[.215,.153,0,.087],[.347,up,0,.066],[.442,up+.085,0,.044],[.541,up+.168,0,.093,.037],[.617,up+.229,0,.114,.01]],7,1)
   for(let j=-3;j<=3;j++)profile([[.413,up+.072,0,.004],[.527,up+.146,j*.028,.014],[.646+.038*Math.abs(j),up+.193+.019*Math.abs(j),j*.044,.002]],4,0)
   const triton=i===0||i===1||i===5
   const lean=[.141,.145,-.055,.018,.087,-.032][i]
   const turn=[.503,.063,.159,.454,-.263,.016][i],h=i===5?.667:i<2?.58:.615
   const C=Math.cos(turn),S=Math.sin(turn)
   const local=rows=>rows.map(([x,y,z,r,d])=>[x*C+z*S,y,z*C-x*S,r,d??r])
   const bust=(rows,n,ink)=>profile(local(rows),n,ink)
   const W=triton?.143:.121
   bust([[0,.203,0,.047],[.021,.265,0,.134,.086],[0,.325,0,.111,.087],
         [-lean*.39,.389,0,W*.67,.067],[-lean*.75,h-.112,0,W*.82,.082],
         [-lean,h-.051,0,W,.091],[-lean,h+.007,0,W*.854,.075],
         [-lean-.012,h+.053,0,.058,.047],[-lean-.026,h+.09,0,.038]],10,0)
   for(let s of [-1,1]){
      const y=i===3&&s>0?.294:.261
      profile([[.03,.29,.077*s,.038],[-.048,.278,.134*s,.083],[-.136,y,.167*s,.064],
               [-.183,y-.028,.186*s,.052],[-.158,.143,.184*s,.041],[-.097,.074,.169*s,.041],
               [-.065,.042,.165*s,.022]],7,1)
      bust([[-lean+.024,h+.032,.041*s,.006],[-lean-.057,h+.002,.082*s,.014],[-lean-.059,h-.013,.121*s,.003]],5,2)
   }
   // Profile inclines with the pose, with individually swept locks.
   const hx=-lean-.057,head=h+.114,tilt=i===5?.037:i===3?.001:-.019
   bust([[hx-.019,head-.078,0,.043,.044],[hx-.033,head-.054,0,.059,.061],
      [hx,head-.016,0,.069,.079],[hx,head+.035,0,.076,.084],
      [hx+.006,head+.066,0,.062,.061],[hx+.011,head+.084,0,.004]],10,0)
   bust([[hx-.077,head+.035+tilt,0,.008],[hx-.089,head-.006+tilt,0,.016],
      [hx-.106,head-.019+tilt,0,.005]],6,2)
   for(let s of [-1,1]){
      bust([[hx-.083,head+tilt+.014,.002*s,.004],[hx-.081,head+tilt+.014,.033*s,.011],[hx-.054,head+tilt,.056*s,.002]],5,3)
      bust([[hx-.093,head+tilt-.039,.002*s,.006],[hx-.076,head+tilt-.034,.029*s,.004]],4,3)
   }
   const hair=triton&&i!==1?.093:.196
   for(let j=-3;j<=3;j++){
      const y=head-.006*j*j
      bust([[hx-.067,y+.061,.018*j,.006],[hx+.019,y+.081,.023*j,.018],
            [hx+.081,y+.052,.022*j,.023],[hx+hair,y+(i===2?.117:.034),.015*j,.003]],5,j%2?3:1)
   }
   // Elbows and hands by pose. Each pair is relative to its own shoulder.
   const gestures=[
     [[.093,-.027,-.294],[.202,-.177,-.36],[-.175,-.09,.289],[-.321,-.154,.25]],
     [[-.105,-.028,-.22],[-.346,-.094,-.122],[.034,-.118,.21],[-.164,-.25,.151]],
     [[-.091,-.106,-.261],[-.169,-.121,-.048],[.138,.102,.238],[.042,.159,.067]],
     [[-.083,-.069,-.235],[-.133,-.157,-.024],[.043,.093,.251],[.012,.163,.064]],
     [[-.093,-.123,-.189],[-.281,-.291,-.077],[.145,-.045,.211],[.222,-.079,.14]],
     [[-.179,.048,-.161],[-.278,.213,-.033],[-.206,.07,.14],[-.256,.232,.043]]
   ][i]
   for(let l=0;l<2;l++){
      const E=gestures[l*2],H=gestures[l*2+1],s=l?1:-1
      const A=[0,-.005,W*s*.853]
      function pt(u,v,t,b){return [u[0]*(1-t)+v[0]*t-lean,h+u[1]*(1-t)+v[1]*t,u[2]*(1-t)+v[2]*t,b]}
      const D=triton?.053:.042
      bust([pt(A,E,-.12,.019),pt(A,E,.13,D),pt(A,E,.49,D*.83),pt(A,E,.98,D*.621),pt(E,H,.32,D*.712),
            pt(E,H,.81,.019),pt(E,H,1,.029),pt(E,H,1.141,.007)],7,0)
   }
   if(i===5){
      bust([[hx-.087,head-.033+tilt,0,.017],[-lean-.201,h+.161,0,.034],
            [-lean-.258,h+.231,0,.058],[-lean-.296,h+.302,0,.075],[-lean-.304,h+.329,0,.114]],11,1)
      for(let j=0;j<4;j++)bust([[-lean-.275+j*.02,h+.2,-.063,.003],[-lean-.296+j*.02,h+.247,-.038,.016],[-lean-.334+j*.02,h+.31,-.054,.002]],5,2)
   }
   const shell=new T.BufferGeometry()
   shell.setAttribute('position',new T.Float32BufferAttribute(p,3))
   shell.setAttribute('color',new T.Float32BufferAttribute(c,3))
   shell.setIndex(f);shell.computeVertexNormals()
   k.add(shell,m.bronzeRiders)
 }
 // Herbaceous borders, inset fountainheads and a low band of perimeter seating.
 function summer(k,a,lod){
  const {T}=k,{B,R,m}=a,rand=k.rng(19350801),pi=Math.PI
  if(!m.spray){
   m.spray=new T.MeshBasicMaterial({color:0xd8f4ff,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
   m.spray.onBeforeCompile=s=>{
    s.uniforms.summerTime=k.time||{value:0}
    s.vertexShader='varying vec2 arcUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      arcUV=uv;`)
    s.fragmentShader='varying vec2 arcUV;uniform float summerTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float t=arcUV.x*42.-summerTime*12.;
      float v=.41+.29*sin(arcUV.y*7.+t)+.29*cos(arcUV.y*12.-t*2.);
      float crest=arcUV.x>16.?1.-abs(arcUV.y*2.-1.):1.;
      diffuseColor.a*=mix(.38,1.,crest)*(.59+.52*v);
      outgoingLight*=mix(.49,1.,crest)*(.671+.581*v);
      #include <opaque_fragment>`)
   }
   // k.frame() is shared by sibling jobs. Only invert our uniform copy.
   const gardenFrame=k.frame().clone().invert()
   m.pool.onBeforeCompile=s=>{
    k.night?.emission(s)
    s.uniforms.gardenFrame={value:gardenFrame}
    s.uniforms.poolTime=k.time||{value:0}
    s.fragmentShader='uniform float poolTime;uniform mat4 gardenFrame;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 world=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
      float a=sin(world.z*23.+world.x*3.73+poolTime*2.);
      float b=cos(world.x*30.+a*2.+poolTime*2.);
      float f=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),2.);
      outgoingLight=mix(outgoingLight*.73,vec3(.432,.64,.783),.163+.35*f+.134*a*b);
      outgoingLight+=.187*pow(max(0.,b*a),4.);
      // Reflect the two actual garden elevations about the rippling pool,
      // including the opening to the sky beyond the long edges.
      vec3 q=(gardenFrame*vec4(world,1.)).xyz;
      if(q.x>48.){
        vec3 eye=normalize((gardenFrame*vec4(world-cameraPosition,0.)).xyz);
        vec3 r=reflect(eye,normalize(vec3(.017*a+.012*b,1.,.023*b+.015*cos(q.x*6.+a))));
        float distanceToWall=(8.59-sign(r.z)*(q.z+5.577))/max(.001,abs(r.z));
        vec3 hit=q+distanceToWall*r;
        vec3 mirror=vec3(.546,.725,.877);
        #ifdef CITY_INTERIOR
          mirror=nxOutside(mirror);
        #endif
        if(hit.x>53.&&hit.x<113.&&hit.y<27.8){
           vec2 st=vec2((hit.x-53.)*.3,(hit.y-6.463)*.2364);
           vec2 bay=fract(st);
           float lit=smoothstep(.224,.261,abs(bay.x-.5))+smoothstep(.528,.617,bay.y);
           mirror=mix(vec3(.066,.103,.133),vec3(.358,.325,.241),min(1.,lit));
           if(hit.y<6.46)mirror*=.483;
           #ifdef CITY_INTERIOR
             float activeBay=1.-min(1.,lit);
             float trade=step(hit.y,5.2);
             float room=step(.72,nxChoice(vec3(floor(st),sign(r.z)*38.)).x);
             vec3 gold=mix(vec3(.91,.739,.523),vec3(.88,.522,.212),trade);
             float light=activeBay*max(room*.53,trade*.91);
             mirror=nxOutside(mirror)+nxCycle.x*gold*light;
           #endif
        }
        float surround=smoothstep(.36,1.14,abs(q.z+5.577)+a*.074);
        float jitter=.51+.24*a+.25*b;
        vec3 bottom=mix(vec3(.024,.083,.068),vec3(.045,.161,.104),jitter);
        bottom+=.081*pow(max(.0,b*a),6.);
        #ifdef CITY_INTERIOR
           float d=abs(mod(q.x-57.56+4.678,9.356)-4.678)-2.78;
           float splash=exp2(-1.69*(d*d+pow(abs(q.z+5.577),2.)));
           bottom+=vec3(.13,.138,.089)*splash*(.52+jitter)*nxCycle.x;
        #endif
        float grazing=pow(1.-clamp(-eye.y,0.,1.),3.);
        outgoingLight=mix(bottom,mirror,.141+.612*grazing);
        outgoingLight=mix(outgoingLight,vec3(.033,.062,.035),surround*(.39+.36*jitter));
      }
      #include <opaque_fragment>`)
   }
  }
  const M=new T.Matrix4(),v=(x,y,z)=>new T.Vector3(x,y,z),g=new T.PlaneGeometry()
  const gFlower=new T.PlaneGeometry(1,1,3,3)
  for(let j=0;j<gFlower.attributes.position.count;j++){
     const {position:p}=gFlower.attributes,x=p.getX(j),y=p.getY(j)
     p.setZ(j,.196-.889*(x*x+y*y))
  }
  gFlower.computeVertexNormals()
  function clump(x,y,z,w,h,cell=0,n=3){
    const u=cell%3/3,v0=cell<3?.5:0
    const flower=cell===3||cell===4,geo=flower?gFlower:g
    const attr=geo.attributes
    for(let i=0;i<attr.position.count;i++){
      const U=attr.position.getX(i)+.5,V=attr.position.getY(i)+.5
      attr.uv.setXY(i,u+(3+U*250)/768,v0+(3+V*250)/512)
    }
    const spin=rand()*pi,cedar=cell===2
    for(let j=0;j<n;j++){
      const pitch=cell===5?-pi*.5:cedar?.117*(rand()-.5):flower?-.37-rand()*.492:(rand()-.69)*1.62
      const theta=spin+(flower?2:1)*pi*j/n+rand()*.33
      M.makeRotationFromEuler(new T.Euler(pitch,theta,(rand()-.5)*(cedar?.113:.629),'YXZ'))
      k.add(geo,m.border,M.scale(v(w,h,w)).setPosition(x,y,z))
    }
  }
  const oval=new T.SphereGeometry(1,6,4)
  function egg(x,y,z,w,h,d,mat,t){
    k.add(oval,mat,M.makeRotationZ(t||0).scale(v(w,h,d)).setPosition(x,y,z))
  }
  for(let i=0;i<planterRows.length;i++)k.phases(function basin(){
    const x=planterRows[i]
    B(x,.629,-5.577,8.287,.663,4.61,granite)
    B(x,.946,-5.577,8.385,.187,4.692,pale)
    B(x,1.055,-5.577,7.675,.052,2.393,m.pool)
    if(lod)return
    for(const side of [-1,1])k.night?.light(x+2.78*side,1.257,-5.577,0xffdfa7,.873,'wash')
    for(let s of [-1,1]){
      const z=-5.577+s*1.732
      B(x,1.072,z,7.883,.114,.969,0x404329)
      B(x,.728,-5.577+s*2.311,8.286,.091,.086,bronze)
      for(let j=-2;j<=2;j++){
        const px=x+j*1.65,back=-5.577+s*2.322
        B(px,.568,back,1.627,.299,.047,0x5b594f)
        B(px,.39,back,1.636,.034,.064,0x222e31)
        B(px,.787,back,1.639,.018,.049,0x967553)
      }
      // Bronze-edged stone seat centered on each raised border, clear
      // of the garden doors and the cross passages between the six basins.
      const edge=-5.577+s*2.485
      B(x,.797,edge,3.46,.121,.412,limestone)
      B(x,.731,edge,3.497,.029,.426,bronze)
      for(let n of [-1.457,0,1.457])B(x+n,.552,edge,.137,.361,.263,middle)
      a.shade(x,.313,edge,4.16,.87)
      for(let n of [-1,1]){
         const y=x+n*3.696
         B(y,.888,-5.577+s*2.38,.47,.089,.074,bronze)
         B(y,.884,-5.577+s*2.422,.398,.046,.022,m.pearl)
      }
      // Alternate aromatic planting, pink domes, yellow drifts and
      // sculptural clipped conifers. Leave the axial views to the bronze
      // figures open and keep the foliage inboard of the seat edge.
      for(let j=-7;j<=7;j++){
         const t=x+j*.493,dx=t+.118*(rand()-.5),h=.474+.334*rand()+.137*Math.cos(i+j)
         const a=Math.abs(j)>3
         clump(dx,1.102+h*.408,z-s*.068,.915,h+.314,a?1:0)
         clump(dx-.144,1.341,z+s*.218,.781,.731,j%2?0:1,2)
         if(j%4===1||j===-2){
            const H=.913+.314*rand()
            clump(t,1.117+H*.5,z-s*.039,.832,H*1.273,1,4)
            for(let l=-1;l<=1;l++)clump(t+l*.227,1.008+H-.203*Math.abs(l),z+s*(l*.108+.168),.239,.229,3)
         }else if(j%3!==0||i%2){
            for(let dir of [-1,1])clump(t+dir*.16,1.268+h*(.468+.147*rand()),z+s*(.221+dir*.086),.289,.271,4,2)
         }
         if((j+i)%3===0)clump(t-.183,1.104,z-s*.763,.717,.724,5,1)
      }
      for(let dir of [-1,1]){
         const q=x+dir*3.497,h=1.613+rand()*.571+(dir===1?.156:0)
         clump(q,1.054+h*.5,z,1.134,h,2,6)
         clump(q-.154,1.386,z,.956,.768,0,2)
         if(dir===1&&(i===1||i===2))channelParasol(k,a,x+s*1.433,-5.577+s*2.177)
      }
      for(let j=0;j<3;j++)clump(x+s*3.662,1.249,-6.283+j*.61,.921,.467+rand()*.318,1)
      for(let j=0;j<3;j++)clump(x+s*3.13,1.092+j*.009,-6.1+j*.59,.787,.8,5,1)
    }
    k.group(x+2.65,1.045,-5.578,0,()=>{
      R(0,.021,0,0,.117,0,.253,0x424339,12)
      for(let s of [-1,1]){
         clump(.19,.173,s*.392,.753,.328,1)
         clump(.393,.224,s*.181,.581,.312,0,2)
      }
      // Fine broken water strands instead of a wide opaque ribbon.
      const p=[],uv=[],f=[]
      for(let n=0;n<3;n++){
        const start=p.length/3
        for(let j=0;j<=22;j++){
          const t=j/22,h=.289+4*t*(1-t)*(.471+.026*(i%3)+.026*n)-.25*t
          for(let d of [-1,1]){
             const r=n===1?.052+.093*t:.018+.019*t
             p.push(-.564-(3.541+n*.05)*t,h+d*(n===1?.049:.016),(n-1)*(.012+.089*t)+d*r)
             uv.push(20+t*(2+n*.311),(d+1)/2)
          }
          if(j){const q=start+2*j;f.push(q-2,q,q-1,q-1,q,q+1)}
        }
      }
      const stream=new T.BufferGeometry()
      stream.setAttribute('position',new T.Float32BufferAttribute(p,3))
      stream.setAttribute('uv',new T.Float32BufferAttribute(uv,2));stream.setIndex(f)
      k.add(stream,m.spray)
      for(let n=0;n<7;n++)egg(-4.461+rand()*.563,.063,-.174+rand()*.414,.156,.024+rand()*.076,.093,m.spray)
      k.phases(function bronzeRider(){fountainhead(k,m,i)})
    })
  })
  if(!lod)k.phases(function plantedEnds(){for(let s of [-1,1]){
    for(let q=0;q<2;q++){
      const z=-5.59+s*(10.1+q*1.19)
      for(let i=0;i<7;i++)clump(10.3+i*.856,1.219,z,1.42,1.667,i%4===0)
      B(12.809,.629,z,6.288,.657,1.087,granite)
      B(12.809,.951,z,6.392,.083,1.118,pale)
    }
  }})
 }
 lm.rockefellerPlaza={...site,phased:true,phaseMid:true,bins:['1090166','1090167'],
  rink:{x:rinkX,z:rinkZ,y:lower+.065,w:iceW,l:iceL,r:iceR,edge},skaterCount,skater,
  walls:[rect(19.66,rinkZ,4.84,10.15),...planterRows.flatMap(x=>[rect(x,-5.577,8.344,4.717),rect(x,-5.577,3.468,5.399)]),
   ...[-1,1].map(s=>rect(12.81,-5.59+s*10.695,6.32,2.26))],
  block(x,z){
    if(x<16.37||x>47.19||z<deckN-.27||z>deckS+.27)return false
    const h=Math.abs(z-rinkZ)
    if(h>=19.56&&x>16.57&&x<47)return true
    if(x<=17.42)return x>=16.47
    if(x>46.39&&x<=47.13&&h>start-.16)return true
    if(x>42.365&&x<42.927&&h<finish+.14)return true
    const gate=x>rinkX&&h>8.617&&h<10.493
    return !gate&&Math.abs(edge(x,z))<.224
  },
  walk(x,z){
   if(x< -3.72||x>113.64||z< -35.99||z>24.76)return
   if(x>52.6&&(z< -14.58||z>3.41))return
   if(x>deckW&&x<deckE&&(z<deckN||z>deckS))return
   if(x>deckW&&x<deckE&&z>=deckN&&z<=deckS){
      if(x>42.663)return descent(z)
      return lower+(edge(x,z)<0 ? .065:0)
   }
   if(x>=-1.84&&x<=deckW&&z>=-35.28&&z<=23.94)return upper
   if(x>=-2.31&&x< -1.84&&Math.abs(z-pz)>3.7755&&z>=-35.28&&z<=23.94)return .168
   if(x>=deckE&&x<=109.27&&z>=-14.689&&z<=3.494)return upper
   if(x>=deckE&&x<=47.97&&z>=deckN&&z<=deckS)return upper
   if(x>109.27&&x<=113.64&&z>=-14.689&&z<=3.494)return upper-(upper-.056)*(x-109.27)/4.37
   return .043
  },
  build(k,b,lod=0){
   frame(k,b,()=>{
    if(lod===2){
      k.box(31.825,-2.19,rinkZ,29.76,3.81,39.92,0xc2d1d3)
      for(let s of [-1,1]){
         k.box(31.87,.492,rinkZ+s*25.041,30.32,.937,10.12,0x536b3d)
         k.box(43.898,1.732,rinkZ+s*26.841,2.763,3.517,3.183,0x414743)
      }
      return
    }
    prepareLettering(k,function plazaSurfaces(){
    const a=api(k,lod),{B,P,R,art,tiles,shrub,m}=a
    frozen(k,a,b)
    if(!lod)k.phases(function rinkStone(){channelSkins(k,a.m)},function fabric(){international(k,m)})
    k.phases(function westPlaza(){
    // Four pavement patches terminate at the exact ground opening.
    const lay=(x0,x1,z0,z1)=>tiles((x0+x1)*.5,(z0+z1)*.5,x1-x0,z1-z0)
    lay(-4.605,deckW,-35.951,24.759);lay(deckE,113.985,-35.951,24.759)
    lay(deckW,deckE,-35.951,deckN);lay(deckW,deckE,deckS,24.759)
    B(7.57,.151,-5.67,18.82,.289,59.222,middle);tiles(7.57,-5.67,18.82,59.222,upper)
    for(const [a,b] of [[-35.28,pz-3.7755],[pz+3.7755,23.94]])
       B(-2.075,.057,(a+b)*.5,.47,.222,b-a,middle)
    B(77.97,.15,-5.6,62.6,.292,18.182,middle);tiles(77.97,-5.6,62.6,18.195,upper)
    const slope=new k.T.BufferGeometry()
    slope.setAttribute('position',new k.T.Float32BufferAttribute([109.27,upper,-14.6975,109.27,upper,3.4975,113.64,.056,3.4975,113.64,.056,-14.6975],3))
    slope.setAttribute('uv',new k.T.Float32BufferAttribute([0,0,0,2.757,.662,2.757,.662,0],2))
    slope.setIndex([0,1,2,0,2,3]);k.add(slope,m.deck)
    for(const [from,to] of [[deckN,-14.6975],[3.4975,deckS]]){
      B(47.32,.15,(from+to)*.5,1.3,.293,to-from,middle)
      tiles(47.32,(from+to)*.5,1.3,to-from,upper)
    }
    for(let s of [-1,1])k.phases(function sideGarden(){gardenTerrace(k,a,lod,s)})
    if(!lod)plantBorder(k,m)
    k.phases(function lowerPromenade(){parade(k,a,lod)},function gardenFountains(){summer(k,a,lod)},function rinkAndSculpture(){
    prometheus(k,a,lod)
    },function seasonalFigures(){
    if(!lod){
     for(let s of [-1,1]){
        const z=-5.577+s*2.935
        B(81.1,.305,z,55.88,.01,.111,granite)
        B(81.1,.308,z+s*.075,55.88,.018,.022,bronze)
        for(let x of planterRows)for(let i=-2;i<=2;i++)B(x+i*1.768,.312,z,.033,.013,.117,alloy)
     }
     flags(k,a)
     k.phases(function rinkVisitors(){
       skaters(k,b,m)
       for(let x of planterRows)a.shade(x,.309,-5.58,13.1,8.01)
     })
    }
    })
    })
    })
   })
  }}
 // The International Building and its court opposite the cathedral.
 function atlasFigure(k,a,lod){
  const {T}=k,{B,R,m}=a,pi=Math.PI
  function cast(band){
    const mat=new T.MeshStandardMaterial({color:band?0x62523b:0x61543e,roughness:band?.284:.244,metalness:.724})
    const frame=k.frame().clone().invert()
    mat.customProgramCacheKey=()=>'atlas.cast.2'
    mat.onBeforeCompile=shader=>{
       shader.uniforms.atlasFrame={value:frame}
       const vars='uniform mat4 atlasFrame; varying vec3 atlasPosition;\n'
       shader.vertexShader=vars+shader.vertexShader.replace('#include <project_vertex>',`
          atlasPosition=(atlasFrame*modelMatrix*vec4(position,1.)).xyz;
          #include <project_vertex>`)
       shader.fragmentShader=vars+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 aDir=normalize(vViewPosition);
          vec3 aReflect=mat3(atlasFrame)*inverseTransformDirection(reflect(-aDir,normal),viewMatrix);
          vec3 aN=mat3(atlasFrame)*inverseTransformDirection(normal,viewMatrix);
          float aF=pow(1.-clamp(dot(normal,aDir),.0,1.),2.);
          float aRim=pow(max(.0,aReflect.y),3.5);
          float aStrip=pow(max(.0,dot(aReflect,normalize(vec3(-.414,.268,.829)))),15.);
          float aGold=pow(max(.0,dot(aReflect,normalize(vec3(.347,-.411,.856)))),24.);
          float aSoft=max(0.,dot(aN,normalize(vec3(.545,.433,.87))));
          float aBronze=clamp((7.252-atlasPosition.y)*2.7,0.,1.);
          // Verdigris grazes the upper support and oxidised sides of the
          // bands. The polished shin catches the pedestal's amber uplights.
          vec3 p=atlasPosition*vec3(31.2,17.1,19.2);
          float aAging=.557+.243*sin(p.x+p.z)*sin(p.y)+.071*cos(3.33*p.x);
          float aGreen=exp(-1.69*pow(abs(atlasPosition.y-6.917),2.))*aAging;
          float lamp=max(0.,-aReflect.y)*max(0.,aReflect.z);
          vec3 aPatina=mix(vec3(.018,.017,.014),vec3(.048,.104,.087),aGreen);
          vec3 aSky=vec3(.612,.782,.867)*(.091*aF+.291*aRim+.573*aStrip);
          vec3 aTorch=vec3(.998,.713,.386)*(.358*aGold+.032*aF)
                     +vec3(1.,.673,.187)*(.794*pow(lamp,2.)*(1.-smoothstep(3.12,4.95,atlasPosition.y)));
          vec3 aFill=vec3(.137,.126,.086)*aSoft*(.616+.141*aAging);
          float arch=smoothstep(6.842,7.43,atlasPosition.y);
          float hard=pow(max(0.,dot(aReflect,normalize(vec3(-.493,.287,.82)))),92.);
          vec3 metal=outgoingLight*.696+aPatina+(aSky+aTorch+aFill)*(.361+.549*aBronze);
          outgoingLight=metal*(.876-.49*arch)+vec3(.7,.786,.903)*hard*.413;
          #include <opaque_fragment>`)
    }
    return mat
  }
  const metal=m.atlasMetal??=cast(false),bronze=m.atlasBand??=cast(true),dark=0x2c312d
  const shape=new T.SphereGeometry(1,lod?6:12,lod?4:8),M=new T.Matrix4(),q=new T.Quaternion(),v=(...p)=>new T.Vector3(...p)
  function form(a,b,r,d=r,col=metal){
   let p=v(...a),u=v(...b),t=u.clone().sub(p)
   k.add(shape,col,M.compose(p.lerp(u,.5),q.setFromUnitVectors(v(0,1,0),t.clone().normalize()),v(r,t.length()*.609,d)))
  }
  B(0,.142,0,4.41,.226,3.59,granite)
  B(0,.284,0,4.436,.057,3.615,0x948e83)
  B(0,.593,0,4.197,.572,3.371,0x6e6b64)
  B(0,.902,0,4.256,.088,3.446,0x8e8a80)
  B(0,1.837,0,1.911,1.795,1.684,0x949088)
  B(0,2.775,0,1.963,.118,1.742,bronze)
  // One foot hangs behind the pedestal. The opposite knee bears the
  // forward load. A tapered loft keeps the abdomen and rib cage continuous.
  const sections=[
    [4.474,-.118,.286,.291],[4.581,-.141,.484,.351],[4.784,-.154,.514,.369],
    [4.945,-.099,.439,.328],[5.126,.016,.431,.366],[5.39,.211,.478,.346],
    [5.685,.358,.542,.38],[5.936,.451,.666,.417],[6.109,.494,.658,.376],
    [6.206,.523,.439,.329],[6.279,.554,.213,.22]
  ]
  const ringCount=lod?12:32,xyz=[],index=[]
  const lobe=(x,y)=>Math.exp(-x*x-y*y)
  for(let j=1;j<sections.length;j++){
    const n=lod?1:4
    for(let h=j===1?0:1;h<=n;h++){
       const [y,z,w,d]=sections[j-1].map((u,i)=>u+(sections[j][i]-u)*h/n)
       for(let i=0;i<ringCount;i++){
          const t=i*2*pi/ringCount,co=Math.cos(t),sn=Math.sin(t),x=co*w
          const b=xyz.length/3,c=i===ringCount-1?b+1-ringCount:b+1
          let bulge=0
          if(sn>0&&!lod){
             const u=Math.abs(x)
             bulge=.221*lobe((u-.277)/.252,(y-5.972)/.168)
                  +.074*lobe((u-.417)/.158,(y-5.697)/.192)
                  +.067*lobe((u-.315)/.118,(y-5.302)/.313)
                  -.022*lobe(x/.038,(y-5.57)/.58)
             for(let q=0;q<4;q++)bulge+=.099*lobe((u-.136)/.116,(y-5.062-.184*q)/.091)
          }
          xyz.push(x,y,z+sn*(d+bulge))
          if(b>=ringCount)index.push(b-ringCount,b,c,c,c-ringCount,b-ringCount)
       }
    }
  }
  function castSurface(xyz,index){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setIndex(index);g.computeVertexNormals()
    k.add(g,metal,M.identity())
  }
  castSurface(xyz,index)
  function contour(P){
    const points=P.map(r=>v(...r.slice(0,3))),p=[],ix=[],n=lod?8:14
    for(let j=0;j<points.length;j++){
       const center=points[j]
       const tangent=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(j-1,0)]).normalize()
       const X=tangent.clone().cross(v(0,0,1)).normalize()
       const Z=X.clone().cross(tangent).normalize()
       for(let i=0;i<n;i++){
          const t=i*2*pi/n,b=p.length/3,c=i===n-1?b+1-n:b+1
          const at=center.clone().addScaledVector(X,Math.cos(t)*P[j][3]).addScaledVector(Z,Math.sin(t)*P[j][4])
          p.push(...at.toArray())
          if(j)ix.push(b-n,b,c,c,c-n,b-n)
       }
    }
    castSurface(p,ix)
  }
  const between=(a,b,t,r,d)=>a.map((x,i)=>x+(b[i]-x)*t).concat([r,d])
  for(let s of [-1,1]){
    const foot=s>0?[.564,2.974,.616]:[-.716,2.722,-1.01]
    const knee=s>0?[.751,4.049,1.074]:[-.556,3.697,-.463]
    const hip=[s*.277,4.697,-.087]
    if(s>0)form([.551,2.957,.459],[.69,2.901,.99],.151,.182)
    else form([-.704,2.798,-1.093],[-.684,2.328,-.959],.128,.154)
    contour([
      between(foot,knee,0,.126,.122),between(foot,knee,.13,.125,.119),
      between(foot,knee,.25,.146,.139),between(foot,knee,.49,.192,.179),
      between(foot,knee,.678,.206,.211),between(foot,knee,.834,.196,.185),
      between(foot,knee,.91,.178,.168),between(knee,hip,0,.184,.221),
      between(knee,hip,.147,.208,.214),between(knee,hip,.37,.271,.266),
      between(knee,hip,.672,.318,.295),between(knee,hip,.891,.298,.297),
      between(knee,hip,1.052,.253,.269)
    ])
    if(!lod){
       form([knee[0],knee[1]-.066,knee[2]+.046],[knee[0],knee[1]+.062,knee[2]+.076],.154,.156)
       for(let j=0;j<5;j++)form(s>0?[.591+j*.042,2.916,.934]:[-.784+j*.039,2.433,-.994],s>0?[.576+j*.052,2.889,1.031-j*.013]:[-.798+j*.049,2.293+j*.014,-.918],.034)
    }
    const shoulder=[s*.499,6.053,.515],elbow=[s*1.417,6.283,.238],hand=[s*2.127,6.928,-.148]
    contour([
      between(shoulder,elbow,-.133,.198,.253),between(shoulder,elbow,.026,.244,.263),
      between(shoulder,elbow,.201,.258,.244),between(shoulder,elbow,.347,.221,.209),
      between(shoulder,elbow,.467,.215,.211),between(shoulder,elbow,.602,.221,.202),
      between(shoulder,elbow,.731,.194,.177),between(shoulder,elbow,.926,.137,.143),
      between(elbow,hand,.027,.144,.151),between(elbow,hand,.184,.177,.183),
      between(elbow,hand,.369,.186,.161),between(elbow,hand,.66,.149,.132),
      between(elbow,hand,.872,.124,.103),between(elbow,hand,1.02,.094,.087)
    ])
    form(hand,[s*2.242,7.188,-.382],.119,.11)
    if(!lod){
       // Palms follow the rim, and the eight bronze bosses on the bearer
       // follow the same arc as the paired arms rather than hanging off it.
       const arc=t=>[s*(.281+t*1.976),6.218+t*.192+.939*t*t,.342-.855*t]
       for(let j=0;j<8;j++){
          const u=arc(j/8),v=arc((j+1)/8)
          R(...u,...v,.108,bronze,8)
          const [x,y,z]=arc((j+.44)/8)
          form([x,y+.046,z+.061],[x,y+.144,z+.103],.086,.066,bronze)
          form([x,y+.081,z+.123],[x,y+.115,z+.146],.043,.037,dark)
       }
       form([s*.422,6.095,.716],[s*.744,6.039,.625],.177,.136)
       form([s*.719,6.064,.636],[s*1.143,6.218,.593],.172,.157)
       form([s*1.344,6.242,.374],[s*1.714,6.482,.251],.119,.132)
       for(let j=-2;j<=2;j++){
          const x=s*(2.226+j*.047)
          form([s*(2.158+j*.044),7.097,-.238],[x,7.284,-.426],.029)
          form([x,7.273,-.407],[x,7.341,-.57],.029,.037)
       }
    }
  }
  form([0,6.087,.539],[0,6.426,.841],.233,.221)
  form([0,6.309,.953],[0,6.794,.918],.227,.246)
  if(!lod){
    for(let s of [-1,1]){
       form([s*.171,6.595,1.135],[s*.029,6.558,1.182],.034,.051)
       form([s*.178,6.379,1.072],[s*.054,6.283,1.092],.069,.074)
       form([s*.211,6.547,.979],[s*.212,6.421,1.008],.045,.049)
       form([s*.14,6.516,1.129],[s*.044,6.526,1.178],.025,.023,dark)
       for(let j=0;j<7;j++)form([s*(.014+.033*j),6.731-j*.027,1.107],[s*(.023+.032*j),6.865-j*.043,.821],.057)
    }
    form([0,6.407,1.194],[0,6.553,1.162],.038,.057)
    form([-.068,6.355,1.155],[.066,6.356,1.156],.014,.023,dark)
    for(let t=0;t<5;t++){
       form([-.502,4.384+t*.086,.192],[.449,4.682+t*.067,.227],.064,.105,bronze)
       form([.391,4.681+t*.067,.22],[.524,4.68+t*.07,-.092],.072,.078,bronze)
    }
  }
  // Armillary bands. The inclined meridian meets the polar shaft.
  const C=v(0,9.918,-.736),N=v(.658,.653,-.374).normalize(),up=v(0,0,1)
  const ring=(n,r,dh=0,th=.081)=>{
   let g=new T.TorusGeometry(r,th,lod?4:6,lod?27:54)
   k.add(g,bronze,M.makeRotationFromQuaternion(q.setFromUnitVectors(up,n)).setPosition(C.clone().addScaledVector(n,dh)))
  }
  ring(v(0,0,1),3.343,0,.103)
  ring(N,3.314,0,.099)
  R(...C.clone().addScaledVector(N,-3.74).toArray(),...C.clone().addScaledVector(N,3.74).toArray(),.071,bronze)
  if(!lod){
   let U=N.clone().cross(up).normalize(),W=N.clone().cross(U).normalize()
   for(let t of [0,pi/3,pi*.6667])ring(U.clone().multiplyScalar(Math.cos(t)).addScaledVector(W,Math.sin(t)),3.297)
   for(let s of [-1,1]){
    ring(N,2.684,1.921*s,.049)
    ring(N,3.315,.199*s,.038)
    form(C.clone().addScaledVector(N,3.677*s).toArray(),C.clone().addScaledVector(N,3.827*s).toArray(),.162,.171,bronze)
   }
   for(let i=0;i<12;i++){
    let angle=i*pi/6,radial=U.clone().multiplyScalar(Math.cos(angle)).addScaledVector(W,Math.sin(angle))
    let center=C.clone().addScaledVector(radial,3.318)
    k.add(new T.TorusGeometry(.181,.041,5,14),bronze,M.makeRotationFromQuaternion(q.setFromUnitVectors(up,radial)).setPosition(center))
    form(center.clone().addScaledVector(N,-.12).toArray(),center.clone().addScaledVector(N,.12).toArray(),.091,.121,dark)
   }
  }
 }
 // Skylights, vent boxes and open grilles break up the flat plant
 // roofs of the Music Hall and International Building. Heights estimated.
 function penthouse(k,lod,x,y,z,w,d){
   const B=k.box,G=k.group,P=k.plane,metal=lod?0x9f9a94:k.finish('zinc')
   B(x,y+.193,z,w+.614,.428,d+.561,granite)
   B(x,y+1.447,z,w,2.185,d,metal)
   B(x,y+2.551,z,w+.237,.161,d+.279,alloy)
   if(lod===2)return
   for(let t of [-1,1])G(x,y,z+t*d*.5,t>0?0:Math.PI,()=>{
      P(0,1.551,.04,w-.281,1.229,black)
      if(lod)return
      for(let i=0;i<8;i++)P(0,.979+i*.159,.069,w-.183,.069,alloy,0,-.23)
      for(let j=-2;j<=2;j++)B(j*w*.183,1.599,.128,.081,1.519,.131,pale)
   })
   if(!lod){
      const n=Math.floor(w/2.856)
      for(let i=0;i<n;i++){
         const a=x+w*((i+.5)/n-.5)
         k.rod(a,y+2.568,z,a,y+2.716,z,.988,black,12)
         for(let j=-3;j<=3;j++)P(a,y+2.73,z+.235*j,1.872-.066*j*j,.057,silver,0,-Math.PI/2)
         k.rod(a,y+2.72,z,a,y+2.764,z,.209,metal,8)
      }
   }
 }
 // International Building. The plan follows the recorded cross passage
 // and East Lobby, with its axis 85.138 m north of the shared survey frame.
 // See research/rockefellerAtlas.md for plans, photographs and assumptions.
 ;(()=>{
 const {PI,sin,cos,min,max,abs,hypot,atan2,sqrt,round,floor}=Math,Q=PI*.5,S=[-1,1]
 const center=-85.138,ground=.068,eye=1.655
 const H=19.438,corridor=4.449,mezz=5.019,lower=-4.211
 const westWall=70.222,eastWall=94.581,fore=99.984,courtEnd=113.117
 const side=9.138,entry=4.036,atlasX=109
 const outerX=86.611,insideX=77.847,length=outerX-insideX
 const returnX=76.981,stop=87.529
 const northDoor=-30.087,southDoor=25.656,westDoor=19.773
 const crossing=49.556,crossW=2.264,hall=7.997,half=2.227
 const northern=-hall-half,southern=hall+half,core=hall-half
 const bay=[[34.819,40.088],[42.964,47.292],[51.82,56.433],[59.271,64.632],[67.593,70.222]]
 const liftCenters=bay.slice(0,4).map(([x,t],i)=>(t+bay[i+1][0])*.5)
 const portals=[-entry,0,entry]
 const railW=3.553,axis=[-.886,.886,-2.673,2.673],steps=25,travel=.494
 const down=[59.214,78.616,-10.216,10.216]
 const floorPads=[[westWall,eastWall,-side,side],[eastWall,fore,-6.936,6.936],
   [westDoor,westWall,northern,-core],[40.088,westWall,core,southern],
   [47.292,51.82,northDoor,northern],[47.292,51.82,southern,southDoor]]
 for(let i=0;i<4;i++)floorPads.push([bay[i][1],bay[i+1][0],-core,core])
 const balcony=[70.263,returnX,-side,side]
 const lounge=[40.113,47.174,10.168,12.337]
 const upperPads=[balcony,[63.439,70.263,-8.816,-5.687],[63.439,70.263,5.687,8.816]]
 const plaza=[fore,courtEnd,-side,side]
 const security=[[47.647,-3.787],[51.439,-3.787],[47.647,3.797],[51.439,3.797]]
 const streetPosts=[-8.053,-6.716,-4.987,-2.817,-.943,.943,2.817,4.987,6.716,8.053]
 const planters=[[110.183,-6.862],[110.183,6.862],[103.283,-7.413],[103.283,7.413]]
 const toy=[84.269,113.124,-29.856,-9.359],toyZ=-19.612
 const benchX=43.749
 const foyerBillboards=[72.737,76.216,80.133,84.052,87.987,91.889]
 const sinkXs=[72.976,69.13,65.284,61.438]
 const cafeTables=[[61.877,-3.752],[64.292,-3.746],[66.761,-3.739],
    [61.877,3.752],[64.292,3.746],[66.761,3.739],[72.147,7.494],[76.139,-7.571]]
 const clamp=(u,l=0,r=1)=>min(max(l,u),r),mid=(x,y)=>.5*(x+y)
 const has=(r,x,z,t=0)=>x>=r[0]-t&&x<=r[1]+t&&z>=r[2]-t&&z<=r[3]+t
 const covers=(rects,x,z,t=0)=>rects.some(r=>has(r,x,z,t))
 const span=(x,z,w,d)=>[x-.5*w,x+.5*w,z-.5*d,z+.5*d]
 const near=(v,u,d)=>abs(v-u)<d
 const project=(x,z,h=0)=>[x,h,z+center]
 const visitorSpace=(x,z)=>{
    if(x<19.45||x>113.422||z<northDoor-.212||z>30.345)return false
    if(x<42.744&&z>20.796||x<52.792&&z>southDoor+.147)return false
    if(z< -25.989&&x<19.66+(-z-25.989)*1.171)return false
    return true
 }
 function split(rects,q){
    return rects.flatMap(r=>{
       const [x,X,z,Z]=r,[a,b,c,d]=q
       if(X<=a||x>=b||z>=d||Z<=c)return [r]
       const h=[]
       if(x<a)h.push([x,a,z,Z])
       if(X>b)h.push([b,X,z,Z])
       if(z<c)h.push([max(a,x),min(b,X),z,c])
       if(Z>d)h.push([max(a,x),min(b,X),d,Z])
       return h
    })
 }
 const shafts=[[-3.556,-1.79],[-1.79,0],[0,1.79],[1.79,3.556]]
 const lightPiers=[[78.129,-4.099],[78.129,4.099],[86.267,-4.099],[86.267,4.099]]
 function onFlight(x,z,h){
    if(x<returnX||x>stop||abs(z)>4.607)return null
    const w=abs(z)
    if(w<.224||w>railW-.211||abs(w-1.777)<.219)return NaN
    const y=(w<1.777?mezz:lower)*clamp((outerX-x)/length)
    return abs(y-h)<.838?y:NaN
 }
 function lowerShop(x,z){
    if(!has(down,x,z,-.209))return false
    if(x<60.227||abs(z)>9.488)return false
    if(x<69.748&&abs(z)>6.381)return false
    if(x>77.203&&abs(z)>4.113)return false
    for(const [a,b] of cafeTables){
       if(abs(x-a)<1.076&&abs(z-b)<.881)return false
    }
    if(x>70.442&&x<73.731&&z< -6.487)return false
    if(x>75.618&&z>5.522)return false
    return true
 }
 function plazaClear(x,z){
    if(abs(z)>side-.194&&x<courtEnd)return false
    if(x>=106.897&&x<=111.138&&abs(z)<2.411)return false
    for(const [a,b]of planters)if(hypot(x-a,z-b)<.764)return false
    if(abs(x-112.803)<.398&&streetPosts.some(u=>hypot(x-112.803,z-u)<.374))return false
    if(x<fore+.391)return portals.some(u=>near(z,u,1.047))
    return true
 }
 function canCross(x,z){
    if(!covers(floorPads,x,z,.022)&&!has(lounge,x,z))return false
    if(x>eastWall-.314&&x<eastWall+.322&&!portals.some(u=>near(z,u,.928)))return false
    if(x>fore-.332&&!portals.some(u=>near(z,u,1.035)))return false
    if(x>eastWall&&abs(z)>6.492)return false
    if(x<26.658&&x>25.097&&abs(z+hall)>1.21)return false
    if((z<northDoor+5.273&&z>northDoor+3.486||z>17.744&&z<19.176)&&abs(x-crossing)>1.157)return false
    if(has(lounge,x,z)){
       if(z>11.419||x<41.322||x>46.102)return false
       if(abs(x-benchX)<1.407&&z>10.337&&z<11.277)return false
    }
    if(abs(z)>side-.251&&x>westWall+.068&&x<eastWall)return false
    if(abs(z)>8.449&&foyerBillboards.some(u=>near(u,x,1.492)))return false
    if(x<=westWall+.071){
       if(z<northern+.239&&abs(x-crossing)>crossW-.251)return false
       if(z>southern-.247&&abs(x-crossing)>crossW-.246&&x<40.197)return false
       if(abs(z)<core+.267){
          let safe=false
          for(let i=0;i<4;i++){
             if(x>bay[i][1]+.287&&x<bay[i+1][0]-.287){safe=true;break}
          }
          if(!safe)return false
       }
       if(z>core&&x<40.283)return false
    }
    if(x>67.583&&x<westWall+.323&&abs(z)<core+.327)return false
    for(let [u,v]of security)if(abs(u-x)<.518&&abs(v-z)<.814)return false
    // The two opening bays at either edge of the escalators stay clear.
    if(x>westWall&&x<71.047&&abs(z)<3.886)return false
    return true
 }
 function toyFloor(x,z){
    const u=z-toyZ
    if(x>112.013&&abs(u)>1.272||x<85.518||abs(u)>9.12)return false
    if(x>110.744&&abs(u)>3.64)return false
    if(hypot(x-95.724,u)<2.024)return false
    if(x>101.118&&x<106.596&&u>1.382&&u<3.884)return false
    if(x>104.826&&x<108.381&&u< -2.573&&u> -5.086)return false
    if(x>92.003&&x<99.984&&abs(u)>5.322&&abs(u)<7.879)return false
    if(x<89.39&&abs(u)>1.882&&abs(u)<7.35)return false
    return true
 }
 function walkLocal(x,z,h){
    const flight=onFlight(x,z,h)
    if(flight!==null)return flight
    if(h>2.524){
       if(!covers(upperPads,x,z,.039))return NaN
       if(x<71.736&&abs(z)<5.788||x>returnX-.196&&(abs(z)<.211||abs(z)>1.537)||abs(z)>8.446)return NaN
       if(x<63.781||x<70.431&&(abs(z)<5.915||abs(z)>8.481))return NaN
       if(x<72.277&&abs(z)>4.098&&abs(z)<5.516)return NaN
       if(x<72.623&&abs(z)<.971)return NaN
       return mezz
    }
    if(h< -2.061)return lowerShop(x,z)?lower:NaN
    if(has(toy,x,z))return toyFloor(x,z)?0:NaN
    if(x>=fore-.002&&x<=courtEnd+.447)return plazaClear(x,z)?0:NaN
    return canCross(x,z)?0:NaN
 }
 function floorAt(x,z,y=ground+eye){
    z-=center
    if(!visitorSpace(x,z))return
    const h=walkLocal(x,z,y-ground-eye)
    if(Number.isFinite(h))return ground+h
 }
 function blocked(x,z,y=ground+eye){
    z-=center
    if(!visitorSpace(x,z))return false
    if((x<westDoor-.02&&abs(z+hall)<half-.241)||(z<northDoor||z>southDoor)&&abs(x-crossing)<crossW-.247)return false
    if(x>courtEnd&&(abs(z)<side-.221||abs(z-toyZ)<1.273))return false
    return !Number.isFinite(walkLocal(x,z,y-ground-eye))
 }
 window.AtlasOpening=world=>`{
   vec2 atD=(${world})-vec2(-478.375376,-4494.810416);
   if(abs(atD.x)<26.&&abs(atD.y)<16.){
      vec2 atP=mat2(.99803208,.06270541,-.06270541,.99803208)*atD;
      if(atP.x> -23.213&&atP.x<5.469&&abs(atP.y)<10.59)discard;
   }
 }`
 function belts(k,b){
    if(k.preview||k.shared.atlasBelt)return
    k.shared.atlasBelt=true
    const C=cos(b.ry),S=sin(b.ry)
    const base=k.height(b.x,b.z)+ground+eye
    const X=b.x+82.3*C+center*S,Z=b.z+center*C-82.3*S
    ;(k.escalators||=[]).push(function internationalEscalators(x,z,y,dt,translate){
       const dx=x-X,dz=z-Z
       if(dx*dx+dz*dz>74||y<base+lower-.216||y>base+mezz+.228)return false
       const u=dx*C-dz*S+82.3,v=dx*S+dz*C
       const west=v>0
       if(abs(v)>3.315||abs(v)<.207||abs(abs(v)-1.779)<.223)return false
       if(west?u>stop||u<returnX-.341:u>stop+.294||u<returnX)return false
       const t=clamp((outerX-u)/length)
       const altitude=(abs(v)<1.779?mezz:lower)*t
       if(abs(y-base-altitude)>.364)return false
       const step=(west?-1:1)*travel*min(.131,dt)
       translate(C*step,-S*step);return true
    })
 }
 function prepare(group,view,site){
    if(site.current!==0)return
    const [x,v]=site.toLocal(view.x,view.z),z=v-center,y=view.y-site.Y
    const inside=x>18.3&&x<101.2&&z> -30.456&&z<30.412
    const front=x>75.22&&x<186&&abs(z)<47.96&&y<46.373
    const back=x<58&&x> -58&&abs(z+hall)<26.36&&y<14.138
    const streets=abs(x-crossing)<31.697&&abs(z)<96.257&&y<11.633
    const main=y<24.616&&inside
    const insideShop=has(toy,x,z)&&y<7.1
    const under=y< -.191&&x>57.8&&x<88.4&&abs(z)<11.4
    const west=!insideShop&&!under&&(back||streets||main&&y<10.422&&x<95)
    const east=!insideShop&&(front||main||back)
    const beneath=under||!insideShop&&main&&y<5.766&&x>71.911
    const store=insideShop||x>111.21&&x<196&&y<23.514&&abs(z-toyZ)<38.64
    const mask=(store?8:0)|(west?1:0)|(east?2:0)|(beneath?4:0)
    if(group.atlasMask===mask)return
    group.atlasMask=mask
    for(let m of group.children){
       const bit=m.material?.userData?.atZone
       if(bit)m.visible=!!(mask&bit)
    }
 }
const names=[
    'INTERNATIONAL BUILDING','45 ROCKEFELLER PLAZA','630 FIFTH AVENUE','FIFTH AVENUE',
    'ROCKEFELLER PLAZA','50TH STREET','51ST STREET','MEZZANINE NORTH CORRIDOR',
    'MEZZANINE SOUTH CORRIDOR','CONCOURSE','MEZZANINE','NORTH     •     ELEVATORS',
    'SOUTH     •     ELEVATORS','45','6 – 12','14 – 20','21 – 29','30 – 39',
    'A','B','C','D','E','F','G','H','EXIT','MAIN LOBBY   ↑',
    'ROCKEFELLER CENTER','FIFTH AVENUE    →','←    WEST 51 STREET','←    ROCKEFELLER PLAZA',
    'SHOPS   •   DINING','PALAZZO D’ITALIA','INTERNATIONAL BUILDING NORTH',
    'LIMANI','RECEPTION','CHARLES A. LINDBERGH','NEW YORK     1927     PARIS',
    'CONCOURSE LEVEL','45    ROCKEFELLER    PLAZA','ACCESS TO LOBBY',
    'DIRECTORY','ROCKEFELLER','INFORMATION','CAFFÈ','FRESHLY BAKED','COFFEE   /   TEA','BANANA REPUBLIC','LEGO','NEW YORK','I T A L I A','636 FIFTH AVENUE','TAXI','5 AV','BUILD','ROCK CENTER','1927','S','30 ROCK'
 ]
 function printing(k,a,mid=false){
    if(a.letters)return
    const locations=new Map()
    const atlas=k.tex(mid?512:1536,mid?220:880,(c,w,h)=>{
       if(mid)c.scale(1/3,.25)
       c.textAlign='left';c.textBaseline='middle';c.fillStyle='#fff'
       for(let j=0;j<names.length;j+=13)k.phases(function texts(){
          for(let i=j;i<min(j+13,names.length);i++){
             const s=names[i],x=(i%3)*512,y=floor(i/3)*44
             c.font=(i===35?'bold 37px Georgia':i>12&&i<27?'bold 40px Arial':'36px Arial')
             const target=min(497,c.measureText(s).width)
             c.fillText(s,x+5,y+23,target)
             locations.set(s,[x+2,y+3,target+6,39])
          }
       })
    })
    atlas.anisotropy=8
    k.phases(function labels(){atlas.needsUpdate=true;a.letters=atlas;a.locations=locations})
 }
 // Periodic multifractal Tinos veins, aggregate and gold-leaf grain share
 // one texture. Each octave and its finish passes fit a short build slice.
 function geology(k,a){
    if(a.nephrite)return
    const {T}=k,N=256,tm=new Float32Array(N*N),texels=new Uint8Array(N*N*4)
    let seed=308213
    const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
    const octaves=[[4,1],[8,.48],[16,.32],[32,.182],[64,.122],[128,.077]]
    for(let [m,A]of octaves){
       const cells=new Float32Array(m*m)
       for(let j=0;j<cells.length;j+=8192)k.phases(function inclusions(){
          const end=min(j+8192,cells.length)
          for(let i=j;i<end;i++)cells[i]=noise()-.5
       })
       const ux=new Uint16Array(N),wx=new Float32Array(N)
       for(let i=0;i<N;i++){const x=i*m/N,u=x-floor(x);ux[i]=floor(x);wx[i]=u*u*(3-2*u)}
       for(let j=0;j<N;j+=16)k.phases(function veins(){
          for(let i=j;i<j+16;i++){
             const a0=ux[i]*m,b0=((ux[i]+1)%m)*m,v=wx[i]
             for(let y=0;y<N;y++){
                const a1=ux[y],b1=(a1+1)%m,u=wx[y]
                const c=cells[a0+a1]*(1-u)+cells[a0+b1]*u,d=cells[b0+a1]*(1-u)+cells[b0+b1]*u
                tm[i*N+y]+=A*(c*(1-v)+d*v)
             }
          }
       })
    }
    for(let p=0;p<N*N;p+=4096)k.phases(function pigments(){
       for(let i=p;i<p+4096;i++){
          const x=i%N,y=floor(i/N)
          const u=tm[i],v=tm[((x*2+144)%N)*N+(y*2+111)%N]
          const f=abs(u+.022+.037*v),s=abs(v-.15+.12*u)
          const thread=clamp(1-f*54),line=clamp(1-f*12),vein=clamp(1-s*55)
          texels[i*4]=clamp(.474+.63*u+.168*v)*255
          texels[i*4+1]=clamp(.657*thread+.287*line+.436*vein+.018*noise())*255
          texels[i*4+2]=noise()*255
          const chip=tm[(y>>2)*N+(x>>2)]*29
          texels[i*4+3]=clamp(.944*noise()+.09*(chip-floor(chip)))*255
       }
    })
    k.phases(function aggregate(){
       const texture=new T.DataTexture(texels,N,N,T.RGBAFormat)
       texture.wrapS=texture.wrapT=T.RepeatWrapping
       texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
       texture.generateMipmaps=true;texture.anisotropy=4;texture.needsUpdate=true
       a.nephrite=texture
    })
 }
const marble=[0x343c32,1],deep=[0x2d332c,1],sage=[0x74776b,1],onyx=[0x292d2a,1],paleStone=[0xb7b2a8,1]
 const check=[0x7c7860,2],tile=[0x854330,2],coal=[0x66594e,2],copper=[0xb86828,3],pewter=[0xc1beb3,3]
 const trim=[0xb8a985,4],edgeGold=[0xad885a,4],brushed=[0x836b4b,4],piano=[0x33291e,4],mirror=[0xbcbab5,4]
 const milk=[0xfff6d9,5],sconce=[0xffe1ab,5],greenLED=[0x4ee173,5],redLED=[0xf45635,5],exit=[0xf9eee4,5]
 const foil=[0xd58524,6],wheat=[0xffc450,7],oro=[0xe6ad58,7],ribbon=[0xb57732,7],wire=[0xb89050,4]
 const belt=[0x867867,8],darkLeather=[0x582b17,9],tan=[0x95481f,9],pane=[0x2e4142,10],fixture=[0xf8ecd9,11]
 const woodWall=[0x784030,12],oakWall=[0xa66d49,12],stoneWall=[0xcac1b2,13],cement=[0x646059,13]
 const softBlack=0x181513,velvet=0x302722,ink=0x19171a,ivory=0xf0e4c5
 function drawing(d){
 const {k,T,G,a}=d
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,10,7)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint
 function use(zone){
    layer=a.finishes[zone];paint=layer.room
 }
 function colorize(g,s){
    const col=s[0]??s,kind=s[1]??0
    if(g.atColor===col&&g.atFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    // At middle distance, retain brass, doors and the apparent light
    // levels of the distant hall without baking a marble atlas or
    // specializing its close-up program when the camera is still far off.
    if(d.lod)tint.multiplyScalar(kind===5?1.39:kind===4?.81:kind===3?.59:.42)
    const red=d.lod?tint.r:tint.r+2*kind
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=red;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.atColor=col;g.atFinish=kind
 }
 function add(g,s,pose=mat,m=paint){
    if(s?.isMaterial){k.add(g,s,pose);return}
    colorize(g,s);k.add(g,m,pose)
 }
 function form(x,y,z,w,h,l,ry=0,rx=0,rz=0){
    mat.compose(at.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(w,h,l))
 }
 function box(x,y,z,w,h,l,s,ry=0,rx=0,rz=0){
    form(x,y,z,w,h,l,ry,rx,rz);add(cube,s)
 }
 function rod(x,y,z,X,Y,Z,r,s,n=8){
    const len=v.set(X-x,Y-y,Z-z).length();if(len<.0001)return
    if(!cylinders.has(n))cylinders.set(n,new T.CylinderGeometry(1,1,1,n))
    mat.compose(at.set(mid(x,X),mid(y,Y),mid(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(n),s)
 }
 function orb(x,y,z,u,v,t,s){
    add(ball,s,mat.makeScale(u,v,t).setPosition(x,y,z))
 }
 function image(x,y,z,w,h,u,v,U,V,s,ry=0,rx=0,m=paint){
    form(x,y,z,w,h,1,ry,rx,0)
    const uv=card.attributes.uv
    uv.setXY(0,u,1-v);uv.setXY(1,U,1-v);uv.setXY(2,u,1-V);uv.setXY(3,U,1-V)
    add(card,s,mat,m)
 }
 function text(t,x,y,z,w,h,ry=0,s=ivory,rx=0){
    const [u,v,L,H]=a.locations.get(t)||[]
    if(!L)throw new Error('Missing Atlas sign '+t)
    image(x,y,z,w,h,u/1536,v/880,(u+L)/1536,(v+H)/880,s,ry,rx,layer.letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(mid(x,u),y,mid(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(mid(x,X),mid(y,Y),mid(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 return {G,k,T,a,use,B:box,R:rod,O:orb,text,image,panel,slab,add,form,mat,incline}
}
 const finish=`
 uniform sampler2D atM;
 float atGrid(vec2 q,float w){
    vec2 f=fwidth(q)+.00006;
    vec2 g=1.-smoothstep(vec2(w*.55),f*.8+w,abs(fract(q+.5)-.5));
    g*=1.-smoothstep(vec2(.04),vec2(.44),f);
    return max(g.x,g.y);
 }
 float atBand(float x,float w,float blur){return 1.-smoothstep(w-blur*.5,w+blur*.5,abs(x));}
 float atSpot(vec2 uv){return exp(-dot(uv,uv));}
 float atLine(float x,float n){return exp(-n*x*x);}
 float atMod(float x,float period){return mod(x+period*.5,period)-period*.5;}
 float atRand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 vec3 atEast(vec3 p,vec3 r){
    // Evaluate a reflected view of the atrium on the polished terrazzo.
    // Side slots, light reflectors, clerestory, soffit and the landing each
    // live on the plane of the modeled surface, so highlights follow the eye.
    r.z+=.00001;r.x+=.00001;
    vec3 ends=vec3(r.x>0.?94.581:70.222,19.438,r.z>0.?9.138:-9.138);
    vec3 d=(ends-p)/vec3(r.x,max(.0001,r.y),r.z);
    float depth=min(d.x,min(d.y,d.z)),blur=.051+.0073*depth;
    vec3 h=p+depth*r;
    float y=h.y,z=abs(h.z);
    vec3 light=vec3(.94,.755,.47),sun=vec3(1.21,1.36,1.5);
    vec3 wall=vec3(.037,.035,.027);
    if(d.z<min(d.y,d.x)){
        float bay=atMod(h.x-72.728,3.847);
        float bayMask=atBand(bay,1.102,blur);
        float spark=.628+.273*cos(bay*22.+sin(y*5.));
        float plate=atBand(y-10.574,6.724,blur);
        wall+=bayMask*(vec3(.898,.418,.065)*spark*plate+light*atBand(y-1.697,1.357,blur)*.657);
        wall+=atBand(bay-.967,.053,blur)*.253*light;
    }else if(d.y<d.x){
        wall=light*vec3(.735,.33,.086);
    }else if(r.x>0.){
        float bar=atMod(z,4.036);
        float bars=atBand(bar,1.249,blur)*atBand(z,5.612,blur);
        float lower=atBand(y-1.413,1.279,blur);
        float upper=atBand(y-10.352,6.963,blur);
        float cross=atBand(atMod(y-3.752,2.766),.067,blur);
        wall+=bars*(sun*upper*(.905-.728*cross)+light*.77*lower);
        wall+=bars*atBand(y-3.187,.185,blur)*light*.551;
    }else{
        wall+=vec3(.561,.48,.381)*atBand(z,3.312,blur)*atBand(y-11.416,6.504,blur);
        wall+=atBand(y-4.331,.099,blur)*atBand(z-7.723,1.745,blur)*light*1.67;
    }
    for(int i=0;i<2;i++){
        float q=((i==0?78.129:86.267)-p.x)/r.x;
        vec3 c=p+q*r;
        float u=abs(c.z)-4.099;
        float pillar=atBand(u,.511,blur);
        if(q<depth&&q>0.){
           vec3 face=vec3(.04,.049,.04)+atBand(u,.128,blur)*light*1.51;
           wall=mix(wall,face,pillar);
           if(abs(c.z)<3.81&&c.y<(i==0?6.121:1.421))wall*=.272;
        }
    }
    return wall;
 }
 float atBox(vec2 p,vec2 halfSize,float feather){
    vec2 s=abs(p)-halfSize;
    return smoothstep(.0,feather,length(max(s,vec2(0.))));
 }
 vec3 atWest(vec3 p,vec3 r){
    bool beneath=p.y< -1.;
    bool run=abs(abs(p.z)-7.997)<2.37||p.x<39.;
    float x=49.556,width=2.263;
    if(p.x<43.){x=41.526;width=1.442;}
    if(p.x>53.){x=p.x<62.?57.852:66.113;width=1.471;}
    float cx=run?p.z>0.?40.088:19.773:x-width;
    float X=run?70.222:x+width;
    float z0=p.z>0.?7.997:-7.997;
    float cz=run?z0-2.227:-25.693;
    float Z=run?z0+2.227:18.459;
    if(beneath){cx=60.121;X=77.972;cz=-6.334;Z=6.332;}
    float H=beneath?-.437:4.415;
    vec3 target=vec3(r.x<0.?cx:X,H,r.z<0.?cz:Z);
    vec3 t=(target-p)/vec3(r.x+.00001,max(.002,r.y),r.z+.00001);
    float d=max(.0,min(t.x,min(t.y,t.z)));
    vec3 hit=p+d*r;
    float u=run?hit.x:hit.z,v=run?hit.z-z0:hit.x-x;
    float blur=.027+.012*d;
    vec3 glow=vec3(1.,.839,.667);
    if(t.y<=t.z&&t.y<=t.x){
       float line=atBand(abs(v)-2.069,.074,blur);
       float lamp=atSpot(vec2(atMod(u,2.21),abs(v)-.671)*9.);
       if(beneath){line=0.;lamp=0.;}
       return glow*(.253+.096*sin(u*.73)+1.88*line+.284*lamp);
    }
    if((run&&t.x<t.z)||(!run&&t.z<t.x)){
       float pane=atBand(v,1.87,blur)*atBand(hit.y-1.645,1.321,blur);
       float edge=atBand(abs(v)-1.149,.079,blur);
       return glow*(.11-.069*edge)+vec3(.422,.643,.818)*pane;
    }
    float slab=atBand(atMod(u-1.346,2.694),.882,blur)*atBand(hit.y-1.388,1.312,blur);
    float frame=atBand(abs(atMod(u-1.346,2.694))-.836,.132,blur);
    float cove=atLine(hit.y-H,2.41);
    return glow*(.037+.078*cove+.202*slab+.146*frame*slab);
 }
 vec3 atSurface(vec3 pigment){
    float kind=floor(pigment.r*.5);
    pigment.r-=kind*2.;
    vec3 p=vAt,eye=atBasis*(cameraPosition-atOrigin);
    vec3 n=normalize(vAN+vec3(.00001));if(!gl_FrontFacing)n=-n;
    vec3 v=normalize(eye-p),r=reflect(-v,n);
    float edge=1.-clamp(dot(v,n),0.,1.);
    bool horizontal=abs(n.y)>.758;
    vec2 q=horizontal?p.xz:vec2(abs(n.x)<abs(n.z)?p.x:p.z,p.y);
    float x=p.x,y=p.y,z=abs(p.z);
    float y0=y< -1.96?y+4.211:y>4.89&&x<77.?y-5.019:y;
    float ao=.636+.364*smoothstep(-.252,.476,y0);
    float east=smoothstep(68.7,73.5,x)*(1.-smoothstep(9.583,12.64,z));
    vec4 stone=texture2D(atM,mat2(.248,.197,-.162,.254)*q+vec2(.117,.2));
    vec4 grit=texture2D(atM,q*1.843);
    float cove=atLine(y0-4.366,2.66);
    float closer=1.-smoothstep(.004,.086,length(fwidth(q)));
    float around=atLine(abs(z-4.099),.633)*atLine(abs(x-82.198)-4.069,.779);
    float profile=sin(x*1.255)*.062+cos(p.z*1.461)*.073;
    float grille=atLine(atMod((x-72.74),3.847),1.328);
    vec3 glow=vec3(1.25,1.028,.786),warm=vec3(1.073,.903,.703);
    vec3 day=vec3(.762,.944,1.283)*east*atLine(x-95.,.031);
    vec3 ambient=warm*(.871+.038*n.x+.079*n.y-.048*n.z+profile)+day*.321;
    ambient*=ao;
    vec3 env=vec3(.12,.105,.096)+.072*warm*(.5+.5*cos(r.x*4.+r.z*9.));
    float gleam=atLine(atMod(r.y*7.3+r.z*.332,2.151),96.);
    env+=glow*((kind>3.5&&kind<8.5?.423:.118)*gleam+.233*atLine(r.y-.436,13.42));
    env+=vec3(.657,.818,.99)*smoothstep(.687,.916,r.x)*east;
    if(kind<.5)return pigment*ambient*(.838+.324*grit.z)+env*(.021+.081*edge);
    if(kind<1.5){
       float h=atGrid(q/vec2(1.94,2.271),.00176);
       vec4 v2=texture2D(atM,vec2(q.y-q.x*.308,q.x+q.y*.415)*.557);
       float slope=.107*pow(1.-stone.r,2.);
       vec4 hair=texture2D(atM,q*.997+vec2(slope,stone.g*.147));
       float vein=stone.g*.337+v2.g*.187+.145*hair.g+.071*grit.g;
       vec3 M=pigment*pow(.297+1.47*stone.r,1.19);
       M+=mix(vec3(.836,.796,.64),vec3(.431,.456,.397),stone.r)*vein*.726;
       M*=.94-.183*h;
       float up=atLine(y-17.261,.377),sill=atLine(y-3.443,.752);
       vec3 ld=ambient+warm*(.137+.171*(1.-east)+.665*cove+.254*around);
       ld+=glow*east*(up+sill)*(.148+.143*grille);
       vec3 mirror=env*(.035+.173*edge*edge+.052*around);
       mirror+=.026*glow*max(0.,r.y)+day*.024*atLine(r.y,.973);
       return M*ld*(.72+.32*smoothstep(.086,1.137,y0))+mirror;
    }
    if(kind<2.5){
       vec2 pos=(p.xz-vec2(82.312,.706))/1.414;
       bool isRed=mod(floor(pos.x)+floor(pos.y),2.)<.5;
       float outside=step(93.62,x)+step(x,26.087);
       vec3 chips=y>4.81?vec3(.214,.099,.066):isRed?vec3(.213,.114,.082):vec3(.076,.088,.062);
       if(outside>.5||y< -1.)chips=pigment*.76;
       float fleck=grit.a;
       vec3 m=chips*(.475+.85*fleck+.082*stone.r);
       m+=vec3(.487,.439,.367)*smoothstep(.819,.983,fleck);
       m=mix(m,vec3(.312,.246,.166),atGrid(pos,.00251)*.67);
       vec3 jitter=vec3(stone.b-.5,0.,grit.a-.5)*.024;
       vec3 reflected=east>.51&&x<94.59&&y>=-.001?atEast(p,r+jitter):atWest(p,r+jitter);
       float stripe=atLine(abs(z-7.93)-1.977,2.716);
       float walls=min(abs(z-9.138),abs(x-94.581));
       float shadow=smoothstep(.011,.86,walls)*.35+.65;
       shadow*=1.-.57*around;
       if(y>-.02&&y<.1){
          shadow*=.423+.577*atBox(vec2(x-82.225,z),vec2(5.154,3.864),.778);
          shadow*=.526+.474*atBox(vec2(x-43.749,p.z-10.831),vec2(1.126,.234),.356);
          shadow*=.351+.649*atBox(vec2(x-43.749,p.z-11.934),vec2(2.861,.495),.438);
          shadow*=.443+.557*atBox(vec2(abs(x-49.543)-1.904,z-3.792),vec2(.259,.528),.428);
          if(x<70.2&&x>26.587&&z>5.855)shadow*=.641+.359*smoothstep(.071,.621,abs(abs(z-7.997)-2.227));
       }
       if(y< -.016)shadow*=.72+.28*smoothstep(.426,1.193,abs(z-3.751));
       float shiny=(.175+.608*pow(edge,1.57))*(.87+.135*stone.r+.08*grit.b);
       return shadow*(m*ambient*(1.021-.183*stripe)+reflected*shiny);
    }
    if(kind<3.5){
       vec2 g=q/vec2(.339,.382);
       float tile=atRand(floor(g));
       float highlight=atLine(z-8.995,.97)+atLine(x-94.5,.931);
       float flicker=.118*(grit.z-.5)+.048*(tile-.5)+.14*stone.r;
       vec3 leaf=pigment*(.736+flicker-atGrid(g,.002)*.056);
       return leaf*(.858+.246*highlight)+env*pigment*(.332+.43*edge);
    }
    if(kind<4.5){
       float streak=.336*atLine(atMod(r.x*5.-r.z*2.327,1.914),111.);
       float bands=.45+.21*sin(13.*r.x+5.24*r.y+4.*r.z)+.106*sin(r.x*45.);
       vec3 metal=pigment*(bands+.376*edge+.147*stone.r+streak);
       return metal*ambient+env*(.159+pigment*.541)+vec3(.009);
    }
    if(kind<5.5)return pigment*1.534;
    if(kind<6.5){
       float slot=atBand(atMod(q.x,.211),.009,.018);
       float floorGlow=1.222*atLine(y-3.872,.42);
       float fine=.118*atGrid(q/.24,.006);
       return pigment*(.597+.168*stone.r+.138*grit.z+.291*sin(r.z*4.)+floorGlow-fine-slot*.372)+env*.068;
    }
    if(kind<7.5){
       float lobe=max(0.,.47+.552*cos(11.*r.z+9.89*r.x-2.13*r.y));
       return pigment*(.373+lobe*2.492)+glow*(.047+.826*gleam);
    }
    if(kind<8.5){
       float ridges=.789+.188*closer*cos(p.z*699.);
       float toe=1.-smoothstep(.034,.066,vAU.x);
       return mix(pigment*(.272+.372*n.y)*ridges,vec3(.667,.367,.095),toe)+env*.107;
    }
    if(kind<9.5){
       float grain=.742+.279*grit.b;
       float back=atLine(y-1.024,3.26);
       float beam=atLine(abs(x-43.749)-2.437,5.593);
       return pigment*ambient*grain*(.837+.493*back+.513*beam)+env*(.036+.153*edge*edge)+.013*warm*cove;
    }
    if(kind<10.5)return pigment*ambient*(.845+.169*grit.r)+env*(.34+.626*edge)+.123*day;
    if(kind<11.5)return pigment*(.33+.766*grit.r+.39*stone.r)+glow*.55;
    if(kind<12.5){
       vec4 fiber=texture2D(atM,vec2(q.x*1.584,q.y*.033));
       return pigment*ambient*(.651+fiber.r*.371+.202*stone.r)+env*.106;
    }
    if(kind<13.5){
       float grout=atGrid(q/vec2(1.317,.841),.002);
       return pigment*ambient*(.818+.151*stone.r+.149*grit.b-.321*grout)+env*.053;
    }
    vec3 store=vec3(1.063,1.027,.956);
    float U=p.z+19.612;
    float spot=atSpot(vec2(atMod(x-87.,3.19),atMod(U,3.21))*.813);
    if(kind<14.5){
       float grout=atGrid(q/1.183,.0024);
       float d=length(vec2(p.x-95.724,U));
       float shade=.486+.514*smoothstep(1.693,3.118,d);
       shade*=.77+.23*smoothstep(.921,3.,10.211-abs(U));
       shade*=.213+.787*atBox(vec2(x-103.943,U-2.644),vec2(2.278,1.061),.833);
       shade*=.337+.663*atBox(vec2(x-106.535,U+3.809),vec2(1.55,.96),.779);
       shade*=.417+.583*atBox(vec2(x-96.034,abs(U)-6.542),vec2(3.692,.857),.759);
       shade*=.573+.427*atBox(vec2(x-87.342,abs(U)-4.542),vec2(.398,2.419),.557);
       vec2 hit=p.xz+r.xz*(5.61-y)/max(r.y,.061);
       float reflection=atSpot(vec2(atMod(hit.x-87.,3.19),atMod(hit.y+19.612,3.21))*3.12);
       return shade*store*pigment*(.808+.137*spot-.236*grout+.148*grit.b)+env*.066+reflection*.137;
    }
    if(kind<15.5){
       float horizontalRib=atBand(atMod(y,.058),.0015,.0023)*closer;
       float verticalRib=atBand(atMod(q.x,.087),.0015,.0025)*closer;
       float spec=pow(max(0.,dot(r,normalize(vec3(.122,.721,.479)))),18.);
       float led=.078+.092*edge+.383*spec;
       float line=max(horizontalRib,verticalRib)*.32;
       return pigment*(.727+.144*n.y+.181*n.x+.076*n.z+.091*spot-line)*store+env*led;
    }
    return pigment*store*(.891+.12*n.y+.117*spot)+.071*env;
 }
 `
 // Only the six high plate-glass panels above each entrance carry the
 // reflection. The lobby doors below, and the inside faces looking out
 // onto the court, retain their actual transmission. Cast against the two
 // limestone wings first, then against the surveyed west front of St Pat's.
 // A single analytic pass avoids another scene render or a camera texture.
 function plateGlass(k,origin,basis){
    const m=new k.T.MeshBasicMaterial()
    m.name='Atlas • Fifth Avenue clerestory'
    m.userData.noShadow=true
    m.customProgramCacheKey=()=>'atlas.clerestory.1'
    m.onBeforeCompile=s=>{
       k.night?.emission(s)
       Object.assign(s.uniforms,{courtOrigin:{value:origin},courtBasis:{value:basis}})
       const shared='uniform vec3 courtOrigin;uniform mat3 courtBasis;varying vec3 aPanel;\n'
       s.vertexShader=shared+s.vertexShader.replace('#include <project_vertex>',`
          aPanel=courtBasis*((modelMatrix*vec4(position,1.)).xyz-courtOrigin);
          #include <project_vertex>`)
       s.fragmentShader=shared+`
         float atRibbon(float x,float w,float aa){
            return 1.-smoothstep(w-.67*aa,w+aa,abs(x));
         }
         float atRepeat(float x,float w){return mod(x+.5*w,w)-.5*w;}
         vec3 courtReflection(vec3 p){
            vec3 eye=courtBasis*(cameraPosition-courtOrigin);
            vec3 v=normalize(p-eye);
            vec2 slope=v.zy/max(.134,-v.x);
            float seam=atRepeat(p.y-5.10,2.846);
            slope+=.006*vec2(cos(1.49*p.z+seam),sin(p.z*2.+2.27*seam));
            // Where a ray crosses Fifth Avenue, evaluate the vaulted
            // arches, rose and twin spires in their own elevation.
            vec2 q=p.zy+slope*(151.926-p.x)+vec2(.247,.068);
            float x=abs(q.x),h=q.y;
            float aa=clamp(.712*length(fwidth(q)),.03,.79);
            float tower=abs(x-12.48);
            float tw=5.35*clamp((99.13-h)/41.22,.0,1.);
            float mask=max(atRibbon(tower,tw,aa),
               atRibbon(x,9.,aa)*(1.-smoothstep(43.,44.,h+x*.547)));
            vec2 rose=vec2(q.x,h-26.71);
            float radius=length(rose);
            float web=atRibbon(radius,3.95,aa)*
              (1.-.67*atRibbon(atRepeat(atan(rose.x,rose.y)+.222,.3927)*radius,.081,aa));
            float column=min(x,tower);
            float arch=length(vec2(column+1.61,max(0.,h-8.36)));
            float gate=atRibbon(arch,x<6.?5.66:4.16,aa);
            float reveal=atRibbon(arch-5.72,.41,aa);
            float slots=atRibbon(tower,2.616,aa)*atRibbon(h-32.76,6.72,aa);
            float slats=atRibbon(atRepeat(q.x,1.126),.329,aa);
            float buttress=atRibbon(abs(tower-4.05),.472,aa);
            float fret=atRibbon(atRepeat(h,5.167),.19,aa);
            float point=atRibbon(abs(tower-.937)*.861+max(0.,h-14.24),1.466,aa);
            float lancet=point*atRibbon(h-19.421,6.499,aa);
            float stone=.561-.248*buttress-.141*slats+.423*reveal-.439*web;
            stone-=.464*gate+slots*(.114+.218*slats)+lancet*.271;
            stone+=.139*fret;
            stone*=.852+.139*cos(q.x*2.43)+.094*sin(q.x*.61);
            stone*=1.-.47*atRibbon(tower,tw*.452,aa)*smoothstep(47.,58.,h);
            vec3 vista=mix(vec3(.329,.443,.601),vec3(1.,.852,.677)*max(.054,stone),mask);
            float wing=(sign(slope.x)*9.138-p.z)/(abs(slope.x)<.001?.001:slope.x);
            vec2 wingPoint=vec2(p.x+wing,p.y+slope.y*wing);
            float sash=atRibbon(atRepeat(wingPoint.x+.482,2.485),.772,.187)
                *atRibbon(atRepeat(wingPoint.y+.431,3.913),1.209,.144);
            vec3 wall=mix(vec3(.334,.332,.301),vec3(.066,.074,.097),sash);
            if(wing>0.&&wingPoint.x<113.117&&wingPoint.y<23.42)vista=wall;
            // Deep lintels, champagne-colored trim and the luminous
            // light-shelves just inside the three entrances.
            float border=abs(atRepeat(p.z,4.036));
            float revealShade=(1.-.608*smoothstep(.99,1.34,border))*(1.-.481*smoothstep(14.,18.,p.y));
            float sheen=.174+.193*pow(clamp(1.+v.x,0.,1.),1.83);
            float light=atRibbon(p.y-4.627+v.y*.553,.172,.053);
            float strip=atRibbon(border-.976,.039,.018);
            float room=.009+.101*strip+.021*(1.-smoothstep(.54,.94,abs(seam)));
            #ifdef CITY_INTERIOR
              vista=nxOutside(vista);
            #endif
            return (vista*sheen+vec3(1.,.766,.593)*(room+.333*light))*revealShade;
         }
       `+s.fragmentShader.replace('#include <opaque_fragment>',`
          outgoingLight=courtReflection(aPanel);
          #include <opaque_fragment>`)
    }
    return m
 }
 function coatings(k,b,a,mid=false){
    if(a.finishes)return
    const {T}=k,C=cos(b.ry),S=sin(b.ry)
    const origin=new T.Vector3(b.x+S*center,k.height(b.x,b.z)+ground,b.z+C*center)
    const basis=new T.Matrix3().set(C,0,-S,0,1,0,S,0,C)
    if(!mid)a.courtGlass=plateGlass(k,origin,basis)
    const clock={value:0}
    if(!mid&&k.animate)k.animate(t=>{clock.value=t%1600})
    const fragment='uniform vec3 atOrigin;uniform mat3 atBasis;uniform float atSeconds;varying vec3 vAt,vAN;varying vec2 vAU;\n'
    function batch(zone){
       const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
       m.userData.noShadow=true
       if(zone)m.userData.atZone=zone
       if(!mid){
       m.customProgramCacheKey=()=>'international.building.3'
       m.onBeforeCompile=s=>{
          Object.assign(s.uniforms,{atOrigin:{value:origin},atBasis:{value:basis},atM:{value:a.nephrite},atSeconds:clock})
          s.vertexShader=fragment+s.vertexShader.replace('#include <project_vertex>',`
             vAt=atBasis*((modelMatrix*vec4(position,1.)).xyz-atOrigin);
             vAN=atBasis*mat3(modelMatrix)*normal;
             vAU=uv;
             if(abs(floor(color.r*.5)-8.)<.1){
                float dir=vAt.z>0.?1.:-1.;
                float shift=(fract(atSeconds*1.4091739)-.5)*dir;
                vec3 dx=vec3(-.35056,(abs(vAt.z)<1.779?.20076:-.16844),0.)*shift;
                vAt+=dx;
                transformed+=dx*atBasis;
             }
             #include <project_vertex>`)
          s.fragmentShader=fragment+finish+s.fragmentShader.replace('#include <opaque_fragment>',`
             outgoingLight=atSurface(diffuseColor.rgb);
             #include <opaque_fragment>`)
       }
       }
       const type=new T.MeshBasicMaterial({map:a.letters,vertexColors:true,alphaTest:.267})
       type.userData.noShadow=true
       if(zone)type.userData.atZone=zone
       return {room:m,letter:type}
    }
    a.finishes={}
    for(let zone of [0,1,2,4,8])a.finishes[zone]=batch(zone)
    const panel=(color,opacity)=>{
       const m=new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
       m.userData.noShadow=true
       return m
    }
    a.clear=panel(0xbfcbd3,.096);a.glazing=panel(0x96adb7,.193)
 }

 function blocks(d){
    const {k,lod,ext}=d,{B,arch}=ext
    const rise=(x,z,w,t,lo,hi,n,thin=false)=>arch(x,z,w,t,lo-ground,hi-ground,n,thin)
    function crown(){
       rise(41.298,.019,42.919,33.212,23.438,145.4,31)
       rise(74.103,.033,24.614,21.32,23.43,145.4,31)
       rise(53.174,.012,66.437,21.226,145.4,156.4,3)
       penthouse(k,lod,54.479,156.4-ground,.017,23.7,12.668)
       for(let t of S)penthouse(k,lod,54+t*23.13,156.4-ground,.084,11.1,5.6)
       B(68.889,29.698-ground,.017,16.68,12.37,35.846,middle)
       B(59.963,21.521,.014,79.923,3.647,18.277,middle)
    }
    function base(){
       // The west vestibules and the east lobby have different clear
       // heights. No solid part of the setback mass enters either one.
       rise(36.546,.035,33.44,41.12,7.62,23.421,4)
       rise(37.44,-25.357,31.08,9.086,7.756,23.508,4)
       B(61.678,16.623,.009,17.112,13.581,18.916,middle)
       B(49.637,6.038,22.151,6.317,2.818,7.028,limestone)
       for(let s of S){
          B(52.957,21.358,.023+s*17.208,66.219,26.789,5.122,limestone)
          B(69.28+s*.364,16.231,s*.012,.69,6.083,18.131,middle)
          B(35.312,6.034,s*8.288,31.128,2.814,14.642,limestone)
          B(51.071,6.083,s*19.458,4.252,2.901,9.374,limestone)
       }
       B(40.621,1.784,-18.394,12.784,4.891,15.943,limestone)
       B(22.119,3.73,-17.884,4.623,7.714,15.266,limestone)
       B(33.511,3.749,-27.381,17.818,7.691,4.847,limestone)
       B(77.32,13.79,-9.924,12.011,10.71,1.424,middle)
       // back wall above the fifth avenue glass
       B(97.277,21.322,0,5.399,3.642,18.276,limestone)
    }
    function wing(s){
       const z=s*19.612
       rise(82.488,z,59.126,20.948,7.698,23.42,4,true)
       rise(82.878,z,54.312,15.368,23.42,28.58,1,true)
       B(76.516,29.064-ground,z,38.31,.897,11.008,0x5c6650)
       B(82.879,28.623,z,54.239,.233,15.169,limestone)
       for(let i=0;i<3;i++){
          const x=62.032+14.791*i
          B(x,29.181,z,8.617,.991,5.729,0x777675)
          B(x,29.734,z,8.699,.195,5.903,pale)
          if(!lod)for(let j=0;j<7;j++)B(x-3.471+j*1.144,29.951,z,.194,.312,5.387,alloy)
       }
       if(lod)return
       for(let i=0;i<6;i++){
          const u=60.809+i*8.69
          for(let t of S){
             const v=z+6.517*t
             B(u,28.896,v,7.337,.376,1.316,0x88837a)
             B(u,29.361,v,7.16,.585,1.204,0x45533c)
             for(let q=-3;q<=3;q++)ext.shrub(u+q,29.606+sin(u+q)*.149,v,.822,.51,.698)
          }
       }
    }
    k.phases(base,crown,function palazzo(){wing(1)},function northTower(){wing(-1)})
 }

 function flag(d,u,y){
    const {k,a,T,ext,lod}=d,{B,R}=ext
    R(u,y,.196,u,y+2.791,3.974,.054,bronze)
    B(u,y,.232,.188,.549,.211,black)
    if(lod)return
    if(!a.stars){
       const map=k.tex(288,156,c=>{
          for(let i=0;i<13;i++){c.fillStyle=i%2?'#fbf6e7':'#a82a39';c.fillRect(0,i*12,288,12)}
          c.fillStyle='#192d51';c.fillRect(0,0,116,84)
          c.fillStyle='#fff'
          for(let j=0;j<9;j++)for(let i=j%2;i<11;i+=2){
             const x=i*9.6+10,y=j*8.42+8
             c.beginPath()
             for(let n=0;n<10;n++){
                const radius=n%2?1.48:3.31
                const alpha=n*PI/5-Q
                c.lineTo(x+radius*cos(alpha),y+radius*sin(alpha))
             }
             c.fill()
          }
       })
       a.stars=new T.MeshBasicMaterial({map,side:T.DoubleSide})
       const t={value:0}
       if(k.animate)k.animate(v=>{t.value=v%600})
       a.stars.onBeforeCompile=s=>{
          s.uniforms.atFlag=t
          s.vertexShader='uniform float atFlag;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            transformed.z+=.148*(1.-uv.y)*sin(3.*atFlag+3.*position.x+position.z);
            transformed.x+=.214*(1.-uv.y)*sin(1.8*atFlag+uv.x*4.+position.y);
          `)
       }
       a.stars.customProgramCacheKey=()=>'international.flags.1'
    }
    const f=new T.PlaneGeometry(1,1,10,8),{position,uv}=f.attributes
    for(let j=0;j<uv.count;j++){
       const v=1-uv.getY(j),w=uv.getX(j)
       position.setXYZ(j,u+v*(1.367+.245*sin(w*9.+y*.391+v*3.)),
          y+2.691-1.331*w-3.105*v-.188*w*v,3.817-1.809*w+.526*v+.211*sin(v*4.+3.*u)*v)
    }
    f.computeVertexNormals()
    k.add(f,a.stars,new T.Matrix4())
 }
 // Paired flagship windows. The casework follows the LPC east
 // elevations, pages 76–77. These are original seasonal displays, not
 // captured storefronts. See research/fiStreet.md for the sight lines.
 function courtMaterials(d){
    const {k,T,a,ext:{m}}=d
    channelSkins(k,m)
    if(a.campaign)return
    const r=k.rng(636626)
    // Four separate prints share one sheet. The near objects (including
    // the cab and its wheels) stay in front of the paper at every angle.
    const map=typeof document==='undefined'?null:k.paintSteps(1024,768,function*(c){
       function fill(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
       function fade(x1,y1,x2,y2,...colors){
          const g=c.createLinearGradient(x1,y1,x2,y2)
          colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t))
          return g
       }
       function shape(color,pts){
          c.beginPath()
          pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
          c.fillStyle=color;c.fill()
       }
       function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
       function word(x,y,font,ink,t){
          c.fillStyle=ink;c.font=font;c.textAlign='center';c.fillText(t,x,y)
       }
       function print(i,draw){
          c.save();c.translate((i%2)*512,384*floor(i/2))
          c.beginPath();c.rect(0,0,512,384);c.clip();draw()
          // Falloff at the edge of the lightbox and a little paper tooth.
          fill(0,0,512,384,fade(0,0,0,384,'#1709154d','#250a1100','#40120000','#20080438'))
          for(let j=0;j<870;j++)fill(512*r(),384*r(),.5+r()*1.25,1,j%3?'#1a0d1417':'#fffdf42d')
          c.restore()
       }
       print(0,()=>{
          fill(0,0,512,384,fade(0,0,0,384,'#477993','#c2e5ea','#fff8d9','#e99468','#a3533d'))
          disc(125,114,47,'#fff9cb')
          // Draw the successive arrises of each ridge instead of one
          // continuous outline. Their facets get warmer toward the case.
          for(let j=0;j<4;j++){
             const pts=[]
             for(let i=0;i<43;i++){
                const x=i*12.7-4,y=144+48*j+20*sin(.187*i+j*3.1)+13*sin(i*.79)-31*r()
                pts.push([x,y])
             }
             const color=['#d8ac90','#c8815e','#934b39','#552f2b'][j]
             shape(color,[[0,384],...pts,[512,384]])
             for(let i=1;i<43;i++){
                const [x,y]=pts[i],lo=5+34*r()
                shape(y>pts[i-1][1]?'#fee3c263':'#47263432',[pts[i-1],pts[i],[x-lo*1.26,y+lo]])
             }
          }
          for(let j=0;j<84;j++)fill(478*r(),274+r()*110,3+r()*34,.92,j%3?'#f5b88b5f':'#2b16144c')
          word(268,191,'28px Georgia','#fffbec','BANANA REPUBLIC')
          word(268,218,'13px Arial','#fff7e0','T H E   T R A V E L   E D I T')
       })
       yield
       print(1,()=>{
          fill(0,0,512,384,fade(0,0,0,384,'#ad733d','#fff1cf','#f0c09a','#de8c62'))
          // Long colonnade and striped pools of sun.
          for(let i=8;i>=0;i--){
             const q=.826**i,x=323-178*q,y=232-209*q,w=169*q
             const color=fade(x,0,x+w,0,'#6b311f','#e29c62','#edbb8a','#995638')
             fill(x,y,w*.32,384,color)
             c.beginPath();c.moveTo(x,0);c.lineTo(x,y+w)
             c.bezierCurveTo(x+.016*w,y+.33*w,x+.58*w,y,x+w,y)
             c.lineTo(x+w,0);c.closePath();c.fillStyle='#7f432d';c.fill()
             fill(x+w*.27,y,w*.067,384,fade(x+w*.27,0,x+w*.34,0,'#fef0bc','#d98c58'))
             fill(x-.015*w,y+w*.56,w*.381,w*.044,'#fff0c9')
             const h=229+128*q
             shape('#75372d79',[[x+w*.32,h],[x+w*.32,h-8*q],[511,h-1*q],[511,h+14*q]])
             fill(499-68*q,y,w*.344,384,color)
          }
          fill(0,0,166,384,fade(0,0,166,0,'#422220','#a35c37','#ce8e5d'))
          word(176,165,'90px Georgia','#fff2d4','BR')
          word(176,195,'13px Arial','#fff4db','N E W    Y O R K')
       })
       yield
       for(let i=0;i<2;i++){
         print(i+2,()=>{
          fill(0,0,512,384,fade(0,0,0,337,...(i?['#207792','#7ecbdd','#fbecb9','#f8af55']:['#253041','#41608f','#ac8490','#f4b37a'])))
          disc(i?372:141,i?164:173,48,i?'#fff9ca':'#ffd17a')
          for(let j=0;j<3;j++){
             let x=-21
             while(x<512){
                let y=144+j*45+61*r()-51*r(),w=14+29*r(),b=i?'#286986':'#1f3044'
                if(i&&x<350)y+=51
                const color=fade(0,y,0,377,b+['77','bc','ff'][j],i?'#2b5869':'#192231')
                if(r()<.43){
                   fill(x+w*.168,y-14,w*.66,15,color);fill(x+w*.5,y-34,1,24,b)
                }
                fill(x,y,w,392-y,color)
                for(let u=x+3;u<x+w-3;u+=5)for(let h=y+4;h<382;h+=7){
                   if(r()<.436)fill(u,h,2.82,3.981,i?'#ffedb591':r()<.51?'#ffc271d9':'#fff4de90')
                }
                x+=w-.29
             }
          }
          if(i){
             for(let j=0;j<13;j++)fill(0,327+j*5,512,4,'#7ecbdb30')
          }else{
             word(294,92,'18px Arial','#ffe2ac','6 3 6')
             word(294,119,'bold 21px Arial','#ffefc8','FIFTH AVENUE')
          }
         })
         yield
       }
    },true)
    k.phases(function caseLights(){
     if(map)map.anisotropy=k.eco?2:6
     a.campaign=new T.MeshBasicMaterial({map,color:0xfffaf4})
     a.campaign.name='Atlas Court • lightboxes'
     a.campaign.userData.noShadow=true
    })
 }
 function courtPaper(d,index,x,y,z,w,h){
    const u=(index%2)*.5,v=.5-.5*floor(index/2)
    d.ext.plane(x,y,z,w,h,d.a.campaign,u+.003,v+.005,u+.497,v+.495)
 }
 // 626 Fifth. Brass-necked dress forms and luggage stand on ash
 // platforms, in front of a smaller illuminated campaign panel.
 function travelWindow(d,t){
    const {B,R,G,k}=d,atelier=globalThis.CityFifthAtelier?.(k)
    const coppered=[0xad5d39,16],leather=0x85421e,linen=0xf1d5a4
    const fig=t>0?1:-1,u=fig*1.614
    B(0,2.25,.129,4.628,3.698,.037,coppered)
    for(let i=-2;i<=2;i++){
       const x=i*.907
       B(x,2.233,.161,.896,3.653,.031,[i%2?0xa75531:0xb56242,16])
    }
    B(-fig*.174,1.937,.203,3.471,2.664,.052,piano)
    courtPaper(d,t>0?0:1,-fig*.174,1.937,.24,3.37,2.589)
    B(0,.519,.451,4.492,.073,.628,[0xd2a06b,16])
    B(0,.57,.454,4.478,.051,.619,[0xf3e1c5,16])
    B(u,.624,.474,1.177,.058,.574,pewter)
    B(u,.662,.494,1.159,.025,.549,[0xe5d3ab,16])
    // The style at the southern end of the pair faces the other way.
    const styles=t>0?['trench','jacket']:['cocktail','trench']
    for(let i=0;i<=1;i++){
       const x=u+(i-.5)*.633*fig,z=i?.521:.486
       R(x,.672,z,x,.684,z,.223,brushed,16)
       atelier?.outfit(x,.686,z,fig*(i?-.247:.207),styles[i],t>0?i?0x7c6344:0xe2ae5e:i?0x4d3733:0xf1d1a4,
          t>0?i?0x4f3f36:0xc89755:i?0x281e1a:0x704228,i?1.077:1.023,0xd7bb91,true)
    }
    const table=-fig*1.366
    B(table,.994,.482,.538,.799,.338,paleStone)
    B(table,1.395,.481,1.372,.051,.474,brushed)
    B(table,1.434,.481,1.346,.027,.47,[0xf1dfb7,16])
    R(table,.662,.491,table,.714,.491,.339,brushed,20)
    const valiseX=table+fig*.698
    G(valiseX,.596,.514,-.17*fig,()=>{
       B(0,.159,0,.642,.314,.288,darkLeather)
       B(0,.322,0,.65,.066,.299,tan)
       for(let p of S){
          B(.184*p,.178,.15,.049,.354,.012,brushed)
          B(.184*p,.219,.161,.053,.048,.014,trim)
          R(.079*p,.357,0,.079*p,.414,0,.013,trim,6)
       }
       R(-.078,.413,0,.078,.413,0,.016,darkLeather,7)
    })
    atelier?.bag(table-.431*fig,1.449,.502,.258*fig,t>0?leather:0x272329,0xc49c5c,.389,.273,.189)
    atelier?.bag(table+.357*fig,1.448,.539,-.09*fig,t>0?linen:0xaa7551,0xb08956,.336,.197,.17)
    // Soft brim on a thin spindle with a ribbon on the crown.
    const v=table+.008*fig
    R(v,1.447,.501,v,1.46,.501,.089,brushed,12)
    R(v,1.459,.501,v,1.92,.501,.01,brushed,7)
    R(v,1.891,.501,v,1.903,.501,.188,[0xdfc08d,16],20)
    R(v,1.905,.501,v,2.031,.501,.108,[0xf0d39a,16],16)
    R(v,1.914,.501,v,1.943,.501,.115,tan,16)
 }
 // A single modular display is viewed from both Fifth and the court.
 // Broad enamel sections share the molded brick shader used in the shop.
 // Only exposed studs, wheels and the silhouettes need additional geometry.
 function cabWindow(d){
    const {B,R,text}=d
    const chrome=[0x9cabb7,15],darkGlass=[0x253f51,15],black=[0x181923,15]
    const y=1.498
    // Brick plinth and wheel contact pads.
    B(0,.835,.477,3.864,.626,.536,hub)
    B(0,1.165,.477,3.943,.043,.573,graphite)
    B(0,1.034,.748,3.551,.027,.027,milk)
    text('NEW YORK',0,.832,.763,1.063,.15)
    for(let s of S){
       for(let j=0;j<6;j++)B(s*(.691+j*.158),.836,.758,.121,.043,.014,j%3?sunshine:brickWhite)
       const x=s*1.072
       R(x,y,.423,x,y,.693,.331,black,20)
       R(x,y,.69,x,y,.712,.251,brickWhite,24)
       R(x,y,.711,x,y,.723,.216,graphite,20)
       R(x,y,.722,x,y,.733,.129,chrome,16)
       for(let j=0;j<8;j++){
          const u=x+.151*sin(j*PI/4),v=y+.151*cos(j*PI/4)
          R(u,v,.722,u,v,.741,.037,chrome,7)
       }
       R(x,y,.732,x,y,.749,.072,hub,10)
    }
    B(.018,y+.105,.429,3.49,.402,.269,yolk)
    B(.027,y+.333,.445,3.377,.155,.284,sunshine)
    B(.059,y+.457,.439,3.144,.094,.207,yolk)
    B(.022,y+.135,.595,1.422,.427,.056,sunshine)
    for(let s of S){
       for(let j=0;j<3;j++){
          const x=s*(1.075+.007*j),z=.621+.019*j
          B(x,y+.357-.037*j,z,.661+j*.062,.043,.041,yolk)
       }
       for(let j=-2;j<=2;j++)B(s*1.074+j*.162,y+.486,.53,.108,.036,.119,sunshine)
       B(s*1.671,y+.159,.491,.274,.087,.237,s===1?milk:brickRed)
       B(s*1.682,y-.016,.482,.312,.112,.253,chrome)
       B(s*.247,y+.211,.63,.116,.025,.021,hub)
    }
    // Stepped windscreen with a plated belt line.
    B(-.161,y+.701,.431,1.692,.456,.162,darkGlass)
    for(let j=0;j<6;j++){
       const v=y+.493+.073*j
       B(.863-.046*j,v,.469,.591-.082*j,.071,.177,darkGlass)
       B(1.227-.089*j,v,.473,.143,.071,.231,sunshine)
       B(-1.127+.033*j,v,.449,.242-.023*j,.071,.204,yolk)
       B(-1.02+.025*j,v,.53,.108,.071,.079,chrome)
    }
    B(-.116,y+.699,.571,.095,.451,.053,hub)
    B(-.108,y+.949,.469,1.913,.071,.26,sunshine)
    B(-.143,y+1.018,.463,1.756,.066,.224,yolk)
    for(let j=0;j<12;j++)B(-.918+j*.143,y+1.062,.469,.097,.035,.153,sunshine)
    B(-.207,y+1.151,.466,.523,.161,.206,brickWhite)
    text('TAXI',-.207,y+1.155,.584,.399,.121,0,ink)
    B(-.097,y+.413,.616,2.806,.098,.051,black)
    for(let j=0;j<40;j++)B(-1.465+j*.07,y+.413+(j%2-.5)*.047,.649,.067,.046,.011,brickWhite)
    R(-.413,y+.126,.622,-.413,y+.126,.659,.141,hub,18)
    text('TAXI',-.413,y+.127,.673,.216,.073)
    B(.088,y+.108,.627,.021,.357,.041,yolk)
 }
 function cityWindow(d){
    const {B,R,text}=d
    const frost=[0xc4d5db,15],stone=[0xf3d8ac,15],dark=[0x396275,15]
    B(0,.612,.46,4.184,.193,.481,hub)
    B(0,.714,.46,4.223,.04,.49,trim)
    for(let i=-4;i<=4;i++){
       if(!i)continue
       const x=.449*i,y=.73,h=[0,.774,1.417,.961,.589,1.141,.838,1.646,1.19][i>0?i:4-i]
       const face=i%2?frost:stone
       B(x,y+h*.48,.386,.383,h,.239,dark)
       B(x,y+h,.386,.267,.116,.222,face)
       B(x,y+h+.096,.386,.153,.086,.116,face)
       for(let j=-1;j<=1;j++)B(x+j*.134,y+.487*h,.51,.041,.972*h,.049,face)
       for(let j=0;j<floor(h/.18);j++)B(x,y+.113+j*.18,.547,.374,.036,.04,face)
       for(let j=0;j<2;j++)B(x-.051+j*.102,y+h+.161,.386,.059,.043,.074,face)
       if(i%2)R(x,y+h+.16,.378,x,y+h+.303,.378,.017,trim,6)
    }
    // Tapered Art Deco shaft and the three-part illuminated mast.
    B(0,1.104,.538,.733,.751,.336,stone)
    B(0,1.563,.543,.553,1.246,.298,stone)
    B(0,1.966,.543,.439,1.384,.304,dark)
    for(let j=-2;j<=2;j++)B(j*.093,1.974,.699,.049,1.45,.065,stone)
    for(let s of S){
       B(s*.269,1.521,.677,.071,1.047,.062,frost)
       B(s*.344,1.139,.695,.063,.746,.078,dark)
       for(let j=0;j<4;j++)B(s*.283,1.168+j*.076,.746,.103,.03,.029,brickBlue)
    }
    for(let j=0;j<5;j++)B(0,2.715+j*.078,.539,.517-j*.077,.073,.314-j*.034,
          [brickWhite,brickBlue,brickWhite,brickRed,graphite][j])
    R(0,3.045,.53,0,3.294,.53,.058,frost,10)
    R(0,3.281,.53,0,3.582,.53,.024,brushed,8)
    R(0,3.539,.53,0,3.587,.53,.029,redLED,8)
    B(0,.962,.732,2.347,.352,.035,black)
    text('NEW YORK',0,.973,.767,1.879,.219)
 }
 function toyWindow(d,t){
    const {B,R,text}=d,w=4.364
    B(0,2.252,.14,w+.19,3.601,.079,lemon)
    courtPaper(d,t>0?3:2,0,2.286,.204,w,3.352)
    for(let s of S){
       B(s*2.108,2.236,.241,.139,3.387,.086,lemon)
       for(let i=0;i<16;i++){
          const x=s*2.107,y=.678+.21*i
          R(x,y,.279,x,y,.333,.057,sunshine,8)
       }
    }
    B(0,.527,.444,4.636,.077,.621,sunshine)
    B(0,.58,.459,4.502,.035,.607,lemon)
    if(t>0)cityWindow(d)
    else cabWindow(d)
    const x=t>0?1.567:-1.637,y=3.328
    B(x,y,.413,.802,.812,.098,brickRed)
    B(x,y,.474,.777,.782,.024,[0xdb1a1a,16])
    text('LEGO',x,y,.504,.718,.301,0,0xfff2b3)
    for(let s of S)R(x+.24*s,3.71,.416,x+.24*s,4.016,.416,.007,trim,5)
 }
 function flagshipCase(d,north,t){
    const {ext,G,lod,k}=d,{B,R,P,m}=ext
    const x=t*6.092
    if(!north)d.text('BANANA REPUBLIC',x,4.567,.136,3.243,.312,0,0x1a1716)
    if(lod){
       B(x,2.249,.059,4.969,3.683,.178,black)
       B(x,.248,.142,4.971,.489,.168,granite)
       B(x,2.201,.181,4.525,3.248,.068,north?0x9b7956:0x70513c)
       if(north){
          B(x+t*1.52,3.328,.239,.814,.801,.047,0xcd201c)
          d.text('LEGO',x+t*1.52,3.329,.274,.646,.277)
       }
       return
    }
    G(x,0,0,0,()=>{
       const umber=0x25211f,fs=0x665342
       // Bronze sheet, glass channel and limestone return are separate
       // in section. The door, paving and jamb alignments are unchanged.
       B(0,2.233,.057,5.033,3.809,.096,umber)
       B(0,.253,.407,4.966,.5,.777,granite)
       B(0,.449,.804,5.013,.107,.121,umber)
       B(0,.514,.848,4.943,.031,.067,fs)
       B(0,.542,.842,4.829,.016,.037,black)
       B(0,.371,.822,4.998,.031,.058,bronze)
       for(let p of S){
          B(p*2.381,2.203,.445,.184,3.861,.716,umber)
          d.B(p*2.26,2.237,.44,.041,3.708,.667,[north?0xefbd22:0xffebd2,16])
          B(p*2.337,2.251,.806,.15,3.582,.085,umber)
          B(p*2.344,2.231,.858,.028,3.576,.034,fs)
          B(p*1.122,2.242,.824,.062,3.423,.073,umber)
          B(p*1.126,2.25,.866,.016,3.444,.017,fs)
       }
       B(0,4.067,.441,5.086,.294,.757,umber)
       for(let i=0;i<3;i++)B(0,3.963+i*.087,.833,4.972,.039,.059,i?0x514437:0x685b49)
       d.B(0,3.883,.422,4.498,.084,.732,piano)
       for(let i=-2;i<=2;i++){
          const u=i*.923
          R(u,3.909,.576,u,3.775,.576,.103,black,10)
          d.R(u,3.781,.576,u,3.762,.576,.071,milk,10)
       }
       d.B(0,3.858,.264,4.412,.059,.071,milk)
       P(0,2.245,.792,4.571,3.406,m.channel.pane)
       // Schedule each physical display independently when streaming.
       k.phases(function merchandise(){d.use(0);if(north)toyWindow(d,t);else travelWindow(d,t)})
    })
 }
 function wingDoors(d,north){
    const {k,ext,G,text}=d,{B,P,R,m}=ext
    const {stone}=channelApi(k,ext,0)
    for(let s of S){
       stone(s*6.015,4.247,-.032,8.883,6.751)
       B(s*6.013,.391,.049,8.909,.737,.126,0x675f55)
       B(s*6.01,.785,.046,8.904,.067,.103,0x938772)
       for(let j=0;j<4;j++)B(s*(2.329+2.412*j),.376,.117,.017,.704,.018,0x38342f)
    }
    stone(0,15.452,.006,20.921,15.616)
    stone(0,5.218,.446,3.941,5.513)
    for(let s of S){
       B(s*1.827,1.339,.182,.416,2.709,.547,limestone)
       stone(s*1.823,1.343,.466,.422,2.706)
       B(s*1.819,.453,.409,.444,.947,.19,0x756a5e)
       B(s*1.61,4.988,.495,.063,4.642,.081,0x1b1d1c)
       B(s*1.677,4.951,.528,.045,4.742,.093,0x9d8974)
       B(s*1.426,1.251,.279,.243,2.563,.434,north?0xac9c86:0x362b22)
       B(s*1.504,1.257,.489,.011,2.508,.054,0x31241d)
       B(s*1.451,.169,.487,.366,.344,.211,north?0x86775f:0x514333)
       d.B(s*1.511,1.196,.536,.121,.375,.093,brushed)
       d.B(s*1.512,1.263,.589,.064,.067,.019,milk)
       B(s*1.613,7.171,.557,.209,.116,.149,middle)
       B(s*1.301,1.299,.278,.04,2.357,.111,north?0x726858:0x604d33)
       R(s*1.358,.831,.559,s*1.358,1.673,.559,.031,brass,10)
       for(let j=0;j<2;j++)R(s*1.358,.856+.797*j,.431,s*1.358,.856+.797*j,.582,.029,brass,7)
    }
    B(0,2.431,.457,2.972,.102,.583,north?0x594f41:0x211e1a)
    B(0,2.335,.646,2.818,.067,.046,brass)
    B(0,.009,.531,2.796,.021,.838,0x82705b)
    B(0,.019,.544,2.628,.016,.791,black)
    for(let j=0;j<8;j++)B(0,.031,.239+j*.087,2.532,.014,.021,0x7d6b54)
    for(let i=-1;i<=1;i++)d.B(i*.983,2.377,.578,.277,.039,.091,milk)
    if(north){
       // The flagship door is open. Keep the same 2.54 m clear path
       // through the vestibule and place the fixed panels at the sides.
       for(let i=-1;i<=1;i++){
          const x=i*.858
          B(x,2.267,.409,.847,.086,.107,0xcab99f)
          B(x,2.217,.366,.811,.036,.091,0x504434)
       }
    }else{
       if(!window.CityShopDepth?.bay?.(k,0,1.253,.181,2.839,2.119,{x:0,w:2.839,h:2.119,seed:476,salon:8,entrySide:0}))
          ext.art(0,1.253,.181,2.839,2.119,35)
       P(0,1.253,.206,2.776,2.104,m.channel.pane)
       for(let j=-1;j<=1;j++){
          const x=j*.928
          B(x,.156,.244,.878,.222,.119,0x352b24)
          B(x,2.199,.212,.913,.119,.096,0x42372b)
          B(x,1.144,.236,.863,.069,.065,0x66563e)
          for(let t of S)B(x+t*.439,1.188,.248,.042,2.022,.093,0x3a322b)
          R(x-.296,.677,.335,x-.296,1.452,.335,.02,brass,8)
       }
       text('PALAZZO D’ITALIA',0,2.569,.878,2.073,.162)
    }
 }
 function elevation(d,s){
    const {G,k,ext,lod,a}=d,{B,R,art,m,P}=ext
    const north=s<0,z=s*19.612
    d.use(0)
    G(courtEnd,0,z,Q,()=>{
       B(0,15.467,-.546,20.939,15.643,1.069,limestone)
       for(let t of S){
          B(t*6.012,3.753,-.314,8.911,7.792,.507,limestone)
          B(t*6.012,.424,-.029,8.895,.987,.113,granite)
       }
       B(0,5.107,-.314,3.139,5.27,.507,limestone)
       for(let i=0;i<5;i++)for(let q=-3;q<=3;q++){
          if(!i&&!q)continue
          const h=i?2.132:1.921,y=6.83+i*3.593,u=q*2.978
          B(u,y,.031,1.447,h+.15,.144,bronze)
          B(u,y,.115,1.282,h,.095,glass)
          if(lod)continue
          const col=(4+q)%4,row=(i+q+7)%6
          ext.plane(u,y,.179,1.253,h-.037,m.profile,(col+.152)*.25,(row+.014)/6,(col+.846)*.25,(row+.715)/6)
          for(let e of [-1,1]){
             B(u,y+.187+.622*e,.216,1.329,.055,.114,alloy)
          }
          B(u,y,.227,.052,h,.095,black)
          B(u,y-h*.5-.112,.179,1.682,.137,.381,pale)
          B(u-1.454,y+.036,.075,.067,3.566,.172,middle)
       }
       for(let i=-1;i<=1;i++)flag(d,i*3.463,i?8.91:18.797)
       B(0,5.215,.186,3.95,5.528,.482,limestone)
       B(0,5.106,.442,3.298,5.171,.151,north?0x414740:0x39332d)
       B(0,2.578,.617,3.363,.245,.487,north?pale:black)
       if(north){
          d.text('636 FIFTH AVENUE',0,2.58,.878,2.877,.156,0,black)
          if(!lod){
             for(let i=0;i<5;i++)for(let j=0;j<7;j++)B((i-2)*.643,3.121+j*.68,.526,.627,.651,.042,(i+j)%3?0x485044:0x525c4e)
             for(let i=0;i<6;i++)B(.15,5.006+i*.231,.581,2.633,.157,.193,0x525744,0,0,.697+i*.074)
             for(let i=0;i<3;i++){
                R(-1.526+i*.515,3.435,.627,.228+i*.514,5.851,.657,.129,0x474f46)
                R(-1.093+i*.52,4.217,.662,-.768+i*.537,6.493,.686,.103,0x657066)
             }
             B(0,8.887,.434,3.153,2.345,.736,0x663c29)
             for(let t of S){
                d.O(t*.734,9.305,.921,.277,.351,.255,0xe6d4b6)
                d.O(t*.785,8.705,.946,.417,.512,.284,0xe1d3c0)
                R(t*.823,8.301,.981,t*.321,8.085,1.078,.158,pale)
                R(t*.892,8.784,1,t*1.181,8.547,1.044,.127,pale)
                R(t*.418,9.764,.885,t*1.313,9.978,.977,.124,brass)
             }
             for(let j=0;j<7;j++)B((j-3)*.328,9.982+.314*cos((j-3)*.444),1.022,.34,.19,.249,brass,0,0,-(j-3)*.128)
          }
       }else{
          d.text('I T A L I A',0,7.064,.529,2.424,.42,0,0x181817)
          for(let t of S){
             R(t*.712,3.364,.587,-t*.233,5.164,.652,.073,black)
             if(!lod)for(let j=0;j<5;j++){
                const u=1.066-j*.143
                R(t*(u-.277),3.632+j*.313,.642,t*u,3.477+j*.31,.701,.064,bronze)
                d.O(t*u,3.474+j*.31,.725,.1,.134,.085,black)
             }
          }
          B(0,1.253,-.013,3.127,2.405,.186,black)
          for(let j=-1;j<=1;j++){
             B(j*.973,1.33,.104,.844,2.175,.099,glass)
             if(lod)R(j*.973+.234,.713,.248,j*.973+.234,1.406,.248,.031,brass)
          }
       }
       if(!lod)wingDoors(d,north)
       for(let t of S)k.phases(function centerpiece(){flagshipCase(d,north,t)})
    })
 }
 function returnDisplay(d,i,n,kind,w,h){
    const {B,R,G,ext,k}=d,{B:solid,P,m,art}=ext
    const tall=h>5,bistro=kind===3||kind===2,atelier=kind===1&&i>8,brick=kind===0&&n===12&&i<5
    const sill=bistro?.211:.476,top=h-.057,height=top-sill,span=w-.126
    const seed=812+n*33+i+kind*431
    const salon=bistro?i%3?3:5:kind===1?8:brick?10:[10,5,12][i%3]
    const door=kind===2&&i===1||kind===3&&i===n-2
    const rim=0x403225,bronzed=0x98744c
    const glassFront=door?.523:.637
    if(!window.CityShopDepth?.bay?.(k,0,sill+height*.5,.231,span,height,{x:0,w:span,h:height,seed,salon,entrySide:door?1:0}))
       art(0,sill+height*.5,.231,span,height,35+seed%3)
    P(0,sill+height*.5,glassFront,span,height,m.channel.pane)
    for(let s of S){
       solid(w*.49*s,h*.5,.386,.127,h,.517,rim)
       solid(w*.49*s,h*.5,.659,.027,h-.071,.041,bronzed)
    }
    solid(0,sill*.5,.428,w,sill,.477,rim)
    solid(0,sill-.043,.678,w,.031,.048,bronzed)
    solid(0,h+.016,.434,w+.117,.176,.529,rim)
    solid(0,h-.067,.709,w+.069,.035,.053,bronzed)
    B(0,h-.097,.487,w-.191,.035,.073,milk)
    if(tall){
       solid(0,4.23,.619,w,.127,.163,rim)
       for(let t of S)solid(w*.282*t,4.918,.605,.049,1.272,.117,bronzed)
    }
    if(door){
       for(let s of S){
          const x=s*1.039
          solid(x,1.537,.487,.091,2.972,.127,rim)
          solid(x,1.537,.561,.029,2.913,.036,bronzed)
          solid(s*.053,1.507,.548,.064,2.761,.074,rim)
          solid(s*.521,.327,.534,.882,.291,.121,bronzed)
          solid(s*.521,1.117,.543,.861,.067,.116,rim)
          R(s*.248,.863,.682,s*.248,1.546,.682,.021,trim,9)
          for(let q of S)R(s*.248,1.205+q*.289,.565,s*.248,1.205+q*.289,.687,.022,trim,7)
       }
       solid(0,2.989,.556,w-.105,.182,.138,rim)
       solid(0,2.895,.574,w-.107,.039,.137,bronzed)
       solid(0,5.055,.547,w-.103,.874,.076,0x1e2429)
       if(kind===3&&n===5)d.text('LIMANI',0,5.057,.609,w*.591,.379,0,0xecd6aa)
       if(kind===2)d.text('PALAZZO D’ITALIA',0,5.059,.611,w*.786,.319,0,0xdfcba5)
       return
    }
    for(let t of S){
       const u=t*w*.253
       solid(u,2.239,.634,.061,tall?3.898:3.657,.077,rim)
       solid(u,2.238,.679,.016,tall?3.901:3.637,.017,bronzed)
    }
    if(atelier){
       const tailoring=globalThis.CityFifthAtelier?.(k),side=i%2?1:-1
       B(0,.524,.423,w-.128,.096,.366,[0xc4965f,16])
       if(i===9){
          for(let j=0;j<3;j++){
             const x=j*.678-.612,h=.679+j*.237
             B(x,(h+.558)*.5,.426,.533,h-.527,.271,oakWall)
             B(x,h,.427,.581,.038,.286,trim)
             tailoring?.bag(x,h+.023,.45,-.18*j,[0xa3684a,0x272524,0xe2b887][j])
          }
       }else{
          B(.449*side,.638,.424,1.374,.142,.382,brushed)
          tailoring?.outfit(.524*side,.715,.401,-.077*side,i===11?'trench':'jacket',
             i===11?0x9b5936:0xb1a28d,0x4a372b,.938,0xd8c29d,true)
          B(-side*.573,.911,.419,.471,.657,.261,paleStone)
          tailoring?.bag(-side*.573,1.241,.448,.184*side,i===11?0xeda75f:0x813b2e)
       }
    }else if(brick){
       for(let j=0;j<4;j++){
          const h=.262+.159*((i*7+j*3)%5),x=(j-1.5)*.602
          const c=[spectrum[(i+j*4)%10],15]
          B(x,.466+h*.5,.428,.592,h,.264,c)
          for(let p of S)R(x+p*.146,.463+h,.426,x+p*.146,.531+h,.426,.091,c,8)
       }
    }else if(bistro){
       // Pale ceramics high in the west dining-room transom.
       if(kind===3&&i%3!==1)for(let j=-1;j<=1;j++){
          const u=j*.641,h=4.564+j*.096
          B(u,4.279,.412,.291,.086,.208,paleStone)
          d.O(u,h,.394,.171,.246+.094*j,.146,[0xe9dbc2,16])
          R(u,h+.114,.393,u,h+.294,.393,.075,[0xf0dec6,16],9)
       }
       const u=i%2?w*.142:-w*.141
       B(u,.921,.402,1.386,.041,.303,paleStone)
       for(let t of S){
          R(u+.48*t,.223,.408,u+.48*t,.902,.408,.043,brushed,7)
          B(u+.311*t,.957,.426,.178,.024,.196,[0xf0eee2,16])
       }
       R(u,.942,.446,u,1.183,.446,.063,tan,9)
       for(let j=-1;j<=1;j++)R(u,1.072,.444,u+j*.089,1.386,.435,.015,0x546144,6)
    }else{
       // Recessed display counter with alternating lit folios.
       const u=i%2?w*.162:-w*.162
       B(u,.711,.431,.89,.417,.282,woodWall)
       B(u,.931,.439,.926,.038,.301,trim)
       for(let j=0;j<4;j++){
          const x=u+(j-1.5)*.136
          B(x,1.072,.434,.117,.274+.043*((i+j)%3),.139,[0x4c4342,0xb6a88d,0xd6c9ae,0x6f3c23][j])
       }
       if(kind===1&&i===1)d.text('BANANA REPUBLIC',0,4.683,.112,w*.842,.309,0,0x241d18)
    }
 }
 function showWindows(d,width,n,kind,baseColor=limestone){
    const {G,k,lod,ext}=d,{B,P,m}=ext
    const DX=width/n,w=DX-.711,h=kind===3||kind===2?5.628:4.083
    B(0,3.735,-.194,width,7.69,.381,baseColor)
    B(0,.317,.026,width-.044,.98,.135,granite)
    if(!lod)channelApi(k,ext,0).stone(0,4.177,.047,width,6.737)
    for(let i=0;i<n;i++){
       const u=DX*(i+.5-n*.5)
       B(u,h*.5+.061,.123,w+.211,h+.269,.152,bronze)
       B(u,h*.5+.099,.148,w,h,.119,black)
       if(lod){
          P(u,h*.5,.311,w-.114,h-.133,m.shopGlass)
          continue
       }
       if(i<n-1)B(u+DX*.497,3.771,.081,.271,7.416,.123,baseColor)
    }
    if(!lod)for(let i=0;i<n;i++){
       const u=DX*(i+.5-n*.5)
       G(u,0,0,0,()=>k.phases(function sideDisplay(){
          d.use(0);returnDisplay(d,i,n,kind,w,h)
       }))
    }
 }
 // The three shallow windows facing the statue read as one panorama.
 // The deck, towers and cables are solid. At each jamb the assembly ends
 // inside the reveal so it never protrudes through the masonry.
 function bridgeBay(d,i,w){
    const {B,R,G,text}=d,y=1.369,r=d.k.rng(218+i)
    const cuts=i<0?[.843,.505]:i>0?[.511,.986]:[.806,.501]
    d.ext.plane(0,2.204,-.234,w,3.287,d.a.campaign,cuts[0],.005,cuts[1],.495)
    const pier=[0xc29d76,15],light=[0xe9c798,15],water=[0x30718f,15]
    B(0,.656,-.037,w-.059,.167,.27,water)
    for(let j=0;j<14;j++)B((j-6.5)*.224,.748,.019,.194,.037,.092,j%2?brickWhite:brickBlue)
    const towerX=-.725*i
    if(i){
       const x=towerX
       B(x,1.083,-.047,.93,.682,.198,pier)
       B(x,1.063,-.056,.777,.727,.244,light)
       for(let s of S){
          B(x+.423*s,2.19,-.049,.185,1.784,.243,pier)
          B(x+.503*s,2.201,-.055,.113,1.527,.216,light)
          for(let j=0;j<4;j++){
             B(x+s*(.329-j*.027),2.419+j*.089,-.044,.109,.093,.153,pier)
             B(x+s*(.131+j*.023),2.448+j*.084,-.042,.074,.088,.163,light)
          }
          for(let j=0;j<6;j++)B(x+.433*s,1.675+.213*j,.081,.158,.042,.039,light)
       }
       B(x,2.225,-.043,.131,1.529,.191,light)
       B(x,2.92,-.043,1.088,.302,.207,pier)
       B(x,3.043,-.044,1.178,.086,.237,light)
       B(x,3.164,-.048,.573,.157,.164,pier)
       for(let j=-4;j<=4;j++)B(x+j*.12,3.097,-.048,.073,.056,.09,pier)
       for(let s of S)R(x+.472*s,3.083,-.041,x+.472*s,3.371,-.041,.018,brushed,6)
    }
    const span=4.374-.725,sag=x=>{
       const u=abs(x+4.374*i)
       return u>span?3.092-(u-span)*.564:1.888+1.204*(u/span)**2
    }
    B(0,y,-.058,w-.062,.138,.224,graphite)
    B(0,y-.042,.059,w-.049,.051,.054,brickRed)
    for(let j=0;j<18;j++){
       const x=(w-.108)*(j/18-.5),n=x+(w-.108)/18
       R(x,sag(x),.11,n,sag(n),.11,.021,brushed,6)
       if(!i||abs(x-towerX)>.58)R(x,sag(x),.101,x,y+.032,.101,.008,trim,4)
       if(j%3)continue
       const u=x+.233,c=[sunshine,brickRed,brickBlue,brickWhite][floor(r()*4)]
       B(u,y+.116,-.051,.349,.082,.124,c)
       B(u-.017,y+.18,-.052,.173,.06,.118,c)
       for(let s of S)R(u+.093*s,y+.08,.005,u+.093*s,y+.08,.046,.037,hub,7)
    }
    if(!i){
       B(0,3.121,-.062,.97,.965,.118,brickRed)
       text('LEGO',0,3.131,.027,.866,.367)
       B(.598,.853,-.021,.771,.136,.113,brickRed)
       B(.607,.963,-.017,.496,.091,.088,brickWhite)
       B(.645,1.049,-.014,.227,.071,.056,brickWhite)
       for(let j=0;j<6;j++)B(.427+j*.073,.964,.043,.043,.054,.027,hub)
    }
 }
 function tailorBay(d,i,w){
    const {B,R,k,ext,G}=d,atelier=globalThis.CityFifthAtelier?.(k)
    if(!window.CityShopDepth?.bay?.(k,0,2.21,-.247,w-.024,3.284,{x:0,w:w-.024,h:3.284,seed:536+i,salon:8,entrySide:0}))
       ext.art(0,2.21,-.247,w-.024,3.284,35)
    const sand=[0xdebf8c,16],cloth=[0xcab183,16]
    B(0,.64,-.045,w-.046,.113,.311,cloth)
    if(!i){
       // A rolling rail and three stepped leather displays.
       for(let s of S){
          R(s*1.474,.692,-.019,s*1.474,2.873,-.019,.026,brushed,9)
          R(s*1.469,.722,-.137,s*1.469,.722,.074,.046,brushed,8)
       }
       R(-1.47,2.861,-.021,1.47,2.861,-.021,.023,trim,8)
       for(let j=-2;j<=2;j++){
          const x=j*.561,h=1.887-abs(j)*.328
          for(let t of S)R(x+.239*t,h,-.123,x+.239*t,2.861,-.123,.008,brushed,4)
          B(x,h,-.041,.511,.058,.245,trim)
          atelier?.bag(x,h+.031,-.022,-.088*j,[0xb08c60,0x3a2419,0xc98536,0x442622,0x8d4a2c][j+2])
          B(x,.873,-.042,.51,.262,.239,j%2?oakWall:woodWall)
          B(x,.991,-.044,.527,.058,.251,sand)
       }
       return
    }
    for(let j=0;j<2;j++){
       const x=i*(j*.66-.022),y=.754+j*.088
       B(x,(y+.681)*.5,-.038,.586,y-.676,.329,j?oakWall:woodWall)
       R(x,y,-.038,x,y+.029,-.038,.182,brushed,16)
       const coat=i>0?j?0x3e352b:0xaf7659:j?0xd3ad78:0xe1d6b6
       atelier?.outfit(x,y+.033,-.044,i*(j?-.126:.09),i>0?j?'suit':'jacket':j?'trench':'cocktail',
          coat,j?0x6b584a:0x352c26,j?1.02:.971,0xe4d0b1,true)
    }
    for(let j=0;j<3;j++){
       const x=-i*1.173,h=1.081+j*.582
       B(x,h,-.043,.766,.041,.283,sand)
       for(let t of S)R(x+t*.319,h-.568,-.144,x+t*.319,h+.026,-.144,.015,trim,6)
       if(j===1)atelier?.bag(x,h+.021,-.043,.041*i,i>0?0x974825:0x661e11)
       else for(let p=0;p<4;p++)B(x,h+.059+p*.082,-.027,.489-p*.019,.079,.207,
            [[0xad7548,16],sand,[0x725345,16],cloth][p])
    }
 }
 function arcadeWindows(d,s){
    const {G,k,lod,ext}=d,{B,P,m}=ext
    if(lod){showWindows(d,13.122,3,0);return}
    const dx=4.374,w=3.582
    const {stone}=channelApi(k,ext,0)
    B(0,3.828,-.427,13.136,7.681,.199,limestone)
    stone(0,5.936,-.035,13.126,3.91)
    B(0,.239,-.041,13.153,.519,.409,granite)
    B(0,.484,.173,13.139,.043,.064,black)
    for(let i=-1;i<=1;i++){
       G(i*dx,0,0,0,()=>k.phases(function courtFraming(){
          d.use(0)
          for(let t of S){
             const x=(dx+w)*.25*t
             B(x,2.257,-.162,(dx-w)*.5-.014,3.548,.241,limestone)
             stone(x,2.241,-.031,(dx-w)*.5,3.481)
             B(w*.5*t,2.225,-.047,.118,3.411,.462,0x332c25)
             B(w*.5*t,2.237,.194,.053,3.384,.045,0x735637)
             B(w*.288*t,2.238,.187,.046,3.404,.047,0x34261f)
             B(w*.288*t,2.24,.216,.013,3.37,.019,0x81643b)
          }
          B(0,.552,-.024,w+.101,.102,.482,0x28241f)
          B(0,3.951,-.008,w+.153,.165,.488,0x29221c)
          B(0,3.958,.246,w+.197,.054,.032,0x614c34)
          d.B(0,3.851,-.049,w-.116,.039,.209,milk)
          P(0,2.22,.151,w-.053,3.384,m.channel.pane)
          k.phases(function courtDisplay(){
             d.use(0)
             if(s<0)bridgeBay(d,i,w)
             else tailorBay(d,i,w)
          })
       }))
    }
 }
 function curbFaces(d,s){
    const {G,ext,lod}=d,{B}=ext
    // Shoulder faces at the W 50 / W 51 side-street entrances.
    if(s===1){
       B(44.996,3.712,23.154,4.511,7.72,4.943,limestone)
       B(54.217,3.718,22.602,4.794,7.751,6.014,limestone)
       B(52.287,3.712,27.917,1.013,7.72,4.513,limestone)
    }else{
       B(52.313,3.701,-20.181,.988,7.733,19.717,limestone)
       B(46.783,3.682,-20.184,.971,7.722,19.74,limestone)
    }
    B(68.163,3.69,s*19.997,30.782,7.938,18.899,limestone)
    if(s===1||lod)B(97.338,3.659,s*19.517,28.508,7.736,20.047,limestone)
    G(82.939,0,s*30.081,s===1?0:PI,()=>d.k.phases(function gallery(){showWindows(d,60.282,12,s>0?1:0)}))
    G(106.574,0,s*side,s===1?PI:0,()=>d.k.phases(function arcade(){arcadeWindows(d,s)}))
    if(s===1)G(31.278,0,20.651,0,()=>d.k.phases(function gallery(){showWindows(d,22.914,5,2)}))
    else{
       G(35.951,0,northDoor,PI,()=>d.k.phases(function gallery(){showWindows(d,22.682,5,0)}))
       G(22.216,0,-28.05,-2.27,()=>d.k.phases(function gallery(){showWindows(d,6.243,1,0)}))
    }
 }
 function plazaFace(d){
    const {G,ext}=d,{B}=ext
    B(22.968,6.115,-hall,6.309,2.762,4.468,limestone)
    B(28.461,3.789,7.161,16.519,7.544,25.152,limestone)
    B(34.305,3.708,-19.917,18.374,7.672,18.841,limestone)
    B(25.038,6.091,-hall,10.251,2.723,4.536,middle)
    G(westDoor,0,-18.093,-Q,()=>d.k.phases(function gallery(){showWindows(d,15.723,3,3)}))
    G(westDoor,0,7.433,-Q,()=>d.k.phases(function gallery(){showWindows(d,26.386,5,3)}))
 }

 function courtPortals(d){
    const {k,G,ext,lod,text}=d,{B,R}=ext
    const stone=channelApi(k,ext,0).stone
    G(fore,0,0,Q,()=>{
       const w=2.712
       stone(0,20.721,.019,18.261,5.466)
       for(let s of S){
          for(let [x,X]of [[w*.5,entry-w*.5],[entry+w*.5,side]]){
             const u=mid(x,X)*s
             stone(u,9.374,.057,X-x-.067,17.38)
             B(u,.31,.061,X-x,.676,.093,0x534d49)
             B(u,.672,.086,X-x,.059,.107,0x837971)
             B(u,17.958,.059,X-x-.041,.074,.084,middle)
             // Granite thresholds remain flush through all three bays.
             B(u,.028,.442,X-x-.081,.044,.684,0x6d6459)
             B(u,.036,.271,X-x-.157,.043,.094,0x393633)
             if(x>2){
                B(u,2.532,.173,.382,.819,.216,black)
                B(u,2.516,.291,.307,.774,.049,bronze)
                for(let p of S){
                   B(u+p*.102,2.529,.322,.025,.696,.078,brass)
                   d.B(u+p*.047,2.539,.328,.067,.583,.046,sconce)
                }
             }else{
                B(u,1.611,.142,.383,.511,.069,0x504437)
                B(u,1.606,.184,.339,.472,.028,brass)
                B(u,1.637,.209,.294,.244,.023,0x26241f)
                for(let j=0;j<4;j++)B(u,1.659-.027*j,.225,.241-.018*j,.009,.016,0xdfc88d)
             }
          }
       }
       for(let z of portals)G(z,0,0,0,()=>{
          for(let s of S){
             B(s*1.301,10.811,-.162,.111,14.379,.151,0x382923)
             B(s*1.214,10.807,-.091,.046,14.334,.093,0x725333)
             B(s*1.252,1.489,-.081,.127,2.883,.142,0x32261f)
             B(s*1.192,1.446,-.029,.064,2.794,.144,0x90724d)
             B(s*1.243,.286,-.018,.212,.573,.157,0x6f6053)
             R(s*1.202,.912,.089,s*1.202,1.551,.089,.031,brass,9)
             d.B(s*1.136,3.504,-.121,.052,1.783,.073,sconce)
          }
          for(let j=0;j<6;j++){
             const y=3.681+j*2.844
             B(0,y,-.126,w-.167,.112,.136,0x342520)
             B(0,y+.059,-.063,w-.189,.032,.067,0x84653f)
          }
          B(0,3.012,.015,w-.114,.294,.132,0x26211d)
          B(0,3.135,.061,w-.156,.034,.064,0x876e4f)
          B(0,17.647,-.091,w-.173,.574,.203,0x40261b)
          B(0,17.333,-.093,w-.178,.041,.158,0x786344)
          text('630 FIFTH AVENUE',0,3.006,.099,2.047,.156,0,0xd1bfa4)
          B(0,.019,-.394,2.313,.025,1.237,0x494439)
          B(0,.031,-.333,2.256,.021,1.049,0x211d1a)
          for(let i=-6;i<=6;i++)B(0,.043,-.331+i*.084,2.228,.01,.018,0x7e6a53)
       })
    })
 }
 function courtPlanting(d){
    const {k,ext,G}=d,{B,R,shrub,shade}=ext
    const bed=window.CityBotanical?.(k,{name:'Atlas Court • laurel and summer flowers',seed:6361916,fine:false})
    const seed=k.rng(6304)
    for(let [x,z]of planters){
       const tall=x<105
       shade(x,.018,z,2.17,1.932)
       B(x,.059,z,.917,.111,.917,0x282622)
       B(x,.406,z,1.083,.612,1.083,0x74675a)
       B(x,.701,z,1.107,.089,1.107,0x8a7963)
       B(x,.751,z,.973,.053,.973,0x3a3027)
       for(let j=0;j<4;j++)G(x,0,z,j*Q,()=>{
          B(0,.194,.551,1.012,.037,.028,0x655340)
          B(0,.631,.552,1.021,.023,.021,0x514636)
          for(let i=-4;i<=4;i++)B(i*.104,.416,.552,.019,.399,.019,0x968269)
       })
       if(bed){
          if(tall){
             for(let j=0;j<3;j++)bed.add('laurel',x,.748+j*.832,z,1.331-j*.135,1.394-j*.038,0xaebe73)
          }else bed.add('grass',x,.762,z,1.092,1.129,0xddbd79)
          for(let j=0;j<7;j++){
             const a=j*2*PI/7
             bed.add(tall?'grass':'annual',x+.362*cos(a),.759,z+.363*sin(a),.455,.411+seed()*.138,
                tall?0x7f9a4a:j%2?0xffddae:0xf7f0d4)
          }
       }else{
          for(let j=0;j<10;j++){
             const u=j*2.398,r=.402*sqrt(seed())
             shrub(x+r*cos(u),.99+seed()*.327,z+r*sin(u),.299,.37,.284)
          }
       }
    }
    // The flower trough belongs to the existing plinth, inside its base
    // footprint. None of its planting lies in the pedestrian openings.
    B(atlasX+1.279,1.013,0,.684,.127,1.791,0x7c6c56)
    B(atlasX+1.286,1.077,0,.579,.031,1.672,0x3e321f)
    if(bed){
       for(let i=-2;i<=2;i++){
          bed.add('annual',atlasX+1.251,1.097,i*.315,.423,.344+seed()*.085,i%2?0xffcc4a:0xf8e08a)
          bed.add('grass',atlasX+1.458,1.097,i*.317,.287,.192,0x93ae58)
       }
       bed.flush()
    }
 }
 function sculptureCourt(d){
    const {G,ext,k,lod}=d,{B,R,m,tiles,shade}=ext
    d.use(0)
    B(mid(fore,courtEnd),-.179,0,courtEnd-fore,.316,side*2,granite)
    tiles(mid(fore,courtEnd),0,courtEnd-fore,side*2,0)
    G(atlasX,0,0,Q,()=>{
       B(0,.044,0,4.553,.084,3.716,0x625a50)
       atlasFigure(k,ext,lod)
       shade(0,.012,0,7.4,6.332)
       if(lod)return
       for(let t of S){
          B(0,.591,t*1.689,4.123,.033,.019,black)
          for(let q of S){
             const u=t*1.751,z=q*1.405
             B(u,.601,z,.066,.459,.044,bronze)
             B(u,.281,z,.066,.078,.095,m.pearl)
          }
       }
       // Fine leaf and zodiac bosses beneath the armillary.
       for(let j=0;j<22;j++){
          const u=(j-10.5)*.082
          B(u,2.769,.877,.061,.084,.026,j%2?bronze:brass,0,0,(j%2-.5)*.54)
       }
       for(let j=-3;j<=3;j++){
          const u=j*.387
          R(u,.275,1.782,u,.297,1.782,.049,m.pearl)
       }
    })
    for(let z of streetPosts){
       R(112.803,0,z,112.803,1.028,z,.117,bronze,9)
       if(lod)continue
       R(112.803,.006,z,112.803,.069,z,.156,black,10)
       R(112.803,.951,z,112.803,1.064,z,.127,black,12)
       R(112.803,1.064,z,112.803,1.089,z,.103,brass,12)
       shade(112.803,.013,z,.741,.613)
    }
    if(lod)return
    courtPortals(d)
    for(let s of S){
       B(106.596,.012,s*7.997,13.061,.018,.061,0x746958)
       B(106.591,.014,s*8.124,13.068,.017,.021,0x8c7056)
       B(112.164,.016,s*4.036,.112,.025,7.958,0x534838)
       for(let j=0;j<13;j++)B(112.163,.032,s*(j+.559)*.599,.132,.014,.021,0x93826a)
    }
    for(let s of S)for(let i=0;i<4;i++){
       const x=101.089+i*3.361,z=s*8.521
       B(x,.013,z,.427,.041,.958,bronze)
       B(x,.037,z,.273,.014,.715,m.pearl)
    }
    k.phases(function summerBorders(){courtPlanting(d)})
 }

 function floors(d){
    const {use,panel,B}=d
    use(0)
    const eastCut=[returnX,stop,-3.638,3.638]
    for(let r of split(floorPads,eastCut))panel(r,-.126,.252,check)
    panel([lounge[0],lounge[1],southern,lounge[3]],-.126,.252,check)
    if(d.lod)return
    use(2)
    for(let r of upperPads)panel(r,mezz-.247,.494,tile)
    for(let s of S)B(mid(outerX,stop),-.067,s*1.777,stop-outerX,.132,3.548,piano)
    use(4)
    panel(down,lower-.125,.25,coal)
    for(let q of split([down],[returnX,79,-3.723,3.723]))panel(q,-.407,.189,pewter)
    for(let s of S){
       B(68.941,lower*.5,s*10.319,19.229,4.067,.278,stoneWall)
       B(78.673,lower*.5,s*6.799,.214,4.091,6.243,marble)
       B(78.179,-2.154,s*3.969,2.344,4.197,.343,deep)
    }
    B(59.153,-2.14,0,.231,4.188,20.667,cement)
 }
 function foyerWalls(d){
    const {B,panel,ext,lod,use,G}=d
    use(0)
    B(mid(westWall,eastWall),H+.143,0,eastWall-westWall,.286,side*2,copper)
    B(69.968,9.749,0,.504,19.662,core*2,marble)
    for(let s of S){
       B(82.412,H*.5,s*(side+.133),24.411,H+.032,.268,marble)
       B(70.051,13.763,s*7.429,.342,11.614,3.42,marble)
       B(70.164,4.696,s*7.431,.115,.493,3.412,marble)
       B(70.085,7.048,s*8.977,.28,4.573,.32,marble)
       B(70.159,7.091,s*5.627,.312,4.594,.231,marble)
       B(97.282,9.738,s*8.031,5.394,19.569,2.196,marble)
    }
    if(lod)return
    use(2)
    for(let x of [westWall+.058,eastWall-.051]){
       B(x,H-.184,0,.087,.347,2*side-.019,trim)
       B(x,H-.387,0,.072,.041,2*side-.024,brushed)
    }
    for(let s of S){
       const z=s*(side-.041)
       B(82.331,H-.19,z,24.183,.354,.082,trim)
       B(82.331,H-.398,z,24.137,.042,.065,brushed)
       B(82.366,.142,z,24.166,.278,.084,onyx)
       B(82.366,.294,z,24.166,.046,.092,trim)
       for(let i=0;i<8;i++){
          const x=71.514+i*3.084
          B(x,H-.025,s*8.146,.112,.056,.114,sconce)
          B(x,H-.059,s*8.146,.092,.016,.091,milk)
       }
    }
 }
 function ceiling(d,r,axis=0,n=0,ports=true){
    const {B,panel}=d,[x,X,z,Z]=r,w=X-x,t=Z-z
    const u=mid(x,X),v=mid(z,Z)
    if(w<.018||t<.018)return
    panel(r,corridor+.128,.256,pewter)
    if(d.lod)return
    for(let s of S){
       if(axis===1||ports){
          B(u,corridor-.047,v+s*(t*.5-.153),w-.086,.111,.185,piano)
          B(u,corridor-.109,v+s*(t*.5-.151),w-.137,.033,.119,milk)
       }
       if(axis===0||ports){
          B(u+s*(w*.5-.169),corridor-.046,v,.196,.101,t-.493,piano)
          B(u+s*(w*.5-.172),corridor-.098,v,.122,.029,t-.492,milk)
       }
    }
    for(let i=0;i<n;i++){
       const at=(i+.5)/n-.5
       for(let s of S){
          const a=axis?u+w*at:u+s*.669,b=axis?v+s*.684:v+t*at
          B(a,corridor-.018,b,.102,.043,.102,piano)
          B(a,corridor-.055,b,.059,.039,.062,milk)
       }
    }
 }
 function westWalls(d){
    const {B,G,use,lod}=d
    use(0)
    for(let [i,r]of floorPads.entries()){
       if(i<2)continue
       if(i<4)ceiling(d,r,1,i===2?22:13)
       else ceiling(d,r,0,i===4?8:i===5?7:5)
    }
    for(let i=0;i<bay.length;i++){
       const [x,X]=bay[i],w=X-x,u=mid(x,X)
       B(u,2.208,0,w,4.484,11.536,marble)
    }
    B(27.298,2.206,-5.879,15.042,4.492,.218,deep)
    B(33.471,2.192,-10.341,27.531,4.521,.234,marble)
    B(61.018,2.22,-10.34,18.394,4.521,.231,marble)
    B(61.044,2.22,10.354,18.443,4.521,.26,marble)
    B(39.953,2.202,7.98,.264,4.507,4.529,marble)
    for(let s of S){
       const x=crossing+s*(crossW+.123)
       B(x,2.215,mid(northern,northDoor),.246,4.53,northern-northDoor,marble)
       B(x,2.199,mid(southern,southDoor),.257,4.582,southDoor-southern,marble)
       B(x,2.17,mid(northDoor,northDoor+4.398),.341,4.591,4.382,stoneWall)
       B(x,2.192,mid(southDoor,18.459),.351,4.615,southDoor-18.448,stoneWall)
       B(22.758,2.171,-hall+s*(half+.135),5.96,4.615,.348,stoneWall)
    }
    B(43.664,3.862,10.411,7.247,1.217,.364,marble)
    B(43.67,1.729,12.474,7.218,3.488,.274,marble)
    for(let s of S)B(43.64+s*3.592,1.721,11.438,.242,3.479,2.458,marble)
    if(lod){
       B(43.643,1.574,10.476,7.021,3.183,.261,marble)
       return
    }
    use(1)
    for(let s of S)for(let side of S){
       const z=hall*s+half*side
       let lo=51.903,len=18.189
       if(side===-s){
          for(let [x,X]of bay){
             B(mid(x,X),.134,z-side*.045,X-x-.012,.28,.09,onyx)
             B(mid(x,X),.293,z-side*.054,X-x-.062,.041,.096,trim)
          }
       }else{
          B(lo+len*.5,.163,z-side*.041,len,.331,.101,onyx)
          B(lo+len*.5,.325,z-side*.053,len,.033,.11,trim)
       }
    }
 }

 function doors(d,width,label,small=false){
    const {G,k,B,R,O,text,lod,a}=d
    const hw=width*.5,clear=small?1.218:1.328,outer=small?1.308:1.509
    const h=small?2.663:2.762,top=small?3.591:corridor
    // Revolving door drums in the held-open position, with the leaf
    // stacks folded back to preserve the full path at eye height.
    B(0,h+.167,0,width,.291,.194,brushed)
    B(0,h+.339,.022,width-.074,.091,.287,trim)
    B(0,top-.061,0,width,.128,.176,piano)
    B(0,mid(h+.386,top-.127),-.033,width-.097,top-h-.513,.031,a.glazing)
    R(0,h+.022,0,0,h+.157,0,outer,brushed,24)
    R(0,h+.017,0,0,h+.043,0,outer+.023,trim,24)
    for(let s of S){
       B(s*(hw-.074),top*.5,.006,.137,top,.158,brushed)
       B(s*(outer-.099),h*.5,-.031,.093,h,.126,piano)
       B(s*(outer-.111),mid(top,h),.006,.069,top-h,.098,brushed)
       const w=hw-outer-.035
       if(w>.069){
          B(s*(hw-w*.5-.062),1.533,.013,w,2.233,.043,a.glazing)
          B(s*(hw-w*.5-.054),.226,.048,w,.453,.137,brushed)
          B(s*(hw-w*.5-.057),1.012,.084,w,.075,.116,trim)
       }
       if(lod)continue
       for(let i=-3;i<=3;i++){
          const t=i*.128
          B(s*outer*cos(t),h*.495,outer*sin(t),.044,h*.967,.194,a.clear,-s*t)
          for(let y of [.128,h-.093])B(s*outer*cos(t),y,outer*sin(t),.082,.124,.231,trim,-s*t)
       }
       B(s*clear,1.331,0,.074,2.649,1.735,a.clear)
       for(let t of S){
          B(s*clear,1.326,t*.833,.116,2.656,.107,trim)
          B(s*(clear-.056),1.022,t*.547,.081,.075,.627,edgeGold)
          B(s*(clear-.052),.149,t*.372,.071,.263,.787,brushed)
          R(s*(clear-.103),.866,t*.429,s*(clear-.103),1.324,t*.429,.024,mirror)
       }
    }
    if(lod)return
    R(0,.004,0,0,.018,0,outer+.036,piano,32)
    R(0,.017,0,0,.026,0,outer-.096,coal,32)
    R(0,h-.016,0,0,h+.016,0,.388,fixture,16)
    for(let s of S){
       text(label,0,h+.171,s*.108,min(width-.433,label.length*.161),.182,s>0?0:PI,ivory)
       if(!small){
          const z=s*.118
          R(0,h+.389,z,0,top-.143,z,.041,trim)
          B(0,3.729,z,.109,.139,.062,trim)
          B(0,3.724,z,.121,.091,.11,milk)
          for(let i=0;i<18;i++){
             const t=i*PI/9
             B(.278*cos(t),3.756+.278*sin(t),z,.106,.042,.057,edgeGold,0,0,t+Q)
          }
       }
    }
 }
 function fifthDoors(d){
    const {B,G,use,ext,lod,a,text}=d
    const {B:solid}=ext
    use(0)
    // The three shafts of glass continue across nearly the entire height
    // of the east wall. The intermediate display galleries remain empty.
    const w=2.712,total=2*entry+w
    for(let s of S){
       for(let [x,X]of [[w*.5,entry-w*.5],[entry+w*.5,side]]){
          B(eastWall+.127,H*.5,s*mid(x,X),.253,H,X-x,marble)
          solid(fore-.127,10.7,s*mid(x,X),.252,21.614,X-x,limestone)
          for(let t of S){
             const z=s*(mid(x,X)+t*((X-x)*.5-.032))
             B(eastWall-.006,9.562,z,.111,19.19,.099,trim)
             solid(fore+.038,9.932,z,.113,19.858,.101,pale)
          }
          B(mid(eastWall,fore),10.948,s*mid(x,X),fore-eastWall-.241,14.989,X-x-.028,stoneWall)
       }
    }
    for(let z of portals){
       G(fore,0,z,Q,()=>{
          solid(0,19.771,-.283,w+.044,3.511,.493,limestone)
          B(0,10.757,-.287,w-.08,13.963,.035,a.glazing)
          if(!lod)ext.P(0,10.789,-.249,w-.087,14.327,a.courtGlass)
          for(let j=0;j<=5;j++){
             const y=3.683+j*2.846
             B(0,y,-.269,w,.129,.172,trim)
             if(!lod)B(0,y+.031,-2.684,w-.069,.04,4.781,a.clear)
          }
          for(let t of S){
             B(t*(w*.5-.092),10.883,-.261,.133,14.544,.16,brushed)
             if(!lod)B(t*(w*.5-.175),10.853,-.347,.038,14.194,.038,milk)
          }
          B(0,3.384,-.158,w,.521,.217,brushed)
          B(0,3.167,-.086,w-.097,.066,.146,trim)
          B(0,2.914,-.031,w-.062,.161,.112,piano)
          if(!lod){
             B(0,3.265,.021,w-.063,.054,.079,milk)
             for(let s of S)B(s*(w*.5-.078),1.43,.023,.108,2.852,.117,trim)
          }
       })
       G(eastWall,0,z,-Q,()=>{
          B(0,18.854,-.197,w+.037,1.197,.322,marble)
          B(0,10.854,-.031,w-.058,14.39,.032,a.clear)
          for(let t of S){
             B(t*(w*.5-.084),10.872,.035,.09,14.544,.104,trim)
             if(!lod)B(t*(w*.5-.144),10.887,.023,.034,14.39,.074,milk)
          }
          for(let i=0;i<=5;i++)B(0,3.688+i*2.846,.038,w,.117,.116,brushed)
          doors(d,w,'FIFTH AVENUE',true)
          if(!lod){
             B(0,3.163,.133,w-.139,.414,.064,brushed)
             text('FIFTH AVENUE',0,3.186,.18,2.059,.21,0,0xfff3d9)
          }
       })
    }
    B(mid(eastWall,fore),3.617,0,fore-eastWall-.177,.132,13.984,pewter)
    B(mid(eastWall,fore),18.344,0,fore-eastWall-.149,.207,13.838,pewter)
    solid(fore-.244,22.192,0,.464,2.374,side*2,limestone)
    if(lod)return
    for(let s of S){
       for(let z of portals)for(let x of [96.542,98.514]){
          B(x,3.552,z+s*.724,.214,.093,.202,piano)
          B(x,3.485,z+s*.724,.123,.061,.118,sconce)
       }
       for(let i=0;i<14;i++)B(eastWall-.011,1.761,s*(5.624+i*.183),.162,3.517,.123,brushed,.701*s)
    }
 }
 function sideDoors(d){
    const {B,G,R,ext,lod,use,k}=d,{B:solid}=ext
    use(0)
    G(25.734,0,-hall,-Q,()=>doors(d,half*2,'45 ROCKEFELLER PLAZA'))
    G(crossing,0,-25.693,PI,()=>doors(d,crossW*2,'51ST STREET'))
    G(crossing,0,18.459,0,()=>doors(d,crossW*2,'50TH STREET'))
    G(westDoor,0,-hall,-Q,()=>{
       solid(0,5.946,-.216,4.459,3.135,.394,limestone)
       if(!lod){
          for(let s of S){
             solid(s*2.747,4.101,-.259,.981,8.351,.838,pale)
             solid(s*2.714,.417,-.098,1.045,1.023,.687,granite)
          }
          for(let q of [-1,0,1])solid(q*.187,5.947,.102,.132,.849,.196,brass,0,0,.597*q+.213)
          solid(.117,5.678,.237,.472,.683,.38,brass,0,0,.478)
       }
    })
    G(crossing,0,northDoor,PI,()=>{
       solid(0,5.929,-.484,5.821,3.007,.858,limestone)
       if(lod)return
       B(0,5.357,.03,6.379,1.016,.265,piano)
       B(0,5.614,.176,6.417,.619,.105,0x28435a)
       d.text('INTERNATIONAL BUILDING',0,6.661,.119,5.831,.391,0,0xc39752)
       const colors=[0x824638,0x2f554f,0xcc9d47,0x183552,0x64372c]
       for(let j=-5;j<=5;j++){
          const x=j*.575,of=j===0?.734:abs(j)===1?.373:0
          B(x,5.145+of,.284,.537,.611,.171,colors[(j+7)%5])
          B(x,4.902+of,.288,.376,.382,.164,colors[(j+7)%5],0,0,Q*.5)
          B(x,5.263+of,.406,.404,.181,.077,colors[(j+11)%5],0,0,.428)
          B(x,5.113+of,.429,.163,.15,.083,brass,0,0,.762)
       }
    })
    G(crossing,0,southDoor,0,()=>{
       solid(0,5.81,-.529,5.011,2.679,.988,limestone)
       if(lod)return
       B(0,5.14,.054,4.551,1.353,.202,0x654235)
       for(let j=0;j<4;j++){
          const x=(j-1.5)*1.097
          B(x,5.177,.209,.903,1.212,.112,0x63554c)
          for(let q=0;q<4;q++)B(x+(q-1.5)*.16,5.104+.152*sin(q+j),.318,.123,.691,.229,q%2?brass:ivory,0,0,sin(j*.7)*.718)
       }
    })
 }

 function piers(d){
    const {B,R,use,lod}=d
    use(2)
    for(let [x,z]of lightPiers){
       B(x,H*.5,z,.448,H,.727,marble)
       for(let s of S)B(x,H*.5,z+s*.396,1.087,H,.217,deep)
       if(lod)continue
       for(let s of S){
          B(x+s*.316,H*.5,z,.192,H,.568,sage)
          B(x+s*.432,9.742,z,.092,19.012,.374,brushed)
          B(x+s*.486,9.781,z,.048,18.821,.261,mirror)
          for(let t of S){
             B(x+s*.511,10.172,z+t*.111,.029,17.904,.047,trim)
             B(x+s*.546,10.177,z+t*.057,.041,17.681,.064,milk)
             B(x+s*.558,6.224,z+t*.089,.031,6.473,.034,sconce)
             B(x+s*.516,1.324,z+t*.134,.132,2.558,.037,piano)
          }
          B(x+s*.572,3.719,z,.091,2.104,.126,trim)
          B(x+s*.629,3.741,z,.029,2.081,.073,sconce)
          B(x+s*.48,1.306,z,.198,2.546,.437,piano)
          B(x+s*.589,1.311,z,.033,2.517,.261,brushed)
          B(x+s*.518,2.697,z,.271,.192,.47,trim)
       }
       for(let y of [.123,H-.169]){
          B(x,y,z,1.152,.227,1.073,y<1?onyx:brushed)
          B(x,y+.082,z,1.181,.046,1.098,trim)
       }
    }
 }
 function marbleService(d){
    const {B,G,use,lod}=d
    use(2)
    for(let s of S){
       G(82.24,0,s*3.952,s>0?0:PI,()=>{
          B(0,.493,0,7.518,.987,.742,marble)
          B(0,1.039,0,7.26,.132,.81,onyx)
          B(0,1.116,0,7.226,.034,.763,trim)
          if(lod)return
          for(let i=-20;i<=20;i++){
             const x=i*.168
             B(x,.498,.377,.107,.782,.063,piano)
             B(x+.049,.506,.419,.021,.723,.017,brushed)
          }
          for(let y of [.092,.918])B(0,y,.409,7.164,.052,.087,brushed)
       })
       for(let x of [77.543,86.948]){
          B(x,.607,4.051*s,.338,1.174,.813,deep)
          B(x,1.216,4.051*s,.417,.061,.882,trim)
       }
    }
 }

 // A field of individual folded coupons threaded on stainless wire.
 // Their normals, inclination, grouping and density change along each bay.
 function goldField(d,index,s){
    const {G,B,k,use,a,R,lod}=d
    use(2)
    const x=foyerBillboards[index]
    const random=k.rng(731+index*116+s*5)
    const h=13.192,w=2.197,y=10.437
    G(x,0,s*(side-.024),s>0?PI:0,()=>{
       B(0,y,.051,w+.261,h+.444,.157,onyx)
       B(0,y,.133,w+.14,h+.282,.128,brushed)
       B(0,y,.202,w,h,.043,foil)
       B(0,1.776,.104,w+.207,3.383,.193,brushed)
       B(0,1.768,.234,w-.031,2.979,.101,fixture)
       if(lod)return
       for(let t of S){
          B(t*(w*.5+.071),y,.266,.059,h+.267,.173,trim)
          B(t*(w*.5+.119),1.748,.288,.042,3.274,.084,trim)
          B(0,y+t*(h*.5+.083),.259,w+.168,.068,.147,trim)
          B(0,y+t*(h*.5-.075),.309,w-.111,.099,.101,sconce)
          B(t*.491,1.837,.338,.044,2.664,.058,brushed)
          B(t*.312,1.511,.322,.318,1.354,.038,t>0?(index%2?tan:sage):[0xe2c48b,9])
          B(t*.371,1.184,.377,.122,.679,.043,t>0?copper:oakWall)
       }
       const count=14,offset=(s>0?5-index:index)*.717+(s>0?1.534:0)
       for(let i=0;i<count;i++){
          const u=(i+.5)/count-.5,px=u*(w-.117),z=.301+.029*cos(i*.414)
          B(px,y,z,.0058,h-.078,.006,wire)
          const t=offset+u*.734
          const level=10.751+4.12*sin(t*1.033)+.951*sin(t*2.042)
          const counter=10.497-3.079*cos(t*.719+1.501)
          for(let j=0;j<15;j++){
             const a=random(),c=random()
             const py=(j<10?level:counter)+(a-.5)*(c<.2?6.51:2.111)+.467*cos(i*.572+j*.088)
             if(py<4.132||py>16.709)continue
             const metal=c<.233?ribbon:c>.686?wheat:oro
             const slope=.179+random()*.811
             B(px,py,z,.139,.016,.136,metal,random()*.137,slope,.164*sin(i+j))
          }
       }
       B(0,3.507,.259,w+.184,.172,.293,trim)
       B(0,3.639,.292,w+.052,.087,.211,milk)
       B(0,.242,.282,w+.208,.27,.236,brushed)
       B(0,1.766,.442,w,2.928,.027,a.clear)
    })
 }

 function mezzanine(d){
    const {B,G,O,R,use,text,k,lod}=d
    use(2)
    B(mid(70.264,returnX),4.482,0,returnX-70.264,.083,2*side-.034,pewter)
    B(mid(70.264,returnX),4.412,0,returnX-70.264-.291,.086,.184,milk)
    for(let s of S){
       const n=(s>0?'SOUTH':'NORTH')
       G(67.003,mezz,s*7.254,0,()=>{
          B(-3.647,1.573,0,.182,3.251,3.168,marble)
          B(0,3.132,0,7.376,.096,3.164,pewter)
          for(let t of S){
             B(0,1.571,t*1.646,7.385,3.171,.178,marble)
             B(0,3.051,t*1.459,7.054,.048,.114,milk)
             B(2.735,1.128,t*1.471,.268,2.272,.224,deep)
             B(-3.532,1.326,t*.517,.912*.171,2.517,.919,trim)
             B(-3.409,1.31,t*.519,.118,2.403,.808,pane)
             B(-3.354,1.123,t*.114,.071,.671,.052,edgeGold)
          }
       })
       text('MEZZANINE '+n+' CORRIDOR',70.335,8.479,s*7.24,2.913,.154,Q,0xcfb792)
       G(returnX,mezz,s*5.431,Q,()=>{
          const w=7.126
          B(0,.309,-.153,w,.619,.308,marble)
          B(0,.654,-.141,w,.107,.382,onyx)
          B(0,.698,-.151,w-.032,.061,.341,trim)
          B(0,.959,-.113,w,.107,.184,brushed)
          B(0,1.021,-.101,w,.048,.22,trim)
          for(let j=-4;j<=4;j++)O(j*.827,.825,-.116,.103,.112,.105,mirror)
       })
       B(74.151,4.418,s*8.729,5.265,.069,.129,milk)
       B(74.131,4.419,s*5.812,5.213,.068,.112,milk)
       for(let t of S)B(73.962+t*2.479,4.437,s*7.262,.094,.073,2.661,milk)
       for(let x of [71.974,73.622,75.263]){
          B(x,4.421,s*7.297,.107,.098,.106,piano)
          B(x,4.363,s*7.297,.063,.03,.061,sconce)
       }
    }
    // Veined pale slab and Lindbergh bronze on a raised plinth.
    B(70.461,12.104,0,.453,14.225,6.677,paleStone)
    B(70.593,6.277,0,.362,2.489,6.188,paleStone)
    for(let s of S){
       for(let i=0;i<5;i++)R(70.434,5.061,s*(3.386+i*.053),70.434,19.339,s*(3.386+i*.053),.046,i===0?trim:deep,8)
       B(70.313,6.648,s*4.501,.207,2.13,1.841,onyx)
       B(70.441,6.626,s*4.502,.059,1.952,1.636,piano)
       text('DIRECTORY',70.492,7.321,s*4.523,1.232,.179,Q)
       for(let j=0;j<8;j++){
          const y=6.984-j*.129
          B(70.491,y,s*4.636,.021,.024,.749,trim)
          B(70.489,y,s*3.998,.018,.022,.201,trim)
       }
       B(71.644,5.427,s*4.557,.784,.846,.881,brushed)
       B(71.641,5.846,s*4.557,.839,.083,.909,piano)
    }
    G(71.416,mezz,0,Q,()=>{
       B(0,.126,0,1.264,.252,.871,deep)
       B(0,.631,0,.846,1.132,.639,marble)
       B(0,1.239,0,.998,.101,.711,trim)
       B(0,1.325,0,.827,.112,.546,piano)
       B(0,.783,.327,.609,.273,.034,brushed)
       text('1927',0,.782,.349,.336,.111,0,0x211713)
       O(0,1.471,0,.357,.146,.172,piano)
       O(0,1.691,-.004,.119,.245,.119,brushed)
       O(0,1.913,.03,.161,.236,.196,piano)
       O(0,1.987,-.034,.172,.194,.194,0x46352b)
       for(let s of S){
          O(s*.146,1.896,.005,.034,.061,.048,brushed)
          O(s*.061,1.971,.196,.067,.016,.018,brushed)
          R(s*.277,1.513,.134,0,1.363,.144,.026,trim,6)
       }
       O(0,1.907,.223,.021,.053,.041,brushed)
    })
    text('CHARLES A. LINDBERGH',70.711,9.122,0,3.183,.228,Q,0x694732)
    text('NEW YORK     1927     PARIS',70.719,8.728,0,2.732,.172,Q,0x694732)
 }

 function escalator(d,z){
    const {B,G,R,O,use,text,incline,slab}=d
    use(2)
    const high=abs(z)<1.779,L=high?mezz:lower,DX=length/steps,dy=L/steps
    const W=1.519,c=.848
    incline(insideX,L-.296,z,outerX,-.296,z,1.713,.28,piano)
    for(let i=0;i<steps;i++){
       const y=dy*(i+.5),x=outerX-DX*(i+.5)
       B(x,y-.12,z,DX+.002,.24,W,belt)
    }
    for(let s of S){
       const v=z+s*c
       const A=insideX,X=outerX
       slab([A,L-.132,v],[X,-.133,v],[X,.87,v],[A,L+.872,v],brushed)
       incline(A,L+.379,v,X,.379,v,.156,.907,brushed)
       incline(A,L+.861,v,X,.861,v,.171,.084,mirror)
       incline(A,L+.931,v,X,.931,v,.144,.063,softBlack)
       incline(A,L+.083,v-s*.09,X,.083,v-s*.09,.019,.096,trim)
       for(let i=1;i<12;i++){
          const x=insideX+i*length/12,y=L*(1-i/12)
          B(x,y+.423,v-s*.082,.018,.741,.012,piano,0,0,-atan2(L,length))
       }
       for(let h of [-1,1]){
          const x=h<0?A:X,y=h<0?L:0,u=x+h*.566
          B(x+h*.292,y+.391,v,.616,.868,.148,brushed)
          B(x+h*.288,y+.866,v,.601,.074,.181,mirror)
          B(x+h*.28,y+.924,v,.616,.053,.139,softBlack)
          for(let j=0;j<9;j++){
             const a=j*PI/16
             B(u+h*.277*sin(a),y+.648+.274*cos(a),v,.147,.134,.154,brushed,0,0,-h*a)
             B(u+h*.314*sin(a),y+.648+.304*cos(a),v,.071,.046,.143,softBlack,0,0,-h*a)
          }
          B(u,y+.311,v,.527,.521,.137,brushed)
          B(u+h*.274,y+.359,v,.039,.319,.146,piano)
          const forward=z>0?h>0:h<0
          B(u+h*.296,y+.441,v,.021,.091,.086,forward?greenLED:redLED)
          B(x+h*.144,y+.064,v-s*.086,.131,.141,.014,sconce)
       }
    }
    for(let s of S){
       const y=s>0?0:L,x=s>0?outerX+.479:insideX-.462
       B(x,y-.068,z,.955,.134,1.603,brushed)
       B(x,y+.006,z,.847,.012,1.508,piano)
       for(let i=-8;i<=8;i++)B(x,y+.018,z+i*.076,.732,.018,.026,trim)
       B(x-s*.382,y+.016,z,.072,.016,1.416,edgeGold)
    }
 }
 function upperSigns(d){
    const {B,G,use,text}=d
    use(2)
    for(let s of S){
       G(stop+.046,0,s*1.781,Q,()=>{
          B(0,.487,0,.178,.974,.337,piano)
          B(0,1.038,0,.306,.221,.297,trim)
          B(0,1.46,0,.083,.689,.064,brushed)
          B(0,1.735,0,1.334,.343,.074,piano)
          B(0,1.736,.043,1.303,.287,.016,brushed)
          text('MEZZANINE',s*.323,1.776,.063,.517,.087)
          text('CONCOURSE',-s*.343,1.776,.063,.593,.092)
          for(let t of S){
             B(t*.32,1.666,.068,.067,.059,.031,s>0?greenLED:redLED)
          }
       })
    }
    B(mid(returnX,stop),-1.733,0,stop-returnX,3.291,3.288,deep)
    B(77.244,1.442,0,.468,3.076,3.46,marble)
    B(77.324,3.783,0,.701,1.776,3.418,marble)
    B(87.509,-1.716,0,.198,3.109,7.524,deep)
    for(let s of S){
       B(82.201,-2.116,s*3.764,10.563,4.118,.287,marble)
       B(82.176,-2.164,s*1.752,9.912,4.105,.166,deep)
    }
 }

 function directory(d,x,z,yaw,label){
    const {B,G,text}=d
    G(x,0,z,yaw,()=>{
       B(0,1.434,.127,3.162,1.194,.221,piano)
       B(0,1.435,.252,3.083,1.133,.079,trim)
       B(0,1.437,.302,3.045,1.089,.041,0x152125)
       text(label,-.649,1.795,.339,1.412,.13)
       for(let j=0;j<4;j++){
          const y=1.591-j*.159
          text(names[j+14],-.961,y,.338,.414,.102)
          text(String.fromCharCode(65+2*j),-.211,y,.341,.109,.102)
          text(String.fromCharCode(66+2*j),.033,y,.341,.107,.102)
       }
       B(.346,1.409,.336,.012,.883,.012,trim)
       text('45',.884,1.539,.341,.659,.423)
       text('ROCKEFELLER',.904,1.154,.341,.889,.101)
    })
 }
 function desk(d){
    const {B,R,O,G,text,a,use}=d
    use(1)
    for(let [x,z]of security){
       B(x,.501,z,.541,.961,1.111,brushed)
       B(x,.954,z,.588,.128,1.167,piano)
       for(let s of S){
          B(x+s*.248,.528,z,.075,.939,1.084,mirror)
          B(x+s*.218,.917,z+s*.446,.067,.058,.218,greenLED)
          B(x,.889,z+.528*s,.164,.091,.101,s>0?redLED:greenLED)
       }
       B(x,1.049,z,.314,.071,.408,ink)
       B(x,1.091,z,.164,.026,.298,pane)
       B(x,.502,z,.519,.933,1.136,0x51463a)
    }
    for(let s of S){
       G(crossing,0,s*6.028,s>0?0:PI,()=>{
          B(0,3.533,-.091,3.224,.357,.103,brushed)
          text('45    ROCKEFELLER    PLAZA',0,3.561,-.024,2.876,.183)
          for(let q of S)B(q*1.304,4.037,-.091,.047,.762,.046,brushed)
       })
       for(let j=0;j<2;j++){
          const z=s*(12.47+j*2.77)
          B(crossing+s*2.204,1.534,z,.142,1.576,2.159,brushed)
          B(crossing+s*2.093,1.531,z,.102,1.501,2.036,pane)
          text('ROCKEFELLER CENTER',crossing+s*2.026,1.857,z,1.512,.131,-s*Q)
          B(crossing+s*2.031,1.312,z,.031,.636,1.361,j?sage:copper)
       }
    }
    directory(d,70.244,-3.523,Q,'NORTH     •     ELEVATORS')
    directory(d,70.244,3.523,Q,'SOUTH     •     ELEVATORS')
    directory(d,54.023,-10.212,0,'DIRECTORY')
    directory(d,54.023,10.212,PI,'DIRECTORY')
    G(70.468,0,0,Q,()=>{
       B(0,1.547,.013,3.411,2.181,.274,deep)
       B(0,1.522,.173,3.212,1.899,.137,piano)
       B(0,1.559,.263,3.055,1.739,.081,trim)
       B(0,1.583,.307,2.939,1.631,.051,ink)
       text('45',0,1.867,.343,.886,.661)
       text('ROCKEFELLER PLAZA',0,1.257,.341,2.418,.187)
    })
 }
 function blossom(d,x,z){
    const {B,R,O,k}=d
    const random=k.rng(53+round(x*10))
    B(x,1.35,z,.557,.469,.489,piano)
    B(x,1.114,z,.602,.093,.496,trim)
    for(let i=0;i<12;i++){
       const t=i*2.4,u=cos(t)*(.193+.241*random()),v=sin(t)*.274,h=.567+.683*random()
       R(x,1.515,z,x+u,1.545+h,z+v,.006,0x49512f,4)
       for(let j=0;j<6;j++){
          const a=(j+1)/6,b=x+u*a,c=z+v*a,y=1.54+a*h
          const shoot=(random()-.5)*.231
          R(b,y,c,b+shoot,y+.088,c+.035,.006,0x425239,4)
          if(j<2)B(b+shoot,y+.103,c+.033,.176,.081,.035,0x415735,t+j,0,t)
          else B(b+shoot,y+.088,c+.035,.046,.053,.042,0xf3e5ba,t,j,shoot)
       }
    }
 }
 function loungeNiche(d){
    const {B,G,R,O,use,k}=d
    use(1)
    const x=benchX
    B(x,1.781,12.294,5.916,3.02,.147,darkLeather)
    B(x,3.214,11.298,5.898,.133,2.231,pewter)
    for(let i=-4;i<=4;i++){
       B(x+i*.617,1.953,12.195,.599,2.359,.067,darkLeather)
       if(abs(i)<4){
          B(x+i*.618,.399,11.729,.603,.268,.673,tan)
          B(x+i*.618,.734,12.041,.607,.553,.223,tan,0,.131)
       }
    }
    B(x,.137,11.814,5.603,.286,.836,brushed)
    B(x,1.038,12.074,5.517,.041,.062,sconce)
    for(let s of S){
       const u=x+s*2.555
       B(x+s*2.799,1.861,11.309,.138,2.629,2.167,darkLeather)
       B(u,.173,11.193,.611,.346,1.841,brushed)
       for(let j=0;j<3;j++){
          B(u,.428,10.548+j*.604,.712,.266,.592,tan)
          B(u+s*.273,.771,10.55+j*.604,.191,.542,.589,tan,0,0,-s*.142)
       }
       B(u+s*.176,1.044,11.187,.061,.043,1.821,sconce)
       B(x+s*3.172,1.717,11.221,.697,3.482,2.092,marble)
       B(x+s*3.173,1.748,10.111,.461,1.928,.163,onyx)
       blossom(d,x+s*3.168,10.018)
    }
    B(x,.481,10.836,2.289,.082,.562,sage)
    B(x,.414,10.837,2.259,.062,.522,mirror)
    for(let s of S){
       R(x+s*1.062,.049,10.612,x+s*1.062,.416,10.612,.022,mirror)
       R(x+s*1.062,.049,11.071,x+s*1.062,.416,11.071,.022,mirror)
       B(x+s*1.062,.051,10.833,.041,.059,.501,brushed)
    }
 }

 function liftGallery(d,i){
    const {G,B,R,O,text,use}=d
    use(1)
    const x=liftCenters[i],a=bay[i][1],b=bay[i+1][0]
    for(let s of S){
       const xx=s<0?a:b
       G(xx,0,0,-s*Q,()=>{
          B(0,3.455,.043,11.492,.233,.123,brushed)
          B(0,3.569,.097,11.508,.027,.099,trim)
          for(let j=0;j<4;j++){
             const u=(j-1.5)*2.694
             B(u,1.489,.078,1.932,2.983,.166,piano)
             B(u,1.43,.165,1.721,2.856,.112,brushed)
             B(u,2.812,.243,1.796,.198,.114,brushed)
             B(u,2.653,.253,1.799,.089,.119,trim)
             B(u,.062,.247,1.739,.098,.179,trim)
             for(let t of S){
                B(u+t*.839,1.376,.237,.123,2.721,.104,mirror)
                B(u+t*.385,1.311,.247,.756,2.526,.064,brushed)
                B(u+t*.769,1.364,.267,.042,2.489,.073,trim)
                B(u+t*.254,3.119,.116,.162,.187,.093,t>0&&j===i?greenLED:piano)
                B(u+t*.249,3.089,.175,.089,.086,.043,trim,0,0,.791)
             }
             B(u,1.348,.294,.032,2.561,.038,piano)
             B(u,2.805,.316,.372,.126,.023,piano)
             text(String.fromCharCode(65+2*i+(s>0?1:0)),u,2.809,.331,.104,.119)
          }
          for(let j=-1;j<=1;j++){
             const u=j*2.694
             B(u,1.259,.09,.195,.667,.152,piano)
             B(u,1.254,.166,.139,.602,.064,trim)
             for(let t of S)O(u,1.266+t*.128,.196,.047,.042,.011,t===1?milk:piano)
          }
       })
       G(x,0,s*5.819,s>0?0:PI,()=>{
          const w=min(b-a-.173,2.773)
          B(0,3.361,.011,w,.366,.121,piano)
          text(names[14+i],0,3.387,.084,1.143,.222)
          for(let t of S){
             B(t*(w*.5-.173),3.371,.09,.123,.126,.041,trim)
             B(t*(w*.5-.038),3.889,0,.022,.723,.041,brushed)
          }
       })
    }
 }

 function cafe(d){
    const {B,R,G,text,use,O}=d
    use(4)
    G(0,lower,0,0,()=>{
       B(59.693,1.963,0,.653,3.795,12.234,stoneWall)
       G(60.021,0,0,Q,()=>{
          B(0,1.471,.084,4.315,2.871,.181,piano)
          for(let i=0;i<4;i++)B((i-1.5)*1.014,1.332,.218,.942,2.566,.124,pane)
          B(0,2.817,.212,4.287,.372,.111,brushed)
          text('CONCOURSE LEVEL',0,2.821,.277,2.774,.228)
          for(let i=-1;i<=1;i++)B(i*1.014,1.202,.289,.167,.086,.092,trim)
          for(let s of S){
             B(s*4.081,1.491,.09,2.459,2.654,.181,woodWall)
             B(s*4.079,1.516,.191,1.724,1.726,.139,fixture)
             B(s*4.099,1.515,.316,1.517,1.321,.099,s?copper:pewter)
          }
       })
       for(let s of S){
          B(64.514,1.923,s*8.432,10.349,3.829,3.418,woodWall)
          G(64.616,0,s*6.656,s>0?PI:0,()=>{
             B(0,1.764,.082,9.387,2.887,.17,brushed)
             B(0,1.811,.191,9.212,2.552,.153,pane)
             B(0,2.896,.322,9.131,.341,.151,woodWall)
             text(s>0?'COFFEE   /   TEA':'FRESHLY BAKED',0,2.927,.416,2.778,.207)
             B(0,.506,.273,9.237,1.007,.474,oakWall)
             B(0,1.023,.289,9.472,.104,.517,paleStone)
             for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
                const x=i*.889,y=1.432+j*.416
                B(x,y,.348,.884,.057,.213,brushed)
                for(let q=-1;q<=1;q++){
                   B(x+q*.211,y+.132,.359,.177,.239,.156,[0x6f3923,0xd6bb93,0x37443e][(q+1+j)%3])
                   B(x+q*.211,y+.112,.451,.104,.039,.015,ivory)
                }
             }
             B(0,2.659,.454,9.036,.054,.122,milk)
          })
          B(74.113,1.874,s*9.827,8.89,3.791,.416,marble)
          B(74.122,3.514,s*9.486,8.456,.21,.44,brushed)
          B(74.146,3.419,s*9.451,8.414,.054,.382,milk)
          for(let i=0;i<3;i++){
             const x=71.041+i*2.804
             B(x,1.648,s*9.544,2.327,2.18,.31,brushed)
             B(x,1.631,s*9.314,2.062,1.979,.19,pane)
             text(['45','ROCK CENTER','FIFTH AVENUE'][i],x,1.653,s*9.201,1.511,i?.193:.882,s>0?PI:0)
          }
       }
       for(let [x,z]of cafeTables){
          R(x,.036,z,x,.716,z,.064,trim,8)
          R(x,.012,z,x,.074,z,.284,piano,10)
          R(x,.707,z,x,.743,z,.411,brushed,16)
          R(x,.739,z,x,.788,z,.408,paleStone,16)
          for(let s of S){
             const u=x+s*.697
             B(u,.454,z,.394,.09,.435,oakWall)
             B(u+s*.171,.692,z,.061,.452,.428,oakWall,0,0,-s*.116)
             for(let t of S)for(let q of S)B(u+t*.152,.22,z+q*.163,.028,.415,.029,piano)
          }
          R(x,.789,z,x,.898,z,.049,ivory,8)
          R(x,.886,z,x,.918,z,.043,softBlack,8)
          R(x,2.526,z,x,3.69,z,.009,piano,4)
          O(x,2.546,z,.146,.146,.146,fixture)
       }
       B(71.884,.518,-7.913,2.748,1.057,2.053,oakWall)
       B(71.885,1.106,-7.911,2.942,.158,2.217,paleStone)
       for(let i=-3;i<=3;i++)O(71.78+i*.296,1.274,-7.344,.143,.091,.121,0xd59e5b)
       B(71.851,2.186,-7.972,2.677,.391,.189,piano)
       text('CAFFÈ',71.842,2.197,-7.863,1.36,.217)
       B(77.172,.51,7.061,2.813,1.024,2.267,brushed)
       B(77.211,1.063,7.022,2.907,.117,2.381,paleStone)
       for(let u=0;u<4;u++)for(let v=-2;v<=2;v++){
          const x=61.911+u*4.482,z=v*2.851
          B(x,3.711,z,.189,.041,.173,piano)
          B(x,3.668,z,.111,.061,.118,milk)
       }
       B(76.334,3.037,0,.073,.482,4.817,piano)
       text('MAIN LOBBY   ↑',76.279,3.072,0,3.497,.226,-Q)
    })
 }

 const sunshine=[0xffbf08,15],yolk=[0xf6a51c,15],hub=[0x302d28,15],graphite=[0x505051,15]
 const brickRed=[0xb12e26,15],brickBlue=[0x236da5,15],brickGreen=[0x237547,15],brickWhite=[0xf4f3e7,15]
 const whiteWall=[0xf2eee6,16],lemon=[0xffcb09,16],storeFloor=[0xcdccc8,14]
 const spectrum=[0xb62920,0xe16c1d,0xf3b311,0xe8d637,0x8ba628,0x3c9d4a,0x167c68,0x2c94b7,0x1c5b9a,0x644783,0xa73850]
 function toyEnvelope(d){
    const {B,G,R,text,a,use}=d
    use(0)
    B(98.649,-.157,0,28.929,.314,20.361,storeFloor)
    B(98.614,7.237,0,28.966,.707,20.625,hub)
    B(84.201,3.512,0,.384,7.262,20.602,whiteWall)
    for(let s of S){
       B(98.521,3.526,s*9.906,28.913,7.334,.212,whiteWall)
       B(111.29,3.379,s*6.832,1.195,6.924,6.474,whiteWall)
       B(112.472,1.322,s*1.449,1.195,2.721,.132,trim)
       B(112.047,1.293,s*1.383,1.692,2.619,.088,a.clear)
       for(let t of S)B(112.112+t*.766,1.29,s*1.316,.103,2.605,.081,trim)
       B(112.244,1.119,s*1.25,.511,.064,.072,brushed)
       B(112.271,.169,s*1.376,1.534,.253,.092,trim)
       if(s===1)B(112.561,2.573,0,.624,.122,3.214,mirror)
    }
    use(8)
    for(let i=0;i<8;i++)for(let j=-2;j<=2;j++){
       const x=87+i*3.19,z=j*3.21
       if(hypot(x-95.724,z)<4.149)continue
       R(x,6.853,z,x,6.779,z,.349,graphite,10)
       R(x,6.777,z,x,6.743,z,.272,milk,10)
    }
    for(let s of S){
       B(98.196,4.636,s*9.169,26.119,1.588,1.28,lemon)
       B(98.196,3.772,s*9.139,26.063,.131,1.331,milk)
       B(98.196,5.526,s*9.234,26.096,.173,1.351,whiteWall)
       for(let j=0;j<11;j++){
          const x=86.398+2.297*j
          B(x,4.638,s*8.501,2.011,1.173,.097,[spectrum[(j+7)%11],15])
          for(let t of S)for(let u of S)R(x+t*.511,4.638+u*.283,s*8.461,x+t*.511,4.638+u*.283,s*8.317,.169,[spectrum[(j+7)%11],15],9)
       }
    }
    B(84.579,3.558,0,.311,6.451,19.851,lemon)
    B(84.872,3.847,0,.262,2.561,2.561,brickRed)
    text('LEGO',85.043,3.846,0,2.136,.9,Q)
    text('NEW YORK',85.063,2.413,0,2.612,.319,Q,ink)
 }
 function discovery(d){
    const {G,B,R,O,add,mat,T,use,k}=d
    use(8)
    G(95.724,0,0,0,()=>{
       R(0,.012,0,0,.167,0,1.791,lemon,24)
       R(0,.168,0,0,.24,0,1.718,whiteWall,24)
       for(let r of [3.741,4.109]){
          const ring=new T.TorusGeometry(r,.134,6,48)
          add(ring,milk,mat.makeRotationX(Q).setPosition(0,6.685,0))
       }
       const random=k.rng(8823)
       for(let j=0;j<11;j++){
          const hue=[spectrum[j],15],a=j*2*PI/11
          G(0,0,0,a,()=>{
             const root=.782+random()*.428
             for(let i=0;i<18;i++){
                const t=i/17,v=.482+root*Math.pow(1-t,12)+1.611*Math.pow(t,7)
                const u=.061*sin(t*12+j)
                B(u,.373+i*.221,v,.487,.223,.628,hue)
                if(!(i%2))R(u,.401+i*.221,v+.282,u,.401+i*.221,v+.371,.084,hue,8)
             }
             for(let t=0;t<6;t++){
                const y=4.239+t*.267,u=2.143+t*.305
                B(.006,y,u,.353,.311,.41,hue)
                B(.006,y+.181,u,.314,.071,.379,[spectrum[(j+3)%11],15])
                if(t%2===0)for(let s of S){
                   const w=s*(.794+t*.097)
                   R(0,y,u,w,y+.509,u+.204,.058,mirror,5)
                   const leafColors=[brickGreen,[0x459d46,15],brickBlue,sunshine]
                   for(let i=0;i<6;i++){
                      const v=.208*cos(i*1.047),q=.223*sin(i*1.047)
                      const leaf=leafColors[(j+i+t)%7>4?(j+i+t)%4:i%2]
                      B(w+v,y+.455+.029*i,u+.204+q,.209,.171,.273,leaf,i*.54,.142,v)
                   }
                }
             }
             B(0,5.879,3.718,.153,.432,.161,mirror)
             O(0,6.201,3.72,.181,.148,.183,hue)
          })
       }
    })
 }
 function toyTaxi(d){
    const {B,R,O,G,text,use}=d
    use(8)
    G(103.943,0,2.644,0,()=>{
       B(0,.044,0,4.731,.078,2.246,hub)
       B(.033,.472,0,4.653,.291,1.772,yolk)
       B(.011,.711,0,4.621,.263,1.929,sunshine)
       B(.041,.876,0,4.578,.104,1.886,yolk)
       B(-.398,1.534,0,2.531,.11,1.667,sunshine)
       B(-.383,1.598,0,2.373,.044,1.589,hub)
       B(-.278,1.724,0,.222,.208,.474,brickWhite)
       text('TAXI',-.155,1.736,0,.379,.117,Q,ink)
       for(let j=0;j<6;j++)B(1.484,.908+j*.009,0,1.493-.065*j,.044,1.086-.031*j,yolk)
       for(let s of S){
          B(-.201,.551,s*.927,2.137,.384,.071,sunshine)
          B(.995,1.189,s*.816,.069,.735,.104,sunshine,0,0,.481)
          B(-1.718,1.18,s*.817,.127,.734,.132,sunshine,0,0,-.353)
          B(-.313,1.204,s*.828,.084,.625,.088,yolk)
          B(-.394,1.494,s*.843,2.443,.088,.083,hub)
          B(-.37,.777,s*.973,3.858,.111,.023,hub)
          for(let i=0;i<43;i++)B(-2.351+.089*i,.777+(i%2-.5)*.052,s*.991,.087,.049,.018,brickWhite)
          for(let j=0;j<2;j++){
             const x=1.471-j*3.012
             R(x,.414,.737*s,x,.414,1.009*s,.362,hub,16)
             R(x,.414,1.011*s,x,.414,1.027*s,.279,brickWhite,16)
             R(x,.414,1.028*s,x,.414,1.053*s,.257,graphite,20)
             R(x,.414,1.055*s,x,.414,1.076*s,.181,mirror,12)
             O(x,.412,s*1.095,.092,.101,.022,trim)
          }
          R(-.796,.514,s*.969,-.796,.514,s*1.011,.161,hub,12)
          G(-.8,.519,s*1.022,s>0?0:PI,()=>text('TAXI',0,0,0,.309,.096))
          B(-.468,.798,s*.99,.261,.081,.087,trim)
          R(2.306,.786,s*.794,2.453,.786,s*.794,.143,trim,12)
          R(2.457,.786,s*.794,2.492,.786,s*.794,.094,milk,12)
          B(2.36,.569,s*.811,.128,.092,.166,sconce)
          B(-2.354,.69,s*.829,.071,.199,.187,brickRed)
          B(.051,1.021,s*.443,.214,.522,.553,brickRed)
       }
       B(2.348,.492,0,.126,.377,1.299,graphite)
       for(let i=-6;i<=6;i++)B(2.427,.521,i*.091,.041,.338,.038,trim)
       B(2.417,.304,0,.167,.142,1.962,mirror)
       B(2.508,.397,0,.044,.179,.349,lemon)
       text('5 AV',2.534,.395,0,.301,.117,Q,ink)
    })
 }
 function miniature(d){
    const {B,G,R,text,use}=d
    use(8)
    G(106.535,0,-3.809,0,()=>{
       B(0,.367,0,3.047,.744,1.986,lemon)
       B(0,.802,0,3.114,.123,2.081,whiteWall)
       text('NEW YORK',0,.399,1.009,2.408,.297,0,ink)
       for(let i=0;i<9;i++){
          const h=.321+.181*((i*i)%5),u=-1.347+i*.337
          B(u,.869+h*.5,-.592,.323,h,.431,[i%2?0x96806a:0xa9b4c4,15])
          for(let q=0;q<5;q++)B(u,.936+h*q/5,-.362,.298,.041,.041,pane)
       }
       for(let t of S){
          const u=t*.568
          let y=.882
          for(let i=0;i<8;i++){
             const h=i===4?1.171:i===6?.389:.173,span=.922-i*.091
             B(u,y+h*.5,.19,span,h,span,t>0?brickWhite:[0x648ca6,15])
             if(i===4)for(let j=-2;j<=2;j++){
                B(u+j*.093,y+.58,.19+span*.5,.039,1.09,.034,graphite)
                B(u+span*.5,y+.58,.19+j*.093,.034,1.09,.039,graphite)
             }
             y+=h
          }
          R(u,y,.19,u,y+.773,.19,.018,mirror,6)
          B(u,y+.784,.19,.054,.037,.053,brickRed)
       }
    })
 }
 function shelves(d,s){
    const {B,G,R,text,use}=d
    use(8)
    function shelf(n){
       const dX=2.431
       for(let i=0;i<n;i++){
          const u=(i-(n-1)*.5)*dX
          B(u,1.636,0,dX-.041,3.25,.338,whiteWall)
          for(let j=0;j<5;j++){
             const y=.189+j*.578
             B(u,y,.285,dX-.063,.063,.43,lemon)
             for(let q=-2;q<=2;q++){
                const x=u+.457*q
                B(x,y+.273,.261,.436,.491,.311,[spectrum[(i*3+j*5+q+17)%11],16])
                B(x-.139,y+.431,.425,.097,.097,.017,brickRed)
                B(x+.049,y+.243,.43,.269,.207,.017,[spectrum[(i*5+j*2+q+16)%11],16])
             }
          }
       }
    }
    G(97.936,0,s*9.526,s>0?PI:0,()=>shelf(10))
    G(87.342,0,s*4.542,Q,()=>shelf(2))
    G(96.034,0,s*6.542,s>0?PI:0,()=>{
       B(0,.479,0,7.511,.968,1.713,whiteWall)
       B(0,.942,0,7.692,.113,1.818,lemon)
       text('BUILD',0,.526,.871,2.089,.319,0,ink)
       for(let i=-5;i<=5;i++)for(let t of S){
          B(i*.645,1.032,t*.462,.611,.052,.601,brickWhite)
          B(i*.645,1.128,t*.462,.512,.146,.544,[spectrum[i+5],15])
       }
    })
 }

 lm.atlas={...site,bins:['1083860'],ignoreBins:['1083860'],h:156.4,depth:231,
    phased:true,phaseMid:true,walk:floorAt,block:blocked,prepareView:prepare,init:belts,
    build(k,b,lod=0){
       frame(k,b,()=>{
          const B=k.box,G=k.group
    if(lod===2){
      const {wall}=highrise(k)
      wall(41.298,-85.119,42.919,33.212,0,145.4,37)
      wall(74.103,-85.105,24.614,21.32,23.43,145.4,31)
      wall(53.174,-85.126,66.437,21.226,145.4,156.4,3)
      for(let s of [-1,1])wall(82.995,-85.138+s*19.612,60.14,20.948,.021,28.58,6,true)
      B(72.981,11.719,-85.12,39.156,23.427,18.282,middle)
      penthouse(k,lod,54.479,156.4,-85.121,23.7,12.668)
      return
    }

          prepareLettering(k,function internationalBuilding(){
             const a=lod?(k.shared.atDistant??={}):(k.shared.atMarble??={}),ext=api(k,lod)
             const d={k,T:k.T,G,b,lod,a,ext}
             Object.assign(d,drawing(d))
             k.phases(function signs(){printing(k,a,lod)})
             if(!lod)k.phases(function tinos(){geology(k,a)},function eastWindows(){courtMaterials(d)})
             k.phases(function tints(){coatings(k,b,a,lod)})
             G(0,ground,center,0,()=>{
                k.phases(function setbacks(){blocks(d)},
                   function northWing(){elevation(d,-1)},function southWing(){elevation(d,1)},
                   function W51(){curbFaces(d,-1)},function W50(){curbFaces(d,1)},
                   function westFace(){plazaFace(d)},function court(){sculptureCourt(d)},
                   function decks(){floors(d)},function east(){foyerWalls(d)},function west(){westWalls(d)},
                   function avenue(){fifthDoors(d)},function plazaEntry(){sideDoors(d)})
                if(lod)return
                k.phases(function lobbyLights(){piers(d)},function service(){marbleService(d)},
                   function balcony(){mezzanine(d)},function mezzanineSigns(){upperSigns(d)})
                for(let z of axis)k.phases(function risingStairs(){escalator(d,z)})
                for(let s of S)for(let i=0;i<foyerBillboards.length;i++)k.phases(function lightAndMovement(){goldField(d,i,s)})
                k.phases(function reception(){desk(d)},function alcove(){loungeNiche(d)},function concourse(){cafe(d)})
                for(let i=0;i<4;i++)k.phases(function elevators(){liftGallery(d,i)})
                G(0,0,toyZ,0,()=>{
                   k.phases(function toyRoom(){toyEnvelope(d)},function brickCanopy(){discovery(d)},
                      function cab(){toyTaxi(d)},function skyline(){miniature(d)})
                   for(let s of S)k.phases(function kits(){shelves(d,s)})
                })
             })
          })
       })
    }
 }
 })()
 // Radio City Music Hall. See research/rockefellerRadio.md.
 ;(()=>{
 const {PI,sin,cos,abs,min,max,atan2,hypot,sqrt,floor}=Math,H=PI*.5,S=[-1,1]
 // In the hall frame x points south and d points west from the proscenium.
 // The outer tower continues to use the shared Rockefeller survey grid.
 const U=34.82,V=2.032,F=.118,AV=88.057,ST=30.467,END=-30.396
 const X0=-78.18,Z0=-84.968,NORTH=-17.92,SOUTH=17.92
 const E=50.976,W=65.478,C=(W+E)*.5
 const AISLE=[4.061,11.934,19.633]
 const DOOR=[-14.01,-7.006,0,7.006,14.01],PORT=[54.91,58.228,61.546],WEST=[21.74,25.004]
 const heights=[0,5.308,10.32,15.334]
 const tiers=[0,33.065,34.210,36.113]
 const TREAD=.894,FIRST=6.608
 const rows=44,boxes=11
 const widths=[16.272,18.783,21.538,23.715,25.49,26.876,27.629,28.184,28.391]
 const bends=[-.072,3.407,7.619,12.397,17.849,23.815,30.413,37.716,46.022]
 const rise=[16.021,18.388,20.509,22.233,23.495,24.623,25.314,25.814,26.125]
 const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t
 const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
 const close=(a,x,w)=>a.some(t=>abs(x-t)<w)
 const rank=x=>.006429*x*x
 const apron=x=>3.916-.0076*x*x
 const yard=d=>{
    const t=clamp((d-4.91)/42.907,0,1)
    return -3.397*(1-t*(.452+.548*t))
 }
 function span(d){
    let i=0
    while(i<7&&bends[i+1]<d)i++
    return mix(widths[i],widths[i+1],clamp((d-bends[i])/(bends[i+1]-bends[i]),0,1))
 }
 const seatSections=[
    [-3.424,3.424,13], [4.711,11.278,12],[12.58,18.96,12],[20.307,25.988,11]
 ]
 const boxFloor=(d,x,t)=>heights[t]-.17*clamp(boxes-floor((d+rank(x)-tiers[t]-.381)/TREAD),0,boxes)
 const seatDepth=(x,j,t=0)=>t?tiers[t]+.828+j*TREAD-rank(x):FIRST+j*TREAD-rank(x)
 function inHouse(x,d,t){
    if(t)return d+rank(x)<=tiers[t]+11.412
    const a=abs(x)
    if(d>=45.919-rank(x)||d<=apron(x)+1.694||a>span(d)-1.651)return false
    if(a>20.1&&d<13.808-.312*(a-20.1))return false
    return true
 }
 function chairAt(x,d,t){
    const a=abs(x),r=d+rank(x),base=t?tiers[t]+.828:FIRST
    if(r<base-.56||r>base+((t?boxes:rows)-1)*TREAD+.574)return false
    for(let m=0;m<seatSections.length;m++){
       let [l,u,n]=seatSections[m]
       if(a<l-.166||a>u+.166)continue
       if(t&&l>20)n--
       let p=(u-l)/n
       const z=l+(.5+clamp(floor((a-l)/p),0,n-1))*p
       const j=clamp(Math.round((r-base)/TREAD),0,(t?boxes:rows)-1)
       if(inHouse(z,seatDepth(z,j,t),t))return true
    }
    return false
 }
 // Grand stair. Straight treads reach the spiral center line, followed
 // by quarter-circle winders and the landing at the first mezzanine.
 const AX=-9.657,AZ=59.039,R1=1.699,R2=6.119,FLIGHT=22,TURN=10
 const STEP=heights[1]/(FLIGHT+TURN),START=AX+7.084,GO=7.084/FLIGHT
 const turnPoint=(r,s)=>[AX-r*sin(H*s),AZ+r*cos(H*s)]
 const onFlight=(x,d)=>x<=START&&x>AX&&d>=AZ+R1&&d<=AZ+R2
 function fan(x,d){
    if(x>AX||d<AZ)return false
    const r=hypot(x-AX,d-AZ)
    return r>R1&&r<R2
 }
 function stairY(x,d){
    if(onFlight(x,d))return STEP*(1+floor((START-x)/GO))
    if(fan(x,d))return STEP*min(FLIGHT+TURN,FLIGHT+1+floor(TURN*atan2(AX-x,d-AZ)/H))
    return null
 }
 // The west terrace has three banked timber levels and two broad ways
 // past the lawn. The informal path is held open around the skylights.
 const PARK=35.116,PARK_X=16.255,PARK_W=46.766,PARK_E=-19.649
 const landingLift={x:-21.02,z:-21.208,y:F},gardenLift={x:-8.094,z:-8.78,y:F+PARK}
 const radioLifts=[
    {name:'Radio Park',...landingLift,r:1.56,to:{...gardenLift,yaw:1.991,pitch:-.063,fov:73},duration:3.6,fromFloor:1,toFloor:9},
    {name:'Radio City lobby',...gardenLift,r:1.56,to:{...landingLift,yaw:PI,pitch:0,fov:72},duration:3.6,fromFloor:9,toFloor:1}
 ]
 const terraceRows=[.156,.304,.451,.304,.156]
 const terraceTop=x=>10.329+.02188*(4.133-x)**2+.213*(4.133-x)
 const parkSteps=(x,d)=>x>=-8.839&&x<=3.862&&d>=31.272&&d<35.647
 const roofSite=(x,d)=>x>-PARK_X&&x<PARK_X&&d>PARK_E&&d<PARK_W
 const cafe=[[-5.338,40.933],[-1.71,40.933],[1.918,40.933],[5.546,40.933],[-10.248,9.463],[-7.107,9.463]]
 const windows=[-9.92,-.22,9.46]
 const gardenBands=[
    [-16.109,-14.546,15.096,42.392],
    [-11.161,-9.069,17.195,30.823],
    [4.077,6.222,10.366,30.834],
    [10.034,15.939,13.799,32.201],
    [9.669,15.947,36.298,45.612],
    [-14.868,-13.602,-17.243,6.334],
    [-4.811,-3.353,-17.311,4.033],
    [4.123,5.791,-17.197,3.653],
    [13.399,15.963,-17.013,10.484],
    [-6.966,7.142,44.858,46.466]
 ]
 const ringSeats=[[-4.079,2.461],[4.977,1.037],[11.657,27.061],[11.918,17.341]]
 function parkLevel(x,d){
    if(!roofSite(x,d))return null
    if(parkSteps(x,d))return F+PARK+terraceRows[min(4,floor((d-31.272)/.875))]
    if(d<31.181&&d>terraceTop(x)&&x> -8.903&&x<3.952)return F+PARK+.027
    return F+PARK
 }
 function parkBarrier(x,d){
    if(abs(x)>PARK_X-.311||d<PARK_E+.299||d>PARK_W-.382)return true
    if(d>44.984&&x<-8.167)return true
    for(let [a,b,f,t] of gardenBands)if(x>a-.121&&x<b+.121&&d>f-.122&&d<t+.122)return true
    for(let u of windows)if(abs(x-u)<3.173&&d>-14.262&&d< -4.46)return true
    if(parkSteps(x,d)&&d>=32.122&&d<=34.797&&(x< -8.728||x>3.759))return true
    for(let [u,v] of cafe)if(abs(x-u)<1.284&&abs(d-v)<1.188)return true
    for(let [u,v] of ringSeats)if((x-u)**2+(d-v)**2<1.583**2)return true
    for(let u of [-12.544,-5.103])for(let v of [6.946,12.368])if(hypot(x-u,d-v)<.292)return true
    if(x> -12.731&&x< -4.889&&abs(d-13.151)<.44)return true
    if(x>8.754&&x<9.698&&d>19.598&&d<24.045)return true
    return false
 }
 const landing=(x,d)=>x>=NORTH&&x<=-11.341&&d>50.204&&d<=AZ+.026
 const upper=(x,d,eye)=>eye>F+4.061&&x<29&&d<E+.214
 const band=(a,lo,hi)=>a>lo&&a<hi
 function floorAt(x,d,eye){
    if(eye>F+29.51)return parkLevel(x,d)
    if(x<END||d<-20.38)return null
    if(x>ST){
       if(x<ST+1.172&&close(PORT,d,1.673))return F*(x<ST+.327?1:.526)
       return null
    }
    if(d>AV){
       if(d<AV+.649&&close(WEST,x,1.64))return F*(d<AV+.327?1:.526)
       return null
    }
    if(d>W-.114){
       if(x>18.191&&x<28.873)return F
       return null
    }
    if(d>E-.213){
       const h=stairY(x,d)
       if(h!==null)return F+h
       if(eye>F+4.061&&landing(x,d))return F+heights[1]
       if(x< -28.794)return null
       if(x>29.607&&!close(PORT,d,1.383))return null
       if(x< -17.668&&!band(d,53.111,57.387))return null
       if(x>17.615&&x<19.166&&!band(d,53.644,63.085))return null
       if(x<START&&d>59.116&&x>AX-R2-.271)return null
       return F
    }
    const a=abs(x)
    if(a>span(d)-.385)return null
    if(upper(x,d,eye)){
       if(a>26.27||d+rank(x)<tiers[1]+.118)return null
       return F+boxFloor(d,x,1)
    }
    if(d<apron(x)+.191||d<.324)return null
    return F+yard(d)
 }
 function blocks(x,d,eye){
    if(x<END||d< -20.358||d>AV||x>ST)return false
    if(eye>F+29.51)return parkBarrier(x,d)
    if(floorAt(x,d,eye)===null)return true
    if(d>=W-.55){
       if(d>AV-1.382&&!close(WEST,x,1.048))return true
       if(x<18.584||x>28.621)return true
       if(x<21.73&&d>69.887&&d<82.479)return true
       if(x>27.348&&d>69.369&&d<83.892)return true
       if(x>24.23&&abs(x-26.589)<.253&&abs(d-76.067)<5.641)return true
       if(d<W+.709&&(x<19.571||x>27.543))return true
       return false
    }
    if(d>E+.48){
       if(x>ST-1.534&&!close(PORT,d,1.032))return true
       if(x>28.013&&(d<52.807||d>63.678))return true
       if(x>18.869&&d<52.479)return true
       if(x< -18.408&&abs(d-55.237)>1.877)return true
       if(x< -1.998&&x>=AX&&d>AZ+R1-.363){
          return !(d>AZ+R1+.154&&d<AZ+R2-.16&&abs(d-AZ-(R1+R2)*.5)>.161)
       }
       if(x<AX&&d>=AZ-.051){
          const r=hypot(x-AX,max(0,d-AZ))
          return r<R1+.154||r>R2-.154||abs(r-(R1+R2)*.5)<.164
       }
       if(eye>F+4.061&&landing(x,d)){
          return x> -11.667||x<NORTH+.333||d>58.869&&x<AX-R2+.182
       }
       if(x< -17.394&&d<59.314&&(d<53.489||d>57.013))return true
       if(x> -1.795&&x<17.6&&d>W-.661)return true
       if(x> -1.614&&x<7.7&&d>63.874)return true
       if(x>10.633&&x<16.371&&d>63.407)return true
       if(x> -17.03&&x<17.139&&d<E+.811&&!close(DOOR,x,1.513))return true
       return false
    }
    const t=upper(x,d,eye)||eye>F+4.061&&landing(x,d)?1:0
    if(d>E-.79){
       if(t)return abs(x+13.706)>1.312
       return !close(DOOR,x,1.194)
    }
    if(t&&d+rank(x)<tiers[t]+.41)return true
    if(!t&&abs(x)>span(d)-.906||!t&&d<apron(x)+.374)return true
    if(!t&&abs(x)>15.083&&d<4.618)return true
    return chairAt(x,d,t)
 }
 // Keep the sloping orchestra beneath the continuous city terrain.
 // The opening is enclosed by the walls and stops before every sidewalk.
 window.RadioCityOpening=world=>`{
   vec2 rcDelta=(${world})+vec2(673.407798,4484.422386);
   if(abs(rcDelta.y)<35.&&abs(rcDelta.x)<58.){
      vec2 rcHouse=mat2(.99803208,.06270541,-.06270541,.99803208)*rcDelta;
      if(rcHouse.x>-16.75&&rcHouse.x<51.802&&abs(rcHouse.y-2.032)<29.499)discard;
   }
 }`
 function toggle(group,eye,site){
    if(site.current!==0)return
    const [u,v]=site.toLocal(eye.x,eye.z),x=v-V,d=U-u,y=eye.y-site.Y
    const front=x>ST&&d>48.15-(x-ST)*.779&&d<67.087+(x-ST)*.773&&y<5.511+.59*(x-ST)
    const side=d>AV&&x>17.391-(d-AV)*.796&&x<31.971+(d-AV)*.683&&y<5.351+.739*(d-AV)
    const indoors=x>=END&&x<=ST&&d>=-20.531&&d<=AV
    const foyer=front||side||indoors&&y<23.27
    const house=indoors&&y<30.684||front&&d>50.136&&d<66.939+.404*(x-ST)
    const park=y>16.02||abs(x)>132||d< -129||d>174
    const mode=(foyer?1:0)+(house?2:0)+(park?4:0)
    if(group.rcView===mode)return
    group.rcView=mode
    for(const m of group.children){
       const bit=m.material?.userData.rcRoom
       if(bit)m.visible=(mode&bit)!==0
       if(m.material?.userData.rcPark||m.name.startsWith('Radio Park')&&!m.name.endsWith('• near'))m.visible=park
    }
 }
 lm.radioCityMusicHall={lon:-73.97947026223757,lat:40.759928631133086,north:29,w:109,depth:63,h:124,
   bins:['1083861','1083862'],ignoreBins:['1083861','1083862'],phased:true,phaseMid:true,
   walk:(u,v,eye)=>floorAt(v-V,U-u,eye),block:(u,v,eye)=>blocks(v-V,U-u,eye),
   prepareView:toggle,lifts:radioLifts,
   build(k,b,lod=0){
      frame(k,b,()=>k.group(113,0,87,0,()=>{
         if(lod===2){
            const {wall}=highrise(k)
            wall(-147.29,-84.921,37.803,60.71,.04,32.4,8,true)
            wall(-145.839,-85.1,34.66,50.41,32.41,95.13,16)
            wall(-144.8,-85.1,32.251,45.34,95.13,113.391,5)
            wall(-145.13,-85.14,29.49,41.76,113.392,123.735,2)
            penthouse(k,lod,-145.871,123.735,-85.051,14.411,17.868)
            k.box(-93.095,17.47,-85.076,70.218,34.898,60.614,limestone)
            k.box(-92.991,35.37,-85.038,64.211,.791,48.491,0x4b5b36)
            return
         }
         prepareLettering(k,function musicHall(){radio(k,b,lod)})
      }))
   }
 }
 function locator(k,b,c){
    if(c.local)return
    const {T}=k,s=sin(b.ry),co=cos(b.ry)
    c.origin=new T.Vector3(b.x+U*co+V*s,(k.height?.(b.x,b.z)||0)+F,b.z+V*co-U*s)
    c.local=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(H-b.ry))
 }
 function plaster(k,c){
    if(c.wall)return
    const {T}=k,rand=k.rng(127050)
    const map=k.tex(256,256,(g,w,h)=>{
       const bits=g.createImageData(w,h),p=bits.data
       for(let j=0;j<h;j+=32)k.phases(function marbleVeins(){
          for(let y=j;y<j+32;y++)for(let x=0;x<w;x++){
             const u=x*.02454369,v=y*.02454369,i=(x+y*w)*4
             const wave=sin(11*u+3*v+2.51*sin(2*v)+sin(4*u-v))
             const cloud=cos(3*u-v+.55*sin(u+v)+.61*sin(2*v))*.5+.5
             const grain=126+(rand()-.5)*121+(rand()-.5)*52
             p[i]=grain;p[i+1]=121+81*cloud+43*wave
             p[i+2]=189-154*max(0,wave)**16+55*cloud;p[i+3]=255
          }
       })
       k.phases(function speckle(){g.putImageData(bits,0,0)})
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    k.phases(function fitStone(){
       map.needsUpdate=true;c.noise=map
       c.wall=skin(0xd0c6b7,0);c.granite=skin(0x837b73,1)
       c.aging=skin(0xada491,2)
    })
    function skin(color,kind){
       const m=new T.MeshStandardMaterial({color,roughness:kind===1?.354:.831,side:T.DoubleSide})
       m.customProgramCacheKey=()=>'radio.masonry.2'
       m.onBeforeCompile=s=>{
          basis(c,s,kind)
          s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          {
             vec3 p=vRC,n=normalize(vRCN+.000001);
             vec2 q=rcFace(p,n);
             vec3 tex=texture2D(rcStone,q*.681).rgb;
             float drip=texture2D(rcStone,q*vec2(.347,.038)).z;
             float course=rcKind<.5?.893:1.223;
             vec2 uv=q/vec2(rcKind<.5?1.578:1.074,course);
             if(rcKind<.5)uv.x+=.5*mod(floor(uv.y),2.);
             float seam=rcGrid(uv,.0027);
             float chip=tex.x-.228, cloud=tex.y-.349;
             float tint=.83+.122*drip+.137*cloud+.15*chip+.13*rcRand(floor(uv));
             if(rcKind>.5&&rcKind<1.5)tint=.866+.839*chip+.093*tex.z;
             float foot=.643+.357*smoothstep(-.42,1.1,p.y);
             float ledge=.11*exp(-3.*abs(p.y-7.183));
             outgoingLight*=max(.291,tint*foot*(1.-.284*seam)-ledge);
          }
          #include <opaque_fragment>`)
          if(k.eco)k.night?.ground(s,'trim')
       }
       return m
    }
 }
 function basis(c,s,kind){
    Object.assign(s.uniforms,{rcOrigin:{value:c.origin},rcBasis:{value:c.local},rcStone:{value:c.noise},rcKind:{value:kind}})
    const head='uniform vec3 rcOrigin;uniform mat3 rcBasis;varying vec3 vRC,vRCN;varying vec2 vRCU;\n'
    s.vertexShader=head+s.vertexShader.replace('#include <project_vertex>',`
       vec3 rcP=position,rcN=normal;
       #ifdef USE_INSTANCING
          rcP=(instanceMatrix*vec4(position,1.)).xyz;
          rcN=mat3(instanceMatrix)*normal;
       #endif
       vRC=rcBasis*((modelMatrix*vec4(rcP,1.)).xyz-rcOrigin);
       vRCN=rcBasis*mat3(modelMatrix)*rcN;
       vRCU=uv;
       #include <project_vertex>`)
    s.fragmentShader=head+`
       uniform sampler2D rcStone;
       uniform float rcKind;
       float rcRand(vec2 uv){
          vec3 t=fract(uv.xyx*vec3(.1023,.1192,.1183));
          t+=dot(t,t.yxz+91.73);return fract((t.z+t.x)*t.y);
       }
       float rcGrid(vec2 t,float width){
          vec2 f=fwidth(t)+.0001;
          vec2 g=(1.-smoothstep(vec2(width),f*.78+1.91*width,abs(fract(t+.5)-.5)))
             *(1.-smoothstep(vec2(.069),vec2(.34),f));
          return max(g.x,g.y);
       }
       vec2 rcFace(vec3 p,vec3 n){
          return abs(n.y)>.69?p.xz:vec2(abs(n.x)<abs(n.z)?p.x:p.z,p.y);
       }
    `+s.fragmentShader
 }
 function fittings(k,c){
    if(c.lobby)return
    const {T}=k
    function paint(bit,color,kind,map=null,vertexColors=false,side=T.DoubleSide){
       const m=new T.MeshBasicMaterial({color,vertexColors,map,side})
       m.userData.noShadow=true;m.userData.rcRoom=bit
       m.customProgramCacheKey=()=>'radio.indirect.4'
       m.onBeforeCompile=s=>{
          basis(c,s,kind)
          s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          {
             vec3 p=vRC,n=normalize(vRCN+.000001);
             vec3 view=normalize(rcBasis*(cameraPosition-rcOrigin)-p);
             if(dot(n,view)<0.)n=-n;
             vec3 refl=reflect(-view,n);
             vec2 q=rcFace(p,n);
             float x=p.x,d=p.z,h=p.y,a=abs(x);
             vec3 fleck=texture2D(rcStone,q*.712).rgb;
             float grain=fleck.x-.246;
             float facing=clamp(dot(view,n),0.,1.);
             float edge=pow(1.-facing,3.);
             float lamp=0.,contact=1.,light=.42;
             vec3 tint=vec3(1.,.912,.849);
             float direction=.789+.211*abs(n.y)+.116*n.z;
             if(d>50.365){
                vec3 delta=vec3(sign(x)*8.84,11.936,58.212)-p;
                lamp=1./(1.+.0082*dot(delta,delta));
                light=.359+lamp*(.79+.508*max(0.,dot(n,normalize(delta))));
                float above=max(0.,h);
                float toe=smoothstep(-.19,.938,above);
                float pad=min(abs(d-65.479),abs(d-50.979));
                contact=.421+.579*mix(toe,smoothstep(0.,1.61,pad),abs(n.y));
                if(x>17.399||d>66.312){
                   vec2 row=vec2(mod(x-.31,1.473),mod(d-.13,1.408))-.708;
                   light=.630+.239*exp(-2.99*dot(row,row));
                   light+=.994*smoothstep(83.,88.,d)+.819*smoothstep(26.,30.,x);
                   contact=.707+.293*toe;
                }
             }else{
                float foot=1.-smoothstep(24.,37.,d);
                float spill=exp(-.019*abs(x*x-445.)*.33);
                float pitch=abs(fract((x+.02)/7.81)-.5);
                float aisle=exp(-89.*pitch*pitch);
                lamp=.4*foot+.544*spill+aisle*.086;
                light=.432+lamp*.605+.088*max(0.,n.y);
                if(d>32.23-.00643*x*x&&h<17.)light*=.767;
                contact=.747+.253*smoothstep(-3.622,-1.877,h);
                tint=vec3(1.109,.717,.484);
             }
             float shine=abs(cos(3.3*refl.x+6.3*refl.y+3.21*refl.z));
             float spar=abs(sin(12.*refl.x+5.6*refl.y-1.738*refl.z));
             if(rcKind<.5){
                outgoingLight*=direction*(.982+.192*grain)*light*tint*contact;
             }else if(rcKind<1.5){
                float gloss=.113+.81*pow(shine,9.)+.231*pow(spar,18.)+.341*edge;
                vec3 metal=outgoingLight*vec3(1.031,.843,.716);
                outgoingLight=metal*(.213+gloss*.916)*(.614+.489*light);
                outgoingLight+=vec3(1.,.901,.669)*(.256*pow(shine*spar,27.)+.163*edge);
             }else if(rcKind<2.5){
                float bloom=pow(max(0.,shine),8.);
                float grainV=texture2D(rcStone,q*vec2(.279,.932)).z;
                outgoingLight*=direction*contact*tint*light*(.616+.417*grainV+.221*grain);
                outgoingLight+=vec3(.168,.117,.078)*(.171*bloom+.171*edge);
             }else if(rcKind<3.5){
                float haze=pow(shine,4.);
                float reflectStrip=smoothstep(.96,.998,spar);
                float walls=1.-smoothstep(.33,.561,abs(refl.x));
                outgoingLight*=tint*(.632+.498*haze+.141*grain);
                outgoingLight+=vec3(1.,.708,.291)*(.211*reflectStrip+.052*walls+.056*edge);
             }else if(rcKind<4.5){
                float stitch=texture2D(rcStone,q*2.1).x;
                float toe=1.-smoothstep(.012,.184,abs(h));
                outgoingLight*=light*tint*(.854+.374*stitch)*contact*(1.-.078*toe);
             }else if(rcKind<5.5){
                // Inward spill from the recessed trough behind each plaster arch.
                float along=vRCU.x,depth=clamp(vRCU.y,0.,1.);
                float rib=fract(depth*56.);
                float gloss=.942+.078*cos(6.283*rib);
                float cove=.502+.19*depth+1.024*pow(depth,3.2)+.414*pow(depth,19.);
                float band=abs(fract(along*11.)-.5);
                float slit=1.-smoothstep(.041,.078,band);
                float louver=.452+.411*step(.303,fract(depth*19.));
                vec3 hue=mix(vec3(.743,.204,.021),vec3(1.314,.546,.082),depth);
                outgoingLight=hue*cove*gloss*(1.-.518*slit*louver)*(.973+.179*grain);
             }else if(rcKind<6.5){
                vec2 uv=vRCU;
                float t=clamp(uv.y,0.,1.);
                vec2 ab=abs(uv-vec2(.5,.609))-vec2(.175,.264);
                float distanceToEdge=length(max(ab,vec2(0.)))+min(max(ab.x,ab.y),0.)-.033;
                float welt=exp(-249.*abs(distanceToEdge));
                float rim=exp(-96.*abs(uv.y-.923));
                float diffuseChair=.646+.274*t+.092*n.y+.054*sin(39.839*x+.971*d);
                float shadow=1.-.332*smoothstep(.085,.227,abs(uv.x-.5));
                float coat=1.+.144*grain+.113*smoothstep(.583,.973,t)+.115*pow(facing,4.);
                outgoingLight*=light*tint*diffuseChair*direction*coat*shadow;
                outgoingLight+=vec3(.453,.191,.064)*(.219*edge+.078*pow(shine,11.)+.068*rim+.059*welt);
                outgoingLight*=1.-.538*welt;
             }else if(rcKind<7.5){
                float fold=.712+.354*n.x+.229*abs(n.z)+.04*grain;
                float foot=.381+.619*smoothstep(-3.429,4.321,p.y);
                vec3 flood=vec3(1.422,.669,.211)*smoothstep(.12,.915,pow(abs(cos(.703*x)),3.));
                outgoingLight*=fold*foot*(vec3(.968,.477,.206)+flood*.311);
             }else if(rcKind<8.5){
                vec2 t=vec2(x,d)*.343;
                float lampR=exp(-1.34*pow(abs(fract(.592*(d+h*refl.z*2.))-.5),2.));
                outgoingLight*=light*(.701+.742*fleck.r)*(1.-.31*rcGrid(t,.005));
                outgoingLight+=vec3(.236,.164,.093)*(.29*lampR+.122*edge);
             }else{
                outgoingLight*=tint*(.739+.555*light)*direction;
             }
          }
          #include <opaque_fragment>`)
       }
       return m
    }
    function light(bit,color,power=1){
       const m=new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide})
       m.userData.noShadow=true;m.userData.rcRoom=bit
       return m
    }
    c.lobby={
       red:paint(1,0xa24133,0),black:paint(1,0x271717,2),gold:paint(1,0xd5a252,1),
       steel:paint(1,0xd4c8bb,1),trim:paint(1,0x62422a,1),mirror:paint(1,0x7e5f4b,3),
       marble:paint(1,0x903e31,2),cream:paint(1,0xd0a677,2),terrazzo:paint(1,0x453029,8),
       light:light(1,0xffe6b2,3.08),shade:light(1,0xffd483,1.73),
       rug:paint(1,0xdabfac,4,c.rug),mural:paint(1,0xfff4ec,9,c.mural)
    }
    c.house={
       silk:paint(2,0xe97e32,7),gold:paint(2,0xdc9b4f,1),brown:paint(2,0x7c412b,0),ceiling:paint(2,0x8d593d,0),
       wool:paint(2,0x976446,4,c.rug),dark:paint(2,0x231819,2),ebony:paint(2,0x392018,3),
       light:light(2,0xffbb51,3.224),exit:light(2,0xef2e22,1.566),shell:paint(2,0xffffff,5),
       seats:paint(2,0xfff6ed,6,null,true,T.FrontSide),wall:paint(2,0xd6a875,0,c.weave)
    }
 }
 function stageRugs(k,c){
    if(c.rug)return
    const rand=k.rng(193202),{T}=k
    function yarn(base,ink){
       const map=k.tex(384,384,(g,w,h)=>{
          const {rect,line,disk,shape}=brush(g)
          rect(0,0,w,h,base)
          const [graph,cream,rust,amber,peach]=ink
          for(let j=-1;j<=2;j++)for(let i=-1;i<=2;i++){
             g.save();g.translate(96+192*i,96+192*j);g.rotate((i+j)%2?-.735:.816)
             const flip=(i-j)%2===0
             disk(0,5,88,graph)
             shape([[-111,-88],[103,-94],[31,2],[76,87],[-99,104],[-112,27]],rust)
             shape([[-91,-92],[-13,-102],[2,-11],[-41,17],[-30,56],[-72,89],[-86,78]],amber)
             shape([[-82,-13],[23,-54],[8,-18],[63,-13],[4,23],[42,87],[-76,65],[-53,42]],peach)
             shape([[93,-79],[76,-39],[96,-22],[95,76],[65,101],[36,77],[61,53],[22,23],[57,28],[87,-15],[81,-42],[67,-54]],graph)
             if(flip){
                disk(-8,16,41,cream);disk(-6,-18,30,cream)
                disk(-8,14,13,graph);disk(-8,14,8,rust)
                rect(-13,-89,10,103,graph);rect(-16,-89,16,17,graph)
                for(let a=-1;a<=1;a++)line([[-15,-79+a*6],[4,-79+a*6]],2,cream)
                for(let y=-57;y<6;y+=8)line([[-14,y],[-2,y]],1.5,amber)
                line([[-27,34],[12,34]],4,graph)
             }else{
                shape([[-53,-42],[41,-61],[30,31],[12,36],[-23,28]],graph)
                for(let a=0;a<10;a++){
                   rect(-47+9*a,-37,7,31,cream)
                   if(a%4!==1)rect(-42+9*a,-37,5,14,graph)
                }
                for(let a=0;a<6;a++)rect(-29+a*9,8,3,16,amber)
             }
             for(let a=0;a<6;a++)disk(-63+a*5,77-a*3,2.31,cream)
             line([[37,-55],[57,11],[19,39],[31,66]],4,cream)
             line([[-88,6],[-62,30],[-62,68]],3,graph)
             g.restore()
          }
          for(let j=0;j<831;j++)rect(rand()*w,rand()*h,1.523,.882,j%2?'#160d0a42':'#fff3ca4e')
       })
       map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.732,.732);map.anisotropy=6
       return map
    }
    c.rug=yarn('#bd9070',['#4e3e33','#edd8ad','#b4563e','#d99b4d','#dbac83'])
    k.phases(function wallCovering(){
       c.weave=yarn('#31252a',['#211611','#cbac80','#704936','#b99559','#554238'])
       c.weave.repeat.set(.288,.288)
    })
 }
 function brush(g){
    function rect(x,y,w,h,a){g.fillStyle=a;g.fillRect(x,y,w,h)}
    function path(p){g.beginPath();for(let [x,y] of p)g.lineTo(x,y)}
    function shape(p,a){path(p);g.closePath();g.fillStyle=a;g.fill()}
    function line(p,r,a){path(p);g.strokeStyle=a;g.lineWidth=r;g.stroke()}
    function disk(x,y,r,a){g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
    function grad(x,y,X,Y,...colors){
       const m=g.createLinearGradient(x,y,X,Y)
       colors.forEach((a,i)=>m.addColorStop(i/(colors.length-1),a));return m
    }
    return {rect,path,shape,line,disk,grad}
 }
 function wallArt(k,c){
    if(c.mural)return
    const rand=k.rng(1260)
    c.mural=k.tex(640,768,(g,w,h)=>{
       const {rect,line,shape,disk,grad}=brush(g)
       rect(0,0,w,h,grad(0,0,0,h,'#452125','#824036','#713022','#4e2419'))
       function ridge(pts,start,end,edge){
          const broken=[]
          for(let j=1;j<pts.length;j++){
             const [x,y]=pts[j-1],[u,v]=pts[j],n=1+floor(hypot(x-u,y-v)/3.778)
             for(let i=0;i<n;i++)broken.push([mix(x,u,i/n)+(rand()-.5)*9,mix(y,v,i/n)+(rand()-.5)*7])
          }
          broken.push(pts.at(-1));const y=min(...broken.map(a=>a[1]))
          shape([...broken,[w,h],[0,h]],grad(0,y,0,h-91,start,end))
          line(broken,2.194,edge)
          for(let j=2;j<broken.length;j+=3){
             const [a,b]=broken[j]
             line([[a,b],[a+5*rand(),b+16],[a-11*rand(),b+38],[a+45*(rand()-.5),b+41+194*rand()]],2+rand()*12,'#ecc88625')
          }
       }
       const cloud=(x,y,r,col)=>{
          let pts=[]
          for(let j=0;j<51;j++){
             const a=j*PI*.04,t=r*(.92+.118*cos(7*a)+.117*sin(3*a))
             pts.push([x+cos(a)*t,y+sin(a)*t*.356+.128*t*cos(a)])
          }
          shape(pts,col);line(pts,1.7,'#eac39098')
       }
       for(let i=0;i<26;i++)cloud(rand()*w,rand()*234-84,23+71*rand(),i%2?'#774e409f':'#deb56871')
       ridge([[-1,209],[74,246],[94,307],[149,264],[196,133],[220,97],[261,149],[274,138],[351,308],[449,352],[482,260],[527,273],[604,166],[643,175]],'#e5b16a','#663627','#efcd8a')
       ridge([[0,174],[51,232],[96,384],[147,375],[226,311],[260,276],[292,288],[342,386],[402,321],[463,287],[490,305],[521,426],[565,359],[649,241]],'#be814a','#4c271f','#f7cc85')
       for(let i=0;i<128;i++){
          const t=rand()
          cloud(-18+704*t,427-273*t-81*t*t+62*(rand()-.5),11+32*rand(),i%3?'#efe0b496':'#c6c5b4a8')
       }
       for(let i=0;i<22;i++){
          const x=18+i*28.4,y=395-i*12.277-i*i*.193-33*rand(),t=rand()*24
          line([[x,y],[x+8,y-8],[x+20,y-22-t],[x+28,y-22-t]],2,'#ecd293')
          line([[x+13,y-12],[x+2,y-18],[x-7,y-36],[x+4,y-29],[x+11,y-31],[x+20,y-18]],1.46,'#fff1bd')
          disk(x+21,y-24-t,3.61,'#efdfb6')
       }
       ridge([[-2,523],[81,491],[183,529],[228,464],[304,476],[334,398],[468,393],[512,413],[566,371],[648,338]],'#563729','#321d21','#a6734e')
       for(let i=0;i<31;i++){
          let x=rand()*w,y=553+rand()*136-.15*x
          for(let j=0;j<6;j++)cloud(x+10*(rand()-.5),y-j*9,46-5*j,i%3?'#463129':'#89613a')
       }
       line([[385,397],[378,373],[386,353],[391,382],[390,398]],8,'#30211d')
       disk(386,345,7.261,'#322320')
       line([[390,359],[374,369],[368,364],[367,394]],2.44,'#211824')
       for(let j=0;j<1904;j++)rect(rand()*w,rand()*h,1.319+rand(),1.99,j%2?'#19060920':'#ffffe231')
    })
    c.mural.anisotropy=4
 }
 const letterforms={
    R:'M10 100V11H49 C94 11 94 64 49 64H11 M47 64L82 103',
    A:'M4 103L46 9L88 103 M20 72H72',
    D:'M12 99V11H39 C102 11 102 99 39 99Z',
    I:'M45 7V103',
    O:'M46 9C98 9 98 101 46 101C-6 101 -6 9 46 9Z',
    C:'M81 23C64 1 9 1 9 55C9 106 62 112 82 88',
    T:'M1 11H91 M46 11V103',
    Y:'M4 8L45 59L86 8 M45 59V102'
 }
 const logo='RADIOCITY'
 function signs(k,c){
    if(c.script)return
    const {T}=k
    const map=k.tex(1024,512,(g,w,h)=>{
       const {rect,grad,disk,line}=brush(g)
       function tube(path,widths,x,y,sx,sy){
          g.save();g.translate(x,y);g.scale(sx,sy)
          const p=new Path2D(path)
          g.lineJoin='round';g.lineCap='butt'
          g.shadowColor='#100805af';g.shadowBlur=0;g.shadowOffsetY=5;g.shadowOffsetX=4
          for(let [r,col] of widths){
             g.lineWidth=r;g.strokeStyle=col;g.stroke(p)
             g.shadowBlur=0;g.shadowOffsetY=0;g.shadowOffsetX=0
          }
          g.restore()
       }
       g.clearRect(0,0,w,h)
       for(let i=0;i<logo.length;i++)k.phases(function channelLetter(){
          const x=113*i+10,a=letterforms[logo[i]]
          tube(a,[[21,'#742525'],[18,'#cc2923'],[14,'#ff7232'],[11,'#b9231b'],[7,'#ff381a'],[3,'#ffcf70'],[1,'#ff6122']],x,13,1,1.14)
       })
       k.phases(function scriptBand(){
       const music='M36 64C48 2 92 -7 89 44L87 143 Q89 9 127 14Q151 18 143 69L141 144 Q157 7 191 25 C225 43 156 173 244 114 M243 68 C215 182 260 157 288 71 Q264 180 324 111 M328 136 Q378 123 337 63 Q325 88 312 107 M327 136 Q360 165 393 78 C363 168 407 136 423 111 M396 59l5 -16 M456 89 C465 18 377 158 452 128 C471 122 483 116 493 102'
       const hall='M528 48 C578 -4 595 21 582 57 L559 126 Q534 197 509 151 Q497 124 537 120 M668 12 Q628 106 638 139Q643 171 679 133 M537 97 Q560 69 654 84 M746 91 Q712 66 687 102 C654 166 721 162 750 80 Q723 165 773 118 C781 110 849 35 816 23 C793 13 746 187 812 138 Q877 85 885 31 C887 -11 817 107 849 145 Q861 161 902 112'
       const gold=[[13,'#4d361a'],[9,'#181309'],[5,'#a07124'],[3,'#ffe46d'],[1.9,'#fff6ad']]
       tube(music,gold,15,171,1.074,1.119);tube(hall,gold,27,162,1.083,1.166)
       })
       k.phases(function announcements(){
       for(let j=0;j<2;j++){
          const top=380+66*j
          rect(0,top,w,66,grad(0,top,0,top+66,'#615e62','#656469','#655967'))
          g.textAlign='center';g.textBaseline='middle'
          g.font='300 45px Arial';g.fillStyle='#ffffcc'
          const line=j?'G R A N D   F O Y E R    •    S T A G E   T O U R':'R A D I O   C I T Y   M U S I C   H A L L'
          g.fillText(line,512,top+35,957)
       }
       for(let i=0;i<32;i++)disk(i*32+11,382,1.629,'#363334')
       })
    })
    k.phases(function finishLetters(){
    map.needsUpdate=true
    map.anisotropy=8
    c.script=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.209})
    c.script.userData.noShadow=true
    c.blade=new T.MeshStandardMaterial({color:0xc5c6c8,metalness:.158,roughness:.361})
    c.solidBlue=new T.MeshBasicMaterial({color:0x4c55ff})
    c.solidBlue.color.multiplyScalar(1.52)
    c.warm=new T.MeshBasicMaterial({color:0xffd988})
    c.warm.color.multiplyScalar(1.816)
    c.warm.userData.noShadow=c.solidBlue.userData.noShadow=true
    })
 }
 function placards(k,c){
    if(c.posters)return
    const {T}=k
    const map=k.tex(768,384,(g,w,h)=>{
       const {rect,line,disk,shape,grad}=brush(g)
       g.textAlign='center';g.textBaseline='middle'
       for(let j=0;j<4;j++){
          g.save();g.translate(j*192,0)
          const [a,b]=[['#201b2d','#c38945'],['#0d2030','#21567a'],['#281622','#9f2327'],['#133338','#7c9780']][j]
          rect(0,0,192,h,grad(0,0,192,348,a,b,a))
          for(let v=0;v<2;v++){
             g.lineWidth=1.36;g.strokeStyle='#f1ce875e';g.strokeRect(8+v*4,8+v*4,176-8*v,368-8*v)
          }
          g.fillStyle='#f6dea1';g.font='bold 11px Arial';g.fillText('R A D I O   C I T Y',96,35)
          g.font='8px Georgia';g.fillText('M U S I C   H A L L',96,49)
          for(let t=0;t<37;t++){
             const f=t/36,u=23+f*146
             line([[96,244],[96+cos(f*PI)*73,152-sin(f*PI)*53],[u,82]],1.262,'#f3cc7b62')
          }
          if(j%2===0){
             for(let t=0;t<8;t++){
                g.strokeStyle=t%2?'#ffdb91':'#c7853f';g.lineWidth=3
                g.beginPath();g.ellipse(96,208,38+4*t,43+6*t,0,PI,2*PI);g.stroke()
             }
             rect(56,174,80,49,'#380f11');rect(62,184,67,35,'#b7331f')
             for(let i=0;i<7;i++)rect(64+9*i,184,3,36,'#751e23')
          }else{
             disk(96,174,47,'#dcc172af')
             shape([[44,204],[74,196],[74,165],[87,165],[94,116],[99,112],[104,162],[118,162],[118,181],[142,178],[142,217],[44,217]],'#172437')
             for(let i=0;i<11;i++)rect(82+(i%3)*8,171+floor(i/3)*7,4,4,'#f2c584')
          }
          g.fillStyle='#ffe8b4';g.font='bold 24px Georgia'
          g.fillText(['THE GREAT','NEW YORK','MUSIC HALL','ARCHITECTURE'][j],96,256,156)
          g.font='italic 29px Georgia';g.fillText(['Stage','Nights','Open House','and Design'][j],96,286,159)
          g.font='10px Arial';g.fillText('THE  GRAND  FOYER',96,332);g.fillText('1260   SIXTH   AVENUE',96,348)
          g.restore()
       }
    })
    map.anisotropy=4
    c.posters=new T.MeshBasicMaterial({map})
    c.posters.userData.noShadow=true
 }

 function radio(k,b,lod){
    const a=api(k,lod),{B,P,R,m,plane,arch}=a,{T,group:G,sphere:O}=k
    const c=k.shared.radio1932||={},fine=!lod
    locator(k,b,c)
    const shapes=new Map(),M=new T.Matrix4()
    function mesh(p,idx,uv){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3))
       if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       g.setIndex(idx);g.computeVertexNormals()
       return g
    }
    function patch(p,m){
       k.add(mesh(p.flat(),p.length===3?[0,1,2]:[0,1,2,2,3,0]),m)
    }
    function sheet(points,z,m,uv){
       let s=points.map(([x,y])=>new T.Vector2(x,y))
       const idx=T.ShapeUtils.triangulateShape(s,[]).flat()
       k.add(mesh(points.flatMap(([x,y])=>[x,y,z]),idx,uv),m)
    }
    function image(x,y,z,w,h,u,v,U,V,m){
       const a=x-w*.5,b=x+w*.5,f=y-h*.5,t=y+h*.5
       k.add(mesh([a,f,z,b,f,z,b,t,z,a,t,z],[0,1,2,2,3,0],[u,v,U,v,U,V,u,V]),m)
    }
    function cone(x,y,z,r,h,m,n=6){
       let key='cone:'+n
       if(!shapes.has(key))shapes.set(key,new T.ConeGeometry(1,1,n))
       k.add(shapes.get(key),m,M.makeScale(r,h,r).setPosition(x,y+h*.5,z))
    }
    function ring(x,y,z,r,t,m,n=13){
       const key='loop:'+n+':'+r+':'+t
       if(!shapes.has(key))shapes.set(key,new T.TorusGeometry(r,t,4,n))
       k.add(shapes.get(key),m,M.makeTranslation(x,y,z))
    }
    function beam(x,y,X,Y,z,r,d,m){
       B((x+X)*.5,(y+Y)*.5,z,hypot(X-x,Y-y)+.002,r,d,m,0,0,atan2(Y-y,X-x))
    }
    function mould(line,w,m,n=4){
       const p=[],idx=[]
       let previous=null
       for(let i=0;i<line.length;i++){
          const q=new T.Vector3(...line[i])
          const tangent=new T.Vector3(...line[min(i+1,line.length-1)])
             .sub(new T.Vector3(...line[max(0,i-1)])).normalize()
          const up=previous||new T.Vector3(0,0,1)
          if(abs(tangent.dot(up))>.968)up.set(0,1,0)
          const a=new T.Vector3().crossVectors(tangent,up).normalize()
          const d=new T.Vector3().crossVectors(a,tangent).normalize()
          previous=d
          for(let j=0;j<n;j++){
             let u=w*cos(j*PI*2/n),v=w*sin(j*PI*2/n)
             p.push(q.x+u*a.x+v*d.x,q.y+u*a.y+v*d.y,q.z+u*a.z+v*d.z)
             if(i){
                let l=i*n+j,r=i*n+(j+1)%n
                idx.push(l-n,l,r,r,r-n,l-n)
             }
          }
       }
       k.add(mesh(p,idx),m)
    }
    function quad(a,b,c,d,m,uv){
       k.add(mesh([...a,...b,...c,...d],[0,1,2,2,3,0],uv),m)
    }
    function strip(top,bottom,m,u=1,v=1){
       const p=[],idx=[],uv=[]
       for(let i=0;i<top.length;i++){
          p.push(...bottom[i],...top[i])
          const t=u*i/(top.length-1)
          uv.push(t,0,t,v)
          if(i){const a=2*i;idx.push(a-2,a,a+1,a+1,a-1,a-2)}
       }
       k.add(mesh(p,idx,uv),m)
    }
    function tile(x,z,w,d,y,m){
       P(x,y,z,w,d,m,0,-H)
    }
    function glyph(x,y,z,w,h,i,tilt=0){
       const [u,v,W,L]=i<9?[113*i,0,112,156]:i===9?[0,160,1024,214]:[0,380+(i-10)*66,1024,64]
       plane(x,y,z,w,h,c.script,(u+1)/1024,1-(v+L-1)/512,(u+W-1)/1024,1-(v+1)/512,tilt)
    }
    function poster(x,y,z,w,h,i){
       const u=i%4*.25
       k.night?.poster(c.posters,m.shopGlass)
       plane(x,y,z,w,h,c.posters,u+.001,.002,u+.249,.998)
    }
    function curveWindow(x,y,z,w,h,r,m){
       const pts=each(23,i=>[x+r*sin((i-11)*.051),z+r*(cos((i-11)*.051)-1)])
       strip(pts.map(([u,v])=>[u,y+h,v]),pts.map(([u,v])=>[u,y,v]),m,w,h)
    }
    function ribsleeve(x,y,z,w,h,m){
       const n=8
       for(let i=0;i<n;i++)B(x+((i+.5)/n-.5)*w,y,z,w*.061,h,.079,m)
    }
    function marquee(){
       const reach=3.518,lo=3.781,hi=7.019,face=reach+.014
       const neon=[lo+.124,lo+.943,hi-.133]
       const alloy=0x898b8b,under=0x312e31
       function script(x,y,z,w,h,text){
          if(text==='gold'){glyph(x,y,z,w,h,9);return}
          const start=text==='city'?5:0,end=text==='radio'?5:9
          const l=w/(end-start+(text==='full'?.536:0))
          for(let i=start;i<end;i++){
             const dx=(i-start+.5+(text==='full'&&i>4?.536:0))*l-w*.5
             glyph(x+dx,y,z,l+.002,h,i)
          }
       }
       function canopy(w,j){
          B(0,(lo+hi)*.5,reach*.5,w,hi-lo,reach,c.blade)
          B(0,lo-.04,reach*.5,w-.025,.089,reach-.032,under)
          B(0,hi+.024,reach*.5,w-.029,.054,reach-.018,alloy)
          for(let h of neon){
             B(0,h,face+.013,w,.243,.038,0x2c326f)
             for(let i=-1;i<=1;i++)B(0,h+i*.078,face+.049,w,.034,.052,c.solidBlue)
          }
          const lineW=w-.135
          if(j===0){
             script(-w*.326,5.872,face,lineW*.321,1.648,'gold')
             script(w*.167,5.864,face,lineW*.636,1.682,'full')
          }else if(j===2)script(1.624,5.862,face,lineW*.65,1.723,'radio')
          else if(j===3){
             script(-w*.288,5.862,face,lineW*.393,1.701,'city')
             script(w*.237,5.872,face,lineW*.461,1.682,'gold')
          }else script(0,5.862,face,lineW*.907,1.713,'full')
          glyph(0,4.305,face+.003,w-.133,.476,j%2+10)
          if(j>0){
             for(let s of S){
                if(s<0&&j===1)continue
                G(s*(w*.5+.004),0,reach*.5,s*H,()=>{
                   for(let h of neon)for(let i=-1;i<=1;i++)B(0,h+i*.077,.019,reach,.032,.044,c.solidBlue)
                   if(j===4&&s>0){
                      script(0,6.299,.017,2.93,.863,'radio')
                      script(0,5.427,.017,2.63,.811,'city')
                      glyph(0,4.332,.019,3.147,.526,9)
                   }else if(fine)for(let n=0;n<16;n++)B((n-7.5)*.216,5.371,.011,.044,2.433,.021,alloy)
                })
             }
          }
          if(!fine)return
          // Spread the light of the opal grid along both streets. The
          // thinner side returns only have a line of recessed fixtures.
          k.night?.canopy(0,lo-.235,j<=1?1.813:2.127,w,reach-.221,0xffdfa9,j<=1?.976:.478)
          const cnt=Math.ceil(w/.791)
          for(let i=0;i<cnt;i++){
             let x=(i+.5)*w/cnt-w*.5
             if(j<=1)for(let h=0;h<4;h++)B(x,lo-.094,.457+h*.84,w/cnt-.203,.028,.582,c.warm)
             B(x,lo-.098,1.716,.051,.07,3.395,under)
             if(j>1&&i%3===2)B(x,lo-.103,2.127,.68,.046,.538,c.warm)
          }
          for(let j=0;j<4;j++)B(0,lo-.106,.051+j*.839,w-.238,.03,.083,black)
          for(let j=0;j<7;j++)B((j-3)*(w/7),hi+.093,1.792,.07,.115,3.341,alloy)
       }
       function blade(x){
          G(x,0,0,0,()=>{
             B(0,20.871,1.279,.966,27.635,2.926,c.blade)
             B(0,34.728,1.437,1.391,.228,3.276,0xa4a9af)
             R(0,34.556,2.942,0,34.871,2.942,.679,0xc6c8c9,14)
             R(0,7.063,2.726,0,34.537,2.726,.503,c.blade,14)
             for(let s of S){
                G(s*.497,0,1.439,s*H,()=>{
                   for(let i=0;i<9;i++){
                      const y=32.737-i*2.051-(i>4?1.317:0)
                      glyph(0,y,.015,1.676,1.969,i)
                   }
                   glyph(0,12.616,.014,2.369,1.359,9)
                   for(let t of S)for(let i=0;i<3;i++){
                      const u=t*(.973+.139*i)
                      B(u,20.833,.037,.073,27.486,.127,i===0?alloy:0x4b4e5e)
                      if(i===1)B(u,20.862,.119,.021,27.384,.036,c.solidBlue)
                   }
                })
                if(fine){
                   B(s*.246,20.87,3.178,.048,27.491,.056,0x4e5359)
                   B(s*.391,20.87,3.051,.057,27.442,.074,alloy)
                }
             }
          })
       }
       G(0,0,AV,0,()=>{
          G((12.478+ST)*.5,0,0,0,()=>canopy(ST-12.478,0))
          for(let x of [13.713,29.339])blade(x)
          G(12.451,0,reach*.5,-H,()=>{
             script(0,6.304,.015,3.201,.973,'radio')
             script(0,5.357,.015,2.971,.873,'city')
             glyph(0,4.316,.019,3.03,.565,9)
             for(let h of neon)for(let j=-1;j<=1;j++)B(0,h+j*.077,.021,reach,.042,.054,c.solidBlue)
          })
       })
       const panels=[[AV,73.947],[72.808,59.817],[58.736,44.957],[43.803,30.27]]
       panels.forEach(([d,q],j)=>G(ST,0,(d+q)*.5,H,()=>canopy(d-q,j+1)))
       const N=fine?21:9
       const sweep=(r,y)=>each(N+1,i=>[ST+r*sin(i*H/N),y,AV+r*cos(i*H/N)])
       strip(sweep(reach,hi),sweep(reach,lo),c.blade)
       strip(sweep(reach,hi+.024),sweep(.008,hi+.024),alloy)
       strip(sweep(.007,lo-.045),sweep(reach,lo-.045),under)
       if(fine)k.night?.light(ST+1.581,lo-.206,AV+1.581,0xffd294,.486,'canopy')
       for(let h of neon)for(let j=-1;j<=1;j++)mould(sweep(reach+.032,h+.077*j),.019,c.solidBlue,6)
       const banner=(base,w,h,top,bot)=>{
          const p=[],uv=[],idx=[]
          for(let i=0;i<=N;i++){
             const t=i/N,a=t*H
             const x=ST+(reach+.023)*sin(a),d=AV+(reach+.023)*cos(a)
             p.push(x,base,d,x,base+h,d);uv.push(t,1-bot/512,t,1-top/512)
             const b=i*2
             if(i)idx.push(b-2,b,b+1,b+1,b-1,b-2)
          }
          k.add(mesh(p,idx,uv),c.script)
       }
       banner(5.067,5.10,1.64,161,374)
       banner(4.088,5.11,.473,381,443)
    }
    function overspill(){
       // Interior cores close the thin transparent window strips in the sun pass.
       // They are enclosed by every exterior face and clear the foyer.
       B(-145.84,63.791,-85.134,33.868,62.691,49.896,0x596168)
       B(-144.829,104.08,-85.15,31.693,17.972,44.701,0x555d64)
       B(-145.141,118.389,-85.139,28.74,10.197,41.184,0x555d64)
    }
    function tower(){
       overspill()
       arch(-145.839,-85.1,34.66,50.41,32.41,95.13,16)
       arch(-144.8,-85.1,32.251,45.34,95.13,113.391,5)
       arch(-145.13,-85.14,29.49,41.76,113.392,123.735,2)
       penthouse(k,lod,-145.871,123.735,-85.051,14.411,17.868)
    }
    function curtain(x,y,z,w,h,n,r,seed,trim=true){
       const l=w/n,v=seed/6,u=seed/4
       plane(x,y,z,w,h,m.profile,u,v,u+n/4,v+r/6)
       if(!trim)return
       for(let i=0;i<=n;i++){
          const t=x+(i-.5*n)*l,base=i%4===1
          B(t,y+.027,z+.048,base?.412:.279,h+.186,.258,c.wall)
          if(fine&&base){
             B(t,y+.5*h-.647,z+.218,.271,1.119,.161,c.aging)
             B(t,y+.5*h+.133,z+.143,.583,.128,.411,pale)
          }
       }
       B(x,y+h*.5+.122,z+.08,w+.38,.234,.269,c.wall)
       B(x,y-h*.5-.112,z+.043,w+.363,.218,.258,c.aging)
    }
    function baseMass(){
       // The two exterior wings are open shells. The rear of the foyer and
       // the upper auditorium meet under the old office tower's first step.
       B(.054,31.958,69.271,60.799,.485,37.605,c.aging)
       B(.055,28.799,68.996,60.686,6.749,37.893,c.wall)
       B(.029,32.047,50.096,52.459,6.285,1.032,c.wall)
       B(.065,15.639,-20.123,60.603,31.843,.487,c.wall)
       B(-.046,15.481,-15.231,58.674,31.614,9.291,c.wall)
       B(.018,31.834,15.081,60.698,.373,70.269,c.aging)
       B(0,34.643,14.993,49.491,.697,70.265,c.wall)
       for(let s of S){
          B(s*24.513,33.121,15.106,.586,3.141,70.017,c.wall)
          for(let j=0;j<5;j++){
             const d=44.263-j*12.63
             B(s*24.879,33.113,d,.478,2.807,3.673,alloy)
             if(fine)for(let v=-4;v<=4;v++)B(s*25.137,33.011,d+v*.365,.249,2.826,.131,pale)
          }
       }
       B(-.044,33.24,-19.914,48.663,3.366,.403,c.wall)
       B(0,28.04,49.885,49.267,6.972,.817,c.wall)
       G(0,0,AV,0,()=>{
          B(.01,15.91,-.423,60.623,22.429,.76,c.wall)
          curtain(.058,17.872,.041,59.692,21.867,22,6,9)
          B(.046,30.296,-.382,60.721,3.581,.976,c.wall)
          B(.03,31.906,.057,60.91,.237,.397,c.aging)
          for(let j=-10;j<11;j++){
             B(j*2.713,29.986,.072,1.57,2.261,.23,glass)
             if(fine)for(let i=-2;i<3;i++)P(j*2.713+i*.293,29.961,.206,.073,2.267,black)
          }
       })
    }
    function flutes(x,z,w,h,n){
       const l=w/n
       for(let i=0;i<n;i++){
          const a=x+l*(i+.5)-w*.5,L=l*.529
          B(a,7.322+h*.5,z,L,h,.305,0x30333b)
          if(!fine)continue
          for(let j=-3;j<=3;j++)B(a+j*L/7,7.213+h*.5,z+.179,.039,h,.063,0x625e5a)
          for(let j=0;j<3;j++){
             const dx=(j-1)*L*.325
             for(let r=0;r<6;r++){
                let y=8.047+r*1.615+(j%2)*.791
                B(a+dx,y,z+.189,L*.253,1.365,.049,0x161c1d)
                beam(a+dx-L*.137,y+.591,a+dx,y+.849,z+.235,.051,.041,alloy)
                beam(a+dx+L*.137,y+.591,a+dx,y+.849,z+.235,.051,.041,alloy)
             }
          }
          B(a,23.28,z+.08,L+.048,2.144,.256,glass)
          for(let j=0;j<3;j++)B(a+(j-1)*.427,23.274,z+.22,.053,2.106,.12,alloy)
          B(a,24.806,z+.069,L+.018,.753,.168,0x515456)
       }
    }
    function south(){
       G(ST,0,0,H,()=>{
          B(-33.842,16.023,-.337,108.284,23.707,.519,c.wall)
          B(-33.763,29.582,-.253,108.236,4.236,.656,c.wall)
          B(-33.923,31.776,.051,108.18,.357,.361,c.aging)
          curtain(-82.343,16.76,.023,10.378,19.806,4,5,13)
          curtain(-56.269,24.569,.016,41.733,5.803,15,2,6)
          flutes(-22.896,.018,24.522,18.957,5)
          curtain(4.795,15.802,.029,29.472,23.479,11,6,4)
          for(let j=0;j<3;j++)if(fine)k.phases(function enamel(){medallion(-68.615+j*11.334,14.027,j)})
          else R(-68.615+j*11.334,14.027,.028,-68.615+j*11.334,14.027,.211,2.738,bronze,24)
       })
    }
    function north(){
       G(END,0,0,-H,()=>{
          B(33.856,16.096,-.363,108.312,23.628,.519,c.wall)
          B(33.748,29.581,-.196,108.147,4.172,.631,c.wall)
          B(33.927,31.77,.028,108.053,.311,.416,c.aging)
          curtain(69.132,17.399,.057,37.097,21.812,14,6,7)
          curtain(20.971,24.044,.023,58.439,6.196,19,2,9)
          curtain(-14.251,15.932,.031,11.514,23.605,4,6,11)
          flutes(36.91,.041,23.119,14.074,5)
          B(33.849,2.037,-.386,108.212,5.159,.711,c.granite)
          for(let j=0;j<9;j++){
             const x=j*11.382-12.267
             B(x,2.319,.052,4.038,4.217,.336,0x353d41)
             if(fine){
                for(let t=-3;t<=3;t++)B(x+t*.56,2.231,.24,.033,4.016,.06,alloy)
                B(x,4.641,.688,4.919,.156,1.511,bronze)
                B(x,4.544,1.357,4.783,.049,.079,c.warm)
                for(let s of S){
                   B(x+s*.243,1.211,.316,.051,.861,.126,alloy)
                   B(x+s*2.441,1.813,.047,.53,1.092,.076,black)
                }
             }
          }
       })
    }
    function medallion(x,y,j){
       G(x,y,.043,0,()=>{
          const copper=0x985c39,enamel=[0x303c8f,0x9b4941,0x4e9f9d][j],steel=0xc3bfbc
          ring(0,0,.147,2.562,.162,0x51443a,56)
          for(let [r,q,mat] of [[2.372,.057,copper],[2.442,.041,brass],[2.599,.034,alloy],[2.721,.031,copper]]){
             ring(0,0,.253,r,q,mat,64)
          }
          for(let t=0;t<80;t++){
             const arc=t*PI/40
             if(t%10===0)B(2.54*cos(arc),2.54*sin(arc),.339,.549,.284,.116,brass,0,0,arc)
             else B(2.563*cos(arc),2.563*sin(arc),.309,.151,.113,.067,t%2?steel:silver,0,0,arc)
          }
          const head=(x,y,r)=>{O(x,y,.319,r*.79,r,r*.497,steel);O(x,y+r*.63,.347,r*.881,r*.571,r*.511,brass)}
          function limb(points,c,r=.082,z=.246){
             const a=points.map(([u,v])=>[u,v,z])
             mould(a,r,c,8)
             for(let [x,y] of points.slice(1,-1))O(x,y,z,r,r,r,c)
          }
          if(j===0){
             head(-.836,1.199,.297);head(.227,.926,.268)
             limb([[-1.351,-1.128],[-.367,.057],[-.836,.977]],steel,.173)
             limb([[-.393,.117],[.412,-.097],[1.321,-1.409]],steel,.134)
             limb([[-1.49,-.196],[-1.725,.847],[-.653,.94],[.526,1.288]],steel,.092)
             limb([[-1.271,-1.324],[.522,-.24],[.266,.651]],silver,.144,.336)
             limb([[.543,-.147],[1.485,-.332],[1.038,-1.351]],silver,.126,.331)
             limb([[.239,.659],[.816,.467],[1.105,1.112]],silver,.112,.334)
             R(1.163,1.123,.21,1.163,1.123,.433,.401,brass,18)
             const ribbon=each(19,i=>[-1.556+3.237*sin(i*.1013),-.82+2.577*(i/18)**2-.22*sin(i*.223)+.562*(1-i/18),.514])
             strip(ribbon,ribbon.map(([u,v,z],i)=>[u+.23*i/18,v-.419*sin(i*.152),z-.02]),enamel)
             mould(ribbon,.022,brass)
          }else if(j===1){
             for(let s of S){
                head(s*.662,.995,.426)
                limb([[s*.68,1.703],[s*1.116,1.592],[s*1.243,1.12],[s*.764,.571]],copper,.103)
                limb([[s*.651,.633],[s*1.051,-.708],[s*.647,-1.757]],steel,.196)
                limb([[s*1.734,1.049],[s*1.536,-.538],[s*.536,-1.21]],brass,.101)
                O(s*.616,1.084,.559,.091,.058,.019,black)
             }
             R(0,-2.016,.333,0,1.949,.333,.077,brass)
             sheet([[-.347,-1.836],[-.442,.721],[0,1.496],[.476,.694],[.381,-1.794],[0,-2.031]],.432,enamel)
             for(let s of S)limb([[0,.612],[s*.417,.76],[s*.147,1.317],[0,1.46]],brass,.052,.571)
          }else{
             head(-.893,.102,.328);head(.637,1.235,.295)
             limb([[.863,-1.516],[-.566,-.885],[-.794,-.153]],steel,.189)
             limb([[-1.481,.81],[-1.478,-.192],[-.748,-.22],[-.146,.095]],silver,.081)
             limb([[.587,1.013],[.389,.535],[.946,.259]],steel,.129)
             limb([[.481,.779],[-.16,.336],[-1.319,1.283]],silver,.079)
             for(let t=-2;t<3;t++)B(-.381+.124*t,-.016,.473,.069,.594+.123*t,.103,brass,0,0,-.284)
             const train=each(19,i=>[-.327+i*.118,1.161-.104*i-.674*sin(i*.191),.46])
             strip(train,train.map(([x,y,z],i)=>[x-.393*sin(i*.183),y-.754*sin(i*.176),z-.019]),enamel)
             mould(train,.034,brass)
          }
       })
    }
    function relief(x,y,z,n,mul=1,mat=brass){
       const count=n%2?4:3
       for(let i=0;i<count;i++){
          const u=x+(i-(count-1)*.5)*mul*.189,w=mul*.194
          R(u+w*.191,y+w*.091,z,u+w*.269,y+w*.091,z+.044,.257*w,mat,6)
          const stroke=(a,b,t,h,r=.119)=>beam(u+a*w,y+b*w,u+t*w,y+h*w,z+.044,r*w,.049,mat)
          stroke(.251,-.188,-.119,-.824,.327)
          stroke(-.149,-.714,-.756,-1.277,.22)
          stroke(-.102,-.743,.118,-1.347,.191)
          stroke(.191,-.364,-.497,-.281)
          stroke(-.463,-.32,-.771,n%2?.146:-.423)
          stroke(.263,-.357,.788,n%2?.406:-.461)
       }
       B(x,y-.271*mul,z+.021,1.052*mul,.031,.049,mat)
    }
    function pair(x,z,w,open){
       const nickel=0xb59a64
       B(x,2.551,z,w+.017,.133,.265,nickel)
       for(let s of S){
          const v=x+s*w*.5
          B(v,1.244,z,.128,2.496,.284,brass)
          if(!fine){
             B(x+s*w*.245,1.238,z-.041,w*.483,2.431,.074,glass)
             continue
          }
          G(v-s*.089,0,z-.024,open?-s*H:0,()=>{
             const half=w*.496-.117,u=-s*half*.5
             B(u,.167,0,half,.294,.087,nickel)
             B(u,2.38,.002,half,.12,.084,nickel)
             for(let a of S)B(u+a*(half*.5-.039),1.329,0,.078,2.054,.086,nickel)
             B(u,1.006,.003,half-.144,.068,.089,brass)
             P(u,1.323,.009,half-.141,2.048,open?m.shopGlass:glass)
             if(!open)P(u,1.323,.022,half-.143,2.01,m.shopGlass)
             for(let side of S){
                const L=u-s*.312
                B(L,1.16,side*.134,.027,.427,.036,brass)
                for(let r of S)B(L,1.16+r*.192,side*.083,.038,.028,.109,brass)
             }
          })
       }
    }
    function hallGate(x0,x1,ports){
       const w=x1-x0,xc=(x0+x1)*.5
       B(xc,3.576,-.317,w,2.018,.614,c.granite)
       B(xc,2.617,.028,w-.029,.077,.094,brass)
       let edge=x0
       for(let [j,x] of ports.entries()){
          const a=x-1.247,d=a-edge
          if(d>.03)B((edge+a)*.5,1.108,-.222,d,3.043,.397,c.granite)
          pair(x,.019,2.434,true)
          if(fine){
             relief(x,3.186,.024,j+1,1.066)
             for(let s of S){
                B(x+s*1.271,1.25,.022,.067,2.495,.191,brass)
                B(x+s*1.342,1.27,.016,.049,2.547,.194,alloy)
             }
             B(x,.009,.267,2.392,.019,.422,0x3d2b27)
             for(let i=0;i<13;i++)B(x+(i-6)*.16,.021,.268,.056,.008,.401,0xbd593b)
          }
          edge=x+1.247
       }
       if(edge<x1)B((x1+edge)*.5,1.101,-.214,x1-edge,3.036,.397,c.granite)
       B(xc,-.093,.148,w-.101,.187,.356,c.granite)
       B(xc,-.149,.744,w-.132,.171,.849,c.aging)
       if(fine)for(let i=0;i<ports.length-1;i++){
          const u=(ports[i+1]+ports[i])*.5
          B(u,1.519,.021,.682,1.223,.211,brass)
          poster(u,1.513,.133,.572,1.117,i+1)
       }
    }
    function playbill(x,y,z,w,i){
       const h=2.52
       B(x,y,z,w+.082,h+.114,.199,0x453523)
       for(let s of S){
          B(x+s*(w*.5-.011),y,z+.114,.036,h+.048,.093,brass)
          B(x,y+s*h*.5,z+.113,w,.036,.089,brass)
       }
       poster(x,y,z+.109,w-.043,h-.042,i)
       if(!fine)return
       P(x,y,z+.178,w-.076,h-.073,m.shopGlass)
       B(x,y+1.486,z+.069,w+.062,.249,.193,brass)
       for(let j=-2;j<=2;j++)ring(x+j*.233,y+1.489,z+.21,.092,.013,bronze,9)
       B(x,y+1.311,z+.167,w-.061,.041,.051,c.warm)
    }
    function entries(){
       G(0,0,AV,0,()=>{
          hallGate(17.738,29.007,WEST)
          B(29.721,2.254,-.432,1.403,5.128,.803,c.granite)
          B(15.172,2.361,-.511,5.131,5.504,.979,c.granite)
          playbill(16.275,1.603,.044,1.264,2)
          playbill(14.479,1.603,.045,1.267,1)
       })
       G(ST,0,0,H,()=>{
          hallGate(-65.444,-50.967,[...PORT].reverse().map(x=>-x))
          B(-76.719,2.432,-.556,22.531,5.509,.947,c.granite)
          B(-15.45,2.325,-.423,71.004,5.208,.768,c.granite)
          if(fine){
             for(let j=0;j<4;j++)playbill(-69.924-2.266*j,1.742,.041,1.332,j)
             for(let j=0;j<3;j++){
                const q=-26.916+j*6.271
                for(let s of S)playbill(q+s*2.108,1.769,.078,1.438,j+(s>0?1:0))
                B(q,1.766,.033,2.992,2.642,.238,black)
                for(let i=-1;i<=1;i++)B(q+i*.71,1.779,.154,.039,2.628,.076,brass)
             }
          }
          for(let x of [-85.871,-81.457,-47.27,-43.93,-37.306,-33.657,-7.704,1.286,8.112,15.914]){
             pair(x,.107,2.669,false)
             if(fine){
                B(x,2.72,.099,2.879,.252,.326,brass)
                B(x,2.668,.321,.803,.077,.121,c.warm)
             }
          }
          if(fine)for(let x of [-49.333,-41.864,-39.619,-31.191]){
             R(x,-.087,.577,x,.963,.577,.048,brass)
             R(x,.934,.576,x,.934,.047,.034,brass)
          }
       })
    }
    function office(){
       G(0,0,AV,0,()=>{
          B(-8.883,2.703,-.427,42.961,6.468,.789,c.wall)
          B(-8.797,5.009,-.333,42.822,2.739,.472,c.wall)
          for(let i=0;i<5;i++){
             let x=-26.109+i*8.558
             if(i===2){
                for(let j=-1;j<=1;j++)pair(x+j*2.19,.025,2.042,false)
                a.art(x,3.114,.064,3.112,.883,31)
             }else{
                for(let j=-1;j<=1;j++){
                   const q=x+j*2.089
                   B(q,1.651,.042,2.073,3.549,.166,0x313339)
                   a.art(q,1.795,.139,1.988,3.104,36+j+1)
                   if(fine){
                      P(q,1.789,.163,1.989,3.133,m.shopGlass)
                      B(q,.229,.137,2.108,.387,.162,bronze)
                   }
                }
             }
             B(x,3.441,.184,6.514,.353,.426,brass)
             if(!fine)continue
             B(x,3.673,.144,6.878,.087,.322,c.aging)
             relief(x,4.799,.035,i,3.327,c.aging)
             const q=x+3.816
             R(q,3.427,.178,q,9.573,3.509,.055,silver)
             G(q,7.428,2.483,-H,()=>{
                const pts=each(18,j=>[2.773*j/17,-.138*j/17,.173*sin(j*.52)+.057*sin(j*.854)])
                strip(pts.map(([u,v,z])=>[u,2.117+v,z]),pts,0xc9c0af)
                for(let y=0;y<13;y+=2){
                   let f=y*.158
                   strip(pts.map(([u,v,z])=>[u,f+v+.146,z+.015]),pts.map(([u,v,z])=>[u,f+v,z+.015]),0xad2731)
                }
                B(.532,1.532,.153,1.081,1.102,.158,0x294059)
             })
          }
       })
    }
    function gardenSurface(){
       if(c.park)return
       const rand=k.rng(5030)
       function texture(kind){
          const map=k.tex(256,256,(g,w,h)=>{
             const {line,rect}=brush(g)
             if(kind===0){
                rect(0,0,w,h,'#9d9791')
                for(let x=0;x<4;x++)for(let y=0;y<4;y++){
                   const a=179+floor(rand()*19)
                   rect(64*x+.76,64*y+.76,62.9,62.9,'rgb('+a+','+(a-4)+','+(a-9)+')')
                }
             }else if(kind===1){
                rect(0,0,w,h,'#4e7326')
                for(let j=0;j<6;j++)rect(0,42.667*j,w,40,j%2?'#67813d':'#627c39')
             }else rect(0,0,w,h,kind===2?'#443b29':'#987146')
             for(let i=0;i<2933;i++){
                const x=rand()*w,y=rand()*h
                rect(x,y,kind===3?16:1.626,.426+rand(),i%2?'#fbf8be33':'#2a1e0b39')
             }
          })
          map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=6
          if(kind===0)map.repeat.set(.292,.287)
          if(kind===1)map.repeat.set(.143,.122)
          if(kind===2)map.repeat.set(.349,.371)
          if(kind===3)map.repeat.set(.681,1.71)
          return map
       }
       const r={}
       function coat(color,map,roughness=.861,metalness=0){
          const m=new T.MeshStandardMaterial({color,map:map??null,roughness,metalness,side:T.DoubleSide})
          m.userData.rcPark=true
          return m
       }
       c.park=r
       r.paving=coat(0xfffafa,texture(0))
       r.lawn=coat(0xcbdbb0)
       r.mulch=coat(0xf8efe4,texture(2))
       r.teak=coat(0xf4b66f,texture(3))
       r.ash=coat(0xd8d3c8)
       r.aluminum=coat(0x848889,null,.291,.46)
       r.bronze=coat(0x464032,null,.42,.51)
       r.glass=coat(0x3d5660,null,.169,.54)
       r.lawn.customProgramCacheKey=()=>'radio.fescue.1'
       r.lawn.onBeforeCompile=s=>{
          basis(c,s,1)
          s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
             vec2 pt=vRC.xz;
             float speckle=texture2D(rcStone,pt*.721).x;
             float weave=texture2D(rcStone,pt*vec2(.53,.094)).z;
             float tuft=texture2D(rcStone,pt*vec2(.129,.092)).y;
             float strata=.067*cos(pt.y*3.273+.019*pt.x);
             vec3 mown=mix(vec3(.080,.157,.022),vec3(.178,.289,.039),.28*tuft+.64*weave);
             float contact=smoothstep(0.,.881,min(min(pt.x+8.881,3.937-pt.x),31.2-pt.y));
             diffuseColor.rgb=mown*(.798+.669*speckle+strata)*(.616+.384*contact);
          `)
       }
       r.glass.onBeforeCompile=s=>{
          s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
             vec3 d=normalize(vViewPosition);
             vec3 q=inverseTransformDirection(reflect(-d,normal),viewMatrix);
             vec2 uv=vec2(atan(q.z,q.x)*13.,q.y*19.);
             vec2 u=fract(uv);
             float edge=pow(1.-clamp(dot(normal,d),0.,1.),3.);
             float pane=step(.171,u.x)*step(.162,u.y);
             vec3 city=mix(vec3(.166,.136,.088),vec3(.036,.052,.069),pane);
             city=mix(city,vec3(.278,.404,.559),smoothstep(.543,.599,q.y));
             outgoingLight=.456*outgoingLight+city*(.746+.443*edge);
             #include <opaque_fragment>`)
       }
       r.fern=coat(0x536c32)
       r.glow=new T.MeshBasicMaterial({color:0xffd98f})
       r.glow.userData.noShadow=true;r.glow.userData.rcPark=true
    }
    function gardenDeck(){
       const r=c.park
       B(0,-.081,13.694,32.766,.162,66.904,r.paving)
       B(0,-.315,48.099,32.551,.646,3.591,r.ash)
       B(0,1.452,46.827,32.512,3.376,.335,r.glass)
       B(0,3.318,48.057,32.781,.43,3.089,r.ash)
       B(0,1.567,49.553,32.759,3.238,.241,r.glass)
       for(let s of S){
          B(s*16.439,.217,13.584,.394,.951,66.559,r.ash)
          B(s*16.441,.699,13.586,.421,.117,66.616,r.aluminum)
          B(s*16.443,.996,13.57,.043,.041,66.594,r.bronze)
          B(0,.498,s>0?46.664:-19.714,32.774,.98,.262,r.ash)
          B(s*16.437,1.467,48.152,.18,3.473,2.884,r.ash)
       }
       const front=each(21,i=>{const x=-8.903+12.855*i/20;return [x,.027,terraceTop(x)]})
       strip(front.map(([x])=>[x,.027,31.181]),front,r.lawn,12.855,18.442)
       if(fine)for(let i=0;i<terraceRows.length;i++){
          const d=31.272+.875*(i+.5),y=terraceRows[i]
          B(-2.4885,y-.111,d,12.701,.222,.871,r.ash)
          B(-2.4885,y-.027,d,12.519,.073,.843,r.teak)
          for(let j=0;j<7;j++)B(-2.489,y+.015,d+(j-3)*.124,12.296,.031,.109,r.teak)
          B(-2.449,y-.073,d-.443,11.977,.037,.014,r.glow)
       }
       for(let x of windows){
          B(x,.319,-9.383,5.939,.643,9.279,r.ash)
          B(x,.711,-9.383,5.697,.187,8.989,r.aluminum)
          for(let s of S){
             B(x+s*1.287,1.058,-9.381,2.761,.128,8.558,r.glass,0,0,-s*.241)
             if(fine)for(let j=0;j<8;j++)B(x+s*1.29,1.163,-9.38+1.202*(j-3.5),2.757,.124,.068,r.aluminum,0,0,-s*.241)
          }
          B(x,1.445,-9.381,.179,.198,8.733,r.aluminum)
       }
       for(let [x,u,d,z] of gardenBands){
          B((x+u)*.5,.068,(d+z)*.5,u-x,.126,z-d,r.mulch)
          if(fine)for(let s of S){
             B(s<0?x:u,.083,(d+z)*.5,.057,.158,z-d+.044,r.bronze)
             B((x+u)*.5,.083,s<0?d:z,u-x,.147,.047,r.aluminum)
          }
       }
       if(!fine)return
       for(let j=0;j<=26;j++)B(j*1.238-16.094,1.618,46.569,.058,3.166,.124,r.aluminum)
       B(0,2.679,46.567,32.415,.071,.109,r.ash)
       for(let j=0;j<31;j++)for(let s of S)B(s*16.412,.863,2.199*j-19.43,.043,.396,.041,r.aluminum)
       // Decorative lift entrance on the west garden terrace.
       B(-10.812,1.729,45.799,4.896,3.568,1.517,r.ash)
       B(-10.812,1.385,44.957,2.866,2.838,.28,r.bronze)
       B(-10.812,3.371,45.04,5.53,.27,3.064,r.aluminum)
       for(let s of S){
          B(-10.812+s*.639,1.301,44.79,1.254,2.553,.148,r.aluminum)
          B(-10.812+s*1.549,1.481,44.917,.083,2.822,.292,r.glow)
       }
       B(-10.812,2.866,44.79,.761,.203,.082,r.bronze)
       B(-10.815,2.866,44.741,.07,.114,.037,r.glow)
       B(-9.002,1.117,44.951,.129,.31,.246,r.bronze)
       R(-9,1.157,44.781,-9,1.157,44.835,.039,r.glow,9)
    }
    function gardenFurniture(){
       const r=c.park
       for(let x of [-12.544,-5.103])for(let d of [6.946,12.368]){
          B(x,1.796,d,.146,3.594,.147,r.aluminum)
          B(x,.089,d,.394,.177,.415,r.bronze)
       }
       for(let d of [6.946,12.368])B(-8.826,3.621,d,7.702,.237,.243,r.aluminum)
       for(let x of [-12.544,-5.103])B(x,3.647,9.661,.254,.231,5.864,r.ash)
       for(let j=0;j<32;j++)B(-12.477+j*.235,3.563,9.627,.089,.227,5.343,r.teak)
       for(let [x,z] of cafe){
          B(x,.727,z,1.264,.089,.777,r.teak)
          for(let i=-2;i<=2;i++)B(x,.804,z+i*.146,1.278,.066,.138,r.teak)
          for(let s of S)for(let u of S)B(x+.508*s,.353,z+.279*u,.051,.709,.051,r.bronze)
          for(let s of S)for(let u of S){
             G(x+.331*s,0,z+.793*u,u>0?0:PI,()=>{
                B(0,.459,0,.543,.097,.539,r.teak)
                for(let j=0;j<4;j++){
                   B(0,.566+j*.096,.257+.018*j,.553,.067,.036,r.teak,0,.166)
                   B(0,.514,-.186+j*.112,.523,.012,.104,r.ash)
                }
                for(let t of S){
                   B(.237*t,.231,-.199,.042,.474,.041,r.aluminum)
                   B(.237*t,.462,.23,.047,.918,.048,r.teak,0,.116)
                   B(.247*t,.659,-.018,.044,.068,.518,r.teak)
                   B(.248*t,.583,-.198,.037,.146,.04,r.bronze)
                }
             })
          }
          R(x,.842,z,x,.958,z,.073,r.ash)
          R(x,.927,z,x,1.088,z,.036,r.glass)
       }
       for(let [x,d] of ringSeats){
          R(x,.011,d,x,.315,d,.971,r.bronze,20)
          R(x,.327,d,x,.393,d,1.402,r.bronze,24)
          for(let j=0;j<36;j++){
             const a=j*PI/18
             B(x+1.04*sin(a),.446,d+1.04*cos(a),.149,.124,.551,r.teak,a)
          }
          R(x,.401,d,x,.539,d,.782,r.mulch,16)
       }
       for(let z of [13.141,13.367])B(-8.821,.427,z,7.183,.16,.204,r.teak)
       B(-8.821,.196,13.239,6.979,.324,.34,r.bronze)
       B(9.193,.212,21.814,.546,.424,4.286,r.ash)
       B(9.147,.456,21.814,.461,.14,4.256,r.teak)
       for(let i=0;i<7;i++){
          const z=16.116+i*3.944
          B(9.911,.414,z,.133,.765,.194,r.bronze)
          B(9.857,.687,z,.127,.113,.147,r.glow)
       }
    }
    function gardenTrees(){
       const r=c.park,random=k.rng(19370409),grove=[]
       for(let [x,d] of ringSeats)grove.push([x,.509,d,5.624+random()*1.136,2.141,.142,1,x])
       for(let [x,d] of [[-15,17],[-15.4,22],[-15.21,26.8],[-15.43,31.71],[-15.54,37.449],
           [13.19,15],[15.31,20.8],[13.968,24.21],[14,31.29],[11.93,39.083],[14.804,43.338],
           [-14.246,-12.352],[-14.291,-3.259],[-4.119,-8.681],[4.936,-9.642],[14.528,-12.196],[14.642,-3.781],[14.224,6.31],[14.442,-7.083],[12.774,20.784],[-15.461,34.193],[-15.447,40.829],[10.228,14.626],[-14.214,-7.446],[8.782,45.943]]){
          const t=random()
          grove.push([x,.106,d,5.217+2.271*t,1.746+.631*t,.136+.034*t,1,x*.431])
       }
       const live=fine&&k.world?.motion?.t?.planted
       if(live)k.world.motion.t.planted(grove,{name:'Radio Park'})
       else for(let [x,y,d,h,w] of grove){
          B(x,y+h*.34,d,.113,h*.715,.113,r.bronze)
          k.add(m.leafG,r.fern,M.makeScale(w*.917,h*.365,w*.977).setPosition(x,y+h*.658,d))
       }
       if(!fine||!window.CityBotanical){
          for(let [x,u,d,z] of gardenBands){
             for(let j=d+.583;j<z-.251;j+=1.534){
                k.add(m.leafG,r.fern,M.makeScale((u-x)*.437,.563,1.172).setPosition((x+u)*.5,.511,j))
             }
          }
          return
       }
       const bed=window.CityBotanical(k,{name:'Radio Park',seed:509})
       for(let i=0;i<gardenBands.length;i++){
          const [x,u,d,z]=gardenBands[i]
          const hedge=i===1||i===2
          const across=max(1,floor((u-x)/.896)),down=Math.ceil((z-d)/.819)
          for(let j=0;j<across;j++)for(let a=0;a<down;a++){
             const width=min(1.737,(u-x)/across*1.237+random()*.21)
             const X=x+(j+.504)*(u-x)/across,Z=d+(a+.5)*(z-d)/down
             const hydrangea=!hedge&&((2*a+j+i)%5<2)
             const kind=hydrangea?'hydrangea':!hedge&&a%3===1?'grass':'laurel'
             const col=hydrangea?a%2?0xf7f3d7:0xf1e8d6:0xe9cb8d
             bed.add(kind,X,.127,Z,width,hedge?.857+random()*.176:.881+random()*.481,col)
          }
       }
       bed.flush()
    }
    function foyerEnvelope(){
       const l=c.lobby
       tile(.899,C,58.968,W-E+.19,0,l.rug)
       tile(23.552,(W+AV)*.5,10.986,AV-W+.02,0,l.terrazzo)
       B(.672,20.953,C,59.98,.596,W-E+.827,l.cream)
       B(.157,5.101,W+.09,36.479,10.949,.421,l.black)
       B(0,15.148,W+.11,36.624,11.316,.387,l.red)
       B(-28.948,2.089,C,.376,4.619,W-E+.132,l.marble)
       B(-22.211,2.247,52.507,13.801,4.856,1.599,l.marble)
       B(-22.296,2.136,61.413,13.92,4.746,8.142,l.marble)
       B(-23.389,4.372,55.093,10.997,.362,5.464,l.cream)
       B(-17.969,1.872,51.822,.311,3.918,2.021,l.marble)
       B(-17.889,1.926,61.193,.316,4.431,8.153,l.marble)
       B(-17.994,4.383,55.028,.324,1.16,5.124,l.marble)
       B(-18.991,7.316,55.233,.217,5.528,6.814,l.black)
       for(let i=0;i<3;i++){
          const x=-19.674-i*3.563
          B(x,1.33,57.307,2.546,2.823,.174,l.gold)
          B(x,1.312,57.212,.056,2.704,.038,l.trim)
          for(let j=-1;j<=1;j++)for(let s of S){
             B(x+s*.638,1.511+j*.621,57.166,.406,.411,.055,l.trim)
          }
          R(x,3.041,55.238,x,4.192,55.238,.29,l.light,16)
       }
       // Close the vestibule behind the first gallery and the back curve
       // of the stair. These surfaces are visible before the house streams.
       B(24.117,2.126,E+.30,12.963,4.784,.953,l.marble)
       B(23.629,.364,E+.806,11.48,.698,.172,l.black)
       B(23.641,3.879,E+.832,11.722,.416,.237,l.trim)
       for(let j=0;j<3;j++){
          const x=20.213+3.676*j
          B(x,1.991,E+.857,2.743,2.255,.153,l.gold)
          poster(x,1.983,E+.946,1.037,2.109,j)
          for(let s of S){
             B(x+s*.844,1.999,E+.963,.527,2.08,.079,l.black)
             B(x+s*1.258,2.02,E+.975,.09,2.137,.094,l.trim)
             B(x+s*.839,1.923,E+1.012,.034,1.903,.037,l.gold)
          }
       }
       B(17.962,6.358,C,.43,3.926,W-E+.096,l.marble)
       B(18.20,12.267,C,.64,15.47,W-E+.395,l.trim)
       B(-18.239,12.773,C,.326,16.102,W-E+.212,l.marble)
       B(-12.734,1.435,62.433,6.994,2.969,5.868,l.red)
       B(-12.769,2.545,59.268,6.917,4.745,.45,l.red)
       B(-17.472,8.527,55.029,.433,.322,5.28,l.gold)
       for(let j=0;j<2;j++){
          const z=53.937+j*2.181
          B(-17.471,6.741,z,.193,2.79,2.119,l.trim)
          B(-17.369,6.703,z,.113,2.524,1.849,l.black)
          for(let s of S)B(-17.268,6.771,z+s*.791,.059,2.608,.037,l.gold)
       }
       B(18.139,3.481,C,.436,.593,10.232,l.marble)
       // Along the axis through the 50th Street vestibule the floor
       // passes beneath the rounded first-mezzanine projection.
       B(23.972,4.346,C,13.204,.478,W-E+.158,l.cream)
       for(let s of S){
          B(18.201,2.138,C+s*5.975,.521,4.507,2.673,l.marble)
          B(18.033,14.391,C+s*4.817,.472,13.983,4.922,l.red)
          B(18.049,12.099,C,.314,16.632,5.116,l.mirror)
       }
       for(let i=-1;i<=1;i++){
          const d=C+i*3.42
          R(26.183,3.176,d,26.183,4.173,d,.389,l.light,16)
          for(let j=0;j<3;j++)R(26.183,3.231+j*.382,d,26.183,3.279+j*.382,d,.417,l.gold,16)
       }
       B(23.566,3.672,(W+AV)*.5,11.352,.463,AV-W+.384,l.black)
       for(let s of S)B(23.556+s*5.472,1.756,(W+AV)*.5,.219,3.827,AV-W+.128,l.marble)
       for(let i=0;i<14;i++)for(let j=0;j<6;j++){
          const x=19.28+j*1.714,d=66.545+i*1.561
          R(x,3.375,d,x,3.436,d,.324,l.trim,8)
          R(x,3.276,d,x,3.376,d,.229,l.shade,8)
          R(x,3.221,d,x,3.279,d,.133,l.light,8)
       }
    }
    function tickets(){
       const l=c.lobby
       for(let i=0;i<4;i++){
          G(21.428,0,71.511+i*3.117,H,()=>{
             B(0,.564,-1.447,2.923,1.139,2.893,l.marble)
             B(0,3.147,-1.473,2.977,.568,3.074,l.gold)
             B(0,1.129,-.121,3.017,.145,.473,l.black)
             B(0,2.717,-.086,2.804,.366,.148,l.trim)
             B(0,1.896,-2.793,2.702,1.637,.393,l.black)
             P(0,1.917,.01,2.872,1.466,m.shopGlass)
             for(let u of [-1.42,-.837,.841,1.42])B(u,1.836,-.01,.061,1.958,.117,l.gold)
             for(let s of S)B(s*1.44,1.897,-1.531,.109,1.716,2.966,l.trim)
             B(0,1.444,-1.153,.689,.488,.09,l.black)
             B(0,1.464,-1.091,.601,.354,.048,l.mirror)
             R(0,1.143,-1.119,0,1.461,-1.119,.064,l.steel)
             a.art(0,2.736,.015,1.466,.249,10)
             for(let j=0;j<3;j++)B(0,.501+j*.138,.014,2.599,.028,.049,l.gold)
          })
          B(28.368,1.749,71.563+i*3.118,.664,3.507,2.93,l.black)
          G(28.015,0,71.547+i*3.111,-H,()=>playbill(0,1.619,0,1.216,i))
       }
       for(let i=0;i<6;i++){
          const d=70.503+2.242*i
          R(26.59,.034,d,26.59,1.059,d,.047,l.gold,7)
          R(26.59,.02,d,26.59,.097,d,.206,l.trim,12)
          O(26.59,1.089,d,.081,.087,.081,l.gold)
          if(i)B(26.59,.886,d-1.121,.041,.064,2.213,l.trim)
       }
       for(let x of [19.772,27.205]){
          B(x,1.663,W,.511,3.494,.677,l.marble)
          B(x,1.618,W,.519,2.933,.721,l.gold)
          B(x,1.666,W,.548,2.767,.729,l.marble)
       }
    }
    function doors(){
       const l=c.lobby
       B(0,2.898,E,35.729,.483,.773,l.red)
       B(0,18.33,E,35.86,5.073,.756,l.red)
       for(let j=-2;j<=2;j++){
          const x=j*7.006
          G(x,0,E,0,()=>{
             B(0,2.669,.201,3.383,.176,.516,l.gold)
             for(let s of S){
                B(1.502*s,1.301,.159,.196,2.592,.549,l.gold)
                B(1.664*s,1.303,.06,.079,2.667,.568,l.trim)
                G(1.311*s,0,.012,-s*H,()=>{
                   B(-s*.563,1.249,0,1.185,2.511,.101,l.gold)
                   B(-s*.944,1.113,s*.103,.064,.601,.098,l.trim)
                   for(let t=0;t<3;t++)B(-s*.504,.594+t*.659,.073,.411,.461,.047,l.trim)
                })
             }
             B(0,3.487,.016,3.396,.545,.618,l.marble)
          })
       }
       for(let i=0;i<4;i++){
          const x=(i-1.5)*7.006
          B(x,1.706,E,3.629,3.564,.667,l.red)
          for(let s of S){
             B(x+s*.741,1.282,E+.367,1.446,2.509,.167,l.gold)
             for(let j=0;j<3;j++){
                const y=.613+j*.674
                B(x+s*.719,y,E+.474,.571,.466,.071,l.trim)
                relief(x+s*.714,y+.068,E+.533,i+j,.437,l.gold)
             }
             B(x+s*.119,1.158,E+.511,.041,.461,.104,l.trim)
          }
          B(x,2.693,E+.381,3.188,.136,.23,l.gold)
       }
       for(let s of S)B(17.134*s,1.905,E,2.783,4.041,.692,l.marble)
       for(let s of S)for(let j=0;j<3;j++){
          const a=s*(19.618+j*3.432)
          B(a,13.44,49.984,3.488,27.614,.344,c.house.brown)
          B(a,1.427,49.706,2.829,2.929,.215,c.house.dark)
          B(a,1.352,49.584,.064,2.751,.071,c.house.gold)
       }
    }
    function service(){
       const l=c.lobby
       function desk(x,d,w,t){
          G(x,0,d,0,()=>{
             B(0,.492,0,w,.99,1.045,l.black)
             B(0,.982,0,w+.143,.079,1.172,l.trim)
             B(0,1.037,0,w+.164,.041,1.195,l.black)
             B(0,.147,-.527,w-.069,.073,.092,l.gold)
             B(0,.559,-.544,w-.26,.554,.057,l.red)
             a.art(0,.556,-.584,w*.577,.406,26)
             for(let i=0;i<t;i++){
                const u=((i+.5)/t-.5)*w
                R(u,1.061,0,u,1.367,0,.051,l.steel)
                B(u,1.433,0,.506,.291,.061,l.black)
                B(u,1.424,-.035,.464,.24,.028,l.mirror)
             }
          })
       }
       desk(3.117,64.532,7.684,3)
       desk(13.342,64.193,5.172,2)
       for(let j=0;j<2;j++){
          const x=3.113+j*10.173
          B(x,2.328,65.019,3.117,1.622,.238,l.black)
          G(x,0,64.861,PI,()=>{
             a.art(0,2.468,0,2.922,.331,26)
             a.art(0,2.011,.013,2.039,.269,27)
          })
       }
    }
    function galleries(){
       const l=c.lobby
       // Mirrored bays face the open mezzanine promenades. The relief bands
       // rise continuously from the paneling into recessed ceiling spots.
       for(let side of S){
          const d=side>0?W:E
          G(0,0,d,side<0?0:PI,()=>{
             for(let j=-2;j<=2;j++){
                const x=j*7.006
                if(j<2){
                   B(x+3.503,12.067,-.012,3.964,17.829,.383,l.red)
                   B(x+3.503,1.792,.013,3.987,3.681,.411,side>0?l.marble:l.red)
                }
                const low=3.604,high=20.616
                const open=side<0&&j===-2
                if(open)B(x,4.272,-.087,3.317,1.713,.267,l.mirror)
                const top=open?8.642:low
                B(x,(top+high)*.5,-.087,3.349,high-top,.267,l.mirror)
                if(side<0){
                   for(let t=1;t<=3;t++){
                      const y=heights[t]
                      if(open&&t===1)continue
                      B(x,y+.171,.067,3.274,.711,.278,l.gold)
                      B(x,y+1.63,.094,3.018,2.046,.118,l.black)
                      B(x,y+2.687,.082,3.042,.371,.102,l.cream)
                      for(let v=0;v<3;v++)B(x,y+.314+v*.406,.293,3.341,.039,.052,l.steel)
                      for(let s of S)B(x+s*1.246,y+.588,.277,.039,1.095,.04,l.gold)
                      if(!(t===1&&j===-2))for(let s of S)B(x+s*.962,y+1.838,.167,.134,.661,.121,l.shade)
                   }
                }else{
                   for(let v=0;v<3;v++){
                      B(x,5.275+v*5.143,.127,3.247,.404,.183,l.gold)
                      B(x,5.722+v*5.113,.153,3.142,.037,.051,l.steel)
                      B(x,7.953+v*5.091,.139,2.94,.62,.069,l.trim)
                   }
                }
                for(let s of S){
                   for(let u=0;u<3;u++){
                      const p=x+s*(1.517+u*.141)
                      B(p,12.073,.263,.083,17.314,.154,u===1?l.steel:l.gold)
                   }
                   B(x+s*1.874,12.036,.231,.139,17.21,.169,l.trim)
                }
                B(x,20.493,1.328,3.837,.211,.756,l.black)
                for(let i=-2;i<=2;i++)R(x+i*.699,20.297,1.34,x+i*.699,20.428,1.34,.123,l.light,8)
                if(side>0&&j===-1){
                   B(x,13.186,.162,1.569,5.982,.129,l.trim)
                   for(let y=0;y<3;y++)B(x,11.337+y*1.713,.231,1.249,.851,.035,l.gold)
                }
                if(side>0||j!==-2){
                   for(let s of S){
                      const u=x+s*1.017
                      G(u,0,.449,0,()=>wallLamp(4.795))
                   }
                }
             }
          })
       }
       for(let s of S){
          B(0,20.524,C+1.286*s,24.132,.278,.137,l.trim)
          B(0,20.498,C+1.411*s,24.424,.25,.049,l.gold)
       }
       for(let x of [-13.29,-4.383,.033,4.391,13.277]){
          R(x,20.473,C,x,20.616,C,.799,l.trim,26)
          R(x,20.393,C,x,20.475,C,.676,l.gold,26)
       }
       for(let side of S){
          const arc=each(22,i=>[side*(11.781+1.419*sin(i*PI/21)),20.451,C+1.415*cos(i*PI/21)])
          mould(arc,.079,l.gold)
       }
    }
    function wallLamp(y){
       const l=c.lobby
       B(0,y,-.134,.713,2.256,.164,l.trim)
       for(let j=-1;j<2;j++){
          const x=.213*j
          R(x,y-.743+.116*abs(j),0,x,y+.759-.132*abs(j),0,.097,l.light,7)
          for(let s of S)B(x,y+s*(.771-.133*abs(j)),0,.193,.119,.216,l.gold)
       }
       for(let s of S){
          B(s*.336,y,.027,.042,1.59,.184,l.gold)
          B(0,y+s*.417,.11,.648,.022,.043,l.gold)
       }
       O(0,y-.857,.068,.118,.146,.121,l.shade)
    }
    function chandelier(x){
       const l=c.lobby
       G(x,0,C,0,()=>{
          const h=11.986,r=.826,len=6.971
          R(0,h-len*.5,0,0,h+len*.5,0,r,l.light,30)
          for(let s of S){
             R(0,h+s*len*.5-.094,0,0,h+s*len*.5+.094,0,r+.117,l.trim,36)
             R(0,h+s*len*.5-.056,0,0,h+s*len*.5+.056,0,r+.135,l.gold,36)
          }
          for(let i=0;i<24;i++){
             const p=i*PI/12,x=(r+.037)*cos(p),z=(r+.037)*sin(p)
             R(x,h-len*.5-.027,z,x,h+len*.5+.018,z,.019,i%3?l.gold:l.trim,5)
             if(i%3===0)R(x,h+len*.5,z,x*.589,20.505,z*.589,.023,l.trim,6)
          }
          for(let i=-3;i<=3;i++){
             const y=h+i*.873
             R(0,y-.023,0,0,y+.023,0,r+.064,l.gold,30)
          }
          for(let [y,r,v,m] of [[8.363,.729,.164,l.trim],[8.234,.587,.143,l.gold],[7.455,.341,.121,l.gold],[7.336,.222,.115,l.trim],[6.701,.158,.56,l.shade],[20.486,.735,.269,l.trim],[20.364,.567,.113,l.gold]]){
             R(0,y-v*.5,0,0,y+v*.5,0,r,m,20)
          }
          R(0,6.927,0,0,7.304,0,.142,l.light,10)
          O(0,7.869,0,.459,.433,.449,l.light)
          for(let i=0;i<4;i++)R(0,6.493+i*.093,0,0,6.531+i*.093,0,.217,l.gold,14)
       })
    }
    function rail(line,r=.037,m=c.lobby.gold,posts=true){
       const l=c.lobby
       for(let [rise,width,mat] of [[.991,r,m],[.653,r*.56,l.steel],[.281,r*.48,l.gold]]){
          const points=line.map(([x,y,d])=>[x,y+rise,d])
          mould(points,width,mat,6)
       }
       if(posts)line.forEach(([x,y,d],j)=>{
          if(j%3&&j+1<line.length)return
          R(x,y-.042,d,x,y+.982,d,.028,l.gold,7)
          R(x,y-.072,d,x,y+.166,d,.056,l.trim,8)
       })
    }
    function grandStair(){
       const l=c.lobby
       for(let i=0;i<FLIGHT;i++){
          const y=STEP*(i+1),x=START-(i+.5)*GO
          B(x,y-.083,(R1+R2)*.5+AZ,GO+.003,.166,R2-R1,l.rug)
          B(x+GO*.5-.026,y-.017,(R1+R2)*.5+AZ,.048,.041,R2-R1+.018,l.gold)
          B(x,y-.442,(R1+R2)*.5+AZ,GO+.004,.633,R2-R1-.019,l.trim)
          for(let s of S)B(x,y-.169,(R1+R2)*.5+AZ+s*2.147,GO+.006,.381,.139,l.black)
       }
       const side=each(FLIGHT+1,j=>[START-j*GO,(j+.191)*STEP,AZ+R1-.019])
       strip(side,side.map(([x,y,d])=>[x,y-.938,d]),l.gold)
       const under=each(FLIGHT+1,j=>[START-j*GO,0,AZ+R1-.051])
       strip(side.map(([x,y,d])=>[x,y-.888,d+.071]),under,l.red)
       const at=(r,q,y)=>{
          let [x,d]=turnPoint(r,q/TURN)
          return [x,y,d]
       }
       for(let i=0;i<TURN;i++){
          const y=STEP*(i+FLIGHT+1),t=i+1
          const a=at(R1,i,y),b=at(R2,i,y),p=at(R2,t,y),q=at(R1,t,y)
          quad(a,b,p,q,l.rug,[i*.264,0,i*.264,4.424,t*.264,4.424,t*.264,0])
          quad(a,b,at(R2,i,y-STEP),at(R1,i,y-STEP),l.rug,[0,0,4.42,0,4.42,.167,0,.167])
          R(...a,...b,.017,l.gold,6)
       }
       const turn=each(TURN+1,i=>at(R1-.024,i,STEP*(FLIGHT+i)))
       strip(turn,turn.map(([x,y,d])=>[x,y-.911,d]),l.gold)
       strip(turn.map(([x,y,d])=>[x,y-.839,d]),turn.map(([x,,d])=>[x,0,d]),l.red)
       const ext=each(TURN+1,i=>at(R2+.011,i,STEP*(FLIGHT+i)))
       strip(ext,ext.map(([x,y,d])=>[x,y-.968,d]),l.trim)
       strip(ext.map(([x,y,d])=>[x,y-.95,d]),ext.map(([x,,d])=>[x,0,d]),l.red)
       strip(turn.map(([x,y,z])=>[x,y-.264,z]),ext.map(([x,y,z])=>[x,y-.262,z]),l.red)
       for(let r of [R1+.055,(R1+R2)*.5,R2-.056]){
          const approach=each(FLIGHT+1,i=>[START+.09-i*GO,(i+.446)*STEP,AZ+r])
          for(let i=1;i<=TURN;i++)approach.push(at(r,i,(i+FLIGHT+.031)*STEP))
          rail(approach)
          const z=AZ+r
          mould([[START,.051,z],[START+.26,.084,z],[START+.455,.286,z],[START+.456,.828,z],[START+.319,.989,z],[START+.074,1.062,z]],.039,l.gold,8)
       }
       const y=heights[1]
       B(-14.649,y-.477,55.011,6.524,.898,8.073,l.trim)
       tile(-14.643,55.044,6.539,8.079,y,l.rug)
       const landingFront=each(13,j=>[-11.356+.237*sin(j*PI/12),y,AZ-j*.675])
       strip(landingFront,landingFront.map(([x,y,z])=>[x,y-.871,z]),l.gold)
       rail(landingFront)
       const cantilever=each(26,i=>[14.199-1.213*sin(i*PI/25),y,E+(W-E)*i/25])
       strip(cantilever,cantilever.map(([x,y,z])=>[x,y-.809,z]),l.gold)
       for(let i=1;i<cantilever.length;i++){
          const a=cantilever[i-1],b=cantilever[i]
          quad(a,b,[18.13,y,b[2]],[18.13,y,a[2]],l.rug)
          quad([a[0],y-.808,a[2]],[b[0],y-.808,b[2]],[18.166,y-.808,b[2]],[18.166,y-.808,a[2]],l.red)
       }
       rail(cantilever)
       for(let d of [54.136,58.251,62.361])R(15.423,4.251,d,15.423,4.611,d,.397,l.shade,14)
    }
    function mural(){
       const l=c.lobby,n=36
       const path=(j,y)=>{
          const t=j/n
          return [-16.11-1.819*sin(PI*t),y,W-(W-E)*t]
       }
       for(let j=0;j<n;j++){
          const d=path(j+.5,0)[2],low=d>53.019&&d<57.011?8.599:4.344
          const U=j/n,V=(j+1)/n,base=(low-4.344)/16.421
          quad(path(j,low),path(j+1,low),path(j+1,20.765),path(j,20.765),l.mural,[U,base,V,base,V,1,U,1])
       }
       for(let s of S){
          const z=55.029+s*2.009
          B(-17.969,6.86,z,1.336,3.368,.259,l.marble)
          B(-17.491,6.849,z,.104,3.294,.266,l.gold)
       }
       B(-18.233,8.57,55.033,1.584,.164,4.22,l.trim)
       B(-18.579,6.771,55.097,.089,3.452,4.348,l.black)
       B(-18.191,6.621,55.034,.251,2.673,3.123,l.mirror)
       for(let j=-1;j<=1;j++)B(-18.018,6.684,55.039+j*1.049,.067,2.373,.044,l.gold)
       const edge=each(n+1,i=>path(i,20.583))
       mould(edge,.073,l.gold,6)
    }
    function orchestra(){
       const l=c.house,n=54,pts=[],uv=[],idx=[]
       for(let i=0;i<=n;i++){
          const d=-.691+(E+.624)*i/n,y=yard(d)
          pts.push(-29.175,y,d,29.175,y,d)
          uv.push(-29.175,d,29.175,d)
          const a=2*i
          if(i)idx.push(a-2,a,a+1,a+1,a-1,a-2)
       }
       k.add(mesh(pts,idx,uv),l.wool)
       // The cross aisle at the rear passes beneath all three promenades.
       B(0,26.123,48.209,56.352,.472,4.878,l.brown)
       for(let s of S)B(s*28.186,12.949,48.417,.352,26.941,5.568,l.dark)
       B(0,16.414,E-.103,54.911,14.173,.191,l.wall)
       B(0,4.182,E-.142,54.551,2.104,.161,l.brown)
       B(7.75,7.202,E-.181,39.453,4.415,.134,l.wall)
       B(-21.671,7.138,E-.226,12.767,4.092,.316,l.wall)
       for(let i=-3;i<=3;i++){
          const x=i*7.119
          B(x,2.868,E-.647,.681,.294,.057,l.dark)
          B(x,2.866,E-.687,.52,.115,.036,l.exit)
       }
    }
    function concertArch(i){
       const l=c.house,n=72,d=bends[i],e=bends[i+1]
       function archLine(t,du=0,dy=0){
          const z=mix(d,e,t)
          const lip=sin(PI*t)*.153
          const w=mix(widths[i]+.172,widths[i+1]-.092,t)+du
          const sill=yard(z)+4.012
          const apex=mix(rise[i]+.408,rise[i+1]-.12,t)+dy+lip
          return each(n+1,j=>{
             const a=H*sin((j/n-.5)*PI),s=sin(a),v=max(0,cos(a))
             return [w*Math.sign(s)*abs(s)**.781,sill+(apex-sill)*v**.703,z]
          })
       }
       const front=archLine(0),back=archLine(1)
       const g=[],uv=[],idx=[]
       for(let j=0;j<=8;j++){
          const curve=archLine(j/8)
          for(let u=0;u<=n;u++){
             g.push(...curve[u]);uv.push(u/n,j/8)
             if(j&&u){
                const b=j*(n+1)+u
                idx.push(b-n-2,b-n-1,b,b,b-1,b-n-2)
             }
          }
       }
       k.add(mesh(g,idx,uv),l.shell)
       const rim=archLine(0,-.281,-.559)
       strip(front,rim,l.gold)
       mould(front,.038,l.gold,5)
       mould(rim,.047,l.light,5)
       if(i===7){
          strip(back.map(([x,y,z])=>[x,26.344,z]),back,l.wall,56,3.64)
       }
       for(let side of S){
          const x=side>0?n:0
          let u=front[x][0],v=back[x][0]
          B(u,yard(d)+1.839,d,.529,4.743,.143,l.brown)
          quad(front[x],back[x],[v,yard(e)-.377,e],[u,yard(d)-.316,d],l.brown,[0,0,e-d,0,e-d,4.562,0,4.562])
          const width=hypot(v-u,e-d)
          const y=yard((d+e)*.5)
          G((u+v)*.5,y,(d+e)*.5,-side*H+atan2(v-u,e-d),()=>{
             B(0,3.936,.096,width+.019,.197,.491,l.gold)
             B(0,3.779,.163,width-.038,.183,.437,l.dark)
             B(0,3.664,.299,width-.361,.072,.213,l.light)
             B(0,3.116,.129,width-.207,.887,.217,l.wall)
             if(i<5){
                B(0,1.411,.152,width*.604,2.593,.301,l.dark)
                for(let j=-3;j<=3;j++){
                   B(j*width*.071,1.446,.361,.029,2.446,.127,l.gold)
                }
                B(0,2.849,.278,.431,.141,.047,l.exit)
             }else{
                B(0,1.56,.168,width-.56,2.996,.283,l.wall)
                for(let s of S)B(s*1.201,1.271,.411,2.241,2.623,.153,l.brown)
                B(0,2.821,.469,.583,.177,.047,l.exit)
             }
             for(let j=-1;j<=1;j++){
                const v=width*.153*j
                B(v,4.127,.376,.214,.183,.479,l.dark)
                R(v,4.173,.541,v,4.235,.816,.118,l.ebony,8)
                R(v,4.236,.802,v,4.241,.837,.087,l.gold,8)
             }
          })
       }
    }
    function greatStage(){
       const l=c.house
       const stage=-2.242,w=16.321
       B(0,10.681,-1.071,35.403,31.561,.461,l.dark)
       const edge=each(63,i=>{
          const x=-w+2*w*i/62
          return [x,stage,apron(x)]
       })
       strip(edge,edge.map(([x,y,z])=>[x,y,-1.031]),l.ebony)
       strip(edge,edge.map(([x,y,z])=>[x,-4.082,z]),l.dark)
       mould(edge,.027,l.gold,6)
       mould(edge.map(([x,y,z])=>[x,y-.093,z+.009]),.03,l.brown)
       for(let i=1;i<62;i+=2){
          const [x,y,d]=edge[i]
          B(x,y+.113,d-.147,.361,.223,.189,l.dark,.0161*x)
          B(x,y+.165,d-.041,.246,.034,.023,l.gold,.0161*x)
       }
       const y=stage+.016
       for(let r of [3.821,4.17]){
          const points=each(31,i=>[r*cos(i*PI/30),y,.192+r*.773*sin(i*PI/30)])
          mould(points,.027,l.brown,5)
       }
       for(let s of S){
          B(s*16.449,6.069,.039,1.042,18.388,1.179,l.dark)
          B(s*15.607,6.321,-.047,.717,17.699,.419,l.gold)
          for(let i=-2;i<=2;i++)B(s*(15.559+i*.132),6.858,.292,.08,16.955,.307,l.brown)
          G(s*13.898,-3.311,3.318,-s*.589,()=>{
             B(0,.39,0,2.478,.681,1.61,l.ebony)
             B(0,.985,.212,2.228,.783,1.179,l.brown)
             B(0,1.584,.149,2.447,.526,.938,l.dark)
             for(let j=0;j<3;j++){
                B(0,1.192+j*.129,.789-j*.113,1.718,.078,.251,l.gold)
                for(let i=0;i<23;i++)B((i-11)*.067,1.244+j*.129,.913-j*.112,.056,.044,.113,l.light)
             }
             B(0,.717,1.208,1.546,.207,.484,l.brown)
             for(let s of S)B(s*.629,.436,1.221,.089,.643,.137,l.dark)
          })
       }
       for(let i=-3;i<=3;i++){
          const x=i*4.33
          const line=each(27,j=>[x+4.76*(j/26-.5),13.456-1.413*sin(j*PI/26)-.066*i*i,1.317+.278*cos(j*1.931)])
          strip(line.map(([x,,z])=>[x,16.482,z-.323]),line,l.silk)
          mould(line,.048,l.gold,5)
       }
       const plate=each(45,i=>{const a=(i/44-.5)*PI;return [16.498*sin(a),3.319+12.994*cos(a)**.659,1.027]})
       strip(plate.map(([x,,d])=>[x,17.936,d]),plate,l.dark)
       mould(plate,.096,l.gold,6)
       for(let j=0;j<4;j++){
          B(0,14.551+j*.227,1.736,22.016,.062,.052,l.dark)
       }
       for(let j=-6;j<=6;j++){
          B(j*1.449,14.713,1.786,.136,.917,.217,l.ebony)
          B(j*1.449,14.065,1.942,.537,.499,.541,l.dark,0,-.412)
          R(j*1.449,14.021,2.059,j*1.449,13.837,2.392,.204,l.gold,8)
       }
       for(let s of S){
          for(let j=0;j<8;j++){
             B(s*12.744,12.751-j*.404,2.028+j*j*.013,.933,.391,.94,l.dark,-s*.182,-j*.044)
             B(s*12.744,12.738-j*.401,2.542+j*j*.013,.874,.304,.087,l.ebony,-s*.182,-j*.044)
          }
          R(s*12.722,12.861,2.041,s*12.722,15.828,2.158,.036,l.dark)
       }
    }
    function curtainPleats(side){
          const l=c.house,stage=-2.242
          const g=[],idx=[],uv=[],n=194
          for(let v=0;v<=21;v++)for(let i=0;i<=n;i++){
             const t=i/n,f=v/21,x=15.84*t*side
             const wave=.091*sin(2.767*i+.39*f)+.175*sin(1.061*i+sin(t*9)*f)+.043*sin(.512*i)
             const d=.596+wave+.221*sin(9*t*f)
             g.push(x,stage+.09+17.101*f+.048*abs(wave),d)
             uv.push(x,f*16)
             if(i&&v){
                const k=v*(n+1)+i;idx.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
             }
          }
          k.add(mesh(g,idx,uv),l.silk)
    }
    function aisleLights(){
       const l=c.house
       for(let t of [0,1])for(let x of AISLE)for(let s of S){
          const a=s*x
          for(let i=0;i<(t?boxes:rows);i+=3){
             const d=seatDepth(a,i,t)
             if(!t&&d<(x>13?10.66:5.49))continue
             const y=t?boxFloor(d,a,t):yard(d)
             for(let edge of S){
                const X=a+edge*.604
                B(X,y+.246,d,.048,.324,.207,l.dark,.01267*a)
                B(X-edge*.045,y+.226,d,.031,.117,.132,l.gold,.01267*a)
                B(X-edge*.069,y+.236,d,.026,.038,.074,l.light,.01267*a)
             }
          }
       }
    }
    function mezzanine(t){
       const l=c.house,base=heights[t],n=45
       const z=tiers[t],frontY=base-boxes*.17
       const curve=(d,h)=>each(n+1,j=>{
          const x=-27.391+54.782*j/n
          return [x,h,d-rank(x)]
       })
       for(let i=0;i<=boxes;i++){
          const d=z+(i===0?0:i*TREAD+.381),y=frontY+.17*i
          const front=curve(d,y),back=i===boxes?front.map(([x])=>[x,y,E-.261]):curve(z+(i+1)*TREAD+.381,y)
          strip(back,front,l.wool,54.742,i===boxes?6.171:TREAD)
          if(i){
             strip(front,curve(d,y-.171),l.brown)
             mould(front,.018,l.gold,4)
          }
       }
       const rim=curve(z,frontY+.947),sill=curve(z,frontY-.438)
       strip(rim,sill,l.brown)
       strip(curve(z-.043,frontY+.539),curve(z-.043,frontY-.283),l.dark)
       mould(rim,.072,l.gold,5)
       mould(curve(z-.063,frontY+.573),.026,l.light,5)
       mould(sill,.041,l.gold,5)
       strip(sill,sill.map(([x])=>[x,base-.482,E-.289]),l.ceiling)
       for(let s of S){
          const x=27.253*s,d=z-rank(x)
          B(x,base-1.071,(d+E)*.5,.266,3.632,E-d,l.brown)
          B(x,base+.193,(d+E)*.5,.242,1.446,E-d,l.gold)
       }
       for(let i=-5;i<=5;i++){
          const x=i*4.797,d=z-rank(x)+.628
          B(x,frontY-.355,d,2.439,.162,.501,l.dark,.01266*x)
          B(x,frontY-.451,d,2.056,.071,.316,l.light,.01266*x)
          if(i%2===0){
             const v=(E+d)*.5
             B(x,base-1.844,v,.493,.118,1.628,l.dark)
             B(x,base-1.944,v,.316,.081,1.423,l.light)
          }
       }
       for(let i=-3;i<=3;i++){
          const x=7.041*i
          if(t===1&&i===-2){
             for(let s of S)B(x+s*1.421,base+1.325,E-.517,.167,2.742,.304,l.gold)
             B(x,base+2.838,E-.417,3.012,.162,.346,l.gold)
          }else{
             B(x,base+1.311,E-.423,2.961,2.682,.216,l.dark)
             for(let s of S){
                B(x+s*.657,base+1.266,E-.563,1.259,2.513,.096,l.brown)
                B(x+s*.148,base+1.149,E-.669,.044,.741,.136,l.gold)
             }
          }
          B(x,base+3.019,E-.512,.487,.191,.023,l.exit)
          B(x+2.105,base+1.971,E-.561,.434,.889,.489,l.gold)
          B(x+2.104,base+2.437,E-.562,.462,.057,.511,l.light)
          B(x+2.104,base+1.507,E-.549,.427,.044,.507,l.light)
       }
       if(t===3){
          B(0,23.14,E-1.406,23.63,2.348,3.219,l.dark)
          for(let i=-4;i<=4;i++)B(i*2.39,22.867,E-3.068,1.623,.771,.247,i%3?l.ebony:l.gold)
       }
    }
    function chair(coarse){
       const p=[],idx=[],col=[],color=new T.Color()
       const leather=0xc0634c,welt=0xb96454,base=0x372327,iron=0x20181a
       function face(a,b,c,d,tone){
          let i=p.length/3
          p.push(...a,...b,...c,...d)
          idx.push(i,i+1,i+2,i+2,i+3,i)
          color.set(tone)
          for(let j=0;j<4;j++)col.push(color.r,color.g,color.b)
       }
       function block(x,y,d,w,h,l,tone,lid=tone,ends=true){
          const a=x-w*.5,b=x+w*.5,u=d-l*.5,v=d+l*.5,t=y+h*.5,z=y-h*.5
          face([a,t,u],[a,t,v],[b,t,v],[b,t,u],lid)
          face([a,z,v],[b,z,v],[b,t,v],[a,t,v],tone)
          face([b,z,u],[a,z,u],[a,t,u],[b,t,u],tone)
          if(ends){
             face([a,z,u],[a,z,v],[a,t,v],[a,t,u],tone)
             face([b,z,v],[b,z,u],[b,t,u],[b,t,v],tone)
          }
       }
       const back=(x,y)=>[x,y,.187+.13*y]
       const front=(x,y)=>[x,y,.078+.115*y]
       const poly=coarse?[[-.222,.279],[.222,.279],[.222,.917],[-.222,.917]]:
          [[-.222,.279],[.222,.279],[.222,.917],[.178,.942],[-.178,.942],[-.222,.917]]
       for(let i=0;i<poly.length;i++){
          const a=poly[i],b=poly[(i+1)%poly.length]
          face(back(...b),back(...a),front(...a),front(...b),i===2||i===3?welt:base)
       }
       for(let i=2;i<poly.length;i++){
          const a=poly[i-1],b=poly[i],z=poly[0]
          for(let s of S){
             const f=s>0?back:front,n=p.length/3
             p.push(...f(...z),...f(...a),...f(...b))
             idx.push(n,s>0?n+1:n+2,s>0?n+2:n+1)
             color.set(s>0?base:leather)
             for(let j=0;j<3;j++)col.push(color.r,color.g,color.b)
          }
       }
       block(0,.411,-.053,.441,.117,.411,0x642e27,leather,!coarse)
       if(!coarse){
          block(-.235,.327,.047,.044,.686,.189,iron,base)
          block(-.232,.663,-.041,.069,.061,.444,base,0x553432)
          block(0,.849,.237,.323,.032,.032,0xb68351,0xbd926c,false)
       }else block(-.229,.391,.044,.051,.562,.244,iron,base,false)
       const uv=[]
       for(let i=0;i<p.length;i+=3)uv.push(.5+p[i],p[i+1])
       const g=mesh(p,idx,uv)
       g.setAttribute('color',new T.Float32BufferAttribute(col,3))
       g.computeBoundingSphere();return g
    }
    function chairs(t){
       const inst=[],n=t?boxes:rows
       const q=new T.Quaternion(),yaxis=new T.Vector3(0,1,0)
       const point=new T.Vector3(),scale=new T.Vector3(),matrix=new T.Matrix4()
       for(let j=0;j<n;j++){
          for(let [l,r,cnt] of seatSections){
             if(t&&l>20)cnt--
             const dx=(r-l)/cnt
             for(let seat=0;seat<cnt;seat++){
                const a=l+(seat+.5)*dx
                for(let side of l<0?[1]:S){
                   const x=a*side,d=seatDepth(x,j,t)
                   if(!inHouse(x,d,t))continue
                   const y=t?boxFloor(d,x,t):yard(d)
                   inst.push([x,y,d,dx])
                }
             }
          }
       }
       const g=chair(t>1),M=new T.InstancedMesh(g,c.house.seats,inst.length)
       g.addEventListener('dispose',()=>M.dispose())
       for(let i=0;i<inst.length;i++){
          const [x,y,d,w]=inst[i]
          q.setFromAxisAngle(yaxis,.012683*x)
          M.setMatrixAt(i,matrix.compose(point.set(x,y,d),q,scale.set(w*1.837,1,1)))
       }
       M.name=t?'Radio City · balcony '+t:'Radio City · orchestra'
       M.position.copy(c.origin);M.rotation.y=b.ry-H
       M.matrixAutoUpdate=false;M.updateMatrix()
       M.boundingSphere=new T.Sphere(new T.Vector3(0,heights[t],t?38:24),t?32:37)
       k.parent.add(M)
    }
    k.phases(function geology(){plaster(k,c)},function marquees(){signs(k,c)},function cards(){placards(k,c)},tower)
    G(X0,F,Z0,-H,()=>{
       k.phases(baseMass,south,north,office,marquee,entries)
       G(0,PARK,0,0,()=>{
          k.phases(gardenSurface,gardenDeck)
          if(fine)k.phases(gardenFurniture)
          k.phases(gardenTrees)
       })
       if(!fine)return
       k.phases(function fabrics(){stageRugs(k,c)},function muralPanel(){wallArt(k,c)},
          function houseLighting(){fittings(k,c)},foyerEnvelope,tickets,doors,service,galleries,
          function northLamp(){chandelier(-8.84)},function southLamp(){chandelier(8.84)},grandStair,mural,orchestra)
       for(let j=0;j<8;j++)k.phases(function archLeaf(){concertArch(j)})
       k.phases(greatStage,function leftCurtain(){curtainPleats(-1)},function rightCurtain(){curtainPleats(1)},aisleLights)
       for(let t=1;t<=3;t++)k.phases(function tier(){mezzanine(t)})
       for(let t=0;t<4;t++)k.phases(function upholsteredSeats(){chairs(t)})
    })
 }
 })()
})()
