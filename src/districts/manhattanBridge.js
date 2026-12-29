// Manhattan Bridge. See research/manhattanBridge.md.
;(()=>{
'use strict'
// The local frame matches bridges.js. Across the deck, world height
// and station along the bridge toward Brooklyn, all in metres.
const {PI:pi,sin,cos,hypot,atan2,asin,floor,ceil,round,abs,min,max,sqrt}=Math
const half=pi*.5,tau=2*pi,both=[-1,1],ft=.3048
const mix=(a,b,t)=>a+(b-a)*t
const sat=t=>max(0,min(1,t))
const smooth=t=>sat(t)**2*(3-2*sat(t))
const inner=5.89,outer=13.98,legs=[-outer,-inner,inner,outer]
const steel=0x577c96,fresh=0x779bb5,pale=0x9aaebb,gray=0x81868b
const blue=0x426884,navy=0x2c4961,iron=0x222d38,black=0x171b21
const stone=0x9f9585,silt=0x665d53,pearl=0xbbb6a9,dust=0x9c8f7e
const brass=0x947b5a,stoneEdge=0xb4a799
const glass=0x314b5b,red=0x9a453b
function finish(k,stage){
   const {T,shared}=k
   if(shared.middleSpan)return shared.middleSpan
   const m={}
   function girder(color,v){
      const mat=new T.MeshStandardMaterial({color,metalness:.236,roughness:.628})
      mat.name='Manhattan Bridge · painted lattice '+v
      mat.customProgramCacheKey=()=>'East River lattice 1'
      mat.onBeforeCompile=s=>{
         const vary='varying vec2 towerUV;\n'
         s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            towerUV=uv;
         `)
         s.fragmentShader=vary+s.fragmentShader.replace('#include <color_fragment>',`
            vec2 scale=fwidth(towerUV);
            vec2 board=abs(fract(towerUV*vec2(.317,.522)+.5)-.5);
            vec2 bolt=abs(fract(towerUV*4.82)-.5);
            float seam=min(board.x,board.y);
            float line=1.-smoothstep(.001,.006+scale.x*.077,seam);
            float rivet=(1.-smoothstep(.061,.109,length(bolt)))*(1.-smoothstep(.041,.104,seam));
            float row=1.-smoothstep(.003,.026,seam);
            float grain=sin(21.291*towerUV.y+4.773*towerUV.x)+.58*sin(73.681*towerUV.x+4.7*towerUV.y);
            float patina=.031*grain-.238*line-.034*row+rivet*clamp(7.*bolt.y-.042,-.493,.731);
            diffuseColor.rgb*=1.+patina*(1.-smoothstep(.018,.127,max(scale.x,scale.y)));
         `)
      }
      return mat
   }
   m.iron=girder(0x527895,1)
   m.lip=girder(0x6c94ad,2)
   m.chord=girder(0x385973,3)
   m.red=new T.MeshBasicMaterial({color:0xff5637,toneMapped:false})
   m.halo=new T.MeshBasicMaterial({color:0xffe4bc,toneMapped:false})
   m.opal=new T.MeshStandardMaterial({color:0xd6d1c7,emissive:0xffedd4,emissiveIntensity:1.331})
   stage(function anchorMasonry(){
      const dice=k.rng(6718)
      const ashlar=k.tex(336,224,(c,w,h)=>{
         c.fillStyle='#514a40';c.fillRect(0,0,w,h)
         for(let j=0;j<7;j++)for(let i=-1;i<5;i++){
            const x=i*84+(j%3)*28,y=j*32,v=131+round(49*dice())
            c.fillStyle='rgb('+[v+9,v,v-11]+')';c.fillRect(x+.486,y+.634,82.992,30.771)
            c.fillStyle='#e3d4be7b';c.fillRect(x+.968,y+1.25,81.563,1.342)
            c.fillStyle='#36312442';c.fillRect(x+1.427,y+30.164,81.314,1.297)
         }
         for(let i=0;i<4781;i++){
            c.fillStyle=i%2?'#f1e8dd3b':'#372d252e';c.fillRect(w*dice(),h*dice(),dice()+.462,dice()+.345)
         }
      })
      ashlar.wrapS=ashlar.wrapT=T.RepeatWrapping;ashlar.repeat.set(1/5.088,1/3.394)
      m.ashlar=new T.MeshStandardMaterial({map:ashlar,roughness:.892})
   })
   stage(function publishEastRiver(){shared.middleSpan=m})
   return m
}
function kit(k,b,lod,d){
   const {C,stage}=d,{T}=k,near=!lod,mid=lod<2,far=!mid
   const m=far?{iron:blue,lip:fresh,chord:navy,ashlar:stone,halo:pearl,red}:finish(k,stage)
   if(d.floodSteel){
      if(far)m.iron=k.shared.distantWeb??=d.floodSteel(new T.MeshStandardMaterial({color:blue,roughness:.628,metalness:.236}))
      else for(const mat of [m.iron,m.lip,m.chord])d.floodSteel(mat)
   }
   const B=(x,y,s,w,h,g,c=steel,a=0,r=0,t=0)=>k.box(x,y,C-s,w,h,g,c,a,r,t)
   const P=(x,y,s,w,h,c=steel,a=0,r=0,t=0)=>k.plane(x,y,C-s,w,h,c,a,r,t)
   const R=(x,y,s,X,Y,S,r,c=steel,n=8)=>k.rod(x,y,C-s,X,Y,C-S,r,c,n)
   function bar(x,y,s,X,Y,S,w,g,c){
      const u=X-x,v=Y-y,t=S-s,d=hypot(u,t)
      if(d<.0001&&abs(v)<.0001)return
      B((X+x)*.5,(Y+y)*.5,(S+s)*.5,hypot(d,v),w,g,c,atan2(t,u),0,atan2(v,d))
   }
   // Architectural rings in the vertical X/Y plane. Thin rims retain
   // distinct front and side profiles at long sight lines.
   function ring(x,y,s,r,stroke,depth,c,n=12){
      for(let j=0;j<n;j++){
         const a=tau*(j+.5)/n
         B(x+r*cos(a),y+r*sin(a),s,2*(r+.51*stroke)*Math.tan(pi/n),stroke,depth,c,0,0,a+half)
      }
   }
   function flare(x,y,s,r,R,h,c,n=14){
      if(!h)return
      const g=new T.CylinderGeometry(R,r,h,n)
      k.add(g,c,new T.Matrix4().makeTranslation(x,y,C-s),pi*(r+R),h)
   }
   return {k,b,d,lod,m,B,P,R,bar,ring,flare,near,mid,far,C,T,stage}
}
// Both tower foundations have a broad tide band and several narrower
// benches above it. The four steel legs carry the two pairs of cables.
function stoneFoot(q,s){
   const {B,m,near,far}=q
   if(far){B(0,3.192,s,37.653,10.874,13.995,stone);return}
   B(0,.052,s,38.149,5.313,14.721,silt)
   B(0,2.573,s,38.632,.536,15.172,stoneEdge)
   B(0,5.177,s,37.863,4.713,14.487,m.ashlar)
   B(0,7.633,s,38.233,.521,14.968,stoneEdge)
   B(0,8.137,s,36.774,.576,13.46,m.ashlar)
   B(0,8.493,s,35.832,.261,12.557,pearl)
   if(!near)return
   B(0,.892,s,38.369,.59,14.897,0x534a3e)
   B(0,3.123,s,37.983,.134,14.59,dust)
   for(let t of both){
      for(let i=-9;i<=9;i++){
         const x=i*1.945
         B(x,7.887,s+7.282*t,1.878,.172,.531,0xafa694)
         B(x,2.078,s+7.376*t,1.854,.241,.142,0x695d4b)
      }
      B(t*18.941,7.894,s,.496,.163,14.595,0xb7aa91)
   }
   for(let x of legs){
      B(x,8.84,s,3.221,.494,6.891,m.ashlar)
      B(x,9.276,s,2.92,.461,6.497,m.iron)
      B(x,9.549,s,2.816,.174,6.603,m.lip)
   }
}
function lowerFrame(q,s){
   const {B,m,bar,near,mid,far}=q
   for(let x of legs){
      B(x,23.242,s,1.665,27.574,4.223,m.chord)
      B(x,42.264,s,.946,11.793,4.156,m.iron)
      if(far)continue
      for(let face of both){
         B(x,23.159,s+face*2.178,1.835,27.327,.226,m.iron)
         B(x,42.273,s+face*2.129,.99,11.76,.124,m.lip)
         if(!near)continue
         B(x+face*.794,23.198,s,.181,27.304,4.571,m.iron)
         for(let v of both)B(x+face*.811,23.198,s+2.282*v,.172,27.213,.079,m.lip)
      }
   }
   for(let a of [9.872,36.644]){
      B(0,a,s,29.848,1.12,4.315,m.iron)
      if(near)for(let sign of both)B(0,a+.545*sign,s,30.056,.154,4.692,m.lip)
   }
   for(let j of both){
      const n=4,y=10.105,rise=6.437
      for(let i=0;i<n;i++){
         const lo=y+i*rise,hi=lo+rise
         B(9.94*j,lo,s,6.761,.455,3.782,m.chord)
         if(!mid)continue
         for(let face of both){
            bar(inner*j,lo,s+face*2.046,outer*j,hi,s+face*2.046,.525,.279,m.iron)
            bar(inner*j,hi,s+face*1.716,outer*j,lo,s+face*1.716,.479,.272,m.iron)
            if(!near)continue
            B(9.946*j,(lo+hi)*.5,s+face*2.202,.763,.777,.173,m.lip,0,0,.785)
            B(9.94*j,lo,s+face*2,6.497,.686,.248,m.iron)
         }
      }
   }
   B(0,37.744,s,31.213,.979,4.991,m.chord)
}
// The pointed opening stops at the inner steel posts. It is distinct
// from the semicircular arches framing the promenade at deck height.
function gothic(q,s,upper){
   const {B,bar,m,ring,near,mid,far}=q
   const w=5.436,rise=6.12,y=upper?81.981:28.362
   const n=far?3:near?12:7
   const point=(u,j)=>[j*w*(1-(1-cos(u*1.213))/(1-cos(1.213))),y+rise*sin(1.213*u)/sin(1.213)]
   for(let j of both){
      for(let i=0;i<n;i++){
         const [x,a]=point(i/n,j),[X,b]=point((i+1)/n,j)
         bar(x,a,s,X,b,s,.478,3.911,m.iron)
         if(far)continue
         for(let side of both){
            bar(x,a,s+2.028*side,X,b,s+2.028*side,.572,.218,m.lip)
            if(near)bar(x,a+.123,s+2.161*side,X,b+.123,s+2.161*side,.109,.062,m.chord)
         }
      }
      if(mid)for(let side of both){
         const v=s+side*2.031
         bar(j*5.511,y+5.928,v,4.47*j,y+3.416,v,.502,.303,m.iron)
         bar(4.43*j,y+3.412,v,1.866*j,y+6.117,v,.396,.287,m.iron)
         if(near){
            ring(4.008*j,y+5.361,v+.059*side,.417,.219,.242,m.lip,10)
            B(j*5.292,y,v,1.246,.466,.483,m.lip)
         }
      }
   }
   if(mid&&!upper){
      B(0,35.434,s,9.668,.646,4.282,m.iron)
      for(let t of both){
         B(0,35.973,s+2.111*t,10.131,.42,.326,m.chord)
         for(let i=-5;i<=5;i++)bar(i*.864-.397,34.721,s+2.275*t,i*.864+.383,35.897,s+2.275*t,.156,.147,m.lip)
      }
   }
}
function upperLeg(q,s,x){
   const {B,bar,m,near,mid,far}=q
   B(x,70.864,s,1.704,46.846,4.132,m.iron)
   B(x,95.929,s,1.484,4.773,4.011,m.chord)
   if(far)return
   for(let t of both){
      B(x+t*.834,70.803,s,.164,46.703,4.663,m.lip)
      B(x,71.139,s+t*2.151,1.976,46.122,.19,m.iron)
      if(!near)continue
      for(let sign of both){
         B(x+t*.779,70.975,s+2.371*sign,.279,46.548,.179,m.lip)
         B(x+t*.36,70.862,s+2.251*sign,.098,46.428,.072,m.chord)
      }
      for(let i=0;i<10;i++){
         const a=48.065+i*4.571
         const px=x+t*.963
         bar(px,a,s-1.963,px,a+4.571,s+1.963,.264,.149,m.iron)
         bar(px+t*.117,a,s+1.962,px+t*.117,a+4.571,s-1.962,.264,.163,m.chord)
         B(px,a,s,.207,.152,4.267,m.lip)
      }
   }
}
function upperBay(q,s,j){
   const {B,bar,m,near,mid}=q
   const x=inner*j,X=outer*j,rise=7.109,midX=(x+X)*.5
   B(midX,46.552,s,8.772,.741,4.061,m.iron)
   if(!mid)return
   for(let i=0;i<5;i++){
      const lo=53.064+i*rise,hi=lo+rise
      for(let t of both){
         const v=s+2.061*t
         B(midX,hi,v,6.821,.572,.443,m.iron)
         bar(x,lo,v,X,hi,v,.512,.293,m.iron)
         bar(x,hi,v-.356*t,X,lo,v-.356*t,.534,.281,m.chord)
         if(!near)continue
         const W=v+t*.186
         bar(x,lo,W,X,hi,W,.168,.081,m.lip)
         bar(x,hi,W-.362*t,X,lo,W-.362*t,.133,.078,m.lip)
         B(midX,(lo+hi)*.5,W+.081*t,.797,.811,.131,m.iron,0,0,pi*.25)
         for(let end of [-1,1])B(midX+end*3.124,hi,W+.064*t,1.428,1.283,.192,m.lip,0,0,pi*.25)
      }
   }
}
function cornice(q,s){
   const {m,near,mid,bar,B}=q
   for(let [y,w,h,d,c] of [
      [88.961,30.823,.783,4.74,m.iron],[92.975,31.413,.786,5.169,m.iron],
      [93.729,32.147,.901,5.717,m.lip]
   ])B(0,y,s,w,h,d,c)
   if(!mid)return
   B(0,94.314,s,32.456,.28,6.128,m.chord)
   B(0,94.596,s,32.721,.348,6.253,m.lip)
   for(let face of both){
      const v=s+face*2.378
      for(let j=1;j<legs.length;j++){
         const l=legs[j-1]+.917,r=legs[j]-.917,n=j===2?4:3
         for(let i=0;i<n;i++){
            const x=mix(l,r,i/n),X=mix(l,r,(i+1)/n)
            bar(x,89.195,v,X,92.712,v,.286,.227,m.lip)
            bar(X,89.195,v-.274*face,x,92.712,v-.274*face,.254,.231,m.chord)
            if(near){
               B(x,90.861,v+.187*face,.12,3.438,.119,m.iron)
               B((x+X)*.5,90.936,v+.173*face,.46,.46,.151,m.lip,0,0,.782)
            }
         }
      }
      const u=s+face*2.781
      B(0,90.918,v+.047*face,29.527,.232,.239,m.iron)
      B(0,95.648,u,31.57,.195,.203,m.lip)
      if(!near)continue
      B(0,94.92,u,31.417,.291,.177,m.iron)
      for(let i=-30;i<=30;i++){
         const x=i*.518
         B(x,95.252,u,.111,.623,.113,m.lip)
         B(x,93.321,u,.263,.612,.476,m.chord)
      }
      for(let i of [-15.378,15.378]){
         bar(i*.923,89.106,v,i*1.031,93.563,v,.345,.46,m.iron)
         B(i,93.92,u,.938,.777,.486,m.iron,0,0,pi*.25)
      }
   }
}
function finial(q,s,x){
   const {k,B,R,m,ring,flare,mid,near,C}=q
   B(x,96.582,s,2.201,3.496,4.533,m.iron)
   B(x,98.407,s,2.547,.533,4.979,m.lip)
   if(abs(x)>10)k.night?.light(x,102.533,C-s,0xff3621,1.58,'beacon')
   if(!mid)return
   B(x,98.823,s,2.424,.305,4.394,m.iron)
   flare(x,99.39,s,.682,.456,.931,m.lip)
   flare(x,99.87,s,.81,.845,.197,m.iron)
   k.sphere(x,101.072,C-s,1.248,1.254,1.248,m.chord)
   if(!near)return
   flare(x,101.052,s,1.29,1.296,.098,m.lip,18)
   flare(x,100.26,s,1.02,1.094,.106,m.lip,18)
   flare(x,101.858,s,1.076,.998,.106,m.lip,18)
   flare(x,102.321,s,.384,.347,.187,m.lip)
   if(abs(x)>10)B(x,102.492,s,.203,.206,.276,m.red)
   for(let i=0;i<10;i++){
      const a=i*tau/10,u=1.241*cos(a),v=1.241*sin(a)
      for(let t of both){
         R(x+u,101.053,s+v,x+.826*u,101.053+t*.752,s+.826*v,.062,m.lip,5)
         R(x+.826*u,101.053+t*.752,s+.826*v,x+.23*u,101.053+t*1.219,s+.23*v,.061,m.lip,5)
      }
   }
   for(let face of both){
      const v=s+face*2.319
      B(x,96.144,v,1.695,2.092,.19,m.chord)
      ring(x,97.562,v+.047*face,.391,.129,.29,m.lip,10)
      B(x,98.243,v+.212*face,2.751,.257,.242,m.iron)
      for(let j of both)B(x+j*.987,96.721,v,.29,2.842,.456,m.lip)
   }
}
function tower(q,s){
   const {stage}=q
   stage(function manhattanFoot(){stoneFoot(q,s)},function manhattanLow(){lowerFrame(q,s)})
   for(let x of legs)stage(function manhattanLeg(){upperLeg(q,s,x)})
   for(let j of both)stage(function manhattanCross(){upperBay(q,s,j)})
   stage(function manhattanPortal(){gothic(q,s,true);gothic(q,s,false)})
   stage(function manhattanCornice(){cornice(q,s)})
   for(let x of legs)stage(function manhattanCap(){finial(q,s,x)})
}
// Near roadway panels are split at both towers and the midpoint. A
// wheel or shoe touches the same chord as the steel model, including
// the short transition where the parabolic crown becomes a straight.
function chord(d,s,step=27){
   const {A,B,height}=d
   if(s<=A||s>=B)return height(s)
   const n=2*ceil((B-A)*.5/step),f=(s-A)/(B-A)*n,j=floor(f)
   return mix(height(mix(A,B,j/n)),height(mix(A,B,(j+1)/n)),f-j)
}
const pathLift=.138
function access(p,d){
   const {start,end,C,path}=d
   const [X,Z]=CityGeo.project(p.lon,p.lat)
   const a=CityGeo.theta-p.north*CityGeo.radians,c=cos(a),s=sin(a)
   const world=(u,t)=>[X+u*c+(C-t)*s,Z-u*s+(C-t)*c]
   const local=(x,z)=>[(x-X)*c-(z-Z)*s,C-((x-X)*s+(z-Z)*c)]
   let survey=null
   const prepare=p.init
   p.init=(k,b)=>{prepare?.(k,b);survey=k.height||null}
   const previousBlock=p.block
   p.block=(u,v,eye)=>previousBlock(u,v,eye)||atGateway(u,C-v,eye)
   // The Canal Street end fans out around the colonnade. Preserve each
   // gap between the paths, the carriageways and the arch above the plaza.
   const suspended=p.rainDeck
   if(suspended)p.rainDeck=(u,v)=>{
      const t=C-v
      if(t>=knee)return suspended(u,v)
      if(abs(t-gateS)<5.14&&abs(u-gateX)<11.495)return gateY+20.696
      if(t<toe)return null
      const north=u<0,path=rampLine(t,north)
      if(abs(u-axis(t,north?3:4))<3.96)
         return mix(north?17.781:17.632,d.height(knee)+d.layer,(t-toe)/(knee-toe))
      if(abs(u-path)<1.324)return landing(d,t,north)
      if(t< -698)return null
      const x=mix(-4.379,0,smooth((t+676)/80)),half=5.4155+.572*smooth((t+661)/65)
      const h=mix(18.517,d.height(knee),(t+698)/102)
      if(abs(u-x)<half)return h
      const sign=north?-1:1,edge=path-sign*1.332,shoulder=x+sign*half
      if(t< -668||(edge-u)*sign<0)return null
      return mix(h,landing(d,t,north)-.279,sat((u-shoulder)/(edge-shoulder)))
   }
   p.walk=(u,v,eye)=>{
      const t=C-v
      if(t< -697.999&&survey&&abs(u)<29){
         const r=margins(min(-698,t))
         if(r&&u>=r[2]&&u<=r[3]){
            const h=plazaLevel(survey(...world(u,t)),t,u<r[0]||u>r[1])
            return Number.isFinite(eye)&&h>eye-.96?null:h
         }
      }
      if(t<toe-.0001||t>end||abs(u-rampLine(t,u<0))>1.166)return null
      const h=landing(d,t,u<0)
      return Number.isFinite(eye)&&h>eye-.96?null:h
   }
   p.cycle={
      path,min:toe,max:1086,spot:(t,side=0)=>world(rampLine(t,true)+side*.61,t),
      local(x,z){const [u,t]=local(x,z);return [t,u-rampLine(t,true)]},
      height(x,z){return landing(d,local(x,z)[1],true)}
   }
}
// The cable repair elevation labels 39 panels in either side span
// and 78 in the middle. The short gaps at the towers are deliberate.
function chain(d,i){
   const {A,B,L,R,midpoint}=d
   const j=i>82?164-i:i
   if(j===41)return [i===41?A:B,321.435*ft]
   if(j<41){
      const s=j*17.85*ft,g=1-s/(A-L)
      return [i<=82?L+s:R-s,mix(321.435,141.485,g)*ft-13.324*4*g*(1-g)]
   }
   const r=(i-82)*18.1*ft,t=r*2/(B-A)
   return [midpoint+r,mix(172.54,321.435,t*t)*ft]
}
function thread(q,side,axis,span){
   const {k,C,T,d,m,mid,near,far}=q
   const count=near?8:mid?5:4,step=near?1:mid?2:5
   const x=side*axis,r=near?.299:mid?.32:.518
   const [start,end]=span
   const p=[],n=[],u=[],i=[],tint=[]
   const color=new T.Color()
   function point(a,b,t,x,y,s,w,h,c){
      p.push(x,y,C-s);n.push(a,b,-t);u.push(w,h)
      color.setHex(c);tint.push(color.r,color.g,color.b)
   }
   function join(a,b,j){
      for(let k=0;k<j;k++){
         const l=(k+1)%j
         i.push(a+k,a+l,b+l,a+k,b+l,b+k)
      }
   }
   function section(s,y,len,dy,r,color){
      const index=p.length/3
      for(let f=0;f<count;f++){
         const a=tau*f/count,c=cos(a),t=sin(a)
         point(c,t*len,-t*dy,x+c*r,y+t*len*r,s-t*dy*r,f/count,s,color)
      }
      return index
   }
   // The clamp collars and hand ropes sit proud of the zinc wrapping.
   function ribbon(a,b,c,w,along){
      const j=p.length/3
      for(const [e,t] of [[a,-1],[a,1],[b,1],[b,-1]]){
         point(along?1:0,0,along?0:1,e[0]+(along?0:w*t),e[1],e[2]+(along?w*t:0),t,e[1],c)
      }
      i.push(j,j+1,j+2,j,j+2,j+3)
   }
   let prev,line
   for(let j=start;;j=min(end,j+step)){
      const [s,y]=chain(d,j)
      const [a,b]=chain(d,max(start,j-1)),[A,B]=chain(d,min(end,j+1))
      const u=hypot(A-a,B-b),l=(A-a)/u,h=(B-b)/u
      const link=section(s,y,l,h,r,0xb4b6b2)
      if(prev!=null)join(prev,link,count)
      prev=link
      if(j!==start&&j!==end){
         const floor=chord(d,s,near?27:58)+d.layer-.372
         if(y>floor+.227){
            const w=near?.046:mid?.087:.213
            for(const sign of near?both:[0]){
               const v=s+.189*sign
               ribbon([x,floor,v],[x,y,v],0x566574,w,true)
               ribbon([x,floor,v],[x,y,v],0x677d89,w,false)
            }
         }
      }
      if(near){
         const high=[x,y+1.221,s]
         if(line){
            const k=p.length/3
            for(const [u,z,v] of [line,high]){
               point(1,0,0,u,z-.022,v,0,v,0x475561);point(1,0,0,u,z+.022,v,1,v,0x596d7a)
            }
            i.push(k,k+1,k+2,k+2,k+1,k+3)
         }
         if(j!==start&&j!==end){
            const a=section(s-l*.261,y-h*.261,l,h,r+.073,0x45677a)
            const b=section(s+l*.261,y+h*.261,l,h,r+.073,0x6a8596)
            join(a,b,count)
            ribbon([x,y,s],high,0x485e6b,.037,true)
         }
         line=high
      }
      if(j===end)break
   }
   const g=new T.BufferGeometry()
   for(let [key,a] of [['position',p],['normal',n],['color',tint]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i)
   let mat=k.shared.mbCable
   if(!mat)k.shared.mbCable=mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.26,roughness:.576})
   const first=chain(d,start)[0],last=chain(d,end)[0]
   // Recenter the cable group so the kit bins it with its own span.
   const z=C-(first+last)*.5
   g.translate(-x,0,-z)
   k.add(g,mat,new T.Matrix4().makeTranslation(x,0,z))
}
function suspension(q){
   const {stage,far,near,d,m,B}=q
   for(let sign of both)for(let axis of far?[outer]:[inner,outer]){
      for(let span of [[0,41],[41,123],[123,164]])stage(function manhattanCable(){
         thread(q,sign,axis,span)
      })
   }
   if(!near&&!q.k.night)return
   stage(function eastRiverLights(){
      for(let i=3;i<164;i+=5){
         if(abs(i-41)<2||abs(i-123)<2)continue
         const [s,y]=chain(d,i)
         for(let sign of both){
            const x=(outer+.358)*sign
            if(near)B(x,y,s,.174,.235,.286,m.halo)
            q.k.night?.light(x,y+.104,q.C-s,0xffe4bd,1.246,'strand')
         }
      }
   })
}
// Keep the instanced metalwork in short runs. A camera in Chinatown
// should not submit either the distant Brooklyn walk or the hidden deck.
function batch(q,g,m,label,a,b,w,lo,hi,reach=0){
   const {k,b:pose,T,d:{height,C}}=q
   if(!k.parent?.isObject3D)return
   const obj=new T.Mesh(g,m)
   obj.name='Manhattan Bridge · '+label
   obj.position.set(pose.x,0,pose.z);obj.rotation.y=pose.ry
   obj.updateMatrix();obj.matrixAutoUpdate=false
   obj.castShadow=false;obj.receiveShadow=true
   g.boundingBox=new T.Box3(new T.Vector3(-w,lo,C-b-.6),new T.Vector3(w,hi,C-a+.6))
   g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
   const view=new T.Frustum(),h=new T.Matrix4(),eye=new T.Vector3(),count=g.instanceCount
   obj.onBeforeRender=(renderer,scene,camera)=>{
      eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(h.copy(obj.matrixWorld).invert())
      const s=C-eye.z
      if(abs(eye.x)<17.7&&s>=knee&&s<dEnd&&eye.y<height(s)-.427||
         reach>0&&g.boundingBox.distanceToPoint(eye)>reach){
         g.instanceCount=0;return
      }
      h.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(obj.matrixWorld)
      view.setFromProjectionMatrix(h)
      g.instanceCount=view.intersectsBox(g.boundingBox)?count:0
   }
   const dEnd=q.d.end
   k.parent.add(obj)
}
function panelTemplate(T){
   const c=new T.Color(),p=[],u=[],i=[],color=[]
   function face(a,b,d,e,value,uv=null){
      const j=p.length/3
      c.setHex(value)
      for(let q of [a,b,d,e]){p.push(q[0],q[1],-q[2]);color.push(c.r,c.g,c.b)}
      u.push(...(uv||[0,0,1,0,1,1,0,1]))
      i.push(j,j+1,j+2,j,j+2,j+3)
   }
   function geometry(){
      const g=new T.InstancedBufferGeometry()
      g.setIndex(i)
      for(let [name,a,s] of [['position',p,3],['color',color,3],['uv',u,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,s))
      g.computeVertexNormals()
      return g
   }
   return {face,geometry}
}
function railTemplate(T,mesh){
   const {face,geometry}=panelTemplate(T)
   for(let j of both){
      const x=16.85*j,r=1.294
      if(!mesh)face([x-r,0,0],[x+r,0,0],[x+r,0,1],[x-r,0,1],0xb2a999)
      for(let side of both){
         const u=x+r*side,v=u+(side===j?-.296:.018)*side
         function span(x,y,X,Y,c){face([x,y,0],[X,Y,0],[X,Y,1],[x,y,1],c)}
         if(mesh){
            span(u,.098,u,.955,0x345877)
            span(u,.993,u,1.802,0xafa998)
            span(u,1.802,v,2.243,0xaba595)
            continue
         }
         for(let [a,b,r,c] of [[u,.081,.044,navy],[u,.977,.047,steel],[v,2.279,.027,0x868677]]){
            span(a-r,b-r,a+r,b-r,c)
            span(a+r,b-r,a+r,b+r,c)
            span(a+r,b+r,a-r,b+r,c)
            span(a-r,b+r,a-r,b-r,c)
         }
         for(let [a,b,A,B,c] of [[u,.064,u,.969,navy],[u,.966,u,1.802,0x918f86],[u,1.802,v,2.274,0x918f86]]){
            face([a-.04,b,.001],[a+.04,b,.001],[A+.04,B,.001],[A-.04,B,.001],c)
            face([a,b,-.012],[a,b,.012],[A,B,.012],[A,B,-.012],c)
         }
      }
   }
   return geometry()
}
function gradeVertex(s){
   const vary='varying vec3 bridgePoint;varying vec2 panelRun;\n'
   s.vertexShader='attribute vec4 mbBay,mbNorth,mbSouth;\n'+vary+s.vertexShader
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
         vec4 offN=position.x<0.?mbNorth:mbSouth;
         objectNormal.z=(objectNormal.z+(mbBay.w+offN.w-offN.z)*objectNormal.y+(offN.y-offN.x)*objectNormal.x)/mbBay.z;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
         float stationF=-position.z;
         vec4 moveLane=position.x<0.?mbNorth:mbSouth;
         transformed.x+=mix(moveLane.x,moveLane.y,stationF);
         transformed.y+=mbBay.y+stationF*mbBay.w+mix(moveLane.z,moveLane.w,stationF);
         transformed.z=mbBay.x-stationF*mbBay.z;
         bridgePoint=vec3(position.xy,183.-transformed.z);
         panelRun=vec2(mbBay.z,stationF*mbBay.z);
      `)
   s.fragmentShader=vary+s.fragmentShader
}
function railFinish(q,mesh){
   const {T,k}=q
   const key=mesh?'mbNet':'mbHand'
   if(k.shared[key])return k.shared[key]
   const m=mesh?
      new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}):
      new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.817,metalness:.077})
   m.forceSinglePass=true;m.userData.noShadow=true
   m.customProgramCacheKey=()=>key+' 3'
   m.onBeforeCompile=s=>{
      gradeVertex(s)
      if(mesh){
         s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
            bool low=bridgePoint.y<.972;
            vec2 uv=bridgePoint.zy;
            vec2 a=uv/(low?vec2(.165,.264):vec2(.053,.056));
            vec2 grid=vec2(a.x+a.y,a.x-a.y);
            vec2 d=abs(fract(grid+.5)-.5);
            vec2 aa=clamp(.56*fwidth(grid),.01,.5);
            float gauge=low?.062:.025;
            vec2 line=1.-smoothstep(vec2(gauge)-aa,vec2(gauge)+aa,d);
            line=mix(line,vec2(2.*gauge),smoothstep(vec2(.14),vec2(.485),aa));
            float ink=max(line.x,line.y);
            float grazing=clamp(length(fwidth(bridgePoint.zy))*.56,.0,.12);
            diffuseColor.a=clamp(ink*(low?.914:.768)+grazing*(low?1.12:.299),.0,.947);
            diffuseColor.rgb*=.521+.317*max(line.x,line.y)+.193*sin(164.*uv.y);
            if(diffuseColor.a<.012)discard;
         `)
      }else{
         s.fragmentShader=`
            float pathDot(vec2 v){
               vec3 x=fract(v.xyx*vec3(.1377,.1111,.2236));
               x+=dot(x,x.yzx+11.177);return fract((x.x+x.y)*x.z);
            }`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
            if(bridgePoint.y<.001){
               vec2 u=vec2(abs(bridgePoint.x)-16.85,bridgePoint.z);
               vec2 pix=fwidth(u);
               float joint=abs(fract(u.y/2.895+.5)-.5)*2.895;
               float groove=1.-smoothstep(.002,.011+pix.y,joint);
               float grit=pathDot(floor(u*96.76));
               float falloff=1.-smoothstep(.008,.076,length(pix));
               float chip=.124*(grit-.46)*falloff;
               float wear=smoothstep(.81,1.296,abs(u.x));
               float ash=.213+.56*pathDot(vec2(floor(u.y/2.895),sign(bridgePoint.x)));
               diffuseColor.rgb*=.883+.164*ash+chip-.123*wear-.344*groove*falloff;
               if(bridgePoint.x<0.){
                  float stripe=(1.-smoothstep(.035,.045+pix.x,abs(u.x)))*
                     smoothstep(.257,.283,fract(u.y*.287));
                  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.407,.044),stripe*(.667+chip));
               }
               float shadow=abs(fract((u.y+.317*u.x)/3.177+.5)-.5);
               float postShade=1.-smoothstep(.004,.017+pix.y,shadow);
               float shadowInk=.032*postShade;
               // Intersect the vertical and inward-canted rail faces.
               // Analytic penumbra avoids sub-pixel shadow-map flicker.
               #if NUM_DIR_LIGHTS > 0
                  vec3 sun=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
                  vec3 ray=vec3(dot(sun.xz,vec2(-.560627,.828068))*sign(bridgePoint.x),
                     sun.y,dot(sun.xz,vec2(.828068,.560627)));
                  float t=max(0.,(1.294-u.x*sign(ray.x))/max(.012,abs(ray.x)));
                  float h=ray.y*t;
                  float z=panelRun.y+t*ray.z;
                  float px=min(.164,pix.x+.39*pix.y);
                  float post=abs(mod(z+.5*panelRun.x,panelRun.x)-.5*panelRun.x);
                  float edge=min(min(abs(h-.977),abs(h-.081)),post);
                  vec2 p=vec2(bridgePoint.z+t*ray.z,h)/vec2(.165,.264);
                  vec2 lattice=abs(fract(vec2(p.x+p.y,p.x-p.y)+.5)-.5);
                  float lace=1.-smoothstep(.006,.11+px*3.,min(lattice.x,lattice.y));
                  float rail=1.-smoothstep(.032,.055+px,edge);
                  float zone=1.-smoothstep(2.21,2.31+px,h);
                  float shade=zone*(.099+.487*rail+.323*lace*(1.-smoothstep(.901,.966,h)));
                  float cap=1.-smoothstep(.025,.042+px,abs(h-2.271));
                  shadowInk=max(shadowInk,.92*shade+.26*cap);
               #endif
               float seam=abs(mod(bridgePoint.z+1.4475,2.895)-1.4475);
               float stain=1.-smoothstep(.111,.512,seam);
               float halo=.047*stain+.104*wear+.027*sin(4.*u.y+.54*u.x);
               diffuseColor.rgb*=.857-halo-(shadowInk+.154*smoothstep(1.09,1.293,abs(u.x)))*falloff;
            }
         `)
         k.weather?.bind(s,'promenade')
         k.night?.ground(s)
      }
   }
   return k.shared[key]=m
}
function promenade(q){
   const {T,near,k,d,C,stage}=q
   if(!near||!k.parent?.isObject3D)return
   const points=[...ramp.map(r=>r[0]),...d.stationList(27).filter(s=>s>knee+.0001)]
   for(let a=0;a<points.length-1;a+=11){
      const b=min(points.length-1,a+11)
      stage(function railings(){
         const grades=[],north=[],south=[]
         let lo=Infinity,hi=-Infinity
         for(let i=a;i<b;i++){
            const s=points[i],t=points[i+1],y=d.height(s)+pathLift,Y=d.height(t)+pathLift
            lo=min(lo,y,Y);hi=max(hi,y,Y)
            const count=ceil((t-s)/3.509)
            for(let j=0;j<count;j++){
               const t0=j/count,t1=(j+1)/count,l=mix(s,t,t0),r=mix(s,t,t1),low=mix(y,Y,t0),high=mix(y,Y,t1)
               grades.push(C-l,low,r-l,high-low)
               for(let sign of both){
                  const left=sign<0,u=landing(d,l,left),v=landing(d,r,left)
                  const lanes=left?north:south
                  lanes.push(rampLine(l,left)-sign*16.85,rampLine(r,left)-sign*16.85,u-low,v-high)
                  lo=min(lo,u,v);hi=max(hi,u,v)
               }
            }
         }
         for(let mesh of [false,true]){
            const g=railTemplate(T,mesh)
            for(let [key,data] of [['mbBay',grades],['mbNorth',north],['mbSouth',south]])
               g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(data),4))
            g.instanceCount=grades.length/4
            batch(q,g,railFinish(q,mesh),mesh?'diamond screen':'stone and handrails',
               points[a],points[b],points[a]<knee?47:18.541,lo-.052,hi+2.414,mesh?273:0)
         }
      })
   }
}
// Only the registered roofs beneath the marked paths get a height
// exception. Retain their original obstacles everywhere at street grade.
const bridgeBins=new Set(['1066526','1081960','1079607','1079608','1079605'])
function clearance(owner,b){
   const bridge=window.Landmarks?.manhattanBridge
   if(!bridge?.cycle||!b?.members)return
   const ignore=new Set((owner.ignoreBins||[]).map(String)),lots=[]
   for(const id of owner.bins||[]){
      const key=String(id)
      if(key==='1087221'&&window.ManhattanBridge?.gateway){ignore.add(key);continue}
      if(!bridgeBins.has(key)||ignore.has(key)||!b.members?.[key])continue
      const ring=b.members[key]
      lots.push({ring,bounds:CityGeo.bbox(ring)})
      ignore.add(key)
   }
   owner.ignoreBins=[...ignore]
   if(!lots.length)return
   const old=owner.block?.bridgeOriginal??owner.block
   const c=cos(b.ry),s=sin(b.ry)
   const next=function(u,v,y){
      if(old?.(u,v,y))return true
      const x=b.x+c*u+s*v,z=b.z-s*u+c*v
      for(const {ring,bounds:[l,t,r,h]} of lots)if(x>=l&&x<=r&&z>=t&&z<=h&&CityGeo.contains(ring,x,z)){
         const [station,delta]=bridge.cycle.local(x,z)
         const xx=delta-bridge.cycle.path
         const level=bridge.walk(xx,bridge.mid-station,y)
         if(!Number.isFinite(level)||!Number.isFinite(y)||abs(level+1.655-y)>.55)return true
      }
      return false
   }
   next.bridgeOriginal=old||(()=>false);owner.block=next
}
// The Canal Street gate belongs to the lower roadway. The two outer
// walks turn around the colonnades and meet the suspended paths at
// station −596. Each row gives station, both path axes and both upper
// carriageways. These knots follow the municipal planimetric sidewalks.
const ramp=[
   [-718,-44.926,36.271,-37.293,27.373],
   [-708,-41.338,33.083,-33.447,24.433],
   [-698,-36.984,30.033,-29.348,21.278],
   [-688,-33.958,26.792,-25.319,17.631],
   [-678,-32.693,23.526,-21.924,14.197],
   [-668,-30.969,20.066,-19.655,11.231],
   [-658,-27.201,16.746,-18.279,8.987],
   [-648,-25.948,13.931,-17.68,7.482],
   [-638,-25.416,13.153,-17.387,6.548],
   [-628,-25.138,12.993,-17.063,6.564],
   [-618,-23.901,13.318,-15.71,6.93],
   [-608,-20.773,14.793,-12.901,8.159],
   [-601,-17.816,16.233,-10.859,9.277],
   [-596,-16.85,16.85,-9.77,9.77]
]
const toe=-718,knee=-596
function axis(s,index){
   if(s<=toe)return ramp[0][index]
   if(s>=knee)return ramp.at(-1)[index]
   let i=1
   while(s>ramp[i][0])i++
   const a=ramp[i-1],b=ramp[i]
   return mix(a[index],b[index],(s-a[0])/(b[0]-a[0]))
}
const landing=(d,s,north)=>s>=knee?chord(d,s)+pathLift:
   mix(north?17.046:16.529,d.height(knee)+pathLift,sat((s-toe)/(knee-toe)))
