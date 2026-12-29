'use strict'
// Broadway meets Amsterdam Avenue. Sources and measured features in research/ansonia.md.
;(()=>{
 const {PI:pi,sin,cos,min,max,abs,round,sqrt,hypot,atan2}=Math,tau=2*pi,half=pi/2,both=[-1,1]
 const cream=0xe6d7bd,trim=0xbaad97,shade=0x887760,iron=0x242525,slate=0x494749,bronze=0x604431,copper=0x647d72,brass=0xd5ac5d,green=0x213934,white=0xfbf4df,red=0xbc2426
 const bins=['1030544','1030545','1089282','1089283','1030727','1030741','1077846','1081034','1030518','1030519'],walls=[]
 const box=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 const line=([a,b],[u,v])=>{
    const x=(a+u)*.5,z=(b+v)*.5,w=hypot(u-a,v-b),t=atan2(b-v,u-a),C=cos(t),S=sin(t)
    return {x,z,w,t,at:(u,v)=>[x+u*C+v*S,z-u*S+v*C]}
 }
 const booths=[
    {x:11.082,z:22.28,t:.395,w:11.32,d:15.32,entry:1.226},
    {x:-9.26,z:-29.305,t:.359,w:13.574,d:27.724,entry:1.564,glass:true}
 ]
 for(let q of booths){
    const {x,z,w,d,t,entry}=q,c=cos(t),s=sin(t),depth=q.glass?4.774:3.547
    q.at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
    q.local=(a,b)=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]
    const add=(u,v,W,D)=>walls.push(box(u,v,W,D).map(a=>q.at(...a)))
    add(0,0,w,d-depth*2)
    for(let j of both){
       add(0,j*(d/2-depth+.33),4.297,.686)
       for(let i of both){
          add(i*(w/2+entry)*.5,j*(d/2-.21),w/2-entry,.42)
          add(i*(w/2-.614),j*((d-depth)/2),1.228,depth)
       }
    }
 }
 const eastGarden=[[17.17,-77.05],[16.57,-15.862],[14.781,-14.963],[-7.628,-69.077],[-7.693,-75.712],[-6.775,-77.05]]
 const grove=[[-28.642,-76.621],[-20.221,-54.136],[-14.613,-56.875],[-13.034,-58.144],[-19.122,-76.697]]
 walls.push(eastGarden,grove)
 const trees=[[-24.3,-73.81,14.2],[-19.2,-65.39,12.7],[-16.9,-60.89,9.9],[-2.77,-74.42,16.8],[13.85,-72.33,15.4],[15.69,-60.81,17.2],[2.44,-52.11,9.8],[8.62,-41.14,13.11],[13.51,-32.9,12.477],[15.82,-19.974,8.773]]
 const seats=[[[-4.251,-57.068],[.596,-45.58]],[[3.181,-40.047],[8.791,-26.18]],[[-11.069,-76.78],[-7.892,-69.321]],[[15.46,37.51],[12.506,31.195]]]
 for(let p of seats){
    let f=line(...p);walls.push(box(0,0,f.w,.518).map(t=>f.at(...t)))
 }
 const beacon=line([-51.2,-237.6],[-37.23,-192.23])
 const entry=beacon.at(14.363,0)
 const apron=box(14.363,.774,1.83,1.409).map(t=>beacon.at(...t))
 walls.push(apron)
 let height
 function init(k,b){
    const c=cos(b.ry),s=sin(b.ry)
    height=(x,z)=>k.height?.(b.x+c*x+s*z,b.z-s*x+c*z)||0
    window.CityDoorCut?.(k,b,this,[1030741])
 }
 function walk(x,z){
    for(let q of booths){
       if(abs(x-q.x)>14||abs(z-q.z)>18)continue
       const [u,v]=q.local(x,z)
       if(abs(u)<=q.w/2&&abs(v)<=q.d/2+.021)return height(q.x,q.z)+.114
       if(q.glass&&abs(u)<q.entry+.26&&v>q.d/2&&v<q.d/2+3.4)return height(q.x,q.z)-.006
    }
    return null
 }
 const labels=['THE ANSONIA','SEPHORA','2109 BROADWAY','TD Bank','Mount Sinai','Apple Bank','CENTRAL SAVINGS BANK','1859  •  1928','Beacon Theatre','Beacon Hotel','BROADWAY','THE ART OF LIVE','2124','2100','1','2','3','72','72 Street Station','VERDI','Uptown & The Bronx','Downtown & Brooklyn','Tickets','Exit','Subway','Verdi Square','Giuseppe Verdi','1906','TRADER JOE’S','2073','2091','CAFÉ','FAIRWAY','CHASE','OPEN','2095','FITNESS','BANKING','TAP','NEXT TRAIN','1  2  3','73RD STREET','74TH STREET','72ND STREET','WEST  SIDE','Entry','Uptown','Downtown']
 function materials(k,step,texture,raster){
    const r=k.rng(188410),widths=[],pages={},result={}
    let c
    function begin(key,w,h,setup){
       step(function ansoniaSheet(){
          pages[key]=texture(w,h,g=>{c=g;setup?.(c)})
       })
    }
    // Keep the single grain and leaf random stream in paint order.
    function lines(count,stride,draw){
       for(let start=0;start<count;start+=stride)step(function ansoniaStripe(){
          for(let i=start;i<min(start+stride,count);i++)draw(i)
          raster(c)
       })
    }
    begin('print',2048,512,c=>{
       c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff'
    })
    lines(labels.length,8,i=>{
          const s=labels[i]
          c.font=i===8?'bold italic 48px Georgia':i===0||i===19||i===26?'bold 47px Georgia':'bold 48px Arial'
          const w=min(246,Math.ceil(c.measureText(s).width)+3)
          c.fillText(s,128+256*(i%8),42.667+85.333*Math.floor(i/8),w-2)
          widths.push(w)
    })
    begin('office',768,512)
    lines(12,4,i=>{
       // Horizontal families of shadows, cubicles and blinds with
       // daylit edges. The glazing shader moves reflections independently.
       for(let j=0;j<8;j++){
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
    begin('wall',512,512,c=>{
       c.fillStyle='#edeae7';c.fillRect(0,0,512,512)
    })
    lines(9037,1024,()=>{
          c.fillStyle=r()<.5?'#39261a16':'#fffffb82'
          c.fillRect(r()*512,r()*512,1+r()*6,.6+r()*2.1)
    })
    lines(8,8,i=>{
          c.fillStyle='#25170c39'
          c.fillRect(0,i*64,512,1.3)
          c.fillRect(i%2*128,i*64,1.18,64);c.fillRect(i%2*128+256,i*64,1.18,64)
          c.fillStyle='#fffddbbf';c.fillRect(0,i*64+1.47,512,.96)
    })
    begin('brick',512,512,c=>{
       c.fillStyle='#c9beb2';c.fillRect(0,0,512,512)
    })
    lines(64,12,i=>{
       for(let j=-1;j<24;j++){
          let v=195+round(r()*54),x=(j+.5*(i%2))*512/24
          c.fillStyle='rgb('+v+','+(v-4)+','+(v-7)+')'
          c.fillRect(x,i*8,20.31,7.27)
          c.fillStyle='#28201f30';c.fillRect(x,i*8,20.1,.91)
       }
    })
    begin('leaves',384,384)
    lines(1700,250,()=>{
          const a=tau*r(),R=156*Math.sqrt(r()),x=192+R*cos(a),y=196+R*sin(a)
          c.fillStyle=['#516835','#4f6937','#687d49','#314324','#8d975c','#829051'][r()*6|0]
          c.beginPath();c.ellipse(x,y,4.1+r()*8,2.3+r()*4.1,r()*pi,0,tau);c.fill()
    })
    const R=k.rng(831402)
    begin('display',768,256)
    lines(3,1,i=>{
          c.save();c.translate(256*i,0)
          const g=c.createLinearGradient(0,0,0,256)
          g.addColorStop(0,i===2?'#faf4df':'#ddc49d');g.addColorStop(.18,i===2?'#6e7976':'#484344');g.addColorStop(1,'#1c1918')
          c.fillStyle=g;c.fillRect(0,0,256,256)
          for(let j=0;j<3;j++){
             c.fillStyle='#ffffeb';c.fillRect(10+j*84,9,63,4)
             if(i===2){
                c.fillStyle='#275247';c.fillRect(5+j*84,42,78,82)
                c.fillStyle='#eff4e8';c.fillRect(11+j*84,46,67,65)
                c.fillStyle='#6c9783';c.fillRect(11+j*84,46,67,19)
                c.fillStyle='#28393c';c.fillRect(8+j*84,136,52,31)
                c.fillStyle='#483939';c.fillRect(29+j*84,166,9,14)
             }
          }
          if(i===2){
             c.fillStyle='#bdc6bf';c.fillRect(0,178,256,7)
             c.fillStyle='#766653';c.fillRect(0,185,256,59)
          }else{
             for(let j=0;j<4;j++){
                const y=79+j*51
                for(let x=8;x<244;){
                   const h=(11+R()*24)|0,w=(5+R()*12)|0
                   const colors=['#823434','#d89574','#d9bba6','#ddd2cc','#b58659','#78564b','#e8a6a0','#b92440']
                   c.fillStyle=colors[8*R()|0];c.fillRect(x,y-h,w,h)
                   c.fillStyle='#08080966';c.fillRect(x,y-h,3,h)
                   c.fillStyle='#e8d7b1';c.fillRect(x+1,y-h-4,w-2,4)
                   c.fillStyle='#fff3e8a1';c.fillRect(x+2,y-h*.8,1,h*.55)
                   c.fillRect(x+1,y-h*.44,w-2,3)
                   x+=w+1+R()*4
                }
                c.fillStyle='#141311';c.fillRect(0,y,256,9)
                c.fillStyle='#ffefcc';c.fillRect(0,y+6,256,3)
                for(let x=11;x<256;x+=28)c.fillRect(x,y+1,13,3)
             }
          }
          const v=c.createLinearGradient(0,0,256,0)
          v.addColorStop(0,'#0b0e1acc');v.addColorStop(.25,'#64687811')
          v.addColorStop(.87,'#b7e0fe30');v.addColorStop(1,'#1314218c')
          c.fillStyle=v;c.fillRect(0,0,256,256);c.restore()
    })
    step(function ansoniaFinish(){Object.assign(result,finish(k,pages,widths))})
    return result
 }
 function finish(k,{print,office,wall,brick,leaves,display},widths){
    const T=k.T
    for(const t of [office,wall,brick])t.wrapS=t.wrapT=T.RepeatWrapping
    const m={
       display:new T.MeshBasicMaterial({map:display}),
       foliage:new T.MeshStandardMaterial({map:leaves,side:T.DoubleSide,alphaTest:.434,roughness:.777,vertexColors:true}),
       glass:new T.MeshStandardMaterial({color:0x445e59,roughness:.165,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide}),
       red:new T.MeshBasicMaterial({color:0xed1936}),
       led:new T.MeshBasicMaterial({color:0xfff5e2,toneMapped:false}),
       brick:new T.MeshStandardMaterial({map:brick,vertexColors:true,roughness:.82,side:T.DoubleSide}),
       print:new T.MeshBasicMaterial({map:print,alphaTest:.31,side:T.DoubleSide,vertexColors:true}),
       metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.35,side:T.DoubleSide}),
       tower:new T.MeshStandardMaterial({map:office,vertexColors:true,roughness:.61,side:T.DoubleSide}),
       light:new T.MeshBasicMaterial({color:0xffda94,toneMapped:false}),
       stone:new T.MeshStandardMaterial({map:wall,vertexColors:true,bumpMap:wall,bumpScale:.026,roughness:.79,side:T.DoubleSide}),
       widths
    }
    for(let a of [m.display,m.print,m.light,m.led,m.red])a.userData.noShadow=true
    {
       const mat=m.tower
       mat.customProgramCacheKey=()=>'bwayWindow'
       mat.onBeforeCompile=s=>{
          const q='varying vec3 bwayPt;varying vec3 bwayN;varying vec2 bwayUV;\n'
          s.vertexShader=q+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             bwayPt=(modelMatrix*vec4(position,1.)).xyz;
             bwayN=mat3(modelMatrix)*normal;
             bwayUV=uv;`)
          const reflection=`
             vec3 n=normalize(bwayN);
             vec3 eye=normalize(cameraPosition-bwayPt);
             float facing=clamp(dot(eye,n),.087,1.);
             vec3 bounce=reflect(-eye,n);
             vec3 target=bwayPt+bounce*30./facing;
             vec2 grid=vec2(target.x*n.z-target.z*n.x,target.y-23.);
             float lot=fract(sin(floor(grid.x/25.)*.474)*556.7);
             vec2 window=grid/vec2(2.66+lot,3.46);
             vec2 delta=min(vec2(.26),.024+fwidth(window));
             vec2 pane=1.-smoothstep(vec2(.336)-delta,vec2(.336)+delta,abs(fract(window)-.5));
             vec3 facade=mix(vec3(.088,.12,.158),vec3(.38,.281,.213),lot);
             vec3 sky=mix(vec3(.71,.78,.91),vec3(.159,.364,.61),smoothstep(.0,.83,bounce.y));
             facade*=1.-.79*pane.x*pane.y;
             float cutoff=9.+lot*26.;
             vec3 image=mix(vec3(.12,.117,.121),mix(facade,sky,smoothstep(cutoff,cutoff+3.,grid.y)),smoothstep(.0,3.,grid.y));
             float specWeight=.112+.492*pow(1.-facing,2.555);
          `
          {
             // SDF windows for thousands of far office bays. Horizontal
             // offsets of 128 units encode the four facade families.
             s.fragmentShader=q+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
                #include <color_fragment>
                ${reflection}
                vec2 cell=bwayUV;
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
                color*=1.-.19*smoothstep(.462-fw*.35,.462+fw*.35,e.y);
                if(!arch&&!curtain){
                   vec2 joints=vec2(cell.x*2.+.5*mod(floor(cell.y*6.),2.),cell.y*6.);
                   vec2 dist=abs(fract(joints)-.5);
                   float line=1.-smoothstep(.004,.022+fw*1.17,.5-max(dist.x,dist.y));
                   float wear=fract(sin(dot(floor(joints),vec2(13.124,7.937)))*1742.813);
                   color*=.976+wear*.044-.163*line*(1.-smoothstep(.023,.075,fw));
                }
                if(mode<.5&&e.x<.328)color*=.439;
                if(curtain)color=mix(vec3(.087,.111,.12),color,smoothstep(.46,.48,e.x));
                color=mix(color,arch?vec3(.93,.779,.51):vec3(.094,.084,.081),head*.641);
                vec3 interior=texture2D(map,cell/vec2(12.,8.)).rgb;
                vec3 glassColor=mix(interior,image,min(.94,specWeight+(curtain ? .089:.048)));
                float valance=fract(sin(dot(floor(cell),vec2(38.43,11.791)))*3485.);
                float bottomEdge=mix(.38,.84,fract(18.11*valance));
                glassColor*=.68+.337*valance;
                glassColor=mix(glassColor,vec3(.363,.294,.238),.411*step(.685,valance)*smoothstep(bottomEdge-.028,bottomEdge+.028,st.y));
                vec2 bar=abs(st-vec2(.5,.464));
                glassColor*=1.-.487*(1.-smoothstep(.005,.015+fw*.31,min(bar.x,bar.y)))*(1.-smoothstep(.045,.15,fw));
                diffuseColor.rgb=mix(color,glassColor,band);
             `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glassColor*band*.21;')
          }
       }
    }
    return m
 }
 function build(k,b,lod=0){
    const {box:B,plane:F,rod,group:G,T}=k,near=lod===0,far=lod===2
    if(!far&&!k.shared.ansonia)return k.sharedSheets('ansonia',materials,()=>build(k,b,lod))
    const m=far?(window.CPWDistance?.(k)||{}):k.shared.ansonia,r=k.rng(605501),tint=new T.Color(),M=new T.Matrix4()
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
       const u=(i%8+.5)/8,v=1-(Math.floor(i/8)+.5)/6-.064,d=m.widths[i]/4096
       tile(x,y,z,min(w,h*m.widths[i]/54),h,m.print,c,u-d,v,u+d,v+.128)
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

    const cy=(x,y,z,a,b,h,c,n=12)=>{
       const g=new T.CylinderGeometry(b,a,h,n)
       k.add(g,c,M.makeTranslation(x,y,z));g.dispose()
    }
    function slope(A,B,c,w=.052,n=6){rod(...A,...B,w,c,n)}
    function lantern(x,y,z,s=.8){
       B(x,y,z,.312*s,.592*s,.292*s,m.light)
       k.night?.light(x,y,z+.183*s,0xffd699,.852*s,'lantern')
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
       pane(x,y,z+.018,w-.165,h-.139)
       F(x,y,z+.041,w,.101,bronze)
       F(x,y,z+.045,.064,h,bronze)
       B(x,y-h/2-.064,z-.016,w+.235,.121,.252,trim)
    }
    function frame(x,y,z,w,h,arched=false){
       const a=arched ? .79:0
       panel(x,y-a*.12,z,w,h-.26*a,0x493e34)
       for(let s of both){
          B(x+s*(w/2+.087),y-a*.293,z-.016,.173,h-.596*a,.298,trim)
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
    function canopy(x,dy,w,name,c){
       const y=dy+.06
       G(x,y,.048,0,()=>{
          stone(0,3.794,.041,w+1.513,7.86,c)
          F(0,2.01,.079,w,4.13,iron)
          if(!near)return
          k.night?.canopy(0,3.05,1.758,w,3.213,0xffdbaf,.642)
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
    function disk(x,y,z,r,c,n=16){
       const g=new T.CircleGeometry(r,n)
       k.add(g,c,M.makeTranslation(x,y,z));g.dispose()
    }
    function subwaySign(y,z){
       B(0,y,z,3.828,.561,.105,iron)
       F(0,y+.242,z+.059,3.751,.018,cream)
       sign('72 Street Station',-.655,y,z+.064,2.219,.282,white)
       for(let i=0;i<3;i++){
          const x=.771+.422*i
          disk(x,y,z+.066,.19,m.red)
          sign(i+1,x,y,z+.072,.264,.296,white)
       }
    }
    function station(q){
       const {x,z,w,d,t,entry:E,glass:g}=q,H=g?3.913:3.408,D=d/2,W=w/2
       G(x,height(x,z),z,t,()=>{
          const depth=g?4.774:3.547
          if(far){
             B(0,H*.462,0,w,H+.36,d,g?green:trim)
             B(0,H+.942,0,g?5.363:3.84,g?4.454:2.112,d,g?slate:shade)
             return
          }
          B(0,-.066,0,w+.076,.361,d+.041,0x86817a)
          // Verdi Square. The glass pavilion's south entrance is set
          // back from the slanted edge of the public paving.
          if(g)B(0,-.146,D+1.71,2*E+.52,.28,3.38,0x968e82)
          for(let s of both){
             G(0,0,D*s,s<0?pi:0,()=>{
                if(near){
                   // View from both streets. Outer doors lead up to the fare gates.
                   for(let j of both){
                      const X=j*(W-.739)
                      B(X,1.541,-depth/2,1.184,3.326,depth-.165,0xb6ac94)
                      B(X,1.542,-depth/2,.916,3.089,depth-.192,0x543d2b)
                      for(let i=0;i<4;i++)B(X-j*.597,.691+i*.521,-depth/2,.057,.104,depth-.168,0x819488)
                      B(j*3.414,2.011,-depth,.142,4.027,.162,green)
                      B(j*3.239,1.621,-depth+.26,1.912,3.12,.156,0x454d47)
                      F(j*3.238,1.911,-depth+.357,1.681,1.435,0x76908a)
                      B(j*3.236,1.136,-depth+.41,1.732,.073,.289,0xc7c4b2)
                      sign(j>0?'Tickets':'Exit',j*3.25,2.767,-depth+.356,1.414,.266)
                   }
                   B(0,1.576,-depth-2.274,w-.124,3.183,.135,0x293a3c)
                   for(let j=-2;j<=2;j++){
                      const X=j*1.059
                      B(X,.753,-depth+.243,.245,1.116,.662,0x838481)
                      B(X,1.259,-depth+.518,.281,.277,.295,0x22272c,0,.037)
                      F(X,1.265,-depth+.672,.191,.11,j%2?0x78ce70:0x4cbb66)
                      sign('TAP',X,1.184,-depth+.681,.209,.076)
                      if(j<2){
                         B(X+.554,.784,-depth+.422,.829,1.114,.06,m.glass)
                         rod(X,.981,-depth+.557,X+.931,.98,-depth+.557,.032,0xaaa9a0,6)
                      }
                      B(X,3.041,-depth+.931,.684,.057,.094,m.led)
                   }
                   B(0,2.605,-depth-.383,4.839,.566,.14,iron)
                   sign(s<0?'Downtown & Brooklyn':'Uptown & The Bronx',0,2.606,-depth-.307,3.335,.319,white)
                   const V=E+.411
                   for(let j of both){
                      B(j*E,1.313,-.033,.167,2.49,.237,green)
                      B(j*V,1.337,-.031,.754,2.436,.066,m.glass)
                      B(j*(V+.412),1.375,-.029,.087,2.592,.172,bronze)
                      B(j*V,1.123,.026,.681,.072,.126,brass)
                   }
                   subwaySign(2.813,.135)
                }else F(0,1.772,.013,4.842,3.419,green)
                if(g){
                   B(0,3.241,0,w,.241,.191,green)
                   for(let j of both){
                      const K=(W+2.531)/2
                      B(j*K,.562,0,W-2.522,1.133,.123,0xbba884)
                      tile(j*K,2.096,-.008,W-2.571,2.101,m.glass,green)
                      if(near){
                         B(j*K,2.234,.104,1.207,.721,.125,iron)
                         sign(j<0?'Uptown':'Downtown',j*K,2.329,.183,1.04,.183,white)
                         for(let t=-1;t<=1;t++){
                            disk(j*K+t*.277,2.074,.176,.118,m.red,10)
                            sign(t+2,j*K+t*.277,2.074,.18,.184,.156,white)
                         }
                      }
                      for(let k=0;k<4;k++)B(j*(2.524+k*(W-2.524)/3),1.621,.061,.088,3.238,.173,green)
                   }
                   tile(0,4.464,.015,5.867,2.355,m.glass,green)
                   for(let j=-2;j<=2;j++)B(j*1.451,4.377,.026,.107,2.21,.137,green)
                   for(let j of both){
                      const a=j*2.91,b=j*W
                      patch([[a,3.227,.008],[b,3.227,.008],[a,5.818,.008],[a,5.818,.008]],m.metal,0x304c43)
                   }
                   B(0,5.614,0,6.177,.217,.254,green)
                   for(let j=0;j<12;j++){
                      const p=i=>[2.981*cos(i*pi/12),5.596+2.514*sin(i*pi/12),.089]
                      patch([p(j),p(j+1),[0,5.597,.089],[0,5.597,.089]],m.glass,green)
                   }
                   for(let j=-2;j<=2;j++){
                      const x=j*1.17,h=2.517*sqrt(1-(x/2.988)**2)
                      B(x,5.561+h/2,.124,.081,h,.144,green)
                   }
                   arch(0,5.643,.187,5.943,2.449,.316,copper,.146,14)
                   disk(0,6.893,.251,.775,white,28)
                   disk(0,6.893,.264,.709,0x245280,28)
                   sign('72',0,6.913,.278,1.041,.892,white)
                   if(near)for(let j=-3;j<=3;j++){
                      const x=j*1.076
                      rod(x,3.124,.092,x,5.469,.127,.019,iron,5)
                      if(abs(j)===3)lantern(x,2.709,.323,.472)
                   }
                }else{
                   const sand=0xd7bd93
                   for(let j of both){
                      const width=W-2.083
                      brick(j*(W-width/2),1.829,0,width,3.777,sand)
                      B(j*(W-width/2),.306,.044,width,.746,.163,0x917b64)
                      B(j*2.557,2.453,.095,.804,5.131,.481,trim)
                      B(j*2.577,4.544,.118,.987,.349,.527,cream)
                      for(let k=0;k<2;k++)pane(j*(3.389+k*.973),2.566,.065,.829,.704)
                      B(j*4.023,2.114,.081,2.16,.128,.213,cream)
                      patch([[j*W,3.496,-.041],[j*1.738,5.212,-.041],[j*1.738,3.496,-.041],[j*W,3.496,-.041]],m.brick,sand)
                      if(!near)continue
                      for(let i=0;i<8;i++)B(j*2.503,.407+i*.523,.257,i%2 ? .798:.628,.492,.199,cream)
                      for(let k=0;k<2;k++){
                         const x=j*(2.65-k*.538)
                         cy(x,5.199,.016,.123,.114,.486,cream,7)
                         gem(x,5.641,.017,.224,.296,.222,shade)
                      }
                      lantern(j*2.287,2.759,.541,.791)
                   }
                   B(0,4.978,.079,5.826,.953,.483,sand)
                   B(0,5.391,.102,5.917,.136,.491,cream)
                   for(let j=0;j<13;j++){
                      const p=(i,v)=>[2.189*cos(i*pi/13),3.14+v*1.491*sin(i*pi/13),.058]
                      patch([p(j,1),p(j+1,1),p(j+1,0),p(j,0)],m.glass,green)
                   }
                   arch(0,3.149,.41,4.172,1.442,.34,cream,.284,14)
                   for(let j=-2;j<=2;j++){
                      const h=1.432*sqrt(1-(j*.405)**2)
                      B(j*.809,3.139+h*.5,.111,.058,h,.081,green)
                   }
                   disk(0,5.431,.297,1.261,sand,24)
                   arch(0,5.449,.326,2.48,1.237,.456,cream,.112,17)
                   B(0,5.703,.327,.421,.829,.105,cream)
                   B(0,5.703,.327,.832,.461,.113,cream)
                   sign('72',0,5.714,.396,.548,.39,0x395876)
                   gem(0,4.668,.438,.189,.355,.115,trim)
                   for(let j of both)B(j*.618,3.233,.153,1.369,.119,.234,green,0,0,-j*.326)
                }
             })
             G(s*W,0,0,s*half,()=>{
                if(!g){
                   // Masonry starts on the raised station sill.
                   brick(0,1.8285,0,d,3.428,0xceb48e)
                   B(0,.339,.047,d,.72,.193,0x938474)
                   B(0,3.352,.052,d,.165,.251,cream)
                   for(let j=0;j<4;j++){
                      const x=(j-1.5)*d/4
                      B(x-d/8,1.719,.064,.289,3.478,.277,trim)
                      B(x,2.389,.1,2.839,.128,.288,cream)
                      for(let i=-1;i<=1;i++)pane(x+.893*i,2.919,.096,.747,.781)
                   }
                }else{
                   B(0,.711,0,d,1.403,.216,0xa79576)
                   tile(0,2.37,0,d,1.989,m.glass,green)
                   B(0,3.256,.076,d,.213,.316,green)
                   for(let j=0;j<=15;j++)B((j/15-.5)*d,1.876,.046,.147,3.168,.211,green)
                }
             })
             const a=g?3.012:1.217,b=W+.23,h=g?5.662:5.077,k=g?3.31:3.527
             B(s*(a+b)/2,(h+k)/2,0,hypot(b-a,h-k),.178,d+.47,g?0x445a4e:0x847656,0,0,-s*atan2(h-k,b-a))
             if(near)for(let j=0;j<=24;j++)B(s*(a+b)/2,(h+k)/2+.097,(j/24-.5)*d,hypot(b-a,h-k),.051,.042,g?green:shade,0,0,-s*atan2(h-k,b-a))
          }
          if(g){
             for(let j=0;j<12;j++){
                const p=(i,v)=>[3.068*cos(i*pi/12),5.607+2.503*sin(i*pi/12),v]
                patch([p(j,-D),p(j,D),p(j+1,D),p(j+1,-D)],m.glass,green)
                if(near)slope(p(j,-D),p(j,D),green,.036,4)
             }
             if(near)for(let j=0;j<13;j++){
                const z=(j/12-.5)*d
                arch(0,5.605,z,5.997,2.47,.066,green,.063,9)
                if(j%2===0)for(let i of both)B(i*2.913,3.289,z,.193,6.663,.162,green)
             }
          }else{
             B(0,5.34,0,2.637,.854,d-.687,0x403c35)
             B(0,5.851,0,2.836,.195,d-.603,0x746044)
             if(near)for(let j=0;j<32;j++)B(0,5.337,(j-15.5)*.452,2.72,.686,.058,copper)
          }
       })
    }
    function square(){
       if(far)return
       const garden=(p,c)=>{
          const [u,v]=p.reduce(([x,z],[a,b])=>[x+a/p.length,z+b/p.length],[0,0])
          const pt=q=>[q[0],height(...q)+.112,q[1]]
          for(let i=0;i<p.length;i++){
             const a=p[i],b=p[(i+1)%p.length]
             patch([pt(a),pt(b),pt([u,v]),pt([u,v])],m.stone,c)
             const f=line(a,b),n=round(f.w/1.933)||1
             for(let j=0;j<n;j++){
                const [x,z]=f.at(f.w*((j+.5)/n-.5),0)
                G(x,height(x,z),z,f.t,()=>{
                   const w=f.w/n
                   B(0,.071,0,w+.018,.261,.246,0x7e7264)
                   if(!near)return
                   B(0,1.063,0,w,.042,.044,iron)
                   B(-w/2,.691,0,.073,1.087,.076,iron)
                   const count=round(w/.146)||1
                   for(let k=0;k<count;k++){
                      const u=w*((k+.47)/count-.5)
                      for(let t of [0,pi])F(u,.656,0,.024,.951,iron,t)
                   }
                   if(j%3===1){
                      const inner=p===eastGarden?1:-1
                      for(let j=0;j<3;j++)G(0,.567,inner*.568,j*1.057,()=>tile(0,0,0,1.756,.878,m.foliage,0x738e3a))
                   }
                })
             }
          }
       }
       add(function eastBed(){garden(eastGarden,0x708041)})
       add(function groveBed(){garden(grove,0x5b6f33)})
       G(6.843,height(6.843,-63.522),-63.522,0,()=>add(function statue(){
          const marble=0xd3cec1,c=0xbab5a7
          for(let [y,h,a,b] of [[.227,.612,3.457,3.465],[.643,.303,3.187,3.167],[1.167,.793,2.892,2.417],[1.771,.43,2.718,2.68],[3.032,2.227,1.541,1.332],[4.278,.342,1.39,1.6],[4.771,.678,1.588,1.393],[5.255,.373,1.433,1.803],[5.555,.245,1.796,1.765]]){
             cy(0,y,0,a,b,h,y>4?marble:c,near?18:10)
          }
          function figure(x,y,z,f){
             const body=(Y,r,R,h)=>cy(x,y+Y*f,z,r*f,R*f,h*f,marble,7)
             body(.451,.341,.272,.913);body(1.29,.283,.242,.924)
             gem(x,y+1.675*f,z,.427*f,.407*f,.269*f,marble)
             k.sphere(x,y+2.093*f,z,.161*f,.228*f,.191*f,marble)
             gem(x,y+2.191*f,z,.211*f,.157*f,.229*f,c)
             for(let i of both){
                const X=x+i*.312*f
                rod(X,y+1.702*f,z,X+i*.047*f,y+1.298*f,z+.165*f,.119*f,marble,6)
                rod(X+i*.047*f,y+1.298*f,z+.165*f,x+i*.198*f,y+(1.206+.37*(i>0))*f,z+.304*f,.101*f,c,6)
                if(near)for(let j=0;j<3;j++)rod(x+i*j*.071*f,y+.215*f,z+.243*f,x+i*j*.078*f,y+1.151*f,z+.22*f,.054*f,marble,5)
             }
          }
          figure(0,5.602,0,1.188)
          if(near)for(let j=0;j<4;j++)G(0,0,0,pi*(.25+j*.5),()=>{
             B(0,1.973,1.957,1.112,.217,1.124,marble)
             figure(0,2.085,1.852,.937)
             gem(0,1.373,2.793,.221,.197,.105,cream)
          })
          G(0,0,0,-1.009,()=>sign('VERDI',0,4.679,1.613,1.736,.378,shade))
       }))
       for(let [x,z,t] of trees){
          G(x,height(x,z),z,0,()=>add(function canopy(){
             cy(0,t*.211,0,.294,.145,t*.456,0x564737,7)
             for(let j=0;j<5;j++){
                const A=j*2.414,radius=t*(.156+r()*.11)
                const X=cos(A)*radius,Y=t*(.533+.213*r()),Z=sin(A)*radius
                if(near)rod(0,t*.334,0,X,Y,Z,.103,0x514538,5)
                G(X,Y,Z,A,()=>{
                   for(let k=0;k<(near?13:4);k++){
                      const w=t*(.267+r()*.192)
                      G((r()-.5)*w*.736,(r()-.429)*w*.554,(r()-.5)*w*.739,r()*pi,()=>{
                         tile(0,0,0,w,w*.979,m.foliage,r()>.427?0xb5cc82:0xe0dd9a)
                         if(near)patch([[-w*.411,.081,-w*.411],[-w*.411,.081,w*.411],[w*.411,.081,w*.411],[w*.411,.081,-w*.411]],m.foliage,0x949e64)
                      })
                   }
                })
             }
          }))
       }
       if(!near)return
       for(let p of seats)add(function benches(){
          const f=line(...p),n=round(f.w/2.157)
          for(let i=0;i<n;i++){
             const [x,z]=f.at(f.w*((i+.5)/n-.5),0)
             G(x,height(x,z),z,f.t,()=>{
                const w=f.w/n-.071
                for(let j of both){
                   B(j*w*.389,.227,0,.053,.494,.434,iron)
                   B(j*w*.389,.621,-.204,.072,.623,.055,iron,0,-.33)
                }
                for(let j=0;j<4;j++){
                   B(0,.478,.203-j*.107,w,.054,.09,green)
                   B(0,.58+j*.097,-.179-j*.032,w,.088,.03,green,0,-.279)
                }
             })
          }
       })
       add(function lanterns(){
          for(let [x,z] of [[11.778,-15.148],[-6.815,-61.277],[-17.898,-52.467],[15.681,35.716]]){
             const y=height(x,z)
             rod(x,y,z,x,y+3.791,z,.057,green,8)
             cy(x,y+.331,z,.138,.085,.761,green,8)
             lantern(x,y+4.155,z,1.067)
          }
          G(8.829,height(8.829,-19.416),-19.416,-.421,()=>{
             B(0,1.131,0,1.711,.934,.079,green)
             for(let i of both)B(i*.601,.855,0,.054,1.726,.074,green)
             sign('Verdi Square',0,1.257,.047,1.471,.265,white)
             sign('Giuseppe Verdi',0,.988,.047,1.216,.129,cream)
             sign('1906',0,.818,.047,.367,.113,cream)
          })
       })
    }
    function archPanel(x,y,z,w,h,metal=iron){
       F(x,y*.503,z,w,y,metal)
       pane(x,y*.47,z+.022,w-.157,y*.875)
       const n=near?10:5
       for(let i=0;i<n;i++){
          const p=j=>[x+w*.5*cos(j*pi/n),y+h*sin(j*pi/n),z+.048]
          patch([p(i),p(i+1),[x,y,z+.048],[x,y,z+.048]],m.stone,0x363b3a)
          if(near&&w>4&&i>0){
             const [a,b]=p(i),l=hypot(a-x,b-y)
             F((a+x)*.5,(b+y)*.5,z+.064,l,.067,shade,0,0,atan2(b-y,a-x))
          }
       }
       if(!near)return
       arch(x,y,z+.139,w,h,.113,trim,.177,11)
       for(let s of both){
          const X=x+s*w*.166
          B(X,y*.453,z+.051,.057,y*.924,.085,metal)
          B(x+s*(w/2+.072),y*.47,z+.034,.178,y*1.064,.216,trim)
          F(X,y+h*.385,z+.062,.033,h*.739,shade)
       }
       F(x,y-.443,z+.05,w,.102,metal)
       gem(x,y+h+.079,z+.129,.207,.261,.182,cream)
    }
    function doubleDoor(x,w,name,c=green,light=brass){
       F(x,1.597,.213,w,3.197,c)
       for(let s of both){
          const X=x+s*w*.223
          pane(X,1.491,.227,w*.408,2.467)
          F(X,1.043,.258,w*.419,.061,c)
          B(x+s*.144,1.25,.287,.031,.557,.083,light)
          F(X,.367,.245,w*.422,.34,c)
       }
       B(x,3.033,.237,w+.088,.493,.118,c)
       sign(name,x,3.057,.311,w*.906,.314,light)
    }
    function mansion(){
       // The window surrounds, ironwork and curved corner bays contain
       // tens of thousands of faces. Keep their original order per wall.
       const alabaster=0xe3ddd0,sand=0xc0b198,gray=0x706f6d,zinc=0x70787c
       const p=[[-126.08,-94.29],[-61.052,-95.18],[-58.229,-102.68],[-74.36,-151.329],[-79.713,-157.833],[-127.53,-157.134],[-128.427,-97.271]]
       const ring=[],faces=new Set(),notch=(a,b,gaps)=>{
          const f=line(a,b)
          ring.push(a)
          for(let [u,v,l] of gaps){
             const A=f.at(u-f.w*.5,0),B=f.at(v-f.w*.5,0)
             faces.add(ring.length-1)
             ring.push(A,f.at(u-f.w*.5+1.465,-l),f.at(v-f.w*.5-1.465,-l),B)
          }
          faces.add(ring.length-1)
       }
       notch(p[0],p[1],[[12.084,22.957,10.841],[38.114,48.844,11.813]])
       ring.push(p[2])
       const f=line(p[2],p[3])
       ring.push(f.at(-5.613,0),f.at(-4.713,-17.972),f.at(4.711,-17.972),f.at(5.614,0))
       faces.add(ring.length-5);faces.add(ring.length-1)
       ring.push(p[3])
       notch(p[4],p[5],[[10.567,18.61,9.916],[29.421,37.477,10.028]])
       ring.push(p[6])
       // Five light courts divide the visible elevations above a continuous stone base.
       G(0,height(-63.231,-118),0,0,()=>{
          const base=9.817,cornice=55.884
          if(far){
             skew(p,-.882,base,sand,2)
             skew(ring,base,cornice,alabaster,12)
          }else{
             roof(p,base,shade)
             faceLoop(p,(w,i)=>add(function storefront(){
                stone(0,4.365,0,w,10.91,sand)
                if(i%2)return
                const n=[13,0,11,0,11,0,4][i]
                const dx=w/n
                if(near){
                   for(let j=0;j<21;j++)F(0,.194+j*.454,.021,w,.039,shade)
                   B(0,.213,.048,w,.697,.286,0x857665)
                   B(0,8.632,.139,w,.336,.562,cream)
                }
                for(let j=0;j<n;j++){
                   const x=(j+.5-n*.5)*dx,Y=6.277
                   if((j===0&&i===2)||(j===n-1&&i===0)||i===6)continue
                   if(!near){pane(x,4.116,.031,dx*.626,6.72);continue}
                   const main=i===2&&j===5||i===0&&j===5
                   const name=i===2?(main?'THE ANSONIA':j<5?'SEPHORA':'TD Bank'):i===0?(main?'2109 BROADWAY':j<5?'Mount Sinai':'SEPHORA'):'CAFÉ'
                   const c=main?green:name==='TD Bank'?0x156044:iron
                   archPanel(x,Y,.053,dx*.682,1.52,c)
                   if(j%3===2||main){
                      doubleDoor(x,dx*.677,name,c,main?brass:white)
                      for(let s of both)lantern(x+s*dx*.384,2.821,.568,.796)
                   }else{
                      F(x,.32,.217,dx*.631,.554,c)
                      F(x,3.36,.222,dx*.658,.481,c)
                      if(j%3===1)sign(name,x,3.383,.239,dx*.611,.298,white)
                      if(name==='SEPHORA'){
                         B(x,3.131,.169,dx*.659,.063,.193,cream)
                         B(x,3.607,.169,dx*.659,.063,.193,cream)
                      }
                      const mult=dx*.596,id=name==='SEPHORA'?j%2:2
                      tile(x,1.844,.161,mult,2.551,m.display,white,(id+.004)/3,0,(id+.996)/3,1)
                      for(let s of both)B(x+s*mult*.326,1.846,.174,.053,2.531,.069,c)
                      tile(x,1.844,.223,mult,2.551,m.glass,white)
                   }
                   if(main){
                      B(x,3.711,1.951,dx*1.177,.181,4.101,0x263b31)
                      B(x,3.849,3.947,dx*1.177,.54,.128,green)
                      sign(name,x,3.849,4.022,dx,.358,brass)
                      for(let s of both)rod(x+s*dx*.441,.012,3.733,x+s*dx*.441,3.87,3.733,.05,bronze,6)
                   }
                }
             }))
          }
          // Intersect adjacent inward offset lines to keep the roof deck within the mansard.
          const inset=ring.map((a,i)=>{
             const prev=line(ring[(i+ring.length-1)%ring.length],a),next=line(a,ring[(i+1)%ring.length])
             const d=3.913/max(.651,1+cos(next.t-prev.t))
             return [a[0]-d*(sin(prev.t)+sin(next.t)),a[1]-d*(cos(prev.t)+cos(next.t))]
          })
          faceLoop(ring,(w,i)=>add(function ironwork(){
             const decorated=faces.has(i)
             if(!far){
                const n=max(1,round(w/3.287)),dx=w/n
                facade(0,(base+cornice)*.5,0,w,cornice-base,n,12,decorated?alabaster:sand)
                if(decorated){
                   for(let Y of [9.592,17.534,43.726,55.477]){
                      B(0,Y,.218,w+.097,.303,.824,cream)
                      if(near){
                         B(0,Y-.251,.121,w+.089,.174,.531,shade)
                         B(0,Y+.253,.172,w+.098,.138,.742,trim)
                         for(let j=0;j<n;j++){
                            const x=(j+.5-n*.5)*dx
                            for(let s of both)B(x+s*dx*.331,Y-.543,.174,.191,.577,.481,trim,0,-.451)
                         }
                      }
                   }
                   if(near){
                      for(let Y of [9.761,17.664,43.953])rail(0,Y,.612,w,.79,Y<18)
                      for(let j=0;j<n;j++){
                         const x=(j+.5-n*.5)*dx
                         for(let l=0;l<12;l++){
                            const y=base+(l+.5)*(cornice-base)/12
                            F(x,y+1.353,.023,dx*.731,.16,trim)
                            F(x,y+1.435,.037,dx*.778,.064,cream)
                            if(l===2||l===8||l===11){
                               for(let s of both)F(x+s*dx*.165,y+1.581,.054,dx*.382,.112,trim,0,0,-s*.226)
                               B(x,y+1.603,.135,.252,.392,.201,cream)
                            }
                            for(let s of both)F(x+s*dx*.314,y,.049,.122,2.561,s===1?0xc9b9a1:0x9e9381)
                            if(l===4||l===6||l===9)F(x,y-1.304,.069,dx*.788,.119,trim)
                            if((l===5||l===7||l===3)&&j%3!==2){
                               const W=dx*.809
                               B(x,y-1.264,.252,W,.118,.614,trim)
                               for(let t of both)F(x+t*W*.49,y-.897,.299,.545,.046,iron,half)
                               F(x,y-1.161,.569,W,.046,iron)
                               F(x,y-.523,.557,W,.049,iron)
                               for(let k=-5;k<=5;k++)F(x+k*W*.093,y-.9,.556,.023,.731,iron)
                            }
                         }
                      }
                      for(let t of both){
                         B(t*(w/2-.251),32.317,.061,.416,45.087,.297,trim)
                         for(let j=0;j<54;j++)F(t*(w/2-.251),10.591+j*.812,.217,.473,.069,shade)
                      }
                   }
                }
             }
             // Sculpt the convex mansard separately on every return.
             if(!decorated||far)return
             const N=round(w/3.114)
             for(let j=0;j<N;j++){
                const x=(j+.5-N/2)*w/N
                B(x,57.486,.212,1.913,2.857,.861,trim)
                pane(x,57.446,.667,1.281,2.181)
                if(!near)continue
                arch(x,58.608,.73,1.516,.861,.421,cream,.133,7)
                B(x,61.536,-.987,1.448,2.024,1.523,trim)
                pane(x,61.484,-.206,.998,1.531)
                gem(x,59.763,.43,.209,.409,.131,cream)
                if(j%2===0)disk(x,64.142,-1.877,.426,iron,11)
             }
          }))
          add(mansard)
          function mansard(){
             const section=far?[[55.844,0],[65.89,1]]:[[55.844,0],[58.921,.052],[62.327,.29],[64.811,.71],[65.89,1]]
             for(let i=0;i<ring.length;i++){
                const k=(i+1)%ring.length
                const point=(i,j)=>{
                   const [h,f]=section[j]
                   return [ring[i][0]*(1-f)+inset[i][0]*f,h,ring[i][1]*(1-f)+inset[i][1]*f]
                }
                for(let j=0;j<section.length-1;j++)patch([point(i,j),point(k,j),point(k,j+1),point(i,j+1)],m.metal,zinc)
             }
             roof(inset,65.89,0x767471)
             if(!far)faceLoop(inset,w=>B(0,65.942,.013,w,.311,.513,copper))
          }
          for(let [x,z] of [[-60.166,-99.217],[-77.585,-154.177]]){
             G(x,0,z,0,()=>add(function cornerTower(){
                const n=near?18:12
                const profile=[[55.936,4.196],[58.75,4.138],[61.933,3.849],[64.732,2.572],[65.682,1.86],[66.657,1.969],[67.717,2.604],[68.571,2.571],[69.112,1.369]]
                if(far){
                   for(let i=0;i<10;i++)G(0,0,0,tau*i/10,()=>{
                      facade(0,27.87,3.928,2.565,56.186,1,14,alabaster)
                   })
                   for(let y of [9.622,17.41,43.657,55.661])cy(0,y,0,4.112,4.318,.477,trim,10)
                   cy(0,60.737,0,4.127,2.136,10.129,zinc,9)
                   cy(0,67.268,0,1.96,2.379,3.261,copper,8)
                   return
                }
                for(let start=0;start<n;start+=3)add(function towerBays(){
                   for(let i=start;i<start+3;i++)bay(i)
                })
                function bay(i){
                   const theta=tau*i/n,w=2*4.142*Math.tan(pi/n)
                   G(0,0,0,theta,()=>{
                      stone(0,4.238,4.096,w+.018,9.579,sand)
                      if(i%2===0){
                         if(near){
                            archPanel(0,6.621,4.19,w*.853,.896,iron)
                            for(let j=0;j<3;j++)F(0,1.121+j*2.123,4.31,w*.877,.106,shade)
                         }else pane(0,4.032,4.158,w*.786,6.797)
                      }else if(near){
                         for(let j=0;j<20;j++)F(0,.194+j*.454,4.147,w,.034,shade)
                         for(let j=0;j<12;j++)F(0,11.866+j*3.817,4.158,w,.108,trim)
                      }
                      if(near){
                         if(i%2===0)for(let level=0;level<12;level++){
                            const y=9.028+(level+.5)*46.946/12
                            for(let t of both)F(t*w*.328,y,4.166,.104,2.62,shade)
                            F(0,y-1.342,4.185,w*.886,.103,cream)
                            F(0,y+1.367,4.186,w*.901,.189,trim)
                            if(level%4===2){
                               for(let t of both)F(t*w*.19,y+1.54,4.18,w*.483,.098,cream,0,0,-t*.254)
                               F(0,y+1.54,4.203,.176,.301,shade)
                            }
                         }
                         for(let y of [10.019,17.698,29.351,44.005,56.032]){
                            const u=w*1.071
                            F(0,y+.726,4.422,u,.061,iron)
                            for(let j=-2;j<=2;j++)F(j*.191*u,y+.322,4.421,.024,.77,iron)
                            if(i%2===1)B(0,y-.911,4.199,.223,.849,.433,trim,0,-.248)
                         }
                      }
                      if(i%2===0)facade(0,32.488,4.121,w+.021,46.946,1,12,alabaster)
                      else stone(0,32.488,4.121,w+.021,46.946,alabaster)
                      for(let j=0;j<profile.length-1;j++){
                         const [y,z]=profile[j],[Y,Z]=profile[j+1]
                         const a=Math.tan(pi/n)
                         patch([[-a*z,y,z],[a*z,y,z],[a*Z,Y,Z],[-a*Z,Y,Z]],m.metal,j>3?copper:0x9c9f9e)
                      }
                      if(near&&i%3===0){
                         panel(0,57.971,4.191,1.344,2.419)
                         arch(0,59.114,4.264,1.506,.796,.319,cream,.148,7)
                         disk(0,62.212,3.908,.589,trim,12)
                         disk(0,62.212,3.926,.417,iron,12)
                      }
                   })
                }
                add(function towerRings(){
                   for(let y of [9.622,17.41,28.984,43.657,55.661])cy(0,y,0,4.269,4.51,.477,trim,n)
                   cy(0,69.08,0,1.38,1.42,.107,copper,n)
                })
             }))
          }
          if(near)add(function rooftop(){
             for(let i=0;i<5;i++){
                const x=-117.718+5.241*i
                B(x,66.394,-126.281,3.274,1.141,5.018,0x978f80)
                for(let j of both)cy(x,67.068,-126.281+j*1.147,.909,.909,.195,slate,9)
             }
          })
       })
    }
    function bank(){
       const p=[[-7.81,-95.3],[12.975,-95.236],[13.14,-157.538],[-25.71,-157.634]]
       const c=0xd1c2ac
       G(0,height(1,-96),0,0,()=>{
          if(far)skew(p,-.622,35.3,c,9)
          const top=[[-4.4,-101.714],[7.783,-101.593],[7.858,-151.55],[-17.97,-151.55]]
          roof(top,41.82,0x9c6448)
          faceLoop(p,(w,i)=>add(function bankFront(){
             const u=(i+1)%4
             const proj=([X,Z])=>{
                const f=line(p[i],p[u]),x=X-f.x,z=Z-f.z
                return [x*cos(f.t)-z*sin(f.t),41.82,x*sin(f.t)+z*cos(f.t)]
             }
             patch([[-w/2,35.254,0],[w/2,35.254,0],proj(top[u]),proj(top[i])],m.brick,0xa04c2d,[0,0,w/2.5,0,w/3,3,0,3])
             if(far)return
             const n=[5,18,8,14][i],N=[1,5,1,3][i],dx=w/n
             stone(0,17.423,0,w,35.814,c)
             facade(0,32.966,.016,w,4.648,n*2,1,c)
             for(let h of [4.177,19.184,22.516,30.338,35.112])B(0,h,.076,w,.315,.693,trim)
             if(near){
                for(let j=0;j<50;j++)F(0,.297+j*.646,.037,w,.047,shade)
                for(let j=0;j<=n;j++)F(-w/2+j*dx,25.779,.029,.054,10.464,shade)
             }
             for(let j=0;j<n;j++){
                const x=(j+.5)*dx-w/2
                pane(x,26.41,.059,dx*.612,6.959)
                pane(x,20.737,.066,dx*.34,1.749)
                if(near){
                   B(x-dx/2,26.377,.113,.541,7.518,.26,c)
                   F(x,26.299,.151,dx*.677,.587,iron)
                   for(let s of both)F(x+s*dx*.107,26.436,.149,.054,6.967,iron)
                   for(let t=-3;t<=3;t++)F(x+t*.267,23.248,.143,.096,.861,cream)
                   F(x,23.704,.174,dx*.577,.157,trim)
                }
             }
             for(let j=0;j<N;j++){
                let x=(j+.5-N/2)*(i===3?17.43:10.546)
                if(i===2)x-=9.916
                const W=i===0?7.244:5.961
                archPanel(x,12.313,.143,W,3.592,iron)
                if(near){
                   for(let side of both){
                      const X=x+side*(W*.5+1.062)
                      disk(X,13.549,.175,.659,trim)
                      disk(X,13.549,.201,.532,shade)
                      disk(X,13.549,.229,.438,cream)
                      for(let j=0;j<8;j++){
                         const a=j*pi*.25
                         F(X+.219*cos(a),13.549+.219*sin(a),.235,.294,.116,trim,0,0,a)
                      }
                      gem(X,13.549,.267,.111,.116,.125,brass)
                   }
                   for(let j=0;j<=10;j++)F(x+W*(j/10-.5),8.042,.258,.056,8.623,shade)
                   for(let j=0;j<8;j++)F(x,4.619+j*.953,.246,W,.07,shade)
                   for(let t of both)B(x+t*(W*.5+.379),9.77,.143,.436,9.359,.479,trim)
                   rod(x,16.295,.423,x,19.426,3.294,.052,bronze,6)
                   if(j%2===0){
                      for(let k=0;k<6;k++){
                         const P=(l,d)=>[x+.069*sin(l*1.28+d)+.094*d,17.92+.24*l-1.941*d,1.921+l*.219+.034*d]
                         patch([P(k,0),P(k+1,0),P(k+1,1),P(k,1)],m.metal,k===0||k===5?brass:green)
                      }
                   }
                   gem(x,16.128,.44,.658,.938,.358,cream)
                   B(x,4.263,.28,W+.867,.417,.72,trim)
                }
                if(j===Math.floor(N/2)){
                   if(near){
                      doubleDoor(x,3.783,'Apple Bank',0x254335,white)
                      B(x,3.401,.284,4.426,.294,.539,bronze)
                      B(x,3.591,.283,4.621,.073,.614,brass)
                      for(let s of both){
                         B(x+s*2.009,1.719,.319,.187,3.447,.344,bronze)
                         lantern(x+s*2.521,2.701,.447,.73)
                      }
                   }
                   sign('CENTRAL SAVINGS BANK',x,18.116,.143,9.688,.689,0x66594a)
                }
             }
             if(!i){
                B(0,30.426,.551,w-1.574,.894,.278,iron)
                sign('Apple Bank',0,30.419,.722,13.533,.749,white)
             }
          }))
          add(function bankRoof(){
             mass(-6.374,-146.141,8.412,7.722,40.919,49.871,c,2)
          })
       })
    }
    function marquee(){
       const w=14.544
       B(0,4.71,2.467,w,1.862,5.069,0x332c25)
       B(0,3.738,2.518,w+.467,.217,5.237,iron)
       B(0,5.74,2.518,w+.337,.217,5.237,iron)
       F(0,4.718,5.016,w,1.643,0x9a1e18)
       if(!near)return
       k.night?.canopy(0,3.435,2.519,w,4.93,0xffd39c,.927)
       for(let x of [-5.472,0,5.472])k.night?.light(x,4.421,5.337,0xff7454,.784,'store')
       for(let s of both)G(s*w/2,4.698,2.519,s*half,()=>{
          F(0,0,.018,4.896,1.641,0x8a1115)
          sign('Beacon Theatre',0,.138,.027,4.467,.753,white)
          sign('THE ART OF LIVE',0,-.479,.028,3.432,.206,brass)
       })
       for(let j=0;j<37;j++){
          const x=(j-18)*.391
          F(x,4.706,5.025,.21,1.553,j%4===1?0x9c351b:0xb2361d,0,0,-.166)
          F(x,3.755,5.142,.068,.068,m.light)
       }
       sign('Beacon Theatre',0,4.839,5.047,10.091,1.176,white)
       sign('THE ART OF LIVE',0,4.13,5.053,6.731,.287,brass)
       B(0,6.217,4.962,7.619,.886,.071,0x47382a)
       sign('Beacon Theatre',0,6.233,5.016,7.108,.947,brass)
       for(let j=0;j<12;j++){
          const z=(j+.5)*.418
          B(0,3.591,z,w,.058,.041,bronze)
          for(let i=-13;i<=13;i++)F(i*.531,3.547,z,.076,.076,m.light,0,half)
       }
       for(let j=-3;j<=3;j++)doubleDoor(j*1.951,1.686,j===0?'Tickets':abs(j)===2?'Beacon Theatre':'',bronze,brass)
       for(let i of both){
          B(i*7.477,1.987,.213,.543,4.101,.752,brass)
          lantern(i*7.458,2.391,.779)
          rod(i*5.816,5.772,3.83,i*5.816,8.763,.2,.062,iron,6)
       }
       for(let i=-2;i<=2;i++){
          const a=i*.616
          G(.958*sin(a),0,.686+.78*cos(a),a,()=>{
             B(0,.544,0,.659,1.147,.124,0x715137)
             F(0,.551,.067,.496,.799,brass)
             tile(0,1.683,.022,.639,1.079,m.glass,white)
             B(.304,1.69,.018,.062,1.306,.072,brass)
             B(0,2.329,0,.757,.357,.189,bronze)
             if(i===0)sign('Tickets',0,2.344,.111,.623,.142)
          })
       }
       cy(0,2.549,.722,1.289,.394,.393,brass,10)
    }
    function beaconHotel(){
       const lo=height(...entry),c=0xb58965
       G(0,lo,0,0,()=>{
          const p=[[-51.2,-237.6],[-37.23,-192.23],[12.95,-192.48],[12.74,-237.92]]
          skew(p,-1.147,24.857,0xa27960,5)
          const a=p[0],b=p[1]
          skew([a,b,[-20.65,-192.28],[-26.661,-237.765]],24.857,45.89,c,6)
          skew([[-49.297,-232.46],[-37.837,-194.65],[-20.618,-194.66],[-26.864,-232.494]],45.89,73.828,c,8)
          mass(-38.313,-224.993,18.882,11.482,73.828,85.37,c,3)
          mass(-12.12,-232.714,11.382,6.118,24.858,44.817,0x8b7868,4)
          const south=[[-37.23,-192.23],[-32.229,-176.16],[13.031,-176.365],[12.951,-192.462]]
          skew(south,-1.361,45.954,0x985a42,12)
          mass(-11.775,-184.13,39.671,12.573,45.951,49.085,0x764537)
          if(far)return
          G(beacon.x,0,beacon.z,beacon.t,()=>{
             stone(0,4.177,.072,beacon.w,9.869,cream)
             facade(0,27.525,.053,beacon.w,36.8,15,10,c)
             for(let h of [9.15,39.94,45.859])B(0,h,.157,beacon.w,.247,.595,trim)
             for(let j=-7;j<=7;j++)pane(j*beacon.w/15,7.454,.099,1.456,2.253)
             G(14.363,0,0,0,marquee)
             if(near){
                canopy(-6.346,0,3.745,'Beacon Hotel',trim)
                for(let x of [-19.411,-14.613,.105,4.474])doubleDoor(x,3.824,'CAFÉ')
                for(let j=-2;j<=2;j++){
                   B(j*3.076,52.554,-.257,.324,11.551,.781,cream)
                   B(j*3.076,57.743,-.08,.881,.753,.955,trim)
                }
             }
          })
          const l=line(south[0],south[1])
          G(l.x,0,l.z,l.t,()=>{
             stone(0,2.945,.027,l.w,7.277,cream)
             for(let j=-1;j<=1;j++)doubleDoor(j*4.83,4.421,j?'CAFÉ':'WEST  SIDE')
          })
       })
    }
    function verdirim(){
       const p=[[-85.74,-15.278],[-31.411,-15.278],[-40.785,-45.315],[-85.748,-45.31]]
       const b=[[-20.296,16.509],[-55.291,16.274],[-55.468,46.685],[-23.744,46.821],[-24.213,50.343],[-8.44,51.846],[-7.22,48.461]]
       for(let [n,ring] of [p,b].entries()){
          G(0,height(...ring[0]),0,0,()=>{
             const c=n?0x9b5940:0xb7754a,H=n?61.477:47.241
             skew(ring,-1.511,H,c,n?17:13,n?1:0)
             if(n){
                mass(-31.361,35.461,15.416,19.731,H,71.499,0x635649,2)
                cy(-32.882,33.11+39.365,33.212,2.367,2.14,2.497,0x726651,9)
             }else{
                for(let i=0;i<8;i++){
                   const l=-15.318-i*1.191,d=-31.532-i*1.844
                   skew([[-85.686,l],[d,l],[d-9.111,-45.263],[-85.72,-45.311]],H+i*3.026,H+(i+1)*3.026,c,1,0)
                }
                cy(-56.633,77.287,-33.283,6.469,6.441,12.017,0x9a836d,8)
             }
             if(far)return
             faceLoop(ring,(w,i)=>{
                if(i&&i!==(n?6:1))return
                B(0,2.823,.058,w-.082,6.849,.227,0x797374)
                const N=round(w/4.85),dx=w/N
                for(let j=0;j<N;j++){
                   const u=dx*(j+.5-N/2)
                   const name=n?'TRADER JOE’S':i===0&&j<5?'CHASE':'FITNESS'
                   if(near){
                      const c=n?0x89201a:0x182b3e
                      if(j%4===2)doubleDoor(u,dx-.324,name,c,white)
                      else {
                         B(u,1.826,.192,dx-.187,3.089,.133,c)
                         pane(u,1.875,.271,dx-.419,2.547)
                         B(u,1.866,.299,.114,2.586,.137,c)
                         B(u,.431,.289,dx-.34,.227,.224,trim)
                      }
                   }
                   pane(u,4.069,.193,dx-.39,1.544)
                   B(u-dx/2,3.145,.252,.284,6.241,.479,0xb1a898)
                }
                B(0,5.459,.269,w,1.014,.244,n?0x80201e:0x25293b)
                sign(n?'TRADER JOE’S':i?'FITNESS':'CHASE',0,5.483,.407,w*.812,1.019,white)
                if(!near)return
                for(let k=1;k<=N;k++)B(k*dx-w/2,H/2+3,.078,.177,H-6,.262,n?trim:0xbf9563)
             })
          })
       }
       G(0,height(-49,-59),0,0,()=>{
          const a=[[-76.949,-45.316],[-40.753,-45.316],[-44.819,-52.977],[-76.949,-52.972]]
          const b=[[-69.029,-52.987],[-44.593,-52.99],[-50.064,-76.606],[-69.034,-76.604]]
          skew(a,-1.472,11.126,0x948c7b,2)
          skew(b,-1.382,22.601,0x925141,5)
          mass(-62.86,-56.343,9.517,6.229,22.61,33.137,0x846454,3)
          if(far)return
          for(let [l,name] of [[line(a[1],a[2]),'2091'],[line(b[1],b[2]),'2095']]){
             G(l.x,0,l.z,l.t,()=>{
                stone(0,2.622,.048,l.w,6.663,0xafa18c)
                if(near)for(let x of both)doubleDoor(l.w*.235*x,l.w*.394,name)
                B(0,3.631,.262,l.w,.676,.692,green)
                sign(name,0,3.641,.619,l.w,.565,cream)
             })
          }
       })
    }
    const phases=!far&&k.isStaging?.()
    const add=phases?k.phases:fn=>fn()
    function complete(){quad.dispose();ico.dispose()}
    G(b.x,0,b.z,b.ry,()=>{
       if(phases){
          k.phases(bank,beaconHotel,verdirim,mansion)
          for(const q of booths)k.phases(function headhouse(){station(q)})
          k.phases(square,complete)
       }else{
          bank();beaconHotel();verdirim();mansion()
          for(const q of booths)station(q)
          square();complete()
       }
    })
 }
 window.Landmarks ||= {}
 window.Landmarks.ansonia={phased:true,phaseMid:true,label:'Verdi Square',bins,ignoreBins:['1089282','1089283'],walls,init,walk,absoluteY:true,
   lon:-73.98192539197385,lat:40.7787452638621,north:29,w:262,depth:480,h:110,build}
})()
