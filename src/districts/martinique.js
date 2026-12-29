'use strict'
// West end of Korea Way. The hotel façade is the measured 49–51 W 32
// edge of BIN 1083630. The projection for the interior is centred at
// the middle of that edge. +x faces Fifth Avenue and +z faces 32nd.
;(()=>{
if(!window.CityKoreaWay?.fixtures)return
const L=window.Landmarks||={},K=window.CityKoreaWay
const {PI:pi,hypot,sqrt,sin,cos,min,max,round,floor,abs,atan2}=Math
const half=pi*.5,tau=pi*2,S=[-1,1]
const cast=0x221e20,bronze=0xb78345,brass=0xd3a260,steel=0xb5b6b6,granite=0x211f23,cream=0xede3ce,
      pale=0xdad0bc,stone=0xd0c0ad,umber=0x95836c,smoke=0x514a44,ash=0xa8a29b,slate=0x393d42,
      dark=0x181719,walnut=0x322420,grain=0x533629,oak=0xc18653,black=0x111317,silk=0xffebcc,
      warm=0xffe9bc,coral=0x9f4631,green=0x404f36,navy=0x173465
const stage=(k,...tasks)=>{if(k.phases)k.phases(...tasks);else for(let f of tasks)f()}
const smooth=(a,b,x)=>{const v=max(0,min(1,(x-a)/(b-a)));return v*v*(3-2*v)}
const ease=(x,y,a)=>x+(y-x)*a
const sites=new WeakMap(),materials=new WeakMap(),towerGlass=new WeakMap()
const F=.189,turn=-.704,xc=-9.872,zc=-15.556,ri=1.374,ro=3.015,rm=(ri+ro)/2,H=3.883,N=22
const stepPoint=(a,r=rm)=>[xc-sin(a)*r,zc+cos(a)*r]
const stairHeight=n=>H*min(N,max(0,n))/N
const start=zc+rm,landing=zc-rm
const threshold=[
    [2.647,.002],[2.647,-5.251],[10.288,-5.251],[10.288,-25.728],
    [-3.637,-25.728],[-3.637,-21.384],[-13.929,-21.384],
    [-13.929,-11.649],[-3.637,-11.649],[-3.637,-5.251],[-2.647,-5.251],[-2.647,.002]
]
const room=[
   [-3.692,-25.948,10.396,-22.984],[-3.412,-23.111,3.116,-21.487],
   [-3.638,-6.434,-2.903,-5.115],[3.444,-25.747,4.306,-21.211],
   [3.446,-19.62,4.341,-18.189],[3.426,-12.113,4.33,-10.691],[3.397,-6.847,4.398,-5.051],
   [4.213,-6.74,8.957,-5.584],[5.473,-10.351,8.752,-9.207],[8.971,-10.266,10.174,-6.754],
   [6.773,-8.783,7.883,-7.307],[4.679,-10.671,5.359,-9.521],
   [9.171,-18.089,10.223,-12.19],[5.673,-13.422,8.929,-12.231],[5.662,-18.183,8.957,-16.981],
   [5.689,-15.907,7.853,-14.221],[3.598,-13.347,4.537,-12.372],[3.597,-18.021,4.537,-17.023],
   [4.78,-22.874,9.357,-21.889],[8.77,-22.234,9.94,-19.849],
   [-3.694,-10.942,-2.928,-8.026],[-3.706,-21.199,-3.039,-20.537],
   [-14.051,-21.431,-3.568,-20.952],[-13.994,-13.36,-13.312,-11.581]
]
const piers=[-11.398,-18.895]
for(let z of piers)room.push([2.847,z-1.037,3.646,z+1.037])
const outside=[[-4.312,2.717],[4.312,2.717]]
const stairPosts=[[-7.974,landing-.742],[-7.974,landing+.742],[-4.676,landing-.742],[-4.676,landing+.742]]
function attach(k,b,p){
   const id='1083630',vertices=b.members[id]
   if(!vertices)return
   const [x,z]=vertices[4],[u,v]=vertices[3],ry=atan2(z-v,u-x)
   const c=cos(ry),s=sin(ry),X=(u+x)*.5,Z=(v+z)*.5
   p.ignoreBins=[...new Set([...(p.ignoreBins||[]),id])]
   const ring=vertices.slice()
   ring.splice(4,0,...threshold.map(([a,d])=>[X+a*c+d*s,Z-a*s+d*c]))
   p.walls.push(ring.map(([a,d])=>CityGeo.rotate(a-b.x,d-b.z,-b.ry)))
}
function walk(x,z,eye=1.655+F){
   if(x< -13.913||x>10.31||z< -25.736||z>.721)return
   if(z> -5.256&&abs(x)>2.653||x< -3.637&&(z< -21.385||z> -11.649))return
   if(z>.051&&abs(x)>2.489)return
   if(z>.188)return F*smooth(.675,.188,z)
   if(x<=xc){
      const r=hypot(x-xc,z-zc)
      if(r>ri&&r<ro)return F+stairHeight(1+floor(atan2(xc-x,z-zc)*N/pi))
   }else if(eye>F+H+1.047&&x< -4.062&&abs(z-landing)<.915)return F+H
   return F
}
function block(x,z,eye=1.655+F){
   if(z>3.29||x< -14.022||x>10.378||z< -25.79)return false
   if(z>.016){
      for(let [u,v] of outside)if((x-u)**2+(z-v)**2<.517**2)return true
      if(z>.704)return false
   }
   const u=abs(x)
   if(z> -5.396){
      if(u>2.247&&z<.274)return true
      if(z< -4.951&&u>1.116)return true
      if(z> -4.951&&z< -4.688&&u>1.126)return true
      const d=z-turn,r=hypot(x,d)
      if(r<.282)return true
      // The centre shares the rotating leaf angle with the visitor.
      // The outer cylinder has two real open arcs. Fixed curved panes
      // separate it from the two straight side doors.
      if(r>.797&&r<1.245&&u>.481&&abs(d)<.734)return true
      return false
   }
   if(x< -3.395&&z> -21.501&&z< -11.563){
      const r=hypot(x-xc,z-zc)
      if(r<ri+.177)return true
      if(x<=xc&&r<ro+.192){
         if(r>ro-.205)return true
         const h=stairHeight(1+floor(atan2(xc-x,z-zc)*N/pi))
         return abs(h-(eye-1.655-F))>.57
      }
      if(eye>F+H+1.055)return x> -4.524||x<xc||abs(z-landing)>.619
      for(let [a,b] of stairPosts)if((a-x)**2+(b-z)**2<.247**2)return true
   }
   if(z< -5.264&&z> -25.733){
      if(x>10.049||x< -13.692||z< -25.486)return true
      if(x< -3.413&&(z< -21.174||z> -11.861))return true
      if(z> -5.442&&u>1.316)return true
   }
   for(let [a,b,d,e] of room)if(x>a-.159&&x<d+.159&&z>b-.159&&z<e+.159)return true
   return false
}

// Plates carry the pane style in their first texture coordinate. Ordinary
// upper rooms use transoms and different roller-shade heights. Bronze and
// blue bands on the opposite corner reflect the limestone bays across 32nd.
function panes(k){
   let data=towerGlass.get(k.shared)
   if(data)return data
   const T=k.T,art=K.streetArt(k)
   const mat=new T.MeshBasicMaterial()
   mat.name='Broadway · curtain wall'
   mat.userData.noShadow=true
   mat.customProgramCacheKey=()=>'Broadway Curtain Wall 2'
   mat.onBeforeCompile=g=>{
      const h='varying vec3 brPosition; varying vec3 brNormal; varying vec2 brPane;\n'
      g.vertexShader=h+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         brPosition=(modelMatrix*vec4(position,1.)).xyz;
         brNormal=normalize(mat3(modelMatrix)*normal);
         brPane=uv;`)
      g.fragmentShader=h+`
         float brHash(vec2 p){return fract(dot(fract(p*vec2(.384312,.513331)),vec2(48.033,51.933)));}
         float brEdge(float a,float w){float d=.001+min(fwidth(a),.061);return 1.-smoothstep(w-d,w+d,abs(a));}
      `+g.fragmentShader.replace('#include <opaque_fragment>',`
         float type=floor(brPane.x+.00001);
         vec2 u=fract(brPane);
         vec3 n=normalize(brNormal),dx=cross(vec3(0.,1.,0.),n);
         vec3 v=normalize(cameraPosition-brPosition);
         float front=max(.165,dot(n,v));
         vec2 p=vec2(dot(dx,brPosition),brPosition.y-13.72);
         vec2 ray=vec2(-dot(v,dx),-v.y)/front;
         float key=fract(floor(brPane.y)*.38196601125);
         float variation=.153+.757*key;
         vec2 city=(p+ray*(24.21+sin(u.x*3.142)*.091))*vec2(.261,.282);
         city.y+=.01*sin(u.x*7.423+u.y*4.11+variation);
         vec2 unit=fract(city)-.5;
         float roof=14.69+floor(cos(floor(city.x*.137))*.43+2.1)*2.53;
         float sunlit=smoothstep(2.2,10.,city.y+.257*city.x);
         vec3 skyline=mix(vec3(.113,.121,.136),vec3(.369,.324,.266),sunlit);
         float pane=brEdge(unit.x,.277)*brEdge(unit.y,.357);
         float shade=brHash(floor(city+vec2(11.,6.)));
         vec3 view=mix(skyline,vec3(.033,.043,.061)+shade*.066,pane);
         view*=1.-.324*brEdge(unit.y+.39,.033)-.216*brEdge(unit.x,.024)*pane;
         view=mix(view,vec3(.045,.049,.056),1.-smoothstep(1.163,1.736,city.y));
         view=mix(view,vec3(.453,.607,.773),smoothstep(roof-.148,roof+.01,city.y));
         float fresnel=.19+.68*pow(1.-front,2.3);
         float film=1.;
         if(type<2.5){
            vec2 slot=fract(vec2(u.x*2.,u.y*2.));
            float rail=max(brEdge(u.x-.5,.018),brEdge(u.y-.523,.016));
            float edge=max(brEdge(abs(u.x-.5)-.493,.029),brEdge(abs(u.y-.5)-.499,.031));
            vec2 rear=u+ray*vec2(.197,.13);
            vec3 room=mix(vec3(.012,.011,.019),vec3(.094,.083,.066),variation*variation);
            room+=vec3(.189,.136,.083)*brEdge(rear.y-.33-.064*key,.023)*brEdge(rear.x-.672,.055)*smoothstep(.7,.83,key);
            float curtains=brEdge(abs(rear.x-.5)-.477,.086+.153*variation);
            float hatch=cos(89.618*rear.x+3.*sin(2.64*rear.y));
            room=mix(room,vec3(.283,.217,.181)*(.617+.221*hatch),curtains);
            if(type>1.5)room=vec3(.024,.047,.103)*(.88+.23*cos(111.4*rear.x));
            if(type<1.5&&u.y>1.-variation*.817&&key>.53){
               room=mix(room,vec3(.311,.293,.277),.631+.132*cos(u.y*156.2));
            }
            room*=.57+.43*smoothstep(.0,.193,min(.5-abs(u.x-.5),1.-u.y));
            vec3 sash=vec3(.026,.023,.024)+.044*rail*brEdge(u.x-.517,.009);
            outgoingLight=mix(room,view*.852,.153+.52*fresnel);
            outgoingLight=mix(outgoingLight,sash,max(edge,rail));
         }else{
            vec3 box=mix(vec3(.019,.019,.023),vec3(.024,.062,.088),variation);
            vec2 rear=u+ray*.192;
            float fleck=brEdge(rear.y-.774,.014)*brEdge(fract(rear.x*1.957)-.5,.286);
            if(type>4.5){
               if(key>.694&&u.y>1.-key*.75)box=vec3(.317,.292,.261)*(.87+.13*cos(u.y*238.));
               if(key<.53)box+=fleck*vec3(.912,.652,.461)*saturate(2.5*key-.136);
               box*=.496+.514*smoothstep(.015,.329,.5-abs(u.x-.5));
            }else{
               vec2 st=vec2(.543*p.x,p.y*.274)+ray*vec2(.328,.316);
               float ceiling=brEdge(st.y-floor(st.y)-.743,.029)*brEdge(fract(st.x*2.731)-.5,.102);
               ceiling*=.35+.5*brHash(floor(vec2(st.x*2.75,st.y)));
               float vertical=brEdge(fract(rear.x*3.327)-.5,.027);
               box+=vec3(.138,.116,.083)*(.268+.416*rear.y+.118*vertical);
               box*=.439+.651*smoothstep(-.015,.254,.5-abs(rear.x-.5));
               float panel=brEdge(fract(st.x*.873)-.5,.364);
               float bar=brEdge(st.y-.516,.094);
               box=mix(box,vec3(.134,.086,.051)*(.43+bar),.513*panel);
               float beam=brEdge(st.y-.926,.019)+brEdge(st.y-1.359,.031);
               box+=vec3(.623,.492,.308)*(ceiling+.186*fleck+.161*beam);
               float tree=length(vec2((fract(st.x*.817)-.317)*1.53,st.y-.423));
               float leaf=brHash(floor(st*vec2(146.,73.)));
               float shrub=(1.-smoothstep(.141,.254,tree-.048*leaf))*smoothstep(.01,.137,st.y);
               float planter=brEdge(fract(st.x*.817)-.317,.117)*brEdge(st.y-.173,.132);
               box=mix(box,vec3(.009,.021,.015)*(.674+.659*leaf),min(1.,shrub+planter));
               box*=1.-brEdge(fract(st.x*.403)-.921,.034)*.837;
            }
            outgoingLight=mix(box,view*(.82+.074*variation),.156+.84*fresnel);
            outgoingLight*=.78+.223*smoothstep(.016,.069,.5-max(abs(u.x-.5),abs(u.y-.5)));
         }
         #include <opaque_fragment>`)
   }
   function pane(type,x,y,z,w,h,ry){
      const tag=floor(abs(x*23.272+y*17.989+z*4.77+9.084))%173
      art.paint(mat,1,1,type+.002,-tag+.001,.996,.998,x,y,z,w,h,ry)
   }
   data={...art,pane}
   stage(k,function glassReady(){towerGlass.set(k.shared,data)})
   return data
}

// The steel wrap follows both facets of 1250 Broadway and the small
// re-entrant notch of the service frontage. The existing tower continues
// above this roofline. The west and east entrances have separate portals.
function tower({k,w,H,a,card,cap}){
   const {B,pane,nameplate,lamp,P,glass}=panes(k)
   const edge=w*.5,n=max(1,round(w/2.474)),W=w/n,F=8.238,floors=10
   const h=(H-F)/floors
   const base=a===7?.106:.138,frame=0x34302f,side=0x5c544f,accent=0xa49a90
   const entry=a===12||a===7||a===13
   const u=a===12?2.173-edge:a===13?edge-2.171:a===7?-.311*w:0
   card(0,F/2-.894,.019,w-.013,F+1.792,frame)
   stage(k,function curtainWall(){
      for(let j=0;j<floors;j++){
         const y=F+j*h
         card(0,y+h*.866,.063,w-.027,.266*h,frame)
         card(0,y+h*.964,.076,w-.037,.081,side)
         card(0,y+.017,.081,w-.026,.098,0x716764)
         for(let i=0;i<n;i++){
            const x=(i+.5-.5*n)*W
            pane(5,x,y+h*.369,.059,W-.041,h*.722)
         }
      }
      for(let i=0;i<=n;i++){
         const x=(i-.5*n)*(w-.076)/n
         cap(x,(H+F)*.5,.127,.118,H-F-.041,.198,frame)
         card(x+.031,(H+F)*.5,.229,.079,H-F-.062,accent)
      }
   },function lobbyWindows(){
      B(0,F-.146,.189,w-.017,.837,.463,frame)
      card(0,F-.546,.429,w-.062,.053,side)
      B(0,4.523,.147,w-.031,.479,.378,frame)
      B(0,base-.19,.095,w-.052,.882,.237,0x252327)
      for(let i=0;i<n;i++){
         const X=W*(i+.5-n/2)
         pane(3,X,6.183,.071,W-.048,2.966)
         const d=abs(X-u),doors=entry&&d<1.624
         pane(4,X,2.297,.086,W-.053,4.032)
         if(doors){
            for(let j of [-1,0,1]){
               const x=X+j*(W*.459)
               B(x,1.682,.171,.073,2.945,.179,frame)
            }
            B(X,3.172,.165,W*.953,.102,.238,frame)
            for(let s of S){
               B(X+s*.077,1.496,.322,.036,1.221,.071,accent)
               for(let d of S)B(X+s*.081,1.497+d*.578,.219,.029,.032,.208,side)
            }
            P(X,1.717,.121,W*.875,2.817,glass)
         }
         if(i%3===0){
            B(X+.317,.277,.211,.162,.134,.147,black)
            P(X+.317,.276,.287,.094,.074,steel)
         }
      }
      for(let i=0;i<=n;i++){
         const post=i===0||i===n||i%3===0
         const X=(i-.5*n)*(w-(post?.117:.033))/n
         B(X,3.773,.134,post?.24:.074,8.119,post?.371:.197,frame)
         if(post)card(X-.028,3.819,.323,.086,7.249,side)
      }
      if(entry){
         const length=min(a===7?7.631:4.233,w-.178)
         B(u,4.309,1.019,length,.282,1.816,frame)
         B(u,4.188,1.042,length-.197,.092,1.749,0x594c40)
         B(u,4.627,1.884,length-.036,.473,.136,cast)
         nameplate(a===7?'south':'nomad',u,4.625,1.958,length*.789,.428)
         for(let j=-2;j<=2;j++){
            const x=u+j*length*.17
            B(x,4.128,1.42,.143,.041,.146,steel)
            P(x,4.101,1.422,.101,.102,lamp,0,half)
         }
      }
   })
}

// Five projecting central bays and two recessed pairs on West 32nd.
// Different spacings continue around the splayed corner onto Broadway.
function hotel({k,w,H,Y,a,art,cap,card,face,m}){
   const {B,R,G,P,pane,nameplate,retail,lamp,glass}=panes(k)
   const entry=a===3,corner=a===4,fine=!k.eco
   const count=entry?9:corner?1:7,W=w/count
   const head=H-8.332,belt=18.282,top=41.114,first=7.039
   const base=entry?.173:.201,lintel=0xd7c8b5,trim=0xb5a38f,facade=0xc9b49f
   const effect=(i)=>entry&&abs(i)<3?.219:0
   const band=(y,l,d,c)=>cap(0,y,.057,w-.017,l,d,c)
   const arch=(x,y,z,r,h,c,n=8,s=.084)=>{
      for(let j=0;j<n;j++){
         const v=(t,d)=>[x+cos(pi*t/n)*(r+d),y+sin(pi*t/n)*(h+d),z]
         face(v(j,0),v(j,s),v(j+1,s),v(j+1,0),j%3===2?stone:c)
      }
   }
   function iron(x,y,z,l,h){
      for(let i=0;i<3;i++)card(x,y+h*[.013,.842,1][i],z+.017,l,.039,cast)
      const N=max(6,round(l/(fine?.129:.229)))
      for(let j=0;j<=N;j++){
         const u=x+(j-N/2)*(l-.017)/N
         card(u,y+h*.5,z,.024,h,cast)
         if(j%2===1&&fine){
            card(u,y+h*.763,z+.008,.061,.095,cast)
            card(u,y+h*.263,z+.01,.058,.11,0x463e35)
         }
      }
      if(l>1.1)for(let s of S)cap(x+s*(l*.5-.018),y+h*.5,z-.149,.038,h+.067,.318,cast)
   }
   function scroll(x,y,z,width=.923){
      const r=width/2
      for(let s of S){
         const X=x+s*width*.236
         card(X,y,z,width*.265,width*.314,stone)
         B(X,y+.066,z+.033,width*.261,.086,.089,cream,0,0,s*.299)
      }
      arch(x,y-.041,z+.018,r*.594,r*.663,cream,7,.079)
      B(x,y+.021,z+.066,width*.373,width*.459,.164,lintel,0,0,.003)
      B(x,y+.046,z+.153,width*.232,width*.277,.019,stone,0,0,.732)
      cap(x,y+.317*width,z+.06,width*.39,.081,.173,cream)
   }
   function baseWindows(i){
      const x=i*W,b=effect(i),prominent=entry?(i%2===0):corner||abs(i)!==1
      const z=.126+b,ww=W*(prominent?.481:.398),sill=z+.064
      const y=first
      for(let t=0;t<3;t++){
         const v=y+3.661*t,h=t===2?2.203:2.357
         const p=v+(t===2?1.688:1.58)
         card(x,p,z+.011,ww+.188,h+.221,0x776553)
         pane(t===1?1:0,x,p,z+.038,ww,h)
         card(x,p,z+.062,.052,h+.035,0x382f2c)
         card(x,p+.023,z+.057,ww-.029,.053,0x3e3631)
         cap(x,p-.5*h-.101,sill,ww+.36,.158,.293,cream)
         for(let s of S){
            const X=x+s*(ww*.5+.108)
            cap(X,p-.013,z+.105,.166,h+.311,.227,lintel)
            card(X-s*.043,p,z+.222,.024,h+.018,trim)
            if(t<2&&prominent){
               cap(X+s*.179,p,z+.062,.228,h+.386,.271,stone)
               cap(X+s*.164,p+h*.51,z+.153,.38,.163,.272,cream)
            }
         }
         if(t<2)iron(x,p-h*.5+.008,sill+.257,ww+.027,.829)
         if(t===2){
            cap(x,p+h*.5+.096,z+.116,ww+.641,.222,.263,lintel)
            for(let s of S){
               const X=x+s*W*.411
               cap(X,p+.832,z+.181,.317,1.791,.598,stone)
               for(let j=0;j<4;j++)cap(X,p+.411+j*.323,z+.313+j*.063,.344+j*.016,.21,.312+j*.105,cream)
            }
         }
         if(t===1&&prominent){
            arch(x,p+h*.5+.184,sill+.232,ww*.695,.434,lintel,9,.143)
            arch(x,p+h*.5+.221,sill+.239,ww*.711,.493,cream,9,.043)
            scroll(x,p+h*.5+.307,sill+.319,.727)
         }
      }
      if(prominent){
         scroll(x,y+3.267,sill+.228,.713)
         for(let s of S)for(let l=0;l<3;l++){
            const X=x+s*(.514+l*.184)
            cap(X,y+3.219,sill+.097,.115,.307,.283,lintel)
            cap(X,y+3.379,sill+.121,.147,.073,.322,cream)
         }
      }
   }
   function shaft(i){
      const x=i*W,b=effect(i)
      const paneZ=b+.088
      const bands=[[belt,top,7],[top,head,3]]
      for(let [lo,hi,n] of bands)for(let t=0;t<n;t++){
         const pitch=(hi-lo)/n,y=lo+(t+.492)*pitch
         const radius=lo===top||t===0,ww=W*(i%2===0?.498:.436),h=pitch*.647
         card(x,y,paneZ,ww+.149,h+.169,0x71624f)
         pane(t%2,x,y,paneZ+.024,ww,h)
         cap(x,y-.5*h-.08,paneZ+.041,ww+.341,.137,.283,lintel)
         if(radius){
            cap(x,y+.5*h+.088,paneZ+.043,ww+.427,.151,.318,cream)
            for(let side of S)card(x+side*(ww/2+.094),y,paneZ+.073,.146,h+.211,lintel)
            if(entry&&i===0&&t===1)scroll(x,y-h*.5-.279,paneZ+.31,.877)
         }
         if(lo===top&&t===1)iron(x,y-h*.5+.016,paneZ+.211,ww+.034,.664)
      }
      const d=H-head,y=head+.331*d,dx=.139
      cap(x,y,dx,W*.579,d*.507,.318,granite)
      cap(x,y-.301*d,dx+.058,W*.669,.242,.563,cream)
      for(let s of S){
         cap(x+s*W*.283,y-.134,dx+.093,.228,d*.476,.527,stone)
         cap(x+s*W*.356,y-d*.156,dx+.084,.142,d*.344,.423,lintel)
      }
      art(8+(i+count)%4,x,y+.048,dx+.187,W*.481,d*.439)
      arch(x,y+.177*d,dx+.369,W*.294,.776,cream,7,.233)
      if(i%2===0){
         cap(x,y+d*.273,dx+.234,W*.222,.183,.399,stone)
         cap(x,y+d*.516,dx+.004,W*.682,d*.201,.382,stone)
         pane(0,x,y+d*.52,dx+.211,W*.55,d*.154)
      }
   }
   stage(k,function masonry(){
      band(first-.117,.342,1.071,cream)
      band(first+.098,.144,1.298,lintel)
      band(belt-.219,.476,1.397,stone)
      band(belt+.046,.158,1.896,cream)
      band(top-.145,.311,1.187,lintel)
      band(top+.064,.142,1.249,stone)
      band(head-.129,.319,1.749,cream)
      band(head-.472,.319,1.384,stone)
      band(head+.127,.145,1.842,cream)
      band(H-.072,.328,.811,slate)
      const l=count*.5-.5
      for(let i=-l;i<=l;i++){
         const x=W*i,z=effect(i)
         card(x,(first+belt)*.5,z+.027,W-.007,belt-first,stone)
         card(x,(belt+head)*.5,z+.034,W-.008,head-belt,facade)
         const r=W*.209
         for(let j=0;j<18;j++){
            const y=first+(j+.717)*.594
            for(let s of S)card(x+s*W*.393,y,z+.048,r,.039,0x8e7863)
         }
         if(entry&&abs(i)===2){
            cap(x+(i>0?1:-1)*(W*.5-.057),(belt+head)*.5,.139,.117,head-belt,.286,trim)
            cap(x+(i>0?1:-1)*(W*.5-.048),(first+belt)*.5,.147,.121,belt-first,.313,lintel)
         }
         cap(x,belt+.55,.528,W-.028,.13,.617,lintel)
         if(fine)for(let j=-4;j<=4;j++)cap(x+j*W*.107,belt+.341,.528,.183,.362,.271,stone)
      }
   })
   for(let i=.5-count*.5;i<count*.5;i++)stage(k,function rustication(){baseWindows(i)},function sashAbove(){shaft(i)})
   stage(k,function streetBays(){
      for(let i=.5-count*.5;i<count*.5;i++){
         if(entry&&abs(i)<2)continue
         const x=i*W
         card(x,2.979,.046,W-.017,8.018,stone)
         const lower=3.786,span=W-.777
         const raised=entry?i<0?2:3:4
         if(i%3!==0&&entry)pane(raised,x,2.434,.115,span,4.564)
         else retail(entry?8:11,x,2.185,.124,span,4.031)
         pane(2,x,5.679,.122,span,2.391)
         B(x,4.263,.126,span,.341,.263,bronze)
         B(x,.153,.093,span,.576,.192,granite)
         for(let s of S){
            const X=x+s*(W*.5-.176)
            cap(X,3.453,.167,.361,6.982,.516,stone)
            cap(X,.385,.267,.396,.718,.543,trim)
            cap(X,6.586,.227,.424,.316,.582,cream)
            B(x+s*(span*.5-.041),3.489,.153,.088,6.68,.129,cast)
            for(let j=0;j<8;j++)card(X,1.093+j*.741,.432,.336,.032,umber)
         }
         B(x,2.339,.17,.066,4.081,.104,cast)
         B(x,3.201,.194,span,.161,.12,cast)
         for(let s of S)B(x+s*.612,5.645,.179,.071,2.356,.099,cast)
         if(!entry&&i%2===0||entry&&abs(i)===3){
            const key=entry?(i===3?'cafe':'diner'):corner?'diner':i<0?'coffee':'eat'
            B(x,3.711,.263,span+.097,.529,.297,cast)
            nameplate(key,x,3.715,.423,span,.473)
         }
      }
   })
   if(entry)stage(k,function marquee(){entrance(k,w,Y,card,cap,face)})
}

const silkFlags=new WeakMap()
function banners(k){
   const T=k.T
   let cloth=silkFlags.get(k.shared)
   if(!cloth){
      const map=typeof document==='undefined'?null:k.tex(768,256,g=>{
         stage(k,function flags(){
            g.fillStyle='#e4d9be';g.fillRect(0,0,768,256)
            for(let j=0;j<13;j++){
               g.fillStyle=j%2?'#eee8d9':'#ae1835';g.fillRect(0,j*256/13,384,256/13+1)
            }
            g.fillStyle='#203760';g.fillRect(0,0,173,256*7/13)
            g.fillStyle='#f3e8cf'
            for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
               const x=15+28.5*(i+j%2*.5),y=10+14.66*j
               g.beginPath()
               for(let u=0;u<10;u++)g.lineTo(x+(u%2?2.42:5.29)*sin(u*pi*.2),y-(u%2?2.42:5.29)*cos(u*pi*.2))
               g.closePath();g.fill()
            }
            g.fillStyle='#12182b';g.fillRect(384,0,384,256)
            g.textAlign='center';g.fillStyle='#aea896';g.font='500 31px Georgia'
            g.fillText('M A R T I N I Q U E',576,146,351)
            g.fillStyle='#d4c6a8';g.font='400 47px Georgia';g.fillText('M',576,89)
            g.beginPath();g.arc(576,72,36,0,tau);g.strokeStyle='#c0b89e';g.lineWidth=2;g.stroke()
            g.font='300 17px Arial';g.fillText('N E W   Y O R K',576,185)
         })
      },true)
      cloth=new T.MeshStandardMaterial({map,roughness:.729,side:T.DoubleSide})
      cloth.name='Martinique · 32nd Street flags'
      stage(k,function flagKit(){silkFlags.set(k.shared,cloth)})
   }
   const {box:B,rod:R}=k
   for(let s of [-1,0,1]){
      const x=s*5.238,y=7.413,Z=s===0?3.004:2.754,Y=s===0?11.843:10.731
      B(x,y,.647,.241,.427,.318,cast)
      R(x,y,.697,x,Y,Z,.044,cast,10)
      B(x,Y,Z,.116,.126,.114,bronze)
      const nx=12,ny=8,G=new T.PlaneGeometry(1,1,nx,ny),pos=G.attributes.position,uv=G.attributes.uv
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
         const index=j*(nx+1)+i,t=i/nx,v=j/ny,u=s||1
         const sway=sin(t*9.68-1.114*v+.161*s)*.166+sin(t*4.121+v*2.23)*.149
         const p=x+u*(1.683*t+sway*t*.486)
         const q=Y-.141-v*2.037-t*(1.483+sway*.486)
         const r=Z-.053-v*(Z-.697)*2.037/(Y-y)+sway*t+.596*t
         pos.setXYZ(index,p,q,r)
         uv.setXY(index,(s===0?0:.5)+.004+.492*t,.996-.992*v)
      }
      G.computeVertexNormals();k.add(G,cloth)
   }
}
function entrance(k,w,Y,card,cap,face){
   const {B,R,G,P,pane,nameplate,lamp,glass}=panes(k)
   const A=w/6,edge=2.649,slab=0x29262c,shadow=0x0f1015
   for(let s of S){
      const x=s*(edge+A)*.5
      card(x,3.301,.129,A-edge+.016,7.109,granite)
      B(x,2.333,.115,A-edge-.013,5.016,.136,slab)
      for(let y of [.474,1.523,2.575,3.628,4.68,5.736,6.659])card(x,y,.193,A-edge-.027,.019,shadow)
      B(s*(edge+.133),2.823,-.138,.308,6.026,.712,granite)
      B(s*(A-.084),3.193,.171,.159,7.091,.128,slab)
      B(s*4.549,1.349,.224,1.373,2.071,.121,0x302e24)
      B(s*4.544,2.437,.316,1.438,.139,.237,slab)
      for(let j=-7;j<=7;j++)card(s*4.549+j*.091,1.368,.294,.053,2.022,0x20241d)
      for(let j=0;j<2;j++)card(s*4.545,.413+j*1.917,.308,1.417,.073,steel)
      const u=s*3.196
      B(u,2.336,.29,.378,1.181,.279,cast)
      B(u,2.338,.511,.271,.894,.177,lamp)
      for(let d of S){
         B(u+d*.143,2.341,.582,.023,.897,.051,bronze)
         B(u,2.343+d*.493,.469,.346,.096,.337,cast)
         B(u,2.343+d*.452,.505,.359,.042,.307,brass)
      }
      for(let j=-3;j<4;j++)B(u,2.338+j*.124,.603,.287,.013,.013,bronze)
      B(s*4.071,5.684,.209,2.561,1.769,.32,slab)
      B(s*4.152,5.562,.396,1.677,1.324,.087,steel)
      pane(2,s*4.155,5.563,.445,1.541,1.209)
      for(let j of [-1,0,1])B(s*4.152+j*.389,5.564,.456,.039,1.184,.057,cast)
      for(let j of S)B(s*4.148,5.567+j*.318,.462,1.499,.03,.04,cast)
      B(u,6.371,.302,.592,.718,.316,black)
      for(let j=-1;j<=1;j++)B(u+j*.164,6.37,.453,.058,.793-.189*abs(j),.041,0x927547)
      const a=s*3.823
      B(a,7.709,.631,.224,.299,.201,steel)
      R(a,7.699,.719,a,4.682,3.552,.044,steel,10)
      R(a,4.59,3.583,a,4.841,3.365,.066,ash,10)
      B(a,4.564,3.567,.191,.311,.207,steel)
   }
   B(0,3.639,-.046,5.315,1.204,.312,granite)
   B(0,6.686,.177,2*A-.059,.673,.249,slab)
   for(let s of S)B(s*2.48,5.474,.138,.364,2.336,.214,granite)
   B(0,6.571,.314,5.623,.333,.058,0xa39887)
   nameplate('welcome',0,6.592,.361,3.473,.273)
   for(let s of S)for(let j=0;j<11;j++)B(s*(1.819+j*.082),6.566,.351,.043,.206,.041,stone)
   for(let j=-2;j<=2;j++){
      const x=.898*j
      P(x,5.473,.016,.877,1.791,glass)
      B(x+.444,5.493,.083,.077,1.977,.133,black)
      B(x,5.728,.119,.862,.052,.083,black)
   }
   B(-2.232,5.49,.079,.083,1.976,.129,black)
   B(0,6.356,.121,4.786,.138,.206,black)
   B(0,4.694,.146,4.781,.121,.247,cast)
   B(0,4.266,1.922,8.819,.514,3.627,black)
   B(0,4.241,3.814,8.924,.712,.231,shadow)
   B(0,4.257,3.936,8.941,.726,.061,slab)
   nameplate('hotel',0,4.245,3.979,5.541,.671)
   for(let s of S){
      B(s*4.371,4.261,1.903,.171,.643,3.681,shadow)
      nameplate('hotel',s*4.468,4.236,1.91,2.731,.43,s*half)
   }
   B(0,3.983,1.958,8.592,.107,3.55,0x92663a)
   for(let i=-5;i<=5;i++)B(i*.769,3.924,1.961,.021,.023,3.52,0x624425)
   for(let s of S)for(let j=0;j<4;j++){
      let x=s*(1.321+j*.827)
      for(let z of [.728,3.202]){
         B(x,3.901,z,.213,.069,.209,brass)
         P(x,3.856,z,.147,.147,lamp,0,half)
      }
   }
   stage(k,function hotelFlags(){banners(k)})
}

