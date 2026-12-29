// Theodore Roosevelt Rotunda. Coordinates in metres about the centre of
// Memorial Hall. All skeletons are drawn from procedural profiles and sweeps.
;(()=>{
const {PI,sin,cos,abs,floor,sqrt,max,min,hypot}=Math,Tau=2*PI,sides=[-1,1]
const platforms=[[5.56,.24,4.34,3.58],[-4.45,-.21,3.23,3.06]]
function block(x,z){
 if(abs(z)>10.24||abs(x)>18.3)return false
 for(let [X,Z,w,d] of platforms)if(((x-X)/(w+.055))**4+((z-Z)/(d+.055))**4<1)return true
 if(abs(x)>17.93||z< -9.97)return true
 if(hypot(abs(x)-2.82,abs(z)-8.64)<1.22||hypot(abs(x)-16.86,abs(z)-2.82)<1.22)return true
 if(abs(abs(x)-11.84)<2.55&&abs(z) > 8.89)return true
 if(abs(abs(x)-13.841)<.246&&abs(z)<5.374)return true
 if(hypot(abs(x)-15.03,abs(z)-9.131)<.475)return true
 if(abs(x)>15.4&&abs(z)>6.39)return true
 return false
}
// Lateral outlines, fenestrae and mandible. Author-defined sections in
// metres at the hinge, before scaling. Both sides return around the
// openings so that the cranial cavity can be seen from either aisle.
const allosaurFace=[
 [[-.043,-.091],[-.036,.029],[-.071,.147],[-.023,.195],[.049,.216],
 [.143,.228],[.186,.254],[.243,.342],[.267,.329],[.304,.269],[.387,.222],
 [.504,.192],[.667,.177],[.761,.151],[.844,.13],[.929,.053],[.947,.011],
 [.929,-.043],[.821,-.052],[.692,-.076],[.551,-.082],[.417,-.068],
 [.32,-.034],[.232,-.024],[.166,-.046],[.057,-.094]],
 [[-.029,.115],[-.011,.152],[.033,.187],[.071,.17],[.113,.132],
 [.121,.071],[.095,.013],[.053,.025],[.046,.071],[.007,.093]],
 [[.142,.146],[.171,.191],[.214,.212],[.252,.192],[.279,.159],[.278,.115],
 [.264,.072],[.232,.026],[.199,.018],[.173,.055],[.153,.101]],
 [[.347,.112],[.372,.158],[.433,.154],[.516,.129],[.614,.114],
 [.669,.081],[.676,.041],[.645,.019],[.563,-.008],[.486,-.017],
 [.413,.008],[.378,.047]],
 [[.724,.074],[.755,.104],[.802,.099],[.853,.071],[.886,.028],
 [.827,.03],[.787,.047],[.748,.043]]
]
const allosaurJaw=[
 [[-.062,-.131],[.005,-.099],[.094,-.112],[.191,-.112],[.262,-.13],
 [.383,-.191],[.516,-.241],[.697,-.263],[.826,-.279],[.88,-.259],
 [.887,-.298],[.847,-.335],[.747,-.359],[.579,-.353],[.429,-.332],
 [.306,-.295],[.181,-.26],[.084,-.218],[.009,-.194],[-.056,-.156]],
 [[.095,-.158],[.146,-.146],[.217,-.161],[.293,-.205],[.316,-.234],
 [.254,-.222],[.177,-.19],[.121,-.184]]
]
function skeleton(k,kind,m,print){
 const {T}=k,V=T.Vector3,baro=kind===0,young=kind===2
 const p=[],n=[],ix=[],colors=[],r=k.rng(896+kind),tmp=new V(),right=new V(),ta=new V(),normal=new V()
 function v(c){return new V(...c)}
 // A tube with parallel-transported rings, varying radius, and coloration
 // that breaks at the head of each bone. No external geometry.
 function sweep(points,widths,facets=5,tone=1,flat=1){
   print?.(points,widths)
   if(k.eco&&facets>5)facets--
   const start=p.length/3
   for(let i=0;i<points.length;i++){
     const o=points[i]
     ta.subVectors(points[min(i+1,points.length-1)],points[max(i-1,0)]).normalize()
     if(!i)right.set(0,0,1)
     if(abs(right.dot(ta))>.979)right.set(0,1,0)
     if(abs(right.dot(ta))>.979)right.set(1,0,0)
     right.addScaledVector(ta,-right.dot(ta)).normalize();normal.crossVectors(ta,right)
     const radius=widths[i],t=tone*(.81+.32*r())*(i===0||i===points.length-1?.83:1)
     for(let j=0;j<facets;j++){
       const th=Tau*j/facets,u=cos(th),w=sin(th),a=start+i*facets+j,b=start+i*facets+(j+1)%facets
       const delta=radius*(.939+.119*r())
       tmp.copy(o).addScaledVector(right,u*delta*flat).addScaledVector(normal,w*delta)
       p.push(tmp.x,tmp.y,tmp.z)
       tmp.copy(right).multiplyScalar(u/flat).addScaledVector(normal,w).normalize()
       n.push(tmp.x,tmp.y,tmp.z)
       const l=t*(.82+.23*tmp.y+.14*r())
       colors.push(l*.113,l*.088,l*.069)
       if(i)ix.push(a-facets,b-facets,a,b-facets,b,a)
     }
   }
   const end=start+(points.length-1)*facets
   for(let j=1;j<facets-1;j++)ix.push(start,start+j+1,start+j,end,end+j,end+j+1)
 }
 const seg=(a,b,w=.056,t=.018,F=5,tone=1)=>sweep([a,b],[w,t],F,tone)
 const curve=(path,widths,facets=5,tone=1,flat=1)=>sweep(path.map(v),widths,facets,tone,flat)
 function bone(a,b,w,facets=7){
   const A=v(a),B=v(b)
   const off=(r()-.5)*w*.673
   function at(t,dx=0,dz=0){
     const V=A.clone().lerp(B,t)
     V.x+=w*dx;V.z+=w*dz+off*sin(PI*t);return V
   }
   if(k.eco||w<.046){
      sweep([A,at(.105),at(.456),at(.892),B],[w*.92,w*1.23,w*.653,w*1.076,w*.866],facets,1,.816)
   }else{
      sweep([A,at(.058),at(.178),at(.348,-.083),at(.641,-.099),at(.814),at(.946),B],
         [.869,1.189,1.019,.671,.617,.814,1.161,.892].map(t=>t*w),facets,1,.843)
   }
   if(w<.059||k.eco&&w<.091)return
   // Paired condyles and the bladelike ridge along long bones.
   for(let s of sides)sweep([at(.802,.012,s*.17),at(.966,.184,s*.511),at(1.046,.141,s*.561)],
         [.391*w,.613*w,.28*w],5,.983,.79)
   if(w>.09)sweep([at(.076,.703),at(.217,1.007),at(.416,.641),at(.663,.332)],
       [w*.358,w*.279,w*.183,w*.056],5,.914,.611)
 }
 const path=baro?[
   [-12.842,4.518,-1.938],[-11.327,3.476,-1.362],[-10.02,2.508,.07],[-8.15,2.209,.72],[-6.8,2.35,.23],[-5.4,3.62,0],
   [-4.14,4.89,.10],[-3.54,5.57,.1],[-3.13,6.91,.15],[-2.75,9.43,.19],[-2.51,12.5,.32],[-2.212,14.238,.471],[-1.699,15.037,.761],[-.921,14.947,.961]
 ]:young?[
   [-3.27,1.09,-2.43],[-4.8,1.19,-2.52],[-6,1.27,-2.52],[-6.66,1.62,-2.53],[-7.6,1.58,-2.39],[-8.7,1.83,-1.87],[-9.19,2.25,-1.37]
 ]:[
   [11.47,3.523,1.231],[9.38,2.87,1.47],[7.25,2.47,.95],[5.35,2.25,.21],[4.16,2.59,0],[3.07,3.15,0],[2.56,3.6,.14],[2.12,3.75,.21]
 ]
 const spine=new T.CatmullRomCurve3(path.map(v))
 function column(a,b,count,width,height,style){
   for(let j=0;j<count;j++){
     const t=j/count,u=a+(b-a)*t,h=(height*t+width*(1-t))
     const A=spine.getPoint(u),B=spine.getPoint(u+(b-a)*.982/count),M=A.clone().lerp(B,.52)
     const tx=B.clone().sub(A).normalize(),d=baro?1:-1
     const D=new V(-tx.y*d,tx.x*d,0).normalize()
     const cervical=style===2&&!young
     const F=young?4:cervical||h>.099?7:5
     if(cervical||h>.095&&!k.eco){
        const g=M.clone().addScaledVector(D,h*.137)
        sweep([A,A.clone().lerp(B,.108),g,A.clone().lerp(B,.902),B],
           [h*.923,h*1.139,h*.699,h*1.093,h*.982],F,1.076)
     }else sweep([A,M,B],[h*.98,h*.69,h],F,.994)
     if(young&&j%2)continue
     const spike=M.clone().addScaledVector(D,h*(style===1?2.814:cervical?2.241:1.851)).addScaledVector(tx,-h*.79)
     seg(M,spike,h*.66,h*.172,4,1.13)
     for(const s of sides){
       const E=M.clone().addScaledVector(D,h*.56)
       E.z+=h*s*(style===1?2.46:cervical?1.827:1.41)
       seg(M,E,h*.59,h*.217,4)
       if(cervical||style===1){
          const end=spike.clone().addScaledVector(tx,-.207*h)
          end.z+=s*.967*h
          const w=E.clone().lerp(end,.469).addScaledVector(tx,h*.36)
          sweep([E,w,end],[.267*h,.524*h,.382*h],5,.896,.701)
          if(!k.eco){
             const bottom=E.clone().addScaledVector(D,-1.462*h).addScaledVector(tx,-h*.428)
             const apex=B.clone().addScaledVector(D,-h*.461)
             apex.z+=s*.781*h
             sweep([E,bottom,apex],[.16*h,.319*h,.179*h],4,.783)
             if(cervical){
                const rib=bottom.clone().addScaledVector(tx,-(baro?6.63:2.58)*h).addScaledVector(D,-.653*h)
                sweep([bottom,bottom.clone().lerp(rib,.391),rib],[.322*h,.176*h,.041*h],5,1.127)
             }
          }
       }
     }
     if(style===0&&h>.064){
        const end=M.clone().addScaledVector(D,-1.928*h).addScaledVector(tx,-h*.891)
        seg(M,end,.499*h,.016,4)
        if(!k.eco&&h>.094)seg(B,end,.261*h,.011,4,.873)
     }
   }
 }
 if(baro){column(0,5/13,35,.036,.214,0);column(5/13,8/13,14,.219,.188,1);column(8/13,1,15,.191,.079,2)}
 else if(young){column(0,3/6,18,.016,.077,0);column(3/6,1,15,.085,.047,2)}
 else{column(0,3/7,29,.033,.139,0);column(3/7,5/7,13,.143,.119,1);column(5/7,1,9,.119,.077,2)}
 function skull(center,d,scale,theropod){
   const [a,b,c]=center
   function P(x,y,z){return [a+x*scale*d,b+y*scale,c+z*scale]}
   function arch(points,widths,f=5,tone=1){curve(points.map(q=>P(...q)),widths.map(w=>w*scale),f,tone)}
   if(theropod){
      // Bones are convex in depth. Roll each socket back into the skull,
      // then connect the two halves across the palate and the occiput.
      const plate=(outline,jaw)=>{
         const {points,facets,sides:bands}=window.AmnhSkeletons.profile(T,outline,k.eco)
         const ridge=(x,y)=>1./(1+(x*x+y*y)**2)
         const depth=(x,y)=>.192-.141*x*x+.006*cos(23*x-19*y)*cos(11*x+14*y)+
           (jaw?.014*ridge(8*(x-.163),20*(y+.18))-.012:
              .034*ridge((x-.239)*11,17*(y-.231))-.021*ridge((x-.423)*4,(y-.06)*16))
         for(let s of sides){
            const tri=(i,j,k)=>d*s>0?ix.push(i,j,k):ix.push(k,j,i)
            const row=points.map(([x,y,u,w,j])=>{
               const z=depth(x,y),dx=(depth(x-.01,y)-depth(x+.01,y))*50,dy=(depth(x,y-.01)-depth(x,y+.01))*50
               const t=(jaw?.031:.041)*(.86+.17*r()),lip=min(.009,.239*t)
               function emit(nx,ny,nz,dist,rim,level){
                  const g=.903+.176*r()+.046*sin(42*x+13*y),l=g*level
                  const norm=1/(hypot(nx,ny,nz)||1)
                  const index=p.length/3
                  p.push(...P(x+u*rim,y+w*rim,(z-t*dist)*s))
                  n.push(nx*d*norm,ny*norm,nz*s*norm)
                  colors.push(l*.126,l*.094,l*.072)
                  return index
               }
               const a=j<0?.022:j===0?.343:.479
               const front=emit(dx+a*u,dy+a*w,1,0,0,1.14)
               const back=emit(-dx+a*u,-dy+a*w,-1,1,0,.584)
               if(j<0)return [front,back]
               const mid=emit(u,w,.273,.359,lip,1.026)
               return k.eco?[front,mid,back]:[front,mid,emit(u,w,-.301,.789,lip*.74,.693),back]
            })
            for(let [i,j,l] of facets){
               const A=points[i],B=points[j],C=points[l]
               if((B[0]-A[0])*(C[1]-A[1])<(C[0]-A[0])*(B[1]-A[1]))[j,l]=[l,j]
               tri(row[i][0],row[j][0],row[l][0])
               tri(row[i].at(-1),row[l].at(-1),row[j].at(-1))
            }
            for(let ring of bands)for(let j=0;j<ring.length;j++){
               const f=row[ring[j]],b=row[ring[(j+1)%ring.length]]
               for(let i=0;i<f.length-1;i++){
                  tri(f[i],f[i+1],b[i]);tri(b[i],f[i+1],b[i+1])
               }
            }
         }
      }
      plate(allosaurFace,false);plate(allosaurJaw,true)
      const across=(x,y,w,r,tone)=>arch([[x,y,-w],[x-.015,y+.038,0],[x,y,w]],[r,r*1.22,r],6,tone)
      across(.117,.193,.145,.044,.876)
      across(.341,.182,.137,.04,1.057)
      across(.649,.131,.103,.029,.823)
      across(.866,.069,.081,.034,1.134)
      across(.881,-.021,.075,.031,.931)
      across(.856,-.318,.066,.028,1.042)
      across(-.013,.039,.149,.067,.801)
      arch([[.029,.023,0],[.118,.151,0],[.385,.155,0],[.622,.132,0],[.863,.087,0]],[.11,.079,.057,.047,.033],8,.993)
      arch([[.043,-.021,0],[.349,.039,0],[.64,-.034,0],[.86,-.018,0]],[.068,.041,.036,.021],7,.782)
      for(let s of sides){
         arch([[.055,-.115,.161*s],[.036,-.06,.171*s],[-.002,.015,.151*s]],[.042,.063,.033],7,.877)
         arch([[.207,.212,.191*s],[.237,.313,.23*s],[.261,.369,.249*s]],[.056,.033,.005],7,1.31)
         arch([[.26,.197,.166*s],[.335,.194,.175*s],[.503,.168,.15*s],[.767,.117,.097*s],[.86,.053,.065*s]],[.033,.028,.024,.023,.016],6,1.107)
         arch([[.224,-.008,.125*s],[.352,-.024,.152*s],[.56,-.056,.129*s],[.721,-.049,.096*s],[.906,-.018,.047*s]],[.041,.037,.026,.028,.03],6,.938)
         arch([[.056,-.129,.133*s],[.249,-.177,.156*s],[.469,-.258,.125*s],[.703,-.297,.094*s],[.86,-.315,.031*s]],[.05,.036,.027,.034,.024],6,.941)
         arch([[.039,-.179,.139*s],[.221,-.253,.162*s],[.618,-.336,.121*s],[.856,-.318,.055*s]],[.023,.021,.02,.028],6,1.076)
         const tooth=(x,lower,len,width)=>{
             const y=lower?-.186-.099*Math.sin((x-.34)*2.91):-.056-.023*Math.cos((x-.56)*6.88)
             const z=(lower?.169:.186)-.145*x*x,t=lower?1:-1
             const point=u=>[x+len*(.172*u-.448*u*u),y+t*u*len,(z-.012*u*u)*s]
             if(!k.eco)arch([point(-.138),point(.0),point(.091)],[width,width*1.35,width*.96],6,1.19)
             arch([point(-.071),point(.094),point(.526),point(.771),point(1)], [width,width*.92,width*.62,width*.347,.0009],k.eco?4:6,1.751+.536*r())
         }
         for(let i=0;i<14;i++){
            const u=i/13
            const x=.372+.537*u
            tooth(x,false,.051+.053*sin(u*2.72+.166)+.011*r(),.012+.005*sin(u*PI))
            if(i<13)tooth(x-.019,true,.046+.039*sin(u*3.1)+.01*r(),.011+.006*sin(u*PI))
         }
      }
      return
   }
   arch([[-.013,.045,0],[.156,.23,0],[.277,.228,0],[.518,.132,0],[.843,.011,0]],[.096,.131,.093,.041,.039],7)
   arch([[-.037,.02,-.164],[-.063,.03,0],[-.037,.02,.164]],[.052,.119,.052],7,.814)
   arch([[.845,-.068,-.081],[.881,-.076,.0],[.845,-.068,.081]],[.029,.053,.029],6,1.127)
   for(let s of sides){
      arch([[-.041,-.073,.072*s],[-.021,.098,.181*s],[.084,.195,.197*s],[.228,.25,.206*s],
       [.371,.212,.17*s],[.528,.155,.161*s],[.682,.088,.117*s],[.822,.012,.104*s],[.871,-.069,.076*s]],[.066,.084,.069,.062,.051,.046,.037,.034,.036],7)
      arch([[.027,-.108,.141*s],[.136,-.027,.176*s],[.35,-.019,.171*s],[.512,-.045,.148*s],[.731,-.065,.121*s],[.845,-.068,.086*s]],[.066,.047,.046,.038,.031,.027],6)
      arch([[.242,.003,.184*s],[.261,.122,.216*s],[.23,.216,.21*s]],[.046,.037,.042],6)
      arch([[.376,-.011,.161*s],[.571,.12,.154*s]],[.043,.024])
      arch([[.033,-.091,.132*s],[.142,-.119,.165*s],[.263,-.148,.152*s],[.576,-.191,.138*s],[.796,-.192,.09*s],[.837,-.168,.012*s]],[.059,.05,.034,.029,.039,.032])
      for(let i=0;i<(young?3:7);i++){
         const t=i/(young?2:6),x=.612+.222*t,z=s*(.138-.048*t)
         arch([[x,-.052,z],[x+.012,-.102,z],[x+.016,-.131,z]],[.014,.012,.008],4,1.891)
         arch([[x,-.18,z],[x+.012,-.147,z]],[.016,.008],4,1.591)
      }
   }
 }
 skull(path.at(-1),baro?1:-1,baro?.789:young?.366:1.128,!baro&&!young)
 for(const s of sides){
   if(baro){
     // Pelvic girdle, weight-bearing femora and staggered hind feet.
     curve([[-6.1,3.35,.32*s],[-5.58,3.78,.49*s],[-4.88,3.72,.58*s],[-4.53,3.63,.51*s]],[.117,.33,.214,.05],7,1.05,.39)
     curve([[-5.61,3.53,.47*s],[-5.39,2.87,.41*s],[-4.91,2.73,.28*s],[-4.69,3.81,.43*s]],[.226,.11,.155,.145],6)
     const hip=[-5.24,3.58,.603*s],knee=[-4.89+s*.27,2.06,.86*s],ankle=[-5.34+s*.31,.87,.918*s],foot=[ankle[0]+.26,.617,.933*s]
     bone(hip,knee,.244);bone(knee,ankle,.154);bone(ankle,foot,.187)
     bone([knee[0]-.19,2.06,.97*s],[ankle[0]-.069,.84,1.08*s],.079,5)
     for(let j=0;j<5;j++){
       const a=[foot[0]+.24-.025*abs(j-2),.55,foot[2]+.133*(j-2)]
       bone(foot,a,.076,5)
       curve([a,[a[0]+.09,.566,a[2]],[a[0]+.181,.484,a[2]]],[.067,.076,.011],5,1.142)
     }
     for(let j=0;j<13;j++){
       const f=j/12,X=-5.05+1.607*f,Y=4.02+1.76*f,w=.416+.509*sin(f*PI),q=.413+.837*sin(f*PI)
       curve([[X,Y,.145*s],[X+.22,Y-.17,.676*w*s],[X+.52,Y-.47,w*s],[X+.67,Y-.916*q,.81*w*s],[X+.72,Y-1.25*q,.33*w*s]],[.078,.066,.054,.041,.026],5,1.13)
     }
     curve([[-4.497,4.735,.36*s],[-3.907,5.128,.642*s],[-3.407,5.372,.733*s],[-3.074,4.991,.739*s]],[.119,.178,.213,.078],7,1.081,.528)
     curve([[-3.94,5.64,.74*s],[-3.29,5.39,.76*s],[-2.983,4.81,.69*s]],[.115,.213,.164],6,1,.33)
     const a=[-3.08,4.95,.77*s],b=[-2.365,4.26-s*.065,1.05*s],c=[-1.24,4.075+s*.44,1.091*s]
     bone(a,b,.162);bone(b,c,.085);bone([b[0],b[1]+.129,b[2]],[c[0],c[1]+.127,c[2]],.07)
     for(let j=-2;j<3;j++){
        const end=[c[0]+.23,c[1]+j*.078,c[2]+j*.076]
        bone(c,end,.054,5)
        curve([end,[end[0]+.061,end[1]-.061,end[2]],[end[0]+.093,end[1]-.142,end[2]]],[.032,.039,.007],5,1.285)
     }
   }else if(!young){
     curve([[4.61,2.65,.31*s],[5.17,2.44,.423*s],[5.93,2.30,.26*s]],[.058,.224,.067],6,1.04,.49)
     curve([[4.76,2.53,.32*s],[4.74,1.66,.193*s],[5.31,2.26,.237*s]],[.089,.145,.097])
     const hip=[5.18,2.36,.4*s],knee=[4.64+s*.303,1.758,.48*s],ankle=[knee[0]+.532+.24*s,1.036+.12*s,.48*s],toe=[ankle[0]-.285,.566,.45*s]
     bone(hip,knee,.127);bone(knee,ankle,.088);bone(ankle,toe,.076)
     bone([knee[0]+.088,1.79,.54*s],[ankle[0]+.081,ankle[1],.528*s],.045,5)
     for(let j=-1;j<2;j++){
       const d=[toe[0]-.241,.507,toe[2]+j*.148]
       bone(toe,d,.056,5)
       curve([d,[d[0]-.09,.561,d[2]+j*.031],[d[0]-.178,.49,d[2]+j*.066]],[.039,.053,.006],6,1.314)
     }
     for(let j=0;j<12;j++){
       const f=j/11,X=4.84-1.75*f,Y=2.366+.85*f,w=.17+.345*sin(f*PI),q=.37+.49*sin(f*PI)
       curve([[X,Y,.086*s],[X-.037,Y-.18,.79*w*s],[X+.07,Y-.45*q,w*s],[X+.234,Y-.87*q,.79*w*s],[X+.21,Y-1.11*q,.29*w*s]],[.058,.051,.038,.031,.022],5,1.16)
     }
     curve([[4.336,2.352,.311*s],[3.957,2.566,.462*s],[3.432,2.744,.449*s],[3.193,3.083,.244*s]],[.057,.102,.138,.078],6,.91,.631)
     const A=[3.46,2.76,.46*s],B=[3.47,2.27,.61*s],D=[3.092,2.288,.72*s]
     bone(A,B,.084);bone(B,D,.044);bone([B[0],B[1]+.081,B[2]],[3.11,2.34,.733*s],.03,5)
     for(let i=-1;i<2;i++)curve([D,[2.94,2.19,D[2]+.071*i],[2.91,2.041,D[2]+.109*i]],[.031,.027,.005],4)
   }else{
     curve([[-6.081,1.433,-2.51+s*.161],[-6.489,1.631,-2.46+s*.24],[-6.84,1.502,-2.46+s*.207]],[.036,.107,.037],6,1.103,.712)
     curve([[-7.088,1.529,-2.46+s*.244],[-7.445,1.463,-2.46+s*.294],[-7.652,1.596,-2.467+s*.18]],[.043,.085,.031],5)
     for(let x of [-6.46,-7.57]){
       const m=[x,1.54,-2.46+s*.255],q=[x-.118,.97,-2.46+s*.27],o=[x+.14,.495,-2.46+s*.287]
       bone(m,q,.083,6);bone(q,o,.061,5)
       bone([q[0]+.073,q[1],q[2]],[o[0]+.112,.536,o[2]],.028,5)
       for(let j=-1;j<2;j++)bone(o,[o[0]-.153,.505,o[2]+j*.081],.041,4)
     }
     for(let j=0;j<7;j++){
       const a=-6.65-j*.131
       curve([[a,1.61,-2.45],[a,1.41,-2.45+s*.3],[a+.119,1.083,-2.45+s*.115]],[.038,.028,.013],4)
     }
   }
 }
 const g=new T.BufferGeometry()
 for(const [key,data] of [['position',p],['normal',n],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
 g.setIndex(ix)
 k.add(g,m)
}
// The six paths are the two long aisles, the central crossing, a viewing
// loop around each plinth and the passage into the elevator lobby. Eye
// height remains in museum coordinates, shared with the lift and stairs.
const routes=[
 [[[-12.681,5.196],[-10.672,6.582],[-5.28,6.34],[-1.693,5.747],[4.83,5.621],[8.193,6.123],[11.431,6.678],[12.526,4.671]],8.662,.873,.11],
 [[[12.62,-5.839],[10.83,-6.412],[7.838,-6.937],[4.219,-6.629],[-1.236,-5.972],[-6.18,-6.23],[-11.773,-6.042]],9.365,.811,.13],
 [[[-.946,6.81],[-.741,5.751],[-.683,.997],[-.668,-2.89],[-.579,-4.828]],8.764,.754,.12],
 [[[-2.605,3.816],[-5.731,3.614],[-8.428,3.085],[-9.046,.273],[-8.677,-2.86],[-7.371,-4.203],[-3.482,-4.172]],11.965,.663,.14],
 [[[3.207,4.686],[6.843,4.554],[9.289,4.174],[10.943,2.78],[11.174,.01],[11.273,-2.834],[9.163,-4.001],[4.773,-4.173]],9.771,.637,.15],
 [[[.329,-6.886],[2.417,-6.84],[5.624,-7.714],[5.598,-9.729]],6.761,.839,.12]
].map(([pts,spacing,pace,lane])=>[pts.map(([x,z])=>[20.1+x,86+z]),spacing,'walk',pace,lane,10.205])
function build(k){window.AmnhRotunda.build(k,platforms,skeleton)}
window.AmnhHall={build,block,routes,platforms}
})()





