// New York Life at 51 Madison. The LPC survey establishes the
// nine / nineteen bay rhythm, six entrances, side wings and crown.
// See research/madisonLife.md for the building and interior references.
;(()=>{
'use strict'
const {PI,abs,atan2,max,min,round,floor,ceil,sin,cos,hypot,sqrt}=Math
const Tau=PI*2,H=PI/2,S=[-1,1],clamp=t=>max(0,min(1,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t))
const id=1016880,A=.062,C=cos(A),D=sin(A),X=-80.73791884282771,Z=-2599.452001953667
const W=62.905,ZB=29.699,L=2*W/19,J=2*ZB/9,axis=3*L,nave=3.874,end=58.283,short=25.818
const plinth=11.23,level=11.324,board=108.552,crown=101.33,wing=45.191,recess=14.946
const white=0xe9dfc8,pale=0xd8c9af,stone=0xbdaf9d,trim=0xcbbca6,slate=0x8d8984,putty=0x928572,
      sand=0xe3c594,cream=0xffead4,ivory=0xf6f1e4,ink=0x1e201f,night=0x1c2932,mist=0x475b69,
      copper=0xb68041,gold=0xe9b959,brass=0xa7884c,bronze=0x5b4831,aged=0x454336,iron=0x312e27,
      leaf=0x526b43,navy=0x133452,rose=0xa05634,walnut=0x7d5030,oak=0xad7750,glass=0x829395
const plain=0,wall=1,metal=2,windowPane=3,timber=4,lamp=5,print=6,grill=7,paint=8,marble=9,velvet=10,
   rocker=11,foyer=12,mosaic=13,blue=14
const to=(u,v)=>[X+u*C+v*D,Z+v*C-u*D]
const sheet=new WeakMap(),liftX=-4*L,liftZ=7.688
const occupants=[],fixtures=[],upstairs=[]
function mark(x,z,w,d,up=false,r=.162){(up?upstairs:fixtures).push([x,z,w*.5+r,d*.5+r])}
function actor(x,z,a,h=0,role='desk',y=level){occupants.push([x,z,y,a,h,role])}
for(let s of S){
   mark(0,s*2.784,6.624,.822)
   for(let j of [-1,1])mark(j*6*L,s*2.813,4.713,.779)
   for(let j of [-7,-6,-5,-4,-2,-1,0,1,2,4,5,6,7]){
      if(j===-4&&s===1)continue
      for(let t of S)mark(j*L+1.422*t,s*5.667,.313,1.355)
   }
}
for(let [x,z,a] of [[-39.726,-3.401,.242],[.743,-3.511,0],[38.994,3.391,PI],[.152,3.471,2.791]])actor(x,z,a)
mark(-36.362,7.711,9.996,1.728,true)
mark(-36.27,6.082,9.885,.684,true)
mark(-36.27,9.34,9.886,.684,true)
mark(-43.687,2.687,1.506,4.797,true)
mark(-43.803,11.483,.963,.972,true)
mark(-28.057,1.892,4.464,1.016,true)
mark(-26.618,10.878,1.013,1.022,true)
mark(-25.096,7.674,1.134,12.412,true)
mark(-30.059,4.258,1.037,.965,true)
mark(-30.052,11.164,1.045,1.062,true)
let threshold=()=>level
function init(k,b){
   // The edge of each pavement tile may sit lower than the building.
   // Explicit granite returns meet the surveyed grade beyond that lip.
   threshold=(u,v)=>k.height(...to(u,v))+.031
   const bank='New York Life',labels=['Madison Avenue lobby','Boardroom · 25'],f=[1,25]
   const reach=i=>({x:liftX,z:liftZ,y:i?board:level,yaw:i?-H:0,pitch:i?-.037:.08,fov:73})
   this.lifts=[0,1].map(i=>({...reach(i),r:1.096,bank,building:bank,fromFloor:f[i],toFloor:f[1-i],
      name:labels[1-i],deckLabel:labels[i],landingLabel:labels[i],to:reach(1-i),duration:6.912}))
}
function outer(x,z){return x>=-W-2.345&&x<=W+2.164&&z>=-ZB-.179&&z<=ZB+1.141}
function through(x,z){
   const u=abs(x),v=abs(z),r=abs(u-axis)
   if(u>51.544)return v<9.377
   if(v>9.27)return r<3.011
   return true
}
function approach(x,z){
   const u=abs(x),v=abs(z)
   if(u>W||v>ZB)return threshold(x,z)
   if(u>end+.052){
      const a=threshold(x<0?-W:W,z)
      return level+(a-level)*clamp((u-end-.052)/(W-end-.052))
   }
   if(v>short+.064){
      const a=threshold(x,z<0?-ZB:ZB)
      return level+(a-level)*clamp((v-short-.064)/(ZB-short-.064))
   }
   return level
}
function upper(x,z){return x>-wing-.22&&x< -24.317&&z>-.175&&z<recess+.411}
function walk(x,z,y=level+1.655){
   if(y>board-9&&upper(x,z))return board
   if(!outer(x,z))return
   return through(x,z)||abs(x)>=W||abs(z)>=ZB?approach(x,z):undefined
}
function contact(list,x,z){
   for(const [u,v,w,d] of list)if(abs(x-u)<w&&abs(z-v)<d)return true
   return false
}
function block(x,z,y=level+1.655){
   if(y>board-9&&upper(x,z)){
      if(x< -44.563||x> -24.92||z<.391||z>14.308||z-x>56.857)return true
      return contact(upstairs,x,z)
   }
   const u=abs(x),v=abs(z)
   if(u>W+.119||v>ZB+.113)return false
   if(!through(x,z))return true
   if(u>51.544){
      if(v>8.936)return true
      if(u>W-2.177)return v>3.732&&abs(v-J)>1.243
      if(abs(u-end)<.622)return v>1.019
      if(u>end-.623)return v>8.275
      if(v>3.612)return true
   }
   if(v>9.173&&u<51.547){
      const d=abs(u-axis)
      if(v>short+.56)return d>1.813
      if(v>short-.548)return d>.973
      if(d>2.742)return true
   }
   if(u<=54.334&&v>3.537&&v<5.192){
      const a=round(x/L)
      if(abs(x-L*a)>2.183)return true
   }
   if(u<51.57&&abs(u-axis)>3.074&&v>8.661)return true
   return contact(fixtures,x,z)
}
function wings(tiers){
   if(tiers.length!==7)return
   // The pair of shallow east and west wings reaches floor 25.
   // The same 20-point profile passes to the distant skyline tiles.
   const points=[[-18.131,-22.301],[-22.783,-17.713],[-22.783,-recess],[-42.438,-recess],[-wing,-12.219],
       [-wing,12.219],[-42.438,recess],[-22.783,recess],[-22.783,17.713],[-18.131,22.301]]
   const ring=points.concat(points.map(([x,z])=>[-x,-z]))
   tiers[3]=[round(crown*100),ring.flatMap(a=>to(...a).map(q=>round(q*100))),[],5476]
   tiers[4][3]=round(crown*100)
}
function tile(k){
   if(k.shared.nylRoof)return k.shared.nylRoof
   const map=k.tex(384,512,c=>{
      const r=k.rng(5101994)
      c.fillStyle='#9a692a';c.fillRect(0,0,384,512)
      for(let j=0;j<32;j++){
         const w=j<12?32:j<26?21:16
         for(let i=-1;i<384/w;i++){
            const x=(i+.5*(j%2))*w,y=j*16
            c.fillStyle='hsl('+(39+4*r())+' 77% '+(57+13*r())+'%)';c.fillRect(x,y,w-1,15)
            c.fillStyle='rgba(255,247,167,.57)';c.fillRect(x+1,y,w-3,1)
            c.fillStyle='rgba(78,49,25,.23)';c.fillRect(x,y+14,w,1)
         }
      }
   })
   map.wrapS=k.T.RepeatWrapping;map.repeat.x=8
   const m=new k.T.MeshStandardMaterial({map,roughness:.366,metalness:.247,emissiveMap:map,emissive:0x423019})
   m.name='51 Madison · 1994 ceramic gold'
   return k.shared.nylRoof=m
}

function atlas(k){
   if(sheet.has(k.shared))return sheet.get(k.shared)
   const map=k.tex(1024,768,g=>{
      const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
      const rim=(x,y,w,h,t,c)=>{g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)}
      function rosette(x,y,r,p,burn=false){
         g.save();g.translate(x,y)
         for(let j=0;j<p;j++){
            g.fillStyle=burn?'#795632':'#c58a46';g.strokeStyle=burn?'#ecc388':'#e6b768'
            g.beginPath();g.ellipse(0,r*.527,r*.127,r*.429,0,0,Tau);g.fill();g.lineWidth=r*.036;g.stroke()
            g.rotate(Tau/p)
         }
         g.fillStyle=burn?'#553821':'#a04a29'
         g.beginPath();g.arc(0,0,.211*r,0,Tau);g.fill()
         g.restore()
      }
      rect(0,0,1024,768,'#be9469')
      const dark='#58432d',ochre='#cf8c40',red='#97401f'
      rect(6,6,500,500,'#ddad71')
      for(let [i,w,c] of [[10,5,dark],[22,8,red],[39,3,ochre],[54,8,'#234d57'],[77,7,'#ffda88'],[92,2,dark]])
         rim(i,i,512-2*i,512-2*i,w,c)
      rect(96,96,320,320,'#714329')
      rect(107,107,298,298,'#b17035')
      rect(117,117,278,278,'#355368')
      for(let t of S)for(let j of S)rosette(256+t*102,256+j*102,31,7)
      for(let t of S)for(let i=0;i<10;i++){
         const u=65+i*42.4,v=256+191*t
         rosette(u,v,16.4,5,true)
         if(i&&i<9)rosette(v,u,16.4,5,true)
      }
      rosette(256,256,117,16);rosette(256,256,66,8,true)
      // Repeated raised panels for the bronze lift doors.
      rect(0,512,512,256,'#705333')
      for(let j=0;j<8;j++){
         const x=j%4*128,y=512+floor(j/4)*128
         rim(x+6,y+6,116,116,5,'#c99251')
         rim(x+13,y+13,102,102,2,'#e1b579')
         rosette(x+64,y+64,49,11,true)
      }
      const labels=['NEW YORK LIFE','51 MADISON AVENUE','SUBWAY ENTRANCE','PARK AVENUE SOUTH','26TH STREET','27TH STREET',
         'MADISON AVENUE','ELEVATORS','INFORMATION','VISITORS','OFFICES','BOARDROOM','25','1','LOBBY','MEETING ROOMS']
      g.textAlign='center';g.textBaseline='middle'
      labels.forEach((v,i)=>{
         const x=512+(i%2)*256,y=floor(i/2)*64
         rect(x,y,256,64,i===2?'#1d291e':'#372f22')
         rim(x+4,y+4,248,56,1,'#b99153')
         g.fillStyle=i===2?'#fff5d7':'#f5d693';g.font='bold 27px Georgia'
         g.fillText(v,x+128,y+33,234)
      })
      // Warm-veined grille and oculus, also used on the street canopy.
      rect(512,512,512,256,dark)
      for(let j=0;j<2;j++){
         const x=j*256+640
         for(let [r,c] of [[118,red],[109,'#e7b568'],[104,'#5f361d'],[89,'#8e572b']]){
            g.beginPath();g.arc(x,640,r,0,Tau);g.fillStyle=c;g.fill()
         }
         rosette(x,640,81,17,true)
      }
   })
   map.name='51 Madison · gilded coffer and bronze work'
   sheet.set(k.shared,map)
   return map
}
function material(k,outside){
   const {T}=k,map=atlas(k)
   const m=outside?new T.MeshStandardMaterial({roughness:.79,metalness:.064}):
      new T.MeshBasicMaterial({toneMapped:false,fog:false})
   m.name=outside?'New York Life · Indiana limestone':'51 Madison · travertine hall'
   if(!outside)m.userData.noShadow=true
   const inv=new T.Matrix4().makeRotationY(A).setPosition(X,outside?plinth:level,Z).invert()
   m.customProgramCacheKey=()=>outside?'51-stone-1':'51-vault-1'
   m.onBeforeCompile=g=>{
      g.uniforms.nylRoom={value:inv}
      g.uniforms.nylPaint={value:map}
      const common=`
         varying vec3 nyX,nyN;
         varying vec2 nyT,nyUV;
         varying float nyPhase;
         uniform mat4 nylRoom;
         uniform sampler2D nylPaint;
      `
      g.vertexShader=common+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 nM=nylRoom*modelMatrix*instanceMatrix;
         mat3 nR=mat3(nM);
         vec3 nL=max(vec3(.0000001),vec3(dot(nR[0],nR[0]),dot(nR[1],nR[1]),dot(nR[2],nR[2])));
         nyX=(nM*vec4(position,1.)).xyz;
         nyN=normalize(nR*(normal/nL));
         nyUV=uv;nyT=kwItem;
         nyPhase=fract(dot(nM[3].xyz,vec3(.481,.207,.319)));
         if(kwItem.x==11.){
            bool avenue=abs(nyX.x)>48.;
            float signW=avenue?sign(nyX.x):sign(nyX.z);
            float side=kwItem.y;
            vec2 pivot=avenue?vec2(signW*58.283,-signW*side*1.126):
                  vec2(sign(nyX.x)*19.86473684+side*signW*1.126,signW*25.818);
            vec3 vEye=(nylRoom*vec4(cameraPosition,1.)).xyz;
            vec2 d=vEye.xz-pivot;
            float dist=avenue?abs(d.x):abs(d.y);
            float across=avenue?abs(vEye.z):abs(vEye.x-sign(nyX.x)*19.86473684);
            float a=side*1.509*(1.-smoothstep(1.68,4.881,dist))*(1.-smoothstep(1.4,3.11,across))*(1.-smoothstep(2.9,4.15,vEye.y));
            mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
            nyX.xz=pivot+turn*(nyX.xz-pivot);
            nyN.xz=turn*nyN.xz;
            transformed=transpose(nR)*(nyX-nM[3].xyz)/nL;
         }
      `)
      g.fragmentShader=common+`
         float nSalt(vec2 v){
            vec3 h=fract(v.xyx*vec3(.1367,.1658,.1871));
            h+=dot(h,h.yzx+32.67);
            return fract((h.x+h.y)*h.z);
         }
         float nClay(vec2 s){
            vec2 x=floor(s),f=fract(s);f=f*f*(3.-2.*f);
            return mix(mix(nSalt(x),nSalt(x+vec2(1.,0.)),f.x),
               mix(nSalt(x+vec2(0.,1.)),nSalt(x+vec2(1.,1.)),f.x),f.y);
         }
      `+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 nlFx=vec3(0.);{
         vec3 eyeN=(nylRoom*vec4(cameraPosition,1.)).xyz;
         vec3 n=normalize(nyN),x=nyX,v=normalize(eyeN-x),r=reflect(-v,n);
         vec3 c=diffuseColor.rgb;
         float t=floor(nyT.x+.5),tag=floor(nyT.y+.5);
         float g=nSalt(floor(nyUV*211.+nyPhase*78.2));
         float a=pow(max(0.,1.-abs(dot(n,v))),4.);
         vec2 p=abs(n.y)>.62?x.xz:vec2(x.x+x.z,x.y);
         float clearcoatN=.011;
         float spark=pow(max(0.,dot(r,normalize(vec3(-.33,.96,.26)))),24.);
         if(t==0.){
            c*=.856+.092*nyPhase+.067*g;
         }else if(t==1.||t==9.){
            vec2 b=p*vec2(.76,1.68);
            b.x+=.471*mod(floor(b.y),2.);
            vec2 d=min(fract(b),1.-fract(b));
            float seam=.791+.209*smoothstep(.0,.006,min(d.x,d.y*.49));
            float vein=nClay(p*vec2(1.31,13.46));
            float pore=nClay(p*vec2(22.8,176.5));
            c*=seam*(.736+.161*vein+.116*pore+.074*g+.097*nSalt(floor(b)));
            c*=1.-.24*smoothstep(.839,1.,pore);
            clearcoatN=t==9.?.232:.017;
         }else if(t==2.||t==11.){
            c*=.673+.217*sin(8.4*r.y)+.541*abs(r.y)+.122*g;
            clearcoatN=.426;
         }else if(t==3.){
            float gradient=.14+.803*smoothstep(-.2,.619,r.y);
            float street=.341+.197*nSalt(floor(r.xz*23.));
            float line=step(.471,r.y+.83*street);
            c=mix(vec3(.091,.071,.042)*street,vec3(.254,.379,.501),gradient*line)+c*.163;
            clearcoatN=.298;
         }else if(t==4.){
            float stripe=sin(241.*p.x+4.1*sin(28.*p.x+1.127*sin(p.y)));
            c*=.849+.116*stripe+.102*g;
            clearcoatN=.121;
         }else if(t==6.){
            vec2 uv=vec2(515.+mod(tag,2.)*256.+250.*nyUV.x,768.-floor(tag/2.)*64.-62.+60.*nyUV.y);
            c=texture2D(nylPaint,uv/vec2(1024.,768.)).rgb;
            clearcoatN=.068;
         }else if(t==7.){
            c=texture2D(nylPaint,vec2(.003+.492*nyUV.y,.004+.326*nyUV.x)).rgb;
            clearcoatN=.344;
         }else if(t==8.){
            vec2 u=fract(nyUV*vec2(3.,2.));
            c=texture2D(nylPaint,vec2(.003+.493*u.x,.338+.658*u.y)).rgb;
         }else if(t==10.){
            c*=.867+.157*g+.182*a;
         }else if(t==12.){
            vec2 u=fract(nyUV*vec2(2.,3.));
            c=texture2D(nylPaint,vec2(.502+.244*u.x,.003+.319*u.y)).rgb;
         }else if(t==13.){
            vec2 u=fract(x.xz*.946);
            float l=min(min(u.x,1.-u.x),min(u.y,1.-u.y));
            c*=.814+.155*smoothstep(.001,.006,l)+.061*g;
            clearcoatN=.262;
         }
         diffuseColor.rgb=c;
         vec3 specN=vec3(.073,.061,.04)+vec3(.66,.535,.344)*(spark+.58*a);
         ${outside?`
            nlFx=specN*clearcoatN*.56;
            if(t==5.)nlFx=c*.72;
         `:`
            bool high=x.y>67.;
            float z=abs(x.z),y=high?x.y-97.228:x.y;
            float axisN=mod(x.x+3.31079,6.62157894)-3.31079;
            float deep=abs(x.x)-46.77;
            float doorsN=1.-smoothstep(0.,5.,abs(abs(x.x)-19.865));
            float sides=smoothstep(3.601,5.14,z);
            float gateLight=max(smoothstep(-.67,18.,deep),doorsN*smoothstep(17.,31.,z));
            float along=mod(x.x+6.62157894,13.24315788)-6.62157894;
            float centerGlow=exp(-.312*length(vec2(along,z)));
            float bayD=3.31079-abs(axisN);
            float byPost=length(max(vec2(0.),vec2(bayD-.891,abs(z-4.266)-.683)));
            float deskD=min(abs(x.x)-3.278,abs(abs(x.x)-39.729)-2.35);
            float byDesk=length(max(vec2(0.),vec2(deskD,abs(z-2.81)-.39)));
            float byRail=length(max(vec2(0.),vec2(abs(abs(axisN)-1.422)-.168,abs(z-5.693)-.627)));
            float occlusionN=1.-smoothstep(.0,.506,min(min(byPost,byRail),byDesk));
            float contact=smoothstep(.0,.683,min(abs(z-3.944)+2.*max(0.,2.367-abs(axisN)),abs(z-8.922)));
            float guide=.819+.132*nyPhase;
            float face=.857+.139*n.y-.143*n.x+.062*n.z;
            vec3 field=vec3(1.,.724,.433)*(.451+.719*centerGlow+.138*(1.-sides))*guide;
            field+=vec3(.148,.078,.009)*exp(-.89*abs(y-5.432))*centerGlow;
            field*=.813+.187*smoothstep(.075,.978,min(byPost,abs(z-8.893)));
            field+=vec3(.831,.907,1.02)*(.132+.65*gateLight);
            field*=.89+.11*contact;
            if(high){
               float windows=max(smoothstep(4.,16.,x.z),1.-smoothstep(-46.,-36.,x.x));
               field=vec3(.94,.726,.483)*.573+vec3(.731,.81,.91)*(.344+.562*windows);
               float frame=abs(mod(x.x+42.438,3.276)-1.638);
               float lightPatch=(1.-smoothstep(1.036,1.169,frame))*(1.-smoothstep(.339,.568,abs(z-12.942)));
               field+=vec3(.472,.392,.297)*lightPatch;
               float tableN=length(max(vec2(0.),vec2(abs(x.x+36.362)-4.924,abs(x.z-7.711)-1.026)));
               float chairN=length(max(vec2(0.),vec2(abs(mod(x.x+37.099,1.354)-.677)-.234,abs(abs(x.z-7.711)-1.629)-.24)));
               occlusionN=(1.-smoothstep(.0,.69,min(tableN,chairN)))*(1.-smoothstep(4.263,5.118,abs(x.x+36.362)));
            }
            if(t==13.||t==9.){
               float projected=sin(r.x*62.)*.5+.5;
               float stripe=pow(max(0.,1.-abs(r.z*6.)),4.);
               vec2 uvN=x.xz+r.xz*(5.2/max(r.y,.06));
               float stripN=mod(uvN.x+6.6215,13.243)-6.6215;
               float pendant=exp(-1.849*length(vec2(stripN*.531,uvN.y)));
               float stretch=exp(-.266*abs(uvN.y));
               c+=vec3(.789,.669,.476)*(.433*pendant+.084*stretch+.067*projected*stripe);
               c+=vec3(.493,.536,.74)*.271*stripe;
            }
            if(!high&&t==13.&&abs(r.z)>.04&&z<3.533){
               float dist=(sign(r.z)*3.998-x.z)/r.z;
               float u=mod(x.x+r.x*dist+3.31079,6.62157894)-3.31079;
               float h=r.y*dist;
               float e=length(vec2(u,max(0.,h-5.338)));
               float gap=(1.-smoothstep(2.17,2.683,e))*(1.-smoothstep(7.418,8.724,h));
               c*=.842+.185*(1.-gap);
               c+=vec3(.157,.128,.074)*(1.-gap);
            }
            float groundN=1.-.673*occlusionN*(1.-smoothstep(.044,.389,y));
            nlFx=(c*field*face+specN*clearcoatN)*(.826+.174*smoothstep(.041,.446,y))*groundN;
            if(t==5.)nlFx=c*(1.29+.332*g);
            if(t==6.)nlFx+=c*.214;
         `}
         }
      `).replace('#include <opaque_fragment>',`
         outgoingLight${outside?'+=':'='}nlFx;
         #include <opaque_fragment>
      `)
   }
   if(!outside)k.inMotion?.(m,'nyT.x==11.')
   return m
}

