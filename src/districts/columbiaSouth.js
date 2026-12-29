'use strict'
// 116th Street to Butler Library. The local campus frame is shared with
// Low Library. The building has its own surveyed centreline, rotated a
// quarter degree from the path. See research/columbia.md for the plans.
;(()=>{
const site=window.Landmarks?.mw115C
if(!site)return
const surveyed=site.init
const {PI,cos,sin,hypot,max,min,abs,floor,sqrt}=Math,D=[-1,1],tau=PI*2
const MIDDLE=189,FRONT=209.805,Y=41.38,ANGLE=.0045,U=cos(ANGLE),V=sin(ANGLE)
const plan=(x,z)=>[x*U-(z-FRONT)*V,x*V+(z-FRONT)*U]
const campus=(a,d)=>[a*U+d*V,d*U-a*V+FRONT]
const local=(x,z)=>[x,z-MIDDLE]
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*sat(t)
const LAWN=-.646,STAIR=5.76,EYE=1.655
const terrain={base:40.48,floor:()=>-.9}
const lamps=[],grove=[]
for(const s of D){
 for(const z of [129.03,142.57,157.26,172.08,186.82,201.34])lamps.push([s*8.95,z])
 for(const z of [130.42,142.08,157.4,171.1,184.6,200.58])lamps.push([s*44.27,z])
 for(const z of [141.88,160.23,178.81])lamps.push([s*82.84,z])
 for(const z of [146.84,166.85,188.47])grove.push([s*94.63,z,10.5,3.46,6])
 for(const x of [19.68,36.5])grove.push([s*x,207.68,5.25,2.12,34])
}
grove.push([-65.6,142.92,7.7,3.4,34],[-86.3,155.4,12.3,4.97,1],[-86.6,174.2,13.4,5.11,6],[-62.82,191.44,6.77,3.13,103],
 [63.1,142.54,6.71,2.45,6],[82.93,147.04,12.23,4.54,1],[89.05,178.51,12.85,5.43,1],[57.13,195.64,11.4,3.93,2],
 [81.79,193.71,12.4,4.25,1],[86.64,212.1,10.3,3.94,6],[70.45,220.78,13.41,5.72,1],[57,224.08,9.81,4.71,6])
function init(k,b){
 surveyed.call(this,k,b)
 if(!k.height)return
 const c=cos(b.ry),s=sin(b.ry)
 terrain.base=k.height(b.x,b.z)
 terrain.floor=(x,z)=>k.height(b.x+c*x+s*(z-MIDDLE),b.z-s*x+c*(z-MIDDLE))-Y
}
function ground(x,z){
 const a=abs(x),f=terrain.floor,v=mix(.29,LAWN,(z-120)/10.2)
 if(a<=68&&z<=212)return v
 const edge=a>68?f(Math.sign(x)*120,z)+.066:v
 const y=mix(v,edge,(a-68)/52)
 const tip=z>214?mix(y,f(x,262)+.056,(z-214)/48):y
 return max(tip,f(x,z)+.047)
}
function lawnBlock(x,z){
 const a=abs(x)
 if(a>9.93&&a<44.18&&z>126.87&&z<201.73&&(a<10.93||a>43.26||z<128.17||z>200.52))return true
 if(z>205.43&&z<208.64&&a>11.73&&a<39.87&&abs(a-15.2)>.92)return true
 if(a>5.31&&a<7.02&&z>206.53&&z<209.68)return true
 if(a>50.22&&a<98.13&&z>138.19&&z<191.27){
   if(abs(a-87.2)<.8&&abs(z-156.3)<2.11)return true
   if(abs(a-77.91)<.64&&abs(z-167.3)<2.23)return true
 }
 for(const [p,q] of lamps)if(abs(x-p)<.257&&abs(z-q)<.257)return true
 for(const [p,q] of grove)if(abs(x-p)<.4&&abs(z-q)<.4)return true
 return false
}
function walk(x,z,y=0){
 z+=MIDDLE
 // The two independently projected frames overlap by one millimetre at 116th.
 if(z<119.999||z>262||abs(x)>120)return null
 let h
 if(abs(x)<40.46&&z>205.48){
   const [a,d]=plan(x,z)
   if(abs(a)<5.79&&d> -3.16&&d<0)h=mix(LAWN,0,(d+3.16)/1.68)
   else if(d>=0&&d<50.81)h=window.ColumbiaReading?.height(a,d,y+terrain.base-Y-EYE)??0
 }
 return (h??ground(x,z))+Y-terrain.base
}
function block(x,z,y=0){
 z+=MIDDLE
 if(z<=120||z>262||abs(x)>120)return false
 if(dialBlock(x,z))return true
 if(abs(x)<40.59&&z>207.92){
   const [a,d]=plan(x,z)
   if(d>-.168&&d<50.87&&(abs(a)<29.96||d>.644))return window.ColumbiaReading?.block(a,d,y+terrain.base-Y-EYE)??true
 }
 return lawnBlock(x,z)
}
const chalk=0xede9de,ash=0xd8d1bf,stone=0xbdb29e,sand=0xd1b896,pale=0xf9f6eb,honey=0xe3cab0,
      iron=0x222621,oak=0x584334,steel=0x857865,brass=0xa88753,bronze=0x514030,slate=0x42413d,shadow=0x29271f,
      red=0x954c3d,brick=0xa25d49,russet=0x7d4232,roof=0x70988c,roofEdge=0x48695f
const Cut=1,Brick=2,Paving=3,Pavers=4,Turf=5,Hedge=6,Copper=7
function finishes(k,b){
 const T=k.T,cache=k.shared.columbiaSouth||={}
 if(cache.mats)return cache.mats
 // All three sites use the same masonry frame, even if the first one
 // loaded on a walk happens to be the upper court.
 const matrix=new T.Matrix4().makeRotationY(b.ry).setPosition(-2310.328065007014,Y,-9805.085743867274).invert()
 function surface(glass){
   const m=glass?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.87})
   m.customProgramCacheKey=()=>glass?'cu-south-panes':'cu-south-coursing'
   m.userData.noShadow=glass
   m.onBeforeCompile=q=>{
     q.uniforms.southLocal={value:matrix}
     const pre='uniform mat4 southLocal; varying vec3 southP; varying vec3 southN; varying vec2 southUV;\n'
     q.vertexShader=pre+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       southP=(southLocal*modelMatrix*vec4(position,1.)).xyz;
       southN=mat3(southLocal*modelMatrix)*normal;
       southUV=uv;
     `)
     q.fragmentShader=pre+`
       float cuHash(vec2 v){vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
       float cuNoise(vec2 v){
         vec2 a=floor(v),t=fract(v);t=t*t*(3.-2.*t);
         return mix(mix(cuHash(a),cuHash(a+vec2(1,0)),t.x),mix(cuHash(a+vec2(0,1)),cuHash(a+vec2(1,1)),t.x),t.y);
       }
       float cuBorder(vec2 p,float gap){
         vec2 d=abs(fract(p+.5)-.5),df=max(fwidth(p),vec2(.0001));
         vec2 a=1.-smoothstep(gap-df*.37,gap+df*.37,d);
         return max(a.x,a.y)*(1.-smoothstep(.25,.83,max(df.x,df.y)));
       }
     `+q.fragmentShader
     if(glass){
       q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 n=normalize(southN),p=southP,d=normalize((southLocal*vec4(cameraPosition,1.)).xyz-p);
         vec3 r=reflect(-d,n);
         vec2 uv=southUV;
         float side=dot(r,vec3(n.z,0.,-n.x));
         float horizon=smoothstep(-.022,.084,r.y-.091+.051*sin(11.*side)+.034*cos(23.*side));
         vec3 sky=mix(vec3(.175,.233,.29),vec3(.26,.41,.58),max(0.,r.y));
         float green=cuNoise(vec2(19.*side,r.y*23.));
         vec3 street=mix(vec3(.035,.037,.036),vec3(.09,.128,.088),green);
         vec2 room=(uv-.5)+vec2(side,r.y)*.38;
         float ceiling=smoothstep(.43,.45,room.y);
         float shade=1.-smoothstep(.022,.134,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
         float shutter=step(1.-vColor.r,uv.y);
         vec3 inside=mix(vec3(.021,.031,.038),vec3(.109,.092,.056),ceiling);
         inside=mix(inside,vec3(.303,.257,.188)*(.90+.10*cos(uv.y*453.)),shutter*.79);
         float fres=.21+.5*pow(1.-abs(dot(d,n)),3.);
         outgoingLight=mix(inside,mix(street,sky,horizon),fres+.19*vColor.g);
         outgoingLight*=1.-.51*shade;
         float cut=cuBorder(uv*vec2(2.,2.),.019);
         outgoingLight=mix(outgoingLight,vec3(.015,.014,.013),cut*.96);
         #include <opaque_fragment>
       `)
     }else{
       q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         float f=southUV.x;
         vec3 p=southP,n=abs(normalize(southN));
         vec2 q=n.y>.63?p.xz:vec2(n.x>n.z?p.z:p.x,p.y);
         vec2 h=n.y>.63?p.xz:vec2(n.x>n.z?p.z:p.x,p.y+.23);
         float broad=cuNoise(q*.44),stain=cuNoise(vec2(q.x*3.3,q.y*.32));
         float grit=cuHash(floor(q*123.))*(1.-smoothstep(.008,.04,length(fwidth(q))));
         vec3 c=diffuseColor.rgb;
         if(f<2.5){
           bool red=f>1.5;
           vec2 t=h/(red?vec2(.229,.079):vec2(1.23,.615));
           t.x+=.5*mod(floor(t.y),2.);
           float joint=cuBorder(t,red?.044:.0047);
           float value=cuHash(floor(t));
           c*=.805+.077*broad+.09*stain+.121*grit;
           if(red)c*=.859+.269*value;else c*=.975+.05*value;
           c=mix(c,red?vec3(.237,.189,.14):c*.54,joint*(red?.57:.81));
           c*=.80+.20*smoothstep(-.61,.66,p.y);
         }else if(f<4.5){
           bool red=f>3.5;
           vec2 t=h/(red?vec2(.219,.108):vec2(1.52,1.016));
           if(red)t.x+=.5*mod(floor(t.y),2.);
           float value=cuHash(floor(t));
           float joint=cuBorder(t,red?.032:.0043);
           c*=.73+.22*broad+.14*cuNoise(q*4.)+.17*grit;
           c*=red?.81+.39*value:.96+.076*value;
           c*=1.-.57*joint;
           c*=1.-.29*smoothstep(205.,210.,p.z);
           c*=1.-.39*(1.-smoothstep(.1,2.8,abs(abs(p.x)-44.42)));
         }else if(f<6.5){
           float leaf=cuNoise(q*22.);
           c*=.54+.35*broad+.39*leaf+.128*grit;
           if(f<5.5){
             c*=.926+.078*sin(q.x*1.147+.005*q.y);
             c*=.67+.33*smoothstep(.0,2.4,min(abs(abs(p.x)-43.8),abs(abs(p.x)-10.57)));
             c*=.74+.26*smoothstep(.0,2.5,min(abs(p.z-127.6),abs(p.z-201.1)));
           }else c*=.63+.55*max(0.,southN.y);
         }else{
           c*=.76+.24*broad+.13*stain;
           c*=1.-.35*cuBorder(vec2(q.x*1.7,q.y*.078),.018);
         }
         diffuseColor.rgb=c;
       `)
     }
   }
   return m
 }
 return cache.mats={wall:surface(false),glass:surface(true),cache}
}

function tools(k,b,lod){
 const T=k.T,{wall,glass,cache}=finishes(k,b)
 const near=!lod,far=lod===2
 const cube=new T.BoxGeometry(),panel=new T.PlaneGeometry(),paint=new T.Color()
 const V=T.Vector3,M=T.Matrix4,p=new V(),t=new V(),m=new M(),q=new T.Quaternion(),e=new T.Euler()
 const pose=(x,y,z,w,h,d,a=0,u=0,v=0)=>m.compose(p.set(x,y,z),q.setFromEuler(e.set(u,a,v,'YXZ')),t.set(w,h,d))
 function add(g,c,f=0,mat){
   if(!f)return k.add(g,c,mat)
   const a=g.attributes,n=a.position.count
   if(!a.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3))
   if(!a.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
   paint.set(c)
   for(let i=0;i<n;i++){
     a.color.setXYZ(i,paint.r,paint.g,paint.b)
     if(f>0)a.uv.setXY(i,f,0)
   }
   k.add(g,f<0?glass:wall,mat)
 }
 const X=(x,y,z,w,h,d,c,f=0,a=0,u=0,v=0)=>!f||far?k.box(x,y,z,w,h,d,c,a,u,v):add(cube,c,f,pose(x,y,z,w,h,d,a,u,v))
 const pane=(x,y,z,w,h,seed=5,a=PI)=>{
   if(far)return
   const v=abs(sin(seed*16.3953)*.71+cos(seed*.837)*.287)
   add(panel,new T.Color(v<.26?.024:v*v*.638,.37+v*.52,.9),-1,pose(x,y,z,w,h,1,a))
 }
 function mesh(positions,indices,c,f=0){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices)
   add(g,c,far?0:f)
 }
 function lathe(x,y,z,profile,c,n=16){
   const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
   k.add(g,c,m.makeTranslation(x,y,z))
 }
 // Ivory segmental archivolt on the north face of a window or gate.
 function arch(x,y,z,r,h,w,d,c,n=18){
   const points=[],cells=[]
   for(let j=0;j<=n;j++){
     const a=j*PI/n,C=cos(a),S=sin(a),i=j*4
     for(const [dr,dz] of [[w,-d],[0,-d],[0,0],[w,0]])points.push(x+C*(r+dr),y+S*(h+dr),z+dz)
     if(!j)continue
     for(let k=0;k<4;k++){
       const l=i+k,v=i+(k+1)%4
       cells.push(l-4,v-4,v,v,l,l-4)
     }
   }
   mesh(points,cells,c)
 }
 function sash(x,y,z,w,h,i,dressed=false){
   if(far)return
   const b=dressed?.126:.075
   pane(x,y,z-.037,w,h,i)
   if(!near)return
   if(dressed){
     for(let s of D){
       X(x+s*(w*.5+.076),y,z-.056,.148,h+.177,.124,stone)
       X(x,y+s*(h*.5+.048),z-.085,w+.298,.096,.217,s>0?stone:chalk)
     }
     X(x,y,z-.082,w,.057,.083,iron)
     X(x,y,z-.077,.059,h,.077,bronze)
   }else X(x,y-h*.5,z-.028,w+.175,.092,.184,stone)
 }
 function sign(id,text,x,y,z,w,h,ink='#41372e',angle=PI,bg=null,font='Georgia'){
   if(!near)return
   let a=cache[id]
   if(!a){
     const width=min(2048,max(224,text.length*30)),height=min(128,max(48,Math.round(width*h/w)))
     const tex=k.tex(width,height,(c,W,H)=>{
       if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
       c.save();c.font='80px '+font;c.textAlign='center';c.textBaseline='middle';c.translate(W*.5,H*.5)
       c.scale(W*.98/c.measureText(text).width,H/74)
       c.fillStyle='#ffffdc94';c.fillText(text,.32,1.9)
       c.fillStyle=ink;c.fillText(text,0,0);c.restore()
     })
     a=cache[id]=new T.MeshStandardMaterial({map:tex,alphaTest:.37,roughness:.91})
     a.userData.noShadow=true
   }
   k.plane(x,y,z,w,h,a,angle)
 }
 return {k,cache,near,far,lod,X,R:k.rod,L:k.sphere,group:k.group,mesh,lathe,pane,sash,arch,sign}
}

function terrainLayer(g,x0,z0,x1,z1,c,f,dy=0){
 const P=[],I=[],xs=[x0],zs=[z0]
 for(let x=-118;x<120;x+=2)if(x>x0&&x<x1&&(abs(x)>=68||z1>216))xs.push(x)
 for(let z=122;z<262;z+=2)if(z>z0&&z<z1&&(x0< -68||x1>68||z>214))zs.push(z)
 for(let z of [130.2,214])if(z>z0&&z<z1&&!zs.includes(z))zs.push(z)
 zs.sort((a,b)=>a-b);zs.push(z1);xs.push(x1)
 for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
   const x=xs[i],z=zs[j],n=xs.length,o=j*n+i
   P.push(x,ground(x,z)+dy,z)
   if(i&&j)I.push(o-n-1,o-1,o,o-n-1,o,o-n)
 }
 g.mesh(P,I,c,f)
}
function lawn(g){
 const {X,far,near}=g
 if(far)return
 const tile=(...args)=>terrainLayer(g,...args)
 tile(-120,120,120,262,0xaa6650,Pavers)
 tile(-9.41,120.01,9.41,203.9,0xc5c0b4,Paving,.014)
 tile(-4.17,129.44,4.17,198.58,0x769940,Turf,.047)
 tile(-4.27,201.93,4.27,206.75,0xba765d,Pavers,.026)
 for(const s of D){
   const fill=(x,z,u,v,c,f,y=.037)=>tile(s<0?-u:x,z,s<0?-x:u,v,c,f,y)
   fill(10.54,127.62,44,201.04,s<0?0x709238:0x648936,Turf)
   fill(51.39,146.28,77.31,189.79,0x76933f,Turf)
   fill(82.41,145.78,94.39,181.32,0x688842,Turf)
   fill(12.01,205.72,39.97,209.99,0x56762f,Turf)
   fill(40.4,217.04,54.2,262,0xa19b8e,Paving,.013)
   if(s>0)fill(53.22,194.71,96.34,222.72,0x738e41,Turf)
   if(!near)continue
   for(const x of [4.19,8.62,9.58,44.47,50.56]){
     const a=x>40?124.7:129.32,b=x<5?198.69:x<41?201.69:206.2
     fill(x-.08,a,x+.08,b,0xdbcdb5,Paving,.051)
   }
   for(const z of [125.82,202.22])fill(9.38,z-.112,44.61,z+.112,0xddc7a1,Paving,.03)
   for(const z of [130.16,140.5,150.84,161.18,171.52,181.86,192.2]){
     X(6.604*s,LAWN+.011,z,4.31,.02,.027,stone)
     X(47.42*s,LAWN+.017,z,5.72,.038,.093,honey)
   }
 }
}

function clipHedge(g,rand,ground){
 const {near,mesh}=g
 // A clipped hedge has a broad crown and irregular edges. The top is
 // sampled every half metre. Small differences cast leaf-scale shadows.
 return function hedge(x,z,u,v,h=.75,w=.471){
   const d=hypot(u-x,v-z),a=(v-z)/d,b=(x-u)/d,m=near?Math.ceil(d/.488):max(2,Math.ceil(d/3)),P=[],I=[]
   const profile=[[-1,.012],[-1,.72],[-.73,.965],[.11,1],[.78,.94],[1,.71],[1,.012]]
   for(let j=0;j<=m;j++){
     const t=j/m,xx=mix(x,u,t),zz=mix(z,v,t),y=ground(xx,zz)
     for(let i=0;i<7;i++){
       const [r,c]=profile[i],d=w*r+.08*(rand()-.5),o=j*7+i
       P.push(xx+a*d,y+h*c+.068*(rand()-.5),zz+b*d)
       if(j&&i)I.push(o-8,o,o-7,o-8,o-1,o)
     }
   }
   I.push(0,6,3,0,3,1,1,3,2,3,6,5,3,5,4)
   let p=m*7
   I.push(p,p+3,p+6,p,p+1,p+3,p+1,p+2,p+3,p+3,p+5,p+6,p+3,p+4,p+5)
   mesh(P,I,rand()<.44?0x476321:0x527526,Hedge)
 }
}
function planting(g){
 if(g.far)return
 const {L,k,near}=g,rand=k.rng(15230),hedge=clipHedge(g,rand,ground)
 for(const s of D){
   for(const x of [10.44,43.76])hedge(s*x,127.48,s*x,201.18,.734,.467)
   for(const z of [127.58,201.1])hedge(s*10.54,z,s*43.52,z,.746,.459)
   hedge(s*11.92,206.73,s*14.26,206.73,.87,.683)
   hedge(s*16.13,206.99,s*39.5,206.99,.87,.713)
   for(const z of [137.76,194.62])hedge(s*60.21,z,s*73.54,z,.672,.587)
   for(const z of [145.01,190.84])hedge(s*55.14,z,s*77.79,z,.72,.527)
   for(const x of [51.84,76.98])hedge(s*x,147.22,s*x,182.64,.765,.526)
   if(near){
     for(const x of [19.72,35.96])for(let j=0;j<10;j++){
       const t=tau*j/10,u=x+cos(t)*1.42,v=207.91+sin(t)*.98
       L(u*s,ground(u*s,v)+.62,v,.477,.44+rand()*.181,.483,[0x794735,0x53582d,0x55362e][j%3])
     }
   }
 }
 const rows=grove.map(([x,z,h,r,s])=>[x,ground(x,z)+.024,z,h+rand()*.83,r,.128+.0165*h,s,tau*rand()])
 k.world?.motion?.t?.planted?.(rows,{name:'South Lawn',far:!near})
}
function fittings(g){
 const {X,R,L,near,lathe}=g
 if(!near)return
 function fence(x,z,u,v,n,h=.693,hang=false){
   const D=hypot(u-x,v-z),b=hang?4:1
   for(let j=0;j<=n;j++){
     const p=j/n,w=x+(u-x)*p,t=z+(v-z)*p,y=ground(w,t)
     R(w,y+.022,t,w,y+h+.036,t,.022,iron,5)
     if(j===n)continue
     function point(q){
       const a=(j+q)/n,k=x+(u-x)*a,l=z+(v-z)*a
       return [k,ground(k,l)+h-(hang?.142*sin(q*PI):0),l]
     }
     for(let i=0;i<b;i++)R(...point(i/b),...point((i+1)/b),hang?.011:.016,iron,4)
   }
 }
 for(const s of D){
   fence(s*4.21,129.64,s*4.21,198.67,24,.514,true)
   for(const z of [127.11,201.64])fence(s*9.64,z,s*44.36,z,13)
   fence(s*9.48,127.38,s*9.48,201.38,28)
   fence(s*44.54,127.38,s*44.54,201.38,28)
   fence(s*50.51,145.78,s*50.51,191.04,17)
   fence(s*5.28,201.63,s*5.28,205.24,2,.781,true)
   for(const z of [123.52,203.14])for(let i=0;i<4;i++){
     const a=s*(11.39+i*8.44)
     fence(a,z,a+s*3.042,z,2,.613,true)
   }
 }
 for(const [x,z] of lamps){
   const u=ground(x,z)
   lathe(x,u,z,[[.175,.011],[.175,.089],[.146,.14],[.136,.54],[.099,.66],[.074,.76],[.047,3.211],[.121,3.34],[.138,3.386]],iron,7)
   L(x,u+3.552,z,.174,.232,.174,pale)
   R(x,u+3.756,z,x,u+3.792,z,.087,iron,7)
 }
}
function waterTable(g){
 if(!g.near)return
 const {X,R,L,lathe}=g
 for(const s of D){
   const x=s*6.17
   X(x,-.013,-1.842,1.46,1.284,2.729,stone,Cut)
   X(x,.681,-1.85,1.481,.141,2.765,ash)
   X(x,-.52,-2.05,1.574,.43,2.62,slate)
   X(x,-.161,-3.375,1.39,.539,.57,stone)
   X(x,.098,-3.362,1.16,.029,.396,slate)
   X(x,-.011,-3.658,1.438,.129,.098,chalk)
   L(x,.271,-3.252,.311,.278,.091,0x427569)
   L(x,.266,-3.335,.182,.17,.081,0x599084)
   for(let k of D)L(x+k*.105,.337,-3.431,.041,.028,.02,iron)
   R(x,.235,-3.37,x,.186,-3.514,.032,0x8aa58d,8)
   R(x,.176,-3.501,x,.098,-3.542,.009,0x80bbc4,4)
   X(x*.806,.143,-.526,.109,.613,.117,iron)
 }
}

const SPAN=3.793
function libraryMass(g){
 const {X,R,near,far,group,sash}=g
 // The 2014 city roof tiers are measured from 114th Street, about
 // three metres below the main entrance to the library.
 for(const s of D){
   X(s*15.551,1.788,.387,28.527,8.978,.774,chalk,Cut)
   X(s*34.962,8.479,25.765,10.292,24.948,49.81,ash,Cut)
   X(s*28.873,8.152,25.702,1.92,25.982,49.86,ash,Cut)
   X(s*17.86,2.738,4.511,23.18,5.291,7.477,ash,Cut)
 }
 X(0,5.859,.386,2.59,2.404,.77,chalk,Cut)
 X(0,8.312,36.892,60.915,25.67,27.498,ash,Cut)
 X(0,11.342,24.804,34.912,14.233,3.111,ash)
 X(0,6.426,1.184,59.69,.622,2.893,ash,Cut)
 X(0,7.726,2.407,59.688,3.019,.441,ash,Cut)
 X(0,19.122,25.337,59.68,3.35,50.888,ash,Cut)
 X(0,22.171,25.238,59.58,5.925,50.634,chalk,Cut)
 X(-.223,22.908,29.66,70.428,5.768,41.876,ash,Cut)
 X(-.198,22.007,46.047,80.082,3.315,9.206,ash,Cut)
 X(-.196,27.744,25.799,62.016,4.973,36.461,ash,Cut)
 X(.262,32.085,29.754,15.012,5.516,7.628,stone,Cut)
 X(8.638,31.438,27.89,6.681,4.071,3.886,stone,Cut)
 X(-.198,30.26,25.799,62.476,.168,36.831,roofEdge)
 X(-.173,30.411,25.8,61.36,.179,35.842,0x89867c)
 X(0,25.232,25.306,59.927,.458,50.908,stone)
 for(const s of D){
   X(s*34.951,20.786,25.811,10.533,.546,50.209,chalk)
   X(s*35.018,21.128,25.794,10.861,.15,50.546,stone)
   X(s*34.971,13.59,1.029,9.77,13.218,.407,brick,Brick)
   X(s*34.962,3.474,.658,10.276,6.515,.465,chalk,Cut)
   X(s*34.962,6.733,.497,10.376,.234,.425,ash)
   X(s*27.946,12.28,1.173,3.916,11.929,2.421,chalk,Cut)
   X(s*26.58,12.36,.025,1.206,11.874,.356,ash,Cut)
 }
 X(0,6.897,.232,60.256,.283,1.18,stone)
 X(0,7.083,.446,60.406,.168,1.807,chalk)
 X(0,17.709,1.265,59.886,.663,2.951,ash)
 X(0,18.491,1.421,60.175,.631,3.336,chalk)
 X(0,19.328,1.45,60.329,1.231,3.425,ash,Cut)
 X(0,20.197,1.357,60.736,.423,3.873,chalk)
 X(0,20.682,1.443,61.171,.222,4.263,stone)
 X(0,20.922,1.349,61.438,.262,4.596,chalk)
 if(far)return
 for(const s of D){
   X(s*17.633,-1.161,-.027,24.134,1.791,.279,stone,Cut)
   X(s*16.02,5.611,-.016,27.681,.15,.081,ash)
   X(s*11.243,25.694,7.812,38.619,.16,.344,ash)
   X(s*35.026,20.141,.794,9.036,.693,.416,chalk)
   X(s*34.987,16.793,.709,9.467,.51,.517,honey,Cut)
   for(const z of [1.1,40.998,50.261])X(s*40.06,10.418,z,.274,20.432,.977,ash,Cut)
   X(s*40.109,6.71,25.9,.277,.217,49.88,stone)
   X(s*40.115,10.096,25.913,.312,.344,49.904,ash)
 }
 for(let i=-7;i<=7;i++){
   const x=i*3.829
   sash(x,22.676,-.09,1.34,2.303,i+3,true)
   sash(x-.192,27.879,7.554,1.44,1.578,i+6,true)
   if(near){
     for(const s of D)X(x+s*1.12,22.715,-.085,.064,3.495,.04,stone)
     X(x+.206,27.855,7.45,1.59,.063,.153,slate)
   }
 }
 for(let j=0;j<4;j++){
   X(0,25.102+j*.179,.113-j*.083,60.119+j*.12,.136,.729,chalk)
   X(-.191,29.497+j*.176,7.658-j*.122,62.543+j*.121,.167,.834,j===3?roof:ash)
 }
 for(let i=-19;i<=19;i++){
   const x=i*1.536
   X(x,25.865,-.204,.194,.236,.229,stone)
   X(x,30.521,7.523,.299,.323,.287,roofEdge)
 }
 if(near){
   for(let i=-66;i<=66;i++){
     const x=i*.449
     X(x,20.436,-.352,.261,.235,.485,ash)
     if(i%2===0)X(x,29.453,7.255,.197,.242,.303,stone)
   }
   for(let j=0;j<3;j++)X(0,18.208+j*.201,-.135,60.177,.103,.271,stone)
 }
 // Melt the deep shaft shadows into the 114th Street elevation.
 for(const [x,z,yaw,w,n] of [[-40.16,26,PI*.5,46,12],[40.07,26,-PI*.5,46,12],[0,50.683,PI,76,19]]){
   group(x,0,z,yaw,()=>{
     X(0,14.841,-.04,w+.818,11.432,.198,0x97543d,Brick)
     X(0,20.388,-.148,w+1.216,.228,.493,stone)
     for(let j=0;j<n;j++){
       const u=(j-(n-1)*.5)*w/n
       for(let i=0;i<4;i++)sash(u,.929+i*5.015,-.196,1.617,2.691,i*j+15)
       if(near&&j)X(u-w/(n*2),14.749,-.216,.435,11.647,.482,ash,Cut)
     }
   })
 }
}
function buttress(g){
 const {X,R,L,lathe,mesh,near,far}=g
 const n=near?72:far?8:14
 for(let i=-6.5;i<=6.5;i+=1){
   const x=i*SPAN,z=.632
   if(!near){
     R(x,7.085,z,x,17.744,z,.616,ash,n)
     if(!far)X(x,17.338,z,1.562,.556,1.402,chalk)
     continue
   }
   const P=[],I=[]
   for(let j=0;j<n;j++){
     const a=j*tau/n,r=(j%3===1?.95:1)
     for(const [y,d] of [[7.535,.635],[10.42,.622],[16.931,.538]])P.push(x+cos(a)*d*r,y,z+sin(a)*d*r)
     const l=j*3,v=(j+1)%n*3
     I.push(l,l+1,v+1,l,v+1,v,l+1,l+2,v+2,l+1,v+2,v+1)
   }
   mesh(P,I,chalk)
   X(x,7.217,z,1.472,.174,1.464,ash)
   lathe(x,7.283,z,[[.713,0],[.733,.04],[.734,.121],[.682,.139],[.644,.177],[.69,.231],[.636,.267],[.603,.302]],chalk,18)
   lathe(x,16.88,z,[[.54,0],[.555,.061],[.599,.076],[.635,.144],[.568,.216],[.664,.33],[.702,.354],[.652,.496]],ash,18)
   X(x,17.426,z,1.792,.172,1.302,chalk)
   X(x,17.504,z,1.842,.12,1.383,ash)
   for(const s of D){
     const u=x+s*.651
     R(u,17.157,z-.695,u,17.157,z+.653,.289,chalk,14)
     R(u,17.157,z-.702,u,17.157,z-.71,.198,stone,13)
     for(let j=0;j<14;j++){
       const p=t=>{
         const a=t*.659,r=.264-.0159*t
         return [u+s*r*sin(a),17.157+r*cos(a),z-.713]
       }
       R(...p(j),...p(j+1),.025,ash,4)
     }
     L(u,17.157,z-.744,.063,.066,.044,pale)
   }
 }
}

function northLight(g){
 const {k,X,R,L,near,far,cache,sash,sign,arch,pane}=g
 if(far){
   X(0,12.973,2.461,54.441,9.787,.16,shadow)
   return
 }
 const T=k.T
 let film=cache.northLight
 if(!film){
   const map=k.tex(256,712,(c,w,h)=>{
     const sky=c.createLinearGradient(0,0,0,h)
     sky.addColorStop(0,'rgba(117,139,160,.31)');sky.addColorStop(.62,'rgba(81,110,135,.17)');sky.addColorStop(1,'rgba(51,59,60,.24)')
     c.fillStyle=sky;c.fillRect(0,0,w,h)
     c.strokeStyle='#302b24';c.lineWidth=2.12
     for(let i=0;i<4;i++)for(let j=0;j<10;j++){
       const x=64*i,y=71.2*j
       c.beginPath();c.moveTo(x,y);c.lineTo(x+64,y+71.2);c.moveTo(x+64,y);c.lineTo(x,y+71.2);c.stroke()
       c.beginPath();c.arc(x+32,y+35.6,13,0,tau);c.stroke()
       c.strokeRect(x+.733,y+.74,62.53,69.72)
     }
   })
   film=cache.northLight=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false})
   film.userData.noShadow=true;film.forceSinglePass=true
 }
 for(let i=-6;i<=6;i++){
   const x=i*SPAN
   if(abs(i)>1)sash(x,3.451,-.01,1.516,2.748,i+117,true)
   X(x,8.109,2.186,abs(i)>1?.896:1.939,abs(i)>1?1.212:1.553,.176,abs(i)>1?slate:stone)
   if(near&&abs(i)<=1){
     R(x,8.131,2.091,x,8.131,1.971,.718,chalk,22)
     R(x,8.131,1.97,x,8.131,1.835,.562,ash,22)
     for(let j=0;j<12;j++){
       const t=tau*j/12
       R(x+.616*sin(t),8.131+.616*cos(t),1.934,x+.427*sin(t),8.131+.427*cos(t),1.839,.037,stone,4)
     }
   }
   X(x,9.177,2.306,3.326,.143,.838,stone)
   if(near)k.plane(x,13.32,2.517,3.536,8.222,film,PI)
   else pane(x,13.32,2.531,3.59,8.39,i+61)
   X(x+SPAN*.5,13.339,2.42,.403,8.453,.497,slate)
   if(near){
     for(const j of [-1,0,1])X(x+j*.883,13.343,2.47,j?.046:.074,8.276,.199,bronze)
     for(const j of [-2,-1,0,1,2])X(x,13.331+j*1.642,2.47,3.446,.068,.248,bronze)
   }
 }
 for(const s of D){
   const x=s*34.841
   sash(x,3.462,.381,1.438,2.836,x,true)
   for(const j of [-1,1])sash(x+j*.775,18.44,.719,1.002,1.808,x+j,true)
   X(x,10.353,.627,3.194,6.323,.397,slate)
   for(const j of [-1,0,1]){
     X(x+j*1.036,10.028,.402,.939,5.638,.259,shadow)
     pane(x+j*1.042,10.117,.211,.938,5.688,33*j+x)
   }
   for(const j of D){
     X(x+j*1.767,10.566,.473,.369,6.976,.597,ash,Cut)
     X(s*39.36,13.521,.622,.903,13.217,.831,ash,Cut)
     X(x+j*.594,17.071,.612,1.437,.199,.438,stone)
   }
   R(x,13.952,.835,x,13.953,.424,1.627,shadow,26)
   arch(x,13.901,.762,1.607,1.598,.34,.639,chalk,18)
   X(x,10.118,.231,3.317,.37,.161,ash)
   X(x,13.011,.272,3.306,.155,.261,steel)
   if(near){
     for(const a of [-1,0,1]){
       const v=x+1.213*a
       R(v,13.088,.366,v,13.942+sqrt(max(0,2.571-(v-x)**2)),.369,.046,steel,6)
     }
     X(x,15.763,.307,.368,.718,.442,chalk)
     X(x,15.997,.204,.498,.124,.572,ash)
     for(const j of D)X(x+s*j*1.829,13.713,.165,.229,.709,.256,stone)
   }
 }
 sign('authors','HOMER · HERODOTVS · SOPHOCLES · PLATO · ARISTOTLE · DEMOSTHENES · CICERO · VERGIL',0,19.373,-.274,48.084,.829,'#433b32')
 for(let s of D){
   const x=s*26.919
   if(near)for(let j=0;j<13;j++){
     const t=tau*j/13
     L(x+.63*sin(t),19.351+.499*cos(t),-.282,.148,.162,.093,stone)
   }
 }
}
function portal(g){
 const {X,R,L,near,far,sign,group}=g
 const tread=1.68/4
 for(let i=0;i<4;i++){
   const z=-3.16+(i+.5)*tread,y=mix(LAWN,0,(i+1)/4)
   X(0,y-.129,z,11.563,.259,tread+.001,stone,Cut)
   if(near)X(0,y-.017,z-tread*.5,11.564,.034,.033,ash)
 }
 X(0,-.417,-.688,11.51,.836,1.614,stone,Paving)
 if(far)return
 for(const s of D){
   for(let j=0;j<3;j++)X(s*(1.345+j*.119),2.388,-.131-j*.033,.106,4.751,.227+j*.087,j===1?ash:stone)
   X(s*1.51,.287,-.131,.546,.597,.811,stone)
   X(s*1.793,5.033,-.139,.386,.781,.598,ash)
   X(s*1.261,2.317,.366,.142,4.621,1.014,bronze)
   X(s*1.172,1.316,.071,.057,2.627,.146,iron)
   X(s*1.149,1.376,.757,.116,2.812,1.238,oak)
   if(near){
     X(s*1.063,1.183,.696,.043,.621,.063,brass)
     for(const j of [0,1,2])X(s*1.083,1.214,.653+(j-1)*.369,.056,.049,.752,brass)
     group(s*3.818,2.277,-.09,0,()=>{
       R(0,0,0,0,1.687,-.21,.068,iron,7)
       X(0,.172,0,.162,.461,.139,iron)
       R(0,1.177,-.268,0,1.907,-.269,.293,slate,6)
       R(0,1.233,-.296,0,1.863,-.296,.251,pale,6)
       for(let j=0;j<6;j++){
         const t=j*tau/6,u=.282*sin(t),v=.296*cos(t)-.283
         R(u,.945,v,u,2.342,v,.035,iron,5)
         R(u,2.043,v,u*1.453,2.499,(v+.283)*1.44-.283,.018,iron,5)
       }
       R(0,1.875,-.283,0,2.164,-.283,.346,iron,6)
       R(0,2.151,-.283,0,2.693,-.283,.046,iron,6)
       X(0,1.056,-.293,.567,.175,.512,iron)
     })
   }
   for(let i=0;i<3;i++){
     X(s*(2.998+i*.72),.132,-.194,.254,.345,.369,stone)
     if(i!==1)X(s*(2.998+i*.72),.251,-.363,.173,.615,.682,stone)
   }
 }
 X(0,2.867,.051,2.441,.167,.528,bronze)
 X(0,3.751,.341,2.498,1.487,.64,iron)
 X(0,4.608,.019,2.744,.186,.416,oak)
 X(0,4.825,-.276,3.766,.274,.323,ash)
 X(0,5.116,-.189,4.021,.484,.389,chalk)
 X(0,5.419,-.235,4.277,.131,.62,ash)
 X(0,5.588,-.256,4.431,.182,.691,chalk)
 X(0,5.74,-.223,4.566,.122,.791,ash)
 sign('library','BUTLER  LIBRARY',0,5.139,-.397,2.831,.235)
 if(!near)return
 for(let j=-4;j<=4;j++){
   X(j*.276,3.731,-.035,.031,1.303,.051,bronze)
   for(let q of [-1,1])X(j*.276,3.749,-.068,.018,.921,.031,brass,0,0,0,q*.405)
 }
 for(let i=0;i<36;i++){
   const x=(i-17.5)*.114
   X(x,5.316,-.474,.067,.127,.105,stone)
 }
 for(let s of D){
   for(let i=0;i<16;i++){
     const x=s*(5.31+i*1.361)
     for(let j=0;j<5;j++){
       const a=j*PI/5
       R(x+.499*cos(a),5.68-.158*sin(a),-.079,x+.499*cos(a+PI/5),5.68-.158*sin(a+PI/5),-.079,.051,ash,4)
     }
   }
 }
 waterTable(g)
}

function copperRoof(g,w,d,H){
 const {X,mesh,near}=g,h=H-2.164
 const ports=[[-1,-1],[-1,1],[1,1],[1,-1]],p=[],i=[]
 const t=.416
 for(const [x,z] of ports){
   p.push(x*(w*.5+.453),h,z*(d*.5+.463),x*(w*.5-3.7),H,z*(d*.5-3.7))
 }
 for(let j=0;j<8;j+=2){
   const a=(j+2)%8
   i.push(j,a,a+1,j,a+1,j+1)
 }
 mesh(p,i,roof,Copper)
 X(0,H-.119,0,w-7.22,.253,d-7.22,roofEdge)
 X(0,H-.014,0,w-7.51,.142,d-7.54,0x6a7f7a)
 X(0,h-.191,0,w+.813,.396,d+.811,ash)
 X(0,h+.015,0,w+.951,.119,d+.947,roofEdge)
 if(near){
   const n=floor((w-4)/5.25)
   for(let i=0;i<n;i++)for(const s of D){
     const x=(i-(n-1)*.5)*5.22,z=s*(d*.5-.296)
     X(x,h+.677,z,1.318,1.352,1.897,roofEdge)
     X(x,h+1.425,z,1.392,.168,2.129,roof)
     X(x,h+.765,z+s*.951,.963,.851,.107,slate)
     X(x,h+.765,z+s*1.012,.093,.901,.045,roof)
   }
 }
}
function academic(g,x,z,w,d,H,kind){
 const {near,far,X,R,group,sash,pane,arch}=g
 const school=kind<2,tower=kind>=5,modern=kind===6
 const tone=[0x985644,0x975345,0x8c4b40,0x8f5646,0x8a5245,0x8e503a,0x9d604d][kind]
 const count=school?7:tower?13:9,y=school?ground(x,120)-.14:tower?-2.17:-1.147
 const eave=H-(tower?0:2.33)
 const base=modern?3.94:school?7.54:5.81
 group(x,y,z,0,()=>{
   X(0,(eave-4.255)*.5,0,w,eave+4.255,d,tone,Brick)
   if(tower){
     X(0,H-.11,0,w+.2,.323,d+.2,stone)
     X(0,H+.041,0,w-.76,.144,d-.76,0x79807a)
     X(0,H+1.527,.063,min(w-3,w*.52),3.073,d*.56,tone,Brick)
     X(0,H+3.138,.06,min(w-3,w*.52)+.04,.198,d*.56+.17,0x907e73)
   }else copperRoof(g,w,d,H)
   X(0,base*.5-1.223,0,w+.127,base+2.446,d+.127,modern?0x866853:ash,Cut)
   if(far)return
   if(!modern){
     X(0,base+.066,0,w+.454,.278,d+.45,chalk)
     X(0,base+.362,0,w+.248,.113,d+.246,stone)
     for(let h of [base+(eave-base)*.518,eave-3.672,eave-.75]){
       X(0,h,0,w+.181,.177,d+.18,h>eave-1?chalk:ash)
       if(near)X(0,h-.144,0,w+.286,.113,d+.283,stone)
     }
     for(const sx of D)for(const sz of D)X(sx*(w*.5-.358),(eave+base)*.5,sz*(d*.5-.349),.898,eave-base,.876,stone,Cut)
   }
   const phases=[]
   for(let [x0,z0,a,u] of [[0,-d*.5,0,w],[0,d*.5,PI,w],[-w*.5,0,PI*.5,d],[w*.5,0,-PI*.5,d]]){
     const inside=abs(x+x0)<98.3&&z+z0<241
     const n=max(3,Math.round((u-2.64)/(modern?3.09:school?3.683:3.16)))
     const nBay=school&&(n%2===0)?n+1:n
     const pitch=(u-2.342)/nBay
     const rise=(eave-base-.941)/(count-2)
     phases.push(function returnWindows(){group(x0,0,z0,a,()=>{
       for(let j=0;j<nBay;j++){
         const p=j-(nBay-1)*.5,xj=p*pitch
         if(school&&a===0&&abs(p)<1.1)continue
         const doorway=p===0&&((school&&a===0)||(!school&&inside))
         for(let i=0;i<count-2;i++){
           const yc=base+.317+(i+.5)*rise
           const width=modern?1.858:school?1.516:1.343
           const detailed=inside&&!modern&&school&&i<3
           sash(xj,yc,-.001,width,rise*(modern?.625:.543),i*77+j*31+kind,detailed)
           if(near){
             if(modern)X(xj,yc-.516*rise,-.01,pitch-.13,.176,.108,0x71513e)
             else if(i===0||i===count-3||school&&i===2){
               X(xj,yc+.321*rise,-.071,width+.38,.167,.278,chalk)
               X(xj,yc+.37*rise,-.082,width+.469,.063,.294,stone)
             }
           }
         }
         if(doorway){
           X(xj,2.24,-.172,2.518,5.58,.282,oak)
           for(let s of D)pane(xj+s*.514,2.466,-.329,.921,2.171,j+s)
           if(near){
             X(xj,4.55,-.198,2.671,.417,.58,stone)
             for(let s of D)X(xj+s*1.37,2.233,-.213,.226,4.562,.483,chalk)
             for(let i=0;i<3;i++)X(xj,-.24+.142*i,-.636+i*.121,3.21,.173,1.36-i*.191,stone)
           }
         }else{
           const width=min(pitch-.87,1.966)
           const front=school&&inside
           sash(xj,front?3.841:3.474,-.114,width,front?3.616:2.397,j*13+kind,true)
           if(!front)sash(xj,.629,-.113,width,1.002,j+13)
         }
         if(near&&school&&inside){
           R(xj,5.717,-.128,xj,5.717,-.221,1.081,slate,14)
           arch(xj,5.687,-.086,1.064,1.065,.178,.326,chalk,12)
           X(xj,6.821,-.285,.367,.522,.411,stone)
           for(let s of D)X(xj+s*1.166,3.097,-.241,.178,5.198,.353,ash)
           for(let i=1;i<=3;i++)R(xj,5.64,-.243,xj+1.1*cos(i*PI/4),5.64+1.1*sin(i*PI/4),-.243,.037,steel,5)
         }
         if(near&&school)for(let i=-1;i<=1;i++)X(xj+i*pitch/3,eave-.498,-.281,.266,.283,.331,ash)
       }
     })})
   }
   if(!tower){
     for(let s of D){
       const x=s*(w*.5-3.6)
       X(x,H-.456,-.351,1.247,2.512,1.77,tone,Brick)
       X(x,H+.87,-.351,1.39,.175,1.923,stone)
       R(x,H+.88,-.36,x,H+1.289,-.36,.329,slate,9)
     }
   }
   if(near&&g.k.phases)g.k.phases(...phases)
   else for(const phase of phases)phase()
 })
}

const northHalls=[[-86.173,120.85,'PULITZER'],[86.541,120.02,'HAMILTON']]
// Class of 1885 sundial. Only the granite pedestal and metal hour
// marks survive on the path. Its lower step straddles the two modules.
function dialBlock(x,z){return (x+.114)**2+(z-120.449)**2<4.6225}
function sundial(g){
 const {X,R,L,near,far,group,lathe}=g
 if(far)return
 group(-.114,.278,120.449,0,()=>{
   const granite=0xb98a75,edge=0x76544a,cu=0x3c6255
   lathe(0,0,0,[[2.038,-.262],[2.057,.159],[2.024,.199],[1.41,.199],[1.384,.218],[1.383,.592],[1.359,.613],[.001,.613]],granite,near?64:28)
   R(0,.192,0,0,.202,0,1.466,edge,48)
   if(!near)return
   for(let i=0;i<24;i++){
     const a=tau*i/24
     group(0,0,0,a,()=>{
       const r=i%2?.092:.123
       R(0,.409,1.372,0,.409,1.399,r,edge,10)
       R(0,.409,1.392,0,.409,1.413,r*.89,cu,12)
       R(0,.409,1.412,0,.409,1.419,r*.59,0x4c7768,7)
       for(let j=0;j<5;j++){
         const t=j*1.257+i*.451
         L(.061*sin(t),.408+.061*cos(t),1.42,.017,.019,.011,0x628c77)
       }
       if(i%3===0){
         X(0,.201,1.72,.006,.003,.611,edge)
         X(0,.018,2.049,.009,.285,.026,edge)
       }
     })
   }
   for(let s of D){
     for(let i=-13;i<=13;i++){
       group(0,0,0,PI*(s+1)*.5+i*.066,()=>{
         X(0,.618,1.098,.069,.007,.298,0x85776a)
         X(0,.626,1.013,.023,.011,.082,edge)
       })
     }
   }
 })
}
function collegeBlock(x,z){
 if(dialBlock(x,z))return true
 if(z<114||z>121.1)return false
 for(const [xx,zz] of northHalls){
   const a=abs(x-xx),d=z-zz
   if(d> -1.82&&a<7.16||d> -5.62&&d< -3.61&&a<.96)return true
 }
 return false
}
function portico(g,x,z,name){
 if(g.far)return
 const {X,R,L,sash,near,sign,group,lathe}=g
 const y=ground(x,120)
 group(x,y,z,0,()=>{
   const blue=0x293c38
   X(0,9.551,-.164,13.95,21.041,.248,stone,Cut)
   X(0,6.83,-.675,14.61,.373,1.471,ash)
   X(0,20.317,-.737,14.886,1.712,1.697,chalk,Cut)
   X(0,21.382,-.822,15.18,.418,2.115,ash)
   X(0,21.874,-.889,15.49,.431,2.347,chalk)
   for(let j=-1;j<=1;j++){
     const u=j*4.063
     for(let i=0;i<3;i++)sash(u,9.091+i*4.147,-.326,2.707,3.372,j*9+i*7,true)
     X(u,3.06,-.362,2.393,4.418,.119,oak)
     for(const s of D){
       X(u+s*.558,3.487,-.439,.934,2.969,.124,slate)
       X(u+s*.562,2.915,-.52,.957,.064,.069,bronze)
       X(u+s*1.36,3.17,-.424,.268,4.67,.416,ash)
     }
     X(u,5.59,-.522,3.128,.333,.638,stone)
   }
   for(let j=-1.5;j<=1.5;j++){
     const u=j*4.063
     R(u,7.216,-.952,u,19.462,-.952,.633,chalk,near?18:8)
     if(near){
       X(u,7.289,-.939,1.618,.463,1.491,ash)
       X(u,19.153,-.939,1.677,.64,1.417,ash)
       for(let t of D)L(u+.652*t,19.081,-1.522,.234,.224,.158,pale)
     }
   }
   for(let i=0;i<6;i++)X(0,-.066+i*.126,-1.611+i*.181,14.33,.155,2.833-i*.321,ash,Cut)
   sign(name,name,0,20.424,-1.597,7.592,.712)
   if(near){
     for(let i=-16;i<=16;i++)X(.431*i,21.597,-1.831,.238,.333,.47,stone)
     for(let i of [-1,1]){
       for(let j=0;j<4;j++)X(i*4.117,.968-j*.119,-.572-j*.297,2.419,.114,.361,stone)
     }
     group(0,ground(x,z-4.643)-y,-4.647,0,()=>{
       X(0,.154,0,1.789,.308,1.727,stone)
       X(0,1.176,0,1.213,1.862,1.058,ash,Cut)
       X(0,2.162,0,1.527,.233,1.272,stone)
       X(0,2.338,0,1.113,.203,.936,blue)
       lathe(0,2.884,0,[[.348,0],[.284,.473],[.217,.617],[.267,1.051],[.222,1.173],[.089,1.258]],blue,12)
       L(0,4.278,0,.143,.202,.166,blue)
       L(.013,4.356,.028,.157,.166,.166,blue)
       L(.019,4.256,-.157,.043,.033,.07,blue)
       for(const s of D){
         R(.144*s,3.347,0,.173*s,2.529,-.095*s,.101,blue)
         L(.171*s,2.487,-.128*s-.059,.112,.063,.195,blue)
         R(.191*s,3.998,0,.331*s,3.683,-.115,.077,blue)
         R(.331*s,3.68,-.115,.233*s,3.467-s*.239,-.293,.067,blue)
         L(.221*s,3.45-s*.239,-.303,.066,.088,.068,blue)
       }
     })
   }
 })
}
function lerner(g){
 const {X,R,pane,group,far,near}=g
 const dark=0x265059,alum=0xabb5ae
 X(-85.858,6.796,220.716,63.729,21.042,42.117,brick,Brick)
 X(-85.858,17.311,219.612,63.944,.241,44.721,chalk)
 X(-83.399,17.425,219.604,56.678,.176,41.721,0x86887d)
 X(-73.844,19.282,222.048,27.863,3.921,19.939,stone,Cut)
 X(-108.33,14.898,215.947,18.819,36.944,40.201,red,Brick)
 X(-108.33,33.482,215.947,19.177,.229,40.623,stone)
 X(-102.64,6.861,212.92,7.544,20.681,34.214,brick,Brick)
 X(-83.772,8.772,197.762,29.918,17.064,2.14,dark)
 X(-61.431,8.047,214.612,14.814,18.146,37.61,ash,Cut)
 X(-54.001,7.612,218.432,.263,18.857,46.891,ash,Cut)
 X(-76.582,17.617,195.951,45.32,.436,.467,chalk)
 if(far)return
 for(let j=-3;j<=3;j++)for(let i=0;i<10;i++){
   g.sash(-108.37+j*2.314,.734+i*3.243,195.82,1.253,1.873,j+i)
 }
 group(-117.765,0,215.983,PI*.5,()=>{
   for(let j=-6;j<=6;j++)for(let i=0;i<10;i++)g.sash(j*2.943,.734+i*3.236,0,1.724,1.765,j*i)
 })
 // Glass ramp wall facing Furnald Plaza. Independent stair landings
 // behind the rods keep their depth at a grazing angle to the facade.
 for(let i=0;i<5;i++){
   const y=1.484+3.202*i
   for(let j=0;j<13;j++)pane(-97.539+2.288*j,y,196.549,2.267,3.183,j+8*i)
   X(-83.833,y-1.543,196.166,29.93,.119,.857,alum)
   const side=i%2?1:-1
   X(-83.868,y,196.111,28.312,.18,.618,0x788783,0,0,0,side*.101)
   if(near){
     X(-83.867,y+.799,196.126,28.215,.064,.503,alum,0,0,0,side*.101)
     for(let j=-11;j<=11;j++)X(-83.889+j*1.199,y+.442+side*j*.121,196.047,.028,.822,.121,alum)
   }
 }
 for(let i=0;i<=13;i++)X(-98.692+i*2.298,8.688,195.929,.125,17.562,.493,steel)
 for(let j=0;j<5;j++){
   X(-96.41+j*6.281,8.551,195.748,.159,17.183,.612,alum)
   if(near)for(let i=0;i<4;i++){
     R(-96.372+j*6.281,i*4.127,195.612,-93.48+j*6.281,i*4.127+4.06,195.727,.044,alum)
   }
 }
 for(let [x,z,a,n] of [[-61.618,195.786,0,3],[-53.848,218.495,-PI*.5,9]]){
   group(x,0,z,a,()=>{
     for(let j=0;j<n;j++){
       const p=(j-(n-1)*.5)*4.621
       X(p,8.406,-.119,3.852,9.288,.431,dark)
       for(let s of [-1,0,1])pane(p+s*1.273,8.361,-.343,1.226,9.101,67+j+s)
       for(let i=0;i<3;i++)X(p,6.319+2.011*i,-.446,3.92,.085,.167,alum)
       X(p,15.277,-.073,.927,1.828,.228,shadow)
       if(j>0)X(p-2.29,8.39,-.117,.812,9.334,.558,red,Brick)
       if(a)for(let s of D)pane(p+s*.999,1.611,-.1,1.821,2.22,2*j+s)
     }
     X(0,13.347,-.305,n*4.578,.278,.707,chalk)
   })
 }
}
function residences(g){
 const {X,R,group,near,far,arch}=g
 for(const [x,z,w,d,h] of [[-107.918,140.638,19.114,7.31,9.943],[114.705,140.158,6.391,7.93,6.237],[108.346,190.611,18.929,7.93,6.397],[86.692,240.378,62.147,6.922,10.591]]){
   X(x,(h-5.5)*.5,z,w,h+1.442,d,red,Brick)
   X(x,h-2.06,z,w+.041,.24,d+.137,ash)
   if(!far)for(let s of D)X(x+s*(w*.5-.12),1.694,z,.357,6.689,d+.164,ash,Cut)
 }
 X(86.475,3.221,237.08,16.141,10.734,8.227,ash,Cut)
 X(86.462,8.723,237.081,16.527,.376,8.483,chalk)
 if(!far){
   for(let j=-2;j<=2;j++){
     const x=86.473+j*2.975,t=abs(j)===2?stone:iron
     X(x,1.72,232.829,2.34,5.576,.364,t)
     R(x,4.486,232.861,x,4.486,232.573,1.198,t,17)
     arch(x,4.474,232.797,1.189,1.192,.237,.448,chalk)
     if(abs(j)!==2)g.pane(x,2.011,232.625,2.158,4.853,x)
   }
   if(near)for(let j=-18;j<=18;j++)X(86.48+j*.432,8.288,232.78,.138,.799,.224,stone)
 }
}

function build(k,b,lod=0){
 const g=tools(k,b,lod)
 k.group(b.x,Y-terrain.base,b.z,b.ry,()=>k.group(0,0,-MIDDLE,0,()=>{
   const inButler=fn=>Object.defineProperty(()=>k.group(0,0,FRONT,ANGLE,()=>fn(g)),'name',{value:fn.name})
   const parts=[
     function surfaceCourt(){lawn(g)},function borders(){planting(g)},function lampsAndFence(){fittings(g);sundial(g)},
     inButler(libraryMass),inButler(buttress),inButler(northLight),inButler(portal),
     function journalism(){academic(g,-86.18,128.915,62.677,16.119,32.9,0)},
     function hamilton(){academic(g,86.537,128.155,62.688,16.277,32.1,1)},
     function stoops(){for(const row of northHalls)portico(g,...row)},
     function furnald(){academic(g,-107.82,165.517,19.358,42.455,33.6,2)},
     function hartley(){academic(g,108.36,165.408,18.994,42.497,31.4,3)},
     function wallach(){academic(g,108.34,215.726,18.973,42.338,32.6,4)},
     function johnJay(){academic(g,86.67,252.301,62.135,16.793,48.6,5)},
     function carman(){academic(g,-86.147,250.981,63.015,18.414,44.1,6)},
     function studentCentre(){lerner(g)},function residenceLinks(){residences(g)}
   ]
   if(!lod&&window.ColumbiaReading)parts.push(inButler(window.ColumbiaReading.build))
   if(k.phases)k.phases(...parts)
   else for(const part of parts)part()
 }))
}
function prepareView(group,eye,o){window.ColumbiaReading?.prepare?.(group,eye,o)}
Object.assign(site,{
  label:'Columbia University · Butler Library',lon:-73.96292371103502,lat:40.806741354254754,
  north:29,absoluteY:false,w:241,depth:154,h:51,ignoreBins:['1082165'],nearRange:182,midRange:531,
  phased:true,phaseMid:true,init,build,walk,block,prepareView
})
const routes=[]
function route(points,spacing,pace,lane=.32,hint=100){
 routes.push({points:points.map(([x,z])=>local(x,z)),spacing,pace,lane,hint})
}
for(const s of D){
 route([[s*6.76,121.02],[s*6.29,129.44],[s*6.28,155.44],[s*6.61,181.47],[s*6.28,201.42],[s*3.56,204.01]],13.44,1.221)
 route([[s*47.61,121.18],[s*47.67,146.61],[s*47.35,186.9],[s*47.46,204.08],[s*47.81,230.53],[s*46.09,256.4]],22.543,1.454)
 route([[s*46.22,204.36],[s*24.93,204.34],[s*7.48,204.29],[s*2.337,204.37]],15.447,1.169,.242)
 const P=(x,z)=>campus(s*x,z)
 route([P(3.61,6.98),P(3.61,11.361),P(.379,12.071),P(.379,16.094),P(2.42,16.103),
   P(14.047,16.113),P(15.834,16.133),P(15.871,20.023)],14.486,.929,.131,2.555)
}
route([[-46.83,121.63],[-21.21,121.49],[-8.45,121.97],[-3.62,123.127],[.4,123.73],[4.112,123.214],[8.612,121.91],[25.4,121.83],[46.77,121.471]],18.281,1.352,.214)
route([campus(0,-5.521),campus(.052,-1.419),campus(.035,2.916),campus(-1.06,4.792)],7.826,1.12,.139,2.555)
route([campus(-24.588,8.749),campus(-4.713,8.905),campus(4.011,8.884),campus(24.462,8.769)],15.146,.784,.104,8.315)
route([campus(-12.341,20.396),campus(.491,20.468),campus(.522,16.634),campus(.449,10.369)],12.69,.904,.154,8.315)
window.ColumbiaSouth={routes,ground,plan,campus,local,terrain,STAIR,LAWN,Y,MIDDLE,collegeBlock,tools,copperRoof,clipHedge}
})()
