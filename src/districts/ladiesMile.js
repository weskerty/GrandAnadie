// Ladies' Mile – Broadway, East 18th Street to East 23rd Street.
// Original kit architecture. NYC Building Footprints rounded to centimetres,
// with separate surveyed setbacks from the city 3D Building Model in metres.
;(()=>{
'use strict'
const {abs,PI:pi,max,min,hypot,sin,cos,atan2,round,floor}=Math,Ox=-183,Oz=-2090,S=[-1,1]
const footprints={
 1080755:[-75.65,-1996.79,-66.84,-1997.32,-66.88,-1997.99,-51.84,-1998.9,-50.67,-1979.43,-54.01,-1979.23,-53.45,-1969.9,-59.97,-1969.51,-58.33,-1942.15,-61.17,-1941.98,-72.93,-1941.27,-74.31,-1964.34,-74.59,-1968.99,-77.09,-1968.84,-77.22,-1971.01,-78.76,-1996.6],
 1016304:[-179.85,-2293.53,-179.48,-2287.73,-178.66,-2274.92,-182.38,-2274.68,-182.28,-2273.12,-182.24,-2272.51,-185.29,-2272.32,-185.43,-2274.49,-199.16,-2273.61,-199.04,-2271.84,-200.18,-2271.77,-199.3,-2258.04,-195.55,-2258.29,-195.23,-2253.31,-194.86,-2247.58,-199.04,-2247.31,-198.93,-2245.55,-201.89,-2245.36,-202,-2247.12,-211.49,-2246.51,-212.89,-2250.5,-213.02,-2250.46,-214.68,-2249.87,-215.61,-2252.52,-213.92,-2253.11,-213.82,-2253.14,-216.48,-2260.7,-216.53,-2260.68,-218.27,-2260.07,-219.2,-2262.72,-217.47,-2263.33,-217.41,-2263.35,-221.21,-2274.16,-221.32,-2274.12,-223,-2273.53,-223.93,-2276.17,-222.26,-2276.76,-222.14,-2276.8,-224.8,-2284.36,-224.95,-2284.3,-226.58,-2283.73,-227.47,-2286.25,-225.85,-2286.82,-225.68,-2286.88,-226.96,-2290.5,-214.41,-2291.31,-214.53,-2293.1,-212.24,-2293.24,-212.13,-2291.45,-200.43,-2292.21,-200.47,-2292.85,-200.55,-2293.99,-198.02,-2294.16,-197.92,-2292.57,-197.9,-2292.37,-196.44,-2292.46,-186.06,-2293.13,-186.18,-2294.92,-183.87,-2295.07,-183.75,-2293.28],
 1016266:[-229.48,-2195.88,-239.45,-2190.91,-248.13,-2190.34,-271.02,-2188.84,-272.52,-2211.91,-238.59,-2214.13],
 1016277:[-167.04,-2217.28,-165.91,-2196.65,-170.84,-2196.38,-170.39,-2188.16,-193.9,-2186.86,-203.37,-2214.33,-203.48,-2214.67,-203.52,-2215.04,-203.48,-2215.4,-203.37,-2215.75,-203.18,-2216.06,-202.94,-2216.34,-202.65,-2216.55,-201.45,-2216.75,-181.31,-2217.87,-175.08,-2218.22,-175.07,-2218.15,-175,-2216.84],
 1080767:[-226.83,-2190.59,-236.85,-2185.66,-239.56,-2190.91,-239.43,-2190.91,-229.47,-2195.88],
 1080766:[-226.83,-2190.59,-223.84,-2184.6,-233.76,-2179.66,-236.85,-2185.66],
 1080765:[-223.84,-2184.6,-221.26,-2179.43,-235.79,-2172.18,-236.15,-2172,-243.36,-2171.69,-248.12,-2190.35,-239.56,-2190.91,-233.76,-2179.66],
 1016241:[-243.37,-2171.69,-236.16,-2171.99,-235.8,-2172.17,-221.27,-2179.42,-218.17,-2173.21,-227.48,-2168.57,-245.19,-2167.13,-245.48,-2171.6],
 1016243:[-171.25,-2176.43,-162.88,-2176.89,-155.58,-2177.29,-154.94,-2165.76,-186.03,-2164.04,-189.94,-2175.39],
 1016242:[-170.39,-2188.16,-165.45,-2188.44,-157.42,-2188.88,-157.36,-2188.89,-150.54,-2189.27,-150.47,-2188.04,-149.39,-2168.44,-148.9,-2159.58,-154.58,-2159.26,-154.94,-2165.76,-155.58,-2177.29,-162.88,-2176.89,-163.02,-2179.36,-171.39,-2178.9,-171.25,-2176.43,-189.94,-2175.39,-193.9,-2186.86],
 1016244:[-154.94,-2165.76,-154.58,-2159.26,-183.83,-2157.64,-186.03,-2164.04],
 1016239:[-246.9,-2171.51,-245.48,-2171.6,-245.19,-2167.13,-227.48,-2168.57,-218.17,-2173.21,-209.59,-2155.99,-268.63,-2152.13,-269.8,-2170.01],
 1016224:[-154.77,-2139.72,-153.04,-2112.74,-166.95,-2111.85,-177.14,-2139.41,-154.84,-2140.85],
 1016225:[-193.26,-2117.39,-190.58,-2110.71,-207.13,-2109.8,-208.44,-2109.73,-219.83,-2109.1,-220.2,-2115.91],
 1016226:[-193.26,-2117.39,-220.2,-2115.91,-224.89,-2115.66,-224.49,-2108.38,-238.4,-2107.62,-239.15,-2121.24,-239.92,-2135.45,-204.11,-2137.41,-203.56,-2137.1,-200.47,-2135.33],
 1080764:[-190.58,-2110.71,-188.44,-2105.39,-206.84,-2104.38,-207.13,-2109.8],
 1080763:[-188.44,-2105.39,-186.03,-2099.38,-200.44,-2098.59,-206.5,-2098.26,-206.84,-2104.38],
 1016201:[-139.71,-2140.69,-138.13,-2115.98,-130.4,-2116.48,-129.63,-2116.53,-129.26,-2110.72,-124.17,-2111.05,-124.09,-2109.76,-122.62,-2086.73,-142.31,-2085.46,-157.07,-2084.51,-157.1,-2084.6,-159.6,-2091.52,-166.95,-2111.85,-153.04,-2112.74,-154.77,-2139.72],
 1080762:[-186.03,-2099.38,-180.93,-2086.69,-180.6,-2085.88,-182.65,-2082.86,-182.68,-2082.82,-185.64,-2082.65,-192.43,-2082.28,-201.5,-2081.78,-202.06,-2091.94,-200.08,-2092.04,-200.44,-2098.59],
 1016185:[-169.96,-2057.4,-201.51,-2055.31,-202.03,-2063.29,-179.23,-2064.8,-176.73,-2064.96,-176.68,-2064.93,-171.48,-2061.33],
 1016184:[-112.23,-2069.01,-110.86,-2047.86,-116.28,-2047.51,-116.31,-2047.51,-115.88,-2040.8,-139.89,-2039.23,-143.58,-2048.99,-148.23,-2061.3,-148.17,-2061.94,-147.96,-2064.03,-147.03,-2065.72,-145.96,-2066.36,-145.17,-2066.83,-142.22,-2067.06,-135.97,-2067.47,-133.91,-2067.6],
 1080760:[-202.03,-2063.29,-201.51,-2055.31,-169.96,-2057.4,-161.14,-2034.49,-194.12,-2032.3,-194.19,-2032.3,-207.79,-2031.4,-209.51,-2057.53,-209.86,-2062.77],
 1016163:[-115.88,-2040.8,-107.14,-2041.36,-82.57,-2042.96,-82.41,-2040.46,-80.32,-2040.59,-78.66,-2014.95,-81.31,-2014.78,-90.34,-2014.19,-129.25,-2011.66,-139.89,-2039.23],
 1016161:[-157.68,-2025.51,-152.55,-2012.62,-154.13,-2010.59,-182.98,-2008.68,-184.61,-2008.57,-184.9,-2013.02,-185.47,-2021.64,-183.77,-2021.76,-183.9,-2023.78],
 1016162:[-161.14,-2034.49,-157.68,-2025.51,-183.9,-2023.78,-183.77,-2021.76,-185.47,-2021.64,-184.9,-2013.02,-184.61,-2008.57,-192.53,-2008.05,-194.11,-2032.15,-194.12,-2032.3],
 1016154:[-78.77,-1996.6,-77.23,-1971,-86.76,-1967.03,-107.98,-1958.18,-122.6,-1994.1,-121.95,-1994.14],
 1080751:[-135.71,-1969.2,-129.11,-1953.27,-152.13,-1951.76,-158.64,-1951.34,-166.34,-1950.83,-166.69,-1956.29,-165.35,-1956.37,-160.6,-1959.8,-160.99,-1965.73,-161.1,-1967.54],
 1016146:[-86.76,-1967.03,-80.4,-1951.77,-84.78,-1951.51,-84.86,-1952.93,-102.81,-1945.45,-107.98,-1958.18],
 1016147:[-74.32,-1964.34,-72.94,-1941.26,-99.9,-1939.64,-100.43,-1939.61,-102.81,-1945.45,-84.86,-1952.93,-84.78,-1951.51,-80.4,-1951.77,-81.13,-1963.93],
 1080750:[-129.11,-1953.27,-122.67,-1937.67,-147.41,-1936.06,-157.6,-1935.39,-158.64,-1951.34,-152.13,-1951.76],
 1080756:[-135.71,-1969.2,-161.1,-1967.54,-161.93,-1967.49,-166.59,-1967.18,-166.36,-1963.62,-171.23,-1963.3,-171.51,-1967.55,-192.64,-1966.17,-191.77,-1952.86,-173.72,-1954.04,-172.44,-1934.42,-193.56,-1933.04,-195.15,-1957.56,-195.42,-1961.66,-198.46,-1961.46,-198.62,-1963.94,-232.55,-1961.72,-248.27,-1960.69,-256.7,-1960.14,-258.33,-1985.21,-249.58,-1985.79,-174.93,-1990.67,-144.93,-1992.63]
}
const bins=Object.keys(footprints)
const tiers={
 1016147:[[45.2,47.1,[-93.1,-1944.4,-95.2,-1948.6,-102.8,-1945.4,-100.4,-1939.6,-92.7,-1940,-94.4,-1943.7]],
   [45.2,47.1,[-76.4,-1946.2,-73.2,-1946.4,-73.5,-1950.4,-76.7,-1950.2]],
   [47.1,53.8,[-93.1,-1944.4,-95.2,-1948.6,-102.8,-1945.4,-100.4,-1939.6,-92.7,-1940,-94.4,-1943.7]]],
 1016154:[[33,34.7,[-107.3,-1964.1,-105.3,-1959.3,-96.5,-1963,-98.5,-1967.7,-102.2,-1966.2,-101.5,-1964.4,-103.5,-1963.6,-104.2,-1965.4]],
   [33,34.7,[-81.9,-1987.4,-78.2,-1987.6,-78.8,-1996.6,-82.7,-1996.4,-82.4,-1992,-82.1,-1992]],
   [34.7,36.4,[-107.3,-1964.1,-105.3,-1959.3,-96.5,-1963,-98.5,-1967.7,-102.2,-1966.2,-101.5,-1964.4,-103.5,-1963.6,-104.2,-1965.4]]],
 1016163:[[40.8,45,[-105.7,-2039,-105.1,-2029.4,-92.4,-2030.2,-93.1,-2039.8]],
   [40.8,45,[-91.7,-2018.1,-91.5,-2014.1,-88.5,-2014.3,-88.7,-2018.3]],
   [40.8,45,[-128.6,-2028.7,-128.4,-2025.9,-127.9,-2025.9,-127.9,-2023.6,-126,-2023.7,-126.2,-2028.8]],
   [40.8,45,[-81.8,-2018,-78.9,-2018.2,-79.1,-2021.2,-82,-2021]]],
 1016184:[[45.7,47.9,[-141.3,-2060.7,-137.7,-2051,-134.5,-2052.2,-138.1,-2061.9]],
   [45.7,47.9,[-135.9,-2043.9,-135.6,-2039.5,-126.9,-2040.1,-127.2,-2043.8,-132.1,-2043.5,-132.2,-2044.2]],
   [45.7,47.9,[-115.5,-2061.7,-111.7,-2061.9,-112.1,-2066.5,-115.8,-2066.3]],
   [47.9,49.1,[-141.3,-2060.7,-137.7,-2051,-134.5,-2052.2,-138.1,-2061.9]]],
 1016201:[[82.2,84.8,[-148.5,-2138.4,-148.6,-2140.1,-154.8,-2139.7,-153.4,-2118.1,-150.6,-2118.3,-150.8,-2122.6,-142,-2123.2,-143,-2138.8]],
   [82.2,84.8,[-150.7,-2112.9,-159.5,-2112.3,-159.1,-2105.7,-139,-2107,-139.7,-2117.5,-151,-2116.8]],
   [82.2,84.8,[-143.7,-2101.3,-155.9,-2100.6,-155.7,-2096.8,-143.5,-2097.5]],
   [82.2,84.8,[-126.4,-2091.6,-126.1,-2086.5,-122.6,-2086.7,-122.9,-2091.8]],
   [84.8,87.4,[-150.7,-2112.9,-159.5,-2112.3,-159.1,-2105.7,-139,-2107,-139.7,-2117.5,-151,-2116.8]],
   [84.8,87.4,[-148.2,-2135.7,-154.5,-2135.3,-153.7,-2122.4,-147.4,-2122.8]],
   [87.4,89.4,[-150.7,-2132,-154.3,-2131.8,-153.9,-2126.7,-150.4,-2126.9]]],
 1016226:[[50.5,61.1,[-234.7,-2132.7,-234.9,-2135.7,-239.9,-2135.5,-238.4,-2107.6,-224.5,-2108.4,-224.9,-2115.7,-196.3,-2117.2,-201.6,-2131.4,-202.9,-2133.3,-204.7,-2134.5]],
   [61.1,67.2,[-234.7,-2132.7,-234.9,-2135.7,-239.9,-2135.5,-238.4,-2107.6,-224.5,-2108.4,-224.9,-2115.7,-197.9,-2117.2,-201.9,-2126.7,-200.2,-2127.9,-201.6,-2131.4,-202.9,-2133.3,-204.7,-2134.5]],
   [67.2,74.8,[-234.7,-2132.7,-239.8,-2132.4,-238.4,-2107.6,-224.5,-2108.4,-224.9,-2115.7,-199.8,-2117,-204.1,-2127.2,-202,-2128.2,-202,-2129,-203.2,-2131.7,-205,-2132.9,-206.9,-2133.5,-208.5,-2133.5,-210.4,-2132.7,-210.4,-2131.1,-234.5,-2129.8]],
   [74.8,79.2,[-232.2,-2119,-231.6,-2108,-224.5,-2108.4,-224.9,-2115.7,-202.9,-2116.9,-203.2,-2122.4,-211,-2121.9,-210.9,-2119.6,-215.6,-2119.3,-215.8,-2123.4,-225.8,-2122.8,-225.6,-2119.3]],
   [74.8,79.2,[-234.7,-2132.7,-239.8,-2132.4,-239.2,-2123.1,-234.2,-2123.3]],
   [79.2,81.1,[-211,-2121.9,-210.7,-2116.4,-202.9,-2116.9,-203.2,-2122.4]],
   [79.2,81.1,[-234.5,-2129.8,-239.6,-2129.5,-239.2,-2123.1,-234.2,-2123.3]]],
 1016239:[[63.4,65.9,[-234.8,-2160.3,-235.3,-2167.9,-245.2,-2167.1,-245.5,-2171.6,-265.2,-2170.3,-265.1,-2167.9,-258,-2168.4,-257.9,-2165.7,-249.3,-2166.3,-249.3,-2166.8,-245.9,-2167.1,-245.4,-2159.6]],
   [63.4,65.9,[-246.1,-2158.3,-245.8,-2153.6,-231.7,-2154.5,-232,-2159.3]],
   [63.4,65.9,[-219.2,-2169.9,-220.3,-2172.1,-227.5,-2168.5,-227.8,-2168.5,-227.2,-2167.3,-223.8,-2169,-223.3,-2167.9]],
   [65.9,67.5,[-234.8,-2160.3,-235.3,-2167.9,-245.2,-2167.1,-245.5,-2171.6,-265.2,-2170.3,-265.1,-2167.9,-258,-2168.4,-257.9,-2165.7,-249.3,-2166.3,-249.3,-2166.8,-245.9,-2167.1,-245.4,-2159.6]],
   [65.9,67.5,[-246.1,-2158.3,-245.8,-2153.6,-231.7,-2154.5,-232,-2159.3]],
   [67.5,69.7,[-234.8,-2160.3,-235.3,-2167.9,-245.9,-2167.1,-245.4,-2159.6]]],
 1016242:[[46.7,50,[-153.1,-2175.7,-155.5,-2175.5,-154.9,-2164.9,-149.2,-2165.2,-149.7,-2173.6,-153,-2173.4]],
   [46.7,50,[-182.8,-2179.9,-182.6,-2175.8,-171.2,-2176.4,-171.4,-2178.9,-175.1,-2178.7,-175.2,-2180.3]],
   [46.7,50,[-164,-2185.6,-164.2,-2188.5,-173.9,-2188,-173.7,-2185.1]]],
 1016266:[[26.24,32.5,[-256.7,-2203.1,-256,-2192.8,-252.6,-2193,-253.3,-2203.3]]],
 1016304:[[84.4,87.8,[-182.6,-2291,-224.3,-2288.4,-218.3,-2271.6,-218.8,-2271.5,-212.6,-2253.3,-211.9,-2253.6,-210,-2248.3,-203.8,-2248.6,-203.9,-2249.4,-197,-2249.8,-197.5,-2257.3,-201.2,-2257,-201.7,-2264.5,-202.2,-2264.5,-202.5,-2270.4,-201,-2270.5,-201.3,-2274.5,-198.8,-2274.6,-198.8,-2276,-193.5,-2276.3,-193.5,-2275.6,-181.5,-2276.4,-181.8,-2281.1,-181.2,-2281.1,-181.6,-2286.5,-182.3,-2286.5]],
   [87.8,90.1,[-215,-2283.1,-212.5,-2275.6,-203,-2276.2,-203.1,-2277.8,-200,-2278,-200.4,-2284]],
   [87.8,90.1,[-210.3,-2261.1,-210,-2256.5,-206.3,-2256.8,-207.8,-2261.2]],
   [90.1,93.1,[-215,-2283.1,-212.5,-2275.6,-203,-2276.2,-203.1,-2277.8,-200,-2278,-200.4,-2284]],
   [93.1,94.8,[-215,-2283.1,-212.5,-2275.6,-203,-2276.2,-203.5,-2283.8]],
   [94.8,99.9,[-215,-2283.1,-212.5,-2275.6,-203,-2276.2,-203.5,-2283.8]]],
 1080756:[[27.6,29.6,[-195.7,-1966,-171.5,-1967.5,-171.2,-1963.3,-166.3,-1963.6,-166.6,-1967.2,-135.7,-1969.2,-144.9,-1992.6,-258.3,-1985.2,-256.7,-1960.1,-198.6,-1963.9,-198.4,-1961.5,-195.4,-1961.6]],
   [27.6,29.6,[-189.9,-1947,-189.6,-1941.6,-178.3,-1942.3,-178.6,-1947.8]],
   [27.6,29.6,[-177.5,-1941,-172.9,-1941.3,-173.1,-1945.1,-177.7,-1944.9]],
   [29.6,31,[-258,-1980.5,-256.2,-1980.6,-254.9,-1960.3,-198.6,-1963.9,-198.4,-1961.5,-195.4,-1961.6,-195.7,-1966,-171.5,-1967.5,-171.2,-1963.3,-166.3,-1963.6,-166.6,-1967.2,-135.7,-1969.2,-144.9,-1992.6,-150.9,-1992.2,-150.7,-1989.3,-175.7,-1987.6,-190.1,-1986.7,-190.3,-1989.7,-258.3,-1985.2]],
   [29.6,31,[-189.9,-1947,-189.6,-1941.6,-178.3,-1942.3,-178.6,-1947.8]],
   [29.6,31,[-177.5,-1941,-172.9,-1941.3,-173.1,-1945.1,-177.7,-1944.9]],
   [31,35.7,[-251.6,-1983.4,-251.7,-1985.6,-258.3,-1985.2,-258,-1980.5,-256.2,-1980.6,-254.9,-1960.3,-198.6,-1963.9,-198.4,-1961.5,-195.4,-1961.6,-195.7,-1966,-171.5,-1967.5,-171.2,-1963.3,-166.3,-1963.6,-166.6,-1967.2,-135.7,-1969.2,-144.9,-1992.6,-150.9,-1992.2,-150.7,-1989.3,-190.1,-1986.7,-190.3,-1989.7,-212.8,-1988.2,-212.7,-1985.9]],
   [31,35.7,[-189.9,-1947,-189.6,-1941.6,-178.3,-1942.3,-178.6,-1947.8]],
   [35.7,40.3,[-226.2,-1974.2,-226.9,-1985,-237.5,-1984.3,-236.8,-1973.5]],
   [35.7,40.3,[-164.8,-1977.9,-165.5,-1988.3,-175.7,-1987.6,-175,-1977.2]],
   [35.7,40.3,[-189.9,-1947,-189.6,-1941.6,-178.3,-1942.3,-178.6,-1947.8]],
   [35.7,40.3,[-157.2,-1971,-157,-1967.8,-145.4,-1968.6,-145.7,-1973.3,-151,-1972.9,-151,-1971.4]],
   [35.7,40.3,[-207.9,-1982.1,-208.2,-1986.2,-212.7,-1985.9,-212.1,-1977.1,-208.3,-1977.3,-208.6,-1982.1]],
   [35.7,40.3,[-148.7,-1980.8,-146.4,-1975.2,-141.1,-1977.3,-143.3,-1982.9]],
   [35.7,40.3,[-256.2,-1980.6,-251.4,-1980.9,-251.7,-1985.6,-258.3,-1985.2,-258,-1980.5]],
   [35.7,40.3,[-166.6,-1967.9,-171.5,-1967.5,-171.2,-1963.3,-166.3,-1963.6]],
   [35.7,40.3,[-198.7,-1965.8,-198.4,-1961.5,-195.4,-1961.6,-195.7,-1966]],
   [40.3,43.4,[-226.2,-1974.2,-226.9,-1985,-237.5,-1984.3,-236.8,-1973.5]],
   [40.3,43.4,[-164.8,-1977.9,-165.5,-1988.3,-175.7,-1987.6,-175,-1977.2]]],
 1080762:[[28.1,32.1,[-200.2,-2094,-194.9,-2094.3,-194.7,-2090.8,-185.5,-2091.3,-188.1,-2099.3,-200.4,-2098.6]]]
}
const shadow=0x4d433c,iron=0x292a27,patina=0x496254,ivory=0xeadbc2,stoneTint=0xcbb492,
  bronze=0x856142,gold=0xe4b66a,oxblood=0x61292b,slate=0x444549,green=0x214033
// Preserve the existing door at 935, with a bookshop fit-out. A second
// arcade opposite 901, and small juice and tea bars on the block north.
const stores=[
 [1016266,0,5,935,'Harry Potter NY',13,7996,-3.996854126,9.103708252,8.7,4.203,1.63],
 [1016184,7,5,900,'Barlume',31,6773,-1.48,9.75,9.3,3.69,.14],
 [1016244,3,2,922,'Cha Cha Matcha',9,7992,.86,4.39,6.05,2.91,1.10],
 [1080765,1,0,929,'Joe & the Juice',15,7993,.05,5.03,7.67,2.94,1.50]
].map(([bin,i,jEnd,num,title,j,sign,offset,w,depth,head,gap],key)=>{
   const q=footprints[bin],dx=q[jEnd*2]-q[i*2],dz=q[jEnd*2+1]-q[i*2+1]
   const edgeX=q[i*2]+dx*.5,edgeZ=q[i*2+1]+dz*.5,edgeW=hypot(dx,dz)
   const ry=-atan2(dz,dx),s=sin(ry),c=cos(ry),x=edgeX+c*offset,z=edgeZ-s*offset
   return {id:String(bin),i,jEnd,x,z,edgeX,edgeZ,edgeW,offset,w,s,c,ry,lift:.052,title,num,j,
     street:'Broadway',kind:['books','dining','coffee','juice'][key],seed:bin%65536,sign,
     label:title.toUpperCase(),name:title.toUpperCase(),address:num+' Broadway',
     depth,landmark:true,gap,h:head+.2,head,key}
})
const byStore=Object.fromEntries(stores.map(p=>[p.id,p]))
// Broadway Vision, East 21st Street to East 17th Street. Offset from the
// street survey (positive east), following the returns around both
// planted islands, then the lamp and the bike dock at East 19th Street.
const boulevard=window.BroadwayCycles=(()=>{
   const nodes=[[-249.88,-2308.25],[-222.78,-2224.61],[-193.07,-2147.8],
      [-164.89,-2075.15],[-136.64,-2000.94],[-107.67,-1929.64],[-78.74,-1857.64]]
   function frame(i){
      // Frame zero begins at E 21st. The two northern blocks carry
      // southbound traffic into the two-way boulevard.
      const [x,z]=nodes[i+2],[X,Z]=nodes[i+3],a=atan2(X-x,Z-z),s=sin(a),c=cos(a)
      return {a,at:(d,u)=>[x+d*s+u*c,z+d*c-u*s]}
   }
   const pages=new Map(),paths=[[],[]],feed=[frame(-2).at(7,.3)]
   function track(i,spans,arrows){
      const {at}=frame(i),one=i<0
      for(let j=0;j<spans.length;j++){
         // Southbound riders keep right. Reverse the return path only
         // after computing both sets of joins in the same frame.
         const [d,u,w]=spans[j]
         for(let h=0;h<(one?1:2);h++){
            const p=at(d,one?u:u+S[h]*w*.25)
            if((!h&&j===spans.length-1&&i!==3)||(h&&!j&&i!==0))p.push('Z')
            const lane=one?feed:paths[h]
            lane.push(p)
         }
         if(!j)continue
         const [a,v,W]=spans[j-1],D=d-a,mid=(a+d)*.5,U=(u+v)*.5
         const [x,z]=at(mid,U),id=floor(x/160)*4096+floor(z/160)
         let page=pages.get(id)
         if(!page)pages.set(id,page=[])
         function panel(left,right,width,paint){
            const [x,z]=at(a,left),[X,Z]=at(d,right),l=hypot(X-x,Z-z)
            const skew=(left-right)/D,actual=width*D/l
            page.push([(x+X)*.5,(z+Z)*.5,15,atan2(X-x,z-Z)*1e4,l*100,actual*100,
              paint(l,actual),{miter:[skew,skew]}])
         }
         // Leave a strip of asphalt between the colour and the edge
         // lines across the short flare beyond the E 19th island.
         panel(v,u,min(W,w)-.192,(l,b)=>{
            const n=max(1,round(l/4.39)),f=[[0,0,l,b,2]]
            if(!one)for(let h=0;h<n;h++)f.push([l*((h+.5)/n-.5),0,min(l/n*.44,1.69),.109,1])
            return f
         })
         for(const h of S){
            panel(v+h*(W*.5-.052),u+h*(w*.5-.052),.113,(l,b)=>[[0,0,l,b]])
         }
         const [X,Z]=at(d,u),[A,B]=at(a,v),angle=atan2(X-A,B-Z)
         for(let mark of arrows)if(mark>a&&mark<=d){
            const f=(mark-a)/D,width=W+(w-W)*f
            for(let h of (one?[0]:S)){
               const [x,z]=at(mark,v+(u-v)*f+h*width*.25)
               page.push([x,z,15,(h<=0?angle:angle-pi)*1e4,263,108,
                  [[0,0,2.63,one?1.08:min(1.08,width*.377),0,1]]])
            }
         }
      }
   }
   // Follow the old strip by 23rd. Curve behind the Broadway light,
   // outside the paved return and west of the southbound service traffic.
   track(-2,[[18,.53],[25,2.75],[35.5,2.75],[56,-2.97],[68,-4.1],[77,-4.51]]
      .map(p=>[...p,1.62]),[28.01,46.21,71.86])
   track(-1,[[9.2,-4.55],[31,-2.41],[53,-2.11],[62,-2.23],[71.21,-3.62]]
      .map(p=>[...p,1.81]),[14.83,41.58,67.29])
   track(0,[[8.81,-4.54,2.68],[17.05,-4.54,2.68],[28,-2.07,2.68],
      [51.4,-2.07,2.68],[62.32,-4.61,2.68],[68.13,-4.61,2.68]],[12.54,39.02,65.12])
   track(1,[[9.12,-4.24,2.86],[20.53,-2.11,2.86],[56.45,-2.11,2.86],
      [67.48,-.41,2.86]],[14.3,38.51,62.66])
   track(2,[[8.94,-.182,2.061],[14.93,-.182,2.061],[24.85,-2.11,2.96],
      [64.99,-2.11,2.96]],[20.06,39.11,60.12])
   track(3,[[9.11,-2.11,3.16],[67.83,-2.11,3.16]],[14.88,38.21,62.44])
   const lines=[['Broadway S',4,paths[0]],['Broadway N',4,paths[1].reverse()]]
   // Start ambient riders after the E 23rd zebra. The user route and its
   // approach to the crossing share the same control points.
   const riders=[['Broadway S',4,feed.slice(1).concat(paths[0])],lines[1]]
   // Retire only two old lane strips, four shared arrows and their separators.
   // Keep every stop line and crossing, including the ones on the skew.
   const former=[[4,-235.83,-2273.81],[4,-201.33,-2176.77],
     [6,-175.9,-2111.86],[3,-178.71,-2110.77],[6,-151.36,-2048.26],
     [3,-155.72,-2051.2],[3,-148.92,-2033.45],[6,-140.77,-2020.43],
     [3,-122.45,-1966.02],[6,-119.66,-1967.15]]
   function replaces([x,z,t]){
      if(x< -236||x> -119||z< -2274||z> -1966)return false
      return former.some(([q,X,Z])=>t===q&&x===X&&z===Z)
   }
   function markings(id,rows){
      const page=pages.get(id)
      if(!page)return rows
      return rows.filter(r=>!replaces(r)).concat(page)
   }

   const {a,at}=frame(3),tables=[],seats=[],planters=[],objects=[],owners=new Set(),none=[]
   function item(kind,x,z,ry,len,width,extra){
      const o={x,z,ry,dx:sin(ry),dz:cos(ry),len,width,kind,...extra}
      objects.push(o)
      return o
   }
   for(const [d,u,angle,canopy,third] of [[15.45,4.33,-.117,1],[24.72,4.84,.493,0],
       [33.75,4.43,.167,2,true],[48.74,4.26,-.472,0],[59.2,4.88,.071,1]]){
      const [x,z]=at(d,u),table=tables.length
      tables.push(item('table',x,z,a+angle,.735,.735,{table,canopy}))
      for(const t of (third?[0,2.17,-2.17]:[0,pi-.143])){
          const ry=a+angle+t,r=.711+(seats.length%3)*.026
          seats.push(item('seat',x-r*sin(ry),z-r*cos(ry),ry,.467,.453,{id:seats.length,table,h:.45}))
      }
   }
   for(const d of [10.78,18.94,27.88,36.77,45.1,55.4,64.77]){
      planters.push(item('planter',...at(d,1.937+d*.015),a,.961,.961,{id:planters.length}))
   }
   // East side of the paved return above 22nd. Keep the two seats
   // along the tree line, outside the diagonal shortcut by the subway.
   const corner=frame(-2),benches=[],rests=[]
   const post=item('lamp',...corner.at(66.51,6.48),corner.a,.228,.228)
   for(const d of [64.21,68.83]){
      const [x,z]=corner.at(d,6.2),ry=corner.a-pi*.5,bench=rests.length
      rests.push(item('bench',x,z,ry,.625,1.928,{bench}))
      for(const s of S){
         const [x,z]=corner.at(d+s*.453,6.148)
         benches.push({x,z,ry,h:.458,bench,id:benches.length})
      }
   }
   // A prepared district can remain cached and invisible. Only admit
   // its fixtures while a complete near group belongs to the live scene.
   function register(k){
      const g=k.parent
      if(!g?.addEventListener||!k.scene)return
      const add=()=>owners.add(g),release=()=>owners.delete(g)
      g.addEventListener('added',add)
      g.addEventListener('removed',release)
      if(g.parent)add()
      k.onStageCancel?.(()=>{
         release()
         g.removeEventListener('added',add)
         g.removeEventListener('removed',release)
      })
   }
   function active(){
      for(const g of owners){
         let p=g
         while(p?.visible){if(p.isScene)return true;p=p.parent}
      }
      return false
   }
   function touches(o,x,z,r){
      const a=x-o.x,b=z-o.z
      if(abs(a)>r+1||abs(b)>r+1)return false
      const u=max(0,abs(a*o.dx+b*o.dz)-o.len*.5),v=max(0,abs(b*o.dx-a*o.dz)-o.width*.5)
      return u*u+v*v<=r*r
   }
   function nearby(x,z,r){
      return abs(x+90)<=r+14&&abs(z+1895)<=r+30||abs(x+223)<=r+4&&abs(z+2247)<=r+5
   }
   function boxes(x,z,r=18){
      if(!nearby(x,z,r)||!active())return none
      return objects.filter(o=>touches(o,x,z,r))
   }
   function blocked(x,z){
      if(!nearby(x,z,0)||!active())return false
      for(const o of objects)if(touches(o,x,z,.147))return true
      return false
   }
   return {a,at,frame,feed,lines,riders,markings,replaces,tables,seats,planters,rests,benches,post,boxes,blocked,register,active}
})()
function init(k,b){
   window.CityDoorCut?.(k,b,this,[{id:1016162,trim:0x322f33}])
   const grade=k.height?.(Ox,Oz)??12.6
   for(const p of stores){
      const row={...p,y:grade+p.lift,base:grade}
      p.walls=window.CityShopRooms?.walls(row)||[]
      ;(k.landmarkRetail??=[]).push(row)
   }
}
const storeWalls=stores.map(p=>{
   const q=footprints[p.id],poly=[]
   for(let j=0;j<q.length/2;j++){
      if(p.i>p.jEnd&&j>p.jEnd&&j<p.i)continue
      poly.push([q[j*2]-Ox,q[j*2+1]-Oz])
      if(j===p.jEnd){
          let a=p.w/2
          for(let [u,v] of [[a,0],[a,-p.depth],[-a,-p.depth],[-a,0]])
             poly.push([p.x+u*p.c+v*p.s-Ox,p.z-u*p.s+v*p.c-Oz])
      }
   }
   return poly
})
// Raised planting leaves both subway stairs and the 5 E 22nd
// approach free. Each tray follows its own measured wall face.
// Dimensions are the outer coping, including the return to the brick.
const greenBeds=[
 [19,-3.574,1.471,1.716,2.289],[19,3.571,1.47,1.717,2.291],
 [41,0,.637,2.118,.872],[47,0,.632,1.977,.861],
 [35,.012,.657,2.214,.914]
]
for(let [i,u,v,w,d] of greenBeds){
   const p=footprints[1016304],A=p[2*i],B=p[2*i+1],C=p[2*i-2],D=p[2*i-1]
   const ry=-atan2(D-B,C-A),c=cos(ry),s=sin(ry)
   storeWalls.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
      const x=u+a*w*.5,z=v+b*d*.5
      return [(A+C)*.5-Ox+x*c+z*s,(B+D)*.5-Oz+z*c-x*s]
   }))
}
function insideStore(x,z){
   for(const p of stores){
      let dx=x-p.x,dz=z-p.z
      if(abs(dx)>14||abs(dz)>14)continue
      const u=dx*p.c-dz*p.s,v=dx*p.s+dz*p.c
      if(v< -p.depth||v>p.gap+.2||abs(u)>p.w*.5)continue
      return {p,u,v}
   }
}


