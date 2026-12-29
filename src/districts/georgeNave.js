'use strict'
// St. George's Episcopal Church. The doorway center at Rutherford Place
// is the local origin. Looking down the center aisle is local -Z.
// Sources, playable routes and reconstruction limits in research/georgeNave.md.
;(()=>{
const L=window.Landmarks||={}
const {PI:pi,abs,min,max,cos,sin,sqrt,atan2,hypot,round,floor,ceil,exp}=Math
const tau=pi*2,half=pi*.5,S=[-1,1],eye=1.655
const phase=(k,...jobs)=>{if(k.phases)k.phases(...jobs);else for(let f of jobs)f()}
const clamp=(a,b,t)=>min(b,max(a,t))
const smooth=(a,b,t)=>{let v=clamp(0,1,(t-a)/(b-a));return v*v*(3-2*v)}
const X=489.035,Z=-1842.065,A=1.6360894189,C=cos(A),W=sin(A)
const world=(x,z)=>[X+C*x+W*z,Z+C*z-W*x]
const local=(x,z)=>[C*(x-X)-W*(z-Z),W*(x-X)+C*(z-Z)]
const wall=0xd4c7ad,soft=0xe1d9c4,pale=0xf3e6ce,ivory=0xe8ddbe,
   slate=0x43474c,black=0x17191a,bronze=0x544432,rail=0x29302e,
   cream=0xfbeac6,brass=0xb88b4a,gold=0xf3be5c,oak=0x945534,
   teak=0x743923,walnut=0x5c2d20,mahog=0x51251a,shadow=0x2f1a17,
   dark=0x251510,red=0x9b2830,silk=0x871b25,navy=0x223444,wine=0x68121e,
   glass=0x354247,rock=0x8b6355,brown=0x725045,rose=0xaf8b78,
   dove=0xc8bcad,ash=0x948476,lead=0x50493f,pipe=0xb8afb0
const SOLID=0,WOOD=1,METAL=2,BRIGHT=3,WINDOW=4,TILE=5,CARPET=6,
   OAK=7,PAPER=8,PLASTER=9,KEY=10,DOOR=11,CANDLE=12
const deck=1.066,choir=deck+.498,altar=choir+.328,gallery=deck+4.627
const stairAt=-16.665,stairEnd=-8.632,stairLeft=9.924,stairRight=11.617,risers=26
const stairRun=(stairEnd-stairAt)/risers,rise=(gallery-deck)/risers
const leaves=[-3.809,0,3.809],bays=Array.from({length:7},(_,i)=>-9.533-5.045*i)
const trusses=Array.from({length:8},(_,i)=>-7.036-5.045*i)
const pewRows=Array.from({length:23},(_,i)=>-10.267-.978*i-(i>=11?1.718:0))
const steps=6,tread=.31,entryFront=2.766,entryBack=entryFront-tread*steps
const houses=new WeakMap(),cache=new WeakMap()
const organAt=[5.267,-39.294],musicPoint=world(...organAt)
let datum=8.339821875
function init(k,b){datum=k.height(b.x,b.z)}

const floorBoxes=[],upperBoxes=[],benches=[],people=[]
function fixed(x,z,w,d,g=false,r=.083){
   ;(g?upperBoxes:floorBoxes).push([x,z,w*.5+r,d*.5+r])
}
function bench(x,z,w,y=deck,g=false){
   benches.push({x,z,w,y,g})
   fixed(x,z,w,.613,g,.058)
}
function plan(){
   for(let s of S){
      for(let [j,z] of pewRows.entries()){
         bench(s*3.736,z,5.284)
         const short=j<8
         bench(s*(short?9.091:9.551),z,short?1.002:1.914)
      }
      for(let z of trusses.slice(0,7))fixed(s*8.273,z,.384,.368)
      for(let j=0;j<17;j++)bench(s*10.773,-18.191-.967*j,1.731,gallery,true)
      fixed(s*6.357,-35.264,.131,2.546,true)
      fixed(s*5.409,-2.643,.843,2.159)
      fixed(s*9.154,-39.493,5.294,5.878)
      fixed(s*4.711,-43.172,1.124,3.451)
   }
   fixed(-4.862,-36.007,1.737,1.538)
   fixed(4.749,-36.062,1.097,.846)
   fixed(0,-47.436,3.304,1.282)
   fixed(0,-46.132,1.013,.432)
   fixed(0,-1.841,11.423,2.426,true)
   fixed(organAt[0],organAt[1],1.118,2.077)
   fixed(4.414,-39.294,.413,1.308)
   // A group of congregants, placed along the seats facing the apse.
   for(let [x,i] of [[-2.772,7],[2.019,14],[2.726,14],[-5.384,17],[-4.72,17],[4.911,19],[-2.678,21],[9.944,20]]){
      people.push([x,pewRows[i]-.061,deck,pi,.429,'diner'])
   }
}
plan()
function inside(x,z){
   const u=abs(x)
   if(z< -51.605||u>=16.886||z>0)return false
   if(z< -47.414)return x>10.612||x*x+(z+44.839)**2<6.783**2
   if(z< -43.021)return x> -10.894
   if(z< -28.53)return x> -12.532
   return u<(z< -6.949?12.536:13.618)
}
function stairLevel(z){
   return deck+clamp(0,risers,ceil((z-stairAt)/stairRun))*rise
}
function walk(x,z,y){
   const u=abs(x),feet=y-eye
   if(u>13.649||z< -51.654||z>entryFront+.021)return null
   if(z>0){
      if(u>5.806)return null
      return deck/steps*clamp(1,steps,ceil((entryFront-z)/tread))
   }
   if(!inside(x,z))return null
   if(u>=stairLeft&&u<=stairRight&&z>=stairAt&&z<stairEnd)return stairLevel(z)
   const upper=u>8.258&&z>=-35.681||z>=-8.587
   if(feet>deck+2.826&&upper)return gallery
   if(z> -36.709)return deck
   if(z> -37.762)return deck+.166*ceil((-36.709-z)/.351)
   if(z> -44.257)return choir
   if(z> -44.989)return choir+.164*ceil((-44.257-z)/.366)
   return altar
}
function block(x,z,y){
   const u=abs(x)
   if(u>17.26||z>2.989||z< -57.229)return false
   const feet=y-eye
   if(z>0){
      if(u>14.019)return false
      if(u>5.774)return z<.62||abs(z-2.671)<.149||u<6.03&&z<2.837
      return abs(u-1.905)<.187&&z<2.874
   }
   if(z< -47.386){
      if(x>=10.648)return x<=16.899&&z>(x>12.241?-57.222:-55.041)
      if(x*x+(z+44.829)**2>6.932**2)return false
   }else if(!inside(x,z))return false
   const stairZone=z>=stairAt-.107&&z<=stairEnd+.027&&u>=stairLeft-.141&&u<=stairRight+.151
   if(stairZone){
      return u<stairLeft+.108||u>stairRight-.095
   }
   const high=feet>deck+2.833
   if(z> -6.989&&u>6.092||u>11.787)return true
   if(z> -.94){
      if(high)return true
      if(!leaves.some(v=>abs(x-v)<1.273))return true
   }
   if(z> -2.159&&z< -.783&&!high&&leaves.some(v=>abs(abs(x-v)-1.161)<.241))return true
   if(high){
      if(z< -35.521)return true
      if(z< -8.373&&u<8.522)return true
      if(z< -16.619&&z> -16.826&&u>9.861)return true
   }else{
      if(z< -6.316&&z> -7.04&&u<6.171&&!leaves.some(v=>abs(x-v)<1.308))return true
      if(z< -35.44&&u>6.327)return true
      if(z< -41.8&&u>5.249)return true
      if(z< -45.446&&x*x+(z+44.812)**2>5.938**2)return true
      if(z< -49.874)return true
   }
   for(let [a,b,w,d] of high?upperBoxes:floorBoxes){
      if(abs(x-a)<w&&abs(z-b)<d)return true
   }
   return false
}

// Leaded panes use painted quarries with individual glass variation.
// The same sheet carries the exterior clock face and the inlaid floor.
function paper(k){
   const map=k.tex(2048,1024,g=>{
      const ink='#33271f',brass='#e5bb69',pearl='#ede9cd',plum='#872833',blue='#2a5387'
      const r=k.rng(274998)
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
      function circle(x,y,d,c){g.beginPath();g.arc(x,y,d,0,tau);g.fillStyle=c;g.fill()}
      function ring(x,y,d,w,c){g.beginPath();g.arc(x,y,d,0,tau);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
      function line(x,y,u,v,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
      function label(t,x,y,n,c,w,font='Georgia'){g.textAlign='center';g.textBaseline='middle';g.font='bold '+n+'px '+font;g.fillStyle=c;g.fillText(t,x,y,w)}
      function poly(points,c){g.beginPath();for(let p of points)g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()}
      function oval(x,y,w,h,c,yaw=0){g.beginPath();g.ellipse(x,y,w,h,yaw,0,tau);g.fillStyle=c;g.fill()}
      function turn(x,y,a,f){g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
      function foils(x,y,d,n=4,c=brass){
         circle(x,y,d*1.151,ink);circle(x,y,d,plum)
         for(let i=0;i<n;i++){
            let t=i*tau/n
            oval(x+d*.462*sin(t),y-d*.462*cos(t),d*.216,d*.437,c,t)
         }
         circle(x,y,d*.259,ink);circle(x,y,d*.159,pearl)
      }
      rect(0,0,2048,1024,'#2a211a')
      phase(k,function roseGlass(){
         for(let [i,c] of [[252,ink],[247,brass],[241,'#664449'],[226,'#182534']])circle(256,256,i,c)
         for(let j=0;j<12;j++)turn(256,256,tau*j/12,()=>{
            for(let i=0;i<4;i++){
               const [w,h,c]=[[39,95,'#f1d391'],[36,94,ink],[33,93,'#2d5375'],[30,90,'#95b6cf']][i]
               oval(0,-127,w,h,c)
            }
            for(let i=0;i<5;i++){
               const t=-172+i*26
               line(-29,t,29,t,2,'#34363d')
               poly([[0,t-18],[11,t],[0,t+18],[-11,t]],i%2?plum:blue)
            }
            foils(0,-175,26,6)
            circle(0,-100,21,ink);circle(0,-100,19,brass);circle(0,-100,16,blue)
            poly([[0,-111],[8,-100],[0,-89],[-8,-100]],pearl)
            foils(53,-196,16,5,pearl)
         })
         ring(256,256,218,4,brass);ring(256,256,226,3,pearl)
         for(let i=0;i<96;i++){
            const t=i*tau/96
            circle(256+235*cos(t),256+235*sin(t),5.9,i%2?pearl:'#aec9cd')
         }
         foils(256,256,39,8)
      })
      for(let j=0;j<12;j++)phase(k,function stainedGlass(){
         g.save();g.translate(512+j*128,0)
         g.beginPath();g.rect(0,0,128,512);g.clip()
         rect(0,0,128,512,'#354658')
         const colors=j%4===0?['#e7dcca','#c2cee1','#819fad','#8597b1','#7395c3']:
            j%3===0?['#adb7d4','#bc939e','#fbd8b8','#8895b2','#e2b397']:
            ['#c5b9bd','#88b5cc','#b0a5df','#8980aa','#c69286']
         for(let y=0;y<31;y++)for(let x=0;x<5;x++){
            const u=x*32+(y%2)*16,v=17*y
            poly([[u,v-15],[u+14,v],[u,v+15],[u-14,v]],colors[floor(5*r())])
         }
         for(let x of [1,113]){
            rect(x,0,14,512,ink);rect(x+2,0,10,512,j%2?blue:plum)
            for(let i=0;i<32;i++){
               const v=16*i+5
               poly([[x+7,v-7],[x+12,v],[x+7,v+7],[x+2,v]],i%2?pearl:brass)
            }
         }
         const cool=j%3===2||j===1
         const ink2=cool?'#2b2842':'#342f2e',base=cool?'#273467':'#641b32',jewel=cool?'#75afd3':'#9d7199'
         for(let i=0;i<6;i++){
            const y=57+i*80
            const n=(i+j*2)%4
            if(n===0||n===2){
               poly([[64,y-42],[105,y],[64,y+42],[22,y]],ink2)
               poly([[64,y-36],[99,y],[64,y+36],[28,y]],base)
               poly([[64,y-27],[90,y],[64,y+27],[37,y]],jewel)
               if(n===0){
                  ring(64,y,17,5,ink2);ring(64,y,13,3,brass)
                  foils(64,y,9,5,blue)
               }else{
                  foils(64,y,21,4,cool?'#d5bd78':'#e8c8ac')
                  circle(64,y,7,blue)
               }
            }else if(n===1){
               ring(64,y,32,5,ink2);ring(64,y,26,5,brass)
               for(let s of S)for(let t of S){
                  circle(64+s*11,y+t*11,12,ink2)
                  circle(64+s*11,y+t*11,9,jewel)
               }
               foils(64,y,12,4,pearl)
            }else{
               for(let s of S)poly([[64,y],[64+37*s,y-28],[64+24*s,y],[64+37*s,y+28]],base)
               foils(64,y,18,7,cool?pearl:brass)
            }
            for(let s of S)for(let t of S){
               const x=64+s*36,h=y+t*26
               circle(x,h,9,ink2);circle(x,h,5,t===s?jewel:brass)
            }
            if(i<5)line(0,y+40,128,y+40,3.3,ink2)
         }
         ring(64,26,53,5,ink)
         rect(0,499,128,13,ink);rect(2,501,124,8,plum)
         g.restore()
      })
      phase(k,function towerClock(){
         g.save();g.translate(256,768)
         for(let [d,c] of [[251,'#241e17'],[245,'#d2b988'],[239,'#332d27'],[232,'#a79d89'],[221,'#353733'],[164,'#d4bb83'],[158,'#495853']])circle(0,0,d,c)
         const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
         for(let i=0;i<60;i++){
            turn(0,0,i*tau/60,()=>{
               line(0,-234,0,i%5?-226:-220,i%5?1.75:4,pearl)
               if(i%5===0){
                  label(hours[i/5],0,-191,47,pearl,89)
                  line(0,-155,0,-32,8,'#25231f')
                  line(0,-155,0,-32,3,brass)
                  poly([[0,-142],[9,-105],[0,-85],[-9,-105]],'#e2d9c3')
               }
            })
         }
         ring(0,0,137,1,ink);foils(0,0,34,12)
         g.restore()
      })
      for(let j=0;j<4;j++)phase(k,function joinery(){
         const row=j*128
         for(let i=0;i<128;i++){
            const v=i+row
            const b=round(147+6*sin(v/21)+17*(r()-.5)+16*sin(.62*v+1.5*sin(.119*v)))
            rect(512,512+v,512,1,'rgb('+b+','+(b*.884)+','+(b*.753)+')')
         }
         for(let i=0;i<104;i++){
            const x=497*r(),y=512+row+128*r()
            line(512+x,y,min(1023,512+x+272*r()),min(y+.643,1023),.531,r()<.5?'#291a1142':'#feeab746')
         }
      })
      phase(k,function ceramic(){
         for(let i=0;i<8;i++)for(let j=0;j<8;j++){
            const x=1024+64*i,y=512+64*j
            const color=['#ac6451','#a65745','#a56252','#945845','#994c3d','#a75943','#824336','#bd765e'][floor(8*r())]
            rect(x,y,64,64,'#dcc3a2');rect(x+1,y+1,62,62,color)
            if((i+j)%2){
               poly([[x+32,y+3],[x+61,y+32],[x+32,y+61],[x+3,y+32]],'#dbc698')
               poly([[x+32,y+9],[x+55,y+32],[x+32,y+55],[x+9,y+32]],'#834338')
               foils(x+32,y+32,15)
            }else for(let a of [15,49])for(let b of [15,49])circle(x+a,y+b,4,brass)
         }
         g.save();g.translate(1536,512)
         for(let j=0;j<4;j++){
            const x=(j%2)*256,y=floor(j/2)*256
            rect(x,y,256,256,j===0?'#263833':j===1?'#49231b':j===2?'#651f25':'#e6d2a5')
            for(let n of [8,13]){
               g.strokeStyle=j===3?ink:brass;g.lineWidth=1.4;g.strokeRect(x+n,y+n,256-2*n,256-2*n)
            }
         }
         label('ST. GEORGE’S',128,53,31,pearl,209)
         label('EPISCOPAL CHURCH',128,91,19,pearl,207)
         label('STUYVESANT SQUARE',128,135,16,brass,193)
         label('RUTHERFORD PLACE',128,162,16,pearl,198)
         label('1846',128,211,28,brass,96)
         label('M. P. MÖLLER',384,89,26,brass,201)
         label('HAGERSTOWN, MD.',384,129,18,pearl,203)
         label('1958',384,178,25,brass,114)
         label('THE HYMNAL',128,312,22,brass,218)
         rect(122,361,12,83,brass);rect(100,381,56,12,brass)
         label('1982',128,477,19,brass,128)
         label('ST. GEORGE’S',384,297,21,ink,192)
         for(let i=0;i<12;i++){
            const y=326+i*13
            line(284,y,i%4===3?401:479,y,3,'#8e7757')
         }
         g.restore()
      })
   })
   map.anisotropy=4
   return map
}
function stone(k){
   const {T}=k
   const map=k.tex(512,512,g=>{
      const r=k.rng(257719)
      g.fillStyle='#6b5148';g.fillRect(0,0,512,512)
      for(let i=0;i<16;i++){
         const y=i*32
         for(let j=-1;j<7;j++){
            const x=(j+(i%2)*.5)*512/7,v=round((r()-.5)*34)
            g.fillStyle='rgb('+(157+v)+','+(119+v)+','+(104+v)+')'
            g.fillRect(x+.77,y+.68,72.26,31.19)
            g.fillStyle='rgba(255,239,214,.42)';g.fillRect(x+.97,y+.823,70.284,1.118)
            g.fillStyle='rgba(61,36,24,.22)';g.fillRect(x+.166,y+30.573,70.73,1.046)
         }
      }
      for(let row=0;row<8;row++)phase(k,function mineral(){
         const bytes=g.getImageData(0,row*64,512,64)
         for(let n=0;n<bytes.data.length;n+=4){
            const v=(r()+r()-1)*27
            bytes.data[n]+=v;bytes.data[n+1]+=v;bytes.data[n+2]+=v
         }
         g.putImageData(bytes,0,row*64)
      })
   },true)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/6.71,1/6.236);map.anisotropy=4
   return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.049,roughness:.924})
}

function chapel(k,m,b){
   const T=k.T,mat=new T.MeshBasicMaterial()
   mat.name='St. George’s · nave, stained glass and chancel'
   mat.userData.noShadow=true
   mat.customProgramCacheKey=()=>'sg-nave-v1'
   mat.onBeforeCompile=g=>{
      g.uniforms.sgPaper={value:m.paper}
      g.uniforms.sgClock=k.time||{value:0}
      g.uniforms.sgOpen=m.open
      g.uniforms.sgChord=m.chord
      g.uniforms.sgMat={value:new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,datum,b.z).invert()}
      const head=`
         uniform mat4 sgMat;
         uniform sampler2D sgPaper;
         uniform vec3 sgOpen;
         uniform vec4 sgChord;
         uniform float sgClock;
         varying vec3 sgP,sgN,sgAxis;
         varying vec2 sgUV,sgID;
         varying float sgRnd;
      `
      g.vertexShader=head+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 tx=sgMat*modelMatrix*instanceMatrix;
         mat3 M=mat3(tx);
         vec3 q=max(vec3(.0000001),vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2])));
         sgP=(tx*vec4(position,1.)).xyz;
         sgN=normalize(M*(normal/q));
         sgAxis=normal;sgID=kwItem;sgUV=uv;
         sgRnd=fract(dot(tx[3].xyz,vec3(.1621,.4728,.5364)));
         if(kwItem.x==11.){
            float leaf=mod(kwItem.y,6.),id=floor(leaf*.5);
            float side=2.*mod(leaf,2.)-1.;
            float alpha=id<.5?sgOpen.x:id<1.5?sgOpen.y:sgOpen.z;
            vec2 hinge=vec2((id-1.)*3.809+side*1.209,-.488);
            float a=-side*alpha*1.532;
            mat2 O=mat2(cos(a),-sin(a),sin(a),cos(a));
            sgP.xz=hinge+O*(sgP.xz-hinge);
            sgN.xz=O*sgN.xz;
            transformed=transpose(M)*(sgP-tx[3].xyz)/q;
         }else if(kwItem.x==10.){
            vec4 d=abs(sgChord-kwItem.y);
            if(min(min(d.x,d.y),min(d.z,d.w))<.2){
               sgP.y-=.012;
               transformed=transpose(M)*(sgP-tx[3].xyz)/q;
            }
         }
      `)
      g.fragmentShader=head+`
         vec3 sgCell(float id,vec2 q){
            vec2 st=id<.5?vec2(.0,.0):id<12.5?vec2(512.+128.*(id-1.),0.):
               id<15.5?vec2(512.*(id-13.),512.):vec2(1536.+mod(id-16.,2.)*256.,512.+floor((id-16.)*.5)*256.);
            vec2 size=id<.5?vec2(512.):id<12.5?vec2(128.,512.):id<15.5?vec2(512.):vec2(256.);
            vec2 p=(st+2.4+(size-4.8)*clamp(q,.0,1.))/vec2(2048.,1024.);
            return texture2D(sgPaper,vec2(p.x,1.-p.y)).rgb;
         }
         float sgHash(vec2 uv){
            vec3 c=fract(uv.xyx*.11369);
            c+=dot(c,c.yzx+19.19);
            return fract((c.x+c.y)*c.z);
         }
      `+g.fragmentShader.replace('#include <opaque_fragment>',`
         float mat=floor(sgID.x+.5),id=floor(sgID.y+.5);
         vec2 uv=vec2(sgUV.x,1.-sgUV.y);
         vec3 n=normalize(sgN),p=sgP,c=diffuseColor.rgb;
         vec3 v=normalize((sgMat*vec4(cameraPosition,1.)).xyz-p);
         vec3 refl=reflect(-v,n);
         float x=abs(p.x),h=p.y-1.066,fresnel=pow(1.-clamp(dot(v,n),0.,1.),3.);
         float z=-p.z;
         float side=smoothstep(3.6,10.8,x);
         float incoming=(1.-smoothstep(3.,11.,z))*(1.-smoothstep(5.4,7.3,x));
         float apse=smoothstep(34.,46.,z);
         float overhead=smoothstep(4.31,8.7,h);
         float strip=abs(fract((z-9.533)/5.045+.5)-.5);
         float align=1.-smoothstep(.07,.438,strip);
         float arch=1.-smoothstep(.266,.493,strip);
         float glass=mix(1.,.471,side)*(1.-smoothstep(36.,49.,z));
         float pewShade=(1.-smoothstep(.17,1.32,h))*(1.-smoothstep(5.82,8.3,x));
         float upper=min(1.,max(smoothstep(4.287,5.3,h),1.-smoothstep(1.66,2.97,h)));
         float hidden=smoothstep(7.26,8.71,x)*(1.-smoothstep(4.42,4.827,h));
         float facing=max(0.,dot(n,normalize(vec3(-.077,.872,.413))));
         float glitter=pow(max(0.,dot(refl,normalize(vec3(-.144,.828,.379)))),23.);
         float spot=1.-smoothstep(.4,4.434,length(vec2(x-5.411,strip*5.045)));
         float edge=smoothstep(10.837,11.959,x);
         vec3 sky=vec3(.574,.677,.802)*(.19+.46*align)*glass*(.436+.568*overhead);
         vec3 warm=vec3(.973,.683,.41)*(.314+.141*facing+.287*spot+.313*apse);
         vec3 light=(warm+sky+vec3(.318,.396,.427)*incoming)*(.86+.162*upper-.294*hidden-.143*edge);
         vec2 hit=vec2(z,h)+(p.x+11.729)*vec2(.311,.907);
         float lane=abs(fract((hit.x-9.533)/5.045+.5)-.5);
         float lit=(1.-smoothstep(.202,.369,lane))*smoothstep(5.11,6.187,hit.y)
                  *(1.-smoothstep(15.962,17.379,hit.y))*smoothstep(7.,9.,hit.x)
                  *(1.-smoothstep(40.,43.,hit.x))*smoothstep(-8.7,-3.911,p.x);
         vec3 sun=vec3(.643,.524,.461)*lit*(.124+.676*max(0.,dot(n,vec3(-.656,.677,-.211))));
         vec3 blue=vec3(.097,.11,.177)*lit*(.424+.36*cos(hit.x*5.51+hit.y*3.356));
         light+=sun+blue;
         float shine=.016;
         if(mat==1.||mat==7.){
            vec2 u=abs(n.y)>.73?p.xz:abs(n.z)>.53?p.xy:p.zy;
            vec2 scale=mat==7.?vec2(.62,.65):vec2(.342,.923);
            vec3 grain=sgCell(14.,fract(u*scale+sgRnd));
            c*=.36+2.506*grain;
            shine=.214;
            if(mat==7.){
               vec2 coord=p.xz*vec2(6.881,.337);
               coord.y+=floor(coord.x)*.319;
               vec2 seam=abs(fract(coord+.5)-.5);
               c*=.816+.253*sgHash(floor(coord))-.249*(1.-smoothstep(.004,.018,min(seam.x,seam.y)));
            }
         }else if(mat==2.){
            float bank=abs(sin(8.414*refl.x+1.719*refl.z));
            vec3 glint=vec3(1.,.91,.742)*(.127+.327*pow(bank,8.));
            c*=.604+.317*bank+.181*refl.y;
            c+=glint*abs(n.x*.49+n.z*.454);
            shine=.374;
         }else if(mat==4.||mat==8.){
            bool outside=id>=32.;
            id=mod(id,32.);
            if(mat==4.){
               if(id<.5||id==13.){if(length(uv-.5)>.487)discard;}
               else if(uv.y<.076&&length(vec2(uv.x-.5,(uv.y-.076)*6.579))>.498)discard;
            }
            c=sgCell(id,uv);
            if(mat==4.){
               if(outside){
                  c=mix(c*.119,vec3(.061,.097,.142),.359);
                  c+=vec3(.116,.127,.129)*(.226+fresnel);
                  light=vec3(1.);
               }else if(id==13.){
                  vec2 dial=uv-.5;
                  float minute=(sgClock+492.)*.001745329252;
                  float hour=(sgClock+36492.)*.000145444104;
                  vec2 big=vec2(sin(minute),-cos(minute));
                  vec2 small=vec2(sin(hour),-cos(hour));
                  float a=length(dial-big*clamp(dot(big,dial),-.073,.413));
                  float b=length(dial-small*clamp(dot(small,dial),-.054,.273));
                  c=mix(c,vec3(1.,.86,.566),1.-smoothstep(.007,.016,min(a,b*.642)));
                  light=vec3(.834,.824,.873);shine=.038;
               }else light=vec3(1.887,1.974,2.281);
            }else light=vec3(1.176,1.116,1.01);
            shine=.051;
         }else if(mat==5.){
            c=sgCell(15.,fract(p.xz/2.261));shine=.197;
         }else if(mat==6.){
            vec2 u=abs(n.y)>.42?p.xz:p.xy;
            float border=1.-smoothstep(.008,.019,abs(abs(u.x)-.836));
            float fiber=sgHash(floor(u*373.));
            c*=.812+.291*fiber;
            c=mix(c,vec3(.53,.329,.167),border*.716);
         }else if(mat==9.){
            c*=.961+.064*sgHash(floor(p.xy*133.+p.z*61.));
            light*=1.052+.081*arch-.044*side;
         }else if(mat==11.){
            light=mix(vec3(.439,.353,.278),vec3(.97,.941,1.031),smoothstep(-.389,.638,n.z));shine=.149;
         }
         if(mat==5.||mat==7.||mat==6.){
            float aisle=smoothstep(.967,1.345,x)*(1.-smoothstep(6.186,6.883,x));
            float wallSide=smoothstep(8.1,9.31,x);
            float row=abs(fract((z-10.267-step(21.024,z)*1.718)/.978+.5)-.5);
            float shade=(1.-smoothstep(.162,.546,row))*max(aisle,wallSide)*smoothstep(9.32,10.31,z)*(1.-smoothstep(33.48,34.313,z));
            shade*=smoothstep(.589,1.279,abs(z-21.44));
            light*=1.-.645*shade-.263*edge;
            vec2 mark=p.xz+p.y*vec2(.4,.7);
            float wash=1.-smoothstep(.411,2.234,abs(abs(mark.x)-1.331));
            vec2 reflected=vec2(x,z)+refl.xz*(10./max(.026,refl.y));
            float fl=1.-smoothstep(.011,.276,abs(fract((reflected.y-9.533)/5.045+.5)-.5));
            shine+=.052*fl+.018*wash;
         }
         if(mat==1.||mat==7.)light*=1.-.061*pewShade;
         if(z>41.&&x<6.04){
            float d=length(vec2(p.x,h-7.616));
            light+=vec3(.54,.466,.282)*(1.-smoothstep(.433,6.762,d));
         }
         outgoingLight=light*c+vec3(1.,.922,.891)*shine*(fresnel*.392+glitter*.622);
         if(mat==3.)outgoingLight=c*vec3(2.382,2.062,1.742);
         if(mat==12.)outgoingLight=c*vec3(2.293,1.668,1.377)*(1.+.082*sin(10.27*sgClock+sgRnd*22.));
         #include <opaque_fragment>
      `)
   }
   return mat
}

function kit(k,b,lod){
   const T=k.T,{box:B,group:G,rod:R}=k
   const near=!lod,far=lod===2,eco=k.eco
   let m=cache.get(k.shared)
   if(!m){
      m={open:{value:new T.Vector3()},chord:{value:new T.Vector4(-1,-1,-1,-1)},
         field:new T.MeshStandardMaterial({roughness:.793,metalness:.075})}
      cache.set(k.shared,m)
   }
   if(near&&!m.inside){
      m.paper=typeof document==='undefined'?null:paper(k)
      m.rock=typeof document==='undefined'?rock:stone(k)
      m.inside=chapel(k,m,b)
      k.inMotion?.(m.inside)
   }
   function form(key,T,fine){
      if(key==='crown')return new T.CylinderGeometry(.502,.323,1,fine?8:6)
      if(key==='shaft')return new T.CylinderGeometry(.5,.5,1,fine?8:6)
      if(key==='round')return new T.SphereGeometry(.5,fine?8:6,3)
      if(key==='facet')return new T.CylinderGeometry(.5,.5,1,fine?6:5)
      if(key==='band')return new T.TorusGeometry(.449,.049,4,fine?14:9)
      return null
   }
   const v=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion()
   function batch(i,tag,material){
      const p=window.CityKoreaWay.fixtures(k,{id:i,name:'St. George’s · '+tag,geometry:form},material)
      p.pill=(x,y,z,w,h,d,c,t=0,yaw=0,rx=0,rz=0)=>p.item('shaft',x,y,z,w,h,d,c,t,-1,yaw,rx,rz)
      p.ball=(x,y,z,w,h,d,c,t=0,yaw=0,rx=0,rz=0)=>p.item('round',x,y,z,w,h,d,c,t,-1,yaw,rx,rz)
      p.link=(x,y,z,X,Y,Z,r,c,t=0,flat=false)=>{
         const h=v.set(X-x,Y-y,Z-z).length()
         if(h<.0001)return
         p.item(flat?'box':'facet',(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,h,r,c,t,-1,0,0,0,q.setFromUnitVectors(up,v.normalize()))
      }
      p.stamp=(i,x,y,z,w,h,yaw=0,style=WINDOW,rx=0,depth=.017)=>p.item('box',x,y,z,w,h,depth,pale,style,i,yaw,rx)
      p.arc=(x,y,z,u,V,r,c,t=0,n=14,lo=0,hi=pi)=>{
         let X=x+u*cos(lo),Y=y+V*sin(lo)
         for(let j=1;j<=n;j++){
            let a=lo+(hi-lo)*j/n,U=x+u*cos(a),W=y+V*sin(a)
            p.link(X,Y,z,U,W,z,r,c,t);X=U;Y=W
         }
      }
      return p
   }
   const e=batch(195380,'Rutherford Place',m.field)
   const p=near?batch(195381,'sanctuary',m.inside):null
   const vignettes=near?batch(195382,'glass and doors',m.inside):null
   const a={k,b,m,e,v:vignettes,p,T,B,R,G,near,far,eco,rock:near?m.rock:rock}
   a.finish=()=>{e.deliver();p?.deliver();vignettes?.deliver()}
   if(near)houses.set(k.parent,a)
   return a
}
function gable(a,z,m,flip=false){
   const T=a.T,g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([-12.542,20.427,z,12.542,20.427,z,0,29.749,z],3))
   g.setAttribute('uv',new T.Float32BufferAttribute([0,0,25.084,0,12.542,9.322],2))
   g.setIndex(flip?[0,2,1]:[0,1,2]);g.computeVertexNormals();a.k.add(g,m);g.dispose()
}

function shell(a){
   const {k,G,B,R,far,near,rock:m,e}=a
   // A hollow front, two masonry side walls, two rear shoulders and
   // the polygonal apse follow the city's surveyed footprint.
   for(let s of S){
      B(s*12.153,9.944,-24.97,.765,21.021,36.147,m)
      B(s*8.564,10.061,-44.993,4.586,21.199,4.838,m)
   }
   if(!near)B(0,10.136,-42.866,21.696,20.721,.337,m)
   const g=new k.T.CylinderGeometry(6.707,6.707,21.132,14,1,true,1.933,2.417)
   const u=g.attributes.uv
   for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*16.213,u.getY(j)*21.132)
   const h=new k.T.Matrix4().makeTranslation(0,10.087,-44.818)
   k.add(g,m,h);g.dispose()
   const cap=new k.T.CylinderGeometry(6.842,6.861,.411,14,1,false,1.553,3.177)
   k.add(cap,slate,new k.T.Matrix4().makeTranslation(0,20.835,-44.818));cap.dispose()
   B(0,20.598,-44.141,13.566,.398,3.427,slate)
   B(14.531,3.78,-42.884,4.639,8.597,28.663,brown)
   B(14.466,8.171,-42.839,4.898,.231,28.834,slate)
   B(11.608,3.771,-51.149,2.201,8.581,7.764,m)
   B(11.681,8.222,-51.148,2.181,.193,7.785,slate)
   // The roof and end gables have separate inner vaults.
   const pitch=atan2(9.342,12.611)
   for(let s of S)B(s*6.325,25.151,-21.458,15.914,.396,43.621,slate,0,0,-s*pitch)
   R(0,29.827,.163,0,29.827,-43.127,.194,lead,7)
   gable(a,-.036,m);gable(a,-42.991,m,true)
   if(!near){
      B(0,9.953,-3.511,13.502,21.103,6.989,m)
   }else{
      B(0,12.421,-.438,13.409,16.178,.859,m)
      for(let bottom of [-6.711,-.431]){
         const thickness=bottom< -1?.582:.841
         for(let x of [-5.915,-1.905,1.905,5.915]){
            const w=abs(x)>5?1.412:1.052
            B(x,1.91,bottom,w,4.929,thickness,m)
         }
      }
   }
   if(far)return
   for(let s of S)G(s*12.537,0,0,s*half,()=>{
      // x along the flank is positive toward the apse on the north wall.
      for(let j=0;j<8;j++){
         const x=-s*trusses[j]
         B(x,9.82,.321,.843,20.719,.731,m)
         B(x,3.139,.735,.998,7.372,.561,brown)
         B(x,6.946,.714,1.093,.297,.691,rose,.017,.249)
         B(x,19.853,.572,1.128,.393,.661,rock)
         if(near){
            e.box(x,1.143,.924,1.202,.144,.414,rose)
            e.box(x,14.928,.727,.94,.187,.454,rock)
            e.box(x,14.996,.687,.903,.258,.419,rose,0,0,.234)
         }
      }
      B(s*24.676,20.12,.239,35.641,.396,.589,rose)
      B(s*24.723,20.488,.297,35.982,.259,.619,lead)
      if(near)for(let i=0;i<42;i++){
         const x=s*(7.406+.851*i)
         e.box(x,19.575,.313,.199,.821,.334,rock)
         e.arc(x+s*.412,19.382,.296,.383,.421,.12,brown,0,5)
      }
   })
   if(near)for(let s of S)for(let j=0;j<16;j++){
      const z=-1.124-2.651*j
      e.box(s*6.31,25.354,z,15.782,.044,.062,lead,0,0,0,-s*pitch)
   }
}

function arch(a,x,y,z,w,h,tint=glass,blind=false){
   const {e,near,B,R}=a
   const r=w*.5,top=y+h-r,H=top-y
   if(H<=0)return
   e.box(x,y+H*.5,z+.037,w,H,.082,tint)
   e.pill(x,top,z+.088,w,.041,w,tint,0,0,half)
   e.arc(x,top,z+.104,r,r,.172,rose,0,near?14:7)
   for(let s of S)e.box(x+s*r,y+H*.5,z+.118,.173,H,.172,rose)
   if(!near)return
   e.arc(x,top,z+.186,r+.144,r+.144,.135,brown,0,14)
   e.arc(x,top,z+.115,r-.113,r-.113,.089,lead,0,13)
   e.box(x,y-.055,z+.182,w+.381,.167,.46,ash)
   for(let s of S){
      e.pill(x+s*(r+.099),y+H*.5,z+.25,.175,H,.171,rock)
      for(let [Y,width,height,c] of [[top,.319,.117,rose],[top-.196,.246,.142,rock],[y+.125,.348,.211,rose]]){
         e.pill(x+s*(r+.099),Y,z+.243,width,height,width,c)
      }
   }
   if(blind)return
   e.box(x,y+H*.5,z+.132,.051,H,.062,lead)
   for(let j=0;j<4;j++)e.box(x,y+(j+.73)*H/4,z+.137,w-.092,.047,.043,rail)
   for(let i=0;i<3;i++){
      const t=(i+1)*pi/4
      e.link(x,top,z+.124,x+(r-.107)*cos(t),top+(r-.107)*sin(t),z+.124,.038,bronze)
   }
}
function tower(a,s){
   const {G,B,R,e,near,far,rock:m,v}=a
   G(10.11*s,0,0,0,()=>{
      B(0,16.931,-3.475,6.893,34.931,6.936,m)
      B(0,34.457,-3.48,7.161,.343,7.178,rose)
      B(0,34.704,-3.489,7.294,.169,7.304,slate)
      if(far)return
      for(let j=0;j<4;j++)G(3.472*sin(j*half),0,-3.475+3.472*cos(j*half),j*half,()=>{
         B(0,17.151,.119,7.131,.228,.549,rose)
         B(0,17.354,.098,7.172,.239,.513,brown)
         for(let t of S){
            B(3.179*t,8.476,.206,.693,17.819,.67,m)
            B(3.097*t,25.714,.139,.733,16.634,.588,m)
            e.box(t*3.068,28.309,.354,.911,.326,.549,rose)
            e.box(t*3.051,28.548,.316,.872,.185,.482,rock)
            e.box(t*3.11,34.583,.172,.563,.987,.544,rock)
            e.box(t*3.109,35.053,.186,.656,.148,.576,rose)
         }
         if(j!==2){
            e.pill(0,31.316,.118,3.566,.203,3.566,brown,0,0,half)
            e.pill(0,31.316,.254,3.11,.131,3.11,near?black:ivory,0,0,half)
            e.arc(0,31.316,.215,1.702,1.702,.257,rose,0,near?32:15,0,tau)
            if(near){
               v.stamp(13,0,31.316,.337,3.212,3.212)
               e.arc(0,31.316,.308,1.568,1.568,.132,brass,0,28,0,tau)
               for(let t of S)for(let y of [29.637,32.937]){
                  e.box(t*2.095,y,.387,.73,.112,.83,rock)
                  e.box(t*2.095,y+.161,.337,.593,.241,.714,rose)
               }
            }
            if(j===0||s===1&&j===1||s===-1&&j===3){
               for(let t of S){
                  arch(a,t*.79,20.318,.022,1.297,6.897,black,true)
                  if(near){
                     for(let n=0;n<16;n++)e.box(t*.79,20.437+.369*n,.138,1.052,.181,.117,rail,0,0,-.236)
                  }
               }
               e.pill(0,23.111,.311,.341,5.918,.348,rose)
               e.box(0,20.178,.306,3.449,.23,.598,ash)
               arch(a,0,8.358,.031,1.361,5.573,glass)
               arch(a,0,2.044,.021,1.174,3.972,0x423533)
               if(near){
                  for(let n=-4;n<=4;n++){
                     const x=n*.584
                     e.arc(x,16.201,.079,.268,.391,.138,rock,0,7)
                     e.box(x+.264,16.059,.069,.116,.364,.16,rose)
                     e.ball(x+.264,15.83,.143,.181,.172,.193,brown)
                  }
                  for(let y of [1.308,17.636,28.009,33.911]){
                     const l=y<2?6.161:6.814
                     e.box(0,y,.292,l,.126,.283,rose)
                  }
               }
            }
         }
      })
   })
}

function roseFace(a,p,x,y,z,r,inside=false){
   // Twelve rosette sectors around a foliate hub, each with paired
   // lancets and a smaller roundel. Colours repeat in the leaded glass.
   const c=inside?wall:rose,trim=inside?oak:brown,style=inside?PLASTER:SOLID
   p.pill(x,y,z,r*2.098,.116,r*2.098,inside?dark:glass,style,0,half)
   const n=a.near?44:22
   p.arc(x,y,z+.227,r*1.09,r*1.09,.329,c,style,n,0,tau)
   p.arc(x,y,z+.158,r,r,.193,trim,style,n,0,tau)
   if(a.near){
      ;(inside?a.p:a.v).stamp(inside?0:32,x,y,z+.082,r*2.019,r*2.019)
      p.arc(x,y,z+.19,r*.952,r*.952,.097,c,style,n,0,tau)
      p.arc(x,y,z+.143,r*1.166,r*1.166,.123,trim,style,n,0,tau)
   }
   for(let j=0;j<12;j++){
      const t=(j+.5)*pi/6,v=(j+1)*pi/6
      p.link(x+.287*cos(t),y+.287*sin(t),z+.134,x+r*.947*cos(t),y+r*.947*sin(t),z+.134,.108,c,style)
      if(a.near){
         const X=x+.734*r*cos(v),Y=y+.734*r*sin(v)
         p.arc(X,Y,z+.164,.529,.529,.093,c,style,13,0,tau)
         p.ball(x+r*.959*cos(t),y+r*.959*sin(t),z+.191,.154,.154,.253,trim,style)
         for(let s of S){
            const U=x+.491*r*cos(v+s*.138),V=y+.491*r*sin(v+s*.138)
            p.link(x+.361*cos(v),y+.361*sin(v),z+.158,U,V,z+.158,.046,inside?brass:rail,inside?METAL:0)
            p.link(U,V,z+.158,X,Y,z+.158,.046,inside?brass:rail,inside?METAL:0)
         }
      }
   }
   p.arc(x,y,z+.194,.33,.33,.106,c,style,14,0,tau)
}
function facade(a){
   const {G,B,e,near,far,rock:m}=a
   if(far)return
   roseFace(a,e,0,18.382,.087,3.017)
   for(let j=-2;j<=2;j++){
      const x=j*2.204
      arch(a,x,8.496,.022,1.549,4.501,0x394446)
      if(near){
         e.arc(x,12.216,.237,1.023,1.026,.117,brown,0,15)
         e.arc(x,12.216,.247,.988,.956,.081,rose,0,15)
         for(let s of S)e.box(x+s*.452,10.314,.183,.186,3.67,.197,rock)
         e.box(x,10.255,.193,.277,3.573,.037,glass)
      }
   }
   for(let [y,h,d,c] of [[8.186,.268,.593,brown],[8.34,.149,.71,rose],[8.012,.101,.521,lead]])B(0,y,.148,11.307+d*.612,h,d,c)
   const slope=.738
   for(let s of S){
      e.link(0,29.974,.206,6.686*s,29.974-6.686*slope,.206,.396,rose,0,true)
      e.link(0,29.681,.193,6.652*s,29.681-6.652*slope,.193,.226,brown,0,true)
      for(let j=1;j<=9;j++){
         const x=s*j*.711,y=28.082-abs(x)*slope
         e.arc(x,y,.131,.306,.417,.138,rock,0,near?8:5)
         e.box(x-s*.332,y-.198,.155,.153,.627,.298,rose)
         if(near)e.ball(x-s*.332,y-.583,.182,.259,.213,.323,brown)
      }
      if(near)for(let j=0;j<27;j++){
         const x=s*(.059+j*.242),y=30.146-abs(x)*slope
         e.box(x,y,.183,.138,.241,.334,brown,0,0,0,-s*.641)
      }
   }
   e.arc(0,28.118,.134,.297,.382,.117,brown,0,9)
   e.pill(0,30.709,.041,.247,1.684,.242,rose)
   e.box(0,30.423,.067,.683,.478,.461,rock)
   e.box(0,31.043,.081,1.172,.213,.236,rose)
   if(near)for(let x of [-.377,0,.377])e.ball(x,31.284-.51*abs(x),.151,.247,.321,.181,ash)
}

function porch(a){
   const {e,B,G,near,far,v}=a
   if(far)return
   for(let i=0;i<steps;i++){
      const y=(i+1)*deck/steps,z=entryFront-(i+.5)*tread,d=i===steps-1?tread+entryBack+.243:tread+.017
      const c=i===steps-1?z-(entryBack+.243)*.5:z
      e.box(0,y-.208,c,11.612,.416,d,ash)
      if(near){
         e.box(0,y-.027,c+d*.5+.019,11.626,.062,.063,dove)
         for(let x of leaves){
            if(i===0||i===steps-1)e.box(x,y+.006,z+.101,2.616,.015,.064,0xe3bb40)
            for(let s of S)e.box(x+s*1.294,y+.003,z,.009,.008,tread-.03,lead)
         }
      }
   }
   for(let s of S){
      for(let x of [s*1.906,s*5.753]){
         e.link(x,deck+.911,entryBack-.231,x,deck+.911,entryBack+.064,.061,rail)
         e.link(x,deck+.911,entryBack+.064,x,1.094,entryFront,.061,rail)
         for(let i=0;i<steps;i++){
            let y=(i+1)*deck/steps,z=entryFront-(i+.574)*tread
            e.pill(x,y+.434,z,.041,.919,.042,rail)
            if(near){
               e.pill(x,y+.048,z,.109,.096,.107,black)
               e.ball(x,y+.546,z,.083,.152,.081,lead)
            }
         }
      }
      const w=7.918
      e.box(s*9.736,.063,2.717,w,.278,.297,ash)
      e.box(s*9.735,.316,2.694,w,.059,.063,rail)
      e.box(s*9.735,1.127,2.694,w,.054,.052,rail)
      if(near){
         for(let i=0;i<=54;i++){
            const x=s*(5.881+7.704*i/54)
            e.pill(x,.733,2.693,.028,1.153,.028,rail)
            e.item('crown',x,1.333,2.693,.063,.171,.069,lead,0,-1,0,pi)
         }
         for(let i=0;i<=4;i++){
            const x=s*(5.871+7.704*i/4)
            e.pill(x,.754,2.693,.096,1.28,.093,rail)
            e.ball(x,1.419,2.693,.159,.181,.161,black)
         }
      }
   }
   for(let [j,x] of leaves.entries())G(x,0,0,0,()=>{
      // Recessed fanlights and three concentric archivolts. The doors
      // swing independently into the narthex as a visitor approaches.
      if(!near)e.box(0,2.23,.062,2.629,2.529,.167,0x8b1d17)
      const spring=5.777
      e.box(0,4.554,.052,2.724,2.571,.121,glass)
      e.pill(0,spring,.086,2.696,.112,2.696,glass,0,0,half)
      e.box(0,3.428,.148,2.647,.247,.217,bronze)
      e.box(0,5.215,.137,2.631,.241,.232,lead)
      for(let i=0;i<(near?4:1);i++){
         const r=1.334+.156*i,z=.179+.087*i
         const c=[brown,rose,rock,rose][i],w=[.219,.146,.119,.119][i]
         e.arc(0,spring,z,r,r,w,c,0,near?21:10)
         for(let s of S)e.pill(s*r,3.335,z,w,4.855,w,c)
      }
      if(!near)return
      for(let s of S){
         e.item('crown',1.581*s,5.598,.342,.621,.412,.547,brown)
         for(let [h,w,d,c] of [[5.826,.793,.134,rock],[5.717,.628,.139,rose],[5.453,.452,.147,brown],[1.207,.584,.337,rose],[1.442,.438,.132,brown]])e.box(s*1.585,h,.305,w,d,.499,c)
         for(let n=-1;n<=1;n++)e.ball(s*1.585+.137*n,5.65,.544,.138,.214,.227,rose)
         for(let n=0;n<4;n++)e.box(s*(n+.5)*.31,4.299,.161,.031,1.489,.078,rail)
      }
      for(let j=0;j<12;j++)e.box((j-5.5)*.217,5.232,.26,.076,.082,.089,brass,0,0,0,pi*.25)
      e.box(0,5.792,.186,.039,2.492,.052,rail)
      e.box(0,6.241,.194,2.488,.036,.06,lead)
      for(let s of S)e.box(s*1.374,2.27,-.469,.248,2.477,1.125,walnut)
      if(j===0){e.box(-2.547,2.559,.313,.678,.772,.455,rail);v.stamp(16,-2.547,2.559,.553,.609,.717,0,PAPER)}
      for(let s of S){
         const id=2*j+(s>0?1:0)
         const box=(x,y,z,w,h,d,c)=>v.item('box',x,deck+y,z,w,h,d,c,DOOR,id)
         box(.606*s,1.164,-.484,1.198,2.313,.115,0x941718)
         for(let t of S){
            const z=-.484+.067*t
            for(let i=0;i<3;i++){
               const u=(.247+.354*i)*s
               box(u,.533,z,.287,.767,.049,0x661412)
               box(u,.516,z+.027*t,.208,.684,.03,0xa5201f)
               box(u,1.568,z,.268,.934,.038,i===1?glass:0x6b1210)
               if(i!==1)box(u,1.57,z+.024*t,.201,.861,.022,0xa5261f)
            }
            box(.604*s,1.003,z+.029*t,1.063,.088,.023,0x842621)
            box(s*.099,1.075,z+.074*t,.112,.379,.048,bronze)
            box(s*.1,1.076,z+.135*t,.047,.318,.047,brass)
            for(let y of [.923,1.216])box(s*.1,y,z+.105*t,.041,.049,.073,gold)
            box(.606*s,.113,z+.051*t,1.143,.094,.02,brass)
         }
      }
   })
}

function aisles(a){
   const {p,G}=a
   p.box(0,deck-.148,-21.829,23.741,.296,29.76,oak,OAK)
   p.box(0,deck-.151,-3.463,12.779,.302,6.972,cream,TILE)
   p.box(0,deck+.016,-21.327,1.892,.032,30.711,wine,CARPET)
   for(let x of leaves){
      p.box(x,deck+.014,-.692,2.668,.03,.872,walnut,WOOD)
      p.box(x,deck+.016,-1.829,1.996,.032,1.402,shadow,CARPET)
      p.box(x,deck+.012,-6.464,2.777,.025,1.114,teak,WOOD)
      for(let s of S)p.box(x+1.341*s,deck+.033,-6.481,.083,.049,1.113,brass,METAL)
   }
   for(let s of S){
      p.box(s*3.814,deck+.008,-21.521,5.296,.026,23.817,teak,OAK)
      p.box(s*7.347,deck+.015,-21.848,1.342,.027,26.309,mahog,WOOD)
      p.box(s*9.678,deck+.008,-24.884,2.873,.025,17.114,walnut,OAK)
      for(let t of S)for(let x of [s*7.347])p.box(x+t*.686,deck+.026,-21.845,.031,.021,26.312,brass,METAL)
      p.box(s*11.729,deck+9.724,-24.877,.117,19.531,35.963,soft,PLASTER)
      p.box(s*11.62,deck+.518,-24.863,.144,1.044,35.836,walnut,WOOD)
      p.box(s*11.58,deck+1.071,-24.871,.248,.104,35.839,teak,WOOD)
      p.box(s*11.564,deck+.113,-24.819,.261,.213,35.816,mahog,WOOD)
      p.box(s*6.213,deck+2.323,-3.453,.224,4.857,6.891,wall,PLASTER)
      for(let t of [-1.222,-5.438]){
         p.box(s*6.024,deck+1.32,t,.249,2.666,1.416,mahog,WOOD)
         p.box(s*5.877,deck+1.265,t,.118,2.465,1.221,teak,WOOD)
         p.ball(s*5.756,deck+1.162,t-.423,.133,.124,.119,brass,METAL)
      }
      p.box(s*8.925,deck+9.837,-7.033,5.531,19.624,.162,wall,PLASTER)
      p.box(s*6.151,deck+11.694,-3.793,.197,15.114,6.614,soft,PLASTER)
      p.box(s*10.493,deck+3.081,-7.177,1.281,2.024,.113,oak,WOOD)
   }
   p.box(0,deck+12.163,-.938,12.376,16.67,.146,soft,PLASTER)
   for(let j=0;j<2;j++){
      const z=j===0?-1.001:-6.91
      for(let x of [-5.828,-1.904,1.904,5.828]){
         p.box(x,deck+1.252,z,abs(x)>5?.911:1.086,2.684,.38,teak,WOOD)
         for(let s of S){
            p.box(x+s*.402,deck+1.401,z,.083,2.801,.542,walnut,WOOD)
            p.box(x+s*.419,deck+1.384,z-.288,.091,2.83,.056,oak,WOOD)
         }
      }
      if(j===1)for(let x of [-5.915,-1.905,1.905,5.915]){
         const w=abs(x)>5?1.456:1.087
         p.box(x,deck+1.712,-6.688,w,3.529,.682,mahog,WOOD)
         for(let y of [.132,1.154,2.517,2.828])p.box(x,deck+y,-6.667,w+.07,.134,.728,teak,WOOD)
         for(let q of S){
            p.box(x,deck+1.732,-6.663+.359*q,w-.216,1.29,.054,teak,WOOD)
            p.box(x,deck+.603,-6.655+.354*q,w-.246,.679,.044,walnut,WOOD)
         }
      }
      p.box(0,deck+3.668,z,12.457,1.68,.344,mahog,WOOD)
      for(let x of leaves){
         p.arc(x,deck+2.417,z-.183,1.324,1.067,.183,walnut,WOOD,16)
         p.box(x,deck+2.539,z,2.882,.186,.431,teak,WOOD)
         p.box(x,deck+2.687,z,2.643,.231,.142,glass,METAL)
         for(let i=-4;i<=4;i++)p.box(x+i*.283,deck+2.672,z-.108,.041,.201,.072,brass,METAL)
      }
   }
   p.box(0,gallery-.417,-3.694,12.415,.195,6.572,wall,PLASTER)
   for(let x of leaves){
      p.pill(x,gallery-.613,-3.692,.354,.319,.354,cream,BRIGHT)
      for(let y of [.437,.799])p.pill(x,gallery-y,-3.692,.392,.041,.396,bronze,METAL)
   }
}

function sideBay(a,s,i){
   const {G,e,near,p,B,v}=a
   const z=bays[i],top=17.795,bottom=5.986,w=3.205,H=top-bottom
   G(s*12.548,0,z,s*half,()=>{
      arch(a,0,bottom,.03,w,H,glass)
      if(near){
         for(let j=0;j<12;j++)e.box(0,bottom+.386+j*.798,.201,w-.182,.034,.062,bronze)
         for(let t of S)for(let x of [.531,1.019])e.box(x*t,bottom+4.985,.193,.029,9.976,.057,lead)
         e.box(0,bottom+5.163,.212,.143,10.326,.211,brown)
         e.arc(0,top-w*.5,.197,w*.5+.149,w*.5+.149,.089,rock,0,18)
      }
   })
   if(!near)return
   G(s*11.606,0,z,-s*half,()=>{
      const spring=top-w*.5,throat=bottom+.173
      p.box(0,(spring+bottom)*.5,0,w,spring-bottom,.114,walnut,WOOD)
      p.pill(0,spring,.031,w,.123,w,mahog,WOOD,0,half)
      p.arc(0,spring,.087,w*.5,w*.5,.196,wall,PLASTER,20)
      p.arc(0,spring,.134,w*.5+.18,w*.5+.18,.127,ivory,PLASTER,20)
      for(let t of S){
         const h=spring-throat+.686
         p.stamp(1+(i*2+(s>0?1:0)+(t>0?2:0))%12,t*.733,throat+h*.5,.142,1.345,h)
         p.arc(t*.733,spring+.032,.141,.712,.708,.09,walnut,WOOD,13)
         p.pill(t*1.657,(throat+spring)*.5,.016,.222,spring-throat+.267,.216,ivory,PLASTER)
         p.pill(t*1.658,spring-.193,.097,.317,.371,.327,wall,PLASTER)
         for(let j=0;j<3;j++)p.box(.733*t,throat+(j+1)*h/4,.181,1.336,.031,.061,bronze,METAL)
      }
      p.box(0,(throat+spring)*.5,.153,.082,spring-throat+.063,.138,mahog,WOOD)
      p.arc(0,spring+.904,.17,.398,.406,.064,brass,METAL,12,0,tau)
      p.pill(0,spring+.903,.121,.698,.064,.699,cream,BRIGHT,0,half)
      p.box(0,bottom+.057,.178,3.759,.19,.611,ivory,PLASTER)
      p.box(0,bottom-.164,.261,3.608,.194,.441,dove)
   })
}

function upperDeck(a){
   const {p}=a
   const y=gallery
   p.box(0,y-.179,-3.907,12.54,.358,5.972,teak,OAK)
   p.box(0,y-.191,-7.64,23.532,.382,1.494,oak,OAK)
   // Extend across the organ hall. Each side stair has its own cut.
   for(let s of S){
      p.box(9.051*s,y-.173,-22.038,1.745,.346,27.302,oak,OAK)
      p.box(10.78*s,y-.176,-8.505,1.715,.352,.242,oak,OAK)
      p.box(10.783*s,y-.172,-26.178,1.727,.344,19.021,oak,OAK)
      p.box(11.709*s,y-.174,-22.012,.183,.348,27.263,oak,OAK)
      p.box(9.148*s,y+.01,-22.451,1.221,.023,26.159,silk,CARPET)
      for(let z of trusses.slice(0,7)){
         const x=8.273*s
         p.pill(x,deck+1.841,z,.212,3.674,.218,mahog,WOOD)
         for(let [V,w,h,c] of [[.109,.442,.201,walnut],[.222,.381,.119,teak],[.632,.263,.693,walnut],[.973,.349,.108,oak],[3.336,.378,.145,teak]]){
            p.pill(x,deck+V,z,w,h,w,c,WOOD)
         }
         p.item('crown',x,y-.892,z,.554,.487,.561,walnut,WOOD)
         p.box(x,y-.623,z,.691,.157,.628,teak,WOOD)
         for(let t of S){
            p.link(x,y-1.361,z+.103*t,x,y-.534,z+.882*t,.121,mahog,WOOD,true)
            p.link(x+.063*t,y-1.174,z,x+.612*t,y-.48,z,.091,walnut,WOOD,true)
         }
      }
   }
   p.box(0,y+.013,-7.631,16.628,.031,1.084,wine,CARPET)
}
function galleryRail(a,x,z,yaw,length){
   const {G,p,eco}=a
   G(x,gallery,z,yaw,()=>{
      const n=ceil(length/.783)
      p.box(0,.224,0,length,1.238,.181,walnut,WOOD)
      for(let [y,w,h,c] of [[-.487,.268,.146,mahog],[-.324,.229,.137,teak],[-.187,.284,.045,oak],[.756,.219,.089,oak],[.859,.247,.136,teak],[.959,.271,.092,mahog]]){
         p.box(0,y,.004,length+.037,h,w,c,WOOD)
      }
      for(let i=0;i<n;i++){
         const u=((i+.5)/n-.5)*length,w=length/n
         p.box(u,.271,.106,w-.079,.831,.069,teak,WOOD)
         p.box(u,.268,.146,w-.179,.649,.037,shadow,WOOD)
         p.arc(u,.313,.164,.202,.218,.073,oak,WOOD,eco?6:10,0,tau)
         for(let j=0;j<4;j++){
            const t=pi*j/2
            p.box(u+.113*cos(t),.315+.108*sin(t),.182,.152,.103,.074,teak,WOOD,0,0,t)
         }
         p.ball(u,.315,.177,.143,.153,.073,brass,METAL)
         p.pill(u-w*.5,.211,.138,.099,.876,.105,oak,WOOD)
      }
   })
}
function gallerySteps(a,s){
   const {p}=a
   const cx=(stairLeft+stairRight)*.5*s,w=stairRight-stairLeft
   for(let j=0;j<risers;j++){
      const z=stairAt+(j+.5)*stairRun,y=deck+rise*(j+1)
      p.box(cx,y-.119,z,w,.225,stairRun+.008,walnut,WOOD)
      p.box(cx,y-.017,z-.121,w+.015,.033,.09,teak,WOOD)
      p.box(cx,y+.001,z,1.121,.016,stairRun+.01,red,CARPET)
      p.box(cx,y-.072,z-stairRun*.5-.011,1.121,.177,.018,wine,CARPET)
      for(let x of [cx-.531,cx+.531])p.box(x,y+.013,z-stairRun*.441,.089,.014,.034,gold,METAL)
      for(let t of S){
         const x=cx+t*(w*.5-.011)
         p.pill(x,y+.454,z,.041,.913,.043,walnut,WOOD)
         if(j%3===0)p.ball(x,y+.69,z,.126,.116,.119,oak,WOOD)
      }
   }
   for(let t of S){
      const x=cx+t*(w*.5-.016)
      p.link(x,deck+.071,stairAt,x,gallery-.126,stairEnd,.201,teak,WOOD,true)
      p.link(x,deck+1.035,stairAt,x,gallery+1.036,stairEnd,.077,oak,WOOD)
      for(let [z,y] of [[stairAt,deck],[stairEnd,gallery]]){
         p.box(x,y+.519,z,.154,1.179,.15,teak,WOOD)
         p.pill(x,y+1.127,z,.173,.061,.176,brass,METAL)
         p.ball(x,y+1.217,z,.171,.191,.173,mahog,WOOD)
      }
   }
   const u=s*stairLeft
   p.box(u,gallery+.431,(stairAt+stairEnd)*.5,.116,.857,stairEnd-stairAt,teak,WOOD)
   p.box(u,gallery+.909,(stairAt+stairEnd)*.5,.172,.102,stairEnd-stairAt,mahog,WOOD)
   p.box(cx,gallery+.463,stairAt-.073,w,.936,.177,mahog,WOOD)
   p.box(cx,gallery+.922,stairAt-.087,w+.041,.113,.211,teak,WOOD)
}
function balcony(a){
   const {k,p}=a
   phase(k,function decks(){upperDeck(a)},function organRail(){galleryRail(a,0,-8.373,pi,16.643)})
   for(let s of S){
      phase(k,function stair(){gallerySteps(a,s)},function sideRail(){galleryRail(a,8.276*s,-22.011,-s*half,27.249)},
         function choirRail(){galleryRail(a,9.936*s,-35.681,pi,3.614)})
   }
}

function pew(a,o,i){
   const {p,eco,G,k}=a
   const {x,y,z,w,g}=o,r=k.rng(64987+293*i)
   const W=w*.5
   G(x,y,z,0,()=>{
      p.box(0,.276,.252,w-.077,.546,.104,walnut,WOOD)
      p.box(0,.373,-.019,w-.084,.082,.507,mahog,WOOD)
      p.box(0,.432,-.061,w-.117,.061,.394,wine,CARPET)
      p.box(0,.747,.211,w-.092,.686,.083,teak,WOOD,0,.099)
      p.box(0,1.064,.248,w-.036,.069,.122,oak,WOOD)
      p.box(0,.579,.291,w-.164,.046,.11,walnut,WOOD)
      p.box(0,.639,.353,w-.233,.089,.035,mahog,WOOD)
      p.box(0,.159,.413,w-.188,.06,.102,walnut,WOOD)
      if(!eco)p.box(0,.198,.432,w-.213,.043,.096,silk,CARPET)
      for(let s of S){
         const u=s*(W-.039)
         p.box(u,.533,.017,.078,1.052,.555,mahog,WOOD)
         p.box(u,.999,.088,.097,.196,.427,teak,WOOD)
         p.box(u,.956,-.173,.094,.093,.298,oak,WOOD)
         p.box(u,.158,-.168,.096,.288,.194,walnut,WOOD)
         p.box(u+.042*s,.627,.013,.017,.464,.293,teak,WOOD)
         p.box(u+.054*s,.631,.013,.014,.379,.206,walnut,WOOD)
         p.box(u+.047*s,.921,.026,.018,.067,.137,brass,METAL)
         if(!eco)p.ball(u,1.079,.049,.105,.126,.437,oak,WOOD)
      }
      const n=w>4?4:w>2?2:1
      for(let j=0;j<n;j++){
         const u=(.5+j-n*.5)*(.71*w/n+.18)
         if(j!==0&&eco||r()<.14)continue
         const c=[navy,silk,0x21392f][floor(3*r())]
         p.box(u,.727,.302,.176,.239,.06,c)
         if(!eco){
            p.box(u,.846,.303,.163,.01,.054,pale)
            p.box(u,.724,.343,.178,.241,.016,c)
            if(c===silk)p.stamp(18,u,.745,.354,.151,.193,0,PAPER,0,.004)
            else {
               p.box(u,.758,.356,.012,.074,.007,brass,METAL)
               p.box(u,.769,.354,.061,.013,.008,brass,METAL)
            }
         }
      }
   })
}
function seats(a){
   for(let i=0;i<benches.length;i+=6)phase(a.k,function pews(){
      for(let j=i;j<min(i+6,benches.length);j++)pew(a,benches[j],j)
   })
}

function vault(a){
   const {p}=a
   const pitch=atan2(8.133,11.899)
   for(let s of S){
      p.box(s*5.942,23.511,-24.935,14.547,.361,35.943,wall,PLASTER,0,0,-s*pitch)
      p.box(s*3.087,25.474,-3.873,7.673,.352,6.272,wall,PLASTER,0,0,-s*pitch)
      p.box(s*11.723,19.329,-24.929,.442,.591,35.968,oak,WOOD)
      for(let j=0;j<6;j++){
         const x=s*(.337+2.047*j)
         p.box(x,27.337-.6835*abs(x),-24.941,.162,.157,35.947,mahog,WOOD)
      }
   }
   p.box(0,27.28,-24.946,.428,.677,35.901,walnut,WOOD)
   // Close the back of the high rose gable and tower walls.
   for(let s of S){
      for(let j=0;j<19;j++){
         const u=(j+.5)*6.269/19,h=27.609-.681*u
         p.box(s*u,(h+21.416)*.5,-.791,6.269/19,h-21.416,.342,wall,PLASTER)
      }
      p.box(s*6.151,21.863,-3.824,.194,3.211,6.644,soft,PLASTER)
      for(let j=0;j<18;j++){
         const u=6.136+(j+.5)*5.62/18,h=27.633-.676*u
         if(h>20.403)p.box(s*u,(h+20.403)*.5,-7.061,5.62/18,h-20.403,.127,wall,PLASTER)
      }
   }
   // A succession of wooden ties, king posts and paired arched braces.
   for(let s of S)p.box(s*5.164,20.533,-24.935,.279,.269,35.936,walnut,WOOD)
}
function truss(a,z){
   const {p,eco}=a
   const c=mahog
   p.box(0,21.518,z,23.221,.354,.384,walnut,WOOD)
   p.box(0,24.332,z,.331,6.567,.343,c,WOOD)
   p.item('crown',0,20.984,z,.621,.672,.624,oak,WOOD)
   p.ball(0,20.483,z,.334,.414,.343,teak,WOOD)
   for(let s of S){
      p.link(11.659*s,19.117,z,0,27.183,z,.462,c,WOOD,true)
      p.link(11.353*s,15.384,z,2.792*s,24.85,z,.248,walnut,WOOD,true)
      p.link(11.258*s,18.937,z,6.317*s,23.937,z,.329,walnut,WOOD,true)
      p.link(7.198*s,21.638,z,2.213*s,25.42,z,.259,walnut,WOOD,true)
      p.link(5.739*s,21.653,z,.207*s,26.046,z,.238,teak,WOOD,true)
      p.link(5.191*s,21.536,z,.123*s,26.94,z,.233,teak,WOOD,true)
      p.box(11.452*s,16.445,z,.372,6.332,.392,mahog,WOOD)
      p.box(s*6.051,22.142,z,.31,1.461,.361,c,WOOD)
      for(let y of [13.743,15.479,18.934]){
         p.box(s*11.413,y,z,.528,.277,.559,oak,WOOD)
         p.box(s*11.401,y+.223,z,.553,.115,.596,teak,WOOD)
      }
      p.item('crown',s*11.476,13.228,z,.573,.694,.547,mahog,WOOD)
      p.arc(0,14.826,z,11.47,6.638,.286,c,WOOD,12,s>0?0:half,s>0?half:pi)
      if(eco)continue
      for(let t of S){
         p.link(s*11.486,19.029,z+.207*t,.17*s,26.912,z+.207*t,.071,oak,WOOD)
         for(let n=0;n<6;n++){
            const u=s*(.903+n*1.819),v=27.079-.689*abs(u)
            p.ball(u,v,z+.241*t,.091,.099,.046,bronze,METAL)
         }
         p.arc(s*4.732,22.698,z+.023*t,.727,.706,.116,teak,WOOD,14,0,tau)
      }
   }
}
function chandelier(a,x,y,z){
   const {p,eco,G}=a
   G(x,y,z,0,()=>{
      for(let t of [-.411,.347]){
         p.item('band',0,t,0,1.522,1.522,1.072,bronze,METAL,-1,0,half)
         p.item('band',0,t-.114,0,1.393,1.393,.649,brass,METAL,-1,0,half)
      }
      p.pill(0,.022,0,.097,2.188,.096,bronze,METAL)
      p.pill(0,-.397,0,.672,.162,.669,pale,BRIGHT)
      p.ball(0,-.73,0,.218,.409,.211,brass,METAL)
      for(let j=0;j<10;j++){
         let t=j*tau/10,u=sin(t),v=cos(t)
         p.pill(.639*u,-.017,.639*v,.217,.716,.222,cream,BRIGHT)
         p.pill(.733*sin(t+.311),-.032,.733*cos(t+.311),.043,.841,.046,bronze,METAL)
         if(j%2===0){
            p.link(.644*u,.298,.644*v,0,1.157,0,.051,brass,METAL)
            p.link(.519*u,.404,.519*v,0,3.413,0,.021,black)
            if(!eco)p.ball(.627*u,-.537,.627*v,.109,.19,.112,brass,METAL)
         }
      }
      p.pill(0,3.129,0,.321,.372,.307,brass,METAL)
      p.pill(0,(21.491-y+3.09)*.5,0,.043,21.54-y-3.09,.044,black)
      p.item('crown',0,3.423,0,.414,.362,.411,bronze,METAL)
   })
}
function ceiling(a){
   const {k}=a
   phase(k,function panels(){vault(a)})
   for(let z of trusses)phase(k,function timber(){truss(a,z)})
   for(let j=0;j<6;j++)phase(k,function pendant(){
      for(let s of S)chandelier(a,s*5.126,10.918+.069*sin(j),bays[j]-.311)
   })
}

function archway(a){
   const {p}=a,spring=13.668,r=5.382
   for(let s of S){
      p.box(s*8.537,10.677,-42.031,6.322,19.338,.674,soft,PLASTER)
      for(let k=0;k<26;k++){
         const x=(k+.5)*r/26,H=spring+sqrt(r*r-x*x)
         p.box(s*x,(20.342+H)*.5,-42.072,r/26,20.342-H,.546,soft,PLASTER)
      }
      for(let k=0;k<34;k++){
         const x=(k+.5)*11.752/34,H=27.531-.679*x
         if(H>20.332)p.box(s*x,(H+20.332)*.5,-42.148,11.752/34,H-20.332,.308,wall,PLASTER)
      }
      p.box(s*5.642,7.417,-43.333,.628,12.554,3.416,wall,PLASTER)
      for(let [x,r,z,c] of [[5.267,.231,-41.729,wall],[5.557,.302,-41.696,pale],[5.946,.381,-41.852,wall],[6.301,.172,-41.744,pale]]){
         p.pill(s*x,7.606,z,r,12.718,r,c,PLASTER)
         p.pill(s*x,2.241,z,r+.202,1.397,r+.193,dove,PLASTER)
         p.pill(s*x,3.058,z,r+.217,.239,r+.211,ash)
         p.item('crown',s*x,13.478,z,r+.262,.551,r+.259,ivory,PLASTER)
      }
      p.box(s*5.766,13.757,-42.681,1.679,.218,2.843,pale,PLASTER)
      p.box(s*5.773,13.959,-42.673,1.583,.19,2.871,dove,PLASTER)
      p.box(s*8.131,7.983,-41.666,1.763,2.277,.107,shadow,WOOD)
      p.arc(s*8.131,9.102,-41.557,.888,.872,.119,dove,PLASTER)
      p.pill(s*8.131,9.105,-41.591,1.812,.118,1.795,walnut,WOOD,0,half)
      for(let i=0;i<16;i++)p.box(s*8.131,6.951+.183*i,-41.488,i>11?2.31-.067*i:1.727,.116,.131,teak,WOOD,0,.191)
   }
   for(let [r,w,z,c] of [[5.275,.263,-41.734,pale],[5.549,.312,-41.639,dove],[5.879,.318,-41.702,pale],[6.282,.241,-41.698,wall],[6.496,.135,-41.573,ivory]]){
      p.arc(0,spring,z,r,r,w,c,PLASTER,40)
   }
   for(let j=0;j<41;j++){
      const t=pi*(j+.5)/41
      p.box(6.129*cos(t),spring+6.129*sin(t),-41.623,.118,.227,.138,dove,PLASTER,0,0,t)
   }
}
function sanctuaryFloor(a){
   const {p}=a
   for(let j=0;j<3;j++){
      const z=-36.709-(j+.5)*.351,y=deck+.166*(j+1)
      p.box(0,y-.367,z,12.896,.734,.351,wall,TILE)
      p.box(0,y-.041,z+.176,12.967,.07,.077,dove)
      p.box(0,y-.083,z+.16,12.932,.021,.052,bronze,METAL)
   }
   p.box(0,choir-.416,-41.009,12.915,.832,6.494,soft,TILE)
   for(let i=0;i<2;i++){
      const y=choir+(i+1)*.164,z=-44.257-(i+.5)*.366
      p.box(0,y-.499,z,11.572,.998,.366,ivory)
      p.box(0,y-.027,z+.183,11.582,.054,.058,dove)
   }
   p.box(0,altar-.582,-47.985,10.639,1.164,5.992,wall,TILE)
   p.box(0,altar+.009,-47.073,5.818,.018,3.327,wine,CARPET)
   for(let s of S){
      for(let x of [1.831,4.297]){
         p.box(x*s,choir+.419,-43.975,.107,.866,.121,teak,WOOD)
         p.ball(x*s,choir+.943,-43.975,.142,.163,.144,oak,WOOD)
      }
      p.box(3.068*s,choir+.808,-43.975,2.512,.089,.117,mahog,WOOD)
      p.box(3.068*s,choir+.144,-43.686,2.712,.224,.344,teak,WOOD)
      p.box(3.068*s,choir+.284,-43.604,2.694,.088,.363,wine,CARPET)
      for(let j=0;j<11;j++)p.pill(s*(1.932+j*.221),choir+.415,-43.968,.03,.663,.032,brass,METAL)
      p.box(4.921*s,choir+1.218,-43.199,.347,2.412,3.713,oak,WOOD)
      p.box(4.527*s,choir+.278,-43.175,.633,.531,3.619,walnut,WOOD)
      p.box(4.469*s,choir+.553,-43.177,.572,.074,3.551,wine,CARPET)
      for(let j=0;j<5;j++){
         p.box(4.697*s,choir+1.592,-41.793-j*.694,.123,1.488,.534,mahog,WOOD)
         p.box(4.501*s,choir+.771,-41.442-j*.694,.66,.319,.119,teak,WOOD)
      }
   }
}
function choirWall(a){
   const {p,G}=a
   const z=-44.893,r=5.412,n=11
   for(let j=-5;j<=5;j++){
      const t=j*pi/n,w=2*r*Math.tan(pi/(2*n))
      G(-r*sin(t),0,z-r*cos(t),t,()=>{
         p.box(0,10.924,-.128,w+.133,18.626,.302,soft,PLASTER)
         for(let y of [2.437,3.819,11.487,18.934])p.box(0,y,.098,w+.076,.137,.189,ivory,PLASTER)
         p.box(w*.5,10.519,.044,.126,18.426,.133,wall,PLASTER)
         p.box(0,altar+1.122,.104,w+.062,2.311,.137,teak,WOOD)
         p.box(0,altar+1.103,.222,w-.247,1.977,.163,walnut,WOOD)
         p.box(0,altar+1.074,.318,w-.437,1.763,.087,teak,WOOD)
         p.box(0,altar+2.304,.248,w+.126,.179,.293,oak,WOOD)
         if(j===0||abs(j)===3){
            p.box(0,14.268,.121,1.537,4.144,.181,mahog,WOOD)
            p.pill(0,16.371,.116,1.546,.197,1.534,walnut,WOOD,0,half)
            p.stamp(j===0?3:j<0?11:8,0,14.626,.237,1.281,4.667)
            p.arc(0,16.343,.174,.823,.914,.199,dove,PLASTER)
            for(let s of S){
               p.pill(s*.777,14.27,.194,.127,4.24,.111,ivory,PLASTER)
               p.box(s*.194,14.62,.309,.036,4.431,.053,bronze,METAL)
            }
            for(let k=0;k<6;k++)p.box(0,12.936+.658*k,.302,1.402,.036,.07,bronze,METAL)
            p.box(0,12.135,.274,1.739,.221,.396,pale,PLASTER)
         }
         if(j%2===0){
            p.pill(.756,10.816,.197,.258,13.483,.248,ivory,PLASTER)
            p.link(.756,17.464,.197,.268,20.185,2.37,.248,pale,PLASTER)
         }
      })
   }
   p.pill(0,20.247,z-1.574,8.587,.273,8.578,wall,PLASTER)
   p.box(0,20.206,-44.438,10.688,.307,4.226,wall,PLASTER)
   for(let s of S)p.box(5.382*s,14.689,-43.335,.261,10.872,3.494,wall,PLASTER)
}
function altarTable(a){
   const {p,G}=a
   // Dark hanging cross, inset bevels and four terminals.
   G(0,8.124,-49.637,0,()=>{
      for(let [l,w,z,c,t] of [[1,.389,0,walnut,WOOD],[.95,.231,.102,teak,WOOD],[.83,.028,.178,brass,METAL]]){
         p.box(0,0,z,w,l*4.878,.17,c,t)
         p.box(0,.649,z+.03,3.024*l,w,.159,c,t)
      }
      for(let s of S){
         p.box(1.493*s,.65,.117,.157,.528,.207,oak,WOOD)
         p.box(0,2.351*s,.117,.55,.172,.191,oak,WOOD)
      }
      p.item('band',0,.642,.261,.407,.407,.221,gold,METAL)
   })
   G(0,altar,-47.437,0,()=>{
      p.box(0,.543,0,3.193,1.062,1.221,walnut,WOOD)
      p.box(0,1.033,0,3.312,.183,1.313,oak,WOOD)
      p.box(0,1.151,0,3.374,.071,1.357,ivory)
      p.box(0,.746,.686,2.937,.828,.031,0x1c5744,CARPET)
      for(let s of S)p.box(s*1.34,.742,.704,.044,.809,.021,gold,METAL)
      p.box(0,.735,.723,.046,.597,.021,gold,METAL)
      p.box(0,.806,.726,.353,.046,.027,gold,METAL)
      p.box(0,1.218,.227,.79,.054,.508,teak,WOOD)
      for(let s of S){
         p.stamp(19,s*.181,1.252,.227,.338,.437,0,PAPER,-half,.011)
         for(let j=0;j<3;j++){
            const x=s*(.842+.293*j),y=1.566+.098*j
            p.pill(x,1.171,-.241,.159,.097,.142,brass,METAL)
            p.pill(x,(y+1.211)*.5,-.237,.041,y-1.169,.043,gold,METAL)
            p.pill(x,y,-.241,.161,.049,.157,brass,METAL)
            p.pill(x,y+.141,-.24,.063,.302,.067,ivory)
            p.ball(x,y+.331,-.24,.043,.102,.054,cream,CANDLE)
         }
      }
   })
   p.box(0,altar+.113,-46.185,.991,.193,.411,teak,WOOD)
   p.box(0,altar+.243,-46.156,.998,.114,.384,wine,CARPET)
}
function sanctuary(a){
   phase(a.k,function triumph(){archway(a)},function dais(){sanctuaryFloor(a)},
      function semicircle(){choirWall(a)},function offertory(){altarTable(a)})
}

// The chancel cases face the nave and turn along the side galleries.
// The five separate rear groups below the rose include the tall pedals.
function pipeField(a,x,y,z,yaw,width,count,height,bend=0){
   const {p,G,eco}=a
   G(x,y,z,yaw,()=>{
      const w=width/count
      p.box(0,-.113,0,width+.067,.231,.431,walnut,WOOD)
      p.box(0,-.028,.189,width+.107,.088,.177,brass,METAL)
      for(let i=0;i<count;i++){
         const t=2*(i+.5)/count-1,part=max(0,1-abs(t-bend)/(1+abs(bend)))
         const u=t*width*.5
         const d=w*(.639+.333*part)
         const f=.346+.118*part
         const h=.263+height*(.141+.859*part**1.426)
         const pz=.057*cos(t*2)
         const color=i%7===1?0xbdb6b0:i%5===0?0xd4c0ac:0xb7b3ac
         p.pill(u,f+h*.5,pz,d,h,d,color,METAL)
         p.item('crown',u,f*.5,pz,d,f,d,dove,METAL)
         p.box(u,f+.071,pz+.477*d,.461*d,.071,.036,0x2a2622)
         if(!eco){
            p.box(u,f+.129,pz+.502*d,.579*d,.029,.047,dove,METAL,0,.213)
            p.pill(u,f+h-.027,pz,d+.006,.034,d+.006,dove,METAL)
            p.pill(u,f+h+.001,pz,d*.771,.011,d*.761,black)
         }
      }
      for(let t of S)p.pill(t*(width*.5+.026),-.173,.153,.042,.496,.048,brass,METAL)
   })
}
function backOrgan(a){
   const {G,p}=a
   G(0,0,-1.207,pi,()=>{
      roseFace(a,p,0,18.382,0,3.017,true)
      for(let s of S){
         p.pill(5.766*s,12.347,.097,.473,13.116,.426,ivory,PLASTER)
         for(let y of [8.812,14.364,18.823])p.pill(5.76*s,y,.095,.629,.236,.618,dove,PLASTER)
      }
      p.box(0,gallery+1.492,.661,11.603,2.975,1.267,walnut,WOOD)
      for(let j=-5;j<=5;j++){
         p.box(j*1.011,gallery+1.452,1.341,.937,2.563,.103,teak,WOOD)
         p.box(j*1.011,gallery+1.447,1.413,.721,2.303,.067,mahog,WOOD)
         for(let i=0;i<4;i++)p.box(j*1.011+(i-1.5)*.171,gallery+1.476,1.493,.039,2.347,.071,oak,WOOD)
      }
      p.box(0,gallery+2.944,1.307,11.699,.174,.576,teak,WOOD)
      p.box(0,gallery+.128,1.434,11.641,.227,.313,shadow,WOOD)
   })
   for(let j=-2;j<=2;j++){
      const h=abs(j)===1?5.199:j===0?2.951:3.123
      pipeField(a,j*2.199,gallery+3.174,-2.583,pi,2.149,17,h,abs(j)>1?-Math.sign(j)*.9:0)
   }
}
function sideOrgan(a,s){
   const {p,G}=a
   G(s*9.144,0,-39.246,0,()=>{
      p.box(0,choir+1.994,0,5.481,4.197,5.191,walnut,WOOD)
      p.box(0,5.562,0,5.601,.257,5.473,teak,WOOD)
      p.box(0,5.857,0,5.666,.191,5.568,mahog,WOOD)
      for(let i=0;i<7;i++)for(let j=0;j<2;j++){
         const x=(i-3)*.732,y=choir+1.61*j+.911
         p.box(x,y,2.622,.623,1.382,.134,teak,WOOD)
         p.box(x,y,2.716,.461,1.182,.071,mahog,WOOD)
         p.box(-2.797*s,y,x,.173,1.437,.642,teak,WOOD)
         p.box(-2.887*s,y,x,.069,1.251,.459,mahog,WOOD)
      }
      for(let v of S){
         p.pill(2.466*v,4.954,2.667,.241,1.451,.237,oak,WOOD)
         p.arc(1.587*v,4.521,2.686,.818,.491,.114,mahog,WOOD,11)
      }
      for(let j=0;j<13;j++){
         const u=(j-6)*.394
         p.pill(u,4.996,2.728,.036,.718,.044,brass,METAL)
         p.pill(-2.856*s,4.987,u,.047,.688,.041,brass,METAL)
      }
   })
   pipeField(a,s*9.088,6.014,-36.712,0,5.103,31,5.343,s*.491)
   pipeField(a,s*6.627,6.013,-39.418,-s*half,4.741,27,4.177,s*.683)
   pipeField(a,s*11.232,5.997,-33.942,-s*half,4.097,23,4.83)
   p.box(s*11.214,5.716,-33.975,.634,.194,4.211,walnut,WOOD)
}
function banks(a){
   phase(a.k,function westOrgan(){backOrgan(a)},function rightChoir(){sideOrgan(a,1)},function leftChoir(){sideOrgan(a,-1)})
}

function manuals(a){
   const {p,G,eco}=a
   G(organAt[0],choir,organAt[1],-half,()=>{
      p.box(0,.693,-.28,1.962,1.374,.442,walnut,WOOD)
      p.box(0,1.363,-.187,1.998,.089,.693,teak,WOOD)
      p.box(0,.727,.062,1.914,.124,.731,teak,WOOD)
      for(let s of S){
         p.box(s*.905,.383,.114,.113,.771,.834,mahog,WOOD)
         p.box(s*.909,.052,.083,.162,.099,.964,teak,WOOD)
         p.box(s*.906,.507,.186,.129,.407,.539,teak,WOOD)
         p.box(s*.934,1.066,.163,.114,.673,.614,walnut,WOOD)
         p.box(s*.67,1.068,.114,.413,.601,.319,teak,WOOD)
         p.box(s*.669,1.041,.287,.397,.554,.058,mahog,WOOD)
         p.box(s*.655,1.357,.146,.503,.073,.49,oak,WOOD)
         for(let i=0;i<43;i++){
            const u=s*(.508+floor(i/8)*.064),v=.827+i%8*.06+.024*(floor(i/8)%2)
            p.pill(u,v,.326,.041,.04,.041,bronze,METAL,0,half)
            p.pill(u,v,.349,.033,.023,.034,i%17===0?red:ivory,0,0,half)
            if(!eco)p.box(u,v,.363,.014,.004,.004,black)
         }
      }
      p.box(0,1.286,.078,.737,.111,.063,black)
      p.stamp(17,0,1.289,.123,.171,.091,0,PAPER)
      for(let i=0;i<16;i++){
         p.box((i-7.5)*.041,1.291,.113,.036,.064,.037,i<6?ivory:mahog,0,0,-.21)
      }
      // Four chromatic manuals, 61 keys each. Tags encode the actual
      // octave and manual for the timed key press in the vertex shader.
      const darkKeys=[1,3,6,8,10]
      for(let j=0;j<4;j++){
         const y=.818+j*.093,z=.408-.092*j,w=.0238
         p.box(0,y-.045,z,.924,.066,.181,shadow,WOOD)
         for(let i=0;i<15;i++)p.pill((i-7)*.05,y-.043,z+.099,.021,.018,.021,i%7?ivory:bronze,0,0,half)
         let white=0
         for(let n=0;n<=60;n++){
            const blackNote=darkKeys.includes(n%12)
            const x=(white-18+(blackNote?0:.5))*w
            p.item('box',x,y+(blackNote?.021:0),z-(blackNote?.031:0),blackNote?.0129:.0227,blackNote?.026:.019,blackNote?.088:.151,blackNote?black:ivory,KEY,100*j+n)
            if(!blackNote)white++
         }
         for(let s of S)p.box(s*.456,y-.026,z,.039,.091,.187,teak,WOOD)
      }
      p.box(0,.099,.452,1.174,.167,.689,shadow,WOOD)
      let count=0
      for(let n=0;n<32;n++){
         const dark=darkKeys.includes(n%12)
         const x=(count-9.5+(dark?0:.5))*.058
         p.item('box',x,.18+x*x*.153+(dark?.037:0),.438-(dark?.153:0),dark?.027:.038,dark?.056:.028,dark?.214:.522,dark?walnut:oak,KEY,400+n,-x*.18)
         if(!dark)count++
      }
      for(let j=-1;j<=1;j++){
         p.box(j*.138,.419,.168,.119,.291,.056,bronze,METAL,0,-.429)
         for(let i=0;i<4;i++)p.box(j*.138,.323+i*.041,.25-i*.019,.108,.012,.028,brass,METAL)
      }
      for(let i=-7;i<=7;i++)p.pill(i*.066,.587,.24,.036,.052,.04,i%5?ivory:black,0,half)
      p.box(0,1.49,-.143,.673,.446,.032,walnut,WOOD,0,-.354)
      for(let s of S)p.stamp(19,.144*s,1.523,-.111,.281,.369,0,PAPER,-.354)
      p.box(0,.592,.854,1.308,.086,.424,oak,WOOD)
      p.box(0,.639,.855,1.279,.035,.401,teak,WOOD)
      for(let s of S){
         p.box(.527*s,.282,.861,.068,.556,.283,walnut,WOOD)
         p.box(.527*s,.031,.856,.088,.064,.424,teak,WOOD)
      }
   })
}

function narthex(a){
   const {G,p}=a
   for(let s of S){
      G(5.374*s,deck,-2.631,-s*half,()=>{
         p.box(0,.453,0,2.037,.894,.761,mahog,WOOD)
         p.box(0,.893,.014,2.118,.093,.864,teak,WOOD)
         for(let j=-1;j<=1;j++){
            const x=.631*j
            p.box(x,.471,.392,.579,.684,.088,oak,WOOD)
            p.box(x,.457,.453,.462,.567,.051,teak,WOOD)
            p.ball(x+.188,.674,.499,.068,.069,.093,brass,METAL)
            p.box(x,.974,.153,.296,.132,.334,ivory)
            p.stamp(19,x,1.048,.153,.278,.318,.019,PAPER,-half,.009)
            p.box(x,1.138,-.198,.559,.393,.099,navy)
            p.stamp(j===0?18:16,x,1.138,-.131,.488,.342,0,PAPER)
         }
      })
      G(5.983*s,deck,-4.429,-s*half,()=>{
         p.box(0,1.63,0,1.543,1.374,.211,oak,WOOD)
         p.stamp(16,0,1.63,.126,1.402,1.264,0,PAPER)
      })
   }
}
function aisleTrim(a,s){
   const {G,p,eco}=a
   // Small lamps and memorial tablets beneath the side galleries.
   for(let i=2;i<6;i++)G(11.467*s,deck,bays[i],-s*half,()=>{
      p.box(0,1.691,.034,1.31,.799,.226,mahog,WOOD)
      p.box(0,1.713,.157,1.216,.737,.048,brass,METAL)
      p.box(0,1.706,.21,1.136,.661,.056,bronze,METAL)
      for(let j=0;j<5;j++)p.box(0,1.493+.106*j,.247,.429+.381*abs(sin(j+i*.84)),.028,.012,brass,METAL)
      p.box(0,2.346,.115,.894,.086,.133,teak,WOOD)
      p.pill(0,2.57,.227,.226,.363,.191,cream,BRIGHT)
      for(let h of [2.368,2.731])p.pill(0,h,.221,.263,.084,.233,bronze,METAL)
      for(let q of S)p.pill(q*.929,.527,.041,.09,.88,.101,oak,WOOD)
      if(eco)return
      p.box(0,.454,.268,1.65,.688,.194,walnut,WOOD)
      p.box(0,.814,.244,1.747,.091,.427,teak,WOOD)
      for(let j=-7;j<=7;j++)p.box(j*.104,.48,.371,.043,.639,.032,brass,METAL)
   })
}
function pulpit(a){
   const {p,G}=a
   G(-4.862,deck,-36.007,.189,()=>{
      for(let [y,w,h,c] of [[.14,1.519,.268,walnut],[.297,1.606,.087,teak],[.842,1.431,1.028,mahog],[1.27,1.576,.144,teak],[1.429,1.637,.112,oak]]){
         p.pill(0,y,0,w,h,w,c,WOOD,pi/8)
      }
      for(let j=0;j<8;j++){
         const t=j*pi/4
         G(.675*sin(t),0,.675*cos(t),t,()=>{
            p.box(0,.724,.041,.452,.63,.093,teak,WOOD)
            p.box(0,.72,.106,.398,.571,.052,walnut,WOOD)
            p.arc(0,.932,.161,.166,.184,.054,oak,WOOD,8)
            for(let s of S)p.pill(s*.171,.736,.154,.051,.409,.067,oak,WOOD)
            p.box(0,.782,.154,.031,.301,.039,brass,METAL)
            p.box(0,.833,.154,.169,.031,.039,brass,METAL)
         })
      }
      p.box(0,1.504,-.114,.813,.151,.576,mahog,WOOD,0,-.18)
      for(let s of S)p.stamp(19,s*.186,1.594,-.123,.352,.521,0,PAPER,-half-.181,.011)
      p.link(-.423,1.493,.399,-.17,1.846,.012,.016,black)
      p.link(-.169,1.846,.012,-.124,1.872,-.075,.036,rail)
   })
   G(4.749,deck,-36.062,-.163,()=>{
      p.box(0,.089,0,.939,.176,.687,walnut,WOOD)
      p.pill(0,.634,0,.168,1.064,.182,teak,WOOD)
      p.item('crown',0,1.083,0,.432,.389,.466,oak,WOOD)
      p.box(0,1.319,0,.912,.097,.638,teak,WOOD,0,-.211)
      p.box(0,.917,.303,.574,.774,.043,0x165c53)
      p.box(0,.881,.331,.038,.519,.016,brass,METAL)
      p.box(0,.948,.336,.277,.032,.017,brass,METAL)
      for(let s of S)p.stamp(19,s*.179,1.392,.005,.343,.511,0,PAPER,-half-.212,.012)
   })
}
function flowers(a){
   const {G,p,k,eco}=a,r=k.rng(41987)
   for(let s of S)G(s*2.958,altar,-48.303,0,()=>{
      p.pill(0,.582,0,.177,1.109,.169,brass,METAL)
      for(let [y,w,h] of [[.074,.517,.095],[.236,.335,.164],[1.133,.414,.117]])p.pill(0,y,0,w,h,w,brass,METAL)
      p.item('crown',0,1.382,0,.541,.419,.556,dove,PLASTER)
      for(let i=0;i<(eco?14:32);i++){
         const t=i*2.39996,u=(.168+.302*r())*(.6+.4*sin(i)),x=cos(t)*u,z=sin(t)*u,h=2.274-.834*u+.281*r()
         p.link(0,1.453,0,x,h,z,.013,0x284834)
         p.ball(x*.771,h-.141,z*.721,.187,.197,.107,i%3?0x315b38:0x496837,0,t,.324)
         p.ball(x,h,z,.129,.133,.143,i%3?ivory:0xffddb3,0,t,.593)
         if(!eco){
            p.ball(x+.052,h-.011,z,.147,.116,.151,pale)
            p.ball(x,h+.07,z-.02,.047,.046,.043,gold)
         }
      }
   })
}
function furnish(a){
   phase(a.k,function foyer(){narthex(a)},function leftBay(){aisleTrim(a,-1)},
      function rightBay(){aisleTrim(a,1)},function sermon(){pulpit(a)},function lilies(){flowers(a)})
}

// Original four-voice voluntary in D. The gesture starts the clock
// and the keys together. Opt-in sound uses the existing city audio bus.
const program={clock:null,start:-200,span:0,parts:null,menu:{label:'',trigger(){
   if(!program.clock)return
   const t=program.clock.value
   program.start=t<program.start+program.span?-200:t
}}}
function voluntary(){
   const bars=[
      [38,57,62,66,69,71,69],[45,57,64,73,71,69,64],
      [47,54,62,66,71,69,66],[43,55,59,62,64,66,67],
      [40,55,64,71,69,67,64],[42,54,62,69,66,64,62],
      [43,55,62,59,62,66,67],[45,57,61,64,69,73,76],
      [38,57,62,78,76,74,69],[36,52,60,67,69,72,76],
      [35,55,59,74,71,67,62],[33,57,61,64,69,71,73],
      [31,55,62,71,74,76,74],[38,57,62,69,66,64,62],
      [40,55,64,67,71,74,76],[45,57,61,73,71,69,64],
      [43,55,62,59,62,67,71],[42,57,62,69,66,62,69],
      [45,57,64,73,76,73,69],[38,57,66,74,0,0,0]
   ]
   const notes=[]
   let t=0
   for(let [j,[pedal,lower,upper,...treble]] of bars.entries()){
      const beat=.693*(1+.023*sin(j*.931)+(j%4===3?.051:0)+max(0,j-16)*.079)
      const phrase=.681+.117*sin(pi*j/19)+(j>=8&&j<13?.124:0)
      const at=(manual,key,pulse,length,level)=>{
         const tag=manual*100+key-(manual===4?24:36)
         const rank=manual===4?0:manual===0?1:manual===2?2:3
         notes.push({manual,tag,rank,key,at:t+beat*pulse,dur:beat*length,level:level*phrase})
      }
      at(4,pedal,0,3.827,.588)
      at(0,lower,.04,3.818,.416)
      at(2,upper,.017,3.891,.441)
      for(let i=0;i<4;i++)if(treble[i]){
         const last=j===19
         at(j>=8&&j<14?3:1,treble[i],i,last?3.827:.887,.568)
      }
      t+=beat*4
   }
   notes.sort((a,b)=>a.at-b.at)
   return {notes,span:t+1.261}
}
function playing(){
   return program.clock&&program.clock.value>=program.start&&program.clock.value<program.start+program.span
}
function notes(a){
   const u=a.m.chord.value
   u.set(-1,-1,-1,-1)
   if(!playing())return
   const sec=program.clock.value-program.start
   let n=0
   for(let p of program.parts.notes){
      if(p.at>sec)break
      if(p.at+p.dur>sec&&n<4)u.setComponent(n++,p.tag)
   }
}
function stop(k,x,z,e){
   if(x<444||x>455||z< -1852||z> -1840)return null
   const [u,v]=local(x,z)
   if((u-4.628)**2+(v-organAt[1])**2>2.588**2||abs(e-eye-datum-choir)>.393)return null
   program.clock=k.time;program.span=(program.parts||=voluntary()).span
   program.menu.label=playing()?'Stop the organ':'Play the Möller organ  (M sound)'
   return program.menu
}
function music(eye){
   if(!playing()||!eye||eye.y<datum||eye.y>datum+27)return false
   const [x,z]=local(eye.x,eye.z)
   return z<3.47&&z> -51.441&&abs(x)<(z> -6.898?6.731:12.09)
}
function organTone(ctx,basis,series){
   // Fixed pitch sample banks. Attack wind and a detuned companion
   // give the four divisions different colours without an external file.
   const rate=22050,buffer=ctx.createBuffer(1,ceil(rate*5.731),rate),v=buffer.getChannelData(0)
   const root=440*2**((basis-69)/12)
   for(let [multiple,gain] of series){
      const omega=tau*multiple*root/rate,c=cos(omega),s=sin(omega)
      let u=0,w=1
      for(let i=0;i<v.length;i++){
         v[i]+=gain*u
         const z=c*u+s*w
         w=w*c-u*s;u=z
      }
   }
   let seed=558999
   for(let j=0;j<v.length;j++){
      const t=j/rate
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const air=(seed/4294967296-.5)*.012*(1-smooth(.017,.12,t))
      v[j]=(v[j]+air)*smooth(.002,.036,t)*smooth(5.723,5.551,t)
   }
   return buffer
}
function attach(ctx,out){
   const {notes,span}=program.parts||=voluntary()
   const bases=[39,57,62,72]
   const banks=[
      [[1,.164],[2,.079],[3,.017],[4,.021],[6,.012],[2.004,.015]],
      [[1,.161],[2,.067],[3,.029],[4,.012],[5,.003],[1.0017,.037]],
      [[1,.131],[2,.072],[3,.019],[4,.031],[6,.009],[2.0037,.014]],
      [[1,.151],[2,.077],[3,.036],[4,.029],[5,.008],[8,.006],[1.0028,.036]]
   ]
   const voices=[]
   const dry=ctx.createGain(),tail=ctx.createGain()
   dry.gain.value=.816;tail.gain.value=0
   dry.connect(out);tail.connect(out)
   for(let n=0;n<3;n++){
      const delay=ctx.createDelay(1),pan=ctx.createStereoPanner(),mix=ctx.createGain(),feedback=ctx.createGain()
      delay.delayTime.value=[.081,.143,.267][n];feedback.gain.value=[.347,.413,.476][n]
      pan.pan.value=[-.613,.687,-.124][n];mix.gain.value=[.346,.264,.167][n]
      dry.connect(delay);delay.connect(feedback);feedback.connect(delay)
      delay.connect(pan);pan.connect(mix);mix.connect(tail)
   }
   const room=window.CityRecitals.room(ctx,dry,notes,span,n=>({
      buffer:voices[n.rank],rate:2**((n.key-bases[n.rank])/12)
   }),1.957)
   const stats=room.stats
   let audible=false
   function silence(){
      if(!audible)return
      audible=false;room.silence()
      tail.gain.setTargetAtTime(0,ctx.currentTime,.043)
   }
   function update(eye,yaw,time,now){
      if(!music(eye)){silence();return}
      if(!stats.loaded){
         for(let i=0;i<4;i++)voices.push(organTone(ctx,bases[i],banks[i]))
         stats.loaded=true
      }
      if(!audible){audible=true;tail.gain.setTargetAtTime(.927,now,.099)}
      const dx=musicPoint[0]-eye.x,dz=musicPoint[1]-eye.z,d=hypot(dx,dz,eye.y-datum-choir-.975)
      room.update(time-program.start,now,.469*(dx*cos(yaw)+dz*sin(yaw))/hypot(d,2.4),d*.393,25.7)
   }
   return {update,silence,stats}
}

function model(k,b,lod){
   const a=kit(k,b,lod)
   phase(k,function shellStage(){shell(a)},function front(){facade(a)},
      function northTower(){tower(a,1)},function southTower(){tower(a,-1)},
      function threshold(){porch(a)})
   if(!a.far)for(let s of S)for(let i=0;i<7;i++)phase(k,function windows(){sideBay(a,s,i)})
   if(a.near){
      phase(k,function flooring(){aisles(a)})
      balcony(a)
      ceiling(a)
      seats(a)
      sanctuary(a)
      banks(a)
      phase(k,function consoleStage(){manuals(a)})
      furnish(a)
   }
   phase(k,a.finish)
}
function prepareView(group,eyePosition,site){
   const a=houses.get(group)
   if(!a)return
   const [x,z]=site.toLocal(eyePosition.x,eyePosition.z),y=eyePosition.y-site.Y-eye
   const reach=smooth(4.523,1.701,abs(z+.489))*smooth(2.567,.893,abs(y-deck))
   const opening=j=>reach*smooth(3.272,1.037,abs(x-leaves[j]))
   a.m.open.value.set(opening(0),opening(1),opening(2))
   if(!a.batches)a.batches=group.children.filter(o=>o.userData.koreaShop===195381)
   const inside=z> -53&&z<6.426&&abs(x)<17.425&&y<31.334
   for(let m of a.batches)m.visible=inside
   if(inside)notes(a)
}
L.eastRiverSouthGeorge={
   label:'St. George’s Episcopal Church',bins:['1019538'],ignoreBins:['1019538'],
   lon:-73.98473350599843,lat:40.73424433231158,north:-61.14590478919846,
   w:34.663,depth:114.512,h:35.11,nearRange:81,midRange:242,
   init,walk,block,prepareView,phased:true,phaseMid:true,
   build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>model(k,b,lod))}
}
window.GeorgeNave={active:true,people,leaves,benches,bays,stairAt,stairEnd,stairRun,
   floorBoxes,upperBoxes,deck,choir,altar,gallery,houses,local,world,organAt,
   stop,music,attach,program
}
})()
