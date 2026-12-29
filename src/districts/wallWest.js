// Broadway at Thames, Pine and Rector. Projected city coordinates, metres.
// Tier outlines follow city model plates, rounded to 10 cm.
;(()=>{
'use strict'
const {PI:pi,sin,cos,atan2,max,min,abs,hypot,floor,ceil,round}=Math,H=pi/2,S=[-1,1]
const bins=[1001023,1001024,1001026,1001029,1001030,1000810,1000809,1000816,1001019,1795007].map(String),Ox=225,Oz=1875
const plates={
 809:[[19.9,0,[76.9,1936.2,78.6,1960.1,143.4,1958.9,142.9,1934,138.9,1934.1]],
   [89.1,19.9,[76.9,1936.2,78.6,1960.1,143.4,1958.9,142.9,1934,138.9,1934.1]],
   [92.2,89.1,[89.2,1952.2,89.3,1959.9,131.3,1959.1,131.2,1951.3,125.3,1951.4,125,1943,139.2,1942.6,138.9,1934.1,94.2,1935.6,94.5,1952.1]],
   [94,92.2,[89.2,1952.2,89.3,1959.9,100.4,1959.7,100.2,1943.2,118.8,1942.9,121,1944.2,121.4,1951.4,119.6,1951.5,119.8,1959.3,131.3,1959.1,131.2,1951.3,125.3,1951.4,125,1943,139.2,1942.6,138.9,1934.1,94.2,1935.6,94.5,1952.1]],
   [101,94,[125.3,1951.4,119.6,1951.5,119.8,1959.3,131.3,1959.1,131.2,1951.3]],
   [101,94,[89.2,1952.2,89.3,1959.9,100.4,1959.7,100.3,1952]]],
 810:[[91.6,0,[74.3,1921.4,76.9,1936.2,142.9,1934,141.9,1910.4]],
   [93.7,91.6,[108.8,1935.2,123.1,1931.3,123,1930.8,128.8,1929.6,129.8,1934.4,142.9,1934,141.9,1910.4,74.3,1921.4,76.9,1936.2]],
   [97.1,93.7,[104.3,1931.5,104.4,1935.3,108.8,1935.2,123.1,1931.3,122.4,1927.7,126.3,1926.9,125.2,1921.7,121.3,1922.5,121.1,1921.3,95.7,1925.7,96.6,1931.8]],
   [100.8,97.1,[104.3,1931.5,104.4,1935.3,108.8,1935.2,123.1,1931.3,121.1,1921.3,95.7,1925.7,96.6,1931.8]],
   [105.7,100.8,[106.6,1927.4,107.3,1932.2,112.7,1931.2,111.8,1926.3]]],
 816:[[45.3,0,[236.6,1941.9,236.2,1937.1,213.2,1940.2,218.5,1979.1,263.4,1976.7,259.3,1940.8,251.1,1941.3]],
   [56.3,45.3,[233.2,1977.2,233.3,1978.3,263.4,1976.7,259.3,1940.8,236.6,1941.9,236.2,1937.1,215.1,1939.9,216.8,1956.6,220.1,1976.7,233.2,1976.1]],
   [63.5,56.3,[233.2,1977.2,233.3,1978.3,263.4,1976.7,259.3,1940.8,236.6,1941.9,236.2,1937.1,217.1,1939.6,218.7,1956.4,221.5,1974.9,233.1,1974.4]],
   [69.6,63.5,[233.2,1976.1,233.2,1977.2,262.1,1976,258.3,1940.9,236.6,1941.9,236.2,1937.1,218.6,1939.4,220.3,1956.3,223.2,1973.2,233,1972.7]],
   [76.7,69.6,[233.1,1974.4,233.1,1975.5,260.4,1974.3,257.9,1954.5,258.1,1954.5,256.7,1942,251.2,1942.2,251.1,1941.3,236.6,1941.9,236.2,1937.1,220.5,1939.2,221.8,1956.1,224.6,1971.4,233,1971]],
   [83.9,76.7,[233,1972.7,233.1,1973.8,258.4,1972.7,256.2,1954.6,258.1,1954.5,256.7,1942,251.2,1942.2,251.1,1941.3,236.6,1941.9,236.2,1937.1,221.9,1939,223.5,1956,226,1969.2,232.9,1968.9]],
   [90.7,83.9,[233,1971,233,1972,256.4,1971.1,254.1,1950,249,1950.2,248.8,1946.3,251.3,1946.2,251.1,1941.3,236.6,1941.9,236.2,1937.1,223.8,1938.7,225.3,1955.8,227.3,1967.6,232.8,1967.3]],
   [97.4,90.7,[232.9,1968.9,232.9,1970.3,254.5,1969.3,252.3,1950.1,249,1950.2,248.8,1946.3,251.3,1946.2,251.1,1941.3,236.6,1941.9,236.2,1937.1,225.4,1938.5,227.1,1955.6,229.1,1965.8,232.7,1965.6]],
   [106.9,97.4,[249.7,1967.3,248.8,1946.3,251.3,1946.2,251.1,1941.3,236.6,1941.9,236.2,1937.1,227.9,1938.2,229.7,1955.6,231.1,1963.3,234.7,1963.1,235,1968]],
   [112.8,106.9,[247.4,1947.9,247.1,1941.4,236.6,1941.9,236.6,1941.4,235.8,1941.4,236,1947.7,238.4,1947.6,238.4,1948.3]]],
 1019:[[46.4,0,[320.5,1835.3,299.3,1834.2,296.9,1870.5,320,1873.3,320,1872.3]],
   [50,46.4,[320.4,1839.4,299,1837.6,297.1,1867.5,320.1,1870.1]],
   [53.8,50,[306.3,1862.4,320.1,1862.6,320.4,1842.3,307.2,1841.5]],
   [58,53.8,[315.1,1853.8,320.3,1854.5,320.4,1842.3,307.2,1841.5,306.7,1853.1]],
   [61.2,58,[315.2,1848.5,315.1,1853.8,320.3,1854.5,320.3,1848.6]]],
 1023:[[78.7,0,[163.9,1835.6,163.5,1857,198.8,1859.6,200.2,1836.3,192.2,1836.1]],
   [84.1,78.7,[195.9,1854.1,199.1,1854.3,200.2,1836.3,165,1835.7,164.8,1856.1,195.7,1858]],
   [86.2,84.1,[195.9,1854.1,199.1,1854.3,200.2,1836.3,181.7,1836,181.6,1837.7,177.2,1837.4,177.2,1835.9,169.4,1835.8,169.3,1837.6,166.7,1837.5,166.3,1854.3,194.7,1856.9,194.9,1854.1]],
   [90.1,86.2,[195.9,1854.1,199.1,1854.3,200.2,1836.3,181.7,1836,181.6,1837.7,177.2,1837.4,177.2,1835.9,169.4,1835.8,169.2,1839.1,167.6,1839,167.6,1853,193.4,1855.3,193.5,1854]],
   [93.3,90.1,[194.3,1851.1,199.3,1851.5,200.2,1836.3,181.7,1836,181.6,1837.7,177.2,1837.4,177.2,1835.9,170.3,1835.7,169.7,1846.6,176.2,1847,176.5,1841.6,178.1,1841.7,177.6,1849.4,189.4,1850,189.4,1850.4,194.3,1850.7]],
   [94.7,93.3,[194.3,1851.1,199.3,1851.5,200.2,1836.3,181.7,1836,181.6,1837.7,177.2,1837.4,177.2,1835.9,170.3,1835.7,169.7,1846.6,176.2,1847,176.5,1841.6,178.1,1841.7,177.9,1844.7,189.6,1845.4,189.4,1850.4,194.3,1850.7]],
   [96.8,94.7,[194.3,1851.1,199.3,1851.5,200.2,1836.3,181.7,1836,181.6,1837.7,178.4,1837.5,177.9,1844.7,189.6,1845.4,189.4,1850.4,194.3,1850.7]],
   [99.4,96.8,[194.3,1851.1,199.3,1851.5,200.2,1836.3,184.9,1836,184.8,1838.4,186.9,1838.5,186.5,1845.2,189.6,1845.4,189.4,1850.4,194.3,1850.7]],
   [103.3,99.4,[189.7,1842.3,199.8,1842.8,200.2,1836.3,190.1,1836.1]],
   [103.3,99.4,[194.3,1851.1,199.3,1851.5,199.6,1846.5,194.6,1846.2]]],
 1024:[[76.4,0,[163.8,1796.9,163.3,1835.6,200.2,1836.3,202.3,1800.7,165,1797]],
   [91.9,76.4,[178.5,1824.1,187.4,1824.7,186.7,1836,200.2,1836.3,202.3,1800.7,163.8,1796.9,163.3,1835.6,176.1,1835.8,176.4,1830.5,178,1830.7]],
   [100.4,91.9,[167.6,1831,176.4,1831.6,176.9,1824,187.4,1824.7,186.7,1836,200.2,1836.3,202.1,1804,167.7,1801.5]],
   [103.7,100.4,[192.9,1829.9,187.1,1829.4,186.7,1836,200.2,1836.3,201.6,1812.5,198.5,1812.2,198.3,1816.2,193.9,1815.9]],
   [107.6,103.7,[192.9,1829.9,187.1,1829.4,186.7,1836,192.8,1836.1]]],
 1026:[[152.7,0,[163.9,1755.4,186.6,1757.5,186.5,1759,188.8,1759.2,192.5,1760.6,191.9,1767,187.4,1768,185.5,1767.8,185.3,1768.9,164.5,1766.6,164.4,1785.5,255.5,1794.1,256,1777.4,233.7,1774.9,233.9,1773.6,232.2,1773.4,227.7,1771.1,228.3,1765.6,233.1,1764.4,235,1764.6,235.1,1763.5,256.3,1766.3,256.8,1749.5,164.4,1736.1,164.2,1742.2]],
   [156.6,152.7,[193.4,1751.1,190.9,1776.9,226.8,1781.3,229.2,1755.6]],
   [156.6,152.7,[246.3,1787.9,255.7,1789.1,255.9,1781.7,247.1,1780.9]],
   [156.6,152.7,[247.4,1760.4,256.5,1761.8,256.7,1754,248.4,1753.4]],
   [156.6,152.7,[172.9,1743,164.2,1742.2,164,1748.9,172.1,1750.3]],
   [156.6,152.7,[172.8,1773,164.5,1772.3,164.5,1779.4,172.1,1780.2]],
   [166.8,156.6,[193.4,1751.1,190.9,1776.9,226.8,1781.3,229.2,1755.6]]],
 1029:[[91.1,0,[61.6,1784.3,73.7,1783.8,73.6,1782.4,140.8,1779.8,140.1,1761.7,138,1759.4,59.3,1762.5]],
   [95.2,91.1,[138,1768.5,140.3,1766.4,140.1,1761.7,138,1759.4,133.5,1759.6,131.2,1762,131.3,1766.1,112.4,1766.8,112.3,1763.8,99.4,1764.3,99.5,1768.9,78.3,1769.7,78.2,1766.4,70.8,1766.7,70.8,1767.1,68.3,1767.2,68.4,1770.9,69.7,1770.8,69.9,1774.1,72.3,1774,72.5,1777.6,78.5,1777.4,78.4,1775.3,102.5,1774.4,102.7,1779.5,108.2,1779.3,108,1774.3,112.1,1774.2,112.1,1774.8,117.7,1774.6,117.4,1768.6,132.6,1768,133.3,1768.7]],
   [101.5,95.2,[138,1768.5,140.3,1766.4,140.1,1761.7,138,1759.4,133.5,1759.6,131.2,1762,131.4,1766.7,133.3,1768.7]],
   [115.4,101.5,[134.2,1761,132.5,1762.6,132.6,1765.3,134.5,1767.3,136.8,1767.2,138.4,1765.4,138.3,1762.8,136.7,1760.9]]],
 1030:[[93.4,0,[56.5,1734.8,57.2,1753.1,140.2,1749.8,139.5,1731.6]],
   [95.9,93.4,[75.3,1737.5,75.2,1734.1,56.5,1734.8,57.2,1753.1,99.7,1751.4,99.6,1749.2,65.4,1750.6,65.3,1748.6,75,1748.2,74.9,1744.5,75.6,1744.5]],
   [95.9,93.4,[103.5,1749.1,103.6,1751.2,140.2,1749.8,139.5,1731.6,120.6,1732.3,121.1,1746.5,131.5,1746.1,131.6,1748.9,114.8,1749.6,114.8,1750.4,111.3,1750.6,111.2,1748.8]],
   [95.9,93.4,[80.8,1743.1,80.9,1747,83.7,1746.9,83.7,1746,95.9,1745.5,95.8,1742.6]],
   [98.5,95.9,[133.2,1735.5,133,1731.8,128.6,1732,128.8,1735.7]],
   [98.5,95.9,[67.1,1738.1,67,1734.4,62.8,1734.6,63,1738.2]],
   [98.5,95.9,[120.6,1732.3,120.7,1735.9,124.3,1735.7,124.2,1732.2]],
   [98.5,95.9,[71.7,1737.6,75.3,1737.5,75.2,1734.1,71.6,1734.2]]]
}
const cream=0xe6ddc8,limestone=0xd6cdbd,ivory=0xf1eadb,gilt=0xc6a66c,pink=0xc8ac9c,
  slate=0x595854,iron=0x353435,bronze=0x705438,verdigris=0x668075,shadow=0x847d70,black=0x1e1e1c
const titles=['111','SUBWAY  ENTRANCE','E Q U I T A B L E','B U I L D I N G','120   B R O A D W A Y','100','2   W A L L   S T R E E T','71  B R O A D W A Y  71','AMERICAN  EXPRESS  COMPANY','65','30 WALL STREET','T W E N T Y   B R O A D','WALL ST','BROADWAY','THAMES ST','PINE ST','Wall Street Station','71','115  BROADWAY','T R I N I T Y   B U I L D I N G']
// Small shared sheet for the Broadway at Thames corner. The copper
// clock, teller panels and Gothic stone relief share the storefront pass.
function thamesArt(g,w,h,f,r,noise){
   const dark='#271d18',cream='#f8e8cd',gold='#ceaf69',port='#781524'
   const name=(x,y,pt,width,line,color=cream,weight='bold',font='Georgia')=>{
      g.font=weight+' '+pt+'px '+font
      g.textBaseline='middle';g.textAlign='center';g.fillStyle=color;g.fillText(line,x,y,width)
   }
   const ellipse=(x,y,a,b,col)=>{
      g.beginPath();g.ellipse(x,y,a,b,0,0,2*pi);g.fillStyle=col;g.fill()
   }
   const line=(x,y,X,Y,q,c)=>{
      g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=q;g.strokeStyle=c;g.stroke()
   }
   f(0,0,512,256,port)
   ellipse(256,128,236,104,cream);ellipse(256,128,229,96,port)
   name(256,126,74,439,'Ess-a-Bagel',cream,'italic bold')
   name(256,191,21,270,'N E W   Y O R K   C I T Y',cream)
   name(256,72,19,192,'E S T .   1 9 7 6',cream)
   for(let j=1;j<490;j+=24)f(j,0,1,254,'#fbedc811')
   f(515,0,253,256,dark)
   ellipse(640,128,126,126,gold);ellipse(640,128,119,119,dark)
   ellipse(640,128,114,114,'#f9e8bf')
   for(let j=0;j<60;j++){
      let a=pi*j/30,c=cos(a),s=sin(a),len=j%5===0?93:103
      line(640+len*s,128+len*c,640+110*s,128+110*c,j%5===0?3:1,dark)
   }
   for(let j=1;j<=12;j++)
      name(640+76*sin(pi*j/6),129-76*cos(pi*j/6),21,30,String(j),dark)
   name(640,82,12,99,'115 BROADWAY',dark)
   line(640,128,584,97,8,dark);line(640,128,687,55,5,dark)
   ellipse(640,128,9,9,dark);ellipse(640,128,4,4,gold)
   // Lancet glass for the side parlor, seen through the arcade.
   f(769,0,255,256,'#211a15')
   for(let j=0;j<6;j++)for(let i=0;i<4;i++){
      const x=804+62*i,y=22+j*42
      const c=r()
      ellipse(x,y,26,19,c>.77?'#a25a37':c<.33?'#495650':'#76603f')
      ellipse(x,y,21,15,c>.77?'#663b22':c<.33?'#374947':'#594731')
      for(let a of S)for(let b of S)line(x+a*31,y,x,y+b*21,2,'#a48252')
      ellipse(x,y,6,8,'#be955675')
   }
   f(0,257,512,342,'#3e1e1b')
   const menu=[
     ['BAGELS','Plain','Sesame','Everything','Poppy','Whole Wheat','Onion'],
     ['SPREADS','Cream Cheese','Scallion','Vegetable','Walnut Raisin','Lox','Olive'],
     ['SANDWICHES','Egg & Cheese','Tuna Salad','Whitefish','Pastrami','Turkey','Nova']
   ]
   name(256,297,42,372,'Ess-a-Bagel',cream,'italic bold')
   f(12,327,485,1,gold)
   menu.forEach((items,j)=>{
      const x=89+166*j
      items.forEach((s,i)=>name(x,351+35*i,i?18:22,143,s,i?cream:gold))
   })
   // Bakers' baskets behind the open counter. Offset the crusts and seeds.
   f(514,257,510,342,'#181412')
   for(let j=0;j<3;j++){
      const y=257+j*114
      for(let i=0;i<4;i++){
         const x=514+i*127
         f(x,y,2,114,'#dbbe94')
         f(x+2,y+22,123,74,'#ac7645')
         for(let m=0;m<15;m++){
            const X=x+21+(m%5)*21+r()*7,Y=y+21+floor(m/5)*21+r()*10
            const t=m%5===0?'#cd7927':'#e1a558'
            ellipse(X,Y+6,17,14,'#542b16');ellipse(X,Y+3,17,14,'#91531e')
            ellipse(X,Y,16,13,t);ellipse(X,Y-2,12,10,'#f6be75')
            ellipse(X+1,Y,5,4,'#8d4718')
            if(i||j)for(let q=0;q<7;q++){
               const a=r()*pi*2
               ellipse(X+cos(a)*11,Y+sin(a)*8,1.3,.9,j===1?'#472e1b':'#fff0c4')
            }
         }
         f(x+2,y+77,122,3,'#ffdeb0');f(x+2,y+80,122,9,'#623f27')
         f(x+19,y+85,86,22,'#f2e2b8')
         name(x+62,y+96,12,79,menu[0][1+(j*4+i)%6],dark)
      }
   }
   f(0,601,512,135,'#204875')
   name(256,678,102,373,'citibank','#f3f6e9','normal','Arial')
   g.strokeStyle='#de3932';g.lineWidth=7;g.beginPath();g.arc(128,682,62,pi*1.16,pi*1.84);g.stroke()
   f(514,601,510,135,'#1a1a19');f(514,603,507,5,'#f3f6f1')
   name(706,667,50,349,'Wall Street','#f3f6f1','bold','Arial')
   for(let j=0;j<2;j++){
      const x=904+76*j
      ellipse(x,666,36,36,'#0a844f');name(x,669,47,37,String(j+4),'#fefeff','bold','Arial')
   }
   // Projecting limestone panels and small stained edges at the impost.
   f(0,738,256,286,'#baae94')
   for(let j=0;j<8;j++){
      let a=pi*j/4,c=cos(a),s=sin(a)
      const x=128+72*c,y=878+81*s
      ellipse(x,y+10,42,44,'#594e40')
      ellipse(x,y,41,41,'#eee3c6')
      ellipse(x,y+5,35,36,'#8d7c68')
      for(let k of S)line(128,879,x-13*s*k,y+13*c*k,7,k<0?'#ddcea9':'#64523a')
   }
   ellipse(128,877,34,34,'#e6dbc5');ellipse(128,882,27,27,'#897d68')
   ellipse(128,877,22,22,'#d7ccb4')
   f(258,738,253,286,'#5b4c36')
   name(385,791,27,223,'T R I N I T Y');name(385,825,24,223,'B U I L D I N G')
   f(282,855,205,2,gold);name(384,903,45,152,'111')
   name(384,963,19,197,'B R O A D W A Y')
   f(513,738,511,75,port)
   name(768,774,58,436,'Ess-a-Bagel',cream,'italic bold')
   f(513,814,511,91,'#282421');name(768,862,56,432,'L A    N O X E',gold)
   f(513,907,511,117,'#302c24')
   for(let j=0;j<4;j++)name(576+j*125,965,24,102,['Bagel','Coffee','Juice','Salad'][j])
}
// Orient a shared aggregate scan to the surface of each architectural
// member. Warm rain lines run across adjacent pieces and get darker at
// the base of each pier. The coursing is separate from the moving grime.
function broadwayStone(k,m){
  const slab=k.shared.citySlabMap
  if(!slab||m.blocks.userData.broadway)return
  const Y=k.frame().elements[13]
  m.blocks.userData.broadway=true
  m.blocks.customProgramCacheKey=()=>'Broadway ashlar'
  m.blocks.onBeforeCompile=s=>{
     Object.assign(s.uniforms,{bwAggregate:{value:slab},bwBase:{value:Y}})
     s.vertexShader='varying vec3 bwPlane;uniform float bwBase;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float horiz=step(.63,abs(normal.y));
       vec2 bay=vec2(abs(normal.x)>.61?position.z:position.x,position.y-bwBase);
       bwPlane=vec3(mix(bay,position.xz,horiz),horiz>.5?16.:bay.y);
     `)
     s.fragmentShader='varying vec3 bwPlane;uniform sampler2D bwAggregate;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       vec3 block=texture2D(map,vMapUv).rgb;
       vec3 scuff=texture2D(bwAggregate,bwPlane.xy*vec2(.66,.733)).rgb;
       float stain=texture2D(bwAggregate,bwPlane.xy*vec2(.487,.063)).g;
       float dust=1.-smoothstep(.04,.47,bwPlane.z+.229*stain);
       float lip=1.-smoothstep(.24,.36,abs(bwPlane.z-.718)+.06*stain);
       float close=1.-smoothstep(9.,42.,length(vViewPosition));
       float a=clamp(.55*(scuff.g-.242)+.405*(stain-.234),-.242,.197);
       vec3 grime=vec3(1.+a*close)*(1.-.198*dust-.139*lip);
       float m=abs(fract((bwPlane.z-.445)/.746)-.5)*.746;
       float fw=max(.001,fwidth(bwPlane.z));
       grime*=1.-.335*(1.-smoothstep(.005-fw*.5,.005+fw*.5,m))*min(1.,.011/fw);
       diffuseColor.rgb*=mix(vec3(.982),block,.607)*grime;
     `)
  }
}
function materials(k,near){
 const m=k.shared.wallWest||={},T=k.T
 function tex(id,w,h,draw,opts={},scale=1){
   if(m[id])return
   k.phases(function broadwayAtlas(){
   if(m[id])return
   const r=k.rng(1871+id.length),map=k.tex(w,h,(g,w,h)=>{
     const f=(x,y,u,v,c)=>{g.fillStyle=c;g.fillRect(x,y,u,v)}
     const noise=strength=>{
       // Build a small grain overlay without a synchronous GPU readback.
       const tile=document.createElement('canvas')
       tile.width=tile.height=128
       const q=tile.getContext('2d',{willReadFrequently:true}),d=q.createImageData(128,128)
       for(let i=0;i<d.data.length;i+=4){
          const v=r()>.5?255:0
          d.data[i]=d.data[i+1]=d.data[i+2]=v
          d.data[i+3]=r()*strength*.71
       }
       q.putImageData(d,0,0)
       f(0,0,w,h,g.createPattern(tile,'repeat'))
     }
     draw(g,w,h,f,r,noise)
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/scale,1/scale)
   m[id]=new T.MeshStandardMaterial({map,roughness:.8,...opts})
   })
 }
 // Course and sash textures repeat only every eight bays. An integral dark
 // reveal and sill shadow keep the profiles legible above street detail LOD.
 for(let type=0;type<3;type++)tex('tier'+type,512,512,(g,w,h,f,r,noise)=>{
   g.scale(2/3,2/3);w=h=768
   f(0,0,w,h,'#e9e8e6')
   for(let j=0;j<48;j++)for(let i=-1;i<9;i++){
     const x=i*96+(j%2)*48,y=j*16,v=floor(234+r()*18)
     f(x,y,95.36,15.58,'rgb('+v+','+v+','+v+')')
     if(type!==2)f(x,y,96,.5,'#68686859')
   }
   for(let i=0;i<64;i++){
     const x=i%8*96,y=floor(i/8)*96,n=type===1?2:1,b=type===2?8:type===1?11:20
     for(let l=0;l<n;l++){
       const W=(96-2*b)/n,X=x+b+l*W,Y=y+(type===2?1:13),D=type===2?59:63
       const v=g.createLinearGradient(0,Y,0,Y+D),p=r()
       v.addColorStop(0,p>.84?'#88847c':'#62798a');v.addColorStop(.59,'#474c50');v.addColorStop(1,p>.61?'#65605a':'#242b2e')
       f(X-2,Y-1,W+4,D+4,'#bebbb5');f(X,Y,W,D,'#262827');f(X+4,Y+3,W-7,D-6,v)
       f(X+3,Y+4,W*.12,D-10,'#b4d5e537');f(X+W*.66,Y+4,W*.11,D-10,'#1e293349')
       if(r()>.61)f(X+3,Y+3,W-6,7+r()*43,r()>.32?'#c0b7aabe':'#aba69c8a')
       f(X,Y,W,5,'#14191b75');f(X,Y+D*.47,W,2.4,'#262621');f(X,Y+D*.47,W,1,'#757a76')
       if(type===2){f(X,Y+D,W,37,'#888b8a');f(X,Y+D,W,2,'#6b716f');f(X+W*.5,Y,1.8,D,'#3e4a4d')}
       else{f(X-3,Y+D+3,W+7,4,'#19181455');f(X-3,Y+D+1,W+6,3,'#c7c5c1');f(X-3,Y+D,W+6,1,'#fff')}
     }
   }
 },{vertexColors:true},8)
 // Eight tiles per side. Keep the single, paired and ribbon openings
 // aligned to their painted lintels, sash bars and spandrels.
 k.phases(function lightBays(){
 k.night?.atlas(m.tier0,32.67,38,10.67,.849,[0,1.63,-.46])
 k.night?.atlas(m.tier1,44.67,38,10.67,.838,[4.67,1.63,-.46])
 k.night?.atlas(m.tier2,48.67,35.33,2.67,.972,[1.21,1.63,-.36])
 })
 if(!near)return m
 if(!m.thames){
   const pictures=window.CityCafeStrip?.(k)
   tex('thames',1024,1024,thamesArt,{roughness:.54})
   k.phases(function addPhotos(){
      pictures?.print(m.thames.map,[3,0,5,4].map((i,j)=>[i,519+j*125,908,115,114]))
   })
 }
 m.bulb??=new T.MeshStandardMaterial({color:0xffddae,emissive:0xffd3aa,emissiveIntensity:1.28,roughness:.49})
 m.show??=window.FinancialShowcase?.(k)||new T.MeshStandardMaterial({color:0x547788,roughness:.3,transparent:true,opacity:.19,depthWrite:false})
 tex('blocks',512,512,(g,w,h,f,r,noise)=>{
   f(0,0,w,h,'#86827f')
   for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
     const x=i*128+65*(j%2),y=j*64,v=231+floor(r()*21)
     f(x,y,127,63,'rgb('+v+','+v+','+v+')');f(x,y+1,127,1,'#fff')
     for(let a=0;a<7;a++)f(x+r()*115,y+40,6*r(),24,'#604d3906')
   }noise(22)
 },{vertexColors:true},5.1)
 tex('glazing',1024,1024,(g,w,h,f,r,noise)=>{
   for(let i=0;i<16;i++){
     g.save();g.translate(i%4*256,floor(i/4)*256);g.beginPath();g.rect(0,0,256,256);g.clip()
     const v=g.createLinearGradient(0,0,0,256),t=floor(i/4)
     v.addColorStop(0,['#303734','#5c6b6f','#342e27','#745232'][t])
     v.addColorStop(.61,['#483a2b','#3e4341','#403325','#dd9c50'][t])
     v.addColorStop(1,['#1b1b18','#1a2227','#1e1715','#895d34'][t])
     f(0,0,256,256,v)
     for(let j=0;j<5;j++)f(r()*220,0,4+r()*50,256,'#b5e1ec14')
     for(let j=0;j<3;j++){
       g.beginPath();let x=r()*250,b=r()*140
       g.moveTo(x,b);g.lineTo(x+84,b-49);g.lineTo(x+84,256);g.lineTo(x,256);g.fillStyle='#15181954';g.fill()
       for(let a=0;a<8;a++)for(let b0=0;b0<4;b0++)f(x+b0*21,b+6+a*24-b0*12,9,13,'#c1d8f11c')
     }
     if(t===2||t===3){
       for(let a=0;a<3;a++){
         let x=37+a*91,y=45+r()*16;g.shadowColor='#fba439';g.shadowBlur=19
         f(x,y,28,4,'#ffe4af');g.shadowBlur=0
         for(let l=0;l<5;l++){const u=50+r()*60;f(x-9+l*10,226-u,5+r()*4,u,'#c49d6e3b')}
       }
       f(0,228,256,28,'#130e0982')
     }
     for(let j=0;j<4;j++)f(j*85,0,4,256,'#181a1a')
     for(let j=0;j<6;j++){f(0,j*51,256,2,'#1d1e20');f(0,j*51+2,256,1,'#998d73')}
     f(0,0,256,16,'#0f090768');g.restore()
   }noise(9)
 },{roughness:.33,metalness:.14})
 const walls=!m.labels&&window.CityRetailWalls?.(k)
 tex('labels',1024,896,(g,w,h,f)=>{
    f(0,640,1024,256,'#70462c')
    titles.forEach((s,i)=>{
      const street=i>=12&&i<16,ink=i===2||i===3||i===8||i===11
      const x=i%2*512,y=floor(i/2)*64
      f(x,y,512,64,street?'#214036':ink?'#d6cab8':i===16?'#15191c':'#2a2421')
      g.fillStyle=street||i===16?'#fff':ink?'#524638':'#ead3a5'
      g.font=(s.length<4?'bold 57px ':'bold 48px ')+(street||i===16?'Arial':'Georgia')
      g.textAlign='center';g.textBaseline='middle';g.save();g.translate(x+256,y+33);if(s.length<=3)g.scale(3,1);g.fillText(s,0,0,477);g.restore()
    })
 })
 k.phases(function lightLobbies(){
 broadwayStone(k,m)
 if(walls)walls.print(m.labels.map,[[10,0,640,503,256],[1,508,640,516,256]])
 k.night?.tint(m.labels,'sign',.43)
 k.night?.tint(m.thames,'sign',.59)
 k.night?.wash(m.glazing,'broadway-portals',`
    float foyer=1.-step(.25,vMapUv.y),displayBay=1.-step(.50,vMapUv.y);
    nxLamp=diffuseColor.rgb*(.15+displayBay*.68+foyer*.063);
 `)
 })
 return m
}
// An opaque local lobby and dark street reflections share the same
// generic display atlas as street retail. The lit fascias are specific to
// the pink granite corner. Keep the existing sealed shop thresholds.
function wallBank(k,m){
 if(m.branch)return m.branch
 const map=k.tex(512,512,(g,W,H)=>{
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const green='#08753f',white='#f2f3ea',gold='#bcab81'
   g.textBaseline='middle';g.textAlign='center'
   function label(x,y,value,pt,c,w=460,font='Arial'){
     g.font='bold '+pt+'px '+font;g.fillStyle=c;g.fillText(value,x,y,w)
   }
   fill(0,0,W,H,'#211e17')
   fill(3,3,506,114,'#2d2823')
   fill(67,14,104,89,green)
   label(120,63,'TD',69,white,93)
   label(302,63,'Bank',78,'#9aca89')
   fill(0,120,512,96,green)
   label(256,171,'ATM  ·  24 HOURS',59,white)
   fill(0,217,512,80,'#34322c')
   label(256,259,'TWO  WALL  STREET',48,gold,490,'Georgia')
   fill(4,305,249,200,green)
   label(129,348,'Hello,',52,white)
   label(129,396,'New York',49,white,228)
   fill(32,438,189,2,white)
   label(129,471,'DOWNTOWN',23,white)
   fill(263,304,241,202,'#eeede8')
   label(382,348,'Lower',41,green)
   label(382,393,'Manhattan',44,green,218)
   label(382,443,'At your service',26,'#41644e')
   fill(318,470,133,9,green)
   const glow=g.createLinearGradient(0,0,488,413)
   glow.addColorStop(0,'#ffffff02');glow.addColorStop(.39,'#fff6e41d');glow.addColorStop(1,'#00000013')
   fill(0,0,512,512,glow)
 },true)
 const mat=new k.T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xa2ab96,roughness:.44})
 k.night?.tint(mat,'sign',.819)
 m.branch=mat
 return mat
}
function build(k,b,lod=0){
 const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,far=lod>1,r=k.rng(1913)
 const m=materials(k,near),Y=(lo,hi)=>(lo+hi)*.5
 const unit=new T.BufferGeometry(),pts=new T.Float32BufferAttribute(new Float32Array(12),3),uv=new T.Float32BufferAttribute(new Float32Array(8),2)
 const colors=new T.Float32BufferAttribute(new Float32Array(12),3),color=new T.Color()
 unit.setAttribute('position',pts);unit.setAttribute('uv',uv);unit.setAttribute('color',colors);unit.setIndex([0,1,2,0,2,3])
 function quad(c,a,b,d,e,u=0,v=0,w=1,h=1,tint=0xffffff){
   pts.setXYZ(0,...a);pts.setXYZ(1,...b);pts.setXYZ(2,...d);pts.setXYZ(3,...e)
   uv.setXY(0,u,v);uv.setXY(1,u+w,v);uv.setXY(2,u+w,v+h);uv.setXY(3,u,v+h)
   if(c?.vertexColors){color.set(tint);for(let i=0;i<4;i++)colors.setXYZ(i,color.r,color.g,color.b)}
   unit.computeVertexNormals();k.add(unit,c)
 }
 function face(c,x,y,z,w,h,u=0,v=0,du=1,dv=1,tint=0xffffff){
    quad(c,[x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z],u,v,du,dv,tint)
 }

 // Applied mouldings sit against the stone and glazing. Copy only the
 // exposed faces, including end caps where a profile runs to a corner.
 const stonePalette=new Set([cream,limestone,ivory,slate,shadow,pink,0xded5c5,0xd7cfc2,0xe3dbce,
    0xaca599,0x8c8071,0x867965,0xa49483,0x958772,0xe6ddc8,0x938477,0xb6a890])
 const src=near?new T.BoxGeometry():null,rot=new T.Matrix4(),mx=new T.Matrix4()
 function profile(...faces){
   if(!src)return B
   const g=new T.BufferGeometry()
   for(let attr of ['normal','position','uv']){
      const a=src.attributes[attr],size=a.itemSize*4
      const out=new Float32Array(size*faces.length)
      faces.forEach((i,q)=>out.set(a.array.subarray(size*i,size*i+size),size*q))
      g.setAttribute(attr,new T.BufferAttribute(out,a.itemSize))
   }
   const paint=new T.BufferAttribute(new Float32Array(faces.length*12),3)
   g.setAttribute('color',paint)
   g.setIndex(Array.from({length:faces.length},(_,i)=>[0,2,1,2,3,1].map(n=>n+i*4)).flat())
   return (x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>{
     mx.makeRotationY(ry)
     if(rx)mx.multiply(rot.makeRotationX(rx))
     if(rz)mx.multiply(rot.makeRotationZ(rz))
     mx.multiply(rot.makeScale(w,h,d)).setPosition(x,y,z)
     if(stonePalette.has(c)){
        color.set(c)
        for(let j=0;j<paint.count;j++)paint.setXYZ(j,color.r,color.g,color.b)
        // Supply true dimensions in UV units for the exposed returns.
        for(let j=0;j<faces.length;j++){
           let i=faces[j]
           for(let n=0;n<4;n++)g.attributes.uv.setXY(j*4+n,n%2?(i<2?d:w):0,n<2?(i===2||i===3?d:h):0)
        }
        k.add(g,m.blocks,mx)
     }else k.add(g,c,mx,w,h,d)
   }
 }
 const stile=profile(0,1,4),rail=profile(2,3,4)
 const trimFace=profile(0,1,2,3,4),tread=profile(2,4)
 const post=profile(0,1,4,5),strip=profile(2,3,4,5)
 function stone(x,y,z,w,h,c){
    if(near)face(m.blocks,x,y,z,w,h,0,0,w,h,c)
    else face(c,x,y,z,w,h)
 }
 function panes(x,y,z,w,h,n,nfloor,c,t=0){
    if(w<=.01||h<=.01||!n||!nfloor)return
    face(m['tier'+t],x,y,z,w,h,floor(r()*8),floor(r()*8),n,nfloor,c)
 }
 function glass(x,y,z,w,h,type=0){
   if(near)face(m.glazing,x,y,z,w,h,.25*floor(r()*4)+.001,.751-type*.25,.248,.248)
   else face(0x384146,x,y,z,w,h)
 }
 const sign=(i,x,y,z,w,h)=>{if(near)face(m.labels,x,y,z,w,h,i%2*.5+.001,1-(floor(i/2)*64+63.52)/896,.498,62.94/896)}
 function beam(x,y,X,Y,z,h,d,c){trimFace((x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y),h,d,c,0,0,atan2(Y-y,X-x))}
 const seg=(x,z,X,Z,fn)=>G(Y(x,X),0,Y(z,Z),-atan2(Z-z,X-x),()=>fn(hypot(X-x,Z-z)))
 function mass(points,lo,hi,c,sides){
    const p=[]
    for(let i=0;i<points.length;i+=2)p.push(new T.Vector2(points[i],points[i+1]))
    if(T.ShapeUtils.isClockWise(p))p.reverse()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(a=>[a.x,hi,a.y]),3))
    g.setIndex(T.ShapeUtils.triangulateShape(p,[]).flatMap(([a,b,d])=>[a,d,b]))
    k.add(g,0x716e65)
    for(let j=0;j<p.length;j++){
       const a=p[j],d=p[(j+1)%p.length],w=a.distanceTo(d)
       if(w<.01)continue
       seg(d.x,d.y,a.x,a.y,()=>{
          if(sides&&w>1.62)sides(w,lo,hi,c,d,a)
          else if(lo<2)stone(0,Y(lo,hi),0,w,hi-lo,c)
          else face(c,0,Y(lo,hi),0,w,hi-lo)
       })
    }
 }
 function roof(id,c,from=1){
   for(let i=from;i<plates[id].length;i++){
     const [hi,lo,p]=plates[id][i]
     if(id===1029&&hi>102)continue // custom octagonal copper dome
     mass(p,lo,hi,c,(w,bot,top)=>{
       if(w>4&&hi-lo>=3.3)panes(0,Y(bot,top),0,w,top-bot,round(w/3.2),max(1,round((top-bot)/4)),c,id===816?2:0)
       else face(c,0,Y(lo,hi),0,w,hi-lo)
       if(near&&w>4){B(0,hi-.1,.008,w,.2,.17,limestone);if(w>7&&top-bot<3)face(slate,0,hi-1,.02,w*.65,1.08)}
     })
   }
 }
 function trim(y,w,c,d=.36,h=.32){
   if(far)return
   trimFace(0,y,.04,w,h,d*2,c)
   if(near){trimFace(0,y-h*.6,.032,w,.075,d*1.46,shadow);trimFace(0,y+h*.52,.064,w,.084,d*2.17,ivory)}
 }
 function pil(x,y,h,d,w,c){
   stile(x,y+h/2,d*.5,w,h,d,c)
   if(!near)return
   stile(x,y+h*.5,d,w*.6,h*.95,.06,limestone)
   for(let a of S)stile(x+a*w*.39,y+h*.5,d,w*.084,h*.96,.09,cream)
   for(let [q,e,b] of [[0,.34,1.32],[.33,.16,1.14],[h-.64,.26,1.14],[h-.38,.35,1.35]])trimFace(x,y+q+e/2,d*.52,w*b,e,d*b,c)
 }
 function column(x,y,z,h,d,c,order=0){
    if(!near){B(x,y+h/2,z,d,h,d,c);return}
    R(x,y+.36,z,x,y+h-.46,z,d*.47,c,10)
    for(let [q,w,t] of [[0,1.25,.25],[.26,1.08,.18],[h-.64,1,.16],[h-.41,1.24,.21],[h-.18,1.41,.16]])B(x,y+q+t*.5,z,d*w,t,d*w,c)
    for(let a of S){
       R(x+a*d*.51,y+h-.4,z+.31*d,x+a*d*.51,y+h-.4,z+.62*d,d*.16,c,8)
       if(order)for(let j=0;j<3;j++)B(x+a*d*(.18+j*.134),y+h-.55,z+.5*d,.13,.46,.1,cream,0,0,-a*.2*j)
    }
 }
 function arch(x,y,z,w,h,c,style=0,entry=0,lumin=0){
    // Elliptical basket arches with paired open archivolts and recessed glazing.
    const wide=w/2,D=min(wide*(style===1?.64:1),h*.58),sy=y+h-D,high=y>=7,N=near?(high?8:16):6
    const pt=(i,b,d)=>[x-(wide+b)*cos(pi*i/N),sy+(D+b)*sin(pi*i/N),d]
    const j=floor(r()*4)
    if(!near){face(0x333537,x,Y(y,sy),z,w,sy-y)}
    else if(entry===-2){
       face(m.glazing,x,Y(3.61,sy),z,w,sy-3.61,.25*j+.001,.751-lumin*.25+.248*(3.61-y)/h,.248,.248*(sy-3.61)/h)
    }else if(entry!==-1)face(m.glazing,x,Y(y,sy),z,w,sy-y,.25*j+.001,.751-lumin*.25,.248,.248*(sy-y)/h)
    for(let i=0;i<N;i++){
       let a=pt(i,0,z),b=pt(i+1,0,z)
       const uv=q=>.25*j+.001+.248*((q-x)/w+.5)
       const v=q=>.751-lumin*.25+.248*(q-y)/h
       pts.setXYZ(0,a[0],sy,z);pts.setXYZ(1,b[0],sy,z);pts.setXYZ(2,...b);pts.setXYZ(3,...a)
       uvSet(0,a[0],sy);uvSet(1,b[0],sy);uvSet(2,b[0],b[1]);uvSet(3,a[0],a[1])
       function uvSet(i,X,Y){unit.attributes.uv.setXY(i,uv(X),v(Y))}
       unit.computeVertexNormals();k.add(unit,near?m.glazing:iron)
       if(!near)continue
       for(let [q,t,d,col] of high?[[0,.18,.29,c]]:[[0,.073,.22,bronze],[.077,.18,.29,c],[.26,.09,.36,cream]]){
         const a=pt(i,q,z+d),b=pt(i+1,q,z+d)
         quad(col,a,b,pt(i+1,q+t,z+d),pt(i,q+t,z+d))
         quad(i%2?shadow:0x968c7b,pt(i,q,z),pt(i+1,q,z),b,a)
         if(!high&&t===.18&&style!==1)quad(c,pt(i+1,q+t,z+d),pt(i,q+t,z+d),pt(i,q+t,z),pt(i+1,q+t,z))
       }
       if(!high&&i%2===0&&i>0){
          let p=pt(i,0,z+.1);beam(x,sy,p[0],p[1],z+.102,.052,.028,bronze)
       }
    }
    if(!near)return
    for(let a of S){
       stile(x+a*(wide+.15),Y(y,sy),z+.15,.31,sy-y,.3,c)
       if(!high)stile(x+a*(wide+.28),Y(y,sy),z+.305,.09,sy-y,.093,cream)
       if(!high)trimFace(x+a*(wide+.14),sy,z+.21,.59,.24,.45,c)
       if(!high&&entry>=0)stile(x+a*wide*.34,Y(y,sy),z+.1,.08,sy-y,.088,iron)
    }
    rail(x,sy,z+.11,w,.12,.135,bronze);rail(x,y+h+.16,z+.28,.38,.55,.27,c)
    if(entry>0)door(x,y,z+.12,w*.92,min(sy-y-.1,3.55),entry)
 }
 function door(x,y,z,w,h,n=1){
   if(!near)return
   if(z>-1.5&&w>1.47)k.night?.light(x,y+h*.77,z+1.071,0xffd9a3,.748,'wash')
   const span=w/n
   glass(x,y+h*.5,z,w,h,3)
   for(let a=0;a<=2*n;a++){
      let X=x-w/2+a*span/2
      stile(X,y+h/2,z+.026,a%2?.061:.109,h,.12,bronze)
      if(a%2)for(let s of S)B(X+s*.123,y+1.06,z+.129,.042,.59,.047,gilt)
   }
   for(let a of [.14,h-.1])rail(x,y+a,z+.065,w,.18,.111,bronze)
 }
 function flag(x,y,z,isUS=true){
   if(!near)return
   R(x,y,z,x,y+2.6,z+3.2,.047,slate,7);R(x,y+2.6,z+3.2,x,y+2.69,z+3.3,.09,gilt,8)
   function F(i,j){return [x+2.17*i+.19*sin(i*7-j*1.87),y+2.55-1.59*j-.52*i+.08*sin(i*6),z+3.17-.32*j-.92*i+.18*sin(i*8+j)]}
   for(let i=0;i<6;i++)for(let j=0;j<13;j++){
      let c=isUS?(i<3&&j<7?0x293c66:j%2?ivory:0xad302c):0x283657
      const pts=[F(i/6,j/13),F((i+1)/6,j/13),F((i+1)/6,(j+1)/13),F(i/6,(j+1)/13)]
      quad(c,...pts);quad(c,...pts.reverse())
   }
 }

 const sheets=[
    [2,2,508,252],[517,1,249,254],[772,3,248,248],[3,261,505,335],
    [517,261,503,335],[3,605,506,128],[516,602,503,130],[4,743,248,275],
    [261,742,246,278],[517,741,501,70],[517,817,501,85],
    ...[0,1,2,3].map(j=>[521+j*125,910,111,110])
 ]
 function panel(i,x,y,z,w,h){
   const [a,b,s,t]=sheets[i]
   face(m.thames,x,y,z,w,h,a/1024,1-(b+t)/1024,s/1024,t/1024)
 }
 function display(x,y,z,w,h,room,lo=0){
   if(!window.CityShopDepth?.bay?.(k,x,y,z,w,h,room,lo))
      glass(x,y,z,w,h,room.office?1:2)
 }
 function staff(x,z,a){
   const f=k.frame().elements,list=k.parent?.userData
   if(!list)return
   ;(list.bistro??=[]).push([f[12]+x*f[0]+z*f[8],f[14]+x*f[2]+z*f[10],a+atan2(f[8],f[10]),
       f[13]+.041,0,false,.057,false,'register'])
 }
 // Recesses go into the wall proper. Keep the original public entrance
 // open up to the existing brass doors. Other doors remain closed.
 function openings(w,lo,hi,c,holes){
   let edge=-w/2
   for(let [a,b,h] of holes){
      if(a-edge>.005)stone(Y(edge,a),Y(lo,hi),0,a-edge,hi-lo,c)
      stone(Y(a,b),Y(h,hi),0,b-a,hi-h,c)
      edge=b
   }
   if(w/2-edge>.005)stone(Y(edge,w/2),Y(lo,hi),0,w/2-edge,hi-lo,c)
 }
 const burgundy=0x691324,tin=0x8e8479,valance=0x81172b,darkOak=0x59341f,copper=0x985e35
 function marquis(x,w,depth,shop){
   const slope=.646,Y=3.155
   B(x,Y+slope/2,.104+depth/2,w,.072,hypot(depth,slope),shop?burgundy:iron,0,atan2(slope,depth))
   trimFace(x,Y-.13,.104+depth,w,.316,.079,shop?valance:iron)
   if(shop)panel(9,x,Y-.119,.15+depth,w*.747,.284)
   for(let a of S){
      const X=x+a*.466*w
      R(X,Y-.1,.1,X,Y-.1,depth+.113,.029,iron,5)
      R(X,Y-.08,.113,X,Y+.364,depth*.553,.026,iron,5)
      stile(X,Y+.216,.13,.117,.757,.096,iron)
      if(shop){
         const x0=x+a*.5*w
         quad(burgundy,[x0,Y,.1],[x0,Y,.107+depth],[x0,Y+.656,.103],[x0,Y+.656,.1])
         quad(burgundy,[x0,Y,.107+depth],[x0,Y,.1],[x0,Y+.646,.1],[x0,Y+.646,.103])
      }
   }
 }
 function storefront(w,x,open){
   const depth=.14
   const panelWidth=w*.24
   face(m.show,x,1.806,.012,w,3.594)
   for(let a of S){
      stile(x+a*(w/2-.037),1.808,.078,.11,3.621,depth,iron)
      if(open){
        stile(x+a*panelWidth,1.814,.07,.106,3.627,.153,iron)
        stile(x+a*.087,1.287,.109,.061,2.58,.117,iron)
        B(x+a*.191,1.245,.246,.037,.544,.062,gilt)
        for(let y of [.984,1.502])B(x+a*.191,y,.18,.039,.043,.136,iron)
        rail(x+a*w*.374,.239,.046,w*.242,.468,.171,slate)
      }
   }
   rail(x,3.583,.078,w,.094,.146,iron)
   rail(x,2.616,.078,w,.096,.135,iron)
   rail(x,.093,.083,w,.149,.148,iron)
   if(!open)return stile(x,1.817,.071,.112,3.61,.148,iron)
   rail(x,1.086,.081,w*.468,.058,.112,iron)
   for(let a of S){
      const X=x+a*w*.365
      trimFace(X,1.247,.059,.774,.999,.061,burgundy)
      panel(a<0?11:12,X,1.374,.097,.725,.703)
      panel(9,X,.891,.096,.717,.113)
      for(let u of S)stile(X+.293*u,2.154,.067,.012,.866,.018,bronze)
   }
 }
 function bagelRoom(){
   // Continuous glass around the corner. One view through the bagel
   // counter from Broadway, the other along the line from Thames Street.
   B(0,3.614,-5.134,6.027,.079,10.249,0xd9c8b6)
   B(0,.004,-5.159,6.02,.069,10.299,0x7c6856)
   for(let j=0;j<10;j++)for(let i=0;i<6;i++){
      let X=i-2.49,Z=-j-.501
      P(X,.042,Z,.991,.987,((i+j)%2===0?0x9e8b74:0x998771),0,-H)
   }
   B(2.844,1.818,-5.072,.164,3.646,10.222,0xe3ccc2)
   B(-.131,1.815,-10.036,5.994,3.653,.192,0x573621)
   if(k.shared?.retailWalls)face(m.labels,-.094,1.927,-9.905,4.96,2.703,510/1024,2/896,512/1024,252/896)
   else panel(4,-.094,1.927,-9.905,4.96,2.703)
   for(let y of [.6,1.48,2.37,3.29]){
      rail(-.081,y,-9.812,5.347,.094,.427,darkOak)
      rail(-.081,y+.055,-9.651,5.343,.026,.084,m.bulb)
   }
   G(2.723,0,-5.136,-H,()=>{
      B(0,1.05,-.192,9.42,2.12,.141,0x6f4333)
      B(0,1.024,.305,9.061,.09,.696,cream)
      for(let j=0;j<3;j++){
         let x=(j-1)*2.858
         B(x,2.735,.028,2.787,1.346,.115,black)
         panel(j===1?0:3,x,2.717,.091,2.691,1.232)
      }
      for(let j=0;j<9;j++){
         let x=(j-4)*.98
         B(x,1.497,.21,.834,.877,.37,bronze)
         panel(j%3===2?4:11+j%4,x,1.506,.405,.776,.789)
      }
   })
   G(.257,0,-5.57,-H,()=>{
      // Curved profiles and polished trim on the refrigerated counter.
      B(0,.473,.042,6.329,.957,.917,0x68503f)
      B(0,.484,.508,6.329,.781,.085,burgundy)
      for(let j=0;j<14;j++)stile(j*.448-2.908,.491,.564,.031,.731,.054,copper)
      for(let y of [.117,.841,.943])rail(0,y,.576,6.371,.032,.074,gilt)
      B(0,.962,.049,6.475,.066,1.074,ivory)
      B(0,1.497,-.007,6.468,.064,.79,iron)
      rail(0,1.446,.349,6.449,.025,.046,m.bulb)
      face(m.show,0,1.22,.496,6.399,.498)
      for(let j=0;j<4;j++)stile(j*2.106-3.158,1.238,.468,.056,.511,.05,bronze)
      for(let j=0;j<18;j++){
         let x=(j-8.5)*.344
         B(x,1.064,.124,.336,.096,.596,0xaba69c)
         B(x,1.118,.143,.295,.017,.523,[0xe8d7a2,0x955844,0x688138,0xd9ab99,0xede8e3][j%5])
         B(x,1.162,.389,.218,.09,.012,ivory,0,-.4)
      }
      const ring=new T.TorusGeometry(.088,.053,4,7).rotateX(H)
      for(let j=0;j<5;j++){
         let x=-2.61+j*.941
         B(x,1.552,.012,.562,.051,.417,ivory)
         for(let i=0;i<3;i++){
            k.add(ring,[0xcd762f,0xe6a155,0xc78541][i],mx.makeTranslation(x,1.626+.095*i,.013))
         }
      }
      B(2.364,1.774,.019,.57,.318,.063,black,0,-.24)
      B(2.364,1.627,.019,.161,.19,.162,iron)
   })
   for(let j=0;j<4;j++){
      const z=-1.711-j*2.177
      for(let x of [-1.227,1.104]){
         post(x,3.239,z,.022,.671,.022,black)
         R(x,2.866,z,x,3.005,z,.187,burgundy,8)
         R(x,2.824,z,x,2.879,z,.131,m.bulb,8)
      }
      k.night?.light(-.545,2.819,z,0xffdbb1,.558,'pendant')
   }
   staff(1.155,-2.943,-1.533)
   staff(1.262,-6.861,-1.76)
   staff(-.876,-2.981,1.21)
   staff(-1.351,-4.079,1.679)
   staff(-.956,-6.817,1.544)
 }
 function streetClock(x){
   // Twin copper dials above the arched shopfront, facing up and down
   // Broadway. The housing is a horizontal spindle, not a painted board.
   G(x,5.794,1.996,H,()=>{
      const copper=0x967444
      R(0,0,-.224,0,0,.224,.847,copper,22)
      for(let a of S)G(0,0,0,a===1?0:pi,()=>{
         R(0,0,.183,0,0,.248,.819,bronze,22)
         R(0,0,.243,0,0,.269,.798,gilt,22)
         const g=new T.CircleGeometry(.748,24),u=g.attributes.uv
         for(let j=0;j<u.count;j++)u.setXY(j,(u.getX(j)*248+516)/1024,(u.getY(j)*248+772)/1024)
         g.translate(0,0,.289)
         k.add(g,m.thames)
      })
      B(0,.857,0,.538,.127,.547,bronze)
      R(0,.884,0,0,1.084,0,.139,copper,6)
      B(0,1.135,0,.175,.175,.175,gilt,0,0,pi/4)
      R(0,-.955,0,0,-.792,0,.099,copper,6)
      for(let a of S){
         B(1.31,a*.429,0,1.223,.083,.124,bronze)
         B(1.282,a*.534,0,1.147,.044,.089,gilt)
         beam(1.797,a*.862,1.018,a*.482,0,.096,.14,copper)
         R(1.134,a*.202,-.106,1.134,a*.202,.106,.149,copper,7)
      }
   })
   trimFace(x,5.794,.211,.193,2.262,.193,bronze)
   for(let a of S)trimFace(x,5.794+a*.947,.174,.372,.322,.171,tin)
   k.night?.light(x,5.264,1.799,0xffdeae,.35,'sign')
 }
 function tracery(x,depth=.774){
   // Carved transom caps and paired crockets on the marble piers.
   trimFace(x,6.941,depth-.131,.636,.761,.186,limestone)
   panel(7,x,6.946,depth-.021,.572,.661)
   for(let a of S){
      rail(x,6.94+a*.383,depth-.14,.781,.096,.264,cream)
      beam(x+a*.353,7.391,x,7.853,depth-.055,.089,.147,cream)
      trimFace(x+a*.221,6.279,depth-.083,.122,.436,.111,cream)
   }
   B(x,7.571,depth-.038,.188,.193,.117,0xb6a890,0,0,pi/4)
 }
 function well(x,d){
   // Brass cladding and a deep stair shadow fill the narrow subway
   // entrance. Preserve the collision-line and stainless handrail above.
   B(x,-.136,-2.281,3.694,.258,4.824,black)
   B(x,1.101,-4.542,3.574,2.361,.172,0x211c17)
   B(x,2.14,-2.219,3.628,.173,4.811,bronze)
   for(let a of S){
      B(x+a*1.719,.909,-2.204,.197,2.416,4.595,0x413f38)
      B(x+a*1.615,1.299,-2.151,.054,.119,4.544,cream)
      R(x+a*1.461,.884,.161,x+a*1.461,-.563,-3.034,.048,brassRail,7)
      for(let i=0;i<8;i++)stile(x+.199*a*(i+.5),.852,.049,.029,1.711,.044,iron)
      for(let y of [.177,1.496,1.585])rail(x+a*.814,y,.083,1.606,.063,.056,bronze)
      stile(x+.046*a,.816,.061,.057,1.621,.097,bronze)
      B(x+a*.142,.926,.125,.117,.283,.077,gilt)
      for(let j=0;j<2;j++)B(x+a*1.519,1.779,-1.194-2.111*j,.129,.099,.674,m.bulb)
   }
   k.night?.light(x,1.694,-1.26,0xffebb8,.387,'wash')
   // The arcade cavity above the station inherits daylight from the
   // colonnade. Its transom has a different pane cadence to the office.
   display(x,4.81,.242,d*.741,4.373,{x,w:d,h:4.445,office:true,seed:358})
   for(let a of S)stile(x+a*d*.127,4.773,.281,.084,4.314,.081,bronze)
   for(let y of [3.167,5.733])rail(x,y,.29,d*.752,.099,.124,bronze)
   for(let a of S){
      const X=x+a*d*.29
      trimFace(X,1.161,.151,.155,2.012,.089,bronze)
      stile(X,1.22,.214,.066,1.915,.049,gilt)
      R(X,.589,.214,X,.921,1.381,.038,brassRail,6)
      B(X,1.922,.172,.158,.221,.127,m.bulb)
   }
   B(x,1.917,.197,d*.594,.479,.181,black)
   panel(6,x,1.915,.303,d*.452,.409)
   k.night?.light(x,2.021,1.023,0xffe8cd,.528,'sign')
 }
 const brassRail=0xb79955
 function entranceSteps(){
   // Seven founded treads with anti-skid strips leading through the
   // bronze screen to the small door of the side parlor.
   for(let j=0;j<7;j++){
      const z=2.119-.295*j,y=.155*(j+1)
      for(let q=0;q<2;q++)rail(0,y+.003,z-.034-.038*q,5.251,.006,.014,0x6f6456)
      rail((j%2===0?-1:1)*.77,y+.002,z-.129,.009,.006,.262,0x837b6c)
   }
   for(let a of S){
      B(a*2.197,1.047,1.878,.165,.069,.188,gilt)
      B(a*2.197,1.904,.278,.165,.079,.188,gilt)
      for(let j=0;j<=3;j++){
         const z=1.982-.651*j,top=1.077+.312*j
         R(a*2.19,.145+j*.303,z,a*2.19,top,z,.022,brassRail,6)
      }
      G(-a*2.293,0,-2.436,a*H,()=>{
         B(0,2.371,.079,.989,2.55,.116,0x533224)
         for(let i of S){
            trimFace(i*.526,2.367,.132,.076,2.664,.112,brassRail)
            panel(2,i*.203,2.963,.147,.388,.881)
            trimFace(i*.203,1.802,.167,.373,1.112,.065,darkOak)
         }
         if(a>0)panel(10,0,2.421,.155,.824,.178)
         B(.329,2.183,.228,.044,.316,.096,gilt)
      })
      G(a*2.28,0,-1.38,-a*H,()=>panel(8,0,2.692,.096,.477,.563))
      for(let i=0;i<3;i++){
         const X=a*(.5+.551*i)
         B(X,6.534,.171,.654,.049,.073,bronze)
         for(let t of S)beam(X+t*.279,6.533,X,6.163,.181,.051,.086,brassRail)
         B(X,6.067,.188,.087,.087,.106,gilt,0,0,pi/4)
      }
      // Carved leaves around the lintel and paired brass door lanterns.
      for(let j=0;j<6;j++){
         const X=a*(.33+.331*j)
         B(X,8.864-.114*j,.217,.211,.217,.173,cream,0,0,pi/4)
      }
   }
   R(0,5.117,-1.098,0,6.995,-1.098,.035,bronze,7)
   R(0,4.691,-1.098,0,5.292,-1.098,.221,m.bulb,8)
   for(let y of [4.689,5.302])R(0,y-.027,-1.098,0,y+.027,-1.098,.275,bronze,8)
   for(let j=0;j<6;j++){
      const x=.209*cos(j*pi/3),z=-1.098+.208*sin(j*pi/3)
      B(x,4.993,z,.025,.655,.025,bronze)
   }
   B(0,4.585,-1.098,.114,.126,.114,gilt,0,0,pi/4)
   k.night?.light(0,4.892,-1.048,0xffdb9f,.526,'pendant')
 }
 function lane(w,n,tr,c){
   const d=w/n,base=21
   panes(0,15.104,.03,w,base-9.208,n,3,c,1)
   trim(9.131,w,c,.377,.246)
   rail(0,4.871,.162,w,.071,.212,0xbeb29f)
   for(let j=0;j<n;j++){
      const u=d*(j+.5)-w/2,idx=tr?j:n-1-j,W=d*.743,shop=!tr&&idx<2
      const door=idx===3||idx===n-2
      if(idx<5||idx===n-1){
         arch(u,0,.046,W,8.612,c,1,shop?-2:-1,1)
         if(!shop){
            display(u,6.198,.094,W,2.419,{x:u,w:W,h:2.448,office:true,seed:793+j})
            display(u,2.738,.094,W,4.018,{x:u,w:W,h:4.857,salon:tr?19:10,seed:761+j},.716)
         }
         for(let a of S)stile(u+a*W*.244,6.137,.183,.082,2.616,.098,iron)
      }else{
         glass(u,3.79,.074,W,6.987,1)
         stile(u,5.987,.177,.079,2.488,.138,iron)
         trimFace(u,7.719,.178,W+.321,.559,.217,limestone)
         for(let a of S)stile(u+a*W*.528,3.831,.123,.147,7.473,.207,limestone)
      }
      rail(u,4.681,.139,W,.197,.237,iron)
      rail(u,4.543,.189,W,.065,.231,tin)
      if(shop){
         storefront(W,u,false)
         marquis(u,W+.264,1.007,true)
         B(u,.423,.142,W,.849,.321,slate)
         rail(u,.832,.312,W,.093,.184,limestone)
         for(let q of S)panel(idx===0?(q<0?11:12):(q<0?14:13),u+q*W*.253,1.5,.117,.565,.555)
      }else if(door){
         B(u,2.33,.266,W,4.333,.161,iron)
         for(let q=0;q<13;q++)face(tin,u,.362+q*.29,.353,W-.388,.069)
         rail(u,3.891,.361,W,.387,.267,slate)
      }else{
         trimFace(u,.552,.191,W+.313,1.126,.414,0xa49483)
         for(let [y,z,t] of [[1.115,.28,.117],[1.183,.327,.065],[3.071,.226,.096]])
            rail(u,y,z,W+.22,t,.239,y>3?iron:limestone)
         stile(u,2.959,.151,.124,3.681,.188,iron)
         stile(u-.114,2.947,.214,.047,3.664,.143,bronze)
      }
      const X=u-d/2
      trimFace(X,.684,.266,.863,1.409,.612,shadow)
      trimFace(X,1.386,.243,.928,.136,.721,c)
      stile(X,5.132,.277,.648,7.351,.349,c)
      if(idx<5){
         for(let a of S)stile(X+.291*a,4.237,.421,.133,5.597,.145,limestone)
         tracery(X,.598)
      }
   }
 }
 function gothic(id){
   const tr=id===1029,c=tr?0xded5c5:0xd7cfc2,top=plates[id][0][0],base=21,cap=74.8
   mass(plates[id][0][2],-.23,top,c,(w,lo,hi,c,d,a)=>{
     if(near&&min(a.x,d.x)>139&&w>17){
        if(tr)return openings(w,lo,hi,c,[[-w/3-1.714,-w/3+1.714,2.145],[-2.36,2.36,8.61-w*.8*.64/6]])
        else return openings(w,lo,hi,c,[[-w*1.37/3,-w*.63/3,3.611]])
     }
     if(near&&!tr&&min(a.y,d.y)>1748&&w>80){
        const step=w/17,holes=[]
        for(let i of [15,16]){
           const center=(i-8)*step
           holes.push([center-.3715*step,center+.3715*step,3.611])
        }
        return openings(w,lo,hi,c,holes)
     }
     stone(0,Y(lo,hi),0,w,hi-lo,c)
   })
   roof(id,c)
   function elevation(x,z,X,Z,n,side){
      k.phases(function gothicElevation(){
      seg(x,z,X,Z,w=>{
        const d=w/n,main=side===1,plain=side===3
        panes(0,(base+cap)/2,.023,w,cap-base,n,13,c,1)
        panes(0,(cap+top)/2,.021,w,top-cap,n,4,c,1)
        if(far||plain){
           if(near&&plain&&w>18)lane(w,n,tr,c)
           else panes(0,base/2,.03,w,base,n,4,c,1)
           return
        }
        for(let y of [base,cap,top-.31])trim(y,w,c,.48,.49)
        if(near)for(let y of [9.14,34.1,58.0])trim(y,w,c,.25,.18)
        for(let i=0;i<n;i++){
           const u=(i+.5)*d-w/2,end=i===0||i===n-1
           if(near&&i%2===0){
              trimFace(u,34.69,.19,d*.86,.83,.22,shadow)
              for(let j=-2;j<=2;j++)stile(u+d*.154*j,34.72,.33,.14,.84,.14,cream)
              for(let a of S)beam(u,60,u+a*d*.42,58.1,.13,.21,.32,c)
           }
           if(near){
              stile(u,cap-.62,.23,.38,1.07,.75,shadow)
              arch(u,cap+.66,.072,d*.72,9.05,c,1)
              if(end)B(u,top+.49,.03,d-.31,1.15,.74,c)
           }
           const entry=main&&i===floor(n/2),gabled=main?entry:end
           const floorY=entry&&tr?1.085:0,subway=main&&tr&&i===0
           const bakery=near&&main&&!tr&&i===0
           arch(u,subway?2.63:floorY,.058,d*(entry?.8:.74),8.61-(subway?2.63:floorY),c,1,bakery?-2:entry?(tr?-1:2):0,entry?2:0)
           if(!near){panes(u,14.97,.03,d,11.63,1,3,c,1);continue}
           if(bakery){
              storefront(d*.74,u,true)
              marquis(u,d*.791,1.739,true)
              trimFace(u,4.353,.186,3.451,1.241,.173,burgundy)
              panel(0,u,4.353,.283,3.446,1.222)
              for(let a of S)stile(u+a*.842,6.009,.122,.081,2.071,.058,bronze)
              streetClock(u+d*.46)
           }else if(main&&!entry&&!subway){
              const W=d*.736
              display(u,2.093,.218,W,3.533,{x:u,w:W,h:3.838,seed:329,salon:tr?19:30},.316)
              display(u,5.272,.222,W,2.566,{x:u,w:W,h:2.565,seed:597,office:true})
              marquis(u,W+.229,1.491,false)
              rail(u,.242,.221,W,.485,.357,shadow)
              for(let a of S)stile(u+a*W*.221,3.669,.288,.111,6.428,.135,iron)
              rail(u,3.913,.299,W,.191,.137,iron)
              if(tr){
                 for(let i=-1;i<=1;i++)panel(2,u+i*W*.319,4.943,.266,W*.298,1.811)
                 rail(u,2.139,.287,W,.131,.119,iron)
              }
           }else if(tr&&side===2&&w>50&&i>n-5){
              const W=d*.714
              display(u,2.273,.197,W,2.948,{x:u,w:W,h:3.741,seed:727,salon:19},.79)
              B(u,.471,.191,W,.941,.321,0x958772)
              for(let j=-1;j<=1;j++)panel(2,u+j*W*.326,4.288,.214,W*.313,1.149)
              for(let a of S)stile(u+a*W*.162,2.883,.287,.078,3.807,.118,bronze)
              for(let y of [.963,3.691,4.895])rail(u,y,.274,W,.191,.136,iron)
           }
           if(subway){
             well(u,d)
             B(u,2.29,.28,d*.79,.49,.41,gilt);sign(1,u,2.29,.5,d*.61,.35)
             for(let a of S){
                let X=u+a*d*.342
                B(X,.78,.72,.23,1.56,1.45,shadow)
                B(X,1.61,.72,.26,.11,1.45,limestone)
                R(X-a*.15,.58,.23,X-a*.15,.91,1.62,.042,bronze,7)
                sign(0,X,2.29,.501,.59,.31)
                B(X,1.91,.34,.36,.32,.39,bronze)
                B(X,1.93,.54,.22,.24,.09,gilt)
                for(let j of S){
                   B(X+j*.051,1.96,.59,.061,.032,.022,iron,0,0,-.23*j)
                   B(X+j*.034,1.87,.59,.081,.031,.022,iron,0,0,a*j*.36)
                }
             }
           }
           if(entry){
             if(tr)for(let j=0;j<7;j++)tread(u,.0775*(j+1),1.06-j*.148,d*.912,.155*(j+1),2.12-.295*j,0xaca599)
             for(let a of S){
               if(tr){B(u+a*d*.49,.61,1.07,.41,1.22,2.17,shadow);B(u+a*d*.49,1.24,1.07,.43,.13,2.19,c)}
               beam(u+a*d*.49,9.39,u,10.61,.29,.33,.61,cream)
               B(u+a*.38,9.47,.47,.68,.89,.41,limestone,0,0,pi/4)
               const X=a*d*.48
               for(let s of S)beam(X,7.03,X+s*.37,6.67,.772,.093,.179,c)
               trimFace(X,5.46,.757,.56,2.4,.149,shadow)
               for(let j=-1;j<=1;j++)stile(X+j*.23,5.46,.89,.084,2.38,.16,cream)
               for(let j=0;j<4;j++){
                  let t=pi*j/2+.16
                  R(X+.19*cos(t),7.14+.19*sin(t),.75,X+.19*cos(t),7.14+.19*sin(t),.98,.17,c,8)
               }
               B(X,7.15,.987,.17,.17,.14,cream,0,0,pi/4)
             }
             if(tr){
               entranceSteps()
               const sy=8.61-d*.4*.64
               B(0,1,-1.937,4.86,.17,3.868,shadow)
               // Shallow vault and transverse ribs in the recessed entrance.
               for(let i=0;i<14;i++){
                  const X=a=>-2.32*cos(a*pi/14),Y=a=>sy-.89+.89*sin(a*pi/14)
                  const x=X(i),y=Y(i),q=X(i+1),p=Y(i+1)
                  const len=hypot(q-x,p-y),angle=atan2(p-y,q-x)
                  B((x+q)*.5,(y+p)*.5,-1.92,len+.02,.076,3.86,0xc5aa7c,0,0,angle)
                  for(let j=0;j<4;j++)beam(x,y-.06,q,p-.06,-.053-j*1.23,.127,.166,0xb09369)
                  if(i>0)B(x,y-.043,-1.92,.057,.069,3.86,0xad8d67)
                  quad(0x9b7c53,[x,y,.01],[q,p,.01],[q,sy+.02,.01],[x,sy+.02,.01])
               }
               for(let j=0;j<5;j++){
                  let z=-.52-j*.64
                  B(0,1.087,z,4.59,.009,.017,slate)
                  for(let a of S)B(a*(j%2?.56:1.22),1.087,z+.31,.018,.009,.62,slate)
               }
               for(let j=0;j<7;j++)B(0,.155*(j+1)-.016,2.121-j*.295,5.31,.032,.023,0xc1b9aa)
               B(0,4.22,-3.93,4.86,6.44,.2,bronze)
               glass(0,4.15,-3.81,4.59,6.08,3)
               door(0,1.085,-3.71,3.48,3.37,2)
               for(let a of S){
                 B(a*2.395,4.04,-1.934,.16,6.25,3.902,c)
                 B(a*2.27,1.42,-1.94,.17,.78,3.88,shadow)
                 B(a*2.27,2.66,-1.57,.14,.55,.78,bronze)
                 R(a*2.19,1.06,2.02,a*2.19,2.02,.02,.041,gilt)
                 R(a*2.19,.13,2.02,a*2.19,1.06,2.02,.041,gilt)
                 R(a*2.19,2.02,.02,a*2.19,2.02,-1.25,.041,gilt)
                 R(a*2.19,1.08,.02,a*2.19,2.02,.02,.041,gilt)
                 for(let j=0;j<3;j++){
                    let z=-.58-j*1.24
                    B(a*2.255,4.1,z,.15,4.64,.18,limestone)
                    R(a*2.11,5,z,a*2.11,5.52,z,.14,0xf9cc79)
                  k.night?.light(a*2.011,5.263,z,0xffd798,.447,'lantern')
                    for(let u of [5,5.52])B(a*2.11,u,z,.39,.06,.35,bronze)
                 }
                 for(let j=0;j<3;j++)beam(a*(2.82+j*.18),7.85,a*2.89,8.63,.64,.16,.2,c)
               }
               for(let j=-7;j<=7;j++){
                 let x=j*.294,h=.64*Math.sqrt(5.84-x*x)
                 stile(x,sy+h/2,.171,.05,h,.064,gilt)
               }
               B(0,sy,.26,4.4,.33,.31,bronze)
               sign(19,0,sy,.426,4.29,.27)
             }else{
               B(u,4.16,.28,d*.68,.5,.32,bronze)
               sign(18,u,4.16,.45,d*.63,.42)
             }
           }
           if(gabled){
             panes(u,11.85,.16,d*.82,2.7,3,1,c)
             for(let j=-1;j<=1;j++){
               const X=u+d*j*.25
               arch(X,13.53,.16,d*.184,6.09,c,0)
               for(let a of S)beam(X+a*d*.104,18.96,X,20.04,.48,.106,.14,c)
             }
             for(let a of S)beam(u+a*d*.49,20.32,u,23.51,.37,.24,.29,c)
           }else panes(u,14.89,.12,d*.92,10.91,1,3,c,1)
        }
        if(!near)return
        for(let j=0;j<=n;j++){
           const u=(j-n*.5)*d
           pil(u,.01,9.04,.62,.59,c)
           if(main){
              if(j===0||j===n)tracery(u)
              trimFace(u,.476,.339,.869,.976,.76,shadow)
              B(u,.969,.347,.931,.124,.831,limestone)
              B(u,1.056,.347,.88,.078,.76,c)
              if(tr&&(j===1||j===2))panel(8,u,2.177,.721,.429,.511)
           }
           stile(u,15.13,.26,.42,12,.6,limestone)
           for(let a of S)stile(u+a*.22,13.86,.56,.122,10.12,.23,cream)
           const g=new T.ConeGeometry(.38,2.86,4);g.translate(u,21.93,.28);k.add(g,c)
           stile(u,82.57,.2,.46,15.52,.44,cream)
        }
        if(main&&!tr)G(-d,0,0,0,()=>k.phases(bagelRoom))
      })
      })
   }
   if(tr){
      elevation(140.8,1779.8,140.1,1761.7,3,1)
      elevation(73.6,1782.4,140.8,1779.8,14,2)
      elevation(61.6,1784.3,73.7,1783.8,2,2)
      elevation(59.3,1762.5,61.6,1784.3,4,0)
      elevation(138,1759.4,59.3,1762.5,16,3)
      elevation(140.1,1761.7,138,1759.4,1,3)
      // Elevated copper lantern, octagonal drum and pineapple finial.
      k.phases(function lantern(){
      const x=135.52,z=1764.12
      for(let [a,q,r1,r2] of [[101.5,101.8,4.47,4.51],[101.8,103.45,4.49,3.33],[103.45,107.4,3.32,3.27],[107.4,108,3.34,3.82],[108,109.7,3.78,3.41],[109.7,111.65,3.42,2.45],[111.65,112.4,2.45,1.2],[112.4,114.1,1.18,.94],[114.1,115.42,1.04,.14]]){
          const g=new T.CylinderGeometry(r2,r1,q-a,8);g.translate(x,Y(a,q),z);k.add(g,a<101?c:verdigris)
      }
      R(x,115,z,x,117,z,.085,gilt,6)
      if(!far)for(let j=0;j<8;j++)G(x,0,z,pi*(j+.5)/4,()=>{
          glass(0,105.35,3.087,1.73,3.1)
          for(let a of S)B(a*1.04,105.34,3.14,.26,3.95,.29,0x8ca894)
          B(0,101.13,4.22,3.54,.22,.34,ivory)
      })
      })
   }else{
      elevation(140.2,1749.8,139.5,1731.6,3,1)
      elevation(57.2,1753.1,140.2,1749.8,17,3)
      elevation(139.5,1731.6,56.5,1734.8,17,2)
      elevation(56.5,1734.8,57.2,1753.1,3,0)
   }
 }
 function bridge(){
    G(113.61,0,1755.61,.05,()=>{
      B(0,94.67,0,1.68,.39,10.65,iron)
      for(let a of S){
        if(!near)B(a*.7,95.43,0,.09,1.6,10.5,iron)
        if(!near)continue
        B(a*.72,96.25,0,.16,.12,10.5,bronze)
        for(let j=0;j<9;j++){
          const z=(j-4)*1.09
          for(let s of S)B(a*.772,95.49,z,.059,.081,1.49,bronze,0,s*.78)
          B(a*.77,95.49,z+.54,.121,1.54,.09,slate)
          for(let n=0;n<4;n++)B(a*.82,95.49+.25*sin(n*H),z+.25*cos(n*H),.076,.39,.39,iron,0,.785)
        }
      }
    })
 }


  function equitableRoom(d){
   const W=d*.91,D=W/2,high=11.49-D,brass=0x9a7747
   // Entrance volume under the bronze fanlight. The etched glazing
   // above the doors and the drums sit just inside the limestone portal.
   B(0,-.027,-3.284,W+.2,.091,7.581,0x968977)
   B(0,high-.054,-3.244,W+.2,.124,7.538,cream)
   B(0,high/2,-7.018,W,high,.122,0x4c3b2c)
   face(m.labels,0,2.641,-6.923,W-.026,5.232,2/1024,2/896,499/1024,252/896)
   for(let j=-2;j<=2;j++){
      stile(j*1.339,5.921,-6.775,.067,3.151,.136,brass)
      B(j*.932,1.569,-4.577,.16,3.086,.149,bronze)
      R(j*.932,3.096,-4.577,j*.932,4.165,-4.577,.099,m.bulb,6)
   }
   for(let a of S){
      B(a*(D+.063),high/2,-3.272,.176,high+.072,7.527,limestone)
      G(a*(D-.036),0,-3.246,-a*H,()=>{
         B(0,.728,.026,7.413,1.464,.081,slate)
         for(let j=0;j<5;j++){
            let x=1.394*(j-2)
            trimFace(x,3.091,.067,1.367,3.018,.127,0xbba280)
            trimFace(x,3.332,.174,.933,2.172,.111,cream)
            trimFace(x,3.334,.239,.744,2.064,.052,0x837154)
            B(x,3.554,.317,.143,1.563,.127,m.bulb)
         }
         rail(0,1.436,.206,7.466,.129,.166,bronze)
         rail(0,5.248,.118,7.447,.174,.364,brass)
      })
      for(let j=0;j<3;j++)stile(a*(D-.052-.101*j),1.865,.504,.071,3.731,.397,j===0?brass:bronze)
      B(a*D,1.549,.693,.286,.583,.071,0x413827)
      panel(7,a*D,1.56,.743,.223,.241)
   }
   // Keep the security desk back from the visitor side of the glazing.
   B(.183,.546,-4.813,3.531,1.064,.873,0x85603c)
   B(.183,1.11,-4.804,3.611,.073,.934,ivory)
   for(let j=0;j<3;j++){
      const X=.186+1.067*(j-1)
      B(X,.65,-4.376,.984,.741,.049,0x5d482f)
      B(X,1.347,-4.856,.463,.329,.061,black)
      post(X,1.186,-4.858,.054,.128,.052,bronze)
   }
   staff(-.875,-5.881,.081)
   staff(1.263,-5.817,-.21)
   face(m.show,0,Y(3.465,high),.527,W,high-3.465)
   rail(0,4.034,.615,W,.118,.174,gilt)
   for(let i=0;i<3;i++){
      const x=(i-1)*1.893
      G(x,.02,-.211,0,()=>{
         function drum(y,h,r,mat,n=16){
           const g=new T.CylinderGeometry(r,r,h,n,1,true)
           g.translate(0,y,0);k.add(g,mat)
         }
         drum(1.441,2.587,.892,m.show)
         drum(.107,.163,.903,brass)
         drum(2.861,.324,.946,bronze)
         drum(2.743,.046,.959,gilt)
         drum(3.028,.071,.959,gilt)
         R(0,.013,0,0,2.838,0,.047,gilt,7)
         R(0,2.617,0,0,2.756,0,.644,m.bulb,10)
         for(let j=0;j<4;j++)G(0,0,0,.676+i*.289+H*j,()=>{
            face(m.show,.442,1.422,.012,.866,2.621)
            B(.821,1.418,0,.039,2.666,.06,brass)
            B(.432,1.054,.052,.816,.053,.072,gilt)
            for(let y of [.121,2.594])B(.429,y,0,.851,.063,.048,brass)
         })
         for(let a of S)for(let t of S){
            post(.701*a,1.46,t*.558,.057,2.544,.056,brass)
            post(.537*a,1.417,t*.708,.046,2.633,.054,gilt)
         }
      })
   }
   B(0,3.288,.12,W,.531,1.094,0x3a2d21)
   for(let y of [3.077,3.417])rail(0,y,.685,W,.051,.091,brass)
   for(let j=-7;j<=7;j++)stile(j*.385,3.245,.686,.023,.287,.051,gilt)
   for(let a of S)R(a*2.038,5.659,-1.616,a*2.038,7.882,-1.616,.097,m.bulb,7)
   k.night?.light(0,3.228,1.234,0xffdfae,.822,'wash')
 }
 function equitableBay(u,d,i,n,west,north){
   const bank=west&&i<3||north&&i>=n-4
   const center=west?-2*d:(n-4)*d*.5
   const w=d*.838
   display(u,2.381,.129,w,4.453,{x:bank?center:u,w:bank?4*d:d,h:4.678,
      seed:bank?853:i*3+923,entrySide:0,salon:bank?30:i%2===0?19:20},.154)
   if(!bank){
      if(west)for(let a of S){
         stile(u+a*w*.278,2.39,.252,.089,4.512,.142,iron)
         trimFace(u+a*w*.246,.318,.227,w*.486,.657,.187,0x66574a)
      }
      rail(u,3.14,.217,w,.138,.172,bronze)
      return
   }
   for(let j of S)stile(u+j*w*.279,1.861,.157,.114,3.734,.148,0x4e4c45)
   for(let y of [.294,3.68,4.498]){
      trimFace(u,y,.203,w+.051,.103,.211,0x565343)
      rail(u,y+.057,.243,w,.046,.168,0x998664)
   }
   trimFace(u,4.093,.223,w,.766,.207,0x333229)
   if(west||i===n-1)panel(5,u,4.087,.336,w*.862,.701)
   else rail(u,4.072,.279,w*.902,.521,.159,0x294465)
   trimFace(u,.161,.316,w,.344,.551,slate)
   if(west&&i===1){
      door(u,.139,.251,w*.766,3.493)
      for(let a of S){
         trimFace(u+a*.789,1.611,.408,.591,.896,.042,0x164166)
         panel(5,u+a*.789,1.866,.439,.589,.183)
         rail(u+a*.789,1.689,.443,.44,.016,.019,ivory)
         for(let j=0;j<5;j++)face(0xebded0,u+a*.789,1.591-j*.048,.446,.361,.006)
      }
      rail(u,2.674,.493,w*.782,.181,.147,iron)
      k.night?.light(u,3.742,.966,0xf4edf7,.507,'sign')
   }
 }
 function equitable(){
    const c=0xe3dbce,base=30.9
    mass(plates[1026][0][2],base,152.7,c,(w,lo,hi)=>{
       const n=max(1,round(w/2.32))
       panes(0,Y(lo,hi),0,w,hi-lo,n,30,c)
       if(w<14||far)return
       for(let y of [123.1,127.2,143.52,152.33])trim(y,w,c,.48,.44)
       if(near)for(let i=0;i<=n;i+=2)stile((i/n-.5)*w,135.2,.22,.39,16,.51,limestone)
    })
    roof(1026,c)
    mass([164.4,1736.1,256.8,1749.5,255.5,1794.1,164.4,1785.5],-.24,base,limestone,
      (w,lo,hi,c,d,a)=>{
         const half=w*.455/7
         if(near&&max(a.x,d.x)<165)openings(w,lo,hi,c,[[-half,half,11.49-half]])
         else stone(0,Y(lo,hi),0,w,hi-lo,c)
      })
    function facade(x,z,X,Z,n,primary){
      k.phases(function equitableElevation(){
      seg(x,z,X,Z,w=>{
        const d=w/n
        if(far){panes(0,base/2,.08,w,base,2*n,6,c);return}
        for(let y of [4.93,15.45,17.81,base-.19])trim(y,w,c,.46,.36)
        for(let i=0;i<n;i++){
           const u=d*(i-(n-1)*.5)
           panes(u,24.16,.05,d,12.42,2,3,c)
           if(i===(n-1)/2){
              if(primary){
                 const lobby=near&&x<180
                 arch(u,0,.57,d*.91,11.49,cream,0,lobby?-1:3,3)
                 if(lobby)equitableRoom(d)
                 if(near){
                   for(let j=-6;j<=6;j++){
                     const x=j*d*.063,h=11.52-d*.455+Math.sqrt((d*.455)**2-x*x)-3.9
                     stile(u+x,3.89+h/2,.684,.047,h,.072,bronze)
                   }
                   for(let j=0;j<10;j++){
                     const y=4.27+j*.71,w=2*Math.sqrt((d*.455)**2-max(0,y-11.52+d*.455)**2)
                     rail(u,y,.7,w,.052,.064,bronze)
                   }
                   B(u,13.65,.41,d*1.27,2.26,.8,c)
                   for(let j=0;j<2;j++)sign(2+j,u,14.08-j*.91,.82,d,.78)
                   B(u,3.74,.88,d,.53,.44,bronze)
                   sign(4,u,3.74,1.11,d*.88,.48)
                   for(let a of S){
                     stile(u+a*d*.59,13.78,.78,.19,2.55,.31,limestone)
                     R(u+a*d*.41,10.87,.53,u+a*d*.41,10.87,.87,.395,c,12)
                     flag(u+a*d*.9,13.78,.4,a===1)
                   }
                 }
              }else{
                 trimFace(u,5.45,.29,d*.89,10.9,.44,0x475852)
                 door(u,0,.56,d*.87,4.1,2);glass(u,8.14,.56,d*.84,4.8,1)
                 sign(4,u,4.91,.54,d*.8,.52)
              }
              continue
           }
           if(near)equitableBay(u,d,i,n,primary&&x<180,!primary&&z<1752)
           else glass(u,2.36,.13,d*.87,4.5,2)
           if(near){
             trimFace(u,10.12,.13,d*.87,10.05,.15,verdigris)
             for(let l of S){
                for(let y of [7.23,12.21])glass(u+l*.206*d,y,.217,.362*d,3.66,1)
                for(let j=0;j<3;j++)B(u+l*d*.139*(j+.5),9.76,.21,.28,.44,.123,0x758f81,0,0,pi/4)
             }
             stile(u,10.02,.22,.23,10,.16,0x8d9682)
             stile(u,2.33,.181,.1,4.58,.134,iron)
             glass(u,16.55,.24,d*.48,1.04,1)
           }else panes(u,10.14,.1,d*.9,10.2,2,2,c)
        }
        for(let i=0;i<=n;i++){
           const u=d*(i-n*.5)
           if(!near){B(u,7.7,.25,.67,15.4,.58,c);continue}
           if(primary||i%2===0)pil(u,0,15.44,.65,d*.17,c)
           else stile(u,7.7,.26,.78,15.4,.64,c)
           for(let j=-1;j<=1;j++)trimFace(u+j*.19,15.83,.57,.19,.85,.41,cream,0,0,j*.58)
           trimFace(u,16.7,.28,1.03,.54,.66,shadow)
           trimFace(u,16.7,.65,.59,.59,.31,cream,0,0,pi/4)
        }
      })
       })
   }
    facade(164.4,1736.1,164.4,1785.5,7,true)
    facade(255.5,1794.1,256.8,1749.5,7,true)
    facade(164.4,1785.5,255.5,1794.1,15,false)
    facade(256.8,1749.5,164.4,1736.1,15,false)
 }
 function surety(){
    const c=0xe3ddce
    mass(plates[1024][0][2],-.2,76.4,c)
    roof(1024,c)
    function facade(x,z,X,Z,main){
       seg(x,z,X,Z,w=>{
          const d=w/11
          panes(0,53.18,.08,w,76.4,11,18,c)
          if(far){panes(0,7.5,.08,w,15,11,3,c);return}
          for(let y of [10.59,15.04,19.14,62.42,75.83,89.36,91.39])trim(y,w,c,y>86?1.34:.48,y>86?.79:.32)
          for(let j=-5;j<=5;j++){
             const u=j*d
             glass(u,5.16,.177,d*.74,9.8,1)
             glass(u,12.64,.177,d*.58,3.08,1)
             if(!near)continue
             if(main&&j===4){
               door(u,0,.31,d*.81,4.37,1)
               B(u,4.86,.313,d,.76,.45,iron)
               sign(5,u,4.86,.56,1.33,.56)
               for(let a of S)pil(u+a*d*.462,0,6.13,.54,.31,c)
               B(u,6.1,.45,d*1.3,.34,.8,c)
             }else{
               B(u,5.26,.26,d*.74,.94,.22,0x525c5e)
               B(u,.34,.175,d*.95,.66,.39,shadow)
             }
             if(j!==5){
                const v=u+d/2
                if(main&&abs(v)<d*4)column(v,0,.61,10.48,1.04,c)
                else pil(v,0,10.52,.43,.56,c)
                if(main&&abs(v)<d*3){
                   B(v,12.45,.36,.53,2.51,.66,limestone)
                   B(v,13.87,.45,.39,.48,.47,ivory)
                   for(let a of S)B(v+a*.39,12.98,.42,.23,1.1,.51,c,0,0,a*.27)
                   B(v,11.11,.39,.99,.19,.75,cream)
                }
                B(v,83,.41,.61,12.78,.84,c)
                for(let y of [87.8,89.79])B(v,y,.65,.87,1.05,1.24,c)
             }
          }
       })
    }
    facade(163.8,1796.9,163.3,1835.6,true)
    facade(202.3,1800.7,163.8,1796.9,false)
    seg(200.2,1836.3,202.3,1800.7,w=>panes(0,38.26,.04,w,76.2,11,17,c))
 }
 function wall2(){
   const c=pink
   function counter(u,d,j,n,main){
      const western=main?j<5:j>1
      const entrance=main?j===1:j===5
      const placard=main?j===3||j===7:j===2
      const center=main?(j<5?-d*3:d*3):0
      const w=d*.779
      const upper={x:center,w:main?d*5:d*n,h:5.41,seed:3620+(main?1:0),office:true,entrySide:0}
      const base={x:center,w:main?d*5:d*n,h:4.29,seed:western?43:1079,entrySide:0,salon:western?30:19}
      if(main&&j===5)return glass(u,5.24,.071,d*.79,10.2,2)
      if(!window.CityShopDepth?.bay?.(k,u,2.463,.069,w,3.849,base,.507))
        glass(u,2.463,.069,w,3.849,2)
      if(!window.CityShopDepth?.bay?.(k,u,7.53,.073,w,5.48,upper))
        glass(u,7.53,.073,w,5.48,1)
      for(let x of [u-w*.3,u+w*.3])stile(x,5.46,.112,.061,9.783,.113,bronze)
      for(let y of [3.19,7.519])rail(u,y,.121,w,.069,.125,iron)
      const label=(index,x,y,z,W,H)=>{
        const [a,b,c,d]=[[0,0,512,116],[0,120,512,96],[0,217,512,80],[3,304,250,202],[263,304,240,202]][index]
        face(wallBank(k,m),x,y,z,W,H,(a+1)/512,1-(b+d-1)/512,(c-2)/512,(d-2)/512)
      }
      if(entrance){
         B(u,3.65,.232,d*.943,.842,.513,iron)
         B(u,3.238,.376,d*.969,.039,.34,gilt)
         label(0,u,3.664,.499,d*.897,.698)
         B(u,4.22,.226,d*.917,.396,.344,bronze)
         label(2,u,4.231,.405,d*.846,.32)
         door(u,.026,.152,d*.731,3.168)
         B(u,2.572,.244,d*.719,.261,.063,0x143826)
         label(1,u,2.581,.283,d*.705,.23)
         k.night?.light(u,2.72,.844,0xdff9cf,.653,'sign')
      }else if(placard){
         B(u,1.692,.179,1.264,1.104,.054,bronze)
         label(main&&j===7?4:3,u,1.695,.217,1.19,1.014)
         for(let s of S)stile(u+s*.579,2.703,.18,.015,.963,.012,iron)
      }else if(western){
         rail(u,.966,.18,w,.061,.049,0x127446)
         rail(u,1.044,.18,w,.03,.048,ivory)
      }
   }
   mass(plates[1023][0][2],-.19,78.7,c)
   roof(1023,c)
   function facade(x,z,X,Z,n,main){
     seg(x,z,X,Z,w=>{
        const d=w/n
        panes(0,44.75,.041,w,67.88,n,16,c)
        if(far){panes(0,5.4,.04,w,10.8,n,2,c);return}
        trim(10.82,w,c,.38,.41);trim(78.41,w,c,.41,.39)
        for(let j=0;j<n;j++){
           const u=(j-(n-1)*.5)*d
           if(near)counter(u,d,j,n,main)
           else glass(u,5.24,.071,d*.79,10.2,2)
           rail(u,4.58,.11,d*.84,.52,.17,iron)
           if(!near)continue
           stile(u+d/2,44.9,.14,d*.094,67.23,.21,0xb29581)
           trimFace(u,.29,.13,d*.82,.62,.27,shadow)
           if(j>0)pil(u-d*.5,0,10.66,.37,.69,c)
           if(main&&!u){
             for(let a of S){
                stile(u+a*d*.5,4.94,.27,.53,9.88,.51,bronze)
                stile(u+a*d*.5,4.91,.54,.09,9.76,.18,gilt)
             }
             door(u,.04,.36,d*.91,3.91,2)
             B(u,4.27,.64,d*1.51,.63,1.43,iron)
             sign(6,u,4.27,1.365,4.25,.49)
           }
        }
     })
   }
   facade(163.5,1857,198.8,1859.6,11,true)
   facade(163.9,1835.6,163.5,1857,7,false)
   seg(198.8,1859.6,200.2,1836.3,w=>panes(0,39.2,.05,w,78.5,6,18,c))
 }


 function express(){
   const c=0xe5ded0
   mass(plates[809][0][2],-.24,19.9,c)
   // Open both sides of the H all the way up to the connecting arch.
   const h=[76.9,1936.2,77.5,1944.2,95.6,1943.8,96.18,1951.7,78,1952.1,78.6,1960.1,143.4,1958.9,143.23,1950.88,125.3,1951.42,125,1943,143.1,1942.49,142.9,1934]
   mass(h,19.9,89.1,c,(w,lo,hi)=>panes(0,Y(lo,hi),0,w,hi-lo,max(1,round(w/2.57)),17,c))
   roof(809,c,2)
   function facade(x,z,X,Z,main){
      seg(x,z,X,Z,w=>{
         const d=w/3
         B(0,85,.06,w,8.38,.31,c)
         panes(0,85,.23,w,7.83,9,2,c)
         if(far){panes(0,9.98,.14,w,19.71,7,3,c);return}
         for(let i=0;i<14;i++){
            const X=i=>-.51*d*cos(pi*i/14),Y=i=>78.2+2.5*sin(pi*i/14)
            let x=X(i),y=Y(i),u=X(i+1),v=Y(i+1)
            quad(c,[x,y,.19],[u,v,.19],[u,81,.19],[x,81,.19])
            quad(shadow,[x,y,-1.33],[u,v,-1.33],[u,v,.19],[x,y,.19])
            if(near)beam(x,y,u,v,.25,.27,.33,c)
         }
         trim(89.11,w,c,.8,.52);trim(80.89,w,c,.47,.31)
         for(let j=0;j<10;j++)stile((j-4.5)*w/9,85,.39,.55,8.29,.48,c)
         trim(14.39,w,c,.44,.34);trim(19.66,w,c,.38,.52)
         for(let j=-1;j<=1;j++){
            const u=j*d
            arch(u,0,.1,d*.73,12.44,c,0,j===1?2:0,1)
            panes(u,17.12,.17,d,4.28,3,1,c)
            if(!near)continue
            for(let a of S)stile(u+a*d*.206,4.58,.22,.091,9.19,.18,black)
            for(let y of [3.52,7.26])rail(u,y,.24,d*.72,.15,.21,iron)
         }
         if(!near)return
         for(let j=-1.5;j<=1.5;j++)column(j*d,0,.71,13.46,1.56,c,1)
         if(main){
            B(0,13.79,.72,w*.84,.98,1.61,c);sign(8,0,13.79,1.54,w*.76,.81)
            for(let a of S)sign(9,a*d*.5,4.4,1.55,1.11,.61)
         }
         for(let a of S)beam(a*.19,81.07,a*2.09,81.83,.81,.41,.66,c)
         B(0,80.76,.89,.77,1.82,.67,c)
      })
   }
   facade(143.4,1958.9,142.9,1934,true)
   facade(76.9,1936.2,78.6,1960.1,false)
 }
 function empire(){
    const c=0xcfcac0
    mass(plates[810][0][2],-.22,91.6,c);roof(810,c)
    function facade(x,z,X,Z,n,main){
      seg(x,z,X,Z,w=>{
         const d=w/n
         panes(0,56.49,.09,w,70.08,2*n,16,ivory)
         if(far){panes(0,10.7,.09,w,21.4,n,4,c);return}
         for(let y of [11.32,21.28,38.33,56.39,73.99,90.92])trim(y,w,c,.49,.38)
         if(main){
            arch(0,.06,.21,w*.34,10.71,c,0,3,1)
            for(let a of S){
              const u=w*.352*a
              arch(u,0,.2,w*.17,7.96,c,0,1,2)
              for(let j=0;j<2;j++){
                let X=a*w*(.201+j*.036)
                column(X,0,.66,10.94,.79,c)
                if(near){R(X,11.42,.59,X,11.93,.59,.39,shadow,8);beam(X,11.92,X+a*.47,12.38,.65,.39,.44,limestone)}
              }
              sign(16,u,2.21,.55,3.44,.41)
            }
            sign(7,0,4.03,.56,6.76,.58);sign(17,0,8.81,.56,2.55,1.38)
            panes(0,16.28,.14,w,9.45,8,2,c)
         }else for(let j=0;j<n;j++){
            const u=(j+.5)*d-w/2
            glass(u,5.41,.14,d*.76,10.49,2)
            trimFace(u,4.41,.19,d*.84,.56,.23,iron)
            if(near){arch(u,11.65,.13,d*.68,8.94,c);pil(u-d/2,0,11.14,.42,.68,c)}
            else panes(u,16.29,.09,d,9.6,2,2,c)
         }
         if(near)for(let j=0;j<=n;j++){
            const u=j*d-w/2
            stile(u,82.41,.16,.62,16.54,.42,c)
            for(let y of [30.33,47.61,65.35])if(j%2)trimFace(u-d*.5,y,.22,d*.81,.44,.68,limestone)
         }
      })
    }
    facade(142.9,1934,141.9,1910.4,4,true)
    facade(141.9,1910.4,74.3,1921.4,12,false)
    facade(74.3,1921.4,76.9,1936.2,3,false)
 }
 function broad(){
    const c=0xe1dfd9
    mass(plates[816][0][2],-.19,45.3,c,(w,lo,hi)=>panes(0,Y(lo,hi),0,w,hi-lo,round(w/2.23),11,c,2))
    roof(816,c)
    if(far)return
    seg(263.4,1976.7,259.3,1940.8,w=>{
       const d=w/8
       for(let i=0;i<8;i++){
         const u=(i-3.5)*d
         glass(u,2.33,.08,d,4.64,2)
         if(near)for(let j=-1;j<=1;j++)stile(u+j*d/3,2.29,.13,.091,4.61,.12,slate)
         stile(u+d*.5,25,.13,.53,40.61,.48,c)
       }
       trimFace(0,4.71,.11,w,.92,.59,c)
       B(0,3.82,1.43,5.11,.49,2.98,cream)
       if(!near)return
       door(0,.03,.24,4.37,3.56,2)
       sign(11,0,3.82,2.94,4.31,.46)
       for(let a of S){
          R(a*2.36,.02,2.58,a*2.36,3.67,2.58,.065,bronze,7)
          B(a*3.08,.44,.94,1.08,.91,1.09,slate)
          B(a*3.08,1.62,.94,.96,1.54,.98,0x37432b)
       }
    })
 }
 function wall30(){
   const c=0xd7d0c3
   mass(plates[1019][0][2],-.22,46.4,c,(w,lo,hi)=>panes(0,Y(lo,hi),0,w,hi-lo,round(w/3.06),11,c))
   roof(1019,c)
   if(far)return
   seg(296.9,1870.5,320,1873.3,w=>{
      stone(0,6.37,.13,w,12.83,c)
      for(let j=-2;j<=2;j++){
         const x=j*w*.2
         arch(x,.02,.189,w*.139,6.52,c,0,j===2?1:0,j===2?3:1)
         arch(x,7.85,.189,w*.11,4.43,c)
         if(j===2){
            B(x,3.24,.69,w*.158,.46,.91,iron);sign(10,x,3.24,1.16,3.55,.44)
         }
      }
      for(let y of [7.21,12.83,46.26])trim(y,w,c,.36,.41)
      for(let a of S)flag(a*w*.288,11.72,.38)
   })
 }
 G(b.x,0,b.z,b.ry,()=>G(-Ox,0,-Oz,0,()=>{
   k.phases(function trinityBuilding(){gothic(1029)},function usRealty(){gothic(1030)},
      bridge,equitable,surety,wall2,express,empire,broad,wall30)
 }))
}
// Match the seven 155 mm risers at the original Broadway portal.
function walk(u,v){
   const x=u+Ox-140.45,z=v+Oz-1770.75,d=.999253*x-.038646*z,a=-.038646*x-.999253*z
   if(d< -3.7||d>2.12||abs(a)>2.68)return null
   return .155*min(7,1+floor((2.12-d)/.296))
}
const vestibule=(x,d)=>[140.45+.999253*d-.038646*x-Ox,1770.75-.038646*d-.999253*x-Oz]
const walls=[[[61.6,1784.3],[73.7,1783.8],[73.6,1782.4],[140.8,1779.8]].map(([x,z])=>[x-Ox,z-Oz])
 .concat([vestibule(-2.14,0),vestibule(-2.14,-3.42),vestibule(2.14,-3.42),vestibule(2.14,0),
    [140.1-Ox,1761.7-Oz],[138-Ox,1759.4-Oz],[59.3-Ox,1762.5-Oz]])]
window.Landmarks||={}
window.Landmarks.wallWest={bins,walls,ignoreBins:[1795007,1001029],lon:-74.01105656330091,lat:40.707326150590966,
 phased:true,phaseMid:true,phaseFar:true,north:32.595113819782924,w:338,depth:288,h:167,walk,build}
})()
