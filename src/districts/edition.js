// 5 Madison Avenue. The public levels are based on the Rockwell Group
// plan. See research/edition.md for dimensions, sources and deviations.
;(()=>{
'use strict'
const {abs,min,max,floor,round,ceil,hypot,sin,cos,atan2,sqrt,PI}=Math,H=PI/2,Tau=PI*2,S=[-1,1]
const clamp=t=>max(0,min(1,t)),soft=t=>(t=clamp(t),t*t*(3-2*t))
const base=12.6,deck=.132,raised=.938,dining=6.394,suite=103.628
const levels=[deck,dining,suite],storeys=[1,2,23],labels=['Lobby · 24th Street','The Clocktower','Flatiron Suite']
const north=-10.8815,west=-12.88,side=5.837,sw=5.873,sz=5.811,ri=.661,ro=2.241,run=1.426,steps=36
const width=12.38,front=-10.411,rear=9.986,eye=1.655
const ink=0x181616,iron=0x302b29,zinc=0x877766,brass=0xce9a52,gold=0xf0c174,bright=0xffdc9b,
    marble=0xe7d6c1,limestone=0xccc0ae,silver=0xc3bbb0,snow=0xfffbf7,warm=0xffebc8,ivory=0xece5d9,
    oak=0x966643,walnut=0x63391e,teak=0x814329,dark=0x33201b,moss=0x076935,green=0x395834,
    wine=0x771832,cobalt=0x063881,purple=0x65279c,silk=0xceaa87,linen=0xded2bd,amber=0xdaa56c
const plain=0,timber=1,metal=2,velvet=3,lamp=4,inlay=5,parquet=6,carpet=7,paper=8,photo=9,sheer=10,
   burn=11,plate=12,swing=13,pillow=14,mirror=15,wallpaper=16,leather=17,skin=18
const walls=[[],[],[]],lights=[[],[],[]],people=[],tableRows=[[],[],[]],groupData=new WeakMap()
const mark=(j,x,z,w,d,p=.164,a=0)=>walls[j].push([x,z,w/2+p,d/2+p,cos(a),sin(a),p])
const glow=(j,x,z,r,v,white=false)=>lights[j].push([x,z,r,v,white])
const staff=(j,x,z,a,h=0,role='clerk',y=levels[j])=>people.push([x,z,base+y,a,h,role])
let terrain=()=>12.161
const lift={x:.094,z:1.402,building:'The New York EDITION'}

let tableGame
function newGame(b){
   if(tableGame||!window.GramercyHalls?.clubTable)return
   const c=cos(b.ry),s=sin(b.ry),x=b.x+c*8.341+s*.271,z=b.z-s*8.341+c*.271
   const at=(X,Z)=>[-(X-x)*s-(Z-z)*c,(X-x)*c-(Z-z)*s]
   tableGame=window.GramercyHalls.clubTable({name:'edition',A:b.ry+H,low:base+dining,local:at},
       {x:0,z:0,y:.9175},[x,z],'The Clocktower',0)
}
const stop=(k,x,z,e)=>tableGame?.stop(k,x,z,e)||null

function init(k,b){
   newGame(b)
   const c=cos(b.ry),s=sin(b.ry)
   terrain=(x,z)=>k.height?.(b.x+c*x+s*z,b.z-s*x+c*z)??12.161
   const stops=this.lifts=[]
   const landing=i=>({x:lift.x,z:lift.z,y:base+levels[i],yaw:i===1?PI:0,pitch:.046,fov:73})
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){
      stops.push({...landing(i),r:1.091,building:lift.building,bank:lift.building,
         fromFloor:storeys[i],toFloor:storeys[j],deckLabel:labels[i],landingLabel:labels[i],
         name:labels[j],to:landing(j),duration:2.962+.042*abs(levels[i]-levels[j])})
   }
}
const up=(x,z)=>z> -9.584&&z< -3.046?clamp((abs(x)-1.663)/1.908):x<-3.54||x>3.54?1:0
function low(x,z){
   if(x<west+.143&&abs(z-side)<1.366)return deck-.103*clamp((west+.143-x)/1.173)
   if(z< -8.178&&abs(x)<2.345)return deck+(terrain(x,-11.557)+.037-base-deck)*clamp((-z-8.178)/3.379)
   if(x< -4.239&&z>1.413&&z<3.539)return deck+(raised-deck)*clamp((3.456-z)/1.914)
   return z<3.457?deck+(raised-deck)*up(x,z):deck
}
function gate(x,z){
   if(z<north+.426&&z>north-.721&&abs(x)<1.151)return 0
   if(x<west+.417&&x>west-1.053&&abs(z-side)<1.064)return 1
   return -1
}
function room(y){return y>46?2:y>base+dining+.112?1:0}
const stairAt=t=>deck+(dining-deck)*clamp(t/Tau)
function helix(x,z,y){
   const u=x-sw,v=z-sz,r=hypot(u,v)
   let a=atan2(u,-v)
   if(a<0)a+=Tau
   const h=y-base-eye
   // Lower and upper landing share the same bearing. Resolve only
   // this narrow overlap by arrival height, never by camera heading.
   const open=v<-.819&&v> -2.037
   if(open&&u<=0&&h<deck+1.337)return [deck,r,1]
   if(open&&u>=0&&h>dining-1.202)return [dining,r,1]
   return [stairAt(a),r,0]
}
function walk(x,z,y=base+deck+eye){
   if(x<west-1.067||x>12.758||z<north-.706||z>10.756)return null
   if(z<north+.079||x<west+.098)return gate(x,z)>=0?base+low(x,z):null
   const j=room(y)
   if(j!==2&&abs(x-sw)<2.615&&abs(z-sz)<2.615){
      const [h,r]=helix(x,z,y)
      if(r<=ro+.155)return base+h
   }
   return base+(j?levels[j]:low(x,z))
}
function block(x,z,y=base+deck+eye){
   if(x<west-.373||x>13.217||z<north-.367||z>10.945)return false
   const j=room(y)
   if(!j&&gate(x,z)>=0)return false
   if(x< -12.167||x>12.063||z< -10.104||z>9.733){
      if(!j&&z<north+.943&&abs(x)<1.109)return false
      if(!j&&x<west+.939&&abs(z-side)<1.046)return false
      return true
   }
   if(j!==2&&abs(x-sw)<2.626&&abs(z-sz)<2.626){
      const [h,r,opening]=helix(x,z,y)
      if(r<=ro+.239)return r<ri+.223||!opening&&r>ro-.22||abs(h+eye+base-y)>1.463
   }
   if(!j){
      if(z>7.446||x>8.428&&z> -2.983)return true
      if(z< -8.464&&abs(x)<3.568&&abs(x)>1.569)return true
      if(z> -3.056&&z<3.42&&x>1.25&&x<8.773)return true
      if(z> -3.056&&z<3.42&&x< -1.25&&x> -5.026)return true
      if(z> -3.138&&z<3.653&&x>5.027&&x<8.72)return true
      if(z>1.356&&z<3.633&&x< -5.014&&x> -10.331)return true
   }else if(j===1){
      if(z>7.666||z> -2.711&&z<3.376&&abs(x)>1.282&&abs(x)<3.948)return true
   }else{
      if(z< -2.775||x>1.13)return true
      if(x> -4.957&&z> -1.016&&z<3.181&&x< -1.142)return true
      if(x> -1.818&&z>3.176||x> -5.047&&z>8.69)return true
   }
   for(let [u,v,a,b,c,s] of walls[j]){
      const dx=x-u,dz=z-v
      if(abs(dx*c-dz*s)<a&&abs(dx*s+dz*c)<b)return true
   }
   return false
}
// Centerline for one uninterrupted flight between the lobby gallery
// and restaurant. The plate walls, lights and treads use this same arc.
const path=(a,r=run)=>[sw+r*sin(a),sz-r*cos(a)]
function plan(){
   // Lobby. Clear elevator aisle along the middle of the tower.
   mark(0,10.728,-6.62,2.047,4.887)
   mark(0,8.203,-3.394,2.741,1.284)
   mark(0,7.314,-9.535,3.469,1.339)
   mark(0,-11.023,-5.658,1.799,6.493)
   mark(0,-7.301,-9.526,3.296,1.207)
   mark(0,-7.206,-4.516,3.517,2.927)
   mark(0,-6.195,-.252,2.727,4.373)
   mark(0,-11.471,.079,1.127,2.603)
   mark(0,-9.044,-.443,1.334,1.466)
   mark(0,-2.924,6.336,10.898,2.095)
   mark(0,5.356,-3.086,.435,.377)
   mark(0,1.462,6.035,1.728,1.829)
   for(let x of [-8.282,-5.803,-3.318,-.938,1.296])glow(0,x,6.991,1.483,.813)
   for(let x of [-6.875,5.932,10.632])glow(0,x,-9.563,3.738,.938,true)
   for(let z of [-5.799,0])glow(0,-11.89,z,4.417,.915,true)
   glow(0,-5.193,-.31,3.912,1);glow(0,11.38,-6.591,4.049,1)
   glow(0,sw,sz,3.144,.794,true);glow(1,sw,sz,3.593,.561)
   staff(0,11.173,-6.961,-H,0,'register',raised)
   staff(0,-5.647,.415,-H,0,'order',raised)
   staff(0,-11.258,-5.279,H,.423,'bench',raised)
   staff(0,-7.097,-9.492,0,.473,'bench',raised)
   staff(0,-7.218,5.943,.521,.427,'bench')
   // Upper dining salons. Gates are omitted from the wall spans.
   for(let t of S){
      for(let [x,X] of [[1.378,3.99],[6.324,12.387]])mark(1,t*(x+X)/2,-2.777,X-x,.177)
      for(let [z,Z] of [[-10.36,-7.749],[-5.209,-2.722]])mark(1,t*4.114,(z+Z)/2,.176,Z-z)
   }
   for(let [x,X] of [[3.58,5.632],[7.836,12.411]])mark(1,-(x+X)/2,3.448,X-x,.171)
   for(let [x,X] of [[3.58,8.376],[10.827,12.388]])mark(1,(x+X)/2,3.448,X-x,.171)
   mark(1,0,-8.922,6.763,2.59);mark(1,0,-7.251,6.407,.894)
   mark(1,8.341,.271,3.392,1.928)
   mark(1,-8.64,6.943,6.018,1.531)
   for(let [j,x,z] of [[0,-10.737,-6.343],[1,10.588,-6.343],[2,-10.767,.318]]){
      const w=j===2?4.469:4.918
      mark(1,x,z,2.393,w)
      const f=j===1?-1:1
      for(let [index,d] of [-1.544,0,1.544].entries()){
         tableRows[1].push({x,z:z+d,j,f,index})
         glow(1,x,z+d,1.412,.712)
         if((index+j)%2===0){
            staff(1,x-f*.813,z+d,f*H,.453,'diner')
            if(j!==2)staff(1,x+f*.813,z+d,-f*H,.456,'diner')
         }
      }
      mark(1,x+f*3.749,z,2.348,3.637)
      staff(1,x+f*2.936,z-.909,f*H,.454,'diner')
      staff(1,x+f*4.562,z-.909,-f*H,.454,'diner')
      for(let d of [-.909,.909]){
         tableRows[1].push({x:x+f*3.749,z:z+d,j,f,index:-1})
         glow(1,x+f*3.749,z+d,1.336,.693)
      }
   }
   glow(1,0,-8.884,4.346,1);glow(1,8.337,.191,3.527,.874)
   staff(1,-.632,-9.327,0,0,'order');staff(1,11.242,5.539,-H,0,'register')
   staff(1,-2.432,-7.275,PI,.764,'diner')
   // Upper suite faces west and south, away from the shafts.
   for(let [x,X] of [[-12.464,-10.336],[-7.96,-5.082]])mark(2,(x+X)/2,2.848,X-x,.227)
   for(let [z,Z] of [[-.816,4.318],[6.155,8.856]])mark(2,-5.051,(z+Z)/2,.187,Z-z)
   mark(2,-6.814,.462,3.247,2.419)
   mark(2,-5.826,.497,1.148,4.173)
   mark(2,-11.403,1.829,1.25,1.053)
   mark(2,-11.286,6.634,1.363,3.897)
   mark(2,-9.547,6.67,1.36,1.782)
   mark(2,-6.609,8.249,2.063,2.058)
   mark(2,-2.421,5.214,.788,3.667)
   mark(2,-3.782,7.991,2.03,1.204)
   for(let z of [0,5.916])glow(2,-12,z,5.334,1,true)
   glow(2,-6.91,10.247,5.231,.992,true);glow(2,-5.139,.419,3.265,.941)
}
plan()


// Local light and contact fields for three floors. Only the short
// entrance and aisle spans share a lower datum. No offscreen passes.
function foot(k,phase){
   const {T}=k,scale=k.eco?10:17,W=26*scale,H=22*scale
   const data=new Uint8Array(W*H*12),map=new T.DataTexture(data,W,H*3,T.RGBAFormat)
   map.name='EDITION · indirect light';map.minFilter=map.magFilter=T.LinearFilter
   function stamp(j,x,z,w,d,r,v,band){
      const X=(x+13)*scale,Z=(z+11)*scale
      const u=max(0,floor(X-(w+r)*scale)),U=min(W,ceil(X+(w+r)*scale))
      const l=max(0,floor(Z-(d+r)*scale)),L=min(H,ceil(Z+(d+r)*scale))
      for(let n=l;n<L;n++){
         const b=max(0,abs(n+.5-Z)/scale-d)
         for(let i=u;i<U;i++){
            const a=max(0,abs(i+.5-X)/scale-w)
            const f=1-clamp(sqrt(a*a+b*b)/r)
            const h=((n+j*H)*W+i)*4+band
            const t=f*(band?1.64-.64*f:f)
            data[h]=max(data[h],round(255*v*t))
         }
      }
   }
   for(let j=0;j<3;j++){
      phase(function ambient(){
         for(let [x,z,w,d,c,s,p] of walls[j]){
            const a=w*abs(c)+d*abs(s),b=w*abs(s)+d*abs(c)
            stamp(j,x,z,max(.042,a-p-.05),max(.042,b-p-.08),.67,.674,0)
         }
         for(let t of S){
            stamp(j,t*12.491,0,.205,11,.947,.837,0)
            stamp(j,0,t*10.471,12.717,.15,.831,.842,0)
            stamp(j,t*2.965,.162,1.503,2.876,.478,.774,0)
         }
      })
      for(let n=0;n<lights[j].length;n+=5)phase(function indirect(){
         for(let [x,z,r,v,white] of lights[j].slice(n,n+5))stamp(j,x,z,.01,.01,r,v,white?2:1)
      })
   }
   phase(function lightMap(){map.needsUpdate=true})
   return map
}
const copies=new WeakMap()
function atlas(k,phase){
   let out=copies.get(k.shared)
   if(out)return out
   let ctx
   const map=k.tex(1024,704,g=>{ctx=g;g.fillStyle='#4c3e34';g.fillRect(0,0,1024,704)})
   map.name='EDITION · silver prints and room signs'
   const captions=['THE NEW YORK  EDITION','THE  CLOCKTOWER','24','5 MADISON AVENUE','LOBBY','THE BAR','THE RESTAURANT','FLATIRON SUITE',
      'I','II','23','ROOM  2301','LIFT','GOLD BAR','BILLIARDS','MADISON SQUARE']
   phase(function signs(){
      if(!ctx)return
      ctx.textAlign='center';ctx.textBaseline='middle'
      captions.forEach((s,i)=>{
         const x=i%4*256,y=512+floor(i/4)*48
         ctx.fillStyle=i===3?'#574535':'#191413';ctx.fillRect(x,y,256,48)
         ctx.fillStyle=i===0?'#fff9ec':'#ffe5bd'
         ctx.font=(i===0?'bold 20px Arial':'bold 24px Georgia')
         ctx.fillText(s,x+128,y+24,241)
      })
      map.needsUpdate=true
   })
   if(typeof Image!=='undefined'&&k.world&&!k.preview)phase(function hang(){
      // Keep six brown-and-brass studies in the frames beyond the portrait sheet.
      for(let j=0;j<6;j++){
         const x=j*128+9
         ctx.fillStyle='#dbc9a6';ctx.fillRect(x,393,110,110)
         ctx.fillStyle='#533d2a';ctx.fillRect(x+6,399,98,98)
         ctx.fillStyle='#c19d63'
         for(let n=0;n<4;n++)ctx.fillRect(x+15+n*21,410+(n+j)%4*11,16,73-(n+j)%4*11)
      }
      for(let [file,n,cols,rows,W,H] of [['gramercy-pictures',0,8,3,256,211]]){
         const im=new Image()
         im.src='data/'+file+'.webp'
         im.decode().then(()=>{
            for(let i=0;i<rows*cols;i++){
               const j=i+n
               ctx.drawImage(im,(i%cols)*W,floor(i/cols)*im.height/rows,W,H,j%8*128,floor(j/8)*128,128,128)
            }
            map.needsUpdate=true
         }).catch(()=>{})
      }
   })
   phase(function printShop(){copies.set(k.shared,map)})
   return map
}
function roomMat(k,b,a){
   const {T}=k,m=new T.MeshBasicMaterial({fog:false,toneMapped:false})
   m.name='EDITION · interior';m.userData.noShadow=true
   const toRoom=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,base,b.z).invert()
   m.customProgramCacheKey=()=> 'edition-light-1'
   m.onBeforeCompile=g=>{
      g.uniforms.edHouse={value:toRoom}
      g.uniforms.edArt={value:a.art}
      g.uniforms.edLamps={value:a.ambient}
      g.uniforms.edDoors=a.doors
      g.uniforms.edTime=k.time||{value:0}
      const shared=`
         varying vec3 edX,edN,edFace;
         varying vec2 edUV,edInfo;
         varying float edSeed;
         uniform mat4 edHouse;
         uniform sampler2D edArt,edLamps;
         uniform vec2 edDoors;
         uniform float edTime;
      `
      g.vertexShader=shared+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 edM=edHouse*modelMatrix*instanceMatrix;
         mat3 axisM=mat3(edM);
         vec3 scaleM=max(vec3(.0000001),vec3(dot(axisM[0],axisM[0]),dot(axisM[1],axisM[1]),dot(axisM[2],axisM[2])));
         edX=(edM*vec4(position,1.)).xyz;
         edN=normalize(axisM*(normal/scaleM));
         edFace=normal;edUV=uv;edInfo=kwItem;
         edSeed=fract(dot(edM[3].xyz,vec3(.307,.819,.243)));
         if(kwItem.x==13.){
            bool west=kwItem.y>1.5;
            float side=mod(kwItem.y,2.)*2.-1.;
            vec2 hinge=west?vec2(-13.148,5.837+side*1.062):vec2(side*1.127,-11.154);
            float t=(west?edDoors.y:-edDoors.x)*side*1.542;
            mat2 turn=mat2(cos(t),-sin(t),sin(t),cos(t));
            edX.xz=hinge+turn*(edX.xz-hinge);
            edN.xz=turn*edN.xz;
            transformed=transpose(axisM)*(edX-edM[3].xyz)/scaleM;
         }
      `)
      g.fragmentShader=shared+`
         float edRand(vec2 p){
            vec3 q=fract(p.xyx*vec3(.1731,.1443,.0927));
            q+=dot(q,q.yzx+32.91);
            return fract((q.x+q.y)*q.z);
         }
         float edVein(vec2 p){
            vec2 a=floor(p),r=fract(p);
            r=r*r*(3.-2.*r);
            return mix(mix(edRand(a),edRand(a+vec2(1,0)),r.x),mix(edRand(a+vec2(0,1)),edRand(a+vec2(1)),r.x),r.y);
         }
      `+g.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 x=edX,n=normalize(edN);
         vec3 eye=(edHouse*vec4(cameraPosition,1.)).xyz;
         vec3 v=normalize(eye-x),r=reflect(-v,n);
         vec2 uv=edUV;
         float type=floor(edInfo.x+.5),tag=floor(edInfo.y+.5);
         float j=x.y>55.?2.:step(6.284,x.y);
         float y=x.y-(j>1.5?103.628:j>.5?6.394:.132);
         float top=(j>1.5?3.946:j>.5?3.155:5.883);
         vec3 lightMap=texture2D(edLamps,vec2(clamp(x.x/26.+.5,.01,.99),(clamp(x.z/22.+.5,.01,.99)+j)/3.)).rgb;
         vec3 c=diffuseColor.rgb;
         float fleck=edRand(floor(uv*vec2(253.,297.)+edSeed*107.));
         float seam=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
         float cove=exp(-5.3*abs(top-.36-y));
         float face=.542+.172*n.y-.107*n.x-.071*n.z;
         float angle=pow(1.-abs(dot(v,n)),4.);
         float gleam=pow(max(0.,dot(r,normalize(vec3(-.41,.811,-.27)))),15.);
         float down=max(0.,r.y);
         float edge=min(12.42-abs(x.x),10.512-abs(x.z));
         float tone=.576+.101*edSeed+.149*smoothstep(.146,2.8,edge)+.34*cove;
         float warm=lightMap.g,day=lightMap.b;
         if(j==1.)tone*=.528;
         if(j==2.)tone*=1.106;
         if(j==0.&&x.z>3.336&&x.x<3.)tone*=.469;
         float floorY=y;
         if(j==0.&&x.z<3.418&&abs(x.x)>3.51)floorY-=.806;
         float ground=1.-lightMap.r*(1.-smoothstep(.041,.613,floorY))*.948;
         ground*=.66+.34*smoothstep(.021,.393,edge);
         if(type==6.)ground*=.82+.18*smoothstep(.0,1.17,edge);
         vec3 illumination=vec3(1.,.729,.513)*(tone+.538*warm)*face+vec3(.443,.528,.713)*day;
         float glow=warm*warm*(1.-smoothstep(.62,1.53,y));
         illumination+=vec3(.628,.326,.112)*glow;
         float shine=.011;
         if(type==1.||type==6.){
            vec2 p=type==1.?vec2(x.x+x.z,x.y):x.xz;
            vec2 plank=vec2(p.x*5.821,p.y*.487);
            plank.y+=edRand(vec2(floor(plank.x),21.));
            vec2 joint=min(fract(plank),1.-fract(plank));
            float grain=.689+.228*edRand(floor(plank));
            grain+=.081*sin(253.*p.x+.25*sin(42.*p.y)+edSeed+2.743*sin(13.*p.x+1.923*p.y));
            grain+=.084*fleck;
            if(type==6.)grain*=.646+.354*smoothstep(.0,.015,min(joint.x,joint.y*5.1));
            c*=grain;
            shine=type==6.?.132:.078;
         }else if(type==2.||type==13.||type==12.){
            c*=.466+.525*abs(dot(r,normalize(vec3(-.307,.938,-.346))))+.223*fleck;
            shine=type==12.?.129:.281;
         }else if(type==3.||type==7.||type==14.||type==17.){
            float thread=.897+.103*fleck+.022*cos(uv.x*238.)*sin(uv.y*199.);
            c*=thread*(.908+.139*edSeed);
            if(type==14.)c*=.951-.083*exp(-61.*abs(uv.y-.5));
            if(type==7.)c*=.728+.272*smoothstep(.012,.027,seam);
            shine=type==17.?.101:.013;
         }else if(type==5.){
            vec2 p=abs(n.y)>.62?x.xz:vec2(x.x+x.z,x.y);
            float swirl=edVein(p*2.36)+.31*edVein(p*8.83);
            c*=.837+.104*fleck+.071*swirl-.124*(1.-smoothstep(.001,.041,abs(swirl-.61)));
            shine=.173;
         }else if(type==8.){
            vec2 origin=vec2(mod(tag,4.)*256.,512.+floor(tag/4.)*48.);
            c=texture2D(edArt,vec2(0.,1.)+(origin+vec2(3.)+vec2(uv.x,1.-uv.y)*vec2(250.,42.))/vec2(1024.,-704.)).rgb;
            illumination=vec3(1.23,1.124,1.071);
            shine=.013;
         }else if(type==9.){
            vec2 origin=vec2(mod(tag,8.),floor(tag/8.))*128.;
            c=texture2D(edArt,vec2(0.,1.)+(origin+vec2(2.)+vec2(uv.x,1.-uv.y)*124.)/vec2(1024.,-704.)).rgb;
            c=mix(c,vec3(dot(c,vec3(.301,.589,.11))),.843);
            illumination=vec3(1.35,1.145,.939)*(.892+.118*sin(uv.y*4.));
            shine=.072;
         }else if(type==10.){
            float fold=sin(uv.x*36.53)+.36*sin(uv.x*75.6);
            c*=.842+.188*fold;
            illumination+=vec3(.761,.738,.69)*day;
            shine=.013;
         }else if(type==15.){
            float row=.474+.277*sin(r.x*6.27+edSeed*6.34);
            c*=vec3(.349,.281,.237)+vec3(.326,.448,.676)*smoothstep(.41,.76,-r.x);
            c+=row*.147;
            shine=.241;
         }else if(type==16.){
            c*=.884+.064*fleck+.077*edVein(vec2(x.x+x.z,x.y)*3.223);
            illumination+=vec3(.824,.439,.187)*(cove+.263*warm);
         }
         if(n.y>.78&&type==6.){
            vec3 p=x+r*(top-y)/max(.04,r.y);
            float lamp=exp(-7.24*abs(abs(p.x)-10.763));
            illumination+=vec3(.119,.072,.032)*lamp;
            float span=exp(-.73*max(0.,abs(p.z)-9.));
            float box=span*exp(-.41*abs(abs(p.x)-13.16));
            c+=vec3(.184,.161,.126)*box*(.53+.47*angle);
         }
         vec3 glint=vec3(.073,.062,.05)+(.181*angle+.249*down+.417*gleam)*vec3(1.,.932,.829);
         outgoingLight=(c*illumination+shine*glint)*ground;
         if(type==4.)outgoingLight=c*(1.19+.113*fleck);
         if(type==11.){
            float f=edVein(vec2(uv.x*53.+.57*sin(uv.y*4.+edTime*5.61),uv.y*3.-edTime*2.13));
            float fire=smoothstep(.411,.617,f-.458*uv.y);
            outgoingLight=vec3(.017,.009,.004)+vec3(2.37,.703,.147)*(fire+.252*exp(-3.7*uv.y));
         }
         #include <opaque_fragment>
      `)
   }
   return m
}


