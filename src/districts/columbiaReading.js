'use strict'
// Butler's two public levels. The floor numbering follows the University:
// the lawn entrance is on 2, the Lawrence A. Wien Reference Room on 3.
// Paths use the same four stair lips, main aisle and chair sets as drawing.
;(()=>{
const {PI,sin,cos,abs,min,max,hypot,floor}=Math,TAU=PI*2,S=[-1,1]
const {STAIR:H,Y,MIDDLE,plan}=window.ColumbiaSouth
const HEAD=2.435,END=14.027,RISE=36,DZ=16.832,Z0=15.262,Z1=18.408
const DESK=[3.398,7.284,11.17,15.056,18.942,22.828],ROWS=[6.079,11.634]
const sat=t=>max(0,min(1,t))
const flight=x=>H*sat((x-HEAD)/(END-HEAD))
function height(x,z,feet){
 const a=abs(x)
 if(z>=Z0&&z<Z1&&a>=HEAD)return flight(a)
 if(z>=Z1)return H
 return feet>H*.5?H:0
}
function block(x,z,feet){
 const a=abs(x)
 if(z>=Z0-.143&&z<Z1+.18){
   if(a>17.23)return true
   if(a>=HEAD-.226&&a<END+.164){
     if(z<Z0+.214||z>Z1-.18||abs(z-DZ)<.162)return true
     if(feet>H-.91&&a<HEAD+.23)return true
   }
   return false
 }
 if(z>Z1)return a>17.21||z>22.22
 if(feet>H*.5){
   if(a>27.269||z<3.117)return true
   if(z>14.177)return a>1.729
   for(const p of DESK)if(abs(a-p)<1.46){
     for(const d of ROWS)if(abs(z-d)<1.831)return true
   }
   return false
 }
 if(z<1.473)return a>.892
 if(z<9.454){
   if(a>5.053||z<1.851&&a>1.016)return true
   if(z>8.444&&a<2.467)return true
   if(z>8.989&&a>4.739)return true
   if(z>6.39&&z<7.334&&abs(a-2.476)<.444)return true
   return false
 }
 return a>15.143||z>14.768&&a>2.131
}
const WALL=1,OAK=2,METAL=3,MARBLE=4,GLOW=5,BOOKS=6,CEILING=7,FABRIC=8,STAIN=9,PAPER=10,SILK=11
const ivory=0xf3e8d4,white=0xf8f3e7,sand=0xd9b891,stone=0xb39475,amber=0xd6924c,plaster=0xf7dfac,
 gold=0xe8b653,brass=0xbb812a,bronze=0x755023,oak=0x875036,maple=0xb6753e,walnut=0x663519,
 brown=0x422317,ebony=0x292021,night=0x181622,warm=0xffdb85,lamp=0xffecb5,pine=0x35403f,leather=0x4e3019
function finishes(k){
 const T=k.T,cache=k.shared.columbiaReading||={}
 if(cache.mats)return cache.mats
 const inv=k.frame().clone().invert()
 function material(id){
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
   m.name=['','Butler · Vestibule','Butler · Twin stairs','Butler · Reference Room','Butler · Readers'][id]
   m.userData.noShadow=true;m.userData.butler=id
   m.customProgramCacheKey=()=>id===1?'cu-door':id===2?'cu-stair':'cu-reading'
   m.onBeforeCompile=q=>{
     q.uniforms.readInverse={value:inv}
     const pre='uniform mat4 readInverse; varying vec3 rp,rn; varying vec2 rf;\n'
     q.vertexShader=pre+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       rp=(readInverse*modelMatrix*vec4(position,1.)).xyz;
       rn=mat3(readInverse*modelMatrix)*normal;
       rf=uv;
     `)
     q.fragmentShader=pre+`
       float rHash(vec2 p){
         vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.16);
         return fract((a.x+a.y)*a.z);
       }
       float rNoise(vec2 x){
         vec2 i=floor(x),t=fract(x);t=t*t*(3.-2.*t);
         return mix(mix(rHash(i),rHash(i+vec2(1,0)),t.x),mix(rHash(i+vec2(0,1)),rHash(i+1.),t.x),t.y);
       }
       float spot(vec2 d){return 1./(1.+dot(d,d));}
       float joint(vec2 x,float r){
         vec2 u=min(fract(x),1.-fract(x));
         vec2 h=max(.0004*vec2(1.),fwidth(x));
         return (1.-smoothstep(.31,.9,max(h.x,h.y)))*max(1.-smoothstep(r-h.x*.4,r+h.x*.4,u.x),1.-smoothstep(r-h.y*.4,r+h.y*.4,u.y));
       }
       vec3 readingSurface(vec3 col){
         vec3 p=rp,n=normalize(rn)*(gl_FrontFacing?1.:-1.);
         vec3 eye=(readInverse*vec4(cameraPosition,1.)).xyz;
         vec3 view=normalize(p-eye);
         float adaptation=${id>2?'mix(.13,1.,smoothstep(-25.,1.,eye.z))':'1.'};
         vec3 reflection=reflect(view,n);
         float f=floor(rf.x+.5);
         vec2 plan=p.xz;
         vec2 q=abs(n.y)>.71?plan:vec2(abs(n.z)>.62?p.x:p.z,p.y);
         float grain=rNoise(q*6.31),vein=rNoise(q*vec2(16.,5.06)+grain);
         float fog=1.-smoothstep(49.,113.,length((readInverse*vec4(cameraPosition,1.)).xyz-p));
         float gloss=pow(1.-abs(dot(n,view)),3.);
         
         float h=p.y-${id>2?'5.76':'0.'};
         float a=abs(p.x),d=abs(p.z-8.868);
         vec2 lamp=vec2(mod(a-3.398+1.943,3.886)-1.943,mod(abs(d-2.779)+.56,1.12)-.56);
         float desk=step(1.64,a)*step(a,24.23)*step(1.25,d)*step(d,4.426);
         float heat=desk*spot(lamp*vec2(2.39,2.14))*spot(vec2((h-.954)*2.68,0.));
         float fixture=spot(vec2(mod(p.x+4.395,8.79)-4.395,p.z-8.875)*.75);
         float windows=1.-smoothstep(.5,2.4,abs(mod(p.x+1.8965,3.793)-1.8965));
         float day=exp(-max(0.,p.z-2.47)*.156)*(.461+.312*max(0.,-n.z)+.229*windows);
         float corner=min(27.712-a,6.086-d);
         vec3 light;${id>2?`
           light=vec3(.755,.615,.478)*(.768+.187*n.y-.052*n.z+.025*n.x);
           light+=vec3(.87,.96,1.091)*day*(.944+.574*max(0.,-n.z));
           light+=vec3(1.27,.834,.393)*heat;
           light+=vec3(.42,.286,.143)*fixture*smoothstep(6.,12.,h);
           light*=.639+.361*smoothstep(.0,.872,corner);
           light*=.602+.398*smoothstep(-.032,.663,h);
           light*=1.-.309*smoothstep(10.4,11.66,h);
         `:id===1?`
           light=vec3(.643,.421,.237)*(.82+.131*n.y-.106*n.z);
           light+=vec3(.32,.45,.573)*exp(-max(0.,p.z-.55)*.38);
           light+=vec3(1.621,.907,.356)*spot((plan-vec2(0.,4.131))*.55)*(.531+.499*smoothstep(1.1,4.71,h));
           light+=vec3(.774,.512,.238)*spot((vec2(a,p.z)-vec2(3.7,8.651))*.566);
           light*=.652+.348*smoothstep(.06,.75,5.39-a);
         `:`
           float stair=clamp((a-2.435)/11.592,.0,1.)*5.76;
           float height=p.y-stair;
           light=vec3(.73,.539,.362)*(.81+.133*n.y-.054*n.z);
           light+=vec3(.814,.623,.321)*spot(vec2(mod(a+2.72,5.44)-2.72,p.z-16.842)*.641);
           light+=vec3(.4,.48,.59)*smoothstep(3.7,6.8,p.y)*spot((vec2(a,p.z)-vec2(15.11,19.863))*.36);
         `}
         if(f==1.){
           col*=.803+.115*grain+.108*vein+.068*rNoise(q*.6);
           col*=1.-.221*joint(q/vec2(1.314,.623),.0042);
         }
         if(f==2.||f==9.){
           vec2 w=abs(n.y)>.71?vec2(q.x*21.,q.y*2.43):vec2(q.x*3.14,q.y*36.);
           float wood=rNoise(w+grain*2.71);
           col*=.814+.112*grain+.131*wood+.057*sin(22.*wood+q.x*14.);
           col+=vec3(.061,.031,.017)*(gloss+.429*max(0.,reflection.y));
           if(f==9.)col+=.081*vec3(1.,.83,.652)*heat;
         }
         if(f==3.){
           float horizon=smoothstep(-.141,.265,reflection.y);
           float shine=pow(.56+.44*abs(sin(18.619*reflection.x+reflection.y*6.21)),14.);
           col*=.51+.204*horizon+.436*gloss+.52*shine;
           col+=vec3(.578,.464,.205)*shine*max(.2,abs(reflection.z));
         }
         if(f==4.){
           vec2 b=(plan-vec2(.818,8.867))/.978;
           vec2 v=abs(fract(b+.5)-.5);
           float distance=v.x+v.y,aa=max(.001,length(fwidth(b))*.52);
           float diamond=1.-smoothstep(.199-aa,.199+aa,distance);
           col=mix(col,vec3(.071,.049,.047),diamond*.98);
           float g=joint(b,.0038);
           col*=.882+.082*vein+.051*grain+.064*rNoise(plan*2.63)-.28*g;
           ${id>2?`
             float tile=1.-smoothstep(.0,.71,min(27.-a,5.54-d));
             col*=1.-.41*tile-.58*desk*(.68+.32*spot(lamp*1.73));
             vec3 image=p+reflection*4.768/max(.001,reflection.y);
             float glow=spot((image.xz-vec2(8.79*floor(image.x/8.79+.5),8.874))*.74);
             float shaft=(.06+.079*windows)*(1.-smoothstep(3.,11.,p.z));
             float axis=spot(vec2((p.z-8.848)*.436,.0));
             float bookLight=spot(vec2(mod(p.x+1.943-3.398,3.886)-1.943,p.z-8.848));
             col+=mix(vec3(.951,.702,.4),vec3(.761,.861,1.),.592)*(.065+shaft+.377*glow+gloss*.214);
             col+=vec3(.136,.083,.033)*axis*(1.+bookLight);
           `:`
             col+=vec3(.24,.14,.081)*gloss+.249*spot((plan-vec2(.0,4.45))*.728);
           `}
         }
         if(f==6.){
           // Shallow strips of cloth and gilt, varied in width and height.
           vec2 t=vec2(q.x*23.2+.137*floor((q.y-5.947)/.317), (q.y-5.947)/.317);
           t.x+=.19*sin(t.x*.913);
           vec2 id=floor(t),u=fract(t);
           float spine=rHash(id),dim=rHash(id.yx+71.);
           vec3 cloth=mix(vec3(.036,.057,.047),vec3(.339,.139,.057),spine);
           if(spine<.25)cloth=vec3(.094,.195,.229);
           if(spine>.83)cloth=vec3(.419,.302,.151);
           if(dim<.089)cloth=vec3(.621,.578,.467);
           float line=step(.917,fract(u.y*9.5))*step(.47,u.y)*step(u.y,.69);
           cloth+=vec3(.544,.377,.166)*(.34*line+.855*step(.943,fract(u.y*4.18)));
           cloth*=.54+.56*dim;
           cloth*=.426+.574*smoothstep(.033,.19,u.x);
           cloth=mix(cloth,vec3(.021,.014,.011),smoothstep(.677+dim*.251,.721+dim*.251,u.y));
           float group=rHash(floor(t*vec2(.31,1.)));
           vec3 farBook=mix(vec3(.074,.144,.187),vec3(.311,.13,.081),group);
           farBook*=.622+.422*rHash(floor(t));
           farBook*=.77+.31*smoothstep(.07,.16,u.y);
           col=mix(cloth,farBook,smoothstep(.42,1.98,fwidth(t.x)));
         }
         if(f==7.){
           vec2 r=(plan-vec2(.0,8.867))/vec2(1.521,1.427);
           vec2 c=abs(fract(r+.5)-.5);
           float border=max(c.x,c.y);
           float rim=1.-smoothstep(.005,.024,min(abs(border-.393),abs(border-.47)));
           float petals=cos(atan(c.y+.0001,c.x)*16.)*.057;
           float flower=1.-smoothstep(.094,.117,length(c)-petals);
           col*=.882+.142*grain+.081*vein-.336*rim;
           col=mix(col,vec3(.668,.39,.123),.78*flower);
           col+=vec3(.289,.186,.045)*step(.42,border);
         }
         if(f==5.)return col*(1.92+1.42*rf.y)*adaptation;
         if(f==11.)return col*vec3(1.24,.956,.817)*(1.51+.393*pow(abs(dot(n,view)),.5))*adaptation;
         return max(vec3(.0),col*light*rf.y)*mix(.411,1.,fog)*adaptation;
       }
     `+q.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight=readingSurface(diffuseColor.rgb);
       #include <opaque_fragment>
     `)
   }
   return m
 }
 return cache.mats=[null,material(1),material(2),material(3),material(4)]
}

