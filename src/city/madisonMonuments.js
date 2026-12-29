// Coordinates in the rotated Madison Square frame. The district supplies
// grade, local geometry helpers and shared materials at each level of detail.
window.MadisonMonuments=function({k,paintAtlas=k.tex,phases=(...steps)=>steps.forEach(f=>f()),b,lod,near,far,fine,m,rnd,T,B,G,R,pose,flat,front,temp,vec,drop,sign,cap,card,face,ring,lathe,column,seam,fixed,origin,dogrun,apron,beds,plazaPoles,X,Z,A,greyPlanter,iron,black,blue,onyx,red,bronze,copper,gold,khaki,bronzed,granite,gray,light,buff,pale,bone,slate,pewter,lime,wood,soil,leaf,pine,board,sky}){
 const {PI,cos,sin,atan2,floor,round,min,max,abs,hypot,sqrt}=Math,tau=2*PI,S=[-1,1]
 // Sources for proportions, pose, material and inscriptions
 // nycgovparks.org/parks/madisonsquarepark/monuments/466 and /1429
 // madisonsquarepark.org/park/park-guide/location/roscoe-conkling-monument/
 // flatironnomad.nyc/history/worth-monument/
 // metmuseum.org, Augustus Saint-Gaudens in the Metropolitan Museum of Art
 const rough=()=>{
   if(m.memorials)return m.memorials
   const N=384,unit=1/4294967296
   let seed=1881
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)*unit)
   const grain=paintAtlas(N,N,function memorialMarble(c){
      c.fillStyle='#dad9d5';c.fillRect(0,0,N,N)
      for(let i=0;i<180;i++){
        c.fillStyle=i%2?'#514f4312':'#fffef534'
        c.beginPath();c.ellipse(random()*N,random()*N,4+random()*8,5+random()*37,random()*.98,0,tau);c.fill()
      }
      const p=c.getImageData(0,0,N,N),d=p.data
      let s=seed
      for(let i=0;i<d.length;i+=4){
        const a=Math.imul(s,1664525)+1013904223>>>0
        const b=Math.imul(a,1664525)+1013904223>>>0
        s=Math.imul(b,1664525)+1013904223>>>0
        const v=(a*unit-.5)*53-(b*unit<.125?62:0)+(s*unit<.08?48:0)
        d[i]+=v;d[i+1]+=v;d[i+2]+=v
      }
      seed=s
      c.putImageData(p,0,0)
      for(let i=0;i<70;i++){
         const v=random()*N,w=1+random()*6
         const g=c.createLinearGradient(v,0,v+w,0)
         for(let a of [0,.47,1])g.addColorStop(a,a===.47?'#49352219':'#38372d00')
         c.fillStyle=g;c.fillRect(v,0,w,N)
      }
   },true)
   grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=4
   const skin=(color,metalness=.02)=>{
      const material=new T.MeshStandardMaterial({map:grain,color,
         roughness:metalness>.25?.458:.762,metalness,side:T.DoubleSide,
         emissive:metalness>.25?0x15251d:0x040300,emissiveIntensity:.69})
      // World projection keeps the stone flecks metric through mitred tiers
      // and changes only on a major plane break.
      material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       vec3 mN=abs(normal);
       vMapUv=mN.y>.70?position.xz*.76:vec2(mN.x>mN.z?position.z:position.x,position.y)*.76;
      `)}
      return material
   }
   const sett=paintAtlas(512,512,function memorialPavers(c){
     c.fillStyle='#786f5d';c.fillRect(0,0,512,512)
     // CPU canvas and small courses avoid forcing the graphics queue to
     // process 1,216 paths at once. Defer publication until all courses
     // are painted. The child stages run before memorialMaterials.
     const shades=Array.from({length:115},(_,i)=>'rgb('+(106+i)+','+(100+i)+','+(93+i)+')')
     c.strokeStyle='#6c655daf';c.lineWidth=1.5
     phases(...Array.from({length:8},(_,chunk)=>function pebbleCourse(){
       for(let j=5*chunk;j<min(38,5*chunk+5);j++)for(let i=-1;i<=30;i++){
          const x=(i+.5*(j%2))*512/30,y=(j+.5)*512/38
          const col=round(114*random())
          c.beginPath();c.ellipse(x,y,7.04+random(),5.32+random()*1.1,random()*.43-.2,0,tau)
          c.fillStyle=shades[col];c.fill();c.stroke()
          c.fillStyle='#fffbd238';c.fillRect(x-3,y-4,7,1.4)
       }
     }))
   },true)
   sett.wrapS=sett.wrapT=T.RepeatWrapping;sett.repeat.setScalar(.48);sett.anisotropy=4
   const pebble=new T.MeshStandardMaterial({map:sett,bumpMap:sett,bumpScale:.007,color:0xd4d2c8,roughness:.77})
   const rows=[
     'DAVID   GLASGOW','F A R R A G U T','S E W A R D','R O S C O E   C O N K L I N G',
     'UNITED STATES SENATOR     1867 – 81','W O R T H','DVCIT  AMOR  PATRIAE','CHAPULTEPEC',
     'MEXICO','CHURUBUSCO','MONTEREY','MDCCCLVII',
     '1794   •   WILLIAM  JENKINS  WORTH   •   1849','HONOR   THE   GRAVE',
     'THE  CITY  OF  NEW  YORK','W I L L I A M   H E N R Y'
   ]
   const ink=paintAtlas(1024,1024,function inscriptions(c){
      c.textAlign='center';c.textBaseline='middle'
      function relief(s,x,y,width,h){
         c.font='bold '+h+'px Georgia'
         c.fillStyle='#ffefc9';c.fillText(s,x+.8,y+1.7,width)
         c.fillStyle='#252118';c.fillText(s,x-1,y-1,width)
         c.fillStyle='#514738';c.fillText(s,x,y,width)
      }
      rows.forEach((s,i)=>relief(s,i%2*512+256,32+(i>>1)*64,489,50))
      // Compressed excerpts and decorative incisions, rather than a transcription.
      for(let i=0;i<2;i++){
         c.save();c.translate(i*512,512)
         const lines=i?['BORN  NEAR  KNOXVILLE','TENNESSEE    •    1801','MIDSHIPMAN     MDCCCX','NEW ORLEANS    1862','MOBILE BAY    1864','ADMIRAL    1866']:['THAT THE MEMORY','OF A DARING AND','SAGACIOUS COMMANDER','AND GENTLE','GREAT SOULED MAN','MAY BE PRESERVED']
         lines.forEach((s,j)=>relief(s,256,58+j*47,444,33))
         for(let j=0;j<4;j++){
            c.lineWidth=7;c.strokeStyle=j%2?'#938777':'#363332'
            c.beginPath()
            for(let u=0;u<=512;u+=3)c.lineTo(u,361+j*23+sin(u*.059+.7*j)*14)
            c.stroke()
         }
         relief(i?'M D C C C L X X':'M D C C C L X X X I',256,479,385,24)
         c.restore()
      }
   })
   ink.anisotropy=8
   const letters=new T.MeshStandardMaterial({map:ink,alphaTest:.37,roughness:.83})
   letters.userData.noShadow=true
   const ready={stone:skin(0xd0cac2),black:skin(0x797a76),rose:skin(0xa18779),cast:skin(0x627e70,.33),pebble,letters}
   phases(function memorialMaterials(){m.memorials=ready})
   return ready
 }
 const mat=near?rough():{},chalk=mat.stone||pewter,dusk=mat.black||slate,arno=mat.rose||0x825f56,patina=mat.cast||bronze
 const metal=0x43574b,dipped=0x29382e,edge=0x8a9276
 const glyph=[]
 function label(id,x,y,z,w,h){
   if(!near)return
   if(!glyph[id]){
      const g=flat.clone(),uv=g.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,(id%2)*.5+.002+uv.getX(i)*.496,id>=16?.002+uv.getY(i)*.496:1-(floor(id/2)+1)/16+.002+uv.getY(i)*.0585)
      glyph[id]=g
   }
   k.add(glyph[id],mat.letters,pose.makeScale(w,h,1).setPosition(x,y,z))
 }
 // Chamfered rectangular courses with a moulded profile. Keep their top
 // and battered edges on one mesh so no doubled faces share a plane.
 function mould(profile,c,corner=.07){
   const positions=[],indices=[]
   for(let i=0;i<profile.length;i++){
      const [h,w,d=w]=profile[i],u=w/2,v=d/2,r=min(corner,.25*min(w,d))
      const path=[[u-r,v],[-u+r,v],[-u,v-r],[-u,-v+r],[-u+r,-v],[u-r,-v],[u,-v+r],[u,v-r]]
      for(let j=0;j<8;j++){
         const a=8*i+j,b=8*i+(j+1)%8
         positions.push(path[j][0],h,path[j][1])
         if(i)indices.push(a-8,a,b,b,b-8,a-8)
      }
   }
   const n=8*(profile.length-1)
   for(let i=1;i<7;i++)indices.push(n,n+i+1,n+i)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices)
   const smooth=g.toNonIndexed();smooth.computeVertexNormals();k.add(smooth,c);smooth.dispose();g.dispose()
 }
 const ball=near?new T.IcosahedronGeometry(1,1):null
 if(ball)ball.setAttribute('normal',ball.attributes.position.clone())
 function oval(x,y,z,w,h,d,c=patina,a=0){
   pose.makeRotationZ(a);pose.scale(vec.set(w,h,d));pose.setPosition(x,y,z);k.add(ball,c,pose)
 }
 function link(a,b,r,c=patina,n=7){R(...a,...b,r,c,n)}
 function strip(points,r,c=patina,n=6){
    for(let i=1;i<points.length;i++)link(points[i-1],points[i],r,c,n)
 }
 function pad(w,d,y=.024){
    if(!near)return
    const path=Array.from({length:40},(_,i)=>[w*cos(i*tau/40),d*sin(i*tau/40)])
    ring(path,-.219,y,dusk,mat.pebble)
 }
 // Variable cross sections for jacket seams, pleats, lapels and boots.
 // Height, half width, half depth, centre x, centre z.
 function cast(profiles,part=0,folds=.024,c=patina){
    const n=18,p=[],idx=[]
    for(let j=0;j<profiles.length;j++){
       const [h,w,d,x=0,z=0]=profiles[j]
       for(let i=0;i<=n;i++){
          const t=part+(tau-2*part)*i/n,r=1+folds*cos(t*10+j*.2)
          p.push(x+sin(t)*w*r,h,z+cos(t)*d*r)
          const q=j*(n+1)+i
          if(i&&j)idx.push(q-n-2,q-n-1,q,q,q-1,q-n-2)
       }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setIndex(idx);g.computeVertexNormals();k.add(g,c);g.dispose()
 }
 function portrait(x,y,z,angle,type){
    G(x,y,z,angle,()=>{
       link([0,-.22,-.044],[0,.033,0],.097)
       oval(0,.019,0,.157,.194,.154)
       oval(0,-.064,.055,.121,.115,.116)
       oval(0,-.138,.132,.062,.04,.047)
       oval(0,-.047,.161,.025,.059,.047)
       oval(0,-.073,.173,.042,.017,.029)
       oval(0,-.107,.161,.051,.008,.019,dipped)
       oval(0,-.116,.166,.044,.011,.017,patina)
       oval(0,.113,-.06,.17,.118,.152,metal)
       if(fine){
          oval(0,-.134,.149,.044,.016,.038,patina)
          oval(0,-.1,.168,.052,.008,.015,patina)
          for(let s of S){
             oval(s*.049,-.006,.155,.029,.012,.012,edge)
             oval(s*.065,-.092,.131,.041,.011,.008,dipped,-s*.859)
             oval(s*.131,.011,-.039,.026,.074,.104,dipped,s*.182)
          }
       }
       for(let s of S){
         oval(s*.143,-.03,.013,.024,.051,.031)
         oval(s*.062,-.018,.14,.039,.018,.022,dipped)
         oval(s*.063,.007,.137,.061,.021,.034,patina,s*.092)
         oval(s*.084,-.048,.119,.044,.038,.035)
         oval(s*.142,.064,-.017,.028,.074,.092,metal)
         if(type===16){
            oval(s*.129,-.069,.06,.021,.086,.032,metal)
            oval(s*.033,-.092,.177,.046,.024,.023,metal,-s*.244)
            oval(0,-.152,.133,.059,.052,.036,metal)
         }
       }
       if(fine)for(let j=0;j<14;j++){
          const t=j*.449
          oval(.122*sin(t),.12+.021*cos(t*3),.12*cos(t)-.032,.046,.066,.051,metal,t*.55)
       }
    })
 }
 function tailor(type){
    const admiral=type===14,seated=type===15
    const z=seated?-.104:0
    // Put coat shoulders, casting collars and cuffs in a common frame
    // relative to the waist. The seated figure has a different pelvic tilt.
    cast([[-.232,.299,.215,0,z],[.026,.264,.182,0,z],[.224,.285,.182,0,z],[.496,.362,.208,0,z],[.627,.328,.173,0,z],[.687,.153,.149,0,z],[.701,.108,.103,0,z]],0,.032)
    if(!seated)cast([[-.592,.386,.368,-.038,-.091],[-.345,.363,.283,-.023,-.066],[-.092,.308,.22,0,-.032],[.105,.269,.187]],.517,.085)
    else cast([[-.464,.432,.372,0,-.061],[-.233,.436,.398,0,-.065],[.034,.282,.247,0,-.114]],1.163,.102)
    for(let s of S){
       strip([[s*.104,.69,z+.117],[s*.222,.593,z+.145],[s*.177,.54,z+.198],[s*.22,.503,z+.192],[s*.046,.227,z+.193]],.025,dipped)
       strip([[s*.145,.667,z+.151],[s*.112,.483,z+.224],[s*.031,.239,z+.199]],.018,patina)
       if(admiral){
          oval(s*.319,.607,z,.153,.059,.167,metal)
          for(let j=0;j<5;j++)link([s*.432,.611,j*.039-.078],[s*.465,.52,j*.036-.071],.012,edge,5)
       }
    }
    if(admiral){
       cast([[-.045,.282,.201],[.029,.286,.199]],0,0,dipped)
       B(0,-.013,.21,.127,.083,.037,edge)
    }else{
       for(let s of S)oval(s*.053,.61,z+.19,.061,.039,.034,dipped,s*.47)
    }
    for(let i=0;i<5;i++)for(let s of (admiral?S:[0]))oval(s*(.089+i*.016),.072+i*.087,z+.193,.019,.019,.025,admiral?edge:dipped)
    if(fine)for(let s of S){
       strip([[.039*s,.208,z+.202],[.165*s,.442,z+.197],[.219*s,.56,z+.171]],.011,edge)
       if(!seated)strip([[s*.153,-.492,.195],[s*.154,-.221,.169],[s*.136,-.019,.171]],.01,dipped)
       if(admiral)for(let j=0;j<3;j++)link([s*.274,.162-.038*j,.097],[s*.169,.125-.05*j,.187],.009,edge)
    }
    portrait(0,.863,z+.047,admiral?-.193:seated?.321:-.132,type)
 }
 function sleeve(s,shoulder,elbow,hand,naval){
    oval(...shoulder,.146,.155,.144)
    link(shoulder,elbow,.133);oval(...elbow,.138,.134,.132)
    const at=t=>elbow.map((v,i)=>v+t*(hand[i]-v))
    link(elbow,at(.84),.108)
    link(at(.681),at(.859),.119,metal)
    if(naval)for(let j=0;j<3;j++)link(at(.681+j*.067),at(.707+j*.067),.12,edge)
    link(at(.864),hand,.074)
    oval(...hand,.071,.112,.072)
    oval(hand[0]-s*.054,hand[1]+.028,hand[2]+.036,.037,.048,.033)
    if(fine)for(let i=0;i<4;i++)oval(hand[0]-.039+i*.026,hand[1]-.047,hand[2]+.043,.015,.047,.026,metal)
 }
 function boot(x,y,z){
    oval(x,y+.107,z+.093,.106,.083,.229,dipped)
    oval(x,y+.053,z+.088,.111,.037,.242,metal)
    link([x,y+.112,z],[x,y+.23,z],.091,metal)
 }
 function upright(naval){
    const waist=naval?1.634:1.361
    for(let s of S){
       const x=s*(naval?.291:.174),z=s*(naval?.142:.21)
       boot(x,0,z)
       cast([[.144,.131,.144,x,z],[.255,.11,.122,x,z],[.303,.131,.124,x,z],[waist*.471,.142,.138,x*.856,z+.05],[waist*.568,.141,.156,x*.772,z+.058],[waist*.806,.161,.181,s*.169,z*.295],[waist-.102,.149,.149,s*.12,0]],0,.053)
    }
    G(0,waist,0,0,()=>{
       tailor(naval?14:16)
       if(naval){
          sleeve(-1,[-.334,.488,0],[-.453,.068,.046],[-.474,-.365,.173],true)
          sleeve(1,[.343,.482,0],[.491,.035,.134],[.421,-.267,.303],true)
          // Collapsed spyglass and dress sword
          link([.41,-.017,.322],[.52,-.69,.432],.052,dipped)
          link([.41,-.016,.319],[.431,-.142,.344],.064,edge)
          link([-.382,.004,.263],[-.612,-waist+.071,-.334],.036,dipped)
          link([-.513,-.314,.261],[-.296,-.314,.151],.029,edge)
       }else{
          sleeve(-1,[-.336,.478,0],[-.536,.146,.098],[-.794,.023,.53],false)
          sleeve(1,[.336,.467,0],[.515,.164,-.103],[.297,.038,-.166],false)
          link([-.809,.036,.536],[-.838,.048,.657],.026,patina)
       }
    })
 }
 function seated(){
    for(let s of S){
       const x=s*.444
       for(let z of [-.429,.388]){
          column(x,z,.075,.021,.853,dipped)
          oval(x,.109,z,.101,.087,.102)
          oval(x,.618,z,.092,.109,.096)
       }
       B(x,1.081,-.087,.178,.097,.929,metal)
       oval(x,1.076,.361,.104,.096,.119)
       column(x,.266,.061,.689,1.044,patina)
       link([x,.789,-.442],[x,1.873,-.628],.069)
       oval(x,1.925,-.637,.087,.116,.093)
       for(let i=0;i<3;i++)G(s*.197,.103+.139*i,.016,s*i*.188,()=>{
          B(0,0,0,.349,.119,.546,metal)
          B(0,.009,.272,.338,.073,.021,patina)
       })
    }
    B(0,.748,-.085,1.013,.17,1.041,metal)
    B(0,1.298,-.534,.821,1.178,.15,patina,0,-.17)
    oval(0,1.827,-.592,.451,.19,.106,metal)
    B(0,1.847,-.625,.945,.113,.139,patina)
    // Crossed knee and the lower leg planted on the plinth.
    boot(.172,0,.694)
    link([.148,.884,-.079],[.158,.751,.672],.172)
    oval(.153,.74,.677,.173,.166,.177)
    link([.16,.736,.681],[.172,.193,.694],.132)
    link([-.176,.873,-.107],[.132,1.031,.563],.177)
    oval(.128,1.028,.577,.174,.181,.166)
    link([.139,1.03,.577],[.401,.474,.934],.125)
    boot(.403,.282,.946)
    G(0,1.149,0,0,()=>tailor(15))
    sleeve(1,[.326,1.634,-.133],[.489,1.203,-.141],[.426,1.199,.349])
    sleeve(-1,[-.332,1.62,-.141],[-.479,1.226,-.092],[-.366,1.132,.416])
    B(.358,1.219,.486,.376,.036,.493,edge,-.27,-.26)
    link([-.453,1.074,.505],[-.292,1.48,.282],.012,edge)
 }
 function farragut(){
    // 17'6" × 9'6" exedra, a 9 ft central pier and a 9 ft figure.
    pad(2.994,2.319,.029)
    // Continuous swept bench with returned stone ends. Use the same
    // parabolic section as the collision test at the end of this file.
    const curve=x=>.218*x*x
    const sweep=(a,b,y,Y,back,front,c)=>{
       let n=near?16:6
       for(let i=0;i<n;i++){
          const x=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n,z=curve(x)+front,v=curve(u)+front,d=z+back-front,g=v+back-front
          face([x,y,z],[u,y,v],[u,Y,v],[x,Y,z],c)
          face([x,y,d],[x,Y,d],[u,Y,g],[u,y,g],c)
          face([x,Y,z],[u,Y,v],[u,Y,g],[x,Y,d],c)
          if(!i)face([x,y,d],[x,y,z],[x,Y,z],[x,Y,d],c)
          if(i===n-1)face([u,y,v],[u,y,g],[u,Y,g],[u,Y,v],c)
       }
    }
    for(let side of S){
       G(0,0,0,0,()=>{
          const a=side<0?-2.63:.621,b=side<0?-.621:2.63
          sweep(a,b,-.196,1.591,-.926,-.13,dusk)
          sweep(a,b,.034,.417,-.19,.315,dusk)
          sweep(a-.03,b+.03,.415,.556,-.139,.455,chalk)
          sweep(a-.035,b+.035,1.584,1.708,-.997,-.064,dusk)
          if(!near)return
          sweep(a,b,1.494,1.557,-.145,-.104,gray)
          sweep(a,b,.55,.613,-.148,-.086,slate)
          // The inscription turns with the bench. Slice it into short
          // strips for a fixed stand-off from the granite.
          const x0=side<0?-2.37:.912
          for(let j=0;j<12;j++){
             const x=x0+j*.121,u=x+.121,z=curve(x)-.105,v=curve(u)-.105
             const g=flat.clone(),uv=g.attributes.uv
             for(let t=0;t<4;t++)uv.setXY(t,(side<0?0:.5)+.003+.494*(j+uv.getX(t))/12,.003+uv.getY(t)*.494)
             pose.makeRotationY(atan2(z-v,.121));pose.scale(vec.set(hypot(.121,z-v),.778,1)).setPosition((x+u)*.5,1.065,(z+v)*.5)
             k.add(g,mat.letters,pose);g.dispose()
          }
          // End return with a dolphin, swept dorsal fin and wave scroll.
          G(2.64*side,0,1.023,side*PI/2,()=>{
             oval(0,1.058,0,.313,.123,.048,slate,.32)
             oval(-.22,.967,.006,.117,.108,.061,slate)
             oval(-.293,.927,.021,.11,.033,.062,gray,.26)
             oval(-.237,1,.073,.018,.018,.011,black)
             for(let t of S)oval(.276,1.155+t*.052,0,.048,.119,.052,slate,t*.581)
             for(let j=0;j<12;j++)oval(-.29+j*.052,.754+sin(j*.94)*.028,.011,.045,.032,.016,gray)
          })
       })
    }
    mould([[-.18,1.924,1.788],[.153,1.924,1.788],[.194,1.839,1.729],[.364,1.801,1.706],[.427,1.654,1.588],[1.64,1.653,1.591],[1.665,1.698,1.615],[1.791,1.787,1.691],[1.851,1.652,1.565],[2.479,1.652,1.565],[2.571,1.824,1.722],[2.66,1.827,1.722],[2.718,1.545,1.479]],dusk)
    B(0,2.749,0,1.27,.085,1.159,metal)
    if(!near){B(0,4.127,0,.701,2.703,.425,bronze);return}
    label(0,0,2.332,.791,1.358,.158);label(1,0,2.084,.792,1.429,.224)
    // Low relief of the allegories on the pier, over rolling water.
    for(let s of S){
       G(.371*s,0,.788,0,()=>{
          oval(.068*s,1.487,.003,.105,.137,.051,dusk)
          oval(.062*s,1.413,.047,.068,.102,.051,dusk)
          oval(.031*s,1.434,.087,.03,.023,.026,dusk)
          for(let j=0;j<5;j++)oval((.142+.018*sin(j*2))*s,1.495-j*.052,.039,.042,.063,.034,dusk)
          strip([[.103*s,1.342,.042],[.003*s,1.179,.081],[-.028*s,.967,.104]],.022,gray)
          oval(.079*s,1.156,.024,.14,.235,.049,dusk,-s*.226)
          oval(-.067*s,.92,.036,.283,.097,.048,dusk,s*.177)
          strip([[.175*s,1.294,.042],[.282*s,1.035,.044],[.212*s,.955,.051]],.036,dusk)
          strip([[-.027*s,1.302,.039],[-.133*s,1.13,.052],[-.188*s,1.236,.047]],.032,dusk)
          for(let j=0;j<6;j++)link([s*(-.264+.067*j),.918,.043],[s*(-.165+.081*j),.583,.057],.042,dusk)
       })
    }
    for(let j=0;j<3;j++)for(let i=0;i<22;i++){
       const at=u=>[u*.067-.735,.423+.054*j+.031*sin(u*.84+j*.87),.824]
       link(at(i),at(i+1),.024,gray,5)
    }
    G(0,2.783,0,0,()=>upright(true))
    // Pebble floor and the little sculpted crab at the visitor's feet.
    G(0,.052,1.63,.22,()=>{
       oval(0,.019,0,.137,.043,.098,metal)
       for(let s of S){
          for(let j=0;j<4;j++)strip([[s*.081,0,j*.042-.072],[s*.184,.016,j*.058-.103],[s*.209,-.004,j*.066-.131]],.009,metal,5)
          strip([[s*.091,0,.053],[s*.154,.023,.104],[s*.116,.032,.147]],.014,metal)
          oval(s*.107,.041,.146,.026,.024,.046,metal)
       }
    })
 }
 function monument(x,z,a,name){
   G(x,drop(x,z),z,a,()=>{
      if(name===14){farragut();return}
      const sit=name===15,H=sit?3.106:2.425,w=sit?2.183:2.065,d=sit?3.062:2.099,c=sit?arno:dusk
      const u=sit?1.457:1.351,v=sit?2.264:1.373
      mould([[-.225,w,d],[.212,w,d],[.264,w-.082,d-.077],[.268,w-.251,d-.244],[.465,w-.251,d-.244],[.532,w-.326,d-.317]],chalk)
      mould([[.531,w-.415,d-.419],[.638,w-.415,d-.419],[.71,u+.092,v+.091],[.806,u+.082,v+.085],[.874,u,v],[H-.528,u,v],[H-.464,u+.159,v+.166],[H-.356,u+.159,v+.166],[H-.284,u+.303,v+.292],[H-.161,u+.303,v+.292],[H-.112,u+.166,v+.175],[H-.064,u+.081,v+.076]],c)
      B(0,H-.025,0,u-.094,.088,v-.12,metal)
      if(!near){B(0,H+1.171,0,.71,2.283,.516,bronze);return}
      if(sit){
         label(2,0,1.694,v*.5+.009,1.201,.254)
         label(15,0,1.931,v*.5+.009,1.052,.115)
         G(0,H+.017,-.128,0,seated)
      }else{
         label(3,0,1.52,v*.5+.008,1.14,.173)
         label(4,0,1.344,v*.5+.008,1.141,.095)
         G(0,H+.015,0,0,()=>upright(false))
      }
   })
 }
 function trophy(x,y,z,s=1){
   // Shield with crossed swords and a raised diagonal on the corner pier.
   G(x,y,z,0,()=>{
      for(let t of S){
         link([-.218*s*t,-.228*s,0],[.226*s*t,.243*s,0],s*.017,metal)
         link([-.199*s*t,-.086*s,0],[-.09*s*t,-.188*s,0],s*.018,bronzed)
      }
      oval(0,-.024*s,.027*s,.153*s,.177*s,.043*s,metal)
      B(0,.044*s,.046*s,.314*s,.162*s,.049*s,metal)
      B(0,.012*s,.076*s,.292*s,.051*s,.022*s,edge,0,0,.629)
   })
 }
 function horse(){
    // Shallow bronze panel on the south face. Two planes of legs and the
    // reins carry the outline of the horse out from the casting.
    G(0,2.214,1.829,0,()=>{
       B(0,0,0,2.611,1.837,.162,dipped)
       for(let s of S){
          B(1.232*s,0,.094,.056,1.723,.049,metal)
          B(0,.847*s,.097,2.51,.049,.046,metal)
       }
       oval(-.125,-.104,.104,.628,.227,.109,patina,.03)
       oval(-.641,-.114,.105,.222,.242,.084,patina)
       oval(.427,-.061,.098,.234,.259,.132,patina)
       oval(.592,.142,.114,.148,.348,.108,patina,-.504)
       oval(.796,.259,.146,.185,.109,.081,patina,-.713)
       oval(.935,.152,.146,.088,.066,.064,patina,-.64)
       oval(.807,.278,.226,.018,.019,.014,edge)
       for(let s of S){
          oval(.682+s*.04,.408,.121,.033,.097,.022,metal,.356*s)
          const x=s*.136,z=.139+s*.029
          strip([[-.652+x*.512,-.115,z],[-.486+x,-.336,z],[-.603+x,-.455,z],[-.687+x,-.69,z]],.042,patina,6)
          const k=s<0?0:.193
          strip([[.417+x,-.141,z],[.481+x,-.379+k,z],[.449+x+k,-.661+k,z]],.039,patina,6)
          oval(-.666+x,-.688,z,.066,.042,.04,metal)
          oval(.501+x+k,-.673+k,z,.071,.038,.045,metal)
       }
       for(let j=0;j<4;j++)strip([[-.659,.006,.101],[-.921,.01-j*.026,.122],[-1.094,-.298+j*.049,.107],[-1.025,-.402+j*.048,.098]],.022,patina,5)
       B(-.131,.057,.162,.563,.174,.133,metal,0,0,.039)
       oval(-.121,.31,.12,.147,.254,.104,patina,-.071)
       if(fine){
          oval(-.026,.608,.136,.038,.021,.019,metal)
          strip([[-.122,.366,.226],[-.06,.296,.239],[-.09,.193,.244]],.014,edge)
          for(let j=0;j<9;j++)oval(.642-j*.027,.344-j*.034,.151,.061,.034,.029,metal,.452)
          for(let j=0;j<7;j++)oval(.039,.361-j*.038,.19,.013,.013,.013,edge)
          strip([[-.839,-.721,.11],[-.319,-.731,.126],[.197,-.716,.126],[.859,-.727,.111]],.026,metal)
          strip([[.583,.262,.186],[.769,.141,.218],[.863,.081,.225]],.018,metal)
          strip([[.842,.248,.218],[.896,.119,.231],[.981,.104,.213]],.016,metal)
       }
       oval(-.111,.604,.123,.085,.101,.069,patina)
       oval(-.117,.671,.119,.166,.029,.082,edge)
       strip([[-.128,.123,.196],[.112,-.018,.25],[.016,-.307,.226],[.118,-.306,.23]],.047,metal)
       strip([[-.103,.431,.178],[.016,.273,.192],[.271,.283,.206]],.042,patina)
       strip([[.27,.283,.195],[.528,.146,.196],[.913,.155,.218]],.013,bronzed)
       link([-.256,.131,.191],[-.619,-.201,.254],.019,edge)
    })
 }
 function worth(){
   G(-48.3,drop(-48.3,-188.4),-188.4,.19,()=>{
      const plinth=[[ -.183,5.423],[.239,5.423],[.284,5.268],[.292,4.531],[.554,4.531],[.573,3.994],[1.067,3.994],[1.247,3.567],[3.375,3.567],[3.414,3.971],[3.667,3.971],[3.731,3.826],[3.96,2.969],[4.457,2.969],[4.659,2.516]]
      mould(plinth,chalk,.04)
      mould([[4.653,2.516],[14.11,1.375],[15.548,.001]],chalk,.005)
      if(far)return
      if(near){
         B(0,-.127,0,9.411,.327,9.411,mat.pebble)
         for(let s of S)for(let d of S)G(s*4.667,0,d*4.667,0,()=>{
            mould([[-.197,.779],[.223,.779],[.334,.652],[1.465,.652],[1.496,.765],[1.662,.765],[1.731,.619],[1.837,.64],[1.978,.087]],chalk,.043)
            for(let a of [d>0?0:PI,s*PI*.5])G(0,0,0,a,()=>trophy(0,.996,.349))
         })
         horse()
         // Carved trophy and flanking flagstaffs above the relief.
         for(let s of S){
            link([s*.751,4.847,1.255],[-s*.623,6.238,1.178],.073,metal,8)
            link([-s*.532,6.113,1.19],[-s*.627,6.247,1.175],.103,patina,9)
            link([s*.203,4.742,1.269],[s*.871,6.554,1.145],.025,dipped)
            oval(s*.876,6.568,1.139,.067,.091,.067,metal)
            for(let i=0;i<5;i++)oval(s*(.79-i*.044),6.144-i*.105,1.169,.248,.118,.037,patina,s*.691)
         }
         trophy(0,5.434,1.322,2.35)
      }
      for(let j=0;j<4;j++)G(0,0,0,j*PI*.5,()=>{
         B(0,.119,4.673,9.429,.254,.374,dusk)
         B(0,.419,4.672,9.423,.089,.114,iron)
         B(0,1.224,4.672,9.424,.077,.129,iron)
         if(!near)return
         label(j===1?6:5,0,4.192,1.496,2.459,.366)
         if(j){
            label(j===3?13:j===1?6:12,0,2.264,1.797,2.952,.293)
            label(j===3?14:11,0,1.853,1.796,2.51,.219)
         }
         // Continuous cut belt with battle sites on each elevation.
         B(0,7.053,1.129,2.219,.313,.071,chalk)
         B(0,6.87,1.14,2.268,.067,.103,gray)
         B(0,7.227,1.118,2.255,.067,.09,chalk)
         label(7+j,0,7.055,1.171,1.934,.233)
         for(let i=-18;i<=18;i++){
            let x=i*.23
            B(x,.836,4.677,.042,1.213,.052,iron)
            B(x,1.309,4.677,.161,.034,.073,iron)
            if(fine){
               R(x,1.317,4.677,x,1.53,4.677,.034,iron,5)
               R(x,1.505,4.677,x,1.567,4.677,.051,iron,6)
            }else B(x,1.469,4.677,.056,.175,.056,iron)
            if(fine){
               B(x+.048,1.42,4.693,.213,.022,.037,iron,0,0,-1.13)
               B(x,.96,4.706,.018,.477,.015,0x667064)
               B(x,.462,4.673,.101,.068,.079,black)
            }
         }
      })
   })
 }
 return {monument,worth}
}
// The ironwork and corner piers occupy a rotated square, not just the
// obelisk plinth. Leave room to step into the bay of the Farragut seat.
window.MadisonMonuments.block=function(x,z){
 const {abs,max,sin,cos}=Math
 if(z< -248||z> -65||x< -56||x>109)return false
 function local(cx,cz,a){
    const u=x-cx,v=z-cz
    return [abs(u*cos(a)-v*sin(a)),u*sin(a)+v*cos(a)]
 }
 if(x< -40&&z< -178){
   const [u,v]=local(-48.3,-188.4,.19),Z=abs(v)
   return max(u,Z)<4.819||u>4.18&&Z>4.18&&max(u,Z)<5.107
 }
 if(z< -233){
    const [u,v]=local(48.65,-238.4,.01)
    if(u<.939&&v> -1.062&&v<.916)return true
    const h=.218*u*u
    return u<2.791&&v>h-1.053&&v<h+.542
 }
 if(x<36&&z> -84){
    const [u,v]=local(33,-80,-.821)
    return u<1.15&&abs(v)<1.562
 }
 if(x>100&&z> -74){
    const [u,v]=local(104,-70,.87)
    return u<1.125&&abs(v)<1.137
 }
 return false
}
