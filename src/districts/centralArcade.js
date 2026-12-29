// Vanderbilt Avenue at East 42nd Street, Grand Central Terminal.
// South-west marquee, Vanderbilt Eagle and the southern Shuttle Passage.
// City frame and side elevations are shared with districts/central.js.
;(()=>{
 const pi=Math.PI,tau=2*pi,{sin,cos,sqrt,abs,hypot}=Math
 const side=[-1,1],cx=-38.4,cz=52.69,rad=4.591,west=-38.084
 function walls(rect){
   return [rect(-22.961,49.1,25.978,16.603),rect(-41.654,45.011,2.72,9.752)]
 }
 function walk(x,z){
   if(x< -35.327&&x> -40.31&&z>20.66&&z<49.62)return .075
   if(x< -34.77&&x> -43.05&&z>=49.62&&z<57.44)return .054
   if(x< -42.918&&x> -49.21&&z>=40.488&&z<57.45)return .034
   if(x> -49.21&&x<43.05&&z>=57.41&&z<61.85)return .034
 }
 function block(x,z,y){
   if(x> -34.64||x< -43.39||z>58.41||z<20.34)return
   // Upper landing, passage, lobby and three bronze doorway chords.
   if(z<49.67){
     if(x< -43.13)return
     return x< -39.396||x> -36.764
   }
   const a=x-cx,b=z-cz
   if(b<0)return x< -42.732||x> -35.32
   if(a>0)return z<57.61&&(z>56.992||x> -35.319)
   const r=hypot(a,b)
   if(r<3.332||r>4.928)return false
   return r>4.141&&abs(a+b)*Math.SQRT1_2>.857||r<=4.141&&abs(a+b)*Math.SQRT1_2>.857&&abs(a+b)<2.23
 }
 function build(k,b,A){
   const {T,group,box,rod,plane}=k,phase=k.phases||(f=>f()),cache=k.shared.gctArcade||={}
   const {mat,stone,granite,cream,pale,shadow,iron}=A
   const jade=0x485048,deep=0x272821,buck=0x746345,copper=0x9e7841,brass=0xd5ad68,gilt=0xeecc83
   const oak=0x5f321c,wood=0x844922,ivory=0xcfbca2
   const bronze=cache.bronze ||= new T.MeshStandardMaterial({vertexColors:true,roughness:.51,metalness:.19})
   if(!bronze.userData.trimReady){
     const inv=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,k.height?.(b.x,b.z)||0,b.z).invert()
     bronze.userData.trimReady=true
     bronze.customProgramCacheKey=()=> 'gct-marquee'
     bronze.onBeforeCompile=q=>{
       q.uniforms.gcMarquee={value:inv}
       q.vertexShader='uniform mat4 gcMarquee; varying vec3 gcMetal;\n'+q.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         gcMetal=(gcMarquee*modelMatrix*vec4(position,1.)).xyz;
       `)
       q.fragmentShader='varying vec3 gcMetal;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
         {
         vec2 ext=max(vec2(-38.4-gcMetal.x,gcMetal.z-52.69),vec2(.0));
         float d=length(ext),r=gcMetal.y;
         float lamps=min(abs(d-5.922),abs(d-7.553));
         float gcMarqueeIntensity=1./(1.+lamps*lamps*3.1+(r-4.414)*(r-4.414)*4.6);
         float soffit=smoothstep(3.1,4.652,r)*(1.-smoothstep(4.7,5.144,r));
         float cantilever=1.-.174*smoothstep(.0,.63,4.69-r)*(1.-smoothstep(4.69,6.,d));
         vec3 V=normalize(vViewPosition);
         float gloss=pow(1.-clamp(dot(V,normal),0.,1.),2.8);
         vec3 N=inverseTransformDirection(normal,viewMatrix);
         vec3 awning=vec3(.45,.291,.122)*gcMarqueeIntensity*(.84-.47*N.y);
         vec3 aperture=vec3(.158,.084,.048)*(1.-smoothstep(4.91,5.7,d))*(1.-smoothstep(4.46,5.891,r));
         float grime=fract(sin(dot(floor(gcMetal.xz*53.+gcMetal.y*37.),vec2(12.319,37.813)))*18271.);
         float grain=1.-(.084-.085*grime)*(1.-smoothstep(.09,.38,length(fwidth(gcMetal))));
         outgoingLight=(outgoingLight+diffuseColor.rgb*(aperture+awning+vec3(.095,.077,.048)*soffit))*grain*cantilever;
         outgoingLight+=vec3(1.,.677,.342)*gloss*(.017+.036*soffit)*(.554+.36*grime);
         outgoingLight+=vec3(.055,.046,.034)*gcMarqueeIntensity*smoothstep(.054,.194,length(diffuseColor.rgb));
         }
         #include <opaque_fragment>
       `)
     }
   }
   const lamp=cache.lamp ||= new T.MeshBasicMaterial({color:new T.Color(5.84,3.817,1.772)})
   lamp.userData.noShadow=true
   const glass=cache.glass ||= new T.MeshStandardMaterial({color:0x644526,roughness:.29,metalness:.21,emissive:0x482917})
   const globe=new T.SphereGeometry(1,6,4),cube=new T.BoxGeometry(),pin=new T.CylinderGeometry(1,1,1,5)
   const colour=new T.Color(),M=new T.Matrix4(),V=new T.Vector3(),W=new T.Vector3(),e=new T.Euler(),q=new T.Quaternion()
   const up=new T.Vector3(0,1,0)
   function shaft(x,y,z,X,Y,Z,r,c,m=bronze){
     const len=hypot(X-x,Y-y,Z-z)
     if(len<.0001)return
     const a=new T.Euler().setFromQuaternion(q.setFromUnitVectors(up,V.set(X-x,Y-y,Z-z).normalize()),"YXZ")
     add(pin,c,m,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,a.y,a.x,a.z)
   }
   function add(g,c,m=bronze,x=0,y=0,z=0,w=1,h=1,d=1,ry=0,rx=0,rz=0){
     if(m.vertexColors){
       const palette=g.userData.tints??=new Map()
       let attr=palette.get(c)
       if(!attr){
         const a=new Float32Array(3*g.attributes.position.count);colour.setHex(c)
         for(let i=0;i<a.length;i+=3)colour.toArray(a,i)
         palette.set(c,attr=new T.BufferAttribute(a,3))
       }
       g.setAttribute('color',attr)
     }
     M.compose(V.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),W.set(w,h,d))
     k.add(g,m,M)
   }
   function ball(x,y,z,w,h,d,col,m=bronze,ry=0,rx=0,rz=0){add(globe,col,m,x,y,z,w,h,d,ry,rx,rz)}
   function bar(x,y,z,w,h,d,col,ry=0,rx=0,rz=0){add(cube,col,bronze,x,y,z,w,h,d,ry,rx,rz)}
   function shape(p,idx,c,m=bronze,uv){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(idx);g.computeVertexNormals()
     add(g,c,m)
   }
   // Segmented brass fascias meet at mitred joints. Independent vertex
   // strips keep each rolled bead sharp against its adjacent shadow line.
   function arc(r0,r1,y,h,c,m=bronze,n=24,a0=-pi/2,a1=0){
     const p=[],idx=[],uv=[]
     for(let j=0;j<=n;j++){
       const a=a0+j*(a1-a0)/n,s=sin(a),t=cos(a)
       const u=y+h*.5,v=y-h*.5
       const row=[[r0,u],[r1,u],[r1,u],[r1,v],[r1,v],[r0,v],[r0,v],[r0,u]]
       for(let l=0;l<8;l++){
         const [r,Y]=row[l]
         p.push(cx+r*s,Y,cz+r*t)
         uv.push(r*(a-a0),(l%2)*(l%4<2?r1-r0:h))
       }
       if(j)for(let l=0;l<8;l+=2){
         const i=j*8+l;idx.push(i-8,i-7,i,i,i-7,i+1)
       }
     }
     shape(p,idx,c,m,uv)
   }
   function at(a,r,fn){
     group(cx+r*sin(a),0,cz+r*cos(a),a,fn)
   }
   function arcFrame(r,y,h,w,c,e=0){
     arc(r-w/2,r+w/2,y,h,c,bronze,24)
     if(!e)return
     for(const [x,z,a,l] of [[cx,cz+r,0,3.644],[cx-r,cz,-pi/2,3.124]]){
       group(x,0,z,a,()=>bar((a?-1:1)*l*.5,y,0,l,h,w,c))
     }
   }
   function surface(){
     if(!cache.footway){
       const material=cache.footway=new T.MeshStandardMaterial({color:0x9b968e,roughness:.912})
       material.customProgramCacheKey=()=> 'gct-corner-paving'
       material.onBeforeCompile=q=>{
         q.vertexShader='varying vec2 gcCorner;\n'+q.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           vec2 world=(modelMatrix*vec4(position,1.)).xz-vec2(-83.562859,-3912.324789);
           gcCorner=mat2(.998032074,.06270541,-.06270541,.998032074)*world;
         `)
         q.fragmentShader=`
           varying vec2 gcCorner;
           float pavingRandom(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.107,.103,.091));q+=dot(q,q.yzx+59.3);return fract((q.x+q.y)*q.z);}
           float pavingNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
             return mix(mix(pavingRandom(i),pavingRandom(i+vec2(1,0)),f.x),mix(pavingRandom(i+vec2(0,1)),pavingRandom(i+vec2(1)),f.x),f.y);}
         `+q.fragmentShader.replace('#include <map_fragment>',`
           vec2 u=gcCorner;
           vec2 stone=(u-vec2(0.,57.385))/vec2(1.641,1.482);
           float dapple=pavingNoise(u*3.47),sand=pavingNoise(u*189.);
            float soot=pavingNoise(u*.724)*.64+pavingNoise(u*6.631)*.36;
            float abrade=pavingNoise(u*17.77);
           vec2 joints=abs(fract(stone+.5)-.5);
           float distanceToJoint=min(joints.x,joints.y);
           float aa=length(fwidth(stone));
           float gap=1.-smoothstep(.001,.006+aa*.52,distanceToJoint);
            float jointAge=(1.-smoothstep(.001,.019+.026*abrade+aa*.63,distanceToJoint))*.21;
            float seam=(1.-smoothstep(.007,.017+aa*.367,abs(u.y-61.721)))*.67;
           float age=.624+.184*pavingRandom(floor(stone))+.144*dapple+.39*(sand-.5)+.215*soot+.132*(abrade-.5);
           age*=1.-.75*gap*.023/(aa+.023)-jointAge*.072/(aa+.072);
            float ash=1.-smoothstep(.091,.415,soot);
            float strip=1.-smoothstep(.019,.44+soot*.11,abs(u.y-61.843));
            float curb=1.-smoothstep(.135,1.371,abs(u.y-57.512));
            age*=1.-.234*ash-.173*strip-.052*curb-.066*curb*abrade-.42*seam;
            float tooth=abs(fract((u.x+.044)*.6094)-.5);
            float groove=1.-smoothstep(.017,.04,abs(u.y-61.59));
            float drain=(1.-smoothstep(.0,.014+aa,abs(u.y-61.596)))*step(.013,tooth);
            age*=1.-.36*groove-.38*drain;
            vec2 local=u-vec2(-38.4,52.69);
            float lip=abs(length(vec2(max(0.,-local.x),max(0.,local.y)))-4.594);
            float under=smoothstep(4.01,4.69,length(local))*(1.-smoothstep(4.63,5.42,length(local)));
            float shelter=1.-smoothstep(.003,.014+aa,lip);
            age*=1.-.276*under-.49*shelter;
           float street=1.-smoothstep(.013,.021+aa,abs(u.y-61.335));
           float east=1.-smoothstep(.013,.019+aa,abs(u.x+43.823));
           float nearWall=min(abs(u.x+43.),max(0.,u.y-57.52));
           if(u.x< -42.8)nearWall=length(max(vec2(-43.-u.x,u.y-57.2),vec2(0.)));
           float sill=1.-smoothstep(.09,.763,nearWall);
           float marquee=1.-smoothstep(4.,9.,length(u-vec2(-38.4,52.69)));
           vec2 grind=u*12.734;float chip=pavingRandom(floor(grind));
           float mark=(1.-smoothstep(.021,.217,length(fract(grind)-.5)))*step(.989,chip);
            // Scattered dark gum marks and traffic patterns around the awnings.
            float exposed=step(57.655,u.y)*smoothstep(8.856,10.19,abs(u.x));
            float runoff=1.-smoothstep(.0,.155,abs(u.y-59.045+.087*(dapple-.5)));
            age*=1.-exposed*runoff*(.235+.091*abrade);
            age*=1.-.069*exposed*pavingNoise(u*vec2(21.4,1.77));
           age*=1.-.397*street-.252*east-.315*sill-.584*mark;
           diffuseColor.rgb*=age*(1.-.23*marquee)*mix(vec3(.85,.817,.792),vec3(1.),.7*dapple+.22);
         `)
       }
     }
     // The surveyed elevated roadway projects through the walking apron.
     // Keep the actual 42nd Street carriageway outside the granite kerb.
     const m=cache.footway
     box(-46.09,-.122,48.948,6.255,.311,16.928,m)
     box(-3.08,-.122,59.632,92.272,.311,4.434,m)
     box(37.922,-.111,56.99,10.297,.269,.851,m)
     box(-26.244,-.1,57.262,32.449,.236,.296,m)
     box(-40.682,-.109,54.971,4.56,.284,4.88,m)
     box(-2.966,-.054,61.764,92.111,.157,.185,0x878381)
     // Bordered iron access plates sit inside the entrance granite.
     for(const x of [-42.764,-24.362,8.455,29.663]){
       bar(x,.036,60.904,1.049,.012,.679,0x373731)
       bar(x,.043,60.904,.972,.011,.612,0x4f4c43)
       for(let s of [-1,1]){
         bar(x+s*.351,.049,60.904,.097,.007,.038,deep)
         for(let t of [-1,1])bar(x+s*.433,.049,60.904+t*.245,.027,.009,.027,copper)
       }
       if(!k.eco)for(let i=-5;i<=5;i++)bar(x+i*.07,.049,60.904,.01,.009,.388,0x625d55)
     }
     for(const x of [-36.224,-19.589,11.524,33.146]){
       bar(x,.036,60.66,.716,.012,.286,0x524a40)
       for(let i=-5;i<=5;i++)bar(x+i*.055,.044,60.66,.021,.008,.217,deep)
     }
   }
   function doors(){
     // The two side chords face 42nd St and Vanderbilt Ave respectively.
     // The centre pair opens inward under the back of the marquee.
     const bronzePlate=mat('eaglePlate',512,512,(c,w,h)=>{
       c.fillStyle='#403727';c.fillRect(0,0,w,h)
       c.strokeStyle='#cbab72';c.lineWidth=4;c.strokeRect(9,9,494,494)
       c.lineWidth=1;c.strokeRect(16,16,480,480)
       c.fillStyle='#bda267';c.textAlign='center'
       const lines=['THE','VANDERBILT','EAGLE','•','Of the cast iron eagles that once','adorned Grand Central Station,','this eagle has returned to stand','above the Vanderbilt Avenue entrance','to Grand Central Terminal.','•','GRAND CENTRAL TERMINAL']
       for(let [i,s]of lines.entries()){
         c.font=i<3?'bold 46px Times New Roman':'24px Georgia'
         c.fillText(s,256,i<3?76+51*i:232+(i-3)*32,444)
       }
     },{roughness:.48,metalness:.21})
     const pane=cache.pane ||= new T.MeshStandardMaterial({color:0xc7bd98,roughness:.19,metalness:.04,transparent:true,opacity:.155,depthWrite:false})
     pane.userData.noShadow=true
     function leaf(width){
       const w=width-.009
       for(const s of side)bar(s*(w/2-.077),1.459,0,.154,2.752,.123,wood)
       bar(0,2.751,0,w-.27,.171,.127,wood)
       bar(0,.332,0,w-.29,.487,.123,oak)
       bar(0,1.603,0,w-.29,.061,.119,oak)
       box(0,1.612,0,w-.28,2.114,.013,pane)
       for(const s of side){
         bar(0,.349,s*.067,w-.037,.494,.018,buck)
         bar(0,.529,s*.077,w-.041,.026,.011,brass)
         bar(w*.358,1.198,s*.066,.104,.691,.016,copper)
         shaft(w*.358,1.023,s*.134,w*.358,1.424,s*.134,.022,gilt)
         for(const y of [1.023,1.424])bar(w*.358,y,s*.103,.033,.044,.061,brass)
       }
     }
     for(let j=0;j<3;j++){
       const a=(j+.5)*pi/6-pi/2,door=j===1
       at(a,rad*cos(pi/12),()=>{
         const w=2*rad*sin(pi/12)
         for(const s of side){
           const d=w/2-.199
           group(s*(door? d:d*.5),0,door?-.46:0,door?-s*1.53:(s>0?pi:0),()=>leaf(d))
           bar(s*(w*.5-.122),1.438,-.054,.225,2.917,.383,jade)
           bar(s*(w*.5-.138),1.436,.142,.099,2.879,.051,buck)
           bar(s*(w*.5-.16),.243,.138,.175,.379,.065,deep)
           bar(s*(w*.5-.149),2.879,.144,.198,.043,.079,copper)
           bar(s*(w*.5-.108),3.186,0,.24,.595,.316,deep)
         }
         bar(0,2.931,0,w,.153,.29,oak)
         bar(0,2.998,.141,w,.042,.041,buck)
         bar(0,3.348,-.081,w-.347,.767,.177,0x2d251d)
         for(const s of side)bar(s*.379,3.392,.054,.092,.795,.194,oak)
         bar(0,4.266,-.048,w,.906,.169,jade)
         for(let t=-5;t<=5;t++){
           const x=t*w/11,y=3.456+.332*sqrt(Math.max(0,1-(2*x/w)**2))
           bar(x,(y+3.918)/2,.045,w/11+.005,3.934-y,.22,jade)
           if(t%2===0)bar(x,4.113,.154,.028,.548,.036,buck)
         }
         for(let l=0;l<12;l++){
           const x=-cos(l*pi/12)*w*.484,X=-cos((l+1)*pi/12)*w*.484
           const y=3.437+.344*sin(l*pi/12),Y=3.437+.344*sin((l+1)*pi/12)
           bar((x+X)*.5,(y+Y)*.5,.14,hypot(x-X,y-Y)+.012,.111,.083,buck,0,0,Math.atan2(Y-y,X-x))
         }
       })
     }
     for(let i=0;i<4;i++){
       at((i-3)*pi/6,rad,()=>{
         bar(0,2.288,0,.235,4.529,.491,jade)
         bar(0,2.952,.241,.292,.18,.085,buck)
         bar(0,.32,.226,.269,.517,.119,deep)
         bar(0,.612,.232,.284,.073,.118,buck)
         bar(0,1.782,.259,.07,2.606,.085,buck)
         for(let t=0;t<4;t++){
           bar(0,3.216+.323*t,.223+.101*t,.192+.033*t,.235,.12+.172*t,jade)
           bar(0,3.354+.323*t,.334+.159*t,.218+.035*t,.053,.088,buck)
         }
       })
     }
     for(const [x,z,a,l] of [[cx+1.817,cz+rad,0,3.634],[cx-rad,cz-1.533,-pi/2,3.066]]){
       group(x,0,z,a,()=>{
         box(0,2.457,-.213,l,4.987,.417,stone)
         bar(0,1.579,.018,l-.346,2.936,.061,jade)
         bar(0,1.521,.06,l-.486,2.69,.036,deep)
         for(const s of side)bar(s*(l/2-.142),1.75,.08,.192,3.501,.245,buck)
         for(const y of [.283,2.596,2.981,3.152])bar(0,y,.132,l-.071,.083,.161,buck)
         for(let j=-4;j<=4;j++)bar(j*(l-.715)/8,3.788,.075,.096,1.221,.122,buck)
         bar(0,3.769,.037,l-.146,1.121,.072,deep)
         bar(0,1.39,.087,l-.726,2.198,.118,wood)
         box(0,1.644,.158,l-.944,1.453,.043,glass)
         for(let j=-1;j<=1;j++)bar(j*(l-.948)*.259,1.648,.184,.053,1.452,.047,oak)
         if(a){
           bar(l*.226,1.642,.228,.61,.626,.041,jade)
           A.sign(l*.226,1.642,.254,.548,.551,bronzePlate)
         }else A.label('GRAND CENTRAL TERMINAL',0,2.787,.108,l-.641,.322)
       })
     }
   }
   // Bronze literature cases beside the curved entrance. The artwork is
   // a street-scale diagram of the playable rooms and track-facing routes.
   function displayBoards(){
     const page=mat('visitorLeaflets',1024,512,c=>{
       const white='#f1eadb',ink='#182e3d',honey='#d9af65'
       const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
       const disc=(x,y,r,t)=>{c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
       const label=(t,x,y,w,font='15px Arial',col=white)=>{c.fillStyle=col;c.font=font;c.textAlign='center';c.fillText(t,x,y,w)}
       function clock(x,y,r){
         disc(x,y,r*1.18,ink);disc(x,y,r*1.136,honey)
         disc(x,y,r*1.038,ink);disc(x,y,r,white)
         c.strokeStyle=ink;c.lineWidth=2.45
         for(let n=0;n<12;n++){
           const a=tau*n/12
           c.beginPath();c.moveTo(x+r*.91*sin(a),y+r*.91*cos(a));c.lineTo(x+r*.743*sin(a),y+r*.743*cos(a));c.stroke()
         }
         c.lineWidth=4.12;c.beginPath();c.moveTo(x-r*.45,y-r*.37);c.lineTo(x,y);c.lineTo(x+r*.616,y-r*.394);c.stroke()
         disc(x,y,r*.086,ink)
       }
       function header(l){
         rect(0,0,256,408,ink)
         rect(7,8,242,391,honey);rect(10,11,236,385,ink)
         label('G R A N D   C E N T R A L',128,35,212,'bold 18px Georgia')
         label(l,128,61,215,'bold 17px Arial',honey)
       }
       c.save()
       header('WELCOME TO NEW YORK')
       rect(16,71,224,240,'#1d6370')
       const r=k.rng(310)
       for(let i=0;i<146;i++)disc(19+r()*217,75+r()*218,.24+r()*.95,white)
       label('1913',128,139,208,'bold 72px Georgia')
       clock(128,214,55)
       label('THE CLOCK',128,296,173,'bold 18px Georgia')
       label('M A I N   C O N C O U R S E',128,337,216,'14px Georgia')
       label('Meet at the information desk',128,368,191,'16px Arial',honey)
       c.restore()
       c.save();c.translate(256,0)
       header('TERMINAL GUIDE')
       rect(14,72,228,248,'#ded7c8')
       for(const x of [25,53,81,109,137,165,193]){
         rect(x,79,19,54,'#66685f')
         rect(x+3,82,13,40,'#fffdf4')
         rect(x+5,83,2,34,'#8b8b82');rect(x+11,83,2,34,'#8b8b82')
       }
       rect(18,128,218,20,'#9bb79c')
       label('To tracks    ↑',128,142,172,'bold 12px Arial',ink)
       rect(54,151,144,58,'#b6d1df')
       rect(44,169,162,21,'#b6d1df')
       rect(18,151,24,94,'#ac9969')
       rect(209,150,22,80,'#948ab7')
       rect(105,202,48,45,'#cc824e')
       rect(67,240,124,34,'#cc824e')
       rect(121,274,17,24,'#cc824e')
       rect(23,245,35,59,'#bf6681')
       rect(39,200,18,51,'#bf6681')
       rect(38,218,91,13,'#bf6681')
       label('Main Concourse',124,174,131,'bold 14px Arial',ink)
       label('Vanderbilt Hall',129,262,107,'bold 11px Arial',ink)
       label('East 42 Street',128,314,131,'bold 13px Arial',ink)
       for(let i=0;i<4;i++)disc(38+i*7,290-i*13,2.4,ink)
       disc(37,290,9,white);disc(37,290,6,'#a02427')
       label('You are here',128,342,192,'bold 16px Arial')
       label('VANDERBILT AVENUE',128,373,190,'bold 14px Georgia',honey)
       c.restore()
       c.save();c.translate(512,0)
       header('TRAINS & SUBWAY')
       for(const [j,t] of ['Regional Rail','Subway','Eastern Rail','Shuttle to Times Square'].entries()){
         const y=77+j*77
         rect(17,y,222,1,'#a79375')
         label(t,128,y+25,200,'bold 17px Arial')
         if(j===1)for(const [i,v] of ['4','5','6','7','S'].entries()){
           rect(39+i*37,y+35,28,28,'#25525b')
           label(v,53+i*37,y+56,25,'bold 18px Arial')
         }
         else if(j===3)label('Along this passage',128,y+53,192,'16px Arial',honey)
         else label(j===2?'Follow signs to Madison':'Main Concourse',128,y+53,198,'15px Arial',honey)
       }
       c.restore()
       c.save();c.translate(768,0)
       header('THE HUDSON LINE')
       const g=c.createLinearGradient(0,76,0,302);g.addColorStop(0,'#7facc0');g.addColorStop(1,'#f2deb3')
       rect(16,71,224,232,g);disc(150,148,48,'#fff0c9')
       for(let i=0;i<6;i++){
         c.beginPath();c.moveTo(16,303)
         for(let x=16;x<=240;x+=2)c.lineTo(x,177+19*i+19*sin(x*.036+i*.7)+7*cos(x*.066+i*.4))
         c.lineTo(240,303);c.fillStyle=['#b8653d','#aa492e','#7e4534','#612a24','#1f5166','#14394c'][i];c.fill()
       }
       label('NEW YORK',128,339,215,'bold 31px Georgia',white)
       label('T O   T H E   V A L L E Y',128,369,215,'14px Georgia',honey)
       c.restore()
       for(const [j,t] of ['E 42 ST','VANDERBILT AV','PARK AV'].entries()){
         const x=342*j
         rect(x,412,340,96,'#253d64')
         c.strokeStyle='#e1d6b6';c.lineWidth=2.8;c.strokeRect(x+7,418,326,82)
         label(t,x+170,481,304,'bold 53px Arial','#fffcf0')
       }
     },{roughness:.368,metalness:.102,emissive:0xffefd2,emissiveIntensity:.307})
     page.emissiveMap=page.map
     const p=new T.PlaneGeometry(),uv=p.attributes.uv,M0=new T.Matrix4()
     function clip(x,y,z,w,h,l,t,W,H){
       for(let i=0;i<4;i++)uv.setXY(i,(l+(i%2?W:0))/1024,1-(t+(i>1?H:0))/512)
       k.add(p,page,M0.makeScale(w,h,1).setPosition(x,y,z))
     }
     function strip(length,begin,n){
       const pitch=length/n
       for(let i=0;i<n;i++){
         const x=(i-(n-1)*.5)*pitch
         bar(x,1.639,.198,pitch-.017,1.442,.069,deep)
         bar(x,1.638,.231,pitch-.043,1.424,.047,buck)
         bar(x,1.637,.257,pitch-.091,1.385,.027,oak)
         clip(x,1.663,.281,pitch-.127,1.248,256*((i+begin)%4)+1,2,253,403)
         if(!k.eco)for(const s of side)bar(x+s*(pitch*.5-.038),1.632,.272,.009,1.397,.009,brass)
         bar(x,1.013,.279,pitch-.056,.022,.041,copper)
       }
       for(const y of [.531,.752]){
         bar(0,y,.162,length+.172,.057,.071,buck)
         bar(0,y+.032,.176,length+.176,.013,.081,copper)
       }
       bar(0,2.351,.229,length+.158,.114,.172,deep)
       bar(0,2.403,.264,length+.197,.043,.187,buck)
       box(0,2.293,.279,length-.011,.025,.044,lamp)
       for(const s of side){
         bar(s*(length*.5+.077),1.639,.188,.103,2.121,.14,buck)
         bar(s*(length*.5+.084),1.629,.261,.023,2.159,.017,gilt)
         bar(s*(length*.5+.076),.334,.246,.161,.172,.052,copper)
       }
     }
     group(cx+1.817,0,cz+rad,0,()=>strip(2.694,0,4))
     group(cx-rad,0,cz-1.533,-pi/2,()=>{
       // Keep the eagle dedication plate on the right.
       group(-.382,0,0,0,()=>strip(1.36,3,2))
     })
     for(const [x,z,i] of [[-46.873,66.918,1],[-9.47,66.881,2]]){
       group(x,0,z,0,()=>{
         rod(0,.001,0,0,3.972,0,.061,jade,9)
         for(const [a,b,r] of [[-.025,.066,.18],[.043,.511,.131],[.524,.576,.147],[.577,.709,.081],[3.837,4.071,.091]]){
           rod(0,a,0,0,b,0,r,jade,9)
         }
         ball(0,4.066,0,.091,.129,.091,buck)
         for(const [n,y,rot,len] of [[0,3.768,0,1.181],[i,3.321,pi/2,i===1?1.592:1.158]]){
           group(0,y,0,rot,()=>{
             bar(0,0,0,len,.339,.093,jade)
             bar(0,.178,0,len+.019,.031,.109,buck)
             bar(0,-.178,0,len+.019,.031,.109,buck)
             for(const side of [0,pi])group(0,0,0,side,()=>clip(0,0,.057,len-.029,.324,n*342+2,413,335,93))
           })
         }
       })
     }
   }
   function marquee(){
     arc(.001,rad,5.321,1.338,granite)
     arc(.001,rad-.125,6.018,.025,0x47484a)
     arc(4.251,7.524,4.846,.317,buck)
     arcFrame(7.454,5.034,.628,.148,jade,true)
     arcFrame(7.491,5.387,.091,.255,buck,true)
     arcFrame(7.557,5.454,.042,.213,copper,true)
     arcFrame(7.506,4.716,.117,.254,deep,true)
     arcFrame(7.555,4.654,.057,.201,buck,true)
     arcFrame(7.519,4.583,.095,.191,copper,true)
     arcFrame(5.903,4.652,.193,.218,jade,true)
     arcFrame(5.929,4.558,.081,.237,buck,true)
     arcFrame(4.892,4.605,.248,.184,jade,true)
     arcFrame(4.998,4.497,.082,.286,buck,true)
     for(const [x,z,a,l] of [[cx,cz,0,3.644],[cx,cz,-pi/2,3.124]]){
       group(x,0,z,a,()=>{
         const s=a?-1:1
         bar(s*l/2,4.841,5.981,l,.319,3.08,buck)
         bar(s*(l-.098),5.013,6.005,.211,.672,3.11,jade)
         bar(s*(l-.109),5.382,6.013,.256,.087,3.169,buck)
         for(let i=1;i<=4;i++)casing(s*l*i/4,true)
         for(let i=1;i<=16;i++)bulbs(s*l*i/16,true)
       })
     }
     for(let i=0;i<=16;i++){
       const a=i*pi/32-pi/2
       at(a,0,()=>casing(0,i%4===0))
     }
     for(let i=0;i<=52;i++)at(i*pi/104-pi/2,0,()=>bulbs(0,i%4!==3))
     for(const [i,n] of [[-.5,16],[-4.5,16],[-8.5,16],[-12.5,16]]){
       at(i*pi/(2*n),5.479,()=>{
         bar(0,4.302,.613,.118,.169,2.184,jade,0,-.26)
         bar(0,4.434,.623,.156,.052,2.174,buck,0,-.26)
         bar(0,4.19,-.115,.18,.64,.365,jade)
         bar(0,3.824,-.163,.112,.161,.191,buck)
       })
     }
     // Repeated scalloped pieces just above the fluted cast-iron fascia.
     const petal=new T.SphereGeometry(1,7,4,0,tau,0,pi*.519)
     for(let i=-4;i<20;i++){
       function scallop(x){
         add(petal,copper,bronze,x,5.46,7.575,.386,.097,.428)
         bar(x,5.473,7.656,.759,.028,.578,buck)
         bar(x,5.018,7.53,.588,.223,.016,deep)
         bar(x,5.024,7.544,.546,.194,.024,jade)
       }
       if(i<0)group(cx,0,cz,-pi/2,()=>scallop((i+.5)*.781))
       else if(i<16)at((i+.5)*pi/32-pi/2,0,()=>scallop(0))
       else group(cx,0,cz,0,()=>scallop((i-15.5)*.911))
     }
     function casing(x,full){
       bar(x,4.642,5.978,.043,.121,3.208,jade)
       bar(x,4.572,6.131,.062,.029,2.842,buck)
       bar(x,5.035,7.539,.047,.713,.126,buck)
       if(full){
         for(const y of [4.879,5.226])ball(x,y,7.615,.044,.044,.024,copper)
         bar(x,4.761,7.564,.121,.117,.126,buck)
       }
     }
     function bulbs(x,full){
       for(const r of full?[5.922,7.553]:[7.553]){
         bar(x,4.493,r,.081,.109,.081,buck)
         ball(x,4.404,r,.054,.071,.054,0xffffff,lamp)
       }
     }
     at(-pi/4,7.738,()=>{
       bar(0,5.671,-.185,.137,.137,.624,jade)
       bar(0,5.65,.117,.136,.323,.136,shadow)
       ball(0,5.474,.122,.143,.181,.143,0x434345)
       ball(0,5.398,.147,.121,.131,.121,0x18222c)
     })
   }
   function balusters(){
     const r=4.341
     arcFrame(r,5.842,.254,.658,cream,true)
     arcFrame(r,6.166,.323,.455,granite,true)
     arcFrame(r,6.354,.066,.487,ivory,true)
     arcFrame(r,7.099,.183,.506,cream,true)
     arcFrame(r,6.999,.058,.436,granite,true)
     const bal=new T.LatheGeometry([[.096,6.379],[.108,6.417],[.048,6.516],[.097,6.609],[.089,6.692],[.043,6.814],[.051,6.912],[.091,6.95],[.101,6.991]].map(([a,b])=>new T.Vector2(a,b)),6)
     function post(){
       bar(0,6.669,0,.486,.787,.474,ivory)
       bar(0,6.703,.241,.38,.518,.026,granite)
       bar(0,6.714,.258,.316,.453,.018,ivory)
       bar(0,7.107,0,.579,.223,.58,cream)
     }
     for(let i=0;i<=20;i++)at(i*pi/40-pi/2,r,()=>{
       if(i%10===0)post()
       else add(bal,ivory,bronze)
     })
     for(const [x,z,a,l] of [[cx,cz+r,0,3.499],[cx-r,cz,-pi/2,2.952]]){
       group(x,0,z,a,()=>{
         const n=a?9:10
         for(let j=1;j<n;j++)add(bal,ivory,bronze,(a?-1:1)*l*j/n,0,0)
         if(a)group(-l,0,0,0,post)
       })
     }
   }
   function eagle(){
     const nearBlack=0x28252a,wing=0x46383a,front=0x514142,shoulder=0x69504a,neck=0xa69279
     const featherShape=new T.SphereGeometry(1,6,4)
     const detail=new T.SphereGeometry(1,12,9)
     const pt=featherShape.attributes.position
     for(let i=0;i<pt.count;i++){
       const s=.951-.277*pt.getY(i)
       pt.setXYZ(i,pt.getX(i)*s,pt.getY(i),pt.getZ(i)*s)
     }
     featherShape.computeVertexNormals()
     at(-pi/4,3.067,()=>{
       box(0,6.448,0,1.884,.846,1.68,stone)
       box(0,6.876,0,2.04,.184,1.817,cream)
       bar(0,7.068,0,1.534,.232,1.424,granite)
       bar(0,7.224,0,1.621,.124,1.526,ivory)
       add(detail,0xb9996d,bronze,0,7.823,0,.693,.693,.693)
       bar(0,8.47,.02,.575,.079,.367,0x846246)
       // White tail, bent knees, heavy breast and two asymmetric feet.
       for(let j=-3;j<=3;j++){
         add(featherShape,j%2?0xb19b83:0x9c846c,bronze,j*.106,8.522,-.819,.112,.765,.124,0,1.064,j*.117)
       }
       add(detail,wing,bronze,0,8.966,0,.411,.622,.521,0,.693)
       add(detail,front,bronze,.013,9.139,.259,.348,.436,.359,0,.239)
       for(let j=0;j<3;j++){
         const n=4+j
         for(let i=-n;i<=n;i++){
           const a=i*.153
           add(featherShape,(i+j)%3?front:wing,bronze,.365*sin(a*2),8.857+j*.146,.091+.425*cos(a*1.87)+j*.026,.083,.161,.059,a,.35,a*.315)
         }
       }
       for(const s of side){
         ball(.222*s,8.666,.018,.18,.288,.196,wing,bronze,0,.196,s*.331)
         for(let j=-1;j<=1;j++){
           const x=s*(.179+j*.068)
           shaft(.175*s,8.557,.024,x,8.47,.23,.047,copper)
           shaft(x,8.496,.211,x,8.369,.281,.031,0x93704b)
           shaft(x,8.369,.281,x,8.328,.263,.017,nearBlack)
         }
         // A closed, cambered wing with separate banks of coverts,
         // secondaries and primaries. Each rank occludes the next.
         const top=t=>9.346+.638*sin(pi*(t*.84+.008))
         const bottom=t=>8.861+.734*t**1.36-.081*sin(pi*t)
         const p=[],idx=[]
         for(let j=0;j<=16;j++){
           const u=j/16,x=s*(.168+2.135*u),z=-.153*sin(pi*u)-.034*u
           const Y=top(u),y=bottom(u),q=(.167-.138*u)*Math.min(1,(Y-y)*6.41),b=Math.min(.097,(Y-y)*.314)
           for(const [a,h] of [[Y,-.028],[Y-b,q],[y+b,q*.781],[y,0],[y+b,-q],[Y-b,-q],[Y,-.028]])p.push(x,a,z+h)
           if(j)for(let l=0;l<6;l++){
             const i=j*7+l
             if(s>0)idx.push(i-7,i-6,i,i,i-6,i+1)
             else idx.push(i-7,i,i-6,i,i+1,i-6)
           }
         }
         shape(p,idx,wing)
         for(let layer=0;layer<3;layer++){
           for(let i=0,n=layer===2?12:15;i<=n;i++){
             const t=i/n,x=s*(.31+1.776*t-layer*.072),u=top(t)
             const y=bottom(t)-.071+.029*sin(i*1.391)
             const h=(u-y)*(.451-layer*.154)
             const z=-.153*sin(pi*t)+.154-.096*t+.031*layer
             const a=s*(.311+.983*t)
             add(featherShape,[wing,front,shoulder][layer],bronze,x,u-h-.041,z,.116,h+.061*t,.086,0,-.028,a)
             if(!layer)add(featherShape,i%3?0x382e34:front,bronze,x,u-h,-.162*sin(pi*t)-.094,.112,h+.037*t,.081,0,-.067,a)
           }
         }
         for(let j=0;j<13;j++){
           const t=j/13,x=s*(.327+1.745*t)
           ball(x,top(t)-.024,-.149*sin(pi*t),.124,.079,.103,shoulder,bronze,0,0,s*(.563-t))
         }
       }
       // The head looks over the crowd toward 42nd Street.
       add(detail,neck,bronze,.063,9.437,.377,.221,.366,.246,.297,.561,-.232)
       for(let j=-4;j<=4;j++){
         const a=j*.511
         add(featherShape,j%2?0xb3a18b:0xcab799,bronze,.062+.225*sin(a),9.401,.386+.213*cos(a),.072,.253,.073,a,.368,.052*j)
       }
       group(.171,9.668,.518,.834,()=>{
         add(detail,0xc9b9a2,bronze,0,0,0,.209,.174,.242)
         for(const s of side){
           ball(s*.149,.027,.103,.052,.051,.051,0x302829)
           ball(s*.183,.029,.116,.022,.023,.023,0x19191a)
           ball(s*.144,.084,.106,.082,.036,.114,0xd1bea3,bronze,0,-.196,-s*.154)
         }
         ball(0,-.039,.224,.119,.068,.143,0xb88e53)
         ball(0,-.077,.329,.067,.089,.06,0xa98555,bronze,0,-.26)
         ball(0,-.123,.292,.067,.022,.072,nearBlack)
       })
     })
   }
   phase(surface)
   phase(doors)
   phase(displayBoards)
   phase(marquee)
   phase(balusters)
   phase(eagle)
 }
 function hall(k,H){
   const {group,T}=k,phase=k.phases||(f=>f())
   const {box,dot,mesh,rod,trim,material,glowing,lamp,ivory,grating,chandelier,lightbox,label}=H
   const buff=0xd1b898,bone=0xe1ceac,cream=0xefe1cb,base=0x8a7764,teak=0x61452e
   const brass=0xb78b48,metal=0x7d5b34,dusk=0x302820,ash=0xa18766
   const wall=material('shuttleStone',`
      vec3 a=gctP;
      vec2 u=abs(N.z)>.7?a.xy:a.zy;
      if(abs(N.y)>.64)u=a.xz;
      float n=gctNse(u*3.72),q=gctNse(u*37.);
      vec2 slabs=u/vec2(1.182,.72),line=abs(fract(slabs+.5)-.5);
      float aa=clamp(length(fwidth(slabs)),.0001,.32);
      float grout=(1.-smoothstep(.001,.008+aa*.4,min(line.x,line.y)))*.011/(aa+.011);
      float grain=gctNse(u*vec2(.53,.67)+n*.12);
      float vein=1.-smoothstep(.009,.087,abs(grain-.442));
      float patina=.767+.127*n+.087*q+.126*gctHash(floor(slabs))-.19*grout-.09*vein;
      float end=smoothstep(47.,52.,a.z);
      float l=mod(a.z-21.11,4.73)-2.365;
      float fixtures=radial(vec2(l*.922,(a.y-3.46)*1.108));
      float fromDoor=radial(vec2((a.z-55.97)*.238,(a.x+41.33)*.251));
      float arch=radial(vec2((a.z-20.41)*.384,(a.y-2.21)*.56));
      float ambient=.18+.137*N.y+.034*N.z;
      vec3 light=vec3(.96,.763,.52)*ambient+vec3(1.361,.903,.493)*(.096+fixtures*.63+arch*.27);
      light+=vec3(.713,.817,.873)*fromDoor*.379;
      float gleam=radial(vec2(l*.679,(a.y-1.)*7.));
      patina*=.633+.367*smoothstep(.0,.81,a.y);
      patina*=1.-.269*gleam;
      if(N.y>.7&&a.y<.11){
        float marble=.72+.144*n+.149*grain+.122*q-.233*grout-.052*vein;
        float x=abs(a.x+38.084);
        marble*=.58+.42*(1.-smoothstep(1.22,1.579,x)*(1.-end));
        marble*=1.-.317*(1.-smoothstep(.028,.033+aa*.58,abs(x-1.046)))*(1.-end);
        vec3 trace=a+reflected*max(0.,3.53-a.y)/max(.094,reflected.y);
        float l1=mod(trace.z-21.11,4.73)-2.365;
        float glint=radial(vec2((trace.x+38.084)*6.,l1*2.7))*(1.-end);
        float g=.13*glint+.133*radial(vec2((trace.x+38.084)*2.2,l1*1.1));
        float skyLight=radial(vec2((trace.x+41.4)*.833,(trace.z-55.5)*.361));
        light+=vec3(1.5,.881,.51)*g*2.2+skyLight*vec3(.44,.548,.59);
        patina=marble;
      }
      outgoingLight*=patina*light;
   `)
   function vestibule(){
     // Clip the polished landing to the three chord thresholds.
     const p=[cx,.054,cz],idx=[]
     for(let i=0;i<=3;i++){
       const a=i*pi/6-pi/2
       p.push(cx+rad*sin(a),.054,cz+rad*cos(a))
       if(i)idx.push(0,i,i+1)
     }
     mesh(p,idx,[],0xdac7a9,wall)
     box(-38.963,-.048,51.171,8.037,.204,3.038,bone,wall)
     box(-36.643,-.048,54.991,3.514,.204,4.602,bone,wall)
     box(-41.315,2.379,49.504,3.359,4.789,.281,buff,wall)
     box(-35.69,2.361,49.503,1.567,4.739,.282,buff,wall)
     box(-34.933,2.391,53.441,.347,4.826,7.912,buff,wall)
     box(-38.074,4.368,49.521,3.502,.639,.26,buff,wall)
     group(-35.138,0,53.16,-pi/2,()=>{
       box(0,2.207,.019,5.857,3.279,.178,metal,trim)
       grating(0,2.173,.134,5.462,2.995)
       box(0,.262,.101,7.24,.434,.31,base,wall)
       box(0,1.217,.172,5.424,1.31,.224,teak,trim)
       for(const x of [-1.77,0,1.77]){
         box(x,1.202,.307,1.564,1.09,.083,brass,trim)
         box(x,1.201,.356,1.437,.986,.044,teak,trim)
       }
       label('GRAND CENTRAL TERMINAL',0,2.127,.287,3.388,.371)
     })
     for(const x of [-39.652,-36.507]){
       box(x,2.1,49.664,.252,4.182,.427,bone,wall)
       box(x,.233,49.696,.32,.422,.479,base,wall)
       box(x,3.935,49.66,.368,.277,.506,cream,wall)
     }
     lightbox('↑   MAIN CONCOURSE',west,3.45,49.742,2.669)
     label('VANDERBILT AVENUE',-41.203,2.371,49.682,2.494,.36)
     box(-41.21,1.577,49.652,2.375,.931,.231,base,wall)
     for(const x of [-42.078,-41.514,-40.95,-40.386])box(x,1.573,49.785,.473,.847,.042,buff,wall)
     entryLights()
     for(const [x,z,w,d] of [[-38.948,51.273,7.701,2.964],[-36.765,54.908,3.188,4.313]]){
       box(x,4.596,z,w,.153,d,buff,wall)
     }
   }
   function entryLights(){
     // The curved light line follows the three entrance bays.
     const p=[cx,4.518,cz],idx=[]
     for(let i=0;i<=3;i++){
       const a=i*pi/6-pi/2
       p.push(cx+rad*sin(a),4.518,cz+rad*cos(a))
       if(i)idx.push(0,i+1,i)
     }
     mesh(p,idx,[],cream,wall)
     for(let i=-4;i<=12;i++){
       const a=Math.min(8,Math.max(0,i))*pi/16-pi/2
       const x=cx+3.773*sin(a)+Math.max(0,i-8)*.704
       const z=cz+3.773*cos(a)+Math.min(0,i)*.685
       dot(x,4.487,z,.163,.041,.163,brass)
       dot(x,4.424,z,.07,.064,.07,metal)
       dot(x,4.331,z,.058,.078,.058,lamp,glowing)
     }
     // Restrained inlaid clock emblem on the entrance runner.
     const cache=k.shared.gctArcade||={}
     if(!cache.runner){
       const map=k.tex(256,512,(c,w,h)=>{
         c.fillStyle='#6e2823';c.fillRect(0,0,w,h)
         c.strokeStyle='#b08547';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18)
         c.strokeStyle='#8b5332';c.lineWidth=1;c.strokeRect(16,16,w-32,h-32)
         c.fillStyle='#b48e51';c.fillRect(117,333,22,24)
         c.beginPath();c.arc(128,301,42,0,tau);c.fill()
         c.fillStyle='#d3ba8d';c.beginPath();c.arc(128,301,35,0,tau);c.fill()
         c.strokeStyle='#452416';c.lineWidth=3
         c.beginPath();c.moveTo(112,287);c.lineTo(128,301);c.lineTo(146,281);c.stroke()
         for(let i=0;i<12;i++){
           c.fillStyle='#5f351f';c.fillRect(126+29*cos(i*pi/6),299+29*sin(i*pi/6),4,4)
         }
         c.fillStyle='#c3ab76';c.textAlign='center'
         c.font='bold 20px Times New Roman';c.fillText('GRAND CENTRAL',128,382,211)
         c.font='15px Times New Roman';c.fillText('T E R M I N A L',128,402)
       })
       cache.runner=new T.MeshBasicMaterial({map,color:0xbaa492})
       cache.runner.userData.noShadow=true
     }
     H.face(-39.793,.065,54.057,1.591,3.131,cache.runner,-.785,-pi/2)
   }
   function passage(){
     const z=35.351,len=28.643
     box(west,.012,z,3.173,.126,len,bone,wall)
     box(west,4.607,z,3.268,.186,len+.052,bone,wall)
     for(const s of side){
       box(west+1.769*s,2.298,z,.412,4.68,len,buff,wall)
       box(west+1.514*s,.212,z,.121,.329,len,base,wall)
       box(west+1.525*s,.401,z,.103,.071,len,ash,wall)
       box(west+1.523*s,1.234,z,.12,.098,len,cream,wall)
       box(west+1.531*s,3.926,z,.152,.265,len,cream,wall)
       box(west+1.501*s,4.109,z,.189,.124,len,buff,wall)
       box(west+1.481*s,4.251,z,.224,.139,len,bone,wall)
       rod(west+1.357*s,.979,21.779,west+1.357*s,.979,49.264,.039,brass,trim,7)
       for(let j=0;j<=17;j++){
         const v=21.779+j*1.616
         rod(west+1.357*s,.955,v,west+1.538*s,.863,v,.027,metal,trim,5)
         dot(west+1.504*s,.873,v,.038,.077,.077,brass)
       }
     }
     for(let j=0;j<=6;j++){
       const v=21.11+4.73*j
       box(west,4.249,v,2.934,.201,.31,buff,wall)
       box(west,4.156,v,2.881,.103,.394,cream,wall)
       for(const s of side){
         const x=west+s*1.483
         box(x,2.546,v,.166,2.673,.317,bone,wall)
         box(x-s*.038,3.756,v,.174,.123,.432,cream,wall)
         box(x,3.831,v,.202,.074,.509,base,wall)
       }
       if(j===6)continue
       for(const s of side)group(west+s*1.526,0,v+2.365,-s*pi/2,()=>{
         if((s<0&&j%3===2)||(s>0&&j%2===0)){
           box(0,2.547,.011,3.789,2.285,.055,metal,trim)
           grating(0,2.657,.049,3.571,1.77)
           box(0,1.51,.11,3.69,.279,.132,teak,trim)
           label(s<0?'42ND STREET':'GRAND CENTRAL',0,1.51,.186,2.32,.195)
         }else{
           box(0,2.547,.013,3.866,2.236,.073,ash,wall)
           box(0,2.552,.062,3.721,2.108,.057,bone,wall)
           box(0,2.552,.098,3.565,1.987,.029,buff,wall)
           dot(0,2.711,.134,.237,.237,.061,metal)
           dot(0,2.711,.166,.164,.161,.049,brass)
           rod(0,2.684,.167,0,2.609,.24,.037,brass)
           dot(0,2.732,.232,.089,.197,.089,ivory,glowing)
         }
       })
       const d=v+2.365
       box(west,4.467,d,2.672,.107,4.204,buff,wall)
       box(west,4.398,d,2.39,.048,3.877,cream,wall)
       dot(west,4.353,d,.251,.067,.251,brass)
       rod(west,4.342,d,west,3.778,d,.035,metal)
       dot(west,3.836,d,.142,.11,.142,brass)
       dot(west,3.641,d,.123,.23,.123,ivory,glowing)
       for(let i=0;i<5;i++){
         const a=i*tau/5,x=west+.209*cos(a),z=d+.209*sin(a)
         rod(west,3.871,d,x,3.796,z,.023,brass,trim,5)
         dot(x,3.769,z,.069,.077,.069,brass)
         dot(x,3.672,z,.06,.087,.06,lamp,glowing)
       }
     }
     lightbox('MAIN CONCOURSE   ↑',west,3.312,22.018,2.419)
     group(west,0,47.231,pi,()=>lightbox('↑   42ND STREET',0,3.271,0,2.397))
   }
   phase(vestibule)
   phase(passage)
 }
 window.CentralArcade={walls,walk,block,build,hall}
})()
