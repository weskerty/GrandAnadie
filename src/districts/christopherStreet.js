// West Village side streets. Survey edges, party walls and basement volumes
// stay in the common city frame. See research/christopherStreet.md.
;(()=>{
'use strict'
const L=window.Landmarks||={},geo=CityGeo
const {cos,sin,atan2,max,min,abs,round,floor,ceil,hypot,PI}=Math
const S=[-1,1],half=PI/2,iron=0x272728,black=0x18191a,gold=0xb99049,ivory=0xe8e0cf
const ids=window.CityRowIds?.christopherStreet||[],byId=window.CityRows
// Main edge, clear setback in 15 cm units, garden depth and tenant flag.
// The data order is deterministic and matches sources/christopherStreet-ids.json.
const sequence='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+/'
const study='3tb01q801p901na02ja0eb213b300k00Pf010Hh1axi01xi09wj00o510n510l410l410n600m500q900o710q910n711i403a903sf02se02se02te04te07te02ue02ue06vf02wg01lb0bHk03D903D903C911C904C902E011g010g000e000e00cd00be413f615g703h805b318c400F200F310r200o000p100r402q300u711oc1bh515qc02o902pb02oa02tg00e000q504Hh13G309H303G310p100b000900fb00db003C802Ca10B000C110D010D010C000C000B010B000A000A000z000m0000000h003p003o003m00nl003j003i003h003g001g000e000e000g000h008HH03H513C502wj02Cs04Ht01Ht01Ht03Ht01Ht01Ht01Ht01Hr01Hp01Hn02Hm04Hm01Hm07n403n50ho604Hm00Gb00e000a000b003n502l502HH02HG07Bi0aBi0hDl02Dl03Dl02p902HH01b006tb05tb06t902s800x803H003H003H003H003H0004405g101g102f103f101e010e000e000e000e000e000e000e000d000d001d002Cd02Db02Eb07Fc12Gc02Fe01oa11y000d000c000a010c000f003j017m603k303k303k211k110l012rd02rd0asd02se0asf0ase0ase00e000f000f000f000f000g202Gd01Dj00Hq13l311m415k213o806o801Ek02Ck00HH02HH00md00lb00i800i700h600h500g400g302qa00rb02rd02re02rf03Ap02Bp02Bq02Br02Cs02Ds0cpe00f003q110r202r211s411s501t601t701t802u810e014Hd02Hd02Hd12Hd12Hd12Hd05Hc14Hc12Hb02Hb02Ha02Ha1dHf1iHh1gGh11p114Hc17u912u701u603u612u613j011j210l100l100l100l200l300l300l400l500l50bm312m311l41dqb02rb0bo90aoa10n611q911p712n502m310h000f000f000e000e011l21gvi0jvj02vi1aui0auh02tc0ayf0ayg12xg02xg02sa02sa03Hp12oa00D010t013j010n003B012pc00xh12uc12vd11rc02wh0frb16ra14ra11ra04ra12ra14HH05l215m30cn407n50bo503o503o503o503o507p608p608p600p307Cb0eHq01yd01ze01zf12e000d000d000c000c000l212Hf13p001p100l500k510k401i412j802k803k900yj00q006s302B211x001y603x100w001y701s000k003n000Dn10s000o003Cg0ao003HH03o003o004D709E716F702F701z003h114GG00j00di008HH02De06Ef03y601y601y701z703A910Ba01Cc13Ea11Ea11B711z710z711y711x603n003n003n003n005n003n000n103Hn03Ho03Cm03Cm03Cm03Bl0kqa07HH03HH02ma02rb02Hy02tb12ua12ua08u812bb03HH03HH01cc03HH00ss03kk01HH01HH01HH01v303C405D401HD05HD01HC09HC02HB02HA05HA02HB01HB01HB02HB01HC01HC01F010q603Fm03Fl13Fl05El05Ck03Ck03Bk11Bk00Bk03Eo05Eo00n803Go05Gh03Fg0aFf03Ff09Fe05Ee1eB611Hn0cxx01Ho01Hp01Hp01Hp04yh04xh03wf00vd04vc05HH02E000F003H703H505H407Ee07H303H407H403H401Hm01Hm02Hm13HH09HH03Hq01Hq01Hr02Hr01Hs02Ht04Hy02Hu01D810o403m805m703n703o703o700o518ud17ud1bl010d010f000g000g000h010j015k000m000m100m20ctb02n60br602wb02ua04r801z713HH0bm903sc1atd06sd10Fh12De12ta01vd00m100ta00ta00o600wf00o700sc16s500x502H717vf04vg05HH01EE02ue03Hb00n000p100q300n003wc13yd03zc05zb04zb13x811z912Eo02Eo06y710n003t000q712G603i002k204l301l401m401l100l000l000l000l000l000l000l002l000l000l000l000l000l001s31ar013l003m003l003l001l005l003l002l009n013o003o001o014Ad06Ad02Be02Be02Be09Cf09Cf0eCg07HH02yf02yg02ye01yb01l410n409n007q410h003t503u401v3014403w701w801w802HH00g000g006za12s511s502s504s501s504s402s401s401r217k007k00bl011v903r000F014F013F013E011E013H013H003G003F010F005G003G003E010C017y016H314A402Hi0as704Ah01zh02zh01yh02yh01yh01yh01xh01xh02xh01Cn0aue02Bk01Bi03Bh12xc03wa06m002t801000dpp02h001g003p616j005nn0cD913Bb03Ab02za1atc02ub01H400kb08ss0gr003r002r800d010d000e000e003i003i003h003D312Db09Dc02Dd12De02Df11y901y901xa01xa01xb00Ce03i003j003j003j003j005k001k003s602r602q612r603s612s505t510i110h200i200k210r703Ac11Bb01Ba02HH00xf00g003c003e003f003g001h009qq01v610C410C510C510C500B013a003b003c009e009f00fh005q007q502q611r813r81dta07ta06Bi06Dk01Ej01v803v800g000t500u400v313Fd02Gf02Gi12Hj1cHj14Hk02Hk13v602v602v602u602u603t602t6000003m000Hc0lG803G81fG813G8000007H709H707H703H715H603H613G603G615G607G612xa12t716t706t502o401yb05EE01vc03ud02tb02s410s400t400t400t200t000t003m10kv802Ci04Cb00l000o10eHH00k000k000k002k102w802x707x700m003r017HH01HH02v608Gk02HH03HH03ss0hxa00g002i000k000l000m008we06HH0awc02wa02wa02wa02vc15HH00g000g000g000f000f000f009we01s006t001Hq00l000m000n000m000m002l002j003n000zz02Dg02Eg06Ff14Ed02Ed02Dd04Hd00d000d000d000d000d001e000f000e004Gl10n310o300o400p400p501p201r301m010i007f003f003f003f003g004g005AA01EE02yf02xf02xf00oo02wc02vb02va03u902u907f003He00A010B000j001j002h000j001j00jvv03He02Hg02Fb02Gb02Gc02He12u001x001x001x001u003z900l000j003ua00r912Hx00B303A300l000k001k002wc00Hw00HH03y002z600x000q201HH00u200t200t111t003xg03q303q403q403HH00p100n000m000l000b016h014j002ve04tc02tc00tc02tb01yg06l000p103i003k203k205m003m003n003n103o203o203o303j005El01Cj02Ck01Ck03DD09Ab11ud04u600w600u500q203h003h003h003i003i003i003i003s004sa07j001zd03Be03Be03Be02Ae02ze04zb03HH01y600n003h004zg03vc00vc01uc02uc01td01td01td03ud03sd0bHH030003H004HH04HH00d005u217HH02ra06Da12F714Bb02HC00G001Ho08nn00k003G00bp013tc02n103Hh02ff02HH00q402qb14h011q203l000y810j000HH02vk04Hd01e000l300l202Hd14Ha14yg00EE02rb01pa00k404j803F602F602xg03HH01Hp0111000001HH03vv03rf00tt04qe00tt02oe01HH02tb000002tb03hh02Fn01HH02En006602n602n603q9016602r900AA02ra02HH00g112HH00i202uu02pc01cc016602q902qa01s710ss02rd00uu07yi04wi00oo00HH000001HH05ze015500o000HH00q202HH01Ck01Dl03H000HH03i001g012D010e010i001a301qb13i007vc00D11aHH02Dl06xf05Dl00b000c002pb11ee01zj00l206k907zh05zf0an804t003o013C011D802m502m602w002Dd010001Ec02D911C810Hp03Hq03Hs15vc05vc05uc03l600o300o400uc00ub02wd02ve01k2000001i705v811BB00l009l009m0054400l000k001u704u703u703u803l006uu03HH02HH03HH01wa00d000h212h210i203r500j202r600C6139903d001HH03c001HH03g001s804p006p002u607HH02w8000000HH00p001o011k000g000f000i000HH03z602h102h102h102HH09Ee19Ed19Ed10c001HH0200000002yb00ss01te00m000p400p200s305x004td03Ae03HH00v500u500v5000005D902D900G112ug04pb13pb03l110e012pp00j00000000000s000o505w501Ho01Ho00HH08m700r802HH02He03vc02vc01vb00r013G003G003E012HH0284047400t402x90at000n000x108Da01k001l000q010nn01B710pp015500m210n301rr00i00322032200H802ii0322000000HH00d003wa01zh02Da02uu01HC01Hg00A000Hc00He00q003Hl00z303p003Hk03Hl03Ek01q002Cj01z800Hk02HF01HE02ra03Ba01Ba000005Ek03El01uu00m003HH02rd00z017HH02Eb02Eb13Db12Gd12Gd11k202Fe12rf03Aj01A801Bk10j000j000j001ee01HH01HH03HH00i0000000h000n400o003Fk02x602HA00g000x900x700x400Hk07j003Ei00tt00e001ww02HH000000e001CC00AA000001g007B605d002n902C812B701b000i000m103l003zh05H805g005k001l003HH07l001m30dHH03HH06o506HH01ee00HH04Hr0hp41av002HH0100026604Hz00o700D315zb00f203tc005002xa0ay602HH000003HH02o8000001De0000000001s411HH01EE00nn000004A804D900u201ww01n000n501m702CC00m602te00HH02FF02o001HH02He02Hf04t600H315C501D600D502D503D500B800HH01H303D501HC0nH502r003x013Hk01Hk06Hk01Hk000001Hk01Hk01t802o00rtt01Hg0'
const jazz='1010835',pub='1010163',beth='1012047',joes='1010082'
const at=(e,u,v)=>[e.x+u*e.c+v*e.s,e.z-u*e.s+v*e.c]
function uv(e,x,z){const a=x-e.x,b=z-e.z;return [a*e.c-b*e.s,a*e.s+b*e.c]}
function metres(p){
 const poly=[]
 for(let j=0;j<p.length;j+=2)poly.push([p[j]*.01,p[j+1]*.01])
 return poly
}
function frame(poly,i){
 const [x,z]=poly[i],[a,b]=poly[(i+1)%poly.length],w=hypot(a-x,b-z)
 return {x:(x+a)/2,z:(z+b)/2,w,c:(a-x)/w,s:(z-b)/w,ry:atan2(z-b,a-x)}
}
const groupings=new Map(),houses=new Map()
for(let i=0;i<ids.length;i++){
 // FDNY Marine 1 and the new field house belong to Gansevoort
 // Peninsula. Keep both indices in the compact survey so no following
 // frontage shifts, but give the two buildings a single geometry owner.
 if(+ids[i]===1086681||+ids[i]===1091665)continue
 // The ordinary Pier 40 tile carries a courtyard hole and the public
 // passage. Taking its outer ring as a solid here would close both.
 if(+ids[i]===1012249)continue
 const id=String(ids[i]),row=byId.get(id),[,H,t,v,Y,n,G,use,kind,A,p,streets,,style,mat]=row
 const poly=metres(p),[x,z,X,Z]=geo.bbox(poly)
 const col=j=>sequence.indexOf(study[i*4+j]),j=id===beth?11:col(0)
 const e=frame(poly,j)
 const court=/Grove Court|Patchin Place|Milligan Place/.test(A)
 const stLuke=/St Lukes/.test(A)
 const gay=/Gay Street/.test(A)
 const house=court||stLuke||gay||t===2||t===1&&Y<1916&&e.w<12.1&&use<4
 const home=house&&!col(3)&&streets[j]>=0&&col(1)>=9&&n>=2&&G>279&&e.w>=4.03&&e.w<13.5
 const federal=/Federal/.test(style)||Y>0&&Y<1837||gay
 const greek=/Greek/.test(style),italian=/Italianate/.test(style)||stLuke
 const timber=/Wood Frame/.test(mat)
 const q={id,row,A,Y,t,v,n,e,poly,box:[x,z,X,Z],court,stLuke,gay,house,home,federal,greek,italian,timber,
   yard:col(2)*.15,room:col(1)*.15,named:!!col(3),number:parseInt(A)||0,seed:+id%65536}
 houses.set(id,q)
 const key=id===beth?'bell':floor((x+X)/166)+'_'+floor((z+Z)/166)
 const list=groupings.get(key)||[]
 list.push(q);groupings.set(key,list)
}
// The coordinate pair at 163 West 10th is the actual storefront midpoint.
// Street-level opening in the building and, when viewed close up, the
// four-step areaway within the measured 1.95 m setback. The front rail
// and curb run inside this apron, away from the sidewalk path.
window.ChristopherOpening=world=>`{
 vec2 deltaC=(${world})+vec2(747.6300,1082.9600);
 if(abs(deltaC.x)<21. && abs(deltaC.y)<21.){
   vec2 localC=mat2(.72499943,.68874946,-.68874946,.72499943)*deltaC;
   if(abs(localC.x)<.866&&localC.y>-.102&&localC.y<1.458&&distance(cameraPosition.xz,vec2(-747.63,-1082.96))<59.)discard;
   if(abs(localC.x)<2.766&&localC.y<-.072&&localC.y>-21.413)discard;
 }
}`
const special=new Set([jazz,pub,beth,joes])
function venue(q,k){
 const {id,e}=q,club=id===jazz,gallery=id===beth,slice=id===joes
 const grade=k.height(e.x,e.z)
 const label=slice?"Joe's Pizza":club?'Mezzrow Jazz Club':gallery?'Westbeth Gallery':'Barrow Street Ale House'
 // Entrance and standing levels are independent in the listening room.
 const entry=grade+(slice?.012:gallery?.042:club?-.759:.198)
 const y=entry+(club?-2.352:gallery?.802:0)
 const w=slice?5.091:gallery?4.56:club?1.742:6.482
 const staff=gallery?[{x:-4.61,z:-29.32,ry:-half,role:'browse'},{x:5.7,z:-31.01,ry:PI,role:'browse'},
   {x:1.93,z:-37.93,ry:PI,role:'browse'},{x:13.326,z:-34.87,ry:half,role:'browse'}]:[]
 const p={id,x:e.x,z:e.z,ry:e.ry,c:e.c,s:e.s,label,name:label,title:label,seed:q.seed,
    kind:gallery?'gallery':'bar',num:club?163:gallery?55:15,street:club?'West 10th Street':gallery?'Bethune Street':'Barrow Street',
    y,base:grade,entryY:entry,w:gallery?8:club?5.53:6.48,depth:gallery?39.1:club?21.46:14.74,
    h:3.03,head:2.692,sign:q.seed,j:gallery?37:42,staff,walls:[],manual:true,landmark:true}
 // The public gallery door is across the court. Place the room there
 // so seated/detail and pedestrian ranges are measured from that door.
 if(gallery){
   p.bethune={x:e.x,z:e.z}
   const [x,z]=at(e,0,-25.882)
   p.x=x;p.z=z;p.w=28.95;p.depth=13.227
   for(const visitor of p.staff)visitor.z+=25.882
 }
 if(slice){
   const u=2.362,[x,z]=at(e,u,0)
   Object.assign(p,{x,z,u,left:.819,right:6.079,w:5.26,depth:7.13,kind:'pizza',num:7,street:'Carmine Street'})
 }
 ;(k.landmarkRetail??=[]).push(p)
 q.aperture={id,x:e.x,z:e.z,w,y:entry,offset:slice?3.515:0,head:slice?2.961:gallery?3.96:club?3.06:3.37,edgeX:e.x,edgeZ:e.z}
 return p
}
function outside(q,u,v){
 if(q.id===joes){
   const x=u+q.door.u
   if(v> -1.376)return abs(u)>.487
   return x<1.087||x>4.813||v< -4.197
 }
 if(q.id===beth){
   if(v>=-1.12)return abs(u)>.917
   if(v>=-15.59)return abs(u)>1.838
   if(v>=-25.87){
     if(u< -7.62||u>36.73||abs(u-11.47)<3.572&&abs(v+20.59)<1.764)return true
     for(let x of [5.279,15.619,25.959])if(abs(u-x)<1.79&&abs(abs(v+20.53)-3.46)<.479)return true
     for(let x of [-5.006,34.78])for(let z of [-23.695,-17.977])if((x-u)**2+(z-v)**2<.274)return true
     return false
   }
   if(v>=-26.24)return abs(u)>1.237
   if(v< -38.873||u< -5.48||u>14.423)return true
   if((abs(u-3.45)<.297||abs(u-9.04)<.297)&&abs(v+32.5)>1.32)return true
   if(abs(v+32.51)<.283&&u>9.74&&abs(u-11.74)>1.229)return true
   return abs(u+.49)<1.68&&abs(v+34.04)<.58
 }
 if(q.id===jazz){
   if(v> -5.41)return abs(u)>.745
   if(v< -18.25||abs(u)>2.531)return true
   if(v> -12.14&&v< -6.03&&(u< -1.06||u>1.42))return true
   return v< -12.21&&abs(u)>.743
 }
 if(v>-.4)return abs(u)>.76
 if(v< -14.13||abs(u)>2.965)return true
 if(v> -12.48&&v< -2.44&&u< -.511)return true
 return v< -1.547&&v> -13.347&&u>1.03
}
function level(q,u,v){
 const p=q.door
 if(q.id===joes){
   if(v>1.053||v< -7.212||u<.818||u>6.092||v>=0&&abs(u-p.u)>.713)return null
   return p.y
 }
 if(q.id===jazz){
   // The separate residential stoop starts at the outer edge of the
   // landing. Its center line is 2.38 m from the cellar opening.
   if(v>0&&v<1.938&&abs(u-2.381)<.73)return p.entryY+.784+.155*min(5,floor((1.938-v)/.271))
   if(v< -21.5||v>1.584||abs(u)>2.85||v>=0&&abs(u)>.872)return null
   if(v>0)return p.entryY+.196*(4-min(4,max(0,ceil((1.446-v)/.282))))
   return p.entryY-.196*min(12,max(0,ceil((-v-.444)/.303)))
 }
 if(v>.49)return null
 if(q.id===beth){
   if(v< -39.142||v> -15.64&&abs(u)>2.18||v< -25.82&&(u< -5.79||u>14.69)||u< -8.04||u>37.142)return null
   return p.entryY+.1604*min(5,max(0,ceil((-v-1.224)/.331)))
 }
 return abs(u)<3.21&&v> -14.55&&(v<0||abs(u)<.942)?p.y:null
}
function init(q,k){
 const {id,e}=q
 q.door=special.has(id)?venue(q,k):k.originalPortals?.byBin(id)
 if(q.door&&!special.has(id)){
  ;(k.retainPortals??=new Set()).add(id)
  q.aperture=q.door
 }
 if(!q.home||q.door)return
 const n=max(2,min(5,round(e.w/(q.court?1.76:2.21))))
 const d=e.w/n,run=min(q.room-1.15,max(.55,q.yard+.51),q.court?.945:3.38)
 const cap=q.stLuke?10:q.court?3:q.gay?4:q.federal?6:8
 const count=min(cap,1+floor(max(0,run-.559)/.26))
 const top=min(.55,run),length=top+.26*(count-1),width=min(1.53,d*.812)
 const x=(q.court?1:q.number%2===0?1:-1)*(e.w-d)/2
 const [U,V]=at(e,x,length+.064),floorY=k.height(U,V)+(q.yard>length+.052?-.19:0)
 const sill=k.height(e.x+e.s*.22,e.z+e.c*.22),head=q.row[6]*.01
 const maxSteps=max(1,floor((head-2.22-(floorY-sill))/.158))
 const steps=min(count,maxSteps)
 const reach=top+.26*(steps-1)
 const toe=steps===count?floorY:k.height(...at(e,x,reach+.064))+(q.yard>reach+.052?-.19:0)
 q.stair={x,width,n,d,count:steps,top,run:reach,start:toe+.133,high:toe+.133+.158*(steps-1)}
}
const none=new Set()
function phase(k,...jobs){
 if(k.phases)k.phases(...jobs)
 else for(const job of jobs)job()
}
for(const [key,rows] of groupings){
 const doors=[],steps=[],map=new Map(rows.map(q=>[q.id,q])),data={b:rows.map(q=>q.row)}
 let site,kit
 const defs=L['christopherStreet'+key]={
   bins:rows.map(q=>q.id),north:geo.theta/geo.radians,combine:true,absoluteY:true,
   phased:true,phaseMid:true,phaseFar:true,
   nearRange:111,midRange:354,h:max(...rows.map(q=>q.row[1]*.01)),ignoreBins:[],
   init(k,b){
     site=b;kit=k;doors.length=steps.length=this.ignoreBins.length=0
     for(const q of rows){
       init(q,k)
       if(q.door){doors.push(q);this.ignoreBins.push(q.id)}
       if(q.stair)steps.push(q)
     }
     if(!doors.length)delete this.block
     if(!steps.length&&!doors.some(q=>special.has(q.id)))delete this.walk
   },
   walk(X,Z){
     const x=site.x+X,z=site.z+Z
     for(const q of doors)if(special.has(q.id)){
       const [u,v]=uv(q.e,x,z),h=level(q,u,v)
       if(h!==null)return h
     }
     for(const q of steps){
       const a=q.stair,e=q.e,dx=x-e.x,dz=z-e.z
       if(abs(dx)>9||abs(dz)>9)continue
       const v=e.s*dx+e.c*dz
       if(v>.06&&v<=a.run&&abs(dx*e.c-dz*e.s-a.x)<a.width*.5-.012)return a.start+.158*min(a.count-1,floor((a.run-v)/.26))
     }
     return null
   },
   block(X,Z){
    const x=site.x+X,z=site.z+Z
    for(const q of doors){
      if(q.id===jazz&&abs(x-q.e.x)<6&&abs(z-q.e.z)<6){
       const [u,v]=uv(q.e,x,z)
       if(v>0&&v<1.791&&((abs(u)>.652&&abs(u)<1.13)||u< -1.047&&u> -2.798&&v<1.708))return true
       if(v>0&&v<1.89&&(abs(abs(u-2.381)-.739)<.137||v<.771&&abs(u-1.348)<.319))return true
      }
      const [a,b,c,d]=q.box
      if(x<a||z<b||x>c||z>d||!geo.contains(q.poly,x,z))continue
      const p=q.door,[u,v]=uv(p.bethune?q.e:p,x,z)
      if(special.has(q.id)){if(outside(q,u,v))return true}
      else if(!kit.portals?.valid({p,u,v}))return true
    }
    return false
   },
   build(k,b,lod=0){
     const local=Object.create(k),c={id:'West Village '+key,data,group:k.parent}
    local.portals=lod?null:{face(id,x,z,w,y,rise){
        const q=map.get(id),p=q?.aperture
        if(p&&abs(p.edgeX-x)<.02&&abs(p.edgeZ-z)<.02)return p
        if(q?.stair&&abs(q.e.x-x)<.02&&abs(q.e.z-z)<.02&&rise>=2.5){
          // Split off just the new parlour's masonry. It still receives
          // the survey brick shader but has no synthetic window behind
          // the door, steps or shutters.
          return {offset:0,y,w:w-.021,head:q.row[6]*.01,parlour:true}
        }
     }}
     CityGeometry.buildings(local,c,k.shared.cityAssets,none,[])
     if(lod===2)return
     if(!lod&&map.has(beth))cutCourt(k.parent,map.get(beth))
     const fronts=[]
     const styles=k.parent.children.find(m=>m.name==='Wall elevations '+c.id)?.geometry.attributes.style
     for(const r of c.near.values()){
       if(!lod)for(const {p,index,closed,off} of r.cutouts||[]){
         if(p.parlour){for(const i of closed)styles.setZ(i,0)}
         else index.array.fill(closed[0],off,off+6)
       }
       for(const f of r.l){
         const q=map.get(f.id)
         if(!q||f.upperOnly||f.w<1.65)continue
         const main=abs(q.e.x-f.x)<.018&&abs(q.e.z-f.z)<.018
         fronts.push({f,q,main})
       }
     }
     // The shared palettes need to be fully painted before any facade may
     // claim them. Each street or retained shop can then yield independently.
     if(!lod){
       if(fronts.some(({q,main})=>main&&(q.stair||special.has(q.id)||q.id===joes)))prepare(k)
       if(map.has(jazz)||map.has(pub))clubs(k)
       if(map.has(beth))bethunePalette(k)
       if(map.has(joes))carminePalette(k)
       window.CityShops?.prepare?.(k,fronts.filter(({q,main})=>q.id!==beth&&(!main||!special.has(q.id)&&!q.stair)).map(a=>a.f))
     }
     for(const {q,f,main} of fronts){
       if(!lod&&!main&&q.id===beth)continue
       phase(k,function facade(){
         k.group(0,f.base,0,0,()=>{
           if(!lod){
             if(main&&special.has(q.id)){}
             else if(main&&q.stair&&f.ground>=2.45)k.front(f,()=>parlour(k,q,f))
             else CityShops(k,f)
           }
           if(main||f.w>3.1)k.front(f,()=>dress(k,q,f,!!lod,main))
         })
       })
       if(!lod&&f.room&&!f.room.parlour&&!special.has(q.id))phase(k,function tenant(){k.portals.build(f)})
       if(!lod&&main&&special.has(q.id))phase(k,function venueShell(){k.group(f.x,q.door.entryY,f.z,f.ry,()=>{
           if(q.id===beth)gallery(k,q,f,fronts.filter(r=>r.q===q&&!r.main).map(r=>r.f))
           else if(q.id===joes)carmine(k,q,f)
           else if(q.id===jazz)mezzrow(k,q,f)
           else tavern(k,q,f)
       })})
     }
   }
 }
 if(key==='bell'){
   defs.maskTree=(x,z)=>abs(x+1399.91)<2.18&&abs(z+986.78)<2.16
 }
}

// A single shared image holds sash curtains, hand-painted door panels,
// a grille, nine original paintings and the enamel lettering for the venues.
function atlas(k){return k.shared.christopherArt||prepare(k,false)}
function prepare(k,stream=true){
 if(k.shared.christopherArt)return k.shared.christopherArt
 const T=k.T,r=k.rng(1281),g=new T.PlaneGeometry(1,1),pose=new T.Matrix4()
 const labels=['MEZZROW','JAZZ CLUB','WESTBETH','GALLERY','BARROW ST.','ALE HOUSE','LIVE   JAZZ','C O U R T','VILLAGE','P I A N O','JOE’S PIZZA','BARROW STREET ALE HOUSE','BETHUNE STREET','A R T I S T S','MEZZROW • NYC','GREENWICH VILLAGE']
 let c
 const map=k.tex(2048,1024,ctx=>{c=ctx})
 const jobs=[]
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
 for(let i=0;i<32;i++)jobs.push(function swatch(){
    if(k.shared.christopherArt)return
    c.save();c.translate(i%8*256,floor(i/8)*256);c.beginPath();c.rect(0,0,256,256);c.clip()
    if(i<8){
     const bg=['#464b48','#594437','#2c3836','#263334','#74372d','#334640','#222628','#203245'][i]
     rect(0,0,256,256,bg)
     for(let t=0;t<4;t++){
       const x=17+t%2*119,y=27+floor(t/2)*103
       for(const [j,b] of [[0,'#08060a85'],[4,'#ffebbc67'],[6,bg],[9,'#04090c91'],[12,bg]]){
         rect(x+j,y+j,102-2*j,82-2*j,b)
       }
     }
     for(let n=0;n<740;n++)rect(r()*256,r()*256,.45,12+r()*36,r()>.5?'#a98f6e19':'#170e0015')
     rect(113,88,31,4,'#bc9b66');rect(115,89,27,1,'#251c11')
    }else if(i<16){
     const t=i-8,trim=t%3===0?'#454641':t%3===1?'#e6e1d1':'#aca89d'
     const fill=c.createLinearGradient(56,0,137,250)
     fill.addColorStop(0,'#23323a');fill.addColorStop(.56,['#687270','#49443b','#39444a','#304250'][t%4]);fill.addColorStop(1,'#1a2225')
     rect(0,0,256,256,fill)
     if(t%3===1)for(const dx of [10,178])for(let u=0;u<68;u++)rect(dx+u,0,1,250,'rgba(219,201,167,'+(.44+.18*sin(u*.43))+')')
     if(t%3===2){
       rect(7,0,242,96+t*8,'#b0a996')
       for(let y=3;y<96+t*8;y+=4)rect(7,y,242,1,'#42362a75')
     }
     for(let j=0;j<16;j++)rect(8+r()*224,126+r()*105,28,5+r()*41,'#0a1c2a32')
     rect(0,5,256,14,'#100a0b74');rect(0,8,24,251,'#100a0b45')
     for(const y of [2,122,244]){rect(0,y+2,260,12,'#18191a8b');rect(0,y,260,9,trim)}
     for(const x of [2,244])rect(x,0,10,256,trim)
     if(t<5){
       for(const x of t%2?[87,169]:[125])rect(x,0,5,256,trim)
       for(const y of [61,184])rect(0,y,256,4,trim)
     }
    }else if(i<24){
     const colors=[['#142126','#fde1a8','#b6452d','#434724'],['#163436','#9caa9a','#9c6532','#bb3b1d'],['#1d2a58','#496a95','#fbebc3','#7e2741'],['#3b2625','#aa774f','#e0ad73','#d3cdb1']][i%4]
     rect(0,0,256,256,colors[2])
     for(let t=0;t<26;t++){
       c.save();c.translate(r()*260,r()*240);c.rotate((r()-.5)*(i%2?.35:.04));c.globalAlpha=.68
       const h=7+r()*108,a=colors[floor(r()*4)]
       rect(-43,-h/2,49+r()*122,h,a)
       for(let j=0;j<h;j++)rect(-45-r()*12,j-h/2,26+r()*121,.65,a)
       c.restore()
     }
     c.beginPath();c.arc(54+r()*138,35+r()*140,12+29*r(),0,2*PI);c.fillStyle=colors[3];c.fill()
     for(let n=0;n<6586;n++)rect(r()*256,r()*256,1+r()*4,1,r()<.48?'#ddd6b821':'#1c17201d')
    }else{
      c.textAlign='center';c.textBaseline='middle'
      for(let y=0;y<2;y++){
       const n=(i-24)*2+y
       rect(0,128*y,256,128,['#451f26','#262024','#262424','#983e30','#284230','#294034','#272122','#302520','#463835','#1d2d29','#b43126','#253927','#342f2f','#5e3129','#311d28','#222322'][n])
       const gold=n<2||n===4||n===5
       c.fillStyle=gold?'#e8c68a':'#f1ede2'
       if(gold){rect(4,128*y+9,248,2,'#c9a55a');rect(4,128*y+117,248,2,'#c9a55a')}
       c.font=(gold?'bold 66px Georgia':n===2?'bold 71px Arial':'bold 55px Arial')
       c.fillText(labels[n],128,128*y+65,235)
      }
    }
    c.restore()
 })
 function finish(){
 if(k.shared.christopherArt){map.dispose();g.dispose();return}
 const mat=new T.MeshStandardMaterial({map,roughness:.68}),baked=new T.MeshBasicMaterial({map})
 function paint(n,x,y,z,w,h,a=0,lit=false){
   const tile=n<24?n:24+floor((n-24)/2)
   const u=tile%8*256,v=floor(tile/8)*256+(n>=24?n%2*128:0)
   for(let i=0;i<4;i++)g.attributes.uv.setXY(i,(u+(i%2?253:3))/2048,1-(v+(i>=2?n>=24?125:253:3))/1024)
   pose.makeRotationY(a);pose.elements[0]*=w;pose.elements[2]*=w;pose.elements[5]*=h
   k.add(g,lit?baked:mat,pose.setPosition(x,y,z))
 }
 k.shared.christopherArt={paint,glow:new T.MeshBasicMaterial({color:0xffdf99}),stage:new T.MeshBasicMaterial({color:0xffb36b})}
 }
 if(stream)phase(k,...jobs,finish)
 else{for(const job of jobs)job();finish()}
 return k.shared.christopherArt
}

function boxPlants(k,x,y,z,w,seed,flowers=true){
    // Keep flowers local and cheap. A complete upper-Manhattan porch
    // palette would otherwise be initialized just to stamp these boxes.
    const T=k.T,tone=new T.Color(),d=.16,h=.153+.13*w,amount=k.eco?4:9,H=half
    const m=k.shared.christopherPots??={}
    const rand=k.rng(61943+seed),pos=[],color=[],ix=[]
    function path(x,y,z,angle,lift,len,width,c){
      const c0=cos(angle),s0=sin(angle),dx=c0*len,dz=s0*len
      let i=pos.length/3
      pos.push(x,y,z,x+dx*.47-width*s0,y+lift*.68,z+dz*.47+width*c0,x+dx,y+lift,z+dz,
        x+dx*.4+width*s0,y+lift*.67,z+dz*.4-width*c0,x+.47*dx,y+lift*.78,z+.47*dz)
      tone.set(c)
      for(let t of [.68,.94,1.241,1.02,1.164])color.push(tone.r*t,tone.g*t,tone.b*t)
      ix.push(i,i+1,i+4,i+4,i+1,i+2,i+4,i+2,i+3,i,i+4,i+3)
    }
    for(let i=0;i<amount;i++){
      const u=x+(rand()-.5)*w,v=z+(rand()-.5)*d,hi=h*(.37+.63*rand()),a=rand()*PI*2
      for(let j=0;j<6;j++){
        const r=a+j*2.39,mul=j===0?1:(.47+.433*rand())
        const leaf=[0x3b5622,0x5d792d,0x455622,0x355627,0x243d12,0x809247][floor(rand()*6)]
        path(u,y,v,r,hi*mul,(.12+rand()*.31)*h,h*(.064+.051*rand()),leaf)
      }
      if(flowers&&rand()<.45){
        let hue=[0xe4bea2,0xffefb1,0xc53965,0xbd4a33,0xe13f57][floor(rand()*5)]
        path(u,y,v,a,hi*1.09,.014,.006,0x557832)
        for(let j=0;j<4;j++)path(u,y+hi*1.075,v,a+j*H,.014+rand()*.032,.039,.027,hue)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(ix)
    const leaf=m.leaf??=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})
    g.computeVertexNormals();k.add(g,leaf);g.dispose()
  }
function finish(q){
 const key=q.seed
 return q.stLuke?[0x95614b,0xc4a993,0x935843][q.number%3]:
 q.court?0x968776:q.italian?0x916f5d:q.federal?0xc4b399:q.greek?0x97715c:[0x685346,0xb29978,0x75635b,0xbaa38a][key%4]
}
function lamp(k,x,y,z,d){
 const B=k.box
 B(x,y+.221,z,.046,.044,.249,iron);B(x,y+.19,z+.08,.176,.062,.158,iron)
 B(x,y+.067,z+.08,.125,.202,.13,atlas(k).glow)
 B(x,y-.051,z+.08,.147,.046,.144,iron)
 if(d)for(let s of S)B(x+s*.071,y+.069,z+.146,.018,.21,.018,iron)
}
function parlour(k,q,b){
 const detail=window.UptownDetail(k),seedKey=q.number||q.seed
 const {x,width,n,d,count,run,start,high}=q.stair,{w,ground:H,seed}=b
 const {paint}=atlas(k),B=k.box,P=k.plane,R=k.rod
 const sill=high-b.base,first=start-b.base,stone=finish(q),coat=q.stLuke?0x594336:q.federal?0xf2e6d2:iron
 const panel=(q.stLuke?[6,4,0,6][seedKey%4]:q.gay?[1,4,5,2][seedKey%4]:q.court?q.number%6:seed%8)
 const height=min(H-.15-sill,2.598),head=sill+height
 // The backing continues below the yard and the lintels sit under the
 // common brick shader's first full storey. Avoid projecting footings.
 const bottom=-.68
 detail.face(0,(bottom+sill)/2,.114,w-.019,sill-bottom,stone,.534,1.074)
 for(let a=.368;a<sill;a+=.372)P(0,a,.119,w-.021,.014,0x534437)
 B(0,sill+.042,.124,w-.031,.126,.193,stone)
 if(q.timber||q.stLuke&&q.number===3){
   const t=q.stLuke?0xc2ac93:0xbcb5a1
   for(let j=sill+.119;j<H;j+=.152)B(0,j,.053,w-.014,.147,.109,t)
 }
 for(let i=0;i<n;i++){
   const u=d*(i+.5-n*.5)
   if(abs(x-u)<.02)continue
   const thumb=q.stLuke?.571:q.court?.597:.553
   const pane=min(d*thumb,1.387),h=min(H-sill-.388,height-(q.italian?.16:.36)),base=sill+(q.italian?.124:.337)
   B(u,base+h/2,.102,pane+.147,h+.104,.162,coat)
   detail.glass(u,base+h/2,.186,pane,h,seedKey*5+i,false)
   if(q.gay||q.court||q.federal||q.stLuke){
     for(let side of S){
        P(u+side*pane/6,base+h/2,.201,.022,h,coat)
        P(u,base+h*(.5+side*.249),.204,pane,.025,coat)
     }
   }
   B(u,base+.49*h,.197,pane,.046,.038,coat)
   detail.block(u,base-.044,.31,pane+.264,.113,.26,stone)
   detail.block(u,base+h+.093,.216,pane+.188,.179,.187,stone)
   if(q.stLuke||q.italian){
      detail.block(u,base+h+.173,.286,pane+.296,.071,.259,stone)
      for(let side of S)detail.block(u+side*pane*.45,base-.143,.231,.136,.133,.112,stone)
   }
   if(q.gay||q.court||q.federal&&q.seed%3!==1){
     const a=min((d-pane)*.439,pane*.469)
     for(let s of S){
      const m=u+s*(pane/2+.066+a/2)
      B(m,base+h/2,.116,a,h,.084,0x2d4139)
      for(let j=0;j<2;j++)P(m,base+h*(.253+j*.491),.162,a*.762,h*.414,0x1a302a)
      if(!k.eco)for(let j=1;j<24;j++)if(j!==12)P(m,base+h*j/24,.169,a*.763,.037,0x2f4439)
     }
   }
   if(sill>.598){
     const h=sill-.228
     P(u,h/2+.038,.121,pane*.832,h,black)
     for(let j=-2;j<=2;j++)B(u+j*pane*.134,h/2+.042,.148,.022,h,.037,iron)
   }
 }
 const leaf=min(width-.218,1.067)
 B(x,sill+height/2,.091,leaf+.238,height+.11,.165,coat)
 paint(panel,x,sill+height*.43,.185,leaf,height*.865)
 detail.glass(x,sill+height*.932,.184,leaf,.119*height,seedKey*3,false)
 detail.hardware(x,sill,.201,leaf,height,seedKey)
 if(q.federal||q.stLuke)detail.radial(x,sill+height*.875,.217,leaf*.483,.105*height,coat,6)
 B(x+leaf*.388,sill+.942,.23,.051,.106,.096,gold)
 for(let side of S)B(x+side*leaf*.284,sill+height*.931,.193,.029,height*.122,.042,coat)
 detail.block(x,head+.063,.328,width+.207,.156,.263,stone)
 if(q.greek||q.italian||q.stLuke){
   for(let s of S){
     detail.block(x+s*(leaf/2+.13),sill+height*.5,.338,.153,height,.287,stone)
     detail.block(x+s*(leaf/2+.13),sill+.088,.388,.217,.219,.332,stone)
     if(q.stLuke)detail.face(x+s*(leaf/2+.13),sill+height*.48,.345,.093,height*.761,stone,.49,.732)
     B(x+s*(leaf/2+.13),head-.112,.246,.216,.137,.354,stone)
   }
   detail.block(x,head+.173,.45,width+.319,.091,.41,stone)
 }
 if(!k.eco)lamp(k,x+(x<0?1:-1)*(leaf*.5+.39),sill+1.709,.171,true)
 for(let j=0;j<count;j++){
   const y=first+j*.158,z=run-j*.26,D=j===count-1?q.stair.top:.26
   B(x,y*.5-.224,z-D*.5-.015,width-.017,y+.417,D,stone)
   detail.step(x,y,z,width,.158,D,stone,seedKey+j,j?0:.193)
 }
 if(count>1){
   for(let s of S){
    const u=x+s*(width/2-.041)
    for(let j=0;j<count;j++){
      const z=run-j*.26-.084
      B(u,first+j*.158+.394,z,j?.022:.069,.83,j?.022:.069,iron)
    }
    const len=hypot((count-1)*.158,(count-1)*.26)
    B(u,(sill+first)*.5+.831,(run+.55)*.5-.084,.056,.053,len+.099,iron,0,.54573)
    B(u,sill+.829,.251,.051,.057,.521,iron)
    B(u,first+.861,run-.084,.102,.077,.102,iron)
    B(u,first+.106,run-.084,.12,.214,.119,iron)
    if((q.stLuke||q.italian)&&count>2){
       R(u,first+.143,run-.084,u,sill+.143,.466,.019,iron,5)
       for(let j=0;j<count-1;j++){
          const a=run-j*.26-.214,c=first+j*.158
          B(u,c+.563,a,.021,.638,.021,iron)
          B(u,c+.456,a,.051,.081,.052,iron)
       }
    }
   }
 }
 if(q.yard>1.02&&!q.court){
   const end=x>0?-1:1,X=x+end*(width*.5+.051),U=end*(w*.5-.038),span=abs(X-U)
   const Z=min(q.yard-.119,run+.204)
   B((U+X)*.5,.025,Z,span,.274,.178,stone)
   B((U+X)*.5,.844,Z,span,.045,.05,iron)
   const N=min(34,ceil(span/.144))
   for(let i=0;i<=N;i++)B(X+(U-X)*i/N,.477,Z,i%7?.018:.053,i%7?.845:.943,.029,iron)
   if(!k.eco&&q.seed%2===0)for(let i=0;i<3;i++){
     const u=(X+U)/2+end*.51*(i-1)
     B(u,.154,Z-.364,.379,.331,.35,0x935841)
     boxPlants(k,u,.318,Z-.35,.367,seedKey+i)
     boxPlants(k,u,.298,Z-.394,.349,seedKey+i+1)
   }
 }
}

function dress(k,q,f,mid,main){
 if(!mid&&main&&(q.id===beth||q.id===joes))return
 const B=k.box,P=k.plane,R=k.rod,{w,h,ground:g,type:t,seed:v}=f
 const body=finish(q),frame=q.federal||q.court?ivory:q.italian?body:q.timber?0x465046:0x54463d
 const eave=q.stLuke?.644:q.italian?.519:q.court?.218:q.house?.349:.292
 if(w>2.6&&!f.skipCrown){
   B(0,h-.032,.165,w-.02,.135,eave*1.45,frame)
   B(0,h-.227,.091,w-.025,.276,eave*.672,body)
   if(!mid&&q.Y<1930&&w<32){
     const n=min(31,round(w/(q.italian?.481:.659)))
     for(let i=0;i<n;i++){
       const x=(i+.5-n/2)*w/n
       B(x,h-.229,.242,.112,.262,eave*.84,frame)
       if(q.italian)B(x,h-.359,.167,.128,.194,eave*.515,frame)
     }
     B(0,h-.409,.117,w-.028,.079,.254,frame)
   }
 }
 if(main&&!f.skipCrown&&q.house&&w<13&&v%4!==1){
   const pos=(w*.5-.47)*(v%3===0?-1:1)
   B(pos,h+.434,-1.72,.64,.927,.73,0x864939)
   B(pos,h+.918,-1.72,.732,.112,.831,body)
   if(!mid)for(let j of S)B(pos+j*.141,h+1.126,-1.72,.21,.31,.199,0x925137)
 }
 if(mid)return
 if(!q.house&&w>3&&!q.named&&t!==1&&t!==5){
   if(t===7||t===4||t===6){
     const n=min(36,max(2,round(w/(t===4?3.31:1.66))))
     for(let j=0;j<=n;j++)B(w*(j/n-.5),h/2+g/2,.098,.105,h-g,.132,t===7?0x505655:body)
   }
 }
 const bays=window.CityBays(t,w,v),bw=w/bays,N=max(1,f.floors-1),fh=(h-g)/N
 if(w<2.8||bw<1.26||fh<1.79)return
 const ww=bw*([.777,.495,.526,.746,.57,.637,.78,.94,.51,.65][t]||.5)
 const sill=[.185,.196,.172,.147,.19,.224,.23,.075,.173,.39][t]||.187
 const head=[.86,.847,.864,.875,.83,.822,.84,.925,.84,.78][t]||.834
 const timber=q.timber&&w<12
 const cap=min(N,floor((k.eco?18:q.court?46:36)/bays))
 for(let i=0;i<cap;i++){
   const A=g+(i+sill)*fh,C=g+(i+head)*fh,m=(A+C)/2
   if(timber){
     for(let j=0;j<floor(fh/.169);j++){
       const y=g+i*fh+.088+j*.169,fill=q.seed%2?0xbdbaa9:0x8d9b96
       if(y<A-.08||y>C+.08)B(0,y,.038,w-.022,.162,.109,fill)
       else for(let l=0;l<=bays;l++){
        const side=(l===0||l===bays)?.5:1,D=(bw-ww)*side
        B((l/bays-.5)*w+(l===0?D/2:l===bays?-D/2:0),y,.038,D-.013,.162,.109,fill)
       }
     }
   }
   for(let j=0;j<bays;j++){
     const x=(j+.5)*bw-w*.5
     B(x,A-.053,.119,ww+.209,.118,.247,body)
     if(t!==7)B(x,C+.075,.089,ww+.192,.147,.17,body)
     if((q.greek||q.italian||q.stLuke)&&i===0)B(x,C+.17,.168,ww+.276,.071,.279,frame)
     if((q.court||q.stLuke||q.federal||q.gay||timber)&&!k.eco){
       for(let s of S)B(x+s*(ww/2+.035),m,.062,.072,C-A,.122,frame)
       if(timber||q.gay||q.court||q.stLuke){
         window.UptownDetail(k).glass(x,m,.044,ww,C-A,v*7+i*5+j)
         B(x,m,.101,ww,.042,.067,frame)
       }
       if((q.gay||q.court||v%7===2)&&i===0&&j===bays-1){
        B(x,A+.043,.294,ww*.808,.184,.248,v%2?iron:0x87553b)
        boxPlants(k,x,A+.128,.282,ww*.773,v)
       }
     }
   }
 }
 // 7 Carmine has its own measured three-bay lower front.
 if(q.house&&!q.court&&q.Y<1930&&f.floors>=4&&v%4!==1&&w>=5.07&&main&&q.room>1.43){
   // Iron grilles, stand-offs and alternate flights of exterior stairs.
   const span=min(4.57,bw*2+.483,w-1.03),rise=min(N,6)
   const x0=(bays%2?bw*.5:0)*(v%2?1:-1)
   for(let j=0;j<rise;j++){
    const y=g+(j+sill)*fh-.263
    B(x0,y, .702,span,.088,1.331,iron)
    B(x0,y+.898,1.344,span,.047,.051,iron)
    const count=ceil(span/.149)
    for(let a=0;a<=count;a++)B(x0+span*(a/count-.5),y+.446,1.344,.022,.904,.025,iron)
    for(let s of S){
     B(x0+span*.5*s,y+.896,.719,.05,.051,1.288,iron)
     for(let a=0;a<6;a++)B(x0+span*.5*s,y+.445,.148+a*.19,.022,.881,.022,iron)
     B(x0+span*.387*s,y-.365,.513,.065,.059,1.178,iron,0,-.614)
    }
    if(j===rise-1)continue
    const run=(span-1.19)*(j%2?-1:1),length=hypot(run,fh)
    for(const Z of [.366,.997])B(x0,y+fh*.5,Z,length,.077,.052,iron,0,0,atan2(fh,run))
    for(let a=1;a<=12;a++)B(x0+run*(a/13-.5),y+fh*a/13,.687,.182,.04,.641,iron)
   }
 }
}

// The courtyard spans local X -8.18 to 37.22. Both long internal wall
// meshes are split below the lintel at LOD 0 to let visitors walk through.
function cutCourt(root,q){
 for(const m of root.children){
   if(!m.name.startsWith('Wall elevations'))continue
   const p=m.geometry.attributes.position.array,indices=m.geometry.index.array
   for(let i=0;i<indices.length;i+=6){
     const a=indices[i]*3,b=indices[i+1]*3
     const [x,z]=uv(q.e,p[a],p[a+2]),[X,Z]=uv(q.e,p[b],p[b+2])
     if(min(x,X)>-1.1||max(x,X)<1.1||abs(Z-z)>.038||min(abs(z+15.6),abs(z+25.88))>.042)continue
     for(const off of [a,b]){
       const py=q.door.y+3.12
       m.geometry.attributes.uv.array[off/3*2+1]+=py-p[off+1]
       p[off+1]=py
     }
   }
 }
}
// The actual court is a narrow through-lot well. Industrial sashes and
// balconies use their own palette so the distant residential shader can
// remain shared by all 1,520 Village buildings.
function bethunePalette(k){
 if(k.shared.westbeth)return
 const T=k.T,r=k.rng(18774),jobs=[]
 let c
 const map=k.tex(1024,1024,g=>{c=g})
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const text=(s,x,y,w,h,tone,font='Arial')=>{
   c.fillStyle=tone;c.font=h+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
 }
 for(let i=0;i<8;i++)jobs.push(function glazing(){
   if(k.shared.westbeth)return
   c.save();c.translate(i%4*256,floor(i/4)*224);c.beginPath();c.rect(0,0,256,224);c.clip()
   const C=i%4===1?'#786d58':i%4===0?'#586674':'#566066'
   const g=c.createLinearGradient(40,0,182,237)
   g.addColorStop(0,i===2?'#e6b962':'#273539');g.addColorStop(.46,i===2?'#eac389':C);g.addColorStop(1,'#242629')
   rect(0,0,256,224,g)
   for(let j=0;j<3;j++){
     const x=85*j
     rect(x,6,82,204,['#11122338','#efdfcb23','#b7ceda1f'][floor(r()*3)])
     if((i+j)%3===0){
        const v=53+floor(r()*19)*6
        rect(x,0,84,v,i===2?'#dfb778':'#afaea5')
        for(let y=6;y<v;y+=6)rect(x,y,85,1,'#322b2e73')
     }
     if((i+2*j)%4===1)for(let t=0;t<5;t++)rect(x+6+4*t,1,4,226,'rgba(183,172,152,'+(.37+.29*cos(t))+')')
     for(let t=0;t<8;t++)rect(x+r()*71,126+r()*89,8+r()*36,61,'#0a151e52')
   }
   rect(0,0,256,11,'#05091057');rect(0,0,9,218,'#080c1052')
   for(let j=0;j<=6;j++){
      const x=42.5*j
      rect(x-2,0,j%2?3:6,224,'#202228')
      rect(x+.4,0,1,224,'#928f839f')
   }
   for(let j=0;j<=4;j++){
      const y=55.6*j
      rect(0,y-2,256,j===2?7:5,'#1e2125')
      rect(0,y+1,256,.9,'#abb4b5bb')
   }
   for(let j=0;j<700;j++)rect(256*r(),224*r(),r()*2,5*r(),j%2?'#ffffff12':'#03070b1d')
   c.restore()
 })
 for(let side=0;side<2;side++)jobs.push(function bond(){
   if(k.shared.westbeth)return
   c.save();c.translate(side*512,448);c.beginPath();c.rect(0,0,512,326);c.clip()
   const tones=side?['#c7b595','#b8a487','#cfba93','#dfc998','#b8a98e']:['#b9b7ae','#c8c6be','#cbc9bc','#d2d2c6','#c0beba']
   rect(0,0,512,326,side?'#837663':'#aaa9a6')
   for(let j=0;j<42;j++)for(let m=-1;m<25;m++){
     const x=(m+(j%2)*.5)*21.33,y=j*7.931
     rect(x,y,20.755,7.381,tones[floor(r()*5)])
     rect(x,y+7,20,.67,'#463a272e')
   }
   for(let j=0;j<1740;j++)rect(r()*512,r()*326,2+4*r(),1+3*r(),j%2?'#ffecd121':'#39251c0f')
   for(let x=0;x<512;x+=2)rect(x,0,2,9+r()*32,'#39251819')
   c.restore()
 })
 jobs.push(function letters(){
   if(k.shared.westbeth)return
   rect(0,774,1024,250,'#25292d');rect(3,778,1018,105,'#161e22')
   text('WESTBETH  ARTISTS  HOUSING',514,835,976,68,'#e2dccc','Georgia')
   rect(0,888,524,136,'#e8e5de');text('WESTBETH',267,944,478,69,'#28292c')
   text('G  A  L  L  E  R  Y',263,998,371,29,'#575251')
   text('55',605,952,126,96,'#dfdac8','Georgia')
   text('BETHUNE ST',843,927,304,41,'#e9e3cf','Georgia')
   text('ARTISTS  •  STUDIOS',844,981,304,28,'#e9e3cf')
 })
 phase(k,...jobs,function casting(){
   if(k.shared.westbeth){map.dispose();return}
   const grille=k.tex(128,128,c=>{
      c.fillStyle='#8d9190'
      for(let i=0;i<128;i+=6){c.fillRect(0,i,128,1.52);c.fillRect(i,0,1.22,128)}
   })
   grille.wrapS=grille.wrapT=T.RepeatWrapping
   grille.repeat.set(3,3)
   const facing=new T.MeshStandardMaterial({roughness:.786,map})
   const translucent=new T.MeshStandardMaterial({color:0x697978,opacity:.198,roughness:.216,transparent:true,depthWrite:false,side:T.DoubleSide})
   const grate=new T.MeshStandardMaterial({map:grille,alphaTest:.236,roughness:.874,side:T.DoubleSide})
   const shell=new T.MeshStandardMaterial({color:0xc6c8c2,side:T.DoubleSide,roughness:.714})
   const dot=k.tex(128,128,c=>{
      const fill=c.createRadialGradient(64,64,0,64,64,64)
      for(let [a,b] of [[0,'bf'],[.18,'84'],[.493,'4b'],[.787,'1b'],[1,'00']])fill.addColorStop(a,'#ffffff'+b)
      c.fillStyle=fill;c.fillRect(0,0,128,128)
   })
   const wash=new T.MeshBasicMaterial({map:dot,color:0xffcc7a,transparent:true,depthWrite:false,opacity:.334,blending:T.AdditiveBlending})
   const shade=new T.MeshBasicMaterial({map:dot,color:0x241a16,transparent:true,depthWrite:false,opacity:.573})
   for(let item of [wash,shade,translucent])item.userData.noShadow=true
   k.shared.westbeth={facing,translucent,grate,shell,wash,shade}
 })
}

function gallery(k,q,f,other){
 const B=k.box,R=k.rod,P=k.plane,T=k.T,G=k.group,{paint,glow}=atlas(k)
 const {facing,translucent,grate,shell,wash,shade}=k.shared.westbeth
 const h=.802,tile=0xaaa397,linen=0xe5e1d5,ivory=0xd4d0c1,bronze=0x514338
 const M=new T.Matrix4(),V=new T.Vector3(),E=new T.Euler()
 const panel=new T.PlaneGeometry(1,1)
 const cells=Array.from({length:8},(_,i)=>[i%4*256,floor(i/4)*224,256,224])
 cells.push([0,448,512,326],[512,448,512,326],[0,774,1024,111],[0,888,524,136],[524,888,163,136],[687,888,337,136])
 function display(i,x,y,z,w,height,a=0,pitch=0){
   const [u,v,W,H]=cells[i]||[0,0,1024,1024]
   for(let j=0;j<4;j++)panel.attributes.uv.setXY(j,(u+(j%2?W-1.3:1.3))/1024,1-(v+(j<2?1.3:H-1.3))/1024)
   k.add(panel,i===-1?shade:i===-2?wash:i===-3?translucent:facing||ivory,M.makeRotationFromEuler(E.set(pitch,a,0,'YXZ')).scale(V.set(w,height,1)).setPosition(x,y,z))
 }
 function sit(x,y,z,a,seat,role='view'){
   const people=k.parent.userData.diners??=[],e=k.frame().elements
   people.push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,atan2(e[8],e[10])+a,e[13]+y,seat,false,0,false,role])
 }
 const n=k.eco?10:16,r=1.394
 const rail=new T.CylinderGeometry(r,r,1.006,n,1,true,-half,PI)
 const sill=new T.CylinderGeometry(r+.024,r+.024,.071,n,1,true,-half,PI)
 const deck=new T.CircleGeometry(r,n,PI,PI);deck.rotateX(-half)
 function balcony(x,y,detail){
   // Folded steel half-discs with a perforated floor, two outriggers
   // and an exposed rim. Their backs meet the factory openings.
   k.add(rail,shell,M.makeTranslation(x,y+.514,.324))
   k.add(sill,0x797d79,M.makeTranslation(x,y+.021,.324))
   k.add(sill,0xe2e0d6,M.makeTranslation(x,y+1.048,.324))
   k.add(deck,grate,M.makeTranslation(x,y-.019,.324))
   for(let s of S){
     B(x+s*.78,y-.089,.87,.072,.151,1.192,0x8d8d82)
     if(detail)B(x+s*1.377,y+.452,.288,.09,1.183,.179,0x949689)
   }
   if(detail){
     B(x,y-.108,.506,2.729,.135,.107,0x848782)
     display(-1,x,y+.074,.391,4.573,1.844)
   }
 }
 // One run of bays, facing local +Z toward the court.
 function upper(w,count,key,exterior=false){
   const H=max(12,f.h-(exterior?0:h)-.39),start=exterior?4.271:3.258,step=(H-start)/14
   const d=w/count
   B(0,(H+start)/2,.053,w,H-start,.104,exterior?0xb09b76:0xb8b5a9)
   for(let a of [-.16,.047,.208])B(0,H+a,.223,w+.051,.11,.317,0xbdb7a9)
   for(let j=0;j<14;j++)phase(k,function windows(){
     const low=start+j*step,y=low+.487*step,detail=j<4&&!k.eco
     for(let b=0;b<count;b++){
       const x=(b-(count-1)/2)*d,bal=!exterior&&count>3&&b%2===(key%2)
       const ws=exterior?min(2.227,d*.644):d*.802,hs=step*(bal?.782:.658)
       display(exterior?9:8,x,low+step*.5,.119,d+.001,step+.002)
       B(x,y,.131,ws+.13,hs+.134,.073,0x444240)
       display((b*23+j*11+key)%8,x,y,.176,ws,hs)
       if(detail||!exterior){
         B(x,y-hs*.5-.081,.173,ws+.214,.152,.224,exterior?0xbba98e:0xa7a598)
         B(x,y+hs*.5+.079,.155,ws+.172,.114,.154,exterior?0xb3a285:0xa09e94)
       }
       if(detail){
         for(let sign of S)B(x+sign*ws/6,y,.187,.044,hs,.071,iron)
         B(x,y,.188,ws,.041,.073,iron)
         display(-1,x,low+.087,.213,ws+.846,.856)
       }
       if(bal)balcony(x,y-hs*.5-.022,j<6)
       else if((b+j*4+key)%11===0){
         B(x+ws*.271,y-hs*.5+.193,.395,.679,.371,.516,0xc2bba9)
         for(let a=-2;a<=2;a++)B(x+ws*.271,y-hs*.5+.186+a*.055,.664,.539,.024,.037,0x635f55)
       }
     }
   })

 }
 function sideReturn(side){
   // The Hudson frontage has a rusticated base and a deep dark band
   // below the taller sash stacks. Keep the surveyed parcel envelope.
   const west=side.w>85,width=side.w,divisions=max(3,round(width/(west?5.327:4.267))),u=width/divisions
   const height=side.h-.44,low=west?11.53:5.737,rise=(height-low)/(west?11:13)
   B(0,height*.5,.048,width,height,.095,0xb8a37b)
   B(0,low*.5,.106,width,low,.123,0xbca27b)
   for(let i=0;i<divisions;i++){
     const x=(i-(divisions-1)/2)*u
     if(west){
       B(x,9.014,.227,u-.317,4.55,.261,0x39342c)
       B(x,9.008,.386,u*.736,3.572,.091,0x211f1c)
       B(x-u*.5,9.044,.403,.599,5.453,.644,0xbda887)
     }
     const head=west?6.08:5.365,w=u*.673
     B(x,head*.502,.151,w,head-.831,.168,iron)
     display((i+4)%8,x,head*.5,.264,w-.103,head-.966)
     B(x,head*.5,.327,.073,head-1,.115,black)
     B(x,head*.671,.299,w-.096,.109,.109,black)
     B(x-u*.5,head*.5,.247,.446,head,.349,0xb19d83)
     B(x,head*.95,.278,w+.328,.249,.347,0x9a8668)
     B(x,.415,.272,w+.237,.154,.418,0x967f66)
   }
   for(let i=0;i<13;i++)B(0,.171+i*.415,.163,width,.024,.081,0x695743)
   for(let y of [5.518,low-.189,low+.09,height-.263,height])B(0,y,.282,width,.194,.426,0xa99677)
   for(let j=0;j<(west?11:13);j++)phase(k,function returnSashes(){
     const y=low+(j+.49)*rise
     for(let i=0;i<divisions;i++){
       const x=(i-(divisions-1)/2)*u,w=u*.731
       display(9,x,y,.157,u-.001,rise)
       display((j*5+i+3)%8,x,y,.172,w,rise*.664)
       B(x,y-.336*rise,.204,w+.187,.137,.206,0x967e5d)
       if(j<4){
         B(x,y+.34*rise,.211,w+.218,.151,.267,0xbca27b)
         B(x,y,.194,.064,rise*.643,.076,iron)
       }
     }
   })
 }
 function entrance(){
   const buff=0xd1b698,edge=0x877561
   // The brass-footed doors are held open inside the narrower frame.
   for(let d of S){
     B(d*1.966,2.449,.089,1.621,5.069,.29,0xc0aa91)
     B(d*1.336,2.153,.226,.319,4.427,.327,buff)
     B(d*1.338,.261,.288,.434,.587,.389,edge)
     B(d*1.204,1.921,.269,.153,3.746,.147,0x8d653d)
     G(d*1.092,.019,.124,-d*1.568,()=>{
       B(-d*.514,1.74,.003,1.066,3.451,.053,0x5a452a)
       display(6,-d*.514,1.901,.046,.846,2.815)
       R(-d*.931,.788,.107,-d*.931,1.586,.107,.019,gold,7)
       B(-d*.527,.239,.052,1.024,.399,.038,bronze)
     })
     R(d*1.254,.801,.429,d*1.226,3.547,.476,.03,iron,6)
     R(d*1.227,3.192,.465,d*1.207,3.581,.931,.024,iron,6)
     B(d*1.836,2.265,.313,.676,1.014,.057,bronze)
     display(d>0?13:11,d*1.837,2.273,.349,.611,.954)
     B(d*1.997,1.336,.319,.277,.467,.087,black)
     for(let p=0;p<5;p++)B(d*1.997,1.192+p*.067,.373,.227,.044,.026,p%2?0x726554:0x564638)
   }
   for(let [y,w,t] of [[3.431,2.766,.2],[4.027,3.432,.232],[4.203,3.787,.129],[4.306,3.892,.088]])B(0,y,.351,w,t,.411,buff)
   B(0,3.596,.612,2.871,.069,.913,black)
   B(0,3.746,1.051,2.979,.293,.094,black)
   display(10,0,3.749,1.105,2.933,.257)
   display(12,0,4.026,1.08,.338,.231)
   for(let d of S){
      for(let m=0;m<11;m++){
        const a=m*.277,b=(m+1)*.277
        R(d*(.504+.267*cos(a)),3.902+.166*sin(a),1.047,d*(.504+.267*cos(b)),3.902+.166*sin(b),1.047,.018,iron,5)
      }
      R(d*.096,5.812,.213,0,5.666,1.197,.033,black,6)
      R(d*.098,5.157,.211,0,5.715,.918,.022,iron,6)
   }
   R(0,5.72,1.123,0,5.41,1.123,.026,black)
   R(0,4.866,1.123,0,5.417,1.123,.154,glow,6)
   R(0,4.836,1.123,0,4.906,1.123,.179,iron,6)
   R(0,5.376,1.123,0,5.449,1.123,.211,black,6)
   for(let a=0;a<6;a++)R(.154*cos(a*PI/3),4.88,1.123+.154*sin(a*PI/3),.154*cos(a*PI/3),5.412,1.123+.154*sin(a*PI/3),.017,iron,5)
   display(-2,0,5.16,1.319,1.378,1.341)
   for(let d of S){
      const n=14,width=(f.w*.5-2.417)/n
      for(let j=0;j<n;j++){
        const x=d*(2.411+(j+.5)*width)
        B(x,1.965,.061,width,4.911,.181,0xb4a17c)
        display(9,x,2.102,.17,width+.001,4.537)
        B(x,2.256,.196,width*.715,2.787,.113,bronze)
        display((j*3+d+12)%8,x,2.263,.258,width*.674,2.654)
        for(let t of S)B(x,2.274+t*1.42,.255,width*.797,.15,.311,buff)
        if(j<4)for(let i=-5;i<=5;i++)B(x+i*.118,.542,.445,.021,.647,.022,black)
      }
   }
 }
 function passage(){
   for(let s of S){
    B(s*2.364,2.013,-7.743,.247,4.238,15.831,linen)
    B(s*2.337,2.046,.13,.377,4.234,.581,0xb19f84)
    for(let i=0;i<4;i++){
     const z=-2.447-i*3.731
     B(s*2.209,2.552,z,.177,1.46,2.54,0x614d39)
     paint(16+i+(s>0?4:0),s*2.105,2.55,z,2.374,1.294,-s*half,true)
     display(-2,s*2.058,2.811,z,3.169,2.413,-s*half)
     B(s*1.853,3.737,z,.079,.183,.079,iron)
     R(s*1.858,3.691,z,s*1.948,3.565,z,.086,black)
     R(s*1.948,3.565,z,s*1.979,3.538,z,.081,glow)
    }
    R(s*1.836,.79,-1.101,s*1.836,1.714,-2.975,.023,iron,6)
    for(let i=0;i<6;i++)R(s*1.836,.081+i*.155,-1.152-i*.339,s*1.836,.801+i*.168,-1.152-i*.339,.019,black,6)
   }
   B(0,4.048,-7.783,4.66,.217,15.652,0xd2c8b3)
   B(0,-.139,-.437,4.562,.278,1.576,tile)
   for(let i=0;i<5;i++){
     const z=-1.224-(i+.5)*.331
     B(0,.0802*(i+1),z,4.53,.1604*(i+1),.331,tile)
     B(0,.1604*(i+1)+.006,z+.131,4.423,.013,.061,0x665d55)
   }
   for(let i=0;i<6;i++)for(let t of S){
     let z=-1.745-i*2.366
     R(.947*t,3.86,z,.947*t,3.942,z,.129,0x907f6b,9)
     R(.947*t,3.839,z,.947*t,3.873,z,.092,glow,9)
     display(-2,.947*t,3.814,z,1.508,1.233,0,half)
     display(-2,.947*t,.814,z,3.207,2.815,0,-half)
   }
   B(0,h-.106,-9.244,4.553,.212,12.71,tile)
   for(let j=-4;j<=4;j++)B(j*.464,h+.002,-9.237,.011,.005,12.716,0x746d5d)
   for(let j=0;j<25;j++)B(0,h+.003,-3.324-.49*j,4.527,.005,.013,0x8c847b)
 }

 function court(){
   B(14.51,-.128,-20.745,45.371,.256,10.299,0xbab4aa)
   for(let i=0;i<54;i++)B(i*.84-8,.002,-20.738,.012,.003,10.299,0x817668)
   for(let i=0;i<12;i++)B(14.52,.003,-15.967-i*.84,45.27,.003,.013,0x786a5b)
   for(let d of S){
     const z=d>0?-25.859:-15.617
     const bays=d>0?[-8.11,-5.72,-1.374,1.374,3.45,9.04,14.537,18.537,22.537,26.537,30.537,34.537,37.157]:
           [-8.11,-5.332,-2.228,2.228,5.678,9.13,12.58,16.03,19.48,22.93,26.38,29.83,33.28,37.16]
     for(let i=0;i<bays.length-1;i++){
       let x=(bays[i]+bays[i+1])*.5,w=bays[i+1]-bays[i],a=d>0?0:PI
       G(x,0,z,a,()=>{
         B(0,3.157,.086,w,.482,.311,linen)
         B(0,3.448,.157,w-.012,.132,.288,0xbbbcb5)
         R(-w*.5,3.513,.331,w*.5,3.513,.331,.048,0x77736e,6)
         if(i===2){
           if(d<0)return
           B(0,2.734,.211,2.632,.557,.244,ivory)
           display(11,0,2.741,.341,2.41,.516)
           R(-1.332,2.436,.026,1.332,2.436,.026,.036,bronze,6)
           for(let s of S)B(s*1.292,1.248,.026,.089,2.506,.267,bronze)
           return
         }
         for(let s of S)B(s*(w*.5-.139),1.457,.037,.268,2.999,.321,linen)
         B(0,.187,.056,w,.375,.277,linen)
         B(0,2.816,.048,w,.221,.305,linen)
         const width=w-.552,open=d>0&&i>0&&i<6
         if(open)display(-3,0,1.553,.041,width,2.359)
         else{
           B(0,1.551,.047,width,2.367,.095,iron)
           display((i+3)%8,0,1.55,.11,width-.059,2.309)
         }
         for(let t of S){
           B(t*(width*.5-.038),1.534,.114,.073,2.337,.152,bronze)
           B(0,1.534+t*1.172,.119,width,.072,.138,bronze)
         }
         if(width>2.033)B(0,1.553,.114,.052,2.357,.123,bronze)
         if(open&&width>3.34){
           B(0,.379,.137,width,.096,.347,ivory)
           B(-width*.5-.131,1.792,.228,.214,.351,.054,black)
         }
         B(w*.153,2.935,.291,.249,.136,.211,iron)
         B(w*.153,2.853,.344,.177,.044,.134,glow)
         display(-1,0,.009,.559,w*1.49,1.724,0,-half)
       })
     }
   }
   for(let d of S){
     const x=d<0?-8.146:37.195
     G(x,0,-20.736,-d*half,()=>{
       B(0,1.627,.087,10.336,3.357,.241,linen)
       for(let t of [-1,0,1]){
         B(t*3.285,1.534,.198,2.817,2.043,.137,bronze)
         display((t+3+d)%8,t*3.285,1.534,.284,2.728,1.951)
         B(t*3.285,.481,.254,3.042,.166,.339,ivory)
       }
       B(0,3.141,.258,10.222,.423,.331,linen)
     })
   }
   for(let i=0;i<3;i++)for(let side of S){
     const u=i*10.34+5.279,Z=-20.53+side*3.46
     for(let j=-2;j<=2;j++)B(u,.425,Z+j*.096,3.24,.078,.084,0x78503a)
     for(let j=0;j<4;j++)B(u,.564+j*.096,Z+side*(.222+j*.017),3.24,.083,.057,0x82533d)
     for(let t of S){
       B(u+t*1.237,.238,Z,.074,.446,.517,iron)
       B(u+t*1.237,.681,Z+side*.286,.037,.569,.059,black,0,side*.19)
     }
     display(-1,u,.017,Z,4.64,1.33,0,-half)
     if(i!==1&&(side>0||!i))sit(u-.349,0,Z,side>0?PI:0,.468,i===0?'reader':'view')
   }
   for(let j=0;j<4;j++){
      const x=j<2?-5.006:34.78,z=j%2?-23.695:-17.977
      R(x,.009,z,x,.441,z,.338,0x4d4841,10)
      R(x,.433,z,x,.474,z,.374,bronze,10)
      boxPlants(k,x,.461,z,.729,701+j)
      boxPlants(k,x,.471,z,.66,117+j)
      display(-1,x,.019,z,1.427,1.229,0,-half)
   }
   for(let d of S)display(-1,14.56+d*20.83,.017,-20.718,11.346,16.853,0,-half)
 }
 function sculpture(){
   // A rope-like interlace of pale stone, following the taller work in
   // the Untapped New York view. The twist is an original interpretation.
   B(11.47,.173,-20.59,6.719,.347,3.151,0xa2a09a)
   B(11.47,.361,-20.59,6.809,.103,3.207,0xc4bcaa)
   B(11.47,.43,-20.59,6.521,.086,2.974,0x847765)
   const rng=k.rng(434817)
   for(let j=0;j<78;j++){
      let x=11.47+(rng()-.5)*6.198,z=-20.59+(rng()-.5)*2.779
      B(x,.475+rng()*.039,z,.136+.146*rng(),.077+.087*rng(),.116+.112*rng(),[0x928978,0x706a5d,0x675a50,0xac9e8f][j%4],rng()*PI,rng()*.394)
   }
   G(10.398,.468,-20.59,.151,()=>{
     B(0,.197,0,1.59,.473,1.336,0x6f655d)
     B(0,.434,0,1.686,.112,1.371,0xc6b8a1)
     for(let s of S){
       const pts=[]
       for(let i=0;i<=26;i++){
         const t=i/26,a=t*PI*3.391+.239
         pts.push(new T.Vector3(.153*sin(2.11*a)+s*.321*sin(a),.381+t*3.113,s*.298*cos(a)))
       }
       const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),39,.228,10,false)
       k.add(g,s>0?0xd2c0a3:0xc9b698);g.dispose()
       B(s*.491,.202,.685,.356,.176,.026,bronze)
     }
     display(-1,0,.511,0,2.481,1.955,0,-half)
   })
   G(13.536,.468,-20.286,-.654,()=>{
      for(let s of S){
        B(.186*s,.802,.013,.228,1.608,.794,s>0?0x58392a:0x89604e,0,0,s*.417)
        B(.097*s,1.063,.091,.158,1.57,.596,s>0?0xa68164:0x5b3021,0,s*.531,s*.778)
      }
   })
   sit(7.042,0,-20.006,1.776,0,'photo')
   sit(23.738,0,-21.213,.077,0,'browse')
   display(-1,11.412,.023,-20.629,10.528,5.361,0,-half)
 }

 function exhibits(){
   // Main room and three annexes, together about 269 m².
   const X=4.421
   B(X,-.173,-32.474,20.367,.346,13.27,0xa88d71)
   B(X,3.246,-32.47,20.387,.182,13.265,linen)
   B(X,1.602,-39.09,20.43,3.236,.154,linen)
   for(const x of [-5.723,14.567])B(x,1.58,-32.47,.174,3.291,13.291,linen)
   for(let s of S){
     const a=s<0?-5.68:14.521
     B((a+s*1.31)*.5,2.937,-26.03,abs(a)-1.31,.43,.213,linen)
     for(let x of [3.45,9.04])B(x,1.62,-32.5+s*3.999,.166,3.236,5.125,linen)
     B(11.78+s*1.616,1.62,-32.5,.792,3.232,.17,linen)
   }
   B(-.49,.387,-34.04,3.04,.147,.85,0x826047)
   for(let d of S)B(-.49+1.196*d,.174,-34.04,.135,.341,.74,0x533521)
   display(-1,-.49,.026,-34.04,4.71,2.309,0,-half)
   for(let u of [1.03,6.009,12.339])display(-2,u,.028,-27.619,6.743,3.731,0,-half)
   for(let i=0;i<46;i++)B(i*.434-5.36,.004,-32.476,.013,.009,13.18,0x7b5d47)
   let count=0
   function piece(u,z,a,w,h){
     k.group(u,1.63,z,a,()=>{
       B(0,0,.018,w+.151,h+.151,.057,iron)
       B(0,0,.054,w+.12,h+.119,.025,ivory)
       const index=(3*count+floor(count/8))%8
       count++
       paint(16+index,0,0,.074,w,h,0,true)
       display(-2,-.024,.351,.084,w*1.37,h*1.681)
       display(-1,0,-h*.481,.009,w*1.83,.551)
       B(w*.5+.248,-.412,.051,.19,.105,.021,0xada693)
       B(0,1.44,.764,.051,.103,.053,iron)
       B(0,1.361,.733,.126,.132,.198,black,0,-.59)
       B(0,1.294,.638,.091,.067,.064,glow)
     })
   }
   for(const x of [-4.05,-.903,1.94,6.07,11.87])piece(x,-39.001,0,x===1.94?.95:1.737,1.562)
   for(const x of [-5.623,3.346,3.56,8.93,9.146,14.459])for(const z of [-27.73,-30.25,-34.796,-37.287])piece(x,z,x===-5.623||x===3.56||x===9.146?half:-half,1.586,1.384)
   for(const x of [-4.8,2.652,4.202,8.289,9.84,13.878]){
     B(x,3.107,-32.481,.057,.061,12.797,iron)
     for(let j=0;j<3;j++)B(x,3.089,-28.565-j*3.704,.117,.057,2.36,glow)
   }

 }
 phase(k,entrance,passage,function bethuneStreet(){upper(f.w,31,0,true)})
 for(let side of other){
    const [x,z]=uv(q.e,side.x,side.z)
    G(x,side.base-q.door.entryY,z,side.ry-f.ry,()=>phase(k,function wing(){sideReturn(side)}))
 }
 G(0,h,0,0,()=>{
   // The underlying survey edges are slightly out of square. The
   // narrow lining conceals a 6 mm spread at the ends of the court.
   for(let d of S){
     G(14.521,0,d>0?-25.864:-15.617,d>0?0:PI,()=>phase(k,function courtWall(){upper(45.378,10,d<0?1:2)}))
     G(d<0?-8.156:37.18,0,-20.738,-d*half,()=>phase(k,function courtEnd(){upper(10.264,2,0)}))
   }
   phase(k,court,sculpture,exhibits)
 })
 phase(k,function end(){panel.dispose();rail.dispose();sill.dispose();deck.dispose()})
}

