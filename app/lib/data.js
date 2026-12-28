export const SEED_ACTIVITIES=[
 {id:'seed-wazuh',title:'Workshop Wazuh — Cyber Security SIEM/XDR',date:'2026-12-21',category:'Workshop',cover:'',
  sections:[
   {id:'s1',type:'word',html:'<p>Workshop <b>Wazuh</b> membahas keamanan siber dengan platform <i>SIEM/XDR</i> open-source, kolaborasi dengan HackerRoom. Peserta belajar memantau log, mendeteksi ancaman, dan merespons insiden secara langsung di lab.</p>'},
   {id:'s2',type:'link',label:'Instagram HIMA ILKOM',url:'https://www.instagram.com/',linkType:'Instagram'}]},
 {id:'seed-casaos',title:'Pelatihan CasaOS — Home Server Pribadi',date:'2026-12-22',category:'Pelatihan',cover:'',
  sections:[
   {id:'s1',type:'word',html:'<p>Pelatihan <b>CasaOS</b> untuk membangun home server pribadi berbasis Linux: instalasi, manajemen aplikasi Docker, dan berbagi file di jaringan lokal.</p>'}]},
 {id:'seed-future-class',title:'Future Class — Otomasi dengan n8n',date:'2026-06-23',category:'Future Class',cover:'',
  sections:[
   {id:'s1',type:'word',html:'<p>Future Class sesi <b>n8n</b>: membangun workflow otomasi tanpa banyak kode, menghubungkan API, spreadsheet, dan notifikasi WhatsApp.</p>'}]},
];
export function sanitizeHtml(html){
  let s=String(html||'');
  s=s.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'');
  s=s.replace(/<iframe[\s\S]*?<\/iframe>/gi,'').replace(/<\/?(object|embed|form|input|button)[^>]*>/gi,'');
  s=s.replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,'');
  s=s.replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi,'$1="#"');
  return s.slice(0,200000);
}
export function youtubeId(url){
  const m=String(url||'').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return m?m[1]:null;
}
export function cleanActivity(a){
  const sections=(Array.isArray(a?.sections)?a.sections:[]).slice(0,50).map(s=>{
    if(s.type==='word')return{id:String(s.id||Math.random()),type:'word',html:sanitizeHtml(s.html)};
    if(s.type==='media')return{id:String(s.id||Math.random()),type:'media',kind:s.kind==='video'?'video':'image',src:String(s.src||'').slice(0,12000000),caption:String(s.caption||'').slice(0,300)};
    if(s.type==='link')return{id:String(s.id||Math.random()),type:'link',label:String(s.label||'Buka tautan').slice(0,120),url:String(s.url||'').slice(0,2000),linkType:String(s.linkType||'Website').slice(0,40)};
    return null;
  }).filter(Boolean);
  return{
    id:String(a?.id||'').slice(0,80)||`act_${Date.now().toString(36)}`,
    title:String(a?.title||'Tanpa judul').slice(0,200),
    date:String(a?.date||'').slice(0,20),
    category:String(a?.category||'Kegiatan').slice(0,60),
    cover:String(a?.cover||'').slice(0,12000000),highlight:!!a?.highlight,
    sections,updatedAt:new Date().toISOString(),
  };
}
export function imgSrc(url){
  const s=String(url||'');
  const m=s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=|thumbnail\?id=)([\w-]{10,})/);
  if(m)return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200`;
  return s;
}
