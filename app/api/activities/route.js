import {kvConfigured,kvGetJson,ACTIVITIES_KEY} from '../../lib/kv';
import {SEED_ACTIVITIES} from '../../lib/data';
export const dynamic='force-dynamic';
const CACHE={'Cache-Control':'public, s-maxage=60, stale-while-revalidate=300'};
function light(a){return{id:a.id,title:a.title,date:a.date,category:a.category,cover:a.cover,highlight:!!a.highlight,sections:[]};}
export async function GET(request){
  const url=new URL(request.url);
  const id=url.searchParams.get('id');
  const listOnly=url.searchParams.get('list')==='1';
  let list=SEED_ACTIVITIES,db=false,seed=true;
  if(kvConfigured()){
    try{const stored=await kvGetJson(ACTIVITIES_KEY,null);
      if(Array.isArray(stored)&&stored.length){list=stored;db=true;seed=false;}
      else db=true;
    }catch{}
  }
  if(id){
    const found=list.find(a=>a.id===id);
    if(!found)return Response.json({ok:false,error:'Kegiatan tidak ditemukan.'},{status:404});
    return Response.json({activity:found,db,seed},{headers:CACHE});
  }
  if(listOnly)return Response.json({activities:list.map(light),db,seed},{headers:CACHE});
  return Response.json({activities:list,db,seed},{headers:CACHE});
}
