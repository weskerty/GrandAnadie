// Original five-on-five exhibition. No player identities or recorded
// footage. The scoreboard, shots, crowd wave and sound all follow the
// same clock, so a pause or a jump need not advance a physics solver.
;(()=>{
 const {max,min,abs,sin,cos,atan2,hypot,PI,sqrt,floor,ceil,round}=Math,TAU=2*PI,H=PI/2
 const both=[-1,1],mix=(a,b,t)=>a+(b-a)*t,sat=t=>max(0,min(1,t))
 const smooth=t=>{const a=sat(t);return a*a*(3-2*a)}
 const ramp=(t,a,b)=>smooth((t-a)/(b-a))
 const box=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
 const ft=.3048,half=47*ft,width=25*ft,rim=half-5.25*ft,net=10*ft,gravity=9.81
 const xEdge=16.293,zEdge=8.52
 const duration=12.6,cycle=duration*4,release=8.11
 const launch=2.587,ballR=.119
 // Attack sweeps toward +X. The end of each move meets the mirrored
 // starting formation of the next, with possession already exchanged.
 const paths=[
   [[0,-12.35,0.07],[1.45,-8.13,-0.37],[3.11,-2.171,0.46],[4.47,2.062,1.05],[5.17,3.346,1.44],
     [6.04,4.21,0.533],[7.49,4.803,-1.53],[9.5,6.18,-3.31],[11.23,4.88,-1.82],[12.6,3.88,-0.25]],
   [[0,-9.41,4.55],[1.74,-3.11,4.32],[3.86,3.61,5.82],[5.64,6.872,5.64],[6.44,7.551,5.539],
     [7.67,7.695,5.667],[8.41,7.698,5.681],[9.87,8.617,4.182],[11.1,7.73,0.187],[12.6,6.36,-4.44]],
   [[0,-9.17,-5.671],[2.02,-1.34,-6.082],[3.98,5.053,-5.65],[5.827,10.64,-6.057],[7.392,11.66,-6.352],
     [8.734,11.25,-5.68],[9.629,9.03,-4.053],[10.977,6.35,-0.702],[12.6,4.49,5.77]],
   [[0,-7.256,-2.142],[1.635,-1.68,-3.216],[3.353,3.648,-2.471],[5.399,7.761,-2.817],[6.472,8.272,-1.734],
     [7.631,9.034,-2.638],[8.376,9.037,-2.64],[9.788,9.959,-1.075],[10.925,8.821,0.918],[12.6,5.567,2.058]],
   [[0,-6.71,2.05],[1.379,-2.934,1.578],[3.416,3.226,3.083],[4.874,6.668,3.056],[6.211,8.539,1.494],
     [7.485,10.491,1.414],[9.678,11.218,1.915],[10.932,8.076,2.57],[12.6,4.644,-3.052]],
   [[0,-3.88,0.25],[1.33,-2.52,0.194],[3.297,1.244,1.307],[4.874,4.429,1.777],[6.077,5.972,0.946],
     [7.432,7.026,0.202],[8.869,10.395,-0.496],[9.865,12.188,-0.252],[10.41,12.921,-0.373],[11.44,12.513,-0.172],
     [12.6,12.35,-0.07]],
   [[0,-6.36,4.44],[1.81,0.327,4.126],[4.257,6.822,4.679],[5.927,8.27,4.893],[6.651,8.81,4.84],
     [7.914,8.441,5.027],[8.687,8.785,5.081],[9.876,10.987,3.34],[11.375,10.983,0.615],[12.6,9.41,-4.55]],
   [[0,-4.49,-5.77],[1.703,1.146,-4.654],[3.357,6.723,-4.61],[5.069,10.699,-4.751],[7.071,11.733,-5.007],
     [8.734,11.364,-4.327],[9.47,10.784,-3.614],[11.08,9.609,1.017],[12.6,9.17,5.671]],
   [[0,-5.567,-2.058],[1.533,-0.33,-2.206],[3.469,5.965,-1.623],[5.561,9.257,-1.969],[6.891,9.84,-1.165],
     [7.926,10.084,-2.216],[8.614,10.193,-2.091],[10.32,11.458,-1.52],[11.362,10.312,-0.3],[12.6,7.256,2.142]],
   [[0,-4.644,3.052],[1.65,0.572,2.151],[3.39,5.516,2.797],[5.397,8.639,2.722],[6.874,10.609,1.1],
     [7.943,11.907,0.577],[9.34,12.19,1.272],[10.606,11.376,0.859],[11.752,8.367,-0.589],[12.6,6.71,-2.05]]
 ]
 function curve(path,t,P){
    let i=0
    while(i<path.length-2&&path[i+1][0]<t)i++
    const a=path[i],b=path[i+1],u=path[i-1]||a,v=path[i+2]||b
    const h=b[0]-a[0],q=sat((t-a[0])/h)
    for(let j=1;j<=2;j++){
       const m=i===0?0:(b[j]-u[j])/(b[0]-u[0]),n=v===b?0:(v[j]-a[j])/(v[0]-a[0])
       const c=3*(b[j]-a[j])-h*(2*m+n),d=2*(a[j]-b[j])+h*(m+n)
       const x=a[j]+q*(h*m+q*(c+q*d)),vx=m+q*(2*c+q*3*d)/h
       if(j===1){P.x=x;P.vx=vx}else{P.z=x;P.vz=vx}
    }
    return P
 }
 const sequences=[
    {shooter:1,points:3,flight:1.245,home:true,wing:1},
    {shooter:3,points:2,flight:.936,home:false,wing:1},
    {shooter:3,points:0,flight:1.034,home:true,wing:1},
    {shooter:1,points:3,flight:1.278,home:false,wing:1}
 ]
 const players=Array.from({length:10},()=>({}))
 const state=()=>({members:players.map(()=>({})),ball:{}})
 function run(time,d=state()){
    const clock=((time%cycle)+cycle)%cycle
    const round=min(3,floor(clock/duration)),t=clock-round*duration
    const q=sequences[round],s=q.home?1:-1,shot=q.shooter,end=release+q.flight
    const {members:team,ball}=d
    const now=t-end,make=q.points>0
    const help=shot===3
    const pass=4.79,catchAt=5.48,second=6.196,touch=6.927
    for(let i=0;i<10;i++)curve(paths[i],t,team[i])
    d.clock=clock;d.turn=round;d.s=s;d.phase=t;d.release=release;d.netAt=end;d.shot=shot
    d.points=now>=0?q.points:0
    d.home=88+(round>0?3:0)+(q.home?d.points:0)
    d.away=87+(round>1?2:0)+(!q.home?d.points:0)
    d.pulse=(make?.93:.31)*box(now,0,.207,.63,1.938)
    let hold=0
    const holder=(id,h,r=.414,w=0)=>{
       const p=team[id],dir=id<5?1:-1
       const X=(rim*dir-p.x),Z=-p.z,d=hypot(X,Z)||1
       ball.x=p.x+(r*X-w*Z)/d;ball.z=p.z+(r*Z+w*X)/d
       ball.y=h;hold=id
    }
    const dribble=(id,a,b,n)=>{
       const f=(t-a)/(b-a)*n,g=abs(f-floor(f)-.5)*2
       const bounce=2*g-g*g
       const lift=1.064+(id===5?0:.243)*box(t,b-.283,b-.012,b+.03,b+.169)
       holder(id,ballR+(lift-ballR)*bounce,.379,.271)
       d.bounce=g
    }
    const send=(id,to,start,finish)=>{
       const f=sat((t-start)/(finish-start))
       holder(id,1.307,.379,.271)
       const {x,z}=ball
       holder(to,1.064,.379,.271)
       ball.x=mix(x,ball.x,f);ball.z=mix(z,ball.z,f)
       ball.y=mix(1.307,1.064,f)+1.817*f*(1-f)
       hold=f<.08?id:f>.92?to:-1
    }
    d.bounce=1
    if(t<pass)dribble(0,0,pass,9)
    else if(t<catchAt)send(0,1,pass,catchAt)
    else if(help&&t<second)dribble(1,catchAt,second,1)
    else if(help&&t<touch)send(1,3,second,touch)
    else if(t<7.563)dribble(shot,help?touch:catchAt,7.563,help?1:4)
    else if(t<release){
       const f=ramp(t,7.554,release)
       holder(shot,mix(1.307,launch,f),mix(.379,.277,f),mix(.271,.011,f))
    }else if(now<0){
       curve(paths[shot],release,ball)
       const X=rim-ball.x,Z=-ball.z,len=hypot(X,Z)
       const x=ball.x+(.277*X-.011*Z)/len,z=ball.z+(.277*Z+.011*X)/len
       const f=sat((t-release)/q.flight)
       ball.x=mix(x,make?rim:rim-.2286,f);ball.z=mix(z,0,f)
       ball.y=mix(launch,net+(make?0:ballR),f)+.5*gravity*q.flight*q.flight*f*(1-f)
       hold=-1
    }else if(now<1.153){
       const vy=(net-launch)/q.flight-gravity*q.flight*.5
       const ground=(vy+sqrt(vy*vy+2*gravity*(net-ballR)))/gravity
       const y=now<ground?net+now*(vy-.5*gravity*now):
          ballR+(now-ground)*(.663*(gravity*ground-vy)-.5*gravity*(now-ground))
       holder(5,1.064,.379,.271)
       const f=ramp(now,.407,1.153)
       ball.x=mix(make?rim+.228*now:rim-.2286-1.382*now,ball.x,f)
       ball.z=mix(0,ball.z,f)
       ball.y=mix(make?y:net+ballR+now*(1.343-.5*gravity*now),1.064,ramp(now,.672,1.153))
       hold=now>1.023?5:-1
    }else dribble(5,end+1.153,duration,4)
    d.holder=hold
    for(let i=0;i<10;i++){
       const p=team[i]
       p.home=(i<5)===q.home
       p.shooter=i===shot;p.defense=i===shot+5;p.shot=shot
       p.has=i===hold;p.id=(i+(s<0?5:0))%10
       p.x*=s;p.z*=s;p.vx*=s;p.vz*=s
    }
    ball.x*=s;ball.z*=s
    return d
 }
 function basic(T,name,props={}){
    const m=new T.MeshBasicMaterial({fog:false,toneMapped:false,...props})
    m.name='Garden · '+name;m.userData.noShadow=true
    return m
 }
 function stripes(c){
    const blue='#0951a0',gold='#e77921',ivory='#fff8de',navy='#182940',line=.0508
    const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    function path(color,pts,closed=false){
       c.beginPath()
       for(let [x,y] of pts)c.lineTo(x,y)
       if(closed)c.closePath()
       c.fillStyle=c.strokeStyle=color
       if(closed)c.fill();else c.stroke()
    }
    function arc(color,x,y,r,a=0,b=TAU,solid=false){
       c.fillStyle=c.strokeStyle=color;c.beginPath();c.arc(x,y,r,a,b)
       if(solid)c.fill();else c.stroke()
    }
    function letters(s,x,y,w,h,color,outline='#113b70',edge=.027,skew=0){
       c.save();c.translate(x,y);c.transform(1,0,skew,1,0,0)
       c.font='900 95px Arial';c.textBaseline='middle';c.textAlign='center'
       c.scale(w/max(.01,c.measureText(s).width),h/69)
       if(edge){c.lineWidth=edge/(h/69);c.strokeStyle=outline;c.strokeText(s,0,3)}
       c.fillStyle=color;c.fillText(s,0,3);c.restore()
    }
    c.lineWidth=line
    for(let t of both){
       fill(blue,t>0?half:-xEdge,-zEdge,xEdge-half,2*zEdge)
       fill(blue,-half,t>0?width:-zEdge,2*half,zEdge-width)
       fill(gold,-half,t*width-line,2*half,line*2)
       fill(gold,t*half-line,-width,line*2,2*width)
    }
    for(let dir of both){
       c.save()
       if(dir<0)c.rotate(PI)
       // Coordinates t=0 at the centre of the wood. The rectangle
       // runs 19 feet from each baseline to the charity stripe.
       const fx=half-19*ft,R=23.75*ft,z=width-3*ft,x=rim-sqrt(R*R-z*z)
       fill(blue,fx,-8*ft,half-fx,16*ft)
       c.strokeStyle=ivory;c.strokeRect(fx,-8*ft,half-fx,16*ft)
       arc(navy,fx,0,6*ft,H,3*H)
       c.setLineDash([.284,.184]);arc(ivory,fx,0,6*ft,-H,H);c.setLineDash([])
       path(ivory,[[rim,-4*ft],[half-4*ft,-4*ft]])
       path(ivory,[[rim,4*ft],[half-4*ft,4*ft]])
       arc(ivory,rim,0,4*ft,H,3*H)
       const angle=atan2(z,rim-x)
       arc(navy,rim,0,R,PI-angle,PI+angle)
       for(let s of both){
          path(navy,[[x,s*z],[half,s*z]])
          for(let i of [7,8,11,14,17])path(navy,[[half-i*ft,8*ft*s],[half-i*ft,8.56*ft*s]])
          path(navy,[[half-28*ft,s*width],[half-28*ft,s*(width-3*ft)]])
          path(ivory,[[half-4*ft,s*3*ft],[half-4*ft,s*3.34*ft]])
       }
       c.save();c.translate(15.287,0);c.rotate(H)
       letters(dir>0?'NEW  YORK':'KNICKS',0,0,11.414,1.097,ivory,navy,.118)
       c.restore()
       letters('MADISON SQUARE GARDEN',-4.1,6.745,7.207,.379,navy,null,0)
       letters('CHASE',-4.1,7.186,1.972,.226,navy,null,0)
       letters('NEW YORK',8.452,8.094,3.647,.443,ivory,null,0)
       letters('NYC',-9.811,8.043,1.431,.491,ivory,null,0)
       c.restore()
    }
    c.strokeStyle=ivory;c.lineWidth=line*1.15
    c.strokeRect(-half,-width,2*half,2*width)
    path(navy,[[0,-width],[0,width]])
    // Original painted centre mark with a recessed shadow and pinline.
    path('#22364a',[[-2.631,-.262],[0,2.763],[2.574,-.262]],true)
    path('#bdc8d1',[[-2.341,-.117],[0,2.54],[2.308,-.117]],true)
    arc(navy,0,.369,1.58,0,TAU,true)
    arc(gold,0,.369,1.413,0,TAU,true)
    c.save();c.translate(0,.369);c.rotate(.429);c.lineWidth=.071
    path(navy,[[-1.39,0],[1.39,0]]);path(navy,[[0,-1.436],[0,1.436]])
    for(let s of both){
       c.strokeStyle=navy;c.beginPath();c.moveTo(-1.215,s*.79)
       c.bezierCurveTo(-.205,s*.349,.175,s*.437,1.234,s*.79);c.stroke()
    }
    c.restore()
    path(navy,[[-3.074,-1.422],[3.017,-1.422],[2.532,-.044],[0,-.196],[-2.522,-.006]],true)
    letters('NEW  YORK',0,-1.737,3.024,.468,'#dd6922',navy,.139,-.071)
    letters('KNICKS',0,-.829,5.213,.939,'#ff8228','#e6eadf',.068,-.087)
    c.lineWidth=line
    arc(navy,0,0,6*ft,.161,PI-.212)
 }
 function maple(a,court){
    const {k,T,phase}=a
    const rand=k.rng(1968111)
    let g
    const W=k.eco?1176:1792,h=round(W*zEdge/xEdge)
    const map=k.tex(W,h,c=>{g=c})
    g.fillStyle='#a57c50';g.fillRect(0,0,W,h)
    g.translate(W/2,h/2);g.scale(W/(2*xEdge),h/(2*zEdge))
    const b=2*zEdge/132
    for(let batch=0;batch<132;batch+=22)phase(function timber(){
       for(let j=batch;j<batch+22;j++){
          const z=-zEdge+j*b
          let x=-xEdge-rand()*2.38
          while(x<xEdge){
             const w=1.175+rand()*2.574,c=(rand()-.5)*24
             g.fillStyle='rgb('+round(214+c*.944)+','+round(172+c)+','+round(114+c)+')'
             g.fillRect(x,z,w-.008,b-.003)
             g.fillStyle=rand()>.46?'#fce6bf31':'#70412221'
             for(let i=0;i<5;i++)g.fillRect(x+rand()*w*.28,z+rand()*b,w*rand()*.733,.005+rand()*.017)
             x+=w
          }
       }
    })
    phase(function courtMarkings(){
       stripes(g);map.needsUpdate=true;map.anisotropy=8
    })
    const floor=basic(T,'polished maple',{map})
    const invert=k.frame().clone().invert()
    const seat=new T.Vector3(0,4.6,19),cool={value:seat}
    const players={value:Array.from({length:10},()=>new T.Vector4())}
    floor.customProgramCacheKey=()=> 'garden-maple-6'
    floor.onBeforeCompile=s=>{
       s.uniforms.galleryEye=cool;s.uniforms.reflections=players
       s.fragmentShader='uniform vec3 galleryEye; uniform vec4 reflections[10];\n'+s.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec2 at=vec2(32.586*(vMapUv.x-.5),17.04*(.5-vMapUv.y));
          vec2 view=(at-galleryEye.xz)/max(1.,galleryEye.y);
          vec2 image=at+view*19.15;
          float a=length(image);
          float d=length(at*vec2(.052,.095));
          diffuseColor.rgb*=1.224-.344*smoothstep(.44,1.114,d);
          vec3 varnish=vec3(.11,.107,.115)*pow(1.-inversesqrt(1.+dot(view,view)),2.1);
          float k=sin(627.*at.y-3.71*at.x)*.134+sin(34.*at.y+6.*at.x)*.241;
          float path=atan(image.x,image.y);
          float beam=pow(max(0.,cos(16.*path)),8.);
          float white=exp(-.117*(a-21.+k)*(a-21.+k))+exp(-.086*(a-12.+k)*(a-12.+k));
          varnish+=vec3(.252,.27,.282)*white*beam;
          varnish+=vec3(.076,.066,.059)*white;
          vec2 toward=at+view*14.19;
          float reach=max(abs(toward.x),abs(toward.y));
          varnish+=vec3(.013,.057,.121)*(1.-smoothstep(2.1,7.2,reach+k));
          // Flatten each reflected silhouette through the observer's
          // ray. A short, soft reflection reads as satin varnish even
          // at courtside. This avoids a second scene render.
          float viewLength=dot(view,view)+.002;
          float mixLevel=.162+.085*min(1.,viewLength*.25);
          for(int i=0;i<10;i++){
             vec4 player=reflections[i];
             vec2 q=player.xy-at;
             float height=dot(q,view)/viewLength;
             if(height>.002&&height<2.37){
                vec2 lateral=q-height*view;
                float edge=length(lateral)+.063*k;
                float arm=.099+.079*height;
                float knee=1.-smoothstep(.55,.96,height);
                float neck=smoothstep(1.33,1.76,height);
                float width=mix(arm,.131,neck);
                float amount=(1.-smoothstep(width*.452,width+.113,edge))*
                  (1.-smoothstep(player.z-.4,player.z+.29,height))*(1.-height*.24);
                vec3 tint=mix(vec3(.033,.022,.021),mix(vec3(.089,.086,.116),vec3(.987,.947,.842),player.w),1.-knee*.743);
                diffuseColor.rgb=mix(diffuseColor.rgb,tint,mixLevel*amount);
             }
          }
          diffuseColor.rgb+=varnish;
       `)
    }
    a.Q([[-xEdge,court+.008,zEdge],[xEdge,court+.008,zEdge],[xEdge,court+.008,-zEdge],[-xEdge,court+.008,-zEdge]],0xffffff,floor)
    return d=>{
       seat.copy(k.eye).applyMatrix4(invert);seat.y-=court
       for(let i=0;i<10;i++){
          const p=d.members[i]
          players.value[i].set(p.x,p.z,1.948*heights[p.id],p.home?1:0)
       }
    }
 }
 function display(a){
    const {k,T}=a
    let c,previous=-1
    const W=464,H=288,map=k.tex(W,H,g=>{c=g})
    map.minFilter=T.LinearFilter;map.anisotropy=2;map.generateMipmaps=false
    const m=basic(T,'GardenVision',{map})
    k.inMotion?.(m)
    const rect=(x,y,w,h,c0)=>{c.fillStyle=c0;c.fillRect(x,y,w,h)}
    const type=(s,x,y,h,w,color='white')=>{c.fillStyle=color;c.font='900 '+h+'px Arial';c.fillText(s,x,y,w)}
    const t='#fff2d5',amber='#ff8b33'
    const draw=d=>{
       const key=floor(d.clock*11)
       if(key===previous)return
       previous=key
       const sec=ceil(cycle-d.clock),ticks=ceil(24-d.phase)
       rect(0,0,W,H,'#061129')
       c.textAlign='center';c.textBaseline='middle'
       rect(0,0,176,138,'#064fa7');rect(288,0,176,138,'#192333')
       rect(0,0,176,5,amber);rect(288,0,176,5,'#e5edff')
       type('NEW YORK',88,28,27,158)
       type('BROOKLYN',376,28,27,158)
       type(d.home,88,91,91,156,t);type(d.away,376,91,91,156)
       type('Q4',232,21,24,87)
       type('0:'+(sec<10?'0':'')+sec,232,62,44,102,t)
       rect(199,88,66,42,'#131822');type(ticks,232,111,36,66,'#ff4e33')
       rect(0,135,W,6,'#bcc7ed')
       const dt=d.phase-d.netAt
       if(d.points&&dt<1.877){
          rect(0,141,W,H,d.s>0?'#033c95':'#374157')
          const side=d.s>0?amber:'#c5dbff'
          for(let j=-2;j<10;j++){
             const x=j*67+(d.clock*229)%67
             c.fillStyle='#ffffff12';c.beginPath();c.moveTo(x,142);c.lineTo(x+28,142)
             c.lineTo(x-47,H);c.lineTo(x-75,H);c.fill()
          }
          type(d.points===3?'THREE!':'TWO!',232,219,116+8*sin(dt*8),386,side)
       }else{
          rect(104,151,256,126,'#174291')
          c.strokeStyle='#72b9e8';c.lineWidth=1.5
          c.strokeRect(104,151,256,126)
          for(let dir of both){
             const x=232+dir*128
             c.strokeRect(x,193,-dir*57,43)
             c.beginPath();c.arc(x-dir*13,214,57,dir>0?H:-H,dir>0?3*H:H);c.stroke()
          }
          c.strokeRect(231.5,151,1,126)
          c.beginPath();c.arc(232,214,15.5,0,TAU);c.stroke()
          for(let p of d.members){
             c.fillStyle=p.home?'#ffece1':'#0a0d14'
             c.beginPath();c.arc(232+8.426*p.x,214+7.76*p.z,5.25,0,TAU);c.fill()
          }
          c.fillStyle=amber;c.beginPath();c.arc(232+8.426*d.ball.x,214+7.76*d.ball.z,4.27,0,TAU);c.fill()
          type('HOME',52,182,21,83);type('AWAY',411,182,21,83)
          type('NY',52,229,32,72,amber);type('BK',411,229,32,72)
       }
       map.needsUpdate=true
    }
    return {m,draw}
 }
 function equipment(a,y,screen){
    const {B,R,Q,G,T,panel}=a
    const clear=basic(T,'glass',{transparent:true,depthWrite:false,color:0xaacbfc,opacity:.132,side:T.DoubleSide})
    const blue=0x193e77,white=0xe6e2d9,black=0x15213a
    for(let s of both)G(s*rim,y,0,-s*H,()=>{
       const board=-.381
       B(0,.631,-3.119,1.097,1.254,1.599,blue)
       B(0,.248,-3.192,1.186,.467,1.681,black)
       B(0,.911,-2.266,.934,1.261,.138,0x244e95)
       B(0,1.593,-2.838,.591,1.129,.636,black)
       B(0,1.738,-2.399,.758,1.334,.366,blue,0,-.211)
       for(let t of both){
          R(t*.243,1.861,-3.054,t*.243,3.404,-1.737,.088,.147,0x95999e)
          R(t*.231,1.897,-2.391,t*.231,3.208,-1.759,.127,.138,black)
          R(t*.184,3.347,-1.68,t*.63,3.59,-.42,.056,.083,white)
          R(t*.177,3.332,-1.33,t*.626,3.103,-.46,.044,.046,white)
          B(t*.9144,3.481,board,.031,1.089,.063,0xc3cedc)
          B(t*.305,3.27,board+.035,.037,.455,.011,white)
       }
       B(0,3.28,-1.107,.448,.388,1.279,black)
       B(0,3.401,-1.107,.388,.061,1.279,0x696c7a)
       B(0,3.954,-.857,.079,1.113,.092,0x6b7789)
       B(0,4.366,-.854,.728,.531,.429,0x0e1723)
       panel(0,4.362,-.631,.615,.388,screen,199/464,1-130/288,265/464,1-88/288)
       G(0,4.362,-1.074,PI,()=>panel(0,0,0,.615,.388,screen,199/464,1-130/288,265/464,1-88/288))
       Q([[-.91,2.957,board],[.91,2.957,board],[.91,4.024,board],[-.91,4.024,board]],white,clear)
       B(0,4.012,board,1.861,.044,.067,white)
       B(0,2.952,board,1.865,.114,.133,blue)
       B(0,3.488,board+.034,.637,.033,.011,white)
       B(0,3.026,board+.035,.632,.034,.012,white)
       B(0,3.019,-.314,.197,.07,.177,0xdd4108)
       for(let i=0;i<24;i++){
          const p=TAU*i/24,q=TAU*(i+1)/24
          const point=(angle,r,h)=>[sin(angle)*r,h,cos(angle)*r]
          R(...point(p,.235,net-.009),...point(q,.235,net-.009),.021,.023,0xff5b17)
          if(i%2)continue
          for(let dir of both){
             R(...point(p,.226,net-.018),...point(p+dir*.5,.14,net-.247),.007,.006,white)
             R(...point(p+dir*.5,.14,net-.247),...point(p+dir*1.019,.137,net-.449),.006,.005,white)
          }
       }
    })
    // Scorer's desk, protected front-row camera line and bench coolers.
    B(0,y+.447,-8.964,6.93,.872,.675,0x0b1228)
    B(0,y+.926,-8.966,6.983,.093,.703,0x30394b)
    panel(0,y+.493,-8.603,1.246,.736,screen,0,0,1,1)
    for(let i of both){
       B(2.015*i,y+.479,-8.609,2.622,.797,.067,blue)
       for(let j=-2;j<=2;j++)B(2.014*i+j*.447,y+.477,-8.571,.241,.444-.078*abs(j),.026,0xbac8d9,0,0,-.31)
       for(let j=0;j<3;j++){
          const x=(.532+.872*j)*i
          B(x,y+1.128,-9.048,.417,.287,.061,0x111325,0,-.257)
          B(x,y+1.047,-9.095,.057,.194,.07,0x646983)
       }
    }
 }
 const complexions=[0x7f472e,0x6c3721,0xd99062,0xad6842,0x8f4b31,0xab6142,0x9b5533,0x562f21,0xd99b78,0x7b4326]
 const heights=[.984,1,1.017,1.063,1.091,.951,1.039,1.025,1.068,1.081]
 const numbers=[3,6,8,21,41,4,13,20,26,39]
 const lettering=['NEW YORK','BROOKLYN']
 function playerShapes(a,court){
    const {k,T}=a,group=k.parent,frame=k.frame().clone()
    const geo=new T.SphereGeometry(1,k.eco?6:8,k.eco?5:7)
    const m=basic(T,'lineups',{side:T.FrontSide})
    m.customProgramCacheKey=()=> 'garden-team-light-3'
    m.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 kitShade;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec3 n=normalize(mat3(instanceMatrix)*normal);
          float fill=.303+.697*max(0.,n.y+.119*n.z)+.245*max(0.,-n.x+.07*n.z);
          float edge=pow(max(0.,n.y+.062*n.x),8.);
          kitShade=vec3(1.03,.99,.958)*fill+vec3(.142,.18,.256)*edge;
       `)
       s.fragmentShader='varying vec3 kitShade;\n'+s.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          diffuseColor.rgb*=kitShade;
       `)
    }
    const clothes=k.tex(640,256,c=>{
       c.textAlign='center';c.textBaseline='middle'
       for(let j=0;j<10;j++){
          const x=j%5*128+64,y=j<5?0:128
          c.fillStyle=j<5?'#e87627':'#e2e1d9';c.strokeStyle=j<5?'#154795':'#6e797c'
          c.font='900 24px Arial';c.fillText(lettering[j<5?0:1],x,y+23,117)
          c.font='900 88px Arial';c.lineWidth=3;c.strokeText(numbers[j],x,y+83,92)
          c.fillText(numbers[j],x,y+83,92)
       }
    })
    const labelMaterial=basic(T,'squad numbers',{map:clothes,alphaTest:.369,side:T.DoubleSide})
    labelMaterial.customProgramCacheKey=()=> 'garden-shirt-2'
    labelMaterial.onBeforeCompile=s=>{
       s.vertexShader='attribute vec2 alignment;\n'+s.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vMapUv=alignment+vec2(.2,.5)*vMapUv;
       `)
    }
    const sign=new T.PlaneGeometry(),attr=new T.InstancedBufferAttribute(new Float32Array(40),2)
    sign.setAttribute('alignment',attr)
    const contact=k.tex(64,64,c=>{
       const g=c.createRadialGradient(32,32,0,32,32,32)
       g.addColorStop(0,'#130a06e0');g.addColorStop(.33,'#160f0ca2')
       g.addColorStop(.68,'#17151941');g.addColorStop(1,'#18131500')
       c.fillStyle=g;c.fillRect(0,0,64,64)
    })
    const shade=basic(T,'grounding',{map:contact,transparent:true,depthWrite:false,opacity:.69})
    function instances(g,material,n,name){
       if(!material.transparent)k.inMotion?.(material)
       const mesh=new T.InstancedMesh(g,material,n)
       mesh.name='Garden · '+name;mesh.matrixAutoUpdate=false;mesh.matrix.copy(frame)
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
       mesh.castShadow=mesh.receiveShadow=false;mesh.raycast=()=>{}
       mesh.boundingSphere=new T.Sphere(new T.Vector3(0,court+2,0),19.82)
       g.addEventListener('dispose',()=>mesh.dispose())
       group.add(mesh)
       return mesh
    }
    const figures=instances(geo,m,542,'exhibition'),names=instances(sign,labelMaterial,20,'numbers')
    const shadows=instances(new T.PlaneGeometry(),shade,31,'shadows')
    const ballTexture=k.tex(128,64,c=>{
       c.fillStyle='#cf6128';c.fillRect(0,0,128,64);c.strokeStyle='#341e14';c.lineWidth=2.5
       c.beginPath();c.moveTo(0,32);c.lineTo(128,32)
       for(let j=0;j<4;j++){c.moveTo(j*32,0);c.lineTo(j*32,64)}
       for(let j of both)for(let x of [0,64,128]){
          c.moveTo(x-21,32);c.bezierCurveTo(x-16,32+j*26,x+16,32+j*26,x+21,32)
       }
       c.stroke()
    })
    const ballMesh=instances(new T.SphereGeometry(ballR,14,10),basic(T,'ball',{map:ballTexture}),1,'basketball')
    const V=T.Vector3,M=new T.Matrix4(),Q=new T.Quaternion(),C=new T.Color(),rot=new T.Euler()
    const Y=new V(0,1,0),position=new V(),scale=new V(),axis=new V()
    let slot=0,N=0,shadow=0,started=false
    function solid(x,y,z,r,h,l,color,yaw=0,bend=0){
       M.compose(position.set(x,court+y,z),Q.setFromEuler(rot.set(bend,yaw,0,'YXZ')),scale.set(r,h,l))
       figures.setMatrixAt(slot,M)
       if(!started)figures.setColorAt(slot,C.set(color))
       slot++
    }
    function link(x,y,z,X,h,Z,r,color,l=1){
       const len=axis.set(X-x,h-y,Z-z).length()
       M.compose(position.set((x+X)/2,court+(y+h)/2,(z+Z)/2),Q.setFromUnitVectors(Y,axis.normalize()),scale.set(r,len*.581+r*.378,r*l))
       figures.setMatrixAt(slot,M)
       if(!started)figures.setColorAt(slot,C.set(color))
       slot++
    }
    function darkness(x,z,w,h,angle){
       M.compose(position.set(x,court+.017,z),Q.setFromEuler(rot.set(-H,angle,0,'YXZ')),scale.set(w,h,1))
       shadows.setMatrixAt(shadow++,M)
    }
    function update(d){
       N=slot=shadow=0
       const {members,ball}=d
       const time=d.phase,s=d.s
       const shotAt=d.release
       // Use roster order for all instances so swapping ends never
       // changes skin, shirt, number, height or hair.
       for(let i=0;i<10;i++){
          const a=s<0?(i+5)%10:i,p=members[a]
          const x=p.x,z=p.z,skin=complexions[i],scaleY=heights[i]
          const shirt=i<5?0xf3ede1:0x2c3341,trim=i<5?0x0754be:0xf1ede5,edge=i<5?0xe66723:0x171e26
          // Solve facing in a stable forward/right frame. The change
          // of possession reverses both the court and player roles.
          // At that instant the old and new local frames coincide.
          const side=a<5?s:-s
          const aimX=a<5?rim*s:members[a-5].x,aimZ=a<5?0:members[a-5].z
          const v=hypot(p.vx,p.vz),stride=sat(v/3.498)
          const watch=atan2(-side*(aimZ-z),max(.744,side*(aimX-x)))
          const cut=atan2(-side*p.vz,max(2.04,side*p.vx))
          const heading=H*side+mix(watch,cut,smooth((v-.986)/3.621)*.887)*box(time,.136,.699,8.879,11.829)
          const possession=a===0?1-ramp(time,4.742,4.859):
            a===1?box(time,5.378,5.503,d.shot===1?8.079:6.157,d.shot===1?8.167:6.291):
            a===3&&d.shot===3?box(time,6.832,6.959,8.079,8.167):
            a===5?ramp(time,d.netAt+.952,d.netAt+1.184):0
          const receiving=a===0?box(time,4.48,4.742,4.855,5.116):
            a===1?box(time,5.148,5.422,5.532,5.736)+(d.shot===3?box(time,5.954,6.157,6.229,6.429):0):
            a===3?box(time,6.642,6.936,7.022,7.236):
            a===5?box(time,d.netAt+.908,d.netAt+1.206,d.netAt+1.341,d.netAt+1.513):0
          const ux=cos(heading),uz=-sin(heading),fx=-uz,fz=ux
          const cycle=p.gait,drive=cos(cycle)
          const walk=stride*atan2(sin(cycle),sqrt(drive*drive+.023))*.6366
          const jump=p.shooter?.318*box(time,7.762,8.067,8.135,8.46):
             p.defense?.262*box(time,7.879,8.207,8.227,8.568):0
          const dip=(p.shooter||p.defense)?.144*box(time,7.442,7.774,7.836,7.947):0
          const guard=a>=5?box(time,.081,.529,9.154,10.216):0
          const crowd=guard*.048
          const height=scaleY
          const hip=(.976-.063*stride-.026*abs(walk))*height+jump-dip-crowd
          const chest=hip+.442*height,lean=.038+.085*stride+.42*dip
          const X=x+fx*lean,Z=z+fz*lean
          darkness(x,z,1.583,1.262,heading)
          solid(x,hip+.052,z,.221*height,.157,.151,shirt,heading)
          solid((x+X)*.5,hip+.263*height,(z+Z)*.5,.245*height,.341*height,.147,shirt,heading,lean*1.784)
          solid(X,chest,Z,.268*height,.151*height,.156,shirt,heading)
          solid(x+fx*.013,hip+.043,z+fz*.013,.223*height,.053,.154,edge,heading)
          solid(X,chest+.173,Z,.085,.115,.085,skin,heading)
          const head=chest+.319*height,tx=ball.x-x,tz=ball.z-z
          const ca=heading+.489*atan2(tx*ux+tz*uz,max(.459,tx*fx+tz*fz))
          solid(X,head,Z,.11*height,.146*height,.126*height,skin,ca)
          solid(X-.017*sin(ca),head+.089,Z-.017*cos(ca),.114*height,.061+i%4*.017,.118*height,i===7?0x3c2924:0x171516,ca)
          solid(X+.112*sin(ca),head-.031,Z+.112*cos(ca),.021,.031,.032,skin,ca)
          for(let j of both){
             const angle=heading+(j>0?0:PI)
             attr.setXY(N,(i%5)/5,i<5?.5:0)
             M.compose(position.set(X+j*.161*fx-.018*fx,court+chest-.086,Z+j*.161*fz-.018*fz),
                Q.setFromEuler(rot.set(j*lean*1.097,angle,0,'YXZ')),scale.set(.276,.276,1))
             names.setMatrixAt(N++,M)
             const ax=ux*j,az=uz*j,hx=x+ax*.111,hz=z+az*.111
             const sway=walk*j,step=max(0,drive*j)*stride
             const vx=v>.08?p.vx/v:fx,vz=v>.08?p.vz/v:fz
             const toeX=x+ax*(.156+crowd)+.426*vx*sway-.047*fx
             const toeZ=z+az*(.156+crowd)+.426*vz*sway-.047*fz
             const foot=.117+step*.186+jump*.842
             const knee=.106+.238*step+.68*dip+.045*stride
             const kx=(hx+toeX)*.5+knee*fx,kz=(hz+toeZ)*.5+knee*fz,ky=(hip+foot)*.511+.045
             link(hx,hip+.029,hz,kx,ky,kz,.127,shirt,.947)
             link(hx+ax*.106,hip,hz+az*.106,kx+ax*.099,ky+.046,kz+az*.099,.021,trim,1.463)
             link(kx,ky+.046,kz,toeX,foot,toeZ,.085,skin)
             link(kx*.246+toeX*.754,ky*.246+foot*.754,kz*.246+toeZ*.754,toeX,foot,toeZ,.078,trim)
             solid(toeX+.056*fx,foot-.034,toeZ+.056*fz,.084,.073,.176,i%3?0xf6f3ee:edge,heading,-step*.747)
             solid(toeX+.053*fx,foot-.078,toeZ+.053*fz,.088,.026,.181,trim,heading,-step*.747)
             darkness(toeX,toeZ,.483,.61,heading)
             const shoulderX=X+ax*.224,shoulderZ=Z+az*.224
             const guarding=guard*(1-stride)
             let wx=shoulderX+ax*(.047+.422*guarding)+fx*(.202-.249*sway)
             let wz=shoulderZ+az*(.047+.422*guarding)+fz*(.202-.249*sway)
             let wy=chest-.397+.283*guarding-.142*sway
             const throwUp=p.shooter?box(time,7.605,8.123,8.348,8.761):
                p.defense?box(time,7.695,8.109,8.289,8.64):0
             if(throwUp){
                wx=mix(wx,X+ax*.129+fx*.247,throwUp);wz=mix(wz,Z+az*.129+fz*.247,throwUp)
                wy=mix(wy,chest+.696,throwUp)
             }
             if(possession){
                const grip=possession*(j>0?.597*max(throwUp,receiving):.963)
                wx=mix(wx,ball.x+ax*.057,grip)
                wz=mix(wz,ball.z+az*.057,grip)
                wy=mix(wy,max(chest-.62,ball.y+(throwUp?-.064:.129)),grip)
             }
             const len=hypot(wx-shoulderX,wz-shoulderZ,wy-chest)
             if(len>.772){
                wx=mix(shoulderX,wx,.772/len);wz=mix(shoulderZ,wz,.772/len);wy=mix(chest,wy,.772/len)
             }
             const bend=sqrt(max(.003,.38**2-min(len*.5,.38)**2))
             const elbowX=(wx+shoulderX)*.5+ax*bend*.336-fx*bend*.737
             const elbowZ=(wz+shoulderZ)*.5+az*bend*.336-fz*bend*.737
             const elbowY=(wy+chest)*.5-bend*(throwUp?.131:.692)
             solid(shoulderX,chest,shoulderZ,.101,.106,.113,skin,heading)
             link(shoulderX,chest,shoulderZ,elbowX,elbowY,elbowZ,.082,skin)
             link(elbowX,elbowY,elbowZ,wx,wy,wz,.061,skin)
             solid(wx,wy,wz,.047,.067,.054,skin,heading)
          }
       }
       M.compose(position.set(ball.x,court+ball.y,ball.z),Q.setFromEuler(rot.set(time*7.23,time*1.33,time*3.87)),scale.set(1,1,1))
       ballMesh.setMatrixAt(0,M)
       const w=.312+.172*ball.y
       darkness(ball.x,ball.z,w,w,0)
       figures.count=slot;names.count=N;shadows.count=shadow
       for(const model of [figures,names,shadows,ballMesh])model.instanceMatrix.needsUpdate=true
       if(!started){attr.needsUpdate=true;figures.instanceColor.needsUpdate=true;started=true}
    }
    return {update,figures,names,shadows,ballMesh}
 }
 const steps=paths.map(path=>{
    const arr=[],p={}
    let x=path[0][1],z=path[0][2],angle=0
    for(let i=0;i<=126;i++){
       curve(path,i*.1,p);angle+=hypot(p.x-x,p.z-z)*3.86
       x=p.x;z=p.z;arr.push(angle)
    }
    return arr
 })
 function build(a,court){
    const {phase,k}=a,d=state(),mapleLight=maple(a,court)
    const board=display(a)
    let team
    function update(time){
       run(time,d)
       const i=min(125,floor(d.phase*10)),frac=d.phase*10-i
       for(let j=0;j<10;j++)d.members[j].gait=mix(steps[j][i],steps[j][i+1],frac)
       a.pulse.value=d.pulse
       team?.update(d);board.draw(d);mapleLight(d)
    }
    const game={screen:board.m,update,d}
    phase(function baskets(){equipment(a,court,board.m)})
    phase(function teams(){team=playerShapes(a,court);game.team=team;update(0)})
    return game
 }
 let centre=null
 function locate(k,b,x,z){
    if(k.preview||centre)return
    centre={x:b.x+x*cos(b.ry)+z*sin(b.ry),z:b.z+z*cos(b.ry)-x*sin(b.ry),y:k.height?.(b.x,b.z)??13.8,angle:b.ry}
 }
 function music(eye){
    if(!centre||!eye)return false
    const x=eye.x-centre.x,z=eye.z-centre.z,y=eye.y-centre.y
    return x*x+z*z<59.412**2&&y>8.273&&y<42.671
 }
 // Opt-in arena audio. Short original waveforms share the sound
 // engine's clock and room reflections. Nothing plays outside the bowl.
 function attach(ctx,out){
    const rate=22050,voices=new Set(),d=state()
    const stats={loaded:true,active:false,voices:0,bounces:0,shoes:0,baskets:0,riffs:0}
    let seed=917431,wash=0,low=0
    const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
    function sample(length,synth){
       const clip=ctx.createBuffer(1,round(length*rate),rate),v=clip.getChannelData(0)
       for(let i=0;i<v.length;i++){
          const t=i/rate
          v[i]=synth(t)*min(1,t*920,(length-t)*240)
       }
       return clip
    }
    const stands=sample(1.679,t=>{
       wash+=.252*(noise()-wash);low+=.043*(wash-low)
       return wash*.493+low*.472
    })
    const hit=sample(.277,t=>{
       const thump=Math.exp(-18.6*t)
       return thump*(.448*sin(TAU*(103*t+4.201*t*thump))+.236*sin(TAU*174*t)+.123*noise())+.167*noise()*Math.exp(-96*t)
    })
    const shoe=sample(.113,t=>{
       const phase=TAU*(1098*t+1754*t*t+.47*sin(t*67))
       return sin(PI*t/.113)*(.219*sin(phase)+.119*sin(2.003*phase)+.133*noise())
    })
    const netSound=sample(.263,t=>noise()*.472*sin(PI*t/.263)*Math.exp(-5.233*t))
    const rail=sample(.453,t=>(.43*sin(TAU*267*t)+.26*sin(TAU*431*t)+.21*sin(TAU*707*t))*Math.exp(-9.63*t))
    const pipe=sample(.265,t=>{
       const a=TAU*(261.626*t+.024*sin(31*t))
       return (.482*sin(a)+.172*sin(2*a)+.113*sin(3*a)+.042*sin(5*a))*box(t,0,.024,.159,.264)
    })
    function play(buffer,level,pan,pitch=1,loop=false){
       const g=ctx.createGain(),p=ctx.createStereoPanner(),src=ctx.createBufferSource()
       src.buffer=buffer;src.loop=loop;src.playbackRate.value=pitch
       p.pan.value=max(-1,min(1,pan));g.gain.value=level;src.connect(g);g.connect(p);p.connect(out)
       const voice={src,p,g}
       voices.add(voice);stats.voices=voices.size
       src.onended=()=>{
          voices.delete(voice);stats.voices=voices.size
          src.disconnect();g.disconnect();p.disconnect()
       }
       src.start();return voice
    }
    const events=[]
    for(let i=0;i<4;i++){
       const base=i*duration,q=sequences[i]
       const bounce=(a,b,n)=>{
          for(let j=0;j<n;j++)events.push([base+mix(a,b,(j+.5)/n),0])
       }
       bounce(0,4.79,9)
       if(q.shooter===3){bounce(5.48,6.196,1);bounce(6.927,7.563,1)}
       else bounce(5.48,7.563,4)
       bounce(release+q.flight+1.153,duration,4)
       events.push([base+release+q.flight,2,q.points])
       for(let t of [.868,2.172,3.339,4.809,5.173,5.758,6.758,7.29,8.426,9.104,10.439,11.739])events.push([base+t,1])
       if(q.home&&q.points)for(let [j,n] of [0,7,9,12,14,19].entries())events.push([base+9.673+j*.206,3,n])
    }
    events.sort((a,b)=>a[0]-b[0])
    let previous=-1,upper,lower
    function silence(){
       if(!stats.active)return
       const now=ctx.currentTime
       for(const q of voices){
          q.g.gain.cancelScheduledValues(now)
          q.g.gain.setTargetAtTime(0,now,.019)
          q.src.stop(now+.077)
       }
       voices.clear();stats.voices=0;stats.active=false;previous=-1
       upper=lower=null
    }
    return {stats,silence,update(eye,yaw,time,now){
       if(!music(eye)){silence();return}
       run(time,d)
       if(!stats.active){
          lower=play(stands,0,-.626,.819,true)
          upper=play(stands,0,.654,1.33,true)
          stats.active=true
       }
       const dx=centre.x-eye.x,dz=centre.z-eye.z,dy=centre.y+17.421-eye.y
       const distance=hypot(dx,dz,dy),level=.267+.733*sat((53-distance)/24)
       const ambience=(.087+.148*d.pulse+.012*sin(time*1.78))*level
       lower.g.gain.setTargetAtTime(ambience,now,.098)
       upper.g.gain.setTargetAtTime(ambience*.864,now,.114)
       if(previous>=0&&time-previous<.353&&time>previous){
          const x=dx+d.ball.x*cos(centre.angle)+d.ball.z*sin(centre.angle)
          const z=dz+d.ball.z*cos(centre.angle)-d.ball.x*sin(centre.angle)
          const p=(x*cos(yaw)+z*sin(yaw))/hypot(x,z,dy,1)
          for(const [t,id,n] of events){
             const elapsed=(d.clock-t+cycle)%cycle
             if(elapsed>=time-previous)continue
             if(id===0){play(hit,.115*level,p,.846+noise()*.058);stats.bounces++}
             if(id===1){play(shoe,.044*level,p*.81+noise()*.244,.92+noise()*.194);stats.shoes++}
             if(id===2){play(n?netSound:rail,.138*level,p);stats.baskets++}
             if(id===3){play(pipe,.067*level,-.091,2**(n/12));stats.riffs++}
          }
       }
       previous=time
    }}
 }
 window.GardenGame={attach,run,build,locate,music,paths,duration,cycle,rim,net,release}
})()
