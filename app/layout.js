import './globals.css';
const SITE='https://www.hima-ilmu-komputer-universitas-narotama.web.id';
export const metadata={
  metadataBase:new URL(SITE),
  title:'HIMA ILKOM — Universitas Narotama Surabaya',
  description:'Website resmi Himpunan Mahasiswa Ilmu Komputer (HIMA ILKOM) Universitas Narotama Surabaya. Lihat kegiatan, workshop, dan pelatihan kami.',
  openGraph:{title:'HIMA ILKOM — Universitas Narotama Surabaya',description:'Website resmi Himpunan Mahasiswa Ilmu Komputer (HIMA ILKOM) Universitas Narotama Surabaya. Lihat kegiatan, workshop, dan pelatihan kami.',url:SITE,siteName:'HIMA ILKOM',locale:'id_ID',type:'website',images:[{url:'/og-image.png',width:1200,height:630,alt:'HIMA ILKOM Universitas Narotama Surabaya'}]},
  twitter:{card:'summary_large_image',title:'HIMA ILKOM — Universitas Narotama Surabaya',description:'Website resmi Himpunan Mahasiswa Ilmu Komputer (HIMA ILKOM) Universitas Narotama Surabaya.',images:['/og-image.png']},
};
export default function RootLayout({children}){return(<html lang="id"><body>{children}</body></html>);}
