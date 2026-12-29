'use strict'
// A reading desk in the north wing of the Rose Main Reading Room.
// Letterpress, pen plates and notes are original. The opening lines are
// brief excerpts, with links to the three editions in research/roseBooks.md.
;(()=>{
const seat={site:'library',name:'Rose Main Reading Room',x:7.521,z:-32.7025,
  eye:17.27+1.322,yaw:Math.PI/2,pitch:-.528,fov:39,gate:[6.638,-32.7025,17.27]}
const editions=[
 {title:'Mannahatta',author:'Walt Whitman',ink:'#153f46',light:'#639193',red:'#b44a2d',
  plates:[
    ['An island of words','The waterfront','“I was asking for something specific and perfect for my city,”','Whitman begins with a question of naming. The island answers.'],
    ['Tides','Under sail','Say the title aloud. The first syllable lifts, the last opens. In between, there is time for a boat to swing at anchor.','The poem goes back to water whenever the streets fill up.'],
    ['Across the river','The Brooklyn Bridge','Stand on the promenade. Look down between the planks at a narrow band of light.','Below you, every wake writes a fresh line across the river. Read the city from here.']
  ]},
 {title:'The New Colossus',author:'Emma Lazarus',ink:'#124841',light:'#6d9385',red:'#b76422',
  plates:[
    ['A voice in bronze','Liberty Island','“I lift my lamp beside the golden door!”','The sonnet closes with a gesture. First comes the voice, then a light raised high.'],
    ['Two lights','The torch','The afternoon sun catches the gold. After dusk the flame keeps its shape against the sky.','One lamp invites a ship into the harbor. Another waits in an upstairs window.'],
    ['At the threshold','The harbor gate','Read the last line once from the water, then again from the land. Who is waiting at the door?','A harbor can be a place of arrival and the place you leave behind.']
  ]},
 {title:'The Cop and the Anthem',author:'O. Henry',ink:'#553124',light:'#aa8363',red:'#9b392d',
  plates:[
    ['Frost’s calling card','Madison Square','“On his bench in Madison Square Soapy moved uneasily.”','A leaf falls into his lap. Winter has found him, and he needs a place to sleep.'],
    ['Street corners','The Flatiron Building','Walk to the edge of the square. Broadway slices across the grid. A whole building comes to a point.','Soapy keeps turning corners too, looking for a way indoors.'],
    ['A change of key','The church window','An organ plays through an open window. For a moment Soapy can hear a different future.','Listen for the pause before the story turns one last time.']
  ]}
]
const roman=['I','II','III'],{sin,cos,PI}=Math
const W=1280,H=850

// Each engraving has its own silhouette, hatch direction and line weights.
// All coordinates are print units. A card can be repainted into either of
// the same two physical canvas sheets, even when paging backwards.
function plate(c,book,n){
 const {ink:i,light:j,red:r}=editions[book],p='#fbefd6'
 const line=(pts,color=i,width=2,fill)=>{
    c.beginPath()
    for(let k=0;k<pts.length;k+=2)c[k?'lineTo':'moveTo'](pts[k],pts[k+1])
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 const block=(x,y,w,h,color=i)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const circle=(x,y,r,f=i)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=f;c.fill()}
 const oval=(x,y,w,h,color,width)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 let s=313+book*96+n
 const random=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
 function banks(y,x,w,dx,hi){
   for(let X=x;X<x+w;){
     const a=dx+dx*random(),h=hi*(.11+random()*.89)
     const Q=random()<.42
     block(X,y-h,a+1,h,Q?j:i)
     if(h>hi*.63){
       block(X+3,y-h-6,a-5,6,Q?j:i)
       if(random()<.48)block(X+a*.5,y-h-28,1.6,29)
     }
     if(dx>8)for(let u=3;u<a-2;u+=5)for(let Y=y-h+5;Y<y-2;Y+=7)if(random()<.57)block(X+u,Y,1.8,2.2,p)
     X+=a
   }
 }
 function water(y){
    block(-260,y,520,3)
    for(let k=0;k<165;k++){
       const dx=(random()-.5)*525,dy=y+random()*(212-y)
       block(dx,dy,random()*42+1,random()*1.15+.85,Math.abs(dx-102)<29+random()*44?r:k%3?j:i)
    }
 }
 function sail(x,y,a){
    c.save();c.translate(x,y);c.scale(a,a)
    line([-78,-7,91,-11,73,7,-59,8],i,4,i)
    line([-59,-12,75,-15],p,2)
    line([-14,-15,-14,-146],i,4)
    line([-14,-144,19,-135,-14,-127],r,2,r)
    line([-20,-126,-84,-19,-20,-20],i,3,p)
    line([-7,-122,12,-115,53,-24,-7,-20],i,3,p)
    for(let t=0;t<10;t++)line([-16,-33+t*.62,-22-t*5,-35+1.08*t],j,1.6)
    for(let t=0;t<9;t++)line([-5,-28-t*6,51-2.65*t,-30-t*6],j,1.4)
    line([-10,-132,82,-12],i,1.7)
    c.restore()
 }
 c.save()
 oval(0,0,236,201,i,3);oval(0,0,228,193,r,1.8)
 c.beginPath();c.ellipse(0,0,223,188,0,0,2*PI);c.clip()
 circle(106,-75,47,r)
 for(let k=0;k<46;k++)block(random()*420-235,-185+random()*182,11+random()*103,1.48,k%2?j:p)
 switch(book*3+n){
 case 0:
    banks(45,-242,490,9,59)
    line([-102,42,-102,-33,-93,-36,-89,-97,-82,-144,-74,-90,-70,-34,-59,-25,-59,42],i,2,i)
    block(-87,-93,7,51,p)
    for(let x=-99;x<-61;x+=7)block(x,-17,3,13,p)
    circle(-81,-29,7,p);circle(-81,-29,4,i)
    water(54);sail(76,94,.99);sail(-129,74,.48)
    break
 case 1:
    banks(64,-238,490,10,23);water(69);sail(129,80,.48);sail(-39,101,1.66)
    break
 case 2:
    banks(93,-238,478,6,34);water(96)
    for(let k=0;k<2;k++){
       const x=k?134:-76,y=k?-33:-134,z=k?54:95,a=k?.56:1
       c.save();c.translate(x,y);c.scale(a,a)
       for(let u of [-1,1]){
          const v=16*u
          block(v-17,0,34,217)
          block(v-16,179,32,58)
          line([v-9,228,v-9,47,v,32,v+9,47,v+9,228],p,2,p)
          for(let m=2;m<212;m+=13)block(v-17,m,6.8,1.7,j)
       }
       block(-35,-5,70,12)
       for(let m=-28;m<=28;m+=9)block(m,11,5,10,p)
       c.restore()
       for(let u=-200;u<203;u+=5){
          const X=x+u,Y=y+12+z*(1-Math.exp(-Math.abs(u)/54)),Z=21+X*.139
          if(Y<Z)line([X,Y,X,Z],j,1.5)
          circle(X,Y,2.5)
       }
    }
    line([-246,-14,252,55],i,14);line([-246,-19,252,50],p,1.4)
    break
 case 3:
    banks(101,-236,486,7,27);water(104)
    line([-77,135,-58,116,-52,67,40,67,46,116,73,135],i,2,i)
    block(-63,72,111,8,j)
    for(let m=-44;m<43;m+=13)block(m,87,5,18,p)
    line([-44,64,-36,-36,-63,-81,-73,-125,-63,-125,-47,-96,-18,-73,-7,-77,21,-66,44,-34,48,-6,31,2,29,60],i,2,i)
    circle(-6,-83,17)
    for(let m=-3;m<=3;m++){
       const a=m*.383
       line([-6+12*sin(a-.22),-83-12*cos(a-.22),-6+45*sin(a),-83-45*cos(a),-6+12*sin(a+.22),-83-12*cos(a+.22)],i,1,i)
    }
    line([-24,-85,-12,-92,-3,-92,10,-86],p,2.8)
    for(let m=0;m<4;m++)line([-37+3*m,3+m*14,15,-56+m*9],j,3)
    line([-16,-83,-10,-84,-8,-78,-11,-77,-8,-73,-5,-73],p,1.6)
    line([17,-46,40,-51,45,-22,24,-16],p,2,j)
    block(-73,-140,8,24);block(-81,-142,24,7)
    line([-74,-143,-83,-153,-71,-174,-68,-158,-62,-164,-57,-148,-63,-143],r,2,r)
    break
 case 4:
    for(let m=0;m<47;m++){
       const a=2*PI*m/47,x=sin(a),y=cos(a)
       line([x*69,-75+y*69,x*(m%2?129:156),-75+y*(m%2?129:156)],j,m%3?2:4)
    }
    line([-36,198,-25,72,-18,47,18,47,24,72,34,198],i,3,i)
    for(let m=-2;m<=2;m++)line([m*7,60,m*10,163],j,1.9)
    line([-51,2,-41,25,-21,43,22,43,42,25,53,2],i,3,i)
    block(-58,-5,116,9);block(-24,40,48,10,j)
    for(let m=-54;m<59;m+=9)block(m,-22,4,21)
    block(-61,-26,122,5)
    line([-22,-28,-44,-61,-37,-91,-9,-123,-4,-152,18,-121,19,-87,34,-111,44,-77,42,-56,21,-28],r,4,r)
    line([-7,-34,-17,-54,5,-108,11,-65,18,-77,16,-47],p,4,p)
    break
 case 5:
    banks(84,-230,460,12,71);water(90)
    sail(18,112,.74)
    for(let u of [-1,1]){
       const a=117*u,b=215*u
       line([a,181,a,-22,u*105,-59,69*u,-96,0,-116,0,-211,b,-211,b,205],i,3,i)
       for(let k=0;k<13;k++)line([a+u*3,-14+14*k,b,-14+14*k],j,2)
       block(a-14,-12,34,18,j)
       for(let k=0;k<6;k++){
         const th=k*.272
         line([123*u*sin(th),-99*cos(th)-16,153*u*sin(th),-130*cos(th)-16],j,4)
       }
    }
    break
 case 6:
    banks(39,-238,488,7,47)
    for(let u of [-1,1]){
      c.save();c.scale(u,1)
      line([199,102,139,30,162,-57,153,-121,171,-231],i,14)
      for(let k=0;k<18;k++){
        const X=random()*177,Y=-240+random()*209
        line([165,-52,X,Y,X+random()*58-29,Y-random()*48],i,2+random()*4)
        circle(X,Y,3+random()*7,k%4?r:j)
      }
      c.restore()
    }
    for(let m=0;m<4;m++)block(-106,4+13*m,205,10)
    block(-117,57,226,10)
    for(let a of [-87,77]){
       block(a,1,7,104);block(a-4,99,16,6)
       line([a-17,102,a-16,47,a+14,47,a+17,102],i,4)
    }
    for(let k=0;k<26;k++)block(random()*405-233,101+random()*65,7+random()*61,2,k%2?i:j)
    line([24,64,12,49,16,42,11,31,27,35,35,22,37,36,52,32,47,47,57,48,39,58],r,2,r)
    break
 case 7:
    banks(87,-245,510,11,61)
    line([-157,103,-63,-101,4,-146,40,-132,166,95],i,2,i)
    line([5,-142,-45,99,-151,102,-61,-97],j,2,j)
    for(let k=0;k<17;k++){
      const u=k/16,y=-131+209*u,x=5-43*u
      line([x-56-33*u,y+37-30*u,x,y,x+35+118*u,y+18-9*u],p,k%5?1.7:4)
      for(let n=1;n<=6;n++){
         block(x-n*(12+13*u)/1.24,y+5+n*2.7*(1-u),3,6,p)
         block(x+n*(7+21*u),y+5+n*2.1*(1-u),4,6,p)
      }
    }
    line([-84,152,-32,101,9,101,113,153],j,4)
    break
 case 8:
    for(let m=0;m<7;m++)oval(0,-24,58+12*m,82+14*m,m%2?i:j,4)
    block(-131,-24,262,261,p)
    for(let m=-4;m<=4;m++){
       const y=-97+Math.abs(m)*19
       block(m*18-7,y,14,139-y);block(m*18-4,y+3,3,133-y,j)
       block(m*18-4,y+17,10,6,p)
    }
    for(let u of [-1,1])for(let m=0;m<4;m++)block(u*(88+13*m),-26,6,192)
    block(-138,117,275,17)
    break
 }
 c.restore()
}
function print(c,id,n){
 const d=editions[id],{ink,red}=d,[chapter,caption,q,t]=d.plates[n]
 const rule=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 function label(s,x,y,size,f=ink,bold='',w=527){
   c.font=bold+' '+size+'px Georgia, "Times New Roman", serif'
   c.fillStyle=f;c.fillText(s,x,y,w)
 }
 c.save()
 c.fillStyle='#f8ecd3';c.fillRect(0,0,W,H)
 c.textAlign='center';c.textBaseline='middle'
 for(let u of [0,640]){
   const x=u+320
   rule(u+51,91,538,2,ink)
   rule(u+51,98,538,1,red)
   rule(u+51,752,538,2,ink)
   label(u?d.author.toUpperCase().split('').join('  '):'N E W   Y O R K   I N   I N K',x,63,21,ink,'bold')
   label(u?String(n*2+2):String(n*2+1),x,787,29,red,'bold')
   for(let s of [-1,1])rule(x+s*68-29,788,58,1.5,red)
 }
 label(n?'PLATE   '+roman[n]:'VOLUME   '+roman[id],320,144,24,red,'bold')
 if(id===2&&!n){
    label('The Cop and',320,189,47,ink,'bold')
    label('the Anthem',320,235,47,ink,'bold')
 }else label(n?caption:d.title,320,211,n?53:63,ink,'bold')
 c.save();c.translate(320,468);plate(c,id,n);c.restore()
 label(n?d.title:caption,320,710,35,red,'italic bold')
 label(chapter,960,180,48,red,'bold')
 const wrap=(text,size,w,font)=>{
   const words=text.split(' '),lines=[]
   c.font=font+' '+size+'px Georgia, "Times New Roman", serif'
   let a=''
   for(const word of words){
     if(a&&c.measureText(a+' '+word).width>w){lines.push(a);a=word}
     else a=(a?a+' ':'')+word
   }
   if(a)lines.push(a)
   return lines
 }
 let scale=1,lines,notes,h,leading
 do{
    const z=Math.round((n?39:50)*scale),b=Math.round(39*scale)
    lines=wrap(q,z,504,n?'':'italic');notes=wrap(t,b,496,'')
    leading=[Math.round(z*1.294),Math.round(b*1.283)]
    h=lines.length*leading[0]+notes.length*leading[1]+(n?47:93)
    if(h<476||scale<.8)break
    scale-=.04
 }while(true)
 let Y=476-h/2
 for(const line of lines){
    label(line,960,Y+leading[0]/2,Math.round((n?39:50)*scale),n?'#171717':ink,n?'':'italic')
    Y+=leading[0]
 }
 if(!n){label('—  '+d.author,960,Y+22,31,red,'italic');Y+=46}
 rule(873,Y+23,174,2,red);rule(954,Y+18,12,12,red)
 Y+=47
 for(const line of notes){
    label(line,960,Y+leading[1]/2,Math.round(39*scale),'#171513')
    Y+=leading[1]
 }
 c.restore()
}
const volumes=new WeakMap()
function volume(k){
 let v=volumes.get(k)
 if(!v){
   v={id:0,index:0,next:null,side:0}
   volumes.set(k,v)
 }
 return v
}
function state(k){
 const v=volume(k),{title,author,plates}=editions[v.id],count=plates.length
 if(v.state&&v.state.title===title&&v.state.spread===v.index+1&&v.state.busy===!!v.next)return v.state
 return v.state={title,author,spread:v.index+1,count,previous:v.index>0,next:v.index<count-1,busy:!!v.next}
}
function load(v,side,id,n){
 const t=v.pages[side]
 print(t.image.getContext('2d'),id,n)
 t.needsUpdate=true
}
function request(k,id,n,dir){
 const v=volume(k)
 if(v.next||!v.pages||n<0||n>=editions[id].plates.length)return false
 load(v,1-v.side,id,n)
 const reduced=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 v.next={id,index:n,dir,start:k.time.value-(reduced?1:0)}
 return true
}
function change(k){
 const v=volume(k)
 return request(k,(v.id+1)%editions.length,0,1)
}
function turn(k,d){
 const v=volume(k),dir=Math.sign(d)
 return !!dir&&request(k,v.id,v.index+dir,dir)
}
function sheets(k,v){
 const {T}=k
 v.pages=[k.tex(W,H,c=>print(c,v.id,v.index),true),k.tex(W,H,()=>{},true)]
 for(const t of v.pages)t.anisotropy=8
 const m=new T.MeshBasicMaterial({map:v.pages[0],side:T.DoubleSide})
 m.name='NYPL · rag stock and two-colour printing'
 m.userData.noShadow=m.userData.libraryRoom=true
 m.verso=v.pages[1]
 m.defines={...m.defines,TERRAIN_DEPTH:1}
 m.customProgramCacheKey=()=> 'SASB-leaves'
 v.motion={value:0}
 m.onBeforeCompile=q=>{
    q.uniforms.rectoPartner={value:m.verso}
    q.uniforms.turnInProgress=v.motion
    q.vertexShader='uniform float turnInProgress; attribute vec3 leaf; varying vec3 fLeaf;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       fLeaf=leaf;`)
    q.fragmentShader='uniform sampler2D rectoPartner; varying vec3 fLeaf;\n'+q.fragmentShader.replace('#include <map_fragment>',`
       vec2 pageUV=vec2(.5+vMapUv.x*(gl_FrontFacing?.5:-.5),vMapUv.y);
       float panel=gl_FrontFacing?fLeaf.x:fLeaf.y;
       vec3 paper=panel<.5?texture2D(map,pageUV).rgb:texture2D(rectoPartner,pageUV).rgb;
       vec2 rag=fract(floor(pageUV*vec2(1280.,850.))*vec2(.31277,.0151));
       float mottling=fract((rag.x*23.+rag.y)*(21.58+rag.y));
       float binding=(.57+.43*smoothstep(.0,.076,vMapUv.x))*(1.-.18*smoothstep(.985,1.,vMapUv.x));
       float light=(.742+.25*vMapUv.y+.084*(1.-pageUV.x))*(.963+.079*mottling);
       // Preserve the weight of thin letterforms after minification.
       float letter=smoothstep(.08,.52,max(paper.g,paper.r));
       paper*=.63+.37*letter;
       diffuseColor.rgb*=paper*vec3(1.09,1.035,.912)*fLeaf.z*binding*light;
    `)
 }
 // Reject history while the visible face, title or table light changes.
 // Stationary reading keeps the renderer's ordinary subpixel text resolve.
 k.inMotion?.(m,'turnInProgress>.5')
 return m
}
const rows=9,cols=23,span=rows*cols
const sheetsByGroup=new WeakMap()
function pattern(k){
 const T=k.T,g=new T.BufferGeometry(),uv=[],idx=[]
 for(let n=0;n<3;n++)for(let v=0;v<rows;v++)for(let u=0;u<cols;u++){
   const j=uv.length/2
   uv.push(u/(cols-1),v/(rows-1))
   if(u&&v)idx.push(j-cols-1,j-cols,j,j-cols-1,j,j-1)
 }
 g.setIndex(idx)
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 for(let name of ['position','leaf'])g.setAttribute(name,new T.BufferAttribute(new Float32Array(9*span),3).setUsage(T.DynamicDrawUsage))
 g.boundingSphere=new T.Sphere(new T.Vector3(),.336)
 return g
}
function shape(g,side,progress=-1,dir=1){
 const {position,leaf}=g.attributes
 const traveling=progress>=0
 const turn=traveling?progress*progress*(3-2*progress):0
 const a=dir>0?turn:1-turn,curl=sin(a*PI)
 const low=dir>0?side:1-side,hi=1-low
 for(let is=0;is<(traveling?3:2);is++){
    const active=is===2
    const which=traveling?(is?hi:low):side
    for(let j=0;j<rows;j++){
       const v=j/(rows-1)-.5
       let x=0,z=0
       for(let i=0;i<cols;i++){
          const u=i/(cols-1),t=is*span+j*cols+i
          const bind=.0014+.0046*sin(PI*u)+.0054*sin(PI*u**.45)
          const angle=active?PI*a+curl*(.262-.572*u-.192*v):is===1?0:PI
          if(i){x+=.265*cos(angle)/(cols-1);z+=.265*sin(angle)/(cols-1)}
          position.setXYZ(t,x,.352*v+(active?.006*curl*u*u:0),z+bind+(active?.0015:0))
          const shadow=active?1-.22*curl*(.35+.55*u)
            :1-(traveling?.49*(1-Math.abs(cos(angle)-cos(a*PI))*.5)*curl*(1-u*.75):0)
          leaf.setXYZ(t,active?low:which,active?hi:which,shadow)
       }
    }
 }
 position.needsUpdate=leaf.needsUpdate=true
 g.setDrawRange(0,(rows-1)*(cols-1)*6*(traveling?3:2))
}
function build(k,b,kit){
 const {T}=k,{box,rod,trim}=kit
 const v=volume(k),a=.612,X=8.055,Y=1.037,Z=-2.7025
 const ca=cos(a),sa=sin(a)
 function B(u,y,w,du,dy,dw,c){
    box(X+ca*y-sa*w,Y+sa*y+ca*w,Z+u,dy,dw,du,c,trim,0,0,a)
 }
 const walnut=0x6b351d,gilt=0xd9a55d,hide=0x173322
 // A folding walnut cradle rests on the original north table beside the
 // fourth brass reading lamp. The two stacks stop short of the gutter.
 box(8.082,.876,Z,.378,.024,.546,walnut,trim)
 box(8.082,.868,Z,.352,.008,.559,0x26170e,trim)
 for(const u of [-1,1]){
    rod(8.223,.882,Z+u*.195,8.131,1.024,Z+u*.195,.0158,walnut,trim,8)
    rod(8.223,.889,Z+u*.173,8.223,.889,Z+u*.217,.012,gilt,trim,8)
 }
 B(0,0,-.044,.556,.374,.016,walnut)
 B(0,-.184,-.021,.544,.009,.035,gilt)
 B(0,0,-.031,.548,.363,.009,hide)
 B(0,0,-.018,.023,.365,.024,0x10271b)
 for(const s of [-1,1]){
    B(s*.135,0,-.013,.261,.352,.026,0xe5cf9c)
    for(let t=0;t<6;t++)B(s*.2658,0,-.003-t*.00397,.00085,.351,.00091,0x997d46)
    for(let side of [-1,1]){
       for(let t=0;t<5;t++)B(s*.134,side*.1763,-.004-t*.004,.258,.0008,.00101,0xa3894d)
       B(s*.269,side*.171,-.026,.011,.023,.004,gilt)
    }
 }
 B(-.194,.19,-.012,.022,.047,.002,0x982723)
 const M=new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(ca,sa,0),new T.Vector3(-sa,ca,0))
 M.setPosition(X,Y,Z)
 const g=pattern(k)
 shape(g,v.side)
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,v.material ||= sheets(k,v))
 mesh.name='Rose • open edition'
 mesh.matrixAutoUpdate=false
 mesh.matrix.multiplyMatrices(k.frame(),M)
 k.parent.add(mesh)
 sheetsByGroup.set(k.parent,{v,mesh,k,side:v.side})
}
function prepare(group,x,z,y){
 const o=sheetsByGroup.get(group)
 if(!o)return
 const {v,mesh,k}=o
 mesh.visible=Math.abs(x-8.055)<17&&Math.abs(z-seat.z)<16&&y>16&&y<34
 if(!mesh.visible)return
 const item=v.next
 v.motion.value=item?1:0
 if(item){
    const u=(k.time.value-item.start)/.64
    if(u>=1||u<0){
       v.side=1-v.side;v.index=item.index;v.id=item.id;v.next=null
       if(k.seated==='rose')k.bookTurned?.()
    }else{
       if(o.t!==k.time.value)shape(mesh.geometry,v.side,u,item.dir)
       o.t=k.time.value
       o.side=-1
       return
    }
 }
 if(o.side!==v.side){
   shape(mesh.geometry,v.side)
   o.side=v.side;o.t=null
 }
}
window.RoseBooks={seat,state,turn,change,build,prepare}
})()
