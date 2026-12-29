// William Van Alen's 1930 ground floor. Public plan, photographs and
// measurements in research/chrysler.md. All artwork made for this scene.
// In Chrysler coordinates, -X is Lexington, +Z is East 42nd Street.
;(()=>{
 const {PI,sin,cos,abs,max,min,hypot,sqrt,atan2,round,floor}=Math,Q=PI/2,tau=PI*2,S=[-1,1]
 const cy=.095,cx=-8.88,halls=[-11.61,-3.902,3.902,11.61]
 const wall=6.38,bx=-16.684,bz=18.279,apron=-13.196,run=apron-bx
 const pitch=.165,top=pitch*28
 const clamp=t=>min(1,max(0,t))
 // A single path coordinate through the two curved stairs. The doors
 // at their upper landings close off the upper office floors.
 function stairs(x,z){
   const d=abs(z)-bz
   if(abs(d)>1.816||x>apron+.295)return null
   if(x<bx){
     const r=hypot(bx-x,d)
     if(r<.532||r>1.813)return null
     return cy+pitch*(10+9*(atan2(d,bx-x)+Q)/PI)
   }
   if(abs(d)<.535)return null
   if(d<0)return cy+pitch*10*clamp((apron-x)/run)
   if(x>apron-.215)return null
   return cy+pitch*(19+9*clamp((x-bx)/(run-.913)))
 }
 function clear(x,z,inside){
   const u=abs(z)
   if(x<apron+.12&&u>16.072&&u<20.475){
     if(Number.isFinite(stairs(x,z)))return true
     return false
   }
   if(!inside)return false
   if(x> -4.564&&x< -2.797){
     const d=min(abs(u-11.61),abs(u-3.902))
     if(d>1.103&&d<2.21)return false
   }
   // The bowed counter replaces the wider square booth. Keep the
   // stanchions in line with the swing of the adjacent steel doors.
   if(x> -6.308&&x< -4.469&&u<1.789)return false
   return true
 }
 const rooms=new WeakMap()
 function prepareView(group,eye,site){
   let c=rooms.get(group)
   if(!c){
     c={visible:null,private:group.children.filter(o=>o.material?.userData?.chryslerInterior)}
     rooms.set(group,c)
   }
   if(!c.private.length)return
   // The polished liners are visible from acute angles on both cross
   // streets. Keep the full room at grade, including its door thresholds.
   const show=eye.y-site.Y<17.73
   if(show!==c.visible){
     c.visible=show
     for(const m of c.private)m.visible=show
   }
 }
 const sharedShade=`
   uniform int vanKind;
   uniform sampler2D vanNoise;
   vec3 vanTap(vec2 p){return texture2D(vanNoise,p/192.).rgb-.5;}
   float vanR(vec2 p){return texture2D(vanNoise,p/192.).r-.5;}
   float vanPad(vec2 p){return 1./(1.+dot(p,p));}
   float vanThin(float h,float w){
     return 1.-smoothstep(.0,w,abs(h));
   }
   float vanHall(float zv){
     return (abs(zv)>7.75?11.61:3.902)*(zv<0.?-1.:1.);
   }
   vec3 vanMask(float u,float v,float wd,float pitch){
     float n=abs(u)/wd;
     float y=3.472-.512*n-.067*sin(n*11.);
     float strip=abs(fract(u/pitch+.5)-.5);
     float core=(1.-smoothstep(.3,.44,strip))*(1.-smoothstep(.961,1.043,n));
     return vec3(1.,.779,.417)*smoothstep(y-.34,y+.357,v)*
       (1.-smoothstep(6.11,6.68,v))*(.48+core*1.76)*(1.-smoothstep(.84,1.156,n));
   }
   // Approximate what is opposite a reflected point on the floor or pier.
   // The first hit is on a wall, a soffit, or one of the four lift lobbies.
   vec3 vanRoom(vec3 p,vec3 d){
     vec3 m=vec3(.175,.065,.037);
     vec3 I=sign(d)/max(abs(d),vec3(.0001));
     float z0=vanHall(p.z);
     bool bank=p.x>-4.366&&abs(p.z-z0)<2.11;
     float ty=(bank?3.398:6.38)-p.y;
     float tY=d.y>0.?ty*I.y:-p.y*I.y;
     float tX=d.x>0.?((bank?8.854:-4.29)-p.x)*I.x:((bank?-4.317:-27.575)-p.x)*I.x;
     float tZ=bank?(z0+sign(d.z)*1.957-p.z)*I.z:((d.z>0.?27.036:-28.33)-p.z)*I.z;
     if(tX<.015)tX=100.;
     if(tZ<.015)tZ=100.;
     if(tY<.015)tY=100.;
     vec3 w=p+d*min(tX,min(tY,tZ));
     if(tY<min(tX,tZ)){
       if(d.y<0.)m=vec3(.219,.126,.081)*(.86+.16*cos(w.x*1.72+w.z*1.83));
       else if(bank){
         vec2 light=vec2(mod(w.x+3.32+1.319,2.638)-1.319,abs(w.z-z0)-1.156);
         m=vec3(.178,.089,.051)+vec3(4.72,3.81,2.18)*vanPad(light*vec2(8.35,7.13));
       }else if(abs(w.z)>15.91){
         float a=abs(w.x+8.88)-3.132;
         m=vec3(.307,.178,.078)+vec3(.683,.508,.294)*vanThin(a,.54);
       }else m=vec3(.241,.111,.046)*(.76+.37*cos(w.x*1.27+w.z)*sin(w.z*1.6));
     }else if(bank){
       float x=mod(w.x+4.352,3.333);
       float e=abs(x-1.667);
       m=vec3(.218,.077,.029)*(.61+.41*smoothstep(.0,3.,w.y));
       if(w.y<2.53&&e<.708)m=vec3(.063,.029,.021)+vec3(.306,.139,.029)*vanThin(e-.34,.11);
       if(d.x<-.44&&tX<tZ)m=vec3(.526,.22,.123);
     }else if(tX<tZ&&d.x>0.){
       float q=w.z-vanHall(w.z);
       float j=abs(w.z);
       m=vec3(.114,.034,.018);
       if(abs(q)<1.895&&w.y<3.316)m=vec3(.359,.217,.151);
       if(j<1.615)m=vec3(.126,.095,.068)+vec3(.146,.169,.214)*vanThin(w.y-1.99,2.);
       if(j<.638&&w.y>3.66)m+=vec3(3.38,2.666,1.798)*vanThin(w.y-4.72,1.43);
       m+=vanMask(q,w.y,1.93,.416);
       float s=min(abs(j-7.72),min(abs(j-15.35),abs(j-1.88)));
       m+=vec3(1.126,.768,.421)*vanPad(vec2(s*3.55,(w.y-3.422)*2.12));
     }else{
       float u=tX<tZ?w.z:w.x+8.88;
       float sky=1.-smoothstep(2.904,3.345,abs(u));
       if(w.y<2.93){
         float frame=1.-vanThin(abs(fract(u*.59+.5)-.5)-.475,.12);
         m+=sky*(vec3(.274,.472,.671)*clamp(w.y*.44,.22,1.)*frame+vec3(.071,.068,.056));
       }
       m+=vanMask(u,w.y,3.266,.366);
     }
     return m;
   }
   vec3 vanPool(vec3 p){
     float z=abs(p.z);
     float d=min(abs(z-7.752),min(abs(z-15.442),abs(z-1.835)));
     float lamp=vanPad(vec2(d*4.39,(p.y-3.523)*3.127))*vanThin(p.x+4.31,2.8);
     lamp*=2.732*smoothstep(3.262,3.489,p.y);
     float hall=vanPad(vec2((p.x+4.52)*.38,(p.z-vanHall(p.z))*.455))*min(1.,p.y*.24);
     float entry=max(vanPad(vec2((p.x+27.631)*.336,p.z*.244)),vanPad(vec2((p.x+8.88)*.32,(z-27.52)*.329)));
     return vec3(1.962,1.378,.886)*lamp+vec3(.348,.26,.157)*hall+vec3(.283,.256,.235)*entry;
   }
 `
 const wallShade=`
 {
   vec3 P=vanP,N=normalize(vanN);
   vec3 V=normalize((vanFrame*vec4(cameraPosition,1.)).xyz-P);
   if(dot(N,V)<0.)N=-N;
   vec3 D=reflect(-V,N);
   vec2 U=vMapUv;
   float Y=P.y,X=P.x,Z=P.z,A=abs(Z),L=Z-vanHall(Z);
   float u=dot(P.xz,vec2(-N.z,N.x));
   float edge=pow(1.-clamp(dot(V,N),0.,1.),3.);
   vec2 cell=vec2(u,Y);
   bool bank=X> -4.471&&abs(L)<2.23;
   float low=.52+.48*smoothstep(0.,.83,Y);
   float spread=vanR(cell*193.132);
   float soot=.72+.28*smoothstep(.06,.621,Y);
   vec3 light=vanPool(P);
   vec3 result=vec3(.24,.12,.065);
   if(vanKind==0||vanKind==10||vanKind==14){
     // Bookmatched Rouge Flamme. Adjacent slabs reflect the direction
     // of the buff feathering while preserving the full-height figure.
     float w=bank?1.673:1.482;
     float phase=floor(u/w);
     vec2 S=vec2(abs(mod(u,w*2.)-w),Y);
     S.x+=floor(phase*.5)*3.781;
     if(!bank)S.x+=.154*u;
     vec3 n=vanTap(S*vec2(4.872,bank?1.748:.712));
     vec3 b=vanTap(S*vec2(18.57,13.18));
     vec3 c=vanTap(S*vec2(72.816,54.431));
     vec2 r=S+vec2(.049*sin(Y*2.173),.097*cos(S.x*11.7))+.152*n.xy+.063*b.zy+.024*c.xy;
     vec3 top=vanTap(r*vec2(8.974,3.92));
     vec3 mid=vanTap(r*vec2(39.393,28.72));
     vec3 fine=vanTap(r*vec2(117.34,83.21));
     float spin=r.x*27.392+3.178*sin(r.y*3.126+S.x)+7.186*n.x+2.571*mid.x;
     float wave=sin(spin)+.498*sin(3.73*spin+19.83*r.y);
     float t=top.x*.459+mid.y*.258+fine.z*.194+spread*.088+.074*wave+.382*n.x;
     float seam=abs(mod(u+.0015,w)-.0015);
     float crack=1.-smoothstep(.0,.071,abs(.165*wave+top.y+.083*mid.z+.037*c.z));
     float buff=smoothstep(.067,.562,t+crack*.087);
     vec3 rock=mix(vec3(.116,.031,.014),vec3(.445,.221,.09),buff);
     rock+=vec3(.491,.307,.161)*crack*(.067+.435*smoothstep(-.14,.401,t));
     rock*=clamp(1.+.671*t+.203*wave+.271*mid.x+.421*c.x+.19*fine.x,.353,1.789);
     if(vanKind==10)rock=mix(vec3(.016,.013,.014),vec3(.078,.061,.051),buff)+.028*crack;
     if(vanKind==14)rock=vec3(.128,.121,.112)*(.92+.31*mid.y+.46*spread+.43*smoothstep(.257,.364,c.x));
     float p=abs(mod(P.x+3.32+1.319,2.638)-1.319);
     float spots=bank?vanPad(vec2(p*2.243,(Y-3.233)*1.04)):0.;
     float shade=bank?.737+.966*spots:.621+.116*smoothstep(1.747,5.83,Y);
     float aperture=bank?smoothstep(.0,.69,min(X+4.72,9.024-X)):1.;
     float joint=max(vanThin(seam,.0078),vanThin(abs(mod(Y+.001,3.47)-.001),.0065));
     vec3 reflected=vanRoom(P,D+.011*(b-.36*n));
     vec3 spec=mix(vec3(.054),vec3(.111),buff)*(.61+1.06*edge);
     result=rock*(vec3(shade)+light*.864+vec3(.323,.244,.184)*spots)*soot*(1.-.269*joint)*(.87+.13*aperture);
     result+=reflected*spec+light*.103+vec3(.158,.109,.065)*spots;
     if(vanKind==10&&A>15.96&&X< -13.191){
       vec2 area=vec2((X+16.823)*.463,(A-18.279)*.625);
       float spill=vanPad(area+vec2(.0,abs(Y-6.19)*.451));
       result+=vec3(.043,.025,.009)*spill;
     }
     if(vanKind==14)result*=.912+.19*max(N.y,0.);
   }else if(vanKind==1||vanKind==2||vanKind==4||vanKind==12||vanKind==15){
     vec3 m=vanRoom(P,D);
     float br=vanR(vec2(u*147.62,Y*.387));
     float flute=pow(max(0.,cos(13.*D.x-7.083*D.z+1.81*N.y)),10.);
     float cool=pow(max(0.,dot(D,normalize(vec3(-.914,.198,.12)))),13.);
     float rise=smoothstep(-.88,.58,D.y);
     float glow=vanThin(D.y-.275,.247);
     vec3 c=vec3(.054,.049,.047)+vec3(.184,.141,.106)*rise+
       vec3(.491,.347,.199)*flute+vec3(.175,.276,.413)*cool+
       vec3(.392,.362,.331)*glow+light*.351+m*.378;
     c*=vec3(1.,1.041,1.147)*(.634+.089*br+.048*spread);
     if(vanKind==2)c=c*.108+vec3(.0074,.005,.005);
     if(vanKind==4)c*=vec3(.321,.218,.128);
     if(vanKind==12)c*=vec3(1.044,.66,.291);
     if(vanKind==15)c*=vec3(.179,.0695,.036);
     if(vanKind==1&&X< -4.35&&X> -4.847&&A<.67&&Y<3.326){
       float rim=vanThin(Y-3.182,.66);
       c*=.69+.22*rise;
       c+=vec3(.095,.159,.241)*rim;
     }
     result=c*(.86+.14*low);
   }else if(vanKind==3){
     float u1=U.x;
     float r=vanR(U*vec2(33.4,3.18));
     float v=sin(16.*u1+2.931*r+.117*Y);
     float fall=1.-smoothstep(.0,.321,Y-3.155);
     float z0=vanR(U*vec2(111.54,34.35));
     result=vec3(3.51,2.011,.902)*(.88+.118*v+.119*r+.061*z0-.354*fall);
   }else if(vanKind==5){
     vec3 p=vanRoom(P,D);
     float silver=pow(.5+.5*cos(14.127*D.x+9.186*D.z+1.424*D.y),12.);
     float daylight=.33+.524*smoothstep(-.48,.371,D.y);
     result=mix(vec3(.016,.022,.027),vec3(.092,.226,.323),daylight)+p*(.216+.25*edge)+.042*silver;
     if(Y<2.91&&((X< -27.27&&A<3.81)||(A>26.69&&abs(X+8.88)<3.804))){
       // The three flanking door banks face the daylight on the avenue.
       // Parallax moves the street and windows behind the glass as one
       // walks by. Keep their blue light out of the varnished shop fronts.
       float side=max(.103,abs(dot(N,V)));
       vec2 street=vec2(u,Y)-vec2(dot(V.xz,vec2(-N.z,N.x)),V.y)*21.48/side;
       float grid=mod(street.x+.484,3.063);
       float span=mod(street.y-.162,4.27);
       vec3 tower=vec3(.298,.33,.396);
       tower*=.78+.267*vanR(floor(street*vec2(.3265,.234)));
       float pane=smoothstep(.173,.377,grid)*(1.-smoothstep(2.662,2.857,grid))*smoothstep(.198,.418,span)*(1.-smoothstep(3.27,3.67,span));
       float sun=smoothstep(1.28,1.453,grid)*(1.-smoothstep(1.586,1.734,grid));
       tower=mix(tower,vec3(.041,.101,.208),pane*(1.-sun*.73));
       tower+=vec3(.081,.177,.273)*smoothstep(3.24,8.,street.y);
       float track=1.-smoothstep(-.13,.42,street.y);
       tower=mix(tower,vec3(.161,.209,.244)*(.71+.39*vanR(street*vec2(.272,.612))),track);
       float edgeShade=.786+.214*smoothstep(.009,.1,min(U.x,U.y));
       result+=tower*edgeShade*.815+vec3(.117,.217,.279)*smoothstep(1.03,2.78,Y);
     }
   }else if(vanKind==6){
     float e=vanR(vec2(U.x*237.,U.y*9.1));
     float g=vanR(vec2(U.x*61.,U.y*19.1));
     float m=vanR(vec2(U.x*163.,U.y*111.));
     float edgeBand=smoothstep(.0,.131,min(U.x,1.-U.x))*(1.-smoothstep(.736,1.011,U.y));
     float gild=smoothstep(.236,.59,outgoingLight.g);
     float flare=pow(.5+.5*cos(D.z*8.7+D.x*6.81+.614),8.);
     result=outgoingLight*vec3(.91,.793,.657)*(.721+.71*edgeBand+.279*e+.316*g+.15*m+.332*spread);
     result+=gild*vec3(.646,.437,.189)*(.27+.773*flare)+vanRoom(P,D)*(.069+.13*edge);
     result*=.72+.28*low;
   }else if(vanKind==7){
     result=outgoingLight*vec3(1.071,.974,.835)*(.837+.287*spread)+light*.127;
   }else if(vanKind==8){
     float c=vanR(P.xz*3.43);
     float g=vanR(P.xz*63.21);
     float islet=vanPad(vec2(mod(X+4.639,2.638)-1.319,abs(L)-1.156)*3.25);
     float tile=max(vanThin(mod(X+.002,1.042)-.002,.004),vanThin(mod(Z+.002,1.031)-.002,.004));
     result=vec3(.152,.096,.047)*(.84+.217*c+.151*g-.122*tile)+light*.074+vec3(.364,.289,.202)*islet;
   }else if(vanKind==9){
     float t=vanR(P.xz*18.41),v=vanR(P.xz*117.);
     vec3 b=vanTap(P.xz*vec2(3.14,3.27));
     vec3 object=texture2D(map,U+(.927*b.xy+.416*t+.236*v)/vec2(1024.,1408.)).rgb;
     float haze=.141+.161*b.x+.12*t+.072*v;
     float medium=smoothstep(.001,.284,dot(object,vec3(.41,.377,.213)));
     vec3 paint=mix(outgoingLight,object,.73);
     paint=mix(paint,vec3(.284,.151,.066),clamp(.167+haze*.711,.013,.47));
     result=paint*vec3(.716,.617,.496)*(.797+.176*t+.212*v+.19*b.z)+light*.103;
     float buff=pow(max(.0,1.-abs(D.y)),2.);
     result+=vec3(.181,.131,.071)*buff+vec3(.069,.056,.045)*(1.-medium);
   }else if(vanKind==11)result=vec3(4.644,3.459,2.227);
   else if(vanKind==13)result=vec3(1.966,2.086,2.516);
   else if(vanKind==16){
     float stripe=pow(.5+.5*sin(D.x*13.72+D.z*18.333),13.);
     result=outgoingLight*vec3(1.212,1.081,.907)*(.78+.134*spread)+vanRoom(P,D)*(.166+.181*edge)+.037*stripe;
   }
   outgoingLight=max(result,vec3(.001));
 }
 `
 const travertineShade=`
 {
   vec3 P=vanP,V=normalize((vanFrame*vec4(cameraPosition,1.)).xyz-P);
   vec2 U=P.xz;
   float X=U.x,Z=U.y,A=abs(Z),L=Z-vanHall(Z);
   float bank=smoothstep(-4.493,-4.217,X);
   float hallZ=mix(Z,L,bank);
   vec2 line=vec2(X,abs(hallZ));
   vec2 w=mat2(.707106,-.707106,.707106,.707106)*line;
   vec2 tile=floor(w/.924);
   vec2 t=mod(w,.924);
   float s=step(.51,mod(tile.x+tile.y,2.));
   vec2 grain=mix(w,w.yx,s)+tile*vec2(75.945,41.216);
   vec3 b=vanTap(grain*vec2(1.316,8.17));
   vec3 c=vanTap(grain*vec2(8.76,72.819));
   vec3 d=vanTap(grain*vec2(41.9,209.11));
   vec3 e=vanTap(tile*7.212);
   float band=grain.y+sin(.81*grain.x)*.017+b.x*.021;
   float calcite=.661*sin(152.39*band)+sin(43.163*band+.97*c.z);
   float seam=1.-smoothstep(.0018,.0061,min(min(t.x,t.y),.924-max(t.x,t.y)));
   float vein=1.-smoothstep(.006,.073,abs(c.x+.16*d.x+b.y));
   float saw=1.+.198*b.x+.237*c.y+.142*d.x+.418*e.x+.087*calcite-.119*vein-.53*seam;
   vec3 floorStone=mix(vec3(.375,.199,.082),vec3(.622,.455,.255),bank)*saw;
   float pier=length(vec2(X+10.826,A-5.11))-1.095;
   float post=length(vec2((X+4.676)*.61,A))-.786;
   float opening=min(1.93-abs(L),8.94-X);
   float west=-20.391+min(7.18,max(0.,A-4.472)*.6252);
   float zDist=min(min(X+27.738,(Z<0.?28.45:27.117)-A),max(4.448-A,(X-west)*.758));
   float wallOcclusion=min(mix(min(zDist,-4.266-X+max(0.,1.931-abs(L))),opening,bank),min(pier,post));
   vec2 gate=max(abs(vec2(X+3.793,abs(L)-1.404))-vec2(.68,.189),vec2(0.));
   wallOcclusion=min(wallOcclusion,length(gate));
   float occlusion=.285+.54*smoothstep(-.061,.455,wallOcclusion)+.175*smoothstep(.076,1.84,wallOcclusion);
   float nearDoor=max(vanPad(vec2((X+27.655)*.23,A*.302)),vanPad(vec2((X+8.88)*.32,(A-27.595)*.193)));
   float loc=abs(X+8.88);
   float key=A>15.81?abs(loc-3.73):abs(A-(3.612+min(11.638,max(0.,(X+20.286)*1.594))));
   float edging=1.-smoothstep(.016,.022,abs(key-.058));
   if(X> -4.3||key>4.12)edging=0.;
   vec2 spots=vec2(mod(X+4.639,2.638)-1.319,abs(L)-1.156);
   float lamps=vanPad(spots*1.162);
   vec3 illumination=vec3(.52,.406,.358)*(.87+.279*nearDoor)+bank*(vec3(.167,.267,.338)+vec3(.309,.29,.201)*lamps);
   illumination+=vanPool(P)*.56;
   vec3 D=reflect(-V,normalize(vec3(.0094*c.x+.0091*d.y,1.,.0098*c.z+.0077*d.x)));
   vec3 refl=vanRoom(P,D)*.513+vanRoom(P,D+.019*vec3(d.y,1.,c.x))*.283+vanRoom(P,D-.026*vec3(c.y,1.,d.x))*.204;
   vec2 sheet=vec2(X+10.826,Z-sign(Z+D.z*5.4)*5.11);
   float dist=dot(D.xz,D.xz);
   float hp=-dot(sheet,D.xz)/max(.0001,dist);
   float n=length(sheet+D.xz*hp);
   if(hp>0.&&hp*D.y<6.38&&n<1.117){
     float g=smoothstep(1.868,4.38,hp*D.y);
     float p=.5+.5*cos(n*22.7);
     refl=mix(vec3(.057,.026,.013),vec3(2.737,1.943,.713),g*p*(1.-smoothstep(.557,.971,n)));
   }
   float edge=pow(1.-clamp(V.y,.0,1.),3.72);
   float sense=.067+.276*edge+.021*b.x+.02*d.y;
   vec3 surface=mix(floorStone,vec3(.072,.044,.034),edging)*illumination;
   surface=(surface+refl*sense*(.82+.16*saw))*occlusion;
   outgoingLight=surface*(.753+.247*max(.0,normalize(vanN).y));
 }
 `
 function build(k,b){
   const {T,group:G,box:B,plane:P,rod:R}=k,phases=k.phases||((...a)=>a.forEach(f=>f()))
   const c=k.shared.chryslerLobby||={}
   const inv=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,(k.height?.(b.x,b.z)||0)+cy,b.z).invert()
   const seed=k.rng(19300527)
   if(!c.tiles){
     const w=192,d=new Uint8Array(w*w*4)
     for(let i=0;i<d.length;i++)d[i]=floor(seed()*256)
     const tex=new T.DataTexture(d,w,w,T.RGBAFormat)
     tex.wrapS=tex.wrapT=T.RepeatWrapping
     tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
     tex.generateMipmaps=tex.needsUpdate=true
     c.tiles=tex
   }
   const scratch=new T.PlaneGeometry(),q=new T.Matrix4(),e=new T.Euler(),v=new T.Vector3()
   function panel(x,y,z,w,h,m,a=0,u=0,v0=0,s=1,t=1,tilt=0){
     for(let j=0;j<4;j++)scratch.attributes.uv.setXY(j,u+s*(j%2),v0+t*(j<2?1:0))
     q.makeRotationFromEuler(e.set(tilt,a,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z)
     k.add(scratch,m,q)
   }
   function face(m,pts,idx=[0,1,2,0,2,3],uv){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
     if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(idx);g.computeVertexNormals();k.add(g,m)
   }
   const cone=(x,y,z,r,t,h,m,n=16)=>{
     const src=new T.CylinderGeometry(t,r,h,n)
     k.add(src,m,q.makeTranslation(x,y,z))
   }
   const post=(x,z,y,h,r,m,n=12)=>R(x,y,z,x,y+h,z,r,m,n)
   const strut=(x,y,u,v,z,w,m,d=w)=>B((x+u)*.5,(y+v)*.5,z,hypot(x-u,y-v),w,d,m,0,0,atan2(v-y,u-x))
   const stripe=(x,z,u,v,y,h,d,m)=>B((x+u)*.5,y,(z+v)*.5,hypot(x-u,z-v),h,d,m,atan2(z-v,u-x))
   // One linked program for all wall and trim surfaces. Projecting the
   // fixtures onto analytic room planes keeps the specular highlights
   // attached to the surfaces when the player walks or turns around.
   function material(id,kind,map=c.tiles){
     if(c[id])return c[id]
     const m=new T.MeshBasicMaterial({map,side:T.DoubleSide})
     m.userData.noShadow=m.userData.chryslerInterior=true
     m.defines={...m.defines,TERRAIN_DEPTH:1}
     m.customProgramCacheKey=()=>kind===20?'VanAlenFloor03':'VanAlenWalls03'
     m.onBeforeCompile=s=>{
       s.uniforms.vanFrame={value:inv}
       s.uniforms.vanKind={value:kind}
       s.uniforms.vanNoise={value:c.tiles}
       const head='uniform mat4 vanFrame;varying vec3 vanP;varying vec3 vanN;\n'
       s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         vanP=(vanFrame*modelMatrix*vec4(position,1.)).xyz;
         vanN=mat3(vanFrame*modelMatrix)*normal;
       `)
       s.fragmentShader=head+sharedShade+s.fragmentShader.replace('#include <opaque_fragment>',
         (kind===20?travertineShade:wallShade)+'\n#include <opaque_fragment>\n')
     }
     return c[id]=m
   }
   const marble=material('rouge',0),silver=material('nirosta',1),iron=material('graphite',2),onyx=material('onyx',3)
   const dark=material('brass',4),glass=material('plate',5),ceiling=material('soffit',8),nero=material('nero',10)
   const paper=material('lamp',11),bronze=material('bronze',12),opal=material('opal',13)
   const terrazzo=material('step',14),lacquer=material('door',15),stone=material('floor',20)
   let lotus,plates,mural,flag,display
   function atlases(){
     phases(function lotusArt(){lotus=c.lotus||material('lotus',6,k.tex(512,1024,drawLotus,true))},
       function typography(){plates=c.plates||material('plates',7,k.tex(1024,768,drawSigns,true))},
       function exhibition(){display=c.display||material('display',16,k.tex(960,512,drawStores,true))},
       function american(){flag=c.flag||material('flag',7,k.tex(384,208,drawFlag,true))},
       paintCeiling)
   }
   // A mirrored half of a figured veneer door. The stems, metal arcs
   // and scalloped leaves follow the lobby's rising lotus motif.
   function drawLotus(g,W,H){
     const r=k.rng(1719)
     g.fillStyle='#271009';g.fillRect(0,0,W,H)
     for(const s of S){
       g.save();g.translate(256,0);g.scale(s,1);g.beginPath();g.rect(0,0,256,1024);g.clip()
       const fill=(f,col)=>{const p=new Path2D(f);g.fillStyle=col;g.fill(p)}
       const draw=(f,w=3,color='#e3ab56')=>{
          const p=new Path2D(f)
          g.lineWidth=w+2.54;g.strokeStyle='#42200e';g.stroke(p)
          g.lineWidth=w;g.strokeStyle=color;g.stroke(p)
          g.lineWidth=.87;g.strokeStyle='#ffeeaa';g.stroke(p)
       }
       const grad=g.createLinearGradient(0,0,256,0)
       for(const [t,col]of [[0,'#351312'],[.356,'#772608'],[.443,'#c48237'],[.482,'#9b5d18'],[.643,'#dc993b'],[.699,'#ad5c17'],[.737,'#733309'],[1,'#43190a']])grad.addColorStop(t,col)
       g.fillStyle=grad;g.fillRect(0,0,256,1024)
       // Alternating cuts of orange burl and dark Cuban hardwood.
       for(let j=0;j<5;j++){
         let y=92+188*j
         fill('M 9 '+(y+124)+' L 109 '+(y+69)+' L 109 '+(y+289)+' Q 49 '+(y+202)+' 9 '+(y+195)+' Z',j%2?'#4f180f':'#722914')
         fill('M 191 '+y+' Q 219 '+(y+58)+' 251 '+(y+111)+' L 191 '+(y+174)+' Z','#924810')
       }
       for(let j=0;j<365;j++){
         const x=258*r(),y=1024*r(),w=7+r()*22,h=12+r()*35,tilt=r()-.5
         g.strokeStyle=j%3?'#280c0937':'#ffe8a533'
         for(let l=3;l<=5;l++){
           g.beginPath();g.ellipse(x,y,w*l*.157,h*l*.178,tilt,.4,5.7);g.lineWidth=.42+r()*.92;g.stroke()
         }
       }
       // Fountain of five contrasting flutes.
       fill('M 2 0 L 256 0 L 256 420 Q 228 230 39 408 L 11 625 Z','#441913')
       const fan=(t)=>[7+t*236,18+202*pow(t,1.69)]
       function pow(x,y){return Math.pow(x,y)}
       for(let j=0;j<6;j++){
         const t=j/6,[x,y]=fan(t),[X,Y]=fan(t+.155)
         const a=8+22*t
         let p='M '+a+' 397 C '+(a+4)+' 207 '+(x*.75)+' 126 '+x+' '+y+
            ' Q '+((x+X)/2)+' '+(Y+49-17*t)+' '+X+' '+Y+
            ' C '+(X*.697)+' '+(99+.64*Y)+' '+(a+19)+' 247 '+(a+2.65)+' 397 Z'
         fill(p,j%2?'#1d1111':'#b06122');draw(p,1.87,'#c28d4b')
       }
       draw('M 5 9 Q 208 34 249 235',4.1)
       draw('M 5 182 Q 194 167 252 420',3.12)
       for(let j=0;j<3;j++){
         const y=374+214*j
         g.save();g.translate(0,y);g.scale(1,1-j*.079)
         const p='M 8 184 C 16 61 67 -4 113 -20 Q 211 -47 248 74 L 249 209 C 242 146 229 39 190 24 C 153 7 106 40 85 72 Q 29 128 8 244 Z'
         fill(p,j===1?'#642717':'#5c2110')
         draw('M 5 66 Q 10 3 105 -13 Q 242 -48 256 211',3.5)
         draw('M 15 204 C 22 101 91 6 145 -14 Q 237 -45 248 82',4.62)
         draw('M 56 113 Q 90 37 154 .1 Q 206 -27 237 28',1.866)
         draw('M 244 73 C 230 5 181 14 179 43 C 176 69 203 67 199 50',3.65)
         draw('M 225 38 Q 177 35 200 7 L 205 26 Q 217 24 225 38',2.64)
         fill('M 13 238 Q 28 144 123 79 Q 32 188 18 263 Z','#d28f42')
         if(j===2)draw('M 224 179 C 205 123 245 105 247 60 Q 250 196 217 220 M 49 218 L 21 157 Q 59 176 49 218',3.86)
         g.restore()
       }
       for(let y of [297,341,365,392,409])draw('M 1 '+y+' Q 24 '+(y-4)+' 44 '+(y+6),2.44)
       fill('M 4 406 L 32 426 L 5 684 Z','#1d1411')
       for(let i=0;i<4;i++)fill('M 4 '+(413+43*i)+' l 13 20 l -13 18 Z',i%2?'#c28030':'#f3bf5e')
       draw('M 16 398 Q 7 656 8 971 L 256 955',4.09)
       draw('M 12 967 Q 54 838 104 806 M 52 866 Q 133 789 165 764',3.37)
       draw('M 251 2 L 6 2 L 6 1003',5.08)
       const sk=g.createLinearGradient(0,940,0,1024)
       sk.addColorStop(0,'#bb9157');sk.addColorStop(.43,'#debe82');sk.addColorStop(.862,'#a48251');sk.addColorStop(1,'#62421e')
       g.fillStyle=sk;g.fillRect(3,963,253,61)
       g.restore()
     }
   }
   function drawSigns(g,w,h){
     const r=k.rng(70719)
     g.fillStyle='#201b19';g.fillRect(0,0,w,h);g.textAlign='center'
     const type=(str,x,y,size,col='#f7dcab',family='Georgia',width=230)=>{
       g.fillStyle=col;g.font=size+'px '+family;g.fillText(str,x,y,width)
     }
     const border=(x,y,w,h,col='#dec28e',line=2)=>{
       g.lineWidth=line;g.strokeStyle=col;g.strokeRect(x,y,w,h)
     }
     const z=g.createLinearGradient(0,0,256,320)
     z.addColorStop(0,'#24211f');z.addColorStop(.493,'#4a4034');z.addColorStop(.63,'#393233');z.addColorStop(1,'#1b1a18')
     g.fillStyle=z;g.fillRect(0,0,256,320)
     border(7,7,242,306);border(11,11,234,298,'#a28356',1)
     type('C H R Y S L E R',128,35,21)
     type('B U I L D I N G',128,51,13)
     type('D I R E C T O R Y',128,75,13)
     const offices=['ADMINISTRATION','BUILDING SERVICES','CONFERENCE CENTER','ENGINEERING','FINANCE','LEGAL','MANAGEMENT OFFICE','MATERIALS','OPERATIONS','RECEPTION','RESEARCH','SECURITY','TENANT SERVICES']
     for(let i=0;i<offices.length;i++){
       const y=95+i*15.6
       g.textAlign='left';type(offices[i],24,y,11,'#fbdfad','Georgia',167)
       g.textAlign='right';type(String([24,7,12,21,24,45,21,16,27,7,64,1,42][i]),231,y,10)
       g.fillStyle='#f3d48866';g.fillRect(24,y+3,207,1)
     }
     g.textAlign='center'
     type('4:54',384,172,106,'#fff4d6','Georgia',205)
     type('405 LEXINGTON AVENUE',384,243,16)
     g.fillStyle='#d8cebd';g.fillRect(512,0,256,320)
     border(521,9,238,302,'#725943',2)
     type('B U I L D I N G',640,51,18,'#271e15')
     type('G U I D E',640,76,15,'#392c22')
     for(let h=0;h<4;h++){
       const y=116+42*h
       g.fillStyle='#6c5b48';g.fillRect(535,y-24,211,1)
       type(['2 – 16','17 – 29','30 – 50','51 – 71'][h],640,y,18,'#231913')
       type(String.fromCharCode(65+h)+'    E L E V A T O R S',640,y+13,10,'#30271f')
     }
     g.fillStyle='#817666';g.fillRect(768,0,256,320)
     border(776,9,239,302);type('F I R E',896,38,19);type('D E P A R T M E N T',896,77,13)
     g.fillStyle='#a92c15';g.beginPath();g.moveTo(843,107);g.lineTo(949,107);g.lineTo(896,194);g.fill()
     type('F D N Y',896,134,21,'#fff5dc')
     type('S E R V I C E',896,251,16)
     for(let i=0;i<4;i++){
       const x=i*256
       g.fillStyle='#211d19';g.fillRect(x,320,256,192)
       border(x+8,326,241,177,'#c9c6b7',3)
       type(['2','17','30','51'][i],x+128,389,61,'#f4ebdc')
       type('TO',x+128,425,27,'#ede5db')
       type(['16','29','50','71'][i],x+128,485,60,'#fbf7ed')
     }
     for(let i=0;i<3;i++){
       const x=64+i*128
       g.fillStyle='#e1b875';g.fillRect(x-59,514,118,249)
       g.fillStyle='#faedd1';g.fillRect(x-51,517,102,238)
       if(i===0)for(let [j,u]of [...'LEXINGTON'].entries())type(u,x,541+24*j,24,'#2f261f')
       else{
         type(i===1?'42':'43',x,641,63,'#201f1d')
         type(i===1?'N D':'R D',x,668,17,'#201f1d')
         type('S T',x,715,21,'#201f1d')
       }
     }
     g.fillStyle='#dfdcd1';g.fillRect(384,512,321,256)
     type('PLEASE',544,583,25,'#3d332d');type('DO NOT',544,632,31,'#231714');type('ENTER',544,691,26,'#3d332d')
     g.fillStyle='#dfddd5';g.fillRect(705,512,319,256)
     type('I N  C A S E  O F  F I R E',865,549,13,'#64160e')
     type('USE STAIRS',865,578,18,'#871e18');type('DO NOT USE ELEVATORS',865,601,13,'#631912')
     g.fillStyle='#56544a'
     for(let i=0;i<11;i++)g.fillRect(741,620+i*11,116+r()*126,3.74)
   }
   function drawFlag(g,w,h){
     g.fillStyle='#e8e6e2';g.fillRect(0,0,w,h)
     g.fillStyle='#8b1e18';for(let i=0;i<13;i+=2)g.fillRect(0,16*i,w,16)
     g.fillStyle='#182741';g.fillRect(0,0,159,112)
     g.fillStyle='#d6cbb5'
     for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
       const x=12.7+i*26.5+(j%2)*13.24,y=11.2+j*11.13
       g.beginPath()
       for(let n=0;n<10;n++){const a=n*PI/5,r=n%2?2.2:4.97;g.lineTo(x+sin(a)*r,y-cos(a)*r)}
       g.closePath();g.fill()
     }
     for(let j=0;j<w;j++){
       g.fillStyle='rgba(23,11,6,'+(.27+.25*cos((j/w)*23.5619))+')';g.fillRect(j,0,1,h)
     }
   }
   function drawStores(g,W,H){
     const rand=k.rng(1904)
     for(let j=0;j<3;j++){
       g.save();g.translate(j*320,0)
       g.beginPath();g.rect(0,0,320,512);g.clip()
       let grd=g.createLinearGradient(0,0,36,512)
       for(let [t,c] of [[0,'#ffdb95'],[.07,'#805431'],[.21,'#3e2619'],[.41,'#132029'],[.72,'#0d151c'],[1,'#513629']])grd.addColorStop(t,c)
       g.fillStyle=grd;g.fillRect(0,0,320,H)
       for(let i=0;i<6;i++){
         const x=14+i*58
         g.fillStyle='#65584688';g.fillRect(x,0,1,425)
         g.fillStyle='#1f160e88';g.fillRect(x+2,0,2,425)
       }
       if(j===2){
         g.fillStyle='#9c794c';g.fillRect(83,47,154,203);g.fillStyle='#252320';g.fillRect(91,55,138,187)
         g.save();g.translate(160,162)
         for(let n=0;n<32;n++){g.rotate(PI/16);g.fillStyle='#a88e56';g.fillRect(0,6,2,57)}
         g.restore()
       }
       for(let i=0;i<4;i++){
         const x=28+i*73,y=410-rand()*76,h=65+rand()*47
         g.fillStyle='#6a432c';g.fillRect(x,y,58,h+47)
         g.fillStyle='#b9935a';g.fillRect(x,y,58,4)
         g.fillStyle='#332419';g.fillRect(x,y+5,56,111)
         g.fillStyle='#101512';g.fillRect(x+7,y-10,42,10)
         if(j===0){
           g.fillStyle='#c0935b';g.fillRect(x+11,y-71,34,60);g.fillStyle='#452f1d';g.fillRect(x+15,y-67,26,53)
           g.fillStyle='#cbc2ab';g.fillRect(x+23,y-49,11,16)
         }else{
           const gd=g.createLinearGradient(x,0,x+61,0)
           for(let [a,b]of [[0,'#45332d'],[.24,'#e7bf80'],[.34,'#565653'],[.62,'#92623d'],[.81,'#fff7d9'],[1,'#42362f']])gd.addColorStop(a,b)
           g.fillStyle=gd;g.beginPath();g.moveTo(x+25,y-10);g.lineTo(x+6,y-51);g.lineTo(x+16,y-81)
           g.lineTo(x+38,y-81);g.lineTo(x+50,y-51);g.lineTo(x+33,y-10);g.fill()
           g.fillRect(x+11,y-87,32,8)
           g.fillRect(x+21,y-106,11,20);g.fillRect(x+17,y-110,21,6)
         }
       }
       for(let [y,h,c]of [[438,13,'#c7a476'],[451,71,'#180f0a'],[458,11,'#5d4434']]){
         g.fillStyle=c;g.fillRect(0,y,320,h)
       }
       for(let i=0;i<7;i++){
         let x=16+i*47
         g.fillStyle='#0e1011';g.fillRect(x,45,3,324)
         g.fillStyle='#b3976844';g.fillRect(x+3,45,2,316)
       }
       g.restore()
     }
   }
   // An original painted ceiling. The allegory, builders, bridge, flying
   // machines and skyline occupy successive ribbons of the triangular hall.
   function paintCeiling(){
     if(c.mural){mural=c.mural;return}
     const W=1024,H=1408,r=k.rng(19306),o=typeof OffscreenCanvas==='function'?
        new OffscreenCanvas(W,H):Object.assign(document.createElement('canvas'),{width:W,height:H})
     const g=o.getContext('2d',{willReadFrequently:true})
     const tan='#b58853',deep='#3b2828',sand='#dfbd83',rust='#8a4629',blue='#415052',red='#823b28'
     const poly=(pts,c,edge,w=2)=>{
       g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath()
       if(c){g.fillStyle=c;g.fill()}
       if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
     }
     const pen=(x,y,u,v,w,c)=>{
       g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
     }
     const ellipse=(x,y,w,h,angle,c)=>{
       g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);g.fillStyle=c;g.fill()
     }
     const eye=(x,y,w,h,angle,c)=>{
       ellipse(x,y,w,h,angle,deep);ellipse(x-1,y-1,w*.83,h*.91,angle,c)
     }
     function limb(x,y,u,v,a,b){
       const angle=atan2(v-y,u-x),dx=-sin(angle),dy=cos(angle)
       poly([[x-a*dx,y-a*dy],[x+a*dx,y+a*dy],[u+b*dx,v+b*dy],[u-b*dx,v-b*dy]],rust,deep)
       ellipse((x+u)*.5,(y+v)*.5,a*.84,hypot(u-x,v-y)*.49,angle-Q,tan)
       ellipse((x+u)*.46+x*.08-a*.19,(y+v)*.51-y*.02,a*.294,hypot(u-x,v-y)*.402,angle-Q,sand)
     }
     function worker(x,y,a,size){
       g.save();g.translate(x,y);g.rotate(a);g.scale(size,size)
       // Figure in profile with the arms bearing two sloping beams.
       for(let s of S){
         limb(8*s,4,s*21,44,10,7);limb(s*21,44,s*29,79,7,5)
         poly([[29*s-5,78],[29*s+5,78],[29*s+11,87],[29*s-7,85]],blue,deep)
         limb(16*s,-31,32*s,-57,11,7);limb(32*s,-57,50*s,-73,8,4)
         eye(52*s,-74,8,4,s*.223,tan)
         ellipse(16*s,-33,12,12,0,tan)
       }
       poly([[-19,-39],[19,-39],[22,-22],[9,-6],[12,11],[-14,11],[-9,-5],[-22,-25]],tan,deep)
       for(let s of S){
         ellipse(11*s,-27,12,9,s*.27,rust);ellipse(11*s,-30,11,7,s*.27,tan)
         pen(6*s,-26,14*s,-25,2,deep);pen(5*s,-33,17*s,-34,2.36,sand)
         for(let n=0;n<3;n++)ellipse(5*s,-15+n*6,4.7,3,-s*.25,sand)
       }
       poly([[-14,3],[14,6],[17,27],[0,18],[-14,28]],blue,deep)
       pen(-15,4,13,8,4,deep)
       eye(0,-48,10,13,.021,tan)
       ellipse(-3,-54,11,8,.133,deep);pen(-8,-48,1,-48,2,deep);pen(3,-44,9,-47,2,deep)
       ellipse(1,-57,12,7,0,blue);pen(-13,-54,15,-54,3,sand)
       g.restore()
     }
     function machine(x,y,R,n){
       g.save();g.translate(x,y)
       ellipse(0,0,R*.772,R*.772,0,deep)
       for(let i=0;i<n;i++){
         g.rotate(tau/n);g.fillStyle=rust;g.fillRect(0,R*.25,R*.162,R*.674);g.fillStyle=sand;g.fillRect(2,R*.57,2,R*.366)
       }
       for(let [f,c] of [[.667,tan],[.613,deep],[.558,blue],[.411,deep],[.346,rust],[.187,sand],[.144,deep]])ellipse(0,0,R*f,R*f,0,c)
       g.restore()
     }
     function airplane(x,y,a,r){
       g.save();g.translate(x,y);g.scale(r,r);g.rotate(a)
       for(let s of S){
         poly([[0,0],[-26,91*s],[-8,89*s],[35,8*s],[39,0]],tan,deep)
         poly([[-68,0],[-83,s*27],[-68,27*s],[-38,4*s]],sand,deep)
         pen(-14,s*80,19,s*9,3,sand)
       }
       poly([[-86,0],[43,-13],[73,-7],[76,2],[61,9],[21,11]],sand,deep)
       pen(-68,2,63,7,4,red)
       ellipse(49,-7,12,5,.028,blue)
       for(let j=0;j<8;j++)ellipse(-27+j*8,-3,2.32,3.3,0,deep)
       for(let j=0;j<3;j++){pen(79,j*16-20,80,j*11+4,2,deep)}
       g.restore()
     }
     function frame(){
       g.save();g.translate(0,704)
       const grad=g.createLinearGradient(0,-704,0,704)
       for(let [t,c]of [[0,deep],[.21,rust],[.48,tan],[.57,sand],[.76,blue],[1,red]])grad.addColorStop(t,c)
       g.fillStyle=grad;g.fillRect(0,-704,W,H)
       for(let s of S){
         for(let j=0;j<18;j++){
           poly([[1000,0],[0,s*73*j],[0,s*73*(j+1)]],j%2?'#f7d79a31':'#251c1e33')
         }
         for(let [d,t,c]of [[0,23,rust],[0,9,sand],[17,3,deep],[25,2,tan],[212,34,tan],[212,24,deep],[212,16,rust],[227,3,sand],[370,20,sand],[370,16,blue],[389,3,sand]]){
           pen(743+d,-s*3,335+d,s*704,t,c)
         }
         for(let j=0;j<8;j++){
           const x=14+j*9
           pen(x,0,x,s*178,j%2?6:2,j%2?rust:deep)
         }
       }
       g.restore()
     }
     function allegory(){
       g.save();g.translate(887,0);g.rotate(Q);g.scale(.93,.96)
       const brush=(c,d,stroke,w=1.66)=>{
         const p=new Path2D(d)
         if(c){g.fillStyle=c;g.fill(p)}
         if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
       }
       const body=g.createLinearGradient(-87,10,86,10)
       for(let [t,c]of [[0,'#553b2d'],[.24,'#966437'],[.58,'#d6a76e'],[.78,'#9d7243'],[1,'#5b3b29']])body.addColorStop(t,c)
       const burn='#512e1e',amber='#b98349',rock='#deb46f',black='#3d2f26'
       // Bent legs and folded drapery under the weight of the beam.
       brush(body,'M -34 3 Q -46 29 -97 33 Q -120 36 -105 68 L -60 112 L -37 130 Q -29 126 -39 113 L -52 102 Q -76 65 -74 60 Q -52 58 -14 48 L 6 26 Z',burn,3)
       brush('#713f2b','M -94 56 Q -63 53 -39 42 L -20 45 L -53 64 L -62 74 L -57 95 Z')
       brush(body,'M 8 18 Q 26 26 47 44 L 106 54 C 121 69 101 81 86 84 L 61 116 L 42 134 L 25 135 Q 36 117 50 111 Q 63 71 69 68 L 15 63 L 0 49 Z',burn,3)
       brush(rock,'M 64 59 Q 98 51 100 64 L 88 71 L 70 92 L 79 69 Z')
       brush(burn,'M 98 70 L 67 94 L 53 114 Q 64 81 79 71 Z')
       brush('#685333','M -12 9 Q 69 6 87 -24 Q 92 17 165 43 Q 124 37 124 58 Q 78 33 48 32 Q 82 41 80 64 Q 42 61 3 46 Z',deep)
       for(let s of S){
         g.save();g.scale(s,1)
         // Arms thrust upwards. Dark underpainting at each articulation.
         brush(body,'M 34 -59 C 56 -88 98 -73 115 -111 C 123 -124 143 -111 146 -104 Q 173 -89 214 -96 L 221 -116 L 232 -114 L 233 -127 Q 260 -117 252 -105 L 235 -83 L 201 -74 L 163 -69 L 130 -81 Q 121 -56 94 -48 L 77 -31 L 51 -18 Z',black,3.1)
         brush(burn,'M 86 -60 Q 118 -72 129 -93 Q 129 -76 111 -66 Q 93 -54 86 -60 M 143 -81 Q 174 -88 202 -84 L 175 -73 Z')
         brush(rock,'M 111 -94 Q 127 -121 144 -98 Q 153 -94 174 -94 Q 158 -88 142 -91 Q 133 -106 111 -94')
         brush(amber,'M 53 -59 Q 77 -77 98 -77 L 71 -52 L 51 -36 Z')
         brush(rock,'M 78 -67 Q 101 -78 103 -84 L 91 -66 L 63 -51 Z')
         for(let n=0;n<4;n++)pen(226+n*5,-108,233+n*4,-118,2,rock)
         g.restore()
       }
       brush(body,'M -27 -80 C -43 -78 -66 -71 -75 -57 Q -85 -42 -64 -40 Q -56 -21 -51 -9 L -34 11 L -31 31 L 45 24 L 47 5 L 58 -16 L 76 -31 C 98 -54 64 -77 27 -78 Z',burn,2.6)
       for(let s of S){
         g.save();g.scale(s,1)
         brush(burn,'M 8 -47 Q 41 -57 62 -45 L 55 -34 Q 24 -20 3 -32 Z')
         brush(amber,'M 6 -55 Q 46 -78 62 -54 Q 58 -26 6 -36 Z')
         brush(rock,'M 13 -52 Q 36 -70 51 -55 Q 24 -52 5 -44 Z')
         brush('#6d432a','M 32 -26 Q 55 -39 58 -41 L 46 -20 L 39 -4 L 26 9 Z')
         for(let n=0;n<3;n++){
           g.save();g.translate(n*2,n*13)
           brush(amber,'M 5 -26 Q 17 -30 22 -22 L 19 -15 L 4 -16 Z',burn,1)
           g.restore()
         }
         g.restore()
       }
       brush('#91522e','M -40 3 Q 0 20 42 0 L 59 16 L 42 14 L 36 53 Q 11 40 -9 62 L -20 31 L -47 11 Z',black)
       for(let i=0;i<5;i++)pen(-42+4*i,9+4*i,46-6*i,8+6*i,3,i%2?burn:amber)
       // Tilt the head toward the forward shoulder.
       g.save();g.translate(-5,-81);g.rotate(-.208)
       brush(body,'M -28 -6 Q -11 -42 13 -24 Q 29 -13 17 11 L 8 18 L -8 27 L -20 19 Z',black)
       brush(deep,'M -27 -2 Q -37 -17 -24 -24 Q -27 -31 -9 -34 Q 12 -39 25 -26 Q 33 -14 17 4 Q 11 -24 -17 -14 Z')
       for(let i=0;i<9;i++)ellipse(-25+6*i,-20-12*sin(i*.361),6,4,.341,black)
       brush(burn,'M -20 -9 L 11 -8 L 2 -2 L -8 -4 L -13 5 Z M -18 13 L 12 7 L -8 24 Z')
       brush(rock,'M -10 -5 L -5 -5 L -9 8 L -15 9 Z M 5 1 L 13 -4 L 6 6 Z')
       pen(-11,14,1,11,2,amber);g.restore()
       g.restore()
     }
     function skyline(){
       g.save();g.translate(528,704);g.rotate(Q)
       g.beginPath();g.rect(-188,0,376,531);g.clip()
       const sky=g.createLinearGradient(0,0,0,545)
       sky.addColorStop(0,'#af8350');sky.addColorStop(.41,'#9c6544');sky.addColorStop(.87,'#c07b54');sky.addColorStop(1,'#946045')
       g.fillStyle=sky;g.fillRect(-192,0,384,542)
       const cloud=(x,y,f,c)=>{
         for(let j=0;j<35;j++){
           const a=r()*tau,n=r()*.5+.5
           ellipse(x+cos(a)*74*n*f,y+sin(a)*32*n*f,(29+r()*33)*f,(18+r()*24)*f,.031,c)
         }
       }
       cloud(71,99,.91,'#e7c58c16');cloud(-111,221,.754,'#deba7620');cloud(108,283,.631,'#73392015')
       for(let s of S)for(let i=0;i<37;i++){
         const x=(49+r()*149)*s,y=269+r()*189
         g.fillStyle=i%2?'#464637':'#54583f';g.fillRect(x,y,21,279)
         for(let j=0;j<12;j++)ellipse(x+(r()-.5)*28,y+(r()-.5)*48,6+r()*11,8+r()*9,.53,j%3?'#48483869':'#696f5678')
       }
       const shaft=g.createLinearGradient(-81,0,79,0)
       for(const [t,c]of [[0,'#594537'],[.241,'#8a6849'],[.426,'#cb9b64'],[.771,'#977450'],[1,'#614130']])shaft.addColorStop(t,c)
       poly([[-77,532],[-58,297],[-41,277],[-32,131],[32,131],[41,277],[58,297],[77,532]],shaft,'#69432c')
       for(let j=0;j<26;j++){
         const y=173+j*13.55,w=31+y*.052
         for(let i=-3;i<=3;i++){
           const x=w*i/4
           g.fillStyle=j%2?'#543b2dd7':'#584032c9';g.fillRect(x-4.02,y,8.04,8.4)
           g.fillStyle='#cf9a5c91';g.fillRect(x-4.74,y+9,9.48,1.4)
         }
         if(y>296)for(let s of S){
           g.fillStyle='#5b3927';g.fillRect(s*w*1.154-9,y,18,8)
         }
       }
       for(let i=-4;i<=4;i++)pen(i*7.59,159,i*12.5,536,i%2?1.9:3.1,'#c59962')
       for(let s of S){
         poly([[s*38,291],[s*35,278],[s*53,269],[s*58,282]],sand,deep)
         pen(s*60,298,s*76,524,3,tan)
       }
       for(let j=6;j>=0;j--){
         const w=12+j*4.33,y=47+j*19
         g.save();g.translate(0,y)
         g.beginPath();g.moveTo(-w,18);g.bezierCurveTo(-w,-28,-23,-39,0,-53);g.bezierCurveTo(23,-39,w,-28,w,18);g.quadraticCurveTo(0,2,-w,18)
         g.fillStyle=j%2?'#e5b975':'#edc980';g.fill()
         g.lineWidth=1.73;g.strokeStyle='#977047';g.stroke()
         for(let i=-2;i<=2;i++){
           const x=i*w*.346,h=4.7+i*i*1.411
           poly([[x-w*.097,h],[x+w*.104,h],[x*.956,h-13.1-j*1.3]],'#69432c')
         }
         g.restore()
       }
       pen(0,-6,0,41,3,sand)
       for(let s of S){
         pen(182*s,0,182*s,531,4,'#5d432d')
         pen(177*s,0,177*s,531,2,'#d2ad70')
       }
       g.restore()
     }
     function engineers(){
       g.save();g.translate(0,704)
       for(let s of S){
         g.save();g.scale(1,s)
         machine(654,296,91,18);machine(754,380,66,16)
         for(let [x,y,w]of [[458,243,13],[786,611,19],[907,419,18]]){
           pen(x-29,y+102,x+202,y-124,w,deep);pen(x-29,y+98,x+202,y-128,2,sand)
           for(let j=0;j<8;j++)pen(x+j*22,y+71-j*22,x+26+j*22,y+71-j*22,4,blue)
         }
         for(let j=0;j<3;j++)worker(682+j*62,153+j*104,Q+.322,.864-j*.043)
         g.restore()
       }
       poly([[653,0],[1011,-384],[1011,384]],blue,deep,17)
       for(let s of S)for(let j=0;j<6;j++){
         pen(660+j*18,0,1014,(389-j*47)*s,j%2?3:11,j%2?deep:tan)
       }
       ellipse(854,0,143,143,0,tan);ellipse(854,0,135,135,0,rust)
       for(let s of S)pen(710,0,755,193*s,22,deep)
       allegory()
       g.restore()
     }
     function transport(){
       g.save();g.translate(0,704)
       for(let s of S){
         g.save();g.scale(1,s)
         for(let i=0;i<14;i++)ellipse(387+r()*292,96+r()*318,48+r()*63,10+r()*21,.39,'#e9c69043')
         airplane(576,151,-.792,.996);airplane(614,449,-.521,1.432)
         airplane(796,562,-.983,.774)
         for(let j=0;j<26;j++){
           const x=593+j*13
           pen(x,672,x,670-r()*112,11,j%2?blue:rust)
         }
         g.restore()
       }
       g.restore()
     }
     function patina(){
       for(let i=0;i<1450;i++){
         g.fillStyle=i%2?'#341a1021':'#edd59c28';g.fillRect(r()*W,r()*H,1+r()*41,.33+r()*2.2)
       }
       for(let x=0;x<W;x+=128){g.fillStyle='#2a1b1354';g.fillRect(x,0,1,H)}
       for(let y=0;y<H;y+=128){g.fillStyle='#f8e7bd33';g.fillRect(0,y,W,1.3)}
       const t=new T.CanvasTexture(o);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
       mural=material('mural',9,t)
     }
     phases(frame,engineers,transport,skyline,patina)
   }
   const tag=(x,y,z,w,h,u,v,s,t)=>panel(x,y,z,w,h,plates,0,(u+2)/1024,(768-v-t+2)/768,(s-4)/1024,(t-4)/768)
   function plate(y,w,z,style=0){
      B(0,y,z,w,1.37,.063,iron)
      for(const t of S){
        B(t*w/2,y,z+.018,.041,1.397,.086,silver)
        B(0,y+t*.681,z+.023,w+.044,.038,.074,silver)
      }
      tag(0,y,z+.038,w-.043,1.321,style*256,0,256,320)
   }
   function shell(){
     // Stop the stone at each wall. The coffee shop beyond the diagonal
     // and the side entries have separate floor heights and materials.
     const rim=[[-27.813,-4.494],[-20.405,-4.494],[-13.255,-15.969],[-13.255,-28.486],
       [-4.253,-28.486],[-4.253,27.166],[-13.255,27.166],[-13.255,15.969],
       [-20.405,4.494],[-27.813,4.494]]
     const idx=T.ShapeUtils.triangulateShape(rim.map(([x,z])=>new T.Vector2(x,z)),[]).flat()
     face(stone,rim.map(([x,z])=>[x,-.0005,z]),idx.reverse())
     const centre=[[-27.782,-4.52],[-20.407,-4.52],[-13.211,-16.02],[-4.178,-16.02],
       [-4.178,16.02],[-13.211,16.02],[-20.407,4.52],[-27.782,4.52]]
     face(mural,centre.map(([x,z])=>[x,wall-.004,z]),T.ShapeUtils.triangulateShape(centre.map(([x,z])=>new T.Vector2(x,z)),[]).flat(),
       centre.flatMap(([x,z])=>[(x+27.782)/23.604,(z+16.02)/32.04]))
     for(const s of S){
       const left=15.956,right=s>0?27.125:28.48,z=(left+right)*.5*s
       B(cx,6.318,z,9.03,.184,right-left+.068,ceiling)
       B(cx,6.349,15.993*s,8.878,.089,.171,bronze)
       for(let i=0;i<6;i++){
         const v=(left+(i+.5)*(right-left)/6)*s
         B(cx,6.219,v,8.631,.024,.017,dark)
         for(const t of S){
           B(cx+3.592*t,6.207,v,.063,.077,1.932,bronze)
           post(cx+2.321*t,v,6.184,.058,.114,silver,10)
           post(cx+2.321*t,v,6.176,.009,.087,paper,9)
         }
       }
       B(cx,-.049,s*((s>0?27.166:28.486)+30.32)*.5,1.681,.098,30.32-(s>0?27.166:28.486),nero)
       // Portal liner into the central open leaf.
       for(const d of S)B(cx+d*.878,1.389,s*(s>0?28.219:29.236),.112,2.842,2.27,dark)
     }
     B(-29.36,-.043,0,3.094,.085,1.616,nero)
     for(const t of S)B(-28.858,1.364,t*.882,2.371,2.751,.111,dark)
   }
   // Shop fronts use a recessed glazed opening and an individual crest
   // of alternating tall and low metal teeth, behind the polished lip.
   function casework(w,id){
     const W=w*.5,Y=2.173,H=1.471
     B(0,Y,.073,w+.114,2*H+.074,.129,iron)
     if(id===-1){
       B(0,Y,.121,w-.168,2*H-.164,.048,glass)
       plate(2.164,min(w-.478,1.105),.161)
     }else{
       panel(0,Y,.142,w-.199,2*H-.179,display,0,(.003+id)/3,.004,.331,.992)
       for(const s of S){
          B(s*w*.241,2.201,.153,.017,2*H-.199,.018,dark)
          B(s*w*.241,2.203,.164,.004,2*H-.327,.007,silver)
       }
     }
     for(const s of S){
       B(s*(W+.009),Y,.165,.084,2*H+.148,.168,silver)
       B(s*(W-.064),Y,.178,.066,2*H-.021,.132,dark)
       B(s*(W-.102),Y,.187,.024,2*H-.064,.087,bronze)
       B(0,Y+s*H,.144,w+.122,.121,.217,silver)
       B(0,Y+s*(H-.085),.16,w-.072,.043,.175,dark)
       B(0,Y+s*(H+.093),.136,w+.213,.063,.256,bronze)
     }
     B(0,Y+H-.143,.159,w-.246,.03,.039,opal)
     B(0,.405,.121,w+.137,.393,.224,iron)
     const n=round(w/.187)
     for(let j=0;j<n;j++){
       const x=((j+.5)/n-.5)*w,h=j%2?.109:.198
       B(x,Y+H+.097+h*.49,.224,w/n*.617,h,.061,silver)
       strut(x-w/n*.299,.547,x,.251,.241,.021,bronze)
       strut(x,.251,x+w/n*.294,.547,.241,.021,bronze)
     }
   }
   function wallBay(x,z,w,a,bays=[],H=wall){
      G(x,0,z,a,()=>{
        B(0,H*.5,-.183,w,H,.361,marble)
        B(0,.091,.013,w,.18,.094,nero)
        B(0,.187,.039,w,.018,.054,bronze)
        B(0,H-.043,.022,w,.075,.079,dark)
        B(0,H-.119,.021,w,.044,.071,bronze)
        let count=bays.length
        for(let i=0;i<count;i++){
          const u=(i+.5-count/2)*w/count
          G(u,0,0,0,()=>casework(w/count*.784,bays[i]))
        }
      })
   }
   function exterior(){
     for(const s of S){
       wallBay(-24.058,s*4.483,7.422,s>0?PI:0,[-1,1])
       const x=-20.391,z=4.475*s,u=-13.211,v=s*15.96
       wallBay((x+u)/2,(z+v)/2,hypot(u-x,v-z)+.047,atan2(abs(v-z),-s*(u-x)),[1,0,-1,2])
       const end=s>0?27.177:28.497
       wallBay(-13.211,s*(20.416+end)*.5,end-20.393,Q,[2,1],6.297)
       if(s===-1&&window.ChryslerCoffee){
          // The lobby threshold is shared with the raised rear café.
          wallBay(-4.306,-26.4545,4.169,-Q,[1],6.292)
          wallBay(-4.306,-18.465,2.35,-Q,[],6.292)
          B(-4.123,4.706,-22.005,.361,3.172,4.73,marble)
          B(-4.327,6.249,-22.005,.079,.075,4.729,dark)
          B(-4.326,6.173,-22.005,.071,.044,4.729,bronze)
       }else wallBay(-4.306,s*(17.325+end)*.5,end-17.256,-Q,[0,1,2],6.292)
       // The gallery portals sit in the plane of a continuous marble wall.
       for(const [z,w]of [[7.754,3.822],[15.435,3.868]]){
          wallBay(-4.308,z*s,w,-Q)
          torch(-4.324,z*s)
       }
       G(-4.328,0,s*6.352,-Q,()=>{
         B(0,1.231,.052,.362,.513,.088,dark)
         tag(0,1.23,.104,.338,.482,768,0,256,320)
         for(const t of S)B(.116*t,1.501,.037,.022,.068,.03,silver)
       })
     }
     wallBay(-4.305,0,3.961,-Q)
   }
   function torch(x,z){
     G(x,0,z,-Q,()=>{
       cone(0,.139,.186,.134,.074,.241,silver)
       post(0,.186,.259,2.847,.029,dark)
       post(0,.186,.301,2.855,.014,silver)
       cone(0,3.102,.184,.043,.085,.224,silver)
       cone(0,3.289,.184,.054,.274,.157,dark)
       cone(0,3.349,.184,.27,.289,.047,silver)
       post(0,.184,3.376,.017,.271,paper,16)
     })
   }
   function exitPortal(x,z,a,id){
     G(x,0,z,a,()=>{
       B(0,4.533,-.175,8.952,3.681,.302,marble)
       const centre=id===0?.529:.997
       const H=id===0?2.823:2.262
       B(0,3.073+H*.5,.051,centre+.158,H+.151,.19,silver)
       B(0,3.073+H*.5,.137,centre+.082,H+.103,.079,iron)
       tag(0,3.073+H*.5,.186,centre,H,id*128,512,128,256)
       for(const t of S){
         B(4.132*t,1.674,-.079,.739,3.355,.261,marble)
         B(.891*t,1.483,.056,.087,2.966,.133,silver)
         B(.933*t,1.481,.084,.027,2.912,.137,bronze)
         B(2.357*t,1.459,-.079,2.761,2.933,.157,dark)
         for(let j=0;j<2;j++){
           const u=t*(1.619+j*1.351)
           B(u,1.476,.047,1.328,2.921,.137,silver)
           B(u,1.766,.124,1.168,1.99,.071,glass)
           B(u,1.214,.169,1.128,.043,.064,bronze)
           face(glass,[[u-.584,.776,.157],[u,.294,.157],[u+.584,.776,.157]],[0,1,2])
           for(const s of S){
             strut(u,.282,u+.594*s,.78,.169,.053,dark)
             B(u,1.017+s*.041,.206,.84,.041,.07,silver)
           }
           B(u-.493*t,1.121,.211,.048,.835,.056,silver)
         }
         const n=id===0?10:8,p=(3.804-centre*.5)/n
         for(let j=0;j<n;j++){
           const u=t*(centre*.5+.084+(j+.5)*p)
           const h=max(.27,H-.04-j*(H-.3)/(n-1))
           B(u,3.077+h*.5,.048,p-.033,h,.137,onyx)
           B(u,3.074+h,.099,p,.041,.129,silver)
           B(u-.054*t,3.087+h*.5,.175,.047,h+.017,.129,dark)
           B(u-.059*t,3.087+h*.5,.242,.014,h+.015,.014,silver)
         }
       }
       B(0,2.946,.021,7.655,.124,.224,silver)
       B(0,3.044,.087,7.732,.061,.214,dark)
     })
   }
   function thresholds(){
     exitPortal(-27.694,0,Q,0)
     exitPortal(cx,27.08,PI,1)
     exitPortal(cx,-28.382,0,2)
   }
   function lotusDoor(j){
      // Actual door recess and narrow stone reveal with a pointed
      // call lamp directly above the door. The figures are inlay work.
      const w=1.243,h=2.499
      panel(0,h*.5,-.131,w,h,lotus)
      B(0,h*.5,-.169,w+.047,h+.017,.067,iron)
      B(0,h*.5,-.114,.012,h-.021,.022,bronze)
      for(const t of S){
        B(t*(w*.5+.018),h*.5,-.101,.051,h+.021,.103,bronze)
        B(t*(w*.5+.062),h*.5,-.053,.071,h+.074,.152,marble)
        B(t*(w*.5+.096),h*.5,.033,.023,h+.137,.074,dark)
        B(t*(w*.5+.014),h*.5,-.043,.018,h+.015,.021,silver)
      }
      B(0,h+.039,-.054,w+.103,.082,.148,bronze)
      B(0,h+.078,.015,w+.194,.093,.089,marble)
      B(0,h+.114,.051,w+.229,.022,.053,dark)
      B(0,.007,-.038,w+.119,.013,.241,silver)
      for(const t of S)B(0,.016,-.032+t*.033,w,.009,.012,dark)
      for(const [r,m,z]of [[.149,iron,.037],[.132,bronze,.042],[.113,j%5?opal:paper,.046]]){
        face(m,[[0,2.776+r,z],[-r,2.776-r*.594,z],[r,2.776-r*.594,z]],[0,1,2])
      }
      G(.908,0,0,0,()=>{
        B(0,1.348,.027,.114,.348,.045,dark)
        B(0,1.348,.049,.086,.322,.019,iron)
        for(const d of S){
          const y=1.351+d*.087
          R(0,y,.044,0,y,.071,.035,silver)
          R(0,y,.071,0,y,.082,.024,d<0?iron:j%3?bronze:paper)
          face(opal,[[0,y+d*.041,.065],[-.012,y+d*.053,.065],[.012,y+d*.053,.065]],[0,1,2])
        }
      })
   }
   function lifts(z,s,bankNo){
     // Seven lifts per gallery, with two facing banks of four and three.
     const a=s<0?0:PI,n=s<0?4:3,w=13.282,dx=w/n
     G(2.262,0,z+s*1.938,a,()=>{
       B(0,3.006,-.126,w,.862,.246,marble)
       B(0,3.386,.042,w,.041,.092,bronze)
       for(let i=0;i<=n;i++){
         const W=(dx-1.404)*(i===0||i===n?.5:1)
         const x=i===0?(-w+W)/2:i===n?(w-W)/2:(i-n*.5)*dx
         B(x,1.29,-.135,W,2.581,.271,marble)
         B(x,.076,.009,W,.142,.061,nero)
         if(i===2){
           B(x,1.748,.029,.457,.626,.076,silver)
           B(x,1.749,.061,.413,.578,.049,iron)
           tag(x,1.754,.092,.356,.488,705,512,319,256)
         }
       }
       for(let i=0;i<n;i++)G((i+.5-n/2)*dx,0,0,0,()=>lotusDoor(i+bankNo*7+(s<0?0:4)))
     })
   }
   function security(z,t){
     G(-3.733,0,z+t*1.379,-Q,()=>{
       B(0,.538,0,.372,1.051,1.373,marble)
       B(0,.092,0,.399,.159,1.452,iron)
       B(0,.974,0,.411,.223,1.51,silver)
       for(let j=0;j<4;j++)B(0,.914+.039*j,0,.432,.009,1.515,dark)
       B(0,1.103,0,.435,.037,1.548,silver)
       B(0,1.125,.481,.311,.015,.37,iron)
       B(0,1.133,.624,.143,.013,.032,opal)
       for(const s of S)B(.191*s,.5,.742,.041,.929,.028,silver)
       for(const s of S)B(.196*s,.468,-.685,.028,.766,.034,bronze)
       // Turnstile arms folded toward the case, leaving the centre open.
       B(-.219*t,.838,.363,.031,.114,.893,iron)
       B(-.221*t,.895,.363,.033,.018,.899,silver)
     })
   }
   function lanternHead(z,j){
     G(-4.336,0,z,-Q,()=>{
       B(0,4.858,-.194,3.927,3.058,.354,marble)
       B(0,4.889,.013,3.811,2.931,.087,dark)
       for(let i=-4;i<=4;i++){
         const u=i*.423,n=abs(i),base=3.499-.148*n
         const d=.508-.081*n,h=6.317-base
         B(u,base+h/2,d*.5,.414,h,d,onyx)
         B(u,base-.043,d*.5,.42,.092,d+.049,bronze)
         face(dark,[[u-.21,base-.087,d+.021],[u,base-.197,d+.054],[u+.21,base-.087,d+.021]],[0,1,2])
         for(const t of S){
           strut(u+.207*t,base-.078,u,base-.18,d+.062,.028,silver)
           B(u+.207*t,base+h/2,d+.037,.021,h+.105,.068,bronze)
         }
         B(u,base+.249+(h-.261)*.5,d+.136,.061,h-.248,.163,dark)
         B(u,base+.243+(h-.248)*.5,d+.217,.023,h-.223,.023,silver)
         cone(u,base+.235,d+.146,.019,.049,.093,bronze,7)
       }
       for(let s of S){
         const u=s*1.907
         B(u,1.619,.063,.047,3.225,.157,silver)
         B(u,2.714,.148,.164,.357,.201,dark)
         tag(u,2.714,.264,.144,.322,j*256,320,256,192)
       }
     })
   }
   function gallery(j){
      const z=halls[j]
      // Repeated warm recessed downlights and a flat brushed ceiling.
      B(2.331,3.519,z,13.209,.182,3.944,ceiling)
      B(2.315,-.052,z,13.136,.103,4.172,stone)
      B(8.976,1.718,z,.179,3.448,3.959,marble)
      G(8.878,0,z,-Q,()=>plate(1.708,1.026,.026,2))
      for(const s of S){
        lifts(z,s,j)
        security(z,s)
        B(2.267,3.418,z+s*1.862,13.184,.061,.122,dark)
        B(2.267,3.418,z+s*1.728,13.174,.021,.017,bronze)
        for(let i=0;i<5;i++){
          const x=-3.32+2.638*i,u=z+s*1.156
          post(x,u,3.383,.056,.111,dark,11)
          post(x,u,3.379,.016,.091,silver,11)
          post(x,u,3.369,.013,.075,opal,11)
        }
      }
      lanternHead(z,j)
   }
   // Red marble, fluted metal mirror, two pressed steel doors and clock.
   function information(){
     G(-4.332,0,0,-Q,()=>{
       for(const t of S){
         const x=t*1.092
         B(x,1.276,.059,.972,2.541,.087,iron)
         B(x,1.279,.114,.916,2.479,.037,silver)
         B(x,1.312,.137,.783,2.163,.027,silver)
         B(x,1.41,.161,.679,1.621,.027,iron)
         B(x,1.43,.182,.652,1.541,.023,silver)
         for(const s of S){
           B(x+s*.443,1.274,.143,.034,2.498,.063,dark)
           B(x+s*.393,1.452,.152,.027,1.986,.053,bronze)
           strut(x,.329,x+.401*s,.681,.181,.026,dark)
         }
         B(x,2.491,.144,.952,.093,.144,silver)
         B(x,2.557,.186,1.009,.033,.122,dark)
         for(let j=-3;j<=3;j++)B(x+j*.128,2.591,.17,.077,j%2?.097:.158,.087,silver)
         if(t<0)tag(x,1.996,.212,.325,.251,384,512,321,256)
         B(x-.359*t,1.115,.19,.064,.163,.042,bronze)
       }
       for(let j=-7;j<=7;j++){
         const x=.069*j,y=3.311-.024*abs(j),d=.329-.02*abs(j)
         B(x,1.86,d*.5,.071,2.941,d,iron)
         for(let t of S){
           B(x+t*.014,1.87,d+.029,.042,2.876,.071,silver,t*.424)
         }
         B(x,y,d+.077,.072,.076,.151,dark)
         B(x,y-.054,d+.08,.047,.044,.086,opal)
       }
       B(0,3.482,.159,.849,.397,.351,silver)
       B(0,3.472,.352,.541,.223,.074,iron)
       tag(0,3.505,.401,.445,.192,256,44,256,215)
       B(0,4.424,.216,.785,1.537,.417,onyx)
       B(0,4.366,.406,.587,1.266,.153,paper)
       for(const t of S){
         B(.314*t,4.36,.479,.026,1.301,.068,bronze)
         B(.39*t,4.459,.416,.031,1.478,.068,silver)
         strut(.398*t,3.603,.309*t,3.716,.481,.053,silver)
         strut(.311*t,4.979,.441*t,5.237,.486,.057,silver)
       }
       B(0,3.609,.419,.789,.069,.217,bronze)
       B(0,3.722,.482,.634,.054,.107,dark)
       B(0,5.234,.337,.881,.062,.378,silver)
       for(let j=0;j<5;j++)B(0,5.272+j*.041,.306,.887+j*.093,.041,.449-j*.041,dark)
       // The desk projects from the wall in a semicircle with a
       // separate circular black lip and a foot moulding at floor level.
       B(0,.575,.738,1.172,1.121,1.334,marble)
       B(0,.103,.732,1.199,.173,1.358,nero)
       B(0,1.188,.793,1.285,.105,1.271,iron)
       post(0,1.395,.031,.159,.617,nero,24)
       post(0,1.395,.185,.953,.584,marble,24)
       post(0,1.395,1.124,.031,.618,bronze,24)
       post(0,1.395,1.152,.099,.646,iron,24)
       post(0,1.395,1.25,.031,.628,nero,24)
       B(-.232,1.297,1.497,.248,.039,.186,dark)
       B(-.232,1.327,1.487,.251,.021,.108,nero,-.055,-.19)
       // Gather the stripes around a standing flagpole.
       const u=-1.633
       cone(u,.074,.761,.215,.041,.146,bronze)
       post(u,.761,.127,3.009,.017,silver,7)
       k.sphere(u,3.191,.761,.057,.093,.057,bronze)
       for(let j=0;j<18;j++){
         const f=j/18,t=(j+1)/18
         const p=(a,b)=>[u+.042-b*(.612-.094*a)*a-.083*a,.117+2.909-b*(2.404+.141*sin(a*8.53))-.176*a,.782+.133*sin(a*11.63)+.156*b]
         face(flag,[p(f,0),p(t,0),p(t,1),p(f,1)],[0,1,2,0,2,3],[0,1-f,0,1-t,1,1-t,1,1-f])
       }
     })
   }
   function pier(s){
     const x=-10.826,z=s*5.11
     for(let [y,r,h,m] of [[0,1.149,.133,nero],[.135,1.139,.049,bronze],[.172,1.114,6.139,marble],
       [6.303,1.162,.042,dark],[6.346,1.244,.032,bronze]])post(x,z,y,h,r,m,8)
     for(let i=0;i<8;i++){
       const a=(i+.5)*PI/4
       G(x+1.031*sin(a),0,z+1.031*cos(a),a,()=>{
         B(.421,3.235,-.005,.016,6.048,.018,dark)
         if(i%2)return
         const shape=(u,y)=>[[u,y,.067],[0,y-.466,.27],[-u,y,.067]]
         for(const t of S){
           B(t*.186,4.122,.172,.411,3.46,.086,onyx,t*.467)
           B(t*.369,4.147,.071,.039,3.492,.104,dark)
           B(t*.337,4.123,.113,.026,3.436,.081,silver)
           for(let j=0;j<2;j++){
             const u=(.071+.138*j)
             B(t*u,4.182,.325-.071*j,.061,3.388,.126,dark)
             B(t*u,4.175,.392-.071*j,.017,3.373,.023,silver)
           }
         }
         for(let [w,h,m] of [[.391,2.433,bronze],[.392,5.94,silver]]){
           const A=shape(w,h)
           face(m,A,[0,1,2])
           for(const t of S)R(t*w,h,.094,0,h-.437,.293,.021,dark)
         }
         face(onyx,shape(.371,2.546),[0,1,2])
         B(0,5.913,.13,.769,.079,.318,bronze)
         B(0,5.991,.072,.847,.067,.219,silver)
       })
     }
   }
   function stair(s){
     const U=(x,y,z)=>[x,y,s*z],inner=.373,outer=2.013
     // Handrail path on the return, with angular Nirosta balusters.
     function rail(A,B1,taper=false){
       const [x,h,z]=A,[X,H,Z]=B1
       const at=(t,dy)=>U(x+(X-x)*t,h+(H-h)*t+dy,z+(Z-z)*t)
       R(...at(0,1.051),...at(1,1.051),.043,silver)
       if(taper){
         R(...at(0,.122),...at(0,1.048),.023,dark,5)
         return
       }
       R(...at(0,.883),...at(1,.883),.019,dark,5)
       R(...at(0,.19),...at(1,.19),.017,dark,5)
       R(...at(.5,.047),...at(.5,1.016),.016,silver,5)
       for(let j of [0,.5]){
         R(...at(j,.26),...at(j+.25,.824),.013,silver,4)
         R(...at(j+.25,.824),...at(j+.499,.26),.013,silver,4)
       }
     }
     function step(i,A,E,F,D){
       const h=(i+1)*pitch,b=i*pitch
       const pt=([x,z],e=h)=>U(x,e,z)
       face(terrazzo,[pt(A),pt(E),pt(F),pt(D)])
       face(nero,[pt(A),pt(A,b),pt(E,b),pt(E)])
       face(marble,[pt(A),pt(A,-.023),pt(D,-.023),pt(D)])
       const lip=[[A,E,.007,.014,.028,bronze],[A,E,-.023,.037,.027,iron]]
       for(let [a,z,y,ht,r,m] of lip){
         stripe(a[0],s*a[1],z[0],s*z[1],h+y,ht,r,m)
       }
       for(const [a,d,k] of [[A,D,false],[E,F,true]]){
         const p=([x,z],y)=>[x,y,z]
         rail(p(a,b),p(d,h),k)
       }
     }
     const arc=(j,r)=>{
       const a=j*PI/9-Q
       return [bx-r*cos(a),bz+r*sin(a)]
     }
     for(let j=0;j<10;j++){
       const x=apron-j*run/10,d=x-run/10
       step(j,[x,bz-inner],[x,bz-outer],[d,bz-outer],[d,bz-inner])
     }
     for(let j=0;j<9;j++){
       const x=bx+j*(run-.913)/9,d=x+(run-.913)/9
       step(j+10,arc(j,inner),arc(j,outer),arc(j+1,outer),arc(j+1,inner))
       step(j+19,[x,bz+inner],[x,bz+outer],[d,bz+outer],[d,bz+inner])
       for(let n of [0,.5]){
         const [a,b]=arc(j+n,outer+.107),[u,v]=arc(j+n+.5,outer+.107)
         stripe(a,s*b,u,s*v,3.937,7.902,.134,nero)
         stripe(a,s*b,u,s*v,7.587,.153,.237,bronze)
       }
     }
     const tall=7.902
     for(const t of S){
       const Z=s*(bz+t*(outer+.063))
       B((apron+bx)*.5,tall*.5,Z,run+.058,tall,.134,nero)
       B((apron+bx)*.5,7.593,Z,run+.04,.119,.183,bronze)
     }
     B(apron-.461,top-.144,s*(bz+1.191),.915,.288,1.637,terrazzo)
     B(apron-.046,tall*.5,s*(bz+1.272),.113,tall,1.852,marble)
     // Open the lower flight, reveal the door only at the upper landing.
     G(apron-.142,top,s*(bz+1.194),-Q,()=>{
       B(0,1.216,0,1.178,2.432,.076,silver)
       B(0,1.234,.046,1.022,2.142,.047,dark)
       B(0,1.351,.071,.901,1.828,.033,glass)
       B(0,1.086,.126,.922,.061,.083,silver)
       tag(0,1.824,.097,.321,.247,384,512,321,256)
     })
     B(apron-.017,5.343,s*(bz-1.174),.163,5.016,1.901,marble)
     B(apron-.007,3.938,s*bz,.213,7.876,.744,marble)
     B(apron+.025,2.861,s*(bz-1.18),.177,.121,1.843,silver)
     B(apron+.025,2.991,s*(bz-1.18),.177,.083,1.933,bronze)
     B(apron+.081,5.41,s*(bz-.071),.033,2.943,4.213,marble)
     G(apron+.013,0,s*bz,Q,()=>plate(1.719,.486,.118,2))
     post(apron-.077,s*(bz-inner),.037,.968,.149,marble,8)
     post(apron-.077,s*(bz-inner),1.007,.148,.172,bronze,8)
     post(apron-.077,s*(bz-inner),1.152,.066,.126,silver,8)
     B(bx+.658,7.97,s*bz,5.65,.148,4.362,ceiling)
     B(bx+.8,7.876,s*bz,4.638,.097,.157,bronze)
     post(bx-.181,s*bz,6.646,1.237,.041,dark)
     for(let [y,r,m]of [[6.682,.442,dark],[6.622,.35,bronze],[6.466,.337,paper],[6.277,.277,onyx],[6.116,.197,onyx],[6.016,.087,dark]]){
       cone(bx-.181,y,s*bz,r*.883,r,m===dark||m===bronze?.07:.196,m,10)
     }
   }
   G(0,cy,0,0,()=>{
      phases(atlases,shell,exterior,thresholds,information)
      for(let i=0;i<4;i++)phases(function elevators(){gallery(i)})
      for(const s of S)phases(function octagons(){pier(s);torch(-4.351,1.769*s)},function mezzanine(){stair(s)})
   })
 }
 window.ChryslerLobby={build,stairs,clear,prepareView}
})()
