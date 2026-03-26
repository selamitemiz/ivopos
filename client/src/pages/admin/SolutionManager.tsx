import { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { useContent, useUpdateContent } from '../../hooks/useContent';
import { FiPlus, FiTrash2, FiUpload, FiSave, FiExternalLink } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import api from '../../hooks/useApi';

interface Card {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string;
  slug: string;
}

function toSlug(text: string) {
  return text.toLowerCase()
    .replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function SolutionManager() {
  const { data, isLoading } = useContent('solutions');
  const updateContent = useUpdateContent('solutions');
  const [local, setLocal] = useState<{ title: string; subtitle: string; cards: Card[] } | null>(null);
  const [uploading, setUploading] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadingCard = useRef<number | null>(null);

  const content = local ?? data ?? { title: '', subtitle: '', cards: [] };

  const updateField = (field: string, value: string) => setLocal({ ...content, [field]: value });
  const updateCard = (id: number, field: keyof Card, value: string) =>
    setLocal({ ...content, cards: content.cards.map((c) => c.id === id ? { ...c, [field]: value } : c) });
  const handleTitleChange = (id: number, value: string) => {
    const card = content.cards.find((c) => c.id === id);
    const slugChanged = card?.slug && card.slug !== toSlug(card.title);
    setLocal({ ...content, cards: content.cards.map((c) => c.id === id ? { ...c, title: value, slug: slugChanged ? c.slug : toSlug(value) } : c) });
  };
  const addCard = () => {
    const newCard: Card = { id: Date.now(), title: 'Yeni Kart', description: 'Açıklama metni', image: '', link: '#', slug: 'yeni-kart' };
    setLocal({ ...content, cards: [...content.cards, newCard] });
  };
  const removeCard = (id: number) => setLocal({ ...content, cards: content.cards.filter((c) => c.id !== id) });

  const handleUpload = async (file: File, cardId: number) => {
    setUploading(cardId);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data: img } = await api.post('/images', fd);
      updateCard(cardId, 'image', img.url);
    } finally { setUploading(null); }
  };

  const handleSave = async () => {
    await updateContent.mutateAsync(content);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (isLoading) return <AdminLayout><div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" /></div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Çözüm Kartları</h1>
          <button onClick={handleSave} disabled={updateContent.isPending} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors">
            <FiSave size={16} />
            {saved ? 'Kaydedildi!' : 'Kaydet'}
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Bölüm Başlığı</label>
            <input type="text" value={content.title} onChange={(e) => updateField('title', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Alt Başlık</label>
            <input type="text" value={content.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
          </div>
        </div>

        <div className="space-y-4">
          {content.cards.map((card) => (
            <div key={card.id} className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-start gap-5">
                <div
                  className="relative w-32 h-24 rounded-xl overflow-hidden border-2 border-dashed border-gray-200 cursor-pointer hover:border-orange-400 transition-colors flex-shrink-0 flex items-center justify-center bg-gray-50"
                  onClick={() => { uploadingCard.current = card.id; fileRef.current?.click(); }}
                >
                  {card.image ? <img src={card.image} alt={card.title} className="w-full h-full object-cover" /> : <div className="text-center text-gray-400"><FiUpload size={20} className="mx-auto mb-1" /><p className="text-xs">Resim</p></div>}
                  {uploading === card.id && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /></div>}
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Başlık</label>
                    <input type="text" value={card.title} onChange={(e) => handleTitleChange(card.id, e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-gray-500 mb-1 block">Slug (URL)</label>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-400">/cozum/</span>
                        <input type="text" value={card.slug || ''} onChange={(e) => updateCard(card.id, 'slug', e.target.value)} className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
                      </div>
                    </div>
                    <div className="flex flex-col justify-end">
                      {card.slug && <Link to={`/cozum/${card.slug}`} target="_blank" className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-700 mt-auto pb-2"><FiExternalLink size={12} /> Sayfayı Gör</Link>}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Açıklama</label>
                    <textarea value={card.description} onChange={(e) => updateCard(card.id, 'description', e.target.value)} rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400 resize-none" />
                  </div>
                </div>
                <button onClick={() => removeCard(card.id)} className="text-red-400 hover:text-red-600 transition-colors p-1"><FiTrash2 size={18} /></button>
              </div>
            </div>
          ))}
          <button onClick={addCard} className="w-full py-4 rounded-2xl border-2 border-dashed border-gray-300 hover:border-orange-400 text-gray-400 hover:text-orange-500 transition-colors flex items-center justify-center gap-2 font-medium">
            <FiPlus size={20} /> Yeni Kart Ekle
          </button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0] && uploadingCard.current !== null) handleUpload(e.target.files[0], uploadingCard.current); }} />
      </div>
    </AdminLayout>
  );
}
