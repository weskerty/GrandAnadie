// Manhattan Valley, West 125th Street. See research/viaduct.md.
;(()=>{
 const campus=['1090189','1089936','1091635']
 const origin={lon:-73.958295127953,lat:40.81569583766,north:28.94,absoluteY:true}
 const {PI,sin,cos,abs,min,max,hypot}=Math
 const zRail=25.53,platform=26.648,mezz=20.315,arch=25.68
 const rail=z=>zRail+.004*max(0,-z-90)-.049*max(0,-z-411)-.032*max(0,z-258)
 const mix=(a,b,u)=>a+(b-a)*u
 const yAt=(x,z)=>9+.036*z-.02*x
 window.Landmarks||={}
 // Surveyed median gaps. Pairs move sideways where Broadway opens into
 // turning lanes. The bent caps carry the full track width above them.
 const bents=[[-411,-4.2,4.3],[-384,-4,4.3],[-363,-4.2,4.3],[-343,-4.2,4.3],[-325,-3.6,4.3],[-305,-4.2,4.3],[-283,-4.2,4.3],[-263,-4.2,4.3],[-246,-4.2,4.3],[-223,-1.9,4.5],[-202,-2.2,4.5],[-178,-2.5,4.5],[-145,-2.8,4.5],[-122,-3.3,4.5],[-101,-3.6,4.5],[-92,-3.7,4.6],[-66,.5,5.2],[-47,1.6,5.4],[-36,2.1,5.5],[36,-4.1,.75],[51,-4.2,.64],[63,-4.2,.64],[94,-4.2,1.7],[112,-4.2,4.4],[132,-4.2,4.4],[142,-4.2,4.4],[176,-4.2,4.4],[189,-4.2,4.4],[209,-4.2,4.4],[228,-4.2,4.4],[257,-4.2,4.4]]
 const feet=[[-arch,2.83,5.12,7.41],[arch,-4.06,-1.77,.52]]
 // From bottom to top, x, z, z, floor elevation, clear half-width.
 const flights=[[-19.47,5.32,26.04,9.496,1.21],[-19.71,56.85,38.48,11.936,1.21],
   [21.14,58.07,38.48,10.884,.93],[19.23,45.41,27.76,10.391,.866]]
 const inHall=(x,z)=>z>=25.94&&z<=38.58&&x>=-20.96&&x<=22.08&&!(x>18.112&&x<20.18&&z>27.75)
 function walk(x,z,eye){
   if(z< -61||z>112||abs(x)>22.4)return null
   const foot=eye-1.655,X=abs(x)
   if(foot>platform-.78&&X>=5.54&&X<9.57&&z>=-59.02&&z<109.12&&!(abs(X-7.51)<1.105&&z>15.54&&z<29.55))return platform
   if(foot>mezz-.76){
     if(abs(X-7.51)<1.105&&z>=15.46&&z<=29.61)return mix(platform,mezz,(z-15.46)/14.15)
     if(inHall(x,z))return mezz
     if(foot<mezz+.42&&x>20.18&&x<=22.08&&z>=27.72&&z<38.6)return mezz
   }
   for(const [u,a,b,y,d] of flights){
     const t=(z-a)/(b-a)
     if(abs(x-u)>d||t<0||t>1)continue
     const level=mix(y,mezz,t)
     if(abs(foot-level)<1.2)return level
   }
   return null
 }
 function block(x,z,eye){
   if(abs(x)>23||z< -568||z>492)return false
   if(walk(x,z,eye)!==null)return false
   if(z>257&&z<482)return abs(x)<5.543
   if(z< -411&&z> -548)return x> -5.184&&x<5.543
   if(abs(x)<9){
     for(const [q,a,b] of bents)if(abs(z-q)<.63&&min(abs(x-a),abs(x-b))<.613)return true
     for(const [q,a,b,c] of feet)if(abs(z-q)<1.34&&min(abs(x-a),abs(x-b),abs(x-c))<.944)return true
   }
   for(const [u,a,b,,d] of flights)if(abs(x-u)<d+.116&&abs(z-a)<4.21&&(z-a)*(b-a)>0)return true
   return false
 }
 const cache=new WeakMap()
 function paints(k){
   if(cache.has(k))return cache.get(k)
   const {T}=k,r=k.rng(125133)
   const surface=(w,h,fn,scaleX,scaleY,rough=.77,metal=.03)=>{
     const map=k.tex(w,h,fn)
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/scaleX,1/scaleY)
     return new T.MeshStandardMaterial({map,roughness:rough,metalness:metal})
   }
   const steel=surface(512,512,c=>{
     c.fillStyle='#43645b';c.fillRect(0,0,512,512)
     for(let i=0;i<10500;i++){
       const x=512*r(),y=512*r(),v=r()
       c.fillStyle=v<.09?'#67270f49':v<.59?'#131b1822':'#a3ad9722'
       c.fillRect(x,y,1+4*r(),1+11*r())
     }
     for(let j=0;j<8;j++)for(let i=0;i<7;i++){
       const x=j*64+27,y=73*i+11
       if((j!==0&&j!==7)&&i>0&&i<6)continue
       c.fillStyle='#23322880';c.fillRect(x-2,y,5,17+21*r())
       c.fillStyle='#142923';c.beginPath();c.arc(x,y,5,0,PI*2);c.fill()
       c.fillStyle='#688778';c.beginPath();c.arc(x-2,y-2,4,0,PI*2);c.fill()
     }
   },1.32,1.31,.56,.28)
   const rough=surface(512,512,c=>{
     c.fillStyle='#615e57';c.fillRect(0,0,512,512)
     for(let j=0;j<6;j++)for(let i=-1;i<3;i++){
       const x=(i+j%2*.5)*512/3,y=j*512/6,n=128+r()*47
       c.fillStyle='rgb('+[n+2,n,n-7]+')';c.fillRect(x+2,y+2,168,82)
     }
     for(let j=0;j<20000;j++){c.fillStyle=r()>.41?'#38251e30':'#fff8df40';c.fillRect(r()*512,r()*512,r()*9,3)}
   },2.58,2.58)
   const railings=surface(256,256,c=>{
     c.fillStyle='#344843'
     for(let j=0;j<8;j++)c.fillRect(j*32,3,5,247)
     for(let t of [2,32,213,245])c.fillRect(0,t,256,8)
   },1.18,1.02)
   railings.alphaTest=.4;railings.side=T.DoubleSide
   const yellow=surface(256,128,c=>{
     c.fillStyle='#e8b62e';c.fillRect(0,0,256,128)
     for(let i=0;i<16;i++)for(let j=0;j<8;j++){
       c.fillStyle='#945922';c.beginPath();c.arc(i*16+8,j*16+8,4,0,PI*2);c.fill()
       c.fillStyle='#ffda64';c.beginPath();c.arc(i*16+7,j*16+7,4,0,PI*2);c.fill()
     }
   },.804,.402)
   const paving=surface(512,512,c=>{
     c.fillStyle='#848280';c.fillRect(0,0,512,512)
     c.strokeStyle='#595654';c.lineWidth=2;c.strokeRect(0,0,512,512)
     for(let j=0;j<9000;j++){
       c.fillStyle=r()<.5?'#372e2757':'#e1dace42'
       c.fillRect(512*r(),512*r(),r()*4,r()*3)
     }
     for(let j=0;j<120;j++){
       c.fillStyle='#38312d19';c.fillRect(512*r(),512*r(),r()*42,r()*12)
     }
   },1.764,2.038)
   const m={steel,rough,railings,yellow,paving,signs:new Map(),surface}
   cache.set(k,m);return m
 }
 function label(m,title,w,h,sub='',bullet=false){
   const id=title+'/'+w+'/'+h+'/'+sub
   if(m.signs.has(id))return m.signs.get(id)
   const s=m.surface(768,208,c=>{
     c.fillStyle='#101419';c.fillRect(0,0,768,208)
     c.fillStyle='#e8eceb';c.fillRect(0,4,768,7)
     c.font='bold '+(sub?94:143)+'px Arial';c.fillText(title,23,sub?107:161,bullet?531:715)
     if(sub){c.font='49px Arial';c.fillText(sub,25,178,bullet?512:700)}
     if(bullet){
       c.fillStyle='#d3152e';c.beginPath();c.arc(641,107,87,0,PI*2);c.fill()
       c.textAlign='center';c.fillStyle='#fff';c.font='bold 146px Arial';c.fillText('1',641,158)
     }
   },w,h)
   s.side=2;m.signs.set(id,s);return s
 }
 function ironwork(k,m,lod){
   const near=lod===0,mid=lod<2,B=k.box,iron=near?m.steel:0x456057,dark=0x243932,shadow=0x1e2d2c,rim=0x5e786b
   function girder(a,b,t,w,c,I=false){
     const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],span=hypot(dx,dz),l=hypot(span,dy)
     if(l<.001)return
     const yaw=Math.atan2(dx,dz),pitch=-Math.atan2(dy,span)
     const strip=(h,d,shift,col)=>B((a[0]+b[0])*.5+sin(yaw)*sin(pitch)*shift,(a[1]+b[1])*.5+cos(pitch)*shift,(a[2]+b[2])*.5+cos(yaw)*sin(pitch)*shift,h,d,l,col,yaw,pitch)
     if(!I||!near)strip(t,w,0,c)
     else{
       strip(t*.44,w,0,c)
       for(let s of [-1,1])strip(t,.047,s*(w*.5-.018),s>0?rim:dark)
     }
   }
   const road=(x,z)=>{const [u,v]=CityGeo.rotate(x,z,CityGeo.theta-origin.north*CityGeo.radians);return k.height?.(u+anchor[0],v+anchor[1])??yAt(x,z)}
   const anchor=CityGeo.project(origin.lon,origin.lat)
   // Granite and masonry approaches taper into short cuts at either end.
   for(let [a,b] of [[-548,-411],[257,482]]){
     const n=mid?Math.ceil((b-a)/8):2
     for(let j=0;j<n;j++){
       const lo=mix(a,b,j/n),hi=mix(a,b,(j+1)/n),z=(lo+hi)/2
       const top=max(rail(z)+.54,road(0,z)+.63),d=hi-lo
       if(!mid){B(0,top-5,z,10.86,9.2,d,0x71665c);continue}
       for(let s of [-1,1]){
         const x=s*(a<0&&s<0?4.701:5.13)
         B(x,top-6.77,z,.615,13.16,d-.01,near?m.rough:0x80796f)
         B(x,top-.163,z,.794,.31,d,0xb2ada2)
         if(near){
           B(x,top-6.69,lo,1.027,13.22,.87,m.rough)
           B(x,top-.178,lo,1.19,.431,1.114,0x9e9b90)
           B(x+s*.356,top-1.06,z,.152,.97,1.816,0xaaa499)
         }
       }
     }
   }
   // A continuous deck, three tracks, side walkways and traction rails.
   const runs=[-551,-411,-90,258,482]
   for(let i=0;i<runs.length-1;i++){
     const a=runs[i],b=runs[i+1],seg=(x,y,t,w,c)=>girder([x,rail(a)+y,a],[x,rail(b)+y,b],t,w,c)
     seg(0,-.731,11.2,.631,dark)
     if(!mid)continue
     seg(0,-.307,10.82,.259,0x473f37)
     for(let x of [-3.51,0,3.51]){
       for(let s of [-1,1])seg(x+s*.718,-.071,.084,.153,0x969491)
       if(near)seg(x+1.065,-.031,.172,.096,0xa0a095)
     }
     if(a>=-411&&b<=258){
       for(let x of near?[-5.24,-3.46,-1.73,0,1.73,3.46,5.24]:[-5.24,0,5.24]){
         if(near)seg(x,-1.183,.282,.628,iron)
         seg(x,-1.503,.482,.114,iron)
       }
       if(near)for(let z=a+1;z<b-1;z+=4.72)B(0,rail(z)-1.177,z,11.128,.476,.232,iron)
     }
     if(near)for(let z=a+.39;z<b;z+=.782)B(0,rail(z)-.204,z,10.127,.113,.189,0x584941)
   }
   if(mid)for(let [a,b] of [[-411,-59.36],[109.45,257]]){
     for(let s of [-1,1]){
       for(let y of [.841,.42])girder([s*5.489,rail(a)+y,a],[s*5.489,rail(b)+y,b],.07,.072,rim)
       if(near)for(let z=a+.17;z<b;z+=4.16)B(s*5.489,rail(z)+.049,z,.094,1.72,.093,iron)
     }
   }
   for(let i=0;i<bents.length;i++){
     if(!mid&&i%2)continue
     const [z,x,X]=bents[i],y=rail(z)-1.585
     if(mid)B(0,y-.31,z,11.285,.592,.639,iron)
     for(let u of [x,X]){
       const ground=road(u,z)
       B(u,(y+ground)*.5,z,near?.427:.537,y-ground,.518,iron)
       if(!mid)continue
       B(u,ground+.294,z,1.158,1.028,1.22,near?m.rough:0x797669)
       B(u,ground+.804,z,.903,.138,.931,dark)
       if(!near)continue
       for(let t of [-1,1]){
         B(u+.228*t,(y+ground)*.5,z,.072,y-ground,.619,rim)
         girder([u,y-2.32,z],[u+1.81*t,y-.521,z],.199,.22,iron)
       }
       B(u,y-.709,z,.871,.258,.821,dark)
     }
     if(!mid)continue
     const f=max(road(x,z),road(X,z))+.948
     for(let s of [-1,1]){
       const a=s<0?x:X,b=s<0?X:x
       girder([a,f,z],[b,y-1,z],.191,.181,iron)
       if(near&&i%2===0&&bents[i+1]&&bents[i+1][0]-z<15){
         const [Z,A,D]=bents[i+1],q=s<0?A:D
         girder([a,f,z],[q,rail(Z)-2.229,Z],.188,.177,iron)
         girder([q,road(q,Z)+.83,Z],[a,y-.643,z],.166,.147,dark)
       }
     }
     if(near)B((x+X)/2,(y+f)/2,z,X-x,.215,.214,iron)
   }
   // Three 14-panel parabolic trusses. Pins follow the angled central
   // islands. Upper bearing lines straighten towards the track slab.
   for(let n=0;n<3;n++){
     const A=feet[0][n+1],D=feet[1][n+1],c=(n-1)*4.363
     const yy=[road(A,-arch)+1.384,road(D,arch)+1.384]
     const arc=(i,r=0)=>{
       const t=i/14,a=4*t*(1-t),l=mix(yy[0],yy[1],t)
       return [mix(mix(A,D,t),c,a),mix(l,22.487,a)+r,mix(-arch,arch,t)]
     }
     for(let i of [0,14]){
       const [x,y,z]=arc(i)
       B(x,y-.849,z,1.754,1.91,2.264,mid?m.rough:0x77736b)
       if(near){
         B(x,y+.064,z,1.606,.173,2.043,dark)
         k.rod(x-.715,y+.216,z,x+.715,y+.216,z,.347,iron,12)
         for(let s of [-1,1])B(x+.43*s,y+.316,z,.223,.792,1.026,iron)
       }
     }
     for(let i=0;i<14;i++){
       const p=arc(i),q=arc(i+1),u=arc(i,1.136),v=arc(i+1,1.136)
       girder(p,q,.522,mid?.443:1.09,iron,true)
       if(!mid)continue
       girder(u,v,.453,.337,iron,true)
       girder(i<7?p:u,i<7?v:q,.211,.189,iron)
       if(i!==7)girder(p,[p[0],zRail-1.44,p[2]],.277,.291,iron)
       if(!near)continue
       B(p[0],p[1]+.277,p[2],.49,1.281,.39,iron)
       if(i>0&&i<14){
         if(n===1)B(0,zRail-1.615,p[2],11.166,.258,.311,iron)
         if(n<2){
           const step=mix(2.29,4.363,4*i*(14-i)/196)
           girder(p,[p[0]+step,p[1]+.564,p[2]],.144,.155,iron)
         }
       }
     }
   }
   return {girder,road}
 }
 function station(k,m,lod,helpers){
   const B=k.box,plane=k.plane,near=lod===0,mid=lod<2,{girder}=helpers
   const steel=near?m.steel:0x425d56,black=0x1d2421,tar=0x404344,paint=0x748074,roof=0x677e74,concrete=near?m.paving:0x948f87
   const sign=(title,x,y,z,w,h,angle=0,sub='',bullet=false)=>{
     if(!near)return
     B(x,y,z,w+.089,h+.068,.074,black,angle)
     plane(x+.046*sin(angle),y,z+.046*cos(angle),w,h,label(m,title,w,h,sub,bullet),angle)
   }
   const lamp=m.lit??(m.lit=new k.T.MeshBasicMaterial({color:0xfff5d7}))
   lamp.userData.noShadow=true
   if(mid){
     B(-1.562,mezz-.203,32.193,39.326,.403,12.46,concrete)
     B(20.109,mezz-.225,26.82,4.006,.449,1.818,concrete)
     B(21.134,mezz-.244,33.12,1.866,.49,10.845,concrete)
     B(-1.34,mezz-.611,32.087,38.533,.44,10.916,steel)
     B(-20.932,mezz+1.507,32.213,.15,3.197,12.703,steel)
     B(22.055,mezz+1.507,32.213,.15,3.197,12.703,steel)
     B(20.143,mezz+1.501,33.02,.116,3.156,10.667,steel)
     B(18.059,mezz+1.501,33.031,.126,3.181,10.663,steel)
     B(20.033,mezz+1.493,26.031,4.118,3.127,.12,steel)
     B(-20.995,mezz+1.451,32.07,.258,2.873,8.79,paint)
     for(let x of [-13,-7.5,0,7.5,13]){
       B(x,mezz+3.081,34.006,6.176,.261,8.856,steel)
       B(x,mezz+2.932,34.36,.146,.105,5.696,lamp)
       if(!near)continue
       B(x,mezz+1.47,37.948,.274,2.921,.322,steel)
       B(x,mezz+.09,37.948,.436,.192,.431,black)
     }
     if(near){
       for(let s of [-1,1]){
         B(s*1.536,mezz+1.584,27.733,.061,.927,1.444,0x243534)
         for(let j=0;j<3;j++){
           const x=s*(12.411+j*1.039)
           B(x,mezz+.947,38.028,.976,1.896,.527,0x657378)
           B(x,mezz+1.31,37.751,.798,.645,.049,0x243332)
           B(x,mezz+1.71,37.747,.858,.109,.061,0xe5b734)
           B(x,mezz+.764,37.672,.538,.074,.213,0x12191c)
         }
         B(s*3.68,mezz+2.668,32.371,.266,.563,11.898,steel)
         sign('Enter',s*3.952,mezz+2.64,33.452,2.327,.603,s*PI/2,'All trains',true)
         sign('Exit',s*3.404,mezz+2.64,33.452,2.327,.603,-s*PI/2,'Broadway & 125 St')
       }
       B(0,mezz+1.212,27.733,3.053,2.429,1.512,0x758a87)
       B(0,mezz+1.406,28.498,2.921,.874,.065,0x354344)
       sign('Information',0,mezz+2.098,28.54,1.639,.398)
     }
     for(let s of [-1,1]){
       B(s*16.03,mezz+3.26,32.19,12.538,.229,12.652,roof)
       for(let z of [26.02,38.392]){
         const pieces=z<30?[[-14.21,7.991],[-3.124,6.246],[3.125,6.244],[14.215,7.76]]:[[0,35.984]]
         if(s<0)for(let [x,w] of pieces){
           B(x,mezz+1.469,z,w,2.941,.094,paint)
           if(near)for(let j=.57;j<w-.47;j+=1.38){
             B(x+j-w*.5,mezz+1.716,z,1.206,1.213,.168,0x2e3d41)
             B(x+j-w*.5,mezz+1.717,z,.046,1.217,.19,0x79837b)
           }
         }
         if(z<30){
           B(s*3.091,mezz+3.027,z,6.177,.481,.351,steel)
           B(s*15.477,mezz+3.027,z,12.802,.481,.351,steel)
           B(s*9.176,mezz+1.392,z,1.071,3.071,.139,steel)
         }else B(s*10.629,mezz+3.027,z,21.39,.481,.351,steel)
         B(s*10.636,mezz-.647,z,21.366,.548,.401,steel)
       }
       const x=s*7.51
       B(s*9.001,platform-.316,25,1.152,.61,168.57,concrete)
       B(s*5.789,platform-.318,25,1.216,.615,168.57,concrete)
       B(x,platform-.314,-21.85,2.235,.621,74.61,concrete)
       B(x,platform-.315,69.428,2.235,.62,79.81,concrete)
       B(s*5.41,platform-.519,25,.399,.949,168.71,tar)
       B(s*9.313,platform-.66,25,.538,.802,168.546,steel)
       B(s*5.536,platform-.018,25,.581,.073,168.55,near?m.yellow:0xe5ae2b)
       B(s*9.5,platform+.627,25,.144,1.468,168.623,steel)
       if(near){
         plane(s*9.513,platform+1.711,25,168.52,1.015,m.railings,PI/2)
         for(let z=-58.8;z<109;z+=4.24){
           B(s*9.51,platform+1.01,z,.117,2.241,.102,steel)
           if(z<-26||z>75)B(s*9.48,platform+1.91,z,.158,3.687,.155,steel)
         }
       }
       B(s*7.511,platform+3.598,23.5,4.68,.174,102.83,roof,0,0,s*.062)
       for(let u of [5.327,8.965])B(s*u,platform+3.344,23.5,.156,.352,102.64,steel)
       for(let z=-26;z<=74;z+=near?5:12.5){
         B(s*8.962,platform+1.721,z,.186,3.44,.195,steel)
         if(!near)continue
         B(s*7.504,platform+3.218,z,4.219,.213,.214,steel)
         B(s*7.518,platform+3.076,z,.118,.076,3.075,lamp)
         girder([s*8.936,platform+2.073,z],[s*7.569,platform+3.212,z],.133,.113,steel)
         if(z<15||z>30){
           B(s*7.495,platform-.838,z,4.831,.271,.277,steel)
           girder([s*9.129,platform-.739,z],[s*5.469,zRail-1.232,z],.243,.231,steel)
         }
       }
       if(!near)continue
       for(let z=-55;z<109;z+=18.56){
         sign('125 St',s*9.321,platform+1.849,z,2.611,.711,-s*PI/2)
         if(z< -26||z>75){
           B(s*8.981,platform+2.022,z,.085,4.103,.096,steel)
           B(s*8.511,platform+4.037,z,.981,.093,.107,steel)
           B(s*8.154,platform+3.958,z,.592,.109,.301,lamp)
         }
       }
       for(let z of [-9,46,70]){
         sign('125 St',s*7.23,platform+2.613,z,2.73,.568,0,s<0?'Downtown & Brooklyn':'Uptown & The Bronx',true)
         sign('125 St',s*7.23,platform+2.613,z-.084,2.73,.568,PI,s<0?'Downtown & Brooklyn':'Uptown & The Bronx',true)
       }
       for(let z of [-42,-18,-3,41,56,80,98]){
         B(s*8.51,platform+.459,z,.491,.117,2.751,0x73563b)
         for(let y of [.635,.811])B(s*8.748,platform+y,z,.085,.142,2.78,0x815d39)
         for(let u of [-.91,.91])B(s*8.58,platform+.211,z+u,.327,.495,.135,black)
       }
       // Passenger stairs ascend towards the north at the through opening.
       for(let j=0;j<36;j++){
         const z=29.61-(j+.5)*14.15/36
         B(x,mezz+(j+1)*((platform-mezz)/36)-.089,z,2.127,.183,.396,concrete)
         B(x,mezz+(j+1)*((platform-mezz)/36)-.014,z+.174,2.137,.045,.048,0xe1c05e)
       }
       for(let edge of [-1,1]){
         const u=x+edge*1.062
         girder([u,mezz-.054,29.61],[u,platform-.054,15.46],.167,.542,steel)
         girder([u,mezz+1.012,29.61],[u,platform+1.012,15.46],.062,.081,0x938e83)
         B(u,platform+.534,22.533,.085,1.098,14.136,steel)
         for(let i=0;i<=7;i++)B(u,mix(mezz,platform,i/7)+.438,mix(29.61,15.46,i/7),.059,1.165,.069,0x3a514c)
       }
       B(x,platform+.532,29.534,2.21,1.098,.105,steel)
       sign('Exit',x,platform+2.515,15.081,1.721,.512,PI,'Broadway & 125 St')
       sign(s<0?'Downtown':'Uptown',x,mezz+2.49,29.844,2.69,.722,0,s<0?'South Ferry':'Van Cortlandt Park',true)
     }
     for(let i of [-1,1])for(let z of [27.231,28.969,30.687,32.405,34.123,35.841,37.559]){
       B(i*3.68,mezz+.564,z,1.014,1.126,.221,0x7d817e)
       B(i*3.68,mezz+1.173,z,.96,.112,.249,0x303738)
       B(i*3.931,mezz+1.248,z,.267,.05,.171,0x3375a3)
     }
     for(let [i,[x,a,b,y,d]] of flights.entries()){
       const dir=Math.sign(b-a),point=(dx,t,dy)=>[x+dx,mix(y,mezz,t)+dy,mix(a,b,t)]
       girder(point(0,0,-.217),point(0,1,-.217),d*2,.434,steel)
       for(let s of [-1,1]){
         const dx=s*d
         girder(point(dx,0,.471),point(dx,1,.471),.122,1.176,steel)
         girder(point(dx,0,1.018),point(dx,1,1.018),.176,.113,black)
         if(near&&i!==3){
           girder(point(dx,0,2.793),point(dx,1,2.793),.122,.222,steel)
           for(let j=0;j<=8;j++)B(...point(dx,j/8,1.786),.094,2.081,.098,0x657b73)
         }
       }
       if(i!==3)girder(point(0,0,2.943),point(0,1,2.943),2*d+.334,.188,roof)
       if(!near)continue
       const N=Math.round((mezz-y)/.183)
       for(let j=0;j<N;j++){
         const t=(j+.5)/N
         B(...point(0,t,.001),2*d-.089,.188,abs(b-a)/N+.005,i===3?concrete:0x687074)
         B(...point(0,t,.099),2*d-.084,.014,.054,0xffc83a)
       }
       if(i!==3)for(let j=1;j<=4;j++)B(...point(0,j*.193,2.768),1.401,.055,.092,lamp)
       sign('125 St',x,y+2.618,a-.106*dir,2.579,.665,dir<0?0:PI,'Subway',true)
       for(let edge of [-1,1]){
         B(x+edge*d,y+1.413,a,.103,3.071,.121,steel)
         B(x+edge*d,y+.124,a,.28,.247,.275,black)
       }
     }
   }else{
     B(0,mezz-.13,32,42,.516,12.42,steel)
     for(let s of [-1,1]){B(s*7.38,platform-.453,25,4.48,.888,168.56,steel);B(s*7.4,platform+3.58,23,4.47,.198,102.66,roof)}
   }
 }
 // Two ten-car, 51-foot IRT consists. The straight run is animated in
 // the track frame, with analytic acceleration and a dwell at the island.
 function trains(k,m,b,lod){
   if(lod>1)return
   const T=k.T,near=lod===0,B=k.box,length=15.43,sideH=2.493
   if(!m.train){
     const r=k.rng(7801)
     const side=m.surface(1536,256,c=>{
       const steel=c.createLinearGradient(0,0,0,256)
       ;[[0,'#737e81'],[.18,'#e2e3db'],[.65,'#b4b9b5'],[1,'#777e80']].forEach(([u,s])=>steel.addColorStop(u,s))
       c.fillStyle=steel;c.fillRect(0,0,1536,256)
       for(let i=0;i<245;i++){c.fillStyle=r()<.5?'#2223220b':'#f3f4ec12';c.fillRect(0,r()*256,1536,1.1)}
       for(let y=158;y<251;y+=9){c.fillStyle='#596262';c.fillRect(0,y,1536,2);c.fillStyle='#dadecf';c.fillRect(0,y+2,1536,3)}
       const pane=(x,y,w,h)=>{
         c.fillStyle='#242822';c.beginPath();c.roundRect(x,y,w,h,10);c.fill()
         c.fillStyle='#536367';c.beginPath();c.roundRect(x+5,y+5,w-10,h-10,8);c.fill()
         c.fillStyle='#bfb99b';c.fillRect(x+7,y+9,w-14,6)
         if(r()>.29){
           const X=x+w*.57
           c.fillStyle='#283132';c.beginPath();c.arc(X,y+h*.56,11,0,2*PI);c.fill()
           c.beginPath();c.ellipse(X,y+h*.834,17,14,0,0,PI*2);c.fill()
         }
         c.fillStyle='#bdc4c486';c.fillRect(x+2,y+32,w-4,3)
       }
       for(let j=0;j<3;j++){
         const x=256+512*j
         for(let s of [-1,1]){
           const start=x+(s<0?-65:0)
           c.fillStyle='#353a38';c.fillRect(start,40,65,216)
           c.fillStyle='#afb7b6';c.fillRect(start+3,43,60,211)
           pane(start+8,63,48,91)
           const w=x+s*155
           pane(w-72,57,144,94)
           c.fillStyle='#404847';c.fillRect(w-2,58,4,92)
         }
       }
       c.fillStyle='#212727';c.fillRect(51,14,72,29);c.fillStyle='white';c.font='bold 24px Arial';c.fillText('2316',58,37)
       c.fillStyle='#25525b';c.fillRect(1429,168,42,38)
       c.fillStyle='white';c.font='bold 13px Arial';c.fillText('RAIL',1434,191,33)
       for(let j=0;j<8;j++){c.fillStyle=j%2?'#eee':'#ae3027';c.fillRect(12,158+j*4,51,4)}
       c.fillStyle='#263c70';c.fillRect(12,158,22,16)
     },length,sideH,.358,.46)
     const face=m.surface(256,256,c=>{
       c.fillStyle='#b7bcb8';c.fillRect(0,0,256,256)
       c.fillStyle='#222626';c.fillRect(6,36,244,119)
       for(let j=0;j<3;j++){c.fillStyle='#405158';c.fillRect(12+j*82,43,68,98)}
       c.fillStyle='#888e8b';c.fillRect(85,24,6,230);c.fillRect(165,24,6,230)
       c.fillStyle='#dc1827';c.beginPath();c.arc(128,52,31,0,PI*2);c.fill()
       c.fillStyle='#fff';c.textAlign='center';c.font='bold 52px Arial';c.fillText('1',128,70)
       c.fillStyle='#465050';c.fillRect(10,216,236,25)
     },2.585,sideH,.35,.46)
     const shell=new T.MeshStandardMaterial({vertexColors:true,roughness:.428,metalness:.369})
     const train=[side,face,shell]
     m.train=train.map((mat,i)=>{
       mat.name='Broadway local / '+i;mat.userData.noShadow=true
       mat.customProgramCacheKey=()=> 'bway-local-'+i
       mat.onBeforeCompile=s=>{
         Object.assign(s.uniforms,{irtClock:k.time,irtBase:{value:new T.Vector2(b.x,b.z)},irtAxis:{value:new T.Vector2(sin(b.ry),cos(b.ry))}})
         s.vertexShader='uniform float irtClock; uniform vec2 irtBase,irtAxis; varying float aperture;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec2 p=position.xz-irtBase;
          float track=dot(p,vec2(irtAxis.y,-irtAxis.x))>0.?1.:-1.;
          float clock=mod(irtClock+mix(54.,8.,step(0.,track)),118.);
          float sec=clock-clamp(clock,50.,66.);
          float delta=min(10.,abs(sec));
          float dz=24.-track*sign(sec)*15.35*(abs(sec)-delta+.05*delta*delta);
          float loc=dot(p,irtAxis)+dz;
          transformed.xz+=dz*irtAxis;
          transformed.y+=.004*max(0.,-loc-90.)-.049*max(0.,-loc-411.)-.032*max(0.,loc-258.);
          aperture=smoothstep(51.,52.65,clock)*(1.-smoothstep(63.,65.,clock));
         `)
         if(i===0){
           s.fragmentShader='varying float aperture;\n'+s.fragmentShader.replace('#include <map_fragment>',`
             vec2 door=vMapUv;
             float d=fract(door.x*3.)-.5;
             float open=aperture*.117;
             if(abs(d)<.127+open && door.y<.842){
              door.x-=sign(d)*open/3.;
             }
             vec4 sampleColor=texture2D(map,door);
             if(abs(d)<open&&door.y<.842)sampleColor.rgb=mix(vec3(.064,.079,.074),vec3(.411,.367,.271),smoothstep(.71,.82,door.y));
             diffuseColor*=sampleColor;
           `)
         }
       }
       return mat
     })
   }
   const [side,front,shell]=m.train,colors=new Map(),unit=new T.BoxGeometry(),M=new T.Matrix4(),rot=new T.Quaternion(),sc=new T.Vector3(),pos=new T.Vector3()
   // Batch all opaque trim into one mesh to share the same movement clock.
   function block(x,y,z,w,h,d,tint){
     let g=colors.get(tint)
     if(!g){
       g=unit.clone();const c=new T.Color(tint),a=[]
       for(let i=0;i<24;i++)a.push(c.r,c.g,c.b)
       g.setAttribute('color',new T.Float32BufferAttribute(a,3));colors.set(tint,g)
     }
     k.add(g,shell,M.compose(pos.set(x,y,z),rot,sc.set(w,h,d)))
   }
   k.flush()
   const first=k.parent.children.length
   for(let s of [-1,1])for(let i=0;i<10;i++){
     const x=s*3.631,z=(i-4.5)*15.708,y=zRail+1.112
     block(x,y+1.233,z,2.568,2.492,length-.024,0x9ea5a2)
     block(x,y+2.524,z,2.442,.171,15.35,0xb5bab8)
     block(x,y+2.643,z,1.984,.118,15.23,0x979f9d)
     block(x,y-.374,z,2.32,.663,15.21,0x363c3a)
     for(let a of [-1,1]){
       k.plane(x+a*1.302,y+sideH/2,z,length,sideH,side,a*PI/2)
       if(near){
         block(x,y-.742,z+a*4.97,2.347,.582,2.344,0x292d2d)
         block(x,y+2.782,z+a*4.748,1.704,.226,2.75,0x777f7d)
         for(let t of [-1,1]){
           block(x+t*1.211,y-.693,z+a*4.97,.138,.443,2.19,0x151d1b)
           block(x+t*1.281,y+2.393,z,.081,.117,15.322,0x666c69)
         }
       }
     }
     if(i===0||i===9){
       const a=i===0?-1:1
       k.plane(x,y+sideH/2,z+a*7.756,2.585,sideH,front,a<0?PI:0)
       for(let t of [-1,1])block(x+t*.953,y+.558,z+a*7.797,.213,.192,.131,a===s?0xce271b:0xfff4ce)
     }
   }
   k.flush()
   for(let i=first;i<k.parent.children.length;i++)k.parent.children[i].frustumCulled=false
   for(let g of colors.values())g.dispose()
   unit.dispose()
 }
 function campusMaterials(k){
   const m=paints(k),T=k.T
   if(m.facades)return m.facades
   const r=k.rng(3207)
   function curtain(kind){
     const glass=m.surface(1024,1024,c=>{
       for(let i=0;i<8;i++)for(let j=0;j<4;j++){
         const x=i*128,y=j*256
         const under=kind?42:34,above=kind?217:226
         c.fillStyle=kind?'#b9c4c7':'#73858b';c.fillRect(x,y,128,256)
         c.fillStyle='#758085';c.fillRect(x,y,128,3)
         const g=c.createLinearGradient(0,y,0,y+226)
         g.addColorStop(0,'#263338');g.addColorStop(.54,'#52636a');g.addColorStop(1,'#283738')
         c.fillStyle=g;c.fillRect(x+4,y+under,120,above-under)
         c.fillStyle='#142128';c.fillRect(x+6,y+under+2,113,8)
         const u=r(),d=10+(above-under-21)*r()
         if(u>.54){c.fillStyle=r()>.54?'#93a4a7ad':'#c0b69f91';c.fillRect(x+6,y+under+6,114,d)}
         if(!kind&&j%2===0){c.fillStyle='#eedeb5';c.fillRect(x+18,y+under+19,99,4)}
         if(u<.21){
           c.fillStyle='#282e32';c.fillRect(x+32,y+above-38,41,34)
           c.fillRect(x+38,y+above-63,8,51)
         }
         c.fillStyle=kind?'#4d565b':'#b1c0bb';c.fillRect(x,y+under,5,above-under)
         c.fillStyle='#d1dbd5';c.fillRect(x+8,y+under,2,above-under)
         c.fillStyle='#20282d';c.fillRect(x+4,y+above,119,3)
       }
     },kind?1.44:1.837,kind?3.44:3.94,.342,.278)
     glass.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 eye=normalize(vViewPosition);
        vec3 bounce=reflect(-eye,normal)*mat3(viewMatrix);
        float fres=pow(1.-abs(dot(eye,normal)),3.);
        float sky=smoothstep(.19,.37,bounce.y+.047*sin(bounce.x*31.));
        vec3 skyColor=mix(vec3(.099,.109,.127),vec3(.297,.472,.64),sky);
        totalEmissiveRadiance+=skyColor*(.17+.49*fres);
       `)
     }
     return glass
   }
   const film=new T.MeshStandardMaterial({color:0x607886,roughness:.26,metalness:.25,transparent:true,opacity:.486,depthWrite:false})
   film.userData.noShadow=true
   const concrete=m.surface(512,512,c=>{
     c.fillStyle='#cccabe';c.fillRect(0,0,512,512)
     for(let i=0;i<7500;i++){
       c.fillStyle=r()<.5?'#534e472b':'#ffffff49';c.fillRect(512*r(),512*r(),3,2)
     }
     c.strokeStyle='#737470';c.lineWidth=3;c.strokeRect(0,0,512,512)
     for(let i of [62,450])for(let j of [66,253,446]){c.fillStyle='#776f60';c.beginPath();c.arc(i,j,3,0,PI*2);c.fill()}
   },2.846,3.26)
   const forum=m.surface(1024,256,c=>{
     c.fillStyle='#d56422';c.fillRect(0,0,1024,256);c.fillStyle='#fff';c.textAlign='center'
     c.font='bold 124px Arial';c.fillText('The Forum',512,133)
     c.font='55px Georgia';c.fillText('Columbia University',512,212)
   },6.4,1.58)
   const science=m.surface(1024,128,c=>{
     c.fillStyle='#2b383e';c.fillRect(0,0,1024,128);c.fillStyle='#f3f3ec'
     c.font='62px Georgia';c.fillText('Jerome L. Greene Science Center',36,86,950)
   },8.15,.996)
   const store=m.surface(768,128,c=>{
     c.fillStyle='#252421';c.fillRect(0,0,768,128);c.fillStyle='#fff';c.textAlign='center'
     c.font='bold 78px Arial';c.fillText('McDonald’s',384,96)
   },5.86,.952)
   return m.facades={tower:curtain(true),science:curtain(false),film,concrete,forum,lab:science,store}
 }
 function northCampus(k,b,lod){
   const T=k.T,B=k.box,P=k.plane,near=lod===0,mid=lod<2,m=mid&&campusMaterials(k)
   const wrap=(p,y,h,ink,cap,mode,index,base=false)=>{
     let poly=p.map(a=>new T.Vector2(...a))
     if(T.ShapeUtils.area(poly)>0)p=p.slice().reverse()
     const shape=new T.Shape(poly.map(v=>new T.Vector2(v.x,-v.y)))
     k.add(new T.ShapeGeometry(shape).rotateX(-PI/2).translate(0,y+h,0),cap)
     // The oriented footprint is used for every street-facing edge.
     for(let j=0;j<p.length;j++){
       const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],dx=X-x,dz=Z-z,W=hypot(dx,dz)
       if(W<.023)continue
       const yaw=-Math.atan2(dz,dx)
       k.group(x,0,z,yaw,()=>{
         const framed=index===2,slab=0x94a1a4,metal=0x636c70
         if(!near||!base||W<5.8)P(W/2,y+h/2,0,W,h,ink)
         if(!mid)return
         if(base&&near&&W>=5.8){
           // Glass street level, recessed column line and warm lobby walls.
           const depth=1.641,bays=max(2,Math.round(W/2.131)),d=W/bays
           B(W/2,y+h/2,-depth,W,h,.157,index===0?0x9e4924:index===2?0x4c3e34:0x607379)
           B(W/2,y+h-.203,-depth/2,W,.315,depth+.132,0xc3bfae)
           for(let u of [.039,W-.039])B(u,y+h/2,-.785,.122,h,1.65,metal)
           for(let a=0;a<bays;a++){
             const u=(a+.5)*d
             B(u-d*.5,y+h*.5,.012,.083,h,.115,metal)
             P(u,y+h*.5,.017,d-.059,h-.02,m.film)
             if(a%3===0){
               B(u,y+h*.5,-1.04,.327,h,.351,0xb9b9ad)
               B(u,y+1.932,-.767,.579,.184,.416,0x786148)
             }else{
               P(u,y+h*.45,-1.519,d*.87,h*.624,m.science)
               B(u,y+h-.424,-.687,d*.629,.067,.117,0xf7eabe)
             }
           }
           B(W/2,y+h-.307,.14,W,.416,.691,metal)
           B(W/2,y+h*.641,.04,W,.098,.134,metal)
           if(W>10){
             for(let s of [-1,1]){
               B(W*.5+s*1.174,y+2,.16,.117,4.003,.164,metal)
               B(W*.5+s*.168,y+2.062,.19,.058,.695,.083,0xc9c8bf)
             }
             B(W*.5,y+h-.917,.871,8.55,.219,1.838,0x718184)
             if(index===0)P(W/2,y+h-.354,1.814,6.4,1.58,m.forum)
             if(index===1)P(W/2,y+h-.551,1.814,8.15,.996,m.lab)
             if(index===2&&(dz< -17||dx< -15))P(W/2,y+h-.556,1.814,5.86,.952,m.store)
           }
           return
         }
         if(W<2)return
         B(W*.5,y+h-.156,.083,W-.021,.308,.293,slab)
         if(!near||base)return
         const n=Math.max(1,Math.round(W/(index===2?2.873:3.684)))
         for(let a=0;a<n;a++){
           const u=(a+.5)*W/n
           if(mode==='concrete'){
             B(a*W/n,y+h*.5,.057,.081,h,.138,0xa7a49c)
             if(a%2===0)B(u,y+h-.653,.12,.467,.077,.236,0x7a7772)
           }else{
             B(a*W/n,y+h*.5,.083,framed?.228:.091,h,framed?.279:.196,framed?0xb5c0c5:slab)
             if(!framed&&a%3===0)B(a*W/n+.147,y+h*.5,.099,.054,h,.231,0xd3d3cc)
           }
         }
         if(mode!=='concrete')for(let t=framed?3.44:3.94;t<h-.8;t+=framed?3.44:3.94){
           B(W/2,y+t,.128,W-.008,framed?.164:.117,framed?.349:.236,framed?0xb5c0c5:0xadb8b8)
           if(!framed)B(W/2,y+t+.322,.104,W-.008,.048,.288,metal)
         }
       })
     }
   }
   k.group(b.x,0,b.z,b.ry,()=>{
     for(let i=0;i<3;i++){
       const a=b.members[campus[i]]
       if(!a)continue
       const p=a.map(([X,Z])=>CityGeo.rotate(X-b.x,Z-b.z,-b.ry)),Y=[8.026,8.84,9.77][i],H=[18.29,35.97,123.14][i]
       const tone=i===0?0xb8b5aa:i===1?0x536970:0x889699
       const top=Y+H
       if(!mid){wrap(p,Y-1.23,H+1.23,tone,0x777b77,'',i);continue}
       const podium=Y+4.823
       wrap(p,Y-1.227,6.05,m.science,0x65787a,'glass',i,true)
       if(i===0){
         wrap(p,podium,H-4.823,m.concrete,0x939595,'concrete',i)
         for(let j=0;j<4;j++){
           B(-31-j*6.78,top+.892,-62.73,5.874,1.729,7.136,0x858b88)
           for(let t=0;t<5;t++)B(-31-j*6.78,top+.361+t*.25,-59.093,5.723,.123,.121,0x566268)
         }
       }else if(i===1){
         wrap(p,podium,H-4.823,m.science,0x727a7a,'glass',i)
         for(let j=0;j<7;j++)B(-36-j*15.71,top+1.332,-118.136,14.823,2.667,21.536,0x7c8482)
       }else{
         wrap(p,podium,13.76,m.tower,0x929792,'glass',i)
         const upper=[[-49.063,30.4],[-48.923,2.616],[-26.24,13.816],[-26.64,30.583]]
         wrap(upper,podium+13.76,H-18.583,m.tower,0x797e7b,'glass',i)
         B(-38.3,top+1.269,20.371,11.023,2.524,13.451,0x9c9f98)
       }
     }
   })
 }
 window.Landmarks.manhattanville={...origin,bins:campus,label:'Manhattanville',w:291,depth:296,h:137,build:northCampus}
 function maskTree(X,Z){
   let x=X+2505.493,z=Z+10664.632
   if(abs(z)>560||abs(x)>70)return false
   const a=CityGeo.theta-origin.north*CityGeo.radians
   ;[x,z]=CityGeo.rotate(x,z,-a)
   return (z> -551&&z<482&&abs(x)<(z> -60&&z<110?10.6:6.9))||
     z>4&&z<59&&abs(x)>15&&abs(x)<22.8
 }
 function maskFurniture(X,Z,type){
   if(type!=='subway'&&type!=='lift')return false
   const [x,z]=CityGeo.rotate(X+2505.493,Z+10664.632,origin.north*CityGeo.radians-CityGeo.theta)
   return abs(x)<29&&z> -22&&z<83
 }
 function build(k,b,lod=0){
   const m=lod<2?paints(k):{}
   k.group(b.x,0,b.z,b.ry,()=>{
     const helpers=ironwork(k,m,lod)
     station(k,m,lod,helpers)
     trains(k,m,b,lod)
   })
 }
 window.Landmarks.viaduct={...origin,label:'125 St · Broadway',bins:[],w:46,depth:1108,h:32,walk,block,build,maskTree,maskFurniture}
})()