function draw(k){
 const T=k.T,M=finishes(k),colors=new Map(),G=new Map()
 let room=1
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,9,5)
 const p=new T.Vector3(),scale=new T.Vector3(),up=new T.Vector3(0,1,0)
 const q=new T.Quaternion(),e=new T.Euler(),pose=new T.Matrix4()
 function model(x,y,z,w,h,d,a,b,c){
   return pose.compose(p.set(x,y,z),q.setFromEuler(e.set(b,a,c,'YXZ')),scale.set(w,h,d))
 }
 function add(g,m,c,f=0,ao=1){
   const a=g.attributes,n=a.position.count
   if(!a.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3))
   if(!a.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
   if(g.userData.c!==c||g.userData.f!==f||g.userData.ao!==ao){
     let t=colors.get(c)
     if(!t){t=new T.Color(c);colors.set(c,t)}
     for(let i=0;i<n;i++){a.color.setXYZ(i,t.r,t.g,t.b);a.uv.setXY(i,f,ao)}
     Object.assign(g.userData,{c,f,ao})
   }
   k.add(g,M[room],m)
 }
 const X=(x,y,z,w,h,d,c,f=0,a=0,b=0,u=0,ao=1)=>add(cube,model(x,y,z,w,h,d,a,b,u),c,f,ao)
 const L=(x,y,z,w,h,d,c,f=0,ao=1)=>add(ball,model(x,y,z,w,h,d,0,0,0),c,f,ao)
 function R(x,y,z,u,v,w,r,c,n=8,f=0,b=r,ao=1){
   const len=p.set(u-x,v-y,w-z).length()
   if(len<1e-7)return
   const type=n+':'+(b/r)
   if(!G.has(type))G.set(type,new T.CylinderGeometry(b/r,1,1,n))
   q.setFromUnitVectors(up,p.normalize())
   add(G.get(type),pose.compose(p.set((x+u)*.5,(y+v)*.5,(z+w)*.5),q,scale.set(r,len,r)),c,f,ao)
 }
 function ring(x,y,z,r,t,c,f=0,n=24,a=0){
   const type='t'+n+':'+t/r
   if(!G.has(type))G.set(type,new T.TorusGeometry(1,t/r,5,n))
   add(G.get(type),model(x,y,z,r,r,r,0,a,0),c,f)
 }
 function ceiling(x,y,z,w,h,d,c,f=0,n=24,ao=1,rise=0){
   const P=[],I=[]
   for(let i=0;i<=n;i++){
     const a=PI*i/n,u=x+w*cos(a),v=y+h*sin(a)
     P.push(u,v+rise*.5,z-d*.5,u,v-rise*.5,z+d*.5)
     let k=i*2
     if(i)I.push(k-2,k,k+1,k-2,k+1,k-1)
   }
   const shell=new T.BufferGeometry()
   shell.setAttribute('position',new T.Float32BufferAttribute(P,3));shell.setIndex(I)
   add(shell,null,c,f,ao)
 }
 function arch(x,y,z,w,h,t,c,f=0,n=19){
   for(let j=0;j<n;j++){
     const a=PI*j/n,b=PI*(j+1)/n
     R(x+w*cos(a),y+h*sin(a),z,x+w*cos(b),y+h*sin(b),z,t,c,6,f)
   }
 }
 function star(x,y,z,r,c){
   L(x,y,z,.699*r,.691*r,.706*r,c,GLOW)
   for(let j=0;j<9;j++){
     const a=PI*j*2/9
     for(const f of [1,-1]){
       const u=cos(a+.236*f)*r,v=sin(a+.236*f)*r
       R(x+u*.42,y+f*r*.207,z+v*.43,x+u,y+f*r*.779,z+v,.313*r,c,4,GLOW,.009)
     }
   }
 }
 function image(key,x,y,z,w,h,angle=PI){
   const record={
     homer:[13,4,357,376],man:[421,4,310,376],flora:[787,4,345,376],
     juan:[29,772,325,376],charlotte:[820,1156,279,376]
   }[key]
   const c=k.shared.columbiaReading
   if(!c.pictures){
     let map=k.shared.metCollection?.frame?.map
     if(!map){
       const surface=k.tex(4,4,ctx=>{ctx.fillStyle='#624533';ctx.fillRect(0,0,4,4)})
       map=surface
       if(typeof Image!=='undefined'){
         const img=new Image()
         img.decoding='async'
         img.onload=()=>{surface.image=img;surface.needsUpdate=true}
         img.src='./data/met-art.webp'
       }
     }
     c.pictures=new T.MeshBasicMaterial({map,color:0xf7e2c8})
     c.pictures.userData.noShadow=true
   }
   const g=new T.PlaneGeometry(),uv=g.attributes.uv,[i,j,u,v]=record
   for(let n=0;n<uv.count;n++)uv.setXY(n,(i+u*uv.getX(n))/1536,1-(j+v*(1-uv.getY(n)))/1536)
   k.add(g,c.pictures,model(x,y,z,w,h,1,angle,0,0))
 }
 function label(name,x,y,z,w,h,a=PI){
   const c=k.shared.columbiaReading
   if(!c[name]){
     const map=k.tex(512,80,(ctx,W,H)=>{
       ctx.fillStyle='#403126';ctx.fillRect(0,0,W,H);ctx.fillStyle='#f2c786'
       ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='49px Georgia'
       ctx.strokeStyle='#cb9256';ctx.lineWidth=4;ctx.strokeRect(4,4,W-8,H-8)
       ctx.fillText(name,W*.5,H*.52,W*.91)
     })
     c[name]=new T.MeshBasicMaterial({map});c[name].userData.noShadow=true
   }
   k.plane(x,y,z,w,h,c[name],a)
 }
 return {X,L,R,arch,image,ceiling,ring,label,star,k,group:k.group,room:n=>{room=n}}
}
function portrait(g,name,x,y,z,w,h,a=PI){
 const {X,R,image,group}=g
 group(x,y,z,a-PI,()=>{
   X(0,0,0,w+.267,h+.273,.127,brown,OAK)
   X(0,0,-.066,w+.201,h+.205,.072,brass,METAL)
   X(0,0,-.106,w+.094,h+.092,.034,ebony,OAK)
   image(name,0,0,-.131,w,h)
   for(const s of S){
     X(s*(w*.5+.022),0,-.14,.056,h+.113,.069,gold,METAL)
     X(0,s*(h*.5+.021),-.148,w+.133,.047,.078,gold,METAL)
     R(s*(w*.5+.125),-h*.5-.137,-.081,s*(w*.5+.125),h*.5+.137,-.081,.034,amber,7,METAL)
   }
 })
}

