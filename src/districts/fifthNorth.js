// Fifth Avenue, north from St Patrick’s to Grand Army Plaza.
// See research/fifthNorth.md for the survey, elevations and display assumptions.
;(()=>{
 const {sin,cos,atan2,hypot,PI,abs,max,min}=Math,H=PI/2,S=[-1,1]
 // The same workroom serves the temporary Fifth Avenue vitrines and
 // the Channel Gardens. Each outfit is a single indexed mesh that batches
 // into the other outfits. Surface coordinates are in metres, so tailoring
 // disappears through the derivatives before it can alias in a drive-by.
 function fifthAtelier(k){
    if(k.shared.fifthAtelier)return k.shared.fifthAtelier
    const T=k.T,M=new T.Matrix4(),q=new T.Vector3(),ink=new T.Color()
    const satin=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    satin.name='Fifth Avenue • dress forms'
    satin.userData.noShadow=true
    satin.onBeforeCompile=s=>{
       const vars='varying vec3 coatN,coatEye;varying vec2 cloth;\n'
       s.vertexShader=vars+s.vertexShader.replace('#include <project_vertex>',`
          coatN=normalize(normalMatrix*normal);
          coatEye=-(modelViewMatrix*vec4(position,1.)).xyz;
          cloth=uv;
          #include <project_vertex>`)
       s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 n=normalize(coatN)*(gl_FrontFacing?1.:-1.);
          vec3 v=normalize(coatEye);
          float soft=max(dot(n,normalize(vec3(.246,.765,.494))),0.);
          float edge=pow(max(1.-abs(dot(n,v)),.0),3.);
          float sheen=pow(max(dot(n,normalize(v+vec3(.193,.631,.371))),0.),29.);
          float stripe=1.-smoothstep(.16,.5,fwidth(cloth.y));
          float weave=(1.-smoothstep(.025,.08+fwidth(cloth.y)*.67,abs(fract(cloth.y+.5)-.5)))*stripe;
          vec3 key=vec3(1.167,.884,.682)*(.13+.45*soft);
          outgoingLight=outgoingLight*(vec3(.654,.687,.762)+key)
             + vec3(1.,.913,.841)*(.081*edge+.087*sheen+.024*soft+.354*sheen*abs(cloth.x));
          outgoingLight+=.114*weave*step(.5,-cloth.x);
          #include <opaque_fragment>`)
    }
    const models=new Map()
    function cut(key,palette,build){
       let f=models.get(key)
       if(!f){
          const pos=[],idx=[],inks=[],uv=[],gain=[]
          function point(x,y,z,dye,fac=1,gloss=0,pin=0){
             pos.push(x,y,z);inks.push(dye);gain.push(fac);uv.push(gloss,pin)
          }
          // Each station is height, two radii, then the centre offset.
          // Shifting that centre keeps knees, elbows and heads articulated.
          function loft(dye,n,cuts,gloss=0,pleats=0,square=1){
             for(let i=0;i<cuts.length;i++){
                const [y,w,d,x=0,z=0,q=1]=cuts[i],a=inks.length
                for(let j=0;j<n;j++){
                   const t=2*PI*j/n,b=a+j,e=a+(j+1)%n,p=1+pleats*(j%2?.5:-.5)
                   const curve=u=>Math.sign(u)*abs(u)**square
                   const X=x+w*curve(sin(t))*p,Z=z+d*curve(cos(t))*p
                   point(X,y,Z,dye,q*(1-.08*(j%2)*min(1,abs(pleats)*6)),gloss,X*29)
                   if(i)idx.push(b-n,e-n,b,e-n,e,b)
                }
             }
          }
          function applique(dye,pts,gloss=.5,gain=1){
             const a=inks.length
             for(const [x,y,z] of pts)point(x,y,z,dye,gain,gloss)
             for(let i=1;i+1<pts.length;i++)idx.push(a,a+i,a+i+1)
          }
          function pin(dye,x,y,z,r,n=6){
             const pts=[]
             for(let j=0;j<n;j++){
                const a=j*2*PI/n
                pts.push([x+r*cos(a),y+r*sin(a),z+.22*r*sin(a)])
             }
             applique(dye,pts,1,1.25)
          }
          build(loft,applique,pin)
          const g=new T.BufferGeometry(),colors=new Float32Array(pos.length)
          g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
          g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
          g.setAttribute('color',new T.BufferAttribute(colors,3))
          g.setIndex(idx);g.computeVertexNormals()
          f={g,inks,gain,colors};models.set(key,f)
       }
       const c=palette.map(v=>ink.set(v).toArray())
       for(let j=0;j<f.inks.length;j++){
          const a=c[f.inks[j]],s=f.gain[j]
          f.colors[3*j]=a[0]*s;f.colors[3*j+1]=a[1]*s;f.colors[3*j+2]=a[2]*s
       }
       k.add(f.g,satin,M)
    }
    function outfit(x,y,z,angle,style,coat,leg,size=1,white=0xeee2d0,stand=false){
       const lounge=style==='lounge',gown=style==='gown',short=style==='cocktail',skirt=gown||short
       const over=style==='trench',pinstripe=style==='suit',down=style==='puffer'
       const shell=[coat,leg,white,0x151319,0xb89357,0xe6dbc4,0x3a3029]
       M.makeRotationY(angle).scale(q.set(size,size,size)).setPosition(x,y,z)
       cut(stand?style+'/tailor':style,shell,(loft,A,pin)=>{
          const R=skirt?.93:1
          // Some boutiques use cloth dress forms with brass neck caps.
          // Others use matte porcelain tilted away from the shop glass.
          if(stand){
             loft(2,10,[[1.481,.063,.061],[1.571,.061,.06]],.184)
             loft(4,12,[[1.565,.067,.064],[1.584,.067,.064],[1.586,.041,.039],
                [1.592,.038,.036],[1.593,.004,.004]],.973)
          }else loft(2,10,[[1.481,.063,.063,0,0,.49],[1.597,.057,.061,.009,-.008,.63],
            [1.615,.068,.079,.011,-.003,.77],[1.659,.077,.088,.013,.006],
            [1.723,.09,.105,.017,-.002],[1.792,.093,.101,.019,-.009],
            [1.827,.081,.087,.019,-.011],[1.861,.05,.054,.018,-.015],[1.872,.006,.006,.018,-.016]],.63)
          for(let s of S){
             const a=s*.094,t=s>0?(over?.018:.053):-.013,b=s*(s>0?.127:.092)
             if(lounge){
                const base=s>0?.469:.392
                loft(3,8,[[.39,.061,.122,b,base+.061,.59],[.421,.066,.119,b,base+.071],
                  [.451,.055,.093,b,base+.058],[.501,.043,.059,b,base]],.435)
                loft(1,10,[[.461,.051,.059,b,base,.68],[.519,.068,.079,b,base-.022],
                  [.639,.076,.087,b-.012*s,base-.008],[.78,.085,.093,b-.023*s,base+.029],
                  [.887,.082,.083,a,base+.015],[.94,.066,.048,a,base-.017,.74]],.18)
                loft(1,10,[[.786,.084,.176,a,.198,.58],[.82,.091,.271,a,.213],
                  [.91,.099,.268,a,.209],[.988,.084,.241,a,.197],[1.009,.026,.21,a,.164]],.173)
             }else loft(3,8,[[.005,.061,.127,b,t+.025,.53],[.029,.061,.137,b,t+.03],
                [.058,.056,.115,b,t+.025],[.114,.044,.062,b,t-.013,.76],
                [.141,.039,.048,b,t-.015,.53]],.96)
             if(!gown&&!lounge){
                const legColor=short?2:1
                const cuts=[[.082,.048,.056,b,t-.015,.62],[.136,.062,.071,b,t-.017],
                   [.274,.073,.078,b-.006*s,t-.016,.9],[.366,.064,.073,b-.013*s,t-.018]]
                if(over)cuts.push([.446,.058,.071,b-.023*s,t,.66])
                else cuts.push([.45,.065,.081,b-.019*s,t+.016,.72],[.518,.069,.085,b-.026*s,t+.013,.88],
                   [.642,.078,.093,a,.012],[short?.765:.825,.076,.101,a,0,.56])
                loft(legColor,8,cuts,pinstripe?-.745:.03)
             }
             const cuff=s>0?.908:.994,L=skirt?2:0
             const E=s*.255*R,F=s*.244*R,hand=s>0?.098:.123
             if(!down)loft(L,8,[[cuff-.017,skirt?.031:.061,.058,F,hand,.75],
                [cuff+.047,skirt?.041:.058,.051,F,hand-.015],
                [1.124,.053,.072,E,.042,.83],[1.167,.056,.064,E,.027,.58],
                [1.192,.059,.074,E,.026],[1.304,.062,.074,E-.017*s,.003],
                [1.412,.068,.081,s*.207*R,-.002],[1.454,.064,.068,s*.191*R,-.004],
                [1.479,.044,.053,s*.171*R,-.003,.91],[1.487,.026,.041,s*.138*R,-.003,.84]],pinstripe?-.7:.15)
             if(!skirt)loft(5,8,[[cuff-.051,.042,.048,F,hand+.011,.86],[cuff+.01,.043,.049,F,hand,.93]],.21)
             loft(2,7,[[cuff-.189,.005,.017,F-.015*s,hand+.054,.69],
                 [cuff-.159,.019,.037,F-.006*s,hand+.046],
                 [cuff-.105,.028,.042,F+.003*s,hand+.029],
                 [cuff-.072,.026,.034,F+.003*s,hand+.014],[cuff-.019,.029,.039,F,hand,.53]],.55)
             A(2,[[F-.012*s,cuff-.073,hand+.028],[F-.041*s,cuff-.107,hand+.059],
                  [F-.035*s,cuff-.134,hand+.063],[F-.009*s,cuff-.114,hand+.055]],.47)
          }
          if(skirt){
             // Bias-cut silk, a cinched waistband and an asymmetrical
             // drape. Alternate hem stations catch light on each fold.
             const h=gown?.043:.675
             loft(0,gown?28:20,[[h,gown?.464:.272,gown?.369:.178,-.017,-.016,.57],
                [h+.036,gown?.458:.261,gown?.366:.169,-.017,-.016,.83],
                [gown?.517:.732,gown?.31:.227,gown?.253:.155,-.003,-.011],
                [.853,.221,.147,.002,-.008],[.931,.194,.13,.004,.001],
                [1.078,.133,.104,.006,.011,.71],[1.122,.134,.109,.006,0]],.873,gown?.177:.129)
             loft(0,12,[[1.072,.132,.105,.006,.011,.72],[1.205,.144,.117],
                [1.334,.179,.144,0,.011],[1.376,.177,.134,0,.006],
                [1.444,.185,.096],[1.467,.182,.084],[1.485,.142,.072],[1.497,.064,.065]],.817)
             loft(1,14,[[1.061,.153,.124,.006,.012,.64],[1.084,.15,.12,.005,.012],
                [1.127,.15,.122,0,.001],[1.133,.149,.119,0,0]],.863)
             for(let i=-6;i<=6;i++){
                const t=i/6
                pin(4,.084*t,1.412+.071*t*t,.142-.063*t*t,.0065)
             }
             pin(5,0,1.393,.161,.013)
             A(1,[[-.133,1.111,.13],[.123,1.121,.13],[.187,.914,.099],[.026,1.016,.155]],.746)
          }else if(down){
             // The winter coats at 767 Fifth have individually quilted
             // baffles. Keep the shell, hood, cuff and zip on one form.
             const bands=[]
             for(let j=0;j<7;j++){
                const y=.749+j*.11,w=.241+.023*cos(j*1.027),d=.19+.009*sin(j*.711)
                bands.push([y,w-.023,d-.013,0,0,.56],[y+.027,w,d],[y+.067,w+.006,d+.009],[y+.101,w,d-.009])
                A(3,[[-.014,y,.214],[.014,y,.214],[.014,y+.118,.214],[-.014,y+.118,.214]],.817)
             }
             bands.push([1.519,.227,.16],[1.57,.139,.117],[1.572,.07,.079,0,0,.61])
             loft(0,12,bands,.981)
             for(let s of S){
                const cuff=s>0?.896:.963,E=s*.267,series=[]
                for(let j=0;j<5;j++){
                   const y=cuff+j*.104,u=E-j*.006*s,z=.098-j*.021
                   series.push([y,.068,.079,u,z,.61],[y+.036,.087,.09,u,z],[y+.092,.079,.091,u,z])
                }
                series.push([1.493,.046,.067,s*.202,.017],[1.511,.002,.002,s*.173,0])
                loft(0,8,series,.826)
                A(3,[[s*.106,1.03,.202],[s*.118,1.023,.202],[s*.177,.89,.154],[s*.161,.891,.154]],.772)
             }
             loft(0,11,[[1.439,.187,.128,0,-.118],[1.522,.223,.142,0,-.097],[1.601,.198,.118,0,-.073],
                          [1.652,.156,.086,0,-.065],[1.629,.116,.041,0,-.078,.5]],.85)
             pin(4,.006,1.418,.224,.019)
             A(5,[[-.038,1.343,.232],[.038,1.343,.232],[.038,1.37,.232],[-.038,1.37,.232]],.338)
          }else{
             const hem=over?.437:lounge?.859:.772
             loft(0,14,[[hem,.002,.002,0,-.006,.43],[hem,.224,.162,0,-.006,.64],[hem+.022,.221,.159,0,-.006],
                [lounge?.911:.854,.218,.137,0,-.008],[.986,.204,.138],
                [1.044,.178,.134,0,-.005,.81],[1.132,.161,.124,.002,-.002],
                [1.246,.171,.119,0,0,.84],[1.357,.204,.129,0,.003],
                [1.431,.217,.119,0,-.003],[1.472,.208,.106],
                [1.511,.123,.087],[1.521,.061,.061,0,.002,.74]],pinstripe?-.747:.21)
             // Rolled, notched lapels. The lining is a panel underneath
             // the outer cloth. No tie or lapel is a box hovering in space.
             A(5,[[-.07,1.508,.127],[.071,1.508,.127],[.082,1.373,.147],
                  [0,1.199,.143],[-.072,1.365,.147]],.13)
             if(!over&&!lounge){
                A(3,[[-.015,1.469,.151],[.014,1.469,.151],[.026,1.227,.155],[-.026,1.227,.157]],.453)
                A(6,[[-.026,1.499,.143],[.024,1.497,.143],[.013,1.461,.156],[-.013,1.461,.156]],.49)
             }
             for(let s of S){
                A(5,[[s*.013,1.486,.154],[s*.052,1.529,.094],[s*.087,1.489,.137],[s*.037,1.431,.151]],.268)
                A(0,[[s*.047,1.536,.08],[s*.139,1.456,.083],[s*.088,1.43,.126],
                     [s*.048,1.457,.126]],.465,1.285)
                A(0,[[s*.054,1.469,.16],[s*.151,1.404,.119],[s*.069,1.276,.165],
                     [s*.004,1.152,.171]],.675,1.179)
                A(3,[[s*.054,1.469,.165],[s*.004,1.152,.175],[s*.001,1.152,.174]],.326)
                A(0,[[s*.066,1.006,.143],[s*.174,.98,.088],[s*.171,.953,.091],
                     [s*.07,.97,.151]],.31,.738)
                const a=over?.058*s:s===1?.012:99
                if(a<1)for(let i=0;i<3;i++)pin(3,a,1.106-i*.087,.15,.0124)
             }
             A(5,[[.074,1.309,.128],[.101,1.338,.123],[.16,1.319,.106],[.144,1.306,.11]])
             A(0,[[.061,1.311,.131],[.16,1.307,.111],[.153,1.284,.11],[.066,1.286,.132]],.35,.73)
             if(lounge)loft(0,12,[[1.019,.161,.131,0,0,.636],[1.081,.184,.132]],.263)
             if(over){
                loft(1,14,[[1.006,.208,.15,0,0,.59],[1.048,.191,.146],[1.073,.184,.144]],.687)
                A(4,[[-.062,1.019,.159],[.041,1.019,.16],[.041,1.068,.158],[-.062,1.068,.157]],1)
                A(1,[[-.05,1.027,.164],[.032,1.027,.164],[.032,1.061,.161],[-.05,1.061,.161]],.71)
             }
          }
       })
    }
    function bag(x,y,z,angle,color,trim=0xcea672,w=.364,h=.268,d=.17){
       M.makeRotationY(angle).scale(q.set(w,h,d)).setPosition(x,y,z)
       cut('bag',[color,trim,0x201d1a],(loft,A,pin)=>{
          loft(0,20,[[0,.482,.461,0,0,.41],[.086,.508,.5],[.407,.491,.475],
             [.728,.456,.341],[.963,.434,.269,0,0,.73],[1,.365,.189],[1.011,.343,.011]],.818,0,.396)
          const edge=[[-.454,.912,.329],[-.459,.594,.402],[-.385,.474,.439],
             [0,.461,.513],[.385,.474,.439],[.459,.594,.402],[.454,.912,.329]]
          for(let j=0;j<edge.length-1;j++){
             const [a,b,c]=edge[j],[e,f,g]=edge[j+1]
             const t=Math.min(.49,c+.059),u=Math.min(.49,g+.059)
             if(j&&j<5)A(0,[[a,b,c+.018],[e,f,g+.018],[e,.972,u-.112],[a,.972,t-.112]],.604,1.31)
             A(0,[[a,b,c+.032],[e,f,g+.032],[e,f+.028,g+.032],[a,b+.028,c+.032]],.763,.586)
          }
          for(let s of S){
             A(1,[[s*.231,.87,.366],[s*.27,.87,.368],[s*.281,1.081,.236],[s*.215,1.091,.229]],1)
             pin(1,s*.251,.916,.394,.021)
             for(let j=0;j<7;j++){
                const at=(q,u)=>[s*cos(q)*(.237+.038*u),1.069+sin(q)*(.393+.043*u),.183]
                const a=j*H/7,b=(j+1)*H/7
                A(0,[at(a,0),at(b,0),at(b,1),at(a,1)],.657)
             }
          }
          A(1,[[-.097,.411,.579],[.097,.411,.579],[.097,.536,.553],[-.097,.536,.553]],1)
          A(2,[[-.067,.456,.586],[.067,.456,.586],[.067,.494,.579],[-.067,.494,.579]],.74)
          pin(1,0,.475,.601,.027)
       })
    }
    return k.shared.fifthAtelier={outfit,bag}
 }
 window.CityFifthAtelier=fifthAtelier
 const blocks=[
  [57,-241,-73.973719571,40.763340849,134,[
    [1036079,'ivory',56.8,16.46,-271.2,-235.76,'BERGDORF GOODMAN|MEN’S STORE'],
    [1036050,'slate',33.1,16.44,-235.66,-229.17,'HUBLOT'],
    [1036049,'ivory',46.2,16.46,-229.17,-210.94,'LOUIS VUITTON']
  ]],
  [56,-149,-73.974247887,40.762616405,203,[
    [1035792,'tiffany',39.4,16.63,-179.72,-153.8,'TIFFANY & CO.'],
    [1035794,'bronze',25.8,16.67,-153.8,-118.48,'GUCCI|TRUMP TOWER'],
    [1035053,'crown',27.8,-14.09,-179.26,-149,'BVLGARI|MIKIMOTO|CHANEL|Chopard|ZEGNA|AMAN'],
    [1035052,'light',39.3,-14.18,-149,-133.84,'PRADA|724'],
    [1035051,'light',37.9,-14.23,-133.84,-118.7,'720']
  ]],
  [55,-70,-73.974701540,40.761994325,194,[
    [1034830,'light',18.2,-14.19,-100.35,-92.54,'HARRY WINSTON'],
    [1077363,'deco',26.9,-14.22,-92.54,-69.98,'FIFTH AVENUE|LALIQUE'],
    [1034827,'ivory',32.8,-14.15,-69.92,-39.68,'FIFTH AVENUE PRESBYTERIAN CHURCH'],
    [1035776,'slate',41.9,16.47,-100.1,-76.69,'ARMANI|DOLCE & GABBANA'],
    [1035768,'ivory',47.1,16.34,-76.69,-39.49,'OMEGA|SWATCH|MANGO']
  ]],
  [54,10,-73.975160928,40.761364370,96,[
    [1035763,'light',19.918,16.92,1.98,9.76,'META LAB'],
    [1035742,'slate',39.9,16.91,9.78,24.75,'BURBERRY'],
    [1035741,'deco',46.7,16.9,24.77,39.82,'CANADA GOOSE']
  ]],
  [53,89,-73.975614564,40.760742286,106,[
    [1035737,'ivory',43.6,16.26,58.85,76.93,'COACH'],
    [1035738,'light',61.7,16.34,76.99,89.14,'681 FIFTH'],
    [1035724,'slate',29.4,16.43,89.15,104.78,'MICROSOFT'],
    [1035723,'light',26.4,16.5,104.79,112.18,'675'],
    [1035722,'light',28.9,16.54,112.18,120.05,'673'],
    [1034532,'light',33.7,-14.38,58.84,89.04,'SWAROVSKI|680']
  ]],
  [52,169,-73.976073934,40.760112327,147,[
    [1034520,'glass',26.5,-14.56,138.77,198.72,'UNIQLO|ABERCROMBIE & FITCH|ZARA'],
    [1035707,'ivory',22.8,16.5,163.87,183.31,'663'],
    [1035706,'ivory',34.1,16.46,183.32,199.21,'FERRAGAMO|655']
  ]],
  [51,248,-73.976527553,40.759490240,191,[
    [1035481,'slate',13.4,16.46,244.44,278.71,'645 FIFTH AVENUE'],
    [1035479,'cartier',20.4,16.73,217.94,233.18,'Cartier'],
    [1035480,'ivory',27,16.68,233.28,244.42,'647 FIFTH AVENUE'],
    [1034517,'glass',26.473,-14.48,218.06,247.66,'NIKE'],
    [1034516,'light',33.9,-14.46,247.69,278.607,'DYSON|VICTORIA’S SECRET']
  ]]
 ]
 // NYC CityGML roof shells simplified to a half metre. Each row contains top
 // height followed by plan coordinates. Equal heights represent split roofs.
 const roof={
1034516:[[45,-27.5,258.9,-27.5,247.7,-42.6,247.7,-42.6,243.2,-60,243.2,-60.1,268.4,-52,268.4,-52,271.9,-21.1,271.8,-21.1,258.8],[72.2,-27.5,247.7,-42.6,247.7,-42.6,243.2,-60,243.2,-60.1,268.4,-32.6,268.4,-32.6,264.8,-27.5,264.8],[86,-51.9,247.7,-60,247.7,-60,258,-59.2,258,-59.2,264.8,-27.5,264.8,-27.5,247.7,-44.5,247.7,-44.5,251,-51.9,251],[94.5,-44.5,251,-54.5,251,-54.5,251.9,-43.9,251.9,-43.9,248.3,-28.4,248.3,-27.5,247.7,-44.5,247.7]],
1034517:[[145,-26.9,243.2,-26.9,218,-60,218.1,-60,243.2],[151.9,-26.9,243.2,-26.9,218,-60,218.1,-60,243.2],[151.9,-55.8,236.2,-42.6,236.2,-42.6,230,-55.8,230]],
1034520:[[33.2,-99.4,149.7,-105.3,149.7,-105.3,187.6,-99.4,187.6,-99.3,194.2,-61.5,194.1,-61.4,199.1,-14.4,199.1,-14.4,138.5,-61.6,138.5,-61.6,143.6,-99.3,143.6],[39.2,-99.4,149.7,-105.3,149.7,-105.3,187.6,-99.4,187.6,-99.3,194.2,-29.3,194.1,-29.3,182.6,-26.4,182.6,-26.4,154.8,-29.3,154.8,-29.3,143.6,-99.3,143.6],[51.3,-105.3,149.7,-105.3,187.6,-39.6,187.6,-39.6,182.6,-26.4,182.6,-26.4,154.8,-39.6,154.8,-39.6,149.7],[143.4,-91,154.8,-91,182.6,-26.4,182.6,-26.4,154.8],[146.9,-73.5,162.4,-73.5,173.2,-42.4,173.1,-42.4,162.4]],
1034532:[[41.7,-51.5,64.8,-51.3,89.2,-22.7,89.1,-22.9,64.6],[95,-22.8,71.4,-51.4,71.6,-51.3,89.2,-22.7,89.1],[101.8,-22.8,71.4,-51.4,71.6,-51.3,89.2,-22.7,89.1],[105.6,-37.5,75,-37.4,83.6,-29.7,83.6,-29.8,74.9]],
1034827:[[43.6,-75,-63.7,-75,-57.2,-66.9,-57.2,-66.9,-46,-65.3,-46,-65.3,-40.7,-57.8,-40.7,-57.7,-46,-56.8,-46.2,-55.9,-48.2,-56.9,-49.2,-60.1,-49,-60.1,-52.8,-61.7,-52.8,-61.7,-57.1,-59.8,-57.1,-59.8,-59.6,-56.9,-59.6,-56.9,-65,-59.8,-64.9,-59.8,-63.8],[43.6,-23.6,-47.2,-23.6,-40.8,-22.5,-40.8,-22.5,-39.6,-14.1,-39.6,-14.1,-47.2],[51.7,-23.6,-47.2,-23.6,-40.8,-22.5,-40.8,-22.5,-39.6,-14.1,-39.6,-14.1,-47.2]],
1035051:[[43.6,-52.2,-125.9,-46.9,-125.8,-47,-120.8,-33.8,-120.7,-32.3,-122.2,-32.3,-124.2,-19.8,-124.1,-19.8,-128.3,-17.2,-128.3,-17.1,-133.8,-52.2,-133.9],[51.1,-52.2,-128.6,-39.9,-128.6,-39.9,-126.9,-26.1,-126.9,-26.1,-133.9,-52.2,-133.9]],
1035052:[[46.5,-41.8,-149.1,-41.8,-133.9,-16.2,-133.8,-16.1,-149],[46.5,-46,-145.5,-52.1,-145.5,-52.1,-133.9,-46.1,-133.9],[59.9,-46,-145.5,-52.1,-145.5,-52.1,-133.9,-46.1,-133.9]],
1035479:[[24.7,46.7,231.3,46.7,217.6,16.7,217.6,16.7,233.3,33.7,233.3,33.7,230.5,30.4,230.5,30.4,229.5,37.7,229.5,37.7,231.3],[27.3,25.1,221.7,25.1,233.3,33.7,233.3,33.7,230.5,30.4,230.5,30.4,229.5,37.7,229.5,37.7,231.3,46.7,231.3,46.7,217.6,38.7,217.6,38.8,221.7]],
1035480:[[33.6,23.2,242.7,23.2,244.4,43.7,244.4,43.7,233.3,23.3,233.3,23.3,234.6,21.8,234.6,21.8,242.7],[36.2,32,233.3,32,244.4,43.7,244.4,43.7,233.3]],
1035481:[[87.9,63.2,244.4,16.4,244.4,16.4,278.7,70,278.7,70,253.1,63.2,253.1],[184.7,70,253.1,16.5,253.1,16.4,278.7,70,278.7],[190.1,21.1,257.9,21.1,273.9,64.7,273.9,64.7,257.9]],
1035706:[[39.5,46,190.5,46,199.3,55.9,199.3,55.9,188.7,50.9,188.7,50.9,190.6]],
1035707:[[36.4,43.5,170.3,55.9,170.4,56,166.4,47.3,166.4,47.3,163.9,16.5,163.8,16.5,183.3,31.4,183.3,31.4,177.7,43.5,177.7]],
1035737:[[53.6,19.8,62.7,19.8,77,46.6,76.8,46.6,72.2,54.6,72.2,54.5,66.8,52.2,66.9,52.2,62.6,41.8,62.7,41.8,61.6,38.5,58.6,29.1,58.6,26.1,61.4,26.2,62.8],[59.8,26.2,62.8,26.1,67,22.4,67,22.4,72.8,25.8,72.7,25.8,76.9,46.6,76.8,46.6,72.2,54.6,72.2,54.5,66.8,52.2,66.9,52.2,63.6,40.5,63.7,37.7,61.3,29.9,61.4,28.5,62.8],[70.5,29.3,67,29.4,76.9,46.6,76.8,46.6,72.2,54.6,72.2,54.5,66.8],[75.8,30.7,67,30.8,76.9,46.6,76.8,46.6,72.2,54.6,72.2,54.5,66.8]],
1035738:[[65.4,22.9,87.2,22.9,89.2,35.8,89.1,35.8,84.4,42.6,84.4,42.1,76.8,21.2,77,21.2,85.7]],
1035741:[[54.6,46.2,34.4,53.9,34.4,53.9,17.5,46.3,17.5,46.3,24.8,22.1,24.7,22.1,34.6,25.3,34.6,29.4,37.3,42.1,37.3],[65,39,30.8,53.9,30.8,53.9,17.5,46.3,17.5,46.3,24.8,32.7,24.7,33.3,31.6,38.5,31.6]],
1035742:[[87.1,20.5,21.6,24,21.6,24,24.7,46.3,24.8,46.3,9.8,24.1,9.8,24.1,13.3,20.5,13.3],[91.5,20.5,21.6,46.3,21.6,46.3,13.3,20.5,13.3]],
1035768:[[57.7,19.3,-43,61.8,-42.8,61.9,-76.5,21.6,-76.6,21.6,-72.5,19.4,-72.4],[64.8,21.9,-45,61.8,-44.9,61.9,-76.5,24.3,-76.6,24.3,-71.3,21.5,-71.4],[73.4,55.5,-68.9,55.5,-76.5,36,-76.6,36,-68.9]],
1035776:[[61.9,16.5,-90.5,16.4,-76.7,61.9,-76.5,61.8,-49.1,86.7,-49,86.9,-90.3],[69.3,61.9,-90.3,19.7,-90.5,19.6,-76.7,61.9,-76.5,61.9,-66.1,69.3,-66.1,69.3,-75.2,71.2,-75.2,71.3,-81.7,68.2,-81.7,68.2,-84.7,71.1,-84.7,71.1,-87.3,61.8,-87.3],[69.3,80.8,-67.4,74.7,-67.4,74.6,-63.3,66.1,-63.3,66.1,-64.6,62.5,-64.6,62.4,-53.4,66.5,-53.3,66.5,-55.9,80.7,-55.5],[116.8,61.9,-90.3,19.7,-90.5,19.6,-76.7,61.9,-76.5,61.9,-79.3,68.2,-79.3,68.2,-87.3,61.8,-87.3],[118.5,61.9,-90.3,19.7,-90.5,19.6,-76.7,61.9,-76.5,61.9,-79.3,68.2,-79.3,68.2,-87.3,61.8,-87.3]],
1035792:[[53.4,18.7,-177.3,18.8,-153.8,54,-153.8,54,-161.5,51.3,-161.5,51.3,-164.2,46.9,-164.2,46.8,-171.1,54,-171.1,54,-177.4]],
1035794:[[31.4,16.7,-131.9,19.3,-131.9,19.3,-127.3,23,-127.4,22.9,-123.1,26.7,-123.1,26.7,-118.4,52.4,-118.5,52.4,-122.8,56,-122.8,56,-127,59.8,-127,59.7,-148.2,54,-148.2,54,-153.9,16.6,-153.8],[37.6,16.7,-139.1,20.1,-139.1,20,-134.8,23.3,-134.8,23.3,-130.1,27,-130.2,27,-126.9,30.6,-126.9,30.6,-123.7,34.3,-123.7,34.3,-118.5,52.4,-118.5,52.4,-122.8,56,-122.8,56,-127,59.8,-127,59.7,-148.2,54,-148.2,54,-153.9,16.6,-153.8],[46.2,16.6,-144,20.1,-144,20.1,-139.7,23.7,-139.7,23.7,-135.5,27.7,-135.5,27.7,-131.3,31.7,-131.4,31.7,-127.1,35.6,-127.1,35.6,-123,39.6,-123,39.6,-118.5,52.4,-118.5,52.4,-122.8,56,-122.8,56,-127,59.8,-127,59.7,-148.2,54,-148.2,54,-153.9,16.6,-153.8],[201.5,16.6,-144,20.1,-144,20.1,-139.7,23.7,-139.7,23.7,-135.5,27.7,-135.5,27.7,-131.3,31.7,-131.4,31.7,-127.1,35.6,-127.1,35.6,-123,39.6,-123,39.6,-118.5,52.4,-118.5,52.4,-122.8,56,-122.8,56,-127,59.8,-127,59.7,-142.1,56.2,-142.1,56.1,-147.9,52.3,-147.8,52.3,-153.8,16.6,-153.8],[203.1,37.4,-142.2,37.4,-130.3,40.8,-126.6,43.6,-126.6,43.6,-130.3,45.7,-130.3,45.7,-131.9,48,-132,48,-140.3,46.2,-140.3,46.1,-142.1]],
1036049:[[50.2,42,-218.7,46.5,-218.7,46.5,-229.1,27.6,-229.1,27.6,-225.1,20.4,-225.1,20.4,-214.5,42,-214.4],[56.8,46.5,-218.7,46.5,-229.1,27.6,-229.1,27.6,-222.8,25.1,-222.9,25.1,-221.9,23.7,-221.9,23.2,-217.6,27.7,-216.8,27.7,-214.9,34.6,-214.4,35.3,-216.8,37.1,-216.7,37.1,-217.3,39.3,-217.3,39.7,-218.7],[63.8,29.7,-222.8,25.1,-222.9,25.1,-216.8,37.1,-216.7,37.2,-222.2,40.6,-222.2,40.6,-221,46.5,-221,46.5,-229.1,40.6,-229.1,40.6,-225.4,33.8,-225.4,33.8,-222.8,32.6,-222.8,32.6,-226.6,29.7,-226.7]],
1036079:[[70.1,22.6,-265.1,22.5,-241,28.4,-241,28.4,-235.6,46.5,-235.6,46.5,-241,61.5,-241,61.5,-265],[88.6,22.6,-265.1,22.5,-241,36.8,-241,36.8,-235.6,46.5,-235.6,46.5,-241,61.5,-241,61.5,-265],[98.9,25.2,-262.4,25.2,-241,61.5,-241,61.5,-262.4],[123,31.5,-259.3,31.5,-241,58.1,-241,58.2,-259.3],[129.9,37.6,-243.5,37.6,-241,52.4,-241,52.4,-244.1,56.3,-244.1,56.4,-257.2,33.4,-257.2,33.4,-243.5],[134,37.6,-241,52.4,-241,52.4,-244.1,53.8,-244.1,53.9,-254.9,35.8,-254.9,35.8,-245.6,37.6,-245.6]],
 }
 const rect=(h,x,z,X,Z)=>[h,x,z,x,Z,X,Z,X,z]
 roof[1035053]=[rect(51,-63.4,-179,-15,-149.2),rect(67,-61,-176,-18,-149.2),rect(91,-48,-174.6,-20,-149.3)]
 roof[1077363]=[rect(47,-75,-100,-25,-70),rect(182,-74,-100,-31,-70),rect(193.9,-68,-97,-35,-73)]

 const stone=0xd6cdbd,cream=0xe4ddcf,buff=0xb9aa94,grit=0x857c6e,dark=0x212225,
       graphite=0x373b3f,bronze=0x635340,gilt=0xcfa358,rails=0xa4a9a9,blue=0x62bbb7
 const styles={paris:0,ivory:1,light:1,cartier:0,onyx:2,crown:0,hotel:0,deco:3,club:4,slate:5,glass:6,bronze:7,tiffany:8}
 const swatches=[0xd1c7b6,0xcabfab,0x373637,0xbda882,0xae9478,0x46494b,0x547083,0x453936,0xd3cdbf,0xafa697,0xe8e4d7]
 const literals=blocks.flatMap(b=>b[5].flatMap(q=>q[6].split('|'))).concat(['660','TISSOT','UNI','QLO','ユニ','クロ','BOWTIE','ROLEX','665','712','717'])
 // 727 Fifth. The shop axes start at the middle of the Fifth Avenue
 // entrance. Positive x runs south, toward Trump Tower. Depth runs east.
 const tWidth=25.912,tDepth=37.388,tAve=16.63,tCenter=-17.76,tHalf=tWidth/2,tNorth=tDepth*.5
 const showcases=[
   [-5.026,7.426,5.976,3.57,1.047],[5.026,7.426,5.976,3.57,1.047],
   [-7.428,13.233,4.838,3.17,.832],[0,13.117,5.029,2.976,.833],[7.428,13.233,4.838,3.17,.832],
   [-6.793,23.242,5.231,3.532,.91],[6.793,23.242,5.231,3.532,.91],
   [0,24.191,3.286,1.817,.382]
 ]
 function showroomFloor(x,d){
    const a=abs(x)
    if(a<1.26&&d<2.08&&d>=-.916)return d<-.442?-.143:0
    if(abs(d-tNorth)<1.213&&x< -10.61&&x>=-tHalf-1.492)return -.129*min(3,max(0,Math.floor((-tHalf-x)/.373)))
    if(a<10.675&&d>1.982&&d<31.302)return 0
    return null
 }
 function showroomBlock(x,d){
    if(x< -tHalf-.15||d<-.376)return false
    if(x>tHalf+.14||d>tDepth+.07)return false
    if(showroomFloor(x,d)===null)return true
    const a=abs(x)
    if(d>29.7&&a<4.312)return true
    if(d>28.718&&abs(a-6.041)<1.393)return true
    for(const [u,v,w,h,r] of showcases){
       const dx=abs(x-u)-w*.5,dz=abs(d-v)-h*.5
       if(dx<.22&&dz<.22&&dx+dz<.321-r)return true
    }
    return false
 }
 const landmarkShop={
    ignoreBins:['1035792'],phased:true,
    walk(u,v){return showroomFloor(v-tCenter,u-tAve)},
    block(u,v){return towerFoot(u,v-149)||showroomBlock(v-tCenter,u-tAve)},
    prepareView(group,eye,site){
       if(site.current!==0)return
       const [u,v]=site.toLocal(eye.x,eye.z),x=v-tCenter,d=u-tAve,h=eye.y-site.Y
       const inside=abs(x)<14.65&&d> -2&&d<tDepth+.4&&h<9.53
       const fifth=d<=.91&&abs(x)<4.17-d*1.122&&h<5.16-d*.821
       const side=x< -11.2&&abs(d-tNorth)<4.53-(x+tHalf)*1.177&&h<5.711-(x+tHalf)*.796
       const active=inside||fifth||side
       if(group.fifthShowroom===active)return
       group.fifthShowroom=active
       for(const m of group.children)if(m.material?.userData.fifthShowroom)m.visible=active
    }
 }

 function quartz(k,cache){
    const {T}=k,rand=k.rng(72740),map=k.tex(256,256,(g,w,h)=>{
       const pixels=g.createImageData(w,h),a=pixels.data
       for(let b=0;b<h;b+=12)k.phases(function mineral(){
       for(let j=b;j<min(h,b+12);j++)for(let i=0;i<w;i++){
          const u=2*PI*i/w,v=2*PI*j/h,o=(i+j*w)*4
          const split=sin(3*u+v*5+sin(11*v+u*2)+sin(u+v)*4+.36*sin(u*28-v)+.12*rand())
          const vein=sin(u-v*3+sin(v*8-u*3)+.42*sin(v*13+u*17))
          const chip=rand()-.5,flake=rand()-.5
          const c=188+44*chip+38*flake+3.5*split+1.9*vein-22*Math.pow(max(0,vein),29)
          a[o]=c+5+flake*7;a[o+1]=c+1+chip*9;a[o+2]=c-3-3*vein;a[o+3]=255
       }
       })
       k.phases(function pigment(){g.putImageData(pixels,0,0)})
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(.61,.61)
    k.phases(function publishStone(){map.needsUpdate=true;cache.quartz=map})
 }
 function stonePanel(k,base,mode){
    const {T}=k
    const m=new T.MeshStandardMaterial({map:base,roughness:mode===2?.37:.693,color:mode===1?0xfff8f1:mode===0?0xffffff:0x848986})
    m.onBeforeCompile=s=>{
       s.uniforms.tCourse={value:mode}
       s.vertexShader='varying vec2 tFace;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ntFace=uv;')
       s.fragmentShader='varying vec2 tFace;uniform float tCourse;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 q=tFace;
          vec2 stepSize=tCourse==0.?vec2(1.594,.856):vec2(1.61,1.045);
          vec2 uv=q/stepSize;
          vec2 cell=floor(uv);
          float n=fract(sin(dot(cell,vec2(15.373,117.661)))*3773.);
          vec2 e=abs(fract(uv+.5)-.5),dd=fwidth(uv)+.0001;
          vec2 edge=(1.-smoothstep(vec2(.0016),.006+dd*.6,e))*(1.-smoothstep(vec2(.016),vec2(.053),dd));
          float seam=max(edge.x,edge.y);
          if(tCourse==0.)outgoingLight*=vec3(1.103,1.031,.955)*(.906+n*.093)*(1.-.51*seam);
          else if(tCourse==1.)outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.25,.61,.14))),.55)*vec3(1.487,1.412,1.269)*(.956+.081*n)*(1.-.39*seam);
          else outgoingLight*=vec3(1.14,1.26,1.4)*(1.-.333*seam);
          #include <opaque_fragment>`)
    }
    return m
 }
 function curtain(k,kind){
    const {T}=k
    const m=new T.MeshStandardMaterial({roughness:.214,metalness:.24,color:0x607c83})
    m.onBeforeCompile=s=>{
       window.CityLocalGlass?.(k,s,true)
       k.night?.emission(s)
       s.uniforms.tiffanyPane={value:kind}
       s.vertexShader='varying vec2 tUv;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ntUv=uv;')
       s.fragmentShader='uniform float tiffanyPane;varying vec2 tUv;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 N=inverseTransformDirection(normal,viewMatrix);
         vec3 R=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
         vec3 W=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
         float height=R.y;
         float r=atan(R.z,R.x)*16.;
         vec2 uv=vec2(r,asin(clamp(R.y,-.999,.999))*13.);
         float box=fract(sin(floor(r*.673)*8.8)*374.231);
         float edge=.31+.57*box;
         vec2 q=fract(uv*2.141);
         float dark=smoothstep(.02,.09,q.x)*smoothstep(.03,.11,q.y)*smoothstep(.0,.081,.9-q.x)*smoothstep(.01,.15,.8-q.y);
         vec3 towers=mix(vec3(.35,.304,.24),vec3(.12,.182,.225),dark)*(.67+box*.57);
         vec3 sky=mix(vec3(.81,.892,.931),vec3(.244,.42,.619),max(0.,height));
         vec3 image=mix(towers,sky,smoothstep(edge-.007,edge+.007,height));
         #ifdef CITY_LOCAL_GLASS
           vec2 slope=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/max(.084,dot(N,R));
           image=mirrorVista(W,N,slope,image,image,.923);
         #endif
         #ifdef CITY_INTERIOR
           image=nxOutside(image);
         #endif
         float fresnel=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
         if(tiffanyPane<.5){
           float id=floor(W.x*.31+W.z*.281);
           float blink=fract(sin(id*.21+13.*floor(W.y*.204))*128.124);
           float beaded=smoothstep(.79,.94,fract(tUv.x*9.56));
           float lit=1.-smoothstep(.023,.11,abs(fract((W.y-1.31)*.204)-.766));
           vec3 back=mix(vec3(.047,.077,.081),vec3(.19,.398,.343),step(.47,blink)*.51);
           back+=lit*vec3(.87,.703,.349)*step(.337,blink);
           outgoingLight=mix(back,image*(1.-.139*beaded),.267+.351*fresnel)+outgoingLight*.104;
         }else if(tiffanyPane<1.5){
           vec3 recess=vec3(.011,.014,.021)+vec3(.129,.043,.012)*step(.891,fract(W.x*.303-W.z*.285));
           outgoingLight=image*(.211+.207*fresnel)+recess+.071*outgoingLight;
         }else if(tiffanyPane>3.5){
           // Cast, patterned glass on Fifth. Resolve its ribbed surface
           // only at distances where individual lines remain visible.
           float u=tUv.x*18.93,v=tUv.y;
           float rib=cos(6.28318*u)*(1.-smoothstep(.13,.48,fwidth(u)));
           float glow=step(.271,fract(sin(floor(W.x+W.z*2.1)*12.412)*48.67));
           float shelf=1.-smoothstep(.011,.032+fwidth(v),abs(mod(v+.416,.617)-.308));
           float paint=1.-smoothstep(.228,.962,abs(v-2.113));
           vec3 base=mix(vec3(.079,.089,.09),vec3(.193,.17,.138),glow);
           base+=vec3(.212,.141,.069)*(shelf*.335+.356*paint)*glow;
           outgoingLight=(base+.206*image+.253*image*fresnel)*(.909+.144*rib)+.118*outgoingLight;
         }else if(tiffanyPane>2.5){
           vec2 local=vec2(dot(W.xz,vec2(N.z,-N.x)),W.y);
           vec2 lintel=floor(local-tUv+.119);
           float dimmer=fract(sin(dot(lintel,vec2(1.641,3.946)))*483.);
           float up=1.-smoothstep(37.52,40.73,W.y);
           float fold=tUv.x+.016*sin(tUv.y*2.2);
           float drape=.76+.12*sin(23.641*fold)+.07*sin(37.381*fold);
           float reveal=smoothstep(.06,.27,tUv.x)*smoothstep(.03,.52,tUv.y);
           vec3 room=vec3(.391,.181,.072)*(.324+1.072*up)*drape*(.153+.847*smoothstep(.232,.611,dimmer));
           float stripe=exp(-39.*pow(abs(tUv.x-.82-.21*dimmer),2.))*exp(-.346*pow(abs(tUv.y-1.32),2.));
           room+=vec3(.376,.161,.039)*stripe*dimmer;
           outgoingLight=image*(.166+.217*fresnel)+room*reveal+.068*outgoingLight;
         }else{
           float v=.59+.27*cos(tUv.x*12.6);
           float shine=pow(max(0.,cos(tUv.x*6.283)),7.);
           float band=smoothstep(.22,.76,tUv.y)*(1.-smoothstep(.786,.89,tUv.y));
           float slat=step(.739,fract(tUv.x*4.))*smoothstep(.053,.127,tUv.y);
           float roof=step(.859,tUv.y)+step(tUv.y,.086);
           float frame=step(.85,abs(fract(tUv.x*1.062)*2.-1.));
           vec3 conference=vec3(.123,.071,.047)+vec3(.289,.184,.107)*step(.411,fract(sin(floor(tUv.x*.492))*17.));
           vec3 floorLamp=step(.71,tUv.y)*step(tUv.y,.744)*vec3(.749,.512,.31)*(1.-frame);
           outgoingLight=mix(vec3(.098,.214,.285),image,.279)+vec3(.442,.561,.656)*(.129+.457*v+.348*shine+.181*slat)+
             band*(conference*.444+floorLamp)+.061*outgoingLight-.123*roof;
         }
         #include <opaque_fragment>`)
    }
    return m
 }
 function tShopSigns(k){
    const {T}=k
    const map=k.tex(768,384,(g,w,h)=>{
       g.textAlign='center';g.textBaseline='middle'
       function word(x,y,text,h,ink,span){
          g.font=h+'px Georgia';g.fillStyle=ink
          const widths=[...text].map(t=>g.measureText(t).width)
          const gap=(span-widths.reduce((a,b)=>a+b))/(widths.length-1)
          let q=x-span*.5
          for(let j=0;j<text.length;j++){
             g.fillText(text[j],q+widths[j]*.5,y);q+=widths[j]+gap
          }
       }
       word(384,48,'TIFFANY & CO.',72,'#fff5da',706)
       word(384,138,'TIFFANY & CO.',68,'#6f5b49',714)
       const center=[96,288]
       g.save();g.translate(...center)
       const dial=g.createRadialGradient(0,0,5,0,0,89)
       dial.addColorStop(0,'#fff5c1');dial.addColorStop(.76,'#ffe693');dial.addColorStop(1,'#b79a5a')
       g.fillStyle=dial;g.beginPath();g.arc(0,0,91,0,PI*2);g.fill()
       for(let j=0;j<60;j++){
          g.fillStyle='#332718';g.fillRect(-.72,-85,1.43,j%5?3.3:5.6);g.rotate(PI/30)
       }
       g.font='bold 19px Georgia';g.fillStyle='#302117'
       for(let s of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
          g.fillText(s,0,-65,31);g.rotate(PI/6)
       }
       for(let a of [-.972,1.086]){
          g.save();g.rotate(a);g.fillRect(-2.4,-44,4.8,55)
          g.beginPath();g.moveTo(-4,-36);g.lineTo(0,a<0?-52:-59);g.lineTo(4,-36);g.fill();g.restore()
       }
       g.beginPath();g.arc(0,0,6,0,PI*2);g.fill();g.restore()
       word(304,269,'727',73,'#ecdbba',162)
       word(581,244,'TIFFANY & CO.',30,'#fff8ef',287)
       word(584,296,'NEW YORK',18,'#fff5df',182)
       word(585,341,'1837',14,'#f2d7a3',76)
    })
    const m=new T.MeshBasicMaterial({map,alphaTest:.16,color:new T.Color(1.415,1.22,1.06)})
    m.userData.noShadow=true
    return m
 }

 // Ground floor screens. A locally drawn pair of curved Manhattan
 // panoramas, one over the park and one through the towers of Midtown.
 function pictureWindows(k,cache){
    const {T}=k
    const map=k.tex(1152,576,(g,w,H)=>{
       const h=H/2,cpu=g.getContextAttributes?.()?.willReadFrequently
       // A CPU canvas can defer work even across yields. Materialise
       // each layer before a later batch inherits all of its paint cost.
       function finishPaint(){if(cpu)g.getImageData(0,0,1,1)}
       function picture(n){
          const r=k.rng(727003+n),park=n===0
          g.save();g.translate(0,n*h)
          g.beginPath();g.rect(0,0,w,h);g.clip()
          const sky=g.createLinearGradient(0,0,0,203)
          sky.addColorStop(0,park?'#036ea3':'#0e69a4')
          sky.addColorStop(.29,park?'#55b5dc':'#58acdf')
          sky.addColorStop(.709,park?'#f0c9af':'#f6bd98')
          sky.addColorStop(1,'#fff1d0')
          g.fillStyle=sky;g.fillRect(0,0,w,h)
          for(let row=0;row<110;row+=22)k.phases(function cloudBand(){
             for(let i=row;i<row+22;i++){
                const x=r()*w,y=r()*131,s=17+r()*79
                const cloud=g.createLinearGradient(0,y-5,0,y+8)
                cloud.addColorStop(0,'rgba(255,241,222,0)')
                cloud.addColorStop(.41,'rgba(255,237,221,.32)')
                cloud.addColorStop(1,'rgba(251,223,211,0)')
                g.fillStyle=cloud
                g.beginPath();g.ellipse(x,y,s,2+r()*8,r()*.095-.04,0,2*PI);g.fill()
             }
             finishPaint()
          })
          function tower(x,y,w,h,depth){
             const local=depth>1
             g.fillStyle=depth===0?'#a0a3b6':depth===1?(r()<.5?'#887b8a':'#7d8b9b'):['#b98977','#a6a8a7','#917369','#e1baa1','#537185','#8c8590'][Math.floor(r()*6)]
             g.fillRect(x,y,w,h)
             g.fillStyle=local?'#454458aa':'#736f864a';g.fillRect(x+w*.61,y,w*.4,h)
             if(w>7){
                g.fillStyle=local?'#ffce97':'#e3bea7'
                g.fillRect(x,y,w,1.14)
                for(let b=2;b<h;b+=local?4:6){
                   g.fillStyle=local?'#3945627f':'#5552734d'
                   g.fillRect(x+.72,y+b,w-1.17,1.39)
                   if(local){
                     g.fillStyle=r()<.51?'#fff3c9':'#8fb3c7'
                     g.fillRect(x+1+r()*(w-3.4),y+b,2.31,1.17)
                   }
                }
                if(local)for(let a=2;a<w;a+=4.51){
                   g.fillStyle='#d3a99780';g.fillRect(x+a,y+2,1.05,h-2)
                }
             }
             if(r()<.57){
                g.fillStyle='#735c69';g.fillRect(x+w*.251,y-r()*6,w*.36,5)
             }
          }
          const line=park?169:191
          for(let d=0;d<2;d++)k.phases(function horizon(){
             for(let j=-7;j<w;j+=3+r()*8){
                let y=97+r()*56+d*16-11*sin(j*.019)
                tower(j,y,4+r()*12,line+4-y,d)
             }
             finishPaint()
          })
          k.phases(function spires(){
             if(park){
                for(const [x,y,w] of [[173,74,19],[215,30,9],[407,16,12],[579,52,17],[693,67,17],[783,79,22],[861,21,10],[1001,46,14]]){
                   tower(x,y,w,182-y,2)
                   g.fillStyle='#f2d8c4';g.fillRect(x-.15,y,.91,183-y)
                }
             }else{
                // Tiered limestone tower and the tapered glass spire.
                for(let j=0;j<6;j++){
                   const y=89-j*9,d=22-j*3
                   tower(346-d,y,d*2,204-y,2)
                }
                g.fillStyle='#79768a';g.fillRect(344,28,4,55);g.fillRect(345,8,1.6,32)
                g.fillStyle='#7b98ad';g.beginPath();g.moveTo(716,221);g.lineTo(731,49);g.lineTo(755,49);g.lineTo(768,221);g.fill()
                g.fillStyle='#c4d1d2';g.beginPath();g.moveTo(731,49);g.lineTo(743,215);g.lineTo(755,49);g.fill()
                g.fillStyle='#516777';g.fillRect(742,10,1,43)
             }
             finishPaint()
          })
          if(park){
             k.phases(function lawn(){g.fillStyle='#7c8d5d';g.fillRect(0,168,w,120)})
             const autumn=['#404329','#5d6239','#73653a','#93814f','#b17547','#9f6638','#a35932','#c56438','#b78046','#d18348']
             for(let row=0;row<1867;row+=46)k.phases(function trees(){
                for(let i=row;i<min(row+46,1867);i++){
                   const x=r()*w,y=166+r()*124,R=r()*7.7+1.6
                   const light=autumn[Math.floor(10*r())]
                   g.fillStyle='#4c394980';g.beginPath();g.ellipse(x,y+2,R,R*.84,0,0,2*PI);g.fill()
                   g.fillStyle=light
                   for(let t=0;t<5;t++){
                      const a=t*1.26,X=x+sin(a)*R*.58,Y=y+cos(a)*R*.412
                      g.beginPath();g.ellipse(X,Y,R*.57,R*.413,0,0,2*PI);g.fill()
                      g.fillStyle='#ffca8d67';g.fillRect(X+R*.18,Y-R*.413,R*.63,.96)
                      g.fillStyle=light
                   }
                }
                if(row%92===46||row+46>=1867)finishPaint()
             })
             k.phases(function lake(){
                g.fillStyle='#799099';g.beginPath();g.ellipse(561,218,171,14,-.07,0,2*PI);g.fill()
                for(let i=0;i<207;i++){
                   const x=400+r()*305,y=218-(x-560)*.07+r()*10-5
                   g.fillStyle='#f1dbc573';g.fillRect(x,y,8.4*r(),.61)
                }
                finishPaint()
             })
          }else for(let d=0;d<2;d++){
             // Preserve the variable-width tower sequence across yields.
             let j=-10
             for(let i=1;i<=4;i++)k.phases(function skylineStrip(){
                for(;j<w*i/4;j+=7+r()*20){
                   const y=125+31*d+r()*73-12*cos(j*.04)
                   tower(j,y,15+16*r(),288-y,2)
                }
                finishPaint()
             })
          }
          k.phases(function finishPanel(){g.restore()})
       }
       k.phases(function cityPark(){picture(0)},function skyline(){picture(1)})
    },true)
    map.name='Fifth Avenue park and skyline panorama'
    const m=new T.MeshBasicMaterial({map,color:new T.Color(1.084,.967,1.124),side:T.DoubleSide})
    m.userData.noShadow=m.userData.fifthShowroom=true
    k.phases(function publishPanel(){map.needsUpdate=true;cache.panel=m;k.prepare?.queueTexture?.(map)})
 }

 function displayFinish(k,b,panel,stone){
    const {T}=k
    const C=cos(b.ry),D=sin(b.ry)
    const origin=new T.Vector3(b.x+tAve*C+tCenter*D,k.height?.(b.x,b.z)||0,b.z-tAve*D+tCenter*C)
    const basis=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(H-b.ry))
    function finish(color,mode=0){
       const glass=mode===5
       const m=new T.MeshBasicMaterial({color,transparent:glass,depthWrite:!glass,side:T.DoubleSide})
       m.userData.fifthShowroom=m.userData.noShadow=true
       m.customProgramCacheKey=()=> 'fifth.pavilion.1'
       m.onBeforeCompile=s=>{
         Object.assign(s.uniforms,{roomFrame:{value:basis},roomCenter:{value:origin},roomSurface:{value:mode},roomPanels:{value:panel.map},roomGrain:{value:stone}})
         const common='varying vec3 vShop,vShopN;uniform mat3 roomFrame;uniform vec3 roomCenter;\n'
         s.vertexShader=common+s.vertexShader.replace('#include <project_vertex>',`
             vShop=roomFrame*(position-roomCenter);vShopN=roomFrame*normal;
             #include <project_vertex>`)
         s.fragmentShader=common+`
         uniform float roomSurface;
         uniform sampler2D roomPanels,roomGrain;
         float retailNoise(vec2 p){return fract(sin(dot(p,vec2(12.6,36.971)))*13371.31);}
         float retailCase(vec2 p,vec2 size){
            vec2 q=abs(p)-size;
            return max(max(q.x,q.y),.707*(q.x+q.y+.82));
         }
         float woodJoint(vec2 u){
            vec2 dd=fwidth(u)+vec2(.0001),edge=abs(fract(u+.5)-.5);
            vec2 v=(1.-smoothstep(vec2(.002),vec2(.007)+dd*.54,edge))*(1.-smoothstep(vec2(.029),vec2(.22),dd));
            return max(v.x,v.y);
         }
         vec3 windowLook(vec3 p,vec3 R){
            float a=(sign(R.x)*11.186-p.x)/(abs(R.x)<.00001?.00001:R.x);
            vec2 q=p.zy+R.zy*a;
            float d=-q.x;
            vec2 uv=vec2((d-3.1)/28.45,clamp((q.y-1.)*.179,.015,.984)*.5+(R.x<0.?.5:0.));
            float local=mod(d-4.526+1.409,2.818)-1.409;
            float lower=step(1.,q.y)*step(q.y,5.163);
            float cap=1.-smoothstep(.995,1.1,length(vec2(local,q.y-5.163)));
            float inside=max(lower,cap)*(1.-smoothstep(.96,1.07,abs(local)));
            inside*=step(3.137,d)*step(d,31.393);
            float lead=(1.-smoothstep(.016,.04,abs(abs(local)-.414)))+(1.-smoothstep(.011,.033,abs(mod(q.y,1.276)-.51)));
            vec3 view=texture2D(roomPanels,uv).rgb;
            return mix(vec3(.63,.471,.362),view*1.18*(1.-.65*min(1.,lead)),inside);
         }
         vec3 sparkle(vec3 p,vec3 R){
            vec2 q=p.xz+R.xz*(7.251-p.y)/max(.01,R.y);
            float y=abs(q.x);
            float right=step(0.,R.y);
            float fall=smoothstep(1.86,2.35,y);
            float axis=1.-smoothstep(1.88,2.341,y);
            float chevron=mod(-q.y-abs(q.x)*1.43,.751);
            float panel=1.-smoothstep(.23,.349,abs(chevron-.37));
            float light=(1.-fall)*(.44+.76*panel)*right*step(-31.,q.y)*step(q.y,-3.);
            vec2 beam=vec2(mod(y+.61,1.122)-.561,mod(q.y+.78,1.56)-.78);
            float fire=exp(-74.*dot(beam,beam))*fall*right;
            return vec3(.735,.871,1.05)*light+vec3(1.305,1.022,.673)*fire;
         }
         `+s.fragmentShader.replace('#include <opaque_fragment>',`
           vec3 p=vShop,n=normalize(vShopN+vec3(.0001)),eye=normalize(roomFrame*(cameraPosition-roomCenter)-p);
           if(dot(n,eye)<0.)n=-n;
           vec3 r=reflect(-eye,n),A=abs(n);
           float x=abs(p.x),y=p.y,d=-p.z;
           vec2 q=A.y>.63?p.xz:vec2(A.z>A.x?p.x:p.z,y);
           float grain=texture2D(roomGrain,q*.514).g;
           float fall=1.-smoothstep(7.42,12.,x);
           float shadows=.68+.32*smoothstep(0.,.82,y);
           float bounce=.576+.207*max(0.,dot(n,normalize(vec3(-p.x*.15,1.,.17))))+.23*fall;
           vec3 lamp=vec3(1.073,.9,.72)*bounce*shadows+vec3(.097,.112,.133)*smoothstep(6.,11.,x);
           float edge=1.-clamp(dot(eye,n),0.,1.);
           if(roomSurface<.5){
              float seam=1.-.079*woodJoint(q/vec2(2.191,1.394));
              outgoingLight*=lamp*(.726+.286*grain)*seam*vec3(1.,.91,.845);
           }else if(roomSurface<1.5){
              vec3 glint=sparkle(p,r);
              float strips=pow(max(0.,cos(7.21*r.x+4.*r.z)),13.);
              vec3 gloss=vec3(.171,.133,.105)*strips+.39*glint+vec3(.083,.086,.104)*edge*edge;
              outgoingLight=outgoingLight*(lamp*(.43+.27*grain)+.53*strips+.46*edge)+gloss;
           }else if(roomSurface<2.5){
              // The alternating rows form a continuous herringbone joint.
              vec2 uv=vec2(p.x+p.z,p.x-p.z)*3.941;
              vec2 i=floor(uv);
              float row=mod(i.y-i.x,10.);
              vec2 tile=row<5.?vec2(4.-row,0.)+fract(uv):vec2(row-5.,0.)+fract(uv.yx);
              vec2 cell=row<5.?vec2(i.x-4.+row,i.y):vec2(i.x,i.y-row+5.);
              float stain=retailNoise(cell);
              float vein=texture2D(roomGrain,vec2(tile.x*.081,tile.y*.842)+stain).r;
              float wood=.69+.32*stain+.34*vein-.332*woodJoint(tile/vec2(5.,1.));
              float a=retailCase(vec2(x-5.026,d-7.426),vec2(2.98,1.775));
              a=min(a,retailCase(vec2(x-7.428,d-13.233),vec2(2.42,1.59)));
              a=min(a,retailCase(vec2(x,d-13.117),vec2(2.51,1.49)));
              a=min(a,retailCase(vec2(x-6.793,d-23.242),vec2(2.61,1.77)));
              a=min(a,retailCase(vec2(x,d-24.191),vec2(1.8,.914)));
              float shadow=.44+.56*smoothstep(-.01,.79,a);
              float edgeDist=min(11.-x,min(d-1.5,31.37-d));
              shadow*=.61+.39*smoothstep(.03,1.74,edgeDist);
              vec3 sheen=sparkle(p,normalize(r+.035*(grain-.41)))*.188+.156*windowLook(p,r);
              shadow*=.88+.28*fall;
              float carpet=smoothstep(.011,.054,min(min(x-2.845,10.797-x),min(d-10.946,27.7-d)));
              vec3 velvet=vec3(.484,.368,.291)*(.845+.262*grain);
              outgoingLight=mix(outgoingLight*wood*vec3(.793,.69,.6)+sheen*(.39+.97*edge),velvet,carpet)*shadow;
           }else if(roomSurface<3.5){
              float tile=retailNoise(floor(q*vec2(5.1,6.2)));
              float shell=.398+.264*tile+.766*grain;
              float kick=.633+.449*smoothstep(.25,.65,y);
              float pool=exp(-9.7*abs(y-.752));
              float iridescence=sin(tile*23.+r.x*7.+r.z*6.);
              outgoingLight*=1.+vec3(.113,.061,.018)*iridescence;
              outgoingLight*=shell*kick*(lamp+.267*edge+.456*pool)*(.968-.156*woodJoint(q*vec2(5.1,6.2)));
           }else if(roomSurface<4.5){
              vec3 view=windowLook(p,r);
              float seam=woodJoint(p.xz/vec2(1.75,1.409));
              outgoingLight=mix(vec3(.132,.102,.083),view,.912)*(1.-seam*.64);
           }else if(roomSurface<5.5){
              outgoingLight=vec3(.062,.047,.04)+.57*windowLook(p,r)+.876*sparkle(p,r);
              diffuseColor.a=.096+.226*edge*edge;
           }else if(roomSurface<6.5){
              float spec=pow(max(0.,sin(r.x*17.+r.z*37.)),18.);
              outgoingLight*=.46+.71*max(0.,n.y)+.5*edge;
              outgoingLight+=sparkle(p,r)*.71+vec3(spec*1.57);
           }else{
              float rim=smoothstep(.44,1.,edge);
              float side=.47+.526*max(0.,n.y)+.18*sin(r.z*2.7+r.x);
              outgoingLight*=vec3(1.,.884,.799)*(.926+.146*grain)*(side+.21*rim+.095*lamp);
           }
           #include <opaque_fragment>`)
       }
       return m
    }
    function flat(color){
       const m=new T.MeshBasicMaterial({color,side:T.DoubleSide})
       m.userData.noShadow=m.userData.fifthShowroom=true
       return m
    }
    const umbra=k.tex(64,64,g=>{
       const grad=g.createRadialGradient(32,32,1,32,32,32)
       grad.addColorStop(0,'#261407d4')
       grad.addColorStop(.48,'#59290e79')
       grad.addColorStop(.72,'#632c0f35')
       grad.addColorStop(1,'#632c0f00')
       g.fillStyle=grad;g.fillRect(0,0,64,64)
    })
    const shadow=new T.MeshBasicMaterial({map:umbra,transparent:true,depthWrite:false})
    shadow.userData.noShadow=shadow.userData.fifthShowroom=true
    return {
       shadow,lacquer:finish(0xecdbc9),sand:finish(0xd8b19c),drape:finish(0xc0a88d),steel:finish(0x654c40,1),gold:finish(0x9b6b44,1),dark:finish(0x372c29,1),
       oak:finish(0xcfad8f,2),nacre:finish(0xe3c5b5,3),mirror:finish(0xafa6a6,4),glass:finish(0xb2d9cf,5),
       crystal:finish(0xcbe3e8,6),diamond:finish(0xffce43,6),boxes:finish(0x79d4ce),cobalt:finish(0x254d78,1),ruby:finish(0xa52f4b,1),pearl:finish(0xefe0c4,1),silk:finish(0xeadaC9,7),
       led:flat(new T.Color(3.15,2.46,1.819)),blue:flat(new T.Color(2.88,3.569,4.605)),
       panel
    }
 }

 function tiffany(k,b,lod,decks,base){
    const {T,group:G,box:B,plane:P,rod:R,sphere:E}=k,near=lod===0
    const cache=k.shared.tiffany||={}
    const W=tWidth,D=tDepth,V=tHalf,F=tNorth,tau=PI*2
    const brass=0x8d7056,rail=0x454540,black=0x15191c,bronze=0x6b584a,steel=0x989995
    const eastStone=0xaea89f,lightStone=0xdcd1bf
    const geo=(a,i,uv)=>{
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(i)
       if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       g.computeVertexNormals();return g
    }
    function patch(points,m,uv){
       const idx=[]
       for(let i=1;i<points.length-1;i++)idx.push(0,i,i+1)
       k.add(geo(points.flat(),idx,uv?.flat()),m)
    }
    function sign(i,x,y,z,w,h){
       const tile=[[0,0,768,96],[0,96,768,96],[0,192,192,192],[192,192,212,156],[402,192,366,191]][i]
       const [a,b,u,v]=tile
       patch([[x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z]],cache.name,
         [[a/768,1-(b+v)/384],[(a+u)/768,1-(b+v)/384],[(a+u)/768,1-b/384],[a/768,1-b/384]])
    }
    const form=new Map(),mat=new T.Matrix4()
    function turn(x,y,z,r,h,profile,m,n=10,slim=1){
       const id=n+':'+profile
       let g=form.get(id)
       if(!g){
          const p=[],idx=[]
          for(let i=0;i<profile.length;i+=2)for(let j=0;j<n;j++){
             const a=tau*(j+.5)/n,q=i*.5*n+j,v=q+(j===n-1?1-n:1)
             p.push(sin(a)*profile[i+1],profile[i],cos(a)*profile[i+1])
             if(i)idx.push(q-n,v-n,v,v,q,q-n)
          }
          g=geo(p,idx);form.set(id,g)
       }
       k.add(g,m,mat.makeScale(r,h,r*slim).setPosition(x,y,z))
    }
    function settings(){
       cache.frontMetal??=new T.MeshStandardMaterial({
          color:0xd0ab72,emissive:0x51321b,emissiveIntensity:.27,metalness:.408,roughness:.241})
       cache.coverLight??=new T.MeshBasicMaterial({color:new T.Color(1.756,1.336,.934)})
       cache.gemLight??=new T.MeshStandardMaterial({
          color:0x77d2cb,roughness:.124,metalness:.21,emissive:0x289796,emissiveIntensity:.44,flatShading:true})
       cache.granite??=stonePanel(k,cache.quartz,0)
       cache.cream??=stonePanel(k,cache.quartz,1)
       cache.marble??=stonePanel(k,cache.quartz,2)
       cache.upper??=curtain(k,0)
       cache.dark??=curtain(k,1)
       cache.curve??=curtain(k,2)
       cache.name??=tShopSigns(k)
       cache.bulb??=new T.MeshBasicMaterial({color:new T.Color(3.4,2.88,1.7)})
       cache.copper??=new T.MeshStandardMaterial({color:0x87b5a3,roughness:.43,metalness:.295})
       cache.polish??=new T.MeshStandardMaterial({color:0xb1c6aa,roughness:.38,metalness:.235})
    }

    function upperBand(span,count){
       const {granite,cream,marble,upper}=cache
       const pitch=(span-(count===3?2.156:2.866))/count
       const u=count===3?2.127:1.829,gap=count===3?.711:.629,pair=2*u+gap
       const top=36.854,sill=12.088,h=top-sill,base=(top+sill)*.5
       B(0,11.529,-.227,span,.995,.741,granite)
       B(0,38.084,-.178,span,2.53,.614,cream)
       for(let j=0;j<=count;j++){
          const lo=j===0?-span*.5:(j-.5-count*.5)*pitch+pair*.5
          const hi=j===count?span*.5:(j+.5-count*.5)*pitch-pair*.5
          B((lo+hi)*.5,base,-.2,hi-lo+.006,h+.126,.751,cream)
          if(j===count)continue
          const X=(j+.5-count*.5)*pitch
          B(X,base,-.208,gap+.008,h+.133,.736,cream)
          B(X,11.481,.176,pair+.201,.621,.193,granite)
          if(near)for(let i=0;i<4;i++)B(X,11.204+i*.183,.321,pair+.166,.124,.172,eastStone)
          for(let s of S){
             const x=X+s*(gap+u)*.5
             B(x,base,-.246,u+.028,h,.087,rail)
             P(x,base,-.168,u,h,upper)
             for(let m=1;m<5;m++){
                const y=sill+h*m/5
                B(x,y,-.001,u,1.651,.254,marble)
                if(near){
                   B(x,y+.826,.004,u,.087,.28,steel)
                   B(x,y-.808,.026,u,.047,.215,bronze)
                }
             }
             if(near){
                for(let t of S){
                   B(x+t*u*.48,base,-.049,.051,h,.157,rail)
                   B(x+t*u*.174,base,-.113,.037,h,.068,steel)
                }
                for(let j=0;j<5;j++)for(let t=0;t<3;t++){
                   const y=sill+h*(j+.5)/5+(t-1)*.911
                   B(x,y,-.127,u,.049,.087,steel)
                }
             }
             // The smaller mezzanine windows are paired below the flutes.
             B(x,9.967,.013,u+.123,2.053,.162,rail)
             P(x,9.976,.098,u-.043,1.904,upper)
             if(near){
                for(let t of S){
                   B(x+t*u*.166,9.967,.124,.039,1.952,.064,steel)
                   B(x,9.967+t*.343,.119,u,.049,.061,steel)
                }
                B(x,8.932,.124,u+.191,.108,.24,eastStone)
             }
          }
       }
       if(near){
          for(let i=0;i<2*count;i++){
             const x=(i+.5-count)*pitch*.5
             B(x,38.926,.121,.443,.381,.247,cream)
             B(x,39.271,.135,pitch*.481,.148,.271,lightStone)
             const shape=[]
             for(let j=0;j<=9;j++)shape.push([x+pitch*(j/9-.5)*.436,39.17-.357*sin(j*PI/9),.142])
             patch(shape,marble,shape.map(([x,y])=>[x*.75,y*.75]))
          }
       }
    }
    function exterior(main){
       const {granite}=cache,span=main?W:D,count=main?3:5,pitch=main?7.927:6.834
       const windows=Array.from({length:count},(_,i)=>(i+.5-count/2)*pitch)
       const width=i=>abs(i)<.25?4.271:main?3.958:3.882
       const H=7.405
       for(let j=0;j<=count;j++){
          const lo=j===0?-span*.5:windows[j-1]+width(windows[j-1])*.5
          const hi=j===count?span*.5:windows[j]-width(windows[j])*.5
          B((lo+hi)*.5,3.251,-.347,hi-lo,H+.903,.671,granite)
          B((lo+hi)*.5,-.127,-.308,hi-lo-.041,.603,.682,eastStone)
       }
       B(0,9.207,-.358,span,3.644,.699,granite)
       for(let x of windows){
          const w=width(x)
          if(abs(x)<.25){
             entry(main)
             continue
          }
          G(x,0,0,0,()=>vitrine(w,main,windows.indexOf(x)))
       }
       upperBand(span,count)
       if(near){
          for(let s of S)banner(s*(main?5.861:5.287),main?s>0:s<0)
          if(main)atlas()
       }
    }
    function entry(main){
       const {granite}=cache
       for(let s of S){
          B(s*2.481,4.039,.013,.739,8.875,.258,granite)
          B(s*2.113,3.667,.062,.108,7.652,.204,bronze)
          B(s*1.902,3.867,-.331,.331,7.083,.666,granite)
          B(s*1.779,3.438,-.179,.185,6.916,.551,bronze)
          B(s*1.692,1.557,-.91,.119,3.138,1.777,bronze)
       }
       B(0,7.938,.106,5.688,1.178,.221,granite)
       for(let i=-2;i<=2;i++){
          const x=i*1.063
          B(x,8.301,.244,1.046,.41,.112,granite,0,.29)
       }
       B(0,3.213,-.201,3.69,.498,.69,bronze)
       for(let i=0;i<6;i++)P(0,3.037+i*.065,.164,3.477,.017,rail)
       sign(1,0,7.743,.242,3.677,.521)
       B(0,3.243,.212,.922,.346,.085,black)
       sign(3,0,3.243,.263,.572,.357)
       B(0,5.343,-.579,3.587,3.33,.082,black)
       P(0,5.294,-.499,3.494,3.264,cache.dark)
       if(near)for(let j=0;j<4;j++)B(0,6.652+j*.102,-.405,3.371,.055,.164,steel)
       if(!near){
          B(0,1.554,-.273,3.617,3.115,.256,black)
          P(0,1.525,-.122,3.58,2.978,cache.dark)
       }else{
          B(0,3.04,-1.032,3.315,.238,1.771,bronze)
          // Folded bronze leaves along the jambs. An actual glazed
          // panel replaces the former solid metal slab behind the glass.
          // The lower kick plates stop before the public tread.
          const gilt=cache.frontMetal,pearl=cache.coverLight
          for(let s of S){
             B(s*1.434,1.462,-.858,.081,2.698,1.524,base.shop)
             for(let y of [.149,2.797])B(s*1.429,y,-.852,.148,.184,1.773,gilt)
             for(let z of [-.024,-1.677]){
                B(s*1.436,1.45,z,.157,2.871,.088,bronze)
                B(s*1.383,1.45,z+.037,.046,2.868,.043,gilt)
             }
             B(s*1.447,.324,-.858,.087,.187,1.607,bronze)
             B(s*1.429,.405,-.868,.102,.039,1.604,gilt)
             B(s*1.438,2.624,-.863,.128,.074,1.604,gilt)
             for(let z of [-.249,-1.298]){
                R(1.315*s,.813,z,1.315*s,1.508,z,.032,gilt,9)
                for(let y of [.885,1.446])R(1.315*s,y,z,1.429*s,y,z,.024,gilt,7)
             }
             // Satin inner returns, security hardware and the reflected
             // ceiling line remain visible edge-on beneath the marquee.
             B(s*1.636,1.495,-.894,.172,2.996,1.752,brass)
             for(let j=0;j<9;j++)B(s*1.542,1.485,-.134-j*.168,.028,2.811,.047,gilt)
             B(1.517*s,2.45,-.892,.046,.034,1.435,pearl)
             for(let p of [1.856,1.978,2.102,2.199]){
                B(s*p,1.646,.193,.057,3.369,.077,gilt)
                B(s*p,.379,.213,.088,.918,.091,rail)
             }
             B(s*2.037,3.865,.129,.32,1.019,.151,rail)
             B(s*2.037,3.864,.238,.179,.71,.081,pearl)
             for(let y of [3.474,4.251])B(s*2.037,y,.233,.231,.062,.199,gilt)
             B(s*2.037,3.862,.289,.025,.71,.025,gilt)
             for(let y of [.689,1.657,2.601])R(s*1.956,y,.195,s*1.956,y+.132,.195,.047,gilt,8)
          }
          for(let i=-4;i<=4;i++)B(i*.343,2.895,-.856,.054,.039,1.454,i%2?bronze:pearl)
          B(0,.009,-.819,2.674,.016,1.616,0x1b494a)
          B(0,.018,-.803,2.537,.009,1.462,0x203937)
          G(0,.026,-.619,0,()=>{
             const pts=[[-.871,0,.116],[.871,0,.116],[.871,0,-.116],[-.871,0,-.116]]
             patch(pts,cache.name,[[.006,.753],[.994,.753],[.994,.996],[.006,.996]])
          })
          // Resolve the sloping corner with two or four granite risers.
          const n=main?2:4,run=main?.442:.373,rise=main?.143:.129
          for(let i=0;i<n;i++){
             const h=-i*rise
             B(0,h-.283,(i+.5)*run,3.512,.558,run,granite)
             B(0,h-.031,(i+.5)*run+.02,3.529,.062,run+.014,lightStone)
          }
       }
       const d=main?2.418:2.211
       B(0,3.669,d*.5,3.827,.346,d,bronze)
       B(0,3.886,d*.5,3.889,.096,d+.065,steel)
       B(0,3.465,d*.5,3.862,.084,d+.048,rail)
       if(near){
          for(let j=-23;j<=23;j++)B(j*.079,3.678,d+.016,.021,.325,.023,steel)
          for(let j=-5;j<=5;j++)B(j*.315,3.414,d*.5,.022,.026,d-.022,rail)
          for(let s of S)for(let z of [.367,d-.331])R(1.481*s,3.386,z,1.481*s,3.424,z,.052,cache.bulb,7)
       }
       B(0,3.681,d+.039,2.634,.344,.044,rail)
       sign(0,0,3.685,d+.069,2.681,.325)
       if(!near)return
       B(0,3.881,d+.076,3.883,.038,.064,cache.frontMetal)
       B(0,3.467,d+.077,3.881,.048,.042,cache.frontMetal)
       for(let s of S){
          // Narrow lettering on both metal returns reads from a walk
          // along the sidewalk, even when the outer sign turns edge-on.
          G(s*1.937,0,d*.5,s*H,()=>{
             B(0,3.683,.011,d-.124,.364,.043,rail)
             sign(0,0,3.689,.047,d-.197,.274)
             B(0,3.487,.032,d-.126,.024,.047,cache.frontMetal)
          })
          for(let u of [-1,1]){
             const z=u<0?.474:d-.538
             R(s*1.694,3.387,z,s*1.694,3.445,z,.079,cache.coverLight,8)
          }
          B(s*2.423,1.478,.179,.513,.789,.089,cache.frontMetal)
          B(s*2.423,1.479,.234,.478,.751,.029,0x184447)
          sign(4,s*2.423,1.579,.266,.456,.222)
          for(let i=0;i<4;i++){
             const n=[.226,.34,.279,.189][i]
             B(s*2.423,1.378-i*.052,.253,n,.009,.009,cache.frontMetal)
          }
       }
       B(0,-.034,main?.473:.404,3.524,.014,.013,cache.frontMetal)
    }

    // A sea of blue silk behind the jewellery. The canopy and the windows
    // stay separate from the room visibility mask, even from across Fifth.
    function displayBackdrop(){
       const map=k.tex(384,640,(g,w,h)=>{
          const sky=g.createLinearGradient(0,0,0,h)
          for(let [t,c] of [[0,'#031424'],[.249,'#06405d'],[.644,'#019b9e'],[.901,'#0d686e'],[1,'#073539']])sky.addColorStop(t,c)
          g.fillStyle=sky;g.fillRect(0,0,w,h)
          const r=k.rng(1837)
          g.save();g.globalCompositeOperation='screen'
          for(let [x,y,a,m,c] of [[-107,291,346,.79,'#93f0ef'],[432,26,390,.52,'#357eac'],[198,536,221,.68,'#5bbaac']]){
             const glow=g.createRadialGradient(x,y,0,x,y,a)
             glow.addColorStop(0,c);glow.addColorStop(1,'#000')
             g.fillStyle=glow;g.globalAlpha=m;g.fillRect(0,0,w,h)
          }
          for(let strip=0;strip<4;strip++){
             g.save()
             if(strip%2){g.translate(w,0);g.scale(-1,1)}
             for(let j=0;j<54;j++){
                const q=j/53,a=q*1.23+.632*strip
                g.globalAlpha=(.053+.46*r())*Math.pow(q,2)+.044
                g.lineWidth=j===53?2.36:.56+.68*r()
                g.strokeStyle=j===53?'#cdfff8':'#6bd7c5'
                g.beginPath()
                g.moveTo(-16,101+strip*121+82*sin(a))
                g.bezierCurveTo(147+33*cos(a),138+143*strip-71*q,242,121+106*strip+78*sin(q*3+strip),399,302+59*strip+41*q)
                g.stroke()
             }
             g.restore()
          }
          g.restore()
          for(let i=0;i<411;i++){
             const a=r()*w,b=r()*h,t=.23+2.51*Math.pow(r(),5)
             g.fillStyle='rgba(213,253,247,'+(.081+.43*r())+')'
             g.fillRect(a,b,t,t)
          }
          const shade=g.createLinearGradient(0,0,w,0)
          for(let [t,c] of [[0,'#000e'],[.13,'#00141e22'],[.23,'#00141e00'],[.77,'#00141e00'],[.88,'#00141e33'],[1,'#000c']])shade.addColorStop(t,c)
          g.fillStyle=shade;g.fillRect(0,0,w,h)
       })
       const m=new T.MeshBasicMaterial({map,color:0xcddddd})
       m.userData.noShadow=true;return m
    }

    function pearlFinish(){
       const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
       m.userData.noShadow=true
       m.onBeforeCompile=s=>{
          const vary='varying vec3 nacreN,nacreEye;\n'
          s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',`
             nacreN=normalize(normalMatrix*normal);
             nacreEye=-(modelViewMatrix*vec4(position,1.)).xyz;
             #include <project_vertex>`)
          s.fragmentShader=vary+s.fragmentShader.replace('#include <opaque_fragment>',`
             vec3 N=normalize(nacreN);
             float e=1.-abs(dot(N,normalize(nacreEye)));
             float glint=pow(max(dot(N,normalize(vec3(.18,.31,1.))),0.),32.);
             outgoingLight=(.57+max(N.y*.6+N.x*.18,-.16)+e*.46)*outgoingLight
              + glint*vec3(.92,.75,.51) + e*e*vec3(.2,.41,.48);
             #include <opaque_fragment>`)
       }
       return m
    }

    // A ribbed, curved shell opens behind each display. Fine vertex
    // shading follows each fold to keep the relief legible at street scale.
    function shell(x,y,z,w,h,tilt,span,ribs,ink){
       const p=[],c=[],i=[],n=ribs*4,Y=5,col=new T.Color(ink)
       for(let a=0;a<=n;a++){
          const u=a/n,angle=tilt+span*(u-.5),rib=.5-.5*cos(u*ribs*tau)
          const radius=1-.118*Math.pow(abs(u*2-1),2)+.051*rib
          for(let b=0;b<=Y;b++){
             const v=b/Y,t=v*radius+.064,swirl=t*angle
             const x1=swirl*.17+sin(angle)*t
             const y1=t*cos(angle),buckle=sin(v*PI)
             p.push(x+w*x1,y+h*y1,z+(.093+.108*rib)*v+.125*buckle)
             const q=(.44+v*.672)*(.43+.57*rib)
             c.push(col.r*q+.178*buckle,col.g*q+.064*buckle,col.b*q+.023*buckle)
             if(a*b){
                const j=a*(Y+1)+b
                i.push(j-Y-2,j-1,j,j-Y-2,j,j-Y-1)
             }
          }
       }
       const g=geo(p,i)
       g.setAttribute('color',new T.Float32BufferAttribute(c,3))
       k.add(g,cache.nacre??=pearlFinish())
    }

    function presentation(x,y,z,j){
       const {frontMetal:gilt,bulb,gemLight:stone,coverLight:pearl}=cache
       const tuxedo=j%2?0x0b4349:0xd5bca3
       const bust=[0,.59,.09,.64,.33,.826,.609,1,.722,.921,.811,.629,.92,.426,1,.396,1.015,.014]
       turn(x,y,z,.302,.756,bust,tuxedo,20,.567)
       turn(x,y-.018,z,.231,.045,[0,.95,.81,1,1,.901,1.01,.011],gilt,14,.625)
       let prev
       for(let i=-8;i<=8;i++){
          const t=i/8,q=abs(t),u=x+.207*t,h=y+.334+.294*q**1.7,d=z+.155-.042*q*q
          if(prev)R(...prev,u,h,d,.0093,gilt,4)
          prev=[u,h,d]
          if(i===0)continue
          gem(u,h,d+.016,.019,.024,i%2?pearl:gilt,2)
       }
       gem(x,y+.271,z+.168,.068,.101,gilt)
       gem(x,y+.271,z+.191,.051,.082,j%2?bulb:stone)
       gem(x-.023,y+.301,z+.236,.007,.008,bulb,2)
       for(let s of S){
          const cx=x+s*.427,l=y-.23
          const fabric=j%3?0x135654:0xc9ccb8
          B(cx,l+.041,z,.244,.101,.307,fabric,0,.139)
          B(cx,l+.089,z+.008,.249,.011,.31,gilt,0,.139)
          B(cx,l+.111,z+.01,.226,.032,.293,fabric,0,.139)
          for(let r of S){
             const a=cx+r*.055
             R(a,l+.081,z,a,l+.278,z,.012,gilt,6)
             gem(a,l+.285,z,.042,.043,s>0?pearl:stone)
             gem(a,l+.213,z+.032,.022,.054,s>0?stone:bulb,2)
          }
       }
    }
    function vitrine(w,main,i){
       const {granite,bulb,frontMetal:gilt,coverLight:pearl,gemLight:stone}=cache
       const j=main?i===0?0:1:i<2?2+i:i+1
       const side=j%2?1:-1
       B(0,-.029,-.367,w,1.022,.713,granite)
       B(0,7.032,-.336,w,.792,.665,granite)
       B(0,3.521,-1.137,w,6.385,.224,black)
       const a=.5*w
       patch([[-a,.367,-.991],[a,.367,-.991],[a,6.687,-.991],[-a,6.687,-.991]],cache.display??=displayBackdrop(),
         side>0?[[0,0],[1,0],[1,1],[0,1]]:[[1,0],[0,0],[0,1],[1,1]])
       for(let s of S){
          B(s*(a-.099),3.502,-.461,.211,6.318,1.026,bronze)
          B(s*(a-.206),3.513,.062,.048,6.224,.071,steel)
       }
       for(let y of [.444,6.654])B(0,y,-.459,w,.17,1.121,bronze)
       sign(4,0,4.643,-.917,2.452,1.147)
       if(!near)return

       for(let s of S){
          B(s*(a-.233),3.471,-.164,.047,6.166,.283,0x27444a)
          B(s*(a-.218),3.489,.104,.039,6.137,.077,gilt)
          B(s*(a-.252),3.512,-.313,.024,6.008,.036,pearl)
          for(let p=0;p<4;p++)B(s*(a-.089+p*.037),3.499,.092,.022,6.185,.07,p%2?rail:gilt)
          B(s*1.29,6.851,.112,.211,.084,.264,bronze)
          B(s*1.291,6.798,.164,.135,.049,.108,bulb)
       }
       B(0,.544,-.512,w-.367,.15,.911,0x104044)
       B(0,.612,-.47,w-.46,.028,.869,0x9ddad4)
       B(0,.517,.112,w-.357,.145,.117,gilt)
       B(0,.602,.136,w-.347,.036,.161,0x594e46)
       B(0,.409,.146,w-.336,.038,.139,0x372c23)
       P(0,3.503,.034,w-.401,6.09,base.shop)
       for(let y of [.627,3.437,6.524])B(0,y,-.033,w-.391,.041,.128,gilt)
       for(let p=-1;p<=1;p++){
          B(p*.873,3.439,-.116,.221,.081,.371,rail,0,-.114)
          B(p*.873,3.387,-.168,.138,.021,.218,pearl)
       }
       // Two scales of scallop, then a window inlaid with paired fans.
       if(j===0||j===4)shell(-.089,.797,-.962,1.335,2.37,-.04,2.771,17,j===0?0xf5e1cc:0x78c3b3)
       else if(j===1||j===2)for(let s of S){
          shell(s*.146,.86,-.951,1.23,s===side?2.274:1.833,s*.726,1.247,9,s===side?0xf8d597:0x9ad2d1)
       }else{
          shell(.243,.846,-.959,1.19,2.38,-.35,1.84,13,0xeae3d4)
          shell(-.316,.85,-.759,1.401,1.71,.831,1.302,7,0xbfd4cd)
       }
       const velvet=0x0e393f
       B(0,.678,-.47,2.885,.116,.744,velvet)
       B(0,.763,-.47,2.769,.068,.736,0x43737a)
       B(0,.813,-.466,2.719,.032,.742,gilt)
       B(0,.855,-.478,2.657,.062,.736,velvet)
       const X=side*.157,top=(j%3)*.128+1.294
       for(let t=-2;t<=2;t++){
          const x=X+.406*t,h=top-[0,.191,.317][abs(t)]-.882
          const frame=t===0?.591:.271
          B(x,.879+h*.5,-.429,frame,h,.527,0x83c5bc)
          B(x,.879+h,-.426,frame+.031,.022,.535,gilt)
          B(x,.903+h,-.427,frame+.023,.031,.543,velvet)
       }
       presentation(X,top+.077,-.446,j)
       // Underlit parcels, watch stands, studded orbit sculptures.
       for(let s of S){
          const offset=s*.837+X,y=top-.283
          if(s===side){
             B(offset,y+.102,-.413,.347,.226,.337,0x43b7b6)
             B(offset,y+.203,-.413,.367,.074,.352,0x65c4bf)
             B(offset,y+.123,-.226,.031,.238,.017,lightStone)
             B(offset,y+.119,-.231,.357,.034,.026,lightStone)
             for(let p of S)B(offset+p*.047,y+.263,-.415,.109,.042,.099,lightStone,0,0,p*.483)
          }else{
             const band=new T.TorusGeometry(.121,.021,4,17)
             k.add(band,gilt,mat.makeRotationX(-.387).setPosition(offset,y+.132,-.368))
             gem(offset,y+.253,-.316,.043,.08,stone)
          }
          const b=s*(1.287+j*.027)
          for(let n=0;n<7;n++){
             const x=b-s*.218*sin(n*.96),h=1.652+n*.18,d=-.59+.162*cos(n*1.47)
             gem(x,h,d,.034+.025*sin(n),.08+.056*cos(n),n%3?gilt:pearl,2)
          }
          B(s*1.593,1.389,-.584,.07,1.571,.13,gilt)
          B(s*1.594,1.38,-.449,.033,1.491,.026,pearl)
       }
       B(0,.758,-.071,.891,.183,.071,velvet)
       sign(0,0,.756,-.029,.759,.098)
    }
    function banner(x,us){
       const cloth=us?'us':'blue'
       const material=cache[cloth]??=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.839,
         map:k.tex(256,160,g=>{
            if(us){
               for(let i=0;i<13;i++){
                  g.fillStyle=i%2?'#fff8ef':'#a91c37';g.fillRect(0,i*160/13,256,13)
               }
               g.fillStyle='#193366';g.fillRect(0,0,107,86.15)
               g.fillStyle='#fdf9e9'
               for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++){
                  const x=8.6+j*17.74+(i%2)*8.87,y=4.866+i*9.68
                  g.beginPath()
                  for(let n=0;n<10;n++){
                     const a=n*PI/5,r=n%2?1.46:3.42
                     g.lineTo(x+sin(a)*r,y-cos(a)*r)
                  }
                  g.fill()
               }
            }else{
               g.fillStyle='#6fcbc2';g.fillRect(0,0,256,160)
               g.font='20px Georgia';g.textAlign='center';g.fillStyle='#13242a'
               g.fillText('TIFFANY & CO.',128,141,216)
            }
         })})
       const Y=8.29,dx=us?-.419:.476
       R(x,Y,.045,x+dx,Y+2.549,3.177,.045,bronze,7)
       E(x+dx,Y+2.587,3.204,.066,.066,.066,brass)
       const p=[],uv=[],idx=[],n=12,m=6
       for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
          const u=i/n,v=j/m,w=.552+.413*u
          const flutter=sin(7.811*u-1.361*v+x*.462)*(.052+.164*v)
          p.push(x+dx*w+flutter-.753*v,Y+2.549*w-1.387*v+flutter*.146,3.177*w+1.093*v+.213*sin(tau*u)*v)
          uv.push(u,1-v)
          if(i*j){
             const a=(n+1)*j+i
             idx.push(a-n-2,a-n-1,a,a,a-1,a-n-2)
          }
       }
       k.add(geo(p,idx,uv),material)
    }

    // Patinated Atlas holding the clock in front of the first band of
    // windows. Limbs use tapered, overlapping forms instead of straight rods.
    function atlas(){
       const {copper,polish}=cache
       const shape=new T.SphereGeometry(1,10,7),position=new T.Vector3(),dir=new T.Vector3()
       const axis=new T.Vector3(0,1,0),rot=new T.Quaternion(),scale=new T.Vector3()
       function limb(a,d,r,tone=copper,rz=r){
          dir.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])
          position.set(...a).addScaledVector(dir,.5)
          const h=dir.length()
          rot.setFromUnitVectors(axis,dir.normalize())
          k.add(shape,tone,mat.compose(position,rot,scale.set(r,h*.5+r*.393,rz)))
       }
       B(0,8.93,.479,1.036,.141,.968,bronze)
       B(0,8.828,.281,.823,.109,.763,steel)
       G(0,8.995,.641,0,()=>{
          const y=2.557
          R(0,y,-.83,0,y,.252,.797,copper,42)
          R(0,y,.229,0,y,.324,.746,rail,42)
          k.add(new T.TorusGeometry(.724,.049,6,44).translate(0,y,.32),polish)
          sign(2,0,y,.353,1.428,1.428)
          E(-.025,.996,.074,.206,.216,.158,copper)
          E(.016,1.242,.026,.178,.301,.118,copper)
          E(.03,1.409,.079,.28,.189,.148,copper)
          E(.011,1.602,.104,.099,.172,.092,copper)
          E(.011,1.726,.164,.131,.186,.126,polish)
          E(.012,1.763,.129,.167,.167,.139,copper)
          for(let s of S){
             E(.025+s*.137,1.434,.178,.148,.087,.081,polish)
             for(let j=0;j<3;j++)E(.014+s*.065,1.154+j*.091,.126,.074,.059,.05,copper)
             const a=s>0?.139:-.096,X=s>0?.027:-.099,z=s>0?.194:.041
             limb([.114*s,.931,.076],[a,.493,z],.103,copper,.117)
             E(a,.481,z,.069,.084,.074,polish)
             limb([a,.465,z],[X,.098,.103],.071,copper,.086)
             E(X,.044,.132,.069,.052,.131,polish)
             const shoulder=[.269*s+.025,1.443,.09],elbow=[s*.627,1.441,.04],palm=[.539*s,1.807,.083]
             E(...shoulder,.103,.102,.114,copper)
             limb(shoulder,elbow,.078,polish)
             E(...elbow,.066,.071,.072,copper)
             limb(elbow,palm,.063,copper)
             limb(palm,[.527*s,1.917,.144],.052,polish)
             for(let i=0;i<3;i++){
                limb([s*(.149+.007*i),1.786-.078*i,.161],[s*(.112+.009*i),1.719-.069*i,.194],.034,copper)
             }
             limb([.013*s,1.754,.282],[s*.075,1.746,.257],.019,copper)
          }
          limb([.008,1.747,.282],[.011,1.693,.294],.019,polish)
          E(.014,1.612,.263,.087,.109,.037,copper)
          turn(-.027,.696,.054,.233,.369,[0,.949,.348,1.086,.81,.997,1,.867],copper,13,.824)
          for(let j=-2;j<=2;j++)limb([-.102+j*.032,1.062,.204],[.114+j*.043,.72,.246],.026,polish)
       })
    }

    function pavilion(){
       const {curve,dark,cream}=cache
       // Close the east party wall and the south boundary. The two street
       // sides themselves consist of recessed openings and stone jambs.
       B(V-.136,19.137,-F,.231,40.415,D-.097,cream)
       B(0,19.12,-D+.179,W-.157,40.459,.284,cream)
       B(-V-.006,5.131,.016,.148,11.786,.151,cache.granite)
       B(-V,25.697,.013,.365,27.262,.373,cream)
       for(const s of S)for(let j=0;j<5;j++){
          const x=(j-2)*4.591
          B(x,38.871,s>0?-.147:-D+.096,4.1,.189,.297,steel)
       }
       function cap(loop,h){
          if(decks?.plate(loop,h,1035792,{plant:false}))return
          const ring=loop.map(([x,z])=>new T.Vector2(x,z)),idx=[]
          for(let [a,b,c] of T.ShapeUtils.triangulateShape(ring,[]))idx.push(a,c,b)
          k.add(geo(loop.flatMap(([x,z])=>[x,h,z]),idx),0x9e9c94)
       }
       cap([[-V,0],[V,0],[V,-D],[-V,-D]],39.4)
       // Keep the measured cuts next to the service lifts on 57th.
       const [height,...points]=roof[1035792][0],loop=[]
       for(let i=0;i<points.length;i+=2)loop.push([points[i+1]+166.76,tAve-points[i]])
       cap(loop,height)
       for(let i=0;i<loop.length;i++){
          const [x,z]=loop[i],[u,v]=loop[(i+1)%loop.length],width=hypot(u-x,v-z)
          G((x+u)/2,0,(z+v)/2,atan2(z-v,u-x),()=>{
             B(0,46.293,-.161,width,13.798,.223,steel)
             P(0,42.112,.027,width,5.525,dark)
             if(near)for(let j=0;j<width-1;j+=2.343){
                B(-width*.5+j+.028,42.1,.051,.047,5.493,.094,rail)
             }
             B(0,44.948,.18,width+.093,.351,.537,steel)
             B(0,53.193,.139,width+.024,.298,.417,steel)
             const n=max(1,Math.round(width/1.344)),step=width/n
             const p=[],uv=[],idx=[],segments=near?5:2
             for(let j=0;j<=n*segments;j++){
                const a=PI*j/segments,x=-width*.5+j*step/segments,z=.092+.268*abs(sin(a)),id=j*2
                p.push(x,45.09,z,x,53.11,z);uv.push(j/segments,0,j/segments,1)
                if(j)idx.push(id-2,id,id+1,id+1,id-1,id-2)
                if(near&&j%segments===0)B(x,49.072,.117,.048,8.069,.067,rail)
             }
             k.add(geo(p,idx,uv),curve)
             if(near)for(let y of [45.612,49.399])B(0,y,.368,width,.075,.084,0xb9c7c8)
          })
       }
    }

    function gem(x,y,z,w,a,m,cut=1){
       const key='diamond'+cut
       let g=form.get(key)
       if(!g){
          const n=cut===1?9:6,p=[],i=[]
          for(let j=0;j<n;j++){
             const t=tau*j/n,u=4*j,v=(u+4)%(n*4)
             p.push(0,-1,0,sin(t),.136,cos(t),.631*sin(t+.24),.902,.631*cos(t+.24),0,1,0)
             i.push(u,v+1,u+1,u+1,v+1,u+2,u+2,v+1,v+2,u+2,v+2,u+3)
          }
          g=geo(p,i)
          g.deleteAttribute('normal');g=g.toNonIndexed();g.computeVertexNormals();form.set(key,g)
       }
       k.add(g,m,mat.makeScale(w,a,w).setPosition(x,y,z))
    }
    function necklaces(x,z,yaw,style){
       const {silk,diamond,gold,crystal,boxes,steel,shadow}=cache.room
       const ring=()=>{
          let g=form.get('ring')
          if(!g){g=new T.TorusGeometry(.052,.0074,4,14);form.set('ring',g)}
          return g
       }
       G(x,.797,z,yaw,()=>{
          const n=style%7
          P(0,-.008,.019,.521,.434,shadow,0,-H)
          if(n===1||n===5){
             // A velvet ramp, watch cuffs, two contrasting stones.
             B(0,.035,0,.418,.068,.258,n===1?silk:steel,.0,.184)
             for(let j=-1;j<=1;j++){
                k.add(ring(),j===0?crystal:gold,mat.makeRotationX(-.421).setPosition(.128*j,.117,.017))
                gem(.128*j,.145,.042,.024,.024,j===1?diamond:crystal,2)
             }
             return
          }
          if(n===4){
             for(let j=-1;j<=1;j++){
                const x=j*.139,h=j===0?.206:.116
                B(x,h*.5,0,.121,h,.191,j===0?boxes:silk)
                B(x,h+.008,0,.131,.018,.203,j===0?boxes:silk)
                B(x,h+.021,0,.014,.013,.21,silk)
                gem(x,h+.059,.032,.031,.036,j===0?diamond:crystal,2)
             }
             return
          }
          if(n===3){
             B(0,.025,0,.349,.058,.251,silk)
             B(0,.062,0,.32,.016,.226,boxes)
             for(let j=-1;j<=1;j++){
                turn(j*.095,.065,0,.041,.141-.043*abs(j),[0,.922,.903,.926,1,.711],silk,7)
                gem(j*.095,.219-.043*abs(j),.012,.036,.034,j===0?diamond:crystal,2)
             }
             return
          }
          const profile=[0,.711,.094,.781,.469,.922,.661,1,.743,.728,.92,.565,1,.539]
          turn(0,0,0,.154,.299,profile,silk,10,.721)
          // Close the top so the plush neck reads correctly from above.
          turn(0,.298,0,.083,.009,[0,.997,1,.033],silk,9,.715)
          let chain=form.get('chain')
          if(!chain){chain=new T.TorusGeometry(.106,.0056,3,18);form.set('chain',chain)}
          k.add(chain,n===2?gold:crystal,mat.makeRotationX(-.695).scale(new T.Vector3(1.129,.988,1)).setPosition(0,.211,.065))
          gem(0,.107,.131,.025,.039,n===2?diamond:crystal)
          if(n===2)for(let j of S)gem(j*.055,.152,.122,.014,.018,crystal,2)
          if(n===6){
             k.add(chain,gold,mat.makeRotationX(-.67).scale(new T.Vector3(1.114,.619,1)).setPosition(0,.209,.071))
          }
       })
    }
    function flowerCard(){
       const rand=k.rng(1878)
       const map=k.tex(192,192,(g,w,h)=>{
          const red=['#883843','#d45673','#ffa6ac','#f1cdc4','#ffdbd8','#ef827b','#cc6483']
          for(let j=0;j<71;j++){
             const t=tau*rand(),r=74*rand(),x=96+r*sin(t),y=96+r*cos(t)
             const color=red[Math.floor(rand()*red.length)],size=2.3+4.912*rand()
             for(let i=0;i<5;i++){
                const a=i*1.257+t
                g.fillStyle=i>2?color:'#ffe2d6'
                g.beginPath();g.ellipse(x+size*sin(a),y+size*cos(a),size,size*.71,a,0,tau);g.fill()
             }
             g.fillStyle='#bd6960';g.beginPath();g.arc(x,y,size*.563,0,tau);g.fill()
          }
       })
       const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.35,color:new T.Color(1.22,1.011,1.09)})
       m.userData.fifthShowroom=m.userData.noShadow=true
       return m
    }
    function flowers(index){
       const {gold,steel,cobalt}=cache.room,rand=k.rng(117+index)
       const bloom=cache.bloom??=flowerCard()
       turn(0,1.167,0,.298,.648,[0,.63,.12,.647,.319,1,.52,.984,.789,.707,.954,.986,1,.91],cobalt,16)
       for(let [y,r] of [[1.21,.204],[1.42,.306],[1.727,.257],[1.806,.29]]){
          turn(0,y,0,r,.036,[0,1,1,1],gold,14)
       }
       for(let i=0;i<19;i++){
          const a=i*2.404+rand()*.7,r=.72+rand()*1.563
          const X=sin(a)*r,Z=cos(a)*r,Y=2.192+rand()*1.669
          R(0,1.621,0,X*.46,1.926+(Y-1.986)*.4,Z*.46,.018,steel,5)
          R(X*.46,1.926+(Y-1.986)*.4,Z*.46,X,Y,Z,.013,gold,5)
          for(let j=0;j<6;j++){
             const u=.45+.515*rand(),x=X*u+.287*(rand()-.5),z=Z*u+.421*(rand()-.5)
             const y=1.77+(Y-1.708)*u+.247*(rand()-.32),scale=.251+.294*rand()
             P(x,y,z,scale,scale*.845,bloom,a+1.169*j,-.451+.816*rand(),rand())
          }
       }
    }
    function island(index){
       const [X,d,w,h,r]=showcases[index]
       const {steel,dark,gold,lacquer,glass,silk,led,nacre}=cache.room
       const x=w*.5,z=h*.5
       const p=[[-x+r,z],[x-r,z],[x,z-r],[x,-z+r],[x-r,-z],[-x+r,-z],[-x,-z+r],[-x,z-r]]
       G(X,0,-d,0,()=>{
          const t=index===7?.386:.625,a=t*.414214
          const inner=[[-x+r+a,z-t],[x-r-a,z-t],[x-t,z-r-a],[x-t,-z+r+a],[x-r-a,-z+t],[-x+r+a,-z+t],[-x+t,-z+r+a],[-x+t,z-r-a]]
          if(index>=5){
             B(0,.563,0,w-2*t,1.121,h-2*t,nacre)
             patch(inner.map(([u,v])=>[u,1.159,v]),silk)
          }
          for(let i=0;i<8;i++){
             const [a,b]=p[i],[u,v]=p[(i+1)%8],theta=atan2(b-v,u-a)
             const [c,d]=inner[i],[e,f]=inner[(i+1)%8]
             const span=hypot(u-a,v-b),rim=hypot(e-c,f-d)
             // The first five octagons are open behind the glass counters.
             for(let [y,mat] of [[.784,silk],[1.158,glass]]){
                patch([[a,y,b],[u,y,v],[e,y,f],[c,y,d]],mat)
             }
             G((u+a)/2,0,(v+b)/2,theta,()=>{
                B(0,.093,-.128,span,.171,.039,dark)
                B(0,.467,-.038,span,.501,.062,nacre)
                B(0,.714,-.033,span+.013,.043,.079,led)
                B(0,.769,-.027,span+.021,.036,.093,steel)
                B(0,.463,-t+.022,rim,.603,.057,nacre)
                B(0,.779,-t+.012,rim+.017,.027,.037,steel)
                B(0,1.152,-t+.012,rim+.014,.021,.031,steel)
                P(0,.966,.014,span,.369,glass)
                B(0,1.153,.016,span+.025,.024,.038,steel)
                B(span*.5,.976,.012,.027,.394,.037,steel)
                const n=max(1,Math.floor((span-.1)/.576))
                if(i%2===0){
                   for(let s of S){
                      B(s*span*.391,.418,.015,.026,.711,.041,gold)
                      B(s*span*.391+.084,.418,.016,.016,.716,.031,steel)
                      B(s*span*.391,.073,-.029,.038,.155,.057,gold)
                   }
                }
                for(let j=0;j<n;j++)necklaces((j+.5-n/2)*(span-.157)/n,-t*.462,.03*sin(3.9*j),j+3*i+index*3)
             })
          }
          if(index===5||index===6)flowers(index)
          if(index===7){
             B(0,1.179,0,.629,.062,.594,gold)
             B(0,1.336,0,.24,.27,.24,dark)
             for(let j=0;j<3;j++){
                const loop=form.get('link')||new T.TorusGeometry(.187,.033,5,17)
                form.set('link',loop)
                k.add(loop,j===1?gold:dark,mat.makeRotationY(.42+1.18*j).scale(new T.Vector3(.834,1.28,1)).setPosition(0,1.588+j*.275,0))
             }
          }
       })
    }

    function arcade(s){
       const {panel,drape,steel,gold,dark,lacquer,led}=cache.room
       G(s*11.193,0,-F,-s*H,()=>{
          // South panels depict Midtown, the opposite wall looks back
          // across the water and tree canopy in Central Park.
          if(s>0)B(0,3.769,-.101,33.249,7.666,.202,lacquer)
          else{
             for(let t of S){
                B(t*9.094,3.769,-.104,14.752,7.674,.203,lacquer)
                B(t*1.622,1.587,-.763,.239,3.216,1.869,steel)
                B(t*1.689,1.624,.057,.163,3.237,.199,dark)
             }
             B(0,5.284,-.553,3.493,4.277,1.364,lacquer)
             B(0,3.223,.144,3.586,.203,.241,steel)
             B(0,3.261,.276,2.917,.064,.021,led)
          }
          for(let j=0;j<10;j++){
             if(s<0&&j===5)continue
             const d=4.526+2.818*j,x=(F-d)*s
             const spring=5.103,rad=1.042
             const loop=[[x-rad,.902,.066],[x+rad,.902,.066]]
             for(let n=0;n<=21;n++){
                const a=n*PI/21,X=x+rad*cos(a),Y=spring+rad*sin(a)
                if(n>0){
                  const [u,v]=loop[loop.length-1]
                  R(X,Y,.081,u,v,.081,.039,dark,5)
                }
                loop.push([X,Y,.066])
             }
             patch(loop,panel,loop.map(([u,v])=>[(d-3.109-(u-x)*s)/28.45,(s<0?.5:0)+.5*(v-.873)/5.538]))
             for(let t of S){
                B(x+rad*t,3.037,.079,.071,4.233,.082,dark)
                B(x+.398*t,3.463,.096,.033,5.192,.038,steel)
             }
             for(let y of [1.918,3.239,4.511,5.093])B(x,y,.095,2.12,.036,.037,steel)
             B(x,.904,.082,2.232,.134,.294,gold)
             B(x,.447,.203,2.117,.839,.42,drape)
             B(x,.796,.449,2.121,.043,.073,steel)
          }
          for(let y of [6.287,6.436,7.134])B(0,y,.105,33.319,.096,.219,lacquer)
       })
    }
    function elevator(){
       const {dark,steel,gold,nacre,lacquer,glass,led,silk,crystal,diamond}=cache.room
       G(0,0,-31.51,0,()=>{
          B(0,3.661,-.277,22.789,7.611,.545,lacquer)
          for(let s of S){
             B(s*8.618,3.706,.065,5.341,7.409,.208,lacquer)
             const x=s*6.041
             B(x,1.512,1.43,2.376,3.124,2.202,nacre)
             B(x,1.798,2.488,1.537,2.401,.169,steel)
             B(x,1.813,2.571,1.451,2.291,.191,dark)
             P(x,1.835,2.854,1.428,2.176,glass)
             B(x,1.081,2.719,1.34,.131,.24,led)
             B(x,2.713,2.702,1.347,.071,.214,led)
             turn(x,1.174,2.827,.23,.469,[0,1,.69,.715,.9,.969,1,.97],silk,10)
             gem(x,1.766,2.844,.138,.111,s<0?diamond:crystal)
             for(let i=-1;i<=1;i++)B(x+.202*i,.436,2.548,.04,.66,.04,gold)
          }
          for(let j=-1;j<=1;j++){
             const x=2.669*j,z=j===0?1.544:1.278
             B(x,1.687,z-.653,2.639,3.482,1.249,steel)
             for(let s of S){
                B(x+.483*s,1.629,z,.915,3.119,.094,gold)
                B(x+1.073*s,1.572,z+.056,.169,3.098,.192,dark)
                B(x+1.277*s,1.589,z+.174,.144,3.178,.233,steel)
             }
             B(x,3.034,z+.099,1.789,.051,.042,led)
             B(x,1.621,z+.058,.029,3.114,.054,dark)
             B(x,3.542,z-.224,2.74,.963,1.273,steel)
             B(x,3.959,z+.422,2.774,.088,.079,gold)
             B(x,1.161,z+.114,.068,.204,.021,led)
          }
       })
    }
    function skylight(){
       const {mirror,gold,steel,dark,lacquer,led,blue}=cache.room
       B(0,7.506,-16.719,22.543,.153,29.982,lacquer)
       for(const s of S){
          P(s*8.431,7.391,-16.659,5.563,29.862,mirror,0,H)
          B(s*5.612,7.353,-16.641,.066,.104,29.974,steel)
          B(s*2.314,7.355,-16.693,.074,.132,26.393,gold)
          for(let j=0;j<15;j++)for(let i=0;i<6;i++){
             const x=s*(2.609+i*.533),z=-3.182-j*1.974
             P(x,7.408,z,.09,.1,dark,0,H)
             P(x,7.399,z,.029,.029,led,0,H)
          }
       }
       // Faceted illuminated canopy. Each half slopes independently from
       // the spine and each folded prism casts its own narrow shadow line.
       const z0=-3.612,step=1.266
       for(let j=0;j<19;j++){
          const z=z0-j*step
          for(const s of S){
             const x=s*2.286
             patch([[0,7.224,z],[x,7.371,z-2.676],[x,7.287,z-3.277],[0,7.112,z-.604]],blue)
             patch([[0,7.111,z-.606],[x,7.289,z-3.281],[x,7.369,z-3.94],[0,7.224,z-step]],led)
             R(0,7.108,z-.603,x,7.272,z-3.282,.023,steel,4)
             R(0,7.219,z,x,7.371,z-2.673,.026,gold,4)
          }
       }
       for(let z of [-3.28,-29.792])B(0,7.361,z,4.637,.106,.086,steel)
    }
    function hall(){
       const {oak,steel,dark,lacquer,nacre,sand,led,glass}=cache.room
       B(0,-.153,-17.128,25.906,.304,34.267,oak)
       for(let s of S){
          B(s*6.468,3.762,-1.59,9.451,7.539,.785,lacquer)
          B(s*1.738,1.597,-1.732,.153,3.232,.651,steel)
          B(s*1.522,1.448,-1.817,.135,2.927,.426,steel)
          B(s*6.76,.622,-2.018,5.013,1.183,.139,nacre)
          B(s*6.76,2.281,-2.044,4.761,2.362,.162,dark)
          P(s*6.76,2.232,-2.172,4.574,2.032,glass,PI)
          for(let y of [1.288,2.357,3.315])B(s*6.76,y,-2.204,4.533,.081,.189,led)
          for(let j=-2;j<=2;j++){
             B(s*6.76+j*.898,1.602,-2.268,.301,.564,.209,sand)
             B(s*6.76+j*.898,2.722,-2.241,.273,.518,.154,nacre)
          }
       }
       B(0,5.301,-1.667,3.499,4.493,.688,lacquer)
       B(0,3.121,-2.029,3.579,.253,.121,steel)
       B(0,3.168,-2.108,2.801,.049,.041,led)
    }

    if(!cache.quartz)quartz(k,cache)
    k.phases(settings, function avenue(){exterior(true)},function crossStreet(){
       G(-V,0,-F,-H,()=>exterior(false))
    },pavilion)
    if(!near)return
    k.phases(function panorama(){
       if(cache.panel)k.prepare?.queueTexture?.(cache.panel.map)
       else pictureWindows(k,cache)
    },function caseLighting(){
       cache.room??=displayFinish(k,b,cache.panel,cache.quartz)
    },hall,skylight,elevator)
    for(let s of S)k.phases(function videoWall(){arcade(s)})
    for(let i=0;i<showcases.length;i++)k.phases(function jewellers(){island(i)})
 }

 // 6 East 57th. The paired tax lots share the Art Deco arch.
 // Coordinates are east and south, with depth from the public entrance.
 const lvOrigin=-15.777,lvY=.277,lvH=25.901,lvHalf=15.642,lvDoor=4.812,lvDepth=31.514
 const lvTowers=[[-3.463,8.337,0],[3.392,8.151,1],[-3.625,15.618,2],[3.529,15.437,3]]
 const lvCases=[[-8.534,6.386,2.522,1.35],[-8.534,15.217,2.522,1.35],[-8.534,20.239,3.218,1.296],
   [8.139,19.967,2.624,1.216],[8.183,5.235,2.543,1.213],[-3.479,22.138,2.63,1.228],[3.51,22.138,2.63,1.228]]
 const lvFigures=[[-3.657,12.952,-.29],[3.515,10.826,.33]]
 const lvPiers=[6.329,17.774,24.386]
 function lvLevel(x,d){
   const a=abs(x)
   if(abs(a-lvDoor)<1.149&&d>=-1.203&&d<2.45)return lvY-.143*max(0,min(3,Math.ceil(-d/.403)))
   if(a<12.46&&d>2.23&&d<26.834)return lvY
   return null
 }
 function lvSolid(x,z){
   const d=z-lvOrigin,a=abs(x)
   if(d<-.184||d>lvDepth+.06||a>lvHalf+.06)return false
   if(lvLevel(x,d)===null)return true
   if(x>6.892&&x<11.419&&d>7.196&&d<16.649)return true
   for(let [u,v] of lvTowers){
      if(abs(x-u)<1.035&&abs(d-v)<.994)return true
   }
   for(let [u,v] of lvFigures)if(abs(x-u)<.597&&abs(d-v)<.533)return true
   for(let [u,v,w,h] of lvCases){
      if(abs(x-u)<w*.5+.207&&abs(d-v)<h*.5+.195)return true
   }
   if(abs(a-6.117)<.395)for(let t of lvPiers)if(abs(d-t)<.47)return true
   return false
 }
 function lvVisible(group,eye,site){
   if(site.current!==0)return
   const [x,z]=site.toLocal(eye.x,eye.z),d=z-lvOrigin,h=eye.y-site.Y
   // Through the big arched window a visitor on the opposite sidewalk
   // can still see all four towers and the mezzanines in the distance.
   const show=d>0?abs(x)<lvHalf+.12&&d<lvDepth+.2&&h<lvH+.61:
      abs(x)<10.527-2.468*d&&h<18.368-1.9*d
   if(group.lvHall===show)return
   group.lvHall=show
   for(const m of group.children)if(m.material?.userData.fifthAtrium)m.visible=show
 }
 const lvAtrium={
    bins:['1035791','1035790'],ignoreBins:['1035791','1035790'],combine:true,north:29,
    h:34.41,phased:true,phaseMid:true,prepareView:lvVisible,
    walk:(x,z)=>lvLevel(x,z-lvOrigin),block:lvSolid,
    build(k,b,lod=0){
       k.group(b.x,lvY,b.z,b.ry,()=>k.group(0,0,lvOrigin,0,()=>buildAtrium(k,b,lod)))
    }
 }
 function lvPanel(T,points,idx,uv){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    return g
 }
 function lvMonogram(c,x,y,r,index,ink,lining=null){
   c.save();c.translate(x,y)
   c.lineJoin='round';c.lineCap='round';c.strokeStyle=ink;c.fillStyle=ink
   c.lineWidth=.119*r
   if(index===3){
      c.font='italic bold '+(1.257*r)+'px Georgia'
      c.textAlign='center';c.textBaseline='middle'
      c.fillText('L',-.256*r,.189*r);c.fillText('V',.197*r,-.126*r)
   }else{
      if(index<2){
         c.beginPath();c.arc(0,0,r,0,2*PI)
         if(lining){c.fillStyle=lining;c.fill();c.fillStyle=ink}
         c.stroke()
      }
      if(index===1||index===2){
         const a=index===2?r:r*.828
         c.beginPath();c.moveTo(0,-a)
         for(let i=0;i<4;i++){
            c.quadraticCurveTo(a*.243,-a*.283,a,0)
            c.rotate(H)
         }
         c.closePath();c.stroke()
      }else{
         for(let i=0;i<4;i++){
            c.beginPath();c.ellipse(.325*r,.325*r,.335*r,.305*r,.72,0,2*PI)
            c.stroke();c.rotate(H)
         }
      }
      c.beginPath();c.arc(0,0,.138*r,0,2*PI);c.fill()
   }
   c.restore()
 }
 function lvWord(k){
    const {T}=k,map=k.tex(768,108,(c,w,h)=>{
       c.fillStyle='#fff9ea';c.font='bold 79px Arial';c.textAlign='center';c.textBaseline='middle'
       const q='LOUIS VUITTON',g=(w-14)/q.length
       for(let i=0;i<q.length;i++)c.fillText(q[i],7+g*(i+.5),h*.544,g*.956)
    })
    const m=new T.MeshBasicMaterial({map,color:new T.Color(2.14,1.738,1.412),alphaTest:.48,side:T.DoubleSide})
    m.userData.noShadow=true
    return m
 }

 // One small atlas carries all four finishes and all three face ratios
 // of the atrium trunks. Each stack is assembled from physical cases.
 function lvTrim(k){
    const {T}=k,r=k.rng(5712)
    const map=k.tex(1024,768,(c,w,h)=>{
       function face(style,side){
          const x=[0,512,768][side],y=192*style,W=side===0?512:256,H=192
          const brass=style===0?'#976847':style===2?'#aa682e':'#af875d',edge=style===0?'#e0b977':style===2?'#f2bb68':'#f3d591'
          c.save();c.beginPath();c.rect(x,y,W,H);c.clip();c.translate(x,y)
          c.fillStyle=['#30221e','#c4c1be','#be7a3f','#d5ccba'][style]
          c.fillRect(0,0,W,H)
          if(style===2){
             for(let j=0;j<12;j++){
                c.fillStyle=j%2?'#dda269':'#b87e43';c.fillRect(0,j*16,W,14.73)
                c.fillStyle='#743e1e';c.fillRect(0,j*16+14.73,W,1.27)
             }
             for(let j=0;j<530;j++){
                c.fillStyle=r()<.5?'#4f2d112d':'#ffdb982a'
                c.fillRect(W*r(),H*r(),4+r()*97,.6+r())
             }
             c.fillStyle='#ad3830';c.fillRect(W*.614,0,34,H)
             c.fillStyle='#f1d96a';c.fillRect(W*.614+11,0,12,H)
          }else if(style===3){
             c.fillStyle='#aa876b3f'
             for(let i=0;i<W;i+=13)for(let j=0;j<H;j+=13)if((i+j)%2===0)c.fillRect(i,j,13,13)
          }else{
             for(let i=0;i<W;i+=33)for(let j=0;j<H;j+=23){
                const id=(i+j)%4
                lvMonogram(c,i+(j%2)*16,j,8.41,id,style===0?'#a57d51':'#878785')
             }
          }
          const band=(x,y,a,b)=>{
             c.fillStyle='#28130469';c.fillRect(x-.93,y-1.24,a+3.2,b+3.2)
             c.fillStyle=brass;c.fillRect(x,y,a,b)
             c.fillStyle=edge;c.fillRect(x+1.1,y+1.33,a-1.75,b-2.43)
             c.fillStyle='#684a2a'
             for(let i=7;i<max(a,b);i+=15){
                c.beginPath();c.arc(a>b?x+i:x+a*.5,a>b?y+b*.5:y+i,1.84,0,2*PI);c.fill()
             }
          }
          for(let a of [0,W-12])band(a,0,12,H)
          for(let b of [0,H-12])band(0,b,W,12)
          if(side<2)band(0,H*.23,W,12)
          const metal=c.createLinearGradient(0,0,31,31)
          metal.addColorStop(0,'#fff4c5');metal.addColorStop(.41,edge);metal.addColorStop(.83,brass)
          for(let x of [0,W-20])for(let y of [0,H-20]){
             c.fillStyle=metal;c.fillRect(x,y,20,20)
             c.fillStyle='#73491c';c.fillRect(x+6,y+8,4,4)
          }
          if(side===0){
             for(let s of [-1,0,1]){
                const a=W*(.5+s*.309)
                c.fillStyle='#553518';c.fillRect(a-16,28,32,44)
                c.fillStyle=edge;c.fillRect(a-14,29,28,41)
                c.fillStyle=brass;c.fillRect(a-11,34,22,32)
                c.fillStyle='#5a3b24';c.fillRect(a-3.1,49,6.2,12)
             }
             if(style!==1)for(let s of [-1,1])band(W*(.5+.264*s)-5,0,10,H)
          }else if(side===1){
             for(let s of [-1,1]){
                c.fillStyle=brass;c.fillRect(W*.5+s*67-14,86,28,33)
                c.fillStyle=edge;c.fillRect(W*.5+s*67-11,88,21,28)
             }
             c.fillStyle='#35251b';c.fillRect(67,96,W-134,18)
             c.fillStyle='#94603e';c.fillRect(70,98,W-140,6)
          }else for(let i=1;i<4;i++)band(0,i*H*.25-4,W,8)
          c.restore()
       }
       for(let i=0;i<4;i++)for(let j=0;j<3;j++)face(i,j)
    })
    const m=new T.MeshBasicMaterial({map,color:new T.Color(1.071,1.049,.978)})
    m.userData.noShadow=m.userData.fifthAtrium=true
    m.customProgramCacheKey=()=> 'lvAtrium.Trunks'
    m.onBeforeCompile=s=>{
        const vary='varying vec3 vCase,vCaseN;\n'
        s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',`
          vCase=position;vCaseN=normal;
          #include <project_vertex>`)
        s.fragmentShader=vary+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 n=normalize(vCaseN),V=normalize(cameraPosition-vCase);
          vec3 r=reflect(-V,n);
          float glow=pow(max(0.,cos(6.1*r.x+2.4*r.y)),11.);
          float grad=dot(n,normalize(vec3(-.45,.8,-.21)));
          float edge=pow(1.-clamp(dot(n,V),0.,1.),3.);
          outgoingLight*=vec3(1.09,.908,.769)*(.773+.495*grad+.13*glow);
          outgoingLight+=vec3(.096,.082,.058)*edge+vec3(.063,.046,.022)*glow;
          #include <opaque_fragment>`)
    }
    return m
 }
 function lvBrick(k){
    const {T}=k,rand=k.rng(671111)
    const map=k.tex(384,384,(g,w,h)=>{
       g.fillStyle='#b9a59a';g.fillRect(0,0,w,h)
       for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
          const x=i*48+(j%2)*24,y=16*j
          const n=171+rand()*28
          g.fillStyle='rgb('+n+','+(n-27)+','+(n-36)+')'
          g.fillRect(x,y,46.9,14.9)
          g.fillStyle='#e8c9aa78';g.fillRect(x,y,46.9,.94)
          g.fillStyle='#906a6773';g.fillRect(x,y+14,46.9,.96)
          for(let t=0;t<10;t++){
             g.fillStyle=rand()<.5?'#76483618':'#edd9be25'
             g.fillRect(x+rand()*43,y+rand()*12,rand()*6+.6,rand()*2+.9)
          }
       }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.523,.523)
    const m=new T.MeshStandardMaterial({map,roughness:.862})
    m.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          outgoingLight=outgoingLight*vec3(1.229,1.073,.997)+.038*diffuseColor.rgb;
          #include <opaque_fragment>`)
    }
    return m
 }

 function lvInterior(k,b,grain){
    const {T}=k
    const C=cos(b.ry),D=sin(b.ry)
    const origin=new T.Vector3(b.x+D*lvOrigin,(k.height?.(b.x,b.z)||0)+lvY,b.z+C*lvOrigin)
    const basis=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-b.ry))
    function save(m){
       m.userData.fifthAtrium=m.userData.noShadow=true
       return m
    }
    function finish(color,kind=0){
       const see=kind===3
       const m=save(new T.MeshBasicMaterial({color,transparent:see,side:T.DoubleSide,depthWrite:!see}))
       m.customProgramCacheKey=()=> 'six57.stone.1'
       m.onBeforeCompile=s=>{
          Object.assign(s.uniforms,{lvFrame:{value:basis},lvOrigin:{value:origin},lvType:{value:kind},lvGrain:{value:grain}})
          const args='varying vec3 vLV,vLVN;uniform mat3 lvFrame;uniform vec3 lvOrigin;\n'
          s.vertexShader=args+s.vertexShader.replace('#include <project_vertex>',`
             vLV=lvFrame*(position-lvOrigin);vLVN=lvFrame*normal;
             #include <project_vertex>`)
          s.fragmentShader=args+`
          uniform float lvType;
          uniform sampler2D lvGrain;
          float lvNear(vec2 v,vec2 q){
             vec2 d=abs(v-q)-.631;
             return length(max(d,vec2(0.)))+min(0.,max(d.x,d.y));
          }
          float lvDesk(vec2 p,vec2 extent){
             vec2 v=abs(p)-extent;
             return length(max(vec2(.0),v))+min(0.,max(v.x,v.y));
          }
          float lvJoint(vec2 p){
             vec2 adj=abs(fract(p+.5)-.5);
             vec2 dd=fwidth(p)+vec2(.0001);
             vec2 j=(1.-smoothstep(vec2(.002),dd*.831+vec2(.004),adj))*(1.-smoothstep(vec2(.079),vec2(.23),dd));
             return max(j.x,j.y);
          }
          vec3 lvGall(vec3 p,vec3 r){
             vec2 side=p.yz+r.yz*((sign(r.x)*6.293-p.x)/(abs(r.x)<.001?.001:r.x));
             float y=side.x,z=side.y;
             float slab=1.-smoothstep(.256,.461,abs(mod(y+.284,4.136)-.284));
             float lip=1.-smoothstep(.025,.119,abs(mod(y-.925,4.136)-.069));
             float rail=1.-smoothstep(.021,.164,abs(mod(z,1.437)-.117));
             float pier=1.-smoothstep(.028,.321,min(abs(z-6.329),min(abs(z-17.774),abs(z-24.386))));
             float light=.71+.24*cos(z*1.68)+.27*step(.667,fract(z*1.29));
             vec3 tone=mix(vec3(.591,.365,.236)*light,vec3(.832,.665,.49),slab);
             tone*=1.-.436*min(1.,lip+rail+pier);
             return mix(vec3(.261,.283,.316),tone,step(0.,z)*step(z,27.16)*step(.0,y)*step(y,19.991));
          }
          `+s.fragmentShader.replace('#include <opaque_fragment>',`
          {
            vec3 p=vLV,N=normalize(vLVN+vec3(.0001)),V=normalize(lvFrame*(cameraPosition-lvOrigin)-p);
            if(dot(V,N)<0.)N=-N;
            vec3 r=reflect(-V,N),A=abs(N);
            float rim=1.-clamp(dot(V,N),0.,1.);
            float x=abs(p.x),d=p.z,y=p.y;
            vec2 u=A.y>.716?p.xz:vec2(A.x>A.z?p.z:p.x,y);
            vec3 g=texture2D(lvGrain,u*.617).rgb;
            float bounce=.421+.582*max(0.,dot(N,normalize(vec3(-p.x,21.-y,13.-d))));
            float pool=.51+.298*smoothstep(2.1,9.,x)+.22*(1.-smoothstep(2.,14.,d));
            float level=mod(y+.21,4.136);
            float kick=.492+.532*smoothstep(.126,.846,level);
            kick*=.87+.13*smoothstep(.2,1.31,abs(x-6.117));
            vec3 warm=vec3(1.164,.921,.718);
            if(lvType<.5){
               vec2 v=u*vec2(.83,.69);
               float grit=(.852+.274*g.y)*(1.-.183*lvJoint(v));
               float day=.15*(1.-smoothstep(.4,8.,d));
               float wallLight=.171+.67*smoothstep(10.,13.6,x)+.31*smoothstep(22.,27.,d);
               outgoingLight*=warm*(bounce+.301*wallLight+day)*kick*pool*grit;
            }else if(lvType<1.5){
               vec2 v=u*vec2(.551,.96);
               float tile=fract(sin(dot(floor(v),vec2(38.1,16.23)))*881.4);
               float stone=(.605+.16*tile+.471*g.g)*(1.-.349*lvJoint(v));
               vec2 q=vec2(x,d);
               float edge=lvNear(q,vec2(3.42,8.19));
               edge=min(edge,lvNear(q,vec2(3.597,15.52)));
               edge=min(edge,min(13.-x,27.667-d));
               float pier=abs(x-6.117)+min(abs(d-6.329),min(abs(d-17.774),abs(d-24.386)));
               float ao=(.583+.414*smoothstep(.033,1.366,edge))*(.492+.538*smoothstep(.12,.662,pier));
               float desk=lvDesk(p.xz-vec2(-8.534,6.386),vec2(1.226,.653));
               desk=min(desk,lvDesk(p.xz-vec2(-8.534,15.217),vec2(1.228,.668)));
               desk=min(desk,lvDesk(p.xz-vec2(-8.534,20.239),vec2(1.58,.628)));
               desk=min(desk,lvDesk(p.xz-vec2(8.139,19.967),vec2(1.296,.611)));
               desk=min(desk,lvDesk(p.xz-vec2(8.183,5.235),vec2(1.261,.605)));
               desk=min(desk,lvDesk(q-vec2(3.49,22.138),vec2(1.29,.598)));
               desk=min(desk,lvDesk(p.xz-vec2(9.046,11.943),vec2(1.884,4.108)));
               desk=min(desk,lvDesk(p.xz-vec2(-3.657,12.952),vec2(.358,.308)));
               desk=min(desk,lvDesk(p.xz-vec2(3.515,10.826),vec2(.358,.308)));
               ao*=.399+.601*smoothstep(-.028,.773,desk);
               ao*=.792+.211*smoothstep(.88,4.847,abs(x-6.117));
               vec2 beam=vec2(mod(p.x+.862,1.84)-.92,mod(p.z+.796,1.489)-.754);
               vec3 pool=vec3(.112,.079,.054)*exp(-1.04*dot(beam,beam));
               vec3 shine=lvGall(p,normalize(r+.037*(g-.5)));
               float day=(1.-smoothstep(4.,13.,d))*(1.-smoothstep(4.194,10.,x));
               float clear=clamp(.263+.503*rim,0.,.857);
               vec3 arch=vec3(.123,.149,.185)*day*(.9+.43*step(.148,fract(p.x*1.026)));
               outgoingLight=(outgoingLight*warm*stone*.542+pool+arch+.369*shine*clear)*ao;
            }else if(lvType<2.5){
               float beam=pow(max(0.,cos(r.x*14.123+2.12*r.z)),13.)+.38*pow(abs(r.y),5.);
               vec3 reflection=lvGall(p,r);
               outgoingLight*=kick*warm*(.278+.269*bounce+.307*rim+.654*beam);
               outgoingLight+=reflection*(.087+.137*rim)+vec3(.209,.197,.129)*beam;
            }else if(lvType<3.5){
               outgoingLight=.76*lvGall(p,r)+.032;
               diffuseColor.a=.24+.259*rim*rim;
            }else{
               float grain=texture2D(lvGrain,vec2(u.x*.167,u.y*1.33)).g;
               float stripe=.884+.166*cos(u.y*157.+grain*6.);
               outgoingLight*=kick*bounce*warm*(.552+.641*grain)*stripe;
            }
          }
          #include <opaque_fragment>`)
       }
       return m
    }
    const glow=(r,g,b)=>save(new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.DoubleSide}))
    return {
       tile:finish(0xb9b4ad,1),slab:finish(0xeeeae6),warm:finish(0xf7dfbf),
       chrome:finish(0x8d8177,2),gold:finish(0xc89a54,2),ebony:finish(0x211d19,2),
       ash:finish(0xc99768,4),darkWood:finish(0x653822,4),glass:finish(0x9badaf,3),
       ribbon:glow(2.13,1.574,.975),lamp:glow(6.5,4.289,2.706),
       line:glow(1.984,1.723,1.284),gloom:glow(.162,.124,.087),
       stock:[0x86321d,0xd58a3e,0xf4d1a5,0x663e2a,0x292426,0xa01e16,0x836049].map(c=>finish(c,4))
    }
 }

 function buildAtrium(k,b,lod){
    const {T,box:B,group:G,plane:P,rod:R,sphere:E}=k
    const cache=k.shared.lvSix||={},near=lod===0,far=lod>=2
    const SAND=0xd0bb9f,BUFF=0xc4af97,LIME=0xddccb9,IRON=0x343133,SLATE=0x27292b
    const PATINA=0xbca578,BRASS=0x927955,STONE=0xa3998d,STEEL=0xbab9ad,GLASS=0x34404b
    const M=new T.Matrix4(),forms=new Map()
    const mask=(m)=>{m.userData.noShadow=true;return m}
    const W=lvHalf,DEPTH=lvDepth
    const spring=7.617,radius=9.166,center=3.926
    function materials(){
       cache.brick??=lvBrick(k)
       cache.name??=lvWord(k)
       cache.frost??=mask(new T.MeshBasicMaterial({color:new T.Color(1.771,1.743,1.502)}))
       cache.lamp??=mask(new T.MeshBasicMaterial({color:new T.Color(2.74,2.19,1.549)}))
       cache.window??=curtain(k,1)
       cache.crest??=new T.MeshStandardMaterial({color:0xc4a890,roughness:.347,metalness:.276})
       if(!near)return
       if(!cache.glass){
          const m=mask(curtain(k,0))
          m.side=T.DoubleSide;m.transparent=true;m.opacity=.661;m.depthWrite=false
          cache.glass=m
       }
    }
    function ring(x,y,z,r,t,m,segments=12){
       const key=r+':'+t+':'+segments
       let g=forms.get(key)
       if(!g){g=new T.TorusGeometry(r,t,4,segments);forms.set(key,g)}
       k.add(g,m,M.makeTranslation(x,y,z))
    }
    function slab(poly,m){
       const points=poly.map(([a,b])=>new T.Vector2(a,b))
       const idx=T.ShapeUtils.triangulateShape(points,[]).flat()
       return lvPanel(T,poly.flatMap(([x,y])=>[x,y,0]),idx,poly.flat())
    }
    function lightPole(x,n){
       const y=n<0?21.149:25.433,z=n<0?1.266:.305
       R(x,y-.422,z,x,33.519,z,.047,STEEL,7)
       R(x,y-.13,z,x,y-.13,-.416,.122,IRON,8)
       E(x,33.589,z,.117,.117,.117,PATINA)
       if(n<0||!near)return
       const m=cache.flag??=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.88,
         map:k.tex(160,240,(g,w,h)=>{
            g.fillStyle='#2a2835';g.fillRect(0,0,w,h)
            lvMonogram(g,80,63,44,3,'#d8d0bf')
            g.fillStyle='#d9d2c5';g.font='10.6px Arial';g.textAlign='center';g.fillText('LOUIS VUITTON',80,115)
         })})
       const p=[],uv=[],idx=[]
       for(let j=0;j<=6;j++)for(let i=0;i<=11;i++){
          const u=i/11,v=j/6
          p.push(x-1.03*u+.219*u*sin(8.21*u+v*1.756),33.191-v*2.767-.532*u,z+.719*u+.267*u*sin(14.629*u+v*1.276+x))
          uv.push(u,1-v)
          if(i*j){const a=i+12*j;idx.push(a-13,a-12,a,a,a-1,a-13)}
       }
       k.add(lvPanel(T,p,idx,uv),m)
    }
    function farBox(){
       B(0,12.227,15.73,W*2,25.673,31.489,BUFF)
       B(0,12.078,-.089,20.276,13.891,.236,GLASS)
       B(0,19.744,-.112,19.822,2.105,.326,BUFF)
       B(0,24.12,-.16,18.364,2.779,.384,GLASS)
       B(7.589,28.886,17.89,15.278,10.17,26.441,STONE)
    }
    function building(){
       const outer=cache.brick
       for(let s of S){
          B(s*(W-.171),11.973,DEPTH*.5,.333,25.604,DEPTH-.063,BUFF)
          B(s*12.487,11.902,.016,6.512,25.761,.722,outer)
       }
       B(0,12.122,DEPTH-.182,W*2,25.663,.347,BUFF)
       B(0,25.121,15.841,2*W-.023,.437,DEPTH-.109,STONE)
       B(0,25.638,16.282,2*W-.138,.816,DEPTH-.668,BUFF)
       // The higher service mass backs the eastern half of the arch.
       B(7.94,29.974,18.671,15.204,8.477,25.111,STONE)
       B(7.941,34.132,18.656,15.437,.244,25.319,LIME)
       B(-5.782,27.23,19.966,10.714,2.922,15.486,STONE)
       for(let s of S){
          B(s*15.327,26.097,16.149,.271,.526,30.706,LIME)
          B(0,26.106,16.022+s*15.288,30.436,.567,.265,LIME)
       }
       if(!near)return
       for(let j=0;j<7;j++){
          const X=1.878+j*2.021
          for(let y of [28.199,31.906]){
             B(X,y,6.013,1.472,2.187,.083,IRON)
             P(X,y,5.953,1.406,2.085,cache.window,PI)
             B(X,y,5.918,.039,2.054,.072,STEEL)
          }
       }
       for(let z of [15.127,19.79,24.423]){
          B(-5.516,28.893,z,5.664,.491,2.858,STEEL)
          for(let a of [-1,1]){
             R(-5.519+a*1.365,29.146,z,-5.519+a*1.365,29.231,z,1.086,IRON,12)
             for(let j=-4;j<=4;j++)B(-5.519+a*1.365,29.251,z+.193*j,1.87-.037*j*j,.041,.046,STONE)
          }
          B(-11.477,26.692,z,1.861,1.291,3.586,STONE)
       }
       for(let y=26.735;y<34.208;y+=.29)B(.317,y,21.349,.108,.079,9.781,IRON)
    }

    function crest(index){
       const key='crest'+index
       if(cache[key])return cache[key]
       const map=k.tex(112,112,(g,w,h)=>{
          for(let [x,y,r,c] of [[55,59,47,'#46361e'],[56,56,47,'#c2a165'],[56,54,46,'#fff2c7']]){
             lvMonogram(g,x,y,r,index,c)
          }
       })
       return cache[key]=mask(new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.357,color:new T.Color(1.128,.989,.732)}))
    }
    function arch(){
       const {name,glass,brick,window}=cache,r=radius
       const glassShape=[[-r,center],[r,center]]
       const crown=[[-r-.168,22.347],[r+.168,22.347],[r+.168,spring]]
       const n=near?44:23
       for(let j=0;j<=n;j++){
          const t=PI*j/n,x=r*cos(t),y=spring+r*sin(t)
          crown.push([x,y]);glassShape.push([x,y])
       }
       k.add(slab(glassShape),near?glass:window,M.makeTranslation(0,0,-.153))
       k.add(slab(crown),brick,M.makeTranslation(0,0,.375))
       // An independent back on the spandrel keeps its brick courses out
       // of the atrium while leaving the grille entirely transparent.
       if(near){
          const pale=cache.room.warm
          const inside=crown.slice().reverse()
          k.add(slab(inside),pale,M.makeTranslation(0,0,-.441))
       }
       for(let j=0;j<n;j++){
          const a=PI*(j+.5)/n,x=cos(a),y=sin(a)
          for(let [rr,thick,z,m] of [[r,.134,.042,SLATE],[r+.199,.337,.237,BUFF],[r+.379,.102,.409,LIME]]){
             B(x*rr,spring+y*rr,z,rr*PI/n+.029,thick,.589,m,0,0,a-H)
          }
       }
       for(const s of S)for(let [u,w,z,m] of [[0,.136,.04,SLATE],[.197,.335,.237,BUFF],[.385,.111,.417,LIME]]){
          B((r+u)*s,(center+spring)/2,z,w,spring-center+.081,.57,m)
       }
       const step=r/10
       for(let j=-9;j<=9;j++){
          const x=j*step,y=spring+Math.sqrt(r*r-x*x)
          B(x,(y+center)*.5,.036,.088,y-center,.227,SLATE)
          if(near){
             B(x+.011,(y+center)*.5,.165,.022,y-center,.044,BRASS)
             if(j%2===0)B(x-.125,(y+center)*.5,-.053,.037,y-center,.085,IRON)
          }
       }
       for(let t=0;t<10;t++){
          const y=5.216+t*1.292,x=Math.sqrt(max(0,r*r-max(0,y-spring)**2))
          if(x<.021)continue
          B(0,y,.057,x*2,.106,.234,SLATE)
          if(!near)continue
          B(0,y+.023,.18,x*2,.034,.028,PATINA)
          for(let i=-9;i<=9;i++){
             const a=i*step
             if(abs(a)>x-.538||(t+i)%2!==0)continue
             const small=t%2,key=small?2:((i/2+t/2)%2===0?0:2),rad=small?.248:.458
             P(a,y,.379,rad*2,rad*2,crest(key))
             R(a,y,.149,a,y,.396,.064,cache.crest,6)
             if(!small&&key===0)ring(a,y,.352,.392,.012,PATINA,15)
             if(!small&&key===2)for(let s of S)B(a+s*.213,y,.353,.026,.63,.04,PATINA,0,0,PI*.25)
          }
       }
       B(0,19.747,.452,6.117,1.055,.267,IRON)
       B(0,19.748,.599,5.953,.941,.036,IRON)
       P(0,19.768,.641,5.776,.842,name)
       for(let s of S){
          R(s*7.498,19.781,.381,s*7.498,19.781,.574,.537,SAND,21)
          ring(s*7.498,19.781,.556,.491,.076,LIME,23)
          if(near)P(s*7.498,19.781,.613,.77,.77,crest(0))
       }
    }
    function flanks(){
       for(let s of S){
          const X=s*13.149
          B(X,2.126,.264,5.144,5.184,.614,SAND)
          B(X,12.634,.494,2.789,16.685,.414,BUFF)
          B(X,12.477,.712,2.384,15.32,.079,LIME)
          if(near){
             for(let i=-6;i<=6;i++){
                B(X+.168*i,12.516,.763,.029,14.366,.037,STONE)
                for(let y of [5.044,19.977])B(X+.16*i,y,.776,.072,.336,.066,BUFF)
             }
             for(let y of [.722,1.583,2.526,3.471,4.467])B(X,y,.591,4.78,.026,.019,STONE)
          }
          for(let t of S){
             B(X+t*1.676,14.264,.505,.367,21.583,.755,BUFF)
             B(X+t*1.92,14.537,.603,.186,21.674,.781,LIME)
             B(X+t*.989,22.746,.537,.284,4.249,.389,LIME)
          }
          B(X,23.797,.799,2.507,3.511,.563,SLATE)
          B(X,23.803,1.112,2.325,3.307,.487,0x729096)
          for(let y of [22.167,23.254,24.414,25.446])B(X,y,1.265,2.479,.107,.275,IRON)
          B(X,23.793,1.354,.092,3.376,.179,IRON)
          if(near)lightPole(X,-1)
          B(X,1.804,.693,2.216,1.593,.22,SLATE)
          P(X,1.823,.837,2.028,1.416,cache.window)
          B(X,3.462,.841,.167,1.86,.221,IRON)
          B(X,3.86,1.08,.593,1.159,.506,SLATE)
          B(X,3.847,1.242,.497,.974,.334,cache.frost)
          for(let a of [-1,0,1])B(X+a*.172,3.856,1.431,.046,.988,.056,IRON)
       }
       B(0,22.35,.134,20.449,1.074,.941,BUFF)
       B(0,21.952,.726,21.147,.117,.197,LIME)
       B(0,25.93,.161,20.974,.267,.974,LIME)
       for(let j=-2;j<=2;j++){
          const x=3.71*j
          B(x,24.344,.029,3.419,2.996,.369,SLATE)
          P(x,24.32,.258,3.146,2.828,cache.window)
          for(let i=-1;i<=1;i++){
             B(x+i*.798,24.29,.32,.073,2.809,.145,IRON)
             B(x,24.297+i*.716,.364,3.222,.069,.154,IRON)
          }
       }
       for(let j=0;j<=5;j++){
          const x=(j-2.5)*3.711
          B(x,24.278,.193,.567,3.722,.856,SAND)
          B(x,26.216,.185,.453,.431,.717,LIME)
          if(j>0&&j<5&&near)lightPole(x,j)
       }
    }

    function entrance(){
       const {name,glass,window,lamp,crest}=cache
       // The two open entry bays flank the projecting central vitrine.
       for(let s of S){
          const x=s*lvDoor
          B(s*7.655,1.591,.108,3.154,3.926,.798,BRASS)
          B(s*7.601,1.624,.527,2.657,2.913,.129,IRON)
          P(s*7.597,1.649,.604,2.441,2.665,window)
          B(s*10.142,1.912,.137,2.067,4.96,.883,SAND)
          B(s*10.158,.353,.649,2.021,1.21,.232,STONE)
          for(let t of S){
             B(x+1.284*t,1.238,-.553,.195,3.543,2.142,BRASS)
             B(x+1.222*t,1.473,.376,.094,2.949,.251,STEEL)
             R(x+1.241*t,.012,.594,x+1.241*t,2.921,.594,.069,IRON,7)
          }
          if(!near){
             B(x,1.343,.121,2.467,3.489,.247,GLASS)
             P(x,1.531,.28,2.29,2.754,window)
          }else{
             B(x,2.971,-.348,2.463,.258,2.722,IRON)
             for(let j=0;j<3;j++){
                const y=-.143*(j+1)
                B(x,y-.203,(j+.5)*.403,2.443,.396,.406,BUFF)
                B(x,y-.014,(j+.5)*.403+.017,2.446,.028,.398,LIME)
             }
             B(x,-.272,-.915,2.474,.543,1.901,BUFF)
             for(let t of S){
                B(x+t*1.214,1.372,-.335,.068,2.747,1.709,glass)
                for(let y of [.113,2.731])B(x+t*1.195,y,-.346,.103,.146,1.648,crest)
                for(let z of [-1.112,.421])B(x+t*1.191,1.422,z,.106,2.657,.075,STEEL)
                R(x+t*1.126,.844,-.984,x+t*1.126,1.591,-.984,.029,crest,8)
             }
             B(x,2.791,-.141,1.282,.049,.135,lamp)
          }
       }
       B(0,3.391,.509,18.516,.99,1.296,IRON)
       B(0,3.38,1.177,18.492,.84,.137,STEEL)
       for(let j=-3;j<=3;j++)B(2.593*j,3.389,1.255,.022,.804,.029,SLATE)
       B(0,3.391,1.272,6.057,.831,.061,BRASS)
       P(0,3.395,1.32,5.761,.762,name)
       B(0,1.213,-1.476,7.21,3.438,.422,BRASS)
       B(0,.075,.033,7.134,.934,1.916,BUFF)
       B(0,2.73,.039,7.128,.284,1.93,BRASS)
       if(near){
          const {slab,ash,ebony}=cache.room
          B(0,1.542,-1.216,6.92,2.084,.133,ash)
          for(let i=-1;i<=1;i++){
             const x=i*2.243,y=i===0?.949:.739
             B(x,y-.213,.068,1.596,.427,1.449,slab)
             bag(x,y,.15,.817,i+4)
             R(x,2.547,.31,x,2.619,.31,.092,lamp,7)
             for(let t of S)B(x+t*1.09,1.557,.791,.054,2.077,.068,ebony)
          }
          P(0,1.538,.891,7.102,2.032,glass)
       }else P(0,1.553,.882,6.975,2.043,window)
    }
    function bag(x,y,z,size,style){
       const {stock,gold,ebony}=cache.room,m=stock[style%stock.length]
       const h=size*(.498+.056*(style%3))
       B(x,y+h*.5,z,size,h,size*.39,m)
       B(x,y+h*.722,z+size*.213,size*.97,h*.46,size*.04,m)
       B(x,y+h*.49,z+size*.239,size*.938,.012,.01,ebony)
       B(x,y+h*.477,z+size*.251,size*.146,size*.079,.022,gold)
       const t=size*.146,v=y+h
       for(let s of S){
          B(x+s*size*.451,v-h*.39,z+size*.246,.019,h*.73,.019,gold)
          ring(x,y+h*.974,z+s*size*.122,t,size*.018,ebony,9)
       }
    }

    function caseForm(style){
       const key='trunk'+style
       if(forms.has(key))return forms.get(key)
       const g=new T.BoxGeometry(),u=g.attributes.uv
       for(let i=0;i<24;i++){
          const kind=i<8?1:i<16?2:0,x=kind===0?0:kind===1?512:768,w=kind===0?512:256
          u.setXY(i,(x+2+(w-4)*u.getX(i))/1024,1-(style*192+2+188*(1-u.getY(i)))/768)
       }
       forms.set(key,g)
       return g
    }
    function towers(j){
       const [X,Z,style]=lvTowers[j]
       const {ebony,chrome,gold,slab,lamp,ribbon}=cache.room
       const trim=style===0?ebony:style===1?chrome:gold
       const count=[19,41,17,31][j],step=16.039/count
       const W=[1.146,1.008,.66,1.064][j],H=[.169,step-.004,step-.008,step-.012][j],D=[.492,.636,.572,.643][j]
       const pattern=caseForm(j)
       G(X,0,Z,0,()=>{
          B(0,.089,0,1.594,.166,1.494,slab)
          B(0,.189,0,1.381,.046,1.37,chrome)
          B(0,.219,0,1.218,.025,1.251,ribbon)
          B(0,16.548,0,1.379,.494,1.366,ebony)
          for(let s of S){
             B(s*.845,.005,0,.027,.012,.411,lamp)
             B(0,.005,s*.788,.41,.012,.03,lamp)
             R(s*.31,16.213,.4,s*.31,19.337,.4,.021,chrome,5)
          }
          for(let i=0;i<count;i++){
             const n=style===0?0:style===1?i*.115:style===2?(i%2)*PI*.5:i*.644
             const roll=style===0?(i%2?.731:-.731):0
             const a=style===3?(i%6<3?.197:-.197):0
             const Y=.227+step*(i+.5)
             const v=style===0?step*1.397:W
             const w=style===2&&i%5===1?W*.957:v
             G(a,Y,0,n,()=>{
                const Q=new T.Vector3(w,H,D)
                k.add(pattern,cache.trunks,M.makeRotationZ(roll).scale(Q))
                if(j===0)return
                // Keep the latches and paired pull mounts raised where
                // they silhouette against the atrium at eye height.
                const front=i<8||style===2
                for(let s of S){
                   B(s*(w*.506),.006,0,.021,.058,.302,ebony)
                   if(front){
                      for(let t of S)B(s*w*.516,.005,t*.146,.033,.098,.045,trim)
                      B(0,H*.169,s*D*.511,.067,.074,.026,trim)
                      for(let p of S)B(p*w*.306,H*.172,s*D*.513,.031,.053,.027,trim)
                   }
                }
                if(front&&style===2){
                   for(let p of S)B(0,0,p*D*.506,.093,H*.93,.013,cache.room.stock[i%3])
                }
             })
          }
       })
    }
    function plinth(j){
       const [X,Z,w,h]=lvCases[j]
       const {gold,slab,ash,glass,ribbon,chrome}=cache.room
       G(X,0,Z,0,()=>{
          B(0,.103,0,w-.157,.182,h-.131,chrome)
          B(0,.494,0,w-.035,.639,h-.019,ash)
          B(0,.818,0,w,.094,h,slab)
          B(0,.876,0,w-.062,.023,h-.032,ribbon)
          B(0,.922,0,w-.053,.078,h-.045,slab)
          for(let s of S){
             B(0,1.486,s*(h*.5-.028),w,.027,.034,chrome)
             B(s*(w*.5-.022),1.486,0,.037,.027,h,gold)
             P(0,1.213,s*h*.5,w,.524,glass)
             P(s*w*.5,1.213,0,h,.524,glass,H)
             for(let t of S)B(s*(w*.5-.027),1.221,t*(h*.5-.026),.024,.524,.027,gold)
             G(.242*s*w,.961,0,s*PI*.25,()=>bag(0,0,0,.531,j+(s>0?1:3)))
          }
          bag(0,.964,0,.442,j)
          P(0,1.488,0,w,h,glass,0,H)
       })
    }

    function mainRoom(){
       const {tile,warm,slab,glass,gold,chrome,ash,ebony,darkWood,ribbon,lamp}=cache.room
       B(0,-.238,15.293,30.91,.473,30.092,tile)
       B(0,10.981,28.651,30.719,23.336,.334,slab)
       B(0,20.818,14.622,30.544,.472,28.036,warm)
       B(0,16.872,12.411,12.173,.671,19.482,ash)
       for(let s of S){
          B(s*14.269,10.688,14.516,.378,21.873,28.371,slab)
          B(s*9.761,1.014,1.166,7.284,3.809,1.274,warm)
          B(s*11.957,12.74,.827,5.339,19.658,.577,warm)
          B(s*6.095,1.472,1.938,.162,3.113,.151,chrome)
          B(s*3.494,1.472,1.881,.169,3.136,.184,chrome)
          B(s*4.801,3.125,1.373,2.973,.495,1.416,chrome)
          B(s*4.77,2.97,2.089,2.159,.047,.04,ribbon)
          // The rails and exposed structural node plates catch the warm
          // light from each balcony, especially from the central aisle.
          for(let d of lvPiers){
             const x=s*6.117
             B(x,10.28,d,.26,20.578,.299,chrome)
             for(let a of S){
                B(x+a*.143,10.24,d,.051,20.483,.398,chrome)
                B(x,10.24,d+a*.166,.317,20.483,.049,chrome)
             }
             for(let i=0;i<5;i++){
                const y=.241+i*4.136
                B(x,y,d,.407,.526,.451,chrome)
                for(let a of S)for(let t of S){
                   R(x-s*.2,y+a*.147,d+t*.151,x-s*.248,y+a*.147,d+t*.151,.032,ebony,6)
                }
             }
          }
       }
       B(0,1.388,1.893,7.121,3.32,.228,warm)
       B(0,3.417,1.114,7.707,1.136,2.226,ash)
       B(0,3.771,2.272,7.578,.081,.135,ribbon)
       B(0,19.341,.504,19.041,4.705,.322,slab)
       for(let j=0;j<5;j++){
          const y=4.086+4.136*j
          B(0,y,26.541,26.088,.526,3.853,warm)
          B(0,y-.186,24.574,26.087,.179,.227,slab)
          B(0,y-.329,24.659,26.088,.079,.218,ribbon)
          B(0,y-.331,24.491,26.094,.059,.123,gold)
          if(j<4){
             P(0,y+.824,24.607,25.876,1.021,glass,PI)
             B(0,y+1.376,24.607,25.851,.078,.082,chrome)
             for(let i=-8;i<=8;i++)B(i*1.498,y+.819,24.581,.043,1.113,.043,chrome)
          }
          for(let x of [-8.611,-2.934,2.934,8.611]){
             B(x,y-2.136,27.711,5.454,3.849,.224,ash)
             B(x,y-1.954,27.541,4.706,2.946,.221,warm)
             for(let level of [y-1.243,y-2.121,y-2.901]){
                B(x,level,27.309,4.599,.079,.48,gold)
                B(x,level-.044,27.157,4.468,.047,.058,ribbon)
                for(let a=-2;a<=2;a++){
                   const slot=a*.824
                   if(j===0&&level<3.2)bag(x+slot,level+.071,27.22,.451,a+2)
                   else if(abs(x)>5)B(x+slot,level+.266,27.184,.469,.416,.253,cache.room.stock[(j+a+2)%5])
                }
             }
          }
       }
       for(let t of [-1,1]){
          B(0,16.405,12.611+t*9.88,12.589,.174,.447,ebony)
          B(t*5.889,16.409,12.611,.357,.172,20.272,darkWood)
       }
       for(let j=0;j<12;j++){
          const z=3.153+j*1.794
          B(0,16.512,z,11.631,.062,.036,ebony)
          for(let i=-2;i<=2;i++){
             const x=i*2.214
             B(x,16.462,z,.212,.089,.212,ebony)
             if((j+i)%3===0)B(x,16.402,z,.151,.056,.137,lamp)
          }
       }
    }
    function sideGallery(s,level){
       const {slab,ash,gold,chrome,glass,ribbon,warm,darkWood,lamp,line}=cache.room
       const Y=4.136*level
       G(0,Y,0,0,()=>{
          const side=s>0?1:0
          // Narrower upper-floor landings run alongside the escalators.
          const spans=side?[[4.316,5.856],[20.577,8.147]]:[[4.017,4.651],[21.196,6.842]]
          for(const [Z,L] of spans){
             B(s*10.316,3.947,Z,7.867,.516,L,slab)
             B(s*6.364,3.933,Z,.181,.496,L+.018,warm)
             B(s*6.239,3.698,Z,.1,.067,L,ribbon)
             B(s*6.252,4.184,Z,.144,.071,L,chrome)
             B(s*10.38,3.641,Z,7.583,.047,L-.168,warm)
             B(s*7.016,3.59,Z,.142,.037,L-.156,lamp)
             if(level<4){
                P(6.373*s,4.714,Z,L,1.071,glass,H)
                B(6.439*s,5.281,Z,.081,.065,L,chrome)
                for(let j=0;j<L-.097;j+=1.531)B(6.382*s,4.741,Z-L*.5+j,.041,1.051,.043,chrome)
             }
          }
          // Side displays, lit recesses and the timber backs of the bays.
          for(let j=0;j<5;j++){
             const Z=4.364+j*4.529
             G(s*13.624,0,Z,-s*H,()=>{
                B(0,1.761,-.276,4.388,3.703,.552,ash)
                B(0,1.884,.047,3.913,2.792,.123,warm)
                B(0,.411,.272,4.056,.744,.643,darkWood)
                B(0,.799,.31,4.131,.076,.714,slab)
                B(0,3.219,.356,4.014,.064,.441,line)
                for(let t of S)B(t*1.917,2.121,.234,.071,2.609,.429,gold)
                for(let row=0;row<3;row++){
                   const y=.853+row*.821
                   if(row){
                      B(0,y,.316,3.812,.068,.576,gold)
                      B(0,y-.061,.487,3.793,.029,.053,ribbon)
                   }
                   for(let a=-1;a<=1;a++){
                      const m=(j*3+a+row*3+level+2)%7
                      if(!level)bag(1.079*a,y+.046,.337,.449+.061*(m%4),m)
                      else B(1.072*a,y+.294,.341,.613,.468,.302,cache.room.stock[m])
                   }
                }
             })
          }
       })
    }
    function flight(j){
       const {warm,glass,chrome,ebony,ribbon,slab}=cache.room
       const run=7.861,rise=4.136,angle=Math.atan(rise/run),len=hypot(run,rise),n=25
       G(9.046,4.136*j,11.943,j%2?PI:0,()=>{
          B(0,rise*.5-.32,0,3.77,.57,len,slab,0,-angle)
          for(let i=0;i<n;i++){
             const z=run*((i+.5)/n-.5),y=(i+.5)*rise/n
             B(0,y-.078,z,3.394,.174,run/n+.012,ebony)
             if(j===0)B(0,y+.018,z-run/n*.5,3.401,.019,.025,chrome)
          }
          for(let i=-1;i<=1;i++){
             const x=i*1.756
             B(x,rise*.5+.493,0,.084,1.034,len,glass,0,-angle)
             B(x,rise*.5+.041,0,.117,.319,len,chrome,0,-angle)
             B(x,rise*.5+.248,0,.072,.051,len,ribbon,0,-angle)
             B(x,rise*.5+1.103,0,.112,.094,len,ebony,0,-angle)
             for(let s of S){
                B(x,(s+1)*rise*.5+.518,s*(run*.5+.143),.123,1.137,.479,chrome)
                B(x,(s+1)*rise*.5+1.103,s*(run*.5+.19),.123,.096,.461,ebony)
             }
          }
          for(let s of S)B(0,(s+1)*rise*.5-.16,s*(run*.5+.309),3.83,.336,.679,warm)
       })
    }

    function tailored(j){
       const [X,Z,angle]=lvFigures[j]
       const {chrome,slab,ebony,gold,stock,darkWood}=cache.room
       const cloth=j===0?slab:stock[4],tone=j===0?ebony:chrome
       const n=13,p=[],idx=[]
       // Elliptical sections carry the lapels down to a gently flared hem.
       const shape=j===0?
          [[.58,.268,.201],[.763,.223,.169],[1.014,.171,.128],[1.17,.159,.134],[1.363,.181,.143],[1.493,.246,.154],[1.544,.157,.123],[1.562,.087,.107]]:
          [[.597,.207,.157],[.871,.196,.129],[1.014,.162,.13],[1.19,.131,.114],[1.358,.17,.125],[1.486,.202,.123],[1.516,.118,.09],[1.567,.083,.097]]
       for(let i=0;i<shape.length;i++){
          const [h,w,d]=shape[i]
          for(let t=0;t<n;t++){
             const a=t*2*PI/n,k=t+i*n,v=t===n-1?k+1-n:k+1
             p.push(sin(a)*w,h+(i===0?.034*cos(a*3):0),cos(a)*d)
             if(i>0)idx.push(k-n,v-n,v,v,k,k-n)
          }
       }
       G(X,0,Z,PI+angle,()=>{
          B(0,.038,0,.725,.077,.601,ebony)
          B(0,.084,0,.706,.027,.592,chrome)
          k.add(lvPanel(T,p,idx),cloth)
          for(let s of S){
             const z=s*.087,x=s*.12
             R(x,.152,z,s*.087,.557,z*.61,.042,tone,7)
             R(s*.087,.548,z*.61,s*.099,.916,z*.436,.068,tone,8)
             E(x,.147,z+.041,.065,.059,.156,ebony)
             R(s*.21,1.477,.003,s*.284,1.193,-.051,.074,cloth,8)
             R(s*.284,1.193,-.051,s*.252,.981,.017,.064,cloth,8)
             E(s*.202,1.457,.018,.093,.087,.099,cloth)
             E(s*.251,.923,.029,.042,.091,.04,tone)
             R(s*.113,1.525,.091,.009,1.23,.147,.031,j===0?slab:ebony,5)
             E(s*.069,1.297,.111,.021,.019,.022,gold)
             E(s*.061,1.22,.111,.017,.017,.017,gold)
          }
          R(0,1.417,0,0,1.645,0,.064,tone,8)
          E(.003,1.719,.024,.094,.133,.096,tone)
          R(0,1.072,0,0,1.12,0,.172,j===0?darkWood:gold,11)
          if(!j){
             R(.004,1.796,.012,.004,1.824,.012,.196,ebony,17)
             R(.003,1.806,.008,.005,1.916,.008,.117,ebony,13)
          }
          bag(.251,.59,.132,.297,j?1:3)
          ring(.246,.832,.127,.062,.009,ebony)
       })
    }
    function mirrorShaft(){
       const {slab,ebony,glass,chrome,ash,ribbon,gold,lamp}=cache.room
       G(-6.556,0,12.058,H,()=>{
          P(0,10.991,.033,11.401,16.127,glass)
          for(let j=0;j<8;j++){
             const x=(j-3.5)*1.476
             B(x,11.376,-.049,.078,16.493,.103,chrome)
             if(j%2===0){
                B(x-.04,11.374,.05,.048,16.496,.128,ebony)
                for(let y=3.632;y<18.511;y+=2.068){
                   B(x,y,.125,.193,.204,.138,chrome)
                   R(x,y,.177,x,y,.225,.041,ebony,5)
                }
             }
          }
          for(let level=0;level<4;level++){
             const h=4.017+4.136*level
             B(0,h,-.022,11.418,.19,.337,chrome)
             B(0,h-.09,.162,11.426,.041,.075,ebony)
             B(0,h+.114,.113,11.422,.039,.133,chrome)
             B(0,h,-3.771,11.405,.411,7.174,slab)
             B(0,h+.038,-.463,11.334,.091,.06,ribbon)
             for(let z of [-2.221,-4.483,-6.956]){
                B(0,h-.284,z,11.296,.079,.134,chrome)
                B(0,h-.331,z,11.273,.028,.061,lamp)
             }
             if(level>0){
                for(let i=-2;i<=2;i++){
                   B(i*2.078,h-2.2,-2.283,1.998,3.872,.278,ash)
                   P(i*2.078,h-2.2,-2.129,1.744,3.389,glass)
                   B(i*2.078,h-2.2,-2.115,.098,3.676,.113,chrome)
                }
             }
          }
          B(0,3.135,.008,11.434,.143,.419,chrome)
          for(let j=-1;j<=1;j++){
            const x=j*3.493
            B(x,3.521,-.239,3.374,.719,.707,ash)
            B(x,3.255,.171,3.264,.086,.174,gold)
            B(x,3.172,-.099,3.129,.069,.15,ribbon)
          }
       })
    }
    function mirrorWall(){
       const {slab,glass,chrome,gold,ebony,ash,stock,ribbon}=cache.room
       G(0,0,26.917,PI,()=>{
          // Colored bags interrupt the patterned mirror, in a narrower
          // vertical bay across the upper levels of the sales gallery.
          for(let s of S){
             B(s*3.174,10.633,-.148,5.862,12.45,.104,ebony)
             B(s*3.171,10.612,-.05,5.638,12.239,.144,chrome)
             for(let j=0;j<3;j++){
                const h=4.628+4.136*j
                B(s*3.183,h+1.539,.141,5.464,3.213,.102,warmBacking(j))
                P(s*3.181,h+1.543,.248,5.394,3.12,glass)
                for(let row=0;row<4;row++){
                   const y=h+row*.771
                   B(s*3.182,y+.043,.44,5.391,.029,.367,gold)
                   B(s*3.182,y-.051,.432,5.259,.021,.128,ribbon)
                   for(let i=0;i<7;i++){
                      const x=s*3.182+(i-3)*.734,m=(i+row*3+j+(s<0?1:0))%7
                      B(x,y+.302,.536,.482,.36,.211,stock[m])
                      ring(x,y+.476,.614,.113,.018,stock[m],8)
                      B(x,y+.303,.657,.041,.064,.029,gold)
                   }
                }
             }
          }
          function warmBacking(j){return j===1?ash:slab}
       })
    }

    if(far){farBox();return}
    k.phases(materials)
    if(near){
       if(!cache.quartz)quartz(k,cache)
       k.phases(function fittings(){cache.room??=lvInterior(k,b,cache.quartz)},
          function trimAtlas(){cache.trunks??=lvTrim(k)})
    }
    k.phases(building)
    G(0,0,0,PI,()=>k.phases(arch,flanks,entrance))
    if(!near)return
    k.phases(mainRoom,mirrorShaft,mirrorWall)
    for(let j=0;j<lvFigures.length;j++)k.phases(function mannequin(){tailored(j)})
    for(let s of S)for(let i=0;i<5;i++)k.phases(function gallery(){sideGallery(s,i)})
    for(let j=0;j<4;j++){
       k.phases(function escalator(){flight(j)},function sculpture(){towers(j)})
    }
    for(let j=0;j<lvCases.length;j++)k.phases(function island(){plinth(j)})
 }
 // 1 East 57th Street. The six-case installation belongs to the
 // renovation period. The accessible temporary store faces it to the south.
 const hwWest=13.116,hwSouth=33.717
 const hwFifth=[12.347,16.532,20.716,24.901,29.082,33.717]
 const hw57=[17.137,21.279,25.423,29.565,33.709,37.851,41.997,46.106]
 const trunkCorner={
    phased:true,phaseMid:true,
    block(x,z){
       if(abs(x-hwWest)<.168)for(let a of hwFifth)if(abs(z-a)<.163)return true
       if(abs(z-hwSouth)<.168)for(let a of hw57)if(abs(x-a)<.163)return true
       return false
    }
 }
 function trunkPrint(k){
    const {T}=k
    const map=k.tex(512,512,(c,w,h)=>{
       c.fillStyle='#525864';c.fillRect(0,0,w,h)
       for(let j=-1;j<=7;j++)for(let i=-1;i<=7;i++){
          const x=64+i*128+(j%2)*64,y=34+j*64,index=(i+2*j+8)%4
          lvMonogram(c,x-.7,y+1.57,22.84,index,'#454342')
          lvMonogram(c,x,y,22.08,index,'#838b94')
       }
       for(let j=0;j<h;j+=2){
          c.fillStyle=j%4?'#25242810':'#d8cbbe16'
          c.fillRect(0,j,w,1)
       }
       for(let j=0;j<w;j+=3){
          c.fillStyle=j%2?'#26262a11':'#dcd4c50b'
          c.fillRect(j,0,1,h)
       }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.0793,.0793)
    const m=new T.MeshStandardMaterial({map,color:0xfbfafa,roughness:.912})
    m.customProgramCacheKey=()=> 'w57.canvas.1'
    m.onBeforeCompile=s=>{
       s.vertexShader='varying vec2 vTrunk;\n'+s.vertexShader.replace('#include <uv_vertex>',`
           #include <uv_vertex>
           vTrunk=uv;`)
       s.fragmentShader='varying vec2 vTrunk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 v=vec2(vTrunk.x/2.411,vTrunk.y/3.217);
          vec2 dd=fwidth(v);
          vec2 edge=abs(fract(v+.5)-.5);
          vec2 stitch=(1.-smoothstep(vec2(.0014),dd+.0035,edge))*(1.-smoothstep(vec2(.018),vec2(.121),dd));
          float value=.952+.086*fract(sin(dot(floor(v),vec2(19.352,76.134)))*1523.);
          float wave=.955+.051*cos(1.822*vTrunk.x+sin(vTrunk.y*.763));
          outgoingLight=outgoingLight*vec3(1.146,1.218,1.26)*wave*value*(1.-.193*max(stitch.x,stitch.y))+.139*diffuseColor.rgb;
          #include <opaque_fragment>`)
    }
    return m
 }
 function trunkMetal(k,c,mode){
    const {T}=k,m=new T.MeshStandardMaterial({color:c,metalness:.42,roughness:.31})
    m.customProgramCacheKey=()=> 'w57.hardware.2'
    m.onBeforeCompile=s=>{
       window.CityLocalGlass?.(k,s,true)
       s.uniforms.hardwareKind={value:mode}
       s.vertexShader='varying vec2 trunkUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ntrunkUV=uv;')
       s.fragmentShader='varying vec2 trunkUV;uniform float hardwareKind;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 N=inverseTransformDirection(normal,viewMatrix);
          vec3 R=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
          vec3 W=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
          float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
          float u=atan(R.x,R.z)*6.721;
          float v=R.y;
          float stripe=.61+.38*smoothstep(.65,.86,fract(u*3.922));
          vec3 image=mix(vec3(.117,.089,.071)*stripe,vec3(.763,.839,.921),smoothstep(.26,.499,v));
          #ifdef CITY_LOCAL_GLASS
            vec2 slope=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/max(.084,dot(N,R));
            image=mirrorVista(W,N,slope,image,image,.9);
          #endif
          float bright=pow(max(0.,cos(u+.619*sin(7.01*v))),9.);
          float brush=fract(sin(dot(floor(trunkUV*vec2(456.,773.)),vec2(12.547,48.336)))*1134.1);
          vec3 sheen=.432*image+vec3(.079,.077,.074)*bright+.124*rim;
          if(hardwareKind<.5){
             outgoingLight=outgoingLight*.78+.041*sheen+diffuseColor.rgb*.071;
          }else if(hardwareKind<1.5){
             outgoingLight=outgoingLight*.534+.859*sheen+vec3(.018,.021,.026);
          }else if(hardwareKind<2.5){
             outgoingLight=outgoingLight*.777+vec3(.843,.62,.298)*sheen+.073*diffuseColor.rgb;
          }else{
             outgoingLight=outgoingLight*.813+.121*sheen+.145*diffuseColor.rgb;
          }
          outgoingLight*=.953+.079*brush;
          #include <opaque_fragment>`)
    }
    return m
 }
 function trunkDirections(k){
    const {T}=k
    const map=k.tex(768,154,(c,w,h)=>{
       c.fillStyle='#131311';c.fillRect(0,0,w,h)
       c.textAlign='center';c.textBaseline='middle'
       c.fillStyle='#f6eee0';c.font='bold 44px Arial'
       c.fillText('LOUIS VUITTON',390,51)
       c.font='31px Arial';c.fillStyle='#c9bba5';c.fillText('6 EAST 57TH STREET',390,113)
       c.strokeStyle='#e2dcd1';c.lineWidth=4
       c.beginPath();c.moveTo(602,111);c.lineTo(704,111)
       c.moveTo(681,98);c.lineTo(704,111);c.lineTo(681,125);c.stroke()
       c.strokeStyle='#594f46';c.lineWidth=1.72;c.strokeRect(5,5,758,144)
    })
    const m=new T.MeshBasicMaterial({map,color:new T.Color(1.611,1.302,1.086)})
    m.userData.noShadow=true
    return m
 }

 function lvNorth(k,lod,grade){
    const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,far=lod>=2
    const c=k.shared.lvCorner||={},matrix=new T.Matrix4(),forms=new Map()
    const black=0x1b1a18,ink=0x121314,steel=0x645e58,light=0xaba9a3
    function materials(){
       c.canvas??=trunkPrint(k)
       c.iron??=trunkMetal(k,0x262626,0)
       c.chrome??=trunkMetal(k,0x939494,1)
       c.brass??=trunkMetal(k,0xaba08b,2)
       c.tan??=trunkMetal(k,0xc8ad88,3)
       if(near){
          c.name??=lvWord(k)
          c.way??=trunkDirections(k)
          c.strip??=new T.MeshBasicMaterial({color:new T.Color(2.787,2.826,2.54)})
          c.orange??=new T.MeshBasicMaterial({color:new T.Color(2.11,.437,.054)})
       }
    }
    function rivet(x,y,z,r,m){
       if(!near)return
       let g=forms.get('stud')
       if(!g){
          const p=[0,0,.857],idx=[]
          for(let i=0;i<7;i++){
             const a=i*2*PI/7
             p.push(cos(a),sin(a),0);idx.push(0,i+1,(i+1)%7+1)
          }
          g=lvPanel(T,p,idx);forms.set('stud',g)
       }
       k.add(g,m,matrix.makeScale(r,r,r).setPosition(x,y,z))
    }
    function flange(points,z,m){
       const outline=points.map(([x,y])=>new T.Vector2(x,y))
       const i=T.ShapeUtils.triangulateShape(outline,[]).flat()
       k.add(lvPanel(T,points.flatMap(p=>[p[0],p[1],z]),i),m)
    }
    function turnCorner(x,z,lo,hi,r,m){
       const p=[],idx=[],n=5
       for(let j=0;j<=n;j++){
          const a=j/n*H,X=x-r*sin(a),Z=z+r*cos(a),v=2*j
          p.push(X,lo,Z,X,hi,Z)
          if(j)idx.push(v-2,v-1,v,v,v-1,v+1)
       }
       k.add(lvPanel(T,p,idx),m)
    }
    function clasp(x,h,w,d,material){
       const n=15,r=w*.231
       for(let i=0;i<n;i++){
          const a=i*PI/n,t=(i+1)*PI/n
          R(x+r*cos(a),h+r*sin(a),d,x+r*cos(t),h+r*sin(t),d,w*.047,material,7)
       }
       for(let s of S)R(x+r*s,h+.028,d,x+r*s,h-.39*w,d,.047*w,material,7)
    }
    function lock(x,y,z,r,main){
       const {chrome,brass,iron}=c,M=main?chrome:brass
       G(x,y,z,0,()=>{
          const w=main?1.387*r:.843*r,h=main?3.87*r:2.786*r
          B(0,-h*.197,.083,w*1.168,h,.211,iron)
          B(0,-h*.197,.196,w,h*.966,.204,M)
          B(0,-h*.229,.308,w*.841,h*.674,.137,iron)
          B(0,-h*.246,.397,w*.714,h*.595,.135,M)
          for(let s of S){
             B(s*w*.383,-h*.111,.489,w*.117,h*.574,.23,brass)
             B(s*w*.471,-h*.261,.389,w*.103,h*.387,.22,chrome)
             for(let j=0;j<4;j++)rivet(s*w*.398,h*(.204-j*.267),.316,r*.083,iron)
          }
          for(let v of [.087,-.122]){
             R(-w*.536,h*v,.617,w*.536,h*v,.617,r*.119,chrome,12)
          }
          if(main){
             if(near)clasp(0,-.169*h,w,.862,M)
             B(0,-h*.392,.62,w*.962,h*.282,.424,brass)
             R(0,-h*.384,.858,0,-h*.384,.959,.213*r,chrome,15)
             R(0,-h*.381,.96,0,-h*.381,1.043,.084*r,iron,12)
             B(0,-h*.414,1.025,.092*r,.211*r,.099,iron)
             for(let s of S)for(let a of S)rivet(s*w*.365,-h*(.392+.093*a),.846,r*.054,iron)
          }else{
             R(0,-h*.281,.446,0,-h*.281,.577,.263*r,chrome,13)
             R(0,-h*.281,.577,0,-h*.281,.611,.116*r,iron,10)
          }
       })
    }
    function handle(y,w,r,bronzed=false){
       const {iron,chrome,brass}=c,M=bronzed?brass:chrome
       G(0,y,0,0,()=>{
          const v=w*.346
          for(let s of S){
             const x=v*s
             R(x,0,.054,x,0,.406,.976*r,iron,21)
             R(x,0,.424,x,0,.524,.909*r,M,19)
             R(x,0,.537,x,0,.615,.766*r,iron,19)
             const u=x-s*.441*r
             B(u,0,.687,.639*r,1.209*r,.412,M)
             R(u,1.048*r,.61,u,-1.048*r,.61,.219*r,M,10)
             for(let t of S){
                const z=.591+.663*r
                R(u,t*.82*r,.573,u,t*.82*r,z,.126*r,M,8)
                R(u,t*.82*r,z,u-s*.371*r,t*.82*r,z,.133*r,chrome,8)
                B(x+s*.364*r,t*.478*r,.636,.221*r,.126*r,.139,brass)
                rivet(x+s*.366*r,t*.486*r,.741,.078*r,M)
             }
          }
          const width=2*v-1.331*r
          B(0,0,.65+.647*r,width,1.251*r,.537*r,iron)
          for(let s of S){
             R(-width*.5,s*.586*r,.651+.664*r,width*.5,s*.586*r,.651+.664*r,.184*r,iron,11)
             R(-width*.466,s*.482*r,.662+.933*r,width*.466,s*.482*r,.662+.933*r,.015*r,brass,5)
          }
          if(near){
             for(let t of S){
                R(t*width*.456,.42*r,.687+.914*r,t*width*.456,-.411*r,.687+.914*r,.026*r,brass,5)
                for(let j=0;j<8;j++){
                   const x=t*width*(.257+.021*j)
                   rivet(x,.423*r,.676+.922*r,.025*r,steel)
                   rivet(x,-.423*r,.676+.922*r,.025*r,steel)
                }
             }
             B(0,0,.677+.953*r,width*.418,.396*r,.047,ink)
             P(0,0,.708+.953*r,width*.381,.261*r,c.name)
          }
       })
    }

    function trunkWall(side,w,h,index){
       const {iron,brass,chrome,tan}=c
       const large=index<2,locks=index===0&&side===0||index===1&&side===1
       const band=large?.92:.47,p=.5*w
       const belt=large?(index===0?h*.803:h*.854):h*.716
       B(0,.217,.055,w+.036,.421,.132,iron)
       B(0,h-.24,.057,w+.048,.447,.14,iron)
       for(let s of S){
          B(s*(p-band*.5+.021),h*.5,.076,band,h-.032,.201,iron)
          if(!far)B(s*(p-band),h*.5,.172,.058,h-.062,.046,black)
       }
       if(large){
          B(0,belt,.129,w,1.292,.223,iron)
          B(0,h*.369,.169,w-.057,.713,.291,tan)
       }else B(0,belt,.129,w,.269,.266,iron)
       if(far)return
       for(let s of S){
          for(let end of S){
             const y=end>0?h:0,t=-end,u=p*s
             const span=large?1.72:.967
             const pts=[[0,0],[.846,0],[.959,.103],[1,.332],[.892,.54],[.577,.756],[.388,.966],[.111,1],[0,.95]]
             flange(pts.map(([x,d])=>[u-s*x*span,y+t*d*span]),.277,chrome)
             for(let [x,d] of [[.179,.194],[.754,.254],[.246,.766]]){
                R(u-s*x*span,y+t*d*span,.281,u-s*x*span,y+t*d*span,.322,.09*span,iron,8)
                rivet(u-s*x*span,y+t*d*span,.325,.067*span,brass)
             }
          }
          if(large){
             const top=h*.369
             flange([[s*p,top-.641],[s*(p-1.204),top-.527],[s*(p-1.626),top-.293],[s*(p-1.707),top],[s*(p-1.641),top+.288],[s*(p-1.073),top+.542],[s*p,top+.646]],.351,chrome)
             rivet(s*(p-.278),top,.372,.157,iron)
             rivet(s*(p-1.203),top,.372,.116,brass)
             B(s*(p-.483),belt,.267,.942,1.631,.213,chrome)
             rivet(s*(p-.416),belt,.381,.194,iron)
             if(near){
                for(let y=1.694;y<h-1.48;y+=.51){
                   for(let t of [.159,band-.13])rivet(s*(p-t),y,.196,.057,steel)
                }
             }
          }
       }
       if(near){
          const n=Math.floor(w/(large?2.39:2.973))
          for(let i=0;i<n;i++)rivet((i+.5-n*.5)*w/n,belt,.281,large?.193:.089,chrome)
          if(large){
             for(let y of [.233,h-.213,belt-.529,belt+.514]){
                for(let v=-p+1.191;v<p-1.15;v+=.618)rivet(v,y,y>belt-1&&y<belt+1?.269:.154,.054,steel)
             }
             for(let s of S)B(0,h*.369+s*.332,.316,w-.91,.034,.039,brass)
          }
       }
       if(locks){
          for(let i=-1;i<=1;i++)lock(i*w*.327,belt,.287,i===0?1.427:1.062,i===0)
       }else if(index===0&&side===1){
          handle(h*.604,w*.563,1.393)
       }else if(index===1&&side===0){
          B(p-3.418,h*.709,.058,3.326,1.67,.139,iron)
          B(p-3.418,h*.709,.146,3.071,1.454,.061,black)
          if(near)P(p-3.418,h*.706,.195,2.716,.451,c.name)
       }else if(index===2){
          if(side===0)handle(h*.527,min(8.73,w*.374),1.072)
          else lock(0,belt,.207,.759,true)
       }else if(index===3){
          if(side===0)for(let i of S)lock(i*w*.283,belt,.221,.731,false)
          else handle(h*.471,w*.41,.761,true)
       }else if(index===4){
          if(side===0)handle(h*.524,w*.341,1.102)
          else for(let i of [-1,0,1])lock(i*w*.301,belt,.199,.731,i===0)
       }else if(index===5){
          if(side===0)lock(0,belt,.2,.721,true)
          else handle(h*.473,w*.433,.789)
       }
    }
    function caseBlock(index,minX,maxZ,low,high){
       const maxX=46.405,minZ=11.938,w=maxX-minX,h=high-low,d=maxZ-minZ
       const x=(minX+maxX)*.5,z=(maxZ+minZ)*.5,y=(high+low)*.5
       B(x,y,z,w,h,d,c.canvas)
       G(x,low,maxZ,0,()=>trunkWall(0,w,h,index))
       G(minX,low,z,-H,()=>trunkWall(1,d,h,index))
       if(!far){
          turnCorner(minX,maxZ,low+.064,high-.038,.199,c.iron)
          const size=index<2?1.635:.914
          turnCorner(minX,maxZ,low+.001,low+size,.279,c.chrome)
          turnCorner(minX,maxZ,high-size,high,.281,c.chrome)
          if(index<2){
             const y=low+h*.369,band=low+h*(index===0?.803:.854)
             turnCorner(minX,maxZ,y-.605,y+.604,.354,c.chrome)
             turnCorner(minX,maxZ,band-.815,band+.815,.378,c.chrome)
          }
       }
       if(index<2){
          // The exposed north return remains limestone behind the skin.
          B(31.446,y,11.892,30.024,h-.018,.158,0xada69a)
          B(46.451,y,20.917,.151,h-.017,17.894,0x999388)
          if(index===1&&!far){
             for(let j=0;j<5;j++){
                B(18.41+j*5.631,41.518,11.792,1.679,2.542,.081,black)
                B(18.41+j*5.631,41.518,11.742,.035,2.569,.067,light)
             }
          }
       }else{
          for(let t of S){
             B(x,y+t*(h*.5-.157),minZ-.026,w,.319,.103,c.iron)
             B(maxX+.047,y+t*(h*.5-.156),z,.141,.367,d,c.iron)
             B(x+t*(w*.5-.18),y,minZ-.08,.353,h-.017,.236,c.iron)
             B(maxX+.122,y,z+t*(d*.5-.196),.299,h-.036,.396,c.iron)
          }
       }
       B(x,high+.023,z,w-.389,.063,d-.391,c.iron)
    }

    function shed(){
       const {iron,chrome,strip,brass,orange,way}=c
       B(31.473,2.032,21.067,30.058,5.609,18.459,ink)
       for(let west of [true,false]){
          const row=west?hwFifth:hw57
          const x=west?16.403:29.716,z=west?22.908:30.318
          const outer=west?16.403-hwWest:hwSouth-30.318
          const w=west?22.169:33.584
          const run=west?18.423:30.062,mid=west?-1.814:1.741
          G(x,0,z,west?-H:0,()=>{
             B(mid,1.629,.02,run,5.037,.108,iron)
             // The two sheds share a mitre. Keep the soffit over the
             // corner on the north-south span only.
             const a=west?0:1.828,width=west?w:29.989
             B(a,3.997,outer*.5+.023,width,.147,outer+.336,steel)
             B(a,4.449,outer*.5+.037,width-.044,.791,outer+.274,black)
             B(0,4.219,outer+.161,w,1.423,.263,iron)
             B(0,4.937,outer+.204,w,.054,.266,steel)
             B(0,3.502,outer+.17,w,.059,.221,steel)
             if(far)return
             for(let j=0;j<row.length;j++){
                const v=row[j]-(west?z:x)
                const g=west?grade(hwWest,row[j]):grade(row[j],hwSouth)
                const h=3.809-g
                B(v,g+h*.5,outer,.139,h,.184,iron)
                B(v,g+.116,outer,.303,.222,.311,steel)
                B(v,g+.011,outer,.337,.055,.358,black)
                B(v,3.696,outer*.5,.148,.213,outer+.316,iron)
                if(near){
                   R(v,2.872,outer,v,3.761,outer-.933,.046,chrome,5)
                   for(let t of S){
                      R(v,2.951,outer,v+.541*t,3.66,outer,.048,iron,5)
                      B(v+.061*t,g+h*.5,outer+.113,.019,h,.048,steel)
                   }
                   for(let y of [.293,2.901,3.451])B(v,y+g,outer,.174,.076,.243,steel)
                   B(v,3.433,outer,.226,.408,.274,iron)
                   B(v,3.984,outer+.32,.202,.414,.121,black)
                   B(v,4.063,outer+.391,.118,.202,.057,orange)
                }
             }
             if(!near)return
             const span=run/Math.floor(run/1.238)
             for(let i=0;i<run/span-.25;i++){
                const X=mid+run*.5-(i+.5)*span
                B(X,1.932,.099,span-.028,4.706,.052,black)
                B(X,3.889,outer*.5,.054,.067,outer+.161,steel)
                B(X+span*.493,1.617,.137,.038,4.271,.046,iron)
                for(let y of [.43,1.128,2.192,3.296])rivet(X+span*.49,y,.183,.023,steel)
             }
             for(let s of S){
                const q=outer*(.531+.243*s)
                R(-w*.5,3.624,q,w*.5,3.624,q,.051,iron,6)
                R(-w*.5,3.548,q,w*.5,3.548,q,.032,steel,6)
             }
             const n=Math.round(w/4.471)
             for(let j=0;j<n;j++){
                const X=(j+.5-n*.5)*w/n
                B(X,3.511,outer*.53,1.739,.138,.267,iron)
                B(X,3.43,outer*.53,1.634,.042,.191,strip)
                for(let s of S)R(X+s*.69,3.483,outer*.53,X+s*.69,3.839,outer*.53,.029,brass,5)
             }
             for(let j of west?[-1,1]:[-1,0,1]){
                const X=mid+j*run*.329
                B(X,1.799,.143,3.092,.739,.085,iron)
                P(X,1.796,.197,2.884,.61,way)
             }
             const X=west?-7.72:12.168
             B(X,4.218,outer+.318,2.289,.581,.083,iron)
             P(X,4.217,outer+.379,2.218,.438,way)
          })
       }
    }
    k.phases(materials,shed)
    const cases=[
       [14.602,32.197,4.839,22.716],[14.606,32.191,22.793,46.183],
       [14.893,32.019,46.254,51.785],[19.271,28.483,51.859,56.701],
       [22.226,25.438,56.771,65.042],[22.223,25.294,65.126,70.337]
    ]
    for(let j=0;j<cases.length;j++)k.phases(function trunk(){caseBlock(j,...cases[j])})
 }

 // Cartier, 653 Fifth Avenue. Local x is south, and d runs east into
 // the former Morton Plant house. The Holbrook facade starts at d=30.06.
 const cmWest=16.676,cmMiddle=-22.558,cmW=7.817,cmY=-.157,cmLength=30.06
 const cmDoor=1.039,cmStair=-1.502,cmFirst=14.216,cmRun=.331,cmBend=cmFirst+15*cmRun
 const cmR1=.867,cmR2=3.608,cmRise=.172,cmUpper=36*cmRise
 const cmCases=[[-3.257,4.547,3.49,1.033],[3.257,4.547,3.49,1.033],
   [-3.362,8.242,3.188,1.146],[3.362,8.242,3.188,1.146]]
 const cmFootprint=[
   [-cmW,0],[cmW,0],[cmW,17.024],[5.093,17.024],[5.093,13.74],
   [4.036,13.74],[4.036,21.029],[5.898,21.029],[5.898,30.448],
   [11.704,30.448],[11.704,33.734],[18.981,33.734],[18.981,39.913],[-cmW,39.913]
 ]
 function cartierStair(x,d){
    const u=x-cmStair
    if(d<cmFirst||d>cmBend+cmR2)return null
    if(d<cmBend){
       if(abs(u)<cmR1+.204||abs(u)>cmR2-.198)return null
       const step=min(14,max(0,Math.floor((d-cmFirst)/cmRun)))
       return cmY+(u>0?step+1:36-step)*cmRise
    }
    const v=d-cmBend,r=hypot(u,v)
    if(r<cmR1+.204||r>cmR2-.198)return null
    const turn=min(5,Math.floor(6*atan2(v,u)/PI))
    return cmY+(16+turn)*cmRise
 }
 function cartierFloor(x,d,y=1.655){
    const a=abs(x),up=y-1.655-cmY>cmUpper*.5
    if(a<cmDoor&&d>=-.797&&d<2.083&&!up)return cmY-(d<-.414?.181:d<-.008?.094:0)
    if(d>=cmFirst)return cartierStair(x,d)
    if(d<(up?(a<1.614?1.931:1.553):1.964)||x< -5.816||x>(d<10.318?5.816:up?2.284:2.796))return null
    if(x>2.582&&d>9.527&&d<10.318)return null
    if(d>cmFirst-.261){
       const lateral=(x-cmStair)*(up?-1:1)
       if(lateral<cmR1+.204||lateral>cmR2-.198)return null
    }
    if(abs(d-10.464)<.292&&(x< -4.746||x>1.913))return null
    return cmY+(up?cmUpper:0)
 }
 function cartierSolid(x,d,y){
    if(d<-.137||d>39.98||x< -cmW-.163)return false
    const south=d<17.024?cmW:d<21.029?4.036:d<30.448?5.898:d<33.734?11.704:18.981
    if(x>south+.047)return false
    const foot=cartierFloor(x,d,y)
    if(foot===null)return true
    if(d>=cmFirst)return false
    if(foot>cmY+3){
       // An oval seating group at the high jewellery landing.
       if((x/2.735)**2+((d-5.767)/2.428)**2<1)return true
    }else for(let [u,v,w,h] of cmCases){
       if(abs(x-u)<w*.5+.238&&abs(d-v)<h*.5+.241)return true
    }
    return false
 }
 // Olympic Tower, public indoor passage between E 51st and E 52nd.
 // The survey leaves a 13.34 m clear strip on the cathedral side. Retain
 // the L-shaped footprint everywhere except this actual public way.
 const ot51=278.708,ot52=217.624,otHigh=-.144,otLow=-1.219,otTop=11.616
 const otStep=222.459,otRise=(otHigh-otLow)/7,otTread=.342
 const otDoor=60.083,otPost=63.145,otSpan=(ot51-ot52)/9
 const otSeats=[235.012,249.463,261.123]
 const otRails=[57.349,62.814,69.322]
 function olympicFloor(x,z){
    if(z<ot52-.175||z>ot51+.526||x<57.312||x>69.426)return null
    if(z>ot51+.164)return abs(x-otDoor)<1.154?otHigh-.155:null
    const end=min(z-ot52,ot51-z)
    if(end<1.708&&abs(x-otDoor)>1.154)return null
    if(z<otStep)return otLow
    if(z<otStep+6*otTread)return otLow+(1+Math.floor((z-otStep)/otTread))*otRise
    return otHigh
 }
 function olympicSolid(x,z){
    if(x<16.216||x>75.016||z<ot52-.164||z>ot51+.165)return false
    if(x<56.623&&z<244.411)return false
    if(x>71.256&&(z<253.062||z>276.9))return false
    if(x>70.212&&z>276.9)return false
    if(olympicFloor(x,z)===null)return true
    if(z>otStep-.757&&z<otStep+6*otTread+.748&&otRails.some(q=>abs(q-x)<.237))return true
    const bay=Math.round((z-ot52)/otSpan)
    const post=ot52+bay*otSpan+(bay===0?.492:bay===9?-.492:0)
    if(hypot(x-otPost,z-post)<.689)return true
    if(x<57.93&&otSeats.some(q=>abs(z-q)<3.066))return true
    if(x<57.933&&z>269.233&&z<276.741)return true
    if(x<57.856&&z>225.74&&z<231.134)return true
    if(x>68.497&&z>218.928&&z<225.919)return true
    if(x>64.079&&x<66.657&&z>263.447&&z<277.331)return true
    if(x>68.039&&z>260.203&&z<274.581)return true
    if(x>65.877&&z>249.348&&z<254.754)return true
    if(x>68.933&&z>242.382&&z<248.98)return true
    return false
 }

 const cartierRoom={
    phased:true,phaseMid:true,ignoreBins:['1035479','1035481'],
    walk(u,v,y){
       return u>56.70?olympicFloor(u,v+248):cartierFloor(v-cmMiddle,u-cmWest,y)
    },
    block(u,v,y){
       return olympicSolid(u,v+248)||cartierSolid(v-cmMiddle,u-cmWest,y)
    },
    prepareView(group,eye,site){
       if(site.current!==0)return
       const [u,v]=site.toLocal(eye.x,eye.z)
       const x=v-cmMiddle,d=u-cmWest,h=eye.y-site.Y
       const visible=d>=-.93?abs(x)<7.692&&d<25.32&&h<12.155:
          abs(x)<3.614-d*1.182&&h<5.292-d*.989
       const side=abs(u-otPost),end=max(v+248-ot51,ot52-v-248)
       const hall=(end<.01?side<7.41:side<12.01+end*2.865)&&end<80&&h<14+max(0,end)*1.44
       if(group.cartierRoom===visible&&group.olympicHall===hall)return
       group.cartierRoom=visible;group.olympicHall=hall
       for(let m of group.children){
          if(m.material?.userData.cartierRoom)m.visible=visible
          if(m.material?.userData.olympicHall)m.visible=hall
       }
    }
 }
 // A single lit batch for the passage. Surfaces share mineral grain and
 // a local frame, with a type per face. The floor traces the actual light
 // wells and glazed end boxes without a second camera or reflection pass.
 function olympicSurface(k,b,map){
    const {T}=k,m=new T.MeshBasicMaterial({vertexColors:true})
    const root=new T.Vector3(b.x,k.height?.(b.x,b.z)||0,b.z)
    const basis=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-b.ry))
    m.userData.noShadow=m.userData.olympicHall=true
    m.name='Olympic Tower • public passage'
    m.customProgramCacheKey=()=> 'olympic.light.3'
    m.onBeforeCompile=s=>{
       const args='varying vec3 vHall,hNormal;varying float hMode;uniform vec3 hRoot;uniform mat3 hBasis;\n'
       Object.assign(s.uniforms,{hRoot:{value:root},hBasis:{value:basis},hVein:{value:map}})
       s.vertexShader=args+s.vertexShader.replace('#include <project_vertex>',`
          vHall=hBasis*(position-hRoot);
          hNormal=hBasis*normal;
          hMode=uv.x;
          #include <project_vertex>`)
       s.fragmentShader=args+`
          uniform sampler2D hVein;
          float hallSeam(vec2 uv){
             vec2 d=abs(fract(uv+.5)-.5),aa=fwidth(uv)+.0001;
             vec2 t=(1.-smoothstep(vec2(.0014),.78*aa+vec2(.0038),d))*(1.-smoothstep(.036,.211,aa));
             return max(t.x,t.y);
          }
          float hallGrid(vec2 p){
             vec2 q=abs(mod(p+vec2(.095,3.39356),vec2(6.347,6.78711))-vec2(3.1735,3.39356));
             return 1.-smoothstep(1.64,2.534,max(q.x,q.y));
          }
       `+s.fragmentShader.replace('#include <opaque_fragment>',`
          {
             vec3 p=vHall,n=normalize(hNormal+vec3(.00001));
             vec3 V=normalize(hBasis*(cameraPosition-hRoot)-p);
             vec3 R=reflect(-V,n);
             float grazing=1.-clamp(dot(n,V),0.,1.);
             p.x-=63.145;
             p.z+=30.376;
             float top=p.y+.144,depth=min(p.z,61.084-p.z);
             float zBay=mod(p.z+3.39356,6.78711)-3.39356;
             float wall=6.44-abs(p.x);
             vec2 q=abs(n.y)>.707?p.xz:vec2(abs(n.x)>.707?p.z:p.x,p.y);
             vec3 mineral=texture2D(hVein,q*.643).rgb;
             float end=1.-smoothstep(.0,9.2,depth);
             float foot=top+1.075*(1.-smoothstep(4.84,7.05,p.z));
             float pool=.5+.5*cos((p.z-1.694)*1.852);
             vec3 light=vec3(1.29,1.123,.954)*(.67+.23*n.y+.17*abs(n.x)+.25*max(.0,n.y));
             light*=.61+.39*smoothstep(.0,.639,foot);
             light+=vec3(.39,.496,.663)*end*(.822+n.y*.203);
             light*=.875+.168*pool+.218*min(1.,foot*.115);
             vec3 pigment=outgoingLight;
             if(hMode<.5){
                outgoingLight*=light*(.92+.187*mineral.r);
             }else if(hMode<1.5){
                // Basalt: pale inlaid strips alternate from side to side.
                float stones=hallSeam(p.xz/vec2(1.209,1.079));
                float odd=mod(floor((p.z+.188)/1.473),2.);
                float strip=abs(mod(p.z+.188,1.473)-.7365);
                float white=(1.-smoothstep(.033,.047+fwidth(strip),strip))*
                   (1.-smoothstep(1.238,1.317,abs(p.x+3.22-odd*5.48)));
                float contact=min(wall,length(vec2(p.x,zBay))-.402);
                contact=min(contact,max(abs(p.x-2.17)-1.04,abs(p.z-52.91)-6.78));
                contact=min(contact,max(5.043-p.x,abs(p.z-49.78)-7.08));
                float ao=.432+.568*smoothstep(.004,.677,contact);
                vec3 surf=mix(pigment,vec3(.919,.882,.841),white)*(.677+.328*mineral.r);
                vec2 lid=p.xz+R.xz*((11.364-p.y)/max(.018,R.y));
                vec2 doorway=p.xy+R.xy*((mix(.0,61.084,step(0.,R.z))-p.z)/(abs(R.z)>.0001?R.z:.0001));
                float glass=(1.-smoothstep(5.29,6.331,abs(doorway.x)))*
                    (1.-smoothstep(9.713,11.41,doorway.y))*smoothstep(.014,.292,R.y);
                float well=hallGrid(lid)*(1.-smoothstep(5.4,6.44,abs(lid.x)))*(1.-smoothstep(29.914,30.54,abs(lid.y-30.54)));
                float gleam=.137*well+.076*glass+.23*glass*grazing*grazing;
                outgoingLight=ao*(surf*light*(1.0-.28*stones)+vec3(.973,.948,.937)*gleam);
             }else if(hMode<2.5){
                float joint=hallSeam((q+vec2(.722,.182))/vec2(1.859,1.013));
                float vein=texture2D(hVein,q*vec2(.715,.071)).r;
                outgoingLight*=light*(.921+.131*vein+.057*mineral.r)*(1.-.61*joint);
             }else if(hMode<3.5){
                float timber=texture2D(hVein,q*vec2(.114,3.21)).g;
                outgoingLight*=light*(.638+.787*timber);
                outgoingLight+=.123*pow(max(0.,R.y),9.);
             }else if(hMode<4.5){
                float band=.5+.5*cos(14.87*R.y-3.1*R.x+5.6*R.z);
                outgoingLight*=light*(.589+.752*band*band+.427*grazing);
                outgoingLight+=vec3(.181,.19,.223)*grazing*grazing;
             }else if(hMode<5.5){
                float moss=texture2D(hVein,q*.416).b;
                float mass=texture2D(hVein,q*.091).g;
                outgoingLight*=light*(.148+2.37*moss*moss+.531*mass);
             }else if(hMode<6.5){
                outgoingLight*=light*(.916+.289*abs(n.x)+.198*max(.0,n.z));
             }else if(hMode<7.5){
                outgoingLight*=1.171+1.228*hallGrid(p.xz);
             }else{
                outgoingLight*=2.849;
             }
          }
          #include <opaque_fragment>`)
    }
    return m
 }
 function olympicNoise(k,cache){
    const {T}=k,r=k.rng(44531)
    const map=k.tex(192,192,(c,w,h)=>{
       const im=c.createImageData(w,h),v=im.data
       for(let b=0;b<h;b+=48)k.phases(function flecks(){
          for(let j=b;j<min(b+48,h);j++)for(let i=0;i<w;i++){
             const u=i*PI/96,f=j*PI/96,a=(i+j*w)*4
             const cloud=sin(u*3+f*7+1.52*sin(u*15-f*2))+sin(f*8-u*6+1.322*sin(u+f*3))
             const sand=212+26*cloud+71*(r()-.5)
             v[a]=sand;v[a+1]=160+31*cloud+102*(r()-.5)
             v[a+2]=125+29*cloud+177*(r()-.5);v[a+3]=255
          }
       })
       k.phases(function joint(){c.putImageData(im,0,0)})
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    k.phases(function stoneDust(){map.needsUpdate=true;cache.grit=map})
 }

 function olympicLetters(k){
    const {T}=k
    // Upper row is the pair of flags above the E 51st Street portal.
    const map=k.tex(768,512,c=>{
       for(let j=0;j<13;j++){
          c.fillStyle=j%2?'#fafafa':'#ab2035';c.fillRect(0,j*178/13,316,178/13+.67)
       }
       c.fillStyle='#293667';c.fillRect(0,0,136,95.85)
       c.fillStyle='#f7f8fb'
       for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){
          c.beginPath();c.arc(11+j*22+(i%2?11:0),5.2+i*10.5,2.65,0,PI*2);c.fill()
       }
       c.fillStyle='#f7f8fb';c.fillRect(322,0,288,178)
       c.fillStyle='#16569e'
       for(let j=0;j<9;j+=2)c.fillRect(322,j*19.778,288,19.778)
       c.fillRect(322,0,98.9,98.9)
       c.fillStyle='#f7f8fb';c.fillRect(322,39.56,98.9,19.777);c.fillRect(361.56,0,19.778,98.9)
       c.textAlign='center';c.textBaseline='middle'
       const names=['645','FIFTH AVENUE','PUBLIC SPACE','JIMMY CHOO','JIMMY CHOO','LONGCHAMP',
          'P A R I S','EDEN','G A L L E R Y','SKIMS','GRANO','OLYMPIC TOWER',
          'EAST 51 STREET','EAST 52 STREET','INFORMATION','NEW YORK','COFFEE  •  TEA','OPEN TO PUBLIC']
       for(let j=0;j<names.length;j+=3)k.phases(function nameplates(){
          for(let i=j;i<j+3;i++){
             c.fillStyle=[0,1,3,5,6,9,12,13].includes(i)?'#343031':'#fff5e9'
             c.font=i===7?'bold 54px Times New Roman':i===0?'53px Arial':i===9?'italic bold 42px Arial':
                [3,4].includes(i)?'35px Times New Roman':i===5?'bold 33px Georgia':'37px Arial'
             c.fillText(names[i],(i%3)*256+128,218+Math.floor(i/3)*53,245)
          }
       })
    },true)
    const sign=new T.MeshBasicMaterial({map,alphaTest:.26,color:new T.Color(1.19,1.132,1.063),side:T.DoubleSide})
    const flag=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.812})
    sign.userData.noShadow=true
    return {sign,flag}
 }
 function olympicPennant(k,flag,us,x,y,z){
    const {T,rod:R}=k,s=us?-1:1
    R(x,y,z,x+s*.591,y+4.781,z+3.231,.046,0xbab6a9,9)
    R(x,y,z,x,y-.426,z,.103,0x6c6458,10)
    const w=us?3.472:3.236,h=1.919
    const g=new T.PlaneGeometry(1,1,13,9),a=g.attributes
    for(let j=0;j<=9;j++)for(let i=0;i<=13;i++){
       const u=i/13,v=j/9,n=j*14+i
       const f=.578*sin(u*6.371-v*1.123)+.19*cos(23.31*u-3.75*v)+.062*sin(29*u+8*v)
       const d=4.561-h*.834*v,l=u*w
       a.position.setXYZ(n,x+s*.121*d-l*.667+v*l*.066,y+d-l*.477-l*v*.068-f*u*.292,z+d*.675+l*.499+u*f)
       a.uv.setXY(n,((us?1.6:323.6)+u*(us?312.8:284.8))/768,1-(1.6+v*174.8)/512)
    }
    g.computeVertexNormals();k.add(g,flag);g.dispose()
 }

 function olympicWriter(k,c){
    const {T}=k,g=new T.PlaneGeometry(),matrix=new T.Matrix4()
    return (i,x,y,z,w,h,yaw=0)=>{
       const u=(i%3)*256,v=192+Math.floor(i/3)*53
       for(let j=0;j<4;j++)g.attributes.uv.setXY(j,(u+(j%2?254:2))/768,1-(v+(j<2?1:52))/512)
       matrix.makeRotationY(yaw);matrix.scale(new T.Vector3(w,h,1));matrix.setPosition(x,y,z)
       k.add(g,c.letters.sign,matrix)
    }
 }
 function olympic(k,b,lod,m,ground,facing,interior){
    const {T,box:B,plane:P,group:G,rod:R}=k,near=lod===0
    const cache=k.shared.olympic||={},mark=olympicWriter(k,cache)
    const warm=0xdecab1,marble=0xe1dbd1,white=0xece8df,plaster=0xe8e5df
    const silver=0xada8a1,brushed=0xc3c4c0,black=0x1c1e20,slate=0x343539,night=0x151920
    const walls=0xe1d8ca,seam=0x363332,walnut=0x8a5633,grey=0x6d6a69
    const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,18)
    const dot=new T.CylinderGeometry(1,1,1,8)
    const Q=new T.Matrix4(),ang=new T.Euler(),rot=new T.Quaternion(),scale=new T.Vector3()
    const pt=new T.Vector3(),tint=new T.Color()
    for(let g of [cube,rod,dot])g.setAttribute('color',new T.BufferAttribute(new Float32Array(3*g.attributes.position.count),3))
    // The split queue may cancel the site between these calls. Publish
    // the texture before any material stores a reference to it.
    if(!cache.grit)olympicNoise(k,cache)
    k.phases(function passageSigns(){
       if(cache.letters)return
       const letters=olympicLetters(k)
       k.phases(function finishNames(){
          letters.sign.map.needsUpdate=true;cache.letters=letters
       })
    },function stoneShader(){
       cache.surface??=olympicSurface(k,b,cache.grit)
    })
    function form(x,y,z,w,h,d,c,mode=0,ry=0,rx=0,rz=0,g=cube){
       const a=g.attributes.color.array,t=g.attributes.uv.array
       if(g.lastTint!==c){
          tint.set(c);g.lastTint=c
          for(let i=0;i<a.length;i+=3){a[i]=tint.r;a[i+1]=tint.g;a[i+2]=tint.b}
       }
       if(g.lastMode!==mode){
          g.lastMode=mode
          for(let i=0;i<t.length;i+=2)t[i]=mode
       }
       Q.compose(pt.set(x,y,z),rot.setFromEuler(ang.set(rx,ry,rz,'YXZ')),scale.set(w,h,d))
       k.add(g,cache.surface,Q)
    }
    const pipe=(x,y,z,r,h,c,mode=4,n=dot)=>form(x,y,z,r,h,r,c,mode,0,0,0,n)
    const plate=(x,y,z,w,h,d,c)=>form(x,y,z,w,h,d,c,4)
    const lit=(x,y,z,w,h,d,c=0xfff2dc)=>form(x,y,z,w,h,d,c,8)
    function structure(){
       const height=otTop+2.091
       // Hollow out the covered pedestrian space only. A thick jamb
       // seals both end returns against the adjoining party walls.
       B(36.707,otTop-height*.5,261.571,40.518,height,34.258,night)
       B(70.47,otTop-height*.5,247.195,1.482,height,59.142,slate)
       B(73.01,otTop-height*.5,264.961,3.659,height,23.651,slate)
       B(56.785,otTop-height*.5,230.998,.335,height,26.766,slate)
       B(69.871,otTop-height*.5,277.721,.299,height,1.976,night)
       B(63.178,11.451,248.165,13.106,.33,61.077,plaster)
       B(66.451,4.662,217.737,6.817,13.892,.226,night)
       // Retail datum above the plaza doors. Continue the cool black-
       // blue curtain wall across the short flanking bays and 52nd.
       G(66.93,0,ot52-.018,PI,()=>facing(0,5.356,0,8.52,12.51,5,4,3))
       G(36.707,0,ot51+.035,0,()=>facing(0,9.984,0,40.518,3.249,5,20,1))
       for(let z of [ot51,ot52]){
          const s=z===ot51?1:-1,lo=s>0?otHigh:otLow
          const left=56.991,right=s>0?69.808:62.787
          const X=(left+right)/2,w=right-left
          B(left-.079,(otTop+lo)/2,z-s*.197,.214,otTop-lo,.557,silver)
          B(right+.147,(otTop+lo)/2,z-s*.201,.298,otTop-lo,.537,silver)
          B(X,11.095,z-s*.071,w,.369,.438,brushed)
       }
    }
    function portal(s){
       const z=s>0?ot51:ot52,lo=s>0?otHigh:otLow
       const start=56.991,end=s>0?69.808:62.787
       const level=lo+3.296,height=10.962-level
       const yaw=s>0?0:PI
       // Split the high structural glass at the spider joints. The
       // center vestibule is open at both ends along the entire path.
       const pane=(x,X,y,Y,Z=z)=>P((x+X)/2,(y+Y)/2,Z,X-x,Y-y,m.shop,yaw)
       pane(start,end,level,10.962,z+s*.074)
       pane(start,otDoor-1.416,lo,level,z+s*.074)
       pane(otDoor+1.416,end,lo,level,z+s*.074)
       if(s>0){
          B(66.381,lo+.085,z,6.649,.17,.308,silver)
          for(let x of [56.224,70.224])olympicPennant(k,cache.letters.flag,x<60,x,11.803,z+.057)
       }else{
          B(65.333,lo+1.814,z-.205,4.608,3.635,.544,black)
          P(65.33,lo+1.684,z-.499,4.26,3.19,m.shop,PI)
          B(65.333,lo+3.308,z-.677,4.613,.512,.605,brushed)
          mark(11,65.333,lo+3.316,z-.997,3.126,.243,PI)
          for(let i=-1;i<=1;i++)B(65.33+1.02*i,lo+1.488,z-.544,.057,2.947,.056,silver)
       }
       const X=(start+end)/2,w=end-start
       const divisions=s>0?5:3
       for(let j=0;j<=divisions;j++){
          const x=start+w*j/divisions
          B(x,level+height*.5,z+s*.048,.034,height,.101,black)
          if(x<otDoor-1.416||x>otDoor+1.416)B(x,lo+1.658,z+s*.045,.033,3.316,.082,black)
          if(near){
             P(x+.017,level+height*.5,z+s*.11,.016,height,brushed,yaw)
             for(let i=1;i<=2;i++)B(x,level+height*i/3,z+s*.113,.114,.129,.073,silver)
          }
       }
       for(let i=0;i<3;i++)B(X,level+height*i/3,z+s*.025,w,.029,.124,black)
       B(otDoor,level+.326,z-s*.216,5.941,.542,1.002,silver)
       B(otDoor,level+.569,z-s*.216,5.986,.043,1.061,brushed)
       // Face the passage from the inside edge of the header. Keep
       // the original soffit height above both walking routes.
       B(otDoor,level+.066,z-s*.803,3.271,.339,2.074,brushed)
       mark(s>0?12:13,otDoor,level+.066,z-s*1.861,2.769,.221,s>0?PI:0)
       for(let d of S){
          const x=otDoor+d*1.39
          B(x,lo+1.655,z,.092,3.314,.181,brushed)
          B(x,lo+1.616,z-s*1.514,.069,3.231,.072,silver)
          B(x,lo+.154,z-s*.758,.089,.301,1.523,silver)
          P(x,lo+1.684,z-s*.751,1.508,2.982,m.shop,H*d)
          B(x-d*.077,lo+1.18,z-s*.12,.037,.97,.039,silver)
          B(x-d*.076,lo+.842,z-s*.12,.045,.043,.197,brushed)
          B(x-d*.076,lo+1.515,z-s*.12,.045,.043,.191,brushed)
       }
       const plaque=otDoor-2.33
       B(plaque,lo+1.469,z+s*.144,1.011,1.441,.077,black)
       B(plaque,lo+1.795,z+s*.193,.902,.578,.037,0x235e4b)
       mark(2,plaque,lo+1.59,z+s*.23,.813,.103,yaw)
       mark(17,plaque,lo+1.046,z+s*.214,.825,.068,yaw)
       B(plaque,lo+1.288,z+s*.192,.692,.283,.039,white)
       mark(0,plaque,lo+1.288,z+s*.222,.574,.22,yaw)
       if(near){
          B(plaque,lo+1.91,z+s*.224,.394,.049,.033,white)
          B(plaque+s*.103,lo+1.854,z+s*.227,.038,.149,.024,white)
          B(plaque-s*.104,lo+1.854,z+s*.227,.039,.149,.024,white)
          B(plaque,lo+1.97,z+s*.214,.023,.198,.041,white)
       }
    }
    function floor(){
       const x=63.233,w=13.021
       const after=otStep+6*otTread,depth=ot51+.164-after
       form(x,otHigh-.131,after+depth/2,w,.262,depth,grey,1)
       form(x,otLow-.134,(otStep+ot52-.169)/2,w,.268,otStep-ot52+.169,grey,1)
       for(let j=0;j<6;j++){
          const y=otLow+(j+1)*otRise,z=otStep+j*otTread
          form(x,y-.136,z+otTread/2,w,.272,otTread-.001,0x757473,1)
          plate(x,y-.029,z+.008,w,.037,.046,0x969694)
          form(x,y-.076,z-.002,w,.036,.029,seam)
       }
       plate(x,otHigh-.026,after+.009,w,.042,.049,0xa29e99)
       form(x,otHigh-.076,after+.001,w,.039,.031,seam)
       for(let q of otRails){
          const dz=otTread*6,rail=hypot(dz,otRise*6)
          plate(q,otLow+.498,otStep-.297,.054,.997,.049,silver)
          plate(q,otHigh+.463,after+.345,.054,.926,.048,silver)
          plate(q,otLow+.977,otStep-.206,.051,.062,.736,brushed)
          plate(q,otHigh+.916,after+.259,.052,.061,.705,brushed)
          form(q,.267,otStep+dz*.5,.054,.061,rail+.209,brushed,4,0,-atan2(otRise,otTread))
          plate(q,-.012,otStep+otTread*3,.051,1.327,.041,silver)
       }
       // The south sill sits 31 cm above the curb mesh. Bridge it with
       // two equal risers, also used by the player collision function.
       form(otDoor,otHigh-.243,ot51+.345,2.778,.176,.362,0x989695,1)
       plate(otDoor,otHigh-.183,ot51+.518,2.742,.041,.019,silver)
       for(let z of [ot51,ot52]){
          const y=z===ot51?otHigh:otLow,s=z===ot51?1:-1
          form(otDoor,y+.008,z-s*.789,2.592,.016,1.831,0x373639)
          if(near)for(let i=0;i<26;i++)plate(otDoor,y+.021,z+s*(.094-i*.069),2.575,.009,.019,0x83817b)
       }
    }
    function wallsAndGrid(){
       form(57,4.916,248.16,.129,12.769,60.996,walls,2)
       form(69.771,4.893,248.169,.176,12.724,61.039,walls,2)
       form(66.283,4.981,217.893,6.844,12.431,.164,walls,2)
       plate(57.066,otHigh+.061,251.538,.043,.122,54.324,silver)
       plate(69.674,otHigh+.064,251.556,.037,.129,54.291,silver)
       form(63.27,11.138,248.152,12.647,.191,61.052,0xb3aaa1)
       for(let j=0;j<=9;j++){
          const z=ot52+j*otSpan,r=j===0||j===9?.467:.421
          let p=z
          if(j===9||!j)p=z+(j===9?-1:1)*.492
          const low=j===0?otLow:otHigh
          pipe(otPost,(11.155+low)/2,p,r,11.155-low,white,6,rod)
          pipe(otPost,low+.101,p,r+.025,.198,brushed,4,rod)
          pipe(otPost,10.811,p,r+.016,.043,grey,4,rod)
          if(j===9)continue
          const Z=z+otSpan/2
          for(let [x,w] of [[60.164,6.111],[66.334,6.376]]){
             form(x,10.918,Z,w-.027,.213,otSpan-.119,0x353537)
             form(x,10.792,Z,w-.17,.053,otSpan-.253,plaster)
             form(x,10.747,Z,w-1.558,.086,otSpan-1.643,0x7a776f)
             form(x,10.699,Z,w-1.636,.056,otSpan-1.722,j===4?0xd4ddec:0xfff5e4,7)
             if(near)for(let d of S){
                pipe(x+d*2.548,10.73,Z+2.687,.081,.061,white,8)
                pipe(x+d*2.548,10.73,Z-2.687,.081,.061,white,8)
             }
          }
       }
       // The open stair and upper gallery are behind a steel balustrade.
       // Keep the walking line on the through level, clear of the parapet.
       form(67.951,otHigh+.371,252.11,3.596,.736,4.809,0x6d6256,3)
       plate(67.951,otHigh+.753,252.11,3.676,.036,4.824,silver)
       for(let i=0;i<12;i++){
          const z=254.093-i*.359
          form(67.878,.77+i*.193,z,2.739,.182,.383,0x8a7865,3)
          plate(66.312,1.138+i*.193,z,.036,1.106,.047,silver)
       }
       form(66.312,2.743,252.117,.069,.069,4.677,brushed,4,0,.4918)
       form(68.73,3.518,251.902,1.74,1.378,7.439,0xb6a48e,2)
       lit(67.851,3.055,251.902,.038,.078,7.167)
       form(69.387,1.196,245.726,.624,2.673,6.176,black)
       for(let i=0;i<3;i++){
          const z=243.713+i*2.021
          plate(69.042,1.131,z,.09,2.536,1.724,0xa99477)
          plate(68.993,1.119,z,.025,2.521,.015,grey)
          lit(69.014,2.605,z,.082,.049,.264)
       }
       mark(0,69.657,3.776,245.916,1.91,.821,-H)
       mark(1,69.657,3.269,245.916,1.859,.251,-H)
    }
    function recess(z,index){
       const y=otHigh
       form(57.124,y+1.587,z,.168,3.178,5.653,brushed,4)
       form(57.224,y+1.977,z,.062,2.176,5.493,0xc9bdb0)
       form(57.347,y+3.123,z,.649,.108,5.739,silver,4)
       lit(57.498,y+3.063,z,.142,.032,5.547)
       for(let d of S)plate(57.378,y+1.568,z+d*2.844,.574,3.14,.049,silver)
       const profile=[[57.271,1.343],[57.324,.717],[57.361,.593],[57.446,.525],[57.703,.478],[57.761,.393],[57.77,.116]]
       for(let i=0;i<3;i++){
          const Z=z+(i-1)*1.859
          for(let j=1;j<profile.length;j++){
             const [a,h]=profile[j-1],[A,H]=profile[j],l=hypot(A-a,H-h)
             form((a+A)/2,y+(h+H)/2,Z,l+.013,.031,1.841,walnut,3,0,0,atan2(H-h,A-a))
             if(near)form((a+A)/2+.006,y+(h+H)/2,Z-.921,l+.002,.044,.016,silver,4,0,0,atan2(H-h,A-a))
          }
       }
       form(57.49,y+.261,z,.432,.431,5.471,seam)
       if(near)for(let j=0;j<8;j++)form(57.294+j*.007,y+1.277-.076*j,z,.021,.005,5.538,0x513326)
       if(index!==2)art(z,5.584,5.832,2.847,index)
    }
    function art(z,y,w,h,offset){
       const inks=[0x14151d,0xac5931,0x3e78a5,0xe8b637,0x43478a,0x2299af,0xc2293b,
          0x141c3d,0xe3c978,0x507286,0xe48a59,0x174393,0x182434,0xdfb228]
       form(57.21,y,z,.292,h+.128,w+.135,silver,4)
       form(57.385,y,z,.099,h,w,black)
       const n=near?39:17
       for(let i=0;i<n;i++){
          const a=inks[(i+offset*4)%inks.length],q=w/n
          const u=z+(i+.5)*q-w*.5
          form(57.465,y+h*.25,u,.062,h*.494,q*.931,a)
          form(57.467,y-h*.25,u,.061,h*.495,q*.923,inks[(i+offset*4+1)%inks.length])
       }
    }
    function moss(z,y,w,h,east=false){
       const x=east?69.681:57.063,s=east?-1:1
       plate(x+s*.189,y,z,.379,h+.279,w+.262,brushed)
       form(x+s*.382,y,z,.053,h+.148,w+.133,0x313729)
       form(x+s*.438,y,z,.099,h,w,0x638329,5)
       lit(x+s*.433,y+h*.5+.035,z,.107,.037,w-.164,0xfff0bb)
       if(!near)return
       const r=k.rng(871+Math.floor(z))
       for(let j=0;j<50;j++){
          const shade=[0x3a5120,0x476326,0x7e9741,0x697633][j%4]
          form(x+s*.49,y+(r()-.5)*(h-.52),z+(r()-.5)*(w-.57),
             .068+r()*.107,.137+r()*.433,.078+r()*.268,shade,5,r()*.73,r()*.76-.38,r()*.34-.17)
       }
    }
    function greenery(){
       moss(228.406,5.107,4.967,8.191)
       moss(219.986,4.932,3.372,3.53)
       moss(239.487,6.224,2.802,6.812,true)
       moss(273.632,7.52,7.037,1.984)
       art(258.216,5.01,4.966,3.922,2)
       // Northern planting ledge is set back from the bottom landing.
       form(69.183,.106,222.428,.718,2.689,6.631,marble,2)
       form(69.163,1.599,222.428,.463,.338,6.443,0x637c30,5)
    }
    function cafe(){
       // Counter lamps, red stools, padded banquettes and a
       // backlit espresso service wall on the cathedral side.
       const y=otHigh
       form(69.144,y+2.361,267.392,.939,4.783,13.931,0x4e433a,3)
       form(68.582,y+1.312,267.411,.283,2.647,13.827,0x392e28,3)
       form(68.489,y+.61,267.411,.566,1.224,13.837,0xd4c4ad,2)
       plate(68.417,y+1.281,267.411,.793,.118,13.884,silver)
       form(68.524,y+3.071,267.411,.414,.784,13.829,0x322620,3)
       mark(10,68.302,y+3.087,268.912,2.826,.565,-H)
       mark(16,68.289,y+3.091,263.274,2.455,.253,-H)
       for(let i=0;i<5;i++){
          const z=261.892+i*2.732
          form(68.415,y+1.942,z,.103,1.019,2.493,0xa06e39,3)
          lit(68.345,y+2.452,z,.081,.095,2.521)
          if(near)for(let line=0;line<2;line++){
             const u=y+1.465+line*.44
             plate(68.336,u,z,.274,.032,2.556,silver)
             for(let j=0;j<9;j++){
                const Z=z-1.008+j*.247,r=.059+(j%4)*.007
                pipe(68.273,u+.141,Z,r,.238,(i+j)%3?white:0x805133,0)
             }
          }
       }
       form(65.662,y+.587,270.401,.697,1.064,12.937,0xc19968,3)
       form(65.595,y+1.158,270.401,.898,.104,13.139,white)
       form(65.676,y+.089,270.401,.537,.178,12.752,seam)
       for(let i=0;i<9;i++){
          const z=265.344+i*1.345
          pipe(66.271,y+.032,z,.217,.052,slate,4,rod)
          pipe(66.271,y+.374,z,.06,.637,silver)
          pipe(66.271,y+.68,z,.245,.431,0x993339,0,rod)
          pipe(66.271,y+.898,z,.244,.035,0xb7313c,0,rod)
          if(i%2===0&&near){
             pipe(65.617,y+1.238,z,.104,.055,0x393330)
             pipe(65.617,y+1.432,z,.016,.396,0x383433)
             pipe(65.617,y+1.664,z,.199,.1,0xffecd2,8,rod)
             pipe(65.617,y+1.732,z,.159,.051,0xd8c8ad,0,rod)
          }
       }
       form(64.864,y+.419,270.367,.68,.797,13.087,0x342b26)
       for(let i=0;i<12;i++){
          const z=264.481+i*1.069
          form(65.074,y+1.026,z,.267,.892,1.052,0x3f3734,0,0,0,-.096)
          form(64.765,y+.802,z,.557,.139,1.039,0x59473a)
          if(i%2===0){
             pipe(64.338,y+.446,z,.057,.882,silver)
             form(64.321,y+.917,z,.652,.068,1.245,warm)
          }
       }
       for(let z of [264.051,276.908]){
          form(65.027,y+.546,z,1.526,1.104,.454,white,2)
          form(65.033,y+1.314,z,1.426,.436,.404,0x496c2c,5)
       }
       form(57.247,y+2.252,272.974,.427,4.59,7.135,night)
       mark(4,57.477,y+4.074,273.038,3.861,.566,H)
       form(57.468,y+1.743,273.032,.153,3.353,6.971,0xb79665,3)
       for(let j=0;j<3;j++){
          const z=271.038+j*2.013
          lit(57.546,y+3.327,z,.082,.091,1.864)
          plate(57.618,y+1.811,z-.962,.144,3.102,.044,brushed)
          for(let r=0;r<3;r++){
             const Y=y+1.012+r*.741
             form(57.677,Y,z,.441,.043,1.741,0xefe3d2)
             lit(57.802,Y-.033,z,.047,.018,1.673)
             for(let i of S){
                const X=57.679,Z=z+i*.418
                const c=[0x2e211e,0xe1c9ab,0x98674f,0x333238,0xba983f][(i+j+3*r+8)%5]
                if((j+r)%2===0){
                   form(X,Y+.187,Z,.127,.329,.438,c)
                   form(X+.064,Y+.278,Z,.048,.105,.394,c)
                   plate(X+.094,Y+.226,Z,.034,.057,.076,0xcaa661)
                   for(let d of S)form(X,Y+.427,Z+d*.117,.021,.161,.019,0x563b30)
                   form(X,Y+.513,Z,.02,.021,.249,0x563b30)
                }else{
                   // Toe, instep, counter and narrow heel.
                   form(X,Y+.053,Z-.097,.102,.061,.197,c,0,.049)
                   form(X,Y+.108,Z+.032,.099,.03,.167,c,0,-.65,.66)
                   form(X,Y+.173,Z+.129,.094,.099,.067,c,0,.052,.144)
                   form(X,Y+.091,Z+.131,.017,.144,.02,c)
                }
             }
          }
       }
    }
    function campaign(){
       // Original still-life illustrations for the high boxes. The two
       // faces share one small atlas and never fetch photographic assets.
       const map=k.tex(512,512,c=>{
          const field=c.createLinearGradient(0,0,464,223)
          field.addColorStop(0,'#0b3326');field.addColorStop(.53,'#55643d');field.addColorStop(1,'#1c2420')
          c.fillStyle=field;c.fillRect(0,0,512,256)
          c.fillStyle='#e8dfbe';c.beginPath();c.ellipse(405,79,186,167,.127,0,PI*2);c.fill()
          for(let i=0;i<52;i++){
             const x=i*8.45
             c.strokeStyle=i%3?'rgba(158,178,81,.22)':'rgba(68,51,12,.32)'
             c.lineWidth=5.22;c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(x+58,213,x+40*sin(x),177+41*cos(i*3));c.stroke()
          }
          c.save();c.translate(255,126);c.rotate(-.118)
          const handle=()=>{c.beginPath();c.ellipse(-5,-39,59,68,0,PI,2*PI);c.stroke()}
          c.lineWidth=14;c.strokeStyle='#452613';handle();c.strokeStyle='#a78242';c.lineWidth=2;handle()
          let body=c.createLinearGradient(-121,-91,23,142)
          body.addColorStop(0,'#fff09c');body.addColorStop(.365,'#c9ac4d');body.addColorStop(.81,'#b29a35');body.addColorStop(1,'#785612')
          c.fillStyle=body;c.strokeStyle='#695222';c.lineWidth=3
          c.beginPath();c.moveTo(-113,-44);c.lineTo(113,-44);c.lineTo(92,88);c.quadraticCurveTo(-3,118,-93,93);c.closePath();c.fill();c.stroke()
          c.fillStyle='#80542c';c.fillRect(-37,-44,74,31)
          c.fillStyle='#e5cd62';c.beginPath();c.arc(0,-25,7,0,PI*2);c.fill();c.restore()
          const mist=c.createLinearGradient(0,266,400,512)
          mist.addColorStop(0,'#c8d6de');mist.addColorStop(.57,'#f1e7db');mist.addColorStop(1,'#aab4bd')
          c.fillStyle=mist;c.fillRect(0,256,512,256)
          c.fillStyle='rgba(56,41,45,.14)';c.beginPath();c.ellipse(256,473,179,14,.01,0,PI*2);c.fill()
          const gold=c.createLinearGradient(128,332,311,483)
          for(let [t,u] of [[0,'#8a6d51'],[.25,'#fefde0'],[.49,'#9d7548'],[.7,'#f7dda6'],[1,'#543215']])gold.addColorStop(t,u)
          c.fillStyle=gold;c.beginPath();c.moveTo(379,306)
          c.quadraticCurveTo(323,375,278,389);c.bezierCurveTo(182,422,201,428,96,451)
          c.quadraticCurveTo(129,476,205,461);c.bezierCurveTo(282,461,331,306,358,379)
          c.lineTo(368,461);c.lineTo(375,461);c.lineTo(382,371)
          c.quadraticCurveTo(397,341,379,306);c.fill()
          c.strokeStyle='#3b372b';c.lineWidth=2.2;c.stroke()
       })
       return new T.MeshBasicMaterial({map})
    }
    function display(w,lo,kind,corner){
       const box=kind==='bag'||kind==='shoe',gallery=kind==='gallery'
       const top=box?3.477:gallery?5.684:4.41,hi=8.356
       const n=max(2,Math.round(w/(gallery?3.106:2.519))),step=w/n
       B(0,(lo-.608)/2,.119,w,lo+.631,.318,slate)
       B(0,lo+.083,.245,w,.163,.471,black)
       B(0,lo+(top-lo)*.5,.067,w-.106,top-lo, .238,gallery?0xc2b4a3:0x53422f)
       if(!box)facing(0,(top+hi)/2,.161,w,hi-top,5,max(2,Math.round(w/1.882)),1)
       for(let q of S)B(q*(w*.5-.079),(hi+lo)/2,.131,.153,hi-lo,.329,black)
       if(box){
          const z=kind==='bag'?.5:0
          cache.campaign??=campaign()
          const panel=new T.PlaneGeometry(w-.255,hi-top-.796)
          const attr=panel.attributes.uv
          for(let j=0;j<4;j++)attr.setY(j,z+(j<2?.994:.006)*.5)
          k.add(panel,cache.campaign,Q.makeTranslation(0,(top+hi+.796)/2,.261))
          panel.dispose()
          B(0,top+.395,.219,w-.131,.787,.177,0xebe6df)
          mark(kind==='bag'?5:3,0,top+.434,.339,min(w*.627,5.167),.489)
          if(kind==='bag')mark(6,0,top+.136,.347,1.272,.11)
       }else if(gallery){
          B(0,top-.497,.277,w-.03,.997,.196,black)
          mark(7,0,top-.408,.413,3.766,.604)
          mark(8,0,top-.818,.414,2.394,.132)
       }else{
          B(0,top-.429,.246,w-.069,.856,.224,night)
          mark(11,0,top-.433,.411,min(3.631,w*.821),.324)
       }
       const roof=box?top:top-(gallery?.971:.843)
       const h=roof-lo-.143
       for(let j=0;j<n;j++){
          const x=(j+.5)*step-w*.5,entry=j===Math.floor(n/2)&&!corner
          const t=lo+.142,mid=t+h/2
          const cold=[0x133c51,0xa5312d,0x344d37,0xb18134,0x452046]
          if(near){
             if(!gallery){
                interior(x,t+.009,roof-.083,.226,step-.103,
                   {x,w:step-.091,h,j:box?8:3,seed:4341+j*31+(box?67:0),entrySide:0})
             }else{
                const tone=cold[(j+(corner?3:0))%cold.length]
                P(x,mid,.206,step-.087,h-.041,0xe9e3d6)
                B(x,mid-.03,.22,step*.754,h*.706,.083,0x2f2a22)
                B(x,mid-.017,.266,step*.731,h*.692,.052,tone)
                const y=t+1.066,d=step*.384
                for(let i=0;i<8;i++){
                   const a=3.04*i-.96*j
                   P(x+.155*sin(a),mid+sin(a*.243)*1.141,.307+i*.005,step*.486,h*.083,
                      [0x303231,0x9f9172,0xc95540,0x92a3b1,0xddd3b5][(i+j)%5],0,0,-.6+sin(a)*.267)
                }
                if(!entry){
                   B(x,t+.486,.416,d,.955,.325,white)
                   R(x,y-.181,.459,x,y+.773,.462,.027,0xa79366,7)
                   for(let i=0;i<11;i++){
                      const a=i*.582
                      B(x+.246*cos(a),y+.519+.496*sin(a),.481,.162,.256,.162,
                         (j+i)%4?0xdca348:0x8f643d,0,0,a)
                   }
                }
             }
             if(box&&!entry){
                B(x,t+.252,.401,step*.618,.491,.371,warm)
                for(let u of S){
                   const X=x+u*.175*step
                   B(X,t+.875,.377,step*.21,.766,.286,u<0?0x735a43:0xdbc5a4)
                   if(kind==='bag'){
                      B(X,t+1.418,.424,.355,.286,.164,cold[(j+u+5)%5])
                      for(let v of S)B(X+.093*v,t+1.632,.426,.026,.16,.03,0x663a20)
                      B(X,t+1.705,.426,.211,.026,.032,0x663a20)
                      B(X,t+1.463,.516,.059,.041,.016,m.glow)
                   }else{
                      B(X-.053,t+1.32,.394,.247,.054,.116,black,0,0,.291)
                      B(X+.116,t+1.338,.394,.129,.157,.087,0x946a34,0,0,.571)
                   }
                }
             }
             P(x,mid,.646,step-.067,h-.02,m.shop)
             B(x,roof-.034,.505,step-.071,.063,.269,m.glow)
          }
          if(entry){
             for(let t of [-1,0,1])B(x+t*step*.411,mid,.679,.064,h,.086,brushed)
             B(x,lo+2.659,.698,step-.043,.089,.092,brushed)
             for(let v of S)B(x+v*.127,lo+1.127,.767,.042,.934,.044,silver)
          }
          B(x-step*.5+.027,mid,.459,.056,h,.427,black)
       }
       B(0,hi-.063,.242,w-.021,.124,.361,black)
       B(0,roof+.048,.445,w-.043,.089,.478,black)
       B(w*.5-.037,lo+(roof-lo)*.5,.446,.073,roof-lo,.467,black)
    }
    k.phases(structure,floor,wallsAndGrid,function southDoor(){portal(1)},function northDoor(){portal(-1)})
    if(near){
       otSeats.forEach((z,i)=>k.phases(function seating(){recess(z,i)}))
       k.phases(greenery,cafe)
    }
    for(let [a,z,kind] of [[244.471,255.388,'bag'],[255.4,261.201,'office'],[261.211,278.614,'gallery']]){
       const c=(a+z)/2
       k.phases(function avenueWindows(){G(16.444,0,c,-H,()=>display(z-a,ground(16.45,c),kind,false))})
    }
    for(let [a,x,kind] of [[16.454,34.671,'gallery'],[34.687,41.334,'office'],[41.357,49.175,'office'],[49.191,56.835,'shoe']]){
       const c=(a+x)/2
       k.phases(function crossStreet(){G(c,0,ot51,0,()=>display(x-a,ground(c,ot51),kind,kind==='gallery'))})
    }
    k.phases(function disposeHall(){cube.dispose();dot.dispose();rod.dispose()})
 }


 // 647 Fifth, the narrow house between Cartier and Olympic Tower.
 // Its three arched bays are 3.44 m apart. Keep the heavy top cornice
 // independent of the modern penthouse visible above the balustrade.
 function townhouse(k,lod,w,m,interior,garment){
    const {T,plane:P,box:B,rod:R,group:G}=k,near=lod===0
    const base=k.shared.plant,sign=olympicWriter(k,k.shared.olympic)
    const p=3.435,r=1.067,y=3.687,copper=0x907451,flute=0xa8977f,glass=0x3b3b38
    function tier(h,b,d,c=cream){B(0,h,.171+d/2,w-.012,b,d,c)}
    function balcony(h,d){
       tier(h,.218,d,cream)
       tier(h+.832,.179,d-.027,stone)
       tier(h+.726,.055,d-.063,buff)
       for(let j=-1;j<=1;j++){
          const x=j*p
          for(let i=-2;i<3;i++){
             const X=x+.331*i
             R(X,h+.079,d+.052,X,h+.763,d+.052,.055,stone,6)
             if(near)R(X,h+.274,d+.052,X,h+.418,d+.052,.098,cream,6)
          }
       }
       for(let j of [-1.5,-.5,.5,1.5])B(j*p,h+.454,d-.044,.773,.689,.309,base.stone)
    }
    function storefront(){
       B(0,13.334,.093,w-.033,27.174,.141,base.stone)
       tier(5.815,.352,.493,stone)
       tier(6.017,.161,.686,cream)
       tier(6.134,.073,.603,grit)
       balcony(6.213,.471)
       for(let j of [-1.5,-.5,.5,1.5]){
          const x=j*p,span=abs(j)>1?1.06:p-2*r
          const t=x+(abs(j)>1?j*.069:0)
          B(t,1.674,.316,span,4.033,.321,base.base)
          if(near)for(let i=0;i<6;i++)P(t,.367+i*.594,.483,span-.041,.024,grit)
          for(let s of S){
             const u=x+s*.24
             B(u,5.418,.521,.236,.424,.419,stone,0,.354)
             B(u,5.562,.55,.286,.117,.462,cream)
          }
       }
       const u=[],f=[],n=16
       for(let i=0;i<=n;i++){
          const t=i*PI/n,x=r*cos(t)
          u.push(x,y+r*sin(t),.47,x,5.651,.47)
          if(i)f.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)
       }
       const lintel=new T.BufferGeometry()
       lintel.setAttribute('position',new T.Float32BufferAttribute(u,3))
       lintel.setIndex(f);lintel.computeVertexNormals()
       const M=new T.Matrix4(),face=new T.CircleGeometry(r,n,0,PI)
       const frame=new T.RingGeometry(r-.038,r+.023,n,1,0,PI)
       const lip=new T.RingGeometry(r+.032,r+.107,n,1,0,PI)
       for(let j=-1;j<=1;j++)G(j*p,0,0,0,()=>{
          k.add(lintel,stone)
          k.add(face,base.glow,M.makeTranslation(0,y,.267))
          k.add(frame,copper,M.makeTranslation(0,y,.49))
          k.add(lip,cream,M.makeTranslation(0,y,.511))
          B(0,(y-.203)/2,.198,2*r,y+.203,.101,base.glow)
          if(near){
             interior(0,.016,3.042,.269,2*r-.034,{x:0,w:2*r-.034,h:3.017,j:8,seed:6475+j,entrySide:0})
             B(0,.143,.453,1.897,.212,.367,buff)
             if(j)garment(0,.411,j===1?0xc49f80:0xae8066)
             else for(let s of S){
                B(s*.48,1.403,.489,.031,2.811,.038,copper)
                B(s*.111,1.288,.566,.037,.849,.037,bronze)
             }
             P(0,1.842,.636,r*2-.027,3.661,m.shop)
          }
          if(j)sign(9,0,3.426,.554,1.13,.331)
          for(let s of S)B(s*(r-.014),1.738,.401,.061,3.901,.183,copper)
          B(0,3.067,.505,r*2,.046,.088,copper)
       })
       for(let s of S){
          const x=s*p/2
          R(x,7.222,.413,x,10.489,4.269,.034,bronze,8)
          if(near){
             const g=new T.PlaneGeometry(1,1,7,9)
             for(let j=0;j<=9;j++)for(let i=0;i<=7;i++){
                const u=i/7,v=j/9
                g.attributes.position.setXYZ(j*8+i,x-1.235*u-.186*sin(4*v-6*u),
                   10.281-u*1.23-1.284*v,4.021-1.503*v+.528*u+u*.29*sin(v*3-u*9))
             }
             const body=g.index.array
             for(let i=0;i<body.length;i+=3){const a=body[i];body[i]=body[i+2];body[i+2]=a}
             g.computeVertexNormals();k.add(g,base.stone);g.dispose()
          }
       }
       lintel.dispose();face.dispose();frame.dispose();lip.dispose()
    }
    function attic(){
       tier(16.522,.542,.381,base.stone)
       tier(16.807,.094,.462,grit)
       tier(16.967,.235,.598,cream)
       tier(23.827,.336,.237,buff)
       tier(24.179,.374,.477,base.stone)
       tier(24.449,.164,.627,stone)
       if(near)for(let i=0;i<33;i++)B((i-16)*.323,24.782,.444,.164,.527,.421,cream)
       tier(25.103,.171,.756,cream)
       tier(25.336,.314,.671,base.stone)
       balcony(25.744,.597)
       tier(26.784,.225,.629,cream)
       for(let j of [-1.5,-.5,.5,1.5]){
          const x=j*p
          // Fluted limestone and layered capitals at the third floor.
          B(x,11.304,.266,.839,8.244,.204,base.stone)
          B(x,7.281,.396,.824,.237,.364,cream)
          B(x,7.474,.395,.791,.175,.313,stone)
          if(near)for(let i=-3;i<=3;i++){
             B(x+i*.111,11.371,.383,.047,7.558,.069,flute)
             B(x+i*.111-.032,11.371,.399,.023,7.564,.048,cream)
          }
          B(x,15.291,.413,.758,.142,.347,cream)
          B(x,15.704,.384,.86,.637,.363,buff)
          B(x,16.086,.407,.921,.163,.532,cream)
          if(near)for(let d of S){
             R(x+d*.262,15.95,.469,x+d*.262,15.95,.716,.139,cream,8)
             R(x+d*.262,15.95,.719,x+d*.262,15.95,.762,.084,stone,8)
             for(let i=0;i<3;i++){
                const u=x+d*(.061+.121*i)
                B(u,15.661,.566,.117,.487,.174,cream,.145,-.381,-d*(.081+.223*i))
                B(u,17.982,.292,.114,.634,.198,stone,0,-.217,d*(.046+.218*i))
             }
             B(x+d*.123,17.133,.608,.251,.037,.044,m.glow)
          }
          B(x,26.231,.478,.87,.913,.462,stone)
       }
    }
    function sash(j){
       const x=j*p
       for(let [i,a,b] of [[0,7.528,10.776],[1,12.744,15.349],[2,17.397,19.564],[3,21.512,23.194]]){
          const lower=i<2,W=lower?1.786:1.553,h=b-a,y=(a+b)/2
          B(x,y,.223,W,h,.073,glass)
          if(near){
             if(lower)interior(x,a+.02,b-.1,.275,W-.077,{x,w:W-.079,h,j:3,seed:i*11+j+39,entrySide:0})
             else if((i+j)%3===0)P(x,y,.283,W-.067,h-.09,0xcdac7f)
             P(x,y,.382,W-.049,h-.036,m.shop)
             B(x,y,.336,.048,h,.039,bronze)
             B(x,b-.789,.329,W,.042,.054,bronze)
          }
          for(let s of S){
             B(x+s*W*.5,y,.341,.059,h+.069,.093,copper)
             B(x+s*(W*.5+.108),y,.298,.128,h+.146,.223,base.stone)
             B(x+s*.522,a-.187,.367,.148,.314,.198,cream)
          }
          B(x,a,.367,W+.349,.127,.333,stone)
          if(i<3){
             B(x,b-.104,.601,W+.02,.091,.679,cream,0,.472)
             B(x,b-.265,.903,W+.048,.127,.047,stone)
          }else B(x,b,.315,W+.234,.167,.398,cream)
       }
       if(j===0){
          B(0,11.751,.254,1.591,.536,.209,base.stone)
          sign(9,0,11.745,.397,1.304,.349)
       }
    }
    k.phases(storefront,attic)
    for(let j=-1;j<=1;j++)k.phases(function sashWindows(){sash(j)})
 }

 function cartierAtlas(k){
    const {T}=k
    const map=k.tex(768,384,(g,w,h)=>{
       // A pen-drawn script shared by the valances and stone tablets.
       function script(y,ink){
          const lines=[
             'M106 44 C129 13 101 4 76 13 C52 22 24 49 24 70 C24 97 67 95 112 56',
             'M140 56 C144 37 122 43 107 59 C87 80 102 102 132 72 L149 44 C141 57 121 92 142 85 C152 81 163 69 175 51',
             'M162 80 L188 41 L175 66 C195 40 200 42 207 49 Q210 56 221 48',
             'M246 20 L211 76 Q205 96 234 80 L261 55 M205 45 L265 40',
             'M272 41 L249 74 C240 93 258 94 287 67 M282 25 L285 20',
             'M283 72 C317 63 320 30 295 49 Q263 72 283 85 Q312 94 344 45',
             'M328 82 L352 42 L345 57 C373 32 366 58 386 43'
          ]
          g.save();g.translate(18,y);g.scale(1.845,.964);g.strokeStyle=ink;g.lineCap='round';g.lineJoin='round'
          for(let i=0;i<lines.length;i++){
             g.lineWidth=i===0?4.652:5.305;g.stroke(new Path2D(lines[i]))
          }
          g.restore()
       }
       script(0,'#ffedbc');script(96,'#241f1d')
       g.save();g.translate(96,288)
       let copper=g.createRadialGradient(0,0,7,0,0,90)
       copper.addColorStop(0,'#fffbed');copper.addColorStop(.824,'#eed8a5');copper.addColorStop(.915,'#b59b6e');copper.addColorStop(1,'#352a20')
       g.fillStyle=copper;g.beginPath();g.arc(0,0,92,0,2*PI);g.fill()
       g.textAlign='center';g.textBaseline='middle';g.font='bold 15px Georgia';g.fillStyle='#2c2422'
       for(let i=0;i<60;i++){
          if(i%5===0)g.fillText(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][i/5],0,-64,31)
          g.fillRect(-1.25,-81,2.5,i%5===0?6:3.36);g.rotate(PI/30)
       }
       for(let [a,b] of [[-1.073,48],[.978,61]]){
          g.save();g.rotate(a)
          g.beginPath();g.moveTo(-2,14);g.lineTo(-4,-b*.7);g.lineTo(0,-b);g.lineTo(4,-b*.7);g.lineTo(2,14);g.fill();g.restore()
       }
       g.beginPath();g.arc(0,0,6,0,2*PI);g.fill();g.restore()
       g.save();g.translate(480,287);g.scale(1.008,.93)
       for(let i=0;i<2;i++){
          g.strokeStyle=i?'#242321':'#65594d';g.lineWidth=i?4.9:6.5
          g.save();g.translate(0,i?-1.7:0)
          for(let s of S){
             g.save();g.scale(s,1)
             for(let path of [
                'M17 77 C42 44 87 66 124 24 C167 -24 172 -61 212 -61 C255 -61 243 2 220 -6 Q204 -10 213 -29',
                'M12 -72 C38 -65 78 -43 98 -4 C122 48 199 91 230 56 C245 24 209 15 199 36',
                'M88 -46 C57 -83 18 -18 64 2 Q101 10 87 -20',
                'M123 19 C81 83 49 40 62 27 Q72 12 86 26',
                'M239 -69 Q258 -96 265 -64 Q274 -36 246 -12 Q275 11 252 53 Q239 65 248 77'
             ])g.stroke(new Path2D(path))
             g.restore()
          }
          g.beginPath();g.ellipse(0,0,32,61,0,0,2*PI);g.stroke();g.restore()
       }
       g.restore()
    })
    const m=new T.MeshBasicMaterial({map,alphaTest:.163,side:T.DoubleSide,color:new T.Color(1.34,1.186,.969)})
    m.userData.noShadow=true
    return m
 }
 function cartierRelief(k){
    const {T}=k
    const map=k.tex(384,176,(c,w,h)=>{
       c.fillStyle='#9c8d7d';c.fillRect(0,0,w,h)
       const cut=(d,n=9)=>{
          const p=new Path2D(d)
          c.lineJoin='round';c.lineCap='round'
          for(let i=0;i<3;i++){
             c.save();c.translate([2,0,-1][i],[4,0,-2][i])
             c.strokeStyle=['#5e534a','#b4ac9e','#e3dacb'][i];c.lineWidth=n*[1.35,1,.43][i];c.stroke(p)
             c.restore()
          }
       }
       c.translate(192,88)
       for(let s of S){
          c.save();c.scale(s,1)
          cut('M28 15 C63 39 143 -95 174 -36 C191 -1 155 13 147 -8 Q139 -29 158 -24')
          cut('M18 53 C79 29 77 83 127 63 C142 52 124 28 112 49')
          cut('M29 -28 C67 -89 98 -60 89 -41 Q78 -24 60 -39')
          cut('M143 52 Q98 -21 60 31 Q110 48 90 69')
          for(let j=0;j<7;j++){
             c.save();c.translate(34+j*21,37-21*sin(.833*j+.15))
             c.rotate(.459*sin(j*.596)+.166)
             cut('M0 0 Q18 -26 1 -35 Q-12 -21 0 0',5.7)
             c.restore()
          }
          c.restore()
       }
       for(let i=0;i<17;i++){
          c.rotate(2*PI/17);cut('M0 38 C-10 39 -11 55 0 61 C13 55 7 39 0 38',5.77)
       }
       c.fillStyle='#cfc2b1';c.beginPath();c.ellipse(0,0,33,45,0,0,2*PI);c.fill()
       c.strokeStyle='#706459';c.lineWidth=4;c.stroke()
       for(let j=0;j<3;j++){
          c.beginPath();c.ellipse(0,0,26-j*3,37-j*4,0,0,2*PI);c.lineWidth=2.74;c.strokeStyle=j%2?'#e5d6bf':'#a69681';c.stroke()
       }
    })
    return new T.MeshStandardMaterial({map,roughness:.823,color:0xf6f3ee})
 }
 function mansionStone(k,texture,kind){
    const {T}=k,red=kind===3
    const m=new T.MeshStandardMaterial({map:texture,color:red?0xbd1839:kind===0?0xf6f0dc:kind===1?0xf8f5e8:0xaeb2b3,roughness:red?.867:.699,side:T.DoubleSide})
    m.customProgramCacheKey=()=> 'plant.stone.2'
    m.onBeforeCompile=s=>{
       s.uniforms.storeFabric={value:kind}
       s.vertexShader='varying vec2 vMaison;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMaison=uv;')
       s.fragmentShader='varying vec2 vMaison;uniform float storeFabric;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 uv=vMaison;
          if(storeFabric>2.5){
             float weave=.887+.046*sin(39.6*uv.x)+.022*sin(32.1*uv.x+uv.y*2.36);
             float seam=smoothstep(.473,.493,abs(fract(uv.x*.81)-.5));
             outgoingLight=(outgoingLight*vec3(1.468,1.214,1.138)+diffuseColor.rgb*.419)*weave*(1.-.167*seam);
          }else{
             bool base=storeFabric<.5;
             vec2 q=uv/(base?vec2(1.796,.437):storeFabric<1.5?vec2(1.653,.658):vec2(.658,.371));
             q.x+=mod(floor(q.y),2.)*.5;
             vec2 cell=floor(q);
             vec2 dd=fwidth(q)+.0001,edge=abs(fract(q+.5)-.5);
             vec2 joint=(1.-smoothstep(vec2(.0019),dd*.681+vec2(.0047),edge))*
                (1.-smoothstep(vec2(.049),vec2(.208),dd));
             float variance=.943+.087*fract(sin(dot(cell,vec2(7.799,21.432)))*419.2);
             float course=1.-(base?.48:.276)*max(joint.x,joint.y);
             outgoingLight=outgoingLight*vec3(1.306,1.289,1.233)*course*variance+.043*diffuseColor.rgb;
          }
          #include <opaque_fragment>`)
    }
    return m
 }

 function cartierMaterials(k,b,quartz){
    const {T}=k
    const C=cos(b.ry),D=sin(b.ry)
    const origin=new T.Vector3(b.x+cmWest*C+cmMiddle*D,(k.height?.(b.x,b.z)||0)+cmY,b.z-cmWest*D+cmMiddle*C)
    const basis=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(H-b.ry))
    function seal(m){
       m.userData.cartierRoom=m.userData.noShadow=true
       return m
    }
    function surface(color,kind=0){
       const clear=kind===6
       const m=seal(new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:clear,depthWrite:!clear}))
       m.customProgramCacheKey=()=> 'plant.salon.1'
       m.onBeforeCompile=s=>{
          Object.assign(s.uniforms,{catFrame:{value:basis},catOrigin:{value:origin},catKind:{value:kind},catGrain:{value:quartz}})
          const args='varying vec3 vCat,vCatN;uniform mat3 catFrame;uniform vec3 catOrigin;\n'
          s.vertexShader=args+s.vertexShader.replace('#include <project_vertex>',`
            vCat=catFrame*(position-catOrigin);vCatN=catFrame*normal;
            #include <project_vertex>`)
          s.fragmentShader=args+`
            uniform float catKind;
            uniform sampler2D catGrain;
            float patinaJoint(vec2 u){
               vec2 e=abs(fract(u+.5)-.5),dd=fwidth(u)+.0001;
               vec2 seam=(1.-smoothstep(vec2(.0024),dd*.71+vec2(.0061),e))*(1.-smoothstep(vec2(.033),vec2(.269),dd));
               return max(seam.x,seam.y);
            }
            vec3 candle(vec3 p,vec3 r){
               float level=mix(5.447,11.012,step(6.,p.y));
               vec2 q=p.xz+r.xz*(level-p.y)/max(.02,r.y);
               float d=-q.y;
               vec2 b=vec2(mod(q.x+.747,1.59)-.795,mod(d+.834,1.826)-.913);
               float m=min(abs(d-5.764),abs(d-12.189));
               float glow=exp(-5.*(q.x*q.x+m*m))+.69*exp(-31.*dot(b,b));
               float coffer=(1.-smoothstep(.553,.625,abs(b.x)))*(1.-smoothstep(.681,.763,abs(b.y)));
               return vec3(1.96,1.302,.705)*step(.02,r.y)*step(0.,d)*step(d,15.77)*step(abs(q.x),6.422)*
                  (glow+.073*coffer);
            }
            vec3 oakRoom(vec3 p,vec3 r){
               vec2 q=p.zy+r.zy*((sign(r.x)*6.398-p.x)/(abs(r.x)<.001?.001:r.x));
               float u=mod(-q.x-2.22,2.721)-1.36,v=mod(q.y,6.192);
               float lamp=(1.-smoothstep(.729,1.049,abs(u)))*smoothstep(.721,1.11,v)*(1.-smoothstep(2.689,3.341,v));
               float timber=(1.-.54*smoothstep(.614,.695,abs(u)))*(.83+.118*cos(8.2*u));
               return mix(vec3(.186,.092,.055)*timber,vec3(1.091,.743,.399),lamp);
            }
            float furniture(vec2 p,vec2 q){
               vec2 e=abs(p-q)-vec2(1.695,.547);
               return max(e.x,e.y);
            }
          `+s.fragmentShader.replace('#include <opaque_fragment>',`
          {
             vec3 p=vCat,n=normalize(vCatN+vec3(.0001));
             vec3 eye=normalize(catFrame*(cameraPosition-catOrigin)-p);
             if(dot(n,eye)<0.)n=-n;
             vec3 r=reflect(-eye,n),A=abs(n);
             float edge=1.-clamp(dot(eye,n),0.,1.),x=abs(p.x),d=-p.z,y=p.y;
             vec2 q=A.y>.68?p.xz:vec2(A.x>A.z?p.z:p.x,y);
             vec3 grain=texture2D(catGrain,q*.509).rgb;
             float top=step(5.885,y),v=y-top*6.192;
             float eyeLight=.438+.391*max(.0,dot(n,normalize(vec3(-p.x,4.621-v,.832))));
             float margin=1.-smoothstep(4.74,6.725,x);
             float base=.559+.44*smoothstep(.039,.723,v);
             float wash=.36+.729*margin+.177*top;
             float u=mod(d-2.22,2.721)-1.36;
             float pool=exp(-.718*u*u-.516*(v-1.893)*(v-1.893))*smoothstep(3.62,6.031,x);
             float day=1.-smoothstep(.494,5.631,d);
             vec3 diffuse=vec3(1.094,.921,.773)*eyeLight*base*wash+vec3(1.032,.713,.413)*pool+.282*vec3(.84,.88,1.)*day;
             if(catKind<.5){
                outgoingLight*=diffuse*(.788+.452*grain.y);
             }else if(catKind<1.5){
                float gleam=pow(max(0.,cos(r.x*13.2+r.z*16.1)),11.);
                outgoingLight*=diffuse*(.711+.752*gleam+.561*edge);
                outgoingLight+=.477*candle(p,r)+.156*oakRoom(p,r)+vec3(.113,.094,.081)*edge*edge;
             }else if(catKind<2.5){
                float m=texture2D(catGrain,q*vec2(1.963,.107)).g;
                float fibre=.89+.143*sin(177.*q.x+6.19*m);
                float seam=patinaJoint(q/vec2(.668,1.91));
                outgoingLight*=diffuse*(.639+1.031*m)*fibre*(1.-.32*seam);
                outgoingLight+=.061*candle(p,r)+.029*oakRoom(p,r)*edge;
             }else if(catKind<3.5){
                vec2 cell=vec2(x,d);
                float side=d>10.408?min(3.073-p.x,p.x+6.28):6.322-x;
                float a=min(furniture(cell,vec2(3.257,4.548)),furniture(cell,vec2(3.362,8.242)));
                float ao=(.468+.532*smoothstep(.028,.663,a))*(.59+.431*smoothstep(.01,1.601,side));
                float marble=texture2D(catGrain,vec2(p.x*.231+d*.169,d*.282)).g;
                float seam=patinaJoint(p.xz/vec2(.937,1.021));
                vec3 stone=outgoingLight*vec3(.874,.769,.699)*(.617+.214*grain.x+.593*marble);
                float border=min(abs(side-.747),abs(side-.915));
                if(border<.057||abs(d-10.531)<.078)stone=vec3(.039,.025,.019);
                vec3 rr=normalize(r+.047*(grain-.5));
                vec3 spec=.293*candle(p,rr)+.141*oakRoom(p,rr);
                if(d>10.769){
                   vec2 s=vec2(p.x*3.813,d*2.971);
                   s.y+=cos(floor(s.x)*1.047)*.571;
                   float chevron=step(.591,fract(s.y));
                   vec3 v=mix(vec3(.753,.683,.594),vec3(.106,.132,.112),chevron);
                   stone=v*(.839+.421*grain.x)*(1.-.311*patinaJoint(s*vec2(1.,2.)));
                }
                outgoingLight=ao*(1.-.285*seam)*(stone*(.566+.216*margin)+spec*(.444+edge));
             }else if(catKind<4.5){
                vec2 a=vec2(q.x+q.y,q.x-q.y);
                vec2 row=vec2(a.x*1.163,a.y*4.915);
                row.x+=.5*mod(floor(row.y),2.);
                float piece=fract(sin(dot(floor(row),vec2(27.371,51.778)))*421.62);
                float timber=(.791+.253*piece+.222*grain.x)*(1.-.251*patinaJoint(row));
                float gap=length(vec2(x*.872,d-5.767));
                vec3 wood=outgoingLight*vec3(1.037,.773,.63)*timber+.062*candle(p,r);
                if(gap<2.831){
                   float ridge=.79+.086*cos(gap*31.+grain.g*3.412);
                   wood=vec3(.073,.147,.128)*ridge*(.477+.532*grain.r+.231*cos(p.x*3.719)*cos(d*4.04));
                   if(abs(gap-2.72)<.066)wood*=vec3(2.462,1.742,1.044);
                }
                vec2 F=vec2(p.x,p.z+5.767);
                float chair=min(length(F-vec2(1.522,-1.229)),length(F-vec2(1.943,.042)));
                chair=min(chair,min(length(F-vec2(1.47,1.294)),length(F-vec2(-1.818,.701))));
                chair=min(chair,min(length(F-vec2(-1.827,-.669)),length(F)-.133));
                float ao=.279+.721*smoothstep(.379,.931,chair);
                outgoingLight=wood*ao*(.729+.37*margin);
             }else if(catKind<5.5){
                float pile=.66+.581*grain.y;
                outgoingLight*=vec3(.931,1.037,.908)*(.674+.632*max(.01,n.y))*pile;
             }else if(catKind<6.5){
                outgoingLight=.491*oakRoom(p,r)+.912*candle(p,r)+.091;
                diffuseColor.a=.096+.193*edge*edge;
             }else if(catKind>7.5){
                float flip=step(0.,p.x);
                float depth=mix(4.489,2.739,flip)/max(abs(r.x),.117);
                vec2 hit=vec2(-p.z,p.y)+vec2(-r.z,r.y)*depth;
                float x=hit.x-14.217,y=hit.y;
                float ground=mix(6.191,-.011,flip);
                float rise=mix(-.517,.517,flip);
                float h=y-ground-x*rise;
                float pole=1.-smoothstep(.011,.037,abs(fract(x/.331)-.5));
                float spiral=length(vec2((fract(x/.331)-.5)*2.23,(h-.677)*3.273));
                float curl=1.-smoothstep(.039,.116,abs(spiral-1.));
                float rail=max(1.-smoothstep(.03,.069,abs(h-1.075)),1.-smoothstep(.019,.046,abs(h-.412)));
                rail=max(rail,max(pole,curl)*step(.106,h)*step(h,1.135))*step(-.43,x)*step(x,5.174);
                vec3 reflected=vec3(.633,.564,.467)*(.763+.122*cos(hit.y*1.138));
                reflected+=vec3(.473,.384,.287)*smoothstep(4.036,7.686,x);
                reflected*=.688+.312*smoothstep(.237,1.012,h);
                reflected=mix(reflected,vec3(.047,.029,.022),rail*.776);
                outgoingLight=reflected+.031*candle(p,r);
             }else{
                float reflection=pow(max(0.,sin(r.y*9.63+r.x*31.72)),12.);
                outgoingLight*=.462+.622*abs(n.y)+.421*edge;
                outgoingLight+=vec3(1.073,.929,.763)*reflection+.486*candle(p,r);
             }
          }
          #include <opaque_fragment>`)
       }
       return m
    }
    function light(r,g,b){return seal(new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.DoubleSide}))}
    return {
       butter:surface(0xffefd9),ivory:surface(0xfff8eb),silk:surface(0xead2a5),green:surface(0x437461),carmine:surface(0x9d1d2d),
       stone:surface(0xe7dace,3),parquet:surface(0xb89467,4),oak:surface(0x916450,2),ebony:surface(0x362420,2),
       dark:surface(0x281e1b,1),bronze:surface(0x775138,1),gold:surface(0xdfbc70,1),silver:surface(0xa8b1bb,1),
       glass:surface(0xbbdada,6),gem:surface(0xeaeef8,7),ruby:surface(0xb81620,7),crystal:surface(0xfbe1b2,7),
       tonal:surface(0x1f5946,5),mirror:surface(0xaf9a74,8),glow:light(1.833,1.502,.869),lamp:light(3.411,2.166,1.223)
    }
 }

 function mansion(k,b,lod){
    const {T,box:B,group:G,plane:P,rod:R,sphere:E}=k
    const cache=k.shared.plant||={},near=lod===0,far=lod>=2
    const PIED=0xa89d8d,LIME=0xe4dbcb,BLOND=0xd4c7ae,LIGHT=0xe8e3dc
    const PATINA=0x4b4d43,IRON=0x2e2a28,EBONY=0x19191a,AGED=0x736043,OLD=0xba9a65
    const PIN=0x97836a,BRICK=0x9f806d,STONE=0x807971,SASH=0x372c26
    const forms=new Map(),M=new T.Matrix4()
    function seal(m){m.userData.noShadow=true;return m}
    function materials(){
       cache.stone??=mansionStone(k,cache.quartz,1)
       cache.base??=mansionStone(k,cache.quartz,0)
       cache.slate??=mansionStone(k,cache.quartz,2)
       cache.red??=mansionStone(k,cache.quartz,3)
       cache.iron??=curtain(k,3)
       cache.glow??=seal(new T.MeshBasicMaterial({color:new T.Color(1.817,1.196,.669)}))
       if(!near)return
       cache.atlas??=cartierAtlas(k)
       cache.relief??=cartierRelief(k)
       if(!cache.glass){
          const m=seal(curtain(k,0))
          m.side=T.DoubleSide;m.transparent=true;m.opacity=.492;m.depthWrite=false
          cache.glass=m
       }
    }
    function ring(x,y,z,r,t,m,n=18){
       const key=r+':'+t+':'+n
       let g=forms.get(key)
       if(!g){g=new T.TorusGeometry(r,t,5,n);forms.set(key,g)}
       k.add(g,m,M.makeTranslation(x,y,z))
    }
    function tile(x,y,z,w,h,i=0){
       if(!near)return
       const [u,v,U,V]=[[.002,.753,.998,.998],[.002,.501,.998,.748],
          [.002,.002,.249,.497],[.251,.002,.998,.497]][i]
       const a=x-w*.5,c=x+w*.5,d=y-h*.5,e=y+h*.5
       const g=lvPanel(T,[a,d,z,c,d,z,c,e,z,a,e,z],[0,1,2,2,3,0],[u,v,U,v,U,V,u,V])
       k.add(g,cache.atlas)
    }
    function patch(p,m){
       const idx=p.length===3?[0,1,2]:[0,1,2,2,3,0]
       k.add(lvPanel(T,p.flat(),idx,p.flatMap(([x,y,z])=>[x+z,y])),m)
    }
    function beam(x,y,w,h,z,d,m){B(x,y,z-d*.5,w,h,d,m)}
    function inclined(x,y,z,w,dx,dy,thick,d,m){
       const a=atan2(dy,dx)
       B(x+dx*.5,y+dy*.5,z,hypot(dx,dy)+w,thick,d,m,0,0,a)
    }
    function scroll(x,y,z,r,m=AGED){
       ring(x,y,z,r,.033,m,10);E(x,y,z+.007,.064,.063,.041,m)
    }
    function roofShell(){
       const rim=cmFootprint,top=22.825
       const idx=T.ShapeUtils.triangulateShape(rim.map(([x,d])=>new T.Vector2(x,d)),[]).flat()
       k.add(lvPanel(T,rim.flatMap(([x,d])=>[x,top,-d]),idx,rim.flat()),STONE)
       const n=rim.length
       for(let j=1;j<n-1;j++){
          const [x,d]=rim[j],[X,D]=rim[j+1]
          const h=24.354
          B(.5*(x+X),10.585,-.5*(d+D),abs(x-X)||.178,h,abs(d-D)||.187,BRICK)
          if(!far)B(.5*(x+X),22.887,-.5*(d+D),abs(x-X)+.247,.215,abs(d-D)+.262,PIED)
       }
       if(far){
          B(0,10.743,-.26,15.598,24.735,.518,LIME)
          B(-7.566,10.645,-19.961,.461,24.681,39.801,LIME)
          B(-.54,24.737,-18.618,8.611,4.772,17.118,PIED)
          B(0,5.102,.567,6.445,1.346,1.383,0x912637)
          return
       }
       B(0,22.368,-1.024,15.265,.66,2.086,PIED)
       B(-7.104,22.398,-15.035,1.195,.712,29.382,PIED)
    }
    function awning(x,y,z,w,pitch,drop,script=false){
       const m=cache.red
       const len=hypot(pitch,drop),edge=y-drop
       B(x,y-drop*.5,z+pitch*.5,w,.052,len,m,0,atan2(drop,pitch))
       B(x,edge-.102,z+pitch,w+.019,.239,.067,m)
       B(x,y+.024,z,w+.143,.177,.156,IRON)
       if(!near)return
       R(x-w*.5-.051,y-.077,z+.068,x+w*.5+.051,y-.077,z+.068,.081,m,8)
       R(x-w*.5-.011,edge-.202,z+pitch+.031,x+w*.5+.011,edge-.202,z+pitch+.031,.025,0x791923,6)
       for(let s of S){
          let u=x+s*w*.473
          R(u,edge-.082,z-.064,u,edge-.036,z+pitch,.022,IRON,6)
          R(u,y-.208,z,u,edge-.076,z+pitch,.018,AGED,5)
       }
       if(script)tile(x,edge-.11,z+pitch+.041,min(w*.641,.964),.198)
    }
    function pediment(x,y,z,w){
       const pitch=w*.5,rise=.614
       for(let s of S){
          const v=x+s*pitch
          R(v,y,z,x+s*(pitch+.375),y+rise,z,.021,PIED,5)
          for(let i=1;i<=3;i++){
             let a=i*.26*pitch
             R(x+s*a,y,z,x+s*a*1.21,y+rise,z,.013,PIED,4)
          }
       }
       B(x,y+.292,z+.038,.294,.561,.11,BLOND)
       B(x,y+.581,z+.103,.332,.072,.164,LIME)
    }
    function vitrine(x,w,draw,y=0){
       const floor=.522+y,head=4.871
       B(x,1.426+y*.5,-.494,w,6.972-y,.404,SASH)
       B(x,floor-.547,-.128,w,1.104,.412,EBONY)
       B(x,floor+.008,.034,w+.052,.112,.204,AGED)
       if(!near){
          P(x,(head+floor)*.5,.028,w,head-floor,cache.iron)
          return
       }
       const hue=draw%2?0xdac5bc:0xeee0ce
       k.night?.shop(x,floor+.853,.411,w,0xffecd3,.46)
       P(x,(head+floor)*.5,-.258,w-.032,head-floor,hue)
       for(let i=0;i<5;i++){
          let u=x+(i-2)*w*.139
          B(u,2.814,-.215,.093,3.926,.108,0xdecbb7)
       }
       for(let s of S){
          B(x+s*w*.472,2.386,-.177,.137,4.991,.297,AGED)
          B(x+s*w*.342,2.411,-.089,.026,4.784,.172,IRON)
          B(x+s*w*.354,2.431,-.043,.026,4.779,.128,OLD)
          B(x+s*w*.501,2.264,.056,.116,5.458,.164,EBONY)
          const u=x+s*w*.224
          const h=s*draw%3===1?1.197:.769
          B(u,floor+h*.5,-.144,w*.302,h,.149,cache.glow)
          const X=u-s*.104
          B(X,floor+.261,-.084,.224,.413,.174,0x731820)
          B(X,floor+.185,-.049,.352,.267,.136,0xb72527)
          B(X,floor+.403,-.077,.261,.043,.221,OLD)
          E(X,floor+.489,-.043,.047,.048,.051,cache.glow)
          if(draw%2===0){
             ring(X,floor+.649,-.033,.098,.015,OLD,12)
             E(X,floor+.553,-.025,.041,.048,.029,cache.glow)
          }
       }
       B(x,3.963,.026,w,.071,.091,IRON)
       for(let j=0;j<9;j++)B(x+(j-4)*w*.111,floor-.421,.099,.034,.624,.054,PATINA)
       P(x,(head+floor)*.5,.086,w-.084,head-floor-.076,cache.glass)
    }
    function sconce(x){
       if(!near)return
       const z=.382,y=3.413
       B(x,y+.224,.083,.155,.656,.166,IRON)
       R(x,y+.284,.138,x,y+.549,z,.04,AGED,7)
       ring(x,y+.403,z-.026,.11,.026,AGED,9)
       E(x,y-.136,z,.126,.244,.138,cache.glow)
       k.night?.light(x,y-.136,z+.161,0xffe3b6,.647,'lantern')
       R(x,y+.088,z,x,y+.219,z,.166,PATINA,10)
       R(x,y-.447,z,x,y-.344,z,.093,AGED,8)
       for(let s of S)R(x+s*.134,y+.083,z,x+s*.052,y-.373,z,.015,PATINA,5)
       E(x,y-.49,z,.047,.068,.047,OLD)
    }
    function cartouche(x){
       if(!near)return
       B(x,1.796,.099,.456,.489,.143,PATINA)
       ring(x,1.796,.181,.158,.028,AGED,9)
       tile(x,1.789,.213,.336,.164)
    }
    function entry(){
       const w=1.166
       B(0,-.314,.537,2.633,.266,.523,BLOND)
       B(0,-.229,.174,2.541,.27,.481,PIED)
       B(0,-.107,-.825,2.442,.214,1.677,BLOND)
       B(0,4.48,-.598,2.483,2.214,1.239,EBONY)
       B(0,3.538,.102,2.661,.195,.291,AGED)
       if(!near){B(0,1.682,-.221,2.377,3.356,.313,IRON);return}
       tile(0,3.539,.254,1.089,.183)
       k.night?.shop(0,2.823,.753,3.41,0xffd598,.976)
       for(let s of S){
          const x=s*w
          B(x,1.749,.061,.135,3.549,.237,EBONY)
          B(x,1.766,-.939,.142,3.577,1.887,IRON)
          B(x-s*.053,1.717,.156,.042,3.411,.046,OLD)
          B(x-s*.114,1.757,-.649,.057,3.479,1.121,IRON)
          B(x-s*.131,1.73,-.064,.029,3.465,.075,OLD)
          B(x-s*.125,.222,-.632,.071,.425,1.154,AGED)
          B(x-s*.139,1.293,-.638,.054,.079,1.164,AGED)
          R(x-s*.181,.831,-1.076,x-s*.181,1.578,-1.076,.026,OLD,6)
          B(x-s*.127,1.922,-.667,.027,2.989,.99,cache.glass)
          for(let h of [.799,.689,2.616,2.499])B(x-s*.103,h,.059,.093,.061,.151,AGED)
       }
       for(let i=0;i<12;i++){
          const t=(i+.5)*PI/12
          B(1.108*cos(t),3.272,-1.113*sin(t),.144,.237,.302,AGED,t)
       }
       B(0,3.402,-1.184,2.367,.183,1.796,IRON)
    }
    function frontGround(){
       const w=2.676
       const windows=[[-5.401,w],[0,6.627],[5.401,w]]
       const widths=[-cmW,-5.401-w*.5,-5.401+w*.5,-3.3135,3.3135,5.401-w*.5,5.401+w*.5,cmW]
       for(let i=0;i<8;i+=2){
          const u=widths[i],v=widths[i+1],x=(u+v)*.5
          beam(x,1.691,v-u,7.584,.058,.823,cache.base)
          B(x,.091,.002,v-u+.033,.574,.316,BLOND)
          cartouche(x);sconce(x)
       }
       for(let [x,w] of windows){
          if(x!==0)vitrine(x,w,x<0?1:2)
          else for(let s of S)vitrine(s*2.237,2.153,s+5)
          pediment(x,5.091,.073,w)
          const rolled=x<0
          awning(x,4.865,.126,w-.003,rolled?.483:1.489,rolled?.493:1.596,true)
       }
       entry()
       beam(0,5.537,15.655,1.106,.076,.672,cache.base)
       B(0,5.897,.123,15.727,.176,.407,LIME)
       for(let s of S){
          const x=s*7.182
          B(x,5.643,.288,.407,.719,.612,BLOND)
          B(x,6.068,.433,.572,.152,.988,LIGHT)
       }
    }
    function archGate(){
       const w=4.196,r=w*.5,z=.168,y=2.461
       B(0,1.997,-.514,w+.074,7.464,.568,EBONY)
       B(0,2.481,-.191,w,4.603,.105,IRON)
       R(0,y,-.221,0,y,-.082,r,IRON,30)
       for(let i=0;i<18;i++){
          const t=PI*i/18,T=PI*(i+1)/18,u=cos(t),v=sin(t),U=cos(T),V=sin(T)
          const h=5.163
          patch([[r*u,y+r*v,.066],[r*u,h,.066],[r*U,h,.066],[r*U,y+r*V,.066]],cache.base)
          R(r*u,y+r*v,.134,r*U,y+r*V,.134,.144,BLOND,6)
          if(near){
             R((r-.187)*u,y+(r-.187)*v,-.036,(r-.187)*U,y+(r-.187)*V,-.036,.076,OLD,6)
             R((r-.841)*u,y+(r-.841)*v,-.041,(r-.173)*u,y+(r-.173)*v,-.041,.016,AGED,5)
          }
       }
       for(let s of S){
          B(s*(r+.058),.861,.117,.271,3.39,.279,BLOND)
          B(s*(r+.482),4.051,.263,.413,2.213,.612,LIME)
          if(near)scroll(s*(r+.479),4.543,.567,.197,PIED)
       }
       if(!near)return
       for(let j=-12;j<=12;j++)B(j*.157,.828,-.081,.03,3.431,.054,PATINA)
       for(let j of [-1,1])for(let h of [.13,1.656,2.315]){
          B(j*.951,h,-.019,1.914,.088,.076,AGED)
          B(j*.957,h+.037,.006,1.847,.026,.035,OLD)
       }
       tile(0,1.981,.07,3.715,.523,3)
       tile(0,.462,.078,3.722,.538,3)
       ring(0,2.799,.031,.764,.039,PATINA,18)
       tile(0,2.882,.086,1.626,.392,0)
    }
    function sideGround(){
       const n=cmLength*.5,u=4.184,w=2.526
       let a=-n
       for(let i=-3;i<=4;i++){
          const x=i*u,r=(i===0?4.196:w)*.5,b=i===4?n:x-r
          beam((a+b)*.5,1.761,b-a,7.911,.049,.744,cache.base)
          B((a+b)*.5,-.454,-.043,b-a+.014,1.164,.487,PIED)
          if(i!==4&&i!==-3)cartouche((a+b)*.5)
          if(i===4)break
          a=x+r
          if(i===0){archGate();continue}
          const rolled=i===-1
          const dy=.0981*i-.409
          vitrine(x,w,i+4,dy)
          awning(x,4.852,.138,w-.046,rolled?.961:1.471,rolled?.917:1.482)
          pediment(x,5.099,.065,w)
       }
       beam(0,5.497,cmLength,1.063,.057,.716,cache.base)
       B(0,5.914,.17,cmLength+.092,.191,.514,LIME)
       for(let s of S)sconce(s*2.298)
       B(14.289,1.754,.097,1.349,.449,.156,BLOND)
       tile(14.309,1.785,.186,1.133,.227,1)
    }
    function engaged(x,lo,hi,z,r,order=false){
       const h=hi-lo
       B(x,lo+.133,z,2.743*r,.264,2.049*r,LIME)
       R(x,lo+.247,z,x,hi-.373,z,r,BLOND,near?14:8)
       B(x,hi-.222,z,2.894*r,.292,2.352*r,BLOND)
       B(x,hi-.071,z,3.142*r,.142,2.66*r,LIGHT)
       if(!near)return
       R(x,lo+.219,z,x,lo+.361,z,r*1.214,LIME,10)
       R(x,hi-.443,z,x,hi-.314,z,r*1.268,LIME,12)
       const face=z+r*1.213
       for(let s of S){
          ring(x+s*r*1.033,hi-.216,face,r*.326,.024,LIME,9)
          if(order)ring(x+s*r*1.033,hi-.217,face+.017,r*.189,.021,PIED,9)
       }
       if(order){
          for(let j=-3;j<=3;j++){
             const u=sin(j*.399)*r,v=cos(j*.399)*r
             R(x+u,lo+.372,z+v,x+u,hi-.486,z+v,.027,LIME,5)
          }
          P(x,hi-.233,face+.014,1.362*r,.309,cache.relief)
          B(x,hi-.544,z,2.287*r,.068,2.206*r,LIME)
       }
    }
    function sash(x,lo,hi,z,w,i){
       const h=hi-lo,mid=(hi+lo)*.5,small=i===3
       B(x,mid,z+.052,w+.066,h+.061,.096,IRON)
       P(x,mid,z+.115,w-.043,h-.047,cache.iron)
       const wall=i===1||i===5
       for(let s of S){
          B(x+s*(.5*w+.096),mid,z+.134,.173,h+.079,.266,BLOND)
          if(near)B(x+s*(.5*w+.016),mid,z+.123,.056,h+.044,.161,PIED)
       }
       B(x,lo-.047,z+.206,w+.573,.163,.463,LIME)
       B(x,hi+.064,z+.141,w+.478,.206,.317,BLOND)
       if(!small&&i!==4)B(x,hi+.274,z+.267,w+.701,.201,.573,LIME)
       if(near){
          if(!small&&i!==4){
             B(x,hi+.137,z+.263,w+.583,.086,.516,PIED)
             for(let s of S)B(x+s*(w*.5+.066),hi+.022,z+.357,.163,.313,.231,BLOND)
          }
          const m=w>1.763?.163:0
          for(let u of m?[-1,1]:[0])B(x+u*w*m,mid,z+.167,.073,h,.094,SASH)
          for(let j=1;j<4;j++)B(x,lo+j*h*.25,z+.164,w,.044,.069,SASH)
          for(let s of S){
             B(x+s*(.5*w+.218),mid,z+.112,.054,h+.22,.249,LIME)
             B(x+s*(.5*w+.133),lo-.177,z+.128,.157,.223,.311,BLOND)
          }
       }
       const drop=i===1?.689:small?.314:.493
       awning(x,hi-.446,z+.281,w-.109,wall?.894:small?.286:.553,drop)
       if(!wall)return
       for(let s of S)engaged(x+s*(w*.5+.279),lo-.106,hi+.102,z+.304,.21)
       B(x,hi+.484,z+.237,w+1.17,.521,.503,BLOND)
       B(x,hi+.761,z+.325,w+1.386,.247,.717,LIME)
       if(!near)return
       B(x,hi+.601,z+.293,w+1.211,.084,.592,PIED)
       for(let j=-4;j<=4;j++)B(x+.301*j,hi+.596,z+.493,.143,.123,.214,LIGHT)
       if(abs(x)<.061&&i===1)P(0,hi+.371,z+.507,w-.178,.338,cache.relief)
    }
    function upper(main){
       const n=main?cmW:cmLength*.5,w=2*n,m=cache.stone
       beam(0,13.673,w,15.529,.023,.541,m)
       beam(0,6.372,main?w:w-.053,.807,.183,.651,BLOND)
       B(0,6.103,.219,w+.265,.218,.569,LIME)
       const band=main?3:7,small=main?5:9
       for(let s of S){
          if(main&&s>0)continue
          const u=main?7.218:14.468
          B(u*s,12.563,.027,1.121,13.692,.262,cache.base)
          if(near)for(let j=0;j<23;j++)B(u*s,6.642+j*.567,.163,1.102,.032,.078,PIED)
       }
       for(let j=0;j<band;j++){
          const x=(j-(band-1)*.5)*(main?4.377:4.184)
          if(!main&&abs(j-3)<2)continue
          sash(x,6.773,10.721,.028,1.903,1)
          sash(x,12.573,15.117,.033,1.699,2)
          if(!main){
             for(let s of S)B(x+s*.887,6.887,.356,.238,.491,.386,LIME)
             B(x,6.983,.351,1.909,.127,.341,LIME)
             if(near)for(let a=-3;a<=3;a++)R(x+a*.225,6.519,.388,x+a*.225,6.964,.388,.066,PIED,7)
          }
       }
       for(let j=0;j<small;j++){
          const x=(j-(small-1)*.5)*(main?2.643:3.084)
          if(!main&&abs(j-4)<2)continue
          sash(x,16.653,18.961,.027,1.14,3)
       }
       for(let [y,z,h] of [[11.857,.271,.089],[12.099,.151,.164],[12.374,.218,.152],[16.291,.148,.151],[19.414,.241,.207],[19.658,.396,.157]]){
          B(0,y,.112,w+.027,h,z+.181,BLOND)
       }
       if(!main)sidePavilion()
    }
    function sidePavilion(){
       const z=.563,w=12.781
       beam(0,11.439,w,9.91,z,.644,cache.stone)
       B(0,6.123,.516,w+.067,.307,1.173,LIME)
       for(let s of S){
          const x=s*4.184
          sash(x,7.138,9.771,z+.011,1.166,3)
          sash(x,12.43,14.662,z+.012,1.208,4)
          if(near){
             P(x,10.945,z+.046,1.651,.917,cache.relief)
             B(x,11.454,z+.053,1.812,.097,.16,LIME)
             P(x,15.179,z+.021,2.159,.739,cache.relief)
          }
          for(let u of [1.827,5.758]){
             engaged(s*u,6.564,15.456,z+.236,.366,true)
             B(s*u,15.819,z+.029,1.143,.914,1.134,BLOND)
             B(s*u,16.276,z+.108,1.315,.197,1.246,LIME)
          }
       }
       sash(0,6.935,10.64,z+.049,2.056,5)
       tile(0,11.036,z+.611,2.279,.431,1)
       const half=1.667,h=.558,bottom=11.562
       for(let i=0;i<14;i++){
          const u=PI*i/14,v=u+PI/14
          const a=half*cos(u),c=half*cos(v),b=h*sin(u),d=h*sin(v)
          patch([[a,bottom,1.039],[a,bottom+b,1.039],[c,bottom+d,1.039],[c,bottom,1.039]],cache.stone)
          R(a,bottom+b,1.136,c,bottom+d,1.136,.107,LIME,6)
          if(near)B(a,bottom+b-.082,1.159,.157,.214,.174,BLOND)
       }
       sash(0,12.392,15.155,z+.023,1.916,4)
       B(0,15.746,.751,w+.068,.349,.812,LIME)
       B(0,15.951,.697,w+.487,.174,1.171,PIED)
       B(0,16.172,.793,w+.706,.203,1.286,LIME)
       const g=6.714,high=2.928
       patch([[-g,16.285,1.081],[g,16.285,1.081],[0,16.285+high,1.081]],cache.stone)
       for(let s of S){
          inclined(0,19.236,1.122,.012,g*s,-high,.26,.787,LIME)
          inclined(0,18.904,1.069,.024,(g-.736)*s,-high+.263,.196,.562,BLOND)
          if(!near)continue
          P(s*1.752,16.922,1.132,1.619,.863,cache.relief)
          for(let j=0;j<17;j++){
             const f=(j+.5)/17
             B(s*g*f,19.046-high*f,1.274,.178,.223,.247,PIED,0,0,-s*.401)
          }
       }
       R(0,17.231,1.075,0,17.231,1.142,.726,IRON,22)
       ring(0,17.231,1.144,.738,.094,LIME,24)
       ring(0,17.231,1.165,.618,.052,PIED,24)
       if(!near)return
       B(0,17.218,1.168,1.121,.057,.054,PATINA)
       B(0,17.207,1.171,.061,1.088,.053,PATINA)
    }
    function balcony(main){
       const n=main?7.569:6.494,z=main?1.083:1.393,y=6.348
       for(let [dy,w,t] of [[-.477,.157,.874],[-.357,.091,1.003],[-.229,.174,.923],[-.094,.093,1.017]]){
          B(0,y+dy,z*.418,2*n+t*.236,w,z*t+.048,dy<-.32?PIED:LIME)
       }
       if(main){
          B(0,y+.639,z,n*2,.063,.072,PATINA)
          B(0,y-.005,z,n*2,.077,.082,IRON)
          for(let s of S){
             B(s*n,y+.641,z*.5,.072,.061,z,IRON)
             B(s*n,y+.013,z*.5,.081,.063,z,PATINA)
             G(s*n,y+.316,z*.5,s*H,()=>tile(0,0,0,z,.61,3))
          }
       }else{
          B(0,y+.721,z,n*2,.141,.282,LIME)
          B(0,y-.013,z,n*2,.104,.271,PIED)
       }
       const count=main?8:3,pitch=2*n/count
       for(let j=0;j<=count;j++){
          const x=-n+j*pitch
          if(main){
             B(x,y+.326,z,.063,.943,.064,IRON)
             if(near){
                E(x,y+.811,z,.062,.092,.071,AGED)
                for(let u of S)B(x+.077*u,y+.314,z,.025,.65,.039,PATINA)
             }
             if(j<count)tile(x+pitch*.5,y+.321,z,pitch-.092,.637,3)
             if(j%2===0){
                B(x,y-.633,.411,.369,.504,.773,BLOND)
                if(near)P(x,y-.666,.804,.366,.414,cache.relief)
             }
          }else{
             B(x,y+.319,z,j===0||j===count?.413:.896,.883,.423,LIME)
             if(j<count){
                B(x+pitch*.5,y+.339,z-.078,pitch-.357,.696,.216,PIED)
                tile(x+pitch*.5,y+.344,z+.038,pitch-.637,.683,3)
                if(near)P(x+pitch*.5,y+.334,z+.059,pitch-.829,.644,cache.relief)
             }
          }
       }
    }
    function attic(main){
       const n=main?cmW:cmLength*.5,u=main?5:9,pitch=(2*n-2.657)/(u-.012)
       const count=main?14:27
       beam(0,20.641,n*2,1.997,.156,.632,PIED)
       B(0,21.596,.087,2*n+.18,.169,.53,LIME)
       for(let j=0;j<=u;j++){
          const x=(j-u*.5)*pitch
          if(near)P(x,20.564,.183,pitch-1.007,1.238,cache.relief)
          if(j===u)break
          const c=x+pitch*.5
          B(c,20.544,.164,.956,.917,.107,IRON)
          B(c,20.551,.242,1.043,.121,.132,BLOND)
          B(c,20.549,.238,.126,1.058,.138,LIME)
          if(near)for(let s of S){
             B(c+s*.536,20.536,.223,.084,1.104,.123,BLOND)
             B(c,20.543+s*.477,.217,1.023,.068,.143,BLOND)
          }
       }
       for(let [y,w,d,h] of [[21.339,.383,.813,.147],[21.817,.459,.933,.232],[22.109,.873,1.031,.406],
          [22.384,1.348,1.41,.209],[22.571,1.469,1.567,.196],[22.799,.862,.986,.331]]){
          B(0,y,d*.341,n*2+w,h,d,y===22.109?PIED:LIME)
       }
       B(0,23.941,.091,n*2+.234,.153,.438,LIME)
       B(0,24.128,.083,n*2+.366,.216,.531,BLOND)
       const arc=main?4:7
       for(let i=0;i<=arc;i++){
          const x=(i/arc-.5)*2*n
          B(x,23.383,.042,.635,1.097,.476,cache.stone)
          if(i===arc)continue
          const step=2*n/arc
          if(near){
             for(let j=0;j<9;j++){
                const X=x+.37+(step-.74)*(j+.5)/9
                R(X,22.861,.093,X,23.859,.093,.086,LIME,7)
                R(X,23.012,.093,X,23.42,.093,.133,BLOND,8)
                B(X,23.689,.099,.242,.114,.243,LIME)
             }
          }else B(x+step*.5,23.351,.044,step-.423,.901,.218,BLOND)
       }
       if(!near)return
       for(let j=0;j<count;j++){
          const x=(j+.5-count*.5)*2*n/count
          B(x,22.084,.693,.392,.449,.649,BLOND)
          B(x,21.899,.763,.318,.216,.342,LIME)
          for(let a=-1;a<=2;a++){
             B(x+2*n*(a-.5)/count*.25,21.658,.458,.116,.166,.243,LIGHT)
          }
          P(x,22.018,1.025,.34,.393,cache.relief)
       }
    }
    function flags(){
       const flag=cache.flags??=new T.MeshStandardMaterial({
          side:T.DoubleSide,roughness:.936,color:0xffffff,
          map:k.tex(384,576,(g,w,h)=>{
             const white='#f7eed6',red='#bc1a32',blue='#182543'
             g.fillStyle=white;g.fillRect(0,0,w,h)
             for(let i=0;i<13;i+=2){
                g.fillStyle=red;g.fillRect(0,192*i/13,w,192/13)
             }
             g.fillStyle=blue;g.fillRect(0,0,169,192*7/13)
             g.fillStyle=white
             for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
                const x=13+28*i+14*(j%2),y=8+10.97*j
                g.beginPath()
                for(let t=0;t<10;t++){
                   const u=t*.2*PI-H,r=t%2?2.382:5.724
                   g.lineTo(x+r*cos(u),y+r*sin(u))
                }
                g.fill()
             }
             g.fillStyle=blue;g.fillRect(0,192,128,192)
             g.fillStyle=red;g.fillRect(256,192,128,192)
             g.save();g.translate(0,384)
             g.fillStyle=blue;g.fillRect(0,0,w,192)
             const stripe=(a,b,c,d,k,col)=>{
                g.strokeStyle=col;g.lineWidth=k
                g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()
             }
             for(let [width,ink] of [[34,white],[15,red]]){
                stripe(0,0,w,192,width,ink);stripe(0,192,w,0,width,ink)
             }
             for(let [width,ink] of [[58,white],[33,red]]){
                stripe(192,0,192,192,width,ink);stripe(0,96,w,96,width,ink)
             }
             g.restore()
          })
       })
       for(let i=0;i<3;i++){
          const x=(i-1)*4.339,y=6.021,z=.828
          const dx=-.599,dy=2.881,dz=2.047
          B(x,y,z,.22,.326,.228,PATINA)
          R(x,y,z,x+dx,y+dy,z+dz,.036,OLD,7)
          E(x+dx,y+dy,z+dz,.067,.094,.066,OLD)
          let p=[],idx=[],uv=[]
          for(let j=0;j<=9;j++)for(let a=0;a<=16;a++){
             const u=a/16,v=j/9,t=.98-v*.538
             const gust=8.751*u+3.796*v+1.986*i
             const f=1.018*u*u+.133*u*sin(gust)
             p.push(x+t*dx-1.536*f-.284*u*v,
                y+t*dy-3.044*u-.178*u*sin(7.42*u+v*1.686),
                z+t*dz+u*(.686+.315*sin(gust)+.087*cos(15.721*u+5.11*v)))
             uv.push(.002+u*.996,1-(i+.009+.982*v)/3)
             if(a*j){
                const b=j*17+a
                idx.push(b-18,b-17,b,b,b-1,b-18)
             }
          }
          k.add(lvPanel(T,p,idx,uv),flag)
       }
    }
    function clock(){
       const y=12.381,z=1.021
       B(0,y-.643,.626,1.422,.203,1.116,PATINA)
       R(0,y,.632,0,y,z+.191,.589,IRON,26)
       ring(0,y,z+.188,.507,.065,PATINA,22)
       ring(0,y,z+.256,.412,.024,OLD,22)
       tile(0,y,z+.239,.887,.887,2)
       for(let s of S){
          R(s*.396,y+.101,z,s*.692,y+.557,z+.078,.151,PATINA,8)
          E(s*.684,y+.576,z+.067,.154,.23,.16,PATINA)
          E(s*.718,y+.805,z+.105,.124,.166,.121,IRON)
          R(s*.597,y+.591,z+.048,s*.362,y+.527,z+.088,.069,PATINA,6)
          R(s*.618,y+.601,z+.067,s*.867,y+.846,z+.062,.047,PATINA,6)
          for(let i=0;i<4;i++){
             R(s*(.637+.063*i),y+.293,z,s*(1.148+.034*i),y+.337+.138*i,z+.036,.076,PATINA,6)
          }
          scroll(s*.521,y-.349,z+.113,.208,PATINA)
       }
       E(0,y+.636,z,.128,.174,.145,OLD)
    }
    function holbrook(){
       const w=9.853,n=w*.5
       const green=0x427469,z=.319
       beam(0,7.692,w,18.876,.028,.843,cache.stone)
       for(let [dy,d,h] of [[3.662,.171,.261],[8.377,.381,.197],[9.037,.139,.204],[16.82,.369,.238],[17.243,.616,.422],[17.618,.909,.251]]){
          beam(0,dy,w+.073,h,d,d+.138,dy===17.243?BLOND:LIME)
       }
       for(let s of S){
          for(let x of [2.589,4.618]){
             beam(s*x,3.77,.633,9.003,.249,.519,cache.stone)
             B(s*x,8.219,.188,.686,.246,.319,BLOND)
          }
          sconce(3.539*s)
       }
       for(let j=-1;j<=1;j++){
          const u=j*3.58,v=j*2.821,width=j?1.347:4.542
          for(let y of [1.232,5.994]){
             B(u,y,.069,width,4.424,.103,IRON)
             P(u,y,.133,width-.044,4.343,cache.iron)
             if(near){
                B(u,y+1.502,.178,width,.094,.143,EBONY)
                if(!j)for(let s of S)B(u+s*.814,y,.179,.057,4.429,.146,IRON)
             }
          }
          sash(v,9.966,12.251,.065,1.574,4)
          sash(v,13.703,16.144,.067,1.477,4)
          B(v,12.439,.231,.312,.461,.347,LIME)
          B(v,18.663,-.139,1.848,2.227,.681,IRON)
          P(v,18.617,.211,1.759,2.078,cache.iron)
          awning(v,19.498,.248,1.576,.517,.34)
          for(let s of S){
             B(v+s*.904,18.712,.235,.219,2.153,.392,green)
             B(v+s*1.357,18.897,-.393,.118,4.493,.112,green,0,-.319)
             inclined(v,20.171,.362,.037,1.127*s,-.521,.169,.664,green)
          }
          patch([[v-1.09,19.679,.327],[v+1.09,19.679,.327],[v,20.163,.327]],cache.slate)
          if(near)B(v,18.686,.254,.054,1.991,.078,PATINA)
       }
       tile(0,8.736,.191,1.368,.344,1)
       B(0,3.333,1.234,4.703,.694,2.463,PATINA)
       B(0,3.327,2.431,4.342,.553,.098,LIGHT)
       tile(0,3.343,2.489,2.484,.418,1)
       for(let s of S){
          B(s*2.348,3.317,1.292,.054,.564,2.131,LIGHT)
          G(s*2.384,3.346,1.285,s*H,()=>tile(0,0,0,1.867,.418,1))
       }
       B(0,4.341,2.139,1.342,1.362,.392,AGED)
       B(0,4.339,2.324,1.216,1.217,.117,PATINA)
       tile(0,4.345,2.395,1.192,1.192,2)
       B(0,20.127,-.574,w-.164,5.274,.311,cache.slate,0,-.31)
       B(0,21.329,-.723,7.139,1.058,.259,BLOND,0,-.31)
       B(0,22.536,-1.197,w-.149,.161,.47,green)
       if(near){
          for(let j=-11;j<=11;j++)B(j*.41,17.259,.61,.207,.361,.376,LIME)
          for(let j=-3;j<=3;j++)B(j*1.001,21.327,-.584,.071,1.005,.093,green,0,-.31)
       }
    }
    function fifthRoof(){
       // Surveyed setback follows the irregular southern lot line.
       const outline=[[-3.642,8.434],[7.692,8.434],[7.692,16.932],[5.218,16.932],[5.218,13.667],
          [3.93,13.667],[3.93,21.147],[5.751,21.147],[5.751,29.961],[-7.22,29.961],
          [-7.22,22.091],[-3.642,22.091]]
       const idx=T.ShapeUtils.triangulateShape(outline.map(([x,d])=>new T.Vector2(x,d)),[]).flat()
       k.add(lvPanel(T,outline.flatMap(([x,d])=>[x,27.317,-d]),idx,outline.flat()),STONE)
       for(let i=0;i<outline.length;i++){
          const [x,d]=outline[i],[X,D]=outline[(i+1)%outline.length]
          B(.5*(x+X),24.831,-.5*(d+D),abs(x-X)||.109,4.926,abs(d-D)||.137,cache.stone)
          B(.5*(x+X),27.347,-.5*(d+D),abs(x-X)+.239,.136,abs(d-D)+.206,BLOND)
       }
       B(-6.293,21.864,-34.987,1.296,1.353,9.741,STONE)
       B(6.104,23.269,-36.119,23.619,.884,6.814,STONE)
       B(2.018,23.167,-31.966,17.386,.842,3.619,PIED)
       for(let s of S){
          B(-.446+s*1.326,27.723,-16.821,2.263,.958,7.184,PIED)
          if(!near)continue
          for(let j=0;j<3;j++){
             const x=-.441+s*1.326,z=-14.439-2.367*j
             R(x,28.203,z,x,28.303,z,.946,IRON,12)
             for(let r=-4;r<=4;r++)B(x,28.325,z+.184*r,1.809-r*r*.031,.044,.053,STONE)
          }
       }
       for(let j=-2;j<=2;j++){
          B(1.946+j*2.091,25.53,-8.331,1.198,1.773,.119,IRON)
          if(near)P(1.946+j*2.091,25.535,-8.263,1.113,1.702,cache.iron)
       }
       if(!near)return
       for(let i=0;i<5;i++)B(-3.756,25.391,-10.026-i*2.679,.171,1.86,1.789,PATINA)
       B(-2.549,28.033,-25.867,4.911,1.516,5.211,PIED)
       B(-2.539,28.819,-25.872,5.052,.167,5.328,LIGHT)
       for(let x of [9.428,12.859,16.29]){
          B(x,24.233,-36.049,2.953,1.149,2.771,PIED)
          R(x,24.803,-36.049,x,24.883,-36.049,1.107,IRON,10)
       }
    }
    function wristwatch(x,y,z,variant){
       const {ebony,bronze,gold,silver,ivory,gem,crystal,ruby}=cache.room
       const dark=variant%2===0,m=dark?gold:silver
       B(x,y+.016,z,.189,.029,.296,dark?ebony:bronze)
       B(x,y+.041,z,.043,.024,.262,dark?bronze:silver)
       for(let s of S){
          B(x+s*.026,y+.047,z,.011,.022,.237,m)
          for(let i=0;i<3;i++)B(x,y+.054,z+s*(.067+i*.021),.066,.012,.005,m)
       }
       R(x,y+.037,z,x,y+.081,z,.052,m,12)
       R(x,y+.081,z,x,y+.084,z,.043,ivory,12)
       B(x-.012,y+.086,z-.008,.031,.003,.005,ebony,.529)
       B(x+.009,y+.087,z-.011,.034,.003,.004,ebony,-.932)
       B(x+.058,y+.057,z,.022,.024,.02,variant%3===0?ruby:m)
       if(!dark)B(x,y+.059,z+.108,.025,.004,.022,variant%3===1?gem:crystal)
    }
    function necklace(x,y,z,id){
       const r=cache.room
       const metal=id%2?r.silver:r.gold
       B(x,y+.013,z,.408,.036,.261,r.silk)
       B(x,y+.187,z-.041,.284,.343,.089,id%2?r.ebony:r.carmine,0,-.197)
       B(x,y+.364,z-.085,.163,.053,.094,r.ebony)
       for(let s of S){
          R(x+s*.118,y+.339,z-.018,x+s*.077,y+.173,z+.023,.009,metal,6)
          R(x+s*.077,y+.173,z+.023,x,y+.128,z+.034,.011,metal,6)
       }
       E(x,y+.111,z+.036,.031,.038,.026,id%3?r.gem:r.ruby)
    }
    function counter(i){
       const [x,d,w,h]=cmCases[i]
       const r=cache.room
       G(x,0,-d,i%2?PI:0,()=>{
          B(0,.396,0,w-.126,.792,h-.099,r.oak)
          B(0,.093,0,w-.103,.115,h-.084,r.ebony)
          B(0,.777,0,w,.116,h,r.bronze)
          B(0,.843,0,w-.061,.06,h-.05,r.ivory)
          B(0,.881,0,w-.141,.031,h-.124,r.silk)
          for(let s of S){
             B(0,1.107,s*h*.494,w,.527,.013,r.glass)
             B(s*w*.491,1.107,0,.017,.528,h,r.glass)
             B(0,.861,s*h*.508,w,.037,.037,r.gold)
             B(0,1.353,s*h*.492,w,.027,.031,r.bronze)
             B(0,1.328,s*h*.468,w-.108,.022,.017,r.glow)
             B(s*w*.492,1.331,0,.037,.054,h,r.gold)
             for(let a of S){
                B(s*w*.493,1.106,a*h*.493,.036,.526,.034,r.gold)
                B(s*w*.478,.417,a*h*.458,.067,.784,.071,r.ebony)
             }
             for(let j=-1;j<=1;j++){
                const u=j*w*.309
                B(u,.409,s*h*.462,w*.277,.429,.039,r.ebony)
                B(u,.408,s*h*.471,w*.259,.386,.04,r.oak)
                B(u,.542,s*h*.483,.121,.026,.033,r.gold)
             }
          }
          B(0,1.361,0,w-.039,.012,h-.068,r.glass)
          for(let j=-2;j<=2;j++){
             let u=j*w*.183
             if((j+i)%3===0){
                necklace(u,.91,-.113,i+j+3)
                B(u,.922,.261,.286,.048,.12,r.ebony)
                B(u,.952,.261,.158,.011,.08,r.glow)
             }else{
                B(u,.919,0,.391,.053,.753,r.ivory)
                wristwatch(u,.946,.171,7*i+j+3)
                wristwatch(u,.946,-.181,7*i-j+5)
             }
          }
       })
    }
    function chandelier(x,y,z,l=1){
       const {gold,bronze,glow,lamp,crystal}=cache.room
       R(x,y,z,x,y-1.326*l,z,.026,gold,7)
       R(x,y-.016,z,x,y-.143,z,.294*l,bronze,14)
       E(x,y-.718*l,z,.137*l,.331*l,.127*l,crystal)
       R(x,y-1.323*l,z,x,y-1.463*l,z,.212*l,gold,14)
       E(x,y-1.534*l,z,.127*l,.223*l,.119*l,glow)
       for(let j=0;j<10;j++){
          const a=j*PI*.2,u=l*cos(a),v=l*sin(a)
          R(x+.133*u,y-.603*l,z+.133*v,x+.604*u,y-1.171*l,z+.604*v,.018,gold,5)
          R(x+.128*u,y-1.363*l,z+.128*v,x+.565*u,y-1.194*l,z+.565*v,.019,bronze,5)
          R(x+.583*u,y-1.199*l,z+.583*v,x+.583*u,y-1.106*l,z+.583*v,.087*l,gold,7)
          E(x+.583*u,y-1.005*l,z+.583*v,.052*l,.126*l,.056*l,lamp)
          R(x+.432*u,y-1.244*l,z+.432*v,x+.432*u,y-1.513*l,z+.432*v,.029*l,crystal,6)
          if(j%2)E(x+.423*u,y-1.535*l,z+.423*v,.049*l,.106*l,.051*l,glow)
       }
    }
    function ceiling(up){
       const r=cache.room,y=up?11.008:5.441,m=up?r.butter:r.oak
       B(0,y+.173,-5.709,13.812,.348,9.751,r.ivory)
       B(-1.586,y+.189,-12.441,9.767,.38,3.968,r.butter)
       for(let i=-4;i<=4;i++)B(i*1.59,y-.089,-5.592,.106,.189,9.981,m)
       for(let j=0;j<=5;j++)B(0,y-.083,-(.997+j*1.826),12.931,.193,.121,m)
       for(let i=-4;i<4;i++)for(let j=0;j<5;j++){
          const x=(i+.5)*1.59,d=.997+(j+.5)*1.826
          B(x,y-.013,-d,1.318,.043,1.541,r.butter)
          R(x,y-.031,-d,x,y-.091,-d,.083,r.lamp,7)
       }
       if(!up)chandelier(0,y,-5.764,1.044)
       chandelier(-1.244,y,-12.166,.638)
       if(!up)return
       B(-1.603,11.196,-18.937,9.803,.369,9.933,r.ivory)
       B(-1.423,10.884,-18.329,5.965,.121,6.471,r.glow)
       for(let j=-3;j<=3;j++){
          B(-1.423+j*.933,10.767,-18.329,.068,.153,6.642,r.gold)
          B(-1.423,10.766,-18.329+j*1.021,6.008,.154,.074,r.gold)
       }
    }
    function hall(up){
       const r=cache.room,Y=up?cmUpper:0,h=up?4.977:5.521
       const timber=up?r.silk:r.oak,panel=up?r.butter:r.ebony
       B(0,Y-.091,-5.737,13.799,.182,9.806,up?r.parquet:r.stone)
       B(-1.647,Y-.119,-12.427,9.778,.238,3.574,up?r.parquet:r.stone)
       if(!up){
          B(0,2.705,-.914,2.443,.247,1.631,r.ebony)
          B(0,4.256,-1.347,2.607,2.582,.582,r.oak)
          R(0,3.751,-1.06,0,3.89,-1.06,1.253,r.bronze,22)
          R(0,3.121,-1.021,0,3.711,-1.021,1.191,r.ebony,22)
          R(0,3.056,-1.035,0,3.144,-1.035,1.242,r.gold,22)
          R(0,2.869,-1.039,0,3.077,-1.039,1.18,r.bronze,22)
          for(let j=-4;j<=4;j++){
             const t=j*.316
             B(sin(t)*1.194,3.431,-1.021-cos(t)*1.194,.029,.537,.033,r.bronze,-t)
          }
          G(0,3.434,-2.226,PI,()=>tile(0,0,0,.858,.216))
          B(0,.039,-1.866,2.267,.074,.488,r.bronze)
          B(0,.078,-1.87,1.93,.018,.442,r.ebony)
       }else{
          B(0,Y+h*.5,-.989,13.727,h,.233,r.butter)
       }
       for(let s of S){
          const width=up?6.372:5.353
          if(!up){
             G(s*3.831,.004,-1.431,PI,()=>{
                B(0,2.711,0,width,5.493,.229,panel)
                B(0,2.487,.127,width-.516,3.964,.093,r.bronze)
                B(0,2.467,.188,width-.754,3.697,.058,r.silk)
                B(0,2.362,.239,width-.879,3.523,.073,r.glow)
                for(let j=-6;j<=6;j++)B(j*.333,2.349,.294,.033,3.497,.074,r.butter)
                for(let t of S)B(t*2.095,2.213,.367,.449,4.327,.283,r.ivory)
                B(0,4.709,.262,width-.173,.346,.446,r.oak)
             })
          }
          B(s*6.786,Y+h*.5,-5.636,.195,h,9.813,panel)
          B(s<0?-6.498:3.174,Y+h*.5,-12.447,.193,h,4.47,up?r.ivory:r.butter)
          for(let v of [.173,1.036,h-.368]){
             const m=v===.173?r.bronze:timber
             B(s*6.573,Y+v,-5.719,.127,.107,9.227,m)
             B(s<0?-6.338:3.046,Y+v,-12.439,.143,.119,4.021,up?r.silk:r.ivory)
          }
          const end=s>0?2.128:-4.93,start=s>0?6.458:-6.447
          B((end+start)*.5,Y+h*.5,-10.453,abs(end-start),h,.247,timber)
          B(end,Y+2.299,-10.459,.263,4.607,.429,panel)
          for(let a of S){
             B(end+a*.148,Y+2.169,-10.454,.04,4.321,.473,r.gold)
             B(end,Y+4.218,-10.453+a*.158,.444,.318,.207,r.bronze)
          }
          if(s>0)G(4.136,Y,-10.328,0,()=>niche(1,s,up))
       }
       B(-1.4,Y+(h+4.241)*.5,-10.459,7.353,h-4.241,.314,timber)
       B(-1.424,Y+4.191,-10.459,7.318,.214,.451,panel)
       B(-1.432,Y+4.299,-10.46,7.284,.062,.541,r.gold)
    }
    function niche(i,s,up){
       const r=cache.room
       const wood=up?r.silk:r.oak,frame=up?r.butter:r.ebony
       const h=up?3.811:4.177
       B(0,h*.5,.083,2.559,h,.174,wood)
       B(0,2.253,.201,2.112,2.643,.094,frame)
       if(up)P(0,2.251,.255,1.994,2.542,cache.grove)
       else B(0,2.253,.229,1.911,2.517,.057,r.silk)
       const v=i%2===0?1.773:2.057
       B(0,v,.266,1.294,1.416,.106,r.bronze)
       B(0,v,.328,1.204,1.304,.051,r.glow)
       B(0,v-.627,.414,1.257,.089,.293,r.gold)
       B(0,v-.554,.441,.834,.077,.287,r.butter)
       necklace(0,v-.52,.444,i+s+4)
       B(0,v,.577,1.206,1.29,.028,r.glass)
       for(let a of S){
          B(a*1.188,h*.489,.146,.127,h-.077,.167,frame)
          B(a*1.122,h*.489,.224,.028,h-.066,.036,r.gold)
          B(a*1.186,2.431,.316,.07,.591,.169,r.gold)
          E(a*1.184,2.669,.431,.086,.169,.094,r.lamp)
       }
       B(0,h,.126,2.572,.121,.365,frame)
       B(0,.25,.141,2.533,.214,.325,frame)
    }
    function motifs(){
       if(cache.grove&&cache.runner)return
       const random=k.rng(652193)
       function picture(runner){
          const map=k.tex(384,runner?768:512,(g,w,h)=>{
             const bg=g.createLinearGradient(0,0,w,h)
             if(runner){
                bg.addColorStop(0,'#254034');bg.addColorStop(.4,'#586144');bg.addColorStop(1,'#313e33')
             }else{
                bg.addColorStop(0,'#ece9d8');bg.addColorStop(.48,'#efe2cc');bg.addColorStop(1,'#c3c1a1')
             }
             g.fillStyle=bg;g.fillRect(0,0,w,h)
             function leaf(x,y,a,size,c){
                g.save();g.translate(x,y);g.rotate(a);g.scale(size,size)
                g.fillStyle=c;g.beginPath();g.moveTo(0,0)
                g.bezierCurveTo(-.641,-.36,-.314,-.821,0,-1)
                g.bezierCurveTo(.113,-.789,.664,-.357,0,0)
                g.fill();g.strokeStyle='#b2a571';g.lineWidth=.017
                g.beginPath();g.moveTo(0,0);g.lineTo(0,-.933);g.stroke()
                g.restore()
             }
             const greens=runner?['#748057','#9e9467','#a3af86','#365441','#213d38']:
                ['#314f38','#40553c','#81915f','#2b4742','#5e7653']
             for(let i=0;i<(runner?9:52);i++){
                const x=runner?(i%2===0?58:w-72)+44*random():w*random(),y=runner?h*(i+.25)/8:h*(1.191-random()*1.272)
                const lean=1.214*random()-.623
                g.strokeStyle='#94886a';g.lineWidth=runner?3.21:1.843
                g.beginPath();g.moveTo(x,y)
                g.quadraticCurveTo(x-31,y-78,x+78*lean,y-149);g.stroke()
                for(let j=0;j<10;j++){
                   const s=j%2===0?1:-1,t=j/10
                   leaf(x-45*(1-t)*t+76*lean*t*t,y-149*t,lean+.646*s+.267*random(),
                      (runner?33:43)+38*random(),greens[(5*random())|0])
                }
                g.fillStyle='#c29a4c';g.beginPath();g.arc(x,y,6.712,0,2*PI);g.fill()
             }
             if(runner){
                for(let s of S){
                   const x=s<0?0:w
                   g.fillStyle='#cbb889';g.fillRect(x,0,-s*9,h)
                   g.fillStyle='#1c2f2e';g.fillRect(x-s*11,0,-s*14,h)
                   g.fillStyle='#ded6b0';g.fillRect(x-s*28,0,-s*7,h)
                }
                // A spotted cat stepping through the woven branches.
                for(let j=0;j<2;j++){
                   g.save();g.translate(j?239:142,j?554:196);g.rotate(.34+j*PI)
                   g.lineJoin='round';g.lineCap='round'
                   const path=new Path2D('M-35 -69 Q-48 -82 -29 -93 L-31 -106 L-15 -96 Q-1 -104 5 -90 L17 -97 L14 -77 Q31 -61 18 -32 Q19 -11 35 5 Q55 49 28 76 Q14 96 -18 64 Q-31 51 -22 3 Q-16 -24 -35 -69')
                   g.strokeStyle='#211e14';g.lineWidth=11;g.stroke(path)
                   g.strokeStyle='#d9a35a';g.fillStyle='#cd9445';g.lineWidth=4;g.fill(path);g.stroke(path)
                   for(let path of [
                      'M18 69 Q-51 129 6 158 Q73 201 81 119',
                      'M-9 12 Q-55 22 -59 -29',
                      'M28 51 Q57 85 44 119',
                      'M9 -43 Q52 -68 23 -103',
                      'M-20 -56 Q-55 -38 -56 -100'
                   ]){
                      let p=new Path2D(path)
                      g.strokeStyle='#d9a65d';g.lineWidth=11;g.stroke(p)
                      g.strokeStyle='#443523';g.lineWidth=9;g.setLineDash([4,8]);g.stroke(p);g.setLineDash([])
                   }
                   g.strokeStyle='#231b16';g.lineWidth=3.671
                   for(let v=-84;v<=69;v+=13)for(let i=-1;i<=1;i++){
                      g.beginPath();g.arc(i*15+v*.178+4*random(),v+2*random(),4.633,.037,5.236);g.stroke()
                   }
                   g.restore()
                }
             }else{
                g.fillStyle='#c5a661'
                for(let j=0;j<12;j++)g.fillRect(j*36-2,0,1.054,h)
                for(let j=0;j<14;j++)g.fillRect(0,j*h/13,w,1.098)
             }
             g.globalAlpha=.157
             for(let j=0;j<h;j+=2){
                g.fillStyle=j%4?'#382513':'#fffbe1';g.fillRect(0,j,w,1)
             }
          })
          if(runner)map.wrapT=T.RepeatWrapping
          const m=seal(new T.MeshBasicMaterial({map,side:T.DoubleSide}))
          m.userData.cartierRoom=true
          return m
       }
       cache.grove=picture(false);cache.runner=picture(true)
    }
    function stairVertex(f,r,y){
       let x=r,d=cmFirst+f*cmRun
       if(f>21){
          x=-r;d=cmFirst+(36-f)*cmRun
       }else if(f>15){
          const t=PI*(f-15)/6
          x=r*cos(t);d=cmBend+r*sin(t)
       }
       return [cmStair+x,y,-d]
    }
    function stairRunner(p,i,u,v){
       k.add(lvPanel(T,p.flat(),[0,1,2,2,3,0],
          [0,(i+u)/9,1,(i+u)/9,1,(i+v)/9,0,(i+v)/9]),cache.runner)
    }
    function stair(i){
       const y=(i+1)*cmRise,dy=y-cmRise,a=cmR1,c=cmR2
       const r=cache.room
       const p=(f,u,h)=>stairVertex(i+f,u,h)
       const curved=i>=15&&i<21,m=curved?4:1
       patch([p(0,a,dy-.039),p(0,c,dy-.039),p(0,c,y),p(0,a,y)],r.oak)
       stairRunner([p(-.018,a+.356,dy),p(-.018,c-.356,dy),p(-.018,c-.356,y+.016),p(-.018,a+.356,y+.016)],i,0,.33)
       R(...p(0,a,y-.007),...p(0,c,y-.007),.011,r.gold,5)
       for(let j=0;j<m;j++){
          const t=j/m,u=(j+1)/m
          patch([p(t,a,y),p(t,c,y),p(u,c,y),p(u,a,y)],r.oak)
          stairRunner([p(t,a+.356,y+.016),p(t,c-.356,y+.016),p(u,c-.356,y+.016),p(u,a+.356,y+.016)],i,.33+t*.67,.33+u*.67)
          for(let radius of [a,c]){
             const low=radius===a?dy-.378:0
             patch([p(t,radius,low),p(u,radius,low),p(u,radius,y),p(t,radius,y)],r.ivory)
          }
          for(let level of [.124,.337,1.047]){
             const rad=level>1?.037:.018,mat=level>1?r.bronze:r.dark
             R(...p(t,a+.046,y+level+t*cmRise),...p(u,a+.046,y+level+u*cmRise),rad,mat,6)
          }
          R(...p(t,c-.094,y+.974+t*cmRise),...p(u,c-.094,y+.974+u*cmRise),.045,r.bronze,6)
          R(...p(t,a,y+.077+t*cmRise),...p(u,a,y+.077+u*cmRise),.062,r.butter,8)
       }
       R(...p(.069,a+.048,y-.062),...p(.069,a+.048,y+1.059),.021,r.dark,6)
       R(...p(.298,c-.083,y+.978),...p(.298,c+.035,y+.871),.023,r.bronze,5)
       const oval=curved?.197:.147
       for(let j=0;j<9;j++){
          const s=PI*2*j/9,t=PI*2*(j+1)/9
          const point=t=>{
             const a=.527+.463*sin(t)
             return p(a,cmR1+.046,y+.658+a*cmRise+.294*cos(t))
          }
          R(...point(s),...point(t),.012,r.dark,4)
       }
       const lo=p(.097,a+.046,y+.423),hi=p(.854,a+.046,y+.477+oval)
       R(...lo,...hi,.014,r.dark,5)
    }
    function stairs(){
       const r=cache.room
       B(-1.606,5.388,-23.301,9.973,11.812,.358,r.ivory)
       B(-1.483,-.192,-18.914,9.63,.327,9.652,r.stone)
       for(let [x,dir] of [[-5.285,1],[2.326,-1]]){
          B(x,5.386,-19.211,.28,11.714,8.813,r.ivory)
          for(let j=0;j<5;j++){
             const v=(dir===1?6.894:1.216)+j*(dir===1?-.507:.511),z=-14.891-j*1.002
             G(x+.147*dir,v,z,dir*H,()=>{
                B(0,2.116,.009,.923,3.965,.047,r.silk)
                B(0,2.118,.044,.811,3.834,.051,r.mirror)
                B(0,2.114,.073,.748,3.756,.019,r.glass)
                for(let s of S)B(s*.443,2.131,.066,.042,4.031,.109,r.butter)
                if(j%2===0){
                   B(0,2.348,.127,.136,.372,.119,r.gold)
                   E(0,2.383,.218,.098,.207,.081,r.glow)
                }
             })
          }
       }
       for(let j=-3;j<=3;j++){
          let x=cmStair+j*1.125
          B(x,7.051,-23.068,1.131,6.591,.149,r.silk)
          B(x,6.951,-22.951,.992,6.311,.137,r.glow)
          for(let y of [4.441,6.169,7.897,9.625])B(x,y,-22.848,1.124,.096,.077,r.butter)
       }
       // A closed pair of doors under the arch sits beside the open first flight.
       B(-3.505,2.794,-14.683,5.733,6.22,.526,r.ivory)
       B(-3.491,1.904,-14.344,2.981,3.813,.181,r.ebony)
       B(-3.494,2.068,-14.237,2.794,3.289,.061,r.glow)
       B(-3.486,1.848,-14.174,.119,3.712,.079,r.dark)
       B(-3.487,1.841,-14.164,2.816,.083,.062,r.dark)
       B(-3.481,3.207,-14.171,2.836,.059,.069,r.bronze)
       for(let s of S){
          const x=-3.496+s*1.545
          B(x,1.843,-14.296,.134,3.789,.226,r.butter)
          B(x,3.689,-14.233,.348,.176,.407,r.silk)
          B(-3.489+s*.225,1.191,-14.069,.051,.512,.102,r.gold)
       }
       for(let j=0;j<16;j++){
          const t=PI*j/16,u=PI*(j+1)/16
          for(let v of [1.594,1.751]){
             R(-3.491+v*cos(t),3.762+v*sin(t)*.701,-14.341,-3.491+v*cos(u),3.762+v*sin(u)*.701,-14.341,.067,r.silk,7)
          }
       }
       B(-3.49,5.844,-14.594,5.831,.648,.911,r.butter)
       for(let x of [-5.488,-1.311]){
          B(x,2.464,-14.379,.922,4.984,.227,r.silk)
          B(x,2.517,-14.218,.798,4.777,.161,r.butter)
          B(x,2.354,-14.113,.136,.611,.131,r.bronze)
          E(x,2.561,-13.976,.123,.263,.142,r.glow)
          for(let y of [.216,4.917])B(x,y,-14.186,1.082,.192,.279,r.ivory)
       }
       B(-5.839,8.636,-14.431,1.381,5.293,.387,r.ivory)
       B(2.61,5.472,-14.467,.924,11.265,.412,r.ivory)
       B(-.67,8.668,-14.473,1.942,5.291,.434,r.tonal)
       P(-.655,8.664,-14.244,1.642,3.657,cache.grove)
       for(let i=0;i<=10;i++){
          const x=-2.376+i*.444
          B(x,cmUpper+.532,-14.092,.043,1.076,.041,r.dark)
          if(i!==10)ring(x+.222,cmUpper+.553,-14.098,.186,.012,r.dark,9)
       }
       for(let y of [.197,.928,1.087])B(-.157,cmUpper+y,-14.098,4.541,.067,.064,y>1?r.bronze:r.dark)
       for(let i of [0,36]){
          for(let radius of [cmR1+.038,cmR2-.052]){
             const X=cmStair+(i?-1:1)*radius
             const y=(i?cmUpper:cmRise)
             R(X,y,-cmFirst,X,y+1.049,-cmFirst,.069,r.dark,8)
             E(X,y+1.101,-cmFirst,.094,.106,.094,r.gold)
          }
       }
    }
    // Five identical velvet chairs share one curved profile per build.
    // Only the transform and fabric change between the seats.
    let chair
    function seatProfile(){
       const vertices=[],idx=[]
       const around=25,n=14
       const f=a=>Math.sign(a)*abs(a)**.541
       for(let i=0;i<=around;i++){
          const l=i/around*2-1,t=l*1.856
          const low=.059,high=.961-.224*l*l
          for(let j=0;j<n;j++){
             const q=2*PI*j/n,rad=.446+.108*f(cos(q)),y=low+(high-low)*(.5+.5*f(sin(q)))
             vertices.push(rad*sin(t),y,-rad*cos(t))
             if(i){
                const a=i*n+j,b=i*n+(j+1)%n
                idx.push(a-n,b-n,b,b,a,a-n)
             }
          }
       }
       for(let i of [0,around]){
          for(let j=1;j<n-1;j++)idx.push(i*n,i*n+j+(i?0:1),i*n+j+(i?1:0))
       }
       const back=lvPanel(T,vertices,idx)
       const base=new T.LatheGeometry([[.001,.07],[.471,.07],[.533,.11],[.541,.356],
          [.511,.412],[.001,.414]].map(([x,y])=>new T.Vector2(x,y)),26)
       const pad=new T.LatheGeometry([[.001,.391],[.414,.391],[.457,.414],[.484,.449],[.483,.493],
          [.455,.533],[.369,.552],[.001,.563]].map(([x,y])=>new T.Vector2(x,y)),26)
       return {base,back,pad}
    }
    function velvet(cushion){
       const r=cache.room,{base,back,pad}=chair??=seatProfile()
       k.add(back,cushion)
       k.add(base,cushion)
       k.add(pad,cushion,M.makeTranslation(0,0,.097))
       R(0,.039,0,0,.104,0,.479,r.dark,20)
       R(0,.061,0,0,.074,0,.489,r.bronze,20)
    }
    function lounge(){
       const r=cache.room
       G(0,cmUpper,-5.767,0,()=>{
          R(0,.442,0,0,.539,0,.815,r.ivory,24)
          R(0,.396,0,0,.451,0,.834,r.gold,24)
          R(0,.049,0,0,.088,0,.594,r.bronze,20)
          for(let j=0;j<8;j++){
             const x=.562*cos(j*PI*.25),z=.562*sin(j*PI*.25)
             R(x,.06,z,x,.43,z,.028,r.gold,6)
          }
          R(0,.539,0,0,.851,0,.164,r.green,12)
          R(0,.806,0,0,.911,0,.127,r.gold,10)
          for(let j=0;j<11;j++){
             const a=j*2.41,x=.253*cos(a),z=.264*sin(a),y=.981+.182*cos(j*3.233)+j*.021
             R(0,.81,0,x,y,z,.012,r.green,5)
             E(x,y,z,.101,.088,.107,j%2?r.butter:r.silk)
             E(.813*x,y-.076,.839*z,.117,.047,.095,r.green)
          }
          for(let i=0;i<5;i++){
             const a=(i<3?-.671+i*.692:PI-.361+(i-3)*.706)
             G(1.943*cos(a),0,1.977*sin(a),-a-H,()=>{
                const cushion=i<3?r.green:r.silk
                velvet(cushion)
             })
          }
       })
       for(let s of S){
          for(let j=0;j<3;j++){
             const x=s*(1.997+j*1.739)
             B(x,cmUpper+2.266,-1.181,1.534,3.729,.084,r.ivory)
             P(x,cmUpper+2.267,-1.238,1.402,3.618,cache.grove,PI)
             B(x,cmUpper+2.271,-1.261,.098,3.67,.106,r.butter)
             for(let y of [1.34,3.164])B(x,cmUpper+y,-1.272,1.508,.082,.109,r.butter)
          }
       }
       G(0,cmUpper,-1.105,PI,()=>niche(2,1,true))
       G(2.875,cmUpper,-12.356,-H,()=>{
          B(0,2.08,.023,1.976,4.181,.109,r.oak)
          B(0,2.262,.078,1.683,3.353,.024,r.green)
          R(0,3.617,.081,0,3.617,.117,.842,r.green,16)
          B(0,1.081,.149,.694,2.003,.149,r.gold)
          B(0,1.381,.224,.507,1.656,.089,r.ebony)
          B(0,1.889,.284,.393,.541,.058,r.glow)
       })
    }
    roofShell()
    if(far)return
    if(!cache.quartz)quartz(k,cache)
    k.phases(materials,frontGround,function avenueFacade(){upper(true)},function terrace(){balcony(true)},
       function pedestals(){attic(true)},fifthRoof)
    G(-cmW,0,-cmLength*.5,-H,()=>{
       k.phases(sideGround,function pavilion(){upper(false)},function balustrade(){balcony(false)},function cornice(){attic(false)})
    })
    G(-cmW,0,-34.9865,-H,()=>k.phases(holbrook))
    if(!near)return
    k.phases(flags,clock,function style(){cache.room??=cartierMaterials(k,b,cache.quartz)},motifs)
    for(let up of [false,true]){
       k.phases(function room(){hall(up)},function light(){ceiling(up)})
       for(let s of S)for(let j=0;j<3;j++){
          k.phases(function display(){
             G(s*6.672,up?cmUpper:0,-3.418-j*2.722,-s*H,()=>niche(j,s,up))
          })
       }
    }
    for(let i=0;i<cmCases.length;i++)k.phases(function jewels(){counter(i)})
    k.phases(stairs)
    for(let i=0;i<36;i+=6)k.phases(function treads(){for(let j=i;j<i+6;j++)stair(j)})
    k.phases(lounge)
 }
 // The Gucci glass box and the tall, inset atrium share a datum with
 // the return on East 56th. Only the public exterior is modeled here.
 const ttX=16.653,ttClock=-124.862,ttDoors=-129.786
 const ttCurb=10.977,ttPots=[-151.857,-149.426,-146.998,-144.573,-142.145,-139.717]
 function towerFoot(x,z){
    if(x<ttCurb-.832||x>ttCurb+.832)return false
    if(abs(z-ttClock)<.631&&abs(x-ttCurb)<.591)return true
    return ttPots.some(t=>abs(t-z)<.589&&abs(x-ttCurb)<.588)
 }
 function towerType(k,m){
    const {T}=k
    if(m.towerPrint)return
    const map=k.tex(768,512,c=>{
       k.phases(function brassDial(){
          c.save();c.translate(128,128)
          c.fillStyle='#11141b';c.beginPath();c.arc(0,0,126,0,PI*2);c.fill()
          const rim=c.createLinearGradient(-106,-99,93,92)
          for(let [t,u] of [[0,'#80502a'],[.25,'#fff194'],[.51,'#bd9655'],[.71,'#f3e7a2'],[1,'#87551b']])rim.addColorStop(t,u)
          c.fillStyle=rim;c.beginPath();c.arc(0,0,121,0,PI*2);c.fill()
          c.fillStyle='#efefdf';c.beginPath();c.arc(0,0,113,0,PI*2);c.fill()
          c.fillStyle='#28221a'
          for(let j=0;j<60;j++){
             const major=j%5===0
             c.fillRect(-1.04,-110,2.08,major?7:4);c.rotate(PI/30)
          }
          c.font='bold 33px Times New Roman';c.textBaseline='middle';c.textAlign='center'
          for(let s of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
             c.fillText(s,0,-83,38);c.rotate(PI/6)
          }
          for(let [a,l] of [[-.943,56],[1.105,87]]){
             c.save();c.rotate(a);c.beginPath();c.moveTo(0,-l)
             c.lineTo(5,-l*.648);c.lineTo(2,-l*.341);c.lineTo(5,18);c.lineTo(-5,18)
             c.lineTo(-2,-l*.341);c.lineTo(-5,-l*.648);c.fill();c.restore()
          }
          c.beginPath();c.arc(0,0,7,0,PI*2);c.fill();c.restore()
       },function lettering(){
          c.textAlign='center';c.textBaseline='middle'
          const gilt=c.createLinearGradient(0,0,0,97)
          for(let [t,u] of [[0,'#795829'],[.356,'#ffee92'],[.538,'#ffd676'],[.64,'#d7a139'],[1,'#ffe298']])gilt.addColorStop(t,u)
          c.font='900 88px Georgia'
          c.fillStyle='#482d19';c.fillText('TRUMP TOWER',515,55,491)
          c.fillStyle=gilt;c.fillText('TRUMP TOWER',512,51,491)
          c.fillStyle='#e9bc73';c.font='76px Times New Roman'
          c.fillText('G U C C I',512,151,476)
          c.fillStyle='#373125';c.font='bold 42px Georgia'
          c.fillText('TRUMP TOWER',128,287,246)
          c.fillStyle='#ffebbd';c.font='bold 36px Georgia'
          c.fillText('TRUMP TOWER',128,345,241)
       },function lobbyFlag(){
          c.fillStyle='#e6dacd';c.fillRect(259,208,185,301)
          c.fillStyle='#852634'
          for(let i=0;i<13;i+=2)c.fillRect(259+i*185/13,208,185/13,301)
          c.fillStyle='#142c49';c.fillRect(259,208,99.61,131)
          c.fillStyle='#e3e3dc'
          for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
             c.beginPath();c.arc(265+10.842*j,220+21.479*i+(j%2)*10.734,2.869,0,PI*2);c.fill()
          }
       },function paillettes(){
          c.fillStyle='#37211a';c.fillRect(451,207,315,302)
          const bands=['#d4b788','#ebcfa3','#f0dcc1','#dab987','#b37757','#307066','#bc4b38','#6e2936']
          for(let j=0;j<14;j++)for(let i=0;i<27;i++){
             const x=457.1+11.51*i,y=218.335+20.36*j
             const choice=(i*9+j*7+Math.round(10*cos(i*.81-j*.72)))%8
             c.fillStyle=bands[choice];c.beginPath();c.ellipse(x,y,5.396,9.687,0,0,PI*2);c.fill()
             c.fillStyle='rgba(255,245,218,.57)'
             c.beginPath();c.ellipse(x-1,y-1,4.01,7.68,0,3.27,5.156);c.fill()
          }
       })
    },true)
    k.phases(function metallic(){
       map.needsUpdate=true
       m.towerPrint=new T.MeshBasicMaterial({map,alphaTest:.36,color:new T.Color(1.28,1.197,1.116),side:T.DoubleSide})
       m.towerPrint.userData.noShadow=true
       m.brushed=new T.MeshStandardMaterial({color:0xc79d5c,metalness:.674,roughness:.251})
       m.tinted=curtain(k,1)
       m.screen725=curtain(k,4)
    })
 }
 function avenueTower(k,b,lod,m,ground,interior,garment){
    const {T,plane:P,box:B,rod:R,group:G}=k,near=lod===0
    const c=new T.PlaneGeometry(),M=new T.Matrix4(),unit=new T.Vector3()
    const black=0x191b1e,lacquer=0x292a2b,pale=0xc8b69d,bronze=0x765839,steel=0x77776f
    const gold=0xdbb26d,lime=0xddd3bf,ebony=0x121721,frame=0x3d3f42
    const cards=[[1,1,254,254],[257,2,507,91],[257,100,507,96],[261,209,182,298],[454,208,311,292],
       [2,257,252,55],[2,320,252,47]]
    function image(i,x,y,z,w,h,yaw=0){
       const [a,d,l,v]=cards[i]
       for(let j=0;j<4;j++)c.attributes.uv.setXY(j,(a+(j%2?l:0))/768,1-(d+(j<2?0:v))/512)
       M.makeRotationY(yaw);M.scale(unit.set(w,h,1));M.setPosition(x,y,z);k.add(c,m.towerPrint,M)
    }
    function base(x,w,y,top,front=.071){
       B(x,(y+top)/2,front-.233,w,top-y,.466,frame)
       B(x,y+.141,front+.116,w-.028,.281,.354,black)
       if(!near)return
       for(let i=1;i<5;i++)P(x,y+.041*i,front+.304,w-.198,.019,lacquer)
    }
    function frame725(a,x,lo,hi,n,z,mat){
       const w=x-a,h=hi-lo,y=(hi+lo)/2
       for(let i=0;i<n;i++){
          const t=a+(i+.5)*w/n
          P(t,y,z,w/n-.019,h,mat)
          if(near)B(t-w/n*.5,y,z+.046,.086,h,.13,frame)
          if(near)P(t-w/n*.5+.029,y,z+.121,.021,h,steel)
       }
       B((a+x)/2,hi-.036,z+.03,w,.066,.132,frame)
    }
    function cloth(z1,z2){
       const w=z2-z1,x=(z1+z2)/2,t=ground(ttX,x)
       base(x,w,t-.481,15.654)
       frame725(z1,z2,6.12,10.894,7,.156,m.screen725)
       frame725(z1,z2,10.932,15.628,7,.154,m.screen725)
       B(x,t+.163,.148,w,.282,.387,black)
       B(x,5.116,.179,w,2.167,.203,0x526362)
       P(x,5.127,.312,w-.05,2.146,m.shop)
       B(x,4.042,.231,w,.126,.452,black)
       const door=z1+5.756
       const lo=z1+.241,u=door-1.288,v=door+1.328,hi=z2-.14
       for(let [a,d,j] of [[lo,u,0],[v,hi,1]]){
          const q=(a+d)*.5,L=d-a,y=ground(ttX,q)
          B(q,(y+4)*.5,.175,L,4.019-y,.123,0x4a3424)
          if(near){
             const shop={x:q,w:L-.127,h:3.887-y,j:1,seed:72535+j,entrySide:0}
             interior(q,y+.192,3.946,.266,L-.088,shop)
             if(j)image(4,q+.589,2.172,.307,L-1.718,3.241)
             const n=j?3:1
             for(let i=0;i<n;i++){
                const X=q+(i-(n-1)/2)*2.068
                B(X,y+.213,.552,1.376,.234,.456,0x211f1d)
                G(X,y-.071,.462,.092*(i-.52),()=>garment(0,.104,[0x525e58,0x6c3a2f,0xbf865a,0xeee3c9][j?i:3]))
                if(j){
                   B(X+.477,y+.621,.577,.383,.766,.27,0x382e23)
                   B(X+.477,y+1.144,.568,.292,.266,.119,0x7c4c30)
                }
             }
             for(let i=0;i<(j?3:1);i++)B(a+(i+1)*L/(j?4:2),2.015,.796,.033,3.846,.028,steel)
             B(q,3.959,.532,L-.134,.038,.416,m.glow)
             P(q,(4.044+y)/2,.839,L-.027,3.817-y,m.shop)
          }
          for(let s of S)B(q+L*s/2,2.002,.456,.092,4.085,.842,black)
       }
       B(door,(t+6.146)*.5,.19,2.585,6.146-t,.256,0x343635)
       if(near){
          interior(door,t+.033,3.821,.351,2.399,{x:door,w:2.393,h:3.601,j:3,seed:723,entrySide:0})
          P(door,(t+3.822)*.5,.698,2.51,3.812-t,m.shop)
          for(let s of S){
             B(door+s*1.228,(t+5.94)/2,.437,.134,5.94-t,.739,bronze)
             B(door+s*.623,1.731,.735,.041,3.435,.049,bronze)
             B(door+s*.101,1.503,.766,.041,1.526,.053,m.brushed)
          }
          B(door,1.885,.741,.046,3.773,.05,bronze)
          B(door,3.854,.537,2.588,.087,.449,bronze)
          image(2,door,4.454,.741,2.667,.471)
       }
       image(2,x+4.49,5.031,.37,6.444,1.039)
       B(door,5.938,.464,2.674,.111,.792,bronze)
       for(let s of S)B(x+s*w*.5,7.569,.316,.173,16.176,.462,black)
    }
    function brassEntrance(){
       const x=ttDoors,w=12.152,h=15.686,y=ground(ttX,x)
       B(x,(h-1.274)/2,-2.127,w,h+1.274,.249,black)
       B(x,y-.142,-.852,w,.263,2.339,0x5b5a56)
       B(x,14.864,-.842,w,1.622,2.527,ebony)
       B(x,14.857,.446,w+.232,1.652,.154,lacquer)
       image(1,x,14.852,.544,w-.423,1.743)
       for(let s of S){
          const a=x+s*w*.5
          B(a,6.902,-.778,.503,14.709,2.467,black)
          P(a-s*.269,8.556,-.787,2.305,10.11,m.tinted,-s*H)
          B(a,7.406,.422,.31,16.472,.249,frame)
          B(a-s*.151,7.462,.565,.035,16.384,.041,steel)
       }
       for(let [a,d] of [[-138.016,-135.768],[-123.789,-118.313]]){
          base((a+d)/2,d-a,-1.36,h)
          for(let [lo,hi] of [[y-.28,6.027],[6.052,10.786],[10.81,h]])frame725(a,d,lo,hi,d-a>3?2:1,.342,m.screen725)
       }
       B(x,8.743,-1.921,w-.514,10.286,.144,0x282929)
       for(let j=0;j<7;j++){
          const X=x+(j-3)*1.664
          P(X,8.81,-1.815,1.607,10.382,m.tinted)
          if(near){
             B(X,13.916,-.666,.201,.051,.21,m.glow)
             B(X,12.97,-1.667,1.282,.071,.124,m.glow)
          }
       }
       if(near)image(3,x,8.906,-1.529,5.281,8.473)
       P(x,8.899,-.213,w-.382,10.105,m.shop)
       for(let j=-3;j<=3;j++){
          B(x+j*1.681,8.913,-.186,.067,10.145,.126,black)
          if(near)P(x+j*1.681+.031,8.913,-.107,.017,10.145,steel)
       }
       for(let y of [4.142,7.093,10.843,13.27])B(x,y,-.225,w-.444,.071,.122,black)
       // Glazed door banks beneath a brass, spot-lit outer canopy.
       for(let i=-2;i<=2;i++){
          const u=x+i*2.231
          if(near){
             interior(u,y+.018,3.124,-1.994,2.195,{x:u,w:2.116,h:3.029,j:3,seed:73714+i,entrySide:0})
             P(u,(3.146+y)*.5,-.047,2.208,3.149-y,m.shop)
             for(let s of S){
                B(u+s*.531,1.533,.068,.057,3.151,.089,bronze)
                R(u+s*.129,y+1.088,.212,u+s*.129,y+1.661,.212,.022,m.brushed,6)
                B(u+s*.123,y+1.127,.144,.052,.066,.153,gold)
                B(u+s*.123,y+1.628,.144,.052,.066,.153,gold)
             }
          }
          B(u,1.466,.023,.065,3.486,.185,m.brushed)
          B(u+1.113,1.471,-.044,.138,3.497,.347,bronze)
          B(u,2.635,.014,2.246,.097,.164,m.brushed)
          B(u,y+.05,.093,2.223,.112,.24,bronze)
       }
       B(x,3.306,.84,w-.533,.248,3.557,bronze)
       B(x,3.717,2.586,w-.383,.923,.201,m.brushed)
       B(x,3.244,2.661,w-.415,.062,.12,bronze)
       B(x,4.176,2.65,w-.373,.059,.151,gold)
       image(5,x,3.719,2.727,4.703,.612)
       if(!near)return
       for(let s of S){
          B(x+s*(w*.5-.226),3.726,.779,.106,.903,3.662,m.brushed)
          for(let i=0;i<7;i++){
             const a=(i+.5)*PI/7
             B(x+s*(4.188+.377*cos(a)),3.76-.419*sin(a),2.718,.089,.136,.084,0xe4c687,0,0,s*a)
          }
       }
       for(let i=-6;i<=6;i++){
          const X=x+i*.86
          B(X,3.16,.83,.036,.067,3.421,0x503d2b)
          for(let j=0;j<3;j++)B(X+.116,3.157,.336+j*.819,.121,.052,.157,m.glow)
       }
    }
    function clock(){
       const x=ttCurb,z=ttClock,groundY=ground(x,z)
       G(x,groundY,z,0,()=>{
          B(0,.116,0,.893,.407,.893,ebony)
          B(0,.397,0,.737,.199,.737,lacquer)
          B(0,.74,0,.598,.53,.598,ebony)
          for(let [lo,hi,r,col] of [[.988,1.042,.314,bronze],[1.034,1.166,.279,black],[1.13,3.356,.159,ebony],
             [1.183,1.243,.177,m.brushed],[3.061,3.101,.177,m.brushed],[3.161,3.378,.237,black],
             [3.322,3.422,.302,bronze],[3.482,3.515,.388,m.brushed],[5.041,5.177,.201,ebony],[5.167,5.227,.1,gold]]){
             R(0,lo,0,0,hi,0,r,col,12)
          }
          B(0,3.602,0,1.013,.207,1.013,ebony)
          B(0,4.237,0,1.089,1.119,1.089,black)
          B(0,4.963,0,.716,.247,.716,lacquer)
          R(0,5.173,0,0,5.422,0,.037,m.brushed,7)
          for(let i=0;i<4;i++)G(0,0,0,H*i,()=>{
             R(0,4.286,.519,0,4.286,.701,.692,black,22)
             R(0,4.286,.69,0,4.286,.731,.689,m.brushed,24)
             image(0,0,4.286,.751,1.351,1.351)
             if(!near)return
             B(0,5.016,.589,.997,.173,.292,ebony)
             B(0,5.109,.587,1.001,.023,.314,gold)
             image(6,0,5.017,.76,.929,.122)
             for(let s of S){
                R(.416*s,3.684,.513,s*.459,3.839,.561,.03,gold,5)
                B(.409*s,4.966,.436,.082,.154,.082,gold,0,0,.059)
                B(.197*s,.744,.309,.052,.379,.049,0x4f4238)
             }
             B(0,3.616,.519,.956,.024,.031,gold)
          })
       })
    }
    function terrace(){
       // Each row follows a real horizontal setback. The third row
       // does not sit directly over the first, even at its west end.
       const levels=[
          [25.8,[[18.061,-129.322],[21.192,-124.957],[24.771,-120.834],[18.021,-125.568],[18.219,-121.044],[21.485,-120.911]]],
          [31.4,[[18.499,-135.702],[21.537,-131.551],[25.141,-127.341],[28.808,-123.19],[32.265,-120.961]]],
          [37.6,[[18.281,-141.375],[21.683,-137.258],[25.605,-133.444],[29.334,-129.14],[33.068,-125.048],[37.451,-120.779]]]
       ]
       const planted=k.world?.motion?.t?.planted,trees=[],rng=k.rng(77016)
       for(let [y,row] of levels){
          const base=y+ground(ttX,-136.14)
          for(let [x,z] of row){
             const h=4.983+rng()*.946,r=1.411+rng()*.401
             B(x,base+.263,z,2.031,.541,2.04,frame)
             B(x,base+.557,z,2.081,.079,2.083,steel)
             B(x,base+.617,z,1.969,.046,1.937,0x473b2c)
             if(planted)trees.push([x,base+.536,z,h,r,.144,1,x*.691])
             else{
                R(x,base+.557,z,x,base+h*.782,z,.093,bronze,6)
                B(x,base+h*.661,z,1.817,2.638,1.777,0x4f693a,.673)
             }
          }
       }
       if(trees.length)planted(trees,{name:'Fifth • stepped garden',far:!near})
    }
    function curb(){
       const shrubs=near&&window.CityBotanical?.(k,{name:'Fifth • 725 forecourt',seed:49851,fine:false})
       const x=ttCurb
       for(let z of ttPots){
          const y=ground(x,z)
          B(x,y+.073,z,.748,.239,.716,buff)
          B(x,y+.439,z,.739,.678,.739,0xd4c8b2)
          B(x,y+.786,z,.914,.163,.914,lime)
          B(x,y+.877,z,.76,.034,.761,0x3d362a)
          R(x,y+.826,z,x,y+1.257,z,.069,0x57412b,6)
          if(shrubs)shrubs.add('laurel',x,y+.866,z,1.026,.994,0xe4e4b9,{yaw:z*.643,aspect:.979})
          else B(x,y+1.355,z,.756,.881,.751,0x4a5c2e,.531)
       }
       if(shrubs)shrubs.flush()
    }
    function street56(){
       // From the corner to the residential canopy the side entrance
       // is quieter, with bronze glass and fluted spandrels repeated.
       const end=69.109,start=16.658,center=49.468,w=end-start
       const depth=15.672,panels=15
       G(start,0,-118.409,.002,()=>{
          const y=ground(center,-118.5),cx=center-start
          base(w*.5,w,-1.324,depth)
          for(let [lo,hi] of [[5.238,10.429],[10.452,depth]])frame725(0,w,lo,hi,panels,.163,m.tinted)
          for(let j=0;j<panels;j++){
             const x=w*(j+.5)/panels,t=ground(start+x,-118.51),W=w/panels
             const solid=j>=11,front=abs(x-cx)<4
             B(x-W*.5,2.415,.246,.177,5.975,.478,frame)
             B(x,t+.169,.232,W-.076,.389,.317,lacquer)
             if(front)continue
             if(solid){
                B(x,2.347,.23,W-.19,5.691,.207,0x323138)
                if(near)for(let i=0;i<24;i++)P(x,t+i*.201,.37,W-.288,.03,0x464449)
                continue
             }
             P(x,2.614,.271,W-.169,5.308,m.tinted)
             if(near){
                if(j<3||j===6||j===7){
                   interior(x,t+.236,4.372,.322,W-.223,{x,w:W-.227,h:4.212,j:3,seed:7281+j,entrySide:0})
                   B(x,t+.383,.447,W-.556,.257,.352,bronze)
                   P(x,(t+4.64)/2,.68,W-.183,4.512-t,m.shop)
                }else{
                   B(x,2.811,.358,W-.241,4.651,.111,frame)
                   P(x,2.776,.428,W-.367,4.487,m.screen725)
                }
             }
             B(x,4.683,.371,W,.213,.287,frame)
          }
          B(cx,2.411,.329,7.909,5.921,.437,ebony)
          if(near)for(let s of [-1,0,1]){
             const x=cx+s*2.375
             interior(x,y+.037,3.555,.572,2.338,{x,w:2.347,h:3.184,j:8,seed:738+s,entrySide:0})
             P(x,(3.623+y)/2,.728,2.294,3.614-y,m.shop)
             B(x,1.471,.781,.057,3.636,.113,m.brushed)
             for(let d of S){
                B(x+d*1.132,1.479,.742,.11,3.829,.111,bronze)
                B(x+d*.129,y+1.361,.828,.038,1.176,.072,gold)
             }
          }
          B(cx,3.693,1.666,8.233,.483,3.504,black)
          B(cx,3.739,3.469,8.281,.481,.152,m.brushed)
          image(5,cx,3.764,3.573,3.054,.382)
          if(near)for(let j=-3;j<=3;j++)for(let q=0;q<4;q++)B(cx+j*1.113,3.456,.696+q*.756,.13,.073,.138,m.glow)
       })
    }
    k.phases(function materials725(){towerType(k,m)})
    G(ttX,0,0,-H,()=>{
       k.phases(function gucci(){cloth(-153.762,-137.963)},brassEntrance)
    })
    k.phases(street56,terrace,curb,clock,function close725(){c.dispose()})
 }

 // Fifth Avenue Presbyterian Church. BIN 1034827's easternmost slab
 // represents the base of the clock tower, not its 286 ft steeple.
 // The footprint is retained for collision. Only the exterior is open.
 function brownstone(k){
    const {T}=k,m=new T.MeshStandardMaterial({color:0x99796b,roughness:.918})
    m.name='Fifth • Belleville sandstone'
    m.customProgramCacheKey=()=> 'fifth55.ashlar.1'
    m.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 wall55,axis55;\n'+s.vertexShader.replace('#include <project_vertex>',`
          wall55=position;
          axis55=normal;
          #include <project_vertex>`)
       s.fragmentShader=`
          varying vec3 wall55,axis55;
          float ash55(vec2 p){
             vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
             a+=dot(a,a.yzx+33.33);
             return fract((a.x+a.y)*a.z);
          }
          float grit55(vec2 p){
             vec2 i=floor(p),d=fract(p);
             d=d*d*(3.-2.*d);
             return mix(mix(ash55(i),ash55(i+vec2(1.,0.)),d.x),
                mix(ash55(i+vec2(0.,1.)),ash55(i+1.),d.x),d.y);
          }
       `+s.fragmentShader.replace('#include <opaque_fragment>',`
          {
             vec2 uv=abs(axis55.y)>.69?wall55.xz:vec2(abs(axis55.z)>.62?wall55.x:wall55.z,wall55.y);
             uv+=vec2(450.,4899.);
             vec2 brick=uv/vec2(1.057,.453);
             brick.x+=ash55(vec2(floor(brick.y),1.471));
             vec2 block=floor(brick);
             float cut=ash55(block),slip=ash55(block+4.773);
             vec2 a=fwidth(brick)+.0001;
             vec2 d=abs(fract(brick+.5)-.5);
             vec2 edge=(1.-smoothstep(vec2(.002,.004),a*.783+vec2(.009,.016),d))*
               (1.-smoothstep(.023,.235,a));
             float moss=grit55(uv*vec2(.431,.244));
             float fleck=grit55(uv*vec2(9.662,14.872));
             float dust=(ash55(floor(uv*73.64))-.5)*(1.-smoothstep(.008,.037,a.x));
             float wear=grit55(uv*vec2(.618,.127));
             float texture55=.813+.107*cut+.067*slip+.138*moss+.114*fleck+.179*dust;
             float runoff=(1.-smoothstep(.012,.061,d.x))*(1.-smoothstep(.03,.18,a.x));
             texture55*=1.-.136*max(edge.x,edge.y)-.105*runoff*slip;
             float damp=smoothstep(.29,.74,wear)*(1.-smoothstep(.046,.511,a.x));
             vec3 stone=vec3(1.+.104*(cut-.5),1.+.143*(slip-.5),1.+.253*(slip-.5));
             stone*=1.-.16*damp+.122*fleck*fleck;
             outgoingLight*=stone*texture55;
          }
          #include <opaque_fragment>`)
    }
    return m
 }
 function presbyterianGlass(k){
    const {T}=k
    const map=k.tex(192,288,c=>{
       const rnd=k.rng(1857)
       // Smoke over lead, with restrained jewel colours in the small
       // panes. Two courses meet across a seam on the same 192 x 288 map.
       const sample=['#434953','#495865','#47565c','#363f48','#495462','#495054','#566470','#415260']
       const jewel=['#58434a','#84634a','#425858','#4c526b','#665751','#3b4e65']
       const pick=q=>q[Math.floor(q.length*rnd())]
       function stroke(p,w,ink){
          c.lineWidth=w;c.strokeStyle=ink;c.stroke(p)
       }
       function set(p,colour,width=2.1){
          c.fillStyle=colour;c.fill(p)
          stroke(p,width,'#17191d')
          c.save();c.translate(.32,.69);stroke(p,.69,'#d7dac397');c.restore()
       }
       c.fillStyle='#252931';c.fillRect(0,0,192,288)
       const lancet=new Path2D('M0 -39L26 0L0 39L-26 0Z')
       const leaf=new Path2D('M0 -4C-17 -10 -11 -22 0 -27C11 -22 17 -10 0 -4Z')
       const band=new Path2D('M0 -54L39 0L0 54L-39 0Z')
       const orb=new Path2D();orb.arc(0,0,5.9,0,2*PI)
       for(let j=0;j<3;j++)for(let i=0;i<2;i++){
          c.save();c.translate(i*96+48,j*96+48)
          c.fillStyle=pick(sample);c.fillRect(-46,-46,92,92)
          for(let x=-24;x<25;x+=24)for(let y=-24;y<25;y+=24){
             c.fillStyle=pick(sample);c.fillRect(x-11.5,y-11.5,22,22)
          }
          c.strokeStyle='#20272b';c.lineWidth=2.1
          c.strokeRect(-36,-46,72,92);c.strokeRect(-45,-45,90,90)
          set(band,pick(sample))
          set(lancet,pick(jewel))
          for(let t=0;t<4;t++){
             set(leaf,t%2?pick(sample):pick(jewel),1.8)
             c.rotate(PI*.5)
          }
          set(orb,'#9b7b4e')
          c.restore()
       }
       for(let j=0;j<923;j++){
          c.fillStyle=j%3?'#a1c8df21':'#1512203a'
          c.fillRect(rnd()*192,rnd()*288,.81+rnd()*3,.5+rnd())
       }
       for(let j=0;j<=3;j++){
          c.fillStyle='#111a21';c.fillRect(0,96*j-1.6,192,3.2)
          c.fillStyle='#757365';c.fillRect(0,96*j+1.3,192,.69)
       }
    },true)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(.86,.573)
    const m=new T.MeshStandardMaterial({map,roughness:.29,metalness:.084,emissive:0x18130d})
    m.name='Fifth • leaded glass';return m
 }
 function churchPrint(k,a){
    const {T}=k
    const map=k.tex(768,512,c=>{
       k.phases(function clock55(){
          c.fillStyle='#312720';c.beginPath();c.arc(128,128,125,0,PI*2);c.fill()
          c.fillStyle='#edd188';c.strokeStyle='#d2ad5e';c.lineWidth=3
          for(let r of [119,83,78]){c.beginPath();c.arc(128,128,r,0,PI*2);c.stroke()}
          c.save();c.translate(128,128)
          c.textAlign='center';c.textBaseline='middle';c.font='bold 25px Times New Roman'
          for(let v of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
             c.fillText(v,0,-99,36);c.rotate(PI/6)
          }
          for(let [angle,length] of [[-.938,64],[1.106,94]]){
             c.save();c.rotate(angle)
             c.fillRect(-2,-length,4,length+21)
             c.beginPath();c.moveTo(0,-length-6);c.lineTo(9,-length+19)
             c.lineTo(0,-length+12);c.lineTo(-9,-length+19);c.fill();c.restore()
          }
          c.beginPath();c.arc(0,0,7,0,PI*2);c.fill();c.restore()
       },function flags(){
          for(let j=0;j<13;j++){
             c.fillStyle=j%2?'#f0eeea':'#b61936';c.fillRect(259,j*188/13,320,188/13+.48)
          }
          c.fillStyle='#233865';c.fillRect(259,0,136,101.32)
          c.fillStyle='#f0f4ea'
          for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){
             c.beginPath();c.arc(270+j*22+(i%2?11:0),5.2+i*11.34,2.699,0,PI*2);c.fill()
          }
          c.fillRect(259,192,320,188);c.fillStyle='#24457a';c.fillRect(259,192,123,90)
          c.fillStyle='#ba2548';c.fillRect(315,199,9,69);c.fillRect(297,218,45,9)
       },function welcome(){
          c.save();c.textAlign='center';c.textBaseline='middle'
          // Glazed notice case, with separate paper slips behind bronze.
          c.fillStyle='#23313a';c.fillRect(2,259,171,251)
          c.fillStyle='#bf995f';c.fillRect(7,264,161,2);c.fillRect(7,505,161,2)
          c.fillStyle='#f8efd2';c.font='bold 19px Georgia';c.fillText('Fifth Avenue',87,289,153)
          c.font='16px Georgia';c.fillText('Presbyterian',87,310,151);c.fillText('Church',87,327,151)
          c.fillStyle='#c29652';c.fillRect(30,344,115,1.8)
          c.fillStyle='#f6edde';c.font='bold 14px Arial';c.fillText('SUNDAY WORSHIP',87,368,152)
          c.fillStyle='#bcd8df';c.font='italic 19px Georgia';c.fillText('All are welcome',87,395,151)
          c.fillStyle='#c8bda5';c.fillRect(15,420,144,54)
          c.fillStyle='#303736';c.font='bold 15px Georgia';c.fillText('Sanctuary tours',87,437,136)
          c.font='13px Arial';c.fillText('after worship',87,456,138)
          c.fillStyle='#a7cfde';c.font='bold 13px Arial';c.fillText('FAPC.ORG',87,490,126)
          // Two long cloth banners. Each fabric panel has its own heading,
          // narrow tape, contrasting fold and a brass-weighted foot.
          for(let j=0;j<2;j++){
             const x=585+61*j
             const bottom=j?'#173956':'#86311e',top=j?'#267494':'#cd6527'
             const wash=c.createLinearGradient(x,0,x+31,410)
             wash.addColorStop(0,top);wash.addColorStop(1,bottom)
             c.fillStyle=wash;c.fillRect(x,0,57,410)
             c.fillStyle='#f3f1de37';c.fillRect(x+4,0,1,410)
             c.fillStyle='#1c15142a';c.fillRect(x+51,0,3,410)
             c.save();c.translate(x+28.5,37)
             c.strokeStyle='#f9f0cc';c.lineWidth=1.9
             for(let t=0;t<8;t++){
                c.rotate(PI/4);c.beginPath();c.moveTo(0,4);c.lineTo(0,17)
                c.stroke()
             }
             c.restore()
             c.fillStyle='#faf2e1';c.font='bold 30px Georgia'
             for(let i=0;i<7;i++)c.fillText('WELCOME'[i],x+28.5,90+i*37.4,38)
             c.font='bold 11px Arial';c.fillText('FIFTH',x+28.5,366,48)
             c.fillText('AVENUE',x+28.5,381,47)
          }
          c.fillStyle='#efe1bc';c.font='bold 34px Georgia'
          c.fillText('CHURCH HOUSE',419,418,299);c.fillText('7 WEST 55TH STREET',419,481,299)
          c.fillStyle='#142830';c.fillRect(584,415,182,95)
          c.fillStyle='#eee4c9';c.fillRect(588,420,174,85)
          c.fillStyle='#233e50';c.font='bold 24px Georgia';c.fillText('Welcome',675,437,161)
          c.font='bold 14px Arial';c.fillText('FIFTH AVENUE',675,463,165)
          c.font='15px Arial';c.fillText('Presbyterian Church',675,483,159)
          c.restore()
       },function churchJoinery(){
          // Short carved panels and an oak stile occupy the two offcuts
          // of the clock sheet. They use the existing lit flag material.
          const r=k.rng(7558)
          c.save()
          c.fillStyle='#63361f';c.fillRect(706,0,59,410)
          for(let i=0;i<178;i++){
             const x=708+r()*54,y=r()*390
             c.fillStyle=i%3?'#1c0e0b28':'#f4a96233'
             c.fillRect(x,y,.6+1.8*r(),Math.min(410-y,10+r()*181))
          }
          c.fillStyle='#daa461';c.fillRect(709,0,1,408)
          c.fillStyle='#2a130f';c.fillRect(760,0,3,408)
          // Thin ridges and worn leaf tips catch the light at the arch.
          c.fillStyle='#604437';c.fillRect(176,260,78,249)
          for(let n=0;n<3;n++){
             c.save();c.translate(215,301+82*n)
             const m=n===1?7:n?5:8
             for(let j=0;j<m;j++){
                c.rotate(2*PI/m)
                const blade=new Path2D('M0 -6 Q-16 -21 -3 -32 L0 -38 Q17 -21 0 -6Z')
                c.fillStyle='#936453';c.fill(blade);c.lineWidth=2;c.strokeStyle='#412821';c.stroke(blade)
                c.beginPath();c.moveTo(-3,-12);c.quadraticCurveTo(-8,-23,1,-31)
                c.lineWidth=3;c.strokeStyle='#cd9d7a';c.stroke()
             }
             c.fillStyle='#b3846d';c.beginPath();c.arc(0,0,8,0,PI*2);c.fill()
             c.fillStyle='#61382c';c.beginPath();c.arc(1,2,5,0,PI*2);c.fill()
             c.restore()
          }
          c.restore()
       })
    },true)
    k.phases(function panels(){
       map.needsUpdate=true
       a.words=new T.MeshStandardMaterial({map,alphaTest:.32,side:T.DoubleSide,roughness:.734,emissive:0x100a06})
       a.signs=new T.MeshBasicMaterial({map,alphaTest:.272,color:0xfff6e9})
       a.signs.userData.noShadow=true
    })
 }
 function presbyterian(k,lod,grade){
    const {T,plane:P,box:B,rod:R,group:G}=k,near=!lod,far=lod===2
    const a=k.shared.fapc||={},M=new T.Matrix4(),q=new T.PlaneGeometry(),pieces=new Map()
    const red=0x886658,slab=0xa57e68,cap=0xb59280,light=0xc2a693,clay=0x745246,rust=0x65504d
    const oak=0x6a361b,brass=0xc49852,slate=0x434d4f,copper=0x689580,shade=0x211f20
    const iron=0x383737,brick=0x936551,coal=0x1c2525
    const south=-13.923,clock=-11.341,lantern=11.313
    const stone=far?0x8e6556:(a.stone??=brownstone(k))
    if(!far)k.phases(function came(){a.glass??=presbyterianGlass(k)},function churchSigns(){if(!a.signs)churchPrint(k,a)})
    const cards=[[2,2,252,252],[261,2,316,184],[261,194,316,184],[4,262,166,245],[586,2,54,406],
       [260,392,314,53],[260,454,314,52],[647,2,54,406],[708,2,55,405],[586,417,177,91],
       [178,263,74,76],[178,345,74,76],[178,427,74,76]]
    function mark(i,x,y,z,l,h,material=a.signs){
       const [t,u,L,W]=cards[i],A=q.attributes.uv
       for(let j=0;j<4;j++)A.setXY(j,(t+(j%2?L:0))/768,1-(u+(j<2?0:W))/512)
       k.add(q,material,M.makeScale(l,h,1).setPosition(x,y,z))
    }
    const carved=(x,y,z,w,h,j=0)=>mark(10+j%3,x,y,z,w,h,a.words)
    function shape(p,f,m,ox=0,oy=0){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f);g.computeVertexNormals()
       if(m===a.glass){
          const uv=[]
          for(let i=0;i<p.length;i+=3)uv.push(p[i]-ox,p[i+1]-oy)
          g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       }
       k.add(g,m);g.dispose()
    }
    function peak(x,y,z,w,h,m){
       shape([x-w/2,y,z,x+w/2,y,z,x,y+h,z],[0,1,2],m)
    }
    function line(x,y,z,W,L,t,d,c){
       B(x+W*.5,y+L*.5,z,hypot(W,L)+.014,t,d,c,0,0,atan2(L,W))
    }
    function gable(x,y,z,w,h,c){
       peak(x,y,z,w,h,c)
       for(let s of S){
          line(x,y+h,z+.051,w*.5*s,-h,.253,.235,slab)
          if(!far)line(x,y+h+.106,z+.119,w*.5*s,-h,.097,.206,cap)
       }
    }
    function turn(x,y,z,rb,rt,h,n,c,a=0){
       const key='s'+[rb,rt,h,n,a].join('/')
       if(!pieces.has(key))pieces.set(key,new T.CylinderGeometry(rt,rb,h,n,1,false,a))
       k.add(pieces.get(key),c,M.makeTranslation(x,y+h*.5,z))
    }
    function ring(x,y,z,r,b,c,n=18){
       const code='r'+[r,b,n].join('/')
       if(!pieces.has(code))pieces.set(code,new T.RingGeometry(r-b*.5,r+b*.5,n))
       k.add(pieces.get(code),c,M.makeTranslation(x,y,z))
    }
    // Two circular strikes meet at the apex. Butt joints along the
    // pointed profile are shared by the tracery inset, hood and reveal.
    function locus(x,y,r,h,n){
       const c=(h*h-r*r)/(2*r),a=atan2(h,c),rad=r+c,out=[]
       for(let j=-n;j<=n;j++){
          const p=abs(j)/n,t=(1-p)*a
          const X=h<r?p*r:rad*cos(t)-c,Y=h<r?h*(1-p*p):rad*sin(t)
          out.push([x+(j>0?X:-X),y+Y])
       }
       return out
    }
    function head(x,y,z,r,h,c,n=near?10:6,oy=y){
       const a=locus(x,y,r,h,n),p=[],f=[]
       for(let j=0;j<a.length;j++){
          p.push(...a[j],z)
          if(j>1)f.push(0,j,j-1)
       }
       shape(p,f,c,x-r,oy)
    }
    function hood(x,y,z,r,h,t,c,n=near?10:6){
       const a=locus(x,y,r,h,n),d=locus(x,y,r+t,h+t*1.179,n),p=[],f=[]
       for(let j=0;j<a.length;j++){
          p.push(...a[j],z,...d[j],z)
          if(j){const u=2*j;f.push(u-2,u,u-1,u-1,u,u+1)}
       }
       shape(p,f,c)
    }
    function pier(x,y,z,w,h,d,c){
       B(x,y+h*.5,z,w,h,d,c)
       if(!near)return
       B(x,y+.067,z,w+.158,.135,d+.176,slab)
       B(x,y+h-.083,z,w+.136,.146,d+.151,cap)
       B(x,y+h-.192,z,w+.082,.067,d+.092,red)
    }
    function shaft(x,y,z,h,r){
       // The core has no visible end caps. One open tube serves
       // every shaft, including the lower, thicker portal pairs.
       if(near){
          if(!pieces.has('tube'))pieces.set('tube',new T.CylinderGeometry(1,1,1,7,1,true))
          k.add(pieces.get('tube'),slab,M.makeScale(r,h-.148,r).setPosition(x,y+h*.5,z))
       }else R(x,y,z,x,y+h,z,r,slab,7)
       if(!near)return
       R(x,y+h-.146,z,x,y+h,z,r*1.579,cap,7)
       R(x,y+h-.277,z,x,y+h-.165,z,r*1.211,clay,7)
       R(x,y,z,x,y+.19,z,r*1.483,red,7)
    }
    function lancet(x,y,z,width,rise,arc,open=false){
       const top=y+rise,r=width*.5
       P(x,y+rise*.5,z,width,rise,open?coal:a.glass)
       head(x,top,z,r,arc,open?coal:a.glass,near?10:6,y)
       hood(x,top,z+.024,r,arc,.102,clay)
       hood(x,top,z+.047,r+.097,arc+.113,.126,light)
       B(x,y-.12,z+.011,width+.47,.247,.319,slab)
       if(!near){
          B(x,y+rise*.5,z+.073,.108,rise,.112,slab)
          return
       }
       hood(x,top,z+.071,r+.227,arc+.243,.113,red)
       hood(x,top,z+.095,r+.337,arc+.362,.054,cap)
       for(let d of S){
          shaft(x+d*(r+.11),y,z+.102,rise,.114)
          P(x+d*(r+.267),y+rise/2,z+.074,.118,rise,slab)
       }
       if(open){
          const n=Math.round(rise/.173)
          for(let j=0;j<n;j++)P(x,y+(j+.5)*rise/n,z+.032,width-.111,.081,slate,0,.206)
       }else for(let yy=1.161;yy<rise;yy+=1.161)P(x,y+yy,z+.041,width,.043,iron)
       if(width<1.239)return
       const sub=arc*.408
       for(let d of S)hood(x+d*r/2,top,z+.069,r*.443,sub,.101,slab,6)
       ring(x,top+arc*.541,z+.088,r*.333,.102,cap,13)
       for(let i=0;i<3;i++){
          let t=i*2*PI/3
          ring(x+r*.139*sin(t),top+arc*.541+r*.14*cos(t),z+.113,r*.128,.051,slab,9)
       }
       shaft(x,y,z+.077,rise+.183,.091)
    }
    function rose(x,y,z,r,n){
       ring(x,y,z+.037,r,.164,slab,32)
       ring(x,y,z+.066,r*.968,.065,cap,32)
       ring(x,y,z+.105,r*.242,.126,slab,20)
       for(let i=0;i<n;i++){
          const t=i*2*PI/n,j=sin(t),u=cos(t),X=x+r*.729*j,Y=y+r*.729*u
          ring(X,Y,z+.073,r*.201,.108,cap,14)
          ring(X,Y,z+.063,r*.141,.053,clay,11)
          const b=t+PI/n
          R(x+.244*r*sin(b),y+.244*r*cos(b),z+.099,x+.923*r*sin(b),y+.923*r*cos(b),z+.099,.052,slab,5)
          if(near){
             for(let s of S)ring(X+.067*r*j-.064*r*u*s,Y+.067*r*u+.064*r*j*s,z+.102,.077*r,.028,slab,8)
             ring(X-.104*r*j,Y-.104*r*u,z+.123,.081*r,.038,cap,9)
             ring(x+.463*r*j,y+.463*r*u,z+.139,.128*r,.056,light,10)
          }
       }
       ring(x,y,z+.119,r*.122,.063,cap)
    }
    // Bluestone thresholds sit inside the piers. Sample the four
    // corners of each stone on the incline back toward Fifth Avenue.
    function threshold(x,z,w,depth,side=false){
       const n=w>4?5:w>3?4:2
       const ground=side?(a,b)=>grade(-15.143-b,-4.181+a):grade
       function slab(a,b,f,r,c,y=.037,edge=false){
          const A=ground(a,f)+y,B=ground(a,r)+y,C=ground(b,r)+y,D=ground(b,f)+y
          const p=[a,A,f,a,B,r,b,C,r,b,D,f],tri=[0,1,2,0,2,3]
          if(edge)for(let i=0;i<3;i++){
             const m=p.length/3,q=i*3,t=q+3
             p.push(p[q],p[q+1],p[q+2],p[q],p[q+1]-.102,p[q+2],
                p[t],p[t+1]-.102,p[t+2],p[t],p[t+1],p[t+2])
             tri.push(m,m+1,m+2,m,m+2,m+3)
          }
          shape(p,tri,c)
       }
       for(let i=0;i<n;i++){
          const a=x+(i/n-.5)*w,b=a+w/n-.011
          slab(a,b,z-.046,z+depth,i%2?0x807976:0x766f6d,.036,true)
          // Ends of the two worn anti-slip flutes meet at the joints.
          for(let j of [.092,.141])
             slab(a+.029,b-.029,z+j,z+j+.017,0x493f39,.045)
       }
    }
    // A pair of grooved bands sits proud of the archivolt. Real radial
    // seams carry through the returns, where a frontal tile would vanish.
    function voussoirs(x,y,z,r,h){
       const n=r>1.94?15:11
       const lo=locus(x,y,r+.082,h+.095,n),hi=locus(x,y,r+.193,h+.229,n)
       const p=[],f=[],u=[],v=[]
       for(let j=1;j<lo.length-1;j++){
          let [a,b]=lo[j],[A,D]=hi[j],i=p.length/3
          const L=hypot(D-b,A-a),dx=(D-b)*.009/L,dy=(a-A)*.009/L
          p.push(a-dx,b-dy,z,a+dx,b+dy,z,A+dx,D+dy,z,A-dx,D-dy,z)
          f.push(i,i+1,i+2,i,i+2,i+3)
          const s=.23,t=u.length/3
          u.push(a,b,z-.048,a,b,z-.048-s,a+dx*1.8,b+dy*1.8,z-.048-s,a+dx*1.8,b+dy*1.8,z-.048)
          v.push(t,t+1,t+2,t,t+2,t+3)
       }
       shape(p,f,clay);shape(u,v,rust)
       hood(x,y,z+.016,r+.063,h+.069,.035,slab)
       hood(x,y,z+.032,r+.213,h+.246,.021,light)
    }
    // Restrained tesserae over the wood lintel. The painted branches
    // and small pale bird are interpretations of the Fifth Avenue mosaic.
    function mosaic(x,y,z,r,h){
       const rnd=k.rng(5557)
       const p=[],f=[]
       for(let j=0;j<21;j++){
          const t=(j+.5)*PI/21,dx=cos(t),dy=sin(t),L=h*(.64+.29*dy)*(.84+.157*rnd())
          const i=p.length/3
          p.push(x+.16*dx,y+.11+.16*dy,z,x+L*dx,y+.076+L*dy,z,
             x+L*cos(t+.049),y+.076+L*sin(t+.049),z)
          f.push(i,i+1,i+2)
       }
       shape(p,f,0xbc9555)
       for(const s of S){
          for(let i=0;i<9;i++){
             const X=x+s*(r*.76-i*.139),Y=y+.084+.139*i
             line(X,Y,z+.043,.112*s,.241,.109,.021,i%2?0x344e3e:0x5d633e)
             line(X,Y,z+.039,-.165*s,.061,.109,.017,i%2?0x69764a:0x313c33)
          }
          for(let i=0;i<46;i++){
             const t=rnd()*1.44,d=.397+rnd()*1.104
             P(x+s*d*cos(t),y+.167+d*sin(t),z+.068,.04,.062,i%4?0xcead67:0x674421,0,0,t)
          }
       }
       ring(x,y+.704,z+.075,.507,.046,0xd2b069,24)
       ring(x,y+.704,z+.081,.549,.018,0x4a4230,24)
       // A lifted wing and its shadow above the sunburst.
       for(const s of S){
          const pts=[[0,.547],[.737*s,1.123],[.421*s,.546],[.098*s,.427]]
          const face=pts.flatMap(([a,b])=>[x+a,y+b,z+.112])
          shape(face,s===1?[0,2,1,0,3,2]:[0,1,2,0,2,3],s===1?0xf0e2bf:0xc9c7b4)
          for(let j=0;j<4;j++)P(x+s*(.175+j*.091),y+.611+.071*j,z+.13,.03,.291,0x948367,0,0,-s*.679)
       }
       peak(x,y+.139,z+.15,.331,.62,0xdec696)
       R(x,y+.723,z+.118,x,y+.723,z+.178,.096,0xefd9ab,10)
    }
    function casework(x,y,z,w,h,fold=false){
       B(x,y,z-.09,w+.107,h+.112,.16,shade)
       B(x,y,z+.013,w+.061,h+.065,.088,bronze)
       mark(fold?9:3,x,y,z+.071,w,h,near?a.words:a.signs)
       for(const s of S){
          B(x+s*(w*.5+.018),y,z+.072,.032,h+.061,.058,0xab8a52)
          B(x,y+s*(h*.5+.019),z+.076,w+.018,.031,.046,brass)
          if(near)for(const t of S)
             R(x+s*w*.44,y+t*h*.514,z+.088,x+s*w*.44,y+t*h*.514,z+.104,.009,iron,5)
       }
       B(x,y+h*.5+.075,z-.008,w+.154,.076,.316,0x344646)
    }
    function lanternBox(x,y,z,s){
       B(x,y,z-.089,.274*s,.446*s,.211*s,bronze)
       B(x,y,z+.005,.219*s,.368*s,.08*s,0xf0c886)
       for(const t of S){
          B(x+t*.076*s,y,z+.053*s,.017*s,.378*s,.023*s,iron)
          B(x,y+t*.181*s,z+.03*s,.262*s,.03*s,.071*s,iron)
       }
       B(x,y+.234*s,z+.006,.324*s,.068*s,.338*s,0x453b2b)
    }
    function portal(x,y,z,width,spring,arch,d,n,oakDoor=true,screen=false){
       const r=width*.5,top=y+spring,back=z-d,lift=n*.172
       // Paired reveals shelter the deep, stepped entrance. The plane
       // of the doors is behind every tread and the open archway.
       B(x,(y+top)*.5,back-.067,width+.152,spring+.02,.134,clay)
       // Winding faces down into the portal. Reversed winding left an
       // accidental view through the underside from the bottom step.
       const outline=locus(x,top,r,arch,12)
       function lining(front,rear,bias,c){
          const p=[],f=[]
          for(let j=0;j<outline.length;j++){
             const [X,Y]=outline[j]
             p.push(X,Y-bias,front,X,Y-bias,rear)
             if(j){const a=j*2;f.push(a-2,a-1,a,a,a-1,a+1)}
          }
          shape(p,f,c)
       }
       lining(z,back,0,red)
       const wide=width>3.16
       head(x,top,back+.005,r,arch,screen?0x92612f:wide?0x372e28:rust,12)
       if(near){
          lining(z-.079,z-.228,.048,clay)
          lining(z-.239,z-.303,.061,slab)
          lining(back+.38,back+.182,.063,0x5e4234)
          hood(x,top,back+.081,r-.112,arch-.144,.093,0xb69474,12)
          if(wide){
             voussoirs(x,top,z+.092,r,arch)
             if(screen)mosaic(x,top,back+.036,r,arch)
             else{
                // Three recessed lights and a trefoil over West 55th.
                for(let j=-1;j<=1;j++){
                   const u=x+j*.652,h=j?.805:1.166
                   P(u,top+.29,back+.073,.565,.504,a.glass)
                   head(u,top+.542,back+.069,.28,h-.542,a.glass,7,top+.038)
                   hood(u,top+.542,back+.104,.277,h-.542,.058,0x9d7549,8)
                   P(u,top+.36,back+.113,.029,.701,brass)
                }
                ring(x,top+1.415,back+.102,.219,.051,slab)
                for(let j=0;j<3;j++){
                   const b=j*2*PI/3
                   ring(x+.088*sin(b),top+1.417+.093*cos(b),back+.111,.082,.029,cap,9)
                }
             }
          }
       }
       for(let s of S){
          B(x+s*(r+.122),y+spring/2,z-d*.5,.253,spring,d+.028,stone)
          shaft(x+s*(r+.144),y,z+.096,spring,.136)
          if(near){
             shaft(x+s*(r+.343),y,z+.119,spring,.103)
             B(x+s*(r+.397),y+spring*.5,z-.069,.112,spring,.25,slab)
          }
       }
       if(near)threshold(x,z,width-.046,wide?.362:.273,wide&&!screen)
       hood(x,top,z+.026,r,arch,.056,clay)
       hood(x,top,z+.081,r+.053,arch+.064,.176,cap)
       hood(x,top,z+.102,r+.238,arch+.268,.125,red)
       if(near)hood(x,top,z+.13,r+.371,arch+.424,.049,light)
       // Each tread owns its top and its front. The narrow stone return
       // meets the recessed doors and leaves no interpenetrating risers.
       const run=(d-.118)/n
       for(let j=0;j<n;j++){
          const top=y+.172*(j+1),edge=z-run*j,depth=run+(j===n-1?.118:0)
          k.section(x,top-(j?.086:.209),edge-depth*.5,width-.008,j?.172:.418,depth,j%2?0x867b73:0x7e746f,20)
          if(near){
             P(x,top-.041,edge+.01,width-.023,.047,0xb6a898)
             P(x,top-.075,edge+.013,width-.032,.017,0x554a42)
             P(x,top+.009,edge-.036,width-.412,.037,j%3?0x9c948a:0xa69a8b,0,-H)
             for(const s of S)P(x+s*(r-.112),top+.01,edge-depth*.528,.144,depth*.873,0x685c55,0,-H)
          }
       }
       const doorW=min(2.582,width-.17),doorH=min(3.112,spring+.012-lift)
       const lo=y+lift
       B(x,lo+doorH/2,back+.04,doorW,doorH,.098,shade)
       if(wide){
          B(x,top-.059,back+.041,width-.016,.116,.211,oak)
          B(x,top-.156,back+.061,width-.028,.059,.177,0x986331)
          if(screen)for(const s of S){
             const u=x+s*.39
             P(u,lo+3.477,back+.096,.516,.571,0x765135)
             P(u,lo+3.501,back+.109,.437,.483,a.glass)
             P(u,lo+3.512,back+.128,.039,.451,brass)
          }
       }
       for(let s of S){
          const X=x+s*doorW*.247
          B(X,lo+doorH*.5,back+.116,doorW*.472,doorH-.037,.052,oakDoor?oak:0x483027)
          if(!near)continue
          // Waxed oak with a deep kick panel, a bronze plate, a small
          // grille and a glazed light set behind the central point pull.
          mark(8,X,lo+.5*doorH,back+.151,.461*doorW,doorH-.053,a.words)
          P(X,lo+doorH*.608,back+.166,doorW*.351,doorH*.531,0x8b532d)
          P(X,lo+doorH*.612,back+.18,doorW*.328,doorH*.487,0x272728)
          for(let t of S){
             const dx=t*doorW*.084
             P(X+dx,lo+doorH*.612,back+.191,.023,doorH*.482,0x785138)
             P(X+dx+.008,lo+doorH*.604,back+.199,.007,doorH*.457,0xb3774e)
             P(X,lo+doorH*(.612+t*.092),back+.206,doorW*.324,.029,0x7a4f32)
             P(X+dx,lo+doorH*.176,back+.169,doorW*.151,doorH*.222,0x3d2118)
             mark(8,X+dx,lo+doorH*.177,back+.179,doorW*.127,doorH*.196,a.words)
             P(X+dx,lo+doorH*.074,back+.192,doorW*.147,.026,0xae754c)
          }
          P(X-s*.067,lo+doorH*.694,back+.212,.026,.338,0x413f39,0,0,-.41)
          P(X,lo+.113,back+.167,.461*doorW,.113,0x90704a)
          const handle=x+s*min(.099,doorW*.058)
          P(handle,lo+1.118,back+.187,.074,.497,0x463423)
          R(handle,lo+.926,back+.238,handle,lo+1.319,back+.238,.021,brass,7)
          for(let q of S)B(handle,lo+1.121+q*.159,back+.195,.052,.042,.091,brass)
          if(wide){
             const u=x+s*(doorW*.5+.045)
             B(u,lo+doorH*.508,back+.108,.091,doorH+.074,.161,0x473329)
             B(u,lo+doorH*.51,back+.194,.043,doorH-.047,.042,red)
             for(let j=0;j<3;j++)P(X+s*doorW*.181,lo+.46+j*.84,back+.204,.199,.041,bronze)
             if(!screen)lanternBox(x+s*(r-.189),lo+1.989,back+.159,1)
          }
       }
       if(!near)return
       // Rounded handrails. Each shoe is anchored *on* a tread,
       // including the first, and the tilted length lands on both posts.
       const rail=screen?1.182:wide?1.085:r-.212
       for(let sign of wide?S:[1]){
          const u=x+sign*rail
          const first=z-.099,last=z-(n-1)*run-.048,low=y+1.021,high=lo+.864
          for(let j of wide?[0,Math.floor(n*.5),n-1]:[0,n-1]){
             const edge=j===0?first:j===n-1?last:z-run*(j+.5)
             const head=low+(high-low)*(first-edge)/(first-last),base=y+(j+1)*.172
             R(u,base+.023,edge,u,head,edge,.031,brass,7)
             turn(u,base-.012,edge,.084,.064,.061,7,bronze)
             turn(u,base+.039,edge,.053,.038,.06,7,brass)
          }
          R(u,low,first,u,high,last,.037,brass,8)
          R(u,low,first,u,low,first+.133,.036,brass,7)
          R(u,low+.017,first+.133,u,low-.107,first+.133,.036,brass,7)
       }
    }
    function nave(){
       // The church proper is 100 ft across Fifth. The lower side wall
       // sits a metre back from the projecting corner tower.
       // The old full-depth solid emerged through the recessed 55th
       // Street doors. Stop its outer face at the rear of the tower.
       // The short return behind the landing sits inside the tower core.
       if(far)B(0,9.106,-22.576,27.714,20.879,40.328,stone)
       else{
          const rear=-42.74,front=-2.412,joint=-8.173
          B(0,9.106,(rear+joint)*.5,27.714,20.879,joint-rear,stone)
          B(.514,9.106,(joint+front)*.5,26.686,20.879,front-joint,stone)
       }
       B(-.176,15.637,-1.57,15.429,14.676,2.56,stone)
       B(-.192,7.99,-1.313,15.461,.919,2.023,stone)
       for(let x of [-6.992,-3.011,3.011,6.985]){
          const left=abs(x)>5
          B(x,3.659,-1.721,left?1.643:1.322,9.646,2.338,stone)
       }
       for(let s of S)B(s*5.069,6.037,-1.697,3.222,3.156,2.617,stone)
       const center=-1.101
       const walls=[[clock,7.567,8.354,43.571],[lantern,7.692,8.463,33.794]]
       for(let [x,width,d,h] of walls){
          B(x,(h+6.374)/2,-d*.5,width,h-6.374,d,stone)
          if(x<0){
             B(x+1.026,2.657,-d*.5,width-2.041,7.476,d-.038,stone)
             for(let s of S)B(x-2.726,2.637,-4.178+s*3.029,2.101,7.495,2.241,stone)
             B(x,3.084,-.024,width+.019,.209,.474,slab)
             B(x,3.27,-.031,width+.037,.17,.531,cap)
          }else{
             B(x,2.639,-4.988,width,7.478,6.945,stone)
             for(let s of S)B(x+s*2.518,2.633,-.78,2.667,7.504,1.553,stone)
          }
       }
       // Green standing-seam copper. Both pitches share the ridge.
       const ridge=31.86,lo=19.267,run=14.146,l=hypot(run,ridge-lo)
       for(let s of S){
          B(s*run*.5,(ridge+lo)*.5,-22.081,l,.174,42.362,copper,0,0,-s*atan2(ridge-lo,run))
          B(s*13.843,19.291,-22,.431,.494,41.728,red)
       }
       for(let v of [center,-42.255]){
          G(0,0,v,v===center?0:PI,()=>gable(0,lo,.003,28.116,ridge-lo,stone))
       }
       G(-.12,0,-.251,0,()=>gable(0,22.861,.031,15.363,9.52,stone))
       // The church house follows the deeper parcel adjoining the nave.
       B(2.26,16.761,-51.735,24.771,35.544,18.026,0x976242)
       B(-11.493,17.79,-51.713,4.899,37.361,17.959,stone)
       B(-11.485,39.772,-47.412,4.961,7.149,7.383,stone)
       B(-2.947,39.018,-56.935,12.364,7.837,7.416,brick)
       B(-.968,38.307,-48.798,5.614,6.372,5.271,brick)
       B(-11.458,43.432,-47.422,5.161,.245,7.564,cap)
       B(-2.942,43.069,-56.924,12.57,.346,7.611,slab)
       B(-.96,41.526,-48.781,5.679,.132,5.684,stone)
    }
    function doors(){
       // Recessed stone entry with seven treads and worn brass rails.
       portal(0,0,-.084,4.654,4.966,2.306,2.287,7,true,true)
       const hoodPts=locus(0,4.966,2.78,2.812,14),p=[],f=[]
       hoodPts.forEach(([x,y],j)=>{
          p.push(x,y,-.141,x,8.327,-.141)
          if(j){const u=2*j;f.push(u-2,u,u-1,u-1,u,u+1)}
       })
       shape(p,f,slab)
       for(let j=-7;j<=7;j++){
          const x=.34*j,y=4.969+2.862*(1-(x/2.817)**2)
          P(x,(y+8.322)/2,-.128,.037,8.322-y,clay)
          if(near){
             B(x,(y+8.194)/2,-.119,.024,8.187-y,.073,cap)
             hood(x+.169,8.008,-.069,.119,.123,.031,light,4)
          }
       }
       if(near){
          for(let s of S){
             const x=s*1.871
             B(x,2.749,-2.21,.68,2.492,.188,rust)
             casework(x,2.627,-2.014,.548,.888,s<0)
             lanternBox(x,3.478,-2.013,.967)
             B(x,3.974,-2.169,.736,.105,.27,brass)
             // Settled dust along the inside edge of the reveal.
             B(s*2.269,2.741,-1.267,.116,4.399,2.185,stone)
             for(let y of [1.42,3.73,4.51])B(s*2.244,y,-1.274,.176,.102,2.187,slab)
          }
       }
       B(0,8.326,-.075,5.832,.206,.453,cap)
       B(0,8.177,-.028,5.901,.069,.37,red)
       if(near)for(let s of S){
          const x=s*2.814
          for(let i=0;i<6;i++){
             const yy=6.774+i*.214
             B(x,yy,.207,.257,.158,.211,slab,0,0,i%2?.277:-.26)
             B(x+s*.139,yy+.047,.157,.196,.058,.203,cap)
          }
       }
       for(let s of S){
          portal(s*4.963,grade(s*4.963,0),-.216,1.826,3.962,.357,1.838,6)
          B(s*4.948,6.388,-.306,2.261,3.011,.318,stone)
          const win=s*4.949
          P(win,5.651,-.128,1.791,1.249,clay)
          if(near){
             for(let j=-1;j<=1;j++){
                const X=win+j*.512
                P(X,5.6915,-.109,.428,1.041,a.glass)
                head(X,6.212,-.109,.214,.477,a.glass,7,5.171)
                hood(X,6.212,-.083,.217,.479,.063,slab,7)
                P(X,5.693,-.065,.031,1.013,iron)
                carved(X,6.927,-.089,.347,.347,j+1)
             }
             B(win,5.016,-.138,1.973,.144,.276,slab)
          }
          B(s*4.952,7.613,-.17,2.125,.171,.393,cap)
          for(let i=0;i<6;i++)P(s*4.933+(i-2.5)*.322,7.339,-.119,.057,.316,clay)
          pier(s*3.27,0,-.232,1.043,8.351,1.048,stone)
          pier(s*6.676,grade(s*6.676,0),-.346,.941,8.254,.89,stone)
          for(let j of [3.327,6.653]){
             const u=s*j
             B(u,1.121,.076,1.027,2.441,.399,stone)
             B(u,2.238,.148,1.183,.154,.47,cap)
             B(u,7.994,.087,1.087,.173,.574,slab)
             gable(u,8.133,.277,1.037,.957,stone)
          }
          B(s*3.164,4.337,.353,.863,4.826,.086,clay)
          mark(s<0?4:7,s*3.164,4.315,.418,.799,4.672)
          if(near)for(let t of S){
             const y=4.315+t*2.342
             R(s*3.164-.491,y,.419,s*3.164+.491,y,.419,.031,brass,7)
             for(let b of S)B(s*3.164+b*.452,y,.357,.056,.112,.121,bronze)
          }
       }
       portal(lantern,grade(lantern,0),.232,2.278,3.419,.471,1.689,6)
       B(lantern,5.282,-.555,2.553,2.213,1.174,stone)
       gable(lantern,4.528,.131,2.756,.812,stone)
       G(-15.143,0,-4.181,-H,()=>{
          portal(0,grade(-15.143,-4.181),.179,3.423,4.208,1.796,2.128,6,true)
          // Close the spandrels up to the springing of the gable,
          // stopping at the inner strike without cutting off the fan.
          const spring=grade(-15.143,-4.181)+4.208
          const arch=locus(0,spring,1.7115,1.796,12),p=[],f=[]
          for(let j=0;j<arch.length;j++){
             const [X,Y]=arch[j],i=j*2
             p.push(X,Y,.107,X,6.446,.107)
             if(j)f.push(i-2,i,i-1,i-1,i,i+1)
          }
          shape(p,f,stone)
          gable(0,6.418,.132,4.873,1.611,stone)
          for(let s of S){
             pier(s*2.092,.262,.067,.297,6.233,.378,stone)
             if(!near)continue
             // The projecting clock tower piers leave a slim wall
             // for a case and a smaller welcome plaque at eye level.
             const x=s*2.605
             B(x,1.966,.063,.681,3.187,.232,stone)
             B(x,1.012,.144,.718,.096,.315,slab)
             B(x,2.818,.129,.738,.121,.286,slab)
             casework(x,s<0?1.971:1.896,.309,.544,s<0?.887:.351,s>0)
             B(s*2.096,5.477,.012,.83,1.89,.146,stone)
             B(s*2.112,4.558,.311,.779,.159,.444,light)
             B(s*2.112,4.397,.318,.756,.228,.402,clay)
             for(let i=0;i<3;i++)carved(s*(1.791+i*.241),4.383,.543,.228,.181,i)
             B(s*2.092,1.024,.181,.423,.13,.316,red)
             for(let i=0;i<6;i++){
                const h=1.256+.46*i
                P(s*2.111,h,.28,.274,.018,clay)
                P(s*2.111,h-.023,.29,.261,.012,light)
             }
             B(s*2.629,.532,.144,.713,.385,.501,red)
          }
          if(near){
             ring(0,7.062,.149,.357,.091,slab)
             carved(0,7.062,.168,.474,.474,0)
             for(let i=1;i<=5;i++)for(let d of S)
                carved(d*(i*.211+.788),6.564,.174,.192,.192,i)
             for(let s of S)B(1.859*s,6.389,.153,1.247,.084,.186,cap)
          }
       })
       const x=clock+.269
       B(x,2.054,.057,1.824,2.573,.276,clay)
       casework(x,2.131,.338,1.433,1.949)
       if(near){
          B(x,.889,.173,1.983,.122,.464,slab)
          for(let d of S){
             B(x+.9*d,2.066,.125,.154,2.275,.349,stone)
             B(x+.9*d,3.247,.171,.213,.119,.421,cap)
             carved(x+.9*d,3.238,.398,.179,.093,d<0?2:1)
          }
          hood(x,3.301,.183,1.034,1.421,.065,cap)
          for(let j=0;j<3;j++){
             const t=j*PI*2/3
             ring(x+.101*sin(t),3.787+.101*cos(t),.198,.108,.042,bronze,10)
          }
       }
       head(x,3.301,.116,.839,1.202,shade)
       hood(x,3.301,.153,.839,1.201,.174,slab)
       ring(x,3.783,.172,.281,.06,brass,11)
       if(near)for(let t of [.931,3.31])B(x,t,.246,1.775,.083,.149,brass)
    }
    function roseFront(){
       const sill=8.812,top=16.577,r=4.721
       B(0,8.689,-.188,10.776,.371,.513,slab)
       B(0,8.419,-.164,10.376,.192,.381,red)
       B(0,8.764,-.004,10.453,.291,.303,copper,0,-.453)
       P(0,(sill+top)*.5,-.214,r*2,top-sill,a.glass)
       head(0,top,-.214,r,6.187,a.glass,18,sill)
       for(let i=0;i<4;i++){
          const col=[clay,slab,red,cap][i]
          hood(0,top,-.152+i*.052,r+.116*i,6.187+.143*i,.119,col,14)
       }
       for(let s of S){
          shaft(s*(r+.114),sill,-.01,top-sill,.119)
          shaft(s*(r+.343),sill,-.104,top-sill,.11)
       }
       const d=r/3
       for(let j=-3;j<=3;j++){
          const x=j*d,y=14.421+.287*j*j
          B(x,(sill+y)*.5,-.069,.129,y-sill,.252,slab)
          if(near)P(x-.033,(sill+y)*.5,.069,.039,y-sill,light)
          if(j===3)continue
          const v=j+.5,h=14.652+.191*v*v
          hood(x+d*.5,h,-.079,d*.425,1.213,.106,slab,8)
          if(near)hood(x+d*.5,h,-.058,d*.373,1.134,.041,cap,8)
       }
       for(let y of [10.844,12.622,14.564])P(0,y,-.178,r*2,.054,iron)
       rose(0,18.544,-.128,3.564,10)
       for(let s of S){
          ring(s*3.795,16.935,-.104,.597,.142,slab)
          ring(s*3.869,15.581,-.077,.526,.097,cap)
       }
       B(-.12,23.291,.056,15.438,.427,.562,stone)
       B(-.12,23.621,.121,15.716,.196,.638,cap)
       peak(-.121,23.713,-.167,14.773,8.171,stone)
       const gableTop=24.056
       for(let s of S)line(-.12,31.938,.091,7.261*s,-8.369,.239,.334,slab)
       head(-.12,gableTop,-.038,2.719,4.01,a.glass)
       hood(-.12,gableTop,.09,2.719,4.015,.143,cap)
       rose(-.12,25.561,.113,1.567,6)
       if(near)for(let i=-8;i<=8;i++){
          const x=i*.817
          ring(x,23.279,.348,.141,.091,light,10)
          P(x,23.279,.344,.181,.163,clay)
       }
    }
    function clockSide(back=false){
       if(!back){
          lancet(0,9.656,.066,3.697,7.378,3.376,false)
          B(0,9.37,.203,4.971,.232,.569,cap)
          B(0,9.157,.153,4.713,.168,.482,red)
       }
       for(let x of [-3.283,3.283]){
          pier(x,.248,.058,.756,21.365,.513,stone)
          B(x,3.256,.144,.979,.252,.633,slab)
          B(x,20.908,.047,.893,.319,.733,slab)
          gable(x,21.643,.221,.921,1.884,stone)
          B(x,32.364,.218,.836,21.084,.573,stone)
          B(x,33.038,.269,1.021,.591,.657,red)
          if(near)for(let r of [32.855,33.124,33.397])B(x,r,.328,1.163,.081,.726,cap)
       }
       B(0,22.783,.072,7.415,.349,.545,clay)
       B(0,23.029,.112,7.622,.153,.591,cap)
       for(let i=-3;i<=3;i++){
          const x=i*.877
          P(x,24.446,.091,.716,2.235,shade)
          head(x,25.561,.09,.355,.663,shade)
          hood(x,25.561,.121,.357,.66,.128,light,5)
          if(near){
             shaft(x-.418,23.233,.244,2.318,.063)
             P(x,24.441,.213,.478,1.828,stone)
          }
       }
       gable(0,26.326,.054,6.533,5.447,stone)
       R(0,28.137,.083,0,28.137,.236,1.639,rust,28)
       ring(0,28.137,.247,1.599,.103,cap,28)
       mark(0,0,28.137,.261,3.049,3.049)
       B(0,31.871,.226,.182,.719,.196,red)
       for(let x of [-1.444,1.444]){
          lancet(x,33.377,.124,2.128,6.491,2.382,true)
          B(x,33.154,.176,2.648,.238,.386,cap)
          if(near)for(let s of S){
             shaft(x+s*1.272,33.475,.276,6.587,.126)
          }
          if(near)hood(x,39.867,.296,1.367,2.674,.119,slab)
       }
       B(0,43.259,.155,7.484,.256,.492,slab)
       if(near)for(let j=-7;j<=7;j++){
          B(j*.431,42.966,.182,.227,.454,.37,slab)
          B(j*.431,32.985,.173,.272,.194,.385,red)
       }
    }
    function steeple(){
       const z=-4.177
       G(clock,0,z,0,()=>{
          B(0,43.753,0,7.742,.456,8.518,stone)
          turn(0,43.953,0,4.672,3.941,4.867,8,stone,PI/8)
          turn(0,48.776,0,4.063,4.008,.317,8,slab,PI/8)
          turn(0,49.022,0,3.955,.114,38.147,8,stone,PI/8)
          // The copper cross was added above the existing stone pinnacle.
          B(0,88.321,0,.137,3.26,.137,0x668373)
          B(0,88.71,0,1.763,.146,.148,0x648175)
          B(0,88.713,0,.144,.148,1.739,0x708978)
          if(far)return
          ring(0,88.709,.111,.597,.083,copper,14)
          for(let i=0;i<8;i++){
             const a=(i+.5)*PI*.25,x=sin(a),t=cos(a)
             R(3.952*x,49.022,3.952*t,.119*x,87.146,.119*t,.032,cap,5)
          }
          for(let y of [49.748,60.149,71.581,80.044]){
             const r=3.99-(y-49.022)*.1
             turn(0,y,0,r+.038,r+.019,.169,8,slab,PI/8)
             turn(0,y+.203,0,r,r-.018,.066,8,cap,PI/8)
          }
          for(let s of S)for(let u of S){
             const x=3.184*s,t=3.662*u
             B(x,42.017,t,1.163,7.287,1.188,stone)
             B(x,45.652,t,1.341,.219,1.331,cap)
             turn(x,45.743,t,.842,.151,3.751,8,stone,PI/8)
             R(x,49.484,t,x,49.892,t,.139,red,7)
          }
          for(let i=0;i<4;i++)G(0,0,0,i*H,()=>{
             gable(0,43.212,4.133,5.582,3.83,stone)
             for(let [y,r,h,d] of [[52.198,.794,2.164,3.454],[62.192,.491,1.487,2.468],[73.131,.272,1.124,1.41]]){
                B(0,y+h*.5,d-.284,r*2+.278,h+.143,.813,stone)
                gable(0,y+h+.053,d+.118,r*2+.536,1.411*r,stone)
                P(0,y+h*.5,d+.128,r*1.931,h*.98,shade)
                head(0,y+h,d+.136,r*.961,r,shade,6)
                hood(0,y+h,d+.194,r,r,.116,cap,6)
                if(near)B(0,y+h*.5,d+.168,.068,h,.105,slab)
             }
          })
       })
    }
    function northLantern(){
       const x=lantern,z=-4.219
       B(x,23.386,z,7.797,.234,8.517,cap)
       B(x,23.172,z,7.877,.195,8.644,red)
       B(x,34.093,z,7.973,.613,8.773,stone)
       for(let s of S){
          B(x,36.365,z+s*2.108,7.557,.239,6.023,slate,0,s*.758)
          G(x+s*3.844,0,z,H*s,()=>gable(0,33.836,.053,8.988,4.724,stone))
       }
       G(x,0,z,0,()=>{
          turn(0,37.486,0,1.822,1.838,3.311,8,stone,PI/8)
          turn(0,40.798,0,2.118,2.116,.357,8,copper,PI/8)
          turn(0,40.914,0,1.761,1.714,3.942,8,shade,PI/8)
          turn(0,44.881,0,1.954,1.992,.372,8,copper,PI/8)
          turn(0,45.263,0,2.031,.061,6.725,8,0x44746b,PI/8)
          R(0,51.882,0,0,53.408,0,.061,bronze,6)
          if(far)return
          for(let i=0;i<8;i++){
             const t=(i+.5)*PI*.25,u=sin(t),d=cos(t)
             R(u*1.83,41.086,d*1.83,u*1.83,44.909,d*1.83,.11,copper,6)
             R(u*2.028,45.308,d*2.028,u*.112,51.903,d*.112,.032,copper,5)
          }
       })
       if(far)return
       lancet(x,9.049,.052,2.998,7.877,3.236,false)
       for(let d of S){
          const u=x+d*1.546
          ring(u,21.519,.111,.385,.12,cap)
          R(u,21.52,.052,u,21.52,.149,.279,shade,12)
       }
       for(let u of [-1,0,1])lancet(x+u*2.099,25.136,.066,1.524,5.135,1.963,true)
       G(x-3.91,0,z,-H,()=>{
          for(let u of [-1,1])lancet(u*1.509,25.302,.093,2.154,5.018,2.233,true)
       })
    }
    function lightWell(x,j){
       // Cast coping follows the slight grade on 55th. The smaller
       // upper ledge sits behind the historic fence line at z=.914.
       const t=grade(south-.88,-25.53+x)+.172
       B(x,t-.158,.867,4.81,.316,.247,red)
       B(x,t-.011,.863,4.873,.087,.318,slab)
       B(x,t-.072,.493,4.512,.142,.508,coal)
       for(let s of S){
          B(x+s*2.258,t-.119,.474,.164,.311,.644,stone)
          P(x+s*1.793,t-.083,.997,.014,.139,clay)
       }
       for(let i=0;i<23;i++)
          P(x+(i-11)*.18,t+.011,.492,.046,.403,0x444743,0,-H)
       B(x,t+.819,.914,4.621,.054,.085,iron)
       B(x,t+.178,.914,4.626,.041,.067,iron)
       B(x,t+.852,.914,4.644,.021,.094,0x56514e)
       for(let i=-9;i<=9;i++){
          const u=x+i*.249
          if(i%9===0){
             B(u,t+.497,.918,.062,.948,.065,iron)
             B(u,t+.092,.924,.099,.129,.094,bronze)
             B(u,t+.976,.914,.091,.046,.089,iron)
             turn(u,t+.993,.914,.048,.006,.113,5,bronze)
             continue
          }
          k.section(u,t+.469,.914,.023,.861,.029,0x302e2f,19)
          peak(u,t+.891,.921,.068,.109,iron)
       }
       // Small clusters of ivy behind the rail, never in the through
       // path. Each pair of folded leaves straddles the grate edge.
       if(j!==2&&j!==4&&j!==5)return
       const r=k.rng(5534+j)
       const colors=[0x525f35,0x344c32,0x697340,0x5d6335]
       const triangles=[[],[],[],[]]
       for(let i=0;i<61;i++){
          const u=x+(i%2?-1:1)*(1.338+r()*.791),z=.49+r()*.23
          const d=(r()-.5)*.233,h=.102+r()*.233,w=.033+r()*.066
          const pts=[[u,t,z],[u+d*.32-w,t+h*.602,z+.012],
             [u+d,t+h,z-.061],[u+d*.46+w,t+h*.631,z+.033],[u+d*.41,t+h*.665,z+.083]]
          for(let q=0;q<4;q++){
             const bucket=triangles[(q<2?i+1:i)%4]
             bucket.push(...pts[q],...pts[4],...pts[(q+1)%4])
          }
       }
       for(let i=0;i<4;i++){
          const p=triangles[i]
          shape(p,Array.from({length:p.length/3},(_,i)=>i),colors[i])
       }
    }
    function sideBays(){
       const depth=34.353,span=depth/6,windows=[]
       B(0,3.271,.273,depth,.271,.743,cap)
       B(0,18.922,.198,depth,.316,.768,cap)
       B(0,19.951,.071,depth,.163,.633,red)
       for(let j=0;j<=6;j++){
          const x=-depth/2+j*span
          B(x,9.615,.224,.918,19.631,.772,stone)
          B(x,20.096,.237,.961,1.964,.941,stone)
          B(x,21.093,.278,1.022,.134,.977,slab)
          for(let y of [3.423,7.119,16.142])B(x,y,.41,1.048,.169,.93,cap)
          if(j===6)continue
          const X=x+span*.5
          B(X,20.047,0,span-.938,.351,.491,slab)
          const tp=near?6:3
          for(let q=0;q<tp;q++)B(X+((q+.5)/tp-.5)*4.657,19.495,.039,.227,.929,.271,stone)
          windows.push(function aisleLights(){
             lancet(X,7.431,.116,3.291,6.224,3.289,false)
             if(!near)return
             for(let s of S){
                const u=X+s*.844
                // Dark returns, a sill and a leaded window, set back
                // behind the painted steel uprights of the area grille.
                B(u,1.901,.124,1.309,1.954,.123,clay)
                P(u,1.897,.205,1.162,1.801,a.glass)
                B(u,1.857,.233,.102,1.772,.079,iron)
                B(u,1.976,.244,1.117,.092,.051,iron)
                B(u,1.018,.176,1.319,.211,.381,red)
                P(u,1.127,.284,1.163,.032,light)
                P(u,2.731,.289,1.169,.089,0x3d312b)
                for(let t of S){
                   B(u+t*.642,1.881,.167,.099,1.892,.198,stone)
                   P(u+t*.399,1.893,.264,.023,1.565,iron)
                   P(u+t*.212,1.905,.258,.016,1.577,iron)
                }
                B(u,2.896,.201,1.435,.11,.341,slab)
             }
             for(let i=0;i<3;i++){
                const u=X+(i-1)*1.049
                P(u,4.514,.119,.694,1.333,a.glass)
                head(u,5.1805,.119,.347,.676,a.glass,7,3.8475)
                hood(u,5.181,.169,.347,.677,.059,slab,7)
                hood(u,5.181,.193,.419,.753,.037,red,7)
                B(u,3.812,.161,.909,.105,.238,cap)
                P(u,4.678,.188,.031,1.638,iron)
                for(let t of S){
                   P(u+t*.379,4.508,.177,.072,1.334,red)
                   P(u,4.513+t*.346,.206,.675,.032,0x514b46)
                }
             }
             lightWell(X,j)
          })
       }
       k.phases(...windows)
    }
    function house(){
       B(0,4.327,.079,17.924,9.933,.178,stone)
       B(0,10.097,.144,17.882,.317,.583,cap)
       B(0,26.63,.091,18.037,.249,.56,cap)
       B(0,36.055,.104,17.979,.392,.479,cap)
       for(let j=-2;j<=2;j++){
          const X=j*3.227
          B(X,12.467,.193,3.101,13.374,.304,stone)
          for(let y of [10.839,14.957,19.031,23.104,27.511,31.386]){
             B(X,y+1.378,.398,2.296,2.874,.171,clay)
             P(X,y+1.404,.516,2.094,2.577,0x263236)
             B(X,y+.039,.466,2.47,.115,.408,cap)
             B(X,y+1.361,.541,.126,2.711,.114,cap)
             if(near){
                B(X,y+1.959,.562,2.152,.077,.113,bronze)
                for(let s of S)P(X+s*.514,y+1.978,.608,.771,1.101,0x485250)
             }
          }
       }
       // Stand the nave lancets proud of the sandstone panel at .345.
       lancet(-5.949,2.546,.367,2.744,3.328,2.783,false)
       lancet(5.922,2.532,.367,2.691,3.367,2.774,false)
       B(0,3.291,.271,8.331,6.317,.369,red)
       B(0,4.327,.519,7.373,.66,.302,shade)
       mark(5,0,4.333,.701,4.764,.386)
       for(let i=-1;i<=1;i++){
          const x=i*2.191
          B(x,2.137,.514,2.062,3.611,.203,oak)
          P(x,2.413,.649,1.756,2.629,0x352727)
          B(x,2.151,.673,.065,3.501,.064,bronze)
          if(near)for(let s of S)B(x+s*.178,1.901,.738,.036,.751,.073,brass)
       }
       B(0,3.918,1.031,7.744,.118,1.448,bronze)
       B(0,3.769,1.711,7.817,.245,.184,0x392827)
       mark(6,0,3.79,1.829,2.523,.143)
       for(let s of S){
          pier(s*3.953,.179,.34,.662,9.513,.925,stone)
          R(s*3.338,5.583,.412,s*3.343,4.002,1.597,.029,bronze,7)
       }
    }
    function standards(){
       for(let s of S){
          const x=s*5.824,y=8.785
          R(x,y,.081,x,13.518,5.527,.044,iron,7)
          turn(x,13.49,5.514,.113,.078,.164,8,brass)
          let g=new T.PlaneGeometry(1,1,11,7)
          const attr=g.attributes,b=s===1?194:2
          for(let i=0;i<=11;i++)for(let j=0;j<=7;j++){
             const u=i/11,t=j/7,d=(13.194-1.884*t-y)
             const fold=.471*sin(8.156*u-t)+.168*sin(19.72*u+3*t)
             attr.position.setXYZ(j*12+i,x-2.267*u+u*.143*cos(d*1.775),
                y+d-u*(1.663+fold*.537)-.458*u*t,.091+1.15*d+.963*u+.874*fold*u)
             attr.uv.setXY(j*12+i,(261+316*u)/768,1-(b+184*t)/512)
          }
          g.computeVertexNormals();k.add(g,a.words);g.dispose()
       }
    }
    function seams(){
       const h=12.593,w=14.146
       for(let s of S){
          for(let i=0;i<38;i++){
             const z=-1.672-i*1.082
             B(s*w*.5,25.651,z,hypot(w,h),.044,.078,0x49695b,0,0,-s*atan2(h,w))
          }
          for(let z of [-17.491,-34.671]){
             const x=s*9.232
             B(x,24.167,z,1.534,2.54,2.811,0x4b695f)
             B(x,25.521,z,1.841,.173,3.025,copper)
          }
       }
       R(0,31.896,-1.147,0,31.896,-42.839,.166,copper,8)
    }
    k.phases(nave,steeple,northLantern)
    if(!far){
       k.phases(doors,roseFront)
       G(clock,0,.097,0,()=>k.phases(clockSide))
       G(-15.149,0,-4.174,-H,()=>k.phases(clockSide))
       G(clock,0,-8.383,PI,()=>k.phases(function westFace(){clockSide(true)}))
       G(-7.523,0,-4.173,H,()=>k.phases(function northFace(){clockSide(true)}))
       G(south,0,-25.53,-H,()=>k.phases(sideBays))
       G(-13.974,0,-51.724,-H,()=>k.phases(house))
       if(near)k.phases(standards,seams)
    }
    k.phases(function finished55(){q.dispose();for(let g of pieces.values())g.dispose()})
 }

 // The 550 Madison and Fifth Avenue frontages share one reflected-glass
 // pass. It remains independent of the retail lettering and room palettes.
 function fifthGlazing(k){
  if(k.shared.fifthGlazing)return k.shared.fifthGlazing
  const {T}=k
  const shop=new T.MeshStandardMaterial({color:0x6f909c,roughness:.161,metalness:.11,transparent:true,depthWrite:false,opacity:.159})
  shop.userData.shopGlass=true
  shop.onBeforeCompile=s=>{
   window.CityLocalGlass?.(k,s,true)
   k.night?.emission(s)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 R=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
     float a=atan(R.z,R.x),b=floor(a*7.);
     vec2 q=vec2(a,asin(clamp(R.y,-1.,1.)))*vec2(25.,11.);
     float panes=step(.31,fract(q.x))*step(.37,fract(q.y));
     vec3 opposite=mix(vec3(.327,.302,.252),vec3(.043,.062,.068),panes);
     float top=.241+.592*fract(sin(b*42.)*17.);
     vec3 sky=mix(opposite,vec3(.44,.63,.753),smoothstep(top-.03,top,R.y));
     #ifdef CITY_LOCAL_GLASS
       vec3 N=inverseTransformDirection(normal,viewMatrix);
       vec3 W=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
       vec2 slope=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/max(.085,dot(R,N));
       sky=mirrorVista(W,N,slope,sky,sky,.91);
     #endif
     #ifdef CITY_INTERIOR
       sky=nxOutside(sky);
     #endif
     outgoingLight+=sky;
     diffuseColor.a=.124+.435*pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),1.6);
     #include <opaque_fragment>`)
  }
  return k.shared.fifthGlazing=shop
 }
 window.CityFifthGlazing=fifthGlazing
 function palette(k){
  if(k.shared.fifthNorth)return k.shared.fifthNorth
  const {T}=k
  // A jump to the far end of Fifth may interrupt lettering. The next
  // block resumes the same row before its sign material is ever used.
  let board,pending
  function startSigns(){
   let next=0,paint
   const map=k.tex(1024,1024,c=>{
    c.textAlign='center';c.textBaseline='middle'
    paint=(name,i)=>{
    const x=i%4*256,y=(i>>2)*64
    c.font=name==='Cartier'?'italic 51px Georgia':name==='NIKE'?'italic 900 44px Arial':name==='TIFFANY & CO.'?'bold 29px Georgia':'bold 27px Georgia'
    if(/^(?:UNI|QLO|ユニ|クロ)$/.test(name))c.font='900 58px Arial'
    if(name==='TISSOT')c.font='900 46px Arial'
    if(name==='660'||name==='655'||name==='663'||name==='724'||name==='720')c.font='48px Arial'
    if(name==='FERRAGAMO')c.font='37px Arial'
    if(name==='ROLEX')c.font='bold 49px Georgia'
    if(name==='665'||name==='712'||name==='717')c.font='53px Georgia'
    if(name==='BVLGARI')c.font='bold 44px Times New Roman'
    if(name==='Chopard')c.font='italic 46px Georgia'
    if(name==='CHANEL'||name==='ZEGNA')c.font='bold 44px Arial'
    if(name==='MIKIMOTO')c.font='37px Georgia'
    if(name==='AMAN')c.font='43px Georgia'
    if(name==='PRADA'){
       c.font='bold 51px Georgia'
       c.strokeStyle='#ffedcc';c.lineWidth=4.5;c.strokeText(name,x+128,y+31,221)
       c.fillStyle='#252322';c.fillText(name,x+128,y+31,221)
       return
    }
    c.fillStyle=/^(660|655|FERRAGAMO)$/.test(name)?'#383435':/^(?:UNI|QLO|ユニ|クロ|TISSOT)$/.test(name)?'#ffffff':'#fff2cf'
    c.fillText(name,x+128,y+35,/^(?:UNI|QLO|ユニ|クロ)$/.test(name)?115:242)
    }
   },true)
   pending=()=>{
      for(let i=0;i<4&&next<literals.length;i++,next++)paint(literals[next],next)
      if(next<literals.length)return
      map.needsUpdate=true
      board=new T.MeshBasicMaterial({map,alphaTest:.24,color:0xffdfa0,side:T.DoubleSide})
      board.userData.noShadow=true
      k.prepare?.queueTexture?.(map)
      pending=null
   }
  }
  function lettering(){
    if(board){k.prepare?.queueTexture?.(board.map);return}
    if(!pending)startSigns()
    pending()
    if(pending)k.phases(lettering)
  }
  const glow=new T.MeshBasicMaterial({color:0xffe3ac})
  const shop=fifthGlazing(k)
  // Recesses use a physical repeat per bay. Profile and floor information
  // are packed into u,v to preserve a single batch across the whole block.
  const matrix=new T.MeshStandardMaterial({vertexColors:true,roughness:.504})
  matrix.name='Fifth Avenue • northern elevations'
  matrix.onBeforeCompile=s=>{
   window.CityLocalGlass?.(k,s,true)
   k.night?.rooms(s)
   const bay='varying vec2 vBay;\nflat varying float northLot;\n'
   s.vertexShader=bay+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    northLot=floor(1.83*dot(position.xz,normal.xz)+.5);
    vBay=uv;`)
   s.fragmentShader=bay+s.fragmentShader.replace('#include <opaque_fragment>',`
    float style=floor(vBay.x/128.);
    vec2 coord=vec2(mod(vBay.x,128.),vBay.y);
    vec2 cell=floor(coord),q=fract(coord),d=abs(q-.5);
    vec2 aa=min(vec2(.12),fwidth(coord)*.75+.0005);
    float RND=fract(sin(dot(cell,vec2(.527,46.32)))*1342.321);
    float tower=step(4.5,style)*(1.-step(7.5,style));
    float black=1.-step(.4,abs(style-7.));
    float narrow=1.-step(.4,abs(style-3.));
    float course=fract(coord.y*(style>8.5?11.:5.));
    float seam=(1.-smoothstep(.005,.016+aa.y*4.,course))*(1.-smoothstep(.003,.045,aa.y));
    float blk=fract(coord.x*1.5+floor(coord.y*5.)*.5);
    seam=max(seam,(1.-smoothstep(.001,.012+aa.x,blk))*(1.-smoothstep(.005,.09,aa.x)));
    outgoingLight*=1.-.272*seam;
    vec2 extent=mix(vec2(.302-.054*narrow,.338+.068*narrow),vec2(.484,.408+.078*black),tower);
    if(style>8.5)extent=vec2(.128,.313);
    if(style>9.5)extent=vec2(.443,.414);
    float gap=max(d.x-extent.x,d.y-extent.y);
    float px=max(aa.x,aa.y);
    // Deliberately faint coursing, staining below sill corners and relief.
    float closeStone=(1.-tower)*(1.-smoothstep(.016,.067,px));
    vec2 cut=floor(vec2(coord.x*1.5+floor(coord.y*5.)*.5,coord.y*5.));
    float ashlar=fract(sin(dot(cut,vec2(1.895,41.053)))*3176.313);
    float runoff=1.-smoothstep(.006,.056,abs(d.x-extent.x));
    float wash=1.-smoothstep(.0,.145,d.y-extent.y);
    float grain=fract(sin(dot(floor(coord*121.),vec2(8.131,19.835)))*5839.);
    outgoingLight*=1.+closeStone*((ashlar-.5)*.063+(grain-.5)*.067-.16*wash*runoff*step(.0,.5-q.y));
    float hood=1.-smoothstep(.015,.024+px,abs(d.y-extent.y-.031));
    float lintel=1.-smoothstep(.027,.04+px,d.x-extent.x);
    outgoingLight*=1.+closeStone*lintel*(.148*hood-.31*(1.-smoothstep(.017,.053+px,abs(d.y-extent.y-.007))));
    vec3 frame=mix(vec3(.29,.273,.222),vec3(.073,.079,.086),tower);
    #ifdef CITY_INTERIOR
      frame=nxOutside(frame);
    #endif
    float crown=(1.-smoothstep(.012,.031+px,abs(gap)))*(1.-tower);
    outgoingLight=mix(outgoingLight,frame,crown*.61);
    vec3 R=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
    float b=floor(atan(R.x,R.z)*12.);
    float bright=smoothstep(-.01,.02,R.y-.02-.42*fract(sin(b*31.)*143.));
    vec3 reflected=mix(vec3(.026,.036,.048),mix(vec3(.295,.454,.59),vec3(.06,.115,.183),clamp(R.y*1.21,0.,1.)),bright);
    #ifdef CITY_LOCAL_GLASS
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec3 W=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
      vec2 slope=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/max(.079,dot(N,R));
      reflected=mirrorVista(W,N,slope,reflected,reflected,.867);
    #endif
    float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
    vec3 pane=mix(vec3(.018,.025,.038),reflected,.216+.423*tower+.212*grazing*grazing);
    pane*=mix(vec3(1.),vec3(.445,.373,.339),black);
    pane*=.741+.293*RND;
    pane=mix(pane,vec3(.437,.254,.106),.52*step(.968,RND)*(1.-black*.843));
    float curtain=step(.478,RND)*(1.-tower)*smoothstep(1.356-RND,1.396-RND,q.y);
    pane=mix(pane,vec3(.207,.212,.21),curtain*.54);
    float bar=min(d.x,d.y);
    if(style<.5||abs(style-4.)<.5){
      bar=min(abs(d.x-.111),min(d.y,abs(d.y-.212)));
      pane*=1.-.169*step(.202,d.y);
    }
    if(tower>.5)bar=abs(d.y-.414);
    if(style>9.5)bar=min(abs(d.x-.132),min(abs(d.y-.248),d.y));
    if(black>.5)bar=min(.5-d.x,abs(d.y-.413));
    float lines=(1.-smoothstep(.008,.018+px,bar))*(1.-smoothstep(.029,.119,px));
    #ifdef CITY_INTERIOR
      if(nxCycle.y>.0||nxCycle.x>.0){
        vec3 suite=nxRecess(vec3(coord,32768.+northLot+style*14.),
                  normal*mat3(viewMatrix),normalize(vViewPosition)*mat3(viewMatrix),
                  .34+.61*tower,.776*grazing,fwidth(coord));
        pane=nxOutside(pane)+suite*(.932-.31*black)*(1.-.42*curtain);
      }
    #endif
    pane=mix(pane,vec3(.031,.029,.027),lines*.879);
    pane*=.72+.28*smoothstep(-.002,.044+px,-gap);
    outgoingLight=mix(outgoingLight,pane,1.-smoothstep(-px,px,gap));
    #include <opaque_fragment>`)
  }
  return k.shared.fifthNorth={matrix,lettering,get signage(){
    if(!board&&!pending)startSigns()
    while(pending)pending()
    return board
  },glow,shop}
 }
 // The pale fabric under the commercial shed is pierced on both faces.
 // The two grids move against one another in parallax. Integrate each
 // perforation at the pixel scale and keep the slower beat as distance
 // grows, rather than sampling an unfiltered high-frequency alpha map.
 const canopyUprights=[
   [-10.34,-147.03,1],[-10.34,-143.572,1],[-10.34,-134.373,1],
   [-10.34,-122.713,1],[-10.34,-119.151,1],[-10.34,-115.181,0],
   [-16.819,-115.181,0],[-29.65,-115.181,0],[-38.705,-115.181,0],
   [-45.347,-115.181,0],[-51.753,-115.181,0]
 ]
 function pradaCover(T,k){
    const screen=new T.MeshStandardMaterial({color:0xbad19f,roughness:.93})
    screen.name='720 Fifth · two woven screens'
    screen.onBeforeCompile=s=>{
      const tag='varying vec2 shedUV;\n'
      s.vertexShader=tag+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshedUV=uv;')
      s.fragmentShader=tag+`
       float pdPore(vec2 st){
          vec2 pix=max(fwidth(st),vec2(.001));
          vec2 q=abs(fract(st)-.5);
          float d=length(max(q-vec2(.109,.205),0.));
          float aa=min(.258,.48*max(pix.x,pix.y));
          return mix(1.-smoothstep(.224-aa,.224+aa,d),.496,
             smoothstep(.26,.72,max(pix.x,pix.y)));
       }
       float pdEdge(float gap,float width,float aa){
         return 1.-smoothstep(max(0.,width-aa),width+aa,gap);
       }
      `+s.fragmentShader.replace('#include <opaque_fragment>',`
      {
        vec3 N=inverseTransformDirection(normal,viewMatrix);
        vec3 V=normalize(vViewPosition)*mat3(viewMatrix);
        vec2 r=vec2(dot(V.xz,vec2(N.z,-N.x)),V.y)/max(.19,dot(V,N));
        vec2 q=shedUV;
        vec2 front=q*vec2(4.005,3.306);
        vec2 back=(q-r*.276)*vec2(4.161,3.318);
        vec2 beat=back-front;
        float a=pdPore(front),b=pdPore(back);
        vec2 dw=max(fwidth(q),vec2(.002));
        float night=0.;
        #ifdef CITY_INTERIOR
           night=nxCycle.x;
        #endif
        vec2 pitch=vec2(2.326,2.05);
        vec2 inner=q-r*.411;
        vec2 pos=mod(inner,pitch)-.5*pitch;
        vec2 dist=.5*pitch-abs(pos);
        float aa=.68*max(dw.x,dw.y);
        float upright=pdEdge(dist.x,.044,dw.x*.69);
        float plank=pdEdge(dist.y,.05,dw.y*.69);
        float diag=pdEdge(abs(dist.x-.281*dist.y),.021,aa*.841);
        float lattice=max(max(upright,plank),diag*.65);
        float seam=pdEdge(.5-abs(fract(.5*q.x/pitch.x)-.5),.004,dw.x*.188);
        float interference=cos(6.283185*beat.x)*.081+cos(6.283185*beat.y)*.064;
        float weave=.39*a+.31*b+.337*a*b;
        float grain=(1.-smoothstep(.12,.81,aa));
        float clarity=(.35+.3*weave)*grain;
        float shear=1.-abs(dot(V,N));
        vec3 fabric=outgoingLight*vec3(1.011,.988,1.046);
        fabric*=1.08-.45*weave+interference;
        fabric*=1.-seam*.36*grain-.118*lattice;
        fabric+=vec3(.026,.036,.027)*(.71+shear-.86*weave)*(1.-night);
        vec3 panel=mix(fabric,vec3(.135,.172,.103)*(.83-.412*weave+interference),night);
        panel+=lattice*clarity*vec3(.144,.168,.133)*(.174+night);
        // Rectangular fluorescents run perpendicular to the street. Their
        // ends align in frontal views and separate into dashes in oblique
        // views. Calibrating in the panel plane avoids a glowing overlay.
        vec2 rc=r*.391,p=pos-rc*.416;
        float t=clamp(dot(p,rc)/max(.0001,dot(rc,rc)),0.,1.);
        float d=length(p-t*rc);
        float glow=1./(1.+d*d*39.);
        float bulb=pdEdge(d,.037,aa*.649);
        vec3 light=vec3(1.,.997,.832)*(.102+1.733*night)*(.47+.53*weave);
        outgoingLight=panel+light*(glow*(.201+.221*night)+bulb*1.241*grain);
      }
      #include <opaque_fragment>`)
      k.night?.emission(s)
    }
    return screen
 }
 // The city footprint export caught this corner between the demolition
 // of the old office block and enclosure of the replacement at 665 Fifth.
 // Lay out from the neighboring survey edges. Use a separate local plate
 // so the public data and the three registered BINs stay untouched.
 const rxLot={west:16.45,north:138.675,w:25.174,d:37.816}
 const rxOutline=[
   [16.45,142.655],[16.773,141.02],[17.645,139.854],[18.962,138.972],
   [20.43,138.675],[54.266,138.675],[54.266,166.396],[47.304,166.396],
   [47.304,163.844],[16.45,163.844]
 ]
 // Wall panels are actual sawteeth. Each pane sees a different street
 // reflection. Keep the light moving over the brushed apron and marble
 // using the same camera-dependent environment at both detail levels.
 function pleatFinish(k){
   const T=k.T,mat=new T.MeshStandardMaterial({roughness:.337,metalness:.128,color:0xafa99d})
   mat.name='665 Fifth · folded glass and bronze'
   mat.onBeforeCompile=s=>{
     const tag='varying vec2 rxUV;\n'
     s.vertexShader=tag+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrxUV=uv;')
     s.fragmentShader=tag+`
       float rxMineral(vec2 p){
         vec2 a=floor(p),f=fract(p);
         vec4 n=dot(a,vec2(4.5167,61.386))+vec4(0.,4.5167,61.386,65.9027);
         vec4 k=fract(sin(n)*1739.91);
         f=f*f*(3.-2.*f);
         return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);
       }
       `+s.fragmentShader.replace('#include <opaque_fragment>',`
       {
         vec3 N=inverseTransformDirection(normal,viewMatrix);
         vec3 E=normalize(vViewPosition)*mat3(viewMatrix);
         vec3 W=cameraPosition-vViewPosition*mat3(viewMatrix);
         float glancing=pow(clamp(1.-dot(N,E),0.,1.),3.);
         vec3 R=reflect(-E,N);
         vec2 d=max(fwidth(rxUV),vec2(.0001));
         float hd=1.-smoothstep(.14,.52,d.x);
         vec3 sky=mix(vec3(.71,.807,.911),vec3(.163,.314,.596),max(0.,R.y));
         vec3 fallback=mix(vec3(.088,.086,.087),sky,smoothstep(.04,.46,R.y));
         vec3 at=fallback;
         #ifdef CITY_LOCAL_GLASS
           vec2 slope=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/max(.1,dot(N,R));
           at=mirrorVista(W,N,slope,sky,fallback,.908);
         #endif
         float night=0.;
         #ifdef CITY_INTERIOR
           at=nxOutside(at);
           night=nxCycle.x;
         #endif
         if(rxUV.x>64.){
           // Fascia panels use true metre UVs. Machined scallops and
           // vertical seams remain stable as the viewer steps back.
           vec2 st=rxUV-vec2(128.,0.);
           float u=st.x*17.53;
           float thin=1.-smoothstep(.18,.49,d.x*17.53);
           float wave=.5-.5*cos(6.283185*u);
           float rib=pow(wave,6.)*thin;
           float stripe=.36+.41*abs(fract(st.x*.403)-.5)+.049*cos(st.y*2.3);
           float streak=.5+.5*cos(dot(E,N)*6.+st.x*1.18);
           float occlude=smoothstep(.02,.29,4.427-st.y);
           float seam=1.-smoothstep(.0,.005+.512*d.x,abs(fract(st.x*.674+.5)-.5));
           vec3 bronze=vec3(.591,.293,.133);
           vec3 sculpt=bronze*(stripe+rib*.52+.28*streak)*(.39+outgoingLight);
           sculpt+=at*(.102+.312*glancing+.29*rib)*vec3(1.,.838,.659);
           sculpt+=vec3(1.,.684,.334)*(.298+night*.672)*exp(-2.467*max(0.,4.495-st.y));
           if(rxUV.x>192.){
             vec2 P=st-vec2(128.,0.);
             P=mat2(2.319,1.111,-1.713,2.931)*P;
             float base=rxMineral(P*.75),grain=rxMineral(P*4.+base);
             float cloud=rxMineral(P*1.442+base*2.84+grain*.46);
             float vein=1.-smoothstep(.0,.018+d.x*1.173,abs(cloud-.418));
             float thinVein=1.-smoothstep(.0,.008+d.x,abs(cloud-.496));
             float stone=grain*.58+cloud*.31+base*.46;
             vec3 emerald=vec3(.004,.012,.011)+vec3(.019,.046,.036)*stone;
             emerald+=vec3(.046,.061,.049)*(vein+.57*thinVein)*(1.-smoothstep(.003,.062,d.x));
             sculpt=emerald*(.41+outgoingLight)+at*(.072+.342*glancing);
             occlude=.44+.56*smoothstep(-.137,.264,st.y);
           }
           outgoingLight=sculpt*(1.-.456*seam*hd)*(.69+.31*occlude);
         }else{
           vec2 cell=floor(rxUV),q=fract(rxUV);
           vec2 border=.5-abs(q-.5);
           vec2 edge=1.-smoothstep(vec2(.003,.004),vec2(.012,.008)+d*.74,border);
           float facing=step(.5,abs(N.x+N.z));
           float rnd=fract(sin(dot(floor(cell*vec2(.25,1.)),vec2(4.779,7.914)))*933.79);
           float louvre=step(29.,rxUV.y)+step(24.,rxUV.y)*step(rxUV.y,26.);
           float blind=smoothstep(.51,.98,rnd)*smoothstep(.22+.46*rnd,.26+.5*rnd,q.y);
           float sill=(1.-smoothstep(.138,.172+d.y*.8,q.y));
           float led=1.-smoothstep(.001,.008+d.y,abs(q.y-.864));
           vec3 office=mix(vec3(.013,.021,.033),vec3(.281,.267,.24),blind);
           office+=vec3(.22,.17,.103)*led*hd*step(.26,rnd);
           office=mix(office,vec3(.131,.169,.185),sill*.89);
           office=mix(office,vec3(.481,.578,.642)*(.63+.43*facing),louvre*.95);
           vec3 pane=mix(office,at*vec3(.849,.933,.991),.69+.177*glancing-.46*louvre);
           #ifdef CITY_INTERIOR
             if(nxCycle.x>.001||nxCycle.y>.001){
               vec3 suite=nxRecess(vec3(rxUV,32667.+facing),N,E,.97,.63*glancing,d);
               pane=mix(pane,nxOutside(office)+at*.73+suite*(1.-sill)*(1.-louvre),nxCycle.y);
             }
           #endif
           float rail=(.74+.26*hd)*edge.x;
           vec3 mill=outgoingLight*.61+at*.196;
           pane=mix(pane,vec3(.032,.038,.044),edge.y*hd);
           outgoingLight=mix(pane,mill,rail*.91)+outgoingLight*.078;
         }
       }
       #include <opaque_fragment>`)
     window.CityLocalGlass?.(k,s,true)
     k.night?.rooms(s)
   }
   return mat
 }
 function render(k,b,lod,z0,buildings){
  const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,far=lod===2,m=palette(k),decks=window.CityLandmarkRoofs?.(k,lod,true)
  let idNow
  const M=new T.Matrix4(),V=(x,y,z)=>new T.Vector3(x,y,z),quad=new T.PlaneGeometry()
  const roomShader=near&&window.CityShopDepth?.(k)
  const pane=new T.PlaneGeometry()
  pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
  function interior(x,lo,hi,z,w,room){
    if(!roomShader)return
    roomShader.userData.encode(pane,x,lo,hi,w,0,room)
    k.add(pane,roomShader,M.makeScale(w,hi-lo,1).setPosition(x,(hi+lo)*.5,z))
  }
  const orb=new T.SphereGeometry(1,7,4),gown=new T.CylinderGeometry(.164,.34,.953,11)
  const commonY=k.height?.(b.x,b.z)||0,C=cos(b.ry),D=sin(b.ry)
  function ground(x,z){
   return k.height?k.height(b.x+x*C+(z-z0)*D,b.z+(z-z0)*C-x*D)-commonY:0
  }
  // The retail floor continues around corners. Window centers follow the
  // changing sidewalk separately from the level lintels and upper floors.
  function wing(w,dy,top,kind,id,hand){
    const club=kind==='club',model=kind==='glass'||kind==='slate'
    const facade=kind==='bronze'?0x4d433e:club?0xa18e79:swatches[styles[kind]]
    const mull=model?0x4a5557:kind==='paris'?0x25232b:0x504338
    const plain=kind==='deco'||club,awning=kind==='paris'||id===1035053||id===1034830
    const n=max(1,Math.round(w/(club?4.87:model?4.33:3.687))),bay=w/n
    const lo=min(dy(-w*.5),dy(w*.5))-.62
    B(0,(top+lo)*.5,.053,w,top-lo,.182,facade)
    B(0,top-.112,.147,w,.219,.264,mull)
    if(w<1.147)return
    const h=max(2.16,min(4.159,top-.751)),base=h-.12
    const door=n>3?Math.floor(n*.472):n>2?1:-1
    const seed=id%473
    for(let i=0;i<n;i++){
      const x=(i+.5)*bay-w*.5,j=hand>0?i:n-1-i,y=dy(x),entry=j===door,loading=j===n-1&&n>5
      const d=entry?min(2.991,bay-.24):bay*(model?.936:plain?.644:.794)
      const start=entry||loading?y-.331:y+(plain?.623:.342),high=base-start
      B(x,(y+lo)*.5+.092,.158,bay-.014,y-lo+.21,.241,grit)
      B(x,(start+base)*.5,.202,d,high,.089,loading?graphite:0x29333b)
      B(x,base+.092,.269,d+.077,.16,.246,mull)
      if(!near)continue
      const store={x,w:d,h:high,j:model?8:plain?3:1,seed:seed+j*3,entrySide:0}
      if(!loading)interior(x,start+.014,base-.061,.263,d-.09,store)
      for(let s of S){
        B(x+s*(d/2-.027),(base+start)*.5,.277,.072,high,.191,mull)
        if(plain)B(x+s*(d*.5+.121),(base+start)*.5,.253,.148,high+.231,.296,facade)
      }
      if(loading){
        for(let k=0;k<26;k++)B(x,start+.202+(high-.329)*k/26,.261,d-.106,.037,.044,0x515659)
        B(x,start+.222,.283,d-.091,.148,.092,0x646662)
        B(x-d*.327,start+1.448,.301,.084,.447,.087,rails)
        continue
      }
      if(entry){
        for(let s of S){
          B(x+s*.047,(y+base)*.5,.34,.068,base-y,.111,mull)
          B(x+s*.192,y+1.277,.426,.042,.842,.032,rails)
          for(let a of S)B(x+s*.192,y+1.277+a*.376,.394,.045,.042,.117,mull)
        }
        B(x,y+2.761,.348,d-.139,.088,.133,mull)
        B(x,y+.031,.317,d-.071,.121,.181,rails)
        B(x,base+.126,.604,d+.312,.219,1.057,mull)
        B(x,base+.002,.637,d-.207,.03,.299,m.glow)
      }else{
        B(x,start-.082,.284,d+.203,.174,.329,club?buff:mull)
        P(x,base-.017,.297,d-.158,.048,m.glow)
        B(x,base-.899,.288,d-.104,.048,.075,mull)
        B(x,(base+start)*.5,.295,.052,high,.073,mull)
        if(plain){
          for(let u of S)B(x+u*d*.297,start+.496,.321,.026,1.018,.047,mull)
          B(x,start+.994,.337,d-.11,.057,.073,mull)
          for(let j=0;j<5;j++)P(x,(base+top)*.5+j*.103-.194,.163,d-.028,.044,dark)
        }else if((i+seed)%3!==0){
          const q=x+sin(seed*1.31+i)*d*.227
          B(q,start+.381,.334,.772,.755,.129,stone)
          B(q,start+.886,.366,.533,.262,.083,(j+seed)%2?0x9e6a43:0x52443c)
          for(let a of S)R(q+a*.174,start+.992,.361,q+a*.051,start+1.147,.362,.017,bronze,5)
        }
        if(awning){
          B(x,base-.209,.762,d+.14,.093,1.18,0x28252b,0,.315)
          B(x,base-.506,1.296,d+.151,.232,.113,0x2e2a2e)
        }
      }
      P(x,(start+base)*.5,.41,d-.106,high-.046,m.shop)
    }
    if(near&&plain){
      const count=Math.floor((top-lo)/.527)
      for(let i=0;i<count;i++)P(0,top-.261-i*.527,.151,w-.021,.017,0x655a4e)
    }
  }
  // The KPF lobby portals span three structural bays. Instead of a shallow
  // display case their setbacks expose the return walls and revolving drum.
  function office660(w,dy,Ht,s){
    m.pearl||=new T.MeshStandardMaterial({color:0xe3e2da,emissive:0x6b665e,roughness:.513})
    const y=dy(0),top=Ht-y,pitch=w/3,finish=m.pearl,fog=0xbcbebc,hue=0x536572
    const metal=0x7d7971,steel=0x353e46,wood=0x6c4930
    G(0,y,0,0,()=>{
     B(0,top*.5,-6.982,w+.22,top+.2,.662,0x897d6b)
     B(0,top-.098,-3.227,w+.171,.177,7.267,finish)
     B(0,-.478,-3.042,w+.407,1.324,7.353,0xaba69c)
     B(0,.173,.486,w+.319,.084,.777,fog)
     for(let j=0;j<3;j++){
       const u=(j-1)*pitch
       const bright=finish
       B(u,(top+2.898)*.5,-4.297,pitch-.025,top-2.793,.147,bright)
       if(near){
         B(u,3.129,-4.076,pitch-.026,.112,.537,0xbdb6a8)
         B(u,5.941,-4.232,pitch-.026,.06,.106,0x9c9487)
         B(u,5.998,-4.192,pitch-.021,.026,.094,cream)
         for(let a of S){
           B(u+a*(pitch*.5-.052),top*.5,-4.167,.034,top-.17,.103,fog)
           for(let k=0;k<3;k++){
            const z=-.861-k*1.228
            B(u+a*1.45,top-.191,z,.466,.036,.369,m.glow)
           }
         }
         B(u,2.942,-3.915,pitch-.061,.051,.236,m.glow)
       }
       B(u,1.714,-5.283,pitch-.053,3.103,.077,wood)
       const room={x:0,w:w-.388,h:2.898,j:8,seed:s<0?117:913,entrySide:0}
       interior(u,.206,2.894,-5.199,pitch-.177,room)
       if(j===1){
         label('660',0,4.484,-4.158,7.658,1.933)
         label('FIFTH AVENUE',0,3.587,-4.155,2.992,.677)
         B(0,3.502,-4.199,3.094,.494,.046,0x554f46)
         R(0,2.942,-3.78,0,3.115,-3.78,1.715,metal,24)
         R(0,.178,-3.78,0,.234,-3.78,1.683,0x958d80,24)
         R(0,.238,-3.78,0,2.942,-3.78,.082,steel,8)
         for(let a=0;a<4;a++)G(0,0,-3.78,a*H+.331,()=>{
           B(.761,1.581,0,1.529,2.622,.029,m.shop)
           B(1.54,1.573,0,.079,2.693,.081,metal)
           for(let h of [.337,2.851])B(.811,h,0,1.52,.072,.087,metal)
           B(.886,1.184,.064,1.179,.041,.027,bronze)
         })
         if(near)for(let u of S)for(let j=0;j<10;j++){
           const a=(j-4.5)*.194+(u===1?H:-H)
           G(1.628*sin(a),0,-3.78+1.628*cos(a),a,()=>{
             P(0,1.586,0,.327,2.631,m.shop)
             if(!j||j===9)B(0,1.598,.022,.08,2.622,.073,metal)
           })
         }
       }else{
         for(let q of [-1,0,1]){
           const x=u+q*pitch/3
           P(x,1.58,-3.828,pitch/3-.069,2.783,m.shop)
           B(x-pitch/6,1.595,-3.824,.054,2.802,.088,metal)
           B(x,.301,-3.819,pitch/3-.017,.119,.13,metal)
           if(near&&q){
             for(let h of [.943,1.827])B(x, h,-3.733,.063,.052,.186,bronze)
             B(x,1.387,-3.631,.049,.967,.057,metal)
           }
         }
         P(u,(top+3.241)*.5,-.073,pitch-.876,top-3.298,m.shop)
         B(u,3.254,-.055,pitch-.861,.061,.067,hue)
         B(u,(top+3.21)*.5,-.036,.053,top-3.29,.131,metal)
       }
     }
     for(let a of S){
       B(a*w*.5,top*.5,-3.321,.228,top+.061,6.961,finish)
       for(let u of [pitch*.5,w*.5-.081]){
         const x=a*u
         B(x,top*.5,-.175,.893,top+.29,.759,steel)
         for(let t of S)B(x+t*.248,top*.5,.196,.497,top+.171,.119,hue,t*.232)
         B(x,top*.5,.201,.041,top+.11,.086,0x253441)
         B(x,.082,.151,.981,.381,.449,0x92928b)
       }
     }
     B(0,top-.067,.185,w+.577,.166,.39,hue)
     B(0,top-.158,.204,w+.519,.039,.307,0x26313b)
    })
  }
  function uniqlo(x,y,z,h){
    for(let s of S){
      const u=x+s*h*.537
      B(u,y,z,h,h,.108,0xce1018)
      label(s<0?'ユニ':'UNI',u,y+h*.214,z+.074,h*1.89,h*.485)
      label(s<0?'クロ':'QLO',u,y-h*.219,z+.076,h*1.907,h*.474)
    }
  }
  function tissot(w,dy,top){
    const ink=0x17181b,steel=0xbbc0bb,red=0xb72e30,y=dy(0)
    B(0,(top-.58)*.5,.148,w,top+.58,.361,ink)
    for(let x of S){
      B(x*(w/2-.104),top*.5,.389,.137,top+.173,.203,0x3d4140)
      B(x*1.062,1.769+y,.431,.133,3.578,.189,steel)
    }
    interior(0,y+.075,y+3.496,.362,w-.661,{x:0,w:w-.62,h:3.563,j:8,seed:557,entrySide:0})
    P(0,1.821+y,.489,w-.391,3.445,m.shop)
    for(let s of S){
      B(s*.048,1.791+y,.571,.041,3.491,.097,bronze)
      if(near){
        B(s*.187,1.369+y,.644,.051,.923,.074,steel)
        B(s*1.756,.52+y,.518,.889,1.178,.49,red)
        jewel(s*1.756,.607,1.151+y,rails,2)
      }
    }
    for(let h of [4.079+y,9.793]){
      label('TISSOT',.119,h,.393,3.578,.642)
      B(-1.365,h,.394,.401,.398,.046,red)
      for(let s of S)B(-1.363,h,.426,.076,.317,.027,m.glow,0,0,s===1?H:0)
    }
    B(0,6.902,.371,w-.65,4.511,.101,0x34354a)
    if(near){
      for(let j=0;j<17;j++){
        const q=j-8
        B(.084*q,6.941+.251*q,.466,3.042,.213,.029,j<6?0x862734:j<10?0xce3435:0x3e6774,0,0,-.159)
      }
      G(0,6.908,.48,0,()=>{
        B(0,0,.065,.833,3.655,.107,ink,0,0,-.239)
        R(0,0,.077,0,0,.182,1.226,rails,42)
        R(0,0,.186,0,0,.245,1.102,0x223245,42)
        for(let q=0;q<12;q++){
          const a=q*PI/6
          B(.887*sin(a),.887*cos(a),.258,.066,.212,.033,cream,0,0,-a)
        }
        for(let [a,length] of [[-.87,.781],[.934,.538]])B(.5*length*sin(a),.5*length*cos(a),.297,.065,length,.024,cream,0,0,-a)
        R(0,0,.286,0,0,.337,.076,red,9)
      })
    }
  }
  function glass660(w,dy,top,brand,count,entry=-1){
    const uni=brand==='UNIQLO',zara=brand==='ZARA',fashion=brand==='ABERCROMBIE & FITCH'
    const shell=uni?0xb7bab5:fashion?0x574638:zara?0xcfcac0:0x525d63,metal=uni?0x949b9a:fashion?0x483833:0x333c41
    const n=count,pitch=w/n,level=top*.493
    const swatch=uni?[0xb32132,0xf8eed9,0x866b59,0x384352,0x6b7866]:[0x493524,0x9f6c49,0x687066,0x8c9381,0xbeb093]
    B(0,(top-1.131)*.5,.021,w,top+1.395,.163,shell)
    for(let j=0;j<n;j++){
      const x=(j+.5)*pitch-w/2,y=dy(x),door=j===entry,width=pitch-.111
      const floor=y+(door?-.159:.256),hi=level-.22
      const r=Math.floor(j/3),roomWidth=Math.min(3,n-r*3)*pitch
      const seed=151+r*29+brand.length,roomX=r*3*pitch-w*.5+roomWidth*.5
      P(x,(floor+hi)*.5,.136,width,hi-floor,swatch[(2*j+1)%5])
      interior(x,floor,hi,.156,width,{x:roomX,w:roomWidth-.126,h:hi,j:fashion||uni||zara?1:8,seed,entrySide:0})
      B(x,(floor+hi)*.5,.122,width+.048,hi-floor,.013,0x383b36)
      B(x,y-.188,.23,pitch-.011,.934,.532,door?rails:metal)
      B(x,level,.213,pitch-.01,.282,.356,shell)
      B(x,top-.093,.226,pitch-.008,.166,.512,metal)
      for(let a of S)B(x+a*(pitch*.5-.024),(top+y)*.5,.333,.038,top-y+.292,.197,metal)
      if(door){
        B(x,y-.127,.411,width-.206,.312,.344,0x9a9690)
        B(x,y+3.339,.473,width-.163,.178,.409,shell)
        for(let s of S){
          B(x+s*(width*.5-.168),y+1.567,.442,.152,3.507,.357,shell)
          B(x+s*.046,y+1.632,.512,.056,3.292,.106,metal)
          B(x+s*.259,y+1.162,.589,.052,1.166,.113,rails)
        }
      }else{
        if(near){
          B(x,y+.229,.384,width-.142,.172,.547,uni?0xc7c7c3:0x9b8d72)
          B(x,hi-.059,.396,width-.286,.068,.453,m.glow)
          for(let q of pitch>4.1?[-1,1]:[0]){
            G(x+q*.817,y-.089,.406,sin(seed+q)*.412,()=>garment(0,0,swatch[(j+q+1)%5]))
          }
          for(let a of S)B(x+a*(width*.5-.14),(floor+hi)*.5,.421,.051,hi-floor,.327,metal)
        }
      }
      P(x,(floor+hi)*.5,.647,width+.002,hi-floor,m.shop)
      const y0=level+.139,y1=top-.176
      const sheathed=(fashion||zara)&&door
      const upperMaterial=sheathed?0xb9aa97:fashion?0x7f5a42:zara?0x363339:0x434746
      B(x,(y1+y0)*.5,.141,width+.017,y1-y0,.048,upperMaterial)
      if(!sheathed){
        if(fashion||zara){
          if(near)for(let k=0;k<14;k++)B(x+width*(k-6.5)/14,(y1+y0)*.5,.171,.094,y1-y0-.105,.056,fashion?0x684732:0x26262b)
        }else{
          G(0,y0,0,0,()=>interior(x,0,y1-y0,.188,width-.036,{x:roomX,w:roomWidth-.117,h:y1-y0,j:1,seed:seed+1382,entrySide:0}))
          if(near&&j%2===0){
            G(x,y0-.13,.421,-.333,()=>garment(0,0,swatch[(j+2)%5]))
            B(x,y0+.072,.366,width-.031,.131,.579,rails)
          }
        }
        P(x,(y1+y0)*.5,.661,width,y1-y0,m.shop)
        B(x,(y1+y0)*.5,.595,.044,y1-y0,.186,metal)
      }
      if(near)B(x,level-.166,.442,width-.034,.069,.207,0x52534e)
      if(door&&(fashion||zara)){
        const W=min(width-.322,5.441)
        B(x,6.588,.216,W+.207,1.373,.074,fashion?0x3c2e24:0x201e1e)
        label(brand,x,6.598,.278,W,fashion?1.162:1.747)
        B(x,y+3.418,.988,width-.087,.119,1.403,metal)
        B(x,y+3.312,.966,width-.19,.048,1.06,m.glow)
      }
    }
    if(uni)uniqlo(entry<0?0:pitch*(.5+entry-n/2),6.791,.718,1.366)
  }
  function wall660(w,dy,top){
    const ivory=0xe5e3db,step=w/6
    B(0,(top-1.187)*.5,.153,w,top+1.219,.389,ivory)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*step,y=dy(x),d=step-.756
      const y1=4.844,y2=6.148,y3=9.202
      const tone=[0xd14038,0x753834,0x262e35,0x9e8563,0x464733,0xaa3032][i]
      B(x,(y1+y)*.5,.363,d,y1-y,.067,0x3e3734)
      B(x,(y3+y2)*.5,.369,d,y3-y2,.064,tone)
      B(x,y-.238,.396,d,.713,.209,rails)
      if(!near)continue
      interior(x,y+.196,y1,.406,d-.074,{x:Math.sign(x)*step*1.5,w:3*step-.717,h:y1,j:1,seed:1291+Math.floor(i/3),entrySide:0})
      for(let a of S)B(x+a*d*.5,(y1+y)*.5,.498,.041,y1-y,.226,0x5f6267)
      B(x,y+.262,.528,d-.132,.206,.339,ivory)
      B(x,y1-.079,.513,d-.127,.062,.241,m.glow)
      G(x,y+.007,.543,.319,()=>garment(0,0,tone))
      P(x,(y1+y+.198)*.5,.759,d-.068,y1-y-.199,m.shop)
      // Color-blocked campaign panel with individual plaster figures.
      B(x,(y2+y3)*.5,.417,d-.124,y3-y2-.116,.032,0xe5dfd4)
      B(x-.238,(y2+y3)*.5,.46,d-.789,y3-y2-.279,.043,tone)
      G(x+.212,y2+.068,.538,-.279,()=>garment(0,0,[0x202833,0xdad1bf,0xab8475,0x9b3131,0xd7cbae,0x253134][i]))
      B(x+d*.306,y2+.373,.751,d*.252,.355,.028,0xca1a1b)
      P(x,(y3+y2)*.5,.784,d-.075,y3-y2-.079,m.shop)
      for(let j=0;j<13;j++)P(x+(j-6)*step/13,5.236,.358,.009,.684,0xb2ae9d)
    }
  }
  function watchmaker(level){
    const {west,north,w:W,d:D}=rxLot
    const anthracite=0x282722,shadow=0x181e20,tin=0xb5b2a7,warm=0xb68851
    const smoked=0x353a3d,bronze=0x805d39,ivory=0xe7d7b8,brass=0xdebb7c,verde=0x143a2f
    const radius=3.98,deck=4.47,gallery=19.48
    const floors=[
      // slab, left, north, east, south, first and last storey
      [35.784,0,0,D,W,4,8],
      [53.826,0,.128,30.927,W,8,12],
      [88.336,3.245,.211,30.927,W-.185,12,20],
      [113.362,3.245,1.886,25.871,W-.215,20,26],
      [128.18,3.245,1.886,25.871,W-3.312,26,29],
      [142.933,3.245,1.886,25.871,W-3.312,29,32]
    ]
    const dy=(x,z)=>ground(west+x,north+z)-level
    const surface=m.watchGlass??=pleatFinish(k)
    const satin=m.watchBrass??=new T.MeshStandardMaterial({
        color:0xc7a66e,roughness:.26,metalness:.38,emissive:0x34220e,emissiveIntensity:.41})
    const lit=m.watchLight??=new T.MeshBasicMaterial({color:new T.Color(1.993,1.464,.797)})
    lit.userData.noShadow=true
    const cloth=m.watchWood??=new T.MeshStandardMaterial({
        color:0xc5925d,roughness:.51,emissive:0xb3672d,emissiveIntensity:.517})
    const opal=m.watchStone??=new T.MeshStandardMaterial({
        color:0xf5e5ca,roughness:.68,emissive:0xe0a962,emissiveIntensity:.446})
    const mint=m.watchJade??=new T.MeshStandardMaterial({
        color:0x28564b,roughness:.294,metalness:.16,emissive:0x214338,emissiveIntensity:.49})
    function sheet(x,z,X,Z,y,Y,u,U,v,V,mat=surface){
       const dx=X-x,dz=Z-z,l=hypot(dx,dz)
       if(!l||Y<=y)return
       const uv=quad.attributes.uv
       for(let i=0;i<4;i++)uv.setXY(i,i%2?U:u,i<2?V:v)
       M.makeRotationY(atan2(-dz,dx)).scale(new T.Vector3(l,Y-y,1))
       k.add(quad,mat,M.setPosition((x+X)*.5,(y+Y)*.5,(z+Z)*.5))
    }
    function crease(span,lo,hi,j,l,clear=false){
       const n=Math.round(span/1.5),pitch=span/n
       if(far){
         sheet(0,0,span,0,lo,hi,0,n,j,l)
         return
       }
       for(let i=0;i<n;i++){
         const a=pitch*i,b=a+pitch-.162,c=pitch*(i+1),z=.548,y=lo+.028
         // The shorter, nearly perpendicular fins and the broader panes
         // should never share a normal. Narrow returns face west at 53rd.
         sheet(a,0,b,z,lo,hi,i,i+.867,j,l,clear?m.shop:surface)
         sheet(b,z,c,0,lo,hi,i+.867,i+1,j,l,clear?m.shop:surface)
         if(clear||j===4||near){
            B(b,(hi+y)*.5,z+.014,clear?.081:.055,hi-y,.066,clear?tin:0x989994)
            if(clear){
              B(b-.059,(hi+y)*.5,z*.46,.061,hi-y,.558,smoked)
              if(near)B(b+.045,(hi+y)*.5,z-.136,.017,hi-y,.326,tin)
            }
         }
         if(clear&&near){
            const a1=atan2(-z,b-a),mid=(a+b)*.5
            B(mid,lo+.277,z*.5,hypot(z,b-a),.603,.081,0x625844,a1)
            B(mid,lo+.606,z*.5,hypot(z,b-a),.041,.082,satin,a1)
            B(mid,hi-.09,z*.5,hypot(z,b-a),.188,.092,smoked,a1)
         }
       }
    }
    function sides(x,z,X,Z,lo,hi,j,l){
       G(x,0,z,-H,()=>crease(Z-z,lo,hi,j,l))
       G(X,0,z,PI,()=>crease(X-x,lo,hi,j,l))
       G(x,0,Z,0,()=>crease(X-x,lo,hi,j,l))
       G(X,0,Z,H,()=>crease(Z-z,lo,hi,j,l))
    }
    function ledge(x,z,X,Z,y,first){
       const mid=(x+X)*.5,center=(z+Z)*.5
       B(mid,y-.19,center,X-x+.902,.382,Z-z+.902,0x999b97)
       if(far)return
       B(mid,y+.056,center,X-x+.301,.081,Z-z+.301,0x545754)
       if(!first||!near)return
       const plant=(x,z,a,w)=>{
          G(x,y,z,a,()=>{
             B(0,.383,0,w,.58,1.013,tin)
             B(0,.693,0,w-.064,.066,.905,shadow)
             B(0,.939,0,w-.328,.488,.835,0x344626)
             const green=[0x496029,0x6a773e,0x3c5537,0x526535]
             for(let n=0;n<w/.738;n++){
                egg((n+.5)*.738-w*.5,1.146,-.126*sin(n*4),.518,.36+.14*cos(n*5),.436,green[n%4])
             }
          })
       }
       plant(X-2,4.51,0,2.83);plant(X-2,Z-5.21,0,3.48)
       for(let j=0;j<=10;j++){
          R(X-.426,y+.082,z+.403+j*(Z-z-.806)/10,X-.426,y+1.31,z+.403+j*(Z-z-.806)/10,.025,smoked,5)
       }
       R(X-.426,y+1.31,z+.403,X-.426,y+1.31,Z-.403,.031,smoked,6)
       P(X-.426,y+.757,(z+Z)*.5,Z-z-.807,1.087,m.shop,H)
    }
    let lower=gallery
    for(const [hi,x,z,X,Z,j,l] of floors){
       const lo=lower
       k.phases(function curtain665(){
          sides(x,z,X,Z,lo,hi,j,l)
          ledge(x,z,X,Z,hi,j===4)
       })
       lower=hi
    }
    // The bottom of the sawtooth wall is held off a radiused arcade.
    // Leave the atrium physically open behind its glass. The setback of
    // the mezzanine makes the stair visible from across the avenue.
    function volume(){
       if(far){
          sides(0,0,D,W,0,gallery,0,4)
          return
       }
       B(D*.5,deck+.186,W*.5,D+.979,.372,W+.979,0x6e6456)
       B(D*.5,deck+.011,W*.5,D+.924,.085,W+.924,anthracite)
       B(D*.5,gallery-.15,W*.5,D+.884,.299,W+.884,smoked)
       B(D*.5,gallery-.307,W*.5,D+.232,.14,W+.232,cloth)
       B(D*.5+6.523,(deck+gallery)*.5,W*.5+3.392,D-13.134,gallery-deck-.048,W-6.794,0x63635c)
       B(D*.5,(deck+gallery)*.5,W-.096,D,.001+gallery-deck,.186,0x918c83)
       B(D-.077,(deck+gallery)*.5,W*.5,.156,.003+gallery-deck,W,0x777a78)
       B(12.967,11.763,W*.5+3.447,.242,13.953,W-6.926,opal)
       B(D*.5+6.357,11.764,6.782,D-12.904,13.95,.264,cloth)
       G(0,0,0,-H,()=>crease(W,deck+.016,gallery,1,4,true))
       G(D,0,0,PI,()=>crease(D,deck+.016,gallery,1,4,true))
       G(0,0,W,0,()=>crease(D,deck+.016,gallery,1,4))
       G(D,0,W,H,()=>crease(W,deck+.016,gallery,1,4))
       for(const x of [1.265,11.279,20.322,29.564]){
          R(x,deck+.281,1.397,x,gallery-.146,1.397,.298,opal,12)
       }
       for(let i=1;i<4;i++){
          R(1.265,deck+.321,1.376+i*6.971,1.265,gallery-.133,1.376+i*6.971,.304,opal,12)
       }
       for(let i=0;i<3;i++){
          const y=4.968+i*4.541
          B(D*.5+2.488,y,3.322,D-5.651,.436,6.173,ivory)
          B(D*.5+2.488,y+.157,.184,D-5.627,.116,.096,satin)
          B(10.739,y,13.022,4.731,.429,22.587,cloth)
          B(8.344,y+.076,13.022,.093,.222,22.484,satin)
          if(!near)continue
          B(D*.5+2.488,y-.243,.689,D-5.785,.027,.095,lit)
          B(8.669,y-.258,13.022,.106,.037,22.416,lit)
          for(let n=0;n<13;n++){
             B(6.127+n*2.448,y+1.976,4.289,.043,3.82,1.338,bronze)
             B(6.213+n*2.447,y+.963,1.695,1.486,.833,.484,i%2?warm:mint)
             B(6.213+n*2.447,y+1.387,1.695,1.494,.043,.508,opal)
          }
       }
    }
    k.phases(volume)
    function crown(x,y,z,w,mat){
       const h=w*.739
       for(let i=-2;i<=2;i++){
          const u=x+i*w*.208,v=y+h*(1.-.056*i*i)
          R(x+i*w*.107,y,z,u,v,z,w*.032,mat,6)
          egg(u,v,z,w*.053,w*.054,w*.035,mat)
       }
       B(x,y+h*.127,z,w*.551,h*.254,w*.041,mat)
       B(x,y-h*.07,z,w*.482,h*.066,w*.045,mat)
    }
    // Original dial artwork. A single small sheet carries the scales,
    // enamel chapter rings, day aperture and radial-brushed metal fields.
    function watchFaces(){
       const map=k.tex(512,512,(c,w,h)=>{
          const span=PI*2,romans=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
          c.textAlign='center';c.textBaseline='middle'
          function disc(d,color,x=0,y=0){
             c.fillStyle=color;c.beginPath();c.arc(x,y,d,0,span);c.fill()
          }
          for(let n=0;n<4;n++){
             c.save();c.translate(128+256*(n%2),128+256*(n>>1))
             const ink=n===2?'#2f231c':n===0?'#f8efd0':'#fbf5eb'
             const hue=['#143960','#03523c','#ebdbb7','#34261c'][n]
             const rim=c.createLinearGradient(-84,-99,101,97)
             for(let t of [0,.24,.43,.53,.64,.83,1])rim.addColorStop(t,t===.53||t===.24?'#fff2ce':t===.64?'#8d6738':'#c29345')
             disc(125,rim);disc(116,hue)
             for(let j=0;j<112;j++){
                const a=j/112*span
                c.fillStyle='rgba(255,249,218,'+(.017+.13*(.5+.5*cos(3*a+.59*n))+.038*cos(a*35))+')'
                c.beginPath();c.moveTo(0,0);c.arc(0,0,115,a,a+.05625);c.fill()
             }
             c.save()
             for(let j=0;j<60;j++){
                c.fillStyle=ink;c.fillRect(-1,-112,2,j%5?6:9)
                if(j%5===0){
                   if(n!==2){
                      c.fillStyle='#181613';c.fillRect(-5,-99,10,22)
                      c.fillStyle='#d2a252';c.fillRect(-4,-99,8,21)
                      c.fillStyle=ink;c.fillRect(-2,-98,4,18)
                   }else{
                      c.font='bold 17px Georgia';c.fillText(romans[j/5],0,-90,38)
                   }
                }
                c.rotate(PI/30)
             }
             c.restore()
             if(n===3){
               for(let j of [-1,0,1]){
                  const x=41*j,y=52-33*abs(j)
                  disc(22,'#c49858',x,y);disc(20,'#272624',x,y)
                  c.fillStyle=ink;c.fillRect(x-1,y-15,2,18);disc(2,ink,x,y)
               }
             }else{
               c.font='7px Arial';c.fillStyle=ink;c.fillText('O Y S T E R',0,38)
               c.fillText('P E R P E T U A L',0,48)
               c.fillStyle='#b8a072';c.fillRect(49,-9,24,18)
               c.fillStyle='#f9efda';c.fillRect(50,-8,22,16)
               c.fillStyle='#121519';c.font='bold 13px Arial';c.fillText('24',61,1)
             }
             c.font='bold 14px Georgia';c.fillStyle=ink;c.fillText('ROLEX',0,-37)
             for(let i=-2;i<=2;i++){
                c.save();c.translate(0,-51);c.rotate(i*.298);c.fillRect(-1,-10,2,10);disc(1.47,ink,0,-10);c.restore()
             }
             c.restore()
          }
       })
       const face=new T.MeshBasicMaterial({map,alphaTest:.31,color:new T.Color(1.136,1.043,.88)})
       face.userData.noShadow=true
       return face
    }
    function engraved(x,y,z,r,variant){
       const u=(variant%2)*.5,v=.5*(1-(variant>>1))
       const uv=quad.attributes.uv
       for(let i=0;i<4;i++)uv.setXY(i,u+(i%2?.5:0),v+(i<2?.5:0))
       k.add(quad,m.dials665??=watchFaces(),M.makeScale(r*2,r*2,1).setPosition(x,y,z))
    }
    function dial(x,y,z,r,variant){
       const rim=variant%3===1?tin:satin
       R(x,y,z-.127*r,x,y,z,r,rim,near?32:12)
       if(!near)return
       engraved(x,y,z+.009*r,r,variant)
       const bright=variant===2?anthracite:lit
       const angle=variant===1?-1:1
       for(let i of [-1,1]){
          const l=i<0?.517:.739,a=i*1.064*angle
          B(x+.5*l*r*sin(a),y+.5*l*r*cos(a),z+(.077+i*.016)*r,.052*r,l*r,.019*r,rim,0,0,-a)
          B(x+.55*l*r*sin(a),y+.55*l*r*cos(a),z+(.089+i*.016)*r,.027*r,l*r*.849,.011*r,bright,0,0,-a)
       }
       const t=2.667+variant*.407
       B(x+.287*r*sin(t),y+.287*r*cos(t),z+.115*r,.01*r,1.099*r,.014*r,rim,0,0,-t)
       R(x,y,z+.023*r,x,y,z+.136*r,.043*r,rim,7)
    }
    if(near)k.phases(function atrium(){
       // Bright shop hall. A broad curved stair rises behind the first
       // bay. The cylindrical reveal returns into the opaque service wall.
       for(let i=0;i<29;i++){
          const a=i*.108,y=5.069+i*.164
          const x=4.318+2.283*cos(a),z=19.108+2.283*sin(a)
          B(x,y,z,2.237,.219,.404,ivory,-a)
          B(x+1.091*cos(a),y+.117,z+1.091*sin(a),.051,.049,.405,satin,-a)
          const at=t=>[4.318+3.391*cos(t),19.108+3.391*sin(t)]
          const [x1,z1]=at(a),[x2,z2]=at(a+.108)
          R(x1,y+1.025,z1,x2,y+1.189,z2,.046,satin,5)
          if(i%3===1)R(x1,y,z1,x1,y+1.036,z1,.036,satin,6)
       }
       R(4.318,4.911,19.108,4.318,18.972,19.108,1.302,cloth,23)
       G(8.117,0,9.035,-H,()=>{
          B(0,12.94,0,7.64,10.849,.218,cloth)
          for(let i=-9;i<=9;i++)B(.39*i,12.94,.163,.194,10.773,.179,opal)
          B(0,12.589,.302,6.152,8.29,.108,mint)
          dial(0,12.976,.653,2.347,1)
          label('ROLEX',0,9.609,.395,2.531,.557)
       })
       G(8.109,0,19.315,-H,()=>{
          B(0,14.104,0,10.713,8.755,.19,opal)
          crown(0,13.644,.324,2.15,satin)
          label('ROLEX',0,12.944,.168,4.886,1.19)
       })
       for(let i=0;i<15;i++)B(6.621,19.011,1.684+i*1.545,9.318,.049,.045,lit)
       for(let i=0;i<11;i++){
          const a=i*2*PI/11,x=4.255+2.197*sin(a),z=5.471+2.197*cos(a),l=2.872+.523*i
          R(x,19.112,z,x,18.879-l,z,.019,satin,4)
          R(x,18.968-l,z,x,16.656-l,z,.105,lit,6)
       }
    })
    // Opaque backing, jewelled frames and individual clock faces behind
    // a separate clear cover. Nothing extends into the public walking lane.
    function showcase(x,y,z,index){
       const green=index%2===1
       B(x,y,z-.354,1.766,1.284,.088,green?mint:opal)
       B(x,y,z-.266,1.623,1.156,.076,green?0x2a5951:0xd0be94)
       for(const s of S){
         B(x+s*.819,y,z-.181,.117,1.314,.487,satin)
         B(x,y+s*.605,z-.189,1.763,.113,.498,satin)
       }
       if(!near)return
       for(const s of S){
          B(x+s*.744,y,z-.173,.035,1.095,.449,opal)
          B(x,y+s*.523,z-.131,1.49,.017,.251,lit)
       }
       const ticket=index%4,spot=ticket%2?-.221:.233
       // Dark miniatures flank large brushed-enamel dials. Keep their
       // bracelets and the labels clear of the physical cover glass.
       dial(x+spot,y+.045,z-.103,.391,ticket)
       const side=spot>0?-1:1
       for(let i=0;i<2;i++){
          const u=x+side*(.337+.224*i),v=y-.232+.135*i
          const metal=(i+index)%2?satin:tin
          B(u,y-.449,z-.103,.202,.141,.192,green?opal:mint)
          B(u,y-.378,z-.103,.197,.013,.186,metal)
          B(u,y-.307+.064*i,z-.119,.107,.151+.128*i,.121,green?mint:tin)
          B(u,v,z-.098,.081,.192,.106,metal)
          for(let a of [-2,-1,1,2]){
             B(u,v+Math.sign(a)*.039+.021*a,z-.041,.099,.017,.036,metal)
             B(u,v+Math.sign(a)*.039+.021*a,z-.021,.042,.017,.012,i?tin:satin)
          }
          R(u,v,z-.087,u,v,z-.014,.057,metal,10)
          engraved(u,v,z-.01,.055,(index+i+1)%4)
          B(u+.061,v,z-.032,.014,.021,.022,metal)
          B(u,y-.446,z+.002,.116,.049,.027,metal)
          B(u,y-.446,z+.019,.077,.008,.008,shadow)
       }
       for(let s of S){
          B(x+s*.755,y,z+.072,.031,1.019,.037,warm)
          B(x,y+s*.552,z+.064,1.472,.017,.061,satin)
       }
       P(x,y,z+.042,1.491,1.076,m.shop)
    }
    function front(span,start,end,Y,arcade,split,displays){
       const center=(start+end)*.5,w=end-start
       B(center,1.678,-1.125,w,5.846,.396,shadow)
       B(center,deck-.134,-.423,w,.283,1.259,bronze)
       B(center,deck-.292,-.202,w-.084,.022,.057,lit)
       function trim(l,r,stop){
          const h=Y((l+r)*.5)
          sheet(l,-.431,r,-.431,-1.138,stop,256+l,256+r,-1.138-h,stop-h)
          B((l+r)*.5,stop-.017,-.395,r-l,.061,.102,satin)
          B((l+r)*.5,h+.021,-.297,r-l,.046,.336,anthracite)
       }
       const [a,b]=split,door=(a+b)*.5,g=Y(door)
       const suites=[[start,a],[b,end]]
       for(let i=0;i<2;i++){
          const [l,r]=suites[i],p=(l+r)*.5
          if(r-l<.5)continue
          const y=Y(p)+.904
          trim(l,r,y)
          sheet(l,-.567,r,-.567,y,deck-.111,128+l,128+r,y,deck-.111)
          B(p,y+.021,-.515,r-l,.043,.234,satin)
          for(let j=0;j<displays[i];j++){
             const x=l+(j+.5)*(r-l)/displays[i]
             showcase(x,y+.673,-.126,i+j+(arcade?1:2))
          }
          if(!arcade||i===1){
             label('ROLEX',p,3.485,-.438,2.281,.471)
             if(near)crown(p,3.788,-.414,.495,satin)
          }
       }
       const width=b-a,h=4.022-g
       deep(door,g,4.023,width,8,665,-.831)
       B(door,4.218,-.434,width,.382,.975,satin)
       B(door,g-.216,-.518,width+.062,.368,1.325,smoked)
       for(let s of S){
          B(door+s*width*.487,g+h*.5,-.4,.161,h,.884,satin)
          B(door+s*width*.371,g+h*.5,-.763,width*.21,h,.058,0x534a39)
          B(door+s*width*.366,g+h*.5,-.731,width*.153,h-.292,.054,mint)
          if(near)B(door+s*width*.435,g+h*.487,-.682,.031,h-.426,.031,lit)
       }
       if(near){
          B(door,g+.014,-.182,width-.096,.098,.546,anthracite)
          B(door,g+.065,-.137,2.454,.011,.392,0x35291d)
          for(let i=-5;i<=5;i++)B(door+.216*i,4.011,-.433,.036,.029,.672,i%2?brass:lit)
          portal(door,2.412,g+.047,satin,3.147,-.192,false)
          for(let s of S){
             const u=door+s*.335
             R(u,g+.783,.04,u,g+1.962,.04,.026,satin,7)
             for(let y of [g+.866,g+1.884])R(u,y,.04,u,y,-.178,.022,satin,6)
             B(door+s*.612,g+.182,-.157,1.172,.254,.071,bronze)
             B(door+s*.612,g+.306,-.11,1.173,.029,.035,satin)
             B(door+s*width*.463,g+1.564,.021,.048,3.117,.042,satin)
             B(door+s*width*.376,g+1.649,-.453,.316,.414,.051,satin)
             B(door+s*width*.376,g+1.652,-.418,.261,.373,.03,verde)
             for(let j=0;j<4;j++)B(door+s*width*.376,g+1.716-j*.032,-.399,.176-.014*j,.008,.012,ivory)
          }
          for(let s of S){
             B(door+s*1.279,g+.732,-.119,.281,1.422,.253,anthracite)
             B(door+s*1.279,g+1.467,-.119,.259,.063,.251,satin)
          }
          if(!arcade)crown(door,3.338,-.289,.719,lit)
          else label('665',door,3.661,-.114,1.456,.523)
          trueWindow(door,width-.161,g+.02,4.068,satin,2,-.279)
       }
       if(arcade){
          // Three opaque service bays recede toward the neighboring tower.
          for(let i=0;i<3;i++){
             const n=start/3,x=(i+.5)*n,y=Y(x)
             B(x,1.672,-.657,n-.019,5.681,1.17,0x6b685f)
             B(x,(4.107+y)*.5,-.054,n-.146,4.11-y,.066,i?smoked:0x49453c)
             if(!near)continue
             for(let j=1;j<=17;j++)B(x,y+(4.015-y)*j/18,-.013,n-.233,.036,.051,0x7c766e)
          }
       }else{
          const x=(end+span)*.5,u=span-end
          B(x,1.718,-1.237,u,5.993,.149,cloth)
          for(let i=0;i<3;i++){
            const t=end+u*(i+.5)/3
            B(t,(deck+.106)*.5,-.809,u/3-.048,deck-.343,.106,i===1?ivory:opal)
            if(near)B(t,.633,-.518,u/3-.276,1.114,.323,satin)
          }
          trueWindow(x,u,-.413,deck-.106,tin,3,-.209)
       }
    }
    if(!far){
      k.phases(function welcome665(){
         G(0,0,0,-H,()=>front(W,radius,20.787,x=>dy(0,x),false,[9.327,13.867],[2,3]))
      },function street53(){
         G(D,0,0,PI,()=>front(D,6.676,D-radius,x=>dy(D-x,0),true,[13.819,19.301],[3,5]))
      },function round665(){
         const n=near?16:7
         for(let i=0;i<n;i++){
            const a=H*i/n,q=H*(i+1)/n
            const x=t=>radius-(radius+.003)*cos(t),z=t=>radius-(radius+.003)*sin(t)
            const u=radius*a,v=radius*q
            const edge=(t,h)=>[x(t)+h*cos(t),z(t)+h*sin(t)]
            const seg=(d,l,h,key)=>{
               const [ax,az]=edge(q,d),[bx,bz]=edge(a,d)
               sheet(ax,az,bx,bz,l,h,key+v,key+u,l,h)
            }
            seg(.568,.966,deck-.089,128)
            seg(.436,-1.123,.971,256)
            const [X,Z]=edge(a,.387),[U,V]=edge(q,.387)
            R(X,.962,Z,U,.962,V,.039,satin,5)
            R(X,4.217,Z,U,4.217,V,.033,lit,5)
         }
         G(radius,0,radius,-PI*.75,()=>{
            B(0,1.821,radius-1.232,3.772,2.336,.186,mint)
            // In the radius frame, the positive normal points northwest.
            label('ROLEX',0,3.142,radius-.488,2.785,.584)
            crown(0,3.508,radius-.421,.677,satin)
         })
         B(3.041,1.628,3.023,2.053,5.493,2.049,shadow)
         B(D-.726,1.648,W*.5,D*.038,5.584,W+.022,smoked)
         B(D*.5,1.657,W-.526,D,5.583,1.016,smoked)
         B(D-3.476,2.111,W+1.31,6.947,6.613,2.601,smoked)
      })
    }
  }
  // 655 Fifth. The north and south parcels have separate roof surveys,
  // but the street elevations and cornice read as one continuous building.
  function ferragamo(level){
    const south=199.24,north=163.84,front=16.457,edge=55.863
    const terrazzo=0xd1cabe,cap=0xbaa994,milk=0xeee9db,alu=0x85807d,patina=0x7ca49a,iron=0x38302b
    const lo=4.271,hi=5.93,top=8.969,wall=10.878
    const cherry=0xae142b,suede=0xbf7656,purse=[0x55241d,0xd89b76,0xb72f41,0x272727,0x635b37]
    function banner(x,y,us){
      const s=us?-1:1
      R(x,y,.558,x+s*.329,y+3.113,3.144,.038,alu,7)
      B(x,y,.553,.163,.357,.28,iron)
      if(!near)return
      egg(x+s*.329,y+3.115,3.144,.079,.079,.079,gilt)
      const point=(u,v)=>{
         const h=3.034-1.163*v,d=.44*sin(7.5*u-1.993*v)+.23*cos(15*u-v*3.67)+.09*sin(u*21+4*v)
         return [x+s*.106*h-1.336*u+.052*d*u,y+h-u*(1.573+.145*v+.297*d),.558+.831*h+u*(.805+.713*d)]
      }
      const put=(a,b,c,d,col)=>{
        const g=new T.PlaneGeometry(1,1,1,1),arr=g.attributes,i=g.index.array
        for(let [j,u,v]of [[0,a,b],[1,c,b],[2,a,d],[3,c,d]])arr.position.setXYZ(j,...point(u,v))
        g.computeVertexNormals();k.add(g,col)
        i.reverse();g.computeVertexNormals();k.add(g,col);g.dispose()
      }
      const h=us?13:6,w=us?11:12,white=0xf5f1e4
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
         const color=us?(j<7&&i<5?0x253560:j%2?white:cherry):i<4?0x146549:i<8?white:cherry
         put(i/w,j/h,(i+1)/w,(j+1)/h,color)
      }
      if(us)for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
         const [u,v,t]=point((i+.51+j%2*.5)*.075,(j+.43)*.0601)
         B(u,v,t,.033,.031,.036,white)
      }
    }
    function limestone(w,n,returning){
      const left=returning?-.193:.025,W=w+.208,d=W/n
      // Fifteen punched bays on the avenue. The floor spacing is
      // independent of the steps in the roof model behind this face.
      const y=22.987,body=24.222
      B(left+W*.5,y,.142,W,body,.211,terrazzo)
      facing(left+W*.5,y,.27,W,body,1,n,7)
      if(near)for(let j=0;j<=n;j++){
         const x=left+d*j,width=returning?.393:j%3?.283:.738
         B(x,y,.354,width,body,.228,j%3?terrazzo:0xc3bba9)
         if(!returning&&j%3===0)B(x-.26,y,.456,.057,body,.047,stone)
      }
      if(near)for(let j=1;j<=7;j++){
         const z=10.876+j*body/7
         B(left+W*.5,z,.404,W,.132,.25,cap)
      }
      for(let [Y,H,D,col]of [[35.186,.382,.651,cap],[35.413,.202,.831,grit],[35.529,.125,1.141,stone],[35.965,.813,.699,terrazzo],[36.371,.112,.851,cap]]){
         B(left+W*.5,Y,D*.472,W+.32,H,D,col)
      }
      if(near)for(let j=0;j<W/.559;j++)B(left+.169+.559*j,35.293,.739,.172,.36,.464,terrazzo)
    }
    function valise(x,y,z,w,col){
       B(x,y+w*.314,z,w,w*.562,w*.328,col)
       B(x,y+w*.457,z+w*.158,w*.941,w*.262,w*.065,col)
       B(x,y+w*.346,z+w*.207,w*.104,w*.059,w*.046,gilt)
       for(let d of S){
         B(x+d*.433*w,y+w*.442,z+w*.201,.034,.249*w,.016,bronze)
         R(x+d*.179*w,y+w*.609,z,x+d*.112*w,y+w*.815,z,.033*w,col,5)
       }
       R(x-.122*w,y+w*.819,z,x+.123*w,y+w*.819,z,.029*w,col,5)
    }
    // Overscale cutaway sandals sit behind the small bags in the two
    // street-facing cases. Layered profiles give the leather a turned edge.
    function shoe(x,y,red){
       const upper=red?0xe2a087:0x626e51,lining=red?0xb97461:0x3f4633
       const sole=red?0xb17e5f:0x6b5040
       function profile(points,z,thickness,c){
          const p=points.map(([u,v])=>new T.Vector2(u,v))
          const mesh=new T.BufferGeometry(),n=p.length,P=[],I=[]
          for(const t of [z,z+thickness])for(const v of p)P.push(x+v.x,y+v.y,t)
          const faces=T.ShapeUtils.triangulateShape(p,[])
          for(const [i,j,k]of faces)I.push(i+n,j+n,k+n,k,j,i)
          const flip=T.ShapeUtils.isClockWise(p)
          for(let i=0;i<n;i++){
             const a=flip?(i+1)%n:i,b=flip?i:(i+1)%n
             I.push(a,b,b+n,b+n,a+n,a)
          }
          mesh.setAttribute('position',new T.Float32BufferAttribute(P,3));mesh.setIndex(I)
          const flat=mesh.toNonIndexed()
          flat.computeVertexNormals();k.add(flat,c);flat.dispose();mesh.dispose()
       }
       const edge=[[-1.172,.311],[-1.044,.231],[-.716,.171],[-.491,.226],[-.313,.366],[.451,1.551],[.582,1.612],[.923,1.661]]
       profile([[.615,1.569],[.844,1.573],[.914,.143],[.808,.122],[.726,1.081],[.574,1.418]],.332,.164,sole)
       B(x+.86,y+.113,.414,.143,.068,.189,gilt)
       profile([...edge,...edge.slice().reverse().map(([u,v])=>[u,v+.088])],.303,.259,sole)
       profile([...edge.map(([u,v])=>[u,v+.082]),...edge.slice().reverse().map(([u,v])=>[u,v+.126])],.309,.239,0xeac297)
       profile([[-1.067,.301],[-1.09,.491],[-1.031,.674],[-.931,.772],[-.623,.857],[-.489,.968],[-.371,.42],[-.527,.243],[-.754,.227]],.331,.263,upper)
       profile([[.437,1.518],[.821,1.619],[.982,1.727],[.917,2.09],[.774,2.263],[.59,2.288],[.66,2.107],[.607,1.88],[.431,1.72]],.318,.256,lining)
       profile([[-.119,1.538],[.019,1.761],[.21,1.917],[.593,2.021],[.772,1.932],[.771,1.798],[.467,1.876],[.196,1.811]],.328,.276,upper)
       profile([[-.198,.666],[.261,.996],[.46,1.317],[.472,1.504],[.217,1.407],[-.128,.997],[-.331,.849]],.289,.321,upper)
       for(let [u,v,w,h]of [[.598,1.909,.226,.159],[.191,1.221,.245,.197]]){
          for(let s of S){
             B(x+u+s*w*.5,y+v,.634,.033,h,.024,gilt)
             B(x+u,y+v+s*h*.5,.639,w,.037,.025,gilt)
          }
          B(x+u,y+v,.651,w*.722,.018,.02,gilt,0,0,.139)
       }
    }
    function racks(a,b,j){
       const x=(a+b)*.5,w=b-a,h=top-hi
       for(let i=0;i<=3;i++){
          const u=a+w*i/3
          B(u,(hi+top)*.5,.315,.047,h,.124,iron)
       }
       for(let i=0;i<4;i++){
          const y=hi+.113+i*.714
          B(x,y,.348,w,.042,.298,bronze)
          B(x,y-.021,.433,w,.024,.048,m.glow)
          for(let n=0;n<3;n++){
             const u=a+w*(n+.5)/3
             const tone=purse[(j+2*i+3*n)%5]
             if(n!==2&&i!==1)valise(u,y+.024,.409,.496,tone)
             else{
               egg(u-.123,y+.119,.421,.216,.081,.068,tone)
               B(u+.142,y+.149,.434,.314,.097,.131,tone,0,0,.391)
               B(u+.268,y+.108,.454,.047,.166,.057,tone)
             }
          }
       }
    }
    // Each sill finds the local sidewalk. The stone fascia wraps the
    // corner at a constant elevation over the two window walls.
    function retail(w,dy,side){
      const left=side?-.29:.019,right=w+(side?-.034:.252)
      function fill(a,b,u,v,c,z=.429,d=.302){
         B((a+b)*.5,(u+v)*.5,z,b-a,v-u,d,c)
      }
      function lintel(a,b){
         const center=(a+b)*.5
         fill(a,b,lo,hi,stone,.586,.612)
         if(near){
           for(let j=1;j<(b-a)/1.862;j++)B(a+1.862*j,5.1,.901,.017,1.581,.023,cap)
           B(center,lo-.037,.601,b-a,.063,.638,alu)
           B(center+(side?.879:0),lo-.067,.617,b-a-(side?1.758:0),.041,.428,m.glow)
         }
      }
      function bay(a,b,y,z,n=2,offset=.801){
         const width=b-a,x=(a+b)*.5
         deep(x,y,z,width,1,379+Math.floor(x),.194)
         if(near){
            fill(a,b,z-.111,z-.047,m.glow,.496,.439)
            P(x,(y+z)*.5,offset,width,z-y,m.shop)
            for(let j=1;j<n;j++){
               const u=a+width*j/n
               B(u,(y+z)*.5,offset,.021,z-y,.027,patina)
            }
         }
         fill(a,b,y-.138,y,alu,.524,.583)
         if(y<2)fill(a,b,-1.49,y-.143,grit,.26,.474)
         for(let t of [a,b])B(t,(y+z)*.5,.462,.043,z-y,.702,alu)
      }
      fill(left+.048,right-.048,-1.5,wall,terrazzo,.048,.137)
      fill(left,right,top,wall,terrazzo,.291,.472)
      if(near){
         const count=Math.round(w/2.219)
         for(let i=1;i<count;i++)B(w*i/count,(top+wall)*.5,.537,.023,wall-top,.033,cap)
         B((right+left)*.5,9.94,.545,right-left,.018,.023,cap)
      }
      if(!side){
         const y=dy(2.11),door=25.847
         fill(left,3.771,-1.357,top,stone)
         fill(1.232,3.188,y,3.123,iron,.636,.17)
         if(near){portal(2.21,1.844,y,alu,2.738,.757);label('663',2.218,2.927,.783,1.793,.438)}
         for(let [a,b] of [[3.772,7.352],[7.909,13.324]]){
            const base=dy((a+b)*.5)
            fill(a,b,-1.28,base+.231,iron)
            fill(a,b,base+.228,top,cherry,.339,.092)
            if(near){
              label('FERRAGAMO',(a+b)*.5,4.137,.422,2.634,.661)
              P((a+b)*.5,(base+top)*.5,.553,b-a,top-base,m.shop)
              for(let i=0;i<3;i++)B(a+.283+i*(b-a)*.334,8.893,.503,.139,.065,.051,m.glow)
            }
         }
         fill(7.371,7.9,-1.501,top,terrazzo)
         fill(13.347,15.221,-1.535,top,stone)
         fill(19.163,23.356,-1.534,top,milk,.417,.622)
         if(near){
            for(let j=1;j<9;j++)B(21.257,j*.984,.741,4.179,.019,.025,cap)
            fill(20.198,22.342,1.391,2.125,iron,.751,.048)
            fill(20.286,22.252,1.462,2.051,m.glow,.796,.079)
            valise(21.271,1.484,.92,.602,cherry)
            label('FERRAGAMO',21.267,2.634,.761,2.853,.811)
         }
         lintel(15.19,right+.603)
         label('FERRAGAMO',26.42,5.092,.937,5.802,1.483)
         for(let [a,b]of [[15.244,19.171],[23.369,right+.44]]){
            const x=(a+b)*.5,y=dy(x)+.266
            bay(a,b,y,lo,b-a>5?6:2)
            bay(a,b,hi,top,b-a>5?6:2,.82)
            if(!near)continue
            if(a<18){
               B(x,y+.131,.533,b-a-.116,.233,.461,milk)
               G(0,y-.135,0,0,()=>{garment(x-.694,.48,cherry);garment(x+.623,.48,0xe7dbc7)})
               B(x,7.484,.349,2.201,2.89,.138,0x376281)
               G(x,5.493,0,0,()=>garment(0,.557,suede))
            }else{
               const base=dy(door)
               portal(door,2.498,base,bronze,3.18-base,.887)
               label('655',door,3.611,.833,1.643,.481)
               for(let i=0;i<2;i++){
                  const u=29.012+i*3.529,col=i?0xe5bfb0:0x768270
                  B(u,y+1.712,.277,2.725,3.403,.051,col)
                  B(u,y+.412,.537,2.594,.839,.478,i?0xbee3d4:0xd65039)
                  for(let j of S)valise(u+j*.497,y+.851,.52,j<0?.602:.445,purse[(i+3+j)%5])
                  shoe(u,y+.951,i)
               }
               B(26.252,7.438,.347,2.279,2.838,.108,0xb63041)
               G(26.223,5.473,0,0,()=>garment(0,.579,0xe1d5bd))

            }
         }

      }else{
         const logoEnd=14.717
         for(let [a,b] of [[left-.438,4.413],[5.521,8.62],[9.627,logoEnd]]){
            const base=dy((a+b)*.5)+.28
            bay(a,b,base,lo,2)
            bay(a,b,hi,top,2,.828)
            if(!near)continue
            if(a<1){
               const tint=0x92b5ad
               fill(a,b,base+.066,lo-.142,tint,.262,.077)
               fill(.631,3.697,base+.251,2.592,0xac2939,.347,.163)
               for(let j=0;j<3;j++){
                  const u=1.173+j*.957
                  fill(u-.391,u+.391,base+.023,1.072,milk,.554,.367)
                  valise(u,1.08,.537,.59,purse[2+j])
               }

            }else if(a<6){
               fill(a,b,base+.013,base+.239,suede,.461,.459)
               G(7.105,base-.157,.511,0,()=>{garment(-.686,0,0xb72733);garment(.498,0,0x424435)})
            }else{
               const ground=dy(12.329)
               portal(12.286,2.321,ground,bronze,3.198-ground,.762)
               B(12.189,7.412,.289,2.516,2.786,.101,0x6d5444)
               G(12.187,5.821,.553,0,()=>garment(0,0,0xe0b4a9))
            }
         }
         for(let [a,b]of [[4.415,5.489],[8.689,9.616],[logoEnd,17.484]])fill(a,b,-1.281,top,stone)
         lintel(left-.537,logoEnd+.062);label('FERRAGAMO',6.34,5.091,.938,5.831,1.463)
         // The remaining portion of E52 is a honed-stone service base
         // with an inset ribbon on the upper storey and egress at the east.
         fill(17.505,right,-1.373,top,stone,.356,.548)
         fill(17.559,31.646,hi+.102,top-.087,0x485854,.721,.097)
         if(near){
           const n=7
           for(let j=0;j<n;j++){
              const x=18.553+j*2.013
              fill(x-.972,x+.974,hi+.217,top-.172,j%3?0x88a49d:0xba9b7f,.782,.039)
              P(x,7.465,.828,1.976,2.784,m.shop)
              B(x,8.69,.827,1.792,.043,.042,m.glow)
           }
           for(let j=0;j<8;j++)B(17.523+j*2.301,1.879,.644,.017,5.476,.029,cap)
           for(let j=0;j<5;j++)B(24.932,.427+j*.913,.634,15.117,.021,.018,cap)
           B(25.691,4.736,.678,16.491,.111,.388,terrazzo)
         }
         for(let [u,n]of [[33.469,1],[36.817,2]]){
            const y=dy(u),w=n*1.567
            fill(u-w*.5,u+w*.5,y-.206,y+3.097,alu,.738,.198)
            if(!near)continue
            for(let j=0;j<n;j++){
               const x=u+1.567*(j+.5-n*.5)
               B(x,y+1.286,.85,1.392,2.633,.106,0x485555)
               B(x+.419,y+1.153,.924,.037,.969,.088,rails)
               B(x,y+2.893,.879,1.167,.287,.073,milk)
            }
         }
      }
      k.phases(function storeFlag(){
         if(side)banner(31.258,5.579,true)
         else banner(1.343,5.181,false)
      })
      if(near)k.phases(function leather(){
         if(side)racks(.543,4.311,2)
         else racks(27.667,34.473,1)
      })
    }
    const run=(a,z,yaw,w,side)=>{
       const dy=t=>ground(a+t*cos(yaw),z-t*sin(yaw))-level
       G(a,0,z,yaw,()=>k.phases(
          function limestoneBays(){limestone(w,side?17:15,side)},
          function displays(){retail(w,dy,side)}
       ))
    }
    // This outer glass joint projects a little beyond both surveyed walls.
    B(front-.527,4.645,south+.491,.533,8.84,.616,patina)
    B(front-.758,4.588,south+.712,.123,8.977,.102,alu)
    run(front,north,-H,south-north,false)
    run(front,south,-.00171,edge-front,true)
  }
  // The 2025 addition at 720 Fifth carries the grey concrete skin of
  // 724 around the corner. The two office blocks remain quite different.
  function prada(level){
    const cement=0xb6b5b0,joint=0x979590,slate=0x444641,aluminium=0xafb2b4
    const file=0x302e29,onyx=0x1e2023,porcelain=0xe6e9df,mint=0xabccbe,peach=0xd8b99f
    const open=4.122,top=11.284
    // The replacement surround is smooth cast concrete. Use a restrained
    // wash on the large slabs in place of the old exposed stone grain.
    const skin=m.cast720??=(()=>{
       const map=k.tex(112,112,(c,w,h)=>{
          const p=c.createImageData(w,h),r=k.rng(720)
          for(let y=0;y<h;y++)for(let x=0;x<w;x++){
             const sum=2*PI/w,i=4*(x+w*y)
             const cloud=1.87*sin(sum*(3*x+y))+1.39*cos(sum*(2*y-x))
             const v=189+cloud+7*(r()-.5)
             p.data[i]=v;p.data[i+1]=v+1;p.data[i+2]=v+1;p.data[i+3]=255
          }
          c.putImageData(p,0,0)
       },true)
       map.wrapS=map.wrapT=T.RepeatWrapping
       return new T.MeshStandardMaterial({map,roughness:.78})
    })()
    function slab(x,y,w,h){
       const uv=quad.attributes.uv
       for(let j=0;j<4;j++)uv.setXY(j,(x+(j%2?1:-1)*w*.5)/5.328,(y+(j<2?1:-1)*h*.5)/4.29)
       k.add(quad,skin,M.makeScale(w,h,1).setPosition(x,y,.744))
    }
    function veil(){
       const low=7.507,rail=9.719,high=40.482
       const west=-52.138,east=-9.752,south=-114.496,north=-148.874
       const green=0xb0c5aa,joint=0x6a846f,alabaster=0xe5e7dc
       const screen=m.pradaNet??=pradaCover(T,k)
       const body=m.shedFace??=new T.MeshStandardMaterial({
          color:0xc4d5bc,roughness:.464,metalness:.078,emissive:0x557657,emissiveIntensity:.206})
       const bulb=m.shedTube??=new T.MeshBasicMaterial({color:new T.Color(2.113,2.023,1.761)})
       bulb.userData.noShadow=true
       function side(span,d,wall,face){
          const cap=span,back=span-d
          B(cap*.5,(low+rail)*.5,-wall*.5,cap,rail-low,wall,body)
          B(cap*.5,low+.062,.007,cap-.022,.093,.022,alabaster)
          B(cap*.5,rail-.041,.011,cap-.024,.061,.044,joint)
          if(near){
             for(let i=0;i<(cap-.986)/2.29;i++){
                const x=i*2.29+.011
                B(x,low+.121,-wall*.5,.019,.059,wall-.048,joint)
                if(i>0)P(x,(low+rail)*.5,.011,.016,rail-low-.124,green)
                B(x+.932,low-.023,-wall*.5,.067,.048,wall-.623,bulb)
             }
          }
          const l=face?0:.012,w=back-l
          const t=-wall+1.201
          P(l+w*.5,(high+rail)*.5,t,w,high-rail,screen)
          B(l+w*.5,high+.036,t-.889,w,.098,1.842,joint)
          for(let s=0;s<2;s++){
             B(l+w*s,(high+rail)*.5,t,.057,high-rail,.081,alabaster)
          }
          if(!near)return
          const n=face?7:8
          for(let i=1;i<n;i++){
             const x=l+w*i/n
             B(x,(high+rail)*.5,t+.017,.052,high-rail,.083,joint)
             B(x-.036,(high+rail)*.5,t+.058,.021,high-rail,.023,green)
          }
       }
       function sidewalk(){
          // A single wrap turns the 56th Street corner. The short edge of
          // the soffit stops at the avenue fascia instead of overlapping it.
          const eastBack=4.493,southBack=4.149
          G(east,0,south,H,()=>{
             side(south-north,.03,eastBack,true)
             label('PRADA',south-north-4.166,8.481,.057,7.092,1.796)
          })
          G(west,0,south,0,()=>{
             const w=east-west-eastBack
             side(w,-1.201,southBack,false)
             for(let i of [3.642,w-.181])label('PRADA',i,8.469,.064,6.154,1.561)
          })
          // The two little edge returns are seen obliquely from only one
          // cross street. Mask the backs of the temporary wrap.
          B(-13.723,24.962,-148.851,1.505,30.898,.14,green)
          B(-52.041,25.069,-117.994,.164,30.728,1.185,green)
          if(near){
             for(const [x,z,face] of canopyUprights){
                const f=ground(x,z)-level
                G(x,f,z,face?H:0,()=>{
                   const h=low-f
                   for(let s of S){
                      const c=s*.232
                      B(c,h*.5,0,.22,h,.253,body)
                      B(c-.105,h*.5,.128,.031,h-.034,.023,alabaster)
                      B(c,.117,0,.283,.223,.319,joint)
                      B(c,.26,0,.263,.064,.311,green)
                      for(let t of S)B(c+t*.074,.202,.16,.038,.037,.026,aluminium)
                   }
                   for(let a of [.33,h*.379,h*.67,h-.413])B(0,a,0,.274,.083,.166,joint)
                   B(0,h-.15,0,.806,.28,.339,body)
                })
             }
          }
       }
       k.phases(sidewalk)
    }
    function glass(w,y,door,style){
       const hi=style===3?3.74:open
       const low=y+(door?.011:.347)
       deep(0,low,hi,w,1,916+style,.177)
       if(door){
          B(0,low-.169,.396,w,.343,.553,slate)
          if(near){
             if(style===3){
                B(0,1.913,.48,.987,3.834,.371,bronze)
                B(0,2.381,.692,.022,3.087,.061,gilt)
                for(let s of S)portal(1.753*s,2.219,y,0x57524b,3.506,.757)
             }else{
                portal(0,2.339,y,0x525850,3.343,.778)
                for(let s of S){
                   B(1.489*s,(hi+y)*.5,.316,.522,hi-y,.114,mint)
                   B(.671*s,1.61,.881,.024,1.921,.049,gilt)
                }
             }
          }
       }else{
          const pumpkin=m.pradaStage??=new T.MeshStandardMaterial({
             color:0xe9642f,emissive:0xf45819,emissiveIntensity:.739,roughness:.621})
          const cream=m.pradaField??=new T.MeshBasicMaterial({color:new T.Color(1.549,1.376,.939)})
          cream.userData.noShadow=true
          B(0,low-.372,.393,w,.712,.678,onyx)
          B(0,low,.401,w,.132,.678,pumpkin)
          B(0,(low+hi)*.5,.283,w-.061,hi-low,.152,pumpkin)
          B(0,low+.37*(hi-low),.371,w*.744,(hi-low)*.625,.018,cream)
          if(near){
             const pattern=style===1?0x223752:0xb04331
             for(let s of S){
                B((w*.5-.243)*s,(low+hi)*.5,.437,.472,hi-low,.351,pumpkin)
                B((w*.5-.447)*s,(low+hi)*.5,.592,.035,hi-low-.311,.072,cream)
                B((w*.5-.351)*s,hi-.457,.621,.135,.671,.049,aluminium)
                B(s*w*.232,hi-.633,.533,.14,.19,.18,slate,0,.315)
                B(s*w*.232,hi-.724,.549,.133,.033,.162,cream,0,.315)
             }
             B(0,hi-.123,.518,w-.338,.216,.341,onyx)
             B(0,hi-.261,.51,w-.379,.035,.326,m.glow)
             B(0,low+.138,.548,w-1.057,.143,.396,porcelain)
             const {outfit,bag}=fifthAtelier(k)
             const left=style===1?'trench':'suit',right=style===2?'jacket':'trench'
             outfit(-.347,low+.214,.534,-.113,left,pattern,style===1?slate:0x422b27)
             outfit(.395,low+.214,.536,.187,right,style===2?0xe1d3b9:0xc9b086,pattern,.948)
             // Glazed campaign plinths carry a third change of scale.
             const xpos=style===1?-.962:-.894
             B(xpos,low+.406,.584,.502,.395,.287,pumpkin)
             B(xpos,low+.624,.568,.524,.034,.312,cream)
             const hide=style===1?0x527354:0x372326
             bag(xpos,low+.643,.588,.24,hide)
             for(let s of S)B(xpos+s*.21,low+.34,.737,.014,.49,.016,brass)
          }
       }
       trueWindow(0,w,low,hi,onyx,door?1:2,.823)
    }
    function panel(w,lo,index){
       const h=open-lo,mid=(open+lo)*.5
       B(0,lo-.248,.331,w,.498,.573,onyx)
       if(!near){
          B(0,mid,.354,w,h,.061,slate)
          return
       }
       const tone=index?0x647376:0x40494c
       B(0,mid,.286,w,h,.172,tone)
       for(let s of S){
          B(s*(w*.5-.246),mid,.443,.072,h,.141,gilt)
          B(s*(w*.5-.241),mid,.539,.037,h,.114,m.glow)
       }
       if(index){
          const col=index===1?0x627687:0x8f9b85
          B(0,mid,.402,3.569,h-.169,.066,0xc4cbda)
          B(0,lo+.216,.539,1.817,.12,.254,col)
          for(let s of S)B(s*1.791,mid,.44,.071,h-.143,.146,aluminium)
          if(index===1)G(0,lo-.326,.624,0,()=>garment(-.137,0,0x836589))
          else fifthAtelier(k).outfit(.103,lo+.264,.563,.126,'jacket',0xb49d85,slate)
          B(index===1?.49:-.428,mid+.71,.473,.089,1.437,.042,col,0,0,index===1?.112:-.16)
       }else{
          B(0,mid,.384,w-.953,h-.067,.093,aluminium)
          label('PRADA',0,mid,.473,1.446,.363)
       }
       trueWindow(0,w,lo,open,slate,1,.848)
    }
    function entry720(a,b,groundY){
       const x=(a+b)*.5,w=b-a
       B(x,3.228,.178,w,8.194,.163,0x262721)
       B(x,5.267,.496,w,2.654,.512,0x2b2a26)
       for(let t of S){
          const u=x+t*1.169,y=groundY(u)
          deep(u,y,3.847,2.271,8,718,.36)
          portal(u,2.184,y,onyx,3.697,.769)
          if(near){
             B(u+t*.933,2.245,.941,.071,3.261,.062,m.glow)
             B(u+t*1.067,2.27,.729,.116,3.327,.41,brass)
          }
       }
       label('720',x,4.454,.791,2.661,.651)
       for(let j=0;j<9;j++)B(x,4.909+j*.177,.744,w-.07,.037,.144,slate)
       facing(x,9.026,.22,w,4.948,6,5,2)
    }
    function elevation(X,Z,yaw,w,side){
       const at=u=>ground(X+u*cos(yaw),Z-u*sin(yaw))-level
       G(X,0,Z,yaw,()=>{
          const left=side?6.706:-.107,right=w+(side?.722:-.016)
          const cuts=side?[[7.413,13.739,0],[14.614,21.189,1],[22.046,29.423,2],[30.209,35.786,4]]:
            [[1.805,5.838,1],[6.767,10.647,0],[11.531,15.067,2],[18.334,25.679,3],[27.77,29.686,5]]
          k.phases(function concretePanels(){
             // The clerestory is blank, with hairline joints in the render
             // and warm trim in the shadow of each deep, lit window.
             const size=right-left,x=(left+right)*.5,h=top-open
             B(x,4.934,.048,size,12.68,.12,cement)
             B(x,open+h*.5,.402,size,h,.611,cement)
             slab(x,open+h*.5,size,h)
             B(x,top,.366,size+.042,.069,.823,aluminium)
             if(near){
                for(let j=1;j<5;j++)P(x,open+j*h/5,.751,size,.017,joint)
                for(let i=1;i<size/2.734;i++)P(left+i*2.734,open+h*.5,.749,.016,h,joint)
             }
             let low=left
             for(let [a,b]of cuts.concat([[right,right]])){
                const c=(low+a)*.5
                B(c,1.423,.406,a-low,5.394,.617,cement)
                slab(c,1.423,a-low,5.394)
                if(near){
                   P(c,open-.018,.751,a-low,.017,joint)
                   for(let i=1;i<=2;i++)P(c,open-i*h/5,.759,a-low,.016,joint)
                }
                low=b
             }
             for(let t of side?[25.69]:[8.715,22.155]){
                label('PRADA',t,5.059,.789,3.314,.806)
                if(near)for(let s of S){
                   B(t+s*1.218,5.049,.76,.287,.053,.073,aluminium)
                }
             }
             for(let t of side?[36.944]:[.684,16.589,26.719]){
                B(t,1.777,.763,.866,.278,.062,porcelain)
                label('PRADA',t,1.767,.826,.862,.224)
             }
             if(side)entry720(0,left,at)
          })
          for(const [a,b,kind]of cuts)k.phases(function doubleGlazing(){
             const x=(a+b)*.5,w=b-a,y=at(x)
             G(x,0,0,0,()=>{
                B(0,open-.103,.473,w,.214,.664,onyx)
                if(side&&kind<3)panel(w,y+.249,kind)
                else if(!side&&kind===5){
                   deep(0,y,open,w,8,725,.328)
                   portal(0,w-.114,y,aluminium,3.276,.832)
                   B(0,3.722,.712,w,.487,.227,slate)
                   label('724',0,3.712,.887,1.972,.49)
                }else glass(w,y,!side&&(kind===3||kind===0),kind)
                if(near){
                   B(0,open-.197,.603,w-.164,.037,.217,m.glow)
                   for(let s of S)B(s*(w*.5-.068),2.071,.464,.096,4.129,.688,onyx)
                }
             })
          })
       })
    }
    const brass=0xa38e76
    veil()
    elevation(-14.257,-118.423,H-.00312,30.571,false)
    elevation(-52.19,-118.534,-.00289,37.932,true)
  }
  // The Crown Building wraps from Fifth to W 57th. Four storefronts
  // sit below five upper windows. Four more Bulgari windows turn west.
  // The Crown lot runs through to West 56th. The modern west annex does
  // not share the gilt Fifth Avenue storefronts. Place the two lower
  // entries on the city's 7 and 9 West 56 address points, then return the
  // screened services into the remaining west end of the street wall.
  function crownAnnex(w,lift,top){
    const street=5.218,half=w/2,iron=0x34302d,bronze=0x6b5140
    const stone=0xc6af91,trim=0x927652,black=0x282322
    const module=w/4
    B(0,street-.338,-.373,w-.033,.719,1.203,stone)
    B(0,street-.635,.254,w-.159,.053,.174,bronze)
    B(0,street-.747,.107,w-.151,.224,.212,black)
    // Two bronze rails pick out each reveal. The upper levels step back
    // inside the existing survey shell and meet its cap at the parapet.
    const Ht=(top-street)/5
    const levels=[0,.073,.964,1.227,2.176]
    for(let j=0;j<5;j++){
       const lo=street+j*Ht,Z=-levels[j]
       const fy=lo+Ht*.5
       facing(0,fy,Z-.319,w,Ht,6,16,1)
       if(j===2||j===4){
          B(0,lo+.104,Z+.368,w-.111,.289,1.424,stone)
          B(0,lo+.188,Z+1.109,w-.067,.248,.139,bronze)
          if(near){
             P(0,lo+.71,Z+1.103,w-.554,.842,receptionGlass())
             B(0,lo+1.137,Z+1.105,w-.317,.057,.054,iron)
             for(let v=-8;v<=8;v++)B(v*module*.244,lo+.705,Z+1.096,.048,.842,.072,iron)
          }
       }
       B(0,lo+.126,Z-.113,w-.128,.252,.507,black)
       B(0,lo+.403,Z-.193,w-.114,.358,.231,0x675549)
       for(let u=-2;u<=2;u++){
          const x=u*(w-.759)*.25
          B(x,fy,Z-.072,.701,Ht-.013,.833,stone)
          if(!near)continue
          B(x+.217,fy,Z+.361,.109,Ht,.047,0xd6c2a3)
          for(let t of S)B(x+t*.379,fy,Z+.008,.082,Ht-.114,.453,bronze)
          for(let i=1;i<4;i++)B(x,lo+i*Ht*.247,Z+.355,.689,.021,.024,trim)
       }
       if(!near)continue
       B(0,lo+.634,Z-.083,w-.223,.041,.074,trim)
       B(0,lo+Ht-.081,Z-.086,w-.117,.126,.368,0x745638)
       for(let i=-8;i<=8;i++)if(i%4){
          const x=i*w/16
          B(x,fy,Z-.164,.078,Ht-.41,.261,iron)
          B(x-.029,fy,Z-.023,.028,Ht-.403,.044,trim)
       }
       if(j===2||j===4)for(let i=-1;i<=1;i++){
          const x=(i+.373)*module
          B(x,lo+.537,Z+.556,3.239,.398,.61,0x413533)
          for(let t=-5;t<=5;t++){
             const X=x+t*.26,r=(sin(t*6.6+x)*.5+.5)*.272
             k.sphere(X,lo+.724+r*.33,Z+.597,.284,.212+r,.251,t%3?0x596039:0x4b583a)
          }
       }
    }
    B(0,top-.118,-1.061,w-.063,.274,2.483,stone)
    B(0,top-.201,.194,w-.104,.103,.094,trim)
    const head=4.471
    B(0,-.533,-2.918,w-.031,1.156,6.17,0x574f43)
    if(!near){
       B(0,2.381,-.162,w-.027,4.848,.259,black)
       B(7.702,2.037,.073,6.041,4.018,.167,0x8a6441)
       B(7.702,3.897,1.003,7.374,.28,2.18,iron)
       B(-.137,2.021,.012,2.516,3.988,.134,iron)
       return
    }
    const {light,marble,glass}=stone717()
    const brass=m.crownBrass??=new T.MeshStandardMaterial({color:0xb7905b,metalness:.57,
        roughness:.364,emissive:0x7b5938,emissiveIntensity:.28})
    const limestone=m.crownSlab??=new T.MeshStandardMaterial({color:0xd3b791,roughness:.601})
    limestone.onBeforeCompile=marble.onBeforeCompile
    const look={light,brass,limestone,glass,iron,black,trim}
    for(let [x,X] of [[-half-.041,-14.773],[-3.079,-2.19],[1.879,3.672],[11.716,12.557],[14.498,half+.041]]){
       const span=X-x,u=(x+X)*.5
       B(u,1.956,-.253,span,5.273,.974,limestone)
       for(let j=0;j<5;j++)B(u,.528+j*.797,.248,span-.033,.011,.027,trim)
       B(u,.146,-.316,span+.044,.628,1.19,iron)
       B(u,.483,-.281,span+.032,.053,1.142,brass)
       B(u,2.723,.332,.184,.684,.231,black)
       B(u,2.724,.457,.111,.505,.026,m.glow)
       for(let t of S)B(u+t*.104,2.727,.412,.019,.638,.206,trim)
    }
    const tenant=(x,fn)=>{
       const level=lift(x)
       G(x,level,0,0,()=>k.phases(function annexEntry(){fn(look,head-level)}))
    }
    tenant(7.702,privateSeven)
    tenant(-.137,nineWest)
    k.phases(function bronzeShutters(){annexService(look,lift)})
  }
  function privateSeven({light,brass,limestone,glass,iron,black,trim},head){
    const tea=0x82583a,dark=0x36291e,hearth=0xb07243
    const slate=0x413831
    B(0,.063,-2.629,8.057,.129,6.433,0x5f5347)
    B(0,.122,-.178,8.046,.068,1.277,0x443b31)
    B(0,.162,-.334,3.027,.024,1.639,0xc4aa85)
    B(0,.148,.51,3.072,.029,.043,trim)
    // Discreet woven mat. Short raised strokes sit in front of the
    // nearest door and stop at the edge of the private stone threshold.
    const strokes={
       A:[[0,0,.5,1],[.5,1,1,0],[.38,1.27,.62,1.27]],
       M:[[0,0,.19,1],[.19,1,.5,.22],[.5,.22,.81,1],[.81,1,1,0]],
       N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]]
    }
    for(let [i,glyph] of [...'AMAN'].entries())for(let [a,b,c,d] of strokes[glyph]){
       const x=(i-1.5)*.484+(a+c-1)*.16,z=-.329-(b+d-1)*.157
       const dx=(c-a)*.32,dz=(d-b)*.314
       B(x,.178,z,hypot(dx,dz)+.003,.007,.017,0x44382d,atan2(dz,dx))
    }
    B(0,.191,-1.173,5.192,.053,.124,brass)
    B(0,head-.359,-2.418,8.024,1.003,5.207,slate)
    B(0,3.876,.886,7.866,.159,2.076,dark)
    B(0,3.826,1.941,7.963,.206,.174,0x463528)
    B(0,3.911,2.039,7.954,.037,.041,brass)
    B(0,3.766,1.993,7.938,.031,.123,trim)
    B(0,3.764,.853,7.698,.039,1.903,m.glow)
    for(let j=-21;j<=21;j++){
       const u=j*.181
       B(u,3.752,.889,.149,.104,1.868,j%2?0x402f24:0x4d3727)
    }
    for(let x of [-2.716,-1.267,1.267,2.716]){
       B(x,3.678,.989,.167,.051,.91,trim)
       B(x,3.644,.984,.112,.038,.812,light)
    }
    const shrubs=window.CityBotanical?.(k,{name:'West 56 • residence entrance',seed:79056,fine:false})
    for(let s of S){
       B(s*3.934,2.184,-3.118,.177,4.449,6.473,limestone)
       B(s*3.075,2.192,-.172,1.752,4.783,.588,iron)
       B(s*3.281,2.063,.192,1.187,3.536,.148,0x62513c)
       B(s*3.342,1.995,.288,.794,3.514,.138,0x363128)
       B(s*3.277,2.266,.381,.156,2.477,.067,m.glow)
       for(let j=-3;j<=3;j++)B(s*3.334+j*.169,2.028,.403,.046,3.356,.218,j===0?brass:trim)
       for(let j=0;j<6;j++)B(s*3.266,.524+j*.571,.436,1.368,.028,.193,iron)
       R(s*3.326,4.423,.1,s*3.326,3.921,1.778,.025,brass,6)
       // The metal screen steps inward at the jamb. The two wing
       // lanterns stand back from the pedestrian through route.
       G(s*2.092,0,-.655,-s*.606,()=>{
          B(0,1.963,-.089,1.177,3.619,.156,dark)
          const uv=quad.attributes.uv
          for(let j=0;j<4;j++)uv.setXY(j,j%2?4.07:.023,j>=2?0:9.57)
          k.add(quad,m.trellis,M.makeScale(1.141,3.531,1).setPosition(0,1.959,.052))
          for(let q of S)B(q*.574,1.964,.067,.049,3.617,.096,trim)
          B(0,1.958,.133,.129,3.547,.106,brass)
       })
       B(s*1.449,1.896,-1.167,.123,3.602,.251,brass)
       B(s*1.36,1.847,-1.184,.066,3.541,.194,iron)
       P(s*.691,1.821,-1.252,1.317,3.163,glass)
       B(s*.043,1.896,-1.181,.058,3.312,.147,trim)
       B(s*.692,.343,-1.17,1.381,.264,.113,brass)
       B(s*.67,3.38,-1.151,1.368,.129,.171,black)
       for(let y of [.849,1.859])R(s*.222,y,-1.164,s*.222,y,-.961,.024,brass,7)
       R(s*.222,.734,-.96,s*.222,2.036,-.96,.027,brass,8)
       B(s*2.503,.066,.447,.759,.156,.803,0x494036)
       R(s*2.503,.164,.436,s*2.503,.677,.436,.271,0x242521,13)
       R(s*2.503,.576,.436,s*2.503,.698,.436,.335,0x2a2822,13)
       if(shrubs)shrubs.add('laurel',s*2.502,.658,.381,.794,.937,0xc1b989,{aspect:.879,yaw:s*.15})
       else k.sphere(s*2.501,1.062,.381,.378,.483,.348,0x39472f)
       // Long amber fins catch the light inside the lobby.
       B(s*1.675,1.911,-3.56,.279,3.708,4.211,tea)
       for(let j=0;j<11;j++)B(s*1.486,1.886,-1.726-j*.328,.163,3.368,.047,j%3?trim:brass)
       B(s*1.351,3.474,-3.691,.053,.072,4.611,m.glow)
    }
    B(0,3.553,-1.144,3.046,.291,.339,iron)
    B(0,3.429,-1.001,2.791,.044,.072,brass)
    label('AMAN',0,3.555,-.962,1.442,.289)
    B(0,1.93,-5.761,3.171,4.078,.318,hearth)
    B(0,1.721,-5.52,2.819,3.092,.154,m.glow)
    B(0,1.414,-5.272,1.276,2.379,.183,limestone)
    B(0,.478,-4.922,2.311,.742,.706,tea)
    B(0,.932,-4.936,2.417,.118,.784,0xb79b74)
    R(.146,.966,-4.916,.146,1.287,-4.916,.141,brass,9)
    for(let j=0;j<11;j++){
       const x=.147+.527*cos(j*2.393),z=-4.97+.241*sin(2.4*j)
       const y=1.673+.637*(j%5)/5
       R(.144,1.231,-4.921,x,y,z,.013,0x593b27,5)
       k.sphere(x,y,z,.159,.091,.118,j%3?0x864823:0xbd8454)
    }
    if(shrubs)shrubs.flush()
    k.night?.light(0,2.351,-.527,0xffcb74,.684,'store')
  }
  function nineWest({light,brass,glass,iron,black,trim},head){
    const tile=0x26272b,rim=0x4a4744,wall=0x666461,coal=0x181819
    const neon=m.jazzRed??=new T.MeshBasicMaterial({color:new T.Color(2.431,.021,.004)})
    neon.userData.noShadow=true
    const deep=m.stairWall??=new T.MeshStandardMaterial({color:0x752827,roughness:.739,
        emissive:0xd80f0a,emissiveIntensity:.521})
    // The club is intentionally understated above ground. The two
    // brass couplings sit in the black tiled return beside a short
    // rope line and the circular opening mark on the coir mat.
    B(0,.032,-1.329,4.073,.183,3.806,wall)
    B(0,head-.542,-.284,4.075,1.169,.742,tile)
    B(0,3.366,-.264,4.094,.129,.832,coal)
    for(let j=0;j<7;j++)B(0,3.513+j*.139,.099,4.017,.011,.028,0x56565a)
    for(let s of S){
       const u=s*1.598
       B(u,1.684,-.281,.946,3.461,.737,tile)
       for(let j=0;j<23;j++){
          const y=.176+j*.136
          B(u,y,.097,.913,.011,.027,rim)
          B(u+(j%2?.213:-.216),y+.066,.102,.011,.122,.024,0x3c3a3b)
       }
       B(s*1.075,1.72,-.883,.152,3.317,2.011,coal)
       B(s*1.086,1.676,.124,.139,3.283,.084,iron)
       B(s*1.084,1.689,.168,.047,3.328,.048,trim)
       B(s*1.084,.216,.153,.158,.31,.097,brass)
       B(s*1.718,2.799,.174,.118,.426,.135,black)
       B(s*1.728,2.798,.261,.033,.273,.051,light)
       // The public footpath carries through beyond z=.84.
       for(let z of [-.372,.742]){
          const x=s*(z>0?1.25:.987)
          R(x,.153,z,x,.196,z,.151,brass,12)
          R(x,.19,z,x,1.133,z,.031,brass,8)
          R(x,.253,z,x,.292,z,.058,brass,8)
          R(x,1.083,z,x,1.159,z,.053,brass,8)
          k.sphere(x,1.193,z,.063,.068,.063,brass)
       }
       const curve=t=>[s*(.987+.263*t),1.106-.638*t*(1-t),-.372+1.114*t]
       for(let j=0;j<8;j++)R(...curve(j/8),...curve((j+1)/8),.037,coal,7)
       B(s*.492,.296,-.654,.941,.261,.144,iron)
       B(s*.49,2.976,-.631,.956,.176,.139,iron)
       P(s*.492,1.641,-.641,.919,2.469,glass)
       B(s*1.073,1.664,-3.192,.138,3.179,2.793,s>0?deep:wall)
    }
    B(1.614,.759,.167,.794,.476,.098,0xa57b42)
    B(1.614,.754,.221,.751,.418,.023,brass)
    for(let t of S){
       const x=1.614+t*.172
       R(x,.733,.219,x,.733,.389,.116,brass,11)
       R(x,.733,.343,x,.733,.437,.128,0x846333,9)
       R(x,.733,.431,x,.733,.493,.093,brass,8)
       R(x,.733,.491,x,.733,.513,.047,0x5d452d,6)
    }
    B(-1.566,1.354,.171,.373,.491,.081,coal)
    for(let j=0;j<8;j++)B(-1.566,1.529-j*.046,.213,.269-.049*(j%3),.014,.027,brass)
    B(0,.096,.503,2.433,.141,1.104,0x887663)
    B(0,.139,.277,2.289,.071,1.336,0xc2ac96)
    // Two opposed circular segments divided by a narrow diagonal cut.
    for(let s of S){
       const pts=[],index=[]
       for(let i=0;i<21;i++){
          const a=.528+PI*(i/20+(s<0?1:0))
          pts.push(.391*cos(a)+s*.012,.181,.249-.393*sin(a)-s*.023)
          if(i>=2)index.push(0,i-1,i)
       }
       const p=new T.BufferGeometry()
       p.setAttribute('position',new T.Float32BufferAttribute(pts,3))
       p.setIndex(index);p.computeVertexNormals();k.add(p,coal);p.dispose()
    }
    // Recessed closed leaves, a fluorescent vestibule and the red
    // stair behind the inner fire door. This remains sidewalk scenery.
    B(0,3.256,-2.427,2.167,.129,5.046,0x686261)
    B(0,3.159,-1.051,1.307,.057,.083,light)
    B(.018,3.298,.141,2.192,.029,.044,trim)
    B(0,3.166,-2.968,.131,.062,1.097,light)
    B(0,1.481,-4.458,2.492,3.466,.181,deep)
    B(0,.062,-2.837,2.196,.153,3.34,0x423337)
    B(0,3.093,-.674,2.079,.317,.162,coal)
    B(-.478,1.756,-3.933,.998,3.198,.124,0x232225)
    B(-.013,1.737,-3.897,.086,3.208,.179,rim)
    for(let j=0;j<7;j++){
       B(-.574,.184+j*.172,-2.456-.237*j,.817,.186,.275,0x683635)
       B(-.574,.279+j*.172,-2.329-.237*j,.819,.027,.051,trim)
    }
    R(-.174,.962,-2.164,-.174,2.232,-3.772,.026,0xbfa99b,7)
    R(.164,2.966,-3.443,.827,2.966,-3.443,.031,neon,7)
    for(let t of S){
       B(t*.461,1.159,-.581,.794,.08,.114,rim)
       B(t*.052,1.592,-.64,.071,2.891,.079,rim)
       B(t*.982,1.576,-.536,.089,2.949,.226,wall)
       R(t*.174,.893,-.418,t*.174,1.62,-.418,.022,brass,7)
       for(let y of [.946,1.573])R(t*.174,y,-.693,t*.174,y,-.416,.019,trim,6)
    }
    B(.428,1.671,-3.632,.756,2.411,.079,0x371c1e)
    B(.423,1.663,-3.574,.672,2.308,.064,deep)
    B(.428,2.628,-3.521,.437,.039,.054,neon)
    B(.428,1.631,-3.542,.568,1.879,.038,0x53201f)
    P(.425,1.683,-3.489,.673,2.259,glass)
    k.night?.light(.469,2.432,-.131,0xff3119,.464,'store')
  }
  function annexService({light,brass,iron,black,trim},lift){
     const slat=0x453f36,rim=0x74675a
     for(let [x,X,door] of [[-14.798,-9.892,0],[-9.892,-4.995,0],
        [-4.995,-3.047,1],[12.534,14.531,2]]){
        const u=(x+X)*.5,y=lift(u),span=X-x
        B(u,1.806,-.653,span,5.791,.206,black)
        B(u,y+.022,-.174,span-.037,.147,.989,0x756b60)
        B(u,4.159,-.092,span,.714,.518,0x39332e)
        B(u,3.853,.187,span-.019,.116,.094,trim)
        for(let j=0;j<6;j++)B(u,3.941+.088*j,.185,span-.151,.048,.106,0x645445,0,.528)
        for(let s of S){
           B(u+s*(span*.5-.044),1.969,-.18,.079,4.61,.953,rim)
           B(u+s*(span*.5-.102),2.019,.249,.047,4.459,.187,slat)
           B(u+s*(span*.5-.141),1.934,-.129,.026,3.808,.834,black)
        }
        if(door){
           const width=span-.413
           B(u,1.597,-.218,width+.102,3.187,.164,slat)
           B(u,1.427,-.07,width,2.619,.113,black)
           B(u,y+.199,.014,width,.217,.066,trim)
           B(u,2.802,.051,width+.024,.123,.223,rim)
           B(u,2.882,.069,width-.091,.043,.124,light)
           for(let j=-7;j<=7;j++)B(u+.092*j,1.523,.002,.063,2.321,.039,0x474039)
           for(let j=0;j<8;j++)B(u,3.021+j*.097,-.119,width,.053,.147,slat,0,.291)
           const handle=u+width*.32
           R(handle,.916,.184,handle,1.444,.184,.022,brass,8)
           for(let h of [.962,1.407])R(handle,h,-.037,handle,h,.183,.021,trim,7)
           B(u,1.837,.043,.381,.191,.058,0x171514)
           for(let j=0;j<3;j++)B(u,1.886-j*.051,.079,.276-j*.058,.01,.013,0xc4b7a5)
           continue
        }
        // Each folded shutter is one swept panel. The vertical tracks
        // and the narrow thresholds follow the grade separately.
        const profile=[],count=33,low=y+.179,step=(3.837-low)/count
        for(let j=0;j<count;j++){
           const Y=low+j*step
           profile.push([.013,Y],[.059,Y+.018],[.073,Y+.044],[.069,Y+step-.023],[.039,Y+step-.012])
        }
        glassStrip([[x+.163,-.423],[X-.163,-.423]],profile,slat)
        B(u,y+.137,-.345,span-.341,.114,.227,iron)
        for(let t of S)B(u+t*.694,y+.197,-.192,.227,.044,.169,black)
        for(let j=-2;j<=2;j++)B(u+j*.778,3.752,-.253,.216,.063,.377,j%2?black:light)
        B(u,y+.109,.148,span-.317,.044,.26,0x42372b)
        for(let j=-16;j<=16;j++)B(u+j*.131,y+.132,.146,.019,.018,.239,rim)
     }
  }
  function crownRetail(level){
    const pearl=0xd8cdb7,cool=0xbab19f,onyx=0x211e1f,cork=0x8e6b40,bright=0xf0c475
    const cap=9.614,sign=5.563,dx=.336,dy=.588
    function millwork(){
       if(m.trellis)return
       // One removable diamond of the gilded lattice. The petals and
       // the cast shadows repeat at the scale of the physical grille.
       const map=k.tex(216,378,(g,w,h)=>{
          const ring=(x,y,r,mat)=>{
             g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=mat;g.fill()
          }
          const stroke=(x,y,n,z,line,color)=>{
             g.beginPath();g.moveTo(x,y);g.lineTo(n,z);g.lineWidth=line;g.strokeStyle=color;g.stroke()
          }
          for(let x of [0,w])for(let y of [0,h]){
             for(let [d,c]of [[26,'#443322'],[21,'#cfac68'],[15,'#956b37'],[11,'#f6d184'],[6,'#ccac74'],[3,'#fff8cb']])
                stroke(w/2,h/2,x,y,d,c)
          }
          for(let [u,v]of [[0,0],[w,0],[0,h],[w,h],[w*.5,h*.5]]){
             g.save();g.translate(u,v)
             const light=g.createRadialGradient(0,0,18,0,0,85)
             light.addColorStop(0,'#ffe6ab');light.addColorStop(.23,'#dfaf5c8a');light.addColorStop(1,'#f8df8900')
             ring(0,0,85,light)
             ring(0,0,39,'#482816');ring(0,0,36,'#97632a')
             for(let i=0;i<8;i++){
                g.rotate(PI/4)
                const c=g.createLinearGradient(-10,9,8,33)
                for(let [t,tone]of [[0,'#67411c'],[.28,'#ba732a'],[.62,'#ffe9af'],[.73,'#ce914b'],[1,'#5b300e']])c.addColorStop(t,tone)
                g.beginPath();g.ellipse(0,21,9.8,12,0,0,2*PI);g.fillStyle=c;g.fill()
             }
             ring(0,0,15,'#2c1a0a');ring(0,0,12,'#efd073')
             ring(0,0,10,'#8d5121');ring(-3,-4,5,'#ffd983')
             g.restore()
          }
       },true)
       map.wrapS=map.wrapT=T.RepeatWrapping
       const metal=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x746844,roughness:.31,metalness:.41,alphaTest:.3})
       metal.userData.noShadow=true
       m.trellis=metal
    }
    function screen(x,y,w,h){
       const uv=quad.attributes.uv
       for(let i=0;i<4;i++){
          uv.setXY(i,(x+(i%2?1:-1)*w*.5)/dx,(y+(i<2?1:-1)*h*.5)/dy)
       }
       k.add(quad,m.trellis,M.makeScale(w,h,1).setPosition(x,y,.493))
    }
    // Cross-laminated stone at the door and at the central display case.
    function cutStone(w,lo,hi){
       const head=hi-.25
       for(let [d,col,width,t] of [[.702,onyx,.339,.02],[.75,0x777266,.304,.026],[.771,0xd2d1c7,.225,.044],[.808,0x444037,.127,.174]]){
          const u=w*.5-t,h=head-t-lo
          for(let s of S){
             B(s*u,lo+h*.5,d,width,h+.068,.142,col)
             B(s*(u-.132),head-t+.128,d,width,.407,.143,col,0,0,s*PI/4)
          }
          B(0,hi-t,d,2*u-.453,width,.139,col)
       }
       if(!near)return
       for(let s of S){
          B(s*(w*.5-.254),(lo+head-.164)*.5,.891,.043,head-.164-lo,.068,bright)
          for(let j=0;j<10;j++){
             const y=lo+.213+(head-lo-.329)*j/10
             B(s*(w*.5-.035),y,.85,.223,.022,.019,j%3?0x727367:0xf5f5f3,0,0,s*sin(j*3.772)*.74)
          }
       }
    }
    function gemCase(x,y,z,w,h,i,col){
       const palette=[0x972733,0xb05c24,0x302d39,0x747985,0xa68355,0x343a3c]
       B(x,y+h*.5,z,w,h,.106,palette[i%6])
       for(let s of S){
          B(x+s*(w*.5-.049),y+h*.5,z+.165,.094,h,.346,col)
          B(x+s*(w*.5-.119),y+h*.5,z+.212,.023,h-.102,.059,m.glow)
          B(x,y+(.5+s*.5)*h,z+.159,w,.089,.367,col)
       }
       B(x,y+h-.082,z+.197,w-.117,.074,.279,m.glow)
       const n=h>1.81?2:1
       if(near)for(let j=0;j<n;j++){
          const y0=y+(j+.167)*h/n
          B(x,y0,z+.214,w-.144,.062,.312,0xb99351)
          for(let s of w>1.271?S:[0]){
             const u=x+s*w*.236
             jewel(u,z+.221,y0+.019,cream,(i+j+(s===1?1:0))%3)
          }
       }
       P(x,y+h*.5,z+.466,w-.093,h-.045,m.shop)
    }
    // Reuse a small fluted stud and the crown outline across every bay.
    // Their backs are set into the screen and do not need hidden caps.
    let boss,crest
    function rosette(x,y){
       if(!boss){
          const p=[0,0,.576],i=[]
          for(let j=0;j<8;j++){
             const a=PI*j/4
             p.push(.071*cos(a),.071*sin(a),.481,.053*cos(a),.053*sin(a),.551)
             const b=1+j*2,c=1+(j+1)%8*2
             i.push(b,c,c+1,b,c+1,b+1,0,b+1,c+1)
          }
          boss=new T.BufferGeometry()
          boss.setAttribute('position',new T.Float32BufferAttribute(p,3))
          boss.setIndex(i);boss.computeVertexNormals()
       }
       k.add(boss,gilt,M.makeTranslation(x,y,0))
    }
    function emblem(x){
       if(!crest){
          const pts=[[-.307,-.215],[-.42,.189],[-.418,.263],[-.341,.231],[-.237,.035],[-.098,.086],[0,.363],[.098,.086],[.237,.035],[.341,.231],[.418,.263],[.42,.189],[.307,-.215]]
          crest=new T.BufferGeometry()
          crest.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(([u,v])=>[u,v,.609]),3))
          crest.setIndex(T.ShapeUtils.triangulateShape(pts.map(a=>new T.Vector2(...a)),[]).flat())
          crest.computeVertexNormals()
       }
       k.add(crest,bright,M.makeTranslation(x,11.816,0))
       B(x,11.558,.59,.644,.089,.135,gilt)
    }
    function bronzeBay(w,y,door,index){
       // Bright glass below and dark glass above the letter band.
       const W=w-.127,a=door?2.32:2.172,b=3.417+y,side=(W-a)*.5
       deep(0,y+.033,sign-.286,W,8,2397+index,.171)
       B(0,(cap+sign)*.5,.279,W,cap-sign,.081,0x28232a)
       if(near)P(0,(cap+sign)*.5,.359,W,cap-sign,m.shop)
       for(let s of S){
          const x=s*(a+side)*.5
          screen(x,(b+y+.097)*.5,side,b-y-.097)
          B(x,y+.052,.388,side,.203,.403,cork)
          B(x,y+.138,.447,side,.062,.349,bright)
          B(s*(W*.5-.031),(cap+y)*.5,.382,.072,cap-y,.273,bronze)
          if(near)B(s*(W*.5-.107),(cap+y)*.5,.493,.041,cap-y,.065,bright)
       }
       screen(0,(b+sign-.262)*.5,W,sign-.262-b)
       screen(0,(sign+.242+cap)*.5,W,cap-sign-.242)
       B(0,sign,.553,w-.081,.771,.137,onyx)
       label('BVLGARI',0,sign,.644,min(3.56,W*.847),.876)
       cutStone(a,y+.051,b)
       if(door){
          portal(0,a-.547,y,bronze,3.064,.683)
          B(0,y+.045,.648,a-.316,.11,.629,cool)
          B(0,y+2.983,.511,a-.358,.281,.113,ironTrim)
          if(near){
             for(let j=0;j<4;j++){
                B(0,y+2.537+j*.375,.609,a-.65,.04,.051,bronze)
                B((j-1.5)*.399,y+2.757,.553,.044,.69,.049,bronze)
             }
             egg(0,y+2.598,.564,.129,.249,.116,m.glow)
             R(0,y+2.832,.484,0,y+3.148,.484,.017,bronze,5)
          }
       }else{
          B(0,y+1.729,.32,a-.251,3.317,.231,onyx)
          gemCase(0,y+.331,.411,a-.542,2.58,index,gilt)
          B(0,y+.214,.739,a-.531,.303,.247,cork)
          label('BVLGARI',0,y+.201,.883,1.181,.269)
       }
       if(w>4.562)for(let s of S){
          const x=s*(a*.25+w*.25)
          B(x,y+1.822,.604,.72,1.3,.204,bronze)
          gemCase(x,y+1.239,.553,.622,1.117,index+2,bright)
       }
       if(near){
          // Cast brass bosses sit proud of the screen close to eye level.
          for(let i=-9;i<=9;i++)for(let j=0;j<10;j++){
             const x=(i+j%2*.5)*dx,Y=j*dy*.5
             if(abs(x)<a*.5+.24||abs(x)>W*.5-.11||Y<y+.181)continue
             rosette(x,Y)
          }
       }
    }
    function salon(w,y,name){
       const dark=name==='Chopard',chanel=name==='CHANEL',color=dark?0x345543:chanel?0xb69860:0xadaba5
       const ink=0x191818,W=w-.133
       B(0,4.673,.214,W,9.931,.167,ink)
       if(chanel){
          const n=near?52:28
          for(let j=0;j<n;j++){
             const x=W*((j+.5)/n-.5)
             B(x,(cap+5.132)*.5,.371,W/n*.33,cap-5.132,.316,bright,.263*sin(j*.413))
             if(near)B(x+.059,4.561,.356,.036,1.023,.103,cork)
          }
       }else{
          facing(0,7.717,.302,W-.123,3.598,2,2,1)
          if(near&&dark){
             for(let i=0;i<19;i++)B(W*(i/19-.473),7.687,.317,.104,3.625,.18,color,.382)
          }
       }
       const y0=dark?4.577:5.155
       B(0,y0,.421,W,.931,.315,onyx)
       label(name,0,y0,.601,min(W*.869,5.166),name==='Chopard'?1.142:.997)
       const h=y0-.528
       deep(0,y+.057,h,1.94,8,873,.409)
       portal(0,1.926,y,chanel?bronze:color,3.373,.694)
       if(near)for(let s of S){
          B(s*.916,y+1.74,.816,.057,3.388,.118,gilt)
          B(s*.105,y+1.48,.872,.027,1.064,.062,rails)
       }
       for(let s of S){
          const a=1.037,b=W*.5-.054,x=s*(a+b)*.5,d=b-a
          B(x,(h+y)*.5,.438,d,h-y,.197,color)
          if(near&&chanel)for(let j=0;j<22;j++){
             B(x+d*(j/22-.475),(h+y)*.5,.558,.036,h-y-.054,.067,bright)
          }
          const t=chanel?1.666:dark?.897:.937
          gemCase(x,y+.772,.551,min(d-.092,t),chanel?2.792:2.431,dark?5:chanel?s<0?4:2:3,chanel?onyx:bronze)
          if(!dark&&!chanel&&near){
             for(let i=0;i<9;i++){
                const t=i*1.194
                egg(x+.278*sin(t),y+3.694+.211*cos(t),.642,.062,.058,.059,milkTone)
             }
          }
       }
    }
    function menswear(w,y,i){
       const accent=0x434240,leather=0x996342,entry=i===5
       deep(0,y+.117,sign-.344,w-.114,1,313+i,.153)
       if(entry)portal(0,2.669,y,bronze,3.471,.749)
       else{
          B(0,y+.172,.417,w-.234,.284,.661,terrazzo)
          if(near){
             for(let s of S)G(s*1.031,y-.047,.408,s*.113,()=>garment(0,0,s<0?leather:0x413835))
             B(0,y+1.094,.344,.312,1.812,.271,accent)
             valise730(0,y+2.001)
          }
       }
       trueWindow(0,w-.095,y+.153,sign-.381,accent,entry?2:3,.813)
       B(0,sign,.331,w-.095,.771,.43,onyx)
       if(entry)label('ZEGNA',0,sign,.582,3.712,1.133)
       B(0,7.702,.232,w-.133,3.632,.197,0x333234)
       const n=near?22:13
       for(let j=0;j<n;j++){
          B(0,5.997+j*3.526/n,.406,w-.141,.072,.192,0x73695a,0,-.238)
       }
       if(near)for(let s of S)B(s*w*.337,7.704,.538,.039,3.62,.09,bronze)
    }
    function valise730(x,y){
       B(x,y+.167,.517,.655,.317,.17,0x553722)
       B(x,y+.283,.597,.647,.152,.042,0x7f422a)
       B(x,y+.239,.637,.046,.061,.028,gilt)
       crownArc(x,y+.32,.517,.114,0,PI,7,.024,0x533722)
    }
    function hotel(w,y){
       const metal=0x836645,stone=0xa08d76
       B(0,4.532,.279,w,10.097,.143,stone)
       deep(0,y,4.191,4.133,8,823,.431)
       portal(0,2.261,y,metal,3.671,.79)
       B(0,3.92,.567,w-.101,.392,.578,onyx)
       for(let s of S){
          B(s*1.683,y+1.849,.616,.842,3.721,.127,0x544f4b)
          B(s*1.929,1.879,.836,.049,3.617,.076,m.glow)
          if(near){
             B(s*2.428,y+.372,.749,.568,.856,.463,bronze)
             for(let j=0;j<10;j++){
                const t=j*2.45
                egg(s*2.428+.16*cos(t),y+.871+.133*j,.729+.105*sin(t),.194,.282,.202,j%3?0x445333:0x2b442c)
             }
          }
       }
       const width=min(6.239,w+.038)
       B(0,4.321,2.416,width,.246,4.251,metal)
       B(0,4.407,4.519,width+.187,.372,.214,0x392f23)
       B(0,4.228,4.618,width+.223,.051,.094,gilt)
       B(0,4.133,2.392,width-.163,.141,4.037,onyx)
       B(0,4.027,2.412,width-.376,.044,3.833,m.glow)
       if(near){
          for(let i=0;i<16;i++)B(0,4.021,.612+.238*i,width-.208,.127,.093,metal)
          for(let s of S){
             R(s*(width/2-.234),6.351,.73,s*(width/2-.234),4.437,4.042,.028,bronze,6)
             B(s*1.837,4.041,2.358,.143,.179,4.207,metal)
          }
          for(let i=0;i<31;i++)B((i-15)*w/31,7.063,.439,.049,4.985,.234,metal)
          for(let j=0;j<12;j++)B(0,4.82+j*.394,.561,w-.069,.055,.063,cork)
       }
       label('AMAN',0,4.439,4.652,2.117,.523)
    }
    function pilaster(x,y,w,outer){
       const c=outer?0xcabfaa:pearl
       B(x,(cap+y-.747)*.5,.313,w,cap-y+.752,.676,c)
       for(let [Y,h,width,d,col]of [[.17,.683,.243,.861,cool],[.535,.123,.221,.858,pearl],[.637,.088,.124,.792,cool],[.748,.142,.033,.73,stone]]){
          B(x,y+Y,.391,w+width,h,d,col)
       }
       if(near){
          for(let j=0;j<8;j++)B(x,y+.873+j*1.107,.655,w,.016,.019,cool)
          for(let s of S)B(x+s*(w/2-.077),5.163,.669,.041,8.493,.035,0xded0b8)
       }
    }
    function gallery(w,n,corner){
       const d=w/n
       B(w*.5,11.944,.196,w,2.832,.384,pearl)
       for(let j=0;j<n;j++){
          const x=d*(j+.5),inner=d-1.061
          B(x,11.97,.397,inner,2.339,.161,0x272521)
          P(x,11.961,.507,inner-.068,2.211,m.shop)
          if(near){
             for(let s of S){
                B(x+s*inner*.5,11.914,.519,.073,2.198,.163,cork)
                B(x+s*.537,12.013,.536,.046,2.147,.079,bronze)
                B(x+s*(inner*.5-.138),13.044,.562,.067,.341,.137,gilt,0,0,s*.751)
             }
             B(x,13.178,.538,inner-.383,.075,.162,gilt)
             for(let i=0;i<9;i++)P(x+inner*(i-4)/10,13.197,.637,.059,.068,cork)
          }
          emblem(x)
       }
       const left=corner?-.573:.02,right=corner?w-.078:w+.528
       for(let [y,h,d,col]of [[9.753,.319,.738,pearl],[9.961,.194,.977,cool],[10.078,.117,1.119,pearl],[10.229,.214,.877,stone],[10.429,.177,1.017,pearl],[10.555,.115,.926,gilt],[13.438,.231,.652,pearl],[13.594,.088,.818,gilt],[13.752,.284,.917,stone],[14.063,.416,.614,pearl]]){
          B((left+right)*.5,y,d*.478,right-left,h,d,col)
       }
       if(near)for(let i=0;i<w/.297;i++)B(.132+i*.297,9.922,.88,.168,.213,.299,pearl)
       // Group the punched upper windows in the same rhythm as the piers.
       for(let j=0;j<n;j++){
          const x=d*(j+.5)
          facing(x,21.017,.137,d,13.571,1,2,4)
          B(x+d*.5-.092,21.025,.251,.376,13.615,.421,pearl)
          if(!near)continue
          for(let i=0;i<3;i++){
             const y=17.649+i*3.392
             for(let s of S)P(x+s*d*.249,y,.324,d*.311,.574,cork)
             B(x,y,.22,.436,.838,.194,pearl)
             P(x,y,.375,.165,.274,gilt,0,0,.781)
          }
       }
    }
    function face(x,z,yaw,side,stops){
       const height=t=>ground(x+t*cos(yaw),z-t*sin(yaw))-level
       G(x,0,z,yaw,()=>{
          const w=stops[stops.length-1]
          k.phases(function upperRows(){gallery(w,side?8:5,side)})
          k.phases(function columns(){
             for(let t of stops)pilaster(t,height(t),t===0||t===w?.943:.825,t===0||t===w)
          })
          for(let i=0;i<stops.length-1;i++)k.phases(function window730(){
             const u=stops[i],v=stops[i+1],mid=(u+v)*.5,width=v-u-.884,y=height(mid)
             G(mid,0,0,0,()=>{
                // Inset reveal between the stone pier and the sidelight.
                B(0,4.519,.05,width+.216,10.214,.078,ironTrim)
                if(side){
                   if(i<4)bronzeBay(width,y,i===2,i)
                   else if(i<7)menswear(width,y,i)
                   else hotel(width,y)
                }else if(i===3)bronzeBay(width,y,true,0)
                else salon(width,y,['Chopard','CHANEL','MIKIMOTO'][i])
             })
          })
       })
    }
    const ironTrim=0x3a3027,milkTone=0xfff2d8,terrazzo=0xcfc5b6
    k.phases(millwork)
    face(-14.153,-149.036,H-.00321,false,[0,6.023,17.837,23.512,30.222])
    face(-14.065,-179.261,PI-.00287,true,[0,6.771,12.086,17.569,23.177,29.789,36.421,42.729,49.305])
    k.phases(function reliefDone(){boss?.dispose();crest?.dispose()})
  }
  function east660(grade,top){
    for(let u of [-30.228,-6.422,8.003,13.355,30.218])
      B(u,top*.5,.427,.155,top+.411,.287,0x606c72)
    const brands=[[-30.247,-6.424,'ZARA',5,2],[-6.421,7.994,'ABERCROMBIE & FITCH',3,1],[7.997,13.354,'TISSOT'],[13.357,30.263,'UNIQLO',3,1]]
    for(let [u,v,brand,bays,entrance]of brands)k.phases(function flagship(){
       const x=(u+v)*.5
       G(x,0,0,0,()=>{
         const dy=t=>grade(x+t)
         if(brand==='TISSOT')tissot(v-u,dy,top)
         else glass660(v-u,dy,top,brand,bays,entrance)
       })
    })

  }
  function retail660(s,w,run,top){
    const at=s<0?34.926:32.967,end=at+17.334
    if(s<0){
      k.phases(function window53(){run(.004,6.932,(w,y)=>glass660(w,y,top,'UNIQLO',2))})
      k.phases(function color53(){run(6.941,at,(w,y)=>wall660(w,y,top))})
    }else{
      k.phases(function window52(){run(.004,at,(w,y)=>glass660(w,y,top,'ZARA',7,3))})
    }
    k.phases(function doors(){run(at,end,(w,y)=>office660(w,y,top,s))})
    // Center the W53 rolling doors on the surveyed 5.66 m curb cut.
    const service=s<0?80.51:w-8.253,finish=s<0?86.84:w-.003,middle=.5*(end+service)
    for(let [i,a,b]of [[0,end,middle],[1,middle,service]]){
      k.phases(function shops(){
        run(a,b,(w,y)=>glass660(w,y,top,s<0?'FINE':'',4,i===0?2:1))
      })
    }
    k.phases(function docks(){
      if(s<0)run(finish+.014,w-.003,(w,y)=>{
        B(0,4.619,.079,w,11.702,.174,0x526270)
        B(0,1.684,.181,w-.612,3.907,.141,0x374549)
        B(0,1.522,.243,.031,3.738,.093,0x202a30)
        if(near){
          for(let s of S)B(s*.18,1.261,.343,.043,.619,.069,rails)
          for(let j=0;j<21;j++)B(0,3.936+j*.088,.191,w-.674,.035,.068,0x1e2b32)
        }
        facing(0,8.054,.172,w-.126,4.424,6,1,1)
      })
      run(service,finish,(w,y)=>{
        const blue=0x4d5e66
        B(0,(top-1.322)*.5,.057,w,top+1.375,.161,blue)
        B(0,2.487,.166,w-.667,5.791,.119,0x2e393f)
        for(let q of S){
          B(q*w*.246,2.407,.247,w*.447,5.463,.072,0x66727a)
          if(near)for(let j=0;j<27;j++)P(q*w*.246,.201+j*.18,.289,w*.438,.047,0x364047)
        }
        facing(0,7.973,.169,w-.182,4.456,6,2,1)
        B(0,5.598,.267,w-.082,.254,.383,0x354148)
        B(0,top-.081,.197,w-.054,.147,.279,0x1b262d)
      })
    })
  }
  function egg(x,y,z,a,h,d,col,t=0){
   k.add(orb,col,M.makeRotationZ(t).scale(V(a,h,d)).setPosition(x,y,z))
  }
  // These avenue elevations span multiple stories above the shop windows.
  // Widths follow the street-side corner coordinates rather than nominal
  // block widths, with each side-street return taking its own signed axis.
  const ribbon={
    1035763:19.918,1035742:13.671,1035741:12.794,1034532:12.337,
    1035737:13.196,1035738:8.483,1035724:14.42,1035723:8.26,1035722:14.42,1034517:26.473,1034516:13.114,1035776:17.031,1035768:16.803,1036079:27.441,1036050:33.1
  }
  const marks=['Meta','Lab','693','BURBERRY','CANADA GOOSE','689 FIFTH AVENUE','SWAROVSKI','680',
   'COACH','NEW YORK','STUART WEITZMAN','PROPER CLOTH','Microsoft','677','NIKE','HOUSE OF INNOVATION',
   'FIFTH AVENUE','VICTORIA’S SECRET','dyson','650','685','681','675','TAG HEUER',
   'ARCTIC PROGRAM','FIFTH AVENUE • NEW YORK','Experience Center','NEW YORK CITY','NYC','003','0','JUST DO IT.',
   'MANGO','OMEGA','DOLCE & GABBANA','swatch','ARMANI','THE POLO BAR','711','RALPH LAUREN',
   'BERGDORF GOODMAN','MEN’S STORE','HUBLOT','745','640','689','717','5th AVENUE']
  const inkCard=new T.PlaneGeometry()
  const inkColor=new T.Color()
  inkCard.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
  function prepareRibbon(){
    if(m.ribbons)return
    // A rapid jump can interrupt the first site partway through this
    // shared sign sheet. Continue its next row, and publish only when
    // every region has been painted. No Canvas2D readback from the GPU.
    if(m.nextRibbon){k.phases(m.nextRibbon);return}
    const jobs=[]
    const atlas=k.tex(1024,1024,c=>{
      c.textAlign='center';c.textBaseline='middle'
      for(let j=0;j<marks.length;j+=4)jobs.push(()=>{
        for(let i=j;i<j+4;i++){
          const x=128+i%4*256,y=33+Math.floor(i/4)*64
          c.font=([0,1,11,12,14,18,19,23,26,35].includes(i)?'bold 49px Arial':
            i===4?'39px Georgia':i===6?'bold 47px Georgia':'bold 45px Times New Roman')
          c.fillStyle='#fff';c.fillText(marks[i],x,y,244)
        }
      })
      jobs.push(()=>{
      c.save();c.translate(128,896)
      c.fillStyle='#ecede7';c.beginPath();c.arc(0,0,119,0,2*PI);c.fill()
      c.strokeStyle='#1d283f';c.lineWidth=3
      for(let r of [115,84,71]){c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()}
      c.font='bold 18px Georgia';c.fillStyle='#1c2538'
      for(let row of [-1,1]){
         const t=row<0?'CANADA GOOSE':'ARCTIC PROGRAM'
         for(let j=0;j<t.length;j++){
            c.save();c.rotate(-row*(j-(t.length-1)*.5)*.21)
            c.fillText(t[j],0,row*99);c.restore()
         }
      }
      for(let j=0;j<8;j++){
         c.beginPath();c.moveTo(0,0);c.lineTo(0,68);c.stroke();c.rotate(PI/4)
      }
      c.fillStyle='#bb2632';c.beginPath()
      for(let j=0;j<24;j++){const r=j%2?29:52;c.lineTo(r*cos(j*PI/12),r*sin(j*PI/12))}
      c.closePath();c.fill();c.restore()
      },()=>{
      c.save();c.translate(256,768)
      const colors=['#126eaf','#2162e0','#3d8aee','#111753']
      const halo=c.createRadialGradient(106,197,4,91,178,229)
      for(let j=0;j<4;j++)halo.addColorStop(j/3,colors[j])
      c.fillStyle=halo;c.fillRect(2,2,252,252)
      c.strokeStyle='rgba(206,188,137,.78)';c.lineWidth=11
      for(let i=0;i<3;i++){
         c.beginPath();c.moveTo(-23,252-i*18)
         c.bezierCurveTo(12,-105,166,147+i*4,281,201+i*31);c.stroke()
         c.lineWidth=4;c.strokeStyle='rgba(255,237,208,.42)'
      }
      c.restore()
      c.save();c.translate(512,768)
      c.fillStyle='#fbf8ed';c.beginPath()
      c.moveTo(51,88);c.bezierCurveTo(33,147,77,135,122,122)
      c.lineTo(251,79);c.lineTo(65,177);c.bezierCurveTo(-15,209,-9,148,51,88);c.fill()
      c.restore()
      },()=>{
      c.save();c.translate(768,768)
      const silk=c.createLinearGradient(0,0,251,252)
      silk.addColorStop(0,'#123ea5');silk.addColorStop(.5,'#239ac2');silk.addColorStop(1,'#214584')
      c.fillStyle=silk;c.fillRect(2,2,252,252)
      for(let j=0;j<48;j++){
         c.beginPath();c.moveTo(16+j,264)
         c.bezierCurveTo(171+j*3,203,32+j*3,122,225+j,23)
         c.strokeStyle='rgba(159,219,232,.38)';c.lineWidth=2.76;c.stroke()
      }
      c.restore()
      })
    },true)
    let next=0
    m.nextRibbon=function storefrontInk(){
       if(m.ribbons)return
       jobs[next++]()
       if(next<jobs.length){k.phases(m.nextRibbon);return}
       atlas.anisotropy=8;atlas.needsUpdate=true
       m.ribbons=new T.MeshBasicMaterial({map:atlas,vertexColors:true,alphaTest:.32,side:T.DoubleSide})
       m.ribbons.userData.noShadow=true
       m.ruby=new T.MeshStandardMaterial({color:0xd2ab65,metalness:.83,roughness:.293})
       m.cobalt=new T.MeshStandardMaterial({color:0x173773,metalness:.821,roughness:.153})
       m.blush=new T.MeshBasicMaterial({color:0xf795be})
       m.frost=new T.MeshStandardMaterial({color:0xc3c8c6,metalness:.74,roughness:.301})
       m.nextRibbon=null
    }
    k.phases(m.nextRibbon)
  }
  function sig(i,x,y,z,w,h,col=0xffffff,rx=0,rz=0){
    const g=inkCard,A=g.attributes,u=i%4*.25,v=i<48?Math.floor(i/4)*.0625:.75
    inkColor.setHex(col)
    for(let j=0;j<4;j++){
       A.uv.setXY(j,u+(j%2?.247:.003),1-v-(j>=2?(i<48?.061:.246):.001))
       A.color.setXYZ(j,inkColor.r,inkColor.g,inkColor.b)
    }
    M.makeRotationZ(rz)
    if(rx)M.multiply(new T.Matrix4().makeRotationX(rx))
    k.add(g,m.ribbons,M.scale(V(w,h,1)).setPosition(x,y,z))
  }
  const ivoryWall=0xd5cbba,tarnish=0xa98651,dullBlack=0x191b1e,slateGlass=0x2c313c
  function deep(x,lo,hi,w,j,seed,depth=.121){
    B(x,(lo+hi)*.5,depth-.043,w,hi-lo,.057,j===8?0x614934:0x403c39)
    if(!near)return
    const layout=j===1?1:8
    G(0,lo,0,0,()=>interior(x,0,hi-lo,depth,w,{x,w,h:hi-lo,j:layout,seed,entrySide:0}))
  }
  function portal(x,w,dy,col=bronze,height=3.08,depth=.598,pulls=true){
    const h=height
    G(x,dy,0,0,()=>{
      B(0,h+.101,depth-.166,w+.152,.136,.471,col)
      for(let s of S){
         B(s*w*.5,h*.5,depth,.092,h+.112,.178,col)
         B(s*w*.026,h*.5,depth-.027,.051,h,.103,col)
         if(pulls)B(s*w*.106,1.457,depth+.127,.036,1.117,.061,m.ruby||gilt)
      }
      B(0,.047,depth-.037,w,.118,.261,col)
      B(0,h-.046,depth-.027,w,.098,.091,col)
      P(0,h*.5,depth-.019,w-.097,h-.103,m.shop)
    })
  }
  function crownArc(x,y,z,r,from,to,n,size,mat){
    for(let j=0;j<n;j++){
       const a=from+(to-from)*j/n,b=from+(to-from)*(j+1)/n
       R(x+r*cos(a),y+r*sin(a),z,x+r*cos(b),y+r*sin(b),z,size,mat,6)
    }
  }
  function trueWindow(x,w,lo,hi,col,segments=1,front=.741){
    const y=(hi+lo)*.5,h=hi-lo
    for(let s of S){
       B(x+s*w*.5,y,front,.079,h+.082,.134,col)
       B(x,y+s*h*.5,front,w+.091,.092,.134,col)
    }
    if(near){
       for(let j=1;j<segments;j++)B(x+w*(j/segments-.5),y,front-.071,.033,h,.081,col)
       P(x,y,front-.012,w-.042,h-.056,m.shop)
    }
  }
  function trimLED(x,y,z,w,h,c=dark){
    B(x,y,z,w+.076,h+.077,.119,c)
    B(x,y,z+.079,w,h,.022,m.glow)
  }
  function votive(x,y,z,r,s){
    R(x,y,z,x,y+.019,z,r,s,8)
  }
  // 697 Fifth. Four dark monitor lights in each blue upper bay and an
  // asymmetric door with a cobalt graphic spanning a recessed display.
  function atelier(w,dy,top){
    const blue=0x163882,navy=0x152954,azure=0x255ab6
    const L=w*.5
    B(0,(top-.833)*.5,.077,w-.028,top+.833,.137,blue)
    for(let s of S){
       B(s*(L-.517),top*.5,.289,.984,top,.291,blue)
       B(s*(L-.077),top*.5,.388,.121,top,.279,navy)
    }
    B(0,top-.144,.268,w+.113,.274,.735,navy)
    B(0,top-.391,.174,w,.178,.482,azure)
    for(let j=0;j<3;j++){
       const v=9.613+j*3.571,W=w-2.166
       B(0,v,.16,W,2.997,.17,navy)
       B(0,v,.271,W-.26,2.614,.114,m.cobalt)
       for(let i of S)B(i*W*.276,v,.347,.122,2.977,.149,azure)
       B(0,v-1.417,.376,W+.061,.12,.232,blue)
       B(0,v-1.578,.36,W+.136,.129,.369,navy)
       for(let s of S)B(s*W*.329,v-1.566,.492,.062,.318,.198,azure)
    }
    const y=dy(0),W=w-2.058
    B(0,7.273,.319,W,.903,.296,blue)
    B(0,6.855,.358,W+.122,.121,.409,navy)
    sig(49,0,4.291,.203,W,4.937)
    deep(-.31,y+.047,2.553,W-.811,8,697,.25)
    if(near){
       for(let s of S){
          B(s*1.961-.333,1.403+y,.364,.064,2.73,.083,tarnish)
          for(let j=0;j<3;j++){
             let u=s*(1.198+.31*j)-.333
             R(u,2.346,.419,u,1.996-.19*j,.419,.014,m.ruby,6)
             egg(u,1.932-.19*j,.429,.123,.123,.123,m.frost)
          }
       }
       portal(-1.314,1.639,y,m.ruby,2.476-y,.55)
       B(.845,1.313,.318,1.55,.174,.386,cream)
       for(let j=0;j<3;j++){
          const x=.282+j*.499
          for(let s of S)crownArc(x+s*.094,1.571,.542,.092,0,2*PI,9,.017,dark)
          R(x-.044,1.581,.541,x+.046,1.581,.541,.011,dark,4)
       }
       B(0,2.643,.313,W,.091,.271,blue)
       trueWindow(0,W,y+.053,2.58,navy,3,.643)
    }
    sig(0,-.809,3.06,.428,1.263,.607)
    sig(1,.129,3.065,.428,.966,.565)
    for(let s of S)crownArc(-1.729+s*.164,3.084,.438,.194,0,PI*2,13,.028,cream)
    B(0,y-.188,.172,W,.396,.414,navy)
  }
  // The dark mullion grid at 693 runs past the monumental limestone frame.
  function burberry(w,dy,h){
    const y=dy(0),black=0x1c1d1f,pearl=0xe9e1d0,pale=0xd9d8cf
    B(0,(h-.641)*.5,.055,w-.051,h+.641,.097,black)
    B(0,9.514,.137,w-.73,7.477,.074,pale)
    B(0,8.427,.237,w-.938,.428,.175,black)
    B(0,9.157,.238,w-.922,.081,.185,grit)
    for(let s of S){
       B(s*(w*.5-.416),h*.5,.277,.808,h,.508,pale)
       B(s*2.91,h*.5,.241,.736,h,.289,pearl)
       B(s*3.259,h*.5,.166,.171,h,.251,0xa79f92)
    }
    const glass=[[-4.933,2.497],[0,5.022],[4.759,2.719]]
    for(let [x,width]of glass){
       const low=dy(x)
       facing(x,11.271,.246,width,3.108,9,Math.round(width),1)
       const active=x!==0
       deep(x,low+.049,8.086,width,active?8:1,6898+x,.189)
       if(near){
          if(active){
             if(x>0)B(x,5.853,.243,width,3.127,.087,0xddd5c7)
             B(x,3.964,.337,width,.306,.415,black)
             B(x,7.804,.314,width,.133,.351,tarnish)
             for(let s of S)B(x+s*(width*.5-.061),5.917,.323,.072,3.562,.138,black)
             portal(x,width*.862,low,black,3.793-low)
          }else{
             for(let j=-2;j<=2;j++){
                const u=j*.971
                G(u,low-.162,.062,0,()=>garment(0,.438,[0x9b282b,0xa37448,0x201e20,0xd3ac75,0xb03934][j+2]))
                R(u,4.698,.488,u,4.399,.488,.011,tarnish,5)
                votive(u,4.344,.49,.076,m.glow)
             }
             B(0,low+.123,.449,width,.217,.679,pearl)
             for(let s of S)B(1.652*s,5.362,.298,.024,2.484,.026,m.glow)
          }
          trueWindow(x,width,low+.043,8.124,black,active?1:3,.721)
       }
    }
    for(let j=-7;j<=7;j++){
       const x=j*(w-.572)/14
       B(x,11.037,.692,.042,4.924,.052,black)
       if(j!==3&&j!==-3)B(x,6.463,.683,.041,4.116,.051,black)
    }
    for(let y of [4.26,8.461,13.466])B(0,y,.692,w-.551,.073,.115,black)
    P(0,10.943,.644,w-.512,4.972,m.shop)
    sig(3,-.062,7.816,.779,4.272,.883,0x184b90)
    B(6.283,2.015,.511,.816,4.011,.211,pearl)
    sig(2,6.397,3.312,.831,.831,.496,0x181f24)
    for(let i=0;i<3;i++)B(6.284,1.45-i*.155,.631,.383,.096,.059,m.ruby)
  }
  function coat(x,y,z,col,n){
    G(x,y,z,0,()=>{
       const fur=0xcbb18a
       for(let s of S){
          R(s*.11,0,.013,s*.094,.883,.039,.066,0x34363b,7)
          egg(.101*s,.082,.067,.093,.097,.161,dark)
          R(s*.208,1.489,0,s*.297,.92,.047,.097,col,8)
          B(s*.301,.851,.038,.124,.132,.183,0x342f2d)
       }
       for(let i=0;i<6;i++){
          const r=.271-.023*cos(i*1.341)
          egg(0,.833+i*.131,0,r,.171,.162,col)
       }
       B(0,1.156,.142,.033,.682,.027,tarnish)
       egg(0,1.572,-.039,.239,.185,.19,fur)
       egg(0,1.689,.028,.132,.183,.149,dark)
       egg(0,1.803,.03,.142,.099,.151,n?0xbca97d:0xe9dfcb)
       for(let i=0;i<4;i++)B(.033,1.011+i*.116,.165,.019,.022,.023,cream)
       sig(48,-.231,1.412,.122,.119,.119)
    })
  }
  function aeolian(w,dy,top,side){
    const gold=m.ruby,stoneWall=0xd8cdb8,pale=0xdbd5c9,black=0x211f24
    const left=-w*.5,right=w*.5,lo=side?left+1.119:left,hi=side?right:right-1.119
    const L=hi-lo,C=(lo+hi)*.5
    B(C,(top-.951)*.5,.139,L,top+.951,.257,stoneWall)
    B(C,8.996,.269,L,7.358,.169,pale)
    B(C,10.553,.524,L,.117,.488,0xb5a48f)
    B(C,12.558,.523,L,.332,.821,pale)
    if(!side)sig(5,C,11.109,.799,7.331,.819,0x40362e)
    const count=side?8:3,width=side?(L-2.683)/count:3.018
    for(let j=0;j<count;j++){
       const x=C+(j+.5-count*.5)*width,ww=1.738,v=7.957
       facing(x,7.943,.418,ww,2.919,0,2,1)
       B(x,6.475,.434,1.979,.142,.409,0xb3a587)
       B(x,8.074,.475,.059,2.927,.103,tarnish)
       for(let s of S)B(x+s*.927,7.863,.414,.123,2.791,.258,ivoryWall)
       if(!near)continue
       const cap=9.342
       for(let s of S){
          B(x+s*.574,cap+.249,.497,.851,.131,.161,0xbbae98,0,0,-s*.44)
          const start=x+s*.39
          for(let i=0;i<7;i++){
             const t=i/6,X=start+s*t*(width*.5-.391),Y=9.986-.276*sin(t*PI)
             egg(X,Y,.487,.116,.118,.071,0x756953)
          }
       }
       R(x,cap+.103,.421,x,cap+.109,.483,.352,0x39352d,14)
       crownArc(x,cap+.133,.541,.387,0,2*PI,14,.037,gold)
       B(x,9.418,.554,.036,.751,.048,black)
       egg(x,10.057,.511,.182,.236,.096,0xa68e5d)
       for(let y of [7.13,8.045,8.955])B(x,y,.468,1.701,.053,.084,black)
    }
    if(near)for(let j=0;j<L/.322;j++)B(lo+.12+j*.322,12.308,.539,.158,.174,.349,ivoryWall)
    const wins=side?[5.71,6.201,4.936,5.851,5.549]:[4.43,7.179]
    const sum=wins.reduce((a,b)=>a+b,0),gap=(L-sum)/(wins.length+1)
    let p=lo+gap
    for(let [j,width]of wins.entries()){
       const x=p+width*.5,y=dy(x),entry=!side&&!j||side&&j===2
       p+=width+gap
       B(x,2.471,.357,width+.166,4.991,.174,black)
       B(x,5.011,.564,width+.368,.313,.717,gold)
       B(x,y-.011,.589,width+.277,.291,.533,grit)
       if(near){
          deep(x,y+.093,4.794,width,1,341+j,.479)
          if(!entry){
             for(let i=0;i<(side?2+(j%2):3);i++){
                const u=x+(i-(side&&j%2===0?.5:1))*1.243
                coat(u,y+.517,.655,[0x1b2c47,0xcd5731,0x284a4c,0x614128,0xcec4ad,0x304355,0x46334a][(i+j+(side?2:0))%7],i%2)
                B(u,y+.279,.662,.872,.439,.383,0x6e5265)
             }
             for(let n=0;n<6;n++){
                const a=PI*n/3
                R(x,3.195,.719,x+.687*cos(a),3.195+.687*sin(a),.719,.053,tarnish,5)
             }
             sig(4,x,4.122,.811,3.169,.371)
             for(let n=0;n<14;n++)egg(x+width*.447*sin(n*3.373),3.527+.781*cos(n*2.641),.633,.046,.049,.041,m.glow)
          }else portal(x,2.294,y,gold,3.292-y,.748)
          trueWindow(x,width,y+.11,4.789,gold,entry?1:4,.918)
       }
    }
    if(side)return
    // The quarter-round corner is glazed from the diagonal door to
    // the coped limestone cornice, with brass plates following the arc.
    for(let j=0;j<12;j++){
       const t=(j+.5)*H/12
       G(right-1.119,0,-1.119,t,()=>{
          B(0,6.04,1.564,.26,13.174,.633,stoneWall)
          for(let [y,d,h,col]of [[4.966,1.941,.329,gold],[6.358,1.946,.153,0xb49661],[11.684,1.961,.181,grit],[12.524,1.987,.331,pale]])B(0,y,d,.289,h,.162,col)
          B(0,2.337,1.928,.277,4.857,.071,0x423f37)
          if(j>1&&j<10){
             B(0,7.922,1.941,.273,2.849,.091,0x323639)
             for(let y of [6.523,7.414,8.677,9.32])B(0,y,2.018,.289,.069,.073,bronze)
             if(j%2)B(.137,7.922,2.025,.059,2.879,.112,gold)
          }
          if(near){
             if(j===0||j===10||j===5)B(.129,2.411,2.014,.067,4.989,.086,gold)
             if(j>0&&j<11)P(0,2.431,2.028,.283,4.701,m.shop)
             B(0,3.386,2.062,.297,.124,.083,gold)
          }
       })
    }
    G(right-1.119,0,-1.119,PI*.25,()=>{
       sig(48,0,4.113,2.128,1.012,1.012)
       portal(0,1.851,dy(right),gold,3.213,2.049)
       crownArc(0,9.423,2.181,.384,0,PI,13,.088,bronze)
       egg(0,9.938,2.114,.169,.189,.087,bronze)
    })
  }
  function carry(x,y,z,b,material,j=0){
    const h=.622*b,slim=j%3===2
    G(x,y,z,0,()=>{
       B(0,h*.5,0,b*.873,h,.17,material)
       B(0,h*.729,.049,b*.883,h*.471,.122,material)
       for(let s of S){
          B(s*b*.431,h*.49,.011,b*.061,h*.942,.139,material,0,0,s*.05)
          R(s*b*.331,.024,.073,s*b*.351,h*.909,.081,.009,tarnish,4)
       }
       crownArc(0,h,-.011,b*(slim?.24:.32),0,PI,8,.021,material)
       B(0,h*.524,.121,.071,.039,.031,m.ruby)
       B(.197,h*.743,.125,.054,.143,.026,material,0,0,.24)
    })
  }
  // East 54th. The three leather goods windows share a dark fine-grid
  // frame, with the east wing stepping back to the residences' canopy.
  function coach(w,dy,h,side){
    const edge=-w*.5,end=w*.5,slab=0x191918,frame=0x2a2520
    const display=[0x672a28,0xf0d9bf,0x1e2722,0xcc742d,0xa8253a,0xa68154,0xc5a655]
    B(0,(h-.91)*.5,.122,w-.042,h+.91,.223,ivoryWall)
    const a=side?edge+7.089:edge,b=side?end:edge+8.464,len=b-a,c=(a+b)/2
    B(c,6.141,.287,len,13.869,.152,frame)
    B(c,h-.114,.428,len+.113,.214,.299,dullBlack)
    for(let [low,top]of [[4.867,8.628],[9.204,h-.368]]){
       const H=top-low,y=(low+top)*.5
       const n=Math.round(len/2.226)
       facing(c,y,.392,len-.357,H,10,n,1)
       for(let j=0;j<=n;j++){
          const x=a+.151+(len-.302)*j/n
          B(x,y,.485,.088,H,.122,frame)
          if(near&&j<n)for(let i=1;i<7;i++)B(x+(len-.302)/n*i/7,y,.439,.021,H,.048,bronze)
       }
       if(near)for(let j=0;j<11;j++)B(c,low+H*(j+.5)/11,.454,len-.238,.036,.054,0x574b3e)
    }
    const X=side?end-3.788:c
    B(c,8.925,.496,len,.283,.273,slab)
    B(X,8.961,.626,side?7.386:len-.311,1.636,.284,slab)
    if(near)for(let s of S)R(X+s*.081,9.488,.811,X+s*.387,9.598,.81,.066,m.ruby,7)
    sig(8,X,8.951,.811,4.567,.776,0xf2ce8b)
    sig(9,X,8.494,.806,1.931,.258,0xe4c887)
    const count=side?6:3,W=(len-.239)/count
    for(let j=0;j<count;j++){
       const x=c+(j+.5-count*.5)*W,y=dy(x),entry=side&&j===2||!side&&j===1
       B(x,4.396,.575,W,.779,.498,slab)
       B(x,y-.112,.511,W,.471,.524,slab)
       const left=x-W*.5
       B(left,2.003,.541,.111,4.287,.266,slab)
       if(entry)sig(8,x,4.366,.841,2.034,.529,0xe5cf9c)
       if(!near)continue
       deep(x,y+.123,4.087,W-.083,1,j+685,.399)
       if(entry){
          portal(x,Math.min(2.378,W-.184),y,slab,3.462-y,.724)
       }else{
          const bags=side?4:2
          for(let k=0;k<bags;k++){
             const u=x+((k+.5)/bags-.5)*W*.864,p=y+.551+.245*sin(k*2+j)
             B(u,(y+p)*.5,.642,.778,p-y,.357,0xa36a40)
             carry(u,p,.647,.593,display[(j+k)%7],j+k)
             R(u,p+2.406,.522,u,p+1.011,.529,.011,m.ruby,5)
             egg(u,p+1.043,.538,.071,.083,.071,m.glow)
          }
          if(side&&j===4){
             for(let q=0;q<10;q++){
                const u=x+(q-4.5)*.347,H=1.951+sin(q*.633)*.371+.073*q
                G(u,H,.604,0,()=>carry(0,0,0,.562,display[(q+2)%7],q))
             }
          }else{
             B(x,2.427,.583,W-.493,.046,.298,m.ruby)
             for(let q=0;q<bags;q++)carry(x+(q+.5-bags*.5)*.801,2.459,.612,.567,display[(j+q+3)%7],q)
          }
       }
       trueWindow(x,W-.079,y+.122,4.142,slab,side?3:1,.883)
    }
    B(b-.123,h*.5,.571,.236,h,.326,slab)
    B(a+.123,h*.5,.571,.236,h,.326,slab)
    if(side){
       // Back entrance flanked by a dark metal frame and vertical banners.
       const x=edge+3.578,y=dy(x)
       B(x,h*.5,.171,7.017,h,.323,0xb9a68a)
       facing(x,9.493,.339,4.997,6.078,9,2,2)
       B(x,2.686,.357,4.926,6.311,.209,slab)
       if(near){
          deep(x,y+.083,5.741,4.783,4,665,.503)
          portal(x,2.927,y,bronze,3.447,.729)
          trueWindow(x,4.823,y+.096,5.834,bronze,3,.821)
       }
       B(x,3.802,.977,5.547,.284,2.763,bronze)
       B(x,3.734,2.327,5.383,.037,.132,m.glow)
       sig(20,x,4.367,.626,1.053,.644)
       for(let s of S)R(x+s*2.398,3.907,2.079,x+s*2.398,5.775,.468,.033,m.ruby,6)
       return
    }
    const A=b+.026,D=A+5.301,left=(A+D)*.5,right=(D+end)*.5
    for(let s of S){
       const sw=s<0,x=sw?left:right,W=sw?D-A:end-D,y=dy(x)
       B(x,(h-.791)*.5,.269,W-.045,h+.791,.292,sw?0xc1c2c4:0xffeed3)
       B(x,2.168,.418,W-.312,5.027,.166,slab)
       for(let q of S)B(x+q*(W*.5-.107),h*.5,.451,.118,h,.286,sw?m.ruby:dark)
       if(sw){
          if(near)for(let j=0;j<19;j++){
             const u=x+(j-9)*.257
             B(u,8.419,.43,.07,8.751,.026,0xe3dcd6,0,0,.019*sin(j*2))
          }
       }else{
          if(near)for(let j=0;j<11;j++)B(x+(j-5)*.33,9.103,.467,.27,7.607,.196,j%2?ivoryWall:cream,0,0,.017)
       }
       sig(sw?10:23,x,sw?7.788:5.234,.673,W-.528,sw?.476:.647,sw?0xfffbf4:0x18212b)
       if(near){
          deep(x,y+.058,4.502,W-.334,sw?8:3,sw?68:685,.531)
          portal(x+.619,1.673,y,sw?m.ruby:frame,3.101,.71)
          const X=x-.986
          for(let j=0;j<4;j++){
             const Y=.661+j*.781
             B(X,Y,.697,1.25,.049,.277,m.ruby)
             if(sw){
                egg(X,Y+.098,.717,.264,.082,.064,display[j],.074)
                B(X-.213,Y+.174,.716,.076,.202,.114,display[j],0,0,-.319)
                B(X-.198,Y+.171,.721,.023,.134,.054,m.ruby)
             }else jewel(X,.592,Y,bronze,j%3)
          }
          trueWindow(x,W-.292,y+.092,4.491,slab,2,.884)
       }
    }
  }
  function office681(w,dy,h){
    const BL=0x38302a,left=-w*.5+1.189,center=.652
    B(0,(h-1)*.5,.159,w-.013,h+1,.299,cream)
    for(let x of [-3.711,2.733]){
       B(x,h*.5,.442,.951,h,.682,ivoryWall)
       for(let y of [.144,4.39,h-.294])B(x,y,.539,1.081,.281,.676,cream)
    }
    const y=dy(center)
    deep(center-.294,y+.081,h-.553,w-3.151,8,681,.343)
    B(.21,4.398,.598,w-.297,.248,.46,stone)
    B(center,3.6,.638,5.377,.17,.578,BL)
    B(center,3.477,1.275,5.123,.243,2.171,BL)
    B(center,3.552,2.31,5.161,.084,.146,m.ruby)
    B(left,2.812,.581,2.179,.561,.473,BL)
    sig(21,left,2.817,.867,.963,.478)
    sig(11,left,3.218,.586,1.741,.277,0x544432)
    if(near){
       portal(left,1.873,dy(left),m.ruby,2.534,.571)
       deep(left,dy(left)+.074,2.551,1.741,1,21,.367)
       trueWindow(center,4.978,y+.051,h-.477,bronze,4,.912)
       portal(center,2.203,y,m.ruby,3.263,.749)
       for(let j=0;j<4;j++)for(let i=0;i<3;i++){
          const X=center+(j-1.5)*1.147,Y=4.983+i*1.193
          for(let s of S)R(X-.542,Y+s*.531,.651,X+.542,Y-s*.531,.651,.023,m.ruby,5)
       }
       for(let s of S){
          R(center+s*1.933,3.542,2.193,center+s*1.933,5.587,.561,.033,bronze,6)
          G(center+s*3.881,y-.144,.078,0,()=>garment(0,.499,s<0?0x634430:0x302e29))
       }
    }
    B(0,h-.211,.493,w,.386,.944,ivoryWall)
    for(let j=-8;j<=8;j++)B(j*(w-.73)/16,h-.485,.483,.213,.173,.441,buff)
  }
  // 677 Fifth. Two open exhibition floors under a full-width
  // faceted volume. The four-colour emblem hangs off the glass itself.
  function msMark(x,y,z,r){
    const shades=[0xea4011,0x65a219,0x00a5ee,0xffb200]
    for(let j=0;j<4;j++){
       const X=x+(j%2-.5)*r,Y=y+(j<2?.5:-.5)*r
       B(X,Y,z,r*.971,r*.971,.092,shades[j])
       P(X,Y,z+.066,r*.947,r*.947,shades[j])
    }
  }
  function microsoft(w,dy,h){
    const grey=0xbec7c7,office=0xeff1eb,night=0x111820,frame=m.frost
    const width=w-2.789,y=dy(0)
    B(0,(h-.768)*.5,.181,w-.029,h+.768,.216,grey)
    for(let s of S){
       const x=s*(w*.5-.686)
       B(x,h*.5,.438,1.323,h,.366,office)
       B(x,1.853,.452,1.289,4.348,.386,frame)
       for(let j=0;j<5;j++){
          const H=3.727+2.083*j
          B(x,H,.634,1.317,.031,.027,frame)
       }
       msMark(x,3.002,.75,.472)
       sig(12,x,2.289,.836,1.048,.329,dullBlack)
    }
    B(0,10.948,.385,width,5.531,.176,night)
    // Low relief across the LED screen. Diagonal waves catch the sun
    // where adjoining city lots form a deep natural shadow.
    if(near)for(let j=0;j<23;j++){
       for(let i=0;i<9;i++){
          const a=(j+.5)/23-.5,b=(i+.5)/9-.5,r=Math.hypot(a,b*.5)
          const C=Math.floor(200+27*cos(27*r))
          const col=(C<<16)+((C-4)<<8)+(C-3)
          B(a*width,11.062+b*5.097,.543+.057*cos(27*r),width/23-.011,.554,.112,col,0,-.117*cos(27*r),0)
       }
    }
    for(let j=0;j<3;j++)B(0,h-.759+.167*j,.585,width,.085,.116,graphite)
    B(0,8.244,.521,width,.103,.184,office)
    B(0,4.257,.656,width,1.117,.177,office)
    B(0,4.722,.801,width,.114,.072,m.glow)
    B(0,5.116,.543,width,.177,.157,frame)
    sig(12,0,4.262,.869,2.903,.689)
    if(near){
       deep(0,4.869,8.105,width,0,672,.329)
       deep(0,y+.069,3.698,width,6,219,.329)
       for(let j=-2;j<=2;j++){
          const x=j*2.411
          B(x,5.799,.469,1.267,.077,.283,office)
          B(x,5.338,.461,.493,.812,.19,frame)
          B(x,5.995,.461,.526,.332,.128,night,-.228)
          sig(51,x,6.009,.559,.457,.275)
          for(let q of [6.959,8.011,3.419])B(x,q,.497,2.296,.043,.173,m.glow)
       }
       B(-4.326,y+1.421,.509,3.926,3.171,.157,night)
       sig(51,-4.329,1.456,.599,3.778,2.886)
       sig(26,-4.361,2.716,.656,3.158,.374)
       for(let s of S){
          const x=3.577+s*1.223
          const H=y+.882
          B(x,H,.539,2.382,.056,.273,0xc59471)
          for(let u of [-.928,0,.928]){
             B(x+u,H+.221,.476,.476,.319,.074,night,0,-.08)
             sig(51,x+u,H+.231,.532,.455,.29)
          }
          for(let q of S)B(x+.976*q,H-.408,.513,.067,.782,.143,frame)
       }
       portal(-.139,3.841,y,frame,3.441-y,.769)
    }
    trueWindow(0,width,y+.08,h-.16,frame,4,.88)
    if(near){
       for(let j=-1;j<=1;j++)for(let i=0;i<5;i++){
          const x=j*width*.25,Y=2.266+2.579*i
          R(x,Y,.581,x,Y,.912,.019,frame,5)
          B(x,Y,.94,.089,.089,.081,frame)
       }
    }
    msMark(.019,7.156,1.031,.893)
  }
  // 680 Fifth. The northern end continues the office floor plate on
  // three levels. The two-storey Swarovski room at the southern end
  // projects a separate terrace below the recessed ribbon windows.
  function crystal(x,y,z,r,col){
    G(x,y,z,0,()=>{
      const q=[[.478,1.02],[.879,.509],[.879,-.509],[.478,-1.02],[-.478,-1.02],[-.879,-.509],[-.879,.509],[-.478,1.02]]
      for(let j=0;j<8;j++){
         const [u,v]=q[j],[U,V]=q[(j+1)%8]
         R(u*r,v*r,0,U*r,V*r,0,.071*r,col,7)
         R(u*r*.899,v*r*.899,.028,U*r*.899,V*r*.899,.028,.024*r,m.glow,6)
      }
      if(!near)return
      R(0,-1.127*r,0,0,-.939*r,0,.084,m.ruby,6)
      B(0,-r*.381,.017,r*.899,.077,.224,col)
      for(let j=0;j<3;j++){
         egg((j-1)*r*.239,-r*.192,.093,r*.109,r*(j===1?.281:.142),.088,m.frost,j===0?.229:-.199)
      }
    })
  }
  function avenue680(w,dy,h,side){
    const end=w*.5,start=-end,iron=0x303438,pewter=0x828887,dust=0xb8aea3
    const len=side?w-5.78:w-.633,hall=side?start+len*.5+.277:.133
    const n=side?8:9,X=len/n
    B(0,(h-.916)*.5,.137,w-.024,h+.916,.248,dust)
    B(hall,(h-.761)*.5,.283,len+.381,h+.761,.138,iron)
    B(hall,h-.216,.517,len+.417,.372,.877,slateGlass)
    const bands=[0,4.116,7.991,h-.433]
    const blush=0xec98a2,silk=0xe2ac66,verdigris=0x5c8b7a
    for(let i=0;i<n;i++){
       const x=hall+X*(i+.5-n*.5),y=dy(x),store=!side&&i<5
       const entry=side?i===3:i===2||i===6
       for(let j=0;j<3;j++){
          const low=j?bands[j]:y+.071,top=bands[j+1],H=top-low
          B(x,top,.649,X+.037,.127,.241,iron)
          if(j===2||!store&&j===1){
             facing(x,low+H*.5,.396,X-.117,H-.211,5,2,1)
             B(x,top-.232,.489,X-.187,.107,.172,pewter)
             B(x,low+.256,.512,X-.155,.419,.169,iron)
             continue
          }
          if(near){
             deep(x,low+.014,top-.111,X-.127,store?8:6,i+4*j,.383)
             B(x,top-.148,.481,X-.264,.072,.126,m.glow)
             if(store){
                let col=j?silk:i<2?blush:verdigris
                if(!entry){
                   B(x,low+H*.48,.447,X-.312,H-.257,.079,col)
                   for(let f=0;f<15;f++)B(x+(f-7)*X*.058,low+H*.492,.514,.027,H-.32,.078,col)
                   crystal(x,low+H*.531,.703,j?1.188:1.377,j?m.ruby:0xeacdb7)
                }else if(j){
                   for(let k=0;k<8;k++){
                      const Y=low+.319+.284*k,u=x-(k-3.5)*.287
                      B(u,Y,.613,.393,.287,.312,blush)
                      R(u,Y,.741,u,Y+1.074,.747,.021,m.ruby,5)
                   }
                   R(x+1.148,low+1.263,.744,x-1.168,top-.184,.742,.035,m.ruby,6)
                }
             }else if(!entry){
                for(let s of S){
                   const u=x+s*.651
                   B(u,y+.256,.626,.701,.481,.281,buff)
                   egg(u,y+1.116,.596,.291,.753,.176,verdigris,s*.053)
                }
             }
             if(!j&&entry)portal(x,X-.579,y,store?m.ruby:iron,3.484-y,.751)
          }
       }
       const pillar=!side?i<5?7.941:h-.209:h-.189
       trueWindow(x,X,y+.077,pillar,iron,2,.922)
       B(x-X*.5,pillar*.5,.916,i%3?.073:.164,pillar,.267,iron)
       B(x,y-.089,.615,X,.337,.769,slateGlass)
    }
    if(!side){
       const x=hall-X*2
       B(x,7.991,1.341,X*5.047,.201,2.731,iron)
       for(let j=0;j<6;j++)B(x+X*(j-2.5),8.071,1.126,.066,.082,2.731,pewter)
       B(x,3.984,.994,7.593,.833,.152,0xc88c88)
       sig(6,x,3.987,1.121,7.299,1.092)
       const arch=hall+X*2
       B(arch,4.118,.914,X*1.54,.946,.639,iron)
       sig(7,arch,4.127,1.289,1.626,.918)
    }else{
       const x=end-2.628,y=dy(x)
       B(x,h*.5,.191,4.917,h,.367,ivoryWall)
       facing(x,8.293,.409,3.573,6.071,9,2,2)
       B(x,2.127,.532,3.709,4.633,.269,iron)
       if(near)for(let i=0;i<27;i++)B(x,y+.14+i*.151,.718,3.563,.074,.113,pewter)
       B(x,4.511,.647,3.811,.098,.863,bronze)
       sig(7,x,4.817,.671,1.076,.463,iron)
    }
  }
  // 673 and 675 border the unoccupied retail corner. Lithographs in
  // the darkened bays alternate with frosted glass and construction signs.
  function lastBays(w,dy,h,side,corner){
    const stoneWall=0xc3b69f,base=0x1c2632,wood=0x574a3a
    const width=side?w*.94:w-.922,n=side?6:2
    B(0,(h-.85)*.5,.147,w-.011,h+.85,.276,stoneWall)
    B(0,h-.211,.311,w-.022,.324,.781,cream)
    B(0,h-.473,.387,w-.022,.142,.446,buff)
    if(h>9.881){
       const count=side?7:2
       for(let j=0;j<count;j++){
          const x=width*((j+.5)/count-.5)
          facing(x,10.712,.334,2.139,3.966,0,2,1)
          B(x,8.738,.454,2.319,.177,.453,ivoryWall)
          B(x,12.75,.422,2.263,.195,.398,buff)
          B(x,10.721,.453,.058,4.015,.118,wood)
          for(let s of S)B(x+1.086*s,10.742,.421,.114,4.243,.197,cream)
       }
    }
    const b=width/n
    for(let j=0;j<n;j++){
       const x=b*(j+.5-n*.5),y=dy(x),entry=side?j===2:corner?j===0:j===1
       B(x,3.542,.426,b-.151,7.769,.214,base)
       B(x,7.529,.461,b+.02,.286,.462,wood)
       B(x,3.673,.538,b-.067,.278,.301,wood)
       facing(x,5.598,.549,b-.345,3.467,2,2,1)
       B(x,y-.156,.574,b-.111,.627,.451,grit)
       if(near){
          const offset=corner?1:0
          B(x,1.799,.574,b-.39,3.501,.056,[0x384755,0x2c3f53,0x395266][(j+offset)%3])
          if(entry){
             portal(x,2.174,y,wood,3.209-y,.683)
             if(!side&&!corner)sig(22,x,3.277,.721,1.312,.369)
             for(let i=0;i<3;i++){
                const X=x-.692+.73*i,Y=1.528+.141*cos(i*1.91)
                B(X,Y,.643,.411,.542,.011,cream)
                B(X,Y+.186,.661,.308,.036,.013,0xa33930)
                for(let q=0;q<5;q++)B(X,Y+.104-q*.049,.66,.275,.019,.012,0x393e43)
             }
          }else{
             sig(16,x,1.542,.629,2.511,.37,0xd4c7a4)
             for(let s of S)B(x,1.536+.296*s,.641,2.464,.027,.031,tarnish)
          }
          trueWindow(x,b-.159,y+.111,7.263,wood,2,.815)
       }
    }
    for(let s of S)B(s*(w*.5-.153),3.598,.415,.277,7.792,.377,ivoryWall)
    B(0,7.879,.344,w,.099,.782,cream)
  }
  function jewelFlag(x,y,z,dir){
    G(x,y,z,dir,()=>{
       R(0,0,0,0,2.171,3.947,.051,m.frost,7)
       egg(0,2.173,3.966,.091,.091,.091,m.ruby)
       const n=7
       for(let i=0;i<n;i++){
          const v=(i+.5)/n,u=.126*sin(v*PI*2),a=.228*cos(v*PI*2)
          const h=1.263+v*.807-.113*sin(v*PI),D=1.708+2.239*v
          for(let r=0;r<13;r++){
             const navy=i<3&&r>5
             B(u,h+(r-12.5)*.093,D,.017,.112,.364,navy?0x22345a:r%2?cream:0xb43240,a,-.239)
             if(near&&navy&&r%2)for(let s of S)B(u+s*.015,h+(r-12.5)*.093,D,.026,.031,.032,0xe5e1d7)
          }
       }
    })
  }
  function pleats(x,y,w,h){
    const n=Math.round(w/.326)
    const colors=[0xc4487b,0xe185a7,0xeaa0b8,0xc54e84]
    B(x,y,.373,w,h,.121,0xdf7c95)
    for(let i=0;i<n;i++){
       const u=x+(i+.5-n*.5)*w/n
       B(u,y,.511+.021*sin(i*3),w/n+.062,h-.19,.062,colors[i%4],i%2?-.33:.33,0,.085*sin(i*2))
       if(near)B(u,y-h*.434,.621,w/n-.039,.181,.039,m.blush)
    }
    trueWindow(x,w,y-h*.5,y+h*.5,graphite,Math.round(w/2),.839)
  }
  function haloProduct(x,y,z,a,col){
    G(x,y,z,a,()=>{
       R(0,.186,0,0,1.129,0,.052,m.frost,8)
       B(0,.116,0,.243,.206,.263,0x38343b)
       const n=11
       for(let s of S){
          R(.259*s,1.029,0,.259*s,1.66,0,.033,col,7)
          if(near)crownArc(0,s>0?1.66:1.029,0,.259,s>0?0:PI,s>0?PI:2*PI,n,.034,col)
       }
       B(0,.029,0,.469,.043,.439,col)
       B(0,.231,.122,.051,.028,.022,m.glow)
    })
  }
  function shop640(w,dy,h,side){
    const left=-w*.5,right=w*.5,black=0x1d1921,red=0x9b2a28
    const silver=m.frost,bronze=0x57473a
    B(0,(h-.84)*.5,.132,w-.029,h+.84,.247,black)
    const lim=side?right-11.112:right-7.689
    const begin=side?right-10.887:left+.271,end=side?right:lim
    const L=end-begin,c=(begin+end)*.5,y=dy(c)
    for(let j=0;j<2;j++)pleats(c,6.447+j*3.103,L,3.074)
    B(c,11.967,.447,L,1.706,.351,graphite)
    for(let i=0;i<L/1.316;i++)B(begin+i*1.316,11.97,.666,.033,1.734,.023,rails)
    B(c,4.678,.929,L+.187,.453,2.417,black)
    B(c,4.489,.887,L,.072,2.283,0x39333a)
    if(near)for(let j=0;j<L/.847;j++)B(begin+.31+j*.847,4.426,1.487,.105,.06,.117,m.glow)
    sig(17,c-.446,4.695,2.205,6.477,.421)
    const entry=side?c:c-1.522,lPane=entry-3.127,rPane=entry+3.127
    B(entry,2.016,.318,6.413,4.773,.089,red)
    if(near){
       deep(entry,y+.031,4.406,6.104,8,641,.43)
       portal(entry,3.491,y,silver,3.677-y,.778)
       trueWindow(entry,6.206,y+.04,4.446,silver,4,.888)
    }
    for(let s of S){
       const a=s<0?begin:rPane,b=s<0?lPane:end,u=(a+b)/2,len=b-a,Y=dy(u)
       const col=!side&&s>0?red:0x30242a
       B(u,(Y+4.406)*.5,.48,len,4.431-Y,.212,col)
       if(near)for(let j=0;j<len/.254;j++){
          B(a+.131+.254*j,2.132,.676,.221,4.471,.137,col,.274)
       }
       if(side)continue
       const U=s<0?u:u-1.419
       B(U,2.074,.754,4.752,3.425,.211,black)
       if(near){
          deep(U,.564,3.589,4.401,8,s>0?833:673,.884)
          for(let q of S){
             G(U+q*.973,.159,.492,0,()=>garment(0,.573,s<0?0xc14a71:0x5b466c))
             for(let j=0;j<5;j++){
                const v=U+q*(1.913-.108*j)
                B(v,2.144,.986,.238,3.011,.098,j%2?0x632234:red,q*.211,0,.053*q)
             }
          }
          trueWindow(U,4.459,.559,3.655,black,1,1.199)
       }
       sig(17,U,.432,.969,2.797,.237)
       if(s>0&&near){
          // Chased brass fins on the red corner bay.
          for(let q of S)for(let j=0;j<11;j++){
             const x=end-1.667+q*(.14+j*.093)
             egg(x,1.882+.086*j,.834,.094,.561-j*.016,.094,0xd5aa5b,-q*(.14+j*.068))
          }
       }
    }
    if(!side){
       const x=(lim+right)*.5,W=right-lim,low=dy(x)
       B(x,6.142,.381,W,14.091,.267,black)
       deep(x,low+.121,11.453,W-1.339,6,648,.548)
       if(near){
          sig(51,x,7.698,.621,W-1.597,5.794,0xdbe1ea)
          B(x,3.89,.752,3.347,1.032,.484,black)
          sig(18,x,3.929,1.053,2.366,.681)
          portal(x,2.991,low,silver,3.328-low,.799)
          for(let s of S){
             B(x+s*2.339,low+.257,.746,1.101,.497,.379,cream)
             haloProduct(x+s*2.351,low+.513,.813,s*.621,s===1?silver:0xe6e5d6)
          }
          trueWindow(x,W-1.293,low+.089,11.494,black,3,1.154)
          for(let s of S)jewelFlag(c+s*4.713,13.662,.553,s*.076)
       }else facing(x,7.639,.606,W-1.302,6.194,6,3,1)
    }else{
       const width=lim-left,c=(lim+left)*.5
       B(c,(h-.857)*.5,.327,width,h+.857,.289,ivoryWall)
       B(c,11.712,.482,width-.076,2.12,.496,buff)
       B(c,5.548,.536,width,.542,.554,graphite)
       const n=7
       for(let j=0;j<n;j++){
          const x=c+width*((j+.5)/n-.5),W=width/n-.471,y=dy(x)
          facing(x,8.251,.489,W,4.514,10,2,1)
          B(x,2.287,.598,W,5.997,.171,graphite)
          if(j===2||j>4){
             if(near)for(let i=0;i<29;i++)B(x,y+.124+i*.163,.765,W-.341,.117,.081,0x777373)
          }else{
             deep(x,y+.072,5.208,W-.28,4,j+41,.739)
             if(j===3){
                portal(x,2.513,y,m.frost,3.092,.863)
                B(x,3.424,1.167,W+.831,.216,1.779,black)
                sig(44,x,3.431,2.149,1.376,.347)
             }
             trueWindow(x,W-.28,y+.111,5.223,black,3,.999)
          }
       }
    }
  }
  // The entry slope at 650 is 23.5 degrees. The pleats share that
  // angle, but only the upper/lower edges are clipped to the panel run.
  // Each half-rib carries its own normal. Opposite towers on Fifth slide
  // across the folds separately as the player passes the building.
  function ribGlass(a,b,lo,hi,pitch,z,steps,material){
    const positions=[],uvs=[],ix=[],step=.606,depth=.073
    function strip(left,right,z0,z1){
       const start=max(a,(lo-right)/pitch),end=min(b,(hi-left)/pitch)
       if(end-start<.004)return
       const xs=[start,(lo-left)/pitch,(hi-right)/pitch,end].map(x=>min(max(start,x),end)).sort((u,v)=>u-v)
       const dot=(x,y)=>{
          const k=(y-left-x*pitch)/(right-left)
          positions.push(x,y,z+z0+k*(z1-z0))
          uvs.push((x-a)/(b-a),(y-lo)/(hi-lo))
       }
       for(let j=0;j<3;j++){
          let x=xs[j],u=xs[j+1]
          if(u-x<.002)continue
          const L=max(lo,x*pitch+left),U=min(hi,x*pitch+right)
          const l=max(lo,u*pitch+left),v=min(hi,u*pitch+right)
          const i=positions.length/3
          if(U-L<.002&&v-l<.002)continue
          dot(x,L);dot(u,l)
          if(v-l>.001){dot(u,v);ix.push(i,i+1,i+2)}
          if(U-L>.001){
             const n=positions.length/3
             dot(x,U);ix.push(i,n-1,n)
          }
       }
    }
    for(let i=0;i<steps;i++){
       const j=2.082+i*step
       strip(j,j+step*.584,-depth,depth)
       strip(j+step*.584,j+step,depth,-depth)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
    g.setIndex(ix);g.computeVertexNormals()
    k.add(g,material,M.identity())
  }
  function sportsShoe(x,y,z,size,col){
    G(x,y,z,0,()=>{
       egg(0,.09*size,0,.24*size,.053*size,.099*size,0xe9e2d8)
       egg(-.016*size,.147*size,0,.201*size,.084*size,.099*size,col,-.182)
       egg(-.116*size,.228*size,0,.097*size,.081*size,.087*size,col)
       sig(50,-.043*size,.147*size,.104*size,.215*size,.184*size)
    })
  }
  function fieldhouse(w,dy,top,side){
    const black=0x191d22,steel=m.frost,red=0xd9271c,blueGrey=0x3f474d,core=0x99928a
    const alpha=23.5*PI/180,slope=Math.tan(alpha),edge=-w*.5,end=w*.5
    const left=side?edge:edge+3.293,right=side?edge+13.88:end,len=right-left,c=(left+right)*.5
    B(0,(top-1)*.5,.141,w-.038,top+1,.269,blueGrey)
    const lo=dy(c),row=4.077,n=side?6:11,pitch=len/n
    const front=side?.886:.929
    B(c,top-.396,.467,len,.789,.986,black)
    B(c,(top-1.587)*.5,.289,len-.041,top-.146,.127,black)
    if(!side)B(right-3.911,5.661,.505,7.524,1.786,.073,0x44393a)
    for(let j=0;j<6;j++)k.phases(function sportFloor(){
       const Y=.986+j*row,opaque=side||j%2===0
       if(j){
          B(c,Y-.077,.493,len-.065,.214,.357,opaque?black:blueGrey)
          if(!side)B(c-2.754,Y+.127,.494,16.944,.106,.152,m.glow)
       }
       if(!near){
          facing(c,Y+1.756,.376,len-.223,row-.293,6,n,1);return
       }
       if(j===5){
          B(c,Y+2.327,.392,len-.192,4.807,.057,0xd5ceb9)
          if(!side)sig(31,c,Y+2.376,.48,len-.794,4.754,0x242424)
          else sig(15,c,Y+2.029,.453,len-1.231,.897,0x23272c)
          for(let a=0;a<n;a++)B(c+pitch*(a+.5-n*.5),Y+.433,.554,pitch-.116,.127,.141,m.glow)
          return
       }
       if(j===0)return
       const offset=side?c:c-4.119
       const width=side?len-.285:len-9.103
       deep(offset,Y+.087,Y+row-.196,width,j%2?1:7,j+650,.396)
       if(!side){
          B(end-4.191,Y+2.029,.425,7.983,4.108,.099,black)
          B(end-5.381,Y+1.501,.491,.771,4.87,.158,red)
          if(j===3)for(let q=0;q<12;q++){
             const x=right-8.322+q*.601
             B(x,Y+q*.337,.594,.637,.316,.166,q%3===0?0x821511:0xc93221)
             B(x,Y+q*.337+.161,.646,.623,.022,.099,m.glow)
          }
       }
       for(let i=0;i<(side?3:5);i++){
          const x=offset+(i-(side?1:2))*2.997
          const suit=[0x212326,0xbcc1c1,0x565556,0xb29b75,0x373946][i]
          if(j%2){
             B(x,Y+.431,.522,1.228,.689,.168,black)
             G(x,Y+.365,.535,0,()=>garment(0,.078,suit))
          }else{
             for(let v=0;v<3;v++){
                B(x,Y+.574+v*.912,.521,2.493,.055,.257,0x626566)
                for(let s of S)sportsShoe(x+s*.574,Y+.617+v*.912,.568,1.329,suit)
             }
          }
       }
    })
    k.phases(function sportShop(){
    const bays=side?3:5
    for(let j=0;j<bays;j++){
       const W=len/bays,x=left+(j+.5)*W,y=dy(x)
       deep(x,y+.056,4.887,W-.061,j===bays-1?8:1,650+j,.401)
       if(near){
          B(x,4.66,.495,W-.28,.076,.139,m.glow)
          if(!side&&j===bays-1){
             portal(x,4.106,y,steel,2.79-y,.759)
             for(let s of S){
                B(x+s*2.387,2.322,.535,.167,4.951,.189,red)
                B(x+s*1.867,1.585,.766,.042,2.901,.119,m.glow)
             }
             B(x,2.989,.727,4.259,.168,.417,graphite)
             sig(15,x,2.997,1.011,2.886,.319)
          }else{
             B(x,y+.217,.529,W-.437,.383,.254,0x8e958f)
             for(let i=0;i<4;i++){
                const u=x+(i-1.5)*W*.196,plinth=y+.492+((j+i)%4)*.331
                B(u,(plinth+y)*.5,.593,.755,plinth-y,.275,i%2?black:0x8d281a)
                sportsShoe(u,plinth,.654,1.369,[0xe96e47,0x334740,0xdacdbc,0x353740][i])
             }
          }
       }
       B(x,y-.089,.632,W,.293,.631,graphite)
    }
    })
    k.phases(function foldedFront(){
    for(let j=0;j<=n;j++){
       let x=left+j*pitch
       B(x+.021,top*.484,front,.123,top-.399,.139,black)
       if(near)B(x+.051,top*.493,front+.068,.027,top-.503,.054,steel)
    }
    for(let j=1;j<6;j++)B(c,.967+j*row,front,len,.139,.151,black)
    if(near&&!side){
       const high=.956+5*row
       ribGlass(left,right,lo+.099,high,slope,.864,53,m.shop)
       const y=dy(11)
       const a=(y+.114-2.082)/slope,b=right
       const height=2.082+slope*right
       const diag=Math.hypot(b-a,height-y-.114)
       B((a+b)*.5,(height+y+.114)*.5,.97,diag,.247,.215,black,0,0,alpha)
       P(c,high+2.132,.871,len,4.191,m.shop)
       // Top diagonal kisses the north corner. The lower door banks
       // sit nearly flush with the pavement beyond the angled glass.
       P(right-3.841,1.629,.618,7.524,3.386,m.shop)
       sig(50,right-3.782,8.066,1.169,5.797,4.769)
       B(left+.226,10.78,.517,.245,20.412,.122,0x507ca6)
       for(let j=0;j<25;j++)B(left+.267,1.45+j*.792,.668,.393,.117,.079,m.glow,0,0,j%2?.668:-.668)
    }else P(c,top*.488,.869,len,top-.787,m.shop)
    if(!side){
       const x=edge+1.661
       for(let j=0;j<18;j++){
          const height=top/18
          B(x,(j+.5)*height,.568,3.278,height-.022,.763,j%3===1?0x999591:0xa39e96)
       }
       B(x,1.481,.864,1.688,3.171,.191,black)
       if(near){
          deep(x,dy(x)+.071,2.968,1.534,6,650,.991)
          portal(x,1.409,dy(x),graphite,2.771,1.068)
       }
       B(x,3.147,.691,2.978,.163,1.79,core)
       sig(19,x,3.438,1.031,1.004,.466,cream)
    }else{
       const L=end-right
       B(right+L*.5,top*.493,.271,L-.061,top,.416,0x48545b)
       for(let j=0;j<6;j++){
          const x=right+L*(j+.5)/6
          facing(x,15.476,.516,L/6-.232,20.751,6,2,5)
          B(x-L/12,13.14,.669,.324,26.476,.366,0x899497)
          const y=dy(x)
          if(j<3){
             deep(x,y+.098,4.824,L/6-.379,6,604+j,.527)
             if(near&&j===1)portal(x,2.441,y,steel,3.174,.677)
             trueWindow(x,L/6-.344,y+.083,4.961,black,3,.881)
          }else{
             B(x,2.097,.524,4.805,5.296,.186,dark)
             if(near)for(let k=0;k<23;k++)B(x,y+.101+k*.177,.637,4.583,.132,.092,0x6b6b69)
          }
       }
       B(right+L*.5,5.016,.621,L,.454,.738,graphite)
       B(right+L*.5,top-.372,.629,L,.856,.494,blueGrey)
    }
    })
  }
  // 717 Fifth. A glass shop behind mirror-polished fins. The density of
  // the LED curtain fades along E56 toward a second entrance and the
  // separate office lobby. Wirework and shop fittings are original.
  function dots(){
    if(m.lights717)return m.lights717
    const screen=k.tex(512,512,c=>{
       const rand=k.rng(717)
       for(let j=0;j<40;j++)for(let i=0;i<53;i++){
          const x=6.4+j*12.8,y=5+i*(502/52)
          const v=.521+.423*sin(.078*j+2.76*cos(i*.116)+.276)
          if(rand()>.367+.57*v)continue
          c.fillStyle=rand()<.51?'#bfcadd':'#b3c7ed'
          c.beginPath();c.arc(x,y,1.079+.826*v,0,PI*2);c.fill()
       }
    })
    screen.anisotropy=4
    m.lights717=new T.MeshBasicMaterial({map:screen,alphaTest:.304})
    m.lights717.userData.noShadow=true
    return m.lights717
  }
  function fashions(x,low,w,dg,model){
    G(x,low,0,0,()=>{
       const color=[0xf6e7c4,0x912a26,0x272327,0x413433,0x7c7664,0xb6b1a5]
       B(0,.331,.587,w-.352,.602,.397,dg?0x78362d:0xa8a196)
       for(let j=0;j<2;j++){
          const u=(j-.5)*w*.364
          if(!dg&&j===1){
             B(u,1.017,.571,.638,.803,.361,stone)
             carry(u,1.422,.654,.513,color[(model+3)%6])
          }else G(u,.231,.571,(j?1:-1)*.21,()=>garment(0,.074,color[(model+j)%6]))
          B(u,3.276,.643,.423,.049,.163,m.glow)
       }
       if(dg){
          for(let j=0;j<3;j++)B(0,3.174-j*.287,.444,w-.857,.094,.124,m.ruby)
       }
    })
  }
  function turnRibbon(c){
    for(let i=0;i<3;i++){
       const base=1.289+i*4.393
       for(let j=0;j<17;j++){
          const t=(j+.5)/17,tx=i%2?t:1-t,h=base+4.4*t
          const u=c+(tx-.5)*4.717,depth=.518+.074*sin(t*PI)
          B(u,h,depth,.339,.958,.211,cream,0,0,i%2?-.71:.71)
          B(u,h+.473,depth+.099,.391,.119,.172,0xf7f0e6,0,0,i%2?-.71:.71)
       }
       B(c+(i%2?-2.46:2.46),base+4.304,.578,.918,.961,.239,cream)
    }
  }
  // 717 Fifth has two separate approaches. The north face presents
  // freestanding numerals in a marble reveal, with a deeper public
  // lounge beyond. On 55th the additional entry is a straight gallery.
  function stone717(){
    const white=m.cream717??=new T.MeshStandardMaterial({
       color:0xf4efe8,roughness:.486,emissive:0xe6d7c5,emissiveIntensity:.44})
    const light=m.light712??=new T.MeshBasicMaterial({color:new T.Color(2.228,1.812,1.283)})
    light.userData.noShadow=true
    if(!m.veins717){
       const veins=new T.MeshStandardMaterial({color:0xd3c8c0,roughness:.386,emissive:0x7d7469,emissiveIntensity:.458})
       veins.name='717 Fifth • bookmatched slab'
       veins.onBeforeCompile=s=>{
          const tag='varying vec3 slab717;\n'
          s.vertexShader=tag+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             slab717=position;`)
          s.fragmentShader=tag+`
             float feldspar(vec2 p){
                vec3 x=fract(p.xyx*vec3(.1662,.1389,.1465));
                x+=dot(x,x.zxy+21.323);
                return fract((x.x+x.z)*x.y);
             }
             float mineral717(vec2 p){
                vec2 c=floor(p),t=fract(p);t=t*t*(3.-2.*t);
                return mix(mix(feldspar(c),feldspar(c+vec2(1.,0.)),t.x),
                  mix(feldspar(c+vec2(0.,1.)),feldspar(c+vec2(1.,1.)),t.x),t.y);
             }
          `+s.fragmentShader.replace('#include <opaque_fragment>',`
             {
                vec3 axis=inverseTransformDirection(normal,viewMatrix);
                vec2 uv717=vec2(slab717.x-.0627*slab717.z,slab717.y);
                if(abs(axis.x)>.62)uv717.x=slab717.z+.0627*slab717.x;
                if(abs(axis.y)>.62)uv717.y=slab717.z+.0627*slab717.x;
                vec2 size=vec2(1.774,1.216),cell=uv717/size;
                vec2 d=fwidth(uv717)+.0001,p=abs(fract(cell+.5)-.5)*size;
                float fade=1.-smoothstep(.009,.077,max(d.x,d.y));
                float seam=1.-smoothstep(.0004,.0038+.56*max(d.x,d.y),min(p.x,p.y));
                float chip=feldspar(floor(cell));
                // Broad, broken mineral clouds at the office, lightly
                // combed limestone at the hotel. Keep a coarse vein
                // from tracing a continuous line around each patch.
                float cut=smoothstep(.074,.178,diffuse.g-diffuse.b);
                vec2 rock=mat2(1.945,3.283,-1.497,3.875)*uv717;
                float a=mineral717(rock*.574);
                vec2 warp=rock*1.227+vec2(1.84*a,2.287*a+.586*chip);
                float b=mineral717(warp*.948);
                float c=mineral717(warp*3.571+b*2.137);
                float grit=feldspar(floor(rock*53.134));
                float fine=mineral717(rock*vec2(29.137,15.4)+c);
                float band=abs(.533*a+.526*b-.574+.114*(c-.5));
                float fleck=1.-smoothstep(.005,.035+d.x,band);
                float pore=smoothstep(.722,.974,grit)*smoothstep(.527,.837,fine);
                float variation=.293*(a-.5)+.227*(b-.5)+.171*(c-.5);
                variation+=fade*(.193*(grit-.5)+.224*(fine-.5)-.257*pore
                  -fleck*(.131+.266*smoothstep(.27,.724,c)));
                float mineral=.986+variation*(1.007-.671*cut)+.052*(chip-.5);
                mineral-=fade*seam*.322;
                outgoingLight*=vec3(.987,1.008,1.023)*mineral;
             }
             #include <opaque_fragment>`)
       }
       m.veins717=veins
    }
    if(!m.satin717){
       const satin=new T.MeshStandardMaterial({color:0xcacbca,roughness:.325,metalness:.636})
       satin.name='717 Fifth • brushed stainless'
       satin.onBeforeCompile=s=>{
          const vary='varying vec3 brushed;\n'
          s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             brushed=position;`)
          s.fragmentShader=vary+s.fragmentShader.replace('#include <opaque_fragment>',`
             {
                vec3 V=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
                float turn=atan(V.x,V.z);
                float u=dot(brushed.xz,vec2(.998,-.0627));
                float shine=abs(sin(turn*4.48+u*.734+.861));
                float broad=.732+.15*sin(turn*8.788+u*2.249);
                float glint=exp(-pow(shine*6.8,2.))*.473;
                float grain=fract(sin(floor(brushed.y*317.27)*1.8719)*8232.764);
                float haze=1.-smoothstep(.001,.027,fwidth(brushed.y));
                vec3 satin=vec3(.372,.392,.401)*(broad+glint+.238*haze*(grain-.5));
                satin+=vec3(.106,.076,.038)*smoothstep(.094,.317,V.y);
                outgoingLight=outgoingLight*.513+satin;
             }
             #include <opaque_fragment>`)
          k.night?.emission(s)
       }
       m.satin717=satin
    }
    return {white,marble:m.veins717,glass:receptionGlass(),light,silver:m.satin717,brass:m.ruby}
  }
  function numeral717(x,y,z,h,backlit){
    const seven=new T.Shape(),one=new T.Shape()
    seven.moveTo(-.353,1);seven.lineTo(.339,1);seven.lineTo(.339,.886)
    seven.bezierCurveTo(.117,.535,.103,.35,.099,.0)
    seven.lineTo(-.083,.0);seven.bezierCurveTo(-.088,.311,.109,.603,.26,.845)
    seven.lineTo(-.213,.845);seven.bezierCurveTo(-.293,.845,-.313,.832,-.332,.739)
    seven.lineTo(-.369,.739);seven.closePath()
    one.moveTo(-.196,.815);one.lineTo(.061,1);one.lineTo(.096,1);one.lineTo(.096,.106)
    one.quadraticCurveTo(.096,.047,.172,.047);one.lineTo(.196,.047);one.lineTo(.196,0)
    one.lineTo(-.173,0);one.lineTo(-.173,.047)
    one.quadraticCurveTo(-.057,.047,-.057,.119);one.lineTo(-.057,.783)
    one.lineTo(-.196,.77);one.closePath()
    const {brass,light,silver}=stone717()
    const extrude=q=>new T.ExtrudeGeometry(q,{steps:1,depth:.043,curveSegments:7,
       bevelThickness:.007,bevelSize:.009,bevelSegments:1})
    const A=extrude(seven),B=extrude(one)
    for(let i of [-1,0,1]){
       const g=i?A:B,X=x+i*.647*h
       k.add(g,light,M.makeScale(1.065*h,1.024*h,.252).setPosition(X,y-.009*h,z+.013))
       k.add(g,backlit?silver:brass,M.makeScale(h,h,.929).setPosition(X,y,z+.061))
    }
    A.dispose();B.dispose()
  }
  // Brushed stainless heads carry small metal letters on stand-offs.
  function word717(y,z){
     const run='717 FIFTH AVENUE',font={
       7:[[0,1,1,1],[1,1,.31,0]],1:[[.19,.86,.5,1],[.5,1,.5,0]],
       A:[[0,0,.5,1],[.5,1,1,0],[.21,.384,.79,.384]],
       E:[[0,0,0,1],[0,0,1,0],[0,.49,.81,.49],[0,1,1,1]],
       F:[[0,0,0,1],[0,.49,.79,.49],[0,1,1,1]],
       H:[[0,0,0,1],[1,0,1,1],[0,.51,1,.51]],I:[[.5,0,.5,1]],
       N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]],T:[[0,1,1,1],[.5,1,.5,0]],
       U:[[0,1,0,.19],[0,.19,.19,0],[.19,0,.81,0],[.81,0,1,.19],[1,.19,1,1]],
       V:[[0,1,.5,0],[.5,0,1,1]]
     }
     for(let i=0;i<run.length;i++){
        const u=(i-(run.length-1)*.5)*.244
        for(let [a,b,c,d] of font[run[i]]||[]){
           const x=u+(a+c-1)*.046,v=y+(b+d-1)*.074
           const dx=(c-a)*.092,dy=(d-b)*.148
           B(x,v,z,hypot(dx,dy)+.011,.019,.042,0x373533,0,0,atan2(dy,dx))
        }
     }
  }
  function lobbyDoor717(look,main){
     const {silver,glass,light}=look
     const w=main?2.473:2.207,head=2.814,metal=0x393a3c,mid=w*.5
     B(0,3.071,-.148,w*2+.273,.586,.451,silver)
     B(0,3.337,.079,w*2+.336,.051,.173,rails)
     B(0,2.817,.081,w*2+.261,.033,.059,metal)
     B(0,2.789,-.266,w*2+.027,.031,.227,light)
     word717(3.075,.113)
     B(0,.092,-.209,w*2+.221,.056,.829,0x524735)
     B(0,.124,.116,w*2+.295,.043,.126,silver)
     for(let s of S){
        const side=main?1.277:1.111
        B(s*(w+.052),1.443,-.126,.162,2.734,.384,silver)
        B(s*(w+.052),1.437,.078,.128,2.721,.037,0x635d55)
        B(s*mid,1.434,-.161,.079,2.74,.319,silver)
        P(s*(mid+side*.5),1.491,-.204,side-.077,2.559,glass)
        B(s*(mid+side*.5),.239,-.164,side-.048,.176,.107,silver)
        B(s*(mid+side*.5),2.728,-.169,side-.038,.147,.121,silver)
        B(s*(mid+side*.5),1.19,-.113,side-.178,.018,.023,0xc4c3b8)
        for(let y of [.852,1.577])R(s*(mid+.263),y,-.186,s*(mid+.263),y,.014,.017,silver,7)
        R(s*(mid+.263),.775,.014,s*(mid+.263),1.634,.014,.019,silver,7)
        for(let y of [.516,2.246])B(s*(w-.039),y,-.039,.066,.164,.082,metal)
     }
     if(main){
        const z=-1.138
        R(0,.124,z,0,.157,z,1.167,0x323032,28)
        R(0,.161,z,0,head-.017,z,.052,silver,10)
        R(0,head-.09,z,0,head-.057,z,1.211,light,28)
        R(0,head-.059,z,0,head+.201,z,1.236,silver,30)
        for(let j=0;j<3;j++)G(0,0,z,j*2*PI/3+.37,()=>{
           P(.596,1.476,0,1.102,2.521,glass)
           B(.631,1.334,.044,.827,.036,.043,silver)
           B(.607,.253,.028,1.112,.109,.053,metal)
           B(.599,2.638,.017,1.098,.125,.043,metal)
           B(1.143,1.437,.011,.033,2.468,.059,silver)
           R(.967,.816,.046,.967,1.796,.046,.024,silver,7)
           B(.57,1.858,.003,.966,.029,.013,0x999796)
        })
        for(let t of S){
           const ring=[]
           for(let i=0;i<11;i++){
              const a=(i-5)*.16
              ring.push([t*1.207*cos(a),z+1.207*sin(a)])
           }
           glassStrip(ring,[[0,.158],[0,2.722]],glass)
           for(let j of [0,10]){
              const [u,v]=ring[j]
              R(u,.143,v,u,2.769,v,.023,silver,7)
           }
        }
     }else for(let s of S){
        P(s*.56,1.417,-.051,1.067,2.568,glass)
        B(s*.55,2.712,-.024,1.067,.131,.114,silver)
        B(s*.55,.218,-.046,1.067,.116,.113,silver)
        B(s*.042,1.474,-.034,.047,2.622,.124,silver)
        B(s*.58,1.243,.037,.917,.021,.014,0x979799)
        for(let y of [.751,1.531])R(s*.148,y,.003,s*.148,y,.138,.018,silver,6)
        R(s*.148,.689,.138,s*.148,1.611,.138,.023,silver,7)
     }
  }
  function entry717(width,top){
     const {white,marble,silver,glass,light}=stone717()
     const iron=0x272b2d,half=width/2,shade=0x665e52
     const lintel=5.964
     B(0,-.437,-4.875,width,1.031,11.397,0xa69b86)
     B(0,.057,-4.815,width,.082,11.329,white)
     B(0,(top+lintel)*.5,-.347,width,top-lintel+.214,1.916,iron)
     B(0,5.622,-4.813,width,.791,11.197,white)
     B(0,5.867,.792,width,.563,.354,marble)
     B(0,5.525,.726,width,.122,.434,silver)
     B(0,5.499,.943,width,.029,.043,iron)
     B(0,6.631,.636,width,.259,.286,silver)
     // The full-height stone plaque and side glazing turn inward to
     // enclose the open-air entrance before the revolving doors.
     B(-half+2.324,2.71,-.367,4.648,5.387,.498,marble)
     B(-half+2.307,.172,-.054,4.627,.119,.143,silver)
     B(-half+4.721,2.709,-1.35,.216,5.398,2.435,marble)
     for(let x of [-half+.177,-half+4.549])B(x,2.717,-.097,.125,5.437,.127,silver)
     B(-half+2.311,5.021,-.051,4.417,.109,.283,light)
     numeral717(-half+2.333,1.701,-.083,1.528,false)
     for(let s of S){
        B(s*(half-.172),2.662,-4.799,.317,5.536,11.132,0xcac1b2)
        B(s*3.287,2.677,.281,.688,5.456,.746,white)
        B(s*3.287,.153,.271,.709,.168,.782,silver)
        B(s*3.283,5.092,.264,.769,.113,.811,silver)
        B(s*3.264,4.997,.167,.756,.037,.842,light)
        B(s*2.893,2.734,-.884,.109,5.387,2.649,silver)
        P(s*2.755,2.715,-1.586,.349,5.111,glass)
        B(s*2.604,4.261,-1.644,.137,2.076,.189,silver)
        B(s*1.59,4.254,-1.647,.036,2.023,.081,silver)
        for(let z of [-.578,-2.993,-5.731,-8.464]){
           R(s*2.18,5.174,z,s*2.18,5.25,z,.093,light,9)
           B(s*3.913,5.176,z,.237,.062,.101,light)
        }
     }
     B(-3.552,2.695,-1.777,1.319,5.251,.159,iron)
     P(-3.538,2.692,-1.659,1.097,4.998,glass)
     B(2.934,2.793,-.563,.067,5.463,2.181,silver)
     P(2.971,2.713,-.607,2.079,5.173,glass,H)
     const side=half-3.633
     P(3.643+side*.5,2.663,.259,side-.081,5.027,glass)
     B(3.643+side*.5,.174,.257,side,.138,.218,silver)
     for(let j=0;j<=3;j++)B(3.649+side*j/3,2.699,.293,.059,5.224,.129,silver)
     P(0,4.27,-1.622,5.178,1.91,glass)
     B(0,.123,-1.947,5.087,.036,5.467,0x4d4541)
     B(0,.147,.607,4.334,.023,.197,0x655f58)
     for(let s of S)B(s*2.104,.141,.249,.013,.022,.737,silver)
     B(0,.154,.79,4.844,.027,.127,0x262321)
     for(let j=-35;j<=35;j++)B(.066*j,.168,.795,.019,.021,.125,0x877e6a)
     G(0,0,-1.563,0,()=>lobbyDoor717(stone717(),true))
     k.phases(function waitingRoom(){salon717(width)})
  }
  function salon717(width){
    const {white,marble,silver,brass,light}=stone717()
    const shade=0x292621,charcoal=0x353638,red=0xb8412f
    const x=width/2-2.698
    B(0,2.507,-10.394,width-.231,5.566,.268,white)
    B(0,2.717,-10.118,4.02,4.527,.218,marble)
    B(0,2.546,-9.931,3.664,3.743,.191,0x234435)
    B(0,4.554,-9.81,3.673,.128,.327,light)
    // Short leaves catch the light behind the concierge. A single
    // geometry patch shades the wall without adding a texture page.
    const rand=k.rng(501717),leaves=[],col=[]
    const colors=[0x536341,0x385741,0x588847,0x3c4433,0x89935a,0x93293a].map(c=>new T.Color(c))
    for(let i=0;i<412;i++){
       const u=(rand()-.5)*3.465,v=1.009+rand()*3.192
       const z=-9.808+rand()*.087,r=.045+.097*rand(),h=.087+.167*rand()
       const turn=(rand()-.5)*.297,sample=rand()+.116*cos(u*3.58+v*4.56)
       const color=colors[min(colors.length-1,max(0,Math.floor(sample*4.87)))]
       const A=[u,v+h*.44,z],B=[u-r,v-h*.03,z+.047],C=[u+turn,v-h*.56,z+.164],D=[u+r,v+h*.07,z+.035]
       leaves.push(...A,...B,...C,...A,...C,...D)
       for(let f of [.752,.833,1.17,.853,1.32,.88])col.push(color.r*f,color.g*f,color.b*f)
    }
    const patch=new T.BufferGeometry()
    patch.setAttribute('position',new T.Float32BufferAttribute(leaves,3))
    patch.setAttribute('color',new T.Float32BufferAttribute(col,3))
    patch.computeVertexNormals();k.add(patch,k.pigments);patch.dispose()
    B(0,.576,-8.895,3.247,.937,.892,white)
    B(0,1.086,-8.968,3.356,.104,.988,marble)
    B(0,.187,-8.378,3.003,.112,.174,silver)
    B(-.048,1.239,-9.081,1.381,.337,.101,0x776f6a)
    for(let s of S){
       for(let z of [-4.867,-8.662]){
          B(s*3.263,2.654,z,.689,5.253,.668,white)
          B(s*3.263,.191,z,.736,.167,.727,silver)
       }
       B(s*2.734,5.143,-6.563,.126,.051,7.457,light)
       B(s*2.812,5.191,-6.52,.14,.117,7.473,white)
       for(let j=0;j<5;j++){
          const z=-3.442-j*1.512
          R(s*2.063,5.132,z,s*2.063,5.233,z,.117,light,10)
          B(s*2.263,.119,z,.042,.037,1.464,silver)
       }
       B(s*x,2.696,-7.762,5.097,5.351,.294,white)
       B(s*x,4.85,-7.587,4.792,.073,.177,light)
       for(let i=0;i<4;i++){
          const u=s*x+(i-1.5)*.81,y=2.684+cos(i)*.61
          B(u,y,-7.537+i*.021,2.048,.038,.048,brass,0,0,i%2?.356:-.356)
          B(u+.847,y-.39,-7.499+i*.013,.027,1.073,.033,brass,0,0,i%2?.758:-.758)
       }
    }
    function chair(u,z,angle,color){
       G(u,0,z,angle,()=>{
          R(0,.159,0,0,.454,0,.039,silver,7)
          for(let j=0;j<4;j++){
             const a=j*H+.734
             R(0,.244,0,.411*cos(a),.164,.411*sin(a),.018,silver,5)
          }
          k.sphere(0,.504,0,.464,.139,.433,color)
          const curve=Array.from({length:14},(_,i)=>{
             const a=(i-6.5)*.338
             return [.379*sin(a),-.351*cos(a)]
          })
          glassStrip(curve,[[.061,.457],[.068,.715],[.039,.816],[-.016,.859],
             [-.097,.811],[-.135,.723],[-.125,.504]],color)
       })
    }
    B(x,.111,-3.527,3.946,.029,5.752,0x655650)
    B(x,.131,-3.523,3.716,.018,5.559,0x85736a)
    for(let j=0;j<2;j++){
       const z=-2.087-j*2.865
       const hue=j?charcoal:red
       for(let s of S)chair(x+s*1.083,z+.118,-s*1.22,hue)
       chair(x+.151,z-1.081,-.219,j?0x852c24:charcoal)
       R(x,.163,z,x,.226,z,.244,silver,11)
       R(x,.216,z,x,.618,z,.032,silver,7)
       R(x,.587,z,x,.641,z,.468,white,17)
       R(x,.649,z,x,.831,z,.112,0x6a292b,7)
       for(let t=0;t<6;t++){
          const u=x+.086*cos(t*2.4),v=z+.09*sin(t*2.4)
          k.sphere(u,.858+.028*sin(t),v,.049,.062,.052,0xdb2c3b)
       }
    }
    B(-x,1.148,-4.978,2.758,.166,.748,white)
    for(let s of S){
       B(-x+s*1.18,.636,-4.978,.219,1.087,.712,white)
       R(-x+s*.687,.923,-4.484,-x+s*.687,.992,-4.484,.261,shade,9)
       for(let r of S)R(-x+s*.687+r*.118,.913,-4.481,-x+s*.687+r*.194,.123,-4.476,.028,bronze,6)
    }
    k.night?.light(.227,3.275,-.786,0xffedd5,1.133,'store')
  }
  function side717(w,lift,top){
    const half=w*.5,lintel=5.87,span=half-3.017,pitch=span*.5
    const iron=0x303031,steel=0x81807c,jet=0x262727
    // Four structural spans on the south elevation. Silver fins stand
    // out from the dark curtain wall and pass the two retail floors.
    const wall=top-lintel
    B(0,lintel-.337,-.132,w-.053,.684,.927,iron)
    B(0,lintel-.611,.328,w,.037,.144,steel)
    B(0,lintel-.187,.334,w-.034,.124,.156,0x474848)
    facing(0,lintel+wall*.5,-.079,w,wall,5,12,3)
    const bay=w/12
    for(let j=-6;j<=6;j++){
       const x=j*bay
       B(x,lintel+wall*.5,.014,j%3?.094:.214,wall,.231,iron)
       if(!near)continue
       B(x,lintel+wall*.5,.141,j%3?.038:.151,wall,.075,m.frost)
       if(j<6)for(let i=0;i<3;i++){
          const y=lintel+(i+.093)*wall/3
          B(x+bay*.5,y,.018,bay-.021,.433,.119,0x414344)
          B(x+bay*.506,y+.247,.049,bay-.041,.033,.139,0x99968e)
       }
    }
    B(0,-.474,-2.98,w-.067,1.028,6.429,0x554944)
    const displays=[]
    for(let s of S){
       B(s*2.689,2.221,-.401,.661,6.035,1.419,steel)
       B(s*2.694,.367,-.35,.687,1.009,1.387,0x4f4d48)
       if(!near)continue
       const {marble}=stone717()
       P(s*2.691,3.034,.327,.655,4.272,marble)
       B(s*2.703,2.075,.367,.399,.776,.087,jet)
       label('717',s*2.706,2.226,.422,.805,.217)
       B(s*2.703,1.948,.423,.193,.036,.057,0xc7ad82)
       B(s*2.709,.911,.356,.666,.037,.046,m.frost)
       for(let j=1;j<4;j++)B(s*2.687,1+j*.997,.342,.609,.01,.023,0xa59888)
       for(let j=0;j<2;j++){
          const X=s*(3.006+pitch*(j+.5)),y=lift(X)
          displays.push(function galleryDisplay(){
             G(X,y,0,0,()=>window717(pitch,lintel-y,s,j))
          })
       }
    }
    if(!near){
       B(0,2.476,-.129,w,5.47,.226,0x2f3941)
       B(0,1.592,.122,4.674,3.28,.132,0x968a72)
       for(let i of S)B(i*7.721,2.649,.162,.137,5.397,.249,0x8b847d)
       return
    }
    k.phases(function southGallery(){hall717()},...displays)
  }
  function hall717(){
    const palette=stone717(),{white,silver,light,marble,glass}=palette
    B(0,.041,-6.392,4.794,.103,13.227,white)
    B(0,5.157,-6.128,4.784,.241,12.591,white)
    B(0,.099,-1.494,4.557,.031,3.021,0x6d6962)
    B(0,.122,-1.499,4.375,.022,2.877,0x433f39)
    for(let t of S){
       B(t*2.432,2.614,-6.471,.168,5.246,13.196,white)
       B(t*2.318,.147,-6.42,.067,.139,13.159,silver)
       for(let j=0;j<3;j++){
          const z=-.962-4.316*j
          B(t*2.261,2.477,z,.266,5.108,.497,marble)
          B(t*2.11,4.899,z,.169,.136,.557,silver)
       }
       B(t*2.119,4.973,-6.116,.144,.173,12.341,light)
       B(t*1.538,4.893,-6.035,.032,.061,11.931,silver)
       B(t*.778,4.197,-1.057,.047,1.681,.067,silver)
       for(let z of [-2.4,-5.6,-9.1])R(t*1.183,4.947,z,t*1.183,5.051,z,.088,light,8)
    }
    B(0,4.932,-5.237,4.644,.388,.578,marble)
    B(0,2.663,-12.895,4.887,5.469,.357,white)
    B(0,2.494,-10.251,3.763,4.863,.546,marble)
    B(0,4.761,-9.754,3.673,.131,.632,light)
    numeral717(0,1.941,-9.944,.836,true)
    B(0,.592,-8.287,2.81,1.038,.968,white)
    B(.024,1.11,-8.302,2.913,.092,1.017,marble)
    B(0,1.287,-8.26,1.496,.329,.107,silver)
    B(0,.182,-7.767,2.657,.079,.106,silver)
    P(0,4.216,-1.048,4.622,1.654,glass)
    G(0,0,-.967,0,()=>lobbyDoor717(palette,false))
    k.night?.light(.043,2.993,-.279,0xffe2bf,.753,'store')
  }
  function window717(w,head,s,j){
    const {silver,glass,brass,light,white}=stone717()
    const iron=0x2a2622,matte=0x7b6d62,bg=s>0?0x73614d:0x554a43
    const sill=j===1?.237:.471,h=head-.737
    B(0,(h-.787)*.5,-3.463,w,h+1.41,.242,bg)
    B(0,.117,-1.51,w,.217,3.568,matte)
    B(0,h-.053,-1.515,w,.179,3.594,0x544833)
    for(let t of S){
       const x=w*.5*t
       if(j===0||t===s){
          B(x,(h-.074)*.5,-1.597,.142,h+.527,3.508,iron)
          B(x-.012,(h-.027)*.5,.197,.093,h+.185,.176,silver)
       }
       B(t*.877,h-.168,-.918,.227,.116,.254,light)
       B(t*1.415,2.572,-3.197,.067,4.447,.078,0xa08c79)
    }
    B(0,(sill-.894)/2,.084,w-.051,.893+sill,.257,0x56504a)
    B(0,sill+.069,-.784,w-.177,.146,2.019,silver)
    B(0,h-.176,.119,w-.067,.281,.28,iron)
    B(0,h-.356,.26,w-.151,.065,.176,silver)
    B(0,h-.327,-.441,w-.239,.086,.183,light)
    B(0,h-1.103,.199,w-.078,.057,.084,0x645846)
    B(0,h-1.117,.231,w-.083,.041,.109,silver)
    P(0,(h+sill)*.5,.142,w-.139,h-sill-.054,glass)
    for(let t of S)B(t*w*.226,(h+sill)*.5,.169,.026,h-sill,.084,silver)
    if(j===1){
       const right=s*1.44
       B(right,1.594,.192,1.261,.123,.186,iron)
       B(right,3.102,.199,1.257,.119,.166,silver)
       B(right,.179,.194,1.288,.169,.173,silver)
       for(let t of S)B(right+t*.602,1.604,.185,.078,2.897,.167,silver)
       R(right-s*.477,.803,.364,right-s*.477,1.877,.364,.023,brass,7)
       for(let y of [.894,1.789])R(right-s*.477,y,.198,right-s*.477,y,.366,.022,silver,6)
    }
    // Leasable space. These abstract pieces are a temporary gallery
    // display. No tenant or permanent museum is assigned to these bays.
    const center=j===1?-s*.496:0
    B(center,sill+.476,-1.589,2.049,.726,1.423,white)
    B(center,sill+.851,-1.579,2.096,.067,1.489,silver)
    B(center,sill+.935,-1.547,.859,.138,.652,iron)
    B(center,2.689,-3.236,2.597,3.895,.17,j===1?0x924133:0x80715b)
    B(center,4.573,-3.116,2.791,.109,.181,light)
    const points=[],twist=(j?-.986:1.161)*s
    for(let i=0;i<=42;i++){
       const a=i*PI/21,r=(j?.748:.643)*(.829+.196*sin(a*3))
       const x=center+r*cos(a*2+.341),z=-1.551+.527*sin(a*twist)
       points.push(V(x,sill+2.053+1.087*sin(a),z))
    }
    const form=new T.TubeGeometry(new T.CatmullRomCurve3(points),48,j?.078:.099,8)
    k.add(form,s>0?brass:silver);form.dispose()
    R(center,sill+1.002,-1.552,center,sill+2.065,-1.552,.023,brass,6)
    k.sphere(center,sill+2.059,-1.552,.199,.191,.199,s>0?0x77403c:brass)
    B(center+s*.692,sill+.806,-.619,.381,.204,.033,0xe4d3b0)
    for(let i=0;i<3;i++)B(center+s*.692,sill+.848-i*.052,-.598,.284-i*.041,.013,.012,iron)
  }
  function couture(w,dy,h,side){
    const left=-w*.5,right=w*.5,black=0x17191f,silver=m.frost
    const lo=side?right-27.074:left,hi=side?right:right-8.142,c=(lo+hi)*.5,L=hi-lo
    const officeBay=(lo-left)/8
    if(near&&side){
       B(0,(h+6.731)*.5,.111,w-.019,h-6.731,.204,black)
       for(let [x,X] of [[left,left+3*officeBay],[left+6*officeBay,right]])
          B((x+X)*.5,2.952,.111,X-x-.011,7.601,.204,black)
    }else B(0,(h-.868)*.5,.111,w-.019,h+.868,.204,black)
    B(c,h-.217,.537,L,.434,.628,0x494750)
    const n=side?9:5,p=L/n
    for(let j=0;j<4;j++){
       const low=j*4.193,top=(j+1)*4.193
       if(j>0){
          // Glimpses of the winding white stair between display floors.
          if(near)deep(c,low+.122,top-.162,L-.356,j===3?1:8,777+j,.259)
          else facing(c,low+2.081,.267,L-.271,3.973,6,n,1)
          B(c,low,.384,L,.269,.397,black)
          if(near)B(c,low+.163,.481,L-.232,.058,.131,m.glow)
          continue
       }
       for(let i=0;i<n;i++){
          const x=lo+(i+.5)*p,y=dy(x),entry=side?i===2:i===1
          B(x,y-.102,.589,p,.334,.579,graphite)
          if(near){
             deep(x,y+.053,4.012,p-.119,1,766+i,.259)
             if(!entry)fashions(x,y,p,false,i)
             else portal(x,p-.279,y,silver,3.332-y,.847)
          }
          trueWindow(x,p,y+.089,4.071,black,1,.971)
       }
    }
    if(near){
       if(!side)turnRibbon(c+.42)
       const count=side?39:40
       for(let i=0;i<count;i++){
          const t=(i+.5)/count
          const u=side?1-(1-t)**1.5:t
          const x=lo+L*u
          B(x,10.384,.826,.041,12.251,.132,silver)
          B(x+.027,10.442,.782,.029,12.32,.164,black)
          if(i%5===2)for(let j=0;j<3;j++){
             B(x,6.002+j*4.175,.854,.078,.119,.124,silver)
          }
       }
       P(c,10.44,.918,L,12.237,dots())
       for(let j=0;j<3;j++)B(c,8.254+j*4.165,.859,L,.078,.115,black)
    }
    trueWindow(c,L,4.137,h-.322,black,n,1.013)
    const logo=side?hi-4.338:c-.388
    B(logo,4.165,1.081,8.617,.847,.451,0x6c6766)
    B(logo,3.767,1.061,8.714,.129,.567,silver)
    sig(36,logo-2.032,4.145,1.339,3.609,.821)
    sig(47,logo+2.111,4.145,1.339,4.044,.722)
    B(logo-.091,4.141,1.321,.05,.924,.083,cream,0,0,-.359)
    if(side){
       const n=8,bay=officeBay
       for(let j=0;j<n;j++){
          const x=left+bay*(j+.5),y=dy(x),office=j>2&&j<6
          if(!near||!office)B(x,8.261,.284,bay-.161,17.041,.096,0x293339)
          else B(x,11.758,.284,bay-.161,10.089,.096,0x293339)
          facing(x,12.031,.352,bay-.112,9.491,6,2,2)
          if(near&&office){
             B(x-bay*.5,11.717,.396,.124,10.009,.159,0x828686)
             continue
          }
          B(x-bay*.5,8.233,.396,.124,16.821,.159,0x828686)
          if(office){
             B(x,6.979,.542,bay,.462,.817,0xb1b2ab)
             trueWindow(x,bay-.167,y+.117,6.782,m.frost,3,.986)
          }else if(j<=2){
             B(x,2.741,.44,bay-.262,7.628,.214,0x454043)
             if(near)for(let i=0;i<26;i++)B(x,y+.113+i*.178,.598,bay-.634,.129,.112,0x5c5c5c)
             B(x,4.962,.739,bay-.312,.218,.659,silver)
             facing(x,5.989,.618,bay-.514,1.799,2,4,1)
          }else{
             deep(x,y+.138,6.624,bay-.253,1,667+j,.484)
             if(near)fashions(x,y,bay-.331,false,j)
             trueWindow(x,bay-.114,y+.084,6.784,silver,2,.982)
          }
       }
       if(near){
          const x=left+4.5*bay,y=dy(x)
          G(x,y,0,0,()=>k.phases(function front717(){entry717(3*bay,6.877-y)}))
       }
    }else{
       const width=right-hi,x=(hi+right)*.5,y=dy(x)
       B(x,h*.5,.227,width-.037,h,.189,black)
       facing(x,12.688,.391,width-.124,8.056,5,3,2)
       for(let j=-1;j<=1;j++){
          const u=x+j*width*.311
          B(u,7.916,.494,width*.293,.157,.113,black)
          deep(u,y+.091,7.764,width*.312,1,720+j,.399)
          if(near){
             if(j)fashions(u,y,width*.301,true,j+3)
             else portal(u,width*.286,y,m.ruby,3.217-y,.741)
             if(j)for(let i=0;i<18;i++)B(u+(i-8.5)*.124,5.786,.533,.083,3.844,.148,i%2?0x601918:0x8c2e29)
          }
          trueWindow(u,width*.311,y+.086,h-.241,black,1,.947)
       }
       B(x,6.884,.992,width-.311,.997,.171,0x211c1c)
       sig(34,x,6.868,1.116,width-.726,.719,0xe6c286)
    }
  }
  // Fall 1927 Coca-Cola building. Six arches above the avenue and eight
  // along East 55th. Each cap turns independently under the projecting
  // top course. The two corner pilasters continue through the office floors.
  function sodaArch(x,r,col,j){
    const d=0x382f27,bronze=0x7c593a
    const spring=10.216
    if(near){
       deep(x,4.835,spring,r*2,j>2?1:8,j+710,.359)
       for(let i=0;i<2;i++){
          const u=x+(i-.5)*1.847
          if(j%3===1)G(u,4.533,.237,0,()=>garment(0,.312,i?0x2c2c28:0xf2e2c9))
          else B(u,6.148,.425,.297,2.466,.177,0xc79662)
       }
    }else facing(x,7.371,.354,r*2,spring-4.778,10,2,1)
    B(x,4.691,.468,r*2+.187,.396,.622,col)
    for(let s of S){
       B(x+s*r,7.524,.556,.149,5.533,.324,col)
       B(x+s*(r-.128),7.583,.728,.096,5.656,.117,bronze)
       B(x+s*r,10.134,.639,.303,.156,.477,stone)
       B(x+s*r*.382,7.591,.691,.063,5.642,.124,bronze)
    }
    if(near){
       for(let h of [6.65,9.856,10.18])B(x,h,.699,r*2,.071,.118,bronze)
       P(x,7.534,.773,r*2-.198,5.426,m.shop)
    }
    // Semicircle is closed at its spring so opaque glazing cannot protrude
    // above the side jamb or obscure the voussoirs.
    const a=[],ix=[],segments=near?19:9
    a.push(x,spring,.386)
    for(let i=0;i<=segments;i++){
       let t=PI*i/segments
       a.push(x+(r-.072)*cos(t),spring+(r-.072)*sin(t),.386)
       if(i)ix.push(0,i,i+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix)
    g.computeVertexNormals();k.add(g,j%3===1?0x3d4d4d:0x605143,M.identity())
    crownArc(x,spring,.634,r,0,PI,segments,.169,col)
    crownArc(x,spring,.666,r-.149,0,PI,segments,.057,bronze)
    B(x,spring,.635,r*2-.118,.136,.217,bronze)
    B(x,spring+r*.471,.639,.089,r*.923,.123,bronze)
    B(x,spring+r-.074,.765,.303,.634,.366,stone)
    if(!near)return
    for(let s of S){
       B(x+s*r*.418,spring+r*.397,.623,.064,r*.812,.096,bronze)
       egg(x+.186*s,spring+r+.027,.893,.09,.174,.12,0xb29d80,s*.365)
    }
    egg(x,spring+r+.037,.971,.133,.193,.125,cream)
    B(x,13.163,.462,r*2,.552,.306,0xb3a48b)
    for(let q=-1;q<=1;q++){
       const u=x+q*r*.643
       B(u,14.526,.367,r*.548,1.999,.059,d)
       B(u,14.571,.425,r*.492,1.921,.045,0x686a63)
       B(u,14.629,.516,r*.468,.073,.133,bronze)
       B(u,15.583,.449,r*.591,.079,.246,cream)
    }
  }
  function sodaColumn(x,corner){
    const W=corner?.901:.688
    B(x,10.242,.436,W,11.554,.362,stone)
    if(corner)return
    R(x,4.897,.548,x,15.119,.548,.343,ivoryWall,near?13:8)
    for(let [y,r,h]of [[4.686,.593,.231],[4.894,.485,.199],[5.048,.431,.118],[14.849,.459,.211],[15.571,.609,.147],[15.743,.673,.194]]){
       R(x,y-h*.5,.548,x,y+h*.5,.548,r,cream,9)
    }
    B(x,15.222,.534,1.028,.412,.806,ivoryWall)
    if(!near)return
    for(let j=-2;j<=2;j++){
       const X=x+j*.188
       egg(X,15.213,.906,.121,.247,.164,j%2?buff:cream,-.132*j)
       egg(X,15.084,.988,.089,.139,.116,stone,-.112*j)
    }
    for(let s of S)crownArc(x+s*.398,15.319,.954,.127,0,PI*1.66,8,.047,cream)
  }
  function sodaFront(w,dy,h,side){
    const left=-w*.5,right=w*.5,n=side?8:6,p=(w-1.251)/n
    const lime=0xcfc6b2,wall=0xc4b69d,brass=m.ruby,dim=0x3a322b
    B(0,(h-.841)*.5,.121,w-.031,h+.841,.237,lime)
    B(0,10.427,.187,w-.052,11.643,.223,wall)
    for(let [height,size,depth,col]of [[4.494,.372,.872,lime],[4.806,.142,1.053,cream],[16.149,.732,.804,wall],[16.459,.179,1.046,cream],[16.707,.242,1.365,stone]])B(0,height,.34,w-.049,size,depth,col)
    if(near){
       for(let j=0;j<w/.624;j++)B(left+.237+j*.62,16.226,.847,.284,.315,.312,stone)
       B(0,16.546,.989,w-.206,.038,.034,m.glow)
    }
    for(let s of S){
       const X=s*(w*.5-.985)
       B(X,31.865,.193,1.956,30.14,.461,wall)
       B(X-s*3.237,31.862,.205,.492,30.192,.553,stone)
       B(X-s*1.335,31.441,.119,.241,29.179,.269,stone)
       if(near){
          for(let i=0;i<7;i++){
             const x=X-s*1.996,Y=21.878+3.596*i
             B(x,Y-1.081,.361,1.539,.117,.414,0xb5a692)
             B(x,Y+1.081,.304,1.564,.135,.461,ivoryWall)
          }
       }
    }
    for(let [y,width,size,col]of [[19.708,.93,.261,cream],[43.498,1.013,.271,ivoryWall],[43.841,.496,.233,buff],[46.131,.689,.258,wall],[46.488,.853,.237,cream],[46.886,1.176,.344,stone]]){
       B(0,y,.281,w+.183,size,width,col)
    }
    if(near)for(let j=0;j<w/.749;j++)B(left+.279+j*.736,46.121,.592,.338,.621,.504,ivoryWall)
    // Queue all arched bays after the cornices, with no synchronous
    // geometry interleaved between slices. The draw order then matches
    // the immediate build even when a whole group spans multiple frames.
    for(let j=0;j<=n;j++)k.phases(function archedBay(){
       const x=(j-n*.5)*p
       sodaColumn(x,j===0||j===n)
       if(j<n)sodaArch(x+p*.5,p*.329,lime,j)
    })
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*p
       k.phases(function boutique(){sodaBay(x,p-.472,dy(x),j,side)})
    }
  }
  function watchDial(x,y,z,r){
    R(x,y,z-.027,x,y,z+.037,r,0xe7dfc7,26)
    crownArc(x,y,z+.071,r,0,2*PI,24,.046,m.ruby)
    for(let j=0;j<12;j++){
       const t=PI*j/6
       B(x+.798*r*sin(t),y+.798*r*cos(t),z+.078,.031,.172*r,.016,bronze,0,0,-t)
    }
    for(let t of [-.987,.966])R(x,y,z+.099,x+.582*r*sin(t),y+.582*r*cos(t),z+.105,.022,0x242222,6)
    egg(x,y,z+.117,.042,.043,.027,m.ruby)
  }
  function sodaBay(x,w,y,j,side){
    const metal=m.ruby,amber=0xb8975b,wood=0x382a20,red=0xad2836,pale=0xe0ceae
    if(side&&(j===4||j===5)){poloBar(x,w,y,j===5);return}
    const outlet=side?(j<4?32:39):[33,38,35,32,32,32][j]
    const lobby=outlet===38,mango=outlet===32,watch=outlet===33||outlet===35
    const door=lobby||watch||mango&&!side&&j===4||side&&j===6
    const h=4.243
    B(x,1.911,.273,w+.044,5.071,.135,wood)
    B(x,y-.087,.577,w+.247,.351,.694,buff)
    for(let s of S){
       B(x+w*.493*s,2.151,.463,.308,4.487,.493,stone)
       B(x+w*.442*s,2.145,.617,.124,4.221,.282,lobby?stone:amber)
    }
    const userX=watch?x+.862:x
    if(!near){facing(x,2.067,.383,w-.389,3.932,10,3,1);return}
    if(mango||watch||lobby)deep(x,y+.097,4.211,w-.619,mango?1:8,701+j,.386)
    else B(x,2.118,.397,w-.527,4.217,.106,0x2f241e)
    if(door)portal(userX,watch?1.96:lobby?2.331:2.539,y,metal,3.328-y,.797)
    if(watch){
       const u=x-1.099,color=j===0?red:0x25485c
       B(u,1.757,.552,1.789,3.242,.142,color)
       B(u,y+.459,.703,1.716,.881,.321,ivoryWall)
       B(u,2.111,.686,.091,2.117,.084,metal)
       watchDial(u,2.27,.709,.527)
       for(let j=-1;j<=1;j++)jewel(u+j*.541,.697,y+.911,metal,2)
       if(outlet===35){
          B(x+.967,3.856,.867,.443,.441,.087,red)
          B(x+.967,3.856,.927,.325,.103,.058,cream)
          B(x+.967,3.856,.934,.103,.325,.057,cream)
       }else sig(33,u,3.119,.752,1.551,.342)
    }else if(mango){
       if(!door){
          for(let i=-1;i<=1;i++){
             const X=x+i*1.054
             B(X,y+.176,.682,.902,.269,.524,buff)
             G(X,y-.064,.586,i*.531,()=>garment(0,.113,[0x9b4b34,0xf6e3c3,0x5c7475,0xb97749,0xddd0b8,0x7c592f][(i+1+j)%6]))
             B(X,3.468,.707,.046,.267,.053,metal)
             egg(X,3.316,.706,.068,.062,.069,m.glow)
          }
       }
       if(door){
          for(let s of S){
             R(x+s*1.223,4.937,.755,x+s*1.384,7.971,3.776,.051,metal,7)
             B(x+s*1.403,6.236,2.762,.039,2.613,1.552,s<0?0x242d41:0x283922,0,-.274)
          }
       }else{
          const band=0x2c2927
          B(x,3.522,1.084,w-.386,.123,1.368,band,0,.291)
          B(x,3.229,1.723,w-.386,.296,.112,band)
          sig(32,x,3.259,1.829,1.649,.347)
       }
    }else if(!lobby){
       equestrian(x,y,w)
    }
    if(lobby||mango&&door){
       const w1=w*.518
       triangle(x,4.291,1.103,w+.128,.948,0xbcac91)
       triangle(x,4.396,1.121,w-.981,.644,0x927d5f)
       for(let s of S){
          B(x+s*w1*.5,4.769,1.006,w1*1.053,.203,.397,cream,0,0,-s*.313)
          B(x+s*1.632,2.103,.954,.166,3.971,.385,ivoryWall)
       }
       egg(x,4.624,1.202,.191,.154,.06,ivoryWall)
    }
    B(x,3.901,.751,w-.266,.607,.373,lobby?bronze:cream)
    if(!side||j===4)sig(outlet,x-(outlet===35?.335:0),3.914,.952,lobby?.817:mango?2.043:1.978,.544,lobby?0xffdf9e:0x382d23)
    trueWindow(x,w-.652,y+.113,3.648,amber,door?1:3,1.007)
    const u=x-w*.49
    B(u,3.149,.879,.254,.751,.226,bronze)
    B(u,3.132,1.004,.182,.592,.141,m.glow)
    for(let s of S)B(u+s*.094,3.164,1.096,.031,.637,.047,bronze)
    for(let s of S)B(u,3.139+s*.307,1.086,.243,.037,.071,metal)
  }
  function equestrian(x,y,w){
    const gold=m.ruby,wood=0x543a26,iron=0x252622,navy=0x252a24
    {
       B(x,1.871,.481,w-.732,3.758,.192,wood)
       B(x,2.14,.611,w-.838,2.694,.093,0x41231c)
       for(let j=-2;j<=2;j++){
          const u=x+j*.747
          B(u,2.053,.684,.637,1.987,.103,0x81663e)
          B(u,2.061,.741,.565,1.876,.054,0x261f17)
          for(let n=0;n<7;n++){
             B(u,1.411+n*.213,.786,.464,.135,.061,n%2?0x967d63:0x5b4a31)
             B(u,1.33+n*.213,.854,.49,.028,.029,gold)
          }
       }
       B(x,3.417,1.187,w-.127,.096,1.387,navy,0,.224)
       B(x,3.137,1.859,w-.124,.231,.112,navy)
       sig(39,x,3.136,1.946,2.092,.289,0xe3c899)
    }
  }
  // A new sporting frieze painted here from paths. The players, colours
  // and action are original. The awning and the proportions follow the
  // East 55th restaurant, with one unbroken fascia above the boxwood.
  function scrimmage(){
    if(m.polo)return m.polo
    const art=k.tex(512,256,(c,w,h)=>{
       const rand=k.rng(1709)
       const ellipse=(x,y,u,v,col,t=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,u,v,t,0,PI*2);c.fill()}
       const line=(pts,color,weight)=>{
          c.beginPath();c.strokeStyle=color;c.lineWidth=weight
          for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
          c.stroke()
       }
       const sky=c.createLinearGradient(0,0,0,h)
       sky.addColorStop(0,'#968252');sky.addColorStop(.326,'#c1b57b');sky.addColorStop(.34,'#fbdf93');sky.addColorStop(1,'#dbb754')
       c.fillStyle=sky;c.fillRect(0,0,w,h)
       const colors=['#3e4a37','#6c6935','#afa660','#b49443','#c2a779']
       for(let j=0;j<1800;j++){
          const y=rand()*87
          ellipse(rand()*w,y,4+14*rand(),2+10*rand(),colors[Math.floor(5*rand())],-.59)
       }
       c.lineCap='round';c.lineJoin='round'
       for(let j=0;j<900;j++){
          const x=rand()*w,y=84+rand()*172
          line([x,y,x+4+24*rand(),y+2*rand()],'rgba(255,242,190,.18)',.8+rand()*2.6)
       }
       function mount(x,y,scale,shirt,col,shadow,lean){
          c.save();c.translate(x,y);c.scale(scale,scale)
          ellipse(-3,58,83,6,'rgba(90,63,18,.43)')
          for(let i=0;i<13;i++)line([-31,-7,-57,3+rand()*7,-76,14+rand()*18,-89,6+rand()*21],shadow,1.45)
          line([-34,4,-58,26,-78,51],shadow,5.7)
          line([34,4,56,27,73,35],shadow,5.4)
          ellipse(0,0,51,19,shadow,-.08);ellipse(-9,-4,43,17,col)
          ellipse(-34,-1,18,20,col,.223)
          line([29,1,45,-27,52,-34],col,22)
          ellipse(56,-27,17,9,col,.678)
          ellipse(69,-19,7,5,shadow,.3)
          line([47,-42,45,-49],shadow,4)
          line([39,-31,50,-42,62,-36],shadow,2.2)
          line([-37,8,-30,29,-40,46,-39,53],col,9.2)
          line([31,5,29,29,58,53],col,7.2)
          line([34,-8,38,18,28,31],shadow,1.8)
          for(let i=0;i<8;i++)line([51-i*2,-43+3*i,40-i*2,-46+4*i],shadow,2.3)
          line([-24,-15,0,-16,7,-5],shirt,11)
          line([-11,-17,13,-14,3,12],'#faf0d3',10)
          line([3,2,0,18,7,19],'#3c3024',5.6)
          line([-9,-25,4+lean,-54],shirt,18)
          line([2+lean,-51,24,-35,35,-37],shirt,7)
          line([35,-37,52,-28,65,-16,72,-22],shadow,1.7)
          line([-3,-48,-17,-49,-27,-29],shirt,7)
          line([-25,-31,-69,-112],'#39291d',2.2)
          line([-74,-108,-61,-115],'#73502c',4.3)
          ellipse(6+lean,-63,8.6,10.2,'#ae724b',.28)
          ellipse(4+lean,-69,9.7,6.1,shirt);line([7+lean,-68,19+lean,-67],shirt,3.8)
          ellipse(58,-29,1.6,1.6,'#261e18')
          c.restore()
       }
       mount(114,111,.804,'#433b36','#865237','#3b2f22',7)
       mount(345,134,.95,'#b6462e','#9b5333','#67422c',-2)
       mount(213,169,1.19,'#244342','#eed6af','#946a46',3)
       ellipse(431,211,3.8,3.8,'#fefaea')
       for(let j=0;j<6000;j++)ellipse(rand()*w,rand()*h,.6,1.2,rand()<.5?'rgba(66,49,34,.12)':'rgba(250,237,200,.19)',.34)
    })
    art.anisotropy=8
    m.polo=new T.MeshBasicMaterial({map:art,color:0xffedd2})
    m.polo.userData.noShadow=true
    return m.polo
  }
  function poloBar(x,w,y,second){
    const timber=0x4f3322,green=0x075d60,pale=0xefcc86,gold=m.ruby
    const width=w+.435
    B(x,1.461,.441,width,4.317,.223,timber)
    B(x,3.224,1.288,width+.021,.123,1.873,green,0,.324)
    B(x,2.811,2.162,width+.026,.303,.104,green)
    B(x,2.668,2.216,width+.023,.028,.036,pale)
    if(!second){
       sig(37,x-1.467,2.803,2.251,2.319,.321,0xffe0a3)
       sig(39,x+.914,2.803,2.251,2.307,.319,0xffe0a3)
       P(x,1.642,.625,width-.298,2.519,scrimmage())
       for(let s of S){
          B(x+s*(width*.5-.119),1.634,.613,.109,2.789,.127,gold)
          B(x,1.641+s*1.318,.624,width-.186,.109,.119,gold)
       }
       return
    }
    const left=x-width*.5
    deep(x,y+.03,3.111,width-.166,8,1773,.571)
    trueWindow(x,width-.196,y+.084,3.016,timber,4,.711)
    B(x,y+.271,.979,width-.132,.531,.474,0x524940)
    for(let j=0;j<7;j++){
       const u=left+width*(j+.5)/7
       B(u,y+.511,.971,.511,.037,.516,0x39402c)
       egg(u,y+.714,.992,.463,.384,.336,j%2?0x46542e:0x39472c)
       for(let q=0;q<6;q++)egg(u+.253*sin(q*2.9),y+.844+.105*sin(q*5.2),1.094+.132*cos(q*1.7),.167,.144,.184,q%2?0x435825:0x53642d)
    }
    G(left-.101,y,0,0,()=>{
       B(0,1.578,.758,1.447,3.179,.273,timber)
       B(0,1.883,.926,1.236,1.911,.068,0x937450)
       B(0,1.943,.982,1.129,1.786,.057,0x463329)
       for(let s of S)B(.511*s,1.836,1.027,.041,1.713,.037,gold)
       B(.417,1.291,1.108,.036,.528,.049,gold)
       B(.947,1.916,.971,.271,.817,.184,gold)
       B(.947,1.916,1.089,.207,.682,.09,m.glow)
    })
    sig(37,x+.145,2.126,.797,2.58,.441,pale)
    sig(39,x+.145,1.795,.797,2.234,.241,pale)
  }
  // 745 Fifth, the Squibb Building. The charcoal stone retail dado and
  // brass sunbursts are carried around East 58th but the office entry
  // keeps a distinct arched hood. Setbacks retain the city's roof rings.
  function decoLight(x,r,Y,col){
    B(x,Y,.521,.141,2*r,.103,col)
    B(x,Y,.472,r*2,.129,.097,col)
    crownArc(x,Y,.579,r*.799,0,2*PI,near?20:8,.084,col)
    for(let i=0;i<4;i++){
       const a=(i+.5)*H
       B(x+r*.691*cos(a),Y+r*.691*sin(a),.613,r*1.468,.137,.122,col,0,0,a+H)
    }
    if(!near)return
    for(let s of S)for(let q of S){
       egg(x+s*.785*r,Y+q*.786*r,.521,.122,.122,.062,stone)
    }
    egg(x,Y,.676,.191,.191,.061,m.ruby)
  }
  function squibbBay(x,W,j,side){
    const white=0xd5d2c7,zinc=0x868889,steel=0x494e4f
    const panel=0x394348
    B(x,16.431,.237,W-.513,12.423,.178,white)
    facing(x,16.563,.344,W-1.221,11.929,10,1,3)
    for(let s of S){
       B(x+(W*.5-.501)*s,16.584,.451,.368,12.271,.276,ivoryWall)
       B(x+(W*.5-1.063)*s,16.598,.482,.124,12.277,.208,zinc)
       B(x+.881*s,16.571,.484,.169,12.389,.198,white)
       if(near){
          B(x+(W*.5-.398)*s,16.584,.629,.074,12.417,.111,white)
          B(x+(W*.5-.536)*s,16.567,.576,.086,12.312,.084,white)
          B(x+(W*.5-.662)*s,16.556,.512,.048,12.308,.066,white)
       }
    }
    if(near)for(let n=0;n<3;n++){
       const y=10.672+4.048*n
       B(x,y+3.108,.442,W-1.165,.079,.091,zinc)
       B(x,y+2.027,.431,.062,3.781,.078,steel)
       if(n===2)continue
       B(x,y+4.108,.484,1.439,.852,.172,stone)
       B(x,y+4.103,.601,1.248,.757,.098,panel)
       B(x,y+4.139,.674,.174,.519,.098,zinc)
       for(let s of S)B(x+s*.117,y+4.114,.659,.113,.532,.141,zinc,0,0,-s*.493)
    }
    const W2=W-1.328
    B(x,24.614,.143,W,3.941,.207,ivoryWall)
    facing(x,24.63,.263,W2,3.971,5,1,1)
    for(let s of S)B(x+s*(W2*.5+.121),24.619,.308,.251,4.058,.236,white)
    decoLight(x,Math.min(1.989,W2*.471),24.633,white)
  }
  function squibbShop(x,W,j,dy,side){
    const y=dy(x),black=0x1f2023,slate=0x303134,metal=m.ruby,gold=0xc6954e
    const office=side&&j===6,entry=office||!side&&j===2
    const D=W-1.149,low=y+.109
    B(x,(10.466+y)*.5,.246,W,10.699-y,.213,slate)
    for(let s of S){
       B(x+s*(W*.5-.166),5.137,.344,.324,10.693,.466,black)
       B(x+s*(D*.5+.154),4.898,.511,.278,9.173,.367,0x454442)
       B(x+s*(D*.5+.031),4.916,.551,.07,9.176,.16,0x867457)
       if(near)B(x+s*(D*.5+.298),4.712,.659,.069,8.828,.119,0x4e4b48)
    }
    B(x,low-.266,.577,W-.034,.554,.608,black)
    if(entry){
       deep(x,low,8.917,D,8,649,.395)
       B(x,9.483,.577,D+.226,.994,.504,slate)
       sig(office?43:40,x,9.517,.864,office?1.457:D+.294,.697,0xffcc7b)
       for(let s of S)B(x+s*(D*.5-.059),4.555,.695,.127,9.038,.195,metal)
       if(!near)return
       for(let i=-1;i<=1;i++)B(x+D*.229*i,6.086,.732,.064,5.611,.131,metal)
       for(let i=0;i<3;i++)B(x,3.428+i*1.624,.749,D,.112,.153,metal)
       if(office){
          crownArc(x,5.496,.846,D*.432,0,PI,18,.327,metal)
          crownArc(x,5.496,.988,D*.369,0,PI,18,.092,m.glow)
          B(x,3.382,1.425,D+.611,.431,3.343,black)
          B(x,3.146,1.378,D+.351,.065,3.251,gold)
          sig(43,x,3.381,3.139,.981,.498,0xf5d495)
       }
       trueWindow(x,D,low,8.918,metal,2,.848)
       portal(x,D-.387,y,metal,3.342-y,.952)
    }else{
       const fabric=0x353334
       B(x,6.697,.469,D,4.842,.197,0xb8b4a9)
       B(x,6.772,.603,D-.432,4.116,.118,0x9e9a94)
       for(let s of S)B(x+D*.342*s,6.617,.689,.033,4.396,.027,0x6a665f)
       B(x,4.417,.664,D+.288,.131,.333,0x86765e)
       B(x,4.076,1.071,D+.256,.153,1.474,fabric,0,.309)
       B(x,3.751,1.747,D+.249,.307,.111,fabric)
       sig(40,x,3.759,1.825,Math.min(3.297,D-.294),.344)
       if(!near){facing(x,2.014,.48,D,3.77,5,1,1);return}
       if(side&&j<=1){
          B(x,2.019,.591,D,4.369,.158,slate)
          for(let i=0;i<19;i++)B(x,y+.152+i*.216,.695,D-.191,.151,.124,0x484647)
          return
       }
       deep(x,low,3.937,D,1,745+j,.399)
       trueWindow(x,D,low,3.97,black,3,.934)
       if(!side&&j===5){
          B(x,1.644,.522,D-.53,3.891,.111,0x685643)
          B(x,1.613,.601,D-1.345,2.618,.081,black)
          sig(40,x,1.792,.673,D-1.397,.496,0xe5c98a)
          sig(41,x,1.422,.673,D-2.517,.271,0xedd29e)
       }else{
          const style=[0x3a3734,0xb69b76,0x382c29,0xbcc0c2,0x3e4757]
          for(let i=0;i<2;i++){
             const u=x+(i-.5)*1.752
             const colour=style[(j+i+(side?1:0))%5]
             B(u,y+.232,.638,1.213,.415,.368,0x937559)
             if(j%3===0)coat(u,y+.473,.63,colour,i)
             else{
                for(let s of S){
                   R(u+s*.101,y+.457,.633,u+s*.083,y+1.307,.634,.082,0x2d2d2d,8)
                   egg(u+s*.101,y+.493,.688,.086,.074,.176,0x432c1d)
                   R(u+s*.207,y+1.803,.622,u+s*.293,y+1.291,.701,.091,colour,8)
                   B(u+s*.291,y+1.22,.692,.136,.128,.128,stone)
                   B(u+s*.094,y+1.674,.786,.094,.392,.031,0x5b5449,0,0,-s*.331)
                }
                B(u,y+1.521,.673,.464,.662,.268,colour)
                B(u,y+1.711,.795,.102,.318,.038,cream)
                B(u,y+1.715,.832,.042,.274,.023,0x5a3130)
                egg(u,y+2.046,.664,.134,.172,.147,ivoryWall)
                B(u,y+1.868,.659,.113,.129,.14,buff)
             }
          }
       }
    }
    if(near){
       const u=x-W*.5+.122
       B(u,4.38,.696,.178,1.144,.254,metal)
       B(u,4.373,.837,.135,.994,.129,m.glow)
       egg(u,9.831,.668,.087,.164,.106,m.ruby)
       B(u,9.632,.658,.033,.391,.081,gold)
    }
  }
  function squibb(w,dy,h,side){
    const n=side?10:6,p=(w-.356)/n
    B(0,(h-.913)*.5,.084,w-.024,h+.913,.147,stone)
    for(let y of [10.427,22.506,26.738,27.206]){
       B(0,y,.371,w-.025,.194,.704,ivoryWall)
       B(0,y+.141,.329,w-.028,.061,.557,grit)
    }
    if(near)for(let s of S){
       const x=s*(w*.5-.356)
       for(let q of [-1,0,1])B(x+q*.139,16.487,.577,.077,12.098,.414,cream)
       B(x,5.026,.693,.263,10.811,.317,0x444143)
    }
    if(near&&!side)for(let s of S){
       B(s*11.527,42.127,.191,.187,29.256,.442,0xc7bcaa)
       B(s*17.221,42.127,.212,.277,29.256,.369,0xc7bcaa)
    }
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*p
       k.phases(function squibbWindows(){
          squibbBay(x,p,j,side)
          squibbShop(x,p,j,dy,side)
       })
    }
  }
  // At 743 the neighboring horizontal cornices stop at a single narrow
  // blade wall. Its black blades have different planes and isolated LEDs.
  function watchTower(w,dy,h){
    const black=0x131416,matte=0x242526,lights=0xf3ebdf
    const W=w-.377,y=dy(0),low=4.558,H=h-low
    B(0,(h-.84)*.5,.231,w-.034,h+.84,.433,black)
    for(let n=0;n<3;n++){
       const x=(n-1)*W*.333
       B(x,1.684,.537,W*.34,5.528,.195,matte)
       if(near){
          deep(x,y+.071,3.372,W*.316,8,743+n,.671)
          if(n===1)portal(x,W*.314,y,m.frost,3.216-y,.911)
          else{
             B(x,1.794,.721,W*.281,2.913,.094,0x393738)
             B(x,y+.533,.838,1.419,.987,.278,black)
             watchDial(x,2.219,.807,.603)
             for(let j=-1;j<=1;j++)jewel(x+.433*j,.811,y+1.046,bronze,2)
          }
          trueWindow(x,W*.325,y+.084,3.467,matte,1,1.057)
       }
    }
    B(0,3.848,.847,W+.292,.819,.416,black)
    sig(42,.123,3.836,1.111,3.179,.673)
    for(let y of [4.294,4.592])B(0,y,.892,W+.279,.082,.644,m.frost)
    B(0,4.434,.853,W+.369,.15,.731,0x464649)
    for(let s of S){
       B(s*(W*.5+.081),h*.5,.536,.179,h,.486,black)
       B(-1.967+s*.082,3.834,1.132,.066,.513,.071,lights)
    }
    B(-1.969,3.871,1.127,.319,.073,.062,lights)
    // Cut fixed heights into horizontal courses. Vary density and angle
    // instead of repeating a single vertical stripe from sidewalk to roof.
    const count=13,spacing=H/count
    for(let j=0;j<count;j++){
       const yy=low+spacing*j,n=near?17:9
       B(0,yy,.627,w-.178,.093,.633,black)
       for(let i=0;i<n;i++){
          const x=W*((i+.5)/n-.5),t=(i*7+j*3)%11,d=.236+.039*t
          B(x,yy+spacing*.531,.468+d*.5,.086,spacing-.062,d,t%3?matte:black,.087*sin(i*4-j))
          if((j*4+3*i)%7<2)B(x,yy+spacing*.53,.478+d,.032,spacing-.237,.042,m.glow)
       }
    }
    B(0,h-.079,.633,w-.167,.163,.646,black)
  }
  function label(name,x,y,z,w,h){
   const n=literals.indexOf(name),u=n%4*.25,v=(n>>2)*.0625
   for(let j=0;j<4;j++)quad.attributes.uv.setXY(j,j%2?u+.249:u+.001,1-v-(j>=2?.062:0))
   k.add(quad,m.signage,M.makeScale(w,h,1).setPosition(x,y,z))
  }
  function triangle(x,y,z,w,h,mat){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([x-w/2,y,z,x+w/2,y,z,x,y+h,z],3))
   k.add(g,mat)
  }
  function facing(x,y,z,w,h,type,n,j){
   const color=new T.Color(swatches[type]),g=new T.PlaneGeometry(w,h)
   const colors=[]
   for(let i=0;i<4;i++){
    g.attributes.uv.setXY(i,type*128+1+(i%2?n-.0001:0),i<2?j-.0001:0)
    colors.push(color.r,color.g,color.b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   k.add(g,m.matrix,M.makeTranslation(x,y,z))
  }
  // West 56th. KPF's pale quarry stone runs continuously through the
  // lobby, including the seat cuts. Resolve the warm cove and the darker
  // corners in the local frame so daylight can still travel across it.
  function receptionStone(){
    if(m.receptionStone)return m.receptionStone
    const frame=k.frame().clone().invert()
    const marble=new T.MeshStandardMaterial({color:0xe8d9be,roughness:.571})
    marble.name='712 Fifth • Magny du Louvre'
    marble.onBeforeCompile=s=>{
       s.uniforms.foyerFrame={value:frame}
       const vary='varying vec3 foyerPlace;\n'
       s.vertexShader=vary+'uniform mat4 foyerFrame;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          foyerPlace=(foyerFrame*vec4(position,1.)).xyz;`)
       s.fragmentShader=vary+'uniform mat4 foyerFrame;\n'+`
          float poreHash(vec2 p){
             vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
             q+=dot(q,q.yzx+33.33);
             return fract((q.x+q.y)*q.z);
          }
          float poreNoise(vec2 p){
             vec2 cell=floor(p),s=fract(p);
             s=s*s*(3.-2.*s);
             return mix(mix(poreHash(cell),poreHash(cell+vec2(1.,0.)),s.x),
               mix(poreHash(cell+vec2(0.,1.)),poreHash(cell+vec2(1.,1.)),s.x),s.y);
          }
       `+s.fragmentShader.replace('#include <opaque_fragment>',`
          {
          vec3 P=foyerPlace;
          float side=abs(P.x),toward=max(0.,-P.z);
          vec3 W=normalize(inverseTransformDirection(normal,viewMatrix));
          vec2 tile=mix(vec2(P.z+P.x,P.y),P.xz,step(.84,abs(W.y)));
          vec2 deriv=fwidth(tile);
          float closeUp=1.-smoothstep(.008,.072,max(deriv.x,deriv.y));
          float floorTile=1.-smoothstep(.12,.28,P.y);
          float peak=smoothstep(3.73,4.49,P.y);
          float rear=smoothstep(4.,13.,toward);
          vec2 blocks=tile/mix(vec2(2.379,1.484),vec2(1.097,.872),floorTile);
          vec2 seam=abs(fract(blocks+.5)-.5);
          float joint=1.-smoothstep(.0005,.0028+.64*max(deriv.x,deriv.y),min(seam.x,seam.y));
          float book=poreHash(floor(blocks));
          vec2 rock=tile*vec2(1.24,6.81)+book*.62;
          float cloud=poreNoise(rock*.59);
          float vein=poreNoise(rock*2.931+cloud*.497);
          float shell=poreNoise(rock*vec2(23.41,10.48));
          float pore=poreHash(floor(rock*vec2(114.,22.)));
          float textureTone=.876+.118*cloud+.093*vein+.046*book
            +closeUp*(.127*shell+.099*pore-.119-.119*smoothstep(.85,.99,shell));
          vec3 limestone=vec3(1.,.847,.693)*textureTone;
          float corner=1.-smoothstep(3.617,4.9,side)*.183;
          float recess=smoothstep(1.28,5.63,toward);
          float coves=peak*exp(-2.41*abs(side-4.599))*.931;
          coves+=.52*peak*exp(-2.437*abs(side-2.194))*recess;
          coves+=.534*(1.-smoothstep(.02,.246,abs(P.y-3.264)))*rear;
          float transfer=.428+.351*rear+.282*floorTile-.041*recess;
          float foot=1.-.385*(1.-smoothstep(.054,.553,P.y))*(1.-floorTile);
          float socket=1.-.571*exp(-6.5*length(vec2(side-1.764,P.z+3.783)))*floorTile;
          vec3 ring=vec3(1.094,.916,.71)*coves;
          vec3 colorRock=limestone*(transfer*corner*foot*socket)+ring+outgoingLight*.459;
          colorRock*=1.-joint*closeUp*(.147+.26*floorTile);
          if(floorTile>.3){
            // Soft reflections in the honed floor below the curved glass.
            vec3 E=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
            vec3 reflected=mat3(foyerFrame)*reflect(-E,W);
            vec2 hit=P.xz+4.19*reflected.xz/max(.087,reflected.y);
            float arc=abs(length(vec2(abs(hit.x)-1.67,hit.y+1.918))-.891);
            float glint=exp(-5.223*min(arc,abs(hit.y+1.119)));
            colorRock+=vec3(1.,.912,.716)*(.104+.229*glint)*floorTile;
          }
          outgoingLight=colorRock;
          }
          #include <opaque_fragment>`)
    }
    return m.receptionStone=marble
  }
  function receptionGlass(){
    if(m.receptionGlass)return m.receptionGlass
    const clear=new T.MeshStandardMaterial({color:0xd0e6e9,roughness:.107,metalness:.048,
        transparent:true,depthWrite:false,opacity:.151,side:T.DoubleSide})
    clear.name='Fifth Avenue • laminated entrance glass'
    clear.userData.shopGlass=true
    clear.forceSinglePass=true
    clear.onBeforeCompile=s=>{
       m.shop.onBeforeCompile(s)
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          float grazing=1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);
          vec3 bounce=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float angle=atan(bounce.z,bounce.x);
          float streak=exp(-54.*abs(sin(angle*2.07+.14)));
          float panel=pow(abs(sin(angle*1.688+.591)),8.);
          outgoingLight+=vec3(1.,.941,.866)*(.087*panel+streak*.898);
          diffuseColor.a=.093+.454*pow(grazing,2.)+.092*streak;
          #include <opaque_fragment>`)
    }
    return m.receptionGlass=clear
  }
  function foyer712({marble,skin,nickel,led}){
    const iron=0x262626,base=0x403836,shadow=0x857260
    // Sills and apron just inside the sidewalk skim. A darker exterior
    // ceiling frames the two white scrolls and helps separate the glass.
    B(0,.054,-.664,13.335,.052,1.489,0x393b3b)
    for(let j=-5;j<=5;j++)B(j*1.079,.083,-.534,.008,.008,1.187,0x252626)
    B(0,.051,-7.301,10.787,.078,12.169,marble)
    B(0,4.536,-7.309,10.736,.19,12.447,marble)
    B(0,4.447,-.521,13.31,.159,1.41,0x272726)
    B(0,4.304,-3.661,4.491,.142,.078,led)
    B(0,4.395,-5.817,3.988,.103,4.241,marble)
    for(let s of S){
       const block=0x6b6254
       B(s*5.972,2.191,-3.429,1.394,4.471,4.682,0x4c4032)
       B(s*6.21,2.137,-.498,.839,4.421,.29,0x4f4538)
       B(s*6.452,2.141,-.192,.47,4.51,.558,0x393736)
       B(s*6.635,2.199,.096,.114,4.462,.089,0x655845)
       B(s*6.507,2.057,.097,.493,1.248,.105,0x30302e)
       label('712',s*6.511,2.447,.161,1.047,.253)
       for(let i=0;i<6;i++)for(let j=-1;j<=1;j++){
          const x=s*6.497+j*.114,y=2.257-.116*i
          B(x,y,.168,.089,.072,.037,0x61533d)
          B(x,y,.194,.047,.029,.018,nickel)
       }
       G(5.043*s,0,-2.092,-s*(H-.234),()=>{
          B(0,2.279,-.391,1.94,4.421,.12,base)
          B(0,1.393,-.315,1.557,2.727,.096,shadow)
          B(0,1.491,-.225,1.47,2.423,.112,0x827e73)
          P(0,1.483,-.142,1.49,2.463,skin)
          for(let j of S){
             B(j*.757,2.213,-.104,.091,4.322,.218,nickel)
             B(j*.701,1.465,-.083,.043,2.615,.186,base)
          }
          for(let y of [.209,2.797]){
             B(0,y,-.051,1.438,.172,.143,nickel)
             B(0,y+.084,.038,1.482,.028,.079,iron)
          }
          for(let y of [.859,1.581])R(-.531*s,y,-.056,-.531*s,y,.134,.019,nickel,7)
          R(-.531*s,.816,.134,-.531*s,1.641,.134,.023,nickel,8)
          B(0,2.983,-.089,1.653,.058,.216,led)
          B(0,3.741,-.234,1.596,1.246,.302,block)
          P(0,3.745,-.049,1.546,1.227,skin)
       })
       // Swept seating lips, handrail reveals and recessed stone returns.
       const rail=[[4.136,.083],[4.136,.417],[4.154,.466],[4.198,.498],[4.378,.507],
          [4.607,.507],[4.726,.541],[4.832,.621],[4.896,.761],[4.927,1.014],[4.927,4.467]]
       glassStrip([[0,-2.905],[0,-10.328]],rail.map(([x,y])=>[x*s,y]),marble,s>0)
       B(s*4.594,2.19,-3.203,.712,4.307,.586,marble)
       R(s*4.246,.081,-3.225,s*4.246,4.409,-3.225,.284,marble,14)
       B(s*4.496,4.337,-6.697,.139,.089,7.195,led)
       B(s*4.625,4.386,-6.682,.398,.126,7.234,marble)
       B(s*1.764,2.244,-3.783,.663,4.343,.819,marble)
       R(s*1.764,.079,-3.344,s*1.764,4.443,-3.344,.334,marble,18)
       B(s*1.761,4.395,-3.736,.745,.051,1.01,led)
       B(s*1.736,4.344,-6.816,.034,.039,6.416,led)
       B(s*1.749,4.306,-6.611,.079,.034,5.518,shadow)
       // Private lift bank beyond the public reception.
       B(s*3.257,2.189,-10.294,3.506,4.511,.324,marble)
       B(s*1.49,2.257,-13.741,.483,4.578,7.179,marble)
       B(s*1.211,1.643,-11.941,.085,3.031,2.293,iron)
       for(let t of S){
          B(s*1.147,1.646,-11.941+t*.466,.091,2.976,.909,0x896b4c)
          B(s*1.122,2.117,-11.939+t*.937,.089,2.249,.044,nickel)
       }
       B(s*1.053,3.798,-13.557,.043,.247,6.599,led)
       B(s*1.12,3.911,-13.559,.337,.131,6.763,marble)
       for(let t=0;t<4;t++){
          B(s*1.23,1.264,-13.807-t*.994,.176,2.303,.98,0x8c7153)
          B(s*1.116,1.266,-13.807-t*.994,.071,2.282,.847,nickel)
       }
    }
    B(0,1.853,-17.234,3.027,4.074,.314,marble)
    B(0,4.072,-15.234,3.418,.442,4.02,marble)
    B(0,.029,-15.219,3.343,.117,3.91,marble)
    B(0,.396,-16.851,.572,.649,.501,marble)
    k.sphere(0,1.243,-16.794,.416,.475,.417,nickel)
    for(let i=0;i<11;i++){
       const a=i*2.4
       R(.239*cos(a),.97,-16.831+.299*sin(a),.456*cos(a+.291),1.47,-16.831+.398*sin(a+.291),
         .076,i%2?0xa48b6a:0x946b46,5)
    }
    for(let s of S)k.night?.light(s*2.68,2.747,-.481,0xffe0b2,.991,'store')
  }
  function scroll712({marble,skin,nickel,led},s){
    // Each interlocking sheet is 14 feet high. The scroll at the door
    // turns a full corner into the lobby, while the outer lip flares
    // towards the sidewalk. No vertical mullions divide the two curves.
    function bend(control,n){
       const curve=new T.CatmullRomCurve3(control.map(([x,z])=>V(x*s,0,z)))
       const path=curve.getPoints(n).map(p=>[p.x,p.z])
       const strip=(section,mat)=>glassStrip(path,section.map(([u,y])=>[u*s,y]),mat,s<0)
       strip([[0,.168],[0,4.304]],skin)
       strip([[-.063,.089],[.052,.089],[.052,.179],[-.063,.179]],nickel)
       strip([[-.063,4.238],[.048,4.238],[.048,4.332],[-.063,4.332]],nickel)
       strip([[.057,4.308],[.081,4.328],[.081,4.376],[.059,4.394]],led)
       for(let j of [0,n]){
          const [x,z]=path[j]
          R(x,.123,z,x,4.297,z,.012,nickel,5)
       }
    }
    bend([[1.479,-2.356],[1.627,-2.519],[1.842,-2.562],[1.993,-2.436],
       [1.899,-2.208],[1.597,-2.108],[1.182,-2.073],[.917,-1.968],[.791,-1.711],
       [.786,-1.409],[.846,-1.156],[1.089,-1.037],[1.42,-1.037],[1.886,-1.037],
       [2.726,-1.037],[3.797,-1.037],[4.614,-1.037],[4.927,-1.035],[5.256,-.972],
       [5.624,-.779],[5.877,-.575],[6.067,-.527],[6.186,-.633],[6.109,-.768],[5.971,-.836]],53)
    bend([[1.963,-1.891],[1.921,-1.724],[1.734,-1.608],[1.728,-1.407],
       [1.936,-1.339],[2.292,-1.415],[2.614,-1.662],[2.759,-2.043],[2.749,-2.386],
       [2.806,-2.746],[2.846,-2.855],[2.993,-2.852],[3.049,-2.689]],26)
    for(let x of [1.179,2.814,4.873]){
       R(x*s,.198,-1.035,x*s,4.249,-1.035,.013,0x423932,6)
       B(s*x-.007,2.104,-1.018,.007,3.736,.009,0xbfaf8a)
    }
    // Short vents above each panel, set into the luminous reveal.
    for(let i=0;i<3;i++)B(s*3.912,4.426,-1.625-.089*i,1.39,.059,.038,0x363738)
    B(s*5.614,.173,-1.131,.071,.185,.637,marble)
  }
  function entry712({skin,led,nickel}){
    const ink=0x262323,z=-1.753
    R(0,.083,z,0,.115,z,.873,ink,32)
    R(0,.117,z,0,.123,z,.836,0x44403d,32)
    R(0,.111,z,0,2.955,z,.051,nickel,11)
    R(0,2.832,z,0,3.041,z,.889,nickel,36)
    R(0,2.764,z,0,2.841,z,.876,ink,36)
    R(0,2.748,z,0,2.767,z,.858,led,36)
    R(0,2.718,z,0,2.747,z,.804,0x7a6c5c,28)
    R(0,3.051,z,0,4.479,z,.054,nickel,12)
    R(0,4.234,z,0,4.414,z,.929,0x383132,28)
    for(let s of S){
       R(s*.786,.103,z-.016,s*.786,2.993,z-.016,.031,bronze,7)
       B(s*.818,3.605,z+.297,.023,1.28,.218,nickel)
       R(s*.751,3.008,z+.369,s*.751,3.184,z+.369,.046,nickel,6)
       R(s*.751,3.142,z+.367,s*.751,4.302,z+.367,.039,0x574734,6)
       B(s*.719,2.776,z+.36,.055,.184,.352,0x977958)
    }
    for(let j=0;j<4;j++)G(0,0,z,j*H+.693,()=>{
       const rim=0x504337
       P(.423,1.449,0,.721,2.513,skin)
       B(.413,1.451,.039,.675,.031,.017,nickel)
       B(.783,1.447,0,.029,2.608,.054,rim)
       B(.771,1.469,.036,.019,2.5,.012,nickel)
       for(let y of [.189,2.696])B(.397,y,0,.774,.074,.081,rim)
       B(.456,1.157,.046,.53,.039,.037,nickel)
       R(.226,1.157,.077,.661,1.157,.077,.017,nickel,6)
       R(.412,2.72,.064,.412,2.777,.064,.049,led,7)
    })
  }
  function piano712({marble,skin,nickel,led}){
    // Acrylic grand at the eastern wall. The curved rim, strings and
    // keyboard are geometry, visible through the shopfront at an angle.
    G(-3.221,0,-5.988,.227,()=>{
       const frame=0x8a6749,ebony=0x26211c
       const xy=[[-.737,.554],[-.751,-.703],[-.708,-.973],[-.531,-1.179],
          [-.254,-1.219],[-.045,-1.134],[.081,-.926],[.139,-.59],[.342,-.442],
          [.632,-.396],[.744,-.205],[.753,.553],[-.737,.554]]
       for(let [x,z] of [[-.666,.445],[.639,.45],[-.358,-.931]]){
          R(x,.176,z,x,.812,z,.046,nickel,7)
          R(x,.112,z,x,.209,z,.067,ebony,8)
          R(x-.019,.22,z+.023,x-.019,.822,z+.023,.021,marble,5)
       }
       glassStrip(xy,[[0,.784],[0,1.099]],skin)
       glassStrip(xy,[[.012,.751],[.012,.811]],nickel)
       glassStrip(xy,[[.012,1.044],[.012,1.107]],nickel)
       const geom=new T.ShapeGeometry(new T.Shape(xy.map(([x,z])=>new T.Vector2(x,-z))))
       k.add(geom,0xb58b58,M.makeRotationX(-H).setPosition(0,.861,0))
       k.add(geom,skin,M.makeRotationX(-H).setPosition(0,1.113,0));geom.dispose()
       B(0,.822,.624,1.548,.126,.398,nickel)
       B(0,.919,.541,1.461,.073,.046,frame)
       for(let j=-15;j<=15;j++){
          const x=.046*j,len=x<.0?1.484:1.571-x*1.677
          B(x,.897,.688,.044,.045,.234,0xe9dfd0)
          if(j<15&&![2,6].includes((j+15)%7))B(x+.023,.925,.616,.024,.057,.136,ebony)
          B(x,.883,.447-len*.5,.006,.013,len,frame)
       }
       for(let j=-1;j<=1;j++)R(j*.043,.204,.658,j*.047,.211,.942,.022,nickel,6)
       B(0,.476,1.184,.689,.082,.378,0x513d32)
       for(let s of S)for(let t of S)B(s*.279,.251,1.184+t*.125,.028,.419,.033,nickel)
    })
    G(3.426,0,-6.812,.071,()=>{
       B(.054,.536,0,.971,.898,4.181,marble)
       B(0,.975,0,1.128,.121,4.318,marble)
       B(-.511,.848,0,.052,.033,4.13,led)
       B(-.435,.149,0,.127,.103,4.089,nickel)
       B(.208,1.23,.731,.097,.366,.645,0x3c3935)
       R(.146,.992,.732,.154,1.299,.732,.046,nickel,7)
       B(.097,1.047,.106,.294,.037,.471,0x7c6e62)
       R(.092,1.036,1.744,.092,1.278,1.744,.109,nickel,10)
       for(let j=0;j<17;j++){
          const a=j*2.399,x=.097+cos(a)*(.134+.051*(j%4)),y=1.427+(j%5)*.088,z=1.744+sin(a)*.196
          R(.092,1.223,1.744,x,y,z,.009,0x676651,4)
          k.sphere(x,y,z,.052,.073,.044,j%2?0xb78a83:0xead7b6)
       }
    })
    for(let s of S)B(4.841,2.111,-6.92+s*2.314,.047,2.883,.101,led)
    B(4.847,2.115,-6.92,.058,2.741,4.473,marble)
    B(4.812,3.482,-6.92,.062,.086,4.621,led)
  }
  // Three rear wings reach a street the principal Fifth Avenue bays
  // never touch. Use the survey edges at those wings, including the
  // intermediate collinear point on the south face of the Crown annex.
  const backEdges={
    1077363:[-100.317,-1,entrance712],
    1035776:[-39.312,1,side717],
    1035053:[-118.563,1,crownAnnex]
  }
  function exposedReturn(id,z,Z){
    const entry=backEdges[id]
    return entry&&abs(z-entry[0])<.164&&abs(Z-entry[0])<.164
  }
  function offAvenue(id,poly,base,top){
    const [line,sign,display]=backEdges[id]
    const edge=poly.filter(p=>abs(p[1]-line)<.164).sort((a,b)=>sign*(a[0]-b[0]))
    if(edge.length<2)return
    const [x,z]=edge[0],[X,Z]=edge[edge.length-1]
    const u=(x+X)*.5,v=(z+Z)*.5,w=hypot(X-x,Z-z),yaw=atan2(z-Z,X-x)
    const level=ground(u,v),lift=t=>ground(u+t*cos(yaw),v-t*sin(yaw))-level
    G(u,level-base,v,yaw,()=>k.phases(function sideEntrance(){
       display(w,lift,top-level+base)
    }))
  }
  // Sweep a section along the glass centreline. Averaging the normal at
  // adjoining panels keeps the street reflection continuous through the
  // scroll, and the shoe and head follow the same bend as the glass.
  function glassStrip(path,profile,mat,reverse=false){
    const pts=[],uv=[],idx=[],g=new T.BufferGeometry(),n=profile.length
    let run=0
    for(let i=0;i<path.length;i++){
       const [x,z]=path[i],[a,b]=path[i?i-1:i],[c,d]=path[min(i+1,path.length-1)]
       const dx=c-a,dz=d-b,L=hypot(dx,dz)||1
       run+=hypot(x-a,z-b)
       for(let j=0;j<n;j++){
          const [r,y]=profile[j]
          pts.push(x-dz*r/L,y,z+dx*r/L);uv.push(run,y)
          if(!i||!j)continue
          const u=i*n+j
          if(reverse)idx.push(u-n-1,u-n,u,u-n-1,u,u-1)
          else idx.push(u-n-1,u-1,u,u-n-1,u,u-n)
       }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    k.add(g,mat);g.dispose()
  }
  function entrance712(w,lift,top){
    const trim=0x856340,iron=0x272625,plate=0x4b423a,limestone=0xbeb5a6
    const edge=w/2,soffit=4.512,opening=6.628,stone=0xa39b8c
    B(0,-.573,-4.912,w,1.241,10.08,0x37383a)
    B(0,(soffit+top)*.5,-.552,w,top-soffit,1.293,limestone)
    B(0,soffit+.149,-.401,w,.347,1.112,stone)
    B(0,soffit+.124,-.387,opening*2+.673,.428,1.383,iron)
    B(0,soffit+.065,.317,opening*2+.369,.076,.047,trim)
    B(0,top-.116,.059,w,.224,.288,0xcec6b5)
    const sideW=edge-opening
    for(let s of S){
       const x=s*(opening+sideW*.5)
       B(x,1.921,-.864,sideW,5.214,.337,plate)
       B(x,4.287,-.291,sideW,.522,.738,stone)
       B(x,.006,-.271,sideW,.151,.746,0x4b4541)
       for(let u of [opening+.493,edge-.393]){
          B(s*u,1.904,-.343,.862,4.509,.968,limestone)
          B(s*u,.252,-.331,.915,.745,.984,0x60554e)
       }
       if(!near)continue
       // The dark brushed metal screen and compact service doors sit
       // outside the glass reveal. The jambs stay within the property.
       const left=opening+.947,right=edge-.839,door=s<0?2.03:1.384
       const far=left+door,decal=s*(left+door*.5),span=right-far-.179
       const band=s*(right-span*.5)
       B(decal,.058,.174,door+.119,.093,.614,0x625549)
       B(decal,.117,.036,door+.032,.029,.432,0x938678)
       B(decal,.109,.477,door+.107,.024,.049,0x938675)
       B(decal,1.431,-.321,door,2.679,.197,iron)
       B(decal,2.776,-.128,door+.061,.033,.309,0x29292a)
       B(decal,2.767,-.071,door-.179,.029,.135,rails)
       B(decal,2.743,-.091,door-.191,.027,.104,m.glow)
       B(decal+door*.5*s,1.181,.079,.116,.241,.062,iron)
       B(decal+door*.5*s,1.222,.114,.057,.039,.018,m.glow)
       for(let j of S){
          B(decal+j*door*.241,1.411,-.219,door*.461,2.563,.114,0x514f4c)
          B(decal+j*door*.241,.213,-.144,door*.463,.206,.045,0x8d7d69)
          B(decal+j*door*.241,1.843,-.142,door*.218,.185,.049,0x292727)
          for(let v=-1;v<=1;v++)B(decal+j*door*.241,1.841-v*.032,-.104,door*(v===0?.123:.084),.01,.038,0x968c79)
          for(let y of [.426,1.679,2.484])R(decal+j*door*.47,y,-.156,decal+j*door*.47,y+.158,-.156,.022,rails,6)
          R(decal+j*.103,.882,-.073,decal+j*.103,1.469,-.073,.018,0xa29378,6)
          for(let y of [.92,1.426])R(decal+j*.103,y,-.162,decal+j*.103,y,-.073,.017,rails,5)
       }
       B(s*(far+.091),2.258,-.239,.15,3.682,.721,stone)
       B(band,.291,-.263,span,.523,.743,0x514a43)
       B(band,.542,-.229,span+.052,.043,.714,0x766a60)
       B(band,2.289,-.242,span,3.634,.411,iron)
       B(decal,3.408,-.277,door,1.271,.471,iron)
       for(let j=0;j<34;j++){
          const y=.613+j*.102
          B(band,y,.008,span-.097,.055,.132,j%6===1?0x6a625a:0x5c574f,0,.284)
          if(y>2.808)B(decal,y,.007,door-.081,.062,.127,0x71665a,0,.284)
       }
       for(let j=-1;j<=1;j++){
          B(band+j*span*.341,2.339,.042,.041,3.571,.118,0x353332)
          B(x+2.039*j,4.204,.102,.206,.145,.092,iron)
          B(x+2.039*j,4.189,.151,.123,.054,.032,m.glow)
       }
       for(let u of [edge-.416,opening+.459]){
          for(let j=1;j<5;j++)B(s*u,.591+j*.756,.152,.824,.012,.015,0x807669)
          B(s*u,3.313,.194,.139,.567,.135,iron)
          B(s*u,3.286,.259,.072,.414,.034,m.glow)
       }
       for(let j=1;j<9;j++)B(s*j*edge/9,5.575,.112,.012,1.411,.054,0x928777)
    }
    if(!near){
       B(0,2.24,-.437,2*opening,4.513,.193,0x78634a)
       for(let t of [-2.776,2.776])B(t,2.253,-.315,3.668,4.278,.119,0xbfa381)
       B(0,4.289,-.178,12.544,.093,.183,m.glow)
       return
    }
    const marble=receptionStone(),skin=receptionGlass()
    const nickel=m.form712??=new T.MeshStandardMaterial({color:0xd6b687,
        metalness:.557,roughness:.226,emissive:0x886545,emissiveIntensity:.199})
    const led=m.light712??=new T.MeshBasicMaterial({color:new T.Color(2.228,1.812,1.283)})
    led.userData.noShadow=true
    const materials={marble,skin,nickel,led}
    k.phases(function gallery(){foyer712(materials)},
       function eastScroll(){scroll712(materials,-1)},
       function westScroll(){scroll712(materials,1)},
       function revolvingDoor(){entry712(materials)},
       function pianoAndDesk(){piano712(materials)})
  }
  function limestone712(w,h,Y,hi){
    // Indiana limestone outer double bays frame a finer grid of white
    // Vermont marble mullions, with granite spandrels. Ten by eight plan.
    const n=w>31?10:8,d=w/n,j=hi>190?2:34
    const edge=0xbcb49f,granite=0x363a37,lo=Y-h*.5
    if(hi<190){
     for(const s of S){
       const x=s*(w/2-d)
       facing(x,Y,.252,2*d,h,3,2,j)
       B(x-s*d,Y,.224,.369,h,.531,granite)
       B(s*(w/2-.231),Y,.05,.476,h,.471,edge)
       if(!far){
         B(x,Y,.238,.253,h,.149,edge)
         for(let i of [-.792,-.235,.235,.792])P(x+i*d,Y,.269,.106,h,granite)
       }
     }
     const width=w-4*d
     facing(0,Y,0,width,h,10,n-4,j)
     if(!far){
       for(let i=0;i<=n-4;i++){
         let x=i*d-width*.5
         B(x,Y,.126,.316,h,.289,0xecebe2)
         if(near)P(x,Y,.277,.042,h,0xb0a994)
       }
       for(let t=1;t<j;t++){
         const y=lo+t*h/j
         P(0,y,.023,width,.421,granite)
         if(near)P(0,y+.176,.043,width,.051,0x525f57)
       }
     }
    }else{
     facing(0,Y,0,w,h,10,n,2)
     for(const s of S){
       B(s*(w*.5-.388),Y,.134,.893,h,.34,edge)
       B(s*(w*.5-1.197),Y,.224,.375,h,.58,granite)
       B(s*(w*.5-1.964),Y,.371,.686,h,.873,stone)
     }
     B(0,hi-.844,.335,w-3.485,1.689,.785,stone)
     P(0,hi-1.683,.761,w-3.594,.177,granite)
     B(0,lo+.653,.319,w-3.854,1.313,.74,0xb7ab93)
     if(!far)for(let i=1;i<n;i++)B((i-n*.5)*d,Y,.047,.399,h-.139,.337,cream)
    }
    B(0,hi-.161,.218,w,.34,.557,edge)
  }
  function shell(loop,lo,hi,type,plain=false){
   let p=loop.slice()
   if(p.length<3)return
   if(p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0)p.reverse()
   const Y=(lo+hi)/2,h=hi-lo
   for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],w=hypot(x-X,z-Z)
    if(w<.021)continue
    if(!far&&(idNow===1035706||idNow===1035707)&&
       ((x<16.59&&X<16.59)||(z>199.18&&Z>199.18)))continue
    if(!far&&plain&&idNow===1034520&&w>28&&abs(z-Z)<.218)continue
    if(!far&&plain&&exposedReturn(idNow,z,Z))continue
    if(!far&&plain&&idNow===1035794&&x<16.79&&X<16.79)continue
    G((x+X)/2,0,(z+Z)/2,atan2(z-Z,X-x),()=>{
      // Clear the three office bays at the north face of 717. The
      // modeled stone return fills the opening out to the shop line.
      if(near&&plain&&idNow===1035776&&max(z,Z)<-99.51&&w>48){
         const across=(X-x)/w,mid=(X+x)*.5
         const a=(72.91-mid)/across,c=(55.161-mid)/across,t=6.765
         P(0,(hi+t)*.5,0,w,hi-t,swatches[type])
         for(let [u,v] of [[-w/2,min(a,c)],[max(a,c),w/2]])
            P((u+v)*.5,(lo+t)*.5,0,v-u,t-lo,swatches[type])
         return
      }
      if(idNow===1077363&&hi>180){limestone712(w,h,Y,hi);return}
      if(plain||w<1.34||h<2.871)P(0,Y,0,w,h,swatches[type])
      else{
       const dx=idNow===1034520?5.471:type===8?4.119:type===4?5.3:type===0?3.42:type>4?1.97:2.76
       const n=max(1,Math.round(w/(idNow===1034516?5.93:dx))),j=max(1,Math.round(h/(idNow===1034520?4.119:type===4?7.31:4.012)))
       facing(0,Y,0,w,h,idNow===1034516?10:type,n,j)
       if(type===7&&w>2.4){
        P(0,hi-.152,.064,w,.307,0x292729)
        if(!far&&h>16){
         B(-w*.5+.038,Y,.042,.119,h,.156,0x312d2a)
         B(w*.5-.038,Y,.041,.124,h,.141,0x342d2a)
         if(near)for(let s=1;s<j;s++)P(0,lo+s*h/j,.042,w,.096,0x231e1b)
        }
       }
       if(idNow===1035792&&type===6&&w>5){
         B(0,hi-.21,.154,w,.42,.479,rails)
         if(!far)for(let i=0;i<w/.85;i++){
            const x=-w/2+.354+.85*i
            B(x,hi-2.524,.177,.126,4.434,.413,0x95b4b8)
            P(x+.059,hi-2.522,.398,.047,4.432,0x5c7676)
         }
       }
       if(near&&w>4.02&&type!==7){
        B(0,hi-.238,.132,w-.149,.32,.209,type===5||type===6?rails:cream)
        if(type===0||type===3||type===8)for(let q=1;q<n;q+=type===0?2:1)B(w*(q/n-.5),Y,.099,.24,h,.217,type===3?buff:stone)
       }
      }
    })
   }
   // A single height survey covers all setback plates and head houses.
   if(decks?.plate(p,hi,idNow,{plant:!plain&&hi>20&&![1035053,1035792,1035794].includes(idNow),zinc:type===7}))return
   // Flat roof visible only outside the next setback.
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,hi,z]),3))
   g.setIndex(T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[]).flat().reverse())
   k.add(g,type===7?0x47403b:0x88847d)
  }
  function garment(x,z,col){
   for(let s of S){
    R(x+.081*s,.43,z,x+.099*s,1.114,z,.044,stone,6)
    R(x+.154*s,1.808,z,x+.259*s,1.313,z+.079,.043,col,6)
    egg(x+.081*s,.443,z+.061,.059,.044,.111,dark)
   }
   egg(x,1.634,z,.212,.351,.153,col)
   egg(x,2.038,z,.105,.163,.1,cream,-.106)
   k.add(gown,col,M.makeTranslation(x,1.116,z))
   B(x,1.466,z,.356,.058,.278,gilt)
  }
  function jewel(x,z,y,c,variant){
   B(x,y+.082,z,.549,.153,.402,c)
   if(variant===1){
     B(x,y+.232,z,.31,.17,.273,0x283436)
     egg(x,y+.342,z,.05,.05,.056,gilt)
     egg(x,y+.399,z,.034,.035,.034,m.glow)
     return
   }
   if(variant===2){
     B(x,y+.278,z,.102,.237,.078,0x24201c)
     R(x,y+.289,z+.026,x,y+.289,z+.069,.084,c,12)
     R(x,y+.289,z+.069,x,y+.289,z+.078,.071,m.glow,12)
     return
   }
   egg(x,y+.282,z,.21,.219,.121,variant?0x282534:0x312d28)
   for(let j=-3;j<=3;j++)B(x+j*.047,y+.243+.014*j*j,z+.112,.042,.047,.032,j===0?0xf2f8fd:gilt)
  }
  // See kpf.com/project/712-fifth-avenue and Elecor's building history.
  // Coty's textured floral glass is an original pattern between the Rizzoli
  // frontage and a later two-bay return. The office lobby is on 56th.
  function coty(w){
    if(!m.decorative){
      const tex=k.tex(384,224,c=>{
        const rng=k.rng(714)
        c.fillStyle='#514943';c.fillRect(0,0,384,224)
        for(let i=0;i<12;i++)for(let j=0;j<7;j++){
          let x=i*32,y=j*32
          const grad=c.createLinearGradient(x,y,x+32,y+24)
          grad.addColorStop(0,rng()<.65?'#403731':'#847165')
          grad.addColorStop(1,rng()<.52?'#201e23':'#353c41')
          c.fillStyle=grad;c.fillRect(x+1,y+1,30,30)
          if(i===5||i===6)continue
          c.save();c.translate(x+16,y+16);c.scale(i<6?1:-1,j%2?1:-1)
          c.strokeStyle=rng()<.28?'#c1c7b68f':'#a99f8c62';c.lineWidth=1.25
          c.beginPath();c.moveTo(-15,-13);c.quadraticCurveTo(-21,12,14,11)
          c.quadraticCurveTo(19,-12,-8,-5);c.quadraticCurveTo(4,9,14,11)
          c.stroke();c.restore()
        }
      })
      m.decorative=new T.MeshStandardMaterial({map:tex,roughness:.394,emissive:0x170f07})
    }
    const span=w/3,ivory=0xe2d5be,pale=0xd6c8ac,ink=0x25232a
    B(0,13.376,.165,w-.027,26.865,.38,0xbeb398)
    for(let i=-1;i<=1;i++){
      const u=i*span,lo=6.53,h=4.94
      const count=i<0?3:2
      G(u,0,.374,0,()=>{
        for(let s of S){
         B(s*(span*.5-.262),13.21,.16,.49,26.58,.391,pale)
         for(let j=0;j<12;j++)B(s*(span*.5-.295),.266+j*.535,.381,.598,.47,.122,ivory)
         B(s*(span*.5-.267),6.146,.391,.693,.458,.238,ivory)
         B(s*(span*.5-.263),21.602,.394,.774,.446,.223,ivory)
        }
        const room={x:0,w:span-1.33,h:4.3,j:i?1:8,seed:714+i,entrySide:0}
        B(0,3.128,.075,span-1.08,6.327,.19,ink)
        interior(0,.056,4.193,.211,span-1.339,room)
        if(i){
          const width=i<0?3.59:1.617
          const bay=i<0?1.06:1.971
          B(bay,.37,.42,width,.56,.347,0xbfb096)
          P(bay,2.263,.63,width,3.714,m.shop)
          B(bay,3.963,.551,width,.057,.307,m.glow)
          for(let q of (i<0?[-.89,.89]:[0])){
            const X=bay+q
            B(X,.936,.408,.516,.579,.382,0x645d59)
            B(X,1.323,.43,.418,.204,.287,0xe7d0a3)
            egg(X,1.551,.497,.191,.137,.102,0xaa7b5d)
            R(X-.162,1.491,.51,X-.019,1.662,.497,.019,bronze,5)
            R(X+.162,1.491,.51,X+.019,1.662,.497,.019,bronze,5)
          }
        }
        B(0,4.331,.257,span-1,.187,.145,ink)
        P(0,5.216,.196,span-1.33,1.459,m.shop)
        for(let j=-1;j<=1;j++)B(j*1.545,5.163,.289,.102,1.591,.133,ink)
        const door=i<0?-1.919:0
        for(let s of S){
          B(door+s*.911,1.785,.308,.107,3.727,.181,ink)
          B(door+s*.04,1.771,.307,.056,3.426,.125,bronze)
          B(door+s*.183,1.466,.426,.039,.91,.05,gilt)
          B(s*3.301,4.044,.693,.21,.974,.298,bronze)
          P(s*3.301,4.054,.85,.131,.674,m.glow)
        }
        B(door,3.566,.421,2.188,.196,.37,ink)
        for(let j=0;j<13;j++){
          const t=(j+.5)*PI/13
          B(door+cos(t)*1.021,3.653+.341*sin(t),.384,.227,.08,.282,ink,0,0,Math.atan2(.343*cos(t),-sin(t)))
        }
        for(let j=0;j<3;j++){
           const Y=lo+h*j+h*.5
           if(!i){
             const width=span-1.103
             P(0,Y,.236,width,h-.347,m.decorative)
             P(0,Y,.252,width,h-.347,m.shop)
             for(let s of S)for(let dx of [1/6,1/3])B(s*dx*width,Y,.301,.107,h,.134,ivory)
             B(0,Y-h/2,.311,width,.339,.262,ivory)
             if(j===1){
               triangle(0,Y-h/2+.076,.493,2.432,.586,ivory)
               egg(0,Y-h/2+.608,.512,.299,.416,.15,pale)
             }
           }else{
             const pitch=(span-.872)/count
             for(let q=0;q<count;q++){
               const X=(q+.5-count/2)*pitch,ww=pitch*.64
               const arched=i<0&&!j
               B(X,Y,.161,ww+.327,3.674,.277,pale)
               P(X,Y,.32,ww,3.352,0x302d2d)
               P(X,Y,.344,ww,3.34,m.shop)
               B(X,Y,.365,.067,3.374,.069,ivory)
               B(X,Y+.695,.383,ww,.122,.106,ivory)
               B(X,Y-1.729,.381,ww+.512,.186,.427,ivory)
               if(arched){
                 for(let a=0;a<13;a++){
                    let t=(a+.5)*PI/13
                    B(X+cos(t)*ww*.535,Y+.995+sin(t)*ww*.539,.43,.231,.173,.306,ivory,0,0,t-PI*.5)
                 }
               }else B(X,Y+1.803,.338,ww+.564,.213,.336,ivory)
             }
             if(!j)for(let q=-11;q<=11;q++)B(q*.299,Y-1.362,.588,.082,.718,.114,pale)
             if(!j)B(0,Y-.961,.576,span-.826,.097,.182,pale)
           }
        }
        for(let y of [6.511,21.734,22.241]){
          B(0,y,.462,span,.224,.618,ivory)
          for(let j=-9;j<=9;j++)B(j*.376,y-.213,.455,.172,.204,.289,pale)
        }
        B(0,24.459,.136,span,4.11,.292,0x574f46)
        for(let s of S){
          const x=s*1.761
          B(x,23.528,.294,1.796,2.569,.447,ivory)
          P(x,23.361,.537,1.314,1.974,ink)
          B(x,23.456,.551,.091,2.116,.102,pale)
          for(let q=0;q<13;q++){
            const a=PI*(q+.5)/13
            B(x+.968*cos(a),24.438+.821*sin(a),.508,.269,.304,.503,ivory,0,0,a)
          }
        }
      })
    }
  }
  function shop(name,w,height,kind,id,bright,limit=false){
   const pale=kind==='paris'||kind==='cartier'||kind==='light',tiffany=kind==='tiffany'
   const high=kind==='crown'||kind==='hotel'||kind==='cartier'
   const jewelers=/Cartier|BVLGARI|CO\.|WEMPE|CHOPARD|HUBLOT|OMEGA|CLEEF|MIKIMOTO|HARRY|TOURNEAU/.test(name)
   const facade=tiffany?stone:kind==='club'?0xa49278:kind==='bronze'?0x453a34:kind==='cartier'?cream:pale?stone:high?buff:kind==='slate'?0x333a43:graphite
   const trim=high||kind==='bronze'?gilt:tiffany?rails:bronze
   const n=kind==='club'?max(3,Math.round(w/5.3)):tiffany&&w<26?7:min(9,max(2,Math.round(w/(jewelers?4.24:4.67)))),bay=w/n
   const door=kind==='crown'?0:Math.floor((n-1)/2)
   const signH=min(height-.66,4.62)
   const devices=/MICROSOFT|DYSON/.test(name)
   const lobby=/TOWER|PENINSULA|AVENUE|CLUB/.test(name)
   // Adjacent bays share a walk-in-depth perspective behind the window display.
   const rooms=Array.from({length:Math.ceil(n/3)},(_,i)=>{
     const width=bay*min(3,n-i*3)
     return {x:3*bay*i-w/2+width/2,w:width,h:signH-.594,j:jewelers||lobby||devices?8:1,seed:id+93*i,entrySide:0}
   })
   B(0,(height-.63)/2,.169,w,height+.63,.377,facade)
   B(0,height-.148,.268,w-.068,.31,.51,pale?stone:trim)
   B(0,.124,.284,w-.108,.511,.473,grit)
   for(let j=0;j<n;j++){
    const x=(j+.5)*bay-w/2,entry=j===door
    const W=entry?min(bay-.39,3.3):bay*(kind==='club'?.632:jewelers?.711:.888)
    const lo=entry?-.284:jewelers?.718:.351,hi=signH-.594
    B(x,(lo+hi)/2,.391,W,hi-lo,.092,entry?dark:bright)
    if(!near)continue
    const room=rooms[Math.floor(j/3)]
     k.night?.shop(x,min(2.603,hi-.295),1.217,W,devices?0xf0f3ff:jewelers?0xffe2ad:0xffd399,
          lobby?.578:jewelers?.704:.628)
    if(entry){
      interior(x,.019,hi,.516,W,room)
      for(let s of S){
       B(x+s*W*.244,1.515,.48,W*.462,3.33,.046,0x344045)
       B(x+s*(W*.5-.049),1.926,.535,.104,4.059,.178,trim)
       B(x+s*.056,1.626,.529,.056,3.391,.104,trim)
       B(x+s*.221,1.357,.619,.044,.983,.074,gilt)
      }
      B(x,3.24,.464,W,.104,.176,trim)
      if(high||kind==='paris'||kind==='bronze'){
       const inn=/PENINSULA/.test(name),depth=inn?4.043:2.649
       B(x,3.49,.249+depth/2,W+.53,.146,depth,kind==='cartier'?0x6c161f:dark)
       B(x,3.361,.19+depth,W+.563,.269,.111,kind==='cartier'?0x962833:trim)
       for(let s of S)R(x+s*W*.456,4.829,.411,x+s*W*.456,3.574,depth-.029,.021,trim,5)
       if(inn){
         B(x,3.399,.249+depth/2,W-.18,.061,depth-.284,m.glow)
         k.night?.canopy(x,3.222,.249+depth/2,W-.128,depth-.16,0xffd499,.934)
         for(let q=-2;q<=2;q++)B(x+q*W*.199,3.34,.24+depth/2,.071,.119,depth-.17,brassMetal)
         for(let s of S){
          B(x+s*(W/2+.23),3.351,.249+depth/2,.115,.353,depth,brassMetal)
          B(x+s*(W/2+.25),2.57,.722,.124,1.554,.187,bronze)
          B(x+s*(W/2+.25),2.547,.861,.151,.852,.111,m.glow)
         }
       }
      }
    }else{
      interior(x,lo,hi,.456,W,room)
      B(x,lo,.678,W+.088,.162,.626,trim)
      B(x,hi-.072,.646,W,.14,.513,trim)
      B(x,hi-.142,.646,W-.123,.054,.363,m.glow)
      for(let s of S)B(x+s*(W*.5-.022),lo+.5*(hi-lo),.648,.066,hi-lo,.523,trim)
      if(!limit){
       if(jewelers){
        for(let q of [-1,0,1]){
         const y=lo+(q===0?.968:.597)+sin(id+j+q)*.126
         B(x+q*W*.293,(lo+y)/2,.657,.58,y-lo,.412,tiffany?blue:stone)
         jewel(x+q*W*.293,.696,y,trim,q===0?0:(id+j+q)%4)
        }
       }else if(devices){
        B(x,.766,.685,W-.286,.105,.424,cream)
        for(let q of [-1,0,1]){
          const u=x+q*W*.272
          B(u,.974,.706,.118,.36,.069,rails)
          B(u,1.289,.698,.608,.392,.049,dark)
          P(u,1.289,.729,.576,.352,[0x497998,0x669eab,0x6d87c3][q+1])
        }
       }else if(lobby){
        for(let q of [-1,0,1]){
         B(x+q*.842,2.037,.537,.094,3.312,.134,trim)
         B(x+q*.842,3.073,.626,.346,.197,.282,m.glow)
        }
       }else{
         garment(x-W*.181,.656,[0x8e4d40,0xc2a687,0x2a313b,0x768678,0xe3d6b8][(id+j)%5])
         B(x+W*.226,.836,.711,.64,.932,.412,cream)
         B(x+W*.226,1.462,.711,.424,.298,.174,j%2?0x905335:dark)
         egg(x+W*.226,1.612,.714,.111,.114,.048,gilt)
       }
      }
      if(!roomShader||jewelers)P(x,(hi+lo)*.5,.939,W,hi-lo,m.shop)
      if(kind==='paris'||kind==='cartier'){
       B(x,3.962,.901,W+.113,.105,1.343,kind==='paris'?0x322c35:0x611821,0,.276)
       B(x,3.733,1.563,W+.113,.212,.081,kind==='paris'?0x322c35:0x611821)
      }
    }
   }

   let l=min(w-.451,max(2.328,name.length*(tiffany?.495:.373)))
   const raised=tiffany||kind==='club'
   B(0,signH,raised?.808:.409,l+.331,.909,raised?.678:.119,kind==='cartier'?0x6a1d24:tiffany?0x265857:dark)
   label(name,0,signH,raised?1.163:.486,l,.9)
   if(height-signH>1.92){
     const h=height-signH-.925
     for(let q=0;q<n;q++){
       const x=(q+.5)*bay-w/2
       B(x,height-.482-h/2,.38,bay*.789,h,.093,kind==='bronze'?0x332c29:0x42515a)
       B(x,height-.482-h/2,.433,.071,h,.058,trim)
     }
   }
  }
  function roofwork(kind,w){
   if(kind==='crown'){
    G(-34,91,-162,PI/8,()=>{
     B(0,.113,0,22.04,.281,22.04,stone,-PI/8)
     k.add(new T.CylinderGeometry(2.281,14,22,8),0x42564f,M.makeTranslation(0,11,0))
     for(let i=0;i<8;i++){
       const t=i*PI/4
       R(14*sin(t),0,14*cos(t),2.33*sin(t),22,2.33*cos(t),.212,gilt,6)
       if(far)continue
       G(0,0,0,t+PI/8,()=>{
        for(let h of [4.5,12.6]){
          const z=12.98-h*.486
          B(0,h,z,2.748,3.129,1.79,stone)
          B(0,h,z+.942,1.766,2.39,.201,dark)
          triangle(0,h+1.52,z+.899,3.35,1.25,gilt)
          B(0,h+1.51,z+.426,3.43,.229,1.386,gilt)
        }
       })
     }
     R(0,21.888,0,0,23.447,0,2.469,gilt,16)
     egg(0,24.448,0,1.27,1.51,1.27,gilt)
    })
    for(let y of [49.8,66.3,89.72])B(-34,y,-162,28.72,.391,25.733,gilt)
    // Octagonal upper drum and carved coping above the last terrace.
    for(let s of S){
      B(-34+s*13.784,88.11,-162,.571,6.319,24.73,stone)
      B(-34,88.11,-162+s*12.388,27.28,6.322,.567,stone)
      if(!far)for(let j=-5;j<=5;j++){
        B(-34+j*2.33,88.312,-162+s*12.701,.385,6.073,.529,gilt)
        B(-34+s*14.114,88.312,-162+j*2.111,.534,6.073,.37,gilt)
      }
    }
   }
   if(kind==='paris'&&w>25){
    B(-17.612,35.99,-235.827,.871,8.166,44.645,graphite,0,0,.285)
    if(near)for(let i=-5;i<=5;i++){
      let z=-235.819+4.045*i
      B(-16.691,35.739,z,1.86,2.889,1.981,stone)
      B(-15.726,35.783,z,.115,2.118,1.44,dark)
      B(-15.609,35.789,z,.122,2.12,.112,cream)
    }
   }
  }
   const trimStone=0xd0c3ac
   function ornate(kind,w,h,bottom,main){
    const crown=kind==='crown',cartier=kind==='cartier',hotel=kind==='hotel',club=kind==='club'
    if(club){
     const count=max(3,Math.round((w-.034)/5.3)),pitch=w/count
     // Rusticated entrance plinth, alternating voussoirs and high cornice.
     for(let i=0;i<=count;i++){
       const x=i*pitch-w/2
       for(let j=0;j<11;j++)B(x,.213+j*.531,.55,pitch*.301,.493,j%2?.588:.681,buff)
       B(x,6.361,.46,pitch*.317,1.019,.8,stone)
       if(i===count)break
       B(x+pitch/2,5.724,.538,pitch*.59,1.127,.179,0x403a34)
       for(let j=-1;j<=1;j++)B(x+pitch/2+pitch*.163*j,5.724,.652,.088,1.135,.071,buff)
     }
     for(let Y of [15.2,24.136,34.7,38.26]){
       B(0,Y,.414,w,.338,1.22,buff)
       B(0,Y-.309,.213,w,.289,.733,stone)
       for(let j=0;j<2*count;j++)B((j+.5)*pitch/2-w/2,Y-.548,.476,.533,.191,.714,buff)
     }
    }
    if(cartier||crown||club||hotel||kind==='paris'||kind==='deco'){
     const n=max(2,Math.round(w/(club?5.3:kind==='deco'?2.76:3.42)))
     const y=bottom,Y=cartier?18.58:min(h-.41,crown?18.46:14.73),step=w/n
     B(0,y+.123,.253,w,.444,.595,cream)
     B(0,Y,.251,w,.326,.641,stone)
     B(0,Y+.344,.302,w,.227,.771,cream)
     if(h>20)for(let H=20;H<h-2;H+=12)B(0,H,.217,w,.198,.431,trimStone)
     for(let i=0;i<=n;i++){
       const X=i*step-w/2
       if(cartier||crown||hotel){
        R(X,y+.217,.398,X,Y-.239,.398,.213,cream,9)
        for(let dy of [y+.439,Y-.412])B(X,dy,.41,.634,.389,.563,crown?gilt:buff)
       }
       if(i===n)break
       let x=X+step/2
       B(x,Y-.322,.221,step*.574,.232,.467,crown?gilt:buff)
       if(cartier||club){
        B(x,y+3.618,.22,step*.682,4.194,.461,0x3b4347)
        R(x,y+5.671,.233,x,y+5.671,.417,step*.343,0x3b4347,24)
        B(x,y+3.93,.507,.106,4.731,.119,buff)
        B(x,y+4.91,.507,step*.696,.107,.117,buff)
        for(let j=0;j<=12;j++){
         const t=j*PI/12
         B(x+step*.376*cos(t),y+5.687+step*.376*sin(t),.528,.294,.435,.353,cream,0,0,t)
        }
        B(x,y+.861,.446,step*.811,.156,.638,buff)
       }
     }
     if(cartier){
       const W=min(15.33,w)
       triangle(0,Y+.49,.469,W,3.434,cream)
       triangle(0,Y+.513,.487,W-.873,2.794,buff)
       for(let d of S)B(W*.25*d,Y+2.117,.66,W*.548,.347,.444,cream,0,0,-.417*d)
       egg(0,Y+1.553,.549,1.244,.821,.133,cream)
     }
     if(main&&(crown||kind==='paris'||hotel)){
      for(let s of S){
        let x=w*s*.35
        R(x,6.56,.699,x,9.883,4.14,.051,brassMetal,7)
        B(x,8.097,3.452,.062,2.041,1.541,kind==='paris'?0x393748:0x71352d,0,-.144)
      }
     }
    }
   }
   const brassMetal=0x927846
  const baseHeight={paris:6.533,bronze:8.632,hotel:7.738,tiffany:8.231,crown:7.997,club:7.118,cartier:6.116,deco:6.3}
  if(!far&&[169,-70,-149].includes(z0))k.phases(m.lettering)
  G(b.x,0,b.z,b.ry,()=>G(0,0,-z0,0,()=>{
   if(z0===169)k.phases(function atelier665(){
      const level=ground(rxLot.west,rxLot.north)
      G(rxLot.west,level,rxLot.north,0,()=>watchmaker(level))
   })
   for(let [id,kind,h,X,A,Z,title] of buildings)k.phases(function tenancy(){
    idNow=id
    const points=b.members[id]
    if(!points?.length)return
    const poly=points.map(([x,z])=>[(x-b.x)*C-(z-b.z)*D,z0+(z-b.z)*C+(x-b.x)*D])
    const west=X<0,z=(A+Z)/2,base=ground(X,z)
    const type=styles[kind],bottom=id===1034520?10.419:id===1035794?15.671:ribbon[id]||baseHeight[kind]||6.073
    const names=title.split('|'),span=Z-A,mainYaw=west?H:-H
    const corner=kind==='tiffany'||kind==='cartier'||kind==='hotel'||kind==='crown'||kind==='bronze'||kind==='club'

    if(kind==='cartier'){
       G(cmWest,cmY,cmMiddle+z0,-H,()=>mansion(k,b,lod))
       return
    }
    if(id===1034827){
       const x=-14.142,v=-54.742,level=ground(x,v)
       G(x,level,v,H,()=>presbyterian(k,lod,(u,d)=>ground(x+d,v-u)-level))
       return
    }
    if(id===1036049){
       G(0,base,z0,0,()=>lvNorth(k,lod,(x,z)=>ground(x,z+z0)-base))
       return
    }
    if(kind==='tiffany'&&!far){
       G(X,0,z,mainYaw,()=>tiffany(k,b,lod,decks,m))
       return
    }
    G(0,base,0,0,()=>{
     if(id===1035481&&!far)shell(poly,otTop-base,h,type)
     else if((id===1035480||id===1035053||id===1035051||id===1035052)&&!far)shell(poly,-1.27,h,type,true)
     else{
       shell(poly,-1.27,bottom,type,true)
       if(h>bottom+.02)shell(poly,bottom,h,type)
     }
     let last=h,current=h
     for(let [hi,...v] of roof[id]||[]){
      if(hi!==current){last=current;current=hi}
      const loop=[]
      for(let j=0;j<v.length;j+=2)loop.push([v[j],v[j+1]])
      shell(loop,last,hi,kind==='tiffany'?6:type)
     }
     roofwork(kind,span)
     // Soffit under the short overhang at the northern end of 712 Fifth.
     if(id===1077363)B(-50,h-.159,-85,50.08,.411,30.07,buff)
     if(far)return
     if(id===1035052)return
     if(id===1035051){
       prada(base)
       return
     }
     if(id===1035053){
       crownRetail(base)
       offAvenue(id,poly,base,h)
       return
     }
     if(id===1035707)return
     if(id===1035706){
       const level=ground(16.49,183.31)
       G(0,level-base,0,0,()=>ferragamo(level))
       return
     }
     if(id===1035481){
       G(0,-base,0,0,()=>olympic(k,b,lod,m,ground,facing,interior))
       return
     }
     if(id===1035794){
       G(0,-base,0,0,()=>avenueTower(k,b,lod,m,ground,interior,garment))
       return
     }
     if(id===1035480){
       G(X,0,z,mainYaw,()=>townhouse(k,lod,span,m,interior,garment))
       return
     }
     // Entry sills independently sample the avenue grade at each tenancy.
     // Upper courses stay level along each building.
     if(ribbon[id]&&!m.ribbons)k.phases(prepareRibbon)
     function frontage(x,z,yaw,w,main){
      G(x,0,z,yaw,()=>{
       if(ribbon[id]){
          const dy=t=>ground(x+t*cos(yaw),z-t*sin(yaw))-base
          if(main&&id===1035763){atelier(w,dy,bottom);return}
          if(main&&id===1035742){burberry(w,dy,bottom);return}
          if(id===1035741){aeolian(w,dy,bottom,!main);return}
          if(id===1035737){coach(w,dy,bottom,!main);return}
          if(main&&id===1035738){office681(w,dy,bottom);return}
          if(main&&id===1035724){microsoft(w,dy,bottom);return}
          if(id===1035723||id===1035722){lastBays(w,dy,bottom,!main,id===1035722);return}
          if(id===1034532){avenue680(w,dy,bottom,!main);return}
          if(id===1034517){fieldhouse(w,dy,bottom,!main);return}
          if(id===1034516){shop640(w,dy,bottom,!main);return}
          if(id===1035776){k.phases(function rearLobby(){couture(w,dy,bottom,!main)});return}
          if(id===1035768){k.phases(function palladian(){sodaFront(w,dy,bottom,!main)});return}
          if(id===1036079){k.phases(function squibbFront(){squibb(w,dy,bottom,!main)});return}
          if(main&&id===1036050){watchTower(w,dy,bottom);return}
       }
       if(near&&main&&id===1077363){coty(w);return}
       const shops=main?names:[names[0]]
       let n=shops.length,width=w/n
       for(let j=0;j<n;j++){
         let q=((main&&west)?n-1-j:j)
         const name=shops[q],t=((j+.5)/n-.5)*w
         const dy=ground(x+t*cos(yaw),z-t*sin(yaw))-base
         const bright=[0x573029,0x594333,0x253833,0x504843,0x343441,0x73634b][(id+j)%6]
         G(t,dy,0,0,()=>shop(name,width-.034,bottom-dy,kind,id+j,kind==='tiffany'?0x49747b:bright,!main&&w>42))
       }
       if(near)ornate(kind,w,h,bottom,main)
      })
     }
     if(id===1034520){
      k.phases(function avenue(){
        const x=-14.383,z=168.764
        G(x,0,z,H-.00032,()=>east660(t=>ground(x+t*.00032,z-t)-base,bottom))
      })
    }else k.phases(function avenueBays(){frontage(X,z,mainYaw,span,true)})
     // Return storefronts only along cross streets with real open frontage.
     for(let [s,limit] of [[-1,A],[1,Z]]){
       const lanes=[-271.2,-210.43,-179.52,-118.51,-100.2,-39.49,-20.82,39.95,58.73,119.9,138.58,199.2,217.72,278.64]
       if(!lanes.some(a=>abs(a-limit)<.659))continue
      // Match the survey's actual pitch. Even a 1/4 m offset is enough to
      // hide an entire 55th Street window run behind the masonry shell.
      const edge=poly.filter(q=>abs(q[1]-limit)<.891).sort((a,b)=>(west?-1:1)*(a[0]-b[0]))
      if(edge.length<2)continue
      const outer=x=>edge.filter(q=>abs(q[0]-x)<.394).sort((u,v)=>s*(v[1]-u[1]))[0]
      const [a,c]=outer(edge[0][0]),[d,e]=outer(edge[edge.length-1][0]),width=hypot(d-a,e-c)
      if(width<4.566)continue
      const dx=(d-a)/width,dz=(e-c)/width,hand=(west?-1:1)*s
      const yaw=atan2(-hand*dz,hand*dx),level=t=>ground(a+t*dx,c+t*dz)-base
      const run=(t,T,make)=>{
       const center=(t+T)*.5
       G(a+center*dx,0,c+center*dz,yaw,()=>make(T-t,u=>level(center+u*hand)))
      }
      if(id===1034520){
        k.phases(function retail(){retail660(s,width,run,bottom)})
        continue
      }
      const w=min(width-.158,ribbon[id]?width:corner?36.9:22)
      k.phases(function returnBays(){frontage(a+dx*(w/2+.079),c+dz*(w/2+.079),yaw,w,false)})
      if(width>w+.589)k.phases(function streetWing(){
         run(w+.086,width-.061,(w,dy)=>wing(w,dy,bottom,kind,id,hand))
      })
     }
     if(backEdges[id])offAvenue(id,poly,base,bottom)
    })
   })
  }))
  k.phases(function setbacks(){decks?.finish();pane.dispose();quad.dispose();inkCard.dispose();orb.dispose();gown.dispose()})
 }
 window.Landmarks||={}
 window.Landmarks.fifthAtrium=lvAtrium
 for(let [n,z0,lon,lat,h,buildings] of blocks){
  const walls=[]
  for(let [,kind,,x,a,b] of buildings){
   if(kind==='tiffany'||kind==='cartier')continue
   let x1=x+(x<0?.941:-.941)
   walls.push([[x,a-z0],[x,b-z0],[x1,b-z0],[x1,a-z0]])
  }
  if(n===52){
    walls.push([[-105.29,-30.303],[-14.4,-30.339],[-14.4,-31.208],[-105.29,-31.143]])
    walls.push([[-109.94,30.869],[-14.4,30.784],[-14.4,29.844],[-109.94,29.914]])
  }
  const atelier=n===52?{
    init(k,b){
       // The unfitted corner needs a cover polygon for shelter checks.
       // This record exists only on the local landmark instance.
       const c=cos(b.ry),s=sin(b.ry)
       if(b.members)b.members.atelier665=rxOutline.map(([u,v])=>[b.x+c*u+s*(v-z0),b.z+c*(v-z0)-s*u])
    }
  }:{}
  if(n===52)walls.push(rxOutline.map(([x,z])=>[x,z-z0]))
  if(n===56)for(const [x,z,face] of canopyUprights){
    const w=face?.26:.45,h=face?.45:.26
    walls.push([[x-w,z-z0-h],[x+w,z-z0-h],[x+w,z-z0+h],[x-w,z-z0+h]])
  }
  window.Landmarks['fifth'+n]={lon,lat,north:29,w:174,depth:72,h,bins:buildings.map(q=>String(q[0])),walls,...atelier,phased:true,phaseMid:true,...(n===51?cartierRoom:n===56?landmarkShop:n===57?trunkCorner:{}),
   build(k,b,lod=0){render(k,b,lod,z0,buildings)}
  }
 }
})()
