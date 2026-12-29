'use strict'
// West 72nd Street & Central Park West. Source notes in research/dakota.md.
;(()=>{
 const {PI:pi,sin,cos,min,max,abs,round,sqrt,hypot,atan2}=Math,tau=2*pi,half=pi/2,both=[-1,1]
 const cream=0xe6d3b3,trim=0xb8a080,shade=0x80684f,iron=0x272627,slate=0x494749,bronze=0x594331,copper=0x687d74,brass=0xcca160,leaf=0x233628
 const X=-44.75,Z=-45.9,D=31.525,W=30.75,portal=15.44
 const IX=81.89,IZ=17.18
 const bins=['1028637','1028618','1028636','1028670','1028714','1028619'],walls=[],cache=new WeakMap()
 const box=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 const rect=(x,z,w,d)=>walls.push(box(x,z,w,d))
 const courtyard=[[ -12.35,portal],[12.55,portal],[12.55,8.11],[6.32,8.11],[6.32,-8.34],[12.55,-8.34],[12.55,-14.76],[-12.35,-14.76],[-12.35,-8.34],[-6.76,-8.34],[-6.76,8.11],[-12.35,8.11]]
 // Keep the court and the full passage through the 72nd Street wing accessible.
 for(let s of both){
    const d=(W-2.25)*.5
    rect(X+s*(2.25+d),Z+(portal+D)/2,d*2,D-portal)
    const a=s>0?12.55:12.35,b=s>0?6.32:6.76
    rect(X+s*(W+a)*.5,Z+.34,W-a,30.2)
    rect(X+s*(a+b)*.5,Z-.115,a-b,16.45)
    rect(X+s*17.85,Z+D+.671,26.24,1.342)
 }
 rect(X,Z+(-14.76-D)/2,2*W,D-14.76)
 rect(X+W+.712,Z,1.424,2*D-.17)
 // The grille leaves swing inward. The hinge line, rendered leaf and
 // swept metal footprint share one placement, with a walkable centre.
 const leaves=both.map(s=>({x:s*1.698,z:D-1.108,a:-s*1.042,w:2.124}))
 for(const {x,z,a,w} of leaves)walls.push(box(0,0,w+.079,.153).map(([u,v])=>
    [X+x+u*cos(a)+v*sin(a),Z+z-u*sin(a)+v*cos(a)]))
 const booth={x:-3.711,z:D+1.207}
 rect(X+booth.x,Z+booth.z,1.253,1.264)
 for(const s of both){
    rect(X+s*2.849,Z+D+.371,.902,.802)
    rect(X+s*2.308,Z+D+1.144,.378,.391)
    rect(X+s*4.062,Z+D+.342,1.321,.673)
    walls.push(box(0,.906,1.916,.343).map(([u,v])=>
       [X+W+.7071*(s*u+v),Z+s*D+.7071*(s*v-u)]))
 }
 const exteriorGuests=[{x:X-1.741,z:Z+D+.278,yaw:.393,role:'view',formal:'suit'}]
 const strips=[[15.59,-31.841,.474,40.23],[15.59,25.24,.474,26.56],[27.84,-11.79,14.34,.416],[26.04,11.73,12.32,.416]]
 for(const s of strips)rect(...s)
 for(let x of [-3.75,3.75])for(let z of [-11.2,11.2])rect(X+x,Z+z,1.452,1.452)
 for(const s of both){
    rect(-13.161,46.58+s*2.188,.726,.711)
    rect(-9.453,46.58+s*1.636,.141,.141)
 }
 // Only the two urns and slender support posts stop pedestrians. Keep
 // the whole shaded route under each numbered canopy clear.
 for(const z of [-207.19+7*61.64/26,-207.19-7*61.64/26])for(const s of both){
    rect(-13.578,z+s*2.116,.732,.732)
    rect(-10.818,z+s*1.746,.147,.147)
 }
 const south=(x,z)=>[X+x,Z+z]
 // The privately tended strips occupy only the edge against the
 // building. Reserve the clear sidewalk, all doors and curb ramps.
 const plots=[]
 function beds(row,x,a,b,cuts,depth){
    let z=a
    for(const [at,gap] of [...cuts,[b,0]]){
       const end=at-gap
       if(end-z>1.28){
          const w=end-z
          plots.push({row,x,z:z+w*.5,w,depth})
          rect(x,z+w*.5,depth+.117,w+.044)
       }
       z=at+gap
    }
 }
 beds(145,-13.724,-236.58,-177.76,[
    [-232.083,1.013],[-223.787,2.853],[-215.487,1.013],
    [-198.894,1.013],[-190.596,2.853],[-182.299,1.013]],.856)
 beds(135,-13.641,-156.871,-96.811,[[-148.34,1.491],[-126.707,3.236],[-105.281,1.294]],.739)
 beds(115,-13.139,16.933,76.217,[[23.921,1.397],[46.581,3.247],[69.164,1.397]],.961)
 let height
 function init(k,b){
    const c=cos(b.ry),s=sin(b.ry)
    height=(x,z)=>k.height?.(b.x+c*x+s*z,b.z-s*x+c*z)||0
    const host=exteriorGuests[0]
    host.y=height(host.x,host.z)+.079
 }
 function walk(x,z){
    if(x>X-12.4&&x<X+12.65&&z>=Z-14.77){
       // Follow the exposed pavement to the arch. Between sidewalk
       // and passage the road sampler otherwise drops by 19 cm.
       if(z<=Z+portal)return height(x,z)+.074
       if(abs(x-X)<2.442&&z<=Z+D+.917)return height(x,z)+.084*min(1,(Z+D+.917-z)/.836)
    }
    return null
 }
 const labels=['THE DAKOTA','1 WEST 72ND STREET','THE SAN REMO','145','146','THE MAJESTIC','115','THE LANGHAM','135','MAYFAIR TOWERS','15','OLIVER CROMWELL','12','STRAWBERRY FIELDS','QUIET ZONE','CENTRAL PARK','WOMEN’S GATE','72 Street','B   C','1']
 function materials(k){
    const prime=m=>{
       for(const sheet of [m.print,m.tower,m.stone,m.brick])k.prepare?.queueTexture?.(sheet.map)
       return m
    }
    if(cache.has(k.shared))return prime(cache.get(k.shared))
    // Preserve the original office-window seed after moving the inlay to its own group.
    const T=k.T,r=k.rng(3319423225),widths=[]
    // The same random stream is shared across all four surfaces.
    // Complete them in order before any of the facade passes use them.
    const queue=k.phases||(fn=>fn())
    const sheet=(w,h,paint)=>k.tex(w,h,ctx=>queue(function westFinish(){paint(ctx)}),true)
    const print=sheet(1024,512,c=>{
       c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff'
       labels.forEach((s,i)=>{
          if(i===2)s='San Remo'
          if(i===5)s='MAJESTIC'
          c.font=i===2?'italic 51px Georgia':i>=17||i===5?'bold 48px Arial':'bold 47px Georgia'
          const w=min(246,Math.ceil(c.measureText(s).width)+3)
          c.fillText(s,128+256*(i%4),51.2+102.4*Math.floor(i/4),w-2)
          widths.push(w)
       })
    })
    const office=sheet(768,512,c=>{
       // Horizontal families of shadows, cubicles and blinds with
       // daylit edges. The glazing shader moves reflections independently.
       for(let i=0;i<12;i++)for(let j=0;j<8;j++){
          const X=i*64,Y=j*64
          c.fillStyle=['#3e4748','#17191c','#21262a','#3b3e40','#1f2525','#262a2a','#2c3639','#1d2527'][r()*8|0]
          c.fillRect(X,Y,64,64)
          if(r()<.53){
             const h=8+r()*47
             c.fillStyle=r()>.8?'#949188':'#797973'
             c.fillRect(X,Y,64,h)
             c.fillStyle='#24252969'
             for(let k=1;k<h;k+=3)c.fillRect(X,Y+k,64,.77)
          }else{
             c.fillStyle=r()>.62?'#dfba8e':'#cdc7ac'
             c.fillRect(X+11,Y+14,31,1.35)
             c.fillStyle='#ded5b4a6';c.fillRect(X+13,Y+19,28,.86)
          }
          c.fillStyle='#191a1d9e'
          c.fillRect(X,Y,64,5);c.fillRect(X,Y,4,64)
          c.fillStyle='#15151580';c.fillRect(X+31,Y,1.53,64)
          c.fillStyle='#f2e8cf33';c.fillRect(X,Y+60,64,1.06)
       }
    })
    office.wrapS=office.wrapT=T.RepeatWrapping
    const wall=sheet(512,512,c=>{
       c.fillStyle='#edeae7';c.fillRect(0,0,512,512)
       for(let start=0;start<9037;start+=2259)queue(function flecks(){
          for(let i=start;i<min(start+2259,9037);i++){
             c.fillStyle=r()<.5?'#39261a16':'#fffffb82'
             c.fillRect(r()*512,r()*512,1+r()*6,.6+r()*2.1)
          }
       })
       queue(function joints(){
          for(let i=0;i<8;i++){
             c.fillStyle='#25170c39'
             c.fillRect(0,i*64,512,1.3)
             c.fillRect(i%2*128,i*64,1.18,64);c.fillRect(i%2*128+256,i*64,1.18,64)
             c.fillStyle='#fffddbbf';c.fillRect(0,i*64+1.47,512,.96)
          }
       })
    })
    wall.wrapS=wall.wrapT=T.RepeatWrapping
    const brick=sheet(512,512,c=>{
       c.fillStyle='#c9beb2';c.fillRect(0,0,512,512)
       for(let i=0;i<64;i++)for(let j=-1;j<24;j++){
          let v=195+round(r()*54),x=(j+.5*(i%2))*512/24
          c.fillStyle='rgb('+v+','+(v-4)+','+(v-7)+')'
          c.fillRect(x,i*8,20.31,7.27)
          c.fillStyle='#28201f30';c.fillRect(x,i*8,20.1,.91)
       }
    })
    brick.wrapS=brick.wrapT=T.RepeatWrapping
    const m={
       brick:new T.MeshStandardMaterial({map:brick,vertexColors:true,roughness:.82,side:T.DoubleSide}),
       print:new T.MeshBasicMaterial({map:print,alphaTest:.31,side:T.DoubleSide,vertexColors:true}),
       metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.35,side:T.DoubleSide}),
       tower:new T.MeshStandardMaterial({map:office,vertexColors:true,roughness:.61,side:T.DoubleSide}),
       light:new T.MeshBasicMaterial({color:0xffda94,toneMapped:false}),
       stone:new T.MeshStandardMaterial({map:wall,vertexColors:true,bumpMap:wall,bumpScale:.026,roughness:.79,side:T.DoubleSide}),
       widths
    }
    for(let a of [m.print,m.light])a.userData.noShadow=true
    {
       const mat=m.tower
       mat.name='CPW · shaded sash and bronze'
       mat.customProgramCacheKey=()=>k.viewGlass?.bind?'cpwGlazed':'cpwPainted'
       mat.onBeforeCompile=s=>{
          k.viewGlass?.bind(s)
          const q='varying vec3 cpwPt;varying vec3 cpwN;varying vec2 cpwUV;\n'
          s.vertexShader=q+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             cpwPt=(modelMatrix*vec4(position,1.)).xyz;
             cpwN=mat3(modelMatrix)*normal;
             cpwUV=uv;`)
          const reflection=`
             vec3 n=normalize(cpwN);
             vec3 eye=normalize(cameraPosition-cpwPt);
             float facing=clamp(dot(eye,n),.087,1.);
             vec3 bounce=reflect(-eye,n);
             vec3 target=cpwPt+bounce*30./facing;
             vec2 grid=vec2(target.x*n.z-target.z*n.x,target.y-28.);
             float lot=fract(sin(floor(grid.x/25.)*.474)*556.7);
             vec2 window=grid/vec2(2.66+lot,3.46);
             vec2 delta=min(vec2(.26),.024+fwidth(window));
             vec2 pane=1.-smoothstep(vec2(.336)-delta,vec2(.336)+delta,abs(fract(window)-.5));
             vec3 facade=mix(vec3(.088,.12,.158),vec3(.38,.281,.213),lot);
             vec3 sky=mix(vec3(.71,.78,.91),vec3(.159,.364,.61),smoothstep(.0,.83,bounce.y));
             facade*=1.-.79*pane.x*pane.y;
             float cutoff=9.+lot*26.;
             float canopy=smoothstep(.54,.84,n.x);
             float leaves=sin(grid.x*.927)*cos(grid.y*1.732)*.58+sin(grid.y*.256-grid.x*1.61)*.37;
             facade=mix(facade,vec3(.056,.103,.039)*(.71+leaves*.26),canopy);
             cutoff=mix(cutoff,12.+4.*sin(grid.x*.265)+leaves,canopy);
             vec3 image=mix(vec3(.12,.117,.121),mix(facade,sky,smoothstep(cutoff,cutoff+3.,grid.y)),smoothstep(.0,3.,grid.y));
             float specWeight=.167+.462*pow(1.-facing,2.43);
          `
          {
             // SDF windows for thousands of far office bays. Horizontal
             // offsets of 128 units encode the four facade families.
             s.fragmentShader=q+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
                #include <color_fragment>
                ${reflection}
                vec2 cell=cpwUV;
                float mode=floor(cell.x/128.);
                cell.x-=128.*mode;
                vec2 st=fract(cell);
                vec2 e=abs(st-.5);
                float fw=clamp(fwidth(cell.x)+fwidth(cell.y),.005,.66);
                bool arch=mode>2.5&&mode<3.5;
                bool curtain=mode>1.5&&!arch;
                vec2 aperture=arch?vec2(.406,.404):curtain?vec2(.477,.408):mode>.5?vec2(.281,.324):vec2(.316,.346);
                float mask=max(e.x-aperture.x,e.y-aperture.y);
                if(arch&&st.y>.56)mask=max(mask,length((st-vec2(.5,.56))*vec2(.85,1.))-.343);
                float band=1.-smoothstep(-fw*.43,fw*.43,mask);
                float head=1.-smoothstep(.014-fw*.33,.014+fw*.33,abs(mask));
                vec3 color=diffuseColor.rgb;
                color*=1.-(arch ? .09:.15)*smoothstep(.107,.483,e.x);
                // A plane gets one stable offset for every sill and
                // blind on it, including the two faces of an oriel.
                float course=floor(dot(cpwPt.xz,n.xz)*.582+.117);
                vec2 room=cell+mod(course*vec2(1.,3.),vec2(12.,8.));
                float tintHash=fract(sin(dot(floor(room),vec2(21.197,34.43))+course*.21)*4288.);
                if(!curtain){
                   vec2 joint=vec2(cell.x*3.+.5*mod(floor(cell.y*11.),2.),cell.y*11.);
                   vec2 seam=.5-abs(fract(joint)-.5);
                   float mortar=1.-smoothstep(.008,.037+fw*2.,min(seam.x,seam.y));
                   color*=(.928+.101*tintHash)-.154*mortar*(1.-smoothstep(.027,.09,fw));
                   color*=1.-.14*smoothstep(.73,.964,st.y)*(1.-smoothstep(.414,.49,e.x));
                }
                color*=1.-.19*smoothstep(.462-fw*.35,.462+fw*.35,e.y);
                if(mode<.5&&e.x<.328)color*=.439;
                if(curtain)color=mix(vec3(.087,.111,.12),color,smoothstep(.46,.48,e.x));
                color=mix(color,arch?vec3(.93,.779,.51):vec3(.094,.084,.081),head*.641);
                vec3 interior=texture2D(map,room/vec2(12.,8.)).rgb;
                #ifdef CITY_VIEW_GLASS
                float dist=length(vViewPosition);
                if(band>.01&&dist<99.&&facing>.107){
                   vec2 warp=(st-.5)*(1.-4.*e.yx*e.yx);
                   vec3 dir=normalize(bounce+.024*vec3(n.z*warp.x,warp.y,-n.x*warp.x));
                   image=viewReflect(cpwPt,n,dir,dist,image);
                }
                #endif
                float recess=smoothstep(-.084,-.007,mask)*(1.-smoothstep(.063,.19,fw));
                vec3 glassColor=mix(interior,image,min(.94,specWeight+(curtain ? .142:.096)));
                glassColor*=1.-recess*(.173+.357*st.y);
                float curtainRatio=smoothstep(.15,.68,tintHash);
                float curtainLine=1.-.71*curtainRatio;
                float drop=smoothstep(curtainLine-.017,curtainLine+.017,st.y);
                glassColor*=.706+.375*tintHash;
                glassColor=mix(glassColor,vec3(.361,.321,.264),drop*step(.77,tintHash)*.462);
                vec2 bar=abs(st-vec2(.5,.464));
                glassColor*=1.-.487*(1.-smoothstep(.005,.015+fw*.31,min(bar.x,bar.y)))*(1.-smoothstep(.045,.15,fw));
                diffuseColor.rgb=mix(color,glassColor,band);
             `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glassColor*band*.21;')
          }
       }
    }
    queue(function finishSheets(){
       if(!cache.has(k.shared))cache.set(k.shared,m)
       prime(m)
    })
    return m
 }
 // Keep the actual bay pitches at long range. This shared, mipmapped
 // swatch is generated once and needs no landmark maps or light probes.
 const distancePaint=new WeakMap()
 window.CPWDistance=k=>{
    if(distancePaint.has(k))return distancePaint.get(k)
    const T=k.T,r=k.rng(19540)
    const map=k.tex(256,256,c=>{
       c.fillStyle='#fffdf9';c.fillRect(0,0,256,256)
       for(let j=0;j<4;j++)for(let i=0;i<4;i++){
          c.save();c.translate(i*64,j*64)
          const rect=(x,y,w,h,s)=>{c.fillStyle=s;c.fillRect(x,y,w,h)}
          const shade=c.createLinearGradient(0,0,0,64)
          shade.addColorStop(0,'#98847133');shade.addColorStop(.37,'#fff9ed11');shade.addColorStop(1,'#99807144')
          rect(0,0,64,64,shade)
          rect(0,0,64,2,'#71594a54')
          rect(12,10,40,44,'#a89c90')
          rect(13,11,38,41,'#292927')
          const glass=c.createLinearGradient(0,12,0,56)
          glass.addColorStop(0,'#2a2929')
          glass.addColorStop(.26,r()<.25?'#ada399':'#5f7485')
          glass.addColorStop(1,r()<.37?'#354049':'#473d38')
          rect(15,13,34,37,glass)
          if(r()<.32)rect(15,13,34,8+r()*15,'#cbc5bba0')
          rect(31,12,2,39,'#302a26');rect(14,32,36,2,'#242020')
          rect(10,53,44,2,'#fffdf9');rect(10,55,44,3,'#5c4f45b8')
          rect(52,12,2,41,'#ae9d8f')
          c.restore()
       }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    const tower=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.78,side:T.DoubleSide})
    tower.name='CPW • window courses'
    const m={tower}
    distancePaint.set(k,m)
    return m
 }
 // One alpha-tested plate for the cut-outs between the real metal rails.
 // The grille and balcony panels are hand drawn at different pitches. The
 // pierced parts admit the court light from either side of a leaf.
 const ironPages=new WeakMap()
 function forge(k){
    if(ironPages.has(k.shared))return ironPages.get(k.shared)
    const T=k.T,queue=k.phases||((...jobs)=>jobs.forEach(f=>f()))
    const map=k.tex(1024,512,c=>{
       function stroke(path,w=3,ink='#dfdedd',shine=true){
          const p=new Path2D(path)
          c.strokeStyle='#6d7172';c.lineWidth=w+1.6;c.stroke(p)
          c.strokeStyle=ink;c.lineWidth=w;c.stroke(p)
          if(shine){
             c.save();c.translate(-.8,-.9)
             c.strokeStyle='#fff';c.lineWidth=.97;c.stroke(p);c.restore()
          }
       }
       function button(x,y,r,fill='#e0d6c5'){
          c.fillStyle='#6e6256';c.beginPath();c.arc(x,y,r,0,tau);c.fill()
          c.fillStyle=fill;c.beginPath();c.arc(x,y,r*.8,0,tau);c.fill()
          c.fillStyle='#fff';c.beginPath();c.arc(x-r*.18,y-r*.22,r*.32,0,tau);c.fill()
       }
       function mirror(x,y,f){
          for(const t of both){
             c.save();c.translate(x,y);c.scale(t,1);f();c.restore()
          }
       }
       function zone(x,y,w,h,f){
          c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y)
          c.lineCap='round';c.lineJoin='round';f();c.restore()
       }
       // Mirrored floriated harp above a six-panel riveted apron.
       queue(function entranceIron(){
          zone(3,3,250,424,()=>{
             mirror(125,0,()=>{
                stroke('M3 12 Q47 18 65 46 Q77 64 124 61 M9 17 Q11 52 61 56 L122 70',4)
                stroke('M0 37 C34 89 68 42 10 33 C22 56 47 44 32 42 M63 49 Q76 76 116 75 L116 59',2.7)
                for(let j=0;j<3;j++){
                   const h=j*40+20
                   c.save();c.translate(h,0)
                   stroke('M0 79 V308 M-15 286 V120 Q-15 101 0 97 Q15 101 15 120 V286',3.2)
                   stroke('M0 175 C-21 154 -17 130 -5 134 C5 139 -3 148 -9 141 M0 175 C21 154 17 130 5 134 C-5 139 3 148 9 141')
                   stroke('M0 203 C24 222 17 247 6 242 C1 239 3 233 9 235 M0 203 C-24 222 -17 247 -6 242 C-1 239 -3 233 -9 235')
                   for(const y of [93,184,196,261,284])button(0,y,4.4)
                   c.restore()
                }
             })
             for(let y of [79,90,190,278,304])stroke('M0 '+y+' h250',3.5)
             for(let i=0;i<12;i++){
                const x=15+20*i
                c.save();c.translate(x,0)
                stroke('M0 92 L9 81 L0 72 L-9 81 Z M0 307 L9 292 L0 279 L-9 292 Z',2)
                c.restore()
             }
             c.fillStyle='#989b9c';c.fillRect(1,308,248,109)
             for(let i=0;i<6;i++){
                c.save();c.translate(25+i*40,0)
                stroke('M-17 316 H17 V405 H-17 Z M0 318 L13 357 L0 402 L-13 357 Z',3.5)
                button(0,357,6);button(0,411,3.6);c.restore()
             }
          })
       },function basementRail(){
          zone(260,4,248,228,()=>{
             for(let j=0;j<4;j++){
                mirror(31+62*j,0,()=>{
                   stroke('M0 27 L0 223 M27 60 V218 M0 84 L28 115 L0 151 M0 147 L21 174 L0 207',4)
                   stroke('M1 85 C31 80 24 45 10 52 Q1 60 15 63 M1 130 Q12 113 5 109 C10 124 20 116 17 111 M1 168 C29 166 23 203 6 189',3.5)
                })
                for(const y of [34,82,148,211])button(31+j*62,y,6.7)
             }
             stroke('M0 39 H248 M0 47 H248 M0 208 H248 M0 218 H248',4)
          })
          zone(260,240,248,180,()=>{
             for(let i=0;i<3;i++){
                mirror(41.3+i*82.6,0,()=>{
                   stroke('M0 5 V173 M40 3 V177 M0 48 C45 99 47 20 16 30 Q3 37 19 41 C33 40 17 32 17 37',3.6)
                   stroke('M0 114 C36 126 33 82 19 84 C6 85 12 102 19 97 M0 107 C45 132 39 170 6 150 C-4 140 10 129 18 136 L12 142 M0 15 Q10 24 37 17',4.2)
                })
                button(41+i*82.6,102,6)
             }
             stroke('M0 7 H248 M0 164 H248 M0 174 H248',4.5)
          })
       },function carvedReliefs(){
          // Acanthus palmette and paired leaf scrolls. Shadow, body and
          // the raised lip are distinct strokes, lit by the street sun.
          zone(516,4,248,240,()=>{
             c.fillStyle='#87725d';c.fillRect(0,0,248,240)
             for(let i=0;i<12;i++){
                c.save();c.translate(124,120);c.rotate(i*pi/6)
                stroke('M0 -23 C-7 -46 -39 -62 -12 -84 L0 -103 L12 -84 C39 -62 7 -46 0 -23 Z M0 -49 V-91',7,'#bfa588')
                c.restore()
             }
             for(const r of [30,22,11])button(124,120,r,'#ccb495')
             for(const t of both)for(const s of both){
                c.save();c.translate(124+s*115,120+t*115);c.scale(-s,-t)
                stroke('M0 47 Q48 23 3 8 Q38 44 45 1 M4 73 L56 63 L65 0',6.4,'#eac297')
                c.restore()
             }
          })
          zone(516,252,248,162,()=>{
             c.fillStyle='#877669';c.fillRect(0,0,248,162)
             mirror(124,0,()=>{
                stroke('M0 147 C43 16 125 -11 107 87 C95 136 27 96 73 53 Q91 57 73 76 M0 8 C104 165 115 166 121 105',9,'#d9c4a7')
                stroke('M0 133 C8 57 26 42 60 11 L38 6 Q20 33 0 93 M118 147 C55 158 6 123 20 88',6.2,'#caac8b')
                button(79,76,10)
             })
             button(124,98,17)
          })
          // Thin chipped seams and interference shapes across the stone.
          const r=k.rng(272910)
          for(let i=0;i<960;i++){
             c.fillStyle=r()<.5?'#59453227':'#ffedc431'
             c.fillRect(516+r()*242,(i%2?6:255)+(i%2?234:152)*r(),1+r()*4,.67+r()*2)
          }
       },function brassAndSigns(){
          // Oxidised brass around the attendant window and kick panels.
          zone(771,4,248,313,()=>{
             const g=c.createLinearGradient(0,0,248,19)
             for(const [p,h] of [[0,'#78624b'],[.1,'#e1be7b'],[.18,'#b4945a'],[.6,'#f5d397'],[.81,'#c49249'],[.945,'#ecc77f'],[1,'#96784f']])g.addColorStop(p,h)
             c.fillStyle=g;c.fillRect(0,0,248,313)
             const r=k.rng(7227)
             for(let j=0;j<300;j++){
                c.fillStyle=r()<.66?'#4431180d':'#fff9cf24'
                c.fillRect(r()*248,r()*313,1+r(),r()*116)
             }
             stroke('M12 12 H236 V301 H12 Z',4,'#c8a163')
             for(let i of [6,242])for(let j of [6,307])button(i,j,3)
          })
          zone(772,328,244,173,()=>{
             c.fillStyle='#111410';c.fillRect(0,0,244,173)
             c.fillStyle='#f9f3e6';c.textAlign='center';c.textBaseline='middle';c.font='bold 29px Arial'
             ;['AUTHORIZED','PERSONS ONLY','BEYOND','THIS POINT'].forEach((s,i)=>c.fillText(s,122,27+39*i,222))
          })
          // A square fret below the sill band, clipped between real courses.
          zone(4,437,756,71,()=>{
             c.fillStyle='#997d63';c.fillRect(0,0,756,71)
             for(let j=0;j<10;j++){
                c.save();c.translate(37.8+j*75.6,35.5)
                stroke('M-37.8 0 L-25 0 L0 -29 L25 0 L37.8 0 M25 0 L0 29 L-25 0 M0 12 L11 0 L0 -12 L-11 0 Z',5,'#d9c3a4')
                c.restore()
             }
          })
       })
    },true)
    const mt=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.36,roughness:.62})
    mt.name='Dakota · cut iron and terracotta'
    queue(function publishIron(){ironPages.set(k.shared,mt);k.prepare?.queueTexture?.(map)})
    k.onStageCancel?.(()=>{if(!ironPages.has(k.shared)){map.dispose();mt.dispose()}})
    return mt
 }
 function build(k,b,lod=0,ready=false){
    if(!ready&&!lod&&k.isStaging?.()&&window.UptownDetail?.prepare){
       k.phases(function sandstone(){window.UptownDetail.prepare(k,{})},
                function facades(){build(k,b,lod,true)})
       return
    }
    const {box:B,plane:F,rod,group:G,T}=k,near=lod===0,far=lod===2
    const detail=near?window.UptownDetail(k):null
    const greens=near&&typeof document!=='undefined'&&window.CityBotanical?.(k,{name:'Central Park West · residential planters',seed:771,fine:false})
    const m=far?window.CPWDistance(k):materials(k),r=k.rng(605501),tint=new T.Color(),M=new T.Matrix4()
    if(!height)init(k,b)
    const quad=new T.PlaneGeometry()
    quad.setIndex([0,1,2,0,2,3])
    quad.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
    function patch(P,material,color,uv){
       const a=quad.attributes;tint.set(color)
       for(let i=0;i<4;i++){
          a.position.setXYZ(i,...P[i]);a.color.setXYZ(i,tint.r,tint.g,tint.b)
       }
       a.uv.array.set(uv||[0,0,1,0,1,1,0,1]);quad.computeVertexNormals()
       k.add(quad,material||color)
    }
    const tile=(x,y,z,w,h,mat,c,u=0,v=0,U=1,V=1)=>patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],mat,c,[u,v,U,v,U,V,u,V])
    const stone=(x,y,z,w,h,c)=>tile(x,y,z,w,h,m.stone,c,0,0,w/5.91,h/4.81)
    const ico=new T.IcosahedronGeometry(1,0)
    const gem=(x,y,z,w,h,d,c)=>k.add(ico,c,M.makeScale(w,h,d).setPosition(x,y,z))
    const shift=(c,a)=>tint.set(c).multiplyScalar(a).getHex()
    function sign(name,x,y,z,w,h,c=cream){
       const i=labels.indexOf(String(name));if(i<0)return
       const u=(i%4+.5)/4,v=1-(Math.floor(i/4)+.5)/5-.064,d=m.widths[i]/2048
       tile(x,y,z,min(w,h*m.widths[i]/54),h,m.print,c,u-d,v,u+d,v+.128)
    }
    const cut=near?forge(k):null
    const stamps={entry:[4,4,248,419],guard:[262,7,244,221],scroll:[261,240,246,180],
       bloom:[518,6,244,236],leaf:[519,255,242,156],brass:[772,5,245,311],
       notice:[773,329,242,171],fret:[6,438,752,69]}
    function print(name,x,y,z,w,h,c=0xffffff){
       const [a,b,W,H]=stamps[name]
       tile(x,y,z,w,h,cut,c,a/1024,1-(b+H)/512,(a+W)/1024,1-b/512)
    }
    function fret(x,y,z,w,h,color){
       const n=max(1,round(w/(h*10)))
       for(let i=0;i<n;i++)print('fret',x+(i+.5-n*.5)*w/n,y,z,w/n,h,color)
    }
    // Real metal edge and uprights remain readable edge-on from the cab.
    // Curling ironwork fills the negative space, rather than a dark slab.
    function balustrade(x,y,z,w,h,guard=false,omitFirst=false){
       const n=max(1,round(w/(guard?1.552:1.33))),d=w/n
       const hue=guard?0x31312f:0x373532
       B(x,y+h*.934,z,w,.061,.094,iron)
       F(x,y+h*.95,z+.057,w,.014,0x8d8374)
       B(x,y+h*.099,z,w,.055,.042,iron)
       for(let i=0;i<=n;i++){
          const X=x+i*d-w/2
          if(guard&&i%2===0&&(i||!omitFirst)){
             B(X,y+h*.53,z,.096,1.129*h,.117,0x2a2929)
             B(X,y+h*1.063,z,.134,.071,.139,0x48423b)
             gem(X,y+h*1.149,z,.061,.129,.062,iron)
          }else if(i||!omitFirst)B(X,y+h*.497,z,.057,h,.063,iron)
          if(i<n){
             print(guard?'guard':'scroll',X+d*.5,y+h*(guard?.57:.519),z+.014,d-.044,h*(guard?1.026:.856),hue)
             if(guard)F(X+d*.5,y+h*.506,z+.032,.029,h*.906,iron)
          }
       }
    }
    // Chamfered Renaissance hood, normal to each elevation.
    function pediment(x,y,z,w,h,lime,ochre){
       const v=w*.5,a=atan2(h,v),l=hypot(h,v)
       patch([[x-v,y,z],[x+v,y,z],[x,y+h,z],[x,y+h,z]],m.stone,ochre,
          [0,0,w/4.6,0,w/9.2,h/4.32,w/9.2,h/4.32])
       detail.block(x,y,z+.135,w+.126,.117,.327,lime)
       for(let s of both){
          B(x+s*v*.5,y+h*.5,z+.035,l+.066,.147,.249,lime,0,0,-s*a)
          B(x+s*v*.5,y+h*.5+.113,z+.051,l+.11,.051,.272,0x716452,0,0,-s*a)
          F(x+s*v*.5,y+h*.5-.108,z+.087,l-.321,.049,0x6b5844,0,0,-s*a)
       }
       if(h>.65)print('leaf',x,y+h*.308,z+.034,w*.389,h*.465,0xffefd9)
    }
    // Stone radiating joints at the crown of a lower sash.
    function springArch(x,y,z,w,h,band,key=false){
       const n=key?19:9
       const pt=(a,r,v)=>[x+cos(a)*(w*.5+r),y+sin(a)*(h+r),z+v]
       for(let i=0;i<n;i++){
          const a=i*pi/n,b=(i+1)*pi/n,stone=i%3===1?0xd4b890:0xcdb18d
          const rel=i===(n>>1) ? .088 : 0
          patch([pt(a,0,0),pt(a,band,0),pt(b,band,0),pt(b,0,0)],m.metal,shade)
          const A=a+.004,B=b-.004
          patch([pt(A,0,.016),pt(A,band+rel,.016),pt(B,band+rel,.016),pt(B,0,.016)],m.stone,stone,[0,0,.087,0,.087,.196,0,.196])
          patch([pt(a,0,-.195),pt(a,0,.036),pt(b,0,.036),pt(b,0,-.195)],m.metal,0x695440)
          patch([pt(a,.009,.038),pt(a,.044,.038),pt(b,.044,.038),pt(b,.009,.038)],m.metal,cream)
       }
       detail.block(x,y+h+band*.496,z+.085,band*.72,band+.181,.188,0xe4ceb0)
    }
    function roof(p,y,col){
       let v=p.map(([x,z])=>new T.Vector2(x,z))
       for(let [a,b,c] of T.ShapeUtils.triangulateShape(v,[])){
          const pts=[c,b,a,a].map(i=>[p[i][0],y,p[i][1]])
          patch(pts,m.metal,col)
       }
    }

    function arch(x,y,z,w,r,d,c,b=.152,n=15){
       const pt=(a,l,v)=>[x+(w/2+l)*cos(a),y+(r+l)*sin(a),z-v]
       for(let j=0;j<n;j++){
          const a=j*pi/n,u=(j+1)*pi/n
          const band=(l,v,L,V,C)=>patch([pt(a,l,v),pt(u,l,v),pt(u,L,V),pt(a,L,V)],m.metal,C)
          band(0,0,b,0,c)
          band(0,0,0,d,shift(c,.721))
          band(b,0,b,d,c)
          band(.016,-.014,.043,-.014,shift(c,1.162))
       }
    }

    const brick=(x,y,z,w,h,c)=>tile(x,y,z,w,h,m.brick,c,0,0,w/5.7,h/5.7)
    const offices=(x,y,z,w,h,N,K,mode,c)=>far?
       tile(x,y,z,w,h,m.tower,c,0,0,N*.25,K*.25):
       tile(x,y,z,w,h,m.tower,c,mode*128+2,1,mode*128+2+N,1+K)
    const pane=(x,y,z,w,h)=>{const i=r()*11|0,j=r()*7|0;tile(x,y,z,w,h,m.tower,slate,257+i+.043,j+.088,258+i-.043,j+.912)}

    // Reuse the profiles of the lamp holders and repeated capitals
    // during this build. The finished batches own their vertex copies.
    const profiles=new Map()
    const cy=(x,y,z,a,b,h,c,n=12)=>{
       const key=a+'/'+b+'/'+h+'/'+n
       let g=profiles.get(key)
       if(!g)profiles.set(key,g=new T.CylinderGeometry(b,a,h,n))
       k.add(g,c,M.makeTranslation(x,y,z))
    }
    function slope(A,B,c,w=.052,n=6){rod(...A,...B,w,c,n)}
    function lantern(x,y,z,s=.8){
       B(x,y,z,.312*s,.592*s,.292*s,m.light)
       for(let a of both){
          B(x,y+a*.32*s,z,.409*s,.064*s,.376*s,bronze)
          F(x+a*.145*s,y,z+.156*s,.038*s,.63*s,iron)
       }
       cy(x,y+.446*s,z,.288*s,.047*s,.237*s,iron,4)
       gem(x,y+.622*s,z,.054*s,.118*s,.054*s,brass)
    }
    function rail(x,y,z,w,h,ornate=false){
       B(x,y+h,z,w,.052,.058,iron)
       F(x,y+.13,z,w,.041,iron)
       const n=round(w/.178)
       for(let i=0;i<n;i++){
          const u=x+(i+.5-n*.5)*w/n
          F(u,y+h/2,z,.023,h,iron)
          if(ornate&&i%3===1){
             for(let j of both)for(let t of both)F(u+j*.117,y+h*.514+t*.151,z+.007,.028,.378,iron,0,0,-j*t*.662)
             F(u,y+h*.519,z+.008,.093,.094,bronze,0,0,pi*.25)
          }
       }
    }
    // Place a family of windows along a contiguous group of the same material.
    function facade(x,y,z,w,h,n,rows,c,mode=1){
       offices(x,y,z,w,h,n,rows,mode,c)
    }
    function faceLoop(p,fn){
       for(let i=0;i<p.length;i++){
          const [a,b]=p[i],[u,v]=p[(i+1)%p.length],w=hypot(u-a,v-b)
          G((a+u)/2,0,(b+v)/2,atan2(b-v,u-a),()=>fn(w,i))
       }
    }
    function skew(p,lo,hi,c,n,mode=1,N){
       faceLoop(p,(w,i)=>{
          const h=hi-lo,y=lo+h/2
          if(!n||w<1.7)F(0,y,0,w,h,c)
          else facade(0,y,0,w,h,N?.[i]||max(1,round(w/2.818)),n,c,mode)
       })
       roof(p,hi,0x726c66)
    }
    // Counter-clockwise when viewed from above. Front normals point away from the volume.
    function mass(x,z,w,d,lo,hi,c,n,mode,N){
       if(!n){B(x,(lo+hi)/2,z,w,hi-lo,d,c);return}
       skew(box(x,z,w,d).reverse(),lo,hi,c,n,mode,N)
    }
    function panel(x,y,z,w,h,c=shade){
       F(x,y,z,w,h,c)
       if(near)detail.glass(x,y,z+.018,w-.165,h-.139,round(x*31+y*13+z*108),false)
       else pane(x,y,z+.018,w-.165,h-.139)
       F(x,y,z+.041,w,.101,bronze)
       F(x,y,z+.045,.064,h,bronze)
       if(near)detail.block(x,y-h/2-.064,z+.114,w+.235,.121,.213,trim)
       else B(x,y-h/2-.064,z-.016,w+.235,.121,.252,trim)
    }
    function frame(x,y,z,w,h,arched=false){
       const a=arched ? .79:0
       panel(x,y-a*.12,z,w,h-.26*a,0x493e34)
       for(let s of both){
          detail.block(x+s*(w/2+.087),y-a*.293,z+.133,.173,h-.596*a,.244,trim)
          detail.face(x+s*(w/2+.114),y-a*.293,z+.141,.044,h-.621*a,shade)
          if(!arched)detail.block(x+s*(w/2+.084),y+h*.5-.247,z+.211,.234,.231,.256,shade)
          F(x+s*(w/2+.074),y-a*.293,z+.14,.037,h-.596*a,cream)
       }
       if(arched){
          const Y=y+h/2-.657
          for(let i=0;i<9;i++){
             const p=j=>[x+w*.501*cos(j*pi/9),Y+.665*sin(j*pi/9),z+.092]
             patch([[x,Y,z+.092],p(i),p(i+1),[x,Y,z+.092]],m.metal,0x2f3436)
             if(i%2===1)rod(x,Y,z+.127,...p(i),.018,bronze,4)
          }
          arch(x,Y,z+.146,w,.66,.258,trim,.183,11)
          gem(x,Y+.699,z+.236,.157,.26,.137,cream)
       }else B(x,y+h/2,z+.003,w+.539,.235,.353,trim)
    }
    // Symmetrical bronze door grilles below the west side canopies.
    // Profiled brass straps cast fine edge highlights from both sidewalks.
    function star(x,y,z,r,light){
       const pt=(i,q)=>[x+cos(i*pi/8)*q,y+sin(i*pi/8)*q,z]
       for(let i=0;i<16;i+=2){
          patch([pt(i,.056),pt(i-1,.343*r),pt(i,.999*r),pt(i+1,.343*r)],m.metal,i%4?light:0xb38d59)
          const a=i*pi/8
          F(x+.628*r*cos(a),y+.628*r*sin(a),z+.019,.69*r,.022,light,0,0,a)
       }
       gem(x,y,z+.024,.068,.067,.038,light)
    }
    function topiary(x,z,key,base){
       const random=k.rng(key)
       cy(x,.081,z,.272,.256,.303,base,9)
       cy(x,.346,z,.234,.396,.322,base,10)
       cy(x,.499,z,.411,.402,.083,base===0x252329?0x3b3532:0xbbb098,10)
       cy(x,.536,z,.396,.424,.052,base,10)
       cy(x,.578,z,.349,.342,.056,0x352923,9)
       rod(x,.566,z,x,.872,z,.057,bronze,7)
       if(greens){
          greens.add('laurel',x,.592,z,.923,1.346,0xb18f63,{aspect:.846})
          return
       }
       gem(x,1.111,z,.436,.693,.417,0x1a3221)
       for(let j=0;j<18;j++){
          const a=j*2.4,t=j/18,d=.314-.219*t
          const h=.743+.967*t+.117*random()
          const tint=[0x233b1c,0x2d4825,0x435824,0x4e602c,0x52692d][min(4,(t*3.36+random()*1.68)|0)]
          gem(x+cos(a)*d,h,z+sin(a)*d,.187,.252,.192,tint)
       }
    }
    // Paired CPW entrances at 145 and 146. The canvas canopy has a
    // low ridge, two slim side poles and uninterrupted white piping.
    function sanRemoEntry(address){
       const gold=0xc79d6a,pearl=0xeadbc4,ochre=0x775236
       const coat=0x715f53,valance=0x766759,bright=0xece8dc
       const left=1.861,edge=4.097
       stone(0,3.794,.041,5.076,7.86,0xe3d6be)
       F(0,1.884,.111,3.021,3.762,0x251e1a)
       for(let s of both){
          const x=s*.646
          detail.block(s*1.809,2.296,.513,.528,4.643,.453,pearl)
          detail.block(s*2.214,2.471,.367,.311,4.567,.303,0xd6c5aa)
          for(let y of [.283,.759,3.718,4.019,4.647]){
             detail.block(s*1.811,y,.579,.693,.123,.521,pearl)
          }
          B(s*1.431,1.718,.234,.229,3.452,.185,ochre)
          B(s*1.339,1.719,.344,.072,3.427,.141,gold)
          detail.glass(x,1.681,.176,1.216,3.019,address+s,false)
          for(let j=0;j<=3;j++){
             const y=.267+.933*j
             B(x,y,.261,1.296,j===0?.349:.049,.116,gold)
             if(j===3)break
             const v=y+.479
             star(x,v,.308,.441,0xe1bf84)
             for(let t of both)F(x,v,.277,.027,1.453,gold,0,0,t*.896)
          }
          B(s*1.247,1.601,.244,.078,3.035,.082,gold)
          B(s*.034,1.601,.247,.057,3.049,.082,gold)
          B(s*.151,1.449,.403,.043,.628,.063,pearl)
          for(let y of [1.144,1.748])B(s*.151,y,.368,.051,.049,.142,ochre)
          detail.block(s*1.802,5.928,.497,.291,1.703,.418,0xd6c3a7)
          B(s*1.813,5.084,.286,.458,.118,.552,trim)
          topiary(s*2.116,1.144,1519+address+s,0xd8c7ad)
          B(s*(left-.115),1.583,edge-.193,.067,3.212,.068,bronze)
          cy(s*(left-.115),.224,edge-.193,.097,.085,.484,bronze,8)
          B(s*left,3.349,edge*.501,.067,.446,edge,valance)
          B(s*(left-.089),3.128,edge*.504,.112,.107,edge-.03,bronze)
          for(let y of [3.281,3.313]){
             B(s*(left+.041),y,edge*.501,.017,.018,edge,bright)
             F(s*1.128,y,edge+.039,.676,.015,bright)
          }
          B(.5*left*s,3.735,edge*.499,1.908,.066,edge,coat,0,0,-s*.185)
          patch([[0,3.477,edge],[s*left,3.477,edge],[s*left,3.579,edge],[0,3.947,edge]],m.metal,coat)
          for(let z of [.307,1.996,edge-.171])B(.5*left*s,3.659,z,1.908,.066,.083,bronze,0,0,-s*.185)
          sign(address,s*1.643,3.35,edge+.061,.351,.209,bright)
       }
       for(let j=-1;j<=1;j++){
          pane(j*1.078,5.826,.128,1.039,1.649)
          B(j*1.078,5.413,.183,1.019,.051,.061,bronze)
          B(0,3.803,2.047+j*1.306,.132,.047,.597,m.light)
       }
       B(0,6.666,.212,4.661,.296,.807,pearl)
       B(0,3.349,edge,left*2,.449,.061,valance)
       B(0,3.382,.204,2.677,.534,.231,ochre)
       for(let x=-8;x<=8;x++)F(x*.157,3.397,.338,.061,.332,gold)
       B(0,-.086,.692,5.579,.101,1.352,0x6f665a)
       B(0,.034,.562,3.225,.063,1.189,0x655a50)
       sign('THE SAN REMO',0,3.366,edge+.064,1.349,.328,bright)
       B(0,3.087,edge-.161,3.552,.122,.172,0x392f27)
    }
    function majesticEntry(avenue){
       const red=0x5c2936,buff=0xc7af88,w=avenue?1.729:1.53,d=4.679
       B(0,2.209,.116,avenue?4.661:3.19,4.438,.219,0x865d50)
       detail.block(0,1.882,.309,2.789,3.801,.101,0x776b5c)
       F(0,1.698,.332,2.473,3.393,0x1c1d1d)
       for(const s of both){
          detail.block(s*1.318,1.719,.443,.194,3.45,.13,buff)
          detail.glass(s*.591,1.904,.368,1.115,2.449,s+145,false)
          B(s*.59,.376,.399,1.174,.657,.091,buff)
          B(s*.058,1.788,.392,.095,3.421,.078,buff)
          B(s*.219,1.512,.511,.041,.732,.041,0xe4cfad)
          for(let y of [1.161,1.858])B(s*.219,y,.474,.038,.041,.09,buff)
          B(s*(w-.093),1.632,d-.071,.061,3.32,.062,0xa6a09a)
          cy(s*(w-.093),.083,d-.071,.112,.104,.191,0xa6a09a,7)
          G(s*w,3.443,d*.5,s*half,()=>{
             B(0,0,0,d,.498,.089,red)
             sign('THE MAJESTIC',0,.023,.069,1.349,.274,0xfff8ef)
             sign('115',s*(d*.5-.379),.027,.072,.426,.215,0xf8eee3)
             for(let j of both)for(let y of [-.054,.018]){
               const tight=s===j
               F(j*(tight?1.211:1.526),y,.068,tight?1.041:1.731,.023,0xe9e5dc)
             }
          })
          if(avenue)topiary(s*2.188,.911,1180+s,0x252329)
       }
       for(let j=0;j<3;j++)B(0,3.931,.887+1.391*j,.129,.114,.231,m.light)
       // Horizontal flutes end in the two white steps on the end panel.
       const pt=(i,z)=>[w*cos(i*pi/12),3.659+.619*sin(i*pi/12),z]
       for(let i=0;i<12;i++){
          const a=pt(i,d),b=pt(i+1,d)
          patch([a,b,pt(i+1,.064),pt(i,.064)],m.metal,red)
          patch([[b[0],3.208,d],[a[0],3.208,d],a,b],m.metal,red)
       }
       for(const s of both)for(let u of [0,.046]){
          F(s*.903,3.424+u,d+.027,1.131,.021,cream)
          F(s*1.465,3.505+u,d+.027,.026,.171,cream)
          F(s*(w+1.465)*.5,3.589+u,d+.027,w-1.465,.023,cream)
       }
       sign('115',0,3.493,d+.041,.621,.291,0xfffdf0)
       B(0,.046,.618,2.891,.102,1.041,0x8c8076)
    }
    function langhamEntry(){
       const frame=0x272829,brass=0xb89961,stone=0xddcfbb
       detail.block(0,3.19,.151,5.486,6.588,.174,stone)
       B(0,1.938,.212,3.428,4.04,.112,frame)
       for(const s of both){
          const x=.693*s,u=2.165*s
          detail.block(u,3.489,.439,.748,7.427,.341,stone)
          for(let j=-2;j<=2;j++)B(u+j*.122,3.715,.489,.06,5.024,.113,0xc4b49f)
          for(let y of [.471,.649,1.057,5.971,6.482,6.681])B(u,y,.391,.927,.151,.49,0xd3c4ae)
          detail.glass(x,1.881,.288,1.248,2.467,135+s,false)
          B(x,.431,.325,1.388,.469,.087,bronze)
          B(s*.054,1.888,.344,.093,3.766,.079,brass)
          for(let y of [.718,2.878])B(x,y,.347,1.331,.059,.079,brass)
          B(s*.199,1.493,.444,.039,.551,.038,brass)
          gem(u,6.218,.47,.515,.542,.371,0xcdbca6)
          for(let dir of both)gem(u+.241*dir,6.442,.505,.247,.374,.281,0xeee6cf)
          rod(u,3.527,3.676,u,6.097,.486,.042,frame,6)
          B(u,3.384,2.263,.077,.33,4.21,frame)
       }
       for(let j=-1;j<=1;j++)detail.glass(j*1.054,4.737,.195,.982,2.124,171+j,false)
       // A suspended glazed canopy on black, gilded iron framing.
       B(0,3.396,2.283,4.421,.133,4.118,0xcec2aa)
       B(0,3.554,4.368,4.698,.389,.173,frame)
       B(0,3.313,4.348,4.814,.101,.244,bronze)
       for(let j=-4;j<=4;j++)B(j*.539,3.297,2.33,.061,.129,4.162,frame)
       for(let j=0;j<6;j++)B(0,3.283,.531+j*.746,4.379,.091,.062,frame)
       for(let s of both){
          B(s*2.323,3.408,2.187,.111,.455,4.472,frame)
          for(let j=0;j<11;j++){
             gem(s*2.387,3.46,.462+j*.364,.041,.06,.068,brass)
             gem(s*2.319,3.139,.462+j*.364,.07,.063,.056,brass)
          }
       }
       sign('THE LANGHAM',0,3.551,4.473,2.964,.355,0xffe5bd)
       B(0,6.957,.442,5.732,.316,.821,stone)
       B(0,.049,.696,3.221,.091,1.208,0x8b7768)
    }
    function canopy(x,dy,w,name,c){
       const y=dy+.06
       G(x,y,.048,0,()=>{
          stone(0,3.794,.041,w+1.513,7.86,c)
          F(0,2.01,.079,w,4.13,iron)
          if(!near)return
          for(let s of both){
             const X=s*(w/2+.302)
             B(X,3.114,.259,.496,6.791,.524,cream)
             B(X,.636,.302,.66,1.471,.608,trim)
             for(let y of [1.422,6.311,6.546])B(X,y,.291,.666,.126,.638,trim)
             lantern(X,2.398,.752)
             B(s*w*.478,1.895,.139,.112,3.842,.123,bronze)
             for(let j=0;j<3;j++)F(s*w*.224,.531+j*1.109,.113,w*.418,.964,j===1?0x495057:bronze)
             for(let a of both)B(s*w*.219+a*.061,1.691,.159,.039,.438,.066,brass)
             rod(s*(w*.5+.19),0,3.107,s*(w*.5+.19),3.161,3.107,.055,bronze,7)
             cy(s*(w*.5+.19),.364,3.107,.109,.083,.761,bronze,7)
             B(s*(w*.5+.199),3.466,1.715,.124,.533,3.443,0x243c39)
             B(s*w*.249,3.05,1.811,.861,.053,.21,m.light)
          }
          for(let i=-1;i<=1;i++)pane(i*w*.326,5.108,.192,w*.311,2.121)
          B(0,6.666,.236,w+1.611,.321,.896,cream)
          B(0,3.31,1.68,w+.603,.302,3.511,0x223e37)
          B(0,3.553,3.406,w+.613,.551,.091,0x254135)
          F(0,3.325,3.458,w+.612,.031,brass)
          sign(name,0,3.607,3.468,w+.145,.338,0xf6d298)
          sign(name,0,4.007,.194,w*.821,.273,brass)
       })
    }
    function dakota(){
       const base=height(X,Z+D),clay=0xe0bf88,dark=0x785939
       G(X,base,Z,0,()=>{
          const y=(x,z)=>height(...south(x,z))-base
          // A continuous base with real openings in both the south wall and the court.
          // Eleven mostly single bays missed the rhythm of the long park
          // elevation. Each end has 2 + 3 + 2 lights beneath the gable.
          // The cab looks squarely at the four central balcony windows.
          function street(front,width){
             const buff=0xdbc39e,cream=0xf1d9b7,sand=0xb99773,earth=0x88684d,oak=0x463933
             const bays=front?[1.469,5.591,9.693,13.891,16.584,19.264,22.364,25.656,28.863]:
                [1.836,5.716,9.829,12.581,16.139,18.663,21.135,23.276,25.417,27.781,30.144]
             const axis=front?[3.29,7.679,11.913,14.989,20.393,24.357,27.117,30.411]:
                [3.814,7.697,11.239,14.157,17.386,19.896,26.587,28.932,31.263]
             const cornice=(x,y,z,w,h,c)=>detail.block(x,y,z,w,h,z+.031,c,false)
             const mullion=(x,y,z,w,h,key,lower)=>{
                // Recessed amber sash, raised check rail and unequal blinds.
                F(x,y,z,w,h,0x332d29)
                detail.glass(x,y,z+.019,w-.161,h-.174,key,false)
                const off=(key%3-1)*.119
                F(x,y+off,z+.041,w-.084,.081,oak)
                F(x,y+off+.019,z+.052,w-.125,.019,0x997b58)
                if(lower||w>1.63)F(x,y+h*.255+off*.5,z+.045,.042,h*.438-off,0x4f4037)
             }
             function opening(x,w,j,idx){
                const lower=j<2,ax=abs(x),central=idx<2
                const round=j===1&&(central||ax>14),hood=j===0&&idx===1
                const h=lower?2.929:j===6?2.692:2.757
                const y=[3.709,7.818,13.098,17.317,21.533,25.756,31.414][j],u=y-h*.5,v=y+h*.5
                const key=roundKey+x*70+j*493|0
                const attic=j===6,r=round?min(w*.31,.493):0,H=h-r
                // Dark rough opening; its two returns are separate stones,
                // so a passing car sees both the lining and the shadow line.
                const lip=lower?.298:.226,side=lower?.197:.126
                mullion(x,u+H*.5,.047,w,H,key,lower)
                for(const s of both){
                   const a=x+s*(w+side)*.5
                   if(lower)detail.block(a,u+H*.5,lip,side,H+.012,lip-.026,buff)
                   else{
                      F(a,u+H*.5,lip,side,H,central?sand:0xbe9568)
                      F(x+s*w*.5,u+H*.5,(lip+.065)*.5,lip-.065,H,0x806144,-s*half)
                   }
                   F(a-s*side*.279,u+H*.5,lip+.018,.036,H-.055,lower?0xb19474:0x8f7152)
                }
                if(round){
                   const center=v-r
                   for(let i=0;i<8;i++){
                      const A=i*pi/8,Q=a=>[x+w*.5*cos(a),center+r*sin(a),.094]
                      patch([[x,center,.094],Q(A),Q(A+pi/8),[x,center,.094]],m.metal,0x353431)
                   }
                   F(x,center,.111,w,.051,oak)
                   springArch(x,center,.311,w,r,.19)
                }else{
                   const lintel=lower?.189:attic?.129:.204
                   F(x,v-.061,.116,w,.112,0x392f29)
                   detail.block(x,v+lintel*.51,lip+.024,w+side*2+.067,lintel,lip+.017,lower?buff:sand,false)
                   if(!hood&&!attic){
                      F(x,v+lintel+.047,lip+.046,w+side*2+.13,.085,lower?cream:0xe4cca8)
                      if(!central||j!==2)F(x,v+lintel+.146,.107,w+.415,.113,0xa68463)
                   }
                }
                if(hood)pediment(x,v+.223,.366,w+.719,.493,cream,sand)
                if(!lower){
                   F(x,u-.188,.104,w+.287,.176,0x99734f)
                   if(!attic&&!central)print('leaf',x,u-.338,.119,w*.626,.245,0xf4d7b5)
                }
                detail.block(x,u-.068,lip+.116,w+2*side+.117,.139,lip+.097,buff,false)
                F(x,u-.172,lip+.097,w+2*side-.036,.056,shade)
                if(j===0){
                   F(x,.678,.055,w*.915,1.019,0x221f1e)
                   detail.face(x,.734,.076,w*.824,.809,0x554936,.424,.71)
                   print('guard',x,.654,.106,w*.823,.893,0x302d2a)
                   // Security guards bow forward slightly at the level of
                   // the sash meeting rails, behind the front areaway fence.
                   print('scroll',x,u+.602,.378,w+.134,1.18,0x292724)
                   B(x,u+1.138,.366,w+.186,.055,.072,iron)
                   for(const s of both)B(x+s*(w*.5+.053),u+.594,.349,.045,1.15,.183,iron)
                }
             }
             const roundKey=front?4388:5721
             function balcony(x,w,y,projection){
                const h=.946
                B(x,y-.119,projection*.484,w+.123,.227,projection+.052,earth)
                detail.block(x,y-.051,projection+.127,w+.191,.116,projection+.105,buff)
                balustrade(x,y+.013,projection,w,h)
                for(const s of both){
                   G(x+s*w*.5,y+.014,projection*.5,s*half,()=>balustrade(0,0,0,projection-.081,h))
                   const l=w>6?3:1
                   for(let i=0;i<l;i++){
                      const X=x+s*(w*.5-.244-i*(w*.5-.528)/l)
                      B(X,y-.573,projection*.399,.116,hypot(.681,projection*.612),.128,0x3b3430,0,.815)
                      B(X,y-.39,.202,.244,.65,.437,sand)
                      print('bloom',X,y-.494,.432,.171,.192)
                   }
                }
             }
             // The actual areaway is capped with a continuous stone course
             // and tall cast rail. Both sides return at the clipped corners.
             function fence(s){
                const start=front?4.732:0,end=width*.5-.043,w=end-start,x=s*(start+w*.5)
                B(x,.086,1.249,w,.423,.318,earth)
                detail.block(front?x:x+s*.016,.323,1.467,w+(front?.065:.032),.124,.446,0xb9a088)
                balustrade(x,.384,1.287,w,1.177,true,!front&&s>0)
                if(front)G(s*start,.383,.702,-s*half,()=>balustrade(0,0,0,1.093,1.177,true))
             }
             phase(function beltCourses(){
                // The Gothic string course continues across both walls.
                cornice(0,10.491,.292,width,.302,0xe0c4a4)
                fret(0,10.482,.324,width-.08,.289)
                cornice(0,28.239,.399,width,.113,0xe9d6b5)
                balustrade(0,28.929,.509,width,1.032)
                for(let j=0,n=round(width/.883);j<n;j++){
                   const x=(j+.5-n*.5)*width/n
                   F(x,27.783,.21,.204,.356,earth)
                   detail.face(x,27.961,.415,.296,.282,0xddc294,.513,1.127)
                }
                const u=front?3.346:0,w=width*.5-u
                for(const s of both){
                   const x=s*(w*.5+u)
                   cornice(x,1.897,.217,w,.103,sand)
                   cornice(x,5.514,.169,w,.069,earth)
                   cornice(x,5.986,.246,w,.091,cream)
                   F(x,5.781,.152,w,.104,0x957759)
                   for(const v of [4.658,2.918,7.034,8.854])F(x,v,.029,w,.115,0xd7bf98)
                   for(const a of axis){
                      const p=front?(a<8||a>30):(a<9||a>30||a===14.157)
                      const w=p?.409:.272,d=p?.353:.224
                      detail.block(s*a,19.468,d,w,16.77,d+.011,p?0xc8a477:0xc9a873)
                      F(s*(a-.061),19.543,d+.014,w*.133,16.113,0xe1c097)
                      F(s*(a+.081),19.511,d+.013,w*.121,16.093,earth)
                      if(p){
                         for(const h of [11.249,27.208,27.542])detail.block(s*a,h,d+.092,w+.232,.192,d+.097,buff)
                         print('leaf',s*a,27.771,d+.103,.486,.256,0xf3d5b1)
                      }
                   }
                }
                if(!front){
                   detail.block(0,19.428,.296,.379,16.673,.279,sand)
                   F(0,19.399,.312,.208,16.165,0xad865c)
                }
             })
             for(const s of both){
                phase(function castFence(){fence(s)})
                for(let start=0;start<bays.length;start+=3)phase(function sashGroup(){
                   for(let i=start;i<min(start+3,bays.length);i++){
                      const x=s*bays[i],oriel=front&&i===6
                      const w=i===0?front?1.739:1.89:i===1?1.713:i===7&&!front?1.388:1.337
                      if(oriel){
                         for(const t of both)opening(x+t*.853,1.154,0,i)
                         orielBay(x)
                         continue
                      }
                      for(let j=front&&!i?2:0;j<7;j++)opening(x,w,j,i)
                   }
                })
             }
             phase(function projectingLoggia(){
                // Three stone stages. The middle and upper balcony decks
                // return to the wall on either side of the east centre.
                const span=front?7.3:15.627
                balcony(0,span,11.176,front?1.117:1.289)
                balcony(0,7.327,15.436,1.079)
                if(!front){
                   balcony(0,7.403,24.036,.987)
                   for(const s of both)balcony(s*23.276,6.615,11.098,.938)
                }else{
                   for(const s of both)balcony(s*16.584,6.949,11.136,1.092)
                }
                pediment(0,18.958,.719,7.651,.936,cream,earth)
                for(const s of both){
                   const x=s*(front?3.234:3.292)
                   for(const j of [0,1]){
                      const Y=12.999+j*4.172
                      cy(x,Y+.014,.569,.244,.186,3.643,buff,8)
                      for(const [u,w,h] of [[-1.631,.521,.238],[1.564,.609,.284],[1.827,.698,.182]])
                         detail.block(x,Y+u,.913,w,h,.848,cream)
                      print('bloom',x,Y+1.561,.929,.244,.237,0xffebcc)
                   }
                   if(!front){
                      detail.block(s*7.638,13.128,.548,.574,3.888,.623,buff)
                      detail.block(s*7.629,14.683,.697,.741,.296,.574,cream)
                   }
                }
             })
          }
          const side=(a,i)=>{
             const front=i===0,east=i===1,secondary=i>=2,n=i<2?11:i===2?13:17,dx=a/n
             const width=front?(a-4.93)*.5:a
             for(let s of front?both:[0]){
                const x=front?s*(width+4.93)*.5:0
                if(far)facade(x,3.941,0,width,9.58,round(n*(front?1:2)),2,clay)
                else{
                   const facing=near&&!secondary
                   stone(x,.18,.016,width,2.41,facing?0xb9a084:0x9d8264)
                   if(facing)stone(x,6.081,0,width,9.725,0xe3d0ad)
                   else brick(x,6.081,0,width,9.725,0xdcc3a0)
                   for(let [Y,H,Z,C] of [[1.24,.198,.287,dark],[1.544,.224,.332,trim],[5.612,.182,.134,trim],[5.871,.091,.104,cream]]){
                      if(near)B(x,Y,Z/2,width,H,Z,C)
                   }
                }
             }
             if(far){
                facade(0,21.359,0,a,25.258,secondary?n:2*n,6,clay)
                for(let y of [10.682,28.564,33.74])B(0,y,.195,a+.231,.481,.838,y>27?slate:shade)
                return
             }
             if(front)brick(0,9.29825,0,4.93,3.2905,clay)
             brick(0,22.414,0,a,22.941,clay)
             for(let [y,h,d,c] of [[10.378,.586,.355,dark],[10.036,.203,.414,trim],[10.767,.171,.65,dark],[10.931,.182,.682,trim],[28.102,.24,.452,dark],[28.547,.352,.921,trim],[28.806,.168,1.123,slate],[33.996,.368,.794,slate]]){
                if(near||y===28.547||y===10.767)B(0,y,.047,a+(c===trim?.306:.235),h,d,c)
             }
             if(near&&!secondary){street(front,a);return}
             // Retain the economical single panes on the rear elevations
             // and in the middle band. These also preserve the shade seed.
             for(let i=0;i<n;i++){
                const x=(i-(n-1)/2)*dx,twin=i===5&&!secondary
                const oriel=front&&(i===1||i===n-2)
                if(!(front&&twin)){
                   if(near){
                      F(x,.641,.064,1.418,1.049,iron)
                      for(let j=-3;j<=3;j++)F(x+j*.184,.641,.079,.027,.976,0x837263)
                   }
                   for(let j=0;j<2;j++){
                      const y=3.668+j*4.051,pair=oriel&&j===0||twin
                      for(const s of pair?both:[0])pane(x+s*.826,y,.071,pair?1.274:1.669,2.771)
                   }
                }
                if(oriel){orielBay(x);continue}
                for(let j=0;j<5;j++){
                   const y=j===4?31.419:13.149+j*4.223
                   for(let s of twin?both:[0])pane(x+s*.912,y,.054,twin?1.376:1.631,2.741)
                }
             }
          }
          const orielBay=x=>{
             G(x,0,-.114,0,()=>{
                const n=near?7:5
                for(let j=0;j<n;j++){
                   const a=pi*(j/(n)-.5+.5/n),w=3.821*sin(pi/(n*2))
                   G(1.829*sin(a),0,1.829*cos(a),a,()=>{
                      stone(0,20.24,0,w+.076,27.115,0xbc9e78)
                      for(let i=0;i<6;i++){
                         const Y=7.828+i*4.641
                         if(j%2===1){
                            pane(0,Y,.052,w*.787,2.561)
                            if(near)F(0,Y,.078,w*.869,.087,iron)
                         }
                         if(near)F(w*.437,Y,.057,.075,2.837,cream)
                      }
                   })
                }
                for(let i=0;i<=6;i++){
                   const Y=i===6?33.982:6.333+i*4.603
                   cy(0,Y,0,1.897,1.961,.241,trim,14)
                   if(near)cy(0,Y+.177,0,1.989,1.91,.133,slate,14)
                }
                cy(0,5.729,0,.601,1.84,1.179,dark,14)
                cy(0,36.413,0,2.04,.229,4.619,copper,14)
                cy(0,38.896,0,.227,.043,1.689,iron,8)
             })
          }
          const elevations=[[0,D,0,W*2],[W,0,half,D*2],[0,-D,pi,W*2],[-W,0,-half,D*2]]
          // Resolve the same elevations in draw order. Each terrace
          // or face returns control before building the next group.
          elevations.forEach(([x,z,t,w],i)=>phase(function exterior(){
             G(x,0,z,t,()=>side(w,i))
          }))
          phase(function court(){
             // The interior wall ring runs in the opposite direction.
             faceLoop(courtyard.slice().reverse(),(w,i)=>{
                // Last segment of the reversed ring borders the vaulted entrance.
                const gate=i===courtyard.length-2
                if(!far){
                   facade(0,22.16,0,w,23.868,max(1,round(w/2.986)),5,clay)
                   const width=gate?(w-4.91)/2:w
                   if(gate)stone(0,8.219,0,4.934,4.251,trim)
                   for(let s of gate?both:[0]){
                      const center=s*(width+4.91)/2,n=max(1,round(width/3.036))
                      if(!near)facade(center,5.141,0,width,10.302,n,2,clay)
                      else{
                         brick(center,5.072,0,width,10.531,0xddbb91)
                         stone(center,.612,.034,width,1.742,0x907861)
                         for(let k=0;k<n;k++){
                            const x=center+(k+.5-n/2)*width/n
                            if((gate||w>22)&&abs(abs(x)-9.21)<1.969)continue
                            for(let y of [3.503,7.788]){
                               panel(x,y,.079,min(1.58,width/n*.633),2.773)
                               B(x,y+1.433,.078,1.849,.149,.282,trim)
                               F(x,y+.717,.142,1.564,.065,bronze)
                            }
                         }
                      }
                   }
                   if(near){
                      for(let u of [1.377,10.473,28.718,33.751])if(!gate||u!==1.377)B(0,u,.053,w,.275,.449,trim)
                      if(gate||w>22)for(let s of both)canopy(s*9.211,gate ? .191:.338,2.48,'1',0xc1a886)
                   }
                }else F(0,16.79,0,w,34.241,clay)
             })
          })
          phase(function gables(){
             // Hipped dark grey slate surrounding the open courtyard.
             const out=box(0,0,2*W,2*D).reverse(),ridge=box(0,0,47.31,49.34).reverse(),mouth=box(.1,.34,24.9,30.2).reverse()
             for(let j=0;j<4;j++){
                const i=(j+1)%4
                const pt=(r,j,h)=>[r[j][0],h,r[j][1]]
                patch([pt(out,j,34.019),pt(out,i,34.019),pt(ridge,i,45.152),pt(ridge,j,45.152)],m.brick,slate,[0,0,8,0,8,4,0,4])
                patch([pt(ridge,j,45.152),pt(ridge,i,45.152),pt(mouth,i,33.962),pt(mouth,j,33.962)],m.brick,slate,[0,0,7,0,7,3,0,3])
             }
             for(let s of both)B(s*9.572,33.936,-.092,6.74,.311,16.6,slate)
             elevations.forEach(([x,z,t,w],i)=>G(x,0,z,t,()=>{
                for(let g of i===0?[-1,0,1]:i===1?both:[]){
                   const x=g*(w/2-7.816),d=g?7.119:6.277,h=g?11.476:12.078
                   G(x,34,0,0,()=>{
                      const c=g?0xd6bd96:0xdcc39f
                      patch([[-d,0,.057],[d,0,.057],[0,h,.057],[0,h,.057]],m.brick,c,[0,0,2,0,1,1.52,1,1.52])
                      for(let s of both){
                         patch([[0,h,.052],[s*d,0,.052],[s*d,0,-7.225],[0,h,-7.225]],m.brick,slate,[0,0,2,0,2,3,0,3])
                         B(s*d/2,h/2,.103,.242,hypot(d,h),.454,slate,0,0,s*atan2(d,h))
                         if(near){
                            B(s*d/2,h/2-.516,.142,.136,hypot(d,h),.311,trim,0,0,s*atan2(d,h))
                            for(let k of [0,1,2])gem(s*d*(.864-k*.26),(.136+k*.26)*h+.23,.076,.268,.541,.263,slate)
                         }
                      }
                      if(far)facade(0,1.921,.113,4.444,3.082,3,1,clay)
                      if(!far){
                         for(let j=-1;j<=1;j++)pane(j*1.347,1.869,.131,1.166,2.942)
                         for(let y of [.251,3.453])B(0,y,.117,4.916,.263,.524,trim)
                         cy(0,h+.904,0,.147,.025,2.671,iron,5)
                         if(near){
                            for(let k=-2;k<=1;k++)B(k*1.344+.672,1.822,.206,.149,3.21,.268,shade)
                            for(let s of both)pane(s*.603,5.028,.175,.945,1.777)
                            k.sphere(0,7.597,.078,.783,.784,.095,trim)
                            k.sphere(0,7.597,.114,.628,.625,.113,iron)
                            gem(0,9.531,.114,.337,.457,.322,shade)
                         }
                      }
                   })
                }
                if(!far)for(let i=-4;i<=4;i++){
                   const x=i*5.527
                   if(abs(i)>2||t===0&&abs(i)<2)continue
                   for(let j of near?[0,1]:[0]){
                      const Y=35.346+j*4.318,V=-j*2.72-1.321
                      B(x,Y,V,1.969,2.69,2.777,copper)
                      pane(x,Y,V+1.411,1.367,2.076)
                      for(let s of both)B(x+s*.542,Y+1.633,V+.15,1.388,.223,2.921,copper,0,0,-s*.585)
                   }
                }
                for(let j of [-1,0,1]){
                   const u=j*15.319+2.818,v=-7.234
                   B(u,44.337,v,1.335,7.31,1.427,0xa28a6a)
                   B(u,47.734,v,1.698,.587,1.721,trim)
                   B(u,48.217,v,1.583,.272,1.621,shade)
                }
             }))
          })
          if(far)return
          phase(function passage(){
             if(near)for(let s of both)G(W,0,s*D,atan2(1,s),()=>{
                B(0,.068,.87,1.817,.451,.373,shade)
                B(0,.328,.881,1.889,.12,.432,trim)
                balustrade(0,.391,.923,1.782,1.171,true)
             })
             // Bluestone court and passage follow the street slope, including the route through the arch.
             const P=(x,z,t=.074)=>[x,y(x,z)+t,z]
             for(let i=0;i<12;i++)for(let j=0;j<11;j++){
                const x=-12.45+i*2.094,z=-14.91+j*2.773
                patch([P(x,z),P(x,z+2.778),P(x+2.1,z+2.778),P(x+2.1,z)],m.stone,0x99918a,[0,0,0,.41,.319,.41,.319,0])
             }
             for(let j=0;j<8;j++){
                const z=portal-.04+j*2.029
                for(let i of [-1,0,1]){
                   const l=i===-1?-2.45:i===0?-1.417:1.417,u=i===-1?-1.417:i===0?1.417:2.45
                   patch([P(l,z,.084),P(l,z+2.036,.084),P(u,z+2.036,.084),P(u,z,.084)],m.stone,i?0x89877d:0xc7b7a0)
                }
             }
             if(!near)return
             for(let s of both){
                const x=s*3.75
                for(let z of [-11.2,11.2]){
                   const Y=y(x,z)+.064
                   cy(x,Y+.207,z,.668,.841,.519,shade,9)
                   cy(x,Y+.471,z,.895,.89,.118,trim,12)
                   k.sphere(x,Y+.517,z,.875,.412,.875,leaf)
                   for(let j=0;j<28;j++){
                      const a=tau*j/28,R=.561+.311*r()
                      gem(x+R*cos(a),Y+.663+r()*.173,z+R*sin(a),.182,.212,.199,r()>.29?0x40582c:0x627441)
                   }
                }
                for(let i=0;i<34;i++){
                   const Q=(j,l)=>P(l*cos(tau*j/34),6.647*s+l*sin(tau*j/34),.107)
                   patch([Q(i,1.808),Q(i+1,1.808),Q(i+1,2.1),Q(i,2.1)],m.metal,0x88744c)
                }
             }
          })
          if(near)phase(gateway)
       })
    }
    function gateway(){
       const mid=(portal+D)/2,d=D-portal
       // Three groin vaults. Each ceiling point belongs to the higher of two barrels.
       const vault=(i,u,v)=>{
          const x=(2*u-1),z=2*v-1
          return [x*2.465,3.74+2.37*sqrt(max(0,1-min(x*x,z*z))),portal+d*(i+v)/3]
       }
       for(let i=0;i<3;i++){
          const n=12,P=(j,k)=>vault(i,j/n,k/n)
          for(let j=0;j<n;j++)for(let k=0;k<n;k++)patch([P(j,k),P(j+1,k),P(j+1,k+1),P(j,k+1)],m.brick,0xb99975,[0,0,.127,0,.127,.221,0,.221])
          for(let j=0;j<n;j++){
             for(let fn of [j=>P(j,j),j=>P(j,n-j),j=>P(j,0)])slope(fn(j),fn(j+1),bronze,.089,5)
          }
          const z=portal+(i+.5)*d/3
          rod(0,6.139,z,0,5.53,z,.034,bronze,5)
          lantern(0,5.184,z,1.224)
       }
       for(const s of both){
          G(2.457*s,0,mid,-s*half,()=>{
             brick(0,4.146,0,d,9.627,0xc7b097)
             stone(0,1.04,.051,d,2.368,0x99836f)
             for(const y of [.144,2.107,2.275,3.746])B(0,y,.077,d,.091,.159,shade)
             for(let j of [-1,0,1]){
                const u=j*d/3
                detail.block(u+2.541,1.914,.182,.275,3.74,.205,trim)
                detail.block(u+2.541,3.673,.316,.53,.323,.311,shade)
                B(u,2.824,.213,.092,.524,.438,bronze)
                lantern(u,3.124,.424,1.142)
                if(j===0){
                   F(0,1.531,.123,1.084,.593,0x392b23)
                   F(0,1.531,.133,.991,.531,0x785a39)
                   sign('THE DAKOTA',0,1.554,.143,.941,.147,brass)
                }
             }
             // The second pair folds against the inside walls.
             const inner=-s*(d/2-1.162)
             print('entry',inner,2.028,.259,2.131,3.839,0x37332e)
             B(inner,.252,.277,2.146,.132,.068,iron)
             for(const t of both)B(inner+1.043*t,1.954,.296,.081,3.698,.068,iron)
          })
       }
       // Slender finials, tie bars and forged knuckles carry the fine
       // filigree. Both faces of the leaf remain visible from the court.
       phase(function carriageGates(){
          for(const {x,z,a,w} of leaves){
             const s=Math.sign(x)
             const rise=height(X+x,Z+z)-height(X,Z+D)+.097
             G(x,rise,z,a,()=>{
                print('entry',0,1.985,0,w,3.97,0x3b3b3a)
                const crown=x=>3.329+.136*cos(x*pi*1.677)+.196*(1-x*s)
                for(const t of both){
                   const x=t*(w*.5-.019)
                   B(x,1.915,0,.091,3.806,.093,iron)
                   for(const v of [.137,.98,2.186,3.366,3.782]){
                      B(x,v,0,.144,.114,.129,0x403f3b)
                      B(x,v+.048,0,.159,.023,.151,0x625b50)
                   }
                   gem(x,3.972,0,.067,.181,.072,iron)
                }
                for(const h of [.12,1.052,2.178,3.14])B(0,h,.014,w-.065,.073,.079,0x272626)
                for(let i=-5;i<=5;i++){
                   const x=w*i/12,h=crown(x)
                   B(x,(h+1.048)*.5,.022,.026,h-1.048,.023,iron)
                   if(i%2===0){
                      gem(x,h+.088,.021,.043,.116,.038,0x312e2b)
                      B(x,h-.016,.021,.057,.038,.047,bronze)
                   }
                   if(i<5){
                      const l=w/12,v=crown(x+l)
                      B(x+l*.5,(h+v)*.5,.037,hypot(l,v-h)+.004,.038,.035,iron,0,0,atan2(v-h,l))
                   }
                }
                B(-s*.932,1.246,.093,.043,.289,.047,0xb39261)
                for(const y of [1.132,1.358])B(-s*.929,y,.058,.042,.046,.121,bronze)
                for(const h of [.193,1.941,3.243]){
                   const X=s*w*.5
                   cy(X,h,.053,.068,.066,.267,0x3e3932,7)
                   B(X+s*.101,h,-.023,.247,.124,.162,iron)
                }
             })
             G(s*2.308,height(X+s*2.308,Z+D+1.144)-height(X,Z+D)+.065,D+1.144,-s*.113,()=>{
                cy(0,.041,0,.184,.143,.088,iron,12)
                cy(0,.113,0,.113,.047,.075,0x413e32,8)
                cy(0,.594,0,.02,.022,.957,iron,7)
                B(0,1.231,0,.555,.398,.038,iron)
                print('notice',0,1.231,.029,.536,.377)
                cy(0,1.458,0,.037,.016,.06,iron,7)
             })
          }
       })
       function medallion(x,y,z,s=1){
          const P=(j,r,d)=>[x+s*r*.308*cos(j*pi/9),y+s*r*.361*sin(j*pi/9),z+d]
          const uv=(j,r)=>[(640+117*cos(j*pi/9)*r)/1024,1-(124-116*sin(j*pi/9)*r)/512]
          for(let j=0;j<18;j++){
             const lip=(r,R,v,V,c)=>patch([P(j,r,v),P(j,R,V),P(j+1,R,V),P(j+1,r,v)],m.metal,c)
             lip(1.118,1.19,.107,.013,0x967755)
             lip(.977,1.118,.116,.107,cream)
             lip(.889,.977,.066,.116,shade)
             patch([P(j,0,.067),P(j,.893,.067),P(j+1,.893,.067),P(j,0,.067)],cut,0xffe4ca,
                [...uv(j,0),...uv(j,1),...uv(j+1,1),...uv(j,0)])
          }
          gem(x,y,z+.089,.072*s,.093*s,.064*s,trim)
       }
       phase(function portalTrim(){
          for(const s of both){
             // Engaged red granite colonnettes, contrasting pale collars,
             // floral capitals, and the rusticated base of each buttress.
             G(s*2.861,0,D+.037,0,()=>{
                detail.block(0,3.284,.348,.837,6.689,.444,0xb49778)
                for(let j=0;j<5;j++){
                   const y=.183+j*.331
                   detail.block(0,y,.614,.863,.311,.595,0xcebaa1)
                   detail.face(0,y-.011,.623,.787,.242,0xbca589,.72,1.19)
                }
                for(const t of both){
                   const x=t*.194
                   cy(x,3.954,.411,.161,.147,4.414,0x946f57,10)
                   for(const v of [1.849,1.99,3.737,5.609,5.871,5.963])
                      cy(x,v,.407,.17,.174,.067,0xd2b79a,10)
                   F(x-.073,3.83,.569,.023,3.428,0xb79372)
                   detail.block(x,6.127,.645,.394,.309,.299,trim)
                   print('leaf',x,6.136,.658,.366,.272,0xffe6c8)
                }
                for(const [y,w,d,h,c] of [[1.671,.963,.724,.117,trim],[1.774,.891,.69,.081,cream],
                   [3.59,.841,.669,.117,trim],[3.697,.883,.683,.079,cream],[5.742,.892,.711,.071,cream],
                   [6.327,.939,.803,.11,cream],[6.439,1.018,.818,.072,shade],[6.54,1.031,.841,.129,trim]]){
                   detail.block(0,y,d,w,h,d,c)
                }
                medallion(-s*.836,5.232,.189)
                // The flanking urn is set on a separate carved plinth.
                detail.block(s*1.209,.821,.563,1.265,1.651,.617,0xc2a988)
                print('leaf',s*1.209,.964,.579,1.132,.761,0xeecbac)
                for(let y of [.153,1.529,1.691])detail.block(s*1.209,y,.639,1.339,.108,.666,0xe2c8a7)
             })
             G(s*7.681,0,D+.712,0,()=>{
                detail.block(0,.718,.631,1.283,1.49,1.299,0xb29570)
                for(let y of [.228,1.369,1.558])B(0,y,0,1.399,.128,1.326,trim)
                detail.face(0,.816,.676,1.065,.859,0xcdb89b)
                medallion(0,.816,.714,.868)
                cy(0,1.733,0,.494,.306,.208,iron,10)
                cy(0,1.98,0,.238,.421,.368,iron,10)
                cy(0,2.268,0,.394,.69,.237,iron,10)
                cy(0,2.471,0,.593,.624,.151,0x414342,10)
                cy(0,2.593,0,.684,.653,.094,iron,10)
                const random=k.rng(18841+s)
                for(let j=0;j<26;j++){
                   const a=j*2.398,d=.587*sqrt(random()),x=sin(a)*d,z=cos(a)*d
                   const h=3.158-.629*d+.249*random()
                   rod(x*.481,2.57,z*.481,x,h,z,.016,0x3a4c27,4)
                   for(const t of both)F(x+t*.063,h-.08,z,.091,.243,j%3?0x627430:0x3b4b24,a,0,-t*.894)
                   gem(x,2.765+.22*random(),z,.136,.117,.135,random()<.5?0x4a542a:0x23391e)
                   if(j%3)gem(x,h,z,.061,.073,.066,j%2?0xe8e4cb:0x9d494a)
                }
             })
          }
       })
       phase(function twinLamps(){
          for(const side of both)G(side*3.749,0,D+.21,0,()=>{
             const black=0x222326,wear=0x4c4946
             B(0,4.341,.07,.158,2.379,.273,black)
             gem(0,5.553,.219,.149,.183,.122,black)
             for(const h of [3.374,4.397,5.322]){
                B(0,h,.213,.264,.126,.259,wear)
                B(0,h+.076,.217,.298,.044,.288,black)
             }
             for(const t of both){
                const x=t*.304,z=.783
                rod(0,3.536,.251,x,4.063,z,.044,black,5)
                rod(0,5.265,.236,x,5.468,z,.047,black,6)
                rod(0,4.487,.22,x,3.971,z,.032,wear,5)
                // Tapered hexagonal leaded lantern, finial and teardrop.
                const pt=(i,r,y)=>[x+r*sin(i*pi/3),y,z+r*cos(i*pi/3)]
                for(let i=0;i<6;i++){
                   const a=pt(i,.193,4.041),b=pt(i,.222,5.331)
                   patch([a,pt(i+1,.193,4.041),pt(i+1,.222,5.331),b],m.metal,
                       [0xf5e3c2,0xadc1c4,0xb4b8b1,0xc5b798,0xd3c5aa,0xa2adab][i])
                   slope(a,b,black,.022,5)
                   if(i===0||i===5){
                      const X=x+(i===0?.074:-.074)
                      B(X,4.714,z+.186,.037,.742,.029,m.light,i===0?.524:-.524)
                   }
                }
                for(const y of [4.063,4.294,4.882,5.277])cy(x,y,z,.247,.245,.061,black,6)
                cy(x,3.887,z,.058,.237,.243,black,6)
                cy(x,5.493,z,.293,.091,.284,black,6)
                cy(x,5.686,z,.093,.035,.162,wear,6)
                gem(x,5.821,z,.058,.116,.056,black)
                gem(x,3.719,z,.071,.132,.078,bronze)
                cy(x,3.539,z,.021,.044,.175,black,5)
             }
             B(0,3.988,.78,1.123,.097,.123,black)
             B(0,5.379,.784,1.173,.081,.114,black)
          })
       })
       // The booth's bright brushed brass reads quite differently from
       // the dark walnut apartment sashes, especially in the side view.
       phase(function attendant(){
          const gold=0xc89d5e,worn=0x836336,edge=0xf4d797
          G(booth.x,height(X+booth.x,Z+booth.z)-height(X,Z+D)+.056,booth.z,0,()=>{
             B(0,1.149,0,1.103,2.388,1.128,0x55402c)
             for(const t of [-1,0,1,2])G(0,0,0,t*half,()=>{
                print('brass',0,.652,.585,1.048,.979)
                detail.glass(0,1.691,.593,.946,.858,17,false)
                for(const v of [1.247,2.127])B(0,v,.597,1.018,.054,.083,edge)
                for(const s of both){
                   B(s*.493,1.705,.596,.057,.927,.068,gold)
                   F(s*.459,1.691,.621,.015,.871,0x67461d)
                   B(s*.546,.666,.579,.036,.927,.092,edge)
                }
                if(t===1){
                   B(.401,1.071,.658,.03,.281,.037,bronze)
                   for(const h of [.961,1.192])B(.401,h,.638,.039,.034,.084,edge)
                }
                if(!t){
                   B(0,1.427,.638,.618,.201,.087,0x493828)
                   print('brass',0,1.429,.693,.597,.178)
                   F(0,1.471,.702,.482,.031,0x2b251d)
                }
             })
             for(const s of both)for(const t of both){
                cy(s*.563,1.236,t*.568,.064,.064,2.42,gold,7)
                F(s*.566,1.149,t*.629,.032,2.022,edge,t<0?pi:0)
             }
             for(const [y,w,h,c] of [[.064,1.258,.109,worn],[.156,1.229,.056,edge],
                [1.162,1.189,.073,gold],[1.207,1.302,.041,edge],[2.167,1.198,.079,gold],
                [2.234,1.241,.048,worn],[2.313,1.302,.138,gold],[2.416,1.439,.068,edge],
                [2.468,1.388,.045,bronze]])B(0,y,0,w,h,w+.006,c)
             B(0,2.342,.704,.397,.074,.213,iron)
             B(0,2.313,.788,.289,.043,.071,m.light)
          })
       })
       phase(function gateArch(){
          const shell=0xcdb697,ochre=0xa0876a
          // The lower portal is segmental. The high round arch frames
          // three lights divided by two carved stone colonnettes.
          const edge=i=>[2.455*cos(i*pi/24),3.744+1.183*sin(i*pi/24),D+.094]
          const slot=i=>{
             const x=(i/24-.5)*4.872
             return [x,6.658+2.914*sqrt(max(0,1-(x/2.436)**2)),D+.114]
          }
          for(let j=0;j<24;j++){
             const a=edge(j),b=edge(j+1),x=a[0],y=b[0]
             patch([a,b,[y,6.827,b[2]],[x,6.827,a[2]]],m.stone,shell,
                [x*.15,a[1]*.18,y*.15,b[1]*.18,y*.15,1.229,x*.15,1.229])
             const A=slot(j),B=slot(j+1)
             const u=262.048+(j%8)*.111,l=.097,X=A[0],Y=B[0]
             patch([[X,6.573,A[2]],[Y,6.573,B[2]],B,A],m.tower,slate,
                [u,l,u+.111,l,u+.111,l+(B[1]-6.573)*.264,u,l+(A[1]-6.573)*.264])
             patch([A,B,[Y,9.79,B[2]],[X,9.79,A[2]]],m.stone,ochre,
                [X*.15,A[1]*.18,Y*.15,B[1]*.18,Y*.15,1.762,X*.15,1.762])
          }
          // A shallow segmental soffit ends in two rolls of limestone.
          springArch(0,3.736,D+.47,4.838,1.143,.237,true)
          arch(0,3.736,D+.533,4.796,1.118,.631,0xd8c5a8,.067,25)
          arch(0,3.736,D+.49,5.302,1.372,.486,0xc7ad8c,.056,25)
          for(const s of both){
             for(let i=0;i<3;i++){
                const u=1.016+i*.193
                print('leaf',s*u,5.387,D+.25,.186,.185)
             }
             G(s*.38,5.26,D+.313,0,()=>print('leaf',0,0,0,.536,.311))
          }
          detail.block(0,5.251,D+.572,.395,.614,.316,0xdbbf98)
          print('bloom',0,5.242,D+.591,.333,.423)
          arch(0,6.658,D+.438,4.869,2.914,.413,shade,.261,24)
          arch(0,6.658,D+.582,5.276,3.118,.534,shell,.187,24)
          arch(0,6.658,D+.637,5.576,3.268,.623,trim,.076,24)
          for(let i=-1;i<=1;i++){
             const x=i*1.624
             detail.block(x,6.041,D+.48,1.58,.728,.431,0xc1a687)
             detail.face(x,6.031,D+.498,1.44,.501,ochre)
             print('leaf',x,6.031,D+.52,1.419,.454)
             for(const s of both)print('bloom',x+s*.559,6.023,D+.539,.251,.303,0xe6cbad)
             print('bloom',x,6.024,D+.544,.418,.396)
          }
          for(let y of [5.578,6.408,6.561])B(0,y,D+.372,5.043,.147,.524,y<6?ochre:shell)
          for(let side of both){
             const x=side*.809
             B(x,5.538,D+.383,.374,.541,.531,trim,0,-.242)
             detail.block(x,6.013,D+.667,.324,.676,.622,shell)
             cy(x,7.956,D+.396,.166,.135,2.827,shell,9)
             for(let y of [6.637,6.786,9.056,9.241])cy(x,y,D+.399,.215,.214,.089,ochre,9)
             B(x,9.321,D+.435,.398,.213,.449,trim)
             B(side*1.514,7.407,D+.172,1.221,.108,.064,bronze)
          }
          B(0,7.407,D+.174,1.5,.104,.061,bronze)
          B(0,8.438,D+.174,1.5,.101,.061,bronze)
       })
    }
    // Three CPW blockfronts. Each courtyard and service gap remains open.
    const maj=[[-14.11,15.344],[-79.415,15.344],[-79.415,27.694],[-76.666,27.694],[-76.666,42.62],[-63.09,42.62],[-63.09,33.263],[-53.98,33.263],[-53.98,41.01],[-41.83,41.01],[-41.83,32.771],[-32.31,32.771],[-32.31,61.463],[-47.73,61.463],[-47.73,52.563],[-62.395,52.563],[-62.395,59.781],[-68.182,59.781],[-68.182,77.817],[-14.11,77.817]]
    const san=[[-14.77,-238.01],[-56.79,-238.01],[-56.79,-220.27],[-53.56,-220.27],[-53.56,-212.04],[-40.82,-212.04],[-40.82,-220.95],[-31.44,-220.95],[-31.44,-193.24],[-40.06,-193.24],[-40.06,-202.44],[-56.23,-202.44],[-56.23,-194.21],[-59.94,-194.21],[-59.94,-176.37],[-14.77,-176.37]]
    const lang=[[-14.34,-158.215],[-42.037,-158.215],[-42.037,-143.66],[-30.44,-143.66],[-30.44,-139.51],[-32.03,-137.98],[-39.05,-137.98],[-39.05,-129.45],[-32.59,-129.45],[-30.73,-128.17],[-30.73,-125.22],[-32.39,-123.855],[-39.06,-123.855],[-39.06,-115.55],[-32.19,-115.55],[-30.34,-114.08],[-30.34,-109.49],[-42.061,-109.49],[-42.061,-95.199],[-14.34,-95.199]]
    function baseFacade(p,H,c,type,porches){
       const remo=type==='remo',deco=type==='deco',n=remo?26:deco?18:17,L=deco?10.482:11.706
       const K=remo?12:deco?13:9,level=height(...p.at(-1))
       if(far){
          faceLoop(p,(w,i)=>{
             const front=i===p.length-1,exposed=front||i===0||i===p.length-2
             const N=front?n:remo&&i===0?16:remo&&exposed?19:max(1,round(w/3.117))
             if(w<1.93){F(0,H*.5-.8,0,w,H+1.6,c);return}
             facade(0,(L-1.59)/2,0,w,L+1.61,N,3,exposed?deco?0xab9781:cream:c)
             facade(0,(H+L)/2,0,w,H-L,N,K,c)
             if(exposed)for(let y of [L,H-.186])B(0,y,.139,w,.401,.619,trim)
          })
          roof(p,H,0x77746f)
          return
       }
       faceLoop(p,(w,i)=>{
          const front=i===p.length-1,exposed=front||i===0||i===p.length-2,N=front?n:remo&&i===0?16:remo&&exposed?19:max(1,round(w/3.117))
          const low=deco?0xd8cdbb:remo?0xdbceb8:0xcdbcaa
          if(w<=1.629){stone(0,H/2,0,w,H,c);return}
          if(!exposed){facade(0,H*.5-.55,0,w,H+1.1,N,K+3,c);return}
          stone(0,L/2-.571,0,w,L+1.141,low)
          stone(0,deco?.081:.411,.048,w,deco?2.106:2.781,deco?0x885e51:trim)
          facade(0,(H+L)/2,0,w,H-L,N,K,c,deco?0:1)
          for(let k of [L,H-.552])B(0,k,.063,w,.33,.667,deco?0x916742:trim)
          if(near){
             for(let y of [1.071,3.952,7.691,L-.377,H-1.048]){
                if(y===1.071&&front){
                   // Stop the projecting water table at each threshold.
                   const blocked=remo?[[2,2],[5,6],[9,9],[16,16],[19,20],[23,23]]:deco?[[8,9]]:[[8,8]]
                   let edge=-w/2
                   for(const [a,b] of blocked){
                      const l=w*(a/N-.5),r=w*((b+1)/N-.5)
                      if(l>edge)B((edge+l)*.5,y,.098,l-edge,.128,.309,deco?shade:trim)
                      edge=r
                   }
                   if(edge<w*.5)B((edge+w*.5)*.5,y,.098,w*.5-edge,.128,.309,deco?shade:trim)
                }else B(0,y,.098,w,.128,.309,deco?shade:trim)
             }
             if(!deco)for(let j=0;j<17;j++)F(0,1.314+j*.61,.056,w,.031,0x967e66)
          }else facade(0,L/2,.069,w,L,N,3,low)
          const delta=w/N
          for(let j=0;j<N;j++){
             const x=(j-(N-1)/2)*delta
             const paired=front&&remo&&(j===5||j===19)
             const office=front&&remo&&[2,9,16,23].includes(j)
             const entry=front?(remo?paired:abs(x)<.114||deco&&j===8):remo?(i===0?j===12:j===10):deco&&j===round(N/2)
             const skip=front&&(remo&&(j===6||j===20)||deco&&j===9)
             const pier=deco&&(j%4!==0)||!remo&&!deco&&(j===1||j===N-1||j%4===0)
             if(pier)B(x-delta/2,(H+L)/2,.121,deco ? .286:.447,H-L,.363,deco?0xb38b67:0xe3caa1)
             if(!near)continue
             if(entry){
                const u=x+(paired||front&&deco?delta/2:0)
                const X=front?p[0][0]:(i===0?p[0][0]-w/2-u:p.at(-1)[0]-w/2+u)
                const Z=front?p.at(-1)[1]-w/2-u:(i===0?p[0][1]:p.at(-1)[1])
                const landing=height(X,Z)-level
                if(paired)porches.push([u,landing+.06,j===5?145:146])
                else if(deco)G(u,landing+.063,.049,0,()=>majesticEntry(front))
                else if(!remo)G(u,landing+.064,.05,0,langhamEntry)
                else canopy(u,landing,2.937,'THE SAN REMO',low)
                if(!deco){
                   arch(u,6.681,.51,3.642,1.457,.442,cream,.293,10)
                   gem(u,8.072,.535,.413,.449,.261,trim)
                }
             }
             for(let k=0;k<3;k++){
                if(k<=1&&(entry||skip))continue
                const y=(k+.5)*L/3
                if(k===0&&office){
                   F(x,1.748,.121,1.318,3.453,0x293333)
                   detail.glass(x,2.847,.159,1.131,.943,1770+j,false)
                   detail.hardware(x,.271,.211,1.271,2.21,j)
                   for(let s of both){
                     B(x+s*.647,1.698,.166,.074,3.358,.115,bronze)
                     detail.block(x+s*.237,1.099,.205,.361,1.571,.067,0x3c4846)
                   }
                   B(x,2.273,.168,1.338,.129,.097,bronze)
                }else{
                   panel(x,y,.121,min(1.871,delta*.576),k===0?1.791:2.492,deco?0x4b3c33:0x937d61)
                   if(!deco){
                      F(x,y+.656,.264,delta*.596,.057,bronze)
                      F(x,y-.679,.264,delta*.596,.057,bronze)
                      if(k===2)B(x,y+1.428,.118,delta*.86,.166,.386,cream)
                   }
                }
             }
             if(deco||!front)continue
             for(let l=0;l<K;l++)F(x,L+(.189+l)*(H-L)/K,.044,delta*.659,.101,trim)
             if(j%4===2||!remo&&j%4===1){
                const Y=L+.209*(H-L)/K
                B(x,Y,.269,delta*.962,.169,.921,cream)
                rail(x,Y+.089,.699,delta*.943,.796)
                for(let s of both)B(x+s*.557,Y-.311,.169,.231,.551,.436,trim,0,-.586)
             }
          }
       })
       roof(p,H,0x77746f)
    }
    function sanRemo(){
       const c=0xd4b98c,stone=0xdccba9
       G(0,height(...san.at(-1)),0,0,()=>{
          const porches=[]
          baseFacade(san,53.6,c,'remo',porches)
          mass(-23.48,-207.16,17.39,58.41,53.6,57.21,c,1)
          for(let i of both){
             const z=-207.17+i*20.7
             mass(-42.581,z,21.247,14.119,53.6,57.21,c,1)
             mass(-33.412,z,33.526,12.824,57.21,61.2,c,1)
             if(!far){
                G(-14.75,0,z,half,()=>{
                   for(let j of [-1,0,1]){
                      B(j*4.679,51.31,.148,.691,11.832,.356,cream)
                      B(j*4.679,56.831,.232,.826,.461,.651,trim)
                      if(near)gem(j*4.679,57.381,.247,.265,.637,.26,cream)
                   }
                })
             }
          }
          mass(-23.282,-207.21,13.016,30.338,57.21,61.2,c,1)
          for(const [u,y,num] of porches)phase(function sanRemoPorch(){
             G(san[0][0],0,(san[0][1]+san.at(-1)[1])*.5,half,()=>{
                G(u,y,.048,0,()=>sanRemoEntry(num))
             })
          })
          for(let s of both){
             const x=s>0?-27.572:-27.26,z=-207.161+s*15.736
             phase(function temple(){G(x,0,z,0,()=>{
                const w=16.64,d=17.41
                mass(0,0,w,d,61.197,94.596,c,10,1,[5,5,5,5])
                mass(s>0?-11.478:-9.938,0,s>0?6.447:3.396,d-1.372,61.201,92.135,0xb79e7c,10)
                mass(0,0,13.666,13.577,94.596,99.84,stone,1)
                mass(0,0,9.364,9.066,99.84,103.743,stone,1)
                if(far){
                   cy(0,106.052,0,4.153,2.901,4.739,c,8)
                   cy(0,112.028,0,2.512,2.32,7.482,0xb29c7a,8)
                   cy(0,116.162,0,2.965,2.836,1.328,cream,8)
                   cy(0,119.493,0,1.507,.089,6.006,copper,7)
                   return
                }
                phase(function porticoes(){
                   for(let a of [0,half,-half,pi])G(0,0,0,a,()=>{
                      const L=abs(a)===half?d:w,V=(abs(a)===half?w:d)/2
                      for(let h of [88.01,94.27,99.776])B(0,h,h>95?6.643:V,L+(h>95?-2.161:.261),.316,.639,trim)
                      for(let t of both)B((L/2-.567)*t,77.66,V,.898,33.316,.314,0xc7ae88)
                      if(!near)return
                      for(let j=-1;j<=1;j++){
                         const x=L*j/5
                         for(let t of both){
                            rod(x+t*1.144,88.262,V+.165,x+t*1.144,93.469,V+.165,.191,cream,6)
                            B(x+t*1.144,93.399,V+.184,.553,.391,.511,stone)
                            B(x+t*.689,93.898,V+.217,1.571,.176,.544,cream,0,0,-t*.326)
                         }
                         gem(x,94.066,V+.399,.241,.458,.261,stone)
                         B(x,88.19,V+.368,2.966,.218,.931,cream)
                         rail(x,88.236,V+.769,2.852,.689)
                      }
                      arch(0,80.771,V+.241,2.071,.496,.275,cream,.151,9)
                      gem(0,81.288,V+.249,.231,.345,.204,stone)
                   })
                })
                phase(function crown(){
                   cy(0,105.511,0,4.463,3.16,3.616,c,12)
                   cy(0,107.166,0,3.949,3.837,.557,stone,16)
                   cy(0,111.323,0,2.256,2.255,7.886,0xb09572,12)
                   for(let j=0;j<8;j++)G(0,0,0,pi*j/4,()=>{
                      B(0,105.252,3.798,.883,3.141,.817,trim)
                      if(near){
                         cy(0,107.613,3.886,.209,.388,.802,cream,7)
                         gem(0,108.181,3.886,.422,.304,.447,trim)
                      }
                   })
                   for(let j=0;j<16;j++){
                      const a=tau*j/16,x=sin(a)*2.959,z=cos(a)*2.959
                      rod(x,107.56,z,x,114.981,z,.189,cream,6)
                      if(near){
                         cy(x,114.619,z,.237,.397,.431,cream,7)
                         cy(x,107.911,z,.344,.279,.556,cream,7)
                      }
                   }
                   for(let y of [107.508,115.048,115.751,116.246])cy(0,y,0,y===115.048?3.62:3.386,3.483,.434,stone,16)
                   cy(0,117.172,0,2.48,1.017,1.711,copper,10)
                   cy(0,118.501,0,.973,.851,1.382,0x56695c,9)
                   cy(0,120.543,0,.971,.046,3.159,copper,10)
                   rod(0,121.138,0,0,122.645,0,.069,brass,6)
                })
             })})
          }
       })
    }
    function majestic(){
       const c=0xb28860,rib=0x925c3d
       G(0,height(...maj.at(-1)),0,0,()=>{
          baseFacade(maj,54.492,c,'deco')
          // Majestic's park-facing corners are sheets of glazing between
          // horizontal masonry courses. The shafts above turn into vertical
          // ribs, also visible from the lake and the far aerial camera.
          for(let side of both){
             const z=side<0?15.344:77.817
             for(let turn of [0,1]){
                const w=turn?7.338:8.613,dy=(54.492-10.482)/13
                G(-14.11-(turn?0:w/2)+.374,0,z-side*(turn?w/2:0)+side*.374,turn?half:side<0?pi:0,()=>{
                   const center=turn?side*.187:-side*.187
                   if(far){
                      facade(center,32.472,0,w+.337,43.97,3,13,0x896b54,0)
                      return
                   }
                   B(center,32.482,-.119,w+.349,43.497,.227,0x745032)
                   for(let y=0;y<13;y++){
                      const b=10.482+y*dy
                      F(center,b+dy*.5,.019,w+.336,dy*.674,0x373b3e)
                      pane(center,b+dy*.5,.041,w+.332,dy*.609)
                      const n=turn?6:7
                      for(let i=1;i<n;i++)F(center+(i/n-.5)*(w+.339),b+dy*.5,.064,.062,dy*.633,bronze)
                      F(center,b+dy*.613,.069,w+.34,.044,iron)
                      B(center,b+.039,.022,w+.419,dy*.367,.218,c)
                      F(center,b+.491,.142,w+.372,.109,0xc59c6e)
                      F(center,b-.489,.139,w+.364,.079,0x6a4e3a)
                   }
                   B(center,54.237,.016,w+.42,.537,.293,c)
                })
             }
          }
          mass(-24.297,46.68,16.244,58.421,54.492,61.498,c,2,0)
          mass(-53.551,26.221,45.947,14.296,54.492,61.498,c,2,0)
          mass(-48.896,66.553,33.204,13.314,54.492,61.498,c,2,0)
          for(let i of both){
             const z=i>0?63.411:28.863
             phase(function steppedTower(){G(-26.853,0,z,0,()=>{
                mass(0,0,21.083,19.469,61.498,99.741,c,11,0)
                mass(-1.104,0,18.875,18.686,99.741,107.722,c,2,0)
                B(-3.346,108.867,0,13.91,2.719,18.683,rib)
                B(-3.346,110.264,0,14.09,.237,18.844,0x966b50)
                for(let j=-2;j<=2;j++){
                   const f=j*.327
                   B(-6.09,110.462,j*1.718,9.601,.55,.608,0xaf754b)
                   B(4.946-abs(f),106.567,j*1.718,2.98,3.667,.533,rib)
                }
                for(let s of both){
                   G(0,0,s*9.734,s===1?0:pi,()=>{
                      for(let j=-3;j<=3;j++){
                         const X=j*2.983
                         if(abs(j)===3||abs(j)===1)B(X,85.425,.22,.392,47.851,.41,0xb7835a)
                         if(near){
                            for(let k=0;k<12;k++){
                               const y=63.233+k*3.471
                               F(X,y,.043,1.918,.048,iron)
                            }
                         }
                      }
                   })
                   G(s*10.542,0,0,s*half,()=>{
                      for(let j=-2;j<=2;j++){
                         B(j*1.718,84.542,.234,.51,46.218,.818,rib)
                         if(near)F(j*1.718,84.968,.654,.152,45.258,0xc79668)
                      }
                      if(s>0){
                         for(let side of both){
                            B(side*7.246,80.653,.207,.573,38.744,.646,c)
                            B(side*6.722,80.714,.145,.174,38.657,.473,0xa7774f)
                         }
                      }
                      if(s<0&&!far)for(let j=-2;j<=2;j++){
                         const u=j*1.757
                         for(let l=0;l<9;l++){
                            const a=l*pi/18,b=(l+1)*pi/18
                            B(u,105.031+4.971*sin(a),-4.662+4.971*cos(a),.591,.966,.651,rib,0,(b+a)*.5)
                         }
                      }
                   })
                }
             })})
          }
       })
    }
    function langham(){
       G(0,height(...lang.at(-1)),0,0,()=>{
          baseFacade(lang,45.215,0xd8c5ac,'lang')
          mass(-23.615,-128.871,16.798,44.139,45.217,51.589,copper,2)
          for(let i of both)B(-35.064,46.907,-126.673+i*6.847,5.478,3.708,5.656,slate)
          for(let j of [-1,0,1])B(-23.494,52.788,-126.673+j*18.449,3.211,2.567,2.848,0x867866)
          faceLoop(lang,(w,i)=>{
             if(i!==lang.length-1&&i!==0&&i!==lang.length-2)return
             patch([[-w/2,45.221,.103],[w/2,45.221,.103],[w/2-4,49.441,-4],[-w/2+4,49.441,-4]],m.metal,copper)
             if(far)return
             B(0,44.992,.276,w,.448,.912,cream)
             const n=i===lang.length-1?17:7
             for(let j=0;j<n;j++){
                const x=(j-(n-1)/2)*w/n
                if(j>0&&j<n-1){
                   B(x,46.357,-.422,1.848,2.558,1.152,0x849584)
                   pane(x,46.356,.182,1.258,1.793)
                   if(near)arch(x,47.19,.29,1.428,.621,.35,0x93a391,.131,9)
                }
                if(near&&j%3===0)for(let y of [15.919,30.866,41.944]){
                   B(x,y,.438,w/n,.239,1.087,cream)
                   rail(x,y+.058,.923,w/n,.872)
                }
             }
          })
       })
    }
    function west72(){
       G(0,height(-113,-21.19),0,0,()=>{
          const c=0xbdb5a7
          mass(-113.496,-31.562,61.35,20.432,-1.592,45.495,c,14,2)
          mass(-113,-31.605,55.862,20.268,45.495,58.595,c,4,2)
          mass(-112.939,-55.272,19.456,26.811,-1.571,96.197,c,30,2)
          mass(-112.939,-71.688,23.611,7.003,-1.125,37.276,c,11)
          mass(-112.939,-34.241,23.51,24.886,58.594,93.127,c,11,2)
          mass(-112.919,-36.023,19.326,21.048,93.127,102.976,c,3,2)
          mass(-112.919,-39.71,19.326,13.587,102.976,108.674,0x999488)
          if(!far){
             for(let j=0;j<28;j++){
                const y=4.917+j*3.206
                for(let s of both)B(-112.932+s*(j<17?30.021:11.771),y,-33.526,2.947,.203,13.334,0xe1ded7)
                if(j<17)B(-112.933,y,-21.281,j<13?61.826:56.051,.196,.341,0xdfd8cd)
             }
             G(-112.952,0,-21.19,0,()=>canopy(0,0,4.414,'MAYFAIR TOWERS',0x8f8479))
          }
       })
       G(0,height(-98.44,16.17),0,0,()=>{
          const c=0xc8a47f
          mass(-98.431,29.34,30.293,26.407,-1.593,23.689,c,7)
          mass(-98.431,27.357,30.293,22.362,23.689,57.411,c,10)
          mass(-98.431,26.99,29.883,18.001,57.411,64.278,c,2)
          mass(-98.431,25.261,21.749,14.664,64.278,82.713,c,6)
          mass(-98.431,25.261,13.864,14.664,82.713,89.982,c,2)
          mass(-98.431,24.894,10.514,10.782,89.982,98.883,c,2)
          mass(-98.431,24.894,9.276,9.214,98.883,103.395,trim,1)
          cy(-98.431,106.48,24.894,4.617,.067,6.347,slate,far?5:9)
          if(!far)G(-98.431,0,16.168,pi,()=>{
             for(let y of [4.461,11.138,21.313,57.175])B(0,y,.071,30.428,.356,.776,trim)
             canopy(0,0,3.316,'OLIVER CROMWELL',0xb4956f)
          })
       })
    }
    function westGardens(){
       // The main beds and clipped shrubs all draw from one shared set
       // of botanical instances. Only nearby plants expose their stems.
       const random=k.rng(84531),green=greens
       for(const {row,x,z,w,depth} of plots){
          const count=max(1,round(w/1.696)),dx=w/count,rise=row===145?.478:.344
          const black=0x232929,brown=0x554436,rame=0x494039
          const st=x+depth*.5
          function railPost(Z,Y){
             B(st,Y+rise*.51,Z,.039,rise+.037,.043,black)
          }
          for(let i=0;i<count;i++){
             const u=z-w*.5+i*dx,v=u+dx,t=(u+v)*.5
             const a=height(x,u)+.052,b=height(x,v)+.052,y=(a+b)*.5
             const tilt=-atan2(b-a,dx)
             B(x,y-.043,t,depth,.228,dx+.001,rame,0,tilt)
             B(x,y+.041,t,depth-.067,.094,dx-.022,brown,0,tilt)
             B(st,y+rise,t,.049,.041,dx+.003,black,0,tilt)
             railPost(u,a)
             if(i===count-1)railPost(v,b)
             if(row===145){
                for(let s of both){
                   const h=rise*.685
                   B(st+.006,y+rise*.544,t,.018,.026,hypot(dx,h),black,0,-atan2(h*s+b-a,dx))
                }
             }else if(row===115){
                for(let j=1;j<=4;j++)B(st,y+rise*.5,u+j*dx*.2,.024,rise,.024,bronze)
             }
             if(!green)continue
             const c=row===115?0xe7d4b9:0xbac6a3
             for(let j=0;j<2;j++){
                const Z=u+(j+.478)*dx*.5,X=x+(random()-.5)*.173
                green.add('laurel',X,y+.081,Z,.772+.259*random(),.339+.374*random(),c,
                   {aspect:.746})
             }
             // Small trees within the San Remo beds. The street census
             // has no public curb tree here.
             if(row===145&&i===(count>>1)&&count>=2){
                const h=1.95+.649*random()
                rod(x,y+.096,t,x+.092,y+h,t+.074,.056,0x604739,6)
                for(let j=0;j<3;j++){
                   const a=j*2.096,X=x+.327*cos(a),Z=t+.371*sin(a)
                   rod(x+.056,y+h*.677,t+.04,X,y+h+.408,Z,.026,0x604739,5)
                   green.add('laurel',X,y+h-.159,Z,1.341,1.374+.811*random(),0xb9c892)
                }
             }
          }
       }
       if(green)green.flush()
    }
    function gatePaving(){
       // Bluestone runs through the gate to the pavement. The lot line
       // alone would leave a thin strip of underlying grass here.
       const z=Z+D
       const pt=(x,v)=>[X+x,height(X+x,z+v)+(v<.1?.091:.048),z+v]
       for(let i=-3;i<3;i++){
          const a=i*1.339,b=a+1.339
          patch([pt(a,.011),pt(a,1.908),pt(b,1.908),pt(b,.011)],m.stone,
             i===-1||i===0?0xc7b7a0:0x958d80,[0,0,0,.433,.32,.433,.32,0])
       }
    }
    function park(){
       if(far)return
       const gray=0x968d80,top=0xadaba3,green=0x254033
       for(let [x,z,w,d] of strips){
          const len=max(w,d),n=round(len/1.548),span=len/n
          for(let i=0;i<n;i++){
             const u=(i+.5)*span-len/2,X=x+(w>d?u:0),Z=z+(w>d?0:u)
             const y=height(X,Z)
             G(X,y,Z,w>d?0:half,()=>{
                B(0,.323,0,span+.001,.891,.457,gray)
                B(0,.824,0,span-.01,.177,.509,top)
                if(near)for(let s of both)G(0,0,.243*s,s===1?0:pi,()=>{
                   for(let j=0;j<3;j++){
                      F(0,.134+j*.239,.001,span,.014,slate)
                      F((r()-.5)*span,.021+j*.238,.001,.018,.24,slate)
                   }
                })
             })
          }
       }
       for(let z of [-11.67,11.97])G(15.611,height(15.611,z),z,-half,()=>{
          B(0,.459,0,1.172,1.204,.809,gray)
          B(0,1.073,0,1.281,.176,.927,top)
       })
       if(!near)return
       G(15.469,height(15.469,-14.531),-14.531,-half,()=>{
          B(0,.494,.159,3.767,.692,.342,0xafa190)
          sign('WOMEN’S GATE',0,.573,.336,3.316,.241,0x554e45)
          sign('CENTRAL PARK',0,.331,.336,2.414,.141,0x716557)
       })
       for(let [x,z,t] of [[49.714,-15.913,2.16],[27.27,-12.11,0]]){
          G(x,height(x,z),z,t,()=>{
             for(let s of both)B(s*.527,.881,0,.053,1.881,.065,green)
             B(0,1.53,.018,1.598,.897,.061,green)
             sign('CENTRAL PARK',0,1.812,.054,1.393,.149,0xe4dcca)
             sign('STRAWBERRY FIELDS',0,1.492,.055,1.393,.216,0xf3eee3)
             sign('QUIET ZONE',0,1.233,.055,1.198,.144,0xdeb988)
             F(0,1.67,.058,1.533,.019,trim)
          })
       }
       // Preserve seeded relief and window variations after removing 13 flowers.
       for(let j=0;j<13;j++)r()
    }
    const queue=k.phases||((...steps)=>{for(const fn of steps)fn()})
    const phase=near?queue:fn=>fn()
    G(b.x,0,b.z,b.ry,()=>{
       queue(park,dakota,majestic,sanRemo,langham,west72)
       if(near)queue(gatePaving,westGardens)
    })
    queue(function releaseWest(){
       for(const shape of profiles.values())shape.dispose()
       quad.dispose();ico.dispose()
    })
 }
 // Strawberry Fields has a much smaller culling radius than the
 // apartment block. The archived path and its circular cutout determine
 // its station. The historic 10-foot inlay sits inside the coping.
 function strawberryFields(){
   const [dx,dz]=CityGeo.project(-73.97595642331723,40.77622803071807)
   const a=CityGeo.theta-29*pi/180,c=cos(a),s=sin(a)
   const world=(x,z)=>[dx+x*c+z*s,dz+z*c-x*s]
   const [lon,lat]=CityGeo.inverse(...world(IX,IZ))
   const black=0x14231f,paint=0x214133,pine=0x1c3229,green=0x23503d
   const seatPaths=[
     // Row lengths follow NY's ground plan and the three low seams in
     // the NOAA cross sections. The arms face the shared gathering space.
     [6,[[74.317,8.482],[75.401,11.166],[75.923,13.117],[76.844,19.225],[77.322,22.216],[77.667,24.343],[78.116,27.441]]],
     [4,[[80.126,10.448],[81.773,11.901],[84.24,13.427],[86.815,14.689],[89.698,15.902],[92.233,17.606]]],
     [3,[[82.461,26.176],[83.491,24.917],[86.424,22.355],[87.993,21.544],[89.856,21.138],[91.668,21.072]]]
   ]
   const rows=[],seats=[]
   for(let [count,path] of seatPaths){
     const L=[0]
     for(let j=1;j<path.length;j++)L.push(L[j-1]+hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]))
     const sample=u=>{
       const d=L.at(-1)*u
       let i=1
       while(i<L.length-1&&d>L[i])i++
       const f=(d-L[i-1])/(L[i]-L[i-1]),[x,z]=path[i-1],[X,Z]=path[i]
       return [x+(X-x)*f,z+(Z-z)*f]
     }
     for(let j=0;j<count;j++){
       const [u,v]=sample(j/count),[U,V]=sample((j+1)/count),x=(u+U)/2,z=(v+V)/2
       let q=-atan2(V-v,U-u)
       if((IX-x)*sin(q)+(IZ-z)*cos(q)<0)q+=pi
       const w=hypot(U-u,V-v)-.135
       const move=rows.length>=10?.246:rows.length===0?.142:0
       rows.push({x:x+sin(q)*move,z:z+cos(q)*move,q,w,c:cos(q),s:sin(q)})
     }
   }
   const grove=[
     [83.45,9.6,16.8,7.41,.549,.539],
     [74.226,18.758,17.71,7.87,.697,1.332],
     [90.627,23.625,16.38,6.74,.528,-1.181],
     [83.788,27.573,15.53,6.49,.514,-.421]
   ]
   const notices=[[85.857,13.024,-.492],[78.068,6.132,-.773],[86.527,23.153,-2.481]]
   function clearPlanting(clear,seat){
     clear(...world(IX,IZ),2.023,2.023,a)
     // Each seat faces +Z. Keep its buried kerb, arm castings and
     // planted border out of the surveyed grass, all the way to the rail.
     for(let {x,z,c,s,q,w} of rows){
       seat(...world(x,z),a+q,w)
       clear(...world(x-1.626*s,z-1.626*c),w*.5+.153,1.464,a+q)
     }
     for(let [x,z] of grove)clear(...world(x,z),1.349,1.349,a)
     for(let [x,z,q] of notices)clear(...world(x,z),.334,.213,a+q)
     clear(...world(92.703,21.854),.297,.297)
   }
   const coping=1.756,inlay=1.524
   let grade=()=>0
   const exteriorGuests=[]
   const gradeAt=(x,z)=>grade(x,z)+.014
   function init(k){
     grade=(x,z)=>k.height?.(...world(x,z))||0
     exteriorGuests.length=0
     for(let [x,z,yaw,role] of [
       [89.947,19.991,1.397,'view'],[90.316,17.508,1.723,'coffee'],
       [79.714,24.553,3.089,'phone'],[76.623,10.718,.655,'view'],
       [77.616,12.423,2.531,'browse']
     ])exteriorGuests.push({x:x-IX,z:z-IZ,y:grade(x,z),yaw,role})
     seats.length=0
     for(let i=0;i<rows.length;i++){
       const {x,z,c,s,q,w}=rows[i]
       for(let sign of both){
         const u=sign*w*.243
         seats.push([x-IX+u*c,z-IZ-u*s,gradeAt(x,z),q,.469])
       }
     }
   }
   function walk(x,z){
     const r=hypot(x,z)
     return r<coping+.036?grade(IX+x,IZ+z)+.015*min(1,max(0,(coping+.034-r)*14.3)):null
   }
   function block(u,v){
     if(abs(u)>15||abs(v)>18)return false
     if((u+IX-83.45)**2+(v+IZ-9.6)**2<.227)return true
     for(let {x,z,s,c,w} of rows){
       const p=u+IX-x,q=v+IZ-z
       if(abs(p*c-q*s)<w*.5+.075&&abs(p*s+q*c)<.383)return true
     }
     return false
   }
   function paintMosaic(k){
     const {T}=k,N=k.eco?768:1152
     const stone=k.tex(N,N,(ctx,w,h)=>{
       const ivory='#c5c0ae',basalt='#413f3b'
       ctx.translate(w*.5,h*.5);ctx.scale(w/2000,h/2000)
       ctx.fillStyle=basalt;ctx.fillRect(-1000,-1000,2000,2000)
       const ring=(r,b,c)=>{ctx.strokeStyle=c;ctx.lineWidth=b;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke()}
       const sector=(r,R,a,b,color)=>{
         ctx.fillStyle=color;ctx.beginPath()
         ctx.arc(0,0,R,a,b);ctx.arc(0,0,r,b,a,true);ctx.closePath();ctx.fill()
       }
       ring(950,39,ivory)
       for(let i=0;i<192;i++){
         const a=(i-.5)*tau/192,b=(i+.5)*tau/192
         sector(i%2?873:844,i%2?902:873,a,b,ivory)
       }
       // Alternating light and dark keystones broaden toward the rim.
       const angle=tau/32
       // A slim straight strip separates each pair of two-colour scales.
       // Its width stays nearly constant as the scales taper inward.
       const line=r=>min(.141,59/r)
       const zig=[[267,line(267)],[308,line(308)],[370,.881],[439,.909],[501,line(501)],
            [573,line(573)],[665,.929],[782,.935],[845,.527]]
       for(let j=0;j<32;j++){
         const a=(j-.5)*angle,b=a+angle
         const dark=j%2
         sector(267,844,a-.0007,b+.0008,dark?basalt:ivory)
         ctx.fillStyle=dark?ivory:basalt;ctx.beginPath()
         for(const [r,f] of zig){
           const q=a+angle*f;ctx.lineTo(r*cos(q),r*sin(q))
         }
         for(let i=zig.length-1;i>=0;i--){
           const r=zig[i][0],q=a+angle*line(r)
           ctx.lineTo(r*cos(q),r*sin(q))
         }
         ctx.closePath();ctx.fill()
       }
       ring(243,47,basalt)
       ctx.fillStyle=ivory;ctx.beginPath();ctx.arc(0,0,219,0,tau);ctx.fill()
       for(let i=0;i<16;i++)sector(217,231,i*pi/8,(i+.5)*pi/8,ivory)
       ctx.fillStyle='#262526';ctx.font='bold 72px Georgia';ctx.textAlign='center';ctx.textBaseline='middle'
       ctx.fillText('IMAGINE',0,4,364)
     })
     stone.anisotropy=8
     const surface=new T.MeshStandardMaterial({map:stone,roughness:.66,metalness:.021})
     surface.name='Strawberry Fields · basalt and pale tesserae'
     surface.customProgramCacheKey=()=> 'strawberry-mosaic-3'
     surface.onBeforeCompile=shader=>{
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         // Old marble chips keep their line of colour within a course.
         // A little drift along each edge softens the original setting.
         vec2 p=(vMapUv-.5)*2.;
         vec2 irregular=.000413*sin(263.7*p.xy+.837*cos(417.*p.yx))
                        +.000751*cos(p.yx*81.37+p.xy*13.219);
         vec4 inlay=texture2D(map,vMapUv+irregular);
         diffuseColor*=inlay;
         float r=length(p),pitch=153.;
         float footprint=length(fwidth(p))*pitch;
         float closeTile=1.-smoothstep(.45,1.8,footprint);
         vec2 board=p*pitch;
         if(r>.183){
           float radial=r*pitch+.168*sin(26.*p.x+3.*p.y)+.133*cos(31.*p.y);
           float ring=floor(radial),number=floor(6.2831853*(ring+.5)+.5);
           board=vec2((atan(p.y,p.x)/6.2831853+.5)*number+fract(ring*.68273),radial);
         }else{
           board+=vec2(.16*cos(board.y*.45),.315*cos(board.x*.16))+
              vec2(.15,.28)*sin(dot(board,vec2(.757,.016)));
         }
         vec3 tile=fract(floor(board).xyx*vec3(.1031,.1030,.0973));
         tile+=dot(tile,tile.yzx+33.33);
         float chip=fract((tile.x+tile.y)*tile.z);
         vec2 edge=.5-abs(fract(board+.094*sin(board.yx*2.531+board.xy*.643))-.5);
         // The mortar fans open at the clipped corners of each chip.
         float seam=min(min(edge.x,edge.y),.693*(edge.x+edge.y)-.063*chip);
         float a=clamp(footprint*.35,.019,.34);
         float fill=smoothstep(.041-a,.087+a,seam);
         vec3 rock=diffuseColor.rgb*(.721+.553*chip);
         float large=sin(24.*p.x+.431*sin(p.y*41.))*sin(p.y*18.+p.x*11.);
         float film=smoothstep(.461,.937,large+chip*.275);
         vec2 scale=12.*p+vec2(.11,.301);
         vec2 c=fract(floor(scale)*vec2(.6237,.35691)+dot(floor(scale),vec2(.353,.47)));
         float stain=length(fract(scale)-.27-c*.38)+.107*(chip-.5)+.083*large;
         float age=(1.-smoothstep(.014,.26,stain))*smoothstep(.35,.76,c.x);
         rock*=mix(vec3(1.),vec3(.899,.803,.701),film);
         rock*=mix(vec3(1.),vec3(.627,.50,.431),age);
         vec3 grout=mix(vec3(.133,.122,.106),vec3(.039,.032,.023),smoothstep(.062,.481,rock.g));
         vec3 laid=mix(grout,rock,fill);
         diffuseColor.rgb=mix(diffuseColor.rgb*.897,laid,closeTile);
         float relief=closeTile*(fill*.000586+chip*.000459);
         // Slate apron. Keep the sampling domain in uninterrupted metres,
         // so the edge does not carry a line from each template triangle.
         if(r>1.){
            float arc=atan(p.y,p.x)*2.546479+8.;
            float width=clamp(fwidth(arc),.0005,.23);
            float plane=floor(arc);
            float section=fract(sin(plane*.939+1.765)*317.73);
            float joint=smoothstep(.0017-width*.44,.0042+width*.45,abs(fract(arc)-.5)*-.96+.48);
            float vein=sin(53.*p.y+22.*p.x+sin(31.73*p.x));
            float charcoal=.123+.051*section+.012*vein+.018*large;
            vec3 apron=vec3(1.017,1.,.974)*(charcoal+closeTile*(chip-.5)*.063);
            apron=mix(apron,vec3(.044,.037,.034),.75*(1.-joint));
            if(r<1.006)apron=vec3(.385,.235,.119);
            else if(r<1.017||r>1.154)apron*=.403;
            diffuseColor.rgb=apron;
            relief=closeTile*(.000257*chip-.00099*(1.-joint));
         }
       `).replace('#include <normal_fragment_maps>',`
         #include <normal_fragment_maps>
         vec3 ds=dFdx(-vViewPosition),dt=dFdy(-vViewPosition);
         vec3 cu=cross(dt,normal),cv=cross(normal,ds);
         float det=dot(ds,cu);
         normal=normalize(max(1e-11,abs(det))*normal-sign(det)*(dFdx(relief)*cu+dFdy(relief)*cv));
       `)
     }
     return surface
   }
   function build(k,b,lod=0){
     if(lod===2)return
     const {T,box:B,group:G,rod,plane}=k,near=lod===0,fine=near&&!k.eco
     const cache=k.shared.strawberryFields??={}
     const card=new T.BufferGeometry()
     card.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3))
     card.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(8),2))
     card.setIndex([0,1,2,0,2,3])
     const grid=[0,0,1,0,1,1,0,1]
     const face=(A,B,C,D,m,uv=grid)=>{
       const p=card.attributes.position.array
       p.set(A);p.set(B,3);p.set(C,6);p.set(D,9)
       card.attributes.uv.array.set(uv);card.computeVertexNormals()
       k.add(card,m)
     }
     const orb=new T.IcosahedronGeometry(1),M=new T.Matrix4()
     const gem=(x,y,z,w,h,d,col)=>{M.makeScale(w,h,d).setPosition(x,y,z);k.add(orb,col,M)}
     function tile(t,r,h){
       const x=IX+r*cos(t),z=IZ+r*sin(t)
       return [x,grade(x,z)+h,z]
     }
     function inlayStone(){
       const m=cache.mosaic??=paintMosaic(k)
       const n=near?128:56
       // Read from the northwestern path. The 2024 reverse angle and
       // the open forks in the Conservancy photograph bound this bearing.
       const reading=2.573
       const uv=(t,r)=>[.5+cos(t-reading)*r/(inlay*2),.5-sin(t-reading)*r/(inlay*2)]
       for(let j=0;j<n;j++){
         const a=j*tau/n,b=(j+1)*tau/n
         const band=(r,R,h,H,c,u)=>face(tile(a,r,h),tile(b,r,h),tile(b,R,H),tile(a,R,H),c,u)
         const count=near?5:1
         for(let i=0;i<count;i++){
           const r=i*inlay/count,R=(i+1)*inlay/count
           band(r,R,.017,.017,m,[...uv(a,r),...uv(b,r),...uv(b,R),...uv(a,R)])
         }
         for(let [r,R,h,H] of [[inlay,1.533,.017,.019],[1.533,1.551,.019,.014],
                 [1.551,1.759,.014,.012],[1.759,1.781,.012,.004]])
           band(r,R,h,H,m,[...uv(a,r),...uv(b,r),...uv(b,R),...uv(a,R)])
       }
     }
     function benchRow(start,end){
       for(let j=start;j<end;j++){
         const {x,z,q,w,c,s}=rows[j],y=gradeAt(x,z)
         G(x,y,z,q,()=>{
           if(!near){
             B(0,.425,0,w,.067,.527,pine)
             B(0,.729,-.279,w,.371,.051,paint,0,-.312)
             for(let sign of both)B(w*.414*sign,.156,.019,.058,.568,.089,pine,0,.252)
             return
           }
           for(let i=0;i<6;i++){
             const v=.235-i*.092,h=.441+.361*(v+.048)**2
             B(0,h,v,w,.037,.081,i%3===2?0x204837:paint,0,-.682*(v+.048))
           }
           for(let i=0;i<4;i++)B(0,.581+i*.098,-.216-i*.031,w,.084,.033,i===3?green:paint,0,-.311)
           const ang=-.311
           for(let side of both){
             const u=side*w*.241
             B(u,.875,-.285,.281,.071,.011,black,0,ang)
             B(u,.876,-.278,.273,.065,.006,0xa69065,0,ang)
             if(fine){
               B(u,.887,-.278,.16,.005,.005,0x726448,0,ang)
               B(u,.873,-.272,.209,.006,.004,0x5f513b,0,ang)
               B(u,.859,-.267,.144,.005,.004,0x75684b,0,ang)
             }
           }
           const arc=[[.192,.418],[.235,.535],[.225,.615],[.159,.683],[.065,.709],
                     [-.057,.712],[-.17,.685],[-.26,.617]]
           for(let i=-1;i<=1;i++){
             const u=i*(w*.5-.106)
             for(let foot of both){
               const v=foot*.212,low=grade(x+c*u+s*v,z-s*u+c*v)-y
               rod(u,low-.154,v+.037*foot,u,.407,v*.62,.023,black,5)
               B(u,low+.024,v,.096,.024,.153,pine)
               if(fine)for(let k of both)gem(u+k*.031,low+.038,v,.006,.005,.006,0x847c64)
             }
             B(u,.393,.01,.046,.054,.478,pine)
             if(fine){
               rod(u,.701,-.116,u,.698,-.083,.021,pine,7)
               for(let [h,v] of [[.593,-.192],[.883,-.285]])
                 gem(u,h,v,.012,.011,.005,0x484236)
             }
             rod(u,.244,-.115,u,.926,-.353,.023,pine,6)
             if(fine){
               rod(u,.245,.177,u,.378,-.145,.014,pine,4)
               rod(u,.148,-.178,u,.381,.131,.012,pine,4)
             }
             for(let p=1;p<arc.length;p++){
               const [a,b]=arc[p-1],[A,B]=arc[p]
               rod(u,b,a,u,B,A,.0175,green,5)
             }
           }
         })
       }
     }
     function tribute(){
       if(!near)return
       const red=[0x6f1022,0x9f1025,0xc71536,0x9e1631,0xe23944,0xea4c58]
       const alabaster=[0x986133,0xc49154,0xe1b36f,0xffdc98,0xffefcd,0xfff7e1]
       const R=k.rng(930017)
       function rose(x,z,X,Z,palette,f,raise=0){
         const a=atan2(Z-z,X-x),c=cos(a),s=sin(a),length=hypot(X-x,Z-z)
         function point(u,v,h){
           const U=IX+X+u*c-v*s,V=IZ+Z+u*s+v*c
           return [U,grade(U,V)+.017+h,V]
         }
         const foot=point(-length,0,.005+raise),mid=point(-length*.407,.016,.012+raise)
         const base=point(-.022,.002,.025+raise),quill=0x44652e
         rod(...foot,...mid,.0037*f,quill,5)
         rod(...mid,...base,.0041*f,0x385827,5)
         gem(...base,.018*f,.013*f,.016*f,0x34421c)
         for(let n=0;n<(fine?4:2);n++){
           const side=n%2?-1:1,x=-length*(.3+.55*R()),w=.072+.031*R()
           const P=point(x,.011,.011+raise),U=point(x+.051,.011+w*side,.007+raise)
           const Q=point(x+.005,.011+w*.49*side,.011+raise),V=point(x+.059,.011+w*.384*side,.016+raise)
           if(side>0)face(P,Q,U,V,0x41672d)
           else face(P,V,U,Q,0x334922)
           if(fine)rod(...P,...U,.0013,0x698047,4)
         }
         const bloom=(t,r,h)=>point((cos(t)*r*.88+h*.44)*f,sin(t)*r*f,(.034+h*.87-cos(t)*r*.426)*f+raise)
         const n=fine?4:3
         for(let i=0;i<n;i++){
           let m=fine?8-i:6-i
           for(let j=0;j<m;j++){
             const a=(j+.31*i)*tau/m,b=a+tau*1.354/m,mid=(a+b)*.5
             const r=.044-.011*i+.003*R(),h=.014+.006*i+.011*R()
             const A=bloom(a,r*.47,-.005+i*.009),B=bloom(b,r*.52,-.003+i*.008)
             const C=bloom(b,r*.8,h*.66),D=bloom(a,r*.93,h*.76)
             const E=bloom(mid,r,h),F=bloom(mid,r*.47,.007*i)
             face(A,F,E,D,palette[2+(i+j)%4])
             face(F,B,C,E,palette[1+(j*5)%4])
           }
         }
         gem(...bloom(1,.003,.029),.009*f,.007*f,.01*f,palette[1])
       }
       rose(.294,.911,.774,.542,red,1.163)
       rose(.338,.943,.892,.609,red,.958,.006)
       rose(.381,.82,.822,.705,red,1.082,.013)
       rose(.309,.836,.695,.641,alabaster,.974,.011)
       rose(-1.151,-.479,-.921,-.818,alabaster,1.028)
       rose(-1.187,-.514,-1.021,-.767,alabaster,1.153,.009)
       for(let j=0;j<17;j++){
         const a=R()*tau,r=.067+R()*.185,u=IX+.827+cos(a)*r,v=IZ+.636+sin(a)*r
         if(hypot(u-IX,v-IZ)<.627)continue
         gem(u,grade(u,v)+.019,v,.011+.008*R(),.004+.004*R(),.013,red[1+j%5])
       }
     }
     function stoneEdges(){
       if(!near)return
       const R=k.rng(293814)
       for(let j=0;j<rows.length;j++){
         const {x,z,q,w,c,s}=rows[j]
         G(x,0,z,q,()=>{
           const n=round((w+.08)/.29)
           const h=(u,v)=>grade(x+c*u+s*v,z-s*u+c*v)
           for(let i=0;i<n;i++){
             const width=(w+.121)/n,u=(i-(n-1)*.5)*width,v=-.182
             const dip=atan2(h(u+.12,v)-h(u-.12,v),.24)
             const slope=atan2(h(u,v-.19)-h(u,v+.19),.38)
             B(u,h(u,v)-.099,v,width-.011,.233,.675,[0x817e73,0x888479,0x797770,0x756d62,0x736e67][R()*5|0],0,slope,dip)
           }
           const A=-w*.5-.058,D=w*.5+.058,Z=-.773
           let y=h(A,Z),Y=h(D,Z)
           for(let H of [.116,.534,.628])rod(A,y+H,Z,D,Y+H,Z,H>.58?.017:.009,pine,5)
           for(let i=0;i<2;i++){
             const u=(i-.75)*w*.5,Y=h(u,Z)
             B(u,Y+.222,Z,.034,.872,.034,black)
             gem(u,Y+.658,Z,.033,.028,.033,pine)
           }
           if(fine)for(let j=0;j<19;j++){
             const u=A+(D-A)*(j+.5)/19,H=h(u,Z)
             B(u,H+.329,Z,.008,.424,.009,pine)
           }
         })
       }
     }
     function wayfinding(){
       if(!near)return
       const m=cache.notice??=new T.MeshStandardMaterial({map:k.tex(192,288,c=>{
         c.fillStyle='#376647';c.fillRect(0,0,192,288)
         c.strokeStyle='#b9d5b7';c.lineWidth=3;c.strokeRect(4,4,184,280)
         c.textAlign='center';c.fillStyle='#c4eb9c';c.font='bold 19px Georgia'
         c.fillText('Central Park',96,36)
         c.fillStyle='#f8f7ec';c.font='bold 28px Arial'
         c.fillText('Strawberry',96,85,156);c.fillText('Fields',96,115)
         c.fillStyle='#deebc1';c.fillRect(31,136,130,2)
         c.beginPath();c.arc(96,180,26,0,tau);c.fill()
         c.fillStyle='#387951';c.beginPath();c.arc(93,173,13,0,tau);c.fill();c.fillRect(93,176,5,22)
         c.fillStyle='#e6f3cd';c.font='bold 21px Arial';c.fillText('QUIET ZONE',96,248)
       }),roughness:.711})
       for(let [x,z,q] of notices)G(x,grade(x,z),z,q,()=>{
         rod(0,-.25,0,0,1.594,0,.022,pine,6)
         B(0,1.292,.022,.433,.642,.038,green)
         plane(0,1.292,.043,.426,.636,m)
         for(let s of both)gem(0,1.292+s*.286,.048,.008,.008,.006,0x827959)
       })
       // Lantern at the end of the opposite rail, just clear of the
       // east path. The openwork ribs stand proud of the soft white globe.
       G(92.703,grade(92.703,21.854),21.854,0,()=>{
         const dark=0x202923
         rod(0,-.12,0,0,3.207,0,.057,dark,8)
         rod(0,-.142,0,0,.437,0,.128,black,8)
         gem(0,.395,0,.129,.224,.129,dark)
         for(let [y,r] of [[.056,.152],[.37,.139],[.587,.081],[.789,.07],[2.841,.069],[3.003,.102],[3.131,.149],[3.551,.163]]){
           rod(0,y-.026,0,0,y+.026,0,r,dark,10)
         }
         gem(0,3.324,0,.192,.277,.192,0xc3c7b6)
         gem(0,3.589,0,.163,.142,.163,black)
         gem(0,3.736,0,.041,.116,.041,dark)
         for(let j=0;j<5;j++){
           const c=cos(j*tau/5),s=sin(j*tau/5)
           rod(.116*c,3.097,.116*s,.179*c,3.359,.179*s,.011,dark,4)
           rod(.179*c,3.359,.179*s,.148*c,3.563,.148*s,.01,dark,4)
         }
       })
     }
     // The two approaches pass directly under the first horizontal forks.
     // Keep the growth attached to planted trees. Fine twigs, undersides
     // and curled leaf litter all share this one small vertex-colour batch.
     function leafMesh(){
       const P=[],I=[],U=[],C=[]
       function branch(A,B,r,R,n){
         const [x,y,z]=A,X=B[0]-x,Y=B[1]-y,Z=B[2]-z
         const q=hypot(X,Z),L=hypot(q,Y)
         if(q<.0001||L<.001)return
         const a=P.length/3
         for(let j=0;j<n;j++){
           const t=j*tau/n,c=cos(t),s=sin(t)
           const u=(s*X*Y/L-c*Z)/q,v=-s*q/L,w=(s*Z*Y/L+c*X)/q
           const p=a+2*j,m=a+(2*(j+1))%(2*n)
           P.push(x+u*r,y+v*r,z+w*r,B[0]+u*R,B[1]+v*R,B[2]+w*R)
           U.push(0,0,0,0)
           const f=.622+.416*(1+c)*.5
           C.push(.069*f,.041*f,.019*f,.077*f,.047*f,.024*f)
           I.push(p,m,p+1,m,m+1,p+1)
         }
       }
       function blade(x,y,z,a,l,w,bend,tilt,light,tone,dry=false){
         const c=cos(a),s=sin(a),p=P.length/3
         const red=light*(dry?.113+.228*tone:.049+.076*tone)
         const green=light*(dry?.052+.179*tone:.115+.097*tone)
         const blue=light*(dry?.012+.028*tone:.011+.008*tone)
         function point(u,v,up,k){
           P.push(x+u*l*c-v*w*s,y+u*bend+v*tilt+up,z+u*l*s+v*w*c)
           U.push(dry?0:1,u)
           C.push(red*k,green*k,blue*k)
         }
         point(0,0,0,.538)
         point(.194,-.649,w*.102,.759)
         point(.549,-1,w*.274,.814)
         point(1,.032,w*.053,1.362)
         point(.607,.896,w*.158,1.015)
         point(.278,.814,w*.261,.97)
         point(.413,0,w*.04,1.284)
         for(let j=0;j<6;j++)I.push(p+j,p+6,p+(j+1)%6)
       }
       function submit(){
         if(!P.length)return
         const g=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(P,3))
         g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
         g.setAttribute('color',new T.Float32BufferAttribute(C,3))
         g.setIndex(I)
         if(!cache.limbs){
           const m=cache.limbs=new T.MeshStandardMaterial({vertexColors:true,roughness:.716,side:T.DoubleSide})
           m.name='Strawberry Fields · low forks and scattered leaves'
           m.customProgramCacheKey=()=> 'strawberry-elms-1'
           m.onBeforeCompile=s=>{
             s.uniforms.sfFall=k.autumn||{value:0}
             s.uniforms.sfSpring=k.spring||{value:0}
             s.uniforms.sfSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Color(1,1,1)}
             s.vertexShader='varying float sfLeaf;uniform float sfFall,sfSpring;\n'+s.vertexShader
               .replace('#include <color_vertex>',`
                 #include <color_vertex>
                 sfLeaf=uv.x;
                 float amber=sfLeaf*sfFall;
                 vColor.rgb=mix(vColor.rgb,vColor.g*vec3(1.473,.703,.101),amber);
                 vColor.rgb*=1.+sfLeaf*sfSpring*vec3(.417,.173,.042);
               `)
             s.fragmentShader='varying float sfLeaf;uniform vec3 sfSky;\n'+s.fragmentShader
               .replace('#include <opaque_fragment>',`
                 float scatter=gl_FrontFacing?.116:.601;
                 outgoingLight+=sfLeaf*scatter*sfSky*diffuseColor.rgb;
                 #include <opaque_fragment>
               `)
           }
         }
         k.add(g,cache.limbs)
       }
       return {branch,blade,submit}
     }
     function fork(index,arms){
       if(!near||!k.world?.motion?.t?.planted)return
       const R=k.rng(16193+73*index)
       const {branch,blade,submit}=leafMesh()
       const [x,z,h,r]=grove[index],y=grade(x,z)
       // The local y=2.07 m crotch in the broad canopy template
       // scales with height. Keep the root of each arm below it.
       const root=[x+.044,y+h*.214-.268,z+.035]
       const point=(A,B,t,h=0)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t+h,A[2]+(B[2]-A[2])*t]
       const offset=(A,a,d,h)=>[A[0]+cos(a)*d,A[1]+h,A[2]+sin(a)*d]
       for(let [X,Z,H,droop] of arms){
         const end=[X,grade(X,Z)+H,Z]
         const az=atan2(Z-z,X-x)
         const a=offset(point(root,end,.272,.631),az+half,.223,0)
         const b=offset(point(root,end,.627,.411),az-half,.134,0)
         branch(root,a,.119,.087,7)
         branch(a,b,.092,.061,6)
         branch(b,end,.068,.013,5)
         const n=fine?6:4
         for(let j=0;j<n;j++){
           const t=(j+.787)/n,angle=az+(j%2?1:-1)*(.77+.751*R())
           const p=t<.547?point(a,b,t/.547):point(b,end,(t-.547)/.453)
           const u=offset(p,angle,.436+.421*R(),-.118+R()*.245)
           const v=offset(u,angle+.36,.479+.395*R(),-.138-R()*droop)
           branch(p,u,.031,.019,5)
           branch(u,v,.021,.006,4)
           const twigs=fine?3:2
           for(let m=0;m<twigs;m++){
             const start=point(u,v,(m+.74)/twigs)
             const a=angle+(m%2?1:-1)*(.504+R()*.929)
             const tip=offset(start,a,.437+R()*.408,-.019-R()*.322)
             branch(start,tip,.007,.0018,3)
             const blades=fine?10:7
             for(let i=0;i<blades;i++){
               const d=(i+.824)/blades,[x,y,z]=point(start,tip,d)
               const l=.128+R()*.098
               blade(x,y,z,a+(i%2?1:-1)*(.612+.87*R()),l,l*(.258+.117*R()),
                 (-.643+.649*R())*l,(R()-.5)*l*.39,.659+.497*d+.336*R(),R())
             }
           }
         }
       }
       submit()
     }
     function fallen(){
       if(!near)return
       const R=k.rng(14639),{blade,submit}=leafMesh()
       for(let j=0;j<(fine?249:101);j++){
         const t=R()*tau
         let x,z,base=0
         if(j<14){
           const r=.61+.769*R()
           x=IX+r*cos(t);z=IZ+r*sin(t);base=.017
         }else if(j%4===0){
           const b=rows[(R()*rows.length)|0]
           const u=(R()-.5)*b.w,v=.276+R()*.885
           x=b.x+u*b.c+v*b.s;z=b.z-u*b.s+v*b.c
         }else{
           const r=1.951+6.12*R()
           x=IX+r*cos(t);z=IZ+r*sin(t)
         }
         const l=.036+.069*R()
         blade(x,grade(x,z)+base+.008,z,t*5.71,l,l*(.204+.107*R()),R()*.007,.005*(R()-.5),
           .491+.726*R(),R(),true)
       }
       submit()
     }
     function borders(){
       const tree=k.world?.motion?.t
       if(tree?.planted){
         tree.planted(grove.map(([x,z,h,r,d,t])=>[x,grade(x,z)-.268,z,h,r,d,1,t]),
             {name:'Strawberry Fields',far:!near})
       }
       if(!near||!window.CityBotanical)return
       const R=k.rng(874027)
       const beds=window.CityBotanical(k,{name:'Strawberry Fields',seed:381290,fine:false})
       const bed=(type,x,z,w,h,col=0xefe8d7)=>beds.add(type,x,grade(x,z)-.173,z,w,h,col)
       for(let j=0;j<rows.length;j++){
         const {x,z,w,c,s}=rows[j]
         const lawn=j===7||j===10||j===11
         for(let n=0;n<4;n++){
           const u=(n-1.5)*w*.258+.072*R(),v=-1.057-.187*R()
           const X=x+c*u+s*v,Z=z-s*u+c*v
           bed('grass',X,Z,.731+.543*R(),.347+.376*R(),n%3?0xacc388:0xb4c581)
           if(n%2===0)bed('laurel',X-s*.337,Z-c*.337,1.186+.81*R(),.54+.284*R(),0x91b178)
           if(lawn)continue
           const t=.491+.212*R()
           bed('laurel',X-s*t,Z-c*t,1.603+.511*R(),1.183+.703*R(),0x84a968)
         }
         if(lawn)continue
         const v=-2.793-R()
         for(let n of both){
           const u=n*w*.242
           bed('laurel',x+c*u+s*v,z-s*u+c*v,1.838+.924*R(),1.873+1.151*R(),0x769865)
         }
       }
       for(let j=0;j<9;j++){
         const a=j*2.39996,l=.516+1.427*R()
         for(let [x,z] of grove)
             bed('laurel',x+cos(a)*l,z+sin(a)*l,.896+R()*.514,.692+.388*R(),0x8dad69)
       }
       beds.flush()
     }
     G(b.x,0,b.z,b.ry,()=>G(-IX,0,-IZ,0,()=>{
       k.phases(inlayStone,()=>benchRow(0,6),()=>benchRow(6,13),stoneEdges,tribute,wayfinding,borders,
       ()=>fork(0,[[79.842,14.889,3.39,.354],[82.713,14.588,3.75,.512],[84.524,14.26,3.702,.417]]),
       ()=>fork(1,[[79.529,15.774,4.21,.589],[79.979,19.001,3.792,.362]]),
       ()=>fork(2,[[84.092,17.868,4.148,.463]]),
       ()=>fork(3,[[81.391,19.506,3.57,.391]]),
       fallen)
     }))
   }
   return {lon,lat,north:29,w:52,depth:68,h:15,nearRange:54,midRange:158,phased:true,absoluteY:true,walk,block,init,build,seats,exteriorGuests,clearPlanting}
 }
 window.Landmarks ||= {}
 window.Landmarks.strawberryFields=strawberryFields()
 window.Landmarks.dakota={label:'Central Park West',phased:true,phaseMid:true,phaseFar:true,bins,ignoreBins:['1028637'],walls,init,walk,absoluteY:true,exteriorGuests,
   lon:-73.97595642331723,lat:40.77622803071807,north:29,w:290,depth:480,h:150,build}
})()
