// Two East 55th Street. Building north is 29.038 degrees east of true north.
// The five-bay Fifth Avenue face belongs to the original hotel. The less
// ornate 1927 annex on the east has extra floors at the base and an urned attic.
;(()=>{
'use strict'
const {PI,abs,cos,sin,tan,max,min,round,ceil,floor,hypot,sqrt,atan2}=Math,H=PI/2,tau=PI*2,S=[-1,1]
const avg=(a,b)=>(a+b)*.5,fit=(t,a=0,b=1)=>min(max(t,a),b)
const W=16.918,E=91.969,N=-30.744,A=54.631,M=35.64
const x0=-452.697024641,z0=-4814.912552031,turn=.062083348023404
const original=[.372,6.741,11.714,15.842,19.876,24.051,27.886,31.721,35.556,39.391,43.226,47.061,50.896,54.889,59.511,63.806,68.381,72.433,77.302]
const L=[original[0],original[1],original[7],original[17]],HGT=[6.033,4.6,3.242,4.9]
const [grade,second,suite,roof]=L,shop=.088,bar=grade+.483,eye=1.655
const X=44.717,Q=-19.533
const ends=['Lobby & King Cole','Versailles & Library','Eighth-floor Suite','Roof Ballroom'],floors=[1,2,8,20]
const aims=[-1.178,-1.603,1.229,1.247]
const lifts=ends.flatMap((title,f)=>ends.flatMap((name,j)=>f===j?[]:[{
 bank:'The St. Regis',building:'The St. Regis',x:X,z:Q,y:L[f],r:1.142,fromFloor:floors[f],toFloor:floors[j],name,
 deckLabel:'St. Regis · '+title,landingLabel:'St. Regis · '+title,duration:1.973+.233*abs(floors[f]-floors[j]),
 to:{x:X,z:Q,y:L[j],yaw:aims[j],pitch:.02,fov:68}
}]))
const front=[[30.088,-.617],[41.192,-.725]],stores=[[-22.131,-.303],[-11.904,-.111]]
const port=2.154,depth=2.058,entrance=N-depth
const ashlar=[[W,31.032,-8.046],[31.032,49.443,-15.338],[49.443,55.731,-3.468],[55.731,61.823,-.026],[61.823,E,-11.651]]
const ceilY=f=>L[f]+HGT[f]
const west=27.383,heel=29.476,toe=35.713
const grand=[west,toe,-19.641,-15.655],stairZ=[-16.624,-18.671],count=20,run=(toe-heel)/count,rise=(second-grade)/(2*count)
const coleX=70.314,coleZ=-21.328
function inside([a,b,c,d],x,z,r=0){return x>a-r&&x<b+r&&z>c-r&&z<d+r}
function remove(rects,[x,X,z,Z]){
 const out=[]
 for(let [a,b,c,d]of rects){
   if(a>=X||b<=x||c>=Z||d<=z){out.push([a,b,c,d]);continue}
   if(a<x)out.push([a,x,c,d])
   if(b>X)out.push([X,b,c,d])
   if(c<z)out.push([max(a,x),min(b,X),c,z])
   if(d>Z)out.push([max(a,x),min(b,X),Z,d])
 }
 return out
}
function boundary(x,r=0){
 let end=N
 for(let [a,b,z]of ashlar)if(x>=a-abs(r)&&x<=b+abs(r))end=r<0&&end!==N?min(end,z):max(end,z)
 return end
}
function inFoot(x,z,r=0){return x>=W-r&&x<=E+r&&z>=N-r&&z<=boundary(x,r)+r}
const blocks=ends.map(()=>[]),decor=ends.map(()=>[]),walls=ends.map(()=>[])
function item(f,kind,x,z,w,d,rot=0,n=0,clear=.147,y=L[f]){
 decor[f].push({kind,x,z,w,d,rot,n,y})
 if(clear!==false){
    const dx=(abs(cos(rot))*w+abs(sin(rot))*d)*.5+clear
    const dz=(abs(cos(rot))*d+abs(sin(rot))*w)*.5+clear
    blocks[f].push([x-dx,x+dx,z-dz,z+dz])
 }
}
function wall(f,x,u,z,v,m=0,y=0,top=HGT[f]){
 walls[f].push([x,u,z,v,m,y,top])
 blocks[f].push([x-.194,u+.194,z-.194,v+.194])
}
function level(y){return y<avg(grade,second)?0:y<16?1:y<52?2:3}
function stairs(x,z){
 if(!inside(grand,x,z))return null
 if(z<grand[2]+.181||z>grand[3]-.181||x<west+.19)return NaN
 if(x<=heel)return grade+rise*count
 const n=z<avg(...stairZ)?1:0
 if(abs(z-stairZ[n])>.762)return NaN
 const j=fit(floor((toe-x)/run),0,count-1)
 return n?second-rise*j:grade+rise*(j+1)
}
function walk(x,z,h=grade+eye){
 const f=level(h-eye)
 if(!f){
    if(z<=N&&z>=entrance-.291)for(let [u,v]of front){
       if(abs(x-u)>=1.528)continue
       if(z<entrance)return v-.116*fit((entrance-z)/.291)
       return v+(grade-v)*fit(ceil((z-entrance)*7/depth),0,7)/7
    }
    if(x>=W-1.842&&x<W+2.574&&z>N)for(let [v,y]of stores){
       if(abs(z-v)>=1.18)continue
       if(x<W-.133)return y- .121*fit((W-.133-x)/1.709)
       return y+(shop-y)*fit((x-W+.133)/2.677)
    }
 }
 if(!inFoot(x,z))return
 if(f<2){
    const t=stairs(x,z)
    if(t!==null)return Number.isFinite(t)?t:undefined
 }
 if(!f){
    if(x<26.679)return shop
    if(x>=coleX&&x<=coleX+.92&&abs(z-coleZ)<=1.924)return grade+(bar-grade)*fit(ceil((x-coleX)*3/.92),0,3)/3
    if(x>=coleX+.92)return bar
 }
 return L[f]
}
function block(x,z,h=grade+eye){
 const f=level(h-eye)
 if(!f&&z<N+.387&&z>entrance-.192&&x>25.932&&x<45.348){
    for(let [u]of front)if(abs(x-u)<1.628){
       if(z<N-.237)return abs(x-u)>1.201
       return abs(x-u)>port*.5-.16
    }
    if(abs(x-M)<1.123&&z>entrance-.113)return true
    if(z<N-.323&&z<entrance+.53)return false
    return z>N-1.161||front.some(([u])=>abs(x-u)<1.671)
 }
 if(!inFoot(x,z,.249))return false
 if(f===0&&x>=coleX+.919&&x<87.175&&abs(z-coleZ)>5.01)return true
 if(!f){
    if(z<N+1.632&&front.some(([u])=>abs(x-u)<port*.5-.162))return false
    if(x<W+1.529&&stores.some(([v])=>abs(z-v)<.919))return false
 }
 if(x<W+.556||x>E-.574||z<N+.574||z>boundary(x,-.502)-.492)return true
 if(f<2){
    const q=stairs(x,z)
    if(q!==null)return !Number.isFinite(q)
 }
 if(f===3&&(x<19.747||x>90.113||z< -29.217||z> -13.093))return true
 for(let r of blocks[f])if(inside(r,x,z))return true
 return false
}
// The same rectangles supply wall linings, trim, lighting occlusion and
// obstacle tests. All fixtures use room-space coordinates and physical heights.
function layOut(){
 for(let f=0;f<4;f++){
    wall(f,40.116,49.102,-17.882,-17.451,4)
    wall(f,40.116,40.514,-17.456,-15.602,1)
    wall(f,48.697,49.102,-17.456,-15.61,1)
    blocks[f].push([40.2,49,-18.2,-15.344])
 }
 for(let f=0;f<2;f++){
    wall(f,26.927,27.383,-19.988,-15.658,2)
    wall(f,27.391,35.684,-19.983,-19.641,1)
    if(!f)wall(f,35.421,35.716,-19.601,-17.719,1)
    else wall(f,35.447,35.723,-17.617,-15.722,2)
 }
 wall(0,26.432,26.777,-30.365,-8.406,2)
 wall(0,17.314,26.429,-17.973,-17.701,5)
 wall(0,27.394,31.019,-15.684,-15.375,2)
 wall(0,44.177,49.396,-30.411,-30.004,1)
 wall(0,49.121,49.445,-30.336,-23.391,1)
 wall(0,49.121,49.445,-19.206,-17.467,1)
 wall(0,49.462,70.186,-27.671,-27.315,1)
 wall(0,49.454,54.328,-15.322,-14.984,1)
 wall(0,57.196,70.228,-15.322,-14.984,1)
 wall(0,49.629,55.733,-3.852,-3.527,1)
 wall(0,55.733,61.611,-3.852,-3.527,1)
 wall(0,61.329,61.686,-14.962,-3.867,1)
 wall(0,70.226,70.552,-27.661,-23.163,3)
 wall(0,70.226,70.552,-19.493,-15.287,3)
 wall(0,70.571,86.923,-27.598,-27.144,3)
 wall(0,70.573,86.923,-15.513,-15.04,3)
 wall(0,86.924,87.251,-27.587,-15.023,3)
 blocks[0].push([70.221,87.223,-27.32,-26.157],[70.22,87.224,-16.494,-15.331])
 for(let s of S){
    item(0,'desk',M+s*2.919,-27.996,2.663,1.057,0,s)
    item(0,'roses',M+s*4.178,-25.477,1.124,.764,s*.168)
    item(0,'pillar',M+s*4.599,-26.821,.699,.762)
    item(0,'lobbyChair',M+s*7.87,-23.661,.893,.873,H*-s)
    item(0,'lobbyChair',M+s*7.87,-21.433,.893,.873,H*-s)
    item(0,'sideTable',M+s*7.792,-22.556,.539,.539)
 }
 item(0,'bouquet',38.115,-20.132,1.46,1.46)
 for(let j=0;j<3;j++)item(0,'chandelier',29.987+j*5.655,-24.669,1.634,1.634,0,0,false)
 for(let x of [51.138,57.055,63.051,69.071]){
    for(let s of S)item(0,'pillar',x,coleZ+s*4.943,.692,.692)
 }
 for(let j=0;j<3;j++){
    const x=54.093+j*5.949
    for(let s of S){
       item(0,'tea',x,coleZ+s*3.666,2.38,1.294,0,j===1?1:0)
       item(0,'branch',x,coleZ+s*2.414,1.14,1.14,0,0,false)
    }
 }
 for(let s of S){
    item(0,'booth',62.973,coleZ+s*1.481,2.75,.843,s===1?PI:0)
    item(0,'sideTable',61.291,coleZ+s*1.431,.468,.468)
    item(0,'fanPalm',66.083,coleZ+s*2.018,.886,.886)
 }
 for(let x of [73.496,76.635,79.682]){
    for(let s of S)item(0,'cocktail',x,coleZ+s*3.203,2.734,2.366,0,0,.187,bar)
 }
 for(let z of [-25.448,-24.381,-23.314,-22.247,-21.18,-20.113,-19.046,-17.979,-16.912])
    item(0,'stool',82.521,z,.616,.554,H,0,.187,bar)
 blocks[0].push([82.937,87.324,-27.374,-15.287])
 for(let x of [51.688,55.528,59.354]){
    for(let z of [-11.828,-6.808])item(0,'brunch',x,z,2.674,2.662)
    item(0,'chandelier',x,-9.417,1.268,1.268,0,1,false)
 }
 for(let [x,v]of [[17.547,23.068],[25.567,32.912],[35.333,38.262]])wall(1,x,v,-22.599,-22.319,2)
 wall(1,38.261,38.614,-30.324,-22.325,2)
 wall(1,26.687,27.025,-15.639,-8.447,2)
 wall(1,49.412,49.711,-30.295,-25.092,3)
 wall(1,49.733,52.367,-25.112,-24.894,3)
 wall(1,54.312,57.029,-25.112,-24.894,3)
 wall(1,57.031,57.274,-30.279,-23.293,2)
 wall(1,57.289,61.209,-23.3,-23.12,2)
 wall(1,63.571,67.729,-23.3,-23.12,2)
 wall(1,67.71,68.016,-30.259,-16.042,1)
 wall(1,49.395,67.703,-17.502,-17.147,1)
 for(let x of [21.115,27.912,34.709]){
    item(1,'chandelier',x,-26.399,1.369,1.369,0,2,false)
 }
 for(let j=0;j<9;j++){
    for(let s of S)for(let h=0;h<3;h++)item(1,'ceremony',24.103+j*1.155,-26.38+s*(1.19+h*.634),.53,.552,-H,0,.091)
 }
 for(let s of S)item(1,'arbor',20.906,-26.375+s*1.715,1.036,1.172)
 item(1,'library',53.256,-28.009,3.684,1.831)
 for(let x of [59.913,65.078])item(1,'brunch',x,-26.944,2.771,2.764)
 for(let x of [41.095,46.834])item(1,'booth',x,-29.003,2.739,.816)
 item(1,'bouquet',43.861,-26.839,1.473,1.473)
 for(let x of [26.579,42.414,55.296,63.269])item(1,'branch',x,-21.171,1.178,1.178,0,0,false)
 {
   const f=2
   wall(f,29.184,76.927,-23.911,-23.667,0)
   wall(f,29.176,29.476,-30.258,-22.953,0)
   wall(f,29.176,29.476,-20.844,-8.486,0)
   wall(f,17.396,29.139,-16.026,-15.695,2)
   wall(f,29.493,40.075,-19.432,-19.187,0)
   wall(f,49.105,54.833,-19.443,-19.172,0)
   wall(f,54.601,54.858,-19.151,-3.742,0)
   wall(f,54.864,63.11,-19.45,-19.204,0)
   wall(f,64.823,76.997,-19.45,-19.204,0)
   wall(f,76.912,77.184,-23.898,-12.114,0)
   wall(f,54.944,57.818,-14.525,-14.304,0)
   wall(f,59.592,61.301,-14.525,-14.304,0)
   wall(f,61.267,61.537,-14.527,-.414,0)
   wall(f,54.872,56.228,-3.987,-3.716,0)
   wall(f,56.157,56.395,-3.989,-.39,0)
   wall(f,69.328,69.597,-19.139,-17.776,0)
   wall(f,69.328,69.597,-16.098,-12.032,0)
   wall(f,54.902,56.645,-8.169,-7.943,0)
   wall(f,58.302,61.209,-8.169,-7.943,0)
   wall(f,66.736,69.303,-15.874,-15.651,0)
   wall(f,66.51,66.739,-14.036,-11.937,0)
 }
 item(2,'king',75.117,-14.759,2.495,2.884,-H)
 item(2,'king',59.407,-4.419,2.499,2.849,-H)
 item(2,'sofa',64.01,-12.903,2.738,.927,PI)
 item(2,'coffee',64.013,-14.608,1.327,.712)
 item(2,'lobbyChair',61.993,-15.195,.943,.914,H)
 item(2,'lobbyChair',65.994,-15.195,.943,.914,-1.173)
 item(2,'tub',67.866,-12.731,1.966,1.138)
 item(2,'lobbyChair',70.688,-13.175,.916,.943,2.714)
 item(2,'sofa',20.956,-29.344,2.712,.996)
 item(2,'coffee',20.95,-27.636,1.661,.852)
 for(let x of [19.979,21.939])item(2,'lobbyChair',x,-26.04,.918,.909,PI)
 item(2,'supper',22.19,-19.731,4.762,2.789)
 item(2,'chandelier',22.193,-19.737,1.213,1.213,0,3,false)
 wall(3,19.374,19.648,-29.536,-15.706,2)
 wall(3,19.704,40.139,-15.926,-15.765,2)
 wall(3,41.199,41.43,-29.44,-24.105,2)
 wall(3,41.199,41.43,-20.876,-17.901,2)
 wall(3,49.203,64.292,-16.248,-15.954,2)
 wall(3,64.029,64.308,-29.185,-23.383,2)
 wall(3,64.029,64.308,-19.374,-15.959,2)
 wall(3,64.331,90.203,-29.277,-28.963,2,0,.641)
 wall(3,64.333,90.203,-13.763,-13.492,2)
 wall(3,90.209,90.462,-29.265,-13.506,2)
 for(let x of [24.369,30.229,36.088]){
    for(let s of S)item(3,'linen',x,-22.584+3.596*s,1.252,1.252)
    item(3,'branch',x,-22.542,.884,.884,0,1,false)
 }
 for(let x of [51.337,56.162,60.986])for(let s of S)item(3,'linen',x,-22.437+3.736*s,1.252,1.252)
 item(3,'bouquet',56.135,-22.418,1.327,1.327)
 for(let s of S)for(let x of [68.817,73.044,77.271,81.498,85.725]){
    item(3,'banquet',x,-21.363+s*5.277,3.523,3.523,0,0,.153)
 }
 for(let x of [68.813,77.271,85.729]){
    for(let s of S)item(3,'branch',x,-21.363+s*3.368,1.263,1.263,0,2,false)
 }
 item(3,'bouquet',87.758,-21.363,1.623,1.623)
 for(let u of [-27.841,-19.918]){
    item(0,'jewelCase',21.847,u,1.954,1.04,0,0,.196,shop)
 }
 item(0,'jewelCase',21.332,-15.267,1.668,.982,0,1,.196,shop)
 item(0,'salon',23.675,-11.388,1.729,1.994,0,1,.196,shop)
 blocks[0].push([25.249,26.512,-30.361,-8.461])
}
layOut()
function picture(c,w,h,n,rng){
 const colors=n===3?['#8e7356','#ddc7a6','#7b7363','#bba684','#4b453c','#998566']:
    n===4?['#798c85','#edd9b3','#55635a','#ad804f','#313e3a','#948163']:
    ['#608a9d','#f7dfb8','#475964','#ac886a','#374341','#876953']
 const sky=c.createLinearGradient(0,0,0,h)
 sky.addColorStop(0,colors[0]);sky.addColorStop(.69,colors[1]);sky.addColorStop(1,colors[2])
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 const dab=(x,y,u,v,m)=>{
    c.beginPath();c.ellipse(x,y,u,v,rng()*.647-.311,0,tau);c.fillStyle=m;c.fill()
 }
 for(let i=0;i<66;i++)dab(w*rng(),h*rng()*.55,rng()*27,rng()*4,'rgba(249,237,206,.27)')
 if(n===4){
    for(let j=0;j<256;j++){
       const x=rng()*w,y=.4*h+.5*h*rng()
       dab(x,y,38*rng(),18*rng(),colors[2+j%4])
    }
    for(let j=0;j<7;j++){
       const x=(j+.39)*w/7
       c.fillStyle=colors[4];c.fillRect(x,34,3,h-34)
       for(let i=0;i<41;i++)dab(x+rng()*54-27,5+rng()*56,3+8*rng(),2+3*rng(),colors[2+i%4])
    }
 }else{
    // Original avenue and river studies for the gallery walls.
    for(let i=0;i<59;i++){
       const x=i*w/56,v=(.283+rng()*.319)*h,u=7+14*rng()
       c.fillStyle=colors[2+i%4];c.fillRect(x,v,u,h-v)
       c.fillStyle=colors[1];c.fillRect(x+.6,v,u*.13,h-v)
       for(let j=0;j<6;j++)c.fillRect(x+u*.47,v+5+j*6,u*.326,2)
    }
    for(let x of [w*.29,w*.727]){
       c.fillStyle=colors[4];c.fillRect(x,h*.314,17,h*.571);c.fillRect(x+3,h*.232,11,17);c.fillRect(x+8,h*.057,1,32)
       for(let j=0;j<7;j++){c.fillStyle=colors[1];c.fillRect(x+3,42+j*6,11,2)}
    }
    for(let j=0;j<175;j++)dab(rng()*w,(.738+rng()*.25)*h,rng()*27,rng()*4,colors[j%6])
 }
 c.globalAlpha=.3
 for(let i=0;i<876;i++){
    c.fillStyle=colors[i%6];c.fillRect(rng()*w,rng()*h,rng()*5,rng()*3)
 }
 c.globalAlpha=1
}
const labels=['THE ST. REGIS','ST. REGIS','SR','HARRY WINSTON','BREGUET','Breguet','HW',
 'THE DRAWING ROOM','KING COLE BAR','LA MAISONETTE','VERSAILLES','THE LIBRARY','FONTAINEBLEAU','PENTHOUSE','ST. REGIS ROOF','2 E 55TH STREET',
 'LOBBY','MEZZANINE','THE RESIDENCES','BALLROOM','1','2','8','20','810','811','812','813','814','815','816','817','818','819','820','821','822',
 'M  M  I  V','GRAND SALON','MENU','CONCIERGE','RECEPTION','ELEVATORS','SINCE 1904','THE KING COLE','ASTOR','MIRROR','FIFTH AVENUE']
const prints=[[6,820,1524,401],[6,1240,981,288],[1012,1240,516,288],[6,688,492,117],[515,688,500,117],[1030,688,493,117]]
// Hand-illustrated silhouette frieze for the oak screen behind the bar.
// Separate layers of color give the print a warm, backlit glaze.
function frieze(c,rng){
 const [x,y,w,h]=prints[0]
 c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
 function ell(x,y,u,v,col,angle=0){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,u,v,angle,0,tau);c.fill()
 }
 function poly(col,...a){
    c.fillStyle=col;c.beginPath()
    for(let j=0;j<a.length;j+=2)c.lineTo(a[j],a[j+1])
    c.closePath();c.fill()
 }
 const grad=c.createLinearGradient(0,0,0,h)
 for(let [p,s]of [[0,'#397e93'],[.49,'#e2b57a'],[.66,'#f6c872'],[1,'#9b5831']])grad.addColorStop(p,s)
 c.fillStyle=grad;c.fillRect(-3,-3,w+6,h+6)
 for(let j=0;j<114;j++){
   const u=w*rng(),v=109+42*sin(.01*u)+58*rng()
   ell(u,v,38+65*rng(),12+34*rng(),'rgba(255,236,189,.34)')
 }
 for(let j=0;j<18;j++){
   const x=196+21*j,y=213-131*sin(PI*j/18)+57*rng()
   c.fillStyle=j%2?'#a35f39':'#865639';c.fillRect(x,y,29,234-y)
   poly('#5b3f36',x-2,y,x+12,y-(j%3===0?39:14),x+30,y)
   c.fillStyle='#edb66d';c.fillRect(x+3,y,8,201-y)
   c.fillStyle='#543831';c.fillRect(x+11,y+4,3,8)
 }
 for(let [x,y]of [[1114,84],[1327,98]]){
   poly('#472f29',x-19,245,x+4,y,x+29,239)
   for(let j=0;j<264;j++){
      let a=tau*rng(),r=sqrt(rng())
      ell(x+178*r*cos(a),y+119*r*sin(a),5+27*rng(),3+13*rng(),['#865126','#694427','#bc7529','#b18a34','#56402a','#9a6324'][j%6],a)
   }
 }
 for(let x of [392,527,968,1114]){
    c.fillStyle='#865235';c.fillRect(x,0,32,247)
    c.fillStyle='#f5c97f';c.fillRect(x+3,0,18,238)
    for(let i=0;i<4;i++){
       c.fillStyle=i%2?'#b37837':'#edac5a';c.fillRect(x-12+i*3,223+i*7,52-i*4,7)
    }
 }
 const plum='#542a25',shade='#251f2d',gold='#dd9c49',blue='#263554',scarlet='#a43725',peach='#f4b282'
 for(let j=0;j<5;j++){
    c.fillStyle=j%2?'#b7824c':'#eabd73';c.fillRect(478+18*j,357-17*j,565-36*j,18)
    c.fillStyle=plum;c.fillRect(572+15*j,j*12,380-30*j,279-12*j)
 }
 for(let s of S){
   ell(757+s*109,176,39,161,scarlet,s*-.122)
   for(let j=0;j<9;j++)ell(756+s*118,42+31*j,9+j*.863,22,gold,s*.272)
 }
 function actor(x,y,height,cape,robe,tilt){
    c.save();c.translate(x,y);c.scale(height/170,height/170);c.rotate(tilt)
    ell(0,-7,35,5,'rgba(54,28,17,.55)')
    poly(shade,-16,-88,17,-84,15,-13,33,-6,9,-6,-3,-57,-13,-9,-29,-8,-17,-15)
    poly(cape,-25,-137,18,-137,48,-59,-41,-48)
    poly(robe,-18,-136,12,-138,18,-71,-4,-46,-11,-103,-24,-73)
    poly('#c79c62',-21,-96,17,-101,18,-95,-22,-90)
    for(let s of S){
      poly(cape,s*18,-137,s*38,-119,s*32,-94,s*13,-99)
      ell(s*31,-95,5,7,peach,.4)
    }
    ell(1,-143,19,5,gold)
    ell(2,-155,12,14,peach,.223)
    ell(-3,-164,15,8,shade)
    ell(-10,-153,5,10,shade)
    ell(7,-154,1.3,1.8,shade)
    ell(4,-147,4,1.3,plum)
    c.restore()
 }
 actor(762,304,221,blue,'#eae1c4',.024)
 poly(gold,741,90,737,64,750,76,762,51,771,76,783,64,780,88)
 for(let [i,x]of [72,155,249,347,502,603,903,1018,1174,1306,1431].entries()){
    const y=370-64*rng(),h=136+122*rng()
    actor(x,y,h,[plum,blue,scarlet,'#615130'][i%4],[gold,'#f6deb1',scarlet,shade][i%4],-.18+.36*rng())
 }
 for(let j=0;j<3308;j++){
   c.fillStyle=j%3?'rgba(250,213,131,.171)':'rgba(96,51,29,.213)'
   c.fillRect(w*rng(),h*rng(),1+6*rng(),1+3*rng())
 }
 c.restore()
}
function panels(c,rng){
 for(let i=1;i<prints.length;i++){
    const [u,v,w,h]=prints[i]
    c.save();c.translate(u,v);c.beginPath();c.rect(0,0,w,h);c.clip()
    if(i===1){
       const grad=c.createLinearGradient(0,0,w,h)
       for(let [p,s]of [[0,'#cd996d'],[.243,'#ebdbc4'],[.5,'#9ec4c7'],[.76,'#d6d1bc'],[1,'#cb9365']])grad.addColorStop(p,s)
       c.fillStyle=grad;c.fillRect(0,0,w,h)
       for(let j=0;j<431;j++){
          const x=rng()*w,y=(j%2?h:0)+(j%2?-1:1)*h*rng()*(.28+.21*cos(x*.023))
          c.fillStyle=['rgba(244,213,173,.19)','rgba(236,226,207,.32)','rgba(193,151,126,.13)'][j%3]
          c.beginPath();c.ellipse(x,y,12+91*rng(),3+25*rng(),.063,0,tau);c.fill()
       }
    }else if(i===2){
       c.fillStyle='#6b999c';c.fillRect(0,0,w,h)
       c.translate(w*.5,h*.5);c.strokeStyle='#4b3632';c.lineWidth=4
       for(let j=0;j<18;j++){
          c.rotate(tau/18)
          for(let s of S){
             c.beginPath();c.ellipse(89,12*s,81,17,s*.187,0,tau)
             c.fillStyle=s>0?'#4f7a85':'#e0b878';c.fill();c.stroke()
          }
       }
       for(let r of [62,55,39,27]){
          c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=r%2?'#e5be7e':'#3a5869';c.fill();c.stroke()
       }
    }else{
       picture(c,w,h,i,rng)
    }
    c.restore()
 }
}
function assets(k,a){
 if(a.prints)return
 const {T}=k,rng=k.rng(19041927),coords=new Map()
 const board=k.tex(1536,1536,c=>{
   for(let j=0;j<labels.length;j+=12)k.phases(function goldLetters(){
     c.fillStyle='#ffffff';c.textBaseline='middle'
     for(let i=j;i<min(j+12,labels.length);i++){
        const x=(i%3)*512,y=floor(i/3)*42,t=labels[i]
        c.font=i===5?'italic 41px Georgia':i===2?'bold 42px Georgia':'bold 41px Times New Roman'
        const w=min(488,c.measureText(t).width)
        c.fillText(t,x+9,y+22,488)
        coords.set(t,[x+4,y+1,w+13,40])
     }
   })
   k.phases(function mural(){frieze(c,rng)},function stainedGlass(){panels(c,rng)})
 })
 board.anisotropy=8
 const noise=k.tex(256,256,(c,w,h)=>{
   const image=c.createImageData(w,h),buf=image.data
   for(let j=0;j<256;j+=32)k.phases(function satinGrain(){
     for(let i=j;i<j+32;i++)for(let u=0;u<256;u++){
        const at=(i*256+u)*4,x=u*PI/128,z=i*PI/128
        const d=sin(x*5+z*3)+.43*cos(3*z-x*6)+.13*sin(9*x-z*11)
        buf[at]=129+147*(rng()-.5)+43*(rng()-.5)
        buf[at+1]=132+81*cos(x*49+4*d+.36*sin(x*99))+13*sin(x*27)
        buf[at+2]=118+54*d+11*sin(21*x-9*z)+17*sin(x*3+2*z)
        buf[at+3]=255
     }
   })
   k.phases(function finishNoise(){c.putImageData(image,0,0)})
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace
 const shade=k.tex(1024,448,c=>{
   for(let f=0;f<4;f++)k.phases(function softPools(){
      c.save();c.translate((f%2)*512,floor(f/2)*224)
      c.fillStyle='#cbcbcb';c.fillRect(0,0,512,224)
      c.beginPath();c.rect(0,0,512,224);c.clip()
      const mark=(x,z,w,d,dark)=>{
        c.save();c.translate((x-14)*6.25,(z+33.6)*6.25);c.scale(w*6.25,d*6.25)
        const halo=c.createRadialGradient(0,0,.01,0,0,1)
        halo.addColorStop(0,dark?'rgba(0,0,0,.8)':'rgba(255,244,230,.73)')
        halo.addColorStop(.447,dark?'rgba(0,0,0,.54)':'rgba(255,249,239,.46)')
        halo.addColorStop(1,dark?'rgba(0,0,0,0)':'rgba(255,246,234,0)')
        c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore()
      }
      for(let {x,z,kind}of decor[f])if(kind==='branch'||kind==='chandelier')mark(x,z,5.381,5.339,false)
      for(let {x,z,w,d,rot,kind}of decor[f]){
        if(kind==='branch'||kind==='chandelier')continue
        const r=abs(sin(rot))>.5
        mark(x,z,.44+(r?d:w)*.761,.44+(r?w:d)*.761,true)
      }
      for(let [x,u,z,v]of walls[f])mark(avg(x,u),avg(z,v),.71+(u-x)*.707,.71+(v-z)*.707,true)
      c.restore()
   })
 })
 shade.colorSpace=T.NoColorSpace
 k.phases(function publish(){
   board.needsUpdate=shade.needsUpdate=noise.needsUpdate=true
   a.prints=board;a.locations=coords;a.noise=noise;a.shade=shade
 })
}
// Low numbered finishes apply across the gallery, furniture and textiles.
// Exteriors use the scene sun and the shared shadow cascade.
const cream=0xe1d8c8,white=0xf5f1e9,panelIvory=0xe7dfd2,lime=0xb3a294
const ink=0x221e22,pearl=0xd5cbbc,coal=0x303036
const bronze=[0x806440,1],gilt=[0xd2a86e,1],silver=[0xb8b9b6,1],mirror=[0xcebfb5,9]
const luminous=[0xfff5eb,2],light=[0xffebc7,3],cool=[0xebfbff,3],ice=[0xabccd2,4],marble=[0xdcd6ca,5]
const dusty=[0x6d575a,8],oak=[0xb48a6c,8],fold=[0xdab68e,10]
const dyes=[0x184954,0x42606c,0xdbbfb2,0xf3e9e4,0x193452,0x8a2039,0x222227,0x4a5644,0x867063,0xd38347,0x522b4f]
const interior=`
uniform sampler2D srNoise,srLight,srAtlas;
float srGap(vec2 q,float r){
 vec2 f=fwidth(q)+.000001;
 vec2 m=(1.-smoothstep(vec2(r*.57),r+f*.94,abs(fract(q+.5)-.5)))*(1.-smoothstep(vec2(.111),vec2(.5),f));
 return max(m.x,m.y);
}
float srCone(vec2 p){return exp(-dot(p,p));}
vec3 srFinish(vec3 rgb){
 vec3 p=vSR,n=normalize(vSRN+vec3(.00001));
 if(!gl_FrontFacing)n=-n;
 float mat=floor(rgb.r*.5);
 rgb.r-=2.*mat;
 vec3 view=normalize(srBasis*(cameraPosition-srOrigin)-p),r=reflect(-view,n);
 float edge=1.-clamp(dot(view,n),0.,1.);
 vec2 q=abs(n.y)>.5?p.xz:vec2(abs(n.x)>.5?p.z:p.x,p.y);
 float f=srLevel.x,y=p.y-srLevel.y,h=srLevel.z;
 vec2 cell=vec2(mod(f,2.),floor(f*.5));
 vec2 uv=clamp((p.xz-vec2(14.,-33.6))/vec2(81.92,35.84),vec2(.002),vec2(.998));
 vec2 u=(cell+uv)*vec2(.5,.5);
 vec3 field=texture2D(srLight,vec2(u.x,1.-u.y)).rgb;
 vec3 grain=texture2D(srNoise,q*.794).rgb-.5;
 float fleck=texture2D(srNoise,q*.132).z-.5;
 float floorFade=1.-smoothstep(.03,1.06,y);
 float glass=1.-smoothstep(.82,7.338,min(p.x-16.92,p.z+30.74));
 float lift=srCone((p.xz-vec2(44.715,-18.495))/vec2(2.246,2.783));
 vec2 tile=(p.xz-vec2(29.987,-24.669))/vec2(5.655,6.004);
 if(f<.5&&p.x>49.4)tile=(p.xz-vec2(54.093,-23.742))/vec2(5.949,4.828);
 if(f>2.5)tile=(p.xz-vec2(68.813,-24.731))/vec2(8.458,6.736);
 vec2 tileP=sin(3.141593*tile);
 float wash=srCone(tileP*1.47);
 float pub=float(f<.5&&p.x>70.373);
 float shop=float(f<.5&&p.x<26.68);
 float arch=float(f>2.5);
 vec3 front=mix(vec3(1.03,.925,.788),vec3(.594,.429,.338),pub)*(.813+.198*wash+.117*lift+.133*field.r);
 front+=vec3(.177,.218,.335)*glass+shop*vec3(.061,.153,.216)+arch*vec3(.091,.116,.127);
 float ao=mix(1.,.086+1.08*field.y,floorFade);
 float falloff=.792+.193*n.y+.067*n.x-.046*n.z;
 float cone=.88+.33*pow(max(0.,cos((q.x+1.721)*2.47)),8.)*srCone(vec2(0.,.641*(y-2.232)));
 vec3 shade=front*falloff*ao*cone;
 float bright=pow(max(0.,dot(normalize(r),vec3(.436,.821,.366))),32.);
 float floorSpec=smoothstep(.644,.969,abs(r.y));
 float stripe=cos(12.2*r.x+8.4*r.z+2.17*q.x+.35*fleck);
 float spec=pow(abs(stripe),8.)*(.58+.42*abs(r.y));
 float sheen=pow(edge,3.);
 if(mat<.5)return rgb*shade*(1.+.027*grain.x+.034*fleck)+.022*sheen;
 if(mat<1.5){
   float window=smoothstep(.721,.761,abs(sin(4.2*r.x+7.7*r.z+2.71*p.y)));
   return rgb*front*(.267+.48*window+.671*spec+2.4*bright+.452*sheen+grain.x*.053)+vec3(.332,.313,.286)*spec;
 }
 if(mat<2.5)return rgb*(1.143+.061*fleck);
 if(mat<3.5)return rgb*(2.986+1.349*sin(dot(view,vec3(23.,17.,32.))));
 if(mat<4.5)return rgb*front*(.665+.13*grain.z+.338*spec+.31*edge)+vec3(.303,.302,.295)*bright;
 float vein=sin(q.x*3.81+q.y*4.91+fleck*3.4+grain.z*.45);
 if(mat<5.5)return rgb*shade*(1.+.087*grain.z+.099*fleck+.06*grain.x-.119*pow(abs(vein),15.))+.12*sheen;
 if(mat<6.5){
   vec2 tub=abs(fract(tile+.5)-.5);
   float recess=.022-max(tub.x-.177,tub.y-.215);
   float ring=1.-smoothstep(.007,.043,abs(recess));
   return rgb*front*(.821+.18*wash+.658*ring+.261*pow(max(0.,1.-abs(recess)*5.23),3.)-.12*step(.0,recess));
 }
 if(mat<7.5)return rgb*shade*(.946+.179*grain.x+.11*grain.z)+.182*sheen*sqrt(rgb);
 if(mat<8.5)return rgb*shade*(.949+.29*grain.y+.235*fleck)+(.021+.071*sheen+.047*spec)*sqrt(rgb);
 if(mat<9.5){
   vec3 m=rgb*(.489+.321*sheen+.197*floorSpec);
   float wall=step(.7,cos(10.*r.x+4.*p.z+3.*r.z));
   m+=vec3(.144,.131,.111)*(wall+spec);
   return m+vec3(.193,.176,.16)*bright;
 }
 if(mat<10.5){
   float pleats=sin(95.*q.x+7.47*grain.z+3.255*q.y+fleck);
   return rgb*shade*(1.065+.162*pleats+.129*grain.x)+.245*sheen*sqrt(rgb)+vec3(.062)*bright;
 }
 if(mat<11.5)return texture2D(srAtlas,vSRU).rgb*rgb*(1.13+.143*grain.x);
 if(mat<12.5)return rgb*shade*(.895+.267*grain.x+.177*grain.z+.089*fleck+.087*vein);
 if(mat<13.5){
   vec2 uv=fract(q*vec2(1.26,.887));
   vec2 v=(uv-.5)*vec2(2.1,2.47);
   float petal=cos(6.*atan(v.y,v.x)+.12*fleck);
   float bloom=length(v)-.321-.193*petal;
   float bot=1.-smoothstep(.05,.1,abs(bloom));
   return rgb*shade*(.923-.231*bot-.184*step(bloom,0.)+.178*grain.x)+vec3(.028,.024,.026)*bot;
 }
 if(mat<14.5){
   vec2 v=q*vec2(1.183,.971);
   vec2 uv=fract(v+vec2(.5*floor(v.y),.0))-.5;
   vec2 d=abs(uv);
   float iris=1.-smoothstep(.002,.021,abs(length(d-vec2(.198,.165))-.232));
   return rgb*shade*(1.+.11*grain.x+.139*fleck)+vec3(.146,.103,.056)*iris*(1.-smoothstep(.042,.123,fwidth(v).x));
 }
 if(mat>16.5){
   float panel=.718+.117*sin(8.16*r.x+6.46*r.z)+.141*cos(5.69*r.y-4.34*r.z);
   float cut=.54+.427*step(0.,sin(r.x*5.411+r.z*3.23));
   float ripple=grain.x*.077+.034*fleck;
   return rgb*(panel+.323*sheen+.267*spec+.18*cut+ripple)*front+vec3(.071,.054,.042)*bright;
 }
 float outline=0.;
 float color=.992+.114*fleck+.071*grain.x;
 if(mat<15.5){
   vec2 q1=mat2(.7071,.7071,-.7071,.7071)*q/1.431;
   float d=dot(abs(fract(q1+.5)-.5),vec2(1.));
   outline=(1.-smoothstep(.064,.067+fwidth(d)*.41,d))*.791;
   color+=.153*grain.z-.152*pow(abs(vein),11.)-.183*srGap(q1,.0019);
 }else{
   vec2 t=q*vec2(5.113,.71);
   t.y+=floor(t.x)*.338;
   color+=grain.y*.232+.142*sin(floor(t.x)*8.39)-.206*srGap(t, .006);
 }
 vec2 where=p.xz+r.xz*h/max(.04,r.y);
 vec2 reflection=abs(fract((where-vec2(29.987,-24.669))/vec2(5.655,6.004)+.5)-.5);
 float light=srCone((reflection-vec2(.055,.056))*5.871);
 float specFloor=(.041+.142*light+.111*sheen)*(.247+.884*field.x);
 return rgb*front*ao*(color-outline)*(.765+.019*n.y)+front*specFloor;
}
`
function palette(d){
 const {T,k,a,near}=d
 if(a.tiles)return
 const basis=new T.Matrix3().set(cos(turn),0,-sin(turn),0,1,0,sin(turn),0,cos(turn))
 const origin=new T.Vector3(x0,18.677707088,z0)
 const pipe='uniform mat3 srBasis;uniform vec3 srOrigin,srLevel;uniform float srTime;varying vec3 vSR,vSRN;varying vec2 vSRU;\n'
 function layer(f,part){
   const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   paint.userData.noShadow=true
   paint.userData.srDeck=[f,part]
   paint.customProgramCacheKey=()=>'stRegis.hotel.1'
   paint.onBeforeCompile=s=>{
     Object.assign(s.uniforms,{srOrigin:{value:origin},srBasis:{value:basis},srLight:{value:a.shade},srNoise:{value:a.noise},
        srAtlas:{value:a.prints},srLevel:{value:new T.Vector3(f,L[f],HGT[f])},srTime:k.time||{value:0}})
     s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
        vec4 srPosition=vec4(position,1.);
        vec3 srNormal=normal;
        #ifdef USE_INSTANCING
           srPosition=instanceMatrix*srPosition;
           srNormal=mat3(instanceMatrix)*srNormal;
        #endif
        vSR=srBasis*((modelMatrix*srPosition).xyz-srOrigin);
        vSRN=srBasis*mat3(modelMatrix)*srNormal;
        vSRU=uv;
        #include <project_vertex>`)
     s.fragmentShader=pipe+interior+s.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight=srFinish(diffuseColor.rgb);
         #include <opaque_fragment>`)
   }
   return paint
 }
 function text(f){
   const m=new T.MeshBasicMaterial({map:a.prints,vertexColors:true,alphaTest:.236})
   m.userData.noShadow=true
   m.userData.srDeck=[f,2]
   return m
 }
 a.tiles=ends.map((_,f)=>({frame:layer(f,0),objects:layer(f,1),letter:text(f)}))
 a.titles=text(-1)
 delete a.titles.userData.srDeck
}
function drawing(d){
 const {k,T,G,a}=d
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,8,5)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint,letter
 function use(f,detail=true){
    if(f<0){paint=a.outside;letter=a.titles;return}
    layer=a.tiles[f];paint=detail===2?layer.theater:detail?layer.objects:layer.frame
    letter=detail===2?layer.title:layer.letter
 }
 function colorize(g,s){
    const col=s[0]??s,kind=paint===a.outside?0:s[1]??0
    if(g.srColor===col&&g.srFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.srColor=col;g.srFinish=kind
 }
 function add(g,s,pose=mat,m=paint){
    if(s?.isMaterial){k.add(g,s,pose);return}
    colorize(g,s);k.add(g,m,pose)
 }
 function form(x,y,z,w,h,l,ry=0,rx=0,rz=0){
    mat.compose(at.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(w,h,l))
 }
 function box(x,y,z,w,h,l,s,ry=0,rx=0,rz=0){
    form(x,y,z,w,h,l,ry,rx,rz);add(cube,s)
 }
 function rod(x,y,z,X,Y,Z,r,s,n=8){
    const len=v.set(X-x,Y-y,Z-z).length();if(len<.0001)return
    if(!cylinders.has(n))cylinders.set(n,new T.CylinderGeometry(1,1,1,n))
    mat.compose(at.set(avg(x,X),avg(y,Y),avg(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(n),s)
 }
 function orb(x,y,z,u,v,t,s){
    add(ball,s,mat.makeScale(u,v,t).setPosition(x,y,z))
 }
 function image(x,y,z,w,h,u,v,U,V,s,ry=0,rx=0,m=paint){
    form(x,y,z,w,h,1,ry,rx,0)
    const uv=card.attributes.uv
    uv.setXY(0,u,1-v);uv.setXY(1,U,1-v);uv.setXY(2,u,1-V);uv.setXY(3,U,1-V)
    add(card,s,mat,m)
 }
 function text(t,x,y,z,w,h,ry=0,s=ink,rx=0){
    if(Number.isInteger(t))t=labels[t]
    const [u,v,L,H]=a.locations.get(t)
    image(x,y,z,w,h,u/1536,v/1536,(u+L)/1536,(v+H)/1536,s,ry,rx,letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(avg(x,u),y,avg(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(avg(x,X),avg(y,Y),avg(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 const gem=new T.OctahedronGeometry(),drop=new T.SphereGeometry(1,6,4)
 function jewel(x,y,z,r,h,d,s,cut=true){
    add(cut?gem:drop,s,mat.makeScale(r,h,d).setPosition(x,y,z))
 }
 function band(x,y,z,r,h,s,n=14){
    rod(x,y-.5*h,z,x,y+.5*h,z,r,s,n)
 }
 // Thin arc with a true inner radius, plus a matching curved soffit.
 function arc(x,y,z,r,R,h,s,n=19,a0=0,a1=PI){
    const p=[],idx=[],uv=[]
    for(let j=0;j<=n;j++){
       let a=a0+(a1-a0)*j/n
       for(let v of [r,R])for(let end of S){
          p.push(x+v*cos(a),y+v*sin(a),z+end*h*.5)
          uv.push(j/n,(end+1)*.5)
       }
       if(!j)continue
       const q=(j-1)*4
       for(let [A,B]of [[0,1],[1,3],[3,2],[2,0]])idx.push(q+A,q+B,q+B+4,q+A,q+B+4,q+A+4)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    add(g,s,mat.identity())
 }
 function fan(x,y,z,r,s,n=16,base=0){
    const p=[x,y-base,z],uv=[.5,0],index=[]
    for(let i=0;i<=n;i++){
       const a=PI*i/n
       p.push(x+r*cos(a),y+r*sin(a),z);uv.push(.5+.5*cos(a),sin(a))
       if(i)index.push(0,i,i+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals();add(g,s,mat.identity())
 }
 function print(x,y,z,w,h,i,ry=0,rx=0){
    const [u,v,a,b]=prints[i]
    image(x,y,z,w,h,u/1536,v/1536,(u+a)/1536,(v+b)/1536,[0xffffff,11],ry,rx)
 }
 return {G,k,T,a,use,band,jewel,arc,fan,print,B:box,R:rod,O:orb,text,image,panel,slab,add,form,mat,incline}
}
// Repeated tables and fittings share local-space meshes. Keep each set
// on its own floor so that gallery culling and transparent art still work.
function copies(d,f,items){
 const item=items[0]
 d.k.instanceSet('St. Regis · '+ends[f]+' · '+item.kind,items,local=>{
   const model={k:local,T:d.T,G:local.group,a:d.a}
   model.c=drawing(model);model.c.use(f)
   furniture(model,{...item,x:0,z:0,rot:0},f)
 })
}
const repeat=new Set(['pillar','cocktail','tea','branch','chandelier','ceremony','linen','banquet','brunch','stool'])
function fillRoom(d,f){
 const {k}=d,clusters=new Map(),others=[]
 for(let it of decor[f]){
    if(!repeat.has(it.kind)){others.push(it);continue}
    const group=it.kind+it.n
    if(!clusters.has(group))clusters.set(group,[])
    clusters.get(group).push(it)
 }
 for(let items of clusters.values())k.phases(function caseCopies(){copies(d,f,items)})
 for(let j=0;j<others.length;j+=7)k.phases(function salon(){
   for(let m=j;m<min(others.length,j+7);m++)furniture(d,others[m],f)
 })
}

function exterior(d){
 const {a,T,k}=d
 if(a.outer)return
 a.outer=true
 a.outside=new T.MeshStandardMaterial({vertexColors:true,roughness:.731,metalness:.121,side:T.DoubleSide})
 a.shine=new T.MeshBasicMaterial({color:0xe5dcc7})
 a.shine.userData.noShadow=true
 const pipe='varying vec3 vG,vGN; varying vec2 vGU;\n'
 function stone(color,course=1){
   const m=new T.MeshStandardMaterial({color,roughness:.826,metalness:.007})
   m.customProgramCacheKey=()=>'stRegis.marble.'+course
   m.onBeforeCompile=s=>{
     s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
      const mat3 basis=mat3(.998074,0.,.062043,0.,1.,0.,-.062043,0.,.998074);
      vG=basis*((modelMatrix*vec4(position,1.)).xyz-vec3(-452.697025,18.677707,-4814.912552));
      vGN=basis*mat3(modelMatrix)*normal;vGU=uv;
      #include <project_vertex>`)
     s.fragmentShader=pipe+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 q=abs(vGN.y)>.6?vG.xz:vec2(abs(vGN.x)>.5?vG.z:vG.x,vG.y);
       vec2 cell=q/vec2(${course===1?'1.971,.523':course===2?'2.127,.653':'.309,.227'});
       cell.x+=mod(floor(cell.y),2.)*.5;
       vec2 edge=abs(fract(cell+.5)-.5),slope=fwidth(cell)+.00001;
       slope.x=min(slope.x,slope.y*3.);
       vec2 groove=(1.-smoothstep(vec2(.006),slope*.74+.012,edge))*(1.-smoothstep(vec2(.1),vec2(.57),slope));
       float split=max(groove.x,groove.y);
       float tone=fract(sin(dot(mod(floor(cell),vec2(94.)),vec2(43.741,14.443)))*5153.512);
       vec2 t=q*vec2(3.216,3.537);
       float a=cos(t.x+sin(t.y*1.66)+cos(t.x*.72+t.y*.814));
       float r=sin(t.y*.41+t.x*.848+.672*a+.177*sin(t.y*6.43-t.x*3.37));
       float det=1.-smoothstep(.006,.147,length(fwidth(q)));
       float fleck=det*(.071*pow(abs(r),14.)+.039*a);
       float amount=${course===1?'.504':course===2?'.164':'.418'};
       float tint=${course===3?'.826+.163*tone':'.99+.041*tone-fleck'};
       outgoingLight*=tint*(1.-split*amount);
       #include <opaque_fragment>`)
   }
   return m
 }
 a.masonry=stone(0xd4c9b8);a.upper=stone(0xdbd1c3,2);a.slate=stone(0x3d424a,3)
 a.green=new T.MeshStandardMaterial({color:0x43534d,metalness:.46,roughness:.367,side:T.DoubleSide})
 a.frame=new T.MeshStandardMaterial({color:0x3b3734,metalness:.31,roughness:.452,side:T.DoubleSide})
 a.pale=new T.MeshStandardMaterial({color:0xd8d1c0,roughness:.745,side:T.DoubleSide})
 a.brass=new T.MeshStandardMaterial({color:0xbba072,metalness:.515,roughness:.302})
 a.bulb=new T.MeshBasicMaterial({color:0xffebc4})
 function pane(t){
   const m=new T.MeshBasicMaterial({color:0xffffff,transparent:t===1,depthWrite:t!==1,side:t===2?T.BackSide:T.FrontSide})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'StRegis.sash.'+t
   m.onBeforeCompile=s=>{
      s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
         vG=(modelMatrix*vec4(position,1.)).xyz;
         vGN=mat3(modelMatrix)*normal;vGU=uv;
         #include <project_vertex>`)
      s.fragmentShader=pipe+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 n=normalize(vGN),v=normalize(cameraPosition-vG),r=reflect(-v,n);
         vec2 p=vec2(abs(n.x)>.6?vG.z:vG.x,vG.y-18.67771);
         vec2 fac=p+vec2(abs(n.x)>.6?r.z:r.x,r.y)*28./(.51+abs(dot(r,n)));
         float height=52.+18.*sin(floor(fac.x/26.)*13.212);
         vec2 grid=abs(fract(fac/vec2(3.39,4.031)+.5)-.5);
         float window=(1.-smoothstep(.221,.26,grid.x))*(1.-smoothstep(.245,.296,grid.y));
         vec3 ref=mix(vec3(.123,.113,.112),vec3(.047,.064,.085),window);
         ref=mix(ref,vec3(.438,.609,.803),smoothstep(height-.39,height+1.437,fac.y));
         float fres=pow(1.-abs(dot(v,n)),3.);
         if(${t===1?'true':'false'}){
            ref=mix(ref,vec3(.26,.267,.278),1.-smoothstep(-7.,1.,fac.y));
            outgoingLight=ref*.81;
            diffuseColor.a=clamp(.129+.46*fres+.048*window,.12,.52);
         }else{
            vec2 uv=vGU;
            float value=fract(sin(floor(p.x-1.)*14.248+floor((p.y-3.)*.25)*12.541)*1584.);
            float blind=smoothstep(.523,.533,uv.y-value*.431)*.29;
            vec3 room=mix(vec3(.017,.022,.031),vec3(.188,.147,.119),step(.811,value));
            room+=blind*vec3(.093,.096,.112);
            float lamp=smoothstep(.958,.981,cos(8.2*uv.x+3.151*r.x))*smoothstep(.857,.91,uv.y);
            vec3 reflection=mix(room,ref,.274+.45*fres)+vec3(.345,.244,.149)*lamp;
            vec2 mull=abs(fract(uv*vec2(2.,4.)+.5)-.5);
            vec2 dd=fwidth(uv)*vec2(2.,4.);
            vec2 lines=1.-smoothstep(vec2(.019),vec2(.041)+dd*.426,mull);
            float edge=max(lines.x,lines.y);
            edge=max(edge,1.-smoothstep(.017,.032+dd.y*.062,abs(uv.y-.5)));
            vec3 sash=vec3(.017,.015,.016)+.042*vec3(1.,.91,.81)*step(.004,uv.y-.5)*lines.y;
            outgoingLight=mix(reflection,sash,edge*.886);
            ${t===2?'if(edge<.481)discard;':''}
         }
         #include <opaque_fragment>`)
   }
   return m
 }
 a.shop=pane(1);a.sash=pane(0);a.sashIn=pane(2)
 a.clear=new T.MeshBasicMaterial({color:0x8da5ad,transparent:true,depthWrite:false,opacity:.157,side:T.DoubleSide,forceSinglePass:true})
 a.clear.userData.noShadow=true
 a.litGlass=new T.MeshBasicMaterial({color:0xbcd3d4,transparent:true,depthWrite:false,opacity:.213,side:T.DoubleSide,forceSinglePass:true})
 a.litGlass.userData.noShadow=true
}

function flag(d,x,y,z,angle,style=0){
 const {k,T,a,c}=d
 k.group(x,y,z,angle,()=>{
   k.rod(0,.009,.017,0,1.728,3.578,.051,a.green,7)
   k.sphere(0,1.751,3.608,.076,.084,.076,a.brass)
   const key='banner'+style
   if(!a[key]){
      const map=k.tex(256,144,(g,w,h)=>{
         if(style){
            g.fillStyle=style===1?'#171b2b':'#273257';g.fillRect(0,0,w,h)
            g.strokeStyle='#b5a56a';g.lineWidth=2
            for(let r of [46,52]){g.beginPath();g.arc(125,73,r,0,tau);g.stroke()}
            g.fillStyle='#deba75';g.textAlign='center';g.font='bold 46px Times New Roman';g.fillText('SR',124,86)
            return
         }
         g.fillStyle='#e9dfcf';g.fillRect(0,0,w,h)
         for(let j=0;j<13;j+=2){
            g.fillStyle='#ad2839';g.fillRect(0,j*h/13,w,h/13+.132)
         }
         g.fillStyle='#233656';g.fillRect(0,0,w*.4,h*7/13)
         for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
            const u=(i+.547+.5*(j%2))*w/15,v=(j+.51)*h*7/117
            g.fillStyle='#f0eddf';g.beginPath()
            for(let l=0;l<10;l++){
              const a=l*PI/5-H,r=l%2?1.313:2.983
              g.lineTo(u+r*cos(a),v+r*sin(a))
            }
            g.closePath();g.fill()
         }
      })
      const m=a[key]=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.924})
      m.customProgramCacheKey=()=>'stRegis.flags.1'
      m.onBeforeCompile=s=>{
         s.uniforms.srTime=k.time||{value:0}
         s.vertexShader='uniform float srTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
            float wave=uv.x*(.121*sin(8.61*uv.x+uv.y-srTime*2.211)+.051*cos(12.611*uv.x+srTime*.716));
            transformed+=wave*vec3(.951,.431,.637);
            #include <project_vertex>`)
      }
   }
   const g=new T.PlaneGeometry(1,1,12,7)
   for(let i=0;i<g.attributes.position.count;i++){
      let u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i)
      let q=u*(.163*sin(u*7.16+.72*v)+.123*cos(u*16.325-1.362*v))
      g.attributes.position.setXYZ(i,.026+u*1.466+q,.992+.692*v-2.197*u+.15*q,2.166+1.344*v-.362*u+.83*q)
   }
   g.computeVertexNormals();k.add(g,a[key])
 })
}
const retail=[
 [-28.174,2.661,1,0],[-25.161,1.795,0,0],[-22.131,2.541,1,1],[-19.34,1.674,0,0],
 [-16.479,2.108,0,2],[-11.904,4.763,0,3]
]
const northStreet=[
 [19.923,2.566,1,0],[23.974,2.26,1,0],[30.088,3.081,1,1],[35.64,4.025,0,2],[41.192,3.081,1,1],
 [45.967,2.187,1,2],[49.874,2.227,1,2],[52.856,1.795,0,2],
 ...Array.from({length:11},(_,j)=>[56.511+3.358*j,2.238,0,3])
]
function face(d,side,u,fn){
 if(side)d.G(u,0,N,PI,fn)
 else d.G(W,0,u,-H,fn)
}
function archStones(c,x,y,z,r,w,deep,color,n=13){
 const {B,arc}=c
 arc(x,y,z,r,r+w*.868,deep,color,n*2)
 for(let j=0;j<n;j++){
   const a=(j+.5)*PI/n,v=j===(n-1)*.5?1.223:1
   const R=r+w*v*.5
   B(x+R*cos(a),y+R*sin(a),z+.031,PI*R/n*.952,w*v,deep+.019,color,0,0,a-H)
 }
}
// Ground floor bays have a real reveal. The plane in an upper sash faces
// the street only. The hotel and store openings let the camera through.
function baseFace(d,side){
 const {k,a,c,near}=d,{B,R,G,arc,fan,slab,text,image}=c
 c.use(-1)
 const bays=side?northStreet:retail
 let prev=side?W:N+.377
 const end=side?E:-8.058
 const stone=a.masonry,frame=a.frame
 const fill=(u,v)=>{
    if(v<=u)return
    face(d,side,avg(u,v),()=>{
       B(0,2.493,-.182,v-u,8.496,.364,stone)
       B(0,-.194,.044,v-u-.027,.959,.185,0xb1a08b)
       B(0,.289,.071,v-u-.014,.083,.248,a.pale)
       if(near&&side&&u<A){
          for(let i=0;i<11;i++)B(0,.613+i*.528,.008,v-u-.037,.491,.093,0xdbcdb8)
       }
    })
 }
 for(let [j,[q,w,arched,kind]]of bays.entries()){
    const l=q-w*.5,r=q+w*.5,hotel=!!side&&kind===1,show=!!side&&kind===0
    fill(prev,l);prev=r
    face(d,side,q,()=>{
       const spring=hotel?4.335:side?4.522:4.435
       const low=side?(hotel?grade:kind===3?-.811:.396):kind===1||kind===3?stores[kind===1?0:1][1]:.156
       const radius=w*.5,cut=arched?spring+radius:side&&kind===3?4.523:5.797
       B(0,avg(cut,second),-.182,w,second-cut,.364,stone)
       const base=hotel?low-.143:low
       B(0,avg(base,-1.746),-.182,w,base+1.746,.364,stone)
       if(arched){
          for(let j=0;j<16;j++){
             const t=PI*j/16,u=t+PI/16,X=radius*cos(t),U=radius*cos(u)
             const Y=spring+radius*sin(t),V=spring+radius*sin(u)
             for(let z of [0,-.364])slab([X,Y,z],[X,cut,z],[U,cut,z],[U,V,z],0xd8cdbc)
          }
          archStones(c,0,spring,.017,radius-.064,.225,.303,a.pale)
          fan(0,spring,-.172,radius,show||hotel?a.shop:a.sash)
          arc(0,spring,-.074,radius-.189,radius-.113,.091,frame,23)
          if(near)for(let i=1;i<10;i++){
             const t=PI*i/10
             R(0,spring,-.083,(radius-.123)*cos(t),spring+(radius-.123)*sin(t),-.083,.017,frame,5)
          }
          B(0,spring,-.029,w,.113,.169,a.pale)
          B(0,cut+.148,.071,.412,.519,.316,a.pale)
       }
       for(let s of S){
         B(s*(radius+.071),avg(low,spring),.036,.144,spring-low,.197,a.pale)
         B(s*(radius-.048),avg(low,spring),-.058,.086,spring-low,.146,frame)
       }
       if(side){
          if(hotel){
              if(!near)k.plane(0,avg(low,spring),-.111,w,spring-low,a.sash)
              return
          }
          const top=arched?spring:kind===3?4.469:5.762
          if(kind===2||kind===3||!near)k.plane(0,avg(top,low),-.18,w,top-low,a.sash)
          else k.plane(0,avg(spring,low),-.176,w,spring-low,a.shop)
          B(0,top-.031,-.109,w,.148,.193,frame)
          B(0,low+.062,-.111,w,.125,.241,frame)
          if(near){
             for(let s of S)B(s*w*.271,avg(top,low),-.111,.042,top-low,.072,frame)
             for(let y of [2.785,3.909])B(0,y,-.124,w,.056,.112,a.brass)
             if(kind===3){
               B(0,5.061,-.011,w+.042,1.146,.134,a.pale)
               for(let i=-5;i<=5;i++)B(0,5.091+i*.061,.066,w*.714,.036,.039,0x6e5e4e)
             }
          }
          if(!show||!near)return
       }
       if(!side&&!near){
          k.plane(0,avg(low,spring),-.144,w,spring-low,a.sash)
          if(!arched)B(0,avg(spring,cut),-.153,w,cut-spring,.301,a.pale)
          return
       }
       const gold=0xbda46f,black=0x302b2e,cream=0xe6dbc8
       const bre=kind>=2,entry=!side&&(kind===1||kind===3)
       if(near){
          if(!arched&&kind===0){
            B(0,4.726,-.083,w,2.15,.129,stone)
            k.plane(0,5.051,.018,w*.641,1.252,a.sash)
            for(let s of S)B(s*w*.347,5.051,.066,.094,1.416,.134,a.pale)
            for(let y of [4.39,5.713])B(0,y,.066,w*.747,.117,.196,a.pale)
          }
          if(!entry){
             const top=3.889
             k.plane(0,avg(low,top),-.077,w,top-low,a.shop)
             B(0,.218,-.02,w,.141,.209,black)
             B(0,top,-.036,w,.139,.122,black)
             if(w>2.4)B(0,2.074,-.021,.051,3.618,.093,gold)
          }else{
             for(let s of S){
                const dx=kind===3?.636:.069
                B(s*(1.092+dx),1.744,-.166,dx*1.91,3.895,.16,black)
                if(kind===3)k.plane(s*1.719,1.736,-.061,1.126,3.583,a.shop)
                G(s*1.046,0,-.193,-s*1.512,()=>{
                    k.plane(-s*.496,1.555,.026,.98,3.337,a.clear)
                    for(let i of [0,1])B(-s*i,1.555,0,.067,3.387,.087,a.brass)
                    for(let y of [.054,3.173])B(-s*.499,y,0,1.034,.101,.08,a.brass)
                    B(-s*.741,1.186,.061,.041,.709,.052,a.brass)
                })
             }
             B(0,3.551,-.242,w,.492,.706,bre?cream:black)
          }
          if(bre){
             B(0,4.667,-.097,w-.047,2.133,.126,0xc4d0cf)
             for(let s of S)B(s*(radius-.026),4.667,.01,.081,2.201,.137,black)
             B(0,5.756,.019,w+.012,.085,.101,black)
             if(entry)text(5,0,4.657,.048,2.623,.859,0,0x4a3e2c)
          }else if(arched){
             B(0,4.043,-.042,w,.741,.213,a.pale)
             text(3,0,4.06,.082,w*.91,.306,0,0x594125)
          }
          if(!entry||bre){
             const col=bre?0xe8dfd2:0x323952
             B(0,3.387,.438,w+.083,.097,1.28,col,0,.663)
             B(0,2.901,.915,w+.109,.237,.082,col)
             for(let s of S)B(s*radius,3.261,.407,.028,.044,1.099,gold,0,.591)
             text(bre?4:6,0,2.906,.964,bre?min(1.542,w*.726):.369,.196,0,bre?black:cream)
             if(!bre)text(6,0,3.437,.472,.642,.552,0,cream,-.899)
          }
       }
    })
 }
 fill(prev,end)
 face(d,side,avg(side?W:N+.391,end),()=>{
    const length=end-(side?W:N+.391)
    for(let [y,w,h]of [[6.047,.372,.129],[6.272,.285,.294],[6.508,.506,.154],[6.675,.537,.114]])B(0,y,w*.236,length,h,w,a.pale)
 })
 if(near){
    if(!side){
       flag(d,W,6.48,-24.719,-H,0)
       flag(d,W,6.48,-14.371,-H,1)
    }else for(let t=0;t<3;t++)flag(d,M+5.55*(t-1),5.756,N,PI,t)
 }
}
function canopy(d){
 const {k,a,c,near}=d,{B,R,G,O,band,arc,fan,jewel,text}=c
 const dark=0x1e1b20,gold=a.brass,rose=0x885f3e,w=18.119
 c.use(-1)
 G(M,0,N,PI,()=>{
   B(0,4.366,1.754,w,.967,3.641,dark)
   B(0,4.891,1.765,w+.136,.161,3.734,rose)
   B(0,4.985,1.769,w+.235,.069,3.813,gold)
   B(0,3.886,1.74,w-.069,.186,3.637,0x483327)
   B(0,3.754,1.761,w-.227,.117,3.396,0x684330)
   if(!near)return
   text(1,0,4.182,3.596,3.548,.454,0,0xe1c597)
   for(let s of S){
      G(s*(w*.5+.011),0,1.786,s*H,()=>text(1,0,4.166,0,2.946,.417,0,0xecd8ac))
      R(s*5.551,4.171,3.559,s*5.551,4.171,3.607,.206,gold,18)
      text(2,s*5.551,4.167,3.618,.267,.226,0,0x2c2020)
   }
   function panels(n,len){
      for(let j=0;j<n;j++){
         const gap=len/n,x=gap*(j+.5-n*.5)
         B(x,4.672,.011,gap-.031,.326,.077,a.bulb)
         O(x,4.535,.019,gap*.449,.083,.055,a.shine)
         B(x,4.847,.044,gap-.059,.041,.075,gold)
         R(x,4.952,.022,x,5.126,.025,.023,dark,5)
         jewel(x,5.167,.021,.057,.109,.048,0x463321)
      }
   }
   G(0,0,3.587,0,()=>panels(41,w-.064))
   for(let s of S)G(s*(w*.5+.006),0,1.756,s*H,()=>panels(8,3.448))
   for(let j=-6;j<=6;j++){
      const x=1.365*j
      for(let z of [.899,2.738]){
         band(x,3.687,z,.127,.04,dark,10)
         band(x,3.654,z,.097,.047,a.bulb,9)
      }
      B(x,3.687,1.824,.033,.046,3.218,gold)
   }
   for(let t of [.412,1.805,3.266])B(0,3.665,t,w-.417,.051,.042,gold)
   // Elliptical copper-and-brass doorman's kiosk between the entries.
   G(0,-.623,.249,0,()=>{
      O(0,2.476,.612,1.023,.481,.832,0xa57048)
      O(0,2.423,.615,1.051,.107,.847,gold)
      band(0,2.948,.61,.101,.166,gold)
      jewel(0,3.104,.611,.102,.198,.102,gold)
      for(let j=-9;j<=9;j++){
         const t=j*PI/18
         G(.953*sin(t),0,.584+.75*cos(t),t,()=>{
           const w=.181-.031*abs(sin(t))
           B(0,.367,-.014,w,.844,.106,j%2?rose:0xad7850)
           B(0,1.567,-.053,w,1.616,.061,0x39302b)
           k.plane(0,1.573,.007,w,1.592,a.shop)
           B(-w*.491,1.577,.046,.032,1.573,.048,gold)
           B(0,2.395,.044,w,.102,.14,rose)
           B(0,.788,.034,w,.067,.127,gold)
           B(0,.073,.049,w,.072,.11,dark)
         })
      }
      for(let s of S)B(s*.387,1.018,1.392,.055,2.046,.119,gold)
      arc(0,2.037,1.395,.363,.422,.106,gold,18)
      text(2,0,1.664,1.417,.393,.328,0,0xe6c189)
      R(.293,.973,1.491,.293,1.372,1.491,.024,gold)
   })
   for(let s of S){
      B(s*1.998,-.095,.449,1.803,1.169,.894,a.pale)
      B(s*2.028,.469,.439,1.915,.153,.917,a.pale)
      B(s*2.005,1.14,.475,1.962,.124,.739,a.pale)
      for(let j=0;j<8;j++){
          const x=s*(1.214+.216*j)
          band(x,.842,.697,.032,.631,0xbcae96,6)
          O(x,.786,.691,.074,.19,.074,0xc6bda8)
      }
      for(let q of [3.227,7.891]){
         const x=s*q
         B(x,-.253,.698,.876,.766,.853,a.pale)
         B(x,.107,.711,.923,.117,.914,0xc7b59c)
         B(x,.179,.709,.801,.053,.803,0x4d3b29)
         band(x,.708,.698,.044,1.067,0x564433,6)
         for(let j=0;j<24;j++){
            const u=tau*j*.38196,v=(j+.5)/24-.5,r=sqrt(.25-v*v)*.599
            jewel(x+r*cos(u),1.087+v,.699+r*sin(u),.187,.21,.184,[0x2f4127,0x324b2e,0x203725,0x586038][j%4],false)
         }
      }
   }
 })
}
function portal(d,j){
 const {k,a,c}=d,{B,R,G,O,arc,fan,text,jewel}=c
 const [x,y]=front[j],rise=(grade-y)/7,step=depth/7
 const carpet=0x90152b,iron=a.frame,brass=a.brass
 c.use(-1)
 G(x,0,N,PI,()=>{
    c.incline(0,y-.044,depth,0,y-.159,depth+.291,2.921,.088,a.pale)
    for(let i=0;i<7;i++){
      const top=y+(7-i)*rise,z=(i+.5)*step
      B(0,top-.31,z,2.913,.593,step,0xbba58d)
      B(0,top-.046,z,2.703,.092,step+.002,carpet)
      B(0,top-rise*.5,z+step*.482,2.706,rise,.031,0x6b0d1d)
      B(0,top-.013,z+step*.491,2.731,.026,.042,0xc68850)
      for(let s of S){
        const a=s*1.449
        B(a,top-.306,z,.158,1.139,step,0xd8cbb8)
        R(a,top+.227,z,a,top+.891,z,.023,brass,6)
      }
    }
    for(let s of S){
       const u=s*1.447
       R(u,grade+.979,.039,u,y+1.029,depth,.043,brass)
       O(u,y+1.037,depth,.059,.061,.057,brass)
       B(s*1.28,1.763,-.094,.526,3.129,.326,iron)
       for(let i=0;i<2;i++)B(s*(1.032+i*.453),1.796,.118,.076,2.913,.094,brass)
       for(let i=0;i<7;i++)arc(s*1.259,.59+i*.425,.108,.175,.208,.061,brass,11,0,tau)
       G(s*1.053,0,-.123,-s*1.487,()=>{
           B(-s*.521,.719,0,1.018,.715,.103,0x8c6b44)
           for(let h of [0,1.034])B(-s*h,1.779,0,.077,2.911,.137,brass)
           k.plane(-s*.51,2.148,.006,1.037,2.119,a.clear)
           for(let h of [1.122,3.133])B(-s*.491,h,.018,1.029,.075,.119,brass)
           R(-s*.794,1.173,.116,-s*.794,2.284,.116,.034,brass)
       })
    }
    B(0,3.23,-.247,2.985,.192,.669,iron)
    B(0,3.318,.127,3.162,.091,.114,brass)
    B(0,3.925,-.173,2.969,1.144,.116,0x2c2421)
    arc(0,3.18,.118,1.176,1.24,.145,iron,24)
    arc(0,3.18,.176,1.071,1.109,.044,brass,24)
    for(let j=0;j<16;j++){
       const u=(j+.5)*PI/16
       jewel(cos(u),3.18+sin(u),.213,.039,.081,.041,brass)
    }
    R(0,3.526,.124,0,3.526,.189,.227,iron,12)
    text(2,0,3.525,.207,.331,.241,0,0xe0b36f)
 })
}
const fifthBays=[-27.658,-22.472,-19.406,-16.344,-11.221]
const streetBays=[20.009,24.796,27.893,30.99,34.087,37.184,40.281,43.378,46.475,51.309]
const annexBays=northStreet.slice(8).map(row=>row[0])
function bracket(c,x,y,z,s,m){
 c.B(x,y-.108,z,s*.618,s*.306,s*.72,m)
 c.B(x,y-s*.496,z-.114,s*.54,s*.662,s*.449,m,0,-.259)
 c.B(x,y-s*.853,z-.231,s*.535,s*.223,s*.44,m)
 c.R(x-.304*s,y-.302*s,z+s*.091,x+.304*s,y-.302*s,z+s*.091,.171*s,m,8)
}
function course(d,side,u,v,y,h,depth,mat,back=.077){
 cReset(d)
 face(d,side,avg(u,v),()=>d.c.B(0,y,depth*.5-back,v-u,h,depth,mat))
}
function cReset(d){d.c.use(-1)}
function balcony(c,w,y,deep,full=false){
 const {a,B,R}=c
 const dark=a.frame
 B(0,y,.147,w,.135,deep*2-.074,a.pale)
 B(0,y-.099,.124,w-.067,.075,deep*2-.102,0xaa9d8c)
 const z=deep+.071
 for(let t of [.202,.788])B(0,y+t,z,w-.119,.052,.046,dark)
 if(full){
    for(let i=0;i<9;i++){
       const x=(w-.174)*(i/8-.5)
       B(x,y+.463,z,.032,.681,.033,dark)
    }
    for(let i=0;i<3;i++){
       const x=w*.251*(i-1)
       R(x-.126,y+.363,z,x+.127,y+.641,z,.017,dark,4)
       R(x+.126,y+.363,z,x-.127,y+.641,z,.017,dark,4)
    }
 }else for(let x of [-.401,0,.401])B(w*x,y+.469,z,.039,.681,.039,dark)
}
function upper(d,side,annex=false){
 const {k,a,c,near,far}=d,{B,R,arc,jewel}=c
 const bays=annex?annexBays:side?streetBays:fifthBays
 const begin=annex?A:side?W:N+.405,end=annex?E:side?A:-8.046
 const cornice=original[16]
 c.use(-1)
 const band=(y,h,p,m)=>course(d,side,begin,end,y,h,p,m)
 for(let [y,h,w]of [[11.346,.146,.889],[11.591,.293,.937],[11.819,.158,.671],[23.635,.139,.32],[50.717,.18,.317],[54.531,.115,.452],[58.984,.234,.868],[59.311,.342,1.021],[59.678,.101,.827],[68.167,.297,.869]])band(y,h,w,annex?a.pale:a.upper)
 if(!far&&!annex)for(let y of [11.739,59.582]){
    band(y+.747,.153,.829,a.pale)
    const span=end-begin,n=round(span/(near?.32:.813))
    if(near)for(let i=0;i<n;i++)face(d,side,begin+span*(i+.5)/n,()=>{
       B(0,y+.405,.578,.098,.716,.119,0xbdafa0)
       B(0,y+.417,.578,.171,.274,.164,a.pale)
    })
 }
 if(!far&&annex){
    for(let y of [11.728,15.692,19.61,23.491,50.601,54.787,58.915,67.961])band(y,.092,.276,a.pale)
 }
 const lev=annex?[second,9.002,...original.slice(2,17)]:original.slice(1,17)
 for(let i=0;i<lev.length-1;i++)k.phases(function carvedWindows(){
    c.use(-1)
    const l=lev[i],h=lev[i+1]-l,f=annex&&i>0?i:i+1
    const shaft=f>=5&&f<13,hood=f===4||shaft||f===13
    const transparent=(l===second&&!annex||l===suite)&&near
    const rough=annex?f<5:!shaft
    if(!near)face(d,side,avg(begin,end),()=>B(0,l+h*.5,-.177,end-begin,h,.353,rough?a.masonry:a.upper))
    let prev=begin
    function pier(to,classic=false){
       if(near&&to>prev)face(d,side,avg(prev,to),()=>{
          B(0,l+.5*h,-.178,to-prev,h,.356,rough||classic?a.masonry:a.upper)
          if(classic&&shaft){
             for(let j=0;j<6;j++)B(0,l+(j+.5)*h/6,.026,to-prev-.049,h/6-.03,.087,a.pale)
          }
       })
    }
    for(let [j,u]of bays.entries()){
       const wing=!annex&&(j===0||j===bays.length-1)
       const w=annex?1.659:wing?2.272:f===1?1.724:1.493
       const sill=l+(f===1?.416:f===2?.872:annex?.774:.42)
       const top=l+h-(annex&&i<2?.324:f===1?1.029:.83)
       const low=u-w*.5,high=u+w*.5
       pier(low,!annex&&(j<2||j===bays.length-1));prev=high
       face(d,side,u,()=>{
          const glassY=avg(sill,top),height=top-sill
          if(near){
             const stone=rough||wing?a.masonry:a.upper
             B(0,avg(l,sill),-.178,w,sill-l,.356,stone)
             B(0,avg(top,l+h),-.178,w,l+h-top,.356,stone)
             for(let sign of S)B(sign*(w*.5-.036),glassY,-.135,.087,height,.127,a.frame)
             if(transparent){
                k.plane(0,glassY,-.174,w,height,a.sashIn)
                k.plane(0,glassY,-.142,w,height,a.shop)
                B(0,glassY,-.101,.048,height,.071,a.frame)
                for(let y of [top-.576,sill+.125])B(0,y,-.103,w,.055,.068,a.frame)
             }else k.plane(0,glassY,-.212,w,height,a.sash)
          }else k.plane(0,glassY,.021,w,height,a.sash)
          if(far)return
          if(annex){
             if(near)B(0,sill-.068,.042,w+.197,.123,.176,a.pale)
             if(f===3||f===4||f>13)B(1.051,l+h*.5,.071,.252,h,.232,a.pale)
             return
          }
          if(f===1){
             if(!side){
                B(0,top-.063,.258,w+.128,.123,.782,0x51493f,0,.222)
                B(0,top-.241,.603,w+.156,.317,.101,0x4b443a)
                if(near)c.text(j%2?2:1,0,top-.245,.664,j%2?.281:w*.751,.181,0,0xe3d3b1)
             }
             return
          }
          if(near||wing){
             if(hood){
                const r=w*.839,R=r+.184
                const angle=Math.asin(.603)
                c.arc(0,top-r+.063,.017,r,R,.284,a.pale,9,H-angle,H+angle)
                B(0,top+.166,.088,.288,.433,.282,0xc7baa6)
             }else B(0,top+.093,.052,w+.493,.146,.289,a.pale)
          }
          if(f===2||f===14){
             B(0,sill-.114,.088,w+.306,.223,.298,a.pale)
             if(near&&f===2)for(let n=-2;n<=2;n++)B(n*.32,top+.296,.074,.242,.524,.181,0xc8bba8,0,0,-.168*n)
          }else if(f<14){
             const deep=f===4||f===12||f===13?.578:.338
             if(!near)B(0,sill-.047,.195,w+.308,.184,.491,a.pale)
             else balcony(c,w+.387,sill-.092,deep,f<5||f===12||wing&&f<9)
             if(f===4||f===12&&wing){
                for(let s of S)bracket(c,s*(w*.5-.082),sill-.166,.342,.612,a.pale)
             }
          }
          if(f===13||f===1){
             for(let s of S)bracket(c,s*(w*.5+.438),l+h-.536,.395,1.018,a.pale)
          }
          if(f>=14){
             for(let s of S)B(s*(w*.5+.237),l+.5*h,.106,.347,h,.294,a.pale)
             if(f===15)for(let s of S)B(s*w*.319,top+.484,.156,w*.754,.237,.482,a.pale,0,0,-s*.303)
          }
       })
    }
    pier(end,!annex)
 })
 if(!far&&!annex)k.phases(function garlands(){
    c.use(-1)
    const border=[begin+.777,end-.741]
    for(let j=0;j<bays.length-1;j++)if(side||!j||j===bays.length-2)border.push(avg(bays[j],bays[j+1]))
    for(let u of border)face(d,side,u,()=>{
       B(0,17.936,.094,.768,10.784,.264,a.pale)
       for(let s of S)B(s*.322,17.823,.243,.074,10.357,.107,0xc8bca8)
       bracket(c,0,11.327,.338,1.467,a.pale)
       bracket(c,0,23.689,.294,1.102,a.pale)
       if(!near)return
       for(let i=0;i<9;i++){
          const y=22.418-i*.639,v=.315-i*.016
          for(let n of [-1,1])jewel(n*v*.546,y,.402,v*.8,.398-i*.014,.165,0xb4a58e)
          jewel(0,y-.097,.469,.239-i*.012,.266,.139,a.pale)
       }
       c.O(0,22.841,.469,.294,.393,.202,a.pale)
       c.arc(0,22.941,.359,.427,.501,.151,a.pale,12,0,PI)
    })
 })
}
function attic(d,side,annex=false){
 const {k,c,a,near,far}=d,{B,R,O,arc,band}=c
 const bays=annex?annexBays:side?streetBays:fifthBays
 const begin=annex?A:side?W:N+.428,end=annex?E:side?A:-8.046
 const depth=side?1.337:1.823
 const low=original[16],clad=annex?a.slate:a.green
 const span=end-begin
 c.use(-1)
 face(d,side,avg(begin,end),()=>{
    const h=roof-low-.109
    B(0,low+h*.5,-.5*depth,span,hypot(h,depth),.254,a.slate,0,-atan2(depth,h))
    B(0,low+.109,.011,span,.161,.58,clad)
    B(0,roof-.257,-depth,span,.236,.993,clad)
    B(0,77.241,-depth,span,.279,.919,clad)
    B(0,77.539,-depth-.11,span,.212,.711,a.green)
    if(annex){
       for(let i=0;i<11;i++){
          const x=(i-5)*3.336
          B(x,68.681,.179,.538,.844,.537,a.pale)
          if(far)continue
          band(x,69.223,.192,.175,.436,a.pale,8)
          O(x,69.521,.181,.239,.313,.23,a.pale)
       }
    }
 })
 const yp=70.095
 let prev=begin
 const pier=to=>{
    if(to>prev)face(d,side,avg(to,prev),()=>B(0,74.864,-depth-.209,to-prev,4.927,.421,a.slate))
 }
 for(let [j,q]of bays.entries()){
    const endBay=!annex&&(j===0||j===bays.length-1)
    const width=annex?1.687:endBay?1.614:1.342
    pier(q-width*.5);prev=q+width*.5
    face(d,side,q,()=>{
       B(0,72.746,-depth-.209,width,.719,.421,clad)
       B(0,76.503,-depth-.209,width,1.534,.421,clad)
       const z=-depth-.126
       const live=near&&side&&q>20&&q<90
       k.plane(0,74.427,z,width,2.637,live?a.shop:a.sash)
       if(live)k.plane(0,74.427,z-.036,width,2.637,a.sashIn)
       if(far)return
       for(let s of S){
          B(s*(width*.5+.085),74.443,z+.152,.194,2.844,.223,a.green)
          B(0,74.425+s*1.371,z+.154,width+.394,.167,.344,a.green)
       }
       const col=endBay?a.pale:clad
       if(endBay){
          B(0,yp+.071,-.126,3.713,3.387,.323,a.slate)
          R(0,yp,-.062,0,yp,.117,1.053,0x343b3e,20)
          arc(0,yp,.219,1.007,1.207,.244,a.pale,24,0,tau)
          for(let i=-1;i<=1;i++){
             B(i*.51,yp,.182,.067,i?1.728:2.048,.099,a.brass)
             B(0,yp+i*.526,.157,i?1.715:2.019,.073,.092,a.brass)
          }
          for(let s of S){
             bracket(c,s*1.884,yp+.441,.393,1.079,col)
             B(s*1.791,yp+.309,.086,.428,2.445,.598,a.pale)
             B(s*.932,yp+1.966,.289,2.111,.319,.923,a.pale,0,0,-s*.375)
          }
          arc(0,yp+.232,.472,1.474,1.706,.647,a.pale,24)
          O(0,yp+1.909,.741,.34,.541,.223,a.pale)
       }else{
          B(0,yp,-.211,1.862,2.993,.294,a.green)
          k.plane(0,yp,-.052,1.441,2.489,a.sash)
          for(let s of S){
             B(s*.787,yp,.037,.163,2.631,.326,col)
             B(s*.441,yp+1.532,.086,1.028,.169,.369,col,0,0,-s*.357)
          }
          B(0,yp-1.362,.096,1.921,.131,.394,col)
          if(!annex&&j%2)for(let s of S){
            const x=s*1.32
            band(x,low+.522,.226,.167,.966,a.pale,7)
            O(x,low+1.121,.226,.253,.444,.253,a.pale)
          }
       }
    })
 }
 pier(end)
}
function back(d){
 const {k,a,c,near,far}=d,{B,R,G}=c
 const terminal=77.263
 function wallAt(x,z,rot,len,top,door=false){
   if(len<.101)return
   G(x,0,z,rot,()=>{
      c.use(-1)
      const n=max(1,floor(len/3.068)),w=len/n
      let lo=-1.822
      for(let i=0;i<=4;i++){
        const hi=i<4?L[i]+.685:top
        if(hi<lo+.082)break
        B(0,avg(lo,hi),-.176,len,hi-lo,.342,a.upper)
        if(!far)for(let y=lo+1.673;y<hi-.921;y+=3.832)for(let j=0;j<n;j++){
           const u=w*(j+.5-n*.5)
           if(y<1||w<1.26)continue
           k.plane(u,y,.019,min(1.53,w*.558),1.711,a.sash)
        }
        if(i===4)break
        const roomH=i===3?2.404:i===0?3.734:2.239
        const lit=near&&door&&(i===2||i===0)
        const y=hi+roomH*.5
        for(let j=0;j<n;j++){
           const u=w*(j+.5-n*.5),ww=min(w*.494,1.483)
           for(let s of S)B(u+s*(w+ww)*.25,y,-.175,(w-ww)*.5,roomH,.344,a.upper)
           k.plane(u,y,-.151,ww,roomH,lit?a.shop:a.sash)
           if(lit)k.plane(u,y,-.184,ww,roomH,a.sashIn)
        }
        lo=hi+roomH
      }
      B(0,terminal-.128,.028,len,.312,.437,a.pale)
   })
 }
 for(let [i,[x,u,z]]of ashlar.entries())k.phases(function returnBays(){
    wallAt(avg(x,u)+(i===0?.057:0),z,0,u-x-(i===0?.114:0),terminal,true)
    if(i)wallAt(x,avg(z,ashlar[i-1][2]),z>ashlar[i-1][2]?-H:H,abs(z-ashlar[i-1][2])-.353,terminal)
 })
 k.phases(function eastWall(){
    wallAt(E,avg(N,-11.651),H,-11.651-N-.258,terminal)
 })
}
function skyline(d){
 const {k,a,c,near,far}=d,{B,R,G,band}=c
 c.use(-1)
 for(let [i,[x,u,z]]of ashlar.entries()){
    const lo=i?x:W+1.753,hi=i===4?u-.288:u
    const north=N+1.287
    B(avg(lo,hi),77.531,avg(north,z),hi-lo,.187,z-north-.214,0x716c65)
    B(avg(lo,hi),77.536,z-.211,hi-lo,.749,.257,0x93887a)
    if(i===1||i===2)continue
    B(avg(lo,hi),77.612,north+.398,hi-lo,.503,.244,a.green)
 }
 B(71.327,77.567,-12.121,37.454,.309,.367,a.pale)
 // The higher service towers sit on the south side of the original
 // building. They account for most of the difference to the city's BIN height.
 for(let [x,z,w,l,h]of [[23.213,-20.044,5.521,10.227,82.657],[31.287,-24.147,6.432,6.532,84.327],
    [37.765,-21.071,2.891,8.612,82.516],[43.775,-21.951,9.072,10.649,95.0214],
    [58.993,-17.372,9.453,8.577,84.331],[75.473,-22.652,18.478,8.743,80.549]]){
    B(x,avg(h,77.344),z,w,h-77.344,l,a.upper)
    B(x,h-.178,z,w+.372,.296,l+.31,0x645b54)
    if(far)continue
    for(let s of S)for(let j=0;j<floor(w/1.52);j++){
       const u=x+(j+.5-floor(w/1.52)*.5)*1.496
       B(u,h-1.832,z+s*(l*.5+.034),1.062,1.741,.062,0x393834)
       if(near)for(let i=-3;i<=3;i++)B(u,h-1.833+i*.224,z+s*(l*.5+.112),1.091,.063,.102,0x76706a)
    }
 }
 if(far)return
 for(let [x,z,r,y]of [[68.546,-25.471,1.851,80.932],[77.112,-25.465,1.844,80.939],[84.921,-25.441,1.844,80.82],
   [84.073,-15.87,1.837,79.884],[50.491,-19.828,1.266,80.071],[25.791,-15.463,1.106,81.192]]){
    B(x,avg(77.347,y),z,r*2.217,y-77.347,r*2.217,0x959086)
    band(x,y+.051,z,r,.136,0x574f44,14)
    if(near)for(let j=0;j<6;j++)G(x,y+.168,z,j*tau/6,()=>{
       B(r*.416,0,.037,r*.846,.067,.339,0x767672,.192,.226)
    })
    band(x,y+.209,z,r*.201,.145,a.green,8)
 }
 for(let [x,z]of [[21.23,-14.672],[29.329,-21.653],[67.137,-18.593],[73.732,-16.29],[76.364,-16.279],[79.051,-16.279]]){
    B(x,78.551,z,2.314,2.391,3.797,0xbcb8ae)
    B(x,79.805,z,2.44,.178,3.986,0xe0dfd6)
    for(let j=0;j<8;j++)B(x,78.398+j*.157,z+1.903,1.991,.065,.072,0x635e55)
 }
}
const rust=[0x924934,7],walnut=[0x503022,8],mahogany=[0x381c17,8],polish=[0x9b7548,1],honey=[0xf1d8a4,1]
const smoke=[0x749093,9],moss=[0x1f5652,7],plum=[0x583043,7],wine=[0x7e233c,7],linen=[0xe7dac6,7]
const wallCol=[0xe4ded0,[0xd3bd9e,5],[0xece0d2,5],walnut,[0xc4ae93,5],[0xc5af8c,8]]
function sheeting(c,w,h,style=0,detail=true){
 const {B,R,jewel}=c,dark=style===3||style===5
 const light=dark?walnut:cream,base=dark?mahogany:marble
 B(0,.161,.047,w,.316,.097,base)
 B(0,.329,.069,w,.057,.128,dark?bronze:pearl)
 B(0,1.019,.06,w,.121,.117,light)
 B(0,1.105,.083,w,.033,.153,polish)
 for(let j=0;j<3;j++){
    const d=.361-.113*j
    B(0,h-.071-.133*j,d*.5,w,.139,d,dark?walnut:j===1?panelIvory:white)
 }
 B(0,h-.402,.061,w,.046,.163,gilt)
 if(!detail)return
 const n=max(1,round(w/2.71)),width=w/n
 if(width<1.17)return
 for(let j=0;j<n;j++){
    const x=width*(j+.5-n*.5)
    for(let z of [1.399,h-.687])B(x,z,.041,width-.372,.038,.044,dark?bronze:pearl)
    for(let s of S){
        B(x+s*(width*.5-.204),avg(1.399,h-.687),.041,.039,h-2.097,.045,dark?bronze:pearl)
        if(width>2.14)B(x+s*(width*.5-.132),avg(1.399,h-.687),.037,.021,h-2.226,.028,dark?polish:gilt)
    }
 }
}
function detailWalls(d,f){
 const {k,c}=d,{B,G}=c
 c.use(f,false)
 for(let [x,u,z,v,m,lo,top]of walls[f]){
   const y=L[f]+lo,h=top-lo,w=u-x,l=v-z,X=avg(x,u),Z=avg(z,v)
   B(X,y+h*.5,Z,w,h,l,wallCol[m])
   if(h<2.12)continue
   if(w>l){
      for(let s of S)G(X,y,Z+s*l*.5,s>0?0:PI,()=>sheeting(c,w,h,m))
   }else{
      for(let s of S)G(X+s*w*.5,y,Z,s*H,()=>sheeting(c,l,h,m))
   }
 }
}
function tray(c,x,z,w,h,y,paint=pearl,cloud=false){
 const {B,print}=c
 for(let i=0;i<4;i++){
    const inset=i*.094,col=[white,gilt,paint,cream][i],width=i===1?.043:.111
    for(let s of S){
       B(x,y-.28+i*.039,z+s*(h*.5-inset),w-2*inset,.173,width,col)
       B(x+s*(w*.5-inset),y-.28+i*.039,z,width,.173,h-2*inset-.098,col)
    }
 }
 if(cloud)print(x,y-.019,z,w-.53,h-.528,1,0,H)
 else B(x,y-.063,z,w-.509,.134,h-.513,paint)
}
function floorsAt(d,f){
 const {c}=d,{B,panel}=c
 c.use(f,false)
 const y=L[f],h=HGT[f]
 let rects=ashlar.map(([x,u,z])=>[max(x,W+.08),min(u,E-.089),N+.068,z-.066])
 if(f===3)rects=[[19.429,54.709,-29.416,-15.658],[54.709,90.716,-29.416,-12.012]]
 if(!f){
   rects=remove(rects,[W,26.648,N,-8.046])
   rects=remove(rects,[coleX,E,-30.739,-11.651])
   let cases=[[W+.071,26.648,N+.083,-8.127]]
   for(let [x]of front)panel([x-1.578,x+1.578,N-.051,N+.07],grade-.122,.244,[0xeee5d6,15])
   for(let [z,lo]of stores){
      cases=remove(cases,[W,W+2.544,z-1.167,z+1.167])
      c.incline(W-1.842,lo-.161,z,W-.133,lo-.04,z,2.339,.08,[0xdacdc0,15])
      c.incline(W-.133,lo-.053,z,W+2.544,shop-.053,z,2.339,.106,[0xe3dccc,15])
   }
   for(let r of cases)panel(r,shop-.097,.194,[0xd7c6ad,15])
   panel([coleX+.91,87.418,-27.692,-14.944],bar-.294,.588,[0x1e2642,14])
   for(let i=0;i<3;i++){
      const u=coleX+.92*(i+.5)/3
      B(u,grade+(bar-grade)*(i+1)/3-.307,coleZ,.92/3,.614,3.784,walnut)
      B(u-.142,grade+(bar-grade)*(i+1)/3-.012,coleZ,.037,.03,3.786,gilt)
   }
 }
 const top=f===0?remove(ashlar.map(([x,u,z])=>[max(x,W+.08),min(u,E-.089),N+.068,z-.066]),grand):rects
 if(f===1)rects=remove(rects,grand)
 for(let r of rects)panel(r,y-.122,.244,f===0?[0xf0e6d7,15]:f===1?[0xcec2ac,15]:f===2?[0xaa8c74,16]:[0xb1a092,14])
 for(let r of top)panel(r,y+h+.041,.082,f===2?0xece5de:f===3?0xf1e5d7:0xe4d9c9)
}
function elevator(d,f){
 const {c}=d,{B,R,O,arc,text,G}=c
 c.use(f)
 const h=HGT[f],y=L[f]
 G(X,y,-17.882,PI,()=>{
   for(let q=-1;q<=1;q++){
      const x=q*2.92
      B(x,1.286,.125,2.116,2.578,.241,mahogany)
      for(let s of S){
         B(x+s*.451,1.248,.269,.887,2.493,.064,bronze)
         B(x+s*.451,1.301,.308,.691,2.157,.019,gilt)
         B(x+s*.451,1.301,.324,.629,2.091,.017,polish)
         B(x+s*.932,1.261,.322,.092,2.543,.188,honey)
         for(let n=0;n<3;n++)B(x+s*(1.037+n*.032),1.287,.291,.026,2.591,.111,polish)
         arc(x+s*.451,1.421,.344,.152,.177,.027,honey,14,0,tau)
      }
      B(x,2.511,.319,2.243,.178,.159,gilt)
      B(x,2.655,.304,2.276,.097,.208,walnut)
      B(x,.031,.48,2.156,.06,.533,gilt)
      R(x,2.691,.349,x,2.691,.399,.155,mahogany,14)
      text(20+f,x,2.693,.404,.117,.144,0,0xffe7ab)
      if(h>3.6)arc(x,2.711,.296,.612,.689,.132,gilt,15)
   }
   for(let s of S){
      B(s*1.457,1.43,.141,.243,.799,.093,polish)
      for(let j=0;j<2;j++)R(s*1.457,1.294+j*.183,.179,s*1.457,1.294+j*.183,.231,.052,j?light:honey,10)
      B(s*1.453,2.148,.181,.13,.445,.157,walnut)
      B(s*1.453,2.176,.281,.084,.321,.087,light)
   }
   if(h>3.7)text(16+f,0,3.39,.129,2.067,.243,0,0x614023)
   B(0,.013,1.88,7.781,.026,2.214,[0x844334,13])
   for(let z of [.912,2.841])B(0,.033,z,7.433,.015,.046,honey)
 })
}
function lobby(d){
 const {c,k,a}=d,{G,B,arc,fan,print,R,jewel,text}=c
 c.use(0)
 G(M,grade,-29.486,0,()=>{
   B(0,2.293,0,8.174,4.546,.127,smoke)
   for(let j=-5;j<=5;j++){
      const x=j*.799
      B(x,2.294,.076,.063,4.581,.09,bronze)
      for(let h of [1.203,1.52,2.614,3.794,4.574])B(x,h,.113,.821,.046,.077,polish)
   }
   for(let s of S){
      B(s*2.896,4.733,.062,1.988,1.091,.109,smoke)
      G(s*2.905,4.187,.176,0,()=>{
         print(0,.498,.129,1.946,1.099,2)
         arc(0,.246,.127,.872,.944,.184,bronze,22)
         B(0,.229,.174,1.947,.097,.126,polish)
         for(let j=-2;j<=2;j++)B(j*.281,.743,.19,.039,.885,.048,bronze)
      })
   }
   for(let s of S){
      B(s*.785,1.857,.161,.097,3.727,.139,bronze)
      arc(s*.367,2.968,.181,.279,.302,.083,polish,15,0,tau)
      B(s*.121,1.471,.238,.047,.657,.064,gilt)
   }
 })
 tray(c,M,-24.552,16.468,9.471,ceilY(0),[0xc9b099,13],true)
 B(M,grade+.016,-23.194,3.642,.032,8.703,[0x961929,7])
 for(let s of S){
    for(let [u,v,w]of [[1.679,mahogany,.091],[1.566,gilt,.027],[1.489,mahogany,.035]])B(M+s*u,grade+.039,-23.191,w,.019,8.516,v)
    if(s>0)for(let [x,z,a]of [[26.778,-23.642,H],[49.111,-26.894,-H]])G(x,grade,z,a,()=>{
       B(0,2.836,.086,3.683,3.206,.099,walnut)
       B(0,2.834,.153,3.415,2.959,.066,mirror)
       for(let y of [1.243,4.436])B(0,y,.219,3.741,.111,.199,gilt)
       for(let q of S)B(q*1.749,2.836,.234,.097,3.197,.198,polish)
    })
 }
 G(49.246,grade,coleZ,-H,()=>{
    B(0,5.13,.088,4.683,1.798,.494,panelIvory)
    B(0,4.172,.127,4.791,.206,.596,marble)
    for(let s of S)B(s*2.022,2.119,.124,.314,4.157,.543,marble)
    text(7,0,4.663,.372,3.145,.212,0,0x66402b)
 })
}
function staircase(d){
 const {c}=d,{B,R,G,panel,band,arc,print,incline}=c
 // Frame the paired flights once, then keep this mesh resident while
 // the viewer is in either landing or on the intermediate turn.
 c.use(0,false)
 const mid=avg(grade,second)
 panel([west,heel,grand[2],grand[3]],mid-.151,.302,[0xe4d7c4,15])
 B(avg(west,heel),mid+.012,avg(...stairZ),heel-west-.096,.024,3.608,[0x85313b,14])
 for(let n=0;n<2;n++){
    const low=n?mid:grade,high=n?second:mid
    const a=n?heel:toe,b=n?toe:heel,z=stairZ[n]
    incline(a,low-.269,z,b,high-.269,z,1.931,.34,marble)
    for(let i=0;i<count;i++){
       const x=a+(b-a)*(i+.5)/count,y=low+rise*(i+1)
       B(x,y-.122,z,run,.242,1.917,marble)
       B(x,y-.073,z,run+.003,.154,1.578,[0x931e2e,7])
       for(let s of S){
          B(x,y+.009,z+s*.692,run,.01,.034,gilt)
          const side=z+s*.851
          band(x,y+.448,side,.021,.908,bronze,6)
          band(x,y+.421,side,.04,.187,honey,6)
          if(i%5===0)band(x,y+.494,side,.043,.979,polish,7)
       }
       B(x+(n?-1:1)*.146,y-.021,z,.044,.046,1.837,gilt)
    }
    for(let s of S){
       const v=z+s*.848
       R(a,low+.978,v,b,high+.978,v,.043,walnut,10)
       R(a,low+.901,v,b,high+.901,v,.029,gilt,8)
       for(let [x,y]of [[a,low],[b,high]]){
          band(x,y+.446,v,.074,1.044,walnut)
          band(x,y+.757,v,.091,.219,gilt)
          c.O(x,y+1.046,v,.102,.114,.102,honey)
       }
    }
 }
 for(let s of S){
    const z=avg(...stairZ)+s*1.844
    R(west+.099,mid+.961,z,heel,mid+.961,z,.042,walnut)
    B(heel+.05,second+2.279,z,.15,4.403,.322,marble)
 }
 G(west+.028,mid,avg(...stairZ),H,()=>{
   B(0,2.18,.159,3.296,1.842,.119,walnut)
   print(0,2.179,.229,3.128,1.706,2)
   for(let y of [1.26,3.115])B(0,y,.256,3.426,.069,.059,gilt)
   for(let s of S)B(s*1.638,2.188,.251,.081,1.926,.081,gilt)
 })
}
function drawingRoom(d){
 const {c}=d,{B,R,G,O,arc,text,band,panel}=c
 c.use(0)
 const h=HGT[0]
 for(let s of S){
    const z=coleZ+s*4.927
    for(let x of [54.093,60.042,65.991]){
       B(x,grade+.146,z,5.401,.294,.384,marble)
       B(x,grade+1.072,z,5.443,.201,.491,panelIvory)
       B(x,grade+1.199,z,5.472,.051,.479,marble)
       for(let i=-6;i<=6;i++){
          const u=x+i*.393
          band(u,grade+.618,z,.071,.821,marble,8)
          O(u,grade+.603,z,.127,.243,.127,marble)
          band(u,grade+.887,z,.109,.091,cream,8)
       }
       B(x,grade+5.062,z,5.454,1.621,.511,cream)
       B(x,grade+4.294,z,5.463,.169,.671,marble)
       B(x,grade+5.807,z,5.448,.088,.782,gilt)
       R(x,grade+5.138,z,x,grade+5.138,z-s*.416,.366,panelIvory,13)
    }
    for(let x of [51.138,57.055,63.051,69.071]){
       B(x,grade+2.774,z-s*.346,.727,2.869,.132,smoke)
       for(let y of [1.292,4.213])B(x,grade+y,z-s*.391,.756,.058,.043,polish)
    }
 }
 for(let x of [54.093,60.042,65.991])tray(c,x,coleZ,5.897,9.174,ceilY(0),[0x937964,13])
 panel([49.611,69.836,coleZ-4.741,coleZ+4.741],grade+.014,.028,[0xc7b49a,13])
 G(coleX,grade,coleZ,-H,()=>{
    const dark=mahogany
    for(let s of S){
       B(s*1.807,2.343,0,.152,4.757,.369,dark)
       B(s*1.716,2.342,.158,.038,4.756,.031,gilt)
       B(s*2.804,2.226,.217,1.502,3.744,.061,smoke)
       G(s*1.748,0,.021,-s*H,()=>{
          d.k.plane(-s*.787,2.303,.014,1.529,3.852,d.a.clear)
          for(let n of [0,-1.541])B(s*n,2.316,.061,.059,3.964,.074,polish)
          for(let y of [.426,2.217,4.221])B(-s*.779,y,.054,1.567,.074,.077,polish)
       })
    }
    B(0,5.521,0,4.111,1.091,.494,dark)
    B(0,4.527,.039,4.248,.526,.557,walnut)
    B(0,4.913,.017,4.283,.174,.613,gilt)
    text(8,0,4.546,.339,2.254,.232,0,0xf3d7a1)
 })
 G(55.762,grade,-15.126,PI,()=>{
    B(0,5.143,.077,3.139,1.801,.408,marble)
    B(0,4.243,.098,3.197,.159,.577,cream)
    text(9,0,4.586,.298,2.127,.201,0,0x574025)
 })
 tray(c,55.618,-9.337,10.617,9.456,ceilY(0),marble,true)
 for(let x of [51.159,54.058,56.957,59.856])G(x,grade,-3.882,PI,()=>{
    B(0,2.764,.113,2.463,4.431,.172,smoke)
    for(let s of S){
        B(s*1.146,2.807,.248,.313,4.493,.304,[0xd8c4a3,10])
        B(s*.321,2.717,.211,.039,4.104,.043,bronze)
        B(0,2.727+s*.771,.218,2.143,.052,.047,gilt)
    }
    B(0,4.993,.279,2.63,.207,.331,linen)
 })
}
function kingCole(d){
 const {k,c,a}=d,{B,R,G,O,band,jewel,text,print}=c
 c.use(0)
 const col=[0x301e18,8],panel=[0x512e24,8],counter=[0x3e3531,5]
 const rng=k.rng(1934)
 G(86.793,bar,coleZ,-H,()=>{
    const w=11.442
    B(0,4.553,w*.648,w,1.026,15.74,[0x23443d,4])
    for(let z of [2.087,8.216,14.339])B(0,3.923,z,w,.159,.296,mahogany)
    for(let s of S){
       B(s*5.437,2.096,7.702,.147,4.211,15.69,col)
       for(let i=0;i<7;i++){
          const z=1.144+i*2.211
          B(s*5.269,2.236,z,.158,3.372,1.961,panel)
          B(s*5.166,2.241,z,.073,3.104,1.721,walnut)
          B(s*5.119,2.251,z,.046,2.951,1.607,col)
          B(s*5.063,2.217,z,.115,.512,.22,gilt)
          B(s*4.989,2.347,z,.139,.317,.141,light)
       }
       for(let h of [.213,.977,3.796])B(s*5.13,h,7.628,.307,.127,15.34,walnut)
    }
    B(0,2.027,.212,10.737,4.194,.528,col)
    B(0,2.649,.429,10.451,2.699,.213,polish)
    print(0,2.622,.551,10.173,2.437,0)
    for(let y of [1.31,3.933])B(0,y,.544,10.386,.086,.179,gilt)
    B(0,3.88,.608,10.249,.039,.051,light)
    for(let s of S){
       B(s*5.095,2.622,.581,.13,2.614,.123,honey)
       B(s*1.677,2.624,.565,.029,2.411,.064,polish)
    }
    for(let row=0;row<3;row++){
       const h=.923+(2-row)*.189,z=.886+row*.313
       B(0,h-.132,z,9.704,.277,.302,mahogany)
       B(0,h-.013,z+.134,9.719,.031,.064,light)
       for(let j=0;j<45;j++){
          if(rng()<.208)continue
          const x=(j-22)*.196,r=.043+rng()*.022,H=.14+.121*rng()
          const glass=[[0x754427,4],[0x333926,4],[0xb46c2b,4],[0x88928b,4],[0x592e24,4]][floor(rng()*5)]
          band(x,h+H*.5,z,r,H,glass,6)
          band(x,h+H+.05,z,r*.451,.122,glass,5)
          B(x,h+H*.506,z+r,.087,.094,.014,rng()>.48?linen:0xb89655)
          band(x,h+H+.117,z,r*.486,.021,bronze,5)
       }
    }
    B(0,.555,3.104,9.883,1.112,.813,mahogany)
    B(0,1.118,3.021,10.135,.156,1.313,counter)
    B(0,1.036,3.649,10.114,.043,.061,gilt)
    R(-4.818,.229,3.781,4.811,.229,3.781,.032,polish)
    for(let j=-5;j<=5;j++){
       const x=j*.851
       B(x,.545,3.544,.792,.761,.069,walnut)
       if(j%2===0){
          R(x,.223,3.532,x,.228,3.821,.028,gilt)
          band(x,1.378,2.858,.017,.336,honey,7)
          band(x,1.547,2.858,.138,.171,light,11)
       }
    }
 })
}
function drapery(c,x,z,y,a,w,h,col,open=.802){
 const {B,R,O,G}=c
 G(x,y,z,a,()=>{
   B(0,h,.173,w+.172,.267,.311,col)
   B(0,h-.148,.294,w+.196,.049,.072,honey)
   R(-w*.55,h+.156,.252,w*.55,h+.156,.252,.024,gilt,8)
   for(let s of S){
      const u=s*w*.49
      O(s*w*.553,h+.159,.254,.06,.057,.057,gilt)
      for(let j=0;j<3;j++){
         const v=u-s*(1-open)*w*(j+.5)/3
         B(v,h*.5,.138+.066*(j%2),w*(1-open)/3+.046,h,.125,col,0,0,s*.017*(j-1))
      }
      B(u*.863,h*.38,.247,w*(1-open)+.099,.087,.203,gilt,0,0,-s*.082)
      O(u*.707,h*.293,.289,.036,h*.104,.042,honey)
   }
 })
}
function gallery(d){
 const {c,k}=d,{B,G,R,arc,text,panel,band,O}=c
 c.use(1)
 const y=second,h=HGT[1],rr=k.rng(1817)
 const plumSilk=[0x533143,10],damask=[0xc7b597,13]
 tray(c,27.891,-26.387,19.984,7.05,ceilY(1),damask)
 panel([17.671,38.122,-29.925,-22.729],y+.009,.018,[0x8e7866,13])
 for(let x of streetBays.slice(0,6)){
    drapery(c,x,N+.376,y,0,x<21?2.927:2.448,3.918,plumSilk,.81)
    for(let s of S){
       B(x+s*1.32,y+2.132,N+.599,.129,4.061,.221,polish)
       B(x+s*1.319,y+3.853,N+.711,.243,.269,.309,honey)
    }
 }
 for(let x of [24.316,34.123])G(x,y,-22.334,0,()=>{
    B(0,3.876,0,2.554,1.503,.394,marble)
    B(0,3.151,.051,2.869,.147,.422,gilt)
    for(let s of S)B(s*1.118,1.583,.071,.181,3.192,.427,walnut)
    text(10,0,3.652,.216,1.871,.181,0,0x532c19)
    arc(0,3.411,-.266,.791,.866,.246,honey,16)
 })
 for(let x of [19.814,28.898,36.891]){
    const w=x>33?1.594:3.498
    B(x,y+2.306,-22.757,w,2.851,.133,mirror)
    for(let s of S){
       B(x+s*w*.51,y+2.303,-22.818,.092,2.982,.125,polish)
       B(x,y+2.312+s*1.449,-22.821,w+.201,.108,.118,honey)
       B(x+s*w*.214,y+2.31,-22.83,.021,2.834,.06,bronze)
    }
 }
 panel([19.033,37.241,-27.123,-25.652],y+.024,.012,linen)
 for(let s of S){
    B(28.167,y+.031,-26.385+s*.707,18.117,.017,.032,gilt)
    B(20.892+s*.218,y+4.04,-26.389,.182,.178,3.721,gilt)
 }
 // Dark library. Boolean aisle and frame widths match the reader's table.
 tray(c,53.304,-27.664,6.726,4.703,ceilY(1),walnut)
 for(let s of S)G(53.381+s*3.303,y,-27.723,-s*H,()=>{
    B(0,2.104,.107,4.53,4.132,.241,mahogany)
    for(let i=0;i<6;i++){
       const h=.833+i*.435
       B(0,h,.211,4.576,.056,.479,walnut)
       for(let j=0;j<38;j++){
          const x=(j-18.5)*.112,H=.256+rr()*.153
          const col=[0x472221,0x474429,0x7a5138,0x283644,0x756646,0x623438][floor(rr()*6)]
          B(x,h+H*.5+.026,.294,.101,H,.176,col)
          if(j%4===1)B(x,h+.116,.391,.083,.024,.018,gilt)
       }
    }
    for(let x of [-1.903,0,1.903])B(x,2.126,.396,.072,3.976,.126,walnut)
 })
 for(let [x,z,w,t]of [[53.345,-25.023,1.906,11],[62.429,-23.155,2.361,12]]){
    B(x,y+3.873,z,w+.305,1.472,.291,marble)
    B(x,y+3.109,z,w+.65,.176,.434,walnut)
    text(t,x,y+3.646,z+.173,w*.825,.198,0,0x513222)
    for(let s of S)B(x+s*w*.489,y+1.531,z,.139,3.163,.377,gilt)
 }
 tray(c,62.417,-26.711,9.918,5.898,ceilY(1),damask)
 for(let x of annexBays.slice(1,4))drapery(c,x,-30.292,y,0,2.663,3.971,[0xbd9f79,10])
 panel([18.595,26.878,-14.773,-9.003],y+.012,.024,[0xb6a88d,14])
 for(let z of [-13.191,-10.115])for(let x of [19.911,24.053])G(x,y,z,0,()=>{
   band(0,.493,0,.178,.866,bronze)
   band(0,.94,0,.733,.105,marble)
   O(0,1.207,0,.181,.252,.181,smoke)
   for(let j=0;j<8;j++)O(.151*cos(j*2.4),1.521+.038*j,.15*sin(j*2.4),.128,.122,.132,j%2?plum:wine)
 })
}
function residence(d){
 const {c,k}=d,{B,G,text,print,panel}=c
 c.use(2)
 const y=suite,h=HGT[2]
 panel([26.794,76.764,-22.853,-20.021],y+.016,.032,[0x665146,14])
 for(let s of S)B(51.092,y+.039,-21.461+s*1.288,49.661,.017,.061,honey)
 // Close the corridor with paired door leaves and individually numbered plates.
 for(let i=0;i<13;i++){
    let x=31.569+i*3.604
    G(x,y,-23.656,0,()=>{
      B(0,1.293,.075,1.537,2.568,.135,mahogany)
      B(0,1.269,.144,1.343,2.484,.064,walnut)
      for(let s of S)B(s*.654,1.24,.196,.034,2.481,.067,polish)
      for(let h of [.741,1.901])B(0,h,.192,1.044,.823,.062,[0x563324,8])
      B(.519,1.167,.244,.092,.246,.064,gilt)
      B(.468,1.139,.294,.192,.036,.051,honey)
      B(-1.167,1.614,.137,.371,.256,.058,walnut)
      text(24+i,-1.167,1.612,.173,.268,.137,0,0xe4c98c)
      B(-1.171,2.089,.207,.13,.391,.195,light)
    })
 }
 for(let [x,z,w,angle]of [[29.317,-21.914,2.112,H],[63.976,-19.318,1.704,PI],[58.708,-14.471,1.766,PI],[69.471,-16.924,1.735,-H],[57.544,-8.056,1.606,PI]]){
   G(x,y,z,angle,()=>{
      B(0,2.829,0,w+.173,.897,.312,cream)
      B(0,2.423,0,w+.311,.171,.411,walnut)
      for(let s of S)B(s*w*.483,1.232,0,.139,2.453,.355,walnut)
   })
 }
 for(let z of fifthBays.slice(0,4))drapery(c,W+.42,z,y,H,2.694,2.883,[0x776352,10])
 for(let x of [19.991,24.712,27.791])drapery(c,x,-30.295,y,0,2.764,2.798,[0xb3977f,10])
 panel([18.697,25.126,-29.819,-25.28],y+.017,.034,[0x796f62,14])
 panel([60.83,66.448,-16.269,-12.107],y+.017,.034,[0xcebeab,13])
 for(let x of [63.541,66.759,70.196,73.651])drapery(c,x,-12.128,y,PI,2.364,2.731,[0xb6a48c,10])
 for(let x of [57.149,60.432])drapery(c,x,-.464,y,PI,2.569,2.687,[0xdfd1bc,10])
 for(let [x,z,w]of [[20.962,-16.152,3.974],[59.893,-8.297,2.177],[66.74,-19.022,2.535]]){
   G(x,y,z,PI,()=>{
     B(0,1.836,.071,w,1.433,.091,walnut)
     print(0,1.826,.125,w-.126,1.312,1)
   })
 }
 for(let x of [31.271,39.442,47.617,55.789,63.961,72.133]){
    B(x,y+3.152,-21.469,.363,.155,.393,honey)
    B(x,y+3.044,-21.471,.24,.106,.253,light)
 }
 tray(c,23.077,-22.842,10.922,12.642,ceilY(2),cream)
}
function roofRooms(d){
 const {k,c}=d,{B,G,R,O,arc,panel,text,band,print}=c
 c.use(3)
 const y=roof,h=HGT[3]
 const u=77.261,v=-21.363,damask=[0xedddca,13]
 // Barrel soffits roll into an open sky panel. The arched pelmets repeat
 // the window cadence on the opposite face over the dance floor.
 B(u,y+h-.071,v,24.931,.127,12.794,marble)
 print(u,y+h-.162,v,24.348,12.227,1,0,H)
 for(let s of S){
    for(let i=0;i<5;i++){
       const a=(i+.5)*H/5,r=1.553
       B(u,y+h-.161-r*(1-sin(a)),v+s*(6.044+r*cos(a)),25.856,.184,.554,damask,0,s*(a-H))
       B(u+s*(11.39+r*cos(a)),y+h-.161-r*(1-sin(a)),v,.552,.146,12.36,damask,0,0,s*(H-a))
    }
    B(u,y+h-.229,v+s*6.087,24.11,.113,.177,gilt)
    B(u+s*11.576,y+h-.247,v,.144,.118,12.199,gilt)
    for(let i=0;i<6;i++){
       const X=u+(i-2.5)*4.113
       G(X,y,v+s*7.122,s>0?PI:0,()=>{
          if(s>0)B(0,1.858,.045,3.711,3.599,.131,smoke)
          B(0,1.831,.143,3.164,3.654,.093,[0xbac5cb,10])
          for(let q of S){
             B(q*1.532,1.808,.316,.621,3.626,.314,[0x857580,10])
             B(q*1.524,1.474,.516,.719,.093,.106,honey)
             O(q*1.197,1.23,.526,.075,.282,.062,gilt)
          }
          arc(0,1.936,.613,1.611,1.723,.297,panelIvory,18)
          arc(0,1.936,.762,1.578,1.626,.061,gilt,18)
          B(-2.031,1.429,.182,.279,2.854,.276,marble)
          B(-2.031,2.884,.226,.304,.132,.469,gilt)
       })
    }
 }
 for(let s of S)for(let q of [-1,1])B(u+s*7.281,y+h-.226,v+q*2.879,.064,.064,5.833,gilt)
 panel([70.025,84.487,-24.602,-18.124],y+.019,.038,[0xbb8e61,16])
 for(let s of S){
    B(u,y+.042,v+s*3.171,14.207,.022,.054,bronze)
    B(u+s*7.016,y+.042,v,.057,.022,6.398,bronze)
 }
 for(let [x,z,w,t]of [[41.316,-22.484,3.179,13],[64.15,-21.349,3.877,14]])G(x,y,z,t===13?H:-H,()=>{
    B(0,3.993,0,w+.217,1.831,.467,marble)
    B(0,3.152,.027,w+.469,.193,.587,gilt)
    for(let s of S)B(s*(w*.5-.069),1.597,.162,.168,3.183,.377,marble)
    text(t,0,3.652,.279,w*.71,.235,0,0x684029)
    arc(0,3.317,.248,.857,.898,.104,honey,18)
 })
 // The adjacent penthouse is deliberately lower than the ballroom.
 B(30.407,y+2.801,-22.559,21.318,.202,13.473,cream)
 for(let x of [24.369,30.229,36.088])tray(c,x,-22.542,5.677,10.292,y+2.694,linen)
 tray(c,52.783,-22.644,20.887,11.573,ceilY(3),marble)
 for(let x of [22.794,25.908,29.022,32.136,35.25,38.364])drapery(c,x,-28.927,y,0,2.368,2.441,[0xb0a28e,10])
}
function display(c,x,y,z,w,timepiece=false){
 const {B,R,G,arc,band,jewel,O,text}=c
 G(x,y,z,0,()=>{
    const suede=timepiece?[0xd9c5a6,7]:[0x202944,7]
    B(0,.558,0,w,1.096,.581,timepiece?walnut:suede)
    B(0,1.147,0,w+.034,.115,.609,polish)
    B(0,1.927,-.289,w,1.531,.104,suede)
    B(0,2.677,0,w+.02,.114,.67,bronze)
    B(0,2.596,.022,w*.894,.047,.496,light)
    for(let s of S)B(s*(w*.5-.024),1.902,.276,.042,1.544,.044,honey)
    if(!timepiece){
       O(0,1.862,.039,.261,.357,.142,cream)
       O(0,1.546,.032,.207,.277,.169,linen)
       B(0,1.288,.036,.628,.163,.427,linen)
       for(let j=-8;j<=8;j++){
          const t=j*.174
          jewel(.234*sin(t),1.938-.31*cos(t),.188,.034,.047,.035,j%3?cool:silver)
       }
       jewel(0,1.553,.219,.078,.113,.063,ice)
       arc(0,2.011,.017,.403,.424,.027,gilt,14)
       text(6,0,2.397,.097,.336,.124,0,0xe9ce9e)
    }else{
       for(let i=-1;i<=1;i++){
          const q=w*.279*i
          B(q,1.617,.061,.164,.683,.109,mahogany,0,0,-.078*i)
          R(q,1.673,.082,q,1.673,.162,.116,gilt,16)
          R(q,1.673,.164,q,1.673,.189,.098,marble,16)
          B(q+.019,1.699,.199,.013,.11,.011,coal,0,0,-.666)
          B(q-.033,1.666,.196,.084,.011,.012,coal,0,0,.308)
       }
       text(5,0,2.372,.084,.881,.284,0,0x3f281a)
    }
 })
}
function jewelers(d){
 const {k,c}=d,{B,R,G,O,arc,text,band,panel}=c
 c.use(0)
 for(let [j,[z,w,arch,kind]]of retail.entries())if(![1,3].includes(kind)){
    G(W+1.024,shop,z,-H,()=>{
       const n=kind===2?1:w>2.051?2:1
       for(let q=0;q<n;q++)display(c,w*(q+.5-n*.5)/n,0,0,w/n*.843,kind===2)
    })
 }
 for(let x of [19.923,23.974])G(x,shop,N+1.178,PI,()=>display(c,0,0,0,1.902))
 for(let j=0;j<8;j++){
    const z=-28.833+j*2.408,bre=j>4
    G(25.602,shop,z,-H,()=>{
       B(0,2.638,-.153,2.405,5.388,.483,bre?walnut:[0x28324b,8])
       B(0,3.789,.13,2.319,1.244,.118,bre?cream:mirror)
       for(let s of S)B(s*1.064,2.657,.249,.158,5.287,.462,polish)
       display(c,0,0,.44,1.702,bre)
    })
 }
 for(let [z,w,t]of [[-24.184,11.548,3],[-12.993,9.262,5]]){
    const bre=t===5
    B(21.516,shop+5.012,z,9.372,.197,w,bre?panelIvory:0xd2cdca)
    tray(c,21.584,z,7.496,w-.608,shop+4.914,marble)
    B(21.613,shop+.017,z,6.523,.033,w-.97,[bre?0xb6a48c:0x858b99,13])
    for(let s of S)for(let i=0;i<5;i++){
       const x=21.682+s*3.042,v=z+(i-2)*w*.175
       band(x,shop+4.409,v,.016,.846,polish,6)
       O(x,shop+4.017,v,.163,.174,.161,light)
    }
    G(25.113,shop,z,-H,()=>{
       B(0,3.693,.149,5.786,.906,.149,bre?cream:[0x222a43,8])
       text(t,0,3.725,.267,bre?2.287:3.917,.44,0,bre?0x302821:0xe4c99b)
    })
 }
 B(21.67,shop+2.497,-8.589,9.577,5.057,.509,[0xb3a28b,8])
 for(let s of S)B(21.756,shop+2.047,-8.938+s*.033,5.617,2.893,.018,s>0?bronze:mirror)
}
function chandelier(c,h,classic,grand=false){
 const {B,R,O,G,band,jewel}=c
 const metal=classic?bronze:honey,arms=grand?12:8
 const drop=min(grand?1.956:classic?1.374:1.1,h-(grand?3.046:2.494))
 const radius=grand?.863:classic?.681:.502,y=h-drop
 band(0,h-.122,0,radius*.424,.223,metal,16)
 band(0,avg(h,y),0,.039,drop,metal,8)
 for(let i=0;i<4;i++){
    const u=y+i*.187,r=radius*(.34-.056*i)
    band(0,u,0,r,.031,gilt,15)
    O(0,u+.072,0,r*.78,.103,r*.78,i%2?ice:luminous)
 }
 for(let j=0;j<arms;j++){
    G(0,y,0,tau*j/arms,()=>{
       const x=radius
       R(.063,.067,0,x*.546,-.089,0,.018,metal,5)
       R(x*.546,-.089,0,x*.94,.103,0,.021,metal,5)
       R(x*.94,.103,0,x*.944,.305,0,.017,metal,5)
       band(x*.944,.281,0,.077,.038,metal,7)
       band(x*.944,.376,0,.028,.164,luminous,6)
       jewel(x*.944,.504,0,.033,.082,.033,light)
       for(let i=0;i<5;i++){
          const t=i*.2,Y=.234+.368*(1-t)-.171*sin(t*PI)
          jewel((.227+.623*t)*x,Y,.012,.034,.052,.034,i%3?luminous:ice)
       }
       for(let i=0;i<3;i++){
          const v=.429+.181*i
          jewel(x*v,.047-.146*sin(v*PI),0,.046,.159,.042,i%2?ice:cool)
       }
    })
 }
 if(grand){
    const r=radius*.556
    band(0,y-.051,0,r,.079,gilt,28)
    for(let j=0;j<28;j++){
       const t=tau*j/28,u=r*cos(t),v=r*sin(t)
       jewel(u,y-.204,v,.057,.167,.057,j%3?luminous:ice)
       jewel(u*.73,y-.391,v*.73,.064,.157,.064,j%2?luminous:ice)
    }
    O(0,y-.467,0,.259,.092,.259,gilt)
    jewel(0,y-.625,0,.119,.179,.119,cool)
 }
}
function flowers(c,scale,wide=false,pink=false){
 const {B,R,O,band,jewel}=c,q=scale
 band(0,.242*q,0,.155*q,.466*q,smoke,11)
 for(let i=0;i<3;i++)band(0,(.017+i*.215)*q,0,.168*q,.03*q,i===1?polish:honey,13)
 const count=wide?19:9
 for(let j=0;j<count;j++){
    const t=tau*j*.38197,r=sqrt((j+.5)/count)*q*(wide?.429:.327)
    const x=r*cos(t),z=r*sin(t),y=.921*q-.692*r
    R(.051*q*cos(t),.341*q,.051*q*sin(t),x,y,z,.013*q,0x53613c,5)
    jewel(x,y-.088*q,z,.15*q,.087*q,.131*q,j%2?0x34412a:0x5a6743)
    O(x,y,z,.108*q,.096*q,.111*q,pink?[0x911337,0xcc3253,0x61182b][j%3]:[0xece7db,0xc9b1bf,0xe7d8bc,0x9d7892][j%4])
    if(wide){
       for(let i=0;i<4;i++){
          const th=tau*.25*i+t
          jewel(x+cos(th)*q*.089,y+.034*q,z+sin(th)*q*.089,.08*q,.054*q,.079*q,pink?0xa42849:0xf6e7da)
       }
    }
 }
}
function upholstery(c,col,w=.721){
 const {B,R,G,O,band}=c,r=w*.488
 band(0,.339,0,r,.306,col)
 band(0,.176,0,r*.911,.041,polish)
 band(0,.503,0,r*.977,.089,col)
 const P=[],I=[],segments=16
 for(let j=0;j<=segments;j++){
    const t=(j/segments-.5)*3.889,yy=.764+.196*cos(t),x=sin(t),z=-cos(t)
    for(let [q,h]of [[.938,.395],[.928,yy-.054],[1.012,yy+.034],[1.139,yy-.041],[1.119,.394]])P.push(x*r*q,h,z*r*q)
    if(!j)continue
    for(let v=0;v<4;v++){
       const a=(j-1)*5+v
       I.push(a,a+1,a+6,a,a+6,a+5)
    }
 }
 for(let j of [0,segments*5])I.push(j,j+1,j+2,j,j+2,j+3,j,j+3,j+4)
 const g=new c.T.BufferGeometry()
 g.setAttribute('position',new c.T.Float32BufferAttribute(P,3))
 g.setIndex(I);g.computeVertexNormals();c.add(g,col,c.mat.identity())
 for(let s of S)for(let t of S)R(s*r*.596,.251,t*r*.61,s*r*.693,0,t*r*.655,.027,walnut,6)
}
function chiavari(c,small=false){
 const {B,R,band}=c
 const q=small?.227:.244
 B(0,.498,0,2*q,.121,2*q,linen)
 for(let s of S){
    R(s*q,.019,q,s*q*.911,.474,q*.886,.021,polish,6)
    R(s*q,.019,-q,s*q,1.034,-q-.041,.022,gilt,6)
    B(s*q,.231,0,.037,.035,q*2,gilt)
 }
 for(let y of [.612,.921,1.007])B(0,y,-q-.033,q*2,.031,.032,gilt)
 for(let i=-1;i<=1;i++)B(i*.113,.781,-q-.033,.029,.319,.028,polish,0,-.037)
 B(0,.219,q,2*q,.034,.034,gilt)
}
function setting(c,r,y){
 const {B,R,band,O}=c
 band(0,y+.017,r,.137,.022,honey,12)
 band(0,y+.038,r,.124,.027,white,12)
 B(0,y+.068,r,.073,.047,.176,linen,.17)
 for(let s of S)B(s*.162,y+.024,r,.013,.014,.219,silver)
 band(.147,y+.058,r-.17,.008,.098,ice,5)
 O(.147,y+.13,r-.17,.042,.061,.042,ice)
}
function coffeeLamp(c){
 const {B,R,band,O}=c
 band(0,.023,0,.115,.036,polish)
 O(0,.126,0,.059,.117,.059,gilt)
 band(0,.271,0,.018,.192,bronze,7)
 band(0,.353,0,.102,.146,light)
 for(let j=0;j<8;j++)B(.106*cos(j*tau/8),.346,.104*sin(j*tau/8),.011,.164,.011,honey)
 band(0,.438,0,.067,.022,polish)
}
function dining(c,type,n){
 const {B,G,O,band,R}=c
 const gala=type==='banquet',bar=type==='cocktail',tea=type==='tea'
 const r=gala?.961:bar?.459:tea?.612:.67,y=bar?.684:.781
 const cloth=gala?[0x786074,10]:bar?walnut:marble
 if(gala){
    band(0,.406,0,r-.016,.754,cloth,24)
    band(0,.064,0,r,.049,[0x614957,7],24)
 }else{
    band(0,.049,0,r*.591,.093,bronze)
    band(0,.391,0,r*.162,.678,gilt)
 }
 band(0,y-.029,0,r,.062,cloth,20)
 band(0,y-.068,0,r+.008,.024,gala?plum:polish,20)
 const count=gala?8:tea?2:bar?3:4,offset=gala?0:tea?H:.436
 for(let j=0;j<count;j++)G(0,0,0,tau*j/count+offset,()=>{
    const z=r+(gala?.336:bar?.395:.356)
    G(0,0,z,PI,()=>{
       if(gala)chiavari(c)
       else upholstery(c,bar?[0x633c40,7]:tea?(n?moss:rust):[0xa08266,7],bar?.765:.78)
    })
    if(gala||type==='brunch')setting(c,r-.205,y)
    else{
       band(-.132,y+.017,r*.541,.087,.027,white,10)
       band(-.132,y+.077,r*.541,.059,.109,marble,9)
       band(-.132,y+.132,r*.541,.052,.005,mahogany,9)
    }
 })
 G(0,y,0,0,()=>{
    if(gala){
       band(0,.432,0,.034,.856,gilt,8)
       band(0,.811,0,.188,.031,honey)
       G(0,.481,0,0,()=>flowers(c,.994,true))
    }else if(type==='brunch')flowers(c,.367)
    else coffeeLamp(c)
 })
}
function furniture(d,it,f){
 const {c}=d,{B,G,O,R,arc,band,jewel,text,panel}=c
 const {x,z,w,d:depth,rot,n,kind:t,y}=it
 c.use(f)
 G(x,y,z,rot,()=>{
   if(t==='pillar'){
      B(0,2.968,0,w,5.965,depth,[0xcfb494,5])
      for(let [h,height,p]of [[.113,.226,.904],[.67,.884,.827],[1.189,.195,.938],[4.941,.165,.915],[5.253,.36,.978],[5.669,.465,1.074]])B(0,h,0,p,height,p,marble)
      for(let h of [1.287,4.829,5.036])B(0,h,0,.884,.047,.873,gilt)
   }else if(t==='desk'){
      const bronzeSkin=[0xc79a5d,17]
      function bowl(y,w,h,dep,lo,s){
         c.form(0,y,-.142,w,h,dep)
         c.add(new d.T.CylinderGeometry(1,lo,1,42,1,false),s)
      }
      bowl(.118,1.152,.223,.523,.98,walnut)
      bowl(.603,1.323,.984,.636,.875,bronzeSkin)
      bowl(1.109,1.332,.048,.648,1.,walnut)
      bowl(1.131,1.264,.025,.599,1.,mahogany)
      B(n*.318,1.218,-.164,.517,.224,.067,0x211e1c,0,-.127)
      B(-n*.563,1.272,.156,.232,.294,.055,bronze,0,-.187)
      text(41,0,.757,.492,.694,.093,0,0x594222)
   }else if(t==='roses'){
      for(let i=-1;i<=1;i++)G(i*.325,0,.117*cos(i*3),0,()=>{
         band(0,.457,0,.147,.909,mahogany,10)
         G(0,.617+.12*cos(i*2.7),0,0,()=>flowers(c,.696,true,true))
      })
   }else if(t==='sideTable'||t==='bouquet'||t==='coffee'){
      const r=w*.5,h=t==='coffee'?.452:.82
      if(t==='coffee'){
         B(0,h,0,w,.085,depth,marble)
         for(let s of S)for(let q of S)band(w*.413*s,h*.5,depth*.41*q,.037,h,polish,6)
         B(.132,h+.081,.106,.361,.058,.25,mahogany,.21)
      }else{
         band(0,.078,0,r*.734,.145,walnut)
         band(0,.396,0,r*.206,.639,walnut)
         O(0,.494,0,r*.342,.196,r*.342,polish)
         band(0,h,0,r,.118,marble,20)
         G(0,h+.066,0,0,()=>t==='bouquet'?flowers(c,1.317,true):coffeeLamp(c))
      }
   }else if(t==='lobbyChair')upholstery(c,f===2?[0x849398,7]:wine,.853)
   else if(t==='booth'||t==='sofa'){
      const col=t==='sofa'?[0x704258,7]:wine
      B(0,.319,0,w,.389,.866,col);B(0,.807,-.353,w,.653,.168,col)
      B(0,.114,0,w-.163,.131,.687,polish)
      for(let j=-1;j<=1;j++){
          B(j*.774,.52,.047,.759,.157,.749,col)
          B(j*.774,.83,-.281,.764,.559,.159,col,0,-.112)
      }
      for(let s of S){
          B(s*1.28,.641,0,.168,.488,.831,col)
          B(s*1.031,.771,.046,.339,.388,.187,[0xc3995d,13],s*.329,.159,.164*s)
      }
   }else if(t==='fanPalm'){
      band(0,.411,0,.299,.817,bronze)
      for(let i=0;i<15;i++){
         const th=2.4*i,r=.053+.034*i,x=cos(th)*r,z=sin(th)*r,y=2.861-.062*i
         R(0,.49,0,x,y,z,.019,0x655122,5)
         B(x,y-.043,z,.202,.698,.027,[0xb69653,1],-th,sin(th)*.81,.787)
      }
   }else if(t==='stool'){
      for(let s of S)for(let q of S)R(s*.226,.039,q*.208,s*.188,.781,q*.196,.029,walnut,6)
      B(0,.791,0,.55,.17,.486,[0x2e2629,7]);B(0,1.082,-.227,.523,.525,.143,[0x342c2d,7],0,-.117)
      B(0,.264,.214,.466,.041,.039,polish)
   }else if(['brunch','tea','banquet','cocktail'].includes(t))dining(c,t,n)
   else if(t==='ceremony')chiavari(c,true)
   else if(t==='arbor'){
      band(0,.137,0,.394,.276,marble);band(0,.839,0,.239,1.273,cream)
      band(0,1.468,0,.371,.194,marble)
      G(0,1.552,0,0,()=>flowers(c,1.502,true))
   }else if(t==='chandelier'||t==='branch'){
      if(t==='branch'&&f===3&&n===1){
         band(0,2.311,0,.574,.202,gilt)
         for(let j=0;j<18;j++)jewel(.516*cos(j*tau/18),2.203,.516*sin(j*tau/18),.083,.116,.082,light)
      }else chandelier(c,HGT[f]-.217,t==='branch',n===2||f===0&&t==='chandelier')
   }else if(t==='linen'){
      band(0,.551,0,w*.42,1.079,[0xf0e8d5,10],16)
      band(0,1.116,0,w*.5,.08,linen,18)
      G(0,1.166,0,0,()=>flowers(c,.529))
   }else if(t==='library'||t==='supper'){
      const q=t==='library'?1.584:1.608
      B(0,.793,0,q*2,.096,1.127,walnut)
      for(let r of S)for(let s of S)band(1.379*r,.378,.407*s,.071,.769,bronze,8)
      for(let i=-1;i<=1;i++)for(let s of S){
         G(i*.941,0,s*.946,s<0?0:PI,()=>upholstery(c,t==='supper'?plum:moss,.586))
         G(i*.941,0,0,s>0?0:PI,()=>setting(c,.35,.847))
      }
   }else if(t==='king'){
      B(0,.348,0,w-.069,.517,depth-.088,walnut)
      B(0,.553,0,w,.412,depth,linen)
      B(0,.761,.217,w+.046,.167,depth-.398,[0xdad4bf,7])
      B(0,.994,-depth*.5,w+.048,1.749,.166,[0xb9a492,7])
      for(let i=-4;i<=4;i++)B(i*.249,1.307,-depth*.5+.141,.236,.864,.093,[0xbdaba2,7])
      for(let s of S){
         B(s*.557,.966,-.871,.935,.257,.617,white,0,.231)
         B(s*.571,1.145,-1.113,.941,.533,.231,linen,0,-.142)
         B(s*.366,1.011,-.582,.522,.321,.159,[0x79618b,13],0,-.26)
      }
      B(0,.873,.916,w+.033,.081,.583,[0x877674,10])
   }else if(t==='tub'){
      B(0,.232,0,1.943,.454,1.104,marble)
      B(0,.478,0,1.663,.056,.837,ice)
      for(let s of S)B(0,.553,s*.483,1.944,.191,.142,white)
      R(.688,.463,-.407,.688,.903,-.407,.033,silver)
      R(.688,.903,-.407,.688,.903,-.154,.036,silver)
   }else if(t==='jewelCase'){
      B(0,.451,0,w,.896,depth,n?walnut:[0x263248,8])
      B(0,.918,0,w+.014,.043,depth+.032,polish)
      B(0,.952,0,w-.094,.045,depth-.082,cream)
      for(let i=-2;i<=2;i++){
         B(i*.279,.994,.041,.206,.055,.251,0x272632)
         arc(i*.279,1.044,.056,.053,.063,.027,gilt,11,0,tau)
         jewel(i*.279,1.12,.064,.034,.036,.038,light)
      }
      for(let s of S)for(let q of S)B(s*w*.488,1.102,q*depth*.48,.022,.344,.021,polish)
      B(0,1.273,0,w,.016,depth,d.a.clear)
   }else if(t==='salon'){
      for(let s of S)G(.756*s,0,0,s>0?-H:H,()=>upholstery(c,moss,.668))
      band(0,.416,0,.094,.793,bronze)
      band(0,.827,0,.458,.123,marble)
   }
 })
}
// Carved and furnished details read at street and room range only.
function corbels(d,side){
 const {c}=d,{G,B,R,O,jewel,a,arc}=c
 c.use(-1)
 const bays=side?streetBays:fifthBays
 const posts=side?[W+.789,...bays.slice(1).map((u,i)=>avg(u,bays[i])),A-.916]:
   [N+1.068,-25.041,-20.963,-17.87,-13.947,-8.987]
 for(let x of posts)face(d,side,x,()=>{
    const end=x===posts[0]||x===posts.at(-1),w=end?1.44:1.12
    bracket(c,0,11.307,.398,w,a.pale)
    for(let s of S){
       R(s*w*.249,10.735,.189,s*w*.266,10.367,.273,.096,a.pale,7)
       jewel(s*w*.292,10.592,.513,w*.141,.346,.218,0xc5b9a4)
    }
    O(0,10.427,.389,w*.216,.301,.229,a.pale)
    for(let i=0;i<4;i++)jewel(0,10.139-i*.109,.393-i*.029,.193-i*.032,.117,.131,0xb7a894)
    if(end){
       for(let y of [23.584,54.261,67.951])B(0,y,.111,.812,.117,.462,0xc6b89d)
    }
    for(let s of S)B(s*.233,63.843,.204,.092,7.753,.133,a.pale)
    for(let y of [59.982,67.79])B(0,y,.157,.727,.173,.516,a.pale)
 })
 if(!side)for(let y of [20.211,51.235]){
    B(W-.309,y,-19.387,1.038,.189,8.876,a.pale)
    for(let h of [.241,.806])B(W-.857,y+h,-19.387,.04,.043,8.804,a.frame)
    for(let i=-17;i<=17;i++)B(W-.854,y+.498,-19.387+i*.255,.04,.692,.037,a.frame)
 }
}
function dressing(d,f){
 const {c}=d,{B,G,R,O,arc,text,band,print,panel}=c
 const y=L[f]
 c.use(f)
 function canvas(x,z,a,w,h,v,n){
   G(x,y+v,z,a,()=>{
      B(0,0,.021,w+.258,h+.251,.116,mahogany)
      B(0,0,.095,w+.146,h+.161,.042,gilt)
      B(0,0,.137,w+.094,h+.093,.042,linen)
      print(0,0,.166,w,h,n)
      R(0,h*.5+.16,.075,0,h*.5+.219,.271,.025,bronze)
      B(0,h*.5+.195,.262,w*.577,.081,.091,polish)
      B(0,h*.5+.152,.269,w*.49,.021,.048,luminous)
   })
 }
 function sconce(x,z,a,H){
    G(x,y+H,z,a,()=>{
       B(0,0,.147,.171,.631,.139,polish)
       R(0,-.129,.165,0,-.07,.317,.032,honey,6)
       for(let s of S){
          R(0,-.069,.303,s*.18,.013,.303,.019,bronze,6)
          band(s*.179,.071,.302,.03,.121,gilt,7)
          band(s*.179,.177,.302,.082,.173,light,10)
          band(s*.179,.281,.302,.088,.029,gilt,10)
       }
    })
 }
 if(!f){
    canvas(31.351,-20.011,PI,4.817,1.874,2.711,3)
    for(let [x,z,a]of [[27.86,-20.012,PI],[34.619,-20.012,PI],[26.774,-21.143,H],[26.774,-26.326,H],[49.079,-24.363,-H],[49.079,-29.267,-H]])sconce(x,z,a,2.313)
    B(49.779,y+2.938,-9.438,.247,5.963,11.136,panelIvory)
    for(let z of [-12.433,-6.407])canvas(49.921,z,H,3.117,2.047,2.489,4)
    for(let u of [27.914,31.318,34.745])G(u,0,-15.735,PI,()=>{
       B(0,4.235,.011,3.386,7.759,.109,cream)
       for(let j of [-1,1])B(j*1.582,4.209,.119,.101,7.762,.161,marble)
    })
    for(let s of S){
       B(M+s*2.88,5.977,-29.346,2.213,.678,.463,marble)
       B(M+s*2.88,5.593,-29.267,2.301,.117,.427,cream)
    }
    for(let x of [30.083,41.197])G(x,0,-30.26,0,()=>{
       for(let s of S)B(s*1.231,1.871,.364,.111,3.048,.091,polish)
       arc(0,2.881,.339,1.18,1.274,.092,polish,18)
    })
 }else if(f===1){
    for(let z of [-28.038,-24.88])drapery(c,W+.393,z,y,H,2.617,3.987,[0x644152,10])
    for(let x of [19.834,27.836,36.478])sconce(x,-22.823,PI,2.484)
    for(let x of [39.937,46.877])drapery(c,x,N+.444,y,0,2.768,3.928,[0xba9b72,10])
    B(54.632,y+2.263,-30.274,1.798,4.548,.151,walnut)
    canvas(54.631,-30.181,0,1.361,1.712,2.335,4)
    for(let s of S)sconce(54.625+s*.76,-30.161,0,2.276)
    for(let z of [-29.67,-27.298,-25.142])B(57.329,y+1.872,z,.176,2.677,.591,[0xcda674,10])
 }else if(f===2){
    const carpet=[0xac9374,14]
    panel([69.681,76.697,-19.144,-12.197],y+.012,.024,carpet)
    panel([56.553,61.063,-7.833,-.533],y+.012,.024,carpet)
    for(let [x,z,a]of [[75.117,-14.759,-H],[59.407,-4.419,-H]])G(x,y,z,a,()=>{
       for(let s of S){
          G(s*1.608,0,-.928,0,()=>{
             B(0,.364,0,.538,.704,.682,walnut)
             B(0,.742,0,.591,.081,.719,marble)
             band(0,.854,0,.161,.163,gilt)
             band(0,1.073,0,.031,.633,polish,8)
             band(0,1.412,0,.223,.316,luminous,16)
             for(let q of S)band(0,1.411+q*.168,0,.225,.025,gilt,14)
          })
          for(let j=0;j<5;j++)B(s*(.118+.246*j),.808,.244,.252,.067,2.393,[0xf5f0e4,7])
       }
       B(0,.366,1.674,2.176,.348,.384,[0xd2a643,7])
       for(let s of S)B(s*.923,.113,1.677,.067,.227,.247,bronze)
       B(0,.983,-.491,1.272,.224,.241,[0xa1987c,13])
    })
    canvas(69.74,-14.129,H,2.094,1.176,1.846,5)
    canvas(61.106,-4.414,-H,2.788,.659,2.471,3)
    sconce(66.34,-13.231,-H,1.977)
    for(let x of [70.184,73.546,76.891]){
       B(x,y+1.416,-12.02,1.46,2.591,.023,[0xeae0d4,10])
       B(x,y+2.891,-12.176,2.348,.276,.267,linen)
    }
    for(let s of S){
       B(64.026+s*1.528,y+.346,-12.947,.405,.672,.532,walnut)
       G(64.026+s*1.528,y+.712,-12.947,0,()=>coffeeLamp(c))
    }
    for(let i=0;i<2;i++)canvas(28.95,-26.745+i*7.46,-H,3.421,1.314,1.771,i?4:5)
 }else if(f===3){
    const x=89.964,z=-21.363
    G(x,y,z,-H,()=>{
       B(0,2.106,0,9.974,4.319,.252,marble)
       for(let q=-1;q<=1;q++){
          B(q*3.045,1.877,.142,2.771,3.478,.18,smoke)
          arc(q*3.045,2.387,.216,1.273,1.38,.232,gilt,18)
          for(let s of S)B(q*3.045+s*1.342,1.261,.204,.104,2.663,.287,bronze)
          for(let j=-2;j<=2;j++)B(q*3.045+j*.447,1.973,.257,.02,3.081,.041,polish)
       }
       for(let s of S)B(s*4.643,2.034,.449,1.166,4.016,.284,[0x925e75,10])
    })
    for(let z of [-26.583,-21.668,-17.749])canvas(19.714,z,H,2.801,1.012,1.574,5)
 }
}
function prepareView(group,eyePosition,site){
 if(site.current!==0)return
 const [x,z]=site.toLocal(eyePosition.x,eyePosition.z)
 const y=eyePosition.y-site.Y-eye,f=level(y)
 const inside=inFoot(x,z,.572)&&y<77.9
 const close=inside||x>-23.7&&x<115.7&&z>-77.4&&z<25.4
 const stair=inside&&f<2&&x>22.3&&x<43.9&&z> -24.718&&z< -12.449
 let mask=0
 if(close){
   if(inside)mask=1<<f
   else{
      if(y<14.3)mask|=1
      if(y> -3.3&&y<25.3)mask|=2
      if(y>17.7&&y<52.3)mask|=4
      if(y>53.3)mask|=8
   }
   if(stair)mask|=3
 }
 // The hotel ballroom, tea service and ceremony chairs cannot be
 // seen from the storefronts. Retain ceilings and window linings.
 if(!inside||x<26.67||f!==0&&stair)mask|=16
 if(!inside&&y<4.127)mask|=32
 if(group.srVisible===mask)return
 group.srVisible=mask
 for(let child of group.children){
    const code=child.material?.userData?.srDeck
    if(!code)continue
    child.visible=!!(mask&(1<<code[0]))
    if(child.visible&&child.isInstancedMesh){
       if((mask&16)&&!code[0]&&!child.name.endsWith('chandelier')&&!child.name.endsWith('pillar'))child.visible=false
       if((mask&32)&&code[0]===1&&!child.name.endsWith('chandelier'))child.visible=false
    }
 }
}
function build(k,b,lod=0){
 const d={k,T:k.T,G:k.group,a:k.shared.stRegis||={},near:lod===0,far:lod===2}
 d.c=drawing(d)
 exterior(d)
 k.group(b.x,0,b.z,b.ry,()=>{
   if(d.near)k.phases(function printRoom(){assets(k,d.a)},function materials(){palette(d)})
   k.phases(function windowShop(){baseFace(d,0)},function street(){baseFace(d,1)})
   k.phases(function marquee(){canopy(d)})
   if(d.near)for(let j=0;j<2;j++)k.phases(function corbel(){corbels(d,j)})
   if(d.near)for(let j=0;j<2;j++)k.phases(function door(){portal(d,j)})
   for(let [side,annex]of [[0,false],[1,false],[1,true]]){
      k.phases(function hotel(){upper(d,side,annex)})
      k.phases(function dormers(){attic(d,side,annex)})
   }
   k.phases(function courts(){back(d)},function stacks(){skyline(d)})
   if(!d.near)return
   for(let f=0;f<4;f++){
      k.phases(function floors(){floorsAt(d,f)},function partitions(){detailWalls(d,f)},function elevators(){elevator(d,f)})
      if(f===0)k.phases(function grandStair(){staircase(d)},function concierge(){lobby(d)},function lounges(){drawingRoom(d)},function club(){kingCole(d)},function watches(){jewelers(d)})
      if(f===1)k.phases(function versailles(){gallery(d)})
      if(f===2)k.phases(function suite(){residence(d)})
      if(f===3)k.phases(function penthouse(){roofRooms(d)})
      k.phases(function furnishing(){dressing(d,f)})
      fillRoom(d,f)
   }
 })
}
const bins=['1035762']
;(window.Landmarks||={}).stRegis={
 bins,ignoreBins:bins,north:29.038,lon:-73.975160928,lat:40.76136437,w:186,depth:66,h:95.03,
 label:'The St. Regis',phased:true,phaseMid:true,phaseFar:true,
 build,block,walk,lifts,prepareView
}
})()
