// Grand Army Plaza, immediately outside the southeast corner of Central Park.
// See research/grandArmy.md for the sources and the two survey frames.
;(()=>{
 'use strict'
 const {PI,sin,cos,abs,sqrt,floor,ceil,min,max,hypot,atan2,pow}=Math,tau=2*PI
 const clamp=(t,a=0,b=1)=>min(b,max(a,t)),mix=(a,b,t)=>a+(b-a)*t
 const pair=[-1,1]
 const [X,Z]=CityGeo.project(-73.9736,40.76395),angle=CityGeo.theta-29*CityGeo.radians
 const C=cos(angle),S=sin(angle)
 const world=(u,v)=>[X+C*u+S*v,Z+C*v-S*u]
 const local=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
 const focus=(u,v)=>{
    const [x,z]=world(u,v),[lon,lat]=CityGeo.inverse(x,z)
    return {lon,lat}
 }
 const SX=-6.145,SZ=-104.85,FX=-6.145,FZ=-7.49
 let height=()=>15.4
 const init=k=>{if(k.height)height=k.height}
 const northGrade=(u,v)=>height(...world(SX+u,SZ+v))
 const southGrade=(u,v)=>height(...world(FX+u,FZ+v))
 function schedule(k,label,job){
    let stage=0
    function advance(){
       const run=()=>{if(!job.next().done)advance()}
       Object.defineProperty(run,'name',{value:label+(++stage)})
       k.phases(run)
    }
    advance()
 }
 const ring=(x,z,w,d,a)=>[x+w*sin(a),z+d*cos(a)]
 function facets(k,m,draw){
    const {put,close}=faceList(k,m)
    draw(put);close()
 }
 // Only the scratch page is reusable. Each queued fountain or plinth
 // holds its own page across yields, then emits tightly sized buffers.
 let spareFaces
 function facePage(n){
    return {P:new Float32Array(n*3),U:new Float32Array(n*2),V:new Float32Array(n*3),
       I:n>65535?new Uint32Array(n*1.5):new Uint16Array(n*1.5)}
 }
 function faceList(k,m,graded=false){
    const {T}=k,c=new T.Color()
    let {P,U,I,V}=spareFaces||facePage(256),count=0,index=0,last
    spareFaces=null
    function grow(){
       const n=P.length/3,g=facePage(n===4096||n===6144?n*1.5:n*2)
       g.P.set(P);g.U.set(U);g.V.set(V);g.I.set(I)
       P=g.P;U=g.U;V=g.V;I=g.I
    }
    function write(p){
       const i=count*3,j=count*2
       P[i]=p[0];P[i+1]=p[1];P[i+2]=p[2]
       U[j]=p[3]??p[0];U[j+1]=p[4]??p[2]
       if(graded){
          const light=p[5]??1
          V[i]=c.r*light;V[i+1]=c.g*light;V[i+2]=c.b*light
       }else{V[i]=c.r;V[i+1]=c.g;V[i+2]=c.b}
       count++
    }
    function put(a,b,h,d,tint=0xffffff){
       if(3*(count+4)>P.length)grow()
       if(tint!==last){last=tint;c.setHex(tint)}
       const id=count
       write(a);write(b);write(h)
       I[index++]=id;I[index++]=id+1;I[index++]=id+2
       if(d){write(d);I[index++]=id;I[index++]=id+2;I[index++]=id+3}
    }
    function close(){
       if(P.length<=9216*3&&(!spareFaces||spareFaces.P.length<P.length))spareFaces={P,U,V,I}
       if(!count)return
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.BufferAttribute(P.slice(0,count*3),3))
       g.setAttribute('uv',new T.BufferAttribute(U.slice(0,count*2),2))
       g.setAttribute('color',new T.BufferAttribute(V.slice(0,count*3),3))
       g.setIndex(new T.BufferAttribute(I.slice(0,index),1));g.computeVertexNormals();k.add(g,m)
    }
    return {put,close}
 }
 // Keep one reusable scratch page. Jobs that yield a partially built
 // sculpture retain exclusive arrays until their final emission. Return
 // only the largest ordinary size (at most 432 KiB) between visitors.
 let castPage
 function castBuffer(n){
    return {P:new Float32Array(n*3),col:new Float32Array(n*3),I:n>65535?new Uint32Array(n*6):new Uint16Array(n*6)}
 }
 const sections=[],profiles=[],tones=[]
 // A single indexed cast per stage. Sweeps transport the local section
 // down the centreline to preserve the plane of each feather and fold.
 function foundry(k,quality,bronzed=false,pageSize=0){
    const {T}=k,{Vector3:V,Matrix4:M}=T
    const C=new T.Color(),point=new V(),A=new V(),B=new V()
    let {P,col,I}=castPage||castBuffer(2048),count=0,indices=0
    castPage=null
    function grow(){
       const n=P.length/3
       const next=castBuffer(n===8192?12288:n*2)
       next.P.set(P);next.col.set(col);next.I.set(I)
       P=next.P;col=next.col;I=next.I
    }
    function release(){
       if(P.length<=12288*3&&(!castPage||castPage.P.length<P.length))castPage={P,col,I}
       P=col=I=null
    }
    const frames=[new M()],matrix=new M(),euler=new T.Euler()
    let frame=frames[0],depth=0,lastTint
    const pages=[]
    let lastPage=0
    const fine=quality===2,mid=!quality
    function enter(x,y,z,yaw,pitch,roll){
       const next=frames[++depth]??=new M()
       matrix.makeRotationFromEuler(euler.set(pitch,yaw,roll,'YXZ')).setPosition(x,y,z)
       frame=next.multiplyMatrices(frame,matrix)
    }
    function group(x,y,z,yaw,pitch,roll,fn,scale=1){
       enter(x,y,z,yaw,pitch,roll)
       if(scale!==1)frame.scale(A.set(scale,scale,scale))
       fn()
       frame=frames[--depth]
    }
    // The transform stack belongs to this cast. Keep it across
    // generator boundaries without holding the renderer's own stack.
    function* frameSteps(x,y,z,yaw,pitch,roll,steps){
       enter(x,y,z,yaw,pitch,roll)
       try{yield*steps()}finally{frame=frames[--depth]}
    }
    function add(x,y,z,c,shade=1){
       point.set(x,y,z).applyMatrix4(frame)
       if(3*count===P.length)grow()
       const id=count++,i=3*id
       P[i]=point.x;P[i+1]=point.y;P[i+2]=point.z
       if(c!==lastTint){lastTint=c;C.setHex(c)}
       if(bronzed){
          col[i]=(.171*C.r+.033*C.g)*shade;col[i+1]=.118*C.r*shade;col[i+2]=(.069*C.r+.042*C.g)*shade
       }else{
          col[i]=C.r*shade;col[i+1]=C.g*shade;col[i+2]=C.b*shade
       }
       return id
    }
    // A closed sweep contributes six indices per section vertex,
    // including its two end caps. Open sheets always use fewer.
    function triangle(a,b,c){
       I[indices++]=a;I[indices++]=b;I[indices++]=c
    }
    function connect(a,b,n,wrap){
       const end=wrap?n:n-1
       for(let i=0;i<end;i++){
          const j=(i+1)%n
          triangle(a+i,a+j,b+i);triangle(a+j,b+j,b+i)
       }
    }
    // j increases down the sheet. Optional fractional vertex tones
    // darken recesses where the adjacent fold cuts off reflected light.
    function sheet(cols,rows,sample,c,loop=false){
       const n=loop?cols:cols+1
       let last
       for(let j=0;j<=rows;j++){
          let first=count
          for(let i=0;i<n;i++){
             const [x,y,z,t]=sample(i/cols,j/rows,i,j)
             add(x,y,z,c,t)
          }
          if(j)connect(last,first,n,loop)
          last=first
       }
       if(pageSize)boundary()
    }
    function oval(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,n=fine?10:mid?5:7){
       const m=max(4,floor(n*.71))
       let table=profiles[n]
       if(!table){
          const rows=[],cols=[]
          for(let i=0;i<n;i++){const a=i/n*tau;cols.push([sin(a),cos(a)])}
          for(let j=0;j<=m;j++){
             const t=(j/m-.5)*(PI-.025)
             rows.push([sin(t),cos(t),.925+.087*sin(t)])
          }
          table=profiles[n]={rows,cols}
       }
       enter(x,y,z,ry,rx,rz)
       const {rows,cols}=table
       for(let j=0;j<=m;j++){
          const row=rows[j],first=count
          for(let i=0;i<n;i++){
             const col=cols[i]
             add(w*col[0]*row[1],h*row[0],d*col[1]*row[1],c,row[2])
          }
          if(j)connect(first-n,first,n,true)
       }
       frame=frames[--depth]
       if(pageSize)boundary()
    }
    function curve(path,precision){
       if(precision===1)return path
       const out=[]
       for(let i=1;i<path.length;i++){
          const a=path[max(0,i-2)],b=path[i-1],c=path[i],d=path[min(path.length-1,i+1)]
          for(let j=0;j<precision;j++){
             const t=j/precision
             out.push(b.map((v,l)=>{
                const s=v+.5*t*((c[l]-a[l])+t*((2*a[l]-5*v+4*c[l]-d[l])+t*(3*(v-c[l])+d[l]-a[l])))
                return l<3?s:max(.00022,s)
             }))
          }
       }
       out.push(path.at(-1));return out
    }
    function tube(path,c,n=fine?8:mid?4:6,side=null,precision=1){
       const rows=precision===1?path:curve(path.map(([x,y,z,r,d=r])=>[x,y,z,r,d]),precision)
       const u=side?new V(...side):new V(1,0,0),v=new V(),t=new V()
       const turns=sections[n]??=Array.from({length:n},(_,i)=>[cos(i*tau/n),sin(i*tau/n)])
       let last
       for(let i=0;i<rows.length;i++){
          const [x,y,z,r,d=r]=rows[i],a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)]
          t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
          if(abs(t.dot(u))>.976)u.copy(abs(t.z)<.81?A.set(0,0,1):A.set(0,1,0))
          v.crossVectors(t,u).normalize();u.crossVectors(v,t).normalize()
          const first=count
          const shades=tones[i]??=[]
          while(shades.length<n)shades.push(.944+.068*sin(shades.length*1.323+i*3.071))
          for(let l=0;l<n;l++){
             A.set(x,y,z).addScaledVector(u,r*turns[l][0]).addScaledVector(v,d*turns[l][1])
             add(A.x,A.y,A.z,c,shades[l])
          }
          if(i)connect(last,first,n,true)
          if(!i||i===rows.length-1){
             const center=add(x,y,z,c,.811)
             for(let l=0;l<n;l++){
                const a=first+l,b=first+(l+1)%n
                if(i)triangle(center,a,b)
                else triangle(center,b,a)
             }
          }
          last=first
       }
       if(pageSize)boundary()
    }
    // Tubes and parametric sheets have disjoint vertex ranges. End
    // pages only between these ranges so their normals and the final
    // batched index stream stay identical to an unsliced emission.
    function boundary(){
       if(count-lastPage<pageSize)return
       pages.push([count,indices]);lastPage=count
    }
    function submit(m,a,b,x,y){
       const g=new T.BufferGeometry(),index=x-a>65535?new Uint32Array(y-b):new Uint16Array(y-b)
       g.setAttribute('position',new T.BufferAttribute(P.slice(a*3,x*3),3))
       g.setAttribute('color',new T.BufferAttribute(col.slice(a*3,x*3),3))
       for(let j=b;j<y;j++)index[j-b]=I[j]-a
       g.setIndex(new T.BufferAttribute(index,1));g.computeVertexNormals();k.add(g,m)
    }
    function* emitPages(m){
       if(!pageSize||!pages.length){emit(m);yield;return}
       if(lastPage!==count)pages.push([count,indices])
       let a=0,b=0
       for(const [x,y]of pages){
          submit(m,a,b,x,y);a=x;b=y
          yield
       }
       release()
    }
    function rod(a,b,r,c,n=5){tube([[...a,r],[...b,r]],c,n)}
    function hoop(x,y,z,w,h,r,c,n=fine?14:9,rx=0,ry=0,rz=0){
       group(x,y,z,ry,rx,rz,()=>tube(Array.from({length:n+1},(_,i)=>[w*sin(i*tau/n),h*cos(i*tau/n),0,r]),c,fine?6:4,[0,0,1]))
    }
    function emit(m){
       if(count)submit(m,0,0,count,indices)
       release()
    }
    return {group,frameSteps,oval,sheet,curve,tube,rod,hoop,emit,emitPages,fine,mid}
 }
 const gold=0xd99535,light=0xeab249,rim=0xffca59,brown=0x935122,deep=0x5f3217,
    shade=0xb37427,honey=0xe7a141,dark=0x422615
 // Nearby sculptures can ask for the same grain on consecutive frames.
 // A later request can continue a partial tile, even if the first site
 // is abandoned. Only a complete texture reaches the shared palette.
 const grainJobs=new WeakMap()
 function* palette(k){
    const {T,shared}=k
    if(shared.army)return shared.army
    let tile=grainJobs.get(shared)
    if(!tile){
       tile={data:new Uint8Array(192*192*4),R:k.rng(450723),start:0,users:0}
       grainJobs.set(shared,tile)
    }
    if(k.isStaging?.()&&k.onStageCancel){
       tile.users++
       k.onStageCancel(()=>{
          if(!--tile.users&&grainJobs.get(shared)===tile)grainJobs.delete(shared)
       })
    }
    const {data,R}=tile
    while(tile.start<data.length){
       const end=tile.start+192*24*4
       for(let i=tile.start;i<end;i++)data[i]=R()*256
       tile.start=end
       yield
    }
    if(shared.army)return shared.army
    grainJobs.delete(shared)
    const sand=new T.DataTexture(data,192,192)
    sand.wrapS=sand.wrapT=T.RepeatWrapping;sand.magFilter=T.LinearFilter
    sand.minFilter=T.LinearMipmapLinearFilter;sand.generateMipmaps=true;sand.needsUpdate=true
    function finish(id,roughness,metalness=0){
       const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness,metalness})
       m.customProgramCacheKey=()=> 'GrandArmy'+id
       m.defines={...m.defines,PLAZA_METAL:id,TERRAIN_DEPTH:1}
       m.onBeforeCompile=s=>{
          s.uniforms.grain={value:sand}
          s.vertexShader='varying vec3 vPiece;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPiece=position;')
          s.fragmentShader=`
             varying vec3 vPiece;
             uniform sampler2D grain;
          `+s.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             // Three non-aligned mineral grain scales and a darker
             // seam. A second projection avoids stretched highlights.
             vec2 a=vPiece.xz+vec2(.37,.83)*vPiece.y;
             vec2 b=vec2(vPiece.x-.61*vPiece.z,vPiece.y+.09*vPiece.x+.26*vPiece.z);
             vec4 mica=texture2D(grain,a*1.183);
             vec4 dust=texture2D(grain,b*.638);
             vec4 river=texture2D(grain,a*.023);
             vec4 spot=texture2D(grain,b*.1093);
             float coarse=(river.y+spot.z-1.);
             float chip=(mica.x+dust.y-1.);
             float worn=clamp(.589*river.z+.421*spot.x+.165*chip,0.,1.);
             #if PLAZA_METAL == 0
                float vein=abs(sin(5.*b.y+1.86*river.y+.71*spot.y+.148*chip));
                float streak=1.-smoothstep(.071,.35,vein);
                float depth=.00134*chip+.00118*spot.y+.00232*river.y;
                diffuseColor.rgb*=max(.241,1.+.228*coarse+.526*chip+.341*(dust.w-.5)-.127*streak);
                diffuseColor.rgb+=vec3(.024,.017,.011)*step(.813,spot.w+mica.z*.119);
             #else
                float depth=.000217*chip+.00049*spot.x;
                diffuseColor.rgb*=.97+.162*coarse+.193*chip;
                #if PLAZA_METAL == 2
                   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.049,.133,.117),.623*smoothstep(.534,.882,worn));
                #endif
             #endif
          `).replace('#include <roughnessmap_fragment>',`
             #include <roughnessmap_fragment>
             roughnessFactor=clamp(roughnessFactor+.107*coarse+.061*chip,.177,.954);
          `).replace('#include <normal_fragment_maps>',`
             #include <normal_fragment_maps>
             vec3 ux=dFdx(-vViewPosition),uy=dFdy(-vViewPosition);
             vec3 ax=cross(uy,normal),ay=cross(normal,ux);
             float det=dot(ux,ax);
             if(abs(det)>1.e-9)normal=normalize(normal-(dFdx(depth)*ax+dFdy(depth)*ay)/det);
          `).replace('#include <opaque_fragment>',`
             #if PLAZA_METAL > 0
                vec3 V=normalize(vViewPosition);
                vec3 R=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz;
                float shine=pow(1.-clamp(dot(normal,V),0.,1.),4.);
                float ridge=.21+.154*sin(7.44*R.x+13.52*R.z)+.036*sin(31.9*R.x-34.63*R.z);
                // Rough public bronzes spread the environment lobe
                // over a broad patch of sky, avoiding a hard mirror line.
                float blur=.29*smoothstep(.472,.608,roughness);
                float sky=smoothstep(ridge-.072-blur,ridge+.139+blur,R.y);
                float skyglow=1.-smoothstep(-.11,.82,abs(R.y-.413));
                float floorLight=smoothstep(.275,.943,-R.y);
                vec3 reflection=mix(vec3(.076,.098,.074)+floorLight*vec3(.522,.423,.348),
                   vec3(.366,.557,.817)+skyglow*vec3(1.311,1.317,1.201),sky);
                #if PLAZA_METAL == 1
                   vec3 leaf=vec3(1.,.525,.096)*(.461+.523*diffuseColor.r);
                   outgoingLight*=vec3(.984,.781,.522);
                   outgoingLight+=reflection*leaf*(.48+.387*shine)+vec3(.145,.085,.026)*shine;
                #else
                   outgoingLight+=reflection*(diffuseColor.rgb+.058)*(.347+.319*shine)*(1.-1.206*blur);
                #endif
             #endif
             #include <opaque_fragment>
          `)
       }
       return m
    }
    const gold=finish(1,.288,.679),bronze=finish(2,.413,.52),stone=finish(0,.724)
    const matte=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.813})
    const iron=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.621,metalness:.282})
    const polished=finish(0,.309,.136)
    // The cast and gilded figures share the compiled bronze and
    // gold programs. Only material parameters change with the finish.
    const cast=finish(2,.617,.443)
    return k.shared.army={gold,bronze,stone,matte,iron,sand,polished,cast}
 }
 // Coordinates for the upper figures are relative to the root of the
 // cast, with +z down Fifth Avenue. The figures are fixed bronzes.
 function portrait(F,beard,pinned=false){
    const {fine,mid,oval,tube,rod}=F
    if(mid){oval(0,.011,.011,.17,.215,.174,gold);return}
    const segments=fine?13:10
    tube([[0,-.208,.061,.047,.062],[0,-.185,.054,.092,.104],[0,-.147,.023,.125,.137],
       [0,-.077,.008,.145,.153],[0,-.028,.004,.151,.157],[0,.029,.003,.149,.151],
       [0,.057,.002,.155,.162],[0,.114,-.011,.151,.163],[0,.158,-.023,.138,.156],
       [0,.207,-.026,.092,.122],[0,.231,-.023,.024,.037]],honey,segments,[1,0,0],fine?2:1)
    tube([[0,.068,.138,.028,.018],[0,.026,.149,.019,.026],[0,-.022,.167,.022,.025],
       [0,-.044,.181,.027,.023],[0,-.056,.154,.031,.026]],light,7,[1,0,0])
    for(let s of pair){
       oval(s*.146,-.022,-.014,.026,.054,.037,gold,-.35,0,s*.167,6)
       oval(s*.151,-.022,.012,.013,.03,.015,brown,.272,0,0,5)
       oval(s*.061,.016,.144,.043,.022,.013,brown,-.043,-s*.263,0,6)
       oval(s*.056,.013,.152,.029,.012,.009,light,0,-s*.183,0,6)
       oval(s*.055,.013,.161,.009,.011,.004,deep,0,0,0,5)
       tube([[s*.012,.036,.154,.012],[s*.045,.054,.157,.018],
          [s*.085,.052,.143,.014],[s*.121,.031,.112,.005]],gold,5)
       tube([[s*.022,-.009,.156,.006],[s*.058,-.013,.153,.01],[s*.11,.003,.122,.005]],honey,5)
       oval(s*.027,-.048,.173,.017,.013,.019,gold,0,0,0,5)
       oval(s*.022,-.057,.177,.011,.005,.007,brown,0,0,0,5)
       tube([[s*.002,-.101,.163,.008],[s*.027,-.096,.163,.012],[s*.065,-.107,.142,.004]],gold,5)
       if(beard){
          oval(s*.107,-.122,.087,.039,.085,.068,shade,.289,s*.284,.165,8)
          tube([[s*.006,-.069,.164,.018],[s*.033,-.075,.169,.022],[s*.066,-.091,.155,.016],
             [s*.089,-.122,.129,.006]],shade,6)
          for(let j=0;j<5;j++){
             const x=.024*j
             tube([[s*x,-.137+x*.213,.142-x*.202,.014],[s*x,-.183,.158-x*.711,.018],
                [s*x*.651,-.211+x*.149,.13-x*.529,.006]],j%2?shade:gold,5)
          }
       }
    }
    oval(0,-.112,.157,.057,.006,.013,brown,0,0,0,7)
    oval(0,-.124,.155,.048,.012,.014,light,0,0,0,7)
    oval(0,.066,-.073,.163,.188,.157,shade,0,0,0,10)
    const n=fine?19:11
    for(let i=0;i<n;i++){
       const a=tau*i/n,x=sin(a),z=cos(a)
       const H=.057+.112*z-.026*abs(x)+.02*sin(5*a),c=i%3?[gold,honey][i%2]:shade
       tube([[x*.146,H,z*.174-.011,.017],[x*.153,H+.049,z*.172-.021,.027],
          [x*.127,.211+.016*cos(9*a),z*.126-.067,.032],[x*.054,.249,z*.048-.089,.009]],c,fine?6:4)
       if(!beard&&!pinned&&z<.491){
          const h=.023*sin(3*a),b=.242+.093*sin(6*a)
          tube([[.126*x,H+.011,z*.13-.049,.023],[.18*x,H+.026,z*.084-.192,.033],
             [.215*x,.077+h,-.253,.036],[.23*x,.066+.086*x,-.461+b*.33,.022],
             [.163*x-.081,.094+.115*z,-.394-b*.58,.008]],c,5)
       }
    }
 }
 function hand(F,open){
    const {tube,oval,fine}=F
    oval(0,.048,.002,.062,.096,.036,light,-.075,.2,0,fine?9:6)
    for(let j=0;j<4;j++){
       const x=(1.5-j)*.03,h=.223-.015*(j-1)**2
       if(open)tube([[x,.096,.012,.022],[x*1.153,.14,.021,.018],[x*1.337,.176,.039,.015],
          [x*1.56,h,.066,.008]],honey,5)
       else tube([[.021,x+.044,.019,.018],[.053,x+.044,.065,.017],[.047,x+.045,.104,.015],[.009,x+.052,.12,.008]],honey,5)
    }
    tube([[-.033,.009,-.006,.024],[-.069,.042,.021,.023],[-.086,.078,.058,.018],[-.075,.098,.082,.009]],light,6)
 }
 function* cavalry(F){
    const {fine,mid,group,oval,tube,rod,hoop,sheet}=F
    const n=fine?19:mid?7:12,steps=fine?2:1
    const flesh=0xd69231
    yield*F.frameSteps(-.224,0,0,0,0,0,function*(){
       tube([[0,2.28,-1.457,.072,.18],[0,2.237,-1.38,.282,.411],[0,2.199,-1.18,.438,.562],
            [0,2.16,-.87,.507,.579],[0,2.103,-.62,.469,.547],[0,2.011,-.29,.507,.551],
            [0,2.039,.08,.549,.635],[0,2.078,.43,.538,.669],[0,2.128,.712,.482,.623],
            [0,2.168,.943,.426,.566],[0,2.142,1.105,.33,.437],[0,2.143,1.194,.145,.263]],
            flesh,n,[1,0,0],steps)
       // Arched neck, fluted cheek and lifted muzzle.
       tube([[0,2.012,.724,.446,.441],[.012,2.36,.757,.44,.535],[.024,2.629,.856,.38,.507],
             [.033,2.926,1.029,.309,.465],[.027,3.215,1.161,.257,.384],[.023,3.451,1.267,.24,.299],
             [.02,3.682,1.272,.215,.248],[0,3.781,1.32,.161,.196]],honey,n,[1,0,0],steps)
       group(.016,3.542,1.46,-.087,.425,-.109,()=>{
          tube([[0,.008,-.318,.136,.19],[0,.021,-.165,.233,.284],[0,.025,.013,.227,.32],
             [0,.071,.164,.193,.263],[0,.058,.311,.137,.179],[0,.036,.511,.145,.124],
             [0,.035,.642,.166,.119],[0,.034,.715,.125,.095],[0,.041,.76,.045,.043]],light,n,[1,0,0],steps)
          tube([[0,-.053,.011,.166,.21],[0,-.126,.273,.14,.113],[0,-.151,.483,.106,.064],
             [0,-.16,.636,.115,.054],[0,-.149,.702,.031,.024]],gold,mid?5:10)
          for(let s of pair){
             tube([[s*.105,.212,-.083,.087,.098],[s*.138,.296,-.132,.072,.089],
                [s*.195,.397,-.156,.046,.058],[s*.227,.478,-.188,.005]],gold,mid?5:9)
             if(mid)continue
             oval(s*.181,.363,-.094,.047,.097,.018,brown,-.18,-.316*s,-.247*s,7)
             oval(s*.206,.02,-.027,.063,.196,.199,gold,.159,0,.1*s,8)
             oval(s*.184,.138,.166,.047,.056,.068,deep,.23,0,0,8)
             oval(s*.207,.156,.171,.024,.038,.042,light,0,0,0,7)
             tube([[s*.197,.081,.113,.016],[s*.225,.183,.122,.028],
                  [s*.191,.225,.195,.023],[s*.154,.172,.284,.009]],rim,6)
             oval(s*.132,.057,.638,.051,.065,.061,shade,-.418,0,0,7)
             oval(s*.156,.063,.676,.035,.041,.035,dark,-.418,0,0,6)
             hoop(s*.161,-.071,.529,.076,.075,.016,brown,11,.07,PI*.5,.111)
             tube([[s*.131,.234,-.119,.019],[s*.235,.032,.061,.026],[s*.176,-.053,.36,.023],
                [s*.161,-.069,.472,.024]],brown,5)
             tube([[s*.052,.322,.001,.024],[s*.172,.235,.095,.022],[s*.198,.064,.256,.021],
                [s*.211,-.119,.177,.024],[s*.146,-.265,.087,.015]],shade,5)
             tube([[0,.175,.516,.022],[s*.108,.162,.509,.025],[s*.157,.077,.498,.025],[s*.147,-.069,.481,.019]],shade,6)
          }
          if(!mid){
             for(let i=-3;i<=3;i++)tube([[i*.021,.295,-.104,.039],[i*.033,.367,.021,.024],
                   [i*.038,.293,.134,.018],[i*.031,.219,.249,.005]],i%2?gold:shade,5)
          }
       })
       if(!mid)yield
       // Four independently bent legs, fetlocks and hoof walls. Two
       // hooves carry the weight. The others are in mid stride.
       for(let s of pair){
          const L=s>0
          const front=L?
            [[.312,2.199,.774,.203,.277],[.328,1.915,.883,.185,.265],[.313,1.668,.995,.154,.217],
             [.293,1.436,1.127,.13,.156],[.307,1.16,1.329,.091,.106],[.321,1.042,1.34,.09,.11],
             [.324,.678,1.393,.058,.071],[.319,.598,1.4,.071,.084],[.331,.471,1.481,.073,.081]]:
            [[-.303,2.207,.78,.211,.314],[-.293,1.944,.814,.218,.271],[-.304,1.718,.902,.179,.203],
             [-.307,1.525,1.124,.156,.161],[-.295,1.31,1.393,.123,.133],[-.286,1.206,1.495,.103,.091],
             [-.292,1.088,1.467,.089,.085],[-.299,.835,1.318,.069,.079],[-.308,.741,1.226,.087,.071],
             [-.306,.733,1.089,.073,.061]]
          const hind=L?
            [[.27,2.455,-1.002,.211,.273],[.313,2.212,-1.012,.258,.313],[.302,1.891,-.94,.229,.32],
             [.291,1.62,-.802,.211,.223],[.274,1.345,-.907,.17,.16],[.281,1.169,-1.091,.109,.128],
             [.28,1.025,-1.107,.088,.113],[.257,.804,-.849,.066,.073],[.241,.693,-.706,.073,.092],
             [.238,.527,-.698,.07,.081]]:
            [[-.254,2.376,-1.079,.231,.287],[-.281,2.121,-1.105,.25,.33],[-.276,1.873,-1.068,.213,.282],
             [-.292,1.584,-1.026,.183,.224],[-.303,1.281,-1.27,.145,.17],[-.309,1.066,-1.475,.099,.119],
             [-.302,.889,-1.587,.084,.096],[-.285,.419,-1.881,.067,.068],[-.274,.333,-1.905,.078,.089],
             [-.274,.222,-1.899,.076,.086]]
          for(let [j,path] of [front,hind].entries()){
             tube(path,gold,mid?6:fine?11:8,[1,0,0],steps)
             const [x,y,z]=path.at(-1),a=j?(L?.181:.042):(L?-.122:1.311)
             group(x,y,z,0,a,0,()=>{
                tube([[0,.036,0,.068,.079],[0,-.057,.028,.101,.119],[0,-.146,.062,.119,.151],
                   [0,-.169,.062,.099,.148]],shade,mid?5:9)
                if(!mid)tube([[0,-.121,.063,.12,.148],[0,-.148,.061,.122,.151]],light,8)
             })
             if(mid)continue
             const [,Y,Z]=path[2]
             tube([[s*.412,Y+.141,Z+.062,.017],[s*.426,Y,Z+.092,.036],[s*.372,Y-.197,Z+.162,.013]],honey,5)
          }
       }
       if(!mid)yield
       const tail=[[0,2.552,-1.161,.092],[.036,2.559,-1.395,.125],[.038,2.477,-1.686,.113],
          [.022,2.284,-1.999,.147],[-.015,2.046,-2.39,.131],[-.043,1.907,-2.735,.082],[-.09,1.788,-3.047,.003]]
       tube(tail,shade,mid?6:10,[1,0,0],steps)
       if(mid)return
       for(let j=0;j<(fine?11:6);j++){
          const a=j*2.38
          tube(tail.map(([x,y,z,r],i)=>[x+cos(a+.31*i)*r,y+sin(a+.31*i)*r,z-.109*j/11,max(.003,r*.246)]),j%3===1?shade:honey,5)
       }
       for(let s of pair){
          // Bridle, chest straps, rein loops and individual locks of mane.
          tube([[.035+s*.152,3.268,1.857,.016],[s*.265,3.177,1.526,.015],[s*.373,3.012,1.12,.015],
             [s*.391,2.926,.767,.015],[s*.242,2.997,.412,.015],[s*.074,3.111,.315,.014]],brown,5,null,steps)
          tube([[.026+s*.126,3.25,1.878,.014],[s*.23,3.102,1.557,.014],[s*.381,2.928,1.111,.014],
             [s*.407,2.865,.697,.014],[s*.071,3.085,.308,.014]],light,5,null,steps)
          tube([[s*.465,2.323,.386,.022],[s*.423,2.272,.796,.022],[s*.311,2.19,1.094,.021],
             [0,2.137,1.219,.016]],shade,6,null,steps)
       }
       for(let j=0;j<(fine?19:11);j++){
          const f=j/(fine?18:10),s=j%3?.062:-.181
          const x=-.112+.118*sin(j*9.725),y=3.799-1.168*f,z=1.231-.85*f
          tube([[x,y,z,.036],[x-.043,y+.02,z-.101,.042],[x-.111,y-.091,z-.237,.033],
             [x+s-.16,y-.153,z-.369,.017],[x+s-.181,y-.227,z-.444,.004]],j%3?gold:shade,6)
       }
    })
 }
 function* general(F){
    const {fine,mid,tube,oval,rod,group,sheet,hoop}=F
    const n=fine?14:mid?6:10,t=fine?2:1
    yield*F.frameSteps(-.224,0,0,0,0,0,function*(){
       // Blanket, girth, saddle and the open sides of the boot stirrups.
       for(let s of pair){
          sheet(mid?4:8,mid?3:6,(u,v)=>{
             const z=-1.195+u*1.625
             const x=s*(.259+.318*sin(v*1.715)+.015*cos(u*18.7))
             const y=2.61-.814*v+.134*cos(u*5.537+.61)+.032*sin(u*7.52)
             return [x,y,z,.788+.242*u]
          },shade)
          tube([[s*.318,2.644,-.307,.178,.219],[s*.477,2.506,-.034,.182,.193],
             [s*.573,2.271,.262,.149,.177],[s*.588,2.143,.333,.133,.151]],gold,n,[0,1,0],t)
          tube([[s*.581,2.19,.344,.137,.156],[s*.59,2.063,.295,.128,.145],
             [s*.591,1.888,.202,.114,.132],[s*.605,1.697,.141,.079,.093],
             [s*.606,1.531,.115,.084,.089]],shade,n,[1,0,0],t)
          oval(.605*s,1.501,.226,.106,.098,.243,gold,.071,0,0,n)
          if(!mid){
             tube([[s*.624,1.521,.051,.057],[s*.626,1.472,.147,.071],[s*.625,1.445,.363,.069],
                [s*.61,1.457,.467,.042]],brown,6)
             tube([[s*.587,2.211,.375,.142,.175],[s*.586,2.162,.343,.143,.171]],light,8)
             tube([[s*.607,2.339,-.096,.024],[s*.679,1.99,.084,.021],[s*.704,1.632,.163,.02]],honey,6)
             hoop(s*.658,1.572,.238,.156,.174,.022,light,12,.042,PI/2)
             rod([s*.506,1.401,.255],[s*.752,1.401,.255],.028,light,5)
             tube([[s*.562,2.179,-.789,.019],[s*.578,1.954,-.734,.023],
                [s*.551,1.824,-.632,.022],[s*.585,1.793,-.374,.017]],honey,5)
          }
       }
       if(!mid)yield
       oval(0,2.609,-.317,.436,.242,.521,shade,0,0,0,n)
       tube([[0,2.517,-.299,.289,.276],[0,2.654,-.287,.398,.311],
          [0,2.886,-.219,.348,.279],[0,3.011,-.177,.31,.261],
          [0,3.238,-.193,.321,.273],[0,3.415,-.171,.377,.304],
          [0,3.674,-.163,.413,.258],[0,3.797,-.158,.328,.218],
          [0,3.812,-.157,.168,.154]],gold,n,[1,0,0],t)
       tube([[0,3.738,-.161,.157,.148],[0,3.895,-.136,.124,.139],[0,4.093,-.116,.116,.123]],light,n)
       group(0,4.117,-.113,-.073,.036,0,()=>portrait(F,true))
       if(!mid)yield
       // Rein hand and the hat hanging against the right leg.
       tube([[.286,3.652,-.19,.162],[.428,3.569,-.211,.171],[.466,3.321,-.148,.136],
          [.483,3.142,-.081,.134],[.342,3.119,.118,.115],[.092,3.13,.294,.083]],honey,n,null,t)
       oval(.084,3.122,.316,.115,.091,.099,light,0,0,0,8)
       tube([[-.287,3.651,-.159,.161],[-.43,3.565,-.237,.171],[-.472,3.213,-.406,.137],
          [-.452,2.986,-.527,.127],[-.499,2.783,-.614,.081]],gold,n,null,t)
       oval(-.498,2.784,-.625,.077,.115,.085,honey,.31,0,0,8)
       oval(-.594,2.537,-.679,.043,.284,.31,honey,.745,0,-.15,9)
       oval(-.653,2.552,-.72,.105,.201,.207,shade,.745,0,-.15,8)
       if(!mid)yield
       // Greatcoat swept away from the horse. Furrows continue over
       // the turn at the shoulder, with individual flared hems.
       const cape=(u,v)=>{
          const a=(u-.5)*3.316,t=a*9.48+v*.671
          const pleat=.038*sin(t)+.016*cos(2*t+.61)
          const w=.256+.49*sin(v*1.71)+v*pleat
          const x=w*sin(a)+.01
          const z=-.087-(.282+.428*v)*cos(a)-.928*v**1.63+pleat*v
          const y=3.818-.957*v**1.312+.102*sin(a*3.16)*v+.029*cos(t)*v
          return [x,y,z,.866+.128*sin(t)]
       }
       sheet(fine?44:mid?9:26,fine?9:mid?4:6,cape,honey)
       if(mid)return
       tube(Array.from({length:31},(_,i)=>[...cape(i/30,1).slice(0,3),.021]),light,5)
       for(let s of pair){
          tube([[s*.382,3.721,-.16,.068],[s*.231,3.766,.026,.051],
            [s*.094,3.772,.034,.05],[0,3.751,.056,.028]],honey,7)
          tube([[s*.16,3.86,-.103,.063,.037],[s*.116,3.773,.02,.048,.023],
            [s*.021,3.689,.084,.03,.014]],light,6)
          for(let i=0;i<5;i++){
             const y=3.616-.131*i,z=.118-.011*(i-2)**2,x=s*(.128-.011*i)
             oval(x,y,z,.022,.023,.021,rim,0,0,0,6)
          }
          for(let i=0;i<4;i++){
             const u=.486+s*(.064+.104*i)
             tube(Array.from({length:7},(_,j)=>[...cape(u,j/6).slice(0,3),.016]),shade,5)
          }
          for(let j=0;j<3;j++){
             const y=3.001-.039*j
             tube([[0,y,.095,.016],[.207*s,y-.02,.046,.022],[.324*s,y-.021,-.164,.018],[.197*s,y-.039,-.38,.014]],j?shade:light,5)
          }
       }
       oval(0,3.736,.082,.058,.041,.043,rim,0,0,0,7)
       for(let j=0;j<4;j++)rod([.012+j*.034,3.164,.374],[.019+j*.031,3.074,.385],.016,honey)
       rod([.526,3.101,-.026],[.667,1.561,-1.283],.019,brown)
       rod([.588,2.67,-.391],[.77,1.359,-1.542],.033,shade)
    })
 }
 function* victory(F){
    const {fine,mid,tube,oval,rod,group,sheet}=F
    const n=fine?16:mid?7:10
    yield*F.frameSteps(.665,0,2.196,-.118,0,0,function*(){
       // Bare feet at different heights on the sloping granite.
       oval(.103,.393,.193,.098,.089,.246,honey,-.079,.117,0,9)
       oval(-.173,.577,-.586,.084,.091,.191,gold,-.773,.03,0,8)
       tube([[.101,.401,.092,.088],[.126,.697,.043,.107],[.139,.967,.082,.161],
          [.134,1.259,.115,.131],[.123,1.626,-.064,.176]],honey,n)
       tube([[-.171,.55,-.632,.073],[-.163,.779,-.493,.085],[-.15,1.141,-.342,.11],[-.15,1.477,-.293,.122]],gold,8)
       if(!mid)for(let j=0;j<5;j++)oval(.063+j*.032,.377,.39-.013*j,.019,.025,.063,light,0,.11,0,5)
       if(!mid)yield
       const waist=(a,b)=>{
          const A=a*tau,v=1-b,sine=sin(A),rear=clamp(.5-.5*cos(A))
          const pleats=sin(A*12+.634*v)+.44*sin(A*21-1.227*v)+.291*sin(7*A+2.01*v)
          const d=.042*pleats*(.53+.621*v)
          const w=.228+.171*v+.056*sin(PI*v)+d
          const r=.212+.265*v+d+.288*rear*v
          const X=.063*v+.042*sin(4.591*v)+w*sine
          const Y=1.977-1.504*v+v*v*(.079*sin(2.16*A)+.047*pleats+.281*rear)
          const Z=-.029-.156*v-.318*v*rear+r*cos(A)+.137*max(0.,cos(A))*sin(v*PI)
          return [X,Y,Z,.831+.127*pleats]
       }
       const cols=fine?63:mid?13:34
       sheet(cols,fine?13:mid?4:8,waist,gold,true)
       if(!mid){
          tube(Array.from({length:cols+1},(_,i)=>[...waist(i/cols,0).slice(0,3),.026]),honey,5)
          for(let j=0;j<10;j++){
             const points=[]
             for(let i=0;i<=7;i++){
                const t=i/7,u=(j+.193+.146*t)/10
                const [x,y,z]=waist(u,t)
                points.push([x,y,z,.018+.021*sin(t*PI)])
             }
             tube(points,j%3?light:shade,5)
          }
       }
       if(!mid)yield
       tube([[0,1.716,-.032,.224,.181],[0,2.012,-.043,.213,.166],
          [0,2.203,-.039,.241,.189],[0,2.366,-.033,.276,.207],
          [0,2.513,-.051,.281,.157],[0,2.58,-.051,.131,.104]],gold,n)
       const blouse=(u,v)=>{
          const a=tau*u,detail=sin(11*a+3.411*v)+.25*sin(19*a-1.323*v)
          const w=.289+.041*detail+.134*(1-v)**2-.046*sin(PI*v)
          const r=.201+.044*detail+.126*(1-v)**2
          return [w*sin(a),1.679+.936*v+.148*sin(3*a)*((1-v)**2)+.023*detail,-.064+r*cos(a)-.154*(1-v)**2,.922+.089*detail]
       }
       sheet(fine?51:mid?14:28,8,blouse,honey,true)
       tube([[0,2.501,-.044,.116],[0,2.644,-.019,.102],[0,2.776,-.015,.116],[0,2.835,.011,.119]],light,n)
       if(!mid)yield
       group(0,2.941,.042,-.046,-.077,-.031,()=>portrait(F,false))
       for(let s of pair){
          tube([[s*.317,2.539,-.11,.062],[s*.237,2.563,.061,.041],
             [s*.142,2.493,.171,.032],[0,2.446,.223,.026]],rim,6)
          if(!mid){
             tube([[s*.249,2.368,.097,.056],[s*.197,2.279,.172,.051],
                [s*.077,2.211,.249,.053],[-s*.144,2.189,.232,.041],[-s*.29,2.256,.071,.027]],light,7)
             tube([[0,2.13,.176,.017],[s*.161,2.097,.197,.024],[s*.249,2.094,.073,.024],
                [s*.284,2.173,-.08,.028]],shade,6)
             oval(s*.273,2.513,.038,.065,.071,.057,honey,0,0,.08,7)
          }
       }
       if(!mid)yield
       // Right hand raised forward, left arm supports the palm stalk.
       tube([[-.224,2.481,-.01,.129],[-.316,2.493,.177,.124],[-.362,2.556,.368,.094],
           [-.392,2.646,.572,.085],[-.423,2.802,.753,.082],[-.411,2.996,.952,.048]],honey,n,null,fine?2:1)
       tube([[.239,2.449,-.014,.133],[.343,2.363,-.014,.124],[.489,2.236,-.026,.092],
           [.699,2.183,.038,.081],[.875,2.276,.07,.068],[1.067,2.42,.041,.047]],gold,n,null,fine?2:1)
       group(-.406,2.978,.936,0,.416,-.049,()=>hand(F,true))
       group(1.066,2.419,.057,.114,.148,-.139,()=>hand(F,false))
       const stalk=t=>[1.107+.161*sin(t*2.486),1.823+t*2.147,.093+.168*t-.506*t*t]
       tube(Array.from({length:12},(_,i)=>[...stalk(i/11),.018-.013*i/11]),light,6)
       for(let i=0;i<(mid?9:22);i++){
          const f=i/(mid?9:22),t=.321+.652*f,[x,y,z]=stalk(t)
          for(let s of pair){
             const b=.256-.171*f+.034*sin(i)
             tube([[x,y,z,.013],[x+s*b*.414,y+.061,z-s*b*.294,.029,.008],
                [x+s*b*.809,y+.169,z-s*b*.782,.022,.008],[x+s*b,y+.284-.094*f,z-s*b*.934,.003]],i%2?light:gold,mid?4:5)
          }
       }
       for(let s of pair){
          if(!mid)yield
          // Layered coverts follow the shoulder. Successive ranks of
          // primaries lengthen toward the outer wing.
          const wing=(u,v)=>{
             const x=s*(.199+.59*u+.125*sin(u*PI)+.032*v)
             const y=2.414+.368*sin(u*PI*1.419)+.032*u-.283*v
             const z=-.136-.816*u-.25*v*u
             return [x,y,z]
          }
          sheet(mid?5:12,3,wing,gold)
          const g=s>0?1:.673
          for(let row=0;row<(mid?1:3);row++){
             const count=mid?8:fine?14:10
             for(let j=0;j<count;j++){
                const f=j/(count-1),u=.087+.913*f
                const [x,y,z]=wing(u,row*.166)
                const reach=(.694+.897*f)*[1,.664,.431][row]*g
                const w=.101+.039*f
                const stroke=t=>[x+s*(.081*sin(t*PI)-.137*t+.046*row),y-t*(.436+.197*f)*[1,.79,.466][row]+.278*t*t,z-t*reach]
                tube([[...stroke(0),w*.573,.032],[...stroke(.193),w,.062],
                   [...stroke(.47),w*.857,.047],[...stroke(.751),w*.603,.034],
                   [...stroke(.954),w*.224,.018],[...stroke(1),.003,.004]],
                   j%3===1?light:gold,mid?4:7,[0,1,0])
                if(fine&&!row){
                   const line=[.249,.476,.74,.957].map(t=>{
                      const [a,b,c]=stroke(t);return [a+.041*s,b,c,.009]
                   })
                   tube(line,light,4)
                }
             }
          }
       }
    })
 }
 const courses=[[4.673,6.48,.154],[4.209,6.011,.315],[3.762,5.575,.48]]
 const inside=(x,z,w,d)=>x*x+max(0,abs(z)-(d-w))**2<=w*w
 function crown(z){return .061+.071*(z+1.841)+.033*cos(z*1.251)}
 function oblong(w,d,n){
    const q=[]
    for(let i=0;i<=n;i++)q.push([w*sin(i*PI/n-PI/2),d-w+w*cos(i*PI/n-PI/2)])
    for(let i=0;i<=n;i++)q.push([w*cos(i*PI/n),w-d-w*sin(i*PI/n)])
    return q
 }
 // The long straight saddle stones and the curved steps use the same
 // surveyed profile as the walking surface. A joint tiles across each
 // tread, rounded nosing and riser without placing a film on the face.
 function stepBlocks(q,p,r,i,n,j,c){
    const a=p[i],b=p[(i+1)%p.length],e=r[i],f=r[(i+1)%r.length]
    const course=floor((j-1)/3),part=(j-1)%3,edge=i%(n+1),side=edge===n
    const count=side?3:1,light=part===0?.711:1
    const w=.0113/hypot(b[0]-a[0],b[2]-a[2]),band=course===2?.155:.346
    const point=(t,h,s)=>{
       const x=mix(mix(a[0],b[0],t),mix(e[0],f[0],t),h)
       const z=mix(mix(a[2],b[2],t),mix(e[2],f[2],t),h)
       return [x,mix(a[1],e[1],h),z,x,z,s]
    }
    for(let l=0;l<count;l++){
       const cut=side||!edge||(edge+course)%2===0
       const u=l/count,v=(l+1)/count,t=u+(cut?w:0)
       const tone=.823+.062*cos(8.371*(side?l+4:floor((edge+course)/2))+.91*course+i/(n+1))
       const draw=(a,b,x,z,s,p,m)=>q(point(a,x,s),point(b,x,s),point(b,z,p),point(a,z,p),m)
       if(cut)draw(u,t,0,1,.91,.794,0x735f55)
       if(part===2){
          draw(t,v,0,1-band,tone,tone,c)
          draw(t,v,1-band,1,tone,.59*tone,c)
       }else draw(t,v,0,1,light*tone,tone,c)
    }
 }
 function* pedestal(k,m,lod){
    const near=!lod,far=lod===2,fine=near&&!k.eco,granite=0xaf9285,lip=0xc3aa96,n=far?5:near?22:10
    const steps=[
       [4.673,6.48,-.228,0x947c6e],[4.673,6.48,.138,granite],
       [4.663,6.47,.154,lip],[4.209,6.011,.154,0xb69889],
       [4.209,6.011,.297,granite],[4.193,5.995,.315,lip],
       [3.762,5.575,.315,0xb69889],[3.762,5.575,.461,granite],
       [3.742,5.555,.48,lip],[2.241,3.786,.48,0xa38376],
       [2.241,3.786,.888,0xb39686],[2.183,3.724,.949,lip],
       [1.957,3.463,.949,0x8c7468],[1.957,3.463,1.023,0x7c6258],
       [1.911,3.409,1.071,0xa9887e],[1.911,3.409,1.584,granite],
       [1.841,3.339,1.659,lip],[1.613,3.111,1.659,0x8c756d],
       [1.613,3.111,1.739,0x7a6059],[1.506,3.002,1.847,0xad9383],
       [1.342,2.896,1.935,0xa5867e],[1.334,2.877,2.004,0x8f6c5e],
       [1.241,2.794,2.046,0xac9184],[1.241,2.794,3.004,0x9e8173],
       [1.288,2.826,3.036,0x826b5e],[1.316,2.863,3.101,0x72574e],
       [1.413,2.971,3.158,0x806054],[1.413,2.971,3.245,granite],
       [1.341,2.903,3.292,lip],[1.285,2.858,3.31,granite],
       [1.272,2.848,3.418,0x94705e]
    ]
    {
       const {put:q,close}=faceList(k,m.stone,near)
       const a=far?[steps[0],steps[8],steps[9],steps[10],steps[14],steps[20],steps[23],steps[30]]:steps
       function level([w,d,h],change){return oblong(w,d,n).map(([x,z])=>[x,h+(change?crown(z):0),z])}
       let p=level(a[0])
       for(let j=1;j<=a.length;j++){
          const top=j===a.length,b=top?[1.171,2.712,3.418,0x937c71]:a[j],row=level(b,top)
          for(let i=0;i<row.length;i++){
             const r=(i+1)%row.length
             if(near&&j<=9)stepBlocks(q,p,row,i,n,j,b[3])
             else if(near&&j<=29){
                // Broad ashlar at the base of the drum, in shadow under
                // the two projecting upper courses. Leave the inscribed
                // curve seamless and follow the edge of the mouldings.
                const degree=i%(n+1),upright=j===10||j===15
                const seam=j<=16&&(degree===4||degree===11||degree===18||degree===n)
                const x=seam?(degree===n?.0036:.036):0
                const f=upright?.819:j===23?.912:1
                const g=upright?.657:j===23?.782:1
                const pt=(a,b,t,s)=>[mix(a[0],b[0],t),a[1],mix(a[2],b[2],t),undefined,undefined,s]
                const u=pt(p[i],p[r],x,f),v=pt(row[i],row[r],x,g)
                if(seam)q(p[i],u,v,row[i],0x776253)
                q(u,pt(p[i],p[r],1,f),pt(row[i],row[r],1,g),v,b[3])
             }else q(p[i],p[r],row[r],row[i],b[3])
             if(top)q([0,b[2]+crown(0),0],row[i],row[r],null,0xa8938a)
          }
          p=row
          if(near&&j%9===0)yield
       }
       close()
    }
    if(far)return
    yield
    // Individual raised leaves and crossed ribbons on all six wreaths.
    const F=foundry(k,fine?2:near?1:0,false,near?1184:0),{tube,oval,group,rod}=F
    for(let s of pair)for(let z of [-1.316,0,1.316]){
       group(s*1.249,2.531,z,s*PI/2,0,0,()=>{
          for(let i of pair){
             const count=near?9:4
             const p=t=>[i*.231*sin(2.643*t+.151),-.242*cos(2.643*t+.151),.022+.011*t]
             tube(Array.from({length:count+1},(_,j)=>[...p(j/count),.032]),gold,fine?6:4)
             if(near)for(let j=0;j<count;j++){
                const t=(j+.291)/count,[x,y,d]=p(t)
                for(let v of pair){
                   // The paired lanceolate leaves grow from the stem.
                   // A folded closed section catches a fine gilt highlight
                   // on the central rib and leaves a shadow at its base.
                   const a=2.643*t+.151-v*(.607+.076*sin(j*2.711))
                   const dx=i*cos(a),dy=sin(a),length=.142+.018*cos(2.13*j+.917*v)
                   F.sheet(3,4,(u,w,col,row)=>{
                      const arc=row===0||row===4?0:sin(PI*w)
                      const reach=w*length-.018
                      const r=(col-1)*(.00071+.034*arc)+i*v*.009*w*w
                      const crest=col===1
                      return [x+reach*dx-r*dy,y+reach*dy+r*dx,
                         d+.008+.021*w+arc*(crest?.037:.016)+(v===1?.005:0),
                         (crest?1.073:.862)*(.788+.256*w)]
                   },v>0?light:honey,true)
                }
             }
          }
          if(near){
             oval(0,-.234,.048,.057,.047,.021,gold,0,0,0,6)
             for(let t of pair){
                F.sheet(2,4,(u,v)=>{
                   const r=(u-.5)*.055
                   return [t*(.016+.117*v+.015*sin(v*5)+r),
                      -.238-.108*v+r*.39+(v===1&&u===.5?.021:0),
                      .038+.016*cos(v*5.1)+.011*(u===.5?1:-.37),.908+.089*u]
                },honey)
                if(fine)tube([[0,-.228,.053,.014],[.079*t,-.202,.049,.013],
                   [.107*t,-.223,.047,.011],[.079*t,-.258,.039,.013],[0,-.235,.042,.014]],light,4)
             }
          }
       })
       if(near)yield
    }
    if(near){
       const V=oblong(1.294,2.86,24)
       for(let i=0;i<V.length;i++){
          const [u,v]=V[i],[x,z]=V[(i+1)%V.length]
          rod([u,3.376,v],[x,3.376,z],.028,gold,5)
       }
       // Fallen pine under the back hoof.
       tube([[.606,3.501,-1.111,.051],[.263,3.503,-1.356,.072],[-.078,3.471,-1.755,.044],
          [-.249,3.453,-2.303,.014]],gold,7)
       for(let i=0;i<24;i++){
          const r=sin(i*44.341),t=cos(i*341.47),x=.841*i/24-.204,z=-2.226+i/22
          tube([[x,3.464,z,.021],[x+.151*r,3.591+.049*r,z+.14*t,.028],[x+.213*r,3.641+.095*t,z+.169*t,.005]],honey,5)
       }
    }
    yield
    yield*F.emitPages(m.gold)
    if(!near)return
    if(!m.writing){
       const tex=k.tex(768,384,(g,w,h)=>{
          g.textAlign='center';g.textBaseline='middle'
          const lines=[['TO GENERAL',32],['WILLIAM TECUMSEH SHERMAN',44],['BORN FEB. 8, 1820',32],
             ['DIED FEB. 14, 1891',32],['ERECTED BY CITIZENS OF NEW YORK',32],
             ['UNDER THE AUSPICES OF THE',28],['CHAMBER OF COMMERCE',35],['OF THE STATE OF NEW YORK',28]]
          for(let [i,[s,n]] of lines.entries()){
             g.font='bold '+n+'px Georgia'
             if(g.letterSpacing!==undefined)g.letterSpacing='1.2px'
             g.fillStyle='#482719';g.fillText(s,384,30+i*46,725)
             g.fillStyle='#ffce76';g.fillText(s,382,26+i*46,725)
          }
       })
       tex.anisotropy=8
       m.writing=new k.T.MeshStandardMaterial({map:tex,alphaTest:.32,roughness:.444,metalness:.337,side:k.T.DoubleSide})
       m.writing.userData.noShadow=true
    }
    facets(k,m.writing,q=>{
       const point=(i,t)=>{
          const a=(i/26-.5)*2.278
          return [1.253*sin(a),2.091+t*.877,1.553+1.253*cos(a),i/26,t]
       }
       for(let i=0;i<26;i++)q(point(i,0),point(i+1,0),point(i+1,1),point(i,1))
    })
 }
 // Paving follows the same relief triangles as the sidewalk layer.
 function dress(k,m){
    if(m.paving)return
    for(let lawn of [false,true]){
       const {T}=k
       const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.892})
       mat.defines={...mat.defines,TERRAIN_DEPTH:1}
       mat.userData.noShadow=true
       mat.customProgramCacheKey=()=>lawn?'PlazaTurf':'PlazaPaving'
       mat.onBeforeCompile=s=>{
          s.uniforms.grain={value:m.sand}
          s.vertexShader='varying vec2 vSquare;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSquare=uv;')
          s.fragmentShader='varying vec2 vSquare;uniform sampler2D grain;\n'+s.fragmentShader
             .replace('#include <color_fragment>',`
                #include <color_fragment>
                vec2 coord=vSquare;
                vec4 grit=texture2D(grain,coord*.92);
                vec4 blot=texture2D(grain,coord*.023);
                vec4 weather=texture2D(grain,coord*.0053);
                float scale=length(fwidth(coord));
             `+(lawn?`
                vec2 lean=coord*vec2(.53,.183)+.005*blot.zw;
                vec4 blade=texture2D(grain,lean);
                vec4 clip=texture2D(grain,coord*vec2(.094,.132));
                float mow=.981+.057*sin(4.59*coord.y+.28*coord.x+.355*weather.r);
                float mulch=.496+.872*blade.r+.59*(grit.g-.5)+.284*(blot.r-.5)+.349*(clip.a-.5);
                diffuseColor.rgb*=max(.271,mow*mulch*(.653+.566*weather.b));
                float dull=smoothstep(.575,.896,.51*blot.r+.22*blade.b+.27*clip.r);
                diffuseColor.rgb+=vec3(.073,.026,.006)*dull;
                diffuseColor.rgb*=vec3(.929,.937,.844)*(.793+.347*blot.g);
                float cut=.0071*blade.r+.0042*grit.y+.019*clip.a;
             `:`
                float x=abs(coord.x);
                float outer=step(7.148,x);
                float track=smoothstep(6.948,6.971,x)*(1.-smoothstep(7.131,7.148,x));
                track+=1.-smoothstep(.142,.16,x);
                vec2 uv=mix(coord,coord.yx,outer)/vec2(.894,.572);
                uv.x+=.5*mod(floor(uv.y),2.);
                vec2 rim=(.5-abs(fract(uv)-.5))*vec2(.894,.572);
                vec4 stone=texture2D(grain,(floor(uv)+.5)/192.);
                float d=min(rim.x,rim.y);
                vec4 oxide=texture2D(grain,coord*.143);
                float width=max(.0023,.332*scale);
                float seam=(1.-smoothstep(.0025-width,.005+width,d+.0021*(grit.y-.5)))*min(1.,.0094/width);
                float petrology=.616+.314*stone.r+.218*weather.b+.137*blot.g+.497*(grit.r-.5)+.244*(oxide.z-.5);
                float grime=(1.-smoothstep(.003,.044,d))*(1.-smoothstep(.048,.152,scale));
                float stain=smoothstep(.626,.858,.436*weather.r+.384*blot.r+.18*oxide.r);
                float rinse=1.-smoothstep(.004,.071,d+.021*(oxide.b-.5));
                float pit=smoothstep(.723,.927,grit.r*.668+oxide.w*.332);
                diffuseColor.rgb*=max(.161,petrology*(1.-.121*grime-.547*seam-.126*pit-.123*stain));
                diffuseColor.rgb*=mix(vec3(.961,.973,.986),vec3(1.078,1.039,.926),track);
                diffuseColor.rgb+=vec3(.021,.016,.012)*rinse*max(0.,oxide.r-.541);
                float cut=.00091*grit.x+.00083*blot.y+.00031*oxide.r-.0034*seam-.0018*grime-.0006*pit;
             `)).replace('#include <normal_fragment_maps>',`
                #include <normal_fragment_maps>
                vec3 X=dFdx(-vViewPosition),Z=dFdy(-vViewPosition);
                vec3 a=cross(Z,normal),b=cross(normal,X);
                float area=dot(X,a);
                if(abs(area)>1.e-9)normal=normalize(normal-(dFdx(cut)*a+dFdy(cut)*b)/area);
             `)
       }
       if(lawn)m.turf=mat
       else m.paving=mat
    }
 }
 function parcel(k,m,anchor,q,offset,tint,skirt,open=0){
    const [X,Z]=anchor
    const layer=q.map(([u,v])=>world(X+u,Z+v))
    if(tint!==null)facets(k,m,face=>{
       const draw=p=>{
          const list=p.map(([x,z])=>{
             const [u,v]=local(x,z)
             return [u-X,height(x,z)+offset,v-Z]
          })
          const a=list[0]
          for(let i=2;i<list.length;i++){
             const b=list[i-1],c=list[i]
             if((b[0]-a[0])*(c[2]-a[2])<(c[0]-a[0])*(b[2]-a[2]))face(a,b,c,null,tint)
             else face(a,c,b,null,tint)
          }
       }
       if(height.polygon)height.polygon(layer,draw)
       else draw(layer)
    })
    if(!skirt)return
    facets(k,k.pigments,face=>{
       const low=skirt<0?skirt:offset-skirt
       for(let j=0;j<q.length;j++){
          if(open&(1<<j))continue
          const emit=([a,b],[c,d])=>{
             const [x,z]=local(a,b),[X1,Z1]=local(c,d),y=height(a,b),Y=height(c,d)
             face([x-X,y+offset,z-Z],[X1-X,Y+offset,Z1-Z],[X1-X,Y+low,Z1-Z],[x-X,y+low,z-Z],0x918c80)
          }
          const a=layer[j],b=layer[(j+1)%q.length]
          if(height.line)height.line(a,b,emit);else emit(a,b)
       }
    })
 }
 function rectangle(x,z,w,d){return [[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]}
 function northShape(u,v,w=15.989,b=32.62){
    return v<=b&&u*u+max(0,-v-4.444)**2<=w*w
 }
 function crest(k,m,anchor,sections,rise=.183){
    // Butt-jointed slabs at the curb. Each edge is sampled independently,
    // so gentle terrain changes carry through into the top lip.
    const [X,Z]=anchor
    facets(k,m.stone,q=>{
       const levels=sections.map(([a,b,c,d])=>{
          const ga=height(...world(X+a,Z+b)),gb=height(...world(X+c,Z+d))
          return [[a,ga+.042,b],[a,ga+rise-.018,b],
             [mix(a,c,.052),ga+rise,mix(b,d,.052)],[mix(a,c,.947),gb+rise,mix(b,d,.947)],
             [c,gb+rise-.021,d],[c,gb+.042,d]]
       })
       for(let j=1;j<levels.length;j++){
          const a=levels[j-1],b=levels[j]
          for(let i=0;i<5;i++)q(a[i],a[i+1],b[i+1],b[i],i===2?0xb6ad9c:i===1||i===3?0xcebdac:0x948d81)
       }
    })
 }
 function northCurb(k,m,n){
    const anchor=[SX,SZ],path=[],inner=[]
    for(let i=0;i<=n;i++){
       const a=PI*i/n,p=t=>[-t*cos(a),-4.444-t*sin(a)]
       path.push([...p(15.707),...p(15.971)])
       inner.push([...p(7.571),...p(7.368)])
    }
    crest(k,m,anchor,path)
    crest(k,m,anchor,inner)
    for(let s of pair)for(let [z,Z] of [[-4.444,10.791],[15.363,31.235]]){
       for(let [x,X] of [[15.707,15.971],[7.571,7.368]])
          crest(k,m,anchor,Array.from({length:8},(_,j)=>[s*x,mix(z,Z,j/7),s*X,mix(z,Z,j/7)]))
       for(let [v,b] of [[z,z-.212],[Z,Z+.212]])if(v>0)
          crest(k,m,anchor,Array.from({length:4},(_,j)=>{
             const x=s*mix(7.368,15.971,j/3)
             return [x,v,x,b]
          }))
    }
 }
 function northRope(k,m){
    const black=0x292a27,F=foundry(k,0)
    for(let row of ropeRows){
       let prev
       for(let [x,z] of row){
          const y=northGrade(x,z)+.068
          // Cast socket, flange and ferrule on one continuous stem.
          F.tube([[x,y-.017,z,.073],[x,y+.019,z,.073],[x,y+.031,z,.052],
             [x,y+.083,z,.039],[x,y+.097,z,.029],[x,y+.41,z,.025],
             [x,y+.423,z,.042],[x,y+.464,z,.042],[x,y+.495,z,.02]],black,6)
          if(prev){
             const [u,v,h]=prev
             F.tube(Array.from({length:9},(_,j)=>{
                const t=j/8
                return [mix(u,x,t),mix(h,y,t)+.442-.496*t*(1-t),mix(v,z,t),.012]
             }),0x393938,4)
          }
          prev=[x,z,y]
       }
    }
    F.emit(m.matte)
 }
 // DOT's painted pedestrian extensions reclaimed the former north lanes.
 // The Bike share rail remains street level and the two zebras stay open.
 const apronN={from:36.878,to:43.581,w:22.276,r:1.635}
 const apronS={from:22.784,to:25.671,w:21.647,r:1.014}
 function onApron(x,z,p){
    if(z<p.from||z>p.to||abs(x)>p.w)return false
    const u=max(0,abs(x)-p.w+p.r),v=max(0,z-p.to+p.r)
    return u*u+v*v<=p.r*p.r
 }
 function apronBlocks(p){
    const z=p.to-.71,f=[]
    for(let s of pair){
       for(let x of [2.163,8.176,14.72])f.push([s*x,z,1])
       for(let x of [5.147,11.524])f.push([s*x,z,0])
       for(let x of [1,3.7,6.57,9.647,12.943,16.44])f.push([s*x,p.to-.319,2])
    }
    return f
 }
 const blocksN=apronBlocks(apronN),blocksS=apronBlocks(apronS)
 function onStone(x,z,fixtures){
    for(const [u,v,type] of fixtures){
       if(type===1&&hypot(x-u,z-v)<.621)return true
       if(!type&&abs(x-u)<.733&&abs(z-v)<.351)return true
       if(type===2&&hypot(x-u,z-v)<.117)return true
    }
    return false
 }
 function extension(k,m,lod,north){
    const p=north?apronN:apronS,grade=north?northGrade:southGrade
    const anchor=north?[SX,SZ]:[FX,FZ],fixtures=north?blocksN:blocksS
    function path(i,h){
       const a=PI*clamp((i-(i<9?1:2))/14)
       const s=i<9?1:-1
       if(i===0||i===17)return [(p.w-h)*s,p.from]
       const u=s*(p.w-p.r)+(p.r-h)*cos(a)
       return [u,p.to-p.r+(p.r-h)*sin(a)]
    }
    const q=Array.from({length:18},(_,i)=>path(i,0))
    parcel(k,m.stone,anchor,q,-.112,0xb39d81,-.184)
    if(lod===2)return
    for(let i=0;i<17;i++){
       const q=[path(i,.022),path(i+1,.022),path(i+1,.193),path(i,.193)]
       parcel(k,m.matte,anchor,q,-.103,0xdcd8c9,0)
    }
    const bed=!lod&&window.CityBotanical?.(k,{name:'Central Park South',seed:north?7132:6372,fine:false})
    for(let [x,z,type] of fixtures){
       const y=grade(x,z)-.112
       if(type===2){
          if(lod)continue
          k.rod(x,y,z,x,y+.699,z,.042,0xe8dfcf,7)
          for(let m of [.417,.516,.611])k.rod(x,y+m,z,x,y+m+.053,z,.0451,0x747c7b,7)
          k.rod(x,y,z,x,y+.041,z,.136,0x3a3a34,7)
       }else if(!type){
          k.box(x,y+.224,z,1.337,.465,.611,0xa5a19b)
          if(!lod){
             k.box(x,y+.472,z,1.295,.039,.587,0xbdb6a9)
             for(let s of pair)k.box(x+s*.496,y+.371,z+.313,.133,.049,.011,0xbead7b)
          }
       }else{
          if(!lod){
             k.group(x,y,z,0,()=>course(k,m.matte,[[.437,-.017,0x404542],
                [.568,.594,0x465054],[.59,.627,0x5e6361],[.59,.672,0x424c4d],
                [.529,.672,0x7d837b],[.529,.618,0x393e3a],[0,.618,0x422e1d]],13))
          }else k.rod(x,y,z,x,y+.65,z,.538,0x455056,8)
          if(bed){
             bed.add('grass',x,y+.621,z,1.029,.876,0xabc285)
             bed.add('annual',x,y+.622,z,.941,.477,x>0?0xffce55:0xe6a085)
          }
       }
    }
    if(bed)bed.flush()
 }
 const plazaY=()=>northGrade(0,0)+.081
 const upperBed=(x,z)=>northShape(x,z,15.712,10.791)&&!northShape(x,z,7.571)
 const lowerBed=(x,z)=>abs(x)>7.561&&abs(x)<15.716&&abs(z-23.299)<7.936
 // The restored avenue of grey flags turns around the north lawn in two
 // fine pale fillets and a darker course. Every inset is cut into the
 // pavement. The terrain clip, height and plan match northWalk throughout.
 function* northFlags(k,m,n){
    const field=0xa4a5a0,edge=0x969790,B=5.412,D=1.807,N=22
    const line=[B,5.477,5.959,6.039,6.114,6.431,6.715,7.031,7.361,15.989]
    const tones=[0xbab5a8,0x6e7171,0xb6b4ac,0x777978,edge,edge,edge,edge,0x999992]
    const R=20*.894/PI,T=4.444,outer=(i,r,count)=>[-r*cos(i*PI/count),-T-r*sin(i*PI/count)]
    // Clip the finish and its occlusion on the same ground triangles,
    // including the changing gradient at the west side of the pedestal.
    let mesh=faceList(k,m.paving,true)
    const cast=(u,v)=>{
       const x=abs(u),z=abs(v)
       const d=hypot(x,max(0,z-D))-4.659
       let light=d>.58?1:.302+.492*clamp(d/.125)+.206*clamp(d/.58)
       if(x>6.08&&x<7.693){
          const wall=v<10.988||v>15.161&&v<31.463
          if(wall)light*=1-.30*clamp((x-7.016)*2.85)
          for(const [a,b] of boxes)if(a>0&&abs(b-v)<1.021){
             const t=max(abs(a-x),abs(v-b))
             light*=.289+.711*clamp((t-.463)/.517)
          }
          for(const [a,b] of lamps)if(a>0&&abs(b-v)<.48){
             light*=.371+.629*clamp((hypot(a-x,b-v)-.091)/.358)
          }
          for(const [a,b] of seats)if(a>0&&a<8&&abs(b-v)<1.561){
             const t=max(abs(a-x)/.629,abs(v-b)/1.509)
             light*=.598+.402*clamp((t-.44)/.56)
          }
       }
       return light
    }
    function panel(points,hue=field,inlay=false,bed=null){
       const push=q=>{
          const p=q.map(([x,z])=>{
             const [a,b]=local(x,z),u=a-SX,v=b-SZ,h=height(x,z)+(bed ? .147 : .068)
             if(bed)return [u,h,v,u,v,bed(abs(u),v)]
             if(!inlay)return [u,h,v,u,v,cast(u,v)]
             // UV distances follow the curved band rather than slicing
             // a rectangular texture at the turn. Twenty full stones.
             const d=v+T,r=hypot(u,min(0,d)),t=d<0?-R*atan2(-d,u):u<0?-R*PI-d:d
             return [u,h,v,8.58+r-5.439,t,1]
          })
          const a=p[0]
          for(let j=2;j<p.length;j++){
             const b=p[j-1],c=p[j]
             const area=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])
             if(abs(area)>1e-8)mesh.put(a,area<0?b:c,area<0?c:b,null,hue)
          }
       }
       const layer=points.map(([x,z])=>world(SX+x,SZ+z))
       if(height.polygon)height.polygon(layer,push);else push(layer)
    }
    const strip=(a,b,z,t,c,ink,bed)=>panel([[a,z],[a,t],[b,t],[b,z]],c,ink,bed)
    // The inner rings are parallel to the rose granite foot of the
    // monument. Their outer boundary meets the straight avenue exactly.
    const stop=B*Math.tan(6*PI/N),end=D+stop
    let p=oblong(4.632,4.632+D,N)
    panel(p)
    yield
    for(const r of [4.775,5.142,B]){
       const q=oblong(r,r+D,N)
       if(r===B)for(let i=0;i<=N;i++){
          const u=-cos(i*PI/N),v=sin(i*PI/N),length=min(B/abs(u),stop/v)
          q[i]=[u*length,D+v*length]
          q[N+1+i]=outer(N-i,B,N)
       }
       for(let j=0;j<q.length;j++){
          const h=(j+1)%q.length
          panel([p[j],p[h],q[h],q[j]])
       }
       p=q
       if(r!==B)yield
    }
    for(const [a,b,c] of [[end,31.681,field],[31.681,31.754,0x837f77],[31.754,32.421,0xb1afa5],[32.421,32.62,0x958e82]])strip(-B,B,a,b,c)
    mesh.close()
    yield
    mesh=faceList(k,m.paving,true)
    for(let j=0;j<line.length-1;j++){
       const count=j===8?n:N,L=line[j],H=line[j+1]
       for(let i=0;i<N;i++){
          const a=floor(i*count/N),b=floor((i+1)*count/N)
          const q=[outer(i,L,N)]
          for(let h=a;h<=b;h++)q.push(outer(h,H,count))
          q.push(outer(i+1,L,N))
          panel(q,tones[j],j<4)
       }
       if(j===4)yield
    }
    mesh.close()
    yield
    // Sample beside the footplates, timber boxes and seat ends only.
    // The wide centre and lawn underlay retain large terrain triangles.
    const z=[-T,10.918,15.196,31.458,32.62]
    for(const [rows,r,w] of [[boxes,.518,.978],[lamps,.096,.492],[seats,.773,1.511]]){
       for(const [x,v] of rows)if(x>0&&x<8&&v> -T)z.push(v-w,v-r,v+r,v+w)
    }
    z.sort((a,b)=>a-b)
    for(const s of pair){
       mesh=faceList(k,m.paving,true)
       for(let j=0;j<line.length-1;j++){
          const a=s*line[j],b=s*line[j+1]
          if(j<4)strip(a,b,-T,32.62,tones[j],true)
          else if(j===8){
             const v=[-T,10.984,11.07,11.483,14.671,15.087,15.16,31.467,32.62]
             for(let h=1;h<v.length;h++)
                strip(a,b,v[h-1],v[h],h===3||h===5?0x818384:h===2||h===6?0xbdbab2:tones[j])
          }else for(let i=1;i<z.length;i++)strip(a,b,z[i-1],z[i],tones[j])
          if(j===5||j===7)yield
       }
       mesh.close()
       yield
    }
    // Darken the clipped lawn along the granite and the strip below
    // the evergreen hedge. Sample around each existing plane-tree foot
    // without a projected shadow card or a duplicate grass surface.
    const [,plane,first,last]=northTrees,axis=abs(plane[0])
    for(const lower of [false,true]){
       const U=lower?7.562:7.563,V=lower?15.716:15.715
       const X=[U,8.034,11.241,axis,14.369,V]
       const Z=lower?[15.363,15.817,first[1],19.371,27.489,last[1],30.813,31.235]:
          [-4.444,-3.409,6.94,plane[1],10.34,10.791]
       const shading=(x,z)=>{
          const edge=min(x-U,Z.at(-1)-z,lower?z-Z[0]:4)
          const stem=hypot(x-axis,lower?min(abs(z-first[1]),abs(z-last[1])):z-plane[1])
          const curb=.545+.455*clamp(edge/.437)
          const light=curb*(.478+.522*clamp((V-x)/1.212))*(.526+.474*clamp(stem/1.648))
          return mix(1,light,clamp((z+T)/1.035))
       }
       mesh=faceList(k,m.turf,true)
       for(const s of pair)for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
          strip(s*X[i-1],s*X[i],Z[j-1],Z[j],lower?0x557131:0x526d31,false,shading)
       }
       mesh.close()
       yield
    }
 }
 function* northern(k,m,lod){
    const far=lod===2,n=far?11:lod?18:33
    const anchor=[SX,SZ],outline=(w,end)=>[[-w,end],...Array.from({length:n+1},(_,i)=>[-w*cos(i*PI/n),-4.444-w*sin(i*PI/n)]),[w,end]]
    dress(k,m)
    parcel(k,m.paving,anchor,outline(15.989,32.62),.068,lod?0x98978e:null,-.247)
    yield
    if(!lod)yield* northFlags(k,m,n)
    else{
       for(let s of pair){
          parcel(k,m.turf,anchor,rectangle(11.639*s,23.299,4.077,7.936),.147,0x557131,far?.091:0)
          parcel(k,m.turf,anchor,rectangle(11.639*s,3.1735,4.076,7.6175),.147,0x526d31,far?.091:0,1)
       }
       yield
    }
    for(let i=0;i<n;i++){
       const a=PI*i/n,b=PI*(i+1)/n,P=(t,r)=>[-r*cos(t),-4.444-r*sin(t)]
       parcel(k,m.turf,anchor,[P(a,15.712),P(b,15.712),P(b,7.571),P(a,7.571)],.147,0x526d31,far?.091:0,10)
    }
    yield
    extension(k,m,lod,true)
    yield
    if(!far)northCurb(k,m,n)
    if(!lod){
       yield
       northRope(k,m)
    }
    yield
    k.group(0,plazaY(),0,0,()=>schedule(k,'Pedestal',pedestal(k,m,lod)))
    yield
    const quality=lod?0:k.eco?1:2
    if(far){
       const low=foundry(k,0)
       low.oval(-.24,plazaY()+5.557,-.119,.621,.72,1.537,gold,0,0,0,8)
       low.oval(-.237,plazaY()+6.629,.974,.34,.917,.476,honey,.31,0,0,6)
       low.oval(-.22,plazaY()+6.187,-.12,.381,1.431,.462,honey,0,0,0,7)
       low.oval(.674,plazaY()+5.251,2.128,.416,1.43,.49,honey,0,0,0,6)
       for(let z of [-1.133,.782])low.rod([-.167,plazaY()+5.282,z],[-.263,plazaY()+3.448,1.55*z],.133,gold)
       low.emit(m.gold)
    }else for(let model of [cavalry,general,victory]){
       const F=foundry(k,quality,false,lod?0:1184)
       yield*F.frameSteps(0,plazaY()+3.418,0,0,0,0,()=>model(F))
       if(!lod)yield
       yield*F.emitPages(m.gold)
    }
    yield* furnishing(k,m,lod,true)
 }
 // The two island plans differ. The north is an open lawn with smaller
 // corner trees, the south has the paired allées. Keep the surveyed tree
 // in the back arc and reserve the full width of the 59th Street crossing.
 const northTrees=[],boxes=[],lamps=[],seats=[],hedges=[],ropeRows=[]
 for(let s of pair){
    for(let [i,v] of [-5.821,8.841,17.417,29.516].entries())
       northTrees.push([s*12.854,v,8.042+.675*cos(i*1.47+s)])
    ropeRows.push([-3.786,-2.294,-.652,1.072,2.752,4.364].map(v=>[s*5.286,v]))
    for(let v of [9.78,16.132,22.979,30.165])boxes.push([s*7.047,v])
    for(let v of [-6.84,7.17,28.033])lamps.push([s*6.984,v])
    for(let v of [2.557,19.412,25.274])seats.push([s*6.698,v,0,-s*PI/2,.451])
    for(let v of [-6.411,6.772,17.563,27.88])seats.push([s*16.683,v,0,s*PI/2,.451])
    for(let [v,l] of [[1.992,16.992],[23.295,15.253]])hedges.push([s*15.307,v,l])
 }
 function northInit(k){
    init(k)
    for(let seat of seats)seat[2]=northGrade(seat[0],seat[1])+(abs(seat[0])<15.98?.068:0)
 }
 function northWalk(x,z){
    if(onApron(x,z,apronN))return northGrade(x,z)-.112
    if(!northShape(x,z))return null
    const g=northGrade(x,z)
    for(let j=2;j>=0;j--)if(inside(x,z,...courses[j]))return plazaY()+courses[j][2]
    if(upperBed(x,z)||lowerBed(x,z))return g+.147
    return g+.068
 }
 function northBlock(x,z){
    if(onApron(x,z,apronN))return onStone(x,z,blocksN)
    if(abs(x)>18||abs(z)>34)return false
    if(inside(x,z,2.36,3.92))return true
    if(ropeRows.some(row=>row.some(([u,v])=>hypot(x-u,z-v)<.133)))return true
    if(northTrees.some(([u,v])=>hypot(x-u,z-v)<.328))return true
    if(seats.some(([u,v])=>abs(x-u)<.411&&abs(z-v)<1.042))return true
    if(boxes.some(([u,v])=>abs(x-u)<.697&&abs(z-v)<.678))return true
    if(lamps.some(([u,v])=>hypot(x-u,z-v)<.211))return true
    return hedges.some(([u,v,L])=>abs(x-u)<.48&&abs(z-v)<L*.5)
 }
 // Small oval privet leaves follow a woody stem. The directional tips
 // and varied angles keep a clipped hedge legible from arm’s length.
 function privet(k,m){
    if(m.privet)return m.privet
    const rng=k.rng(312995)
    const map=k.tex(256,256,(g,w,h)=>{
       const palette=['#3e5323','#4a6028','#5b712b','#617f32','#7d8e3b','#81954d','#8c9f43']
       for(let i=0;i<41;i++){
          const a=rng()*tau,d=sqrt(rng())*93,x=128+d*sin(a),y=139+d*cos(a)
          const tilt=(rng()-.5)*1.12,f=.754+.55*rng()
          g.save()
          g.translate(x,y);g.rotate(tilt);g.scale(f,f)
          g.beginPath();g.moveTo(0,18);g.lineTo(0,-19)
          g.lineWidth=1.4;g.strokeStyle='#574832';g.stroke()
          for(let j=0;j<9;j++){
             const side=j%2?1:-1
             const c=clamp(floor((.461+.481*rng()+j*.041+.154*sin(a)-.267)*palette.length),0,palette.length-1)
             g.save();g.translate(0,17-j*4);g.rotate(side*(.26+rng()*1.08))
             const r=7+4*rng()
             g.fillStyle=palette[c]
             g.beginPath();g.ellipse(0,-r,4+rng(),r,0,0,tau);g.fill()
             g.beginPath();g.moveTo(0,-.11*r);g.lineTo(0,-1.56*r)
             g.lineWidth=1.14;g.strokeStyle='rgba(193,196,102,.45)';g.stroke()
             g.restore()
          }
          g.restore()
       }
    })
    map.anisotropy=4
    m.privet=new k.T.MeshStandardMaterial({map,side:k.T.DoubleSide,alphaTest:.34,roughness:.789,vertexColors:true})
    return m.privet
 }
 function cutSprigs(k,m,beta,lean,h,fine,clipped=false){
    const R=k.rng(20171+floor((beta+41.714)*1068))
    facets(k,privet(k,m),q=>{
       for(let layer=0;layer<2;layer++){
          const count=layer?(fine?78:44):fine?103:66
          for(let j=0;j<count;j++){
             const t=(j+.271)/count,a=j*2.399983+beta+.184*(R()-.5)
             const taper=.663-.221*t-.284*pow(t,2.52)
             const radius=taper*(.86+.15*R())*min(1,.638+t*3.34)*(clipped?.871:1)
             const width=(.287+.092*R())*(fine?1:1.218)*(clipped?.66:1)
             const high=(.279+.081*R())*(fine?1:1.29)*(clipped?.708:1)
             const yaw=a+(layer?1.248:.698)*(R()-.5),roll=.497*R()-.266
             const slope=.196-.416*t-.649*t**3+.255*(R()-.5)
             const p=(u,v)=>{
                const h0=width*(2*u-1),v0=high*(2*v-1)
                const dy=v0*cos(roll)+h0*sin(roll),du=h0*cos(roll)-v0*sin(roll)
                return [lean*t+radius*sin(a)+du*cos(yaw)+dy*slope*sin(yaw),
                  1.275+t*(h-.246)+dy,
                  radius*cos(a)-du*sin(yaw)+dy*slope*cos(yaw)+.027*sin(beta),u,v]
             }
             const tone=clipped?(t<.246?0x999d8e:t<.63?0xc2c6ad:0xe4e8d1):(t<.246?0xb7baa8:t<.63?0xd7dbc5:0xf0f0dd)
             q(p(0,0),p(1,0),p(1,1),p(0,1),tone)
          }
       }
    })
 }
 function furniture(k,m,fine,north=false){
    const {box,group,rod}=k
    const black=0x262722,green=0x1f3930,trim=0x4c4d41,patina=0x504c3a
    const beam=(p,q,r,c,n=5)=>rod(...p,...q,r,c,n)
    function lamp(x,y,z){
       group(x,y,z,0,()=>{
          rod(0,-.117,0,0,.213,0,.181,black,9)
          rod(0,.189,0,0,.548,0,.129,black,9)
          rod(0,.421,0,0,3.863,0,.069,black,8)
          for(let [h,r] of [[.219,.152],[.552,.117],[.628,.094],[3.417,.091],[3.736,.116],[3.806,.151],[4.383,.261],[4.437,.197],[4.486,.146],[4.533,.078]]){
             rod(0,h-.025,0,0,h+.024,0,r,black,8)
          }
          facets(k,m.matte,q=>{
             const v=(a,h,r)=>[sin(a)*r,h,cos(a)*r]
             for(let i=0;i<6;i++){
                const a=i*PI/3,b=(i+1)*PI/3
                const A=v(a,3.826,.117),B=v(b,3.826,.117),D=v(a,4.362,.224),E=v(b,4.362,.224)
                q(A,B,E,D,i%2?0xf0ead7:0xd9d4c2)
                beam(A,D,.018,black)
             }
          })
          rod(0,4.54,0,0,4.626,0,.028,trim,6)
       })
    }
    function bench([x,z,y,yaw],finish=green){
       group(x,y,z,yaw,()=>{
          for(let i=-2;i<=2;i++)box(0,.423+.003*i*i,.101*i,1.968,.044,.089,finish)
          for(let j=0;j<4;j++)box(0,.537+j*.103,-.244-.019*j,1.972,.094,.036,finish,0,-.169)
          for(let s of pair){
             const u=s*.794
             box(u,.368,0,.063,.071,.593,black)
             for(let b of pair){
                beam([u,.381,.14*b],[u,-.066,.235*b],.031,black)
                // Seat height stays level. Each iron foot bears on its
                // own patch of sloping flagstone, including the outer path.
                const h=north?northGrade(x+u*cos(yaw)+b*.226*sin(yaw),
                   z+b*.226*cos(yaw)-u*sin(yaw))+(abs(x)<15.98?.068:0)-y:0
                box(u,h+.016,b*.226,.109,north?.036:.032,.147,black)
             }
             const back=[u,.861,-.316],grip=[u,.639,.203]
             beam([u,.349,-.204],back,.036,black)
             beam([u,.646,-.254],grip,.031,black)
             beam(grip,[u,.413,.177],.034,black)
             if(fine)for(let j=0;j<4;j++)rod(u,.541+j*.103,-.231-.019*j,u,.541+j*.103,-.216-.019*j,.009,patina,5)
          }
          box(0,.793,-.265,.184,.056,.011,0xa58a5c,0,-.16)
       })
    }
    // The rolled caps, feet and rails of the square Versailles cases are
    // part of their original footprint. Recess the darker vertical staves
    // behind diagonal braces. Open-backed sections avoid hidden faces.
    function zinc(){
       const P=k.plane,L=k.section,casework=0x464f46
       L(0,.451,0,1.129,.887,1.129,0x29352f,51)
       L(0,.902,0,1.156,.089,1.156,casework,51)
       L(0,.09,0,1.156,.137,1.156,casework,55)
       P(0,.937,0,1.152,1.152,0x27221a,0,-PI/2)
       for(let j=0;j<4;j++)group(0,0,0,j*PI*.5,()=>{
          L(-.541,.462,.544,.095,1.01,.096,0x4c5246,51)
          L(-.541,.969,.544,.129,.059,.124,0x655f4a,55)
          L(0,.949,.541,.966,.041,.139,0x686d60,20)
          P(0,.828,.573,.98,.054,0x1c2825)
          for(let i=-2;i<=2;i++)P(i*.164,.49,.571,.011,.659,0x19241d)
          for(const s of pair){
             L(0,.496,.589+s*.005,1.193,.063,.049,0x4e584c,28,0,0,s*.601)
             P(s*.541,.745,.596,.029,.029,0x898577)
             P(s*.541,.208,.596,.029,.029,0x847f6e)
          }
          P(0,.494,.626,.046,.046,0x817b67)
       })
    }
    function boxwood(x,y,z,border,j){
       group(x,y,z,0,()=>{
          if(north)zinc()
          else{
             box(0,.456,0,1.128,.936,1.134,0x3c362b)
             box(0,.892,0,1.19,.111,1.194,trim)
             box(0,.087,0,1.17,.126,1.194,trim)
             for(let j=0;j<4;j++)group(0,0,0,j*PI*.5,()=>{
                box(-.532,.454,.556,.089,.973,.093,trim)
                for(let s of pair)box(0,.49,.586,1.193,.069,.047,trim,0,0,s*.601)
                box(-.523,.956,.517,.113,.044,.121,patina)
             })
          }
          rod(0,.937,0,0,1.583,0,.056,0x503b29,7)
          // A clipped taper with a ragged crown and irregular fringes.
          // Tilt individual courses and vary their width independently.
          const crown=foundry(k,fine?2:1)
          const beta=3.717*j+sin(x*.283+z),lean=.049*sin(beta)
          const h=1.896+.154*sin(1.77*beta)
          crown.sheet(fine?22:15,fine?15:10,(u,t)=>{
             const a=u*tau,taper=.631-.187*t-.297*pow(t,2.46)
             const shell=1.+.04*sin(a*3.+beta)+.037*cos(a*8.+t*9.61)+.036*sin(a*5.-t*27.+beta)
             const r=.814*taper*shell*min(1,.024+5.67*t)*min(1,.022+13.17*(1.-t))
             return [r*sin(a)+lean*t,1.179+t*h+.059*sin(14.*a+8.41*t)*r,r*cos(a)+.044*sin(3.877*t+beta),.713+.624*t+.131*sin(5.02*a+8.39*t)]
          },0x364417,true)
          crown.emit(m.matte)
          // The clipped topiary already has a separate twig mesh. Keep
          // large laurel sprays on the low hedge outside the avenue.
          cutSprigs(k,m,beta,lean,h,fine,north)
          if(border&&!north){
             const count=2
             for(let i=0;i<count;i++){
                const t=i/(count-1),ang=t*4.75+beta
                const wide=1.425-.563*t-.064*t*t
                border.add('laurel',lean*t,1.153+t*(h-.429),.027*sin(ang),
                   wide,(fine?.832:.921)-.163*t,0x9cac77,{yaw:ang,aspect:.99})
             }
          }
       })
    }
    return {lamp,bench,boxwood}
 }
 function* furnishing(k,m,lod,north){
    const trees=k.world?.motion?.t,near=!lod,far=lod===2
    const grade=north?northGrade:southGrade
    const rows=north?northTrees:southTrees
    if(trees?.planted){
       const batch=rows.map(([x,z,h],j)=>[x,grade(x,z)+(north?.136:.081),z,h,h*.36,.236,6,j*6.743])
       trees.planted(batch,{name:north?'Grand Army Plaza':'Pulitzer Fountain',far:!near})
    }
    if(north&&!far){
       const u=6.445,v=-16.41,g=grade(u,v)
       k.rod(u,g+.113,v,u,g+.36,v,.154,0x453629,9)
    }
    yield
    if(far)return
    const chairRows=north?seats:southSeats,lights=north?lamps:southLamps,
       pots=north?boxes:southPots,rowsOfShrubs=north?hedges:southHedges
    const fine=near&&!k.eco
    const furn=furniture(k,m,fine,north)
    for(let [x,z] of lights){
       const y=grade(x,z)+.068
       if(near)furn.lamp(x,y,z)
       else k.box(x,y+1.985,z,.163,4.031,.163,0x2e2f2a)
    }
    yield
    for(let [i,p] of chairRows.entries()){
       if(near)furn.bench(p)
       else k.box(p[0],p[2]+.503,p[1],.418,.306,1.926,0x28463d)
       if(near&&i%7===6)yield
    }
    const border=near&&window.CityBotanical?.(k,{name:'Grand Army Plaza shrubs',seed:north?9122:1634,fine:false})
    for(let [j,[x,z]] of pots.entries()){
       const y=grade(x,z)+.067
       if(near)furn.boxwood(x,y,z,border,j)
       else {
          k.box(x,y+.442,z,1.151,.941,1.165,0x423e33)
          k.sphere(x,y+2.054,z,.527,1.102,.556,0x3c4c1a)
       }
       if(near&&j%2===1)yield
    }
    const R=k.rng(north?10422:271)
    for(let [x,z,length] of rowsOfShrubs){
       const n=ceil(length/.864)
       for(let i=0;i<n;i++){
          const v=z+length*((i+.5)/n-.5),y=grade(x,v)
          if(border){
             const w=1.213+.137*R()
             border.add('laurel',x,y+.096,v,w,.761+.074*R(),0x9eaf80)
             k.box(x,y+.31,v,.384,.344,length/n-.089,0x253419)
             if(!i||i===n-1)border.add('laurel',x,y+.079,v+(i?.28:-.28),.931,.698,0x879262)
          }
          else k.box(x,y+.321,v,.834,.627,length/n,0x34532a)
       }
    }
    if(border)border.flush()
 }
 // Pulitzer Fountain. Relative to the plaza floor. The second pair in
 // each plan defines the chord of the shallow front segmental arc.
 const ledges=[.358,.662,.969,1.932,2.911,5.791]
 const fill=ledges.map((h,j)=>h-[.074,.083,.097,.109,.111,.034][j])
 // Front edges fitted to the 2017 relief, then checked against
 // the frontal June 2026 view. The three depths do not share a
 // single offset from the much taller circular stonework.
 const blades=[[-13.989,8.194,2.096],[-9.284,6.827,2.248],[-4.899,5.887,2.501]]
 const spans=[10.955,10.647,10.335],rear=1.431
 const arc=(j,x)=>{
    const [z,w,rise]=blades[j]
    if(abs(x)>=w)return z
    const r=.5*(w*w/rise+rise)
    return z+(r-rise)-sqrt(max(0,r*r-x*x))
 }
 // Central shells follow the tangent. The outer ones sit on the
 // straight end of the same lip, facing the Plaza rather than sideways.
 // Their jets and the pressure waves below use one impact coordinate.
 const scuppers=[null,[4.274,9.842],[2.758,9.534]].map((row,j)=>row?.map(x=>{
    const [edge,w,h]=blades[j],a=x>w?PI:PI-Math.asin(x*2*h/(w*w+h*h))
    const z=x>w?edge:arc(j,x)
    return {x,z,a,impact:[x+1.034*sin(a),z+1.034*cos(a)].map(n=>n.toFixed(5)).join(',')}
 }))
 const risers=6,rise=.154,landing=risers*rise
 const first=11.157,tread=.448
 const dais=first-(risers-1)*tread
 const postRadius=6.345
 const limestone=0xc7c5ba,fresh=0xd6d5ce,pale=0xe2e1d9,wet=0x938e81,lower=0x736e64
 const waterTint=0x998f70,runTint=0xcfdfdd
 const pulitzerY=()=>southGrade(0,0)+.069
 function course(k,m,levels,n=20,yaw=0,start=0,sweep=tau,joints=false,first=0,stop=n){
    facets(k,m,q=>{
       for(let i=first;i<stop;i++){
          const a=yaw+start+sweep*i/n,b=yaw+start+sweep*(i+1)/n
          const P=(j,t)=>[levels[j][0]*sin(t),levels[j][1],levels[j][0]*cos(t)]
          for(let j=1;j<levels.length;j++){
             const c=levels[j][2]
             if(levels[j][0]<.0001)q(P(j-1,a),P(j-1,b),P(j,a),null,c)
             else if(joints&&i>0&&i%2===0){
                // A narrow mortar joint replaces the start of each pair
                // of tread stones and follows its nosing around the step.
                const r=a+.00094
                q(P(j-1,a),P(j-1,r),P(j,r),P(j,a),0x796f64)
                q(P(j-1,r),P(j-1,b),P(j,b),P(j,r),c)
             }else q(P(j-1,a),P(j-1,b),P(j,b),P(j,a),c)
          }
       }
    })
 }
 function* basin(k,m,lod){
    const far=lod===2,near=!lod
    const xxx=new Set([0,.758,2.13,3.57,4.55,5.219,9.369,9.889])
    for(const row of blades)xxx.add(row[1])
    for(const ports of scuppers)if(ports)for(const p of ports)xxx.add(p.x)
    if(near)for(let i=1;i<=13;i++)xxx.add(i*.557)
    const grid=Array.from(xxx).sort((a,b)=>a-b)
    const wm=far?m.matte:m.water
    // Return each outside wall all the way to grade. Water covers
    // the central tiers, while the sides are exposed to the visitor.
    // Separate troughs share a watertight wall, one rolled edge and
    // the same cosine arc at every stone and water rim.
    for(let j=0;j<3;j++){
       const y=ledges[j],W=spans[j],h=fill[j]
       const list=grid.filter(v=>v<W-.337)
       const xvals=[...list.slice(1).reverse().map(x=>-x),...list]
       const levels=near?[
          [.034,-.108,lower],[.034,.09,0x77746c],[.034,y-.158,0xafaea7],
          [.024,y-.134,limestone],[-.021,y-.112,fresh],[-.034,y-.067,limestone],
          [-.021,y-.031,pale],[.019,y-.01,fresh],[.061,y,limestone],
          [.242,y,fresh],[.273,y-.034,pale],[.275,h-.029,wet]
       ]:[[-.021,-.108,lower],[-.021,y,limestone],[.275,y,fresh],[.275,h-.027,wet]]
       facets(k,m.stone,q=>{
          function ridge(columns){
             let older
             for(let get of columns){
                const next=levels.map(([d,v])=>get(d,v))
                if(older)for(let p=1;p<levels.length;p++)q(older[p-1],next[p-1],next[p],older[p],levels[p][2])
                older=next
             }
          }
          const left=j<2?blades[j+1][0]+.016:rear
          const wall=(x,d,v)=>[x,v,arc(j,x)+d]
          ridge([
             (d,v)=>[-W+d,v,left],(d,v)=>[-W+d,v,blades[j][0]+d],
             ...xvals.map(x=>(d,v)=>wall(x,d,v)),
             (d,v)=>[W-d,v,blades[j][0]+d],(d,v)=>[W-d,v,left]
          ])
          for(let s of pair){
             const x=s*W
             if(j<2)q([x-s*.334,-.088,left],[x,-.088,left],[x,y-.009,left],[x-s*.334,y-.009,left],limestone)
          }
       })
       facets(k,wm,q=>{
          const r=W-.261
          const xx=[-r,...xvals,r]
          for(let i=1;i<xx.length;i++){
             const a=xx[i-1],b=xx[i],p=x=>[x,h,arc(j,x)+.266]
             const t=x=>[x,h,j<2?arc(j+1,x)+.047:rear-.029]
             q(p(a),t(a),t(b),p(b),waterTint)
          }
       })
       if(near&&j===2){
          // Running scroll carved below the outer coping. On each side
          // the last curl disappears under the cornucopia pedestal.
          const x=W-.027,Y=y-.261,z0=blades[j][0]+.119,z1=-.347,n=17
          for(let side of pair){
             const F=foundry(k,0)
             for(let b of pair)F.rod([side*x,Y+b*.094,z0],[side*x,Y+b*.094,z1],.012,fresh,5)
             for(let i=0;i<n;i++){
                const z=mix(z0,z1,(i+.5)/n),r=(z1-z0)*.5/n
                const line=[[side*x,Y-.056,z-r,.011]]
                for(let f=0;f<=12;f++){
                   const t=f/12,a=(t*1.191-.319)*tau,d=.113-.09*t
                   line.push([side*x,Y+.787*d*cos(a),z+.029+d*sin(a),.014-.006*t])
                }
                F.tube(line,i%3?0xad9f8c:0xb2a390,5,[1,0,0])
             }
             F.emit(m.stone)
             yield
          }
       }
       if(near)yield
    }
    for(let s of pair){
       // Two masonry shoulders behind the side water, below the chains.
       const u=s*5.15
       k.box(u,.445,rear,10.303,.948,.173,limestone)
    }
 }
 function* circular(k,m,lod){
    const near=!lod,far=lod===2,wm=far?m.matte:m.water
    const {rod,box}=k
    for(let [i,w,n] of [[3,5.501,20],[4,4.03,16]]){
       const top=ledges[i],h=fill[i-1]
       const shape=near?[
          [w+.067,h-.057,lower],[w+.067,h+.036,lower],[w+.036,h+.076,wet],[w,h+.11,limestone],
          [w,top-.184,limestone],[w+.017,top-.131,fresh],[w+.054,top-.102,pale],
          [w+.059,top-.053,limestone],[w+.027,top-.013,pale],[w-.011,top,fresh],
          [w-.186,top,fresh],[w-.202,top-.021,pale],[w-.202,fill[i]-.011,wet]
       ]:[[w,h-.06,wet],[w,top-.099,limestone],[w+.052,top,fresh],[w-.201,top,fresh],[w-.201,fill[i]-.017,wet]]
       if(!near)course(k,m.stone,shape,n,PI/n)
       else{
          // Replace each flat field with its own recessed tablet. The
          // returns join the rings exactly, without a second face behind.
          course(k,m.stone,shape.slice(0,4),n,PI/n)
          course(k,m.stone,shape.slice(4),n,PI/n)
          const d=w*cos(PI/n),half=w*sin(PI/n),lo=shape[3][1],hi=shape[4][1]
          const bead=[[0,0],[.046,0,0xb4aa98],[.06,.011,0xc5bbad],[.074,.016,fresh],
             [.083,.016,pale],[.101,.002,0x978e7e],[.112,.001,limestone]]
          facets(k,m.stone,q=>{
             for(let j=0;j<n;j++){
                const a=tau*j/n,S=sin(a),C=cos(a)
                let last
                for(const [r,z,tint]of bead){
                   const point=(s,h)=>[S*(d+z)+C*(half-r)*s,h,C*(d+z)-S*(half-r)*s]
                   const row=[point(-1,lo+r),point(1,lo+r),point(1,hi-r),point(-1,hi-r)]
                   if(last)for(let b=0;b<4;b++){
                      const k=(b+1)%4
                      q(last[b],last[k],row[k],row[b],tint)
                   }
                   last=row
                }
                q(...last,[0xc4c2b9,0xceccc4,0xc5c4bf,0xcac9c1][j%4])
             }
          })
          if(i===3)yield
       }
       course(k,wm,[[w-.191,fill[i]],[0,fill[i],waterTint]],n,PI/n)
       if(far)continue
       if(near)yield
       for(let j=0;j<n;j++)k.group(0,0,0,tau*j/n+PI/n,()=>{
          box(0,(top+h)/2,w-.015,.162,top-h-.177,.109,fresh)
          if(!near)return
          box(0,h+.141,w,.214,.077,.126,fresh)
          box(0,top-.146,w,.221,.102,.148,pale)
          box(0,top-.123,w+.092,.145,.076,.186,wet)
          box(0,top-.156,w+.124,.129,.053,.194,fresh)
          for(let s of pair){
             rod(.076*s,top-.168,w+.054,.083*s,top-.095,w+.201,.028,pale,6)
             rod(.072*s,top-.237,w+.018,.068*s,top-.167,w+.088,.017,limestone,6)
          }
       })
       yield
    }
    // Fluted stem with a lantern-like carved waist supports the shell.
    const y=ledges[5]
    const tulip=[
       [1.153,fill[4]-.055,lower],[1.169,2.937,limestone],[1.205,2.985,limestone],
       [1.203,3.049,fresh],[.831,3.114,limestone],[.748,3.173,wet],
       [.838,3.237,limestone],[.851,3.298,fresh],[.772,3.352,pale],
       [.618,3.451,limestone],[.579,4.117,limestone],[.542,4.223,pale],
       [.443,4.348,fresh],[.442,4.506,limestone],[.491,4.544,fresh],
       [.636,4.588,wet],[.639,4.663,fresh],[.857,4.716,limestone],
       [1.235,4.901,limestone],[1.733,5.313,fresh],[1.892,5.429,fresh],
       [1.981,5.582,pale],[2.063,5.623,limestone],[2.083,5.694,fresh],
       [2.057,5.743,pale],[1.997,y,pale],[1.893,y,fresh],[1.88,fill[5]-.048,wet]
    ]
    course(k,m.stone,near?tulip:[tulip[0],tulip[7],tulip[8],tulip[12],tulip[14],tulip[17],tulip[21],tulip[24],tulip[26],tulip[27]],near?40:14)
    course(k,wm,[[1.911,fill[5]],[0,fill[5],waterTint]],near?40:14)
    const altar=[
       [.349,fill[5]-.055,lower],[.34,y+.147,fresh],[.413,y+.234,limestone],
       [.397,y+.721,limestone],[.322,y+.812,pale],[.332,y+.877,wet],
       [.315,y+.923,0x514333],[0,y+.93,0x453c34]
    ]
    course(k,m.stone,altar,near?22:10)
    if(!near)return
    yield
    const F=foundry(k,k.eco?1:2,false,1184)
    for(let i=0;i<32;i++){
       const a=tau*i/32
       const off=(j,s=0)=>{
          const [r,h]=tulip[j],u=a+s
          return [(r-.003)*sin(u),h,(r-.003)*cos(u),.018]
       }
       F.tube([off(15),off(16),off(17),off(18),off(19),off(20),off(21)],fresh,5)
    }
    for(let i=0;i<6;i++){
       const n=i*PI/3
       F.group(0,y+.506,0,n,0,0,()=>{
          F.tube([[0,.026,.408,.041],[0,-.085,.426,.028],[0,-.138,.431,.014]],fresh,6)
          F.oval(0,.067,.394,.055,.083,.024,pale)
          for(let j=0;j<9;j++){
             const a=PI/3*(j+.61)/9,r=.404
             F.oval(sin(a)*r,.123-.179*sin(a*3),cos(a)*r,.047,.021,.026,limestone,0,a,.542*cos(a*3),6)
          }
       })
    }
    yield
    yield*F.emitPages(m.stone)
 }
 function* rearTerrace(k,m,lod){
    const near=!lod,far=lod===2
    const n=near?48:far?14:23
    const profile=[[first,-.076,lower]]
    for(let i=0;i<risers;i++){
       const r=first-tread*i,y=rise*(i+1)
       if(i)profile.push([r,y-rise,limestone])
       if(near)profile.push([r,y-rise+.019,0x807969],[r,y-.037,0xb2a997],[r+.024,y-.027,fresh],[r+.024,y-.014,fresh],[r+.007,y,pale])
       else profile.push([r,y+.001,fresh])
    }
    profile.push([0,landing,limestone])
    // Preserve the absolute arc index so paired joints and normals
    // still meet when the rear stair takes several terrain updates.
    for(let i=0;i<n;i+=near?12:n){
       const end=near?min(n,i+12):n
       k.group(0,0,rear,0,()=>course(k,m.stone,profile,n,0,-PI/2,PI,near,i,end))
       if(end<n)yield
    }
    // The parapet follows the water, so the upper landing and the six
    // broad treads remain a continuous place to sit or walk.
    if(far)return
    yield
    const F=foundry(k,k.eco?1:2,false,1184)
    const seams=10
    let prev
    for(let i=0;i<=seams;i++){
       const a=(i/seams-.5)*PI
       const x=postRadius*sin(a),z=rear+postRadius*cos(a)
       k.group(x,landing,z,a,()=>{
          k.box(0,.372,0,.292,.78,.306,limestone)
          k.box(0,.066,0,.346,.128,.351,fresh)
          if(near){
             k.box(0,.703,0,.318,.104,.332,limestone)
             k.box(0,.778,0,.366,.062,.354,fresh)
             k.box(0,.819,0,.284,.047,.289,pale)
             k.box(0,.38,.153,.171,.436,.011,0x988d77)
             k.box(0,.38,.163,.15,.417,.015,fresh)
          }
       })
       if(prev){
          const [X,Z]=prev
          if(near){
             const count=k.eco?8:16
             const p=t=>[mix(X,x,t),landing+.644-.896*t*(1-t),mix(Z,z,t)]
             F.tube(Array.from({length:count+1},(_,j)=>[...p(j/count),.018]),0x2c2a25,4)
             if(!k.eco)for(let j=2;j<count-1;j++){
                const w=(x-X)/count,d=(z-Z)/count,t=(j+.5)/count,A=p(t)
                F.hoop(...A,.086,.028,.011,0x302d29,7,j%2?1.413:0,atan2(-d,w),atan2(.896*(2*t-1)/count,hypot(w,d)))
             }
          }else k.rod(X,landing+.516,Z,x,landing+.516,z,.023,0x312d28,4)
       }
       prev=[x,z]
       if(near&&!(i%3))yield
    }
    if(near)yield*F.emitPages(m.iron)
    for(let s of pair){
       const x=s*9.614
       k.group(x,0,.979,0,()=>{
          const y=1.308
          // The projecting stone bands, lip and receding foot meet at
          // shared corners, including the return beside each spillway.
          if(near)facets(k,m.stone,q=>{
             const bands=[[1.151,1.318,-.031],[1.151,1.318,.156],[1.142,1.309,.191],
                [1.087,1.265,.214],[1.067,1.241,.226],[1.067,1.241,.98],[1.073,1.249,1.081],
                [1.121,1.293,1.116],[1.138,1.315,1.17],[1.138,1.315,1.219],[1.116,1.295,1.244],
                [1.078,1.273,1.257],[1.065,1.264,1.31],[0,0,1.31]]
             let prev
             for(let i=0;i<bands.length;i++){
                const [w,d,h]=bands[i],row=[[-w,h,-d],[w,h,-d],[w,h,d],[-w,h,d]]
                const c=i<4?0x999488:i===6||i===7?0x827e73:i===8||i===10?0xd2cfc5:0xc5c1b5
                if(prev)for(let k=0;k<4;k++){
                   const n=(k+1)%4
                   q(prev[k],prev[n],row[n],w?row[k]:null,c)
                }
                prev=row
             }
          })
          else{
             k.box(0,.551,0,2.135,1.126,2.482,limestone)
             k.box(0,.094,0,2.295,.206,2.613,fresh)
             k.box(0,1.174,0,2.256,.169,2.619,fresh)
             k.box(0,1.277,0,2.136,.066,2.541,limestone)
          }
          if(!near){
             k.sphere(-s*.045,y+.61,0,.792,.62,.507,pale)
             k.rod(s*.253,y+.192,0,s*.697,y+1.57,0,.359,pale,8)
          }else{
             for(let b of pair){
                k.box(0,.669,b*1.24,1.792,.728,.026,0xa79d8e)
                k.box(0,.669,b*1.263,1.747,.681,.034,0xc5bfb3)
             }
             k.group(0,y,0,-s*PI/2,()=>schedule(k,'Cornucopia',horn(k,m)))
          }
       })
       if(near)yield
    }
 }
 // The horns of plenty face one another, above paired shell spouts.
 function* horn(k,m){
    const pale=0xdedfd9,fresh=0xd1d1ca,limestone=0xbabbb2,wet=0x929188
    const F=foundry(k,k.eco?1:2,false,1184)
    const {group,tube,oval,hoop,sheet,fine}=F
    const n=fine?14:10
    oval(0,.087,0,.577,.107,.887,limestone,0,0,0,n)
    oval(0,.154,.037,.526,.112,.797,fresh,0,0,0,n)
    const stem=[[0,.248,.283,.303,.498],[0,.306,.059,.379,.481],
          [0,.447,-.266,.363,.439],[0,.711,-.53,.363,.384],
          [0,1.026,-.69,.365,.421],[0,1.369,-.744,.423,.436],
          [0,1.608,-.752,.493,.492],[0,1.651,-.752,.521,.522]]
    tube(stem,pale,n,[1,0,0],2)
    // A cut channel follows each rib from the foot into a leaf point.
    // Match the moving section of the curved horn rather than rotating
    // a straight cylinder through the shoulder.
    for(let j=0;j<n;j++){
       const a=tau*j/n,c=cos(a),s=sin(a),row=[]
       for(let i=0;i<6;i++){
          const [,y,z,r,d]=stem[i],u=stem[max(0,i-1)],v=stem[i+1]
          const dy=v[1]-u[1],dz=v[2]-u[2],f=(d-.009)*c/hypot(dy,dz)
          row.push([(r-.009)*s,y+dz*f,z-dy*f,[.009,.023,.041,.04,.035,.005][i]])
       }
       tube(row,j%2?fresh:pale,fine?6:5,null,2)
    }
    yield
    hoop(0,1.628,-.752,.529,.511,.044,fresh,19,PI/2)
    oval(0,1.651,-.752,.454,.015,.453,0xb1a994,0,0,0,n)
    oval(0,.557,.219,.352,.363,.557,fresh,0,0,0,n)
    yield
    // Ram, muzzle, eye ridges and recurved horn folds.
    tube([[0,.571,.507,.244,.247],[0,.801,.563,.263,.241],[0,.971,.592,.205,.214],
          [0,1.011,.737,.188,.235],[0,.949,.851,.166,.171],
          [0,.829,.977,.11,.128],[0,.781,1.069,.097,.094]],pale,n,[1,0,0],2)
    for(let s of pair){
       oval(s*.103,.801,1.031,.043,.038,.049,limestone,.044,0,0,6)
       oval(s*.159,1.012,.847,.051,.029,.041,wet,0,s*.278,0,7)
       oval(s*.143,1.061,.812,.072,.026,.065,fresh,0,s*.364,-.211,7)
       tube([[s*.113,1.168,.705,.097],[s*.246,1.187,.642,.076],
          [s*.311,1.092,.582,.081],[s*.332,.937,.635,.069],
          [s*.282,.944,.728,.063],[s*.281,1.034,.699,.027]],
          fresh,7,[1,0,0],2)
       // A separate receding fan of carved feathers follows each shoulder.
       const wing=(u,v)=>[s*(.291+.154*u+.053*sin(v*PI)),
         .588+.296*u+.716*u*u-(.123+.652*u)*v,.455-.955*u+.164*v]
       sheet(13,4,wing,fresh)
       // Stagger overlapping rows down the shoulder. The top feathers
       // sweep into a returning volute rather than ending in points.
       for(let row=0;row<(fine?3:2);row++){
          const count=9-row*2
          for(let i=0;i<count;i++){
             const t=(i+.56+row*.25)/(count+.27),v=.738-.303*row
             const [x,y,z]=wing(t,v)
             const r=.067-.009*row,span=.198+.072*t-.031*row,u=x+s*(.033+.018*row)
             tube([[u,y,z,r*.738,.029],[u+s*.022,y-.053,z+.091,r,.041],
                [u+s*.026,y-.092,z+.158,r*.92,.042],[u+s*.013,y-.112,z+span,r*.36,.021]],
                i%2?pale:fresh,6,[0,1,0])
          }
       }
       tube([[s*.287,.583,.491,.043],[s*.381,.779,.159,.064],
          [s*.43,1.046,-.141,.071],[s*.461,1.389,-.337,.074],
          [s*.476,1.602,-.489,.082],[s*.478,1.623,-.61,.069],
          [s*.455,1.529,-.675,.064],[s*.456,1.471,-.592,.034]],fresh,7,[1,0,0],2)
       // Hooves and linear carving continuing over the cornucopia.
       tube([[s*.173,.482,.452,.109],[s*.188,.41,.674,.095],
          [s*.183,.256,.691,.061],[s*.147,.131,.803,.072]],fresh,7)
    }
    for(let i=0;i<9;i++){
       const a=i*.481
       oval(sin(a)*.225,.191,.771+.089*cos(a),.111,.103,.097,i%2?fresh:limestone,0,a,0,6)
    }
    yield
    // Small tortoise at the foot of the carving feeds the side shell.
    oval(0,.107,.973,.146,.096,.193,limestone,0,0,0,9)
    oval(0,.076,1.173,.079,.048,.094,fresh,0,0,0,9)
    for(let s of pair)oval(.142*s,.061,1.082,.031,.028,.089,wet,0,.7*s,0,7)
    oval(0,.064,1.258,.021,.019,.012,0x45433b,0,0,0,7)
    yield*F.emitPages(m.stone)
 }
 function shell(F,x,y,z,a){
    F.group(x,y,z,a,0,0,()=>{
       const {sheet,tube,oval,fine}=F,n=fine?24:16
       // A continuous ogee between both ears. Roll the leading edge
       // back onto a sloped shelf, with an open throat for the stream.
       const lip=(u,v)=>{
          const t=(u-.5)*PI,w=sin(t),h=cos(t)
          const reach=.656*sqrt(v)+.102*sin(PI*v)
          return [.596*w*(.451+.549*sqrt(v)),
             -.266+.267*v+.184*(1.-pow(h,6))*(.483+.517*v),-.014+h*reach]
       }
       const crown=(u,v)=>{
          const [x,y,z]=lip(u,1),r=min(1,abs(x)*5.7)
          return [x*(1.-.084*v),y+v*(.027+.049*r)-.011*sin(v*PI),
             z*(1.-v)-.036*v]
       }
       sheet(n,fine?8:6,(u,v)=>[...lip(u,v),.461+.527*sqrt(v)],fresh)
       sheet(n,fine?5:3,crown,limestone)
       const rim=[],roll=[]
       for(let i=0;i<=n;i++){
          const u=i/n,[x,y,z]=crown(u,.13),r=min(1,abs(x)*6)
          rim.push([...lip(u,1),.038+.016*r])
          roll.push([x,y+.018+.036*r,z,.021+.024*r])
       }
       tube(rim,pale,7)
       tube(roll,fresh,6)
       for(let s of pair){
          // The return emerges from behind the lip and curls into a
          // recessed button. Its shadow gives the stone its thickness.
          oval(.344*s,.193,.224,.197,.044,.187,fresh,-.097,.203*s,0,fine?9:7)
          const spiral=[]
          for(let j=0;j<=15;j++){
             const t=j/15,a=(t*1.291-.331)*tau,d=.193-.153*t
             spiral.push([s*(.339+d*sin(a)),.196+.051*t+.013*cos(a),.211+.894*d*cos(a),.036-.021*t])
          }
          tube(spiral,pale,fine?7:5,[0,1,0])
          oval(.34*s,.233,.213,.057,.029,.057,limestone,0,0,0,7)
       }
       oval(0,.017,.629,.063,.043,.041,lower,0,0,0,6)
    })
 }
 function* pomona(k,m,lod){
    const mid=!!lod,F=foundry(k,mid?0:k.eco?1:2,true,mid?0:1184)
    const {tube,oval,group,sheet,fine}=F
    const n=mid?6:fine?14:9,p=fine?2:1
    const foot=ledges[5]+.926
    yield*F.frameSteps(0,foot,0,PI-.133,0,0,function*(){
       oval(.03,.025,.007,.287,.047,.269,shade,0,0,0,mid?6:13)
       // Weight on the near leg, with the opposite heel lifted.
       tube([[-.096,.102,.058,.051],[-.082,.286,.029,.055],
          [-.077,.509,.057,.091],[-.093,.709,.101,.083],
          [-.079,.941,.061,.119],[-.071,1.216,.017,.144,.155]],gold,n,[1,0,0],p)
       tube([[.104,.193,-.16,.046],[.081,.462,-.044,.092],[.064,.639,.115,.083],
          [.109,.785,.111,.092],[.116,1.066,.054,.123,.151],[.097,1.296,.005,.137,.168]],honey,n,[1,0,0],p)
       oval(-.088,.089,.137,.071,.063,.154,gold,.084,.019,0,n)
       oval(.091,.126,-.097,.065,.054,.139,honey,.533,.078,0,n)
       tube([[.012,1.054,.008,.176,.136],[.001,1.247,-.021,.224,.17],
          [-.025,1.391,-.005,.177,.128],[-.036,1.537,-.02,.146,.138],
          [-.047,1.716,.012,.206,.143],[-.07,1.816,.018,.227,.124],
          [-.075,1.901,.039,.094,.079]],honey,n,[1,0,0],p)
       tube([[-.073,1.838,.031,.092],[-.095,1.95,.067,.076],
          [-.113,2.005,.07,.094],[-.137,2.072,.089,.095]],gold,n)
       if(!mid)yield
       group(-.128,2.131,.068,-.814,.539,.247,()=>portrait(F,false,true),.804)
       if(!mid)oval(-.047,2.194,-.064,.083,.079,.094,shade,0,.274,.106,10)
       tube([[-.242,1.826,.013,.088],[-.289,1.679,.118,.084],[-.293,1.539,.17,.059],
          [-.183,1.424,.226,.063],[.01,1.292,.337,.042]],honey,n,[1,0,0],p)
       tube([[.141,1.819,.023,.093],[.244,1.692,.031,.075],[.351,1.532,.057,.06],
          [.469,1.433,.153,.055],[.537,1.331,.231,.045]],gold,n,[1,0,0],p)
       oval(.047,1.265,.366,.078,.052,.074,honey,-.24,0,.241,8)
       oval(.559,1.312,.239,.057,.063,.049,honey,.261,0,.071,7)
       if(!mid)yield
       // Continuous pleated wrap and the cloth gathered at the basket.
       function cloth(u,v){
          const a=tau*u,back=.5-.5*cos(a)
          const t=1.-v,r=.018*sin(a*10.0-v*4.32)+.008*sin(a*19.02+v*6.79)
          const drape=r*(.73+.38*sin(PI*v)),w=.232-.057*sin(PI*v)+.018*v
          const x=-.056*v+(w+drape)*sin(a)+.084*back*t
          const z=(.166+drape+.022*sin(v*9.)) *cos(a)+.054*v
          const y=1.876+.033*cos(2*a)-t*(.742+.979*back)+.054*sin(4.*a)*t
          return [x,y,z,.881+6.17*r]
       }
       const cols=fine?47:mid?11:27
       sheet(cols,mid?5:12,cloth,honey,true)
       if(!mid){
          for(let v of [0,1])tube(Array.from({length:cols+1},(_,i)=>[...cloth(i/cols,v).slice(0,3),.012]),gold,6)
          for(let j=0;j<5;j++){
             const t=j*.027
             tube([[-.218,1.857-t,.081,.014],[-.111,1.792-t,.188,.021],
                [.039,1.77-t,.193,.017],[.139,1.839-t,.12,.014]],j===4?shade:honey,6)
          }
       }
       if(!mid)yield
       group(.281,1.206,.306,.276,-.139,.063,()=>{
          oval(0,.021,0,.32,.112,.147,shade,0,0,0,n)
          F.hoop(0,.078,0,.312,.171,.024,gold,mid?8:19,PI/2)
          if(!mid){
             for(let j=0;j<12;j++){
                const a=tau*j/12,x=.219*sin(a),z=.119*cos(a)
                oval(x,.102,z,.059,.059,.056,j%3?light:gold,0,a,0,6)
                tube([[x,.151,z,.009],[x+.031,.183,z+.012,.004]],shade,4)
             }
             for(let j=-1;j<=1;j++){
                oval(j*.104,.144,0,.074,.076,.059,gold,0,j*.214,.145,7)
                oval(j*.103+.058,.216,.011,.062,.018,.028,honey,.058,0,.42,6)
             }
          }
       })
    })
    if(!mid)yield
    yield*F.emitPages(m.bronze)
 }
 function hydraulics(k,m){
    if(m.water)return
    const {T}=k
    const install=(water,code)=>{
       // Keep centroid depths on narrow strands. The wider pools
       // instead need a continuous pixel-centre plane so the contact
       // pass cannot read the shared diagonal as a submerged edge.
       if(!code.normal)water.defines={...water.defines,TERRAIN_DEPTH:1}
       water.onBeforeCompile=s=>{
          s.uniforms.uPulitzerDust={value:m.sand}
          s.uniforms.uPulitzerTime=k.time||{value:0}
          s.uniforms.uPulitzerBase={value:pulitzerY()}
          s.vertexShader='varying vec3 vFountain;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFountain=vec3(uv.x,position.y,uv.y);')
          s.fragmentShader=`
             varying vec3 vFountain;
             uniform sampler2D uPulitzerDust;
             uniform float uPulitzerTime;
             uniform float uPulitzerBase;
          `+s.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             vec2 ch=vFountain.xz;
             float meshY=vFountain.y-uPulitzerBase;
             float tick=mod(uPulitzerTime,300.);
             float footprint=max(.00001,length(fwidth(ch)));
          `+code.color)
          if(code.normal)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+code.normal)
          if(code.light)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',code.light+'\n#include <opaque_fragment>')
          // The same depth-derived plane used for The Lake lets a visitor
          // see the actual facing building reflected in the front basin.
          if(code.normal&&k.lens?.target&&!new URLSearchParams(location.search).has('dryMirror'))
             s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
                #include <opaque_fragment>
                float incidentY=(vec4(-eyeN,0.)*viewMatrix).y;
                if(incidentY>-.556&&rangeP>.161&&meshY<1.16)
                   gl_FragColor.a=12.+clamp((skyR.y+incidentY)*36.,-1.91,1.91);
             `)
       }
       water.userData.noShadow=true
    }
    const water=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.249,metalness:.066})
    water.customProgramCacheKey=()=> 'PulitzerPool3'
    install(water,{
       color:`
          vec4 curl=texture2D(uPulitzerDust,ch*vec2(.043,.061)+vec2(.014,-.013)*tick);
          vec4 flakes=texture2D(uPulitzerDust,ch*.593);
          vec4 swell=texture2D(uPulitzerDust,ch*.0161+vec2(-.005,.008)*tick);
          vec2 localP=vec2(abs(ch.x),ch.y);
          float rr=length(ch);
          float belt=meshY>1.4?4.456:5.927;
          float nozzle=meshY>1.4?16.:20.;
          float sector=6.283185/nozzle;
          float a=(floor(atan(localP.x,localP.y)/sector)+.5)*sector;
          vec2 gaps=localP-belt*vec2(sin(a),cos(a));
          if(meshY<.791){
             vec2 outer=meshY<.475?vec2(${scuppers[1][1].impact}):vec2(${scuppers[2][1].impact});
             vec2 front=meshY<.475?vec2(${scuppers[1][0].impact}):vec2(${scuppers[2][0].impact});
             gaps=localP-front;
             if(length(gaps)>length(localP-outer))gaps=localP-outer;
          }else if(meshY<1.16){
             vec2 sideSpill=localP-vec2(7.56,.979);
             if(length(gaps)>length(sideSpill))gaps=sideSpill;
          }else if(meshY>2.4){
             float sheet=meshY>4.?.91:2.249;
             gaps=localP*(1.-sheet/max(.001,rr));
          }
          gaps.x*=sign(ch.x);
          float rangeP=length(gaps);
          float o=rangeP*39.6-tick*12.139+.71*swell.y+.21*curl.x;
          float ring=.5+.5*sin(o);
          float secondary=sin(rangeP*23.91-8.9*tick+1.9*curl.r);
          float decay=1.-smoothstep(.055,1.49,rangeP);
          float detail=1.-smoothstep(.018,.154,footprint);
          float bubbles=1.-smoothstep(.013,.139+.129*curl.a,rangeP+.112*(flakes.r-.5));
          float foam=bubbles*(.551+.39*curl.r+.819*(flakes.w-.5));
          // Orient ripples in the plane of the pool. Taking a derivative
          // of high-frequency noise used to split them into square quads.
          vec2 pressure=gaps/max(.043,rangeP);
          vec2 waves=vec2(sin(dot(ch,vec2(6.8,2.49))-3.273*tick+1.38*curl.y),
                          sin(dot(ch,vec2(4.3,-11.7))+4.32*tick+.58*swell.y));
          vec2 slope=(swell.yz-.5)*.017+(curl.rb-.5)*(.009+.022*detail);
          slope+=waves*vec2(.0042,.0081)*(.72+.28*detail)
             +pressure*(.038*cos(o)+.024*secondary)*decay*detail;
          float glint=pow(max(0.,curl.r+.381*swell.g-.389),4.);
          float caustic=(.31+ring*.87)*decay*detail;
          float edgeDist=abs(rr-(meshY>1.4?1.18:4.053));
          if(meshY<.791){
             vec3 arch=meshY<.475?vec3(${blades[1].join(',')}):vec3(${blades[2].join(',')});
             float r=.5*(arch.y*arch.y/arch.z+arch.z);
             float lip=arch.x+min(0.,r-arch.z-sqrt(max(0.,r*r-localP.x*localP.x)));
             edgeDist=min(lip-ch.y,(meshY<.475?10.69:10.39)-localP.x);
          }else if(meshY<1.16)edgeDist=min(rr-5.51,10.07-localP.x);
          float shade=1.-smoothstep(.018,.581,edgeDist);
          diffuseColor.rgb*=.904+.223*(swell.g-.5)+.129*(flakes.r-.5)+.427*caustic;
          diffuseColor.rgb+=glint*vec3(.108,.111,.103);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.611,.657,.62),foam);
       `,
       normal:`
          normal=mat3(viewMatrix)*normalize(vec3(-slope.x,1.,-slope.y));
       `,
       light:`
          vec3 eyeN=normalize(vViewPosition);
          vec3 skyR=(vec4(reflect(-eyeN,normal),0.)*viewMatrix).xyz;
          float viewGain=pow(1.-clamp(dot(normal,eyeN),0.,1.),3.016);
          // Outside the reflection camera the shallow water still sees
          // a consistent facade plane and the shaded face of the rim.
          float t=(49.-ch.y)/max(.42,skyR.z);
          vec2 pane=vec2(ch.x+skyR.x*t,meshY+skyR.y*t)*vec2(.532,.27);
          vec2 d=abs(fract(pane+.5)-.5);
          vec2 band=1.-smoothstep(vec2(.082,.081),vec2(.4,.447),d);
          float treeFade=smoothstep(.327,.671,abs(skyR.x)+.058*curl.y);
          vec3 environment=mix(vec3(.419,.402,.355),vec3(.153,.159,.163),band.x*band.y);
          environment=mix(environment,vec3(.201,.203,.138)*(.681+.537*curl.x),treeFade);
          environment=mix(environment,vec3(.537,.712,.851),smoothstep(.591,.839,skyR.y));
          float reflectedStone=1.-smoothstep(.041,.537,edgeDist*max(.019,skyR.y)*2.93);
          vec3 stone=vec3(.349,.312,.247)*(.761+.279*swell.g+.11*waves.y);
          environment=mix(environment,stone,reflectedStone*.841);
          outgoingLight=mix(outgoingLight,environment,.144+.386*viewGain);
          outgoingLight+=vec3(.038,.031,.017)*(1.-.54*viewGain)*(1.-foam);
          outgoingLight*=1.-.32*shade;
          outgoingLight+=foam*vec3(.469,.457,.426);
       `
    })
    m.water=water
    const spray=new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,
       side:T.DoubleSide,roughness:.294,metalness:.049,alphaTest:.031})
    spray.customProgramCacheKey=()=> 'PulitzerSpill3'
    spray.forceSinglePass=true
    install(spray,{
       color:`
          // The length coordinate already measures free-fall time.
          // Vary the pressure from strand to strand along the round lip.
          vec2 strand=ch;
          bool curtain=strand.x>1.2;
          float speed=strand.y*(curtain?.805:.38)-tick;
          vec4 sliver=texture2D(uPulitzerDust,vec2(strand.x*.272,speed*.114));
          vec4 froth=texture2D(uPulitzerDust,vec2(strand.x*.058-.003*tick,speed*.039));
          float glimmer=smoothstep(.388,.851,sliver.w+.23*froth.y-.104);
          float sheetFade=smoothstep(.036,.56,strand.y);
          float broken=smoothstep(.178,.596,froth.r+.217*sliver.y-.112);
          float alphaWater=(.706+.406*glimmer-.142*sheetFade)*mix(1.,.567+.414*broken,sheetFade);
          if(curtain){
             float sluice=smoothstep(.347,.698,froth.g+.48*(sliver.r-.5));
             alphaWater=(.104+.75*sluice)*(.664-.351*sheetFade);
          }
          diffuseColor.a=clamp(alphaWater,.042,.978);
          diffuseColor.rgb=mix(vec3(.342,.35,.329),vec3(.828,.864,.897),.107+glimmer*.748);
       `,
       light:`
          outgoingLight+=vec3(.106,.124,.128)*(.31+froth.y)
              +vec3(.819,.857,.863)*glimmer*(curtain?1.536:.913);
       `
    })
    m.spray=spray
 }
 function* flow(k,m,lod){
    if(lod===2)return
    const near=!lod,fine=near&&!k.eco,F=foundry(k,fine?2:1,false,1184)
    const {put:q,close}=faceList(k,m.spray)
    {
       function fall(x,y,z,a,end,r,w){
          const v=sin(a),d=cos(a),n=fine?7:near?5:3
          const p=(j,b)=>{
             // Travel is linear in the launch direction. The sheet
             // crosses the receiving pool exactly at t=1 and continues
             // a little below the surface to close the seam.
             const t=1.048*j/n,s=t*r,B=b*w*(1.245-.521*t),h=mix(y,end,t*t)+.041*t*(1-t)
             return [x+v*s+d*B,h,z+d*s-v*B,.491+b*.387,t]
          }
          for(let j=0;j<n;j++){
             q(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),runTint)
             if(fine){
                const c=(i,b)=>{
                   const l=p(i,0)
                   l[0]+=.538*b*w*v;l[2]+=.538*b*w*d;l[3]+=.155*b
                   return l
                }
                q(c(j,-1),c(j,1),c(j+1,1),c(j+1,-1),runTint)
             }
          }
       }
       for(let j=1;j<3;j++)for(let port of scuppers[j]){
          const {x,z,a}=port,y=ledges[j]-.051
          for(let s of pair){
             const yaw=s*a
             if(near)shell(F,s*x,y,z,yaw)
             else F.group(s*x,y,z,yaw,0,0,()=>{
                F.tube([[-.53,.149,.106,.081],[-.344,.102,.438,.117],
                   [0,.037,.563,.143],[.344,.102,.438,.117],[.53,.149,.106,.081]],fresh,6)
                F.oval(0,-.134,.253,.482,.187,.281,limestone,0,0,0,7)
             })
             fall(s*x+.668*sin(yaw),y+.074,z+.668*cos(yaw),yaw,fill[j-1],.366,.035)
          }
          if(near)yield
       }
       if(near)for(let s of pair){
          const a=-s*PI/2
          shell(F,s*8.522,1.074,.979,a)
          fall(s*8.356,1.372,.979,a,1.149,.284,.015)
          fall(s*7.854,1.148,.979,a,fill[2],.294,.036)
          yield
       }
       for(let [i,w,n] of [[3,5.501,20],[4,4.03,16]])for(let j=0;j<n;j++){
          const a=(j+.5)*tau/n,r=w+(near?.184:.045)
          fall(r*sin(a),ledges[i]-.1,r*cos(a),a,fill[i-1],.242,.031)
       }
       if(near)yield
       // Parabolic strands falling off the shell. A small horizontal
       // displacement on the second row breaks the perfect cylinder.
       const n=fine?168:near?104:40,d=fine?8:near?6:4
       const point=(s,j)=>{
          const t=j/d,a=tau*s/n
          const r=2.012+.237*sqrt(t)+.038*sin(a*16.+t*4.1)*t
          const y=mix(ledges[5]+.006,fill[4]-.052,t*t)
          return [r*sin(a),y,r*cos(a),2.31+s*.191,t]
       }
       for(let i=0;i<n;i++){
          const end=i+.846+.112*sin(i*7.29)
          let a=point(i,0),b=point(end,0)
          for(let j=0;j<d;j++){
             const c=point(end,j+1),e=point(i,j+1)
             q(a,b,c,e,runTint)
             a=e;b=c
          }
          if(near&&i%64===63)yield
       }
       if(near)for(let i=0;i<6;i++){
          const a=i*PI/3
          fall(.41*sin(a),6.139,.41*cos(a),a,fill[5],.496,.019)
       }
    }
    if(near)yield
    close()
    yield
    yield*F.emitPages(m.stone)
 }
 const southSeats=[],southTrees=[],southPots=[],southLamps=[],southHedges=[],southBlocks=[]
 for(let s of pair){
    for(let z of [-34.087,-27.335,-19.906,-13.645,-7.528,-1.376,5.078,11.323]){
       southTrees.push([s*19.557,z,7.317+.624*sin(z*1.93+.664*s)])
       southTrees.push([s*14.743,z+.253,7.926+.581*cos(z*1.154+s)])
    }
    for(let x of [3.771,10.347])southTrees.push([s*x,16.477,8.694-.452*sin(x*4.519)])
    for(let z of [-36.052,-29.387,-23.578])southPots.push([s*6.873,z])
    for(let z of [-37.675,-23.123,-15.948,2.105,15.52])southLamps.push([s*12.303,z])
    for(let z of [-34.811,-29.608,-25.538])southSeats.push([s*6.672,z,0,-s*PI/2,.451])
    for(let z of [-31.684,-24.435,-16.752,-10.544,-4.621,1.889,8.956])
       southSeats.push([s*18.315,z,0,-s*PI/2,.451])
    for(let x of [4.478,9.322])southSeats.push([s*x,17.817,0,0,.451])
    for(let [x,z,L] of [[7.736,-29.882,13.142],[15.158,-29.882,13.142],[15.096,-10.228,18.377]])
       southHedges.push([s*x,z,L])
    for(let z of [-38.221,-36.174,-34.127,-32.08])southBlocks.push([s*21.947,z])
    for(let x of [4.102,6.217,8.332,10.447,12.562,14.677,16.792]){
       southBlocks.push([s*x,-39.441],[s*x,21.541])
    }
 }
 function southInit(k){
    init(k)
    for(let seat of southSeats)seat[2]=southGrade(seat[0],seat[1])+.068
 }
 function southEdge(x,z){
    return abs(x)<=22.603&&z>=-40.245&&z<=22.304&&
       hypot(max(0,abs(x)-19.507),max(0,-37.149-z,z-19.208))<=3.096
 }
 function southBed(x,z){return abs(abs(x)-11.451)<3.821&&abs(z+29.882)<6.562}
 function southWalk(x,z){
    if(onApron(x,z,apronS))return southGrade(x,z)-.112
    if(!southEdge(x,z))return null
    const p=southGrade(x,z)
    if(z>=rear){
       const r=hypot(x,z-rear)
       if(r<=first)return pulitzerY()+min(risers,1+floor((first-r)/tread))*rise
    }
    if(southBed(x,z))return p+.105
    return p+.068
 }
 function southBlock(x,z){
    if(onApron(x,z,apronS))return onStone(x,z,blocksS)
    if(!southEdge(x,z))return false
    // The visitor can step into the two returns where the side
    // walls recede. Keep only the real rim and horn plinths solid.
    if(z<=rear&&z>=arc(0,x)-.099){
       const j=z<=blades[1][0]+.117?0:z<=blades[2][0]+.117?1:2
       if(abs(x)<=spans[j]+.121)return true
    }
    if(z>=rear&&hypot(x,z-rear)<postRadius+.174)return true
    if(z>-.456&&z<2.417&&abs(abs(x)-9.614)<1.271)return true
    if(southTrees.some(([u,v])=>hypot(x-u,z-v)<.186))return true
    if(southSeats.some(([u,v,y,a])=>abs(x-u)<(a?.411:1.043)&&abs(z-v)<(a?1.042:.412)))return true
    if(southPots.some(([u,v])=>abs(x-u)<.689&&abs(z-v)<.682))return true
    if(southLamps.some(([u,v])=>hypot(x-u,z-v)<.211))return true
    if(southHedges.some(([u,v,L])=>abs(x-u)<.444&&abs(z-v)<L*.5))return true
    return southBlocks.some(([u,v])=>hypot(x-u,z-v)<.241)
 }
 function* southPaving(k,m,lod){
    const anchor=[FX,FZ],q=[]
    for(let i=0;i<4;i++){
       const x=i===0||i===3?19.507:-19.507,z=i<2?19.208:-37.149
       for(let j=0;j<=6;j++){
          const a=.5*PI*(i+j/6)
          q.push([x+3.096*cos(a),z+3.096*sin(a)])
       }
    }
    parcel(k,m.paving,anchor,q,.068,0x9d9e99,-.245)
    for(let s of pair){
       parcel(k,m.turf,anchor,rectangle(s*11.451,-29.882,3.821,6.562),.105,0x618036,.042)
       parcel(k,m.turf,anchor,rectangle(s*15.096,-10.228,.571,9.292),.114,0x3d5926,.063)
    }
    if(lod)return
    yield
    for(let [x,z] of southTrees){
       if(southBed(x,z)||abs(z+10.228)<9.292&&abs(abs(x)-15.096)<.571)continue
       const y=southGrade(x,z)
       k.box(x,y+.078,z,1.621,.012,1.621,0x39352a)
       for(let s of pair){
          k.box(x+s*.793,y+.089,z,.051,.02,1.623,0x4c514a)
          k.box(x,y+.089,z+s*.793,1.538,.02,.05,0x4c514a)
       }
    }
    yield
    for(let [x,z] of southBlocks){
       const y=southGrade(x,z)+.063
       k.rod(x,y,z,x,y+.659,z,.185,limestone,9)
       k.rod(x,y+.658,z,x,y+.699,z,.178,pale,9)
    }
 }
 function* southern(k,m,lod){
    dress(k,m)
    if(lod!==2)hydraulics(k,m)
    yield* southPaving(k,m,lod)
    yield
    extension(k,m,lod,false)
    yield
    const mount=fn=>k.group(0,pulitzerY(),0,0,()=>{
       const job=fn(k,m,lod)
       if(job?.next)schedule(k,fn.name,job)
    })
    mount(basin)
    if(lod!==2)yield
    mount(circular)
    yield
    mount(rearTerrace)
    yield
    mount(flow)
    yield
    mount(pomona)
    yield* furnishing(k,m,lod,false)
 }
 const pulitzer={bins:[],north:29,...focus(FX,FZ),w:50,depth:86,h:23,absoluteY:true,
    phased:true,phaseMid:true,phaseFar:true,nearRange:99,midRange:247,
    init:southInit,walk:southWalk,block:southBlock,seats:southSeats,
    build(k,b,lod=0){
       k.group(b.x,0,b.z,b.ry,()=>schedule(k,'Pulitzer',program()))
       function* program(){
          const m=yield* palette(k)
          yield* southern(k,m,lod)
       }
    }
 }

 // Wien Walk. The long axis and the side connection follow the existing
 // path triangles. In the survey the masonry gate is slightly east of
 // the walk's centre, so the first three stations make a shallow dogleg.
 const WX=-16,WZ=-229
 const walkAx=[
    [-5.729,-160.663,3.068],
    [-6.012,-163.63,3.142],
    [-6.212,-166.92,3.053],
    [-6.177,-177,3.025],
    [-6.129,-189,2.991],
    [-6.087,-199,2.932],
    [-6.069,-204,2.942],
    [-6.114,-211,3.053],
    [-6.342,-215,3.074],
    [-6.915,-219,3.039],
    [-7.527,-223,3.039],
    [-8.225,-227,3.062],
    [-8.975,-231,3.094],
    [-10.103,-236,3.121],
    [-11.412,-241,3.169],
    [-12.803,-246,3.2],
    [-14.415,-251,3.236],
    [-16.09,-256,3.283],
    [-17.932,-261,3.49],
    [-20.07,-266,3.454],
    [-22.364,-271,3.445],
    [-24.67,-276,3.472],
    [-27.196,-281,3.516],
    [-29.813,-286,3.623],
    [-32.518,-291,3.579],
    [-35.225,-296,3.539],
    [-37.766,-301,3.617],
    [-40.147,-306,3.735],
    [-42.414,-311,4.136],
    [-43.649,-316,3.786],
    [-44.305,-321,3.404],
    [-44.776,-326,3.223]
 ]
 const youngStems=[[-12.154,-159.673,.252],[-1.959,-166.918,.134],[-8.618,-243.225,.173],[-33.535,-303.055,.272]]
 const laneY=(x,z)=>height(...world(x,z))
 const seatWalk=[],castIron=[],borders=[]
 // Two portable carts occupy the bench gaps off the 61st Street
 // crossing. The handles, till, attendant and collision use one frame.
 const carts=[
    {x:-8.159,z:-213.432,w:.956,d:.423,yaw:PI/2,reach:.626,counter:1.091,staff:[-8.935,-213.621]},
    {x:-4.739,z:-217.132,w:.737,d:.338,yaw:-PI/2,reach:.561,counter:1.015,staff:[-4.052,-217.341]}
 ]
 const vendors=carts.map(({staff:[x,z],yaw,reach,counter})=>({x:x-WX,z:z-WZ,yaw,reach,counter,height:0}))
 function stationz(z){
    if(z< -326||z> -160.663)return null
    let lo=0,hi=walkAx.length-1
    while(hi>lo+1){
       const j=(lo+hi)>>1
       if(walkAx[j][1]<z)hi=j
       else lo=j
    }
    const [a,b,d]=walkAx[lo],[A,B,D]=walkAx[hi],t=(z-b)/(B-b)
    return [mix(a,A,t),mix(d,D,t),atan2(a-A,b-B)]
 }
 const threshold=.031
 function laneAt(x,z){
    if(z< -326||z> -145.817||x< -49||x>14.347)return false
    if(z>=-160.663){
       if(z>=-151.921&&z< -148.32&&x> -25.53&&x< -17.345)return true
       if(x< -17.345||x>14.347)return false
       return z<=-146.126+min(0,x+15.741)*.924
    }
    if(x>=-3.61&&x<13.969&&abs(z+213.878)<1.93)return true
    const p=stationz(z)
    return p&&abs(x-p[0])<=p[1]
 }
 const gateWall=[
    [-17.36,-160.632,-9.344,-160.65],[-17.36,-151.922,-17.36,-160.632],
    [-17.36,-151.922,-25.67,-151.922],[-2.123,-160.751,13.302,-160.741],
    [13.302,-160.741,13.303,-211.65],[13.303,-216.044,12.95,-315.896]
 ]
 const piers=[[-9.071,-160.618,-1],[-2.391,-160.771,1],[13.3,-211.64,0],[13.302,-216.09,0]]
 const streetCut=(s,z)=>(
   s===1&&z> -216.449&&z< -211.292||
   s===-1&&z> -323.141&&z< -312.361||
   s===1&&z> -244.55&&z< -241.8
 )
 const strong=(x,z,r)=>youngStems.some(([u,v,d])=>hypot(x-u,z-v)<r+d)
 // Use the exact same panel endpoints in collision and rendering, including
 // openings on either side of the east approach, old elms and western fork.
 const railing=s=>Array.from({length:89},(_,j)=>{
    const z=-161.866-1.831*j,[c,w]=stationz(z),x=c+s*(w+.016)
    return streetCut(s,z)||strong(x,z,.27)?null:[x,z]
 })
 const pickets=[railing(-1),railing(1)]
 for(let s of pair){
    const add=(z,w=.49)=>{
       const [u,d,a]=stationz(z)
       return [u+s*(d-w),z,a]
    }
    for(let [v,V] of [[-163.142,-188.511],[-193.551,-209.447],[-218.381,-240.196],
       [-245.458,-272.991],[-281.771,-294.439],[-298.43,-310.612]]){
       let j=0
       for(let z=v-1.162;z>V+.836;){
          const [x,Z,b]=add(z,.478/max(.701,cos(stationz(z)[2])))
          const yaw=b-s*PI/2
          if(!(j%4===2&&z< -224)&&!streetCut(s,z)&&!strong(x,z,1.127)){
             seatWalk.push([x-WX,z-WZ,0,yaw,.451])
          }
          z-=max(2.011,cos(b)*((z> -209?2.391:3.634)+(j%4===3?.486:0)))
          j++
       }
    }
    for(let z of [-166.27,-191.265,-210.583,-235.083,-261.17,-282.335,-309.884]){
       const [x,Z,b]=add(z,-.20)
       if(!strong(x,z,.55))castIron.push([x,z,b,s])
    }
    for(let j=0;j<34;j++){
       const z=-162.805-j*4.51-(s>0?.983:0),[x,Z,b]=add(z,-1.113-.255*sin(2.495*j))
       if(!streetCut(s,z)&&!strong(x,z,1.053))borders.push([x,z,b,s,j])
    }
 }
 const crossed=(x,z,a,b,c,d,r)=>{
    if(x<min(a,c)-r||x>max(a,c)+r||z<min(b,d)-r||z>max(b,d)+r)return false
    const X=c-a,Z=d-b,t=clamp(((x-a)*X+(z-b)*Z)/(X*X+Z*Z))
    return (x-a-t*X)**2+(z-b-t*Z)**2<r*r
 }
 function walkInit(k){
    init(k)
    for(let seat of seatWalk)seat[2]=laneY(seat[0]+WX,seat[1]+WZ)+threshold
    for(const vendor of vendors)vendor.height=laneY(vendor.x+WX,vendor.z+WZ)+threshold
 }
 function walkFeet(u,v){
    if(!laneAt(u+WX,v+WZ))return null
    return laneY(u+WX,v+WZ)+threshold
 }
 function walkSolid(u,v){
    const x=u+WX,z=v+WZ
    if(x< -51||x>14.1||z< -327||z> -145)return false
    if(gateWall.some(q=>crossed(x,z,...q,.377)))return true
    if(piers.some(([a,b])=>abs(a-x)<.451&&abs(b-z)<.458))return true
    if(z> -160.655)return dogs.some(([a,b,,size])=>hypot(x-a,z-b)<size*.557)||
       hitches.some(([a,b])=>hypot(x-a,z-b)<.115)
    const p=stationz(z)
    if(!p)return false
    const side=x-p[0]<0?0:1
    if(abs(abs(x-p[0])-p[1])<.27){
       const idx=floor((-161.866-z)/1.831),posts=pickets[side]
       const a=posts[idx],b=posts[idx+1]
       if(a&&b&&crossed(x,z,a[0],a[1],b[0],b[1],.108))return true
       if(a&&hypot(x-a[0],z-a[1])<.086||b&&hypot(x-b[0],z-b[1])<.086)return true
    }
    if(castIron.some(([a,b])=>hypot(x-a,z-b)<.224))return true
    if(z< -212&&z> -218.1)for(const c of carts){
       if(abs(x-c.x)<c.d+.083&&abs(z-c.z)<c.w+.093)return true
    }
    for(let [a,b,,yaw] of seatWalk){
       const dx=u-a,dz=v-b
       if(abs(dz)<1.411&&abs(dx)<1.411&&abs(dx*cos(yaw)-dz*sin(yaw))<1.04&&abs(dx*sin(yaw)+dz*cos(yaw))<.386)return true
    }
    return false
 }
 function* footTile(k,m){
    if(m.hexDeck&&m.quoin)return
    const {T}=k,R=k.rng(23019)
    // Rasterise one row per turn on a private canvas. Publish only a
    // finished map so abandoned builds cannot leave half a paving tile.
    let g
    const map=k.tex(512,512,c=>{g=c},true)
    g.fillStyle='#44403c';g.fillRect(0,0,512,512)
    const rw=512/12,rh=512/14
    // The last bisected paver on each row repeats over the UV boundary.
    for(let j=-1;j<=7;j++){
       for(let i=0;i<=8;i++){
          const a=i%8,b=(j+7)%7,x=1.5*rw*i,y=(j*2+abs(a%2))*rh
          const gain=.49+.5*sin(174.481*(a+1)+385.171*(b+1))
          const h=120+floor(gain*18)
          g.beginPath()
          for(let e=0;e<=6;e++){
             const A=PI/3*e
             g[e?'lineTo':'moveTo'](x+rw*.983*cos(A),y+rh*.983*sin(A)/.8660254)
          }
          g.closePath()
          g.fillStyle='rgb('+[h+5,h+3,h-1].join(',')+')';g.fill()
          g.lineWidth=1.18;g.strokeStyle='rgba(58,47,36,.57)';g.stroke()
          g.save();g.clip()
          g.lineWidth=4.32;g.strokeStyle='rgba(43,31,24,.19)';g.stroke()
          g.lineWidth=2.56;g.strokeStyle='rgba(233,226,213,.5)';g.stroke()
          for(let p=0;p<44;p++){
             const b=R()*tau,d=sqrt(R())
             g.fillStyle=R()>.34?'rgba(43,37,31,.19)':'rgba(221,215,192,.46)'
             g.fillRect(x+rw*d*cos(b),y+.99*rh*d*sin(b),1.08+.724*R(),1.171+.328*R())
          }
          g.restore()
       }
       g.getImageData(0,0,1,1)
       yield
    }
    if(m.hexDeck&&m.quoin){map.dispose();return}
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(1/2.073,1/2.094)
    map.anisotropy=8
    const h=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0032,
       roughness:.852,vertexColors:true,side:T.DoubleSide})
    h.defines={...h.defines,TERRAIN_DEPTH:1};h.userData.noShadow=true
    h.customProgramCacheKey=()=>'wien-pavers.v4'
    h.onBeforeCompile=s=>{
       s.uniforms.wienGrit={value:m.sand}
       s.fragmentShader=`
          uniform sampler2D wienGrit;
          float castSkin(vec2 p,vec2 t){
             vec2 d=vec2(dot(p,t),dot(p,vec2(-t.y,t.x)))*vec2(4.084,1.571);
             return .423*(1.-smoothstep(.507,2.53,dot(d,d)));
          }
       `+s.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec4 scuff=texture2D(wienGrit,vMapUv*.0184);
          vec4 mortar=texture2D(wienGrit,vMapUv*1.514);
          vec4 sediment=texture2D(wienGrit,vMapUv*.2658);
          vec4 wear=texture2D(wienGrit,vMapUv*.073);
          float soil=.316*(scuff.r-.5)+.302*(sediment.z-.5)+.293*(mortar.x-.5);
          float foot=smoothstep(.584,.771,.57*scuff.g+.28*wear.x+.15*sediment.a);
          float chip=smoothstep(.671,.894,.53*mortar.z+.47*sediment.g);
          diffuseColor.rgb*=vec3(.978,.973,.951)*max(.319,1.+soil-.16*foot-.202*chip);
          diffuseColor.rgb+=vec3(.022,.021,.015)*smoothstep(.658,.947,wear.b+.52*soil);
          // The cart footprints and tires occlude ambient light. Keep
          // this on the conformed paving, with no contact decal planes.
          vec2 positionMetres=vMapUv*vec2(2.073,2.094);
          if(positionMetres.y>-218.67&&positionMetres.y< -211.6&&positionMetres.x< -3.4&&positionMetres.x> -9.44){
             float ao=1.;
             ${carts.map(({x,z,w,d})=>`{
                vec2 q=abs(positionMetres-vec2(${x},${z}))-vec2(${d},${w});
                float body=1.-smoothstep(-.203,.291,length(max(q,vec2(0.)))+min(max(q.x,q.y),0.));
                float tire=1.-smoothstep(.008,.173,length((q-vec2(.029,-.19))*vec2(1.43,1.)));
                ao*=1.-.493*body-.408*tire;
             }`).join('')}
             diffuseColor.rgb*=ao;
          }
          // The edges of the sculpture bases and anchor bolts meet
          // the ground on the same conformed hexagonal pavers.
          if(positionMetres.y>-158.19&&positionMetres.y< -148.76&&positionMetres.x> -3.35&&positionMetres.x<10.94){
             float halo=0.;
             ${hitches.map(([a,b],i)=>`
             if(abs(positionMetres.x-${a<0?'('+a+')':a})<3.18){
                vec2 q=positionMetres-vec2(${a},${b});
                halo+=.461*(1.-smoothstep(.004,.038,dot(q,q)));
                ${dogs.filter(d=>d[5]===i).map(([x,z,yaw,size])=>`
                halo+=castSkin(positionMetres-vec2(${x},${z}),
                   vec2(${(cos(yaw)/size).toFixed(7)},${(-sin(yaw)/size).toFixed(7)}));`).join('')}
             }`).join('')}
             diffuseColor.rgb*=1.-min(.578,halo);
          }
       `)
    }
    m.hexDeck=h
    if(m.quoin)return
    const dressed=k.tex(256,128,(g,w,h)=>{
       g.fillStyle='#d7cebd';g.fillRect(0,0,w,h)
       for(let j=0;j<127;j++){
          let x=R()*w,y=R()*h,d=R()*34
          g.fillStyle=j%2?'rgba(51,46,41,.15)':'rgba(237,222,206,.31)'
          g.fillRect(x,y,d*.63,d)
       }
       for(let i=0;i<27;i++){
          const x=i*9.881+R()*3
          g.strokeStyle='rgba(60,60,51,.62)';g.lineWidth=1.33;g.beginPath()
          g.moveTo(x,.019*h)
          for(let j=1;j<13;j++)g.lineTo(x+.631*R()-.326,j*h/13)
          g.stroke()
          g.fillStyle='rgba(255,245,231,.71)';g.fillRect(x+1,3,1.15,h-8)
       }
    })
    dressed.wrapS=dressed.wrapT=T.RepeatWrapping;dressed.repeat.set(1/.56,1/.248);dressed.anisotropy=5
    const mat=new T.MeshStandardMaterial({map:dressed,bumpMap:dressed,bumpScale:.0046,roughness:.808})
    if(!m.quoin)m.quoin=mat
 }
 function* paver(k,m,lod){
    const far=lod===2,mat=far?m.matte:m.hexDeck,tone=far?0x98948f:0xe7e4df
    const turf=[0,0]
    parcel(k,mat,turf,[[-17.345,-160.663],[14.347,-160.663],[14.347,-146.126],[-15.741,-146.126],[-17.345,-147.608]],threshold,tone,-.233)
    parcel(k,mat,turf,rectangle(-21.436,-150.12,4.091,1.8),threshold,tone,-.218)
    if(!lod)yield
    const boundary=(p,s)=>[p[0]+p[2]*s,p[1]]
    for(let i=1;i<walkAx.length;i++){
       const a=walkAx[i-1],b=walkAx[i]
       parcel(k,mat,turf,[boundary(a,-1),boundary(b,-1),boundary(b,1),boundary(a,1)],threshold,tone,0)
       if(!far)for(let s of pair){
          if(streetCut(s,(a[1]+b[1])*.5))continue
          const p=boundary(a,s),v=boundary(b,s)
          facets(k,m.stone,q=>{
             const f=([x,z],d,y)=>[x+d*s,laneY(x+d*s,z)+y,z]
             const profile=[[-.082,.022],[-.082,.036],[-.061,.061],[.074,.061],[.088,.038],[.088,-.21]]
             for(let j=1;j<profile.length;j++)q(f(p,...profile[j-1]),f(v,...profile[j-1]),f(v,...profile[j]),f(p,...profile[j]),j===3?0xb6aa94:0x948977)
          })
       }
       if(i%(lod?11:6)===0)yield
    }
    const access=z=>{
       const [x,w]=stationz(z)
       return [x+w,z]
    }
    for(let [z,b] of [[-215.808,-215],[-215,-211.948]])
       parcel(k,mat,turf,[access(z),[13.969,z],[13.969,b],access(b)],threshold,0xe3dfd8,0)
 }
 // The gate plaque, two vitrified fasciae, printed valances and side
 // menus share one page. Finish painting before publishing the material.
 const gateH=768
 function* signAtlas(k,m){
    if(m.gate)return
    const w=512,h=256,R=k.rng(895)
    let g
    const map=k.tex(w,gateH,c=>g=c,true)
    // The little cast plaque needs less of the page than the approach
    // poster. Retain the 512 x 768 atlas, including the cart fabrics.
    g.fillStyle='#4c3b2c';g.fillRect(0,0,w,h)
    g.save();g.scale(.59375,.59375)
    for(let i=0;i<1420;i++){
       if(i===710)yield
       g.fillStyle=R()>.421?'rgba(46,67,53,.45)':'rgba(211,176,126,.155)'
       g.fillRect(w*R(),h*R(),2.35*R(),4.469*R())
    }
    yield
    g.strokeStyle='#9c7b59';g.lineWidth=3;g.strokeRect(12,12,w-24,h-24)
    g.textAlign='center';g.textBaseline='middle'
    for(let [t,Y,H] of [['WIEN WALK',71,47],['CENTRAL PARK',154,26],['NEW YORK',196,22]]){
       g.font='bold '+H+'px Georgia'
       g.fillStyle='#241a12';g.fillText(t,w/2+2,Y+3)
       g.fillStyle='#e4d0a0';g.fillText(t,w/2,Y)
    }
    g.restore()
    yield
    // Original setting card with exhibition dates and a continuous
    // outline. The small text remains legible at arm's length.
    g.save();g.translate(320,6)
    g.fillStyle='#ffbe93';g.fillRect(-3,-3,190,250)
    g.textBaseline='top';g.textAlign='left'
    g.fillStyle='#312922'
    g.font='900 9px Arial'
    for(let [i,t]of ['PUBLIC','ART','FUND'].entries())g.fillText(t,10,11+i*9)
    g.font='bold 23px Arial'
    for(let [i,t]of ['Camille','Henrot','Dogs'].entries())g.fillText(t,83,8+i*21,96)
    g.lineWidth=1.42;g.lineJoin='round';g.strokeStyle='#312922'
    g.beginPath();g.moveTo(3,139)
    g.bezierCurveTo(28,129,18,96,43,84)
    g.lineTo(60,58);g.lineTo(61,82);g.lineTo(73,88);g.lineTo(95,93)
    g.bezierCurveTo(97,101,87,107,73,109)
    g.lineTo(64,112);g.bezierCurveTo(66,129,92,146,124,143)
    g.bezierCurveTo(171,138,173,94,145,96)
    g.bezierCurveTo(122,98,133,128,166,128);g.lineTo(181,128)
    g.stroke();g.fillRect(65,90,3,2)
    g.fillRect(9,161,166,1)
    g.font='bold 11px Arial'
    g.fillText('Doris C. Freedman Plaza',9,169,165)
    g.font='10px Arial'
    g.fillText('Through August 29, 2027',9,183,165)
    g.font='9px Arial'
    g.fillText('Bronze, stone, steel and concrete',9,207,165)
    g.fillText('Central Park, New York',9,219,165)
    g.restore()
    yield
    g.textAlign='center';g.textBaseline='middle'
    for(let j=0;j<2;j++){
       const y=256+j*88
       g.fillStyle=j?'#076882':'#94271f';g.fillRect(0,y,w,88)
       g.lineWidth=2;g.strokeStyle=j?'#fff4de':'#e9b54b';g.strokeRect(5,y+5,w-10,78)
       g.font='900 50px Arial'
       const t=j?'LEMON ICE':'HOT PRETZELS'
       g.fillStyle='#271f16';g.fillText(t,w/2+2,y+50,476)
       g.fillStyle=j?'#fffbd2':'#ffdd8a';g.fillText(t,w/2,y+47,476)
       for(let i=0;i<2;i++){
          const x=i*256,y=432+j*64
          g.fillStyle=j?(i?'#b53126':'#ffedc7'):(i?'#efba34':'#1d538a')
          g.fillRect(x,y,256,64)
          g.fillStyle=j?(i?'#fff0c9':'#a52f21'):(i?'#183c6b':'#ffcb43')
          for(const h of [4,56])g.fillRect(x,y+h,256,3)
          g.font='italic 900 31px Georgia'
          g.fillText(j?(i?'LEMON ICE':'NEW YORK'):(i?'PRETZELS':'NEW YORK'),x+128,y+32,222)
       }
       const v=560+j*104
       g.fillStyle='#f6e8be';g.fillRect(260,v,252,104)
       g.fillStyle=j?'#10596c':'#aa3322';g.fillRect(266,v+4,240,39)
       g.font='900 28px Arial';g.fillStyle='#ffefbc'
       g.fillText(j?'ITALIAN ICE':'SOFT PRETZELS',386,v+25,215)
       g.fillStyle='#242c3a';g.font='bold 18px Arial'
       g.fillText(j?'LEMON   /   CHERRY':'SALTED   /   PLAIN',386,v+59)
       g.font='italic bold 21px Georgia';g.fillStyle=j?'#116586':'#94271f'
       g.fillText('COLD DRINKS',386,v+83)
       yield
    }
    // Pinstripe stitches sit inside the seam, with a darker selvage.
    g.fillStyle='#fffaf4';g.fillRect(0,560,260,208)
    for(let i=0;i<256;i+=2){
       g.fillStyle='rgba(43,38,36,'+(.042*R())+')';g.fillRect(i,560,1,208)
       if(i<208)g.fillRect(0,560+i,260,1)
    }
    for(let i of [6,243]){
       g.fillStyle='rgba(47,40,34,.26)';g.fillRect(i,560,7,208)
       for(let y=560;y<767;y+=6){
          g.fillStyle='#fff';g.fillRect(i+2,y,2,3)
       }
    }
    g.fillStyle='rgba(47,40,34,.31)';g.fillRect(0,755,256,5)
    if(m.gate){map.dispose();return}
    map.anisotropy=6
    m.gate=new k.T.MeshStandardMaterial({map,vertexColors:true,side:k.T.DoubleSide,metalness:.048,roughness:.739})
    // The non-printed backing carries a trace of the ink in sunlight.
    m.gate.customProgramCacheKey=()=>'wien-gate.1'
    m.gate.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          if(!gl_FrontFacing && vMapUv.y>.271 && vMapUv.y<.4375){
             vec3 reverse=vMapUv.y>.35417?
                (vMapUv.x<.5?vec3(.014,.081,.25):vec3(.863,.49,.034)):
                (vMapUv.x<.5?vec3(.99,.821,.579):vec3(.476,.035,.017));
             diffuseColor.rgb=mix(reverse,diffuseColor.rgb,.126);
          }
       `)
    }
 }
 function signFace(k,m,x,y,z,w,h,row){
    const low=1-(row?256+row*88:152)/gateH,high=1-(row?168+row*88:0)/gateH,R=row?.999:.592
    facets(k,m.gate,q=>q([x-w/2,y-h/2,z,.001,low+.002],[x+w/2,y-h/2,z,R,low+.002],
       [x+w/2,y+h/2,z,R,high-.002],[x-w/2,y+h/2,z,.001,high-.002]))
 }
 function plaque(k,m,x,y,z,s){
    k.box(x,y+.942,z+.343,.456,.253,.027,0x47352a)
    signFace(k,m,x,y+.942,z+.36,.436,.238,0)
    for(let t of pair)for(let r of pair)
       k.rod(x+t*.199,y+.944+r*.094,z+.358,x+t*.199,y+.944+r*.094,z+.366,.0062,0xa78255,5)
 }
 function pier(k,m,x,z,s,near){
    const y=laneY(x,z)
    k.box(x,y+.078,z,.801,.418,.788,0x847d70)
    const ash=near?m.quoin:0xc5bbab
    for(let i=0;i<5;i++){
       const d=(i%2?.482:.192),h=y+.39+i*.213
       k.box(x-.342+d*.5,h,z,d-.006,.207,.669,ash)
       k.box(x+d*.5,h,z,.678-d,.207,.669,ash)
    }
    k.box(x,y+1.357,z,.741,.079,.733,0x777362)
    k.box(x,y+1.414,z,.824,.086,.816,0x6b675b)
    facets(k,m.stone,q=>{
       const point=(j,r,h)=>[x+r*cos(j*PI*.5+PI*.25),y+h,z+r*sin(j*PI*.5+PI*.25)]
       for(let j=0;j<4;j++){
          q(point(j,.58,1.452),point(j+1,.58,1.452),point(j+1,.099,1.597),point(j,.099,1.597),0x777868)
          q(point(j,.099,1.597),point(j+1,.099,1.597),[x,y+1.614,z],null,0x8d8977)
       }
    })
    if(s&&near)plaque(k,m,x,y,z,s)
 }
 function* perimeter(k,m,lod){
    const near=!lod,far=lod===2,R=k.rng(807)
    if(!far)for(let row of piers)pier(k,m,...row,near)
    const ash=[0x988a73,0xaca18d,0x9d9078,0x978770,0xaf9f86]
    for(let [j,[x,z,u,v]] of gateWall.entries()){
       const d=hypot(x-u,z-v),a=atan2(z-v,u-x),count=ceil(d/(near?1.313:4.95))
       const h=j>=4?.988:1.148
       for(let i=0;i<count;i++){
          const t=(i+.5)/count,U=mix(x,u,t),V=mix(z,v,t),Y=laneY(U,V),L=d/count
          const pitch=Math.atan((laneY(mix(x,u,(i+1)/count),mix(z,v,(i+1)/count))-laneY(mix(x,u,i/count),mix(z,v,i/count)))/L)
          k.box(U,Y+.5*(h-.409),V,L,h+.071,.573,0x665e4f,a,0,pitch)
          if(!far)k.box(U,Y+h-.073,V,L-.006,.153,.717,i%3?0x8a826e:0x978c79,a,0,pitch)
          if(near){
             for(let row=0;row<4;row++){
                const n=i%2?1:row%2?1:2
                for(let c=0;c<n;c++){
                   const delta=L*((.5+c)/n-.5),y=Y+h-.258-.244*row
                   const len=L/n-.012,thick=.632+.027*R(),tint=ash[floor(R()*ash.length)]
                   if(j>=4){
                      k.box(U+cos(a)*delta,y+delta*pitch,V-sin(a)*delta,len,.233,thick,tint,a,0,pitch)
                      continue
                   }
                   facets(k,m.stone,q=>{
                      // Inset mineral faces with a narrow chamfer round each
                      // block catch sidelight and leave the mortar visible.
                      for(let side of pair){
                         const point=(i,r)=>{
                            const u=delta+(i===0||i===3?-1:1)*side*(len*.5-r)
                            const v=side*(thick*.5+(r===0?-.046:r>.013?.009:0))
                            return [U+cos(a)*u+sin(a)*v,y+pitch*u+(i>1?1:-1)*(.1165-r),V-sin(a)*u+cos(a)*v]
                         }
                         for(let i=0;i<4;i++){
                            const b=(i+1)%4
                            q(point(i,0),point(b,0),point(b,.003),point(i,.003),0x796a54)
                            q(point(i,.003),point(b,.003),point(b,.014),point(i,.014),tint)
                         }
                         q(point(0,.014),point(1,.014),point(2,.014),point(3,.014),tint)
                      }
                   })
                }
             }
          }
          if(near&&i%11===10)yield
       }
       yield
    }
 }
 function acorn(k,m,x,z,b,s,near){
    const {box,rod}=k
    const black=0x252a24,h=laneY(x,z)
    k.group(x,h,z,b,()=>{
       rod(0,-.215,0,0,.164,0,.153,black,9)
       rod(0,.13,0,0,.682,0,.105,black,8)
       rod(0,.5,0,0,3.198,0,.057,black,8)
       if(!near){
          k.sphere(0,3.563,0,.214,.357,.214,0xeae4d3)
          return
       }
       for(let [y,r] of [[.15,.137],[.687,.115],[.728,.09],[2.914,.089],[3.088,.079],[3.171,.122],[3.762,.222],[3.799,.206]])
          rod(0,y-.016,0,0,y+.017,0,r,black,8)
       course(k,m.iron,[[.074,3.035,black],[.082,3.109,black],[.146,3.171,black],
          [.125,3.248,black],[.146,3.275,black]],10)
       const shape=[[.123,3.263,0xdbd6c8],[.178,3.415,0xf6edd6],[.208,3.62,0xf2efe4],
          [.197,3.754,0xd1cec0]]
       course(k,m.matte,shape,12)
       course(k,m.iron,[[.202,3.786,black],[.191,3.846,black],[.142,3.902,black],[.044,3.943,black],[0,3.962,black]],12)
       rod(0,3.932,0,0,4.036,0,.029,black,6)
       for(let i=0;i<4;i++){
          const a=.5*PI*i
          for(let j=1;j<shape.length;j++){
             const [r,v]=shape[j-1],[R,V]=shape[j]
             rod(r*sin(a),v,r*cos(a),R*sin(a),V,R*cos(a),.013,black,5)
          }
       }
       if(z< -214&&z> -273){
          rod(-.396,2.933,0,.396,2.933,0,.014,black,5)
          for(let p of pair){
             box(p*.251,2.586,0,.279,.678,.01,p===s?0x718646:0xefe5c6)
             for(let q of pair)box(p*.251,2.831,q*.008,.17,.014,.004,p===s?0xaeba78:0x555543)
          }
       }
    })
 }
 function cartSteel(k,m){
    if(m.cartSteel)return m.cartSteel
    const steel=new k.T.MeshStandardMaterial({side:k.T.DoubleSide,color:0xb9bec0,roughness:.348,metalness:.65,vertexColors:true})
    // An inexpensive, wide reflection lobe for spun and brushed metal.
    // The horizon is green here. Below it the hex walk catches the sun.
    steel.customProgramCacheKey=()=>'wien-chrome.2'
    steel.onBeforeCompile=s=>{
       s.uniforms.cartGrain={value:m.sand}
       s.vertexShader='varying vec3 vCart;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCart=position;')
       s.fragmentShader='uniform sampler2D cartGrain; varying vec3 vCart;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 st=vec2(dot(vCart.xz,vec2(.031,.035)),vCart.y*1.493);
          vec4 brush=texture2D(cartGrain,st);
          vec3 wear=texture2D(cartGrain,st*vec2(6.34,.127)).rgb;
          vec3 V=normalize(vViewPosition);
          vec3 R=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz;
          float glint=pow(1.-clamp(dot(normal,V),0.,1.),3.);
          float shelf=.063*sin(13.*R.x+8.8*R.z)+.045*(wear.r-.5)+.021*(brush.b-.5);
          float row=R.y+shelf;
          float canopy=smoothstep(.014,.313,row);
          float sunPatch=smoothstep(.17,.422,row-.17*sin(48.*R.x-9.*R.z));
          vec3 env=mix(vec3(.066,.084,.071),vec3(.397,.408,.37),smoothstep(.111,.604,-row));
          env+=vec3(.572,.574,.547)*exp(-15.*abs(row+.361));
          env+=vec3(.753,.841,.961)*canopy*(.46+.413*sunPatch)
              +vec3(.76,.605,.397)*exp(-10.*abs(row-.166));
          float grain=.158*(brush.r-.5)+.071*(wear.g-.5)+.092*(brush.a-.5);
          outgoingLight=(outgoingLight*.827+env*(.426+.524*glint)*vColor.rgb)*(1.+grain);
          #include <opaque_fragment>
       `)
    }
    return m.cartSteel=steel
 }
 function cartCanopy(k,m,j,lod,top,pole,pz,steel){
    const {T,rod}=k,ribs=8,n=lod?2:k.eco?6:9,R=j?1.096:1.255,high=j?2.514:2.664
    const paper=j?[0xf7ca41,0xecc79d,0xc7442c,0xffe4b9]:[0x1f5da0,0xefb331]
    const P=[],U=[],V=[],I=[],c=new T.Color()
    const frame=lod?0x939992:steel,collar=high-.442
    rod(pole,top-.009,pz,pole,high+.058,pz,.019,frame,7)
    if(!lod){
       for(const y of [collar,top+.019,high])rod(pole,y-.034,pz,pole,y+.036,pz,.034,0x343a39,8)
       rod(pole,high+.014,pz,pole,high+.057,pz,.065,frame,10)
       rod(pole,high+.042,pz,pole,high+.094,pz,.024,0x303233,8)
    }
    // Each sewn wedge has its own tangent and a soft crease along
    // each rib. Separate normals at the eave preserve the rolled hem.
    for(let i=0;i<ribs;i++){
       const a=(i+.186)*tau/ribs,b=(i+1.186)*tau/ribs
       const tip=t=>.014*sin(t*3+.45)+.019*cos(t-.46)
       const point=(u,r,f=0)=>{
          const bow=sin(u*PI),twist=sin(3*PI*u+i)*bow
          const sag=(.055*bow+.012*twist)*r
          const rr=r-.028*bow*r*r+.011*twist*r+.018*f*bow*sin(17*u+i)
          const dy=(high-2.179)*(.44*r+.56*r*r)
          const y=high-dy-sag+r*mix(tip(a),tip(b),u)-f*(.139+.036*bow+.007*twist)
          return [pole+R*rr*mix(sin(a),sin(b),u),y,pz+R*rr*mix(cos(a),cos(b),u)]
       }
       const strip=(rows,layer)=>{
          const first=P.length/3
          for(let l=0;l<rows.length;l++){
             const r=rows[l]
             c.setHex(layer===1&&!lod?0xffffff:paper[i%paper.length])
             for(let t=0;t<=n;t++){
                const u=t/n,v=sin(PI*u),id=P.length/3
                const p=layer===1?point(u,1,r):point(u,r)
                if(layer===2)p[1]+=.029+.017*r
                const shade=(layer===1?.81+.22*r:layer===2?.95:.96-.3*(1-r)**2)
                     *(.91+.101*v+.077*cos(u*7*PI+i)*v-.101*(t===0||t===n))
                P.push(...p);V.push(c.r*shade,c.g*shade,c.b*shade)
                if(layer===1)U.push((4+248*u+256*(i%2))/512,1-(434+59*r+64*j)/gateH)
                else U.push((6+244*u)/512,1-(565+196*r)/gateH)
                if(l&&t)I.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
             }
          }
       }
       strip(lod?[.008,.61,1]:[.011,.214,.408,.65,.822,.971,1],0)
       strip(lod?[0,1]:[0,.114,.55,.956,1],1)
       if(lod)continue
       strip([.012,.196],2)
       let A=[pole,high-.007,pz],B
       for(let r of [.408,.65,1]){
          B=point(0,r);B[1]-=.012
          rod(...A,...B,.008,frame,4)
          if(r===.408)rod(pole,collar,pz,...B,.007,frame,5)
          A=B
       }
       rod(...B,...point(0,.978),.012,0x4a473f,6)
    }
    const g=new T.BufferGeometry()
    for(let [key,data,n] of [['position',P,3],['uv',U,2],['color',V,3]])
       g.setAttribute(key,new T.Float32BufferAttribute(data,n))
    g.setIndex(I);g.computeVertexNormals();k.add(g,lod?m.matte:m.gate);g.dispose()
 }
 function cartAxle(k,m,steel,u,d,r,s,x,y,z){
    const {rod,box}=k,n=k.eco?14:20,track=d+.029
    const hub=t=>r+laneY(x+s*t*track,z-s*u)+threshold-y-.003
    const tyres=foundry(k,0),rims=foundry(k,0)
    rod(u,hub(-1),-track,u,hub(1),track,.034,0x343937,7)
    for(let t of pair){
       const h=hub(t),offset=t*track
       box(u,.239,t*(d-.088),.069,.182,.043,0x4c514e)
       // Rubber shoulder, rolled steel rim, ventilated well and hub.
       // Turn the wheel in the frame of its axle to follow the paving.
       const ring=(F,line,tint)=>F.sheet(n,line.length-1,(a,v,i,l)=>{
          const [radius,depth,shade]=line[l],angle=t*tau*a-PI*.5
          return [u+r*radius*cos(angle),h+r*radius*sin(angle),offset+t*depth,shade]
       },tint,true)
       ring(tyres,[[.61,-.027,.5],[.914,-.032,.66],[.996,-.022,.94],[1,.014,.81],
                   [.931,.028,.96],[.846,.031,.7],[.69,.028,.84],[.603,.018,.65]],0x30322f)
       ring(rims,[[.606,-.027,.45],[.638,.027,1],[.577,.033,1],[.504,.012,.769],
                  [.308,.012,.66],[.23,.034,1],[.07,.035,.729]],0xe0e4dc)
       rod(u,h,offset-t*.033,u,h,offset+t*.046,.019,0x494d49,8)
       rod(u,h,offset+t*.04,u,h,offset+t*.052,.013,steel,6)
       for(let i=0;i<5;i++){
          const a=i*tau/5
          for(let bolt of [false,true]){
             const phi=a+(bolt?PI/5:0),size=r*(bolt?.192:.406)
             const U=u+cos(phi)*size,H=h+sin(phi)*size
             const front=offset+t*(bolt?.042:.017)
             rod(U,H,front-.009*t,U,H,front,bolt?.006:r*.082,bolt?0x4d524f:0x252724,bolt?5:7)
          }
       }
    }
    tyres.emit(m.matte);rims.emit(steel)
 }
 function cartBody(k,m,j,lod,w,d,top,steel){
    const {box,rod}=k,black=0x242827,brass=0xb59458
    const sill=.289
    box(0,(top+sill)*.5,0,2*w-.017,top-sill,d*2-.051,lod?0x90948e:steel)
    box(0,top-.022,0,w*2+.044,.044,d*2+.04,lod?0xc3c6be:steel)
    if(lod){
       box(0,top-.216,d-.008,2*w-.141,.22,.04,j?0x076882:0x94271f)
       for(const a of pair)for(const t of pair){
          const u=a*(w-.19)
          rod(u,.174,t*(d-.02),u,.174,t*(d+.056),.172,black,8)
       }
       return
    }
    box(0,.247,0,w*2-.139,.071,d*2-.103,black)
    box(0,.295,0,w*2-.012,.047,d*2-.047,0x4b514d)
    box(0,top-.052,0,2*w+.005,.022,d*2-.011,0x414443)
    const banner=top-.206
    box(0,banner,d-.014,2*w-.145,.254,.035,0x3c3831)
    signFace(k,m,0,banner,d+.008,2*w-.161,.241,j+1)
    for(let t of pair){
       rod(-w-.023,top-.01,t*(d+.018),w+.023,top-.01,t*(d+.018),.011,steel,7)
       for(let a of pair){
          const u=a*(w-.021)
          box(u,(sill+top)*.5,t*(d-.013),.049,top-sill-.024,.048,steel)
          for(let h of [sill+.091,banner-.081,banner+.081])
             rod(u,h,t*(d+.009),u,h,t*(d+.017),.008,0x666b66,6)
       }
       // Service doors and catches on the staff side.
       const W=w*.906
       box(t*W/2,.615,-d+.015,W-.008,.491,.026,black)
       box(t*W/2,.615,-d+.002,W-.021,.478,.016,steel)
       box(t*.059,.774,-d-.017,.061,.084,.023,0x444947)
       box(t*.059,.774,-d-.032,.024,.049,.019,brass)
    }
    // Pressed stainless panels. A shallow dish on each diagonal gives
    // a travelling highlight without another texture or draw call.
    facets(k,steel,q=>{
       const cells=j?8:11,width=(2*w-.123)/cells
       const rows=2,step=(banner-.461)/rows
       for(let i=0;i<cells;i++)for(let l=0;l<rows;l++){
          const x=-w+.061+i*width,y=.319+l*step
          const peak=[x+width*.5,y+step*.5,d-.014+.0017*sin(i*4+l)]
          const A=[x,y,d-.008],B=[x+width,y,d-.008],C=[x+width,y+step,d-.008],D=[x,y+step,d-.008]
          q(A,B,peak,null,0xd1d3cf);q(B,C,peak,null,0xe5e8e3)
          q(C,D,peak,null,0xfdfdf8);q(D,A,peak,null,0xd6dcde)
       }
    })
    // Louvered end panel with a folded grab rail and locking service
    // hatch. The handle stays within the path's collision allowance.
    for(let a of pair){
       const w0=d-.068
       box(a*(w-.004),.474,0,.015,.241,w0*2,0x333835)
       box(a*(w+.004),.474,0,.011,.225,w0*2-.017,steel)
       for(let t of pair){
          rod(a*(w+.012),.372,t*w0*.78,a*(w+.012),.372,t*w0*.51,.012,0x565d55,6)
          for(let y of [.392,.563])rod(a*(w+.006),y,t*(w0-.021),a*(w+.015),y,t*(w0-.021),.009,brass,6)
       }
       box(a*(w+.021),.563,0,.024,.093,.04,0x444a45)
       rod(a*(w+.02),.539,0,a*(w+.037),.539,0,.011,steel,6)
       for(let i=0;i<4;i++){
          const y=.637+i*.043
          box(a*(w-.006),y,0,.017,.023,w0*1.81,black)
          box(a*(w+.007),y+.014,0,.021,.009,w0*1.84,steel,0,0,a*-.32)
       }
       for(let t of pair){
          const H=top-.093,Z=t*(d-.076)
          box(a*(w+.019),H,Z,.066,.071,.035,steel)
          rod(a*(w+.046),H,Z,a*(w+.057),H,Z,.013,black,6)
       }
       rod(a*(w+.06),top-.093,-d+.037,a*(w+.06),top-.093,d-.037,.018,steel,10)
       rod(a*(w+.06),top-.093,-d*.49,a*(w+.06),top-.093,d*.49,.023,0x363937,10)
    }
 }
 function cartCounter(k,m,j,w,d,top,steel){
    const {rod,box}=k,{counter,x,z,staff,reach}=carts[j],s=j?-1:1
    const u=(z-staff[1])*s,v=(staff[0]-x)*s+reach
    const black=0x252827,trim=0x545854
    box(u,counter-.035,v,.277,.078,.249,black)
    box(u,counter+.003,v,.222,.009,.182,0x477073)
    for(let a=0;a<3;a++)box(u-.048+.049*a,counter+.012,v-.066,.021,.012,.017,0xe4e0c9)
    if(j){
       box(.298,top+.013,.021,.517,.029,.423,trim)
       box(.298,top+.032,.021,.491,.024,.401,steel)
       for(let a of pair){
          box(.298,top+.046,.021+.186*a,.475,.016,.01,steel)
          rod(.298+.091*a,top+.04,.021,.298+.091*a,top+.093,.021,.009,steel,6)
          rod(.298+.168*a,top+.042,-.175,.298+.115*a,top+.042,-.175,.014,trim,6)
       }
       rod(.185,top+.093,.021,.411,top+.093,.021,.013,black,8)
       for(let l=0;l<3;l++){
          const x=-.534+l*.146,h=top+.142+l*.044
          rod(x,top,.132,x,h,.132,.061,0xfff3c6,10)
          rod(x,top+.036,.132,x,top+.082,.132,.065,0xc84837,10)
          for(let a=0;a<=l+1;a++)rod(x,h-.017*a,.132,x,h-.017*a+.006,.132,.066,0xede0c2,10)
          rod(x,h+.002,.132,x,h+.009,.132,.055,0x534733,10)
       }
    }else{
       // Steam cabinet, rolled edges of the drain tray and upright
       // three-sided guard. The fourth side opens towards the server.
       box(-.358,top+.054,.122,.926,.104,.446,steel)
       box(-.358,top+.108,.122,.875,.013,.395,trim)
       box(-.358,top+.114,.122,.841,.011,.354,0x4c3c31)
       const L=-.819,R=.103,A=-.091,B=.337,H=top+.373
       for(let x of [L,R])for(let z of [A,B]){
          rod(x,top+.092,z,x,H,z,.012,steel,6)
          rod(x,H-.015,z,x,H+.012,z,.015,trim,6)
       }
       for(let y of [top+.118,H]){
          for(let x of [L,R])rod(x,y,A,x,y,B,.009,steel,6)
          for(let z of [A,B])rod(L,y,z,R,y,z,.009,steel,6)
       }
       const glass=m.wienGlass??=new k.T.MeshStandardMaterial({color:0xc8e3e6,side:k.T.DoubleSide,
          roughness:.137,transparent:true,opacity:.113,depthWrite:false})
       facets(k,glass,q=>{
          const y=top+.12
          q([L,y,B],[R,y,B],[R,H,B],[L,H,B])
          for(let x of [L,R])q([x,y,A],[x,y,B],[x,H,B],[x,H,A])
       })
       // Red and yellow squeeze bottles, with ridged collars and
       // separate nozzle tips, in the caddy next to the steam table.
       box(.358,top+.017,.231,.278,.029,.143,steel)
       for(let l=0;l<2;l++){
          const x=.292+l*.133,col=l?0xc4341c:0xecad19
          rod(x,top+.023,.234,x,top+.192,.234,.049,col,10)
          rod(x,top+.16,.234,x,top+.217,.234,.039,col,9)
          rod(x,top+.07,.234,x,top+.121,.234,.05,0xe5d9bc,10)
          rod(x,top+.202,.234,x,top+.229,.234,.032,0xe9ddc8,9)
          rod(x,top+.227,.234,x,top+.251,.234,.014,0x9c2c21,7)
          rod(x,top+.242,.234,x,top+.272,.234,.006,0xb12d17,6)
       }
    }
    // A screwed-on insulated cooler. The printed menu is
    // on the approach side of each stand, just above the front rim.
    const cx=j?-.555:.706,W=j?.159:.194,Z=j?-.132:.022,D=j?.132:.271,H=top+(j?.214:.312)
    box(cx,(top+H)*.5,Z,2*W,H-top-.003,2*D,steel)
    box(cx,H,Z,2*W+.021,.015,2*D+.023,black)
    box(cx,H+.017,Z,2*W+.036,.026,2*D+.032,steel)
    const X=cx-W-.004,Y=top+(H-top)*.531,w0=D*.886,h=w0*.415
    facets(k,m.gate,q=>{
       const y=1-(563+104*j)/gateH
       q([X,Y-h,Z-w0,.516,y-.126],[X,Y-h,Z+w0,.995,y-.126],
          [X,Y+h,Z+w0,.995,y],[X,Y+h,Z-w0,.516,y])
    })
    for(let i=0;i<(j?3:5);i++){
       const x=cx+(j?.104:.125)*(i%3-1),z=Z+(j?0:i<3?-.071:.069),t=H+.029
       const tint=[0x992827,0x596b39,0x2b6590,0xc59423,0x982621][i]
       rod(x,t,z,x,t+.123,z,.039,tint,9)
       rod(x,t+.036,z,x,t+.071,z,.041,0xe6ddc4,9)
       rod(x,t+.119,z,x,t+.131,z,.036,steel,9)
    }
 }
 function cartPretzels(k,m,top){
    const food=foundry(k,1)
    // A single continuous twist per knot. Pull the two ends up on
    // opposite sides of the cross, above the crust of the loop.
    const loop=[[-.079,.03,.018],[-.055,.009,.034],[.016,-.024,.047],[.087,-.026,.022],
       [.103,.009,.007],[.077,.055,.003],[.018,.082,.003],[-.047,.077,.004],
       [-.093,.046,.006],[-.104,.002,.009],[-.081,-.03,.012],[-.026,-.033,.012],
       [.053,.019,.024],[.078,.039,.018]]
    for(let i=0;i<5;i++){
       const x=i<3?-.642+i*.284:-.499+(i-3)*.282,y=top+(i<3?.129:.157),z=i<3?.22:.056
       const slip=.072*sin(5*i+.13)
       food.group(x,y,z,slip,0,0,()=>{
          const path=loop.map(([u,v,d],l)=>[u,d+v*.163,-v,.017+.003*cos(4*l)])
          food.tube(path,[0xc57532,0xa85622,0xb85d21,0xd48a45,0xb45a26][i],6,[0,1,0],k.eco?1:2)
          for(let a=2;a<10;a+=k.eco?3:1){
             const [x,y,z,r]=path[a]
             food.rod([x,y+r-.002,z],[x+.002,y+r+.002,z],.003,0xecd6ac,3)
          }
       })
    }
    food.emit(m.matte)
 }
 function* refreshment(k,m,j,lod){
    const {x,z,w,d,yaw,counter}=carts[j],s=j?-1:1
    const y=laneY(x,z)+threshold,top=counter-.072
    const mount=fn=>k.group(x,y,z,yaw,fn)
    const steel=!lod&&cartSteel(k,m)
    mount(()=>cartBody(k,m,j,lod,w,d,top,steel))
    if(!lod)yield
    mount(()=>cartCanopy(k,m,j,lod,top,j?.342:-.682,-.264,steel))
    if(lod)return
    yield
    for(const a of pair){
       mount(()=>cartAxle(k,m,steel,a*(w-.19),d,a<0?.186:.154,s,x,y,z))
       yield
    }
    mount(()=>cartCounter(k,m,j,w,d,top,steel))
    if(!j){yield;mount(()=>cartPretzels(k,m,top))}
 }
 function* laneIron(k,m,lod){
    if(lod===2)return
    const near=!lod,simple=k.eco||lod===1
    const black=0x25261f
    for(let row of pickets){
       let previous
       for(let [j,p] of row.entries()){
          if(!p){previous=null;continue}
          const [x,z]=p,y=laneY(x,z)
          if(near){
             k.rod(x,y-.132,z,x,y+.673,z,.021,black,5)
             k.rod(x,y+.651,z,x,y+.699,z,.027,black,6)
          }
          if(previous){
             const [X,Y,Z]=previous
             for(let h of near?[.235,.609]:[.609])k.rod(X,Y+h,Z,x,y+h,z,simple?.012:.014,black,near?5:3)
          }
          previous=[x,y,z]
          if(near&&j%17===16)yield
       }
    }
    if(near)yield
    for(let [i,row]of castIron.entries()){
       acorn(k,m,...row,near)
       if(near&&i%4===3)yield
    }
    yield
    if(lod)return
    const furn=furniture(k,m,false)
    for(let [i,[a,b,y,angle,h]] of seatWalk.entries()){
       furn.bench([a+WX,b+WZ,y,angle,h],0x52412e)
       if(i%5===4)yield
    }
    const garden=window.CityBotanical?.(k,{name:'Wien Walk',seed:9124,fine:false})
    if(garden){
       for(let [x,z,b,s,i] of borders){
          const y=laneY(x,z)-.155
          if(i%7===3){
             garden.add('annual',x,y,z,1.074,.619,0xd19ab3,{yaw:b})
             garden.add('grass',x+.38*s,y,z+.78,1.093,.799,0x93ac73,{yaw:b})
          }else if(i%3||!k.eco){
             garden.add('laurel',x,y,z,1.775,.733+.216*sin(i*.94+s),0xe0d4be,{yaw:b,aspect:1.483})
          }
       }
       for(let v of [1,-1]){
          const u=v===1?-.851:-11.165
          for(let i=0;i<10;i++){
             const x=u+v*1.452*i,z=-162.031-.19*cos(i*4.151)
             if(strong(x,z,.744)||x>12.47||x< -16.974)continue
             garden.add('laurel',x,laneY(x,z)-.153,z,1.911,1.263+sin(i)*.388)
          }
       }
       garden.flush()
    }
 }
 // Original study of different dog breeds and poses in the temporary
 // exhibition space. Keep the primary access to the Zoo open.
 const hitches=[[-.587,-152.981],[4.529,-155.336],[8.872,-151.341]]
 const dogs=[
    [-2.139,-152.114,-.691,.982,1,0],[-1.365,-154.776,-1.434,1.034,0,0],
    [.417,-151.449,1.622,.783,2,0],[1.143,-153.488,2.187,.953,0,0],
    [3.517,-154.582,-1.131,.716,1,1],[4.092,-157.091,2.795,1.161,3,1],
    [6.202,-155.113,1.214,.841,2,1],[7.122,-150.491,-.582,1.043,3,2],
    [9.707,-149.915,.721,.971,0,2],[9.512,-153.174,-1.233,.788,1,2]
 ]
 function dog(F,x,y,z,yaw,size,pose,tint,lod,side){
    const {oval,tube,group,fine,hoop}=F
    const sit=pose===1,sniff=pose===2,long=pose===3,detail=!lod
    const high=sniff?.482:long?.719:.667,haunch=sit?.274:long?.592:.646
    const w=long?.768:1,d=sit?.741:1
    const h=sniff?.331:sit?.967:.922
    const n=fine?12:lod?4:8
    const base=tint[0],brow=tint[1],light=tint[2],nose=tint[3]
    const v=(p,c=base,r=n)=>tube(p,c,r,[1,0,0],fine?2:1)
    // A narrow beveled plinth keeps all four paws in contact with
    // the paving across the small crossfall of the plaza.
    const collar=mix(high,h,.592)
    group(x,y,z,yaw,0,0,()=>{
       if(detail){
          const b=.633
          tube([[0,-.006,0,.243,b],[0,.022,0,.243,b],[0,.033,0,.234,b-.009]],
             0x5b564e,fine?24:16)
          for(let a of pair)for(let e of pair)oval(a*.178,.036,e*.269,.011,.006,.011,light,0,0,0,5)
       }else oval(0,.023,0,.25,.024,.641,0x4b453b,0,0,0,n)
       v([[0,haunch,-.459*d,.066,.123],[0,haunch,-.373*d,.183*w,.214],[0,haunch+.031,-.237*d,.179*w,.21],
          [0,.456*haunch+.542*high,-.019,.136*w,.171],[0,high,.136,.171*w,.234],
          [0,high,.294,.179*w,.238],[0,high-.035,.381,.097,.144]])
       v([[0,high-.041,.169,.174,.159],[0,high+.036,.269,.169,.191],
          [0,mix(high,h,.581),.353,.133,.155],[0,h,.452,.094,.117]],brow)
       // Expressive stances use different shoulder, flank and paw stations.
       for(let s of pair){
          const t=sniff?s*.082:!sit?s*.062:.008
          v([[s*.129*w,high,.199,.077],[s*.127*w,high-.142,.197,.071],
             [s*.122*w,high*.574,.178,.057],[s*.116,.132,.273+t,.039],
             [s*.113,.08,.275+t,.049]],base,n)
          oval(s*.113,.071,.309+t,.064,.039,.1,brow,0,.097*s,0,n)
          if(sit){
             v([[s*.124,.271,-.31,.143,.169],[s*.156,.228,-.115,.107,.135],[s*.151,.111,-.161,.073,.071],
                [s*.147,.078,-.048,.048,.063]],brow,n)
          }else{
             v([[s*.119*w,haunch,-.298,.117,.163],[s*.141*w,haunch-.126,-.277,.116,.163],
                [s*.126,haunch*.615,-.223,.082,.098],[s*.115,.217,-.393-t,.048,.046],
                [s*.126,.088,-.402-t,.04,.045]],brow,n)
          }
          oval(s*.135,.064,sit?-.019:-.367-t,.067,.037,.091,light,0,.073*s,0,n)
          if(detail)for(let i=-1;i<=1;i++)
             oval(.116*s+.027*i,.062,.374+t,.016,.019,.046,light,0,.067*i,0,5)
       }
       const tail=sit?[[0,.211,-.28,.063],[0,.108,-.478,.053],[.152,.077,-.592,.049],[.324,.054,-.524,.038],[.434,.061,-.401,.011]]:
          [[0,haunch+.054,-.357,.066],[0,haunch+.027,-.501,.057],[.056,haunch+.073,-.682,.046],
           [.098,haunch+.178,-.766,.042],[.119,haunch+.307,-.696,.033],[.067,haunch+.333,-.618,.012]]
       v(tail,brow,detail?6:4)
       group(0,h,.456,sit?-.36:long?.34:.063,sniff?.848:sit?-.286:.029,sit?.198:-.065,()=>{
          oval(0,.023,.006,.151*w,.145,.167,base,0,0,0,n)
          v([[0,-.021,.046,.115*w,.078],[0,-.036,.142,.092*w,.072],
             [0,-.058,long?.298:.236,.067*w,.052],[0,-.063,long?.333:.269,.061*w,.039]],brow,n)
          oval(0,-.039,long?.333:.268,.062*w,.046,.041,nose,.166,0,0,n)
          for(let s of pair){
             if(long||sniff){
                tube([[s*.108,.067,-.021,.063,.062],[s*.169,.032,-.055,.072,.041],
                   [s*.176,-.079,-.065,.071,.032],[s*.164,-.187,-.041,.026,.023]],brow,n,[0,0,1])
             }else v([[s*.079,.104,-.013,.076,.055],[s*.103,.182,-.046,.051,.031],
                [s*.136,.259,-.075,.007,.009]],brow,n)
             if(!detail)continue
             oval(s*.098*w,.036,.126,.019,.021,.017,nose,0,.143*s,0,6)
             oval(.092*s*w,.059,.112,.051,.023,.031,light,.166,s*.506,s*.067,6)
             v([[s*.047,-.085,.231,.005],[s*.072,-.088,.182,.008],[s*.1,-.067,.112,.003]],nose,4)
          }
       })
       if(detail){
          // Raised collar and a real connection point on the cheek
          // nearest the post. A small ring takes the load on that side.
          const pitch=sniff?.641:sit?-.938:-.809
          hoop(0,collar,.351,.151,.162,.019,light,fine?18:12,pitch)
          oval(side*.164,collar,.351,.021,.035,.028,brow,0,0,0,7)
          hoop(side*.179,collar,.351,.026,.032,.007,nose,9,0,PI/2)
          const y=collar-.162*cos(pitch),z=.351-.162*sin(pitch)
          tube([[0,y+.01,z,.007],[0,y-.027,z+.006,.006]],nose,5)
          oval(0,y-.047,z+.006,.028,.032,.008,light,0,0,0,8)
          for(let a of pair){
             // Model the soft fold from the shoulder to the brisket.
             // These incisions fade into the larger volume at each end.
             tube([[a*.056,high+.112,.407,.003],[a*.124,high+.034,.361,.012],
                [a*.151,high-.044,.302,.013],[a*.168,high-.117,.234,.003]],brow,5,null,fine?2:1)
          }
       }
    },size)
    return [x+(.351*sin(yaw)+side*.179*cos(yaw))*size,y+size*(collar-.025),z+(.351*cos(yaw)-side*.179*sin(yaw))*size]
 }
 // Each lead starts at the side of the collar. It falls in a shallow
 // curve under its own weight, clear of the legs and granite.
 function lead(F,from,u,Y,v,side,yaw,tint){
    const dx=from[0]-u,dz=from[2]-v,d=hypot(dx,dz)
    const x=u+.079*dx/d,z=v+.079*dz/d,angle=atan2(dx,dz)
    const sag=clamp(.146*d,.073,.237)
    const point=t=>{
       const a=side*min(.122,.064*d)*8*t*(1-t)**2
       return [mix(from[0],x,t)+a*cos(yaw),mix(from[1],Y-.027,t)-4*sag*t*(1-t),
          mix(from[2],z,t)-a*sin(yaw)]
    }
    F.hoop(x,Y,z,.021,.034,.0067,0x495951,8,0,angle+PI/2)
    F.rod(point(0),point(.037),.0127,0x998156,6)
    F.rod(point(.968),point(1),.0121,0x96764b,6)
    F.tube(Array.from({length:13},(_,i)=>[...point(.033+.939*i/12),.0082]),tint,5)
 }
 function artNotice(k,m,lod){
    // Mount the board on the back of the existing cap. No second
    // footprint or collision proxy in the visitor walk.
    const x=-1.081,z=-160.748,w=.59,h=.783,y=laneY(x,z)+1.192+h
    k.box(x,y,z,2*w+.014,2*h+.014,.043,0xbb8767)
    if(lod)return
    for(const side of pair){
       const X=x+side*.412
       k.box(X,y-.062,z-.054,.041,1.573,.034,0x756657)
       k.box(X,y-h-.016,z-.054,.128,.042,.153,0x84796d)
       for(const t of pair)
          k.rod(X,y+t*.717,z+.016,X,y+t*.717,z+.033,.007,0x745747,7)
    }
    const front=z+.025,l=320/512,r=504/512,low=1-250/gateH,high=1-6/gateH
    facets(k,m.gate,q=>q([x-w,y-h,front,l,low],[x+w,y-h,front,r,low],
       [x+w,y+h,front,r,high],[x-w,y+h,front,l,high]))
 }
 function* exhibit(k,m,lod){
    if(lod===2)return
    artNotice(k,m,lod)
    const patinas=[
       [0x827257,0x746244,0x928166,0x3c3222],[0x50695c,0x455e54,0x819589,0x292b20],
       [0xbcb19d,0xaca491,0xccc4b3,0x564d40],[0x7b7c78,0x969692,0xabaeaa,0x3d3d37]
    ]
    if(!lod){
       const P=foundry(k,1)
       for(const [x,z] of hitches){
          const y=laneY(x,z)+threshold
          P.tube([[x,y-.008,z,.123],[x,y+.011,z,.123],[x,y+.023,z,.114],
             [x,y+.031,z,.082],[x,y+.048,z,.066],[x,y+.695,z,.066],
             [x,y+.726,z,.059],[x,y+.747,z,.039],[x,y+.754,z,.013]],0x029598,16)
          P.hoop(x,y+.041,z,.072,.072,.006,0x087779,14,PI/2)
          for(let i=0;i<4;i++){
             const a=tau*(i+.25)/4
             P.oval(x+.095*cos(a),y+.027,z+.095*sin(a),.011,.007,.011,0x4e625d,0,0,0,5)
          }
       }
       P.emit(m.iron)
       // Keep the small metal fittings off the wall and walk batches.
       yield
    }else for(let [x,z]of hitches){
       const y=laneY(x,z)+threshold
       k.rod(x,y,z,x,y+.754,z,.066,0x029598,9)
       k.rod(x,y-.003,z,x,y+.035,z,.117,0x107f7f,9)
    }
    const leads=[0x342721,0x1c343a,0x67342d,0x8c291e,0x403438,0x47322d,0x922d25]
    for(let j=0;j<dogs.length;j++){
       const [x,z,yaw,size,pose,t]=dogs[j]
       const F=foundry(k,lod?0:k.eco?1:2)
       const [u,v]=hitches[t],Y=laneY(u,v)+threshold+.369+.034*(j%4)
       const side=(u-x)*cos(yaw)-(v-z)*sin(yaw)<0?-1:1
       const from=dog(F,x,laneY(x,z)+threshold,z,yaw,size,pose,patinas[j%4],lod,side)
       F.emit(j%4===2?m.stone:m.cast)
       if(lod){if(j%4===3)yield;continue}
       const T=foundry(k,0)
       lead(T,from,u,Y,v,side,yaw,leads[j%leads.length])
       T.emit(m.iron)
       yield
    }
 }
 const wienWalk={bins:[],north:29,...focus(WX,WZ),w:86,depth:203,h:21,absoluteY:true,
    phased:true,phaseMid:true,phaseFar:true,nearRange:49,midRange:161,
    init:walkInit,walk:walkFeet,block:walkSolid,seats:seatWalk,vendors,
    route:walkAx.map(([x,z])=>[x-WX,z-WZ]),
    build(k,b,lod=0){
       k.group(b.x,0,b.z,b.ry,()=>k.group(-WX,0,-WZ,0,()=>schedule(k,'Wien',program())))
       function* program(){
          const m=yield* palette(k)
          if(lod!==2)yield* footTile(k,m)
          yield* paver(k,m,lod)
          if(!lod)yield* signAtlas(k,m)
          yield* perimeter(k,m,lod)
          yield* exhibit(k,m,lod)
          if(lod!==2)for(let i=0;i<carts.length;i++){yield* refreshment(k,m,i,lod);yield}
          yield* laneIron(k,m,lod)
       }
    }
 }
 const grandArmy={bins:[],north:29,...focus(SX,SZ),w:48,depth:72,h:23,absoluteY:true,
    phased:true,phaseMid:true,phaseFar:true,nearRange:97,midRange:258,
    init:northInit,walk:northWalk,block:northBlock,seats,
    build(k,b,lod=0){
       k.group(b.x,0,b.z,b.ry,()=>schedule(k,'Sherman',program()))
       function* program(){
          const m=yield* palette(k)
          yield* northern(k,m,lod)
       }
    }
 }
 window.Landmarks||={}
 window.Landmarks.grandArmy=grandArmy
 window.Landmarks.pulitzer=pulitzer
 window.Landmarks.wienWalk=wienWalk
 // Also used by the two smaller bronze groups at Conservatory Water.
 window.CityParkCast={foundry,portrait,hand,palette}
})()