function walk(x,z){
   const q=insideStore(x+Ox,z+Oz)
   return q&&(q.v<.04||abs(q.u)<.84)?q.p.lift:null
}
function block(x,z,y){
   if(y<4.77&&boulevard.blocked(x+Ox,z+Oz))return true
   const shop=insideStore(x+Ox,z+Oz)
   if(!shop||y>=5)return false
   const {p,u,v}=shop
   if(v>-.22)return v<.179&&abs(u)>.539
   if(abs(u)>p.w*.5-.19||v<.21-p.depth)return true
   return p.walls?.some(([a,b,c,d])=>u>a-.162&&u<c+.162&&v>b-.162&&v<d+.162)||false
}
const signs=['Harry Potter   N E W   Y O R K','B A R L U M E','cha cha matcha','JOE & THE JUICE',
  'G U M P T I O N   coffee','9 3 6    B R O A D W A Y','M O T E K','LE PAIN QUOTIDIEN',
  '9 1 2   B R O A D W A Y','M A S S A R A','SOCIETY   BILLIARDS','A Q U A','Design Within Reach',
  'V A L L E Y','E A R T H B A R','B A L L E T   T E C H','BARI   BODEGA','abc  carpet & home',
  'A B C   K I T C H E N','R O S A   M E X I C A N O','8 8 9    B R O A D W A Y','8 7 4   B R O A D W A Y',
  '9 1 5    B R O A D W A Y','American Ballet Theatre','8 8 1   B R O A D W A Y','9 2 7','9 3 1','9 3 3',
  '9 2 6','F L A T I R O N','9 0 9','9 1 1']