// A new drawing of the floor, organized from the National Register's
// description. The paired medallions alternate on a single repeat page.
// Small stone joints and light reflections are applied in lobby space.
function mosaic(k){
   if(typeof document==='undefined')return null
   const T=k.T
   const map=k.tex(1024,1536,g=>{
      const chalk='#e0c8a8',oyster='#e4d3ba',rust='#914631',red='#9d6042',fir='#454939',
            dark='#392f26',gold='#ca945c',green='#657062',milk='#f3dfb6',blue='#667373'
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
      function oval(x,y,w,h,c,s=0,angle=0){
         g.beginPath();g.ellipse(x,y,w,h,angle,0,tau)
         if(s){g.lineWidth=s;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
      }
      function path(d,c,s=0){
         const p=new Path2D(d)
         if(s){g.strokeStyle=c;g.lineWidth=s;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}
      }
      function frame(x,y,w,h,thickness=1){
         let q=0
         for(let [t,c] of [[3,fir],[2,milk],[8,red],[2,gold],[3,fir],[4,milk],[2,green]]){
            t*=thickness
            rect(x+q,y+q,w-q*2,h-q*2,c);q+=t
         }
         rect(x+q,y+q,w-2*q,h-2*q,oyster)
      }
      function meander(x,y,length,width,n){
         const step=length/n
         g.save();g.translate(x,y)
         rect(0,0,length,width,rust)
         for(let s of [0,width-2])rect(0,s,length,2,dark)
         for(let j=0;j<n;j++){
            g.save();g.translate(j*step,0);g.scale(step/46,width/38)
            path('M -1 31 H 38 V 7 H 8 V 22 H 26 V 15 H 17',milk,4)
            path('M 2 3 H 43 V 35 H 2',gold,2)
            g.restore()
         }
         g.restore()
      }
      function rosette(x,y,r){
         oval(x,y,r+2,r+2,fir)
         oval(x,y,r,r,milk)
         for(let j=0;j<8;j++){
            const a=j*pi/4
            oval(x+r*.5*cos(a),y+r*.5*sin(a),r*.463,r*.179,j%2?gold:red,0,a)
         }
         oval(x,y,r*.237,r*.237,dark);oval(x,y,r*.147,r*.147,milk)
      }
      function dolphin(){
         g.save();g.translate(0,-65);g.scale(.746,.746)
         const shape='M -58 -19 C -29 -59 18 -43 35 -9 C 38 2 42 12 69 13 L 89 7 L 74 23 L 83 45 Q 60 42 55 28 C 42 18 34 28 12 13 C -3 1 -28 -4 -43 5 Q -54 11 -66 3 L -86 3 L -67 -6 Q -65 -16 -58 -19 Z'
         path(shape,fir,7);path(shape,blue)
         path('M -65 1 C -22 -29 14 -1 26 9 L 53 21 C 22 24 -3 10 -21 2 Q -39 0 -45 9 L -65 2',gold)
         path('M -47 -32 Q -20 -61 1 -59 Q -17 -47 13 -39 L -10 -35 Z',rust)
         path('M -11 -7 Q -2 22 20 22 L 6 8 L 2 -4 Z',rust)
         oval(-49,-9,5.5,5.5,dark);oval(-48,-10,2,2,milk)
         path('M -70 0 Q -61 -3 -57 0',fir,2)
         g.restore()
      }
      function vines(){
         rect(0,0,1024,1536,oyster)
         for(let t of S){
            g.save();if(t>0){g.translate(1024,0);g.scale(-1,1)}
            rect(0,0,182,1536,red)
            rect(4,0,171,1536,dark)
            rect(8,0,164,1536,gold)
            rect(12,0,154,1536,milk)
            rect(17,0,143,1536,green)
            rect(21,0,135,1536,chalk)
            rect(49,0,94,1536,rust)
            rect(52,0,87,1536,oyster)
            rect(149,0,2,1536,fir)
            for(let j=0;j<16;j++){
               const y=j*96
               g.save();g.translate(92,y)
               path('M 0 -1 C -52 2 -39 49 0 48 C 52 47 38 95 0 97',fir,4)
               for(let i of [0,1]){
                  g.save();g.translate(0,48*i);if(i)g.scale(-1,1)
                  path('M -5 2 C 8 9 22 26 31 30 Q 3 32 -5 2',green)
                  path('M -7 1 Q 5 12 28 29',fir,2)
                  path('M -13 42 C -8 39 -22 30 -22 18 Q -5 18 -8 38',red)
                  rosette(12,12,11)
                  g.restore()
               }
               g.restore()
            }
            g.translate(47,0);g.rotate(half);meander(0,0,1536,36,32)
            g.restore()
         }
      }
      function panel(roundel){
         g.save();g.translate(512,384+768*roundel)
         for(let j of S)for(let i of S){
            frame(i>0?7:-329,j>0?5:-385,321,381,.723)
            if(!roundel){
               g.save();g.scale(i,j)
               path('M 0 0 L 302 0 L 0 302 Z',red)
               path('M 0 0 L 294 0 L 0 294 Z',fir)
               path('M 0 0 L 288 0 L 0 288 Z',milk)
               g.restore()
            }
         }
         if(!roundel){
            g.save();g.rotate(pi*.25);frame(-192,-192,384,384,.961)
            for(let j=0;j<4;j++){
               meander(-166,-166,332,39,8)
               g.rotate(half)
            }
            frame(-125,-125,250,250,.466)
            g.restore()
         }else{
            for(let [r,c] of [[219,rust],[211,fir],[206,milk],[202,red],[192,green],[189,chalk],[183,red],[175,milk],[172,oyster],[144,fir],[138,milk]]){
               oval(0,0,r,r,c)
            }
            for(let j=0;j<32;j++){
               g.rotate(pi/16)
               rosette(0,-159,12)
            }
         }
         for(let i=0;i<4;i++){
            dolphin()
            path('M 7 -21 Q 20 -32 27 -21 Q 36 -8 23 -4',rust,5)
            g.rotate(half)
         }
         rosette(0,0,21)
         g.restore()
      }
      stage(k,vines,function diamonds(){panel(0)},function circles(){panel(1)})
   },true)
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.anisotropy=4
   return map
}

const TIMBER=1,METAL=2,LAMP=3,TILE=4,CARPET=5,PLASTER=6,VELVET=7,MARBLE=8,FLUTE=9,
   CRYSTAL=10,PATTERN=11,PAD=12,HALL=13,FOLIAGE=14,BAG=15,
   SPIN=20,EAST=21,WEST=22,SLIDE=23
function roomMaterial(k,b,y,data,glass=false){
   const T=k.T,mat=new T.MeshBasicMaterial({transparent:glass,depthWrite:!glass})
   mat.userData.noShadow=true
   mat.name='Martinique · '+(glass?'doors':'millwork')
   mat.customProgramCacheKey=()=>glass?'Martinique Vestibule 2':'Martinique Room 3'
   mat.onBeforeCompile=g=>{
      const world=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,y,b.z)
      g.uniforms.mtWorld={value:world};g.uniforms.mtLocal={value:world.clone().invert()}
      g.uniforms.mtPattern={value:data.tile};g.uniforms.mtOpen=data.motion
      const shared=`
         uniform mat4 mtWorld,mtLocal;
         varying vec3 mtPosition,mtNorm,mtModelNorm;
         varying vec2 mtUV,mtType;
         varying float mtSeed;
      `
      g.vertexShader=shared+`
         attribute vec2 kwItem;
         uniform vec4 mtOpen;
      `+g.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          mat4 transform=mtLocal*modelMatrix*instanceMatrix;
          mat3 basis=mat3(transform);
          vec3 sq=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
          mtNorm=normalize(basis*(normal/max(sq,vec3(.0000001))));
          mtPosition=(transform*vec4(position,1.)).xyz;
          mtModelNorm=normal;mtUV=uv;mtType=kwItem;
          mtSeed=fract(dot(fract(transform[3].xyz),vec3(5.3,17.6,4.8)));
          if(kwItem.x>19.5){
             if(kwItem.x<22.5){
                float turn=kwItem.x<20.5?mtOpen.x:(kwItem.x<21.5?-mtOpen.y:mtOpen.z);
                vec2 pivot=vec2(kwItem.x<20.5?0.:(kwItem.x<21.5?2.429:-2.429),-.704);
                mat2 rot=mat2(cos(turn),-sin(turn),sin(turn),cos(turn));
                mtPosition.xz=pivot+rot*(mtPosition.xz-pivot);
                mtNorm.xz=rot*mtNorm.xz;
             }else mtPosition.x+=sign(transform[3].x)*mtOpen.w;
          }`).replace('#include <project_vertex>',`
          vec4 mvPosition=viewMatrix*mtWorld*vec4(mtPosition,1.);
          gl_Position=projectionMatrix*mvPosition;`)
      g.fragmentShader=shared+`
         uniform sampler2D mtPattern;
         float mtHash(vec2 p){vec3 q=fract(p.xyx*vec3(.1039,.1093,.3594));q+=dot(q,q.yzx+19.62);return fract((q.x+q.y)*q.z);}
         float mtNoise(vec2 p){
            vec2 id=floor(p),f=fract(p);f=f*f*(3.-2.*f);
            return mix(mix(mtHash(id),mtHash(id+vec2(1.,0.)),f.x),mix(mtHash(id+vec2(0.,1.)),mtHash(id+vec2(1.)),f.x),f.y);
         }
         float mtDist(float z){
            return min(min(abs(z+7.792),abs(z+14.944)),abs(z+20.154));
         }
         float mtLine(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
         vec2 mtTile(vec2 p){return abs(fract(p)-.5);}
         float mtRim(vec2 p,float w){return smoothstep(.5-w,.5,max(p.x,p.y));}
         float mtDisk(vec2 p,vec2 r){return 1.-smoothstep(.611,1.059,length(p/r));}
      `+g.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 p=mtPosition,n=normalize(mtNorm);
         vec3 eye=(mtLocal*vec4(cameraPosition,1.)).xyz;
         vec3 ray=normalize(p-eye),r=reflect(ray,n);
         vec2 uv=abs(n.y)>.685?p.xz:vec2(abs(n.x)>.707?p.z:p.x,p.y);
         float type=floor(mtType.x+.5),d=length(eye-p);
         float fresnel=pow(1.-abs(dot(n,ray)),3.3);
         vec3 base=outgoingLight;
         if(${glass?'true':'false'}){
            float gleam=mtLine(fract((r.x-.19*r.z)*4.161)-.5,.169);
            float rim=mtRim(abs(mtUV-.5),.021);
            vec3 view=mix(vec3(.151,.106,.093),vec3(.292,.346,.421),smoothstep(-.014,.415,r.y));
            if(r.z<0.)view=mix(vec3(.129,.091,.054),vec3(.447,.297,.191),smoothstep(-.319,.68,r.y));
            outgoingLight=view*(.587+.331*gleam)+vec3(1.,.843,.532)*mtLine(r.y-.384,.04)*gleam*.37;
            diffuseColor.a=.103+.17*gleam+.353*fresnel+.112*rim;
         }else{
            float near=1.-smoothstep(8.,18.,d);
            float fill=.446+.193*n.y+.121*max(0.,dot(n,vec3(-.214,.614,.777)));
            float lintel=mtDist(p.z);
            float fixture=1./(1.+.219*p.x*p.x+.207*lintel*lintel);
            fixture+=.83/(1.+.369*dot(p.xz+vec2(6.671,15.602),p.xz+vec2(6.671,15.602)));
            fixture+=.51/(1.+.439*dot(p.xz+vec2(0.,2.664),p.xz+vec2(0.,2.664)));
            fixture+=.62/(1.+.185*(p.x-7.6)*(p.x-7.6)+.329*min(abs(p.z+8.),abs(p.z+15.4)));
            float daylight=smoothstep(-11.,.34,p.z)*(1.-smoothstep(2.2,3.72,abs(p.x)+.713*max(0.,p.y-2.84)));
            float westLight=1./(1.+.153*dot(p.xz+vec2(10.34,15.33),p.xz+vec2(10.34,15.33)));
            float wall=abs(n.y)<.81?1.:.42;
            float cove=mtLine(abs(p.x)-3.466,.45)*mtLine(p.y-2.18,1.154);
            float lights=.242*mtLine(p.y-2.6,1.217)*mtLine(p.x-9.78,3.91);
            fill+=fixture*(.305+.239*n.y)+daylight*.53+lights+westLight*.524+cove*.382;
            fill*=.758+.242*smoothstep(-.046,.257,p.y);
            // Soft falloff beneath millwork and around the ceiling trim.
            float seam=mtLine(3.81-p.y,.448);
            float edgeX=max(mtLine(abs(p.x)-3.47,.569),mtLine(p.x-10.02,.434));
            float edgeZ=max(mtLine(p.z+11.38,.523),mtLine(p.z+18.89,.582));
            fill*=1.-.336*seam*max(edgeX,edgeZ);
            if(p.x< -3.73){
               float edge=max(mtLine(p.x+13.646,.679),max(mtLine(p.z+20.906,.63),mtLine(p.z+11.992,.661)));
               fill*=.842-.239*edge-.117*mtLine(3.-p.y,.632);
               fill+=.213*mtLine(2.06-p.y,.694)*edge;
            }
            float spec=.049;
            float detail=mtNoise(uv*19.151);
            float grain=mtHash(floor(uv*466.3));
            base*=.961+.052*detail+.071*near*(grain-.3);
            if(type==1.||type==9.){
               float wood=mtNoise(uv*vec2(24.,1.33)+vec2(.636*detail,.215));
               base*=.713+.401*wood+.097*sin(167.*uv.x+wood*5.);
               if(type==9.){
                  float reed=fract(uv.x*28.31);
                  base*=.53+.46*smoothstep(.051,.317,reed)+.159*sin(reed*6.283);
               }
               spec=.071;
            }else if(type==2.||type>=20.){
               float streak=.511+.427*cos(r.y*12.+r.x*4.127);
               base*=.427+.521*streak+.322*detail;
               base+=vec3(.174,.131,.092)*smoothstep(.717,.94,streak);
               spec=.593;
               if(p.z> -4.1&&p.y<3.29){fill*=.41;base*=.487;}
            }else if(type==3.){
               fill=1.338+.479*detail;
               spec=.213;
            }else if(type==4.||type==13.){
               vec2 local=type==4.?vec2(p.x+3.532,-p.z+.859):vec2(p.z+18.981,p.x+3.633);
               vec2 st=local/vec2(7.067,10.601);
               vec3 tile=texture2D(mtPattern,st).rgb;
               vec2 t=local*vec2(41.37,42.117);
               vec2 grid=mtTile(t);
               float pattern=mtHash(floor(t));
               float visibility=1.-smoothstep(.86,2.411,max(fwidth(t.x),fwidth(t.y)));
               float joint=mtRim(grid,.077)*visibility;
               if(type==13.&&abs(p.z+15.556)>3.438)tile=vec3(.711,.62,.494);
               if(n.y<.7)tile=vec3(.373,.283,.216);
               base=tile*(.879+.188*pattern*near+.075*detail-.271*joint);
               float occlusion=mtLine(abs(p.x)-3.446,.693);
               occlusion*=1.-.678*mtLine(p.z+15.272,3.811);
               occlusion+=mtLine(p.z+21.474,.737)*mtLine(p.x,4.213);
               occlusion+=mtDisk(vec2(p.x+2.789,p.z+9.49),vec2(.956,1.881));
               occlusion+=mtDisk(vec2(p.x+9.872,p.z+15.556),vec2(2.383,2.946));
               occlusion+=mtLine(p.z+20.817,.624)*mtLine(p.x+8.3,5.35);
               occlusion+=.497*mtLine(3.042-p.x,.574)*max(mtLine(p.z+11.416,1.64),mtLine(p.z+18.865,1.46));
               occlusion+=.512*mtLine(p.x+7.996,.253)*max(mtLine(p.z+17.011,.258),mtLine(p.z+18.472,.234));
               fill*=max(.212,.913-.656*occlusion);
               // A blurred image of the lower wall bays, piers and the
               // rectangular hanging fixtures reflected in the polished tile.
               vec2 reflection=p.xz+r.xz*1.937/max(.231,r.y);
               float outline=max(mtLine(reflection.x-3.218,.886),mtLine(reflection.x+3.286,.833));
               float pier=max(mtLine(reflection.y+11.313,1.36),mtLine(reflection.y+18.914,1.41));
               base*=1.-.32*outline*pier*smoothstep(.027,.388,r.y);
               base*=1.-.174*mtLine(reflection.y+21.379,1.552);
               spec=.335+fresnel*.53;
            }else if(type==5.){
               float yarn=mtNoise(uv*vec2(2.,45.81));
               float band=mtNoise(uv*vec2(.951,5.311)+.81*detail);
               base=mix(base,vec3(.414,.477,.529),yarn*band*1.42);
               base*=.737+.466*mtHash(floor(uv*172.));
               float seatShadow=max(mtLine(p.x-9.552,1.437),mtLine(abs(p.z+15.117)-2.424,1.041));
               float coffee=mtDisk(p.xz-vec2(7.064,-15.124),vec2(1.084,1.467));
               if(p.z> -11.069){
                  seatShadow=max(mtLine(p.x-9.51,1.129),mtLine(abs(p.z+8.029)-1.712,1.066));
                  coffee=mtDisk(p.xz-vec2(7.359,-8.064),vec2(1.005,1.257));
               }
               fill*=.847-.476*max(coffee,seatShadow);
               spec=.017;
            }else if(type==6.){
               float wash=mtNoise(uv*vec2(2.815,.762));
               base*=.904+.123*wash+.052*detail;
               spec=.033;
            }else if(type==7.){
               float border=mtRim(abs(mtUV-.5),.117);
               base*=.77+.226*detail+.216*mtNoise(uv*vec2(1.19,7.43))-.156*border;
               base+=vec3(.103,.089,.068)*fresnel;
               spec=.021;
            }else if(type==8.){
               float m=mtNoise(uv*vec2(2.3,.996));
               float vein=mtLine(sin(7.*uv.y-5.022*uv.x-5.412*m+detail*.844),.111)*.141;
               base*=.837+.137*m+.133*detail-vein-2.*vein*mtLine(m-.631,.27);
               spec=.182;
            }else if(type==10.){
               float twinkle=.567+.44*cos(dot(r,vec3(15.,23.,21.))+mtSeed*6.283);
               fill=.523+1.65*twinkle+.25*detail;
               base+=vec3(.347,.297,.243)*smoothstep(.727,1.,twinkle);
               spec=.645;
            }else if(type==11.){
               vec2 q=mtTile(uv*vec2(6.58,5.72));
               base*=.854+.217*detail-.153*mtRim(q,.114);
               spec=.093;
            }else if(type==12.){
               float f=mtRim(abs(mtUV-.5),.07);
               base*=.837+.174*detail-.27*f;
               spec=.131;
            }else if(type==14.){
               base*=.63+.44*detail+.218*grain;
               fill+=.116*max(0.,n.y);
            }else if(type==15.)base*=.678+.289*smoothstep(.032,.29,fract(uv.x*17.5));
            vec3 diffuse=base*fill*mix(vec3(1.095,.986,.873),vec3(.979,1.014,1.036),daylight*.812);
            // Evaluate the room's five strongest highlights analytically.
            // All remain fixed in the physical hall as the observer moves.
            vec2 hit=p.xz+r.xz*max(.1,2.91-p.y)/max(.09,r.y);
            float lightsX=mtDisk(vec2(hit.x,mtDist(hit.y)),vec2(2.38,1.121));
            float lightsW=mtDisk(hit+vec2(6.671,15.602),vec2(1.34,1.297));
            float speckle=.723+.334*detail+.139*cos(hit.x*42.8);
            vec3 pool=vec3(1.,.794,.535)*(lightsX+lightsW)*speckle*smoothstep(.013,.331,r.y);
            vec2 streetHit=p.xy+r.xy*max(.01,-p.z)/max(.17,r.z);
            vec3 front=vec3(.75,.872,.961)*mtDisk(streetHit-vec2(0.,1.923),vec2(3.1,2.61))*max(0.,r.z);
            vec3 room=vec3(.137,.101,.073)+vec3(.46,.359,.262)*mtLine(abs(r.y)-.34,.129);
            if(type==4.||type==13.)pool*=1.183+.43*cos(hit.x*9.74+detail)*sin(hit.y*23.81+detail);
            outgoingLight=diffuse+spec*(.76*pool+.391*front+.191*room+fresnel*vec3(.103,.092,.081));
         }
         #include <opaque_fragment>`)
   }
   return mat
}

