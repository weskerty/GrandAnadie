// 375 Pearl Street. Exterior supplement for the Brooklyn Bridge views.
;(()=>{
'use strict'
const {floor,round,max,min,sin,cos,atan2,hypot,abs,PI}=Math
const ink=0x22252b,shade=0x3d4042,charcoal=0x595c5e,concrete=0xa9a399,limestone=0xe3dbce,metal=0x9ca6ac,burnished=0x74828a
const buff=[0xe1dbcf,0xdbd4c8,0xded8d0,0xe3dcd3,0xd7d2ca]
const signs=new WeakMap()
const sheets=new WeakMap()
// Upper office faces. A folded stainless sill sits outside each line of
// glass. Diagonal members appear behind the panes, with a small parallax
// offset as the camera approaches the facade or descends from the roof.
function glazing(k){
   if(sheets.has(k.shared))return sheets.get(k.shared)
   const mat=new k.T.MeshStandardMaterial({roughness:.31,metalness:.22})
   mat.name='375 Pearl • fourteen curtain wall floors'
   mat.customProgramCacheKey=()=> '375 Pearl curtain wall 1'
   mat.onBeforeCompile=s=>{
     const declarations='varying vec3 pearlPos,pearlAxis;varying vec2 pearlUv;\n'
     s.vertexShader=declarations+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       pearlPos=(modelMatrix*vec4(position,1.)).xyz;
       pearlAxis=mat3(modelMatrix)*normal;
       pearlUv=uv;
     `)
     s.fragmentShader=declarations+`
       float pearlHash(vec2 p){
          vec3 a=fract(p.xyx*vec3(.132,.191,.283));
          a+=dot(a,a.yzx+47.739);
          return fract((a.x+a.z)*a.y);
       }
       float pearlBar(float c,float r,float aa){
          return 1.-smoothstep(r-aa,r+aa,c);
       }
     `+s.fragmentShader.replace('#include <map_fragment>',`
        vec2 grid=pearlUv,p=fract(grid),ds=fwidth(grid);
        vec3 axis=normalize(pearlAxis),eye=normalize(cameraPosition-pearlPos);
        vec3 tangent=vec3(axis.z,0.,-axis.x);
        float cosine=clamp(dot(eye,axis),.001,1.);
        vec2 slope=vec2(-dot(eye,tangent),-eye.y)/max(.117,cosine);
        float fresnel=pow(1.-cosine,4.);
        float key=pearlHash(floor(grid)+floor(pearlPos.xz*.003));
        float dusk=pearlHash(floor(grid*.333)+37.);
        float shine=1.-smoothstep(.47,1.24,length(ds));
        vec3 ray=reflect(-eye,normalize(axis+.022*(key-.5)*tangent));
        float h=smoothstep(.002,.559,ray.y);
        vec3 sky=mix(vec3(.412,.669,.857),vec3(.175,.401,.648),h);
        vec3 environment=mix(vec3(.082,.126,.177),sky,smoothstep(-.147,.181,ray.y));
        #ifdef CITY_LOCAL_GLASS
          if(distance(cameraPosition,pearlPos)<219.)
             environment=mirrorVista(pearlPos,axis,slope,environment,sky,.81);
        #endif
        vec2 inside=grid+slope*vec2(.407,.125);
        float truss=abs(1.-abs(fract(inside.x*.1666667)*2.-1.)-fract(inside.y));
        float crossbar=pearlBar(truss,.047,.004+.352*fwidth(inside.y)+.117*fwidth(inside.x));
        float posts=pearlBar(abs(fract(inside.x*.3333333+.5)-.5),.033,.001+.151*fwidth(inside.x));
        float member=mix(.117,max(crossbar,posts),shine);
        float tint=.091+key*.094+dusk*.163;
        vec3 view=mix(vec3(.017,.069,.093),vec3(.346,.482,.512),member*.71+tint*.35);
        float blind=step(.901,dusk)*smoothstep(.384+.438*key,.408+.438*key,p.y)*shine;
        view=mix(view,vec3(.327,.364,.351),blind*.62);
        vec3 pane=mix(view,environment*vec3(.541,.774,.864),.428+.38*fresnel);
        vec2 seam=min(p,1.-p);
        float lite=pearlBar(seam.x,.019,.001+.374*ds.x);
        float fin=pearlBar(seam.y,.024,.001+.429*ds.y);
        float spandrel=smoothstep(.887,.921,p.y);
        pane*=.93+.22*key-.274*spandrel*shine;
        pane=mix(pane,vec3(.033,.073,.103),shine*max(lite,fin)*.93);
        pane=mix(pane,vec3(.447,.527,.589),pearlBar(abs(p.y-.981),.012,.001+.415*ds.y)*shine);
        diffuseColor.rgb*=pane;
     `).replace('#include <normal_fragment_maps>',`
        normal=normalize(normal+mat3(viewMatrix)*(tangent*(key-.5)*.027*shine));
     `).replace('#include <opaque_fragment>',`
        #ifdef CITY_INTERIOR
          // Only the fourteen floors of curtain wall admit inside light.
          // Keep the diagonal bracing and deep external sills in relief.
          if(nxCycle.x>.0){
             float address=375.+dot(floor(axis.xz*16.+.5),vec2(7.,13.));
             vec3 room=nxRecess(vec3(grid,address),axis,eye,.916,fresnel,ds);
             vec2 openPane=nxOpening(grid+vec2(.0,.044),vec2(.952,.849),ds);
             float shade=(1.-.86*member)*(1.-.36*blind)*(1.-.094*key);
             outgoingLight+=room*vec3(.832,.967,1.063)*shade*openPane.x*openPane.y;
          }
        #endif
        #include <opaque_fragment>
     `)
     window.CityLocalGlass?.(k,s,true)
     k.night?.rooms(s)
   }
   sheets.set(k.shared,mat)
   return mat
}
// Long narrow limestone panels carry muted vertical weathering. Match the
// metric joint pitch on the blank east wall and on the deep slot returns.
function mortar(k){
   if(k.shared.pearlStone)return k.shared.pearlStone
   const {T}=k,r=k.rng(374889),map=k.tex(256,384,(c,w,h)=>{
      c.fillStyle='#8b8174';c.fillRect(0,0,w,h)
      for(let i=0;i<8;i++)for(let j=0;j<6;j++){
         const x=i*32,y=j*64,v=round(226+r()*24)
         c.fillStyle='rgb('+v+','+v+','+(v-2)+')';c.fillRect(x+.37,y+.31,31.35,63.27)
         c.fillStyle='#fffefabd';c.fillRect(x+.44,y+.57,31.36,.968)
         c.fillStyle='#78644944';c.fillRect(x+.17,y+62.63,31.32,1.18)
      }
      for(let i=0;i<1407;i++){
         c.fillStyle=i%2?'#4f3d2110':'#fff9ea65'
         c.fillRect(r()*w,r()*h,r()*.77+.271,r()*34+.21)
      }
      for(let i=0;i<871;i++){
         c.fillStyle='#6b62561a';c.fillRect(r()*w,r()*h,r()*3.31+.6,r()*1.16+.29)
      }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/8.382,1/12.649)
   return k.shared.pearlStone=new T.MeshStandardMaterial({map,roughness:.786,vertexColors:true})
}
function lettering(k){
   if(signs.has(k.shared))return signs.get(k.shared)
   const map=k.tex(384,96,(c,w,h)=>{
      c.font='italic 900 88px Arial';c.textBaseline='alphabetic'
      const chars='verizon'
      c.scale(371/(c.measureText(chars).width-28),1)
      let x=7
      for(const letter of chars){
         c.fillStyle='#1e1819';c.fillText(letter,x+1.7,76.3)
         c.fillStyle=letter==='z'?'#ae1b24':'#25272b';c.fillText(letter,x,72.5)
         x+=c.measureText(letter).width-4
      }
   })
   const logo=new k.T.MeshStandardMaterial({map,alphaTest:.411,roughness:.57})
   k.night?.tint(logo,'sign',.817)
   signs.set(k.shared,logo)
   return logo
}
// Indexing follows the sixteen-edge ring from the CityGML conversion.
// 6 is the broad, blind riverward shear wall. 14 is the much wider
// perforated core on the City Hall axis. Their roofs rise independently.
const divisions=[5,5,0,5,9,0,0,0,3,5,0,5,4,0,12,0]
const offices={1:[0,.441],3:[.294,1],4:[0,1],8:[0,1],9:[0,.714],11:[.513,1]}
const flue=[0,1,3,4,8,9,11,12,14]
const louver={1:[.093,.445],3:[.031,.481],4:[.361,.987],6:[.212,.593],8:[.081,.501],14:[.117,.744]}
// The ground-level windows span uninterrupted rooms behind the mullions.
// Side reveals, ceiling slots and floor joints are ray intersections in
// metres. The slate wall and cafe shelf are original illustrations.
function shopWindow(k){
   if(k.shared.pearlShops)return k.shared.pearlShops
   const {T}=k,r=k.rng(374183)
   const atlas=k.tex(672,392,(c,w,h)=>{
      function rect(x,y,W,H,color){c.fillStyle=color;c.fillRect(x,y,W,H)}
      function label(text,x,y,font,col,max){
         c.textAlign='center';c.font=font;c.fillStyle=col;c.fillText(text,x,y,max)
      }
      const spruce=['#324333','#667846','#759054','#4d6e34','#7b8567','#567047']
      rect(0,0,w,196,'#ad9479');rect(0,196,w,196,'#73533e')
      for(let i=0;i<39;i++){
        rect(17.1*i,0,16.8,196,i%3?'#a77756':'#a3714e')
        rect(17.1*i,196,1.24,196,'#513929')
      }
      rect(20,5,258,184,'#31462c')
      for(let i=0;i<1546;i++){
         const x=19+r()*257,y=6+r()*181,h=2+r()*7
         c.beginPath();c.ellipse(x,y,h*.437,h,r()*PI,0,2*PI);c.fillStyle=spruce[floor(r()*6)];c.fill()
      }
      rect(302,0,296,196,'#e7dfc9')
      for(let i=0;i<3;i++)rect(302+i*98,0,1.5,196,'#b2a693')
      rect(605,18,43,168,'#38373b')
      rect(607,21,39,161,'#706661')
      rect(626,21,2,161,'#494035')
      label('375   PEARL',448,84,'600 19px Arial','#715947',171)
      rect(398,97,99,1,'#ac9678')
      label('M A N H A T T A N',448,111,'9px Arial','#806854',153)
      const coffee=['#ba9366','#886132','#e6ca9c','#e8ded0','#4f7564','#c18959']
      for(let i=0;i<4;i++){
         const x=31+i*151
         rect(x,210,144,69,'#151b1a')
         label(['COFFEE','ESPRESSO','ICED','TEA'][i],x+72,225,'bold 9px Arial','#fff8ed',123)
         for(let j=0;j<6;j++){
            const y=231+j*7
            rect(x+8,y,40+r()*39,1.45,'#bcbbae')
            rect(x+114,y,17,1.45,'#f5ead6')
         }
      }
      for(let j=0;j<3;j++){
         const y=312+j*29
         rect(18,y,640,5,'#ba9b70');rect(17,y+5,642,2,'#3c2d24')
         for(let i=0;i<35;i++){
            if(r()>.888)continue
            const x=i*18+28,h=11+r()*11
            rect(x,y-h,12,h,coffee[floor(r()*6)]);rect(x+2,y-h+3,8,3,'#ecdec8')
            rect(x+3,y-h*.32,6,1.2,'#967252')
         }
      }
   })
   const mat=new T.ShaderMaterial({
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),room:{value:atlas}},fog:true,
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       varying vec3 pearlSite;
       varying vec3 pearlNormal;
       varying vec2 pane;
       void main(){
          pearlSite=(modelMatrix*vec4(position,1.)).xyz;
          pearlNormal=normalize(mat3(modelMatrix)*normal);
          pane=uv;
          vec4 mvPosition=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*mvPosition;
          #include <logdepthbuf_vertex>
          #include <fog_vertex>
       }
     `,
     fragmentShader:`
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       varying vec3 pearlSite,pearlNormal;
       varying vec2 pane;
       uniform sampler2D room;
       float seam(float t){return abs(fract(t+.5)-.5);}
       void main(){
         #include <logdepthbuf_fragment>
         vec3 N=normalize(pearlNormal),D=normalize(cameraPosition-pearlSite),T=vec3(N.z,0.,-N.x);
         float facing=clamp(dot(D,N),.06,1.);
         vec2 slope=-vec2(dot(T,D),D.y)/facing;
         float cafe=step(1.,pane.x);
         vec2 size=vec2(mix(13.342,9.34,cafe),3.804);
         vec2 site=(pane-vec2(cafe,0.))*size;
         vec2 hit=(step(vec2(0.),slope)*size-site)/(slope+vec2(.000002));
         float depth=mix(5.121,3.116,cafe);
         float t=min(depth,min(hit.x,hit.y));
         vec2 p=site+t*slope;
         vec2 cell=vec2(clamp(p.x/size.x,.005,.995),.5*clamp(p.y/size.y,.021,.978)+.5*(1.-cafe));
         vec3 wall=texture2D(room,cell).rgb;
         float tile=min(seam(p.x*1.11),seam(t*.741));
         vec3 floorColor=mix(vec3(.271,.223,.167),vec3(.113,.072,.039),cafe);
         vec3 stone=floorColor*(.65+.34*smoothstep(.0,.023,tile));
         float slot=1.-smoothstep(.021,.056,seam(p.x*.664));
         float can=1.-smoothstep(.043,.071,length(vec2(seam(p.x*.537),seam(t*.622))));
         vec3 ceiling=mix(vec3(.54,.423,.299),vec3(2.9,2.3,1.7),max(can,slot*step(.28,t)));
         vec3 end=mix(vec3(.281,.191,.125),vec3(.071,.055,.048),cafe);
         end*=.74+.26*smoothstep(.021,.061,seam(t*.881));
         vec3 view=t==depth?wall:t==hit.x?end:slope.y>0.?ceiling:stone;
         view*=.866-.111*(1.-cafe)*t/depth;
         // Millwork before the back wall. Its edge slides across the rear
         // face as the angle changes.
         float bar=mix(2.745,1.792,cafe);
         vec2 q=site+bar*slope;
         float h=mix(1.186,1.013,cafe);
         if(bar<t&&q.y<h&&q.x>size.x*.343&&q.x<size.x*.854){
            float strip=mix(.74,1.,smoothstep(.012,.062,seam(q.x*8.)));
            view=vec3(.253,.152,.081)*strip;
            if(q.y>h-.117)view=vec3(.682,.627,.57);
            if(q.y<.144)view*=.27;
         }
         vec2 point=site+slope*2.;
         float bulb=length(vec2(seam(point.x*.48)/.48,point.y-2.75));
         if(t>2.){
             view*=1.-.68*step(2.792,point.y)*step(seam(point.x*.48),.006);
             view+=vec3(3.7,2.82,1.663)*exp(-18.*bulb);
             view=mix(view,vec3(1.87,1.31,.779),1.-smoothstep(.126,.165,bulb));
         }
         vec3 sky=vec3(.476,.594,.698);
         vec3 street=mix(vec3(.163,.181,.179),sky,smoothstep(-.25,.84,slope.y));
         #ifdef CITY_LOCAL_GLASS
            street=mirrorVista(pearlSite,N,slope,street,sky,.93);
         #endif
         float fresnel=.207+.62*pow(1.-facing,3.);
         #ifdef CITY_INTERIOR
            street=nxOutside(street);
            view=nxDisplay(view,375.+cafe,.11);
         #endif
         vec3 color=mix(view,street*vec3(.768,.902,.941),fresnel);
         float base=smoothstep(.02,.312,site.y);
         color*=.697+.259*base;
         gl_FragColor=vec4(color,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }
     `
   })
   window.CityLocalGlass?.(k,mat,true)
   k.night?.emission(mat)
   const panes=[0,1].map(i=>{
      const sheet=new T.PlaneGeometry(),u=sheet.attributes.uv
      if(i)for(let j=0;j<u.count;j++)u.setX(j,u.getX(j)+1)
      return sheet
   })
   return k.shared.pearlShops={mat,panes}
}
// Coordinates relative to the centre of the east wall. Keep both door
// sightlines and the uninterrupted sidewalk outside the planting strips.
const beds=[
   [-38.261,-.322,6.214,1.944,1],[-24.227,-.546,6.844,2.034,2],
   [-15.907,1.925,5.834,1.753,0],[1.332,3.016,4.201,1.236,0],
   [15.746,-.263,5.041,1.983,0]
]
function point(x,z,w,d,th){
   const u=cos(th),v=sin(th)
   return [x+u*w*.5,z+v*d*.5*(.954-.116*u)+u*.177]
}
function block(x,z,eye){
   if(eye>11.25||x< -43.353||x>19.446||z< -2.347||z>4.311)return false
   for(const [u,v,w,d,id] of beds){
      const U=x-u,V=z-v
      if(abs(U)>w*.5+.173)continue
      if(id){
         if(abs(V)<=d*.5+.161||V>d*.5&&V<d*.5+.597&&abs(U)<w*.438)return true
      }else{
         const a=U/(w*.5+.168),b=(V-a*.177)/(d*.5*(.954-.116*a)+.173)
         if(a*a+b*b<1)return true
      }
   }
   return false
}
function plaza({k,B,G,P,R,T,M,fill,near,mid,grade},b){
   if(!mid)return
   const f=b.main
   const Y=(x,z)=>grade(f.x+x*f.c+z*f.s,f.z-x*f.s+z*f.c)
   const trees=[],r=k.rng(9148077)
   const garden=near?window.CityBotanical?.(k,{name:'375 Pearl · East planter',seed:75139,fine:false}):null
   G(f.x,0,f.z,f.a,()=>{
      for(const [x,z,w,d,id] of beds){
         const y=Y(x,z)
         if(id){
            B(x,y+.147,z,w,.547,d,0x8d8980)
            B(x,y+.43,z,w+.057,.119,d+.053,0xb1aba2)
            B(x,y+.493,z,w-.263,.041,d-.269,0x47372c)
            if(near)for(let i=1;i<6;i++){
               const u=x+w*(i/6-.5)
               for(const s of [-1,1])B(u,y+.185,z+s*d*.5,.016,.373,.027,shade)
            }
            const v=z+d*.5+.221
            for(const s of [-1,1]){
               const u=x+s*w*.323
               B(u,y+.242,v,.084,.436,.37,0x565453)
               B(u,y+.397,v,.077,.078,.537,shade)
            }
            B(x,y+.404,v,w*.806,.073,.356,shade)
            const count=near?7:1
            for(let j=0;j<count;j++)B(x,y+.467,v+.489*((j+.5)/count-.5),w*.84,.076,.466/count,0xb1b2b1)
            if(near)for(let s of [-1,1]){
               B(x+s*w*.438,y+.563,v+.04,.058,.346,.058,burnished)
               B(x+s*w*.438,y+.741,v,.062,.054,.373,metal)
            }
            trees.push([x+(id===1?-1.074:1.631),y+.421,z,id===1?6.615:7.882,id===1?2.691:3.103,.178,1,id*1.73])
         }else{
            const path=[],steps=near?24:14
            for(let i=0;i<steps;i++)path.push(point(x,z,w,d,i*2*PI/steps))
            fill(path,y+.153,0x49392d)
            for(let i=0;i<steps;i++){
               const [u,v]=path[i],[a,b]=path[(i+1)%steps],dx=a-u,dz=b-v
               const X=(u+a)*.5,Z=(v+b)*.5,W=hypot(dx,dz),A=atan2(-dz,dx)
               B(X,y+.039,Z,W,.298,.041,burnished,A)
               if(near)B(X,y+.196,Z,W,.027,.058,0xbec0bc,A)
            }
            // Two honed blocks sit in the planting. A rebated base keeps
            // the seat lip from floating on the slight cross slope.
            const X=x+w*.264,Z=z+.153
            B(X,y+.264,Z,w*.302,.292,d*.372,0x847c71,-.162)
            B(X,y+.398,Z,w*.337,.167,d*.41,0xbab3a6,-.162)
            if(near)B(X,y+.477,Z,w*.314,.039,d*.397,0xcecabc,-.162)
         }
         if(!garden)continue
         const n=round(w/.561)
         for(let j=0;j<n;j++)for(const side of [-1,1]){
            const t=((j+.53)/n-.5)*1.791,u=x+t*w*.5
            if(!id&&t>.236)continue
            const v=z+d*(side*(.148+.119*r())*(id?1:Math.sqrt(max(.083,1-t*t))))+(id?0:t*.177)
            const growth=id?.462:.119
            const color=[0x779548,0x7a904d,0x7f8b38,0xa7a74d][(id+j+side+5)%4]
            const plant=id&&side===-1?'laurel':'grass'
            garden.add(plant,u,y+growth,v,.545+r()*.378,.319+r()*.464,color,{foliage:color})
         }
      }
      if(near)k.world?.motion?.t?.planted?.(trees,{name:'375 Pearl · south court'})
      else for(let [x,y,z,h,r] of trees){
         R(x,y,z,x,y+h*.717,z,.086,burnished,5)
         k.sphere(x,y+h*.668,z,r*.663,h*.324,r*.669,0x61754d)
      }
      garden?.flush()
   })
}
function build({k,B,G,P,R,T,m,M,sign,icon,grade,fill,face,levels,near,mid},b,y){
   const height=levels[0][1],roof=levels[5][1]
   const lower=82.611,upper=149.741,cap=17.338
   const dark=0x1c1f25
   const coat=mid?mortar(k):null,glaze=glazing(k)
   const surf=(x,h,z,w,v,c)=>{
      if(w<=.001||v<=.001)return
      if(!mid){P(x,h,z,w,v,c);return}
      k.add(m.tint(c),coat,M.makeScale(w,v,1).setPosition(x,h,z),w,v)
   }
   // Paint each slot and its returns separately, so a far view of the
   // masonry never relies on thin dark panels floating above a backing.
   function ribs(i,w,left,right,lo,hi){
      if(right<=left||hi<=lo)return
      const n=divisions[i],co=n?w/(n+.717):w,thick=mid?.207:0
      const bottom=(lo+hi)*.5,tall=hi-lo
      let a=left
      function pier(u,v,j){
         const span=v-u
         if(span<=.001)return
         const color=buff[(i*11+j*7+13)%buff.length]
         surf((u+v)*.5,bottom,thick,span,tall,color)
         if(mid){
           P(u,bottom,thick*.5,thick,tall,concrete,-PI*.5)
           P(v,bottom,thick*.5,thick,tall,0xb2a99b,PI*.5)
         }
      }
      for(let j=0;j<n;j++){
         const x=co*(j+.5-n*.5),l=max(left,x-.403),r=min(right,x+.403)
         if(r<=l)continue
         pier(a,l,j)
         P((l+r)*.5,bottom,0,r-l,tall,j%4===1?0x30373e:0x222934)
         if(near){
            P((l+r)*.5,bottom,.036,max(.014,r-l-.131),tall,0x272d36)
            const j0=max(1,Math.ceil(lo/4.977))
            for(let t=j0;t*4.977<hi;t++)P((l+r)*.5,t*4.977,.072,r-l,.128,burnished)
         }
         a=r
      }
      pier(a,right,n)
   }
   function panel(i,w){
      const cut=offices[i]
      if(!cut){ribs(i,w,-w*.5,w*.5,cap,height);return}
      const a=w*(cut[0]-.5),b=w*(cut[1]-.5)
      ribs(i,w,-w*.5,w*.5,cap,lower)
      ribs(i,w,-w*.5,a,lower,upper)
      ribs(i,w,b,w*.5,lower,upper)
      ribs(i,w,-w*.5,w*.5,upper,height)
      const n=round((b-a)/1.578),step=(upper-lower)/14,x=(a+b)*.5
      k.add(m.plane,glaze,M.makeScale(b-a,upper-lower,1).setPosition(x,(upper+lower)*.5,mid?.074:0),n,14)
      if(!mid)return
      const depth=mid?.273:0
      for(const u of [a+.043,b-.043])B(u,(lower+upper)*.5,.145,.161,upper-lower,depth,ink)
      for(let j=0;j<=14;j++){
         const v=lower+step*j
         B(x,v,.183,b-a,.157,.344,j===14?ink:metal)
         if(near){
            P(x,v-.119,.316,b-a,.114,ink)
            B(x,v-.011,.397,b-a,.083,.131,0x9fb1b8)
         }
      }
      if(near)for(let j=1;j<n;j++){
         const u=a+(b-a)*j/n
         B(u,(lower+upper)*.5,.092,.074,upper-lower,.062,burnished)
      }
   }
   function grille(a,b,lo,hi){
      const x=(a+b)*.5,h=(lo+hi)*.5,w=b-a,v=hi-lo
      P(x,h,0,w,v,ink)
      if(!mid)return
      for(const u of [a+.073,b-.073])B(u,h,.051,.127,v,.244,shade)
      const cols=round(w/2.367)
      for(let j=1;j<cols;j++)B(a+w*j/cols,h,.068,.082,v,.203,0x434449)
      if(near){
        const rows=round(v/.341)
        for(let j=1;j<rows;j++){
           const y=lo+v*j/rows
           B(x,y,.053,w-.124,.097,.117,j%8?0x323337:0x42454a,0,.39)
        }
      }else for(let j=1;j<5;j++)P(x,lo+v*j*.2,.092,w-.068,.147,0x373738)
   }
   function lowerWall(i,w,Y){
      const [l,r]=louver[i]||[],cut=l!==undefined
      const a=cut?w*(l-.5):0,b=cut?w*(r-.5):0,portal=i===6||i===14
      const floor=portal?Y+4.858:Y-1.411
      if(cut){
         ribs(i,w,-w*.5,a,floor,cap)
         ribs(i,w,b,w*.5,floor,cap)
         grille(a,b,floor,cap)
      }else ribs(i,w,-w*.5,w*.5,floor,cap)
      if(portal)entry(i,w,Y)
      if(mid)B(0,Y+.128,.147,w-.117,.537,.189,shade)
   }
   function crown(){
      // The legacy sign sits on the river-facing wall, well above the
      // roof line from Brooklyn. Vector lettering shares a single cutout.
      const red=k.night?(k.shared.pearlCheck??=k.night.tint(k.mat(0xb91922).clone(),'sign',1.684)):0xb91922
      if(mid)k.night?.wash(coat,'Pearl sign',`
        if(nxStone.y>143.&&nxStone.z>-.8&&abs(nxStone.x)<14.){
           // Trace both strokes in the river wall's own metric frame.
           vec2 p=nxStone.xy-vec2(-6.657,155.213);
           vec2 a=vec2(-2.826,6.207),b=vec2(16.575,4.214);
           float left=length(p-clamp(dot(p,a)/dot(a,a),.0,1.)*a);
           float right=length(p-clamp(dot(p,b)/dot(b,b),.0,1.)*b);
           float back=exp(-1.89*min(left,right));
           float rise=1.-smoothstep(1.,8.,abs(nxStone.y-151.1));
           float cone=1.-smoothstep(7.1,13.78,abs(nxStone.x));
           nxLamp=diffuseColor.rgb*(vec3(.365,.012,.008)*back+
                       vec3(.163,.137,.101)*rise*cone);
        }
      `)
      const mark=(x,v,X,V,t)=>{
         const a=atan2(V-v,X-x)
         B((x+X)*.5,(v+V)*.5,.465,hypot(X-x,V-v)+.191,t,.392,red,0,0,a)
      }
      mark(-9.483,161.42,-6.667,155.213,.862)
      mark(-6.657,155.213,9.918,159.427,.722)
      P(.162,151.599,.627,16.911,4.659,lettering(k))
   }
   function entry(i,w,Y){
      // The reworked lobby faces Pearl Street. Two deep canopies
      // distinguish the public entrance and cafe windows. The opposite
      // side stays predominantly solid, as seen from Centre Street.
      const east=i===6,high=Y+4.858
      surf(0,Y+1.622,-.028,w,6.471,0xa8a098)
      if(!east){
         P(0,Y+2.137,.021,w-.73,4.252,charcoal)
         if(mid)for(let j=-5;j<=5;j++){
            B(j*2.67,Y+2.073,.077,2.395,3.861,.16,shade)
            if(near)for(let t=1;t<=12;t++)P(j*2.67,Y+.239+t*.282,.195,2.215,.023,ink)
         }
         return
      }
      for(const [a,d,shop] of [[-11.874,1.468,false],[2.607,11.947,true]]){
         const x=(a+d)*.5,w=d-a,n=shop?5:7,step=w/n
         P(x,Y+2.131,.056,w,4.321,0x35434a)
         B(x,Y+4.192,.633,w+.219,.463,1.672,ink)
         if(!mid)continue
         B(x,Y+4.331,1.527,w+.23,.112,.16,metal)
         B(x,Y+3.939,1.397,w+.128,.061,.173,0xc9c4ab)
         k.night?.canopy(x,Y+3.868,1.41,w,1.644,0xffddaf,.934)
         if(near){
            const windowSet=shopWindow(k)
            k.add(windowSet.panes[+shop],windowSet.mat,M.makeScale(w,3.804,1).setPosition(x,Y+1.966,.101))
         }
         for(let j=0;j<n;j++){
           const u=a+(j+.5)*step
           if(!near)icon((shop?96:102)+(j+3)%4,u,Y+1.966,.101,step-.013,3.804)
           const X=a+j*step
           B(X,Y+1.948,.137,.114,4.173,.244,0x343b3e)
           if(near){
             P(X,Y+1.95,.272,.025,4.063,metal)
             B(u,Y+2.968,.142,step-.023,.081,.137,shade)
             B(u,Y+.176,.148,step-.023,.181,.152,burnished)
             if(Math.abs(j-(n-1)*.5)<.1){
                B(u,Y+1.528,.167,.091,2.919,.146,shade)
                for(const s of [-1,1]){
                  R(u+s*.151,Y+.863,.346,u+s*.151,Y+1.938,.346,.021,metal,6)
                  for(const H of [.934,1.867])R(u+s*.151,Y+H,.341,u+s*.151,Y+H,.161,.014,ink,5)
                }
             }
           }
         }
         B(d,Y+1.948,.137,.114,4.173,.244,shade)
         B(x,high-.651,1.541,shop?6.104:5.262,.624,.131,shop?0x1f4b3e:shade)
         sign(shop?'STARBUCKS':'375 PEARL',x,high-.625,1.624,shop?5.476:4.477,.493)
      }
      for(const dx of [-12.267,2.017,12.285]){
         const w=dx===2.017?.931:.457
         B(dx,Y+1.793,.116,w,5.701,.876,limestone)
         B(dx,Y+.043,.136,w+.064,.612,.913,concrete)
      }
   }
   function equipment(){
      const plan=j=>{
          const raw=levels[j][2],ring=[]
          for(let t=0;t<raw.length;t+=2)ring.push([raw[t]*.01,raw[t+1]*.01])
          return ring
      }
      fill(b.p,y+height,0x747372)
      for(let j=1;j<=4;j++){
         const ring=plan(j),top=j<3?roof:levels[j][1]
         fill(ring,y+top,concrete)
         for(let i=0;i<ring.length;i++){
            const {x,z,w,a}=face(ring,i)
            G(x,y,z,a,()=>{
               const dark=j>2&&(i===0||i===4)
               if(j===1&&i===1)ribs(14,w,-w*.5,w*.5,height,top)
               else if(dark)grille(-w*.5,w*.5,height,top)
               else surf(0,(height+top)*.5,mid?.201:0,w,top-height,j===1?limestone:0xded9d2)
               if(!mid)return
               B(0,top-.062,.109,w-.046,.193,.318,metal)
               if(j<=2&&i===3){
                  for(let c=-2;c<=2;c++){
                     const u=w*c*.183
                     B(u,top-3.772,.241,w*.158,3.648,.172,shade)
                     if(near)for(let n=-6;n<=6;n++)B(u,top-3.779+n*.241,.351,w*.156,.073,.124,burnished,0,.311)
                  }
               }
            })
         }
         if(!mid||j>=3)continue
         const [x,z]=ring.reduce(([x,z],[a,b])=>[x+a*.25,z+b*.25],[0,0])
         G(x,y+top,z,b.main.a,()=>{
            const d=j===1?3.884:1.693
            for(let t=-2;t<=2;t++){
               const x=t*(j===1?5.024:3.864)
               B(x,.167,0,3.307,.357,d*1.69,burnished)
               B(x,.423,.054,3.042,.262,d*1.413,shade)
               if(near){
                  const r=j===1?1.336:.958
                  for(const v of (j===1?[-1.532,1.532]:[0])){
                     R(x,.496,v,x,.68,v,r,metal,16)
                     R(x,.654,v,x,.729,v,r*.876,dark,16)
                     for(let b=0;b<6;b++)B(x,.76,v,r*1.688,.044,.084,0x838a8c,b*PI/6)
                  }
               }
            }
            for(const s of [-1,1])R(0,.024,d*s,0,.948,d*s,.051,metal,6)
            B(0,.942,0,.109,.097,d*2+.241,metal)
            for(const u of [-11.47,11.47]){
               B(u,.202,-d,.288,.452,.288,ink)
               B(u,.536,-d,.128,.209,.137,0xcf3724)
            }
         })
      }
   }
   function elevation(f){
      const {x,z,a,w,i}=f
      G(x,y,z,a,()=>{
         const Y=grade(x,z)-y
         lowerWall(i,w,Y)
         panel(i,w)
         if(i===6)crown()
         if(mid&&flue.includes(i)){
            B(0,cap-.098,.124,w-.087,.179,.266,burnished)
            if(i!==14)B(0,height-.094,.111,w-.095,.167,.283,burnished)
         }
      })
   }
   if(near&&k.phases){
      for(let start=0;start<b.edges.length;start+=4){
         k.phases(function pearlElevation(){
            for(const f of b.edges.slice(start,start+4))elevation(f)
         })
      }
      k.phases(equipment,function pearlForecourt(){plaza({k,B,G,P,R,T,M,fill,near,mid,grade},b)})
   }else{
      for(const f of b.edges)elevation(f)
      equipment()
      plaza({k,B,G,P,R,T,M,fill,near,mid,grade},b)
   }
   return true
}
window.Pearl375={build,block,beds}
})()
