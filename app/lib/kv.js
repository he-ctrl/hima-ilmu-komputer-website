import {createHash,randomBytes} from 'crypto';
// Database Vercel KV (Upstash Redis) — env dari integrasi Vercel KV,
// fallback nama env Upstash langsung.
const KV_URL=(process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL||'').replace(/\/$/,'');
const KV_TOKEN=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN||'';
export const ACTIVITIES_KEY='hima-site:activities';
export const ADMIN_KEY='hima-site:admin';
export const SESSIONS_KEY='hima-site:sessions';
export const SESSION_COOKIE='hima_admin_session';
export const SESSION_TTL_MS=7*24*60*60*1000;
export const DEFAULT_ADMIN={username:'admin',password:'admin'};
export function kvConfigured(){return Boolean(KV_URL&&KV_TOKEN);}
async function kvFetch(path,opts={}){return fetch(`${KV_URL}${path}`,{headers:{Authorization:`Bearer ${KV_TOKEN}`},cache:'no-store',...opts});}
export async function kvGetRaw(key){const r=await kvFetch(`/get/${encodeURIComponent(key)}`);if(!r.ok)return null;const d=await r.json().catch(()=>null);return typeof d?.result==='string'?d.result:null;}
export async function kvSetRaw(key,value){const r=await kvFetch(`/set/${encodeURIComponent(key)}`,{method:'POST',body:String(value)});return r.ok;}
export async function kvGetJson(key,fb){const raw=await kvGetRaw(key);if(raw===null)return fb;try{return JSON.parse(raw);}catch{return fb;}}
export async function kvSetJson(key,obj){return kvSetRaw(key,JSON.stringify(obj));}
export function hashPassword(pw,salt){return createHash('sha256').update(`${salt}:${pw}`).digest('hex');}
export function newSalt(){return randomBytes(16).toString('hex');}
export function newId(p='id'){return `${p}_${Date.now().toString(36)}${randomBytes(4).toString('hex')}`;}
export async function getAdmin(){
  const a=await kvGetJson(ADMIN_KEY,null);
  if(a&&a.username&&a.hash&&a.salt)return a;
  const salt=newSalt();
  return {username:DEFAULT_ADMIN.username,salt,hash:hashPassword(DEFAULT_ADMIN.password,salt)};
}
export async function createSession(username){
  const token=randomBytes(32).toString('hex');
  const sessions=await kvGetJson(SESSIONS_KEY,[]);
  const now=Date.now();
  const alive=(Array.isArray(sessions)?sessions:[]).filter(s=>s.expiresAt>now);
  alive.push({token,username,expiresAt:now+SESSION_TTL_MS});
  await kvSetJson(SESSIONS_KEY,alive.slice(-20));
  return token;
}
export async function checkSession(request){
  if(!kvConfigured())return null;
  const cookie=request.headers.get('cookie')||'';
  const m=cookie.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  if(!m)return null;
  const sessions=await kvGetJson(SESSIONS_KEY,[]);
  const s=(Array.isArray(sessions)?sessions:[]).find(x=>x.token===m[1]&&x.expiresAt>Date.now());
  return s?s.username:null;
}
export async function destroySession(request){
  const cookie=request.headers.get('cookie')||'';
  const m=cookie.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  if(!m)return;
  const sessions=await kvGetJson(SESSIONS_KEY,[]);
  await kvSetJson(SESSIONS_KEY,(Array.isArray(sessions)?sessions:[]).filter(x=>x.token!==m[1]));
}
