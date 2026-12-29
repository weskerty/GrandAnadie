// 350 Fifth Avenue. See research/empire.md for the measured and interpreted parts.
;(() => {
 // 350 Fifth faces east. The 34th St entrance is almost at the west
 // end of the surveyed north elevation. All gates use this building frame.
 const halfW=128.43/2,rise=.104,visitX=-53.444,visitZ=-18.826,depthV=26.083,halfV=7.513,
    stairStart=9.657,stepD=.321,stepH=.173,flight=12,landing=1.434,firstEnd=stairStart+flight*stepD,
    secondStart=firstEnd+landing,stairEnd=secondStart+flight*stepD,high=rise+flight*stepH*2
 const lane=3.637,clear=1.227,endL=28.38
 const guards=[-1.66,1.66,3.53,5.4,7.27,9.14],guardLine=6.425
 let full=74.52156,north=-29.19065,retail=-50.961,outline=[]
 // Lift destinations and call points are local to the fitted site. The
 // street hall and the two observatories overlap at very different heights.
 const deck86=1050*.3048+.02,deck102=1250*.3048,cz=1.42,lifts=[]
 const finders=[[-11.36,-11.05],[5.54,-11.05],[11.36,11.05],[-5.54,11.05],[16.79,-3.84],[-16.79,3.84]]
 const optics=[]
 // Steering presets share the azimuth used to swivel each cast head.
 // Angles in radians follow the walk camera (+X, -Z). The observer
 // stands in the narrow aisle between the enclosure and the parapet.
 const sightlines=[
   ['Midtown North',-.318,-.043],['Chrysler Building',.679,-.11],
   ['Madison Square',2.829,-.245],['Lower Manhattan',-3.113,-.033],
   ['East River',1.424,-.163],['Hudson Yards',-1.624,-.064]
 ]
 function stations(){
   const X=full-halfW
   const landing=(x,z,y,yaw,id)=>({x,z,y,yaw,pitch:y>200?-.131:-.082,fov:69,id})
   const ticket=landing(visitX+20.612,visitZ+4.42,high,-Math.PI*.5,'empire-entrance')
   const inside=landing(X,cz+6.63,deck86,Math.PI,'empire86')
   const above=landing(X,cz-4.762,deck102,.006,'empire102')
   const return86=landing(X,cz-6.63,deck86,0,'empire86')
   const call=(fromFloor,toFloor,x,z,y,r,to,name)=>lifts.push({fromFloor,toFloor,x,z,y,r,to,name,duration:fromFloor===2||toFloor===2?6.2:4.3})
   optics.length=0
   for(let [i,[u,v]] of finders.entries()){
      const [title,yaw,pitch]=sightlines[i]
      const dx=Math.sin(yaw),dz=-Math.cos(yaw)
      // Put the virtual objective just beyond the lattice so the
      // diamond wire never masks an entire field at high zoom.
      const offset=(Math.abs(v)>10?1.079/Math.abs(dz):1.072/Math.abs(dx))
      optics.push({
         x:X+u-dx*.759,z:cz+v-dz*.759,y:deck86,r:.874,yaw,pitch,
         aimX:X+u+dx*offset,aimZ:cz+v+dz*offset,aimY:deck86+1.476+Math.tan(pitch)*offset,title
      })
   }
   lifts.length=0
   for(const s of both)call(2,86,visitX+24.15,visitZ+5.73*s,high,1.54,inside,'86th floor · Main Deck')
   call(86,2,X,cz+4.622,deck86,1.476,ticket,'2nd floor · Exit to 34th Street')
   call(86,102,X,cz-4.622,deck86,1.476,above,'102nd floor · Top Deck')
   call(102,86,X,cz-3.346,deck102,1.017,return86,'86th floor · Main Deck')
 }
 function onDeck(x,z,eye){
   if(eye<deck86-1)return 0
   const dx=x-full+halfW,dz=z-cz
   if(eye>deck102-2&&eye<deck102+5&&dx*dx+dz*dz<41)return 102
   return eye>deck86-2&&eye<deck86+6&&Math.abs(dx)<18&&Math.abs(dz)<12.24?86:0
 }
 // The upper observatory is enclosed. The 86th-floor gallery opens
 // through four doors onto a narrow terrace all around the tower.
 function rainRoof(x,z){
   const u=Math.abs(x-full+halfW),v=Math.abs(z-cz)
   if(u>36||v>28)return null
   if(u*u+v*v<6.14*6.14)return deck102+2.746
   if(u<13.092&&v<9.515)return deck86+3.613
   if(u<17.795&&v<11.994)return deck86
   return deck86-25
 }
 function railing(x,z,level){
   const dx=x-full+halfW,dz=z-cz,u=Math.abs(dx),v=Math.abs(dz)
   if(level===102){
     const d=u*u+v*v
     return d>5.32*5.32||d<2.73*2.73||u<1.74&&v<2.48
   }
   if(u>16.986||v>11.255||u<6.921&&v<3.889)return true
   // Four open doorways connect the enclosed waiting room to the terrace.
   if(Math.abs(u-13.15)<.406&&v<9.916&&v>1.113||u>13.15&&u<13.973&&Math.abs(v-1.211)<.19)return true
   if(Math.abs(v-9.55)<.406&&u<13.573&&u>1.113||v>9.55&&v<10.35&&Math.abs(u-1.211)<.19)return true
   for(const [a,b] of finders)if((dx-a)**2+(dz-b)**2<.178)return true
   return false
 }
 function init(k,b){
   full=b.w*.5;north=-b.depth*.5
   stations()
   retail=full-halfW*2+(128.43-16.42)/38
   outline=b.poly.map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry))
 }
 const steps=d=>rise+stepH*Math.max(0,Math.min(flight,(d-stairStart)/stepD))+stepH*Math.max(0,Math.min(flight,(d-secondStart)/stepD))
 // Keep both doorways in the ground plane. Only the central open leaves
 // and the two stair lanes permit passage beyond the vestibules.
 function walk(x,z,eye=1.655){
   const upper=onDeck(x,z,eye)
   if(upper)return upper===102?deck102:deck86
   const q=full-x
   const threshold=d=>.013+Math.min(1,Math.max(0,(d+.614)/.593))*.091
   if(q>=-.739&&q<=endL&&Math.abs(z)<(q<2.662 ? .945 : 4.235))return threshold(q)
   if(z>=north-.739&&z<visitZ-halfV&&Math.abs(x-retail)<.754)return threshold(z-north)
   const d=x-visitX,t=Math.abs(z-visitZ)
   if(d<0||d>depthV||t>halfV)return null
   return d>=stairEnd?high:d>stairStart&&Math.abs(t-lane)<=clear?steps(d):rise
 }
 function block(x,z,eye=1.655){
   const upper=onDeck(x,z,eye)
   if(upper)return railing(x,z,upper)
   if(Math.abs(z-north+guardLine)<.39&&Math.abs(x-retail)<10)
     for(const o of guards)if(Math.abs(x-retail-o)<.414)return true
   if(x< -74.6||x>full||z<north||z>29.29)return false
   const q=full-x,U=Math.abs(z)
   if(q<endL&&U<4.29){
     if(q<2.672)return U>.862
     if(U>3.892||q>endL-.48)return true
     if(q>24.329&&q<26.233&&U<1.783)return true
     if(q>26.079&&Math.abs(U-2.717)<.394)return true
     return false
   }
   if(z<visitZ-halfV&&z>=north&&Math.abs(x-retail)<.699)return false
   const d=x-visitX,u=z-visitZ,t=Math.abs(u)
   if(d>=0&&d<=depthV&&t<halfV+.002){
      if(d<.315||d>depthV-1.01||t>7.23&&!(d>1.518&&d<3.349&&u<0))return true
      if(d>=stairEnd)return d>depthV-1.891&&t<4.49||d>depthV-.847
      if(d>stairStart){
         if(Math.abs(t-lane)<clear)return false
         if(t<2.21)return d>12.419
         return true
      }
      return (t>6.29&&d>4.34&&d<8.96)||(d<1.658&&t<4.106)
   }
   return CityGeo.contains(outline,x,z)
 }
 const shared=new WeakMap(), PI=Math.PI, both=[-1,1]
 const labels=['EMPIRE STATE','350','OBSERVATORY','20','STARBUCKS RESERVE','STATE   GRILL AND BAR',
    'SUSHI BEAUU','TACOMBI','CHOPT','JUICE PRESS','CHIPOTLE','EMPIRE STATE BUILDING',
    'FedEx Office','AT&T','EMPIRE STATE REALTY TRUST','GHIRARDELLI',
    'E S B     •     3 5 0   F I F T H','23','21','17','15','9','7','LOADING DOCK']
 // The first procedural map is a vertically repeating bank of nickel-framed window
 // strips. Narrow, paired and triple bays sample 1, 2 and 3 different columns.
 function phases(k,...jobs){
    if(k.phases)k.phases(...jobs)
    else for(const fn of jobs)fn()
 }
 // Use the actual setback heights for the crown's three LED banks. The
 // warm lower banks taper off before the next ring of projectors.
 const esbWash=`
    float h=nxStone.y;
    if(h>266.95){
      float base=h<301.43?267.88:h<316.3?301.43:h<320.04?316.3:
                 h<328.84?320.04:h<357.2?328.84:h<375.6?357.2:375.6;
      float falloff=h<301.43?.043:h<328.84?.094:.041;
      float power=(.196+.811*exp(-max(.0,h-base)*falloff))*smoothstep(266.95,268.44,h);
      float orientation=.46+.54*abs(dot(nxNormal.xz,vec2(.861,.508)));
      float shelf=smoothstep(300.96,301.88,h),shaft=smoothstep(328.14,329.512,h);
      vec3 warmth=esPalette(clamp((h-267.)/117.,.0,1.),shelf,shaft);
      float gain=mix(.714,1.23,smoothstep(298.,338.,h));
      nxLamp=warmth*(power*orientation*gain)*(.81+.19*diffuseColor.rgb)*(1.-smoothstep(385.,394.,h));
    }
 `
 // The texture repeats every four windows and eight storeys. Its UV
 // interval is continuous across each ribbon, including at skyline LOD.
 const esbGlass=`
   #ifdef CITY_INTERIOR
     if(nxCycle.x>.0){
       vec2 coord=vMapUv*vec2(4.,8.),pixel=fwidth(coord),p=fract(coord);
       vec2 edge=min(p,1.-p);
       float across=smoothstep(.086-pixel.x*.5,.093+pixel.x*.5,edge.x);
       float along=smoothstep(.039-pixel.y*.5,.06+pixel.y*.5,min(p.y,.639-p.y));
       float sash=smoothstep(.008-pixel.y*.5,.022+pixel.y*.5,abs(p.y-.316));
       float resolve=1.-smoothstep(.267,.921,max(pixel.x,pixel.y));
       float opening=mix(.427,across*along*sash,resolve);
       vec3 bulb=nxTenancy(coord,381.,.88,pixel);
       bulb=mix(bulb,vec3(1.12,.911,.694)*dot(bulb,vec3(.265,.648,.087)),.622);
       float shade=mix(.764,.384+.467*smoothstep(.046,.492,p.y),resolve);
       outgoingLight+=bulb*(shade*opening);
     }
   #endif
 `
 function resources(k,near,far=false){
    const T=k.T, key=k.shared||k
    let set=shared.get(key)
    if(!set){
      const tex=k.tex(256,1024,g=>{
        const r=k.rng(19310501)
        for(let j=0;j<8;j++)for(let i=0;i<4;i++){
          g.save();g.translate(i*64,j*128)
          const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
          fill('#333338',0,0,64,128)
          // Cast aluminium spandrel, stepped and fluted, separated by shadow reveals.
          fill('#777878',2,0,60,45);fill('#aaa69c',2,0,60,3)
          fill('#343335',6,3,52,39)
          for(let l=0;l<7;l++){
            const h=25+Math.min(l,6-l)*3
            fill('#555454',8+l*7,41-h,6,h);fill('#868581',8+l*7,41-h,2,h)
          }
          const gl=g.createLinearGradient(0,49,0,123)
          gl.addColorStop(0,'#20282f');gl.addColorStop(.12,'#516977')
          gl.addColorStop(.56,r()>.65?'#667786':'#414959')
          gl.addColorStop(1,'#2d323b')
          g.strokeStyle='#877465';g.lineWidth=1.7
          for(const s of both)for(let j=0;j<3;j++){
             g.beginPath();g.moveTo(32+s*(18+j*3),4);g.lineTo(32+s*(5+j*3),22);g.lineTo(32+s*(17+j*2),42);g.stroke()
          }
          fill('#703d32',3,44,58,82)
          fill(gl,6,48,52,75)
          if(r()<.48){
            const h=r()*68+5
            fill(r()>.35?'rgba(195,185,165,.37)':'rgba(125,141,147,.65)',6,49,52,h)
            fill('#797878',6,49+h,52,2)
          }
          fill('#6f3429',5,85,54,4);fill('#ac9988',5,85,54,1)
          fill('#bcbab4',0,0,3,128);fill('#595c60',3,0,1,128)
          fill('#a2a1a1',61,0,3,128);fill('#c3beb3',4,124,56,3)
          g.restore()
        }
      })
      tex.wrapT=tex.wrapS=T.RepeatWrapping
      const strip=new T.MeshStandardMaterial({map:tex,metalness:.17,roughness:.38})
      strip.customProgramCacheKey=()=>'ESB distant offices'
      strip.onBeforeCompile=s=>{
         k.night?.emission(s)
         s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',esbGlass+'\n#include <opaque_fragment>')
      }
      set={strip};shared.set(key,set)
      if(k.night){
         set.limestone=flood(k,new T.MeshStandardMaterial({color:0xd5c8b6,roughness:.78}))
         set.alloy=flood(k,new T.MeshStandardMaterial({color:0xbcbfc0,roughness:.78}))
         set.silver=flood(k,new T.MeshStandardMaterial({color:0x858b90,roughness:.78}))
         set.teal=flood(k,new T.MeshStandardMaterial({color:0x495961,roughness:.78}))
      }
    }
    if(near&&!set.type){
      const map=k.tex(768,64*labels.length,g=>{
        labels.forEach((s,i)=>{
          g.save();g.translate(384,i*64+32)
          g.font=(i===0?'bold 58px Georgia':(i===2||i===7||i===15||i===17||i===18)?'bold 51px Georgia':'600 49px Arial')
          g.textAlign='center';g.textBaseline='middle'
          const gold=i===0||i===4||i===15
          const col=g.createLinearGradient(0,-25,0,25)
          col.addColorStop(0,gold?'#ffdf86':'#fefefa');col.addColorStop(.45,gold?'#f7c458':'#ddd7c7')
          col.addColorStop(.53,gold?'#ab701d':'#97918b');col.addColorStop(1,gold?'#ffe698':'#f3ebd9')
          g.scale(716/g.measureText(s).width,1)
          g.fillStyle='#392e25';g.fillText(s,1,3)
          g.fillStyle=col;g.fillText(s,0,0)
          g.restore()
        })
      })
      set.type=new T.MeshStandardMaterial({map,alphaTest:.36,metalness:.21,roughness:.38,emissiveMap:map,emissive:0x978c7b})
      set.type.userData.noShadow=true
      k.night?.tint(set.type,'sign',1.206)
    }
    // At distance the same strips are mipmapped into one inexpensive
    // material. At walking and middle scales each opening has its own
    // Venetian shade and a reflection in the city glazing shader.
    if(!far&&!set.sash){
       const base=k.finish('glass'),mat=base.clone()
       mat.name='ESB • recessed office sash'
       mat.userData.nightPanes=false
       mat.map=set.strip.map;mat.map.anisotropy=k.eco?2:4;mat.color.set(0xf9f7f5)
       mat.metalness=.29;mat.roughness=.278
       mat.customProgramCacheKey=()=>'ESB office strips 3'
       mat.onBeforeCompile=(program,r)=>{
          program.fragmentShader='#define NYC_LOCAL_TENANCY\n'+program.fragmentShader
          base.onBeforeCompile(program,r)
          k.night?.emission(program)
          const before='vec3 N=inverseTransformDirection(normal,viewMatrix);'
          if(!program.fragmentShader.includes(before))return
          program.fragmentShader=program.fragmentShader.replace(before,'vec3 esFrame=outgoingLight;\n'+before)
          .replace('#include <opaque_fragment>',`
            vec2 at=vMapUv*vec2(4.,8.), local=fract(at), cell=floor(at);
            vec2 aa=min(vec2(.23),fwidth(at));
            float sharp=1.-smoothstep(.112,.482,aa.x+aa.y);
            float insideX=smoothstep(.086-aa.x,.09+aa.x,min(local.x,1.-local.x));
            float insideY=smoothstep(.022-aa.y,.084+aa.y,local.y)*(1.-smoothstep(.572-aa.y,.61+aa.y,local.y));
            float crossBar=smoothstep(.004-aa.y,.023+aa.y,abs(local.y-.316));
            float worn=gaRand(cell);
            float lamp=gaRand(cell.yx+17.);
            float tilt=gaRand(cell+7.);
            float yShelf=.14+.48*tilt;
            float opened=step(.492,worn)*smoothstep(yShelf-.012-aa.y,yShelf+.012+aa.y,local.y);
            float slat=.92+.08*cos(local.y*195.)*(1.-smoothstep(.003,.025,aa.y));
            float room=step(.93,lamp)*smoothstep(.357,.433,local.y)*(1.-smoothstep(.45,.476,local.y));
            float jamb=.48+.52*smoothstep(.054,.216,min(min(local.x,1.-local.x),.658-local.y));
            vec3 behind=mix(vec3(.009,.012,.017),vec3(.043,.036,.031),tilt);
            vec3 skylight=min(outside,vec3(1.87,2.24,2.44))*(.039+.052*lamp+.199*fres);
            vec3 windowColor=mix(skylight+behind,vec3(.138,.134,.129)*slat+skylight*.394,opened);
            windowColor+=vec3(.49,.391,.201)*room*(1.-opened);
            #ifdef CITY_INTERIOR
              windowColor=nxOutside(windowColor);
            #endif
            vec3 bright=esFrame+.022*(1.-step(.066,min(local.x,1.-local.x)));
            outgoingLight=mix(bright,windowColor*jamb,insideX*insideY*crossBar*sharp);
            ${esbGlass}
            #include <opaque_fragment>
          `)
       }
       set.sash=mat
       const roofGlass=base.clone()
       roofGlass.name='ESB • tower glazing'
       roofGlass.customProgramCacheKey=()=>'ESB mooring mast glass 1'
       roofGlass.onBeforeCompile=(program,r)=>{
          base.onBeforeCompile(program,r)
          program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>', `
            outgoingLight=vec3(.006,.008,.009)+min(vec3(.243,.285,.349),outgoingLight*vec3(.181,.203,.22));
            #include <opaque_fragment>
          `)
       }
       flood(k,roofGlass)
       set.roofGlass=roofGlass
       const baseStone=k.finish('limestone'),plate=baseStone.clone()
       plate.name='ESB • Indiana limestone'
       plate.customProgramCacheKey=()=>'ESB limestone 3'
       plate.onBeforeCompile=(program,r)=>{
         baseStone.onBeforeCompile(program,r)
         if(!program.fragmentShader.includes('gaPos'))return
         program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>',`
            vec2 uv=vec2(abs(gaN.z)>.5?dot(gaPos.xz,vec2(.998,-.0632)):dot(gaPos.xz,vec2(.0632,.998)),gaPos.y);
            vec2 coord=uv/vec2(1.454,.791);
            vec2 ca=min(fract(coord),1.-fract(coord));
            vec2 pixel=fwidth(coord);
            float shift=gaRand(floor(coord));
            float seam=1.-smoothstep(.002,.012+min(.093,max(pixel.x,pixel.y)),min(ca.x,ca.y));
            float seen=1.-smoothstep(.016,.19,max(pixel.x,pixel.y));
            float flute=smoothstep(.041,.763,sin(uv.x*4.421)+.251)*smoothstep(.22,.58,texture2D(gaFilm,uv*vec2(.095,.018)).g);
            outgoingLight*=1.+.135*(shift-.5)-.532*seam*seen-flute*.129;
            #include <opaque_fragment>
         `)
       }
       flood(k,plate)
       set.plate=plate
    }
    return set
 }
 // Each build owns its unpublished surface maps. Interrupting a transfer
 // from a skyline model cannot leave a half-painted lobby in the cache.
 function prepare(k){
    const published=resources(k,true)
    if(published.marble)return
    const T=k.T,set={},rnd=k.rng(1931)
    let g,map,im,p
    // Book-matched marble. Flow distortion carries the fine mineral
    // veins through the larger clouding. The same field drives the bump.
    function startMarble(){
       map=k.tex(256,256,c=>{g=c},true)
       im=g.createImageData(256,256)
       p=new Float32Array(65536)
       for(let i=0;i<p.length;i++)p[i]=rnd()
    }
    function n(x,y,s){
       x*=s;y*=s
       const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v)
       // Reuse the four periodic indices without allocating a fresh
       // sampling function at each octave of every marble texel.
       const A=(i+s)%s,B=(i+1+s)%s,C=((j+s)%s)*256,D=((j+1+s)%s)*256
       return (p[A+C]*(1-a)+p[B+C]*a)*(1-b)+(p[A+D]*(1-a)+p[B+D]*a)*b
    }
    function veins(start){
       const rgba=im.data
       for(let y=start;y<start+32;y++)for(let x=0;x<256;x++){
          const u=x/256,v=y/256,i=(x+256*y)*4
          const flow=n(u,v,4)*.124+n(u,v,16)*.043+n(u,v,64)*.011
          const vein=n(u-flow,v+flow,8),base=n(u,v,8)*.5+vein*.5
          const line=Math.abs(Math.sin((u*2+v*3+flow*9)*PI))
          const grey=195+58*(base-.5)+36*(vein-.57)+25*(n(u,v,96)-.5)+21*(rnd()-.5)-83*Math.max(0,1-line*15)+43*Math.max(0,1-line*6)
          rgba[i]=grey+7;rgba[i+1]=grey;rgba[i+2]=grey-10;rgba[i+3]=255
       }
    }
    function stonework(){
      g.putImageData(im,0,0)
      map.needsUpdate=true
      g=im=p=null
      map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.397,.389)
      const marble=(color,emissive,metalness,roughness)=>new T.MeshStandardMaterial({map,color,emissive,emissiveMap:map,roughness,metalness,bumpMap:map,bumpScale:.0021})
      set.marble=marble(0xc89864,0x705538,.13,.248)
      set.honey=marble(0xffd9a4,0xe6b962,.18,.292)
      set.ebony=marble(0x352719,0x191312,.207,.182)
      set.inlay=marble(0x998675,0x664c35,.211,.206)
      set.inlay.onBeforeCompile=s=>{
         s.vertexShader='varying vec2 esbTile;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n esbTile=uv;')
         s.fragmentShader='varying vec2 esbTile;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
           vec2 p=fract(esbTile*vec2(.5,.89));
           vec2 edge=min(p,1.-p);
           float grout=1.-smoothstep(.0014,.0041,min(edge.x,edge.y));
           float sheen=pow(max(.0,dot(normal,normalize(vViewPosition))),2.);
           outgoingLight*=1.-.52*grout;
           outgoingLight+=vec3(.112,.084,.044)*(.16+.84*(1.-sheen))*smoothstep(.032,.98,p.t);
           #include <opaque_fragment>
         `)
      }
      set.inlay.customProgramCacheKey=()=>'Empire-marble-1'
    }
    function ceiling(){
      const gilt=k.tex(384,768,g=>{
         g.fillStyle='#ac843e';g.fillRect(0,0,384,768)
         const line=(x,y,X,Y,t=2,c='#ffe6ae')=>{g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
         const arc=(x,y,r,d)=>{g.strokeStyle=d;g.lineWidth=2.7;g.beginPath();g.arc(x,y,r,0,2*PI);g.stroke()}
         for(let x of [24,31,36,59,64,71,313,320,325,348,353,360])line(x,0,x,768)
         for(let x of [43,339])for(let y=0;y<800;y+=20)line(x,y,x+11,y+14)
         for(let i=0;i<28;i++)line(117+i*5.671,0,117+i*5.671,768,1,'#986e2c')
         for(let [cx,cy] of [[192,193],[192,577]]){
            for(let r of [18,26,49,64,72,80,99,114])arc(cx,cy,r,r===72?'#614832':'#efd899')
            for(let j=0;j<32;j++){
               const a=j*PI/16,R=j%2?103:114
               line(cx+29*Math.cos(a),cy+29*Math.sin(a),cx+R*Math.cos(a),cy+R*Math.sin(a),1.6,'#e8c985')
            }
         }
         for(let color of ['#84512434','#fffce838']){
           g.fillStyle=color
           for(let i=0;i<6188;i++)g.fillRect(rnd()*384,rnd()*768,1,1.8)
         }
      })
      gilt.wrapT=T.RepeatWrapping;gilt.repeat.set(1/6.46,.071)
      set.gilt=new T.MeshStandardMaterial({map:gilt,emissive:0xffde91,emissiveMap:gilt,emissiveIntensity:.929,roughness:.57})
    }
    function finishes(){
      const blue=k.tex(64,384,g=>{
         const c=g.createLinearGradient(0,0,0,384)
         c.addColorStop(0,'#075ede');c.addColorStop(.5,'#53adff');c.addColorStop(1,'#bcdbed')
         g.fillStyle=c;g.fillRect(0,0,64,384)
      })
      set.blue=new T.MeshBasicMaterial({map:blue})
      const wire=k.tex(128,128,g=>{
         g.clearRect(0,0,128,128)
         g.lineWidth=3;g.strokeStyle='#9ca2a5'
         for(let s of both)for(let x=-128;x<=256;x+=32){
            g.beginPath();g.moveTo(x,0);g.lineTo(x+128*s,128);g.stroke()
         }
      })
      wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.repeat.set(2.566,2.566)
      set.wire=new T.MeshStandardMaterial({map:wire,side:T.DoubleSide,alphaTest:.328,roughness:.38,emissive:0x24272c})
      set.wire.userData.noShadow=true
      const rubber=k.tex(128,128,g=>{
         g.fillStyle='#888c92';g.fillRect(0,0,128,128)
         for(let j=0;j<8;j++)for(let i=0;i<8;i++){
            g.beginPath();g.arc(i*16+8,j*16+8,3.8,0,2*PI);g.fillStyle='#3b424a';g.fill()
            g.beginPath();g.arc(i*16+8,j*16+7,3.1,0,2*PI);g.fillStyle='#565d65';g.fill()
         }
         g.fillStyle='#555960';g.fillRect(0,0,1,128);g.fillRect(0,0,128,1)
      })
      rubber.wrapS=rubber.wrapT=T.RepeatWrapping
      set.tread=new T.MeshStandardMaterial({map:rubber,roughness:.55,metalness:.27,emissive:0x313b4c,emissiveMap:rubber})
      // A view-dependent reflection of the coves and the blue exhibit.
      // The slab is already opaque. Keep these reflections on its own
      // material, without another camera or moving decal geometry.
      set.hallFrame=new T.Matrix4()
      set.tread.roughness=.324
      set.tread.customProgramCacheKey=()=>'ESB visitor polished floor 25'
      set.tread.onBeforeCompile=program=>{
         const head='uniform mat4 entryFrame;varying vec3 entryP;\n'
         program.uniforms.entryFrame={value:set.hallFrame}
         program.vertexShader=head+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n entryP=(entryFrame*vec4(position,1.)).xyz;')
         program.fragmentShader=head+program.fragmentShader.replace('#include <opaque_fragment>',`
           vec3 eye=(entryFrame*vec4(cameraPosition,1.)).xyz-entryP;
           vec2 p=entryP.xz;
           vec2 v=eye.xz/max(.135,eye.y);
           float grazing=1.-max(0.,normalize(eye).y);
           float edge=1.-.62*smoothstep(6.13,7.36,abs(p.x));
           float hall=1.-smoothstep(3.95,5.5,-p.y);
           float ground=1.-step(1.1,entryP.y);
           float join=abs(fract((p.x+.636)/1.292)-.5)*1.292;
           float seams=smoothstep(.003,.009+min(.018,fwidth(p.x)),join);
           vec2 reflected=p-v*3.64;
           // Coves are centred over the 34th Street entrance.
           vec2 centers=vec2(-5.61,-2.867);
           float ring=abs(length(reflected-centers)-.96);
           ring=min(ring,abs(length(reflected-vec2(-2.21,-2.59))-1.042));
           float cove=1.-smoothstep(.052,.24+length(fwidth(reflected))*.71,ring);
           float glow=1.-smoothstep(.03,.82,ring);
           // Silver rectilinear inlays running around the landing.
           float band=abs(abs(p.y+2.897)-1.038);
           float strip=min(abs(band-.083),band);
           strip=min(strip,abs(abs(p.x)-5.641)+max(0.,abs(p.y+2.897)-1.14));
           float key=max(abs(abs(fract((p.x-.173)*.562)-.5)-.113),abs(band-.027));
           strip=min(strip,key*.514);
           float metal=(1.-smoothstep(.009,.014+min(.035,fwidth(p.y)),strip))*hall;
           float n=texture2D(map,vec2(p.x+.009*sin(p.y*3.2),p.y)).g;
           float baseRight=smoothstep(.91,1.66,-p.y);
           vec3 floorcol=mix(outgoingLight*1.16,vec3(.043,.038,.036)*(.875+n*.564),hall);
           floorcol*=edge*(.754+.246*seams)*(.46+.54*baseRight);
           floorcol+=metal*vec3(.214,.193,.172);
           floorcol+=vec3(.82,.669,.469)*(.167+.53*grazing)*(.076*glow+.442*cove)*hall;
           float wallDepth=max(0.,p.y+16.625);
           vec2 wallUV=vec2(p.x,entryP.y)-wallDepth*vec2(eye.x,-eye.y)/max(.26,eye.z);
           float lamp=(1.-smoothstep(1.64,2.75,abs(wallUV.x)))*(1.-smoothstep(5.79,9.86,wallUV.y));
           floorcol+=vec3(.063,.184,.35)*lamp*(.125+.804*grazing)*ground*step(0.,eye.z);
           // Soft stepped footprints and frame bounce below the stairs.
           float block=max(abs(p.x)-2.31,-p.y-12.56);
           float stairEdge=length(max(vec2(abs(abs(p.x)-4.81)-2.425,9.73+p.y),0.));
           float nearWall=1.-smoothstep(.06,.853,stairEdge);
           float front=1.-smoothstep(.0,.537,abs(p.y+12.58));
           floorcol*=1.-.533*nearWall*ground;
           floorcol*=1.-.276*front*ground*step(block,.05);
           float inlaid=smoothstep(.81,1.,1.-abs(abs(p.y+2.897)-1.033));
           floorcol+=vec3(.076,.06,.048)*hall*ground*(.16+.326*inlaid);
           float pier=1.-smoothstep(0.,1.364,length(vec2(max(.0,abs(p.x)-2.37),max(.0,p.y+12.587))));
           floorcol*=1.-.56*pier*ground;
           outgoingLight=floorcol;
           #include <opaque_fragment>
         `)
      }
      const signs=k.tex(1024,512,g=>{
         const draw=(text,x,y,size,color)=>{
            g.fillStyle=color;g.font='600 '+size+'px Arial'
            g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y,472)
         }
         g.fillStyle='#172636';g.fillRect(0,0,512,256)
         g.fillStyle='#d4b473';g.fillRect(13,10,486,2);g.fillRect(13,114,486,2)
         draw('E M P I R E   S T A T E',256,39,26,'#e7d2af')
         draw('←    OBSERVATORY',247,84,42,'#fff7dd')
         draw('T I C K E T S',256,160,36,'#e9ddae')
         draw('EXIT  •  34 STREET',256,222,35,'#fffce9')
         // Copperpoint panorama. Each side of the vestibule receives its
         // own three-panel view of Lower Manhattan, never a second copy of
         // the six graphic studies in the exhibition.
         const rand=k.rng(193111)
         const skyline=(u,v,night)=>{
            g.save();g.translate(u,v)
            const grad=g.createLinearGradient(0,0,0,256)
            grad.addColorStop(0,night?'#17263e':'#b27e4d')
            grad.addColorStop(.69,night?'#576678':'#e2c78d')
            grad.addColorStop(1,night?'#211b1b':'#a57642')
            g.fillStyle=grad;g.fillRect(0,0,512,256)
            const x=night?427:116,y=76
            g.fillStyle=night?'#f3d190':'#fff2c4'
            g.beginPath();g.arc(x,y,31,0,PI*2);g.fill()
            for(let n=0;n<22;n++){
               const t=n*PI/11
               g.beginPath();g.moveTo(x+36*Math.sin(t),y+36*Math.cos(t))
               g.lineTo(Math.max(0,Math.min(512,x+106*Math.sin(t))),Math.max(0,y+106*Math.cos(t)))
               g.strokeStyle=night?'#ead38f52':'#fff5bf88';g.lineWidth=.75;g.stroke()
            }
            for(let row=0;row<3;row++){
               let a=0
               while(a<512){
                  const w=Math.floor(5+rand()*19),h=Math.floor(21+rand()*97)*(1-row*.27)
                  const top=192-h,end=Math.min(512,a+w)
                  g.fillStyle=(night?['#344557','#283745','#191e27']:['#9f7559','#63402e','#32241d'])[row]
                  g.fillRect(a,top,end-a,h)
                  if(a+4<end)g.fillRect(a+2,top-5,w*.32,5)
                  for(let l=a+2;l<end-2;l+=4){
                     for(let j=top+3;j<190;j+=5)if(rand()>.64){
                        g.fillStyle=night?'#f6c889':'#dbb981';g.fillRect(l,j,1,2)
                     }
                  }
                  a=end
               }
            }
            for(let k=0;k<4;k++){
               const w=[45,30,22,11][k],h=[75,113,137,153][k],x=night?236:286
               g.fillStyle=night?'#1e2327':'#3d2919';g.fillRect(x-w/2,192-h,w,h)
               g.fillStyle='#d3b784'
               for(let j=1;j<w;j+=4)g.fillRect(x-w/2+j,194-h,1,h*.8)
               g.fillRect(x-1,22,2,17)
            }
            for(let j=0;j<369;j++){
               const u=rand()*502,y=193+rand()*57
               g.fillStyle=j%2?'#ffe5ac65':'#15192a5e';g.fillRect(u,y,2+rand()*9,1)
            }
            g.restore()
         }
         skyline(512,0,true);skyline(512,256,false)
         // Near-daylight diffusers above the stair. The narrow sill
         // gradient and the stone returns are visible from the balcony.
         const sky=g.createLinearGradient(0,256,0,512)
         sky.addColorStop(0,'#c1cccf');sky.addColorStop(.38,'#fdfbf2')
         sky.addColorStop(.78,'#f7f5e7');sky.addColorStop(1,'#acaeaa')
         g.fillStyle=sky;g.fillRect(0,256,135,256)
         for(let n=0;n<26;n++){
            g.fillStyle=n%2?'#ffffff0f':'#27201909';g.fillRect(n*5,256,3,256)
         }
         for(let i=0;i<2;i++){
            const x=136+i*188
            g.fillStyle=i?'#182134':'#173049';g.fillRect(x,256,188,256)
            g.strokeStyle='#bea268';g.lineWidth=1;g.strokeRect(x+8,264,172,240)
            g.fillStyle='#d9c385';g.fillRect(x+27,313,134,1)
            draw(i?'S K Y L I N E':'O P E N I N G',x+94,294,14,'#deb46d')
            for(let n=0;n<26;n++){
               const u=(n-13)*.106
               g.beginPath();g.moveTo(x+94,458);g.lineTo(x+94+73*Math.sin(u),458-120*Math.cos(u))
               g.strokeStyle='#e2a76f82';g.stroke()
            }
            for(let n=0;n<6;n++){
               const w=[72,54,41,29,15,4][n],h=[22,37,83,91,103,124][n]
               g.fillStyle='#171920';g.fillRect(x+94-w/2,458-h,w,h)
               g.strokeStyle='#f7d797';g.strokeRect(x+94-w/2,458-h,w,h)
            }
            draw(i?'MANHATTAN':'MAY 1, 1931',x+94,480,13,'#e9cf9c')
         }
      })
      set.info=new T.MeshBasicMaterial({map:signs})
      set.info.userData.noShadow=true
      set.lamp=new T.MeshStandardMaterial({color:0xc0dbfd,emissive:0x7cb7ff,emissiveIntensity:1.5})
      set.lamp.userData.noShadow=true
    }
    function observatoryMaps(){
      // Ink panels, floor medallions and the compass share this one local map.
      const type=k.tex(1024,1024,g=>{
        const write=(s,x,y,d,w,c='#eee7d6',face='bold',font='Arial')=>{
          g.font=face+' '+d+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,w)
        }
        const lines=['86   ·   MAIN DECK','102   ·   TOP DECK','2   ·   WEST 34 ST   /   EXIT','NORTH    •    CENTRAL PARK','SOUTH    •    DOWNTOWN','EAST    •    QUEENS','WEST    •    HUDSON RIVER','E M P I R E   S T A T E','O U T D O O R   D E C K','OBSERVATORY   ↑','↑   102ND FLOOR','↓    LOBBY   /   EXIT','←    ELEVATORS    →','▲   86','▲   102','▼   2']
        const foil='#f5d49a'
        g.fillStyle='#122031';g.fillRect(0,0,1024,1024)
        for(let i=0;i<16;i++){
          const y=i*64
          g.fillStyle=i>12?'#0b1018':'#132334';g.fillRect(0,y,512,64)
          g.fillStyle='#b18241';g.fillRect(4,y+3,504,2);g.fillRect(4,y+59,504,2)
          write(lines[i],256,y+33,i>12?45:31,458,i>12||i===7?foil:'#eceadf')
        }
        const points=['N','NE','E','SE','S','SW','W','NW']
        g.save();g.translate(768,256)
        for(const [r,c] of [[256,'#c4b182'],[249,'#3b3e41'],[245,'#bd9762'],[240,'#171f26'],[186,'#b89952'],[181,'#2b3641']]){
           g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,2*PI);g.fill()
        }
        for(let j=0;j<64;j++){
           g.rotate(PI/32);g.fillStyle=foil;g.fillRect(-1,156,2,j%4?12:22)
        }
        for(let j=0;j<8;j++){
           write(points[j],0,-211,j%2?23:35,75,foil,'bold','Georgia')
           for(let s of both){
             g.fillStyle=s>0?'#b68e51':'#fff2ce';g.beginPath();g.moveTo(0,0);g.lineTo(s*21,-26);g.lineTo(0,j%2?-101:-157);g.fill()
           }
           g.rotate(PI/4)
        }
        g.restore()
        // Four engraved skyline silhouettes with visitor orientation captions.
        const records=[
          ['NORTH','Bryant Park   /   Central Park','Fifth Avenue and the towers of Midtown'],
          ['SOUTH','Flatiron   /   Financial District','Lower Manhattan and New York Harbor'],
          ['EAST','East River   /   Queens','Murray Hill and the Queens waterfront'],
          ['WEST','Hudson River   /   New Jersey','The rail yards and the Palisades']]
        for(let i=0;i<4;i++){
          g.save();g.translate(512+i%2*256,512+Math.floor(i/2)*256)
          g.fillStyle='#e6e0d2';g.fillRect(0,0,256,256)
          g.fillStyle='#b88a4f';g.fillRect(13,11,230,3);g.fillRect(13,241,230,3)
          write(records[i][0],128,38,29,220,'#233243','bold','Georgia')
          for(let p=0;p<2;p++){
            g.fillStyle=p?'#243749':'#8196a1'
            for(let j=0;j<26;j++){
              const h=11+rnd()*41+(j===8+i*3?42:0),x=13+j*8.76,y=158-h+p*12
              g.fillRect(x,y,10,h)
              if(h>41)g.fillRect(x+3,y-10,4,12)
              if(h>56)g.fillRect(x+4,y-21,1,13)
            }
          }
          write(records[i][1],128,192,15,224,'#282727')
          write(records[i][2],128,213,12,219,'#363c43','normal','Georgia')
          g.restore()
        }
      })
      set.directory=new T.MeshStandardMaterial({map:type,emissive:0xffffff,emissiveMap:type,emissiveIntensity:.31,roughness:.51})
      set.directory.userData.noShadow=true
      // Low-iron glass. Leave the actual distant skyline visible behind it.
      set.clear=new T.MeshBasicMaterial({color:0xa9cada,transparent:true,opacity:.058,depthWrite:false,side:T.DoubleSide})
      set.clear.forceSinglePass=true
      set.clear.userData.noShadow=true
      // Real stone grain and inlaid polished tile. Local coordinates let the
      // entry, terrace and top deck use the same UVs in each streamed block.
      set.datum=new T.Matrix4()
      // The perimeter IGUs mostly disappear for a visitor, but from an
      // aircraft the outer silvered surface picks up a band of sky. Keep
      // the elevator glazing and the inside of each observation window clear.
      set.clear.customProgramCacheKey=()=>'ESB outer pane'
      set.clear.onBeforeCompile=program=>{
         const header='uniform mat4 esLocal;varying vec3 paneP;\n'
         program.uniforms.esLocal={value:set.datum}
         program.vertexShader=header+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n paneP=(esLocal*vec4(position,1.)).xyz;')
         program.fragmentShader=header+program.fragmentShader.replace('#include <opaque_fragment>',`
           vec3 eyeDirection=normalize((esLocal*vec4(cameraPosition,1.)).xyz-paneP);
           vec3 paneN=normalize(cross(dFdx(paneP),dFdy(paneP)));
           if(gl_FrontFacing && length(paneP.xz)>(paneP.y>370.?5.8:9.28)){
             float edge=1.-abs(dot(paneN,eyeDirection));
             float reflectedSky=smoothstep(-.055,.155,-eyeDirection.y);
             outgoingLight=mix(vec3(.022,.033,.045),vec3(.16,.217,.289),reflectedSky);
             diffuseColor.a=.265+.46*edge*edge;
           }
           #include <opaque_fragment>
         `)
         k.weather?.glazing?.(program,'empire')
      }
      const tiles=new T.MeshStandardMaterial({color:0xffffff,map,roughness:.43,metalness:.065})
      set.tiles=tiles
      tiles.customProgramCacheKey=()=>'ESB viewing decks'
      tiles.onBeforeCompile=s=>{
        s.uniforms.esLocal={value:set.datum}
        const header='uniform mat4 esLocal;varying vec3 es;\n'
        s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n es=(esLocal*vec4(position,1.)).xyz;')
        s.fragmentShader=header+s.fragmentShader.replace('#include <map_fragment>',`
          vec2 p=es.xz;
          vec3 eye=(esLocal*vec4(cameraPosition,1.)).xyz-es;
          float vein=texture2D(map,p*.28).r;
          vec2 viewer=-eye.xz/max(.1,eye.y);
          float grazing=1.-max(0.,normalize(eye).y);
          if(es.y>370.){
            vec2 mirror=p+viewer*2.6;
            float r=length(p),phi=atan(p.x,p.y);
            float d=abs(fract(phi*3.819719+.5)-.5)*r;
            float spoke=1.-smoothstep(.016,.021+fwidth(r),d);
            float width=min(abs(r-3.28),abs(r-5.15));
            float fillet=1.-smoothstep(.038,.049+fwidth(r),width);
            float ray=abs(fract(phi*3.819719)-.5);
            float wedge=(1.-smoothstep(.016,.031,abs(ray-.14-.206*abs(r-4.16))))*smoothstep(3.281,3.342,r)*(1.-smoothstep(5.,5.16,r));
            float metal=max(max(spoke,fillet),wedge);
            float light=smoothstep(5.4,6.44,length(mirror));
            light*=.27+.73*smoothstep(.012,.083,abs(fract(atan(mirror.x,mirror.y)*3.819719+.5)-.5));
            float edge=smoothstep(2.19,3.02,r)*(1.-.3*smoothstep(5.21,5.82,r));
            // Keep the compass inlay, but let dark stone and broken
            // reflections of the perimeter window fins dominate the floor.
            float outerRing=smoothstep(4.81,5.92,r);
            vec3 polish=mix(vec3(.016,.018,.027),vec3(.193,.164,.119),metal*.82)*(.67+vein*.736);
            vec3 sky=vec3(.108,.147,.198)*light*(.16+grazing+outerRing*.483);
            diffuseColor.rgb=(polish+sky)*edge;
          }else{
            vec2 a=abs(p);
            float wall=min(13.15-a.x,9.55-a.y);
            float outer=min(17.55-a.x,11.825-a.y);
            float medial=length(max(a-vec2(6.6,3.55),vec2(0.)));
            vec2 uv=p/vec2(.837,.793);
            vec2 gap=abs(fract(uv+.5)-.5);
            float joint=1.-smoothstep(.002,.007+min(.11,fwidth(uv.x)),min(gap.x,gap.y));
            float trim=1.-smoothstep(.021,.031+fwidth(wall),abs(abs(wall)-.372));
            float shade=fract(sin(dot(floor(uv),vec2(29.441,36.86)))*3413.15);
            float contact=(.65+.35*smoothstep(0.,.47,abs(wall)))*(.47+.53*smoothstep(.2,.93,outer))*(.47+.53*smoothstep(.04,.77,medial));
            vec3 base=wall>0.?vec3(.259,.261,.25):vec3(.49,.461,.412);
            float glow=exp(-abs(length(p+3.*viewer)-8.1)*1.65);
            diffuseColor.rgb=(base*(.423+vein*.476+shade*.19)+trim*vec3(.158,.113,.07)+glow*.077)*contact*(1.-.315*joint);
          }
        `)
        k.weather?.bind(s,'terrace')
      }

    }
    // One sign sheet for the corner roastery, the food counters along 33rd
    // and the nickel-fronted offices. Only visible in the close street LOD.
    // The two level lighting is baked into the shop fittings, so there are
    // no extra point lights or live reflection views behind this glass.
    function retailMaterials(){
       const pictures=window.CityCafeStrip?.(k),walls=window.CityRetailWalls?.(k),placements=[]
       const map=k.paintSteps(1024,2048,function* roastery(c){
          const rnd=k.rng(340350)
          function block(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
          function gradient(x,y,W,H,colors,vertical=false){
             const col=c.createLinearGradient(x,y,x+(vertical?0:W),y+(vertical?H:0))
             colors.forEach((v,i)=>col.addColorStop(i/(colors.length-1),v))
             return col
          }
          function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
          function type(t,x,y,W,H,color,font='bold',serif=false){
             c.save();c.translate(x,y)
             c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
             c.font=font+' '+H+'px '+(serif?'Georgia':'Arial')
             c.scale(W/c.measureText(t).width,1);c.fillText(t,0,.05*H);c.restore()
          }
          // A custom coffee seal in two finishes. The green roundel uses
          // coffee leaves and beans around an R. Keep all cutouts clear.
          function seal(x,y,green){
             c.save();c.translate(x,y)
             const gold=green?'#ffeccc':gradient(-105,0,210,0,['#c5813b','#f9d889','#fff6d9','#ce8d47','#fff2b4'])
             if(green){
                disc(0,0,122,'#07553f');disc(0,0,119,'#fff4cd');disc(0,0,116,'#00714b')
                disc(0,0,106,'#fffbe3');disc(0,0,104,'#006747')
                for(const s of both){
                  c.save();c.scale(s,1);c.fillStyle=gold;c.strokeStyle=gold;c.lineWidth=2.4
                  c.beginPath();c.moveTo(8,93);c.bezierCurveTo(54,85,87,14,62,-44);c.stroke()
                  for(let j=0;j<8;j++){
                     const a=-.66+.24*j
                     c.save();c.translate(68*Math.cos(a),81*Math.sin(a)+1);c.rotate(a)
                     for(const t of both){
                        c.save();c.scale(t,1);c.beginPath();c.moveTo(0,8)
                        c.bezierCurveTo(8,6,17,-1,18,-12);c.bezierCurveTo(12,-10,0,-5,0,8);c.fill()
                        c.restore()
                     }
                     c.restore()
                  }
                  c.restore()
                }
             }
             c.beginPath()
             for(let j=0;j<10;j++){
                const a=j*PI/5,r=j%2?(green?13:19):(green?33:52)
                c.lineTo(r*Math.sin(a),-54-r*Math.cos(a))
             }
             c.fillStyle=gold;c.fill()
             const r=green?46:75
             block(-r,green?-20:1,2*r,4,gold)
             type('R',0,green?26:61,r*1.09,green?84:124,gold,'normal',true)
             c.restore()
          }
          seal(128,128,true);seal(896,128,false)
          for(const s of [1,0]){
            const color=s?'#332c21':'#fffbec'
            type('S T A R B U C K S',512+s,55+s*3,458,51,color)
            type('R E S E R V E',466+s,127+s*3,366,50,color)
          }
          type('STARBUCKS RESERVE',512,217,474,48,gradient(0,194,1,44,['#fffffc','#b4b3b1','#fbf7ed'],true),'bold',true)
          yield
          const tones=['#142842','#542712','#b6221b','#17425c','#254334','#e26622']
          const menus=['M I C R O B L E N D','P A S T R I E S','TACOS','NEW YORK','HARVEST','ORANGE']
          const below=['E S P R E S S O','DAILY  •  BAKERY','A L   P A S T O R','Bagels & Lox','Fresh greens','C O L D   P R E S S']
          for(let i=0;i<6;i++){
            const x=4+170*i
            c.save();c.translate(x,256)
            block(0,0,166,256,tones[i])
            type(menus[i],83,27,137,i>1?29:19,'#fff7dd','bold',i===1||i===3)
            block(12,46,142,152,'#c78552')
            type(below[i],83,218,125,17,'#fff2d9','normal',true)
            block(67,236,32,2,'#e4c596')
            placements.push([i,x+12,302,142,152])
            c.restore()
          }
          yield
          // Aisle depth and shallow-run product shelves. Slight variation
          // in the package seals, price cards and warm metal light strips.
          for(let i=0;i<2;i++){
            c.save();c.translate(i*256,512)
            block(0,0,256,256,'#392014')
            for(let j=0;j<4;j++){
              const y=j*64,n=i?10:7
              block(4,y+2,248,58,gradient(0,y+3,0,58,['#ffdc94','#bb7230','#52240e','#32140b'],true))
              for(let a=0;a<n;a++){
                 const x=8+a*240/n,w=238/n-2,h=(i?22:38)+rnd()*12
                 const front=['#c97f35','#eee3c9','#883d20','#385143','#322c29','#886247','#df9570'][(j*3+(a>>1)+i)%7]
                 block(x,y+58-h,w,h,gradient(x,0,w,1,['#1f1716',front,front,'#4b2e23']))
                 block(x+2,y+57-h,w-4,3,'#fbe5ae')
                 block(x+6,y+63-h,w-12,h*.62,'#3e251e')
                 block(x+w*.38,y+66-h,w*.24,5,'#fff4cd')
                 block(x+w*.32,y+74-h,w*.36,1,'#ddb47a')
                 if(!i)block(x+8,y+80-h,w-16,3,'#d9ad70')
              }
              block(3,y+58,250,3,'#d9af76');block(3,y+62,250,2,'#eccc9c')
              for(let j=0;j<4;j++)block(19+j*61,y+58,23,4,'#f9ead1')
            }
            c.restore();yield
          }
          c.save();c.translate(512,512)
          block(0,0,256,256,gradient(0,0,256,1,['#18304c','#31567c','#1a2e43']))
          for(let s of both)block(128+s*114,8,1,240,'#a68c63')
          type('S T A R B U C K S   R E S E R V E',128,28,209,15,'#fff9db')
          type('E M P I R E    S T A T E   B U I L D I N G',128,52,196,12,'#f9ecc7','normal',true)
          const menu=['ESPRESSO','Cortado','Cappuccino','House Blend','Pour-over','MILK & CREMA','Cold Brew','Caffè Latte','Mocha','Vanilla Bean']
          for(let i=0;i<10;i++){
             const y=81+i*15
             if(i%5===0)block(20,y-9,214,1,'#8b8c8c')
             type(menu[i],63,y,Math.min(80,7*menu[i].length),12,i%5?'#fffbe4':'#ffc576',i%5?'normal':'bold')
             if(i%5){
                block(119,y-1,50+24*rnd(),1,'#bdc8d0')
                type('•  '+(i%4+4)+'.50',210,y,32,11,'#ecf3fc','normal')
             }
          }
          c.restore()
          c.save();c.translate(896,766)
          for(let i=0;i<68;i++){
            let a=rnd()*2.4-1.2,w=42+rnd()*48,h=rnd()*152+63
            let col=['#304023','#6d782b','#375235','#869341','#a4a63d','#495728'][i%6]
            c.save();c.scale(a>0?1:-1,1);a=Math.abs(a)
            c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*a,-h*.4,w*a,-h)
            c.strokeStyle=col;c.lineWidth=2;c.stroke()
            c.translate(w*a,-h);c.rotate(a*.84)
            c.beginPath();c.moveTo(0,31);c.quadraticCurveTo(-25,0,0,-27)
            c.quadraticCurveTo(23,6,0,31);c.fillStyle=col;c.fill()
            c.fillStyle='#eee86352';c.fillRect(-1,-22,2,47);c.restore()
          }
          c.restore();yield
          // Subdued fallback layers also cover visitors with images disabled.
          for(let row=0;row<3;row++)for(let side=0;side<2;side++){
            c.save();c.translate(side*512,768+256*row)
            const cabinet=side?'#492412':'#38231a'
            block(0,0,512,256,gradient(0,0,512,1,['#1c1212',cabinet,'#9f6b3f','#4b2b16','#2e211e']))
            block(0,151,512,100,gradient(0,150,0,100,['#986338','#2a170f','#845a38'],true))
            for(let i=0;i<12;i++){
               const x=i*42+6
               block(x,46,39,119,gradient(x,0,39,0,['#332218',i%4===1?'#7c4434':'#593622','#845426']))
               for(let n=0;n<3;n++){
                 const y=65+n*26
                 if(i%4!==1){
                   block(x+3,y-10,33,24,gradient(x,y-11,0,21,['#ffbd69','#5a3923','#201917'],true))
                   for(let a=0;a<6;a++)block(x+4+5*a,y+3-rnd()*4,4,9+a%3,['#72331b','#bb8449','#eed7b1','#592912','#80501f','#b3855c'][a])
                   block(x+1,y+12,37,2,'#baa076')
                 }
               }
            }
            block(0,0,512,45,gradient(0,0,0,45,['#231d19','#453124','#976037','#372a21'],true))
            block(2,42,508,3,'#ffdb85')
            for(let i=0;i<5;i++){
              const x=55+i*98
              block(x,12,2,102,'#352421');disc(x,96,8,'#ebb870');disc(x,97,6,'#fff2c6')
              block(x-35,152,70,38,'#1f1815');block(x-38,151,76,4,'#dcaa71')
              block(x-32,160,64,21,'#4c3328')
              block(x-17,192,42,2,'#b68458')
              block(x-4,155,3,34,'#f7d89e')
            }
            for(let j=0;j<1200;j++)block(rnd()*510,rnd()*254,2,1,j%2?'#eaffcf1d':'#11050336')
            c.restore();yield
          }
          // Iconic blue chocolate wall. Two glass shelf levels sit in
          // front of this wall in the room, with the packed boxes below.
          c.save();c.translate(0,1536)
          block(0,0,512,256,gradient(0,0,512,0,['#172332','#2d4a7a','#163050','#334f76','#162c43']))
          const swatches=['#275bb1','#c97923','#8c2229','#196841','#63489c','#2396b6','#943473']
          type('G H I R A R D E L L I',256,29,313,27,'#ffdd9d','bold',true)
          block(52,49,408,1,'#d6b87d')
          for(let i=0;i<4;i++){
             const y=55+i*49
             block(5,y,502,47,gradient(5,y,1,47,['#ffda87','#795a41','#291f1b'],true))
             for(let j=0;j<16;j++){
                const x=8+j*31,h=rnd()*5+31
                const tone=swatches[(Math.floor(j/(2+(i%2)))+2*i)%7]
                block(x,y+43-h,29,h,gradient(x,0,30,1,['#392924',tone,tone,tone,'#341d12']))
                block(x+1,y+43-h,26,7,gradient(x,y+43-h,0,7,['#aa7331','#ffedc8','#c29a56'],true))
                block(x+5,y+56-h,18,6,'#ffeac7')
                disc(x+14,y+35,4,'#eed7ab');disc(x+14,y+34,3,'#633b1e')
             }
             block(6,y+44,500,3,'#c0ac80');block(7,y+46,498,1,'#ffeec1')
          }
          c.restore();yield
          // Tiled preparation room with its own produce coolers and herb
          // rails. All lettering and the stylised route illustration below
          // are drawn at the native scale of the panel they occupy.
          c.save();c.translate(512,1536)
          block(0,0,512,256,'#647267')
          for(let j=0;j<13;j++)for(let i=-1;i<14;i++){
             block(i*40+(j%2)*20,j*20,39,19,['#e3e1cd','#dcdcca','#d6d1bf'][Math.floor(rnd()*3)])
          }
          for(let s of both){
             let x=193+121*s
             block(x-2,35,134,198,'#5c5c45')
             block(x+3,39,124,191,'#283228')
             for(let j=0;j<4;j++){
                block(x+4,41+j*48,122,45,gradient(0,41+j*48,0,45,['#eff2b0','#355143','#293621'],true))
                for(let a=0;a<5;a++){
                   const u=x+10+a*22,y=84+j*48,h=22+rnd()*9
                   block(u,y-h,19,h,['#6a8b2b','#bd531a','#6c3020','#8b7912','#ebad37'][(j+Math.floor(a/3))%5])
                   block(u+4,y-h-7,10,7,'#9fa482')
                   block(u,y-h-1,19,3,'#f0efe0')
                   block(u+2,y-16,15,12,'#e0dcc1')
                   block(u+5,y-11,9,2,'#3e4d14')
                }
             }
          }
          block(160,36,192,87,'#2c4437')
          type('C H O P T',256,73,147,38,'#ffffed')
          type('C R E A T I V E    S A L A D    C O.',256,102,145,11,'#f3ffd3')
          for(let i=0;i<370;i++){
             const x=150+206*rnd(),y=145+23*rnd()+Math.sin(x*.097)*9
             disc(x,y,3+rnd()*7,['#394921','#4d621c','#586322','#acbd2c','#82922a'][i%5])
          }
          block(139,165,233,27,gradient(139,165,233,0,['#66573c','#a68155','#88683c']))
          c.restore();yield
          // Overlapping coves and starbursts in the street lobby.
          c.save();c.translate(0,1792)
          block(0,0,512,256,gradient(0,0,1,252,['#ae9e8b','#f9ebd5','#c7bdab','#f0dfcc','#90806e'],true))
          function ring(x,y,r,color,w){
             c.beginPath();c.arc(x,y,r,0,Math.PI*2)
             c.lineWidth=w;c.strokeStyle=color;c.stroke()
          }
          function burst(x,y,r){
             c.save();c.translate(x,y)
             for(let j=0;j<16;j++){
                c.rotate(Math.PI/8)
                c.beginPath();c.moveTo(-r*.13,-r*.37);c.lineTo(0,j%2?-r:-r*.74);c.lineTo(r*.13,-r*.37)
                c.fillStyle='#664422';c.fill()
             }
             disc(0,0,r*.55,'#81603d');disc(0,0,r*.47,'#ece2c9')
             ring(0,0,r*.32,'#886d49',1.3);disc(0,0,r*.117,'#715334');c.restore()
          }
          for(const [x,y,r] of [[149,76,100],[368,194,95],[68,180,59],[301,51,118],[484,69,72]]){
             for(let l=9;l>=0;l--)ring(x,y,r,'rgba(255,253,245,'+(.062+.011*(9-l))+')',1+l*2)
             ring(x,y,r+3,'#8e6740',1.3);ring(x,y,r,'#fffef7',3)
             ring(x,y,r-3,'#715335',1.3)
          }
          for(const [x,y,r]of [[74,90,41],[248,155,46],[426,61,55],[352,167,21],[126,201,27]])burst(x,y,r)
          c.restore();yield
          c.save();c.translate(512,1792)
          const bronze=gradient(0,0,512,1,['#654527','#dcbd8d','#fff0c1','#94672f','#e8c080','#7a4e1f'])
          block(0,0,512,256,bronze)
          for(let i=0;i<2200;i++)block(rnd()*510,rnd()*254,1,4+rnd()*11,i%2?'#ecd5b347':'#47311832')
          block(8,8,496,240,'#101d2b');block(16,16,480,224,bronze)
          block(20,20,472,216,'#152435')
          type('E M P I R E    S T A T E    B U I L D I N G',256,44,318,15,'#ffdc90')
          type('O B S E R V A T O R Y',256,78,351,33,'#fff6d5','bold',true)
          block(54,104,405,2,bronze)
          for(const [n,txt]of ['MAIN  DECK','TOP  DECK'].entries()){
             const x=145+n*220
             type(n?'102':'86',x,154,83,62,bronze,'normal',true)
             type(txt,x,201,112,18,'#ffeec7')
          }
          block(255,126,2,85,'#c9a36b')
          c.restore()
       },true)
       map.anisotropy=k.eco?2:4
       phases(k,function finishCounters(){
          pictures?.print(map,placements)
          walls?.print(map,[[0,0,768,512,256,.985,true],[1,512,768,512,256,.985,true],
              [3,0,1024,512,256,1,true],[5,512,1024,512,256,1,true],
              [4,0,1280,512,256,1,true],[9,512,1280,512,256,1,true]])
       })
       set.retail=new T.MeshBasicMaterial({map,alphaTest:.38})
       set.retail.name='Empire • Fifth and 33rd displays'
       set.retail.userData.noShadow=true
    }
    phases(k,startMarble,...Array.from({length:8},(_,i)=>function marbleStrip(){veins(i*32)}),
      stonework,ceiling,finishes,observatoryMaps,retailMaterials,function publish(){if(!published.marble)Object.assign(published,set)})
 }
 // The gallery rotates through six local, public-domain image panels.
 // The scale exhibit has its own decorative lighting controller. It has
 // no connection to the city clock or the full-size tower's materials.
 const visits=new WeakMap()
 const designs=[
   ['Pearl',0xffdc9d,0xfff5d6,0xffecd6],
   ['Electric blue',0x3ebcfa,0x2972ff,0xbfeeff],
   ['Liberty',0xff312b,0xfff2df,0x2956ff],
   ['Emerald',0x32d89e,0x147950,0xc8ffcf],
   ['Sunset',0xff8242,0xff4b57,0xab4fe1],
   ['Aurora',0x43efff,0x524ff8,0xf54bca]
 ]
 const plates=['Ground level','Floor 30','The framework','Signals','A city icon','The skyline']
 // The skyline is often constructed before the visitor gallery. A shared
 // cue survives eviction of either model, with no need to paint a lobby
 // atlas or open an archive just to view the tower from a distance.
 const rigs=new WeakMap()
 function towerLights(k){
    const key=k.shared||k
    let lights=rigs.get(key)
    if(!lights){
       const newLight=designs[0].slice(1).map(c=>new k.T.Color(c))
       lights={newLight,oldLight:newLight.map(c=>c.clone()),wave:{value:-43}}
       rigs.set(key,lights)
    }
    return lights
 }
 function palette(k,s){
    const {newLight,oldLight,wave}=towerLights(k)
    s.uniforms.esClock=k.time||{value:0}
    s.uniforms.esChange=wave
    s.uniforms.esBefore={value:oldLight}
    s.uniforms.esAfter={value:newLight}
    s.fragmentShader=`
       uniform float esClock,esChange;
       uniform vec3 esBefore[3],esAfter[3];
       vec3 esPalette(float height,float lo,float hi){
          float edge=(esClock-esChange)*.632-height;
          vec3 oldLed=mix(mix(esBefore[0],esBefore[1],lo),esBefore[2],hi);
          vec3 fresh=mix(mix(esAfter[0],esAfter[1],lo),esAfter[2],hi);
          float glint=1.-smoothstep(.008,.072,abs(edge-.054));
          return mix(oldLed,fresh,smoothstep(-.071,.094,edge))+glint*vec3(.561,.483,.392);
       }
    `+s.fragmentShader
 }
 function flood(k,mat){
    return k.night?.wash(mat,'ESB',esbWash,s=>palette(k,s))||mat
 }
 function catalogue(k,b){
    const key=k.shared||k
    if(visits.has(key))return visits.get(key)
    const T=k.T,datum=k.height(b.x,b.z)
    // Six numbered diagrams for the source edition. Keep projector UVs and controls.
    const archive=k.tex(576,512,g=>{
       g.fillStyle='#153450';g.fillRect(0,0,576,512)
       for(let i=0;i<6;i++){
          const x=(i%3)*192,y=i<3?0:256
          const paper='#f0e4c9',ink=i%2?'#34565b':'#193f61',brass='#bc8643'
          function rect(u,v,w,h,color=ink){g.fillStyle=color;g.fillRect(x+u,y+v,w,h)}
          rect(4,4,184,248,paper)
          rect(15,17,18+20*i,4,brass)
          rect(15,53,162,161)
          g.textAlign='left';g.fillStyle=ink;g.font='bold 15px Arial'
          g.fillText(plates[i].toUpperCase(),x+15,y+42,161)
          g.font='bold 11px Arial'
          g.fillText('EMPIRE STATE      /      0'+(i+1),x+15,y+236,161)
          if(i<2){
             // Two abstract floor plans, an arcade and a central lift core.
             const edge=i?47:30
             rect(edge,77,192-edge*2,112,paper)
             rect(edge+3,80,186-edge*2,106)
             for(let t=0;t<6;t++)for(const h of [89,155])
                rect(edge+8+t*(176-2*edge)/6,h,(176-2*edge)/6-3,22,paper)
             for(let t=0;t<4;t++)rect(71+t*13,122,10,22,brass)
          }else if(i<4){
             for(let u=36;u<=156;u+=40)rect(u,72,4,124,paper)
             for(let v=82;v<=192;v+=26)rect(27,v,138,4,paper)
             if(i===3)for(let n=0;n<3;n++)rect(111+n*12,123-n*11,8,34+n*11,brass)
             else for(let n=0;n<41;n++)rect(75+n,175-2*n,4,7,brass)
          }else{
             if(i===5)for(let t=0;t<9;t++)rect(23+t*16,157-t*23%36,14,44+t*23%36,brass)
             for(const [w,h] of [[100,30],[77,52],[54,101],[36,116],[14,124],[4,140]])
                rect(96-w/2,201-h,w,h,paper)
             for(let t=0;t<7;t++)rect(79+t*5,105,2,88,t===3?brass:ink)
          }
       }
    })
    const pictures=new T.MeshStandardMaterial({map:archive,roughness:.738,emissiveMap:archive,emissive:0xffffff,emissiveIntensity:.202})
    pictures.name='Empire · exhibit panels'
    const slide=archive.clone()
    slide.repeat.set(.32986,.49609)
    const screen=new T.MeshBasicMaterial({map:slide})
    screen.name='Empire · archive projector'
    screen.userData.noShadow=true
    const revision={page:0,theme:0,last:-40,loaded:true,failed:false}
    function show(i){
       revision.page=i
       slide.offset.set((i%3)/3+.001736,i<3?.501953:.001953)
    }
    show(0)
    const signs=k.tex(1024,512,g=>{
       const {PI}=Math
       function band(x,y,h,title,spacing){
          g.fillStyle='#172435';g.fillRect(x,y,512,h)
          g.fillStyle='#c18a41'
          for(let v of [3,h-7])g.fillRect(x+7,y+v,498,3)
          g.textAlign='center';g.textBaseline='middle'
          g.font='bold '+spacing+'px Georgia';g.fillStyle='#f7db94'
          g.fillText(title,x+256,y+h*.5+1,464)
       }
       band(0,0,84,'THE MAKING OF AN ICON',37)
       band(512,0,84,'MODEL + TOWER AT NIGHT',34)
       band(0,84,62,'350  FIFTH  AVENUE',34)
       band(512,84,62,'NEW  YORK   ·   1931',34)
       for(let j=0;j<6;j++){
          const y=146+j*61
          band(0,y,61,'0'+(j+1)+'    /    '+plates[j].toUpperCase(),30)
          band(512,y,61,designs[j][0].toUpperCase(),32)
          for(let i=0;i<3;i++){
             g.fillStyle='#'+designs[j][i+1].toString(16).padStart(6,'0')
             g.beginPath();g.arc(545+i*24,y+30,8,0,PI*2);g.fill()
          }
       }
    })
    const gold=new T.MeshStandardMaterial({map:signs,emissiveMap:signs,emissive:0xffffff,emissiveIntensity:.326,roughness:.549})
    gold.name='Empire · exhibition labels'
    const led=new T.MeshStandardMaterial({color:0x382f29,metalness:.389,roughness:.392})
    led.name='Empire · model lights'
    led.userData.noShadow=true
    const {newLight,oldLight,wave}=towerLights(k)
    led.customProgramCacheKey=()=>'esb-model-lights-1'
    led.onBeforeCompile=s=>{
       palette(k,s)
       s.uniforms.esBase={value:datum+.486}
       s.vertexShader='uniform float esBase; varying float esHeight;\n'+s.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n esHeight=clamp((position.y-esBase)/7.407,0.,1.);')
       s.fragmentShader='varying float esHeight;\n'+
          s.fragmentShader.replace('#include <opaque_fragment>',`
             float lo=smoothstep(.39,.43,esHeight);
             float hi=smoothstep(.709,.745,esHeight);
             outgoingLight+=esPalette(esHeight,lo,hi)*(1.55+.43*lo+.22*hi);
             #include <opaque_fragment>`)
    }
    k.inMotion?.(led)
    const control=signs.clone()
    control.repeat.set(.493,.1093)
    control.offset.set(.5035,1-(146+58.5)/512)
    const plaque=new T.MeshBasicMaterial({map:control})
    plaque.name='Empire · current model lighting'
    const menu={label:'',trigger(){
       const now=k.time.value
       if(now-revision.last<.253)return
       revision.last=now
       if(revision.upper){
          show((revision.page+1)%6)
       }else{
          const j=revision.theme=(revision.theme+1)%designs.length
          for(let i=0;i<3;i++){
             oldLight[i].copy(newLight[i])
             newLight[i].set(designs[j][i+1])
          }
          wave.value=now
          control.offset.y=1-(146+j*61+58.5)/512
       }
    }}
    const d={k,b,datum,pictures,screen,gold,led,plaque,menu,revision,newLight,oldLight,wave}
    visits.set(key,d)
    return d
 }
 function galleryStop(k,x,z,eye){
    if(x< -487||x> -467||z< -3148||z> -3139)return null
    const d=visits.get(k.shared||k)
    if(!d)return null
    const {b,datum,menu,revision:s}=d
    const [u,v]=CityGeo.rotate(x-b.x,z-b.z,-b.ry)
    const reach=u-visitX,lateral=Math.abs(v-visitZ),y=eye-1.655-datum
    if(lateral>2.197)return null
    if(reach>8.163&&reach<12.473&&Math.abs(y-rise)<.324){
       s.upper=false
       menu.label='Light the model and tower · '+designs[(s.theme+1)%designs.length][0]
    }else if(reach>stairEnd-.036&&reach<22.193&&Math.abs(y-high)<.324){
       s.upper=true
       menu.label='Next slide · '+plates[(s.page+1)%6]
    }else return null
    return menu
 }
 // All four exhibit axes, both stairs and the two call points stay open.
 // These placements use the same axes and floor datums as the built rooms.
 const people=[
    [11.516,-1.791,rise,1.061],[11.826,1.785,rise,2.056],
    [8.711,5.386,rise,-.537],[4.549,-5.182,rise,2.746],
    [19.582,-1.927,high,-.841],[19.913,1.781,high,-2.269],
    [23.369,1.984,high,1.534],[23.191,-1.936,high,1.689],[22.46,.643,high,1.872]
 ].map(([x,z,h,a])=>[visitX+x,visitZ+z,h,a,'spectator'])
 people.push([47.664,-.851,rise,1.434,'desk'],[47.554,.931,rise,1.735,'desk'],
    [51.427,-1.174,rise,-1.369,'order'],[58.768,3.072,rise,-1.718,'spectator'])
 window.EmpireVisit={stop:galleryStop,visits,plates,designs,people}
 function build(k,b,lod=0){
   if(!lod)phases(k,function interiorMaterials(){prepare(k)},function lobbyAndTower(){assemble(k,b,lod)})
   else assemble(k,b,lod)
 }
 function assemble(k,b,lod){
   const T=k.T,near=lod===0,far=lod>=2,set=resources(k,near,far),strip=far?set.strip:set.sash,type=set.type
   const box=k.box,plane=k.plane,G=k.group
   const W=Math.min(b.w,128.43),D=b.depth,X=(b.w-W)/2
   const lit=near?(resources(k,true).lit ||= new T.MeshStandardMaterial({color:0xffda9d,roughness:.43,emissive:0xffca7c,emissiveIntensity:1.28})):null
   const stone=far?set.limestone||0xd5c8b6:set.plate,chrome=near?k.finish('steel'):0xb7b7b2
   const pale=0xd3c5b3,ash=0xb5a899,dark=0x29272a,black=0x181719,silver=0xbabbb9
   const glass=near?k.finish('glass'):0x405360,shop=near?k.finish('shopglass'):glass
   const r=k.rng(1015862)
   // Rectangular textured front with custom UV interval. k.add synchronously
   // copies the attributes, so all of the glazing can use one scratch quad.
   const q=new T.PlaneGeometry(),M=new T.Matrix4()
   function panel(x,y,z,w,h,mat,u0,v0,u1,v1){
     q.attributes.uv.array.set([u0,v1,u1,v1,u0,v0,u1,v0])
     k.add(q,mat,M.makeScale(w,h,1).setPosition(x,y,z))
   }
   function name(id,x,y,z,w,h){
     panel(x,y,z,w,h,type,0,1-(id+.98)/labels.length,1,1-(id+.02)/labels.length)
   }
   function vertical(x,z,w,d,lo,hi,m){box(x,(lo+hi)/2,z,w,hi-lo,d,m)}
   function faces(w,d,cb){
     for(const s of both){
       G(0,0,s*d/2,s===1?0:PI,()=>cb(w,s===1?'33':'34'))
       G(s*w/2,0,0,s*PI/2,()=>cb(d,s===1?'5':'rear'))
     }
   }
   // Window ribbons and stone are adjacent faces (no decals over a coplanar
   // shaft, particularly important at city-view distances).
   const folded=new T.BufferGeometry(),fpos=new Float32Array(9),fnorm=new Float32Array(9)
   folded.setAttribute('position',new T.BufferAttribute(fpos,3))
   folded.setAttribute('normal',new T.BufferAttribute(fnorm,3))
   folded.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1]),2))
   const f1=new T.Vector3(),f2=new T.Vector3()
   function facet(a,b,c,m){
      fpos.set(a,0);fpos.set(b,3);fpos.set(c,6)
      f1.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
      f2.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
      f1.cross(f2).normalize()
      for(let i=0;i<3;i++)f1.toArray(fnorm,i*3)
      k.add(folded,m)
   }
   function fanlight(x,y,w,h){
      // Fold the metal in alternating valleys and ridges instead of
      // drawing a row of rectangular stripes. Every third flute crests.
      const n=near?18:10
      const point=i=>{
         const a=i*PI/n,gap=i%2
         return [x+w*.496*Math.cos(a),y+h*(.144+(.851-.118*gap)*Math.sin(a)),gap?.108:.265]
      }
      for(let i=0;i<n;i++){
         const a=point(i),b=point(i+1)
         facet([x,y-.118,.227],a,b,i%2?chrome:0x9ea6ad)
         if(near)facet(a,[a[0],a[1],.024],b,ash)
      }
      for(let s of both){
         const p=x+w*.244*s
         for(let j=-2;j<=2;j++){
            let a=[p-.059*w,y,.16],b=[p+.059*w,y,.161]
            facet(a,b,[p+w*j*.115,y+h*.216,.217],j%2?chrome:0x818991)
         }
      }
   }
   function ribbons(w,a,b,n,counts,caps=false,fan=false){
      const mid=(a+b)/2,h=b-a,total=counts.reduce((t,c)=>t+c+1.45,0)
      let l=-w/2,last=l
      for(const c of counts){
        const pitch=(c+1.45)*w/total,x=l+pitch/2
        const sw=Math.min(1.73*c,pitch*.68),f=Math.floor(r()*223)/4,v=Math.floor(r()*8)/8
        const end=x-sw/2
        plane((last+end)/2,mid,0,end-last,h,stone)
        const fold=(fan||caps&&c>=2)&&n>=4&&!far,cap=fold?Math.min(2.46,sw*.581):(caps ? .78 : 0)
        panel(x,mid-cap/2,0,sw,h-cap,strip,f,v,f+c/4,v+n/8)
        if(cap)plane(x,b-cap/2,0,sw,cap,fold?stone:0x938d82)
        if(!far){
           for(let i=0;i<=c;i++){
             const xx=x+(i/c-.5)*sw
             if(near&&(i===0||i===c))box(xx,mid-cap/2,.067,.094,h-cap,.15,chrome)
             else plane(xx,mid-cap/2,.13,.108,h-cap,silver)
           }
           if(fold){
             fanlight(x,b-cap,sw,cap)
             if(near)for(let side of both){
                 const xx=x+side*(sw/2+.108)
                 box(xx,mid,.083,.158,h,.184,stone)
                 plane(xx,mid,.184,.039,h,ash)
             }
           }else if(caps){
             box(x,b-.38,.072,sw+.16,.78,.16,0x887f72)
             box(x,b-.31,.178,sw+.07,.50,.09,chrome)
             if(near)for(let j=-2;j<=2;j++)
               plane(x+j*.175*sw,b-.46,.31,.098,.73-.14*Math.abs(j),silver)
           }
        }
        last=x+sw/2;l+=pitch
      }
      plane((last+w/2)/2,mid,0,w/2-last,h,stone)
   }
   const H=22.3, deck=1050*.3048
   // Each H-shaped plan consists of contiguous non-overlapping rectangles.
   // [start floor, end floor, wings from centre out, EW bays]
   const tiers=[
     [6,21,[[20,32.1,'222'],[22.75,46.1,'211211'],[12.75,41.15,'22']],'122222221'],
     [21,25,[[20,32.1,'222'],[22.75,46.1,'211211']],'111121111'],
     [25,30,[[20,32.1,'222'],[18.2,41.15,'232'],[4.55,38.6,'2']],'2222222'],
     [30,72,[[20,32.1,'222'],[18.2,41.15,'232']],'2222222'],
     [72,81,[[20,32.1,'222'],[15.4,35.8,'232']],'122221'],
     [81,85,[[20,32.1,'222'],[11.2,32.1,'121']],'12221'],
     [85,86,[[35.6,24,'11111']],'1111']
   ]
   const y=f=>H+(deck-H)*(f-6)/80
   function tier([floor,top,parts,ends]){
        const a=y(floor),b=y(top),m=(a+b)/2,n=top-floor
        function wingPair(i,start,prev){
          const [w,d,count]=parts[i],x=start+w/2
          const side=i?[1,-1]:[1]
          for(const orient of side){
            if(top!==86||!near)plane(x*orient,b,0,w,d,near?k.finish('concrete'):0x898884,0,-PI/2)
            for(const s of both){
              G(x*orient,0,s*d/2,s<0?PI:0,()=>{
                let line=count.split('').map(Number)
                if(orient*s<0)line.reverse()
                ribbons(w,a,b,n,line,(i!==0||top>=85)&&!far,!i&&top===85)
                if(!far&&(i||top>=85))box(0,b-.048,.012,w,.1,.27,chrome)
                if(near&&i&&top!==25){
                  box(0,b+.04,-.122,w,.122,.32,ash)
                  box(0,b+.119,-.124,w,.064,.372,silver)
                }
              })
              const diff=d-prev
              if(i&&Math.abs(diff)>.025){
                const dir=diff>0?-orient:orient
                G(orient*start,0,s*(d+prev)/4,dir*PI/2,()=>{
                   if(Math.abs(diff)>5)ribbons(Math.abs(diff)/2,a,b,n,[1])
                   else plane(0,m,0,Math.abs(diff)/2,b-a,stone)
                })
              }
            }
          }
        }
        // Bind offsets by value so an interrupted build can resume on the
        // next pair of wings, with its own setback and window orientation.
        let start=-parts[0][0]/2,prev=0
        for(let i=0;i<parts.length;i++){
          const offset=start,depth=prev
          if(near)phases(k,function shaftWings(){wingPair(i,offset,depth)})
          else wingPair(i,offset,depth)
          start+=parts[i][0];prev=parts[i][1]
        }
        phases(k,function shaftEnds(){for(const s of both)G(s*start,0,0,s*PI/2,()=>{
          ribbons(prev,a,b,n,ends.split('').map(Number),!far)
          if(!far)box(0,b-.05,0,prev,.1,.24,chrome)
          if(near){
            box(0,b+.04,-.122,prev,.122,.32,ash)
            box(0,b+.119,-.124,prev,.064,.372,silver)
          }
        })})
   }
   function engineering(){
      // Outboard service roofs above the six-storey shoulders. Upper
      // perimeter ledges are narrow and mainly carry the aiming lights.
      const zinc=near?k.finish('zinc'):0x828588
      function bank(w,d,h){
         box(0,.138,0,w+.22,.276,d+.19,dark)
         box(0,.262+h*.5,0,w,h,d,zinc)
         box(0,.276+h,0,w+.139,.134,d+.108,0xafb2af)
         if(!near)return
         for(const s of both){
            plane(0,.28+h*.49,s*(d*.5+.003),w-.24,h*.71,0x30363b,s===1?0:PI)
            for(let i=1;i<7;i++)plane(0,.28+h*(.136+i*.103),s*(d*.5+.024),w-.24,.045,0x757879,s===1?0:PI,-.24)
            for(let i=-1;i<=1;i++)box(i*w*.293,.246+h*.49,s*(d*.5+.067),.094,h,.106,zinc)
         }
         const count=Math.floor(w/1.486)
         for(let i=0;i<count;i++){
            const x=w*((i+.5)/count-.5)
            k.rod(x,.33+h,0,x,.41+h,0,.627,dark,12)
            k.rod(x,.374+h,0,x,.488+h,0,.122,chrome,6)
            for(let j=-2;j<=2;j++)plane(x,.42+h,j*.18,1.188-j*j*.053,.052,0x5a6063,0,-PI/2)
         }
      }
      for(let s of both){
        G(39.531*s,y(21),0,s*PI/2,()=>{
           for(let i=0;i<3;i++)G((i-1)*12.6,0,i===1?-2.71:1.21,0,()=>bank(i===1?8.2:5.45,3.17,i===1?2.86:1.56))
           box(0,.6,-.472,26,.984,1.21,zinc)
           if(near){
              for(let i=-10;i<=10;i++)box(i*1.16,.6,-.472,.064,1.049,1.292,0x737678)
              box(0,.315,4.761,37.5,.347,.238,0x665d52)
              for(let i=-14;i<=14;i+=4)box(i,.204,4.761,.203,.408,.429,black)
           }
        })
        for(let t of both){
           G(s*19.84,y(25),t*21.756,t<0?PI:0,()=>{
             box(0,.13,.984,19.476,.254,.275,stone)
             box(0,.281,.984,19.551,.059,.382,chrome)
             if(near)for(let i=-3;i<=3;i++)light(i*2.539)
           })
           if(near){
              G(29.876*s,y(30),t*8.83,s*PI/2,()=>bank(4.96,1.82,1.85))
              G(18.262*s,y(72),t*19.053,t<0?PI:0,()=>{for(let j=-2;j<=2;j++)light(j*2.8)})
           }
        }
        if(near)for(let [f,x0] of [[72,26.87],[81,23.08],[85,19.75]]){
           G(s*x0,y(f),0,s*PI/2,()=>{
              for(let j=-4;j<=4;j++)light(j*3.133)
           })
        }
      }
      function light(x){
        box(x,.168,0,.436,.326,.255,0x43474c)
        box(x,.388,0,.744,.557,.345,0x616970,0,.873)
        plane(x,.528,-.121,.618,.458,0xc0c8c7,PI,-.873)
      }
   }
   function placard(i,x,y,z,w,h){
     panel(x,y,z,w,h,set.directory,.002,(15.04-i)/16,.498,(15.96-i)/16)
   }
   function elevator(dest,glazed=false){
      const edge=glazed?chrome:set.ebony
      const back=glazed?set.clear:0x42494f
      // Pairs of bronze and stainless jambs with inset doors. The 102nd
      // floor elevator enclosure uses a separate transparent return.
      box(0,1.287,0,2.198,2.572,.163,back)
      for(const s of both){
         const x=s*.41
         if(!glazed)box(x,1.116,.097,.807,2.233,.09,0x82868a)
         if(glazed){
           plane(x,1.19,.151,.754,1.812,set.clear)
           for(let t of both)box(x+t*.369,1.11,.136,.057,2.214,.093,chrome)
           box(x,.152,.134,.784,.263,.092,0x4b5054)
           box(x,2.153,.134,.784,.129,.092,chrome)
           box(x,.974,.197,.755,.057,.087,silver)
           box(x,.414,.174,.736,.036,.076,silver)
           box(x,2.078,.173,.745,.041,.077,chrome)
         }else{
           for(let j=0;j<5;j++)box(x+s*(j-2)*.107,1.122,.144,.016,2.191,.013,j%2?0x737679:0x9b9c98)
           box(x+s*.292,1.118,.154,.013,2.222,.017,lit)
         }
         box(s*.894,1.143,.143,.131,2.286,.183,edge)
         box(s*.854,1.144,.244,.034,2.282,.036,chrome)
         box(s*1.124,1.266,.136,.181,2.534,.184,chrome)
         box(s*1.236,1.218,.093,.049,2.44,.066,lit)
         box(s*1.019,1.193,.204,.106,.438,.061,dark)
         const q=dest===102?14:dest===2?15:13
         placard(q,s*1.019,1.271,.241,.097,.047)
         k.rod(s*1.019,1.151,.238,s*1.019,1.151,.257,.041,chrome,9)
         k.rod(s*1.019,1.151,.259,s*1.019,1.151,.268,.022,lit,9)
      }
      box(0,2.268,.143,1.889,.069,.178,chrome)
      box(0,.013,.225,1.921,.026,.286,chrome)
      const h=glazed&&dest===86?2.171:2.417
      box(0,h,.157,2.084,.269,.083,dark)
      placard(dest===102?1:dest===86?0:2,0,h,.212,2.044,.244)
   }
   function elevatorLobby(){
      for(let s of both){
         G(s*5.73,high,-depthV+.288,0,()=>{
           elevator(86)
           for(let j=-3;j<=3;j++){
            let h=1.519-.244*Math.abs(j)
            box(j*.15,2.632+h*.5,.059,.101,h,.077,0x686f7b)
            box(j*.15,2.613+h*.5,.112,.024,h*.85,.012,lit)
           }
         })
      }
      box(0,high+4.257,-depthV+.083,7.271,.756,.265,0x14232e)
      placard(12,0,high+4.257,-depthV+.242,6.871,.721)
   }
   function scopes(x,z,a){
     // Dark yoke and foot ring, with a bright scalloped viewer head. The
     // castings are aligned to the original collision discs and scope feet.
     G(x,0,z,a,()=>{
       const R=k.rod,cast=0x333332
       const pedestal=new T.LatheGeometry([[.205,0],[.205,.046],[.144,.068],[.12,.122],[.077,.164],[.077,.948],[.109,.988],[.109,1.081],[.074,1.111],[.075,1.182]].map(p=>new T.Vector2(...p)),12)
       k.add(pedestal,cast)
       for(let h of [.128,.977,1.07])R(0,h,0,0,h+.022,0,.112,chrome,9)
       k.add(new T.TorusGeometry(.245,.021,5,16).rotateX(PI/2).translate(0,.302,0),black)
       for(let i=0;i<3;i++)G(0,0,0,PI*2*i/3,()=>box(0,.302,.147,.035,.041,.182,cast))
       box(0,1.122,0,.107,.154,.122,black)
       box(0,1.116,-.067,.081,.118,.018,chrome)
       box(0,1.135,-.079,.052,.011,.016,dark)
       // A smooth egg-shaped casting rather than a rectangular housing.
       const head=new T.LatheGeometry([[.001,-.222],[.088,-.172],[.161,-.042],[.176,.049],[.151,.118],[.076,.167],[.001,.171]].map(p=>new T.Vector2(...p)),16)
       head.scale(1,1,.756);head.rotateX(-.154);head.translate(0,1.48,.002)
       k.add(head,chrome)
       box(0,1.436,-.13,.105,.088,.035,0x3e5056,0,-.12)
       box(0,1.411,-.148,.096,.011,.012,silver)
       for(let s of both){
          R(.032*s,1.136,0,.174*s,1.287,0,.031,cast,6)
          R(.174*s,1.284,0,.204*s,1.505,0,.03,cast,6)
          R(.15*s,1.503,0,.235*s,1.503,0,.049,black,9)
          R(.228*s,1.503,0,.244*s,1.503,0,.032,chrome,8)
          const d=.071*s
          R(d,1.517,.081,d,1.484,.165,.076,chrome,10)
          R(d,1.491,.158,d,1.477,.192,.057,black,9)
          R(d,1.479,.187,d,1.476,.201,.046,glass,9)
          R(d*.668,1.518,-.106,d*.668,1.539,-.181,.043,chrome,10)
          R(d*.668,1.539,-.176,d*.668,1.541,-.194,.031,black,9)
          R(d*.668,1.541,-.192,d*.668,1.543,-.197,.017,glass,8)
       }
     })
   }
   function terrace(){
     // The steel cage has a clear diamond-net viewing strip below the
     // spring line. Bars curve back overhead to a continuous round top rail.
     // Use indexed, open-ended sections for the repeating metalwork.
     function hook(radius){
       const p=[],n=[],idx=[],turns=k.eco?[0,.747,1.423]:[0,.435,.947,1.423]
       for(let i=-1;i<turns.length;i++){
         const a=i<0?0:turns[i],c=Math.cos(a),s=Math.sin(a)
         for(let j=0;j<4;j++){
           const t=j*PI/2+PI/4,dx=Math.cos(t),dz=Math.sin(t)
           p.push(dx*radius,(i<0?1.927:2.773+.528*s)+radius*dz*s,-.103-.528*(1-c)+radius*dz*c)
           n.push(dx,dz*s,dz*c)
           if(i<0)continue
           const q=i*4+j,h=i*4+(j+1)%4
           idx.push(q,q+4,h,h,q+4,h+4)
         }
       }
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3))
       g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
       g.setIndex(idx)
       return g
     }
     const bar=hook(.0121),standard=hook(.026),steel=0x838589
     const cable=new T.CylinderGeometry(.0066,.0066,1,4,1,true)
     const mat=new T.Matrix4()
     function lattice(x,y,X,Y,z){
       const h=Math.hypot(X-x,Y-y)
       mat.makeRotationZ(Math.atan2(x-X,Y-y)).scale(f1.set(1,h,1)).setPosition((x+X)/2,(y+Y)/2,z)
       k.add(cable,0x696663,mat)
     }
     faces(35.1,23.65,(w,side)=>{
       box(0,.353,-.093,w,.751,.398,stone)
       box(0,.74,-.099,w+.04,.061,.428,ash)
       box(0,.812,-.109,w,.087,.494,stone)
       box(0,.102,-.316,w,.117,.092,0x595550)
       box(0,1.96,-.104,w,.042,.044,chrome)
       box(0,1.936,-.121,w,.02,.049,0x484849)
       k.rod(-w/2,3.296,-.554,w/2,3.296,-.554,.042,chrome,8)
       const count=Math.ceil(w/1.881),span=w/count,rods=k.eco?6:7
       for(let j=0;j<count;j++){
          const x=(j-count/2)*span
          const L=.856,U=1.943,mid=1.399
          for(let i=0;i<rods;i++){
            const u=x+i*span/rods
            k.add(i?bar:standard,steel,mat.makeTranslation(u,0,0))
          }
          box(x,1.386,-.103,.041,1.147,.042,chrome)
          box(x,.883,-.185,.071,.064,.364,chrome)
          box(x,.766,-.361,.074,.208,.021,chrome)
          box(x,1.904,-.13,.07,.157,.038,steel)
          box(x,3.296,-.521,.076,.087,.123,steel)
          if(!k.eco){
            box(x,.794,-.373,.029,.028,.016,dark)
            box(x,1.878,-.153,.031,.031,.012,silver)
          }
          for(let s of both){
            const A=s===1?L:U,B=s===1?U:L,Z=-.103+s*.008
            lattice(x,A,x+span,B,Z)
            lattice(x,mid,x+span/2,B,Z)
            lattice(x+span/2,A,x+span,mid,Z)
          }
       }
       G(0,.54,-.321,PI,()=>{
         box(0,0,0,1.149,.198,.036,dark)
         placard(side==='34'?3:side==='33'?4:side==='5'?5:6,0,0,.028,1.121,.169)
       })
     })
     bar.dispose();standard.dispose();cable.dispose()
     phases(k,...finders.map(([x,z],i)=>function binoculars(){
        scopes(x,z,PI-sightlines[i][1])
     }))
   }
   function access(){
     const darkBlue=0x202c39
     // Express cars at the south end, glass transfer to 102 at the north.
     box(0,1.594,0,13.167,3.198,7.028,darkBlue)
     faces(13.17,7.048,(w,side)=>{
       const lift=side==='33'||side==='34',n=lift?4:2
       const tag=side==='34'?10:side==='33'?11:7
       const c=side==='34'?0:side==='33'?1:side==='5'?2:3
       const gap=lift?1.324:0,step=(w*.5-gap)/n
       for(let s of both){
        for(let j=0;j<n;j++){
         const x=(gap+step*(j+.5))*s
         box(x,1.553,.046,step-.034,3.061,.099,j%2?0x344553:0x2d3946)
         box(x-s*step*.5,1.461,.097,.041,2.81,.036,chrome)
         if(lift&&j>0)continue
         if(j===0&&s<0){
           box(x,1.507,.11,1.135,1.178,.046,black)
           panel(x,1.509,.148,1.085,1.085,set.directory,.502+(c%2)*.25,.252-Math.floor(c/2)*.25,.748+(c%2)*.25,.498-Math.floor(c/2)*.25)
         }else{
           if(!j){
             box(x,1.497,.135,1.017,1.613,.051,0x191e24)
             for(let l=-4;l<=4;l++){
               const h=1.041-.143*Math.abs(l)
               box(x+.076*l,1.119+h*.5,.182,.051,h,.047,l%2?chrome:0xd0a15f)
             }
             placard(7,x,.983,.193,.944,.139)
           }else for(let y=0;y<7;y++){
             const h=.347+(8-y)*.17
             box(x+(y-3)*.101,1.6,.106,.052,h,.045,y%2?chrome:0x6e6c67)
           }
         }
        }
       }
       if(lift){
          elevator(side==='34'?102:2,side==='34')
         if(side==='34')for(let j=-4;j<=4;j++){
           const h=1.064-.158*Math.abs(j)
           box(j*.11,.751+h*.5,.034,.035,h,.019,j%2?lit:chrome)
         }
          for(let s of both)for(let j=0;j<2;j++){
            const x=(3.616+1.743*j)*s
            box(x,1.288,.187,1.533,2.558,.146,0x22272d)
            for(let f of both){
              box(x+f*.365,1.155,.251,.708,2.297,.04,chrome)
              box(x+f*.716,1.159,.283,.049,2.312,.046,silver)
            }
            box(x,2.436,.291,.321,.086,.021,lit)
          }
       }
       box(0,2.94,.098,w,.413,.168,dark)
       placard(tag,0,2.935,.197,3.107,.319)
       box(0,3.175,.123,w,.053,.121,lit)
     })
   }
   function enclosure(){
     // Framed stepped returns at each exit, with a clean, 2.4 m opening.
     faces(26.3,19.1,(w,side)=>{
       const n=w>21?8:6,bay=(w*.5-1.426)/n,heater=0x71311d
       box(0,2.965,0,w+.048,1.057,.325,stone)
       box(0,3.539,0,w+.061,.192,.477,chrome)
       box(0,3.173,.181,w+.081,.064,.108,ash)
       for(let s of both){
          const a=s*(w*.25+.71),length=w*.5-1.42
          box(a,.344,0,length,.692,.291,stone)
          box(a,.69,0,length,.043,.385,chrome)
          box(a,1.147,0,length,.068,.209,chrome)
          for(let j=0;j<n;j++){
             const x=s*(1.426+(j+.5)*bay)
             plane(x,1.564,.021,bay-.015,1.754,set.clear)
             box(x+s*bay*.5,1.567,0,.093,1.79,.161,chrome)
             if(j%2===0){
               // Radiant heaters face down and away from the glazing.
               box(x,2.981,.224,1.227,.238,.279,dark,0,.417)
               box(x,2.908,.369,1.167,.166,.038,heater,0,.417)
               for(let n=-1;n<=1;n++)box(x,2.898+n*.044,.399+n*.018,1.116,.011,.009,0xd58252)
             }
          }
          box(s*1.33,1.232,0,.186,2.469,.337,chrome)
          box(s*1.211,1.13,.24,.024,2.252,.783,set.clear)
          for(let H of [.131,2.211])box(s*1.211,H,.24,.066,.091,.831,chrome)
          for(let d of [-.109,.606])box(s*1.211,1.152,d,.069,2.237,.073,chrome)
          box(s*1.211,.819,.24,.058,.059,.787,silver)
          box(s*1.172,1.235,.516,.032,.544,.041,silver)
       }
       box(0,2.507,.124,2.795,.185,.477,chrome)
       box(0,.012,0,2.464,.027,.411,chrome)
       for(let s of both){
          G(0,2.812,s*.207,s<0?PI:0,()=>{
            box(0,0,0,2.634,.348,.052,dark)
            placard(s>0?7:8,0,0,.034,2.592,.296)
          })
       }
       const ledge=w>21?2.294:2.37
       box(0,3.141,-ledge,w-4.56,.099,.205,lit)
       const sections=w>21?11:7,space=(w-5.4)/sections
       for(let i=0;i<sections;i++){
         const t=space*(i+.5-sections*.5)
         box(t,3.166,-1.246,space-.023,.031,2.059,0xc5c4bc)
         if(i%2===0){
           box(t,3.128,-1.141,.724,.065,.308,dark)
           box(t,3.092,-1.141,.664,.026,.257,lit)
         }
       }
       for(let j=-1;j<=1;j++)
         box(0,3.172,-ledge-.228-j*.484,w-5.4,.051,.037,chrome)
     })
   }
   function observatory(){
     set.datum.copy(k.frame()).invert()
     G(0,deck86,0,0,()=>{
       box(0,-.081,0,35.59,.155,23.987,0x585650)
       plane(0,0,0,35.58,23.971,set.tiles,0,-PI/2)
       box(0,3.397,0,26.184,.431,19.03,0xb7b6b4)
       phases(k,terrace,access,enclosure)
     })
   }

   function crown(){
     G(0,deck102,0,0,()=>{
       const N=24,turn=2*PI,reach=5.97,ht=2.438
       const glaze=2*reach*Math.tan(PI/N),graphite=0x282a2d
       const slab=(r,y,h,m)=>k.rod(0,y-h*.5,0,0,y+h*.5,0,r,m,48)
       slab(6.17,-.127,.239,graphite)
       const floor=new T.CircleGeometry(6.126,48).rotateX(-PI/2)
       k.add(floor,set.tiles)
       slab(6.13,2.604,.284,0x4d5052)
       slab(5.646,2.482,.053,0xa3a198)
       slab(4.861,2.468,.067,graphite)
       slab(4.637,2.424,.048,0x6c6b68)
       slab(3.123,2.388,.061,graphite)
       for(let j=0;j<N;j++){
          G(0,0,0,j*turn/N,()=>{
            // Structural fins on the glass perimeter and suspended warm ring.
            plane(0,ht*.5+.032,reach,glaze,ht,set.clear)
            box(-glaze*.5,1.233,reach,.108,2.485,.303,chrome)
            box(-glaze*.5,1.236,reach-.16,.155,2.472,.041,silver)
            box(0,.077,reach,glaze+.01,.117,.337,graphite)
            box(0,ht,reach,glaze+.024,.111,.345,chrome)
            // The new top deck has uninterrupted floor-to-ceiling glass.
            // Narrow compression gaskets sit inside each brushed reveal.
            for(let t of both){
               box(t*(glaze*.5-.069),1.239,reach-.033,.023,2.31,.14,graphite)
               box(t*(glaze*.5-.084),1.239,reach-.103,.016,2.306,.034,0xb0ada3)
            }
            box(0,.136,reach-.095,glaze-.126,.028,.157,chrome)
            box(0,.089,reach-.185,glaze-.127,.072,.016,0x646869)
            box(0,2.345,reach-.077,glaze-.115,.056,.124,graphite)
            if(!(j%3)){
              box(-glaze*.47,1.254,reach-.298,.139,2.477,.212,graphite)
              box(-glaze*.47,1.254,reach-.415,.171,2.477,.036,chrome)
              for(let s of both)box(-glaze*.47+s*.052,1.254,reach-.446,.018,2.487,.023,0x77777a)
            }
            box(0,2.446,5.391,1.433,.043,.085,lit)
            box(0,2.356,3.041,.819,.052,.049,lit)
            if(j%2===1){
              box(0,2.395,3.803,.102,.143,1.548,graphite)
              box(0,2.328,3.827,.157,.047,1.464,0x9d9b97)
            }
            if(j%6===0){
              G(0,.087,5.765,PI,()=>{
                box(0,0,0,.949,.139,.066,graphite)
                placard([4,5,3,6][j/6],0,0,.045,.913,.106)
              })
            }
          })
       }
       // The upper elevator is wrapped in glass and steel, with the
       // counterweight guides, tracks and car visible behind the returns.
       for(let s of both){
         for(let t of both){
           box(1.593*s,1.194,t*1.711,.252,2.39,.252,chrome)
           box(1.593*s,1.194,t*1.843,.398,2.39,.056,silver)
           box(1.475*s,1.193,t*1.497,.083,2.39,.179,graphite)
           k.rod(1.412*s,0,t*1.39,1.412*s,2.44,t*1.39,.047,chrome,8)
         }
         G(1.639*s,0,0,s*PI/2,()=>{
           plane(0,1.151,0,3.181,2.266,set.clear)
           for(let x of [-.593,.593])box(x,1.143,0,.068,2.289,.108,chrome)
           for(let h of [.106,.893,2.213])box(0,h,0,3.206,.114,.121,silver)
           for(let x of [-.654,.654]){
             box(x,1.327,-.294,.062,2.44,.075,graphite)
             box(x,1.306,-.351,.075,2.411,.047,chrome)
           }
         })
       }
       box(0,.847,1.698,3.127,1.693,.128,graphite)
       for(let j=-10;j<=10;j++){
         box(j*.14,.767,1.779,.032,1.253,.053,0x656969)
         box(j*.134,.782,1.594,.032,1.301,.061,j%2?0x30313a:0x666b73)
       }
       for(let s of both){
         box(s*1.325,.865,.015,.074,.103,3.107,chrome)
         box(s*1.259,.865,.015,.036,.081,2.931,lit)
         box(s*1.268,.174,.018,.271,.271,2.882,silver)
         for(let j=0;j<4;j++){
           box(s*1.316,1.485,.78+j*.108,.044,.963,.052,chrome)
         }
       }
       box(0,.994,1.588,2.863,.087,.11,chrome)
       box(0,2.161,-.133,2.884,.056,3.23,lit)
       plane(0,1.988,1.706,3.201,.701,set.clear)
       for(let s of both)box(.729*s,1.149,1.777,.064,2.294,.081,chrome)
       box(0,.124,0,2.969,.193,3.319,0x292b2c)
       box(0,2.262,0,3.323,.144,3.452,chrome)
       box(0,1.553,1.838,1.753,.339,.072,graphite)
       placard(1,0,1.554,1.883,1.711,.261)
       G(0,-.033,-1.904,PI,()=>elevator(86,true))
       for(let s of both)box(s*1.389,1.179,-1.885,.421,2.422,.103,chrome)
       // The small compass points true north, 28.97 degrees left of the street axis.
       const disc=new T.CircleGeometry(.507,40).rotateX(-PI/2),uv=disc.attributes.uv
       for(let i=0;i<uv.count;i++)uv.setXY(i,.5+.5*uv.getX(i),.5+.5*uv.getY(i))
       k.add(disc,set.directory,new T.Matrix4().makeRotationY(.50562).setPosition(0,.008,3.997))
     })
   }

   function summit(){
     const nickel=near?k.finish('steel'):set.alloy||0xbcbfc0,grey=set.silver||0x858b90,teal=near?set.roofGlass:set.teal||0x495961
     k.night?.light(0,1454*.3048,0,0xff3a18,3.1,'beacon')
     function post(y1,y2,r1,r2=r1,m=nickel,sides=far?10:24){
       const g=new T.CylinderGeometry(r2,r1,y2-y1,sides,1,y2-y1<.2)
       k.add(g,m,M.makeTranslation(0,(y1+y2)/2,0))
     }
     // Shallow cladding wings flare out from each corner of the cruciform mast.
     function wing(z,w,base,top){
       const shape=new T.Shape()
       shape.moveTo(-w/2,base);shape.lineTo(w/2,base);shape.lineTo(w/2,top-2)
       shape.lineTo(.72,top);shape.lineTo(-.72,top);shape.lineTo(-w/2,top-2)
       shape.closePath()
       const g=new T.ExtrudeGeometry(shape,{depth:1.6,bevelEnabled:false})
       k.add(g,z>10?nickel:z>8?0x9ea4a5:0xb2b5b3,M.makeTranslation(0,0,z-1.6))
       // Each exposed riser is a pressed, convex fan between two sloping
       // returns. Folded ribs catch the sun even in the aerial model.
       const low=z>10?base+.125:z>8?338.817:347.729
       const H=top-low,rim=w*.5-.104,N=near?5:3
       const colour=[0xadb1ae,0xc5c6bf,0x9a9e9c,0xc2c4c4,0xaeb2b0]
       for(const s of both){
          const joint=(i,t,rise=0)=>{
             const u=i/N,d=rim*u
             const y=top-.125-2*Math.max(0,d-.68)/(w*.5-.72)
             return [s*(.028+d*(.111+.889*t)),low+t*(y-low),z+.021+(.033+rise)*(1-.179*u)]
          }
          const front=(A,B,C,c)=>facet(A,s===1?B:C,s===1?C:B,c)
          for(let i=0;i<N;i++){
             const a=joint(i,0),b=joint(i,1),c=joint(i+1,1),d=joint(i+1,0)
             const l=joint(i+.5,0,.082),r=joint(i+.5,1,.082)
             const m=colour[(i+(z>10?0:1))%colour.length]
             front(a,l,r,m);front(a,r,b,m)
             front(l,d,c,chrome);front(l,c,r,chrome)
             if(!near)continue
             const dx=r[0]-l[0],dy=r[1]-l[1]
             box((l[0]+r[0])/2,(r[1]+l[1])/2,z+.128,.036,Math.hypot(dx,dy),.052,silver,0,0,-Math.atan(dx/dy))
          }
       }
       box(0,(top+low)/2,z+.087,.089,H,.135,chrome)
       if(near)for(let m=0;m<H-2.5;m+=1.524){
          for(const s of both){
             const len=rim-.07
             const y=low+.57+m
             plane(s*len*.5,y,z+.151,len,.016,0x747777)
             plane(s*(len-.041),y+.069,z+.159,.04,.04,0x767977)
          }
       }
       for(const s of both){
          const rise=top-base-2
          box(s*(w*.5-.048),base+rise*.5,z+.025,.134,rise,.236,chrome)
          const dx=w*.5-.72
          box(s*(.72+dx*.5),top-1,z+.025,.142,Math.hypot(2,dx),.227,nickel,0,0,s*Math.atan(dx*.5))
       }
     }
     if(!near&&!far){
       // Fence of the public terrace and the equipment plinths at floor 86.
       faces(35.1,23.65,w=>{
         box(0,deck+.29,-.12,w,.58,.28,stone)
         for(let j=0;j<3;j++)box(0,deck+.868+j*.826,-.07,w,.064,.075,chrome)
         const n=Math.round(w/2.4)
         for(let i=0;i<n;i++){
            const x=(i+.5)*w/n-w*.5
            box(x,deck+1.548,-.046,.059,2.052,.064,chrome)

         }

       })
     }
     for(let i=near?1:0;i<4;i++){
        const w=26.3-i*3.6,d=19.1-i*1.94,h=i?1.72:3.65
        const base=i?deck+3.65+(i-1)*1.72:deck
        box(0,base+h/2,0,w,h,d,i?nickel:stone)
        if(!far)faces(w,d,size=>{
          box(0,base+h*.51,.04,size,h*.47,.11,teal)
          if(near)for(let j=1;j<Math.ceil(size/.85);j++)plane(j*.85-size/2,base+h*.51,.19,.062,h*.52,chrome)
          box(0,base+h*.89,.18,size+.39,.18,.42,silver)

        })
     }
     const root=deck+8.8
     post(root,375.6,5.72,5.42,teal)
     for(let i=0;i<4;i++)G(0,0,0,PI*i/2,()=>phases(k,function lantern(){
        if(!far){
          for(const s of [-2,-1,0,1,2]){
             if(near)box(s*1.36,352.26,5.716,.119,46,.228,0xaaaeaf)
             else plane(s*1.36,352.26,5.83,.108,46,nickel)
          }
          if(near)for(let j=1;j<17;j++){
             plane(0,root+j*2.7-.29,5.68,5.51,.388,0x5f6467)
             if(j%3===1)for(let t of both){
                 box(t*1.21,root+j*2.7-.22,5.81,.465,.231,.224,0x434b53)
                 plane(t*1.21,root+j*2.7-.149,5.944,.411,.172,0xbbc0bc,0,-.444)
             }
          }
          for(let j=1;j<17;j++)plane(0,root+j*2.7,5.82,5.51,.102,nickel)
          box(0,352.33,5.53,5.42,46,.22,teal)
        }
        G(0,0,0,PI/4,()=>{
          box(0,352.26,5.11,4.28,46.56,2.15,set.alloy||0x9da09e)
          if(near)for(let j=-2;j<=2;j++){
             plane(j*.676,365.69,6.202,.639,17.52,j%2?0x8c9091:0xb1b3b1)
             for(let m=0;m<8;m++)plane(j*.676,358+m*2.11,6.211,.65,.042,grey)
          }
          if(far){
            box(0,340.2,6.71,4.12,22.5,2.34,nickel);box(0,334.35,8.54,3.66,11.2,1.36,nickel)
          }else{
            wing(7.47,4.32,root,357.2);wing(8.96,4.02,root,347.7);wing(10.1,3.9,root,338.8)
            box(0,352,6.19,.24,45,.3,grey)
          }
        })
     }))
     phases(k,function collar(){
       post(375.5,deck102-.196,6.24,6.24,grey)
       if(!near)post(deck102-.196,deck102+2.644,6.05,6.05,teal)
       post(deck102+2.644,385,5.22,4.66,nickel)
       post(385,390.2,4.66,2.19,grey)
       if(!far){
          for(const h of [374.9,375.38,376,377.28,379.13,380.687,383.505,384.94,385.32,390.02])
            post(h,h+.265,h>389?2.55:h>384?5.04:6.44,undefined,nickel)
          for(let i=0;i<24;i++)G(0,0,0,PI*i/12,()=>{
             if(!near)box(0,382.22,6.03,.168,2.892,.16,nickel)
             if(near){
                box(0,384.277,4.962,.107,1.416,.126,silver,0,-.294)
                box(0,387.59,3.46,.113,5.715,.13,0xadb2ae,0,-.444)
                if(i%3===0){
                   box(0,386.37,4.06,.90,.99,.42,dark,0,-.43)
                   plane(0,386.498,4.298,.808,.656,0x48515a,0,-.43)
                }
                if(i%2===1)box(0,376.904,6.219,.414,.244,.335,0x3e4548)
             }
          })
       }
     })
     function antenna(){
       // The restored lantern is largely free of transmitting equipment.
       // Above the former mooring cone the broadcast steelwork still forms
       // an open tower, with crest platforms, radomes and bundled feeders.
       const stages=[[390.2,2.13],[393.1,1.25],[414.1,1.1],[417,.78],[432.4,.57],[440,.25],[1454*.3048,.12]]
       for(let i=1;i<stages.length;i++){
          const [a,u]=stages[i-1],[b,v]=stages[i],dh=b-a
          const span=i===2&&!far
          post(a,b,span ? .553 : u,span ? .476 : v,i===2||i===4?0x6c6c6b:0xb3b0a6,far?6:12)
          if(!far&&i>2)for(let j=0;j<4;j++)G(0,0,0,PI*j/2,()=>{
             const slope=Math.atan((v-u)/dh),len=Math.hypot(dh,v-u)-(i===6 ? .007 : 0)
             box(0,(a+b)/2,(v+u)/2+.08,.121,len,.125,silver,0,slope)
             if(near&&i<6)for(let t=0;t<dh-1.78;t+=2.4){
                const dz=u+(v-u)*(t+1.2)/dh+.046
                box(0,a+t+1.2,dz,.392,1.729,.155,t>4?0xb4aaa4:0xcdcac2,0,slope)
             }
          })
          if(!far)for(let j=0;j<dh-1;j+=2.5){
            const rad=u+(v-u)*j/dh
            post(a+j,a+j+.19,rad+.22,rad+.22,j===0||j===10?0x883827:0xbfc0c0,10)
          }
          if(span)for(let s=0;s<4;s++)G(0,0,0,PI*s/2,()=>{
             const n=near?9:6,d=dh/n
             box(1.042,(a+b)/2,1.042,.169,dh,.162,chrome)
             if(near){
                box(.433,(a+b)/2,.684,.152,dh,.153,0x989382)
                box(.704,(a+b)/2,.684,.102,dh,.083,0x878379)
             }
             for(let j=0;j<n;j++){
                const y=a+d*(j+.5)
                const q=near?[1,-1]:[j%2?1:-1]
                for(const side of q)box(0,y,1.012+side*.051,.078,Math.hypot(2.07,d),.069,side===1?grey:silver,0,0,side*Math.atan(2.07/d))
                if(!near)continue
                box(0,y-d*.5,1.042,2.123,.082,.11,0x7a7571)
                if(s%2===0){
                   box(-1.033,y,1.048,.168,1.982,.74,grey)
                   box(-1.033,y,1.521,.452,1.771,.233,0xe6e0d4)
                   box(-1.033,y,1.641,.336,1.645,.075,silver)
                }else if(j<6){
                   box(.38,y,1.267,.141,.121,.75,grey)
                   box(.38,y,1.607,1.123,.135,.139,0x89898a)
                   for(const t of both)box(.38+.494*t,y,1.615,.116,.91,.126,0xb1a181)
                }
             }
          })
       }
       if(far)return
       for(const h of [392.79,403.61,413.77,416.42]){
          const f=h>416?1.31:2.094
          post(h,h+.131,f,f,0x6a6a66,16)
          if(!near)continue
          for(let i=0;i<12;i++)G(0,0,0,i*PI/6,()=>{
             box(0,h+.54,f-.091,.046,.97,.051,silver)
             box(0,h+1.018,f-.081,f*.526,.041,.048,0xa5a094)
             if(i%4===0)box(0,h+1.173,f-.071,.146,.228,.145,0xa53524)
          })
       }
       if(near)for(let i=0;i<8;i++)G(0,0,0,PI*i/4,()=>{
          k.rod(0,373.57,6.6,0,380.66,6.6,.062,chrome,6)
          box(0,373.93,6.1,.148,.152,1.21,chrome)
          box(0,376.8,6.1,.148,.119,1.27,chrome)
          box(0,380.52,6.166,.148,.091,1.27,chrome)
       })
       if(near)for(let i=0;i<4;i++)G(0,0,0,PI*i/2,()=>{
          for(const s of both){
             k.rod(s*6.625,327,6.41,s*6.625,332.76,6.41,.11,grey,6)
             box(s*6.55,329.417,6.45,1.472,.942,.585,grey)
             k.rod(s*6.55,329.417,6.51,s*6.55,329.417,6.93,.732,chrome,12)
          }
          for(let j=-1;j<=1;j++)
             box(j*1.4,328.42,6.68,.621,.442,.321,grey,0,-.54)
       })
     }
     phases(k,antenna)
   }
   function card(x,y,z,w,h,u,v,a,b){
     panel(x,y,z,w,h,set.retail,(u+2)/1024,1-(v+b-2)/2048,(u+a-2)/1024,1-(v+2)/2048)
   }
   function counterPrint(i,x,y,z,h){
      const w=h*.644
      box(x,y,z-.029,w+.051,h+.051,.042,0xb1946d)
      card(x,y,z,w,h,4+170*i,256,166,256)
   }
   function coffeePlant(x,z,h){
      const r=k.rod,a=h*.174
      r(x,.034,z,x,h*.37,z,a,0x9e7653,10)
      r(x,h*.366,z,x,h*.4,z,a*1.023,0xb49476,10)
      for(let angle of [-.23,1.38])G(x,h*.698,z,angle,()=>card(0,0,0,h*.693,h*.72,768,512,256,256))
   }
   function cafeCounter(x,z,w,mode){
      const brass=0xb6854b,ash=0xd5c6a9,r=k.rod
      // The island is dark striated stone on a recessed toe kick.
      box(x,.107,z,w-.11,.194,.699,0x292219)
      box(x,.534,z,w,.788,.782,set.ebony)
      box(x,.945,z,w+.058,.089,.839,set.honey)
      plane(x,.815,z+.405,w-.023,.015,brass)
      plane(x,.909,z+.406,w-.08,.022,lit)
      for(let s of both)plane(x+w*.333*s,.497,z+.407,.015,.69,brass)
      if(mode===0){
         // Espresso machine, portafilters, grinders, stacks of cups.
         box(x,1.178,z,.829,.372,.59,0x544e47)
         box(x,1.271,z+.223,.889,.195,.204,chrome)
         box(x,1.379,z,.863,.032,.581,ash)
         plane(x,1.29,z+.332,.586,.064,brass)
         for(let s of both){
           box(x+s*.216,1.133,z+.357,.096,.095,.098,dark)
           r(x+s*.533,1.014,z,x+s*.533,1.286,z,.072,chrome,8)
           r(x+s*.533,1.285,z,x+s*.533,1.491,z,.103,0x442419,8)
           r(x+s*.533,1.484,z,x+s*.533,1.518,z,.109,black,8)
           for(let j=0;j<2;j++)r(x+s*(.11+j*.106),1.393,z+.15,x+s*(.11+j*.106),1.521+j*.073,z+.15,.048,ash,7)
         }
      }else if(mode===1){
         // Glass pastry case with two pitched shelves and bread trays.
         const l=w*.809
         box(x,1.47,z+.091,l,.038,.498,ash)
         plane(x,1.234,z+.355,l,.458,set.clear)
         for(let s of both)box(x+s*l*.488,1.229,z+.33,.018,.458,.019,chrome)
         for(let n=0;n<2;n++){
            const y=1.039+n*.209
            box(x,y,z+.1,l,.034,.483,0x664325,0,.088)
            plane(x,y+.021,z+.351,l,.017,lit)
            for(let j=0;j<8;j++){
               const a=x+l*(j-3.5)/8
               box(a,y+.07,z+.159,l*.103,.071,.163,[0xb67433,0xc98346,0xe0a856,0x95421c][(j+n*2)%4],.103*(j%3-1),.111)
               if(j%2)plane(a-.064,y+.068,z+.362,.127,.076,ash,0,-.13)
            }
         }
      }else{
         for(let j=0;j<3;j++){
           let u=x+(j-1)*w*.25,h=1.032+(2-j)*.105
           box(u,(h+.99)/2,z,.39,h-.982,.465,j%2?brass:0x765037)
           for(let a of both){
              box(u+a*.091,h+.113,z+.061,.138,.221,.106,[0x56281e,0x2d443c,0x8f5f28][j])
              plane(u+a*.091,h+.113,z+.12,.084,.119,ash)
              plane(u+a*.091,h+.129,z+.13,.047,.021,0x6e4929)
           }
         }
      }
   }
   function reserve(w,street,i,door,corner){
      const fifth=street==='5',trim=0xb48d59,slim=0xb69877
      const a=-w/2+(corner<0?2.54:0),b=w/2-(corner>0?.15:0)
      const x=(a+b)*.5,len=b-a,returnD=corner>0?2.39:0
      box(x,.021,-1.345,len-.003,.041,2.39,0xb29473)
      box(x,4.103,-1.345,len-.003,.217,2.39,0x674429)
      const width=len-returnD+.002
      plane(x-returnD/2,2.032,-2.537,width,4.03,0x623c24)
      // A continuous, deeper line of equipment and two tall oak piers.
      if(!corner&&i!==6){
         const shelfH=Math.min(2.688,width*.58)
         card(x,1.93,-2.503,width-.044,shelfH,i%2*512,768,512,256)
         for(let s of both)box(x+s*(width/2-.114),2.019,-2.193,.215,4.009,.542,0x714126)
         box(x,1.978+shelfH*.5,-2.366,width-.16,.112,.39,0x34271c)
      }
      if(fifth&&i===6||!fifth&&i===3)box((fifth?-1:1)*(w/2-.053),2.035,-1.333,.092,4.07,2.44,0x604730)
      // Gold edge-lit pelmets continue around the outside corner.
      box(x,3.854,-.626,len,.202,.411,0x5c3d2b)
      plane(x,3.788,-.408,len,.042,lit)
      box(x,3.65,-1.845,len,.106,.159,trim)
      plane(x,3.614,-1.759,len,.029,lit)
      if(len>2.96){
         const n=len>5?4:2
         for(let j=0;j<n;j++){
            const u=x+len*((j+.5)/n-.5)
            box(u,3.938,-1.335,.121,.175,2.383,0x90653c)
            box(u,3.73,-.899,.094,.246,.127,0x30251c,0,.36)
            plane(u,3.633,-.799,.069,.061,lit,0,1.027)
         }
      }
      // Merchandising is continuous across bays. Only the exposed ends
      // are walled, leaving long diagonal views through the corner.
      if(door)name(4,0,4.633,-.032,Math.min(w*.68,3.97),.419)
      if(fifth&&i===6){
         plane(0,2.269,-.891,w-.173,3.265,0xe0caa5)
         card(0,2.224,-.276,1.541,1.541,0,0,256,256)
         for(let h of [.651,3.884])box(0,h,-.769,w-.206,.043,.132,lit)
      }else if(fifth&&i===7){
         card(-.054,2.168,-.083,4.833,1.768,256,0,512,180)
         box(-1.074,2.094,-1.966,2.063,2.61,.081,0x472912)
         card(-1.074,2.094,-1.914,1.937,2.47,0,512,256,256)
         cafeCounter(1.366,-1.633,2.671,2)
      }else if(corner){
         if(fifth){
            card(.204,2.14,-.078,1.227,1.227,768,0,256,256)
            coffeePlant(-.663,-.914,1.106)
         }else{
            card(-1.323,2.163,-.075,1.76,1.76,0,0,256,256)
            card(-1.323,1.092,-.075,2.078,.371,256,180,512,76)
            cafeCounter(x,-1.683,2.113,2)
            counterPrint(0,x+.484,2.246,-.685,1.592)
            for(let s of both)plane(x+.484+s*.461,3.434,-.698,.016,1.164,trim)
         }
      }else{
         const special=fifth?i===8:i===1,recipe=fifth?0:1
         if(special){
            const side=fifth?-1:1
            card(1.306*side,2.674,-2.263,2.434,1.633,512,512,256,256)
            if(!recipe)card(-1.488*side,2.077,-2.184,2.028,2.531,256,512,256,256)
            for(let s of both){
               const y=s<0?1.146:3.408
               box(1.292*side,y,-2.14,2.438,.052,.203,trim)
               box(-1.488*side,y,-2.121,2.062,.058,.191,slim)
            }
            cafeCounter(1.287*side,-1.303,2.949,recipe)
            cafeCounter(-1.422*side,-1.178,1.87,recipe?2:1)
         }else if(door){
            if(!fifth)card(-1.894,2.004,-2.242,1.861,2.493,256,512,256,256)
            counterPrint(fifth?1:0,-2.024,2.119,-.718,1.711)
            for(let s of both)plane(-2.024+s*.52,3.451,-.712,.014,1.03,trim)
            coffeePlant(1.507,-.891,1.55)
            // Pale printed opening notices and bronze ribbed door kicks.
            for(let s of both){
               plane(.541*s,1.587,-.093,.299,.409,0xefe7d4)
               for(let n=0;n<5;n++)plane(.541*s,1.664-n*.034,-.081,n===0?.158:.209,n===0?.021:.009,0x4e4838)
               for(let n=0;n<9;n++)plane((.147+n*.096)*s,.149,-.076,.012,.192,0x62584c)
            }
         }else{
            for(let s of both){
               if(s<0)card(s*1.384,2.174,-2.097,2.378,2.274,0,512,256,256)
               cafeCounter(s*1.412,-1.055,2.036,s<0?0:2)
            }
         }
      }
   }
   // West 33rd. Keep the street numbers on their narrow transoms,
   // following the footprint of each unit around both side entrances.
   // All the furniture stays inside the existing non-walkable storefront.
   function bistro(w,i,id,door){
      const taq=id===7,grill=id===5,fish=id===6,chop=id===8,sweet=id===15,bar=(taq||grill)
      const wood=taq?0x62402b:grill?0x49251d:fish?0xab672c:sweet?0x1a3651:0x615130
      const header=taq?0x376c57:grill?0x34251e:fish?0xa64f28:sweet?0x1d3c66:chop?0x4b7248:0x8e342d
      const tint=taq?0x95a282:grill?0x514033:fish?0x9a5429:sweet?0x78402b:chop?0xa9af84:0x813f28
      const y=fish?1.986:2.071
      const pane=fish?4:bar?(i%2?5:3):sweet?1:9
      const xx=sweet||pane===3||pane===4?0:512,yy=sweet||chop?1536:pane===4||pane===9?1280:1024
      plane(0,2.056,-2.516,w+.002,4.108,tint)
      box(0,.022,-1.308,w-.004,.044,2.436,grill?0x786556:0xb39c7c)
      box(0,4.11,-1.308,w-.004,.218,2.472,bar||chop?0xcdb794:0x523d2b)
      for(let s of both){
         const end=sweet?i===(s===1?17:15):s===1?[5,9,12,13,17].includes(i):[2,7,10,13,15,17].includes(i)
         if(end)box(s*(w*.5-.059),2.006,-1.339,.096,4.011,2.408,tint)
      }
      if(sweet&&i===16){
         // Interior lettering and a tall warm stack of illuminated menu strips.
         plane(0,2.084,-2.435,w-.211,2.731,0x243a5a)
         name(15,0,2.629,-2.413,3.88,.47)
         for(let n=0;n<3;n++)card((n-1)*1.436,1.623,-2.408,1.352,1.265,5+n*160,1608,152,184)
      }else if(chop&&i!==11){
         const offset=i===10?0:362
         for(let s of both)card(1.344*s,y,-2.477,2.607,2.681,512+offset,1536,143,256)
      }else card(0,y,-2.477,w-.177,2.681,xx,yy,512,256)
      box(0,3.465,-2.241,w-.084,.141,.638,wood)
      plane(0,3.412,-1.912,w-.126,.032,lit)
      box(0,3.731,-2.014,w-.114,.437,.298,header)
      for(let s of both){
         const u=s*(w*.5-.176)
         box(u,2.039,-2.307,.203,4.023,.382,wood)
         plane(u,2,-2.094,.023,3.821,0xd0af66)
      }
      if(door){
         const n=({7:17,5:18,8:19,6:20,9:22})[id]
         if(n)name(n,0,2.836,-.09,.427,.257)
      }
      // Three globe pendants on staggered drops; black neoprene strips
      // under a transom reflect the street, as at the two restaurants.
      box(0,3.73,-.336,w-.061,.51,.281,0x1e2022)
      box(0,3.454,-.081,w-.078,.044,.071,chrome)
      for(let k=0;k<4;k++)plane(0,3.562+k*.115,-.174,w-.162,.015,0x525050)
      for(let j=-1;j<=1;j++){
         const u=j*1.749,d=(i+j*5)%3,z=-1.123-j*.133,h=2.814+d*.128
         plane(u,(4+h)*.5,z,.018,4-h,black)
         box(u,h+.15,z,.064,.074,.059,0x85562f)
         if(taq||fish||sweet){
            const a=taq?.145:.117
            k.sphere(u,h,z,a,a,a,lit)
         }else{
            box(u,h,z,.294,.286,.298,chop?0xa67a2c:0x5c391f)
            box(u,h-.105,z,.305,.115,.304,lit)
         }
      }
      if(bar){
         // Seats at the counter appear in profile at yawed approaches.
         // Each table is set with a small standing menu, dishes and glass.
         for(let s of both){
            const x=s*(door?1.972:1.439),c=grill?0x592a25:0xa7332b
            const left=i===2&&s<0||i===9&&s>0
            if(left){coffeePlant(x,-1.263,1.64);continue}
            box(x,.391,-1.794,1.318,.457,.578,wood)
            box(x,.624,-1.783,1.353,.108,.641,c)
            box(x,.93,-2.026,1.367,.741,.186,c,0,-.069)
            for(let j=-3;j<=3;j++)plane(x+.174*j,.932,-1.914,.018,.571,0x733324,0,-.069)
            box(x,.579,-1.102,.063,.976,.064,wood)
            box(x,1.049,-1.102,1.071,.068,.692,taq?0xddc797:set.honey)
            box(x,1.241,-1.25,.203,.312,.041,0x38342d,0,-.106)
            plane(x,1.246,-1.21,.169,.268,taq?0xd6b598:0xeee0bf,0,-.106)
            for(let j=0;j<4;j++)plane(x,1.322-j*.04,-1.173,.121,.008,0x5d4028)
            for(let q of both){
               const X=x+q*.346
               box(X,1.096,-1.072,.276,.016,.217,grill?0xfbf1dc:0xa62816,.108*s*q)
               box(X,1.146,-1.274,.081,.117,.08,0xafc0bd)
            }
         }
         if(taq&&i===3)counterPrint(2,1.829,1.893,-.558,1.205)
         if(grill&&door){
           for(let s of both){
              box(s*1.405,1.447,-.478,.5,.783,.059,0xb99255)
              plane(s*1.405,1.447,-.442,.453,.721,black)
              name(5,s*1.405,1.707,-.434,.395,.049)
              for(let n=0;n<10;n++)plane(s*1.405,1.591-n*.047,-.436,n%4?.362:.222,.012,0xe6c892)
           }
         }
      }else if(sweet)chocolatier(w,i,door)
      else{
         const x=door?-1.822:i%2?1.119:-1.194
         cafeCounter(x,-1.216,door?1.76:2.587,fish||chop?1:i%2?2:1)
         if(fish){
            box(1.863,.539,-1.31,1.685,1.014,.536,0x3d1c10)
            box(1.863,1.099,-1.31,1.729,.146,.673,wood)
            for(let j=-4;j<=4;j++)box(1.842+j*.129,1.298,-1.316,.103,.199,.12,j%3?0x493925:0xdee0cc)
            coffeePlant(2.481,-.641,1.23)
         }else if(door){
            counterPrint(chop?4:id===9?5:2,1.945,1.975,-.718,1.538)
            for(let s of both)plane(1.945+.467*s,3.189,-.718,.016,.987,0x807451)
            coffeePlant(1.364,-1.109,1.286)
         }else if(chop){
            for(let s of both)coffeePlant(-x+.438*s,-1.097,1.316+.118*s)
         }
      }
   }
   function chocolatier(w,i,door){
      const blue=0x1c395c,cream=0xe1c997
      box(0,3.386,-1.414,w-.279,.436,.669,blue)
      plane(0,3.181,-1.062,w-.287,.034,lit)
      if(door)name(15,0,3.412,-1.053,2.447,.276)
      for(let j=-12;j<=12;j++)plane(j*.213,3.113,-1.179,.064,.057,lit)
      const cols=[0x2368a0,0x983730,0x9e7138,0xbb6438,0x287151,0x9b477f]
      for(let s of both){
         const x=s*(door?1.977:1.274),W=door?1.627:2.176
         box(x,.463,-1.261,W-.06,.836,.691,blue)
         box(x,.914,-1.262,W,.071,.747,cream)
         for(let j=-2;j<=2;j++){
            const u=x+j*W*.176,h=.186+.078*((i+j*3+17)%4)
            box(u,.954+h*.5,-1.084,W*.163,h,.27,cols[(j+i+s)%6])
            plane(u,.954+h*.5,-.935,.056,h,cream)
            plane(u,1.014,-.933,W*.153,.036,0xb89a65)
         }
         if(i===15&&s===1)coffeePlant(x-.416,-.591,.848)
      }
   }
   function shopfront(w,id,door,corner,street,i){
     const reserveBay=street==='5'?i>5:street==='34'&&i<4
     // Black granite band and polished metal perimeter. Glazing stands in
     // front of shallow shadow boxes with individual shop fittings.
     const metal=chrome
     vertical(0,-.24,w,.36,4.12,5.18,black)
     if(!door)vertical(0,-.19,w,.28,0,.49,black)
     for(const h of [4.11,4.2,4.29,5,5.08,5.17])box(0,h,-.006,w,.067,.121,metal)
     for(const s of both){
       const x=s*(w/2-.089)
       box(x,2.72,-.037,.137,5.42,.21,metal)
       plane(x,2.72,.087,.035,5.42,silver)
       box(x,5.36,.015,.17,.14,.17,metal)
       box(x,5.52,.015,.08,.21,.098,silver)
     }
     const restaurant=id>=5&&id<=10||id===15
     if(id!==null&&!reserveBay&&(!(restaurant||id===2)||door))name(id,0,4.644,-.035,Math.min(w*.87,labels[id].length*.222),.52)
     const z=-.15
     const obs=id===2,coffee=reserveBay,office=id===11||id===14
     if(id!==null)k.night?.light(0,3.599,.336,coffee?0xffd297:office?0xffeecd:0xffdaa3,door?1.449:.917,'store')
     const doorW=door?(obs?5:2.07):0
     if(obs&&door){
        for(let t of both)box(t*(w*.5-.068),2.092,-1.631,.121,4.134,3.262,dark)
        box(0,4.098,-1.604,w,.139,3.255,black)
        // End the stone sill exactly at the patterned visitor floor.
        const reach=visitZ-halfV-north
        box(0,.053,-(reach+.008)*.5,w,.102,reach-.008,ash)
        openPair(doorW,-.46,false);name(3,0,2.931,-.273,.64,.292)
        return
     }
     if(reserveBay)reserve(w,street,i,door,corner)
     else if(restaurant)bistro(w,i,id,door)
     else storeRoom(w,id,door,corner,office,obs)
     function storeRoom(w,id,door,corner,office,obs){
     plane(0,2.09,-2.37,w,4.2,office?0x59524b:0x30282a)
     for(const s of both)box(s*(w/2-.048),2.12,-1.28,.074,4.24,2.24,dark)
     box(0,4.06,-1.3,w,.16,2.49,0x42362e)
     box(0,.016,-1.369,w-.016,.032,2.614,0x887668)
     const accent=office?0x92846a:[0x886045,0xbba07a,0x985841,0x58483f][Math.floor(r()*4)]
     const frames=office||obs?8:4
     for(let j=0;j<frames;j++){
       const x=((j+.5)/frames-.5)*w
       plane(x,2.02,-2.345,w/frames*.86,3.65,office?0x715c49:obs?0x222629:0x473328)
       if(office||obs){
          plane(x,2.57,-2.328,.056,2.55,0xb89666)
          plane(x,2.94,-2.301,.032,1.37,lit)
       }
     }
     box(0,3.915,-1.27,w-.19,.073,.19,lit)
     if(obs&&!door){
       name(2,-.17,1.723,-.116,2.44,.401)
       plane(-.089,1.541,-.117,2.69,.029,silver)
       for(let j=0;j<2;j++)for(const s of both)
          plane(1.35+j*.148,1.711+s*.096,-.118,.048,.279,silver,0,0,s*.574)
       for(let j=-4;j<=4;j++){
          const h=1.74-.207*Math.abs(j)
          plane(j*.135,1.828+h/2,-1.983,.074,h,0xa38f6c)
       }
     }else if(!office&&!obs){
        for(const s of both){
          if(corner===s)continue
          const x=s*w*(door ? .344 : .292)
          const menu=r()>.58
          if(menu){
             box(x,.493,-1.63,.107,.96,.106,accent)
             box(x,.94,-1.63,.853,.079,.84,0xbfb19c)
             plane(x,1.201,-1.32,.237,.453,0xc9b9a9)
             plane(x,2.641,-2.209,w*.238,1.316,dark)
             for(let j=0;j<10;j++)plane(x,3.111-j*.106,-2.199,w*(.121+r()*.083),.014,silver)
             plane(x,3.208,-2.191,w*.118,.044,lit)
          }else{
             box(x,.502,-1.43,w*.239,.966,.7,accent)
             box(x,.976,-1.43,w*.266,.056,.758,0xcdac81)
             plane(x,1.94,-2.124,w*.258,2.37,0x70442f)
             for(let j=0;j<5;j++){
                plane(x,1.155+j*.409,-1.955,w*.258,.042,0xe7c79f)
                plane(x,1.119+j*.409,-1.94,w*.251,.027,lit)
                for(let a=-2;a<=2;a++){
                  const h=.105+r()*.24
                  plane(x+a*w*.046,1.171+j*.409+h/2,-2.033,w*.03,h,[0x9c6645,0xeadfc0,0xaf773f,0x393432][Math.floor(r()*4)])
                }
             }
             for(let j=0;j<3;j++)box(x+(j-1)*.205,1.131,-1.17,.136,.24,.14,[0x6b523d,0xc58855,0xd0c1a4][j])
          }
          plane(x,3.66,-1.56,.027,.83,0x544136)
          box(x,3.233,-1.56,.334,.265,.333,0x946144)
          box(x,3.113,-1.56,.287,.104,.29,lit)
        }
     }
     }
     if(!door){
        box(0,.5,-.006,w,.067,.121,metal)
        plane(0,2.298,z,w-.15,3.58,shop)
        if(reserveBay){
           if(w>3&&!(street==='5'&&i===7))for(let s of both)box(s*w*.168,2.31,z+.05,.04,3.6,.087,metal)
        }else box(0,2.31,z+.05,.061,3.6,.087,metal)
     }else{
        // Shallow vestibule with a glazed transom. Keep the floor continuous.
        const outside=(w-doorW)/2
        for(const s of both){
          vertical(s*(w-outside)/2,-.19,outside,.28,0,.49,black)
          box(s*(w-outside)/2,.5,-.006,outside,.067,.121,metal)
          plane(s*(w-outside)/2,2.298,z,outside-.08,3.58,shop)
          box(s*doorW/2,2.08,z,.088,4.14,.24,metal)
        }
        if(obs){
          entryDoors(doorW,-.27,false)
          name(3,0,2.911,-.05,.53,.43)
        }else for(const s of both){
          const x=s*doorW/4
          plane(x,1.29,z,doorW/2,2.51,shop)
          box(x,.15,z,doorW/2,.28,.13,metal)
          box(s*.04,1.29,z,.066,2.5,.16,metal)
          box(s*.19,1.19,z+.14,.044,.62,.05,metal)
          box(x,1.01,z+.07,doorW/2,.048,.07,metal)
        }
        box(0,2.58,z,doorW,.115,.21,metal)
        plane(0,3.35,z,doorW,1.38,shop)
        box(0,.036,-.042,doorW,.071,.26,chrome)
     }
   }
   function openPair(w,z,lobby){
      // Leave 1.84 m clear between opened bronze leaves. Flanking revolving
      // doors keep their narrow, ribbed metal collars and handles.
      const n=Math.min(w*.33,2.25),flank=(w-n)/2
      box(0,.024,.287,n+.134,.052,.674,ash,0,.145)
      box(0,.004,.641,n+.138,.024,.119,chrome)
      for(const side of both){
         const x=side*(w+n)/4
         G(x,0,z-flank*.28,0,()=>{
           box(0,1.334,0,.126,2.657,.124,chrome)
           for(let j=0;j<4;j++)G(0,0,0,j*PI/2+.29,()=>{
              const a=flank*.448
              box(a,1.372,0,.046,2.536,.069,chrome)
              for(let y of [.15,1.163,1.269,2.53])box(a/2,y,0,a,.063,.068,silver)
              plane(a/2,1.347,.017,a,2.345,shop)
              plane(a/2,1.347,-.017,a,2.345,shop,PI)
           })
           k.rod(0,2.578,0,0,2.724,0,flank*.498,chrome,16)
           for(let j of both)k.rod(j*flank*.451,.106,0,j*flank*.451,2.674,0,.031,chrome,6)
         })
         G(side*n/2,0,z,side*1.526,()=>{
            const x=side*n*.244
            for(let y of [.163,1.127,1.225,2.508])box(x,y,0,n*.49,y===.163?.18:.051,.084,0xb79143)
            for(let j of [0,1])box(j*side*n*.494,1.327,0,.072,2.496,.104,0xb79143)
            box(x,1.312,0,n*.423,2.283,.024,shop)
            box(side*n*.411,1.221,.071,.037,.594,.073,chrome)
         })
         box(side*n*.501,1.366,z,.094,2.612,.163,chrome)
         for(let j=0;j<4;j++)box(side*(n*.511+j*.024),1.339,z+.105,.013,2.517,.051,silver)
      }
      box(0,2.724,z,w,.194,.307,chrome)
      box(0,3.107,z+.017,w,.707,.194,0x514f4b)
      plane(0,3.393,z,w,1.236,shop)
      for(let s of both){
         k.rod(s*w*.262,3.868,z-1,s*w*.262,3.933,z-1,.463,lit,14)
         box(s*w*.262,3.935,z-1,.091,.257,.082,chrome)
      }
      if(!lobby)return
      for(let y of [2.828,2.901,3.375,3.442])box(0,y,z+.109,w+.281,.048,.114,chrome)
      for(let s of both){
         const x=s*w*.336
         for(let side of both){
            for(let j=0;j<3;j++){
               box(x+side*(.202+.13*j),3.146,z+.202,.027,.472,.063,chrome,0,0,side*1.014)
               box(x+side*(.202+.13*j),3.146,z+.242,.011,.463,.015,0xc6ab81,0,0,side*1.014)
            }
         }
         for(let j=0;j<8;j++)box(s*(w*.487+j*.048),3.16,z+.117,.022,.718,.092,silver)
      }
      for(let i=-18;i<=18;i++)box(i*.174,4.702,z-.01,.074,.411,.197,0x4b4740)
   }
   function entryDoors(w,z,lobby){
     if(!lobby)return openPair(w,z,false)
     const n=Math.min(w*.33,2.25),flank=(w-n)/2
     // Revolving doors with radial leaves, glazing and lintel tracks.
     for(const s of both){
       const x=s*(w+n)/4
       G(x,0,z-flank*.28,0,()=>{
         box(0,1.328,0,.148,2.61,.148,chrome)
         for(let j=0;j<4;j++)G(0,0,0,j*PI/2+.51,()=>{
           const radius=flank*.455
           box(radius,1.327,0,.055,2.58,.073,silver)
           for(const h of [.12,1,1.13,2.57])box(radius/2,h,0,radius,.072,.075,chrome)
           plane(radius*.5,1.3,0,radius,2.49,shop)
           plane(radius*.5,1.3,-.012,radius,2.49,shop,PI)
         })
         k.rod(0,2.565,0,0,2.714,0,flank*.5,chrome,18)
       })
       box(s*n/2,1.28,z,.109,2.57,.2,chrome)
       plane(s*n/4,1.31,z,n/2,2.56,shop)
       box(s*.069,1.28,z,.085,2.55,.23,chrome)
       for(const h of [.16,1,1.105,2.52])box(s*n/4,h,z+.064,n/2,h===.16?.273:.052,.13,silver)
       box(s*.223,1.046,z+.18,.035,.56,.05,silver)
     }
     box(0,2.656,z,w,.142,.29,chrome)
     if(lobby)plane(0,3.39,z,w,1.37,shop)
     for(const s of both){
        const x=s*w*.25
        k.rod(x,3.651,z-1,x,3.71,z-1,.65,lit,14)
        box(x,3.83,z-1,.075,.35,.075,chrome)
     }
   }
   function canopy(w){
      const len=w+.51
      // Rounded corners and three ridged horizontal bands.
      function shell(y,height,m,extra){
        // A continuous footprint also owns both rounded ends. Full
        // cylinders here overlapped the metal skirt above and below.
        const radius=.67+extra,x=(len-1.34)*.5
        const ring=new T.Shape()
        ring.moveTo(-x-radius,-.684)
        ring.lineTo(x+radius,-.684)
        for(let s of [1,-1])for(let j=0;j<=6;j++){
           const a=(j+(s<0?6:0))*PI/12
           ring.lineTo(x*s+radius*Math.cos(a),2.18+radius*Math.sin(a))
        }
        ring.closePath()
        const skin=new T.ExtrudeGeometry(ring,{depth:height,bevelEnabled:false})
        k.add(skin,m,M.makeRotationX(PI/2).setPosition(0,y+height*.5,0))
        skin.dispose()
      }
      shell(4.66,1.01,0x575961,0)
      for(let j=0;j<3;j++)shell(4.27+j*.38,.245,chrome,.07)
      for(let j=-2;j<=2;j++)box(.179*w*j,4.131,1.31,.64,.08,1.55,lit)
   }
   function grill(x,w){
     // The central windows sit under a deep stone reveal. Over the tinted
     // panes sit bright vertical mullions and five silver diamond intersections.
     const h=12.26,y=11.39,z=-.983
     plane(x,y,z,w,h,glass)
     for(let j=-2;j<=2;j++){
       box(x+j*.213*w,y,z+.059,.048,h,.061,0x41403a)
       plane(x+j*.213*w,y,z+.097,.012,h,0x968b76)
     }
     for(const s of both){
       box(x+s*w*.49,y,z+.1,.104,h,.26,dark)
       box(x+s*w*.452,y,z+.164,.054,h,.06,silver)
       box(x+s*w*.427,y,z+.122,.043,h,.088,chrome)
       const step=2.245,span=w*.842,len=Math.hypot(span,step),a=s*Math.atan(span/step)
       for(let j=0;j<5;j++){
          const Y=y-h/2+step*(j+.5)
          box(x,Y,z+.138,.096,len,.077,0x303131,0,0,a)
          box(x,Y,z+.194+s*.009,.052,len,.032,0xdedbca,0,0,a)
          box(x+.033,Y,z+.213+s*.009,.013,len,.01,chrome,0,0,a)
       }
     }
     for(let i=0;i<5;i++){
       box(x,y-h*.5+2.245*(i+.5),z+.238,.113,.111,.036,0x8c836f,0,0,.785)
     }
     box(x,17.049,z+.097,w-.09,.906,.184,0x222528)
     for(let i=-2;i<=2;i++){
       box(x+i*w*.179,17.016,z+.221,.046,.846,.109,chrome)
       box(x+i*w*.179,16.66,z+.228,.094,.13,.121,silver)
     }
   }
   function eagle(x){
     // Stylised limestone eagles are carved continuously into the flutes.
     // A folded shell catches highlights along each feather's bevel.
     const face=(x0,y0,z0,x1,y1,z1,x2,y2,z2,m)=>{
       const a=[x+x0,y0,z0],b=[x+x1,y1,z1],c=[x+x2,y2,z2]
       const front=(x1-x0)*(y2-y0)>(x2-x0)*(y1-y0)
       facet(a,front?b:c,front?c:b,m)
     }
     box(x,21.147,-.411,1.191,1.684,.312,0xaa9780)
     for(let s of both){
       face(0,21.448,-.047,s*.316,21.653,-.257,s*.308,20.966,-.259,0xb4a185)
       face(0,21.411,-.051,s*.314,21.647,-.241,0,21.819,-.205,0xd6c7b2)
       face(0,21.481,-.019,s*.282,21.591,-.143,s*.285,21.493,-.152,0xe7dac4)
       face(0,21.284,.044,s*.103,21.449,-.065,0,21.511,-.031,0xb2a38d)
       face(0,21.283,.044,s*.112,21.447,-.068,0,21.147,-.084,0x97836e)
       face(0,21.162,-.079,s*.269,21.323,-.188,s*.44,20.924,-.09,pale)
       face(0,21.162,-.08,s*.44,20.924,-.09,0,20.32,-.138,0xcab9a0)
       box(x+s*.204,21.421,-.136,.107,.046,.034,0x665542,0,0,.37*s)
       for(let j=0;j<5;j++){
          const u=s*(.302+j*.124),h=21.568-j*.181,tip=20.168-j*.059
          face(u,h,-.253,u+s*.104,h-.109,-.369,u+s*.081,tip,-.163,0x9b8b79)
          face(u,h,-.253,u+s*.081,tip,-.163,u+s*.013,tip,-.11,0xe1cfb3)
          box(x+u+s*.069,(tip+19.381)*.5,-.274,.105,tip-19.381,.151,0xbcab91)
       }
       for(let j=0;j<3;j++)box(x+s*(.062+j*.079),20.365,-.171,.062,.913,.092,ash,0,0,-s*.062)
     }
   }
   function portal(w,fifth,front){
     const opening=fifth?w-4.2:w-2.05,edge=(w-opening)/2
     const dz=front==='33'?-1.31:-.59
     for(const s of [-1,0,1])k.night?.light(s*opening*.316,4.109,fifth?.121:1.37,0xffdeb2,2.18,'store')
     if(!fifth)canopy(w)
     vertical(0,-2.016,w,.352,4.8,H+.45,stone)
     for(const s of both){
        const x=s*(w-edge)/2
        vertical(x,-1.2,edge,1.17,0,5.22,black)
        vertical(x,-1.2,edge,1.17,5.22,H+.54,stone)
        const bands=fifth?8:3
        for(let j=0;j<bands;j++){
          const dx=edge*.94*((j+.5)/bands-.5),dd=.17-.13*Math.abs(2*dx/edge)
          vertical(x+dx,-.614+dd*.5,edge*.91/bands,.084+dd,0,5.22,dark)
          vertical(x+dx,-.614+dd*.5,edge*.92/bands,.052+dd,5.22,fifth?20.13:H+.23,stone)
          if(fifth){
            plane(x+dx,12.656,-.576+dd,.031,14.82,0xa29079)
            plane(x+dx-edge*.407/bands,12.656,-.573+dd,.014,14.82,0xe5d8bf)
          }
        }
        if(fifth){
           box(x,21.076,-.556,1.83,2.175,.277,stone)
           for(let j=0;j<4;j++)box(x,5.203+j*.066,-.502,edge-.026*j,.049,.253,silver)
           eagle(x)
           for(let j=0;j<4;j++)box(x,20.013-j*.078,-.567,edge*(.45+j*.096),.094,.383,stone)
        }
        box(s*(opening/2-.143),2.12,-1.48,.282,4.23,2.13,dark)
     }
     box(0,4.588,-1.31,opening,.997,1.39,dark)
     box(0,4.07,-1.36,opening,.16,2.026,chrome)
     for(const s of both){
        const dx=s*(opening/2+.266)
        box(dx,1.506,-.393,.31,.521,.091,chrome)
        plane(dx,1.519,-.337,.271,.437,0x273034)
        for(let j=0;j<4;j++)plane(dx,1.605-j*.05,-.324,.16,.012,0xe4d6bf)
     }

     box(0,.038,-1.39,opening,.08,2.56,ash)
     if(!fifth)plane(0,2.03,-2.593,opening,4.06,0x584836)
     if(!fifth)for(let j=-3;j<=3;j++){
       const x=opening*j/7.6
       box(x,1.81,-2.525,.156,3.66,.096,0xa78b62)
       box(x,2.94,-2.454,.072,1.36,.094,0xffdba0)
     }
     if(fifth){lobby();openPair(opening-.59,dz,true)}else entryDoors(opening-.59,dz,true)
     if(fifth){
       box(0,3.12,-.396,1.647,.593,.114,chrome)
       box(0,3.12,-.329,1.572,.546,.064,0x2c2824)
       name(1,0,3.136,-.277,.698,.358)
       for(const s of both)for(let i=0;i<4;i++)
          box(s*(.481+.018*i),2.963+i*.097,-.277,.42+.021*i,.022,.045,i%2?0xcdad74:chrome)
       for(let n=-1;n<=1;n++)grill(n*opening/3,opening/3-.11)
     }else{
       for(let j=-1;j<=1;j++)baseLights(j*opening/3,opening/3-.4,true)
     }
     vertical(0,-1.48,opening,1.34,17.614,H+.51,stone)
     box(0,17.62,-.911,opening,.154,.429,ash)
     const attic=fifth?2:3
     for(let j=0;j<attic;j++)windowLite((j-(attic-1)/2)*opening/attic,19.318,1.772,2.06,-.788)
     if(fifth)name(0,0,21.62,-.684,6.64,.981)
     box(0,H+.539,-1.005,w,.172,.936,stone)
   }
   function windowLite(x,y,w,h,z,cafe=0){
      const frame=cafe?0x783e32:0x6d4239
      const source=r()>.15?glass:0x72767b
      if(cafe){
        // Red enameled sash and bronze spandrels outside the upper bar.
        card(x,y,z-.556,w+.034,h+.081,cafe%2*512,768,512,256)
        for(let s of both){
           box(x+s*(w/2+.039),y,z-.277,.084,h+.008,.603,0x432818)
           box(x,y+s*h/2,z-.278,w+.007,.064,.564,0x503121)
           const u=x+s*w*.263
           box(u,y+h*.328,z-.34,.025,h*.334,.025,0x946131)
           box(u,y+h*.149,z-.338,.131,.101,.135,lit)
        }
        plane(x,y+h*.424,z-.263,w,.066,lit)
        plane(x,y-h*.243,z-.255,w,.044,0x927455)
        if(cafe===10){
           card(x,y+.047,z-.065,w*.826,w*.826,0,0,256,256)
           for(let s of both)plane(x+s*.428,y+1.133,z-.126,.021,1.517,0x423529)
        }
        plane(x,y,z,w,h,shop)
      }else plane(x,y,z,w,h,source)
      for(const s of both){
         box(x+s*(w/2-.039),y,z+.058,.076,h,.14,frame)
         plane(x,y+s*h*.49,z+.093,w,.077,frame)
      }
      plane(x,y+(h>3?-.42:.08),z+.115,w,.083,frame)
      if(h>3)plane(x,y-h*.33,z+.104,w,.057,frame)
      if(r()<.28&&!cafe){
        const len=(.13+.53*r())*h
        plane(x,y+h/2-len/2-.061,z+.016,w-.16,len,0x9f9c8e)
      }
   }
   function baseLights(x,w,isDoor=false,cafe=0){
     const z=isDoor?-1.064:-1.23
     for(const [y,h] of [[7.4,3.74],[11.87,2.81],[16.034,2.72]]){
        windowLite(x,y,w,h,z,y<10?cafe:0)
        if(y<15){
          const j=y<10?9.85:13.97
          box(x,j,z-.012,w,1.32,.173,isDoor?chrome:cafe&&y<10?0x6d3830:stone)
          for(let n=-2;n<=2;n++)plane(x+w*.171*n,j,z+.081,.039,1.182,isDoor?0x84817b:cafe&&y<10?0x98533c:ash)
        }
     }
     if(!isDoor)windowLite(x,19.407,w,2.03,z)
   }
   function monumental(w,half,cafe=0){
      const panelW=half?w*.526:w*.311
      const n=half?1:2
      const step=w/n
      for(let i=0;i<n;i++){
         const x=step*(i-(n-1)/2)
         baseLights(x,panelW,false,cafe)
         for(const s of both){
           const dx=x+s*(step+panelW)/4
           const band=(step-panelW)/2
           box(dx,13.51,-1.27,band,16.72,.47,stone)
           plane(dx,13.02,-1.002,band*.714,15.12,0xc9baa4)
           if((i===0&&s<0)||(i===n-1&&s>0)){
              box(dx,11.46,-.948,band*.78,12.39,.176,stone)
              box(dx,11.46,-.849,band*.39,12.48,.082,stone)
              for(let cut=-1;cut<=1;cut+=2)plane(dx+cut*band*.205,11.452,-.783,.024,12.38,0x9d8c77)
              for(let j=0;j<3;j++)
                plane(dx,17.076-j*.286,-.803,.067,.094,0x83766a)
           }
         }
      }
      for(const [y,h,d] of [[5.325,.33,.55],[17.91,.812,.49],[20.991,.973,.581],[21.903,.779,.526]])
        box(0,y,-1.263,w-.026,h,d,stone)
      box(0,20.683,-.939,w,.112,.223,ash)
      box(0,21.56,-.927,w,.127,.202,stone)
      for(let j=-2;j<=2;j++)plane(w*j/5,21.86,-.854,.019,.597,0x978c80)
      for(let i=0;i<5;i++)plane((i-2)*w*.189,17.893,-.987,.02,.782,0xa99b85)
   }
   function lobby(){
      const {marble,honey,ebony,inlay,gilt}=resources(k,true)
      const B=box,R=k.rod,P=plane,L=endL-2.583,back=-endL
      const brass=0xb08e59,palladium=0xccc2a8,sepia=0x53432d
      const centre=-(endL+2.583)*.5
      // Three-storey hall. Narrow brown marble strips frame a polished
      // aisle with mirror-matched stone courses and a recessed gold soffit.
      B(0,.021,centre,8.671,.166,L,inlay)
      B(0,11.302,centre,8.686,.321,L,ebony)
      P(0,11.116,centre,6.46,L,gilt,0,PI/2)
      B(0,7.682,-2.618,8.685,7.268,.236,marble)
      B(0,7.286,-2.836,6.141,5.674,.122,ebony)
      for(let j=-1;j<=1;j++){
         const x=j*1.952
         P(x,7.27,-2.932,1.799,5.334,0x81929a,PI)
         for(let a of both){
            B(x+a*.891,7.212,-2.978,.051,5.459,.064,chrome)
            for(let q=0;q<3;q++)B(x,5.488+q*1.777,-2.999,.043,2.471,.064,palladium,0,0,a*.769)
         }
      }
      for(let t of both){
         B(t*3.747,10.941,centre,1.111,.412,L,marble)
         B(t*3.168,10.982,centre,.193,.218,L,lit)
         for(let j=0;j<4;j++)B(t*(3.279+j*.054),10.711,centre,.027,.052,L,brass)
         for(let j=0;j<14;j++){
            const z=back+(j+.5)*L/14
            B(t*3.823,10.724,z,.096,.046,.105,lit)
         }
         B(t*1.362,.108,centre,.321,.014,L,ebony)
         B(t*1.563,.109,centre,.049,.014,L,marble)
         B(t*3.968,.111,centre,.606,.016,L,ebony)
         B(t*3.671,.114,centre,.031,.021,L,brass)
         for(let j=0;j<14;j++){
            const z=back+(j+.5)*L/14
            B(t*2.619,.115,z,1.177,.013,1.177,marble,.7854)
            B(t*2.619,.121,z,1.112,.013,1.112,inlay,.7854)
         }
         // Interior plan returns on both sides of the original two doors.
         B(t*3.691,2.119,-2.666,1.319,4.221,.278,ebony)
         G(t*4.315,0,centre,-t*PI/2,()=>{
            B(0,5.562,-.161,L,11.174,.287,marble)
            B(0,.268,.054,L,.49,.162,ebony)
            B(0,7.68,.024,L,6.123,.129,honey)
            for(let y of [.519,4.317,4.451,4.738,10.638])B(0,y,.116,L,.045,.094,brass)
            for(let j=0;j<13;j++){
               let x=(j-6)*1.973
               B(x,7.664,.097,.022,5.934,.039,sepia)
               B(x,4.547,.153,1.859,.208,.103,marble)
               if(!k.eco)for(let i=-5;i<=5;i++)B(x+i*.163,4.547,.214,.067,.21,.07,brass)
            }
            for(let j=-2;j<=2;j++){
               let x=j*5.013
               if(j%2){
                  B(x,4.38,.099,3.781,8.442,.144,marble)
                  B(x,3.422,.181,3.365,6.522,.109,ebony)
                  for(let q of both){
                     B(x+q*.704,2.077,.248,1.336,3.796,.068,sepia)
                     B(x+q*.704,2.297,.293,1.161,2.763,.055,0x242321)
                     B(x+q*.704,1.27,.352,1.247,.044,.083,palladium)
                     B(x+q*1.581,3.669,.245,.25,7.137,.231,brass)
                     for(let i=0;i<3;i++)B(x+q*(1.458+i*.088),3.685,.374,.03,7.171,.04,palladium)
                  }
                  for(let i=-7;i<=7;i++)B(x+i*.173,5.272,.287,.066,1.904,.08,brass)
                  B(x,6.687,.277,3.332,.148,.133,brass)
               }else{
                  B(x,2.262,.126,3.977,3.361,.246,ebony)
                  B(x,2.267,.251,3.725,3.106,.105,brass)
                  B(x,2.275,.314,3.562,2.976,.093,0x2d2e30)
                  B(x,2.307,.373,3.364,2.731,.047,marble)
                  B(x,3.645,.412,3.471,.084,.095,lit)
                  name(j===0?11:2,x,3.229,.424,2.891,.216)
                  const R=k.rng(34393+j)
                  for(let i=-8;i<=8;i++){
                     let h=.436+1.021*R()
                     P(x+i*.182,1.191+h*.5,.421,.157,h,sepia)
                     for(let l=0;l<3;l++)P(x+i*.182,1.471+l*.167,.428,.074,.056,lit)
                  }
                  for(let u of both)for(let j=0;j<4;j++)B(x+u*(2.039+j*.076),2.211,.137,.048,3.426,.192,brass)
               }
            }
            for(let x of [-9.69,-2.436,2.436,9.69]){
               B(x,5.537,.118,.321,10.877,.212,honey)
               B(x,1.944,.204,.348,3.676,.111,marble)
               B(x,7.912,.267,.057,5.268,.061,lit)
            }
         })
      }
      // A new geometric skyline composition built from beams, relief
      // ribs and sun rays. No reproduction of the original metalwork.
      G(0,0,back,0,()=>{
         B(0,5.637,-.083,8.662,11.277,.273,marble)
         B(0,5.279,.074,5.303,10.237,.217,ebony)
         B(0,5.297,.193,4.851,9.744,.123,honey)
         B(0,5.398,.287,4.644,9.513,.12,marble)
         for(let s of both){
            B(s*3.029,5.466,.151,.615,10.853,.511,honey)
            B(s*2.427,5.286,.29,.041,9.743,.149,lit)
            B(s*3.736,5.577,.159,.831,10.966,.361,marble)
         }
         for(let j=-17;j<=17;j++){
            const a=j*.163,dx=Math.sin(a),dy=-Math.cos(a)
            const h=Math.min(2.238/Math.max(.002,Math.abs(dx)),(dy>0?1.209:4.327)/Math.max(.002,Math.abs(dy)))
            R(.261*dx,8.772+.261*dy,.397,dx*h,8.772+dy*h,.397,j%4===0?.032:.017,j%4===0?lit:brass,5)
         }
         R(0,8.78,.391,0,8.78,.461,.377,lit,32)
         for(let [y,w,h] of [[4.26,3.467,.206],[4.601,2.946,.558],[5.196,1.977,.687],[6.664,1.517,2.837],[8.123,1.284,.322],[8.42,.742,.349],[8.918,.107,.771]]){
            B(0,y,.466,w,h,.186,silver)
            for(let j=-3;j<=3;j++)B(j*w*.118,y,.589,w*.065,h,.093,sepia)
         }
         B(0,4.129,.499,3.519,.062,.154,lit)
         name(0,0,3.813,.435,3.15,.329)
         for(let [x,y] of [[1.791,4.071],[-1.493,2.083]]){
            for(let j=0;j<16;j++){
               const t=j*PI/8
               R(x+.403*Math.cos(t),y+.403*Math.sin(t),.511,x+.574*Math.cos(t),y+.574*Math.sin(t),.511,.023,brass,5)
            }
            R(x,y,.414,x,y,.541,.457,palladium,20)
            R(x,y,.541,x,y,.588,.411,ebony,20)
            R(x,y,.589,x,y,.601,.362,silver,20)
            R(x,y,.625,x+.21,y+.154,.625,.021,sepia,5)
            R(x,y,.622,x-.138,y+.207,.622,.019,sepia,5)
         }
         for(let j=-6;j<=6;j++)B(.381*j,10.715,.183,.176,.547,.413,brass)
      })
      B(0,.621,-25.36,3.121,1.062,1.244,marble)
      B(0,.271,-25.36,3.245,.324,1.343,ebony)
      B(0,1.163,-25.36,3.383,.113,1.427,silver)
      B(0,1.057,-24.711,3.249,.068,.125,brass)
      name(14,0,.851,-24.722,2.417,.151)
      for(let i of [-1,1]){
         const x=i*2.717
         R(x,.127,-26.744,x,3.927,-26.744,.033,brass,8)
         R(x,.094,-26.744,x,.34,-26.744,.269,brass,10)
         k.sphere(x,3.958,-26.744,.086,.113,.083,brass)
         B(x*.882,2.714,-26.723,.661,1.972,.061,i<0?0x682722:0x243452,0,0,-i*.26)
         for(let q=0;q<4;q++)B(x*.882+.052*q,2.672,-26.676,.041,1.846,.028,brass,0,0,-i*.26)
      }
   }
   function visitor(){
      const {ebony,marble,inlay,blue,wire,lamp}=resources(k,true)
      const W=halfV,D=depthV,P=plane,B=box,R=k.rod
      set.hallFrame.copy(k.frame()).invert()
      elevatorLobby()
      const slate=0x323940,light=0xb8c3c6,navy=0x2a3852,pewter=0x848f99
      const exhibit=catalogue(k,b)
      const {led,pictures,gold,screen,plaque}=exhibit
      function photo(index,x,y,z,w){
         const u=index%3/3,v=index>2?0:.5
         panel(x,y,z,w,w*4/3,pictures,u+.0017,v+.00195,u+.3316,v+.49805)
      }
      function lettering(i,column,x,y,z,w,h){
         const u=column*.5,v=i===-2?0:i===-1?84:146+i*61
         panel(x,y,z,w,h,gold,u+.002,1-(v+(i===-2?82:59))/512,u+.498,1-(v+2)/512)
      }
      const split=retail-visitX,slot=2.743
      const {tread,info}=resources(k,true)
      B(0,.016,-D/2,2*W,.176,D,tread)
      // The guest route turns left at the street lobby, then climbs to
      // ticketing. Recessed signs face the approaching pedestrian.
      G(W-.294,0,-2.868,-PI/2,()=>{
         B(0,2.257,0,4.117,4.21,.207,dark)
         panel(0,2.327,.133,3.816,.949,info,.002,0.7510,.498,0.9985)
         for(let i=-8;i<=8;i++){
            const h=1.019-.052*Math.abs(i)
            B(.156*i,.679+h/2,.182,.081,h,.144,i%2===0?pewter:silver)
            B(.156*i,3.41,.184,.05,.717,.123,pewter)
         }
         B(0,4.089,.229,3.877,.076,.171,lit)
      })
      G(-W+.181,0,-2.495,PI/2,()=>{
         B(0,3.579,0,4.968,.531,.224,navy)
         panel(0,3.579,.128,3.639,.459,info,.002,0.5035,.498,0.6185)
      })
      B(0,9.984,-D/2,2*W,.201,D,slate)
      B(0,4.896,.084,2*W,9.8,.191,slate)
      B(0,4.974,-D-.012,2*W,9.96,.148,navy)
      for(let t of both){
         const x=t*W
         if(t>0)B(x,4.948,-D/2,.179,9.823,D,navy)
         else{
            B(x,6.992,-D/2,.179,5.846,D,navy)
            B(x,2.101,-(split+slot+D)/2,.182,4.136,D-split-slot,slate)
         }
         for(let i=0;i<4;i++){
            const z=-3.028-i*5.876
            B(x*.972,7.249,z,.132,4.345,4.868,light)
            B(x*.961,7.237,z,.079,4.112,4.618,navy)
            for(let j of [-1,0,1]){
               if(t>0)G(x*.954,7.268,z+j*1.512,-PI/2,()=>panel(0,0,0,1.391,3.92,info,.005,.004,.129,.493))
               else P(x*.954,7.268,z+j*1.512,1.391,3.92,marble,PI/2)
               B(x*.948,7.834,z+j*1.512,.069,.091,1.473,slate)
               B(x*.941,5.792,z+j*1.512,.081,.067,1.509,pewter)
               B(x*.946,7.277,z+j*1.512-.726,.067,3.946,.069,slate)
               B(x*.939,8.947,z+j*1.512,.08,.04,1.302,lit)
            }
         }
         for(let i=0;i<7;i++){
            let x=t*(W-.262),z=-.273-i*4.251
            if(t<0&&i<2)continue
            B(x,5.338,z,.348,9.324,.415,pewter)
            B(x-t*.198,5.117,z,.068,8.453,.065,lamp)
         }
         for(let i=0;i<6;i++){
            const z=-.464-i*4.933
            B(5.878*t,9.583,z,.303,.92,.68,black)
            const span=i===3||i===4
            if(span)B(t*(W*.481+1.099),9.571,z,W-.992*2.287,.363,.283,slate)
            else if(t<0)B(0,9.578,z,W*1.96,.383,.311,slate)
            for(let p=0;p<2;p++)B(t*(5.486-p*.737),9.332,z,.232,.104,.221,lit)
         }
         for(let j=0;j<4;j++){
            let y=4.533+j*.137
            B(t*(W-.198),y,-D/2,.198,.067,D,pewter)
         }
      }
      // Inside the double-height gallery the visitor can see up between
      // exposed I-beams to cable trays, folded plenums and the circular
      // branch pipes. Keep the slot over the illuminated sweep open.
      function galleryServices(){
         const iron=0x383738,pipe=0x887b6a
         for(let s of both){
            const x=s*3.31
            B(x,9.458,-13.343,.957,.429,23.942,pewter)
            P(x,9.228,-13.343,.929,23.901,0x797773,0,PI/2)
            R(s*4.176,9.461,-1.019,s*4.176,9.461,-25.343,.076,pipe,6)
            R(s*4.438,9.517,-1.228,s*4.438,9.517,-25.338,.04,chrome,6)
            for(let j=0;j<12;j++){
               const z=-1.826-j*1.984
               B(x,9.406,z,1.032,.455,.067,iron)
               if(j%3===1)for(let l=0;l<6;l++)B(x,9.167,z-.147-.062*l,.619,.036,.031,0x252325)
               if(j%2){
                  B(s*4.296,9.372,z,.482,.039,.076,iron)
                  B(s*4.209,9.616,z,.032,.576,.042,iron)
               }
            }
            for(let n=0;n<4;n++){
               let z=-5.21-4.941*n
               B(s*2.41,9.622,z,.192,.55,4.82,black)
               B(s*2.413,9.293,z,.412,.097,4.86,slate)
               B(s*5.826,9.037,z,.297,.083,4.92,pewter)
               for(let j=0;j<3;j++){
                  let u=s*(5.264+.287*j)
                  B(u,9.006,z+.29,.19,.208,.22,black,0,-.348)
                  P(u,8.963,z+.45,.118,.096,lit,0,.616)
               }
            }
            for(let c of [-1,1]){
               const a=s*(W-.511)+c*.077
               for(let j=0;j<5;j++)B(a,6.163,-5.089-j*4.278,.044,5.953,.116,slate)
            }
         }
      }
      // The blue wall returns as a continuous coved surface. These angled
      // strips sample progressively higher parts of the same LED image.
      const H=8.817,R0=.957,Z=-16.65
      panel(0,H*.5+.029,Z,4.413,H,blue,0,0,1,.917)
      B(0,H*.5+.031,Z-.147,4.645,H,.226,slate)
      const turn=new T.PlaneGeometry(4.413,1,1,14)
      for(let j=0;j<=14;j++){
         const a=(PI/2)*(1-j/14)
         const Y=H+.029+R0*Math.sin(a),z=Z+R0*(1-Math.cos(a))
         for(let n=0;n<2;n++){
            const idx=j*2+n
            turn.attributes.position.setXYZ(idx,(n-.5)*4.413,Y,z)
            turn.attributes.normal.setXYZ(idx,0,-Math.sin(a),Math.cos(a))
            turn.attributes.uv.setXY(idx,n,1-j*.083/14)
         }
      }
      k.add(turn,blue);turn.dispose()
      // A two-storey scale exhibit. Every miniature setback follows
      // the same floor marks as the parent tower.
      G(0,0,-14.821,0,()=>{
         B(0,.296,0,2.603,.389,1.734,dark)
         B(0,.478,0,2.651,.079,1.798,chrome)
         B(0,.589,0,2.309,.169,1.338,led)
         B(0,.829,0,2.218,.359,1.27,pale)
         const sy=.016419
         for(let [a,b,list] of tiers){
            let Y=.624+y(a)*sy,H=(y(b)-y(a))*sy
            const width=sy*list.reduce((s,q,i)=>s+q[0]*(i?2:1),0)
            const depth=sy*Math.max(...list.map(t=>t[1]))
            B(0,Y+H*.5,0,width,H,depth,light)
            B(0,Y+H-.017,0,width+.032,.031,depth+.04,led)
            const n=Math.max(6,Math.round(width/.081))
            for(let j=0;j<n;j++){
               let x=width*((j+.5)/n-.5)
               panel(x,Y+H*.5,depth*.5+.004,width/n-.023,H,strip,0,0,.25,(b-a)/8)
               if(j%3===0)P(x+.034,Y+H*.5,depth*.5+.009,.014,H,led)
            }
            for(let t of both)for(let i=0;i<5;i++)B(width*t*.499,Y+H*.5,depth*((i+.5)/5-.5),.022,H,depth*.09,led)
         }
         for(let [lo,hi,a,d,t] of [[320,329,.291,.177,light],[329,377,.136,.103,pale],[377,381,.128,.128,led],[381,392,.123,.039,chrome],[392,443,.027,.014,led]]){
            const geom=new T.CylinderGeometry(d,a,(hi-lo)*sy,10)
            k.add(geom,t,M.makeTranslation(0,.624+(lo+hi)*sy*.5,0))
            geom.dispose()
         }
         for(let x of [-.124,.124])B(x,6.429,0,.044,.835,.131,led)
      })
      function fence(x,a,b,y,Y){
         const span=Math.hypot(b-a,Y-y)
         R(x,y+1.121,-a,x,Y+1.121,-b,.051,chrome,7)
         R(x,y+1.052,-a,x,Y+1.052,-b,.025,lamp,5)
         R(x,y+.124,-a,x,Y+.124,-b,.057,slate,5)
         for(let d of [-1,1])R(x,d<0?y:Y,d<0?-a:-b,x,(d<0?y:Y)+1.126,d<0?-a:-b,.056,pewter,6)
         // Shear a vertical infill instead of pitching a rectangular
         // one, so no individual wires protrude beyond the newels.
         G(x,(y+Y)*.5+.588,-(a+b)*.5,PI/2,()=>{
            q.attributes.uv.array.set([0,.904,span,.904,0,0,span,0])
            M.makeScale(b-a,.904,1)
            M.elements[1]=Y-y
            k.add(q,wire,M)
         })
         const n=Math.ceil(span/1.635)
         for(let i=1;i<n;i++){
            const v=i/n,height=y+(Y-y)*v,depth=-a-(b-a)*v
            B(x,height+.574,depth,.064,1.05,.084,pewter)
            B(x,height+.147,depth,.097,.096,.104,chrome)
         }
      }
      // Six backlit mounts on the two lower walls. The large projection
      // on the landing uses the same local sheet and a separate crop.
      G(0,0,-16.918,PI,()=>{
         B(0,7.023,0,4.614,5.177,.151,navy)
         B(0,7.166,.097,4.458,4.937,.064,pewter)
         B(0,7.166,.151,4.383,4.834,.071,dark)
         B(0,6.851,.195,2.447,3.213,.089,chrome)
         B(0,6.851,.263,2.391,3.155,.066,black)
         panel(0,6.851,.301,2.312,3.083,screen,0,0,1,1)
         lettering(-2,0,0,8.859,.216,3.969,.574)
         lettering(-1,0,0,4.973,.211,2.531,.294)
         for(let s of both){
            for(let j=0;j<3;j++){
               const x=s*1.681,y=7.911-1.056*j
               B(x,y,.193,.738,.958,.086,chrome)
               B(x,y,.251,.709,.932,.049,black)
               photo(j+(s>0?3:0),x,y,.283,.656)
            }
            B(s*2.139,6.81,.211,.026,3.462,.034,lit)
            for(let q of [-1,1]){
               B(s*1.906,4.964+.078*q,.239,.186,.031,.028,pewter,0,0,.697*s*q)
            }
         }
         for(let n=0;n<9;n++)B((n-4)*.401,9.312,.195,.164,.033,.043,n%2?pewter:lit)
      })
      // Paired flights allow a circuit to the gallery and back.
      const gallery=(D-stairEnd)
      B(0,high-.237,-D+gallery*.5,W*2,.474,gallery,tread)
      B(0,high-.421,-D+gallery*.5,W*2,.133,gallery,navy)
      for(let s of both){
         let x=s*lane
         const mid=-(stairStart+stairEnd)*.5
         B(s*5.978,2.14,mid,2.17,4.033,stairEnd-stairStart,slate)
         const facade=s*5.986
         P(facade,2.166,-stairStart+.034,1.907,3.806,0x454a50)
         for(let n=-5;n<=5;n++)P(facade+.171*n,2.141,-stairStart+.046,.054,3.775,pewter)
         B(facade,4.13,-stairStart+.083,2.051,.073,.178,chrome)
         B(facade,.217,-stairStart+.075,2.077,.146,.115,black)
         for(let n of both){
            B(facade+.98*n,2.184,-stairStart+.079,.049,3.798,.097,chrome)
            B(facade+.962*n,2.081,-stairStart+.142,.014,3.62,.036,lit)
         }
         const iu=(136+(s>0?188:0))/1024
         B(facade,2.123,-stairStart+.115,1.25,1.788,.061,0xb29565)
         panel(facade,2.123,-stairStart+.152,1.19,1.702,info,iu+.001,.002,iu+.182,.498)
         B(facade,3.061,-stairStart+.187,.792,.086,.181,pewter)
         B(facade,3.023,-stairStart+.222,.788,.021,.11,lit)
         // Warm low-level light and raised toe guards along the returns.
         for(let n of both){
            const edge=s*lane+n*(clear-.053)
            for(const [a,b] of [[stairStart,firstEnd],[secondStart,stairEnd]]){
               R(edge,steps(a)+.241,-a,edge,steps(b)+.241,-b,.017,lit,5)
            }
         }
         for(let f=0;f<2;f++){
            const d=f===0?stairStart:secondStart
            for(let j=0;j<flight;j++){
               let Y=rise+stepH*(f*flight+j+1),z=-d-stepD*(j+.5)
               B(x,Y-.112,z,2*clear,.224,stepD+.006,pewter)
               B(x,Y-.058,z+stepD*.5,2*clear,.117,.027,navy)
               B(x,Y-.009,z+stepD*.5,2*clear,.024,.046,silver)
            }
         }
         B(x,steps(firstEnd)-.104,-(firstEnd+secondStart)/2,2*clear,.208,landing,pewter)
         for(let t of both){
            for(let [a,b] of [[stairStart,firstEnd],[firstEnd,secondStart],[secondStart,stairEnd]])fence(x+t*clear,a,b,steps(a),steps(b))
         }
         fence(s*2.337,12.587,stairEnd,rise,rise)
         for(let j=0;j<3;j++){
            const X=s*(.704+1.281*j)
            B(X,high+1.103,-D+1.339,.964,2.177,.611,slate)
            B(X,high+1.448,-D+1.661,.804,1.148,.116,pewter)
            P(X,high+1.453,-D+1.723,.67,.933,blue)
            panel(X,high+1.574,-D+1.742,.632,.117,info,.002,0.6305,.498,0.7450)
            B(X,high+.903,-D+1.712,.733,.161,.285,dark,.0,-.273)
            B(X,high+1.956,-D+1.885,.451,.029,.034,lamp)
         }
         for(let j=0;j<3;j++){
            const z=-5.134-j*1.387
            G(s*6.953,0,z,-s*PI/2,()=>{
               const i=j+(s>0?3:0)
               B(0,1.334,0,1.138,2.481,.613,slate)
               B(0,1.363,.317,1.097,2.352,.031,pewter)
               B(0,1.396,.344,1.047,2.194,.032,navy)
               B(0,1.575,.379,1.021,1.363,.046,chrome)
               B(0,1.575,.407,.998,1.334,.023,dark)
               photo(i,0,1.575,.424,.974)
               lettering(i,0,0,.683,.371,.987,.119)
               B(0,2.308,.414,1.086,.067,.166,chrome)
               B(0,2.267,.477,.936,.016,.039,lit)
               B(0,.223,.347,1.178,.237,.201,black)
               for(let v of both)B(v*.509,1.573,.425,.013,1.38,.029,pewter)
               for(let n=0;n<9;n++)B((n-4)*.089,.464,.362,.027,.167-.022*Math.abs(n-4),.018,pewter)
            })
         }
      }
      // The little metal lighting desk stands behind the same safety
      // rail as the model, clear of both stair approaches.
      G(0,0,-12.714,0,()=>{
         B(0,1.463,.04,1.461,.491,.231,pewter)
         B(0,1.471,.176,1.413,.441,.073,black)
         lettering(-2,1,0,1.552,.223,1.267,.191)
         panel(0,1.361,.225,1.176,.128,plaque,0,0,1,1)
         for(let s of both){
            B(s*.657,1.46,.219,.023,.389,.017,chrome)
            B(s*.579,.811,-.051,.141,1.171,.139,pewter)
            B(s*.579,.612,.015,.043,.838,.021,lit)
            B(s*.579,.206,-.051,.186,.088,.182,black)
         }
         B(0,1.732,.032,1.548,.016,.304,chrome)
         for(let j=-2;j<=2;j++)B(j*.251,1.746,.089,.019,.011,.154,lit)
      })
      for(let [z,h] of [[-12.563,rise],[-stairEnd,high]]){
         B(0,h+.087,z,4.739,.162,.123,pewter)
         B(0,h+1.129,z,4.739,.081,.121,chrome)
         for(let x of [-2.35,-1.172,0,1.172,2.35])B(x,h+.596,z,.063,1.176,.093,chrome)
         P(0,h+.614,z,4.72,.936,wire)
      }
      for(let s of both){
         B(s*6.151,high+.548,-stairEnd,2.548,1.101,.064,slate)
         B(s*6.151,high+1.097,-stairEnd,2.546,.074,.131,chrome)
      }
      B(0,high+3.243,-D+.044,9.123,1.133,.327,dark)
      panel(0,high+3.243,-D+.244,6.247,.731,info,.002,0.6310,.498,0.7435)
      // The short cross-aisle has a low plaster soffit with bronze
      // orbits. Beyond it the full height of the display room opens up.
      // The two drops and the lamps are real silhouettes at eye level.
      function streetGallery(){
         const ivory=0xe3d8bc,brass=0xb38b49,skirts=0x4b4340
         B(-4.78,4.172,-2.477,10.474,.289,4.856,ivory)
         q.attributes.uv.array.set([.003,.124,.497,.124,.003,.001,.497,.001])
         M.makeRotationX(PI/2).scale(new T.Vector3(10.397,4.803,1))
         k.add(q,set.retail,M.setPosition(-4.78,4.013,-2.477))
         for(let z of [-4.84,-.103]){
            B(-4.74,3.998,z,10.382,.124,.095,brass)
            B(-4.731,3.937,z,10.404,.024,.112,lit)
         }
         for(let x of [-7.406,.476])B(x,4.103,-2.51,.116,.417,4.964,skirts)
         for(let [x,z,r] of [[-5.61,-2.867,.96],[-2.21,-2.59,1.042]]){
            const g=new T.TorusGeometry(r,.025,5,40).rotateX(PI/2)
            k.add(g,lit,M.makeTranslation(x,3.687,z))
            g.dispose()
            const rim=new T.TorusGeometry(r,.022,4,40).rotateX(PI/2)
            k.add(rim,brass,M.makeTranslation(x,3.734,z));rim.dispose()
            for(let a=0;a<3;a++){
               const t=a*2*PI/3+.412
               B(x+r*Math.sin(t),3.859,z+r*Math.cos(t),.014,.284,.014,chrome)
            }
         }
         // The wall beside the entry shows a framed gold deck guide.
         // Flush joints fit the original wall and keep the turn open.
         G(0,0,-1.138,PI,()=>{
            B(0,2.103,0,8.203,4.044,.076,ivory)
            B(0,.665,.059,8.211,1.116,.096,0xad9679)
            B(0,.188,.128,8.235,.154,.059,skirts)
            B(0,1.259,.119,8.232,.048,.075,brass)
            for(let n=0;n<2;n++)P(0,.586+.253*n,.118,8.121,.016,skirts)
            for(let j=-4;j<=4;j++)P(j*.91,2.657,.048,.012,2.702,0xb7a688)
            B(1.688,2.36,.095,3.082,1.739,.091,brass)
            card(1.688,2.362,.149,3.047,1.692,512,1792,512,256)
            B(1.688,3.308,.166,3.174,.071,.169,brass)
            B(1.688,3.268,.208,3.119,.025,.046,lit)
            for(let j of [-1,0]){
               const x=-1.239+j*1.586
               B(x,2.284,.092,1.242,1.657,.057,brass)
               const u=(136+(1+j)*188)/1024
               panel(x,2.282,.129,1.182,1.556,info,u+.002,.004,u+.181,.496)
               B(x,3.182,.136,1.251,.063,.086,lit)
            }
         })
         for(let t of both){
            const a=t*5.699
            B(a,2.119,-.08,3.184,4.091,.117,0xc7baa2)
            B(a,.693,-.183,3.146,1.161,.149,skirts)
            for(let j=-1;j<=1;j++){
               const x=a+j*1.042
               G(x,0,-.194,PI,()=>{
                  B(0,2.392,0,1.026,2.143,.071,navy)
                  P(0,2.392,.043,.989,2.011,0x202633)
                  const u=.5+(j+1)/6,v=t>0?.5:0
                  panel(0,2.438,.061,.892,1.41,info,u+.002,v+.008,u+1/6-.002,v+.492)
                  B(0,3.288,.07,.476,.057,.084,lit)
                  B(0,1.636,.074,.917,.016,.027,brass)
               })
            }
         }
         // A suspended, double-sided direction blade. A person turning
         // from the street sees the arrow pointing along the visitor path.
         G(.067,0,-2.961,-PI/2,()=>{
            B(0,3.217,0,2.219,.424,.136,0x191a1c)
            for(let s of both){
               B(.809*s,3.726,0,.022,.635,.025,chrome)
               B(0,3.217+s*.219,0,2.217,.019,.154,brass)
            }
            panel(0,3.214,.076,1.837,.242,info,.002,0.7750,.498,0.8795)
            G(0,3.214,-.076,PI,()=>panel(0,0,0,1.819,.236,info,.002,0.5035,.498,0.6185))
         })
      }
      phases(k,galleryServices,streetGallery)
   }
   function serviceWorks(extra,x0,edge){
      const curb=0x6e6a66,iron=0x4b5355,dark=0x242827,steel=0x827f76
      G(x0,0,edge,0,()=>{
         // Set the fan plant back behind its trussed screen. The pair
         // of five-unit banks follows the 2024 city orthophoto.
         box(0,5.517,-1.005,extra-.014,11.034,1.776,dark)
         box(0,1.158,.112,extra-.071,2.341,.389,curb)
         for(let j=0;j<5;j++){
            const u=extra*((j+.5)/5-.5),w=extra/5
            box(u,2.195,.289,w-.065,.254,.198,iron)
            for(let h of [.614,1.229,1.797])plane(u,h,.311,w-.096,.019,0x5c5650)
            plane(u-w*.5+.04,1.08,.323,.024,2.155,0x3c3d3b)
            for(let side of both){
               const x=u+side*.228*w
               plane(x,3.669,.328,w*.411,2.632,0x323738)
               for(let y of [2.513,4.821])box(x,y,.358,w*.446,.103,.148,0x555b58)
               for(let k=0;k<9;k++)plane(x,2.682+k*.228,.361,w*.408,.043,0x515755)
               box(x-side*.662,3.517,.436,.031,.482,.107,steel)
            }
            if(j===1||j===4){
               box(u,4.294,.398,.668,.44,.035,0xe0dbbe)
               plane(u,4.417,.423,.651,.107,0x97312b)
               for(let k=0;k<3;k++)plane(u,4.274-.057*k,.423,.44-.044*k,.017,0x383938)
            }
            for(let h of [5.547,9.026]){
               plane(u,h+1.351,.009,w-.345,2.622,0x353c3e)
               for(let i=0;i<9;i++)plane(u,h+.211+.272*i,.018,w-.494,.193,0x47494a,0,.413)
               const a=side=>u+side*w*.473
               for(let s of both){
                  k.rod(a(s),h,.224,a(-s),h+2.996,.224,.078,iron,4)
                  box(a(s),h+1.463,.097,.108,3.236,.394,0x5d6567)
               }
            }
            for(let n=0;n<3;n++)box(u,5.416+n*3.351,.201,w-.027,.264,.405,0x454e51)
            box(u-w*.5+.109,2.755,.197,.188,5.432,.599,iron)
            box(u-w*.5+.105,1.036,.241,.221,2.113,.583,0x696962)
            if(j%2)box(u,5.053,.374,.691,.096,.294,lit)
         }
         for(let h of [5.588,8.993,12.283]){
            box(0,h,.489,extra-.025,.094,.237,0x717576)
            box(0,h+.079,.484,extra-.1,.054,.142,0x23292a)
         }
         // The independent lower soffit and wall returns keep both the
         // east and west obliques closed without an extra back surface.
         for(let s of both){
            const x=s*(extra/2-.141)
            box(x,5.884,-.582,.285,11.773,1.537,0x555c5c)
            box(x,2.683,.42,.301,5.446,.316,iron)
         }
         const fan=new T.CylinderGeometry(1.488,1.424,.253,18,1,true)
         for(let z of [-1.913,-16.341]){
           box(0,12.919,z,18.524,.879,3.988,0x76736a)
           for(let j=-2;j<=2;j++){
              const u=j*3.635
              k.add(fan,iron,M.makeTranslation(u,13.456,z))
              k.rod(u,13.351,z,u,13.397,z,1.4,dark,16)
              for(let a=0;a<5;a++){
                 const t=PI*2*a/5
                 plane(u+.713*Math.cos(t),13.423,z-.713*Math.sin(t),1.318,.317,steel,t+.109,-PI/2)
              }
              k.rod(u,13.395,z,u,13.619,z,.159,iron,8)
           }
           for(let n of both)k.rod(-9.251,13.489,z+n*1.604,9.251,13.489,z+n*1.604,.064,iron,6)
         }
         fan.dispose()
      })
   }
   // At the west end of 33rd the two outer retail modules actually
   // share a delivery recess. The far wall stops at the solid core. A
   // single parked panel van hides the shallow return on the left.
   function loadingDock(w){
      const amber=0xd5a41f,white=0xcbc5b6,iron=0x4d5052,black=0x111214
      box(0,4.652,-.35,w,1.052,.582,black)
      name(23,0,4.627,-.027,2.642,.433)
      for(let h of [4.141,4.215,5.02,5.121])box(0,h,-.004,w-.021,.051,.107,chrome)
      box(0,3.918,-1.269,w,.406,2.794,white)
      box(0,3.773,-.989,w-.109,.214,.166,iron)
      box(0,.008,-1.377,w,.035,2.768,0x7f7b6d)
      plane(0,1.905,-2.76,w,3.755,0x222427)
      for(let j=-1;j<=1;j++){
         const x=j*3.304
         plane(x,1.629,-2.722,3.167,3.043,0x303031)
         plane(x,1.553,-2.701,3.008,2.729,0x252426)
         box(x,3.609,-1.834,1.209,.113,.209,iron)
         box(x,3.548,-1.834,1.114,.049,.158,lit)
         box(x+1.381,3.603,-1.424,.093,.142,2.421,0x545453)
         for(let a=0;a<3;a++)plane(x,2.789-.092*a,-2.685,2.992,.038,iron)
      }
      for(let s of both){
         let x=s*(w*.5-.343)
         box(x,2.013,-1.324,.693,4.026,2.691,0x8b8b84)
         box(x,2.727,-.541,.701,2.564,1.207,white)
         box(x,.729,-.587,.708,1.454,1.329,amber)
         for(let j=0;j<3;j++)box(x,1.459+j*.712,-.377,.717,.026,.889,0xa8a697)
         box(x,3.574,.111,.231,.256,.164,iron)
         k.rod(x,3.593,.192,x,3.593,.249,.092,0xb52420,9)
         box(x-s*.449,2,-2.113,.113,3.972,.182,chrome)
         k.rod(x-s*.562,.026,-.671,x-s*.562,1.248,-.671,.092,amber,9)
         k.rod(x-s*.562,.927,-.671,x-s*.562,1.029,-.671,.098,0x473529,9)
         box(x-s*.547,.071,-.683,.349,.133,.432,iron)
      }
      // Low rubber bumpers, pressed-steel plate, pipework, wheel stops.
      box(0,.538,-2.551,w-.872,.977,.367,0x4f4a43)
      box(0,1.042,-2.491,w-.881,.08,.521,0x746c59)
      for(let j=-3;j<=3;j++){
         box(j*1.331,.688,-2.289,.179,.699,.164,black)
         box(j*1.331,.814,-2.201,.141,.067,.036,0xb9a974)
      }
      for(let y of [3.231,3.476])k.rod(-5.183,y,-2.279,5.173,y,-2.279,.05,iron,6)
      const cone=new T.CylinderGeometry(.034,.178,.609,9)
      const tape=new T.CylinderGeometry(.072,.112,.153,9)
      for(let x of [-4.118,.381,2.877]){
         box(x,.069,-.418,.423,.056,.424,black,x*.151)
         k.add(cone,0xcd4e16,M.makeTranslation(x,.392,-.419))
         k.add(tape,0xf1dfb7,M.makeTranslation(x,.457,-.42))
      }
      cone.dispose();tape.dispose()
      // A hand truck and small cartons visible at the dark end of the bay.
      for(let a of [1.73,2.982]){
         for(let j=0;j<4;j++){
            const x=a+.491*(j%2),Y=1.292+.403*(j>>1)
            box(x,Y,-2.172,.469,.399,.389,(j+a)%2>1?0x825f3f:0x957359)
            plane(x,Y,-1.971,.049,.37,0xb8a17c)
            plane(x-.109,Y+.04,-1.965,.127,.094,0xe2d2b5)
         }
      }
      for(let s of both){
         box(3.802+.245*s,.761,-1.201,.024,1.476,.047,0xad551e,0,-.151)
         k.rod(3.762+.254*s,.181,-1.059,3.852+.296*s,.181,-1.059,.139,black,6)
      }
      box(3.803,1.419,-1.303,.528,.047,.046,0xb0763f)
      box(3.803,.091,-.971,.557,.042,.409,0xa4a39c)
      // Delivery van. The van, cartons and cones are static details tucked
      // fully behind the curb and out of the playable traffic system.
      G(-1.953,.003,-.293,-.019,()=>{
         const cream=0xe2e3d8,steel=0xb7bec0,tire=0x171718
         box(0,.684,-1.441,2.016,.756,1.922,cream)
         box(0,.914,-.551,1.979,.764,.873,cream)
         box(0,1.546,-1.844,2.011,1.512,1.133,cream)
         box(0,2.236,-1.664,2.021,.112,1.371,cream)
         box(0,1.305,-.399,1.948,.067,.669,cream,0,.078)
         box(0,1.763,-.914,1.927,1.012,.082,0x27333a,0,-.537)
         plane(0,1.757,-.864,1.886,.891,shop,0,-.537)
         box(0,2.191,-1.162,1.992,.09,.136,cream)
         for(let s of both){
            box(.958*s,1.756,-.917,.081,1.105,.122,cream,0,-.537)
            box(1.062*s,1.443,-.815,.186,.049,.081,0x212426)
            box(1.148*s,1.507,-.781,.11,.29,.183,tire)
            box(1.146*s,1.511,-.68,.088,.239,.017,steel)
            box(.428*s,1.422,-.619,.628,.029,.042,tire,0,0,.046*s)
            box(.883*s,.414,-.837,.281,.773,.596,tire)
            box(.777*s,.939,-.097,.363,.223,.159,chrome)
            plane(.763*s,.936,-.012,.292,.166,0xcac8b9)
            plane(.913*s,.95,-.007,.063,.151,0xb7752c)
            box(.678*s,.473,-.052,.337,.092,.071,tire)
         }
         box(0,.514,-.132,2.068,.275,.291,tire)
         box(0,.931,-.099,1.192,.364,.149,0x202124)
         for(let j=0;j<4;j++)plane(0,.798+.086*j,-.018,1.172,.024,steel)
         box(0,.938,.007,.128,.076,.049,chrome)
         box(0,.572,.027,.352,.178,.023,0xd29f38)
         plane(0,.582,.046,.233,.035,0x56402b)
      })
   }
   function podium(){
      const extra=b.w-W
      if(extra>.04){
        box(-b.w/2,6.23,D*.255-(near?.507:0),extra,12.46,D*.381-(near?1.014:0),0x91867d)
        if(near){
          const serviceX=-b.w/2
          const edge=D*.4455
          for(const s of both){
            box(serviceX,12.51,D*.255+s*(D*.19-.145),extra,.34,.289,0xa79c91)
            box(serviceX+s*(extra/2-.145),12.51,D*.255,.289,.34,D*.38,0xa79c91)
          }
          serviceWorks(extra,serviceX,edge)
        }
      }
      if(!near){
        plane(0,H,0,W,D,0x817869,0,-PI/2)
        faces(W,D,(w,street)=>{
          const n=street==='33'||street==='34'?21:9
          if(street==='rear'){plane(0,H/2,0,w,H,0x968a81);return}
          plane(0,2.59,0,w,5.18,0x37383c)
          ribbons(w,5.18,H-.88,4,Array(n).fill(2))
          plane(0,H-.44,0,w,.88,stone)
          if(!far)for(let j=0;j<n;j++){
            const x=w*((j+.5)/n-.5)
            if(n===21&&(j===6||j===14))box(x,4.61,1,w/n,.912,3.194,chrome)
            else box(x,2.31,.06,.125,4.62,.23,silver)
          }
        })
        return
      }
      // Dedicated recessed shells behind both retail and the orders above.
      // Split the lower solids around the two entrance halls. Maintain
      // continuous opaque backing for every neighboring display.
      for(let [lo,hi,margin,diff,clr] of [[0,4.88,2.86,2.86,dark],[5.06,22.1,1.54,1.54,stone]]){
         const x=-W/2,X=W/2-diff,z=margin-D/2,Z=-z,L=W/2-endL-.583,V=visitX+depthV-(b.w-W)*.5+.443
         function backing(a,b,c,d,start=lo){box((a+b)/2,(start+hi)/2,(c+d)/2,b-a,hi-start,d-c,clr)}
         backing(x,V,-10.728,Z)
         backing(V,L,z,Z)
         backing(L,X,z,-4.898)
         backing(L,X,4.898,Z)
         if(lo){
            backing(L,X,-4.898,4.898,11.691)
            backing(x,V,z,-10.728,10.388)
            backing(x,V,z,z+.546)
         }
      }
      G(visitX-X,0,visitZ,-PI/2,()=>phases(k,visitor))
      phases(k,baseRoof,podiumFaces)
   }
   function baseRoof(){
      box(-.42,22.15,0,W-.86,.3,D-1.72,0x90867b)
      // Lead coping and expansion seams across the flat upper surface of
      // the podium. A few small utility vents out of sight of the sidewalks.
      faces(W-2.042,D-2.076,w=>{
        box(0,H+.029,0,w,.087,.334,0x9a9187)
        box(0,H+.094,.088,w-.046,.058,.216,0xb1aba0)
        box(0,H+.023,-.66,w-1.56,.042,.327,0x595754)
      })
      for(const s of both){
        const x=s*(W/2-9)
        for(let j=-10;j<=10;j++)
          plane(x,H+.014,j*2.52,13,.055,0x645f59,0,-PI/2)
        for(let j=-2;j<=2;j++)
          plane(x+j*2.52,H+.018,0,.055,D-5.61,0x6a6560,0,-PI/2)
        for(let j=-19;j<=19;j++)
          plane(j*2.46,H+.016,s*(D/2-3.04),.043,2.96,0x605852,0,-PI/2)
      }
      for(let j=-2;j<=2;j++){
         const x=-W/2+6.72,z=6.98*j
         box(x,H+.274,z,2.61,.494,2.31,0x756e65)
         box(x,H+.579,z,2.55,.143,2.22,0xabaaa3)
         k.rod(x,H+.65,z,x,H+.73,z,.94,0x524f4b,12)
         for(let i=-4;i<=4;i++)box(x,H+.761,z+i*.171,Math.sqrt(3.62-(i*.32)**2),.061,.063,chrome)
      }
   }
   function curbGuards(){
      // Leave a broad approach centred on 20 W 34th. The closed return of
      // the brushed steel surround extends under the sidewalk seam.
      for(const dx of guards)G(retail+dx,0,north-guardLine,0,()=>{
         box(0,.009,0,.58,.037,.506,0x464449)
         box(0,.052,0,.5,.079,.43,0x6b6869)
         box(0,.446,0,.486,.712,.41,0xa0a3a1)
         if(!near)return
         // Fold the chamfer down toward the street.
         const a=[-.243,.798,-.205],b=[.243,.798,-.205],c=[.243,.926,.153],d=[-.243,.926,.153]
         facet(a,d,c,chrome);facet(a,c,b,chrome)
         for(const s of both){
           const u=s*.243,A=[u,.798,-.205],B=[u,.798,.153],C=[u,.926,.153]
           facet(A,s>0?C:B,s>0?B:C,0x969a99)
           box(s*.224,.44,0,.02,.7,.422,silver)
           plane(s*.251,.448,0,.369,.673,0x949897,s*PI/2)
           box(s*.248,.448,-.171,.019,.69,.019,silver)
           plane(0,.451,s*.211,.429,.68,s<0?0x9c9f9e:0xa6a8a5,s<0?PI:0)
           for(let j=0;j<2;j++)box(s*.225,.446,j*.394-.197,.036,.712,.031,chrome)
         }
         box(0,.856,.179,.486,.14,.052,chrome)
         box(0,.106,0,.503,.019,.425,silver)
      })
   }
   function podiumFaces(){
      faces(W,D,(w,street)=>{
        if(street==='rear'){
           phases(k,function rear(){box(0,11.14,-.15,w,22.28,.25,0x8f8275)})
           return
        }
        const fifth=street==='5',side=street==='33'
        if(fifth){
          // Three paired bays per side, bounded with half-bays.
          const main=10.85,step=(w-main)/8
          let x=-w/2
          for(let i=0;i<11;i++){
             const half=[0,4,6,10].includes(i)
             const width=i===5?main:half?step/2:step
             G(x+width/2,0,0,0,()=>{
               if(i===5)phases(k,function fifthAvenue(){portal(main,true,street)})
               else phases(k,function retailBay(){
                 monumental(width,half,i>5?i:0)
                 const id=({1:11,3:11,7:4,9:4})[i]??null
                 shopfront(width,id,i===2||i===9,i===10?1:0,street,i)
               })
             })
             x+=width
          }
        }else{
           const main=8.21,step=(w-main*2)/19
           // Index zero is west on 33rd but east on 34th.
           const ids=side?[null,null,7,7,7,7,null,5,5,5,8,8,8,6,null,16,12,9,null,11,null]:
              [4,null,4,null,null,10,null,null,null,13,null,null,null,14,null,15,15,15,2,2,2]
           let x=-w/2
           for(let i=0;i<21;i++){
             const entry=i===6||i===14,width=entry?main:step
             G(x+width/2,0,0,0,()=>phases(k,function shopBay(){
               if(entry)portal(main,false,street)
               else{
                 monumental(width,false,!side&&i<4?i+11:0)
                 if(side&&i<2){
                    if(!i){
                       G(width/2,0,0,0,()=>loadingDock(width*2))
                       for(let s of both)for(let h of [7.397,11.86]){
                          const u=s*width*.25
                          const H=h<10?3.615:2.751
                          plane(u,h,-1.103,1.691,H,0x421d1d)
                          for(let k=0;k<14;k++)plane(u,h+(k-6.5)*(H/14),-1.085,1.632,H*.024,0x75413b)
                       }
                    }
                    return
                 }
                 shopfront(width,ids[i],side?[3,8,11,13,15,16,17,19].includes(i):[2,5,9,13,16,20].includes(i),!side&&i===0?-1:0,street,i)
               }
             }))
             x+=width
           }
        }
      })
      phases(k,function corners(){for(const s of both){
        box(W/2-.988,13.53,s*(D/2-.986),.578,16.87,.578,stone)
        box(W/2-.113,2.58,s*(D/2-.113),.243,5.16,.243,chrome)
      }})
   }
   G(b.x,0,b.z,b.ry,()=>{
      if(!far)phases(k,curbGuards)
      G(X,0,0,0,()=>phases(k,podium))
      // Tower centred laterally on the numbered street frontage, shifted
      // downtown between the unequal 20' / 30' street setbacks.
      G(X,0,1.42,0,()=>phases(k,
        ...tiers.map(band=>function shaft(){tier(band)}),
        ...far?[]:[engineering],...near?[observatory,crown]:[],summit))
      phases(k,function release(){folded.dispose();q.dispose()})
   })
 }
 window.Landmarks ||= {}
 window.Landmarks.empire={phased:true,phaseMid:true,bins:['1015862'],ignoreBins:['1015862'],north:28.97,lifts,scopes:optics,init,walk,rainRoof,block,build}
})()

