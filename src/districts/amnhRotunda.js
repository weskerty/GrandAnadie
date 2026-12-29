'use strict'
// Theodore Roosevelt Rotunda, Central Park West. All coordinates measured
// from the middle of the floor with +X north and +Z facing the outer steps.
// Architecture and original painted studies use research/amnh.md.
;(()=>{
const {PI,sin,cos,abs,hypot,atan2,sqrt,min,max,floor,ceil,round}=Math
const half=PI*.5,tau=2*PI,D=[-1,1],mix=(a,b,t)=>a+(b-a)*t
const LIME=1,PANEL=2,VERONA=3,BOTTICINO=4,SCULPT=5,GOLD=6,BRONZE=7,LUNETTE=8,
 ENTRY=9,ROCK=10,SAND=11,BULB=12,DARK=13,COFFER=14,PILLOW=15
const white=0xf5f1e9,stone=0xe1d6c7,cream=0xe2ccb1,grey=0xb6aa98,brown=0x85756b,
  iron=0x20211f,brass=0xb8975b,copper=0x815c35,marble=0xb1735b,green=0x31564b,
  mahogany=0x342521,onyx=0x544235,black=0x141515,earth=0xb5a288
const A=18.29,B=10.21,H=20.20
const frameUniform='uniform mat4 rrLocal; varying vec3 rrP; varying vec3 rrN; varying vec2 rrT;\n'
const commons=`
  uniform sampler2D rrShadow;
  float rrHash(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1927,.1631,.1471));
     a+=dot(a,a.yxz+24.347);
     return fract((a.x+a.y)*a.z);
  }
  float rrNoise(vec2 x){
     vec2 h=floor(x),a=fract(x);a=a*a*(3.-2.*a);
     return mix(mix(rrHash(h),rrHash(h+vec2(1.,0.)),a.x),
                mix(rrHash(h+vec2(.0,1.)),rrHash(h+vec2(1.)),a.x),a.y);
  }
  float rrCut(float x,float scale){return 1.-smoothstep(.0,scale,abs(x));}
  float rrSeam(float x,float width){
     float d=clamp(.653*fwidth(x),.0002,.077);
     return (1.-smoothstep(width-d,width+d,abs(fract(x+.5)-.5)))*(1.-smoothstep(.3,.74,fwidth(x)));
  }
  float rrArc(vec2 p,float blur){
     float e=max(max(20.497-p.y,abs(p.x)-7.964),length(vec2(p.x,p.y-18.324))-10.64);
     return 1.-smoothstep(-blur,blur,e);
  }
  vec3 rrGridMaterial(vec2 a,float scale){
     vec2 t=a/scale;
     vec2 p=abs(fract(t)-.5);
     float outline=max(rrSeam(t.x,.018),rrSeam(t.y,.018));
     float r=length(p);
     float ring=1.-smoothstep(.015,.026+fwidth(r),abs(r-.359));
     float cross=1.-smoothstep(.01,.027+length(fwidth(p)),abs(p.y-p.x));
     float inner=1.-smoothstep(.094,.127,r);
     float shade=.931*outline+.81*ring+.726*cross+.918*inner;
     vec3 c=mix(vec3(2.82,3.67,4.437),vec3(5.71,4.654,3.265),.18+.117*rrHash(floor(t)));
     float blur=smoothstep(.071,.434,length(fwidth(t)));
     return mix(c*max(.049,1.-shade),c*.702,blur);
  }
  float rrShadowAO(vec3 p){
     vec2 a=vec2(.5+p.x/36.8,1.-.5*(p.z+10.32)/20.64);
     return .284+.716*sqrt(texture2D(rrShadow,a).r);
  }
  float rrSunBeam(vec3 p){
     vec2 t=vec2(p.z+(p.x+18.24)*.102,p.y+(p.x+18.24)*1.313);
     float sun=rrArc(t,.464);
     float v=abs(abs(t.x)-2.773);
     sun*=.22+.78*smoothstep(.151,.505,v);
     sun*=.58+.42*smoothstep(.08,.29,abs(t.y-23.196));
     return sun;
  }
  float rrIsland(vec2 v){
     vec2 a=pow(abs((v-vec2(5.56,.24))/vec2(4.34,3.58)),vec2(4.));
     vec2 b=pow(abs((v+vec2(4.45,.21))/vec2(3.23,3.06)),vec2(4.));
     return min(a.x+a.y,b.x+b.y);
  }
  // A strip of sunlight viewed through dust is strongest looking up
  // through the upper, south lunette. Integrate the intersection at the
  // middle and end of the camera segment, with the window bars in shadow.
  vec3 rrAir(vec3 p,vec3 ray,vec3 color){
     float distanceToEye=length(ray);
     vec3 sun=normalize(vec3(-1.,1.313,.102));
     float facing=max(.0,-dot(sun,normalize(ray)));
     float halo=smoothstep(.114,.991,facing);
     float flare=pow(facing,19.);
     float fog=(1.-exp(-.052*distanceToEye))*(.018+.063*halo+.172*flare);
     float shafts=.517*rrSunBeam(p+.441*ray)+.483*rrSunBeam(p+.113*ray);
     float height=smoothstep(1.2,18.,p.y);
     return color*(1.-fog)+vec3(.804,.871,.986)*fog*(.327+.941*shafts+.071*height);
  }
  vec3 rrChamber(vec3 p,vec3 n,vec3 view,vec3 c,float mat,float ao){
     vec3 eye=normalize(view),ref=reflect(-eye,n);
     float angle=max(.0,dot(n,eye));
     float fres=pow(max(.0,1.-angle),3.);
     float width=18.29-abs(p.x),depth=10.21-abs(p.z);
     vec2 uv=abs(n.y)>.642?p.xz:vec2(abs(n.x)>.707?p.z:p.x,p.y);
     vec2 pixel=fwidth(uv);
     float detail=1.-smoothstep(.007,.075,length(pixel));
     float dust=(rrHash(floor(uv*347.))-.48)*detail;
     float drift=rrNoise(uv*1.75)-.5;
     float nearEdge=1.-smoothstep(.01,1.541,min(width,depth));
     float sky=rrSunBeam(p);
     float bounce=smoothstep(.12,11.,p.y);
     vec3 side=mix(vec3(.141,.127,.12),vec3(.226,.195,.174),bounce);
     vec3 grateN=normalize(vec3(18.,24.087,0.)-p);
     vec3 grateS=normalize(vec3(-18.,24.087,0.)-p);
     vec3 gate=normalize(vec3(0.,9.204,10.482)-p);
     float maskE=1.-smoothstep(5.,15.,abs(p.x));
     float inner=maskE*(1.-smoothstep(-9.,9.,-p.z));
     float key=max(.0,dot(n,normalize(vec3(-1.,1.313,.102))));
     float high=.112*max(.0,dot(n,grateN))+.211*max(.0,dot(n,grateS));
     vec3 amber=vec3(1.,.584,.229),cool=vec3(.829,.932,1.086);
     vec3 light=side+cool*(high+(.112+.259*inner)*max(.0,dot(n,gate))+.202*inner);
     light+=vec3(1.11,1.071,1.029)*sky*(.136+key*2.156);
     vec2 torch=abs(p.xz)-vec2(15.041,9.179);
     float carpet=length(torch);
     float height=max(0.,p.y-2.519);
     float up=1.-smoothstep(.24,5.38,height);
     float wall=rrCut(carpet,1.301+.271*height)*up*smoothstep(2.399,2.851,p.y);
     float shell=width<2.13?abs(p.z):abs(p.x);
     float inset=rrCut(shell-5.317,1.326)*nearEdge*rrCut(p.y-3.56,4.141);
     light+=amber*(1.497*wall+.721*inset);
     float foot=min(p.y+max(.0,n.y),min(width+abs(n.x),depth+abs(n.z)));
     float contact=.485+.515*smoothstep(.06,1.237,foot);
     vec2 piers=abs(p.xz)-vec2(2.82,8.642);
     vec2 ends=abs(p.xz)-vec2(16.865,2.82);
     float col=min(length(piers),length(ends));
     if(p.y<15.16&&col>1.046)contact*=.57+.43*smoothstep(1.046,2.361,col);
     if(p.y>12.16&&p.y<15.16)contact*=.714+.286*smoothstep(.0,1.782,15.17-p.y);
     vec3 gleam=vec3(.0);
     float luster=.016;
     float emission=.0;
     vec3 radiance=vec3(.0);
     if(mat<1.5){
       vec2 t=uv/vec2(2.131,.916);
       t.x+=floor(t.y)*.5;
       float join=max(rrSeam(t.x,.0021),rrSeam(t.y,.0039));
       c*=.985+.089*dust+.081*drift+.071*(rrHash(floor(t))-.5)-.341*join;
     }else if(mat<4.5){
       bool shaft=mat>2.5&&mat<3.5;
       if(shaft){
          uv=vec2(p.x+p.z,p.y);
          uv.x+=.28*p.y;
          c*=vec3(.919,.701,.667)*(.59+.48*smoothstep(.0,12.,p.y));
          contact*=.49+.51*smoothstep(.0,.969,min(abs(p.y-1.033),abs(p.y-13.185)));
       }
       vec2 v=uv*vec2(1.71,1.33);
       float m=rrNoise(v*1.886),b=rrNoise(uv*12.),f=rrNoise(uv*37.11);
       float h=rrNoise(vec2(v.x+.292*v.y,v.y*.72)+1.68*m+.19*b+.073*f);
       float streak=rrCut(h-.583,.012+.036*detail);
       float spot=smoothstep(.642,.863,b*.292+.707*f);
       float vein=rrCut(h-.316,.016)*detail;
       c*=.722+.481*h+.091*f+.078*dust-.203*vein;
       c+=vec3(.122,.109,.081)*streak*(.346+.66*m)+vec3(.114,.122,.104)*spot*detail;
       if(mat<2.5)c*=1.-.25*max(rrSeam(uv.x/1.941,.004),rrSeam(uv.y/1.348,.004));
       float shine=max(max(pow(max(.0,dot(ref,grateS)),28.),pow(max(.0,dot(ref,grateN)),17.)),pow(max(.0,dot(ref,gate)),63.));
       float ridge=pow(max(.0,dot(normalize(ref.xz),normalize(gate.xz))),67.);
       gleam=cool*(.221*shine+.091*ridge+.041*fres);
       luster=.047;
     }else if(mat<5.5){
       c*=.769+.276*max(.0,n.y)+.126*dust+.081*drift;
       contact*=.696+.303*abs(n.y);
     }else if(mat<7.5){
       float sunlit=pow(max(.0,dot(ref,grateS)),22.)+pow(max(.0,dot(ref,gate)),31.);
       gleam=mix(vec3(.564,.351,.192),cool,.604)*(.064*fres+.23*sunlit);
       c*=.741+.536*abs(ref.y)+.137*drift+.126*dust;
     }else if(mat<8.5){
       vec2 s=vec2(p.z,p.y);
       float open=rrArc(s,.017);
       vec3 window=rrGridMaterial(s,.832);
       radiance=mix(light*c*contact,window*(.659+.308*step(p.x,.0)),open);
       emission=1.;
     }else if(mat<9.5){
       vec2 s=vec2(p.x,p.y);
       float open=1.-smoothstep(.01,.051,max(length(vec2(p.x,max(.0,p.y-11.719)))-6.767,4.28-p.y));
       vec3 window=rrGridMaterial(s,.634);
       radiance=mix(vec3(.023,.021,.019),window*.482,open);
       emission=1.;
     }else if(mat<11.5){
       vec2 q=uv*.921;
       float fleck=rrNoise(q*26.571),chips=rrNoise(q*9.73+fleck);
       float bank=rrNoise(q*2.211+chips);
       float pit=1.-smoothstep(.029,.088,abs(chips+.04*fleck-.377));
       float surface=.631+.318*bank+.319*chips+.326*dust-.179*pit;
       if(mat<10.5)surface*=.44+.56*smoothstep(.045,.457,p.y);
       c*=surface*(.785+.345*fleck);
       contact*=rrShadowAO(p);
       light+=vec3(.111,.128,.146)*max(.0,n.y);
     }else if(mat<12.5){
       radiance=c;
       emission=1.;
     }else if(mat<13.5){
       light*=.611+.534*abs(n.y);
       luster=.008;
     }else if(mat<14.5){
       float crown=1.-smoothstep(19.94,26.792,p.y);
       float innerVault=1.-smoothstep(14.47,20.39,abs(p.x));
       vec3 ambient=mix(vec3(.622,.606,.548),vec3(1.046,.74,.456),crown);
       ambient+=cool*(.538-.456*innerVault);
       light=ambient*(.61+.446*max(.0,-n.y));
       contact=.892+.108*rrNoise(uv*12.21);
       c*=1.+.071*drift+.084*dust;
     }else if(mat<15.5){
       c*=.902+.17*drift+.22*dust;
     }else{
       // Paint and antique inscriptions lie just behind the columns.
       c*=1.058+.096*dust+.09*drift;
       float falloff=rrCut(p.y-9.73,6.015);
       light+=vec3(.393,.228,.114)*falloff*(.81+.19*cos(1.823*uv.x));
     }
     vec3 q=mix(light*c*contact+gleam+cool*luster*fres,radiance,emission);
     return max(vec3(.0),q*ao);
  }
`


const polish=`
  vec3 rrReflected(vec3 p,vec3 ray){
     vec2 limit=mix(vec2(-18.219,-10.181),vec2(18.219,10.181),step(vec2(.0),ray.xz));
     vec2 d=(limit-p.xz)/mix(min(ray.xz,vec2(-.0001)),max(ray.xz,vec2(.0001)),step(vec2(.0),ray.xz));
     float t=min(d.x,d.y);
     vec3 q=p+ray*t;
     bool end=d.x<d.y;
     float w=end?abs(q.z):abs(q.x);
     float blur=.18+.039*t;
     vec3 wall=vec3(.286,.243,.19);
     float canvas=1.-smoothstep(6.714-blur,6.714+blur,w);
     canvas*=1.-smoothstep(12.783-blur,12.783+blur,q.y);
     float pier=rrCut(w-2.82,.87+.34*blur);
     float doors=1.-smoothstep(2.667-blur,2.667+blur,w);
     doors*=1.-smoothstep(7.36-blur,7.36+blur,q.y);
     float base=1.-smoothstep(.36,1.147,q.y);
     vec3 pigment=mix(vec3(.086,.036,.016),vec3(.489,.157,.046),smoothstep(.53,10.36,q.y));
     pigment=mix(pigment,vec3(.021,.019,.019),doors);
     wall=mix(wall,pigment,canvas);
     wall=mix(wall,vec3(.234,.083,.048),pier);
     float gap=max(length(vec2(q.x,max(.0,q.y-11.619)))-6.794,4.361-q.y);
     float pane=end?rrArc(q.zy,blur):step(.0,q.z)*(1.-smoothstep(-blur,blur,gap));
     float baseDoor=step(.0,q.z)*(1.-smoothstep(1.22-blur,1.22+blur,min(abs(q.x),abs(abs(q.x)-4.41))));
     if(!end)pane=max(pane,.663*baseDoor);
     wall=mix(wall,vec3(1.64,1.871,2.253),pane);
     wall=mix(wall,vec3(.057,.046,.035),.58*base);
     float plinth=rrIsland(p.xz+ray.xz*.483/max(.014,ray.y));
     wall=mix(vec3(.057,.045,.036),wall,smoothstep(.702,1.26,plinth));
     float hit=-p.z/(ray.z+.00001);
     vec3 ghost=p+ray*hit;
     if(hit>.029&&hit<t&&abs(ghost.x)<16.32&&ghost.y<16.761){
       vec2 r=vec2(.5+ghost.x/32.64,ghost.y/33.522);
       float fossil=texture2D(rrShadow,r,.763).b;
       wall*=.2+.8*fossil;
     }
     return wall;
  }
  vec3 rrPolish(vec3 p,vec3 n,vec3 view){
     vec2 u=p.xz;
     vec2 at=u*vec2(1./3.087,1./3.012);
     vec2 c=floor(at+.5);
     float b=max(abs(at-c).x,abs(at-c).y);
     float base=rrHash(c);
     vec2 tile=fract(at+.5);
     float vein=rrNoise(u*.847+.46*rrNoise(u*2.936)+.11*rrNoise(u*8.21));
     float grit=(rrHash(floor(u*244.))-.5)*(1.-smoothstep(.001,.044,length(fwidth(u))));
     vec3 field=vec3(.584,.506,.432)*(.829+.224*vein+.138*base+.177*grit);
     field+=vec3(.163,.127,.098)*rrCut(vein-.331,.031);
     vec3 trim=mix(vec3(.103,.071,.046),vec3(.272,.187,.149),vein);
     float lines=1.-smoothstep(.009,.014,abs(b-.408));
     lines=max(lines,1.-smoothstep(.018,.026,abs(b-.47)));
     field=mix(field,trim,lines*.903);
     float wear=.125*max(rrSeam(at.x*3.,.003),rrSeam(at.y*3.,.003));
     field*=1.-wear;
     float island=rrIsland(p.xz);
     float clear=smoothstep(.843,1.652,island);
     float under=.403+.597*clear;
     float wall=min(18.29-abs(p.x),10.21-abs(p.z));
     float corner=min(length(abs(p.xz)-vec2(2.82,8.642)),length(abs(p.xz)-vec2(16.865,2.82)));
     float edge=.238+.762*smoothstep(.01,1.812,min(wall,corner-.746));
     vec2 shadow=texture2D(rrShadow,vec2(.5+p.x/36.8,1.-.5*(p.z+10.32)/20.64)).rg;
     float beam=rrSunBeam(p)*(.084+.916*shadow.y);
     float doors=rrCut(p.x-.362,9.891)*smoothstep(-8.,9.786,p.z);
     vec3 light=vec3(.291,.255,.206)+vec3(1.571,1.744,1.976)*beam+vec3(.447,.454,.472)*doors;
     float angle=max(.001,dot(n,normalize(view)));
     vec3 r=reflect(-normalize(view),n);
     r.xz+=.016*(vein-.5)+.0062*grit;
     vec3 reflection=rrReflected(p,r);
     float spec=.079+.496*pow(max(.0,1.-angle),3.);
     vec3 value=mix(field*light,reflection,spec);
     return value*under*edge*(.376+.624*sqrt(shadow.x));
  }
`
const fossil=`
  float rrMineral(vec3 a){
     return .477*rrNoise(a.xy+a.z*.468)+.523*rrNoise(a.xz-a.y*.714);
  }
  vec3 rrCast(vec3 p,vec3 n,vec3 view,vec3 c){
     vec3 v=normalize(view);
     float angle=max(.0,dot(v,n));
     float weathering=rrMineral(p*4.829);
     float chip=rrMineral(p*22.711);
     float pores=rrMineral(p*66.429);
     float vein=rrCut(chip+.036*pores-.596,.037);
     float pit=1.-smoothstep(.114,.283,pores*.67+chip*.33);
     float scale=1.-smoothstep(1.87,9.413,length(view));
     vec3 a=normalize(vec3(-18.27,24.57,.96)-p);
     vec3 b=normalize(vec3(18.27,25.159,-.312)-p);
     vec3 d=normalize(vec3(.418,10.,10.21)-p);
     vec3 sun=normalize(vec3(-1.,1.313,.102));
     float side=rrSunBeam(p);
     vec3 ivory=vec3(.934,.982,1.113);
     vec3 bronze=vec3(.536,.383,.248);
     float hi=max(.0,dot(n,sun));
     float front=max(.0,dot(n,d));
     vec3 lamp=vec3(.213,.219,.224)+ivory*(.313*front+.376*max(.0,dot(n,b))+.284*max(.0,dot(n,a)));
     lamp+=side*ivory*(.312+2.993*hi);
     lamp+=bronze*max(.0,-n.y)*.309;
     vec3 r=reflect(-v,n);
     float gloss=pow(max(.0,dot(r,sun)),25.)*side*.919;
     gloss+=.376*pow(max(.0,dot(r,a)),32.)+.148*pow(max(.0,dot(r,b)),31.);
     gloss+=.179*pow(max(.0,dot(r,d)),19.);
     float edge=pow(max(.0,1.-angle),3.7)*(.177+.485*side);
     float patina=.236+weathering*.81+chip*.573+scale*(.47*(pores-.46)-.246*pit-.17*vein);
     float ochre=smoothstep(.37,.71,.54*weathering+.46*chip);
     vec3 tint=mix(vec3(.763,.692,.667),vec3(.934,1.051,1.237),ochre);
     float contact=.39+.61*smoothstep(.389,.754,p.y);
     return contact*(c*lamp*patina*tint+ivory*(gloss+edge)*(.092+.27*chip+.189*pores));
  }
`
const cached=new WeakMap()
function coat(k,id,local,shadow,map){
 const {T}=k
 const m=new T.MeshBasicMaterial({map:map||null,side:T.DoubleSide,vertexColors:id==='room'||id==='cast',fog:false})
 m.userData.rotunda=id;m.userData.noShadow=true;m.userData.localOrigin=true
 m.name='Rotunda · '+id;m.customProgramCacheKey=()=>'AMNH R3 · '+id
 if(id==='art')m.alphaTest=.25
 m.onBeforeCompile=s=>{
   s.uniforms.rrLocal={value:local};s.uniforms.rrShadow={value:shadow}
   s.vertexShader=frameUniform+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     rrP=(rrLocal*modelMatrix*vec4(position,1.)).xyz;
     rrN=normalize(mat3(rrLocal*modelMatrix)*normal);
     rrT=uv;
   `)
   const shade=id==='cast'?'rrCast(p,n,v,diffuseColor.rgb)':id==='floor'?'rrPolish(p,n,v)':
     'rrChamber(p,n,v,diffuseColor.rgb,'+(id==='art'?'16.,1.':'rrT.x,rrT.y')+')'
   s.fragmentShader=frameUniform+commons+(id==='floor'?polish:id==='cast'?fossil:'')+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=rrP,v=(rrLocal*vec4(cameraPosition,1.)).xyz-p;
      vec3 n=normalize(rrN)*(gl_FrontFacing?1.:-1.);
      diffuseColor.rgb=rrAir(p,v,${shade});
   `)
 }
 return m
}
// Project the casts into a small shared three-channel image. R holds
// soft contact at the feet. G holds direct shadows, B the frontal
// silhouette sampled by the floor reflection. Rasterizing into bytes
// avoids thousands of multiply-blended Canvas2D stroke operations.
function tracker(k){
 const {T}=k,w=1024,h=768
 const data=new Uint8Array(w*h*4).fill(255)
 const map=new T.DataTexture(data,w,h)
 map.anisotropy=4;map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.colorSpace=T.NoColorSpace
 const rows=[]
 const cast=(points,widths)=>{
    if(widths[0]<.019)return
    const pts=points.map(p=>[-p.x,p.y,-p.z])
    for(let i=1;i<pts.length;i++)rows.push([pts[i-1],pts[i],widths[i-1],widths[i]])
 }
 const project=(x,y,z,c)=>{
   if(c===2)return [w*(.5+x/32.64),h*y/33.522]
   if(c===1){x-=y/1.313;z-=.102*y/1.313}
   return [w*(.5+x/36.8),h*(.75-.5*z/20.64)]
 }
 function stamp(row,mode){
    const [p,q,ra,rb]=row,H=(p[1]+q[1])*.5
    if(!mode&&H>4.79)return
    const [x,y]=project(...p,mode),[u,v]=project(...q,mode)
    const blur=mode===2?1.16:mode===1?1.3+.37*H:2.692+H*2.943
    const power=mode===2?.92:mode===1?.745:.641*Math.exp(-.985*(H-.58))
    const scale=mode===2?29.468:23.238
    const R=scale*max(ra,rb)+blur+.78,ramp=1/blur
    const dx=u-x,dy=v-y,den=1/(dx*dx+dy*dy+.00001)
    const i0=max(0,floor(min(x,u)-R)),i1=min(w-1,ceil(max(x,u)+R))
    const j0=max(mode===2?0:h>>1,floor(min(y,v)-R)),j1=min(mode===2?(h>>1)-1:h-1,ceil(max(y,v)+R))
    for(let j=j0;j<=j1;j++){
       const b=j+.5-y
       for(let i=i0;i<=i1;i++){
          const a=i+.5-x,t=min(1,max(0,(a*dx+b*dy)*den))
          const ex=a-dx*t,ey=b-dy*t
          const d=sqrt(ex*ex+ey*ey)-scale*(ra+(rb-ra)*t)
          if(d>=blur)continue
          const f=min(1,1-d*ramp),alpha=power*f*f*(3-2*f)
          const id=(j*w+i)*4+mode
          const target=255*(1-alpha)
          data[id]=max(6,min(target,data[id]*(1-alpha*(mode===0?.25:.29))))
       }
    }
 }
 function done(){
    const jobs=[]
    for(let i=0;i<rows.length;i+=420){
       jobs.push(function projectedShadows(){
          for(let j=i;j<min(rows.length,i+420);j++)for(let c=0;c<3;c++)stamp(rows[j],c)
       })
    }
    k.phases(...jobs,function shadowTexture(){map.needsUpdate=true})
 }
 return {map,cast,done}
}
const vaults=[]
function barrel(g,eco,section,mat){
 const {X,T,k}=g
 const nx=16,nz=14,w=A*2/nx
 // Each bay repeats the same cylindrical section. A single strip stores
 // the bevel normals, pigments and corner panels for all sixteen bays.
 let strip=vaults[+eco]
 if(!strip){
   const profiles=eco?[[1,0],[.899,.076],[.46,.159]]:[[1,0],[.935,.096],[.853,.061],[.778,.172],[.702,.14],[.339,.181]]
   const paint=[0xf4e4ce,0xb4a493,0xe7d3b3,0xb7ab9e,0xe6d4bc,0xe4d7bf,0xba9e7f].map(x=>new T.Color(x))
   const points=[],index=[],uv=[],color=[]
   function polygon(t,...v){
      const q=points.length/3,c=paint[t]
      for(let a of v){
         points.push(...a);uv.push(COFFER,t===6?.814:1);color.push(c.r,c.g,c.b)
      }
      index.push(q,q+1,q+2)
      if(v.length===4)index.push(q,q+2,q+3)
   }
   for(let j=0;j<nz;j++){
      const P=(a,b,h)=>{
         const t=(j+.5+b*.5)*PI/nz,r=B-.231+h
         return [a*w*.5,H+r*sin(t),r*cos(t)]
      }
      const center=P(0,0,.186)
      const rings=profiles.map(([r,h])=>Array.from({length:8},(_,n)=>
         P(r*cos(PI*(n+.5)/4)/.92387953,r*sin(PI*(n+.5)/4)/.92387953,h)))
      for(let n=0;n<8;n++){
         const N=(n+1)%8
         for(let i=1;i<rings.length;i++){
           const t=eco?[0,1,3][i]:i
           polygon(t,rings[i-1][n],rings[i-1][N],rings[i][N],rings[i][n])
         }
         polygon(6,rings.at(-1)[n],rings.at(-1)[N],center)
         if(n%2===0){
            const m=PI*(n+1)/4
            polygon(0,rings[0][n],P(Math.sign(cos(m)),Math.sign(sin(m)),0),rings[0][N])
         }
      }
   }
   strip=vaults[+eco]=new T.BufferGeometry()
   strip.setAttribute('position',new T.Float32BufferAttribute(points,3))
   strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   strip.setAttribute('color',new T.Float32BufferAttribute(color,3))
   strip.setIndex(index);strip.computeVertexNormals()
 }
 const pose=new T.Matrix4()
 for(let i=section*4;i<(section+1)*4;i++)k.add(strip,mat,pose.makeTranslation(-A+(i+.5)*w,0,0))
 if(section!==3)return
 for(let side of D){
   X(0,19.992,side*9.839,36.412,.297,.636,cream,LIME)
   X(0,20.117,side*9.351,36.376,.109,.288,0xffecc6,BULB,1.457)
 }
}
function column(g,x,z,eco){
 const {X,R,L,face,group,lathe}=g
 group(x,0,z,0,()=>{
   const levels=eco?20:32
   const shaft=[[.856,.993],[.838,1.131],[.816,1.267],[.811,2.328],[.812,4.566],[.801,6.571],[.763,9.854],[.727,12.74],[.737,13.112],[.781,13.173]]
   lathe(0,0,0,shaft,marble,VERONA,levels)
   const ring=[[.866,.339],[.969,.377],[.998,.421],[1.012,.483],[.997,.543],[.945,.593],[.886,.631],
    [.868,.677],[.912,.72],[.878,.778],[.864,.795],[.907,.838],[.924,.883],[.919,.974],[.856,1.013]]
   lathe(0,0,0,ring,cream,BOTTICINO,levels)
   X(0,.163,0,2.163,.319,2.163,stone,BOTTICINO)
   X(0,.309,0,2.104,.093,2.104,cream,BOTTICINO)
   R(0,.644,0,0,.701,0,.868,grey,BOTTICINO,levels,.794)
   lathe(0,0,0,[[.786,13.093],[.825,13.153],[.826,13.208],[.777,13.265],[.74,13.323],[.761,13.679],
       [.872,14.098],[1.088,14.335],[1.148,14.478]],0xb4a392,SCULPT,levels)
   X(0,14.478,0,2.347,.149,2.346,stone,BOTTICINO)
   X(0,14.603,0,2.516,.109,2.516,cream,BOTTICINO)
   const count=eco?9:13
   for(let s of [0,1])for(let j=0;j<count;j++){
      const a=(j+.5*s)*tau/count,y=13.23+.311*s,r=.749+.069*s
      const leaf=(u,v,h,b)=>[sin(a+u)*(r+h),y+v,cos(a+u)*(r+h)]
      const line=[[-.019,.032,.024],[.196,.043,.101],[.419,.041,.161],[.559,.099,.093],[.562,.267,.076],[.493,.303,.013]]
      for(let i=1;i<line.length;i++){
        const [d,h,w]=line[i-1],[D,H,W]=line[i]
        for(let t of [-1,1])face(leaf(0,d,h+.082),leaf(t*w,d,h),leaf(t*W,D,H),leaf(0,D,H+.082),i===5?0xb8a58b:0xdfceb5,SCULPT,t>0?.818:1)
      }
   }
   for(let a=0;a<4;a++){
     group(0,0,0,a*half,()=>{
        for(let s of D){
           L(s*.931,14.264,.993,.191,.203,.166,cream,SCULPT)
           R(s*.931,14.25,.93,s*.931,14.25,1.183,.135,grey,SCULPT,9)
           R(s*.931,14.25,1.173,s*.931,14.25,1.206,.063,cream,SCULPT,7)
        }
        L(0,14.398,1.127,.155,.139,.092,cream,SCULPT)
     })
   }
 })
}
function archivolt(g,eco){
 const {X,arc}=g
 X(0,25.14,.056,20.419,10.313,.137,stone,LIME)
 X(0,24.576,.171,16.62,9.124,.113,stone,LUNETTE)
 for(let t of D){
    X(t*2.772,24.65,.303,.413,9.017,.363,cream,LIME)
    X(t*2.772,24.6,.463,.47,9.004,.071,stone,PANEL)
    X(t*8.116,22.903,.239,.423,5.57,.406,cream,LIME)
    X(t*5.424,20.606,.414,5.062,.153,.393,brown,BOTTICINO)
    for(let j=0;j<2;j++)X(t*(5.325+j*1.431),23.074,.261,.061,4.984,.113,copper,BRONZE)
 }
 X(0,20.366,.396,16.477,.308,.596,grey,LIME)
 X(0,21.703,.258,15.911,.096,.081,brown,BRONZE)
 for(let [r,y,w,d,mat] of [[9.679,20.137,.361,.724,cream],[9.481,20.182,.171,.541,brown],[10.639,18.324,.142,.361,grey]])
    arc(0,y,.175,r,r,w,d,mat,LIME,eco?22:38,r>10?.592:0,r>10?PI-.592:PI)
}
function inscription(g,east,s){
 const {X}=g,x=s*12.75
 X(x,8.071,.046,7.328,9.039,.131,stone,LIME,1.063)
 for(let d of D){
   X(x,8.079+d*4.148,.157,7.217,.086,.107,grey,BOTTICINO)
   X(x+d*3.489,8.078,.153,.073,8.388,.111,cream,BOTTICINO)
   X(x+d*3.369,8.095,.145,.039,8.117,.083,grey,BOTTICINO)
   X(x,8.095+d*4.036,.145,6.782,.046,.087,cream,BOTTICINO)
 }
 const idx=east?(s>0?0:1):(s>0?2:3)
 g.panel(idx+3,x,8.01,.129,6.49,7.798)
}
function frieze(g,w,end,eco){
 const {X}=g
 const L=end?w-.78:w-.204
 for(let [y,h,d,c,t] of [[14.805,.301,1.54,cream,SCULPT],[15.101,.274,1.689,stone,LIME],[15.346,.214,1.646,grey,BOTTICINO],
  [15.57,.198,1.762,cream,LIME],[15.769,.188,1.963,white,BOTTICINO],[15.899,.057,1.81,brown,BRONZE],
  [16.727,1.596,.978,stone,LIME],[17.617,.18,1.329,cream,BOTTICINO],[17.787,.139,1.38,brown,SCULPT],
  [18.208,.706,1.465,stone,LIME],[18.734,.317,1.614,grey,BOTTICINO],[18.993,.168,1.786,cream,SCULPT],
  [19.425,.689,1.621,grey,SCULPT],[19.857,.184,2.193,cream,BOTTICINO],[20.006,.123,2.068,white,SCULPT]]){
   X(0,y,d*.5-.149,end?min(L,2*(B-d+.12)):L,h,d,c,t)
 }
 const n=end?7:13,dx=(L-1.144)/n
 for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*dx
   X(x,16.725,.855,dx-.168,1.233,.128,grey,LIME)
   X(x,16.725,.91,dx-.232,1.138,.132,cream,LIME)
   if(eco)continue
   X(x,16.718,.981,dx-.323,1.007,.012,stone,SCULPT)
   for(let s of D)X(x+s*(dx*.5-.04),16.721,.924,.073,1.321,.079,cream,SCULPT)
 }
 const count=Math.round(L/.723),D0=(L-.31)/count
 for(let i=0;i<count;i++){
    const x=(i-.5*(count-1))*D0
    X(x,19.482,1.701,.378,.49,.549,cream,SCULPT)
    if(eco)continue
    X(x,19.319,1.667,.427,.107,.586,grey,SCULPT)
    X(x,19.408,1.965,.347,.206,.134,cream,SCULPT,1,0,-.472)
    for(let j=0;j<3;j++)X(x+(j-1)*D0/3,18.96,1.623,.107,.158,.141,white,SCULPT)
 }
}
function gate(g,east,end,eco){
 const {X,R,L}=g
 if(east){
   X(0,10.403,.269,13.636,12.192,.086,grey,ENTRY)
   X(0,4.314,.304,13.668,.393,.461,green,PANEL)
   for(let j=-2;j<=2;j++)X(3.077*j,10.302,.318,.124,11.613,.196,iron,BRONZE)
   for(let y of [4.574,5.011,5.714,8.431,11.34,13.791])X(0,y,.326,13.562,.138,.187,copper,BRONZE)
   return
 }
 // Bronze doors and high transom set into the middle mural. The smaller
 // door on the north side opens into the live fourth-floor lift lobby.
 X(0,3.121,.175,4.831,6.281,.209,mahogany,BRONZE)
 X(0,4.878,.269,4.451,2.419,.196,iron,DARK)
 X(0,3.42,.297,4.264,.219,.411,brass,GOLD)
 X(0,3.572,.349,4.474,.101,.339,grey,BOTTICINO)
 for(let s of D){
   X(s*2.337,3.078,.316,.416,6.219,.478,grey,BOTTICINO)
   X(s*2.157,3.04,.576,.142,6.003,.079,cream,BOTTICINO)
   X(s*2.027,1.706,.382,.121,3.375,.266,copper,BRONZE)
   X(s*1.004,1.668,.358,1.896,3.241,.152,0x423728,BRONZE)
   for(let y of [.874,2.414]){
     X(s*1.006,y,.446,1.617,1.267,.043,brass,BRONZE)
     X(s*1.006,y,.478,1.56,1.191,.044,mahogany,DARK)
   }
   R(s*.236,1.109,.591,s*.236,1.863,.591,.035,brass,GOLD)
   for(let f of [1.117,1.832])R(s*.236,f,.407,s*.236,f,.587,.039,brass,GOLD)
 }
 X(0,6.182,.44,5.297,.339,.653,stone,BOTTICINO)
 X(0,6.454,.531,5.568,.191,.744,cream,BOTTICINO)
 X(0,6.581,.671,5.743,.098,.69,brown,SCULPT)
 X(0,6.689,.628,5.939,.112,.861,stone,SCULPT)
 for(let i=-8;i<=8;i++)X(.239*i,4.82,.39,.061,2.344,.094,0x685850,BRONZE)
 for(let j=0;j<5;j++)X(0,3.891+j*.44,.379,4.129,.05,.116,grey,BRONZE)
 for(let x of [-5.573,5.573]){
   const open=!end&&x>0
   if(!open){
      X(x,1.547,.184,2.311,3.131,.201,onyx,BRONZE)
      X(x,1.505,.286,2.045,2.982,.051,0x282526,DARK)
   }
   for(let s of D)X(x+s*1.25,1.59,.173,.213,3.255,.421,cream,BOTTICINO)
   X(x,3.139,.272,2.862,.229,.594,stone,LIME)
   g.arc(x,3.141,.098,1.214,1.122,.177,.309,cream,BOTTICINO,eco?10:17)
   g.arc(x,3.141,.447,1.131,1.078,.082,.091,brass,GOLD,eco?10:17)
   if(!open)X(x,1.302,.357,.086,2.628,.079,brass,GOLD)
 }
}
function elevation(g,end,east,art,eco){
 const {X}=g,w=end?20.241:36.483
 // Limestone and low marble wainscot, with a setback between pilasters.
 if(!end&&!east){
   X(0,11.684,-.286,w,17.197,.572,stone,LIME)
   for(let [a,b] of [[-w*.5,4.459],[6.677,w*.5]])X((a+b)*.5,1.546,-.319,b-a,3.091,.635,stone,LIME)
 }else if(end)X(0,10.126,-.186,w,20.27,.372,stone,LIME)
 else for(let t of D)X(12.584*t,10.094,-.267,11.285,20.357,.534,stone,LIME)
 if(!east)g.panel(art,0,7.902,.064,13.733,9.617)
 for(let s of D){
   X(7.584*s,7.379,.374,1.471,14.758,.712,stone,LIME)
   X(7.583*s,14.056,.745,1.686,1.137,.889,cream,SCULPT)
   for(let j=0;j<6;j++)X(s*7.577+(j-2.5)*.249,14.109,1.143,.127,.718,.287,grey,SCULPT,1,0,.214)
   const span=w*.5-8.32,x=s*(8.32+span*.5)
   X(x,1.314,.156,span,2.674,.317,0xbfae99,PANEL)
   X(x,2.68,.207,span,.104,.438,grey,BOTTICINO)
   X(x,2.773,.231,span,.086,.474,cream,BOTTICINO)
   X(x,.151,.204,span,.276,.427,0x827163,PANEL)
   if(!end)inscription(g,east,s)
 }
 frieze(g,w,end,eco)
 gate(g,east,end,eco)
 if(end)archivolt(g,eco)
}


