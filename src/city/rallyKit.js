// Portable flip cards and a courtside tote at Wollman, court 9.
// One opaque, local-space batch. A point changes only a short index tail.
;(()=>{
'use strict'
const {cos,sin,hypot,PI,min,max}=Math
const ink=0x172934,black=0x162022,green=0x124b40,teal=0x207766,trim=0x417d71,
     ivory=0xf8f2dc,ash=0xc7c4ab,gold=0xefba55,steel=0x77878b,zinc=0xbeccc7
const sides=[-1,1]
function equipment(T){
 const geo=new T.BufferGeometry(),pos=[],color=[],normal=[],faces=[],dye=new T.Color()
 // Author in two local frames. Both have their own front (+z).
 // The score faces downcourt. The tote faces across the net foot.
 let bag=false
 function face(col,...p){
    const n=pos.length/3,a=p[0],b=p[1],c=p[2]
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
    const i=v*z-w*y,j=w*x-u*z,h=u*y-v*x,d=1/hypot(i,j,h)
    dye.setHex(col)
    for(let q=0;q<p.length;q++){
       const [X,Y,Z]=p[q]
       if(bag){pos.push(-3.67+Z,Y,-X);normal.push(d*h,d*j,-d*i)}
       else{pos.push(3.206+X,Y,-7.722+Z);normal.push(d*i,d*j,d*h)}
       color.push(dye.r,dye.g,dye.b)
       if(q>1)faces.push(n,n+q-1,n+q)
    }
 }
 function panel(x,y,z,w,h,col){
    const a=w*.5,b=h*.5
    face(col,[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z])
 }
 function box(x,y,z,w,h,t,col){
    const a=w*.5,b=h*.5,d=t*.5
    for(let s of sides){
       const l=x-s*a,r=x+s*a,p=z+s*d,q=z-s*d
       face(col,[l,y-b,p],[r,y-b,p],[r,y+b,p],[l,y+b,p])
       face(col,[r,y-b,p],[r,y-b,q],[r,y+b,q],[r,y+b,p])
       face(col,[x-a,y+s*b,p],[x+a,y+s*b,p],[x+a,y+s*b,q],[x-a,y+s*b,q])
    }
 }
 function line(x,y,u,v,z,width,col){
    const f=.5*width/hypot(u-x,v-y),a=(v-y)*f,b=(x-u)*f
    face(col,[x+a,y+b,z],[u+a,v+b,z],[u-a,v-b,z],[x-a,y-b,z])
 }
 function side(lower,upper,col){
    for(let j=0,n=lower.length;j<n;j++){
       const i=(j+1)%n
       face(col,lower[j],lower[i],upper[i],upper[j])
    }
 }
 function seam(x,y,z,w,t,r){
    const a=w*.5,b=t*.5
    return [[-a+r,b],[a-r,b],[a,b-r],[a,-b+r],[a-r,-b],[-a+r,-b],[-a,-b+r],[-a,b-r]].map(([i,j])=>[x+i,y,z+j])
 }
 // Hand-cut signwriter strokes on a four-unit cap grid.
 const paths={
   W:['00,14,22,34,40'],
   O:['10,30,41,43,34,14,03,01,10'],
   L:['00,04,44'],M:['04,00,22,40,44'],A:['04,20,44','13,33'],
   N:['04,00,44,40'],H:['00,04','40,44','02,42'],E:['40,00,04,44','02,32'],
   Y:['00,22,40','22,24'],0:['10,30,41,43,34,14,03,01,10','03,31'],
   9:['03,14,34,43,41,30,10,01,12,32']
 }
 function letters(word,x,y,z,w,h,col){
    const pitch=w/word.length
    for(let i=0;i<word.length;i++){
       const u=x+pitch*(i+.5-word.length*.5)
       for(let path of paths[word[i]]||[]){
          let a,b
          for(let p of path.split(',')){
             const c=u+(+p[0]-2)*pitch*.17,d=y+(2-p[1])*h*.25
             if(a!==undefined)line(a,b,c,d,z,.155*h,col)
             a=c;b=d
          }
       }
    }
 }
 // The two ballast shoes sit between the runoff and the far cross-aisle.
 // Folded steel channels, cap screws, two card stacks and binding rings.
 const score=[]
 for(let s of sides){
    const x=.318*s
    box(x,.009,0,.285,.018,.18,black)
    const low=seam(x,.016,0,.281,.176,.024),rim=seam(x,.058,0,.281,.176,.024)
    const top=seam(x,.096,0,.228,.122,.019)
    side(low,rim,ink);side(rim,top,green);face(teal,...top)
    box(x,.53,0,.049,.88,.053,steel)
    box(x+.008,.524,.029,.014,.864,.007,zinc)
    box(x,.161,0,.07,.136,.073,green)
    box(x,.234,0,.068,.018,.071,zinc)
    for(let q of sides){
       panel(x+.076*q,.035,.089,.022,.008,steel)
       panel(x+.014*q,.197,.038,.007,.012,ash)
    }
    box(x,.882,0,.065,.116,.075,trim)
 }
 box(0,.887,-.007,.691,.028,.036,steel)
 box(0,1.244,0,.986,.642,.055,green)
 for(let s of sides){
    box(s*.488,1.247,0,.028,.644,.076,steel)
    box(s*.49,1.247,.039,.011,.596,.007,zinc)
    box(0,1.247+s*.32,0,.993,.023,.074,trim)
    panel(0,1.247+s*.316,.038,.964,.005,zinc)
    for(let q of sides)panel(s*.488,1.249+.286*q,.044,.012,.012,black)
 }
 panel(0,1.506,.031,.932,.086,ink)
 letters('WOLLMAN 09',0,1.506,.035,.517,.052,ivory)
 for(let s of sides){
    panel(.36*s,1.507,.035,.132,.008,gold)
    panel(.367*s,1.493,.035,.118,.004,ash)
    const x=s*.231,paper=s<0?ivory:ink,print=s<0?ink:ivory
    box(x,1.226,.036,.438,.433,.017,s<0?ash:black)
    panel(x,1.227,.047,.424,.425,paper)
    // A few polish marks along the foot of the card, kept off the figures.
    for(let j=0;j<4;j++){
       panel(x+(j*.11-.165),1.021,.049,.036+.003*j,.003,s<0?ash:0x465156)
       const a=x+(j-1.5)*.106
       panel(a,1.424,.049,.031,.019,black)
       box(a,1.439,.056,.012,.045,.009,zinc)
       box(a,1.461,.042,.011,.008,.037,steel)
    }
    panel(x,.976,.034,.424,.058,s<0?0x226b65:0x9c4730)
    letters(s<0?'HOME':'AWAY',x,.977,.038,.202,.041,ivory)
    // The figures are constant-width painted strokes. Mitres join
    // without internal faces. Use distinct tails for the two and five.
    const forms=[
      [[-4,15,-9,10,-9,-10,-4,-15,4,-15,9,-10,9,10,4,15,-4,15]],
      [[-7,9,1,15,1,-12.1],[-7,-15,9,-15]],
      [[-9,8,-9,11,-5,15,5,15,9,11,9,5,-9,-9,-9,-15,10,-15]],
      [[-9,12,-5,15,5,15,9,11,9,5,4,0,9,-5,9,-11,5,-15,-5,-15,-9,-11],[-5,0,4,0]],
      [[5,-18,5,18],[5,16,-10,-5,12,-5]],
      [[10,15,-8,15,-9,0,-5,2,5,2,9,-2,9,-11,5,-15,-5,-15,-9,-11]]
    ]
    function mark(pts){
       const n=pts.length/2,loop=pts[0]===pts[2*n-2]&&pts[1]===pts[2*n-1],edges=[]
       const turn=i=>{
          const u=pts[2*i+2]-pts[2*i],v=pts[2*i+3]-pts[2*i+1],h=hypot(u,v)
          return [v/h,-u/h]
       }
       for(let i=0;i<n;i++){
          const [a,b]=turn(i?i-1:loop?n-2:0),[c,d]=turn(i<n-1?i:loop?0:n-2)
          const scale=.029/(1+a*c+b*d)
          edges.push(sides.map(q=>[x+pts[i*2]*.01+q*scale*(a+c),1.215+pts[i*2+1]*.01+q*scale*(b+d),.052]))
          if(i)face(print,edges[i-1][1],edges[i][1],edges[i][0],edges[i-1][0])
       }
    }
    score.push(forms.map(lines=>{
       const start=faces.length
       for(let pts of lines)mark(pts)
       return faces.splice(start)
    }))
 }
 // A canvas bag straddles neither the net foot nor the aisle.
 bag=true
 const foot=seam(0,0,0,.402,.16,.033),edge=seam(0,.038,0,.426,.174,.035)
 const belt=seam(0,.147,0,.422,.173,.029),lip=seam(0,.192,0,.399,.151,.035)
 side(foot,edge,black);side(edge,belt,green);side(belt,lip,teal)
 const mouth=seam(0,.196,0,.379,.126,.032)
 side(lip,mouth,ash);face(ink,...mouth)
 // A faded pocket, binding, woven tape, two rivets and a zipper pull.
 panel(0,.088,.088,.243,.091,ink)
 panel(0,.089,.089,.239,.084,trim)
 panel(0,.112,.09,.231,.007,zinc)
 panel(.066,.102,.091,.012,.019,gold)
 letters('WOLLMAN',0,.077,.091,.151,.023,ivory)
 for(let s of sides){
    const x=.143*s
    box(x,.108,0,.025,.151,.179,ink)
    panel(x,.104,.091,.007,.14,teal)
    panel(x,.134,.092,.009,.009,ash)
    line(x,.174,.068*s,.246,.08,.016,black)
    line(x,.174,.068*s,.246,-.08,.016,black)
 }
 box(0,.244,.08,.143,.021,.019,black)
 box(0,.244,-.08,.143,.021,.019,black)
 // Crossed wooden handles disappear inside the open mouth. Narrow
 // carbon blades are separate in depth, with a cream rubber bumper.
 function paddle(s){
    const C=cos(.664),S=s*sin(.664),z=s*.024,x=s*.096,y=.347
    const at=(a,b,d)=>[x+C*a+S*b,y-S*a+C*b,z+d]
    const outer=[[-.03,-.137],[.03,-.137],[.084,-.091],[.097,-.061],[.097,.065],[.086,.096],
       [.065,.115],[.039,.121],[-.039,.121],[-.065,.115],[-.086,.096],[-.097,.065],[-.097,-.061],[-.084,-.091]]
    const rim=d=>outer.map(([a,b])=>at(a,b,d))
    const front=rim(.009),back=rim(-.009)
    face(ash,...back.slice().reverse());face(ivory,...front)
    for(let j=0;j<front.length;j++){
       const h=(j+1)%front.length
       face(j===3?ash:ivory,back[j],back[h],front[h],front[j])
    }
    const paint=s<0?0x154e64:0xb44429
    face(paint,...outer.map(([a,b])=>at(a*.914,b*.947,.01)))
    for(let i=0;i<3;i++){
       const a=-.049+i*.031,t=i?.011:.024
       face(i===0?gold:ivory,at(-.084,a,.011),at(.084,a+.061,.011),at(.084,a+.061+t,.011),at(-.084,a+t,.011))
    }
    const shaft=d=>[at(-.017,-.265,d),at(.017,-.265,d),at(.017,-.133,d),at(-.017,-.133,d)]
    const A=shaft(-.015),B=shaft(.015)
    face(ink,...A.slice().reverse());face(ink,...B)
    for(let i=1;i<4;i++)face(ink,A[i],A[(i+1)%4],B[(i+1)%4],B[i])
    for(let j=0;j<7;j++){
       const v=-.148-j*.013
       face(j?steel:gold,at(-.017,v,.016),at(.017,v+.004,.016),at(.017,v+.009,.016),at(-.017,v+.005,.016))
    }
 }
 for(let s of sides)paddle(s)
 function ring(x,y,z,r,n){
    return Array.from({length:n},(_,i)=>[x+r*sin(i*PI*2/n),y,z+r*cos(i*PI*2/n)])
 }
 // Raised band, sports cap, translucent-looking orange waist.
 let prior
 for(let [y,r,c] of [[0,.036,ink],[.011,.042,green],[.038,.042,teal],[.053,.039,zinc],
   [.065,.039,ivory],[.14,.039,0xe5752e],[.154,.042,ivory],[.178,.042,teal],[.197,.028,teal],
   [.206,.022,green],[.227,.024,ink],[.23,.013,gold],[.244,.011,ivory]]){
    const next=ring(.268,y,.017,r,10)
    if(prior)side(prior,next,c)
    prior=next
 }
 face(black,...prior)
 // Dark sockets on the yellow shell at each latitude.
 function ball(x,z,phi){
    const y=.037,r=.037,n=10
    let last
    for(let i=1;i<6;i++){
       const a=(i-3)*PI/6,q=ring(x,y+r*sin(a),z,r*cos(a),n)
       if(last)side(last,q,i===2?0x9aa82b:i===3?0xc6d934:0xe0e933)
       else for(let j=0;j<n;j++)face(0x6a7324,[x,0,z],q[(j+1)%n],q[j])
       last=q
    }
    for(let j=0;j<n;j++)face(0xf9fc6a,last[j],last[(j+1)%n],[x,2*r,z])
    for(let i=-1;i<=1;i++)for(let j=-1;j<3;j++){
       const a=phi+j*PI*.291+(i?.391:0),b=i*.594
       const p=(X,Y)=>[x+sin(a)*cos(b)*r+cos(a)*X-sin(a)*sin(b)*Y,
          y+sin(b)*r+cos(b)*Y,z+cos(a)*cos(b)*r-sin(a)*X-cos(a)*sin(b)*Y]
       face(0x526219,p(-.0048,0),p(0,-.0048),p(.0048,0),p(0,.0048))
    }
 }
 ball(-.262,.044,-.24)
 ball(-.284,-.035,-.66)
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.computeBoundingSphere()
 const tail=faces.length,reserve=score.reduce((n,seq)=>n+max(...seq.map(p=>p.length)),0)
 const index=new T.BufferAttribute(new Uint16Array(tail+reserve),1)
 index.array.set(faces)
 index.setUsage(T.DynamicDrawUsage)
 geo.setIndex(index)
 let p=-1,q=-1
 function points(home,away){
    const a=min(5,max(0,home|0)),b=min(5,max(0,away|0))
    if(a===p&&b===q)return
    p=a;q=b
    const l=score[0][a],r=score[1][b]
    index.array.set(l,tail)
    index.array.set(r,tail+l.length)
    geo.setDrawRange(0,tail+l.length+r.length)
    index.clearUpdateRanges()
    index.addUpdateRange(tail,l.length+r.length)
    index.needsUpdate=true
 }
 return {geo,points}
}
window.CityRallyKit=function(k){
 let mesh,draw,x,z,a,y,closed=false
 function show(space,ground,home,away,active){
    if(closed)return
    if(!mesh){
       const {geo,points}=equipment(k.T)
       draw=points
       mesh=new k.T.Mesh(geo,k.pigments)
       mesh.name='Wollman · court 9 flip cards and equipment'
       mesh.matrixAutoUpdate=false
       mesh.receiveShadow=true
       k.scene.add(mesh)
    }
    if(space.x!==x||space.z!==z||space.a!==a||ground!==y){
       x=space.x;z=space.z;a=space.a;y=ground
       mesh.matrix.makeRotationY(a).setPosition(x,y,z)
       mesh.matrixWorldNeedsUpdate=true
    }
    draw(active?home:0,active?away:0)
    mesh.visible=true
 }
 function hide(){if(mesh)mesh.visible=false}
 function dispose(){
    closed=true
    if(!mesh)return
    k.scene.remove(mesh)
    mesh.geometry.dispose()
    mesh=draw=null
 }
 return {show,hide,dispose}
}
})()
