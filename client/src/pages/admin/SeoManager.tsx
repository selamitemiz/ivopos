import { useState } from 'react';
import AdminLayout from './AdminLayout';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import { FiSave, FiGlobe } from 'react-icons/fi';

const PAGES = [
  { key: '/', label: 'Ana Sayfa' },
  { key: '/urunler', label: 'Ürünler' },
  { key: '/kurumsal', label: 'Kurumsal' },
  { key: '/iletisim', label: 'İletişim' },
];

export default function SeoManager() {
  const [selectedPage, setSelectedPage] = useState('/');
  const [local, setLocal] = useState<Record<string,string>|null>(null);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<'page'|'global'>('page');

  const { data: meta, refetch } = useQuery({
    queryKey: ['seo-meta', selectedPage],
    queryFn: () => api.get(`/seo/meta/${encodeURIComponent(selectedPage)}`).then(r=>r.data)
  });

  const { data: global, refetch: refetchGlobal } = useQuery({
    queryKey: ['seo-global'],
    queryFn: () => api.get('/seo/global').then(r=>r.data)
  });

  const [localGlobal, setLocalGlobal] = useState<Record<string,string>|null>(null);

  const updateMeta = useMutation({
    mutationFn: (d:any) => api.put(`/seo/meta/${encodeURIComponent(selectedPage)}`, d),
    onSuccess: () => { refetch(); setLocal(null); setSaved(true); setTimeout(()=>setSaved(false),2000); }
  });

  const updateGlobal = useMutation({
    mutationFn: (d:any) => api.put('/seo/global', d),
    onSuccess: () => { refetchGlobal(); setLocalGlobal(null); setSaved(true); setTimeout(()=>setSaved(false),2000); }
  });

  const working = local || meta || {};
  const workingGlobal = localGlobal || global || {};

  const fields = [
    { key:'title', label:'Sayfa Başlığı (Title Tag)', placeholder:'Toya Yazılım | Sayfa' },
    { key:'description', label:'Meta Açıklama', placeholder:'Sayfa açıklaması (150-160 karakter önerilir)' },
    { key:'keywords', label:'Anahtar Kelimeler', placeholder:'kelime1, kelime2, kelime3' },
    { key:'ogTitle', label:'Open Graph Başlık', placeholder:'Sosyal medya başlığı' },
    { key:'ogDescription', label:'Open Graph Açıklama', placeholder:'Sosyal medya açıklaması' },
    { key:'ogImage', label:'Open Graph Görsel URL', placeholder:'https://...' },
    { key:'canonical', label:'Canonical URL', placeholder:'https://siteadi.com/sayfa' },
    { key:'robots', label:'Robots', placeholder:'index, follow' },
  ];

  return (
    <AdminLayout>
      <div className="max-w-3xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">SEO Yönetimi</h1>

        <div className="flex gap-2 mb-6">
          <button onClick={()=>setTab('page')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab==='page'?'bg-[#0a2540] text-white':'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>Sayfa SEO</button>
          <button onClick={()=>setTab('global')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab==='global'?'bg-[#0a2540] text-white':'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>Global Ayarlar</button>
        </div>

        {tab==='page'&&(
          <div>
            <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Sayfa Seç</p>
              <div className="flex flex-wrap gap-2">
                {PAGES.map(p=>(
                  <button key={p.key} onClick={()=>{setSelectedPage(p.key);setLocal(null);}} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedPage===p.key?'bg-orange-500 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-bold text-gray-700 flex items-center gap-2"><FiGlobe size={16}/> {PAGES.find(p=>p.key===selectedPage)?.label || selectedPage}</h2>
                <button onClick={()=>updateMeta.mutateAsync(working)} disabled={updateMeta.isPending} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                  <FiSave size={14}/>{saved?'Kaydedildi!':'Kaydet'}
                </button>
              </div>
              {fields.map(f=>(
                <div key={f.key}>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">{f.label}</label>
                  {f.key==='description'||f.key==='ogDescription'?(
                    <textarea value={(working as any)[f.key]||''} onChange={e=>setLocal({...working,[f.key]:e.target.value})} placeholder={f.placeholder} rows={3} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400 resize-none"/>
                  ):(
                    <input type="text" value={(working as any)[f.key]||''} onChange={e=>setLocal({...working,[f.key]:e.target.value})} placeholder={f.placeholder} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400"/>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab==='global'&&(
          <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-gray-700">Global SEO Ayarları</h2>
              <button onClick={()=>updateGlobal.mutateAsync(workingGlobal)} disabled={updateGlobal.isPending} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                <FiSave size={14}/>{saved?'Kaydedildi!':'Kaydet'}
              </button>
            </div>
            {[{k:'siteName',l:'Site Adı'},{k:'defaultTitle',l:'Varsayılan Başlık'},{k:'defaultDescription',l:'Varsayılan Açıklama'},{k:'defaultOgImage',l:'Varsayılan OG Görsel URL'}].map(f=>(
              <div key={f.k}>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">{f.l}</label>
                <input type="text" value={(workingGlobal as any)[f.k]||''} onChange={e=>setLocalGlobal({...workingGlobal,[f.k]:e.target.value})} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400"/>
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">robots.txt İçeriği</label>
              <textarea value={(workingGlobal as any).robotsTxt||''} onChange={e=>setLocalGlobal({...workingGlobal,robotsTxt:e.target.value})} rows={6} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-orange-400 resize-none"/>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
