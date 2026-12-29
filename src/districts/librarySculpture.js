// The Library Lions, after Edward Clark Potter and the Piccirilli brothers.
// Local +Z faces Fifth Avenue, +X faces 42nd. Dimensions in metres, with
// the Smithsonian's approximate base and figure dimensions as controls.
;(()=>{
 const {sqrt,abs,sin,cos,min,max,round,pow}=Math,pi=Math.PI,tau=pi*2,S=[-1,1]
 const step=4.064,axis=16.78,centre=64.936
 function solid(x,z){
   return abs(abs(x)-axis)<1.159&&abs(z-centre)<2.149
 }
 // Projecting square cornice, hollow mouldings and recessed rectangular
 // fields. The top slab is the same rose-toned stone as the sculpture.
 function pedestal(marble,relief){
   const {course,sheet,emit}=relief()
   const light=0xe6d9ca,cool=0xc6c3bc,deep=0x8f8479
   course(0,0,[
      [1.29,.954,1.937],[1.32,.987,1.961,.736],[1.418,.987,1.961,.929],
      [1.442,.982,1.956,1.056],[1.465,.924,1.891,.96],[1.511,.919,1.884,.724],
      [1.549,.901,1.867,.99],[1.61,.901,1.867,.741],
      [1.654,.882,1.846,1.093],[1.722,.799,1.749,.889],
      [1.758,.798,1.748,.722],[1.782,.784,1.73,1.036]],light)
   // A projected bevel around each tablet. The centre remains one piece
   // of stone, with no tile joint running through the inset.
   for(let i=0;i<4;i++){
      const A=i*pi/2,r=i%2?.78:1.727,w=i%2?1.618:.682
      const xyz=(u,v,d,l)=>[u*cos(A)+d*sin(A),v,d*cos(A)-u*sin(A),l]
      sheet(4,5,(u,v,n,j)=>{
         const inset=[0,.009,.029,.037,.06,.075][j]
         return xyz((n===0||n===3?1:-1)*(w-inset),2.407+(n<2?1:-1)*(.544-inset),
           r+[0,.028,.044,.043,.018,.013][j],[.65,1.033,1.143,.683,.804,.513][j])
      },light,true)
      sheet(3,3,(u,v,n,j)=>xyz((2*u-1)*(w-.07),2.407+.944*(v-.5),r+.011,
         [.78,1,1.011,.789][j]*(n===0||n===3?.913:1)),cool)
   }
   course(0,0,[
      [2.993,.775,1.708],[3.012,.813,1.759,.501],[3.062,.813,1.759,.864],
      [3.077,.791,1.742,.676],[3.124,.797,1.756,.541],
      [3.21,.876,1.813,.676],[3.256,.887,1.817,.943],
      [3.303,.954,1.892,.523],[3.36,.954,1.892,.632],
      [3.381,.978,1.917,.811],[3.517,.978,1.917,.94],
      [3.533,.995,1.939,.848],[3.589,.995,1.939,1.122],
      [3.619,.896,1.865,.911],[3.647,.806,1.786,.86],
      [3.681,.801,1.781,.738],[3.716,.787,1.761,.715,deep],
      [3.745,.784,1.773,.905],[4.034,.784,1.773,.854,0xd7c5b7],
      [step,.763,1.754,.959,0xe0ccbb]
   ],light)
   sheet(6,10,(u,v)=>{
     const x=(2*u-1)*.763,z=(1-2*v)*1.754
     const toes=abs(abs(x)-.436)<.19&&z>.71
     const chest=z<.98&&abs(x)<.59
     return [x,step,z,toes||chest?.41:.853]
   },0xd8c2b3)
   emit(marble)
 }
 function build(k,s,lod,{wallMap,base,chalk,mist,relief}){
   const {T,box:B,sphere:E,group:G}=k,cache=k.shared.libraryLions||={}
   const phase=k.phases||((...list)=>list.forEach(f=>f()))
   const pink=0xd6c0af
   // The lower granite block is engaged with the terrace. The raised block
   // of Tennessee marble above the mouldings is integral with each lion.
   B(0,.764,0,1.924,1.568,3.898,wallMap)
   B(0,2.388,0,1.561,1.788,3.454,wallMap)
   if(lod||!relief){
     B(0,3.43,0,1.943,.289,3.821,mist)
     B(0,3.831,0,1.544,(step-3.831)*2,3.391,wallMap)
     B(0,1.556,0,1.785,.205,3.664,mist)
   }
   if(lod){
     if(lod===2){
       B(0,4.518,-.244,1.203,.943,2.583,pink)
       E(0,5.235,.553,.563,.713,.651,pink)
       return
     }
     E(0,4.484,-.296,.58,.552,1.376,pink)
     E(0,5.115,.406,.641,.856,.706,pink)
     E(0,5.592,.889,.452,.398,.562,pink)
     for(const t of S){
       E(.41*t,4.241,1.014,.163,.187,.761,pink)
       E(.429*t,4.51,-.996,.244,.58,.396,pink)
     }
     return
   }
   // Rise and lower shoulder are on the surveyed axis.
   const marble=cache.roseStone||=new T.MeshStandardMaterial({roughness:.821,map:wallMap.map,vertexColors:true,side:T.DoubleSide})
   if(!marble.userData.carved){
     marble.customProgramCacheKey=()=>'LibraryLionPink'
     marble.onBeforeCompile=q=>{
       q.vertexShader='varying vec3 nyLionStone;\n'+q.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\n nyLionStone=position;')
       q.fragmentShader='varying vec3 nyLionStone;\n'+q.fragmentShader.replace('#include <map_fragment>',`
        #ifdef USE_MAP
        {
          vec3 lionN=inverseTransformDirection(normalize(vNormal),viewMatrix);
          vec3 blendN=abs(lionN);
          blendN*=blendN;blendN/=max(.001,dot(blendN,vec3(1.)));
          vec3 uvp=nyLionStone*.778;
          float flake=dot(vec3(texture2D(map,uvp.yz).r,texture2D(map,uvp.xz).r,texture2D(map,uvp.xy).r),blendN);
          float veins=texture2D(map,vec2(nyLionStone.x+nyLionStone.z*.53,nyLionStone.y)*.523).g;
          diffuseColor.rgb*=.819+.211*flake+.087*veins;
        }
        #endif`)
     }
     marble.userData.carved=true
   }
   if(relief)pedestal(marble,relief)
   G(0,step,0,0,()=>sculpt(k,s,marble,phase))
 }
 function sculpt(k,s,stone,phase){
   const {T}=k,parts=[],r=k.rng(s>0?1911:1912)
   const coarse=!!k.eco
   const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
   let p=[],indices=[],shade=[],facial=0
   // Build low-resolution elevations on all five exposed sides as part
   // of the sculpt. These temporary fields darken the undercut cheeks,
   // slots between the toes and the hollows behind the mane when shaded.
   const nx=61,ny=78,nz=120,t=29
   const maps=[ny*nz,ny*nz,nx*nz,nx*ny,nx*ny].map(l=>new Float32Array(l).fill(-5))
   const offsets=[ny,ny,nx,nx,nx].map(w=>[1,-1,w,-w,w+1,w-1,1-w,-1-w,3,-3,w*3,-w*3])
   function vertex(x,y,z,v){
     // The visitor sees the face from below the extended paws. Carry
     // the cheek locks forward with the muzzle, stopping at the ears.
     // The two readings differ slightly at the brow and lip.
     if(facial){
       const u=max(0,min(1,(z-.431)*1.46)),f=u*u*(3-2*u)*facial
       const h=y-1.412
       x+=f*(x*.133-s*.034)
       y+=f*(h*.107-(z-.536)*(s<0?.122:.086))
       z+=f*(.139+.206*h)
     }else if(z>1.391&&y<.349){
       const t=min(1,(z-1.391)/.182)
       y*=1+.211*t
       x+=.091*t*(x-(x>0?.39:-.39))
     }
     const i=30+round(t*x),j=9+round(t*y),u=59+round(t*z)
     const X=j+u*ny,Y=i+u*nx,Z=i+j*nx
     maps[0][X]=max(x,maps[0][X]);maps[1][X]=max(-x,maps[1][X])
     maps[2][Y]=max(y,maps[2][Y])
     maps[3][Z]=max(z,maps[3][Z]);maps[4][Z]=max(-z,maps[4][Z])
     p.push(x,y,z);shade.push(v)
   }
   function ambient(axis,key,top){
     let f=0
     const d=maps[axis],o=offsets[axis]
     for(let i=0;i<12;i++){
       const rise=d[key+o[i]]-top
       if(rise>0)f+=min(1,rise*(i<8?21.4:9.05))
     }
     return f/12
   }
   function commit(){parts.push([p,indices,shade]);p=[];indices=[];shade=[]}
   function bake(part){
     const [p,index,shade]=part,C=new Float32Array(p.length)
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setIndex(index);g.computeVertexNormals()
     const N=g.attributes.normal.array
     for(let l=0,j=0;l<p.length;l+=3,j++){
       const x=p[l],y=p[l+1],z=p[l+2],X=N[l],Y=N[l+1],Z=N[l+2]
       const h=30+round(x*t),v=9+round(y*t),u=59+round(z*t)
       let a=0
       if(abs(X)>.135)a+=X*X*ambient(X>0?0:1,v+u*ny,X>0?x:-x)
       if(abs(Z)>.135)a+=Z*Z*ambient(Z>0?3:4,h+v*nx,Z>0?z:-z)
       if(Y>.05)a+=Y*Y*ambient(2,h+u*nx,y)
       const luma=shade[j]*(.969+.044*r()+.022*cos(z*12.5+x*3.7+y*.81))
         *max(.34,1-a*.811-.194*max(0,-Y)-.372*max(0,1-14*y))
       const dusk=.043*sin(z*4.18+x*3.07+y*1.41)
       C[l]=luma*(.826+dusk);C[l+1]=luma*(.673+dusk);C[l+2]=luma*(.558+dusk)
     }
     g.setAttribute('color',new T.BufferAttribute(C,3))
     k.add(g,stone)
   }
   // Subdivide smooth sections independently of the radial vertex count.
   function interpolate(points,m=2){
     if(m===1)return points
     const rows=[]
     for(let i=0;i<points.length-1;i++){
       const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)]
       rows.push(b)
       for(let j=1;j<m;j++){
         const x=j/m
         rows.push(b.map((v,l)=>v+.5*x*(c[l]-a[l]+x*(2*a[l]-5*v+4*c[l]-d[l]+x*(3*v-3*c[l]+d[l]-a[l])))))
       }
     }
     rows.push(points.at(-1));return rows
   }
   function join(n){
     const base=p.length/3-n
     for(let i=0;i<n;i++){
       const a=base+i,b=base+(i+1)%n
       indices.push(a-n,b-n,a,b-n,b,a)
     }
   }
   function cap(n,beg){
     const a=p.length/3-n
     for(let t=1;t<n-1;t++)if(beg)indices.push(a,a+t+1,a+t);else indices.push(a,a+t,a+t+1)
   }
   // Longitudinal sections. The base of the rib cage broadens into the
   // supporting plane without burying the forelegs.
   function profile(points,lum=1,n=16){
     const rows=interpolate(points.map(([z,w,y0,y1,x=0,p=1])=>[z,w,y0,y1,x,p]),coarse?1:2)
     for(let j=0;j<rows.length;j++){
       const [z,w,h,H,x,c]=rows[j]
       for(let i=0;i<n;i++){
         const a=tau*i/n
         vertex(x+w*cos(a),h+(H-h)*(.5+.5*sin(a)),z,lum*c)
       }
       if(j)join(n);else cap(n,true)
     }
     cap(n,false)
   }
   function curve(points,lum=1,n=7,flutes=0,subdiv=1){
     const rows=interpolate(points.map(([x,y,z,r,h=r,t=1])=>[x,y,z,r,h,t]),coarse?1:subdiv)
     for(let j=0;j<rows.length;j++){
       const [x,y,z,w,h,d]=rows[j],A=rows[max(0,j-1)],B=rows[min(rows.length-1,j+1)]
       a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize()
       if(!j)b.copy(abs(a.x)>.839?Y:X)
       b.addScaledVector(a,-b.dot(a)).normalize()
       c.crossVectors(a,b)
       for(let i=0;i<n;i++){
         const v=i*tau/n,rib=flutes?sin(v*flutes+j*.212):0
         const r=(1+.086*rib)*cos(v)*w,q=(1+.121*rib)*sin(v)*h
         vertex(x+b.x*r+c.x*q,y+b.y*r+c.y*q,z+b.z*r+c.z*q,lum*d*(1+.102*rib))
       }
       if(j)join(n);else cap(n,true)
     }
     cap(n,false)
   }
   function oval(x,y,z,w,h,d,l=1,n=8,tilt=0){
     const t=cos(tilt),s=sin(tilt)
     // One vertex at each pole instead of tiny almost coincident caps.
     const first=p.length/3
     vertex(x-h*s,y-h*t,z,l)
     for(const [f,r] of [[-.731,.682],[-.149,.982],[.49,.887],[.858,.502]]){
       for(let k=0;k<n;k++){
         const u=r*w*cos(k*tau/n)
         vertex(x+h*s*f+u*t,y+h*t*f-u*s,z-d*r*sin(k*tau/n),l)
       }
       if(f>-.73)join(n)
     }
     const end=p.length/3
     vertex(x+h*s,y+h*t,z,l)
     for(let k=0;k<n;k++){
       const b=(k+1)%n
       indices.push(first,first+1+b,first+1+k,end,end-n+k,end-n+b)
     }
   }
   function body(){
     profile([[-1.639,.026,.198,.399],[-1.578,.244,.01,.653],[-1.404,.476,.006,.824],
       [-1.189,.523,-.008,.952],[-.972,.511,.002,.982],[-.685,.449,.021,.943],[-.447,.49,.042,.917],
       [-.209,.542,.012,.953],[-.027,.533,-.006,1.001],[.161,.512,-.012,1.119],[.353,.484,.008,1.234],
       [.524,.458,.026,1.056],[.691,.35,.097,.885],[.829,.181,.193,.671],[.872,.017,.313,.534]],1,14)
     for(const t of S){
       // Back haunch and raised stifle. A separate hock folds back along
       // the supporting marble, with a small toe breaking the upper edge.
       profile([[-1.57,.014,.129,.382,.283*t],[-1.453,.098,.017,.569,.347*t],[-1.269,.14,.044,.837,.441*t],
         [-1.082,.163,.083,1.032,.469*t],[-.924,.16,.072,1.079,.487*t],[-.828,.142,.04,1.003,.498*t],
         [-.714,.119,.02,.688,.456*t],[-.647,.081,.081,.474,.414*t],[-.593,.007,.19,.274,.379*t]],1,11)
       curve([[t*.453,.867,-.968,.128,.123],[t*.556,.781,-1.032,.148,.181],
         [t*.582,.634,-1.207,.138,.206],[t*.571,.423,-1.334,.139,.19],
         [t*.546,.25,-1.365,.144,.223],[t*.514,.136,-1.263,.139,.18],
         [t*.521,.088,-1.085,.112,.111],[t*.513,.089,-.881,.106,.101],
         [t*.498,.094,-.749,.121,.116],[t*.496,.109,-.693,.064,.073]],.967,10,0,2)
       for(let i=-1;i<2;i++)oval(t*.522+i*.052,.106,-.694,.057,.077,.089,.946,6,i*.194)
       // Ridge from the crest of the scapula into the chest, then the
       // long flat bone of the planted forelimb.
       profile([[-.122,.032,.303,.602,t*.401],[-.024,.105,.157,.837,t*.413],
         [.136,.168,.065,.957,t*.392],[.25,.204,-.012,.968,t*.381],
         [.409,.209,-.011,.826,t*.388],[.583,.183,-.009,.551,t*.384],
         [.741,.157,-.011,.362,t*.393],[1.024,.138,-.014,.281,t*.412],
         [1.258,.136,-.012,.236,t*.439],[1.432,.143,-.019,.195,t*.447],
         [1.551,.171,-.006,.211,t*.438],[1.661,.179,-.025,.196,t*.424],
         [1.704,.136,-.023,.144,t*.424],[1.739,.049,-.011,.083,t*.42]],1,14)
       for(let i=0;i<4;i++){
         const u=i-1.5,x=t*(.432+u*.092),z=1.788-.034*abs(u)-.016*u
         curve([[x,.123,1.518,.023,.027],[x,.142,1.588,.047,.052],[x,.122,z-.072,.062,.082],
           [x,.087,z-.011,.059,.08],[x,.034,z+.016,.043,.054],[x,.002,z-.006,.038,.033],
           [x,.001,z-.038,.007,.009]],.947+.014*i,8,0,2)
         curve([[x-.016,.119,z-.004,.012],[x,.083,z+.033,.019],
           [x+.009,.039,z+.041,.014],[x+.007,.005,z+.028,.004]],.858,5)
       }
       // Narrow tufts curling over the back of the elbow.
       for(let i=0;i<4;i++){
         const j=i*.036
         curve([[t*.518,.249,.341-j,.046],[t*(.577+j*.66),.189,.271-j,.071],
           [t*(.601+j*.61),.082,.198-j,.063],[t*(.643+j*.483),.023,.166-j,.036],
           [t*(.66+j*.41),.012,.104-j,.017],[t*(.684+j*.391),.021,.061-j,.003]],
           .91+.038*i,7,2)
       }
     }
     const side=s>0?-1:1
     curve([[-.212*side,.361,-1.471,.091],[-.189*side,.253,-1.583,.078],
       [-.064*side,.159,-1.667,.069],[.131*side,.109,-1.675,.066],
       [.272*side,.097,-1.639,.069],[.373*side,.083,-1.572,.06],
       [.523*side,.081,-1.542,.062],[.636*side,.074,-1.595,.059],
       [.681*side,.043,-1.624,.051]],.976,8,0,2)
     for(let i=-1;i<=1;i++){
       const v=i*.031
       curve([[.564*side,.079,-1.531+v,.053],[.678*side,.066,-1.576+v,.063],
         [.732*side,.027,-1.623+v,.036],[.769*side,-.043,-1.679+v,.021],
         [.779*side,-.077,-1.748+v,.004]],.919+.056*i,6,2)
     }
     commit()
   }
   function head(){
     // A broad forehead recedes towards the crest. Slight differences in
     // yaw and the muzzle line keep the two guardians from being clones.
     facial=1
     const Y=s===1?-.01:.009,X=s*.027
     profile([[.365,.023,1.224,1.539],[.48,.253,1.168,1.714],[.621,.319,1.093,1.794,X*.5],
       [.792,.356,1.143,1.795,X*.696],[.917,.317,1.211,1.729,X],[1.037,.239,1.253,1.651,X],
       [1.116,.147,1.294,1.554+Y,X],[1.218,.119,1.297,1.489+Y,X],
       [1.277,.039,1.346,1.45+Y,X]],1,17)
     // The lower jaw and deep seam below the whisker pads.
     profile([[.738,.014,.996,1.377,X],[.843,.187,.982,1.332,X],
       [.996,.172,1.038,1.277,X],[1.105,.157,1.043,1.233,X],
       [1.188,.124,1.095,1.217,X],[1.231,.031,1.137,1.174,X]],.928,13)
     profile([[.943,.094,1.198,1.291,X],[1.113,.168,1.191,1.296,X],[1.222,.128,1.21,1.253,X],[1.252,.044,1.228,1.251,X]],.403,10)
     profile([[.987,.141,1.39,1.676,X],[1.063,.109,1.378,1.623+Y,X],
       [1.128,.089,1.355,1.567+Y,X],[1.261,.093,1.374,1.524+Y,X],
       [1.319,.072,1.362,1.493+Y,X],[1.346,.017,1.391,1.433+Y,X]],1.026,12)
     // Broad, planar muzzle. Short folds flank the philtrum.
     profile([[.934,.211,1.284,1.456,X],[1.046,.242,1.254,1.477,X],
       [1.154,.219,1.253,1.46,X],[1.253,.198,1.242,1.443+Y,X],[1.302,.16,1.262,1.428+Y,X],
       [1.337,.126,1.289,1.402+Y,X],[1.346,.082,1.313,1.38+Y,X]],.982,15)
     for(const t of S){
       const U=x=>X+t*x
       profile([[.758,.037,1.232,1.481,U(.246)],[.866,.091,1.287,1.537,U(.233)],
         [.946,.122,1.283,1.519,U(.19)],[1.057,.114,1.317,1.486,U(.145)],
         [1.132,.067,1.313,1.417,U(.142)],[1.165,.016,1.334,1.398,U(.11)]],.986,12)
       // Flared cheeks, mouth, lip, nasal cartilage and nostrils.
       curve([[U(.201),1.338,1.106,.031],[U(.189),1.314,1.224,.029],
         [U(.147),1.301,1.304,.046],[U(.087),1.295,1.327,.041],[U(.016),1.301,1.329,.021]],1.018,8,0,2)
       curve([[U(.022),1.236,1.306,.018],[U(.091),1.207,1.257,.021],
         [U(.158),1.223,1.17,.016],[U(.207),1.247,1.07,.011],[U(.231),1.267,1.017,.003]],.462,6)
       curve([[U(.004),1.407,1.344,.031],[U(.071),1.456+Y,1.341,.038],
         [U(.103),1.46+Y,1.323,.023],[U(.127),1.427+Y,1.299,.007]],.758,7)
       oval(U(.069),1.421+Y,1.364,.042,.023,.016,.364,8,-.493*t)
       curve([[U(.004),1.439,1.35,.029],[U(.047),1.455,1.368,.019],
         [U(.097),1.451+Y,1.357,.017],[U(.128),1.422,1.326,.004]],.929,5)
       curve([[U(.008),1.41,1.354,.012],[U(.009),1.381,1.361,.008],[U(.01),1.334,1.337,.006],
         [U(.026),1.296,1.332,.007]],.637,5)
       // The recessed eyes are marble. Cut the heavy brow above the lids
       // and carry its plane up into the temple.
       oval(U(.151),1.562,1.073,.086,.054,.043,.417,9,t*.866)
       oval(U(.153),1.554,1.101,.049,.032,.023,.853,10,t*.904)
       oval(U(.153),1.558,1.124,.017,.017,.007,.454,6)
       curve([[U(.077),1.551,1.124,.011],[U(.119),1.571,1.127,.014],
         [U(.167),1.577,1.117,.013],[U(.219),1.579,1.084,.019],[U(.263),1.566,1.031,.005]],.878,6,0,2)
       curve([[U(.106),1.544,1.123,.011],[U(.154),1.537,1.118,.014],[U(.211),1.54,1.097,.014],
         [U(.247),1.556,1.051,.016],[U(.267),1.551,1.027,.004]],.916,6)
       curve([[U(.041),1.603,1.056,.051],[U(.104),1.616,1.098,.055],
         [U(.172),1.629,1.061,.052],[U(.241),1.618,1.012,.042],
         [U(.299),1.622,.947,.033],[U(.32),1.59,.91,.012]],1.047,9,0,2)
       curve([[U(.061),1.626,1.087,.022],[U(.082),1.689,1.007,.036],
         [U(.077),1.729,.962,.031],[U(.042),1.771,.896,.009]],1.037,6)
       // Cupped ears, broad at the base and leaving a dark hollow.
       oval(U(.344),1.646,.713,.124,.144,.096,.952,10,t*.761)
       oval(U(.376),1.648,.766,.086,.091,.058,.514,9,t*.795)
       curve([[U(.247),1.669,.791,.022],[U(.301),1.74,.772,.047],[U(.377),1.757,.78,.042],
         [U(.441),1.714,.773,.039],[U(.461),1.656,.768,.031],[U(.428),1.593,.766,.024],
         [U(.404),1.556,.738,.011]],1.073,8,0,2)
       curve([[U(.326),1.6,.826,.021],[U(.359),1.645,.824,.022],[U(.407),1.678,.803,.011]],.807,6)
     }
     facial=0
     commit()
   }
   function mane(){
     // One continuous ruff. Parallel furrows in the marble sweep down from
     // the ears, then reverse over the shoulder. Each undercut follows the
     // same sections as the main volume and dies away into its surface.
     const section=[
       [.16,.114,.814,.389],[.277,.21,.917,.24],[.414,.278,.995,.137],
       [.567,.348,1.064,.082],[.749,.421,1.092,.039],[.902,.483,1.109,-.009],
       [.994,.559,1.084,-.059],[1.11,.593,1.055,-.068],[1.274,.605,.993,-.029],
       [1.424,.585,.923,.014],[1.581,.498,.854,.081],
       [1.689,.422,.791,.132],[1.781,.332,.826,.235],[1.863,.276,.79,.336],
       [1.908,.189,.755,.468],[1.935,.102,.704,.557],[1.941,.022,.623,.591]]
     function dims(y){
       let i=0
       while(i<section.length-2&&section[i+1][0]<y)i++
       const a=section[i],b=section[i+1],u=max(0,min(1,(y-a[0])/(b[0]-a[0])))
       return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u]
     }
     function surface(angle,y,d,u){
       const [w,f,h]=dims(y),q=abs(angle)
       const l=max(0,min(1,(y-.44)/1.26))
       const twist=.587*sin((l-.188)*pi)-.123
       const sweep=q-twist*(.552+.42*sin(q))
       const v=.5+.5*cos(10.612*sweep+.339*sin(5.2*q)+.17*sin(11.*y))
       const ribs=sin(23.667*sweep+.131*sin(18.*y))
       const gain=min(1,max(.038,(y-.198)*1.925),max(.071,(1.949-y)*4.42))
       const depth=gain*(.031*(v-.193)-.039*pow(1.-v,5)+.0076*ribs)+d
       const x=(w+depth)*sin(angle),z=.5*(f+h)+(.5*(f-h)+depth)*cos(angle)
       vertex(x,y,z,u*(.833+.145*v+.053*ribs))
     }
     const m=coarse?46:66,n=coarse?20:31
     for(let j=0;j<=n;j++){
       const y=.16+(1.94-.16)*j/n
       for(let i=0;i<m;i++)surface((i/m-.5)*tau,y,0,1)
       if(j)join(m);else cap(m,true)
     }
     cap(m,false)
     // A narrow strip follows the exposed edge of each carved curl.
     function curl(t,controls,light=1,n=coarse?6:8){
       const rows=interpolate(controls,coarse?1:2)
       for(let j=0;j<rows.length;j++){
         const [y,x,w,d]=rows[j],a=p.length/3
         for(let i=0;i<=n;i++){
           const u=i/n,v=u*2-1,wind=sin(u*pi)
           const relief=d*pow(max(0,wind),.479)*(.78+.216*sin(2.2*pi*u)+.077*cos(u*pi*7))
           const angle=t*x+v*w
           surface(angle,y,relief-.015,light*(.799+.184*wind+.057*sin(pi*u*5)))
           if(i&&j){
             const b=a+i
             indices.push(b-n-2,b-n-1,b,b-n-2,b,b-1)
           }
         }
       }
     }
     for(const t of S){
       curl(t,[[.391,.233,.018,.008],[.571,.48,.183,.082],[.734,.429,.237,.068],
         [.915,.253,.174,.071],[1.014,.392,.281,.063],[1.164,.634,.239,.081],[1.328,.592,.071,.016]],1.083)
       curl(t,[[.487,.753,.067,.019],[.658,.633,.213,.067],[.84,.798,.246,.092],
         [.997,1.116,.261,.097],[1.221,1.415,.263,.084],[1.359,1.41,.197,.082],
         [1.551,1.139,.213,.063],[1.716,.929,.055,.017]],1.109)
       curl(t,[[.637,.898,.027,.019],[.794,.99,.125,.064],[.961,1.305,.158,.071],
         [1.163,1.641,.176,.084],[1.344,1.729,.127,.087],[1.578,1.425,.158,.078],
         [1.761,1.144,.131,.047],[1.811,.974,.044,.011]],1.163)
       curl(t,[[.748,1.311,.026,.017],[.904,1.391,.166,.081],[1.034,1.796,.287,.072],
         [1.239,2.042,.232,.06],[1.481,1.967,.24,.131],[1.649,1.864,.251,.076],
         [1.776,1.481,.122,.052],[1.853,1.251,.024,.017]],1.033)
       curl(t,[[.931,2.229,.022,.007],[1.011,2.42,.119,.056],[1.107,2.311,.225,.071],
         [1.394,2.407,.193,.086],[1.562,2.254,.173,.091],[1.733,2.148,.121,.075],[1.823,2.386,.02,.009]],1.037)
       curl(t,[[.911,.832,.021,.02],[1.092,.889,.142,.085],[1.273,1.064,.243,.14],
         [1.496,1.068,.235,.083],[1.693,.762,.031,.019]],1.071)
       curl(t,[[.312,.061,.019,.009],[.477,.142,.15,.052],[.643,.321,.134,.107],
         [.813,.217,.127,.091],[1.016,.109,.099,.051],[1.062,.046,.056,.011]],1.061,7)
       // Tapered cheek below the ear. Carry the tip into the whisker pad.
       facial=.839
       curve([[.304*t,1.608,.749,.024],[.365*t,1.545,.843,.067,.089],
         [.398*t,1.448,.934,.063,.128],[.362*t,1.314,1.029,.078,.111],
         [.273*t,1.228,1.097,.048,.087],[.183*t,1.189,1.122,.014]],1.035,10,3,2)
       curve([[.372*t,1.556,.731,.013],[.427*t,1.458,.861,.03,.061],
         [.456*t,1.344,.953,.062,.086],[.392*t,1.221,1.066,.047,.061],
         [.301*t,1.166,1.104,.046,.045],[.244*t,1.164,1.117,.009]],.977,9,3,2)
       curve([[.341*t,1.498,.978,.011],[.377*t,1.404,1.032,.017],
         [.352*t,1.313,1.109,.022],[.247*t,1.223,1.146,.007]],1.051,6,0,2)
       // Short lion's beard between the jaw and breast.
       facial=.384
       curve([[t*.128,1.118,1.031,.078],[t*.116,1.036,1.106,.064],
         [t*.109,.968,1.161,.082],[t*.058,.886,1.185,.049],
         [t*.061,.823,1.163,.019],[t*.089,.793,1.116,.004]],.957,9,3,2)
       facial=0
     }
     for(let i=-2;i<=2;i++){
       const x=.074*i,dy=.013*abs(i)
       curve([[x*.618,1.752,.901,.007],[x*.889,1.808-dy,.79,.048,.034],
         [x+.031*s,1.884-dy,.68,.064,.055],[x+.026*s,1.868-dy,.508,.051,.042],
         [x-.012,1.786-dy,.325,.045,.036],[x*.747-.037*s,1.66-dy,.177,.022],
         [x*.511,1.512,.134,.004]],1.021+.021*i,8,3,2)
     }
     commit()
   }
   phase(body,head,mane)
   for(let i=0;i<3;i++)phase(function carvedMarble(){bake(parts[i])})
 }
 window.LibrarySculpture={build,solid,axis,centre,step}
})()
