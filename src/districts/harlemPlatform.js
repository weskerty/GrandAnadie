// Harlem–125th Street station. The boarding island, lighting, berths and
// lettering align with the track axes in harlemEast.js. See research/
// harlemEast.md for the station references and the timetable assumptions.
;(()=>{
'use strict'
const {PI,abs,max,min,sin,cos,hypot}=Math,Q=PI/2,S=[-1,1],X=5.57,Y=15.48
const iron=0x213e35,rail=0x2c503f,slate=0x434b47,cap=0x3e6252,ink=0x1b2325,
  deep=0x213934,green=0x244737,paint=0x345f4c,glass=0xd3c7a6,lead=0x747a74,
  ash=0x979b92,alum=0xb2b6ae,cream=0xc7c3af,white=0xe2dfd5,black=0x15181d,
  zinc=0x767c76,dull=0x505956,lamp=0xffdf99,tan=0xa88252,metal=0x8b9c99,
  sienna=0x9a5333,brown=0x64402c,brick=0x87452e
const stations=[-132,-102,-82,-62,-2,38,58,78.166]
const posters=[-142,-122,18,97.358]
const swans=[-147,-137,83,93]
const high=[-117,-97,-77,-57,-17,3,23,43,63]
function blocked(u,z){
   if(abs(u-5.7)<1.032&&abs(z+152.457)<1.401)return true
   if(abs(u-X)>.324)return false
   return stations.some(v=>abs(z-v)<2.04)||posters.some(v=>abs(z-v)<1.113)
}
const cues={
   Harlem:[4,3,760,113],one:[3,121,177,57],two:[194,121,177,57],
   three:[388,121,177,57],four:[583,121,177,57],
   a:[3,185,213,311],b:[222,185,213,311],c:[443,185,213,311],
   stop:[662,184,102,76],gap:[662,265,101,17],gap2:[662,288,101,17],gap3:[662,311,101,17],warning:[662,356,101,139]
}
function graphics(k){
  return k.tex(768,504,c=>{
     const charcoal='#171d20',paper='#faf8ee',blue='#124688',caramel='#DB9339',
       rose='#ff915b',red='#a93139',mist='#99b5b6',deep='#153435',navy='#142a49'
     function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
     function disc(x,y,r,color){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()}
     function text(word,x,y,w,font,color){
        c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
        c.fillText(word,x,y,w)
     }
     function chart(id,bg,fn){
        const [x,y,w,h]=cues[id]
        c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
        fill(0,0,w,h,bg);fn(w,h);c.restore()
     }
     chart('Harlem',paper,(w,h)=>{
        fill(0,0,w,5,charcoal)
        text('Harlem-125th Street',w*.496,h*.438,w-31,'italic bold 77px Arial',charcoal)
        fill(w-151,82,24,24,charcoal)
        text('RAIL',w-139,94,23,'bold 9px Arial',paper)
        text('Regional Rail',w-73,89,96,'bold 14px Arial',charcoal)
        text('Railroad',w-86,103,89,'bold 13px Arial',charcoal)
     })
     for(let [j,id]of ['one','two','three','four'].entries())chart(id,paper,(w,h)=>{
        fill(0,0,w,3,charcoal)
        text('Track '+(j+1),w*.485,h*.553,w-16,'italic bold 42px Arial',charcoal)
     })
     // Independent poster illustrations, designed for legibility through
     // a moving train window and seen in reverse order from track 2.
     chart('a',blue,(w,h)=>{
        fill(0,142,w,163,'#73b7c4')
        disc(137,102,38,'#ffe088')
        for(let j=0;j<3;j++)for(let n=0;n<w;n++){
           let y=157+19*j+11*sin(n*.04+j*3.941)+17*sin(n*.018+j)
           fill(n,y,1,43,[mist,'#5c8892','#2d5e5b'][j])
        }
        for(let j=0;j<73;j++)fill(j*557%211,226+j*79%39,4+j%9,1.6,'#dcb885')
        text('HUDSON',w*.5,34,w-20,'bold 44px Georgia',paper)
        text('A river day out',w*.5,68,w-17,'italic 21px Georgia',paper)
        fill(0,h-36,w,36,navy)
        text('Regional Rail',w*.5,h-18,w-31,'bold 14px Arial',paper)
     })
     chart('b','#e1a744',(w,h)=>{
        fill(0,h-75,w,75,red)
        for(let j=0;j<9;j++){
           let u=-42+34*j,v=189-31*sin(j*.558)
           disc(u,v,31,deep);disc(u,v,19,caramel)
           fill(u+13,v-58,6,58,deep);disc(u+16,v-49,11,deep)
        }
        text('HARLEM',w*.5,42,w-21,'bold 45px Georgia',navy)
        text('Nights',w*.5,79,w-62,'italic 38px Georgia',red)
        text('SUMMER JAZZ',w*.5,h-48,w-22,'bold 25px Arial',paper)
        text('125th Street',w*.5,h-23,w-19,'18px Georgia',paper)
     })
     chart('c',navy,(w,h)=>{
        disc(74,123,42,rose)
        for(let i=0;i<12;i++){
           let v=159-68*sin(i*.41),u=i*21
           fill(u,v,19,167,'#466988')
           for(let j=0;j<11;j++)for(let a of [2,9])fill(u+a,v+8+j*11,4,7,(i*j)%4===0?rose:deep)
        }
        text('MANHATTAN',w*.5,33,w-24,'bold 38px Arial',paper)
        text('after dark',w*.5,72,w-39,'italic 25px Georgia',rose)
        fill(0,h-44,w,44,navy)
        text('Ride the evening train',w*.5,h-23,w-22,'bold 16px Arial',paper)
     })
     chart('stop',paper,(w,h)=>{
        disc(51,35,29,red);disc(51,35,23,paper)
        fill(28,32,45,6,charcoal);c.save();c.translate(51,35);c.rotate(.68)
        fill(-26,-3,52,6,red);c.restore()
     })
     for(let [j,id] of ['gap','gap2','gap3'].entries())chart(id,'#e4b14a',(w,h)=>{
        text('WATCH THE GAP',w/2,h*.52,w-6,'bold 14px Arial','#49342b')
        for(let i=0;i<23+18*j;i++){
           const x=(11.617*i+j*31)%w,y=(i*51.13+j*7)%h
           fill(x,y,.911+((i+j)*91%7),.871+i%3,i%3===0?'#e7c673':'#a4a097')
        }
     })
     chart('warning',paper,(w,h)=>{
        fill(0,0,w,34,red);text('WARNING',50,17,91,'bold 18px Arial',paper)
        text('Stand back',50,58,91,'bold 17px Arial',charcoal)
        text('until train',50,84,91,'bold 17px Arial',charcoal)
        text('stops',50,111,91,'bold 17px Arial',charcoal)
     })
  },true)
}

// The platform edges have a separate, low relief tactile tile, a worn
// yellow margin and the occasional replaced panel. Filter the circles
// by footprint so parallel lines do not break up in a moving window.
function deck(k){
   if(k.shared.h125Deck)return k.shared.h125Deck
   const T=k.T,m=new T.MeshStandardMaterial({color:0xb7b0a0,roughness:.873})
   m.customProgramCacheKey=()=> 'harlem-island-v2'
   m.userData.localOrigin=true
   m.onBeforeCompile=q=>{
      q.vertexShader='varying vec3 hhPos;\n'+q.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         vec3 hLocal=(modelMatrix*vec4(transformed,1.)).xyz+vec3(499.78645146,-15.48,10546.90250509);
         hhPos=vec3(dot(hLocal.xz,vec2(.998032,-.062705)),hLocal.y,dot(hLocal.xz,vec2(.062705,.998032)));
      `)
      q.fragmentShader=`
         varying vec3 hhPos;
         float hhHash(vec2 x){
            vec3 p=fract(x.xyx*vec3(.1031,.11369,.13787));
            p+=dot(p,p.yzx+19.19);
            return fract((p.x+p.y)*p.z);
         }
         float hhNoise(vec2 uv){
            vec2 a=floor(uv),f=fract(uv);
            f=f*f*(3.-2.*f);
            return mix(mix(hhHash(a),hhHash(a+vec2(1.,0.)),f.x),mix(hhHash(a+vec2(0.,1.)),hhHash(a+1.),f.x),f.y);
         }
         float hhRepeat(float u,float pitch){return (fract(u/pitch+.5)-.5)*pitch;}
         float hhSoft(float x,float w){x/=w;return 1./(1.+x*x);}
         vec3 hhPaint(vec3 p,vec3 base){
            vec2 uv=vec2(abs(p.x)-5.7,p.z+23.);
            float edge=abs(uv.x);
            float px=length(fwidth(uv));
            float age=hhNoise(uv*vec2(.88,.482))-.5;
            float sand=(hhHash(floor(uv*187.77))-.5)*(1.-smoothstep(.003,.021,px));
            float spots=(hhNoise(uv*21.433)-.5)*(1.-smoothstep(.013,.134,px));
            float grime=hhNoise(uv*vec2(5.817,2.87))-.5;
            float patina=.759+.266*age+.128*sand+.148*spots+.153*grime;
            float hoof=smoothstep(-127.,-124.,p.z)*(1.-smoothstep(73.,76.,p.z));
            float track=hhSoft(abs(uv.x)-1.132,.421);
            float cover=1.-.192*hoof*(1.-.312*track);
            float lamp=hhSoft(hhRepeat(p.z-3.,10.),.452)*hhSoft(uv.x+.13,.293);
            cover*=1.-.464*lamp;
            float seam=abs(hhRepeat(p.z+154.,2.34));
            float chip=hhSoft(seam,.007+.35*px)*(1.-smoothstep(.043,.131,px));
            float skin=1.-.446*chip-.147*hhSoft(seam,.044);
            float strip=smoothstep(1.182,1.316,edge);
            vec3 pad=base*(skin*patina+.122*track-.17*strip);
            if(p.y>.006&&edge>1.354){
               float tile=hhHash(vec2(sign(uv.x),floor(uv.y/.614)));
               float border=hhSoft(hhRepeat(uv.y-.307,.614),.005+.139*px);
               vec2 pos=vec2(hhRepeat(edge+.003,.051),hhRepeat(uv.y,.051));
               float dotSize=length(pos);
               float plane=1.-smoothstep(.008,.027,px);
               float dome=hhSoft(dotSize-.011,.002+.261*px)*plane;
               float bevel=clamp(dot(pos,vec2(29.,-19.)),-1.,1.);
               float yellow=1.-smoothstep(1.578,1.652,edge-.053*grime-.073*spots);
               vec3 ivory=vec3(.427,.376,.312);
               vec3 color=mix(ivory,vec3(.667,.406,.057),yellow*(.817+.131*tile));
               float bumps=1.-.26*dome+.443*bevel*plane*(1.-smoothstep(.007,.016,dotSize));
               pad=color*(.861+.161*tile)*patina*bumps*(1.-.44*border);
            }
            return cover*pad;
         }
      `+q.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         diffuseColor.rgb=hhPaint(hhPos,diffuseColor.rgb);
      `)
   }
   return k.shared.h125Deck=m
}
function material(k,b,set,id,map){
   const tag=map?'labels':id===2?'bulb':'structure'
   if(set[tag])return set[tag]
   const T=k.T
   const m=id===2
      ?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
      :new T.MeshStandardMaterial({vertexColors:!map,map:map||null,roughness:map?.71:.648,metalness:map?.01:.124,side:T.DoubleSide})
   if(map){
      m.emissiveMap=map;m.emissive.set(0xffffff);m.emissiveIntensity=.197
      m.userData.noShadow=true
   }
   m.userData.harlemIsland=tag
   m.userData.localOrigin=true
   return set[tag]=m
}
function plates(A,eco){
   const {B,panel,instances}=A,rows=[],ads=[]
   for(const s of S){
      const x=X*s
      for(const z of stations){
         rows.push([x,Y,z,0])
         for(const d of S)panel(x+d*.06,Y+1.56,z,3.591,.557,cues.Harlem,d*Q)
      }
      for(let [i,z] of posters.entries()){
         ads.push([x,Y,z,0])
         for(const d of S)for(const t of S){
            let a=['a','b','c'][(t+1+i+(s===d?0:1))%3]
            panel(x+d*.064,Y+1.341,z+.49*t,.924,1.418,cues[a],d*Q)
         }
      }
      for(const z of high){
         for(let t of S){
            const u=s*5.694+1.178*t
            B(u,Y+2.636,z,1.063,.361,.082,slate)
            for(const d of S){
               const key=s<0?(t<0?'three':'one'):(t<0?'two':'four')
               panel(u,Y+2.636,z+.046*d,1.032,.332,cues[key],d<0?PI:0)
               B(u+d*.367,Y+2.989,z,.024,.404,.035,dull)
            }
         }
      }
   }
   instances('125th · cast station-name frames',rows,({B})=>{
      B(0,1.563,0,.102,.607,3.661,ink)
      B(0,.588,0,.071,.073,3.683,white)
      for(let t of S){
         const z=t*1.842
         B(0,.934,z,.112,1.862,.086,white)
         B(0,.021,z,.221,.039,.242,ash)
         B(0,1.871,z,.131,.038,.098,lead)
         B(0,1.914,z*.769,.144,.08,.156,iron)
         if(!eco)for(const d of S){
            B(.081*d,.047,z,.021,.031,.025,dull)
            B(.047*d,1.892,z*.764,.063,.054,.448,slate)
         }
      }
   })
   instances('125th · poster cases',ads,({B})=>{
      B(0,1.339,0,.112,1.518,1.946,rail)
      B(0,1.331,0,.142,1.493,.037,paint)
      B(0,2.136,0,.152,.083,2.053,green)
      for(const t of S){
         B(0,1.069,t,.092,2.137,.088,green)
         B(0,.028,t,.194,.042,.208,iron)
         B(0,.594,t*.974,.155,.147,.101,cap)
      }
   })
}
// The green, paired crooks are a conspicuous silhouette at the open
// southern ends. Their bells face along the tracks at either end of a sweep.
function lights(k,A,V,eco){
   const {instances,panel}=A,rows=[]
   for(const s of S)for(const z of swans){
      rows.push([s*X,Y,z,0])
      for(let d of S)panel(s*X+d*.102,Y+1.923,z,.221,.18,cues.stop,d*Q)
   }
   instances('125th · twin shepherd crooks',rows,({T,shape,make,lathe,B,R})=>{
      lathe(0,0,0,[[.199,.009],[.197,.073],[.136,.09],[.128,.179],[.112,.192],
         [.099,.352],[.123,.37],[.109,.409],[.073,.465],[.061,2.312],[.104,2.34],
         [.084,2.389],[.044,2.412],[.042,3.719]],green,eco?7:10)
      R(0,1.357,0,0,1.403,0,.082,cap,0,10)
      B(0,1.923,0,.184,.193,.231,white)
      for(const d of S){
         const points=[]
         for(let j=0;j<=12;j++){
            const a=PI*j/12
            points.push(new T.Vector3(0,3.614+.449*sin(a),d*.448*(1.-cos(a))))
         }
         const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),eco?6:11,.027,eco?5:7,false)
         shape(make(g),0,0,0,1,1,1,iron)
         lathe(0,0,d*.896,[[.067,3.661],[.069,3.564],[.129,3.532],[.139,3.419],
            [.28,3.353],[.28,3.324],[.209,3.321]],rail,eco?7:10)
         R(0,3.339,d*.896,0,3.309,d*.896,.246,slate,0,eco?7:10)
      }
   })
   V.instances('125th · prismatic lanterns',rows,({lathe})=>{
      for(const d of S)lathe(0,0,d*.896,[[.062,3.124],[.151,3.158],[.164,3.295],
         [.19,3.315],[.19,3.327]],lamp,eco?6:10)
   })
}
function shelter(k,A,V,columns,eco){
   const {B,F,R,G,instances}=A,posts=[],clips=[],purlins=[]
   const z0=-127.739,z1=75.463
   const L=z1-z0,Z=(z1+z0)*.5
   for(const s of S){
      const x=5.7*s
      // Four shallow folds bring the standing seams down to the eaves.
      G(x,Y,0,0,()=>{
         const crown=3.747,nose=3.416,w=2.039,rise=crown-nose
         const dz=2.891,l=z0+dz,r=z1-dz
         for(let t of S){
            const side=t*w
            F([side,nose,z0],[side,nose,z1],[0,crown,r],[0,crown,l],zinc)
            B(t*2.013,3.358,Z,.082,.147,L,lead)
            B(t*2.051,3.413,Z,.096,.051,L+.033,ash)
            B(t*1.861,3.249,Z,.137,.127,L-.083,deep)
            B(t*.951,3.244,Z,.134,.17,L-.167,deep)
            B(t*.72,3.327,Z,.064,.052,L-.103,iron)
            B(t*1.539,3.201,Z,.121,.078,L-.211,slate)
            B(t*1.542,3.169,Z,.081,.059,L-.281,dull)
            for(let end of [z0,z1]){
               const q=end===z0?1:-1
               R(side,nose,end,0,crown,end+q*dz,.031,lead,0,5)
               R(side,nose-.098,end,side,nose-.098,end+q*1.112,.047,dull,0,5)
            }
         }
         for(const end of [z0,z1]){
            const q=end===z0?1:-1
            F([-w,nose,end],[w,nose,end],[0,crown,end+q*dz],null,zinc)
            B(0,3.35,end,w*2+.039,.169,.097,lead)
            B(0,3.407,end,w*2+.066,.049,.131,ash)
            B(0,3.215,end+q*.129,w*2-.151,.094,.096,deep)
         }
         B(0,3.731,Z,.13,.081,L-2*dz+.076,ash)
         B(0,3.358,Z,.184,.235,L-.263,iron)
         B(0,3.228,Z,.263,.043,L-.174,cap)
         B(0,3.489,Z,.286,.042,L-.283,slate)
      })
      for(const z of columns)if(z>=-127&&z<=74)posts.push([X*s,Y,z,0])
      for(let z=z0+3.443;z<=z1-2.99;z+=eco?3.769:2.521)clips.push([x,Y,z,0])
      for(let z=z0+1.316;z<=z1-1.09;z+=eco?3.351:1.674)purlins.push([x,Y,z,0])
   }
   // Along the canopy a pair of shorter pendants follows the posts.
   const hang=[]
   for(const s of S)for(let z=-127;z<=73;z+=10)if(z<-35||z> -19){
      for(const d of S)hang.push([s*X,Y,z+d*.938,0])
   }
   A.instances('125th · pendant brackets',hang,({lathe,R})=>{
      R(0,3.356,0,0,2.935,0,.031,iron,0,6)
      lathe(0,0,0,[[.047,2.985],[.118,2.951],[.123,2.896],[.24,2.861],
         [.241,2.837],[.188,2.836]],paint,eco?7:9)
   })
   V.instances('125th · hanging lanterns',hang,({lathe})=>{
      lathe(0,0,0,[[.059,2.68],[.135,2.713],[.161,2.83],[.157,2.849]],0xffe5ad,eco?6:8)
   })
   instances('125th · canopy roof seams',clips,({B})=>{
      for(const t of S)B(1.02*t,3.58,0,2.059,.033,.039,ash,0,0,-t*.161)
   })
   instances('125th · flanged crossmembers',purlins,({B})=>{
      B(0,3.281,0,3.861,.118,.053,iron)
      B(0,3.227,0,3.946,.028,.106,cap)
   })
   instances('125th · iron fountain capitals',posts,({T,make,shape,B,R,lathe})=>{
      lathe(0,0,0,[[.151,.019],[.144,.067],[.127,.095],[.126,.288],[.145,.318],[.143,.354],
         [.108,.373],[.091,2.103],[.122,2.141],[.126,2.201],[.163,2.23],[.152,2.354],
         [.113,2.383],[.099,3.16]],rail,eco?7:10)
      B(0,.032,0,.326,.059,.336,deep)
      B(0,2.348,0,.305,.062,.332,cap)
      B(.072,3.174,0,3.977,.193,.137,rail)
      B(.086,3.057,0,3.736,.064,.196,green)
      for(const t of S){
         // Paired curved ribs below the beam run into a splayed capital.
         const profile=[[0,2.184],[.218,2.36],[.389,2.656],[.653,2.877],[1.021,3.024],[1.732,3.109]]
         const curve=new T.CatmullRomCurve3(profile.map(([x,y])=>new T.Vector3(t*x,y,0)))
         const arch=new T.TubeGeometry(curve,eco?5:8,.066,eco?5:6,false)
         shape(make(arch),0,0,0,1,1,1,green)
         R(t*.108,2.45,0,t*.328,3.111,0,.053,iron,0,5)
         if(!eco){
            R(t*.401,2.671,0,t*.619,3.091,0,.029,iron,0,5)
            B(t*.079,.073,t*.127,.039,.043,.039,dull)
         }
      }
   })
}
// A small crew hut at the open end. The route around it stays on the
// island and the player never enters the rails or steps into a door.
function refuge(A,eco){
   const {B,G,F,panel,R}=A,z=-152.457
   for(let s of S)G(s*5.7,Y,z,0,()=>{
      B(0,.073,0,1.664,.152,2.453,slate)
      B(0,.582,0,1.484,.98,2.241,paint)
      B(0,1.659,0,1.477,1.32,2.211,ink)
      B(0,2.267,0,1.524,.18,2.298,rail)
      B(0,2.364,0,1.869,.129,2.493,iron)
      B(0,2.397,0,1.892,.05,2.538,dull)
      const corners=[[-.947,-1.274],[-.947,1.274],[.947,1.274],[.947,-1.274]]
      for(let i=0;i<4;i++){
         const [x,v]=corners[i],[u,w]=corners[(i+1)%4]
         F([x,2.419,v],[u,2.419,w],[0,2.804,0],null,i%2?cream:alum)
         R(x,2.426,v,0,2.808,0,.016,lead,0,5)
      }
      R(0,2.761,0,0,2.889,0,.062,rail,0,7,.027)
      for(let d of S){
         B(d*.74,1.237,0,.039,2.27,2.172,rail)
         B(d*.768,1.604,0,.039,1.144,2.028,ink)
         B(d*.789,1.603,0,.022,1.093,1.983,0x37484c)
         for(let j=-2;j<=2;j++)B(d*.814,1.621,j*.412,.059,1.129,.061,green)
         B(d*.812,1.592,0,.053,.057,2.072,green)
         B(d*.806,1.034,0,.093,.061,2.106,rail)
         B(d*.731,1.221,1.099,.123,2.171,.119,green)
         for(let j of S){
            B(d*.351,1.661,j*1.131,.632,1.127,.072,rail)
            B(d*.353,1.657,j*1.174,.537,.878,.037,0x334649)
            B(d*.36,1.659,j*1.197,.036,.959,.055,rail)
            B(d*.358,1.691,j*1.203,.574,.044,.048,rail)
         }
         if(!eco)for(let i=-5;i<=5;i++)B(d*.759,.574,i*.186,.067,.774,.021,cap)
      }
      B(0,1.111,1.153,.061,2.096,.11,rail)
      B(-.124,.936,1.141,.169,.053,.053,metal)
      panel(.352,.774,1.149,.217,.281,cues.warning)
   })
}
function stencils(A){
   for(let s of S)for(let d of S)for(let j=0;j<13;j++){
      const x=s*5.7+d*1.179,z=-149+j*20+(j>=6?10:0),a=d*.135,b=d*.876
      const y=Y+.008,pattern=['gap','gap2','gap3'][(j+(s===d?1:2))%3]
      A.F([x-a,y,z-b],[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],cues[pattern])
   }
}
function girder(A,eco){
   const {B,instances}=A,ribs=[]
   // The outboard edges of the two islands have a rust-coloured steel
   // channel between their concrete slab and the visible tie ends.
   for(const s of S){
      for(let [x,start,end] of [[7.487,-154.99,104.98],[3.891,-154.99,-41.334],[3.891,-22.946,104.98]]){
         const u=x*s,m=(start+end)/2,n=end-start
         B(u,Y-.858,m,.104,.752,n,brick)
         B(u,Y-1.207,m,.187,.091,n-.036,brown)
         B(u,Y-.534,m,.196,.078,n-.052,sienna)
         for(let z=start+.286;z<end;z+=eco?5.753:3.296)ribs.push([u,Y-.876,z,s<0?PI:0])
      }
   }
   instances('125th · bridge stiffeners',ribs,({B})=>{
      B(0,0,0,.213,.669,.078,brown)
      if(!eco)B(.079,0,0,.082,.526,.043,sienna)
   })
}
function build(k,columns){
   const shared=k.shared.h125||=(Object.create(null))
   let A,V
   k.phases(function harlemStop(){
      shared.sheet||=graphics(k)
      A=window.PlazaLobby.kit(k,null,shared,1,shared.sheet,material)
      V=window.PlazaLobby.kit(k,null,shared,2,null,material)
   },function harlemNames(){plates(A,k.eco)},
     function harlemLighting(){lights(k,A,V,k.eco)},
     function harlemCanopy(){shelter(k,A,V,columns,k.eco)},
     function harlemIronwork(){
        girder(A,k.eco);refuge(A,k.eco);stencils(A)
        // Instanced street furniture needs to cast onto the platform.
        // Keep the secondary and sub-centimetre steel off the shadow pass.
        for(const m of k.parent.children)if(m.material?.userData.harlemIsland==='structure'){
           m.receiveShadow=true
           m.castShadow=/station-name|crooks|poster cases/.test(m.name)
        }
     })
}
window.HarlemPlatform={build,deck,blocked,stations,posters,swans}
})()
