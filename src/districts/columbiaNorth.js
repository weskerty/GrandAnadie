'use strict'
// Upper campus courts between Broadway and Amsterdam, centred on Low.
// See research/columbia.md for the source plan and circulation model.
;(()=>{
const south=window.ColumbiaSouth,low=window.Landmarks?.columbia
if(!south||!low||!window.CityRowIds?.westBroadway?.length)return
const wingBins=['1082159','1084457','1084458','1084459','1084460','1084464','1084465','1084466','1084467']
const {PI,cos,sin,hypot,max,min,abs,round,sqrt}=Math,D=[-1,1],tau=PI*2
const {grade}=low,deck=5.21,sat=u=>max(0,min(1,u))
const chalk=0xede4d3,ash=0xdcd2c3,stone=0xc1b4a0,sand=0xc5ac8b,pale=0xfff9ef,
      iron=0x24251f,oak=0x654537,steel=0x887e72,brass=0xb09c69,bronze=0x4c392e,slate=0x393b3c,
      red=0x8f4b3d,brick=0x9d5946,roof=0x729689,edge=0x4a6e62,blue=0x303d46
const Cut=1,Brick=2,Paving=3,Pavers=4,Turf=5,Copper=7
// Name, centre, length, depth, ridge above the upper entrance, heading,
// number of bays, face brick, portico depth, column diameter.
const halls=[
 ['KENT',86.51,79.951,62.64,16.689,27.47,0,15,0x924d3c,3.874,1.062],
 ['DODGE',-86.361,80.003,62.64,16.939,26.531,0,15,0x945442,1.421,.99],
 ['PHILOSOPHY',109.073,39.425,45.221,17.354,25.839,PI/2,11,0x915448,0],
 ['FAYERWEATHER',109.2,-40.79,45.66,16.789,24.899,PI/2,11,0x8f4938,0],
 ['AVERY',63.871,-40.821,45.246,17.061,25.76,PI/2,11,0x944d3d,2.146,.99],
 ['LEWISOHN',-108.804,39.139,44.4,17.491,24.77,-PI/2,11,0x904e40,0],
 ['MATHEMATICS',-109.042,-40.56,45.454,17.079,24.53,-PI/2,11,0x8b4736,0]
]
const lamps=[],grove=[],seats=[],beds=[],boxwood=[]
for(const s of D){
  for(const z of [-50.3,-36.63,-21.9,-6.31,12.5,24.8,38.06])lamps.push([s*42.42,z])
  for(const x of [48.18,58.3])lamps.push([s*x,-3.748],[s*x,2.951])
  for(let z of [-31.6,-26.61,-16.39,9.02,19.44])seats.push([s*49.367,z,-s*PI/2])
  for(let z of [-27.94,-10.196,9.51,18.71])grove.push([s*49.586,z,10.97,3.688,6])
  for(let a of [-1,1]){
    const z=a*3.041-.394
    boxwood.push([s*45.27,z,s*60.03,z,.713,.426])
    if(s>0)boxwood.push([60.03,z,64.29,z,.647,.514])
    else boxwood.push([-60.14,z,-60.14,a*7.331-.394,.793,.487])
  }
  for(let x of [69.77,80.63,91.73]){
    lamps.push([s*x,64.692])
    grove.push([s*x,54.37,9.1,3.797,2])
  }
}
for(let x of [-94.4,-78.11,-63.21]){
  for(let z of [-26.11,-52])grove.push([x,z,12.06,4.452,1])
  seats.push([x,-37.33,PI],[x,-44.28,0])
}
for(let x of [76.89,92.331]){
  for(let z of [-49.47,-24.78,21.11,46.71])grove.push([x,z,11.257,4.319,1])
}
grove.push([-57.69,15.181,10.476,3.47,6],[57.318,11.2,9.938,3.968,1],
 [59.417,-13.2,9.487,3.442,34],[-61.4,-9.89,9.84,3.272,34],[84.73,31.57,13.434,5.371,6])
for(const s of D)beds.push([s<0?-64.55:45.344,-12.78,s<0?-45.344:64.55,-2.619],
 [s<0?-64.55:45.344,1.761,s<0?-45.344:64.55,12.56])
beds.push([-97.761,-56,-54.663,-43.337],[-97.761,-38.288,-54.663,-17.461],[-96.47,16.887,-45.311,43.457],
 [-96.47,49.005,-55.411,61.78],[-96.477,-13.226,-69.321,-10.983],[-96.26,9.31,-69.74,12.812],
 [45.311,-55.641,52.47,-17.461],[45.311,16.997,69.821,21.684],[72.021,17.487,95.989,36.87],
 [72.295,42.069,96.261,61.375],[76.422,-55.821,96.232,-43.22],[76.411,-38.015,96.34,-17.45],
 [54.641,48.938,71.087,61.375])
boxwood.push([45.631,20.719,67.411,20.719],[45.849,43.109,68.753,43.109],
 [-56.429,-37.914,-83.276,-37.914],[-88.733,-37.914,-97.163,-37.914],
 [-96.149,-43.878,-88.43,-43.878],[-83.81,-43.878,-55.413,-43.878],
 [-96.726,17.347,-69.929,17.347],[-64.63,17.347,-45.759,17.347],
 [-96.129,42.898,-69.617,42.898],[-65.258,42.898,-45.789,42.898],
 [72.234,36.31,81.31,36.31],[85.44,36.292,95.389,36.292],[74.23,42.433,94.69,42.433])
// Thresholds and stone steps provide the continuation of low.walk.
// The two open porches remain accessible all the way to the doors.
const thresholds=halls.map(([name,x,z,w,d,H,a,n,brick,porch])=>{
 const c=round(cos(a)),s=round(sin(a)),half=porch?1.875*(w-2.52)/n:2.79
 const u=x-d*s*.5,v=z-d*c*.5
 return {u,v,c,s,half,r:porch?porch+.813:1.861}
})
function walk(x,z){
 const a=abs(x)
 if(a>43.776&&a<120){
   if(x>43.92&&x<71.931&&z>20.31&&z<44.953){
     const u=(x-58.136)*.999928-(z-32.927)*.012,v=(z-32.927)*.999928+(x-58.136)*.012
     let d=abs(u)<1.418&&v<0?9.877+v:abs(v)<1.418&&u<0?11.422+u:abs(v-.814)<1.418&&u>0?11.448-u:-3
     if(d> -2.175&&d<.075)return deck+.799*sat((d+2.175)/1.324)
   }
   if(z<-34||z>33){
     for(let j=0;j<thresholds.length;j++){
       const {u,v,c,s,half,r}=thresholds[j]
       const d=(u-x)*s+(v-z)*c
       if(d>=r||d<-.153||abs((u-x)*c-(v-z)*s)>=half)continue
       const h=grade(x,z)
       return h+(grade(u,v)+.304-h)*sat((r-d)/.754)
     }
   }
 }
 if(z< -11||z>11)return null
 if(x<-60.147&&x>-69.477&&abs(z+.52)<5.27)return deck+2.174*sat((-x-60.147)/6.14)
 if(x>64.781&&x<69.823&&abs(z+.394)<5.72)return deck+.091*sat((x-64.781)/.365)
 return null
}
function porch(x,z){
 if(abs(z)>13)return false
 if(x>64.484&&x<109.27){
   const u=abs(z+.394),v=86.329-x
   if(u>5.57&&u<9.24&&v>16.3&&v<20.459)return true
   if(abs(v-20.188)<.491&&(abs(u-1.827)<.472||abs(u-5.386)<.482))return true
   if(v> -17.044&&v<17.112&&u<8.224||abs(v)<6.021&&u<12.572)return true
   if(hypot(u,v+16.538)<6.226)return true
 }
 if(x< -59.844&&x> -100.11){
   const u=abs(z+.52),v=x+86.449
   if(u<7.125&&v<17.272&&v>-13.461||abs(v)<7.355&&u<9.117)return true
   if(abs(u-1.978)<.16&&v>20.128&&v<26.078)return true
   if(u<5.922&&u>4.883&&v>16.614&&v<26.423)return true
   if(abs(v-19.641)<.588&&(abs(u-1.828)<.62||abs(u-5.485)<.626))return true
 }
 return false
}
function block(x,z){
 const a=abs(x)
 if(x>55.083&&x<117.97&&z>71.355&&z<88.392)return true
 if(a<41.936||z>71.626||z< -56.628)return false
 if(porch(x,z))return true
 if(x>44.1&&x<46.95&&abs(abs(z-33.065)-1.235)<.13||z>20.892&&z<23.057&&abs(abs(x-58.019)-1.235)<.13)return true
 if(x>89.19&&x<91.361&&abs(z-39.421)<1.206)return true
 if(x>76&&x<97&&z>66.347){
   const u=abs(x-86.51)
   if(z>71.257||z>68.08&&u>=7.539&&u<7.832)return true
   if(abs(z-68.418)<.591&&(abs(u-2.098)<.626||abs(u-6.29)<.623))return true
 }
 if(x>52.476&&x<55.604&&abs(z+40.821)<8.344){
   const u=abs(z+40.821)
   if(abs(x-53.651)<.643&&(abs(u-2.043)<.644||abs(u-6.097)<.645))return true
 }
 if(x> -94&&x< -78&&abs(z-70.806)<.651){
   const u=abs(x+86.361)
   if(abs(u-2.086)<.641||abs(u-6.261)<.631)return true
 }
 for(let [u,v] of lamps)if(abs(x-u)<.21&&abs(z-v)<.21)return true
 for(let [u,v] of grove)if(abs(x-u)<.365&&abs(z-v)<.365)return true
 for(let [u,v,r] of seats)if(abs(x-u)<(r%PI?.411:1.156)&&abs(z-v)<(r%PI?1.156:.411))return true
 for(let [u,v,p,q,,w=.471] of boxwood)if(x>=min(u,p)-.03&&x<=max(u,p)+.03&&abs(z-v)<w+.07||
   abs(x-u)<w+.07&&z>=min(v,q)&&z<=max(v,q))return true
 return false
}

// The College Walk buildings show basement sash windows to 116th St.
// Their principal entrances are one floor higher on the inner courts.
function hall(g,row){
 const {X,R,group,near,far,pane,sash,arch,sign,lathe}=g
 const [name,x,z,w,d,H,a,n,brick,porch,diameter]=row
 const y=grade(x-d*.5*sin(a),z-d*.5*cos(a))-.08
 const eave=H-2.214,tall=!!porch,arcade=name==='PHILOSOPHY'
 const pitch=(w-2.52)/n
 group(x,y,z,a,()=>{
   X(0,(eave-8.153)*.5,0,w,eave+8.153,d,brick,Brick)
   X(0,-3.921,0,w+.156,9.531,d+.155,ash,Cut)
   X(0,.815,0,w+.394,.253,d+.393,stone)
   south.copperRoof(g,w,d,H)
   if(name==='FAYERWEATHER'){
     X(.017,H+1.297,.121,9.683,3.11,6.149,brick,Brick)
     X(.017,H+2.961,.121,10.019,.293,6.419,stone)
   }
   if(far)return
   for(const s of D){
     X(s*(w*.5-4.816),H+.544,.939,1.473,2.386,1.944,brick,Brick)
     X(s*(w*.5-4.816),H+1.801,.939,1.663,.214,2.141,ash)
     for(const t of D){
       const cx=s*(w*.5-.311),cz=t*(d*.5-.322)
       X(cx,eave*.493,cz,.831,eave-.379,.853,ash,Cut)
       if(near)for(let j=0;j<11;j++)X(cx-s*.061,1.302+j*1.879,cz-t*.073,1.046,.413,1.061,stone)
     }
   }
   const base=tall?7.779:5.682,rows=tall?3:4,storey=(eave-.964-base)/rows
   for(const [h,t,b,c] of [[base,.351,.324,chalk],[base+.257,.093,.197,stone],
       [base+storey*(rows-1),.221,.258,ash],[eave-1.139,.242,.438,ash],[eave-.88,.148,.564,chalk]]){
     X(0,h,0,w+t,b,d+t,c)
   }
   if(near)X(0,-.186,0,w+.343,.49,d+.351,stone)
   const parts=[]
   for(let [u,v,r,width,bays] of [[0,-d*.5,0,w,n],[0,d*.5,PI,w,n],[w*.5,0,-PI/2,d,5],[-w*.5,0,PI/2,d,5]]){
     const front=r===0,apron=front&&tall,gap=(width-2.52)/bays
     const court=front||abs(a)<.01&&u*x<0
     const street=!front&&(abs(a)<.01?r===PI||u*x>0:r===PI&&name!=='AVERY')
     parts.push(function fenestration(){group(u,0,v,r,()=>{
       for(let j=0;j<bays;j++){
         const bay=j-(bays-1)*.5,m=bay*gap,t=abs(bay)
         const monument=apron&&t<1.1
         const centre=front&&t===0
         const wide=court&&(tall||arcade)&&!centre
         const bayWidth=front&&tall?1.907:1.611
         const pairs=front&&!tall&&gap>3.59&&t%3===1
         const id=j*21+round(a*7)+bays
         if(near&&front){
           if(!monument&&j){
             X(m-gap*.5,base*.493,-.12,.391,base-.243,.369,ash,Cut)
             if(!tall)X(m-gap*.5,(eave+base)*.5,-.091,.428,eave-base,.255,stone,Cut)
           }
           for(let i=-1;i<=1;i++)X(m+i*gap/3,eave-.631,-.261,.378,.305,.661,stone)
         }
         for(let i=0;i<rows;i++){
           const yc=base+storey*(i+.5),h=storey*(i===rows-1?.531:.619)
           if(monument&&i===0){
             sash(m,yc,-.009,2.004,h+.566,id+17*i,true)
             continue
           }
           if(pairs){
             sash(m-.639,yc,-.012,1.092,h,id+17*i)
             sash(m+.639,yc,-.012,1.094,h,id+17*i+1)
           }else sash(m,yc,-.004,bayWidth,h,id+17*i,front&&near&&i===0)
           if(near&&i<2){
             X(m,yc+.5*h+.21,-.072,pairs?2.659:bayWidth+.477,.16,.212,ash)
             if(i===0)X(m,yc+.5*h+.352,-.131,pairs?2.842:bayWidth+.718,.131,.45,chalk)
           }
         }
         if(street||!tall&&!front)sash(m,-2.657,-.106,bayWidth,2.777,id)
         if(wide||centre&&(tall||arcade)){
           const radius=arcade&&centre?1.644:1.084
           const spring=base-.97-radius
           if(!centre)sash(m,(spring+.992)*.5,-.129,radius*2,spring-.967,17+id,true)
           if(near){
             R(m,spring,-.163,m,spring,-.295,radius,blue,17)
             arch(m,spring,-.128,radius,radius,.211,.292,chalk)
             X(m,spring+radius+.108,-.29,.443,.497,.51,stone)
             for(const s of D)X(m+s*(radius+.124),(spring+.736)*.5,-.216,.262,spring-.703,.398,ash)
             for(let i=1;i<=3;i++)R(m,spring,-.312,m+radius*cos(i*PI/4),spring+radius*sin(i*PI/4),-.32,.033,steel,5)
           }
         }else if(!centre){
           sash(m,base*.521,-.142,1.811,base*.548,id+3,near&&court)
           if(near)X(m,base*.813,-.114,2.293,.244,.346,ash)
         }
       }
       if(front)entry(g,row,pitch,base)
     })})
   }
   if(g.k.phases&&near)g.k.phases(...parts)
   else for(let part of parts)part()
 })
}

function entry(g,row,pitch,base){
 const {near,X,R,L,pane,arch,sign,lathe}=g
 const [name,x,z,w,d,H,a,n,,depth,diameter]=row
 const tall=depth>0,round=name==='PHILOSOPHY',frame=tall?1.193:1.459
 X(0,2.076,-.191,frame*2,4.127,.241,oak)
 for(const s of D){
   X(s*frame*.502,1.848,-.318,frame*.936,3.043,.118,s<0?bronze:oak)
   pane(s*frame*.5,2.08,-.399,frame*.796,1.965,s+w)
   if(near){
     X(s*frame*.497,.734,-.392,frame*.815,.518,.104,bronze)
     X(s*frame*.497,2.25,-.422,frame*.88,.068,.073,brass)
     R(s*frame*.14,1.176,-.543,s*frame*.14,1.748,-.543,.033,brass,6)
   }
 }
 if(!tall&&!round){
   X(0,5.76,-.364,5.035,1.199,.897,ash,Cut)
   X(0,6.492,-.454,5.351,.344,1.157,chalk)
   arch(0,4.092,-.331,1.32,.481,.241,.54,ash)
   sign(name,name,0,5.822,-.821,3.924,.407)
   for(const s of D){
     R(s*1.934,.351,-.369,s*1.934,5.073,-.369,.352,chalk,near?13:7)
     X(s*1.934,.459,-.305,.927,.645,.938,ash)
     X(s*1.934,5.083,-.33,.923,.405,.947,stone)
     if(near){
       R(s*2.291,.311,-1.548,s*2.291,2.965,-1.548,.057,edge,7)
       L(s*2.291,3.153,-1.548,.222,.241,.222,pale)
     }
   }
 }else if(tall){
   const width=pitch*3.74,front=depth-.716
   const top=name==='KENT'?12.702:12.119
   X(0,top+.76,-depth*.5,width,1.661,depth+.184,ash,Cut)
   X(0,top+1.704,-depth*.5,width+.571,.231,depth+.582,stone)
   X(0,top+1.991,-depth*.5,width+.848,.412,depth+.946,chalk)
   X(0,top+2.253,-depth*.5,width+.907,.147,depth+.924,edge)
   sign(name,name,0,top+.767,-depth-.106,5.542,.605)
   for(let i=-1.5;i<=1.5;i++){
     const cx=i*pitch
     R(cx,.423,-front,cx,top,-front,diameter*.5,chalk,near?18:9)
     X(cx,.539,-front,diameter*1.393,.492,diameter*1.402,ash)
     X(cx,top-.423,-front,diameter*1.465,.731,diameter*1.411,ash)
     if(!near)continue
     lathe(cx,.701,-front,[[.642,0],[.639,.083],[.551,.133],[.609,.181],[.559,.239],[.494,.308]],stone,12)
     for(let i=0;i<12;i++){
       const t=(i+.5)*tau/12,u=cx+diameter*.479*cos(t),v=-front+diameter*.479*sin(t)
       R(u,.911,v,u,top-.774,v,.043,0xe6ddc9,4)
     }
     for(let s of D)L(cx+s*.528,top-.514,-front-.608,.218,.198,.163,chalk)
   }
   if(near){
     for(let j=-18;j<=18;j++)X(j*.409,top+1.422,-depth-.127,.256,.244,.437,stone)
     for(let i=-1;i<=1;i++)X(i*pitch,top-.073,-depth*.53,3.349,.082,depth*.58,stone)
   }
 }
 const front=tall?-depth-.813:-1.861
 for(let i=0;i<3;i++){
   const q=front+.314*i
   X(0,-.573+i*.145,q*.5,tall?pitch*3.751:5.584,1.333,-q-.029,stone,Cut)
 }
 if(near){
   pane(0,3.709,-.336,frame*1.828,.492,8)
   X(0,3.401,-.399,frame*2.211,.098,.261,brass)
   X(0,4.021,-.399,frame*2.237,.108,.294,stone)
 }
}

// The two opposite ends of the crosswalk have dissimilar domes. Earl's
// copper cap sits on an octagonal drum and a high stone plinth.
function earl(g){
 const {k,X,R,L,mesh,group,lathe,sash,sign,near,far}=g
 group(-86.449,deck,-.52,PI/2,()=>{
   function core(){
     X(0,6.838,1.937,13.771,19.64,30.229,brick,Brick)
     X(0,-.719,1.913,13.968,6.287,30.337,ash,Cut)
     X(0,7.542,.049,17.782,17.763,14.403,red,Brick)
     X(0,.197,.049,18.052,4.649,14.581,ash,Cut)
     for(let [h,t,w,d,c] of [[16.268,.549,18.449,14.917,ash],[16.63,.217,18.76,15.151,roof],[9.717,.213,18.03,14.681,stone]]){
       X(0,h,.049,w,t,d,c)
       X(0,h-.109,1.991,w-3.867,t+.031,d+15.856,c)
     }
     for(let i=0;i<4;i++)group(0,0,0,PI/8+i*PI/4,()=>{
       X(0,19.031,0,6.688,5.123,16.063,red,Brick)
       X(0,21.718,0,6.89,.341,16.605,ash)
     })
     lathe(0,0,0,[[8.883,21.841],[9.016,21.996],[8.431,22.221],[7.671,23.144],[6.304,24.349],
       [5.114,25.059],[3.684,25.674],[2.143,26.141],[1.007,26.382]],roof,near?40:18)
     R(0,26.022,0,0,27.664,0,1.146,edge,12)
     lathe(0,0,0,[[1.413,27.571],[1.413,27.798],[1.064,28.007],[.823,28.679],[.308,28.991],[0,29.338]],roof,16)
     if(far)return
     for(let i=0;i<8;i++)group(0,0,0,PI/8+i*PI/4,()=>{
       X(0,17.031,8.092,6.694,.226,.281,ash)
       R(0,19.438,8.074,0,19.438,8.312,1.359,ash,near?22:10)
       R(0,19.438,8.307,0,19.438,8.362,1.083,blue,near?22:10)
       if(near){
         for(let s of D){
           X(2.831*s,19.437,8.168,.371,4.427,.391,ash,Cut)
           X(s*.356,19.455,8.377,.091,1.937,.104,steel)
           X(0,19.467+s*.333,8.398,1.941,.093,.104,steel)
         }
         X(0,26.997,1.128,.566,1.078,.176,blue)
         R(0,22.072,8.712,0,24.384,6.33,.046,edge,5)
         R(0,24.384,6.33,0,25.658,3.743,.047,edge,5)
         R(0,25.658,3.743,0,26.327,1.112,.049,edge,5)
       }
     })
   }
   function portico(){
     const H=2.174
     X(0,16.03,18.582,12.248,1.703,3.791,ash,Cut)
     X(0,16.992,18.61,12.559,.43,4.271,chalk)
     X(0,17.301,18.689,12.772,.227,4.422,edge)
     X(0,1.029,18.536,11.701,2.258,3.681,ash,Cut)
     for(let s of D){
       X(3.169*s,18.55,13.894,7.072,.426,14.111,ash,0,0,0,-s*.373)
       X(3.176*s,18.866,13.899,7.133,.19,14.112,roof,Copper,0,0,-s*.373)
     }
     mesh([-6.34,17.269,20.562,6.34,17.269,20.562,0,19.921,20.562],[0,1,2],0xb6a58d,Cut)
     mesh([-5.289,17.536,20.61,5.289,17.536,20.61,0,19.667,20.61],[0,1,2],red,Brick)
     for(let i=-1.5;i<=1.5;i++){
       const u=i*3.656
       R(u,H,19.641,u,15.367,19.641,.536,ash,near?18:8)
       X(u,H+.29,19.641,1.283,.622,1.304,stone)
       X(u,15.029,19.641,1.33,.553,1.342,chalk)
       if(near){
         lathe(u,H+.572,19.641,[[.624,0],[.623,.142],[.535,.189],[.596,.228],[.531,.265]],chalk)
         lathe(u,14.382,19.641,[[.536,0],[.577,.08],[.639,.317],[.65,.421]],stone)
         for(let j=-1;j<=1;j++)X(u+j*.253,14.864,20.221,.097,.398,.224,chalk)
       }
     }
     if(far)return
     sign('earl','EARL HALL',0,16.067,20.489,5.468,.586,'#675841',0)
     group(0,0,17.074,PI,()=>{
       for(let j=-1;j<=1;j++){
         const x=j*3.648
         sash(x,11.537,-.042,2.132,4.286,j+23,true)
         sash(x,7.682,-.041,2.285,1.031,j+4,true)
         if(j)sash(x,4.536,-.041,2.126,3.942,12+j,true)
         else{
           X(x,4.664,-.106,2.371,4.884,.172,bronze)
           for(let s of D){
             g.pane(s*.534,4.199,-.203,.939,2.274,j+21)
             X(s*.177,3.644,-.242,.044,.81,.088,brass)
           }
           g.pane(x,5.888,-.232,2.112,.853,17)
         }
       }
     })
     for(let i=0;i<15;i++)X(0,H*(i+.5)/15,26.101-i*.40933,10.484,H/15+.016,.423,ash,Cut)
     for(const s of D){
       X(s*5.186,1.471,23.313,.716,.503,6.695,chalk,0,0,.336)
       X(s*5.186,1.167,23.327,.598,.513,6.611,stone,0,0,.336)
       X(s*5.185,.487,26.16,.789,1.122,.592,ash)
       if(near){
         R(s*1.978,.936,26.063,s*1.978,H+.907,20.142,.036,iron,6)
         for(let i=0;i<=4;i++)R(s*1.978,.129+i*.509,25.996-i*1.449,s*1.978,.962+i*.509,25.996-i*1.449,.028,iron,6)
         X(s*6.767,18.043,20.239,.531,.731,.72,chalk)
       }
     }
   }
   function side(){
     if(far)return
     for(let s of D)group(0,0,0,s*PI/2,()=>{
       for(let [x,z] of [[s*-14.117,6.906],[s*-10.177,6.906],[s*-4.531,8.906],
          [0,8.906],[s*4.531,8.906],[s*10.202,6.906]]){
         group(x,0,z,PI,()=>{
           sash(0,5.686,0,1.906,4.551,x,true)
           sash(0,12.637,0,1.789,3.83,x+3,true)
           X(0,14.777,-.088,2.372,.213,.426,ash)
         })
       }
     })
   }
   if(near&&k.phases)k.phases(core,portico,side)
   else{core();portico();side()}
 })
}

// Buell Hall survived from the asylum campus. Its red brick, steep
// slate dormers and twin gables break up the McKim quadrangle.
function buell(g){
 const {X,R,mesh,sash,pane,group,near,far,sign}=g
 const brick=0xb45d40,slate=0x434751
 group(58.136,deck,32.927,.012,()=>{
   X(0,4.112,0,18.41,9.492,17.166,brick,Brick)
   X(0,3.802,0,7.089,9.932,19.705,brick,Brick)
   X(0,3.91,-.003,22.847,9.587,8.022,brick,Brick)
   X(10.191,3.75,2.292,2.577,9.838,12.561,brick,Brick)
   for(let [w,d,z] of [[18.613,17.419,0],[7.259,19.837,0],[23.012,8.154,-.002]]){
     X(0,8.674,z,w,.246,d,stone)
     X(0,4.426,z,w,.205,d,0x7e3a2a)
     X(0,.278,z,w,.628,d,sand,Cut)
   }
   const s=[-1,1]
   for(const i of s){
     X(i*9.636,10.354,.962,4.286,.213,10.347,slate,Copper,0,0,-i*1.012)
     X(i*8.44,10.469,0,4.239,.219,17.643,slate,Copper,0,0,-i*1.085)
     X(0,10.487,i*7.724,16.783,.218,4.227,slate,Copper,0,i*1.086)
   }
   X(0,12.336,0,15.119,.197,13.35,slate)
   X(0,12.29,.97,17.645,.211,10.238,slate)
   for(let [a,d,w] of [[0,9.877,7.288],[PI,9.887,7.286],[PI/2,11.422,8.22],[-PI/2,11.448,8.611]]){
     const side=abs(a)===PI/2,half=w*.5
     group(0,0,side&&a<0?.814:0,a,()=>{
       mesh([-half,8.69,-d,0,12.851,-d,half,8.69,-d],[0,1,2],brick,Brick)
       for(let t of D){
         const r=Math.atan2(4.182,half),c=hypot(4.181,half)
         X(t*half*.5,10.812,2.114-d,c+.427,.374,4.932,slate,Copper,0,0,-t*r)
         X(t*half*.5,10.714,-d-.263,c+.255,.281,.226,ash,0,0,0,-t*r)
       }
       if(far)return
       sash(0,10.128,-d-.027,1.431,1.932,a+3,true)
       for(let j=-1;j<=1;j++){
         const m=j*2.336
         sash(m,6.545,-d,1.117,2.679,j+8+a,true)
         X(m,7.958,-d-.1,1.594,.178,.235,ash)
         if(j||a===PI){
           sash(m,2.634,-d,1.208,2.483,j+5,true)
           X(m,4.051,-d-.117,1.503,.182,.234,ash)
         }else{
           X(0,2.371,-d-.131,1.531,3.242,.186,oak)
           pane(0,2.499,-d-.24,1.192,1.898,15)
           X(0,4.092,-d-.217,1.921,.251,.427,ash)
           for(let i=0;i<5;i++)X(0,-.026+.159*i,-d-1.073+.167*i,2.815,.379,2.217-i*.328,stone,Cut)
           if(near)for(let t of D){
             R(t*1.235,.927,-d-2.056,t*1.235,1.673,-d-.674,.033,iron,6)
             for(let i=0;i<3;i++)R(t*1.235,.209+i*.298,-d-1.989+i*.659,t*1.235,.96+i*.301,-d-1.989+i*.659,.026,iron,5)
           }
         }
       }
       if(side)return
       for(const t of D){
         X(t*5.652,10.024,-7.516,2.274,2.274,2.432,slate)
         X(t*5.652,11.202,-7.519,2.469,.187,2.652,edge)
         for(const j of D){
           const u=t*5.652+j*.452
           sash(u,10.107,-8.762,.697,1.884,15+j)
           for(let h of [2.606,6.554])sash(t*5.957+j*1.421,h,-8.651,1.127,2.534,33+t+j,true)
         }
         X(t*3.977,12.327,-4.321,.918,2.176,1.183,brick,Brick)
         X(t*3.977,13.454,-4.321,1.107,.159,1.299,stone)
       }
     })
   }
   sign('maison','MAISON FRANÇAISE',-1.391,2.485,-9.969,.961,.151,'#e9cfac',PI,'#253633')
 })
}

function court(g){
 if(g.far)return
 const {mesh,X,near}=g
 // Match low.campus' tessellation at the outer ramps and grade breaks.
 const rows=[-58,-55,-52,-48,-44,-40,-34,-28,-22,-16,-10,-4,0,6,12,18,26,32,38,44,48.291,50.963,54.22,60.556,64,67.72,71.59]
 function surface(x,z,u,v,c=0x9e5e4b,f=Pavers,h=.031){
   const xs=[x],zs=[z],P=[],I=[]
   for(let p=-118;p<=118;p+=2)if(p>x&&p<u&&abs(p)>=50)xs.push(p)
   for(let t of rows)if(t>z&&t<v)zs.push(t)
   xs.push(u);zs.push(v)
   for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
     const n=xs.length,o=j*n+i
     P.push(xs[i],grade(xs[i],zs[j])+h,zs[j])
     if(i&&j)I.push(o-n-1,o-1,o,o-n-1,o,o-n)
   }
   mesh(P,I,c,f)
 }
 for(let [x,z,u,v] of beds)surface(x,z,u,v,0x6b8b35,Turf,.061)
 for(const s of D){
   const fill=(x,z,u,v,...styles)=>surface(s<0?-u:x,z,s<0?-x:u,v,...styles)
   fill(31.332,-57.84,35.652,30.77)
   fill(35.674,-2.631,65.02,1.848)
   fill(40.039,-57.843,44.967,-2.657)
   fill(40.039,1.86,44.967,45.62)
   fill(45.012,-17.419,99.684,-12.838)
   fill(45.012,12.597,99.684,16.781)
   fill(45.012,62.43,100.209,66.899)
   fill(95.973,17.231,100.137,62.384)
   fill(96.37,-55.892,100.283,-17.485)
   if(near){
     for(let z of [1.79,-2.581])fill(35.81,z-.09,64.923,z+.09,0xd4c8af,Paving,.062)
     for(let x of [40.134,44.938])fill(x-.081,2.22,x+.081,44.06,0xc9bcac,Paving,.076)
   }
 }
 surface(-97.649,-43.23,-45.009,-38.441)
 surface(45.03,-43.33,55.366,-38.42)
 surface(72.4,-43.09,96.212,-38.142)
 surface(-97.216,43.544,-47.971,48.786)
 surface(-97.26,35.98,-84.729,40.226,0xa35d49,Pavers,.086)
 surface(39.251,30.78,46.713,35.116,0x975944,Pavers,.074)
 surface(70.021,36.913,96.174,41.991,0x955442,Pavers,.051)
 surface(44.979,43.732,71.866,48.83)
 surface(45.098,16.939,47.632,21.696,0xa76552,Pavers,.087)
}
function gardens(g){
 if(g.far)return
 const {near,k}=g,rand=k.rng(1871),hedge=south.clipHedge(g,rand,grade)
 for(let row of boxwood)hedge(...row)
 const rows=grove.map(([x,z,h,r,i])=>[x,grade(x,z)+.024,z,h+rand()*1.297,r,.16+.017*h,i,rand()*tau])
 k.world?.motion?.t?.planted?.(rows,{name:'Upper campus',far:!near})
}
function fittings(g){
 if(!g.near)return
 const {group,X,R,L,lathe}=g
 for(let [x,z] of lamps){
   const y=grade(x,z)+.029
   R(x,y,z,x,y+3.816,z,.078,edge,7)
   lathe(x,y,z,[[.216,0],[.218,.1],[.177,.131],[.137,.836],[.144,.897],[.082,.968]],edge,8)
   lathe(x,y,z,[[.079,3.386],[.139,3.517],[.159,3.693],[.219,3.734],[.193,3.805]],edge,8)
   L(x,y+4.011,z,.247,.283,.247,pale)
 }
 for(let [x,z,a] of seats)group(x,grade(x,z)+.032,z,a,()=>{
   for(let s of D){
     R(.897*s,-.241,.213,.897*s,.409,.154,.052,iron,6)
     R(.897*s,-.241,-.185,.897*s,.857,-.322,.049,iron,6)
     R(.897*s,.376,.266,.897*s,.396,-.27,.051,iron,6)
     R(.897*s,.592,.199,.897*s,.377,.196,.032,iron,6)
     R(.897*s,.585,.222,.897*s,.587,-.272,.036,iron,6)
   }
   for(let j=-2;j<=2;j++){
     X(0,.442,j*.096,2.104,.048,.078,0x6b4128)
     X(0,.701+j*.088,-.247-j*.018,2.104,.071,.046,0x795237,0,0,-.164)
   }
 })
}
// Rodin's seated figure opposite Philosophy Hall. This low-poly bronze
// is a study of the silhouette, including the crossed elbow and knee.
function thinker(g){
 if(g.far)return
 const {group,X,R,L,lathe}=g
 group(90.247,grade(90.247,39.429),39.429,-PI/2,()=>{
   const bronze=0x33493e,shadow=0x2e3934,gilt=0x677052
   X(0,.17,0,1.776,.354,2.152,stone,Cut)
   X(0,1.019,0,1.579,1.561,1.879,0x998a75,Cut)
   X(0,1.867,0,1.72,.23,2.028,stone)
   X(0,2.011,0,1.334,.113,1.653,bronze)
   X(-.07,2.492,-.337,.989,.912,.824,bronze)
   L(.036,2.927,-.208,.429,.326,.42,shadow)
   R(.002,2.979,-.214,.043,3.764,.114,.324,bronze,9)
   L(.003,3.641,.031,.461,.427,.364,bronze)
   L(-.131,4.052,.368,.218,.251,.247,shadow)
   L(-.124,4.134,.338,.229,.199,.24,bronze)
   L(-.157,3.965,.539,.132,.146,.082,gilt)
   R(.199,3.814,.191,.015,3.966,.333,.183,bronze,8)
   for(let s of D){
     R(.198*s,2.913,-.256,.433*s,3.021,.543,.195,bronze,9)
     L(.423*s,3.023,.578,.181,.158,.155,bronze)
     R(.414*s,2.962,.516,.424*s,2.248,.182-s*.111,.13,shadow,8)
     L(.43*s,2.662,.364-s*.031,.154,.19,.18,bronze)
     L(.449*s,2.163,.324-s*.116,.117,.106,.25,bronze)
     L(.386*s,3.681,.13,.198,.22,.177,bronze)
   }
   R(.377,3.671,.122,-.316,3.209,.482,.138,bronze,9)
   R(-.316,3.209,.482,-.164,3.849,.498,.118,bronze,9)
   L(-.156,3.829,.484,.119,.112,.149,gilt)
   R(-.411,3.671,.143,-.536,3.204,.319,.124,bronze,9)
   R(-.533,3.203,.317,.384,3.107,.43,.112,bronze,9)
   L(.448,3.101,.453,.083,.081,.148,bronze)
 })
}
function build(k,b,lod){
 const g=south.tools(k,b,lod)
 k.group(b.x,0,b.z,b.ry,()=>{
   const parts=[court,gardens,fittings,earl,buell,thinker].map(fn=>Object.defineProperty(()=>fn(g),'name',{value:fn.name}))
   for(let row of halls)parts.push(Object.defineProperty(()=>hall(g,row),'name',{value:row[0]}))
   if(k.phases)k.phases(...parts)
   else for(let step of parts)step()
 })
}
window.Landmarks.wbCollegeWalk={
 bins:wingBins,ignoreBins:['1084464','1084466','1082159'],
 label:'Columbia University · Upper campus',
 lon:low.lon,lat:low.lat,north:low.north,w:240,depth:170,h:39,
 nearRange:158,midRange:531,phased:true,phaseMid:true,build
}
window.ColumbiaNorth={wingBins,walk,block}
})()