function vestibule(g){
 const {X,R,L,arch,star,ceiling,group,room,label}=g
 room(1)
 X(0,-.113,4.733,10.758,.224,9.644,ivory,MARBLE)
 X(0,-.118,12.41,30.918,.233,5.824,sand,MARBLE)
 X(0,2.677,9.497,4.72,5.433,.298,ivory,WALL)
 X(0,5.563,7.512,30.963,.271,15.208,sand,WALL)
 X(0,2.739,.865,10.831,.368,.175,brown,OAK)
 for(const s of S){
   X(s*5.39,2.738,5.154,.278,5.523,8.891,sand,WALL)
   X(s*3.311,2.722,.854,4.246,5.459,.146,ivory,WALL)
   X(s*10.351,2.679,9.607,10.351,5.469,.487,ivory,WALL)
   X(s*15.522,2.683,12.607,.416,5.644,6.071,stone,WALL)
   for(const z of [1.275,6.792,9.366]){
     X(s*5.082,2.061,z,.487,4.113,.651,stone,WALL)
     X(s*5.055,3.943,z,.635,.253,.754,ivory,WALL)
     X(s*5.09,.314,z,.648,.623,.819,brown,OAK)
   }
   X(s*5.19,.247,4.031,.372,.492,4.874,stone,WALL)
   X(s*5.204,3.541,4.09,.342,.17,4.989,ivory,WALL)
   X(s*4.874,2.167,9.468,.491,4.317,.619,stone,WALL)
   X(s*2.412,2.13,9.431,.332,4.282,.611,stone,WALL)
   X(s*3.672,4.756,9.44,2.166,1.672,.317,ivory,WALL)
   for(const u of [-1,1])X(s*3.672+u*1.099,2.009,9.138,.164,4.04,.22,sand,WALL)
   label(s<0?'WEST STAIR':'EAST STAIR',s*3.673,3.234,9.066,1.4,.264)
   X(s*3.673,3.276,9.145,2.641,.445,.129,walnut,OAK)
   star(s*3.66,4.089,8.148,.195,warm)
   R(s*3.66,4.272,8.148,s*3.66,5.243,8.148,.014,bronze,5,METAL)
   group(s*5.122,0,4.281,s*PI*.5,()=>{
     X(0,1.493,0,2.68,2.997,.191,walnut,OAK)
     X(0,2.638,-.144,2.149,.603,.201,ebony)
     label(s<0?'BUTLER CAFE':'LIBRARY INFORMATION',0,2.648,-.261,2.013,.356)
     for(let i of S){
       X(i*.576,1.263,-.183,1.07,2.068,.247,brown,OAK)
       X(i*.576,1.607,-.32,.818,1.11,.056,pine)
       X(i*.576,.633,-.328,.892,.581,.043,maple,OAK)
       R(i*.239,.831,-.408,i*.239,1.417,-.408,.028,gold,6,METAL)
     }
   })
   for(let v of [2.638,3.81,4.972]){
     R(s*4.961,3.339,v,s*5.076,3.664,v,.162,bronze,9,METAL,.264)
     L(s*5.092,3.671,v,.25,.06,.251,warm,GLOW)
   }
 }
 ceiling(0,3.734,5.114,5.199,1.634,8.466,plaster,CEILING,32)
 for(let z of [1.375,6.629,7.016,9.118]){
   arch(0,3.786,z,5.026,1.449,.076,brass,METAL,27)
   arch(0,3.835,z+.116,5.058,1.477,.104,stone,WALL,27)
 }
 R(0,4.13,4.064,0,5.295,4.064,.024,bronze,8,METAL)
 star(0,3.826,4.064,.558,lamp)
 R(0,5.213,4.064,0,5.376,4.064,.281,brass,12,METAL)
 for(const s of S){
   const x=s*2.451,z=6.834
   X(x,1.811,z,.541,3.61,.426,stone,WALL)
   X(x,3.6,z,.718,.147,.672,ivory,WALL)
   X(x,3.742,z,.799,.116,.659,sand,WALL)
   X(x,1.19,z-.253,.174,1.058,.152,ebony)
   X(x,1.187,z-.344,.145,.414,.087,gold,METAL)
 }
 X(0,3.704,6.765,4.677,.354,.057,ebony)
 label('C O L U M B I A',0,3.684,6.721,2.706,.31)
 for(let i=-2;i<=2;i++){
   const x=i*.827,h=4.833-.126*i*i
   R(x,3.941,6.793,x,h,6.793,.024,ebony,6)
   L(x,h,6.793,.065,.116,.048,gold,METAL)
   for(const s of S)g.ring(x+.162*s,h-.264,6.799,.147,.027,ebony,0,12)
   if(i<2){
     R(x,3.914,6.798,x+.417,h-.149,6.798,.022,ebony,5)
     R(x+.417,h-.149,6.798,x+.827,3.932,6.798,.023,ebony,5)
   }
 }
 // The original campus mural is interpreted here as a study of
 // Aristotle and Homer from the existing Met Open Access collection.
 portrait(g,'homer',0,2.568,9.233,3.266,3.514)
 arch(0,2.837,9.124,1.932,1.739,.108,brass,METAL,29)
 for(let s of S){
   X(s*1.942,1.491,9.128,.197,2.877,.187,brown,OAK)
   X(s*1.662,.316,8.773,.103,.612,.573,walnut,OAK)
 }
 X(0,.453,8.771,3.385,.15,.533,brown,OAK)
 X(0,.801,9.021,3.396,.755,.144,walnut,OAK)
 X(0,1.184,9.018,3.558,.092,.212,brass,METAL)
}
function lowerHall(g){
 const {X,R,L,group,room,label,arch}=g
 room(2)
 for(let s of S){
   X(s*9.071,2.67,15.154,13.261,5.448,.205,ivory,WALL)
   for(let x of [5.102,9.729,13.592]){
     X(s*x,1.857,15.004,2.545,3.704,.163,walnut,OAK)
     X(s*x,3.872,14.889,2.665,.44,.253,stone,WALL)
     X(s*x,3.113,14.906,2.167,.873,.228,pine)
     label('MILSTEIN  ·  '+(s>0?'202':'214'),s*x,3.161,14.771,1.528,.237)
     for(let j of S){
       X(s*x+j*.575,1.521,14.88,.984,1.956,.172,brown,OAK)
       X(s*x+j*.576,1.847,14.772,.819,1.012,.075,pine)
       R(s*x+j*.16,.996,14.722,s*x+j*.16,1.272,14.722,.024,gold,6,METAL)
     }
     R(s*x,4.491,12.712,s*x,5.409,12.712,.031,bronze,7,METAL)
     L(s*x,4.347,12.712,.221,.218,.221,lamp,GLOW)
   }
 }
 X(0,4.641,15.161,4.919,1.57,.201,ivory,WALL)
 label('REFERENCE ROOM  ·  301',0,3.47,15.001,2.63,.33)
 X(0,3.517,15.102,4.952,.547,.123,brown,OAK)
 X(0,1.972,18.474,4.888,3.944,.185,sand,WALL)
 X(0,-.129,16.824,4.916,.254,3.258,ivory,MARBLE)
 X(0,4.589,16.747,4.914,1.861,3.244,sand,WALL)
 label('301    ◀      ▶    301',0,1.68,18.362,1.886,.256)
 L(0,3.477,16.791,.206,.202,.204,lamp,GLOW)
}
function stairs(g,s){
 const {X,R,L,group,room,ceiling,arch}=g
 room(2)
 const d=(END-HEAD)/RISE,h=H/RISE
 for(let j=0;j<RISE;j++){
   const x=s*(HEAD+(j+.5)*d),y=(j+1)*h
   X(x,y-h*.781,DZ,d+.002,h*1.56,3.163,sand,WALL)
   X(x-s*d*.49,y-.031,DZ,.058,.064,3.166,ivory,WALL)
   X(x-s*d*.453,y+.002,DZ,.027,.009,3.156,bronze,METAL)
   if(j%4===0){
      R(x,y,DZ,x,y+.874,DZ,.033,bronze,7,METAL)
      R(x,y,DZ,x,y+.091,DZ,.071,gold,8,METAL)
   }
 }
 for(const z of [15.334,DZ,18.314]){
   const y=z===DZ?.97:.883
   R(s*HEAD,y,z,s*END,H+y,z,.049,brass,9,METAL)
   for(let j of [HEAD,END]){
     R(s*j,flight(j)+.079,z,s*j,flight(j)+y,z,.041,bronze,8,METAL)
     L(s*j,flight(j)+y,z,.092,.092,.092,gold,METAL)
   }
 }
 for(let z of [15.231,18.434]){
   X(s*(HEAD+END)*.5,4.966,z,END-HEAD+.049,10.94,.152,0xb39a82,WALL)
   for(let j=0;j<6;j++){
     const x=HEAD+(END-HEAD)*(j+.5)/6
     X(s*x,flight(x)+1.219,z,.038,3.011,.169,stone,WALL)
   }
 }
 // Barrel vault climbs with the two opposed flights.
 group(s*HEAD,0,DZ,-s*PI*.5,()=>{
   ceiling(0,H*.5+2.814,-(END-HEAD)*.5,1.548,.836,END-HEAD+.016,plaster,CEILING,24,1,H)
   for(let j=0;j<12;j++){
     const y=H*(j+.5)/12,z=-(END-HEAD)*(j+.5)/12
     arch(0,y+2.783,z,1.542,.827,.047,stone,WALL,14)
     if(j%4===1){
       R(0,y+2.836,z,0,y+3.417,z,.021,brass,7,METAL)
       L(0,y+2.76,z,.166,.175,.165,warm,GLOW)
     }
   }
 })
}
function upperHall(g){
 const {X,R,L,group,room,label}=g
 room(2)
 X(0,H-.135,20.527,34.914,.266,4.309,ivory,MARBLE)
 X(0,H-.124,DZ,4.882,.245,3.153,ivory,MARBLE)
 X(0,H+4.27,18.929,35.18,.269,8.527,plaster,CEILING)
 X(0,H+2.131,22.599,34.922,4.379,.261,sand,WALL)
 X(0,H+2.132,22.311,2.842,4.216,.323,oak,OAK)
 label('CIRCULATION',0,H+3.116,22.12,1.948,.29)
 for(const s of S){
   X(s*(END+17.444)*.5,H-.154,DZ,17.443-END,.303,3.172,ivory,MARBLE)
   X(s*17.556,H+2.187,18.946,.241,4.512,8.14,ivory,WALL)
   X(s*9.627,H+2.166,14.984,15.471,4.374,.329,sand,WALL)
   X(s*1.952,H+1.702,15.112,.203,3.432,.586,walnut,OAK)
   for(let j=0;j<4;j++){
     const x=s*(2.325+j*4.357)
     X(x,H+1.52,22.373,2.721,3.083,.344,brown,OAK)
     X(x,H+3.267,22.236,2.921,.329,.416,stone,WALL)
     for(let u of S)X(x+u*.631,H+1.886,22.143,1.025,1.17,.214,pine)
     R(x,H+3.571,20.464,x,H+4.237,20.464,.025,bronze,6,METAL)
     L(x,H+3.469,20.465,.196,.179,.196,lamp,GLOW)
   }
 }
 X(0,H+3.796,15.104,4.129,.788,.455,sand,WALL)
 label('WIEN REFERENCE ROOM',0,H+3.637,15.354,2.456,.284,0)
}

