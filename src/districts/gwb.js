'use strict'
// George Washington Bridge Bus Station and the North Walk. Local +X east,
// +Z south, x=0 coincident with the deck end in bridges.js.
;(()=>{
 const {PI:pi,sin,cos,max,min,abs,atan2,hypot,ceil,round,floor}=Math,half=pi/2,both=[-1,1]
 const iron=0x292f30,dark=0x394043,steel=0x838987,rail=0xa5aca9,bronze=0x776e5d,navy=0x142e47,blue=0x285883,green=0x215c45,grass=0x82ad39
 const red=0xa93023,amber=0xfcbd36,pale=0xebe8de,white=0xf8f5ec,road=0x555357,stone=0xb9b19e,shade=0x8b867e,cream=0xd4cbb8,glass=0x354951,sky=0x90b8bc
 const bins=['1064259','1085811'],walls=[],cache=new WeakMap()
 const box=(x,z,w,d,a=0)=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>[x+i*w*.5*cos(a)+j*d*.5*sin(a),z-i*w*.5*sin(a)+j*d*.5*cos(a)])
 const X=210,mid=-3.561,deck=69.977,width=10.029
 const B=(x,z,w,d,t)=>walls.push(box(x-X,z,w,d,t))
 walls.push([[336.44,-31.14],[438.82,-31.182],[444.55,-15.32],[431.92,-15.32],[431.92,8.27],[442.63,8.27],[437.433,23.913],[336.44,24.331]].map(([x,z])=>[x-X,z]))
 for(let side of both){
    B(444.05,mid+side*7.481,.304,8.714)
    B(438.02,mid+side*11.655,12.71,.305)
    B(437.513,mid+side*6.63,1.292,1.268)
    B(437.014,mid+side*9.297,4.129,.742)
    B(439.97,mid+side*4.472,.837,1.246)
 }
 B(432.42,mid,1.451,19.937)
 for(let i of both){B(447.007,mid+i*2.626,4.639,.125);B(443.961,mid+i*2.486,.229,1.382)}
 const way=[[0,-16.77,51.92],[12,-17.51,52.42],[28,-22.201,53.096],[42,-26.337,53.85],
 [60,-27.684,54.567],[77,-29.218,55.19],[92,-32.615,55.921],[108,-41.125,56.792],
 [117.037,-51.516,57.534],[119.71,-62.149,58.19],[117.285,-74.987,58.853],[108.561,-84.026,59.34],
 [96.38,-88.025,59.75],[84.556,-91.626,60.11],[79.041,-96.447,60.47],[76.642,-104.154,60.672],
 [77.991,-112.734,60.27],[83.427,-118.477,59.907],[91.161,-120.835,59.517],[100.723,-119.15,59.058],
 [116.588,-113.012,58.311],[124.482,-111.877,57.887],[142.718,-111.92,57.163],[152.26,-111.969,56.987]]
 // Orthophoto dimensions referred to x=100 z=-130. The final plaza
 // lies north of 179th. Shift the loop to meet West 180th.
 for(let [i,p] of way.entries())if(i>11)p[1]-=min(1,(i-11)/5)*11.10
 const gate=141.363,gateZ=way.at(-2)[1]
 const paths=[],aisles=[]
 // Keep the observation bay on the same continuous grade as the adjoining
 // path. The previous flat patch caused a 34 cm step right across the lane.
 const overlookHeight=z=>58.187-(z+62.10)*.0584
 // Rails on the deck are walk boundaries, except for the widened overlook.
 // Leave the ground below the overpass and the plaza at its mouth open.
 function block(u,z,eye){
    const x=u+X
    if(x<.38||x>152.061||z< -138||z> -14||eye<52.66||eye>63.7)return false
    if(x<119.29&&x>110.56&&abs(z+62.1)<6.75&&abs(eye-59.82)<1.23){
       const d=hypot((x-117.815)/5.8,(z+62.1)/6.03)
       if(d<.938)return false
       if(x<117.815&&d<1.033)return true
    }
    for(let i=0;i<paths.length;i++){
       const [p,q]=paths[i],d=x-p.x,f=z-p.z
       if(abs(d)>9||abs(f)>9)continue
       const dx=q.x-p.x,dz=q.z-p.z,j=(d*dx+f*dz)/(dx*dx+dz*dz)
       if(j<-.03||j>1.03)continue
       const t=max(0,min(1,j)),off=hypot(d-dx*t,f-dz*t)-p.w-t*(q.w-p.w)
       if(off>-.306&&off<.126&&abs(eye-(p.H+t*(q.H-p.H)+1.655))<.91)return true
    }
    return false
 }
 function sample(list,j,t){
    const A=list[max(j-1,0)],B=list[j],C=list[j+1],D=list[min(j+2,list.length-1)]
    const u=t*t,v=t*u
    return B.map((b,k)=>b+.5*((C[k]-A[k])*t+(2*A[k]-5*b+4*C[k]-D[k])*u+(-A[k]+3*b-3*C[k]+D[k])*v))
 }
 let g,origin=58.23
 function init(k,b){
    const c=cos(b.ry),s=sin(b.ry)
    g=(x,z)=>k.height?.(b.x+c*(x-X)+s*z,b.z-s*(x-X)+c*z)||0
    origin=g(444,mid)+.481
    way[way.length-1][2]=g(...way.at(-1))+.138
    way[way.length-2][2]=max(g(...way.at(-2))+.594,way.at(-1)[2]+.28)
    paths.length=0
    const pts=[]
    let prev
    for(let j=0;j<way.length-1;j++){
       let n=ceil(hypot(way[j+1][0]-way[j][0],way[j+1][1]-way[j][1])/3.36)
       for(let p=0;p<n;p++)pts.push(sample(way,j,p/n))
    }
    pts.push(way.at(-1))
    aisles[0]=[pts.slice(1).map(([x,z])=>[x-X,z]),26,'walk',1.59,.529,100]
    for(let i=0;i<pts.length;i++){
       const [x,z,H]=pts[i],a=pts[max(0,i-1)],b=pts[min(i+1,pts.length-1)]
       const t=atan2(a[1]-b[1],b[0]-a[0]),c=cos(t),s=sin(t),w=x>gate+1&&z<-119?min(4.375,2.31+(x-gate-1)*.635):x<17?1.314+.051*x:2.181
       let p={x,z,H,t,c,s,w,at:(u,y,l=0)=>[x+s*u+c*l,H+y,z+c*u-s*l]}
       if(prev)paths.push([prev,p])
       prev=p
    }
 }
 function walk(u,z,eye){
    let x=u+X
    if(x>431.86&&x<=444.71&&abs(z-mid)<11.642)return origin
    if(x>444.71&&x<449.31&&abs(z-mid)<2.62)return origin-(x-444.71)*.139
    if(x>111.9&&x<118.11&&abs(z+62.1)<6.26&&(!Number.isFinite(eye)||eye>59.11)&&((x-117.816)/5.802)**2+((z+62.09)/6.04)**2<.928)return overlookHeight(z)
    if(x<-.05||x>152.411||z< -138||z> -14)return null
    for(let i=0;i<paths.length;i++){
       const [p,q]=paths[i],d=x-p.x,f=z-p.z
       if(abs(d)>9||abs(f)>9)continue
       const dx=q.x-p.x,dz=q.z-p.z,j=(d*dx+f*dz)/(dx*dx+dz*dz)
       if(j<-.14||j>1.14)continue
       const t=max(0,min(1,j)),y=p.H+t*(q.H-p.H)
       if(hypot(d-dx*t,f-dz*t)<p.w+t*(q.w-p.w)-.219&&(!Number.isFinite(eye)||eye>y+.961))return y
    }
    return null
 }
 const labels=['GWB MARKET  |  MERCADO','GEORGE WASHINGTON BRIDGE','BUS STATION','New Jersey • New York','GWB BUS STATION','GWB Pharmacy','Marshalls','GAP','OLD NAVY','PNC BANK','In Beauty Supply','citi','Fine Fare','Broadway','W 178 Street','Tickets','Bus Departures','Main Lobby','Upper Level','To Fort Washington Av','Exit','Buses','NJ SERVICE','F O R T   L E E','NORTHWALK','George Washington Bridge','Keep right','To New Jersey','LOWER LEVEL','UPPER LEVEL','GWB','95','INTERSTATE','West','GW BRIDGE','NJ TURNPIKE','ONLY','Bus Terminal','Bridge Plaza','PORT AUTHORITY','ENTRANCE','WEST 178 ST','TO BUSES','New York','Newark','Route 4','Express','PARKING','LOCAL','Market','West 179 Street','Bus Gates','Broadway Market','Tickets & Information']
 for(let n=1;n<=10;n++)labels.push(String(n))
 function materials(k){
    if(cache.has(k.shared))return cache.get(k.shared)
    const T=k.T,r=k.rng(1931),widths=[]
    const print=k.tex(2048,512,c=>{
       c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
       for(let i=0;i<labels.length;i++){
          c.font=i===6?'italic bold 46px Georgia':i===7?'44px Georgia':i===24?'42px Arial':'bold 41px Arial'
          const w=min(252,ceil(c.measureText(labels[i]).width)+5)
          c.fillText(labels[i],128+256*(i%8),32+64*floor(i/8),w-4)
          widths.push(w)
       }
    })
    const aggregate=k.tex(256,256,c=>{
       c.fillStyle='#f6f5ef';c.fillRect(0,0,256,256)
       for(let i=0;i<5001;i++){
          c.fillStyle=['#695d4b32','#897b671e','#765f4b27','#fffffff4'][r()*4|0]
          c.fillRect(r()*256,r()*256,.6+2.49*r(),.71+2.017*r())
       }
       for(let i=0;i<85;i++){
          c.fillStyle='#24252509';c.fillRect(r()*256,0,1+r()*3,256)
       }
    })
    aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping
    const facade=k.tex(512,256,c=>{
       const g=c.createLinearGradient(0,0,0,256)
       g.addColorStop(0,'#83a7b8');g.addColorStop(.34,'#647f90');g.addColorStop(.67,'#515254');g.addColorStop(1,'#383c42')
       c.fillStyle=g;c.fillRect(0,0,512,256)
       for(let j=0;j<8;j++){
          const h=49+130*r(),x=j*64
          c.fillStyle=j%2?'#53484799':'#473a3a88';c.fillRect(x,h,66,256-h)
          for(let l=0;l<5;l++)for(let i=0;i<3;i++){
             c.fillStyle=r()>.64?'#9d8a735c':'#2421239f'
             c.fillRect(x+6+i*18,h+7+l*32,11,19)
          }
          c.fillStyle='#fffde5';c.fillRect(x+2,53+r()*5,49,3)
          c.fillStyle='#f1daaf8e';c.fillRect(x+6,73+r()*6,32,2)
          for(let i=0;i<6;i++){
             c.fillStyle=r()>.25?'#ccc1a33a':'#cb815635'
             c.fillRect(x+5+9*i,147+39*r(),3+5*r(),21+42*r())
          }
          c.fillStyle='#f5f4fc6f';c.fillRect(x+1,0,2,256)
       }
    })
    facade.wrapS=T.RepeatWrapping
    // Filter narrow rods analytically so a single pixel carries the
    // appropriate mean opacity as they recede around the curve.
    const weave=new T.ShaderMaterial({
       transparent:true,depthWrite:false,side:T.DoubleSide,
       vertexShader:`varying vec2 railCell;
       #include <common>
       #include <logdepthbuf_pars_vertex>
       void main(){
          railCell=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          #include <logdepthbuf_vertex>
       }`,
       fragmentShader:`varying vec2 railCell;
       #include <common>
       #include <logdepthbuf_pars_fragment>
       void main(){
          #include <logdepthbuf_fragment>
          float width=clamp(fwidth(railCell.x),.019,1.);
          float gap=abs(fract(railCell.x)-.5);
          float coverage=(1.-smoothstep(.041-width*.54,.041+width*.54,gap))*min(1.,.113/width);
          float fw=clamp(fwidth(railCell.y),.02,1.);
          float crossing=(1.-smoothstep(.023-fw*.5,.023+fw*.5,abs(fract(railCell.y)-.5)))*min(1.,.062/fw);
          float alpha=mix(coverage,.075,smoothstep(.51,1.,width));
          gl_FragColor=vec4(.039,.047,.051,.91*(alpha+(1.-alpha)*mix(crossing,.043,smoothstep(.49,1.,fw))));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
    })
    weave.userData.noShadow=true
    const leaves=k.tex(256,256,c=>{
       for(let j=0;j<849;j++){
          const t=pi*2*r(),u=112*Math.sqrt(r())
          c.fillStyle=['#30492a','#4d7034','#729348','#506837','#587534','#92a653'][r()*6|0]
          c.beginPath();c.ellipse(128+u*cos(t),128+u*sin(t),6.45+r()*3,2.44+3.1*r(),pi*r(),0,2*pi);c.fill()
       }
    })
    const foliage=new T.MeshStandardMaterial({map:leaves,alphaTest:.38,vertexColors:true,side:T.DoubleSide})
    const out={widths,foliage,weave,print:new T.MeshBasicMaterial({vertexColors:true,map:print,alphaTest:.356,side:T.DoubleSide}),
       metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.363,metalness:.238,side:T.DoubleSide}),
       structural:new T.MeshStandardMaterial({vertexColors:true,roughness:.89,map:aggregate,side:T.DoubleSide}),
       pane:new T.MeshStandardMaterial({map:facade,roughness:.14,metalness:.31,emissive:0xccdbed,emissiveMap:facade,emissiveIntensity:.286,side:T.DoubleSide}),
       clear:new T.MeshStandardMaterial({color:0x8aaebd,transparent:true,opacity:.329,roughness:.163,side:T.DoubleSide,depthWrite:false}),
       light:new T.MeshBasicMaterial({color:0xfff4d9,toneMapped:false})}
    out.print.userData.noShadow=out.light.userData.noShadow=true
    cache.set(k.shared,out);return out
 }
 function build(k,b,lod=0){
    const {box:B,rod:R,plane:F,group:G,T}=k,near=lod===0,far=lod===2,m=far?{}:materials(k),rng=k.rng(17819)
    if(!g)init(k,b)
    const face=new T.PlaneGeometry(),tint=new T.Color()
    face.setIndex([0,1,2,0,2,3]);face.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
    function quad(a,d,c,b,col,mat,uv){
       const A=face.attributes
       for(let i=0;i<4;i++){
          tint.set(Array.isArray(col)?col[i]:col)
          A.position.setXYZ(i,...[a,d,c,b][i]);A.color.setXYZ(i,tint.r,tint.g,tint.b)
       }
       A.uv.array.set(uv||[0,0,1,0,1,1,0,1]);face.computeVertexNormals()
       k.add(face,mat||col)
    }
    const tile=(x,y,z,w,h,c,M,u=0,v=0,U=1,V=1)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,M,[u,v,U,v,U,V,u,V])
    function sign(name,x,y,z,w,h,c=white){
       if(far)return
       let i=labels.indexOf(String(name));if(i<0)return
       let d=m.widths[i]/4096,u=(i%8+.5)/8,v=1-(floor(i/8)+.5)/8
       tile(x,y,z,min(w,h*m.widths[i]/48),h,c,m.print,u-d,v-.055,u+d,v+.055)
    }
    const front=(x,z,u,v,y,f)=>G((x+u)/2,y,(z+v)/2,atan2(z-v,u-x),()=>f(hypot(x-u,z-v)))
    const beam=(a,d,w,l,c)=>{
       const [x,y,z]=a,[u,v,t]=d,dx=u-x,dy=v-y,dz=t-z
       B((x+u)*.5,(y+v)*.5,(z+t)*.5,hypot(dx,dy,dz),w,l,c,atan2(-dz,dx),0,atan2(dy,hypot(dx,dz)))
    }
    function glassWall(x,y,z,w,h,n){
       if(far)return
       tile(x,y,z,w,h,white,m.pane,0,0,w/18,1)
       if(!near)return
       for(let i=0;i<=n;i++)B(x+w*(i/n-.5),y,z+.054,.067,h,.166,dark)
       for(let i of both)B(x,y+i*(h*.5-.109),z+.077,w,.188,.189,iron)
       B(x,y+.639,z+.054,w,.074,.151,rail)
    }
    function surface(p,q,left,right,a,b,c,d,col,M=m.structural,scale=1){
       const A=p.at(left,a),L=p.at(right,a),U=q.at(d,b),V=q.at(c,b)
       let W=abs(left-right)*scale,H=hypot(p.x-q.x,p.z-q.z)*scale
       quad(A,L,U,V,col,M,[0,0,W,0,W,H,0,H])
    }
    const poly=(p,q,w,h,y,c,M=m.structural,scale=.294)=>surface(p,q,-w,w,y,y,-h,h,c,M,scale)
    const trim=(p,q,u,v,d,D,c,M=m.structural)=>quad(p.at(u,d),q.at(v,d),q.at(v,D),p.at(u,D),c,M)
    function northwalk(){
       if(far)return
       // The sampled centerline drives deck geometry and collision alike.
       for(let [i,[p,q]] of paths.entries()){
          poly(p,q,p.w,q.w,0,0x938e85)
          poly(q,p,q.w,p.w,-.423,shade)
          if(near){
             if(i%2===0||p.x<65)surface(p,q,-.051,.051,.011,.011,-.051,.051,0xeebc36,m.metal)
             const drain=p.w-.493
             if(i%5===1){
                G(...p.at(drain,.022),p.t,()=>{
                   F(0,0,0,.74,.263,dark,0,-half)
                   for(let l=-4;l<=4;l++)B(l*.078,.007,0,.026,.01,.259,steel)
                })
             }
             if(i%3===0)beam(p.at(-p.w+.136,.006),p.at(p.w-.136,.006),.009,.025,shade)
             if(i%6===4){
                for(let j of both){
                   const [x,y,z]=p.at(j*1.038,.022)
                   G(x,y,z,p.t+(j<0?pi:0),()=>{
                      F(0,0,0,1.161,.134,pale,0,-half)
                      for(let l of both)B(.413,.007,.164*l,.493,.011,.136,pale,l*.744)
                   })
                }
             }
          }
          for(let j of both){
             let u=p.w*j,v=q.w*j
             if(j===-1&&p.x>114&&p.z> -66&&p.z< -56)continue
             trim(p,q,u,v,-.442,.562,stone)
             if(!near)continue
             trim(p,q,u-.135*j,v-.135*j,.004,.561,shade)
             surface(p,q,u-.145*j,u,.57,.57,v-.145*j,v,cream)
             if(p.x>gate)continue
             trim(p,q,u-.082*j,v-.082*j,.641,.887,grass,m.metal)
             // The North Walk safety mesh curls in toward the path above
             // the handrail. Keep UV pitch constant around the bends.
             for(let a of [.921,1.739])trim(p,q,u,v,a,a+.045,steel,m.metal)
             beam(p.at(u,.495),p.at(u,1.769),.067,.082,dark)
             const pitch=5.48*hypot(p.x-q.x,p.z-q.z)
             quad(p.at(u,.943),q.at(v,.943),q.at(v,1.769),p.at(u,1.769),iron,m.weave,[0,0,pitch,0,pitch,6,0,6])
             let a=u,b=v,H=1.769
             for(let [off,h] of [[.084,2.342],[.351,2.849],[.682,3.131]]){
                const A=u-j*off,D=v-j*off
                beam(p.at(a,H),p.at(A,h),.061,.065,steel)
                quad(p.at(a,H),q.at(b,H),q.at(D,h),p.at(A,h),iron,m.weave,[0,H*6,pitch,H*6,pitch,h*6,0,h*6])
                if(h>2.8)trim(p,q,A,D,h,h+.049,rail,m.metal)
                H=h;a=A;b=D
             }
             if(i%3===0)B(...p.at(u-j*.135,.754),.177,.173,.086,shade,p.t)
             if(i%9===0&&j===1){
                B(...p.at(u-.421,2.709),.247,.133,.212,steel,p.t)
                B(...p.at(u-.421,2.626),.207,.042,.177,m.light,p.t)
             }
          }
          if(i%5===3){
             const base=g(p.x,p.z)
             if(p.H-base>1.12){
                B(p.x,(base+p.H)/2-.395,p.z,1.153,p.H-base+.112,1.115,shade,p.t)
                B(p.x,p.H-.622,p.z,1.349,.554,p.w*1.856,stone,p.t)
             }
          }
       }
       // Overlook on the inside of the long curve.
       for(let i=0;i<16;i++){
          const p=(i,h)=>{const z=-62.1+6.03*cos(i*pi/16);return [117.815-5.8*sin(i*pi/16),overlookHeight(z)+h-.009,z]}
          const a=p(i,0),d=p(i+1,0)
          quad(a,d,[118.368,overlookHeight(d[2])-.044,d[2]],[118.368,overlookHeight(a[2])-.044,a[2]],0x938e85,m.structural)
          quad(a,d,p(i+1,-.516),p(i,-.516),shade,m.structural)
          beam(p(i,.986),p(i+1,.986),.074,.073,steel)
          beam(a,p(i,.984),.073,.074,iron)
          if(near)for(let j=0;j<3;j++)beam(p(i,.134+j*.235),p(i+1,.134+j*.235),.033,.033,dark)
       }
       const H=way.at(-2)[2]
       G(gate,H,gateZ,half,()=>{
          B(0,3.192,0,4.496,.317,.266,iron)
          sign('NORTHWALK',.018,3.291,.151,3.34,.649,dark)
          sign('NORTHWALK',0,3.312,.178,3.34,.649,rail)
          for(let i of both){
             B(i*2.079,1.541,0,.169,3.217,.192,iron)
             B(i*2.079,3.216,0,.233,.249,.237,iron)
             if(!near)continue
             // Both gate leaves folded back to the inside of the sidewalls.
             G(i*1.916,-.021,-.801,-i*.061,()=>{
                for(let j of [0,1,2])B(0,.194+j*1.357,0,.094,j===1?.213:.071,1.832,iron)
                for(let j=0;j<14;j++)B(0,1.581,.821-j*.127,.041,2.813,.043,iron)
                for(let j of both)B(0,1.553,.876*j,.082,2.942,.073,iron)
             })
             for(let j of [0,1,2])B(i*2.094,.376+j*1.081,.081,.153,.109,.091,steel)
          }
          if(near){
             B(-1.667,1.243,-3.977,.284,.549,.228,amber)
             B(-1.654,1.249,-3.849,.134,.306,.04,dark)
             B(2.222,1.617,.177,.053,3.203,.063,steel)
             B(2.211,2.235,.236,.773,.883,.091,blue)
             sign('Keep right',2.211,2.392,.295,.716,.153)
             sign('To New Jersey',2.211,2.09,.295,.689,.131)
          }
       })
       for(let j of both){
          for(let i=0;i<5;i++){
             let x=147+i*2,z=gateZ+4.624*j
             R(x,g(x,z)-.147,z,x,g(x,z)+1.213,z,.092,steel,8)
          }
       }
    }
    function roadway(list,w,c=road,lines=0,rails=true){
       let P
       for(let i=0;i<list.length;i++){
          const [x,z,H]=list[i],a=list[max(0,i-1)],b=list[min(i+1,list.length-1)]
          const t=atan2(a[1]-b[1],b[0]-a[0]),C=cos(t),S=sin(t)
          const Q={x,z,H,t,at:(u,y,l=0)=>[x+u*S+l*C,H+y,z+u*C-l*S]}
          if(P){
             poly(P,Q,w,w,0,c,m.structural,.184)
             if(!far){
                poly(Q,P,w,w,-.983,dark,m.structural,.244)
                for(let l of both){
                   let v=l*w
                   trim(P,Q,v,v,-.98,rails?.875:.056,stone)
                   if(rails){
                      trim(P,Q,v-.277*l,v-.277*l,.031,.864,shade)
                      surface(P,Q,v-.289*l,v,.876,.876,v-.289*l,v,cream)
                      if(near){
                         let j=v-.635*l
                         surface(P,Q,j-.068,j+.068,.042,.042,j-.068,j+.068,l<0?amber:pale,m.metal)
                      }
                   }
                }
                if(near){
                   const L=hypot(P.x-Q.x,P.z-Q.z),N=ceil(L/12)
                   for(let j=1;j<lines;j++){
                      const u=(j/lines-.5)*2*w
                      for(let i=0;i<N;i++){
                         const p=(t,v)=>P.at(v,.048).map((x,k)=>x+t*(Q.at(v,.048)[k]-x))
                         let t=(i+.373)/N,v=t+min(.412/N,3/L)
                         quad(p(t,u),p(v,u),p(v,u+.144),p(t,u+.144),white,m.metal)
                      }
                   }
                }
             }
          }
          if(!far&&i>0&&i<list.length-1&&!(x>448&&x<477)){
             let y=g(x,z)
             if(H-y>1.21){
                B(x,(y+H)/2-.692,z,1.442,H-y+.284,min(w*1.08,4.31),shade,t)
                B(x,H-1.143,z,2.457,.795,w*1.663,stone,t)
             }
          }
          P=Q
       }
    }
    function verge(){
       if(far)return
       for(const [x,z,h] of [[140,-132,9.821],[135,-144,13.656],[130,-97,10.843],[63,-89,10.34],[88,-63,9.341],[82,-71,6.848],[105,-61,7.231],[103,-54,8.126],[114,-96,7.665],[73,-60,7.812],[114,-40,6.121]]){
          const y=g(x,z)
          R(x,y-.362,z,x,y+h*.651,z,.156,0x56483b,6)
          for(let i=0;i<5;i++){
             const a=i*2.414,t=i===4?0:h*(.118+.089*rng()),u=x+t*sin(a),v=z+t*cos(a),Y=y+h*(i===4?.876:.559+.223*rng())
             if(near)R(x,y+.372*h,z,u,Y,v,.071,0x57483c,6)
             for(let j=0;j<(near?8:3);j++)G(u+h*.231*(rng()-.5),Y+h*.151*(rng()-.5),v+h*.224*(rng()-.5),rng()*pi,()=>{
                const w=h*(.258+.185*rng())
                tile(0,0,0,w,w,rng()>.45?0xadc980:0xe8df93,m.foliage)
                if(near)quad([-w*.4,0,-w*.4],[-w*.4,0,w*.4],[w*.4,0,w*.4],[w*.4,0,-w*.4],0xb1cc83,m.foliage)
             })
          }
       }
    }
    function approach(){
       const lanes=[[0,0,51.8],[21,-.522,52.681],[45,-1.36,53.57],[67,-1.851,54.389],[89,-1.805,55.271],[114,-1.804,56.117],[143,-2.03,56.917],[171,-2.3,57.718],[200,-2.43,58.126],[244,-2.67,58.71],[302,-2.71,59.451]]
       roadway(lanes,15.233,road,8)
       if(far)return
       for(let i=1;i<lanes.length;i++){
          let [x,z,y]=lanes[i-1],[X,Z,Y]=lanes[i]
          beam([x,y+.461,z],[X,Y+.461,Z],.921,.589,stone)
          if(near)for(let j of both){
             const l=z+j*15.132
             B(x,y+4.154,l,.169,8.723,.169,steel)
             beam([x,y+8.116,l],[x,y+8.716,l-j*3.412],.142,.138,steel)
             B(x,y+8.702,l-j*3.224,.554,.227,1.343,iron)
             B(x,y+8.561,l-j*3.226,.521,.053,1.241,m.light)
          }
       }
       roadway([[61,-21.049,52.231],[88,-22.317,53.084],[113,-26.17,54.144],[135,-30.597,55.747],[167,-34.36,56.916],[218,-35.414,59.174],[268,-35.548,60.23],[313,-35.32,61.079]],3.221,road,1)
       roadway([[80,19.66,53.023],[108,21.689,54.129],[131,25.513,55.119],[162,27.416,56.48],[204,24.473,57.996],[255,23.445,58.737],[307,22.383,60.63]],3.421,road,1)
       // Twin elevated terminal ramps pass above Fort Washington Avenue.
       for(let i of both){
          let t=mid+i*16.538
          roadway([[129,t*.78,56.862],[163,t*.93,59.653],[198,t,62.28],[247,t,65.362],[281,t,67.657],[309,t,69.41],[336.71,t,deck]],3.726,0x68696a,1)
       }
       for(let [x,z,y] of [[36,-1.227,53.238],[112,-1.814,56.027]]){
          G(x,y,z,half,()=>{
             for(let i of both)B(15.112*i,4.46,0,.206,9.092,.204,steel)
             for(let i of both)B(0,8.414+i*.724,0,30.624,.179,.194,steel)
             const m=x<50
             for(let j of both){
                const u=j*7.36
                B(u,8.273,.176,9.526,2.96,.172,green)
                for(let i of both)B(u,8.278+i*1.389,.276,9.328,.053,.017,pale)
                sign(j<0?'UPPER LEVEL':'LOWER LEVEL',u,8.84,.289,8.814,.717)
                sign(j<0?m?'NJ TURNPIKE':'GW BRIDGE':'To New Jersey',u,7.789,.294,8.211,.647)
             }
          })
       }
    }
    function coach(x,z,t,c,shade=navy){
       G(x,deck,z,t,()=>{
          B(0,1.855,0,12.652,2.903,2.501,c)
          B(0,3.39,0,8.468,.264,2.064,0xc4cacf)
          for(let j of both){
             F(0,2.366,1.257*j,12.671,1.344,iron,j<0?pi:0)
             if(near){
                G(0,0,1.272*j,j<0?pi:0,()=>{
                   for(let n=0;n<10;n++)F((n-4.5)*1.24,2.366,.015,1.136,1.152,n%4?glass:0x526170)
                   F(0,1.544,.026,12.512,.157,shade)
                   F(0,1.379,.028,12.512,.087,0xd27448)
                   sign('NJ SERVICE',.513,.844,.036,3.457,.353,iron)
                   for(let t of [-4.23,3.181,4.327]){
                      const x=t*j
                      for(let i of [0,1]){
                         const tire=new T.CylinderGeometry(i?.319:.55,i?.319:.55,.165,10)
                         k.add(tire,i?rail:iron,new T.Matrix4().makeRotationX(half).setPosition(x,.55,.012+i*.072));tire.dispose()
                      }
                   }
                })
                G(6.339*j,0,0,j*half,()=>{
                   F(0,2.141,.02,2.438,1.922,iron)
                   F(0,1.966,.031,2.349,1.345,glass)
                   sign('F O R T   L E E',0,2.867,.047,2.241,.218,amber)
                   for(let i of both)F(.867*i,.829,.029,.633,.223,j<0?pale:red)
                })
             }
          }
       })
    }
    function terminalRoof(){
       // Seven centre frames and six intervening reverse folds on
       // each side. Each triangular panel subdivides on a 6 x 6 lattice.
       const Y=deck+6.941
       for(let s of both){
          const E=mid+s*28.216
          for(let j=0;j<13;j++){
             const x=318.206+width*j,rev=j%2!==0
             const pt=(i,t)=>[x+width*(1-t)*i,Y+(rev?2.818*(1-t):3.967*t),rev?E+(mid-E)*t:mid+(E-mid)*t]
             const a=pt(-1,0),d=pt(1,0),v=pt(0,1)
             quad(a,d,v,v,j%2?0x77766f:0x656667,m.structural,[0,0,5,0,2.5,7,2.5,7])
             if(far)continue
             if(!rev)for(let f of [a,d])beam(f,v,.433,.487,cream)
             else for(let f of [a,d]){
                const u=[f[0],f[1]+1.149,f[2]]
                quad(f,u,v,v,dark,m.metal)
                if(near)for(let n=1;n<=5;n++){
                   const p=t=>u.map((a,j)=>a+(v[j]-a)*t)
                   let P=p(n/6),Q=[P[0],P[1]-1.149*(1-n/6),P[2]]
                   beam(P,Q,.114,.102,steel)
                }
             }
             beam(a,d,.512,.638,stone)
             if(!rev){
                beam([x,deck,mid],[x,Y,mid],1.154,1.079,stone)
                beam([x,deck+3.419,mid],[x,Y,mid+8*s],.793,.736,stone)
                beam([x,deck+.011,E],[x,Y+.134,E],.561,.699,stone)
                if(near){
                   for(let h=0;h<8;h++)beam([x-5.49+.407*h,Y+.239+h*.397,E],[x+5.49-.407*h,Y+.239+h*.397,E],.136,.215,rail)
                   beam([x-6.631,Y,E],[x,Y+3.988,E],.453,.572,cream)
                   beam([x+6.631,Y,E],[x,Y+3.988,E],.453,.572,cream)
                   for(let j of both){
                      beam([x+j*4.127,Y,E],[x+j*2.108,Y+2.689,E],.16,.132,dark)
                      beam([x+j*2.108,Y+2.689,E],[x,Y,E],.16,.132,dark)
                   }
                }
             }
             if(!near)continue
             for(let i=1;i<6;i++){
                let t=i/6
                beam(pt(-1,t),pt(1,t),.172,.184,0x484a4b)
                for(let l of both)beam(pt(l*(t*2-1),0),pt(l,t),.118,.154,0x696865)
             }
             const u=pt(0,.381)
             B(u[0],u[1]-.433,u[2],1.812,.098,.226,m.light)
          }
          if(!far){
             B(378.358,Y-.32,E,122.429,.649,.619,cream)
             for(let j=0;j<6;j++){
                const x=318.206+2*width*j
                for(let l of both)beam([x+width,deck,E],[x+width+l*width,Y,E],.599,.817,stone)
             }
          }
       }
       B(378.54,Y,mid,141.018,.993,3.241,stone)
    }
    function bay(x,y,z,w,h,name,c,doors){
       tile(x,y,z,w,h,0xc0bfba,m.structural,0,0,w/3,h/3)
       glassWall(x,y,z+.035,w-.312,h-.26,max(1,round(w/1.628)))
       if(!near)return
       if(doors){
          for(let i of both){
             const D=x+i*.538
             B(D,y-h/2+1.379,z+.112,1.064,2.682,.149,c)
             tile(D,y-h/2+1.488,z+.209,.921,2.243,white,m.pane)
             B(D-i*.369,y-h/2+1.185,z+.239,.047,.716,.068,pale)
          }
       }
       if(!name)return
       B(x,y+.456,z+.167,w-.221,.816,.192,c)
       sign(name,x,y+.491,z+.282,w-.637,.535,pale)
    }
    function commercial(){
       const west=336.751,east=439.167
       for(let i of both){
          const z=i<0?-31.157:24.135
          G((east+west)*.5,0,z,i<0?pi:0,()=>{
             const W=east-west,N=11,d=W/N,H=deck-5.824
             const names=i>0?['','GWB Pharmacy','','','citi','','','PNC BANK','','','GAP']:['','Fine Fare','','','In Beauty Supply','','','GWB Pharmacy','','','']
             for(let j=0;j<N;j++){
                const x=(j+.5-N*.5)*d
                let lo=g((east+west)/2+x*i,z)
                B(x,(lo+H)/2-.648,-.592,d+.036,H-lo+1.415,1.063,shade)
                bay(x,(lo+H)/2,.02,d-.387,H-lo,names[j],j%2?iron:navy,j%3===1)
                if(near)B(x-d*.5,(lo+H)*.5-.45,.096,.62,H-lo+1.232,.807,stone)
             }
             B(0,H+.219,0,W+.365,.561,.96,stone)
             glassWall(0,(H+deck)*.5,.032,W,5.098,44)
             for(let j=-5;j<=5;j++){
                const u=j*d
                for(let s of both)beam([u,H+.116,.537],[u+s*d/2,deck-.235,.537],.553,.574,stone)
             }
          })
       }
       G(west,0,mid,-half,()=>{
          B(0,64.349,-.522,55.716,9.831,.985,shade)
          if(!far){
             for(let j=-3;j<=3;j++)bay(j*7.916,63.289,.07,7.539,6.275,abs(j)===1?'GWB BUS STATION':'',navy,j===0||abs(j)===3)
             glassWall(0,67.904,.023,55.467,2.221,30)
             sign('GEORGE WASHINGTON BRIDGE',0,67.959,.163,17.558,.813)
          }
       })
       B(383.051,64.231,mid,5.684,11.438,55.385,shade)
       B(429.846,64.157,mid,3.941,11.928,55.51,shade)
    }
    function lobby(){
       G(444.052,origin,mid,half,()=>{
          const top=deck-origin-.997
          B(0,-.551,-5.841,23.358,1.119,12.971,0xc1bdb4)
          quad([-2.62,.011,.641],[2.62,.011,.641],[2.62,-.626,5.263],[-2.62,-.626,5.263],0xc5baac,m.structural)
          for(let l of both){
             const u=2.62*l
             quad([u,.01,.642],[u,-.63,5.264],[u,-.86,5.264],[u,-.86,.642],shade,m.structural)
             beam([u,.056,.663],[u,-.563,5.261],.123,.118,cream)
             for(let t of [0,.5,1])B(u,.421-.635*t,.717+t*4.434,.049,.971,.051,steel)
             beam([u,.913,.66],[u,.286,5.266],.051,.064,rail)
          }
          B(0,top-.18,-5.86,23.417,.389,12.734,shade)
          B(0,top*.5,-12.07,23.171,top,.641,iron)
          glassWall(0,top*.451,-11.703,22.536,top*.906,10)
          B(0,top*.5-.216,.068,23.121,.885,.362,iron)
          for(let t of both){
             glassWall(t*7.49,top*.241,.061,8.216,top*.472,5)
             G(t*11.636,0,-6.279,t*half,()=>glassWall(0,top*.478,.027,12.674,top*.993,7))
             B(t*3.202,2.263,.051,.106,4.516,.223,steel)
          }
          glassWall(0,top*.76,.062,22.918,top*.462,16)
          if(!near)return
          sign('GWB BUS STATION',0,top*.5-.221,.261,10.762,.823)
          B(0,top-.778,.219,23.182,1.364,.577,navy)
          sign('GEORGE WASHINGTON BRIDGE',0,top-.792,.527,21.791,1.199)
          for(let t of both){
             tile(t*2.47,1.609,.113,1.337,2.916,glass,m.clear)
             B(t*1.824,1.647,.121,.058,3.133,.075,iron)
             B(t*2.495,1.283,.155,1.317,.067,.143,steel)
             B(t*2.331,3.91,.114,1.77,.789,.148,blue)
             sign('ENTRANCE',t*2.331,3.916,.204,1.557,.206)
             B(t*6.628,top*.5,-6.521,1.115,top,1.234,stone)
             for(let j of both){
                beam([t*6.628,top*.612,-6.521],[t*6.628+3.431*j,top-.112,-6.521],.851,1.117,cream)
                beam([t*6.628,top*.612,-6.521],[t*6.628,top-.147,-6.521+3.531*j],.851,1.117,stone)
             }
             B(t*4.47,1.207,-4.075,.78,2.411,.816,navy)
             F(t*4.47,1.514,-3.661,.568,.604,sky)
             B(t*4.47,1.063,-3.576,.604,.077,.287,steel)
             sign('Tickets',t*4.47,2.133,-3.654,.644,.224)
             B(t*9.297,.409,-7.039,.738,.776,4.121,shade)
             B(t*9.297,.862,-7.039,.773,.131,4.245,bronze)
             for(let j=0;j<6;j++){
                const X=4.37*t
                B(X,top-.447,-.862-2*j,6.817,.061,.071,m.light)
             }
             R(t*2.31,top-.332,-5.666,t*2.31,3.519,-5.666,.031,steel,4)
          }
          B(0,3.239,-5.664,5.7,.85,.155,navy)
          sign('Bus Departures',0,3.288,-5.562,4.631,.439)
          B(0,2.344,-11.453,11.57,2.741,.211,0x19222c)
          sign('Bus Gates',0,3.328,-11.321,4.706,.449,amber)
          for(let t of both)for(let j=0;j<4;j++){
             const y=2.738-j*.419,x=t*2.887
             sign(j+1+(t>0?4:0),x-2.212,y,-11.333,.576,.309)
             sign((t<0?['F O R T   L E E','Newark','Express','Route 4']:['Route 4','Express','Newark','F O R T   L E E'])[j],x,y,-11.326,2.918,.329)
             F(x+1.939,y,-11.326,.469,.118,j%2?grass:amber)
             F(x,y-.196,-11.331,5.429,.014,steel)
          }
          for(let i of both){
             B(i*4.777,.455,-11.331,.136,.943,.137,iron)
             B(i*4.777,.094,-11.338,1.015,.169,.377,iron)
             F(i*4.47,1.518,-3.639,.519,.497,navy)
             sign('NJ SERVICE',4.47*i,1.655,-3.632,.465,.099)
             for(let j=-1;j<=1;j++)F(4.47*i+j*.146,1.425,-3.631,.107,.081,j===-1?amber:sky)
             B(i*4.47,.776,-3.639,.527,.103,.071,iron)
             F(i*4.47,.783,-3.594,.419,.036,green)
             for(let j=0;j<6;j++){
                let x=i*(1.719+j*.763)
                B(x,top-.402,-8.214,.121,.054,5.291,bronze)
             }
          }
          for(let j=-7;j<=7;j++)F(j*1.449,.016,-5.857,.017,12.837,shade,0,-half)
          for(let j=-8;j<=0;j++)F(0,.018,j*1.449,23.086,.019,shade,0,-half)
       })
       for(let t of both)front(444.052,mid+t*11.429,438.671,mid+t*27.646,0,w=>{
          const lo=g(440,mid+t*21.716),H=deck-lo-.795
          G(0,0,0,t>0?pi:0,()=>{
             B(0,lo+H/2-1.01,-.451,w,H+2.017,.827,shade)
             bay(0,lo+H*.507,.05,w-.423,H-.149,t<0?'Marshalls':'GWB Pharmacy',navy,true)
          })
       })
    }
    function market(){
       // Eastern retail building is rotated on the Wadsworth grid.
       const ring=[[476.353,22.716],[563.53,44.81],[578.332,-13.485],[501.752,-33.211]]
       const X=529,Y=deck-1.211,Z=4
       for(let j=0;j<4;j++){
          const [x,z]=ring[j],[u,v]=ring[(j+1)%4],h=g(x,z),H=g(u,v)
          quad([x,deck,z],[u,deck,v],[X,deck,Z],[X,deck,Z],road,m.structural,[0,0,10,0,5,8,5,8])
          front(x,z,u,v,0,w=>{
             const lo=min(h,H)-1.241
             B(0,(lo+Y)/2,-.405,w,Y-lo,.718,shade)
             B(0,deck-.372,-.079,w,2.024,.372,stone)
             if(far)return
             let n=max(1,round(w/8.327)),dx=w/n
             glassWall(0,Y-2.065,.038,w,3.571,n*5)
             for(let k=0;k<n;k++){
                let X=dx*(k+.5-n*.5),a=g(x+(u-x)*(k+.5)/n,z+(v-z)*(k+.5)/n)
                const name=k%3===1?[['GAP','citi','OLD NAVY','Fine Fare'],['PNC BANK','GAP'],['OLD NAVY','PNC BANK','Fine Fare'],['Marshalls','GWB Pharmacy','GAP']][j][floor(k/3)]:''
                bay(X,(Y-4+a)*.5,.016,dx-.364,Y-4-a,name,k%3?navy:dark,k%3===1)
                B(X-dx*.5,(Y+lo)/2,.123,.581,Y-lo,.568,stone)
                if(near){
                   B(X,deck+.492,.031,dx,.698,.186,steel)
                   F(X,deck+.498,.145,dx-.151,.58,sky)
                   for(let l of both)beam([X,Y-3.984,.258],[X+l*dx*.5,Y,.258],.388,.544,stone)
                }
             }
          })
       }
       G(508.023,deck,4.531,-.249,()=>{
          B(0,3.152,0,41.239,6.288,36.593,stone)
          B(0,6.361,0,41.504,.224,36.718,0x625f5c)
          if(far)return
          for(let j of both){
             B(j*20.612,6.579,0,.263,.573,36.712,cream)
             B(0,6.578,j*18.285,41.526,.573,.28,cream)
             for(let n=0;n<5;n++){
                B(j*17.687,6.927,6.765*n-13.877,2.669,.878,2.988,shade)
                B(j*17.687,7.404,6.765*n-13.877,2.483,.169,2.711,dark)
             }
             G(0,0,j*18.346,j<0?pi:0,()=>glassWall(0,2.813,0,40.674,4.733,21))
          }
       })
       if(far)return
       roadway([[438.662,18.221,deck],[455.353,18.09,deck],[478.782,18.204,deck]],3.273,0x817d78,0)
       roadway([[440.844,-25.977,deck],[464.041,-26.833,deck],[473.987,-26.679,deck],[486.712,-23.85,deck],[504.426,-18.419,deck]],4.856,0x817d78,0)
       for(let s of both){
          let x=s>0?459.121:462.931,z=s>0?21.501:-31.761
          G(x,deck,z,s>0?0:pi,()=>{
             B(0,.928,0,38.642,1.866,.168,sky)
             B(0,-.707,0,38.663,2.051,.313,stone)
             for(let i=-10;i<=10;i++)B(i*1.896,.918,.112,.051,1.816,.081,steel)
             sign('GWB MARKET  |  MERCADO',0,-.739,.19,32.258,1.345,white)
          })
       }
       for(let i=0;i<5;i++)coach(540+4.868*i,8+i*1.117,i*.012+1.304,pale)
    }
    function station(){
       commercial()
       B(380.014,deck-.49,mid,122.948,.966,56.693,stone)
       for(let j of both){
          const z=mid+j*28.182
          B(380,deck+.919,z,121.92,1.849,.204,sky)
          for(let s of both){
             const u=380+61.412*s
             const v=u+s*11.202
             quad([u,deck,z],[v,deck,mid],[u,deck,mid],[u,deck,mid],0x756e67,m.structural)
             beam([u,deck-.493,z],[v,deck-.493,mid],.987,1.168,stone)
             if(!far){
                beam([u,deck+.88,z],[v,deck+.88,mid],1.792,.268,sky)
                beam([u,deck+1.807,z],[v,deck+1.807,mid],.134,.242,rail)
                if(s>0&&near){
                   front(u,z,v,mid,deck,w=>G(0,0,0,j<0?pi:0,()=>{
                      B(0,-.661,.27,w,1.496,.231,shade)
                      sign(j>0?'GWB MARKET  |  MERCADO':'GWB BUS STATION',0,-.699,.412,w*.888,1.206,pale)
                      for(let i=-7;i<=7;i++)B(i*w*.063,.884,.196,.042,1.847,.073,steel)
                   }))
                }
             }
          }
          if(far)continue
          B(380,deck+1.883,z,122.116,.113,.324,rail)
          for(let i=-32;i<=32;i++)B(380+1.897*i,deck+.928,z+j*.137,.051,1.939,.094,steel)
          for(let k=0;k<5;k++)coach(344.376+18.192*k,mid+j*18.92,.523*j,pale)
          if(near)for(let i=0;i<5;i++){
             let x=340+i*19.287,z=mid+j*12.722
             B(x,deck+1.463,z,.694,2.938,.489,steel)
             B(x,deck+2.356,z,.704,.724,.628,amber)
             sign(i+1+(j<0?5:0),x,deck+2.371,z+.326,.512,.538,iron)
          }
       }
       terminalRoof()
       if(far){
          B(392,64.184,mid,109.473,11.136,55.755,glass)
          return
       }
       G(383,deck,mid,0,()=>{
          B(0,5.616,0,99.711,.556,12.993,shade)
          for(let j of both)G(0,0,j*6.373,j<0?pi:0,()=>glassWall(0,2.668,0,99.245,5.243,42))
       })
       lobby()
    }
    G(b.x,0,b.z,b.ry,()=>G(-X,0,0,0,()=>{
       northwalk();approach();station();market();verge()
    }))
    face.dispose()
 }
 window.Landmarks||={}
 window.Landmarks.gwb={lon:-73.9403807446509,lat:40.84922910881925,north:14.652963,w:751,depth:277,h:82,bins,ignoreBins:['1064259'],absoluteY:true,walls,walk,init,build,aisles,block}
})()