function supplies(k,b,p){
   let a=materials.get(k.shared)
   if(a)return a
   a={motion:{value:new k.T.Vector4()},tile:mosaic(k),k}
   a.main=roomMaterial(k,b,p.y,a)
   a.clear=roomMaterial(k,b,p.y,a,true)
   stage(k,function lobbyMaterials(){materials.set(k.shared,a)})
   return a
}
function gaze(data,group,x,z,y){
   const visible=y<16.3&&z> -31.2&&z<40&&(z<1.87?x<13.5&&x> -16.27:abs(x)<8.281+z*2.381)
   if(!data.details){
      data.details=group.children.filter(m=>m.isInstancedMesh&&m.userData.koreaShop===1083630)
   }
   for(let m of data.details)m.visible=visible
   if(!visible)return
   const v=data.motion.value,time=data.k.time?.value??0,dt=min(.084,max(0,time-(data.last??time)))
   data.last=time
   let rotor=v.x+.473*dt
   const r=hypot(x,z-turn)
   if(r<1.873&&abs(x)<1.224){
      // Keep a visitor in the same quadrant as they push the rotating
      // wings. On exit they continue forward at the idle speed.
      const gap=atan2(x,z-turn)-pi*.25-rotor
      const delta=gap-half*round(gap/half)
      rotor+=delta*smooth(1.871,1.012,r)
   }
   const open=t=>1.557*smooth(2.337,1.219,abs(z-turn))*smooth(.833,1.328,x*t)*smooth(3.461,2.549,x*t)
   v.set(rotor%tau,open(1),open(-1),1.233*smooth(2.619,.927,abs(z+5.09)))
}
function lampBar(a,x,y,z,width,angle=0){
   const {G,box:B}=a
   G(x,y,z,angle,()=>{
      B(0,0,.023,width*1.39,1.047,.073,bronze,METAL)
      B(0,0,.082,width,.883,.073,warm,LAMP)
      for(let t of S){
         B(0,t*.467,.137,width*1.258,.077,.167,brass,METAL)
         B(t*width*.48,0,.124,.017,.887,.063,brass,METAL)
         B(t*width*.381,0,.128,.014,.838,.019,silk,CRYSTAL)
      }
      B(0,0,.136,.027,.927,.034,cream,CRYSTAL)
   })
}
function pot(a,x,z,y=0,scale=1){
   const {pill:C,ball:E,box:B,item,k,near}=a
   const r=k.rng(round(55394+x*84.6-z*12.23))
   item('cup',x,y+.355*scale,z,.817*scale,.712*scale,.815*scale,0x596477,METAL)
   C(x,y+.684*scale,z,.862*scale,.114*scale,.869*scale,0x687894,METAL)
   C(x,y+.745*scale,z,.813*scale,.024*scale,.814*scale,walnut)
   C(x,y+.131*scale,z,.65*scale,.117*scale,.653*scale,0x344157,METAL)
   C(x,y+.874*scale,z,.083*scale,.38*scale,.085*scale,grain,TIMBER)
   E(x,y+1.025*scale,z,.809*scale,.819*scale,.786*scale,0x204333,FOLIAGE)
   for(let j=0;j<(near?77:38);j++){
      const t=2.399962*j,zeta=r()*1.936-.931,rad=sqrt(max(0,1-zeta*zeta)),w=.342+.076*r()
      const tint=[0x50703a,0x617943,0x365933,0x325137,0x5c7a39][j%5]
      const u=x+scale*sin(t)*w*rad,v=y+scale*(1.07+w*zeta),q=z+scale*cos(t)*w*rad
      E(u,v,q,.158*scale,.193*scale,.163*scale,tint,FOLIAGE,t,zeta)
      if(near)B(u,v,q,.134*scale,.244*scale,.062*scale,tint,FOLIAGE,t*.533,zeta)
   }
}

