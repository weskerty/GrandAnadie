const fs=require('fs'),path=require('path')
async function query(id,where,fields='*',count=30000,extra=''){
 const src='https://data.cityofnewyork.us/resource/'+id+'.json?'+new URLSearchParams({'$where':where,'$limit':count,'$select':fields})+extra
 for(let i=0;i<5;i++){
  try{
  const result=await fetch(src,{signal:AbortSignal.timeout(60000)})
  if(!result.ok)throw Error(result.status+' '+(await result.text()).slice(0,320))
  return await result.json()
  }catch(e){if(i===4||e.message.startsWith('400'))throw e; await new Promise(r=>setTimeout(r,700*(1+i)))}
 }
}
const root=path.join(__dirname,'../data')
async function get(name,id,where,fields,reload=false){
 const file=path.join(__dirname,name+'.json')
 if(!reload&&fs.existsSync(file))return JSON.parse(fs.readFileSync(file))
 let data=await query(id,where,fields)
 console.log(name,data.length);if(!data.length)throw Error('No records '+id)
 fs.writeFileSync(file,JSON.stringify(data));return data
}
const box='within_box(the_geom,40.7302,-74.0095,40.7148,-73.9889)'
async function main(){
 await Promise.all([
 get('lpc','gpmc-yuvp',"borough='MN' AND "+box,'bin,des_addres,block,lot,bbl,date_combo,style_prim,mat_prim,mat_sec,use_orig,arch_build,the_geom'),
 get('foot','5zhs-2jue',box,'bin,base_bbl,height_roof,ground_elevation,construction_year,doitt_id,the_geom'),
 get('street','inkn-q76z',box,'*')
 ].map(p=>p.catch(e=>console.log(e.message))))
}
if(require.main===module)main()
module.exports={query,get,root,box}