const back=[0x211919,0x752e25,0xe8a7af,0x211e1f,0x2d3738,0x313234,0x455240,0x524031,
  0x3c3933,0x563527,0x0f2528,0x223437,0x222223,0x163457,0x31514e,0x1f1e25,0x76332a,0x5e302e,
  0x212323,0x982b31,0x533729,0x372f2b,0x473b34,0x1f2022,0x242222]
// Repeat one room behind two to four adjoining panes. The numbered
// entrances without a recorded business remain lobbies or showrooms.
const alcove=new Set([0,1,4,6,7,9,11,12,14,15,16,17,18,19,23])
const program=[21,3,0,0,0,10,3,1,10,3,5,3,27,30,0,10,6,27,3,3,10,10,10,10,27,10,8,21,10,10,8,10]
function tenancy(key,seed){
   if(key===4||key===14)return {j:9}
   if(key===16)return {j:0}
   if(key===2||key===3)return {j:15}
   return {salon:program[key]??[10,10,21,27,8,10,15,10][seed%8]}
}
// Three columns of the original display sheet carry retail artwork.
// The first column remains available to standalone model viewers.
function broadwayPrint(g,f,slot,r){
   const cream='#ffefd1',red='#b12c29',navy='#183451',dark='#17222b',fern='#29554c',gold='#edb248'
   function oval(x,y,u,v,c,a=0){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,u,v,a,0,pi*2);g.fill()
   }
   function line(x,y,X,Y,t,c){
      g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
   }
   function frame(x,y,w,h,t,c){g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)}
   function label(str,x,y,w,h,c,font='Georgia'){
      g.fillStyle=c;g.textBaseline='middle';g.textAlign='center';g.font='600 '+h+'px '+font;g.fillText(str,x,y,w)
   }
   if(slot<4){
      const base=[0,'#923134','#164b5f','#d4a65f'][slot]
      const stripe=[0,navy,'#903c29','#564036'][slot]
      f(0,0,256,256,base)
      for(let q of [4,18,23])frame(q,q,256-2*q,256-2*q,q===18?3:5,q===4?cream:stripe)
      for(let side of [-1,1]){
         for(let n=0;n<17;n++){
            const u=26+n*12.8,v=128+side*116
            oval(u,v,3.8,2.6,n%2?gold:cream,.456)
            oval(v,u,2.6,3.8,n%2?gold:cream,-.456)
         }
      }
      const lozenge=(x,y,w,h,c)=>{
         g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y+h);g.lineTo(x+w,y);g.lineTo(x,y-h);g.fillStyle=c;g.fill()
      }
      for(let i=0;i<7;i++)for(let j=0;j<10;j++){
         const x=39+29.5*i,y=38+20*j
         lozenge(x,y,10,8,(i+j)%2?stripe:'#dd965c')
         lozenge(x,y,4,3,cream)
      }
      const positions=slot===2?[86,170]:slot===3?[66,128,190]:[128]
      for(const y of positions){
         const scale=slot===2?.596:slot===3?.423:1
         for(let i=0;i<5;i++)lozenge(128,y,(90-16*i)*scale,(63-11*i)*scale,[stripe,cream,base,gold,stripe][i])
      }
      for(let x=0;x<256;x+=3)f(x,0,.7,256,'#fff8ef4e')
      for(let y=0;y<256;y+=2)f(0,y,256,.5,'#20082055')
      return
   }
   if(slot===5){
      // Three trays in the existing print sheet. Separate cuts for
      // batards, croissants and round flour-dusted loaves.
      f(0,0,256,256,'#522b16')
      for(let i=0;i<3;i++){
         const n=5-i
         for(let j=0;j<n;j++){
            const x=(j+.5)*256/n,y=45+i*85+(r()-.5)*5
            if(i===1){
               for(let s of S)for(let p=0;p<5;p++){
                  const a=x+s*(23-p*5),b=y+14-7*p
                  oval(a,b,8+p,11+p*2,'#904017',s*(.26+p*.1))
                  oval(a-1,b-3,6+p,9+p*2,p%2?'#ffbb47':'#f2942d',s*(.26+p*.1))
                  oval(a-2,b-6,4,6+p,'#f8ce78',s*(.26+p*.1))
               }
               continue
            }
            for(let p=0;p<4;p++)oval(x-p*.59,y-p*1.85,23+i*7.15-p*2.59,32-p*2.11,
                 ['#421e0e','#975021','#d58338',i?'#eab46e':'#f3b563'][p],.331)
            for(let q=-1;q<=1;q++){
               const d=y+15*q
               line(x-15-q*4,d-10,x+7+i*4-q*4,d-2,5,'#aa541b')
               line(x-15-q*4,d-13,x+7+i*4-q*4,d-5,3.4,'#fae0a5')
            }
            if(i===2)for(let t=0;t<68;t++)f(x-22+42*r(),y-21+r()*26,1.6,1.6,'#fff8ea8a')
         }
         f(0,81+i*85,256,4,'#8b4f25');f(0,81+i*85,256,1.4,'#f3c585')
      }
      return
   }
   if(slot===6){
      f(0,0,256,256,'#174e4a');frame(10,10,236,236,3,cream)
      label('FRESH ROAST',128,47,208,28,cream)
      oval(128,125,64,56,gold)
      for(let s of [-1,1]){
         const x=128+s*21
         oval(x,123,18,31,dark,.443);line(x+12,96,x-11,148,3,cream)
      }
      label('WHOLE BEAN',128,205,174,20,cream,'Arial')
      label('250 g',128,226,98,14,cream,'Arial')
      return
   }
   if(slot===7){
      f(0,0,256,256,'#13212b')
      const palette=[red,'#1b6f53','#f8862c','#236197','#9e2936',gold,'#4689ad','#75293e']
      for(let i=0;i<4;i++){
         for(let j=0;j<12;j++){
            const x=4+j*20.8,y=2+i*63,c=palette[(floor(j/2)+i*3)%8]
            f(x+1,y+16,18,42,c);f(x+3,y+13,14,5,c);f(x+6,y+6,8,9,c)
            f(x+5,y+4,10,6,i%2?cream:gold)
            oval(x+10,y+37,8,11,cream)
            f(x+4,y+34,12,5,c);f(x+3,y+17,2,37,'#fffade69')
         }
         f(0,59+i*63,256,4,'#c8d4c7')
         for(let j=0;j<6;j++)f(j*41.5+14,58+i*63,21,4,gold)
      }
      return
   }
   if(slot<12){
      const chalk=slot===9,green=slot===11,ink=chalk||green?cream:dark
      f(0,0,256,256,chalk?dark:green?fern:cream)
      frame(8,8,240,240,2.6,chalk?cream:gold)
      const menu=chalk?['DELI','Breakfast roll','Turkey club','Hot pastrami','Chicken torta']:
         green?['BLENDS','Green apple','Ginger citrus','Strawberry','Cacao & banana']:
         ['DINNER','Seasonal salad','Daily special','Fresh catch','Dessert']
      label(menu[0],128,43,201,37,ink)
      for(let q of [73,209])line(24,q,232,q,2,gold)
      for(let j=0;j<4;j++)label(menu[j+1],128,96+29*j,186,20,ink)
      label('B R O A D W A Y',128,229,181,13,ink,'Arial')
      return
   }
   if(slot===13){
      f(0,0,256,256,'#975429')
      for(let y=0;y<256;y+=3)f(0,y,256,r()*3,r()<.51?'#f8ceb343':'#4c2a2149')
      for(let j=0;j<22;j++)oval(r()*256,r()*256,18+r()*62,1+r()*3,'#61381a41')
   }else if(slot===14){
      const palette=[red,fern,'#d99952','#804634','#501d2b','#437391','#e4c07d']
      f(0,0,256,256,'#241516')
      for(let j=0;j<3;j++){
         const y=82+j*83
         for(let i=0,x=2;x<253;i++){
            const w=8+r()*15,h=47+r()*33,c=palette[floor(r()*7)]
            f(x,y-h,w-1,h,c);f(x+2,y-h,2,h,'#fffbea55')
            if(i%3!==1)for(let t of [4,8,h-7])f(x+2,y-h+t,w-5,2,cream)
            for(let t=0;t<4;t++)f(x+w*.39,y-h+15+t*4,w*.2,2.1,gold)
            x+=w
         }
         f(0,y,256,4,'#c08348')
      }
   }else{
      f(0,0,256,256,'#24304c')
      for(let i of [-1,1]){
         line(128+i*37,97,128-i*41,47,4,'#faa49c')
         line(128-i*41,47,128+i*23,17,4,'#f5c7bf')
         oval(128+i*37,126,27,61,'#f0a595',-.343*i)
         oval(128+i*43,110,21,43,'#5a2941',-.343*i)
         for(let j of [-1,1])line(128+i*46+j*18,91,128+i*31-j*18,133,4,'#ffd3c9')
      }
      label('B A L L E T',128,216,203,34,cream)
   }
}
// Detail shared between the balcony metalwork and the lower streetfront.
// Use the same sheet for the street across 23rd and the close pass.
// The balcony rails have four alignments of slate, bronzed fins and
// sunlit handrail. Their slab, sides, front and overhang remain solid.
function greenMap(g,w,h,f,r,noise){
   const ivory='#fff6d9',jet='#262729',ash='#918982',mint='#8fd0ae',teal='#006553'
   const emerald='#007763',cobalt='#174278',sky='#38669b',cream='#eee6cf'
   function rect(x,y,w,h,c,draw){
     g.save();g.translate(x,y)
     g.beginPath();g.rect(0,0,w,h);g.clip();f(0,0,w,h,c)
     draw(w,h);g.restore()
   }
   function text(s,x,y,h,w,c,font='Arial',weight=700){
     g.fillStyle=c;g.font=weight+' '+h+'px '+font
     g.textAlign='center';g.textBaseline='middle'
     g.fillText(s,x,y,w)
   }
   function line(x,y,X,Y,d,c){
     g.strokeStyle=c;g.lineWidth=d
     g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
   }
   for(let j=0;j<4;j++)rect(j*256,0,256,128,'#574e45',()=>{
      const face=['#604f44','#58493e','#55473d','#4b423b'][j],n=j%2===0?4:3
      f(0,8,256,117,face)
      for(let l=0;l<n;l++){
         const x=256*l/n,d=256/n
         const pane=g.createLinearGradient(0,6,0,125)
         pane.addColorStop(0,'#26272b')
         pane.addColorStop(.13,j<1?'#6b7278':'#746e67')
         pane.addColorStop(1,l===2?'#27292e':'#363435')
         f(x+2,8,d-4,115,pane)
         if(r()>.38)f(x+11,22,d-17,66,'rgba(30,28,25,.41)')
         for(let a=0;a<3;a++){
            const u=x+9+r()*(d-23)
            f(u,10,2+r()*12,96,'#c9d6d817')
         }
         for(let i=0;i<6;i++)f(x+3+i*(d-4)/6,12,1.14,105,'#19171a3b')
         f(x,6,4,118,jet);f(x,8,.94,116,'#b49e87')
         f(x+1.38,91,1.7,15,ash)
      }
      f(253,7,3,115,jet)
      f(0,0,256,8,'#c4b7a5');f(0,5,256,4,'#3a3632')
      f(0,11,256,2,'#c9c0b065');f(0,114,256,14,'#231f22')
      f(0,114,256,2,'#8c7e70');f(0,125,256,3,'#786f63')
   })
   // Leasing graphics occupy the old bank's transoms. Neither the
   // decorative tile nor the contact panel advertises a phone number.
   rect(0,128,640,100,emerald,()=>{
      f(0,90,640,10,'#025944')
      text('950 BROADWAY',320,52,75,592,ivory)
   })
   rect(640,128,384,100,teal,()=>{
      text('RETAIL FOR LEASE',192,45,48,352,ivory)
      text('B R O A D W A Y   •   E A S T   2 3 R D',192,77,15,355,mint)
   })
   rect(0,228,256,284,sky,()=>{
      // Abstract neighbourhood plan over a cyan blue ground.
      for(let i=-5;i<=6;i++)line(-64,i*57,325,150+i*57,7,'#568ab6')
      for(let i=-2;i<=5;i++)line(91*i,-6,91*i-117,296,9,'#568ab6')
      line(279,266,-13,15,13,'#568ab6')
      f(18,24,220,8,ivory)
      text('950',122,93,132,210,ivory)
      text('BROADWAY',126,164,44,208,ivory)
      f(21,191,213,2,ivory)
      text('AT 23RD STREET',128,219,25,221,ivory)
      text('F L A T I R O N',128,252,16,208,ivory)
   })
   rect(256,228,180,284,cobalt,()=>{
      f(0,2,180,38,'#255c93')
      text('9 5 0',90,24,22,157,cream)
      text('RETAIL',90,84,42,159,ivory)
      text('SPACE',90,125,42,159,ivory)
      f(16,159,148,2,mint)
      text('AVAILABLE',90,185,23,157,ivory)
      text('3,425 SQ FT',90,217,20,158,ivory)
      f(70,249,40,5,mint)
   })
   rect(436,228,200,284,'#c9c5bd',()=>{
      for(let j=0;j<33;j++){
         const y=5+8.3*j
         f(0,y,200,1.7,'#656261');f(0,y+3,200,2.1,'#f1e6da')
         if(j>2)f(j%2?12:180,y,6,1.8,'#3d3627')
      }
      f(0,2,200,12,'#5e5147')
      for(let u of [5,190])f(u,19,3,259,'#736f69')
      f(22,18,62,48,'#58544b');f(25,21,56,42,'#efe1c2')
      text('NOTICE',53,32,12,50,'#892317')
      for(let i=0;i<4;i++)f(30,43+4*i,i%2?34:46,1.6,'#64574c')
   })
   rect(636,228,388,72,'#4c4741',()=>{
      text('MADISON GREEN',194,38,41,363,ivory,'Georgia',500)
   })
   rect(636,300,86,108,'#53514d',()=>text('5',43,59,95,60,ivory,'Georgia',500))
   rect(722,300,135,108,'#3e3731',()=>text('950',67,58,64,119,ivory))
   rect(857,300,167,108,'#d8d1bd',()=>{
      f(4,5,159,98,'#575248')
      text('5 EAST',83,33,32,148,ivory,'Georgia')
      text('22ND STREET',83,73,18,148,cream,'Georgia')
   })
   rect(636,408,388,104,'#5d574f',()=>{
      // Punched ventilation grille. Small jambs break up its long run.
      for(let j=4;j<103;j+=6){
         f(0,j,388,4,'#1c191a');f(0,j+5,388,1,'#958875')
      }
      for(let j=0;j<=6;j++)f(64*j,2,4,100,j===6?'#9e9384':'#7e7466')
   })
   noise(9)
}
function materials(k,near,far){
 const m=k.shared.ladiesMile||={},T=k.T,queue=k.phases||(fn=>fn())
 // A repeating map carries both the daylight painting and a transmission
 // mask in alpha. The sash bars and trim overwrite that mask as they are
 // painted, so the arched openings cast the right silhouette at any zoom.
 function loftLights(mat,iron){
    if(!k.night?.emission)return
    mat.customProgramCacheKey=()=> 'Broadway loft windows 1'
    mat.onBeforeCompile=s=>{
       k.night.emission(s)
       s.uniforms.bwayDensity={value:iron?1:8}
       const vars='uniform float bwayDensity;\n'
       s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
          if(nxCycle.x>0.){
             vec2 grid=vMapUv*bwayDensity;
             vec2 lot=floor(grid/64.);
             vec2 cell=grid-64.*lot;
             vec2 size=fwidth(grid);
             if(bwayDensity<2.)size*=vec2(6.095,4.);
             vec3 light=nxTenancy(cell,dot(lot,vec2(1.,32.)),.673,size);
             float opening=clamp((1.-diffuseColor.a)*1.708,0.,1.);
             float transmission=.89-.39*smoothstep(.073,.39,diffuseColor.r);
             outgoingLight+=light*(opening*transmission);
          }
          #include <opaque_fragment>`)
    }
 }
 function tex(id,w,h,draw,opts={},scale=1){
   if(m[id])return
   queue(function loftTexture(){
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
   },true)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/scale,1/scale)
   m[id]=new T.MeshStandardMaterial({map,roughness:.8,...opts})
    if(id==='iron'||id.startsWith('tier'))loftLights(m[id],id==='iron')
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
        g.globalCompositeOperation='destination-out'
        f(X+4,Y+3,W-7,D-6,'rgba(0,0,0,.59)')
        g.globalCompositeOperation='source-over'
       f(X,Y,W,5,'#14191b75');f(X,Y+D*.47,W,2.4,'#262621');f(X,Y+D*.47,W,1,'#757a76')
       if(type===2){f(X,Y+D,W,37,'#888b8a');f(X,Y+D,W,2,'#6b716f');f(X+W*.5,Y,1.8,D,'#3e4a4d')}
       else{f(X-3,Y+D+3,W+7,4,'#19181455');f(X-3,Y+D+1,W+6,3,'#c7c5c1');f(X-3,Y+D,W+6,1,'#fff')}
     }
   }
 },{vertexColors:true})
 if(!far)tex('green',1024,512,greenMap,{roughness:.53,vertexColors:true})
 if(!near)return m
 // At the projecting cornices each tooth used to occupy an individual
 // front plane. Keep its offset and open gap in one repeating cutout.
 tex('teeth',64,32,(g,w,h,f)=>{
    f(20.5,0,23,16,'#fffcf6')
    f(20.5,0,2,16,'#eae3d4')
    f(40.5,0,3,16,'#b4ab9c')
    f(20.5,14,23,2,'#d4cdbf')
    // One spindle on the second row. Side highlights stay aligned with
    // the baluster when the rail follows a diagonal façade.
    f(26.25,16,11.5,16,'#fffdfa')
    f(34.25,16,3.5,16,'#c7c0b4')
 },{vertexColors:true,alphaTest:.41})
 tex('blocks',512,512,(g,w,h,f,r,noise)=>{
   f(0,0,w,h,'#86827f')
   for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
     const x=i*128+65*(j%2),y=j*64,v=231+floor(r()*21)
     f(x,y,127,63,'rgb('+v+','+v+','+v+')');f(x,y+1,127,1,'#fff')
     for(let a=0;a<7;a++)f(x+r()*115,y+40,6*r(),24,'#604d3906')
   }noise(22)
 },{vertexColors:true},5.1)

 // Keep the old shop sheet's dimensions. Three cells per row now carry
 // merchandise on the actual counter faces and hanging objects.
 tex('glazing',1024,1024,(g,w,h,f,r,noise)=>{
   const cloth=['#983e2a','#e3d7ba','#ca7747','#e2bc67','#718077','#b9746a','#466273','#eee9d5']
   for(let i=0;i<16;i++){
      let n=floor(i/4)
      g.save();g.translate((i%4)*256,n*256);g.beginPath();g.rect(0,0,256,256);g.clip()
      if(i%4){broadwayPrint(g,f,i,k.rng(895043+i));g.restore();continue}
      const L=g.createLinearGradient(0,0,0,256)
      L.addColorStop(0,'#171718');L.addColorStop(.28,n>1?'#553926':'#26201d')
      L.addColorStop(.72,n>1?'#91603d':'#524532');L.addColorStop(1,'#1b1511')
      f(0,0,256,256,L); f(0,158,256,86,'#2119196f')
      for(let k=0;k<7;k++){
         let x=18+32*k+r()*16,y=21+r()*61
         f(x,0,1.3,y,'#15100d')
         const glow=g.createRadialGradient(x,y,1,x,y,38)
         glow.addColorStop(0,'#fff5cd');glow.addColorStop(.16,'#ffac4729');glow.addColorStop(1,'#f4740c00')
         f(x-38,y-38,76,76,glow);f(x-3,y-3,7,5,'#ffe9c4')
      }
      for(let k=0;k<4;k++){
         let x=(k-1)*82+r()*32+32,y=87+r()*20
         f(x,y,71,101,'#2117117e');f(x,y,1.8,101,'#150c0a')
         for(let l=0;l<5;l++){
            for(let j=0;j<9;j++)f(x+j*7+4,y+l*19+4+r()*8,3+r()*3,8+r()*7,cloth[floor(r()*8)]+'74')
            f(x,y+l*19+18,71,3.6,'#38261f')
         }
      }
      if(n===1){
        f(22,133,192,65,'#3f372f');f(22,133,192,2,'#b59c7a')
        for(let a=0;a<22;a++)f(25+a*8,136,3,52,'#6e5b45')
        f(102,118,27,15,'#292522');f(162,121,24,11,'#c79c54')
        for(let a=0;a<3;a++){
          const x=a*86+21
          f(x+15,174,4,53,'#1b1614'); f(x,171,37,5.2,'#aa7750')
          f(x+7,166,5,6,'#cac19c');f(x+18,159,3.6,12,'#5c734c')
        }
      }else if(n===2){
        for(let k=0;k<4;k++){
          const w=46+r()*24,x=k*65-9,y=118+r()*51
          const c=cloth[floor(r()*8)]
          f(x+3,y+3,w,213-y,'#130e0c');f(x,y,w,213-y,c)
          for(let u=0;u<5;u++){f(x+2,y+3+u*3,w-4,1.1,'#16151392');f(x+2,210-u*3,w-4,1,'#29160f97')}
          for(let l=1;l<=w-2;l+=4)f(x+l,y+2,2,211-y,'#3f25151f')
        }
      }else if(n===3){
        g.fillStyle='#3b2f25'
        for(let j=0;j<3;j++){
           let x=38+86*j
           g.fillRect(x-31,193,63,21);g.fillRect(x-1,68,2,125)
           g.fillStyle=cloth[i%4+j]
           g.beginPath();for(let [u,v] of [[-7,0],[-22,7],[-31,56],[-23,57],[-15,27],[-19,72],[20,72],[15,27],[23,57],[31,56],[22,7],[7,0]])g.lineTo(x+u,92+v)
           g.closePath();g.fill()
           f(x,96,2,64,'#15161538');f(x-12,104,3,53,'#ffeeca3e')
        }
      }
      const shade=g.createLinearGradient(0,0,256,0)
      shade.addColorStop(0,'#0a0b117f');shade.addColorStop(.05,'#39414f33');shade.addColorStop(.37,'#10182114');shade.addColorStop(1,'#11100c53')
      f(0,0,256,256,shade)
      for(let x of [0,84,170,253]){f(x,0,3,256,'#161717');f(x+3,0,1,256,'#988876')}
      f(0,47,256,3,'#272724'); f(0,51,256,.84,'#aeafae'); f(0,243,256,13,'#191712')
      g.restore()
   }noise(8)
 })
 if(!m.display)queue(function showcase(){
    if(m.display)return
    m.glazing.emissiveMap=m.glazing.map
    m.glazing.emissive.set(0x857562)
    m.glazing.name='Broadway · print and cloth'
    k.night?.tint(m.glazing,'store',.51)
    const glass=k.finish('shopglass')
    m.cover=glass.clone()
    m.cover.onBeforeCompile=glass.onBeforeCompile
    m.cover.customProgramCacheKey=glass.customProgramCacheKey
    m.cover.transparent=true;m.cover.depthWrite=false;m.cover.opacity=.132
    m.cover.userData.noShadow=true
    m.lamp=new T.MeshBasicMaterial({color:0xffdda2})
    m.lamp.userData.noShadow=true
    m.display=new T.MeshBasicMaterial({map:m.glazing.map})
    m.display.customProgramCacheKey=()=> 'Broadway shopfronts v1'
    m.display.onBeforeCompile=q=>{
      q.vertexShader='varying vec3 shopRay; varying vec3 shopN;\n'+q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n shopRay=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;shopN=mat3(modelMatrix)*normal;')
      q.fragmentShader='varying vec3 shopRay; varying vec3 shopN;\n'+q.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 R=normalize(shopRay),N=normalize(shopN);
        float facing=abs(dot(R,N));
        vec3 d=reflect(R,N);
        vec2 p=vec2(dot(d.xz,vec2(N.z,-N.x))*7.3,d.y*5.4);
        vec2 frame=abs(fract(p)-.5);
        float lite=(1.-smoothstep(.29,.34,frame.x))*(1.-smoothstep(.33,.41,frame.y));
        vec3 street=mix(vec3(.276,.245,.217),vec3(.044,.075,.09),lite);
        street=mix(street,vec3(.39,.56,.72),smoothstep(.36,.59,d.y+.14*sin(d.x*16.)));
        street*=mix(.25,1.,smoothstep(-.078,.049,d.y+.012));
        diffuseColor.rgb=mix(diffuseColor.rgb,street,.135+.43*pow(1.-facing,2.));
      `)
    }
 })
 tex('wall',512,512,(g,w,h,f,r,noise)=>{
    f(0,0,w,h,'#bfb6ab')
    for(let i=0;i<32;i++){
       let x=(i%2)*24
       for(let j=-1;j<11;j++){
          const W=512/11,X=x+j*W,Y=i*16,t=floor(193+r()*62)
          f(X,Y,W-1.43,14.33,'rgb('+t+','+t+','+t+')')
          f(X,Y+.1,W-2.8,1.01,'#ffffff4a')
          f(X,Y+13.1,W-1.4,1.41,'#180d0c52')
          for(let a=0;a<9;a++)f(X+r()*40,Y+r()*14,r()*9,1.81,'#4520101c')
       }
    }noise(25)
 },{vertexColors:true},2.64)

 tex('labels',1024,1024,(g,w,h,f)=>{
    signs.forEach((s,i)=>{
       const x=i%2*512,y=floor(i/2)*56
       f(x,y,512,56,'#'+(back[i]||iron).toString(16).padStart(6,'0'))
       g.save();g.translate(x+256,y+29)
       g.fillStyle=i===2?'#276446':[0,1,7,9,18,20].includes(i)?'#eacd87':'#f5f0e3'
       g.textAlign='center';g.textBaseline='middle'
       g.font=([7,9,0,1,6,17,20,23].includes(i)?'48px Georgia':'bold 41px Arial')
       g.fillText(s,0,0,468)
       g.restore()
       f(x+6,y+2,500,1.5,'#e6d2aa5a');f(x+6,y+52,500,1.5,'#ccb49180')
    })
    for(let i=0;i<2;i++){
       const green='#14634e',white='#faf7e8'
       g.save();g.translate(256*i,896)
       f(0,0,256,128,green)
       g.strokeStyle=white;g.lineWidth=2;g.strokeRect(7,9,242,111)
       g.textBaseline='middle';g.textAlign='center';g.fillStyle=white
       g.font='bold 17px Arial';g.fillText('B R O A D W A Y',128,32,194)
       g.font='bold 25px Arial';g.fillText(i?'Flatiron':'Union Square',111,82,162)
       f(23,50,210,2,white);f(211,69,6,34,white)
       g.beginPath();g.moveTo(200,79);g.lineTo(214,64);g.lineTo(228,79);g.lineWidth=6;g.stroke()
       g.restore()
    }
 })
 if(!m.lit)queue(function signLighting(){
    k.night?.tint(m.labels,'sign',.92)
    m.lit=true
 })
 // Arcaded iron, paired display sash, trabeated loft and mansard lights.
 // Paint only the transmission of each furnished room. The glare,
 // timber sash and reflections keep their original daylight colours.
 // The six casement variants repeat in the existing atlas, with the
 // weight and position of their blinds taken from the visible painting.
 function ironMask(g,f,i,x,w,drop){
   const style=i%6,left=x,right=x+w,floor=204,crown=37
   g.save()
   g.globalCompositeOperation='destination-out'
   f(left,crown,w,floor-crown,'rgba(0,0,0,.086)')
   if(style===2||style===4){
     // A drawn side panel stops precisely at the center mullion.
     g.beginPath()
     g.rect(style===2?left:85,crown,w*.5,floor-crown)
     g.clip()
   }
   if(style===0||style===3||style===5){
     const a=w*(style===5?.176:.236),b=style===3?w*.034:a*.757
     const center=(floor+crown)*.54
     const cloth=g.createLinearGradient(left,0,right,0)
     for(let n=0;n<=28;n++)cloth.addColorStop(n/28,n%2?'rgba(0,0,0,.194)':'rgba(0,0,0,.038)')
     f(left,crown,w,floor-crown,cloth)
     g.beginPath()
     g.moveTo(left+a,crown)
     g.quadraticCurveTo(left+a*.095,center,left+a*.66,floor)
     g.lineTo(right-b*.632,floor)
     g.quadraticCurveTo(right-b*.157,center,right-b,crown)
     g.closePath()
     g.clip()
   }
   if(drop>crown){
     f(left,crown,w,drop-crown,'rgba(0,0,0,.243)')
     for(let y=38;y<drop-2;y+=4)f(left,y,w,1,'rgba(0,0,0,.113)')
     // Slight slope of the bottom rail, against the horizontal sash.
     const angle=style%2?2.1:-1.9
     g.beginPath()
     g.moveTo(left,drop+angle)
     g.lineTo(right,drop-angle)
     g.lineTo(right,floor)
     g.lineTo(left,floor)
     g.closePath()
     g.clip()
   }
   if(style===1||style===5){
     // Silhouettes of a credenza and book stack above the low sill.
     const x=left+w*(style===1?.066:.535)
     g.beginPath()
     g.rect(left,crown,w,floor-crown)
     g.rect(x,floor-19,w*.392,19)
     g.rect(x+w*.109,floor-26,w*.134,7)
     g.clip('evenodd')
   }
   const pool=g.createLinearGradient(0,crown,0,floor)
   pool.addColorStop(0,'rgba(0,0,0,.41)')
   pool.addColorStop(.34,'rgba(0,0,0,.586)')
   pool.addColorStop(.72,'rgba(0,0,0,.468)')
   pool.addColorStop(1,'rgba(0,0,0,.177)')
   f(left,crown,w,floor-crown,pool)
   g.restore()
 }
 // Ornament is drawn into a single original atlas below projecting geometry.
 tex('iron',1024,1024,(g,w,h,f,r,noise)=>{
    for(let i=0;i<24;i++){
       const mode=floor(i/6),X=(i%6)*170
       g.save();g.translate(X,mode*256);g.beginPath();g.rect(0,0,170,256);g.clip()
       const arch=mode===0||mode===3,pair=mode===2,slate=mode===3
       f(0,0,170,256,slate?'#51545a':'#d3cdc4')
       for(let y=0;y<256;y+=slate?9:32){
          f(0,y,170,1.33,'#38251b49');f(0,y+1.33,170,1,'#ffffff24')
          for(let x=(y%2)*6;x<170;x+=slate?13:82)f(x,y,1,slate?9:32,'#14141035')
       }
       function surround(x,y,w,h,c){
          g.beginPath();g.moveTo(x,y+h);g.lineTo(x,arch?y+48:y)
          if(arch)g.bezierCurveTo(x,y-15,x+w,y-15,x+w,y+48)
          else g.lineTo(x+w,y)
          g.lineTo(x+w,y+h);g.closePath();g.fillStyle=c;g.fill()
       }
       let t=slate?40:pair?11:24
       for(let [j,c] of [[-15,'#7b746b'],[-14,'#edece5'],[-11,'#bfbcb4'],[-8,'#fffef4'],[-4,'#857f75'],[-2,'#544e44'],[0,'#262325']]){
          if(pair&&j< -9)continue
          surround(t+j,32+j,170-2*(t+j),177-j,c)
       }
       g.save();const fill=g.createLinearGradient(0,36,0,207)
       fill.addColorStop(0,'#8192a3');fill.addColorStop(.61,'#354049');fill.addColorStop(1,'#21282b')
       surround(t+5,37,160-2*t,167,fill);g.clip()
       for(let j=0;j<3;j++){
          const x=t+43*j,y=57+j*11+r()*45;f(x,y,43,208,'#1e202575')
          for(let k=0;k<5;k++){f(x+3,y+3+k*29,13,19,'#98aec12e');f(x+21,y+3+k*29,13,19,'#98aec12e')}
       }
       let drop=0
       if(i%4!==1){
          drop=55+r()*95
          f(0,26,170,drop-26,i%3===0?'#bda47eb8':'#d5d0bc96')
          for(let k=26;k<drop;k+=4)f(0,k,170,1,'#44393244')
       }
       ironMask(g,f,i,t+5,160-2*t,drop)
       f(t,33,8,175,'#171511aa');f(t,33,140,11,'#14151963')
       if(pair)for(let j=0;j<2;j++)f(48+74*j,32,3.1,174,'#252628')
       if(arch)for(let a=-2;a<=2;a++){
          g.save();g.translate(85,85);g.rotate(a*.51);f(-1.44,-52,2.88,52,'#383936');g.restore()
       }
       for(let y of [arch?83:71,136]){f(0,y,170,4,'#222428');f(0,y,170,1,'#827e74')}
       f(82,34,6,175,'#2d3031');f(83,34,1.2,175,'#85837b')
       g.restore()
       for(const x of [0,170]){
          if(slate)continue
          f(x-13,41,26,184,'#847f76');f(x-10,39,20,184,'#dedbcf')
          for(let k=-9;k<=10;k+=4){f(x+k,44,2.1,174,'#878580');f(x+k+1.3,44,1.27,174,'#fff')}
          for(let k=0;k<6;k++)f(x-17+k,24+3*k,34-2*k,3,k%2?'#999385':'#f8f6ee')
       }
       for(let [d,c] of [[0,'#fcfaf4'],[3,'#9c968b'],[6,'#37363387']])f(t-10,209+d,190-2*t,3,c)
       f(11,221,148,22,'#ada799');f(14,223,142,19,'#fbfaf8');f(16,223,138,16,'#cdc6b9')
       for(let j=-4;j<=4;j++){
          g.save();g.translate(85+j*15,231);g.rotate(pi/4)
          f(-4,-4,9,9,'#988f83');f(-5,-5,8,8,'#faf8f5');f(-4,-4,5,5,'#c4b9a8');g.restore()
       }
       f(0,0,170,14,'#17151154');f(0,0,170,6,'#17151148');f(0,246,170,4,'#f9f6ee')
       f(0,250,170,5,'#867c73');if(arch){f(77,13,16,25,'#f1eee8');f(80,15,10,19,'#beb7a7')}
       g.restore()
    }noise(13)
 },{vertexColors:true,roughness:.63})
 return m
}
function build(k,b,lod=0){
 const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,far=lod>1,r=k.rng(1913)
 const coatings=window.CityLandmarkRoofs?.(k,lod,true)
 const tanks=new Map([[1016239,[-232,-2162,63.4,1.86]],[1016242,[-167,-2182,46.7,1.53]],
   [1016201,[-135,-2099,82.2,1.71]],[1016161,[-169,-2016,32.9,1.54]],
   [1080760,[-182,-2050,28.44,1.43]],[1016163,[-104,-2023,40.8,1.79]],
   [1080756,[-191,-1981,27.6,1.55]]])
 const m=materials(k,near,far),Y=(lo,hi)=>(lo+hi)*.5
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
 // 64 bays by 64 floors per address. Offsets are integral repeats.
 // The large sheet and the individual casement use the same cell ID.
 function loft(id,c,x,y,z,w,h,u,v,du,dv,tint,bay=0,floorNo=0){
    const chunk=c===m.iron?64:8
    face(c,x,y,z,w,h,(id&31)*chunk+bay+u,(id>>>5&31)*chunk+floorNo+v,du,dv,tint)
 }


 function stone(x,y,z,w,h,c){
    if(near)face(m.wall,x,y,z,w,h,0,0,w,h,c)
    else face(c,x,y,z,w,h)
 }
 const sign=(i,x,y,z,w,h)=>{if(near)face(m.labels,x,y,z,w,h,i%2*.5+.001,1.001-(floor(i/2)+1)*56/1024,.498,56/1024-.002)}
 function beam(x,y,X,Y,z,h,d,c){
    if(y<5){B((x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y),h,d,c,0,0,atan2(Y-y,X-x));return}
    if(X<x){[X,x]=[x,X];[Y,y]=[y,Y]}
    const f=z+d*.5,D=h*.5
    quad(c,[x,y-D,f],[X,Y-D,f],[X,Y+D,f],[x,y+D,f])
    quad(shadow,[x,y-D,z-D],[X,Y-D,z-D],[X,Y-D,f],[x,y-D,f])
 }
 const seg=(x,z,X,Z,fn)=>G(Y(x,X),0,Y(z,Z),-atan2(Z-z,X-x),()=>fn(hypot(X-x,Z-z)))
 function mass(id,points,lo,hi,c,sides,pockets){
    const p=[]
    for(let i=0;i<points.length;i+=2)p.push(new T.Vector2(points[i],points[i+1]))
    if(T.ShapeUtils.isClockWise(p))p.reverse()
    const service=lo>2&&hi-lo<7
    if(!coatings?.plate(p.map(a=>[a.x,a.y]),hi,id,{secondary:tanks.has(id),zinc:service,plant:!service})){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(a=>[a.x,hi,a.y]),3))
       g.setIndex(T.ShapeUtils.triangulateShape(p,[]).flatMap(([a,b,d])=>[a,d,b]))
       k.add(g,0x716e65)
    }
    for(let j=0;j<p.length;j++){
       const a=p[j],d=p[(j+1)%p.length],w=a.distanceTo(d)
       if(w<.01)continue
       seg(d.x,d.y,a.x,a.y,()=>{
          const lintel=pockets?.get(d.x+','+d.y)
          if(lintel){
             stone(0,Y(lo,.042),0,w,.042-lo,c)
             stone(0,Y(lintel,hi),0,w,hi-lintel,c)
          }else if(sides&&w>1.62)sides(w,lo,hi,c,d,a)
          else if(lo<2)stone(0,Y(lo,hi),0,w,hi-lo,c)
          else face(c,0,Y(lo,hi),0,w,hi-lo)
       })
    }
 }
 
 // Three-sided projections, with real shadows under the projecting shelves
 // and outward-facing soffits. Omit back faces resting against the wall.
 function band(y,w,h,d,c,x=0,b=.048){
    const l=x-w/2,r=x+w/2,lo=y-h/2,hi=y+h/2
    face(c,x,y,d,w,h)
    quad(c,[l,hi,d],[r,hi,d],[r,hi,b],[l,hi,b])
    quad(shadow,[l,lo,b],[r,lo,b],[r,lo,d],[l,lo,d])
 }
 function pier(x,y,h,d,w,c,b=.038){
    face(c,x,y,d,w,h)
    const l=x-w/2,r=x+w/2,lo=y-h*.5,hi=y+h*.5
    quad(c,[l,lo,b],[l,lo,d],[l,hi,d],[l,hi,b]);quad(c,[r,lo,d],[r,lo,b],[r,hi,b],[r,hi,d])
 }
 function cornice(y,w,h,c,d=.54){
   if(far)return
   B(0,y,.027,w+.09,h*.41,d*2,c)
   if(!near)return
   band(y+h*.252,w+.22,h*.11,d+.19,c);band(y-h*.36,w,h*.12,d*.81,c)
   face(shadow,0,y-h*.281,d*.66,w,h*.143)
   face(m.teeth,0,y-h*.26,d*.79,w,h*.164,0,.513,round(w/.51),.474,c)
 }
 // Cut the ground storey only along named, straight surveyed edges.
 // The returns splay the two ends back to the room plane, avoiding
 // overlap where two long showcases meet at an acute corner.
 function recess(x,w,lo,hi,paint){
    const a=x-w/2,b=x+w/2,d=min(.897,w*.257),z=-.734,f=.112
    quad(0x8a6442,[a,lo,f],[b,lo,f],[b-d,lo,z],[a+d,lo,z])
    quad(0xb6936c,[a,hi,z],[b,hi,z],[b,hi,f],[a,hi,f])
    quad(paint,[a,lo,f],[a+d,lo,z],[a+d,hi,z],[a,hi,f])
    quad(paint,[b-d,lo,z],[b,lo,f],[b,hi,f],[b-d,hi,z])
    face(m.cover,x,Y(lo,hi),.107,w-.033,hi-lo)
 }
 function matGlass(x,w,lo,hi,key,entry,n,j,u,seed){
    const lane=floor(4*r())
    const deep=alcove.has(key),d=w/n,depth=deep?-.734:.101
    const shift=deep?min(.897,w*.257):0
    const l=u-d*.5+(j===0?shift:0),end=u+d*.5-(j===n-1?shift:0)
    const groups=max(1,round(n/3)),lot=floor(j*groups/n)
    const first=Math.ceil(lot*n/groups),last=Math.ceil((lot+1)*n/groups)
    const A=x-w/2+first*d+(first===0?shift:0),B=x-w/2+last*d-(last===n?shift:0)
    const room={x:Y(A,B),w:B-A,h:hi,seed:seed+lot*713,entrySide:0,...tenancy(key,seed)}
    if(!window.CityShopDepth?.bay?.(k,Y(l,end),Y(lo,hi),depth,end-l,hi-lo,room,lo)){
       // Standalone viewer without the city room shader.
       const t=entry?0:key===17||key===12?2:key===26||key===30?3:lane%2
       face(m.display,Y(l,end),Y(lo,hi),depth,end-l,hi-lo,.001,(3-t)*.25+.001,.248,.248)
    }
    if(!deep||entry||end-l<1.23)return
    const mid=Y(l,end),width=min(2.37,end-l-.24),v=(j+seed)%4
    G(mid,0,0,0,()=>goods(key,j,n,width,v,hi))
 }
 // Tapered, shallow models inside the existing sills. Keep the outer
 // glass at .107 and the display floor behind the original lot line.
 function goods(key,j,n,w,v,ceiling){
    const oak=0xa1673b,walnut=0x533121,cream=0xffecc6,blue=0x27426a,orange=0xdf7721,
          tomato=0xc33924,mustard=0xe5a723,lichen=0x62794a
    const palette=[tomato,lichen,orange,blue],odd=j%2
    function print(index,x,y,z,W,H){
       face(m.glazing,x,y,z,W,H,index%4*.25+.003,(3-floor(index/4))*.25+.003,.244,.244)
    }
    function plate(x,y,z,W,H,d,c){
       band(y,W,H,z,c,x,z-d)
       const l=x-W/2,b=y-H/2,t=y+H/2,r=x+W/2
       quad(c,[l,b,z-d],[l,b,z],[l,t,z],[l,t,z-d])
       quad(c,[r,b,z],[r,b,z-d],[r,t,z-d],[r,t,z])
    }
    function stand(H,W=w,c=walnut){
       plate(0,(H+.163)/2,-.088,W,H-.16,.536,c)
       print(13,0,(H+.226)/2,-.081,W-.072,H-.286)
       plate(0,H,-.041,W+.034,.057,.612,cream)
       face(m.lamp,0,H-.078,-.069,W-.075,.027)
    }
    function lamp(x,y,z,large=false){
       const high=large?.353:.244,a=large?.255:.177,b=large?.172:.108
       const point=(i,h,d)=>[x+d*cos(i*pi/3),h,z+d*sin(i*pi/3)]
       for(let i=0;i<6;i++)quad(m.lamp,point(i+1,y,a),point(i,y,a),point(i,y+high,b),point(i+1,y+high,b))
       if(large){
          B(x,(y+.24)/2,z,.031,y-.095,.031,bronze)
          plate(x,.413,z+.148,.33,.079,.288,iron)
       }else B(x,(y+high+ceiling)/2,z,.018,ceiling-y-high,.018,bronze)
    }
    function menu(index,x,y,W,H,z=-.228){
       plate(x,y,z,W,H,.061,index===15?gold:oak)
       print(index,x,y,z+.009,W-.052,H-.055)
       for(let s of S)face(bronze,x+s*(W*.5-.043),(y+H*.5+ceiling)*.5,z-.046,.014,ceiling-y-H*.5)
    }
    function rugs(){
       const pattern=1+(j+v+1)%3,width=min(w-.106,1.662),h=j%3===1?1.581:2.197
       const y=2.947-h,n=8,slot=t=>pattern*.25+.004+t*.242
       const at=(i,t)=>[width*(i/n-.5),y+t*h-.025*sin(pi*i/n),
                   -.372+.053*cos(3*pi*i/n)+.077*(1-t)*sin(7*pi*i/n)]
       B(0,2.947,-.391,width+.184,.047,.047,bronze)
       for(let s of S)B(s*(width*.5-.078),Y(2.947,ceiling),-.395,.017,ceiling-2.947,.017,gold)
       for(let i=0;i<n;i++){
          quad(m.glazing,at(i,0),at(i+1,0),at(i+1,1),at(i,1),slot(i/n),.754,.242/n,.242)
          for(let q=0;q<2;q++){
             const [x,b,z]=at(i+(q+.5)*.5,0)
             face(cream,x,b-.034,z,.023,.106)
          }
       }
       if(h<2){
          stand(.538)
          for(let j=0;j<3;j++){
             const W=(w-.078)/3,x=(j-1)*W
             plate(x,.712,-.116,W-.051,.317,.403,palette[j])
             print(1+j,x,.712,-.106,W-.079,.267)
             face(cream,x,.707,-.096,.031,.311)
          }
       }
    }
    function chair(x,c){
       G(x,0,-.324,odd?.146:-.182,()=>{
          for(let s of S){
             for(let t of S)B(s*.199,.564,t*.167,.04,.417,.041,walnut,0,t*.167,-s*.173)
             B(s*.232,.89,.025,.045,.044,.394,walnut)
             B(s*.232,.832,.19,.033,.166,.032,walnut)
          }
          plate(0,.768,.219,.491,.127,.465,c)
          B(0,1.007,-.206,.486,.461,.118,c,0,-.163)
          B(0,1.221,-.243,.472,.047,.101,cream,0,-.163)
       })
    }
    function bakery(){
       stand(.538)
       const s=odd?-1:1,x=s*w*.143,W=w*.624,levels=j%4===2?1:2
       for(let f of S)B(x+f*(W*.5-.034),.541+.222*levels,-.536,.049,.444*levels,.049,bronze)
       for(let i=0;i<levels;i++){
          const y=.756+i*.442,t=(j+1+i)%3
          plate(x,y,-.154,W,.377,.418,oak)
          face(m.glazing,x,y+.021,-.146,W-.056,.341,.253,.503+(2-t)/12,.244,.077)
          plate(x,y-.189,-.109,W+.026,.038,.467,bronze)
          face(m.lamp,x,y+.199,-.164,W-.014,.024)
          for(let f of S)face(cream,x+f*W*.296,y-.125,-.126,.124,.061)
       }
       const u=-s*w*.321
       const W2=min(.481,w*.255),tall=levels===1
       for(let i=0;i<5;i++){
          const a=(i-2)*W2*.194,h=1.351+.08*((j+i)%3)+(tall?.253:0)
          const X=u+a*(tall?1.63:1.33),z=-.363+.119*(i%2),d=min(.062,W2*.134)
          R(u+a*.71,.884,z,X,h,z+.061,d,[mustard,0xc9782a,0xe5953c][i%3],6)
          R(X,h-.026,z+.059,X,h+.03,z+.068,d*.716,0xe6a146,5)
          for(let p=0;p<4;p++){
             const t=p*.078+.07,b=X+(u+a*.71-X)*t/(h-.884),Y=h-t,Z=z+.061*(1-t/(h-.884))+d
             quad(cream,[b-.027,Y-.021,Z],[b+.028,Y+.008,Z],[b+.028,Y+.022,Z],[b-.027,Y-.007,Z])
          }
       }
       plate(u,.776,-.092,W2,.411,.421,oak)
       for(let i=0;i<4;i++)face(gold,u,.612+.088*i,-.081,W2-.019,.028)
       if(tall)menu(6,x,1.901,.74,.772)
       else lamp(x,2.044,-.274)
    }
    if(key===0){
       if(odd&&n>3)return
       const a=min(1.736,w-.04)
       plate(0,1.329,-.413,a,1.916,.206,walnut)
       print(14,0,1.331,-.4,a-.071,1.808)
       for(let j=0;j<4;j++)plate(0,.426+.602*j,-.179,a+.043,.043,.331,oak)
       for(let i=0;i<5;i++){
          const x=(i-2)*.281
          plate(x,.926+(i%2)*.601,-.132,.221,.162,.233,palette[(v+i)%4])
          face(cream,x,.941+(i%2)*.601,-.119,.157,.026)
       }
       face(m.lamp,0,2.179,-.212,a,.043)
    }else if(key===17&&j%4!==2)rugs()
    else if(key===12||key===17){
       const a=odd?-1:1
       stand(.356,w-.096)
       chair(-a*w*.217,palette[v])
       lamp(a*w*.297,1.389,-.319,true)
       if(w>1.936)chair(.091*a,odd?mustard:0x1a6657)
    }else if(key===7||key===16&&j===0){
       if(j%3!==0||!j)bakery()
       else lamp(0,1.986,-.321)
    }else if(key===16){
       if(j===1){menu(9,0,1.574,.984,1.231);return}
       const W=min(1.474,w-.071)
       plate(0,1.323,-.39,W,1.981,.19,iron)
       print(7,0,1.346,-.377,W-.129,1.741)
       for(let j=0;j<5;j++)plate(0,.471+.436*j,-.232,W-.071,.032,.177,0xaebcc1)
       for(let t of S)face(m.lamp,t*(W*.5-.041),1.332,-.205,.036,1.817)
       B(0,1.366,-.124,.051,1.731,.035,iron)
    }else if(key===4||key===14){
       if(odd){menu(key===14?11:6,0,1.668,.821,1.017);return}
       const coffee=key===4
       stand(.911)
       for(let i=0;i<5;i++){
          const a=(i-2)*.162*w,c=palette[(v+i)%4],H=.316+.069*(i%2)
          if(coffee){
             plate(a,.948+H*.5,-.148,.231,H,.203,c)
             plate(a,.962+H,-.209,.237,.041,.094,bronze)
             print(6,a,.95+H*.457,-.135,.197,.236)
          }else{
             R(a,.946,-.186,a,.946+H,-.186,.089,c,6)
             R(a,.946+H,-.186,a,.966+H,-.186,.098,cream,6)
             B(a+.013,1.017+H,-.189,.016,.153,.016,cream,0,0,-.187)
             face(cream,a,1.093,-.095,.071,.082)
          }
       }
       lamp(0,2.135,-.377)
    }else if(key===15||key===23){
       if(j%4===0)menu(15,0,1.857,1.021,1.322)
       if(j%3===0)B(0,1.044,-.23,w,.059,.058,oak)
    }else if((j===0||j===n-1||j%3===0)){
       // Dining room sconces, standing menus and a counter at the ends.
       const x=odd?-.355:.355
       if(j===0||j===n-1)menu(10,x,1.614,.694,.983)
       if(j%3===0||n<4)lamp(-x,2.048,-.369)
       if(j%3===0){
          stand(.816,w-.168)
          for(let i=0;i<4;i++)face(gold,(i-1.5)*w*.162,.476,-.063,.029,.439)
       }
    }
 }
 function railing(x,y,z,w,c){
    for(let h of [.08,.71])face(c,x,y+h,z+.026,w,.055)
     const n=max(1,round(w/.155))
     face(m.teeth,x,y+.401,z+.012,w+.028,.667,.41,.0625,n+.18,.375,c)
 }
 function escape(x,w,y,h,n){
    if(!near)return
    for(let i=0;i<n;i++){
       let a=y+h*i+.239
       B(x,a, .61,w,.141,1.17,iron)
       railing(x,a,1.194,w,iron)
       for(let s of S){
          B(x+s*w*.5,a+.75,.67,.06,.05,1.07,iron)
          if(i===n-1)continue
          B(x+s*.311,a+h*.5,.988,.055,h,.055,iron)
       }
       if(i<n-1)for(let t=0;t<h;t+=.27)face(iron,x,a+t,.993,.624,.049)
    }
 }
 function shop(w,b,key,paint,c,active,style,address){
    const trim=style==='lord'?0x476150:back[key]||paint,columns=style==='iron'||style==='lord'||style==='arcade'||style==='brownstone'||style==='sloane'
    if(far)return
    if(!near){
       face(iron,0,b/2,.066,w,b)
       for(let j=0,n=round(w/3);j<n;j++)face(0x4c5051,(j+.5-n/2)*w/n,b*.449,.086,w/n-.24,b*.76)
       return
    }
    const lo=.16,hi=b-.72,h=hi-lo
    function display(x,W,door){
       if(W<.23)return
       let n=max(1,round(W/(columns?3.61:3)))
       const d=W/n
       const seed=(address*17+floor((x+w)*73)+17*key)>>>0
       if(alcove.has(key))recess(x,W,lo,hi,paint)
       if(key>=0&&k.night){
          const count=max(1,round(W/7.3))
          for(let i=0;i<count;i++)k.night.light(x+W*((i+.5)/count-.5),2.557,.858,
             key===15||key===23?0xc7dbff:0xffbc7a,1.103,'store')
       }
       for(let j=0;j<n;j++){
          let u=x+(j+.5-n/2)*d
          const entry=door&&j===floor(n/2)&&d>1.68
          matGlass(x,W,lo,hi,key,entry,n,j,u,seed)
          if(entry){
             for(let s of S){
                pier(u+s*.835,1.51,2.82,.16,.104,paint)
                B(u+s*.093,1.221,.217,.043,.611,.071,gold)
             }
             pier(u,1.51,2.82,.154,.068,paint)
             B(u,2.88,.14,1.751,.098,.074,paint)
          }else {
             face(shadow,u,.191,.128,d,.29);face(trim,u,.21,.13,d-.115,.17)
             if(d>2.21)face(paint,u,b*.48,.119,.059,b*.73)
          }
          if(j===0||j===n-1){
             const t=u+(j===0?-1:1)*(d*.5-.39)
             face(0xdbc59c,t,1.16,.138,.243,.314)
             for(let k=0;k<4;k++)face(iron,t,1.26-.034*k,.144,.164,.013)
          }
       }
       for(let j=0;j<=n;j++){
          let u=x+(j-n/2)*d
          const col=style==='sloane'?stoneTint:columns?c:paint,D=columns?.36:.191,W=columns?.346:.148
          // These narrow loft houses share a party line with their
          // neighbours. Seat each end jamb within its bay.
          if((address===1080766||address===1080763||address===1016225)&&(j===0||j===n))
             u+=(j===0?1:-1)*(W+.009)
          pier(u,Y(lo,hi),h,D,W,col)
          if(style==='sloane'){
             face(m.blocks,u,b*.432,D+.003,W,b*.792,0,0,W,b*.79,0xc5b6a3)
          }
          if(columns||style==='tower'){
             pier(u,.32,.577,.426,W+.157,col)
             band(hi-.16,W+.26,.247,.455,col,u)
             face(shadow,u,b*.415,D+.011,.029,b*.51)
             face(ivory,u-.043,b*.415,D+.012,.018,b*.51)
          }
       }
       face(paint,x,hi-.588,.131,W,.089)
       band(hi-.065,W,.161,.296,paint,x)
       band(.074,W,.153,.31,shadow,x)
    }
    if(active){
       const {w:W,offset:o}=active
       for(const s of S){
          const l=(w-W)/2-s*o
          if(l>.09)display(o+s*(W+l)/2,l,false)
       }
       band(Y(active.head+.052,hi),W,hi-active.head-.052,.211,trim,o)
    }else display(0,w,key>=0)
    band(b-.36,w,.734,.388,trim);band(b-.683,w,.095,.429,paint)
    if(style==='lord'&&key===13){
       for(let j of [-1,0,1]){
          const d=w/3,x=j*d
          for(let a=0;a<12;a++){
             const p=a*pi/12,q=(a+1)*pi/12
             beam(x+.49*d*cos(p),3.63+.82*sin(p),x+.49*d*cos(q),3.63+.82*sin(q),.487,.132,.118,ivory)
          }
          for(let a of [-1,1])B(x+a*d*.485,1.933,.368,.212,3.86,.321,ivory)
       }
    }
    if(key<0||w<2.01)return
    const center=active?.offset||0,span=min(w-abs(center)*2-.32,signs[key].length<7?2.59:key===0?6.42:4.96)
    sign(key,center,b-.341,.396,span,.56)
    if([1,2,4,6,7,9,11,12,13,16,17,19].includes(key)){
       const count=active?1:max(1,round(w/6.36)),V=active?active.w:w/count
       for(let i=0;i<count;i++){
          const x=active?center:(i+.5-count/2)*V,y=max(3.17,hi-.086)
          B(x,y-.31,.96,V-.21,.063,1.44,trim,0,.4)
          B(x,y-.703,1.612,V-.21,.237,.066,trim)
          face(0xb7986e,x,y-.783,1.654,V-.27,.021)
          // Keep the name on the fascia and blade. Two contrasting
          // stitched ends stay legible at street level under the canopy.
          for(let d of S)for(let f of [.249,.315])
             face(0xb7986e,x+d*(V*.5-f),y-.684,1.653,.033,.191)
       }
    }
    if(w>5.22&&key<18&&key!==0){
       const x=-w/2+.67
       B(x,b+.34,1.31,.049,.063,2.19,iron)
       B(x,b-.46,1.76,.106,1.39,1.2,trim)
       for(let s of S){
          B(x,b+.265,1.76+s*.42,.048,.23,.046,bronze)
          G(x,0,1.76,s*pi*.5,()=>{sign(key,0,b-.46,.057,1.16,.23);for(let a of S)face(gold,0,b-.46+a*.52,.057,1.05,.026)})
       }
    }
 }
 // Each elevation runs left to right as seen from its sidewalk. Last
 // optional field is the index of a frontage sign. Streets wrap corners.
 // Complete one street face group at a time and retain the original
 // random stream and transform for its corner returns and roof.
 const queue=k.phases||(fn=>fn())
 const row=(...args)=>queue(function loft(){buildRow(...args)})
 // Madison Green. The three-window stacks and the party stairs repeat
 // all the way up both streets. Keep a projecting slab and the wrap on
 // all 270 decks. Most of the fine metalwork lives in the shared sheet.
 const formerBank=new Set([44,38,45,49]),greenFoyer=19
 function greenPlate(rect,x,y,z,w,h,tint=0xffffff){
    const [u,v,U,V]=rect
    face(m.green,x,y,z,w,h,(u+1.4)/1024,1-(v+V-1.4)/512,(U-2.8)/1024,(V-2.8)/512,tint)
 }
 function deckRail(a,i,y,w){
    const style=(a*7+i+(i>>1))%4,col=[0xf2f5f9,0xd6d9e1,0xe8e4dc,0xffffff][(i+a*3)%4]
    const low=y+.061,high=y+1.062
    greenPlate([256*style,0,256,128],0,Y(low,high),.031,w,high-low,col)
    if(!near)return
    for(let s of S){
       const x=s*w*.5,z1=s>0?.029:-1.892,z2=-1.863-z1
       quad(m.green,[x,low,z1],[x,low,z2],[x,high,z2],[x,high,z1],.752,.753,.246,.244,col)
    }
    if(i<4){
       band(y+1.049,w+.056,.037,.074,0xafa899,0,-.044)
       for(let s of S)face(iron,s*(w/2-.017),y+.546,.057,.035,.983)
    }
    // Occasional low planters behind the rails. Fixtures stop below the
    // overhead slab and read in profile when approaching along Broadway.
    if(i>10||(i*9+a*13)%7!==2)return
    const x=(i%2?1:-1)*w*.213
    face(0x8f5a42,x,y+1.017,-.21,.847,.277)
    band(y+1.144,.897,.051,-.171,0xa37458,x,-.594)
    const colLeaf=[0x384227,0x596b3a,0x465633,0x364622]
    for(let j=-5;j<6;j++){
       const X=x+j*.073,H=.27+.11*cos(j*2+i),Z=-.291-.071*sin(i+j)
       quad(colLeaf[(j+5)%4],[X-.073,y+1.143,Z],[X+.05,y+1.143,Z],[X+.051+j*.019,y+1.161+H,Z-.057],[X-.018+j*.023,y+1.178+H,Z+.001])
    }
 }
 const bronzeGlass=0x36383b,deep=0x242d2e,granite=0x817971,cream=0xc9c4b9,verdigris=0x085547
 const vent=[636,408,388,104],leasing=[640,128,384,100],bway=[0,128,640,100]
 // In the listing, the old branch has 86 ft 4 in along East 23rd and
 // 69 ft 7 in on Broadway. The first pier stands directly over the
 // connecting corner vestibule. Give the two banks of windows a common
 // floor and ceiling, tapering with Broadway behind the glass.
 function greenRoom(w,edge){
    const corner=edge===45,depth=corner?4.333:edge===38?4.83:4.078
    const l=-w*.5,end=w*.5-.282*depth*(corner?1:0),x=Y(l,end),W=end-l
    const low=.081,hi=4.364,r=w*.5
    quad(0x928576,[l,low,.048],[r,low,.048],[end,low,-depth],[l,low,-depth])
    quad(0xad9680,[l,hi,-depth],[end,hi,-depth],[r,hi,.048],[l,hi,.048])
    face(0x857666,x,Y(low,hi),-depth,W,hi-low)
    quad(0x99887b,[l,low,.05],[l,low,-depth],[l,hi,-depth],[l,hi,.05])
    const z=corner?-3.576:.046,u=corner?r-.282*3.576:r
    quad(0x645449,[end,low,-depth],[u,low,z],[u,hi,z],[end,hi,-depth])
    const n=round(W/2),p=W/n
    for(let i=0;i<n;i++){
       const x=l+(i+.5)*p
       face(i%3===2?0x64554c:0xb4a697,x,1.923,-depth+.022,p-.052,3.41)
       face(0x45403c,x,.248,-depth+.033,p-.059,.212)
       if(i%3===2)greenPlate([436,228,200,284],x,1.78,-depth+.038,p-.138,2.906,0x988f88)
       if(!k.eco){
          const y=4.31
          quad(0xfbe8b9,[x-.063,y,-depth+.287],[x+.063,y,-depth+.287],[x+.063,y,-.324],[x-.063,y,-.324])
          quad(0x786e63,[x-.012,.088,-.079],[x+.012,.088,-.079],[x+.012,.088,-depth+.057],[x-.012,.088,-depth+.057])
       }
    }
    band(3.547,W,.196,-depth+.243,0x4a4039,x,-depth)
    // Stripped counter, front returns and a perforated strip light.
    const front=-depth+1.234
    B(x-.137,.634,front,W-.979,1.147,.623,0x62564e)
    band(1.207,W-.788,.12,front+.441,0xaba397,x-.137,front-.449)
    if(edge===49){
       for(let i of [-1,0,1]){
          const t=i*2.91+.332
          face(0x443b37,t,2.017,-1.518,2.661,3.121)
          greenPlate([436,228,200,284],t,2.023,-1.489,2.546,2.982,0xcfc2ad)
       }
    }
 }
 function greenShop(w,edge){
    const E=w*.5,n=edge===44?2:edge===38?5:edge===49?7:8,step=w/n
    const primary=edge===38||edge===45
    const fascia=edge===44||!primary?leasing:bway
    const bandW=edge===44?.932:edge===38?.85:primary?.767:.543
    const mtl=0x524a43,trim=0x6d6964
    // The lease graphics sit on a deep folded metal transom. The brick
    // piers keep their original setbacks all the way to the corner.
    if(near&&edge!==44)greenRoom(w,edge)
    if(!near)face(deep,0,2.326,.076,w,4.488)
    band(4.94,w,1.349,.249,verdigris,0,-.01)
    greenPlate(fascia,0,4.94,.268,w*bandW,edge===44?.926:1.141)
    greenPlate(vent,0,5.831,.124,w-.14,.398,0xaba6a4)
    band(4.226,w,.153,.294,mtl,0,-.023)
    band(.117,w,.225,.18,granite,0,-.033)
    band(5.621,w,.069,.31,cream,0,.02)
    if(!near)return
    band(4.112,w,.073,.263,trim,0,-.071)
    band(5.711,w,.097,.141,bronzeGlass,0,.023)
    band(3.323,w,.113,.168,mtl,0,-.037)
    // Main double doors are on Broadway. Hanger marks and closed shades
    // leave the two sides visibly distinct when passing the empty branch.
    const enter=edge===44?0:edge===49?4:-1
    for(let j=0;j<=n;j++){
       const t=(j-n*.5)*step,corner=(j===0||j===n)
       pier(t,2.202,4.274,corner?.227:.189,corner?.169:.087,mtl,0)
       if(!k.eco)face(trim,t-.019,2.208,.247,.017,4.233)
       if(j===n)break
       const X=t+step*.5
       if(j===enter){
          for(let s of S){
             const leaf=(step-.078)*.5,Y=X+s*leaf*.5
             face(m.cover,Y,1.544,.108,leaf-.049,2.755)
             pier(X+s*.03,1.52,2.79,.19,.048,mtl,0)
             pier(X+s*.153,1.216,.712,.259,.048,cream,.163)
             band(.307,leaf-.031,.217,.206,mtl,Y,.073)
             face(granite,Y,1.252,.202,leaf-.122,.099)
          }
          band(3.083,step-.074,.367,.222,mtl,X,-.017)
          greenPlate([722,300,135,108],X,3.091,.236,.493,.331)
          face(m.cover,X,3.741,.113,step-.097,.729)
          continue
       }
       face(m.cover,X,2.144,.084,step-.044,3.893)
       // Cobalt vinyl, fine support wires and a clearance band. The
       // exposed panes between posters give a view into the corner.
       if(edge!==44&&((j+edge)%4===2||j===0&&edge!==49)){
          const W=step-.24,ad=j===0?[0,228,256,284]:[256,228,180,284],tall=j===0?1.54:1.977
          B(X,1.981,-.042,W+.067,tall+.063,.067,0xb5b7b1)
          greenPlate(ad,X,1.981,.017,W,tall)
          for(let s of S)face(trim,X+s*W*.396,3.168,.021,.017,1.663)
       }else{
          face(0xb1bebd,X,1.222,.108,step-.072,.043)
          if(j%3===1){
             face(0xc7bea4,X,1.763,.121,.277,.41)
             for(let i=0;i<4;i++)face(i===0?0xae4836:0x434749,X,1.859-.058*i,.134,.19,.02)
          }
       }
    }
 }
 // 5 East 22nd is on the south return. The entrance is set behind a
 // projecting, glazed, barrel-vaulted marquee with a stainless barrel.
 function southLobby(w){
    const E=w*.5,brass=0xaea99c,mullion=0x50483f
    const clear=3.483,rx=2.321,rh=.621,front=2.557,rear=.038
    const at=(i,z,r=1)=>[r*rx*cos(i*pi/10),clear+r*rh*sin(i*pi/10),z]
    // Fixed lintel, underpass grille, address and transom.
    greenPlate(vent,0,5.33,.083,w-.059,1.104,0xd2cabc)
    band(4.54,w,.207,.193,mullion,0,.019)
    band(6.063,w,.109,.22,brass,0,.008)
    greenPlate([636,228,388,72],0,3.287,front+.043,4.163,.402)
    band(3.293,2*rx,.482,front+.024,mullion,0,front-.136)
    for(let s of S)band(clear-.186,.134,.401,front,brass,s*rx,rear)
    for(let j=0;j<10;j++){
       const a=at(j,front),b=at(j+1,front),A=at(j,rear),B=at(j+1,rear)
       quad(j%2?0x798a93:0x8498a3,A,a,b,B)
       quad(0x3f4546,b,a,A,B)
       quad(brass,a,b,at(j+1,front,1.055),at(j,front,1.055))
       quad(0x726a5b,[b[0],clear-.035,front-.06],[a[0],clear-.035,front-.06],at(j,front-.06),at(j+1,front-.06))
       if(near&&j>0)R(...at(j,rear,1.01),...at(j,front,1.01),.027,brass,4)
    }
    if(!near){face(0x383734,0,2.186,.061,w,4.385);return}
    const depth=3.55
    face(0x957c62,0,2.191,-depth,w,4.377)
    quad(0xae9f8a,[-E,.063,.087],[E,.063,.087],[E,.063,-depth],[-E,.063,-depth])
    quad(0x978974,[-E,4.363,-depth],[E,4.363,-depth],[E,4.363,.087],[-E,4.363,.087])
    for(let s of S){
       const x=s*E,z=s>0?-depth:.061
       quad(0x705a4a,[x,.047,z],[x,.047,.061-depth-z],[x,4.363,.061-depth-z],[x,4.363,z])
       face(0xd2bc99,s*2.953,1.966,-depth+.039,3.174,3.223)
       for(let j=0;j<6;j++)face(0x645644,s*(1.616+.509*j),2.031,-depth+.06,.021,3.272)
       B(s*3.293,.577,-2.343,2.319,1.018,1.171,0x624532)
       band(1.124,2.496,.146,-1.676,cream,s*3.293,-3.01)
       B(s*2.743,1.379,-2.056,.466,.314,.078,bronzeGlass)
       B(s*2.699,1.852,.083,.382,3.612,.278,mullion)
       greenPlate([636,300,86,108],s*2.704,2.572,.244,.323,.478)
       B(s*1.057,4.336,-1.722,.11,.063,2.757,0xffe1aa)
       for(let j of [0,1,2]){
          const X=s*[.586,1.866,3.792][j],L=[1.152,1.396,1.851][j]
          face(m.cover,X,1.724,.126,L-.017,3.133)
          pier(X+s*L*.5,1.701,3.143,.214,.093,brass,.028)
          if(!j){
             pier(s*.041,1.649,3.138,.243,.069,mullion,.017)
             pier(s*.147,1.364,.881,.318,.046,brass,.186)
          }
       }
       // No stanchions in the public passage. Suspension rods carry
       // the marquee out to its two front corners.
       R(s*(rx-.041),clear,front-.076,s*(rx-.041),5.023,.181,.041,brass,6)
    }
    for(let x of [-3,-1,1,3])face(cream,x,1.199,.237,1.998,.034)
    band(.16,w,.216,.279,granite,0,-.048)
    band(3.156,w,.194,.25,mullion,0,-.024)
    band(3.897,w,.951,.171,bronzeGlass,0,-.021)
    greenPlate([857,300,167,108],3.562,2.018,.233,.716,.436)
    // Discreet brass lamps and a residential lounge. The elevator
    // doors are visible beyond the glass vestibule.
    face(0x574634,0,1.432,-depth+.109,2.483,2.84)
    for(let s of S){
       const X=s*3.669
       face(0x8b8277,s*.544,1.389,-depth+.144,1.061,2.524)
       face(0xb1aa9d,s*.438,1.512,-depth+.153,.317,2.264)
       face(0x372e27,s*1.293,1.354,-depth+.121,.098,.346)
       B(X,.391,-1.071,.484,.652,.434,0x6d4c34)
       B(X,.715,-1.071,.509,.053,.489,0xcda997)
       B(X,1.024,-1.071,.04,.631,.042,0x997750)
       B(X,1.319,-1.071,.338,.34,.335,0xe7c7a0)
       for(let j=0;j<4;j++){
          const x=s*(1.729+.796*j)
          B(x,3.352,-.933,.419,.053,.283,0xf4dbb1)
          B(x,3.872,-.933,.033,1.008,.037,bronzeGlass)
          face(0xd2b384,x,.718,-1.696,.033,.581)
       }
       const x=s*2.551
       B(x,1.53,.217,.136,.688,.106,mullion)
       face(0xa49884,x,1.529,.279,.096,.64)
       for(let j=0;j<5;j++)face(j===0?0x493e30:0x9f8a6d,x,1.754-j*.089,.284,.068,j===0?.066:.041)
       B(s*1.906,1.282,-1.947,.772,.278,.36,bronzeGlass)
       for(let i=0;i<11;i++){
          const a=i*2.399,x=s*1.903+.312*sin(a),y=1.59+.169*cos(i*2.138+s),z=-1.96+.111*cos(a)
          const p=[s*1.903,1.386,-1.96],t=[x,y+.166,z]
          const l=Y(p[0],x),h=Y(1.386,y)+.081
          quad(i%3===0?0x4b6b3c:0x374a2d,p,[l+.063,h-.039,z+.018],t,[l-.066,h+.039,z+.038])
       }
    }
    for(let i=-4;i<=4;i++)face(0xa0998d,i*.612,3.869,.179,.041,.944)
    band(2.701,2.352,.11,.229,mullion,0,.121)
    band(3.11,2*rx,.058,front+.071,brass,0,front-.16)
    k.night?.light(0,2.988,1.188,0xffdbb0,1.321,'store')
 }
 function greenBedsAlong(pts){
    const beds=near?window.CityBotanical?.(k,{name:'Broadway • Madison Green',seed:95023,fine:!k.eco,close:14}):null
    for(let [i,u,v,w,d] of greenBeds){
       seg(pts[2*i],pts[2*i+1],pts[2*i-2],pts[2*i-1],()=>G(u,0,v,0,()=>{
          const residential=i===greenFoyer,brick=residential?0x86564a:0x594c44
          B(0,.292,0,w-.04,.567,d-.04,brick)
          B(0,.582,0,w,.114,d,residential?0xbcb1a1:0x736f65)
          if(!near)return
          B(0,.654,0,w-.212,.057,d-.209,0x3e362d)
          B(0,.064,0,w-.012,.116,d-.012,0x443d36)
          if(residential){
             for(let j=-1;j<=1;j++)G(0,0,0,j*pi*.5,()=>{
                const L=j?d:w,Z=j?w:d
                face(m.wall,0,.321,Z*.5-.015,L-.04,.431,0,0,L-.04,.431,brick)
                face(0x454041,0,.503,Z*.5-.002,L-.026,.026)
             })
             const S=u<0?-1:1
             beds?.add('azalea',.139*S,.648,-.367,1.092,1.029,u<0?0xe8d7ce:0xf9ebd0)
             beds?.add('azalea',-.286*S,.639,.339,.802,.674,0xd6827c)
             for(let j=0;j<5;j++){
                const t=-.26*pi+j*.37*pi
                beds?.add('perennial',.51*cos(t),.641,.695*sin(t),.647,.572,0xecd28c)
             }
          }else{
             beds?.add('azalea',.008,.65,.009,.881,.707,i===35?0xeddebb:0xe99783,{aspect:.63,yaw:0})
             for(let s of S)beds?.add('perennial',s*.618,.643,.005,.493,.423,0xeddabb)
          }
       }))
    }
    beds?.flush()
 }
 function greenPier(w,edge){
    const second=edge===35||edge===52
    // The textured wall already supplies the brick shaft. Add a few
    // physical returns, kickplate and louvres at the storefront datum.
    band(.413,w,.748,.127,granite,0,.012)
    if(!near)return
    band(.832,w,.087,.159,cream,0,.011)
    band(4.616,w,.148,.153,granite,0,.023)
    greenPlate(vent,0,4.287,.031,w-.26,.459)
    if(second)return
    greenPlate(edge===47?[256,228,180,284]:[0,228,256,284],.005,2.561,.107,1.211,1.822)
    for(let s of S){
       pier(s*.635,2.56,1.938,.128,.065,bronzeGlass,.032)
       band(2.565+s*.941,1.274,.061,.139,bronzeGlass,0,.024)
    }
 }
 function buildRow(id,h,floors,base,c,trim,style,fronts){
   const pts=footprints[id],p=near?byStore[id]:null
   const modern=style==='modern',high=style==='tower'||modern
   // The office slab at 902 steps back from its service court above
   // 22 m. Its Broadway and side street walls continue to the roof.
   const slab=id===1016201
   if(slab)mass(id,[-137.3,-2102.9,-139.7,-2140.7,-154.8,-2139.7,-153,-2112.7,-166.9,-2111.8,-157.1,-2084.5,-122.6,-2086.7,-123.7,-2103.8],22,82.2,c,(w,lo,hi,col)=>{
       if(!coatings?.panel(0,Y(lo,hi),-.056,w,hi-lo,15,id,4,16))loft(id,m.tier1,0,Y(lo,hi),-.056,w,hi-lo,0,0,max(1,round(w/3.4))/8,1.875,col)
   })
   if(modern&&!far){
      // The footprints on 22nd and 23rd include the projecting decks.
      // Return the wall to the glazing line behind each of those stacks.
      const decks=[[6,5],[17,16],[23,22],[29,28],[35,34],[41,40],[47,46],[52,51],[58,57]]
      greenBedsAlong(pts)
      const omit=new Set(decks.flat())
      const shell=pts.filter((x,i)=>!omit.has(floor(i/2))&&floor(i/2)!==4&&floor(i/2)!==50)
      mass(id,shell,base,h,c,(w,lo,hi,col)=>{
         if(!coatings?.panel(0,Y(lo,hi),0,w,hi-lo,floors-1,id,6,10))loft(id,m.tier2,0,Y(lo,hi),0,w,hi-lo,0,0,max(1,round(w/2.97))/8,(floors-1)/8,0xb39981)
      })
      for(let [a,b] of decks)seg(pts[2*a],pts[2*a+1],pts[2*b],pts[2*b+1],w=>{
         const dy=(h-base)/(floors-1)
         for(let i=0;i<floors-1;i++){
            let y=base+i*dy
            band(y,w,.141,.05,0x978674,0,-1.89)
            deckRail(a,i,y,w)
         }
      })
   }
   // Each listed frontage follows the survey vertices in reverse order.
   // Remove only the ground-course stones directly behind its displays.
   let pockets
   if(near)for(let [i,j,,key] of fronts){
      const bank=modern&&(formerBank.has(i)||i===greenFoyer)
      if(!bank&&!alcove.has(key))continue
      const sill=bank?4.372:(modern?4.82:base)-.72
      pockets??=new Map()
      for(let t=i;t!==j;t=(t+pts.length/2-1)%(pts.length/2))
         pockets.set(pts[t*2]+','+pts[t*2+1],sill)
   }
   mass(id,pts,-.18,slab?22:modern&&!far?base:h,c,(w,lo,hi,col,d,a)=>{
      if(modern&&!far){
         stone(0,Y(lo,hi),0,w,hi-lo,c)
         if(near){band(.273,w,.511,.061,0x6c6056,0,0);band(hi-.228,w,.193,.125,0x78614d,0,0)}
         return
      }
      if(p&&abs((d.x-p.x)*p.s+(d.y-p.z)*p.c)<.028&&abs((a.x-p.x)*p.s+(a.y-p.z)*p.c)<.028){
        const center=(p.x-(d.x+a.x)*.5)*p.c-(p.z-(d.y+a.y)*.5)*p.s
        const u=max(-w/2,center-p.w/2),v=min(w/2,center+p.w/2),y=p.head+p.lift
        stone(0,Y(y,hi),0,w,hi-y,c)
        if(u>=v)stone(0,Y(lo,y),0,w,y-lo,c)
        else{
           if(u> -w/2+.006)stone(Y(-w/2,u),Y(lo,y),0,w/2+u,y-lo,c)
           if(v<w/2-.006)stone(Y(v,w/2),Y(lo,y),0,w/2-v,y-lo,c)
           stone(Y(u,v),Y(lo,p.lift),0,v-u,p.lift-lo,c)
        }
      }else if(modern||w>7&&hi>24&&id!==1016266){
        const isFront=fronts.some(([i,j])=>{
           for(let l=i;l!==j;l=(l+pts.length/2-1)%(pts.length/2)){
              if(d.x===pts[2*l]&&d.y===pts[2*l+1])return true
           }
           return false
        })
        if(isFront&&!modern)stone(0,Y(lo,hi),0,w,hi-lo,c)
        else{
           face(c,0,base/2-.1,0,w,base+.2)
           loft(id,modern?m.tier2:m.tier0,0,Y(base,h),0,w,h-base,0,0,max(1,round(w/3.17))/8,(floors-1)/8,c)
        }
      }else stone(0,Y(lo,hi),0,w,hi-lo,c)
   },pockets)
   for(let [i,j,n,key=-1,kind=style] of fronts){
      seg(pts[2*i],pts[2*i+1],pts[2*j],pts[2*j+1],w=>{
         const port=p&&p.i===i&&p.jEnd===j?p:null
         const d=w/n,top=h-.52,dh=(top-base)/(floors-1),H=dh*(floors-1)
         const ironwork=kind==='iron'||kind==='lord'||kind==='arcade',queen=kind==='queen',sloane=kind==='sloane'
         const cap=queen||sloane?0x58483b:ironwork?trim:high?trim:0x685849
         const coat=kind==='house'?c:ironwork?trim:id===1016266?iron:0x3b3431
         if(!modern)loft(id,m['tier'+(sloane||ironwork||high&&w/n>3.16?1:0)],0,Y(base,top),.036,w,H,0,0,n/8,(floors-1)/8,ironwork?trim:c)
         if(far)return
         if(modern&&formerBank.has(i))greenShop(w,i)
         else if(modern&&i===greenFoyer)southLobby(w)
         else if(modern&&(i===41||i===35||i===47||i===52))greenPier(w,i)
         else shop(w,modern?4.82:base,key,coat,id===1016266?iron:trim,port,kind,id)
         cornice(h-.268,w,min(1.18,.29*dh),cap,modern?.24:high?.455:.586)
         if(modern)return
         if(!near){
            B(0,base,.08,w,.29,.53,trim)
            if(high)B(0,h-dh*2,.08,w,.26,.563,trim)
            return
         }
         band(base,w,.21,.513,trim);band(base+.168,w,.104,.396,trim)
         
         const levels=id===1016266?[base,10.34,15.03,19.4,22.25,25.72]:id===1016185?[base,11.84,17.17,21.98,top]:Array.from({length:floors},(_,i)=>base+i*dh)
         for(let floorNo=0;floorNo<floors-1;floorNo++){
            const y=levels[floorNo],dh=levels[floorNo+1]-y,end=floorNo===floors-2
            const brown=id===1016266,lord=id===1016185,corner=lord&&i===6
            const darkRoof=end&&!corner&&['lord','attic','queen','arnold'].includes(kind)
            if(high&&floorNo>=2&&!end)continue
            const detail=ironwork||queen||sloane||kind==='arnold'||kind==='brownstone'||kind==='warren'
            if(darkRoof)band(y,w,.195,.534,trim)
            const mode=darkRoof?3:brown?end?0:1:corner&&end?0:queen?floorNo===0?0:2:kind==='warren'?floorNo===0?0:1:kind==='lord'&&floorNo===0?1:(sloane||kind==='ballet'||kind==='steel'||high||kind==='goelet'&&!end)?2:
                kind==='house'||kind==='attic'?1:0
            const shade=brown?0xe1cab2:lord?0xffebcd:darkRoof?0xe1e3e6:kind==='goelet'||sloane||queen?0xc3aa96:ironwork?trim:kind==='house'||kind==='attic'?c:trim
            for(let a=0;a<n;a++){
               const x=(a+.5-n*.5)*d
               if(brown)face(m.blocks,x,y+dh*.5,.068,d,dh,0,0,d,dh,0xe2c8ab)
               // Keep the narrow window screen proud of the stone panel.
               loft(id,m.iron,x,y+dh*.5,brown?.079:.069,brown?d*.66:d,dh,(170*(floor(r()*6))+1)/1024,(3-mode)*.25+.001,168/1024,.248,shade,a,floorNo)
               if(brown&&!end){
                  const raised=a%2===0||a===n-1
                  const Y=y+dh*.892
                  band(Y,d*.515,.111,.289,0xc8ac91,x)
                  if(raised){
                     if(floorNo===1)for(let s of S)beam(x,Y+.4,x+s*d*.28,Y+.026,.27,.119,.207,0xb8936f)
                     else for(let u=0;u<7;u++){
                        const p=u*pi/7,q=p+pi/7
                        beam(x+d*.28*cos(p),Y+.336*sin(p),x+d*.28*cos(q),Y+.336*sin(q),.28,.093,.218,0xc1a588)
                     }
                  }
               }
               if((floorNo<2||id===1016185||queen)&&(detail||kind==='goelet')&&w>2&&!darkRoof){
                  
                  face(shadow,x,y+dh*.155,.088,d*.88,.11)
                  band(y+dh*.181,d*(brown?.56:.87),.11,.28,trim,x)
                  if(mode===0&&floorNo<2&&kind!=='arnold'){
                     const rx=d*.405,ry=dh*.202
                     for(let l=0;l<7;l++){
                        let u=l*pi/7,v=u+pi/7
                        const p0=(q,s)=>[x+(rx+s)*cos(q),y+.676*dh+(ry+s)*sin(q),.17]
                        quad(trim,p0(u,-.04),p0(u,.054),p0(v,.054),p0(v,-.04))
                     }
                     face(trim,x,y+dh*.876,.22,.182,.26)
                  }
               }
               if(darkRoof&&a%2===0&&kind!=='queen'){
                  let y0=y+.83*dh
                  for(let s of S)beam(x,y0+.39,x+.36*d*s,y0,.229,.122,.185,trim)
               }
            }
            if(sloane||kind==='ballet'){
               const fundamental=(floorNo===1||floorNo===3)
               if(fundamental)cornice(y+dh,w,.71,0x877466,.396)
               else band(y+dh-.32,w,.276,.248,0x8a786b)
               for(let j=0;j<n;j++){
                  const t=w*((j+.5)/n-.5)
                  for(let s of [-1,0,1])face(0x564e46,t+s*d*.243,y+dh*.529,.19,.088,.659*dh)
               }
            }
            if(detail||kind==='goelet'||kind==='ballet'){
               if(!end)band(y+dh,w,.134,.299,trim)
               face(shadow,0,y+dh-.123,.109,w,.088)
               if(queen||sloane||kind==='goelet'||kind==='ballet')
                  for(let a=0;a<=n;a++){
                     const x=w*(a/n-.5),wd=min(.59,d*(sloane?.198:.155))
                     pier(x,y+dh/2,dh-.13,.29,wd,c)
                     if(sloane||queen)face(m.wall,x,y+dh/2,.295,wd-.031,dh-.12,0,0,wd,dh,c)
                     face(trim,x,y+dh-.334,.307,wd+.06,.17)
                     face(trim,x,y+.37,.307,wd+.053,.121)
                  }
            }
         }
         if(id===1016154){
             // Two-storey iron window groups and terracotta pier ties.
             for(let a=0;a<=n;a++){
                const x=d*(a-n*.5)
                for(let j of [1,3]){
                   for(let e of [-1,0,1])band(base+dh*j+e*.147,.79,e?.079:.134,.377,0xc5ac8b,x)
                   face(0xafa08d,x,base+dh*j+.47,.347,.246,.301)
                }
             }
         }
         if(queen&&w>=3){
            const y=top-dh
            const reddish=0x9a4b32
            for(let j=0;j<n;j++){
               if(w>17&&j%3)continue
               const t=(j+.5-n/2)*d
               G(t,0,.023,0,()=>{
                  const W=d*.768
                  B(0,y+dh/2,.21,W,dh,.45,reddish)
                  quad(reddish,[-W/2,top,.43],[W/2,top,.43],[0,top+2.1,.43],[0,top+2.11,.43])
                  loft(id,m.iron,0,y+dh*.51,.447,W*.68,dh*.89,(170*(j%6)+1)/1024,.251,168/1024,.248,0xb68565,j,floors-2)
                  for(let s of S)beam(0,top+2.14,s*W*.54,top-.12,.41,.179,.376,0x6d483f)
                  B(0,top+2.11,.24,.234,.84,.27,reddish)
               })
            }
         }
         if(ironwork||kind==='warren'||kind==='brownstone'||kind==='arnold'||high){
            for(let a=0;a<=n;a++){
              const x=w*(a/n-.5),W=min(.35,d*.11),h0=kind==='lord'||kind==='arnold'?H-dh:H
              pier(x,base+h0/2,h0,.23,W,trim)
              face(shadow,x-W*.19,base+h0/2,.238,.021,h0)
              if(!high)for(let j=0;j<h0/dh-.11;j++)band(base+dh*(j+.784),W+.19,.115,.291,trim,x)
            }
         }
         if(id===1016185){
            for(let row=0;row<3;row++){
               const y=levels[row]
               band(y+.31,w,.115,.47,0xffe5bc)
               for(let j=0;j<=n;j++){
                  const x=(j-n/2)*d,t=levels[row+1]
                  const radius=i===6?.205:.133
                  R(x,y,.27,x,t,.27,radius,0xefdbb6,7)
                  band(t-.76,.6,.159,.515,ivory,x)
                  for(let s of S)B(x+s*.201,t-.853,.421,.126,.341,.167,ivory)
               }
               if(i===6){
                  B(0,y+.035,.601,w,.18,1.23,ivory)
                  railing(0,y+.124,1.211,w,0xb6a386)
               }
            }
            if(i===6){
               // Deep relief around the three openings of the corner pavilion.
               for(let u=-1;u<=1;u++)for(let j=0;j<3;j++){
                  const h=levels[j+1]-levels[j],y=levels[j]+h*.857
                  band(y,1.855,.133,.491,ivory,u*d)
                  for(let s of S){
                     pier(u*d+s*.841,levels[j]+h*.521,h*.692,.474,.112,0xe9d7b7)
                     face(0xf9e8c7,u*d+s*.858,levels[j]+h*.521,.478,.042,h*.637)
                  }
               }
            }else{
               for(let u=0;u<n;u++){
                  const x=(u+.5-n/2)*d
                  B(x,25.491,.25,d*.823,4.997,.574,ivory)
                  loft(id,m.iron,x,25.402,.561,d*.786,4.824,(170*(u%6)+1)/1024,.751,168/1024,.248,0xffedcd,u,floors-2)
                  for(let s of S)beam(x,28.714,x+s*d*.464,27.88,.599,.123,.182,0xf8e3c3)
                  band(28.066,d*.908,.144,.739,ivory,x)
               }
               railing(0,28.396,.071,w,slate)
            }
            if(i===4)escape(w*.195,min(4.17,w*.28),base,dh,4)
         }
         if(queen&&w>3){
            for(let j=0;j<=n;j++){
               let x=d*(j-n/2)
               for(let i=0;i<5;i++){
                  const y=base+(i+1)*dh
                  band(y+.172,.588,.102,.33,0xcf9c7f,x)
                  face(0xb48b6e,x,y-.25,.31,.164,.312)
               }
            }
         }
         if(queen||kind==='warren'||kind==='arnold'){
           const y=base+dh*(queen?1:2)
           for(let j=0;j<n;j++){
             if(!queen&&j%3!==1)continue
             const x=w*((j+.5)/n-.5)
             B(x,y+.073,.442,d*.98,.15,.841,cap)
             railing(x,y+.087,.852,d*.98,iron)
           }
         }
         if(high){for(let n0 of [2,floors-3])cornice(base+dh*n0,w,.671,trim,.361)}
         if(id===1016266&&i===5)escape(w*.253,4.3,base,dh,floors-1)
         if(id===1016244||id===1016243||id===1016146&&key<0||id===1080767)
             escape(0,min(w-.36,id===1016243?7.23:4.29),base,dh,floors-1)
      })
   }
   for(const [lo,hi,q] of tiers[id]||[]){
      if(far&&hi-lo<3.4&&id!==1016226)continue
      mass(id,q,lo,hi,hi-lo>7?c:0x988a7f,(w,y,h,c)=>{
         if(hi-lo>=5.1&&id===1016226){
            loft(id,m.tier1,0,Y(lo,hi),0,w,hi-lo,0,0,max(1,round(w/3.6))/8,max(1,round((hi-lo)/3.91))/8,c)
            if(near)band(hi-.171,w,.21,.258,trim)
         }else{
            face(c,0,Y(lo,hi),0,w,hi-lo)
            if(near&&w>3&&hi-lo>1.81)for(let i=0;i<5;i++)face(shadow,0,Y(lo,hi)+i*.116,.04,w*.466,.075)
         }
      })
   }
 }
 function broadway(){
   // East 18th Street, Hoyt houses, Arnold Constable and W. & J. Sloane
   row(1080750,30.54,8,4.84,0xc6ac9b,0xe4c5af,'iron',[[1,0,6,16],[3,1,12]])
   row(1080751,30.54,8,4.84,0xc6ac9b,0xe4c5af,'iron',[[1,0,6]])
   row(1080756,27.6,6,5.01,0xaf8870,0xe4dbcb,'arnold',[[0,22,8,24],[22,19,35],[19,18,8],[11,10,7,19,'iron']])
   row(1016147,45.2,10,5.14,0xb49878,0xe0ceac,'arcade',[[4,3,2,21],[3,1,9]])
   row(1016146,30.1,6,4.93,0x9a503d,0xb99479,'attic',[[5,4,4]])
   row(1016154,33,6,5.46,0xaa513a,0xb59a7e,'sloane',[[4,3,9,17],[0,4,11,18]])
   row(1080755,46.1,10,4.76,0x8c5c47,0xc4aa91,'sloane',[[1,15,3],[3,2,4],[10,8,4]])
   // Gorham, Goelet, Lord & Taylor at 20th
   row(1016161,32.9,8,4.91,0x99432d,0xb88c69,'queen',[[1,0,3,20],[2,1,1],[4,2,7]])
   row(1016162,19.1,5,4.07,0x998e80,0xbeb9aa,'steel',[[1,0,3],[7,6,3]])
   row(1016163,40.8,8,5.51,0xbb9877,0xcdb69e,'ballet',[[9,8,7,15],[8,5,12,23]])
   row(1080760,28.44,5,5.69,0xd2beaa,0xead8bd,'lord',[[3,2,8,14]])
   row(1016185,28.44,5,5.69,0xd2beaa,0xead8bd,'lord',[[0,6,1],[6,5,3,13],[4,2,8]])
   row(1016184,45.7,10,5.06,0x9e4932,0xc7a685,'goelet',[[7,5,6,1],[9,7,1],[10,9,1],[12,10,1],[0,12,9]])
   // Warren Building, loft towers and converted shops approaching 21st
   row(1080762,28.1,7,4.87,0xcdad88,0xead2ab,'warren',[[2,0,5,12],[3,2,1],[7,4,6]])
   row(1080763,10.67,3,4.06,0x7a8588,0xdcd1bb,'house',[[1,0,3,30]])
   row(1080764,10.35,3,4.06,0x899292,0xd3d2bf,'house',[[1,0,3,31]])
   row(1016225,10.26,2,4.23,0x60493d,0xb89879,'steel',[[1,0,2,9]])
   row(1016201,82.2,20,5.18,0xe1d5c1,0xece2d0,'tower',[[12,10,7,11],[9,7,8],[0,14,4]])
   row(1016224,65.59,17,4.91,0xc5b59e,0xe0d2be,'tower',[[3,2,7,8],[4,3,5]])
   row(1016226,50.5,13,5.41,0xbaa688,0xe2d3ba,'tower',[[0,9,5,22],[9,8,1],[7,6,9,10]])
   // 21st to 22nd
   row(1016244,19.36,5,3.97,0x955740,0xd9c9b7,'attic',[[3,2,3,2],[2,1,9]])
   row(1016243,16.25,4,4.31,0x888982,0xa8a9a2,'steel',[[5,4,4,28]])
   row(1016242,46.7,12,4.89,0x965d43,0xe1cfb3,'tower',[[16,15,3,6],[4,16,10]])
   row(1016239,63.4,16,5.15,0xddcbb1,0xe5d6bf,'tower',[[5,4,5,7],[6,5,14],[7,6,5]])
   row(1016241,19.27,5,4.57,0x9e4732,0xc69a7d,'house',[[4,3,3,25,'round']])
   row(1080765,11.64,3,4.01,0x894232,0xb9916c,'house',[[1,0,3,3]])
   row(1080766,11.64,3,4.11,0x984f3a,0xc5ad99,'house',[[1,0,3,26]])
   row(1080767,12.92,3,4.23,0xbd866e,0xe3c795,'house',[[0,4,3,27]])
   row(1016266,26.24,6,5.07,0xdabca2,0xd9c0a8,'brownstone',[[0,5,5,0],[5,4,9],[4,3,7,0]])
   row(1016277,26.21,6,4.81,0xb9b5ab,0xc7c5be,'steel',[[5,4,8,5],[15,13,7]])
   row(1016304,84.4,31,6.114,0x855849,0xba9a82,'modern',[[15,14,1],[19,18,3,29],[20,19,1],[26,25,2],[32,31,3,4],[35,34,1],[38,37,2],[41,40,1],[44,43,1],[45,44,4],[47,46,1],[49,48,4],[52,51,1],[56,54,4],[0,59,1]])
 }
 function crowns(){
   // Lord & Taylor corner pavilion faces the chamfer, not either street.
   G(-174.08,0,-2063.13,atan2(3.6,-5.2),()=>G(0,0,-3.05,0,()=>{
       B(0,28.81,0,6.39,2.16,6.39,0xe5d1ae)
       B(0,29.84,0,6.84,.48,6.84,ivory)
       B(0,36.53,0,3.41,.23,3.41,bronze)
       for(let i=0;i<4;i++)G(0,0,0,i*pi*.5,()=>{
          quad(0x303442,[-2.917,30.01,2.917],[2.917,30.01,2.917],[1.63,36.52,1.63],[-1.63,36.52,1.63])
          if(far)return
          for(let s of S){
             B(s*2.951,30.37,2.942,.338,.991,.32,stoneTint)
             R(s*2.95,30.6,2.95,s*2.95,31.49,2.95,.091,bronze,6)
             R(s*2.951,30,2.951,s*1.644,36.54,1.644,.051,bronze,5)
          }
          if(!near)return
          for(let j=-3;j<=3;j++)R(j*.717,30.04,2.923,j*.402,36.42,1.666,.039,0x454a59,4)
          for(let j=-5;j<=5;j++)B(j*.567,29.482,3.277,.23,.42,.252,ivory)
          G(0,0,1.617,0,()=>railing(0,36.62,.011,3.29,iron))
          face(slate,0,28.637,3.201,5.74,.976)
          for(let i=-3;i<=3;i++)pier(i*.834,28.623,1.161,3.31,.208,ivory,3.17)
       })
   }))
   if(far)return
   // MacIntyre tower and Gothic pinnacles at the southwest lot corner.
   const a=footprints[1016147]
   for(let [i,j] of [[4,3],[3,1]]){
       seg(a[2*i],a[2*i+1],a[2*j],a[2*j+1],w=>G(i===4?0:-w/2+3.573,0,0,0,()=>{
         const W=i===4?w:7.14
         band(53.39,W,.42,.233,stoneTint)
         for(let s of S){
            const x=s*(W/2-.21)
            B(x,50,.032,.689,10.363,.698,stoneTint)
            B(x,54.48,.042,.952,.372,.904,0xe4d4bd)
            R(x,55.08,.04,x,56.63,.04,.21,bronze,6)
            beam(0,56.522,x,53.135,.363,.352,.412,0xe3d3b7)
         }
         quad(0xb59670,[-W*.46,53.31,.247],[W*.46,53.31,.247],[.02,56.5,.247],[-.02,56.5,.247])
         if(!near)return
         for(let j=-2;j<=2;j++){
            loft(1016147,m.iron,j*W*.155,48.037,.214,W*.15,4.323,1/1024,.751,168/1024,.248,0xe4c89a,j+2,9)
            face(iron,j*W*.15,51.93,.216,.618,1.139)
         }
         R(0,54.556,.23,0,54.556,.45,.914,ivory,12)
         R(0,54.556,.44,0,54.556,.52,.643,slate,12)
         for(let j=0;j<5;j++){
            const a=2*pi*j/5
            R(0,54.556,.531,.562*cos(a),54.556+.562*sin(a),.531,.063,ivory,5)
         }
         B(0,56.66,.271,.416,.739,.434,bronze)
       }))
   }
   if(!near)return
   // Night-blue dial and brass bracket at the historic 935 storefront.
   const t=footprints[1016266]
   seg(t[0],t[1],t[10],t[11],w=>{
      const x=w/2-.971
      B(x,8.067,.809,.102,.094,1.64,iron)
      R(x,7.558,.021,x,8.065,1.208,.051,bronze,5)
      R(x-.126,7.583,1.328,x+.126,7.583,1.328,.56,iron,22)
      for(let s of S)G(x,0,1.328,s*pi/2,()=>{
         const y=7.583
         R(0,y,.119,0,y,.161,.514,gold,24)
         R(0,y,.149,0,y,.177,.474,0x203339,24)
         for(let j=0;j<12;j++){
           const a=j*pi/6
           B(.394*sin(a),y+.394*cos(a),.18,.023,.097,.019,ivory,0,0,-a)
         }
         beam(0,y,.221,y+.181,.191,.032,.012,ivory)
         beam(0,y,-.241,y+.029,.19,.033,.012,gold)
      })
      for(let j=0;j<=5;j++){
        const x=w*(j/5-.5)
        if(abs(x-stores[0].offset)<4.14)continue
        B(x,2.107,.202,.388,4.252,.46,0x313134)
        for(let j=-3;j<=3;j++)face(iron,x+j*.047,2.04,.438,.019,3.189)
        for(let [h,d] of [[.539,.586],[3.94,.49],[4.13,.616]])B(x,h,.196,d,.14,.612,0x454344)
      }
   })
 }
 // Broadway and East 18th Street. The plaza deck climbs 1.65 m along
 // this block. Fit each foot independently while keeping the seats level.
 function plaza(){
   const garden=window.CityBotanical?.(k,{name:'Broadway plaza',seed:2118})
   const grade=(x,z)=>k.height?.(x,z)??12.6,Y=grade(b.x,b.z)
   const steel=0x525a5b,edge=0x78837a,soot=0x353735,mint=0x44877b,clay=0xb04c2b
   function stand(o,paint){
      const {x,z,ry,dx,dz}=o,y=grade(x,z)
      const foot=(u,v)=>grade(x+u*dz+v*dx,z-u*dx+v*dz)-y-.003
      G(x,y-Y+.007,z,ry,()=>paint(o,foot))
   }
   function chair({table},foot){
      const coat=[mint,clay,0x385c6b,mint,clay][table]
      for(let s of S){
         const u=s*.184
         for(let t of S){
            const x=u+t*s*.014,z=t*.191
            R(x,foot(x,z),z,x,.433,-z,.018,coat,3)
         }
         R(u,.41,-.186,u,.837,-.264,.017,steel,3)
      }
      R(-.194,.097,-.103,.194,.097,-.103,.014,steel,4)
      for(let j=0;j<4;j++)B(0,.432,.102*j-.152,.428,.036,.088,coat)
      for(let j=0;j<2;j++)B(0,.697+j*.095,-.225-j*.017,.442,.081,.03,coat,0,-.178)
   }
   function bench({bench},foot){
      const oak=[0x9e6742,0x925639,0x8a593b,0xaa7246],iron=0x293e39
      for(let i=0;i<6;i++)B(0,.438,.083*i-.166,1.896,.04,.071,oak[(i+bench)%4])
      for(let i=0;i<5;i++)B(0,.521+.085*i,-.199-.018*i,1.896,.069,.043,oak[(i+bench+1)%4],0,-.211)
      for(const s of S){
         const u=s*.799
         for(let t of S){
            const v=t*.183,y=foot(u,v)
            R(u,y,v,u,.391,.152*t,.036,iron,5)
            B(u,y+.018,v,.125,.039,.116,iron)
         }
         B(u,.389,.034,.078,.063,.505,iron)
         R(u,.346,-.207,u,.899,-.319,.038,iron,5)
         R(u,.386,.208,u,.613,.197,.026,iron,5)
         R(u,.613,.197,u,.682,.102,.027,iron,5)
         R(u,.682,.102,u,.682,-.257,.029,iron,5)
      }
   }
   function shade(warm){
      const top=warm?0xb6442b:0x0c6874,light=warm?0xd46335:0x218798,
         inner=warm?0x822e24:0x1a5558
      const at=(i,r,y)=>[r*sin(pi*i*.25),y,r*cos(pi*i*.25)]
      for(let i=0;i<8;i++){
         const A=at(i,1.231,2.144),B=at(i+1,1.231,2.144)
         const C=at(i+1,.046,2.63),D=at(i,.046,2.63)
         quad(i%2?top:light,A,B,C,D)
         quad(inner,at(i,.051,2.6),at(i+1,.051,2.6),B,A)
         quad(top,at(i,1.231,2.031),at(i+1,1.231,2.031),B,A)
         quad(cream,at(i,1.234,2.041),at(i+1,1.234,2.041),at(i+1,1.234,2.062),at(i,1.234,2.062))
         if(!(i%2))R(0,2.064,0,...at(i,.849,2.271),.012,steel,4)
      }
      R(0,.728,0,0,2.674,0,.027,steel,8)
      R(0,2.568,0,0,2.682,0,.064,soot,8)
      R(0,1.98,0,0,2.069,0,.089,m.lamp,6)
      k.night?.light(0,1.938,0,0xffc48c,.426,'globe')
   }
   const cream=0xffe5b2
   function cafe({canopy,table},foot){
      for(let s of S){
         R(.077*s,.27,.077,.219*s,foot(.219*s,.219),.219,.035,steel,4)
         R(.077*s,.27,-.077,.219*s,foot(.219*s,-.219),-.219,.035,steel,4)
      }
      R(0,.235,0,0,.694,0,.111,steel,7)
      R(0,.684,0,0,.739,0,.384,table%2?mint:0x385467,14)
      if(canopy)shade(canopy===1)
      if(!table||table===3){
         R(.179,.739,.09,.179,.871,.09,.047,cream,7)
         R(.179,.856,.09,.179,.881,.09,.055,soot,7)
      }
   }
   function lamp(z,base){
      if(!base)R(0,0,z,0,.447,z,.114,soot,8)
      R(0,base||.42,z,0,3.649,z,.045,steel,8)
      R(0,3.589,z,0,3.734,z,.103,soot,6)
      R(0,3.718,z,0,4.002,z,.143,m.lamp,9)
      R(0,3.989,z,0,4.041,z,.222,steel,9)
      R(0,4.032,z,0,4.113,z,.108,soot,6)
      k.night?.light(0,3.853,z,0xffdeb6,.77,'lamp')
   }
   function tub({id},foot){
      const n=12,pos=(j,r,y)=>[r*sin(pi*2*j/n),y,r*cos(pi*2*j/n)]
      for(let j=0;j<n;j++){
         const base=i=>{const [x,,z]=pos(i,.38,0);return [x,foot(x,z),z]}
         const a=base(j),b=base(j+1),c=pos(j+1,.485,.664),e=pos(j,.485,.664)
         quad(j%2?0x435a56:0x475f5c,a,b,c,e)
         quad(edge,pos(j-.034,.39,.051),pos(j+.034,.39,.051),
            pos(j+.034,.492,.662),pos(j-.034,.492,.662))
         quad(steel,e,c,pos(j+1,.508,.714),pos(j,.508,.714))
         quad(edge,pos(j,.508,.714),pos(j+1,.508,.714),pos(j+1,.45,.714),pos(j,.45,.714))
      }
      R(0,.646,0,0,.696,0,.458,0x30251c,n)
      garden?.add('drift',0,.674,0,1.149,.731+.128*(id%3),id===1||id===4?0xffbc27:0x943a91)
      if(id===3)lamp(-.217,.669)
      if(id!==0&&id!==6)return
      lamp(-.217,.669)
      B(0,2.556,-.217,1.011,.457,.108,edge)
      for(let h of S)G(0,0,-.217,h<0?pi:0,()=>{
         face(m.labels,0,2.556,.057,1.003,.443,h<0?.002:.252,.003,.246,.119)
      })
   }
   for(const o of boulevard.planters)stand(o,tub)
   for(const o of boulevard.tables)stand(o,cafe)
   for(const o of boulevard.seats)stand(o,chair)
   for(const o of boulevard.rests)stand(o,bench)
   stand(boulevard.post,()=>lamp(0,0))
   garden?.flush()
   boulevard.register(k)
 }
 function water(){
   // Keep the authored tanks across both detail levels and reserve a
   // clear working apron around the timber frames and vertical supply.
   for(let [x,z,y,rad] of tanks.values()){
       coatings?.reserve(x,z,rad*2.42,rad*2.42,y+8)
       G(x,y,z,0,()=>{
          for(let i=0;i<4;i++)G(0,0,0,i*pi/2,()=>{
             B(rad*.71,1.022,rad*.71,.141,2.17,.149,iron)
             if(near)R(-rad*.71,0,rad*.71,rad*.71,1.93,rad*.71,.057,iron,4)
          })
          B(0,2,0,rad*2.1,.231,rad*2.1,iron)
          R(0,2.08,0,0,2.08+rad*2,0,rad,0x745044,15)
          if(near)for(let j=0;j<5;j++)R(0,2.24+j*rad*.442,0,0,2.29+j*rad*.442,0,rad+.027,iron,15)
          const peak=2.04+2*rad
          for(let i=0;i<15;i++){
            let p=i*2*pi/15,q=p+pi*2/15
            quad(0x564f4a,[rad*sin(p),peak,rad*cos(p)],[rad*sin(q),peak,rad*cos(q)],
               [.03*sin(q),peak+1,.03*cos(q)],[.03*sin(p),peak+1,.03*cos(p)])
          }
       })
   }
 }
 G(b.x,0,b.z,b.ry,()=>G(-Ox,0,-Oz,0,()=>{
    broadway();queue(crowns);if(!far)queue(water)
    if(near)queue(plaza)
    if(near)for(const p of stores)queue(function retail(){
       const room={...p,y:p.lift}
       if(k.portals?.build)k.portals.build({room})
       else window.CityShopRooms?.(k,room,false)
    })
 }))
 // Keep the ornamental street profiles. With nearly a hundred survey
 // plates the lightweight plant pass leaves room for authored cisterns.
 queue(function roofs(){coatings?.finish(true);unit.dispose()})
}
window.Landmarks||={}
window.Landmarks.ladiesMile={bins,init,phased:true,phaseMid:true,phaseFar:true,ignoreBins:Object.keys(byStore),walls:storeWalls,
 lon:-73.98985203006288,lat:40.73938587615876,north:32.595113819782924,
 w:264,depth:410,h:100,build,walk,block}
})()