function upholstery(form,T,near){
   if(form!=='cushion'||!near)return
   const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv
   const q=new T.Vector3(),d=new T.Vector3()
   for(let i=0;i<p.count;i++){
      q.fromBufferAttribute(p,i)
      d.set(abs(q.x)>.431?Math.sign(q.x):0,abs(q.y)>.431?Math.sign(q.y):0,abs(q.z)>.431?Math.sign(q.z):0).normalize()
      q.set(Math.sign(q.x)*.396,Math.sign(q.y)*.396,Math.sign(q.z)*.396).addScaledVector(d,.104)
      p.setXYZ(i,q.x,q.y,q.z)
      n.setXYZ(i,d.x,d.y,d.z)
      const tu=u.getX(i),tv=u.getY(i)
      u.setXY(i,tu===0||tu===1?tu:tu<.5?.105:.895,tv===0||tv===1?tv:tv<.5?.105:.895)
   }
   return g
}

function portico(a){
   const {k,box:B,glass:Q,pill:C,G,rod:R,ball:E,door}=a
   const edge=2.547
   // Two straight leaves open independently of the revolving centre.
   // The second pair slides entirely clear of the entrance aisle.
   function doorLeaf(x,width,z,mode){
      G(x,0,z,0,()=>{
         for(let s of S){
            B(s*(width/2-.032),1.363,0,.064,2.727,.063,steel,mode)
            B(0,s*1.296+1.365,0,width-.073,.106,.065,steel,mode)
         }
         Q(0,1.366,0,width-.119,2.482,.017,cream,mode)
         B(0,.29,0,width-.087,.183,.071,0x997750,mode)
         B(0,1.172,0,width-.112,.068,.093,brass,mode)
         if(mode!==SLIDE){
            const u=(x<0?1:-1)*(width*.5-.133)
            for(let s of S){
               B(u,1.289,s*.104,.043,.821,.042,brass,mode)
               for(let t of S)B(u,1.284+t*.376,s*.064,.041,.039,.114,bronze,mode)
            }
         }
      })
   }
   stage(k,function revolving(){
      C(0,1.331,turn,.126,2.686,.126,bronze,METAL)
      C(0,.073,turn,.228,.15,.229,brass,METAL)
      C(0,2.621,turn,.221,.152,.223,brass,METAL)
      for(let n=0;n<4;n++)G(0,0,turn,n*half,()=>{
         B(0,1.311,.973,.071,2.534,.061,steel,SPIN)
         for(let s of S){
            B(0,1.315+s*1.206,.522,.061,.107,.887,steel,SPIN)
            B(s*.069,1.102,.523,.033,.035,.744,brass,SPIN)
            for(let d of S)B(s*.038,1.103,.531+d*.328,.096,.037,.051,brass,SPIN)
         }
         Q(0,1.313,.509,.017,2.317,.877,cream,SPIN)
         B(0,.267,.498,.066,.189,.879,bronze,SPIN)
         for(let s of S)B(s*.015,1.46,.516,.013,.067,.841,0xc5bba8,SPIN)
      })
      for(let s of S){
         for(let j=0;j<9;j++){
            const t=(j-4)*.153,u=s*1.046*cos(t),d=turn+1.046*sin(t)
            Q(u,1.301,d,.034,2.609,.162,cream,0,-s*t)
            for(let y of [.092,2.626])B(u,y,d,.108,.169,.169,steel,METAL,-s*t)
            if(j===0||j===4||j===8)B(u,1.366,d,.077,2.682,.047,steel,METAL,-s*t)
         }
         B(s*1.132,1.339,turn,.121,2.682,.139,steel,METAL)
         B(s*2.468,1.354,turn,.097,2.781,.178,steel,METAL)
         B(s*2.518,1.358,-.28,.133,2.799,.791,granite,MARBLE)
         doorLeaf(s*1.806,1.239,turn,s>0?EAST:WEST)
      }
      B(0,2.795,turn,5.196,.214,.384,steel,METAL)
      C(0,2.719,turn,2.236,.17,2.236,bronze,METAL)
      for(let j=0;j<32;j++){
         const t=j*tau/32
         B(1.112*sin(t),2.713,turn+1.112*cos(t),.226,.224,.056,brass,METAL,t)
      }
      B(0,3.113,-.327,5.374,.547,.89,granite,MARBLE)
      B(0,2.914,-.322,5.282,.086,1.039,brass,METAL)
      for(let j=-2;j<=2;j++)C(.973*j,2.856,-.347,.098,.036,.094,silk,LAMP)
   },function vestibule(){
      for(let s of S){
         B(s*edge,3.424,-2.612,.195,7.076,5.099,walnut,FLUTE)
         B(s*2.433,3.695,-2.601,.1,.112,5.141,bronze,METAL)
         B(s*2.431,.134,-2.678,.105,.238,5.006,grain,TIMBER)
         lampBar(a,2.422*s,2.291,-2.087,.188,-s*half)
         lampBar(a,2.421*s,2.329,-4.061,.198,-s*half)
         for(let j=0;j<5;j++)B(s*2.432,3.359,-.814-j*1.024,.046,6.741,.031,bronze,METAL)
         B(s*1.921,1.837,-5.146,1.194,3.678,.077,walnut,METAL)
         Q(s*1.89,1.434,-5.063,1.174,2.746,.012,cream)
         B(s*1.295,1.363,-5.078,.069,2.744,.133,brass,METAL)
         doorLeaf(s*.611,1.215,-4.964,SLIDE)
         B(s*2.481,6.079,-.104,.452,1.821,.285,granite,MARBLE)
      }
      B(0,3.254,-5.198,5.27,1.073,.279,walnut,FLUTE)
      B(0,5.213,-5.286,5.105,3.498,.149,0x241d19)
      B(0,5.246,-5.185,4.653,1.791,.117,0x594338,TIMBER)
      Q(0,5.341,-5.101,4.321,1.519,.028,cream)
      for(let i=-3;i<=3;i++)B(i*.733,5.277,-5.078,.059,1.587,.086,0x332a21,METAL)
      for(let s of S){
         B(0,5.302+s*.812,-5.081,4.547,.072,.076,brass,METAL)
         B(0,5.733+s*.631,-.086,4.579,.037,.076,bronze,METAL)
      }
      B(0,2.829,-5.096,5.124,.203,.384,bronze,METAL)
      B(0,3.946,-.149,4.941,1.114,.324,cast,MARBLE)
      B(0,6.708,-.158,5.03,.881,.386,walnut,FLUTE)
      B(0,6.843,-2.661,5.188,.193,5.201,cream,PLASTER)
      for(let s of S)B(s*1.937,6.702,-2.697,.391,.093,4.956,pale,PLASTER)
      for(let i of S)for(let t of S)C(i*1.62,6.699,-2.603+t*1.682,.169,.087,.171,silk,LAMP)
      B(0,.004,-2.008,4.309,.019,3.994,0x352927,BAG)
      for(let t of S)B(t*2.114,.015,-2.026,.024,.011,3.879,bronze,METAL)
      B(0,-.078,.163,5.154,.139,.417,granite,MARBLE)
   })
   for(let [x,z] of outside)stage(k,function topiary(){pot(a,x,z,-.067)})
}

