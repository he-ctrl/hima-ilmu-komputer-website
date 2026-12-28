'use client';
import {useEffect,useState} from 'react';
import {sanitizeHtml,youtubeId,imgSrc} from './lib/data';

function fmtDate(d){
  if(!d)return '';
  const dt=new Date(d+'T00:00:00');
  if(isNaN(dt))return d;
  return dt.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
}
const LINK_ICON={Instagram:'📸',WhatsApp:'💬',YouTube:'▶️',Website:'🌐',Lainnya:'🔗'};

function SectionView({s}){
  if(s.type==='word')return <div className="word-section" dangerouslySetInnerHTML={{__html:sanitizeHtml(s.html)}}/>;
  if(s.type==='media'){
    const yt=youtubeId(s.src);
    return(<figure className="media-section">
      {yt?<div className="video-wrap"><iframe src={`https://www.youtube.com/embed/${yt}`} title={s.caption||'Video'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div>
        :s.kind==='video'?<video src={s.src} controls playsInline/>
        :<img src={imgSrc(s.src)} alt={s.caption||'Foto kegiatan'}/>}
      {s.caption&&<figcaption>{s.caption}</figcaption>}
    </figure>);
  }
  if(s.type==='link'){
    const href=/^https?:\/\//i.test(s.url)?s.url:'https://'+s.url;
    return <p className="link-section"><a className="btn btn-link" href={href} target="_blank" rel="noopener noreferrer">{LINK_ICON[s.linkType]||'🔗'} {s.label}</a></p>;
  }
  return null;
}

export default function Page(){
  const [activities,setActivities]=useState([]);
  const [loading,setLoading]=useState(true);
  const [selected,setSelected]=useState(null);
  const [theme,setTheme]=useState(null);
  const [query,setQuery]=useState('');
  const [fromMonth,setFromMonth]=useState('');
  const [toMonth,setToMonth]=useState('');
  const [showCal,setShowCal]=useState(false);
  const [calMonth,setCalMonth]=useState(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');});
  useEffect(()=>{
    const onPop=()=>{setSelected(null);};
    window.addEventListener('popstate',onPop);
    fetch('/api/activities?list=1').then(r=>r.json()).then(d=>{if(Array.isArray(d.activities))setActivities(d.activities);}).catch(()=>{}).finally(()=>setLoading(false));
    try{const t=localStorage.getItem('hima-theme');if(t==='dark'||t==='light'){setTheme(t);document.documentElement.dataset.theme=t;}}catch{}
    return ()=>window.removeEventListener('popstate',onPop);
  },[]);
  function openActivity(a){setSelected(a);window.scrollTo({top:0});try{history.pushState({activity:a.id},'', '#'+a.id);}catch{}
    if(!a.sections||a.sections.length===0){fetch('/api/activities?id='+encodeURIComponent(a.id)).then(r=>r.json()).then(d=>{if(d.activity)setSelected(prev=>prev&&prev.id===a.id?d.activity:prev);}).catch(()=>{});}}
  function closeActivity(){setSelected(null);try{if(location.hash)history.back();}catch{}}
  function toggleTheme(){
    const cur=theme||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    const next=cur==='dark'?'light':'dark';
    setTheme(next);document.documentElement.dataset.theme=next;
    try{localStorage.setItem('hima-theme',next);}catch{}
  }
  const isDark=theme==='dark';
  const filtered=activities.filter(a=>{
    if(!(a.title+' '+a.category).toLowerCase().includes(query.toLowerCase()))return false;
    const m=(a.date||'').slice(0,7);
    if(fromMonth&&m<fromMonth)return false;
    if(toMonth&&m>toMonth)return false;
    return true;
  });
  const calDays=(()=>{const[y,mo]=calMonth.split('-').map(Number);const first=new Date(y,mo-1,1);const start=(first.getDay()+6)%7;const total=new Date(y,mo,0).getDate();const cells=[];for(let i=0;i<start;i++)cells.push(null);for(let d=1;d<=total;d++){const ds=calMonth+'-'+String(d).padStart(2,'0');cells.push({d,ds,acts:activities.filter(a=>a.date===ds)});}return cells;})();
  function shiftCal(n){const[y,mo]=calMonth.split('-').map(Number);const dt=new Date(y,mo-1+n,1);setCalMonth(dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0'));}
  return(<>
    <nav className="navbar">
      <img className="nav-logo" src="/logo-himailkom.png" alt="Logo HIMA ILKOM"/>
      <span className="nav-title">HIMA ILKOM</span>
      <span className="spacer"/>
      <button className="theme-switch" type="button" role="switch" aria-checked={isDark} onClick={toggleTheme} aria-label="Mode gelap" title={isDark?'Mode terang':'Mode gelap'}><span className="knob">{isDark?'🌙':'☀️'}</span></button>
      <a className="nav-btn nav-login" href="/admin" aria-label="Login Admin" title="Login Admin">Login Admin</a>
    </nav>
    <header className="hero">
      <div className="hero-logos">
        <img src="/logo-narotama.png" alt="Logo Universitas Narotama"/>
        <img src="/logo-himailkom.png" alt="Logo HIMA ILKOM"/>
      </div>
      <h1>Himpunan Mahasiswa <span>Ilmu Komputer</span></h1>
      <p>Universitas Narotama Surabaya — rumah aspirasi, pengembangan skill, dan jembatan mahasiswa Ilmu Komputer menuju industri dan dampak nyata bagi masyarakat.</p>
    </header>
    <main className="wrap">
      {!selected&&(<>
        <section className="panel about">
          <h2>Tentang HIMA Ilmu Komputer</h2>
          <p>Himpunan Mahasiswa Ilmu Komputer (HIMA ILKOM) adalah organisasi kemahasiswaan di Fakultas Ilmu Komputer Universitas Narotama Surabaya. HIMA ILKOM menjadi wadah aspirasi, pengembangan akademik dan keterampilan, serta jembatan mahasiswa menuju dunia industri melalui pelatihan, workshop, kunjungan industri, pengabdian masyarakat, dan kegiatan pengembangan diri lainnya.</p>
          <p>Fakultas Ilmu Komputer Universitas Narotama menaungi tiga program studi:</p>
          <div className="prodi-grid">
            <div className="prodi-card"><h3>Sistem Informasi</h3><p>Fokus pada pengelolaan sistem informasi, analisis proses bisnis, basis data, dan pemanfaatan teknologi informasi untuk mendukung keputusan organisasi.</p></div>
            <div className="prodi-card"><h3>Sistem Komputer</h3><p>Fokus pada perangkat keras dan sistem tertanam: mikrokontroler, jaringan komputer, robotika, dan Internet of Things (IoT).</p></div>
            <div className="prodi-card"><h3>Teknik Informatika</h3><p>Fokus pada pengembangan perangkat lunak, algoritma, kecerdasan buatan, dan rekayasa aplikasi web maupun mobile.</p></div>
          </div>
        </section>

        <div className="section-head">
          <h2>Kegiatan HIMA</h2>
          <input className="search" type="search" placeholder="Cari kegiatan…" value={query} onChange={e=>setQuery(e.target.value)}/>
        </div>
        <div className="filter-bar">
          <label>Dari bulan <input type="month" value={fromMonth} onChange={e=>setFromMonth(e.target.value)}/></label>
          <label>Sampai bulan <input type="month" value={toMonth} onChange={e=>setToMonth(e.target.value)}/></label>
          {(fromMonth||toMonth)&&<button className="btn btn-ghost" type="button" onClick={()=>{setFromMonth('');setToMonth('');}}>Reset</button>}
          <button className="btn btn-ghost" type="button" onClick={()=>setShowCal(v=>!v)}>{showCal?'Sembunyikan kalender':'📅 Tampilkan kalender'}</button>
          <span className="hint">{filtered.length} kegiatan</span>
        </div>
        {showCal&&(<div className="calendar panel">
          <div className="cal-head">
            <button className="btn btn-ghost" type="button" onClick={()=>shiftCal(-1)}>‹</button>
            <b>{new Date(calMonth+'-01T00:00:00').toLocaleDateString('id-ID',{month:'long',year:'numeric'})}</b>
            <button className="btn btn-ghost" type="button" onClick={()=>shiftCal(1)}>›</button>
          </div>
          <div className="cal-grid cal-dow">{['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(d=><span key={d}>{d}</span>)}</div>
          <div className="cal-grid">{calDays.map((c,i)=>c===null?<span key={i} className="cal-cell empty"/>
            :<button key={i} type="button" className={'cal-cell'+(c.acts.length?' has':'')} title={c.acts.map(a=>a.title).join(', ')} onClick={()=>{if(c.acts.length===1){openActivity(c.acts[0]);}else if(c.acts.length>1){setFromMonth(calMonth);setToMonth(calMonth);}}}>{c.d}{c.acts.length>0&&<i>{c.acts.length}</i>}</button>)}</div>
          <p className="hint">Tanggal bertanda = ada kegiatan. Klik tanggal untuk membuka kegiatannya.</p>
        </div>)}
        {loading?<p className="hint">Memuat kegiatan…</p>
        :filtered.length===0?<p className="hint">Belum ada kegiatan yang cocok.</p>
        :<div className="grid">{filtered.map((a,i)=>(
          <article key={a.id} className="card" style={{animationDelay:`${Math.min(i,12)*70}ms`}} onClick={()=>openActivity(a)}>
            {a.cover?<img className="card-cover" src={imgSrc(a.cover)} alt={a.title} loading="lazy" decoding="async"/>
              :<div className="card-cover card-cover-empty">🎓</div>}
            <div className="card-body">
              <span className="badge">{a.category}</span>
              <h3>{a.title}</h3>
              <p className="card-date">{fmtDate(a.date)}</p>
              <span className="card-more">Lihat detail →</span>
            </div>
          </article>))}
        </div>}
      </>)}
      {selected&&(<article className="detail">
        <button className="btn btn-ghost" type="button" onClick={closeActivity}>← Kembali ke daftar kegiatan</button>
        {selected.cover&&<img className="detail-cover" src={imgSrc(selected.cover)} alt={selected.title}/>}
        <span className="badge">{selected.category}</span>
        <h2>{selected.title}</h2>
        <p className="card-date">{fmtDate(selected.date)}</p>
        {(selected.sections||[]).map(s=><SectionView key={s.id} s={s}/>)}
      </article>)}
    </main>
    <footer className="footer">
      <p><b>HIMA ILKOM</b> — Himpunan Mahasiswa Ilmu Komputer, Universitas Narotama Surabaya</p>
      <p>Jl. Arief Rahman Hakim No. 51 Surabaya • hima.ilmukomputer@narotama.ac.id</p>
    </footer>
  </>);
}