function shape(form,T,near){
   if(form==='board'){
      // A single five-sided slab continues under the diagonal sash.
      const loop=[[-45.126,.036],[-45.126,12.243],[-42.462,14.902],[-23.403,14.902],[-23.403,.036]]
      const xyz=[],uv=[],ix=[]
      for(let j=0;j<2;j++)for(let [x,z] of loop){
         xyz.push(x,.5-j,z);uv.push((x+45.126)/21.723,z/14.902)
      }
      for(let i=1;i<4;i++)ix.push(0,i,i+1,5,6+i,5+i)
      for(let i=0;i<5;i++){
         const m=(i+1)%5
         ix.push(i,i+5,m,m,i+5,m+5)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ix);g.computeVertexNormals()
      return g
   }
   if(form==='spandrel'||form==='fan'||form==='vault'){
      const n=near?22:12,g=new T.BufferGeometry(),idx=[],points=[],uv=[]
      function quad(a,b,c,d){
         const o=points.length/3
         for(let p of [a,b,c,d]){points.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}
         idx.push(o,o+1,o+2,o,o+2,o+3)
      }
      for(let i=0;i<n;i++){
         const u=i/n,v=(i+1)/n,x=.5*cos(PI*u),a=.5*sin(PI*u),z=.5*cos(PI*v),b=.5*sin(PI*v)
         if(form==='spandrel'){
            quad([x,a,.5,u,a],[x,.5,.5,u,1],[z,.5,.5,v,1],[z,b,.5,v,b])
            quad([x,a,.5,u,0],[z,b,.5,v,0],[z,b,-.5,v,1],[x,a,-.5,u,1])
         }else if(form==='vault')quad([x,a,.5,u,0],[z,b,.5,v,0],[z,b,-.5,v,1],[x,a,-.5,u,1])
         else quad([x,0,0,u,0],[x,a,0,u,a],[z,b,0,v,b],[z,0,0,v,0])
      }
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(idx);g.computeVertexNormals()
      if(form==='fan')g.setIndex(idx.concat(idx.slice().reverse()))
      return g
   }
   if(form==='mould')return new T.TorusGeometry(.481,.019,4,near?16:11,PI)
   if(form==='round')return new T.TorusGeometry(.435,.065,4,near?10:7)
   if(form==='foil'){
      const g=new T.OctahedronGeometry(.5,0)
      g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
      return g
   }
   if(form==='shade')return new T.CylinderGeometry(.41,.5,1,near?10:6)
   if(form==='soft'){
      const n=near?4:3,g=new T.BoxGeometry(1,1,1,n,n,n)
      const p=g.attributes.position,a=new T.Vector3(),b=new T.Vector3()
      for(let j=0;j<p.count;j++){
         a.fromBufferAttribute(p,j);b.copy(a).clampScalar(-.273,.273)
         a.sub(b).setLength(.227).add(b);p.setXYZ(j,a.x,a.y,a.z)
      }
      g.computeVertexNormals()
      return g
   }
   return null
}
function kit(k,shell,low){
   const m=material(k,shell)
   const phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const make=(id,name)=>window.CityKoreaWay.fixtures(k,{id,name,geometry:shape},m)
   const p=make(shell?637:638,shell?'New York Life · Gothic base':'New York Life · public rooms')
   p.phase=phase;p.fine=!k.eco&&!low;p.low=low
   function kitTools(q){
      q.sign=(i,x,y,z,w,h,a=0)=>q.item('box',x,y,z,w,h,.057,cream,print,i,a)
      q.round=(x,y,z,w,h,c,a=0)=>q.item('round',x,y,z,w,h,w,c,metal,-1,a)
      q.arc=(x,y,z,w,h,d,c,t=plain,a=0)=>q.item('mould',x,y,z,w,h,d,c,t,-1,a)
      q.cushion=(x,y,z,w,h,d,c,t=velvet,a=0)=>q.item('soft',x,y,z,w,h,d,c,t,-1,a)
   }
   kitTools(p)
   if(!shell){
      p.office=make(639,'New York Life · floor 25')
      kitTools(p.office)
      const m=new k.T.MeshBasicMaterial({color:0xa0babf,transparent:true,depthWrite:false,side:k.T.DoubleSide,opacity:.098})
      m.name='Madison · 25th floor glazing';m.userData.noShadow=true
      p.glass=m
   }
   p.finish=()=>{phase(p.deliver);if(p.office)phase(p.office.deliver)}
   return p
}
// Full-height commuter doors in the recessed loggias. The pivot is
// bound to the break in the walk wall. Both door leaves open inward.
function gates(q,w,y,h,letter){
   const {box:B,pill:P,rod:R,item:I}=q
   B(0,y+h-.194,-.105,2*w,.402,.303,bronze,metal)
   B(0,y+3.279,-.138,2*w,.392,.301,bronze,metal)
   B(0,y+(h+3.367)*.5,-.159,2*w,h-3.368,.112,night,windowPane)
   q.sign(letter,0,y+3.343,.072,min(2*w-.231,3.105),.411)
   for(let i=-4;i<=4;i++)B(i*w*.223,y+(h+3.402)*.5,-.036,.058,h-3.537,.121,brass,metal)
   for(let j=0;j<2;j++)B(0,y+3.646+j*.731,.026,2*w,.058,.134,bronze,metal)
   for(let t of S){
      const outer=(w-1.145),u=t*(1.145+outer*.5)
      B(u,y+1.532,-.164,outer,3.179,.216,night,windowPane)
      B(u,y+.28,-.058,outer-.054,.551,.247,bronze,metal)
      B(u,y+2.912,-.047,outer,.282,.271,bronze,metal)
      B(1.179*t,y+1.536,.003,.143,3.177,.311,brass,metal)
      B((w-.046)*t,y+1.531,.009,.107,3.077,.285,bronze,metal)
      B(u,y+1.152,-.012,outer,.063,.192,brass,metal)
      const door=(a,b,c,d,e,f,color)=>I('box',t*a,y+b,c,d,e,f,color,rocker,t)
      door(.564,.277,-.006,1.096,.561,.091,bronze)
      door(.564,1.56,-.014,.941,2.103,.043,0x314140)
      door(.564,2.817,-.018,1.106,.559,.096,bronze)
      for(let x of [.055,1.062])door(x,1.527,0,.099,2.165,.153,brass)
      for(let j of [.544,1.143,2.556])door(.559,j,.014,1.036,.048,.124,brass)
      for(let l of S)door(.171,1.234,l*.134,.052,.637,.052,gold)
   }
}
function lantern(p,y,x,z,h,rod,scale=1){
   const {pill:P,box:B}=p,w=.658*scale
   P(x,(y+h*.5+rod)*.5,z,.044,rod-y-h*.5,.044,iron,metal)
   P(x,y,z,w,h,w,0xffe7b0,lamp)
   for(let t of S){
      P(x,y+h*.492*t,z,w*1.118,.123,w*1.118,bronze,metal)
      P(x,y+h*.362*t,z,w*1.042,.041,w*1.042,brass,metal)
      P(x,y+t*(h*.47+.117),z,w*.752,.119,w*.752,bronze,metal)
   }
   for(let j=0;j<8;j++){
      const a=j*PI*.25
      B(x+w*.479*cos(a),y,z+w*.479*sin(a),.035,h+.122,.037,bronze,metal,a)
   }
   P(x,y-h*.5-.179,z,w*.36,.184,w*.36,gold,metal)
}

