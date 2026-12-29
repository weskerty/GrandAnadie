'use strict'
;((host)=>{
// All surveyed surface meshes, curb edges, paint and character feet use
// one triangular grid. Splitting across its three sets of lines avoids
// long stripes floating between the endpoints of a sloped road.
function CityElevation(bytes){
 const src=ArrayBuffer.isView(bytes)?bytes.buffer:bytes,offset=bytes.byteOffset||0
 const [magic,X,Z,W,H,D]=new Int32Array(src,offset,6)
 if(magic!==0x31594e43||W*H*2+24!==bytes.byteLength||CityGeo.unit%D)throw Error('Invalid NYC height grid')
 const source=new Int16Array(src,offset+24,W*H),den=1/D
 // Low Library sits on its own terrace 5.21 m above College Walk. An
 // older survey pad assumed the terrace continued all the way to Butler,
 // raising both avenues and applying that height twice on the steps.
 // Restore the street and lower court to a continuous 16 m grid. The
 // district supplies the raised plinth, stairs and upper-campus return.
 const head=(x,z)=>((z-Z)/D)*W+(x-X)/D
 const campus=D===16&&source[head(-2304,-9792)]===4685&&source[head(-2304,-9712)]===4685
 const heckscher=D===16&&source[head(-1088,-5424)]===1936&&host.Landmarks?.heckscher?.relief
 const kerbs=D===16&&source[head(-592,-6384)]===1541&&host.Landmarks?.kerbs?.relief
 const pilgrim=D===16&&source[head(-672,-6224)]===2344&&source[head(-720,-6288)]===1571&&host.Landmarks?.pilgrimHill?.relief
 const bethesda=D===16&&source[head(-896,-6128)]===1730&&host.Landmarks?.bethesda?.relief
 const values=campus||heckscher||kerbs||pilgrim||bethesda?source.slice():source
 // Umpire Rock is much steeper than the 16 m DEM and the broad
 // shoulder would otherwise meet the towers half way up the slide.
 // Keep this survey cut in the shared grid for walkers and geometry.
 if(heckscher)heckscher(values,head)
 if(kerbs)kerbs(values,head)
 if(pilgrim)pilgrim(values,head)
 if(bethesda)bethesda(values,head)
 if(campus){
   const sat=t=>Math.max(0,Math.min(1,t))
   const stations=[ // chainage from Low, Broadway and Amsterdam pavement
     [-165,38.3,36.4],[-110,39.66,37.12],[-65,41.19,39.18],[-20,41.68,41.24],
     [10,41.4,42.35],[68,40.36,42.92],[105,39.55,42.69],[176,38.02,40.58],[247,37.82,38.36]]
   for(let Z0=-9984;Z0<=-9552;Z0+=D)for(let X0=-2512;X0<=-2080;X0+=D){
     const i=head(X0,Z0),u=X0+2310.3281,v=Z0+9805.0857
     const x=.99803208*u-.062705408*v,z=.062705408*u+.99803208*v,a=Math.abs(x)
     // Leave the four western support cells of the surveyed shop at
     // 2929 Broadway intact. Its door is on the downhill side of 114th.
     const preserve=sat((-x-139)/12)*sat((z-204)/20)
     const w=sat((203-a)/48)*sat((z+165)/66)*sat((247-z)/50)*(1-preserve)
     if(!w)continue
     let k=1
     while(z>stations[k][0])k++
     const p=stations[k-1],q=stations[k],n=x<0?1:2
     const avenue=p[n]+(q[n]-p[n])*(z-p[0])/(q[0]-p[0])
     const court=41.64-1.16*sat((z-83)/40)+5.14*sat((-16-z)/26)
     const side=sat((a-(avenue>court?96:61))/(avenue>court?22:50))
     const y=court+(avenue-court)*side
     values[i]+=Math.round((y*100-values[i])*w)
   }
 }
 // Metro-North's Hudson Line follows an excavated shelf below Broadway.
 // The 16 m terrain grid blends across both levels at the crossing.
 const rail=[[-2970,-18245.5],[-2940,-18251],[-2900,-18258.8],[-2860,-18267],[-2820,-18275.2],[-2780,-18283],[-2740,-18290.5],[-2720,-18293.6],[-2700,-18296.4],[-2680,-18298],[-2660,-18298.3],[-2640,-18297.5],[-2620,-18295.8],[-2600,-18293.3],[-2580,-18290],[-2560,-18285.8],[-2540,-18280.8],[-2520,-18275],[-2500,-18268.1],[-2480,-18260.4],[-2457,-18250.3]]
 function railAxis(x){
   if(x< -2970||x> -2457)return NaN
   let lo=0,hi=rail.length-1
   while(hi-lo>1){
     const i=lo+hi>>1
     if(rail[i][0]<=x)lo=i
     else hi=i
   }
   const [a,b]=rail[lo],[u,v]=rail[hi]
   return b+(v-b)*(x-a)/(u-a)
 }
 function railCut(x,z,y){
   const d=Math.max(-2970-x,x+2457,0)
   if(d>=14)return y
   const side=Math.abs(z-railAxis(Math.max(-2970,Math.min(x,-2457))))
   if(side>=20)return y
   const t=Math.max(d/14,(side-12.85)/7.15,0)
   return 1.5+(y-1.5)*t*t*(3-2*t)
 }
 // Sample the rail cutting on the same two-metre triangle grid used
 // by terrain, sidewalks and adjacent yards. A continuously curved rail
 // shoulder disagrees with interpolated mesh heights between its vertices.
 const railGrid=new Float64Array(272*49)
 for(let j=0;j<49;j++)for(let i=0;i<272;i++){
   const x=-2984+2*i,z=-18320+2*j,y=fieldHeight(x,z)
   railGrid[j*272+i]=railCut(x,z,y)-y
 }
 function railSlope(x,z,y){
   const u=(x+2984)*.5,v=(z+18320)*.5,i=Math.floor(u),j=Math.floor(v)
   const a=u-i,b=v-j,m=j*272+i,q=railGrid
   return y+(a+b<=1?q[m]*(1-a-b)+q[m+1]*a+q[m+272]*b:
                     q[m+273]*(a+b-1)+q[m+272]*(1-a)+q[m+1]*(1-b))
 }
 const detailed=(x,z)=>x>=-3008&&x<=-2416&&z>=-18352&&z<=-18192
 function fieldHeight(x,z){
   const u=(x-X)*den,v=(z-Z)*den,i=Math.floor(u),j=Math.floor(v)
   if(i<0||i>=W-1||j<0||j>=H-1)return 0
   const q=j*W+i,s=u-i,t=v-j
   if(s+t<=1)return .01*(values[q]*(1-s-t)+values[q+1]*s+values[q+W]*t)
   return .01*(values[q+W+1]*(s+t-1)+values[q+W]*(1-s)+values[q+1]*(1-t))
 }
 // The Wollman apron and the public overlook are stacked. The coarse
 // field averaged them into an incline through the north facade. Keep
 // the existing flat rink datum and restore the measured 3.8 m step,
 // carrying the upslope under the pavilion. A small grid of *deltas*
 // gives exact agreement with all three mesh clipping directions.
 const rinkRise=new Float32Array(33*21)
 const curve=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
 for(let j=1;j<20;j++)for(let i=1;i<32;i++){
   const x=-864+4*i,z=-5520+4*j,u=x+781.53465449,v=z+5419.13678342
   const a=Math.atan2(.062705408*u+.99803208*v,.99803208*u-.062705408*v)
   const r=Math.hypot(u,v)
   const weight=curve((r-38)/12)*curve((97-r)/9)*
     curve((a+2.561)/.143)*curve((-1.18-a)/.123)
   if(!weight)continue
   const target=11.16+3.491*curve((r-82.236)/4.644)
   rinkRise[j*33+i]=weight*(target-fieldHeight(x,z))
 }
 function wollman(x,z){
   const u=(x+864)*.25,v=(z+5520)*.25,i=Math.floor(u),j=Math.floor(v)
   const k=i+j*33,s=u-i,t=v-j,r=rinkRise
   return s+t<=1?r[k]*(1-s-t)+r[k+1]*s+r[k+33]*t:r[k+34]*(s+t-1)+r[k+33]*(1-s)+r[k+1]*(1-t)
 }
 // The drives over the Loch are 5–8 m above the stream. The district
 // registers its own compact samples before CityElevation is created.
 // In its absence the original grid and subdivision remain untouched.
 const woods=D===16&&host.CityNorthWoods?.relief?.(fieldHeight)
 // The Linden and Billings decks stand above two surveyed paths.
 const tryon=D===16&&host.CityFortTryon?.relief?.(fieldHeight)
 // The Cherry Hill carriage drive has a level island above a steep
 // approach to Wagner Cove. A 2 m patch stops short of the water.
 const cherry=D===16&&source[head(-1072,-6176)]===2079&&host.Landmarks?.cherryHill?.relief?.(fieldHeight)
 function height(x,z){
   const y=fieldHeight(x,z)
   if(cherry&&x> -1120&&x< -1024&&z> -6224&&z< -6128)return cherry(x,z,y)
   if(tryon&&z< -15824&&z> -16224&&x> -3600&&x< -3328)return tryon.sample(x,z,y)
   if(woods&&z< -8528&&z> -9056&&x> -1472&&x< -976)return woods.sample(x,z,y)
   if(z> -5520&&z< -5440&&x> -864&&x< -736)return y+wollman(x,z)
   return z< -18224&&z> -18320&&x>=-2984&&x<=-2442?railSlope(x,z,y):y
 }
 const dist=(axis,p)=>axis===0?p[0]:axis===1?p[1]:p[0]+p[1]
 const eps=.000001
 function partition(poly,axis,submit,step=D){
  if(poly.length<3)return
  if(axis===3){
    if(step===D&&cherry&&poly[0][0]>=-1136&&poly[0][0]<=-1008&&poly[0][1]>=-6240&&poly[0][1]<=-6112)return partition(poly,0,submit,2)
    if(step===D&&detailed(poly[0][0],poly[0][1]))return partition(poly,0,submit,2)
    if(step===D&&tryon&&poly[0][1]< -15808&&poly[0][1]> -16240&&
       tryon.over(poly[0][0],poly[0][1],D))return partition(poly,0,submit,4)
    if(step===D&&woods&&poly[0][1]< -8512&&poly[0][1]> -9072&&
       woods.over(poly[0][0],poly[0][1],D,poly))return partition(poly,0,submit,2)
    if(step===D&&poly[0][0]>=-880&&poly[0][0]<=-720&&poly[0][1]>=-5536&&poly[0][1]<=-5424)return partition(poly,0,submit,4)
    return submit(poly)
  }
  let lo=Infinity,hi=-Infinity
  for(let p of poly){
   const s=dist(axis,p)
   if(s<lo)lo=s
   if(s>hi)hi=s
  }
  for(let div=(Math.floor((lo+eps)/step)+1)*step;div<hi-eps;div+=step){
   const L=[],R=[]
   let a=poly.at(-1),u=dist(axis,a)-div
   for(let b of poly){
    const v=dist(axis,b)-div
    if(u< -eps&&v>eps||u>eps&&v< -eps){
      const t=u/(u-v),pt=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
      L.push(pt);R.push(pt)
    }
    if(v<=eps)L.push(b)
    if(v>=-eps)R.push(b)
    a=b;u=v
   }
   partition(L,axis+1,submit,step)
   if(R.length<3)return
   poly=R
  }
  partition(poly,axis+1,submit,step)
 }
 // Streaming path for the ordinary ground mesh only. A convex triangle
 // clipped to three pairs of grid planes has at most nine corners. Stream
 // its XY pairs through recycled pages, while retaining the owning polygon
 // interface for custom cuts, shorelines, roofs and fine-grained patches.
 const pages=Array.from({length:10},()=>new Float64Array(32))
 const coordinate=(a,i,j)=>j===2?a[i]+a[i+1]:a[i+j]
 function sweep(src,n,j,draw){
   if(n<6)return
   if(j===3)return draw(src,n)
   let lo=Infinity,hi=-Infinity
   for(let i=0;i<n;i+=2){
     const v=coordinate(src,i,j)
     if(lo>v)lo=v
     if(hi<v)hi=v
   }
   let div=(Math.floor((lo+eps)/D)+1)*D
   const page=3*j,L=pages[page]
   for(;div<hi-eps;div+=D){
     const R=pages[src===pages[page+1]?page+2:page+1]
     let l=0,r=0,a=n-2,u=coordinate(src,a,j)-div
     for(let b=0;b<n;b+=2){
       const v=coordinate(src,b,j)-div
       if(u< -eps&&v>eps||u>eps&&v< -eps){
         const t=u/(u-v)
         L[l++]=R[r++]=src[a]+t*(src[b]-src[a])
         L[l++]=R[r++]=src[a+1]+t*(src[b+1]-src[a+1])
       }
       if(v<=eps){L[l++]=src[b];L[l++]=src[b+1]}
       if(v>=-eps){R[r++]=src[b];R[r++]=src[b+1]}
       a=b;u=v
     }
     sweep(L,l,j+1,draw)
     if(r<6)return
     src=R;n=r
   }
   sweep(src,n,j+1,draw)
 }
 function triangles(x,z){
   const unit=CityGeo.unit
   if(cherry&&x<= -1008&&x+unit>=-1136&&z<= -6112&&z+unit>=-6240||
      x<= -2416&&x+unit>=-3008&&z<= -18192&&z+unit>=-18352||
      tryon&&z<= -15808&&z+unit>=-16240||woods&&z<= -8512&&z+unit>=-9072||
      x<= -720&&x+unit>=-880&&z<= -5424&&z+unit>=-5536)return
   return (p,i,draw)=>{
     const tri=pages[9]
     for(let k=0;k<i.length;){
       for(let j=0;j<6;j+=2){
         const at=i[k++]*2
         tri[j]=x+p[at]*.01;tri[j+1]=z+p[at+1]*.01
       }
       sweep(tri,6,0,draw)
     }
   }
 }
 function line(a,b,submit){
   let cuts=[]
   const step=cherry&&Math.min(a[1],b[1])< -6128&&Math.max(a[1],b[1])> -6224&&
     Math.min(a[0],b[0])< -1024&&Math.max(a[0],b[0])> -1120?2:tryon&&Math.min(a[1],b[1])< -15824&&Math.max(a[1],b[1])> -16224&&
     tryon.line(a,b)?4:woods&&Math.min(a[1],b[1])< -8528&&Math.max(a[1],b[1])> -9056&&
     woods.line(a,b)?2:Math.min(a[0],b[0])< -2420&&Math.max(a[0],b[0])> -3008&&Math.min(a[1],b[1])< -18192&&Math.max(a[1],b[1])> -18352?2:
     Math.min(a[0],b[0])< -736&&Math.max(a[0],b[0])> -864&&Math.min(a[1],b[1])< -5440&&Math.max(a[1],b[1])> -5520?4:D
   for(let axis=0;axis<3;axis++){
    const u=dist(axis,a),v=dist(axis,b),lo=Math.min(u,v),hi=Math.max(u,v)
    for(let s=(Math.floor((lo+eps)/step)+1)*step;s<hi-eps;s+=step)cuts.push((s-u)/(v-u))
   }
   if(!cuts.length)return submit(a,b)
   cuts.sort((m,n)=>m-n)
   let prev=a,last=0
   for(let t of cuts)if(t-last>eps){
    const p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
    submit(prev,p)
    prev=p;last=t
   }
   submit(prev,b)
 }
 function flat(x,z){
   if(cherry&&x<= -1024&&x+CityGeo.unit>=-1120&&z<= -6128&&z+CityGeo.unit>=-6224)return false
   if(tryon&&tryon.over(x,z,CityGeo.unit))return false
   if(woods&&woods.over(x,z,CityGeo.unit))return false
   if(x<= -2443&&x+CityGeo.unit>=-2984&&z<= -18224&&z+CityGeo.unit>=-18319)return false
   if(x<= -736&&x+CityGeo.unit>=-864&&z<= -5440&&z+CityGeo.unit>=-5520)return false
   const d=CityGeo.unit*den,q=(z-Z)*den*W+(x-X)*den
   if(q<0||q>values.length-1-d*W-d)return false
   for(let a=0;a<=d;a++)for(let b=0;b<=d;b++)if(values[q+a*W+b]!==values[q])return false
   return true
 }
 return Object.assign(height,{grid:D,railAxis,woods,field:{X,Z,W,H,D,values},polygon:(p,fn)=>partition(p,0,fn),triangles,line,flat})
}
if(typeof module==='object'&&module.exports)module.exports=CityElevation
else host.CityElevation=CityElevation
})(globalThis)