function cases(g,width,n){
 const {X}=g
 X(0,1.301,0,width,2.627,.17,walnut,OAK)
 X(0,1.281,-.123,width-.048,2.176,.097,ivory,BOOKS)
 X(0,2.85,-.072,width,.824,.269,oak,OAK)
 X(0,.123,-.122,width,.237,.264,brown,OAK)
 X(0,2.48,-.126,width,.157,.283,walnut,OAK)
 X(0,3.231,-.158,width,.176,.314,maple,OAK)
 X(0,3.345,-.13,width,.064,.383,brown,OAK)
 for(let j=1;j<=7;j++)X(0,.182+.317*j,-.171,width,.042,.113,oak,OAK)
 for(let i=0;i<=n;i++){
   const x=(i/n-.5)*width
   X(x,1.696,-.205,.075,3.039,.14,walnut,OAK)
   X(x,3.059,-.235,.134,.241,.192,maple,OAK)
   if(i<n){
     X(x+width/n*.5,2.832,-.203,width/n-.219,.515,.052,brown,OAK)
     X(x+width/n*.5,2.837,-.251,width/n-.335,.417,.067,oak,OAK)
     if(i%3===1)X(x+width/n*.5,2.464,-.306,.461,.099,.058,brass,METAL)
   }
 }
}
function readingRoom(g){
 const {X,R,arch,group,room,label}=g
 room(3)
 group(0,H,0,0,()=>{
   X(0,-.084,8.814,55.893,.166,12.103,ivory,MARBLE)
   X(0,-.073,15.034,4.198,.143,.573,stone,WALL)
   for(const s of S)X(s*26.262,7.306,2.69,2.867,8.185,.315,ivory,WALL)
   X(0,1.668,2.707,55.811,3.383,.179,brown,OAK)
   X(0,7.678,14.861,55.897,8.267,.29,ivory,WALL)
   X(0,11.576,8.847,56.002,.221,12.211,plaster,CEILING)
   group(0,0,2.927,PI,()=>cases(g,55.573,45))
   for(let s of S){
     X(s*27.849,5.886,8.783,.243,11.886,12.313,ivory,WALL)
     X(s*14.871,1.927,14.793,25.994,3.951,.206,stone,WALL)
     group(s*15.147,0,14.599,0,()=>cases(g,25.138,21))
     for(let t of S)group(s*27.709,0,8.825+t*3.411,s*PI*.5,()=>cases(g,4.864,4))
     group(s*27.597,0,8.826,s*PI*.5,()=>{
       X(0,1.624,-.128,2.331,3.377,.179,oak,OAK)
       X(0,3.556,-.157,2.916,.379,.438,walnut,OAK)
       X(0,3.856,-.203,3.134,.24,.464,maple,OAK)
       for(let j of S){
         X(j*.632,1.623,-.263,1.066,2.942,.235,brown,OAK)
         X(j*.632,1.839,-.397,.886,2.077,.116,pine)
         X(j*1.217,1.799,-.368,.291,3.608,.353,walnut,OAK)
         X(j*.772,4.124,-.262,1.816,.263,.435,oak,OAK,0,0,-j*.337)
         X(j*3.685,7.317,-.161,.825,7.785,.169,sand,WALL)
         X(j*3.693,10.706,-.219,1.14,.679,.256,plaster,WALL)
       }
       g.L(0,4.107,-.417,.171,.17,.058,gold,METAL)
       label('301',0,3.516,-.449,.375,.176)
     })
     X(s*1.945,1.862,14.571,.276,3.743,.553,walnut,OAK)
     X(s*2.249,1.983,14.549,.346,4.107,.583,sand,WALL)
     X(s*2.081,3.989,14.363,.779,.297,.553,ivory,WALL)
     for(let j=0;j<6;j++){
       const x=s*(4.87+j*3.971)
       X(x,7.291,14.626,.818,7.593,.241,sand,WALL)
       X(x,7.264,14.471,.683,7.598,.13,stone,WALL)
       X(x,10.948,14.432,1.062,.567,.317,plaster,WALL)
       X(x,10.617,14.377,.921,.131,.476,brass,METAL)
       if(j%2===0){
         for(let i=-1;i<=1;i++)X(x+i*.129,5.731,14.391,.079,.262,.108,brown,OAK)
       }
     }
   }
   for(let i=-6.5;i<=6.5;i++){
     const x=i*3.793
     X(x,7.366,2.718,.451,8.012,.294,stone,WALL)
     X(x,7.378,2.916,.389,7.976,.224,sand,WALL)
     X(x,10.842,2.998,.814,.649,.283,plaster,WALL)
     X(x,3.472,2.936,.718,.269,.284,ivory,WALL)
   }
   X(0,3.901,14.399,4.717,.689,.481,sand,WALL)
   X(0,4.179,14.159,4.947,.236,.494,stone,WALL)
   arch(0,4.145,14.236,1.714,1.599,.223,sand,WALL,26)
   arch(0,4.145,14.109,1.548,1.416,.068,brass,METAL,24)
   X(0,5.152,14.118,.253,.786,.213,brass,METAL)
   label('301',0,3.79,14.111,.584,.251)
   for(const [name,x,w] of [['juan',-6.807,1.811],['flora',6.814,1.863],['man',-18.801,1.862],['charlotte',18.681,1.741]]){
     portrait(g,name,x,7.113,14.608,w,2.229)
   }
 })
}
function coffers(g){
 const {X,R,L,room,group,ring}=g
 room(3)
 group(0,H,0,0,()=>{
   for(let s of S){
     for(const j of [0,1,2]){
       X(0,11.127-j*.188,8.842+s*(5.312+j*.15),55.821,.257,.673,j===1?bronze:stone,WALL)
       X(0,11.018-j*.171,8.842+s*(5.055+j*.174),55.728,.065,.195,gold,METAL)
       X(s*(26.881+j*.157),11.133-j*.19,8.834,.614,.252,11.271,j===1?bronze:stone,WALL)
     }
     X(0,11.168,8.842+s*3.949,54.322,.234,.349,stone,WALL)
     X(0,11.042,8.842+s*3.949,54.391,.074,.141,brass,METAL)
     for(let j=-16;j<=16;j++){
       const x=j*1.594
       R(x,11.213,8.842+s*4.594,x,11.448,8.842+s*4.594,.135,brass,8,METAL,.186)
       R(x,11.189,8.842+s*4.594,x,11.212,8.842+s*4.594,.083,lamp,8,GLOW)
     }
   }
   for(let j=-5;j<=5;j++){
     const x=j*4.796
     X(x,11.213,8.842,.193,.427,7.966,stone,WALL)
     X(x,11.017,8.842,.243,.084,7.966,brass,METAL)
   }
   for(let j=-4;j<=4;j++){
     const x=j*4.796
     for(const t of [-1,0,1]){
       const z=8.847+t*2.534
       X(x+2.392,11.404,z,4.377,.172,2.234,plaster,CEILING)
       for(const s of S){
         X(x+2.392,11.288,z+s*1.104,4.438,.151,.124,bronze,METAL)
         X(x+2.392+s*2.178,11.283,z,.142,.153,2.167,brass,METAL)
       }
       R(x+2.392,11.156,z,x+2.392,11.312,z,.236,gold,8,METAL,.29)
       L(x+2.392,11.126,z,.117,.081,.117,lamp,GLOW)
     }
   }
 })
}
function chandelier(g,x){
 const {X,R,L,ring,room}=g
 room(3)
 const z=8.852
 for(const [y,r,n] of [[H+6.891,1.515,27],[H+8.21,1.266,23],[H+9.543,.969,17]]){
   ring(x,y,z,r,.048,brass,METAL,36,PI*.5)
   ring(x,y+.089,z,r,.019,gold,METAL,36,PI*.5)
   ring(x,y-.091,z,r*.944,.014,bronze,METAL,36,PI*.5)
   for(let j=0;j<n;j++){
     const t=j*TAU/n,c=cos(t),s=sin(t),X=x+r*c,Z=z+r*s
     R(X,y+.025,Z,X,y+.194,Z,.028,brass,5,METAL,.036)
     L(X,y+.247,Z,.053,.087,.054,lamp,GLOW)
     R(X,y-.034,Z,X-.035*c,y-.204,Z-.035*s,.043,warm,5,METAL,.011)
   }
   for(let j=0;j<6;j++){
     const t=j*PI/3,c=cos(t),s=sin(t)
     R(x+r*c,y,z+r*s,x+.282*c,H+11.355,z+.282*s,.012,brass,5,METAL)
   }
 }
 R(x,H+11.184,z,x,H+11.514,z,.31,bronze,11,METAL,.57)
}

