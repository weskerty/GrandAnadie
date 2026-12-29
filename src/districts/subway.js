// Canal Street • BMT Nassau Street Line. Local +X follows Centre Street north.
// The surface portal in BIN 1002362 is reserved by districts/centre.js.
;(()=>{
 const {PI,abs,min,max,cos,sin}=Math,H=PI/2,S=[-1,1]
 const anchor={lon:-74.00026802412737,lat:40.71783373703559,north:-58.46777596614}
 const M=-3.73,P=-7.89,Z=4.88,L=15.66,E=23.64,step=.076
 const clamp=t=>max(0,min(1,t))
 const stair1=z=>step+(M-step)*clamp((-1.25-z)/6.5)
 const stair2=x=>M+(P-M)*.5*(clamp((x-L)/3.33)+clamp((x-L-4.65)/3.33))
 const between=(v,a,b)=>v>=a&&v<=b
 const inLower=(x,z)=>between(x,L,E)&&abs(z-Z)<1.547
 const columns=Array.from({length:31},(_,i)=>-51.9+i*4.58).filter(x=>x<14||x>E+1)
 const benches=[-38.16,-19.84,-1.52,35.12,53.44,71.76].map(x=>x+2.29)
 const barriers=Array.from({length:31},(_,i)=>-50.7+i*4.58)
 function walk(x,z,feet=0){
   if(x< -55||x>91||z< -13.54||z>9)return null
   if(feet< -2.61&&inLower(x,z))return stair2(x)
   if(feet< -5.11){
      if(between(x,-54,90)&&abs(z-Z)<=4.02)return P
      return null
   }
   if(abs(x)<2.77&&between(z,-7.75,.445))return stair1(z)
   if(feet< -2.61){
      if(between(x,-3.064,15.66)&&between(z,-13.446,-7.75))return M
      if(between(x,9.068,L)&&between(z,-7.75,6.597))return M
   }
   return null
 }
 function block(x,z,r=.22,feet=0){
   if(x< -56||x>92||z< -15||z>11)return false
   if(feet>-.45&&(abs(x)>3.1||z< -2.62||z>.56))return false
   const d=walk(x,z,feet)
   if(d===null)return feet<-.45||abs(x)>2.69&&abs(x)<3.06&&z<.39
   const pad=min(.29,max(.14,r))
   if(abs(d-feet)>.652)return true
   if(feet< -2.61&&inLower(x,z))return abs(z-Z)>1.343-pad
   if(d===P){
      if(abs(z-Z)>4.02-pad||!between(x,-54+pad,90-pad))return true
      if(between(x,14.94-pad,E+pad)&&abs(z-Z)<1.635+pad&&x<E)return true
      for(const X of columns)if(abs(X-x)<.256+pad&&abs(abs(z-Z)-1.494)<.256+pad)return true
      for(const X of benches)if(abs(X-x)<1.338+pad&&abs(z-Z)<.49+pad)return true
      if(abs(abs(z-Z)-3.312)<pad+.052)for(let X of barriers)if(abs(X-x)<.814+pad)return true
      return false
   }
   if(abs(abs(x)-.925)<.052+pad&&z> -8.072-pad&&z<=-7.75)return true
   if(z>=-7.75&&abs(x)<2.77){
      if(abs(x)>2.51-pad)return true
      if(between(z,-7.75,-.34+pad)&&abs(abs(x)-.925)<.052+pad)return true
      return false
   }
   if(x< -3.055+pad||x>L-pad&&abs(z-Z)>1.31-pad||z< -13.4+pad||z>6.56-pad)return true
   if(z> -7.82-pad&&x<9.173+pad&&abs(x)>2.49-pad)return true
   if(x>1.74-pad&&x<4.44+pad&&z> -9.334-pad)return true
   if(abs(x-5.809)<.761+pad&&abs(z+10.55)>.628-pad)return true
   return x< -2.339+pad&&z< -9.333
 }
 const cache=new WeakMap()
 function materials(k,b,phase=fn=>fn()){
   if(cache.has(k))return cache.get(k)
   const T=k.T,r=k.rng(152451),h=k.height?.(b.x,b.z)||0
   // In local coordinates the platform is a series of 4.58 m structural bays.
   // Shade the tile, ceiling and steel from the nearest lamp pair. Floor glare
   // follows the reflected viewing ray rather than a static bright floor stripe.
   const origin=new T.Vector3(b.x,h,b.z)
   const service=k.subTrain?.here('subway')||{value:new T.Vector4()}
   const frame=new T.Matrix3().set(cos(b.ry),0,-sin(b.ry),0,1,0,sin(b.ry),0,cos(b.ry))
   function mat(color,map=null,gloss=0){
      const m=new T.MeshBasicMaterial({color,map,fog:false})
      m.userData.noShadow=true
      m.customProgramCacheKey=()=>'centre-st-subway-3'
      m.onBeforeCompile=s=>{
         Object.assign(s.uniforms,{stOrigin:{value:origin},stFrame:{value:frame},stGloss:{value:gloss},stService:service})
         const shared='varying vec3 stP; varying vec3 stN; uniform vec3 stOrigin; uniform mat3 stFrame;\n'
         s.vertexShader=shared+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n stP=stFrame*(position-stOrigin);stN=stFrame*normal;')
         s.fragmentShader=shared+'uniform vec4 stService;uniform float stGloss;\n'+s.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 p=stP,n=normalize(stN),eye=stFrame*(cameraPosition-stOrigin),view=normalize(eye-p);
          float edge=abs(p.z-4.88);
          float station=1.0-smoothstep(-5.10,-4.55,p.y);
          float terminal=1.0-smoothstep(68.0,78.0,abs(p.x-18.0));
          float bay=mod(p.x+51.9,4.58)-2.29;
          vec3 fixture=vec3(p.x-bay,-4.995,4.88+sign(p.z-4.88)*2.71);
          vec3 dir=fixture-p;
          dir.x*=.57;
          float strip=max(.0,dot(n,normalize(dir+vec3(.0,.01,.0))));
          float key=.136+.725*strip/(.54+.079*dot(dir,dir));
          float foot=clamp((p.y+7.89)*3.5,.0,1.0);
          float ao=.55+.45*max(foot,abs(n.y));
          float falloff=1.0-.6*smoothstep(4.,8.1,edge);
          float xcol=2.29-abs(bay);
          ao*=1.0-.48*(1.0-smoothstep(.24,.86,max(xcol,abs(edge-1.494))))*(1.-foot);
          float lane=abs(edge-3.312);
          float fence=1.-smoothstep(.0,.202,lane);
          float postX=abs(mod(p.x+52.99,4.58)-2.29);
          ao*=1.-.48*fence*(1.-smoothstep(.74,1.06,postX))*(1.-foot);
          ao*=1.-.61*smoothstep(3.61,4.18,edge)*(1.-smoothstep(-.75,.145,p.y+7.89));
          float cab=(p.x-18.)*stService.x-(73.18+stService.y);
          float offset=p.z-4.88-stService.x*5.64;
          float glare=abs(stService.x)*step(.0,cab)*(.87/(1.+.12*cab*cab+.42*offset*offset));
          vec3 platform=vec3(.96,.99,1.036)*(key+.54*glare)*ao*falloff*(.043+.957*terminal);
          vec2 nearLamp=mod(p.xz+vec2(1.5,1.74),vec2(3.,3.48))-vec2(1.5,1.74);
          float pool=1./(.86+.19*dot(nearLamp,nearLamp));
          float shaft=1.-smoothstep(2.76,3.3,abs(p.x));
          float day=smoothstep(-4.,.7,p.z)*shaft;
          float room=.24+.47*pool+.11*n.y;
          float doorLight=1.0-smoothstep(1.7,2.75,abs(p.x));
          room*=1.0-.19*doorLight*smoothstep(-4.1,-.25,p.z);
          vec3 ambient=vec3(1.010,.956,.889)*room*(.57+.28*max(n.y,.0));
          ambient+=day*vec3(.141,.175,.232);
          vec2 delta=vec2(mod(p.x+1.71,1.71)-.855,p.z+3.84);
          ambient+=shaft*vec3(.75,.26,.037)/(1.+dot(delta,delta)+.93*abs(p.y-1.5));
          float stairTop=.076+.58554*clamp(p.z+1.25,-6.5,0.);
          float aoStair=clamp(1.0-smoothstep(0.,.77,p.y-stairTop),0.,1.);
          float aoWall=smoothstep(1.92,2.773,abs(p.x))*step(-7.71,p.z)*shaft;
          ambient*=1.-.42*aoStair*aoWall;
          ambient*=1.-.29*(1.-smoothstep(-3.73,-3.33,p.y))*(1.-abs(n.y));
          float turn=1.-smoothstep(.69,1.4,abs(p.x-5.809));
          ambient*=1.-.28*turn*(1.-smoothstep(-3.66,-2.69,p.y));
          vec3 shade=mix(ambient,platform,station);
          float spec=0.;
          if(stGloss>0.){
             vec3 refl=reflect(-view,n);
             float lid=mix(-.64,-4.995,station);
             vec3 pt=p+refl*(lid-p.y)/max(.03,refl.y);
             float bright=1.-smoothstep(.015,.43,abs(abs(pt.z-4.88)-2.71));
             bright*=1.-smoothstep(1.61,2.22,abs(mod(pt.x+51.9,4.58)-2.29));
             float lobby=1.-smoothstep(.03,.36,abs(mod(pt.x+1.5,3.)-1.5));
             float fresnel=pow(1.-abs(dot(n,view)),3.);
             spec=(.18+.29*fresnel)*mix(lobby,bright,station)*smoothstep(.05,.32,refl.y);
             spec+=fresnel*.065;
             spec*=stGloss*mix(1.,terminal,station);
          }
          if(stGloss>1.0){
             float sheen=sin(6.*n.x+2.67*view.x+4.5*n.z+4.*view.y);
             shade*=.52+.19*sheen;
             spec+=.087*pow(abs(sheen),12.);
          }
          float wear=1.;
          if(stGloss>.65&&stGloss<1.){
             float blotch=sin(p.x*17.+p.z*39.)*sin(p.x*18.5+p.z*34.);
             float footStain=(1.-smoothstep(.17,1.06,p.y+7.89))*station;
             wear=1.-(.055+.21*footStain)*max(.0,blotch+.24);
             spec*=.83+.17*blotch;
          }
          // Grime in the corners and the dark margin below the advertising
          // frames. Relative coordinates keep variation aligned across boxes.
          float deckZone=1.-smoothstep(.04,.41,abs(p.y+3.73));
          float tileD=min(abs(p.z+13.44),min(abs(p.x-15.67),abs(p.z-6.57)));
          float wall=min(tileD,p.z> -7.73?abs(p.x-9.09):abs(p.z+7.744));
          float railShadow=min(abs(abs(p.x)-.925),abs(abs(p.x)-2.47));
          float wetFlight=shaft*step(-7.75,p.z)*step(p.z,.4);
          if(stGloss>.04&&stGloss<1.){
             float salting=sin(p.z*16.45+p.x*.26)*sin(p.x*7.27+p.z*.79);
             float soot=smoothstep(.14,.96,salting)*.097;
             wear*=1.-soot;
             wear*=1.-deckZone*n.y*n.y*.35*(1.-smoothstep(.08,.91,wall));
             wear*=1.-wetFlight*aoStair*.29*(1.-smoothstep(.03,.25,railShadow));
             float floorY=mix(-3.73,-7.89,station);
             float border=1.-smoothstep(-.02,.92,p.y-floorY);
             float grime=fract(17.1*fract(p.x*43.54+p.z*58.211)*fract(p.y*27.922+p.z*44.19));
             wear*=1.-border*(.045+.14*grime)*(1.-abs(n.y));
          }
          if(abs(stGloss-.38)<.006){
             float laneWet=1.-smoothstep(.22,.85,min(abs(p.x),abs(abs(p.x)-1.694)));
             float pooled=sin(p.x*12.+sin(27.*p.z))*sin(p.x*8.15-.78*p.z)+.22*sin(68.3*p.x);
             float sheen=wetFlight*(.3+.7*laneWet)*smoothstep(-.34,.63,pooled);
             float angle=1.-clamp(abs(dot(n,view)),0.,1.);
             wear*=1.-.198*sheen;
             spec+=.37*sheen*angle*angle+.083*angle;
             spec*=.77+.23*sin(p.x*37.61+p.z*11.483);
          }
          if(stGloss>1.){
             vec3 across=reflect(-view,n);
             spec+=.234*smoothstep(.66,.94,abs(across.y))+.077*pow(abs(sin(across.z*9.+across.x*8.)),6.);
             shade*=.86+.14*sin(4.5*across.y+3.1*across.x);
          }
          diffuseColor.rgb=diffuseColor.rgb*shade*wear+.392*spec;
         `)
      }
      return m
   }
   function texture(w,h,paint,repeat,gloss=.1){
      const c=document.createElement('canvas');c.width=w;c.height=h
      phase(function tile(){
         paint(c.getContext('2d',{willReadFrequently:true}),w,h)
      })
      const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
      if(repeat){
         t.wrapS=t.wrapT=T.RepeatWrapping
         t.repeat.set(1/repeat[0],1/repeat[1])
      }
      return mat(0xffffff,t,gloss)
   }
   const fill=(c,x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
   function grain(c,w,h,amount){
      const d=c.getImageData(0,0,w,h)
      // Children run before the next tile, so the same seed reaches the
      // metal and tile finishes even if several blocks are interleaved.
      const span=4*32768
      for(let start=0;start<d.data.length;start+=span)phase(function textureGrain(){
         const end=Math.min(d.data.length,start+span)
         for(let i=start;i<end;i+=4){
            const n=(r()+r()-1)*amount-(r()<.01?31:0)
            d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n
         }
         if(end===d.data.length)c.putImageData(d,0,0)
      })
   }
   const porcelain=texture(512,512,(c,w,h)=>{
      fill(c,0,0,w,h,'#8b8170')
      for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
         const x=i*64+32*(j%2),y=j*32,v=222+(r()-.57)*16
         fill(c,x+1,y+1,62.72,30.82,'rgb('+v+','+(v-2)+','+(v-8)+')')
         fill(c,x+2,y+1.3,61,1.3,'#fff9')
         fill(c,x+1,y+30,62,1,'#54463966')
         if(r()<.124)fill(c,x+2,y+2,61,28,'#73512916')
      }
      grain(c,w,h,8)
   },[1.248,1.248],.79)
   const terrazzo=texture(512,512,(c,w,h)=>{
      fill(c,0,0,w,h,'#605b51')
      for(let i=0;i<6;i++)for(let j=0;j<6;j++){
         const x=i*w/6,y=j*h/6,v=161+(r()-.5)*12
         fill(c,x+1,y+1,w/6-1.16,h/6-1.16,'rgb('+v+','+(v-7)+','+(v-18)+')')
         fill(c,x+1,y+1,w/6-2,.87,'#e8e0d5')
      }
      for(let i=0;i<3191;i++)fill(c,r()*w,r()*h,1+r()*2,1+r()*2,r()>.4?'#382d1d37':'#fafafa33')
      grain(c,w,h,33)
   },[1.832,1.832],.59)
   const tread=texture(256,256,(c,w,h)=>{
      fill(c,0,0,w,h,'#817e77');grain(c,w,h,47)
   },[.71,.71],.38)
   const edge=texture(256,256,(c,w,h)=>{
      fill(c,0,0,w,h,'#edb729')
      for(let i=0;i<10;i++)for(let j=0;j<10;j++){
         const x=(i+.5)*25.6,y=(j+.5)*25.6
         for(let [dy,m] of [[1.3,'#926817'],[-1.2,'#fff794'],[0,'#e6ad23']]){
            c.fillStyle=m;c.beginPath();c.arc(x,y+dy,5.72,0,2*PI);c.fill()
         }
      }
      fill(c,0,0,w,1,'#664c20');grain(c,w,h,19)
   },[.597,.597],.04)
   const frieze=texture(1024,128,(c,w,h)=>{
      fill(c,0,0,w,h,'#262721')
      fill(c,0,3,w,48,'#442e21')
      const bone='#d7ba89'
      for(let x=0;x<w;x+=64){
         c.strokeStyle=bone;c.lineJoin='miter';c.lineWidth=5
         c.beginPath();c.moveTo(x,10);c.lineTo(x+53,10);c.lineTo(x+53,34);c.lineTo(x+31,34);c.lineTo(x+31,26);c.lineTo(x+42,26);c.lineTo(x+42,19);c.lineTo(x+20,19);c.lineTo(x+20,41);c.lineTo(x+64,41);c.stroke()
         fill(c,x+7,19,5,24,bone)
      }
      for(let y of [1,49,56,122])fill(c,0,y,w,3,bone)
      fill(c,0,60,w,60,'#354c40')
      for(let x=0;x<=1024;x+=256){
         fill(c,x-34,60,68,60,'#39271d')
         c.lineWidth=2;c.strokeStyle=bone;c.strokeRect(x-31,61,62,57)
         c.fillStyle=bone;c.textAlign='center';c.font='bold 55px Georgia';c.fillText(x===512?'C':'◆',x,110)
      }
      for(let x=0;x<w;x+=4)fill(c,x,0,1,128,'#08090646')
      for(let y=0;y<h;y+=4)fill(c,0,y,w,1,'#08090646')
      grain(c,w,h,31)
   },[4.58,.525],.34)
   const greek=texture(512,64,(c,w,h)=>{
      fill(c,0,0,w,h,'#462b20')
      for(let x=0;x<w;x+=64){
         c.lineWidth=6;c.strokeStyle='#ded0af'
         c.beginPath();c.moveTo(x,13);c.lineTo(x+53,13);c.lineTo(x+53,42);c.lineTo(x+29,42);c.lineTo(x+29,31);c.lineTo(x+40,31);c.lineTo(x+40,22);c.lineTo(x+19,22);c.lineTo(x+19,52);c.lineTo(x+64,52);c.stroke()
         fill(c,x+5,22,6,30,'#ded0af')
      }
      fill(c,0,3,w,3,'#ceaa77');fill(c,0,59,w,3,'#ceaa77')
      for(let x=0;x<w;x+=5)fill(c,x,0,1,64,'#26210e44')
      grain(c,w,h,27)
   },[1.744,.218],.13)
   const stripe=texture(128,64,(c,w,h)=>{
      fill(c,0,0,w,h,'#d8d5cc')
      for(let x=-64;x<128;x+=64){c.beginPath();c.moveTo(x,64);c.lineTo(x+39,0);c.lineTo(x+68,0);c.lineTo(x+29,64);c.fillStyle='#c94331';c.fill()}
      grain(c,w,h,12)
   },[.621,.288],.24)
   const panels={},ink='#f4f3ed',dark='#0b1014'
   const signs=texture(2048,1792,c=>{
      function panel(name,x,y,w,h,fn,bg=dark){
         phase(function lettering(){
            c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
            fill(c,0,0,w,h,bg);fn(w,h);c.restore()
         })
         panels[name]=[(x+3)/2048,1-(y+h-3)/1792,(w-6)/2048,(h-6)/1792]
      }
      function text(x,y,str,size,w,color=ink,align='left'){
         c.textAlign=align;c.font='bold '+size+'px Arial';c.fillStyle=color;c.fillText(str,x,y,w)
      }
      function bullet(t,x,y,r){
         let yellow='NQRW'.includes(t)
         c.fillStyle=yellow?'#f3e8bf':'#25525b';c.fillRect(x-r*.9,y-r*.94,1.8*r,1.88*r)
         text(x,y+r*.467,t,r*1.42,r*1.75,yellow?dark:ink,'center')
      }
      function arrow(x,y,a,r){
         c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
         c.beginPath();c.lineWidth=.31;c.strokeStyle=ink
         c.moveTo(0,.91);c.lineTo(0,-.74);c.moveTo(-.71,-.042);c.lineTo(0,-.78);c.lineTo(.71,-.042);c.stroke();c.restore()
      }
      panel('entry',0,0,1212,138,()=>{
         fill(c,10,7,1192,3,'#7e8480')
         text(16,61,'Canal Street',55,389);text(16,119,'Subway Station',55,402)
         Array.from('JZNQ').forEach((t,i)=>bullet(t,479+i*97,71,46))
         Array.from('RW6').forEach((t,i)=>bullet(t,935+i*36,42,17))
         text(1035,53,'on',30,56);text(924,92,'Canal St',35,168)
         arrow(1156,65,0,43);fill(c,1105,96,55,12,ink)
      })
      panel('historic',1220,0,824,138,(w,h)=>{
         c.strokeStyle='#c6a16f';c.lineWidth=6;c.strokeRect(10,10,w-20,h-20)
         c.fillStyle='#f0dfb1';c.textAlign='center';c.font='86px Georgia';c.fillText('S U B W A Y',412,99,729)
         for(let i=0;i<w;i+=7)fill(c,i,0,1,h,'#392c2775')
         for(let i=0;i<h;i+=7)fill(c,0,i,w,1,'#392c2775')
      },'#453121')
      panel('canal',0,146,696,133,w=>{fill(c,10,8,w-20,4,ink);text(20,105,'Canal Street',94,655)})
      panel('exit',706,146,693,133,(w,h)=>{
         fill(c,6,6,197,h-12,'#bc2d24');text(22,91,'Exit',69,147)
         text(224,91,'Centre St',66,352);arrow(629,67,0,46)
      })
      panel('tile',1408,146,178,174,()=>{text(15,73,'Canal',50,151);text(15,132,'Street',50,151)})
      panel('tap',1594,146,184,174,()=>{
         text(92,54,'TAP',38,157,ink,'center');text(92,89,'Tap here',27,143,ink,'center')
         for(let i=0;i<3;i++){c.lineWidth=4;c.strokeStyle='#76e4bc';c.beginPath();c.arc(88,124,7+9*i,-1.1,1.1);c.stroke()}
      },'#0a2937')
      panel('platform',1785,146,259,174,()=>{
         bullet('J',65,61,44);bullet('Z',191,61,44);text(128,151,'Both directions',29,235,ink,'center')
      })
      for(let j=0;j<2;j++)panel('train'+j,1024*j,329,1019,146,w=>{
         fill(c,9,6,w-18,4,ink);bullet('J',64,67,44);bullet('Z',163,67,44)
         text(227,72,j?'To Jamaica Center':'Downtown to Broad St',62,764)
         text(230,119,j?'via Williamsburg Bridge   •   Z rush hours':'via Chambers St and Fulton St',34,747)
      })
      for(let j=0;j<2;j++)panel('turn'+j,1024*j,482,1019,136,w=>{
         fill(c,8,6,w-16,4,ink)
         bullet('J',64,74,44);bullet('Z',164,74,44)
         text(230,93,'Trains',64,249);bullet('N',554,74,44);bullet('Q',653,74,44)
         text(721,88,'Transfer',35,156)
         arrow(946,73,j?0:H,47)
      })
      panel('left',1790,898,254,341,()=>{
         arrow(125,141,-H,93);text(127,281,'Trains',52,204,ink,'center')
      })
      panel('desk',0,626,633,121,()=>text(18,85,'Station Agent',74,587))
      panel('fare',641,626,647,121,()=>text(17,85,'Tickets   •   TAP',67,605))
      panel('keep',1296,626,746,121,()=>text(373,79,'Please stand back from the platform edge',39,704,ink,'center'),'#773521')
      panel('stairs',0,755,916,134,()=>{
         text(21,56,'For direct access to',41,718)
         text(21,108,'use entrances on Canal St',41,706)
         Array.from('RW6').forEach((t,i)=>bullet(t,755+i*53,70,25))
      })
      panel('directions',925,755,1117,134,()=>{
         fill(c,16,15,191,104,'#b62f27');text(40,93,'Exit',71,137)
         text(240,92,'Centre Street',73,544);arrow(1011,70,0,48)
      })
      panel('screen',0,898,343,350,()=>{
         text(24,63,'Welcome',46,283);fill(c,20,92,303,67,'#236abc')
         text(36,139,'Buy a card',32,268)
         fill(c,20,167,303,67,'#196945');text(36,215,'Refill a card',32,264)
         text(24,305,'More options',28,295)
      },'#193953')
      panel('map',353,898,344,350,(w,h)=>{
         fill(c,0,0,w,61,dark);bullet('J',32,30,20);bullet('Z',77,30,20)
         text(109,38,'Nassau St Line',28,213)
         fill(c,36,71,9,250,'#955327')
         const rows=['Broad St','Fulton St','Chambers St','Canal St','Bowery','Delancey St–Essex St','Marcy Av']
         rows.forEach((s,i)=>{
            const y=82+39*i,chosen=i===3
            if(chosen)fill(c,54,y-18,279,35,'#f1c439')
            c.fillStyle=chosen?dark:'#fbf4df';c.beginPath();c.arc(40.5,y,8,0,PI*2);c.fill()
            c.strokeStyle=dark;c.lineWidth=3;c.stroke()
            text(64,y+8,s,22,chosen?122:249,dark)
            if(chosen)Array.from('NQRW6').forEach((t,i)=>bullet(t,213+i*25,y,12))
         })
         text(157,342,'Toward Jamaica Center',15,176,dark)
      },'#f2ecde')
      // Each of the four status tiles occupies one eighth of the atlas.
      // A vertex UV offset below follows the actual 88 second train cycle.
      panel('arrivals',0,1257,1021,132,()=>{
         fill(c,5,4,1010,6,'#70858e');bullet('J',69,70,47)
         text(139,91,'Jamaica Center',76,573)
         text(748,63,'via Williamsburg',35,255,'#aab8bf')
         text(748,109,'Bridge',35,242,'#aab8bf')
      })
      for(let j=0;j<4;j++)panel('due'+j,1024+256*j,1257,254,132,()=>{
         fill(c,0,4,245,6,'#70858e')
         text(234,88,['1 min','Arriving','Boarding','Departing'][j],56,219,j===2?'#92edb8':j===3?'#ffbb55':ink,'right')
      })
      panel('turnBack',0,1396,929,135,w=>{
         fill(c,8,6,w-16,4,ink);arrow(71,73,-H,43)
         fill(c,143,14,211,106,'#b62f27');text(165,92,'Exit',71,171)
         text(385,92,'Centre Street',72,522)
      })
      panel('gates',939,1396,590,135,()=>{
         text(21,54,'Broad St',44,221);text(286,54,'Jamaica Center',44,282)
         arrow(59,96,-H,28);arrow(514,96,H,28);bullet('J',239,94,29);bullet('Z',309,94,29)
      })
      panel('machine',1538,1396,502,135,()=>{
         fill(c,12,9,476,4,'#70cce6')
         text(19,91,'TAP',78,219);text(264,60,'Buy cards',36,204);text(264,106,'and refill',36,193)
      },'#143557')
      panel('helppoint',0,1539,119,246,()=>{
         text(60,42,'Help',36,98,ink,'center');text(60,79,'Point',36,98,ink,'center')
         text(60,129,'Emergency',17,105,ink,'center');text(60,191,'Information',17,105,ink,'center')
      },'#164c91')
      panel('agent',128,1539,322,246,()=>{
         const g=c.createLinearGradient(0,0,320,240);g.addColorStop(0,'#15232a');g.addColorStop(1,'#496371')
         fill(c,0,0,322,246,g)
         for(let x=0;x<3;x++){
           fill(c,15+x*101,22,93,134,x===1?'#908b78':'#5c645d')
           for(let i=0;i<4;i++)fill(c,19+x*101,33+i*29,75,4,'#43463b')
         }
         fill(c,0,161,322,85,'#0b131b')
         fill(c,132,93,159,103,'#0a1419');fill(c,138,100,148,87,'#244863')
         for(let i=0;i<7;i++)fill(c,145,107+10*i,41+r()*93,3,'#9dcecf')
         for(let i=0;i<2;i++)fill(c,13+i*172,7,123,6,'#f8ecc9')
         fill(c,41,91,52,88,'#233132');fill(c,57,86,19,14,'#121a20')
         c.save();c.rotate(.49)
         for(let i=0;i<6;i++)fill(c,i*74,-235,27,498,'#d1e8f916');c.restore()
      })
      panel('access',458,1539,253,120,()=>{
         text(130,49,'Tap to enter',36,222,ink,'center');text(131,97,'TAP',41,221,ink,'center')
      },'#153356')
      panel('go',458,1667,130,116,()=>arrow(62,57,0,38),'#00825c')
      panel('stop',597,1667,115,116,()=>{fill(c,25,48,65,20,ink)},'#aa301d')
      // Original streetscape for the station's illuminated local poster bay.
      panel('city',721,1539,740,246,()=>{
         const sky=c.createLinearGradient(0,0,0,246)
         sky.addColorStop(0,'#153949');sky.addColorStop(1,'#ed8b4b')
         fill(c,0,0,740,246,sky)
         c.fillStyle='#ffdb8c';c.beginPath();c.arc(483,94,65,0,2*PI);c.fill()
         for(let i=0;i<34;i++){
           const x=22*i,y=88+r()*71
           fill(c,x,y,28,171,i%2?'#34545f':'#112a3a')
           for(let j=0;j<12;j++)if(r()>.2)fill(c,x+3+10*(j%2),y+5+10*(j>>1),5,5,'#e1b96a')
         }
         for(let i=0;i<6;i++){
           const x=i*153-55,y=125+r()*31
           fill(c,x,y,148,125,i%2?'#833725':'#ac5533');fill(c,x-6,y-6,158,9,'#251d1d')
           for(let j=0;j<7;j++)fill(c,x+6+j*20,y+11,14,27,'#281920')
           fill(c,x+4,y+42,140,23,i%2?'#da5534':'#1a473c')
           text(x+12,y+58,['GROCER','CENTRE','TEA','CANAL','MARKET','NEW YORK'][i],16,120,'#eddaae')
         }
         text(19,59,'CHINATOWN',51,359,'#fff1ce')
         text(21,89,'LOWER MANHATTAN',23,347,'#f6daa2')
      })
      panel('warning',1470,1539,575,99,()=>{
         text(19,69,'Stay behind the yellow line',43,531,'#ffca4d')
      })
      panel('wide',1470,1647,575,135,()=>{
         fill(c,0,0,575,5,'#fff');text(26,87,'Exit to street',54,394);arrow(512,68,0,41)
      })
      for(let i=0;i<3;i++)panel('poster'+i,707+i*362,898,353,354,(w,h)=>{
         text(19,73,['NYC','JAZZ','DESIGN'][i],66,316)
         for(let j=0;j<19;j++){
            const a=j*.22
            c.strokeStyle=j%3===0?'#f9e7bc':'#dfb260';c.lineWidth=6
            c.beginPath();c.arc(182,202,28+j*4,a,a+3.143);c.stroke()
         }
         text(20,332,['EXPLORE THE CITY','LIVE IN NEW YORK','NEW YORK WEEK'][i],32,313)
      },['#1d5979','#a33e2f','#16524c'][i])
   })
   // Change only the four UVs of the train status patch in the vertex
   // shader. This follows the train doors without redrawing a canvas.
   const compile=signs.onBeforeCompile
   signs.customProgramCacheKey=()=>'centre-st-notices-3'
   signs.onBeforeCompile=s=>{
      compile(s)
      s.vertexShader='uniform vec4 stService;\n'+s.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          if(vMapUv.x>.5 && vMapUv.x<.625 && vMapUv.y>.225 && vMapUv.y<.30){
             float t=stService.x>.5?stService.w:.0;
             float status=t<2.||t>65.?0.:(t<24.45?1.:(t<46.?2.:3.));
             vMapUv.x+=status*.125;
          }
      `)
   }
   const light=(r,g,b)=>{const m=new T.MeshBasicMaterial({color:new T.Color(r,g,b),fog:false});m.userData.noShadow=true;return m}
   const result={porcelain,terrazzo,tread,edge,frieze,greek,stripe,signs,panels,iron:mat(0x202123),slate:mat(0x504d48),chrome:mat(0xb1b4b1,null,1.16),
    black:mat(0x0a0d0e),plaster:mat(0xb7b2a6),wood:mat(0x96502f),brass:mat(0xc89a4d),yellow:mat(0xf6bd28),
    warm:light(3.24,1.91,.73),fluor:light(3.29,3.46,3.38),red:light(2.68,.08,.032),blue:light(.046,.38,2.14)}
   phase(function publish(){cache.set(k,result)})
   return result
 }
 // Original late-model New York B-Division car study. All eight cars
 // travel in one shader batch, with two independent sliding door leaves.
 function rollingStock(k,u){
   const {T}=k
   const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=1024
   const c=sheet.getContext('2d',{willReadFrequently:true}),r=k.rng(18236),tiles={}
   function rect(x,y,w,h,m){c.fillStyle=m;c.fillRect(x,y,w,h)}
   function panel(key,x,y,w,h,paint){
      tiles[key]=[(x+1.72)/1024,1-(y+h-1.72)/1024,(w-3.44)/1024,(h-3.44)/1024]
      c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
      paint(w,h);c.restore()
   }
   function words(x,y,t,h,w,color='#eee9dd',font='Arial'){
      c.fillStyle=color;c.textAlign='center';c.font='bold '+h+'px '+font;c.fillText(t,x,y,w)
   }
   function curve(x,y,w,h,d,m){
      c.beginPath();c.roundRect(x,y,w,h,d);c.fillStyle=m;c.fill()
   }
   function metal(w,h){
      const s=c.createLinearGradient(0,0,0,h)
      for(let [p,m] of [[0,'#596165'],[.056,'#eae8db'],[.242,'#a29f97'],[.445,'#d1d1cc'],[.802,'#797874'],[.973,'#c3c2b7'],[1,'#474541']])s.addColorStop(p,m)
      rect(0,0,w,h,s)
      for(let i=0;i<1052;i++)rect(w*r(),h*r(),w*r()*.56,.71,r()>.5?'#fff6cf1d':'#2d241c18')
      for(let i=0;i<384;i++)rect(w*r(),h*r(),.88,8*r(),r()>.5?'#ffe5c82a':'#21191022')
      for(let y of [h*.077,h*.897,h*.944]){
         rect(0,y-1,w,2,'#fdf5da67');rect(0,y,w,2,'#352e2956')
      }
   }
   function windowPanel(x,y,w,h){
      curve(x-4,y-4,w+8,h+8,24,'#e2dfd0')
      curve(x,y,w,h,22,'#474744')
      curve(x+4,y+4,w-8,h-8,19,'#181e20')
      c.globalCompositeOperation='destination-out'
      curve(x+8,y+8,w-16,h-16,16,'#000')
      c.globalCompositeOperation='source-over'
      rect(x+4,y+26,w-8,3,'#232a2b')
      for(let s of [x-3,x+w+3])for(let j=0;j<7;j++)rect(s,y+15+j*(h-30)/6,1.6,1.7,'#373735')
   }
   panel('wall',0,0,511,423,(w,h)=>{
      metal(w,h);windowPanel(80,98,351,171)
      for(let x of [36,475]){rect(x,66,2,313,'#45403855');rect(x+2,66,1,313,'#fffce476')}
      rect(199,40,114,36,'#151716')
      words(256,56,'J  JAMAICA CTR',13,107,'#ffac4c','monospace')
      words(256,69,'NASSAU ST LOCAL',10,110,'#ff983e','monospace')
   })
   panel('door',514,0,142,423,(w,h)=>{
      metal(w,h);windowPanel(18,69,106,173)
      for(let x of [3,136])rect(x,0,4,h,'#212325')
      rect(22,279,99,16,'#141b1f');words(71,291,'Do not lean on door',10,94)
      rect(19,390,104,4,'#494c4b')
   })
   panel('end',658,0,362,422,(w,h)=>{
      metal(w,h);windowPanel(28,96,114,173)
      curve(184,100,148,52,2,'#121619')
      words(257,142,'8581',42,124)
      c.fillStyle='#d6d3c7';c.fillRect(212,169,88,88)
      c.fillStyle='#25525b';c.fillRect(220,177,30,30)
      words(235,196,'RAIL',11,28)
      words(255,219,'New York City',11,77,'#153974')
      words(255,232,'Subway',12,68,'#153974')
      for(let i=0;i<13;i++)rect(212,279+i*3,86,3,i%2?'#dddacc':'#b43f38')
      rect(212,279,37,21,'#173361');for(let x=216;x<246;x+=6)for(let y=282;y<298;y+=4)rect(x,y,1.36,1.36,'#eee')
      for(let y of [70,330])rect(54,y,32,9,'#575651')
   })
   panel('cab',0,426,447,446,(w,h)=>{
      rect(0,0,w,h,'#202726')
      curve(9,8,w-18,h-26,49,'#121619')
      for(let x of [24,295]){
         curve(x,76,127,211,17,'#5d625f')
         curve(x+4,80,119,202,14,'#142329')
         rect(x+6,84,115,28,'#273a42')
         curve(x+7,324,116,30,13,'#b9bcb9')
         curve(x+12,327,103,24,8,'#ffffd4')
      }
      rect(161,72,126,326,'#5b615e')
      curve(171,98,107,153,11,'#192225')
      rect(181,257,88,5,'#d0d1c8')
      rect(0,392,w,24,'#686965')
      words(224,67,'J',67,58,'#ff603b')
      for(let i=0;i<9;i++)rect(192,11+i*7,64,2,'#18212177')
   })
   panel('liner',448,426,573,446,(w,h)=>{
      rect(0,0,w,h,'#c3c3b5')
      for(let i=0;i<4;i++){
         const x=18+i*141
         rect(x,42,109,70,['#28567c','#932823','#2f635e','#106796'][i]);words(x+54,87,['JAZZ','NYC','DESIGN','MUSIC'][i],21,94)
         curve(x,131,117,152,12,'#858583')
         curve(x+4,135,109,144,10,'#26353b')
         rect(x+5,137,107,27,'#445253')
         rect(x+5,306,106,3,'#8d8c85')
      }
      rect(0,364,w,82,'#7295a2')
   })
   const palette={seam:'#1e2426',rail:'#bebeb4',seal:'#0b1214',seat:'#6da2b8',warm:'#e4e1c7',floor:'#63655f',led:'#fffbd9',stop:'#f0462d'}
   Object.entries(palette).forEach(([key,col],i)=>panel(key,i*100,877,97,90,()=>rect(0,0,98,94,col)))
   panel('broad',835,890,114,36,()=>{
      rect(0,0,114,36,'#151716')
      words(57,16,'J  BROAD ST',13,107,'#ffac4c','monospace')
      words(57,29,'MANHATTAN',11,104,'#ffac4c','monospace')
   })
   for(let n=0;n<8;n++)panel('number'+n,n*126,971,121,51,()=>{
      rect(0,0,123,51,'#121619');words(61,41,8581+n,41,106)
   })
   const tex=new T.CanvasTexture(sheet)
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const m=new T.MeshBasicMaterial({map:tex,vertexColors:true,alphaTest:.48,fog:false})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'nassau-stock-2'
   m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{stAxis:u.axis,stOrigin:u.origin,stDoors:u.doors,stReverse:u.reverse,stEnds:u.ends})
      const fields='uniform vec3 stAxis;uniform vec3 stOrigin;uniform float stReverse;varying vec3 car;varying vec3 railNormal;varying vec3 worldPoint;\n'
      s.vertexShader=fields+'uniform float stDoors;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       transformed.x+=(color.r-.5)*1.436*stDoors;
       worldPoint=(modelMatrix*vec4(transformed,1.)).xyz;
       vec3 loc=worldPoint-stOrigin;
       vec3 front=vec3(-stAxis.z,0.,stAxis.x);
       car=vec3(dot(loc,stAxis),loc.y,dot(loc,front));
       railNormal=normalize(mat3(modelMatrix)*normal);
      `)
      s.fragmentShader=fields+'uniform float stEnds;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        vec2 stUV=vMapUv;
        if(stReverse>.5&&stUV.x>199./1024.&&stUV.x<313./1024.&&stUV.y<984./1024.&&stUV.y>948./1024.)
          stUV+=vec2(636.,-850.)/1024.;
      `+T.ShaderChunk.map_fragment.replaceAll('vMapUv','stUV')).replace('#include <color_fragment>',`
       if(abs(car.x)>stEnds)discard;
       vec3 view=normalize(cameraPosition-worldPoint);
       vec3 n=normalize(railNormal);
       vec3 reflected=reflect(-view,n);
       float shine=dot(reflected,stAxis);
       float wave=sin(car.x*1.372+shine*7.7);
       float spec=pow(abs(wave),19.)*.084;
       spec+=.192*pow(1.-abs(dot(view,n)),3.);
       float strip=1.-smoothstep(.045,.27,abs(car.y-1.739+reflected.y*1.386));
       spec+=.192*strip;
       float nearEnd=1.-smoothstep(stEnds-5.,stEnds,abs(car.x));
       float lit=(.704+.178*wave+.092*n.y)*(.25+.75*smoothstep(-.434,.096,car.y));
       diffuseColor.rgb=(diffuseColor.rgb*lit+vColor.g*spec+vColor.b*vec3(2.74,2.66,2.45))*(.025+.975*nearEnd);
      `)
   }
   return {tiles,m,...u}
 }
 // Leave the same floor and door coordinates on all eight cars. Car
 // 8585 carries the player, so its aisle and both sides are built in
 // detail once and move in the same frame as the cheaper outer seven.
 window.CitySubwayStock=function(k,u){
    const stock=rollingStock(k,u)
    train(k,stock,true)
    return stock
 }
 function train(k,{tiles,m},skip){
    const {T,group}=k,ma=new T.Matrix4(),size=new T.Vector3()
    const shapes={}
    function part(id,x,y,z,w,h,d=0,a=0,door=0){
       const key=id+(d?'3':'2')+door
       let g=shapes[key]
       if(!g){
          g=shapes[key]=d?new T.BoxGeometry():new T.PlaneGeometry()
          const uv=g.attributes.uv,attr=[]
          const [u,v,W,V]=tiles[id]
          const glow=id==='led'?1:id==='stop' ? .19:0
          const sheen=['seal','seam','floor','seat','liner'].includes(id) ? .09:.932
          for(let i=0;i<uv.count;i++){
             uv.setXY(i,u+W*uv.getX(i),v+V*uv.getY(i))
             attr.push((door+1)*.5,sheen,glow)
          }
          g.setAttribute('color',new T.Float32BufferAttribute(attr,3))
       }
       k.add(g,m,ma.makeRotationY(a).scale(size.set(w,h,d||1)).setPosition(x,y,z))
    }
    for(let i=0;i<8;i++)if(!skip||(i!==4&&i!==3))k.phases(()=>group((i-4)*18.32,0,0,0,()=>{
       const end=8.984
       part('seam',0,-.217,1.525,17.961,.342,2.947)
       part('floor',0,-.039,1.517,17.954,.079,3.011)
       part('rail',0,2.618,1.524,17.913,.228,3.034)
       part('seam',0,2.791,1.549,16.011,.218,2.291)
       part('warm',0,2.492,1.482,17.899,.087,2.919)
       part('rail',0,2.538,.009,17.951,.081,.085)
       part('rail',0,-.052,.008,17.954,.084,.051)
       part('seam',0,-.134,.029,17.949,.043,.072)
       for(let x of [-6.171,6.171]){
          part('seal',x,-.529,1.511,2.446,.512,2.521)
          for(let u of [-.794,.794])part('seam',x+u,-.681,.462,.647,.638,.189)
       }
       for(let s of S){
          part('rail',s*end,1.235,1.534,.062,2.469,3.027)
          part('seal',s*(end-.041),1.109,1.51,.044,2.198,.94)
          part('end',s*8.287,1.258,0,1.388,2.514,0,PI)
          part('number'+i,s*8.287-.293,1.764,-.008,.562,.331,0,PI)
          part('rail',s*8.922,1.263,-.023,.038,2.519,.094)
          part('seam',s*8.919,.605,-.084,.149,.039,.05)
          if(i!==7||s<0)part('seal',s*9.114,.976,1.551,.28,2.176,2.139)
       }
       for(let x of [-4.58,0,4.58]){
          part('wall',x,1.257,0,3.132,2.516,0,PI)
          part('rail',x,.327,.038,3.094,.639,.052)
          part('seat',x,.444,.503,2.918,.136,.583)
          part('seat',x,.447,2.653,2.918,.133,.593)
          part('seat',x,.653,2.899,2.997,.414,.136)
          part('liner',x,1.208,3.022,3.273,2.496,0,PI)
          part('led',x,2.408,2.021,2.988,.046,.154)
          for(let s of S){
             part('rail',x+s*1.482,1.221,.751,.036,2.441,.038)
             part('rail',x+s*1.482,1.223,2.296,.036,2.45,.037)
          }
       }
       for(let x of [-6.87,-2.29,2.29,6.87]){
          part('rail',x,2.332,.006,1.534,.385,.114)
          part('seam',x,2.134,.018,1.541,.085,.117)
          part('seam',x,1.213,3.016,1.539,2.454,.045)
          part('rail',x,.036,.014,1.51,.057,.097)
          for(let s of S){
             part('door',x+s*.357,1.058,.045,.719,2.105,0,PI,s)
             part('door',x+s*.355,1.067,2.983,.702,2.115,0,PI)
             part('seal',x+s*.731,1.041,.012,.048,2.102,.098)
             part('rail',x+s*.767,1.056,-.027,.039,2.091,.087)
          }
          part('stop',x+.691,2.393,-.063,.102,.032,.019)
          part('led',x,2.408,2.021,1.465,.046,.154)
       }
       part('liner',7.913,1.221,3.019,1.728,2.482,0,PI)
       part('liner',-7.913,1.221,3.019,1.728,2.482,0,PI)
       for(let z of [.611,2.387])part('rail',0,2.074,z,16.898,.033,.04)
       if(i===7||i===0){
          const s=i===7?1:-1
          part('cab',s*9.044,1.156,1.511,3.046,3.088,0,s*H)
          for(let dz of [-1.017,1.017])part(s>0?'led':'stop',s*9.073,.386,1.528+dz,.068,.096,.313)
          part('seal',s*9.026,-.377,1.511,.334,.216,1.302)
       }
    }))
 }
 function build(k,b,lod=0){
    if(lod>=2)return
    if(!cache.has(k)&&k.isStaging?.()){
       materials(k,b,k.phases)
       k.phases(function station(){build(k,b,lod)})
       return
    }
    const {T,group,box:B,rod:R}=k,{porcelain,terrazzo,tread,edge,frieze,greek,stripe,signs,panels,iron,slate,chrome,black,plaster,wood,brass,yellow,warm,fluor,red,blue}=materials(k,b)
    const near=!lod,ma=new T.Matrix4(),size=new T.Vector3(),uvs={}
    function sign(id,x,y,z,w,h,a=0){
       let geo=uvs[id]
       if(!geo){
          const [u,v,W,H]=panels[id]
          geo=new T.PlaneGeometry()
          const uv=geo.attributes.uv
          for(let i=0;i<4;i++)uv.setXY(i,u+W*uv.getX(i),v+H*uv.getY(i))
          uvs[id]=geo
       }
       k.add(geo,signs,ma.makeRotationY(a).scale(size.set(w,h,1)).setPosition(x,y,z))
    }
    function hang(x,y,z,a,w,h,front,back,ceiling){
       group(x,y,z,a,()=>{
          B(0,0,0,w+.036,h+.045,.105,iron)
          sign(front,0,0,.058,w,h)
          if(back)sign(back,0,0,-.058,w,h,PI)
          for(let s of S)B(s*w*.37,(ceiling-y)*.5,0,.024,ceiling-y,.028,iron)
       })
    }
    function slab(x,X,z,V,y,m,d=.184){
       B((x+X)*.5,y-d*.5,(z+V)*.5,X-x,d,V-z,m)
    }
    function lamp(x,y,z,length,a=0){
       group(x,y,z,a,()=>{
          B(0,0,0,length,.103,.214,slate)
          B(0,-.063,0,length-.079,.037,.154,fluor)
       })
    }
    function flight(x,y,z,a,n,len,drop,w,rails){
       group(x,y,z,a,()=>{
          const dz=len/n,dy=drop/n
          for(let i=0;i<n;i++){
             const Y=-dy*(i+.5),Z=(i+.5)*dz
             B(0,Y-.143,Z,w,.286,dz,tread)
             if(near){
                // Downhill edge has a knurled nosing with three raised ribs.
                // All raised hardware stays below the next tread's height.
                const lip=Z+dz*.5,warn=i===0||i===n-1
                B(0,Y-.026,lip-.032,w,.058,.087,warn?yellow:slate)
                B(0,Y-.027,lip+.013,w,.015,.012,chrome)
                for(let j=0;j<3;j++)B(0,Y+.0061,lip-.011-j*.021,w-.028,.004,.011,warn?brass:iron)
                for(let u of rails){
                   const X=u+Math.sign(u)*.063
                   B(X,Y+.005,lip-.04,.024,.014,.02,chrome)
                }
             }
          }
          for(let u of rails){
             R(u,.935,0,u,.935-drop,len,.034,chrome,10)
             if(!near)continue
             R(u,.503,0,u,.503-drop,len,.018,chrome,7)
             for(let j=0;j<4;j++){
                const step=Math.round((n-2)*j/3),t=(step+.5)/n,z=t*len,Y=-drop*t
                R(u,.94+Y,z,u,Y-.047,z,.029,chrome,7)
                R(u,Y-.006,z,u,Y+.031,z,.072,slate,9)
                R(u,Y+.022,z,u,Y+.106,z,.04,chrome,8)
                if(abs(u)>w/2-.37){
                   R(u,Y+.774,z,Math.sign(u)*(w/2),Y+.774,z,.024,chrome,6)
                   R(Math.sign(u)*(w/2-.12),Y+.774,z,Math.sign(u)*(w/2-.059),Y+.774,z,.067,slate,8)
                }
             }
          }
       })
    }
    function pendant(x,y,z,ceiling){
       if(!near)return
       R(x,y+.077,z,x,ceiling,z,.014,iron,6)
       R(x,y+.082,z,x,y+.143,z,.064,slate,10)
       k.sphere(x,y,z,.123,.117,.123,warm)
       R(x,y+.011,z,x,y+.036,z,.139,brass,12)
    }
    function portal(){
       // The portal photo shows a shallow bowed lintel, two ranks of
       // globe lights, a Greek key and a dark inset SUBWAY mosaic.
       slab(-2.91,2.91,-1.25,.409,step,tread,.148)
       B(0,step+.006,.342,5.707,.013,.05,chrome)
       B(0,3.888,-3.573,6.014,.968,8.047,plaster)
       B(0,3.924,.395,4.385,.512,.145,iron)
       sign('entry',0,3.924,.474,4.34,.466)
       for(let j=0;j<15;j++){
          const x=(j-7)*.38,h=3.186-.026*x*x
          B(x,h+.142,.06,.389,.309,.645,plaster,0,0,-.052*x)
          B(x,h-.023,.081,.388,.04,.604,slate,0,0,-.052*x)
       }
       for(let s of S){
          B(s*2.863,-.16,-3.702,.297,7.317,8.102,porcelain)
          B(s*2.82,1.697,.23,.274,3.429,.416,chrome)
          B(s*2.808,1.719,.449,.227,3.372,.044,slate)
          B(s*2.699,2.939,-1.889,.046,.212,4.103,greek)
          B(s*2.701,2.767,-1.889,.033,.039,4.098,brass)
          if(!near)for(let x of [.925,2.47]){
             R(s*x,step+.935,-1.25,s*x,step+.935,-.342,.034,chrome,8)
             R(s*x,step+.935,-.342,s*x,step-.01,-.342,.035,chrome,8)
          }
          for(let i=0;i<18;i++){
             const t=(i+.5)/18,z=-1.25-6.5*t
             B(s*2.705,stair1(z)+.292,z,.053,.805,.457,slate,0,-.529)
          }
       }
       B(0,2.633,-4.103,5.51,1.69,.235,porcelain)
       B(0,2.896,-3.973,5.49,.219,.044,greek)
       B(0,2.861,-3.947,1.907,.358,.057,wood)
       sign('historic',0,2.861,-3.909,1.896,.34)
       for(let i=-1;i<=1;i++){
          pendant(i*1.681,2.726,-1.753,3.418)
          pendant(i*1.669,1.459,-4.382,1.83)
       }
       B(0,.856,-6.026,5.497,.175,4.47,plaster,0,-.511)
       flight(0,step,-1.25,PI,22,6.5,step-M,5.548,[-2.47,-.925,.925,2.47])
       if(near){
          // Riveted metal jambs, edge fillets and a granite plinth around
          // the newel. Each landing rail curves back to its floor anchor.
          for(let s of S){
             const x=s*2.811
             B(x,.244,.476,.289,.542,.063,slate)
             B(x,.494,.49,.288,.038,.068,chrome)
             B(x-s*.103,1.802,.479,.027,3.31,.026,chrome)
             for(let j=0;j<=5;j++)B(x, .563+j*.492,.487,.021,.021,.029,chrome)
             B(s*2.673,.307,-.46,.109,.461,1.937,slate)
             B(s*2.678,.543,-.46,.122,.036,1.947,chrome)
             B(s*2.694,3.11,-1.862,.085,.045,4.045,brass)
             B(s*2.698,2.329,-1.61,.048,.287,1.473,iron)
             sign('canal',s*2.668,2.329,-1.61,1.398,.254,-s*H)
             for(let X of [.925,2.47]){
                let u=s*X
                R(u,step+.031,-.342,u,step+.08,-.342,.072,chrome,9)
                R(u,step-.014,-.342,u,step+.047,-.342,.115,slate,9)
                R(u,step+.503,-1.25,u,step+.503,-.343,.018,chrome,7)
                R(u,step+.07,-.342,u,step+.794,-.342,.035,chrome,9)
                R(u,step+.935,-1.25,u,step+.935,-.485,.035,chrome,9)
                for(let j=0;j<5;j++){
                   const a=H*j/5,A=H*(j+1)/5
                   R(u,step+.793+.142*sin(a),-.484+.142*cos(a),u,step+.793+.142*sin(A),-.484+.142*cos(A),.036,chrome,9)
                }
                if(u>2)continue
                R(u,M+.935,-7.75,u,M+.935,-8.012,.034,chrome,9)
                R(u,M+.935,-8.012,u,M+.016,-8.012,.034,chrome,9)
                R(u,M-.007,-8.012,u,M+.029,-8.012,.089,slate,8)
             }
          }
          // Drains parallel to the threshold and two non-slip inserts.
          for(let s of S){
             B(0,step+.003,-.611+s*.051,5.234,.009,.052,iron)
             B(0,step+.003,.213+s*.036,5.287,.012,.044,slate)
             B(0,step+.011,.213+s*.069,5.287,.005,.018,chrome)
          }
          for(let j=-48;j<=48;j++)B(j*.053,step+.017,.213,.009,.016,.116,chrome)
          for(let j=-3;j<=3;j++){
             const x=j*.536
             B(x,3.524,.464,.49,.046,.131,chrome)
             B(x,3.507,.476,.429,.033,.14,warm)
          }
          B(0,4.212,.431,4.486,.077,.184,slate)
          B(0,3.634,.433,4.472,.057,.179,slate)
          B(0,3.597,.457,4.396,.017,.124,chrome)
          for(let x of [-2.222,2.222])B(x,3.932,.434,.081,.57,.149,iron)
          for(let x of [-1.68,0,1.68]){
             R(x,3.325,-1.753,x,3.406,-1.753,.116,brass,11)
             R(x,2.899,-1.753,x,3.354,-1.753,.021,brass,7)
          }
          B(0,.18,-6.585,2.71,.392,.088,iron)
          sign('stairs',0,.18,-6.534,2.69,.379)
          for(let s of S)R(s*.884,.311,-6.585,s*.884,.693,-6.585,.013,slate)
          for(let s of S)sign('tile',s*2.689,1.763,-.426,.355,.34,-s*H)
       }
    }
    function helpPoint(x,z,a,y){
       group(x,y,z,a,()=>{
          B(0,1.332,0,.236,1.852,.155,iron)
          B(0,1.336,.086,.219,1.836,.168,chrome)
          B(0,2.092,.136,.21,.183,.119,black)
          sign('helppoint',0,1.427,.177,.209,.46)
          for(let j=0;j<7;j++)B(0,1.732+j*.026,.181,.154,.011,.014,iron)
          for(let j=0;j<2;j++){
             const y=1.352-j*.113
             R(0,y,.167,0,y,.195,.034,chrome,10)
             R(0,y,.19,0,y,.204,.024,j?fluor:red,10)
          }
          B(0,1.012,.19,.158,.047,.037,black)
          for(let dx of [-.116,.116])B(dx,1.356,.096,.018,1.807,.088,chrome)
          for(let j=0;j<3;j++)B(0,2.028+j*.063,.201,.177,.036,.028,blue)
       })
    }
    function digital(x,y,z,a,w,ceiling){
       group(x,y,z,a,()=>{
          const h=w*.119
          for(let s of S)B(s*w*.349,(ceiling-y)*.5,0,.039,ceiling-y,.039,iron)
          B(0,0,0,w+.144,h+.122,.137,black)
          B(0,-h/2-.043,.017,w+.122,.027,.141,slate)
          B(0,h/2+.041,.015,w+.131,.022,.131,slate)
          for(let s of S){
             const A=s<0?PI:0
             sign('arrivals',-s*w*.102,0,s*.075,w*.796,h,A)
             sign('due0',s*w*.399,0,s*.075,w*.202,h,A)
          }
       })
    }
    function localArt(x,z,a,y,w=4.55){
       group(x,y,z,a,()=>{
          const h=w*.332
          B(0,0,.04,w+.175,h+.166,.105,iron)
          for(let d of S){
             B(0,d*(h*.5+.054),.102,w+.19,.054,.073,chrome)
             B(d*(w*.5+.057),0,.108,.054,h+.078,.062,chrome)
          }
          sign('city',0,0,.109,w,h)
          B(0,h*.5+.144,.147,w+.134,.067,.223,slate)
          B(0,h*.5+.097,.173,w-.061,.029,.126,fluor)
       })
    }
    function mezzDetails(){
       // The paid-side crossing has two distinct lines of sight. Read the
       // route bullets walking to the platform and the red exit walking back.
       hang(12.487,M+2.467,-8.118,0,3.034,.417,'turnBack',null,-.392)
       digital(12.407,M+2.308,-13.286,0,3.322,-.422)
       localArt(9.097,-1.661,H,M+1.589,4.828)
       localArt(15.653,-8.985,-H,M+1.596,5.114)
       helpPoint(9.216,-7.006,H,M)
       helpPoint(15.578,-4.447,-H,M)
       for(let [x,z,a] of [[9.096,-5.837,H],[15.648,-3.101,-H],[9.096,2.473,H],[15.65,1.346,-H]]){
          group(x,M,z,a,()=>{
             B(0,1.534,.049,1.497,1.879,.107,iron)
             sign(x<10?(z<0?'map':'poster0'):(z<0?'poster1':'map'),0,1.537,.109,1.423,1.786)
             for(let s of S){
                B(s*.754,1.539,.086,.039,1.892,.067,chrome)
                B(0,1.547+s*.941,.084,1.536,.041,.078,chrome)
             }
             B(0,2.527,.101,1.548,.054,.178,slate)
             B(0,2.497,.145,1.431,.018,.074,fluor)
          })
       }
       // Stainless door pair, hinges, latch plates, kick panels and transom.
       group(13.663,M,6.565,PI,()=>{
          B(0,1.172,.018,2.169,2.333,.175,iron)
          for(let s of S){
             B(.513*s,1.146,.111,.984,2.172,.071,slate)
             B(.514*s,.174,.162,.973,.245,.036,chrome)
             for(let i=0;i<7;i++)B(.515*s,1.476+i*.033,.147,.643,.017,.035,iron)
             R(s*.149,.918,.229,s*.149,1.221,.229,.021,chrome,7)
             for(let y of [.935,1.202])B(s*.149,y,.178,.041,.046,.123,chrome)
             for(let j=0;j<3;j++)B(s*.993,.31+.761*j,.143,.039,.172,.046,chrome)
          }
          sign('tile',.519,1.935,.159,.311,.311)
          B(0,2.374,.082,2.374,.103,.314,slate)
          B(0,2.307,.122,2.142,.033,.146,fluor)
       })
       for(let z of [-6.195,-2.895,.403,3.711]){
          B(12.398,M+3.232,z,6.522,.091,.17,chrome)
          B(12.398,M+3.209,z,2.641,.182,.284,slate)
          for(let i=-8;i<=8;i++)B(12.398+i*.139,M+3.105,z,.073,.029,.203,iron)
       }
       for(let x of [9.442,15.358]){
          B(x,M+.006,-1.174,.127,.019,13.413,slate)
          B(x,M+.009,-1.174,.046,.021,13.324,chrome)
       }
       for(let x of [-1.911,.138,2.182]){
          B(x,M+.008,-7.994,1.947,.022,.103,slate)
          for(let j=-7;j<=7;j++)B(x+j*.116,M+.023,-7.994,.014,.012,.097,chrome)
       }
    }
    function machine(x,z){
       group(x,M,z,H,()=>{
          B(0,1.07,0,.943,2.14,.604,chrome)
          B(0,1.29,.318,.872,1.634,.058,slate)
          B(0,1.29,.362,.821,1.539,.062,iron)
          sign('screen',-.113,1.566,.401,.459,.418)
          B(0,2.026,.391,.843,.053,.147,fluor)
          B(0,1.899,.401,.773,.19,.066,black)
          sign('machine',0,1.898,.441,.714,.177)
          for(let j=-3;j<=3;j++)B(.052*j,.549,.385,.027,.042,.097,slate)
          for(let s of S)B(.428*s,1.232,.362,.034,1.625,.121,chrome)
          for(let i=0;i<3;i++){
             B(.25,1.682-.253*i,.391,.183,.152,.059,chrome)
             B(.25,1.699-.253*i,.427,.134,.025,.022,black)
          }
          B(-.07,.78,.405,.52,.262,.053,slate)
          B(-.07,.818,.439,.432,.128,.047,black)
          B(-.074,.683,.456,.472,.021,.106,chrome)
          B(0,.139,.331,.894,.256,.068,black)
          for(let i=0;i<5;i++)B(-.281+i*.073,1.177,.419,.047,.047,.036,i===4?yellow:chrome)
       })
    }
    function turnstiles(){
       group(5.809,M,-10.55,-H,()=>{
          for(let x of [-2.411,-.785,.785,2.411]){
             B(x,.554,0,.298,1.108,1.383,chrome)
             B(x,.147,0,.319,.294,1.401,slate)
             B(x,1.092,0,.329,.108,1.412,iron)
             B(x,.763,.695,.201,.213,.036,iron)
             sign(abs(x)<1?'go':'stop',x,.771,.717,.164,.161)
             for(let s of S){
                B(x,.406,s*.707,.213,.324,.022,black)
                for(let i=0;i<6;i++)B(x,.319+i*.038,s*.722,.147,.013,.011,chrome)
                B(x,.949,s*.698,.242,.034,.061,chrome)
             }
             sign('access',x,.946,.731,.204,.087)
             for(let z of [-.473,.473]){
                B(x,1.218,z,.231,.193,.331,black,0,-.274)
                B(x,1.287,z+.14,.175,.121,.129,iron)
                sign('tap',x,1.271,z+.219,.171,.161)
             }
          }
          for(let s of S){
             const x=s*1.04
             R(x,.873,0,s*.903,.873,0,.146,slate,11)
             for(let j=0;j<3;j++){
                const a=j*PI*2/3+.522
                R(x,.873,0,x+s*.751,.873+.685*sin(a),.685*cos(a),.031,chrome)
             }
          }
       })
       hang(5.827,M+2.431,-10.556,-H,3.53,.456,'turn1','exit',-.347)
    }
    function mezzanine(){
       slab(-3.066,L,-13.457,-7.75,M,terrazzo)
       slab(9.065,L,-7.75,6.585,M,terrazzo)
       slab(-3.066,L,-13.457,-7.75,-.246,plaster)
       slab(9.065,L,-7.75,6.585,-.246,plaster)
       function wall(x,z,w,d){
          B(x,M+1.718,z,w,3.479,d,porcelain)
          B(x,M+.186,z,w+.024,.373,d+.024,slate)
          B(x,M+2.762,z,w+.044,.217,d+.044,greek)
       }
       wall(-3.151,-10.603,.196,5.839)
       wall(6.298,-13.541,18.902,.193)
       wall(15.748,-5.078,.186,16.843)
       wall(12.387,6.67,6.751,.183)
       wall(9.004,-.584,.172,14.523)
       wall(5.887,-7.668,6.366,.172)
       wall(-2.904,-7.668,.417,.172)
       B(0,-.271,-7.719,5.609,.858,.253,plaster)
       for(let j=0;j<6;j++)for(let s of S)lamp(-1.26+2.959*j,-.492,-10.628+s*1.765,2.724)
       for(let s of S)for(let j=0;j<4;j++)lamp(12.385+s*1.839,-.507,-5.843+3.387*j,3.201,H)
       for(let z of [-12.656,-11.556,-10.456])machine(-2.719,z)
       sign('fare',-3.023,M+2.461,-11.533,2.549,.456,H)
       for(let j=0;j<4;j++){
          const x=-1.127+3.597*j
          B(x,M+1.524,-13.364,1.599,1.917,.146,slate)
          sign(j===0?'map':'poster'+(j%3),x,M+1.519,-13.277,1.519,1.821)
       }
       // Glazed attendant booth and the open centre accessible lane.
       group(3.087,M,-8.422,PI,()=>{
          B(0,.556,0,2.588,1.114,1.762,chrome)
          B(0,1.631,0,2.521,1.097,1.676,iron)
          B(0,2.332,0,2.681,.333,1.853,chrome)
          B(0,1.063,.9,2.727,.098,.319,chrome)
          sign('agent',0,1.662,.851,2.389,.97)
          for(let s of S){
             sign('agent',s*1.268,1.669,0,1.551,.974,s*H)
             B(s*1.284,1.643,0,.076,1.105,.092,chrome)
             B(s*1.274,1.164,0,.111,.096,1.677,slate)
             B(s*1.277,2.144,0,.078,.093,1.664,chrome)
          }
          for(let x of [-1.277,-.623,.623,1.277])B(x,1.648,.836,.078,1.087,.12,chrome)
          for(let j=0;j<10;j++)B(0,1.391+j*.037,.874,.37,.019,.026,chrome)
          B(0,1.169,.877,.455,.124,.096,black)
          for(let x of [-1.197,-.514,.511,1.197]){
             B(x,1.69,.856,.019,1.015,.009,slate)
             B(x,1.428,.966,.025,.157,.066,chrome)
          }
          sign('map',-.941,1.741,.865,.461,.592)
          sign('poster1',.943,1.517,.871,.511,.726)
          B(0,.39,.891,2.417,.612,.029,slate)
          for(let i=0;i<16;i++)B(0,.123+i*.036,.911,2.385,.015,.013,iron)
          sign('desk',0,2.317,.936,1.622,.278)
       })
       turnstiles()
       sign('wide',0,M+2.608,-7.854,2.18,.455,PI)
       hang(10.06,M+2.417,-10.557,-H,3.02,.417,'turn0','exit',-.381)
       hang(11.92,M+2.511,2.201,PI,1.037,.631,'platform','tile',-.351)
       hang(12.719,M+2.511,2.201,PI,.466,.631,'left',null,-.351)
       sign('map',10.53,M+1.641,6.518,1.757,1.772,PI)
       for(const s of S){
          R(-2.943,M+3.114,-10.572+s*2.501,15.52,M+3.114,-10.572+s*2.501,.041,slate)
          R(12.361+s*2.643,M+3.151,-12.3,12.361+s*2.643,M+3.151,6.43,.054,slate)
          for(let z of [-8.221,-4.766,-1.31,2.141,5.608])B(12.361+s*2.643,M+3.199,z,.244,.283,.119,chrome)
       }
       mezzDetails()
    }
    function descent(){
       const w=3.019,d=(M-P)/2
       flight(L,M,Z,H,12,3.33,d,w,[-1.347,1.347])
       slab(L+3.33,E-3.33,Z-w/2,Z+w/2,M-d,tread)
       flight(E-3.33,M-d,Z,H,12,3.33,d,w,[-1.347,1.347])
       for(const s of S){
          const z=Z+s*1.532
          B(18.686,P+3.781,z,7.874,7.651,.188,porcelain)
          B(23.113,P+1.716,z,.827,3.537,.188,porcelain)
          B(23.591,P+1.72,z,.175,3.45,.219,slate)
          B(19.243,P+2.901,z+s*.112,8.52,.213,.085,greek)
          B(19.254,P+.164,z+s*.108,8.68,.325,.086,slate)
          R(L+3.33,M-d+.937,Z+s*1.347,E-3.33,M-d+.937,Z+s*1.347,.038,chrome)
          R(E,P+.937,Z+s*1.347,E+.357,P+.937,Z+s*1.347,.038,chrome)
          R(E+.357,P+.937,Z+s*1.347,E+.357,P+.041,Z+s*1.347,.038,chrome)
          sign('tile',19.973,P+1.923,z+s*.173,.482,.482,s>0?0:PI)
       }
       B(14.924,P+1.657,Z,.197,3.533,3.121,porcelain)
       sign('map',14.811,P+1.647,Z,1.681,1.797,-H)
       B(19.275,-.381,Z,7.472,.175,3.245,plaster)
       B(22.776,-2.379,Z,.207,4.119,3.126,porcelain)
       B(21.315,-3.383,Z,3.837,.227,3.09,plaster,0,0,-.552)
       for(let x of [16.775,18.963])lamp(x,-.529,Z,2.266,H)
       lamp(21.458,-3.646,Z,2.163,H)
       hang(15.421,M+2.389,Z,-H,2.985,.399,'turn1','exit',-.383)
       hang(23.379,P+2.47,Z,H,2.407,.38,'directions','gates',P+3.431)
       localArt(22.644,Z,-H,-1.934,2.811)
       for(let s of S){
          const z=Z+s*1.401
          B(18.886,M+.137,z,6.957,.187,.114,greek)
          B(18.886,M-.019,z,6.957,.047,.117,brass)
          for(let j=0;j<2;j++){
             let y=j?M-d:M,x=L+j*4.65
             B(x+1.67,y-.711,z,3.931,.513,.115,slate,0,0,-.5584)
             B(x+1.67,y-.466,z,3.952,.082,.144,chrome,0,0,-.5584)
          }
          B(L+3.982,M-d+.248,z,1.382,.491,.105,slate)
          B(L+3.982,M-d+.516,z,1.379,.052,.138,chrome)
          sign('tile',L+4.034,M-d+1.715,z-s*.009,.426,.431,s>0?PI:0)
       }
    }
    function platform(){
       const end=-54,stop=90
       slab(end,stop,Z-4.021,Z+4.021,P,terrazzo,.796)
       for(let s of S){
          B(18,P+.006,Z+s*3.718,144,.028,.599,edge)
          B(18,P+.009,Z+s*3.233,144,.025,.371,slate)
          B(18,P-.628,Z+s*3.978,144,1.222,.147,iron)
          // Side ceilings leave the mezzanine stair void open.
          B(18,P+3.589,Z+s*4.964,144,.271,6.941,iron)
       }
       for(let [x,u] of [[end,15.68],[22.758,stop]])B((x+u)/2,P+3.582,Z,u-x,.27,3.153,iron)
       for(let i=0;i<31;i++){
          const x=-51.9+i*4.58,t=x+2.29
          for(let s of S){
             if(t<14||t>23.95)B(t,P+3.214,Z+s*.958,4.588,.443,.526,plaster)
             B(t,P+3.398,Z+s*2.23,4.603,.231,.091,slate)
             lamp(t,P+3.061,Z+s*2.71,4.172)
             B(x,P+3.192,Z+s*2.71,.108,.315,.31,slate)
             B(t,P+3.067,Z+s*2.976,4.599,.102,.053,slate)
             for(let j=0;j<2;j++)B(t,P+3.347,Z+s*(2.818+j*.119),4.591,.075,.083,j===1?iron:slate)
             B(x,P+3.297,Z+s*5.021,.222,.389,6.774,slate)
             B(t,P+3.377,Z+s*3.336,4.584,.147,.094,black)
             if(i%3===1&&t> -50&&t<87)hang(t,P+2.552,Z+s*2.831,s>0?PI:0,2.917,.512,'canal',s>0?'train1':'train0',P+3.244)
          }
          if(x<14||x>24.87)B(x,P+3.328,Z,.208,.389,3.241,slate)
       }
       for(let x of columns)for(let s of S){
          const z=Z+s*1.494
          B(x,P+1.711,z,.493,3.448,.493,porcelain)
          B(x,P+.159,z,.545,.318,.545,slate)
          B(x,P+2.763,z,.511,.223,.511,greek)
          B(x,P+.329,z,.528,.027,.526,chrome)
          B(x,P+3.013,z,.53,.297,.533,plaster)
          B(x,P+3.197,z,.691,.091,.661,plaster)
          for(let n of S)sign('tile',x+n*.251,P+1.773,z,.389,.4,n*H)
          sign('tile',x,P+1.768,z+s*.251,.39,.4,s>0?0:PI)
       }
       for(let x of benches){
          for(let s of S)for(let j=0;j<4;j++){
             B(x,P+.472,Z+s*(.093+j*.105),2.648,.059,.094,wood)
             B(x,P+.604+j*.119,Z+s*(.071-j*.011),2.649,.106,.053,wood)
          }
          for(let dx of [-1.244,-.417,.417,1.244]){
             B(x+dx,P+.263,Z,.044,.474,.779,iron)
             B(x+dx,P+.685,Z,.057,.628,.061,iron)
             B(x+dx,P+.64,Z,.044,.042,.784,iron)
          }
       }
       for(let s of S)for(let x of barriers){
          // The short yellow barriers have gaps at the car door positions.
          const z=Z+s*3.312
          for(let u of [-.773,.773]){
             B(x+u,P+.593,z,.061,1.171,.068,yellow)
             B(x+u,P+.021,z,.119,.047,.143,slate)
          }
          B(x,P+1.148,z,1.583,.083,.069,yellow)
          B(x,P+.318,z,1.567,.067,.052,yellow)
          for(let i=-3;i<=3;i++)B(x+i*.189,P+.711,z,.027,.776,.03,yellow)
       }
       for(let x of [end,stop]){
          B(x,P+.035,Z,.119,5.876,17.156,black)
          B(x+(x<0 ? .14:-.14),P+.398,Z,.133,.778,8.11,iron)
          for(let i of [-1,0,1])B(x+(x<0 ? .166:-.166),P+1.059,Z+i*2.741,.12,.12,.252,red)
       }
       for(let x of [-35.10,-7.62,38.18,65.66])hang(x,P+2.367,Z,H,2.662,.469,x>24?'exit':'canal',x<14?'exit':'canal',P+3.333)
       for(let x of [-34.51,-2.83,30.11,63.43])for(let s of S)if(s<0||x<0)hang(x,P+2.513,Z+s*2.573,s>0?PI:0,3.418,.484,s>0?'train1':'train0','canal',P+3.212)
    }
    function platformDetails(){
       // Wayfinding toward the two island faces. Keep every fitting behind
       // the column line or above the walking gauge.
       for(let x of [-38.28,-10.807,29.942,62.951])
          digital(x,P+2.421,Z+2.476,-H,2.377,P+3.249)
       for(let x of [-40.45,-17.551,5.34,37.41,55.73,74.05]){
          const col=columns.reduce((a,b)=>abs(a-x)<abs(b-x)?a:b)
          helpPoint(col,Z+1.165,PI,P)
       }
       for(let s of S){
          for(let i=0;i<6;i++){
             const x=-42.74+i*22.9+2.29
             if(i%2===0)localArt(x,Z+s*8.007,s<0?0:PI,P+1.791,3.892)
             else{
                B(x,P+1.819,Z+s*8.026,3.968,.717,.193,slate)
                sign('canal',x,P+1.819,Z+s*7.92,3.851,.653,s<0?0:PI)
             }
          }
          for(let i=0;i<5;i++){
             const x=barriers[3+6*i],z=Z+s*3.312
             B(x,P+.787,z,.979,.226,.063,black)
             sign('warning',x,P+.787,z-s*.037,.943,.167,s>0?PI:0)
          }
          for(let x of [-32.41,8.804,41.011,77.64]){
             const z=Z+s*7.596
             B(x,P+.251,z,.098,2.733,.133,iron)
             B(x,P+1.481,z,.403,1.228,.341,black)
             for(let j=0;j<3;j++){
                const y=P+1.145+j*.339
                B(x,P+1.29+j*.339,z-s*.232,.363,.041,.202,iron)
                R(x,y,z-s*.158,x,y,z-s*.204,.119,slate,9)
                R(x,y,z-s*.2,x,y,z-s*.226,.089,j===0?red:iron,9)
             }
          }
       }
    }
    function tracks(){
       for(let s of S){
          const z=Z+s*5.647
          B(18,P-1.443,z,144,.282,4.632,black)
          B(18,P+1.14,Z+s*8.274,144.11,4.864,.35,porcelain)
          B(18,P-.632,Z+s*8.063,144.11,1.812,.106,iron)
          B(18,P+2.762,Z+s*8.066,144.11,.542,.117,frieze)
          if(s>0)B(18,P+.988,Z+s*8.074,144,.285,.083,stripe)
          for(let x of columns){
             B(x,P+1.238,Z+s*8.079,.116,2.515,.086,porcelain)
             B(x,P+.216,Z+s*8.079,.178,.379,.116,slate)
          }
          for(let i=0;i<218;i++){
             const x=-53.635+i*.661
             B(x,P-1.262,z,.221,.179,2.859,slate)
             if(x> -21&&x<51)for(let dz of [-.732,.732])B(x,P-1.172,z+dz,.143,.073,.296,iron)
          }
          for(let dz of [-.733,.733]){
             B(18,P-1.092,z+dz,144,.177,.067,wood)
             B(18,P-1.007,z+dz,144,.044,.079,chrome)
          }
          B(18,P-.898,z+s*1.327,144,.123,.173,iron)
          B(18,P-.804,z+s*1.335,144,.056,.222,slate)
          for(let j=0;j<2;j++)B(18,P+3.098+j*.115,z+s*1.672,144,.075,.079,black)
          for(let i=0;i<13;i++){
             const x=-48.13+10.298*i
             B(x,P+.631,Z+s*8.018,.168,1.302,.127,slate)
             B(x,P+1.179,Z+s*7.935,.343,.377,.182,iron)
             B(x,P+1.244,Z+s*7.831,.151,.041,.028,chrome)
          }
       }
    }
    group(b.x,0,b.z,b.ry,()=>{
       portal()
       if(!near)return
       mezzanine();descent();platform();platformDetails();tracks()
       k.subTrain?.warm()
    })
 }
 window.Landmarks ||= {}
 window.Landmarks.subway={...anchor,phased:true,phaseMid:true,bins:[],w:180,depth:36,h:4.38,platformY:P,walk,block,build}
})()
