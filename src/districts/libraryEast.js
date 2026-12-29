// East 42nd Street. Local coordinates in metres use Grand Central's grid.
// The three blocks stream separately. See research/libraryEast.md.
;(()=>{
const {cos,sin,PI,hypot,sqrt,atan2,min,max,round,abs}=Math,Q=PI/2,TW=PI*2,S=[-1,1]
const X=-83.56285855,Z=-3912.32478862,A=.06274657314
const point=(x,z)=>[X+cos(A)*x+sin(A)*z,Z-sin(A)*x+cos(A)*z]
const spot=(x,z)=>CityGeo.rotate(x-X,z-Z,-A)
const registry=window.Landmarks||={}
const sets=[
 ['libraryEast','Pershing Square',196,['1036151','1083181','1036152']],
 ['graybar','Grand Central · Lexington Avenue',120,['1035383','1035384','1035385']],
 ['socony','Third Avenue · East 42nd Street',175,['1036153','1036161','1036157','1036160','1036162']]
]
const hx=79.15,z0=90.94,z1=150.65,level=17.16
const clip=n=>max(0,min(1,n))
const clear=(x,z)=>{
 const u=abs(x-hx)
 if(z<z0-.44||z>z1+.42||x<60.47||x>91.915)return false
 if(x<66.95||x>91.32)return z>z0&&z<z1
 const d=min(z-z0,z1-z)
 if(d<1.32)return u>1.709
 if(d<3.86&&z>147&&u>2.32)return true
 if(u>11.085)return true
 if(d<4.3)return false
 for(const s of S)for(const t of [101,111,121,131,141]){
   if(hypot(x-hx-s*7.64,z-t)<1.898)return true
 }
 return false
}
function step(z){
 return level-1.493*clip((z-147.47)/3.16)-.142*clip((91.01-z)/1.13)
}
for(const [name,label,h,bins] of sets){
 const p=registry[name]={label,bins,h,north:29,combine:true,absoluteY:true,phased:true,phaseMid:true,
   build(k,b,lod=0){make(k,name,bins,lod)}
 }
 if(name==='graybar'){
   p.prepareView=(group,eye)=>window.ChryslerStreet?.prepare(group,eye)
   p.init=(k,b)=>{
     const [u,v]=spot(b.x,b.z)
     if(window.ChryslerStreet)return window.ChryslerStreet.init(p,k,b,u,v)
     p.block=(x,z)=>{
       x+=u;z+=v
       if(z<59.8||z>63.21)return false
       if(x>78.54&&x<84.11&&z<61.92)return true
       return abs(z-62.878)<.316&&[90.44,103.755,117.07].some(q=>abs(x-q)<.315)
     }
   }
 }
 if(name==='socony'){
   p.init=(k,b)=>{
      const [u,v]=spot(b.x,b.z)
      p.block=(a,b)=>{
         const x=a+u,z=b+v
         if(z<57.006||z>61.016||x<218.892||x>265.908)return false
         if(x<235.352||x>250.217)return z<60.941
         return z<.248+(x<239.873?57.979+(x-234.967)*.337:59.632-(x-239.873)*.137)
      }
   }
 }
 if(name==='libraryEast'){
   p.ignoreBins=['1083181']
   p.init=(k,b)=>{
     const [u,v]=spot(b.x,b.z)
     p.block=(x,z)=>clear(x+u,z+v)
     p.walk=(x,z)=>{
       x+=u;z+=v
       if(z<89.87||z>150.68||abs(x-hx)>(z<z0+1.1||z>147.18?2.35:11.7))return null
       return step(z)
     }
   }
 }
}
// [roof elevation above local datum, flattened XZ perimeter] from CityGML.
// Remove micro-parapets and merge minor tiers at high elevations.
const tiers={
 1035383:[[22.3,62.4,-2.7,62.5,60,145,59.8,144.9,-2.9,76,-2.7],
   [27,76.1,23,76,-2.7,62.4,-2.7,62.5,60,145,59.8,144.9,-2.9,130.1,-2.9,130.1,22.7,123.3,22.8,123.3,8.4,83.2,8.4,83.3,23],
   [30.1,76.1,23,76,-2.7,62.4,-2.7,62.5,60,75.6,60,75.6,36.6,83.3,36.6,83.4,38.9,100.3,38.9,100.3,44.6,105.6,44.7,105.6,38.8,122.9,38.8,122.9,36.4,130.6,36.4,130.6,59.8,145,59.8,144.9,-2.9,130.1,-2.9,130.1,22.7,123.3,22.8,123.3,8.4,83.2,8.4,83.3,23],
   [89.8,76.1,23,76,-2.7,62.4,-2.7,62.5,60,75.6,60,75.6,36.6,83.3,36.6,83.4,38.9,122.9,38.8,122.9,36.4,130.6,36.4,130.6,59.8,145,59.8,144.9,-2.9,130.1,-2.9,130.1,22.7,123.3,22.8,123.3,8.4,83.2,8.4,83.3,23],
   [92.9,134,22.7,118.2,22.8,118.1,11.7,87.7,11.8,87.7,30.5,84.4,30.5,84.4,34,87.7,34,87.7,35.3,118.2,35.2,118.2,31.2,133.2,31.1,133.2,55.8,142.6,55.7,142.5,22.8,139.1,22.8,139.1,21.2,142.4,21.2,142.4,1.2,132.7,1.2,132.7,21.1,134,21.1],
   [92.9,64.1,1,64.1,13.6,72.6,13.6,72.7,11,74.9,11,74.9,4.9,72.7,4.9,72.7,2.5,70.4,2.5,70.4,1],
   [99.7,87.7,16.6,87.7,31.3,118.2,31.2,118.2,16.5]],
 1035384:[[10.06,141.43,-17.12,104.01,-17.03,84.83,-16.98,84.86,-2.78,100.83,-2.81,140.79,-2.91,144.86,-2.92,144.83,-17.13]],
 1035385:[[11.8,62.2,-92.4,62.4,-16.9,144.8,-17.1,144.7,-92.7,134.8,-92.6],
   [54.3,79.5,-85.3,62.2,-85.3,62.4,-16.9,79.6,-17,79.6,-41.7,92.6,-41.8,96.4,-41.7,96.4,-17,144.8,-17.1,144.8,-36.6,123.7,-36.6,123.6,-56.7,123.6,-65.9,144.7,-66,144.7,-85.5,96.3,-85.4,96.3,-60.8,79.5,-60.7],
   [62.3,79.5,-85.3,62.2,-85.3,62.4,-16.9,79.6,-17,79.6,-41.7,96.4,-41.7,96.4,-17,137.2,-17.1,137.2,-20.3,144.8,-20.3,144.8,-32.9,137.2,-32.9,137.2,-36.6,123.7,-36.6,123.6,-56.7,123.6,-65.9,137.1,-66,137.1,-69.3,144.7,-69.3,144.7,-81.9,137.1,-81.9,137,-85.5,96.3,-85.4,96.3,-60.8,79.5,-60.7],
   [67.2,79.5,-85.3,62.2,-85.3,62.4,-16.9,79.6,-17,79.6,-41.7,92.6,-41.8,96.4,-41.7,96.4,-17,137.2,-17.1,137.2,-36.6,123.7,-36.6,123.6,-56.7,123.6,-65.9,137.1,-66,137,-85.5,96.3,-85.4,96.3,-60.8,79.5,-60.7],
   [69,79.5,-85.3,62.2,-85.3,62.4,-16.9,79.6,-17,79.6,-41.7,92.6,-41.8,96.4,-41.7,96.4,-17,137.2,-17.1,137.2,-36.6,118.3,-36.6,118.2,-42,118.2,-45.4,123.7,-45.4,123.6,-65.9,137.1,-66,137,-85.5,96.3,-85.4,96.3,-60.8,79.5,-60.7],
   [72.3,79.5,-85.3,62.2,-85.3,62.4,-16.9,79.6,-17,79.6,-41.7,92.6,-41.8,96.4,-41.7,96.4,-17,137.2,-17.1,137.2,-36.6,118.3,-36.6,118.2,-45.4,123.7,-45.4,123.6,-56.7,118.2,-56.7,118.3,-65.9,137.1,-66,137,-85.5,96.3,-85.4,96.3,-60.8,79.5,-60.7],
   [83.3,79.5,-85.3,62.2,-85.3,62.4,-16.9,79.6,-17,79.6,-41.7,92.6,-41.8,96.4,-41.7,96.4,-17,137.2,-17.1,137.2,-36.6,118.3,-36.6,118.2,-56.7,118.3,-65.9,137.1,-66,137,-85.5,96.3,-85.4,96.3,-60.8,79.5,-60.7],
   [104.9,79.5,-85.3,62.2,-85.3,62.4,-16.9,79.6,-17,79.6,-41.7,92.6,-41.8,96.4,-41.7,96.4,-17,132.5,-17.1,132.4,-36.6,118.3,-36.6,118.2,-56.7,118.3,-65.9,132.3,-65.9,132.3,-85.5,96.3,-85.4,96.3,-60.8,79.5,-60.7],
   [108.2,96.3,-60.8,92.6,-60.7,92.6,-41.7,96.4,-41.7,96.4,-17,124.1,-17.1,124.1,-20.6,132.5,-20.6,132.5,-33.1,123.7,-33.1,123.7,-36.6,118.3,-36.6,118.2,-42,118.3,-65.9,123.6,-65.9,123.6,-69.6,132.3,-69.6,132.3,-81.7,124,-81.6,124,-85.5,96.3,-85.4],
   [108.2,69.4,-36.5,69.4,-23.1,77.8,-23.1,77.8,-36.5],
   [108.2,79.5,-60.7,69.4,-60.6,69.4,-52.1,79.5,-52.1],
   [112.7,96.3,-60.8,92.6,-60.7,92.6,-41.7,96.4,-41.7,96.4,-22.8,102.4,-22.8,102.5,-17,117.6,-17.1,117.6,-21.2,119.6,-23.3,127.7,-23.3,127.7,-30.3,112.7,-30.2,112.7,-36.6,118.3,-36.6,118.3,-65.9,110.3,-65.9,110.3,-66.8,101.2,-66.8,101.2,-63.2,96.3,-63.2],
   [112.7,104.4,-70.6,113,-70.6,113,-72.3,115.5,-72.3,115.5,-79.1,104.4,-79.1],
   [119.5,96.3,-60.8,92.6,-60.7,92.6,-41.7,101.2,-41.7,101.2,-35.7,110.3,-35.7,110.3,-48.1,112.5,-48.1,112.5,-54.5,110.3,-54.5,110.3,-66.8,101.2,-66.8,101.2,-60.8],
   [119.5,113.5,-56.7,113.6,-45.9,116.5,-46,116.5,-56.7]],
 1036151:[[29.3,22,90.9,21.9,150.6,60.4,150.6,60.5,90.9,42.2,90.9],
   [88.2,21.9,111.9,40,111.9,40,130,21.9,130,21.9,150.6,60.4,150.6,60.5,90.9,22,90.9],
   [89.7,21.9,111.9,40,111.9,40,130,21.9,130,21.9,146,49.5,146,52,141.7,55.5,141.7,55.5,135.8,58.2,135.8,58.1,133.1,60.5,133.1,60.5,90.9,22,90.9],
   [96.6,41.4,131.9,21.9,131.9,21.9,146,49.5,146,52,141.7,55.5,141.7,55.5,135.8,58.2,135.8,58.1,133.1,60.5,133.1,60.5,108.3,58.2,108.2,58.2,92.5,23.4,92.5,23.4,109.8,41.5,109.8],
   [104.6,60.5,108.3,51.4,108.2,51.4,110.2,48.7,110.1,48.7,131.4,51.2,131.4,51.2,133.1,60.5,133.1],
   [111,60.5,108.3,51.4,108.2,51.4,110.2,48.7,110.1,48.7,131.4,51.2,131.4,51.2,133.1,60.5,133.1]],
 1036152:[[22.3,144.9,150.7,145,91,107.6,91,107.6,106.2,117.8,106.3,117.8,129.5,107.6,129.5,107.6,115.3,96.5,115.2,96.5,118.2,91.9,118.2,91.9,150.7,98.7,150.7],
   [47.8,140,106.6,145,106.6,145,91,107.6,91,107.6,106.2,117.8,106.3,117.8,129.5,91.9,129.5,91.9,150.7,144.9,150.7,144.9,135.1,139.9,135.1],
   [55.1,132.5,147.6,132.5,150.7,144.9,150.7,144.9,135.1,139.9,135.1,140,106.6,145,106.6,145,91,107.6,91,107.6,106.2,117.8,106.3,117.8,129.5,91.9,129.5,91.9,145.1,98.7,145.2,98.7,147.6,107.7,147.6,107.7,150.7,121.2,150.7,121.2,147.6],
   [61.7,116.4,147.6,141.3,147.6,141.3,138.2,140,138.3,140,103.2,141.7,103.2,141.7,94,110.4,94,110.4,106.2,117.8,106.3,117.8,129.5,91.9,129.5,91.9,145.1,98.7,145.2,98.7,147.6],
   [67.3,116.4,147.6,133.7,147.6,133.7,146.1,139.9,146.1,140,95.7,112.1,95.7,112.1,106.2,117.8,106.3,117.8,129.5,91.9,129.5,91.9,143.8,98.7,143.8,98.7,145.2,112.2,145.2,112.2,146.1,116.4,146.1],
   [83.5,116,99.3,115.9,106.3,117.8,106.3,117.8,129.5,91.9,129.5,91.9,139.9,99.4,139.9,99.5,142.2,136.4,142.2,136.4,135.7,139.9,135.7,140,105.7,136.4,105.7,136.4,99.3,134.4,99.2,134.4,95.7,117.9,95.7,117.8,99.3],
   [94.5,117.8,129.5,99.4,129.5,99.4,140.4,117.8,140.4,117.8,140.2,134.3,140.2,134.3,135.7,136.4,135.7,136.4,129.9,136.9,129.9,136.9,111.5,136.4,111.5,136.4,105.7,134.4,105.7,134.4,101.1,117.8,101.1,117.8,105.7],
   [96.9,117.8,129.5,99.4,129.5,99.4,138.8,117.8,138.9,117.8,140.2,134.3,140.2,134.3,135.7,136.4,135.7,136.4,129.9,136.9,129.9,136.9,111.5,136.4,111.5,136.4,105.7,134.4,105.7,134.4,101.1,117.8,101.1,117.8,105.7],
   [100.3,117.8,140.2,134.3,140.2,134.3,129.9,136.9,129.9,136.9,111.5,134.3,111.5,134.4,101.1,117.8,101.1,117.8,105.7],
   [176,117.8,140.2,134.3,140.2,134.4,101.1,117.8,101.1,117.8,105.7],
   [179.1,117.8,101.1,117.8,140.2,134.4,140.2,134.4,101.1],
   [187.6,118.9,102.3,118.9,138.7,133,138.7,133,102.3],
   [189.2,120,103.5,120,137.6,131.9,137.6,131.9,103.5],
   [196,122.2,105.8,122.2,114.4,129.5,114.4,129.5,105.8]],
 1036153:[[17.4,168.5,90.9,168.4,150.4,296,150.5,296.1,91,283,91],
   [35.3,173.4,95.7,173.3,145.3,193.6,145.4,193.6,144.2,264.7,144.2,264.7,145.4,284.7,145.4,284.8,95.7,264.8,95.7,264.8,106.9,199,106.9,199,107.4,193.5,107.4,193.5,95.7],
   [53.6,173.4,95.7,173.3,145.3,193.6,145.4,193.6,137.6,199,137.6,199,138.5,259.3,138.5,259.3,137.6,264.7,137.6,264.7,145.4,284.7,145.4,284.8,95.7,264.8,95.7,264.8,106.9,199,106.9,199,107.4,193.5,107.4,193.5,95.7],
   [57,199,107.4,179.5,107.4,179.5,137.6,199,137.6,199,138.5,259.3,138.5,259.3,137.6,278.7,137.7,278.7,106.9,199,106.9],
   [171.4,199,106.9,199,138.5,259.3,138.5,259.4,106.9],
   [174.5,216.2,112.6,216.2,131.4,225.2,131.4,225.2,129,226.7,129,226.7,130.7,232.4,130.7,232.4,129.1,233.7,129.1,233.7,126,237.4,126,237.4,119.4,233.7,119.4,233.7,112.6]],
 1036157:[[10.23,218.94,60,222.42,60.01,235.18,60.01,235.18,57.93,235.19,44.33,235.2,32.17,223.57,32.16,221.4,42.21]],
 1036160:[[21.35,265.8,46.37,265.8,46.11,259.43,46.11,259.45,29.45,251.41,29.44,235.21,29.43,235.2,32.17,235.19,44.33,235.18,57.93,242.91,57.33,242.05,60.11,250.35,58.26,250.35,60.02,252.95,60.02,265.79,60.03]],
 1036161:[[10.8,296.2,60,296.2,-0.6,230.2,-0.7,230.2,7.5,223.6,32.2,235.2,32.2,235.2,29.4,259.5,29.5,259.4,46.1,265.8,46.1,265.8,60,295,60],
   [15.7,235.2,23.5,235.2,29.4,259.5,29.5,259.4,46.1,265.8,46.1,265.8,60,296.2,60,296.2,-0.6,234.7,-0.7,234.7,23.5],
   [26.2,234.7,23.5,259.4,23.5,259.4,46.1,265.8,46.1,265.8,60,296.2,60,296.2,-0.6,234.7,-0.7],
   [40,234.7,23.5,259.4,23.5,259.4,46.1,265.8,46.1,265.8,60,296.2,60,296.2,-0.6,265.1,-0.7,265.1,4.4,234.7,4.3],
   [52.3,234.7,23.5,259.4,23.5,259.4,46.1,265.8,46.1,265.8,52.3,290.7,52.3,290.8,6.8,265.5,6.8,265.5,13.1,259.5,13.1,259.5,9.6,234.7,9.6],
   [119.9,265.5,13.1,259.5,13.1,259.4,46.1,265.8,46.1,265.8,52.3,290.7,52.3,290.8,6.8,265.5,6.8],
   [130.6,265.5,13.1,259.5,13.1,259.4,46.1,265.8,46.1,265.8,52.3,290.7,52.3,290.8,6.8,265.5,6.8],
   [132.9,280.7,27.2,271.4,27.1,271.4,34.9,280.7,34.9]],
 1036162:[[27.2,173.8,-78.2,171.4,-75.6,171.4,-66.7,168.4,-66.7,168.4,-32.3,171.4,-32.3,171.4,-23,173.8,-20.8,210.6,-20.8,210.6,-29.1,215.2,-34.1,215.2,-78.2,197.5,-78.2],
   [31.7,175.2,-66.7,171.4,-66.7,171.4,-32.3,175.1,-32.3,175.2,-26.9,177.1,-24.7,182.8,-24.7,182.9,-20.8,210.6,-20.8,210.6,-29.1,215.2,-34.1,215.2,-74.7,177,-74.7,175.2,-72.6],
   [36,205.4,-74.7,187.9,-74.7,185,-71.7,180.1,-71.7,178.3,-69.5,178.3,-66.7,175.2,-66.7,175.2,-61.8,174.5,-61.1,174.5,-37.8,175.2,-37.1,175.1,-32.3,177.9,-32.3,177.9,-30.3,180.1,-27.9,182.9,-27.9,182.8,-24.7,187.1,-24.7,188,-23.8,204.7,-23.8,210.6,-29.1,215.2,-34.1,215.2,-71.7,208.3,-71.7],
   [126.9,205.4,-74.7,187.9,-74.7,174.5,-61.1,174.5,-37.8,188,-23.8,204.7,-23.8,210.6,-29.1,215.2,-34.1,215.2,-64.7],
   [134.2,188.1,-65.9,183.2,-60.7,183.2,-38.1,188.1,-33,205,-33,209.8,-38.3,209.8,-60.7,204.9,-65.9]],
 1083181:[[38.4,60.5,90.9,60.4,150.7,91.9,150.7,91.9,129.4,74,129.4,74,112.4,91.9,112.4,91.9,90.9,90,90.9],
   [42.1,60.5,143.9,91.9,143.9,91.9,129.4,74,129.4,74,113.9,74,112.4,91.9,112.4,91.9,90.9,60.5,90.9],
   [69.3,72.9,129.4,74,129.4,74,112.4,91.9,112.4,91.9,90.9,60.5,90.9,60.5,141.8,72.8,141.8],
   [73.5,89.9,110.2,90,90.9,60.5,90.9,60.5,141.8,72.8,141.8,72.9,111.5,85.3,111.5,85.3,110.2],
   [79.7,66.1,104,60.5,104,60.5,138,66.4,137.9,66.4,130.7,68.1,130.7,68.1,124.3,66.1,124.3]]
}
// Per elevation, align window courses to the surveyed roof plates. Channel
// R selects a construction family, G the glass width and B pane depth.
function elevation(k){
 const T=k.T,m=new T.MeshStandardMaterial({vertexColors:true,roughness:.68})
 m.defines={USE_UV:''}
 m.customProgramCacheKey=()=>k.eco?'E42 court':'E42 court reflect'
 m.onBeforeCompile=s=>{
   const intro='varying vec3 courtP,courtN;\n'
   s.vertexShader=intro+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     courtP=(modelMatrix*vec4(position,1.)).xyz;
     courtN=mat3(modelMatrix)*normal;
   `)
   s.fragmentShader=intro+`
     float lot(vec2 st){
       vec3 q=fract(vec3(st.xyx)*.13477);
       q+=dot(q.yzx,q+23.614);
       return fract((q.y+q.z)*q.x);
     }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     float type=vColor.r;
     bool modern=type>3.5;
     bool steel=type>4.5&&type<5.5;
     bool old=type<1.5;
     vec2 cell=floor(vUv),xy=fract(vUv)-.5,offset=abs(xy);
     vec2 pix=clamp(fwidth(vUv),.0006,.34);
     float style=lot(cell+floor(courtP.zx/130.)*12.);
     float bayHalf=vColor.g,high=modern?(steel?.266:.468):.322;
     vec2 reveal=vec2(bayHalf,high)-offset;
     vec2 mask=smoothstep(-.6*pix,.6*pix,reveal);
     float edge=min(reveal.x,reveal.y);
     float frame=1.-.56*smoothstep(.012,.048,abs(edge));
     float pane=mask.x*mask.y;
     vec3 wall=type<.5?vec3(.476,.254,.147):type<1.5?vec3(.542,.418,.291):
       type<2.5?vec3(.551,.42,.31):type<3.5?vec3(.513,.426,.321):
       type<4.5?vec3(.116,.153,.162):steel?vec3(.553,.583,.592):
       type<6.5?vec3(.092,.108,.127):vec3(.3,.294,.249);
     if(!modern){
       vec2 block=vUv*vec2(4.,14.);block.x+=.5*mod(floor(block.y),2.);
       float joint=min(fract(block.x),fract(block.y));
       wall*=.91+.135*lot(floor(block))-.136*(1.-smoothstep(0.,.075,joint))*(1.-smoothstep(.007,.057,pix.x));
       wall*=.65+.35*smoothstep(.0,.049,abs(edge));
       wall*=.84+.16*smoothstep(.03,.11,.5-offset.x);
       wall+=vec3(.134,.118,.093)*(1.-smoothstep(.007,.038,abs(xy.y+high+.028)))*step(offset.x,bayHalf+.054);
       if(type>1.5){
         float strip=smoothstep(bayHalf-.025,bayHalf+.012,offset.x);
         wall*=mix(.48,1.,strip);
         wall*=.94+.116*cos(88.*xy.x)*strip;
       }
     }else if(steel){
       // Raised stainless panels with a compressed folded-diamond relief.
       vec2 q=vec2(xy.x,fract(vUv.y+.5)-.5);
       float emboss=abs(abs(q.x)+abs(q.y)*2.-.41);
       wall*=.71+.28*smoothstep(.004,.057,emboss)-.31*step(.466,abs(q.x));
       wall+=vec3(.21,.206,.202)*(1.-smoothstep(.002,.044,abs(emboss-.054)));
     }else{
       wall*=.45+.55*smoothstep(.002,.027,.5-offset.x);
     }
     diffuseColor.rgb=wall;
   `).replace('#include <opaque_fragment>',`
     vec3 ray=normalize(courtP-cameraPosition),N=normalize(courtN),R=reflect(ray,N);
     float f=max(.07,dot(R,N));
     vec3 lateral=vec3(N.z,0.,-N.x);
     vec2 dir=vec2(dot(R,lateral),R.y)/f;
     dir+=.0031*sin(6.283*xy)+.0024*(style-.5);
     vec2 reflected=vec2(dot(lateral,courtP),courtP.y)+dir*30.;
     float neighbor=lot(vec2(floor(reflected.x/31.),-1.));
     float roof=35.+neighbor*93.;
     vec2 edges=abs(fract(reflected/vec2(2.544,3.61))-.5);
     vec2 blurred=clamp(fwidth(reflected)*.14,.001,.32);
     vec2 openings=1.-smoothstep(vec2(.311,.339)-blurred,vec2(.311,.339)+blurred,edges);
     vec3 glass=mix(vec3(.172,.154,.138),vec3(.515,.512,.479),neighbor)*(1.-.727*openings.x*openings.y);
     vec3 sky=mix(vec3(1.11,1.163,1.24),vec3(.163,.38,.697),sqrt(max(0.,R.y)));
     glass=mix(glass,sky,smoothstep(roof-.37,roof+.37,reflected.y));
     #ifdef CITY_LOCAL_GLASS
       glass=mirrorVista(courtP,N,dir,glass,sky,.92);
     #endif
     vec2 room=xy+dir*vColor.b;
     float slat=smoothstep(.012,.032,abs(fract(room.y*53.)-.5));
     vec3 behind=mix(vec3(.008,.011,.013),vec3(.036,.035,.031),style);
     behind+=vec3(.14,.115,.083)*step(.72,style)*smoothstep(.185,.21,room.y+style-.826)*(.75+.25*slat);
     behind+=vec3(.23,.145,.082)*step(.954,style)*smoothstep(.19,.26,room.y);
     float fres=pow(1.-f,3.);
     vec3 tint=type>3.5&&type<4.5?vec3(.72,.993,1.04):steel?vec3(.62,.815,1.):vec3(.707,.852,.975);
     float glare=modern?.632:.267;
     vec3 lit=behind+glass*tint*mix(glare,.868,fres);
     vec2 mull=smoothstep(vec2(.007)-pix,vec2(.021)+pix,offset);
     float bars=old?mull.x*mull.y:modern?1.:mull.y;
     bars*=smoothstep(-pix.x,.019+pix.x,edge);
     lit=mix(steel?vec3(.287,.285,.277):vec3(.043,.049,.053),lit,bars);
     outgoingLight=mix(outgoingLight,lit*(1.-.28*frame),pane);
     if(type>7.5){
        float finish=1.-smoothstep(.0,.12,min(offset.x,offset.y));
        vec3 atrium=vec3(.027,.032,.031)+vec3(.61,.424,.222)*(.14+.11*style)*finish;
        outgoingLight=atrium+glass*mix(.477,.912,fres)*vec3(.709,.855,.926);
     }
     #include <opaque_fragment>
   `)
   window.CityLocalGlass?.(k,s)
 }
 return m
}
const labels=['125 PARK AVENUE','PERSHING SQUARE','CIPRIANI','BOWERY SAVINGS BANK','110 EAST 42 STREET','CHANIN BUILDING','122','HYATT GRAND CENTRAL','GRAND CENTRAL','LEXINGTON PASSAGE','GRAYBAR BUILDING','420 LEXINGTON','6 GRAND CENTRAL','150 EAST 42ND STREET','375 LEXINGTON AVENUE','425','155 EAST 42ND','145','416','430','42 St – Grand Central','110 EAST 41 STREET','Lexington Avenue','CIPRIANI 42ND STREET','SUBWAY','BY APPOINTMENT','101 EAST 41ST','374 LEXINGTON','666 THIRD AVENUE','NEW YORK','JOE & THE JUICE','DUNKIN’','JUICE GENERATION','HAPPY TUNA','PREVITI PIZZA','MAGNOLIA BAKERY','BROOK 109 PRODUCE','BAGEL MARKET']
// The final cell of the existing static sign sheet holds eight original
// paper menus. The counter displays below use shallow shelves, raised tins,
// bottles and food cases so the trim occludes the stock at grazing angles.
function menuCards(c){
 const titles=['COFFEE','JUICE','SUSHI','PIZZA','BOOKS','BLOOMS','BAGELS','BAKERY']
 for(let i=0;i<8;i++){
   const ink=['#512f29','#245139','#173642','#8f3323','#313e4a','#26544d','#9b522e','#762f56'][i]
   const paper='#fff3d4',gold='#eebd67',poppy='#bd4e39',brown='#552f25'
   c.save();c.translate(1024+i*64,1032)
   const rect=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)}
   function disc(x,y,w,h,a,t=0){
     c.fillStyle=a;c.beginPath();c.ellipse(x,y,w,h,t,0,6.284);c.fill()
   }
   rect(0,0,64,86,ink);rect(3,3,58,80,paper)
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
   c.font='bold 13px Georgia';c.fillText(titles[i],32,15,52)
   rect(9,25,46,1,ink);rect(9,71,46,1,ink);rect(21,76,22,1,ink)
   if(i===0){
     disc(32,61,20,4,ink);disc(45,48,7,6,brown);disc(45,48,5,4,paper)
     disc(30,49,14,13,'#bd6842');rect(16,42,28,9,'#bd6842')
     disc(30,42,14,5,ink);disc(30,42,7,3,gold)
     for(let x of [24,31,38])disc(x,34,1.4,4,'#bc926c',.3)
   }else if(i===1){
     for(let q=0;q<3;q++){
       let x=12+14*q,y=q===1?32:36,a=[poppy,'#44713c','#ef8d2e'][q]
       rect(x+3,y,6,6,ink);rect(x,y+5,12,60-y,a)
       rect(x+1,y+6,1,55-y,'#ffffffb4')
       disc(x+6,51,4,5,paper)
     }
   }else if(i===2){
     for(let y of [41,56])for(let x of [17,32,47]){
       disc(x,y,7,8,ink);disc(x,y-2,7,6,'#e7d2b8')
       disc(x,y-2,4,3,poppy);disc(x+2,y-2,1.5,3,'#44613c')
     }
   }else if(i===3||i===6){
     disc(32,49,20,19,brown);disc(32,48,19,18,i===3?gold:'#ce7c3f')
     if(i===3){
       for(let j=0;j<6;j++)disc(32+10*cos(j*1.047),48+10*sin(j*1.047),4,4,poppy)
       disc(32,48,4,4,poppy)
     }else{
       for(let j=0;j<36;j++){
         let d=8+j%9
         disc(32+d*sin(41*j),48+d*cos(41*j),.71,1.32,paper,9*j)
       }
       disc(32,48,6,6,ink);disc(32,48,5,4,paper)
     }
   }else if(i===4){
     for(let j=0;j<4;j++){
       let x=12+10*j,y=33+j%3*3
       rect(x,y,9,63-y,[ink,poppy,brown,'#296454'][j])
       rect(x+1,y+5,7,2,gold);rect(x+2,57,5,1,paper)
     }
   }else if(i===5){
     disc(31,57,12,10,ink)
     for(let q=0;q<13;q++){
       let x=32+15*cos(11*q),y=43+9*sin(11*q)
       disc(x,y,6,6,q%2?poppy:'#de9385');disc(x,y,2,2,gold)
     }
   }else{
     rect(21,48,22,16,poppy)
     for(let j=0;j<5;j++)rect(23+4*j,49,1,14,gold)
     for(let j=0;j<3;j++)disc(32,48-6*j,17-j*5,6,brown)
     disc(32,31,4,4,poppy)
   }
   c.restore()
 }
}
function chaninLetters(c,i){
   const gradient=(h,colors)=>{
      const g=c.createLinearGradient(0,0,0,h)
      colors.forEach((ink,j)=>g.addColorStop(j/(colors.length-1),ink))
      return g
   }
   if(i===6){
      c.fillStyle='#111416';c.fillRect(0,0,512,86)
      c.textBaseline='middle';c.textAlign='left'
      c.fillStyle='#f4f3ee'
      c.font='bold 58px Arial';c.fillText('DUANE',20,31,187)
      c.font='500 59px Arial';c.fillText('reade',208,30,166)
      c.fillStyle='#da303b';c.fillRect(388,12,4,36)
      c.fillStyle='#f8f5ec';c.font='bold 20px Arial';c.fillText('Rx',410,33,54)
      c.fillStyle='#422c1b';c.fillRect(0,56,256,30)
      c.fillStyle='#ffe1a0';c.textAlign='center';c.font='bold 19px Georgia'
      c.fillText('122  EAST  42ND  STREET',128,71,224)
      c.fillStyle='#2b211b';c.fillRect(256,56,256,30)
      c.fillStyle='#efe3cb';c.font='bold 20px Georgia';c.fillText('C O F F E E',384,71,220)
      return
   }
   const address=i===5
   c.fillStyle=gradient(86,address?['#271d19','#493526','#3e2b1b','#31231c']:['#222726','#141617','#151817'])
   c.fillRect(0,0,512,86)
   c.textBaseline='middle';c.textAlign='center'
   c.font=address?'bold 49px "Trebuchet MS", Arial':'bold 46px Arial'
   const face=gradient(86,address?['#a57a45','#ffebbb','#dfb877','#f9d698','#ba8547']:['#dfcfae','#fffcdb','#fff7cb'])
   if(!address){
      c.fillStyle='#080b0b';c.fillText(labels[i],258,48,469)
      c.fillStyle=face;c.fillText(labels[i],256,45,469)
      return
   }
   // Gold channel letters cast a short directed shadow on the bronze.
   const word=labels[i],widths=Array.from(word,ch=>ch==='I'?18:ch===' '?25:38)
   let x=(512-widths.reduce((a,b)=>a+b))/2
   for(let j=0;j<word.length;j++){
      const ch=word[j],w=widths[j],u=x+w*.5
      for(const [dx,dy,color]of [[3,5,'#1a100b'],[2,3,'#9a6737'],[0,-1,'#fff5c7'],[0,0,face]]){
         c.fillStyle=color;c.fillText(ch,u+dx,45+dy,w-4)
      }
      x+=w
   }
}
function atlas(k,phase,texture,raster){
 const T=k.T,t=texture(1536,1118,c=>{
   phase(function printedMenus(){menuCards(c);raster(c)})
   for(let row=0;row<labels.length;row+=6)phase(function names(){
     for(let i=row;i<min(row+6,labels.length);i++){
       const msg=labels[i]
       const x=(i%3)*512,y=Math.floor(i/3)*86,pale=[7,12,13,14,15,16,17,22,28].includes(i)
       c.save();c.translate(x,y)
       if(i===5||i===6||i===32){chaninLetters(c,i);c.restore();continue}
       const brands=['#d9b5bc','#e17125','#2a5537','#17222c','#992e1d','#9eb9aa','#875ba2','#273b26']
       c.fillStyle=brands[i-30]||(pale?'#101719':'#211c19');c.fillRect(0,0,512,86)
       c.strokeStyle=pale?'#66868d':'#ae8a57';c.lineWidth=2;c.strokeRect(3,3,506,80)
       c.textAlign='center';c.textBaseline='middle';c.fillStyle=i===30||i===35?'#241a16':i>=30||pale?'#f6f7ef':'#eaddae'
       c.font=i===2?'italic bold 62px Georgia':pale?'bold 56px Arial':'bold 54px Georgia'
       c.fillText(msg,256,46,469);c.restore()
     }
     raster(c)
   })
 },true)
 t.anisotropy=8
 const m=new T.MeshBasicMaterial({map:t})
 m.userData.noShadow=true
 return m
}
const stone=0xc5b496,cream=0xead9b9,umber=0x715539,copper=0x926341,gun=0x343e42,night=0x162023,
 silver=0xb3b9b9,gold=0xbd9556,light=0xffe6a5,black=0x141618,bronze=0x79634b,ash=0x88857d,patina=0x385550,
 blue=0x243d52,steel=0x808b8d,clay=0xaa7551,pink=0xc49871,brick=0x874f37,beige=0xc8b298,green=0x384338
// Base elevation, architectural family, bay pitch, storey height, glazed half-width.
const families={
 1036151:[18.27,0,2.58,3.78,.298],1083181:[level,1,2.64,3.72,.311],
 1036152:[13.9,2,2.78,3.42,.304],1035383:[15.6,4,1.537,3.18,.479],
 1035384:[12.5,6,1.22,3.45,.467],1035385:[15.31,3,2.47,3.45,.309],
 1036153:[11.42,5,1.544,3.92,.388],1036161:[11.3,6,1.576,3.99,.455],
 1036157:[11.33,6,1.54,3.6,.47],1036160:[11.01,6,1.52,4.1,.47],
 1036162:[12.61,7,1.76,3.963,.412]
}
function make(k,name,bins,lod){
 const {T,group:G,box:B,rod:R,sphere:E}=k,near=lod===0,far=lod===2
 const lib=k.shared.eastCourt ||= {},m=lib.glass ||= elevation(k)
 if(!far&&!lib.atlas)return k.sharedSheets('eastCourtNames',atlas,()=>{
   lib.atlas=k.shared.eastCourtNames
   make(k,name,bins,lod)
 })
 const map=!far&&lib.atlas,room=near&&window.CityShopDepth?.(k)
 const cap=lib.cap ||=k.mat(0x777770,.95),warm=lib.glow ||=new T.MeshBasicMaterial({color:new T.Color(2.56,1.47,.73)})
 warm.userData.noShadow=true
 const sandstone=0xb89166,barkWood=0x694a31,ivoryStone=0xf7f3d9
 const tmp=new T.Matrix4(),sheet=new T.PlaneGeometry(),painted=new T.PlaneGeometry()
 painted.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
 const ground=(x,z)=>k.height?.(...point(x,z))||0
 function mesh(pos,idx,mat,uv=[],tone){
   if(!idx.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setIndex(idx)
   if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   if(tone)g.setAttribute('color',new T.Float32BufferAttribute(tone,3))
   k.add(g,mat)
 }
 function cladding(id){
   if(!far&&(id==='1036157'||id==='1036160'))return
   const [datum,kind,pitch,storey,glass]=families[id]
   const hotel=id==='1035383'&&window.ChryslerStreet
   let base=-9,prior=-9
   const p=[],idx=[],uv=[],tone=[]
   for(const [h,...ring] of tiers[id]){
     if(prior!==h)base=prior
     prior=h
     const bottom=hotel&&!far&&base<0?30.867:datum+(id==='1083181'&&base<0?20.05:base)
     const top=datum+h,levels=max(1,round((top-bottom)/storey))
     const path=[],N=ring.length
     let area=0
     for(let i=0;i<N;i+=2)area+=ring[i]*ring[(i+3)%N]-ring[i+1]*ring[(i+2)%N]
     for(let i=0;i<N;i+=2){
       const x=ring[i],z=ring[i+1],u=ring[(i+2)%N],v=ring[(i+3)%N],L=hypot(x-u,z-v)
       path.push(new T.Vector2(x,z))
       if(L<.015)continue
       const start=p.length/3,w=max(1,round(L/pitch)),depth=kind>=4?.012:.041
       // The first two foundation edges are Lexington and 42nd.
       // Stop those behind the bronze spandrel, above shop depth.
       const sill=!far&&id==='1036152'&&base<0&&i<=2?20.812:bottom
       p.push(x,sill,z,u,sill,v,u,top,v,x,top,z)
       const j=round(base/storey),l=round((x+z)/pitch),v0=sill===bottom?j:j+levels*(sill-bottom)/(top-bottom)
       uv.push(l,v0,l+w,v0,l+w,j+levels,l,j+levels)
       for(let j=0;j<4;j++)tone.push(kind,L<.59?.001:glass,depth)
       idx.push(...(area<0?[0,1,2,0,2,3]:[0,2,1,0,3,2]).map(j=>start+j))
       if(far||!near||L<4.01||h>179)continue
       const yaw=atan2(z-v,u-x),C=kind===0?clay:kind<4?beige:kind===5?silver:gun
       B((x+u)/2,top-.104,(z+v)/2,L+.028,.226,.21,C,yaw)
     }
     const faces=T.ShapeUtils.triangulateShape(path,[])
     mesh(path.flatMap(v=>[v.x,top,v.y]),faces.flatMap(([a,b,c])=>[c,b,a]),cap)

   }
   mesh(p,idx,hotel?hotel.curtain(k):m,uv,tone)
   // Small service yards on the surveyed upper decks. Equipment, screens
   // and setbacks are distinct from occupied floors even in a flyover.
   const gear=({
     1036153:[[221.4,119.5,174.5,2],[251.8,121.5,171.4,3],[206.2,126.1,171.4,2]],
     1035383:[[92.2,23.93,99.7,3],[109.6,22.12,99.7,2]],
     1036161:[[281.73,19.15,130.6,2],[281.6,42.39,130.6,2]],
     1036151:[[54.61,115.35,111,2]],1036152:[[126.36,130.35,189.2,1]]
   })[id]
   if(near&&gear)for(const [x,z,h,count] of gear){
     B(x,datum+h+.781,z,5.492,1.633,count*3.012+.52,steel)
     for(let j=0;j<count;j++){
       const Z=z+3.012*(j+.5-count*.5)
       post(x,Z,datum+h+1.548,datum+h+1.877,1.409,gun,12)
       post(x,Z,datum+h+1.867,datum+h+1.939,1.203,black,12)
       for(let i=0;i<3;i++)B(x,datum+h+1.981,Z,.13,.103,2.304,steel,i*PI/3)
       if(near)for(const s of S)for(let i=0;i<5;i++){
         B(x+s*2.772,datum+h+.295+i*.266,Z,.106,.121,2.94,gun)
       }
     }
   }
 }
 function sign(i,x,y,z,w,h,ry=0){
   if(far)return
   const uv=sheet.attributes.uv,u=i%3/3,v=1-Math.floor(i/3)*86/1118
   for(let j=0;j<4;j++)uv.setXY(j,u+(j%2?.332:.001),v-(j>1?.076:.001))
   tmp.makeRotationY(ry).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
   k.add(sheet,map,tmp)
 }
 const profiles={8:20,13:21,22:26,27:31,29:27,36:28,40:29,43:30}
 function pano(x,y,z,w,h,mode,seed){
   if(!room){B(x,y+h*.5,z,w,h,.039,blue);return}
   const p={x:0,w,h,j:mode,seed:round(seed*117),entrySide:0,salon:profiles[mode],office:mode===-1}
   room.userData.encode(painted,0,0,h,w,0,p)
   k.add(painted,room,tmp.makeScale(w,h,1).setPosition(x,y+h*.5,z))
 }
 function arch(x,y,z,w,h,r,d,c,n=18,fill=0){
   if(!near)n=min(n,8)
   let p=[],idx=[]
   for(let i=0;i<=n;i++){
     const a=PI*i/n,t=cos(a),u=sin(a)
     p.push(x+t*w,y+u*h,z,x+t*(fill?w:w+r),fill||y+u*(h+r),z,x+t*w,y+u*h,z-d)
     if(i){const j=i*3;idx.push(j-3,j-2,j,j,j-2,j+1);if(d)idx.push(j-3,j,j-1,j,j+2,j-1)}
   }
   mesh(p,idx,c)
 }
 function roundel(x,y,z,r,c,d=.062,n=14){R(x,y,z-d,x,y,z,r,c,n)}
 function post(x,z,y,Y,r,c,n=7){R(x,y,z,x,Y,z,r,c,n)}
 function vase(x,z,y,H,r,c){
   if(!near){post(x,z,y,y+H,r,c,6);return}
   post(x,z,y,y+.18,r*1.26,c,10);post(x,z,y+.18,y+.318,r*1.11,c,10)
   post(x,z,y+.316,y+H-.43,r,c,10);post(x,z,y+H-.45,y+H-.3,r*1.19,c,10)
   B(x,y+H-.144,z,r*2.87,.304,r*2.87,c)
 }
 function canopy(x,y,w,d,frame,glazing){
   B(x,y,.31+d*.5,w,.16,d,frame)
   B(x,y-.079,.31+d*.5,w-.29,.053,d-.16,glazing)
   B(x,y+.061,d+.29,w+.13,.29,.134,frame)
   if(near)k.night?.canopy?.(x,y-.169,.31+d*.5,w,d,0xffd9a2,.83)
   const n=max(2,round(w/2.16))
   if(near)for(let i=0;i<=n;i++){
     const u=x+w*(i/n-.5)
     R(u,y+1.88,.34,u,y+.084,d+.11,.032,frame,6)
     B(u,y-.11,.31+d*.5,.09,.137,d,frame)
     if(i<n)B(u+w/(2*n),y-.136,.31+d*.71,.37,.038,.17,warm)
   }
 }
 function lamp(x,y,z){
   if(!near)return
   B(x,y,z-.086,.213,.691,.151,black)
   B(x,y,z,.144,.557,.177,warm)
   for(const s of S)B(x+s*.077,y,z+.044,.019,.584,.099,bronze)
   for(const y0 of [-.292,.292])B(x,y+y0,z,.223,.052,.293,bronze)
 }
 // Street coordinates describe a frontage's centre, width and outward normal.
 function front(x,z,t,w,fn){
   const y=ground(x,z)
   G(x,y,z,t,()=>fn(w,u=>ground(x+cos(t)*u,z-sin(t)*u)-y,y))
 }
 function blade(label,x,y,z,w=4.1){
   if(!near)return
   B(x,y,z,w+.14,.681,.19,black)
   sign(label,x,y,z+.102,w,.628)
   if(near){
     for(const t of S){
       B(x+t*w*.394,y+.467,z,.066,.256,.062,gun)
       B(x+t*w*.394,y+.584,z+.168,.085,.073,.414,gun)
       B(x+t*w*.394,y+.554,z+.339,.171,.102,.233,bronze)
       B(x+t*w*.394,y+.491,z+.339,.144,.033,.123,warm)
     }
   }
 }
 // The product arrangement stays between the glass and mullion faces.
 // Keep the double doors and pedestrian clearances entirely untouched.
 function stand(x,ww,n,card,trim,seed){
   const pitch=(ww-.034)/n,span=min(pitch-.182,1.39)
   if(span<.68)return
   const side=round(seed*31)%2?1:-1
   const menu=x+side*pitch*(n-1)*.5
   const X=x-side*pitch*(n-1)*.5
   const color=[0x803f31,0x234638,0x192e3c,0x842827,0x273746,0x3c5746,0x713b26,0x523145][card]
   const tint=[0xffda91,0xecffc9,0xf1fffa,0xffbe75,0xffdaac,0xffdcbb,0xffc184,0xffd196][card]
   const W=min(.587,span*.7),H=W*1.344,Y=1.791
   B(menu,Y,.206,W+.044,H+.044,.061,trim)
   for(const s of S)k.plane(menu+s*W*.314,(2.68+Y)*.5,.192,.016,2.68-Y,bronze)
   const uv=sheet.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(1024+card*64+(j%2?63:1))/1536,(j>1?1:85)/1118)
   k.add(sheet,map,tmp.makeScale(W,H,1).setPosition(menu,Y,.242))
   B(X,.535,.204,span,.52,.068,color)
   B(X,.759,.212,span+.031,.077,.087,trim)
   k.plane(X,.731,.259,span,.018,light)
   if(card===1||card===0||card===5){
      // Bottle cooler, coffee sacks or small paper-wrapped posies.
      const m=card===1?7:4,step=(span-.09)/m
      for(let j=0;j<m;j++){
         const u=X+step*(j+.5-m*.5),b=card===5?.16:.218+(j%3)*.028
         const fruit=[0xc97830,0xa53834,0x6a8a32,0xd6a73a][Math.floor(j/2)]
         B(u,.792+b*.5,.214,step*.668,b,.054,card===5?0xb58358:card===1?fruit:j%2?0xb28155:0x7c5037)
         if(card===5){
            for(let p of [-1,0,1]){
               const d=j%2?.224:.161
               k.plane(u+p*.036,.94+d*.5,.217,.043,d,green,0,0,-p*.356)
               k.plane(u+p*.077,.944+d-(p?.043:0),.239,.079,.073,p?0xb83b52:j%2?cream:pink,0,0,p*.411)
            }
         }else{
            k.plane(u,.816+b,.23,step*(card===1?.37:.717),.05,card===1?night:gold)
            k.plane(u,.87+b*.168,.246,step*.529,b*.33,cream)
         }
      }
   }else if(card===4){
      for(let j=0;j<9;j++){
         const t=(span-.062)/9,u=X+(j-4)*t,b=.189+(j%4)*.031
         B(u,.788+b*.5,.211,t-.012,b,.067,[0x2c3440,0x874935,0x395849,0x61262c][j%4])
         k.plane(u,.734+b,.249,t*.781,.028,cream)
      }
   }else{
      const baked=card===6||card===7
      for(let s of S)B(X+s*(span-.018)*.5,1.056,.216,.026,.553,.061,trim)
      for(let j=0;j<2;j++){
         const v=.808+j*.242,count=card===3?2:baked?5:4
         const step=(span-.091)/count
         B(X,v,.208,span,.036,.079,trim)
         for(let i=0;i<count;i++){
            const u=X+step*(i+.5-count*.5)
            if(baked){
               R(u,v+.113,.181,u,v+.113,.24,min(.083,step*.445),card===6?0xc58142:j?0xa04c44:0xd19d80,7)
               if(card===6)R(u,v+.113,.241,u,v+.113,.249,.029,night,7)
               else k.plane(u,v+.083,.247,.121,.071,cream)
            }else{
               B(u,v+.074,.213,step*.902,.112,.059,card===3?0xac5637:0x1c2e2e)
               k.plane(u,v+.126,.246,step*.862,.036,card===3?0xedbe74:0xed965b)
               k.plane(u,v+.049,.251,step*.394,.043,cream)
            }
         }
      }
      B(X,1.302,.216,span+.056,.063,.084,color)
      k.plane(X,1.268,.264,span,.024,light)
   }
   k.night?.shop?.(x,2.277,.766,ww,tint,.736)
 }
 function bay(x,w,h,style,frame,trim,seed,door=false,card){
   const ww=w-.282
   B(x,.012,.139,w,.398,.222,frame)
   B(x,h+.083,.137,w,.257,.233,trim)
   // Match the window to its blade sign even where the old pattern
   // put a drugstore behind the juice counter or an office under a bakery.
   const trade=card===undefined?style:[9,15,10,5,13,45,3,41][card]
   pano(x,.148,.167,ww,h-.194,trade,seed)
   for(const s of S)B(x+s*(w*.5-.076),h*.5,.145,.178,h,.249,frame)
   if(!near)return
   const n=max(2,round(ww/1.49))
   if(!door&&card!==undefined)stand(x,ww,n,card,trim,seed)
   else if(door)k.night?.light?.(x,2.31,.797,0xffdfb2,.491,'store')
   for(let j=0;j<=n;j++){
     const u=x+(ww-.034)*(j/n-.5)
     B(u,h*.5,.214,.068,h,.093,trim)
     B(u+.014,h*.5,.267,.012,h,.027,frame)
   }
   B(x,2.665,.194,ww,.098,.147,trim)
   if(h>4.2)B(x,h-.474,.196,ww,.064,.144,trim)
   B(x,.252,.184,ww,.057,.166,trim)
   if(door){
     for(const s of S){
       B(x+s*1.097,1.388,.313,.092,2.551,.158,trim)
       R(x+s*.154,.843,.401,x+s*.154,1.791,.401,.019,trim,7)
       for(const y of [.862,1.757])B(x+s*.154,y,.335,.038,.036,.143,trim)
     }
     B(x,.102,.354,2.263,.121,.426,trim)
     B(x,.263,.318,2.182,.195,.038,frame)
     B(x,1.389,.295,.079,2.533,.069,trim)
   }
 }
 function shops(w,dy,h,n,style,frame,trim,label,entry=Math.floor(n/2),windows={},count=n){
   const pitch=w/n
   for(let j=0;j<count;j++){
     const x=pitch*(j+.5)-w/2,y=dy(x)
     G(x,y,.05,0,()=>{
       B(0,-.224,.136,pitch,1.35,.164,frame)
       const trade=style instanceof Array?style[j%style.length]:style
       bay(0,pitch,h-y,j===entry?14:trade,frame,trim,x+w+dy(x)*7,j===entry,windows[j])
     })
   }
   B((count-n)*pitch*.5,h+.514,.273,(count===n?w:count*pitch)+.039,.781,.339,frame)
   if(label!=null){
     const x=pitch*(entry+.5)-w/2
     sign(label,x,h+.499,.454,min(pitch*2.1,w*.61,8),.692)
     if(near)for(const s of S)lamp(x+s*(pitch*.5-.023),2.75+dy(x),.472)
   }
 }

 // Physical archivolts on Park Avenue and the two returns.
 function pershing(w,dy,h,n,axial){
   const stock=axial===0?{2:4,4:0,8:5}:axial===1?{5:0}:{}
   const style=axial===1?[17,41,9,14,37,9,17]:[31,17,13,37,9,14,22,27,45,31,17]
   const pitch=w/n
   B(0,4.74,.079,w-.072,13.96,.251,0x987659)
   B(0,11.93,.209,w,.524,.435,beige)
   B(0,12.371,.38,w,.324,.701,cream)
   B(0,12.721,.263,w,.384,.461,pink)
   for(let i=0;i<n;i++){
     const x=(i+.5)*pitch-w/2,y=dy(x),big=i===(n-1)/2
     G(x,y,.181,0,()=>{
       const clear=pitch*.415,rise=2.607
       B(0,-.244,.09,pitch,1.264,.276,ash)
       bay(0,pitch-.123,5.45-y,big?14:style[i],umber,bronze,i*7+axial,big,stock[i])
       B(0,5.655-y,.307,pitch-.168,.619,.212,umber)
       if(big)sign(axial,0,5.642-y,.431,pitch-.38,.538)
       pano(0,5.982-y,.133,clear*2,5.48,-1,i+117+axial*3)
       arch(0,8.343-y,.238,clear,rise,.18,0,pink,18,11.656-y)
       arch(0,8.343-y,.451,clear,rise,.228,.294,cream)
       if(near)arch(0,8.343-y,.477,clear+.243,rise+.251,.114,.107,clay)
       if(near){
         for(let j=-2;j<=2;j++){
           const u=j*clear*.336,t=rise*Math.sqrt(1-(u/clear)**2)
           B(u,7.15+t*.5-y,.208,.046,2.382+t,.059,bronze)
         }
         for(let j=1;j<4;j++)B(0,5.963+j*.797-y,.217,clear*2,.048,.073,bronze)
         for(let j=0;j<13;j++){
           const a=PI*(j+.5)/13,t=sin(a)
           B((clear+.13)*cos(a),8.343+(rise+.13)*t-y,.483,.257,.06,.104,pink,0,0,a)
         }
         roundel(0,11.413-y,.493,.211,brick)
         roundel(0,11.413-y,.527,.117,amberStone)
       }
       if(axial===0&&i===4)blade(31,0,3.579,.482,4.048)
       if(big)canopy(0,4.578-y,pitch+.55,2.134,umber,bronze)
     })
   }
   for(let j=0;j<=n;j++){
     const x=j*pitch-w/2
     B(x,5.494,.53,.47,12.542,.382,beige)
     B(x,8.222,.657,.705,.268,.386,cream)
     B(x,dy(x)+.455,.636,.748,1.032,.352,ash)
     if(near)for(let a=0;a<6;a++)B(x,dy(x)+1.252+a*.596,.71,.544,.572,.165,stone)
   }
   for(const y of [29.3,79.97,87.9]){
     B(0,y-h,.156,w,.348,.588,clay)
     B(0,y+.226-h,.156,w+.089,.174,.701,pink)
   }
   if(near)for(let j=0;j<n*2;j++){
     const x=(j+.5)*pitch*.5-w*.5
     arch(x,85.27-h,.239,pitch*.172,1.59,.176,.275,pink,9)
     B(x-pitch*.191,83.37-h,.145,.177,4.12,.275,clay)
   }
 }
 const amberStone=0xe6be84
 function frieze(){
   if(lib.frieze)return lib.frieze
   // A bronze ribbon with swimming fish, eels, seaweed and held bubbles.
   // Relief is cut into a reusable strip in the drawing pass. The bevel
   // darkens troughs and throws a lit edge toward the upper left.
   const t=k.tex(1280,768,c=>{
     c.save();c.beginPath();c.rect(0,0,1280,256);c.clip()
     const g=c.createLinearGradient(0,0,0,256)
     for(const [a,b] of [[0,'#4c3728'],[.09,'#a17a55'],[.36,'#c3986a'],[.52,'#8c6547'],[.83,'#c28b5b'],[1,'#3a291e']])g.addColorStop(a,b)
     c.fillStyle=g;c.fillRect(0,0,1280,256)
     const edge=c.createLinearGradient(0,0,109,242)
     for(const [a,b]of [[0,'#dda879'],[.29,'#e6bd88'],[.57,'#926347'],[.82,'#dfa66e'],[1,'#93613a']])edge.addColorStop(a,b)
     c.lineJoin='round';c.lineCap='round'
     const line=(p,y,r,ink)=>{
        c.save();c.translate(0,y);c.lineWidth=r;c.strokeStyle=ink;c.stroke(p);c.restore()
     }
     const cut=(d,w=3,fill)=>{
        const p=typeof d==='string'?new Path2D(d):d
        line(p,1.6,w+4,'#311c13');line(p,-1.23,w+1.3,'#fce4b6')
        if(fill){c.fillStyle=fill;c.fill(p)}
        line(p,0,w,'#9c6640')
     }
     const oval=(x,y,r,b=r)=>{
        const p=new Path2D();p.ellipse(x,y,r,b,0,0,Math.PI*2)
        cut(p,1,edge)
     }
     const curl=(x,y,r,q)=>{
        const p=new Path2D()
        for(let j=0;j<=60;j++){
           const a=j*.134-.19,t=r*(1-j/71)
           p.lineTo(x+t*cos(a)*q,y+t*sin(a))
        }
        cut(p,3.5)
     }
     const kelp=(x,flip,h)=>{
        c.save();c.translate(x,252);c.scale(flip,h)
        cut('M0 0 Q-44 -67 -27 -123 C-7 -205 -79 -217 -31 -284 Q-53 -221 2 -190 C71 -154 -51 -82 0 0Z',4,edge)
        cut('M-4 -13Q-34 -93 1 -141Q11 -158 -13 -183Q-47 -217 -37 -251',2.4)
        cut('M-13 -32 C-26 -97 -138 -64 -87 -174 Q-99 -124 -67 -121Q-24 -112 -13 -32Z',4,edge)
        curl(-68,-129,19,1)
        c.restore()
     }
     const fish=(x,y,s,a)=>{
        c.save();c.translate(x,y);c.rotate(a);c.scale(s,Math.abs(s))
        cut('M-52 0Q-18 -71 62 -29L93 -7L83 -4L91 5Q32 61 -52 0Z',4,edge)
        cut('M-41 0L-99 -29L-92 -6L-97 16L-88 30Z',3,edge)
        for(let i=-2;i<=2;i++)cut('M-48 0 L-88 '+i*8,1.25)
        cut('M56 -32Q32 -1 56 23 M7 -7L-15 9L12 6 M52 -1L71 -1L83 -4',2)
        cut('M-36 -17 Q-.8 -66 42 -37L-5 -27Z',3)
        for(let i=-3;i<=2;i++)cut('M'+(i*11)+' -24l-4 -12',1.4)
        oval(63,-12,5.6,6.7)
        c.restore()
     }
     const swimmer=(x,f)=>{
        c.save();c.translate(x,0);c.scale(f,1)
        const d='M-13 258C58 207 102 182 43 142C-66 64 37 21 80 58 C106 81 76 105 47 86 L26 91L40 67Q53 51 71 71C43 36 -36 82 49 119C154 176 36 228 -13 258Z'
        cut(d,2.2,edge);oval(52,74,4.3);curl(96,76,21,-1)
        for(let j=0;j<6;j++)cut('M'+(72-j*1.97)+' '+(154+j*7)+'l8 9',1.2)
        c.restore()
     }
     for(let i=0;i<16;i++){
        const x=i*80+43
        oval(x,38+29*cos(i*1.87),4.66+i%5)
        curl(x,177+17*sin(i*2.17),17+(i*23%18),i%2?-1:1)
        cut('M'+x+' 247q-33 -56 -74 -47q54 -21 74 47',2.7,edge)
     }
     fish(176,114,1.218,-.092);fish(759,83,-1.177,-.147)
     fish(1034,136,1.158,.113);fish(441,173,-.749,.117)
     swimmer(535,1);swimmer(1237,-1)
     for(let i of [61,289,474,635,887,1151])kelp(i,i%2?1:-1,.86+(i%5)*.078)
     for(let i=0;i<5;i++){
        const x=i*256
        c.fillStyle='#392b20';c.fillRect(x,0,2,256)
        c.fillStyle='#ecd09c';c.fillRect(x+2,0,1,256)
     }
     for(let y of [5,12,247,253])cut('M0 '+y+'H1280',3.55)
     c.restore()
     // The lighter upper band is cut with spirals, leaves and flowering
     // forms. Cornices and the window surrounds are separate geometry.
     c.save();c.translate(0,256)
     const lime=c.createLinearGradient(0,0,0,512)
     for(let [u,v] of [[0,'#997f62'],[.03,'#dcd0b2'],[.32,'#c6b293'],[.79,'#d3c3aa'],[1,'#928473']])lime.addColorStop(u,v)
     c.fillStyle=lime;c.fillRect(0,0,1280,512)
     const cast=(q,width=3,fill=0)=>{
        const g=typeof q==='string'?new Path2D(q):q
        if(fill){c.fillStyle=fill;c.fill(g)}
        line(g,2.032,width+2,'#eddabf')
        line(g,.329,width+1,'#65513f')
        line(g,-1.11,width*.84,'#a69577')
     }
     const scroll=(x,y,r,side)=>{
        const s=new Path2D()
        for(let j=0;j<86;j++){
           const a=j*.188,r0=r*(1-.94*j/85)
           s.lineTo(x+side*r0*cos(a),y+r0*sin(a))
        }
        cast(s,4)
     }
     const petal=(x,y,a,s)=>{
        c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
        cast('M0 0Q-109 -8 -109 -113 Q-9 -119 0 0Z',4,'#d7c7a8')
        cast('M2 3Q-25 -52 -95 -99',3)
        for(let j=1;j<6;j++)cast('M'+(-11*j)+' '+(-7-j*9)+'q-29 -7 -36 -34',1.244)
        c.restore()
     }
     for(let i=-1;i<6;i++){
        const x=i*320
        for(let s of S){
           const y=s<0?411:92,u=x+(s<0?195:65)
           scroll(u,y,82,s)
           petal(u+s*36,y+3,.523+sin(i*2.21)*.19+(s<0?PI:0),1.19)
           petal(u-s*38,y+7,.976*cos(i*1.936)+(s<0?PI:0),.87)
           c.save();c.translate(u,y);c.scale(s,1)
           for(let j=0;j<4;j++)cast('M'+(99+j*8)+' 159Q'+(133+j*12)+' -32 0 -92Q-83 -104 -133 -53',3)
           c.restore()
        }
        for(let j=0;j<2;j++){
           const z=j*129
           scroll(x+14+z,225+z*.41,64,1)
           petal(x+48+z,265,1.269+z,1.048)
           petal(x+57+z,277,2.719+z,.923)
        }
     }
     c.restore()
   },true)
   t.wrapS=T.RepeatWrapping;t.anisotropy=8
   return lib.frieze=new T.MeshStandardMaterial({map:t,roughness:.42,metalness:.251})
 }
 function glassCell(x,y,z,w,h,id,kind=2){
   const {color,uv}=painted.attributes
   for(let j=0;j<4;j++){
      color.setXYZ(j,kind,.461,.028)
      uv.setXY(j,id+(j%2?.931:.069),3+(j>1?.192:.808))
   }
   k.add(painted,m,tmp.makeScale(w,h,1).setPosition(x,y,z))
 }
 function chaninStreet(w,dy,y,n,pitch,styles,displays){
   const facade=n===7,edge=w*.5,cut=edge-3*pitch
   const trim=0x272728,pitchBlack=0x151716,seal=0x302620,wax=0x91623d,brass=0xc49758,
         polished=0xe2bc80,glint=0xf4dcab,brown=0x573c24,wheat=0xe6d2a6,soot=0x37322d
   const lift=ground(126.33,90.956)-y
   const trimBar=(x,Y,z,W,H,d,c,ry=0)=>k.section(x,Y,z,W,H,d,c,19,ry)
   const lip=(x,Y,z,W,H,d,c)=>k.section(x,Y,z,W,H,d,c,28)
   const flush=(x,Y,z,W,H,c,roll=0)=>k.plane(x,Y,z,W,H,c,0,0,roll)
   const placard=(x,Y,z,W,H,u0,v0,u1,v1)=>{
      const a=sheet.attributes.uv
      for(let j=0;j<4;j++)a.setXY(j,(j%2?u1:u0)/1536,1-(j>1?v1:v0)/1118)
      k.add(sheet,map,tmp.makeScale(W,H,1).setPosition(x,Y,z))
   }
   // Lexington keeps the office and taxi entrances south of this return.
   if(!facade){
      shops(w,dy,5.482,n,styles,0x211f1e,bronze,null,Math.floor(n/2),displays,n-3)
      B((cut-edge)*.5,4.213,.026,cut+edge-.028,13.942,.176,0x292522)
   }
   B(facade?0:(cut+edge)*.5,8.606,.026,facade?w-.051:edge-cut,5.16,.176,0x292522)

   // Tall dark marble slabs with separate stone courses, metal nosings,
   // and thin oblique inclusions under the portal lights.
   function pier(x,W,h,base,seed){
      const top=h-.08
      B(x,(top+base)*.5-.047,-.441,W,top-base+.094,1.48,trim)
      if(!near)return
      for(let i=0;i<4;i++){
         const H=(top-base)/4,Y=base+H*(i+.5)
         flush(x,Y,.307,W-.024,H-.015,[0x292725,0x252526,0x302c2a,0x272829][(seed+i)%4])
         if(W>.64){
            const angle=.127+.152*sin(i*3.81+seed)
            flush(x,Y-.228,.315,W*.83,.013,0x4b4540,angle)
            flush(x+.172,Y-.164,.321,.242,.008,0x393532,angle+.392)
         }
      }
      for(const s of S)trimBar(x+s*(W/2-.024),(top+base)*.5,.344,.042,top-base,.086,soot)
      lip(x,base+.446,.301,W+.022,.18,.164,seal)
      lip(x,base+.536,.364,W+.034,.023,.073,bronze)
   }

   function drum(x,i){
      const low=dy(x),top=2.854,depth=-.702,R=1.092
      const slices=near?14:6
      for(let j=0;j<slices;j++){
         const a=(j/slices-.5)*2.932,b=((j+1)/slices-.5)*2.932
         const t=(a+b)*.5,rad=R*cos((b-a)/2),W=2*R*sin((b-a)/2)
         const color=[0x8a6239,0xae804a,0x996938,0x785430,0xcda56a,0xab804b][Math.floor(j*6/slices)]
         const X=x+sin(t)*rad,Z=depth+cos(t)*rad
         trimBar(X,top-.16,Z,W+.003,.314,.081,color,t)
         if(!near)continue
         for(const s of S){
            k.section(X+.043*sin(t),top-.155+s*.132,Z+.043*cos(t),W*1.057,.024,.022,s>0?polished:brown,28,t)
         }
         // The sill follows the slope independently of the drum cornice.
         const base=dy(X)
         trimBar(X,base+.043,Z,W+.004,.082,.097,bronze,t)
      }
      const bare=top-.308,h=bare-low
      B(x,low+.006,-.746,2.182,.087,1.964,0x514539)
      B(x,bare+.024,-.847,2.159,.09,1.598,brass)
      B(x,low+h*.5,depth,.087,h,.097,brass)
      if(!near)return
      // Each pair of door leaves meets a centre spindle at a different
      // angle. The rear glass remains visible through the revolving wings.
      const phase=[-.247,.322,-.132][i]
      for(let q=0;q<4;q++)G(x,low,depth,q*Q+phase,()=>{
         trimBar(.991,h*.5,0,.055,h,.072,bronze)
         trimBar(.994,h*.5,.046,.031,h,.026,glint)
         for(const Y of [.144,h-.082,.984])B(.521,Y,0,.937,Y===.144?.213:.063,.056,Y===.984?brass:wax)
         B(.511,.984,.078,.788,.043,.042,polished)
         B(.735,1.012,.039,.043,.088,.114,brown)
      })
      for(const s of S)G(x+s*.995,low,-.229,s*.469,()=>{
         glassCell(0,h*.5,-.036,.418,h-.099,i+14)
         trimBar(-s*.199,h*.5,.003,.053,h,.071,brass)
         trimBar(-s*.195,h*.5,.039,.028,h,.017,polished)
      })
      for(const Y of [.295,1.014,1.961])lip(x,low+Y,depth+.052,.116,.049,.053,polished)
      B(x,bare-.028,-.595,.89,.018,.24,warm)
   }

   function portal(){
      // Three bronze drums, illuminated reveal, and a recessed dark lobby.
      B(0,1.844,-2.031,8.331,6.339,.132,seal)
      pano(0,-.361,-1.894,7.996,4.933,-1,122)
      B(0,-.072,-1.042,7.694,.084,1.757,brown)
      B(0,3.463,-.732,7.493,1.165,.127,0x38271b)
      for(const s of S){
         pier(s*4.151,1.114,6.22,dy(s*4.151)-.399,s+3)
         trimBar(s*3.641,1.926,.188,.143,4.689,.562,brown)
         if(near){
            for(let j=0;j<4;j++){
               const W=.047+(j===3?.023:0)
               trimBar(s*(3.434+j*.066),1.916,.274-j*.115,W,4.543,.112,j%2?wax:polished)
            }
            trimBar(s*3.434,1.519,-.945,.241,3.611,.942,brown)
            trimBar(s*3.433,1.618,-.523,.224,3.966,.152,brass)
            lip(s*3.438,.551,-.371,.234,.128,.167,gold)
         }
      }
      for(let j=0;j<3;j++)drum((j-1)*2.244,j)
      for(let i=0;i<4;i++){
         const x=(i-1.5)*2.244,from=dy(x)-.132
         B(x,1.489+from*.5,-.46,.164,2.978-from,.62,bronze)
         trimBar(x,1.436+from*.5,-.122,.112,2.867-from,.091,brass)
         if(near){
            for(const s of S)trimBar(x+s*.045,1.391+from*.5,-.068,.018,2.826-from,.022,polished)
            lip(x,2.828,-.132,.261,.127,.248,brown)
            lip(x,2.797,-.024,.265,.024,.059,glint)
         }
      }
      // Burnished entrance sign and address set back behind the octagonal
      // reveal. The letter face and number each occupy existing sheet UVs.
      B(0,3.384,-.259,7.085,.998,.222,brown)
      sign(5,0,3.428,-.125,6.991,.924)
      lip(0,2.937,-.121,7.164,.115,.171,wax)
      lip(0,2.895,-.014,7.149,.034,.058,polished)
      lip(0,3.918,-.103,7.187,.172,.218,wax)
      B(0,4.132,-.441,7.482,.394,1.809,trim)
      B(0,5.279,-.214,8.231,1.999,.931,0x201f20)
      lip(0,4.271,.421,7.996,.29,.244,0x282622)
      lip(0,4.398,.497,8.061,.051,.148,bronze)
      placard(0,4.788,.278,3.423,.391,3,230,253,256)
      if(!near)return
      // Fluted jambs and dark mirror panels flanking the gilded returns.
      for(let j=-3;j<=3;j++){
         flush(j*1.159,5.263,.261,1.14,1.655,[0x2b2a29,0x2d2d2c,0x262425][abs(j)%3])
         for(const s of S){
            const x=j*1.002+s*.242
            post(x,.111,3.89,3.969,.088,soot,8)
            post(x,.111,3.876,3.891,.062,warm,8)
         }
      }
      for(const Y of [4.007,4.067,4.19,4.217])lip(0,Y,.484,7.426,.025,.06,Y<4.092?seal:brass)
      for(let j=-2;j<=2;j++){
         const x=j*1.42
         B(x,3.964,-.821,.684,.046,.532,warm)
         B(x,3.085,-1.582,.213,1.846,.248,0xffcb8b)
      }
      for(const s of S){
         const x=s*3.912
         trimBar(x,2.214,.344,.264,3.992,.109,bronze)
         trimBar(x,2.211,.409,.198,3.865,.049,brown)
         for(let j=-2;j<=2;j++)flush(x+j*.037,2.181,.442,.014,3.716-.124*abs(j),j%2?polished:wax)
         for(let j=0;j<3;j++){
            const h=.318-.046*j
            for(const side of S)flush(x+side*.068,3.917-j*.084,.454+j*.006,h*.61,.029,polished,side*.584)
         }
         B(s*4.147,1.637,.351,.192,.381,.058,bronze)
         flush(s*4.147,1.668,.384,.153,.19,0x272624)
         for(const d of [-1,0,1])flush(s*4.147,1.679+d*.041,.39,.101,.01,polished)
      }
      k.night?.shop?.(0,3.186,.783,7.649,0xffda9d,.717)
   }

   function shelves(x,W,mode){
      // Packages, refrigerated displays and a return endcap behind glass.
      // Direction and colours vary between the street and avenue sides.
      const bins=[0xf3deab,0x55777d,0xd1bd69,0x913136,0xc2d8c9,0x47678e,0xf0e7d7]
      const span=W*.417
      B(x,.583,-.814,span+.094,.927,.346,0x4b5151)
      B(x,.612,-.618,span-.029,.784,.051,mode%2?0x794a41:0x38555c)
      lip(x,.204,-.575,span+.01,.074,.154,trim)
      for(let j=0;j<3;j++){
         const y=1.045+.284*j
         lip(x,y,-.763,span+.112,.052,.466,silver)
         lip(x,y-.005,-.527,span+.123,.046,.016,j===2?0xab3937:0xc0c4ba)
         const count=6+j,step=span/count
         for(let a=0;a<count;a++){
            const q=x+(a+.5-count*.5)*step,b=(a*3+mode+j*4)%7,H=.144+.022*(b%4)
            k.section(q,y+.032+.5*H,-.641,step*.912,H,.141,bins[b],23)
            flush(q,y+.107,-.564,step*.69,.028,bins[(b+2)%7])
         }
      }
      trimBar(x,.641,-.576,.042,.711,.04,silver)
   }
   function cafe(x,W,coffee){
      const span=W*.521
      const U=x+(coffee?1:-1)*W*.156
      B(U,.628,-.769,span,.973,.851,0x523224)
      lip(U,1.124,-.726,span+.092,.096,.999,0xdbc5a1)
      for(let i=0;i<15;i++)flush(U+span*(i-7)/15,.713,-.335,span*.046,.625,
         [0x815634,0x68412c,0x966949][(i*7)%3])
      for(const s of S)trimBar(U+s*(span*.5-.042),1.386,-.355,.047,.443,.046,brass)
      lip(U,1.607,-.696,span,.035,.738,0xccbba5)
      lip(U,1.565,-.416,span-.131,.017,.157,warm)
      if(coffee){
         for(let j=0;j<3;j++){
            const X=U+(j-1)*span*.322
            B(X,1.197,-.617,span*.294,.045,.453,0xd7bea1)
            for(let h=0;h<3;h++){
               const u=X+(h-1)*span*.079
               R(u,1.301,-.686,u,1.301,-.461,.077+j*.009,[0xce873a,0x673620,0xe9c392][(h+2*j)%3],7)
            }
         }
      }else{
         for(let j=0;j<13;j++){
            const X=U+span*(j-6)*.071
            const color=[0xd49a27,0xaa4436,0x6a8c3a][Math.floor(j/5)]
            post(X,-.551,1.175,1.394,.058,color,6)
            post(X,-.551,1.392,1.448,.032,0xfff0d6,5)
            flush(X,1.267,-.486,.08,.065,0xffead0)
         }
      }
      const c=x+(coffee?-1:1)*W*.33
      B(c,1.944,-.73,.725,.947,.08,brown)
      const a=1024+(coffee?0:1)*64
      placard(c,1.944,-.68,.681,.899,a+2,1034,a+62,1116)
      for(let i=0;i<3;i++){
         const X=x+(i-1)*W*.262
         const Y=2.486+.076*sin(3*i+.9)
         trimBar(X,Y+.501,-.872,.018,1.014,.022,seal)
         post(X,-.872,Y+.108,Y+.217,.111,bronze,7)
         post(X,-.872,Y-.012,Y+.109,.172,coffee?0x6d4026:0x3d5143,9)
         post(X,-.872,Y-.037,Y-.014,.15,warm,8)
      }
   }
   function storefront(a,b,style,index,door,stock){
      // Opening coordinates in the front's X frame. The north-west store
      // steps up nearly three metres relative to the Lexington entrance.
      const x=(a+b)*.5,W=b-a,g=dy(x),bottom=dy(a)<dy(b)?dy(a):dy(b)
      const pharmacy=style===5,juice=style===15
      const H=(pharmacy?3.238:4.302)+lift
      const top=5.84,frame=pharmacy?0x363c3e:brown
      const depth=pharmacy?-1.312:-1.554,h=H-g
      B(x,(H+bottom)*.5-.421,-1.743,W,H-bottom+2.026,.197,trim)
      pano(x,bottom-.279,depth,W-.018,H-bottom+.278,style,index*13.18)
      B(x,(H+top)*.5,-.11,W,top-H,.359,trim)
      B(x,bottom-.269,-.071,W,.783,.379,soot)
      for(const s of S){
         const X=x+s*(W*.5-.089)
         B(X,(bottom+top)*.5-.167,-.736,.147,top-bottom+.548,1.882,frame)
         if(near)trimBar(X,(bottom+top)*.5,.177,.06,top-bottom,.136,s<0?bronze:0x6e6353)
      }
      const pitch=W/3
      for(let j=0;j<3;j++){
         const X=x+(j-1)*pitch,Y=dy(X)
         const to=H+.946
         if(!door||j!==1){
            B(X,Y+.038,-.38,pitch-.02,.578,1.306,frame)
            lip(X,Y+.314,.132,pitch-.012,.047,.423,pharmacy?steel:bronze)
            if(near)lip(X,Y+.367,.27,pitch-.031,.045,.084,black)
         }
         if(!near)continue
         if(to<top-.13)glassCell(X,(to+top)*.5,.092,pitch-.113,top-to,index+j*7,2)
         if(j!==1){
            const u=X+(j===2?-.5:.5)*pitch
               trimBar(u,(top+Y-.16)*.5,.154,.082,top-Y+.16,.163,frame)
               trimBar(u,(top+Y)*.5,.249,.025,top-Y,.025,pharmacy?silver:brass)
         }
      }
      if(!near)return
      lip(x,H-.031,.127,W-.12,.084,.231,steel)
      lip(x,H-.154,-.131,W-.255,.047,1.188,frame)
      lip(x,H-.197,-.707,W-.251,.04,.211,warm)
      lip(x,H+.842,.135,W-.173,.065,.17,wax)
      const line=g+min(2.723,h-.156)
      lip(x,line,.116,W-.131,.086,.212,trim)
      lip(x,line+.045,.218,W-.234,.019,.043,brass)
      if(door){
         const span=min(2.028,pitch*1.154),high=line-g
         B(x,g+.037,-.674,span+.328,.115,1.662,0x6c6558)
         for(let j=-1;j<=1;j++){
            const u=x+j*span*.5
            trimBar(u,g+high*.5,.209,j?.084:.061,high,.126,frame)
            trimBar(u+.009,g+high*.5,.286,.024,high,.032,silver)
         }
         for(const s of S){
            const X=x+s*.148
            trimBar(X,g+1.185,.371,.034,.786,.039,pharmacy?silver:polished)
            for(const yy of [.829,1.537])B(X,g+yy,.277,.039,.042,.183,bronze)
            lip(x+s*span*.249,g+.227,.211,span*.472,.219,.093,frame)
            lip(x+s*span*.249,g+1.012,.136,span*.471,.046,.031,0xbfb7a9)
         }
         for(const Y of [g+.348,line-.128])lip(x,Y,.273,span+.132,.064,.097,frame)
      }else if(stock){
         G(0,g,0,0,()=>{
            if(pharmacy)shelves(x+(index%2?1:-1)*W*.142,W,index)
            else cafe(x,W,!juice)
         })
      }
      if(door||stock)k.night?.shop?.(x,g+2.073,.574,W,pharmacy?0xffecd7:0xffcc8c,.528)
   }
   function band(a,b,h,kind){
      const x=(a+b)*.5,W=b-a
      B(x,h,.234,W,.936,.277,kind===0?0x141617:seal)
      lip(x,h+.496,.216,W+.037,.086,.348,soot)
      lip(x,h-.454,.277,W+.028,.053,.339,bronze)
      if(kind===0)placard(x,h,.382,min(W-.155,8.319),.899,2,174,504,225)
      if(kind===1)sign(32,x,h,.382,W-.065,.834)
      if(kind===2)placard(x,h,.382,min(W-.215,5.682),.65,260,230,509,256)
      if(!near)return
      lip(x,h-.508,.339,W-.254,.027,.118,warm)
      for(const s of S)trimBar(x+s*(W*.5-.019),h,.358,.052,.936,.078,bronze)
   }

   function stores(){
      if(facade){
         // The northeast corner wraps onto Lexington. A black marble
         // return catches light on both sides of the old display line.
         pier(-edge+.347,.637,6.297,dy(-edge)-.386,4)
         pier(edge-.307,.597,6.297,dy(edge)-.394,3)
         storefront(-edge+.663,-13.639,5,2,true)
         storefront(-13.639,-9.437,5,7,false,true)
         storefront(-9.437,-4.648,15,9,false,true)
         storefront(4.647,9.168,34,1,false,true)
         storefront(9.169,13.914,37,6,true)
         storefront(13.915,edge-.604,-1,3,false)
         band(-edge+.609,-9.441,3.668,0)
         band(-9.417,-4.584,4.727,1)
         band(4.613,13.892,4.727,2)
         // The long upper sill and the lower lip turn at the joint.
         lip(0,6.153,.205,w+.011,.283,.426,0x29282a)
         lip(0,6.274,.437,w,.032,.066,bronze)
         lip(0,5.924,.162,w-.07,.231,.44,trim)
         if(near)for(let j=0;j<7;j++){
            const x=(j-3)*pitch
            lip(x,6.035,.456,pitch-.084,.061,.062,brown)
         }
      }else{
         const w0=(edge-.564-cut)/3
         for(let j=0;j<3;j++)storefront(cut+j*w0,cut+(j+1)*w0,5,j+13,j===1,j!==1)
         pier(edge-.206,.765,6.297,dy(edge)-.326,6)
         band(cut,edge-.536,3.668+lift,0)
         B((cut+edge)*.5,5.874,.044,edge-cut-.021,.378,.123,trim)
         lip((cut+edge)*.5,5.427,.261,edge-cut,.135,.366,brown)
      }
   }


   // A single folded fabric surface, with the tether aligned to the pole.
   // The seams, canton and fly share vertices along each projected crease.
   function colors(){
      const py=8.984,pz=3.689
      const ax=(py-6.417),az=(pz-.413),span=hypot(ax,az)
      B(0,6.108,.498,.394,.487,.248,bronze)
      R(0,6.417,.413,0,py+.092,pz+.11,.043,0xbbbabc,8)
      R(0,py+.058,pz+.074,0,py+.147,pz+.192,.069,brass,8)
      if(near){
         R(0,6.213,.622,0,7.192,1.397,.017,bronze,5)
         R(-.037,6.216,.627,-.088,py,pz,.008,wheat,4)
         for(const s of S)R(s*.141,5.998,.615,s*.141,6.001,.652,.044,polished,6)
      }
      const red=0xa12036,navy=0x213453,linen=0xe6e2d4,geo=new Map()
      const cloth=(u,v,h=0)=>{
         const fold=sin(u*13.18+v*1.62),q=sin(7.296*u+v*2.25)
         return [2.884*u+u*(.064*q-.392*v),py-ax/span*1.718*v-u*(.804+.216*fold+.282*q),
                 pz-az/span*1.718*v+u*(.41+.228*fold-.237*q)+h]
      }
      function swatch(c,a,b,d,e){
         let q=geo.get(c)
         if(!q){q={p:[],idx:[]};geo.set(c,q)}
         const {p,idx}=q,i=p.length/3
         p.push(...a,...b,...d,...e,...a,...b,...d,...e)
         idx.push(i,i+1,i+2,i,i+2,i+3,i+6,i+5,i+4,i+7,i+6,i+4)
      }
      const cols=near?15:5
      for(let row=0;row<13;row++)for(let j=0;j<cols;j++){
         const u=j/cols,U=(j+1)/cols,v=row/13,V=(row+1)/13
         const dye=row<7&&u<.4?navy:row%2?linen:red
         swatch(dye,cloth(u,v),cloth(u,V),cloth(U,V),cloth(U,v))
      }
      if(near)for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
         const u=(i+1+.5*(j%2))*.4/7,v=(j+1)*.7/13
         for(const side of S){
            const h=side*.018
            swatch(linen,cloth(u-.009,v,h),cloth(u,v+.013,h),cloth(u+.009,v,h),cloth(u,v-.013,h))
         }
      }
      for(const [color,{p,idx}]of geo)mesh(p,idx,color)
   }

   k.phases(stores)
   if(facade)k.phases(portal,colors)
}
 function artDeco(w,dy,y,n,label){
   const pitch=w/n
   if(n===9)B(0,4.213,.026,w-.077,13.942,.176,0x292522)
   const displays=n===7?{0:0,2:1}:n===11?{1:2,7:5,10:4}:{2:0,5:3}
   const styles=n===7?[9,45,15,14,40,27,17]:n===11?[17,10,31,8,22,14,27,45,24,37,13]:[27,8,9,17,14,5,31,37,22]
   if(n===7||n===11)chaninStreet(w,dy,y,n,pitch,styles,displays)
   else shops(w,dy,5.482,n,styles,0x211f1e,bronze,null,Math.floor(n/2),displays)
   const a=sheet.attributes.uv
   const relief=(z,Y,H,start,end,count)=>{
      for(let j=0;j<4;j++)a.setXY(j,(j%2)*count,1-(j>1?end:start)/768)
      k.add(sheet,frieze(),tmp.makeScale(w,H,1).setPosition(0,Y,z))
   }
   relief(.479,6.915,1.113,2,254,n)
   relief(.512,15.411,4.693,259,765,n*.5)
   B(0,6.366,.237,w+.081,.091,.535,bronze)
   B(0,7.495,.216,w,.138,.582,bronze)
   B(0,13.038,.244,w,.245,.624,beige)
   B(0,17.742,.234,w,.093,.647,cream)
   const pilaster=0x554637,leaf=0x99876f
   for(let i=0;i<n;i++){
     const x=(i+.5)*pitch-w/2
     for(let j=0;j<2;j++)glassCell(x,8.758+j*2.837,.361,pitch-.712,2.677,i+j*9)
     B(x,10.049,.414,pitch-.577,.864,.188,pilaster)
     B(x,10.471,.447,pitch-.592,.069,.222,bronze)
     B(x,9.643,.446,pitch-.581,.083,.212,bronze)
     if(near)for(let j=-2;j<=2;j++){
        B(x+j*pitch*.143,10.164,.432,.068,5.401,.154,0x423728)
        B(x+j*pitch*.143,10.168,.511,.026,5.388,.042,bronze)
        B(x+j*pitch*.143,10.057,.582,.257,.428,.104,leaf,0,0,.778)
     }
   }
   for(let i=0;i<=n;i++){
     const x=i*pitch-w*.5
     B(x,10.082,.431,.811,5.415,.296,pilaster)
     B(x,12.678,.484,.967,.755,.312,stone)
     B(x,12.911,.529,1.057,.147,.409,cream)
     if(near){
        for(let t=-2;t<=2;t++)B(x+t*.153,9.942,.619,.102,4.779,.173,t%2?bronze:0x63523f)
        roundel(x,12.617,.703,.201,bronze)
        roundel(x,12.617,.744,.134,beige)
        for(let s of S)B(x+.277*s,12.67,.684,.315,.108,.092,leaf,0,0,.491*s)
     }
   }
   for(let i=0;i<=n*2;i++){
     const x=i*w/(2*n)-w/2
     if(i<n*2){
        const u=x+pitch*.25
        B(u,15.326,.501,1.525,2.248,.136,0x3c3229)
        glassCell(u,15.341,.584,1.387,2.101,i+17)
        if(near){
           B(u,15.343,.612,.046,2.106,.079,0x302f2e)
           B(u,15.812,.606,1.431,.063,.116,0x322a26)
           B(u,14.179,.576,1.74,.114,.264,leaf)
        }
     }
     B(x,31.953,.175,.256,28.556,.283,beige)
     if(near)B(x,46.21,.199,.456,.56,.63,pink)
   }
   if(n===7)return
   const mid=pitch*(Math.floor(n/2)+.5)-w*.5
   if(near)for(const s of S)for(let j=0;j<4;j++){
     const x=mid+s*(pitch*.5+j*.176)
     B(x,3.422,.51,.114,7.471-j*.455,.24,j%2?umber:gold)
   }
   canopy(mid,4.444,pitch+1.41,1.744,bronze,gun)
   sign(label,mid,4.454,2.134,pitch+.952,.49)
   blade(n===11?33:34,pitch*(n===11?-4:1),4.137,.543,4.142)
 }
 function grand(w,dy,y){
   B(0,7.606,.084,w,22.44,.221,gun)
   shops(w,dy,7.411,13,[41,34,10,14,27,14,14,14,8,27,8,9,41],gun,silver,null,6,{1:7,11:7})
   const pitch=w/23
   for(let i=0;i<23;i++){
     const x=(i+.5)*pitch-w*.5
     pano(x,8.41,.27,pitch-.075,6.772,-1,i+22)
     B(x-pitch*.5,11.764,.32,.117,6.942,.197,silver)
     B(x,11.844,.282,pitch,.074,.132,steel)
     if(near)B(x,14.625,.36,pitch-.081,.053,.142,silver)
   }
   B(0,15.439,.277,w,.533,.597,steel)
   B(0,8.296,.337,w,.282,.824,silver)
   for(let j=-4;j<=4;j++){
     const x=j*3.328
     const a=dy(x)
     canopy(x,4.56,3.329,2.945,silver,gun)
     if(j===-4||j===4||!j)post(x,2.871,a,4.558,.152,silver,10)
   }
   B(0,4.824,3.337,12.178,.999,.183,night)
   sign(7,0,4.83,3.439,12.094,.945)
   blade(35,-34.628,3.821,.498,4.883);blade(36,34.652,3.894,.498,4.565)
   // Wayfinding panel by the Lexington end of the terminal. The descending
   // station and concourses beyond it are outside this set.
   const transit=-22.43
   B(transit,2.365,1.118,5.212,4.486,.512,night)
   for(const s of S)B(transit+s*2.498,2.447,1.485,.253,4.479,.489,silver)
   B(transit,4.578,1.361,5.473,.828,.944,black)
   sign(20,transit,4.659,1.852,5.408,.581)
   for(let i=0;i<7;i++){
     const x=transit-1.71+i*.568
     B(x,2.038,1.412,.089,3.714,.198,steel)
     for(let j=0;j<4;j++)B(x,1.151+j*.65,1.565,.413,.472,.036,j%2?gun:blue)
   }
   for(let i=0;i<5;i++)roundel(transit-1.26+i*.63,3.878,1.566,.22,[0x238340,0x238340,0x238340,0x85398e,0x9e9b95][i])
   B(transit,3.524,1.559,4.384,.037,.18,warm)
   for(const i of [-1,1])for(let j=0;j<5;j++)B(i*(17.14+j*5.293),8.116,.463,.197,15.26,.627,silver)
 }
 function graybar(){
   const w=75.31
   front(144.844,-54.798,Q,w,(w,dy,y)=>{
     shops(w,dy,5.187,13,[27,9,37,40,22,8,14,27,31,10,45,13,17],gun,bronze,null,6,{2:0,10:5,11:4})
     B(0,7.933,.131,w,3.909,.27,stone)
     for(let j=-6;j<=6;j++){
       const x=j*w/13
       pano(x,6.307,.292,w/13-.639,3.207,-1,j+74)
       B(x-w/26,7.966,.374,.58,4.033,.511,beige)
       for(let i=-2;i<=2;i++)B(x+i*.896,7.84,.351,.063,3.145,.118,gun)
     }
     B(0,9.92,.255,w+.057,.357,.636,cream)
     canopy(0,4.36,15.14,2.763,bronze,gun)
     sign(10,0,4.397,3.148,9.531,.712)
     for(const j of [-1,0,1]){
       const x=j*5.792
       B(x,10.224,.435,1.339,.853,.772,bronze)
       R(x,9.931,.726,x,4.508,2.849,.061,gun,7)
       if(near){
         for(let i=0;i<3;i++){
           const y=5.934+i*.317,z=2.297-i*.124
           E(x,y,z,.101,.143,.104,bronze)
           E(x,y+.11,z-.045,.063,.081,.068,gold)
           R(x,y-.098,z+.034,x+.102,y-.267,z+.141,.013,bronze,4)
         }
       }
     }
     for(const s of S)for(const j of [3,8,15])B(s*j,28.33,.21,.63,37.672,.519,beige)
   })
   front(144.926,-9.983,Q,14.04,(w,dy)=>shops(w,dy,5.16,3,14,gun,bronze,9))
 }
 function socony(w,dy,h,label){
   B(0,6.269,.029,w-.065,16.773,.173,0x314656)
   const n=round(w/5.7)
   const displays=label===13?{2:0,7:4,15:0,20:7}:label===14?{1:5,2:0,8:4}:{1:4,7:0}
   const styles=label===13?[27,8,9,15,40,27,22,13,36,37,14,14,27,43,29,9,31,17,8,22,13,45]:
     label===14?[40,45,37,27,14,14,8,17,13,22]:[29,13,10,17,22,14,27,37,24,8]
   shops(w,dy,5.204,n,styles,gun,silver,label,Math.floor(n/2),displays)
   for(let i=0;i<n;i++){
     const x=(i+.5)*w/n-w/2
     pano(x,6.298,.33,w/n-.323,6.899,-1,i+184+(label||0)*31)
     B(x-w/(2*n),9.837,.477,.225,7.558,.284,silver)
     for(let j=1;j<4;j++)B(x+(j-2)*w/(n*4),9.803,.397,.046,7.187,.11,steel)
     B(x,9.636,.403,w/n,.12,.143,silver)
     if(near)for(let j=0;j<7;j++)B(x+(j-3)*w/n*.139,13.926,.401,.049,1.225,.154,steel)
   }
   B(0,14.529,.302,w,.251,.751,silver)
   if(label!==null)canopy(w/n*(n%2?0:.5),4.272,min(w*.75,15.32),2.089,silver,gun)
 }

 // The Trylons are a cluster of inclined triangular panes between two
 // low stone shopfronts. Ridge lines follow different axes in plan.
 function trylons(){
    const pale=0xb1a391,dark=0x716558,ivory=0xe0d8c6,aluminium=0xd2d7d4
    const base=ground(241.846,60.172)
    const lit=lib.sill ||=new T.MeshBasicMaterial({color:new T.Color(1.41,1.27,1.03)})
    lit.userData.noShadow=true
    const west=235.18,east=250.351
    const P=(x,h,z)=>[x,base+h,z]
    const mix=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t)
    const p=[],idx=[],uv=[],tone=[],edges=new Set()
    let cell=0
    function spike(a,b,w){
       const id=[a.join(' '),b.join(' ')].sort().join('/')
       if(edges.has(id))return
       edges.add(id)
       R(...a,...b,w,aluminium,near?7:4)
    }
    function facet(a,b,c,ribs,lean=0){
       const n=p.length/3
       p.push(...a,...b,...c);idx.push(n,n+1,n+2)
       uv.push(cell+.13,.307,cell+.85,.313,cell+.26,.756)
       for(let j=0;j<3;j++)tone.push(8,.478,.036)
       cell++
       spike(a,c,.114);spike(b,c,.11)
       if(!near)return
       for(let i=1;i<ribs;i++){
          const q=i/ribs
          const A=mix(a,b,q)
          const B=lean===1?mix(c,b,q):lean===-1?mix(a,c,q):c
          spike(A,B,.0595)
       }
       const rows=max(1,round((c[1]-a[1])/1.787))
       for(let j=1;j<rows;j++){
          const A=mix(a,c,j/rows),B=mix(b,c,j/rows)
          R(...A,...B,.024,steel,5)
       }
    }
    const a=P(234.967,.237,57.979),b=P(239.873,.24,59.632),c=P(252.627,.24,57.887)
    const d=P(249.735,.225,45.798),e=P(235.485,.244,44.288)
    const high=P(242.314,21.435,59.832),left=P(237.304,15.11,52.716),right=P(248.631,16.872,50.337)
    // The taller folded fan projects into the street recess between the
    // two lower fins. Omit shared edge tubes at the seams.
    facet(b,c,high,14,1)
    facet(a,b,left,6,-1)
    facet(e,a,left,7,1)
    facet(c,d,right,6,1)
    facet(d,e,right,4,-1)
    function fold(a,b,c){
       const n=p.length/3
       p.push(...a,...b,...c);idx.push(n,n+1,n+2)
       uv.push(cell+.184,.495,cell+.657,.229,cell+.91,.741)
       for(let j=0;j<3;j++)tone.push(8,.481,.024)
       cell++
       spike(b,c,.111)
       if(near)for(let j=1;j<6;j++)R(...mix(a,b,j/6),...mix(a,c,j/6),.049,silver,5)
    }
    fold(b,high,left)
    fold(c,right,high)
    fold(e,left,right)
    fold(high,right,left)
    mesh(p,idx,m,uv,tone)
    // The recessed shopfronts flank a central metal threshold. A return at
    // each edge and a raised plinth conceal the slope through the glass bays.
    B(242.777,base-.491,51.789,15.327,1.603,11.891,steel)
    B(242.476,base+.231,51.063,15.187,.468,12.006,ash)
    const wall=(a,b)=>{
       const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5,t=atan2(a[2]-b[2],b[0]-a[0])
       B(x,base-.197,z,hypot(a[0]-b[0],a[2]-b[2]),1.033,.168,dark,t)
    }
    wall(a,b);wall(b,c)
    B(242.768,base+3.677,38.126,15.121,11.767,16.442,pale)
    B(242.773,base+9.604,38.129,15.138,.189,16.533,steel)
    const shop=(l,r,left,back,top)=>{
       const w=r-l,x=(l+r)*.5,h=top-ground(x,60.097)
       const z=60.082,d=z-back
       B(x,top-6.617,z-d/2,w-.044,13.234,d,pale)
       B(x,top-.069,z-.029-d/2,w+.145,.194,d+.162,steel)
       B(x,top+.057,z-.021,w+.065,.076,.213,ivory)
       front(x,60.109,0,w,(w,dy)=>{
          B(0,h*.5-.66,.107,w-.036,h+1.223,.242,dark)
          const nx=left?8:9,ny=8,W=w/nx,H=h/ny
          const glass=(u,v)=>v<3||left&&v>=4&&v<=5
          for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
             if(glass(i,j)&&i>0&&i<nx-1)continue
             const u=W*(i+.5)-w*.5,y=H*(j+.5)
             B(u,y,.24,W-.031,H-.031,.134,[pale,0xaba08e,0xb1a695,0xb4a695][(i*7+j*3)%4])
          }
          if(left){
             for(let s of S){
                const W=w*.375,u=s*W*.5
                B(u,h*.625,.297,W-.121,2*H-.038,.084,night)
                pano(u,h*.5+.083,.35,W-.237,2*H-.17,-1,43+s)
                B(u,h*.746,.381,W-.273,.051,.058,lit)
                for(let j of [-1,0,1])B(u+j*W*.242,h*.624,.384,.043,2*H-.173,.074,bronze)
             }
          }
          const span=w-2*W,pitch=span/3
          for(let i=0;i<3;i++){
             const X=(i-1)*pitch,dy0=dy(X)
             G(X,dy0,.196,0,()=>{
                bay(0,pitch-.102,H*3-.099-dy0,left?14:i===1?14:9,night,steel,i+21,i===1)
                B(0,H*3-dy0+.118,.331,pitch-.224,.056,.092,ivory)
                if(near)B(0,H*3-dy0+.033,.38,pitch-.154,.048,.076,lit)
             })
          }
          for(let i=0;i<4;i++){
             const X=(i-1.5)*pitch
             B(X,H*1.447,.457,.257,H*3.292,.561,0x958775)
             B(X,H*3-.046,.476,.364,.131,.61,pale)
          }
          if(!left){
             sign(16,0,H*3.713,.371,4.821,.559)
             B(0,H*3.05,.681,span+.541,.126,1.173,0xb1ab9a)
          }
       })
    }
    shop(218.994,west,true,32.25,21.563)
    shop(east,265.784,false,46.147,21.508)
    B(254.931,16.737,37.808,9.09,9.422,16.609,pale)
    B(254.946,21.511,37.806,9.072,.143,16.564,ash)
 }
 function blockfronts(){
   if(name==='libraryEast'){
     k.phases(
        function pershingArch(){front(41.22,90.863,PI,38.49,(w,y,h)=>pershing(w,y,h-18.27,7,1))},
        function parkArch(){front(21.889,120.76,-Q,59.597,(w,y,h)=>pershing(w,y,h-18.27,11,0))},
        function rearArch(){front(41.16,150.646,0,38.42,(w,y,h)=>pershing(w,y,h-18.27,7,26))},
        function chaninNorth(){front(126.33,90.956,PI,37.191,(w,y,h)=>artDeco(w,y,h,7,5))},
        function chaninEast(){front(144.971,120.821,Q,59.568,(w,y,h)=>artDeco(w,y,h,11,27))},
        function chaninSouth(){front(118.43,150.716,0,52.92,(w,y,h)=>artDeco(w,y,h,9,5))}
     )
     k.phases(function chaninCrown(){
       if(near)for(const x of [117.8,134.4])for(let i=0;i<14;i++){
         const z=101.1+i*3.007
         B(x,152.62,z,.428,76.74,.388,beige)
         B(x,194.39,z,.618,7.64,.591,pink)
       }
       if(near)for(const z of [101.1,140.19])for(let j=1;j<=5;j++)B(117.86+j*2.735,154.3,z,.386,81.74,.472,beige)
     })
   }
   if(name==='graybar'){
     if(window.ChryslerStreet)window.ChryslerStreet.build(k,near)
     else{
        front(103.755,60.007,0,82.343,grand)
        front(145.007,28.408,Q,62.557,(w,y)=>shops(w,y,5.933,11,[7,14,10],gun,silver,8))
     }
     k.phases(graybar)
   }
   if(name==='socony'){
     front(232.26,90.891,PI,127.46,(w,y,h)=>socony(w,y,h,13))
     front(168.404,120.673,-Q,59.24,(w,y,h)=>socony(w,y,h,14))
     front(296.061,120.692,Q,59.22,(w,y,h)=>socony(w,y,h,null))
     front(232.239,150.489,0,127.47,(w,y)=>shops(w,y,5.21,21,[27,40,37,4,22,8,17,14,10,13,14,27,29,36,9,13,45,17,22,37,8],gun,silver,null,10,{2:0,9:4,16:5}))
     front(280.96,60.078,0,30.173,(w,y)=>shops(w,y,5.729,5,[8,40,14,17,27],night,silver,12))
     front(296.23,29.7,Q,60.512,(w,y)=>{
       shops(w,y,6.732,11,[29,27,13,17,15,14,40,22,9,41,17],night,steel,28,5,{2:4,4:1,9:7})
       blade(30,-w/11,4.213,.456,4.73);canopy(0,4.753,14.633,1.924,steel,gun)
     })
     front(168.353,-49.57,-Q,34.247,(w,y)=>{
       shops(w,y,5.671,7,[27,37,3,14,22,40,8],gun,silver,15,3,{2:6});blade(37,-w/7,3.733,.455,4.46);canopy(0,4.726,10.827,1.754,steel,gun)
       for(let i=-4;i<=4;i++)B(i*4.132,12.21,.33,.347,23.22,.617,silver)
     })
     k.phases(trylons)
   }
 }

 // An axial walk right through the former Bowery Savings Bank. The hall
 // spans the block. Its office lobby lies west, and the 1933 annex stays a
 // separate footprint so the working shop door on that lot is untouched.
 function bank(){
   if(far){B(76.16,level+7,120.79,31.33,26.1,59.7,beige);return}
   const plaster=lib.sandstone,mosaic=lib.mosaic
   const entrance=(north)=>{
     const z=north?z0:z1,angle=north?PI:0
     G(hx,level,z,angle,()=>{
       const u=north?1:-1
       for(const s of S){
         const edge=u===s?18.67:12.74,w=edge-4.098,x=s*(edge+4.098)/2
         B(x,8.175,-.775,w,23.75,1.552,plaster)
         B(x,1.291,.064,w+.042,3.812,.243,stone)
         B(x,13.44,.078,w+.037,.157,.303,pink)
         B(x,3.391,.097,w+.052,.151,.302,cream)
         B(x,3.638,.088,w+.063,.245,.283,umber)
         const j=x+s*.387
         const lobby=s===u
         if(lobby){
           const drop=ground(hx-u*16.095,z)-level
           G(u*15.713,drop,.152,0,()=>{
             bay(0,4.341,4.783,14,bronze,gun,52,true)
             sign(north?4:21,0,5.138,.213,4.29,.672)
             B(0,5.567,.166,4.774,.187,.391,cream)
             for(const sign of S)lamp(sign*2.329,2.579,.346)
           })
         }
         for(const h of [.751,8.011,13.929]){
           if(h<1)continue
           for(let j=0;j<3;j++){
             const X=s*(7.364+j*1.741)
             B(X,h,.048,1.411,2.116,.166,night)
             arch(X,h+1.031,.225,.687,.767,.167,.127,cream,11)
             B(X,h-1.154,.173,1.682,.154,.311,cream)
             if(near)for(let j=-2;j<=2;j++)B(X+j*.237,h,.151,.028,2.28,.089,bronze)
           }
         }
         if(near){
           for(let j=0;j<5;j++){
             B(s*(7.265+j*.86),2.097,.224,.723,1.886,.076,ash)
             for(let t=0;t<4;t++)B(s*(7.265+j*.86),1.403+t*.465,.271,.49,.32,.03,stone)
           }
           for(const a of [1.13,4.14,6.77])roundel(s*6.311,a,.219,.31,copper)
         }
       }
       // Only the arch gap needs a lintel. The two side piers are full height.
       B(0,18.121,-.874,8.242,3.882,1.642,plaster)
       B(u*2.954,17.652,.016,31.376,.411,.761,beige)
       B(u*2.954,17.343,.174,31.376,.134,.59,cream)
       for(let j=0;j<17;j++){
         const x=(j-8)*1.812+u*2.954
         B(x,18.392,.109,1.239,1.162,.137,night)
         arch(x,18.965,.274,.615,.58,.146,.19,beige,9)
         B(x+.779,18.573,.205,.143,1.927,.194,cream)
       }
       arch(0,10.036,.022,4.103,4.16,.104,1.897,plaster,40,16.303)
       for(let n=0;n<6;n+=near?1:3){
         const C=[umber,cream,gold,stone,copper,beige][n],r=4.111+n*.268
         arch(0,10.037,.268+.05*n,r,r+.063,.274,.252,C,34)
         for(const s of S)vase(s*(r+.143),.189+.051*n,-.341+n*.019,10.398,.117,C)
       }
       // Bronze and amber fanlight spans the real opening. Visitors pass
       // below the transom between the two stationary open door leaves.
       for(const s of S){
         B(s*2.883,1.99,-.316,2.432,6.31,.331,bronze)
         B(s*2.887,1.957,-.118,2.11,4.68,.087,night)
         B(s*2.887,1.957,-.067,1.951,4.43,.029,0x725534)
         B(s*1.756,2.211,-.946,.096,4.468,1.576,bronze)
         B(s*1.757,2.261,-.977,.144,3.913,1.32,gun)
         for(const y of [.076,1.16,2.651,4.194])B(s*1.752,y,-.971,.216,.078,1.54,gold)
         B(s*1.811,2.265,-.204,.197,4.536,.267,gold)
         if(near){
           for(let j=0;j<6;j++)B(s*(1.991+j*.359),2.175,.005,.04,4.274,.054,bronze)
           lamp(s*5.916,3.777,.617)
         }
       }
       B(0,4.783,-.257,8.187,.778,.544,bronze)
       sign(north?23:2,0,4.779,.031,6.274,.673)
       B(0,7.625,-.425,8.223,5.033,.179,0x524832)
       roundel(0,10.014,-.304,4.104,0x493d2f,.198,44)
       if(near)for(const side of S){
         const V=side>0?-.219:-.544
         for(let j=-5;j<=5;j++){
           const x=.727*j
           const h=10.013+sqrt(4.105**2-x*x)
           B(x,(5.127+h)*.5,V,.096,h-5.127,.13,bronze)
         }
         for(let j=1;j<6;j++)B(0,5.079+j*.981,V,8.218,.066,.122,gold)
         arch(0,10.028,V+.099,3.48,3.482,.161,.09,gold)
       }
       if(near)for(let i=0;i<36;i++){
         const a=(i+.5)*PI/36
         B(cos(a)*5.547,10.047+sin(a)*5.624,.571,.271,.078,.082,cream,0,0,a)
         roundel(cos(a)*4.67,10.047+sin(a)*4.724,.526,.067,gold,.12,7)
       }
       if(north){
         B(0,-.136,.683,4.87,.142,1.354,ash)
         B(0,-.049,.239,4.828,.098,.554,stone)
       }
     })
   }
   k.phases(function northDoors(){entrance(true)},function southDoors(){entrance(false)},function nave(){
     const y=level
     B(63.59,y+7.934,120.8,6.238,24.21,56.58,ash)
     for(const s of S)B(hx+s*12.591,y+7.95,120.798,.878,24.263,57.85,plaster)
     if(!near){B(hx,level-.735,120.774,24.91,1.45,59.74,beige);return}
     for(let i=0;i<10;i++){
       const h=level-i*.1493
       B(hx,h-.214,147.622+.316*i,4.82,.411,.326,beige)
       B(hx,h-.017,147.766+.316*i,4.869,.031,.05,amberStone)
     }
     for(const s of S){
       B(hx+s*7.285,y-1.201,149.04,9.768,2.398,3.167,beige)
       R(hx+s*2.272,y+.874,147.317,hx+s*2.272,y-.575,150.657,.035,bronze,7)
       for(let i=0;i<=4;i++)post(hx+s*2.272,147.456+i*.774,y-.352*i-.144,y+.823-.332*i,.033,bronze,6)
     }
     G(hx,y,120.79,0,()=>eventHall(plaster,mosaic))
   })
 }
 function brickwork(k){
   const t=k.tex(512,512,c=>{
     const r=k.rng(1923),img=c.createImageData(512,512),a=img.data
     for(let j=0;j<a.length;j+=4){
       const n=r()*21;a[j]=191+n;a[j+1]=164+n;a[j+2]=133+n;a[j+3]=255
     }
     c.putImageData(img,0,0)
     for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
       const x=i*128+j%2*64,y=j*64
       c.fillStyle='rgba(72,54,39,'+r()*.155+')';c.fillRect(x,y,128,64)
       c.strokeStyle='#59442b61';c.lineWidth=1.41;c.strokeRect(x,y,128,64)
       c.strokeStyle='#fff6d168';c.lineWidth=.84;c.strokeRect(x+1,y+1,127,63)
     }
   },true)
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.246,.246)
   return new T.MeshStandardMaterial({map:t,roughness:.893,emissive:0x352717})
 }
 // Three variants of a geometric mosaic, picked out in small tesserae.
 function tessera(k){
   const t=k.tex(1152,576,c=>{
     const r=k.rng(1910),img=c.createImageData(1152,576),a=img.data
     const palette=[[66,48,32],[222,171,81],[170,117,60],[89,65,43],[63,96,88],[133,59,36],[179,144,88],[193,164,117],[88,94,99]]
     // Preserve panel-major RNG ordering and upload once. The strips
     // share one image and are discarded together on a cancelled visit.
     for(let panel=0;panel<3;panel++)for(let row=0;row<192;row+=16)k.phases(function tesserae(){
       for(let j=row;j<row+16;j++)for(let i=0;i<128;i++){
         const x=(i-64)/64,y=(j-89)/64,d=hypot(x,y),theta=atan2(y,x)
         const a1=abs(sin(theta*(panel+3)+.38)),f=d-.4-.113*a1
         const m=abs(sin(x*13+sin(y*7))*cos(y*13+sin(x*7)))
         let col=abs(x)>.91||y>1.457?2:abs(x)>.836?i%3?1:0:abs(f)<.052?1:d<.63?4+panel:m>.65?5:m>.45?2:7
         if(d<.356){
           col=d<.11?1:abs(d-.332)<.025?1:d<.267-.121*a1?6:a1>.47?8:3
         }else if(d<.746&&d>.598)col=d<.619||d>.71||sin(theta*24)>.102?1:3
         if(y>.744)col=(i%21<2||j%19<2)?6:m>.46?5:4
         const rgb=palette[col],intensity=(.79+r()*.31)*(.584+.416*Math.cos(x))
         for(let v=0;v<3;v++)for(let u=0;u<3;u++){
           const pos=((j*3+v)*1152+panel*384+i*3+u)*4
           for(let q=0;q<3;q++)a[pos+q]=rgb[q]*intensity*(u&&v?1:.81)
           a[pos+3]=255
         }
       }
     })
     k.phases(function mosaicPanel(){c.putImageData(img,0,0)})
   },true)
   return new T.MeshBasicMaterial({map:t,color:0xd0beb0})
 }

 // Warm bounced light and polished stone. The floor projects into the
 // clerestory grid and the six lantern positions without a second scene pass.
 function finish(style){
   if(lib[style])return lib[style]
   const m=new T.MeshBasicMaterial({vertexColors:true})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>style+'-42bank'
   m.onBeforeCompile=q=>{
     const pre='varying vec3 bsPoint,bsNormal;\n'
     q.vertexShader=pre+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       bsPoint=(modelMatrix*vec4(position,1.)).xyz;
       bsNormal=mat3(modelMatrix)*normal;
     `)
     q.fragmentShader=pre+`
       float bsHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1035);q+=dot(q,q.zxy+32.8);return fract((q.x+q.y)*q.z);}
       float bsNoise(vec2 p){
         vec2 f=fract(p),v=floor(p); f=f*f*(3.-2.*f);
         return mix(mix(bsHash(v),bsHash(v+vec2(1.,0.)),f.x),mix(bsHash(v+vec2(0.,1.)),bsHash(v+1.),f.x),f.y);
       }
       vec3 ledger(vec3 v){
         return vec3(dot(v.xz,vec2(.998032,-.0627054)),v.y,dot(v.xz,vec2(.0627054,.998032)));
       }
     `+q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 p=ledger(bsPoint-vec3(-83.56286,17.16,-3912.32479))-vec3(79.15,0.,120.79);
       vec3 V=normalize(ledger(bsPoint-cameraPosition)),N=normalize(ledger(bsNormal));
       float x=abs(p.x),z=abs(p.z),wallDistance=12.14-x;
       float west=abs(mod(p.z+5.,10.)-5.);
       float pool=1./(1.+.053*pow(abs(x-6.72),2.)+.044*west*west);
       float entrance=exp(-.19*max(0.,29.85-z)-.215*x);
       vec3 bounce=vec3(.86,.63,.4)*(.295+.48*pool+.066*N.y);
       bounce+=vec3(.94,1.05,1.17)*(entrance+.029);
       float shine=pow(max(0.,dot(reflect(V,N),normalize(vec3(-.5,.77,.26)))),12.);
       float grain=bsHash(floor((p.xz+p.y)*251.));
       ${style==='parquet42'?`
         vec2 g=mat2(.707,-.707,.707,.707)*p.xz*.828;
         vec2 f=abs(fract(g)-.5);
         float grout=.68*smoothstep(.476,.499,max(f.x,f.y));
         float veins=bsNoise(p.xz*4.+bsNoise(p.xz*1.41)*2.74);
         float inlay=1.-smoothstep(.005,.021,min(abs(abs(x-3.2)-.18),abs(x-10.41)));
         float gem=1.-smoothstep(.049,.064,length(f));
         vec3 tile=mix(vec3(.544,.483,.398),vec3(.722,.654,.521),bsHash(floor(g)));
         tile*=.904+.156*veins+.041*grain;
         tile=mix(tile,vec3(.069,.043,.028),max(max(gem,inlay),grout*.63));
         float table=length(vec2(x-7.64,abs(mod(p.z+4.79,10.)-5.)));
         tile*=.63+.37*smoothstep(.88,2.389,table);
         tile*=.68+.32*smoothstep(.2,1.76,wallDistance);
         float lampScale=9.6/max(.033,-V.y);
         vec2 virtualLight=p.xz+V.xz*lampScale;
         float reflection=0.;
         for(int i=-1;i<=1;i++){
           vec2 d=vec2(abs(virtualLight.x)-5.81,virtualLight.y-15.*float(i));
           reflection+=1./(1.+.257*dot(d,d));
         }
         vec2 windowPoint=p.xy+vec2(V.x,-V.y)*(29.23-sign(V.z)*p.z)/max(.05,abs(V.z));
         float sky=.24*exp(-.07*windowPoint.x*windowPoint.x-.019*pow(abs(windowPoint.y-6.),2.));
         outgoingLight=tile*bounce+vec3(.93,.611,.283)*reflection*(.231+.102*veins)+sky*vec3(.88,.949,1.);
       `:style==='marble42'?`
         vec2 loc=p.xz*1.56+p.y*vec2(.421,.78);
         float vein=bsNoise(loc*3.1+bsNoise(loc*6.13)*2.93);
         float line=pow(1.-abs(vein-.442),19.);
         vec3 polish=.163*vec3(.76,.581,.352)*line+.172*vec3(.963,.822,.571)*shine;
         outgoingLight=outgoingLight*(.72+.58*vein)*bounce+polish+vec3(.13,.073,.044)*pow(max(0.,dot(reflect(V,N),normalize(vec3(-sign(p.x),.8,.4)))),12.);
       `:`
         vec2 faceP=abs(N.x)>.7?p.zy:p.xy;
         vec2 pattern=faceP/vec2(1.08,.52);pattern.x+=.5*mod(floor(pattern.y),2.);
         vec2 m=fract(pattern);
         float chisel=1.-smoothstep(.001,.031,min(m.x,m.y));
         outgoingLight*=bounce*(.864+.113*bsHash(floor(pattern))+.081*grain-.173*chisel);
       `}
       #include <opaque_fragment>
     `)
   }
   return lib[style]=m
 }
 function eventHall(plaster,mosaic){
   const marble=finish('marble42'),stonewall=finish('sand42'),floorMap=finish('parquet42')
   let tone=new T.Color(),gBox=new T.BoxGeometry()
   function color(g,tint,m,mat){
     const count=g.attributes.position.count
     const attr=g.attributes.color||new T.BufferAttribute(new Float32Array(count*3),3)
     tone.setHex(tint)
     for(let i=0;i<count;i++)attr.setXYZ(i,tone.r,tone.g,tone.b)
     g.setAttribute('color',attr)
     k.add(g,m,mat)
   }
   function box(x,y,z,w,h,d,tint,m=stonewall){
     color(gBox,tint,m,tmp.makeScale(w,h,d).setPosition(x,y,z))
   }
   const colors=[0x873f33,0x244331,0xa9977b,0x8e3623,0x415641,0x542823]
   box(0,-.239,-1.582,24.423,.477,56.523,cream,floorMap)
   B(0,19.987,0,24.56,.614,59.384,umber)
   for(const s of S){
     box(12.128*s,10,0,.293,20,58.21,beige)
     box(11.787*s,.744,0,.486,1.485,57.329,0x3c2c23,marble)
     box(11.693*s,1.447,0,.812,.153,57.311,sandstone)
     box(11.769*s,14.423,0,.808,.394,57.324,cream)
     box(11.584*s,15.021,0,.758,.204,57.533,umber)
     for(let j=0;j<6;j++){
       const z=-25+j*10,x=11.459*s
       const shaft=new T.LatheGeometry([[.511,0],[.491,.156],[.48,1.2],[.431,6.737],[.457,6.951]].map(([r,y])=>new T.Vector2(r,y)),16)
       color(shaft,colors[j],marble,tmp.makeTranslation(x,.571,z))
       box(x,.238,z,1.232,.462,1.208,beige)
       post(x,z,.431,.672,.579,stone,12)
       post(x,z,7.415,7.742,.581,stone,12)
       for(let n=0;n<8;n++){
         const a=n*PI/4
         R(x+.414*cos(a),7.586,z+.415*sin(a),x+.626*cos(a),8.062,z+.626*sin(a),.123,beige,6)
       }
       box(x,8.171,z,1.471,.248,1.446,cream)
       box(x,8.415,z,1.66,.269,1.65,stone)
       box(x,15.481,z,.855,3.713,1.366,beige)
     }
     for(let j=0;j<5;j++){
       const z=-20+j*10
       G(s*11.801,0,z,-s*Q,()=>{
         const which=(s+j+3)%3,uv=sheet.attributes.uv
         for(let i=0;i<4;i++)uv.setXY(i,(which+(i%2?.998:.002))/3,i>1?0:1)
         k.add(sheet,mosaic,tmp.makeScale(9.02,11.677,1).setPosition(0,7.45,.063))
         arch(0,8.455,.21,4.518,4.52,.051,.09,beige,24,13.97)
         arch(0,8.447,.556,4.506,4.498,.41,.493,cream,30)
         arch(0,8.447,.612,4.325,4.337,.154,.42,umber,30)
         for(let n=0;n<22;n++){
           const a=(n+.5)*PI/22
           B(4.727*cos(a),8.446+4.727*sin(a),.616,.361,.036,.105,copper,0,0,a)
         }
         B(0,2.96,.142,5.656,2.46,.113,bronze)
         for(let a=-8;a<=8;a++)B(a*.306,2.954,.225,.133,2.282,.143,stone)
         for(let a=-2;a<=2;a++)B(0,2.954+a*.47,.279,5.382,.072,.093,cream)
         for(let n=-2;n<=2;n++){
           box(n*1.644,16.627,.138,1.291,2.731,.141,0x5f4832)
           B(n*1.644,16.281,.236,.936,1.448,.081,0xc79357)
           arch(n*1.644,17.019,.321,.47,.472,.08,.118,cream,10)
         }
         for(const t of S){
           lamp(t*3.888,3.766,.468)
           box(t*3.882,5.447,.191,.33,6.089,.165,beige)
         }
       })
     }
     // Interior returns and backlit grilles over the bronze entrance leaves.
     G(0,0,s*28.81,s>0?PI:0,()=>{
       for(const t of S){
         box(t*8.019,9.127,-.173,7.871,21.25,.999,stone)
         for(let j=0;j<3;j++){
           const x=t*(5.36+j*2.568)
           box(x,8.85,.484,.23,20.932,.313,beige)
           lamp(x,3.714,.613)
           B(x,10.492,.697,1.924,4.713,.114,bronze)
           B(x,10.492,.764,1.72,4.48,.044,umber)
           for(let n=-3;n<=3;n++)B(x+n*.227,10.49,.81,.041,4.456,.046,gold)
           for(let n=-4;n<=4;n++)B(x,10.492+n*.469,.831,1.757,.054,.052,gold)
           roundel(x,10.492,.893,.593,bronze)
           roundel(x,10.492,.947,.438,gold)
           roundel(x,10.492,.979,.291,patina)
           arch(x,12.808,.819,.912,.922,.193,.173,cream,12)
         }
       }
       arch(0,10.039,.421,4.111,4.123,.361,.966,stone,32,19.878)
       arch(0,10.039,.56,4.115,4.129,.34,.616,cream,32)
       for(let i=-5;i<=5;i++){
         const x=.71*i
         B(x,7.429,-.33,.041,4.09,.04,gold)
       }
       for(let i=-3;i<=3;i++){
         const x=i*2.73
         box(x,17.334,.54,2.387,1.813,.282,0x8b623a)
         for(let j=-3;j<=3;j++)B(x+j*.263,17.282,.716,.045,1.569,.111,gold)
         arch(x,18.096,.784,1.121,.731,.117,.151,cream,12)
       }
       box(0,15.375,.547,8.415,.723,.23,umber)
       sign(3,0,15.378,.673,8.18,.693)
     })
   }
   // Painted wood coffers and a twelve-panel amber skylight.
   for(let i=-4;i<=4;i++){
     const x=i*2.571
     B(x,19.31,0,.394,.654,58.633,barkWood)
     B(x,18.944,0,.441,.102,58.633,bronze)
   }
   for(let j=-9;j<=9;j++){
     const z=j*3.021
     B(0,19.372,z,24.183,.494,.477,umber)
     B(0,19.091,z,24.11,.118,.551,gold)
   }
   for(let j=-9;j<9;j++)for(let i=-4;i<4;i++){
     const x=(i+.5)*2.571,z=(j+.5)*3.021
     if(abs(z)<9.05&&abs(x)<5.19)continue
     box(x,19.445,z,2.114,.304,2.513,0x503926)
     post(x,z,19.125,19.301,.394,bronze)
     post(x,z,19.081,19.135,.218,gold)
   }
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
     const x=(i-1)*3.423,z=(j-1.5)*4.5
     B(x,18.833,z,3.363,.112,4.382,warm)
     for(const s of S){
       B(x+1.52*s,18.751,z,.039,.054,4.349,gold)
       B(x,18.748,z+2*s,3.301,.052,.057,gold)
     }
   }
   for(const s of S)for(let j=-1;j<=1;j++){
     const x=s*5.808,z=j*15
     post(x,z,8.696,19.119,.055,gold)
     for(let tier=0;tier<3;tier++){
       const y=8.907+tier*1.281,r=1.788-tier*.49,n=16-tier*4
       for(let i=0;i<n;i++){
         const a=TW*i/n,b=TW*(i+1)/n,U=x+r*sin(a),V=z+r*cos(a)
         R(U,y,V,x+r*sin(b),y,z+r*cos(b),.064,gold,6)
         if(!(i%2))R(U,y,V,x,y+2.812,z,.018,bronze,4)
         post(U,V,y+.023,y+.465,.069,warm,6)
         post(U,V,y-.116,y+.058,.111,umber,6)
       }
       post(x,z,y-.18,y+.217,r*.168,bronze,8)
     }
   }
   // Banquet settings flank a broad clear centre aisle.
   for(const s of S)for(const z of [-19.79,-9.79,.21,10.21,20.21]){
     const x=s*7.64
     post(x,z,.041,.731,1.162,0xcebca1,20)
     post(x,z,.729,.795,1.237,0xf1e3cc,24)
     post(x,z,.791,1.339,.079,bronze,8)
     for(let j=0;j<8;j++)G(x,0,z,j*PI/4,()=>{
       B(0,.516,1.548,.452,.082,.429,0x8a3326)
       for(const t of S){
         post(t*.196,1.754,.017,1.061,.022,gold,5)
         post(t*.184,1.372,.015,.483,.023,bronze,5)
       }
       B(0,.875,1.748,.389,.287,.061,umber)
       B(0,.894,1.785,.284,.171,.042,bronze)
       post(0,.907,.796,.82,.15,ivoryStone,10)
       post(.2,.958,.801,.926,.022,bronze,5)
       post(.2,.958,.926,1.014,.053,0xcab99b,7)
       post(0,.214,1.31,1.49,.054,warm,5)
       E(.127,1.263,.14,.116,.112,.126,j%3?0x965140:0xe6c3a1)
     })
   }
 }

 G(X,0,Z,A,()=>{
   for(const id of bins)k.phases(function elevations(){cladding(id)})
   if(!far)k.phases(blockfronts)
   if(name==='libraryEast'){
     if(!far&&!lib.sandstone)k.phases(function masonry(){lib.sandstone=brickwork(k)})
     // Only the walkable event hall has a mosaic. Avoid the full interior
     // paint when the facade is visible well outside the walkable block.
     if(near&&!lib.mosaic){
       const panel=tessera(k)
       k.phases(function hangPanel(){lib.mosaic=panel})
     }
     k.phases(bank)
   }
 })
}
})()