function walls(a){
   const {box:B,pill:C,rod:R,ball:E,G,k}=a
   stage(k,function inlay(){
      B(0,-.109,-15.437,7.067,.218,20.543,cream,TILE)
      B(0,-.117,-2.567,5.338,.234,5.184,cream,TILE)
      B(6.903,-.109,-15.479,6.744,.209,20.621,0xc9bba0,MARBLE)
      B(-8.749,-.127,-16.529,10.431,.248,9.729,cream,HALL)
      B(0,3.873,-15.401,7.184,.128,20.597,cream,PLASTER)
      B(6.887,3.883,-15.442,6.892,.147,20.433,cream,PLASTER)
      B(10.207,1.913,-15.421,.199,4.104,20.526,pale,PLASTER)
      B(3.318,1.936,-25.589,13.784,3.919,.224,pale,PLASTER)
      B(-3.553,1.88,-8.431,.177,4.151,6.459,walnut,FLUTE)
      B(-3.545,1.881,-23.482,.169,4.171,4.395,walnut,FLUTE)
      B(6.336,1.966,-5.334,7.826,3.963,.19,pale,PLASTER)
      B(-3.063,1.929,-5.328,1.166,3.959,.18,walnut,FLUTE)
      B(3.414,3.619,-16.083,.596,.427,19.087,walnut,TIMBER)
      B(-3.342,3.607,-15.604,.421,.457,20.699,walnut,TIMBER)
      B(9.971,3.616,-15.519,.319,.395,20.567,walnut,TIMBER)
      for(let i=0;i<12;i++){
         const z=-5.684-i*1.644
         if(z> -11.53||z< -21.596){
            B(-3.452,1.837,z,.046,3.697,.043,0x1f1716,TIMBER)
            B(-3.424,1.832,z-.018,.042,3.668,.019,brass,METAL)
         }
         B(10.089,1.925,z,.069,3.814,.061,0xa18e75,METAL)
      }
      for(let s of S){
         B(s*3.03,3.771,-15.521,.361,.118,20.361,stone,PLASTER)
         B(s*2.812,3.732,-15.534,.057,.066,20.401,pale,PLASTER)
         for(let i=0;i<8;i++){
            const z=-6.038-2.332*i
            C(s*2.366,3.793,z,.153,.064,.153,steel,METAL)
            C(s*2.364,3.763,z,.118,.048,.119,silk,LAMP)
            C(6.63+s*1.737,3.791,z,.153,.068,.157,steel,METAL)
            C(6.628+s*1.737,3.747,z,.117,.044,.117,silk,LAMP)
         }
      }
      for(let z of [-5.728,-11.362,-18.879,-24.219]){
         B(.083,3.519,z,6.951,.389,.592,walnut,TIMBER)
         B(6.997,3.49,z,6.092,.436,.617,walnut,TIMBER)
         B(.043,3.331,z+.219,6.954,.022,.043,bronze,METAL)
         for(let t of S){
            B(.181,3.708,z+t*.631,6.182,.146,.369,stone,PLASTER)
            B(.181,3.641,z+t*.814,6.182,.073,.071,pale,PLASTER)
            B(6.973,3.71,z+t*.683,5.771,.161,.386,stone,PLASTER)
         }
      }
   },function easternPiers(){
      for(let z of [-5.96,...piers,-21.969])G(3.862,0,z,0,()=>{
         B(0,1.879,0,1.139,3.819,1.421,walnut,FLUTE)
         B(0,.124,0,1.158,.228,1.466,0x211815,MARBLE)
         B(0,3.08,0,1.174,.066,1.449,bronze,METAL)
         B(0,3.339,0,1.187,.455,1.473,0x261917,TIMBER)
         for(let s of S)for(let t of S)B(s*.561,1.601,t*.707,.041,2.973,.038,brass,METAL)
         lampBar(a,-.585,2.126,.008,.131,-half)
         if(z> -9||z< -21)return
         B(-.646,.551,0,.782,.078,2.078,0xe7daca,MARBLE)
         B(-.497,.652,0,.189,.271,1.602,pale,MARBLE)
         B(-.636,.474,0,.771,.072,2.067,brass,METAL)
         for(let s of S){
            B(.061,.552,s*.892,1.283,.083,.353,0xe6d7bc,MARBLE)
            B(.056,.478,s*.888,1.251,.072,.338,bronze,METAL)
            B(.043,.656,s*.78,1.123,.278,.114,pale,MARBLE)
            for(let u of [-.981,-.271,.623]){
               B(u,.229,s*.969,.046,.467,.043,brass,METAL)
               B(u,.021,s*.966,.073,.044,.073,bronze,METAL)
            }
            B(-.968,.458,s*.53,.039,.094,.809,brass,METAL)
         }
      })
      for(let z of [-6.091,-10.78,-21.688])lampBar(a,-3.427,2.184,z,.157,half)
      for(let s of S)for(let z of [-7.703,-14.717,-20.121]){
         if(s===-1&&z< -10&&z> -21)continue
         G(s*3.141,3.715,z,0,()=>{
            B(0,0,0,.218,.046,1.254,0x745c45,METAL)
            for(let i=-4;i<=4;i++)B(0,-.022,i*.132,.174,.031,.052,0x483727,TIMBER)
         })
      }
   })
}
function screen(a,x,y,z,w,h,orientation=0){
   const {G,box:B}=a,n=max(4,round(w/1.079)),step=w/n
   G(x,y,z,orientation,()=>{
      B(0,0,-.131,w,h,.236,0xc9af89,PATTERN)
      for(let j=0;j<=n;j++){
         const X=(j-.5*n)*(w-.107)/n
         B(X,0,.018,.11,h-.107,.098,0xa07645,METAL)
         B(X-.021,0,.072,.021,h-.127,.036,0xcd9b58,METAL)
      }
      for(let j=0;j<6;j++){
         const Y=h*((j-2.5)/6.5)
         for(let i=0;i<n;i++){
            const u=(i+.5-n*.5)*step
            B(u,Y,.031,step+.048,.096,.076,0xa47c48,METAL,0,0,((i+j)%2?.188:-.188))
         }
      }
      for(let s of S){
         B(0,s*(h*.5-.042),.038,w,.093,.134,0x6b5137,METAL)
         B(s*(w*.5-.053),0,.041,.107,h,.133,0x7c5a39,METAL)
      }
   })
}

