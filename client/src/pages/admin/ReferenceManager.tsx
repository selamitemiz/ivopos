import { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import type { Reference } from '../../types';
import { FiPlus, FiEdit2, FiTrash2, FiSave, FiX, FiUpload, FiImage } from 'react-icons/fi';

const EMPTY = { id: '', companyName: '', work: '', logo: '', order: 0 };

export default function ReferenceManager() {
  const qc = useQueryClient();
  const logoRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [isNew, setIsNew] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const { data: refs = [], isLoading } = useQuery<Reference[]>({
    queryKey: ['references'],
    queryFn: () => api.get('/references').then(r => r.data),
  });

  const createM = useMutation({
    mutationFn: (d: typeof form) => api.post('/references', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['references'] }); setSaved(true); setTimeout(() => setSaved(false), 2000); setForm({ ...EMPTY }); setIsNew(false); }
  });
  const updateM = useMutation({
    mutationFn: (d: typeof form) => api.put(`/references/${d.id}`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['references'] }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  });
  const deleteM = useMutation({
    mutationFn: (id: string) => api.delete(`/references/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['references'] }); setDeleteConfirm(null); if (form.id === deleteConfirm) setForm({ ...EMPTY }); }
  });

  const uploadLogo = async (file: File) => {
    setUploading(true);
    try { const fd = new FormData(); fd.append('image', file); const { data: img } = await api.post('/images', fd); setForm(f => ({ ...f, logo: img.url })); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.companyName) return;
    setSaveError('');
    try {
      if (isNew) await createM.mutateAsync(form);
      else await updateM.mutateAsync(form);
    } catch (err: any) { setSaveError(err?.response?.data?.error || 'Kayıt başarısız'); }
  };

  const isPending = createM.isPending || updateM.isPending;
  const showForm = isNew || !!form.id;

  return (
    <AdminLayout>
      <div className="flex gap-6">
        {/* Sol liste */}
        <div className="w-72 flex-shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-800">Referanslar</h1>
            <button onClick={() => { setIsNew(true); setForm({ ...EMPTY }); }}
              className="flex items-center gap-1 text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg">
              <FiPlus size={13} /> Yeni
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" /></div>
            ) : refs.length === 0 ? (
              <p className="text-center text-gray-400 py-10 text-sm">Henüz referans yok</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {refs.map(ref => (
                  <div key={ref.id} className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${form.id === ref.id ? 'bg-orange-50' : ''}`}>
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {ref.logo ? <img src={ref.logo} alt="" className="w-full h-full object-contain p-1" /> : <FiImage size={16} className="text-gray-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-gray-800 truncate">{ref.companyName}</p>
                      {ref.work && <p className="text-xs text-gray-400 truncate">{ref.work}</p>}
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setIsNew(false); setForm({ id: ref.id, companyName: ref.companyName, work: ref.work, logo: ref.logo, order: ref.order }); }}
                        className="p-1.5 text-gray-400 hover:text-blue-500"><FiEdit2 size={13} /></button>
                      <button onClick={() => setDeleteConfirm(ref.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500"><FiTrash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sağ form */}
        <div className="flex-1 min-w-0">
          {showForm ? (
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-gray-800">{isNew ? 'Yeni Referans' : 'Referansı Düzenle'}</h2>
                <div className="flex gap-2">
                  <button onClick={() => setForm({ ...EMPTY })} className="p-2 text-gray-400 hover:text-gray-600"><FiX size={16} /></button>
                  <button onClick={handleSave} disabled={isPending || !form.companyName}
                    className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                    <FiSave size={14} />{isPending ? 'Kaydediliyor...' : saved ? 'Kaydedildi!' : 'Kaydet'}
                  </button>
                </div>
              </div>

              {saveError && <div className="mb-4 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">{saveError}</div>}

              <div className="space-y-5">
                {/* Logo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Şirket Logosu</label>
                  <div className="flex items-center gap-4">
                    <div
                      className="w-32 h-20 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-orange-400 transition-colors overflow-hidden bg-gray-50"
                      onClick={() => logoRef.current?.click()}
                    >
                      {form.logo ? (
                        <img src={form.logo} alt="" className="max-w-full max-h-full object-contain p-2" />
                      ) : (
                        <div className="text-center text-gray-300">
                          {uploading
                            ? <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
                            : <><FiUpload size={20} className="mx-auto mb-1" /><p className="text-xs">Logo Yükle</p></>
                          }
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <button onClick={() => logoRef.current?.click()} disabled={uploading}
                        className="flex items-center gap-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-2 rounded-lg disabled:opacity-50">
                        <FiUpload size={13} /> {uploading ? 'Yükleniyor...' : 'Görsel Seç'}
                      </button>
                      {form.logo && <button onClick={() => setForm(f => ({ ...f, logo: '' }))} className="text-xs text-red-400 hover:text-red-600 block">Logoyu Kaldır</button>}
                      <p className="text-xs text-gray-400">PNG, SVG veya JPG önerilir</p>
                    </div>
                  </div>
                  <input ref={logoRef} type="file" accept="image/*" className="hidden"
                    onChange={e => e.target.files?.[0] && uploadLogo(e.target.files[0])} />
                </div>

                {/* Şirket Adı */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Şirket Adı *</label>
                  <input type="text" value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))}
                    placeholder="örn: ABC Holding"
                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
                </div>

                {/* Yapılan İş */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Yapılan İş</label>
                  <textarea value={form.work} onChange={e => setForm(f => ({ ...f, work: e.target.value }))}
                    placeholder="örn: ERP & CRM Entegrasyonu, E-Ticaret Çözümü..."
                    rows={2}
                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400 resize-none" />
                </div>

                {/* Sıra */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Görünme Sırası</label>
                  <input type="number" min={0} value={form.order} onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value) || 0 }))}
                    className="w-24 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <div className="text-5xl mb-4">🏢</div>
              <h3 className="text-lg font-bold text-gray-600 mb-2">Referans Ekleyin</h3>
              <p className="text-sm text-gray-400 mb-6">Sol listeden düzenlemek için seçin ya da yeni referans ekleyin.</p>
              <button onClick={() => { setIsNew(true); setForm({ ...EMPTY }); }}
                className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium">
                + Yeni Referans Ekle
              </button>
            </div>
          )}
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-gray-800 mb-2">Referansı Sil</h3>
            <p className="text-sm text-gray-500 mb-6">Bu referansı kalıcı olarak silmek istediğinize emin misiniz?</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg text-sm hover:bg-gray-50">İptal</button>
              <button onClick={() => deleteM.mutate(deleteConfirm)} disabled={deleteM.isPending}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-lg text-sm disabled:opacity-50">
                {deleteM.isPending ? 'Siliniyor...' : 'Sil'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
