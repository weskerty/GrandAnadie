// WGS84 to metres on a tangent plane in lower Manhattan. The local street grid
// around Greene is straightened slightly to meet the hand-built historic blocks.
;((global)=>{
 const radians=Math.PI/180,theta=Math.atan2(.5387,.8425),sin=Math.sin(theta),cos=Math.cos(theta)
 const lat=40.72254,lon=-74.00114,rho=111051.5,k=84522.1
 const x0=[-236,-156.4,-76,.5,76.5,157.3,237],x1=[-236,-150,-75,0,75,160,237]
 const z0=[-459,-313.3,-153.3,10.3,134,256],z1=[-459,-315,-154,10,135,256]
 function map(q,a,b){
  if(q<=a[0]||q>=a.at(-1))return q
  for(let i=1;i<a.length;i++)if(q<a[i])return b[i-1]+(q-a[i-1])*(b[i]-b[i-1])/(a[i]-a[i-1])
  return q
 }
 const fade=q=>Math.max(0,Math.min(1,q))
 function project(lng,lt){
  let dl=(lng-lon)*radians,t=(lt-lat)*radians
  let e=(lng-lon)*k*(1-.8565*t-.5*t*t)
  let n=(lt-lat)*rho*(1+.00498*t)+dl*e*.3262
  let x=e*cos-n*sin+21.2,z=-e*sin-n*cos
  if(Math.abs(x)>238||z< -459||z>256)return [x,z]
  return [x+(map(x,x0,x1)-x)*fade(Math.min(256-z,z+459)/115),z+(map(z,z0,z1)-z)*fade((234-Math.abs(x))/60)]
 }
 function inverse(x,z){
  let lng=lon,lt=lat
  for(let i=0;i<5;i++){
   const [u,v]=project(lng,lt),dx=x-u,dz=z-v
   lng+=(dx*cos-dz*sin)/k;lt+=(-dx*sin-dz*cos)/rho
  }
  return [lng,lt]
 }
 function contains(p,x,z){
  let c=false
  for(let j=p.length-1,i=0;i<p.length;j=i++){
   let a=p[j],b=p[i]
   if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))c=!c
  }
  return c
 }
 const zone=(x,z,m=0)=>x>=-162.2-m&&x<=172.2+m&&z>=-324-m&&z<=144+m
 function closest(a,b,x,z){
  let dx=b[0]-a[0],dz=b[1]-a[1],t=fade(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))
  let X=a[0]+dx*t,Z=a[1]+dz*t
  return [X,Z,(x-X)**2+(z-Z)**2]
 }
 function bbox(p){
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity
  for(const [x,z] of p){if(x<minX)minX=x;if(z<minZ)minZ=z;if(x>maxX)maxX=x;if(z>maxZ)maxZ=z}
  return [minX,minZ,maxX,maxZ]
 }
 const rotate=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a),-x*Math.sin(a)+z*Math.cos(a)]
 function bounds(points,north=29){
  const ry=theta-north*radians,[u,v,U,V]=bbox(points.map(p=>rotate(p[0],p[1],-ry))),[x,z]=rotate((u+U)*.5,(v+V)*.5,ry)
  return {x,z,ry,w:U-u,depth:V-v}
 }
 // The continuous ocean and distant land sheet sit below the tiled
 // street. Both must leave the same opening as the survey at Canal.
 const stationOpening=world=>`{
   vec2 delta=(${world})-vec2(364.841521,400.615221);
   vec2 q=mat2(-.01854986,.9998279,-.9998279,-.01854986)*delta;
   if(abs(q.x)<2.78&&q.y> -7.76&&q.y< -1.24)discard;
   // The grade is 6.4 m above sea level. The Centre Street platform
   // and both tracks at -1.49 m cross the otherwise continuous sheets.
   // Keep the surface street overhead. Only the fallback layers use this.
   if(abs(q.x-18.)<72.36&&abs(q.y-4.88)<8.58)discard;
   vec2 h=mat2(.99542,-.095598,.095598,.99542)*((${world})-vec2(-52.757815,1497.17313));
   if(abs(h.x)<58.&&abs(h.y)<33.)discard;
   vec2 stationTile=mat2(.99986972,-.01614161,.01614161,.99986972)*((${world})-vec2(187.56118,1482.19809));
   if(max(abs(stationTile.x),abs(stationTile.y))<19.76)discard;
   ${global.RiversideOpening?.(world)||''}
   ${global.VillageWestOpening?.(world)||''}
   ${global.ChristopherOpening?.(world)||''}
   ${global.RadioCityOpening?.(world)||''}
   ${global.MoMAOpening?.(world)||''}
   ${global.BergdorfOpening?.(world)||''}
   ${global.IsseyOpening?.(world)||''}
   ${global.StudioMuseumOpening?.(world)||''}
   ${global.FortWashingtonOpening?.(world)||''}
   ${global.AmnhOceanOpening?.(world)||''}
   ${global.MunicipalOpening?.(world)||''}
   ${global.AtlasOpening?.(world)||''}
   ${global.AstorOpening?.(world)||''}
   ${global.GrandCentralOpening?.(world)||''}
   ${global.AppleFifthOpening?.(world)||''}
   ${global.SohoRoomsOpening?.(world)||''}
   ${global.ParamountClub?.opening?.(world)||''}
   ${global.VanderbiltOpening?.(world)||''}
   ${global.StrandOpening?.(world)||''}
   ${global.PlayersOpening?.(world)||''}
 }`
 // Street numbers before an avenue name are house numbers. They are
 // distinct from ordinals such as 5th Avenue or West 14th Street.
 const streetLabel=value=>String(value||'').replace(/\s+/g,' ').replace(/^([\d-]+)(?:st|nd|rd|th) (?=Avenue (?:[A-D]\b|Of\b))/i,'$1 ').replace(/\bAvenue Of (The )?(?=Americas)/gi,(_,t)=>'Avenue of '+(t?'the ':''))
 const geo={streetLabel,stationOpening,project,inverse,zone,closest,contains,bbox,rotate,bounds,theta,radians,unit:160}
 if(typeof module==='object'&&module.exports)module.exports=geo
 else global.CityGeo=geo
})(globalThis)
