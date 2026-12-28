'use client';
import {useEffect,useState} from 'react';
import {sanitizeHtml,youtubeId} from './lib/data';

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
        :<img src={s.src} alt={s.caption||'Foto kegiatan'}/>}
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
  useEffect(()=>{
    fetch('/api/activities').then(r=>r.json()).then(d=>{if(Array.isArray(d.activities))setActivities(d.activities);}).catch(()=>{}).finally(()=>setLoading(false));
    try{const t=localStorage.getItem('hima-theme');if(t==='dark'||t==='light'){setTheme(t);document.documentElement.dataset.theme=t;}}catch{}
  },[]);
  function toggleTheme(){
    const cur=theme||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    const next=cur==='dark'?'light':'dark';
    setTheme(next);document.documentElement.dataset.theme=next;
    try{localStorage.setItem('hima-theme',next);}catch{}
  }
  const isDark=theme==='dark';
  const filtered=activities.filter(a=>(a.title+' '+a.category).toLowerCase().includes(query.toLowerCase()));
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
        <div className="section-head">
          <h2>Kegiatan HIMA</h2>
          <input className="search" type="search" placeholder="Cari kegiatan…" value={query} onChange={e=>setQuery(e.target.value)}/>
        </div>
        {loading?<p className="hint">Memuat kegiatan…</p>
        :filtered.length===0?<p className="hint">Belum ada kegiatan yang cocok.</p>
        :<div className="grid">{filtered.map((a,i)=>(
          <article key={a.id} className="card" style={{animationDelay:`${Math.min(i,12)*70}ms`}} onClick={()=>{setSelected(a);window.scrollTo({top:0});}}>
            {a.cover?<img className="card-cover" src={a.cover} alt={a.title}/>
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
        <button className="btn btn-ghost" type="button" onClick={()=>setSelected(null)}>← Kembali ke daftar kegiatan</button>
        {selected.cover&&<img className="detail-cover" src={selected.cover} alt={selected.title}/>}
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
