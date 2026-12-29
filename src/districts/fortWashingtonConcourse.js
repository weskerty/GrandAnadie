'use strict'
// A small analytic lighting model for the tiled galleries of the IND.
// Geometry is culled in connected rooms, keeping the public tunnel visible
// from its open doors even as the viewer crosses between levels.
;(()=>{
const {PI,abs,min,max,sqrt,floor,ceil,round,cos,sin,hypot,atan2}=Math
const turn=PI*.5,tau=PI*2,D=[-1,1]
const cement=1,glaze=2,tile=3,chrome=4,bulb=5,bricks=6,warning=7,stone=8,marble=9
const green=0x17655e,blue=0x267692,cream=0xf1ebdb,tan=0xd3b181,chalk=0xe7e6e2,dark=0x171b1e,
 steel=0xb0b4b3,iron=0x454948,rust=0x725146,red=0xa7322a,amber=0xebbd43,oak=0x77563a
const plate=0xb4aba0,cementWhite=0xc5c1b6,lit=0xfff9dc
const words=['SUBWAY','190 Street Subway Station   A','190','190-OVERLOOK TER.','Elevator    A','Elevator    B','Elevator    C',
 'Exit    ↑  Fort Washington Av','↑  Exit    Bennett Avenue','↓  A   Trains','↑  A   Downtown & Brooklyn','↑  A   Uptown   207 St',
 'A   Downtown & Brooklyn   ↓','A   Uptown   207 St   ↓','A   To 207 Street','A   Downtown & Brooklyn','↑  Exit   Elevators',
 'Fort Washington Av','Bennett Av','Station Agent','A','TAP HERE','No exit','←  Exit   Elevators','Exit   Elevators  →',
 '↑  Exit   Fort Washington Av','↑  Exit   Bennett Av','Northbound','Southbound','190  ST','HELP POINT','Information','EXIT','190 Street']
const shared=k=>k.shared.fwStation??={}
function signs(k,id){
 const a=shared(k),w=1024,h=768
 if(!a.sheet){
    a.layout={}
    a.sheet=k.tex(w,h,c=>{
      c.textAlign='center';c.textBaseline='middle'
      for(let i=0;i<words.length;i++){
        const v=words[i],x=(i%3)*341+170,y=floor(i/3)*64+32
        const mosaic=i===2||i===3,white=i===21
        const ht=mosaic?47:i===0?51:v.length>14?31:42
        c.font=(mosaic?'600 ':'bold ')+ht+'px Arial'
        const W=min(328,max(34,ceil(c.measureText(v).width)))
        const bg=mosaic?'#601f22':white?'#f5f3ef':i===0?'#2d302f':'#13171c'
        c.fillStyle=bg;c.fillRect(x-170,y-32,340,64)
        c.fillStyle=white?'#174779':i===0?'#ffecbd':'#fffdf5'
        const route=v.includes('   A')&&i===1||v.startsWith('A   ')
        if(route){
          const reverse=i===1,j=x+(reverse?1:-1)*(W*.5-17)
          c.fillStyle='#096ab5';c.beginPath();c.arc(j,y,15,0,tau);c.fill()
          c.fillStyle='#fff';c.fillText('A',j,y+1,19)
          c.fillText(v.replace(/^(A   )|(   A)$/g,''),x+(reverse?-17:17),y+2,W-37)
        }else c.fillText(v,x,y+2,W)
        if(mosaic){
          c.fillStyle='#241b1d98'
          for(let t=-14;t<=14;t++)c.fillRect(x+12*t,y-32,.867,64)
          for(let t=-2;t<=2;t++)c.fillRect(x-169,y+12*t,338,.852)
        }
        a.layout[v]=[x-W*.5-3,y-ht*.58-.311,W+6,ht*1.197+1.2]
      }
    })
    a.sheet.anisotropy=8
 }
 const T=k.T,key='signs'+id
 if(!a[key]){
   const m=a[key]=new T.MeshBasicMaterial({map:a.sheet,vertexColors:true,fog:false})
   m.userData.fw=id;m.userData.noShadow=true;m.name='IND · Station signs '+id
 }
 const geo=new T.PlaneGeometry(),co=geo.attributes
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
 const matrix=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),p=new T.Vector3()
 return (text,x,y,z,W,H,yaw=0,gain=.956)=>{
    const [u,v,uw,vh]=a.layout[text]||[]
    if(!uw)throw Error('Unknown IND sign '+text)
    for(let i=0;i<4;i++){
      co.uv.setXY(i,(u+uw*(i%2))/w,1-(v+vh*(i>>1))/h)
      co.color.setXYZ(i,gain,gain,gain)
    }
    k.add(geo,a[key],matrix.compose(p.set(x,y,z),q.setFromEuler(e.set(0,yaw,0,'YXZ')),s.set(W,H,1)))
 }
}
function finish(k,frame,id){
 const T=k.T,a=shared(k),key='skin'+id
 if(a[key])return a[key]
 const m=a[key]=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 m.userData.noShadow=true;m.userData.fw=id;m.name='IND · '+['street','elevator hall','passage','fare gallery','platforms'][id]
 m.customProgramCacheKey=()=>'FortWashington aperture 1'
 const basis=frame.clone().invert()
 m.onBeforeCompile=shader=>{
   const g='uniform mat4 fwB; varying vec3 fwP; varying vec3 fwN; varying vec2 fwT;\n'
   shader.uniforms.fwB={value:basis}
   shader.vertexShader=g+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     fwP=(fwB*modelMatrix*vec4(position,1.)).xyz;
     fwN=normalize(mat3(fwB*modelMatrix)*normal);
     fwT=uv;
   `)
   shader.fragmentShader=g+`
    float fwHash(vec2 p){
       vec3 q=fract(p.xyx*vec3(.1091,.1963,.1793));
       q+=dot(q,q.zxy+31.771);
       return fract((q.x+q.z)*q.y);
    }
    float fwNoise(vec2 p){
       vec2 a=fract(p),j=floor(p);
       a=a*a*(3.-2.*a);
       return mix(mix(fwHash(j),fwHash(j+vec2(1.,0.)),a.x),mix(fwHash(j+vec2(0.,1.)),fwHash(j+vec2(1.)),a.x),a.y);
    }
    float fwFade(float d,float r){return 1.-smoothstep(.0,r,abs(d));}
    float fwLine(float s,float radius){
       float f=clamp(fwidth(s)*.593,.001,.208);
       return (1.-smoothstep(radius-f,radius+f,abs(fract(s+.5)-.5)))*(1.-smoothstep(.17,.641,fwidth(s)));
    }
    vec3 fwLight(vec3 c){
       float f=fwT.x,ao=fwT.y;
       if(f>4.5&&f<5.5)return c*ao;
       vec3 p=fwP,n=normalize(fwN);
       if(!gl_FrontFacing)n=-n;
       vec3 cam=(fwB*vec4(cameraPosition,1.)).xyz;
       vec3 view=normalize(cam-p),refl=reflect(-view,n);
       vec2 uv=abs(n.y)>.67?p.xz:vec2(abs(n.x)>.67?p.z:p.x,p.y);
       vec2 px=fwidth(uv);
       float fade=1.-smoothstep(.002,.033,length(px));
       float noise=(fwHash(floor(uv*461.))-.5)*fade;
       float grain=(fwNoise(uv*1.78)-.5);
       float fres=pow(1.-clamp(dot(n,view),.0,1.),3.);
       vec2 tunnel=mat2(.95166,.30713,-.30713,.95166)*(p.xz-vec2(2.754,-3.81));
       float baseline=61.123;
       vec3 l=vec3(mod(3.32-p.x,3.611)-1.8055,64.36-p.y,mod(2.226-p.z,3.527)-1.7635);
       float wall=min(6.04-p.x,p.x+2.68),cool=.0,day=.0,shadow=1.,strip=.0;
       if(p.y<45.){
         cool=.811;
         if(p.x>5.961){
           baseline=33.855-clamp((tunnel.x-3.876)/103.357,.0,1.)*.929;
           float run=mod(tunnel.x-3.876,4.3065)-2.15325;
           l=vec3(-.95166*run-.30713*tunnel.y,baseline+2.839-p.y,.30713*run-.95166*tunnel.y);
           wall=2.054-abs(tunnel.y);
           day=fwFade(tunnel.x-107.21,8.172)*.874;
           strip=fwFade(tunnel.y+.0,.427);
         }else if(p.x< -14.545){
           float dx=abs(p.x+22.21),d=abs(p.z+5.674)-2.622;
           baseline=p.y>33.432&&d<.04?33.855:29.919;
           float lamp=baseline+3.01;
           l=vec3((p.x< -22.21?-1.:1.)*5.256-p.x-22.21,lamp-p.y,mod(2.511-p.z,4.368)-2.184);
           wall=7.431-dx;
           strip=fwFade(dx-5.256,.367);
           shadow=(.189+.811*smoothstep(.013,4.396,dx))*(.295+.705*smoothstep(-.63,.4,p.y-29.919));
           if(p.y>33.468&&d<1.47)shadow=.912;
           if(dx>5.12&&d<8.764&&d>.0)baseline=33.855-clamp(d/8.442,.0,1.)*3.936;
           float toEnd=min(p.z+33.89,167.278-p.z);
           shadow*=.051+.949*smoothstep(-2.91,5.838,toEnd);
         }else{
           baseline=33.855;
           l.y=36.919-p.y;
           if(p.x< -2.71){l.z=-5.322-p.z;wall=min(-3.07-p.z,p.z+8.37);}
         }
       }else if(p.z>8.76){
         l=vec3(4.831-p.x,64.177-p.y,mod(2.867-p.z,2.39)-1.195);
         wall=1.52-abs(p.x-4.831);
         day=fwFade(p.z-14.383,5.364);
       }
       float level=p.y-baseline;
       float d2=dot(l,l);
       float s=max(.0,dot(n,normalize(l)));
       float q=.29+.87*(.49+.51*s)/(1.+d2*.168);
       float stepFace=abs(n.y)*smoothstep(.047,.51,level);
       float edges=min(wall+stepFace*1.5,max(0.,level)+abs(n.y)*1.514);
       q*=.554+.446*smoothstep(.0,.629,edges);
       q+=.135*max(.0,n.y)+.257*strip*max(.0,-n.y);
       vec3 tone=mix(vec3(1.069,.941,.768),vec3(.968,1.,1.019),cool);
       vec3 glint=vec3(.0);
       float film=.0;
       if(f<1.5||f>7.5){
          c*=1.+.252*noise+.127*grain;
          if(f>7.5&&f<8.5)c*=1.-.276*max(fwLine(uv.x/.894,.006),fwLine(uv.y/.894,.006));
          film=.021;
          if(f>8.5)film=.061;
       }else if(f<3.5||f>5.5&&f<6.5){
          vec2 t=uv/(f<2.5?vec2(.2076,.0778):f<3.5?vec2(.1072):vec2(.208,.1024));
          if(f<2.5||f>5.5)t.x+=mod(floor(t.y),2.)*.5;
          float edge=max(fwLine(t.x,.021),fwLine(t.y,.029));
          float bevel=max(fwLine(t.x-.028,.011),fwLine(t.y-.038,.013));
          float jitter=fwHash(floor(t))-.5;
          c*=1.+.19*jitter+.073*grain+.072*noise;
          c=mix(c,vec3(.141,.129,.119),.792*edge);
          c+=.167*bevel;
          film=.186;
       }else if(f<4.5){
          c*=.551+noise*.206+grain*.192+.633*pow(abs(refl.y),4.)+.133*cos(7.62*refl.y);
          film=.539;
       }else{
          vec2 d=fract(uv/.056)-.5;
          float dotSize=length(d);
          float ring=smoothstep(.127,.257,dotSize)*(1.-smoothstep(.261,.311,dotSize));
          c*=1.+.237*grain+.267*noise+.98*ring*(d.y-.158)*fade;
       }
       float spec=pow(max(.0,dot(normalize(l),refl)),25.);
       vec3 at=p+refl*((baseline+3.113-p.y)/max(.056,refl.y));
       float line=mod(at.z+3.143,4.368)-2.184;
       float pool=fwFade(abs(at.x+22.21)-5.256,.39)*fwFade(line,2.101);
       if(p.x>6.001)pool=fwFade(.30713*(at.x-2.754)+.95166*(at.z+3.81),.31);
       if(p.y>45.||p.x> -14.48&&p.x<6.)pool=fwFade(mod(at.x-3.32,3.611)-1.805,.41)*fwFade(mod(at.z-2.226,3.527)-1.764,1.471);
       glint+=tone*(film*(.41*spec+(.142+fres*.523)*pool*smoothstep(.012,.357,refl.y)+.053*fres));
       vec3 light=(tone*q+day*vec3(.563,.691,.781))*shadow;
       vec3 outCol=(c*light+glint)*ao;
       float fog=1.-exp(-.00122*distance(cam,p));
       return mix(outCol,vec3(.075,.083,.084),fog);
    }
   `+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=fwLight(diffuseColor.rgb);')
 }
 return m
}
function kit(k,id){
 const frame=k.frame().clone(),options={paint:finish(k,frame,id),print:signs(k,id)}
 return window.ApolloHouse.tools(k,frame,id,options)
}
function sign(g,text,x,y,z,w,h,a=0){
 g.group(x,y,z,a,()=>{
   g.X(0,0,0,w+.057,h+.049,.068,dark,cement)
   g.X(0,h*.5+.008,.032,w+.033,.018,.013,steel,chrome)
   g.print(text,0,-.008,.038,w,h)
 })
}
function light(g,x,y,z,w=2.456,a=0){
 const {X}=g
 X(x,y+.024,z,w,.11,.259,iron,chrome,.523,a)
 X(x,y-.031,z,w-.074,.097,.194,lit,bulb,2.87,a)
}
function ceiling(g,a,b,c,d,y){
 const {X}=g
 X((a+b)*.5,y+.102,(c+d)*.5,b-a,.202,d-c,cementWhite,cement)
 const n=ceil((d-c)/4.053)
 for(let j=0;j<n;j++){
   const z=c+(j+.5)*(d-c)/n
   X((a+b)*.5,y-.119,z+.47*(d-c)/n,b-a,.24,.249,cementWhite,cement,.84)
   for(let x=a+2.31;x<b-.727;x+=3.612)light(g,x,y-.162,z,min(2.612,(d-c)/n*.72),turn)
 }
}

function hall(g,A,up){
 const {X,R,L,group}=g,{liftsAt,column,U,M}=A
 const y=up?U:M,z0=up?-7.069:-3.068,z1=up?8.747:7.737
 const z=(z0+z1)*.5,d=z1-z0,t=up?glaze:tile,c=up?tan:chalk
 X(1.623,y-.124,z,8.724,.248,d,up?plate:0xab9580,stone)
 X(-2.727,y+1.741,z,.108,3.519,d,c,t)
 X(5.963,y+1.741,z,.129,3.5,d,c,t)
 X(-2.636,y+.087,z,.123,.166,d,iron,chrome)
 X(5.861,y+.077,z,.121,.17,d,iron,chrome)
 X(5.838,y+3.054,z,.219,.321,d,cementWhite,cement)
 ceiling(g,-2.747,6.074,z0,z1,y+3.386)
 for(let n=0;n<3;n++){
    const z=liftsAt[n]
    group(-2.637,y,z,turn,()=>{
      const hue=n?steel:green
      X(0,1.214,.022,1.999,2.436,.082,dark,chrome)
      X(0,2.353,.084,1.991,.211,.163,iron,chrome)
      X(0,2.56,.07,.386,.179,.069,dark,cement)
      X(0,2.56,.108,.303,.123,.021,blackLight(n),bulb,1.261)
      for(let a of D){
        X(a*.934,1.176,.083,.114,2.35,.149,steel,chrome)
        X(a*.442,1.122,.074,.866,2.247,.031,hue,chrome,n?1:.764)
        X(a*.432,2.202,.101,.858,.049,.014,hue,chrome)
        X(a*.871,1.113,.097,.031,2.181,.039,iron,chrome)
        X(a*.959,1.564,.174,.069,.108,.019,dark,chrome)
        X(a*1.234,1.284,.041,.173,.447,.088,steel,chrome)
        for(let f of D)L(a*1.234,1.279+f*.079,.087,.051,.051,.025,dark,chrome)
        L(a*1.234,1.209,.112,.037,.037,.009,up?amber:blue,bulb,1.472)
      }
      X(0,.011,.159,1.909,.024,.289,steel,chrome)
      for(let i=0;i<4;i++)X(0,.025,.1+i*.046,1.702,.006,.013,iron,cement)
      g.print(['Elevator    A','Elevator    B','Elevator    C'][n],0,2.349,.17,1.353,.164)
      if(!n){
        X(1.452,1.677,.014,.386,.625,.063,dark,cement)
        for(let j=0;j<5;j++)X(1.431,1.869-.098*j,.052,.298,.016,.024,chalk,bulb,.717)
      }
    })
 }
 for(let a of column){
   X(2.046,y+1.674,a,.545,3.393,.548,c,t,.851)
   X(2.046,y+.153,a,.616,.306,.625,iron,cement)
   X(2.046,y+3.057,a,.63,.317,.615,cementWhite,glaze)
   X(2.046,y+3.271,a,.774,.161,.751,cream,cement)
   X(2.346,y+1.27,a,.067,.128,.121,iron,chrome)
 }
 for(let a of [-1.221,3.537]){
   R(a,y+3.143,z0,a,y+3.143,z1,.051,iron,chrome)
   R(a+.124,y+3.168,z0,a+.124,y+3.168,z1,.034,steel,chrome)
 }
 if(up){
    X(1.588,y+1.737,z0-.043,8.723,3.487,.113,c,t)
    for(let x of [.923,2.267]){
      X(x,y+1.822,z0+.071,1.192,1.702,.176,iron,chrome)
      X(x,y+.939,z0+.187,1.35,.085,.316,plate,cement)
      for(let i=0;i<3;i++)for(let j=0;j<4;j++)
        X(x+(i-1)*.366,y+1.819+(j-1.5)*.392,z0+.175,.327,.349,.049,0xc1d4df,bulb,1.084+.16*j)
    }
    X(-.989,y+1.502,z0+.058,1.82,3.381,.121,green,chrome)
    sign(g,'↓  A   Trains',-2.52,y+2.441,-4.124,1.861,.219,turn)
    sign(g,'Exit    ↑  Fort Washington Av',1.58,y+2.756,8.644,2.716,.257,PI)
 }else{
    X(1.631,y+1.718,z1,8.771,3.479,.109,c,t)
    X(1.614,y+1.692,z1-.098,3.769,2.101,.096,dark,cement)
    X(1.614,y+1.692,z1-.152,3.61,1.938,.043,0x1d2628,cement)
    sign(g,'↑  Exit   Fort Washington Av',-2.52,y+2.106,6.856,2.099,.185,turn)
    sign(g,'↑  Exit   Bennett Av',5.801,y+2.321,.163,2.109,.241,-turn)
    sign(g,'↓  A   Trains',.941,y+2.637,-2.743,2.221,.289)
 }
}
function blackLight(n){return n===1?0xffbe57:0x30372c}
function porch(g,A){
 const {X,group,R}=g,{door:x,U:y}=A
 X(.604,y+1.739,8.779,6.69,3.489,.123,tan,glaze)
 X(x+1.117,y+1.736,8.788,.292,3.463,.119,tan,glaze)
 X(x,y+2.913,8.786,2.607,1.126,.127,tan,glaze)
 X(x,y-.074,8.977,2.016,.15,.472,plate,bricks)
 X(x,y+.006,11.674,3.014,.026,5.167,0x96583c,bricks)
 X(x,y+3.066,11.527,3.21,.152,5.654,plate,cement)
 // Leave the pair open and return the leaves into their deep reveal.
 for(let s of D){
   X(x+s*1.501,y+1.536,11.63,.107,3.216,5.307,tan,glaze)
   X(x+s*1.493,y+.166,11.64,.176,.269,5.313,0x674d3c,bricks)
   X(x+s*1.012,y+1.169,9.122,.133,2.343,.457,green,chrome)
   X(x+s*1.271,y+1.56,9.024,.476,3.12,.371,tan,glaze)
   group(x+s*.969,y,9.648,s*turn,()=>{
      X(0,.56,0,.914,1.096,.102,green,chrome)
      X(0,2.194,0,.912,.247,.105,green,chrome)
      for(let t of D)X(t*.391,1.613,0,.116,1.087,.108,green,chrome)
      X(0,1.563,0,.709,.886,.036,0x394a47,chrome,.839)
      for(let d of D)R(-.293,1.057,.079*d,.294,1.057,.079*d,.025,steel,chrome)
   })
   light(g,x+s*.546,y+2.911,11.546,3.913,turn)
 }
 X(x,y+2.422,9.163,2.118,.178,.468,green,chrome)
 X(x,y+2.772,9.134,2.221,.537,.412,tan,glaze)
 for(let j=0;j<8;j++){
   const a=j*PI/4
   group(x,y+.021,12.263,a,()=>{
     X(0,.004,.518,.129,.01,.324,j%2?0x6b7967:0xcdaf79,bricks)
     X(0,.004,.709,.483,.011,.045,0xd3b173,bricks)
   })
 }
 for(let s of [0,.7854]){
   group(x,y+.028+s*.005,12.263,s,()=>{
     for(let d of D){
       X(.498*d,.005,0,.058,.011,1.034,0xc1ad85,bricks)
       X(0,.005,.491*d,.936,.012,.061,0xc5ac7b,bricks)
     }
   })
 }
}
function passage(g,A){
 const {X,group,R,face}=g,{T,under,gate,tunnel}=A
 const W=2.074
 group(T.x,0,T.z,T.a,()=>{
   const a=under,b=gate-.465,u=(a+b)*.5,h=tunnel(u),L=b-a,dy=tunnel(b)-tunnel(a),angle=atan2(dy,L)
   const slab=(v,y,l,z,w,d,col,f,gain)=>X(v,tunnel(v)+y,z,l,w,d,col,f,gain,0,0,angle)
   slab(u,-.101,hypot(L,dy),0,.202,W*2,0xa69a84,stone)
   for(let s of D){
     slab(u,1.133,L+.041,s*(W+.061),2.439,.133,cream,tile)
     slab(u,.792,L,s*(W+.019),1.57,.181,0x346966,glaze,.817)
     slab(u,1.597,L,s*(W-.046),.081,.138,dark,glaze)
     slab(u,.078,L,s*(W-.071),.156,.113,iron,cement)
     R(a,tunnel(a)+.972,1.881*s,b,tunnel(b)+.972,1.881*s,.031,steel,chrome)
   }
   const at=(x,t)=>[x,tunnel(x)+2.142+.857*sin(t),W*cos(t)]
   for(let j=0;j<18;j++){
     const l=j*PI/18,r=(j+1)*PI/18
     face(at(a,l),at(a,r),at(b,r),at(b,l),0xc7b9ad,cement,.931)
   }
   for(let j=0;j<24;j++){
     const x=a+(j+.5)*L/24
     light(g,x,tunnel(x)+2.827,.0,3.167)
     for(let s of D){
       slab(x,2.015,.096,s*2.0,.149,.167,plate,chrome,.71)
       R(x,tunnel(x)+.921,s*2.012,x,tunnel(x)+.967,s*1.877,.019,steel,chrome,6)
       R(x+1.993,tunnel(x)+.921,s*2.012,x+1.993,tunnel(x)+.949,s*1.877,.022,steel,chrome,6)
     }
     if(j%6===3){
       const z=tunnel(x)
       sign(g,'↑  Exit   Bennett Av',x,z+2.377,0,2.221,.293,-turn)
       sign(g,'A   Downtown & Brooklyn',x+.095,z+2.377,0,2.221,.293,turn)
       for(let s of D)X(x+.04,z+2.691,s*.899,.031,.414,.038,iron,chrome)
     }
     if(j%7===1){
       const s=j%2?1:-1,z=tunnel(x)
       X(x,z+1.171,s*2.004,1.116,2.321,.12,iron,chrome)
       X(x,z+1.214,s*1.937,.966,2.147,.068,0x194e4c,chrome)
       for(let n=0;n<9;n++)X(x,z+1.513+.062*n,s*1.896,.697,.024,.031,dark,cement)
     }
   }
   for(let s of D){
      R(a,tunnel(a)+2.712,s*1.167,b,tunnel(b)+2.712,s*1.167,.032,steel,chrome,6)
      slab(u,2.451,L,s*1.889,.112,.116,iron,chrome)
   }
 })
}

function ticketHall(g,A){
 const {X,R,L,face}=g,{C,M:y}=A
 // Narrow turning passage outside the lifts. The flared joint is cut
 // perpendicular to the street-to-street pedestrian tunnel.
 const west=C+7.634,east=2.679
 X((west+east)*.5,y-.125,-5.674,east-west,.25,5.212,plate,stone)
 X((west+east)*.5,y+1.729,-8.339,east-west,3.497,.118,chalk,tile)
 X(-8.67,y+1.724,-3.004,11.811,3.501,.12,chalk,tile)
 X(-8.689,y+.144,-3.083,11.784,.286,.073,dark,cement)
 X(-5.988,y+.141,-8.255,17.181,.288,.086,dark,cement)
 X(2.734,y+1.748,-7.677,.114,1.749*2,1.239,chalk,tile)
 const [a,b]=A.T.to(A.under,-2.074),[l,d]=A.T.to(A.under,2.074)
 for(let Y of [y,y+3.386]){
   const at=(X,Z)=>[X,Y,Z]
   face(at(east,-3.068),at(east,b),at(a,b),at(l,d),Y===y?plate:cementWhite,Y===y?stone:cement)
 }
 X((east+a)*.5,y+1.733,b-.055,a-east,3.493,.114,chalk,tile)
 X(6.464,y+1.749,-2.944,1.339,3.48,.171,chalk,tile)
 face([a,y+2.143,b],[a,y+3.409,b],[l,y+3.409,d],[l,y+2.143,d],cream,glaze,.647)
 // Re-open the upper curve between the passage and mezzanine.
 ceiling(g,west,east,-8.28,-3.068,y+3.386)
 light(g,4.252,y+3.194,-4.756,2.09)
 for(let j=0;j<3;j++)R(west,y+3.031,-7.892+.147*j,east,y+3.031,-7.892+.147*j,.059,iron,chrome)
 for(let x of [-5.256,-10.549]){
   X(x,y+1.618,-8.207,2.413,1.581,.152,dark,tile)
   X(x,y+1.616,-8.115,2.24,1.409,.039,0x10161a,cement)
 }
 X(-13.171,y+.478,-7.529,2.064,.976,1.544,0x283b48,chrome)
 X(-13.168,y+2.22,-7.528,2.087,.436,1.547,steel,chrome)
 X(-13.16,y+1.513,-7.532,2.029,1.093,1.496,0x25404b,chrome)
 X(-13.166,y+1.033,-6.73,2.152,.097,.407,steel,chrome)
 for(let j=0;j<5;j++)X(-14.187+.502*j,y+1.53,-6.755,.064,1.021,.072,iron,chrome)
 sign(g,'Station Agent',-13.16,y+2.253,-6.71,1.877,.211)
 for(let z of [-7.417,-5.983,-4.274,-3.295]){
   const x=-8.672
   X(x,y+.451,z,1.264,.902,.279,steel,chrome)
   X(x,y+.087,z,1.389,.181,.357,iron,chrome)
   X(x,y+.931,z,1.411,.106,.319,iron,chrome)
   X(x+.381,y+1.144,z,.223,.432,.28,blue,chrome,1,0,0,.246)
   X(x+.497,y+1.104,z,.043,.313,.241,dark,chrome,1,0,0,.246)
   X(x+.567,y+1.153,z,.029,.092,.157,0x60d697,bulb,1.868)
   L(x+.637,y+.652,z,.091,.098,.097,green,chrome)
   g.print('TAP HERE',x+.582,y+1.15,z,.163,.054,turn)
   if(z< -5.99)for(let i=0;i<3;i++){
     const a=i*tau/3
     R(x,y+.786,z+.141,x+sin(a)*.414,y+.786-cos(a)*.414,z+.692,.031,steel,chrome,6)
   }
 }
 for(let s of D)R(-8.624,y+2.741,-5.126+s*1.153,-8.624,y+3.402,-5.126+s*1.153,.024,iron,chrome)
 sign(g,'↓  A   Trains',-8.56,y+2.565,-5.126,2.664,.318,turn)
 sign(g,'↑  Exit   Elevators',-8.699,y+2.565,-5.126,2.664,.318,-turn)
 sign(g,'↑  Exit   Bennett Av',1.328,y+2.697,-5.345,2.226,.331,-turn)
}
function crossing(g,A){
 const {C,M:y,P,railZ:z,landingHalf:a,flightX,insideRail:i,outsideRail:o,flight,run,runAt}=A
 const {X,R,group}=g
 X(C,y-.183,z,15.266,.366,a*2,0xb2a48f,stone)
 X(C-7.645,y+1.759,z,.143,3.521,a*2+.118,chalk,tile)
 X(C-7.567,y+1.76,z,.061,1.781,3.359,dark,tile)
 X(C-7.512,y+1.76,z,.073,1.61,3.169,0x111717,cement)
 ceiling(g,C-7.627,C+7.627,z-a,z+a,y+3.386)
 sign(g,'A   Downtown & Brooklyn',C-4.423,y+2.681,z,2.693,.364,turn)
 sign(g,'A   To 207 Street',C+4.191,y+2.681,z,2.681,.365,-turn)
 for(let s of D){
   const b=z+a*s
   X(C,y+.051,b,2*i,.111,.122,iron,chrome)
   X(C,y+1.148,b,2*i,.083,.071,dark,chrome)
   for(let j=-31;j<=31;j++)X(C+j*.158,y+.603,b,.029,1.064,.036,iron,chrome)
   for(let h of [2.668,3.264])X(C,y+h,b,2*i,.277,.173,cementWhite,cement)
   // Sight lines through the steel balustrade between the two stairs.
   for(let side of D){
     const dx=C+side*flightX
     X(C+side*7.451,y+.578,b,.429,1.171,.189,iron,chrome)
     X(C+side*4.974,y+1.662,b,.212,3.42,.231,cementWhite,tile)
     sign(g,side>0?'A   Uptown   207 St   ↓':'A   Downtown & Brooklyn   ↓',dx,y+2.484,b,2.113,.293,s>0?PI:0)
     for(let j=0;j<=24;j++){
       const d=j<12?j*flight/12:j===12?flight:run-flight+(j-13)*flight/12
       const w=j===12?run-flight*2:flight/12,t=d+w*.5,Y=runAt(t)
       X(dx,Y-.179,b+s*t,o-i,.358,w-.002,0xa49c8a,cement)
       X(dx,Y+.006,b+s*(d+w-.043),o-i-.092,.013,.074,j%12===0?amber:0x625b4c,cement)
     }
     const line=[0,flight,run-flight,run]
     for(let d of [i,o]){
       const x=C+side*d
       for(let j=1;j<line.length;j++){
         const A=line[j-1],B=line[j],m=(A+B)*.5,l=B-A,start=runAt(A),end=runAt(B),v=atan2(start-end,l)
         const h=(start+end)*.5
         X(x,h+.421,b+s*m,.122,1.028,hypot(l,start-end),chalk,tile,1,0,v*s)
         X(x,h+.925,b+s*m,.138,.114,hypot(l,start-end),steel,chrome,1,0,v*s)
         R(x-side*(d===o?.129:-.129),start+.839,b+s*A,x-side*(d===o?.129:-.129),end+.839,b+s*B,.036,steel,chrome)
         X(x,h-.389,b+s*m,.135,.743,hypot(l,start-end),iron,cement,.76,0,v*s)
       }
     }
     X(C+side*6.239,P+1.274,b-s*.102,2.74,2.792,.19,chalk,tile)
     X(dx,P+1.36,b+s*.016,2.006,1.716,.084,dark,cement)
   }
 }
}

function vaults(g,A){
 const {X,R,face}=g,{P,C,N,S,railZ:z,landingHalf:ah,run}=A
 const left=z-ah-run-1.226,right=z+ah+run+1.226
 const roof=(k,a,b)=>{
   const at=(t,y)=>[C+k*3.832+3.832*cos(t),P+2.578+1.195*sin(t),y]
   for(let i=0;i<22;i++){
     const u=i*PI/22,v=(i+1)*PI/22
     face(at(u,a),at(u,b),at(v,b),at(v,a),0xb4aca0,cement,.859)
   }
 }
 // The shallower pair of longitudinal barrels stops at the cross passage.
 for(let k of D){
   roof(k,N,left);roof(k,right,S)
   for(let b of [left,right]){
     const at=(t,h)=>[C+k*3.832+3.832*cos(t),h?A.M+3.421:P+2.577+1.195*sin(t),b]
     for(let i=0;i<22;i++){
       const u=i*PI/22,v=(i+1)*PI/22
       face(at(u,0),at(v,0),at(v,1),at(u,1),cementWhite,cement,.631)
     }
   }
   if(k<0)X(C+k*7.679,A.M+.972,z,.182,5.11,right-left,cementWhite,tile)
   else for(let t of D)X(C+k*7.679,A.M+.972,z+t*(ah+run*.5+.613),.182,5.11,run+1.226,cementWhite,tile)
 }
 for(let s of D){
   const w=ah+run+1.226,a=z+s*ah,b=z+s*w
   X(C,A.M+3.469,(a+b)*.5,15.459,.167,abs(b-a)+.082,cementWhite,cement)
   for(let i=1;i<=3;i++){
     const p=a+s*(i-.301)*abs(b-a)/3
     X(C,A.M+3.125,p,15.221,.563,.284,cementWhite,cement)
     for(let d of D)light(g,C+d*5.876,A.M+2.681,p,2.931)
   }
 }
 const pitch=(S-N)/33
 for(let j=0;j<33;j++){
    const x=C,b=N+pitch*(j+.5),a=P+2.381
    X(x,P+.481,b,.412,4.119,.473,0x55544c,cement)
    X(x,a-.156,b,.476,.675,.827,0x7e776b,cement)
    X(x,P-.889,b,.488,.664,.623,iron,cement)
    if(j===32)continue
    const left=b+.228,right=b+pitch-.228
    const point=(i,t,h)=>[x+i*.195,h?a+.289:P+1.336+sin(t)*1.193,b+pitch*.5+cos(t)*(pitch*.5-.209)]
    for(let m=0;m<10;m++){
      const u=m*PI/10,v=(m+1)*PI/10
      face(point(-1,u,0),point(-1,v,0),point(1,v,0),point(1,u,0),0x565149,cement,.426)
      for(let s of D)face(point(s,u,0),point(s,u,1),point(s,v,1),point(s,v,0),0x82796e,cement,.87)
    }
 }
}
function rails(g,A){
 const {P,C,N,S}=A,{X}=g
 const a=(N+S)*.5,l=S-N
 X(C,P-1.313,a,7.645,.147,l+48,0x2a2b29,cement,.681)
 for(let s of D){
   const x=C+s*1.983
   for(let h of D){
     X(x+h*.75,P-1.054,a,.081,.179,l+48,iron,chrome)
     X(x+h*.75,P-.964,a,.094,.044,l+48,steel,chrome)
     X(x+h*.75,P-1.161,a,.155,.039,l+48,rust,chrome)
   }
   X(x-s*1.277,P-.887,a,.171,.134,l+48,0x443a36,chrome)
   for(let t=N-12;t<S+12;t+=.635)X(x,P-1.187,t,2.889,.119,.188,0x544338,cement)
   for(let j of D){
     const z=j<0?N:S,v=z+j*11.739
     X(x,P+.991,z+j*23.481,4.417,4.658,.145,0x020505,cement)
     X(x,P+2.86,v,4.153,.257,23.721,0x262727,cement)
     X(C+s*3.789,P+.671,v,.121,4.637,23.717,0x2a2722,cement)
     if(s<0)X(C,P+.755,v,.16,4.934,23.798,dark,cement)
     for(let m=0;m<4;m++){
        X(C+3.342*s,P+1.144,z+j*(1.7+m*5.586),.139,.303,.16,m===0?red:0xe9de8f,bulb,m===0?2.513:.191)
     }
   }
 }
}
function platform(g,A,s){
 const {X,R,face}=g,{P:y,C,N,S,railZ:z,landingHalf,run,benchZ}=A
 const mid=(N+S)*.5,len=S-N,edge=C+s*3.687,x=C+5.661*s,wall=C+7.592*s
 const t=s<0?turn:-turn
 X(x,y-.487,mid,3.948,.974,len,plate,stone)
 X(edge+s*.322,y+.014,mid,.591,.029,len-.159,0xefbc34,warning)
 X(edge+s*.019,y-.076,mid,.057,.214,len-.17,0xf6d071,cement)
 X(edge+s*.197,y-.743,mid,.197,.341,len-.143,0x444844,cement)
 X(x,y+1.313,N-.063,3.972,2.724,.123,0x888178,tile)
 X(x,y+1.313,S+.063,3.972,2.724,.123,0x888178,tile)
 for(let j of [N,S]){
   X(C+s*5.798,y+1.112,j,1.133,2.216,.193,0x28302f,chrome)
   X(C+s*5.798,y+2.264,j,1.231,.169,.201,0x4e4a3e,chrome)
 }
 // Recessed white tile mosaics and curved concrete returns, with
 // alternating full station number and small infill on the short bays.
 const count=33,pitch=len/count,w=pitch*.499
 X(wall+s*.096,y+1.314,mid,.181,2.677,len,chalk,tile)
 X(wall-s*.023,y+.104,mid,.139,.216,len,iron,glaze)
 for(let j=0;j<count;j++){
   const v=N+pitch*(j+.5),mg=abs(z-v)
   X(wall-s*.079,y+1.194,v-w,.267,2.471,.331,cementWhite,cement)
   X(wall-s*.133,y+1.194,v-w,.192,2.103,.213,chalk,tile)
   if(mg<9.8)continue
   const p=(t,b)=>[wall-s*.173,y+(b?2.769:2.094+.563*sin(t)),v+(w-.161)*cos(t)]
   for(let i=0;i<9;i++){
      const a=i*PI/9,b=(i+1)*PI/9
      face(p(a,0),p(a,1),p(b,1),p(b,0),cementWhite,cement)
   }
   const long=mg<15.84
   if(long||j%3!==1){
     const W=long?3.846:.917,H=long?.519:.711
     X(wall-s*.032,y+1.506,v,.063,H+.154,W+.186,dark,tile)
     g.print(long?'190-OVERLOOK TER.':'190',wall-s*.069,y+1.513,v,W,H,t,.873)
     for(let k of D)X(wall-s*.029,y+1.508,v+k*(w*.744),.053,.103,.339,dark,tile)
   }else{
     X(wall-s*.033,y+1.429,v,.06,.344,.692,0x131a1b,tile)
     g.print('190  ST',wall-s*.071,y+1.435,v,.551,.152,t,.824)
   }
   if(j%5===3){
      X(wall-s*.129,y+1.316,v+1.686,.198,1.74,1.106,steel,chrome)
      X(wall-s*.243,y+1.316,v+1.686,.041,1.61,1.019,dark,cement)
      X(wall-s*.278,y+1.274,v+1.686,.025,1.271,.873,cream,bulb,.61)
      g.print('Information',wall-s*.296,y+1.997,v+1.686,.917,.141,t)
      for(let j=0;j<9;j++)X(wall-s*.302,y+1.598-.095*j,v+1.547,.022,.031,.409,iron,glaze)
   }
 }
 for(let a of [wall-s*.78,edge+s*.073]){
   X(a,y+2.479,mid,.128,.126,len,iron,chrome)
   R(a-s*.091,y+2.513,N,a-s*.091,y+2.513,S,.044,steel,chrome)
 }
 for(let i=0;i<46;i++){
   const v=N+(i+.5)*len/46
   if(abs(v-z)<11.294)continue
   const x=C+s*5.256
   light(g,x,y+3.057,v,3.799,turn)
   for(let j of D)R(x,y+3.109,v+j*1.688,x,y+3.872,v+j*1.688,.018,iron,chrome,5)
   if(i%6===4){
     sign(g,s<0?'A   Downtown & Brooklyn':'A   To 207 Street',C+5.36*s,y+2.42,v,2.776,.324)
     sign(g,s<0?'A   Downtown & Brooklyn':'A   To 207 Street',C+5.36*s,y+2.42,v-.1,2.776,.324,PI)
     for(let n of D)X(C+s*5.361+n*1.077,y+2.927,v-.045,.034,.792,.037,iron,chrome)
   }
 }
 for(let b of benchZ){
   const x=C+s*6.885
   X(x,y+.404,b,.526,.119,3.378,oak,cement)
   for(let j=0;j<5;j++)X(x+s*.235,y+.549+.086*j,b,.071,.073,3.386,oak,cement)
   for(let j=-2;j<=2;j++){
      X(x,y+.285,b+j*.794,.149,.487,.059,iron,chrome)
      X(x,y+.575,b+j*.794,.449,.049,.047,iron,chrome)
      X(x+s*.218,y+.649,b+j*.794,.047,.636,.038,iron,chrome)
   }
   const v=b<z-.1?b+3.926:b-3.581
   X(wall-s*.168,y+1.146,v,.26,1.852,.387,steel,chrome)
   X(wall-s*.326,y+1.567,v,.063,.279,.336,blue,chrome)
   X(wall-s*.322,y+2.074,v,.113,.083,.364,0x3798e8,bulb,2.016)
   g.print('HELP POINT',wall-s*.367,y+1.84,v,.341,.061,t)
 }
}
function build(k,A){
 const {phases}=k
 const upper=kit(k,1),lower=kit(k,3),tracks=kit(k,4),link=kit(k,2)
 phases(function topHall(){hall(upper,A,true)},function archway(){porch(upper,A)},
   function liftFloor(){hall(lower,A,false)},function fareGates(){ticketHall(lower,A)},
   function pedestrianLink(){passage(link,A)},function crossover(){crossing(lower,A)},
   function arcade(){vaults(tracks,A)},function railbed(){rails(tracks,A)},
   function downtown(){platform(tracks,A,-1)},function uptown(){platform(tracks,A,1)})
}
function prepareView(group,eye,site){
 const [x,z]=site.toLocal(eye.x,eye.z),y=eye.y
 const under=y<40.5
 const bins=group.userData.fw||(group.userData.fw=group.children.filter(m=>m.material?.userData?.fw>0))
 const rooms=[true,!under,under||x>62&&x<129&&abs(z+37)<20,under&&x<98,under&&x<9]
 for(const m of bins)m.visible=rooms[m.material.userData.fw]
}
window.IND190={build,prepareView,signs}
})()
