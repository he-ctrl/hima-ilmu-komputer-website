import {kvConfigured,kvSetJson,getAdmin,createSession,checkSession,destroySession,hashPassword,newSalt,ADMIN_KEY,SESSION_COOKIE,SESSION_TTL_MS} from '../../lib/kv';
export const dynamic='force-dynamic';
export async function GET(request){
  const user=await checkSession(request);
  return Response.json({user,db:kvConfigured()});
}
export async function POST(request){
  if(!kvConfigured())return Response.json({ok:false,error:'Database belum dikonfigurasi (KV_REST_API_URL / KV_REST_API_TOKEN belum diatur di Vercel), login admin belum bisa dipakai.'},{status:503});
  let body;try{body=await request.json();}catch{return Response.json({ok:false,error:'Body bukan JSON.'},{status:400});}
  if(body.action==='logout'){
    await destroySession(request);
    return Response.json({ok:true},{headers:{'Set-Cookie':`${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`}});
  }
  if(body.action==='change-password'){
    const user=await checkSession(request);
    if(!user)return Response.json({ok:false,error:'Belum login.'},{status:401});
    const admin=await getAdmin();
    if(hashPassword(String(body.current||''),admin.salt)!==admin.hash)return Response.json({ok:false,error:'Password lama salah.'},{status:400});
    const next=String(body.next||'');
    if(next.length<4)return Response.json({ok:false,error:'Password baru minimal 4 karakter.'},{status:400});
    const salt=newSalt();
    await kvSetJson(ADMIN_KEY,{username:admin.username,salt,hash:hashPassword(next,salt)});
    return Response.json({ok:true});
  }
  const admin=await getAdmin();
  const username=String(body.username||'').trim();
  const password=String(body.password||'');
  if(username!==admin.username||hashPassword(password,admin.salt)!==admin.hash){
    return Response.json({ok:false,error:'Username atau password salah.'},{status:401});
  }
  // Persist default admin on first login so password changes stick.
  await kvSetJson(ADMIN_KEY,admin);
  const token=await createSession(username);
  return Response.json({ok:true,user:username},{headers:{'Set-Cookie':`${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS/1000)}`}});
}