function decoration(a){
   const {k,box:B,pill:C,rod:R,ball:E,G,near}=a
   function framedBay(x,z,w,yaw=0){
      G(x,5.312,z,yaw,()=>{
         B(0,0,.034,w,.5*w+1.369,.076,0xc1ad8f,MARBLE)
         B(0,0,.079,w-.142,.5*w+1.181,.058,0xdbccb3,MARBLE)
         const dy=.56+.254*w
         for(let t of S){
            B(0,t*dy,.109,w-.169,.043,.034,0x9e896d,METAL)
            B(t*(w*.5-.107),0,.114,.041,2*dy-.041,.039,0x8a7961,METAL)
         }
      })
   }
   stage(k,function hallTrim(){
      for(let j=0;j<4;j++){
         const x=-5.392-j*2.223
         framedBay(x,-21.147,1.953)
         B(x,3.668,-21.003,2.218,.39,.417,0xc3af92,MARBLE)
         B(x,3.498,-20.977,2.203,.121,.516,stone,MARBLE)
         for(let t of S){
            B(x+t*.927,3.91,-21.034,.24,.589,.37,0xbfad94,MARBLE)
            B(x+t*.921,4.113,-20.974,.317,.103,.453,0xd5c6ad,MARBLE)
         }
      }
      for(let z of [-18.041,-15.338,-13.041])framedBay(-13.692,z,z===-13.041?1.499:2.071,half)
      for(let z of [-18.961,-14.411])lampBar(a,-13.559,5.427,z,.194,half)
      lampBar(a,-10.938,5.212,-20.738,.193)
      lampBar(a,-12.483,5.236,-20.796,.173)
      for(let s of S){
         B(-8.873,7.161,-16.497+s*4.176,9.553,.287,.391,pale,PLASTER)
         B(-8.957,7.272,-16.502+s*3.874,9.386,.144,.259,stone,MARBLE)
         B(-8.754+s*4.568,7.206,-16.38,.376,.253,8.277,pale,PLASTER)
      }
   },function ceilingRose(){
      const x=xc,z=zc
      for(let i=0;i<4;i++){
         const w=3.311-i*.311
         C(x,7.394-.033*i,z,w,.062,w,i%2?0xa69674:pale,MARBLE)
      }
      for(let i=0;i<14;i++){
         const t=i*tau/14
         G(x+sin(t)*1.012,7.247,z+cos(t)*1.012,t,()=>{
            B(0,0,0,.134,.051,.916,0xb99c6f,METAL)
            E(0,-.048,.271,.172,.093,.36,pale,MARBLE)
            for(let t of S)B(t*.119,-.027,.069,.061,.047,.43,0xcfb99a,PLASTER,t*.31)
         })
      }
      C(x,7.198,z,.958,.134,.966,0xb59667,METAL)
      C(x,7.147,z,.796,.088,.794,cream,PLASTER)
      C(x,7.089,z,.684,.093,.671,0xd0a857,METAL)
      C(x,7.043,z,.597,.113,.603,warm,LAMP)
   },function pedestal(){
      // The landing overlooks the lower coffer. A brass rail frames the
      // plane behind it instead of letting visitors step onto the ceiling.
      for(let s of S)B(-6.497,4.729,-15.112+s*1.318,5.344,.094,.151,stone,MARBLE)
      for(let j=0;j<6;j++){
         const x=-8.853+j*.887
         B(x,4.681,-15.102,.171,.231,2.514,stone,MARBLE)
         B(x,4.788,-15.109,.069,.053,2.434,0x795c49,METAL)
      }
      B(-6.459,4.832,-16.397,5.266,.173,.161,0x996943,METAL)
      B(-6.456,4.946,-16.394,5.236,.062,.193,walnut,TIMBER)
      for(let j=0;j<5;j++){
         B(-8.692+j*1.134,4.751,-16.402,.068,.464,.071,bronze,METAL)
      }
   })
}