// The original city survey owns all occupied upper floors. Lift its
// ground envelope and cut the south and west lights of the boardroom.
function prepare(k,b){
   const mesh=k.parent.children.find(m=>m.name==='Uptown elevations')
   if(!mesh)return
   const {position:P,uv:U,profile:F,style:Q}=mesh.geometry.attributes
   for(let j=0;j<P.count;j+=4){
      if(Q.getX(j)!==id%65536)continue
      const a=P.getY(j),h=P.getY(j+2),x=(P.getX(j)+P.getX(j+1))*.5-X,z=(P.getZ(j)+P.getZ(j+1))*.5-Z
      const u=C*x-D*z,v=C*z+D*x
      let lo=a,hi=h
      if(a<b.base+1.5)lo=b.base+16.992
      if(abs(h-b.base-crown)<.043&&u< -22.807&&v> -8.)hi=board-.056
      const w=F.getY(j),rise=hi-lo,n=max(1,round(rise/3.851))
      for(let i=0;i<4;i++){
         const q=j+i
         if(i<2&&a!==lo)P.setY(q,lo)
         if(i>=2&&h!==hi)P.setY(q,hi)
         U.setXY(q,i===1||i===2?w:0,i<2?0:rise)
         F.setXYZW(q,4,w,rise,n+1)
         Q.setXYZW(q,id%65536,22,2,0)
      }
   }
}
// The projecting eaves, inset sash, ogee labels and reliefs are tiered.
// The lower loggias are always open at both street levels of detail.
function envelope(k,b,lod){
   if(lod===2)return
   prepare(k,b)
   const low=lod>0
   k.group(X,b.base,Z,A,()=>{
      const p=kit(k,true,low),{phase,G,box:B,pill:P,rod:R,item:I,fine}=p
      const ice=0xdfd6c4
      function crest(x,y,z,w){
         B(x,y,z,w,.205,.372,stone,wall)
         for(let t of S){
            B(x+t*w*.273,y+.211,z+.073,w*.6,.171,.352,pale,wall,0,0,-t*.274)
            if(!low)I('foil',x+t*w*.427,y+.152,z+.263,.296,.452,.373,putty,plain)
         }
         if(!low)I('foil',x,y+.478,z+.223,.426,.657,.317,ice)
      }
      function jamb(x,y,w,h,c){
         const r=w<1.2?w-.012:w+.053,offset=w>1.36?.023:w>.96?.011:0
         B(x,y+h*.5+offset,-.384,w+.016,h,1.021,c,wall)
         B(x,.087+offset,-.236,r,2.293,.881,slate,wall)
         B(x,1.147+offset,-.283,r,.211,1.047,pale,wall)
         if(!low){
            for(let j=0;j<2;j++)B(x,y+1.632+j*.088,.073,w-.031,.034,.257,white)
            for(let t of S)B(x+t*(w*.5-.173),3.341,.079,.118,4.431,.16,white,wall)
         }
      }
      function arch(x,w,h,top,c,deep=.868){
         const r=w*.5
         I('spandrel',x,h,-deep*.5,w,w,deep,c,wall)
         const d=top-h-r
         if(d>.003)B(x,h+r+d*.5,-.363,w,d,.727,c,wall)
         p.arc(x,h,.037,w+.175,w+.175,4.611,pale,wall)
         if(!low){
            p.arc(x,h,.134,w+.438,w+.438,2.961,trim,wall)
            p.arc(x,h,.161,w+.657,w+.657,2.317,white,wall)
         }
      }
      function shop(w,e,i,j){
         const h=5.442,r=w*.5,north=i===2,park=i===1
         const dock=north&&abs(j)<=2&&j!==0
         const flap=park&&j>=3||north&&j<=-7
         arch(0,w,h,8.107,ice)
         B(0,2.174,-.523,w+.035,6.582,.161,0x354149,windowPane)
         I('fan',0,h,-.49,w,w,.01,0x5a686b,windowPane)
         B(0,-.141,-.233,w,1.725,.622,slate,wall)
         B(0,4.086,-.159,w,.396,.679,bronze,metal)
         B(0,4.318,-.192,w,.052,.723,brass,metal)
         B(0,h,-.377,w,.063,.143,bronze,metal)
         if(!low){
            for(let j=-4;j<=4;j++){
               const x=j*w/9,q=sqrt(max(0,r*r-x*x))
               B(x,h+.499*q-.034,-.367,.048,q+.037,.118,bronze,metal)
               B(x,(4.318+h)*.5,-.366,.049,1.114,.118,bronze,metal)
            }
            for(let j=1;j<3;j++){
               const d=r*j/3
               B(0,h+d,-.356,2*sqrt(r*r-d*d),.048,.129,bronze,metal)
            }
         }
         if(dock){
            B(0,2.042,-.292,w-.026,4.114,.271,0x535552,plain)
            B(0,.126,-.177,w-.061,.291,.268,iron,metal)
            if(!low)for(let n=0;n<17;n++)B(0,.39+n*.216,-.112,w,.026,.162,slate,metal)
            return
         }
         for(let t of S){
            B(w*.168*t,2.13,-.323,.077,3.532,.217,brass,metal)
            B(t*(r-.047),2.803,-.199,.142,5.671,.297,bronze,metal)
         }
         if(flap){
            B(0,3.234,.445,w-.24,.241,1.673,0x4b3931,plain,0,.438)
            B(0,2.788,1.189,w-.241,.357,.086,0x382a24,plain)
         }
         if(low)return
         B(0,.784,-.191,w,.114,.336,bronze,metal)
         if((j+9)%3===0){
            for(let t of S){
              B(t*.544,1.784,-.133,.982,2.842,.104,mist,windowPane)
              B(t*.047,1.346,.046,.067,.811,.087,brass,metal)
            }
            B(0,3.206,-.06,2.187,.088,.163,bronze,metal)
         }
         if(e&&abs(j)===4){
            p.sign(0,0,4.086,.219,3.042,.486)
            B(0,2.117,-.349,w-.373,.048,.241,brass,metal)
         }
      }
      function balcony(){
         for(let [z,y,w,h,d,c] of [[.182,10.689,8.637,.336,.824,stone],[.679,10.943,8.947,.393,1.662,pale],
             [1.126,11.208,9.329,.224,1.254,trim],[1.44,12.316,9.343,.179,.694,white]])
            B(0,y,z,w,h,d,c,wall)
         for(let j=-4;j<=4;j++){
            const x=j*.981
            B(x,10.429,.523,.523,.82,.921,pale,wall,0,-.341)
            B(x,11.796,1.487,.211,1.011,.323,pale,wall)
            if(low)continue
            I('foil',x,10.723,1.273,.612,.479,.711,white)
            if(j<4)p.round(x+.49,11.774,1.481,.734,.774,white)
         }
      }
      function avenue(){
         const w=8.03,h=6.192,r=w*.5,top=10.488
         arch(0,w,h,top,ice,1.172)
         B(0,14.212,-.376,w,7.454,.751,ice,wall)
         for(let t of S){
            jamb(t*4.788,-1.194,1.562,11.678,ice)
            const u=t*J,d=3.536
            arch(u,d,3.682,8.107,white,.799)
            jamb(t*9.142,-1.186,1.498,9.293,ice)
            crest(u,5.293,.093,d+.083)
            B(t*4.716,5.934,.172,1.465,.566,.672,pale,wall)
            I('foil',t*4.663,5.722,.471,.851,.958,.711,trim)
            for(let x of [t*4.687,t*9.152]){
               B(x,3.483,.336,.393,.937,.533,bronze,metal)
               B(x,3.494,.571,.298,.714,.366,0xffe3b3,lamp)
               if(!low)for(let q of S)B(x+q*.139,3.481,.743,.038,.82,.044,aged,metal)
            }
            p.sign(0,t*4.629,1.696,.278,1.101,.537)
            if(low)continue
            for(let j=0;j<5;j++){
               B(t*(4.124+j*.081),3.51,.147,.073,5.371,.222,j%2?white:trim,wall)
               B(u+t*(1.697-j*.052),2.116,.119,.038,3.135,.166,trim,wall)
            }
            // The ceremonial gates fold back into each reveal.
            for(let j=0;j<6;j++)B(t*3.95,2.389,-.177-j*.167,.093,4.793,.05,aged,metal)
            for(let j=0;j<3;j++)B(t*3.941,.326+j*1.782,-.642,.129,.103,1.175,bronze,metal)
         }
         if(!low)for(let j=0;j<27;j++){
            const t=(j+.5)*PI/27
            I('foil',4.238*cos(t),h+4.238*sin(t),.221,.342,.298,.373,j%2?white:trim,wall,-1,0,0,t)
         }
         balcony()
      }
      function sideGate(w){
         arch(0,w,5.454,8.107,pale)
         I('fan',0,5.454,-.143,w,w,.081,bronze,foyer)
         B(0,4.703,-.086,w,1.453,.25,iron,metal)
         B(0,4.268,.013,w,.174,.437,brass,metal)
         p.sign(0,0,4.811,.091,2.65,.504)
         for(let t of S){
            const x=t*(w*.5-.124)
            B(x,2.147,-.096,.284,4.291,.654,bronze,metal)
            B(x,3.794,.094,.427,.322,.751,brass,metal)
            B(x+t*.702,2.931,.252,.338,.588,.472,0xffd493,lamp)
            if(low)continue
            for(let j=0;j<6;j++)B(x-t*.229,2.098,-.19-j*.151,.146,4.194,.061,bronze,metal)
         }
      }
      function upper(w,u,i,j){
         const hall=i%2===1&&j===0
         const count=hall?3:2
         const n=w/count
         if(!hall)B(0,i%2?13.041:13.024,-.312,w,9.962,.758,ice,wall)
         for(let a=0;a<count;a++){
            const x=(a+.5-count*.5)*n,v=n*.655
            for(let r=hall?1:0;r<=2;r++){
               const y=9.8+r*3.118
               B(x,y,.123,v,2.327,.081,mist,windowPane)
               if(!low){
                  B(x,y+.167,.206,v,.065,.137,aged,metal)
                  B(x,y,.214,.044,2.324,.117,bronze,metal)
                  for(let t of S)B(x+t*v*.54,y,.21,.137,2.565,.337,pale,wall)
                  if(r<2){
                     B(x,y+1.556,.164,v+.075,.693,.152,trim,wall)
                     for(let b of [-1,0,1])I('foil',x+b*v*.291,y+1.541,.229,.425,.467,.267,pale,wall)
                  }
               }
            }
            if(!low)crest(x,17.161,.132,v+.319)
         }
         for(let y of [8.261,17.778])if(!hall||y>15)B(0,y,.216,w-.038,.284,.591,trim,wall)
      }
      function front(i,start,stop){
         const e=i%2===1,n=e?4:9,u=e?J:L,d=e?W:ZB
         G(0,0,0,i*H,()=>{
            for(let j=start;j<=stop;j++)G(u*j,0,d,0,()=>{
               const gate=e?abs(j)<=1:abs(j)===3
               const pier=e?2.043:1.914,w=u-pier
               if(!e||!gate){
                  for(let t of S)jamb(t*(w*.5+pier*.25),-1.224,pier*.5-.016,9.33,ice)
                  if(!gate)shop(w,e,i,j)
                  else sideGate(w)
               }else if(!j)avenue()
               if(e&&!j)upper(u*1.422,0,i,j)
               else if(e&&abs(j)===1)G(.711*Math.sign(j),0,0,0,()=>upper(u-1.422,0,i,j))
               else upper(u,0,i,j)
            })
         })
      }
      for(let i=0;i<4;i++){
         const n=i%2?4:9
         for(let j=-n;j<=n;j+=5)phase(function streetBays(){front(i,j,min(j+4,n))})
      }
      towers(p,b)
      p.finish()
   })
}

