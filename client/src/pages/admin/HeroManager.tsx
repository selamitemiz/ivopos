import { useState, useRef, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { useContent, useUpdateContent } from '../../hooks/useContent';
import { FiPlus, FiTrash2, FiUpload, FiSave } from 'react-icons/fi';
import api from '../../hooks/useApi';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  bgColor: string;
  btn1Text: string;
  btn1Link: string;
  btn2Text: string;
  btn2Link: string;
}

interface HeroData {
  slides: Slide[];
}

const EMPTY_SLIDE: Slide = {
  id: Date.now(),
  title: '',
  subtitle: '',
  image: '',
  bgColor: '#0a2540',
  btn1Text: 'İNCELE',
  btn1Link: '#',
  btn2Text: 'TEKLİF AL',
  btn2Link: '/iletisim'
};

export default function HeroManager() {
  const { data, isLoading } = useContent('hero');
  const updateContent = useUpdateContent('hero');
  const [local, setLocal] = useState<HeroData | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const content: HeroData = local ?? data ?? { slides: [{ ...EMPTY_SLIDE }] };

  useEffect(() => {
    if (data && !local) setLocal(data);
  }, [data]);

  const updateSlide = (field: keyof Slide, value: string) => {
    const updated = content.slides.map((s, i) =>
      i === activeIdx ? { ...s, [field]: value } : s
    );
    setLocal({ slides: updated });
  };

  const addSlide = () => {
    const updated = [...content.slides, { ...EMPTY_SLIDE, id: Date.now() }];
    setLocal({ slides: updated });
    setActiveIdx(updated.length - 1);
  };

  const removeSlide = (i: number) => {
    if (content.slides.length <= 1) return;
    const updated = content.slides.filter((_, idx) => idx !== i);
    setLocal({ slides: updated });
    setActiveIdx(Math.max(0, i - 1));
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data: img } = await api.post('/images', fd);
      updateSlide('image', img.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    await updateContent.mutateAsync(content);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (isLoading) return <AdminLayout><div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" /></div></AdminLayout>;

  const slide = content.slides[activeIdx];

  return (
    <AdminLayout>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Hero Slider</h1>
          <button onClick={handleSave} disabled={updateContent.isPending} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors disabled:opacity-50">
            <FiSave size={16} />
            {saved ? 'Kaydedildi!' : 'Kaydet'}
          </button>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {content.slides.map((s, i) => (
            <div key={s.id} className="relative">
              <button onClick={() => setActiveIdx(i)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeIdx === i ? 'bg-[#0a2540] text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>
                Slayt {i + 1}
              </button>
              {content.slides.length > 1 && (
                <button onClick={() => removeSlide(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600">
                  <FiTrash2 size={10} />
                </button>
              )}
            </div>
          ))}
          <button onClick={addSlide} className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium text-orange-500 border-2 border-dashed border-orange-300 hover:border-orange-500 transition-colors">
            <FiPlus size={16} /> Slayt Ekle
          </button>
        </div>

        {slide && (
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Arka Plan Görseli</label>
              <div
                className="relative w-full h-48 rounded-xl overflow-hidden border-2 border-dashed border-gray-200 cursor-pointer hover:border-orange-400 transition-colors flex items-center justify-center"
                style={{ background: slide.image ? `url(${slide.image}) center/cover` : slide.bgColor }}
                onClick={() => fileRef.current?.click()}
              >
                {!slide.image && <div className="text-center text-white"><FiUpload size={24} className="mx-auto mb-2" /><p className="text-sm">Resim yükle</p></div>}
                {uploading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" /></div>}
                {slide.image && <div className="absolute bottom-2 right-2 bg-black/50 text-white px-3 py-1 rounded-lg text-xs"><FiUpload size={12} className="inline mr-1" />Değiştir</div>}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
              {!slide.image && (
                <div className="mt-2 flex items-center gap-2">
                  <label className="text-xs text-gray-500">Arka Plan Rengi</label>
                  <input type="color" value={slide.bgColor} onChange={(e) => updateSlide('bgColor', e.target.value)} className="w-8 h-8 rounded cursor-pointer border border-gray-200" />
                </div>
              )}
              {slide.image && <button onClick={() => updateSlide('image', '')} className="mt-2 text-xs text-red-500 hover:text-red-700">Resmi Kaldır</button>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Başlık</label>
              <input type="text" value={slide.title} onChange={(e) => updateSlide('title', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Alt Metin</label>
              <textarea value={slide.subtitle} onChange={(e) => updateSlide('subtitle', e.target.value)} rows={2} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400 resize-none" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Buton 1 Metni</label>
                <input type="text" value={slide.btn1Text} onChange={(e) => updateSlide('btn1Text', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Buton 1 Linki</label>
                <input type="text" value={slide.btn1Link} onChange={(e) => updateSlide('btn1Link', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Buton 2 Metni</label>
                <input type="text" value={slide.btn2Text} onChange={(e) => updateSlide('btn2Text', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Buton 2 Linki</label>
                <input type="text" value={slide.btn2Link} onChange={(e) => updateSlide('btn2Link', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
