'use strict'
// Harlem River crossings · see research/eastHarlemRiver.md.
// s increases from Manhattan to the Bronx or Randall’s Island.
;(()=>{
 const {PI,hypot,max,min,abs,sin,cos,round,floor,ceil,atan2}=Math,R=window.Landmarks||={}
 const defs=[
 ['willis','Willis Avenue Bridge',350,-10950,.442,1,-73.92798396040847,40.80399406759947,56.44054248646601,-344,269,-95,53.11,12.35],
 ['thirdAveBridge','Third Avenue Bridge',-156,-11136,.52,1,-73.93184288480174,40.80786204296385,60.069545446060054,-290,220,-69,54.4,12.18],
 ['rfkHarlem','RFK Bridge · Harlem River',536,-10612.5,1,.06,-73.92828514164097,40.80053157622921,119.1614834573324,-191,292,41.5,47.25,20.15]
 ]
 function span([name,label,cx,cz,dx,dz,lon,lat,north,start,end,pivot,radius,level],i){
   const w=i===0,t=i===1,f=i===2,D=hypot(dx,dz)
   dx/=D;dz/=D
   const road=f?10.58:w?7.76:8.35,inside=road+(f?1.33:1.46),pathWidth=w?3.64:f?2.62:2.78
   const outer=inside+pathWidth,foot=inside+pathWidth*.5
   const L=w?-outer:-outer,U=w?inside:outer,half=(U-L)*.5,u=(U+L)*.5
   const a=pivot-radius,b=pivot+radius
   function offset(s){
     if(w){
       if(s< -200)return .00223*(s+200)**2
       if(s>97)return min(2.24,2.24-.000992*(s-97)**2)
       return s>5?1.12*(1-cos((s-5)*PI/92)):0
     }
     return t?s< -242?-.007*(s+242)**2:s>25?-.00109*(s-25)**2:0:0
   }
   function locate(x,z){
     x-=cx;z-=cz
     const s=x*dx-z*dz
     return [x*dz+z*dx-offset(s),s]
   }
   function maskRoad(x,z){
     const [q,s]=locate(x,z)
     if(f)return s> -48&&s<131&&abs(q)<16.5
     if(t)return s> -133&&s<249&&(abs(q)<18||s>43&&s<156&&q>0&&q<1.72*(s-43)+24)
     return s> -190&&s<510&&abs(q)<(s>258?22+(s-258)*.71:19)
   }
   function maskVehicle(x,z){
     const [q,s]=locate(x,z)
     return s>start&&s<end&&abs(q)<road+.54||maskRoad(x,z)
   }
   function maskTree(x,z){
     if(abs(x-cx)>490||abs(z-cz)>490)return false
     const [q,s]=locate(x,z)
     return s>start-1&&s<end+1&&q>L-1.5&&q<U+1.5
   }
   const feet=w?[[-279,-5.7,6.2],[-223,-5.7]]:t?[[-225,-10.58,10.8],[-194,-10.53,10.68],[-155,-10.47,11.29]]:
      [[-110,-15.28,14.1],[-71,-11.5,13.28],[161,-11.68,12.38],[185,-12.68,12.94],[228,-15.72,16.17]]
   const s0=f?a-55:a-16,s1=f?b+57:b+25,y0=w?3.45:t?4.62:3.12,y1=f?6.51:w?7.65:4.85
   function grade(s){
     if(s<s0)return y0+(level-y0)*(s-start)/(s0-start)
     if(s>s1)return y1+(level-y1)*(end-s)/(end-s1)
     return level
   }
   function walk(x,z,eye){
     const s=-z
     if(s<start||s>end+(f?0:8))return
     const q=x-offset(min(s,end)),h=grade(min(s,end))+.149
     if(eye<h-.04)return
     if(s>end&&q>=L&&q<=U||q>=L&&q< -inside||!w&&q<=U&&q>inside)return h
   }
   function block(x,z,eye){
     const s=-z
     if(s<start||s>end+8.25)return false
     const q=x-offset(min(s,end))
     if(q<L-5||q>U+5)return false
     if(eye<grade(s)-.13){
       for(let a of feet)if(abs(a[0]-s)<1.04&&a.slice(1).some(t=>abs(q-t)<.85))return true
       return false
     }
     if(q<L-1.2||q>U+1.2)return false
     if(s>end)return !f&&(s>end+7.64||q<L+.31||q>U-.31)
     return q<L+.3||q>U-.3||q> -inside-.27&&(w||q<inside+.27)
   }
   function build(k,B,lod){
     const T=k.T,near=lod===0,detail=lod<2,rnd=k.rng(1953+i)
     const c=w?0x78959a:t?0xa9b1ab:0x82a7b8,dark=w?0x38525d:t?0x4a5957:0x405d72,edge=w?0xa7b9b2:t?0xc1c3b6:0xa7bcca
     const iron=0x323a3e,rail=0x868984,cement=0xb5ada0,glass=0x354857,rust=0x90604a
     if(detail&&!k.shared.eastHarlemBridge)return k.sharedSheets('eastHarlemBridge',materials,()=>build(k,B,lod))
     const M=detail?k.shared.eastHarlemBridge:null
     const box=(x,y,s,W,h,D,m,ry,rx,rz)=>k.box(x,y,-s,W,h,D,m,ry,rx,rz)
     const rod=(x,y,s,X,Y,S,r,m,n=6)=>k.rod(x,y,-s,X,Y,-S,r,m,n)
     const post=(x,s,y,Y,W,D,m)=>{if(Y>y)box(x,(y+Y)*.5,s,W,Y-y,D,m)}
     const beam=(x,s,y,X,S,Y,W,H,m)=>box((x+X)/2,(y+Y)/2,(s+S)/2,W,H,hypot(x-X,y-Y,s-S),m,atan2(x-X,S-s),atan2(Y-y,hypot(x-X,S-s)))
     const halves=w?[-1]:[-1,1],pair=[-1,1]
     const sheets=new Map()
     function face(m,A,B,C,D,width,height,u=0,v=0){
       let g=sheets.get(m)
       if(!g)sheets.set(m,g={p:[],uv:[],i:[]})
       const n=g.p.length/3
       for(let [x,y,s] of [A,B,C,D])g.p.push(x,y,-s)
       g.uv.push(u,v,u+width,v,u+width,v+height,u,v+height)
       g.i.push(n,n+1,n+2,n,n+2,n+3)
     }
     function flush(){
       for(let [m,v] of sheets){
         let g=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(v.p,3))
         g.setAttribute('uv',new T.Float32BufferAttribute(v.uv,2))
         g.setIndex(v.i);g.computeVertexNormals();k.add(g,m);g.dispose()
       }
     }
     function spanBeam(x,s,S,h,w,d,m){
       beam(offset(s)+x,s,grade(s)+h,offset(S)+x,S,grade(S)+h,w,d,m)
     }
     function deck(){
       const stations=[start,s0,a,b,s1,end]
       const steps=[start]
       for(let j=1;j<stations.length;j++){
         const l=stations[j-1],r=stations[j],N=ceil((r-l)/(near?7.9:detail?21:56))
         for(let q=1;q<=N;q++)steps.push(l+(r-l)*q/N)
       }
       for(let j=1;j<steps.length;j++){
         const s=steps[j-1],S=steps[j],h=grade(s),H=grade(S),x=offset(s),X=offset(S)
         if(!detail){spanBeam(u,s,S,-.72,2*half,1.8,dark);continue}
         function strip(l,r,y,m){
           face(m,[x+l,h+y,s],[x+r,h+y,s],[X+r,H+y,S],[X+l,H+y,S],r-l,S-s,l,s)
         }
         strip(-road,road,0,M.road)
         strip(L,-road,.149,M.concrete)
         strip(road,U,.149,M.concrete)
         strip(L,U,-.58,M.web)
         for(let side of pair){
           const E=side<0?L:U,R=side*road
           face(M.concrete,[x+E,h-.592,s],[X+E,H-.592,S],[X+E,H+.149,S],[x+E,h+.149,s],S-s,.74,s,0)
           face(M.concrete,[x+R,h,s],[X+R,H,S],[X+R,H+.149,S],[x+R,h+.149,s],S-s,.149,s,0)
           spanBeam(side*(road+.19),s,S,.47,.416,.777,M.concrete)
           spanBeam(side*(road-.46),s,S,.007,.126,.012,0xe4ddcf)
           spanBeam(side*(road+.71),s,S,-1.05,.59,1.47,c)
           if(near)spanBeam(side*(road+.71),s,S,-1.815,.79,.094,dark)
         }
         if(f)spanBeam(0,s,S,.454,.435,.932,M.concrete)
         for(let side of halves){
           const x0=side*(outer-.121),X0=x+x0,X1=X+x0
           beam(X0,s,h+.228,X1,S,H+.228,.229,.18,cement)
           beam(X0,s,h+1.587,X1,S,H+1.587,.081,.098,dark)
           if(near){
             beam(X0,s,h+.355,X1,S,H+.355,.063,.084,dark)
             beam(X0,s,h+1.117,X1,S,H+1.117,.048,.056,edge)
             face(M.grate,[X0,h+.373,s],[X1,H+.373,S],[X1,H+1.55,S],[X0,h+1.55,s],(S-s)*.77,1,s*.77)
             if(!f){
               const sidePost=side*(inside-.067)
               spanBeam(sidePost,s,S,1.247,.065,.079,rail)
               spanBeam(sidePost,s,S,.459,.063,.063,rail)
             }
           }
         }
       }
       if(!detail)return
       for(let s=start+.28;s<end;s+=near?2.72:8.16){
         let x=offset(s),h=grade(s)
         for(let side of halves){
           let X=x+side*(outer-.12)
           box(X,h+.939,s,.092,1.327,.108,dark)
           if(near){
             box(X,h+.379,s,.15,.226,.164,rail)
             box(X,h+1.62,s,.1,.041,.121,edge)
             box(x+side*(inside-.066),h+.709,s,.081,1.111,.082,rail)
           }
         }
       }
       for(let s=start+4;s<end-4;s+=10.56){
         for(let j of f?[-2,-1,1,2]:[-1,0,1])spanBeam(j*3.296,s,s+3.04,.014,.131,.023,0xeae7d7)
       }
       for(let s=start+9;s<end-5;s+=near?5.13:12.3){
         box(offset(s)+u,grade(s)-.991,s,half*2-.35,.905,.35,dark)
         if(near)box(offset(s)+u,grade(s)-1.455,s,half*2-.31,.059,.498,edge)
       }
       if(near){
         for(let j=1;j<=9;j++)spanBeam(-road+j*2*road/10,a,b,-1.126,.23,1.15,dark)
         for(let side of halves)for(let s=start+3;s<end-2;s+=12.5){
           box(offset(s)+side*foot,grade(s)+.15,s,pathWidth-.31,.006,.033,0x655f58,0,atan2(grade(s+.5)-grade(s-.5),1))
         }
       }
       for(let side of pair)for(let s=start+(side>0?14:32);s<end-3;s+=43.6){
         if(s>a-8&&s<b+8||f&&s>a-65&&s<b+65)continue
         const y=grade(s),x=offset(s)+side*(road+.556)
         post(x,s,y+.105,y+8.96,.129,.129,rail)
         beam(x,s,y+8.71,x-side*1.5,s,y+9.52,.092,.09,rail)
         beam(x-side*1.49,s,y+9.51,x-side*3.1,s,y+9.55,.083,.084,rail)
         box(x-side*3.17,y+9.48,s,.88,.185,.46,dark)
         if(near){
           box(x-side*3.19,y+9.38,s,.743,.065,.381,0xe9e4cd)
           box(x,y+.779,s,.23,1.27,.223,rail)
         }
       }
     }
     function foundation(){
       for(let [s,...points] of feet){
         const d=offset(s),y=grade(s)
         if(y<5)continue
         for(let x of points)post(d+x,s,-.37,y-1.69,1.24,1.581,M?.concrete||cement)
         box(u+d,y-2.124,s,half*2-.125,.95,1.99,cement)
       }
       if(f)return
       for(let s of t?[-131,39,81,121,161,199]:[-184,17,70,119,168,221]){
         let x=offset(s),y=grade(s)
         for(let side of pair)post(x+side*5.8,s,-1,y-1.68,1.81,2.09,M?.concrete||cement)
         box(x+u,y-2.12,s,half*2-.282,1,2.49,cement)
       }
       // Landings end where the survey changes from walkable roads to horizon.
       const x=offset(end),y=grade(end),C=half*2
       box(x+u,y/2-1,end+4,C,y+2.298,8.02,M?.concrete||cement)
       if(!detail)return
       for(let r of [L+.13,U-.13])box(x+r,y+.805,end+4,.128,1.38,8.2,dark)
       box(x+u,y+1.34,end+7.87,C,.098,.1,dark)
       box(x+u,y+.44,end+7.87,C,.083,.1,dark)
       for(let s=L+.25;s<U;s+=.47)box(x+s,y+.851,end+7.87,.051,1.32,.055,rail)
       box(x,y+.45,end-.18,road*2,.93,.47,cement)
       for(let j=-3;j<=3;j++)box(x+j*1.92,y+.57,end-.42,1.02,.26,.04,0xd1a04b)
     }
     function control(s,y,w,d,h,roof){
       const x=offset(s)
       box(x,y,s,w+.99,.33,d+.69,dark)
       box(x,y+h*.5,s,w,h,d,edge)
       box(x,y+h,s,w+.74,.27,d+.81,roof)
       box(x,y+h+.22,s,w+.25,.29,d+.36,roof)
       for(let side of pair){
         box(x,y+h*.61,s+side*d*.5,w-.48,h*.47,.083,glass)
         box(x+side*w*.5,y+h*.61,s,.088,h*.47,d-.52,glass)
         if(near){
           for(let j=-4;j<=4;j++)box(x+j*(w-.54)/9,y+h*.61,s+side*(d*.5+.054),.077,h*.48,.09,edge)
           for(let j=-2;j<=2;j++)box(x+side*(w*.5+.054),y+h*.61,s+j*(d-.4)/5,.09,h*.48,.076,edge)
           box(x,y+.89,s+side*(d*.5+.044),w+.23,.179,.198,dark)
           box(x+side*(w*.5+.06),y+.899,s,.23,.187,d+.14,dark)
         }
       }
       if(near){
         post(x+1.93,s,y+h+.24,y+h+3.29,.069,.069,iron)
         box(x+1.93,y+h+3.31,s,.18,.163,.176,0xad3825)
         box(x-1.53,y+h+.683,s,1.467,.73,1.21,rail)
       }
     }
     function truss(x1,x2,height,N,pairX,lift=false){
       const pt=j=>x1+(x2-x1)*j/N
       const heightAt=j=>height((j-N*.5)*2/N)
       for(let j=0;j<=N;j++){
         const s=pt(j),Y=heightAt(j),t=pt(j+1),H=heightAt(j+1)
         const splay=j<N/2?1:-1
         if(Y>5.25){
           box(0,Y-.225,s,pairX*2,.48,.393,c)
           if(near){
             box(0,Y-.496,s,pairX*2,.118,.538,dark)
             for(let side of pair)beam(side*(pairX-2.29),s,Y-.4,side*pairX,s,Y-2.57,.24,.21,edge)
           }
         }
         for(let side of pair){
           let x=side*pairX
           if(j===0||j===N||detail){
             post(x,s,level-1.32,Y,.537,.647,c)
             if(near){
               post(x+side*.27,s,level-.35,Y,.086,.851,edge)
               post(x,s+.316,level-.7,Y,.735,.077,dark)
               for(let h of [level+.773,Y-.813]){
                 box(x+side*.327,h,s,.171,1.47,1.091,c)
                 for(let si of pair)for(let dy of [-.36,.36])box(x+side*.43,h+dy,s+si*.361,.05,.099,.099,dark)
               }
             }
           }
           if(j===N)continue
           const A=splay>0?Y-.36:level-.436,B=splay>0?level-.436:H-.36
           beam(x,s,Y,x,t,H,.756,.811,c)
           beam(x,s,A,x,t,B,.313,.413,c)
           if(detail){
             beam(x,s,Y+.35,x,t,H+.35,.958,.157,edge)
             beam(x,s,Y-.367,x,t,H-.367,.933,.141,dark)
             if(near){
               beam(x+side*.193,s,A,x+side*.193,t,B,.094,.512,edge)
               if(j%3===1||lift&&j%3===2)beam(x,s,level-.5+Y-A,x,t,level-.5+H-B,.15,.209,dark)
               if(j%2===0){
                 box(x-side*.331,Y-.644,s,.41,.354,.658,dark)
                 box(x-side*.369,Y-.862,s,.296,.094,.522,0xece9cf)
               }
             }
             beam(x,s,Y-.117,-x,t,H-.117,.167,.174,dark)
           }
         }
       }
     }
     function barriers(){
       if(!detail)return
       for(let d of pair){
         const s=pivot+d*(radius+12),y=grade(s)
         for(let side of pair){
           const x=side*(road+.61)
           box(x,y+1.076,s,.636,1.873,.697,0xc9b783)
           box(x,y+2.19,s,.553,.414,.241,dark)
           post(x,s,y+1.244,y+6.36,.172,.162,0xe1ddcd)
           box(x,y+4.28,s,.41,1.204,.448,iron)
           for(let h of [3.93,4.28,4.63]){
             const shade=h===3.93?0x16964e:h===4.28?0x594126:0x5a2823
             rod(x,y+h,s-.32,x,y+h,s+.32,.125,shade,8)
           }
           if(near){
             for(let j=0;j<6;j++)box(x,y+2+j*.679,s+.14,.183,.303,.148,0xb33827)
             for(let j=0;j<2;j++)box(x+side*(j-.5)*.211,y+1.47,s-.391,.116,.122,.10,iron)
           }
         }
         if(near){
           for(let side of halves){
             let x=side*(inside+.168)
             post(x,s+2.24,y+.141,y+2.5,.077,.077,dark)
             k.plane(x,y+2.12,-(s+2.24)+.035,.819,.951,M.signs)
             k.plane(x,y+2.12,-(s+2.24)-.035,.819,.951,M.signs,PI)
           }
         }
       }
     }
     function swing(){
       const y=level
       for(let s of [a,b]){
         post(u,s,-2,y-1.45,half*1.865,4.79,M?.concrete||cement)
         box(u,y-2.268,s,half*1.984,1.02,5.88,cement)
         if(detail){
           box(u,1.63,s,2*half+1.08,.729,6.011,dark)
           for(let x of [L-.44,U+.44])box(x,2.041,s,.669,5.57,5.816,0x544337)
         }
       }
       rod(0,-2,pivot,0,y-4.15,pivot,10.24,M?.concrete||cement,detail?30:12)
       rod(0,y-4.31,pivot,0,y-3.09,pivot,10.81,dark,detail?30:12)
       box(0,y-2.054,pivot,16.93,2.476,12.12,c)
       if(detail){
         for(let j=0;j<40;j++){
           const a=2*PI*j/40
           post(10.64*cos(a),pivot+10.64*sin(a),-1.16,3.102,.458,.454,0x584438)
         }
         for(let side of pair){
           let x=side*10.716
           for(let j=-3;j<=3;j++)box(x,1.118,pivot+j*6.61,.74,4.23,.733,0x544032)
           for(let h of [1.4,2.6])box(x,h,pivot,.49,.41,42.1,0x856444)
           for(let k of pair)beam(x,pivot+k*21,2.6,0,pivot+k*28,2.6,.53,.47,0x9f814b)
           box(x+side*.399,2.667,pivot,.122,.67,3.28,0xd2a123)
         }
       }
       const arch=q=>y+(w?8.14+7.65*(1-q*q):6.35+10.67*(1-abs(q)**1.42))
       truss(a,b,arch,detail?14:8,road+.82)
       if(detail){
         for(let x of [-5.65,5.65])for(let s of [pivot-3.11,pivot+3.11])post(x,s,y+7.49,y+10.4,.436,.51,c)
         for(let s of [pivot-3.05,pivot+3.05])box(0,y+8.77,s,road*2+1.7,.755,.511,dark)
         control(pivot,y+9.304,w?10.89:9.6,w?5.11:6.19,3.73,w?dark:0x476456)
         if(near){
           for(let side of pair){
             const x=side*(road+1.08)
             post(x,pivot-1.32,y+1.44,y+9.86,.092,.091,rail)
             post(x,pivot-.69,y+1.44,y+9.86,.092,.091,rail)
             for(let j=0;j<25;j++)box(x,y+1.55+j*.337,pivot-1,.076,.068,.66,edge)
             for(let s of [a+.7,b-.7])box(x,y+1.502,s,.255,.393,.329,0xc14732)
           }
         }
       }
       barriers()
     }
     function lift(){
       const y=level,ix=road+.097
       for(let dir of pair){
         const s=pivot+dir*(radius+4.56)
         for(let side of pair){
           let x=ix*side
           post(x,s,-2,y-.811,7.29,12.15,M?.concrete||cement)
           box(x,2.64,s,7.93,1.378,13.82,dark)
           box(x,y-1.72,s,7.92,1.52,12.83,cement)
           for(let dx of [-.616,.616])for(let ds of [-3.811,3.811]){
             const u=x+dx
             post(u,s+ds,y-.96,62.25,.928,1.155,c)
             if(detail){
               post(u+side*.475,s+ds,y+.95,61.4,.095,1.38,edge)
               post(u,s+ds+.54,y+1.18,61.64,1.303,.14,dark)
             }
           }
           for(let i=0;i<6;i++){
             const Y=y+7.3*i,H=Y+7.3
             box(x,Y,s,3.36,.48,8.82,c)
             if(i===5)continue
             for(let sign of pair)beam(x+side*1.05,s+sign*3.71,Y,x+side*1.05,s-sign*3.71,H,.36,.41,c)
             if(near)for(let sign of pair){
               beam(x-1.03,s+sign*3.76,Y,x+1.03,s+sign*3.76,H,.251,.274,dark)
               beam(x+1.03,s+sign*3.73,Y,x-1.03,s+sign*3.73,H,.23,.255,dark)
             }
           }
           box(x,56.2,s,3.54,7.13,4.176,dark)
           box(x,61.31,s,3.62,.46,9.31,c)
           box(x,63.96,s,3.866,.521,9.31,edge)
           if(detail){
             for(let ds of [-2.18,2.18]){
               rod(x-1.44,61.45,s+ds,x+1.44,61.45,s+ds,2.29,dark,16)
               rod(x-1.5,61.45,s+ds,x+1.5,61.45,s+ds,2.011,c,16)
               rod(x-1.65,61.45,s+ds,x+1.65,61.45,s+ds,.681,dark,10)
             }
             for(let j=0;j<8;j++){
               const u=x+(j-3.5)*.29
               post(u,s-dir*4.54,y+9.72,61.49,.086,.085,iron)
               post(u,s+dir*4.54,y+10.21,61.49,.071,.071,dark)
             }
           }
         }
         for(let Y of [48,54.111,60.486])box(0,Y,s,ix*2+1.72,.772,1.567,c)
         for(let Y of [48,54])for(let d of pair){
           beam(0,s,Y,d*ix,s,Y+6,.451,.55,c)
           beam(0,s,Y+6,d*ix,s,Y,.482,.578,c)
         }
         if(detail){
           box(0,63.14,s,ix*2,.713,5.93,c)
           for(let j=-6;j<=6;j++)box(j*1.61,61.69,s,.247,2.415,4.187,c)
           for(let side of pair){box(side*ix,64.63,s,.413,.803,.414,iron);box(side*ix,65.147,s,.318,.255,.288,0xe74a29)}
         }
       }
       truss(a,b,()=>y+9.81,detail?12:6,ix,true)
       for(let d of pair){
         let l=d<0?a-55:b+8,r=d<0?a-8:b+55
         truss(l,r,q=>y+7.78-1.81*q*q,detail?7:4,ix,true)
       }
       if(detail)control(pivot,y+10.435,10.59,6.28,3.73,dark)
       barriers()
     }
     k.group(B.x,0,B.z,B.ry,()=>k.phases(deck,foundation,f?lift:swing,flush))
     if(detail&&k.time)k.phases(function bridgeTraffic(){traffic(k,B,near,M.auto)})
   }
   function traffic(k,B,near,mat){
     const T=k.T,r=k.rng(15236+i)
     const entries=[],paint=[0xb6babb,0x41404a,0x7b2e28,0xdce1e3,0xf5b019,0x839598,0x2b3032,0x252930,0xe3ddd7,0x52575f]
     const from=start+(f?54:61),to=end-(f?51:41),span=to-from
     const coords=[],colors=[],indexes=[]
     function face(A,B,C,D,color){
       const q=coords.length/3,v=new T.Color(color).toArray()
       for(let p of [A,B,C,D]){coords.push(...p);colors.push(...v)}
       indexes.push(q,q+1,q+2,q,q+2,q+3)
     }
     const metal=0xffffff,glass=0x334954,trim=0x1a1b20
     function ring(y,W,F,R,t){
       return [[W-t,y,-F],[W,y,-F+t],[W,y,R-t],[W-t,y,R],[t-W,y,R],[-W,y,R-t],[-W,y,-F+t],[t-W,y,-F]]
     }
     function shell(A,B,m){for(let j=0;j<8;j++){const k=(j+1)%8;face(A[j],B[j],B[k],A[k],m)}}
     const A=ring(.155,.864,2.214,2.149,.224),C=ring(.841,.929,2.165,2.146,.201),D=ring(.897,.855,1.342,1.719,.175),E=ring(1.467,.733,.646,1.149,.176),F=ring(1.529,.606,.493,.99,.124)
     if(near){
       const J=ring(.263,.906,2.255,2.214,.25),K=ring(.579,.939,2.242,2.181,.231),B=ring(.678,.939,2.221,2.16,.221)
       shell(A,J,trim);shell(J,K,metal);shell(K,B,metal);shell(B,C,metal)
       for(let z of [-2.271,2.226]){
         face([-.573,.341,z],[.573,.341,z],[.493,.525,z],[-.493,.525,z],trim)
         if(z<0)face([-.421,.56,z],[.421,.56,z],[.421,.714,z],[-.421,.714,z],trim)
       }
     }else shell(A,C,metal)
     shell(C,D,metal);shell(D,E,glass);shell(E,F,metal)
     for(let j=1;j<7;j++)face(F[0],F[j+1],F[j],F[0],metal)
     for(let d of [-1,1]){
       for(let z of [-1.354,1.362]){
         const x=d*.953,n=near?12:7
         for(let i=0;i<n;i++){
           const v=(j,R=.342,X=x)=>[X,.349+R*cos(j*PI*2/n),z+R*sin(j*PI*2/n)]
           face([x,.349,z],v(i),v(i+1),[x,.349,z],trim)
           if(near){
             face(v(i,.35,x*.81),v(i+1,.35,x*.81),v(i+1),v(i),trim)
             const X=x*1.009
             face(v(i,.238,X),v(i+1,.238,X),v(i+1,.188,X),v(i,.188,X),0x909599)
             if(i%2===0)face(v(i,.208,X),v(i+.47,.208,X),v(i+.81,.039,X),v(i,.039,X),0xacaca6)
           }
         }
         if(!near)face([x*1.01,.218,z-.149],[x*1.01,.218,z+.149],[x*1.01,.51,z+.149],[x*1.01,.51,z-.149],0x888b8a)
       }
       face([d*.863,.904,.18],[d*.863,.904,.313],[d*.749,1.464,.313],[d*.749,1.464,.18],trim)
       if(near){
         for(let s of [.052,1.034])face([d*.943,.711,s-.125],[d*.943,.711,s+.125],[d*.943,.76,s+.129],[d*.943,.76,s-.126],0x565a5f)
         face([d*.914,.885,-1.011],[d*1.078,.902,-1.09],[d*1.088,1.097,-1.016],[d*.806,1.058,-1.051],trim)
         face([d*.822,1.058,-1.06],[d*1.088,1.097,-1.015],[d*1.088,.994,-1.179],[d*.822,.971,-1.147],metal)
         face([d*.944,.304,.253],[d*.944,.304,.278],[d*.94,.839,.279],[d*.94,.839,.253],trim)
         face([d*.95,.839,-1.136],[d*.95,.839,1.212],[d*.945,.862,1.211],[d*.945,.862,-1.136],0x999d9c)
       }
       for(let m of [-1,1]){
         let z=m>0?2.207:-2.256
         face([d*.325,.582,z],[d*.703,.582,z],[d*.703,.806,z],[d*.325,.806,z],m>0?0xd32e17:0xffffd9)
       }
       let Z=d>0?2.235:-2.283
       face([-.21,.273,Z],[.21,.273,Z],[.21,.454,Z],[-.21,.454,Z],0xdeba70)
     }
     face([-.96,.056,-2.21],[.96,.056,-2.21],[.96,.056,2.193],[-.96,.056,2.193],0x313131)
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indexes);g.computeVertexNormals()
     for(let lane of f?[-3,-2,-1,1,2,3]:[-2,-1,1,2]){
       const dir=f?Math.sign(lane):w?1:-1,N=f?19:22,speed=dir*(15-abs(lane)*1.431+r()),phase=span*r()
       for(let j=0;j<N;j++){
         if(r()<.16)continue
         entries.push([(abs(lane)-.5)*3.27*Math.sign(lane),speed,phase+span*(j+r()*.48)/N,.914+r()*.197,.917+r()*.237,.961+r()*.133])
       }
     }
     const mesh=new T.InstancedMesh(g,mat,entries.length)
     mesh.position.set(B.x,0,B.z);mesh.rotation.y=B.ry;mesh.receiveShadow=true
     mesh.boundingSphere=new T.Sphere(new T.Vector3(0,11,-(to+from)*.5),span*.51+17)
     mesh.name=label+' · moving traffic'
     for(let j=0;j<entries.length;j++)mesh.setColorAt(j,new T.Color(paint[floor(paint.length*r())]))
     const v=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),m=new T.Matrix4()
     let last=-1
     function update(){
       const time=k.time.value
       if(time===last)return
       last=time
       for(let j=0;j<entries.length;j++){
         const [x,speed,phase,len,h,width]=entries[j],u=((time*speed+phase)%span+span)%span,s=from+u,d=Math.sign(speed),a=offset(s+1)-offset(s-1),dy=grade(s+1)-grade(s-1)
         const fade=min(1,min(u,span-u)/11)
         v.set(x+offset(s),grade(s)+.008,-s)
         q.setFromEuler(e.set(atan2(d*dy,hypot(2,a)),atan2(-d*a,2*d),0,'YXZ'))
         m.compose(v,q,scale.set(width*fade,h*fade,len*fade));mesh.setMatrixAt(j,m)
       }
       mesh.instanceMatrix.needsUpdate=true
     }
     update();mesh.onBeforeRender=update
     g.addEventListener('dispose',()=>mesh.dispose());k.parent.add(mesh)
   }
   R[name]={label,bins:[],lon,lat,north,w:128,depth:2*max(-start,end+8),h:f?68:38,absoluteY:true,phased:true,phaseMid:true,
     mid:0,maskRoad,maskVehicle,maskTree,maskFurniture:maskTree,grade,offset,feet,foot,start,end,walk,block,build}
 }
 function materials(k,phase,texture,raster){
   const r=k.rng(14878),T=k.T
   function make(name,N,t,paint){
     // All five surfaces draw from one seeded stream. A stripe must
     // finish before the next surface consumes its first sample.
     const map=texture(N,N,(c,n)=>{
       phase(function layer(){
         paint(c,n)
         if(!t||name==='grate'){raster(c);return}
         let y=0
         phase(function grain(){
           const height=Math.min(64,n-y)
           const a=c.getImageData(0,y,n,height)
           for(let j=0;j<a.data.length;j+=4){
             const d=r()*33-17
             for(let i=0;i<3;i++)a.data[j+i]+=d
           }
           c.putImageData(a,0,y)
           if((y+=height)<n)phase(grain)
         })
       })
     },true)
     if(t){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/t,1/t)}
     const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.85,alphaTest:name==='grate'?.36:0})
     m.name='East Harlem · '+name;return m
   }
   const concrete=make('Pavement',384,3.74,(c,n)=>{
     c.fillStyle='#b3aba0';c.fillRect(0,0,n,n)
     for(let j=0;j<2000;j++){
       c.fillStyle=j%2?'#5b574d0e':'#f4f0db13'
       c.fillRect(r()*n,r()*n,2+8*r(),2+13*r())
     }
     c.fillStyle='#655f58';c.fillRect(0,0,n,1.34);c.fillRect(0,0,1.23,n)
   })
   const road=make('Asphalt',384,5.6,(c,n)=>{
     c.fillStyle='#696765';c.fillRect(0,0,n,n)
     for(let j=0;j<1360;j++){c.fillStyle='#211c1b09';c.fillRect(n*r(),n*r(),r()*9,r()*56)}
   })
   const web=make('Floor beams',128,1.16,(c,n)=>{
     c.fillStyle='#555d5e';c.fillRect(0,0,n,n);c.fillStyle='#323835';c.fillRect(0,0,26,n);c.fillStyle='#758087';c.fillRect(2,0,9,n)
   })
   const grate=make('grate',128,1,(c,n)=>{
     c.fillStyle='#455359';c.fillRect(0,32,n,5);c.fillRect(0,111,n,4)
     for(let j=0;j<8;j++){c.fillStyle='#566360';c.fillRect(j*16,0,3.41,n);c.fillStyle='#889799';c.fillRect(j*16+3,0,1.1,n)}
   })
   const signs=make('Drawbridge',192,0,(c,n)=>{
     c.fillStyle='#2a2d2c';c.fillRect(0,0,n,n);c.fillStyle='#efebdd';c.fillRect(4,4,n-8,n-8)
     c.textAlign='center';c.fillStyle='#212625';c.font='bold 22px Arial';c.fillText('DRAW BRIDGE',n/2,38)
     c.font='bold 44px Arial';c.fillStyle='#b7392b';c.fillText('STOP',n/2,93)
     c.fillStyle='#212625';c.font='bold 25px Arial';c.fillText('ON RED',n/2,130);c.fillText('SIGNAL',n/2,164)
   })
   const auto=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.42,metalness:.21})
   auto.onBeforeCompile=sh=>{
     sh.vertexShader='varying vec2 ehSurface;\n'+sh.vertexShader.replace('#include <color_vertex>',`
       #include <color_vertex>
       ehSurface=vec2(step(.995,color.b)*step(.99,color.g),float(color.r<.05&&color.b>.08));
       if(ehSurface.x<.5)vColor.rgb=color.rgb;
     `)
     sh.fragmentShader='varying vec2 ehSurface;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float glaze=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
       vec3 env=mix(vec3(.048,.061,.053),vec3(.47,.65,.95),smoothstep(.016,.21,ray.y));
       totalEmissiveRadiance+=env*dot(ehSurface,vec2(.064+.37*glaze,.196+.59*glaze));
     `)
   }
   auto.customProgramCacheKey=()=>'eastHarlemLane'
   return {concrete,road,web,grate,signs,auto}
 }
 defs.forEach(span)
})()