// East seating bays. Separate timber feet and piping keep the upholstery
// from merging with the blue-and-cream woven rugs at standing height.
function seating(a){
   const {k,box:B,pill:C,ball:E,rod:R,G,item,near}=a
   const cushion=(x,y,z,w,h,d,c,m,ry,rx,rz)=>item('cushion',x,y,z,w,h,d,c,m,-1,ry,rx,rz)
   function sofa(x,z,yaw,w,c,lux=false,n=3){
      const pad=lux?.948:.821,pitch=(w-.194)/n
      G(x,0,z,yaw,()=>{
         for(let s of S)for(let d of S){
            B(s*(w*.5-.127),.113,d*.322,.089,.226,.089,grain,TIMBER,0,d*.093,s*.098)
            B(s*(w*.5-.131),.027,d*.319,.103,.048,.101,bronze,METAL)
         }
         B(0,.216,0,w-.101,.159,pad-.03,cast,TIMBER)
         cushion(0,.246,.047,w-.088,.182,pad-.119,c,VELVET)
         B(0,.159,.096,w-.048,.057,pad-.128,brass,METAL)
         for(let j=0;j<n;j++){
            const x=(j+.5-n/2)*pitch
            const h=lux?.733+.147*cos((x/w)*tau*2.144):.574
            cushion(x,.369,.094,pitch-.014,.189,pad-.113,c,VELVET)
            cushion(x,.719,-.312,pitch-.011,h,.189,c,VELVET,0,-.163)
            B(x,.429,pad*.505+.028,pitch-.018,.029,.019,c,PAD)
            cushion(x,.68+h/2,-.353,pitch-.007,.133,.243,c,VELVET,0,-.117)
            if(lux&&near)for(let i=-3;i<=3;i++){
               B(x+i*pitch*.132,.723,-.225,.033,h-.168,.063,c,PAD,0,-.153)
            }
         }
         for(let s of S){
            const X=s*(w*.5-.079)
            cushion(X,.478,-.008,.187,.503,.846,c,VELVET,0,0,-s*.097)
            E(X+s*.019,.695,-.027,.194,.196,.867,c,VELVET)
            cushion(X,.817,-.341,.17,.581,.244,c,VELVET,0,-.151,-s*.103)
            if(n>1){
               cushion(X-s*.358,.697,-.066,.487,.492,.192,lux?0x626a7d:0xc69658,VELVET,s*.135,-.119,s*.157)
               B(X-s*.334,.719,.031,.039,.439,.016,0xd3ab72,PAD,s*.135,-.119,s*.157)
            }
         }
      })
   }
   function wingback(x,z,angle,c){
      G(x,0,z,angle,()=>{
         cushion(0,.387,.023,.727,.261,.729,c,VELVET)
         B(0,.225,0,.701,.093,.688,grain,TIMBER)
         cushion(0,.787,-.311,.767,.956,.143,c,PATTERN,0,-.098)
         B(0,1.246,-.361,.738,.088,.163,c,PAD)
         for(let s of S){
            const X=.354*s
            cushion(X,.897,-.218,.092,.686,.299,c,PATTERN,0,-.151,s*.083)
            cushion(X,.627,.021,.137,.235,.696,c,VELVET)
            R(X,.734,-.247,X,.681,.343,.037,bronze)
            for(let d of S){
               B(X*.879,.14,d*.279,.054,.291,.059,walnut,TIMBER,0,d*.154,-s*.167)
               B(X*.912,.037,d*.291,.056,.044,.062,brass,METAL)
            }
         }
      })
   }
   function standard(x,z){
      C(x,.043,z,.435,.071,.432,0x282321,METAL)
      item('cup',x,.882,z,.311,1.698,.311,cast,METAL,-1,0,pi)
      C(x,1.743,z,.084,.392,.074,brass,METAL)
      item('cup',x,1.937,z,.582,.539,.582,0xffefcb,LAMP,-1,0,pi)
      C(x,2.206,z,.424,.033,.424,0xedd3ae,METAL)
      C(x,1.677,z,.603,.041,.605,brass,METAL)
      E(x,2.238,z,.069,.103,.074,bronze,METAL)
   }
   function bouquet(x,y,z){
      C(x,y+.174,z,.241,.341,.238,bronze,METAL)
      for(let j=0;j<13;j++){
         const r=.193+.101*sin(j*2.331),p=j*2.409,b=z+cos(p)*r*.864,u=x+sin(p)*r,v=y+.588+cos(j*.533)*.137
         R(x,y+.236,z,u,v,b,.009,green)
         E(u,v,b,.144,.167,.131,[coral,0xa33e1e,0xd2793f,0xab3726][j%4],FOLIAGE,p,.16)
         E((x+u)*.5,(y+v)*.5+.155,(z+b)*.5,.172,.054,.099,0x496633,FOLIAGE,p,-.765,.36)
      }
   }
   stage(k,function blueRoom(){
      B(7.116,.009,-15.161,5.998,.026,6.461,navy,CARPET)
      for(let s of S)B(7.128,.022,-15.157+s*3.127,5.953,.03,.063,0x827975,CARPET)
      screen(a,9.957,1.933,-15.167,6.563,3.431,-half)
      sofa(9.615,-15.19,-half,5.757,0x133858,true,6)
      sofa(7.156,-12.801,pi,3.056,0xac7845,false,3)
      sofa(7.304,-17.551,0,2.799,0xaa7549,false,3)
      for(let s of S){
         wingback(4.122,-15.182+s*2.253,half+s*.619,0x99806e)
         const z=-15.102+s*.589
         C(6.937,.225,z,.983,.432,.936,cast,TIMBER)
         C(6.935,.459,z,1.02,.071,.991,grain,MARBLE)
         C(6.936,.098,z,.989,.042,.948,brass,METAL)
         C(7.53,.626,z,.661,.057,.696,brass,METAL)
         C(7.534,.645,z,.622,.041,.629,0xbdb09c,MARBLE)
         C(7.536,.363,z,.047,.564,.043,brass,METAL)
         C(7.531,.124,z,.435,.047,.421,bronze,METAL)
      }
      bouquet(7.538,.676,-15.698)
      B(6.854,.518,-14.516,.227,.04,.322,pale,PAD,-.266)
      B(6.854,.549,-14.517,.235,.022,.316,0x697484,0,-.266)
      standard(9.058,-17.908)
   },function tanRoom(){
      B(7.109,.007,-8.426,5.978,.024,4.048,0x363f4d,CARPET)
      B(9.934,1.83,-8.423,.166,3.485,4.32,0xbda789,PATTERN)
      sofa(9.511,-8.446,-half,2.977,0x928b82,false,3)
      sofa(7.189,-6.191,pi,2.953,0xc98b4d,false,3)
      sofa(7.288,-9.833,0,2.884,0xc3884d,false,3)
      wingback(5.013,-9.987,half-.432,0x917b66)
      for(let s of S)standard(9.257,-8.481+s*1.735)
      B(7.304,.233,-8.047,.889,.428,1.189,0x895a3d,TIMBER)
      B(7.331,.463,-8.044,1.064,.071,1.274,cream,MARBLE)
      for(let t of S)B(7.334,.221,-8.067+t*.356,.971,.417,.261,0xbf9758,METAL)
      bouquet(7.313,.507,-8.075)
   })
}

function desk(a){
   const {k,box:B,pill:C,ball:E,rod:R,G,item}=a
   const ink=K.streetArt(k)
   function registerDesk(width,height,x,z,main=true){
      G(x,0,z,0,()=>{
         B(0,.426,0,width-.126,.799,.986,walnut,TIMBER)
         B(0,.097,.03,width-.079,.17,1.001,0x1e1719,METAL)
         B(0,height-.043,0,width,.082,1.121,0xe7d6b6,MARBLE)
         B(0,height-.137,.033,width-.082,.129,.999,brass,METAL)
         B(0,height*.517,.48,width-.143,height-.231,.069,main?0xb18956:0x4d3925,PATTERN)
         const n=main?6:10,d=(width-.184)/n
         for(let i=0;i<n;i++){
            const u=(i+.5-n/2)*d
            if(i)B(u-.5*d,height*.511,.533,.021,height-.219,.031,bronze,METAL)
            if(main)B(u,height*.501,.547,d*.918,.043,.038,brass,METAL,0,0,i%2?.611:-.611)
            else for(let t of S)B(u,height*.524,.555,.723,.023,.031,brass,METAL,0,0,t*.888)
         }
         for(let t of S){
            B(t*(width*.5-.054),height*.5,0,.059,height-.044,1.057,bronze,METAL)
            B(t*(width*.5-.01),height*.5,.486,.066,height-.019,.171,brass,METAL)
            if(t===1)B(0,.163,.508,width-.09,.073,.072,bronze,METAL)
         }
         if(!main)return
         for(let i=-1;i<=1;i++){
            let u=i*1.849
            B(u,height+.022,-.231,.244,.037,.231,cast)
            B(u,height+.078,-.226,.046,.148,.051,cast,METAL)
            B(u,height+.159,-.238,.436,.226,.034,slate,METAL,0,-.148)
            B(u+.395,height+.027,.011,.271,.064,.132,0x323436)
            B(u+.397,height+.059,.017,.243,.017,.119,black,0,0,-.071)
            C(u-.497,height+.048,-.075,.086,.096,.087,bronze,METAL)
            for(let s of S)C(u-.497+s*.013,height+.116,-.067,.013,.171,.013,cast,METAL,0,.156,s*.167)
            B(u-.261,height+.023,.307,.149,.031,.157,pale,PAD,0,0,.04)
            B(u-.256,height+.044,.301,.138,.011,.159,0x6d5138,PAD,.018)
         }
      })
   }
   function suitcase(x,z,h,c,angle){
      G(x,0,z,angle,()=>{
         B(0,h*.5+.096,0,.431,h,.277,c,BAG)
         B(0,h*.5+.09,-.018,.439,h+.011,.034,0x3c332d,METAL)
         B(0,h+.144,0,.172,.057,.044,walnut,PAD)
         for(let s of S){
            C(s*.146,.064,.02,.081,.088,.078,cast,0,0,half)
            B(s*.131,h*.5+.116,.143,.021,h-.059,.016,bronze,METAL)
            B(s*.076,h+.286,.01,.021,.388,.022,ash,METAL)
         }
         B(0,h+.483,.01,.196,.047,.049,cast,PAD)
         B(.076,h+.31,.027,.063,.13,.02,cream,PAD,.077,0,.182)
      })
   }
   stage(k,function reception(){
      screen(a,0,1.901,-23.778,6.944,3.752)
      B(0,1.872,-24.657,6.989,4.372,1.603,stone,MARBLE)
      registerDesk(6.391,1.141,-.13,-22.139)
      B(0,2.257,-23.619,3.138,.414,.137,0x473321,TIMBER)
      ink.nameplate('reception',0,2.253,-23.538,3.101,.381)
      for(let i=-3;i<=3;i++)C(i*.911,3.758,-23.201,.14,.153,.141,silk,LAMP)
      for(let s of S){
         B(s*3.237,.268,-23.018,.237,.519,1.44,bronze,METAL)
         C(s*2.93,1.345,-22.129,.074,.407,.076,bronze,METAL)
         B(s*2.926,1.62,-22.142,.243,.293,.14,cream,LAMP)
      }
      screen(a,7.638,1.852,-23.677,5.782,3.692)
      registerDesk(4.422,1.068,7.126,-22.372,false)
      B(7.093,2.316,-23.495,2.428,.397,.103,walnut,FLUTE)
      ink.nameplate('concierge',7.088,2.317,-23.434,2.412,.38)
      C(8.871,1.257,-22.394,.191,.382,.19,brass,METAL)
      for(let j=0;j<13;j++){
         const x=8.871+.178*cos(j*2.477),z=-22.396+.154*sin(j*2.477),y=1.684+j*.019
         R(8.874,1.391,-22.395,x,y,z,.009,green)
         E(x,y,z,.113,.157,.128,0xeee6d9,FOLIAGE,.018,j*.369)
      }
      B(9.393,1.38,-21.136,.82,2.717,1.728,0x4a3524,TIMBER)
      for(let j=0;j<6;j++)B(9.036,.241+j*.411,-21.143,.111,.052,1.642,bronze,METAL)
   },function porters(){
      const x=-3.059,z=-9.446
      G(x,0,z,half,()=>{
         B(0,.163,0,1.393,.109,.647,bronze,METAL)
         B(0,.233,0,1.338,.096,.607,0x9f4134,VELVET)
         for(let s of S){
            for(let t of S){
               C(s*.567,.102,t*.211,.177,.079,.181,cast,METAL,0,half)
               C(s*.654,.179,t*.315,.066,.146,.076,brass,METAL)
            }
            R(s*.637,.156,0,s*.637,1.414,0,.037,brass)
         }
         for(let i=0;i<14;i++){
            const t=i*pi/14,u=(i+1)*pi/14
            R(.637*cos(t),1.413+.485*sin(t),0,.637*cos(u),1.413+.485*sin(u),0,.04,brass)
         }
         R(-.591,1.507,0,.584,1.507,0,.029,bronze)
         E(0,1.958,0,.168,.142,.168,brass,METAL)
         B(-.349,.579,.044,.437,.603,.321,0x5b3326,BAG)
         B(.256,.681,.073,.543,.777,.28,0x3d4254,BAG)
         for(let i of [-.466,-.263,.171,.392])B(i,.563,.222,.037,.539,.029,bronze,METAL)
      })
      suitcase(-3.214,-8.459,.657,0x302729,.323)
      suitcase(-3.146,-10.582,.781,0x6e563f,.296)
   })
}

