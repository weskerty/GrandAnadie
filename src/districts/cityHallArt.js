// Original materials for the City Hall public interiors.
;(()=>{
'use strict'
const {sin,cos,abs,max,min,hypot,sqrt,floor,PI:pi}=Math
const tau=pi*2
// Small periodic pigment fields. The marble, plaster and mahogany sample
// different combinations of these channels in room coordinates, preserving
// the direction of the grain on the curved steps. No framebuffer readback.
function pigment(k,stage){
   const T=k.T,N=192,c=document.createElement('canvas')
   c.width=c.height=N
   const ctx=c.getContext('2d',{willReadFrequently:true})
   const rng=k.rng(1812019),t=new T.CanvasTexture(c)
   t.wrapT=t.wrapS=T.RepeatWrapping
   const charts=[4,8,16,32,64,192].map(n=>[n,Float32Array.from({length:n*n},()=>rng()-.5)])
   function field(i,x,y){
      const [n,p]=charts[i]
      const a=x*n/N,b=y*n/N,X=floor(a),Y=floor(b),u=a-X,v=b-Y
      const l=(X+n)%n,r=(l+1)%n,h=(Y+n)%n,q=(h+1)%n
      const A=p[h*n+l],B=p[h*n+r],C=p[q*n+l],D=p[q*n+r]
      return A+u*(B-A)+v*(C-A)+u*v*(A-B+D-C)
   }
   const span=y=>y<12?4:18
   for(let y=0;y<N;y+=span(y))stage(function marbleScan(){
      const end=min(N,y+span(y)),data=ctx.createImageData(N,end-y),p=data.data
      for(let j=y,i=0;j<end;j++)for(let x=0;x<N;x++,i+=4){
         const a=field(0,x,j),b=field(1,x,j),c=field(2,x+8*a,j-11*b)
         const u=x+23*c+8*b,v=j+12*b-19*a
         const e=field(3,u,v),f=field(4,u,v),g=field(5,x,j)
         p[i]=128+112*a-81*b+72*c+39*e-19*f+9*g
         p[i+1]=128+107*b-64*c+59*e+38*f-15*g
         p[i+2]=128+39*c+68*e+61*f+144*g
         p[i+3]=255
      }
      ctx.putImageData(data,0,y)
   })
   stage(function marbleReady(){t.needsUpdate=true})
   return t
}
// A single interior light model with a broad sky source over the stairs.
// Projection on the room's own floor follows the eye. The lower arcade,
// stair underside and arch reveals darken separately from the dome.
function material(k,m,frame,color,kind=0,polish=.04,pattern=null,gain=1){
   const T=k.T
   const mat=new T.MeshBasicMaterial({map:pattern,color,side:T.DoubleSide})
   mat.color.multiplyScalar(gain)
   mat.userData.noShadow=true
   mat.userData.localOrigin=true
   mat.customProgramCacheKey=()=>'City Hall • marble and skylight 1'
   mat.onBeforeCompile=s=>{
      s.uniforms.civicLocal={value:frame}
      s.uniforms.civicStone={value:m.noise}
      s.uniforms.civicFinish={value:new T.Vector2(kind,polish)}
      const head='uniform mat4 civicLocal; varying vec3 pHall; varying vec3 nHall;\n'
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         pHall=(civicLocal*modelMatrix*vec4(position,1.)).xyz;
         nHall=mat3(civicLocal)*normal;
      `)
      s.fragmentShader=head+`
         uniform sampler2D civicStone;
         uniform vec2 civicFinish;
         float chGlow(float d){return 1./(1.+d*d);}
         float chLedge(float x,float a,float b){return 1.-smoothstep(a,b,x);}
         float chHash(vec2 p){
            vec3 v=fract(p.xxy*vec3(.1073,.1177,.1879));v+=dot(v,v.yzx+33.41);
            return fract((v.x+v.y)*v.z);
         }
         float chJoin(vec2 p){
            vec2 s=abs(fract(p+.5)-.5);
            vec2 b=smoothstep(vec2(.002),vec2(.006)+fwidth(p)*.68,s);
            return 1.-b.x*b.y;
         }
         float chPhase(float a){return abs(fract(a+.5)-.5);}
         float chIron(vec3 n,vec3 r){
            float fan=chGlow(15.*(r.y-.418))+.13*chGlow(41.*(r.y+.156));
            float streak=chGlow(7.16*r.x+2.51*r.y+2.63*r.z);
            return 1.17*fan*streak+.074*fan+.3*streak+.087*abs(n.y);
         }
         vec3 chMarble(vec2 uv,vec3 base){
            vec3 v=texture2D(civicStone,uv*.297).rgb;
            vec3 q=texture2D(civicStone,uv*.696+v.xy*.126).rgb;
            float vein=abs(v.r*.582+q.g*.328+v.b*.09-.401);
            float a=chLedge(vein,.004,.033);
            float b=chLedge(vein,.013,.128);
            float pale=chLedge(abs(q.r*.784+v.g*.216-.421),.014,.072);
            vec3 grain=vec3(.77+.22*v.r+.15*q.g+.052*q.b);
            return base*grain*(1.042-.112*b-.164*a+.095*pale);
         }
         vec3 chPave(vec2 a,vec3 base){
            float d=length(a);
            vec2 tile=a/.643;
            if(d<7.81&&a.y<6.891){
               float band=floor(d/.546);
               float count=6.*max(1.,floor(.969*band+.617));
               float angle=atan(a.x+.000002,a.y)/6.2831853+.5;
               tile=vec2(angle*count+.5*mod(band,2.),d/.546);
            }
            float joint=chJoin(tile),val=chHash(floor(tile));
            vec3 hue=mix(vec3(.644,.70,.691),vec3(1.019,.807,.674),val);
            hue=mix(hue,vec3(1.05,1.01,.949),smoothstep(.5,.82,val));
            return chMarble(a+val*.84,base*hue)*(1.-joint*.34);
         }
         vec3 chCarpet(vec2 a,vec3 base,bool room){
            vec2 uv=mat2(.7071,-.7071,.7071,.7071)*a;
            float grain=texture2D(civicStone,a*1.23).b;
            if(room){
               vec2 p=fract(uv/.213+.5)-.5;
               float flower=chLedge(length(p),.051,.107);
               float stem=chLedge(min(abs(p.x),abs(p.y)),.013,.04);
               return base*(.744+.316*grain)+vec3(.254,.154,.052)*(flower+.105*stem);
            }
            float border=chLedge(abs(abs(a.x)-.916),.006,.021);
            return base*(.754+.39*grain+.072*chJoin(uv/.064))+border*vec3(.136,.072,.031);
         }
         vec3 chWood(vec2 p,vec3 base,bool floorBoard){
            vec2 uv=p;
            float t=0.,edge=0.;
            if(floorBoard){
               vec2 cell=p/vec2(1.132,.204);
               cell.x+=.5*mod(floor(cell.y),2.);
               t=chHash(floor(cell));
               edge=chJoin(cell);
            }
            float curl=texture2D(civicStone,vec2(p.y,p.x)*.271).r;
            vec3 d=texture2D(civicStone,p*vec2(.212,1.052)+vec2(t,.199*curl)).rgb;
            float ring=sin(161.*p.y+9.427*curl+2.141*d.r);
            return base*(.539+.38*d.g+.394*curl+.057*ring+.196*t-.244*edge);
         }
         vec3 chGleam(vec3 p,vec3 r,float floorKind){
            vec3 gold=vec3(1.,.874,.637),sky=vec3(.795,.907,1.);
            vec2 a=p.xz+vec2(0.,4.842);
            vec2 top=a+max(0.,14.84-p.y)*r.xz/max(.073,r.y);
            float y=chLedge(length(top),1.109,2.304);
            float t=atan(top.x+.000001,top.y)/6.283185*10.;
            float col=chLedge(chPhase(t),.041,.153);
            float pool=chGlow(.327*abs(length(top)-6.283));
            vec3 build=.054*pool*mix(vec3(.86,.653,.461),vec3(.06,.079,.083),col);
            build+=sky*.331*y;
            float pin=chGlow(7.32*abs(length(top)-5.941))*chGlow(15.28*chPhase(t));
            build+=gold*.737*pin;
            float salon=step(8.586,abs(p.x))*step(5.302,p.z);
            float pane=mix(14.737,10.546,salon);
            float depth=(pane-p.z)/max(.063,r.z);
            vec2 v=p.xy+r.xy*depth;
            float win=chLedge(chPhase(v.x/3.28),.222,.334)*chLedge(abs(v.y-7.587),1.284,2.024);
            float munt=chLedge(chPhase(v.x/3.28),.002,.036);
            if(depth>0.&&r.z>.125)build+=sky*win*(.51-.278*munt);
            if(floorKind>6.5){
               vec2 t=p.xz+(8.637-p.y)*r.xz/max(.081,r.y);
               float chandelier=length(vec2(chPhase(t.x/5.154)*5.154,t.y-10.017));
               build+=gold*.559*chGlow(chandelier*2.714)*chLedge(abs(t.x),5.817,7.759);
            }
            return build;
         }
         vec3 chRoom(vec3 raw){
            float kind=civicFinish.x,gloss=civicFinish.y;
            vec3 p=pHall,n=normalize(nHall),c=(civicLocal*vec4(cameraPosition,1.)).xyz;
            vec3 eye=normalize(c-p),r=reflect(-eye,n);
            vec2 a=p.xz+vec2(0.,4.842);
            float d=length(a),turn=atan(a.x+.00001,a.y)/6.283185*10.;
            float inside=chLedge(d,4.577,6.506);
            float g=smoothstep(4.103,5.891,p.y);
            float under=chLedge(p.y,1.327,4.317)*chLedge(abs(d-4.216),.291,1.632);
            float direct=dot(n,normalize(vec3(-a.x,14.686-p.y,-a.y)));
            float parlour=smoothstep(5.06,5.33,p.z)*g;
            float glade=chLedge(abs(p.z-10.023),.93,4.307)*chLedge(abs(p.x),7.223,8.376);
            float lights=chGlow(5.461*chPhase(p.x/5.154))*chGlow((p.z-10.017)*.831);
            float skirting=chLedge(abs(p.y-5.469),.016,.391);
            float desk=chLedge(abs(p.z-8.671),2.377,5.181);
            float portico=smoothstep(7.17,11.429,p.z)*(1.-g);
            float wing=smoothstep(7.316,10.881,abs(p.x))*g;
            float base=smoothstep(0.,.562,min(abs(p.y),abs(p.y-5.391)));
            float b=chPhase(turn);
            float capital=chGlow(3.986*(p.y-10.102));
            float shaft=chLedge(abs(d-5.224),.062,.655);
            float joint=chLedge(.5-b,.056,.176)*shaft;
            float bulb=chGlow(6.12*b)*chGlow((d-6.369)*1.18);
            float foot=chLedge(abs(p.y-5.391),0.,.557)*joint;
            float hall=chLedge(abs(p.x),7.04,8.73);
            float ceiling=chLedge(abs(p.y-4.616),.13,1.341)*(1.-g);
            float trans=chLedge(abs(p.z-8.023),.171,.988);
            float arch=chLedge(.5-chPhase(p.x/3.28),.119,.414)*trans;
            float entrance=chLedge(abs(p.z-3.319),.217,1.261)*chLedge(abs(abs(p.x)-1.839),.193,.752);
            float glow=chGlow(7.11*chPhase(p.x/6.56-.5))*chGlow((p.z-5.755)*.638);
            vec3 light=vec3(.316,.259,.189)*(.766+.229*n.y+.105*n.x+.047*n.z);
            light+=vec3(1.,.938,.767)*(.071+.316*inside+.074*g+.226*inside*direct);
            light+=vec3(1.,.757,.451)*(.297*bulb+.099*desk+.154*wing+.119*glow);
            light+=vec3(.688,.841,1.)*(.363*portico+.281*desk*g);
            light*=.707+.322*base;
            light*=1.-parlour*(.266+.426*skirting-.163*glade);
            light+=vec3(.313,.207,.102)*parlour*lights;
            if(p.x>10.612&&p.z<2.236&&p.y>5.202){
               float ceiling=chLedge(abs(10.511-p.y),.173,.651);
               float lectern=chLedge(abs(p.x-28.691),1.637,5.281)*chLedge(abs(a.y),1.283,4.319);
               float low=chLedge(p.y,7.474,8.189);
               float back=smoothstep(12.991,13.631,30.623-p.x);
               float seats=smoothstep(4.571,5.616,abs(a.y))*smoothstep(8.611,9.579,30.623-p.x);
               float gallery=max(back,seats)*low;
               float middle=chLedge(abs(a.y),2.393,6.417)*(1.-gallery);
               light=vec3(.421,.344,.281)*(.738+.19*n.y+.077*n.x+.102*n.z);
               light+=vec3(.238,.209,.184)*(.571+middle+.79*lectern);
               light*=1.-.481*gallery;
               light*=.735+.281*base;
               light+=ceiling*vec3(.42,.409,.347);
            }
            light*=1.-.441*under-.148*capital-.217*joint-.632*foot;
            light*=1.-(1.-g)*(.282*arch+.257*entrance+.299*ceiling*hall);
            if(p.y>11.05)light+=vec3(.184,.187,.176)*(.076+.924*chLedge(d,1.861,4.517));
            vec2 uv=abs(n.y)>.653?p.xz:vec2(abs(n.x)>abs(n.z)+.012?p.z:p.x,p.y);
            if(kind>.5&&kind<1.5)raw=chMarble(uv,raw);
            else if(kind>1.5&&kind<2.5)raw=chPave(a,raw);
            else if(kind>2.5&&kind<3.5)raw=chWood(uv.yx,raw,false);
            else if(kind>5.5&&kind<6.5)raw=chCarpet(p.xz,raw,false);
            else if(kind>6.5&&kind<7.5)raw=chWood(p.xz,raw,true);
            else if(kind>7.5&&kind<8.5)raw=chCarpet(p.xz,raw,true);
            else if(kind>9.5){
               vec2 weave=texture2D(civicStone,p.xz*1.58).gb;
               raw*=.786+.269*weave.x+.189*weave.y;
            }
            vec3 value=raw*max(vec3(.057),light);
            float fres=pow(1.-min(1.,abs(dot(eye,n))),3.);
            if(gloss>.001){
               float glint=chIron(n,r);
               vec3 reflection=chGleam(p,r,kind);
               if(kind>3.5&&kind<4.5){
                  reflection+=mix(vec3(.119,.079,.051),raw*vec3(.739,.812,.92),.726)*glint;
               }
               value+=gloss*((.169+fres)*vec3(.053,.048,.041)+reflection*(.44+fres*1.416)+glint*vec3(.054,.045,.039));
            }
            if(kind>4.5&&kind<5.5)value=raw;
            if(kind>8.5&&kind<9.5)value=raw*vec3(.892,.935,1.);
            return value;
         }
      `+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         diffuseColor.rgb=chRoom(diffuseColor.rgb);
      `)
   }
   return mat
}
// Ornamental studies for this model. Draw all linework directly in
// axial coordinates so the wheel glass also reads from the gallery.
function brush(c){
   const fill=(body,rim,size=1)=>{
      if(body){c.fillStyle=body;c.fill()}
      if(rim){c.strokeStyle=rim;c.lineWidth=size;c.stroke()}
   }
   function ring(x,y,r,col,rim,width){
      c.beginPath();c.arc(x,y,r,0,tau);fill(col,rim,width)
   }
   function oval(x,y,w,h,col,rim,width,turn){
      c.beginPath();c.ellipse(x,y,w,h,turn||0,0,tau);fill(col,rim,width)
   }
   function path(p,col,rim,width,close=true){
      c.beginPath();c.moveTo(...p[0])
      for(let i=1;i<p.length;i++){
         const a=p[i]
         if(a.length===2)c.lineTo(...a)
         else if(a.length===4)c.quadraticCurveTo(...a)
         else c.bezierCurveTo(...a)
      }
      if(close)c.closePath()
      fill(col,rim,width)
   }
   function rect(x,y,w,h,col,rim,width){
      if(col){c.fillStyle=col;c.fillRect(x,y,w,h)}
      if(rim){c.strokeStyle=rim;c.lineWidth=width;c.strokeRect(x,y,w,h)}
   }
   function line(x,y,X,Y,b,w){path([[x,y],[X,Y]],null,b,w,false)}
   function at(x,y,turn,s,t,fn){
      c.save();c.translate(x,y);c.rotate(turn);c.scale(s,t)
      fn();c.restore()
   }
   function wheel(x,y,n,r,fn){
      c.save();c.translate(x,y)
      for(let i=0;i<n;i++){
         c.save();c.translate(0,-r);fn(i);c.restore()
         c.rotate(tau/n)
      }
      c.restore()
   }
   function grad(x,y,X,Y,...colors){
      const g=c.createLinearGradient(x,y,X,Y)
      colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v))
      return g
   }
   function petal(x,y,r,turn,wide,col,edge,inner){
      at(x,y,turn,r*wide,r,()=>{
         path([[0,0],[-.35,-.256,-.238,-.754,0,-1],[.227,-.728,.375,-.193,0,0]],col,edge,.039)
         if(inner)path([[0,0],[-.103,-.471,0,-.843],[.107,-.472,0,0]],inner)
      })
   }
   function text(x,y,w,h,copy,col,face='Georgia'){
      c.font='bold '+h+'px '+face;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(copy,x,y,w)
   }
   return {ring,oval,rect,line,path,grad,at,wheel,petal,text}
}
function draw(k,stage,w,h,jobs,pass=false){
   const c=document.createElement('canvas')
   c.width=w;c.height=h
   const ctx=c.getContext('2d',{willReadFrequently:true})
   const t=new k.T.CanvasTexture(c)
   t.anisotropy=4;t.colorSpace=k.T.SRGBColorSpace
   for(let fn of jobs)stage(function paintDetail(){
      ctx.save()
      ctx.lineJoin='round';ctx.lineCap='round'
      fn(brush(ctx),ctx)
      ctx.restore()
   })
   stage(function detailReady(){t.needsUpdate=true})
   return t
}
function eye(k,stage){
   const dark='#4c4941',gilt='#ab8d57',kid='#fcf4df',ice='#bed7e9',blue='#93b5d3'
   return draw(k,stage,640,640,[
      ({ring,grad})=>{
         ring(320,320,320,'#322f28')
         ring(320,320,313,grad(0,0,207,633,blue,'#dee9eb','#fefbd9',ice))
         for(let r of [305,301,273,187,104,99,76,62,57])ring(320,320,r,null,r===301||r===99?gilt:dark,r===273?7:3.74)
      },
      ({wheel,path,ring,line,petal,oval})=>{
         wheel(320,320,32,0,i=>{
            line(0,-79,0,-304,dark,4.62)
            line(-2,-79,-2,-304,'#d7c48c',1.18)
            path([[0,-112],[-21,-157,-27,-248,0,-270],[28,-248,21,-157,0,-112]],i%2?kid:ice,dark,3.65)
            ring(0,-288,11,i%2?ice:kid,dark,2.8)
            oval(0,-222,15,24,null,dark,2.76)
            line(-19,-184,19,-184,dark,2.64)
            line(0,-163,0,-198,dark,2.76)
            ring(0,-183,5.77,gilt,dark,2.39)
         })
      },
      ({wheel,path,ring,line,petal})=>{
         ring(320,320,85,'#efd3a5',dark,4)
         wheel(320,320,20,0,i=>{
            petal(0,-17,64,0,.846,i%2?ice:kid,dark,gilt)
            ring(0,-91,5.6,kid,dark,2.87)
         })
         ring(320,320,31,'#23291e',gilt,5)
         ring(320,320,16,'#908567',dark,4.2)
      }
   ])
}
function iron(k,stage){
   return draw(k,stage,384,512,[
      ({ring,at,path,line,rect,wheel,oval,grad})=>{
         const ivory='#ede6d3',shadow='#715e4c',grey='#a99981',gold='#b49761'
         for(let s of [-1,1])at(192,256,0,s,1,()=>{
            for(let t of [-1,1])at(0,0,0,1,t,()=>{
               let stem=[[166,187],[147,168,156,113,100,82],[51,55,15,57,0,28]]
               path(stem,null,shadow,12,false);path(stem,null,ivory,7,false)
               let scroll=[[111,89],[97,122,68,162,41,146],[10,127,22,93,42,106],[53,113,40,126,36,114]]
               path(scroll,null,shadow,11,false);path(scroll,null,ivory,6,false)
               path([[105,80],[101,51,143,59,162,30],[186,48,128,72,105,80]],grey,ivory,4.6)
               path([[160,50],[145,-4,151,17,160,0]],null,grey,6.77,false)
               ring(81,172,11,gold,ivory,5)
               line(81,186,81,238,ivory,6.877)
            })
            rect(166,-256,17,512,grad(166,0,183,0,shadow,ivory,grey))
            for(let y of [-228,-184,156,195])rect(151,y,46,14,ivory,grey,4.4)
         })
         ring(192,256,61,grey,shadow,5.54)
         wheel(192,256,10,27,i=>oval(0,0,10,23,i%2?ivory:'#baab8a',shadow,2.47))
         ring(192,256,19,gold,shadow,3.69)
         ring(192,256,10,ivory,grey,1.693)
      }
   ])
}
// Interpretive portrait panels recall the period of the restored reception
// suite without using source pictures or depicting named individuals.
function portrait(p,index){
   const {rect,ring,oval,path,grad,at,line}=p
   const rim='#4f301d',silk='#dfc7a7',coat=['#482416','#191d26','#1d3543','#2f1d14'][index%4]
   const blue=index%2?'#4a5156':'#59382e',inner='#9b6335',flesh='#c98855'
   rect(0,0,384,480,grad(0,0,336,385,'#211813',blue,'#261a17','#161514'))
   rect(18,28,348,394,null,'#906a49',3.7)
   for(let s of [-1,1])at(192,0,0,s,1,()=>{
      rect(149,3,39,307,grad(149,0,188,0,'#473727','#77604b','#1f1a17'))
      path([[4,0],[187,0],[187,108],[129,72,62,85,4,0]],'#4d2318',rim,3.79)
      for(let j=0;j<5;j++)line(111+9*j,18,160+4*j,91,'#7c432a',4.143)
   })
   rect(18,305,348,141,'#533929')
   if(index===1){
      oval(279,313,114,61,'#8f744a',rim,5.392)
      line(323,281,321,432,'#312324',22)
      rect(250,245,54,31,'#e7d2ad',rim,4)
   }
   if(index===2){
      rect(15,12,351,286,grad(0,42,0,277,'#32231f','#774933','#b38056','#b78f58'))
      path([[14,257],[126,202],[221,238],[282,208],[361,263],[361,328],[14,333]],'#413826')
      for(let i=0;i<5;i++)line(43+i*76,224,25+i*71,170,'#8d2a1c',3.43)
      path([[56,317],[304,264],[364,287],[271,368]],'#65523e',rim,3)
   }
   if(index===3){
      path([[0,0],[315,0],[221,138],[154,140],[0,396]],grad(0,21,106,363,'#5a2119','#44221e','#75301d'),rim,6.61)
      rect(244,92,69,196,grad(244,0,313,0,'#533621','#ae855c','#734725'))
      for(let i=0;i<9;i++)line(248+i*7,101,248+i*7,277,'#2b1e1646',3.12)
   }
   const X=[146,221,204,162][index],Y=[137,163,108,97][index]
   at(X,Y,[.029,-.143,.102,-.083][index],(index%2?-1:1)*(index===3?1.293:1),index===1?.896:index===3?1.308:1,()=>{
      path([[-51,230],[-33,273],[-49,309],[-5,305],[11,254],[41,306],[74,304],[52,246],[59,218]],'#2b2420','#181513',4.84)
      path([[-48,36],[-71,49,-79,74,-79,105],[-60,134],[-38,106],[-47,196],[-59,247],[16,236],[50,246],[62,143],[47,99],[87,154],[103,135],[78,46],[20,29]],grad(-60,3,91,13,'#321c15',coat,'#15161a','#403428'),'#1b1311',5)
      path([[-27,35],[-6,194],[17,211],[34,37]],grad(-25,0,41,13,inner,silk,'#97663a'),rim,2.56)
      path([[-29,39],[-56,89],[-14,166],[-31,91],[3,76]],blue,rim,4.169)
      path([[25,35],[57,56],[35,89],[22,173],[17,117]],coat,inner,2.063)
      for(let j=0;j<7;j++)ring(-7+j*1.05,103+j*18,3,'#b07a36')
      oval(-18,-12,24,41,index%2?'#99836d':'#34271e',rim,2)
      oval(3,-11,27,44,grad(-21,-12,26,0,'#87442d',flesh,'#ecc187'),'#53301c',1.87)
      path([[-28,-9],[-31,-54,-21,-70,5,-63],[32,-57,26,-42,32,-28],[11,-43,6,-19,-14,-27],[-13,-6,-21,4,-28,11]],index%2?'#a69b88':'#3f332a',rim,2)
      path([[23,-24],[36,-11],[24,-10]],'#df9a5b',rim,1.693)
      line(4,-22,15,-25,rim,3.673);line(6,-18,15,-19,'#312414',2.259)
      line(18,4,26,2,'#783627',1.91)
      path([[-23,24],[31,28],[31,52],[17,44],[7,82],[-13,57]],silk,inner,2.162)
      oval(-64,137,11,19,flesh,rim,3,.463)
      oval(104,131,11,19,flesh,rim,3,-.828)
      if(index===2){
         line(96,78,98,307,'#986338',7.42)
         oval(96,79,8,6,'#d2ae66')
         path([[-29,59],[23,57],[34,154],[-12,197]],'#375983','#cab078',2.15)
      }else if(index===3){
         line(91,123,114,57,'#9c8041',4.096)
         path([[106,67],[106,35,131,28,143,18],[135,31,136,54,106,67]],'#e9d7a4',rim,1.565)
      }else path([[90,135],[136,128],[119,190],[65,194]],silk,inner,3.13)
   })
   rect(0,0,384,480,grad(0,0,0,480,'#21170c38','#21170c02','#150d0b86'))
}
const atlas={regent:[0,0,384,480],diplomat:[384,0,384,480],merchant:[768,0,384,480],clerk:[1152,0,384,480],
 seal:[0,480,512,440],silk:[512,480,256,440],casement:[768,480,384,440],
 panel:[1152,480,384,440],mural:[0,920,1152,472],shield:[1152,920,384,472]}
