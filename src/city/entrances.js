// Ordinary MTA access points. The custom stations own their own architecture
// and circulation. Survey rows, masks and limitations in research/entrances.md.
;((host)=>{
'use strict'
const {sin,cos,abs,max,min,PI}=Math,H=PI/2
function stationLabel(g,row,lift,bryant){
 const [raw,routes,open]=row
 const tokens=(routes||'').trim().split(/\s+/).filter(Boolean)
 const title=raw.replace(/\bSt\b/g,'Street').replace(/\bAv\b/g,'Avenue').replace(/\bSq\b/g,'Square')
 const name=bryant?'42 St-Bryant Park Station':title.length>34?raw.split('/')[0]:title
 const W=512,f='#fcfaf4'
 g.fillStyle='#0b0e0e';g.fillRect(0,0,W,160)
 g.fillStyle=f;g.fillRect(10,12,W-20,4)
 g.textAlign='left';g.font='bold 47px Arial'
 g.fillText(name+(name.length<=18?' Station':''),21,64,470)
 const subtitle=lift?'Elevator':bryant?'Across 42 St for 7':open?'':'Exit Only'
 if(bryant&&tokens[0]==='7')tokens.shift()
 const pitch=min(56,(subtitle?318:471)/max(1,tokens.length))
 for(let i=0;i<tokens.length;i++){
   const t=tokens[i],x=17+(i+.5)*pitch,y=106
   const id=['123','456','7','ACE','BDFM','NQRW','JZ','G','L','S'].findIndex(a=>a.includes(t))
   g.fillStyle=id===5?"#f3e8bf":"#25525b";g.fillRect(x-pitch*.42,y-pitch*.43,pitch*.84,pitch*.86)
   g.fillStyle=id===5?'#14130b':f;g.font='bold '+Math.round(.701*pitch)+'px Arial';g.textAlign='center'
   g.fillText(t,x,y+pitch*.247,pitch*.8)
 }
 if(subtitle){
   g.fillStyle=f;g.font='bold 32px Arial';g.textAlign='right'
   g.fillText(subtitle,487,116,154)
 }
}
function atlas(T,entries,eco){
 const rows=new Map()
 for(const p of entries)if(!rows.has(p.key))rows.set(p.key,p)
 const c=document.createElement('canvas'),g=c.getContext('2d')
 const scale=eco?.5:1
 c.width=512*scale;c.height=160*scale*(1+rows.size)
 g.scale(scale,scale)
 let i=0
 for(const p of rows.values()){
   g.save();g.translate(0,i++*160);stationLabel(g,p.row,p.lift,p.bryant);g.restore()
   p.sign=[.009,1-(160*i-6)/(160*(rows.size+1)),.982,148/(160*(rows.size+1))]
 }
 for(const p of entries)p.sign=rows.get(p.key).sign
 g.translate(0,160*rows.size)
 g.fillStyle='#111416';g.fillRect(0,0,512,160);g.fillStyle='#f6f4eb';g.textAlign='left';g.font='bold 64px Arial'
 g.fillText('Subway',17,102,180)
 g.textAlign='center';g.font='bold 44px Arial';g.fillText('Elevator',383,95)
 g.lineWidth=6;g.strokeStyle='#f6f4eb'
 g.strokeRect(217,62,36,47)
 g.beginPath()
 for(let x of [226,244]){
   const y=x===226?28:48,d=x===226?1:-1
   g.moveTo(x,y+d*22);g.lineTo(x,y)
   g.moveTo(x-7,y+8*d);g.lineTo(x,y);g.lineTo(x+7,y+8*d)
 }
 g.stroke()
 const texture=new T.CanvasTexture(c);texture.anisotropy=4;texture.colorSpace=T.SRGBColorSpace
 return {texture,sub:[.016,.14/(1+rows.size),.394,.72/(1+rows.size)],lift:[.404,.12/(1+rows.size),.569,.78/(1+rows.size)]}
}
// In the mouth frame, p.x increases down the stair, p.y goes across it,
// and the eye ray advances by d for each metre descended. Find the first
// horizontal tread mathematically. A ray looking uphill may reach a riser
// earlier. Side walls cap either test at the edges of the opening.
const header=`
varying vec3 enWhere;
varying vec3 enLook;
varying float enKind;
float enHash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);
 return fract((a.x+a.y)*a.z);
}
float enLine(float u,float size,float width){
 return 1.-smoothstep(size-width,size+width,abs(u));
}
vec3 enStairs(vec3 at,vec3 look,float px){
 vec2 p=vec2(1.945-at.x,at.z);
 vec2 d=vec2(-look.x,look.z)/max(.0001,-look.y);
 float run=.285,rise=.168,W=.652,L=3.89;
 float end=(d.x>0.?L-p.x:p.x)/max(.00001,abs(d.x));
 float wall=(W-sign(d.y)*p.y)/max(.00001,abs(d.y));
 float n=1.+floor(p.x/max(.0001,run-rise*d.x));
 float stepDepth=n*rise;
 float face=(p.x-(n-1.)*run)/max(.00001,-d.x);
 if(d.x>-.0001)face=100.;
 float contact=min(stepDepth,face);
 float t=min(min(wall,end),contact);
 vec2 q=p+t*d;
 float edge=W-abs(q.y);
 float lamp=smoothstep(.72,1.79,t);
 float light=exp(-1.26*t)+.057*lamp;
 float grain=enHash(floor(q*vec2(318.,297.)+t*154.))-.5;
 float width=clamp(px*.72,.0015,.128);
 vec3 result;
 if(contact<=min(wall,end)){
   float a=q.x-(n-1.)*run;
   float wear=.72+.28*cos(8.1*q.y)+.33*grain+.09*enHash(vec2(n,n*.134));
   float rim=enLine(a-.018,.018,width);
   float line=enLine(a-.026,.004,width);
   float rib=enLine(abs(a-.071)-.011,.003,width);
   float joint=enLine(q.y,.003,width);
   float crack=enLine(a-run,.009,width);
   float stain=smoothstep(.0,.25,edge);
   if(face<stepDepth){
     float y=t-(n-1.)*rise;
     result=vec3(.089,.088,.077)*(.41+.38*stain)*(1.-.68*enLine(y,.031,width));
     result+=vec3(.141,.109,.081)*enLine(y-.026,.007,width);
   }else{
     result=vec3(.224,.21,.176)*wear*(.48+.52*stain);
     result=mix(result,vec3(.363,.372,.346),rim*.68);
     result*=1.-.43*line-.46*rib-.57*crack-.36*joint;
   }
 }else{
   vec2 wallUV=vec2(wall<end?q.x:q.y,t);
   vec2 cell=wallUV/vec2(.29,.149);
   vec2 gap=abs(fract(cell+.5)-.5)*vec2(.29,.149);
   float seam=enLine(min(gap.x,gap.y),.003,width);
   float stain=enHash(floor(cell))-.5;
   float dado=1.-smoothstep(.28,.29,t);
   float base=smoothstep(-.03,.22,q.x*rise/run-t+.094);
   result=mix(vec3(.337,.334,.284),vec3(.115,.126,.105),dado);
   result*=.686+.153*stain+.133*grain-.279*seam-.242*(1.-base);
   if(end<wall){
      result*=.43;
      if(d.x>0.){
        result*=1.-smoothstep(.39,1.37,t)*.9;
        result+=vec3(.51,.54,.51)*enLine(t-.706,.043,width)*step(abs(q.y),.531);
      }
   }
 }
 result*=light*(.762+.238*smoothstep(.0,.29,min(edge,min(q.x,L-q.x))));
 // Continue the stainless rails below grade as ray/line intersections.
 for(int i=0;i<2;i++){
   float side=i==0?-.578:.578;
   vec2 a=vec2(.58947*p.x-.918,p.y-side);
   vec2 b=vec2(.58947*d.x-1.,d.y);
   float along=clamp(-dot(a,b)/max(.00001,dot(b,b)),0.,t);
   vec2 delta=a+along*b;
   float r=length(delta);
   float rail=(1.-smoothstep(.024-width,.024+width,r))*step(along,t-.001)*step(.00005,along);
   float shine=exp(-abs(delta.x-.008)*171.);
   result=mix(result,vec3(.244,.243,.217)*(.59+1.28*shine)*exp(-.91*along),rail);
 }
 return max(vec3(.0038),result);
}
`
function material(T,atlas,k){
 const mat=new T.MeshStandardMaterial({map:atlas.texture,vertexColors:true,roughness:.63,metalness:.19})
 mat.customProgramCacheKey=()=>'nyc-survey-stairs-v2'
 mat.onBeforeCompile=sh=>{
   sh.vertexShader='attribute vec4 enBasis;attribute vec4 enFrame;varying vec3 enWhere;varying vec3 enLook;varying float enKind;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    enWhere=enFrame.xyz;enKind=enFrame.w;
    vec3 incoming=position-cameraPosition;
    vec2 lens=vec2(dot(incoming.xz,vec2(enBasis.x,-enBasis.y)),dot(incoming.xz,enBasis.yx));
    enLook=vec3(lens.x,incoming.y-dot(lens,enBasis.zw),lens.y);
   `)
   sh.fragmentShader=header+sh.fragmentShader.replace('#include <map_fragment>',`
     float enRole=floor(enKind+.5);
     float enAA=max(length(dFdx(enWhere)),length(dFdy(enWhere)));
     vec2 enPos=vec2(enWhere.x+enWhere.z*.876,enWhere.y+enWhere.z*.592);
     float enGrit=enHash(floor(enPos*331.))-.5;
     float enAge=1.-smoothstep(.003,.043,enAA);
     if(enRole==1.)diffuseColor*=texture2D(map,vMapUv);
   `).replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 enLight=vec3(0.);
     if(enRole==2.||enRole==5.){
        enLight=enStairs(enWhere,enLook,enAA);
        if(enRole==5.){
           float ribs=sin(enWhere.z*919.);
           float hit=enLine(abs(enWhere.z)-.535,.028,enAA);
           enLight*=vec3(.74,.827,.912)*(.91+.091*ribs*enAge);
           enLight+=hit*vec3(.114,.065,.0)*smoothstep(.17,1.37,enWhere.x);
        }
        diffuseColor.rgb=vec3(0.);
     }else if(enRole==1.){
        diffuseColor.rgb*=1.+.071*enGrit*enAge;
        enLight=diffuseColor.rgb*.275;
     }else if(enRole==3.){
        enLight=diffuseColor.rgb*.53;
        #ifdef CITY_LIGHT_CLOCK
          float glaze=smoothstep(.312,.832,max(enLight.g,enLight.r)*1.881);
          enLight*=1.+mix(5.91,2.33,glaze)*nxCycle.x;
        #endif
     }else{
        float enBase=1.-smoothstep(.034,.218,enWhere.y);
        float enStain=enHash(floor(enPos*vec2(31.,3.71)))-.5;
        float enChip=smoothstep(.72,.99,enGrit+enStain)*enAge;
        diffuseColor.rgb*=1.+(.28*enGrit+.102*enStain)*enAge-.313*enBase;
        if(enRole==4.){
           float y=enWhere.y;
           float hair=enHash(vec2(floor(y*729.),.18));
           diffuseColor.rgb*=.814+.14*hair*enAge+.169*cos(enWhere.x*8.7+y*.63);
        }else if(enRole==0.){
           diffuseColor.rgb+=vec3(.092,.058,.033)*enChip;
        }
     }
   `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=enLight;')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=enRole==4.?.284:enRole==3.?.224:enRole==2.?1.:roughnessFactor;')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=enRole==4.?.59:enRole==2.?0.:metalnessFactor;')
   k.night?.clock(sh)
 }
 return mat
}

host.CityEntrances=function CityEntrances(k){
 const T=k.T||host.THREE
 const cache=new Map(),geos={
   box:new T.BoxGeometry(),panel:new T.PlaneGeometry(),
   spire:new T.CylinderGeometry(.63,1,1,10,1,true),
   top:new T.SphereGeometry(1,12,4,0,PI*2,0,H),
   bottom:new T.SphereGeometry(1,12,4,0,PI*2,H,H),
   head:new T.SphereGeometry(1,5,3),
   cap:new T.SphereGeometry(1,8,2,0,PI*2,0,H),
   ball:new T.SphereGeometry(1,8,5)
 }
 for(let n of [5,6,8,10,12])geos[n]=new T.CylinderGeometry(1,1,1,n,1,true)
 const stats={stairs:0,lifts:0,cells:0,triangles:0}
 let glazing
 const v=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion(),M=new T.Matrix4()
 const normal=new T.Matrix3(),vec=new T.Vector3(),col=new T.Color()
 const byGroup=new Map()
 function fit(p){
   const {x,z,c,s,lift}=p
   const h=(a,b)=>k.height?.(x+c*a+s*b,z-s*a+c*b)||0
   const clamp=y=>max(-.178,min(.178,y))
   p.sx=lift?0:clamp((h(2,0)-h(-2,0))*.25)
   p.sz=lift?0:clamp((h(0,.71)-h(0,-.71))/1.42)
   // Align the top with the highest local relief under the stair mouth.
   // Extend the granite footing through any residual change of grade.
   let high=-Infinity
   for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
      const a=i*(lift?.272:.512),b=j*(lift?.88:.746)
      high=max(high,h(a,b)-p.sx*a-p.sz*b)
   }
   p.y=high
 }
 // Each job exclusively owns its scratch while suspended. Reuse a single
 // bounded page. The final BufferAttributes always get independent storage.
 let spare=null
 function tile(records,group,detail){
   stage(records,group,detail,false).next()
 }
 function* stage(records,group,detail,sliced=true){
   let started=sliced?performance.now():0
   if(byGroup.has(group))dispose(group)
   const objects=[]
   for(let [x,z,type,angle,row] of records||[]){
     const lift=type==='lift'
     if(!lift&&type!=='subway')continue
     if(!lift&&host.Landmarks?.broadwayBridge?.maskEntrance?.(x,z,row[0]))continue
     if(!lift&&host.Landmarks?.fortWashington?.maskEntrance?.(x,z,row[0]))continue
     // The two stairs at the northwest corner point away from the lift.
     // Bind this design only to the three Sixth Avenue survey slots.
     const bryant=row[0]==='42 St-Bryant Pk/5 Av'&&abs(x+711.6)<1.1&&abs(z+3825.4)<12.4
     if(bryant&&!lift&&z> -3820)angle+=PI
     const p={x,z,c:cos(angle),s:sin(angle),lift,bryant,row,key:type+'|'+row.join('|')+(bryant?'|tower':'')}
     fit(p);objects.push(p)
   }
   if(!objects.length)return
   const fine=!detail&&!k.eco,signs=atlas(T,objects,!fine)
   const work=spare||{}
   spare=null
   let {P,C,N,UV,F,I,R}=work,count=0,size=0,highest=0,committed=false
   function grow(old,Type,n){
      const a=new Type(n)
      if(old)a.set(old)
      return a
   }
   function reserve(n){
      P=grow(P,Float32Array,n*3)
      C=grow(C,Uint16Array,n*3)
      N=grow(N,Int8Array,n*3)
      UV=grow(UV,Uint16Array,n*2)
      F=grow(F,Float32Array,n*4)
      R=grow(R,Int16Array,n*4)
   }
   const panes=[]
   let now
   function put(g,paint,role=0,uv){
      const {x,y,z,s,c,sx,sz}=now,idx=count
      const {position:a,normal:b,uv:u}=g.attributes
      if(!F||F.length<4*(count+a.count))reserve(F?F.length/2:4096)
      const indices=g.index.array
      if(!I||I.length<size+indices.length)I=grow(I,Uint32Array,I?I.length*2:8192)
      const e=M.elements
      let color=cache.get(paint)
      if(!color){col.setHex(paint);color=[col.r,col.g,col.b].map(q=>Math.round(65535*q));cache.set(paint,color)}
      const cs=Math.round(32767*c),sn=Math.round(32767*s)
      const slopeX=Math.round(32767*sx),slopeZ=Math.round(32767*sz)
      normal.getNormalMatrix(M)
      const pt=a.array,no=b.array,t=u.array,mt=normal.elements
      for(let i=0;i<a.count;i++,count++){
         const iv=i*3,j=pt[iv],l=pt[iv+1],f=pt[iv+2]
         const X=e[0]*j+e[4]*l+e[8]*f+e[12]
         const Y=e[1]*j+e[5]*l+e[9]*f+e[13]
         const Z=e[2]*j+e[6]*l+e[10]*f+e[14]
         const v=count*3,o=count*4,w=count*2
         P[v]=x+X*c+Z*s;P[v+1]=y+X*sx+Z*sz+Y;P[v+2]=z-X*s+Z*c
         F[o]=X;F[o+1]=Y;F[o+2]=Z;F[o+3]=role
         R[o]=cs;R[o+1]=sn;R[o+2]=slopeX;R[o+3]=slopeZ
         const a0=no[iv],b0=no[iv+1],c0=no[iv+2]
         const ny=mt[1]*a0+mt[4]*b0+mt[7]*c0
         const nx=mt[0]*a0+mt[3]*b0+mt[6]*c0-sx*ny
         const nz=mt[2]*a0+mt[5]*b0+mt[8]*c0-sz*ny
         const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
         N[v]=Math.round(127*(nx*inv*c+nz*inv*s))
         N[v+1]=Math.round(127*(ny*inv))
         N[v+2]=Math.round(127*(nz*inv*c-nx*inv*s))
         C[v]=color[0];C[v+1]=color[1];C[v+2]=color[2]
         if(uv){
            UV[w]=Math.round(65535*(uv[0]+t[i*2]*uv[2]))
            UV[w+1]=Math.round(65535*(uv[1]+t[i*2+1]*uv[3]))
         }else UV[w]=UV[w+1]=0
      }
      for(let j=0;j<indices.length;j++){
         const n=idx+indices[j]
         if(n>highest)highest=n
         I[size++]=n
      }
   }
   function item(g,x,y,z,w,h,d,m,r=0){
      M.makeScale(w,h,d);M.setPosition(x,y,z);put(g,m,r)
   }
   const box=(...a)=>item(geos.box,...a)
   const tube=(x,y,z,r,h,m,n=8,role=0)=>item(geos[n],x,y,z,r,h,r,m,role)
   function rod(x,y,z,X,Y,Z,r,m,n=6,role=0,square=false){
     v.set(X-x,Y-y,Z-z)
     const len=v.length()
     q.setFromUnitVectors(up,v.normalize())
     M.compose(v.set((x+X)/2,(y+Y)/2,(z+Z)/2),q,vec.set(r,len,r))
     put(square?geos.box:geos[n],m,role)
   }
   function face(x,y,z,angle,w,h,m){
      M.makeRotationY(angle).scale(v.set(w,h,1)).setPosition(x,y,z)
      put(geos.panel,0xffffff,1,m)
   }
   const body=0x26342f,shadow=0x141b19,black=0x111518,steel=0xb8b9b3,bright=0xebe8dd,base=0x545754
   function elevator(p){
     box(0,.109,0,2.198,.908,1.785,base)
     box(0,1.491,0,2.163,2.842,1.765,0x354442)
     box(0,2.922,0,2.234,.206,1.839,shadow)
     box(0,3.037,0,2.207,.034,1.817,0x808782,4)
     for(const side of [-1,1]){
        const angle=side>0?0:PI,z=a=>side*a
        box(0,2.518,z(.888),2.112,.66,.057,black)
        face(0,2.518,z(.92),angle,2.075,.607,p.sign)
        box(0,1.139,z(.888),1.461,2.163,.056,shadow)
        for(const s of [-1,1]){
           box(.342*s,1.111,z(.907),.663,2.087,.028,steel,4)
           box(.755*s,1.103,z(.884),.103,2.207,.086,0x89928f,4)
           box(s*1.042,1.422,z(.858),.113,2.827,.118,0x717673,4)
           if(fine){
              box(s*.344,1.731,z(.922),.49,.544,.008,0x47514e)
              box(s*.344,1.73,z(.927),.448,.499,.005,0x182b30)
              box(s*1.083,1.513,.427*side,.019,2.336,.824,0x15262b)
              box(s*1.095,1.513,.428*side,.012,2.304,.794,0x354d51)
           }
        }
        box(0,1.286,z(.922),.896,.346,.008,black)
        face(0,1.286,z(.929),angle,.846,.327,signs.lift)
        box(0,.017,z(.902),1.522,.103,.049,0x858883,4)
        box(z(.892),1.078,z(.891),.132,.392,.042,steel,4)
        box(z(.892),1.123,z(.913),.101,.108,.009,shadow)
        item(geos.ball,z(.892),1.123,z(.917),.029,.029,.012,0xe0ebec,3)
        box(z(.892),1.236,z(.916),.064,.017,.003,0xf5da75,3)
        box(side*1.092,2.54,0,.04,.589,1.729,black)
        face(side*1.115,2.54,0,H*side,1.655,.49,p.sign)
        if(fine){
           box(0,2.2,z(.918),1.312,.024,.011,0xffebc1,3)
           for(let i=0;i<8;i++)box(0,2.867+i*.018,z(.904),1.974,.007,.044,0x5b615d,4)
        }
     }
   }
   // One Bryant Park. The two stairs and the elevator keep their exact
   // ground reservations. Only the glass roof extends over the gaps.
   // See the two Td 2018 street studies in research/midtownWalk.md.
   const capY=25.034
   function bryantGlass(p){
     const {x,y,z,c,s,sx,sz,lift}=p
     const beam=0xb5c0bf,tie=0x637171,W=lift?1.09:2.029,D=lift?.884:.737
     const end=(u,v,fin=0)=>capY-y-sx*u-sz*v+fin
     const pt=(u,h,v)=>[x+u*c+v*s,y+h+sx*u+sz*v,z-u*s+v*c]
     const sheet=(a,b,c,d)=>panes.push(...a,...b,...c,...a,...c,...d)
     const top=(u,v)=>pt(u,end(u,v),v)
     sheet(top(-W,-D),top(-W,D),top(W,D),top(W,-D))
     p.cap=[top(-W,-D),top(-W,D),top(W,-D),top(W,D)]
     if(!lift){
       box(0,-.094,0,4.213,.283,1.555,base)
       // Preserve the archive's corner order on the grade-conforming
       // opening, even where the southern stair descends in reverse.
       if(z> -3820)M.makeRotationFromEuler(new T.Euler(-H,PI,0,'YXZ'))
       else M.makeRotationX(-H)
       M.scale(v.set(3.89,1.304,1)).setPosition(0,.054,0)
       put(geos.panel,0x000000,2)
       box(2.026,.037,0,.164,.067,1.351,0xe5b42d)
       box(-2.017,.712,0,.125,1.39,1.471,tie,4)
       sheet(pt(-W,1.34,-D),top(-W,-D),top(-W,D),pt(-W,1.34,D))
       const high=end(1.964,0,-.78)
       box(1.96,high,0,.083,.49,1.345,black)
       face(2.006,high,0,H,1.31,.424,p.sign)
       box(1.949,high-.262,0,.063,.017,1.237,0xfff0bf,3)
     }
     for(let side of [-1,1]){
       const v=D*side,V=(D-.057)*side
       const bottom=lift?3.055:.287
       if(!lift){
         box(0,.126,v*.937,4.166,.321,.156,0xa09a8c)
         box(0,.283,v*.937,4.156,.061,.163,0xb6b4a7)
         const d=.567*side
         rod(1.878,.934,d,.207,-.049,d,.027,steel,8,4)
         rod(1.878,.934,d,1.981,.934,d,.027,steel,8,4)
         rod(1.981,.94,d,1.981,.398,d,.026,steel,8,4)
         box(.818,end(.818,v,-.731),v+side*.021,1.545,.447,.042,black)
         face(.818,end(.818,v,-.731),v+side*.046,side>0?0:PI,1.531,.439,p.sign)
         for(let h of [1.125,1.68])box(0,h,v+side*.004,4.043,.009,.005,0xe1ebe5)
         if(fine)for(let j=-11;j<=11;j++)for(let h of [1.125,1.68])
           box(j*.172,h,v+side*.009,.029,.027,.005,bright)
       }
       sheet(pt(-W,bottom,v),top(-W,v),top(W,v),pt(W,bottom,v))
       const n=lift?2:3
       for(let j=0;j<=n;j++){
         const u=(2*j/n-1)*(W-.065),h=end(u,V,-.112)
         box(u,(h+bottom)*.5,V,.085,h-bottom,.107,beam,4)
         if(fine){
           box(u,(h+bottom)*.5,v,.021,h-bottom,.013,steel,4)
           for(const level of lift?[h-.137]:[.554,2.016,h-.137])
             box(u,level,v+side*.019,.067,.066,.039,tie,4)
         }
         if(side===1){
           box(u,end(u,0,-.149),0,.083,.127,2*D-.099,beam,4)
           if(fine)box(u,end(u,0,-.219),0,.032,.009,2*D-.275,0xffe5bf,3)
         }
       }
       rod(-W,end(-W,V,-.179),V,W,end(W,V,-.179),V,.083,beam,6,4,true)
       rod(-W,end(-W,v,-.012),v,W,end(W,v,-.012),v,.022,tie,6,4,true)
     }
   }
   function canopy(p){
     // Second Avenue Q escalator mouths and combined stair/escalator
     // entries use the steel-and-glass family within the same curb slot.
     const {x,y,z,c,s,sx,sz}=p
     function pane(a,b,d,e){
       for(const [u,h,v] of [a,b,d,a,d,e])panes.push(x+u*c+v*s,y+h+sx*u+sz*v,z-u*s+v*c)
     }
     const trim=0x69787a,night=0x162230,bend=t=>1.316+1.866*Math.sin(t*.5*PI)
     const deck=t=>-2.018+4.047*(1.-Math.cos(t*H))
     const S=fine?15:9
     box(0,-.094,0,4.213,.283,1.555,base)
     M.makeRotationX(-H).scale(v.set(3.89,1.304,1)).setPosition(0,.054,0)
     put(geos.panel,0x000000,5)
     box(2.026,.04,0,.164,.054,1.351,steel,4)
     box(1.968,.069,0,.042,.006,1.274,0xffbd1d)
     box(-2.017,.715,0,.142,1.358,1.494,body)
     box(-2.096,.851,0,.029,.446,1.241,black)
     face(-2.114,.851,0,-H,1.185,.412,signs.sub)
     for(let sign of [-1,1]){
       let Z=sign*.708
       box(0,.252,Z,4.166,.398,.132,0x3b4045)
       box(0,.461,Z,4.156,.049,.137,steel,4)
       box(0,1.236,Z,4.123,.095,.114,trim,4)
       box(0,1.298,Z,4.122,.042,.117,0x499fca,3)
       rod(1.886,.932,.578*sign,.214,-.049,.578*sign,.045,shadow,10)
       rod(1.887,.927,.578*sign,1.997,.744,.578*sign,.045,shadow,10)
       item(geos.ball,1.891,.918,.578*sign,.05,.05,.05,shadow)
       rod(1.998,.747,.578*sign,1.998,.349,.578*sign,.045,shadow,10)
       for(let i=0;i<3;i++){
         const x=1.915-i*1.359,y=1.316+1.866*Math.sqrt(1.-((x-2.029)/4.047)**2)
         box(x,y*.501,Z,.079,y,.086,trim,4)
         if(fine)box(x+.034,y*.519,Z+sign*.049,.031,y*.943,.009,steel,4)
       }
       box(.749,.839,.75*sign,2.149,.65,.055,black)
       face(.749,.839,.783*sign,sign===1?0:PI,2.127,.619,p.sign)
       for(let i=0;i<S;i++){
         const A=deck(i/S),B=deck((i+1)/S),Y=bend(i/S),V=bend((i+1)/S)
         rod(A,Y,Z,B,V,Z,.114,steel,6,4,true)
         if(fine)rod(A,Y,Z+.06*sign,B,V,Z+.06*sign,.019,0x3289b4,6,3)
         if(!(i%3)&&sign>0)box(A,Y,0,.043,.067,1.41,trim,4)
         if(sign>0)pane([A,Y,-.712],[A,Y,.712],[B,V,.712],[B,V,-.712])
         pane([A,.435,Z],[A,Y,Z],[B,V,Z],[B,.435,Z])
       }
     }
     box(1.968,2.923,0,.113,.489,1.485,night)
     face(2.029,2.929,0,H,1.232,.436,signs.sub)
     box(1.958,2.674,0,.112,.024,1.348,0xf9efc8,3)
   }
   function stairs(p){
     if(p.row[1]==='Q')return canopy(p)
     const entry=p.row[2],alt=((Math.round(p.x*10)^Math.round(10*p.z))>>>0)%7
     const iron=[0x164738,0x265845,0x205443,0x1b4c37,0x154935,0x274e43,0x1a513c][alt]
     const edge=alt%2?0x396854:0x2c604e,metal=0x909996
     const lamp=entry?0x0f8e57:0xc42526
     box(0,-.094,0,4.213,.283,1.555,base)
     M.makeRotationX(-H).scale(v.set(3.89,1.304,1)).setPosition(0,.054,0)
     put(geos.panel,0x000000,2)
     box(2.026,.037,0,.164,.067,1.351,0xe5b42d)
     if(fine)for(let x of [1.971,2.018,2.065])box(x,.071,0,.005,.005,1.282,0xae8329)
     const column=(x,z,front)=>{
       box(x,.689,z,.112,1.134,.114,iron)
       box(x,.169,z,.145,.272,.143,iron)
       box(x,.313,z,.157,.038,.156,edge)
       box(x,1.158,z,.139,.055,.143,iron)
       box(x,1.234,z,.154,.042,.156,edge)
       if(!front){item(geos.cap,x,1.257,z,.067,.065,.067,iron);return}
       tube(x,1.491,z,.061,.502,iron)
       tube(x,1.701,z,.092,.049,edge)
       item(geos.spire,x,1.77,z,.099,.135,.099,iron)
       tube(x,1.839,z,.093,.034,iron,10)
       if(fine){
          tube(x,1.327,z,.079,.038,edge)
          tube(x,1.282,z,.088,.077,iron)
          tube(x,1.74,z,.099,.018,0x112f24)
          for(const dx of [-1,1])for(const dz of [-1,1])tube(x+.039*dx,1.492,z+.039*dz,.009,.311,edge,5)
          item(geos.bottom,x,1.968,z,.146,.149,.146,0xeeeeda,3)
          item(geos.top,x,1.968,z,.146,.149,.146,lamp,3)
          tube(x,1.966,z,.151,.027,iron,12)
          tube(x,1.982,z,.149,.008,edge,12)
       }else item(geos.ball,x,1.968,z,.145,.148,.145,lamp,3)
     }
     for(let side of [-1,1]){
       const z=.71*side
       box(0,.148,z,4.171,.215,.134,iron)
       box(0,.074,z,4.192,.073,.15,body)
       box(0,.252,z,4.127,.039,.143,edge)
       box(0,1.164,z,4.088,.086,.119,iron)
       box(0,1.204,z,4.092,.023,.133,edge)
       for(let end of [-2.01,-.146])column(end,z,false)
       column(1.962,.636*side,true)
       const bars=fine?12:6
       for(let i=1;i<=bars;i++){
          let pos=-2.01+i*1.864/(bars+1)
          box(pos,.686,z,.03,.912,.031,iron)
          box(-.146+i*2.124/(bars+1),.686,z,.03,.912,.031,iron)
       }
       if(fine){
          for(let y of [.363,1.026])box(-1.035,y,z,1.941,.039,.061,iron)
          for(let i=0;i<4;i++){
             const x=-1.914+.431*i
             for(let dir of [-1,1])rod(x,.686-.325*dir,z+side*.017,x+.421,.686+.325*dir,z+side*.017,.025,edge,6,0,true)
          }
       }
       // The enamel sign sits on two shallow spacers outside the pickets.
       const front=side===1?0:PI
       box(.904,.819,.75*side,1.955,.61,.05,black)
       face(.904,.82,.779*side,front,1.922,.579,p.sign)
       const post=.578*side
       rod(1.881,.934,post,.214,-.049,post,.025,steel,8,4)
       rod(1.887,.936,post,1.985,.936,post,.025,steel,8,4)
       rod(1.969,.936,post,1.969,.799,post,.025,steel,8,4)
       rod(1.969,.799,post,1.969,.799,.66*side,.024,steel,6,4)
       if(fine){
          for(let x of [.632,1.809])rod(x,.934+.59*(x-1.881),post,x,.934+.59*(x-1.881),z,.016,metal)
          for(let s of [-1,1]){
            box(.899,.819+.226*s,.677*side,1.962,.031,.027,body)
            for(let x of [-.032,1.838])item(geos.head,x,.819+.277*s,.781*side,.009,.009,.005,metal)
          }
          item(geos.head,1.881,.934,post,.026,.026,.026,steel,4)
          item(geos.head,1.969,.936,post,.026,.026,.026,steel,4)
          item(geos.head,1.969,.799,post,.026,.026,.026,steel,4)
       }
     }
     box(-2.014,.148,0,.143,.211,1.35,iron)
     box(-2.014,1.16,0,.122,.091,1.375,iron)
     box(-2.014,1.204,0,.139,.023,1.37,edge)
     for(let j=-4;j<=4;j++)box(-2.014,.711,j*.141,.034,.893,.034,iron)
     box(-2.063,.839,0,.074,.48,1.225,black)
     face(-2.105,.839,0,-H,1.183,.451,signs.sub)
   }
   try{
     for(const p of objects){
       if(sliced&&performance.now()-started>=.63){yield;started=performance.now()}
       now=p
       if(p.lift)elevator(p)
       if(p.bryant)bryantGlass(p)
       else if(!p.lift)stairs(p)
     }
     if(objects.some(o=>o.bryant)){
       const slots=objects.filter(o=>o.bryant).sort((a,b)=>a.z-b.z)
       // Suspended glass over the through paths. Clip at the piers, with
       // no extra collision or lower panels across walking routes.
       for(let i=1;i<slots.length;i++){
         const a=slots[i-1],b=slots[i]
         if(a.lift===b.lift)continue
         const [l,r]=a.cap,[u,v]=b.lift?b.cap.slice(2):[b.cap[1],b.cap[0]]
         const at=(p,q,t)=>p.map((x,j)=>x+(q[j]-x)*t)
         for(let j=0;j<5;j++){
           const m=(j+.004)/5,n=(j+.996)/5
           const p=at(l,u,m),q=at(r,v,m),rr=at(r,v,n),s=at(l,u,n)
           panes.push(...p,...q,...rr,...p,...rr,...s)
           for(const [x,z] of [[p,s],[q,rr]]){
             const d=[x[0],x[1]-.093,x[2]],e=[z[0],z[1]-.093,z[2]]
             panes.push(...x,...z,...e,...x,...e,...d)
           }
         }
       }
     }
     if(sliced&&performance.now()-started>=.44)yield
     const G=new T.BufferGeometry()
     for(let [name,a,n,norm] of [['position',P,3],['normal',N,3,true],['color',C,3,true],['uv',UV,2,true],['enFrame',F,4],['enBasis',R,4,true]])
        G.setAttribute(name,new T.BufferAttribute(a.slice(0,count*n),n,!!norm))
     G.setIndex(new T.BufferAttribute(highest>=65535?I.slice(0,size):new Uint16Array(I.subarray(0,size)),1))
     G.computeBoundingSphere()
     const m=material(T,signs,k),mesh=new T.Mesh(G,m)
     mesh.name='RAIL · street entrances';mesh.castShadow=true;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
     group.add(mesh)
     // The survey batch is already in world metres. Follow the same local
     // cross-slope as each globe, and release the lights with its mesh.
     if(k.night)for(const p of objects){
        const lamp=(x,y,z,color,gain,kind)=>k.night.fixture(mesh,p.x+x*p.c+z*p.s,
           p.y+x*p.sx+y+z*p.sz,p.z-x*p.s+z*p.c,color,gain,kind)
        if(p.lift){
           for(let side of [-1,1])lamp(0,2.146,side*.969,0xffedcd,.523,'sign')
        }else if(p.bryant||p.row[1]==='Q'){
           lamp(1.958,2.63,.0,0xffedc8,.886,'store')
        }else{
           for(let side of [-1,1])lamp(1.962,1.968,.636*side,p.row[2]?0x8ce8b0:0xff8d76,.279,'lantern')
        }
     }
     if(panes.length){
        if(!glazing){
           glazing=new T.MeshStandardMaterial({roughness:.19,metalness:.25,color:0x82b5c0,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false})
           glazing.forceSinglePass=true
        }
        const glass=new T.BufferGeometry()
        glass.setAttribute('position',new T.Float32BufferAttribute(panes,3));glass.computeVertexNormals()
        const skin=new T.Mesh(glass,glazing)
        skin.matrixAutoUpdate=false;skin.name=objects.some(o=>o.bryant)?'RAIL · Bryant Park glazing':'RAIL · Second Avenue glazing'
        mesh.add(skin)
     }
     const lifts=objects.filter(o=>o.lift).length
     const totals={stairs:objects.length-lifts,lifts,cells:1,triangles:size/3+panes.length/9}
     for(const key in totals)stats[key]+=totals[key]
     byGroup.set(group,{mesh,objects,totals})
     committed=true
   }finally{
      if(!committed)signs.texture.dispose()
      if(F&&I&&F.length<=4*65536&&I.length<=131072&&(!spare||spare.F.length<F.length))spare={P,C,N,UV,F,I,R}
   }
 }
 function blocked(x,z,r=.138){
   for(const {objects} of byGroup.values())for(let p of objects){
      let a=x-p.x,b=z-p.z
      if(abs(a)>3+r||abs(b)>3+r)continue
      const u=abs(a*p.c-b*p.s)-(p.lift?1.098:2.097)
      const v=abs(a*p.s+b*p.c)-(p.lift?.923:.778)
      if(u<r&&v<r&&(u<=0||v<=0||u*u+v*v<r*r))return true
   }
   return false
 }
 function dispose(group){
   if(!group){
      for(const g of byGroup.keys())dispose(g)
      for(const g of Object.values(geos))g.dispose()
      glazing?.dispose();glazing=null
      cache.clear();spare=null;return
   }
   const item=byGroup.get(group)
   if(!item)return
   const {mesh,totals}=item
   byGroup.delete(group)
   mesh.removeFromParent();mesh.geometry.dispose()
   for(const o of mesh.children)o.geometry.dispose()
   const m=mesh.material;m.map.dispose()
   if(k.retire)k.retire(m);else m.dispose()
   for(const key in totals)stats[key]-=totals[key]
 }
 return {tile,stage,dispose,blocked,stats}
}
})(window)

