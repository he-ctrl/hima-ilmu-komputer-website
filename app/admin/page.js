'use client';
import {useEffect,useRef,useState} from 'react';
import {youtubeId,imgSrc} from '../lib/data';

const FONTS=['Arial','Georgia','Times New Roman','Verdana','Courier New','Trebuchet MS','Comic Sans MS'];
const LINK_TYPES=['Instagram','WhatsApp','YouTube','Website','Lainnya'];
const uid=()=> 's_'+Math.random().toString(36).slice(2,9);

function fileToDataUrl(file,maxDim=1280,quality=0.82){
  return new Promise((resolve,reject)=>{
    if(file.type.startsWith('video/')){
      const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);return;
    }
    const img=new Image();
    img.onload=()=>{
      const scale=Math.min(1,maxDim/Math.max(img.width,img.height));
      const c=document.createElement('canvas');
      c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      resolve(c.toDataURL('image/jpeg',quality));
    };
    img.onerror=reject;
    img.src=URL.createObjectURL(file);
  });
}

function WordEditor({html,onChange}){
  const ref=useRef(null); const saved=useRef(null);
  useEffect(()=>{if(ref.current&&ref.current.innerHTML!==html)ref.current.innerHTML=html||'<p></p>';},[]); // eslint-disable-line
  function saveSel(){const sel=window.getSelection();if(sel&&sel.rangeCount&&ref.current?.contains(sel.anchorNode))saved.current=sel.getRangeAt(0).cloneRange();}
  function restoreSel(){ref.current?.focus();if(saved.current){const sel=window.getSelection();sel.removeAllRanges();sel.addRange(saved.current);}}
  function cmd(command,value=null){
    restoreSel();
    try{document.execCommand('styleWithCSS',false,true);}catch{}
    document.execCommand(command,false,value);
    saveSel();
    if(ref.current)onChange(ref.current.innerHTML);
  }
  const btn=(title,label,command,value)=>(
    <button type="button" title={title} onMouseDown={e=>{e.preventDefault();cmd(command,value);}}>{label}</button>);
  return(<div className="word-editor">
    <div className="word-toolbar">
      <select title="Gaya paragraf" defaultValue="p" onMouseDown={saveSel} onChange={e=>cmd('formatBlock',e.target.value)}>
        <option value="p">Normal</option><option value="h1">Judul 1</option><option value="h2">Judul 2</option>
        <option value="h3">Judul 3</option><option value="blockquote">Kutipan</option>
      </select>
      <select title="Font" defaultValue="Arial" onMouseDown={saveSel} onChange={e=>cmd('fontName',e.target.value)}>
        {FONTS.map(f=><option key={f} value={f} style={{fontFamily:f}}>{f}</option>)}
      </select>
      <select title="Ukuran font" defaultValue="3" onMouseDown={saveSel} onChange={e=>cmd('fontSize',e.target.value)}>
        <option value="1">8 pt</option><option value="2">10 pt</option><option value="3">12 pt</option>
        <option value="4">14 pt</option><option value="5">18 pt</option><option value="6">24 pt</option><option value="7">36 pt</option>
      </select>
      <span className="tb-sep"/>
      {btn('Tebal (Ctrl+B)',<b>B</b>,'bold')}
      {btn('Miring (Ctrl+I)',<i>I</i>,'italic')}
      {btn('Garis bawah (Ctrl+U)',<u>U</u>,'underline')}
      {btn('Coret',<s>S</s>,'strikeThrough')}
      {btn('Subscript',<span>x₂</span>,'subscript')}
      {btn('Superscript',<span>x²</span>,'superscript')}
      <span className="tb-sep"/>
      <label className="tb-color" title="Warna teks">A<input type="color" defaultValue="#000000" onMouseDown={saveSel} onChange={e=>cmd('foreColor',e.target.value)}/></label>
      <label className="tb-color tb-highlight" title="Warna sorot (highlight)">A<input type="color" defaultValue="#ffff00" onMouseDown={saveSel} onChange={e=>cmd('hiliteColor',e.target.value)}/></label>
      <span className="tb-sep"/>
      {btn('Rata kiri','⬅','justifyLeft')}
      {btn('Rata tengah','↔','justifyCenter')}
      {btn('Rata kanan','➡','justifyRight')}
      {btn('Rata kanan-kiri','☰','justifyFull')}
      <span className="tb-sep"/>
      {btn('Daftar bullet','•≡','insertUnorderedList')}
      {btn('Daftar nomor','1≡','insertOrderedList')}
      {btn('Kurangi indentasi','⇤','outdent')}
      {btn('Tambah indentasi','⇥','indent')}
      <span className="tb-sep"/>
      <button type="button" title="Sisipkan tautan" onMouseDown={e=>{e.preventDefault();saveSel();const u=prompt('URL tautan:','https://');if(u)cmd('createLink',u);}}>🔗</button>
      {btn('Hapus format','🧹','removeFormat')}
      {btn('Undo','↩','undo')}
      {btn('Redo','↪','redo')}
    </div>
    <div ref={ref} className="word-area" contentEditable suppressContentEditableWarning
      onInput={()=>onChange(ref.current.innerHTML)} onMouseUp={saveSel} onKeyUp={saveSel}
      data-placeholder="Tulis isi kegiatan di sini… Blok teks lalu ubah formatnya dari toolbar."/>
  </div>);
}

