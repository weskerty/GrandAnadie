// The paired gate at the centre of Grand Central's north wall. The first
// yards behind both doors are connected, as on the terminal plan. See
// research/centralTracks.md for the passenger route and visual references.
;(()=>{
'use strict'
const {abs,PI,max,min,sin,cos,hypot,atan2}=Math,Q=PI/2,S=[-1,1]
const buff=0xd2b995,sand=0xe4cfb0,pearl=0xe8d8c0,honey=0xddb36b,taupe=0xa4835b,
  bronze=0x8c6b45,brass=0xc79c61,oak=0x714d30,pine=0x4d3b29,iron=0x332e27,
  grille=0x88714e,stone=0x948c78,glass=0x21242b,ink=0x191d22,charcoal=0x353535,
  opal=0xfff6cf,white=0xfffdfa,gray=0x666762,olive=0x625f4c,deco=0x87846d,
  steel=0x979b96,nickel=0xb5b2a4,blue=0x1755ac,sky=0x507cb8,ruby=0xf63228,
  coal=0x1a1e1b,warning=0xf1bd3e,silver=0xc1c0ba,red=0x9c2e2c,clay=0xb18d78
const faceZ=-28.315,start=-28.345,open=-36.981,level=.309,gate=1.801
const edge=2.778,axis=4.437,stop=-49.792,carZ=stop-12.779
const cars=Array.from({length:4},(_,i)=>carZ-i*25.91)
const piers=Array.from({length:12},(_,i)=>-47.613-i*7.423)
const doors=[9.286,-9.286].map(z=>carZ+z)
const clamp=v=>max(0,min(1,v))
function floorAt(z){return .075+(level-.075)*clamp((z-start)/(open-start))}
function underpass(x,z,feet){
   if(z> -26.288||z< -124.475||abs(x)>5.49||feet<-.523||feet>.94)return null
   const u=abs(x),level=floorAt(z)
   if(z> -30.511){
      // Only the two open grilles bypass the north wall. Each landing is
      // kept separate until the two rails turn and the corridor opens out.
      return {level,blocked:abs(u-gate)>(z> -27.197?.779:.538)}
   }
   let blocked=u>min(2.52,2.32+(z+30.511)*-.14)||z< -119.174
   if(!blocked&&z< -46.791&&u<.482)for(let q of piers){
      if(abs(z-q)<.514){blocked=true;break}
   }
   return {level,blocked}
}
function address(u,v,h){
   if(abs(u)>4.883||v> -26.41||v< -124.327||h<-.343||h>3.312)return null
   if(v> -41.131||abs(u)<.225)return 'Tracks 30 and 29'
   return u<0?'Track 30':'Track 29  ·  Regional Rail'
}
const poses={
 'track-29':[1.573,-21.891,.032,.174,68,.075],
 'grand-central-trains':[.356,-37.913,.108,.079,67,level],
 'metro-north-29':[1.368,-45.884,.748,.096,69,level],
 'hudson-departure':[1.371,doors[0]+.846,1.124,.013,64,level],
 'train-platform':[1.26,-76.315,-2.983,.049,76,level]
}
const walks=[
 [[gate,-22.904],[gate,-30.984],[1.351,-40.197],[.963,-48.219],[.986,-58.267]],
 [[-gate,-23.261],[-gate,-31.366],[-1.388,-43.281],[-1.663,-54.142],[-1.347,-65.147]],
 [[-1.561,-97.038],[-1.562,-69.153],[-1.111,-60.829],[-1.282,-46.727]],
 [[1.426,-112.89],[1.314,-84.271],[1.741,-68.288]]
]
const art={
 track30:[2,2,412,70],track29:[2,78,412,70],
 time30:[421,2,176,386],time29:[602,2,176,386],
 blank30:[2,155,222,62],blank29:[2,223,222,62],
 inset30:[232,155,181,47],inset29:[232,207,181,47],
 exit:[2,294,411,77],logo:[793,3,223,172],
 z30:[793,182,221,151],z29:[793,338,221,151],
 seal:[1,393,163,161],letter:[174,398,226,85],
 monitor:[423,396,353,198],local:[1,563,401,103],
 sticker:[8,682,215,113],caution:[235,682,173,113],
 map:[793,502,221,279],car:[431,611,342,72],
 conductor:[431,692,342,84],u:[423,794,592,132],
 tape:[3,808,400,82],dark:[3,901,398,77]
}
function artwork(k,set){
   if(set.sheet)return
   const rnd=k.rng(292513)
   let map,ready=false
   map=k.tex(1024,992,c=>{
      const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      const type=(txt,x,y,w,face,col)=>{
         c.font=face;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y,w)
      }
      const ring=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()}
      function tile(key,bg,fn){
         const [x,y,w,h]=art[key]
         c.save();c.translate(x,y)
         c.beginPath();c.rect(0,0,w,h);c.clip()
         if(bg)fill(0,0,w,h,bg)
         fn(w,h);c.restore()
      }
      const milk='#fff4dd',navy='#152c52',cyan='#4b88bd',black='#19191b',warm='#dbc8a6'
      k.phases(function enamelAndRoute(){
         for(let s of S){
            const a=s>0,n=a?29:30
            tile('track'+n,null,(w,h)=>{
               type(n+'  TRACK  '+n,w*.5+1,h*.5+2,w-5,'54px Georgia','#ffefd1')
               type(n+'  TRACK  '+n,w*.5,h*.5,w-5,'54px Georgia','#30271e')
            })
            for(let key of ['blank','inset'])tile(key+n,black,(w,h)=>{
               type('TRACK  '+n,w*.5,h*.53,w-19,(key==='blank'?'31':'24')+'px Georgia',milk)
            })
            tile('z'+n,'#141920',(w,h)=>type(''+n,w*.5,h*.53,w-18,'bold 132px Georgia',milk))
            tile('time'+n,'#19253d',(w,h)=>{
               fill(0,0,w,29,a?'#1e6f49':'#29639e')
               const route=a?'HUDSON LINE':'HARLEM LINE'
               type(route,w/2,15,w-14,'bold 16px Arial',milk)
               fill(0,29,w,23,'#77ba73')
               type('Now boarding',w/2,41,w-14,'bold 15px Arial','#0a251e')
               type(a?'Croton-Harmon':'North White Plains',w/2,68,w-14,'bold 17px Arial',milk)
               const stops=a?['Harlem–125 St','Morris Heights','University Heights','Marble Hill','Spuyten Duyvil','Riverdale','Ludlow','Yonkers','Glenwood','Greystone','Hastings-on-Hudson','Dobbs Ferry','Ardsley-on-Hudson','Irvington','Tarrytown','Philipse Manor','Scarborough','Ossining','Croton-Harmon']:
                  ['Harlem–125 St','Melrose','Tremont','Fordham','Botanical Garden','Williams Bridge','Woodlawn','Wakefield','Mt Vernon West','Fleetwood','Bronxville','Tuckahoe','Crestwood','Scarsdale','Hartsdale','White Plains','North White Plains']
               for(let [j,name]of stops.entries()){
                  let y=89+j*13.76
                  if(j%2)fill(0,y-6.8,w,13.67,'#29304b')
                  ring(11,y,2.6,a?'#6fc884':'#91b2e3')
                  c.font='12px Arial';c.fillStyle=milk;c.textAlign='start';c.fillText(name,21,y,w-26)
               }
               fill(0,h-26,w,24,'#000000')
               type(a?'10:23 am':'10:25 am',w*.722,h-14,w*.51,'bold 15px monospace',milk)
            })
         }
         tile('exit','#131816',(w,h)=>{
            type('↑   MAIN  CONCOURSE',w*.5,h*.53,w-21,'bold 36px Arial',milk)
         })
      },function platformInk(){
         tile('logo',null,(w,h)=>{
            fill(8,14,146,142,'#25525b')
            type('RAIL',78,87,152,'bold 71px Arial','#fffbf2')
            type('City',185,64,70,'bold 26px Arial',milk)
            type('Rail',187,95,70,'bold 26px Arial',milk)
         })
         tile('seal',null,(w,h)=>{
            ring(81,81,77,'#777862');ring(81,81,74,'#ddc187');ring(81,81,71,'#716a50')
            ring(81,81,62,'#c2ab6e');ring(81,81,60,'#6a6755')
            type('NYC',81,84,109,'italic 62px Georgia','#d7c88f')
         })
         tile('letter',null,(w,h)=>type('6303',w/2,h*.5,w-17,'bold 65px Arial','#26313d'))
         tile('monitor','#182333',(w,h)=>{
            fill(0,0,w,31,navy);type('Grand Central     10:20 am',w/2,17,w-27,'bold 20px Arial',milk)
            for(let i=0;i<9;i++){
               fill(1,36+i*18,w-2,17,i%2?'#2b3f58':'#152234')
               fill(1,36+i*18,14,17,['#328361','#bc3947','#3a72c9'][i%3])
               type('10:'+(23+i*2),52,45+i*18,57,'bold 13px monospace',milk)
               type(['CROTON-HARMON','STAMFORD','NORTH WHITE PLAINS'][i%3],165,45+i*18,138,'bold 12px Arial',milk)
               type(i<3?'BOARDING':'ON TIME',276,45+i*18,60,'11px Arial',i<3?'#81ce77':milk)
               type(String([29,28,30,37,25,24,32,21,20][i]),330,45+i*18,35,'bold 15px monospace',milk)
            }
         })
         tile('local','#282b27',(w,h)=>{
            type('GRAND CENTRAL',w*.5,34,w-14,'bold 43px Arial',milk)
            type('T  E  R  M  I  N  A  L',w*.5,78,w-42,'21px Georgia',milk)
         })
         tile('car','#134d8f',(w,h)=>type('Regional Rail',w/2,h*.5,w-17,'bold 31px Arial',milk))
         tile('conductor','#0c274c',(w,h)=>type('Regional Rail',w/2,h*.53,w-17,'bold 36px Arial',milk))
         for(let [key,str]of [['tape','WATCH THE GAP'],['dark','DO NOT CROSS TRACKS']]){
            tile(key,key==='tape'?'#ecc650':black,(w,h)=>type(str,w/2,h/2,w-23,'bold 36px Arial',key==='tape'?black:milk))
         }
         tile('sticker','#365936',(w,h)=>{
            type('29  │  30',w*.5,28,w-21,'bold 43px Georgia',milk)
            type('HUDSON',w*.5,84,w-12,'bold 27px Arial',milk)
         })
         tile('caution','#281a15',(w,h)=>{
            fill(0,0,w,41,'#ac3931')
            type('DANGER',w/2,22,w-18,'bold 29px Arial',milk)
            type('KEEP OFF',w/2,63,w-14,'bold 22px Arial',milk)
            type('TRACKS',w/2,92,w-14,'bold 25px Arial',milk)
         })
         tile('map',milk,(w,h)=>{
            fill(0,0,w,24,'#396fab')
            type('Regional Rail',w*.5,12,w-28,'bold 17px Arial',milk)
            for(let i=0;i<4;i++){
               const x=38+i*46,x2=54+i*37,r=['#227152','#b63345','#5d87da','#d9853a'][i]
               c.beginPath();c.moveTo(w*.5,254);c.lineTo(x2,193);c.lineTo(x,53);c.strokeStyle=r;c.lineWidth=4;c.stroke()
               for(let j=0;j<9;j++)ring(x+j*(x2-x)/9,53+j*140/9,4,r)
            }
            for(let j=0;j<121;j++)fill(21+rnd()*162,40+rnd()*189,7+rnd()*11,1.3,'#3e4046')
            type('Grand Central',w*.5,265,w-32,'bold 14px Arial',black)
         })
         ready=true
         if(map){map.needsUpdate=true;set.sheet=map}
      })
   },true)
   if(ready){map.needsUpdate=true;set.sheet=map}
}


