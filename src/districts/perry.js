'use strict'
// Van Nest block and Bleecker corner. Local X follows Perry to West Fourth.
// See research/perry.md for footprint provenance and interpretation.
;(()=>{
 const pi=Math.PI,tau=pi*2,{cos,sin,abs,min,max}=Math,sides=[-1,1],cache=new WeakMap()
 const chalk=0xe4dccc,buff=0xc9b89e,iron=0x242426,soot=0x14181b,gold=0xb88c47,glass=0x344149
 // Address, BIN, surveyed height, storeys, bays, masonry, trim, sash,
 // steps, entry bay, return bay count (signed), footprint clockwise.
 const rows=[
   [60,1011261,13.5,3,3,0x947567,0x896a5b,0x202124,1,0,0,[112.08,8.99,105.91,9.01,105.97,24.51,109.52,24.5,109.54,27.83,112.15,27.82]],
   [62,1011260,13.5,3,3,0xa28372,0x997a6b,0x2d2520,11,0,0,[105.91,9.01,99.55,9.04,99.61,24.53,105.97,24.51]],
   [64,1011259,13.5,3,3,0x997f70,0x8b7163,0x1c2322,11,0,0,[99.55,9.67,93.47,9.7,93.54,27.53,99.62,27.5]],
   [66,1011258,13.89,3,3,0x867267,0x80675c,0x222120,11,0,0,[93.47,9.06,87.39,9.08,87.46,27.55,93.54,27.53]],
   [68,1011257,17.17,4,3,0xc7957d,0xaf725a,0x342723,2,2,0,[87.39,9.08,81.3,9.11,81.37,27.57,87.46,27.55]],
   [70,1011256,17.32,4,3,0xe2d5bd,0xd9ccb2,0x413a37,6,0,0,[81.3,9.11,75.4,9.13,75.46,24.9,81.36,24.88]],
   [72,1011255,16.62,4,3,0x886b5e,0x73564b,0x292021,1,0,0,[75.4,9.13,69.04,9.15,69.1,24.2,73.03,24.18,73.05,28.12,75.48,28.11]],
   [74,1011254,14.28,3,3,0xa68978,0x907366,0x252520,1,0,0,[69.04,9.15,62.78,9.18,62.84,24.22,69.1,24.2]],
   [76,1011253,14.02,3,3,0x82685a,0x74584c,0x2b2020,11,0,0,[62.78,9.18,57,9.2,57.06,24.25,62.84,24.22]],
   [78,1011252,14.9,3,3,0xa3583e,0xc0af9c,0x282324,1,0,0,[57,9.2,50.99,9.22,51.05,24.27,57.06,24.25]],
   [80,1011251,18.62,5,6,0x984932,0xbf9880,0x302825,3,2.5,0,[50.99,9.22,38.53,9.27,38.58,24.32,40.66,24.31,39.89,25.32,39.91,30.17,50.33,30.13,50.31,25.28,49.34,24.27,51.05,24.27]],
   [84,1011250,14.47,3,3,0x937e73,0x6f564a,0x222322,10,2,0,[38.53,9.27,32.38,9.3,32.45,27.81,38.6,27.79]],
   [86,1011249,16.16,4,3,0xac5941,0xc8b99f,0x252320,2,0,0,[32.37,7.01,26.26,7.04,26.3,18.75,32.41,18.73]],
   [61,1078191,12.99,3,4,0xa55442,0xd9cab1,0xe8e3d8,5,1,0,[99.06,-6.55,107.26,-6.69,106.94,-24.65,98.74,-24.51]],
   [63,1011318,21.44,6,6,0xba9269,0xe0cdb2,0x45372f,2,2.5,0,[84.14,-7.07,99.04,-7.33,98.91,-14.75,95.25,-14.68,95.11,-22.52,95.81,-22.53,95.76,-25.26,98.72,-25.31,98.6,-32.45,83.69,-32.19,83.82,-25.05,86.83,-25.1,86.85,-23.51,87.87,-23.52,88.02,-14.9,84,-14.83]],
   [67,1078193,18.17,5,1,0x9e8472,0x7a5e53,0x252324,3,0,0,[78.05,-8.06,80.33,-8.1,82.27,-7.03,84.15,-7.06,83.79,-27.22,81.75,-27.18,81.66,-32.09,77.62,-32.02]],
   [69,1078194,18.18,5,3,0x9e8472,0x7a5e53,0x252324,3,2,0,[72.66,-7.97,78.05,-8.06,77.62,-32.02,73.96,-31.95,74.05,-27.05,72.32,-27.02]],
   [71,1011319,12.97,3,3,0x846b5e,0x6c5348,0x211f22,10,0,0,[66.97,-7.87,72.65,-7.97,72.37,-23.73,66.69,-23.63]],
   [73,1011320,16.9,4,3,0x877369,0x6c594e,0x181c1d,1,0,0,[61.24,-7.77,66.97,-7.87,66.69,-23.63,60.96,-23.53]],
   [75,1011321,14.32,3,4,0xa65944,0x977261,0x38353a,1,0,0,[52.94,-7.62,61.24,-7.77,60.96,-23.53,52.66,-23.38]],
   [77,1011322,25.02,6,4,0xad7a57,0xe1ccac,0x242629,8,1.5,0,[45.69,-7.5,52.94,-7.62,52.83,-13.46,51.94,-14.62,51.82,-21.09,50.81,-21.08,50.78,-22.76,51.79,-22.77,51.74,-25.91,52.59,-27.16,52.49,-32.66,45.24,-32.54,45.34,-27.04,46.26,-25.81,46.31,-22.68,47.48,-22.7,46.92,-21.56,46.97,-18.4,47.57,-17.88,46.4,-17.86,46.46,-14.52,45.58,-13.33]],
   [79,1011323,18.47,5,4,0x914931,0xb68d79,0x403832,5,2.5,0,[38.36,-7.37,45.69,-7.5,45.24,-32.54,37.91,-32.41,38.02,-26.37,40.57,-26.42,40.64,-22.6,38.09,-22.56,38.16,-18.7,40.71,-18.74,40.79,-14.45,38.23,-14.41]],
   [81,1011324,18.16,5,4,0x914931,0xb68d79,0x403832,5,.5,0,[30.56,-7.23,38.36,-7.37,38.23,-14.41,37.35,-15.47,37.31,-18.01,38.16,-18.7,38.09,-22.56,36.67,-22.53,36.65,-23.87,37.2,-23.88,37.04,-32.87,29.75,-32.74,29.84,-28.06,30.52,-28.07,30.57,-25.39,31.73,-25.41,31.78,-22.45,30.29,-22.42,30.36,-18.61,30.94,-17.94,30.99,-15.36,30.43,-14.27]],
   [83,1067711,8.53,3,3,0x954b3c,0xbdaf97,0x232426,1,2,0,[23.91,-7.69,30.55,-7.81,30.33,-20.24,23.69,-20.12]],
   [85,1011326,12.9,3,3,0xa84e38,0xe0d2b9,0x2b2c27,3,0,0,[17.34,-7.58,23.91,-7.69,23.69,-20.12,17.12,-20]],
   [381,1011247,17.85,5,3,0xb15e4a,0xbe8874,0x292323,0,0,0,[8.09,15.19,8.12,22.04,25.52,21.98,25.49,15.12]],
   [383,1011248,17.22,5,3,0xb7584c,0xb48070,0x322725,0,0,-7,[8.06,7.11,8.09,15.19,26.29,15.12,26.26,7.04]],
   [384,1011232,20.34,6,5,0xe6d8c1,0xd4b49c,0x26221e,0,0,7,[-7.72,20.38,-7.71,7.47,-26.74,7.45,-26.75,20.21,-22.45,20.22,-22.44,16.21,-18.33,16.22,-18.33,20.36]],
   [385,1011327,9.88,3,3,0xbbb9b2,0xe8e2d4,0x383936,0,0,4,[7.39,-14.63,7.52,-7.4,17.34,-7.58,17.19,-15.85,15.29,-15.82,15.31,-14.77]],
   [386,1011293,9.67,3,3,0xc0bcb3,0xd6cdbc,0x242222,0,0,-6,[-7.78,-7.56,-7.74,-13.42,-23.23,-13.51,-23.26,-7.65]],
   [387,1011329,9.58,3,2,0xc0bdb6,0xe5ded3,0x312c2c,0,0,0,[7.31,-19.36,7.39,-14.63,15.31,-14.77,15.29,-15.82,17.19,-15.85,17.13,-19.54]],
   [388,1011292,13.62,4,3,0xa75f46,0xe3d3b0,0x392c29,0,0,0,[-7.74,-13.42,-7.71,-19.39,-20.48,-19.47,-20.51,-13.49]]
 ].map(([id,bin,h,floors,n,c,t,f,steps,bay,end,flat])=>{
    const p=[]
    for(let i=0;i<flat.length;i+=2)p.push([flat[i],flat[i+1]])
    return {id,bin:String(bin),h,floors,n,c,t,f,steps,bay,end,p}
 })
 const bins=rows.map(o=>o.bin),walls=[],stairs=[]
 const angle=(a,b)=>Math.atan2(a[1]-b[1],b[0]-a[0])
 function line(a,b){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=Math.hypot(a[0]-b[0],a[1]-b[1]),A=angle(a,b)
    const C=cos(A),S=sin(A),at=(u,v)=>[x+u*C+v*S,z-u*S+v*C]
    const rect=(u,v,W,D)=>walls.push([at(u,v),at(u+W,v),at(u+W,v+D),at(u,v+D)])
    return {x,z,w,A,C,S,at,rect}
 }
 function init(k,b){
    const C=cos(b.ry),S=sin(b.ry)
    const level=(x,z)=>k.height?.(b.x+x*C+z*S,b.z-x*S+z*C)||0
    walls.length=stairs.length=0
    for(const o of rows){
       const {id,p,n,bay,end,steps}=o,a=line(p[0],p[1]),{w,rect}=a
       const y=level(a.x,a.z),Y=y+steps*.186
       o.front=a;o.y=y
       o.ret=end?end>0?line(p[1],p[2]):line(p.at(-1),p[0]):null
       if(id>300){
          const base=p.map(q=>q.slice())
          for(const i of [0,1])base[i]=a.at(w*(i-.5),-.88)
          if(end){
             let i=end>0?1:0,j=end>0?2:p.length-1
             base[i]=o.ret.at(-Math.sign(end)*(o.ret.w/2-.88),-.88)
             base[j]=o.ret.at(Math.sign(end)*o.ret.w/2,-.88)
          }
          o.base=base;walls.push(base)
          rect(-w/2,-.91,w,1.04)
          o.ret?.rect(-o.ret.w/2,-.91,o.ret.w,1.04)
          continue
       }
       walls.push(p)
       const deep=id%2===0&&id<=84
       const width=id===70?2.02:id===77?1.96:steps>6?1.76:1.57
       const half=width/2,X=(bay-(n-1)/2)*(w-.36)/n,land=steps>=8 ? .87:.652
       const step=steps>7&&id%2===1 ? .23:.279,run=land+steps*step
       const fence=deep?min(3.72,a.z-5.21):id===71?2.12:abs(a.z)>7.52?1.59:.98
       const gardens=[]
       if(id===79||id===81){
          // These two tenements have side flights. Local +Z of the
          // step frame runs parallel to the storefronts.
          const side=id===79?1:-1,z=.912
          const start=a.at(X-side*half,z),end=a.at(X+side*half,z),edge=line(start,end)
          const yaw=a.A-side*pi/2
          const off=X-side*(half+steps*step),x0=min(X-half,off),x1=max(X+half,off)
          const left=side>0?-w/2:x1+1.317,right=side>0?x0-1.317:w/2
          gardens.push({x:(left+right)/2,w:right-left})
          rect(left,.01,right-left,1.693)
          rect(x0,.01,x1-x0,.228)
          rect(x0,1.622,x1-x0,.162)
          rect(side>0?x1-.09:x0,.01,.09,1.67)
          const s={...a,X,width,half,run,land,y,Y,step,steps,fence:1.693,gardens,side}
          o.s=s
          stairs.push({...s,x:edge.x,z:edge.z,X:0,run:half+steps*step,land:half,C:cos(yaw),S:sin(yaw),side})
          continue
       }
       for(const s of sides){
          const left=s<0?-w/2:X+half+.06,right=s<0?X-half-.06:w/2
          if(right-left<.36)continue
          gardens.push({x:(left+right)/2,w:right-left})
          rect(left,.01,right-left,fence)
       }
       const chain=id===66
       o.s={...a,X,half,width,step,land,run,y,Y,steps,chain,fence,gardens}
       if(chain)rect(X-half,.01,width,run)
       else{
          rect(X-half,.01,.089,run);rect(X+half-.089,.01,.089,run)
          stairs.push(o.s)
       }
       rect(-w/2,-.16,w,.39)
    }
    line([91,4.46],[91.2,4.46]).rect(-.146,-.15,.292,.30)
 }
 function walk(x,z){
    for(const {x:X,z:Z,C,S,X:cx,half,run,step,steps,y,side} of stairs){
       if(abs(x-X)>7||abs(z-Z)>5)continue
       const u=(x-X)*C-(z-Z)*S,v=(x-X)*S+(z-Z)*C
       if(v>=(side?-half:0)&&v<=run&&abs(u-cx)<=half)
          return y+.186*min(steps,1+Math.floor((run-v)/step))
    }
    return null
 }
 const shops={
    381:['IL BISONTE',0x443834],383:['Brooklinen',0x253649],384:['D Ô E N',0x202126],
    385:['ana luisa',0x952c24],386:['ROBERT MARC NYC',0x232323],387:['LELE SADOUGHI',0x36302d],388:['BOYAR GIFTS',0x27433c]
 }
 const labels=rows.map(o=>String(o.id)).concat(Object.values(shops).map(s=>s[0]),['PRIVATE','PROPERTY','NO TRESPASSING','88','92','87','91','NEW YORK','FLORENCE','WEST VILLAGE'])
 function textures(k){
    if(cache.has(k.shared))return cache.get(k.shared)
    const {T}=k,r=k.rng(1007017),widths=[]
    const letters=k.tex(1536,1024,c=>{
       c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
       labels.forEach((s,i)=>{
          c.font=([31,32,33,34,35,36,37,38,39,40,41].includes(i)?'bold 45px Arial':[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30].includes(i)?'47px Georgia':'500 43px Arial')
          const w=Math.min(369,Math.ceil(c.measureText(s).width)+4)
          widths.push(w)
          c.fillText(s,192+384*(i%4),32+64*(i>>2),w-2)
       })
    })
    const brick=k.tex(768,512,c=>{
       const line=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
       line(0,0,768,512,'#c5baac')
       for(let j=0;j<40;j++)for(let i=-1;i<24;i++){
          const x=(i+j%2*.5)*32,y=j*12.8
          const w=31.21-r()*.7,h=11.98-r()*.45,v=172+r()*82|0
          line(x,y,w,h,'rgb('+[v,v-.5-r()*9,v-1-r()*11].join(',')+')')
          line(x,y,w,1,'#2c17133c');line(x,y+h-.89,w,1,'#fff6e441')
          for(let m=0;m<8;m++)line(x+r()*24,y+r()*10,r()*7,1.15,'#503d321e')
       }
    })
    brick.wrapS=brick.wrapT=T.RepeatWrapping
    const panes=k.tex(1536,768,c=>{
       for(let j=0;j<12;j++){
          c.save();c.translate((j%6)*256,Math.floor(j/6)*384);c.beginPath();c.rect(0,0,256,384);c.clip()
          const shade=[0,0,0,0,70,114,178,64,277,0,338,11][j]
          const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
          const g=c.createLinearGradient(0,0,0,384)
          g.addColorStop(0,'#14151a');g.addColorStop(.73,j===1?'#664630':'#252428');g.addColorStop(1,'#171618')
          rect(0,0,256,384,g)
          for(let i of sides){
             let w=22+46*r(),x=i===1?256-w:0
             rect(x,0,w,384,j%2?'#f2e6c728':'#fff4e308')
             for(let u=0;u<w;u+=5+r()*7)rect(x+u,0,3,384,i===1?'#ffffff12':'#1313152c')
          }
          if(j%3===1)rect(44,122,138,3,'#f5d593ad')
          if(shade){
            rect(0,0,256,shade,j%2?'#a79a84':'#c1bcae')
            for(let y=0;y<shade;y+=5)rect(0,y,256,1.3,'#251d1d5b')
            rect(0,shade,256,4,'#8a806c')
          }
          rect(0,0,256,12,'#100c1070');rect(247,0,9,384,'#13121660')
          c.restore()
       }
    })
    const lace=k.tex(96,416,c=>{
       c.strokeStyle='#181a1b';c.fillStyle='#191b1c';c.lineWidth=7
       c.fillRect(43,0,10,416)
       for(let i of [67,108,283,327])c.fillRect(38,i,20,12)
       c.beginPath();c.ellipse(48,202,32,84,0,0,tau);c.stroke()
       for(let i of [35,374]){
          c.beginPath();c.ellipse(0,i,42,28,0,0,tau);c.stroke()
          c.beginPath();c.ellipse(96,i,42,28,0,0,tau);c.stroke()
       }
    })
    lace.wrapS=lace.wrapT=T.RepeatWrapping
    const rock=k.tex(512,512,c=>{
       c.fillStyle='#f0eeed';c.fillRect(0,0,512,512)
       for(let i=0;i<15490;i++){
          c.fillStyle=i%3?'rgba(57,35,26,.074)':'rgba(255,255,247,.38)'
          c.fillRect(r()*512,r()*512,.5+r()*r()*9,.5+r()*2.2)
       }
       for(let i=0;i<8;i++){
          const y=i*64
          c.fillStyle='#281c1844';c.fillRect(0,y,512,.93)
          c.fillRect((128*i)%512,y,.87,64);c.fillRect((128*i+256)%512,y,.87,64)
          c.fillStyle='#ffffee91';c.fillRect(0,y+1,512,.91)
       }
    })
    rock.wrapS=rock.wrapT=T.RepeatWrapping
    const blades=k.tex(256,256,c=>{
       for(let j=0;j<15;j++){
          const x=43+r()*171
          for(let i=0;i<49;i++){
             let a=r()*tau,d=r()*38
             const v=136+r()*109|0
             c.fillStyle='rgb('+[v,v,v-15].join(',')+')'
             c.beginPath();c.ellipse(x+d*cos(a),222-i*3.75+sin(a)*d,4+r()*6,2+r()*3,a,0,tau);c.fill()
          }
       }
    })
    const m={
       iron:new T.MeshStandardMaterial({map:lace,side:T.DoubleSide,alphaTest:.45}),
       stone:new T.MeshStandardMaterial({map:rock,vertexColors:true,bumpMap:rock,bumpScale:.046,roughness:.83}),
       leaves:new T.MeshStandardMaterial({map:blades,vertexColors:true,side:T.DoubleSide,alphaTest:.44}),
       print:new T.MeshBasicMaterial({map:letters,vertexColors:true,alphaTest:.25,side:T.DoubleSide}),
       brick:new T.MeshStandardMaterial({map:brick,vertexColors:true,bumpMap:brick,bumpScale:.019,roughness:.91}),
       window:new T.MeshBasicMaterial({map:panes}),
       glass:new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false}),
       light:new T.MeshBasicMaterial({color:0xffde99,toneMapped:false}),
       room:new T.MeshStandardMaterial({vertexColors:true,emissive:0x422d20,roughness:.79,side:T.DoubleSide}),
       detail:new T.MeshStandardMaterial({vertexColors:true,roughness:.57,side:T.DoubleSide}),
       widths
    }
    for(const mat of [m.light,m.print,m.glass])mat.userData.noShadow=true
    for(const mat of [m.glass,m.window]){
       const see=mat===m.glass
       mat.customProgramCacheKey=()=>see?'py-shop':'py-loft'
       mat.onBeforeCompile=s=>{
          const a='varying vec3 perryPt; varying vec3 perryN;\n'
          s.vertexShader=a+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            perryPt=(modelMatrix*vec4(position,1.)).xyz;
            perryN=mat3(modelMatrix)*normal;`)
          s.fragmentShader=a+s.fragmentShader.replace('#include <map_fragment>',`
            #include <map_fragment>
            vec3 sight=normalize(cameraPosition-perryPt),n=normalize(perryN);
            vec3 r=reflect(-sight,n);
            float f=clamp(dot(n,sight),.08,1.);
            vec3 pt=perryPt+r*mix(20.,13.6,abs(n.x))/f;
            vec2 q=vec2(pt.x*n.z-pt.z*n.x,pt.y);
            float lot=fract(sin(floor(q.x/8.6)*47.41)*709.2);
            vec2 win=vec2(q.x*.36,q.y*.237);
            vec2 v=abs(fract(win)-.5);
            vec2 a=min(fwidth(win)+.021,vec2(.22));
            vec2 light=1.-smoothstep(vec2(.278,.342)-a,vec2(.278,.342)+a,v);
            vec3 facade=mix(vec3(.28,.114,.067),vec3(.39,.361,.311),lot);
            facade*=1.-.21*smoothstep(.41,.485,v.y);
            facade=mix(facade,vec3(.063,.087,.102),light.x*light.y);
            vec3 sky=mix(vec3(.92,1.,1.11),vec3(.19,.444,.765),smoothstep(.05,.94,r.y));
            vec3 view=mix(vec3(.112,.107,.103),mix(facade,sky,smoothstep(10.+lot*10.,11.+lot*10.,q.y)),smoothstep(-.4,1.4,q.y));
            float l=sin(q.x*.68+r.z)*cos(q.y*.31)+.47*sin(q.x*7.)*cos(q.y*7.)+.27*cos(q.y*16.+q.x*13.);
            view=mix(view,vec3(.106,.155,.053),.8*smoothstep(-.58,.22,l)*smoothstep(2.,6.,q.y)*(1.-smoothstep(11.,18.,q.y)));
            float strength=.16+.58*pow(1.-f,2.31);
            ${see?'diffuseColor=vec4(view,strength);':'diffuseColor.rgb=mix(diffuseColor.rgb,view,strength+.076);'}
          `)
       }
    }
    cache.set(k.shared,m);return m
 }
 function build(k,anchor,lod=0){
   const {T,box:B,group:G,plane:F,rod}=k,near=!lod,far=lod===2,m=far?{}:textures(k),r=k.rng(426)
   const q=new T.PlaneGeometry(),tint=new T.Color(),D=near?window.UptownDetail(k):null
   q.setIndex([0,1,2,0,2,3])
   q.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function patch(p,mat,uv,color=0xffffff){
      if(typeof mat==='number'){color=mat;mat=m.detail||color}
      const a=q.attributes;tint.set(color)
      for(let i=0;i<4;i++){
        a.position.setXYZ(i,...p[i]);a.color.setXYZ(i,tint.r,tint.g,tint.b)
      }
      a.uv.array.set(uv||[0,0,1,0,1,1,0,1]);q.computeVertexNormals()
      k.add(q,mat)
   }
   const tile=(x,y,z,w,h,material,u,v,U,V,color)=>patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],material,[u,v,U,v,U,V,u,V],color)
   function sign(j,x,y,z,w,h,color=chalk){
      j=labels.indexOf(String(j));const a=(j%4+.5)/4,d=m.widths[j]/3072,v=(15-(j>>2))/16
      tile(x,y,z,w,h,m.print,a-d,v,a+d,v+.0625,color)
   }
   const brick=(x,y,z,w,h,c)=>tile(x,y,z,w,h,m.brick,0,0,w/5.13,h/3.21,c)
   function pane(x,y,z,w,h){
     const j=r()*12|0,a=(j%6)/6,b=j<6 ? .5:0
     if(near)D.glass(x,y,z,w,h,j+Math.round(x*11+y*7),false)
     else tile(x,y,z,w,h,m.window,a+.002,b+.002,a+.164,b+.498)
   }
   function bar(x,y,X,Y,z,d,c){
      const a=Math.atan2(Y-y,X-x),l=Math.hypot(Y-y,X-x)
      F((x+X)/2,(y+Y)/2,z,l,d,c,0,0,a)
   }
   function slope(x,y,X,Y,z,d,depth,c){
      B((x+X)/2,(y+Y)/2,z,Math.hypot(Y-y,X-x),d,depth,c,0,0,Math.atan2(Y-y,X-x))
   }
   function arch(x,y,z,w,h,thick,c,fill){
      const n=near?10:4
      for(let j=0;j<n;j++){
         const point=(i,t)=>[x+(w/2+t)*cos(i*pi/n),y+(h+t)*sin(i*pi/n),z]
         const a=point(j,0),b=point(j+1,0)
         patch([a,b,point(j+1,thick),point(j,thick)],c)
         if(fill)patch([[a[0],y-.013,z-.065],[b[0],y-.013,z-.065],[b[0],b[1],z-.065],[a[0],a[1],z-.065]],fill)
         if(fill&&near&&h>.51&&j%3===1)bar(x,y,a[0],a[1],z-.035,.034,iron)
      }
   }
   function outline(p,lo,h,c){
     const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
     const g=new T.ExtrudeGeometry(shape,{depth:h-lo,bevelEnabled:false})
     g.rotateX(-pi/2).translate(0,lo,0);k.add(g,c);g.dispose()
     if(!far){
       const roof=new T.ShapeGeometry(shape)
       roof.rotateX(-pi/2).translate(0,h+.024,0);k.add(roof,0x635f59);roof.dispose()
     }
   }
   function along(a,b,fn){
     const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
     G(x,0,z,angle(a,b),()=>fn(Math.hypot(a[0]-b[0],a[1]-b[1])))
   }
   function ladder(x,w,start,dy,count,c){
      for(let i=0;i<count;i++){
         const y=start+i*dy,run=.59*w
         B(x,y,.701,w,.086,1.296,c)
         if(!near)continue
         B(x,y+.959,1.321,w,.049,.052,c)
         F(x,y+.236,1.336,w,.034,c)
         for(let j=0;j<=20;j++)F(x+w*(j/20-.5),y+.502,1.348,.024,.906,c)
         for(let s of sides){
           B(x+s*w*.494,y+.955,.699,.046,.046,1.277,c)
           B(x+s*w*.418,y-.431,.694,.072,.074,1.401,c,0,-.587)
           B(x+s*w*.492,y+.498,.706,.034,.954,.044,c)
         }
         if(i>0){
            const a=x-run/2,b=x+run/2
            for(let z of [.172,.793])slope(a,y-dy,b,y,z,.121,.045,c)
            for(let j=1;j<14;j++){
               const X=a+j*run/14,Y=y-dy+j*dy/14
               patch([[X-.14,Y,.181],[X+.14,Y,.181],[X+.14,Y,.785],[X-.14,Y,.785]],c)
               F(X,Y+.414,.796,.025,.911,c)
            }
            bar(a,y-dy+.847,b,y+.847,.804,.042,c)
         }else{
            for(let s of sides)B(x-.52+s*.226,y-.378,1.396,.032,2.859,.048,c)
            for(let j=0;j<10;j++)F(x-.52,y+.927-.291*j,1.42,.476,.038,c)
         }
      }
   }
   const mid=lod===1,tr=(x,y,z,w,h,c)=>tile(x,y,z,w,h,m.stone,0,0,w/3.28,h/3.23,c)
   const shade=(c,s)=>tint.set(c).multiplyScalar(s).getHex()
   const orb=new T.IcosahedronGeometry(1,0),M=new T.Matrix4()
   const gem=(x,y,z,a,b,d,c)=>k.add(orb,c,M.makeScale(a,b,d).setPosition(x,y,z))
   function sprig(x,y,z,w,h=1,color=0x57783a,leaves=4){
      for(let i=0;i<leaves;i++){
         const a=pi*i/leaves,D=w*.611*cos(a),Z=w*.611*sin(a),D2=D+.12*w*(r()-.5)
         const y0=y+h*(r()*.17-.14),Y=y0+h
         patch([[x-D,y0,z-Z],[x+D,y0,z+Z],[x+D2,Y,z+Z],[x-D2,Y,z-Z]],m.leaves,null,shade(color,.65+r()*.85))
      }
   }
   // Arches are separate soffit, fascia, reveal and keystone surfaces.
   function vault(x,y,z,w,rise,d,c,border=.105,n=12){
      const P=(a,t,D)=>[x+(w/2+t)*cos(a),y+(rise+t)*sin(a),z+D]
      for(let j=0;j<n;j++){
         const a=j*pi/n,b=(j+1)*pi/n
         const ring=(t,D,u,U,col)=>patch([P(a,t,D),P(b,t,D),P(b,u,U),P(a,u,U)],col)
         ring(0,0,border,0,c)
         ring(0,0,0,-d,shade(c,.52))
         ring(border,0,border,-d,c)
         ring(.015,.015,.032,.015,shade(c,1.36))
      }
      B(x,y+rise+border*.43,z-.29*d,.136,border*1.48,d*.86,shade(c,1.19))
   }
   function windowSash(x,y,w,h,o,level,z=.112){
      const {id,t,f}=o,block=id<=85&&id>=60&&!(id%2)&&![68,78,80].includes(id)
      const tall=level===0&&block,l=y-h/2,u=l+h
      if(mid){F(x,y,z,w,h,glass);F(x,l,z+.028,w+.28,.139,t);return}
      const pointed=id===70&&level===0||(id===81||id===79)&&level===2||id===80&&level===0
      const archRise=pointed?w*.475:(tall||[72,74,76,62,66,71,73].includes(id)) ? .154:0
      F(x,y,z-.041,w+.144,h+.169,0x332b29)
      pane(x,y,z,w,h)
      if(archRise){
         arch(x,u,z+.035,w,archRise,.082,t,glass)
         if(pointed||tall||id===66)vault(x,u,z+.116,w+.02,archRise,.106,t,.092,10)
         if(id===64&&level===0){
            B(x,u+.23,z+.084,w+.43,.119,.315,t)
            B(x,u+.319,z+.099,w+.51,.071,.349,t)
         }
      }else{
         D.face(x,u+.129,z+.048,w+.214,.196,t)
         B(x,u+.206,z+.038,w+.31,.079,.278,t)
      }
      for(let s of sides){
         const X=x+s*(w/2+.024)
         F(X,y,z+.031,.069,h+.066,f)
         patch([[X,l,z+.021],[X,u,z+.021],[X,u,z+.123],[X,l,z+.123]],shade(t,.47))
         if(block||id===73||id===71||id===63)F(X+s*.074,y,z+.12,.118,h+.025,t)
      }
      D.block(x,l-.062,z+.222,w+.309,.115,.269,t)
      if(block){
         D.face(x,l-.032,z+.23,w+.344,.049,t,1.162,1.366)
         if(level<2)for(let s of sides){
            D.block(x+s*(w*.5-.071),l-.174,z+.138,.119,.126,.127,t)
            F(x+s*(w*.5-.071),l-.152,z+.146,.094,.025,shade(t,.573))
         }
      }
      F(x,l-.143,z+.044,w+.18,.069,shade(t,.64))
      F(x,y+.026,z+.038,w,.058,f)
      F(x,l+.03,z+.039,w,.071,f)
      if(id===61||id===85||id===73||id===386||id===385||id===86){
         for(let s of sides)F(x+s*w/6,y,z+.029,.025,h,f)
         for(let i=1;i<4;i++)if(i!==2)F(x,l+h*i/4,z+.031,w,.025,f)
      }
      if((id===85||id===61||id===387)&&level===1){
         for(let s of sides){
            const X=x+s*(w/2+.275),color=id===61?0x253632:0x38423c
            B(X,y,z+.061,.356,h,.092,color)
            for(let i=0;i<20;i++)F(X,l+h*(i+.5)/20,z+.112,.282,.022,shade(color,.42))
         }
      }
      if((id>78||id===63||id===73)&&level>0&&r()<.125){
         B(x,l+.235,z+.153,.682,.421,.504,0xb9b6ab)
         for(let i=-2;i<=2;i++)F(x,l+.236+i*.062,z+.409,.562,.042,0x5b5a58)
         for(let s of sides)rod(x+s*.266,l-.375,z,x+s*.266,l-.02,z+.334,.017,iron,4)
      }
      if(tall&&r()>.31){
         B(x,l+.078,z+.26,w*.837,.169,.233,r()<.5?0x77422d:0x3a3531)
         B(x,l+.146,z+.256,w*.867,.046,.273,0x604432)
         for(let i=-1;i<=1;i++)sprig(x+i*w*.247,l+.123,z+.262,.367,.233+r()*.266,0x486235,3)
      }
   }
   function casing(x,y,z,w,h,c){
      const hi=shade(c,1.52),lo=shade(c,.54)
      F(x,y,z,w,h,lo)
      F(x,y,z+.006,w-.054,h-.055,hi)
      F(x,y,z+.012,w-.081,h-.085,c)
   }
   function doorway(x,Y,o,level,z=.145){
      const {id,t}=o,ornate=[62,64,66,70,71,76,84].includes(id)
      const span=id===70?1.35:id===71?1.08:ornate?1.176:1.09,height=min(level-Y-.36,ornate?2.311:2.412)
      const y=Y+height/2,top=Y+height,half=span/2
      if(mid){F(x,y,z,span,height,iron);return}
      const c=id===66?0x31211f:id===64?0x301d17:id===70?0x56382b:id===85?0x233931:0x292529
      F(x,y,z,span,height,soot)
      for(let s of sides){
         const X=x+s*span/4
         F(X,y,z+.02,span/2-.021,height,c)
         if(ornate||id===61||id===73){
            casing(X,Y+.434,z+.028,half-.155,.47,c)
            casing(X,Y+height*.655,z+.028,half-.161,height*.611,c)
            B(X,Y+.092,z+.028,half-.045,.152,.032,0xb79959)
            const ring=id===64||id===66||id===70
            gem(X,Y+1.107,z+.052,.086,.091,.035,ring?0x7b5836:shade(c,1.6))
            if(ring){
               for(let i=0;i<10;i++){
                  const a=pi*i*.2,b=a+pi*.2
                  rod(X+.064*cos(a),Y+1.039+.082*sin(a),z+.106,X+.064*cos(b),Y+1.039+.082*sin(b),z+.106,.012,i<5?0x926737:0xc79b59,5)
               }
               B(X,Y+1.125,z+.091,.036,.039,.079,0xcd9d55)
               F(X,Y+.698,z+.073,half*.475,.068,gold)
               F(X,Y+.698,z+.079,half*.415,.028,soot)
            }
         }else{
            pane(X,Y+height*.597,z+.04,half-.122,height*.657)
            F(X,Y+height*.619,z+.053,half-.094,.048,c)
            F(X,Y+.437,z+.044,half-.103,.173,shade(c,.65))
         }
         B(x+s*.076,Y+1.021,z+.073,.056,.267,.041,gold)
         rod(x+s*.076,Y+.949,z+.115,x+s*.076,Y+1.079,z+.115,.022,0xe9cc82,6)
         const A=x+s*(half+.097)
         D.block(A,y,z+.241,.187,height+.041,.304,t)
         if(ornate){
            casing(A,y,z+.247,.165,height-.159,t)
            gem(A,Y+.824,z+.264,.105,.105,.062,shade(t,1.14))
            B(A,Y+.077,z+.103,.247,.212,.358,t)
            const J=A+s*.087
            for(let j=0;j<5;j++)B(J,top+.155+j*.118,z+.145+j*.019,.246+j*.018,.128,.324+.037*j,t)
            gem(J,top+.326,z+.453,.131,.161,.079,shade(t,.70))
            gem(J,top+.326,z+.517,.099,.121,.032,shade(t,1.19))
            B(J,top+.725,z+.201,.403,.106,.601,t)
         }
      }
      if(ornate){
         arch(x,top,z+.097,span,.542,.077,c,0x514134)
         vault(x,top,z+.27,span+.062,.546,.223,t,.114,14)
         D.block(x,top+.793,z+.489,span+.803,.107,.592,t)
         vault(x,top+.852,z+.519,span+.758,.357,.553,t,.115,14)
         vault(x,top+.931,z+.565,span+.89,.351,.104,shade(t,1.12),.039,14)
         for(let i=-2;i<=2;i++){
            const a=pi/2+i*.531
            bar(x,top,x+half*.94*cos(a),top+.527*sin(a),z+.067,.019,gold)
         }
         rod(x,top+.502,z+.165,x,top+.334,z+.165,.019,iron,5)
         k.sphere(x,top+.264,z+.165,.074,.112,.073,m.light)
      }else{
         const d=id===79||id===81||id===67||id===69 ? .58:.23
         B(x,top+.166,z+.151,span+.62,.255,.362,t)
         B(x,top+.339,z+d/2,span+.786,.107,d+.296,t)
         F(x,top+.171,z+.337,.475,.221,iron)
      }
      if(ornate){
         B(x+half+.117,Y+1.407,z+.267,.161,.209,.054,0x544632)
         sign(id,x+half+.117,Y+1.407,z+.298,.121,.101,0xf0d598)
      }else sign(id,x,top+.17,z+.346,.242,.213)
   }
   function grill(x,y,z,w,h,up=0){
      patch([[x-w/2,y,z],[x+w/2,y+up,z],[x+w/2,y+up+h,z],[x-w/2,y+h,z]],m.iron,[0,0,w/.187,0,w/.187,1,0,1])
   }
   function newel(x,y,z,c,ball){
      rod(x,y,z,x,y+.872,z,.078,c,7)
      B(x,y+.083,z,.197,.165,.204,c)
      for(let j of [.17,.768,.888])B(x,y+j,z,.183,.044,.184,shade(c,1.26))
      if(ball)gem(x,y+.986,z,.102,.107,.102,shade(c,1.43))
   }
   function garden(o){
      const {id,t}=o,s=o.s
      const {X,width,half,run,step,land,steps,fence,chain}=s,H=steps*.186
      const stone=id===70?0xcabda9:id===66?0x866c5a:t
      const ironwork=[70,76].includes(id)?0x343332:soot
      if(mid){B(X,H/2,run/2,width,H,run,t);return}
      if(s.side){
         const d=s.side,z=.912
         B(X,H/2-.1,z,width,H+.2,width,t)
         B(X,H,z,width+.019,.062,width+.019,t)
         for(let i=0;i<steps;i++){
            const x=X-d*(half+(steps-i-.5)*step),h=(i+1)*.186
            B(x,h/2-.079,z,step,h+.158,width,shade(t,.793))
            G(x,0,z,-pi*d/2,()=>D.step(0,h,step*.5+.016,width+.026,.186,step,t,id+i,i?0:.187))
         }
         G(X,0,z,-pi*d/2,()=>{
            const a=half+(steps-.5)*step,b=half-.5*step
            for(let i of sides){
               const x=i*(half-.039)
               rod(x,1.012,a,x,H+.83,b,.034,iron,6)
               if(i===d)rod(x,H+.83,b,x,H+.83,-half,.034,iron,6)
               G(x,0,(a+b)/2,pi/2,()=>grill(0,.234,0,a-b,.748,H-.186))
               if(i===d)G(x,0,(b-half)/2,pi/2,()=>grill(0,H+.043,0,b+half,.766))
               newel(x,.194,a,soot,true)
            }
            B(0,H+.841,-half,width,.042,.052,iron)
            grill(0,H,-half,width,.836)
         })
      }else{
      for(let i=0;i<steps;i++){
         const d=i===steps-1?step+land:step
         const z=run-i*step-d/2,h=(i+1)*.186
         B(X,h/2-.147,z-.012,width-.019,h+.242,d,shade(stone,.722))
         D.step(X,h,z+d/2,width+.018,.186,d,stone,7*id+i,i?0:.309)
      }
      for(let side of sides){
         const x=X+(half-.044)*side
         const a=run-step*.495,b=land+step*.506,l=a-b,J=H+.835
         if(steps>1){
            for(let i of [0,-.063,-.723])rod(x,.18+.835+i,a,x,J+i,b,i===0 ? .037:.021,ironwork,6)
            G(x,0,(a+b)/2,pi/2,()=>grill(0,.282,0,l,.727,H-.186))
         }
         rod(x,J,b,x,J,.207,.034,ironwork,6)
         G(x,0,(b+.204)/2,pi/2,()=>grill(0,H+.047,0,b-.203,.777))
         newel(x,.174,a,ironwork,!chain)
         if(id===70){
            B(x,.051,(a+fence)/2,.133,.197,fence-a,stone)
            rod(x,.983,a,x,.983,fence,.036,iron,6)
            G(x,0,(a+fence)/2,pi/2,()=>grill(0,.161,0,fence-a,.791))
            newel(x,.114,fence,iron,true)
         }
         if(id===66||id===76||id===64){
            for(let j=0;j<steps;j++){
               const v=.193+j*.186,u=a-step*j
               rod(x,v,u,x,v+.805,u,.019,ironwork,5)
               gem(x,v+.533,u,.045,.081,.048,0x343030)
            }
         }
      }
      if(chain){
         for(let i=-7;i<7;i++)rod(X+i*.12,.664+i*i*.0047,run-.09,X+(i+1)*.12,.664+(i+1)**2*.0047,run-.09,.011,0x594532,5)
         B(X,.533,run-.078,.333,.219,.02,0xf0ede1)
         sign('PRIVATE',X,.579,run-.064,.263,.059,iron)
         sign('PROPERTY',X,.502,run-.064,.271,.066,iron)
         for(let side of sides){
            const x=X+side*.628
            rod(x,H,land-.167,x,H+.286,land-.167,.12,0x463532,9)
            sprig(x,H+.224,land-.167,.53,.445,0x5c742a,5)
         }
         for(let j=0;j<11;j++)sprig(X-half-.029,1+j*.176,run-j*step,.308,.238,0x5c7143,3)
      }
      }
      for(const g of s.gardens){
         const x=g.x,w=g.w
         B(x,-.019,fence/2,w,.194,fence,0x65584d)
         B(x,.086,fence,w,.184,.17,shade(t,.83))
         B(x,1.122,fence,w,.039,.064,iron)
         B(x,.924,fence,w,.022,.052,iron)
         grill(x,.181,fence,w,.92)
         const N=max(1,Math.floor(w/.665))
         for(let j=0;j<=N;j++){
            const X=x+w*(j/N-.5)
            B(X,.659,fence,.037,.999,.041,soot)
            gem(X,1.192,fence,.047,.086,.047,soot)
         }
         for(const side of sides){
            const X=x+side*w/2
            G(X,0,fence/2,pi/2,()=>grill(0,.165,0,fence,.927))
            B(X,1.101,fence/2,.057,.048,fence,iron)
         }
         if(id===70){
            for(const side of sides)newel(x+side*w*.48,.16,fence,iron,true)
         }
         if(w>1.28){
            for(let j=0;j<w/.56;j++){
               const X=x-w*.44+.522*j,z=fence-.31-r()*.358,h=.212+r()*.441
               sprig(X,.088,z,.68,h,j%2?0x526632:0x6a8041)
               if(r()>.44){
                  const color=r()<.5?0xedc1c0:0xfff8d5
                  for(let k=0;k<6;k++)gem(X+.127*cos(k*2.4),h-.042+r()*.097,z+.155*sin(k*2.4),.049,.047,.056,color)
               }
            }
            if([62,64,70,74,80,85,73,75].includes(id)){
               const X=x+w*.25,z=fence*.641
               rod(X,0,z,X-.159,1.734,z,.043,0x4d3a30,6)
               for(let i=0;i<6;i++){
                  const A=i*2.461,u=X+.546*sin(A),v=z+.47*cos(A),Y=1.712+r()*1.446
                  rod(X-.122,1.402,z,u,Y,v,.019,0x4d3a30,5)
                  sprig(u,Y-.243,v,.811+r()*.613,.747+r()*.665,0x617a36)
               }
            }
         }
      }
   }
   function cornice(w,h,c,id){
      B(0,h-.124,.168,w,.236,.524,c)
      if(!near)return
      B(0,h-.373,.116,w,.286,.343,shade(c,.836))
      B(0,h-.529,.105,w,.081,.349,c)
      B(0,h-.192,.227,w,.067,.517,shade(c,1.23))
      const n=Math.ceil(w/.79)
      for(let i=0;i<n;i++){
         const x=w*((i+.5)/n-.5)
         B(x,h-.348,.32,.136,.303,.233,c)
         B(x,h-.466,.278,.097,.259,.184,shade(c,.784))
         for(let s of sides)F(x+s*.214,h-.241,.385,.082,.061,c)
      }
   }
   function mansard(o,w,H){
      const roof=0x494b4c
      const top=o.h
      patch([[-w/2,H,.092],[w/2,H,.092],[w/2,top,-.892],[-w/2,top,-.892]],roof)
      B(0,H+.066,-3.86,w,.142,7.26,roof)
      for(let s of sides)patch([[w/2*s,H,.092],[w/2*s,H,-1.013],[w/2*s,top,-1.013],[w/2*s,top,-.892]],o.c)
      B(0,top,-.895,w,.191,.364,0x4b4541)
      if(!near)return
      for(let i=-4;i<=4;i++)rod(i*.623,H,.126,i*.623,top,-.844,.018,iron,4)
      for(let x of [-1.708,.285,1.598]){
         B(x,H+1.293,-.374,1.108,2.472,1.224,0x545450)
         windowSash(x,H+1.442,.86,1.616,o,3,.396)
         vault(x,H+2.438,.613,1.211,.273,.947,0x4d4846)
         B(x,H+2.382,.342,1.397,.127,.663,0x4c4947)
      }
   }
   function house(o){
      const {id,h,floors,n,c,t,f,steps,bay,front:{w}}=o
      const roof=[70,72].includes(id),H=roof?h-3.37:h
      const br=[61,63,75,77,78,79,80,81,83,85,86].includes(id)
      const art=[60,62,64,66,70,71,72,73,74,76,78,84].includes(id)
      const base=art?1.991:steps*.186
      const dy=(H-base-.486)/(floors-(roof?1:0))
      const dx=(w-.36)/n,bayX=i=>(i-(n-1)/2)*dx
      if(br)brick(0,H/2,.039,w,H,shade(c,1.38));else if(near){
         const tone=[62,64,66,72,74,76].includes(id)?shade(c,.782):c
         D.face(0,H/2,.039,w,H,tone,.704,1.173)
         const h=dy/7
         for(let u=base+h;u<H;u+=h)F(0,u,.047,w,.012,shade(tone,.597))
      }else tr(0,H/2,.039,w,H,c)
      if(near&&(art||id===80||id===63||id===77)){
         const high=art&&id!==70?base:dy+base
         D.face(0,high/2-.06,.061,w,high+.15,t,.511,.938)
         for(let j=0;j<high/.498;j++)F(0,j*.498,.07,w,.017,shade(t,.51))
         if(art&&steps<=6){
            const X=o.s.X,L=-w/2,R=w/2
            for(let [a,b] of [[L,X-1],[X+1,R]])if(b-a>.01)B((a+b)/2,high,.077,b-a,.135,.239,shade(t,1.17))
         }else B(0,high,.077,w,.135,.239,shade(t,1.17))
      }
      const E=steps*.186
      for(let j=0;j<floors-(roof?1:0);j++){
         const y=base+j*dy
         if(id===70&&near){
            if(j>0)B(0,y,.089,w,.113,.267,t)
            for(let s of sides)for(let k=0;k<6;k++)B(s*(w/2-.179),y+(k+.5)*dy/6,.09,.346,dy/6-.022,.209,t)
         }
         for(let i=0;i<n;i++){
            let x=bayX(i)
            const a=id===70&&i>0
            if(a)x=i===1 ? .291:1.643
            const opening=j===0&&(abs(bay-i)<.6&&(!art||steps>5))
            if(opening)continue
            const hh=min(dy*(j===0 ? .686:.609),j===0?2.634:2.125)
            const ww=min(dx*.62,a?1.018:id===63?1.281:1.112)
            const yW=y+dy*(j===0 ? .483:.477)
            const out=(id===63&&j>0&&(i<2||i>=4))||(id===80&&i>=2&&i<4)
            const oriel=id===73&&j===0&&i===0
            if(near&&out){
               B(x,y+dy*.5,.241,dx,dy-.003,.462,id===63?t:c)
               B(x,y,.264,dx,.108,.564,t)
            }
            if(oriel&&near){
               B(x,y+dy/2,.448,1.713,dy,.869,iron)
               for(let u=-1;u<=1;u++){
                  pane(x+u*.525,y+dy*.52,.901,.468,dy*.767)
                  F(x+u*.525,y+dy*.51,.918,.478,.071,iron)
                  F(x+u*.525,y+dy*.52,.921,.025,dy*.767,iron)
               }
               B(x,y+dy-.04,.516,1.858,.091,1.051,iron)
            }else windowSash(x,yW,ww,hh,o,j,out&&near ? .549:.122)
         }
      }
      if(near&&id===61)F(bayX(0),1.493,.192,1.074,2.92,soot)
      if(art&&near){
         for(let i=0;i<n;i++)if(i!==bay){
            const x=bayX(i)
            pane(x,.834,.145,.964,1.451)
            arch(x,1.553,.21,.962,.13,.048,t,glass)
            for(let j=-2;j<=2;j++)F(x+j*.192,.837,.173,.024,1.486,iron)
         }
      }
      doorway(o.s.X,E,o,base+dy)
      garden(o)
      if(near){
         if([63,77,79,81,86].includes(id))ladder(w*.178,2.453,base+dy+.256,dy,floors-1,iron)
         if(id===83||id===69||id===67){
            const y=id===83?base+2*dy:dy+.733
            B(0,y,.42,w-.407,.119,.955,0x3c3836)
            grill(0,y,.844,w-.553,.89)
            B(0,y+.895,.845,w-.443,.052,.048,iron)
         }
      }
      cornice(w,H,id===70?t:id===64||id===66||id===76||id===71||id>77?0x393233:shade(t,.64),id)
      if(roof)mansard(o,w,H)
   }
   function frontage(o,a,ret){
      const {id,h,floors,c,t,f}=o,{w}=a,[name,color]=shops[id]
      const gh=id===384?3.683:id>=385&&id<=387?3.24:3.677
      const n=ret?abs(o.end):o.n,dy=(h-gh-.337)/(floors-1)
      const dx=(w-.605)/n
      if(id>=385&&id<=387)tr(0,(gh+h)/2,.043,w,h-gh,c)
      else brick(0,(gh+h)/2,.043,w,h-gh,shade(c,1.34))
      for(let j=1;j<floors;j++){
         const y=gh+(j-.5)*dy
         if(near&&id===384)F(0,y-.797,.049,w,.142,t)
         for(let i=0;i<n;i++){
            const x=(i-(n-1)/2)*dx
            if(ret&&((id===386&&i===2)||(id===383&&i===5&&!near)))continue
            windowSash(x,y,min(dx*.553,1.095),min(dy*.618,1.84),o,j)
         }
      }
      cornice(w,h,id>=384?shade(t,.877):0x412f31,id)
      if(near&&((ret&&id===383)||(!ret&&[384,388,381].includes(id))))ladder(w*(ret?-.042:-.19),2.751,gh+dy*.186,dy,floors-1,iron)
      if(mid){F(0,gh*.5,.063,w,gh,color);return}
      const span=w-.64,N=Math.max(2,Math.round(span/2.384)),d=span/N
      const door=ret?(o.end>0?N-1:0):(id===385?N-1:0)
      B(0,gh-.353,.012,w,.704,.424,color)
      B(0,gh-.012,.138,w+.11,.098,.469,shade(color,1.42))
      B(0,gh-.612,.185,w,.067,.157,shade(color,1.47))
      const met=ret&&id!==385&&id!==384&&id!==383
      for(let j=0;j<N;j++){
         const x=d*(j-(N-1)/2),W=d-.135,H=gh-.68,entry=j===door
         const home=ret&&(entry||met&&id===386&&j<3)
         const Z=entry?-.163:.127
         const room=id===385?0xe3dace:id===384?0xa37655:0xab936e
         B(x,H/2,-.814,d,H,.116,home?c:room)
         B(x,H-.048,-.305,d,.116,.939,0xc4b39e)
         for(let s of sides){
            B(x+s*d/2,H/2-.08,-.346,.115,H+.195,.957,color)
            B(x+s*d/2,H/2,.155,.132,H,.095,shade(color,1.136))
         }
         if(home){
            B(x,H/2-.043,.009,d-.111,H+.143,.201,id===383?c:id===384?0xd5c39d:0xbfbab3)
            if(entry)doorway(x,.04,{...o,id:({383:88,384:92,385:87,386:91})[id],t:color},H,.17)
            else windowSash(x,H*.508,d*.596,H*.577,o,0,.227)
            continue
         }
         const sill=entry ? .059:.341
         B(x,sill/2-.088,-.316,d-.111,sill+.183,.978,color)
         B(x,sill,-.297,d,.086,1.016,shade(color,1.352))
         if(!entry){
            B(x,sill+.028,-.313,W,.064,.842,0xc9bfa8)
            if(id===384){
               rod(x-W*.439,2.047,-.438,x+W*.439,2.047,-.438,.019,gold,6)
               for(let u=-4;u<=4;u++){
                  const X=x+u*W/11,L=.849+r()*.577
                  rod(X,1.929,-.369,X,2.059,-.441,.009,0x473627,4)
                  const c=[0xefe4c8,0xcaa4a0,0x652d2b,0x405b61,0xdfbb82,0xe5d8c6][r()*6|0]
                  patch([[X-.091,.582,-.209],[X+.092,.619,-.238],[X+.083,1.895,-.378],[X-.083,1.896,-.423]],m.room,null,c)
                  patch([[X-.054,1.926-L,-.201],[X+.074,1.926-L,-.246],[X+.043,1.89,-.378],[X-.071,1.898,-.409]],m.room,null,shade(c,.64))
               }
            }else{
               if(id===383){
                  // Low stacked bedding and rolls of textiles.
                  B(x,.533,-.357,W*.817,.277,.499,0xe4d4bd)
                  B(x,.711,-.353,W*.775,.115,.473,0x879297)
                  for(let u of sides){
                     B(x+u*W*.202,.859,-.369,W*.364,.161,.398,0xebe4db,0,.1,u*.063)
                     rod(x+u*W*.32,.999,-.373,x+u*W*.054,.999,-.353,.101,0xd5c4ae,10)
                  }
                  B(x,1.628,-.532,W*.576,.059,.231,0xb59069)
                  for(let u=-1;u<=1;u++)rod(x+u*.254,1.757,-.513,x+u*.254,1.757,-.311,.113,u===0?0x8e9eac:0xf4eadf,10)
               }else if(id===386){
                  for(let l=0;l<5;l++){
                     const y=.681+l*.275
                     B(x,y,-.407,W*.749,.029,.246,0xd9be97)
                     for(let u=-2;u<=2;u++){
                        const X=x+u*W*.146
                        B(X,y+.07,-.322,.149,.009,.026,gold)
                        for(let s of sides)gem(X+s*.041,y+.061,-.318,.036,.029,.016,l%2===0?0x292223:0x725f50)
                     }
                  }
               }else for(let l=0;l<(id===385?1:3);l++){
                  const y=.701+l*.49
                  B(x,y,-.39,W*.769,.048,.361,0xd9be97)
                  for(let u=-2;u<=2;u++){
                     const X=x+u*W*.156,h=.105+r()*.226
                     B(X,y+.021+h/2,-.401,W*.127,h,.254,[0xe2d3b8,0x754335,0x2d3638,0xefe9da,0xaa7251][r()*5|0])
                     if(id===385)gem(X,y+h+.061,-.38,.051,.052,.052,gold)
                  }
               }
            }
            for(let s of sides){
               const X=x+s*W*.245
               rod(X,H,-.426,X,H-.338,-.422,.008,iron,4)
               gem(X,H-.379,-.423,.091,.117,.097,m.light)
            }
         }else{
            for(let s of sides)B(x+s*.104,1.097,Z+.073,.024,.454,.032,gold)
            B(x,H/2,Z+.024,.074,H,.048,color)
            B(x,2.247,Z+.029,W,.079,.123,color)
            sign(id,x,2.411,Z+.049,.332,.176)
         }
         F(x,(H+sill)/2,Z,W,H-sill,m.glass)
         if(!entry&&(id===384||id===383))casing(x,.162,.189,d-.217,.247,color)
      }
      for(let s of sides)B(s*(w/2-.126),gh/2-.091,-.119,.39,gh+.166,.598,color)
      if([385,386,387].includes(id)){
         const canvas=id===385?0xb42e29:0x2a2927,top=gh-.294
         B(0,top-.329,.704,w-.593,.061,1.43,canvas,0,.457)
         B(0,top-.746,1.329,w-.561,.215,.056,canvas)
         for(let s of sides)rod(s*(w/2-.327),top-.732,.113,s*(w/2-.327),top-.615,1.323,.024,iron,5)
         sign(name,0,top-.741,1.364,min(2.4,name.length*.118),.189)
      }else sign(name,0,gh-.325,.234,min(w*.76,name.length*.219),.401)
   }
   function lamp(y){
      const x=91.1,z=4.46
      G(x,y,z,0,()=>{
         rod(0,0,0,0,4.967,0,.082,iron,10)
         rod(0,0,0,0,1.24,0,.131,iron,12)
         for(let i=0;i<9;i++){
            const a=i*tau/9
            rod(.13*cos(a),.174,.13*sin(a),.13*cos(a),1.26,.13*sin(a),.012,iron,4)
         }
         for(let [a,r,h] of [[0,.21,.14],[.14,.168,.114],[1.149,.173,.065],[1.274,.152,.051],[1.351,.113,.132],[2.488,.106,.061],[3.965,.134,.103],[4.083,.122,.107],[4.882,.141,.144]])rod(0,a,0,0,a+h,0,r,iron,12)
         for(let i=0;i<12;i++){
            const point=j=>[0,4.302+.624*sin(j*pi/12),-.623+.623*cos(j*pi/12)]
            rod(...point(i),...point(i+1),.036,iron,7)
         }
         k.sphere(0,4.987,0,.117,.22,.114,iron)
         k.sphere(0,4.203,-1.246,.225,.071,.228,iron)
         rod(0,4.302,-1.246,0,4.193,-1.246,.102,iron,10)
         k.sphere(0,4.015,-1.246,.181,.224,.181,m.light)
         for(let s of sides)rod(s*.154,4.17,-1.246,s*.082,3.786,-1.246,.013,iron,5)
         gem(0,3.749,-1.246,.079,.108,.075,iron)
      })
   }
   if(!rows[0].front)init(k,anchor)
   G(anchor.x,0,anchor.z,anchor.ry,()=>{
      for(const o of rows)G(0,o.y,0,0,()=>{
         const {id,h,p,front,ret,c}=o
         const H=(id===70||id===72)&&!far?h-3.37:h
         if(far){outline(p,-.39,h,c);return}
         if(o.base&&near){
            const gh=id===384?3.683:id>=385&&id<=387?3.24:3.677
            outline(o.base,-.417,gh-.291,c)
            outline(p,gh-.29,h,c)
         }else outline(p,-.456,H,c)
         if(H<h){
            const back=p.map(q=>q.slice())
            back[0]=front.at(-front.w/2,-1.018);back[1]=front.at(front.w/2,-1.018)
            outline(back,H,h,c)
         }
         G(front.x,0,front.z,front.A,()=>{
            if(id>300)frontage(o,front,false)
            else house(o)
            const u=front.w/2-.51
            B(u,h+.436,-5.385,.718,1.01,1.176,c)
            B(u,h+.936,-5.385,.791,.109,1.268,tint.set(c).multiplyScalar(.74).getHex())
            if(near){
               for(let i of sides)rod(u,h+.974,-5.383+i*.261,u,h+1.203,-5.383+i*.261,.141,0x733c2b,6)
               if(h>=16)B(-.582,h+.543,-9.096,2.157,1.578,2.816,0x736b63)
            }
         })
         if(ret)G(ret.x,0,ret.z,ret.A,()=>frontage(o,ret,true))
         if(id===67)for(let i=1;i<3;i++){
            const {x,z,A,w}=line(p[i],p[i+1])
            G(x,0,z,A,()=>{
               tr(0,h/2,.043,w,h,c)
               for(let j=0;j<5;j++)windowSash(0,2.252+j*3.437,1.09,2.084,o,j)
               cornice(w,h,0x423a35,id)
            })
         }
      })
      if(near){
         const C=cos(anchor.ry),S=sin(anchor.ry)
         lamp(k.height?.(anchor.x+91.1*C+4.46*S,anchor.z-91.1*S+4.46*C)||0)
      }
   })
   orb.dispose();q.dispose()
 }
 window.Landmarks ||= {}
 window.Landmarks.perry={label:'Perry Street',bins,ignoreBins:bins,walls,init,walk,absoluteY:true,north:-11.004478254075085,lon:-74.004932519016,lat:40.735311932782,w:264,depth:74,h:25,build}
})()
