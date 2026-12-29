'use strict'
// Harlem • Victoria to the State Office Building. See research/harlem125.md.
// Frame at West 125th and the southbound lanes of Powell Boulevard.
;(()=>{
 const {PI:pi,sin,cos,min,max,abs,round,hypot}=Math,half=pi/2,tau=pi*2,both=[-1,1]
 const slate=0x23282b,iron=0x181c1f,gold=0xba8849,brass=0xe8bf72,cream=0xede6d8,red=0xb81f27,silver=0xaaaeb0
 const pair=(p)=>Array.from({length:p.length/2},(_,i)=>[p[i*2],p[2*i+1]])
 // Street number, BIN, principal parapet, store base, material, tenants, ring
 const rows=[
   [233,1058657,15.65,4.9,0xd7c4a2,"Victoria",[-129.18,-15.3,-114.34,-15.37,-114.43,-35.88,-118.26,-35.86,-118.3,-45.62,-99.16,-45.71,-99.3,-75.91,-144.79,-75.69,-144.65,-45.49,-129.32,-45.56]],
   [231,1058658,12.75,4.74,0xc6bba7,"Popular",[-114.35,-15.37,-99.04,-15.44,-99.16,-42.6,-109.22,-42.56,-109.23,-45.65,-114.49,-45.63]],
   [215,1058659,25.55,5.6,0xbfbfbd,"carter's|EmblemHealth|215|GNC|BANK OF AMERICA",[-98.06,-19.58,-54.53,-19.79,-53.22,-20.52,-53.45,-71.63,-99.29,-71.88,-99.06,-20.18]],
   [201,1058660,13.13,4.56,0x995039,"FedEx|atmos|T-Mobile|KFC|citi",[-53.2,-14.79,-16.15,-14.97,-15.09,-16.35,-15.23,-45.93,-23.46,-45.89,-23.47,-48.24,-53.35,-48.1]],
   [2108,1058661,22.95,4.3,0x9e573d,"2108|HARLEM",[-15.23,-45.93,-15.36,-76.14,-53.47,-75.95,-53.35,-48.1,-23.47,-48.24,-23.46,-45.89]],
   [256,1058648,11.25,4.85,0xa5907d,"Spectrum",[-160.21,15.81,-175.21,15.82,-175.2,76.79,-144.66,76.78,-144.67,46.4,-160.2,46.41]],
   [252,1058647,5.96,5.8,0xb18d79,"JEWELRY|125 GIFTS",[-144.67,15.8,-160.21,15.81,-160.2,46.41,-144.67,46.4]],
   [250,1058646,5.64,5.47,0xe8e2d0,"ALDO",[-137.03,15.8,-144.67,15.8,-144.67,46.4,-137.03,46.4]],
   [246,1058645,6.62,6.4,0xb18d69,"GOLD OF HARLEM|HARLEM MARKET",[-121.86,15.79,-137.03,15.8,-137.03,46.4,-121.85,46.39]],
   [230,1058644,26.48,6.35,0xd1be9c,"TOURO COLLEGE|PLATINUM|Apollo Beauty Land|LAZARUS",[-95.39,15.77,-121.86,15.79,-121.85,46.39,-144.67,46.4,-144.66,76.78,-95.38,76.75]],
   [226,1058643,12,4.56,0x9a503d,"FASHION",[-80.68,15.77,-95.39,15.77,-95.38,76.75,-80.67,76.74]],
   [222,1058642,8.32,4.69,0xbdbbb3,"LANE BRYANT",[-68.34,15.76,-80.68,15.77,-80.67,76.74,-68.33,76.74]],
   [208,1058641,9.84,4.71,0x9a4e3d,"Chick-fil-A|CHAMPS|planet fitness",[-34.29,15.74,-68.34,15.76,-68.33,76.74,-34.28,76.72]],
   [200,1058640,45.73,4.61,0xe8e3d7,"FABULOUS OPTICAL|M·A·C|GOLD CITY",[-15.66,15.73,-34.29,15.74,-34.28,76.13,-15.65,76.12]],
   [166,1057837,12.57,4.38,0x8e5142,"verizon",[37.51,15.07,31.41,15.08,30.38,15.91,30.43,46,37.56,45.98]],
   [158,1057836,9.01,4.67,0xb06742,"Apollo Hair Center|metro|HARLEM",[68.57,15,37.51,15.07,37.56,45.98,68.62,45.92]],
   [148,1057835,17.75,4.38,0xc6b6a1,"McDonald’s",[83.77,14.97,68.57,15,68.61,42.29,83.82,42.26]],
   [125,1081601,8.23,5.65,0xb6a99b,"H&M",[118.96,-15.16,149.4,-15.25,149.32,-49.87,118.87,-49.79]]
 ].map(([id,bin,H,h,c,n,p])=>({id,bin:String(bin),H,h,c,stores:n.split('|'),p:pair(p)}))
 const bins=[...rows.map(o=>o.bin),'1081602'],walls=[],porches=[],cache=new WeakMap()
 const labels=Array.from(new Set([...rows.flatMap(o=>o.stores),'THERESA TOWERS','2082','2090','ADAM CLAYTON POWELL, JR.','STATE OFFICE BUILDING','163 WEST 125TH STREET','HIGHER GROUND','NEW YORK STATE','THE APOLLO STAGES','THE VICTORIA','RENAISSANCE','L O E W ’ S','HARLEM','TICKETS','TONIGHT','OFFICE','PLATINUM JEWELRY','BEAUTY','GOLD','OPTICAL','DENTAL','HARLEM  •  125TH','NEW YORK','OPEN','SALE','CASH FOR GOLD','BLUMSTEIN','MARKET','WATCHES','AT THE VICTORIA','LIVE','125','R','THEATRE','HT','HOTEL','THERESA',...'VICTORIA','148']))
 const getLine=(a,b)=>{
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=hypot(b[0]-a[0],b[1]-a[1])
    const A=Math.atan2(a[1]-b[1],b[0]-a[0]),S=sin(A),C=cos(A)
    const at=(u,v)=>[x+u*C+v*S,z-u*S+v*C]
    function rect(l,r,lo,hi){walls.push([at(l,lo),at(r,lo),at(r,hi),at(l,hi)])}
    return {x,z,w,A,S,C,at,rect}
 }

 let ground,plazaY
 const poleSites=[[42.2,-27.3],[44.8,-28.8],[54,-23],[58.8,-21.4],[79.8,-32.9],[84,-34.6],[91.8,-20.4],[95.7,-22.1],[42.47,-40.63],[48.16,-40.63]]
 const bollards=Array.from({length:61},(_,i)=>31.27+i*1.427).filter(x=>abs(x-61)>=6.82&&abs(x-45)>=1.56&&abs(x-90)>=1.733)
 const benches=[[34.06,-36.7,14.56,half],[51.21,-19.62,14.4,0],[79.56,-19.4,17.7,0],[105.46,-19.62,16.8,0]]
 function init(k,b){
    const c=cos(b.ry),s=sin(b.ry)
    ground=(x,z)=>k.height?.(b.x+c*x+s*z,b.z-s*x+c*z)||0
    plazaY=(x,z)=>ground(x,z)+.084
    walls.length=porches.length=0
    for(const o of rows){
       const {id,p}=o,f=getLine(p[0],p[1]),d=o.d=id===233?3.63:id===200?2.43:1.583
       const base=o.base=p.map(v=>v.slice()),views=o.views=[f]
       o.y=ground(f.x,f.z)
       for(let i of [0,1])base[i]=f.at((i-.5)*f.w,-d)
       if(id===201||id===166){
          const corner=getLine(p[1],p[2]),l=getLine(p[2],p[3])
          corner.bevel=true;l.side=true
          views.push(corner,l)
          base[1]=f.at(f.w/2-d*.51,-d)
          base[2]=l.at(-l.w/2+d*.51,-d)
          base[3]=l.at(l.w/2,-d)
       }else if(id===200||id===125){
          const l=getLine(p.at(-1),p[0]);l.side=true;views.push(l)
          base[0]=l.at(l.w/2-d,-d)
          base[3]=l.at(-l.w/2,-d)
          if(id===200){
             const back=getLine(p[2],p[3]);back.rear=true;views.push(back)
             base[2]=back.at(-back.w/2,-d)
             base[3]=back.at(back.w/2-d,-d)
          }
       }
       walls.push(base)
       for(let a of views){
          const {w,rect}=a
          const enter=id===233||id===200&&a.side
          a.dy=x=>ground(...a.at(x,0))-o.y
          if(!enter){rect(-w/2,w/2,-d-.08,.132);continue}
          const span=id===233?3.277:1.927
          rect(-w/2,-span,-d-.124,.133)
          rect(span,w/2,-d-.124,.133)
          rect(-span,span,-d-.124,-d+.371)
          porches.push({...a,span,d,y:o.y+a.dy(0)+.058})
       }
    }
    const block=(x,z,w,d)=>walls.push([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]])
    block(61.55,-62.8,56.48,18.78)
    for(let x of [36.91,46.95,76.15,86.17])block(x,-51.28,2.34,4.78)
    for(let x of [32.14,90.97])block(x,-60.82,2.84,16.68)
    for(let x of bollards)block(x,-15.968,.181,.181)
    for(let [x,z] of poleSites)block(x,z,.21,.21)
    for(let [x,z,w,A] of benches){
       for(let i=0;i<16;i++){
          const u=((i+.5)/16-.5)*w,v=.422*sin(u*3*tau/w)
          block(x+cos(A)*u+sin(A)*v,z-sin(A)*u+cos(A)*v,A?1.278:w/16,A?w/16:1.278)
       }
    }
    walls.push(Array.from({length:20},(_,i)=>{
       let u=4.652*cos(i*pi/10),v=1.998*sin(i*pi/10)
       return [34.06+(u+v)*.707,-19.57+(v-u)*.707]
    }))
 }
 function walk(x,z){
    if(x>=30.64&&x<=118.48&&z>=(x>90.55?-72.65:-53.58)&&z<=-15.41)return plazaY(x,z)
    for(const a of porches){
       const X=x-a.x,Z=z-a.z,u=X*a.C-Z*a.S,v=X*a.S+Z*a.C
       if(abs(u)<a.span&&v<=0&&v>=-a.d)return a.y
    }
    return null
 }
 function materials(k){
    if(cache.has(k.shared))return cache.get(k.shared)
    const T=k.T,r=k.rng(500551),widths=[]
    const print=k.tex(2048,1024,c=>{
       c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff'
       labels.forEach((s,i)=>{
          const serif=/THERESA|VICTORIA|TOWERS|STATE|POWELL|COLLEGE|OPTICAL|BLUMSTEIN|HARLEM|TICKETS|GOLD/.test(s)
          c.font=serif?'49px Georgia':'bold 46px Arial'
          const w=min(397,Math.ceil(c.measureText(s).width)+3)
          c.fillText(s,204.8+409.6*(i%5),32+64*Math.floor(i/5),w-2)
          widths.push(w)
       })
    })
    const office=k.tex(768,512,c=>{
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
    const wall=k.tex(512,512,c=>{
       c.fillStyle='#edeae7';c.fillRect(0,0,512,512)
       for(let i=0;i<9037;i++){
          c.fillStyle=r()<.5?'#39261a16':'#fffffb82'
          c.fillRect(r()*512,r()*512,1+r()*6,.6+r()*2.1)
       }
       for(let i=0;i<8;i++){
          c.fillStyle='#25170c39'
          c.fillRect(0,i*64,512,1.3)
          c.fillRect(i%2*128,i*64,1.18,64);c.fillRect(i%2*128+256,i*64,1.18,64)
          c.fillStyle='#fffddbbf';c.fillRect(0,i*64+1.47,512,.96)
       }
    })
    wall.wrapS=wall.wrapT=T.RepeatWrapping
    const brick=k.tex(512,512,c=>{
       c.fillStyle='#c9beb2';c.fillRect(0,0,512,512)
       for(let i=0;i<64;i++)for(let j=-1;j<24;j++){
          let v=195+round(r()*54),x=(j+.5*(i%2))*512/24
          c.fillStyle='rgb('+v+','+(v-4)+','+(v-7)+')'
          c.fillRect(x,i*8,20.31,7.27)
          c.fillStyle='#28201f30';c.fillRect(x,i*8,20.1,.91)
       }
    })
    brick.wrapS=brick.wrapT=T.RepeatWrapping
    // Four stock fixtures and four theatre cases share one atlas.
    const display=k.tex(1024,1024,c=>{
       const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
       const text=(s,x,y,size,w,col,font='Arial')=>{
          c.fillStyle=col;c.font='bold '+size+'px '+font;c.textAlign='center';c.fillText(s,x,y,w)
       }
       for(let i=0;i<4;i++){
          const x=i%2*512,y=(i>>1)*310
          const colors=[['#8c4739','#e0b96c','#b89c6e','#b55f48','#936255','#423035','#94674b'],['#bc4141','#487190','#c88668','#e1cea0','#59404f','#327668','#e9e3d8'],['#d4ad58','#e7d69c','#ce9551','#835132','#e0cdc3','#333136','#d38268'],['#88888b','#686458','#444048','#b3a8a3','#ba7751','#e1cdaf','#283849']][i]
          fill(x,y,512,310,'#28201c')
          for(let j=0;j<4;j++){
             const Y=y+j*76+72,n=15+round(8*r()),step=502/n
             const style=r()<.6
             for(let k=0;k<n;k++){
                const group=Math.floor(k/3),X=x+5+k*step
                const col=colors[(group+j*3)%7],h=round(31+22*Math.abs(sin(group*3.74+j)))
                if(r()<.047)continue
                fill(X,Y-h,step-2,h,col)
                if(style){
                   fill(X+step*.265,Y-h-6,step*.407,7,'#d2b787')
                   fill(X+step*.167,Y-h+3,step*.552,2,'#ffebbf')
                }
                fill(X+step*.078,Y-h*.74,step*.771,h*.391,r()<.55?'#130d0a84':'#fff1cf85')
                fill(X+step*.152,Y-h*.57,step*.583,2,'#f1e7c6bf')
                fill(X+step*.083,Y-h*.936,1.3,h*.906,'#ffeeceb3')
                fill(X+step*.748,Y-h,step*.193,h,'#140e0a63')
                for(let l=0;l<3;l++)fill(X+step*.17,Y-6-3*l,step*.533,1.3,'#f0dbbdb3')
             }
             fill(x+3,Y,506,4,'#817769')
             fill(x+3,Y+4,506,2,'#c59654')
             for(let k=0;k<9;k++)fill(x+14+k*56,Y,15,6,'#f7e3b8')
          }
       }
       for(let i=0;i<4;i++){
          const x=i*256,y=620,col=['#35224a','#202833','#294244','#752b1e'][i]
          c.save();c.beginPath();c.rect(x,y,256,404);c.clip()
          fill(x,y,256,404,col)
          c.translate(x+128,y+207)
          for(let j=0;j<36;j++){
             c.rotate(Math.PI/18)
             fill(-1,-238,2,254,'#eec28461')
          }
          c.strokeStyle='#dfa758';c.lineWidth=3
          for(let j=0;j<14;j++){
             c.beginPath();c.arc(0,0,63+5*j,.4+j*.311,4.87+j*.311);c.stroke()
          }
          fill(-128,-23,256,46,col)
          text('125 • HARLEM',0,-172,18,210,'#edd5a6')
          text(['THE VICTORIA','RENAISSANCE','TONIGHT','LIVE'][i],0,10,44,228,'#fff4dd','Georgia')
          text(['THE APOLLO STAGES','HARLEM','ON STAGE','MUSIC'][i],0,165,21,226,'#f1c382')
          c.restore()
       }
    })
    const m={
       display:new T.MeshBasicMaterial({map:display,color:0xc0b8ad}),
       brick:new T.MeshStandardMaterial({map:brick,vertexColors:true,roughness:.82,side:T.DoubleSide}),
       print:new T.MeshBasicMaterial({map:print,alphaTest:.31,side:T.DoubleSide,vertexColors:true}),
       metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.35,side:T.DoubleSide}),
       tower:new T.MeshStandardMaterial({map:office,vertexColors:true,roughness:.61,side:T.DoubleSide}),
       glazing:new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.21}),
       light:new T.MeshBasicMaterial({color:0xffda94,toneMapped:false}),
       cool:new T.MeshBasicMaterial({color:0xfff7d9,toneMapped:false}),
       stone:new T.MeshStandardMaterial({map:wall,vertexColors:true,bumpMap:wall,bumpScale:.026,roughness:.79,side:T.DoubleSide}),
       room:new T.MeshStandardMaterial({emissive:0x372819,vertexColors:true,side:T.DoubleSide}),widths
    }
    for(let a of [m.print,m.glazing,m.cool,m.light])a.userData.noShadow=true
    for(let glass of [false,true]){
       let mat=glass?m.glazing:m.tower
       mat.customProgramCacheKey=()=>glass?'stateOffice-light':'stateOffice-office'
       mat.onBeforeCompile=s=>{
          const q='varying vec3 stateOfficePt;varying vec3 stateOfficeN;varying vec2 stateOfficeUV;\n'
          s.vertexShader=q+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             stateOfficePt=(modelMatrix*vec4(position,1.)).xyz;
             stateOfficeN=mat3(modelMatrix)*normal;
             stateOfficeUV=uv;`)
          const reflection=`
             vec3 n=normalize(stateOfficeN);
             vec3 eye=normalize(cameraPosition-stateOfficePt);
             float facing=clamp(dot(eye,n),.087,1.);
             vec3 bounce=reflect(-eye,n);
             vec3 target=stateOfficePt+bounce*30./facing;
             vec2 grid=vec2(target.x*n.z-target.z*n.x,target.y-8.);
             float lot=fract(sin(floor(grid.x/25.)*.474)*556.7);
             vec2 window=grid/vec2(2.66+lot,3.46);
             vec2 delta=min(vec2(.26),.024+fwidth(window));
             vec2 pane=1.-smoothstep(vec2(.336)-delta,vec2(.336)+delta,abs(fract(window)-.5));
             vec3 facade=mix(vec3(.088,.12,.158),vec3(.38,.281,.213),lot);
             vec3 sky=mix(vec3(.95,.97,1.08),vec3(.21,.469,.813),smoothstep(.0,.83,bounce.y));
             facade*=1.-.79*pane.x*pane.y;
             float cutoff=9.+lot*26.;
             vec3 image=mix(vec3(.12,.117,.121),mix(facade,sky,smoothstep(cutoff,cutoff+3.,grid.y)),smoothstep(.0,3.,grid.y));
             float specWeight=.131+.724*pow(1.-facing,2.555);
          `
          if(glass){
             s.fragmentShader=q+s.fragmentShader.replace('#include <map_fragment>',reflection+'diffuseColor=vec4(image,specWeight+.084);')
          }else{
             // SDF windows for thousands of far office bays. Horizontal
             // offsets of 128 units encode the four facade families.
             s.fragmentShader=q+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
                #include <color_fragment>
                ${reflection}
                vec2 cell=stateOfficeUV;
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
                if(mode<.5&&e.x<.328)color*=.439;
                if(curtain)color=mix(vec3(.087,.111,.12),color,smoothstep(.46,.48,e.x));
                color=mix(color,arch?vec3(.93,.779,.51):vec3(.094,.084,.081),head*.641);
                vec3 interior=texture2D(map,cell/vec2(12.,8.)).rgb;
                vec3 glassColor=mix(interior,image,min(.94,specWeight+(curtain ? .368:.149)));
                if(mode>3.5){
                   float shade=fract(sin(dot(floor(cell),vec2(593.3,31.02)))*324.7);
                   float t=.13+.33*shade;
                   float rolled=shade>.77 ? .07:smoothstep(t-fw*.36,t+.007+fw*.36,st.y);
                   vec3 blind=mix(vec3(.145,.12,.093),vec3(.31,.259,.221),shade);
                   blind*=1.+.086*sin(st.y*132.)*(1.-smoothstep(.01,.04,fw));
                   glassColor=mix(glassColor,mix(blind,image,specWeight),rolled*.79);
                }
                vec2 bar=abs(st-vec2(.5,.464));
                glassColor*=1.-.487*(1.-smoothstep(.005,.015+fw*.31,min(bar.x,bar.y)))*(1.-smoothstep(.045,.15,fw));
                if(mode>4.5){
                  // Blue glass at 148, with a dark teal frit at slab edges.
                  glassColor=mix(interior*vec3(.128,.469,.633),
                     image*vec3(.066,.242,.533)+vec3(.012,.036,.074),.656+.224*specWeight);
                  glassColor*=.78+.22*smoothstep(.023,.198,st.y);
                  color=vec3(.033,.119,.191);
                }
                diffuseColor.rgb=mix(color,glassColor,band);
             `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glassColor*band*.44;')
          }
       }
    }
    cache.set(k.shared,m);return m
 }
 function build(k,b,lod=0){
    const {box:B,plane:F,rod,group:G,T}=k,near=lod===0,far=lod===2
    const m=far?{}:materials(k),r=k.rng(605501),tint=new T.Color(),M=new T.Matrix4()
    if(!rows[0].base)init(k,b)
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
       const u=(i%5+.5)/5,v=1-(Math.floor(i/5)+1)/16,d=m.widths[i]/4096
       tile(x,y,z,min(w,h*m.widths[i]/51),h,m.print,c,u-d,v,u+d,v+.0625)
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
    const offices=(x,y,z,w,h,N,K,mode,c)=>tile(x,y,z,w,h,m.tower,c,mode*128+2,1,mode*128+2+N,1+K)
    const pane=(x,y,z,w,h)=>{const i=r()*11|0,j=r()*7|0;tile(x,y,z,w,h,m.tower,slate,257+i+.043,j+.088,258+i-.043,j+.912)}

    function shell(p,L,H,col,win=0){
       for(let i=0;i<p.length;i++){
          const a=p[i],d=p[(i+1)%p.length],{A,w,x,z}=getLine(a,d)
          G(x,0,z,A,()=>{
             const y=(H+L)/2,h=H-L
             if(far)F(0,y,0,w,h,col)
             else if(win&&w>3.21)offices(0,y,0,w,h,max(1,round(w/2.87)),win,1,col)
             else brick(0,y,0,w,h,col)
          })
       }
       roof(p,H,0x63605b)
    }
    function motif(x,y,z,w,h,c){
       for(let s of both)for(let t of both){
          const X=x+s*w/4,Y=y+t*h/4
          F(X,Y,z,hypot(w,h)*.5,.034,c,0,0,-s*t*Math.atan2(h,w))
       }
    }
    function cornice(w,y,c){
       B(0,y-.086,.102,w,.164,.447,c)
       if(!near)return
       B(0,y-.236,.069,w,.13,.327,shift(c,.695))
       B(0,y-.34,.067,w,.071,.274,c)
       for(let j=1;j<w/.498;j++)F(j*.498-w/2,y-.221,.241,.092,.118,c)
    }
    function theresa(o,a){
       const {w,side}=a,{H,h}=o,white=0xede6da,shadow=0xb7a99b
       const n=side?13:5,dx=(w-1.72)/n,dy=(H-h)/12
       const projects=i=>i===0||i===n-1||side&&(i===2||i===n-3)
       const gables=side?[-w/2+.86+1.5*dx,w/2-.86-1.5*dx]:[0]
       for(let x of gables){
          const radius=side?dx*1.657:w*.445
          const edge=radius*.294,Y=H+4.708
          B(x,H+2.251,-.018,2*edge,4.913,.712,white)
          B(x,Y+.019,.032,2*edge+.052,.157,.831,white)
          for(let s of both){
             const p=[x+s*edge,Y,.339],d=[x+s*radius,H-.208,.339],v=[p[0],H-.207,.339]
             const q=[p[0],Y,-.38],u=[d[0],H-.208,-.38],l=[v[0],H-.207,-.38]
             patch(s===1?[v,d,p,p]:[v,p,d,d],m.stone,white)
             patch([d,p,q,u],m.stone,shadow)
             patch(s===1?[l,q,u,u]:[l,u,q,q],m.stone,white)
             const width=radius-edge,X=x+s*(edge+width/2),rot=-s*Math.atan2(4.91,width)
             B(X,H+2.235,.037,hypot(width,4.91),.145,.858,white,0,0,rot)
             if(near){
                B(X,H+1.917,.377,hypot(width,4.9),.113,.173,shadow,0,0,rot)
                B(X,H+1.855,.437,hypot(width,4.9),.064,.143,white,0,0,rot)
                for(let j=0;j<9;j++){
                   const t=j/9
                   motif(x+s*(edge+t*width),Y-.672-t*4.906,.461,.38,.446,shadow)
                }
             }
          }
          if(!far){
             arch(x,H-.25,.475,radius*1.143,2.481,.134,shadow,.109)
             arch(x,H-.249,.511,radius*1.157,2.602,.165,white,.182)
             motif(x,H+1.02,.479,1.04,1.22,shadow)
             if(near){
                F(x,H+4.348,.43,edge*2,.078,shadow)
                for(let j=-3;j<=3;j++)motif(x+j*.496,H+3.54,.457,.481,.637,shadow)
                k.sphere(x,H+.954,.376,.645,.632,.397,0xd8ccbb)
                for(let s of both)for(let j=1;j<=4;j++)motif(x+s*(j*.461+.526),H+.541,.436,.443,.695,shadow)
             }
          }
       }
       if(far)return
       brick(0,(h+H)/2,.031,w,H-h,0xfdf9f4)
       stone(0,H-6.851,.045,w,13.704,white)
       stone(0,h+2.004,.05,w,4.008,white)
       for(let i=0;i<n;i++){
          const x=(i+.5-n/2)*dx,bay=projects(i),z=bay ? .675:.088
          const W=bay?dx*.478:dx*.843
          const upper=!bay&&(side?(i!==3):i===2)
          if(bay){
             stone(x,(h+H)/2,z,W,H-h,white)
             for(let s of both){
                const a=x+s*W/2,b=x+s*dx*.421
                const line=getLine([a,z],[b,.064])
                G(line.x,0,line.z,line.A+(s<0?pi:0),()=>{
                   stone(0,(h+H)/2,0,line.w,H-h,white)
                   for(let j=0;j<12;j++){
                      const y=h+dy*(j+.5)
                      pane(0,y,.035,line.w*.522,j===0?2.096:1.88)
                      if(near)F(0,y,.048,line.w*.542,.055,iron)
                   }
                })
             }
          }
          for(let j=0;j<12;j++){
             const y=h+dy*(j+.5),end=j===11,z=bay ? .675:upper&&(j===8||j===9) ? .538:.088
             const count=bay||j===0?1:2,open=bay?1.195:j===0?1.816:1.108
             const tall=end||j===10
             if(j===8&&upper){
                B(x,y+dy/2,.207,W*.987,dy*2,.604,white)
                for(let s of both)B(x+s*W*.454,y+dy/2,.481,.155,dy*2,.259,0xe3d7c8)
             }
             if(tall&&j===10){
                stone(x,y+dy*.5,z+.054,W*.97,dy*2,0x463d38)
                for(let s of both)F(x+s*W*.447,y+dy/2,z+.082,.191,dy*2,shadow)
             }
             for(let i=0;i<count;i++){
                const X=x+(i-(count-1)/2)*W*.462,V=tall?2.34:1.968
                pane(X,y,z+.094,open,V)
                if(near){
                   F(X,y,z+.108,open+.041,.054,iron)
                   F(X,y-V/2-.061,z+.131,open+.153,.112,shadow)
                   if(j===0||tall)F(X,y,z+.122,.051,V,slate)
                }
             }
             if(j===0||end){
                const a=bay ? .767:1.31,Y=y+.7
                if(near||end){
                   arch(x,Y,z+.188,a*2,.786,.108,white,.136,near?10:6)
                   for(let s of both)B(x+s*(a+.053),y-.389,z+.147,.126,2.156,.224,white)
                }
             }
             if(!bay&&near&&j===1&&(side||i===2)){
                const Y=y-dy*.5
                for(let s of both){
                   B(x+s*W*.32,Y-.25,.202,.247,.482,.494,shadow,0,-.424)
                   B(x+s*W*.27,y+1.142,.261,W*.407,.143,.276,cream,0,0,-s*.226)
                   k.sphere(x+s*W*.091,y+1.297,.267,.122,.147,.134,shadow)
                }
                B(x,Y,.186,W,.344,.737,white)
                F(x,Y,.566,W,.21,0xc8b9a5)
                for(let i=-5;i<=5;i++)motif(x+i*W*.085,Y,.579,W*.088,.209,cream)
                gem(x,y+1.312,.227,.244,.283,.219,cream)
                sign('HT',x,y+1.291,.449,.286,.253,0xa69281)
             }
             if(bay&&near&&j>0&&j<10){
                F(x,y-dy*.5,z+.111,W*.887,.698,0xd9cdbc)
                F(x,y-dy*.5,z+.122,W*.78,.607,white)
                motif(x,y-dy*.5,z+.138,W*.553,.508,shadow)
             }
          }
          if(near){
             const pitch=round(dx/.171)
             for(let j=0;j<pitch;j++){
                const X=x+dx*((j+.5)/pitch-.5)
                F(X,H-6.338,1.073,.027,.788,iron)
                if(j%2===0)motif(X,H-6.32,1.078,.304,.487,slate)
             }
          }
       }
       B(0,H-6.799,.482,w+.15,.187,1.327,white)
       if(near){
          B(0,H-5.947,1.073,w,.049,.066,slate)
          F(0,H-6.56,1.071,w,.036,slate)
          F(0,H-6.111,1.072,w,.035,slate)
          B(0,h+3.571,.164,w,.279,.387,0xe4dacc)
          for(let i=0;i<w/.315;i++)motif(i*.315-w/2,h+3.574,.362,.314,.263,shadow)
       }
       for(let y of [h+.086,h+4.018,H-6.773,H-.15])B(0,y,.091,w,.124,.251,cream)
    }
    function victoria(o,a){
       const {w}=a,{H,h}=o,c=0xdec9a7
       for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){
          const x=i*4.215,y=h+1.872+j*4.026
          F(x,y,.076,3.524,3.504,iron)
          for(let l=-1;l<=1;l++)pane(x+l*1.083,y,.102,.969,3.152)
          F(x,y+.713,.121,3.45,.133,0x976e46)
       }
       for(let s of both){
          const x=s*2.102
          B(s*(w/2-.514),(H+h)/2,.177,.944,H-h,.484,c)
          rod(x,h,.258,x,H-2.763,.258,.353,c,10)
          if(near){
             for(let i=-3;i<=3;i++)F(x+i*.076,8.794,.618,.033,7.49,0xae9474)
             for(let i of both)gem(x+i*.291,H-2.605,.538,.237,.22,.174,cream)
             B(x,H-2.442,.198,1.077,.281,.778,c)
          }
       }
       for(let j of [H-2.196,H-1.938,H-1.24,H-.527])B(0,j,.163,w,.151,.781,c)
       if(near)for(let j=-15;j<=15;j++)B(j*.441,H-1.648,.238,.106,.41,.284,cream)
       B(0,H-.317,.108,4.409,.791,.674,c)
       // Curved marquee, splayed metal flanks and a double-sided blade.
       B(0,4.683,1.951,11.67,.272,4.135,0x806342)
       for(let i=0;i<16;i++){
          const pt=j=>[-5.832+j*.729,4.076+1.095*(1-(j/8-1)**2)]
          const l=getLine(pt(i),pt(i+1))
          G(l.x,0,l.z,l.A,()=>{
             B(0,5.143,0,l.w+.01,1.145,.081,0x926b36)
             F(0,5.161,.074,l.w+.019,.789,0x285b79)
             if(near)for(let s of both)for(let k of [-1,0,1])F(l.w*k/3,5.13+s*.488,.088,.058,.054,m.light)
          })
          const [x,z]=pt(i),[X,Z]=pt(i+1)
          patch([[x,4.559,z],[X,4.559,Z],[X,4.559,3.91],[x,4.559,3.91]],m.metal,0x94703a)
       }
       for(let s of both){
          B(s*5.814,5.121,2.015,.116,1.136,4.066,0x7e6035)
          B(s*5.881,5.112,2.018,.022,.863,4.018,0x303334)
          if(near){
             G(s*5.899,5.178,2.083,s*half,()=>sign('HARLEM',0,0,0,2.31,.489))
             rod(s*4.872,5.64,3.715,s*4.872,9.72,.24,.023,iron,5)
          }
       }
       B(0,10.544,3.254,.419,10.043,1.874,0x866332)
       if(near){
          for(let j=0;j<10;j++)B(0,4.489,.245+j*.411,10.876,.047,.113,m.light)
          for(let j=-7;j<=7;j++)B(j*.742,4.447,2.066,.064,.052,3.86,0x604529)
          for(let z of [.52,2.227,3.879])for(let j of [-4,-2,0,2,4])gem(j,4.413,z,.126,.103,.124,m.light)
          for(let i of [7.652,12.654])B(0,i,1.553,.192,.153,2.683,iron)
          for(let s of both)G(.226*s,10.606,3.275,s*half,()=>{
             F(0,0,0,1.624,9.798,iron)
             for(let j of both)for(let i=0;i<43;i++)F(j*.784,-4.754+i*.228,.028,.077,.077,m.light)
             for(let j=0;j<8;j++)sign('VICTORIA'[j],0,3.466-j*.969,.051,1.159,1.104)
             sign('L O E W ’ S',0,4.417,.052,1.439,.316)
             motif(0,-4.399,.05,.727,.537,brass)
          })
          for(let s of both)rod(.28*s,15.511,3.264,.125*s,16.008,3.264,.052,gold,6)
          gem(0,16.105,3.263,.145,.254,.167,m.light)
          sign('THE APOLLO STAGES',0,5.121,5.26,4.704,.536)
          sign('AT THE VICTORIA',0,4.118,.331,4.741,.321,brass)
       }
    }
    function blumstein(o,a){
       const {w}=a,{H,h}=o,patina=0x46645d
       for(let i=-1;i<=1;i++){
          const width=i===0?10.14:6.429,x=i*9.239,n=i===0?5:3
          for(let j=0;j<3;j++){
             const y=h+2.471+j*4.855
             F(x,y,.052,width,4.84,patina)
             for(let k=0;k<n;k++){
                const X=x+(k-(n-1)/2)*width/n,W=width/n
                pane(X,y+.546,.124,W-.326,3.457)
                F(X,y+1.127,.146,W-.215,.09,iron)
                B(X-W/2,y,.168,.147,4.829,.217,patina)
                if(near){
                   F(X,y-1.829,.128,W-.237,1.043,0x294840)
                   for(let s of both)motif(X+s*.376,y-1.821,.139,.62,.855,0x80a194)
                   F(X,y-1.861,.154,.068,.855,0x7c9f8f)
                }
                if(j===0)pane(X,H-2.631,.075,W-.576,2.873)
             }
             B(x,y-2.294,.126,width,.121,.372,0x47635f)
          }
          B(x,H-5.326,.227,width+.127,.257,.647,patina)
       }
       cornice(w,H,o.c)
    }
    const shopTones={
       'FedEx':0x382859,'KFC':red,citi:0x154380,'T-Mobile':0xb41666,
       'TOURO COLLEGE':0x192e75,'Apollo Beauty Land':0x231c1e,LAZARUS:0xa42624,
       PLATINUM:0x741614,'M·A·C':iron,'GOLD CITY':0x633725,'FABULOUS OPTICAL':0x242223,
       verizon:0x25282b,Spectrum:0x174070,'H&M':0x9b191c,'BANK OF AMERICA':0x163d8d,
       'Chick-fil-A':0xbe2828,'planet fitness':0x472a6c,Popular:0x17425c,'carter\'s':0x3480a0,
       GNC:0x842626,metro:0x5d2870,'McDonald’s':0x352929,EmblemHealth:0x62537c,CHAMPS:0x343436,
       'Apollo Hair Center':0xb42433,'LANE BRYANT':0x251e1d
    }
    function shop(o,a,x,w,name,door=false){
       const {id,h,d}=o,level=a.dy(x)+.054,c=shopTones[name]||slate
       const dark=shift(c,.62),T=h-.871,low=min(3.744,T-.114)
       const letter=/M·A·C|GOLD|VICTORIA|THERESA|DENTAL/.test(name)?brass:name==='McDonald’s'?0xffcc22:cream
       const jewel=/GOLD|JEWEL|OPTICAL|PLATINUM/.test(name)
       const isFood=/KFC|Chick|McD/.test(name)
       if(!near){
          F(x,T/2,.03,w,T,0x444b4e)
          F(x,h-.42,.051,w,.827,c)
          return
       }
       G(x,level,0,0,()=>{
          const Z=-d+.064,H=T-level
          tile(0,H*.5,Z,w,H,m.room,door?0x382620:isFood?0xae967f:0x574539)
          B(0,-.328,-d/2,w,.653,d+.061,0xacaa9f)
          B(0,H+.423,-d/2,w,.846,d+.289,c)
          B(0,H-.122,-d/2,w,.171,d+.023,0xc5b288)
          const count=door?2:max(2,round(w/2.917))
          const dx=w/count
          for(let i=0;i<count;i++){
             const X=dx*(i+.5-count/2),entry=i===0||door
             for(let s of both){
                const u=X+s*(dx/2-.049)
                if(door&&abs(u)<.2)continue
                B(u,H/2,-.113,.097,H,.451,dark)
                F(u,H/2,.117,.041,H,shift(c,1.341))
                if(door)B(u,H/2,Z*.5,.1,H,-Z+.116,c)
             }
             const z=door?Z+.321:entry?-.192:.027
             const color=door?gold:slate
             if(entry){
                const Y=min(2.518,H-.117)
                F(X,H/2,Z+.054,dx-.116,H,0x211b17)
                for(let s of both){
                   B(X+s*dx*.433,Y/2,z,.074,Y,.107,color)
                   B(X+s*.105,1.159,z+.068,.026,.388,.036,brass)
                }
                B(X,Y*.5,z,.071,Y,.081,color)
                B(X,Y,z,dx,.114,.113,color)
                F(X,H*.5,z-.045,dx-.111,H,m.glazing)
                if(door){
                   F(X,1.34,z-.089,dx-.257,2.13,0x412f25)
                   F(X,1.848,z-.062,dx-.299,.118,0x9c784c)
                }
                sign(door?'HARLEM':'OPEN',X,2.16,z+.028,.693,.179,cream)
             }else{
                const z1=-.761,W=dx*.827
                B(X,.19,-.524,dx,.338,1.169,c)
                F(X,.357,.085,dx,.043,silver)
                F(X,H/2,z,dx-.102,H,m.glazing)
                F(X,(low+H)*.5,z+.015,dx-.06,.057,slate)
                if(jewel){
                   B(X,.665,z1,W,.679,.653,0x736147)
                   B(X,1.001,z1,W+.054,.041,.687,cream)
                   for(let j=-2;j<=2;j++){
                      const x=X+j*W*.173,y=1.27+.054*cos(j*3.63)
                      gem(x,y,z1,W*.074,.286,.12,j%2?iron:0xc8b895)
                      for(let s of both)F(x+s*.044,y+.034,z1+.127,.015,.192,gold,0,0,s*.44)
                      gem(x,y-.05,z1+.138,.034,.052,.041,brass)
                   }
                   sign('WATCHES',X,2.38,Z+.053,W,.329,brass)
                }else if(name==='TICKETS'||name==='RENAISSANCE'){
                   const u=(name==='TICKETS'?2:1)*.25
                   B(X,1.657,z1,W,2.509,.081,0x927040)
                   tile(X,1.657,z1+.055,min(1.585,W-.084),2.412,m.display,cream,u+.003,.003,u+.247,.392)
                }else if(/BANK|citi|Popular|215|TOURO|2108/.test(name)){
                   B(X,.79,-.787,W,.899,.444,0x998369)
                   B(X,1.232,-.804,W,.063,.501,cream)
                   F(X,1.628,-.855,.786,.474,0x455871)
                   F(X,2.341,Z+.053,W*.673,.126,cream)
                }else if(isFood){
                   for(let j=-1;j<=1;j++){
                      const x=X+j*W*.293
                      F(x,2.175,Z+.05,W*.265,.958,0x431717)
                      for(let i=0;i<6;i++)F(x,1.862+i*.119,Z+.066,W*.19,.023,cream)
                   }
                   B(X,.844,z1,W,.949,.693,0x9c704e)
                   B(X,1.329,z1,W+.049,.051,.742,cream)
                }else{
                   if(!/ALDO|CHAMPS|atmos/.test(name)){
                      const mode=/Beauty|GNC|Hair|LAZARUS/.test(name)?0:/M·A·C|DENTAL/.test(name)?2:(i+id)%4
                      const u=mode%2*.5,v=1-(1+(mode>>1))*310/1024
                      tile(X,1.467,-.829,dx*.929,1.842,m.display,cream,u+.002,v+.002,u+.498,v+.3)
                      F(X,2.471,-.754,dx*.889,.038,m.light)
                      F(X,2.587,-.797,dx*.932,.161,c)
                      if(dx>1.822&&i%2===1){
                         B(X+dx*.171,1.97,-.295,.461,.323,.019,red)
                         sign('SALE',X+dx*.171,1.958,-.278,.406,.159)
                         for(let s of both)F(X+dx*.171+.167*s,(H+2.13)*.5,-.295,.009,H-2.13,silver)
                      }
                   }else{
                      const N=3+(i%2)
                      for(let j=0;j<N;j++){
                         const Y=.641+j*.523
                         B(X,Y,z1,W,.044,.383,0xad9273)
                         for(let k=-2;k<=2;k++){
                            const x=X+k*W*.184
                            const col=[0x63373d,0xe7c799,0xe3d6ca,0x3d6385,0x323035,0x618581,0xd38444][r()*7|0]
                            gem(x,Y+.129,z1,.176,.103,.118,col)
                         }
                      }
                   }
                }
             }
             B(X,H-.202,-.558,dx*.636,.048,.086,door||jewel?m.light:m.cool)
          }
          if(door){
             for(let i of both)G(i*(w/2-.065),0,Z/2,-i*half,()=>{
                F(0,1.61,.069,d*.511,1.803,gold)
                F(0,1.61,.087,d*.489,1.697,0x223948)
                if(id===233){
                   const u=i>0 ? .75:0
                   tile(0,1.61,.104,1.147,1.696,m.display,cream,u+.003,.003,u+.247,.392)
                }else{
                   sign(name,0,1.737,.101,d*.451,.286,cream)
                   sign('HARLEM',0,1.429,.101,d*.411,.197,brass)
                }
             })
          }
          if(name==='PLATINUM'){
             const Y=H+1.783
             B(0,Y,1.032,.184,.912,2.307,0x412625)
             for(let s of both)G(.095*s,Y,1.035,s*half,()=>{
                F(0,0,.004,2.179,.803,c)
                sign('PLATINUM JEWELRY',0,.142,.011,2.046,.329,brass)
                sign('CASH FOR GOLD',0,-.181,.011,1.719,.201,cream)
                for(let i=0;i<13;i++)for(let j of both)F((i-6)*.17,j*.418,.014,.061,.061,m.light)
             })
          }
          if(!a.bevel)sign(name,0,H+.407,.161,w-.394,min(.785,w*.157),letter)
          F(0,H+.027,.161,w,.028,shift(c,1.462))
          if(!door&&/BEAUTY|Apollo|LAZARUS|PLATINUM|ALDO|FASHION|JEWELRY|GOLD/.test(name)){
             B(0,H-.151,.588,w-.06,.079,1.231,c,0,.335)
             B(0,H-.467,1.152,w-.067,.245,.042,c)
             sign(name,0,H-.461,1.181,w-.481,.226,letter)
          }
       })
    }
    function retail(o,a){
       const {id,stores}=o,{w}=a
       let list=stores
       if(id===148)list=['148','JEWELRY','McDonald’s']
       else if(id===200&&a.side)list=['2090','HARLEM','OPTICAL','THERESA TOWERS','DENTAL','2090','FABULOUS OPTICAL']
       else if(id===200&&a.rear)list=['2082','HARLEM']
       else if(id===233)list=['TICKETS','THE VICTORIA','RENAISSANCE']
       else if(a.side)list=id===201?['citi','HARLEM','2108']:id===166?['verizon','HARLEM','MARKET']:stores
       else if(a.bevel)list=[stores.at(-1)]
       let sizes=id===148?[.181,.22,.599]:id===230?[.286,.092,.345,.277]:
          id===233?[.274,.452,.274]:id===200&&a.side?[.156,.156,.139,.098,.139,.156,.156]:list.map(()=>1/list.length)
       let x=-w/2
       list.forEach((name,j)=>{
          const W=w*sizes[j]
          shop(o,a,x+W*.5,W,name,name==='THERESA TOWERS'||name==='THE VICTORIA')
          x+=W
       })
    }
    function elevation(o,a){
       const {id,H,h,c}=o,{w}=a
       if(id===200)theresa(o,a)
       if(far)return
       if(id===148){
          // The office curtain wall is visible beside the Studio Museum.
          // Three stories, horizontal spandrels and a continuous end trim.
          const fh=(H-h-1.061)/3
          offices(0,h+fh*1.5,.071,w-.264,fh*3,15,3,5,0x174762)
          for(let j=0;j<=3;j++){
            const y=h+j*fh
            B(0,y,.128,w,.146,.244,j===0?0xc0b8aa:0x596970)
            if(near&&j<3){
              B(0,y+.873,.114,w-.221,.048,.067,0x5c6976)
              B(0,y+fh-.347,.11,w-.224,.049,.059,0x2f4147)
            }
          }
          if(near)for(let j=0;j<=15;j++)B((j/15-.5)*(w-.269),h+fh*1.5,.158,.051,3*fh,.144,0x727579)
          for(let s of both)B((w*.5-.101)*s,h+(H-h)*.5,.086,.237,H-h,.367,cream)
          B(0,H-.531,.075,w,1.052,.403,0xc9c1b0)
          B(0,H-.097,.187,w+.067,.149,.336,cream)
          if(near){
             B(-1.823,h-.419,.188,.91,.847,.193,0x282622)
             const dot=(u,a)=>[-1.823+.158*u+.151*cos(a),h-.649+.494*sin(a),.313]
             for(let s of both)for(let j=0;j<12;j++)rod(...dot(s,j*pi/12),...dot(s,(j+1)*pi/12),.035,0xfbc31a,6)
          }
       }else if(id===230)blumstein(o,a)
       else if(id===233)victoria(o,a)
       else if(id!==200&&H-h>1.21){
          const n=id===215?6:round(w/2.79),f=max(1,round((H-h)/3.894))
          const office=id===215||id===231||id===256||id===125||id===208
          if(!a.bevel){
             offices(0,(h+H)/2,.033,w-.073,H-h,n,f,office?2:1,c)
             if(near){
                const dx=w/n
                if(id===215){
                   for(let i=0;i<n;i++)for(let j=0;j<4;j++)F((i+.5)*dx-w/2+(j-1.5)*dx*.25,(h+H)/2,.091,.057,H-h,slate)
                }
                for(let i=0;i<=n;i++)B(i*dx-w/2,(h+H)/2,.116,office ? .239:.147,H-h,.262,c)
                for(let j=1;j<f;j++)B(0,h+(H-h)*j/f,.081,w,office ? .296:.088,.237,c)
             }
          }
          cornice(w,H,office?0xbdb49f:slate)
       }
       retail(o,a)
    }
    function rooftop(o){
       const {id,c,H,p}=o
       const slab=(x,z,w,d,h,rise,col)=>(B(x,h+rise/2,z,w,rise,d,col))
       if(id===233){
          slab(-122,-60.42,45.421,29.69,H,7.498,0xa4937e)
          slab(-122,-65.063,45.366,20.98,23.141,72.945,0xbfae87)
          slab(-121.773,-38.906,14.596,31.405,H,82.044,0x263c4a)
          slab(-122.076,-54.481,15.758,20.054,94.429,7.061,0x485358)
          if(far)return
          for(let side of both){
             G(-122,0,-65.063+side*10.49,side===1?0:pi,()=>{
                offices(0,59.659,.021,44.92,72.476,18,21,1,0xd1bf98)
                if(near)for(let i=-8;i<=8;i++)B(i*2.499,59.91,.066,.212,72.458,.114,0xd9c096)
             })
             G(-122+side*22.683,0,-65.063,side*half,()=>{
                offices(0,59.594,.031,20.477,72.391,8,21,1,0xc3ae88)
             })
             G(-121.773+side*7.298,0,-38.906,side*half,()=>{
                offices(0,56.578,.021,31.384,81.806,20,23,2,0x4c6773)
                if(near)for(let i=-9;i<=9;i++)F(i*1.569,56.58,.062,.084,81.842,iron)
             })
          }
          G(-121.773,0,-23.203,0,()=>{
             offices(0,56.599,.024,14.598,81.938,11,22,2,0x3b5661)
             for(let s of both)B(6.432*s,56.649,.089,1.437,81.975,.14,0x35434d)
             for(let i=-4;i<=4;i++)F(i*1.309,56.648,.194,.065,81.946,0x738491)
          })
          return
       }
       if(id===215)slab(-80,-63,35.17,15.78,H,4.63,0xaaa9a3)
       if(id===230){
          slab(-124.3,65.237,26.492,12.215,H,4.633,c)
          slab(-133.697,62.812,7.732,7.991,H+4.624,8.147,0x927158)
       }
       if(id===200){
          if(!far)G(-28.852,0,46,-half,()=>{
             F(0,H-5.554,.233,24.134,7.688,0xb59f88)
             sign('HOTEL',0,H-4.271,.251,8.421,2.871,0x61422e)
             sign('THERESA',0,H-7.294,.251,16.887,3.556,0x604632)
          })
          slab(-23.981,46.79,5.11,7.43,H,6.003,0xbab7af)
          for(let z of [24.371,62.14])slab(-25.887,z,4.615,3.154,H,3.196,0xc7bcad)
       }
       if(!near)return
       const v=o.views[0]
       G(v.x,0,v.z,v.A,()=>{
          if(id===215){
             B(0,H+.354,-22.73,18,.726,13.211,0x54595a)
             for(let j=-1;j<=1;j++)B(5.85*j,H+.927,-22.73,.188,.485,13.198,0xbbbbb3)
          }
          const count=min(6,round(v.w/4.532))
          for(let i=0;i<count;i++){
             const x=(i-(count-1)/2)*3.241,z=-5-r()*11
             B(x,H+.457,z,1.734,.916,2.446,0x949695)
             for(let s of both)rod(x,H+.921,z+s*.593,x,H+1.032,z+s*.593,.475,0x383d40,9)
             if(i>0)rod(x-2.217,H+.238,z,x,H+.238,z,.123,0x656c6c,6)
          }
       })
    }
    function powell(){
       const y=ground(61.58,-53.374),concrete=0xbfb49f,cast=0x9d927f
       G(61.581,y,-60.752,0,()=>{
          B(0,44.52,0,56.461,89.131,14.943,0x716e66)
          B(0,86.332,0,45.029,3.471,20.764,0x605d56)
          for(let s of both){
             G(0,0,9.121*s,s===1?0:pi,()=>{
                for(let i of both){
                   const x=i*14.641
                   B(x,44.69,.155,2.483,89.866,4.933,concrete)
                   B(i*24.513,44.687,.117,2.316,89.893,4.721,concrete)
                   B(i*28.05,44.465,0,1.995,89.315,3.858,cast)
                   B(i*19.63,46.478,.041,7.427,79.883,2.796,slate)
                   if(!far){
                      offices(i*19.63,46.536,1.475,7.418,79.866,5,18,2,0x745c46)
                      for(let u of [-2,-1,0,1,2])B(i*19.63+u*1.45,46.568,1.501,.117,79.936,.131,iron)
                      B(i*19.63,45.417,1.497,7.479,.918,.734,concrete)
                   }
                }
                B(0,47.585,1.243,26.849,77.975,2.603,slate)
                B(0,87.785,1.232,26.876,3.059,2.792,concrete)
                B(0,7.969,1.211,26.843,4.856,2.67,concrete)
                if(far)return
                offices(0,48.221,2.591,26.881,75.766,19,18,4,0x675848)
                for(let i=-9;i<=9;i++)B(i*1.411,48.292,2.748,.086,75.807,.193,0x292828)
                for(let j=0;j<18;j++){
                   F(0,11.349+j*4.21,2.793,26.789,.066,0x0f1315)
                   if(near)B(0,10.524+j*4.21,2.677,26.79,.158,.17,0x33281e)
                }
                sign('ADAM CLAYTON POWELL, JR.',0,8.163,2.588,17.58,.736,0x4a443a)
                sign('STATE OFFICE BUILDING',0,7.195,2.588,12.778,.417,0x5e5747)
                if(!near)return
                F(0,2.636,-1.526,37,5.713,0x1c2326)
                B(0,5.704,.276,26.721,.22,4.338,0x907c61)
                for(let i of both){
                   B(i*19.55,6.092,.191,7.376,1.175,3.825,0x8a806f)
                   F(i*19.59,2.663,-1.57,7.578,5.719,iron)
                   for(let j=-2;j<=2;j++){
                      F(i*19.59+j*1.44,2.663,-1.46,1.391,5.57,m.glazing)
                      B(i*19.59+j*1.44+.715,2.663,-1.433,.051,5.57,.129,0x807461)
                   }
                }
                for(let i=-7;i<=7;i++){
                   const x=i*1.808
                   B(x,2.59,-1.455,.107,5.765,.153,silver)
                   B(x,1.281,-1.291,.043,.684,.047,silver)
                   if(i%2===0)B(x,5.539,.525,1.147,.06,.243,m.light)
                   F(x+.88,2.477,-1.36,1.603,5.087,m.glazing)
                }
                B(0,3.383,-1.371,26.61,.126,.234,silver)
                sign('163 WEST 125TH STREET',0,3.977,-1.247,8.537,.333,cream)
             })
             G(29.532*s,0,0,s*half,()=>{
                B(0,43.651,0,16.735,88.244,2.82,concrete)
                if(!far){
                   offices(0,45.856,1.441,13.639,74.427,9,18,2,0x614f48)
                   B(0,47.144,1.49,13.793,2.466,.168,slate)
                   for(let j=-4;j<=4;j++)F(j*1.501,45.862,1.592,.101,74.42,iron)
                }
             })
          }
          if(far)return
          for(let j=0;j<4;j++){
             const x=6.334*(j-1.5)
             B(x,89.602,5.26,5.913,1.299,4.517,cast)
             for(let i of both)rod(x+i*1.347,90.211,5.22,x+i*1.347,90.431,5.22,1.108,slate,12)
          }
          rod(-13,88.317,0,-13,97.24,0,.068,silver,5)
       })
    }
    function memorial(){
       G(34.06,plazaY(34.06,-19.57),-19.57,pi/4,()=>{
          const bronze=0x474334,shine=0x645c47
          const oval=(h,H,w,W,d,D,c,n=28)=>{
             for(let j=0;j<n;j++){
                const a=j*tau/n,b=(j+1)*tau/n,l=[w*cos(a),h,d*sin(a)],r=[w*cos(b),h,d*sin(b)]
                const L=[W*cos(a),H,D*sin(a)],R=[W*cos(b),H,D*sin(b)]
                patch([l,L,R,r],m.metal,c)
                patch([[0,H,0],R,L,[0,H,0]],m.metal,c)
             }
          }
          oval(-.117,.386,4.657,4.657,2.013,2.013,0x212528)
          oval(.384,.432,4.705,4.705,2.032,2.032,0x3a3e40)
          // A tapered, brushed stainless base with dark inlaid side panels.
          oval(.431,3.026,2.042,.453,1.017,.349,0xb2b3ad)
          if(near){
             for(let j=0;j<11;j++){
                const u=(j+1)/12,x=2.052-u*1.589,z=1.025-u*.668
                oval(.431+u*2.595,.437+u*2.595,x,x,z,z,0x818481,24)
             }
             for(let s of both)G(0,1.514,s*.763,s>0?0:pi,()=>{
                B(0,0,0,1.146,1.464,.041,0x252929,0,-.246)
                for(let j=0;j<10;j++)F(0,-.537+j*.076,.182-j*.019,.729,.016,0xaaa899)
                sign('HIGHER GROUND',0,.453,-.073,1.041,.135,cream)
             })
             sign('ADAM CLAYTON POWELL, JR.',0,.205,2.047,1.99,.159,brass)
          }
          // Still bronze figure, approx. eleven feet from foot to head.
          G(.02,2.987,0,0,()=>{
             const body=(x,y,z,X,Y,Z,r,R,c=bronze,n=9)=>{
                const v=new T.Vector3(X-x,Y-y,Z-z)
                const g=new T.CylinderGeometry(R,r,v.length(),n)
                M.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
                k.add(g,c,M.setPosition((x+X)/2,(y+Y)/2,(z+Z)/2));g.dispose()
             }
             body(-.38,.041,-.213,-.871,.995,-.224,.133,.177)
             body(-.871,.993,-.224,-.087,1.593,-.201,.201,.233)
             body(.439,-.156,.212,.49,.774,.198,.135,.174)
             body(.49,.774,.198,-.083,1.594,.201,.18,.241)
             for(let s of both){
                const X=s>0 ? .346:-.453,Y=s>0?-.161:.027
                k.sphere(X-.09,Y,s*.211,.326,.117,.149,bronze)
                B(X-.052,Y-.057,s*.211,.429,.063,.237,0x302f27)
             }
             body(-.107,1.439,.017,-.196,2.494,.017,.357,.431)
             body(-.196,2.496,0,-.238,2.746,0,.439,.225)
             body(-.13,1.282,.009,-.107,1.613,.018,.398,.357)
             if(near){
                for(let j=0;j<3;j++)gem(-.525-j*.014,1.669+j*.194,0,.041,.039,.037,shine)
                gem(-.598,2.481,0,.073,.163,.099,0x373428)
             }
             body(-.268,2.603,0,-.309,2.92,0,.156,.167)
             k.sphere(-.331,2.998,0,.223,.289,.228,bronze)
             k.sphere(-.307,3.128,.016,.222,.195,.224,0x36362d)
             gem(-.531,2.973,.016,.062,.087,.068,shine)
             for(let s of both){
                const p=s*.379,x=s>0?-.437:.119,X=s>0?-.968:.262
                body(-.21,2.51,p,x,1.966,p*1.18,.164,.128)
                body(x,1.966,p*1.18,X,1.806,p*1.162,.127,.095)
                k.sphere(X-.066,1.746,p*1.162,.119,.149,.107,shine)
                if(near){
                   k.sphere(-.21,2.487,p,.167,.178,.17,bronze)
                   k.sphere(x,1.968,p*1.18,.132,.133,.129,bronze)
                   k.sphere(s>0?.49:-.871,s>0?.774:.993,s>0?.198:-.224,.182,.177,.18,bronze)
                   body(X,1.806,p*1.162,.862*X+.138*x,1.828,p*1.166,.109,.116,shine)
                   patch([[-.361,2.688,s*.194],[-.527,2.534,s*.249],[-.57,2.317,s*.177],[-.568,2.057,0]],m.metal,shine)
                   gem(-.303,3.008,s*.21,.051,.084,.032,shine)
                   gem(-.487,3.042,s*.123,.041,.028,.037,0x373428)
                   rod(-.382,2.599,s*.293,-.554,2.137,s*.194,.04,shine,6)
                }
                for(let j=0;j<7;j++){
                   const P=(i,u)=>[.071+i*.169-.128*u,2.191-.122*i-u*(.758-.213*i/7),s*(.237+sin(i*.51)*.168+.098*u)]
                   patch([P(j,0),P(j+1,0),P(j+1,1),P(j,1)],m.metal,bronze)
                }
             }
          })
       })
    }
    function plaza(){
       if(far)return
       const P=(x,z,h=.0)=>[x,plazaY(x,z)+h,z]
       // Gray grid with the dark sweeping paving arc visible from above.
       for(let i=0;i<22;i++)for(let j=i>=15?-5:0;j<10;j++){
          const x=30.641+i*3.994,z=-53.577+j*3.814
          patch([P(x,z),P(x,z+3.814),P(x+3.994,z+3.814),P(x+3.994,z)],m.stone,r()>.3?0xb6ac9e:0xafa599,[0,0,0,.82,1.13,.82,1.13,0])
       }
       const walkArc=new T.CatmullRomCurve3([[34.05,-44.19],[35.57,-30.67],[45.381,-22.151],[67.292,-21.438],[91.649,-29.31],[108.18,-42.782],[111.113,-58.66],[104.121,-69.816]].map(([x,z])=>new T.Vector3(x,0,z)))
       function sweep(t,u){
          const p=walkArc.getPointAt(t),v=walkArc.getTangentAt(t),w=2.167+1.716*t
          return P(p.x-v.z*w*u,p.z+v.x*w*u,.058)
       }
       for(let i=0;i<58;i++){
          const a=i/58,b=(i+1)/58
          patch([sweep(a,-1),sweep(a,1),sweep(b,1),sweep(b,-1)],m.stone,0x666465)
       }
       memorial()
       for(let [x,z,w,A] of benches)G(x,plazaY(x,z),z,A,()=>{
          const n=near?40:15
          const U=t=>[(t-.5)*w,.422*sin((t-.5)*tau*3)]
          for(let i=0;i<n;i++){
             const a=U(i/n),b=U((i+1)/n),l=getLine(a,b)
             G(l.x,0,l.z,l.A,()=>{
                B(0,.269,0,l.w+.077,.488,.956,0x43433f)
                B(0,.524,0,l.w+.072,.085,1.109,0x8e7660)
                if(near){
                   for(let k of both)F(k*l.w*.389,.57,0,.024,1.128,0x2f302c,0,-half)
                   B(0,.737,.06,l.w+.031,.379,.077,0x343635)
                   B(0,.921,.061,l.w+.042,.045,.091,0xb8a995)
                }
             })
          }
       })
       if(!near)return
       for(let [x,z] of poleSites)G(x,plazaY(x,z),z,0,()=>{
          const flag=z===-40.63,H=flag?10.667:4.139
          rod(0,-.04,0,0,H,0,.067,flag?silver:slate,7)
          rod(0,0,0,0,.407,0,.124,slate,8)
          if(flag){
             gem(0,H+.08,0,.104,.105,.105,brass)
             for(let j=0;j<13;j++){
                const y=H-j*.091
                patch([[0,y,0],[0,y-.092,0],[1.915,y-.393,.327],[1.915,y-.302,.327]],m.room,x>46?0x273b60:j%2?cream:0xa33437)
             }
             if(x<46)patch([[0,H,.01],[0,H-.631,.01],[.854,H-.774,.17],[.854,H-.133,.17]],m.room,0x243657)
          }else{
             B(0,H,0,.617,.139,.613,slate)
             B(0,H-.096,0,.537,.058,.542,m.cool)
          }
       })
       // Perimeter bollards stay within the edge of the forecourt.
       for(let x of bollards){
          const z=-15.968,y=plazaY(x,z)
          rod(x,y-.042,z,x,y+.731,z,.104,silver,7)
          rod(x,y+.661,z,x,y+.688,z,.109,slate,7)
       }
    }
    G(b.x,0,b.z,b.ry,()=>{
       for(let o of rows)G(0,o.y,0,0,()=>{
          const {p,base,H,h,id,c}=o
          if(far)shell(p,-1.523,H,c)
          else{
             if(near)shell(base,-1.524,h,0x564736)
             else shell(p,-1.524,h,slate)
             if(id===200){
                const upper=[[...p[0]],[...p[1]],[-34.3,30.8],[-28.8,30.8],[-28.8,61.1],[-34.3,61.1],[...p[2]],[...p[3]]]
                shell(p,h,7.1,c);shell(upper,7.1,H,c,12)
             }else if(H>h)shell(p,h,H,c,id===233||id===230||id===215?4:id===2108?5:0)
          }
          rooftop(o)
          for(let a of o.views)G(a.x,0,a.z,a.A,()=>elevation(o,a))
       })
       powell()
       plaza()
    })
    quad.dispose();ico.dispose()
 }
 window.Landmarks ||= {}
 // A standalone Victoria can replace the porch and towers before
 // landmark initialization. Preserve the low-detail fallback otherwise.
 function claimVictoria(){
    const row=rows.findIndex(o=>o.id===233),i=bins.indexOf('1058657')
    if(row<0||i<0)return false
    rows.splice(row,1);bins.splice(i,1)
    return true
 }
 window.Landmarks.harlem125={label:'West 125th Street',bins,ignoreBins:bins,walls,init,walk,absoluteY:true,claimVictoria,
   lon:-73.948406978532,lat:40.809013997414,north:29,w:356,depth:158,h:111,build}
})()