// Small, shared set of original materials for the listening room and
// ale house. Split cold canvas work from the first walkable street.
function clubs(k){
 if(k.shared.villageClubs||typeof document==='undefined')return
 const T=k.T,r=k.rng(7318)
 let c
 const tex=k.tex(2048,1024,ctx=>{c=ctx})
 const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
 const ellipse=(x,y,a,b,col,t=0)=>{c.beginPath();c.ellipse(x,y,a,b,t,0,2*PI);c.fillStyle=col;c.fill()}
 const draw=(col,...points)=>{
   c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.closePath();c.fillStyle=col;c.fill()
 }
 const word=(s,x,y,w,font,t)=>{c.fillStyle=t;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)}
 const line=(x,y,X,Y,w,col)=>{
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 const jobs=[]
 function paint(a,b,w,h,fn){
   jobs.push(function illustration(){
     if(k.shared.villageClubs)return
     c.save();c.translate(a,b);c.beginPath();c.rect(0,0,w,h);c.clip()
     fn()
     c.restore()
   })
 }
 function haze(x,y,size,color){
   const g=c.createRadialGradient(x,y,.1,x,y,size)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
   box(x-size,y-size,2*size,2*size,g)
 }
 const brick=['#7b392e','#8e4035','#bb6252','#9e4c3f','#b96e56','#843528','#a5553f']
 const stone=['#b08d71','#857369','#51423a','#baa281','#a09080','#716456','#cfbda1','#ded0b6']
 for(let wall=0;wall<2;wall++){
  paint(512*wall,0,512,512,()=>{
    const cs=wall?brick:stone
    box(0,0,512,512,wall?'#a9867a':'#7b6650')
    for(let row=0;row<17;row++){
      const y=row*32
      let x=-42*(row%2)
      while(x<512){
       let w=wall?85.33:31+r()*124,h=wall?28:25+r()*8
       const z=wall?y:y+8*r()-3,t=cs[floor(r()*cs.length)]
       draw(t,x,z+6,x+2,z+3,x+w*.53,z+(wall?2:r()*6),x+w-5,z+1,x+w-3,z+3,x+w-4,z+h-1,x+w-8,z+h,x+5,z+h,x,z+h-2)
       line(x+5,z+4,x+w-8,z+4,1+r(),'#ffe4ca64')
       line(x+5,z+h,x+w-6,z+h-2,2.5+r()*2,'#1b0f0c52')
       if(!wall)for(let p=0;p<14;p++)ellipse(x+r()*w,z+r()*h,3+r()*19,2+r()*7,r()>.56?'#eeddb446':'#140f0f2b',r()*.411)
       x+=w
      }
    }
  })
  for(let j=0;j<2;j++)paint(512*wall,0,512,512,()=>{
    for(let n=0;n<3700;n++)box(512*r(),256*j+r()*256,r()*6+.5,1+r()*4,n%2?'#2a100e29':'#e8ebe234')
    for(let i=0;i<25;i++){
      const x=r()*512,y=256*j+r()*256,a=5+r()*41
      haze(x,y,a,wall?'#450e0a2e':r()>.35?'#ffeec1a6':'#20141498')
    }
    if(!j)return
    const light=c.createLinearGradient(0,0,0,512)
    for(let [t,s] of [[0,'#140a0ab6'],[.22,'#f6da9916'],[.69,'#b9814d03'],[1,'#1209099b']])light.addColorStop(t,s)
    box(0,0,512,512,light)
  })
 }
 paint(1024,0,304,512,()=>{
   // A clarinetist in cut paper, with deliberately loose overprint.
   box(0,0,304,512,'#ddbc82')
   ellipse(154,189,133,128,'#f8dfa6')
   const dark='#241c36',red='#ad331b'
   draw(dark,10,495,15,240,43,122,81,99,115,116,133,183,152,259,141,501)
   draw(dark,57,123,43,75,50,36,70,26,106,30,130,47,126,76,143,89,134,91,137,103,121,117,96,112)
   ellipse(93,63,67,8,'#311934',.18)
   draw('#f7ce91',95,130,129,157,127,218)
   draw(dark,89,165,133,195,204,155,216,164,151,233,58,202)
   draw(dark,128,103,138,101,247,302,232,306)
   draw(dark,240,265,249,278,278,298,224,328,236,295)
   ellipse(175,166,20,13,dark,-.51);ellipse(206,210,17,11,dark,-.36)
   for(let j=0;j<14;j++)ellipse(152+j*5.3,131+j*9.9,2.3,2.7,'#eeb271')
   draw('#eeac68',17,365,287,325,291,377,15,415)
   word('MEZZ',159,366,233,'bold 70px Georgia',red)
   word('MEZZROW',152,425,276,'bold 63px Georgia',red)
   word('WEST   VILLAGE',174,481,214,'bold 21px Arial',dark)
   for(let i=0;i<3000;i++)box(304*r(),512*r(),.9+r(),2.4,i%2?'#fff1a43d':'#190f143d')
 })
 for(let j=0;j<2;j++)paint(1328,j*256,208,256,()=>{
   box(0,0,208,256,j?'#95705f':'#c4b199')
   const dark=j?'#1f1922':'#221d1e',lit='#dccdbb'
   for(let n=0;n<23;n++)line(n*10,0,n*10-36,256,3,'#462c2e3b')
   draw(dark,28,219,11,120,25,95,56,77,81,79,99,90,129,226)
   draw(lit,52,81,86,82,91,166)
   ellipse(71,54,27,32,dark,-.34);ellipse(79,56,18,24,'#836454',-.47)
   ellipse(82,65,12,11,'#c29376');ellipse(95,52,5,7,lit)
   ellipse(76,43,36,4,dark,-.2)
   ellipse(86,52,8,6,dark);line(63,54,97,50,2,dark)
   if(!j){
     draw(dark,101,229,118,128,208,79,208,232)
     draw('#f7e9d6',84,156,207,132,207,162,88,174)
     for(let i=0;i<15;i++)line(89+i*8,156-i*1.49,92+i*8,173-i,2,dark)
     draw(dark,27,110,53,99,70,154,130,154,128,165,60,175)
     ellipse(133,157,12,7,'#aa775f')
   }else{
     ellipse(142,181,38,80,dark,.18);ellipse(142,181,34,70,'#683d31',.18)
     line(165,16,129,222,13,dark)
     for(let i=0;i<3;i++)line(164+i*2,23,128+i*2,227,1,lit)
     line(57,111,67,178,17,dark);line(65,178,133,174,15,dark)
     ellipse(136,173,12,7,lit)
   }
   for(let i=0;i<1500;i++)box(208*r(),256*r(),r()*2,2.4,i%2?'#efe7da5d':'#190f145d')
 })
 paint(1536,0,512,512,()=>{
   box(0,0,512,512,'#152324')
   for(let i=0;i<195;i++){
      const x=r()*514,y=r()*515
      const size=16+r()*74
      let a=r()*PI,v=x,u=y
      for(let t=0;t<10;t++){
        const X=v+cos(a)*size*.29,Y=u+sin(a)*size*.29
        line(v,u,X,Y,1.3+r()*2.3,i%3?'#54716364':'#dce5c657')
        a+=(r()-.5)*.85;u=Y;v=X
      }
   }
   for(let i=0;i<3575;i++)box(512*r(),512*r(),.65+r()*2,1+r()*4,i%2?'#cab19047':'#080a0865')
 })
 paint(0,512,512,512,()=>{
   box(0,0,512,512,'#17181a')
   box(0,0,512,137,'#0e4439')
   word('MEZZROW',256,64,451,'bold 93px Georgia','#f7eece')
   box(0,139,512,111,'#502c18');box(10,147,492,94,'#14231f')
   word('MEZZROW',256,196,452,'bold 89px Georgia','#dcaa58')
   for(let i=0;i<28;i++)box(11,266+i*8,491,2,'#423f41')
   for(let [s,y,fs] of [['W E L C O M E',287,25],['M E Z Z R O W',323,32],['J A Z Z   C L U B',356,24],['163 W 10 ST   •   BSMT',401,24],['DOORS  OPEN   7 PM',435,21],['TWO    SETS    NIGHTLY',469,21]])word(s,256,y,472,'bold '+fs+'px monospace','#e3ded0')
 })
 // Back bar, tuneable colours on different shelves and an inset wall mirror.
 paint(512,512,512,512,()=>{
   box(0,0,512,512,'#191616')
   for(let j=0;j<4;j++){
     const y=128*(j+1)-14
     box(0,y,512,14,'#5d392c')
     box(0,y+1,512,2,'#ebbf8c')
     box(0,y-92,512,89,j%2?'#4c3626':'#2b2222')
     for(let q=0;q<4;q++)haze(62+q*125,y-68,92,'#e29d41a0')
     const ink=['#aa713b','#934b22','#4e683a','#35332a','#93745f','#926326','#72b6af']
     const labels=['#eec19a','#f0d792','#d5c49a','#1e3730','#344643']
     for(let i=0;i<16;i++){
       const x=i*32+13+(r()-.5)*7,h=61+50*r(),w=7+5*r(),top=y-h,t=ink[floor(ink.length*r())]
       if(r()<.06)continue
       draw(t,x-w,y,x-w-1,y-h*.57,x-w*.47,top+24,x-w*.41,top+3,x+w*.4,top+3,x+w*.54,top+24,x+w,y-h*.61,x+w,y)
       box(x-w*.49,top,1.06*w,10,labels[i%5])
       box(x-w*.978,y-h*.49,w*1.92,h*.309,labels[(i+j)%5])
       box(x-.629*w,y-h*.366,w*1.16,3,'#3b251e')
       box(x-w*.92,y-h*.63,w*.239,h*.55,'#ffedba88')
       box(x+w*.55,y-h*.61,w*.32,h*.61,'#270f113d')
       box(x-3,top+8,1.9,h*.31,'#fff4d999')
       box(x-w*.95,y-6,w*1.92,3,'#44160d7c')
     }
   }
 })
 paint(1024,512,512,256,()=>{
   box(0,0,512,256,'#4b3827')
   const g=c.createLinearGradient(0,0,0,256)
   g.addColorStop(0,'#af9472');g.addColorStop(.51,'#5e483e');g.addColorStop(1,'#191719')
   box(1,1,510,254,g)
   draw('#e4cfb652',61,0,106,0,219,164,192,164)
   for(let j=0;j<5;j++){
     const x=63+101*j
     line(x+35,0,x,137,6,'#332822')
     line(0,39+j*8,512,66+j*8,3,'#1d191730')
     haze(x,103,50,'#f7c796b9');ellipse(x,103,4,3,'#fff4e1')
     ellipse(x+24,224,38,36,'#221e1e')
     ellipse(x+24,191,18,21,'#28211e')
   }
   draw('#fff0da14',284,0,298,0,437,256,408,256)
   for(let i=0;i<1400;i++)box(512*r(),r()*256,2,5*r(),i%2?'#f5d9a61b':'#150c0c1d')
 })
 paint(1024,768,512,256,()=>{
   box(0,0,512,256,'#d4c5ae')
   for(let i=0;i<112;i++){
     let x=r()*512,y=r()*256
     const n=r()*23
     for(let j=0;j<16;j++){
        let X=x+n*r(),Y=y+(r()-.5)*n
        line(x,y,X,Y,.81+r()*4,i%3?'#5f42392e':'#fffadd87');x=X;y=Y
     }
   }
   for(let i=0;i<1700;i++)box(r()*510,r()*253,r()*3,1+r()*2,i%2?'#72574524':'#ede7c732')
 })
 for(let j=0;j<2;j++)paint(1536,512+j*256,512,256,()=>{
   box(0,0,512,256,'#11141a')
   const t=j?'#be844a':'#427235'
   draw(t,0,86,512,86,512,256,0,256)
   for(let i=0;i<1000;i++)box(r()*512,29+r()*58,4,8,[ '#bbb891','#8e6652','#9e968e','#6c594d','#4a3b39','#2c2c38'][i%6])
   line(0,84,512,84,7,'#d4d5cf')
   const center=j?232:352
   c.save();c.translate(center,156);c.scale(1,.52)
   c.strokeStyle='#ebdfc7';c.lineWidth=4;c.beginPath();c.arc(0,0,76,0,2*PI);c.stroke()
   c.restore()
   line(center,84,center,256,3,'#e1dec9')
   // The moving figures and ball are drawn in the screen material.
   box(14,9,182,26,'#132343');box(18,11,43,21,'#c83924');box(103,11,43,21,'#1c5292')
   word(j?'NYC   87     CHI   82':'NYC   1     BOS   0',105,21,171,'bold 18px Arial','#fff')
 })
 phase(k,...jobs,function clubsReady(){
   if(k.shared.villageClubs){tex.dispose();return}
   const ink=new T.MeshStandardMaterial({map:tex,roughness:.79,vertexColors:true})
   const lit=new T.MeshBasicMaterial({map:tex,vertexColors:true})
   const halo=k.tex(128,128,c=>{
     const g=c.createRadialGradient(64,64,.1,64,64,64)
     for(let [x,v] of [[0,'ff'],[.17,'ad'],[.37,'67'],[.69,'25'],[1,'00']])g.addColorStop(x,'#ffffff'+v)
     c.fillStyle=g;c.fillRect(0,0,128,128)
   })
   const shade=new T.MeshBasicMaterial({map:halo,vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.69})
   shade.userData.noShadow=true
   const light=new T.MeshBasicMaterial({map:halo,vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.64,blending:T.AdditiveBlending})
   light.userData.noShadow=true
   k.shared.villageClubs={ink,lit,shade,light}
 })
}
function venueKit(k){
 const T=k.T,M=new T.Matrix4(),V=new T.Vector3(),R=new T.Euler(),tone=new T.Color(),plane=new T.PlaneGeometry(1,1)
 plane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
 const {ink,lit,shade,light}=k.shared.villageClubs||{}
 const tiles=[[0,0,512,512],[512,0,512,512],[1024,0,304,512],[1328,0,208,256],[1328,256,208,256],[1536,0,512,512],
 [0,512,512,137],[0,651,512,111],[0,762,512,262],[512,512,512,512],[1024,512,512,256],[1024,768,512,256],
 [1536,512,512,256],[1536,768,512,256]]
 function art(i,x,y,z,w,h,a=0,color=0xffffff,pitch=0,backlit=false,turn=0){
    const [u,v,W,H]=tiles[i]||[0,0,2048,1024]
    tone.set(color)
    for(let j=0;j<4;j++){
      plane.attributes.uv.setXY(j,(u+(j%2?W-2:2))/2048,1-(v+(j<2?2:H-2))/1024)
      plane.attributes.color.setXYZ(j,tone.r,tone.g,tone.b)
    }
    const mat=i===-1?shade:i===-2?light:backlit?lit:ink
    k.add(plane,mat||color,M.makeRotationFromEuler(R.set(pitch,a,turn,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 const contact=(x,z,w,d,y=.014)=>art(-1,x,y,z,w,d,0,0x180e0e,-half)
 const halo=(x,y,z,w,h,c=0xf0aa59,a=0,pitch=0)=>art(-2,x,y,z,w,h,a,c,pitch)
 function person(x,y,z,a,role='view',seat=0,look=0){
   const e=k.frame?.().elements
   if(!e||k.parent===k.scene)return
   const people=k.parent.userData.diners??=[]
   people.push([e[12]+x*e[0]+z*e[8],e[14]+x*e[2]+z*e[10],atan2(e[8],e[10])+a,e[13]+y,seat,seat>0&&role==='diner',look,['clerk','diner','vocal'].includes(role),role])
 }
 return {art,contact,halo,person}
}
function mezzrow(k,q,f){
 const B=k.box,R=k.rod,G=k.group,T=k.T,SN=0xb69984,cream=0xd2b9a1,bronze=0x81543c,paper=0xf6e0be
 const {person,art,contact,halo}=venueKit(k),{glow,stage,paint}=atlas(k)
 const D=21.393,W=2.766,H=2.932,level=-2.352,outer=.784
 // The pavement is at the top of the little iron areaway. The sill
 // under the projecting green name board is four steps below it.
 function areaway(){
   for(let s of S){
     const x=s*.908
     B(x,.392,.786,.167,1.19,1.714,SN)
     B(x,.966,.836,.18,.095,1.791,cream)
     for(let j=0;j<13;j++){
       const z=.177+j*.123
       R(x,1,z,x,1.731,z,j%4?.012:.022,iron,5)
       if(j%4===0)B(x,1.75,z,.057,.058,.057,black)
     }
     B(x,1.735,.91,.048,.051,1.548,black)
     R(s*.747,.754,.073,s*.747,1.538,1.477,.022,bronze,7)
     R(s*.747,.743,-.376,s*.747,.754,.073,.022,bronze,7)
   }
   // Each of the four treads has a lip and a narrow worn channel.
   for(let j=0;j<4;j++){
     const z=1.446-.282*j,y=outer-.196*(j+1)
     B(0,y-.062,z-.141,1.712,.124,.293,0x927969)
     B(0,y+.074,z-.012,1.693,.205,.051,0x736355)
     B(0,y+.007,z-.249,1.692,.016,.055,cream)
     for(let m of S)B(0,y+.006,z-.202+m*.021,1.68,.013,.009,iron)
   }
   B(0,-.128,-.058,1.788,.256,.882,SN)
   B(0,.305,1.598,1.724,.948,.318,SN)
   // A narrow gate next to the carved residential stoop.
   B(-.93,1.471,.971,.031,.516,1.243,0x133e31)
   for(let j=0;j<15;j++)B(-.93,1.213,.419+.079*j,.044,.048,.065,0x153e29,0,.651)
   for(let a of S)art(6,-.931+a*.02,1.488,.966,1.197,.418,a*half)
   B(-1.947,1.515,1.431,1.358,.049,.046,iron)
   B(-1.947,1.712,1.424,1.358,.048,.046,iron)
   for(let j=0;j<12;j++)B(-2.632+.116*j,1.181,1.426,.023,1.12,.028,black)
   B(-2.103,1.421,1.478,1.096,.364,.053,bronze)
   art(7,-2.103,1.421,1.511,1.04,.332)
   B(-1.318,1.157,1.575,.62,.966,.044,black,0,-.135)
   art(8,-1.318,1.16,1.604,.589,.811,0,0xffffff,-.135)
   for(let i=0;i<3;i++){
     const x=-1.394-i*.593
     B(x,.823,.756,.479,.304,.511,0x3f3633)
     boxPlants(k,x,.965,.756,.472,i+4)
   }
   const x=2.381
   for(let i=0;i<6;i++){
     const y=outer+.155*i,z=1.938-i*.271
     B(x,.201+y*.5,z-.136,1.523,max(.28,y-.457),.278,0x9e8570)
     B(x,y-.034,z-.122,1.574,.068,.297,SN)
     for(let s of S)R(x+.743*s,y,z-.161,x+.743*s,y+.741,z-.161,i?.016:.035,iron,6)
   }
   for(let s of S)R(x+.743*s,1.536,1.858,x+.743*s,2.376,.373,.024,black,7)
   B(x,1.286,.188,1.532,.573,.447,cream)
   B(1.348,1.671,.412,.513,.355,.517,0x353134)
   boxPlants(k,1.348,1.848,.412,.513,121)
   contact(-2.04,.983,2.49,2.153,.809)
 }
 function elevation(){
   // Pink brownstone rustication, incised garland panel, lintels,
   // heavy entrance surround and transom above the private stair.
   for(let s of S){
     const x=s*2.264
     B(x,2.18,.049,2.655,5.017,.131,0x826655)
     for(let j=0;j<10;j++)for(let t=0;t<2;t++){
       const u=x-.669+1.33*t,y=.683+j*.421
       B(u,y,.119,1.312,.404,.111,[0xb29783,0xb79782,0xaa8c76,0xad907b,0x9c816c][(3*j+t+(s>0?2:0))%5])
     }
   }
   B(0,3.517,.047,1.899,2.266,.145,SN)
   for(let j=0;j<3;j++)B(0,2.472+.086*j,.134,1.98+.055*j,.089,.209+.034*j,cream)
   for(let side of S){
     const x=side===-1?-1.976:.056
     B(x,3.528,.172,1.613,1.801,.146,cream)
     B(x,3.533,.221,1.45,1.67,.125,0x452f2c)
     paint(side<0?11:13,x,3.54,.296,1.379,1.595)
     for(let s of S)B(x+s*.717,3.566,.315,.044,1.69,.053,bronze)
     B(x,4.487,.244,1.786,.159,.291,cream)
     B(x,2.607,.264,1.701,.143,.266,cream)
     B(x,2.319,.146,1.46,.365,.218,0x896e58)
     for(let j=0;j<14;j++){
        const a=PI*j/13,x0=x+.62*cos(a),y=2.376-.163*sin(a)
        B(x0,y,.284,.165,.071,.111,SN,0,0,.389*cos(a))
        B(x0,y-.021,.321,.139,.039,.064,cream,0,0,.538*cos(a))
     }
   }
   const x=2.381
   B(x,3.077,.208,1.403,3.053,.151,0x402825)
   B(x,3.037,.315,1.216,2.91,.077,0x754130)
   for(let j=0;j<2;j++){
      const u=x+(j-.5)*.56
      B(u,2.069,.363,.446,.821,.042,0x593128)
      B(u,3.247,.367,.414,1.261,.043,0x2f3436)
      B(u,3.225,.406,.038,1.284,.062,bronze)
      B(u,2.621,.436,.259,.088,.043,gold)
   }
   B(x,4.207,.369,1.073,.377,.049,0x273137)
   B(x,4.569,.305,1.881,.198,.407,cream)
   for(let d of S){
     const u=x+.756*d
     B(u,3.054,.264,.225,2.889,.268,SN)
     for(let i=-1;i<=1;i++)B(u+i*.059,3.156,.407,.031,1.833,.063,cream)
     for(let y of [1.733,4.171,4.379])B(u,y,.324,.387,.175,.374,cream)
   }
   // Hinged oak door standing open. The corner lamp is mounted high
   // enough that its support clears the way down.
   B(0,2.323,.239,1.876,.296,.24,0x754632)
   art(7,0,2.331,.369,1.398,.229)
   for(let s of S){
      B(.812*s,1.093,.181,.144,2.346,.244,bronze)
      B(.739*s,1.083,.24,.047,2.289,.114,gold)
   }
   G(-.719,0,.196,1.531,()=>{
     B(.632,1.047,0,1.267,2.116,.069,0x784431)
     for(let i=0;i<3;i++)B(.245+.386*i,.622,.052,.344,.942,.078,0x663729)
     B(.622,1.571,.066,1.109,.648,.042,0x273438)
     art(6,.629,1.571,.091,1.051,.433)
     R(1.168,.764,.128,1.168,1.067,.128,.023,gold)
   })
   B(.847,2.141,.461,.039,.035,.475,iron)
   B(.847,2.072,.623,.078,.138,.073,black)
   B(.847,1.778,.623,.193,.336,.186,glow)
   for(let y of [1.602,1.956])B(.847,y,.623,.244,.051,.211,iron)
   for(let s of S)for(let t of S)B(.847+.093*s,1.777,.623+.091*t,.017,.328,.019,black)
   halo(.847,1.781,.746,1.021,1.137)
 }
 function stairs(){
   B(0,2.026,-2.169,1.922,.251,4.834,0x755c46)
   for(let s of S){
      B(s*.903,-.118,-2.349,.131,4.965,5.051,0xb59472)
      B(s*1.798,.401,-.062,1.898,5.774,.204,0x705140)
      R(s*.716,.733,-.404,s*.716,-1.606,-4.014,.022,gold,6)
      for(let j=0;j<4;j++){
        const z=-1.169-j*.878,y=.931-.401*j
        B(s*.801,y,z,.089,.787,.605,black)
        B(s*.751,y,z,.018,.709,.533,0xf0dfc5)
        art(2+(j+(s<0?1:2))%3,s*.737,y,z,.433,.636,-s*half,0xbba489,0,true)
      }
   }
   for(let j=0;j<12;j++){
      const y=-(j+1)*.196,z=-.444-.303*j
      B(0,y-.107,z-.148,1.775,.213,.345,bronze)
      B(0,y+.077,z-.014,1.766,.202,.067,0x5e3221)
      B(0,y+.012,z-.236,1.764,.026,.064,stage)
   }
   for(let j=0;j<3;j++){
      const y=1.872-.573*j,z=-.928-1.414*j
      R(0,1.996,z,0,y,z,.014,iron,5)
      B(0,y,z,.216,.112,.215,glow)
      halo(0,y-.066,z,.853,.591)
   }
   B(0,.928,-4.503,1.969,2.029,.191,0x94755a)
   B(0,.427,-4.381,1.541,.621,.095,black)
   art(7,0,.427,-4.321,1.443,.367,0,0xffffff,0,true)
 }
 phase(k,areaway,elevation,stairs)
 G(0,level,0,0,()=>{
   phase(k,shell,bar,chairs,stageSet,piano,guitar)
 })
 function shell(){
   B(0,-.129,-D*.5,5.681,.259,D+.117,0x38261d)
   for(let j=0;j<7;j++){
     const d=(D-4.19)/7
     art(5,0,.006,-4.19-(j+.5)*d,5.41,d+.002,0,0xe8dcbb,-half)
   }
   B(0,H+.083,-12.996,5.842,.191,17.226,0xceb393)
   for(let s of S){
     B(s*W,H*.5,-D*.5,.158,H+.166,D+.136,s<0?0xc3a88b:0x996143)
     B(s*(W-.117),.138,-D*.5,.081,.289,D+.032,0x513127)
     B(s*(W-.178),.305,-D*.5,.051,.084,D+.068,0x916548)
   }
   B(0,H*.5,-D,5.557,H+.149,.212,0x574538)
   B(0,3.116,-12.973,5.839,.229,17.191,0x5a341a)
   for(let s of S)B(s*1.787,2.994,-2.167,1.836,.252,4.724,0x634634)
   for(let j=0;j<11;j++){
     const z=-4.622-j*1.476
     B(2.642,1.621,z,.078,2.516,1.459,j%3?0xc28756:0xb77848)
     for(let t=-4;t<=4;t++)B(2.593,1.626,z+t*.157,.037,2.511,.018,0x955837)
   }
   for(let z of [-7.293,-10.772,-14.583,-18.232]){
     B(2.553,2.59,z,.113,.347,1.41,0xcac3b6)
     for(let j=0;j<5;j++)B(2.486,2.453+j*.044,z,.029,.029,1.269,0x574633)
     B(2.469,2.594,z+.487,.018,.022,.021,glow)
     halo(2.446,1.464,z,4.678,3.029,0x7e4928,-half)
   }
   for(let j=0;j<4;j++){
     const z=-13.042-1.745*j
     halo(.126,.012,z,4.316,2.381,0x653e2b,0,-half)
   }
   // The far wall of the piano room changes from uneven fieldstone
   // to the brick flue. Deep reveals around the framed mirror.
   art(0,-.916,1.506,-21.271,3.568,3.062,0,0xd4b292)
   art(1,1.806,1.489,-21.273,1.912,3.04,0,0xcaa29e)
   for(let x of [.858,2.219]){
     B(x,1.434,-21.167,.218,2.886,.262,0xa87966)
     B(x,1.485,-21.016,.262,2.86,.093,0xa87b64)
     halo(x,1.364,-20.953,1.65,3.867,0xcb265b)
   }
   B(-.244,2.109,-21.147,1.751,1.21,.211,0x2a201a)
   B(-.244,2.109,-21.032,1.661,1.116,.061,bronze)
   art(10,-.244,2.109,-20.991,1.603,1.026)
   for(let [x,y,tile,w,h] of [[-1.907,1.906,2,.864,1.416],[1.548,1.922,3,.771,.961]]){
     B(x,y,-21.131,w+.117,h+.118,.122,0x241f1e)
     B(x,y,-21.063,w+.058,h+.057,.021,paper)
     art(tile,x,y,-21.041,w,h,0,tile===2?0xffe9ca:0xffb2a3,0,true)
   }
   B(1.077,2.698,-13.018,.411,.416,17.138,0xb69882)
   B(1.174,2.487,-13.018,.651,.072,17.17,0xe1c2a1)
   R(1.846,2.593,-4.831,1.846,2.593,-21.16,.127,0xb69c88,12)
   for(let z of [-7.838,-10.217,-14.699,-18.565,-20.731])R(1.846,2.593,z,1.846,2.593,z+.057,.148,0x927c70,12)
   // The cast post keeps the centre aisle open.
   for(let z of [-11.987,-16.617]){
     R(1.081,0,z,1.081,2.526,z,.067,iron,10)
     R(1.081,2.384,z,1.081,2.457,z,.107,black,10)
     R(1.081,.011,z,1.081,.134,z,.112,black,10)
     contact(1.081,z,.665,.531)
   }
   for(let j=0;j<6;j++){
     const z=-5.534-j*2.227
     R(-.678,H-.021,z,-.678,H-.069,z,.125,0x836747,10)
     R(-.678,H-.079,z,-.678,H-.126,z,.079,glow,8)
     halo(-.678,H-.122,z,1.429,1.252,0xe19e4e,0,half)
     halo(-.678,H-.137,z,1.382,.854,0xc37834)
     if(j<3)continue
     halo(-2.621,1.377,z,3.738,2.679,0x744628,half)
   }
   for(let z of [-7.228,-13.265,-17.818,-19.939]){
     B(-.813,2.887,z,3.479,.069,.067,0x443628)
     for(let j=0;j<5;j++){
        const x=-2.375+j*.775
        R(x,2.88,z,x,2.786,z,.017,black)
        R(x,2.808,z,x+.021,2.619,z-.113,.059,0x3d342e,8)
        R(x+.022,2.626,z-.112,x+.026,2.604,z-.131,.052,j%2?stage:glow,8)
        halo(x,2.588,z-.153,.526,.441,j%2?0x9a5124:0xa96732)
     }
   }
 }
 function bar(){
   const start=-6.036,end=-11.976,A=(start+end)*.5,length=start-end
   B(-2.506,1.429,A,.247,2.834,length,0x362720)
   for(let j=0;j<3;j++){
      const z=start-.981-1.954*j
      art(9,-2.377,1.918,z,1.823,1.659,half,0xe6ba9e,0,true)
      for(let i=0;i<4;i++){
        const y=1.113+i*.409
        B(-2.383,y,z,.213,.027,1.832,bronze)
        B(-2.274,y+.014,z,.015,.017,1.814,stage)
      }
      B(-2.364,1.856,z+.919,.259,1.928,.07,0x43271f)
      halo(-2.206,1.916,z,2.029,2.294,0xb24c25,half)
   }
   B(-1.493,.528,A,.457,1.056,length,0x623827)
   B(-1.493,.104,A,.511,.179,length+.052,0x40271b)
   B(-1.493,1.064,A,.693,.096,length+.122,0x96603b)
   B(-1.128,1.077,A,.053,.088,length+.129,0x532c1c)
   B(-1.171,1.104,A,.058,.019,length+.131,gold)
   R(-1.012,.171,start,-1.012,.171,end,.026,gold)
   for(let s=0;s<=13;s++){
      const z=start-s*length/13
      B(-1.235,.561,z,.057,.867,.061,0x875334)
      if(!(s%3))R(-1.215,.171,z,-1.01,.171,z,.019,bronze)
   }
   for(let j=0;j<5;j++){
     const z=-6.655-j*1.167
     R(-1.531,2.926,z,-1.531,2.11,z,.013,black,5)
     R(-1.531,2.208,z,-1.531,2.032,z,.133,0x7a4521,10)
     R(-1.531,2.031,z,-1.531,1.985,z,.108,glow,10)
     B(-1.461,1.14,z,.224,.047,.221,0x391d11)
     R(-1.46,1.166,z,-1.461,1.276,z,.054,stage)
     halo(-1.531,1.964,z,.82,.86)
     halo(-1.461,1.254,z,.574,.542,0xa04218)
     if(j%2)continue
     R(-.844,.011,z,-.844,.67,z,.046,black,8)
     R(-.844,.011,z,-.844,.044,z,.196,black,10)
     R(-.844,.668,z,-.844,.767,z,.218,0x3f211c,11)
     contact(-.844,z,.832,.826)
     person(-.844,0,z,-half,'diner',.769)
   }
   for(let j=0;j<5;j++){
     let z=-8.609-.138*j
     R(-1.587,1.127,z,-1.587,1.412,z,.036,gold,7)
     R(-1.718,1.391,z,-1.546,1.391,z,.036,bronze,7)
     R(-1.557,1.44,z,-1.576,1.625,z,.026,j%2?0x412524:paper,7)
   }
   person(-2.014,0,-8.945,half,'clerk')
 }
 function chairs(){
   const chair=(x,z,a,busy)=>{
     G(x,0,z,a,()=>{
       B(0,.432,0,.429,.078,.409,0x472b20)
       for(let s of S){
          R(s*.168,.013,-.192,s*.164,.861,-.241,.024,0x492d22,6)
          R(s*.178,.016,.176,s*.158,.419,.157,.024,0x3c231a,6)
          B(0,.712+s*.108,-.223,.375,.093,.053,0x573223)
       }
       contact(0,0,.777,.777)
       if(busy)person(0,0,0,0,'view',.474)
     })
   }
   const table=(x,z)=>{
      contact(x,z,1.254,1.012)
      R(x,.013,z,x,.056,z,.213,black,10)
      R(x,.037,z,x,.707,z,.039,iron,8)
      R(x,.689,z,x,.744,z,.39,0xb5957f,20)
      const top=new T.CircleGeometry(.383,20)
      top.rotateX(-half)
      // Marble uses the lower-half tile of the painted reflection cell.
      const uv=top.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setXY(j,(1026+uv.getX(j)*508)/2048,(2+uv.getY(j)*252)/1024)
      const color=new T.Float32BufferAttribute(new Float32Array(3*uv.count),3)
      for(let j=0;j<uv.count;j++)color.setXYZ(j,.857,.816,.736)
      top.setAttribute('color',color)
      k.add(top,k.shared.villageClubs?.ink||paper,new T.Matrix4().makeTranslation(x,.75,z));top.dispose()
      R(x,.751,z,x,.893,z,.043,glow,10)
      R(x,.748,z,x,.764,z,.06,bronze)
      halo(x,.851,z+.046,.467,.496)
      halo(x,.756,z,.771,.715,0xd26f27,0,-half)
      for(let s of S){
        B(x+s*.199,.758,z+.052,.133,.017,.161,0x412820)
        R(x+s*.199,.767,z+.052,x+s*.199,.879,z+.052,.034,s>0?0x874729:0x927353,8)
        R(x+s*.199,.881,z+.052,x+s*.199,.893,z+.052,.036,paper,8)
      }
   }
   for(let i=0;i<3;i++){
     const z=-6.823-i*1.942
     table(1.918,z)
     chair(1.893,z+.59,PI+.117,i!==0)
     chair(1.866,z-.576,-.114,i===0)
   }
   for(let s of S)for(let j=0;j<3;j++){
      const z=-12.947-j*1.85,x=s*(1.662+.043*cos(3*j))
      table(x,z)
      chair(x+s*.521,z+.183,-s*1.992,j!==1||s<0)
      chair(x-s*.183,z+.598,-s*2.91,(j+s)%2!==0||s>0)
   }
 }
 function stageSet(){
   B(0,.069,-19.776,5.299,.14,3.032,0x683c28)
   B(0,.143,-19.767,5.213,.021,3.006,0x373228)
   B(0,.099,-18.252,5.301,.048,.041,0xab8d61)
   for(let t of [-2.101,2.149]){
     B(t,2.569,-20.046,.583,.532,.414,0x7e4e30)
     B(t,2.569,-19.818,.468,.447,.052,0x352721)
     R(t,2.569,-19.781,t,2.569,-19.747,.184,0x1b191a,12)
     R(t,2.569,-19.744,t,2.569,-19.727,.089,0x584432,12)
     B(t,2.831,-20.081,.204,.246,.311,iron)
   }
   for(let j=0;j<3;j++){
     let t=2.175+j*2*PI/3
     R(.512,.422,-18.813,.512+cos(t)*.266,.166,-18.813+sin(t)*.266,.011,black,5)
   }
   R(.512,.257,-18.813,.512,1.453,-18.813,.013,iron)
   R(.512,1.401,-18.813,-.138,1.663,-19.111,.012,iron)
   R(-.132,1.66,-19.106,-.258,1.602,-19.271,.027,black)
   R(-.252,1.606,-19.264,-.329,1.563,-19.36,.033,0x746459)
   halo(.121,1.996,-20.944,2.535,2.296,0xd29a4c)
   halo(-1.996,1.113,-20.894,1.96,3.662,0x9f551e)
   halo(2.491,1.275,-20.597,4.832,3.821,0xc52731,-half)
   halo(1.862,2.468,-20.724,2.891,1.762,0x9b1445,0,half)
   halo(2.221,.159,-19.928,4.056,2.651,0xae1e27,0,-half)
   B(-1.933,1.984,-18.638,.189,.169,.192,black,0,.581)
   R(-1.933,2.868,-18.638,-1.933,2.011,-18.638,.013,black)
 }
 function piano(){
   G(-.452,.159,-19.868,-1.477,()=>{
     person(0,0,1.636,PI,'keys',.493)
     const lacquer=0x17141a,brass=0xb17d44,reflection=0x523937
     contact(0,0,3.821,3.418,.006)
     // The room is narrow. The long cheek and opened lid face the
     // audience, with the player seated against the masonry on the left.
     const shape=new T.Shape()
     shape.moveTo(-.788,-.924)
     shape.lineTo(-.788,1.149)
     shape.bezierCurveTo(-.768,1.714,.229,1.668,.247,1.03)
     shape.bezierCurveTo(.267,.157,.795,.251,.795,-.252)
     shape.lineTo(.795,-.924)
     shape.closePath()
     for(let i=0;i<3;i++){
       const d=[.264,.021,.042][i],y=[.684,.946,.977][i]
       const g=new T.ExtrudeGeometry(shape,{depth:d,curveSegments:10,bevelEnabled:false})
       g.rotateX(-half)
       if(i===2){
         g.translate(.788,0,0);g.rotateZ(.671);g.translate(-.788,y,0)
       }else g.translate(0,y,0)
       k.add(g,[lacquer,0x925423,0x1f171d][i]);g.dispose()
     }
     for(let [x,z] of [[-.698,.783],[.697,.786],[-.31,-1.312]]){
       B(x,.394,z,.083,.653,.124,lacquer)
       R(x,.074,z,x,.146,z,.066,gold,7)
       R(x-.044,.042,z,x+.044,.042,z,.046,iron,8)
       B(x,.662,z,.111,.103,.172,reflection)
       B(x+.043,.416,z,.009,.389,.067,0x3f2d2b)
     }
     for(let j=0;j<36;j++){
       let x=-.631+.034*j,t=j<21?-1.146:-.732+(j-22)*.064
       R(x,.987,.786,x-.078,.986,t,.0034,0xcda25a,4)
     }
     R(.613,.968,.35,.347,1.901,.35,.019,brass,6)
     R(-.787,.963,.93,-.787,.963,-1.036,.016,brass,6)
     R(-.787,1.008,.936,.457,1.998,.936,.012,0x72534b,5)
     R(.792,.899,.922,.792,.899,.228,.013,0x9c6454,5)
     R(.044,1.668,.811,.061,1.686,.747,.014,0xbf9655,5)
     R(-.317,1.04,.827,.315,1.04,.827,.009,brass,5)
     halo(-.075,1.546,.588,1.03,.661,0x61372a,0,-2.225)
     for(let j=0;j<5;j++){
       const x=-.728+.036*j,y=.996+(x+.788)*.794
       R(x,y,-1.063,x,y,.941,.008,j<2?0x483c30:0x382f26,5)
     }
     B(0,.718,1.031,1.593,.068,.279,lacquer)
     B(0,.688,1.156,1.593,.026,.046,reflection)
     B(0,.881,.942,1.544,.181,.046,lacquer)
     B(0,.886,.969,.271,.023,.011,brass)
     for(let j=0;j<52;j++){
        const x=(j-25.5)*.0284
        B(x,.769,1.018,.027,.027,.248,paper)
        if(j<51&&[0,2,3,5,6].includes(j%7))B(x+.0142,.797,.975,.018,.038,.148,black)
     }
     B(0,1.128,.812,.679,.319,.052,black,0,-.34)
     for(let s of S){
       B(.766*s,.799,1.023,.068,.139,.286,lacquer)
       B(.266*s,.236,1.481,.047,.461,.049,black)
       B(.266*s,.236,1.795,.047,.461,.049,black)
       B(.142*s,1.133,.844,.279,.324,.014,paper,0,-.34)
       for(let i=0;i<8;i++){
         const y=1.262-.033*i
         B(.142*s,y,.852-.348*(y-1.132),.221,.007,.005,0x665a46,0,-.34)
       }
       B(.076*s,.404,.671,.039,.563,.034,lacquer)
     }
     B(0,.139,.671,.317,.086,.072,lacquer)
     for(let i=-1;i<=1;i++)B(.071*i,.084,.727,.039,.05,.149,brass)
     B(0,.436,1.636,.738,.113,.432,black)
     halo(.793,.827,.653,.624,.214,0x754538,half)
     halo(.798,.881,.585,.701,.019,0xaa6756,half)
   })
 }
 function guitar(){
   const metal=0x92887d
   G(1.693,.154,-19.291,-.296,()=>{
     const shape=new T.Shape()
     shape.moveTo(0,0)
     shape.bezierCurveTo(-.333,0,-.284,.21,-.171,.296)
     shape.bezierCurveTo(-.071,.367,-.276,.461,-.117,.564)
     shape.bezierCurveTo(-.038,.621,.086,.614,.167,.548)
     shape.bezierCurveTo(.242,.462,.056,.377,.163,.291)
     shape.bezierCurveTo(.318,.166,.286,0,0,0)
     for(let i=0;i<3;i++){
       const g=new T.ExtrudeGeometry(shape,{depth:[.095,.022,.009][i],curveSegments:7,bevelEnabled:false})
       const u=[1,.967,.913][i]
       g.scale(u,u,1);g.translate(0,.104+(1-u)*.328,i===0?-.04:i===1?.054:.077)
       k.add(g,[0x481d16,0xe6aa58,0x94441c][i]);g.dispose()
     }
     B(0,.938,.023,.081,.748,.091,0x4e2a22)
     B(0,.892,.079,.078,.761,.043,0x251a1b)
     B(0,1.364,.032,.131,.198,.062,0x2e2221)
     for(let j=0;j<18;j++){
       const y=.570+.019*j+.00112*j*j
       B(0,y,.102,.079,.006,.006,paper)
     }
     for(let j=0;j<6;j++){
       R(-.031+.012*j,.311,.115,-.03+.012*j,1.289,.113,.0022,0xe4d9b1,4)
       R(0,1.303+.054*(j%3),.039,j<3?.095:-.095,1.303+.054*(j%3),.039,.011,paper,6)
     }
     for(let s of S){
       B(0,.342+s*.069,.098,.133,.064,.032,metal)
       B(.131*s,.356,.091,.024,.142,.013,0x291919,0,0,s*.297)
       B(.117*s,.412,.095,.019,.067,.012,0x2e211d,0,0,-s*.76)
       R(0,.228,-.061,.141*s,.016,.149,.012,iron,5)
       R(0,.224,-.06,.137*s,.018,-.201,.012,iron,5)
     }
     B(0,.269,.1,.156,.036,.043,black)
     B(0,.189,.102,.11,.05,.037,0x684735)
     halo(0,.416,.127,.396,.494,0xb5521e)
   })
   B(1.342,.513,-20.391,.639,.676,.369,0x221a1c)
   B(1.342,.429,-20.191,.598,.448,.038,0x45413b)
   for(let j=0;j<5;j++)R(1.182+.075*j,.736,-20.193,1.182+.075*j,.736,-20.159,.019,metal,6)
   R(2.279,.174,-18.884,2.279,.983,-18.884,.017,iron,6)
   B(2.279,1.034,-18.884,.581,.379,.033,black,-.487,-.448)
 }
}

// The two screens carry original miniature sports animations, driven by
// the existing world clock. They use a single material and no video.
function pubMaterials(k){
 if(k.shared.christopherPub)return k.shared.christopherPub
 const T=k.T
 const sign=k.tex(1024,512,c=>{
    const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
    const word=(s,x,y,w,sz,t='#eeddb4',face='Georgia')=>{c.font='bold '+sz+'px '+face;c.fillStyle=t;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)}
    box(0,0,1024,512,'#2d2224')
    box(0,0,520,342,'#322a23')
    box(10,10,500,322,'#dfcfab')
    word('BARROW   STREET',260,66,468,51,'#3c2920')
    word('ALE   HOUSE',260,281,413,57,'#362620')
    c.beginPath();c.moveTo(182,121);c.lineTo(312,121);c.lineTo(318,249);c.lineTo(179,249);c.closePath();c.fillStyle='#996326';c.fill()
    box(197,129,101,109,'#cd912e')
    for(let i=0;i<4;i++)box(201+26*i,141,6,90,'#efc44f')
    c.beginPath();c.arc(309,183,36,-half,half);c.lineWidth=15;c.strokeStyle='#82522c';c.stroke()
    for(let i=0;i<8;i++){
       c.beginPath();c.arc(181+i*18,129-9*sin(i),19,0,PI*2);c.fillStyle='#f7efda';c.fill()
    }
    box(522,0,102,512,'#291713')
    box(526,4,94,504,'#99754a')
    box(529,7,88,499,'#3d291d')
    for(let j=0;j<8;j++)word('ALEHOUSE'[j],573,43+j*58+(j>=3?13:0),62,57,'#f4c574')
    box(626,0,398,512,'#58402a');box(641,14,367,483,'#26251e')
    word('BARROW ST.',826,61,313,48)
    word('ON TAP',826,124,291,53,'#cf984c')
    const entries=['PALE ALE','PILSNER','BROWN ALE','WEST COAST IPA','DRY STOUT','CIDER','LAGER']
    for(let i=0;i<entries.length;i++)word(entries[i],820,188+i*38,314,27,'#f4e8cb','Arial')
    word('WEST  VILLAGE',821,467,324,21,'#dbb685','Georgia')
    box(0,343,520,169,'#392329')
    box(6,348,504,157,'#ad8641')
    box(12,354,493,145,'#1c2a26')
    word('15 • BARROW',263,408,462,65)
    word('ALE   HOUSE',263,469,401,33,'#e5ac52')
 })
 const ink=new T.MeshStandardMaterial({map:sign,roughness:.798})
 const warm=new T.MeshBasicMaterial({map:sign})
 const glass=new T.MeshStandardMaterial({map:k.shared.villageClubs?.ink.map,transparent:true,depthWrite:false,opacity:.32,roughness:.211,metalness:.17})
 const tv=new T.MeshBasicMaterial({map:k.shared.villageClubs?.ink.map})
 tv.userData.noShadow=glass.userData.noShadow=true
 tv.customProgramCacheKey=()=> 'west-village-game-1'
 tv.onBeforeCompile=g=>{
   g.uniforms.leagueTime=k.time||{value:0}
   g.fragmentShader='uniform float leagueTime;\n'+g.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 bfield=vec2(vMapUv.x-.75,.5-vMapUv.y)*4.;
     float bside=step(1.,bfield.y);
     bfield.y-=bside;
     float btime=leagueTime*(1.+.27*bside);
     float bstride=sin(btime*.795);
     for(int bindex=0;bindex<10;bindex++){
       float tt=float(bindex),reg=mod(tt,2.);
       float height=.42+.093*mod(floor(tt*.5),5.)+.044*cos(tt*2.6+btime);
       float xx=.25+.4*reg+.19*sin(tt*17.+btime*.59)+bstride*.084;
       vec2 bq=(bfield-vec2(xx,height))*vec2(2.,1.);
       float sk=.008*sin(btime*13.+tt*3.);
       if(abs(bq.x)<.077&&abs(bq.y)<.145){
         float bfade=clamp((height-.28)*1.2+.37,.51,1.);
         bq/=bfade;
         vec3 jersey=mix(vec3(.88,.82,.68),vec3(.812,.033,.016),reg);
         if(length((bq-vec2(.0,.115))*vec2(.5,1.))<.018)diffuseColor.rgb*=.58;
         if(abs(abs(bq.x)-(.012+sk*7.*bq.y))<.008&&bq.y>.038&&bq.y<.106)diffuseColor.rgb=vec3(.34,.14,.06);
         if(max(abs(bq.x)-.022,abs(bq.y-.03)-.022)<0.)diffuseColor.rgb=vec3(.016,.023,.053);
         if(length(bq-vec2(.0,-.063))<.018)diffuseColor.rgb=vec3(.33,.125,.054);
         if(abs(bq.x)<.023&&abs(bq.y+.016)<.033)diffuseColor.rgb=jersey;
         if(abs(bq.y+.02+sk*65.*bq.x)<.01&&abs(bq.x)<.057)diffuseColor.rgb=jersey*.87;
       }
     }
     vec2 ball=vec2(.48+.237*sin(btime*.74),.691-.121*abs(sin(3.8*btime)));
     if(length((bfield-ball)*vec2(2.,1.))<.022)diffuseColor.rgb=mix(vec3(.98),vec3(1.,.27,.038),bside);
     diffuseColor.rgb*=.941+.057*sin(bfield.y*377.+btime);
   `)
 }
 return k.shared.christopherPub={ink,warm,glass,tv}
}

function tavern(k,q,f){
 const T=k.T,B=k.box,R=k.rod,G=k.group,P=k.plane
 const {art,contact,halo,person}=venueKit(k),{stage,glow}=atlas(k)
 const {ink,warm,glass,tv}=pubMaterials(k)
 const cream=0xdacba8,cherry=0x482716,walnut=0x603e2d,oak=0x906342,chrome=0xc6aba1,brick=0x96705a,maroon=0x612924
 const D=14.612,W=3.225,H=3.469
 const plane=new T.PlaneGeometry(1,1),M=new T.Matrix4(),V=new T.Vector3(),E=new T.Euler()
 function image(tile,x,y,z,w,h,a=0,pitch=0,bright=true){
   const [u,v,U,VV]=[[0,0,520,342],[522,0,102,512],[626,0,398,512],[0,343,520,169],
   [1536,512,512,256],[1536,768,512,256],[1024,512,512,256]][tile]
   const width=tile<=3?1024:2048,height=width/2
   for(let j=0;j<4;j++)plane.attributes.uv.setXY(j,(u+(j%2?U-2:2))/width,1-(v+(j<2?2:VV-2))/height)
   k.add(plane,tile===6?glass:tile>=4?tv:bright?warm:ink,M.makeRotationFromEuler(E.set(pitch,a,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function tvSet(x,y,z,a,game,w,incline=-.168){
   G(x,y,z,a,()=>{
     B(0,0,0,w+.079,w*.561+.096,.088,black,0,incline)
     image(game?5:4,0,0,.058,w,w*.56,0,incline)
     B(w*.431,-w*.275-.031,.058-.272*w*sin(incline),.034,.009,.013,glow)
     B(0,.019,-.185,.159,.187,.342,iron)
   })
 }
 function arch(x,y,z,r,h,b,tone,ring){
   // Rise from the spring line. The curved fanlight remains recessed.
   let path=new T.Shape()
   path.moveTo(x-r,y)
   path.bezierCurveTo(x-r,y+h*1.335,x+r,y+h*1.335,x+r,y)
   path.lineTo(x-r,y)
   const shape=new T.ShapeGeometry(path,18)
   k.add(shape,tone,M.makeTranslation(0,0,z));shape.dispose()
   let prev=null
   for(let j=0;j<=20;j++){
      const a=PI*(.5+j/20),u=x+sin(a)*r,v=y-cos(a)*h
      if(prev)R(prev[0],prev[1],z+.013,u,v,z+.013,b,ring,6)
      prev=[u,v]
   }
 }
 function facade(){
   const light=0xc19e82,dark=0x502d23
   // A three-bay carriage front below a continuous brick corbel table.
   for(let d of S){
     B(d*2.319,.174,.101,2.734,.73,.256,brick)
     B(d*2.319,.538,.144,2.718,.106,.307,0x654535)
     B(d*3.259,1.977,.098,.724,4.536,.206,brick)
     B(d*1.158,1.962,.098,.528,4.551,.206,brick)
   }
   B(0,3.437,.032,7.306,1.896,.17,brick)
   for(let i=0;i<41;i++){
      const y=.105+.102*i
      if(y>3.57){B(0,y,.167,7.255,.099,.119,i%2?0xa57b61:0x9c7459);continue}
      for(let d of S){
        B(d*3.323,y,.199,.648,.097,.092,i%2?0x9f775b:0xa27e64)
        B(d*1.205,y,.199,.449,.097,.092,i%2?0x986f58:0x9f755b)
      }
   }
   for(let j=0;j<35;j++)B(-3.54+.208*j,3.962,.266,.137,.223,.161,0x90674e)
   for(let [y,d,h] of [[3.8,.125,.074],[4.061,.178,.085],[4.159,.183,.069],[4.241,.259,.108],[4.33,.437,.129]])B(0,y,.296,7.347,h,d,light)
   for(let i=-1;i<=1;i++){
      const x=i*2.222,r=i?.755:.89,Y=2.454
      arch(x,Y,.163,r,r,.077,0x2f2926,0x7d503f)
      for(let j=0;j<16;j++){
        const a=(j+.5)*PI/16
        B(x-(r+.122)*cos(a),Y+(r+.122)*sin(a),.277,(r+.123)*.191,.229,.127,i===0?0xb98b67:j%4!==1?0x986b4d:0xb38b6a,0,0,half-a)
      }
      for(let t of S){
         B(x+t*(r+.015),Y*.5,.238,.113,Y+.021,.209,dark)
         B(x+t*(r+.018),.119,.271,.157,.267,.257,0x573934)
         B(x+t*(r-.043),Y*.5,.216,.027,Y,.198,oak)
      }
      B(x,Y,.281,r*2+.126,.121,.181,dark)
      for(let j=1;j<8;j++){
        const y=(j/8)*r
        B(x,y+Y,.183,2*Math.sqrt(max(.011,r*r-y*y))-.068,.026,.041,0x5c5147)
      }
      if(!i)continue
      for(let t of S){
        B(x+t*.345,1.435,.212,.041,1.836,.077,0x35241e)
        B(x+t*.351,.969,.266,.656,.612,.125,0x4f3326)
        B(x+t*.351,.967,.334,.519,.467,.042,0x624237)
        B(x+t*.351,1.304,.219,.673,.051,.071,oak)
      }
      B(x,1.447,.221,.079,1.835,.095,dark)
      B(x,2.196,.217,r*2,.065,.088,dark)
      image(6,x,1.548,.182,1.443,1.834)
      B(x,1.831,.084,1.376,.116,.091,oak)
      tvSet(x,2.46,.608,-i*.171,i>0,.908,-.353)
   }
   B(0,-.107,.284,1.962,.214,.837,0x756559)
   B(0,-.182,.763,1.955,.112,.182,0x73645c)
   B(0,.008,.597,1.834,.017,.037,cream)
   // Folded-open leaves with brass portholes.
   for(let d of S){
     G(d*.857,0,.182,-d*1.54,()=>{
       const u=-d*.396
       B(u,1.14,0,.811,2.284,.073,0x241d1a)
       B(u,.575,.063,.659,.958,.087,0x392920)
       R(u,1.592,.04,u,1.592,.099,.229,gold,20)
       R(u,1.592,.1,u,1.592,.109,.201,0x3f4d48,20)
       R(-d*.712,.781,.121,-d*.712,1.173,.121,.023,gold)
     })
     const x=d*1.19
     B(x,1.837,.437,.189,.343,.163,stage)
     B(x,2.03,.453,.264,.074,.248,black)
     B(x,1.628,.453,.218,.062,.213,iron)
     for(let t of S)B(x+t*.094,1.824,.541,.021,.354,.022,iron)
     halo(x,1.826,.577,.858,.976)
   }
   image(3,0,2.815,.298,.907,.298)
   B(1.256,4.357,.961,.079,.077,1.841,black)
   B(1.256,3.31,1.228,.144,1.849,.414,black)
   for(let s of S)image(1,1.256+s*.077,3.313,1.228,.387,1.798,s*half)
   B(-1.219,3.691,.937,.075,.076,1.604,black)
   B(-1.219,3.169,1.139,.124,.785,1.087,black)
   for(let s of S)image(0,-1.219+s*.068,3.16,1.146,1.029,.711,s*half,0,false)
   B(-1.352,.661,.437,.775,1.163,.081,black,0,-.069)
   image(2,-1.352,.671,.49,.732,1.097,0,-.069,false)
 }

 const paper=0xf4deb2,bronze=0x91502f
 function shell(){
   B(0,-.117,-D*.5,6.519,.232,D+.037,0x56311f)
   B(0,H+.148,-D*.5,6.772,.302,D+.263,0x30221d)
   B(0,H*.5,-D,6.664,H+.036,.216,0x754935)
   for(let s of S){
     B(s*W,H*.5,-D*.5,.159,H+.217,D+.125,0x7b523d)
     B(s*3.12,.517,-D*.5,.196,1.08,D+.081,0x583422)
     B(s*2.986,1.098,-D*.5,.122,.083,D,oak)
     for(let j=0;j<5;j++)art(1,s*3.122,2.252,-1.454-2.922*j,2.925,2.366,-s*half,0xb7967f)
     B(s*2.138,2.865,-.077,2.384,1.241,.145,0x834e37)
     B(s*2.239,.383,-.077,2.317,.852,.153,cherry)
     for(let x of [1.248,3.08])B(s*x,1.78,-.082,.434,H+.033,.221,walnut)
   }
   B(0,2.998,-.069,2.278,1.161,.129,0x4c3427)
   for(let j=0;j<32;j++){
     const x=(j-15.5)*.198
     B(x,.003,-D/2,.193,.017,D-.012,[0x926343,0x8e5534,0x905f3d,0x935e37,0x854d26][j*7%5])
     for(let i=0;i<5;i++)B(x,.014,-.466-2.822*i-.412*((3*i+2*j)%4),.195,.009,.017,0x4d3020)
   }
   for(let j=0;j<6;j++){
     let z=-1.545-j*2.404
     B(0,3.312,z,6.358,.259,.174,cherry)
     B(0,3.196,z,6.364,.045,.246,oak)
     for(let x of [.442,2.287]){
       R(x,3.205,z,x,3.023,z,.064,0x36251d,7)
       R(x,3.049,z,x,2.973,z,.098,0x86542d,8)
       R(x,2.976,z,x,2.956,z,.087,glow,8)
       halo(x,2.949,z,.663,.423)
       halo(x,.023,z,3.671,3.249,0x834212,0,-half)
     }
   }
   R(1.347,3.041,-.19,1.347,3.041,-14.472,.255,0x857f7a,14)
   for(let i=0;i<14;i++){
     const z=-.764-i*.984
     R(1.347,3.041,z,1.347,3.041,z-.044,.269,0x514d4c,14)
     if(i%3===0){
       B(1.347,2.801,z,.422,.081,.34,0x8b847b)
       for(let n=-3;n<=3;n++)B(1.347,2.755,z+n*.037,.368,.013,.019,black)
     }
   }
   for(let j=0;j<5;j++)R(-2.492+.295*j,3.349,-.694,-2.492+.295*j,3.349,-14.53,.064,0x3e2723,7)
   for(let i=0;i<3;i++){
     const x=(i-1)*1.947
     B(x,1.721,-14.381,1.885,3.455,.176,walnut)
     B(x,1.366,-14.248,1.673,2.311,.143,cherry)
     B(x,.637,-14.132,1.369,.678,.094,0x422015)
     if(!i)tvSet(x,2.02,-14.018,0,false,1.768)
     else{
       B(x,1.736,-14.146,1.241,1.04,.129,0x24211c)
       image(i<1?0:3,x,1.736,-14.061,1.097,.854,0,0,false)
     }
     halo(x,1.663,-13.88,2.2,2.274,i===1?0x24395a:0x873712)
   }
   R(-2.462,2.954,-14.293,-2.462,2.954,-14.229,.223,black,14)
   R(-2.462,2.954,-14.219,-2.462,2.954,-14.204,.192,paper,16)
   R(-2.462,2.954,-14.191,-2.466,3.117,-14.191,.012,black,6)
   R(-2.462,2.954,-14.191,-2.356,2.923,-14.191,.014,black,6)
 }
 function backBar(){
   G(-2.86,0,-7.531,half,()=>{
     const width=2.343
     B(0,1.633,-.08,9.576,3.263,.166,cherry)
     for(let j=0;j<4;j++){
       const x=(j-1.5)*width
       B(x,1.617,.096,2.284,1.723,.193,0x301a19)
       B(x,1.642,.198,2.154,1.671,.061,black)
       art(10,x,1.658,.236,2.109,1.649,0,0xf5bc95)
       art(9,x,1.648,.264,2.107,1.376,0,0xd5aa84,0,true)
       for(let n=0;n<4;n++){
         const y=.975+n*.338
         B(x,y,.319,2.094,.046,.209,cherry)
         B(x,y+.033,.403,2.086,.019,.052,stage)
         R(x-1.028,y+.046,.448,x+1.028,y+.046,.448,.012,gold,5)
       }
       // Wooden ogee arches, tapering to the exposed rows of bottles.
       arch(x,2.313,.224,1.038,.599,.077,0x542b1e,oak)
       arch(x,2.313,.248,.94,.539,.032,0x2d1720,bronze)
       halo(x,2.085,.493,2.441,1.977,0xba6b18)
       if(j===1||j===3)tvSet(x,2.704,.64,0,j===1,1.222,-.257)
       if(j===2||j===0)image(j===2?3:0,x,2.54,.301,1.162,.405)
     }
     for(let i=0;i<5;i++){
       const x=(i-2)*width
       B(x,1.57,.252,.109,3.241,.457,cherry)
       B(x,2.406,.382,.291,.245,.382,walnut)
       B(x,2.294,.409,.343,.062,.392,oak)
       B(x,1.645,.441,.193,1.193,.143,0x76442b)
     }
   })
   B(-1.726,.535,-7.417,.622,1.077,9.649,0x472619)
   B(-1.725,1.073,-7.417,.988,.117,9.796,0x7f4828)
   B(-1.212,1.06,-7.417,.104,.135,9.813,walnut)
   B(-1.175,1.115,-7.417,.047,.029,9.816,0xafa47f)
   B(-1.369,.091,-7.417,.186,.142,9.674,0x301b17)
   R(-1.028,.214,-2.578,-1.028,.214,-12.241,.021,gold,7)
   for(let j=0;j<16;j++){
      const z=-2.671-j*.632
      B(-1.415,.606,z,.074,.927,.071,walnut)
      B(-1.36,.588,z,.031,.645,.037,oak)
      if(j%2)R(-1.36,.214,z,-1.028,.214,z,.018,bronze,6)
   }
   for(let u=0;u<2;u++){
     const z=-5.792-u*3.953
     R(-1.89,1.11,z,-1.89,1.446,z,.085,gold,9)
     R(-1.89,1.376,z+.386,-1.89,1.376,z-.386,.069,gold,9)
     B(-1.83,1.161,z,.328,.058,.947,0x6b635a)
     for(let n=0;n<7;n++){
       const v=z-.37+.122*n
       R(-1.756,1.39,v,-1.877,1.39,v,.039,chrome)
       R(-1.758,1.447,v,-1.699,1.713,v,.018,black)
       R(-1.699,1.698,v,-1.732,1.542,v,.032,[0x452025,0xf1d897,0x94683d,0x782c21][(n+u)%4])
       R(-1.747,1.364,v,-1.748,1.273,v,.021,0x807269)
     }
     person(-2.344,0,z+.879,half,'clerk')
   }
   for(let j=0;j<5;j++){
     const z=-3.33-j*2.031
     R(-1.584,3.298,z,-1.584,2.163,z,.012,iron)
     R(-1.584,2.221,z,-1.584,2.071,z,.13,0x7d451c,10)
     R(-1.584,2.081,z,-1.584,2.04,z,.116,glow,10)
     halo(-1.584,2.029,z,.87,.78)
     halo(-1.551,1.143,z,1.072,2.376,0xc26815,0,-half)
   }
 }
 function customers(){
   function pint(x,y,z,i){
     B(x,y+.005,z,.172,.012,.164,i%2?0x4c2119:0xd2ba89)
     R(x,y+.011,z,x,y+.176,z,.043,i%3?0xbc6323:0x502717,8)
     R(x,y+.178,z,x,y+.2,z,.046,paper,8)
     R(x+.028,y+.051,z+.037,x+.028,y+.184,z+.037,.005,0xbca580,4)
   }
   function stool(x,z,a,h,occupied){
     const y=h-.047
     G(x,0,z,a,()=>{
       R(0,y-.047,0,0,h,0,.211,0x2c2120,13)
       for(let s of S){
         R(s*.158,.017,-.168,s*.14,h+.375,-.213,.021,black,6)
         R(s*.162,.017,.15,s*.138,y,.141,.023,black,6)
         B(s*.157,h*.368,-.014,.032,.036,.363,iron)
       }
       B(0,h*.352,.144,.346,.033,.044,0x97632f)
       for(let j=0;j<4;j++){
         let v=h+.115+.078*j
         R(-.144,v,-.187-j*.007,.142,v,-.187-j*.007,.019,0x311d18,6)
       }
       contact(0,0,.798,.838,.026)
       if(occupied)person(0,0,0,0,'diner',h)
     })
   }
   for(let i=0;i<12;i++){
     const z=-3.062-.776*i,occupied=![1,4,6,9].includes(i)
     stool(-.884,z,-half+.086*sin(i*1.851),.752,occupied)
     if(occupied)pint(-1.383,1.139,z+.082,i)
   }
   for(let i=0;i<5;i++){
     const z=-2.834-i*2.318
     B(2.844,.251,z,.512,.475,2.29,cherry)
     B(2.823,.451,z,.545,.131,2.266,maroon)
     B(3.026,.811,z,.127,.65,2.242,maroon,0,0,-.13)
     for(let t=-4;t<=4;t++)B(2.947,.81,z+t*.25,.037,.599,.028,0x432020,0,0,-.13)
     B(2.109,.771,z,.854,.096,1.387,0x88512f)
     B(2.109,.408,z,.119,.699,.194,iron)
     B(2.109,.065,z,.57,.075,.828,black)
     B(2.131,.942,z,.201,.245,.113,0xc6aea3)
     B(2.052,.947,z,.098,.135,.116,0xead9be)
     for(let d of S){
       const v=z+d*.362
       stool(1.412,v,half+d*.068,.498,(i+d)%3!==0)
       if(i!==2&&!(i===0&&d===1))person(2.761,0,v,-half,'diner',.511)
       pint(2.295,.819,v,i+d)
       if((i+d)%3!==0)pint(1.922,.819,v-.12,i)
       B(2.096,.829,v-.055,.278,.019,.277,0xdabe92)
     }
     if(i%2===0)tvSet(2.817,2.313,z,-half-.19,i===2,1.344,-.244)
     else{
       B(3.03,2.079,z,.11,1.208,1.036,black)
       image(i===1?0:2,2.964,2.079,z,.941,1.109,-half,0,false)
     }
     halo(2.926,1.832,z,2.35,2.465,i%2?0xc75b28:0x2e4886,-half)
   }
 }
 phase(k,facade,shell,backBar,customers)
}
// The 7 Carmine shop used to be a single awning across all three bays.
// A small owned sheet carries its hand lettering, food and original
// portrait studies. No photographs or third-party art are embedded.
function carminePalette(k){
 if(k.shared.carmineSlice)return
 const T=k.T,r=k.rng(71893)
 let c
 const map=k.tex(1536,1024,g=>{c=g}),jobs=[]
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
 const oval=(x,y,w,h,t,a=0)=>{
   c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fillStyle=t;c.fill()
 }
 const font=(s,x,y,w,fs,t,face='Arial',style='bold')=>{
   c.fillStyle=t;c.font=style+' '+fs+'px '+face;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
 }
 const cell=(x,y,w,h,fn)=>{
   jobs.push(function swatch(){
     if(k.shared.carmineSlice)return
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     fn()
     c.restore()
   })
 }
 const red='#ab2426',ochre='#dca54f',paper='#f2e8d3',ink='#1d2327'
 cell(0,0,768,512,()=>{
   rect(0,0,768,512,paper);rect(0,4,768,4,'#cfbfad');rect(0,189,768,3,'#c8b6a1')
   font('Joe’s',168,103,308,152,red,'Georgia','italic bold')
   font('P I Z Z A',539,109,407,117,red)
   rect(0,196,768,126,'#87332e');rect(0,199,768,4,'#b87864');rect(0,308,768,4,'#e0c3a2')
   font('7 Carmine St.',121,253,215,53,paper,'Georgia')
   font('Famous',339,257,146,54,'#f2dcb9','Georgia','italic bold')
   font('JOE’S PIZZA',588,251,323,68,paper,'Georgia')
   rect(0,322,768,190,'#303332')
   const title="JOE’S PIZZA"
   for(let j=0;j<title.length;j++){
     const d=j-(title.length-1)*.5
     c.save();c.translate(384+d*63,386+d*d*2.63);c.rotate(d*.065)
     c.shadowBlur=6;c.shadowColor='#ec2714';font(title[j],0,0,65,88,'#ef3c2c','Georgia')
     c.restore()
   }
   font('SINCE  1975',384,471,257,31,'#f2ba81','Georgia')
   for(let j=0;j<2350;j++)rect(r()*768,r()*512,2,3*r(),j%2?'#ffd8af1f':'#32171211')
 })
 cell(768,0,256,512,()=>{
   rect(0,0,256,512,red);rect(5,5,246,502,paper)
   font('JOE’S PIZZA',128,39,211,38,red,'Georgia')
   font('7   CARMINE   STREET',128,76,191,16,ink)
   const lines=['PIZZA','CHEESE SLICE','FRESH MOZZARELLA','PEPPERONI','SICILIAN','WHOLE PIE','TOPPINGS','SAUSAGE','MUSHROOMS','BLACK OLIVES','EXTRA CHEESE','DRINKS','SODA','WATER']
   for(let i=0;i<lines.length;i++){
     const y=117+i*26,title=i===0||i===6||i===11
     if(title)rect(27,y-2,202,1,'#cb8d7c')
     const w=title?125:214
     if(title)rect(61,y-10,134,21,paper)
     font(lines[i],128,y,w,title?22:16,title?red:ink,title?'Georgia':'Arial')
   }
   font('NEW YORK   •   NY',128,487,176,14,red,'Georgia')
 })
 cell(1024,0,256,256,()=>{
    rect(0,0,256,256,'#121c30');rect(4,4,248,137,'#1145b4')
    font('ATM',128,76,229,98,'#f3f9ff')
    rect(0,137,256,6,'#83bae2')
    font('CASH',128,185,168,48,'#afdaee')
    font('24 HOUR SERVICE',128,230,207,19,'#c6dbe2')
 })
 cell(1024,256,256,256,()=>{
   rect(0,0,256,256,paper)
   for(let s of [119,114,105]){c.strokeStyle=red;c.lineWidth=s===119?3:1;c.beginPath();c.arc(128,128,s,0,PI*2);c.stroke()}
   font('Joe’s',119,109,154,56,red,'Georgia','italic bold')
   font('P I Z Z A',126,155,169,38,red,'Georgia')
   font('SINCE  1975',128,194,121,16,red)
   font('N E W  Y O R K',128,64,144,15,red)
 })
 cell(1280,0,256,256,()=>{
   rect(0,0,256,256,'#50605a')
   for(let j=0;j<3200;j++){
     const x=r()*256,y=r()*256,h=.6+3*r(),w=.6+6*r()
     oval(x,y,w,h,['#232e2b6e','#a29b8778','#1c222566','#f6d4ad51','#b3b79471'][j%5],r()*PI)
   }
 })
 cell(1280,256,256,256,()=>{
   rect(0,0,256,256,'#e1d6b6')
   for(let g=0;g<2;g++)for(let j=0;j<3;j++){
     c.save();c.translate(65+g*125,43+86*j);c.rotate((r()-.5)*.091)
     rect(-58,-39,117,77,'#f4ead0')
     font(['The Village','A Slice','Carmine St','NEW YORK','Joe’s Pizza','1975'][g*3+j],1,-28,106,12,'#252223','Georgia')
     for(let a=0;a<2;a++)for(let i=0;i<15;i++)rect(-52+a*53,-18+i*3.5,38+r()*14,1.9,'#8c806b')
     if(j%2===g){
       rect(0,-17,52,33,'#4d524e')
       for(let i=0;i<4;i++){rect(5+i*11,-11,8,22,'#d5c1a1');rect(7+i*11,-8,4,14,'#635b4d')}
     }
     c.restore()
   }
 })
 for(let row=0;row<3;row++)cell(0,512+row*170,768,170,()=>{
   for(let u=0;u<5;u++){
     c.save();c.translate(153*u,0);c.beginPath();c.rect(0,0,153,170);c.clip()
     rect(0,0,153,170,['#493427','#705641','#83674f','#734831','#a78469'][(row+u)%5])
     for(let j=0;j<4;j++)rect(155*r(),0,4+r()*25,102,r()>.6?'#fdd89c35':'#20141667')
     rect(0,6,153,21,'#ebe0c6');font('JOE’S    PIZZA',76,17,127,15,'#c22e22','Georgia')
     if(u%3===1)rect(0,35,153,15,'#ab211735')
     const count=2+(u+row)%3
     for(let j=0;j<count;j++){
       const x=(j+.5)*151/count,y=69+r()*26
       const tone=['#b78566','#ce9c75','#ab6942','#e5a887','#905437'][(u+j*2+row)%5]
       const shirt=['#292c30','#974635','#903121','#e5dac2','#333640','#b69a76','#383533'][(j+u*2+row)%7]
       const hair=['#211714','#2e231f','#635548','#92724b','#b6a596'][(u+j*2+row)%5]
       oval(x,y+88,32,65,shirt,.046)
       oval(x,y+32,11,13,tone)
       oval(x,y-2,20,27,hair)
       oval(x,y+4,17,22,tone)
       oval(x-1,y-13,19,13,hair,r()-.4)
       for(let s of S){oval(x+s*7,y+3,3.1,2.1,'#493227');oval(x+s*7,y-1,4.08,1.22,hair,-s*.13)}
       oval(x+1,y+14,5.1,1.97,'#f8dabc')
       if(j%2===0){rect(x-13,y+46,27,19,'#efe0cf');font('Joe’s',x,y+56,23,9,red)}
     }
     for(let j=0;j<480;j++)rect(153*r(),r()*170,2+r()*2,3,r()>.5?'#e4ae7820':'#1e181920')
     rect(0,0,153,170,'#eec29918')
     c.restore()
   }
 })
 // Blistered crust, mozzarella pools and uneven slices.
 for(let i=0;i<4;i++)cell(768+i%2*256,512+floor(i/2)*256,256,256,()=>{
    rect(0,0,256,256,'#c98135')
    oval(128,128,125,125,'#e4994e')
    for(let p=0;p<490;p++){
       const a=r()*2*PI,d=109+r()*17
       oval(128+cos(a)*d,128+sin(a)*d,2+r()*6,1+r()*3,p%3?'#94461d6d':'#ffd68c9b',a)
    }
    oval(128,128,114,114,'#ae3619')
    for(let p=0;p<870;p++){
       const d=101*Math.sqrt(r()),a=r()*2*PI
       oval(128+cos(a)*d,128+sin(a)*d,2+r()*11,2+r()*7,['#fff4b1','#ffdb6c','#ee9822','#d06718','#f9c136'][p%5],r()*PI)
    }
    for(let p=0;p<235;p++){
       const d=111*Math.sqrt(r()),a=r()*2*PI
       oval(128+cos(a)*d,128+sin(a)*d,1+r()*3,1+r()*3,p%3?'#85321b77':'#ded4657b')
    }
    if(i>0)for(let j=0;j<18;j++){
      const a=j*2.399,radius=102*Math.sqrt(j/18),x=128+cos(a)*radius,y=128+sin(a)*radius
      if(i===1){
        oval(x,y,12.6,12.6,'#bf3615');oval(x+1,y+1,10,9,'#df452a')
        for(let t=0;t<8;t++)oval(x+(r()-.5)*15,y+(r()-.5)*15,1.3,1.1,t%2?'#fab865':'#98211a')
      }else{
        oval(x,y,12+r()*6,8+r()*7,i===2?'#ffeab0':'#c89569',a)
        oval(x+7,y,3,6,i===2?'#608338':'#78522e',a)
      }
    }
    for(let j=0;j<8;j++){
       c.save();c.translate(128,128);c.rotate(PI*j/4+.009*sin(i+j))
       rect(-.9,-129,1.7,129,'#7437188c')
       c.restore()
    }
 })
 cell(1280,512,256,256,()=>{
   rect(0,0,256,256,'#747266')
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     const x=i*127+1,y=j*127+1
     for(let [t,a] of [[0,'#d6cdb3'],[5,'#8c8875'],[8,'#f0e1c5'],[12,'#99917e'],[16,'#c0b59b']])rect(x+t,y+t,127-2*t,126-2*t,a)
     for(let r=0;r<8;r++){
       const a=r*PI/4
       oval(x+64+19*cos(a),y+64+19*sin(a),24,9,'#827c6b',a)
       oval(x+63+19*cos(a),y+62+19*sin(a),24,8,'#e1d3b7',a)
     }
     oval(x+64,y+64,12,12,'#9e967f')
     oval(x+63,y+62,9,9,'#f2e8d1')
   }
 })
 cell(1280,768,256,256,()=>{
   rect(0,0,256,256,paper)
   font('Greenwich Village',128,39,233,26,ink,'Georgia','italic bold')
   font('JOE’S PIZZA',128,100,236,58,red,'Georgia')
   rect(13,145,230,3,red)
   font('A NEW YORK SLICE',128,176,221,29,ink)
   font('CARMINE   •   1975',128,224,181,17,red)
 })
 phase(k,...jobs,function ready(){
   if(k.shared.carmineSlice){map.dispose();return}
   const surface=new T.MeshStandardMaterial({map,roughness:.67})
   const mat=new T.MeshBasicMaterial({map})
   const window=new T.MeshStandardMaterial({color:0x7ca2a3,roughness:.14,opacity:.203,transparent:true,depthWrite:false,side:T.DoubleSide})
   const metal=k.mat(0xa6a198,.39,.417)
   const lamp=k.tex(128,128,g=>{
      const fill=g.createRadialGradient(64,64,0,64,64,64)
      for(let [t,s] of [[0,'ef'],[.16,'a8'],[.392,'53'],[.802,'13'],[1,'00']])fill.addColorStop(t,'#ffffff'+s)
      g.fillStyle=fill;g.fillRect(0,0,128,128)
   })
   const glow=new T.MeshBasicMaterial({map:lamp,color:0xffbe6b,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.538,side:T.DoubleSide})
   const shade=new T.MeshBasicMaterial({map:lamp,color:0x180c08,transparent:true,depthWrite:false,opacity:.546,side:T.DoubleSide})
   for(let m of [window,glow,shade])m.userData.noShadow=true
   k.shared.carmineSlice={surface,mat,metal,window,glow,shade}
 })
}
function carmine(k,q,f){
 const B=k.box,R=k.rod,G=k.group,T=k.T
 const {surface,mat,window:glass,metal,glow,shade}=k.shared.carmineSlice
 const {paint,glow:bulb,stage}=atlas(k),{person}=venueKit(k)
 const chrome=0x9e9284,bronze=0x76512f,red=0x842f2d,wine=0x5a2923,leaf=0x253f39,cream=0xe6dcc9,beige=0xb29779,dark=0x282626
 const pose=new T.Matrix4(),E=new T.Euler(),V=new T.Vector3(),panel=new T.PlaneGeometry(1,1)
 const cells=[[0,0,768,196],[0,196,768,126],[0,322,768,190],[768,0,256,512],[1024,0,256,256],
   [1024,256,256,256],[1280,0,256,256],[1280,256,256,256],[1280,512,256,256],[1280,768,256,256]]
 for(let i=0;i<15;i++)cells.push([i%5*153,512+floor(i/5)*170,153,170])
 function art(i,x,y,z,w,h,yaw=0,luminous=false,pitch=0,roll=0){
   const [l,t,u,v]=cells[i]||[0,0,1536,1024]
   for(let j=0;j<4;j++)panel.attributes.uv.setXY(j,(l+(j%2?u-1.6:1.6))/1536,1-(t+(j<2?1.6:v-1.6))/1024)
   k.add(panel,i===-3?glass:i===-2?glow:i===-1?shade:luminous?mat:surface,pose.makeRotationFromEuler(E.set(pitch,yaw,roll,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function contact(x,z,w,d,y=.023){art(-1,x,y,z,w,d,0,false,-half)}
 function glare(x,y,z,w,h,yaw=0,pitch=0){art(-2,x,y,z,w,h,yaw,false,pitch)}
 function casements(){
   const w=f.w,bd=w/6,start=4.273,step=(f.h-.37-start)/4
   B(0,2.038,.052,.979,4.438,.166,0x86523e)
   B(0,4.232,.237,w,.178,.329,beige)
   B(0,4.349,.212,w,.059,.376,0x6d513b)
   for(let j=0;j<4;j++){
      const y=start+step*(j+.467)
      B(0,y+step*.37,.093,w,.172,.22,0x9c7458)
      B(0,y-step*.37,.093,w,.116,.248,0xaa8360)
      for(let i=0;i<6;i++){
        const x=(i-2.5)*bd
        B(x,y,.074,1.336,2.292,.132,0x654b3e)
        B(x,y-.025,.154,1.229,2.135,.071,0x392d28)
        paint(8+(i+j*3)%7,x,y,.202,1.114,2.023)
        B(x,y+1.119,.201,1.536,.209,.276,beige)
        B(x,y-1.149,.19,1.439,.127,.311,0xa48562)
        B(x,y,.203,1.149,.059,.064,0x6f6354)
        if((j*3+i)%5===1){
          B(x,y-.88,.363,.718,.359,.528,ivory)
          for(let z=-2;z<=2;z++)B(x,y-.855+.051*z,.642,.564,.023,.046,0x554a41)
        }
      }
   }
   for(let d of S){
     const x=d*bd*2
     for(let j=0;j<4;j++){
       const y=start+step*j+.138,run=1.214,a=(j%2?1:-1)*d
       B(x,y,1.223,3.719,.163,.141,iron)
       for(let p=0;p<4;p++)B(x,y,.233+p*.289,3.71,.051,.052,iron)
       for(let t of S){
         const u=x+t*1.807
         B(u,y,.612,.114,.138,1.249,black)
         B(u,y+.484,1.174,.043,.955,.051,black)
         B(u,y+.939,.642,.062,.055,1.165,black)
         if(j===0)R(u,y-.076,1.213,u,y-.74,.167,.025,iron,5)
       }
       for(let v=0;v<19;v++)B(x-1.787+v*.198,y+.445,1.197,.024,.876,.022,black)
       B(x,y+.947,1.183,3.671,.061,.062,black)
       if(j<3){
          for(let z of [.423,.972])R(x-run*a,y,z,x+run*a,y+step,z,.047,iron,5)
          for(let b=1;b<14;b++)B(x+(b/7-1)*run*a,y+step*b/14,.692,.229,.044,.619,black)
       }
     }
   }
   B(0,f.h-.392,.099,w,.284,.189,0x9b6f53)
   B(0,f.h-.171,.137,w+.117,.194,.281,beige)
 }
 function neighbor(){
   // The east store is a single storefront. Across the apartment
   // entrance, the adjacent unidentified glass front is kept separate.
   const x=-3.871
   B(x,1.919,.09,5.419,4.64,.151,0x392b26)
   for(let i=0;i<4;i++){
     const u=x+(i-1.5)*1.287
     B(u,1.684,.195,1.245,2.996,.123,0x202424)
     paint(9+i,u,1.691,.263,1.199,2.834)
     B(u,2.748,.324,1.205,.072,.081,iron)
     if(i!==1){
       R(u,3.168,.352,u,2.621,.352,.011,black,5)
       R(u,2.623,.352,u,2.423,.352,.104,bronze,7)
       R(u,2.414,.352,u,2.371,.352,.068,bulb,7)
       glare(u,2.415,.446,.711,.7)
     }
     art(-3,u,1.664,.511,1.23,2.866)
   }
   B(x,3.618,.213,5.329,.924,.398,0x252c2b)
   B(x,3.146,.541,5.368,.113,.976,black,0,.046)
   B(-.246,2.047,.066,1.744,4.266,.209,0x996f4f)
   B(-.246,1.644,.142,1.391,3.501,.118,0x362d28)
   B(-.246,1.481,.244,1.219,3.036,.141,0x201f1e)
   B(-.246,1.673,.326,1.014,2.275,.063,0x383536)
   for(let j=0;j<4;j++)B(-.246,.787+.625*j,.359,1.071,.021,.022,0x615046)
   B(-.246,3.449,.286,1.632,.178,.287,0x77523b)
   B(-.246,-.047,.419,1.732,.197,.781,0x8e8576)
   B(.175,1.016,.432,.031,.449,.098,chrome)
   B(-.277,2.46,.459,.041,.041,.081,bulb)
 }
 function signs(){
   const x=3.539
   B(x,3.775,.235,5.647,.963,.548,0x40372d)
   art(0,x,3.783,.517,5.47,.831,0,true)
   B(x,3.187,.784,5.676,.105,1.576,red,0,.218)
   B(x,2.849,1.523,5.633,.389,.069,red)
   art(1,x,2.871,1.569,5.602,.378)
   for(let i=0;i<33;i++){
     const u=x-2.717+.17*i
     B(u,2.657,1.523,.173,.082,.076,red,0,0,i%2?.061:-.055)
     if(i%2){
       R(u,2.627,1.464,u,2.511,1.464,.009,black,4)
       R(u,2.514,1.464,u,2.467,1.464,.021,i%3?stage:bulb,6)
       glare(u,2.49,1.495,.204,.221)
     }
   }
   for(let t of S){
     const u=x+t*2.677
     R(u,2.221,.164,u,2.711,1.537,.024,iron,6)
     R(u,2.957,.221,u,2.747,1.522,.019,metal,6)
     B(u,3.012,.224,.073,.394,.078,black)
   }
   B(1.101,1.368,.125,.557,3.549,.196,0x67412e)
   B(6.229,1.361,.146,.674,3.544,.249,0x765039)
   B(3.522,2.965,.084,4.739,.331,.163,black)
   B(4.526,.507,.137,2.897,1.024,.221,0x2d2524)
   for(let i=0;i<=27;i++)B(3.192+.098*i,.457,.259,.036,.871,.064,0x342926)
   art(5,4.506,.518,.306,1.058,.869)
   B(4.542,1.064,.318,2.804,.057,.721,metal)
   art(6,4.542,1.104,.318,2.775,.678,0,false,-half)
   B(4.517,2.358,.137,2.747,.941,.143,dark)
   art(2,4.517,2.348,.228,2.677,.817,0,!k.eco)
   for(let u of [1.644,3.083,5.919])B(u,1.431,.125,.086,2.931,.167,dark)
   B(2.358,2.571,.138,1.459,.082,.179,dark)
   B(2.357,2.725,.121,1.497,.254,.12,0x1c2123)
   R(2.348,2.697,.137,2.348,2.697,.218,.078,bulb)
   G(3.016,0,.087,-1.498,()=>{
      for(let s of S)B(-.607+s*.59,1.247,.026,.069,2.459,.107,dark)
      for(let y of [.097,2.411])B(-.614,y,.04,1.232,.1,.106,dark)
      art(-3,-.611,1.239,.044,1.114,2.209)
      art(5,-.604,1.536,.079,.439,.432)
      R(-1.062,.821,.11,-1.062,1.272,.11,.019,metal)
   })
   // The small cash machine fills the shallow recess at the left.
   B(1.313,.918,.261,.562,1.829,.487,metal)
   B(1.312,1.784,.481,.598,.36,.354,iron)
   art(4,1.312,1.787,.665,.551,.327,0,true)
   B(1.316,1.221,.531,.491,.671,.12,black)
   B(1.316,1.262,.621,.373,.266,.069,0x30618a)
   B(1.322,.914,.587,.421,.098,.286,0x716d69,0,-.349)
   for(let j=0;j<12;j++)B(1.248+j%3*.07,.963,.494+floor(j/3)*.062,.046,.057,.035,ivory)
   B(1.307,.578,.51,.354,.059,.041,black)
   B(2.354,-.115,.446,1.408,.226,1.214,0x6d6c65)
   B(2.354,.009,.618,1.422,.027,.758,0x544e43)
   B(2.355,.004,.117,1.428,.037,.269,metal)
 }
 function room(){
   const redTile=0x953426
   B(3.424,-.111,-3.626,5.713,.224,7.293,0x71513c)
   B(3.424,3.178,-3.626,5.719,.156,7.335,0x8a7662)
   B(3.431,1.531,-7.201,5.743,3.181,.141,0x642e23)
   for(let d of S){
     const x=d<0?.697:6.173
     B(x,1.463,-3.594,.179,3.51,7.263,cream)
     B(x-d*.07,.586,-2.713,.119,1.232,5.423,leaf)
     B(x-d*.112,1.187,-2.692,.137,.076,5.436,dark)
     B(x-d*.121,1.21,-2.682,.112,.053,5.394,ivory)
     B(x-d*.15,2.985,-2.491,.091,.068,4.946,bronze)
     for(let j=0;j<16;j++){
       const z=-.231-.297*j
       R(x-d*.194,2.993,z,x-d*.194,2.921,z,.024,black,5)
       R(x-d*.194,2.942,z,x-d*.194,2.899,z,.028,bulb,6)
       if(j%2===0)glare(x-d*.221,2.883,z,.474,.437,-d*half)
     }
   }
   for(let j=0;j<27;j++){
     const x=.799+j*.204
     B(x,.006,-3.577,.199,.018,7.132,[0x8c5f39,0x8c613d,0x9d724e,0x855939,0x7a5238][3*j%5])
     for(let n=0;n<4;n++)B(x,.016,-.308-n*1.64-(j+n)%4*.209,.197,.003,.011,0x553727)
   }
   for(let j=0;j<6;j++)for(let i=0;i<4;i++){
      art(8,1.394+i*1.364,3.081,-.584-j*1.195,1.364,1.195,0,false,half)
   }
   for(let x of [1.364,3.773,5.978]){
     B(x,3.024,-1.193,.35,.049,.573,black)
     for(let i=0;i<6;i++)B(x,2.99,-1.377+i*.071,.314,.021,.024,0xab9e87)
   }
   // The aged press notice and the crowd of snapshots run around both
   // side walls. They are hand-built studies of anonymous visitors.
   for(let d of S){
     const a=-d*half,x=d<0?.862:6.003
     G(x,0,-2.207,a,()=>{
       B(0,2.547,.047,2.842,.587,.072,metal)
       art(9,-.448,2.547,.093,1.839,.538,0,true)
       art(7,.928,2.547,.095,.731,.498)
       for(let i=0;i<11;i++)for(let j=0;j<2;j++){
         const x=(i-5)*.362+.012*sin(i*2.103+j)
         const y=1.478+.412*j+.041*cos(2*i+4*j)
         const portrait=(i*7+j*2+(d>0?4:2))%15
         const w=.292+.023*sin(i+j),h=.314+.034*cos(i*3+j)
         const tilt=.053*sin(i*2.297-j)
         B(x,y,.061,w+.057,h+.059,.036,i%4===3?0x8e623a:dark,0,0,tilt)
         B(x,y,.093,w+.027,h+.026,.022,ivory,0,0,tilt)
         art(portrait===9?7:10+portrait,x,y,.109,w,h,0,true,0,tilt)
       }
       glare(.016,2.628,.167,3.419,1.588)
     })
   }
   B(3.467,2.827,-4.444,5.389,.519,.581,cream)
   B(3.467,2.569,-4.156,5.446,.083,.196,0xc7a580)
   for(let j=0;j<5;j++){
      const x=1.802+j*.786
      R(x,2.844,-4.216,x,2.229,-4.216,.013,black,5)
      R(x,2.232,-4.216,x,2.021,-4.216,.115,redTile,10)
      R(x,2.021,-4.216,x,1.992,-4.216,.094,stage,9)
      glare(x,1.988,-4.199,.695,.669)
   }
   B(1.258,1.934,-4.413,.846,1.631,.147,0x4a2220)
   art(3,1.261,1.905,-4.326,.762,1.437,0,true)
   B(5.697,1.961,-4.469,.747,1.296,.162,0x5c3223)
   art(7,5.694,1.947,-4.379,.703,1.258)
 }
 function lamps(){
   // Leaded-glass pendants under the pressed tin, each suspended on
   // its own short chain. The central shade sits over the slice line.
   for(let [x,z] of [[1.994,-1.786],[4.625,-1.957]]){
      R(x,3.065,z,x,2.714,z,.016,black,7)
      for(let j=0;j<7;j++)B(x,3.056-j*.051,z,.029,.042,.051,bronze,j%2*half)
      R(x,2.754,z,x,2.682,z,.077,black,9)
      R(x,2.652,z,x,2.482,z,.142,bulb,12)
      const g=new T.CylinderGeometry(.196,.341,.181,18,3,true)
      k.add(g,stage,pose.makeTranslation(x,2.58,z));g.dispose()
      for(let j=0;j<18;j++){
        const a=j*2*PI/18,b=(j+1)*2*PI/18
        const u=.346*cos(a),v=.346*sin(a)
        R(x+u,2.492,z+v,x+.196*cos(a),2.668,z+.196*sin(a),.007,iron,4)
        R(x+u,2.492,z+v,x+.346*cos(b),2.492,z+.346*sin(b),.012,black,4)
        R(x+.196*cos(a),2.668,z+.196*sin(a),x+.196*cos(b),2.668,z+.196*sin(b),.009,bronze,4)
        R(x+.274*cos(a),2.575,z+.274*sin(a),x+.274*cos(b),2.575,z+.274*sin(b),.017,j%2?0x804528:0x584228,5)
      }
      glare(x,2.446,z,1.363,1.223)
      glare(x,3.061,z,2.819,2.338,0,half)
      glare(x,.022,z,3.221,3.442,0,-half)
   }
 }
 function pie(x,y,z,i,r=.328,slice=false){
   const a=slice?.784+i*1.13:i*.976
   const start=slice?0:i%2?0:.682,angle=slice?PI*.25:i%2?2*PI:1.75*PI
   const geometry=new T.CircleGeometry(r,slice?8:35,start,angle)
   let uv=geometry.attributes.uv
   // UVs are centered on an individual pie. A cut piece still samples
   // only that eighth of its source, with the blistered crust intact.
   for(let l=0;l<uv.count;l++)uv.setXY(l,(768+i%2*256+3+uv.getX(l)*250)/1536,(256*(1-floor(i/2))+3+uv.getY(l)*250)/1024)
   geometry.rotateX(-half)
   G(x,y,z,a,()=>{
      k.add(geometry,mat)
      const N=slice?5:23
      for(let j=0;j<N;j++){
        const p=start+j*angle/N,t=start+(j+1)*angle/N,d=r-.011
        R(d*cos(p),-.006,-d*sin(p),d*cos(t),-.006,-d*sin(t),.016,j%4?0xd78a36:0xac6429,5)
      }
   })
   geometry.dispose()
 }
 function counter(){
   const base=-4.917
   B(3.244,.491,base,4.619,.968,.942,leaf)
   for(let j=0;j<5;j++)for(let m=0;m<16;m++)B(1.126+m*.278,.164+j*.169,-4.431,.274,.165,.069,(j+m)%2?cream:0xdbd4c9)
   B(3.256,.107,-4.404,4.612,.164,.097,0x3b5247)
   B(3.242,.972,base,4.713,.087,1.034,metal)
   B(3.243,.956,-4.398,4.709,.112,.045,black)
   for(let x of [1.087,2.168,5.469]){
     B(x,1.276,-4.436,.043,.517,.051,metal)
     R(x,1.544,-4.409,x,1.544,-5.291,.021,metal)
   }
   for(let y of [1.059,1.513])B(3.782,y,-4.436,3.432,.035,.055,metal)
   art(-3,3.789,1.287,-4.428,3.344,.427)
   art(-3,3.778,1.511,base,3.304,.86,0,false,-half)
   for(let i=0;i<4;i++){
      const x=2.571+.792*i
      R(x,1.017,base,x,1.041,base,.369,metal,20)
      R(x,1.043,base,x,1.064,base,.342,0xa35b20,21)
      pie(x,1.067,base,i)
      glare(x,1.102,base+.009,.99,.841,0,-half)
   }
   B(1.655,1.111,-4.834,.415,.199,.315,0x393937)
   B(1.645,1.256,-4.876,.416,.239,.055,black,0,-.33)
   B(1.628,1.266,-4.823,.368,.149,.021,0x36536a,0,-.33)
   B(1.658,1.073,-4.548,.27,.09,.149,black)
   for(let j=0;j<8;j++){
     B(5.667,1.016+j*.053,-5.148,.602,.049,.577,j%2?0xf1e1c8:0xddc297)
     B(5.666,1.016+j*.053,-4.846,.577,.027,.018,red)
   }
   for(let j=0;j<6;j++)B(3.469,.226+j*.388,-7.102,5.18,.352,.144,0x66291f)
   B(3.879,1.321,-6.747,2.212,2.094,.738,0x8e8a82)
   B(3.879,2.492,-6.631,2.751,.252,.944,metal)
   B(3.879,2.817,-6.779,1.15,.471,.631,0x776955)
   for(let j=0;j<3;j++){
     const y=.692+j*.579
     B(3.879,y,-6.364,2.171,.489,.087,metal)
     B(3.762,y,-6.313,1.747,.283,.086,0x33251f)
     B(3.765,y-.091,-6.262,1.683,.049,.045,stage)
     R(3.011,y+.177,-6.173,4.498,y+.177,-6.173,.023,black,7)
     R(4.829,y,-6.304,4.829,y,-6.208,.067,0x32251a,9)
     glare(3.721,y,-6.206,1.677,.414)
   }
   B(1.593,1.129,-6.801,1.412,2.292,.456,metal)
   B(1.571,1.303,-6.541,1.167,1.537,.073,0x252928)
   for(let i=0;i<5;i++)for(let j=0;j<8;j++){
     let x=1.136+.122*j,y=.602+.267*i
     B(x,y,-6.457,.071,.185,.064,[0x8e3132,0x336980,0x27704a,0xe0aa35][(i+j)%4])
     B(x,y+.067,-6.406,.067,.021,.022,ivory)
   }
   person(2.482,0,-5.861,.129,'clerk')
   person(4.968,0,-5.794,-.312,'clerk')
   person(4.171,0,-3.955,PI,'view')
   person(4.402,0,-3.134,-2.976,'view')
   contact(4.199,-3.876,.86,.819)
 }
 function windowCounter(){
   B(5.764,.949,-2.022,.598,.081,3.861,leaf)
   art(6,5.772,.999,-2.022,.593,3.845,0,false,-half)
   B(4.467,.974,-.306,2.608,.087,.579,leaf)
   art(6,4.466,1.022,-.307,2.589,.565,0,false,-half)
   for(let j=0;j<4;j++){
     const z=-1.343-j*.72,x=5.261
     R(x,.705,z,x,.798,z,.193,0x301f1c,12)
     for(let u of S)for(let v of S)R(x+u*.136,.019,z+v*.138,x+u*.11,.732,z+v*.115,.012,metal,5)
     R(x-.137,.241,z-.132,x-.137,.241,z+.132,.014,metal,5)
     contact(x,z,.693,.669)
     if(j===1||j===3)person(x,0,z,half,'diner',.801)
   }
   for(let j=0;j<3;j++){
     let x=j===2?4.469:5.744,y=j===2?1.036:1.008,z=j===2?-.274:-2.128-j*1.382
     R(x,y,z,x,y+.01,z,.213,ivory,18)
     pie(x-.079,y+.018,z+.078,j,.259,true)
     R(x+.152,y,z-.174,x+.152,y+.152,z-.174,.036,j%2?0x1c5a82:0xa5231c,9)
     R(x+.152,y+.154,z-.174,x+.152,y+.159,z-.174,.036,metal,8)
   }
   for(let j=0;j<5;j++){
     const x=3.397+.146*j
     R(x,1.037,-.167,x,1.221,-.167,.061,[0xd3ac76,0x9f4033,0xb69c72,0x927347,0x516946][j],8)
     R(x,1.212,-.167,x,1.251,-.167,.063,red,8)
   }
   person(4.259,0,-.861,.113,'diner')
   contact(4.267,-.884,.846,.737)
 }
 phase(k,casements,neighbor,signs,room,lamps,counter,windowCounter,function done(){panel.dispose()})
}
})();