function towers(p,b){
   const {phase,G,box:B,pill:P,rod:R,item:I,fine,low}=p
   function parapet(x,y,z,w,h,depth){
      B(x,y-.19,z,w,.417,depth,trim,wall)
      B(x,y+.57,z,w,.114,depth+.147,white,wall)
      const n=round(w/(low?4.831:2.551)),u=w/n
      for(let j=0;j<n;j++){
         const a=x+(j+.5-n*.5)*u
         B(a,y+.184,z,.303,.761,.287,pale,wall)
         if(!low&&j%2===0){
            B(a,y-.683,z+.071,.256,.608,.937,trim,wall,0,-.317)
            I('foil',a,y-.496,z+.58,.467,.371,.625,0x8a8173,wall)
         }
         if(!low)p.arc(a+.5*u,y+.048,z,u-.236,.977,3.377,pale,wall)
      }
   }
   function face(w,z,y,h,n,peak,loft=false){
      let u=w/n
      for(let j=0;j<=n;j++){
         const x=(j-.5*n)*u,cap=peak?.593:.121
         B(x,(y+h)*.5,z+.166,.652,h-y,.697,pale,wall)
         B(x,(y+h)*.5,z+.445,.281,h-y+cap,.314,white,wall)
         if(!low){
            for(let t of S)B(x+.328*t,(h+y)*.5,z+.329,.108,h-y-.079,.237,trim,wall)
            B(x,h-.566,z+.355,.971,1.301,.743,stone,wall)
         }
         if(j===n)continue
         if(peak){
            B(x+u*.5,h-3.108,z+.243,u-.691,.311,.618,trim,wall)
            if(!low){
               const v=u-.857
               p.arc(x+u*.5,h-v*.481-.369,z+.399,v,v,5.481,white,wall)
               for(let s of S)B(x+u*.5+s*v*.25,h-1.506,z+.202,.211,2.738,.277,trim,wall)
            }
         }
         if(!low&&loft)B(x+u*.5,(h+y)*.5,z+.239,.298,h-y,.481,white,wall)
      }
      B(0,h-.32,z+.182,w+.688,.621,.588,pale,wall)
      if(peak)parapet(0,h,z+.222,w+.373,.806,.527)
   }
   for(let i=0;i<4;i++)phase(function pairedPiers(){
      G(0,0,0,i*H,()=>{
         const side=i%2,w=side?50.67:116.764,z=side?61.52:28.305,n=side?7:17
         face(w,z,18.08,48.1,n,false)
         B(0,43.819,z+.197,w+.608,.258,.934,pale,wall)
         face(w-4.603,z-1.713,48.09,54.76,n,true)
         if(!low)for(let t of S){
            const x=t*(w*.5-1.114)
            R(x,54.841,z-.543,x,62.036,z-.543,.052,0xb4aa95,metal)
            I('foil',x,62.079,z-.543,.266,.403,.266,brass,metal)
         }
         if(side){
            face(23.792,wing,54.763,i===3?97.241:crown-.016,5,i!==3,true)
            if(i===3)parapet(0,crown-.019,wing+.188,23.909,.765,.624)
         }
         else{
            face(35.663,22.301,54.761,crown-.022,5,false,true)
            for(let t of S)G(t*32.611,0,0,0,()=>{
               const pane=i===0&&t<0
               face(18.684,recess,54.785,pane?97.253:crown-.039,4,!pane)
               if(pane)parapet(0,crown-.037,recess+.142,19.987,.742,.624)
            })
         }
         face(side?31.246:33.561,side?22.045:20.858,101.334,124.248,5,false)
         face(side?26.588:29.297,side?20.165:18.835,124.282,143.105,5,true,true)
         face(17.013,16.88,143.122,154.084,3,true,true)
      })
   })
   phase(function pinnacles(){
      // Eight-sided pyramid and ceramic tile course lines are shared
      // with the survey. Four gilded corner pinnacles frame the base.
      for(let s of S)for(let t of S){
         const x=s*12.687,z=t*12.687
         P(x,153.869,z,3.707,3.594,3.707,pale,wall)
         P(x,155.241,z,3.796,.424,3.796,trim,wall)
         P(x,155.913,z,3.213,1.184,3.213,bronze,metal)
         I('shade',x,157.313,z,3.418,1.938,3.418,gold,metal)
         I('foil',x,158.664,z,1.773,2.908,1.773,gold,metal)
         P(x,160.594,z,.124,1.818,.124,brass,metal)
         if(!low)for(let j=0;j<8;j++)P(x+1.658*sin(j*H*.5),155.981,z+1.658*cos(j*H*.5),.266,1.611,.266,white,wall)
      }
      for(let j=0;j<8;j++){
         const a=j*PI*.25
         G(0,0,0,a,()=>{
            B(0,183.504,1.783,1.252,1.259,.139,bronze,metal)
            for(let t of S)B(t*.62,184.193,1.672,.121,2.192,.182,gold,metal)
            p.arc(0,184.066,1.763,1.162,1.423,2.232,gold,metal)
            B(0,185.21,1.146,1.24,.231,.607,brass,metal)
         })
      }
      P(0,185.279,0,2.77,.331,2.77,gold,metal)
      I('foil',0,188.019,0,.478,.886,.478,gold,metal)
   })
}

