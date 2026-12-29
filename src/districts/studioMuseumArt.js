'use strict'
// An authored study exhibition, separate from the museum's own curation.
// The atlas records and reproduction credit are in research/studioMuseum.md.
;(()=>{
const works=[
 ["Portrait","William H. Johnson","ca. 1944-1945",482,639],
 ["Jitterbugs (II)","William H. Johnson","ca. 1941",404,640],
 ["Moon over Harlem","William H. Johnson","ca. 1943-1944",640,508],
 ["Going Out","William H. Johnson","ca. 1939-1942",482,640],
 ["Li'L Sis","William H. Johnson","1944",518,640],
 ["Landscape","Edward Mitchell Bannister","1899",640,450],
 ["Street Life, Harlem","William H. Johnson","ca. 1939-1940",532,640],
 ["Untitled (landscape, fields with rocks and trees)","Edward Mitchell Bannister","1893",640,382],
 ["Street Life, Harlem","William H. Johnson","ca. 1939-1940",489,640],
 ["Underground Railroad","William H. Johnson","ca. 1945",640,581],
 ["Boy's Sunday Trip","William H. Johnson","ca. 1939-1942",640,508],
 ["Portrait of a Lady","Laura Wheeler Waring","1947",534,640],
 ["Anna Washington Derry","Laura Wheeler Waring","1927",515,640],
 ["The Janitor Who Paints","Palmer Hayden","ca. 1937",542,640],
 ["Self-Portrait","Malvin Gray Johnson","1934",506,640],
 ["Brothers","Malvin Gray Johnson","1934",510,640],
 ["Portrait of the Artist's Wife","Henry Ossawa Tanner","1897?",532,640],
 ["Scene of Algiers","Henry Ossawa Tanner","n.d.",640,470],
 ["Mary","Henry Ossawa Tanner","ca. 1914",482,640],
 ["The Savior","Henry Ossawa Tanner","ca. 1900-1905",476,640],
 ["Flight into Egypt","Henry Ossawa Tanner","ca. 1916-1922",640,636],
 ["Untitled","Henry Ossawa Tanner","n.d.",640,460],
 ["Lions in the Desert","Henry Ossawa Tanner","ca. 1897-1900",640,345],
 ["Palace of Justice, Tangier","Henry Ossawa Tanner","ca. 1912-1913",640,513],
 ["Street Scene, Tangier (Man Leading Calf)","Henry Ossawa Tanner","ca. 1910",640,483],
 ["Head of a Woman in Jerusalem","Henry Ossawa Tanner","n.d.",476,640],
 ["Street in Tangier","Henry Ossawa Tanner","ca. 1910",492,640],
 ["The Fisherman's Return","Henry Ossawa Tanner","n.d.",484,640],
 ["Christ Walking on the Waters","Henry Ossawa Tanner","c. 1910",1165,893],
 ["Vale of Kashmir","Robert S. Duncanson","1867",900,492],
 ["View of Lake Pepin, Minnesota","Robert S. Duncanson","1862",1263,691],
 ["Gamin","Augusta Savage","c. 1929",641,900]
]
const order=[[],[2,6,1,3,4,8,0,10,9],[11,12,13,14,15,31,16],[17,18,19,20,21,22,23,24,25,26,27,28],
 [5,7,29,30],[],[]]
const {PI,min,max,cos,sin}=Math,H=PI*.5
const paper=0xf5f1e8,ink=0x292727,white=0xfffdfa,black=0x181919,plaster=6,metal=4
const plans=[
 [-10.857,38.227,H],[10.857,38.229,-H],[-4.826,45.197,PI],[4.826,45.198,PI],
 [-4.827,45.659,0],[4.827,45.659,0],[-10.857,51.182,H],[10.858,51.196,-H],
 [0,55.262,PI],[-10.857,58.267,H],[10.856,58.267,-H],[0,55.717,0]
]
function prepare(k,i){
 const T=k.T,a=k.shared.studioMuseum
 if(!a.exhibition){
   const map=k.tex(4,4,(c,w,h)=>{c.fillStyle='#81705e';c.fillRect(0,0,w,h)})
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=4
   a.exhibition=map
   if(typeof Image!=='undefined'){
     const image=new Image()
     image.decoding='async'
     image.onload=()=>{map.image=image;map.needsUpdate=true}
     image.src='./data/studio-collection.webp'
   }
   a.card=k.tex(1024,1024,c=>{
     c.textAlign='left';c.textBaseline='middle'
     c.fillStyle='#fffdf6';c.fillRect(0,0,1024,1024)
     works.forEach(([title,author,date],j)=>{
       const x=(j%2)*512+14,y=(j>>1)*64
       c.fillStyle='#0e0d0c';c.font='bold 24px Arial'
       c.fillText(author,x,y+18,370)
       c.font='20px Arial';c.fillText(date,x+380,y+18,105)
       c.font='italic 24px Georgia';c.fillText(title,x,y+45,482)
     })
   })
   a.card.colorSpace=T.SRGBColorSpace
 }
 const key='art'+i
 if(!a[key]){
   const material=map=>{
      const m=new T.MeshBasicMaterial({map,color:0xfcf8f5})
      m.name='Studio study · '+i;m.userData.smh=i+1
      m.userData.noShadow=true
      return m
   }
   a[key]=[material(a.exhibition),material(a.card)]
 }
 const m=new T.Matrix4(),p=new T.PlaneGeometry()
 return (card,j,x,y,z,w,h)=>{
   const cols=card?2:8,dx=card?512:256,dy=card?64:316
   const u=(j%cols)*dx,v=Math.floor(j/cols)*dy,t=card?1.5:5
   for(let n=0;n<4;n++){
     p.attributes.uv.setXY(n,(u+t+(n%2)*(dx-2*t))/dx/cols,1-(v+t+(n>>1)*(dy-2*t))/dy/(card?16:4))
   }
   k.add(p,a[key][+card],m.makeScale(w,h,1).setPosition(x,y,z))
 }
}
function display(g,i,y){
 const {group,X,k}=g
 const list=order[i]
 if(!list?.length)return
 const plane=prepare(k,i)
 list.forEach((j,n)=>{
   let [x,z,a]=plans[n]
   if(i===4)z=n<2?38.246:43.517
   const [title,author,date,W,H]=works[j]
   const matte=j===31||j===28||j===8||j===3
   const tall=i===4?2.603:n<2?2.433:1.916+.179*sin(n*3.368)
   const w=min((i===4?n<2?4.392:3.612:3.416),tall*W/H),h=w*H/W
   const height=max(1.712,h*.5+.738)
   group(x,y,z,a,()=>{
     // Shadow rebate, deep edge, paper window and separate label.
     let m=matte?.283:.084
     X(.012,height-.027,.026,w+m+.16,h+m+.172,.039,0xa9a298,plaster)
     X(0,height,.077,w+m+.066,h+m+.076,.11,j%3===1?0x50341d:ink,metal)
     X(0,height,.133,w+m,h+m,.032,paper,plaster)
     plane(false,j,0,height,.166,w,h)
     X(w*.5+.598,1.291,.053,.677,.126,.058,0xc2bdb2,plaster)
     plane(true,j,w*.5+.598,1.291,.097,.652,.089)
   })
 })
}
window.StudioExhibit={works,order,display}
})()
