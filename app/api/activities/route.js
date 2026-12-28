import {kvConfigured,kvGetJson,kvSetJson,checkSession,ACTIVITIES_KEY} from '../../lib/kv';
import {SEED_ACTIVITIES,cleanActivity} from '../../lib/data';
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
export async function POST(request){
  if(!kvConfigured())return Response.json({ok:false,error:'Database belum dikonfigurasi (KV_REST_API_URL / KV_REST_API_TOKEN belum diatur di Vercel).'},{status:503});
  const user=await checkSession(request);
  if(!user)return Response.json({ok:false,error:'Belum login sebagai admin.'},{status:401});
  let body;try{body=await request.json();}catch{return Response.json({ok:false,error:'Body bukan JSON.'},{status:400});}
  const activity=cleanActivity(body.activity||body);
  let list=await kvGetJson(ACTIVITIES_KEY,null);
  if(!Array.isArray(list))list=[];
  // First real save materializes seed activities so they become editable/deletable.
  if(body.includeSeed&&list.length===0)list=SEED_ACTIVITIES.map(cleanActivity);
  const idx=list.findIndex(a=>a.id===activity.id);
  if(idx>=0)list[idx]=activity;else list.unshift(activity);
  list=list.slice(0,200);
  const ok=await kvSetJson(ACTIVITIES_KEY,list);
  if(!ok)return Response.json({ok:false,error:'Gagal menyimpan ke database.'},{status:500});
  return Response.json({ok:true,activities:list.map(light)});
}
export async function DELETE(request){
  if(!kvConfigured())return Response.json({ok:false,error:'Database belum dikonfigurasi.'},{status:503});
  const user=await checkSession(request);
  if(!user)return Response.json({ok:false,error:'Belum login sebagai admin.'},{status:401});
  const id=new URL(request.url).searchParams.get('id');
  let list=await kvGetJson(ACTIVITIES_KEY,null);
  if(!Array.isArray(list))list=SEED_ACTIVITIES.map(cleanActivity);
  list=list.filter(a=>a.id!==id);
  const ok=await kvSetJson(ACTIVITIES_KEY,list);
  if(!ok)return Response.json({ok:false,error:'Gagal menghapus.'},{status:500});
  return Response.json({ok:true,activities:list.map(light)});
}
