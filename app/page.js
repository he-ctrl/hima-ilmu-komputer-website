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
  const [pageNum,setPageNum]=useState(1);
  const [perPage,setPerPage]=useState(9);
  const [slide,setSlide]=useState(1);
  const [slideAnim,setSlideAnim]=useState(true);
  const [randomNews,setRandomNews]=useState([]);
  const [calMonth,setCalMonth]=useState(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');});
  useEffect(()=>{
    const onPop=()=>{setSelected(null);};
    window.addEventListener('popstate',onPop);
    fetch('/api/activities?list=1').then(r=>r.json()).then(d=>{if(Array.isArray(d.activities)){setActivities(d.activities);const hl=d.activities.filter(a=>a.highlight);setRandomNews(hl.length?hl:[...d.activities].sort(()=>Math.random()-0.5).slice(0,8));}}).catch(()=>{}).finally(()=>setLoading(false));
    const mq=window.matchMedia('(prefers-color-scheme: dark)');
    try{const t=localStorage.getItem('hima-theme');
      if(t==='dark'||t==='light'){setTheme(t);document.documentElement.dataset.theme=t;}
      else setTheme(mq.matches?'dark':'light');
    }catch{setTheme(mq.matches?'dark':'light');}
    const onScheme=e=>{try{if(!localStorage.getItem('hima-theme'))setTheme(e.matches?'dark':'light');}catch{}};
    mq.addEventListener?.('change',onScheme);
    return ()=>{window.removeEventListener('popstate',onPop);mq.removeEventListener?.('change',onScheme);};
  },[]);
  useEffect(()=>{
    if(randomNews.length<2||selected)return;
    const t=setInterval(()=>{setSlideAnim(true);setSlide(v=>v+1);},4000);
    return ()=>clearInterval(t);
  },[randomNews,selected]);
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
  }).sort((x,y)=>(y.highlight?1:0)-(x.highlight?1:0));
  const calDays=(()=>{const[y,mo]=calMonth.split('-').map(Number);const first=new Date(y,mo-1,1);const start=(first.getDay()+6)%7;const total=new Date(y,mo,0).getDate();const cells=[];for(let i=0;i<start;i++)cells.push(null);for(let d=1;d<=total;d++){const ds=calMonth+'-'+String(d).padStart(2,'0');cells.push({d,ds,acts:activities.filter(a=>a.date===ds)});}return cells;})();
  function shiftCal(n){const[y,mo]=calMonth.split('-').map(Number);const dt=new Date(y,mo-1+n,1);setCalMonth(dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0'));}
  return(<>
    <nav className="navbar">
      <img className="nav-logo" src="/logo-himailkom.png" alt="Logo HIMA ILKOM"/>
      <span className="nav-title">HIMA ILKOM</span>
      <span className="spacer"/>
      <button className="theme-switch" type="button" role="switch" aria-checked={isDark} onClick={toggleTheme} aria-label="Mode gelap" title={isDark?'Mode terang':'Mode gelap'}><span className="knob">{isDark?'🌙':'☀️'}</span></button>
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
        {randomNews.length>0&&(<section className="carousel panel" aria-label="Berita pilihan">
          <div className="carousel-track" style={{transform:`translateX(-${slide*100}%)`,transition:slideAnim?'transform .6s ease':'none'}}
            onTransitionEnd={()=>{if(slide===0){setSlideAnim(false);setSlide(randomNews.length);}else if(slide===randomNews.length+1){setSlideAnim(false);setSlide(1);}}}
            onTouchStart={e=>{window.__tx=e.touches[0].clientX;}}
            onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-(window.__tx||0);if(Math.abs(dx)>40){setSlideAnim(true);setSlide(v=>v+(dx<0?1:-1));}}}>
            {[randomNews[randomNews.length-1],...randomNews,randomNews[0]].map((a,i)=>(
              <article key={a.id+'-'+i} className="carousel-slide" onClick={()=>openActivity(a)}>
                {a.cover?<img src={imgSrc(a.cover)} alt={a.title}/>:<div className="carousel-empty">🎓</div>}
                <div className="carousel-caption"><span className="badge">{a.category}</span><h3>{a.title}</h3><p>{fmtDate(a.date)}</p></div>
              </article>))}
          </div>
          <button className="carousel-btn prev" type="button" aria-label="Sebelumnya" onClick={()=>{setSlideAnim(true);setSlide(v=>v-1);}}>‹</button>
          <button className="carousel-btn next" type="button" aria-label="Berikutnya" onClick={()=>{setSlideAnim(true);setSlide(v=>v+1);}}>›</button>
          <div className="carousel-dots">{randomNews.map((a,i)=>(
            <button key={a.id} type="button" aria-label={`Slide ${i+1}`} className={i===((slide-1+randomNews.length)%randomNews.length)?'dot active':'dot'} onClick={()=>{setSlideAnim(true);setSlide(i+1);}}/>))}</div>
        </section>)}
        <section className="panel about">
          <h2>Tentang HIMA Ilmu Komputer</h2>
          <p>Himpunan Mahasiswa Ilmu Komputer (HIMA ILKOM) adalah organisasi kemahasiswaan di Fakultas Ilmu Komputer Universitas Narotama Surabaya. HIMA ILKOM menjadi wadah aspirasi, pengembangan akademik dan keterampilan, serta jembatan mahasiswa menuju dunia industri melalui pelatihan, workshop, kunjungan industri, pengabdian masyarakat, dan kegiatan pengembangan diri lainnya.</p>
          <p>Ikuti kami di Instagram: <a href="https://www.instagram.com/himailkom_unnar" target="_blank" rel="noreferrer">@himailkom_unnar</a></p>
          <p>Fakultas Ilmu Komputer Universitas Narotama menaungi tiga program studi:</p>
          <div className="prodi-grid">
            <div className="prodi-card"><h3>Sistem Informasi</h3><p>Fokus pada pengelolaan sistem informasi, analisis proses bisnis, basis data, dan pemanfaatan teknologi informasi untuk mendukung keputusan organisasi.</p></div>
            <div className="prodi-card"><h3>Sistem Komputer</h3><p>Fokus pada perangkat keras dan sistem tertanam: mikrokontroler, jaringan komputer, robotika, dan Internet of Things (IoT).</p></div>
            <div className="prodi-card"><h3>Teknik Informatika</h3><p>Fokus pada pengembangan perangkat lunak, algoritma, kecerdasan buatan, dan rekayasa aplikasi web maupun mobile.</p></div>
          </div>
        </section>

        <div className="section-head">
          <h2>Kegiatan HIMA</h2>
          <input className="search" type="search" placeholder="Cari kegiatan…" value={query} onChange={e=>{setQuery(e.target.value);setPageNum(1);}}/>
        </div>
        <div className="filter-bar">
          <label>Dari bulan <input type="month" value={fromMonth} onChange={e=>{setFromMonth(e.target.value);setPageNum(1);}}/></label>
          <label>Sampai bulan <input type="month" value={toMonth} onChange={e=>{setToMonth(e.target.value);setPageNum(1);}}/></label>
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
        :<><div className="grid">{filtered.slice((Math.min(pageNum,Math.max(1,Math.ceil(filtered.length/perPage)))-1)*perPage,(Math.min(pageNum,Math.max(1,Math.ceil(filtered.length/perPage))))*perPage).map((a,i)=>(
          <article key={a.id} className={'card'+(a.highlight?' card-highlight':'')} style={{animationDelay:`${Math.min(i,12)*70}ms`}} onClick={()=>openActivity(a)}>
            {a.cover?<img className="card-cover" src={imgSrc(a.cover)} alt={a.title} loading="lazy" decoding="async"/>
              :<div className="card-cover card-cover-empty">🎓</div>}
            <div className="card-body">
              <span className="badge">{a.highlight?'⭐ Highlight • ':''}{a.category}</span>
              <h3>{a.title}</h3>
              <p className="card-date">{fmtDate(a.date)}</p>
              <span className="card-more">Lihat detail →</span>
            </div>
          </article>))}
        </div>
        {(<div className="pagination">
          <button className="btn btn-ghost" type="button" disabled={pageNum<=1} onClick={()=>{setPageNum(p=>Math.max(1,p-1));document.querySelector('.grid')?.scrollIntoView({behavior:'smooth',block:'start'});}}>‹ Sebelumnya</button>
          {Array.from({length:Math.ceil(filtered.length/perPage)},(_,i)=>i+1).map(n=>(
            <button key={n} type="button" className={'btn '+(n===pageNum?'btn-primary':'btn-ghost')} onClick={()=>{setPageNum(n);document.querySelector('.grid')?.scrollIntoView({behavior:'smooth',block:'start'});}}>{n}</button>))}
          <button className="btn btn-ghost" type="button" disabled={pageNum>=Math.ceil(filtered.length/perPage)} onClick={()=>{setPageNum(p=>Math.min(Math.ceil(filtered.length/perPage),p+1));document.querySelector('.grid')?.scrollIntoView({behavior:'smooth',block:'start'});}}>Berikutnya ›</button>
          <label>Per halaman <select value={perPage} onChange={e=>{setPerPage(Number(e.target.value));setPageNum(1);}}>
            <option value={6}>6</option><option value={9}>9</option><option value={12}>12</option>
            <option value={18}>18</option><option value={24}>24</option><option value={999}>Semua</option>
          </select></label>
        </div>)}
        </>}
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
      <p>Jl. Arief Rahman Hakim No. 51 Surabaya • hima.ilmukomputer@narotama.ac.id • Instagram <a href="https://www.instagram.com/himailkom_unnar" target="_blank" rel="noreferrer">@himailkom_unnar</a></p>
    </footer>
  </>);
}