const N=1536,V=1024
const areas=[[2,2,506,394],[514,2,506,394],[1026,2,506,394],
 [2,400,380,369],[386,400,380,369],[770,400,380,369],[1154,400,380,369],
 [2,772,179,249],[185,772,179,249],[368,772,347,249],[719,772,347,249],[1070,772,347,249]]
function canvasArea(map,id,fn){
 const [x,y,w,h]=areas[id],c=map.image.getContext('2d')
 c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(c,w,h);c.restore()
 map.needsUpdate=true
}
// Original painted vignettes on the three themes of the 1935 hall.
// The murals use individually posed figures, trees, processions and ships.
function mural(k,map,id){
 const r=k.rng(129334+id*1661)
 canvasArea(map,id,(c,W,H)=>{
   const gold=id===0,orient=id===1,palette=gold?['#ce803f','#ecbe6c','#c95438','#b33d26','#81633d','#c78b53']:
    orient?['#b67864','#bc4941','#b05431','#a99065','#e8b880','#73694c','#545967']:
      ['#c95632','#c98965','#a74b35','#daab80','#718875','#656964','#623c35']
   c.scale(W/800,H/630)
   const pick=a=>a[floor(r()*a.length)],pig=()=>pick(palette)
   function poly(h,...p){
     c.fillStyle=h;c.beginPath()
     for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
     c.closePath();c.fill()
   }
   function disk(x,y,u,v,t,col){
     c.fillStyle=col;c.beginPath();c.ellipse(x,y,u,v,t,0,tau);c.fill()
   }
   function brush(x,y,u,v,w,col){
     c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
   }
   const sky=c.createLinearGradient(0,0,0,630)
   const colors=gold?['#9b3924','#cc5134','#eb9246','#d3a75d','#95552c','#642820']:
    orient?['#83402d','#bd6b42','#d9a666','#893f34','#78504a','#72412e']:['#944436','#d1925e','#c49978','#736755','#963e30','#632e2e']
   colors.forEach((h,i)=>sky.addColorStop(i/5,h));c.fillStyle=sky;c.fillRect(0,0,800,630)
   // Processional frieze against the narrow upper field of gold.
   for(let i=0;i<5;i++){
     c.fillStyle=colors[i+1];c.beginPath();c.moveTo(0,590)
     for(let x=0;x<838;x+=16)c.lineTo(x,80+i*87+23*sin(x*.023+.61*i)+28*r())
     c.lineTo(834,633);c.lineTo(0,633);c.fill()
   }
   function figure(x,y,h,tone,robe,lean=0,crown=0){
     c.save();c.translate(x,y);c.rotate(lean);c.scale(h/100,h/100)
     const head=r()*8-4,drape=r()*11,side=r()>.5?-1:1
     c.scale(side,1)
     poly('#45261ebd',-16,-74,-1,-87,12,-76,16,-51,13,-27,22,-1,-26,-2,-12,-42)
     poly(robe,-13,-78,1,-83,13,-72,13,-54,6,-39,14,-23,15+drape,-3,4,-6,-8,0,-21,-5,-8,-53)
     poly('#55281966',3,-68,13,-59,6,-39,12,-17,8,-12,-6,-31)
     poly('#f9cb815b',-12,-76,4,-80,7,-68,1,-72,-5,-68,-14,-47)
     const y1=-41-r()*21,y2=y1-15+31*r()
     poly(tone,-11,-66,-13,y1,-2,y2,0,y2+5,-17,y1+5,-17,-64)
     brush(-14,-55,-14,y1,2.6,'#f7bd7972')
     poly(robe,9,-76,19,-65,21,-46,15,-39,8,-56)
     poly(tone,15,-43,21,-47,17,-34,7,-30,2,-35)
     poly(tone,-5,-83,-4,-76,4,-74,5,-85)
     disk(1+head,-89,9.5,11,.12,'#562c1e')
     disk(head,-89,7.6,8.3,.17,tone)
     poly('#8c423d9c',head+2,-93,head+9,-95,head+7,-84,head,-80,head+2,-86)
     brush(head-4,-91,head-1,-90,1.9,'#513223')
     brush(head-3,-88,head-6,-86,1.3,'#f0ae71')
     brush(head-3,-84,head+1,-85,1.4,'#973324')
     if(crown===1){
        poly('#ceb77b',head-11,-94,head-5,-104,head+4,-107,head+12,-94,head,-91)
        disk(head,-93,16,2.8,.061,'#e3c687')
     }else if(crown===2){
        poly('#fcd561',head-9,-92,head-14,-112,head,-103,head+12,-118,head+9,-93)
        for(let j=0;j<4;j++)disk(head-7+4*j,-98,1.8,2.6,.14,robe)
     }else{
        poly('#4c2d23',head-9,-94,head-5,-99,head+5,-100,head+9,-95,head+7,-89,head+3,-92)
     }
     for(let j=-2;j<=2;j++){
        const y=-31-32*r()
        brush(j*4,y,j*5+3*r(),-8-11*r(),.92,j>0?'#47191283':'#fae5b58a')
     }
     c.restore()
   }
   function palm(x,y,h){
     const t=(r()-.5)*.31,w=h*.051
     poly('#64402c',x-w,y,x+h*t-w*.6,y-h,x+h*t+w*.6,y-h,x+w,y)
     brush(x-w*.36,y,x+h*t-w*.61,y-h,w*.33,'#d4a959')
     for(let j=-6;j<7;j++){
       const a=j*.247,v=x+h*t,u=y-h
       poly(pick(['#7b6936','#3e5539','#53452c','#706c4c']),v,u,v+h*.251*sin(a)-4,u-h*.152*cos(a),v+h*.47*sin(a),u-h*(.31*cos(a)-.064),v+h*.21*sin(a)+4,u-h*.1*cos(a))
     }
   }
   function elephant(x,y,s){
      c.save();c.translate(x,y);c.scale(s,s)
      let body='#826453',light='#b59168'
      disk(-22,-33,36,22,.122,body)
      for(let v of [-48,-13])poly(body,v-4,-39,v+8,-35,v+5,0,v-7,0)
      disk(14,-34,17,19,.071,body)
      disk(6,-33,13,18,-.38,light)
      brush(27,-37,37,-6,6,body);brush(37,-6,41,-2,3,body)
      brush(23,-30,35,-24,2.71,'#e5cd8d')
      disk(18,-39,1.6,1.3,0,'#441a12')
      c.restore()
   }
   function ship(x,y,w){
      poly('#4e3b31',x-w*.56,y-17,x+w*.48,y-18,x+w*.39,y-5,x-w*.316,y+3)
      for(let n of [-1,0,1]){
        const u=x+n*w*.226,v=y-w*(.56+.2*r())
        brush(u,y-13,u,v,2.25,'#573220')
        poly('#d6af7e',u+2,v+3,u+w*.232,y-24,u+1,y-21)
        brush(u,v,u-w*.311,y-21,.94,'#e6c376')
      }
   }
   const skin=['#91533a','#b06c43','#d78e56','#dfab77','#9f5b3d','#e6b678']
   for(let i=0;i<44;i++)figure(i*18.7,113+23*sin(i*.317)+21*r(),39+r()*32,pick(skin),pig(),.01*(i%5),i%4)
   for(let i=0;i<7;i++)figure(231+i*56,216+12*r(),132+r()*34,pick(skin),pig(),.1*r()-.034,i===3?2:i%3)
   for(let s of D){
     c.save();if(s<0){c.translate(800,0);c.scale(-1,1)}
     if(!orient)for(let j=0;j<6;j++)palm(r()*236,271+r()*71,84+r()*118)
     if(!gold)ship(91,311,144)
     else{
       elephant(105,362,1.88);elephant(166,329,1.07)
       for(let i=0;i<16;i++)disk(190*r(),368+41*r(),13,3,-.214,'#7257327d')
     }
     for(let i=0;i<6;i++){
       const x=r()*205,h=68+r()*43
       figure(x,476-h*(.725+r()),h,pick(skin),pig(),.131*r()-.054,i%4)
     }
     for(let i=0;i<14;i++){
       const x=18+r()*207,h=76+81*r()
       figure(x,477+94*r(),h,pick(skin),pick([...palette,'#354a48','#884021']),r()*.21-.109,i%2)
     }
     c.restore()
   }
   const edge=c.createLinearGradient(0,0,800,0)
   for(let [x,d] of [[0,'#36121677'],[.16,'#71261c25'],[.37,'#ffbe6631'],[.58,'#ffae4121'],[.87,'#4c221c2b'],[1,'#280d1563']])edge.addColorStop(x,d)
   c.fillStyle=edge;c.fillRect(0,0,800,630)
   for(let j=0;j<4700;j++){
     const x=r()*804,y=r()*637
     c.fillStyle=(j%3?pig():'#fff0ae')+(j%2?'23':'42')
     c.fillRect(x,y,.81+r()*2.962,r()*10.344+.8)
   }
   for(let j=0;j<5;j++){
      c.strokeStyle=j%2?'#a75734':'#d7985e';c.lineWidth=2.513
      c.strokeRect(3+j*3,3+j*3,794-j*6,624-j*6)
   }
 })
}
function detail(map){
 const labels=[
    ['N A T U R E','THERE IS DELIGHT','IN THE HARDY LIFE','OF THE OPEN'],
    ['Y O U T H','KEEP YOUR EYES ON THE STARS','BUT REMEMBER TO KEEP','YOUR FEET ON THE GROUND'],
    ['M A N H O O D','IT IS HARD TO FAIL','BUT IT IS WORSE NEVER','TO HAVE TRIED TO SUCCEED'],
    ['T H E   S T A T E','ORDER WITHOUT LIBERTY','AND LIBERTY WITHOUT ORDER','ARE EQUALLY DESTRUCTIVE']
 ]
 for(let i=0;i<4;i++)canvasArea(map,3+i,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#e1d6c7';c.fillRect(0,0,w,h)
    c.font='bold 19px Georgia'
    c.fillStyle='#61483a'
    c.fillText(labels[i][0],w*.5,76,w*.96)
    for(let j=1;j<4;j++){
       c.font='bold 16px Georgia'
       c.fillText(labels[i][j],w*.5,128+36*j,w*.94)
    }
    c.fillRect(144,111,92,2);c.fillRect(138,298,104,2)
    c.strokeStyle='#7e6a55';c.lineWidth=2.3
    for(let s of D)for(let a=0;a<14;a++){
      const t=a*.138,x=190+s*(.823+sin(t))*46,y=45-cos(t)*13
      c.beginPath();c.ellipse(x,y,5,1.28,.671*s,0,tau);c.stroke()
    }
 })
 canvasArea(map,7,(c,w,h)=>{
    c.fillStyle='#f4ead6';c.fillRect(0,0,w,h)
    for(let j=0;j<13;j+=2){c.fillStyle='#a5242a';c.fillRect(w*j/13,0,w/13,h)}
    c.fillStyle='#1c315b';c.fillRect(0,0,w*7/13,h*.397)
    for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){
       c.fillStyle='#fff5e1';c.beginPath();c.arc((j+.533+.47*(i%2))*16.059,7.561+i*10.237,2.6,0,tau);c.fill()
    }
 })
 canvasArea(map,8,(c,w,h)=>{
    c.fillStyle='#182243';c.fillRect(0,0,w,h)
    const seal=(x,y,u,v,t,hue)=>{c.fillStyle=hue;c.beginPath();c.ellipse(x,y,u,v,t,0,tau);c.fill()}
    for(let [s,hue] of [[1,'#d9ae5b'],[.924,'#385770'],[.81,'#577889'],[.72,'#ddbe85'],[.63,'#51656b']])seal(w*.5,h*.5,44*s,43*s,0,hue)
    seal(87,117,14,17,.071,'#dfa841')
    for(let t of D){
       seal(87+t*45,117,9,37,.317*t,'#96734a')
       seal(87+t*41,104,7,19,-.391*t,'#dfc472')
       seal(87+t*24,73,9,24,1.131*t,'#bb8d41')
    }
    c.fillStyle='#e8d0a2';c.fillRect(43,157,92,14)
    c.fillStyle='#634e3c';c.font='bold 11px Georgia';c.fillText('EXCELSIOR',56,168)
 })
 for(let n=0;n<3;n++)canvasArea(map,9+n,(c,w,h)=>{
   c.fillStyle='#25292a';c.fillRect(0,0,w,h)
   c.fillStyle='#cda774';c.font='bold 18px Arial';c.fillText('LATE JURASSIC',19,31)
   c.fillStyle='#f6e3c1';c.font='bold 32px Georgia'
   c.fillText(['Barosaurus','Allosaurus','Young Barosaurus'][n],19,73,w-33)
   c.fillStyle='#bf9252';c.fillRect(19,91,w-42,3)
   c.fillStyle='#f4f0e4';c.font='17px Arial'
   c.fillText('Morrison Formation',20,119)
   c.font='15px Arial'
   const s=[['This long-necked herbivore rears up','to defend its young. The cast reaches','50 feet above the floor.'],
      ['Sharp teeth and claws helped this','predator bring down prey in western','North America.'],
      ['A juvenile sheltered by the adult','stands behind its powerful hind legs.','Look for the small head and long tail.']][n]
   s.forEach((line,i)=>c.fillText(line,20,158+i*21,w-44))
 })
}
function art(g,m){
 const {k,T}=g
 const pose=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),p=new T.Vector3()
 function uv(i,a,t){
    const [x,y,w,h]=areas[i]
    return [(x+.83+(w-1.66)*a)/N,1-(y+.83+(h-1.66)*t)/V]
 }
 g.panel=(i,x,y,z,w,h,a=0,b=0)=>{
   const geo=new T.PlaneGeometry()
   for(let n=0;n<4;n++)geo.attributes.uv.setXY(n,...uv(i,n%2,n>>1))
   k.add(geo,m,pose.compose(p.set(x,y,z),q.setFromEuler(e.set(b,a,0,'YXZ')),s.set(w,h,1)))
 }
 g.flag=(x,z,a,index)=>{
   const {R,L,X}=g
   g.group(x,0,z,a,()=>{
      const y=10.94
      X(0,3.272,.062,.333,.61,.209,copper,BRONZE)
      R(0,3.182,.101,0,y+.106,1.273,.038,brass,GOLD)
      L(0,y+.151,1.278,.087,.161,.081,brass,GOLD)
      R(0,y,.993,0,y+.074,1.567,.023,brass,GOLD)
      const p=[],u=[],f=[],w=15,h=24
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
         const t=j/h,s=i/w,arc=s*8.219+.68*sin(3.48*t+.777*x)
         const dx=(s-.5)*(.593+.913*t)+.181*sin(arc*1.47+t*2)
         const dy=t*(6.79+.339*sin(s*5.281)+.256*cos(arc))
         const dz=1.372+.093*sin(t*PI*2.6)+.251*cos(arc*2.18)-.15*t
         p.push(dx,y-dy,dz);u.push(...uv(index,s,t))
         const n=j*(w+1)+i
         if(i&&j)f.push(n-w-2,n-w-1,n,n-w-2,n,n-1)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(u,2))
      geo.setIndex(f);geo.computeVertexNormals();k.add(geo,m)
   })
 }
}