// The lower half-turn is walkable, with the radial interval, top of each
// tread and clear landing shared by the navigation functions above.
function marble(a,data){
   const {k}=a,T=k.T
   if(!data.treads){
      const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
      mat.name='Martinique · carved treads'
      mat.userData.noShadow=true
      mat.customProgramCacheKey=()=>'Martinique Steps 1'
      mat.onBeforeCompile=g=>{
         g.vertexShader='varying vec3 msPoint;\n'+g.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            msPoint=(modelMatrix*vec4(position,1.)).xyz;`)
         g.fragmentShader='varying vec3 msPoint;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 q=msPoint;
            float b=sin(6.13*q.x+3.71*q.z+1.14*q.y+.146*cos(q.z*16.344));
            float c=cos(q.x*17.31-q.z*13.73+sin(q.y*14.313));
            outgoingLight*=.977+.03*c-.127*(1.-smoothstep(.034,.131,abs(b+.234*c)));
            #include <opaque_fragment>`)
      }
      data.treads=mat
   }
   const g=new T.BufferGeometry(),p=new Float32Array(12),c=new Float32Array(12),tone=new T.Color()
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3))
   g.setIndex([0,1,2,0,2,3])
   const pt=(i,r,y)=>{const [x,z]=stepPoint(i*pi/N,r);return [x,y,z]}
   function face(col,a,b,d,e){
      p.set(a);p.set(b,3);p.set(d,6);p.set(e,9);g.computeVertexNormals()
      tone.setHex(col)
      for(let j=0;j<4;j++)tone.toArray(c,3*j)
      k.add(g,data.treads)
   }
   for(let i=0;i<N;i++){
      const t=i+1,y=stairHeight(t),h=stairHeight(i),start=i-.058
      const inside=i===0?ri-.081:ri,outside=i===0?ro+.074:ro
      face(0xddcbb3,pt(start,inside,y),pt(t-.058,inside,y),pt(t-.058,outside,y),pt(start,outside,y))
      face(0xecdfc3,pt(start,inside,y-.034),pt(start,inside,y),pt(start,outside,y),pt(start,outside,y-.034))
      face(0xb7a58b,pt(start,inside,h),pt(start,inside,y-.034),pt(start,outside,y-.034),pt(start,outside,h))
      face(0x948575,pt(i,inside,h-.187),pt(t,inside,y-.187),pt(t,outside,y-.187),pt(i,outside,h-.187))
      for(let r of [inside,outside]){
         face(0xc8b69d,pt(start,r,y),pt(t-.058,r,y),pt(t,r,y-.187),pt(i,r,h-.187))
      }
      if(i===N-1)face(0xddcbb3,pt(t-.058,inside,y),pt(t,inside,y),pt(t,outside,y),pt(t-.058,outside,y))
   }
}
function staircase(a,data){
   const {k,box:B,pill:C,ball:E,rod:R,item,G,near}=a
   const signs=K.streetArt(k)
   function brasswork(i,r){
      const angle=pi*(i+.51)/N,j=i+1,u=stairHeight(j),v=stairHeight(i)
      const [x,z]=stepPoint(angle,r),[l,b]=stepPoint(i*pi/N,r),[d,f]=stepPoint(j*pi/N,r)
      const w=r*2*sin(pi*.5/N)
      const tone=i%2?0xc79b49:0xb58545
      C(x,u+.428,z,.036,.913,.036,tone,METAL)
      C(x,u+.073,z,.069,.143,.072,bronze,METAL)
      C(x,u+.774,z,.057,.079,.057,brass,METAL)
      E(x,u+.567,z,.081,.103,.079,brass,METAL)
      for(let t of [.284,.932,1.004]){
         R(l,v+t,b,d,u+t,f,t===1.004?.049:.017,t===1.004?0x2d1915:0xce9947,t===1.004?1:2)
      }
      if(near||i%2===0)G(x,u,z,-angle,()=>{
         for(let s of S){
            const dx=.234*w*s
            B(dx,.443-s*.031,0,.026,.334,.037,tone,METAL,0,0,s*.348)
            B(dx,.689-s*.034,0,.027,.243,.043,brass,METAL,0,0,-s*.457)
            E(dx+s*.016,.631,.006,.054,.066,.056,brass,METAL)
         }
      })
   }
   function head(x,z,y=0){
      C(x,y+.51,z,.122,1.033,.123,bronze,METAL)
      C(x,y+.282,z,.229,.489,.227,stone,MARBLE)
      for(let t of [.054,.11,.497,.553,.947])C(x,y+t,z,.234-(t>.88?.079:0),.048,.238-(t>.88?.079:0),brass,METAL)
      E(x,y+1.068,z,.164,.151,.167,bronze,METAL)
   }
   stage(k,function marbleFlight(){
      marble(a,data)
      for(let r of [ri+.047,ro-.069]){
         head(xc,zc+r);head(xc,zc-r,H)
      }
      C(xc+.013,.077,zc,2.376,.169,2.373,stone,MARBLE)
      C(xc,.263,zc,1.783,.326,1.787,0x7e6d5c,MARBLE)
      C(xc,.448,zc,1.902,.097,1.903,brass,METAL)
      pot(a,xc,zc,.471,1.236)
   })
   for(let r of [ri+.048,ro-.066])stage(k,function stairScrolls(){
      for(let i=0;i<N;i++)brasswork(i,r)
   })
   stage(k,function guestLanding(){
      const w=-4.119-xc,x=xc+.5*w
      B(x,H-.129,landing,w,.258,ro-ri,0xc9b89f,MARBLE)
      B(x,H-.227,landing,w-.011,.119,ro-ri+.117,pale,MARBLE)
      for(let [u,v] of stairPosts){
         B(u,H*.483,v,.175,H-.111,.161,stone,MARBLE)
         B(u,.174,v,.248,.351,.243,umber,MARBLE)
         B(u,H-.469,v,.246,.426,.253,stone,MARBLE)
         B(u,H-.612,v,.266,.071,.268,brass,METAL)
      }
      for(let s of S){
         const z=landing+s*.752
         R(xc,H+1.016,z,-4.324,H+1.016,z,.051,walnut,TIMBER)
         R(xc,H+.209,z,-4.326,H+.209,z,.026,brass)
         R(xc,H+.927,z,-4.326,H+.927,z,.024,brass)
         for(let i=1;i<=25;i++){
            const p=xc+i*.213
            C(p,H+.487,z,.031,.997,.034,bronze,METAL)
            E(p,H+.531,z,.085,.119,.077,brass,METAL)
            B(p-.04,H+.427,z,.014,.303,.027,0xb99b51,METAL,0,0,-.317)
            B(p+.039,H+.726,z,.016,.274,.031,brass,METAL,0,0,-.401)
         }
      }
      B(-3.991,H+1.762,landing,.384,4.039,2.703,0xc6b7a4,MARBLE)
      B(-4.226,H+1.276,landing,.167,2.638,1.908,grain,TIMBER)
      for(let s of S){
         B(-4.311,H+1.16,landing+s*.409,.068,2.364,.768,walnut,FLUTE)
         B(-4.361,H+1.116,landing+s*.081,.051,.467,.032,brass,METAL)
      }
      signs.nameplate('rooms',-4.328,H+2.493,landing,1.656,.194,-half)
      B(-4.413,H+2.623,landing,.182,.111,1.931,brass,METAL)
   })
}
function elevatorHall(a){
   const {k,box:B,pill:C,ball:E,rod:R,G,item,near}=a
   const ink=K.streetArt(k)
   stage(k,function stoneHall(){
      B(-8.674,3.873,-11.721,10.502,7.929,.178,stone,MARBLE)
      B(-8.772,3.851,-21.289,10.368,7.894,.189,0xcaba9e,MARBLE)
      B(-13.841,3.854,-16.457,.171,7.937,9.578,stone,MARBLE)
      B(-3.572,5.73,-16.499,.237,4.147,9.688,cream,PLASTER)
      B(-8.72,7.486,-16.529,10.383,.186,9.723,pale,PLASTER)
      for(let z of [-20.831,-11.842]){
         for(let t of [.177,.321,3.121,3.387,6.457,7.211]){
            B(-8.753,t,z,10.249,.101,.154,t===3.387?brass:umber,MARBLE)
         }
      }
      for(let j=0;j<9;j++){
         const x=-4.271-j*1.066
         B(x,1.747,-11.826,.919,2.681,.069,0xdcc7a8,MARBLE)
         B(x,5.197,-11.841,.944,2.153,.072,0xc6b296,MARBLE)
         for(let s of S)B(x+s*.481,1.862,-11.854,.041,2.997,.054,umber,MARBLE)
      }
      for(let x of [-8.831,-5.337]){
         lampBar(a,x,2.106,-11.931,.169,pi)
      }
      for(let z of [-20.911,-19.367,-16.688,-14.021,-12.134]){
         B(-13.732,3.634,z,.152,7.397,.331,0xbcab94,MARBLE)
         B(-13.614,3.479,z,.161,.542,.441,stone,MARBLE)
         B(-13.627,.197,z,.204,.45,.463,stone,MARBLE)
         lampBar(a,-13.637,2.084,z,.161,half)
      }
   },function elevators(){
      for(let i=0;i<4;i++){
         const x=-5.154-i*2.398
         B(x,1.387,-21.081,2.112,2.749,.207,0x574435,METAL)
         for(let s of S){
            B(x+s*.924,1.392,-20.996,.161,2.796,.147,pale,MARBLE)
            B(x+s*.416,1.193,-20.962,.811,2.384,.157,0x9c7d5f,METAL)
            B(x+s*.416,1.167,-20.873,.733,2.228,.052,0x987b55,FLUTE)
            B(x+s*.082,1.166,-20.833,.019,2.161,.022,brass,METAL)
         }
         B(x,2.559,-20.919,1.779,.181,.099,0x584230,METAL)
         B(x,2.546,-20.849,.326,.117,.064,cast,METAL)
         B(x+.079,2.548,-20.802,.053,.068,.047,0xff9d43,LAMP)
         B(x+.016,2.884,-21.037,2.249,.253,.364,stone,MARBLE)
         for(let s of S)B(x+s*.871,2.736,-20.934,.241,.393,.194,0xcfbfa1,MARBLE)
         if(i<3){
            B(x-1.189,1.347,-21.163,.173,.473,.144,brass,METAL)
            for(let s of S)C(x-1.185,1.347+s*.064,-21.079,.057,.029,.054,cream,LAMP,0,half)
         }
      }
      ink.nameplate('lifts',-6.613,3.177,-20.728,2.35,.244)
      B(-6.613,3.174,-20.786,2.471,.31,.087,walnut,TIMBER)
   },function coffers(){
      // Lower coffer over the transverse approach, open to the higher
      // stair volume at the side of the gold rail.
      B(-6.451,4.472,-15.137,5.446,.227,2.961,0xd9cbb8,PLASTER)
      for(let s of S){
         const z=-15.117+1.417*s
         B(-6.475,4.241,z,5.515,.381,.356,stone,MARBLE)
         B(-6.474,4.039,z,5.539,.092,.46,cream,PLASTER)
         for(let j=0;j<11;j++){
            const x=-8.871+j*.478
            C(x,3.979,z,.266,.073,.252,stone,MARBLE)
            C(x,3.924,z,.167,.043,.167,brass,METAL)
            if(near)for(let t of S)B(x+t*.162,4.083,z,.059,.11,.482,umber,PLASTER)
         }
         B(-6.57,4.332,-15.081+s*.931,4.484,.157,.127,0xbfa98b,MARBLE)
      }
      for(let i=0;i<5;i++){
         const t=i*tau/5
         C(xc+sin(t)*1.987,7.303,zc+cos(t)*1.991,.241,.313,.241,warm,LAMP)
      }
   })
}

function chandelier(a,x,z,y,w,d,zRing=false,height=3.846){
   const {G,box:B,pill:C,ball:E,k,near}=a
   const r=k.rng(1861+round(abs(z*24.38)))
   G(x,y,z,0,()=>{
      const drop=height-y
      for(let i of S)for(let j of S){
         C(i*w*.314,drop*.5,j*d*.261,.026,drop,.026,0xc99a58,METAL)
         C(i*w*.314,drop-.048,j*d*.261,.103,.079,.103,bronze,METAL)
      }
      if(zRing){
         C(0,.327,0,w*.966,.121,w*.974,brass,METAL)
         C(0,.241,0,w*.861,.116,w*.863,silk,LAMP)
      }else{
         B(0,.339,0,w-.039,.162,d-.052,cast,METAL)
         B(0,.263,0,w-.127,.082,d-.127,0xe9c382,METAL)
         B(0,.236,0,w-.211,.064,d-.181,warm,LAMP)
      }
      function crystals(side,interior=false){
         const dx=w*(interior?.704:1),dz=d*(interior?.64:1),l=zRing?pi*dx:side===0?dx:dz
         const count=max(6,round(l/(near?.073:.111))),v=interior?.201:.289
         for(let j=0;j<count;j++){
            const t=(j+.5)/count,h=.33+r()*.183+(interior?.147:0),angle=t*tau
            const width=near?.046:.063,tint=[0xe6c596,0xe4d1a9,0xd6c2a6,0xffefd4][j%4]
            if(zRing){
               B(.49*dx*sin(angle),v-h*.5,.49*dx*cos(angle),width,h,.046,tint,CRYSTAL,angle)
            }else for(let s of S){
               const x=side===0?(t-.5)*dx:s*dx*.5,z=side===0?s*dz*.5:(t-.5)*dz
               B(x,v-h*.5,z,width,h,.048,tint,CRYSTAL,angle*.376)
               if(j%5===0&&near)B(x,v-h-.027,z,width*1.237,.072,.048,silk,CRYSTAL,.718,.121,.144)
            }
         }
      }
      for(let n=0;n<2;n++){
         crystals(0,n===1)
         if(!zRing){
            crystals(1,n===1)
            for(let s of S){
               B(s*w*(n?.359:.502),.235-n*.07,0,.043,.124,d*(n?.637:1),brass,METAL)
               B(0,.232-n*.068,s*d*(n?.318:.499),w*(n?.713:1),.114,.055,brass,METAL)
            }
         }
      }
      if(!zRing){
         for(let i=-3;i<=3;i++){
            const x=i*w*.108
            B(x,.097,0,.037,.119,d*.696,0xbb8845,METAL)
            for(let j of S)C(x,.048,j*d*.168,.073,.139,.073,silk,LAMP)
         }
      }
   })
}
function lighting(a){
   for(let z of [-7.792,-14.944,-20.154])stage(a.k,function chandelierRow(){chandelier(a,0,z,3.098,3.143,1.326)})
   stage(a.k,function vestibuleLight(){chandelier(a,0,-2.719,4.421,1.896,1.896,true,6.749)},
      function elevatorLight(){chandelier(a,-6.671,-15.61,3.134,1.883,1.879,true,4.569)})
}

function lobby(k,b,p){
   const data=supplies(k,b,p),d={name:'Martinique New York',id:1083630,geometry:upholstery}
   const a=K.fixtures(k,d,data.main),g=K.fixtures(k,{...d,name:'Martinique glass'},data.clear)
   sites.set(k.parent,{motion:data.motion,k})
   a.glass=g.box
   portico(a)
   walls(a)
   seating(a)
   desk(a)
   staircase(a,data)
   elevatorHall(a)
   decoration(a)
   lighting(a)
   stage(k,function install(){a.deliver();g.deliver()})
}

L.martinique={
   lon:-73.98783107693272,lat:40.748240515048764,north:28.997151746914067,w:36,depth:55,h:62,
   phased:true,nearRange:117,midRange:164,bins:[],label:'Martinique New York',walk,block,
   init(k,b){
      this.y=k.height(b.x,b.z)+F
   },
   build(k,b,lod){
      if(lod)return
      k.group(b.x,F,b.z,b.ry,()=>lobby(k,b,this))
   },
   prepareView(group,eye,site){
      const data=sites.get(group)
      if(!data)return
      const [x,z]=site.toLocal(eye.x,eye.z)
      gaze(data,group,x,z,eye.y-site.Y-F)
   }
}
window.CityMartinique={attach,hotel,tower}
})()
