// Compact site records produced by sources/amenities.cjs. +z follows the playing axis.
// One opaque batch and one shared mesh-fabric batch per tile. West Fourth
// alone adds a small local print sheet for the paint, signs and backboards.
;window.CityAmenities=function CityAmenities(k){
 const T=k.T||window.THREE,{sin,cos,PI,floor,ceil,min,max,abs,hypot}=Math,TAU=2*PI
 const height=k.height?((x,z)=>k.height(x,z)||0):(()=>0)
 const seating=window.CityBenches?.use?.(k)
 const white=0xf4eee2,steel=0xa2aca6,rail=0x303e39,black=0x212726,dark=0x172220,navy=0x15435c,red=0xa44532,orange=0xe56a32
 const swatches=new Map()
 function rgb(c){
   let q=swatches.get(c)
   if(!q){
     const t=new T.Color(c);q=[Math.round(t.r*255),Math.round(t.g*255),Math.round(t.b*255)]
     swatches.set(c,q)
   }
   return q
 }
 const texture=new Uint8Array(128*128*4)
 let v=9986
 for(let i=0;i<texture.length;i+=4){
   v=(Math.imul(v,1664525)+1013904223)>>>0
   const y=(v>>>24)*.23
   texture[i]=texture[i+1]=texture[i+2]=196+y
   texture[i+3]=255
 }
 const grain=new T.DataTexture(texture,128,128,T.RGBAFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true
 grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true
 const cloth=document.createElement('canvas');cloth.width=cloth.height=256
 const c=cloth.getContext('2d')
 c.fillStyle='#000';c.fillRect(0,0,256,256)
 c.strokeStyle='#fff';c.lineWidth=2.3
 for(let i=-256;i<=512;i+=32)for(let sign of [-1,1]){
    c.beginPath();c.moveTo(i,0);c.lineTo(i+sign*256,256);c.stroke()
 }
 const clothMap=new T.CanvasTexture(cloth)
 clothMap.wrapS=clothMap.wrapT=T.RepeatWrapping
 clothMap.anisotropy=2
 const solid=new T.MeshStandardMaterial({map:grain,vertexColors:true,roughness:.77})
 const chain=new T.MeshStandardMaterial({alphaMap:clothMap,transparent:true,depthWrite:false,vertexColors:true,roughness:.62,side:T.DoubleSide,alphaTest:.015})
 chain.forceSinglePass=true
 // The Cage has an actual perimeter and one open entrance on Sixth Avenue.
 // Keep the collision footprint independent of streaming or camera detail.
 const courtX=-486.84,courtZ=-816.18,courtC=cos(.06552),courtS=sin(.06552)
 const W=5.36,D=9.595,H=6.096,G0=.5,G1=2.5
 const courtEdges=[
   [-W,-D,W,-D,.052],[-W,D,W,D,.052],[W,-D,W,D,.052],
   [-W,-D,-W,G0,.06],[-W,G1,-W,D,.06],
   [0,-9.2,0,-9.2,.116],[0,9.2,0,9.2,.116],[-W,G0,-W,G1,.04]
 ]
 let vehicleEdges,print
 function boxes(x,z,r=18){
   if(abs(x-courtX)>6.2+r||abs(z-courtZ)>10.2+r)return null
   return vehicleEdges??=courtEdges.slice(0,-1).map(([a,b,c,d,radius])=>{
     const u=(a+c)*.5,v=(b+d)*.5
     const x=courtX+courtC*u+courtS*v,z=courtZ-courtS*u+courtC*v
     return {x,z,dx:b===d?courtC:courtS,dz:b===d?-courtS:courtC,
       len:hypot(c-a,d-b)+2*radius,width:2*radius,kind:'wall',ground:height(x,z)+.033}
   })
 }
 function collide(x,z,r=.19,eyeY){
   const dx=x-courtX,dz=z-courtZ
   if(abs(dx)>6.2+r||abs(dz)>10.2+r)return null
   const h=Number.isFinite(eyeY)?eyeY-height(x,z)-.033:1.655
   if(h>H+1.655||h<0)return null
   let u=dx*courtC-dz*courtS,v=dx*courtS+dz*courtC,touched=false
   for(let i=0;i<courtEdges.length;i++){
     if(i===7&&h<2.44)break
     if((i===5||i===6)&&h>5.15)continue
     const edge=courtEdges[i],a=edge[0],b=edge[1],c=edge[2],d=edge[3],s=r+edge[4]
     const du=u-max(a,min(c,u)),dv=v-max(b,min(d,v))
     if(du*du+dv*dv>=s*s)continue
     touched=true
     const dist=hypot(du,dv)
     if(dist>.00001){
       const f=(s+.0001)/dist-1
       u+=du*f;v+=dv*f
     }else{
       const px=(k.eye?.x??courtX)-courtX,pz=(k.eye?.z??courtZ)-courtZ
       if(a===c)u+=px*courtC-pz*courtS<a?-s:s
       else v+=px*courtS+pz*courtC<b?-s:s
     }
     // A shoulder cannot fit directly behind the goalpost. In the pinch
     // where its contact circle meets the end wall, resolve both together.
     if((i===5||i===6)&&abs(v)>D-.052-r){
       const reach=D-.052-r-.0001
       u=(u<0?-1:1)*Math.sqrt(max(0,(s+.0001)**2-(reach-9.2)**2))
       v=v<0?-reach:reach
     }
   }
   return touched?[courtX+courtC*u+courtS*v,courtZ-courtS*u+courtC*v]:null
 }
 function blocked(x,z,r){return !!collide(x,z,r)}
 function reserves(x,z){
   const dx=x-courtX,dz=z-courtZ
   return abs(dx)<6.5&&abs(dz)<10.5&&abs(dx*courtC-dz*courtS)<W+.32&&abs(dx*courtS+dz*courtC)<D+.32
 }
 function printedMaterial(){
   if(!print){
     const map=new T.TextureLoader().load('./data/west-4-court.webp')
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     print=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.81})
   }
   return print
 }
 const geom={box:new T.BoxGeometry(),rim:new T.TorusGeometry(1,.066,5,18),cap:new T.CylinderGeometry(.04,.707,1,4,1,false,PI*.25)}
 for(let n of [4,6,8,12])geom[n]=new T.CylinderGeometry(1,1,1,n)
 const m=new T.Matrix4(),q=new T.Quaternion(),vec=new T.Vector3(),Y=new T.Vector3(0,1,0),sc=new T.Vector3()
 const buf=()=>({p:[],colors:[],uv:[],indices:[]})
 function flush(b,material,group){
   if(!b.indices.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(b.colors,3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
   g.setIndex(b.indices);g.computeVertexNormals();g.computeBoundingSphere()
   const o=new T.Mesh(g,material);o.matrixAutoUpdate=false
   o.name=material===solid?'Recreation · fixtures':'Recreation · woven mesh'
   o.castShadow=material===solid;o.receiveShadow=true
   group.add(o)
   return o
 }
 function tile(records,group,detail=0){
   if(group.userData.amenities)dispose(group)
   if(!records?.length||detail>1)return
   const fine=detail===0&&!k.eco,b=buf(),netting=buf()
   let X,Z,C,S,seed,ground=.033,paint
   function point(target,x,y,z,c,u=0,v=0){
      const n=target.p.length/3
      target.p.push(X+C*x+S*z,y,Z-S*x+C*z)
      target.colors.push(c[0],c[1],c[2])
      if(target===b)target.uv.push((x+y)*.426,(z+y)*.462)
      else target.uv.push(u,v)
      return n
   }
   function at(x,z){return height(X+C*x+S*z,Z-S*x+C*z)}
   function shape(g,c){
      const p=g.attributes.position.array,i=g.index.array,t=m.elements,n=b.p.length/3,color=rgb(c)
      for(let j=0;j<p.length;j+=3){
         let x=p[j],y=p[j+1],z=p[j+2]
         point(b,t[0]*x+t[4]*y+t[8]*z+t[12],t[1]*x+t[5]*y+t[9]*z+t[13],t[2]*x+t[6]*y+t[10]*z+t[14],color)
      }
      for(let j=0;j<i.length;j++)b.indices.push(n+i[j])
   }
   function box(x,y,z,w,h,d,c,rx=0){
     if(!rx)m.makeScale(w,h,d)
     else m.makeRotationX(rx).scale(sc.set(w,h,d))
     m.setPosition(x,y,z);shape(geom.box,c)
   }
   function cylinder(x,y,z,r,h,c,n=8){
      m.makeScale(r,h,r).setPosition(x,y,z);shape(geom[n],c)
   }
   function rod(x,y,z,a,h,d,r,c,n=fine?6:4){
      vec.set(a-x,h-y,d-z);const len=vec.length();if(len<.0001)return
      q.setFromUnitVectors(Y,vec.normalize());vec.set((x+a)*.5,(y+h)*.5,(z+d)*.5)
      m.compose(vec,q,sc.set(r,len,r));shape(geom[n],c)
   }
   function fence(x,z,a,d,H,base=0,tint=rail){
      const L=hypot(a-x,d-z),N=max(1,ceil(L/(fine?2.96:4.78)))
      let last=0
      for(let i=0;i<=N;i++){
         const u=x+(a-x)*i/N,v=z+(d-z)*i/N,f=at(u,v)+base
         cylinder(u,f+H*.5,v,.048,H+.06,tint,fine?6:4)
         if(i){
            const j=(i-1)/N,u0=x+(a-x)*j,v0=z+(d-z)*j
            rod(u0,last+H,v0,u,H+f,v,.038,tint,4)
            if(fine){
               clothRect(u0,last+.046,v0,u,f+.046,v,H-.052,0x495854,.698)
               rod(u0,last+.12,v0,u,f+.12,v,.023,tint,4)
            }
         }
         last=f
      }
   }
   function clothRect(x,y,z,a,h,d,H,c,scale=1){
      const color=rgb(c),w=hypot(a-x,d-z)/scale,v=H/scale
      const n=point(netting,x,y,z,color,0,0)
      point(netting,a,h,d,color,w,0)
      point(netting,a,h+H,d,color,w,v)
      point(netting,x,y+H,z,color,0,v)
      netting.indices.push(n,n+1,n+2,n,n+2,n+3)
   }
   // Triangulate long surfaces in small metre-space patches. Ground offsets
   // stay above the city playing/turf/sand surfaces at +12/+17/+19 mm.
   function patch(x,z,w,d,c,y=0){
      const color=rgb(c),n=max(1,ceil(w/5)),l=max(1,ceil(d/5))
      for(let i=0;i<=n;i++)for(let j=0;j<=l;j++){
        const u=x+w*(i/n-.5),v=z+d*(j/l-.5)
        const a=point(b,u,at(u,v)+ground+y,v,color)
        if(i&&j)b.indices.push(a-l-2,a-l-1,a-1,a-1,a-l-1,a)
      }
   }
   function stripe(x,z,u,v,c=white,w=.076,y=.013){
      const length=hypot(u-x,v-z),N=max(1,ceil(length/4))
      if(length<1e-5)return
      const dx=w*(v-z)/length*.5,dz=w*(x-u)/length*.5,color=rgb(c)
      for(let j=0;j<=N;j++){
         let a=x+(u-x)*j/N,d=z+(v-z)*j/N
         let i=point(b,a-dx,at(a-dx,d-dz)+ground+y,d-dz,color)
         point(b,a+dx,at(a+dx,d+dz)+ground+y,d+dz,color)
         if(j)b.indices.push(i-2,i,i-1,i-1,i,i+1)
      }
   }
   function frame(x,z,w,d,c=white,t=.077,y=.013){
      for(let s of [-1,1]){
         stripe(x-w/2,z+s*d/2,x+w/2,z+s*d/2,c,t,y)
         stripe(x+s*w/2,z-d/2,x+s*w/2,z+d/2,c,t,y)
      }
   }
   function arc(x,z,r,start=0,end=TAU,c=white,w=.073,y=.014){
      const color=rgb(c),N=max(12,ceil((end-start)*(fine?7:4)))
      for(let j=0;j<=N;j++){
         const a=start+(end-start)*j/N,s=sin(a),k=cos(a)
         for(let side of [-1,1]){
           let rr=r+side*w*.5,u=x+rr*s,v=z+rr*k
           point(b,u,at(u,v)+ground+y,v,color)
         }
         let i=b.p.length/3-2
         if(j)b.indices.push(i-2,i-1,i,i,i-1,i+1)
      }
   }
   function plate(x,z,r,c,y=.007){arc(x,z,r*.501,0,TAU,c,r,y)}

   function basketball(w,d,half){
     const W=w*.919,D=d*.908
     const color=[0x486d6c,0x51716a,0x436878,0x416463,0x536268][seed%5]
     const key=[0x365c70,0xa35641,0x365973,0x8e6751][seed%4]
     patch(0,0,w,d,color)
     const line=0xeee9d4
     frame(0,0,W,D,line)
     const kw=min(W*.58,4.78),kd=min(5.66,D*(half?.523:.336)),rr=min(1.76,kw*.375)
     if(!half){
        stripe(-W/2,0,W/2,0,line)
        arc(0,0,min(1.805,D*.102),0,TAU,line)
     }
     for(const s of (half?[1]:[-1,1])){
       const edge=s*D*.5,end=edge-kd*s,basket=edge-s*min(1.51,D*.137)
       patch(0,(end+edge)*.5,kw,kd,key,.006)
       frame(0,(end+edge)*.5,kw,kd,line)
       arc(0,end,rr,0,TAU,line)
       const rad=min(W*.47,6.62,D*(half?.62:.401))
       if(rad>2.63){
         arc(0,basket,rad,s===1?PI/2:-PI/2,s===1?1.5*PI:PI/2,line)
         for(let u of [-1,1])stripe(u*rad,edge,u*rad,basket,line)
       }
       if(fine)for(let u of [-1,1])for(let i=1;i<=4;i++)stripe(u*kw*.5,edge-i*.175*kd*s,u*(kw*.5+.213),edge-i*.175*kd*s,line,.065)
       const pole=s*(d*.5-.157),base=at(0,pole)+.04,board=basket+.375*s
       cylinder(0,base+1.576,pole,.088,3.238,rail)
       rod(0,base+2.745,pole,0,base+3.51,board,.074,rail)
       box(0,base+3.478,board,1.807,1.069,.076,steel)
       box(0,base+3.478,board-.046*s,1.735,.996,.024,0xe5e4dc)
       if(fine){
          cylinder(0,base+.578,pole,.113,1.164,navy)
          for(let u of [-1,1]){
            rod(0,base+3.18,pole,u*.596,base+3.733,board,.039,rail)
            box(u*.306,base+3.311,board-.07*s,.039,.451,.028,orange)
            box(0,base+3.311+u*.22,board-.07*s,.643,.04,.028,orange)
          }
          box(0,base+3.067,basket+s*.221,.179,.079,.301,orange)
          m.makeRotationX(PI/2).scale(sc.setScalar(.233)).setPosition(0,base+3.05,basket)
          shape(geom.rim,orange)
          for(let i=0;i<9;i++){
             const a=i*TAU/9
             rod(.211*sin(a),base+3.042,basket+.211*cos(a),.134*sin(a+.38),base+2.662,basket+.134*cos(a+.38),.0073,white,4)
          }
       }else box(0,base+3.05,basket,.467,.036,.433,orange)
     }
   }
   function netCourt(w,d,tennis){
      const W=min(w*.955,tennis?10.97:9),D=min(d*.943,tennis?23.77:18)
      if(tennis){
         patch(0,0,w,d,0x417057)
         patch(0,0,W,D,seed%4===0?0x9b6047:0x436b8b,.006)
         for(let s of [-1,1])stripe(s*W*.375,-D*.5,s*W*.375,D*.5)
         for(let s of [-1,1])stripe(-W*.375,s*D*.269,W*.375,s*D*.269)
         stripe(0,-D*.269,0,D*.269)
      }else{
         for(let s of [-1,1])stripe(-W/2,s*D/6,W/2,s*D/6,0x225687)
         stripe(-W/2,0,W/2,0,navy)
      }
      frame(0,0,W,D,tennis?white:0x21497f)
      const x=w*.5-.078,h=tennis?1.074:2.419,base=tennis?.097:1.453,sag=tennis?.166:.057
      const f=at(0,0)
      for(let s of [-1,1]){
         const u=x*s,y=at(u,0)
         cylinder(u,y+h*.5,0,.062,h+.149,tennis?rail:navy)
         rod(0,f+h-sag,0,u,y+h,0,.024,white)
         clothRect(0,f+base-sag*.5,0,u,y+base,0,h-base-sag*.5,tennis?0x282b27:0xdee2dd,.564)
      }
      if(fine)box(0,f+(base+h-sag)*.5,0,.04,h-base,.029,white)
   }
   function handball(w,d){
      const edge=d*.5-.178,h=min(w*.729,4.928),y=at(0,edge)
      patch(0,0,w,d,0x69726d)
      box(0,y+h*.5,edge,w,h,.302,0xa49e91)
      box(0,y+h-.068,edge,w+.016,.151,.33,0x706c61)
      for(let u of [-1,1])box(u*(w*.5-.11),y+h*.494,edge-.161,.103,h*.962,.038,white)
      frame(0,-.153,w-.41,d-.82,0xe1e1d3)
      stripe(-w*.5+.156,-d*.123,w*.5-.156,-d*.123)
      stripe(-w*.5+.156,-d*.233,w*.5-.156,-d*.233)
      if(fine){
         for(let y0=.565;y0<h-.12;y0+=.611)box(0,y+y0,edge-.154,w-.18,.016,.008,0x716e64)
         for(let x=-w*.5+1.52;x<w*.5;x+=1.52)box(x,y+h*.5,edge-.154,.018,h-.15,.01,0x7b796e)
      }
   }
   function goal(z,s,w,h,d,hockey){
      const y=at(0,z),t=hockey?.052:.066,c=hockey?0xb74832:white
      for(let u of [-1,1]){
         const x=u*w/2
         cylinder(x,y+h/2,z,t,h+.05,c)
         rod(x,y+.087,z,x,y+.087,z+d*s,t*.69,c)
         rod(x,y+h,z,x,y+h*.74,z+d*s,t*.59,c)
         rod(x,y+.06,z+d*s,x,y+h*.74,z+d*s,t*.59,c)
         if(fine)clothRect(x,y+.05,z,x,y+.05,z+d*s,h*.72,white,1.18)
      }
      rod(-w/2,y+h,z,w/2,y+h,z,t,c)
      rod(-w/2,y+h*.74,z+s*d,w/2,y+h*.74,z+s*d,t*.72,c)
      clothRect(-w/2,y+.05,z+s*d,w/2,y+.05,z+s*d,h*.72,white,1.23)
   }
   function field(w,d,type){
      const ice=type==='hockey',football=type==='football'
      const W=min(w*.943,76),D=min(d*.925,113),H=D*.5
      const green=ice?0x799394:0x5e8847
      patch(0,0,W,D,green)
      if(!ice)for(let i=0;i<10;i+=2)patch(0,D*((i+.5)/10-.5),W,D*.1,0x638f4e,.004)
      frame(0,0,W,D,white,.133)
      stripe(-W*.5,0,W*.5,0,ice?red:white,.14)
      if(football){
        for(let j=-5;j<=5;j++){
           const z=j*.081*D
           stripe(-W/2,z,W/2,z,white,.13)
           if(fine&&j<5)for(let m=1;m<=4;m++)for(let s of [-1,1])stripe(s*W*.123,z+m*.0162*D,s*(W*.123+.82),z+m*.0162*D,white,.105)
        }
      }else arc(0,0,min(9.15,W*.144),0,TAU,ice?navy:white,.125)
      for(let s of [-1,1]){
         if(football){
           const h=at(0,s*H),W0=min(2.822,W*.23),c=0xe7bb43
           cylinder(0,h+1.55,s*H,.124,3.218,c)
           rod(-W0,h+3.15,s*H,W0,h+3.15,s*H,.085,c)
           for(let u of [-1,1])cylinder(u*W0,h+5.62,s*H,.072,5,c)
           continue
         }
         if(ice){
            stripe(-W/2,s*H*.31,W/2,s*H*.31,navy,.23)
            for(let u of [-1,1])arc(u*W*.231,s*H*.57,min(4.48,W*.187),0,TAU,red,.096)
         }else{
            const line=min(16.49,D*.17),bw=min(40.3,W*.64)
            frame(0,(H-line*.5)*s,bw,line,white,.127)
            frame(0,(H-line/6)*s,bw*.448,line/3,white,.128)
            arc(0,(H-line*.706)*s,line*.54,s===1?2.16:-1,s===1?4.12:1,white,.122)
            if(fine)plate(0,(H-line*.706)*s,.163,white,.015)
         }
         goal(s*H,s,ice?1.86:min(7.32,W*.225),ice?1.22:min(2.44,W*.087),min(1.82,(d-D)*.442),ice)
      }
   }

   function diamond(w,d,screen){
      const clay=0xb3825b,dirt=0xb78a64
      plate(0,d*.504,d*.115,dirt)
      plate(0,0,min(d*.092,1.62),clay)
      for(let x of [-1,1]){
        stripe(0,0,x*d*.45,d*.5,clay,d*.078,.006)
        stripe(x*d*.45,d*.5,0,d,clay,d*.078,.006)
        stripe(0,0,x*d*.45,d*.5,white,.104,.013)
        plate(x*d*.45,d*.5,d*.061,clay)
        patch(x*d*.45,d*.5,.436,.436,white,.017)
      }
      patch(0,d*.504,.686,.184,white,.014)
      patch(0,0,.474,.474,white,.017)
      patch(0,d,.493,.493,white,.017)
      if(fine){
         for(let s of [-1,1])frame(.791*s,0,.907,min(1.81,d*.09),white,.066)
         arc(0,d*.504,d*.09,0,TAU,white,.076,.011)
      }
      if(screen){
         const h=min(w,4.357)
         fence(-w*.636,-2.146,w*.636,-2.146,h)
         for(let s of [-1,1])fence(s*w*.636,-2.146,s*w,-1.429,h)
      }
   }
   function bench(x,z,w=1.97,offset=.012){
      if(seating&&detail===0&&group.parent){
        seating.trail(group,X+C*x+S*z,Z-S*x+C*z,C,S,w,offset,seed)
        return
      }
      // Standalone trail benches sit on park soil. Seats at play sites
      // sit on the rubber surface. Keep the seat level on uneven ground.
      const y=at(x,z)+offset
      const green=seed%3,leg=green?0x2e433e:0x393937
      const slats=green?[0x45634f,0x486955,0x3a5949,0x486050]:[0x80583c,0x875f42,0x876341,0x77523a]
      for(let u of [-1,1]){
         const a=x+u*w*.382
         if(fine){
            // Open cast standard with a swept arm, splayed feet and a
            // raked upright. Each anchor reaches the local ground.
            for(let s of [-1,1]){
               const dz=z+s*.184,foot=at(a,dz)+offset-.019
               box(a,foot+.033,dz,.103,.056,.119,leg)
               rod(a,foot+.044,dz,a,y+.419,z+s*.082,.037,leg,4)
            }
            box(a,y+.424,z,.07,.064,.48,leg)
            rod(a,y+.42,z-.197,a,y+.942,z-.329,.035,leg,4)
            rod(a,y+.436,z+.155,a,y+.622,z+.147,.029,leg,4)
            rod(a,y+.615,z+.148,a,y+.678,z+.079,.028,leg,4)
            box(a,y+.666,z-.093,.067,.042,.358,leg,.028)
         }else{
            const foot=min(at(a,z-.19),at(a,z+.19))+offset-.019
            box(a,(foot+y+.474)*.5,z,.073,y+.474-foot,.387,leg)
            rod(a,y+.411,z-.207,a,y+.942,z-.332,.035,leg,4)
         }
      }
      if(fine){
        for(let j=0;j<5;j++){
           const v=j-2
           box(x,y+.479+.004*v*v,z+v*.096,w,.056,.084,slats[(seed+j)%4],-.081*v)
        }
        for(let j=0;j<4;j++)box(x,y+.581+j*.092,z-.239-j*.023,w,.079,.051,slats[(seed+3*j)%4],-.239)
        // A single visible crown line and two pairs of carriage bolts.
        box(x,y+.89,z-.303,w-.002,.008,.054,green?0x6b8270:0xae875d)
        for(let u of [-1,1])for(let j of [0,3])box(x+u*w*.382,y+.581+j*.092,z-.213-j*.023,.019,.019,.011,steel,-.239)
      }else{
        box(x,y+.461,z,w,.079,.481,slats[2])
        box(x,y+.746,z-.273,w,.387,.053,slats[2],-.23)
      }
   }
   function courtMarker(x,z){
      // A worn green regulations plaque mounted on the backstop.
      const h=at(x,z)+1.709
      box(x,h,z,.568,.761,.046,0x185342)
      for(let u of [-1,1]){
         const dz=z+u*.025
         box(x,h+.144,dz,.51,.024,.007,white)
         for(let j=0;j<6;j++)box(x-.052*(j%2),h+.061-j*.058,dz,.438-.104*(j%2),.019,.008,white)
         box(x-.159,h+.253,dz,.126,.131,.011,white)
         box(x+.083,h+.277,dz,.233,.031,.012,white)
         box(x+.083,h+.219,dz,.233,.029,.012,white)
      }
   }
   function playground(w,d,flag){
      const paint=[0xcb5a34,0x157797,0x357e63,0xd09933]
      const accent=paint[seed%4],railColor=paint[(seed+1)%4],sun=0xebb43a,post=0x405257
      const wide=w>7.2,slideX=wide?-w*.218:0
      const climbing=wide&&seed%3===1
      patch(0,0,w,d,seed%2?0x48585a:0x506767)
      plate(slideX,-d*.192,min(w*.215,d*.187),seed%3?0x457c84:0x865448)
      if(wide)plate(w*.214,d*.164,1.36,0x6e826b)
      const towers=wide&&!climbing?2:1,deck=wide?1.466:1.176
      for(let i=0;i<towers;i++){
        const x=i?w*.197:slideX,z=-d*.193,y=at(x,z)
        for(let s of [-1,1])for(let u of [-1,1])cylinder(x+s*.713,y+1.38,z+u*.713,.069,2.767,post)
        box(x,y+deck,z,1.508,.163,1.508,accent)
        if(!climbing){
           m.makeScale(2.024,.801,2.024).setPosition(x,y+3.08,z)
           shape(geom.cap,i?accent:railColor)
        }
        box(x,y+2.697,z,2.024,.103,2.024,post)
        for(let u of [-1,1])rod(x+.66*u,y+deck+.072,z-.686,x+.66*u,y+.111,z-1.581,.053,sun)
        if(fine){
           for(let j=0;j<5;j++)rod(x-.66,y+deck*j/5+.174,z-1.562+j*.164,x+.66,y+deck*j/5+.174,z-1.562+j*.164,.033,sun)
           const a=x+(i===1?.716:-.716)
           box(a,y+deck+.966,z,.078,.078,1.464,railColor)
           for(let j=-2;j<=2;j++)box(a,y+deck+.509,z+j*.239,.055,.94,.055,accent)
        }
        if(i===0){
           const end=min(d*.607,4.002),L=hypot(deck-.09,end-.7),angle=Math.atan2(deck-.09,end-.7)
           box(x,y+deck*.5+.062,z+(end+.7)*.5,.925,.102,L,sun,angle)
           for(let s of [-1,1])rod(x+.461*s,y+deck+.172,z+.639,x+.461*s,y+.239,z+end,.087,accent)
           box(x,y+.12,z+end+.246,.907,.128,.611,sun)
        }
      }
      if(climbing){
        const x=w*.181,z=-d*.149,y=at(x,z)
        for(let u of [-1,1]){
           for(let s of [-1,1])rod(x+s*1.19,y,z+u*1.457,x+s*1.19,y+2.576,z,.065,post)
           box(x,y+1.293,z+u*.728,2.321,.13,2.933,u>0?railColor:accent,u*1.056)
           if(fine)for(let i=0;i<6;i++)for(let j=0;j<3;j++){
              const h=.227+i*.387
              box(x-.756+j*.72+(i%2)*.114,y+h,z+u*(1.555-h*.566),.135,.118,.135,paint[(i*3+j)%4])
           }
        }
        const v=d*.157
        for(let s of [-1,1])for(let u of [-1,1])cylinder(x+u*.761,at(x,v)+1.17,v+s*1.433,.063,2.42,post)
        for(let u of [-1,1])box(x+u*.76,at(x,v)+2.376,v,.094,.089,3,accent)
        for(let i=0;i<=7;i++)rod(x-.76,at(x,v)+2.37,v+i*.402-1.4,x+.76,at(x,v)+2.37,v+i*.402-1.4,.034,sun)
      }else if(wide){
        const z=-d*.193,y=at(0,z)
        box(0,y+deck,z,w*.281,.116,.928,post)
        for(let s of [-1,1]){
           box(0,y+deck+.771,z+s*.447,w*.265,.087,.064,sun)
           if(fine)for(let j=-3;j<=3;j++)rod(j*.29,y+deck,z+s*.447,j*.29,y+deck+.778,z+s*.447,.022,post)
        }
        const x=w*.19,bz=d*.178,h=at(x,bz)
        for(let s of [-1,1])for(let u of [-1,1])rod(x+s*1.37,h,bz+u*1.052,x+s*1.37,h+2.401,bz,.059,accent)
        rod(x-1.449,h+2.374,bz,x+1.449,h+2.374,bz,.073,railColor)
        for(let s of [-1,1]){
           box(x+s*.627,h+.479,bz,.459,.043,.28,black)
           for(let u of [-1,1])rod(x+.627*s+.209*u,h+.479,bz,x+.627*s+.279*u,h+2.39,bz,.012,steel)
        }
      }
      if(wide){
         bench(-1.491,d*.437)
         if(flag)bench(1.583,d*.437)
      }
   }
   function pool(w,d){
      patch(0,0,w,d,0x58a8ad)
      frame(0,0,w,d,0xd2c8ac,.29)
      const N=max(1,floor(w/2.453))
      for(let j=0;j<N;j++){
         const u=(j+.5)/N*w-w/2
         stripe(u,-d*.357,u,d*.357,0x306d81,.143)
         if(j&&fine){
            for(let m=0;m<18;m++)stripe(u-w/N*.5,-d*.486+m*d*.054,u-w/N*.5,-d*.486+(m+1)*d*.054,m%2?white:0xc54a34,.079,.023)
         }
      }
   }
   // West 4th and Sixth. Match the physical planes of the playable basket
   // even in the coarser streaming tier. The north net belongs to the ball.
   function cage(){
     const level=(x,z)=>at(x,z)+ground,top=level(0,-7.2)+3.05,ink=rgb(0xffffff)
     const pipe=0x343c39,frame=0x222c2c,rag=0x56605b,patina=0x676a64
     const hoop=0xd95324,enamel=0xa74023,lacquer=0x434b49,wire=0x3c4744
     const N=fine?6:4
     paint=buf()
     // Pipe ends meet their sockets. Skip hidden cap fans, including
     // those of the 72 short cords at the south basket.
     function tube(n){return geom['tube'+n]??=new T.CylinderGeometry(1,1,1,n,1,true)}
     function rod(x,y,z,a,h,d,r,c,n){
       vec.set(a-x,h-y,d-z)
       const len=vec.length()
       q.setFromUnitVectors(Y,vec.normalize())
       m.compose(vec.set((x+a)*.5,(y+h)*.5,(z+d)*.5),q,sc.set(r,len,r))
       shape(tube(n),c)
     }
     // Mip-safe crops from sources/west4.cjs. A single indexed floor and
     // a few printed planes, all in the existing opaque RGB map program.
     function sign(x,y,z,w,h,ux,uz,s,t,sw,sh){
       const l=(s+.5)/896,r=(s+sw-.5)/896,b=1-(t+sh-.5)/1792,v=1-(t+.5)/1792
       const a=point(paint,x-ux*w/2,y-h/2,z-uz*w/2,ink,l,b)
       point(paint,x+ux*w/2,y-h/2,z+uz*w/2,ink,r,b)
       point(paint,x+ux*w/2,y+h/2,z+uz*w/2,ink,r,v)
       point(paint,x-ux*w/2,y+h/2,z-uz*w/2,ink,l,v)
       paint.indices.push(a,a+1,a+2,a,a+2,a+3)
     }
     const nx=10,nz=18
     for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
       const x=W*(2*i/nx-1),z=D*(2*j/nz-1)
       const a=point(paint,x,level(x,z),z,ink,(.5+i*895/nx)/896,1-(.5+j*1535/nz)/1792)
       if(i&&j)paint.indices.push(a-nz-2,a-nz-1,a-1,a-1,a-nz-1,a)
     }
     // Six-metre continuous black vinyl mesh. The gate stops at the
     // lintel. Its folded leaf and latch are on the street side only.
     function panel(x,z,a,d,gate=false){
       const y=level(x,z),v=level(a,d),u=gate?2.48:.06
       clothRect(x,y+u,z,a,v+u,d,H-u-.02,wire,.61)
       rod(x,y+H,z,a,v+H,d,.033,pipe,4)
       rod(x,y+3.04,z,a,v+3.04,d,.0235,pipe,4)
       rod(x,y+u,z,a,v+u,d,gate?.04:.023,gate?rag:pipe,4)
     }
     function post(x,z){
       const y=level(x,z)
       m.makeScale(.052,H,.052).setPosition(x,y+H/2,z)
       shape(tube(N),pipe)
       if(fine){
         m.makeTranslation(x,y+.042,z)
         shape(geom.westFoot??=new T.CylinderGeometry(.052,.078,.084,6,1,true),patina)
         cylinder(x,y+H+.007,z,.062,.043,rag,6)
         m.makeScale(.059,.042,.059).setPosition(x,y+3.04,z)
         shape(tube(6),rag)
       }
     }
     const west=[-D,-7.07125,-4.5475,-2.02375,G0,G1,4.865,7.23,D]
     for(const s of [-1,1]){
       let z=-D
       for(let n=1;n<=8;n++){
         const v=s<0?west[n]:-D+2*D*n/8
         panel(s*W,z,s*W,v,s<0&&n===5)
         if(n<8)post(s*W,v)
         z=v
       }
       for(let n=-2;n<=2;n++){
         post(W*n/2,s*D)
         if(n<2)panel(W*n/2,s*D,W*(n+1)/2,s*D)
       }
     }
     const gx=-W-.089,gz=G1+.04,gy=level(-W,gz)
     clothRect(gx,gy+.104,gz,gx,gy+.104,gz+1.855,2.225,wire,.607)
     for(const inset of [0,1.855])cylinder(gx,gy+1.216,gz+inset,.03,2.24,rag,N)
     for(const y of [.095,2.333])rod(gx,gy+y,gz,gx,gy+y,gz+1.855,.029,rag,N)
     if(fine){
       rod(gx,gy+.105,gz,gx,gy+2.32,gz+1.855,.014,patina,4)
       for(const y of [.36,2.05])box(-W-.047,gy+y,G1+.02,.18,.065,.091,lacquer)
       const foot=level(-W,G0),latch=foot+1.089
       box(-W,latch,G0,.135,.18,.105,rag)
       for(const y of [-.067,.067])box(-W-.082,latch+y,G0,.038,.032,.084,patina)
       rod(-W-.095,latch-.067,G0,-W-.095,latch+.067,G0,.011,patina,6)
       // A vertical tension bar draws the last column of diamonds up to
       // the latch post. Fold the ends of the ties back over the steel.
       const bar=G0-.089
       rod(-W-.009,foot+.066,bar,-W-.009,foot+2.442,bar,.0075,rag,4)
       for(const h of [.245,.712,1.307,1.785,2.231]){
         const y=foot+h
         rod(-W-.046,y,G0-.018,-W-.012,y+.007,bar-.005,.0045,patina,4)
         rod(-W-.012,y+.007,bar-.005,-W-.018,y-.012,bar+.015,.004,steel,4)
       }
       // Lightly abraded keeper bands. A torn sticker sits within the
       // west-facing flat of the six-sided post, away from the latch.
       for(const h of [.711,1.787])rod(-W,foot+h-.013,G0,-W,foot+h+.013,G0,.056,rag,6)
       sign(-W-.048,foot+1.536,G0,.046,.078,0,1,846,1709,46,78)
     }
     const g=level(-W,-.81)+3.04
     box(-W-.065,g,-.81,.041,.536,2.285,frame)
     sign(-W-.093,g,-.81,2.27,.516,0,1,520,1540,372,82)
     box(-W-.067,g-1.34,.074,.042,.738,.546,pipe)
     // The notice uses four contiguous sections with printed UV gutters.
     // Preserve the existing plaque footprint and single print draw.
     for(let i=0;i<4;i++)
       sign(-W-.096,g-1.34+.178*(1.5-i),.074,.526,.178,0,1,147.5+174*i,1716.5,169,58)
     if(fine)for(const dy of [-.325,.325])
       box(-W-.016,g-1.34+dy,.106,.062,.026,.612,rag)
     // Tournament banner on the opposite high rail. Opaque back and
     // narrow standoff leave the live handball courts visible below.
     const by=level(W,1.197)+4.705
     box(W-.053,by,1.197,.023,1.072,5.95,0x344658)
     sign(W-.072,by,1.197,5.93,1.05,0,1,520,1628,372,67)
     // Black unlit scoreboard on the north fence, with room between the
     // print plane and bezel for the challenge's transient illuminated digits.
     const sy=top+2.39
     box(0,sy,-9.494,3.64,1.14,.163,0x202627)
     sign(0,sy,-9.403,3.64,1.14,1,0,4,1540,510,160)
     for(const s of [-1,1]){
       box(s*1.81,sy,-9.408,.029,1.151,.048,frame)
       box(0,sy+s*.568,-9.409,3.59,.026,.048,lacquer)
       box(s*1.56,sy,-9.622,.078,1.263,.058,rag)
       if(fine){
         rod(s*1.561,sy-.518,-9.606,s*2.68,sy-.518,-9.606,.016,pipe,4)
         rod(s*1.561,sy+.518,-9.606,s*2.68,sy+.518,-9.606,.016,pipe,4)
       }
     }
     for(const s of [-1,1]){
       const f=level(0,s*9.2),r=s<0?top:level(0,7.2)+3.05,z=s*9.2
       cylinder(0,f+.889,z,.116,1.778,frame,12)
       cylinder(0,(f+1.778+r+.35)/2,z,.089,r+.35-f-1.778,lacquer,8)
       cylinder(0,f+.026,z,.177,.052,patina,12)
       cylinder(0,f+1.766,z,.122,.046,pipe,8)
       rod(0,r+.342,z,0,r+.342,s*7.655,.074,lacquer,8)
       rod(0,r-.59,z,0,r+.285,s*7.765,.052,lacquer,6)
       for(const side of [-1,1]){
         rod(0,r+.342,s*8.715,.658*side,r+.38,s*7.662,.026,pipe,4)
         box(side*.657,r+.36,s*7.675,.056,.776,.04,rag)
         if(fine)box(side*.657,r+.36,s*7.712,.019,.685,.04,pipe)
       }
       box(0,r+.375,s*7.6205,1.8,1.05,.069,0xa6ada9)
       sign(0,r+.375,s*7.58,1.8,1.05,-s,0,4,1707,136,80)
       box(0,r+.334,s*7.694,.149,.42,.077,lacquer)
       box(0,r-.0385,s*7.561,.202,.087,.038,enamel)
       box(0,r-.008,s*7.482,.179,.025,.128,hoop)
       for(const side of [-1,1]){
         rod(side*.071,r-.067,s*7.55,side*.157,r-.004,s*7.374,.011,enamel,4)
         if(fine)for(const y of [-.059,-.012])
           box(side*.078,r+y,s*7.539,.015,.015,.014,steel)
       }
       m.makeRotationX(PI/2).setPosition(0,r,s*7.2)
       shape(geom.westRim??=new T.TorusGeometry(.235,.010,6,32),hoop)
       if(s<0)continue
       // White nylon replaceable south net. Pairs of interlocked diagonal
       // knots contract from a 46 cm opening into a narrow basket.
       const cords=[.231,.167,.14,.133],drop=[.008,.144,.261,.42]
       for(let i=0;i<12;i++)for(let j=0;j<3;j++){
         const a=(i+.5*j)*TAU/12,x=cords[j]*cos(a),v=7.2+cords[j]*sin(a)
         for(const side of [-1,1]){
           const d=a+side*TAU/24
           rod(x,r-drop[j],v,cords[j+1]*cos(d),r-drop[j+1],7.2+cords[j+1]*sin(d),.004,
             side>0?white:0xd5d5cc,4)
         }
       }
     }
   }
   for(let r of records){
      const [x,z,kind,a,w,d,flags]=r
      // The paired sand and paved courts at Sheep Meadow have their
      // own draped surface, net meshes and end screens.
      if(kind==='volleyball'&&k.world?.parkland?.ownsVolleyball?.(x,z))continue
      X=x;Z=z;C=cos(a);S=sin(a)
      seed=(Math.imul(Math.round(x*11),1942971)^Math.imul(Math.round(z*9),1394749))>>>0
      if(kind==='basketball'&&X===courtX&&Z===courtZ){cage();continue}
      switch(kind){
         case 'bench':bench(0,0,w,-.173);break
         case 'play':
           if(window.Landmarks?.tompkinsSquare?.coversPlay?.(x,z)||window.Landmarks?.catbird?.coversPlay?.(x,z)||
              window.Landmarks?.heckscher?.coversPlay?.(x,z)||
              k.world?.parkland&&window.Landmarks?.greatLawn?.pinetumSite?.coversPlay?.(x,z))break
           // Washington's southwest hills have their own mound and rope
           // play equipment. The separate northeast playground stays.
           if(!(x> -332&&x< -298&&z> -916&&z< -889&&window.Landmarks?.washington))playground(w,d,flags)
           break
         case 'base':
           if(!window.Landmarks?.greatLawn?.covers(x,z))diamond(w,d,flags)
           break
         case 'pool':
           if(!window.Landmarks?.catbird?.coversSpray?.(x,z))pool(w,d)
           break
         case 'basketball':case 'basketballHalf':basketball(w,d,kind==='basketballHalf');break
         case 'tennis':case 'volleyball':netCourt(w,d,kind==='tennis');break
         case 'handball':handball(w,d);break
         case 'hockey':case 'football':case 'soccer':field(w,d,kind);break
      }
      if(flags&&['basketball','basketballHalf','tennis','volleyball'].includes(kind)){
         for(let s of [-1,1])if(flags&(s===1?2:1)){
           let v=s*(d*.5-.087)
           fence(-w*.473,v,w*.473,v,2.933)
           if(fine&&s===1)courtMarker(w*.31,v)
         }
      }
   }
   group.userData.amenities=[flush(b,solid,group),flush(netting,chain,group)].filter(Boolean)
   if(paint){
     const face=flush(paint,printedMaterial(),group)
     face.name='Recreation · West Fourth'
     group.userData.amenities.push(face)
   }
 }
 function dispose(group){
    if(!group){
       for(const g of Object.values(geom))g.dispose()
       if(print){print.map.dispose();print.dispose();print=null}
       solid.dispose();chain.dispose();grain.dispose();clothMap.dispose();swatches.clear();return
    }
    seating?.release(group,'a')
    for(const o of group.userData.amenities||[]){o.removeFromParent();o.geometry.dispose()}
    delete group.userData.amenities
 }
 return {tile,dispose,update(){},collide,blocked,boxes,reserves}
}