function furnishing(g){
 const {R,X,L}=g
 for(let a of D)for(let s of D){
    const z=s*9.131,x=15.03*a
    g.group(x,0,z,0,()=>{
      R(0,0,0,0,.177,0,.398,mahogany,BRONZE,12)
      R(0,.175,0,0,.423,0,.247,iron,DARK,10)
      R(0,.393,0,0,2.416,0,.079,copper,BRONZE,9)
      R(0,.396,0,0,.501,0,.141,brass,GOLD,10)
      g.lathe(0,0,0,[[.081,2.112],[.149,2.334],[.313,2.458],[.556,2.519],[.537,2.588]],mahogany,BRONZE,20)
      R(0,2.564,0,0,2.587,0,.482,0xffd390,BULB,16,2.65)
    })
    g.group(a*11.841,0,z+s*.348,0,()=>{
      X(0,.419,0,4.353,.183,.947,stone,BOTTICINO)
      X(0,.274,0,4.103,.149,.833,brown,BOTTICINO)
      for(let j of D)X(j*1.63,.139,0,.293,.249,.76,grey,BOTTICINO)
    })
    g.flag(a*9.129,s*9.967,s>0?PI:0,(a*s)>0?7:8)
 }
}
function platform(g,row,index,eco){
 const {X,R}=g,[x,z,w,d]=row
 const r=g.k.rng(index*3129+7441),n=eco?44:83
 const profiles=[[.94,.017],[.954,.162],[.982,.269],[.993,.367],[.99,.439],[.947,.481],[.841,.494],[.61,.497],[0,.488]]
 const coords=[],faces=[]
 function edge(t){return Math.sign(t)*sqrt(abs(t))}
 for(let i=0;i<profiles.length;i++){
   const [h,y]=profiles[i]
   for(let j=0;j<n;j++){
     const a=j*tau/n,b=i*n+j,c=i*n+(j+1)%n
     const outer=i<6?.01:.003
     const t=h+outer*(r()-.5),u=x+t*w*edge(cos(a)),v=z+t*d*edge(sin(a))
     const height=i===8?y:y+(r()-.5)*(i<6?.066:.019)
     coords.push(u,height,v)
     if(i>0)faces.push(b-n,b,c-n)
     if(i>0&&i<profiles.length-1)faces.push(c-n,b,c)
   }
 }
 g.mesh(coords,faces,0xbda98a,ROCK,1)
 const scars=eco?46:177
 for(let i=0;i<scars;i++){
   const a=r()*tau,t=.931-.234*r()
   const u=x+t*w*edge(cos(a)),v=z+t*d*edge(sin(a))
   const k=.019+.131*r(),y=.472+.027*r()
   g.X(u,y,v,k*1.7,k*.477,k*.793,i%3?0xab9676:0xd1c2a6,SAND,.742+r()*.367,r()*tau,.241*r(),.176*r())
 }
 for(let i of index?[1]:[0,2]){
   const h=i===2?-1:1
   g.group(x+(i===1?.24:-.74),.469,z+h*(d-.299),h<0?PI:0,()=>{
     R(0,-.064,0,0,.526,0,.043,iron,BRONZE,8)
     X(0,.581,0,.811,.583,.062,brass,BRONZE,1,0,-.614)
     g.panel(i+9,0,.612,.039,.763,.545,0,-.614)
   })
 }
}
function dressing(g,eco){
 const {X,R,L}=g
 for(let side of D){
    for(let sx of D){
      const x=sx*13.841,z=side*5.125
      R(x,.028,z,x,.106,z,.219,iron,DARK,11)
      R(x,.079,z,x,1.024,z,.031,iron,BRONZE)
      L(x,1.035,z,.051,.047,.049,iron,BRONZE)
    }
 }
 for(let s of D){
   const x=s*13.841
   X(x,.959,0,.034,.077,10.238,iron,DARK)
   for(let z of [-2.567,0,2.567]){
      R(x,.027,z,x,.103,z,.211,iron,DARK,11)
      R(x,.096,z,x,1.027,z,.029,iron,BRONZE)
      L(x,1.037,z,.052,.044,.052,iron,BRONZE)
   }
 }
 // The cast is a museum mount. Black metal props and clamps connect the
 // long free cantilevers to the two plinths beneath the bones.
 for(let [x,y,z,h] of [[7.492,2.109,-.55,.482],[5.513,3.523,.004,.486],[3.816,5.46,-.127,.482],[-5.199,2.128,-.168,.483],[-6.914,2.291,-.774,.468],[-3.753,2.734,.336,.481],[6.71,1.423,2.433,.483]]){
    R(x,h,z,x,y,z,.027,iron,DARK,6)
    X(x,h+.026,z,.212,.038,.169,iron,BRONZE)
    X(x,y,z,.047,.056,.429,iron,DARK)
    if(!eco)for(let s of D)R(x,y-.11,z+s*.067,x,y+.059,z+s*.196,.013,copper,BRONZE,5)
 }
}
function prepareView(group,eye,site){
 const layers=group.userData.amnhRotunda??=group.children.filter(m=>m.material?.userData?.rotunda)
 if(!layers.length)return
 const [u,v]=site.toLocal(eye.x,eye.z),x=u-20.1,z=v-86,h=eye.y-site.Y-8.55
 const room=abs(x)<20.19&&z> -12.12&&z<16.763&&h<31.68
 // Project the three-metre opening in the second-floor elevator lobby
 // through the narrower throat of the mural wall. Once the two angles
 // no longer overlap, the entire hall is behind an opaque wall.
 const cut=z>=-18.31||abs(x-5.57)<1.864+.382*(-z-18.15)
 const fromLobby=z> -25.873&&z< -10.071&&x>2.501&&x<17.547&&h> -1&&h<5.737&&cut
 const outside=z>9.85&&abs(x)<8.272+.698*(z-9.85)&&h<12.952&&h> -16.
 const live=room||fromLobby||outside
 if(layers.live===live)return
 layers.live=live
 for(let m of layers)m.visible=live
}
function build(k,rows,mount){
 const frame=k.frame().clone(),local=frame.clone().invert()
 let set=cached.get(k.shared)
 const shade=set?null:tracker(k)
 if(!set){
    const map=k.tex(N,V,()=>{})
    map.anisotropy=8
    const room=coat(k,'room',local,shade.map),art=coat(k,'art',local,shade.map,map)
    const floor=coat(k,'floor',local,shade.map),fossil=coat(k,'cast',local,shade.map)
    set={map,room,art,floor,fossil}
    k.phases(function AfricanPanel(){mural(k,map,0)},function PortsmouthPanel(){mural(k,map,1)},
       function PanamaPanel(){mural(k,map,2)},function inscriptions(){detail(map)})
 }
 const g=window.ApolloHouse.tools(k,frame,0,{paint:set.room})
 const eco=!!k.eco
 art(g,set.art)
 k.plane(0,.012,0,36.576,20.418,set.floor,0,-half)
 k.phases(...[0,1,2,3].map(section=>function plasterVault(){barrel(g,eco,section,set.room)}),
   function westWall(){g.group(0,0,-B,0,()=>elevation(g,false,false,0,eco))},
   function eastWall(){g.group(0,0,B,PI,()=>elevation(g,false,true,0,eco))},
   function northWall(){g.group(18.139,0,0,-half,()=>elevation(g,true,false,2,eco))},
   function southWall(){g.group(-18.139,0,0,half,()=>elevation(g,true,false,1,eco))},
   ...D.flatMap(s=>D.map(j=>function acanthus(){
     column(g,s*2.82,j*8.642,eco)
     column(g,s*16.865,j*2.82,eco)
   })),
   function standards(){furnishing(g)},function supports(){dressing(g,eco)},
   function Morrison(){platform(g,rows[0],0,eco)},function carnivore(){platform(g,rows[1],1,eco)})
 k.group(0,0,0,PI,()=>k.phases(
   function Barosaurus(){mount(k,0,set.fossil,shade?.cast)},
   function Allosaurus(){mount(k,1,set.fossil,shade?.cast)},
   function juvenile(){mount(k,2,set.fossil,shade?.cast)}
 ))
 if(shade)k.phases(function contactMap(){
    shade.done()
    k.phases(function keepRotunda(){cached.set(k.shared,set)})
 })
}
window.AmnhRotunda={build,prepareView}
})()