// The west and east sidewalks end short of the actual surveyed stone
// face. Draw the missing skirt, every threshold and all their slopes
// from the same height function used for first-person travel.
function skirt(k){
   const {T}=k,idx=[],xyz=[],rgb=[],tone=new T.Color()
   function patch(x,z,u,v,c){
      tone.set(c)
      const i=xyz.length/3
      for(const [a,b] of [[x,z],[x,v],[u,v],[u,z]]){
         xyz.push(a,approach(a,b)-level-.002,b)
         rgb.push(tone.r,tone.g,tone.b)
      }
      idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   function slab(x,z,u,v,cols,rows,interior=false){
      for(let j=0;j<cols;j++)for(let r=0;r<rows;r++){
         const a=x+(u-x)*(j/cols),b=z+(v-z)*(r/rows)
         const edge=interior?(j===0||j===cols-1||r===0||r===rows-1):false
         patch(a,b,a+(u-x)/cols,b+(v-z)/rows,edge?0x897966:interior?(j+r)%2?0xbca98b:0xc9b89d:(j+r)%2?0xb4aca1:0xbab2a5)
      }
   }
   slab(-W-2.345,-ZB-.179,-W,ZB+1.141,2,47)
   slab(W,-ZB-.179,W+2.164,ZB+1.141,2,47)
   slab(-W,ZB,W,ZB+1.141,91,1)
   slab(-W,-ZB-.179,W,-ZB,93,1)
   slab(-W,-9.149,-end,9.149,7,21,true)
   slab(end,-9.149,W,9.149,7,21,true)
   for(let s of S){
      slab(axis*s-2.651,short,axis*s+2.651,ZB,9,7,true)
      slab(axis*s-2.651,-ZB,axis*s+2.651,-short,9,7,true)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,k.pigments);g.dispose()
}
function arcade(p){
   const {k,box:B,phase,G,rod:R,item:I,pill:P,low,fine}=p
   phase(function aprons(){
      skirt(k)
      B(0,-.113,0,end*2,.226,18.553,0xd8c4ab,mosaic)
      for(let t of S){
         B(0,.004,t*3.567,2*end,.012,.048,putty,marble)
         B(0,.003,t*3.386,2*end,.009,.109,bronze,metal)
         B(0,.004,t*1.976,2*end,.013,.042,pale,marble)
         B(0,8.941,t*6.561,2*end,.28,5.813,white,wall)
         B(0,8.545,t*4.107,2*end,.243,.846,copper,metal)
         B(0,8.723,t*4.062,2*end,.134,.813,trim,wall)
         B(0,8.388,t*3.991,2*end,.135,.553,bronze,metal)
      }
   })
   function bay(j){
      const x=j*L,d=L*.5,w=4.981
      I('vault',x,7.743,0,2*nave,2*nave,L,cream,paint,-1,H)
      if(abs(j)%2===0)lantern(p,5.227,x,0,1.278,11.529,1.224)
      if(j<8){
         I('vault',x+d,7.688,0,7.634,7.634,.191,pale,wall,-1,H)
         p.arc(x+d,7.695,0,7.492,7.492,3.732,brass,metal,H)
      }
      for(let t of S){
         const portal=abs(j)===3,gate=j===-4&&t>0
         G(x,0,4.264*t,t>0?PI:0,()=>{
            I('spandrel',0,5.306,0,w,w,1.037,white,wall)
            B(0,8.224,0,L-.013,.846,1.041,white,wall)
            p.arc(0,5.306,.567,w+.274,w+.274,3.144,trim,wall)
            p.arc(0,5.303,.585,w+.509,w+.509,3.67,white,wall)
            // Branch halls continue through the seventh and thirteenth bays.
            if(!portal){
               B(0,4.426,-4.867,L-.017,9.017,.422,white,wall)
               for(let y of [.196,.369,5.967,7.551])B(0,y,-4.658,L-.041,.177,.277,trim,wall)
            }
            if(low)return
            if(!portal){
               p.sign(7,0,3.475,-4.548,1.989,.38)
               for(let i of S){
                  const u=i*.933
                  B(u,1.459,-4.613,1.638,2.937,.269,bronze,metal)
                  for(let s of S){
                     B(u+s*.384,1.393,-4.432,.759,2.755,.089,brass,grill)
                     B(u+s*.798,1.433,-4.331,.061,2.865,.117,copper,metal)
                  }
                  B(u,2.874,-4.376,1.644,.104,.163,brass,metal)
                  I('foil',u,3.012,-4.443,.157,.244,.086,gate?0x75c682:brass,gate?lamp:metal)
               }
               if(gate){
                  p.sign(11,0,4.031,-4.507,2.774,.472)
                  B(-1.985,1.30,-4.429,.298,.583,.141,brass,metal)
                  for(let t of S)P(-1.978,1.329+.098*t,-4.334,.074,.064,.074,cream,lamp,0,H)
               }else for(let s of S){
                  const u=s*1.422
                  B(u,.487,-1.354,.347,.957,1.267,bronze,metal)
                  P(u,.504,-.721,.336,.996,.337,brass,metal)
                  B(u,.98,-1.354,.359,.087,1.352,brass,metal)
                  B(u,1.031,-.931,.236,.016,.301,ink,windowPane)
                  B(u,1.043,-.833,.205,.016,.034,leaf,lamp)
                  R(u,.856,-.929,u+s*.507,.412,-.925,.023,brass)
               }
            }
            if(portal||gate)p.sign(gate?11:t>0?4:5,0,6.461,.603,1.221,.309)
         })
         if(j===8)continue
         const u=x+d
         B(u,4.186,t*4.269,L-w,8.62,1.187,white,wall)
         for(let [y,f] of [[.118,.248],[.351,.182],[5.112,.167],[5.299,.101]]){
            B(u,y,t*4.264,L-w+.163,f,1.415,trim,wall)
         }
         if(!low){
            for(let s of S){
               B(u+s*.66,2.738,t*3.705,.149,4.392,.212,pale,wall)
               B(u+s*.632,5.224,t*3.611,.302,.209,.241,white,wall)
            }
            if(j%3===0)B(u,2.711,t*3.578,.564,.208,.424,bronze,metal)
         }
      }
   }
   for(let j=-8;j<=8;j+=2)phase(function cofferedBay(){
      bay(j);if(j<8)bay(j+1)
   })
   phase(function endWalls(){
      for(let side of S)G(side*end,0,0,side*H,()=>{
         gates(p,3.722,0,6.3,side<0?6:3)
         I('vault',0,6.083,2.399,7.909,7.909,W-end+.264,white,paint)
         I('fan',0,6.14,-.017,7.958,7.952,.11,night,windowPane)
         // The last piers resolve the shorter interval at the end of the nave.
         I('vault',0,7.751,-1.009,7.737,7.727,2.136,white,paint)
         for(let t of S){
            B(t*6.533,5.606,.031,5.653,11.681,.422,white,wall)
            B(t*4.222,5.117,2.331,.605,2.556,4.662,white,wall)
            B(t*4.222,1.928,3.473,.572,3.885,2.389,white,wall)
            B(t*4.222,1.942,.207,.572,3.882,.458,white,wall)
            B(t*8.472,3.31,2.223,.467,7.144,4.749,white,wall)
            B(t*6.26,5.523,2.318,4.157,.417,4.921,pale,paint)
            B(t*6.603,1.702,.334,1.741,2.291,.253,bronze,metal)
            B(t*6.602,1.716,.497,1.539,2.103,.092,0x313b3e,windowPane)
            p.sign(t===1?1:0,t*6.603,3.074,.203,1.52,.44)
            B(t*4.427,4.374,-3.356,.852,8.89,5.824,white,wall)
            B(t*7.287,4.51,-.198,3.965,9.191,.341,white,wall)
            B(t*6.564,4.454,-1.193,4.932,8.927,.315,pale,wall)
            B(t*6.77,4.398,-4.464,5.327,8.811,.259,white,wall)
            B(t*7.116,4.477,-5.991,3.84,9.067,.294,trim,wall)
            B(t*8.849,4.188,-9.41,.412,8.59,9.483,pale,wall)
            p.sign(0,t*6.417,2.072,-6.186,2.041,.497,PI)
            if(side===1)G(t*4.697,0,4.938,t*H,()=>{
               B(0,3.079,0,1.323,.738,.194,bronze,metal)
               p.sign(2,0,3.076,.128,1.254,.661)
               p.sign(2,0,3.074,-.123,1.254,.653,PI)
            })
         }
         B(0,10.825,-.139,7.718,1.438,.367,white,wall)
         lantern(p,4.064,0,2.191,1.083,9.964,1.019)
      })
   })
   for(let s of S)for(let t of S)phase(function sideEntries(){
      G(axis*s,0,short*t,t<0?PI:0,()=>{
         gates(p,2.412,0,4.341,t>0?4:5)
         const reach=short-9.277
         B(0,-.128,-reach*.5,6.247,.256,reach,0xd7c3a9,mosaic)
         for(let u of S){
            B(u*3.121,3.462,-reach*.5,.259,7.346,reach+.046,white,wall)
            B(u*2.973,.186,-reach*.5,.174,.472,reach,trim,wall)
            B(u*2.926,.429,-reach*.5,.111,.091,reach,pale,wall)
            B(u*2.957,4.405,-reach*.5,.212,.143,reach,pale,wall)
            B(u*2.309,.005,-reach*.5,.118,.014,reach,bronze,metal)
            B(u*2.426,2.571,1.974,.351,5.342,3.934,pale,wall)
            B(u*2.687,2.221,.036,.679,4.502,.307,white,wall)
         }
         B(0,4.673,1.868,5.013,.431,4.224,trim,paint)
         B(0,5.675,-.086,6.127,2.779,.322,pale,wall)
         for(let j=0;j<3;j++){
            const z=-(j+.5)*reach/3
            I('vault',0,4.455,z,6.163,4.548,reach/3,white,paint)
            if(j!==2)p.arc(0,4.454,z-reach/6,6.042,4.53,2.833,pale,wall)
            lantern(p,4.273,0,z,.783,6.663,.801)
            if(low)continue
            for(let u of S){
               G(u*2.983,0,z,-u*H,()=>{
                  B(0,1.713,0,3.472,3.409,.141,bronze,metal)
                  for(let i of S){
                     B(.795*i,1.555,.096,1.535,2.906,.122,night,windowPane)
                     B(.047*i,1.06,.241,.046,.566,.087,brass,metal)
                  }
                  p.sign(10,0,3.196,.191,1.406,.308)
               })
            }
         }
         lantern(p,3.262,0,2.153,.716,4.511,.751)
      })
   })
}

function desks(p){
   const {box:B,item:I,pill:P,phase,G,cushion:U}=p
   for(let t of S)phase(function welcome(){
      G(0,0,2.784*t,t>0?PI:0,()=>{
         B(0,.506,0,6.584,.993,.763,0xcdb99c,marble)
         B(0,.209,.363,6.623,.276,.084,bronze,metal)
         B(0,1.006,0,6.768,.148,.884,walnut,timber)
         for(let s of S){
            B(3.184*s,1.174,0,.237,.323,.856,0xab8050,marble)
            B(s*1.374,1.242,0,.523,.309,.071,ink,windowPane,0,-.234)
            B(s*1.374,1.124,-.071,.071,.115,.052,bronze,metal)
            for(let j=0;j<4;j++)B(s*.836,1.09+j*.018,.018,.242,.016,.289,j%2?cream:walnut,timber,j*.078)
            P(2.697*s,1.333,0,.047,.508,.047,brass,metal)
            P(2.697*s,1.512,0,.278,.224,.278,cream,lamp)
            P(2.697*s,1.632,0,.296,.049,.296,bronze,metal)
         }
         p.sign(8,0,.662,.409,1.783,.309)
      })
      for(let s of S){
         G(6*L*s,0,t*2.813,t>0?PI:0,()=>{
            B(0,.478,0,4.557,.949,.761,pale,marble)
            B(0,.951,0,4.674,.107,.821,walnut,timber)
            for(let u of S){
               B(2.034*u,1.119,-.021,.334,.25,.813,stone,marble)
               B(u*1.313,1.084,.316,.36,.172,.059,brass,metal)
               for(let j=0;j<5;j++)B(.827*u,1.019+j*.031,0,.194,.022,.268,j%2?navy:cream,timber,.073*j)
            }
            p.sign(9,0,.542,.428,1.368,.276)
         })
      }
   })
}
// A model meeting room above the west bank. Retain the entire real
// southwest corner view. Two distinct views are worth walking between.
function suite(p){
   const q=p.office,{G,box:B,pill:P,rod:R,item:I,cushion:U}=q
   const f=board-level,fine=p.fine
   const graphite=0x484540,bone=0xf0e5d4,maple=0xc28b52,taupe=0xaa8566
   function pane(x,z,a,n,w,cover=false){
      G(x,f,z,a,()=>{
         const d=w/n
         B(0,.398,0,w,.861,.394,white,wall)
         B(0,3.601,-.012,w,.872,.41,white,wall)
         B(0,.813,.011,w,.127,.629,trim,wall)
         B(0,3.138,.039,w,.114,.519,trim,wall)
         for(let j=0;j<n;j++){
            const u=(j+.5-n*.5)*d,v=d*.737
            for(let t of S){
               B(u+t*(d+v)*.25,1.996,.037,(d-v)*.5-.009,2.329,.517,pale,wall)
               B(u+t*(v*.5-.027),2.018,.084,.064,2.259,.198,graphite,metal)
               B(u+t*(v*.5+.104),2.027,-.243,.109,2.443,.091,maple,timber)
            }
            B(u,2.247,.063,v,.053,.194,graphite,metal)
            if(n>1)B(u,2.032,.068,.046,2.323,.179,graphite,metal)
            if(cover)B(u,2.04,.069,v,2.293,.151,mist,windowPane)
            else{
               p.k.plane(u,2.003,.047,v,2.211,p.glass)
               B(u,2.918,-.117,v+.161,.343,.113,bone,velvet)
            }
         }
      })
   }
   p.phase(function outlook(){
      pane(-32.61,recess,0,6,19.657)
      pane(-wing,6.1,-H,4,12.234)
      pane(-wing,-6.136,-H,4,12.294,true)
      pane(-43.814,13.581,-.791,1,3.887)
      I('board',0,f-.082,0,1,.164,1,0xb89d7d,timber)
      I('board',0,f+3.459,0,1,.261,1,bone)
      B(-24.639,f+1.689,7.47,1.116,3.658,14.88,maple,timber)
      B(-34.604,f+1.652,.066,20.947,3.594,.188,maple,timber)
      B(-36.402,f+.018,7.791,13.138,.039,8.371,0x918376,velvet)
      B(-36.373,f+.046,7.801,12.263,.026,7.594,0xcfbeab,velvet)
      for(let j=-8;j<=8;j++)B(-34.632+j*1.202,f+1.734,.171,.037,3.338,.067,walnut,timber)
      B(-36.11,f+1.776,.246,4.793,1.94,.11,graphite,metal)
      B(-36.113,f+1.776,.325,4.669,1.847,.069,night,windowPane)
      q.sign(11,-36.115,f+2.981,.314,2.871,.316)
      for(let j=-2;j<=2;j++)for(let s of S){
         const x=-35.533+j*2.694
         B(x,f+3.321,7.681+s*3.293,1.588,.04,.632,cream,lamp)
         B(x,f+3.292,7.679+s*3.297,1.69,.038,.695,0xd7cdb9)
         B(x,f+3.252,7.667+s*3.298,1.534,.053,.584,ivory,lamp)
      }
      G(-25.299,f,7.69,-H,()=>{
         B(0,1.422,.077,2.448,2.868,.192,graphite,metal)
         for(let s of S)B(.557*s,1.379,.212,1.102,2.711,.117,brass,grill)
         q.sign(12,0,3.019,.196,.885,.26)
         B(1.493,1.273,.133,.232,.587,.118,gold,metal)
         P(1.503,1.349,.242,.081,.104,.081,cream,lamp,0,H)
      })
   })
   function meetingChair(x,z,a){
      G(x,f+.057,z,a,()=>{
         P(0,.238,0,.061,.347,.061,graphite,metal)
         for(let j=0;j<5;j++){
            const a=Tau*j/5,u=.265*cos(a),v=.265*sin(a)
            R(0,.114,0,u,.084,v,.019,graphite)
            P(u,.052,v,.061,.087,.061,ink,metal,0,.42)
         }
         U(0,.408,0,.622,.154,.621,bone)
         U(0,.732,.287,.642,.628,.129,taupe)
         U(0,.741,.231,.589,.537,.077,bone)
         for(let t of S){
            B(t*.316,.538,.012,.037,.226,.041,graphite,metal)
            B(t*.316,.664,.038,.057,.034,.388,taupe,timber)
         }
      })
   }
   for(let t of S)p.phase(function boardSeats(){
      for(let j=-3;j<=3;j++){
         const x=-36.422+j*1.354,z=7.711+t*1.629
         meetingChair(x,z,t>0?0:PI)
         B(x,f+.877,7.711+t*.672,.311,.013,.223,ivory,velvet,.033*j)
         B(x+.157,f+.893,7.717+t*.676,.017,.012,.177,graphite,timber,.073)
         I('cup',x-.248,f+.918,7.721+t*.611,.073,.091,.073,glass,windowPane)
      }
   })
   p.phase(function meeting(){
      U(-36.362,f+.804,7.711,9.996,.123,2.429,maple,timber)
      for(let j=-1;j<=1;j++){
         const x=-36.362+j*3.519
         B(x,f+.422,7.712,.446,.707,1.538,walnut,timber)
         B(x,f+.88,7.711,.448,.037,.223,graphite,metal)
      }
      B(-43.632,f+.418,2.838,1.357,.824,4.608,walnut,timber)
      B(-43.741,f+.886,2.833,1.394,.148,4.749,white,marble)
      B(-28.174,f+.421,1.849,4.437,.843,1.163,maple,timber)
      B(-28.139,f+.891,1.838,4.493,.121,1.206,white,marble)
      for(let p of [[-43.839,11.472],[-26.601,10.968],[-29.986,4.32],[-30.08,11.126]]){
         const [x,z]=p
         I('cup',x,f+.347,z,.737,.742,.731,bone,marble)
         P(x,f+.716,z,.698,.072,.697,0x453720)
         const r=q.k.rng(round(8493+z*317))
         for(let i=0;i<(fine?31:17);i++){
            const a=2.399*i,d=.263+.219*r(),u=x+d*cos(a),v=z+d*sin(a),y=f+1.103+.739*r()
            R(x,f+.739,z,u,y,v,.009,leaf,velvet)
            q.ball(u,y,v,.149,.519,.064,i%3?leaf:0x718438,velvet,-a,.561,.79)
         }
      }
   })
}

function caps(k){
   for(let t of S){
      k.group(t*end,0,0,t*H,()=>{
         k.box(0,5.786,0,18.36,12.41,.342,0x574937)
         k.box(0,2.428,.256,7.286,5.396,.323,0x27292a)
         for(let j=-3;j<=3;j++)k.box(j*1.031,2.586,.471,.151,5.564,.127,brass)
      })
      for(let s of S)k.group(s*axis,0,short*t,t>0?0:PI,()=>{
         k.box(0,2.511,0,5.073,5.629,.143,0x373c38)
         for(let j=-2;j<=2;j++)k.box(1.028*j,2.447,.113,.081,5.64,.231,bronze)
      })
   }
   const y=board-level+1.968
   k.box(-32.73,y,recess-.11,20.083,4.191,.233,mist)
   k.box(-wing+.237,y,0,.232,4.177,24.518,mist)
   k.box(-43.711,y,13.422,4.072,4.173,.348,mist,-.791)
}
function build(k,b,lod=0){
   if(lod>1)return
   k.group(X,level,Z,A,()=>{
      if(lod){caps(k);return}
      const p=kit(k,false,false)
      arcade(p);desks(p);suite(p)
      p.finish()
   })
}
function prepareView(group,eye,site){
   const [x,z]=site.toLocal(eye.x,eye.z)
   const region=eye.y>board-2&&eye.y<board+4&&upper(x,z)?2:
      eye.y<29&&abs(x)<end&&abs(z)<short?1:0
   if(group.userData.room===region)return
   group.userData.room=region
   for(let m of group.children){
      const code=m.userData.koreaShop
      if(code===638)m.visible=region!==2
      if(code===639)m.visible=region!==1
   }
}
window.MadisonLife={envelope,tile,wings,people:occupants,axis,base:level,board,approach,through}
const city=window.Landmarks||={}
city.madisonLife={label:'New York Life',bins:[],lon:-73.98558386847466,lat:40.74275429236283,north:29.04277548997182,
   w:130.51,depth:62.071,h:114.78,absoluteY:true,phased:true,nearRange:61,midRange:411,
   init,block,walk,build,prepareView}
})()