// Station lighting uses the rows of continuous fluorescent troughs as
// extended sources. The stone projects the lamps at their physical height,
// preserving sliding glints down the aisle without a second scene pass.
const light=`
   float rrHash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1731,.1277,.2011));
      q+=dot(q.yzx,q+27.42);return fract((q.x+q.y)*q.z);
   }
   float rrNoise(vec2 p){
      vec2 f=fract(p),c=floor(p),s=f*f*(3.-2.*f);
      return mix(mix(rrHash(c),rrHash(c+vec2(1.,0.)),s.x),
         mix(rrHash(c+vec2(0.,1.)),rrHash(c+1.),s.x),s.y);
   }
   float rrPool(float x,float r){x/=r;return 1./(1.+x*x);}
   float rrFold(float x){return abs(fract(x+.5)-.5);}
   vec3 rrLighting(vec3 p,vec3 n,vec3 v,vec3 paint,float t){
      vec3 a=abs(n),r=reflect(-v,n);
      float d=distance(railCam,p);
      float x=abs(p.x),y=p.y-.309,z=p.z;
      vec2 uv=a.y>.67?p.xz:a.z>.71?p.xy:p.zy;
      vec2 derivatives=fwidth(uv);
      float px=length(derivatives);
      float grit=(rrNoise(uv*47.61)-.5)*(1.-smoothstep(.018,.11,px));
      float age=rrNoise(uv*vec2(.873,.613));
      float fresh=1.-smoothstep(3.,17.,-z-26.);
      float nearLamp=rrPool(x-2.,1.463);
      float span=rrFold((p.z+47.613)/7.423);
      float Fres=pow(1.-clamp(dot(v,n),0.,1.),4.);
      float under=smoothstep(3.01,4.641,p.y);
      float fill=.203+.419*nearLamp+.203*max(n.y,0.);
      fill+=.181*rrPool(x-.081,2.39)*rrPool(z+37.63,2.85);
      fill+=.147*rrPool(x-3.064,1.629)*smoothstep(1.,2.63,p.y);
      fill*=1.-under*.651;
      float trim=rrPool(span,.056)*rrPool(x,.725);
      fill*=1.-.526*trim*rrPool(y,.312);
      float zones=rrPool(x-4.431,1.923)*rrPool(z+50.076,.692);
      vec3 ambient=mix(vec3(.769,.747,.716)*fill,vec3(.739,.592,.469),fresh);
      if(p.z> -31.)ambient*=.832+.112*rrPool(x-1.836,.814)+.16*rrPool(y-2.868,.763);
      ambient+=vec3(.352,.098,.059)*zones*rrPool(p.y-2.403,.536);
      ambient+=vec3(.48,.373,.251)*rrPool(x-1.8,.816)*rrPool(z+27.08,1.257)*rrPool(y-2.293,1.607);
      ambient*=.987+.114*n.y-.066*n.z-.092*n.x;
      vec3 warm=vec3(1.,.941,.742);
      vec3 color=paint*ambient*(.827+.298*age+.241*grit);
      if(t<.5){
         color+=vec3(.031)*Fres;
      }else if(t<1.5){
         // Terra-cotta paving changes to a pale border beside the buffer.
         vec2 cell=(uv-vec2(.474,.128))/vec2(.949,1.147);
         float seam=min(rrFold(cell.x),rrFold(cell.y));
         float aa=.0013+.313*px;
         float tile=(1.-smoothstep(.001,.005+aa,seam))*(1.-smoothstep(.031,.101,px));
         float casing=1.-smoothstep(.037,.037+aa,rrFold((z+43.691)/7.423));
         vec3 mat=mix(vec3(.827,.636,.541),vec3(.662,.613,.533),casing);
         mat=mix(mat,vec3(.456,.434,.421),smoothstep(1.807,1.823+aa,x)*(1.-fresh));
         mat*=.756+.126*rrHash(floor(cell))+.104*age+.263*grit-.502*tile;
         color=mat*ambient;
         vec2 hit=p.xz+r.xz*(3.056-p.y)/max(.073,r.y);
         float m=rrPool(abs(hit.x)-1.973,.198+.376*px)*(1.-fresh);
         float hall=rrPool(hit.y+29.,2.194);
         color+=warm*(.154+.624*Fres)*(.621+.395*age)*(m+.332*hall);
         color+=vec3(.847,.025,.011)*rrPool(abs(hit.x)-4.419,.399)*rrPool(hit.y+50.,1.949);
         color*=1.-.63*rrPool(x-2.71,.45)*rrPool(z+41.318,2.411);
         color*=1.-.225*rrPool(z+47.585,.613)*rrPool(x,1.22);
      }else if(t<2.5){
         // Tactile domes, with footprint-aware filtering down the platform.
         vec2 patt=uv/.0514;
         float radius=length(fract(patt)-.5);
         float mark=rrPool(radius-.197,.064)*(1.-smoothstep(.012,.058,px));
         float seam=rrFold((p.z+47.)/.621);
         color=paint*vec3(.974,.883,.764)*(.876+.186*grit+.186*age-.273*mark-.292*rrPool(seam,.004+.135*px));
         color*=1.-.337*rrPool(p.z+44.181,.641);
      }else if(t<3.5){
         // Lacquered steel and champagne metal take the rails of light
         // reflected around the passage and train windows.
         float metal=rrPool(r.y-.327,.221)+rrPool(r.y+.303,.081)*.389;
         color+=paint*(.078+.283*metal+.162*Fres);
         color+=warm*.184*rrPool(abs(r.x)-.527,.107)*(.891+.274*age);
      }else if(t<4.5){
         vec2 stone=uv/vec2(1.43,.718);
         float line=min(rrFold(stone.x),rrFold(stone.y));
         float joint=rrPool(line,.002+.176*px)*(1.-smoothstep(.064,.141,px));
         float veins=rrNoise(uv*vec2(3.626,1.139)+age*3.284);
         color*=.932+.196*veins+.069*rrHash(floor(stone))-.242*joint;
         float ceilingBulb=rrPool(abs(r.x)-.27,.096)*rrPool(r.y-.331,.103);
         color+=vec3(.761,.595,.393)*(.083*Fres+.176*ceilingBulb);
         color*=1.-.219*rrPool(p.y-3.507,.274)*rrPool(z+26.844,.363);
      }else if(t<5.5){
         float panel=rrPool(rrFold(p.y/.418),.007+.199*px);
         float stains=rrNoise(uv*vec2(12.812,1.138));
         color*=.718+.414*stains+.256*grit-.112*panel;
      }else if(t<6.5){
         color*=.861+.184*age;
         color+=vec3(.079)*(.36+.46*rrPool(r.y-.168,.124));
      }else if(t<7.5)color=paint*(1.784+.136*age+.116*grit);
      else if(t<8.5){
         float beam=rrFold((p.z+48.126)/2.481);
         color=paint*(2.86-2.39*rrPool(beam,.007+.132*px)+.525*age);
      }else if(t<9.5)color=paint*(3.716+.491*age);
      else if(t<10.5){
         float d=rrFold((uv.x+uv.y*.704)/.076);
         float e=rrFold((uv.x-uv.y*.704)/.076);
         float net=1.-smoothstep(.057,.077+px*1.941,min(d,e));
         if(min(d,e)>.039+min(.088,px*.616))discard;
         color=vec3(.044,.047,.041)*(.69+age)+vec3(.114,.112,.083)*(net*(1.-smoothstep(.039,.18,px)));
      }else if(t<11.5){
         // Stainless steel carbodies and rolled corrugations.
         float roll=rrFold((z+.574)/2.411);
         float dirty=rrNoise(uv*vec2(3.787,.391));
         float spec=rrPool(p.y-(1.831+.18*r.y),.172);
         float wash=rrPool(p.y-(2.857+.124*r.y),.237);
         float panel=rrPool(roll,.002+px*.133);
         float corr=rrPool(rrFold(p.y/.113),.067+px*.114)*(1.-smoothstep(.034,.11,px));
         float dull=1.-.244*panel-.172*corr*(1.-smoothstep(.663,1.084,p.y));
         color=paint*(.439+.37*dirty+.216*grit)*dull*vec3(.954,.893,.807);
         color+=warm*(.37*spec+.741*wash+.225*Fres);
      }else{
         float wash=rrPool(r.y-.149,.051);
         color=color*.78+vec3(.067,.074,.081)*(.773+.274*rrNoise(uv));
         color+=warm*(.16*Fres+.146*wash);
      }
      float veil=(1.-exp(-max(.0,d-8.)*.0061))*(1.-fresh);
      return mix(max(color,vec3(0.)),vec3(.036,.035,.033),veil);
   }
`
function finish(k,b,set,id,map){
   const key=(map?'enamel':'rail')+id
   if(set[key])return set[key]
   const m=new k.T.MeshBasicMaterial({vertexColors:!map,map:map||null,alphaTest:map?.234:0,side:k.T.DoubleSide})
   m.userData={terminalLayer:id,noShadow:true,localOrigin:true,platform:true}
   m.customProgramCacheKey=()=>map?'gct-rail-ink':'gct-rail-hall'
   m.onBeforeCompile=q=>{
      const header='varying vec3 railCam,railP,railN; varying float railType;\n'
      q.uniforms.railInverse={value:set.inv}
      q.vertexShader=header+'uniform mat4 railInverse;\n'+q.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 frame=railInverse*modelMatrix;
         #ifdef USE_INSTANCING
            frame=frame*instanceMatrix;
         #endif
         railP=(frame*vec4(position,1.)).xyz;
         railCam=(railInverse*vec4(cameraPosition,1.)).xyz;
         railN=mat3(frame)*normal;
         railType=uv.x;
      `)
      q.fragmentShader=header+(map?'':light)+q.fragmentShader.replace('#include <opaque_fragment>',map?`
         outgoingLight=diffuseColor.rgb*vec3(1.24,1.131,.978);
         #include <opaque_fragment>
      `:`
         vec3 railNorm=normalize(railN)*(gl_FrontFacing?1.:-1.);
         outgoingLight=rrLighting(railP,railNorm,normalize(railCam-railP),diffuseColor.rgb,railType);
         #include <opaque_fragment>
      `)
   }
   return set[key]=m
}


function gatehouse(A,eco){
   const {B,F,R,G,panel,sphere,instances}=A
   G(0,0,faceZ,0,()=>{
      // The two separate arches have a central bronze kiosk, shallow
      // voussoirs, restrained lettering and overlapping accordion grilles.
      B(0,1.664,.331,1.371,3.283,1.294,sand,4)
      B(0,3.914,.733,6.802,1.214,1.711,pearl,4)
      B(0,4.614,.793,6.792,.161,1.947,buff,4)
      B(0,4.847,.789,6.822,.294,2.039,pearl,4)
      B(0,5.111,.736,6.736,.272,1.909,sand,4)
      B(0,3.304,.557,6.792,.188,1.331,sand,4)
      B(0,3.546,-.873,6.941,.169,2.654,buff,4)
      for(let s of S){
         const x=gate*s,n=s>0?29:30
         B(s*3.139,1.698,.568,.533,3.403,1.897,sand,4)
         B(s*2.916,1.414,.471,.114,2.807,1.911,buff,4)
         B(s*.713,1.417,.261,.083,2.876,1.762,buff,4)
         B(s*2.951,.272,.541,.223,.414,1.883,taupe,4)
         B(s*2.896,1.289,.452,.057,2.426,.133,grille,3)
         B(s*.758,1.272,.452,.071,2.382,.134,grille,3)
         B(x,2.419,.421,2.139,.116,.166,brass,3)
         B(x,2.502,.419,2.16,.047,.182,bronze,3)
         // Curved, back-lit iron fanlight with crossed diamonds and seals.
         const h=u=>2.759+.214*(1.-u*u)
         for(let j=0;j<12;j++){
            const a=j/6-1,b=(j+1)/6-1
            const X=x+a*1.139,Y=h(a),U=x+b*1.139,V=h(b)
            F([X,Y,1.54],[U,V,1.54],[U,3.371,1.54],[X,3.371,1.54],buff,4)
            F([X,Y,.364],[U,V,.364],[U,V,1.54],[X,Y,1.54],buff,4)
            F([X,2.491,.317],[U,2.491,.317],[U,V,.317],[X,Y,.317],coal,6)
            R(X,Y-.029,.467,U,V-.029,.467,.024,grille,3,6)
         }
         panel(x,3.151,1.582,1.228,.211,art['track'+n])
         for(let t of S){
            for(let i=-5;i<=5;i++){
               const a=i*.191,y=h((a+.093*t)/1.14)-.059
               R(x+a,2.492,.389,x+a+.178*t,y,.389,.0097,grille,3,4)
            }
            if(!eco){
               const loop=(x0,dir)=>{
                  for(let i=0;i<11;i++){
                     const point=j=>{
                        const a=j*.57,r=.121-j*.0088
                        return [x0+dir*r*cos(a),2.647+r*sin(a),.486]
                     }
                     R(...point(i),...point(i+1),.009,brass,3,5)
                  }
               }
               loop(x+t*.319,t);loop(x+t*.582,-t)
            }
            const p=x+t*.821
            B(p,1.093,.416,.441,.048,.081,bronze,3)
            B(p,.251,.416,.443,.063,.089,bronze,3)
            B(p,2.215,.416,.441,.046,.081,bronze,3)
            for(let j=0;j<5;j++){
               const X=p+.099*(j-2)
               if(!eco)R(X,1.093,.421,X,2.217,.42,.0087,grille,3,4)
               B(X,.685,.416,.024,1.164,.068,grille,3)
               B(X,2.297,.416,.027,.188,.065,bronze,3)
               R(X,.257,.417,X+t*.053,.571,.417,.009,grille,3,4)
               if(!eco)for(let y of [1.071,2.228])sphere(X,y,.438,.026,.043,.027,honey,3)
            }
            for(let d of [1.227,2.112]){
               B(p,d,.427,.437,.029,.036,brass,3)
            }
            B(x+t*.602,1.217,.425,.038,2.318,.093,grille,3)
            B(x+t*.977,1.246,.421,.039,2.297,.084,grille,3)
            B(x+t*.602,1.194,.473,.047,.091,.026,honey,3)
         }
         R(x,2.718,.311,x,2.718,.513,.204,brass,3,20)
         panel(x,2.717,.536,.374,.374,art.seal)
         for(let i=0;i<5;i++){
            let q=x+(i-2)*.401
            B(q,2.767-.146*abs(i-2)*.335,.791,.163,.052,.135,taupe,3)
            B(q,2.736-.146*abs(i-2)*.335,.791,.104,.017,.089,opal,7)
         }
         // Double-faced black enamel signs project from angled brackets.
         G(x+s*.279,4.068,1.413,-s*.481,()=>{
            B(0,0,-.209,.212,.665,.924,bronze,3)
            B(0,0,.353,1.539,.631,.371,grille,3)
            B(0,.006,.559,1.464,.547,.071,pearl,7)
            B(0,.007,.608,1.282,.381,.045,pine)
            panel(0,.007,.634,1.206,.345,art['blank'+n])
            for(let t of S){
               B(0,.331*t,.366,1.574,.074,.451,bronze,3)
               B(0,.386*t,.381,1.608,.043,.455,brass,3)
               R(t*.642,-.386,.45,t*.15,-.503,.114,.027,grille,3,6)
            }
            sphere(0,-.487,.282,.089,.066,.083,honey,3)
            R(0,-.441,.256,0,-.548,.256,.037,grille,3)
         })
         B(s*.319,1.671,1.182,.611,2.984,.424,grille,3)
         B(s*.321,2.137,1.416,.599,1.534,.068,oak)
         panel(.321*s,2.183,1.458,.548,1.241,art['time'+n])
         B(s*.324,3.126,1.238,.635,.298,.523,bronze,3)
         panel(s*.325,3.132,1.507,.563,.144,art['inset'+n])
         for(let j=0;j<10;j++)B(s*.317,.262+.119*j,1.401,.543,.102,.044,deco,3)
         for(let j=0;j<17;j++)B(s*.724,.254+.147*j,1.349,.144,.124,.234,deco,3)
         B(s*.815,1.479,1.276,.039,2.876,.478,bronze,3)
         B(s*.592,3.119,1.293,.062,.296,.489,brass,3)
      }
      for(let s of [-1,0,1])B(s*.636,1.56,1.389,.036,2.908,.156,grille,3)
      B(0,.111,1.261,1.696,.193,.517,bronze,3)
      B(0,2.953,1.271,1.717,.097,.531,deco,3)
      B(0,3.287,1.294,1.435,.071,.574,brass,3)
      B(0,3.355,1.289,1.489,.061,.616,grille,3)
      // Platform-facing side.
      B(0,3.122,-.476,4.316,.529,.173,ink)
      panel(0,3.122,-.591,3.081,.461,art.exit,PI)
   })
}
function station(A,eco){
   const {B,F,R,G,panel,sphere,instances}=A
   const low=.075,h=level
   F([-3.527,low,start],[-3.527,h,open],[3.527,h,open],[3.527,low,start],clay,1)
   B(0,h-.203,(open-41.698)*.5,16.671,.406,open+41.698,clay,1)
   B(0,h-.232,-86.038,edge*2,.464,88.68,clay,1)
   B(0,4.989,-81.231,19.731,.492,102.774,0x39342f,5)
   B(0,1.917,-130.459,20.113,5.907,.631,ink,5)
   for(let s of S){
      B(3.354*s,1.833,-32.689,1.114,3.705,8.761,sand,4)
      B(3.206*s,.438,-32.691,.882,.587,8.765,bronze,5)
      B(3.234*s,3.683,-32.696,1.313,2.211,8.746,stone,5)
      B(s*8.141,1.939,-84.091,.556,5.57,94.756,0x625849,5)
      B(s*5.66,2.324,open+.136,5.623,5.267,.44,olive,5)
      B(s*2.751,1.64,-33.597,.041,1.347,2.419,bronze,3)
      panel(s*2.721,1.676,-33.599,1.171,1.351,art.map,-s*Q)
      R(s*2.675,1.107,-29.345,s*2.675,1.343,-36.756,.041,brass,3,8)
      for(let p=0;p<4;p++){
         let z=-30.747-p*1.782
         R(s*2.697,floorAt(z)+1,z,s*2.937,floorAt(z)+.969,z,.028,bronze,3,7)
      }
      B(1.756*s,3.231,-33.72,.305,.153,6.671,grille,3)
      B(1.756*s,3.137,-33.721,.206,.044,6.633,opal,8)
      B(2.444*s,h+.003,-86.027,.637,.037,88.612,warning,2)
      B(2.735*s,h-.041,-86.027,.091,.113,88.589,pearl,5)
      B(2.759*s,h-.198,-86.022,.109,.164,88.596,olive)
      B(2.104*s,h-.011,-86.04,.037,.053,88.624,stone,5)
      // Buffer throat and chains, visible through the safety rail.
      B(2.651*s,h-.708,-86.015,.211,1.022,88.641,olive,5)
      B(7.801*s,h-.738,-86.037,.217,1.221,88.624,iron,5)
      B(5.314*s,h-.701,-41.706,5.247,1.017,.2,charcoal,5)
      if(!eco)for(let j=0;j<61;j++)B(axis*s,h-1.241,-42.361-1.437*j,2.582,.2,.261,pine,5)
      B(5.321*s,h-1.342,-86.074,5.31,.334,89.211,charcoal,5)
      for(let t of S){
         B(axis*s+t*.731,h-1.092,-85.839,.087,.288,87.511,steel,3)
         B(axis*s+t*.733,h-.968,-85.841,.132,.118,87.517,nickel,3)
      }
      B(axis*s,.381,-46.499,2.642,2.096,.442,charcoal,5)
      B(axis*s,1.453,-46.518,2.721,.174,.451,ink,5)
      for(let t of S){
         B(axis*s+t*.872,.597,-47.188,.442,1.806,1.681,iron,5)
         B(axis*s+t*.872,.738,-48.049,.538,.597,.222,coal,5)
      }
      const base=s*4.937
      B(base,1.186,-42.438,4.089,1.732,.037,steel,10)
      for(let j=0;j<4;j++)B(base+s*(j-1.5)*1.351,1.271,-42.451,.059,1.947,.104,iron,3)
      for(let y of [.462,2.179])B(base,y,-42.451,4.119,.06,.053,coal,6)
      panel(base,1.642,-42.403,.628,.476,art.caution)
      B(base,3.202,-41.997,1.656,.562,.114,ink)
      panel(base,3.211,-41.927,1.596,.483,art[s>0?'blank29':'blank30'])
      for(let t of S)R(base+t*.586,3.411,-41.998,base+t*.586,4.904,-41.998,.018,ink,0,4)
   }
   B(0,3.671,-33.156,6.721,.313,7.426,deco,5)
   for(let j=0;j<5;j++)B(0,3.41,-29.903-j*1.561,6.027,.259,.163,iron,5)
   // An end grille bars the continuation of the island beyond car three.
   B(0,1.376,-119.542,5.311,2.127,.094,coal,10)
   B(0,2.478,-119.547,5.371,.079,.099,iron,3)
   panel(0,1.717,-119.472,1.231,.281,art.dark)
   for(let m of [-2,-1,0,1,2])B(m*1.301,1.436,-119.551,.077,2.282,.136,iron,3)
}


function trackBrightwork(A,eco){
   const {B,R,G,panel,instances}=A
   for(let s of S){
      const path=[[7.489,-41.523],[5.294,-41.523],[3.431,-41.523]]
      for(let j=1;j<=8;j++)path.push([3.431-.742*sin(j*Q/8),-42.265+.742*cos(j*Q/8)])
      path.push([2.689,-43.93],[2.689,-45.77],[2.689,-47.61],[2.689,-49.439])
      for(let i=0;i<path.length;i++){
         const [x,z]=path[i]
         if(i<3||i>=10||!(i%3))R(s*x,.319,z,s*x,1.514,z,.028,steel,3,8)
         if(i<1)continue
         let [xx,zz]=path[i-1]
         for(let j=0;j<7;j++){
            if(eco&&j%2===1)continue
            const y=.478+j*.171
            R(s*x,y,z,s*xx,y,zz,j===6?.042:.018,j===6?honey:nickel,3,j===6?8:5)
         }
      }
      // The fluorescent troughs read as uninterrupted lines toward the
      // far end. Long metal housings behind each tube catch a narrow rim.
      B(s*1.973,3.536,-83.685,.289,.116,93.108,gray,3)
      B(s*1.973,3.461,-83.681,.239,.067,93.094,white,8)
      B(s*1.979,3.51,-83.669,.29,.014,93.083,nickel,3)
      for(let j=0;j<4;j++){
         const z=-38.518-j*.519
         R(s*2.162,3.531,z,s*2.162,4.746,z,.013,coal,0,4)
      }
      for(let index=0;index<4;index++){
         const z=-45.219-index*21.836
         B(s*1.997,3.119,z,.641,.427,.061,ink)
         for(let d of S)panel(s*1.997,3.119,z+d*.04,.529,.368,art[s>0?'z29':'z30'],d>0?0:PI)
         R(s*1.996,3.288,z,s*1.996,3.549,z,.023,charcoal,0,6)
      }
      B(s*7.189,2.188,-84.362,.427,2.687,91.917,bronze,5)
      for(let j=0;j<4;j++){
         const z=-43.479-21.61*j
         B(s*6.944,2.414,z,.117,.914,2.636,iron)
         panel(s*6.862,2.417,z,2.473,.649,art.local,-s*Q)
      }
   }
   const at=(x,y,a=0)=>piers.map(z=>[x,y,z,a])
   const posts=at(0,level)
   instances('Grand Central · riveted piers',posts,({B,R})=>{
      B(0,2.167,0,.519,4.453,.438,deco,5)
      B(0,.081,0,.71,.219,.589,stone,5)
      B(0,.286,0,.584,.223,.517,olive,3)
      B(0,3.633,0,.607,1.227,.567,olive,5)
      B(0,3.222,0,.656,.148,.588,steel,3)
      for(let s of S){
         B(s*.229,1.678,0,.063,2.838,.497,olive,3)
         B(s*.282,1.692,0,.072,2.873,.069,deco,3)
         for(let j=0;j<(eco?4:9);j++){
            let y=.542+j*(eco?.674:.322)
            R(.231,y,.236,.231,y,.272,.027,grille,3,5)
         }
         B(0,2.376,s*.248,.438,.596,.094,coal)
         B(0,1.731,s*.268,.34,.119,.093,bronze,3)
         B(0,1.424,s*.247,.278,.411,.062,olive,5)
         R(.109*s,.433,.266,.109*s,1.197,.266,.014,grille,3,5)
      }
   })
   for(let [i,z] of piers.entries()){
      for(let d of S){
         panel(0,2.725,z+d*.31,.383,.292,art.seal,d===1?0:PI)
         panel(0,2.482,z+d*.308,.376,.157,art.sticker,d===1?0:PI)
      }
      if(i%3===0){
         B(-.241,3.301,z+.422,1.019,.596,.124,coal)
         panel(-.241,3.297,z+.493,.944,.515,art.monitor)
         R(-.264,3.493,z+.443,-.264,4.541,z+.443,.038,ink,0,6)
         panel(0,1.756,z+.289,.243,.298,art.map)
      }
   }
   for(let s of S)for(let j=0;j<(eco?3:6);j++){
      const x=s*(j<3?.423+(j-1)*.118:3.102+j*.274)
      const y=j<3?3.977+j*.091:4.327
      const r=j<3?.054:.109
      R(x,y,-36.958,x,y,-130.481,r,j%2?iron:olive,5,8)
      if(!eco&&j>2)R(x,y+.013,-36.951,x,y+.013,-130.478,r*.137,brass,3,4)
   }
   const cross=Array.from({length:19},(_,i)=>[0,0,-38.316-i*4.981,0])
   instances('Grand Central · pipe rack',cross,({B,R})=>{
      B(0,4.639,0,16.376,.389,.171,iron,5)
      B(0,4.395,0,16.414,.113,.416,olive,5)
      B(0,3.89,0,5.736,.101,.163,charcoal,5)
      for(let s of S){
         B(s*1.974,3.741,0,.059,.333,.117,olive)
         B(s*2.761,4.201,0,.067,.593,.141,olive)
         B(s*6.163,2.346,0,.438,5.617,.481,olive,5)
         B(s*6.173,3.843,0,.583,1.027,.517,iron,5)
         R(s*6.102,3.647,0,s*5.477,4.569,0,.094,coal,5,5)
         R(.671*s,4.147,-.131,2.773*s,4.147,-.131,.039,gray,3,6)
         R(.672*s,4.139,-.13,.672*s,3.944,-.13,.038,gray,3,6)
      }
   })
}
// A silver-and-blue Budd consist on 30. The neighboring M7A on 29
// shares its actual passenger cabin and doors with the playable ride.
function m3a(A,eco){
   const {B,G,F,R,panel,sphere,instances}=A
   const body=cars.slice(0,3).map(z=>[-axis,level,z,0])
   instances('Grand Central · Budd EMU',body,({B,R,F})=>{
      B(0,.616,0,3.055,2.431,25.467,0xb4bab6,11)
      B(0,1.951,0,3.031,.279,25.432,steel,11)
      B(0,2.179,0,2.777,.203,25.419,nickel,11)
      B(0,2.316,0,2.32,.114,25.328,steel,11)
      B(0,2.38,0,1.414,.066,24.798,steel,11)
      B(0,.967,-12.948,1.467,2.241,.596,coal,5)
      for(let s of S){
         for(let i=0;i<6;i++){
            const t=j=>[s*(1.506-.875*(1-cos(j*Q/6))),1.946+.476*sin(j*Q/6)]
            const [x,y]=t(i),[X,Y]=t(i+1)
            F([x,y,-12.705],[X,Y,-12.705],[X,Y,12.705],[x,y,12.705],silver,11)
         }
         B(s*1.543,1.255,0,.053,.921,20.939,0x1659af,3)
         B(s*1.551,.775,0,.044,.048,20.966,sky,3)
         B(s*1.546,-.005,0,.065,.162,25.45,iron,6)
         for(let d of S){
            B(s*1.546,.973,d*11.196,.094,1.979,1.429,iron,3)
            B(s*1.624,.966,d*11.194,.031,1.933,1.295,silver,11)
            B(s*1.651,.966,d*11.195,.042,1.943,.035,charcoal)
            B(s*1.623,.043,d*11.196,.069,.071,1.432,warning,3)
            for(let t of S){
               B(s*1.657,1.279,d*11.201+t*.302,.055,.768,.403,coal)
               B(s*1.687,1.281,d*11.201+t*.302,.018,.705,.329,glass,12)
            }
            B(s*1.551,1.272,d*12.293,.049,.711,.765,ink)
            B(s*1.577,1.272,d*12.293,.039,.635,.681,glass,12)
         }
      }
   })
   const panes=[]
   for(let [j,z] of body.entries())for(let i=0;i<18;i++){
      if(eco&&j>1)continue
      panes.push([-axis+1.558,level+1.285,z[2]+(i-8.5)*1.054,0])
   }
   instances('Grand Central · sash',panes,({B})=>{
      B(0,0,0,.051,.757,.864,0x121725)
      B(.03,0,0,.017,.697,.796,0x202735,12)
      B(.045,.287,0,.011,.021,.763,0xead3a3,3)
      B(.046,-.269,-.057,.013,.136,.601,0x1f3854,6)
      B(.047,0,-.271,.012,.621,.022,iron,3)
   })
   for(let i=0;i<3;i++)panel(-axis+1.606,level+1.216,body[i][2]-9.934,.936,.313,art.car,Q)
   // Shallow reveal for the cab door and nested marker bezels.
   G(-axis,level,stop,0,()=>{
      B(0,.824,-.017,3.033,2.566,.243,silver,11)
      B(0,2.166,-.072,2.781,.261,.329,steel,11)
      B(0,2.313,-.134,2.259,.137,.427,steel,11)
      B(0,.794,.189,1.004,2.568,.207,iron,6)
      B(0,.838,.302,.884,2.457,.137,steel,11)
      B(0,1.316,.385,.694,1.083,.057,ink)
      B(0,1.316,.426,.615,.972,.062,glass,12)
      B(0,.036,.386,.784,.064,.073,brass,3)
      panel(0,.501,.424,.589,.428,art.logo)
      B(0,-.477,.137,2.81,.128,.627,charcoal,5)
      B(0,-.489,.793,.405,.387,.869,iron,5)
      B(0,-.491,1.241,.58,.373,.284,ink)
      B(0,2.072,.085,.742,.211,.194,ink)
      for(let s of S){
         B(s*.94,1.292,.121,.793,.887,.123,charcoal)
         B(s*.94,1.296,.187,.69,.79,.047,glass,12)
         R(s*.584,.347,.155,s*.584,1.784,.155,.023,nickel,3,6)
         R(s*.686,.918,.249,s*1.132,1.486,.249,.014,coal,3,4)
         panel(s*.998,.57,.141,.51,.177,art.letter)
         B(s*.968,.074,.167,.523,.253,.166,charcoal)
         for(let t of S)for(let j=0;j<3;j++){
            const z=.196+j*.038,r=.11-j*.015
            R(s*.972+t*.127,.082,z,s*.972+t*.127,.082,z+.045,r,j<2?gray:glass,3,8)
         }
         R(s*.986,2.02,.063,s*.986,2.02,.189,.171,iron,3,12)
         R(s*.986,2.02,.192,s*.986,2.02,.222,.138,red,3,12)
         R(s*.986,2.02,.221,s*.986,2.02,.243,.096,ruby,9,12)
         R(s*.986,2.023,.246,s*.986,2.023,.261,.046,0xffbb77,9,10)
         R(s*.12,2.072,.168,s*.12,2.072,.204,.081,steel,3,9)
         R(s*.12,2.072,.206,s*.12,2.072,.227,.059,ink,6,9)
      }
   })
}


function build(k,b){
   const set=k.shared.gctRail||={inv:k.frame().clone().invert()}
   if(!set.sheet)k.phases(function terminalTrainArt(){artwork(k,set)})
   k.phases(function northStation(){
      const kits={}
      const make=id=>kits[id]||=window.PlazaLobby.kit(k,b,set,id,set.sheet,finish)
      k.phases(
         function pairedTrainGate(){gatehouse(make(8),k.eco)},
         function terminalIsland(){station(make(32),k.eco)},
         function terminalPipes(){trackBrightwork(make(32),k.eco)},
         function hudsonAndHarlem(){m3a(make(32),k.eco)}
      )
   })
   window.MetroNorth?.warm(k)
}
window.CentralTracks={build,underpass,floorAt,address,walks,poses,axis,edge,level,doors,piers,gate,carZ,cars}
})()