function chair(g,x,z,s){
 const {X,R}=g
 X(x,.443,z,.478,.074,.497,oak,OAK)
 X(x,.472,z,.432,.026,.461,leather)
 for(const t of S){
   for(const u of S)R(x+u*.23,.007,z+t*.233,x+u*.166,.442,z+t*.197,.023,ebony,5,OAK,.035)
   R(x+s*.2,.442,z+t*.225,x+s*.267,.907,z+t*.223,.026,brown,5,OAK)
 }
 X(x+s*.263,.882,z,.076,.163,.481,walnut,OAK,0,0,-s*.114)
 for(let t of [-1,0,1])R(x+s*.181,.462,z+t*.102,x+s*.261,.835,z+t*.102,.017,ebony,4,OAK)
}
function desk(g,x,z,i){
 const {X,R,L,k}=g,rand=k.rng(971*i+234)
 X(x,.726,z,1.478,.112,3.536,maple,STAIN)
 X(x,.684,z,1.511,.048,3.573,walnut,OAK)
 X(x,.367,z,.109,.701,3.254,oak,OAK)
 for(let f of S){
   X(x,.37,z+f*1.637,1.348,.726,.112,oak,OAK)
   X(x,.066,z+f*1.637,1.427,.124,.199,ebony,OAK)
   X(x,.366,z+f*1.707,1.057,.441,.044,walnut,OAK)
   X(x,.366,z+f*1.731,.933,.364,.028,oak,OAK)
 }
 for(let l of [-1,0,1]){
   const q=z+l*1.112
   R(x,.784,q,x,.811,q,.11,brass,8,METAL,.088)
   R(x,.81,q,x,1.118,q,.019,brass,6,METAL)
   R(x,.996,q,x,1.086,q,.037,bronze,7,METAL,.055)
   R(x,1.113,q,x,1.356,q,.181,lamp,12,SILK,.102)
   R(x,1.101,q,x,1.117,q,.183,gold,12,METAL)
   R(x,1.351,q,x,1.366,q,.101,gold,12,METAL)
   L(x,1.386,q,.023,.033,.023,brass,METAL)
   for(const s of S){
     const xx=x+s*1.064
     chair(g,xx,q,s)
     const P=k.frame().elements
     const active=((i*59+(l+2)*19+17*s)%11)<2
     if(active){
       const rows=k.parent.userData.diners||=[]
       rows.push([P[12]+xx*P[0]+q*P[8],P[14]+xx*P[2]+q*P[10],Math.atan2(P[8],P[10])-s*PI*.5,P[13],.487,false,.0,false,'reader',.799])
     }
     if(active||rand()<.521){
       const u=x+s*.462
       for(let t of S){
         X(u,.794,q+t*.105,.327,.02,.209,brown,OAK)
         X(u,.808,q+t*.103,.306,.024,.195,white,PAPER,0,t*.055)
         if(l!==1)for(let a=-2;a<3;a++)X(u+a*.032,.824,q+t*.104,.009,.003,.159,stone)
       }
       if(rand()<.72)X(u+s*.22,.805,q+.153,.158,.016,.018,brass,METAL,.123)
     }else if(rand()<.273){
       X(x+s*.423,.799,q,.313,.022,.397,pine)
       X(x+s*.272,.9,q,.023,.221,.397,ebony,0,0,0,s*.17)
       X(x+s*.282,.892,q,.025,.181,.343,pine,0,0,0,s*.17)
     }
     const books=[0x6d3729,0x44553e,0xc2a257,0x8e2832,0x313754,0x391e26],n=rand()<.47?1+floor(rand()*4):0
     let y=.788
     for(let j=0;j<n;j++){
       const u=x+.323*s,t=q+.352,h=.023+rand()*.039,w=.172+rand()*.078,a=(rand()-.5)*.33
       X(u,y+h*.5,t,.27,h,w,ivory,PAPER,a)
       X(u,y+h,t,.281,.007,w+.016,books[floor(rand()*books.length)],OAK,a)
       y+=h+.008
     }
   }
 }
}
function build(g){
 const k=g.k,kit=draw(k)
 const parts=[
   function entry(){vestibule(kit)},function hallway(){lowerHall(kit)},
   function eastStair(){stairs(kit,1)},function westStair(){stairs(kit,-1)},
   function landing(){upperHall(kit)},function stacks(){readingRoom(kit)},function ceiling(){coffers(kit)},
   ...[-17.58,0,17.58].map(x=>function rings(){chandelier(kit,x)})
 ]
 let n=0
 for(const s of S)for(const z of ROWS)for(let j=0;j<DESK.length;j+=2){
   const i=n;n+=2
   parts.push(function furnishings(){
     kit.room(4)
     k.group(0,H,0,0,()=>{
       desk(kit,s*DESK[j],z,i)
       desk(kit,s*DESK[j+1],z,i+1)
     })
   })
 }
 if(k.phases)k.phases(...parts)
 else for(const part of parts)part()
}
const views=new WeakMap()
function prepare(group,eye,site){
 let rows=views.get(group)
 if(!rows){
   rows=[[],[],[],[],[]]
   for(const m of group.children){
     const id=m.material?.userData?.butler
     if(id)rows[id].push(m)
   }
   views.set(group,rows)
 }
 const [x,z]=site.toLocal(eye.x,eye.z),[u,d]=plan(x,z+MIDDLE)
 const a=abs(u),h=eye.y-Y
 const front=d<18.7&&a<21&&h<8.66&&d> -67
 const stair=d>5&&d<27&&h<13.1&&a<23
 const inside=d>-.23&&d<28.1&&a<37&&h<19.7
 for(const m of rows[1])m.visible=front
 for(const m of rows[2])m.visible=stair
 for(const m of rows[3])m.visible=d<41
 for(const m of rows[4])m.visible=inside||d<0&&d> -55&&a<37&&h<22
}
window.ColumbiaReading={walk:height,height,block,prepare,build,HEAD,END,DZ,Z0,Z1,DESK,ROWS}
})()