function MediaEditor({section,onChange}){
  const [warn,setWarn]=useState('');
  async function handleFile(file){
    if(!file)return;
    const isVideo=file.type.startsWith('video/');
    if(isVideo&&file.size>8*1024*1024){setWarn('Video lebih dari 8 MB tidak bisa disimpan langsung. Upload ke YouTube lalu tempel link-nya di kolom URL.');return;}
    setWarn('');
    const src=await fileToDataUrl(file);
    onChange({...section,kind:isVideo?'video':'image',src});
  }
  const yt=youtubeId(section.src);
  return(<div className="section-editor">
    <label>Upload gambar / video (video maks. 8 MB)
      <input type="file" accept="image/*,video/*" onChange={e=>handleFile(e.target.files?.[0])}/>
    </label>
    <label>atau tempel URL gambar / video / YouTube
      <input type="url" placeholder="https://…" value={section.src?.startsWith('data:')?'':(section.src||'')}
        onChange={e=>{const v=e.target.value;onChange({...section,src:v,kind:youtubeId(v)||/\.(mp4|webm|mov)(\?|$)/i.test(v)?'video':'image'});}}/>
    </label>
    {warn&&<p className="msg msg-error">{warn}</p>}
    <label>Keterangan (caption)
      <input type="text" value={section.caption||''} onChange={e=>onChange({...section,caption:e.target.value})} placeholder="Keterangan foto/video"/>
    </label>
    {section.src&&(yt?<p className="hint">▶️ Video YouTube terdeteksi, akan tampil sebagai embed.</p>
      :section.kind==='video'?<video className="media-preview" src={section.src} controls/>
      :<img className="media-preview" src={imgSrc(section.src)} alt="Pratinjau"/>)}
  </div>);
}