const width=1536,height=1392
function decorations(k,stage){
   const jobs=[],gold='#bd9751',dark='#463322',cream='#f3ddaf',light='#c3d8d7'
   function item(key,fn){
      const [x,y,w,h]=atlas[key]
      jobs.push((p,c)=>{
         c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(p,c,w,h)
      })
   }
   ;['regent','diplomat','merchant','clerk'].forEach((key,i)=>item(key,p=>portrait(p,i)))
   item('seal',({rect,ring,oval,grad,wheel,path,text,line,petal,at},c,w,h)=>{
      rect(0,0,w,h,'#e9e1cc')
      ring(256,220,208,'#e4d9bc',dark,6)
      ring(256,220,186,'#24527a',gold,11)
      ring(256,220,158,'#b4beab',gold,4)
      wheel(256,220,48,187,i=>ring(0,0,i%4===0?5:3,gold))
      path([[184,141],[328,141],[322,277],[256,312],[190,277]],cream,dark,6.25)
      for(let j=0;j<4;j++)at(256,216,pi/4+j*pi*.5,1,1,()=>{
         path([[0,0],[-17,-72],[7,-81],[9,-25]],'#875929',dark,2)
         for(let q=0;q<6;q++)line(-8,-26-q*8,9,-28-q*8,cream,1.7)
      })
      ring(256,216,13,gold,dark,4.43)
      for(let s of [-1,1])at(256,216,0,s,1,()=>{
         oval(101,11,24,66,'#78593e',dark,3,.058)
         ring(103,-62,16,'#ba8763',dark,3)
         line(135,-67,139,95,gold,7)
         path([[2,-132],[26,-111,44,-156,94,-137],[67,-94,21,-87,2,-99]],'#5a4938',dark,3.761)
         petal(18,106,94,.831,1.17,'#68704d',dark,cream)
      })
      rect(194,334,124,27,cream,gold,2.631)
      text(256,348,98,24,'1625',dark)
   })
   item('silk',({grad,rect,line,path,ring,petal},c,w,h)=>{
      const deep='#374a50',sea='#709393'
      rect(0,0,w,h,grad(0,0,w,0,deep,sea,light,sea,deep,light,sea,deep,sea))
      for(let i=0;i<7;i++)for(let j=0;j<10;j++){
         const x=16+i*37,y=17+j*47
         petal(x,y+13,21,0,1.138,'#abb9a659','#c4ad7a75')
         for(let q of [-1,1])petal(x,y+8,15,q*.763,1,deep+'56',light+'66')
      }
      for(let s of [8,w-8])for(let i=0;i<h;i+=12)ring(s,i,4.25,gold)
   })
   item('casement',({rect,grad,line,wheel,oval},c,w,h)=>{
      rect(0,0,w,h,grad(0,0,0,h,'#b0c7da','#d7e4dd','#f4efe3','#bdc49b','#727c55'))
      for(let i=0;i<22;i++){
         const x=(i*131)%w,s=24+8*cos(i*2.591)
         oval(x,h-36+38*sin(i*.789),s,42,'#7d926b92')
      }
      for(let i=0;i<7;i++)rect(i*w/6-2,0,4,h,'#ead8b7')
      for(let i=0;i<8;i++)rect(0,i*h/7-2,w,4,'#ead8b7')
      rect(0,0,w,h,'#f2ead757')
   })
   item('panel',({rect,at,grad,wheel,oval,ring,petal,path,line},c,w,h)=>{
      rect(0,0,w,h,grad(0,0,w,0,'#704128','#45281b','#714933','#3e1d15'))
      for(let i=0;i<4;i++)rect(9+i*9,9+i*9,w-18*(i+1),h-18*(i+1),null,i%2?'#362015':'#98673d',4.734)
      wheel(192,220,12,0,j=>{
         petal(0,-34,97,0,1.477,j%2?'#583622':'#88603a','#3a2014',gold)
         ring(0,-117,7.4,gold,dark,3.811)
      })
      ring(192,220,37,cream,dark,7.2)
      ring(192,220,21,gold,dark,4.47)
      for(let s of [-1,1])for(let q of [-1,1])at(192,220,0,s,q,()=>{
         path([[121,141],[41,156,50,91,12,116],[3,121,16,138,23,127]],null,gold,7,false)
         petal(127,143,73,-.283,1.527,'#744c2f',gold,cream)
      })
   })
   item('mural',({rect,ring,oval,path,at,grad,petal,line},c,w,h)=>{
      rect(0,0,w,h,grad(0,0,0,h,'#3c646f','#89989a','#c6bd95','#dbc289','#ac804c'))
      for(let j=0;j<12;j++)oval(51+j*109,132+67*cos(1.71*j),106,17+18*abs(sin(j)),j%2?'#d0c7af82':'#aa9c7e77')
      for(let s of [-1,1])at(w/2,h/2,0,s,1,()=>{
         path([[16,2],[174,-73,301,13,428,-51],[598,-137],[598,104],[0,113]],'#536957')
         path([[61,35],[248,-29,355,67,576,1],[576,92],[0,103]],'#81744c')
         path([[0,93],[241,61,412,105,576,62],[576,178],[0,164]],'#697a7a')
         for(let j=0;j<29;j++)line((j*193)%524,97+j*2,53+(j*193)%524,96+j*2,'#c7c1a36e',2.792)
         for(let j=0;j<5;j++){
            const x=236+j*41,y=48+j*11
            path([[x-17,y],[x+29,y],[x+16,y+7],[x-9,y+7]],'#352f29')
            line(x+4,y,x+4,y-58,dark,2.132)
            path([[x+6,y-42],[x+11,y-27,x+24,y-16],[x+6,y-11]],cream)
         }
         path([[142,155],[272,179,409,88,575,118],[575,242],[0,242],[0,176]],'#655337')
         for(let i=0;i<11;i++){
            const x=157+i*42,y=34*sin(i*.81)
            const shade=i%3?'#6f4c37':'#343e37'
            at(x,95+y,sin(i)*.18,.73,.73,()=>{
               path([[-13,14],[12,19],[21,37],[9,69],[31,121],[-31,122],[-13,67],[-19,31]],i%2?shade:'#8c4225',dark,3.392)
               oval(-1,6,10,17,'#cb9562',dark,2)
               oval(2,-6,13,7,shade,dark,2)
               line(-15,32,-39,13,'#ce935e',5.12)
               line(14,31,37,49,'#bd7e4e',4.67)
            })
         }
         for(let j=0;j<6;j++)petal(541,182,196+64*sin(j),j*.221-.826,1.52,j%2?'#444e3f':'#655d36',dark,gold)
      })
      for(let j=0;j<4;j++)rect(5+j*8,5+j*8,w-10-j*16,h-10-j*16,null,j%2?dark:gold,4.851)
   })
   item('shield',({rect,path,ring,text,grad,line,at,wheel},c,w,h)=>{
      rect(0,0,w,h,grad(0,0,0,h,'#364b67','#21364b'))
      for(let s of [-1,1])at(192,124,0,s,1,()=>{
         path([[0,0],[19,-47,70,-26,133,-56],[139,-2,64,21,11,17]],gold,dark,3)
         for(let j=0;j<8;j++)line(21+j*12,-16-j*3,10+j*12,17-j*2,cream,3)
         ring(82,215,13,cream,gold,3)
      })
      path([[72,129],[312,129],[292,285],[192,354],[92,285]],cream,dark,7)
      for(let j=0;j<4;j++)at(192,235,j*pi/2+.782,1,1,()=>{
         path([[0,0],[-18,-101],[9,-114],[11,-22]],gold,dark,3)
      })
      ring(192,235,13,dark,gold,4)
      text(192,397,314,25,'C I T Y   O F',cream)
      text(192,431,302,28,'N E W   Y O R K',cream)
   })
   return draw(k,stage,width,height,jobs)
}
function materials(k,stage,plan){
   if(k.shared.cityHallRooms)return k.shared.cityHallRooms
   const m={},T=k.T,frame=k.frame().clone()
   frame.elements[13]+=plan.floorY
   frame.invert()
   const mix=(...a)=>material(k,m,frame,...a)
   m.noise=pigment(k,stage)
   m.marble=mix(0xe1d4bd,1,.129)
   m.light=mix(0xf2e6d4,1,.127)
   m.base=mix(0xb49f8c,1,.107)
   m.stone=mix(0xcebfac,1,.087)
   m.pillar=mix(0xe3c6a4,1,.129)
   m.floor=mix(0xe8dfd5,2,.561)
   m.runner=mix(0x443033,6,.001)
   m.red=mix(0x973e34,8,.011)
   m.parquet=mix(0xb17d4d,7,.39)
   m.mahogany=mix(0x6d3a21,3,.227)
   m.oak=mix(0xa3683e,3,.169)
   m.dark=mix(0x392318,3,.174)
   m.leather=mix(0x29302e,0,.171)
   m.plaster=mix(0xf0e9d9,0,.041)
   m.ivory=mix(0xffefd7,0,.061)
   m.cornice=mix(0xd2bf9e,0,.047)
   m.recess=mix(0xb2a58c,0,.033)
   m.wash=mix(0xe8dfc5,0,.047)
   m.celadon=mix(0xc4ccbd,0,.031)
   m.blue=mix(0x6b9aa3,0,.049)
   m.gold=mix(0xc09451,4,.714)
   m.edge=mix(0xf7d28d,4,.764)
   m.bronze=mix(0x5d472d,4,.628)
   m.iron=mix(0x282522,4,.319)
   m.milk=mix(0xf2ecde,4,.231)
   m.cream=mix(0xffe8bc,5,0,null,1.467)
   m.lamp=mix(0xffefca,5,0,null,3.12)
   m.lightwell=mix(0xfffffd,9,0,eye(k,stage),1.938)
   m.rail=mix(0xffffff,4,.191,iron(k,stage),1.137)
   m.rail.alphaTest=.47
   m.councilRail=mix(0x523b29,4,.227,m.rail.map,1.15)
   m.councilRail.alphaTest=.481
   const motifs=decorations(k,stage)
   m.paint=mix(0xffffff,0,.055,motifs,1.132)
   m.screen=mix(0xffffff,9,0,motifs,1.141)
   m.atlas=atlas;m.width=width;m.height=height
   m.haze=mix(0xa6b2b1,4,.63)
   m.onyx=mix(0x16191b,4,.424)
   m.glow=draw(k,stage,88,88,[(_,c)=>{
      const g=c.createRadialGradient(44,44,0,44,44,44)
      g.addColorStop(0,'#ffe9bced');g.addColorStop(.167,'#ffefc381')
      g.addColorStop(.5,'#ffdbc72b');g.addColorStop(1,'#ffd3d200')
      c.fillStyle=g;c.fillRect(0,0,88,88)
   }])
   m.halo=new T.MeshBasicMaterial({map:m.glow,transparent:true,side:T.DoubleSide,
      depthWrite:false,blending:T.AdditiveBlending,opacity:.327,forceSinglePass:true})
   m.halo.userData.noShadow=true
   m.shadow=new T.MeshBasicMaterial({map:m.glow,transparent:true,color:0x1b130c,side:T.DoubleSide,
      depthWrite:false,opacity:.841,forceSinglePass:true})
   m.shadow.userData.noShadow=true
   m.vermilion=mix(0xb43139,0,.027)
   m.flagBlue=mix(0x243b65,0,.014)
   m.flagOrange=mix(0xe28b37,0,.039)
   m.linen=mix(0xd6bb8b,0,.079)
   m.ochre=mix(0x947447,10,.001)
   stage(function publishHallMaterials(){k.shared.cityHallRooms=m})
   return m
}
window.CityHallArt={materials}
})()
