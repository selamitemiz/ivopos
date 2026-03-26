import { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { useContent, useUpdateContent } from '../../hooks/useContent';
import type { ThemeContent } from '../../types';
import { FiSave, FiUpload, FiRefreshCw } from 'react-icons/fi';
import api from '../../hooks/useApi';

const DEFAULT_THEME: ThemeContent = {
  colors: { primary:'#f97316', secondary:'#0a2540', accent:'#0d3b6e', background:'#f8fafc', surface:'#ffffff', text:'#1a1a2e', textMuted:'#64748b' },
  typography: { fontFamily:'Inter, sans-serif', fontFamilyHeading:'Inter, sans-serif', fontSizeBase:'16px', h1:{size:'2.5rem',weight:'700'}, h2:{size:'2rem',weight:'700'}, h3:{size:'1.5rem',weight:'600'}, lineHeight:'1.6' },
  spacing: { sectionPaddingY:'80px', cardBorderRadius:'16px', buttonBorderRadius:'8px' },
  logo:'', favicon:''
};

export default function ThemeEditor() {
  const { data, isLoading } = useContent('theme');
  const update = useUpdateContent('theme');
  const [local, setLocal] = useState<ThemeContent|null>(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [tab, setTab] = useState<'colors'|'typography'|'spacing'|'assets'>('colors');
  const [uploading, setUploading] = useState<'logo'|'favicon'|null>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const faviconRef = useRef<HTMLInputElement>(null);

  const working: ThemeContent = {
    ...DEFAULT_THEME,
    ...(data || {}),
    ...(local || {}),
    colors: { ...DEFAULT_THEME.colors, ...(data?.colors || {}), ...(local?.colors || {}) },
    typography: { ...DEFAULT_THEME.typography, ...(data?.typography || {}), ...(local?.typography || {}) },
    spacing: { ...DEFAULT_THEME.spacing, ...(data?.spacing || {}), ...(local?.spacing || {}) },
  };

  const setColor = (key: string, val: string) => setLocal({...working, colors:{...working.colors,[key]:val}});
  const setTypo = (key: string, val: string) => setLocal({...working, typography:{...working.typography,[key]:val}});
  const setSpacing = (key: string, val: string) => setLocal({...working, spacing:{...working.spacing,[key]:val}});
  const setH = (level:'h1'|'h2'|'h3', field:'size'|'weight', val:string) => setLocal({...working, typography:{...working.typography,[level]:{...working.typography[level],[field]:val}}});

  const handleUpload = async (file:File, type:'logo'|'favicon') => {
    setUploading(type);
    try {
      const fd = new FormData(); fd.append('image',file);
      const {data:img} = await api.post('/images',fd);
      setLocal({...working,[type]:img.url});
    } finally { setUploading(null); }
  };

  const handleSave = async () => {
    setSaveError('');
    try {
      await update.mutateAsync(working);
      setSaved(true);
      setTimeout(()=>setSaved(false),2000);
      const root = document.documentElement;
      const {colors,typography,spacing} = working;
      Object.entries(colors).forEach(([k,v])=>root.style.setProperty(`--color-${k.replace(/([A-Z])/g,'-$1').toLowerCase()}`,v as string));
      if(typography.fontFamily) root.style.setProperty('--font-family',typography.fontFamily);
      if(spacing.sectionPaddingY) root.style.setProperty('--section-padding-y',spacing.sectionPaddingY);
      if(spacing.cardBorderRadius) root.style.setProperty('--card-border-radius',spacing.cardBorderRadius);
      if(spacing.buttonBorderRadius) root.style.setProperty('--btn-border-radius',spacing.buttonBorderRadius);
    } catch(err: any) {
      setSaveError(err?.response?.data?.error || err?.message || 'Kayıt başarısız');
    }
  };

  const colorFields = [
    {k:'primary',l:'Ana Renk (Butonlar, Linkler)'},
    {k:'secondary',l:'İkincil Renk (Navbar, Footer)'},
    {k:'accent',l:'Vurgu Rengi'},
    {k:'background',l:'Sayfa Arka Planı'},
    {k:'surface',l:'Kart/Panel Yüzeyi'},
    {k:'text',l:'Ana Metin Rengi'},
    {k:'textMuted',l:'Soluk Metin Rengi'},
  ];

  return (
    <AdminLayout>
      <div className="max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Tema Editörü</h1>
          <div className="flex gap-3">
            <button onClick={()=>setLocal(DEFAULT_THEME)} className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2.5 rounded-lg text-sm hover:bg-gray-50">
              <FiRefreshCw size={14}/> Sıfırla
            </button>
            <button onClick={handleSave} disabled={update.isPending||isLoading} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm disabled:opacity-50">
              <FiSave size={16}/>{update.isPending?'Kaydediliyor...':saved?'Kaydedildi!':'Kaydet & Uygula'}
            </button>
          </div>
        </div>

        {saveError&&(
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">
            Hata: {saveError}
          </div>
        )}

        <div className="flex gap-2 mb-6">
          {(['colors','typography','spacing','assets'] as const).map(t=>(
            <button key={t} onClick={()=>setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${tab===t?'bg-[#0a2540] text-white':'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {t==='colors'?'Renkler':t==='typography'?'Yazı Tipleri':t==='spacing'?'Boşluklar':'Logo & Favicon'}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          {tab==='colors'&&(
            <div className="space-y-4">
              <h2 className="font-bold text-gray-700 mb-4">Renk Paleti</h2>
              {colorFields.map(f=>(
                <div key={f.k} className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-600 mb-1">{f.l}</label>
                    <div className="flex items-center gap-3">
                      <input type="color" value={(working.colors as any)[f.k]||'#000000'} onChange={e=>setColor(f.k,e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 p-0.5"/>
                      <input type="text" value={(working.colors as any)[f.k]||''} onChange={e=>setColor(f.k,e.target.value)} className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-orange-400"/>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-xl border border-gray-200 shadow-sm" style={{background:(working.colors as any)[f.k]}}/>
                </div>
              ))}
            </div>
          )}

          {tab==='typography'&&(
            <div className="space-y-4">
              <h2 className="font-bold text-gray-700 mb-4">Yazı Tipi Ayarları</h2>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Body Font Family</label>
                <input type="text" value={working.typography.fontFamily} onChange={e=>setTypo('fontFamily',e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Başlık Font Family</label>
                <input type="text" value={working.typography.fontFamilyHeading} onChange={e=>setTypo('fontFamilyHeading',e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400"/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Temel Font Boyutu</label>
                  <input type="text" value={working.typography.fontSizeBase} onChange={e=>setTypo('fontSizeBase',e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Satır Yüksekliği</label>
                  <input type="text" value={working.typography.lineHeight} onChange={e=>setTypo('lineHeight',e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400"/>
                </div>
              </div>
              {(['h1','h2','h3'] as const).map(level=>(
                <div key={level} className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{level.toUpperCase()} Boyut</label>
                    <input type="text" value={working.typography[level].size} onChange={e=>setH(level,'size',e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400"/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{level.toUpperCase()} Kalınlık</label>
                    <select value={working.typography[level].weight} onChange={e=>setH(level,'weight',e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none">
                      {['300','400','500','600','700','800','900'].map(w=><option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab==='spacing'&&(
            <div className="space-y-4">
              <h2 className="font-bold text-gray-700 mb-4">Boşluk & Boyut Ayarları</h2>
              {[{k:'sectionPaddingY',l:'Bölüm Dikey Boşluk (px)'},{k:'cardBorderRadius',l:'Kart Köşe Yuvarlaklığı'},{k:'buttonBorderRadius',l:'Buton Köşe Yuvarlaklığı'}].map(f=>(
                <div key={f.k}>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">{f.l}</label>
                  <input type="text" value={(working.spacing as any)[f.k]||''} onChange={e=>setSpacing(f.k,e.target.value)} placeholder="örn: 80px" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400"/>
                </div>
              ))}
            </div>
          )}

          {tab==='assets'&&(
            <div className="space-y-6">
              <h2 className="font-bold text-gray-700 mb-4">Logo & Favicon</h2>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-3">Site Logosu</label>
                <div className="flex items-center gap-4">
                  <div className="w-40 h-16 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-orange-400 transition-colors overflow-hidden" onClick={()=>logoRef.current?.click()}>
                    {working.logo?<img src={working.logo} alt="logo" className="max-h-full max-w-full object-contain"/>:<div className="text-center text-gray-400 text-xs"><FiUpload size={18} className="mx-auto mb-1"/>Logo Yükle</div>}
                    {uploading==='logo'&&<div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"/>}
                  </div>
                  {working.logo&&<button onClick={()=>setLocal({...working,logo:''})} className="text-xs text-red-500">Kaldır</button>}
                </div>
                <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={e=>e.target.files?.[0]&&handleUpload(e.target.files[0],'logo')}/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-3">Favicon</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-orange-400 transition-colors overflow-hidden" onClick={()=>faviconRef.current?.click()}>
                    {working.favicon?<img src={working.favicon} alt="favicon" className="w-full h-full object-contain"/>:<div className="text-center text-gray-400 text-xs"><FiUpload size={14} className="mx-auto mb-0.5"/>Favicon</div>}
                    {uploading==='favicon'&&<div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"/>}
                  </div>
                  {working.favicon&&<button onClick={()=>setLocal({...working,favicon:''})} className="text-xs text-red-500">Kaldır</button>}
                </div>
                <input ref={faviconRef} type="file" accept="image/*,.ico" className="hidden" onChange={e=>e.target.files?.[0]&&handleUpload(e.target.files[0],'favicon')}/>
                <p className="text-xs text-gray-400 mt-2">ICO, PNG veya SVG formatı önerilir. 32x32 veya 64x64 px.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
