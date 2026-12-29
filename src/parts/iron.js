/* Broadway side of Greene between Spring and Broome. All railings, grate
   openings, treads and ladder silhouettes are geometry. Some roof machinery
   and positions on the less documented ends of the block are interpretations.
   Visual references only (no embedded photographs):
   commons.wikimedia.org/wiki/File:72_Greene_Street_from_south.jpg
   www.loopnet.com/Listing/68-Greene-St-New-York-NY/27211886/
   www.loopnet.com/Listing/77-Greene-St-New-York-NY/6810216/
   www.apartments.com/65-67-greene-st-new-york-ny/bxtxsbc/
*/
window.parts.iron=function(k){
 const {T,box,rod,mat}=k, rng=k.rng(72076)
 const black=mat(0x282628,.6,.46), slate=mat(0x444746,.62,.35), red=mat(0x883936,.62,.39),
  bone=mat(0xdad3bb,.62,.29), zinc=mat(0x928e87,.59,.48),
  rust=0x754b37, edge=0x534b46
 // Small-section bars share open ends with the handrail and grating.
 const upright=new T.BoxGeometry()
 const ends=upright.index.array
 upright.setIndex([...ends.slice(0,12),...ends.slice(24)])
 const pose=new T.Matrix4()
 const line=(x,y,X,Y,z,t,d,m)=>box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),t,d,m,0,0,Math.atan2(Y-y,X-x))
 const bar=(x,y,z,Y,t,m)=>k.add(upright,m,pose.makeScale(t,Y-y,t).setPosition(x,(y+Y)/2,z))
 const desk=.14,lip=1.18
 function rail(l,r,y,z,m,ornate){
   const w=r-l
   if(w<.10)return
   box((l+r)/2,y+.954,z,w+.03,.041,.041,m)
   box((l+r)/2,y+.11,z,w,.026,.022,m)
   const n=Math.ceil(w/(ornate ? .96 : .169))
   for(let j=0;j<=n;j++){
     let x=l+w*j/n, t=ornate||j%6===0||j===n ? .033 : .018
     bar(x,y,z,y+.96,t,m)
     if(ornate&&j<n){
       let X=x+w/n
       line(x+.036,y+.15,X-.036,y+.9,z,.022,.018,m)
       line(x+.036,y+.9,X-.036,y+.15,z,.022,.018,m)
       box((x+X)/2,y+.525,z,.092,.092,.032,m,0,0,.7854)
     }
   }
 }
 function platform(a,b,y,m,ornate,hole,canopy){
   const w=b-a,c=(a+b)/2,d=lip-desk,midZ=desk+d*.5
   // Open throat over the step, with a heavier frame below the guard.
   for(let j=0;j<=11;j++){
     const z=desk+j*d/11,t=j===0||j===11?.078:.03
     if(hole!=null&&j>3&&j<11){
       const l=hole-.40,r=hole+.40
       if(l>a)box((a+l)/2,y-.038,z,l-a,t,.033,m)
       if(r<b)box((r+b)/2,y-.038,z,b-r,t,.033,m)
     }else box(c,y-.038,z,w,t,.033,m)
   }
   const n=Math.ceil(w/1.5)
   for(let j=0;j<=n;j++){
     const x=a+w*j/n
     if(hole!=null&&Math.abs(x-hole)<.38)continue
     box(x,y-.083,midZ-.18,.053,.091,d+.39,m)
     if(!canopy||Math.abs(x)<w*.48){
       rod(x,y-.68,-.06,x,y-.124,lip-.1,.024,m,4)
       box(x,y-.66,.009,.102,.18,.09,m)
     }
   }
   if(hole!=null)for(const x of [hole-.40,hole+.40])box(x,y-.08,midZ,.043,.073,d,m)
   rail(a,b,y,lip,m,ornate)
   for(const x of [a,b])k.group(x,y,desk,-Math.PI/2,()=>rail(0,d,0,0,m,ornate))
 }
 function stairs(x,X,y,Y,m,wide=false){
   const n=Math.max(10,Math.round((Y-y)/.252))
   for(const z of [.54,1.10]){
     line(x,y,X,Y,z,wide?.153:.103,.038,m)
     line(x,y+.91,X,Y+.91,z,.032,.035,m)
     if(wide)line(x,y+.48,X,Y+.48,z,.024,.024,m)
     for(let i=0;i<=3;i++){
       const f=i/3,v=y+(Y-y)*f
       bar(x+(X-x)*f,v,z,v+.925,.026,m)
     }
   }
   for(let j=1;j<n;j++){
     const f=j/n
     box(x+(X-x)*f,y+(Y-y)*f,.82,wide?.221:.17,.03,.591,m)
   }
 }
 function ladder(x,z,y,Y,w,m){
   for(const s of [-1,1])box(x+s*w/2,(y+Y)/2,z,.038,Y-y,.053,m)
   for(let a=y+.12;a<Y;a+=.296)box(x,a,z,w,.023,.025,m)
 }
 function escape(b,center,w,levels,sign,m,style,roof=false){
   const ornate=style==='x'||style==='ladder', vert=style==='ladder', king=b.num===72
   const offset=Math.max(.1,w/2-.56),A=center-sign*offset,B=center+sign*offset
   const last=levels.length-1
   for(let i=0;i<=last;i++){
     const y=levels[i],start=center-w/2,end=center+w/2
     let a=start,bx=end
     if(king&&!i){if(sign>0)bx+=2.14;else a-=2.14}
     if(b.num===80&&i)a-=b.w*.30
     platform(a,bx,y,m,ornate,i&&!vert?B:null,king&&i===1)
     if(i<last){
       if(vert){
         // Escape ladders on the shallow fronts are fixed on the outside.
         const x=center+sign*(w/2-.39)
         ladder(x,1.37,y,levels[i+1]+.96,.504,m)
         for(const h of [y,y+.94])box(x,h,1.27,.655,.044,.236,m)
       }else stairs(A,B,y,levels[i+1],m,style==='heavy')
     }
   }
   // Counterbalanced drop, stowed above pedestrians. Continue the guides
   // beyond the transom with projecting feet, wheels and weight channels.
   const x=b.num===73?A:B,z=1.382,y=levels[0],Y=levels[1]+.91
   ladder(x,z,y-(king ? .74 : 1.18),Y,.505,m)
   for(const s of [-1,1]){
     const X=x+s*.334
     box(X,(y+Y)/2,z,.073,Y-y+.21,.1,m)
     for(const h of [y,levels[1],Y])box(X,h,1.261,.112,.059,.312,m)
     rod(X,Y,z-.064,X,Y,z+.068,.081,m,8)
   }
   box(x,Y+.085,z,.735,.054,.061,m)
   if(roof){
     const y=levels[last],top=b.h+.92
     if(!vert){
       stairs(A,B,y,top,m)
       for(const X of [B-.34,B+.34]){
         bar(X,y+.05,1.14,top+1,.044,m)
         box(X,top+.97,.24,.044,.046,1.85,m)
         bar(X,top-.9,-.66,top+1,.043,m)
       }
       box(B,top-.04,.23,.72,.075,1.83,m)
     }else{
       ladder(x,1.31,y,top+.67,.52,m)
       box(x,top-.07,.3,.752,.07,2.06,m)
       for(const X of [x-.26,x+.26])box(X,top+.67,.3,.045,.041,2.07,m)
     }
   }
 }
 function fire(b){
   const {num:n,h,w}=b
   // Match bay centers and the slightly taller piano nobile on the east.
   const east=(N=4,H=h)=>Array.from({length:N},(_,i)=>4.65+(H-5.35)*(i+.045*i*(N-i))/N+.36)
   const west=(N=4,cap=1.1)=>Array.from({length:N},(_,i)=>4.92+i*(h-4.65-cap)/N)
   switch(n){
     case 58:escape(b,0,4.72,east(),-1,bone,'plain',true);break
     case 62:escape(b,-.125*w,4.63,east(),1,bone,'plain');break
     case 66:escape(b,.14*w,3.67,east(4,23.08),-1,slate,'x',true);break
     case 68:escape(b,0,4.08,east(4,23.08),-1,slate,'x');break
     case 70:escape(b,0,2.12,east(3),-1,black,'ladder');break
     case 72:for(const s of [-1,1])escape(b,.3*w*s,.18*w,[5.4,9.51,13.51,17.58],s,bone,'plain');break
     case 78:escape(b,.05*w,3.65,east(5),-1,black,'plain',true);break
     case 80:escape(b,.117*w,5.10,east(),1,bone,'plain');break
     case 65:case 67:{
       let s=n===65?1:-1
       escape(b,.157*w*s,.638*w,west(4,1.35),s,black,'plain',n===65)
       break
     }
     case 69:escape(b,0,.59*w,west(),1,black,'plain');break
     case 73:escape(b,0,.61*w,west(),-1,black,'plain',true);break
     case 75:escape(b,.01*w,2.14,west(),1,black,'ladder');break
     case 77:escape(b,0,2.06,west(),-1,black,'ladder');break
     case 79:escape(b,-.115*w,4.44,west(3,.82),-1,red,'heavy');break
   }
 }
 // Cypress-stave gravity tank on a cross-braced frame, with tension rings,
 // pitched sheet-metal lid, access ladder, insulated riser and vent cap.
 function cistern(x,h,z,r){
   const feet=r*.61,y=h+2.52,body=4.53
   const woods=[0x695343,0x7c6550,0x58483c,0x8e775d,0x70594a]
   for(let side=0;side<4;side++)k.group(x,h,z,Math.PI/2*side,()=>{
     bar(feet,0,feet,2.55,.167,edge)
     for(const t of [-1,1])line(-feet*t,.24,feet*t,2.35,feet,.059,.052,edge)
     box(0,2.395,feet,r*1.95,.207,.185,edge)
     box(0,.178,feet,feet*2+.25,.147,.174,black)
   })
   for(let i=0;i<44;i++){
     const a=i*Math.PI/22
     box(x+r*Math.sin(a),y+body*.5,z+r*Math.cos(a),Math.tan(Math.PI/44)*r*2.02,body,.071,woods[Math.floor(5*rng())],a)
   }
   for(const f of [.025,.069,.12,.18,.25,.33,.42,.531,.67,.81,.962]){
     rod(x,y+body*f-.017,z,x,y+body*f+.017,z,r+.065,black,32)
   }
   rod(x,h,z,x,y,z,.219,edge,10)
   const cap=new T.ConeGeometry(r+.23,1.22,24)
   k.add(cap,zinc,new T.Matrix4().makeTranslation(x,y+body+.59,z))
   bar(x,y+body+1.17,z,y+body+1.5,.136,edge)
   box(x,y+body+1.5,z,.337,.056,.337,zinc)
   ladder(x+.34,z+r+.20,h+.1,y+body+.34,.48,black)
   for(const H of [y,y+2,y+4.3])box(x+.34,H,z+r+.07,.6,.053,.37,black)
 }
 function roof(b){
   const {w,h,depth,num}=b,d=Math.max(6,depth||13)
   const coping=0x89847c,soot=0x694935
   for(const s of [-1,1]){
     const x=s*(w*.5-.119)
     box(x,h+.283,-d*.5,.205,.617,d-.68,soot)
     box(x,h+.599,-d*.5,.252,.098,d-.64,coping)
   }
   box(0,h+.244,-.69,w-.2,.524,.34,coping)
   box(0,h+.514,-.69,w-.16,.065,.38,zinc)
   const chimneyX=(rng()<.5?-1:1)*(w*.5-.65),z=-1.85-rng()*Math.min(d-3,5),height=1.35+rng()*1.39
   box(chimneyX,h+height*.5,z,.731,height,1.34,soot)
   box(chimneyX,h+height,z,.86,.136,1.48,coping)
   for(let j=-1;j<=1;j++){
     const Z=z+j*.415
     rod(chimneyX,h+height,Z,chimneyX,h+height+.49,Z,.151,j===0?rust:edge,10)
     rod(chimneyX,h+height+.46,Z,chimneyX,h+height+.58,Z,.185,black,10)
   }
   if(num===72){
     // Penthouse recessed behind the preserved pediment.
     for(let j=0;j<2;j++){
       box(0,h+1.58+3.14*j,-12-j*2,w-4.2,3.13,10,slate)
       for(let a=-4;a<=4;a++)box(a*1.96,h+1.54+3.14*j,-6.97-j*2,1.822,2.79,.075,k.finish('glass'))
       box(0,h+3.13+3.14*j,-12-j*2,w-3.9,.132,10.31,edge)
     }
   }else if(num===57||num===80||num===69)cistern(.04*w,h,-Math.min(d-3,num===69?5.96:7.43),1.88+rng()*.35)
   else{
     const ax=-Math.sign(chimneyX)*w*.21,Z=-Math.min(6.6,d-.91)
     box(ax,h+.804,Z,1.74,1.33,1.45,zinc)
     for(let j=0;j<6;j++)box(ax,h+.418+j*.153,Z+.737,1.51,.053,.042,edge)
     box(ax,h+1.48,Z,1.84,.092,1.54,slate)
     rod(ax,h+.49,Z,ax,h+.49,Z+2.38,.284,slate,10)
     rod(ax,h,Z+2.38,ax,h+.49,Z+2.38,.283,slate,10)
   }
 }
 for(const b of k.buildings){
   const detail=()=>k.front(b,()=>{fire(b);roof(b)})
   if(k.phases)k.phases(detail)
   else detail()
 }
}