const crownAtlas=new WeakMap()
function clockMaterial(k,T){
   const key=k.shared||k
   let m=crownAtlas.get(key)
   if(m)return m
   const map=k.tex(480,480,g=>{
      const rnd=k.rng(1909)
      g.translate(240,240)
      g.fillStyle='#b8aea0';g.fillRect(-240,-240,480,480)
      // Carved corner scrolls and shadowed leaf spandrels.
      for(let t=0;t<4;t++){
         g.rotate(H)
         g.strokeStyle='#60584e';g.lineWidth=3
         g.beginPath();g.moveTo(71,-206);g.bezierCurveTo(190,-207,219,-253,214,-175)
         g.bezierCurveTo(223,-116,186,-74,203,-56);g.stroke()
         for(let i=0;i<8;i++){
            g.save();g.translate(133+i*10,-212+i*8);g.rotate(.14+i*.116)
            for(let t of S){
               g.beginPath();g.ellipse(0,3*t,6,23,1.197,0,Tau);g.fillStyle=t>0?'#716354':'#eaddc1';g.fill()
            }
            g.restore()
         }
      }
      function disc(r,c){g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Tau);g.fill()}
      disc(227,'#524d42');disc(223,'#cbb998');disc(216,'#515857')
      disc(212,'#98a9a8');disc(194,'#ded4bf');disc(189,'#373939');disc(186,'#bbb5a6')
      for(let i=0;i<60;i++){
         g.rotate(Tau/60);g.save();g.translate(0,-202)
         disc(8,'#ded7bf');disc(6,'#173532')
         g.restore()
      }
      g.fillStyle='#151918';g.textAlign='center';g.textBaseline='middle'
      g.font='bold 48px Arial'
      for(let i=1;i<=12;i++)g.fillText(String(i),143*sin(i*PI/6),-143*cos(i*PI/6)+1,54)
      for(let i=0;i<4400;i++){
         const c=rnd()*Tau,r=sqrt(rnd())*233
         g.fillStyle=rnd()>.5?'#72645037':'#fff4d62a';g.fillRect(cos(c)*r,sin(c)*r,2.3,2.3)
      }
   })
   map.anisotropy=8
   m=new T.MeshBasicMaterial({map})
   m.name='Metropolitan Life · clock dials'
   m.userData.noShadow=true
   m.customProgramCacheKey=()=> 'met-life-clock-2'
   m.onBeforeCompile=g=>{
      g.uniforms.edSeconds=k.time||{value:0}
      g.fragmentShader='uniform float edSeconds;\n'+g.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec2 p=vMapUv-.5;
         float minutes=338.+edSeconds*.0333333;
         for(int hand=0;hand<2;hand++){
            float theta=minutes*(hand==0?.104719755:.008726646);
            float length0=hand==0?.362:.248;
            vec2 axis=vec2(sin(theta),cos(theta));
            vec2 q=vec2(dot(p,vec2(axis.y,-axis.x)),dot(p,axis));
            float w=hand==0?.009:.016;
            float d=max(abs(q.x)-w,max(q.y-length0,-q.y-.112));
            d=min(d,length(q+vec2(0.,.078))-.024);
            d=min(d,length(q)-.046);
            float cov=1.-smoothstep(-.001,.0026,d);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.033,.029),cov);
            if(abs(q.x)<.003&&q.y<length0-.01&&q.y>0.)diffuseColor.rgb+=vec3(.164,.207,.183);
         }
      `)
   }
   crownAtlas.set(key,m)
   return m
}
function dial(local,z,h){
   const {k,T,B,R,near}=local
   const mat=clockMaterial(k,T)
   B(0,h,z+.149,10.151,10.151,.166,0xc6bbab)
   k.plane(0,h,z+.241,10.073,10.073,mat)
   R(0,h,z+.254,0,h,z+.483,.329,0x3b6463,near?20:12)
   R(0,h,z+.495,0,h,z+.53,.159,0x242821,12)
   if(!near)return
   for(let i=0;i<60;i++){
      const t=i*Tau/60
      B(sin(t)*4.656,h+cos(t)*4.656,z+.287,.368,.083,.152,i%5?0xb5a892:0x846c54,0,0,-t)
      R(sin(t)*4.239,h+cos(t)*4.239,z+.249,sin(t)*4.239,h+cos(t)*4.239,z+.278,.104,0x183231,7)
   }
}
// Keep all exterior stone in the park batch so the two sites may
// stream independently. The matching mid-range interior caps live in
// the hotel group. One blind return meets One Madison along its lot.
function shell(local,top,tint){
   const {k,B,G,R,near,sign,cap}=local
   const gray=0xaba292,shadow=0x373436,trim=0xd4c7b7,bronzework=0x554130
   const box=(x,X,z,Z,y,Y,c)=>B((x+X)/2,(y+Y)/2,(z+Z)/2,X-x,Y-y,Z-z,c)
   box(west,-west,north,-north,10.077,103.576,tint)
   box(west,-west,north,-north,107.771,top,tint)
   box(west,-west,north,-north,-2,-.558,gray)
   box(-west-.226,-west,north+.326,-north-.369,-.558,10.077,tint)
   box(west+.329,-west,-north-.367,-north,-.558,10.077,tint)
   for(let i=0;i<4;i++)G(0,0,0,i*H,()=>{
      const W=i%2?-north:-west,z=i%2?-west:-north
      const fill=(x,X,y,Y,c=tint,d=.519)=>box(x,X,z-d,z,y,Y,c)
      const east=i===1,front=i===2
      if(i>=2){
         const span=front?6.826:side,w=front?5.481:4.636
         for(let j=-1;j<=1;j++){
            const x=j*span,L=x-w/2,U=x+w/2,portal=front?j===0:j===1
            const y=portal?front?-.536:-.046:1.231
            if(j===-1)fill(-W,L,-.558,10.077)
            fill(U,j<1?x+span-w/2:W,-.558,10.077)
            if(y>-.54)fill(L,U,-.558,y,gray)
            fill(L,U,5.987,6.854)
            fill(L,U,9.292,10.077)
            const sash=(x,y0,y1,d,c)=>{
               for(let q of S)B(x+q*w*.497,(y0+y1)/2,z+.047,.11,y1-y0,d,c)
            }
            sash(x,y,6.077,.186,bronzework);sash(x,6.856,9.302,.154,gray)
            cap(x,9.316,z+.044,w+.146,.121,.199,trim)
            cap(x,6.801,z+.034,w+.219,.139,.207,gray)
            for(let t of S)B(x+t*w/6,8.071,z+.058,.121,2.437,.151,gray)
            if(!portal){
               cap(x,1.139,z+.096,w+.309,.181,.337,gray)
               B(x,4.413,z+.036,w,.113,.148,bronzework)
               for(let t of S)B(x+t*w/6,3.617,z+.061,.099,4.755,.163,bronzework)
            }
            if(!near)continue
            for(let t of S){
               B(x+t*(w*.5+.092),3.579,z+.052,.09,5.031,.097,gray)
               for(let j=0;j<4;j++)B(x+t*(w*.5+.164),.337+j*1.621,z+.089,.243,.072,.181,trim)
            }
         }
         cap(0,6.156,z+.074,W*2+.169,.173,.219,gray)
         cap(0,6.287,z+.103,W*2+.216,.074,.281,trim)
         for(let j=0;j<4;j++){
            const a=j===0?-W:(j-2)*span+w*.5,b=j===3?W:(j-1)*span-w*.5
            B((a+b)/2,.182,z+.091,b-a-.037,1.626,.209,gray)
            B((a+b)/2,1.022,z+.119,b-a+.033,.133,.263,silver)
            if(near){
               for(let q=1;q<7;q++)B((a+b)/2,1.136+q*.707,z+.007,b-a-.036,.012,.016,gray)
            }
         }
         const x=front?0:side,doorWidth=front?7.204:4.536
         // Bronze-lined, suspended marquees. Longitudinal centerline
         // of the north entry faces East 24th, the smaller one west.
         B(x,3.489,z+1.268,doorWidth,.334,2.557,ink)
         B(x,3.289,z+1.349,doorWidth-.155,.074,2.369,0xd0bb99)
         for(let t of S){
            R(x+t*doorWidth*.416,5.722,z+.065,x+t*doorWidth*.416,3.594,z+2.442,.024,iron,6)
            B(x+t*(doorWidth*.5-.019),3.371,z+1.274,.064,.266,2.538,0x57442f)
         }
      }
      // The guest window row aligns exactly with the existing 23rd
      // floor modules. Only genuine openings replace the atlas panes.
      if(i===1||i===2){fill(-W,W,103.576,107.771);return}
      const pitch=W*.542,w=W*.428
      const cuts=i===3?[0,pitch]:[-pitch]
      let prev=-W
      for(let x of cuts){
         fill(prev,x-w*.5,103.576,107.771)
         fill(x-w*.5,x+w*.5,103.576,104.127)
         fill(x-w*.5,x+w*.5,107.034,107.771)
         for(let t of S)B(x+t*w*.17,105.581,z+.063,.142,2.985,.161,0xbbafa1)
         cap(x,104.066,z+.071,w+.189,.141,.229,gray)
         prev=x+w*.5
      }
      fill(prev,W,103.576,107.771)
   })
}


function builders(k,b){
   const {T,group:G}=k,phase=k.phases||((...jobs)=>jobs.forEach(f=>f()))
   const doors={value:new T.Vector2()},art=atlas(k,phase),ambient=foot(k,phase)
   const m=roomMat(k,b,{doors,art,ambient})
   function geometry(form,T,near){
      if(form==='halo')return new T.TorusGeometry(.463,.037,near?8:6,near?38:25)
      if(form==='cone')return new T.CylinderGeometry(.347,.5,1,near?16:11)
      if(form==='lens')return new T.SphereGeometry(.5,near?15:10,near?7:5,0,Tau,0,H)
      if(form==='soft'||form==='duvet'){
         const n=form==='duvet'?(near?12:7):(near?5:3)
         const g=new T.BoxGeometry(1,1,1,n,n,n)
         const p=g.attributes.position,point=new T.Vector3(),core=new T.Vector3()
         const h=form==='duvet'?.318:.243
         for(let j=0;j<p.count;j++){
            point.fromBufferAttribute(p,j);core.copy(point).clampScalar(h-.5,.5-h)
            point.sub(core).setLength(h).add(core)
            if(form==='duvet'){
               const {x,z}=point
               point.y+=(.026*sin(22*x+21*z)+.044*sin(34*x-8*z)+.043*cos(27*z-11*x))*clamp(point.y*2)
            }
            p.setXYZ(j,point.x,point.y,point.z)
         }
         g.computeVertexNormals()
         return g
      }
      return null
   }
   function furnish(id,name){
      const p=window.CityKoreaWay.fixtures(k,{id,name,geometry},m)
      p.soft=(x,y,z,w,h,d,c,t=velvet,a=0,u=0,v=0)=>p.item('soft',x,y,z,w,h,d,c,t,-1,a,u,v)
      p.label=(i,x,y,z,w,h,a=0)=>p.item('box',x,y,z,w,h,.018,ivory,paper,i,a)
      p.halo=(x,y,z,w,h,c,a=0)=>p.item('halo',x,y,z,w,w,h,c,metal,-1,a,H)
      return p
   }
   const lobby=furnish(610,'EDITION · entrance'),dine=furnish(611,'The Clocktower · dining'),guest=furnish(612,'EDITION · Flatiron Suite')
   const surface=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false,toneMapped:false})
   surface.name='EDITION · helical stair';surface.userData.noShadow=true
   const glass=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,color:0x8c9c99,opacity:.116})
   glass.name='EDITION · window glass';glass.userData.noShadow=true
   const quad=new T.PlaneGeometry(),matrix=new T.Matrix4(),tint=new T.Color()
   const colors=new T.BufferAttribute(new Float32Array(12),3)
   quad.setAttribute('color',colors);quad.setIndex([0,1,2,0,2,3])
   function Q(p,q,r,s,c){
      const points=[p,q,r,s],list=Array.isArray(c)
      if(!list)tint.set(c)
      for(let j=0;j<4;j++){
         quad.attributes.position.setXYZ(j,...points[j])
         if(list)tint.set(c[j])
         colors.setXYZ(j,tint.r,tint.g,tint.b)
      }
      quad.computeVertexNormals();k.add(quad,surface,matrix)
   }
   const d={k,b,G,phase,lobby,dine,guest,surface,glass,Q,art}
   groupData.set(k.parent,{doors})
   d.finish=()=>{phase(lobby.deliver,dine.deliver,guest.deliver);quad.dispose()}
   return d
}
function monitor(group,eye,site){
   const d=groupData.get(group)
   if(!d)return
   const [x,z]=site.toLocal(eye.x,eye.z),h=eye.y-base
   const opening=(ax,az)=>soft((3.189-abs(ax))/1.993)*soft((2.391-abs(az))/1.164)*soft((1.727-abs(h-1.701))/.836)
   d.doors.value.set(opening(z+10.999,x),opening(x+13.044,z-side))
   if(d.balls){
      d.balls.visible=h>6.132&&h<10.88
      if(d.balls.visible)d.balls.tick(.271-z,x-8.341,eye.y)
   }
   const zone=h>86&&h<124?2:h<16?1:0
   if(d.zone!==zone){
      d.zone=zone
      for(let o of group.children)if(o.userData.koreaShop===612)o.visible=zone===2
      else if(o.userData.koreaShop===611)o.visible=zone===1
      else if(o.userData.koreaShop===610||o.material.name==='EDITION · helical stair')o.visible=zone===1
   }
}
function curve(d){
   const {Q,phase}=d
   const at=(t,r,h)=>[sw+sin(t)*r,h,sz-cos(t)*r]
   for(let j=0;j<steps;j+=6)phase(function helicalSteps(){
      for(let i=j;i<j+6;i++){
         const p=Tau*i/steps,q=Tau*(i+1)/steps,y=stairAt(p),Y=stairAt(q)
         const O=ro-.038,I=ri+.021
         Q(at(p,I,Y),at(p,O,Y),at(q,O,Y),at(q,I,Y),[0x927556,0xd3b490,0xb6936f,0x86603f])
         Q(at(p,I,y),at(p,O,y),at(p,O,Y),at(p,I,Y),[0x6b4930,0x846145,0xba8455,0x8c6344])
         Q(at(p,I,Y-.013),at(p,O,Y-.013),at(p,O,Y+.001),at(p,I,Y+.001),bright)
         for(let k=0;k<4;k++){
            const U=(p*4+(q-p)*k)/4,V=(p*4+(q-p)*(k+1))/4
            const h=stairAt(U),H=stairAt(V)
            // The inside and outside parapets are two ruled ribbons.
            // Return across the top and under the edge for a steel-plate section.
            for(let side of S){
               const outer=side>0,R=outer?ro:ri,r=R-side*.074
               const a=outer?.981:1.072
               const t=.781+.175*cos(U-.71),c=n=>round(t*n)
               const shade=(u,v,w)=>c(u)*65536+c(v)*256+c(w)
               const low=shade(211,178,139),high=shade(255,250,236)
               Q(at(U,R,h-.221),at(V,R,H-.221),at(V,R,H+a),at(U,R,h+a),[low,low,high,high])
               Q(at(U,r,h-.179),at(V,r,H-.179),at(V,r,H+a),at(U,r,h+a),[0x866549,0x846146,0xfff0d8,0xfff0d8])
               Q(at(U,r,h+a),at(V,r,H+a),at(V,R,H+a),at(U,R,h+a),0xfff7e6)
               Q(at(U,R,h-.193),at(V,R,H-.193),at(V,R,H-.161),at(U,R,h-.161),0xffedbb)
               Q(at(U,R+.006*side,h-.261),at(V,R+.006*side,H-.261),at(V,R+.006*side,H-.221),at(U,R+.006*side,h-.221),0xfdd698)
               if(k===0&&i===0||k===3&&i===steps-1){
                  const u=i===0?U:V,f=i===0?h:H
                  Q(at(u,r,f-.21),at(u,R,f-.21),at(u,R,f+a),at(u,r,f+a),ivory)
               }
            }
            Q(at(U,ri,h-.217),at(V,ri,H-.217),at(V,ro,H-.217),at(U,ro,h-.217),[0xd7caba,0xc8bca8,0xecdcc3,0xefe0cc])
         }
      }
   })
   phase(function stairWell(){
      const {box:B,rod:R}=d.dine
      const r=ro+.123
      const section=(a,h)=>at(a,min(r*1.086/max(abs(cos(a)),abs(sin(a))),4),h)
      for(let i=0;i<96;i++){
         const p=i*Tau/96,q=(i+1)*Tau/96
         Q(at(p,r,dining),at(q,r,dining),section(q,dining),section(p,dining),[0x674027,0x664325,0x44251b,0x4b2719])
         Q(at(p,r,dining-.277),at(q,r,dining-.277),section(q,dining-.277),section(p,dining-.277),[0xfff1d4,0xfff1d4,0x968571,0x95846b])
         Q(at(p,r,dining-.277),at(q,r,dining-.277),at(q,r,dining),at(p,r,dining),0xe2cbb1)
         if(p<1.231)continue
         R(...at(p,r+.044,dining+.991),...at(q,r+.044,dining+.991),.033,brass)
         if(i%3===1)R(...at(p,r+.044,dining),...at(p,r+.044,dining+.981),.016,brass)
         Q(at(p,r+.074,dining+.011),at(q,r+.074,dining+.011),at(q,r+.074,dining+.826),at(p,r+.074,dining+.826),[0x4f2e1a,0x4f2e1a,0xb58552,0xb58552])
      }
      B(sw,deck-.058,sz,.79,.11,.776,zinc)
   })
}
function structure(d){
   const {G,phase,lobby:l,dine:r,guest:s,Q}=d
   const pad=(p,x,X,z,Z,h,t,c,f)=>p.box((x+X)/2,h-t/2,(z+Z)/2,X-x,t,Z-z,c,f)
   const slab=(p,x,X,z,Z,h,c=oak,t=parquet)=>pad(p,x,X,z,Z,h,.236,c,t)
   const coarse=ro+.123,b=coarse*1.086
   const aperture=[[west+.15,sw-b,sz-b,sz+b],[sw+b,12.64,sz-b,sz+b],[west+.15,12.64,-10.658,sz-b],[west+.15,12.64,sz+b,10.652]]
   phase(function lowerDeck(){
      const {box:B}=l
      slab(l,-1.664,1.664,-8.178,3.457,deck,limestone,inlay)
      slab(l,-12.592,9.627,3.457,8.168,deck,oak)
      B(-12.702,deck-.093,side,.272,.186,2.549,0x725645,metal)
      for(let m=0;m<10;m++){
         let x=3.328*m/10-1.664,u=x+.3328
         const r=(x,z)=>[x,base+low(x,z)-base,z]
         Q(r(x,-11.555),r(u,-11.555),r(u,-8.178),r(x,-8.178),[0xa39a8d,0xb6a596,0xd4c0a8,0xcab699])
      }
      Q([west-1.03,deck-.091,side-1.062],[west-1.03,deck-.091,side+1.062],[west,deck,side+1.062],[west,deck,side-1.062],0x837566)
      for(let t of S){
         slab(l,t<0?-12.548:3.571,t<0?-3.571:12.548,front- .083,1.54,raised,0xad7951)
         if(t<0)slab(l,-10.303,-3.571,1.54,3.457,raised,0xa27655)
         else slab(l,3.571,12.55,1.54,3.457,raised,0x725235)
         B(t*2.608,.28,-9.466,1.89,1.306,2.033,0x695747,timber)
         G(0,0,0,t<0?H:-H,()=>{
            for(let i=0;i<5;i++){
               const a=(i+1)/5,y=deck+(raised-deck)*a,z=-1.663-1.908*(a-.1)
               B(-t*5.837,y-.141,z,5.732,.282,.382,0xb9a187,inlay)
               B(-t*5.837,y+.006,z+.155,5.715,.01,.027,brass,metal)
            }
         })
         for(let z of [-8.332,-3.204]){
            l.rod(1.824*t,deck+.827,z,t*3.447,raised+.846,z,.025,brass,metal)
            for(let i of [0,1])l.rod((1.824+1.623*i)*t,deck+.821*i,z,(1.824+1.623*i)*t,deck+.821*i+.839,z,.017,brass,metal)
         }
      }
      for(let i=0;i<5;i++){
         const y=deck+(raised-deck)*(i+1)/5,z=3.456-(i+.5)*1.914/5
         B(-11.431,y-.13,z,2.242,.26,.383,0x98603e,timber)
         B(-11.43,y+.007,z+.155,2.229,.009,.029,brass,metal)
      }
      B(0,3.162,8.013,25.276,6.363,.739,dark,timber)
      // Close the step below the equal-height timber return. The narrow
      // brass edge lies on the room side of the vertical plinth.
      for(let t of S){
         B(t*5.964,.26,3.428,8.682,.577,.13,0x472d1e,timber)
         B(t*5.961,.193,3.503,8.684,.082,.036,brass,metal)
      }
      B(8.777,3.258,5.754,.326,6.39,5.485,oak,timber)
      B(8.771,3.184,-2.856,7.829,6.158,.241,walnut,timber)
      for(let t of S)B(t*7.939,.39,3.363,4.874,.774,.187,0x644729,timber)
      B(7.026,3.042,3.361,3.801,6.21,.197,0x413126,timber)
      B(8.73,.452,3.348,7.779,.979,.196,0x644729,timber)
      B(12.546,3.38,-6.673,.313,6.869,7.591,oak,timber)
   })
   phase(function ceilings(){
      for(let [x,X,z,Z] of aperture){
         pad(l,x,X,z,Z,dining-.247,.097,0xb29a7f,wallpaper)
         slab(r,x,X,z,Z,dining,0x6e3720)
      }
      for(let k=0;k<35;k++){
         let x=(k-17)*.7
         l.box(x,dining-.455,-6.476,.206,.326,7.294,0xb99678,timber)
         if(k%3===1)l.pill(x+.223,dining-.397,-6.234,.12,.129,.12,bright,lamp)
      }
      for(let j=0;j<18;j++)l.box(-3.721,dining-.431,3.687+j*.231,14.324,.174,.111,oak,timber)
      for(let x of [-11.89,11.732])l.box(x,dining-.385,-6.528,.088,.066,7.411,warm,lamp)
      for(let z of [-9.86,-3.118])l.box(0,dining-.579,z,23.664,.037,.083,bright,lamp)
      r.box(0,9.621,0,24.946,.121,21.071,0x967862,wallpaper)
      r.box(0,8.019,8.067,25.033,3.424,.252,walnut,timber)
      r.box(12.53,8.013,-.441,.236,3.416,19.903,walnut,timber)
      slab(s,-12.631,1.47,-3.173,10.472,suite,0x9b6845)
      s.box(-5.518,suite+3.907,3.718,14.537,.157,13.753,0xf0ddc9,wallpaper)
      s.box(-5.662,suite+1.958,-3.087,14.34,3.938,.231,ivory,wallpaper)
   })
   for(let [j,p] of [l,r,s].entries())phase(function bank(){
      const {box:B,label}=p,h=levels[j],rise=[5.894,3.198,3.878][j],y=h+rise/2
      for(let t of S){
         const u=j===2?-1.094:-2.799,z=j===2?3.156:3.263,x=t*(j===2?1.428:1.492)
         B(x,y,(u+z)/2,.47,rise,z-u,teak,timber)
         const post=j===0?2.726:j===1?1.181:2.529
         B(x+t*post,y,(u+z)/2,j===1?1.837:1.484,rise,z-u,walnut,timber)
         if(j!==2)for(let v of [u,z]){
            const wide=j===0,mid=wide?3.197:2.581
            B(t*mid,y,v,wide?3.839:2.512,rise,.291,0x6e3c29,timber)
            B(t*mid,h+.861,v+Math.sign(v)*.157,wide?3.621:2.426,.093,.042,brass,metal)
         }
         for(let i of (j===2?[1]:[0,1]))G(t*(j===2?1.184:1.244),h,i?1.409:-1.439,-t*H,()=>{
            B(0,1.293,.045,1.802,2.606,.161,dark,timber)
            for(let v of S){
               B(v*.397,1.19,.126,.772,2.34,.071,0xa6855d,metal)
               B(v*.822,1.226,.167,.057,2.42,.113,brass,metal)
               B(v*.972,1.222,.157,.091,.23,.083,iron,metal)
               p.pill(v*.972,1.229,.207,.037,.026,.037,warm,lamp,0,H)
            }
            label(8+j,0,2.513,.156,.365,.16)
         })
      }
      for(let i of [0,1])p.pill(0,h+rise-.173,i?1.411:-1.524,.471,.094,.471,warm,lamp)
   })
   curve(d)
}


function storefront(d){
   const {G,k,phase,lobby:l,dine:r,guest:s,glass}=d
   const {box:B}=l
   function windowBay(p,x,w,v,h,y,curtain,light){
      for(let side of S){
         p.box(x+side*w*.497,y+h/2,v+.302,.206,h,.62,0xaa8e69,timber)
         if(curtain){
            const f=curtain===1?.829:.512
            p.box(x+side*(w*.489-f*.413),y+h/2,v+.611,f,h+.29,.096,light?0xe6dccc:0x79513e,sheer)
            for(let j=0;j<6;j++){
               const q=x+side*(w*.489-f*(.066+j*.146))
               p.soft(q,y+h*.5,v+.668,.17,h+.302,.237,j%2?linen:silk,sheer)
            }
         }
      }
      for(let t of [0,1])p.box(x,y+h*t,v+.314,w+.011,.127,.626,light?0xb9a18c:0x705039,inlay)
      p.box(x,y+h*.709,v+.083,w,.063,.135,0x65563e,metal)
      for(let side of S)p.box(x+side*w/6,y+h*.5,v+.09,.071,h,.132,0x594a35,metal)
      k.plane(x,y+h*.5,v+.014,w-.108,h-.093,glass)
   }
   function portal(w,x,width){
      const b=w?1.061:1.126
      const y=w?deck:-.435,z=w?-.268:-.2725
      const roof=3.29,top=2.892
      const item=(i,a,h,u,W,H,D,c)=>l.item('box',x+i*a,h,z+u,W,H,D,c,swing,w?(i===1?2:3):(i===1?1:0))
      for(let i of S){
         B(x+i*b,1.386,.006,.183,3.837,.473,0x544532,metal)
         const rise=top-y
         B(x+i*(b+(width/2-b)*.5),y+rise/2,.026,width/2-b,rise,.058,0x322a20,metal)
         B(x+i*(b+(width/2-b)*.5),y+rise/2,.246,width/2-b-.104,rise-.129,.183,walnut,timber)
         for(let j of [0,1])item(i,b*(j?.94:.06),y+rise*.5,0,.078,rise,.082,0x756049)
         for(let v of [.061,.286,rise-.071])item(i,b*.5,y+v,0,b-.027,.114,.087,brass)
         item(i,.191,1.379,0,.043,.862,.218,brass)
         item(i,.191,1.379,-.118,.065,1.157,.047,gold)
         item(i,.191,1.379,.118,.065,1.157,.047,gold)
         l.pill(x+i*.694,3.207,-1.44,.18,.102,.18,warm,lamp)
      }
      B(x,top,.013,width,.273,.389,ink,metal)
      B(x,3.151,.014,width,.286,.472,0x58442e,metal)
      B(x,4.301,.153,width,.084,.302,bronzeTone,metal)
      for(let i of [-1,1])B(x+i*width*.168,4.615,.043,.081,2.527,.126,0x554839,metal)
      k.plane(x,4.632,.066,width,2.526,glass)
      l.label(w?1:0,x,3.493,-2.565,w?2.423:3.701,.292,PI)
      l.label(w?3:2,x,3.056,.282,w?1.779:.43,.192)
   }
   const bronzeTone=0x5d5142
   for(let i=0;i<2;i++)phase(function facade(){
      G(i?west:0,0,i?0:north,i?H:0,()=>{
         const span=i?side:6.826,w=i?4.636:5.481,W=i?-north:-west
         for(let j=-1;j<=1;j++){
            const x=j*span,door=i?j===-1:j===0
            if(door)portal(i,x,w)
            else{
               windowBay(l,x,w,0,4.756,1.231,1,true)
               B(x,.721,.394,w+.011,1.051,.276,0xb59876,wallpaper)
            }
            windowBay(r,x,w,0,2.438,6.854,2,false)
            r.box(x,6.631,.443,w+.014,.448,.176,dark,timber)
            B(x,5.979,.487,w+.097,.169,.193,0xbc9d80,wallpaper)
            for(let t of S){
               let a=x+t*w/2,b=j===t?t*W:x+t*span/2
               B((a+b)/2,3.128,.519,abs(b-a),5.823,.143,0xdbc4a5,wallpaper)
               r.box((a+b)/2,8.025,.489,abs(b-a),3.249,.135,teak,timber)
            }
         }
      })
   })
   phase(function viewWindows(){
      for(let [x,z,w,a] of [[west,0,4.657,H],[west,5.898,4.657,H],[-6.981,-north,5.513,PI]])G(x,0,z,a,()=>{
         windowBay(s,0,w,0,2.907,104.127,2,true)
         s.box(0,suite+.251,.388,w+.134,.514,.229,ivory,wallpaper)
         s.box(0,suite+3.632,.361,w+.179,.395,.357,ivory,wallpaper)
      })
      for(let [z,Z] of [[-3.17,-2.332],[2.33,3.571],[8.224,10.358]])s.box(-12.486,suite+1.922,(z+Z)/2,.251,3.854,Z-z,ivory,wallpaper)
      for(let [x,X] of [[-12.593,-9.732],[-4.232,-1.496]])s.box((x+X)/2,suite+1.921,10.452,X-x,3.844,.244,ivory,wallpaper)
   })
}
function seat(p,x,y,z,a,w,d,c,soft=true){
   p.G(x,y,z,a,()=>{
      const {box:B}=p
      for(let t of S)for(let v of S)B(t*(w*.5-.067),.19,v*(d*.5-.056),.05,.368,.05,dark,timber,0,.084*v,0)
      if(!soft){
         p.soft(0,.419,0,w,.123,d,c,velvet)
         p.soft(0,.763,-d*.446,w,.328,.083,c,velvet,0,-.078)
         for(let t of S)B(t*w*.451,.576,-d*.423,.046,.639,.048,walnut,timber)
         B(0,.933,-d*.445,w,.047,.076,teak,timber)
         return
      }
      const n=max(1,round(w/.846)),W=(w-.173)/n
      p.soft(0,.266,0,w,.32,d,c,velvet)
      p.soft(0,.677,-d*.396,w,.583,.21,c,velvet,0,-.117)
      for(let t of S)p.soft(t*(w*.5-.065),.547,0,.167,.421,d*.947,c,velvet)
      for(let i=0;i<n;i++){
         let q=(i+.5-n/2)*W
         p.soft(q,.446,.077,W-.013,.155,d-.173,c,pillow)
         p.soft(q,.702,-d*.214,W-.029,.463,.23,i%2?c:linen,pillow,0,-.195,.028*cos(i*4.62))
      }
      if(n>1)for(let t of S)p.soft(t*(w*.5-.381),.743,.034,.463,.445,.178,t>0?silk:0x9c7451,pillow,t*.313,-.336,t*.154)
   })
}
function candle(p,x,y,z,w){
   p.pill(x,y+.054,z,w,.11,w,0xd1ac73,metal)
   p.pill(x,y+.094,z,w*.78,.057,w*.78,bright,lamp)
   p.ball(x,y+.156,z,.027,.093,.033,0xffbc53,lamp)
}
function vase(p,x,y,z,s){
   p.pill(x,y+.126*s,z,.207*s,.251*s,.207*s,0x62755a,metal)
   for(let j=0;j<11;j++){
      const u=j*2.412,t=.218+.219*(j%4)/4
      const X=x+s*t*sin(u),Y=y+(.628+.298*cos(j*5.194))*s,Z=z+s*t*cos(u)
      p.rod(x,y+.174*s,z,X,Y,Z,.009*s,moss)
      p.soft(X,Y,Z,.194*s,.439*s,.024*s,j%2?0x4c7339:0x32612c,velvet,u,.743)
   }
}
function tableLamp(p,x,y,z,h){
   const w=.541*h
   p.pill(x,y+.017,z,w*.426,.044,w*.426,dark,metal)
   p.pill(x,y+h*.382,z,.026,h*.745,.026,brass,metal)
   p.item('cone',x,y+h*.815,z,w,h*.39,w,0xffd699,lamp)
   p.pill(x,y+h*.643,z,w*.946,.022,w*.946,0x754412,metal)
}
function cupboard(p,x,y,z,a,w,h,n,seed){
   const {G,box:B}=p
   G(x,y,z,a,()=>{
      B(0,h*.5,0,w+.327,h+.379,.196,walnut,timber)
      B(0,h*.5,.111,w+.105,h+.116,.099,brass,metal)
      B(0,h*.5,.172,w,h,.057,0xf5a247,lamp)
      const shift=seed*3.443
      for(let i=0;i<=n;i++){
         const Y=i*h/n
         B(0,Y,.262,w,.055,.321,brass,metal)
         if(i===n)break
         const m=floor(w/.151)
         for(let j=0;j<m;j++){
            const r=.5+.5*sin(j*56.8-i*2.131+shift)
            const X=(j+.5-m/2)*w/m,H=h/n*(.642+.244*r),c=[0x823921,0xb07b3a,0x2a4c41,0x2a3133,0x484426][(i+j*3)%5]
            p.item('bottle',X,Y+H*.5,.252,.097,H,.098,c,metal)
            B(X,Y+H*.348,.298,.082,H*.292,.011,j%2?0xf6ead3:0xd7b78d,plain)
            B(X,Y+H-.023,.252,.038,.057,.036,j%3?0xa18a58:0x851929,metal)
            if(j%3===0){
               B(X,Y+H*.371,.309,.063,H*.064,.006,i%2?wine:0x364452,timber)
               B(X-.024,Y+H*.567,.297,.009,H*.245,.007,0xbfad7d,metal)
            }
         }
      }
      for(let t of [-.5,-.163,.163,.5])B(w*t,h*.5,.323,.033,h,.135,0x4f3620,metal)
      for(let i=1;i<=n;i++){
         B(0,i*h/n-.036,.201,w-.081,.016,.057,0xffcc7e,lamp)
      }
   })
}
function stool(p,x,y,z,a,c){
   p.G(x,y,z,a,()=>{
      for(let t of S)for(let v of S)p.box(t*.189,.354,v*.177,.032,.706,.033,iron,metal)
      p.soft(0,.718,0,.433,.104,.437,c,velvet)
      p.soft(0,.985,-.207,.418,.259,.071,c,velvet)
      for(let q of S)p.box(q*.179,.793,-.205,.025,.509,.036,brass,metal)
      p.box(0,.211,.184,.392,.027,.042,brass,metal)
   })
}


function lobby(d){
   const {phase,G,lobby:p}=d
   const {box:B,soft:Sofa}=p
   phase(function checkIn(){
      G(11.728,raised,-6.467,-H,()=>{
         B(0,2.466,-.118,6.753,5.076,.379,0xdbbf98,wallpaper)
         B(0,1.367,.121,6.072,2.794,.253,0x582b1c,timber)
         B(0,2.828,.14,6.131,.166,.367,dark,timber)
         B(0,2.737,.27,5.791,.035,.056,0xffc486,lamp)
         B(0,2.917,.145,6.095,.025,.068,0xf5ba75,lamp)
         for(let i=-34;i<=34;i++){
            const x=i*.084
            B(x,1.34,.26,.019,2.672,.036,i%3?0x693520:0x4e2417,timber)
         }
         B(0,.063,1.692,3.121,.126,.523,0xefa659,lamp)
         B(0,.59,1.692,3.256,.964,.773,0x854329,timber)
         B(0,1.09,1.692,3.271,.071,.788,walnut,timber)
         for(let i=-24;i<=24;i++)B(i*.066,.57,2.085,.015,.912,.02,0x64361e,timber)
         for(let x of [-.661,.506]){
            B(x,1.142,1.659,.323,.026,.253,ink,metal)
            B(x,1.253,1.722,.314,.226,.027,dark,metal,0,-.317)
         }
         vase(p,1.311,1.128,1.684,.81)
         p.label(0,0,1.672,.299,2.676,.237)
      })
      seat(p,8.187,raised,-3.74,PI,2.808,.788,0xb3987f)
      seat(p,7.226,raised,-9.308,0,2.93,.741,linen)
      B(7.184,raised+.705,-8.845,2.524,.091,.749,oak,timber)
      for(let t of S)B(7.184+t*1.128,raised+.326,-8.845,.061,.661,.656,teak,timber)
      tableLamp(p,8.156,raised+.755,-8.926,.665)
      B(5.31,raised+2.564,-3.115,.469,5.33,.468,ivory,wallpaper)
   })
   phase(function lounge(){
      const f=raised
      B(-7.518,f+.008,-5.834,6.577,.014,4.778,0xc3ae90,carpet)
      seat(p,-11.362,f,-5.628,H,2.904,1.069,ivory)
      seat(p,-7.28,f,-9.485,0,3.195,.799,linen)
      seat(p,-7.311,f,-3.741,PI,3.429,1.051,ivory)
      seat(p,-11.382,f,.058,H,2.423,.88,0xd6c1a8)
      for(let i of S){
         seat(p,-9.041+i*.329,f,-.326,-H+i*.183,.523,.561,0x4a3024,false)
         seat(p,-7.317+i*.641,f,-5.559,0,.638,.606,0x9a7050,false)
      }
      B(-7.264,f+.329,-4.908,2.688,.306,.824,teak,timber)
      B(-7.261,f+.509,-4.906,2.746,.088,.914,0xaa7448,timber)
      vase(p,-7.624,f+.556,-4.927,.324)
      for(let i=0;i<3;i++)B(-6.651,f+.568+i*.039,-4.858,.298,.037,.223,i%2?ivory:zinc,plain,.028*i)
      B(-10.221,f+.738,-.271,1.096,.073,1.321,walnut,timber)
      p.pill(-10.221,f+.343,-.271,.132,.694,.132,0x281e1a,metal)
      candle(p,-10.247,f+.779,-.211,.127)
      tableLamp(p,-11.313,f,-8.621,1.614)
      for(let i of S){
         B(-10.9,f+.387,-5.612+i*2.391,.588,.763,.636,dark,timber)
         tableLamp(p,-10.886,f+.775,-5.61+i*2.378,.677)
      }
      for(let z of [-3.036,2.712]){
         B(-5.231,3.379,z,.493,5.273,.468,0xe8caa7,wallpaper)
         B(-5.226,1.124,z,.547,.423,.509,walnut,timber)
      }
      G(-5.043,f,-.129,-H,()=>{
         B(0,.52,1.329,4.538,1.063,.636,0x46291d,timber)
         B(0,1.093,1.312,4.76,.128,.756,0x40261c,metal)
         B(0,1.028,1.697,4.634,.027,.024,0xf9bd76,lamp)
         p.rod(-2.131,.291,1.797,2.13,.291,1.797,.032,brass,metal)
         for(let i=-3;i<=3;i++)stool(p,i*.633,0,2.128,PI,0x097441)
         for(let i=0;i<3;i++)candle(p,i*1.733-1.73,1.163,1.28,.109)
      })
   })
   phase(function barCabinet(){cupboard(p,-5.016,raised+1.148,-.074,-H,3.711,2.213,6,11)})
   phase(function flameGallery(){
      G(-3.091,deck,7.482,PI,()=>{
         B(0,2.766,0,11.481,5.788,.332,teak,timber)
         B(0,1.534,.201,10.943,3.092,.174,0x241f1f,metal)
         B(0,3.131,.286,10.881,.041,.087,0xffc88a,lamp)
         B(0,.337,.459,10.894,.619,.493,0x3a2a22,metal)
         B(0,.916,.312,3.937,.609,.069,0xff9e47,burn)
         for(let i=0;i<29;i++){
            const x=(i-14)*.344
            if(abs(x)<2.137)p.soft(x,.699,.491,.293,.168,.127,i%2?0x5b3520:0x2f2422,plain,i*.641)
            else if(i%3)candle(p,x,.657,.521,.131)
         }
      })
      for(let i=0;i<3;i++){
         let x=-6.871+i*2.691
         seat(p,x,deck,6.386,PI,1.981,.878,0x745449)
         B(x,deck+.017,5.951,2.479,.028,2.392,0x795f52,carpet)
         for(let t of S){
            const u=x+t*.623
            p.pill(u,deck+5.691,4.612,.211,.109,.211,warm,lamp)
            B(u,deck+.729,6.763,.424,.104,.339,0x573623,timber)
            for(let n of [-1,0,1])candle(p,u+n*.136,deck+.782,6.812+(n%2)*.079,.087)
         }
         B(x+1.14,deck+.241,6.313,.324,.486,.56,dark,timber)
         candle(p,x+1.145,deck+.489,6.369,.136)
      }
      for(let t of S)seat(p,1.41+t*.479,deck,6.234,PI+t*.37,.712,.858,0x675041)
      p.pill(1.442,deck+.211,5.674,.665,.446,.665,walnut,timber)
      candle(p,1.477,deck+.439,5.64,.129)
      p.label(1,2.712,2.716,3.425,2.462,.217)
      p.label(4,-2.946,2.623,3.429,1.184,.198)
   })
}
const aspects=[.713,1.052,.521,.795,.809,.573,.472,.756,1.281,.492,.663,.483,1.63,1.601,1.477,1.513,1.337,1.252,.811,.776,.875,.765,.831,.754,.75,.75,.75,.75,.75,.75]
function picture(p,x,y,z,w,h,i){
   const c=[brass,walnut,ink,gold][i%4]
   p.box(x,y,z,w,h,.066,c,metal)
   p.box(x,y,z+.041,w-.031,h-.036,.017,ink,plain)
   p.box(x,y,z+.059,w-.064,h-.073,.023,0xe9dfcf,plain)
   const W=min(w-.109,(h-.116)*aspects[i]),H=W/aspects[i]
   p.item('box',x,y,z+.078,W,H,.013,ivory,photo,i)
}
function salonWall(p,x,z,a,w,i,n=7){
   const {G,box:B}=p
   G(x,dining,z,a,()=>{
      B(0,1.532,-.074,w,3.153,.159,0xe4caab,wallpaper)
      B(0,.627,.015,w,1.214,.074,0x512717,timber)
      B(0,1.218,.067,w,.083,.105,0x6d3e25,timber)
      B(0,1.275,.058,w,.024,.092,0xffce91,lamp)
      B(0,.105,.068,w,.189,.086,dark,timber)
      B(0,3.031,.044,w,.087,.131,silk,inlay)
      for(let j=0;j<n;j++){
         const X=w*((j+.5)/n-.5),W=w/n-.082
         B(X,.648,.055,W,1.021,.043,0x341c14,timber)
         B(X,.656,.086,W-.084,.863,.042,0x502715,timber)
         const ind=(7*j+i)%30
         const tall=(j+i)%3===1&&W>.589
         if(tall)picture(p,X,2.154,.072,W,1.475,ind)
         else{
            picture(p,X,1.705,.071,W,.688,ind)
            picture(p,X,2.511,.072,W,.773,(ind+3)%30)
         }
      }
   })
}
function table(p,x,z,width,depth,f,rise=dining){
   const {box:B,pill:P}=p
   P(x,rise+.067,z,.429,.083,.429,dark,metal)
   P(x,rise+.399,z,.096,.667,.096,brass,metal)
   B(x,rise+.751,z,width,.081,depth,0x653828,timber)
   for(let t of S){
      const X=x+t*(width*.5-.189)
      P(X,rise+.804,z,.272,.024,.272,snow,plate)
      P(X,rise+.821,z,.211,.012,.211,ivory,plate)
      B(X,rise+.849,z,.074,.041,.156,snow,velvet,0,.027,t*.26)
      for(let u of S){
         B(X,rise+.809,z+u*.19,.212,.012,.014,silver,metal)
         B(X-t*.095,rise+.816,z+u*.19,.046,.016,.031,silver,metal)
      }
      P(X-t*.152,rise+.831,z+t*.179,.022,.082,.024,silver,metal)
      p.item('cup',X-t*.152,rise+.893,z+t*.179,.089,.079,.086,0xe4e0d1,metal)
   }
   candle(p,x,rise+.797,z,.096)
}
function restaurant(d){
   const {phase,G,dine:p}=d
   const {box:B,pill:P}=p,f=dining
   for(let side of S)phase(function paneledDividers(){
      for(let [x,X] of [[1.478,3.985],[6.325,12.419]]){
         const u=side*(x+X)*.5
         salonWall(p,u,-2.731,0,X-x,side>0?22:10,x>6?6:3)
         salonWall(p,u,-2.879,PI,X-x,side>0?15:3,x>6?6:3)
      }
      for(let [z,Z] of [[-10.378,-7.749],[-5.209,-2.719]]){
         salonWall(p,side*4.189,(z+Z)*.5,side*H,Z-z,side>0?12:16,3)
         salonWall(p,side*4.037,(z+Z)*.5,-side*H,Z-z,side>0?25:5,3)
      }
      for(let [x,X] of (side<0?[[3.58,5.632],[7.836,12.411]]:[[3.58,8.376],[10.827,12.388]])){
         salonWall(p,side*(x+X)*.5,3.392,PI,X-x,9+side,max(2,floor(X-x)))
         salonWall(p,side*(x+X)*.5,3.517,0,X-x,12-side,max(2,floor(X-x)))
      }
      for(let x of [side*4.126,side*12.353]){
         B(x,f+2.963,-6.492,.265,.201,2.663,dark,timber)
         if(abs(x)<7)for(let t of S){
            B(x,f+1.419,-6.482+t*1.251,.268,2.864,.152,0x472218,timber)
            B(x,f+2.712,-6.482+t*1.246,.359,.112,.251,brass,metal)
         }
      }
      B(side*5.16,f+2.978,-2.798,2.625,.311,.338,walnut,timber)
      for(let t of S)B(side*5.162+t*1.167,f+1.416,-2.806,.128,2.828,.237,teak,timber)
   })
   for(let j=0;j<3;j++)phase(function salon(){
      const x=j===1?10.588:-10.737,z=j===2?.318:-6.343,t=j===1?-1:1,c=j===2?cobalt:j?0xc7a679:wine
      seat(p,x-t*.824,f,z,t*H,4.707,.734,c)
      for(let [i,q] of tableRows[1].filter(q=>q.j===j).entries()){
         table(p,q.x,q.z,.971,1.036,q.f)
         seat(p,q.x+t*.813,f,q.z,-t*H,.513,.516,c,false)
         if(i>=3)seat(p,q.x-t*.813,f,q.z,t*H,.513,.516,c,false)
      }
      const u=x+1.982*t
      p.halo(u,f+2.427,z,2.175,.904,0xe0c09b)
      p.halo(u,f+2.479,z,2.247,1.824,dark)
      p.halo(u,f+2.403,z,2.056,.644,0xffdb9c)
      for(let i=0;i<12;i++){
         const a=i*Tau/12,x=u+.991*sin(a),v=z+.991*cos(a)
         P(x,f+2.386,v,.071,.081,.071,0xfce9c4,lamp)
      }
      for(let i=0;i<3;i++){
         const X=u+.947*sin(i*Tau/3),Z=z+.947*cos(i*Tau/3)
         p.rod(u,f+2.67,z,X,f+2.472,Z,.022,ink)
      }
      P(u,f+2.896,z,.038,.456,.038,ink,metal)
      for(let i of S)B(u,f+3.099,z+i*2.366,5.326,.182,.173,0xf1dcc7,inlay)
   })
   phase(function goldBar(){
      cupboard(p,0,f+.963,-10.164,0,5.391,1.96,5,61)
      B(0,f+.538,-8.122,6.484,1.063,.911,0x996335,timber)
      B(0,f+1.104,-8.113,6.711,.112,.972,brass,metal)
      for(let i=-28;i<=28;i++)B(i*.111,f+.534,-7.653,.045,.927,.036,brass,metal)
      for(let i=-4;i<=4;i++){
         stool(p,i*.633,f,-7.217,PI,0x551b22)
         if(i%2)candle(p,i*.63,f+1.162,-8.084,.13)
      }
      p.label(13,0,f+2.88,-9.683,1.319,.194)
      p.label(1,0,f+3.012,-5.979,2.125,.263)
      B(0,f+3.001,-6.021,2.221,.327,.081,dark,timber)
      for(let x of [-3.669,3.667])B(x,f+3.03,-6.368,.047,.023,7.518,bright,lamp)
   })
   phase(function billiards(){
      for(let s of S){
         G(10.108*s,f,-10.237,0,()=>{
            picture(p,0,2.259,0,.986,1.174,s>0?14:8)
            picture(p,-s*.714,2.507,0,.367,.622,s>0?22:21)
            picture(p,-s*.715,1.913,0,.373,.476,s>0?9:17)
         })
      }
      G(-12.175,f,-2.861,H,()=>{
         picture(p,0,2.32,0,.839,1.093,22)
         picture(p,-.068,1.269,0,.919,.918,26)
      })
      salonWall(p,12.295,.317,-H,5.914,19,7)
      salonWall(p,3.923,.241,H,5.607,8,6)
      salonWall(p,-3.922,.241,-H,5.641,27,6)
      salonWall(p,-5.113,7.698,PI,13.63,7,13)
      p.label(14,9.601,f+2.849,3.597,1.619,.183)
      B(9.601,f+2.909,3.485,2.451,.454,.191,walnut,timber)
      G(8.341,f,.271,H,()=>{
         B(0,.014,0,3.782,.023,5.432,0x673345,carpet)
         for(let t of S)for(let s of S){
            P(.667*t,.373,1.294*s,.16,.683,.16,walnut,timber)
            p.ball(.667*t,.428,1.294*s,.229,.252,.229,0x774728,timber)
            P(.667*t,.144,1.294*s,.208,.077,.208,brass,metal)
         }
         B(0,.743,0,1.733,.267,3.158,0x381b14,timber)
         B(0,.89,0,1.573,.055,2.967,purple,velvet)
         for(let t of S){
            B(.843*t,.903,0,.146,.134,3.207,walnut,timber)
            B(0,.903,t*1.526,1.573,.134,.164,walnut,timber)
            for(let s of [-1,0,1])P(.754*t,.971,s*1.434,.132,.013,.132,ink,plain)
            for(let i=-4;i<5;i++)B(.844*t,.978,i*.313,.021,.009,.021,silver,metal)
         }
         if(tableGame){
            const g=groupData.get(d.k.parent)
            g.k=d.k;g.T=d.k.T;g.m={}
            tableGame.poolBatch(g)
         }
         p.ball(0,2.469,0,.696,.559,.696,0x9917bc,lamp)
         for(let i=0;i<5;i++)p.item('halo',0,2.47,0,.721,.612,.249,brass,metal,-1,i*PI/5)
         P(0,2.886,0,.083,.469,.081,brass,metal)
      })
      seat(p,-8.642,f,7.028,PI,5.698,.868,0x4d2917)
      for(let x of [-10.114,-7.183]){
         tableLamp(p,x,f,6.575,1.434)
         B(x,f+.338,6.212,1.339,.318,.664,walnut,timber)
         candle(p,x,f+.502,6.23,.134)
      }
   })
}


function guestRoom(d){
   const {guest:p,phase,G}=d,{box:B,soft:C,pill:P}=p,f=suite
   phase(function sleeping(){
      B(-5.031,f+1.911,1.744,.267,3.86,5.089,ivory,wallpaper)
      B(-5.022,f+1.963,7.519,.288,3.931,2.722,ivory,wallpaper)
      B(-3.342,f+1.948,8.811,3.614,3.861,.268,marble,inlay)
      B(-1.681,f+1.966,5.912,.237,3.921,5.879,ivory,inlay)
      B(-3.407,f+1.899,3.132,3.571,3.839,.174,ivory,wallpaper)
      for(let [x,X] of [[-12.447,-10.337],[-7.966,-4.983]])B((x+X)/2,f+1.931,2.858,X-x,3.866,.219,ivory,wallpaper)
      B(-9.136,f+3.263,2.849,2.415,1.158,.239,ivory,wallpaper)
      B(-9.127,f+2.657,2.856,2.465,.116,.293,walnut,timber)
      for(let x of [-10.348,-7.953])B(x,f+1.305,2.839,.129,2.623,.31,walnut,timber)
      B(-8.631,f+.009,-.248,5.396,.018,4.709,0xd8c4ad,carpet)
      // Walnut headboard floats off the wall above a perimeter cove.
      G(-5.263,f,.388,-H,()=>{
         B(0,1.667,.041,2.381,3.188,.058,0xfbd69b,lamp)
         B(0,1.625,.118,2.241,3.081,.22,walnut,timber)
         for(let j=0;j<3;j++)for(let t of S)
            B(.546*t,.551+.997*j,.246,1.058,.948,.074,j%2?0x62381e:0x523422,timber)
         C(0,.241,1.383,2.063,.369,2.144,dark,leather)
         C(0,.431,1.411,2.097,.312,2.223,ivory,velvet)
         p.item('duvet',0,.624,1.557,2.138,.326,2.044,snow,pillow)
         p.item('duvet',.112,.729,2.113,2.191,.191,.754,0x714c36,velvet,-1,-.109,-.118)
         for(let t of S){
            for(let j of [0,1])C(t*.477,.794+j*.145,.671,.941,.241,.612,0xfff5e2,pillow,.062*t,.1)
            C(t*.954,.718,1.458,.077,.092,1.557,0xeee4cd,pillow)
            B(t*1.414,.319,.441,.637,.579,.658,teak,timber)
            B(t*1.414,.57,.446,.653,.104,.666,0x473226,timber)
            B(t*1.414,.416,.789,.141,.035,.022,brass,metal)
            tableLamp(p,t*1.418,.626,.459,.678)
            p.rod(t*.888,1.528,.249,t*.876,1.511,.618,.018,iron,metal)
            P(t*.878,1.482,.627,.102,.104,.102,ink,metal)
         }
      })
      seat(p,-11.466,f,1.798,2.053,.931,.882,0xab866b)
      P(-10.709,f+.281,1.677,.54,.545,.54,0x573920,timber)
      vase(p,-10.712,f+.554,1.706,.33)
      B(-8.094,f+1.391,-2.938,1.926,1.198,.076,ink,metal)
      B(-8.094,f+1.386,-2.889,1.856,1.137,.033,0x34434d,mirror)
      p.label(7,-8.109,f+1.411,-2.861,1.218,.155)
      for(let x of [-10.244,-7.652,-5.336]){
         B(x,f+3.775,-.096,.188,.271,5.592,0xd6c8ac,wallpaper)
         P(x+.225,f+3.801,-.032,.162,.087,.162,warm,lamp)
      }
      B(-5.061,f+3.217,-1.91,.301,1.332,2.219,ivory,wallpaper)
      for(let z of [-2.883,-.811])B(-5.011,f+1.308,z,.299,2.621,.144,walnut,timber)
      p.label(11,-4.795,f+1.479,-.569,.448,.173,H)
      B(-3.154,f+1.931,-.972,3.399,3.863,.208,0x937055,timber)
      B(.004,f+1.968,-2.883,9.624,3.942,.229,teak,timber)
      B(1.392,f+1.982,-2.027,.238,3.952,2.027,oak,timber)
      B(-.267,f+1.964,3.217,3.284,3.969,.146,teak,timber)
      p.label(7,-.314,f+1.523,-2.758,1.827,.178)
   })
   phase(function diningRoom(){
      B(-9.632,f+.008,6.572,4.83,.012,5.978,linen,carpet)
      seat(p,-11.304,f,6.419,H,2.868,1.019,ivory)
      B(-9.618,f+.249,6.564,1.012,.39,1.623,teak,timber)
      B(-9.618,f+.473,6.561,1.055,.084,1.659,oak,timber)
      vase(p,-9.596,f+.526,6.088,.546)
      for(let j=0;j<4;j++)B(-9.609,f+.543+j*.038,6.858,.284,.038,.427,[dark,ivory,amber,iron][j],plain,.119*j)
      B(-6.711,f+.718,8.218,1.002,.128,1.547,0xd3b388,timber)
      for(let t of S){
         B(-6.712,f+.329,8.212+t*.671,.918,.662,.063,0xb99166,timber)
         for(let s of S)seat(p,-6.737+t*.783,f,8.258+s*.396,-t*H,.487,.541,linen,false)
      }
      vase(p,-6.689,f+.782,8.247,.527)
      P(-6.711,f+3.191,8.246,.028,1.652,.028,iron,metal)
      p.item('lens',-6.711,f+2.392,8.246,.824,.817,.824,0x272324,metal)
      P(-6.711,f+2.39,8.247,.774,.022,.774,bright,lamp)
      G(-5.224,f,6.977,-H,()=>picture(p,0,1.656,0,.921,1.194,11))
      B(-3.253,f+.021,5.974,3.248,.039,5.393,marble,inlay)
      B(-2.399,f+.426,5.21,.865,.851,3.088,0xe2c9aa,inlay)
      B(-2.454,f+.898,5.217,.817,.106,3.111,marble,inlay)
      B(-1.906,f+1.707,5.218,.061,1.252,3.062,silver,metal)
      B(-1.959,f+1.712,5.217,.036,1.194,3.012,silver,mirror)
      for(let t of S){
         C(-2.461,f+.971,5.21+t*.768,.591,.104,.694,snow,plate)
         P(-2.114,f+1.093,5.22+t*.77,.032,.309,.032,silver,metal)
         B(-2.234,f+1.239,5.218+t*.768,.226,.039,.052,silver,metal)
         C(-2.662,f+.344,5.231+t*.743,.539,.194,.357,ivory,velvet)
      }
      C(-3.419,f+.342,7.987,2.34,.641,1.152,marble,inlay)
      C(-3.438,f+.682,7.991,2.363,.153,1.177,ivory,inlay)
      C(-3.459,f+.757,7.987,2.078,.063,.882,0xb6c3bd,mirror)
      for(let i=0;i<3;i++)C(-4.167,f+.789+i*.114,8.317,.471,.121,.327,snow,velvet)
   })
}
function distant(k){
   for(let i=0;i<2;i++)k.group(i?west:0,0,i?0:north,i?H:0,()=>{
      for(let j=-1;j<=1;j++){
         const W=i?4.636:5.481,x=j*(i?side:6.826)
         k.box(x,3.053,.798,W+.11,6.961,.122,0x474646)
         k.box(x,7.984,.647,W+.143,2.801,.164,0x363632)
         if(i?j===-1:j===0){
            k.box(x,1.324,.227,2.306,3.344,.174,ink)
            for(let t of S)k.box(x+.57*t,1.583,.121,1.044,2.413,.117,0x765b40)
         }
      }
   })
}
function build(k,b,lod=0){
   if(lod>1)return
   k.group(b.x,base,b.z,b.ry,()=>{
      if(lod){distant(k);return}
      const d=builders(k,b)
      structure(d);storefront(d);lobby(d);restaurant(d);guestRoom(d)
      d.phase(function present(){d.finish()})
   })
}
window.EditionHotel={stop,get tableGame(){return tableGame},shell,dial,people,path,door:gate,room,low,levels,lift,stairs:{sw,sz,ri,ro,run,steps,stairAt}}
const L=window.Landmarks||={}
L.edition={label:'The New York EDITION',bins:[],lon:-73.98735876660523,lat:40.741276957935916,north:29,
   w:25.76,depth:21.763,h:121.4,nearRange:59,midRange:401,phased:true,absoluteY:true,
   init,walk,block,build,prepareView:monitor}
})()