const rampLine=(s,north)=>axis(s,north?1:2)
function ramps(q){
   const {k,m,B,bar,d,stage,far,near,C,T}=q
   let sheet=k.shared.mbApproach
   if(!sheet){
      sheet=k.shared.mbApproach=new T.MeshStandardMaterial({vertexColors:true,roughness:.846,side:T.DoubleSide})
      sheet.onBeforeCompile=s=>{
         k.weather?.bind(s,'bridge')
         k.night?.ground(s)
      }
   }
   function range(i){
      const a=ramp[i-1][0],b=ramp[i][0],p=[],c=[],ix=[],color=new T.Color()
      function quad(A,B,C,D,t){
         const j=p.length/3
         color.setHex(t)
         for(let [x,y,s] of [A,B,C,D]){p.push(x,y,s);c.push(color.r,color.g,color.b)}
         ix.push(j,j+1,j+2,j,j+2,j+3)
      }
      function surface(l,r,y,Y,L,R,h,H,t){
         quad([l,y,C-a],[r,Y,C-a],[R,H,C-b],[L,h,C-b],t)
      }
      function strip(x,y,w,X,Y,W,t,thick,wall=0x626269){
         const l=x-w*.5,r=x+w*.5,L=X-W*.5,R=X+W*.5
         surface(l,r,y,y,L,R,Y,Y,t)
         if(!thick)return
         surface(r,l,y-thick,y-thick,R,L,Y-thick,Y-thick,navy)
         surface(l,l,y-thick,y,L,L,Y-thick,Y,wall)
         surface(r,r,y,y-thick,R,R,Y,Y-thick,wall)
      }
      function guard(x,y,X,Y,t){
         strip(x,y+.774,.218,X,Y+.774,.218,0xb8b1a7,.776,t)
         if(near)bar(x,y+.88,a,X,Y+.88,b,.089,.096,m.lip)
      }
      const road=0x515257
      const lane=(s,n)=>{
         const t=sat((s-toe)/(knee-toe))
         const X=rampLine(s,n),y=landing(d,s,n)
         const u=axis(s,n?3:4),Y=mix(n?17.781:17.632,d.height(knee)+d.layer,t)
         const x=mix(-4.379,0,smooth((s+676)/80))
         const h=mix(18.517,d.height(knee),sat((s+698)/102))
         const sign=n?-1:1
         return {u,Y,x,h,X,y,edge:X-sign*1.332}
      }
      const p0=lane(a,true),p1=lane(b,true),j0=lane(a,false),j1=lane(b,false)
      // Clear the outer verge of both main ramps before they taper.
      for(let [p,r,j] of [[p0,p1,-1],[j0,j1,1]]){
         strip(p.X,p.y-.018,2.648,r.X,r.y-.018,2.648,0x968f86,.296,blue)
         strip(p.u,p.Y,7.92,r.u,r.Y,7.92,road,.734,blue)
         if(near){
            strip(p.u,p.Y+.023,.132,r.u,r.Y+.023,.132,0xe4ddd0,0)
            strip(p.u-j*3.517,p.Y+.024,.108,r.u-j*3.517,r.Y+.024,.108,0xcaa34e,0)
         }
         for(let t of both)guard(p.u+t*3.87,p.Y,r.u+t*3.87,r.Y,stone)
         if(i===1)continue
         // Each walkway has its own retaining wall. Keep the stone
         // below the translucent chain-link panels.
         if(!far){
            const u=p.X+j*1.311,v=r.X+j*1.311
            surface(u,u,p.y-.31,p.y-2.264,v,v,r.y-.31,r.y-2.264,0x807d74)
            bar(u,p.y-.307,a,v,r.y-.307,b,.173,.172,m.chord)
         }
         if(i>3&&!far){
            const side=p.u+j*3.437
            B(side,p.Y-1.064,a,.533,1.21,.41,m.iron)
            bar(side,p.Y-.661,a,p.u,p.y-.617,a,.454,.399,m.chord)
         }
      }
      if(a>=-698){
         const width=s=>10.831+1.144*smooth((s+661)/65)
         strip(p0.x,p0.h,width(a),p1.x,p1.h,width(b),road,.661)
         for(let sign of both){
            const x=p0.x+sign*width(a)*.5,X=p1.x+sign*width(b)*.5
            guard(x,p0.h,X,p1.h,0x9f9685)
            if(!far)strip(p0.x+sign*1.765,p0.h+.017,.118,p1.x+sign*1.765,p1.h+.017,.118,pearl,0)
            if(a< -668)continue
            const p=sign>0?j0:p0,r=sign>0?j1:p1
            const l=[x,p.h],h=[p.edge,p.y-.279],L=[X,r.h],H=[r.edge,r.y-.279]
            if(sign<0){
               surface(h[0],l[0],h[1],l[1],H[0],L[0],H[1],L[1],iron)
               surface(l[0],h[0],l[1]-1.392,h[1]-1.392,L[0],H[0],L[1]-1.392,H[1]-1.392,navy)
            }else{
               surface(l[0],h[0],l[1],h[1],L[0],H[0],L[1],H[1],iron)
               surface(h[0],l[0],h[1]-1.392,l[1]-1.392,H[0],L[0],H[1]-1.392,L[1]-1.392,navy)
            }
         }
      }
      const g=new T.BufferGeometry()
      g.setIndex(ix)
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(c,3))
      k.add(g,sheet)
   }
   for(let i=1;i<ramp.length;i++)stage(function approachPanel(){range(i)})
}
// Carrère & Hastings. The projected ring includes the open space
// inside the colonnades so it must never be extruded as a solid lot.
const gateX=-4.417,gateS=-695.974,gateY=18.334
const portalWidth=5.712,spring=7.868
function wingPoint(j,t){
   return [gateX+j*(10.562+15.021*(2*t-t*t)),gateS-1.771-31.08*t*(.37+.63*t)]
}
const posts=[]
for(let j of both)for(let t of [0,.133,.269,.412,.557,.693,.806,.91,1]){
   const [x,s]=wingPoint(j,t),[u,v]=wingPoint(j,t+.001)
   posts.push({x,s,t,j,a:atan2(v-s,u-x),end:!t||t===1})
}
const bollards=[],lamps=[]
function streetFurniture(){
   for(let j of both){
      for(let i=0;i<25;i++){
         const s=-701.662-1.747*i,r=margins(s)
         bollards.push([j<0?r[0]-.583:r[1]+.583,s])
      }
      for(let s of [-741.26,-724.35,-706.01]){
         const r=margins(s)
         lamps.push([j<0?r[2]+1.417:r[3]-1.413,s,j])
      }
   }
}
function atGateway(x,s,eye){
   const u=abs(x-gateX)
   if(u>28||s< -744||s> -690.1||eye>42)return false
   if(abs(s-gateS)<4.516&&u>5.582&&u<10.94)return true
   for(let i=0;i<posts.length;i++){
      const p=posts[i],r=p.end?1.712:1.098
      if((x-p.x)**2+(s-p.s)**2<r*r)return true
      if(!p.t)continue
      const last=posts[i-1],dx=last.x-p.x,ds=last.s-p.s
      const t=sat(((x-p.x)*dx+(s-p.s)*ds)/(dx*dx+ds*ds))
      if((p.x+t*dx-x)**2+(p.s+t*ds-s)**2<1.153**2)return true
   }
   for(const [a,v] of bollards)if((a-x)**2+(v-s)**2<.421**2)return true
   for(const [a,v] of lamps)if((a-x)**2+(v-s)**2<.513**2)return true
   return false
}
function gateFinish(q){
   const {k,T}=q
   if(k.shared.mbCoffer)return k.shared.mbCoffer
   const tile=k.tex(192,192,c=>{
      c.translate(96,96)
      const oct=(r,color)=>{
         c.beginPath()
         for(let i=0;i<8;i++){
            const a=(i+.5)*pi/4
            c.lineTo(r*cos(a),r*sin(a))
         }
         c.closePath();c.fillStyle=color;c.fill()
      }
      c.fillStyle='#ad9e8a';c.fillRect(-96,-96,192,192)
      for(let [u,col] of [[98,'#d5c4ad'],[93,'#5e5344'],[89,'#95846b'],[81,'#c9b9a4'],[76,'#716353'],[71,'#554a3c'],[68,'#978771']])oct(u,col)
      for(let i=0;i<16;i++){
         c.rotate(pi/8);c.beginPath()
         c.fillStyle=i%2?'#7c6c5a':'#cfbda5'
         c.ellipse(30,0,26,8,0,0,tau);c.fill();c.lineWidth=2
         c.strokeStyle='#554839';c.stroke()
      }
      oct(24,'#4a4035');oct(18,'#d7cab8');oct(13,'#877764')
      c.beginPath();c.arc(-4,-6,7,0,tau);c.fillStyle='#e0d2be';c.fill()
   })
   return k.shared.mbCoffer=new T.MeshStandardMaterial({map:tile,roughness:.887,emissive:0x17140f})
}
function archFace(q){
   const {k,m,T,near,mid,far,bar,B,R,C,ring}=q
   const x=gateX,y=gateY,s=gateS,r=portalWidth,h=y+spring
   for(let j of both){
      const u=x+j*8.151
      B(u,y+6.593,s,4.897,15.887,8.316,m.ashlar)
      B(u,y+.811,s,5.114,3.541,8.677,dust)
      B(u,y+3.413,s,5.177,.548,8.718,stoneEdge)
      B(u,y+5.563,s,5.042,.351,8.777,pearl)
      if(far)continue
      for(let face of both){
         const v=s+face*4.376
         B(u,y+10.341,v,3.267,10.349,.541,stoneEdge)
         B(u,y+2.526,v,1.889,3.962,.823,0x847969)
         B(u,y+2.294,v+.451*face,1.272,2.268,.152,0x415062)
         B(u,y+3.771,v+.549*face,2.312,.307,.291,pearl)
         B(u,y+.201,v+.452*face,2.518,.456,.908,stone)
         for(let t of both){
            B(u+t*.773,y+2.384,v+.556*face,.199,2.68,.227,dust)
            bar(u,y+4.464,v+.526*face,u+t*1.314,y+3.819,v+.526*face,.255,.421,pearl)
         }
      }
   }
   for(let [height,w,H,depth,c] of [[15.34,21.302,3.328,8.41,m.ashlar],[17.213,21.57,.621,8.947,stoneEdge],
       [17.736,21.794,.466,9.161,dust],[18.201,22.094,.527,9.774,pearl],[18.718,22.72,.611,10.102,dust],
       [19.079,22.991,.21,10.279,pearl],[19.837,21.162,1.404,8.915,m.ashlar],[20.603,21.349,.185,9.148,stoneEdge]])B(x,y+height,s,w,H,depth,c)
   const n=far?10:mid&&!near?14:21
   const g=new T.BufferGeometry(),p=[],ix=[],uv=[]
   const finish=near?gateFinish(q):null
   const cell=near?new T.PlaneGeometry(1,1):null
   for(let i=0;i<n;i++){
      const a=pi*i/n,b=pi*(i+1)/n,u=(a+b)*.5
      const X=x+r*cos(a),Y=h+r*sin(a),U=x+r*cos(b),V=h+r*sin(b)
      const center=x+r*cos(u),top=h+r*sin(u)
      const width=2*r*sin(pi*.5/n)
      B(center+.072*cos(u),top+.072*sin(u),s,width+.063,.27,8.278,stoneEdge,0,0,u+half)
      for(let face of both){
         const v=C-s-4.157*face,j=p.length/3
         for(let [b,c] of [[X,Y],[U,V],[U,y+13.769],[X,y+13.769]]){
            p.push(b,c,v);uv.push(b,c)
         }
         if(face>0)ix.push(j,j+1,j+2,j,j+2,j+3)
         else ix.push(j,j+2,j+1,j,j+3,j+2)
         if(!mid)continue
         B(center+.631*cos(u),top+.631*sin(u),s+face*4.204,width*1.09,1.176,.185,stoneEdge,0,0,u+half)
         B(center+.175*cos(u),top+.175*sin(u),s+face*4.293,width*1.034,.476,.296,pearl,0,0,u+half)
         if(near)B(center+.373*cos(u),top+.373*sin(u),s+face*4.445,width*1.069,.081,.043,dust,0,0,u+half)
      }
      if(!near)continue
      for(let row of [-1,0,1]){
         const w=width*.849,f=r-.089
         const matrix=new T.Matrix4().set(
            -w*sin(u),0,-cos(u),x+f*cos(u),
             w*cos(u),0,-sin(u),h+f*sin(u),
             0,-2.143,0,C-s+row*2.421,
             0,0,0,1)
         k.add(cell,finish,matrix)
      }
   }
   g.setIndex(ix);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   k.add(g,m.ashlar)
   if(!near)return
   for(let j of both)for(let row=-1;row<=1;row++){
      B(x+j*5.62,y+5.013,s+row*2.385,.25,.329,.496,iron)
      B(x+j*5.499,y+5.124,s+row*2.385,.062,.167,.391,m.opal)
      k.night?.light(x+j*5.332,y+5.146,C-s-row*2.385,0xffdbba,.966,'wash')
   }
   for(let face of both){
      const v=s+face*4.343
      B(x,y+15.574,v,11.514,1.656,.318,0x998b75)
      B(x,h+r+.687,s+face*4.579,1.109,1.079,.423,0xc9bfae,0,0,pi*.25)
      ring(x,h+r+.74,s+face*4.859,.44,.118,.167,stoneEdge,8)
      for(let j=-17;j<=17;j++){
         B(x+j*.612,y+18.059,s+face*4.889,.294,.377,.291,stoneEdge)
         B(x+j*.606,y+19.792,s+face*4.451,.165,.876,.164,dust)
      }
      for(let j=-6;j<=6;j++){
         const u=x+j*.823
         B(u,y+15.563,v+face*.198,.432,.737,.209,stoneEdge,0,0,sin(j*1.54)*.73)
         k.sphere(u,y+15.944,C-v-face*.194,.218,.194,.127,pearl)
         bar(u-.311,y+15.281,v+face*.215,u+.384,y+15.727,v+face*.226,.143,.193,dust)
      }
      for(let side of both){
         const u=x+side*8.151
         B(u,y+10.936,v+face*.333,2.237,10.432,.226,dust)
         for(let j=0;j<6;j++){
            const t=y+9.214+j*1.083,w=1.538-.175*j
            B(u,t,v+face*.491,w,.877,.192,stoneEdge,0,0,.786)
            ring(u,t,v+face*.615,.303,.143,.164,pearl,8)
         }
         // Paired allegorical figures, garland and folded banners in relief.
         for(let t of both){
            const U=u+t*.717,W=v+face*.873
            k.sphere(U,y+6.658,C-W,.47,1.178,.366,stoneEdge)
            k.sphere(U+t*.167,y+7.739,C-W,.309,.377,.27,pearl)
            bar(U+t*.396,y+7.447,W,U,y+6.58,W+face*.4,.23,.253,pearl)
            bar(U-t*.260,y+6.46,W+face*.31,U-t*.542,y+5.433,W+face*.592,.37,.298,stone)
            bar(U+t*.122,y+6.726,W+face*.433,U+t*.452,y+5.151,W+face*.281,.225,.278,pearl)
            for(let i=-1;i<=1;i++)bar(U+i*.191,y+7.093,W,U+t*.147+i*.258,y+5.201,W+.274*face,.128,.179,pearl)
         }
         ring(u,y+7.936,v+face*.879,.56,.188,.287,stoneEdge,11)
      }
   }
}
function gateway(q){
   const {near,mid,far,m,B,R,bar,d,k,b,stage}=q
   stage(function canalArch(){archFace(q)})
   for(let j of both)stage(function graniteCurve(){
      let last
      for(let p of posts)if(p.j===j){
         const {x,s,a,end}=p,y=gateY
         const h=14.41
         if(end)B(x,y+6.143,s,2.923,14.133,2.957,m.ashlar,a)
         else{
            R(x,y+1.636,s,x,y+11.733,s,.719,stoneEdge,near?12:7)
            B(x,y+.546,s,1.873,2.662,2.065,m.ashlar,a)
            if(mid){
               B(x,y+1.855,s,1.789,.36,2.072,pearl,a)
               B(x,y+11.707,s,1.799,.529,2.121,stoneEdge,a)
            }
            if(near){
               for(let t of [2.139,11.296])R(x,y+t-.117,s,x,y+t+.119,s,.876,pearl,12)
               for(let i=0;i<4;i++)R(x,y+3.774+i*1.846,s,x,y+3.794+i*1.846,s,.724,dust,12)
            }
         }
         if(last){
            const {x:u,s:v}=last
            const w=hypot(u-x,v-s),t=atan2(v-s,u-x)
            for(let [z,H,D,c] of [[.361,2.536,2.011,m.ashlar],[12.36,1.298,2.447,m.ashlar],[13.271,.691,2.883,stoneEdge],[14.42,.317,2.618,pearl]]){
               B((u+x)*.5,y+z,(s+v)*.5,w+.286,H,D,c,t)
            }
            if(near)for(let i=0;i<6;i++)B(mix(x,u,i/6),y+13.913,mix(s,v,i/6),.243,.817,1.511,stoneEdge,t)
         }
         last=p
      }
   })
   if(!near)return
   stage(function canalGuard(){
      for(let [x,s] of bollards){
         const [u,v]=CityGeo.rotate(x,d.C-s,b.ry)
         const y=k.height(b.x+u,b.z+v)
         R(x,y-.061,s,x,y+.774,s,.219,stoneEdge,9)
         R(x,y+.705,s,x,y+.736,s,.226,dust,9)
         k.sphere(x,y+.752,d.C-s,.219,.134,.219,pearl)
      }
   })
}
// The Broadway and Sixth Avenue pairs run outside the lower road.
// D / B carry eight long cars, Q / N ten short ones. The clocks are a
// repeating scene, unrelated to the live timetable or dispatch system.
const services=[
   [-11.648,-12.85, 404,8,22.79,'D','6 AV EXPRESS','205 ST'],
   [ -7.991, 13.88,-418,8,22.79,'B','BRIGHTON EXP','BRIGHTON BEACH'],
   [  7.991,-11.74,-134,10,18.352,'Q','BROADWAY EXP','96 ST'],
   [ 11.648, 12.97, 109,10,18.352,'N','SEA BEACH EXP','CONEY ISLAND']
]
const serviceStart=-581.26,serviceEnd=944.41,serviceCycle=1962.55
// Four independent strips in one sheet. No per-car canvas or texture.
function trainSheet(k){
   const dice=k.rng(909187)
   return k.tex(1536,768,c=>{
      function fill(x,y,w,h,col,r){
         c.fillStyle=col
         if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
         else c.fillRect(x,y,w,h)
      }
      function disc(x,y,r,col){
         c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
      }
      function write(x,y,size,col,title,width){
         c.font='700 '+size+'px Arial';c.fillStyle=col;c.textAlign='center';c.fillText(title,x,y,width)
      }
      function badge(x,y,r){
         disc(x,y,r,'#314d6f');write(x,y+.41*r,1.21*r,'#d9e2ed','NY',1.79*r)
      }
      function flag(x,y){
         fill(x,y,31,18,'#e7e8de')
         for(let i=0;i<13;i+=2)fill(x,y+i*1.386,31,1.385,'#a5372d')
         fill(x,y,14,10,'#24426d')
         for(let j=0;j<3;j++)for(let i=0;i<5;i++)fill(x+1+2.65*i,y+1+j*3,1,1,'#ccd7df')
      }
      function pane(x,y,w,h,split=false){
         fill(x-1,y+1,w+2,h+2,'#e0deda',7)
         fill(x-1,y-.8,w+2,h+1,'#202224',7)
         fill(x+2,y+2,w-4,h-4,'#657079',5)
         fill(x+3,y+4,w-6,h-7,'#4a4d4e',4)
         fill(x+4,y+6,w-8,7,'#ffe7a4',3)
         fill(x+5,y+15,w-10,h-21,'#9c9581',3)
         for(let i=0;i<w-15;i+=26)fill(x+i+8,y+14,1.7,h-18,'#545861')
         for(let i=10;i<w-12;i+=14+13*dice()){
            const Y=y+h-17-dice()*(h*.438),C=dice()>.42?'#292726':'#51443a'
            disc(x+i,Y,5.8,C)
            fill(x+i-7,Y+4,15,y+h-8-Y,C,[7,7,0,0])
         }
         fill(x+4,y+4,w-8,h-9,'#30445083',4)
         fill(x+5,y+5,w-11,h*.258,'#56657777',3)
         if(split)fill(x+2,y+h*.39,w-4,2,'#141c22')
      }
      function steel(x,w){
         const g=c.createLinearGradient(0,0,0,192)
         for(let [stop,col] of [[0,'#494a49'],[.056,'#878989'],[.112,'#dddbcf'],[.17,'#969ca0'],[.38,'#81888d'],[.47,'#d0d1c9'],[.578,'#bababa'],[.68,'#8d918e'],[.75,'#a4a6a0'],[.9,'#989995'],[1,'#565b5e']])g.addColorStop(stop,col)
         fill(x,0,w,192,g)
      }
      for(let i=0;i<services.length;i++){
         const [,,,,,route,label,destination]=services[i],old=i<2
         const line=old?'#ea672b':'#fbbb22'
         c.save();c.translate(0,i*192)
         fill(0,0,1536,192,'#252c2e')
         steel(0,1248)
         const num=['2756','5109','8891','9636'][i]
         for(let j=0;j<683;j++){
            fill(1+dice()*1245,1,1.6*dice(),189,j%2?'#26394918':'#ebe8de14')
         }
         for(let y of [14,21,154,161,168,175]){
            fill(2,y,1243,2,'#474c50');fill(2,y-1,1243,1,'#e1dfd3')
         }
         for(let j=0;j<9;j++){
            const x=123+j*124.9
            if(x>1110)break
            fill(x,3,1,173,'#494d4c')
         }
         const width=old?73:86,pitch=old?310:298,x0=624-pitch*1.5
         for(let j=0;j<4;j++){
            const x=x0+j*pitch,v=x-width*.5
            fill(v-6,25,width+12,154,'#424749',7)
            fill(v-3,29,width+6,148,'#aab0b1',5)
            fill(v,29,width,149,'#949c9c',6)
            fill(v+width*.5-1,26,2,153,'#28272a')
            fill(v-2,176,width+4,4,'#22252a')
            fill(v-3,180,width+6,2,'#ceb28a')
            for(let t of both){
               const u=x-width*.215+t*width*.247
               pane(u,35,width*.432,68)
               fill(u+1,111,width*.432-2,4,'#782223')
               fill(u+1,116,width*.432-2,1.4,'#ddd3b3')
            }
            if(j===3)continue
            const a=x+width*.5+22,l=pitch-width-44
            if(old){
               pane(a,33,l*.48,75,true);pane(a+l*.52,33,l*.48,75,true)
            }else pane(a,34,l,74,true)
            if(j===1){
               fill(a+2,33,l-4,23,'#1d2224',4)
               write(a+l*.5,49,17,'#ffb657',route+'  '+destination,l-8)
            }
            if(j!==1){
               badge(a+l*.5-21,126,12)
               flag(a+l*.5-3,117)
            }
         }
         for(let j of both){
            const x=j<0?9:1144
            pane(x,34,93,75,old)
            fill(x+15,113,64,22,'#303233',2)
            write(x+47,130,19,'#ebeae8',num,59)
            badge(x+47,151,11)
            fill(x+10,6,74,17,'#282b2c')
            write(x+47,18,11,'#f3dfaa',label,69)
         }
         // Cab surround, two windshields, centre storm door and lamps.
         const X=1371
         steel(X-111,222)
         fill(X-109,4,218,174,old?'#777f84':'#1e252a',16)
         for(let j of both){
            const u=X+j*69.5
            pane(u-30,24,60,67)
            fill(u-28,93,55,2,'#24313b')
            fill(u-19,130,38,18,'#151718',9)
            disc(u-9,139,6,'#e7d8c0');disc(u+9,139,6,'#b1463a')
            for(let t=0;t<6;t++)fill(u-24,101+t*3.4,48,1.2,'#4c5356')
            badge(u,162,11)
         }
         fill(X-36,6,72,169,'#62676b',6)
         fill(X-31,8,62,167,'#abb1b2',4)
         fill(X-29,11,58,153,'#747b7e',4)
         pane(X-24,49,48,56)
         for(let y of [125,133,141])fill(X-28,y,56,3,'#3b4146')
         disc(X,27,21,'#242c30');disc(X,27,18.5,line)
         write(X,37,27,old?'#fcfaf4':'#242427',route,25)
         fill(1503,1,32,189,'#ffffff')
         c.restore()
      }
   })
}
function trainMaterial(q){
   const {T,k,d}=q,cache=k.shared
   if(!cache.mbTrainPaint)cache.mbTrainPaint=trainSheet(k)
   const label=q.near?'mbTrain':'mbTrainFar'
   if(cache[label])return cache[label]
   const mat=new T.MeshStandardMaterial({map:cache.mbTrainPaint,metalness:.384,roughness:.326,vertexColors:true,side:T.DoubleSide})
   mat.name='Manhattan Bridge · stainless cars'
   mat.customProgramCacheKey=()=>label+' 1'
   const data=[d.start,d.L,d.A,d.B,d.R,d.end,d.y0,d.anchorHeight,d.h,d.rise,d.y1,ceil((d.B-d.A)*.5/(q.near?27:58))]
   const v=data.map(a=>a.toFixed(6))
   mat.onBeforeCompile=s=>{
      s.uniforms.railClock=k.time||{value:0}
      s.vertexShader=`
         attribute vec4 trainPose,trainCar;
         uniform float railClock;
         varying vec3 carPart;
         varying float runningLamps;
         varying float railFade;
         float railCrest(float f){return ${v[8]}-${v[9]}*f*f;}
         float railGrade(float s){
            const float lo=${v[0]},L=${v[1]},A=${v[2]},B=${v[3]},R=${v[4]},hi=${v[5]};
            const float tower=${v[8]}-${v[9]},anchor=${v[7]},intervals=${v[11]};
            if(s<L)return mix(${v[6]},anchor,(s-lo)/(L-lo));
            if(s<A)return mix(anchor,tower,(s-L)/(A-L));
            if(s>R)return mix(anchor,${v[10]},(s-R)/(hi-R));
            if(s>B)return mix(tower,anchor,(s-B)/(R-B));
            float f=((s-A)*2./(B-A)-1.)*intervals;
            float t=floor(f)/intervals;
            return mix(railCrest(t),railCrest(t+1./intervals),fract(f));
         }
      `+s.vertexShader
      .replace('#include <uv_vertex>',`#include <uv_vertex>
         vMapUv.y-=.25*trainPose.w;
      `)
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
         objectNormal.xz*=sign(trainPose.y);
      `)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
         // Wrap in the invisible approach. Keep the physical car length
         // and train separation constant on both sides of the wrap.
         float facing=sign(trainPose.y);
         float along=position.z*trainCar.x;
         float station=mod(trainPose.z+railClock*trainPose.y-facing*trainCar.y+760.,${serviceCycle})-760.;
         float coast=min(station-(${serviceStart}),${serviceEnd}-station);
         railFade=smoothstep(0.,48.,coast);
         float contact=station-facing*along;
         transformed.x=trainPose.x+position.x*facing;
         transformed.z=183.-contact;
         transformed.y+=railGrade(contact)+.17;
         carPart=vec3(position.xy,position.z*2.);
         bool nose=position.z<0.?trainCar.z>.5:trainCar.w>.5;
         runningLamps=nose?(position.z<0.?1.:-1.):0.;
         if(!nose&&vMapUv.x>.816&&vMapUv.x<.978){
            vMapUv=vec2(.988,.957);
            vColor.rgb=vec3(.116,.113,.108);
         }
      `)
      .replace('#include <project_vertex>',`#include <project_vertex>
         if(coast<=0.)gl_Position=vec4(2.,2.,2.,1.);
      `)
      s.fragmentShader='varying vec3 carPart;varying float runningLamps,railFade;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
         if(railFade<1.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>railFade)discard;
         bool side=vMapUv.x<.816;
         float y=carPart.y;
         if(vMapUv.x<.978){
            vec3 v=diffuseColor.rgb;
            float light=smoothstep(.27,.511,v.r-v.b)*smoothstep(.39,.84,v.r);
            float windowRow=smoothstep(1.8,1.97,y)*(1.-smoothstep(2.99,3.213,y));
            float trim=smoothstep(.138,.324,v.r)*smoothstep(.177,.251,v.b);
            diffuseColor.rgb*=.69+.226*windowRow+.34*trim;
            totalEmissiveRadiance+=v*(.062+.23*windowRow+.018*trim)+
               vec3(.88,.731,.394)*light*(side?.923:1.43);
         }
         if(vColor.b<.009&&vColor.g>.917&&vColor.r>.96){
            vec3 c=runningLamps<-.5?vec3(1.,.019,.005):vec3(1.,.934,.788);
            diffuseColor.rgb=vec3(.011);
            totalEmissiveRadiance+=c*(runningLamps>.5?3.68:.88*abs(runningLamps));
         }
      `)
   }
   return cache[label]=mat
}
function carriage(T,near){
   const {face,geometry}=panelTemplate(T)
   function quad(a,b,c,d,col,uv){
      const [l,t,r,h]=uv||[1517,8,1524,66]
      const map=[l,h,r,h,r,t,l,t].map((n,i)=>i%2?1-n/768:n/1536)
      face(a,b,c,d,col,map)
   }
   const r=.489,cab=.492
   function end(sign,s,x,y,w,h,c,u){
      const l=x+sign*w*.5,b=x-sign*w*.5
      quad([l,y,s],[b,y,s],[b,y+h,s],[l,y+h,s],c,u)
   }
   function across(x,y,X,Y,a,b,c){
      quad([x,y,a],[x,y,b],[X,Y,b],[X,Y,a],c)
   }
   const roof=0x888a89,body=0xffffff
   for(let j of both){
      const side=(x,y,X,Y,l,h,c,u)=>{
         quad([j*x,y,-j*l],[j*x,y,j*l],[j*X,Y,j*l],[j*X,Y,-j*l],c,u)
      }
      side(1.476,.994,1.468,3.479,r,0,body,[4,3,1243,188])
      side(1.468,3.479,1.326,3.704,r,0,0xa1a39f)
      side(1.326,3.704,.941,3.796,r,0,roof)
      side(1.493,.933,1.477,1.003,r,0,0x818382)
      side(1.191,.342,1.191,.931,r-.014,0,0x303235)
      end(j,j*cab,0,.937,2.918,2.571,body,[1262,1,1478,187])
      end(j,j*r,0,3.494,2.428,.259,roof)
      end(j,j*.498,0,.727,1.049,.393,0x28282a)
      if(!near)continue
      end(j,j*(cab+.001),0,.914,2.813,.095,0x33363a)
      side(1.479,3.413,1.473,3.487,r,0,0xc2c2be)
      side(1.477,1.158,1.472,1.218,r-.008,0,0xa0a4a0)
      for(let t of both){
         end(j,j*(cab+.002),t*.931,1.518,.181,.153,0xffff06)
         const s=t*.339,x=j*1.193
         for(let y of [.21,.607]){
            const X=x+j*.014
            quad([x,y,s-.071],[x,y,s+.071],[X,y+.187,s+.071],[X,y+.187,s-.071],0x242629)
         }
         for(let f of both){
            const z=s+f*.044
            for(let i=0;i<8;i++){
               function pt(i,r){return [x+j*.049,.374+r*sin(i*pi/4),z+r*.051*cos(i*pi/4)]}
               quad(pt(i,.351),pt(i+1,.351),pt(i+1,.18),pt(i,.18),i%2?0x515452:0x383938)
            }
         }
      }
   }
   across(-.946,3.796,.946,3.796,-r,r,roof)
   across(-1.479,.932,1.479,.932,-r,r,0x36343a)
   if(near){
      across(-1.398,.036,1.398,.036,-r,r,0x1d1e1f)
      for(let t of both){
         across(-.784,3.873,.784,3.873,t*.252,t*.443,0x626970)
         for(let x of [-.787,.787])across(x,3.786,x,3.873,t*.252,t*.443,0x47494c)
         for(let i=0;i<7;i++){
            const m=t*(.257+i*.026)
            across(-.69,3.88,.69,3.88,m,m+.013,0x3c3e3f)
         }
      }
   }
   return geometry()
}
function transit(q){
   const {k,d,T,far,near,stage}=q
   if(far||!k.parent?.isObject3D)return
   let m
   stage(function broadwayAtlas(){m=trainMaterial(q)})
   stage(function sixthAvenue(){
      const g=carriage(T,near&&!k.eco),pose=[],car=[]
      for(let i=0;i<services.length;i++){
         const [x,speed,phase,n,length]=services[i]
         for(let t=0;t<n;t++){
            pose.push(x,speed,phase,i);car.push(length,t*length,t===0?1:0,t===n-1?1:0)
         }
      }
      g.setAttribute('trainPose',new T.InstancedBufferAttribute(new Float32Array(pose),4))
      g.setAttribute('trainCar',new T.InstancedBufferAttribute(new Float32Array(car),4))
      g.instanceCount=pose.length/4
      batch(q,g,m,'Broadway and Sixth Avenue trains',serviceStart-12,serviceEnd+12,13.257,16.55,d.h+4.271,near?664:892)
   })
}
// The lower lanes run straight through the stone arch. The two curved
// aprons, widened by the diverging carriageway, are a separate grade.
// [station, asphalt west/east, wide Bowery walk west/east]
const plazaPlan=[
  [-758,-13.086,4.694,-15.15,5.351],[-750,-13.054,3.565,-19.23,9.56],
  [-744,-12.985,2.701,-23.43,13.94],[-739,-12.706,2.266,-26.16,16.76],
  [-732,-12.184,1.951,-28.36,19.74],[-726,-11.715,1.643,-28.802,20.114],
  [-720,-11.161,1.358,-28.19,19.46],[-714,-10.563,1.167,-26.716,17.93],
  [-709,-10.137,1.111,-24.39,15.635],[-705,-9.815,1.349,-21.31,12.42],
  [-701,-9.596,1.64,-17.13,8.34],[-698,-9.7945,1.0365,-14.46,5.83]
]
streetFurniture()
function margins(s){
   if(s< -758||s> -698)return null
   let i=1
   while(s>plazaPlan[i][0])i++
   const a=plazaPlan[i-1],b=plazaPlan[i],t=(s-a[0])/(b[0]-a[0])
   return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t),mix(a[4],b[4],t)]
}
function plazaLevel(y,s,stone){
   if(stone)return y+.023
   return mix(y-.089,18.517,smooth((s+706)/8))
}
function roadFinish(q){
   const {k,T}=q
   if(k.shared.mbPaving)return k.shared.mbPaving
   const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.866,side:T.DoubleSide,vertexColors:true})
   m.customProgramCacheKey=()=>'Bowery plaza 1'
   m.onBeforeCompile=s=>{
      const vary='varying vec2 portalXY;\n'
      s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nportalXY=uv;')
      s.fragmentShader=vary+`
         float grit(vec2 p){
            vec3 a=fract(p.xyx*vec3(.1031,.1767,.1127));
            a+=dot(a,a.yzx+19.19);
            return fract((a.x+a.y)*a.z);
         }
         float boweryNoise(vec2 v){
            vec2 i=floor(v),t=fract(v);t=t*t*(3.-2.*t);
            return mix(mix(grit(i),grit(i+vec2(1,0)),t.x),mix(grit(i+vec2(0,1)),grit(i+1.),t.x),t.y);
         }
      `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
         vec2 p=portalXY;
         float light=grit(floor(p*152.91));
         float stain=boweryNoise(p*1.8);
         float damp=boweryNoise(p*.492);
         vec2 px=fwidth(p);
         float fade=1.-smoothstep(.012,.097,length(px));
         if(vColor.r>.27){
            // Quarter-offset granite setts with chipped outer edges.
            vec2 u=p*vec2(2.71,4.89);
            u.x+=.5*mod(floor(u.y),2.);
            vec2 f=abs(fract(u)-.5),d=fwidth(p)*vec2(2.71,4.89);
            float border=1.-smoothstep(.451,.503+max(d.x,d.y),max(f.x,f.y));
            float slab=grit(floor(u));
            float age=.891+.228*stain+.27*(slab-.464);
            diffuseColor.rgb*=age*(.611+.389*border)+.12*fade*(light-.5);
            diffuseColor.rgb*=.911+.191*(damp-.5);
         }else{
            float r=smoothstep(-747.,-701.,p.y);
            float axis=mix(-4.831,-4.379,r);
            float x=p.x-axis;
            float edge=abs(abs(x)-mix(5.781,5.135,r));
            float shoulder=1.-smoothstep(.051,.076+px.x,edge);
            float seam=abs(abs(x)-1.765);
            float mark=1.-smoothstep(.041,.067+px.x,seam);
            float stripe=mark*(1.-smoothstep(3.15,3.22+px.y,mod(p.y+704.,8.776)));
            float lane=max(stripe,shoulder);
            float bands=abs(mod(x+1.765,3.53)-1.765);
            float wear=1.-smoothstep(.10,.511,abs(bands-.784));
            float spots=boweryNoise(p*vec2(.684,.114));
            float age=.814+.164*damp+.105*spots+.167*stain-.112*wear;
            float grain=fade*(light-.5);
            float cracks=1.-smoothstep(.006,.014+px.x*.47,abs(boweryNoise(.39*p+.124*boweryNoise(4.02*p))-.42));
            float cut=.28*smoothstep(.51,.89,stain)*cracks;
            diffuseColor.rgb*=age+.316*grain-cut;
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.589,.513),lane*(.694+.239*fade*light-.201*stain));
         }
      `)
      k.weather?.bind(s,'bridge')
      k.night?.ground(s)
   }
   return k.shared.mbPaving=m
}
function forecourt(q){
   const {k,b,C,stage,T,far,mid,near,B,R,bar}=q
   if(far)return
   const ca=cos(b.ry),sa=sin(b.ry)
   const level=(x,s,v)=>plazaLevel(k.height(b.x+x*ca+(C-s)*sa,b.z-x*sa+(C-s)*ca),s,v)
   const p=[],uv=[],color=[],ix=[],col=new T.Color()
   function point(x,y,s,c){
      const id=p.length/3
      p.push(x,y,C-s);uv.push(x,s);col.setHex(c)
      color.push(col.r,col.g,col.b)
      return id
   }
   function lane(j){
      const n=j===0?10:12,stone=!!j
      let last
      for(let i=1;i<plazaPlan.length;i++){
         const a=plazaPlan[i-1][0],t=plazaPlan[i][0],count=ceil((t-a)/1.17)
         for(let r=i===1?0:1;r<=count;r++){
            const s=mix(a,t,r/count),[l,h,L,H]=margins(s),start=j<0?L:j===0?l:h,end=j<0?l:j===0?h:H
            const base=p.length/3
            for(let i=0;i<=n;i++){
               const x=mix(start,end,i/n),y=level(x,s,stone)
               point(x,y,s,stone?(j<0&&i===n||j>0&&!i?0xbcb2a4:0xaf9a7e):0x666469)
               if(last!=null&&i){
                  const a=last+i-1,b=base+i-1
                  ix.push(a,a+1,b+1,b+1,b,a)
               }
            }
            if(stone){
               for(let side of both){
                  const x=side<0?start:end,y=level(x,s,true),i=point(x,y,s,0x928678)
                  point(x,y-.248,s,0x675f57)
                  if(last!=null){
                     const t=last+i-base
                     ix.push(t,t+1,i+1,i+1,i,t)
                  }
               }
            }
            last=base
         }
      }
   }
   for(let j of [-1,0,1])stage(function canalLane(){lane(j)})
   stage(function canalSetts(){
      const g=new T.BufferGeometry()
      g.setIndex(ix)
      for(let [key,f,n] of [['position',p,3],['uv',uv,2],['color',color,3]])g.setAttribute(key,new T.Float32BufferAttribute(f,n))
      k.add(g,roadFinish(q))
   })
   if(!near)return
   stage(function graniteLamp(){
      for(let [x,s,j] of lamps){
         const y=level(x,s,true)
         const dark=0x282523
         R(x,y,s,x,y+.267,s,.329,dark,10)
         R(x,y+.25,s,x,y+1.38,s,.168,dark)
         R(x,y+1.32,s,x,y+6.28,s,.094,dark)
         for(let a of [.25,.417,1.342,5.037,5.132,6.127])R(x,y+a-.047,s,x,y+a+.052,s,a<1.4?.235:.153,0x514339,8)
         k.sphere(x,y+6.329,C-s,.147,.198,.147,0x806749)
         for(let i=0;i<7;i++){
            const X=t=>x-j*2.284*t,V=t=>y+5.989+.226*sin(t*pi)-t*.374
            R(X(i/7),V(i/7),s,X((i+1)/7),V((i+1)/7),s,.046,dark,5)
         }
         bar(x,y+5.084,s,x-j*1.089,y+5.945,s,.061,.063,dark)
         const u=x-j*2.251
         R(u,y+5.487,s,u,y+5.724,s,.08,dark,6)
         R(u,y+5.401,s,u,y+5.514,s,.235,dark,9)
         k.sphere(u,y+5.388,C-s,.157,.197,.157,q.m.opal)
         k.night?.light(u,y+5.388,C-s,0xffdeaf,1.337,'globe')
      }
   })
}
// A pair of deep-set riveted service doors, on the Bowery side.
// Their grey panels sit behind a stepped granite frame.
function gateDoors(q){
   const {B,R,P,k,m,T,near,stage}=q
   if(!near)return
   stage(function rivetedDoors(){
      const mat=k.shared.mbDoor||(k.shared.mbDoor=new T.MeshStandardMaterial({
         metalness:.389,roughness:.487,emissive:0x14161b,map:k.tex(224,384,c=>{
            const fill=(u,t,w,h,color)=>{c.fillStyle=color;c.fillRect(u,t,w,h)}
            const rnd=k.rng(15199)
            for(let i=0;i<224;i++){
               const tone=95+8*rnd()+13*i/224
               fill(i,0,1,384,'rgb('+tone+','+(tone+3)+','+(tone+7)+')')
            }
            for(let i=0;i<3791;i++){
               fill(224*rnd(),384*rnd(),1.18*rnd(),2.133*rnd(),i%2?'#28273044':'#9d9fa55a')
            }
            for(let i=0;i<3;i++){
               c.strokeStyle=['#282828','#9c9a94','#37373e'][i];c.lineWidth=2
               c.strokeRect(24+4*i,21+4*i,176-8*i,318-8*i)
            }
            for(let i=0;i<4;i++){
               c.save();c.translate(58.17+22*i,142.61+39*i);c.rotate([-.121,.267,-.328,.455][i])
               fill(0,0,21,13,i%2?'#aaaca6':'#535552')
               fill(2,2,17,2,i%2?'#4f5050':'#a5a094')
               fill(2,6,10,1,'#485157')
               c.restore()
            }
            function bolt(x,y){
               const g=c.createRadialGradient(x-2,y-2,0,x,y,5)
               g.addColorStop(0,'#b7b6b6');g.addColorStop(.67,'#5b5c65');g.addColorStop(1,'#35393e')
               c.fillStyle=g;c.beginPath();c.arc(x,y,5,0,tau);c.fill()
            }
            for(let j=0;j<8;j++)for(let x of [12,212])bolt(x,12+49*j)
            for(let j=1;j<=5;j++)for(let y of [12,355])bolt(12+33.33*j,y)
         })
      }))
      for(let j of both){
         const x=gateX+j*8.151,y=gateY,s=gateS-4.376
         const y0=y+2.294,v=s-.543
         P(x,y0,v,1.254,2.218,mat)
         B(x,y+1.089,s-.7,1.418,.136,.437,stoneEdge)
         for(let i=0;i<4;i++){
            const d=1.593-.193*i
            B(x,y+.903-.169*i,s-.709-.171*i,d,.173,.451,stone)
         }
         for(let t of both){
            B(x+t*.607,y0,v-.019,.059,2.245,.054,0x3d4050)
            B(x+t*.474,y0+.116,v-.022,.024,1.832,.047,0x747574)
            for(let q of [0,.793,-.793])R(x+t*.549,y0+q-.103,v-.026,x+t*.549,y0+q+.103,v-.026,.023,0x6b6d6b,6)
         }
         B(x,y0+.999,v-.025,.971,.041,.047,0x6d696b)
         B(x,y0-.791,v-.026,.972,.033,.046,0x717677)
         B(x+.431,y0-.216,v-.046,.056,.218,.041,0x302c2d)
         for(let h of [y0-.16,y0-.278])R(x+.432,h,v-.037,x+.432,h,v-.097,.036,brass,8)
         B(x-.669,y+3.591,v-.108,.138,.138,.203,brass)
         B(x-.669,y+3.591,v-.218,.093,.084,.031,m.halo)
      }
   })
}
// Confucius Plaza. Three different footprint surveys share the same
// complex, including both bowed apartment blocks and the low school.
// A course per floor is registered to the actual stepped outlines.
// Facade coordinates are [cell, storey], with width and course height
// supplied on each face to keep the masonry pattern in physical units.
function brickFlats(k){
   const {T}=k
   if(k.shared.confuciusWall)return k.shared.confuciusWall
   const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.81,metalness:.043,vertexColors:true})
   m.name='Confucius Plaza · russet brick and sash'
   m.customProgramCacheKey=()=>'Bowery cooperative 1'
   m.onBeforeCompile=s=>{
      const vary='varying vec2 flatCell;\n'
      s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflatCell=uv;')
      s.fragmentShader=vary+`
         float unitHash(vec2 p){
            vec3 a=fract(p.xyx*vec3(.1261,.1532,.1166));
            a+=dot(a,a.yzx+11.46);
            return fract((a.x+a.y)*a.z);
         }
      `+s.fragmentShader.replace('#include <color_fragment>',`
         vec2 p=flatCell;
         vec2 f=fract(p);
         vec2 size=vColor.xy;
         float code=floor(vColor.z);
         float salt=fract(vColor.z)*512.;
         float id=unitHash(floor(p)+vec2(salt,7.28));
         vec2 local=(f-vec2(.5,.545))*size;
         vec2 pix=fwidth(p)*size;
         float detail=1.-smoothstep(.018,.19,length(pix));
         float scale=1.-smoothstep(.07,.67,length(pix));
         vec2 brick=p*size/vec2(.221,.082);
         brick.x+=.5*mod(floor(brick.y),2.);
         float dye=unitHash(floor(brick)+salt);
         vec2 gap=abs(fract(brick)-.5);
         float joint=max(smoothstep(.451,.49,gap.x),smoothstep(.399,.49,gap.y));
         vec3 clay=code>4.5?vec3(.216,.086,.046):vec3(.207,.082,.057);
         float warmth=.89+.144*unitHash(vec2(salt,7.236));
         vec3 outColor=clay*warmth*(.96+.044*id+detail*(.298*dye-.166));
         outColor+=vec3(.076,.067,.056)*joint*detail;
         outColor*=1.-.119*(1.-smoothstep(.0,.041,abs(f.y-.013)));
         float flatGlazing=0.,frame=0.,light=0.;
         if(code>.5){
            bool pair=code>2.5;
            bool largePane=code>1.5&&code<2.5||code>3.5;
            float width=pair?size.x*.483:size.x;
            float x=pair?abs(local.x)-size.x*.25:local.x;
            if(code>2.5&&code<3.5&&local.x>0.)largePane=true;
            float halfW=largePane?min(.913,width*.361):min(.511,width*.256);
            float halfH=code>4.5?.774:.721;
            float dx=abs(x),dy=abs(local.y);
            vec2 a=vec2(halfW,halfH)-vec2(dx,dy);
            float inset=min(a.x,a.y);
            float aa=clamp(.41*length(pix),.009,.133);
            float outer=1.-smoothstep(-aa,aa,-inset);
            float lintel=1.-smoothstep(.016,.078+aa,abs(inset));
            float drip=1.-smoothstep(.0,.212+aa,dy-halfH);
            outColor*=1.-.248*drip*step(.0,a.x)*step(.0,local.y);
            float bar=largePane?abs(dx-halfW*.377):abs(local.y+.117);
            float grid=1.-smoothstep(.016,.034+aa,bar);
            frame=max(lintel,grid*outer);
            flatGlazing=max(0.,outer-.741*frame);
            vec3 glass=mix(vec3(.029,.048,.063),vec3(.116,.166,.207),id);
            float blind=unitHash(floor(p)+vec2(.19,salt+92.5));
            float shade=smoothstep(.46,.563,blind)*smoothstep(-.047,.052,local.y-1.4*(.842-blind));
            float slats=.826+.127*detail*sin(local.y*153.);
            glass=mix(glass,vec3(.349,.287,.23)*slats,shade*.772);
            float middle=largePane?step(.43*halfW,dx):step(.01,local.y);
            glass*=.783+.344*middle;
            vec3 e=normalize(vViewPosition);
            vec3 v=reflect(-e,normalize(vNormal));
            float lightBand=smoothstep(-.46,.31,v.y+.04*(id-.5));
            vec3 shine=mix(vec3(.061,.072,.092),vec3(.326,.443,.542),lightBand);
            glass=mix(glass,shine,.083+.271*pow(1.-abs(dot(e,normalize(vNormal))),2.));
            vec3 metal=mix(vec3(.184,.193,.221),vec3(.528,.534,.489),smoothstep(-.023,.032,inset));
            outColor=mix(outColor,glass,outer);
            outColor=mix(outColor,metal,frame*(.644+.334*scale));
            float ac=step(.843,blind)*(1.-smoothstep(.251,.267+aa,abs(x+.1)))*
               (1.-smoothstep(.141,.149+aa,abs(local.y+.613)));
            outColor=mix(outColor,vec3(.441,.432,.381)*(.899+.139*detail*sin(local.y*112.)),ac);
            light=flatGlazing*step(.978,id);
         }
         diffuseColor.rgb=outColor;
         totalEmissiveRadiance+=vec3(.024,.032,.039)*flatGlazing+vec3(.223,.123,.039)*light;
      `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor-=.47*flatGlazing+.143*frame;')
   }
   return k.shared.confuciusWall=m
}
function bowery(q,b,y,h){
   const {k,T,B,P,R,G,fill,grade,near,mid}=q
   const {edges,id}=b
   const tall=id===1089904,school=id===1075787,wing=id===1086088
   if(!tall&&!school&&!wing)return false
   const base=min(...b.p.map(p=>grade(...p)))-.973
   const band=tall?y+4.077:wing?y+8.291:y+4.358
   const stories=tall?43:wing?16:2
   const top=h-.457,rise=(top-band)/stories
   const steel=0x818784,rim=0x6c4637,shade=0x442b24,rust=0x895443
   const p=[],uv=[],colors=[],indices=[],m=brickFlats(k)
   function facade({w,x,z,c,s,i},Y,H,vertical,n,code){
      if(H-Y<.01)return
      const start=p.length/3
      for(let [t,r] of [[0,0],[1,0],[1,1],[0,1]]){
         const u=w*(t-.5)
         p.push(x+c*u,r===0?Y:H,z-s*u)
         uv.push(n*t,r*vertical)
         colors.push(w/n,(H-Y)/vertical,code+((i*37+id)%509)/512)
      }
      indices.push(start,start+1,start+2,start,start+2,start+3)
   }
   fill(b.p,h,0x817c74)
   const stage=near&&k.phases?k.phases:(...f)=>f.forEach(g=>g())
   for(let start=0;start<edges.length;start+=7)stage(function boweryElevation(){
      for(let i=start;i<min(start+7,edges.length);i++){
         const f=edges[i],{x,z,a,w}=f
         // The wings meet along the west arc. Use only the continuous
         // tower wall there so the two surveys cannot fight in depth.
         if(school&&i>=21||wing&&i>=23&&i<=25)continue
         const join=tall&&i>=33&&i<=35
         const blank=tall&&[0,7,14,23,32,34,36].includes(i)||
            wing&&[0,1,6,8,9,11,12,17,26].includes(i)||school&&[2,6,7,9,12,13,14,16,18,20].includes(i)
         const code=blank||w<1.61?0:school?5:w<2.89?1:w<4.1?2:i%3===0?3:4
         const n=max(1,round(w/(code>2?5.262:2.9)))
         facade(f,base,band,2,n,0)
         facade(f,band,top,stories,n,code)
         facade(f,top,h,1,n,0)
         if(!mid)continue
         G(x,0,z,a,()=>{
            B(0,h+.018,-.081,w+.043,.187,.332,0x6b6057)
            B(0,top+.144,.018,w,.049,.093,shade)
            if(join)return
            B(0,band-.144,.064,w+.031,.073,.186,rim)
            if(!near&&tall)return
            if(code&&w>1.621)for(let j=0;j<(near?min(school?2:6,stories):0);j++){
               const Y=band+rise*(j+.545)-.764
               const N=n*(code>2?2:1)
               for(let k=0;k<N;k++){
                  const X=w*((k+.5)/N-.5),wide=code===3?k%2===1:code!==1
                  const W=min(w/N*.866,wide?1.896:1.137)
                  B(X,Y,.047,W,.074,.142,steel)
                  if((j*13+k*3+i*17)%11===4){
                     B(X-.023,Y+.147,.174,.496,.293,.396,0xbdb7aa)
                     for(let t=-1;t<=1;t++)P(X-.026,Y+.141+t*.049,.375,.387,.027,iron)
                  }
               }
            }
            if(!near)return
            if(w<1.45||tall&&i>=15&&i<=32)return
            const y0=grade(x,z),d=band-y0
            if(d<1.165)return
            B(0,(base+y0)*.5+.064,.035,w+.023,y0-base+.134,.112,shade)
            const N=max(1,round(w/2.079)),pitch=w/N,H=min(3.417,d-.591)
            for(let j=0;j<N;j++){
               const u=pitch*((j+.5)-N*.5)
               if((i===2||i===5)&&j%3===0)continue
               B(u,y0+.525*H+.126,.029,pitch-.343,H,.087,0x372e2a)
               P(u,y0+.525*H+.171,.076,pitch-.482,H-.182,glass)
               B(u,y0+.866*H,.097,pitch-.312,.064,.073,steel)
               B(u,y0+.525*H+.139,.106,.063,H,.083,steel)
               B(u,y0+.112,.088,pitch-.238,.184,.187,rim)
            }
            if(wing&&i===2){
               const m=k.shared.confuciusSign||(k.shared.confuciusSign=new T.MeshStandardMaterial({
                  transparent:true,depthWrite:false,alphaTest:.307,emissive:0x705a36,map:k.tex(512,112,c=>{
                     c.textAlign='center';c.fillStyle='#f8db97'
                     c.font='bold 60px "Microsoft YaHei",serif';c.fillText('孔 子 大 廈',256,61,448)
                     c.font='bold 32px Georgia';c.fillText('CONFUCIUS PLAZA',256,103,409)
                  })
               }))
               B(0,y0+H+.449,.538,w*.752,.199,1.155,shade)
               P(0,y0+H+1.032,.241,4.334,.952,m)
               for(let t of both)R(t*w*.339,y0+.02,.73,t*w*.339,y0+H+.386,.73,.096,rim,9)
            }
         })
      }
   })
   stage(function boweryBrick(){
      const g=new T.BufferGeometry()
      g.setIndex(indices)
      for(let [key,data,n] of [['position',p,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
      k.add(g,m)
      if(!mid)return
      const f=tall?edges[24]:wing?edges[14]:edges[3]
      G(f.x,h,f.z,f.a,()=>{
         const X=tall?.636:0
         B(X,1.124,-4.195,tall?5.832:6.68,2.417,6.326,rust)
         B(X,2.334,-4.195,tall?5.992:6.813,.226,6.596,0x817668)
         if(near){
            for(let v=0;v<7;v++)B(X,1.393+.098*v,-1.008,3.991,.072,.044,iron)
            for(let t of both)R(X+t*1.036,2.413,-4.624,X+t*1.036,3.336,-4.624,.297,0x878886,9)
         }
      })
   })
   return true
}
function build(k,b,lod,d){
   const q=kit(k,b,lod,d)
   q.stage=(...steps)=>d.stage(...steps.map(task=>function manhattanPart(){
      const chunk=k.noChunk,size=k.chunkSize
      k.noChunk=false;k.chunkSize=306
      try{task()}finally{k.noChunk=chunk;k.chunkSize=size}
   }))
   tower(q,d.A)
   tower(q,d.B)
   suspension(q)
   gateway(q)
   gateDoors(q)
   forecourt(q)
   ramps(q)
   promenade(q)
   transit(q)
}
window.ManhattanBridge={build,tower,suspension,access,promenade,clearance,gateway,transit,bowery}
})()