export default function AdminPage(){
  const [user,setUser]=useState(null);
  const [checking,setChecking]=useState(true);
  const [username,setUsername]=useState('admin');
  const [password,setPassword]=useState('');
  const [msg,setMsg]=useState('');
  const [confirmDelete,setConfirmDelete]=useState(null);
  const [activities,setActivities]=useState([]);
  const [seed,setSeed]=useState(false);
  const [editing,setEditing]=useState(null);
  const [saving,setSaving]=useState(false);
  const [pw,setPw]=useState({current:'',next:''});

  async function load(){
    const d=await fetch('/api/activities?list=1&t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).catch(()=>({}));
    if(Array.isArray(d.activities))setActivities(d.activities);
    setSeed(Boolean(d.seed));
  }
  useEffect(()=>{
    fetch('/api/auth').then(r=>r.json()).then(d=>{setUser(d.user);}).catch(()=>{}).finally(()=>setChecking(false));
    load();
  },[]);
  async function login(e){
    e.preventDefault();setMsg('');
    const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok){setMsg(d.error||'Login gagal.');return;}
    setUser(d.user);setPassword('');load();
  }
  async function logout(){
    await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})});
    setUser(null);setEditing(null);
  }
  async function save(){
    setSaving(true);setMsg('');
    const r=await fetch('/api/activities',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({activity:editing,includeSeed:seed})});
    const d=await r.json().catch(()=>({}));
    setSaving(false);
    if(!r.ok){setMsg(d.error||'Gagal menyimpan.');return;}
    setActivities(d.activities);setSeed(false);setEditing(null);setMsg('Kegiatan tersimpan.');
  }
  async function editActivity(a){
    const d=await fetch('/api/activities?id='+encodeURIComponent(a.id)+'&t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).catch(()=>({}));
    setEditing(JSON.parse(JSON.stringify(d.activity||a)));
  }
  async function remove(a){
    if(confirmDelete!==a.id){setConfirmDelete(a.id);setMsg(`Klik "Ya, hapus" untuk menghapus "${a.title}" dari database.`);return;}
    setConfirmDelete(null);
    const r=await fetch('/api/activities?id='+encodeURIComponent(a.id),{method:'DELETE'});
    const d=await r.json().catch(()=>({}));
    if(!r.ok){setMsg(d.error||'Gagal menghapus.');return;}
    setActivities(d.activities);setSeed(false);setMsg('Kegiatan dihapus.');
  }
  async function changePassword(e){
    e.preventDefault();setMsg('');
    const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'change-password',...pw})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok){setMsg(d.error||'Gagal ganti password.');return;}
    setPw({current:'',next:''});setMsg('Password berhasil diganti.');
  }
  function newActivity(){
    setEditing({id:'act_'+Math.random().toString(36).slice(2,10),title:'',date:new Date().toISOString().slice(0,10),category:'Kegiatan',cover:'',sections:[{id:uid(),type:'word',html:'<p></p>'}]});
  }
  function updateSection(i,next){
    setEditing(prev=>({...prev,sections:prev.sections.map((s,j)=>j===i?next:s)}));
  }
  function moveSection(i,dir){
    setEditing(prev=>{
      const arr=[...prev.sections];const j=i+dir;
      if(j<0||j>=arr.length)return prev;
      [arr[i],arr[j]]=[arr[j],arr[i]];
      return {...prev,sections:arr};
    });
  }
  async function handleCover(file){
    if(!file)return;
    const src=await fileToDataUrl(file,1600,0.85);
    setEditing(prev=>({...prev,cover:src}));
  }

  if(checking)return <main className="wrap admin-wrap"><p className="hint">Memuat…</p></main>;
  if(!user)return(<main className="wrap admin-wrap">
    <nav className="navbar"><img className="nav-logo" src="/logo-himailkom.png" alt="Logo HIMA ILKOM"/><span className="nav-title">HIMA ILKOM</span><span className="spacer"/><a className="nav-btn" href="/">← Website</a></nav>
    <section className="panel login-panel">
      <h1>Login Admin</h1>
      <p className="hint">Masuk untuk menambah dan mengelola kegiatan HIMA.</p>
      <form onSubmit={login}>
        <label>Username<input type="text" value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required/></label>
        <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required/></label>
        {msg&&<p className="msg msg-error">{msg}</p>}
        <button className="btn btn-primary" type="submit">Masuk</button>
      </form>
    </section>
  </main>);

  return(<main className="wrap admin-wrap">
    <nav className="navbar"><img className="nav-logo" src="/logo-himailkom.png" alt="Logo HIMA ILKOM"/><span className="nav-title">Admin HIMA ILKOM</span><span className="spacer"/><a className="nav-btn" href="/">Lihat Website</a><button className="nav-btn nav-logout" type="button" onClick={logout} aria-label="Keluar" title="Keluar">Keluar</button></nav>
    {msg&&<p className="msg">{msg}</p>}
    {!editing&&(<>
      <div className="section-head"><h2>Kegiatan</h2><button className="btn btn-primary" type="button" onClick={newActivity}>+ Tambah Kegiatan</button></div>
      {seed&&<p className="hint">Menampilkan kegiatan contoh. Simpan atau hapus salah satunya untuk mulai memakai database.</p>}
      <div className="admin-list">{activities.map(a=>(
        <div key={a.id} className="admin-item">
          {a.cover?<img src={imgSrc(a.cover)} alt=""/>:<div className="admin-thumb-empty">🎓</div>}
          <div className="admin-item-body"><b>{a.title}</b><span>{a.category} • {a.date}{a.highlight?' • ⭐ Highlight':''} • </span></div>
          <button className="btn btn-outline" type="button" onClick={()=>editActivity(a)}>Edit</button>
          <button className="btn btn-danger" type="button" onClick={()=>remove(a)}>{confirmDelete===a.id?'Ya, hapus':'Hapus'}</button>
        </div>))}
      </div>
      <section className="panel">
        <h3>Ganti Password Admin</h3>
        <form onSubmit={changePassword} className="pw-form">
          <label>Password lama<input type="password" value={pw.current} onChange={e=>setPw({...pw,current:e.target.value})} required/></label>
          <label>Password baru<input type="password" value={pw.next} onChange={e=>setPw({...pw,next:e.target.value})} required/></label>
          <button className="btn btn-outline" type="submit">Ganti Password</button>
        </form>
      </section>
    </>)}
    {editing&&(<section className="panel editor-panel">
      <h2>{activities.some(a=>a.id===editing.id)?'Edit Kegiatan':'Tambah Kegiatan'}</h2>
      <label>Judul kegiatan<input type="text" value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})} placeholder="Nama kegiatan" required/></label>
      <div className="form-row">
        <label>Tanggal<input type="date" value={editing.date} onChange={e=>setEditing({...editing,date:e.target.value})}/></label>
        <label>Kategori<input type="text" value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value})} placeholder="Workshop / Pelatihan / …"/></label>
      </div>
      <label className="check-row"><input type="checkbox" checked={!!editing.highlight} onChange={e=>setEditing({...editing,highlight:e.target.checked})}/> Highlight di carousel dashboard (berita pilihan)</label>
      <label>Foto sampul (cover)
        <input type="file" accept="image/*" onChange={e=>handleCover(e.target.files?.[0])}/>
      </label>
      <label>atau URL foto sampul
        <input type="url" placeholder="https://…" value={editing.cover?.startsWith('data:')?'':(editing.cover||'')} onChange={e=>setEditing({...editing,cover:e.target.value})}/>
      </label>
      {editing.cover&&<img className="media-preview" src={imgSrc(editing.cover)} alt="Sampul"/>}

      <h3>Section Isi Kegiatan</h3>
      <p className="hint">Susun isi kegiatan dari section: Word (teks dengan toolbar), Media (gambar/video), Link (tautan medsos/website). Urutan bisa digeser naik/turun.</p>
      {editing.sections.map((s,i)=>(
        <div key={s.id} className="section-card">
          <div className="section-card-head">
            <b>{s.type==='word'?'📝 Section Word':s.type==='media'?'🖼️ Section Media':'🔗 Section Link'}</b>
            <span className="spacer"/>
            <button type="button" className="btn btn-ghost" onClick={()=>moveSection(i,-1)} disabled={i===0}>↑</button>
            <button type="button" className="btn btn-ghost" onClick={()=>moveSection(i,1)} disabled={i===editing.sections.length-1}>↓</button>
            <button type="button" className="btn btn-danger" onClick={()=>setEditing(prev=>({...prev,sections:prev.sections.filter((_,j)=>j!==i)}))}>Hapus</button>
          </div>
          {s.type==='word'&&<WordEditor html={s.html} onChange={html=>updateSection(i,{...s,html})}/>}
          {s.type==='media'&&<MediaEditor section={s} onChange={next=>updateSection(i,next)}/>}
          {s.type==='link'&&(<div className="section-editor">
            <label>Jenis tautan
              <select value={s.linkType} onChange={e=>updateSection(i,{...s,linkType:e.target.value})}>
                {LINK_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label>Label tombol<input type="text" value={s.label} onChange={e=>updateSection(i,{...s,label:e.target.value})} placeholder="mis. Instagram HIMA ILKOM"/></label>
            <label>URL<input type="url" value={s.url} onChange={e=>updateSection(i,{...s,url:e.target.value})} placeholder="https://…"/></label>
          </div>)}
        </div>
      ))}
      <div className="add-section-row">
        <button type="button" className="btn btn-outline" onClick={()=>setEditing(prev=>({...prev,sections:[...prev.sections,{id:uid(),type:'word',html:'<p></p>'}]}))}>+ Section Word</button>
        <button type="button" className="btn btn-outline" onClick={()=>setEditing(prev=>({...prev,sections:[...prev.sections,{id:uid(),type:'media',kind:'image',src:'',caption:''}]}))}>+ Section Media</button>
        <button type="button" className="btn btn-outline" onClick={()=>setEditing(prev=>({...prev,sections:[...prev.sections,{id:uid(),type:'link',label:'',url:'',linkType:'Website'}]}))}>+ Section Link</button>
      </div>
      <div className="editor-actions">
        <button className="btn btn-primary" type="button" onClick={save} disabled={saving||!editing.title.trim()}>{saving?'Menyimpan…':'Simpan Kegiatan'}</button>
        <button className="btn btn-ghost" type="button" onClick={()=>setEditing(null)}>Batal</button>
      </div>
    </section>)}
  </main>);
}
