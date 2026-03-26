import { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import type { Download } from '../../types';
import { FiPlus, FiEdit2, FiTrash2, FiSave, FiX, FiUpload, FiImage } from 'react-icons/fi';

const EMPTY = { id: '', name: '', logo: '', downloadUrl: '', order: 0 };

export default function DownloadManager() {
  const qc = useQueryClient();
  const logoRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [isNew, setIsNew] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const { data: items = [], isLoading } = useQuery<Download[]>({
    queryKey: ['downloads'],
    queryFn: () => api.get('/downloads').then(r => r.data),
  });

  const createM = useMutation({
    mutationFn: (d: typeof form) => api.post('/downloads', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['downloads'] }); setSaved(true); setTimeout(() => setSaved(false), 2000); setForm({ ...EMPTY }); setIsNew(false); }
  });
  const updateM = useMutation({
    mutationFn: (d: typeof form) => api.put(`/downloads/${d.id}`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['downloads'] }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  });
  const deleteM = useMutation({
    mutationFn: (id: string) => api.delete(`/downloads/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['downloads'] }); setDeleteConfirm(null); if (form.id === deleteConfirm) setForm({ ...EMPTY }); }
  });

  const uploadLogo = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data: img } = await api.post('/images', fd);
      setForm(f => ({ ...f, logo: img.url }));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaveError('');
    if (!form.name.trim()) { setSaveError('Program adı zorunludur.'); return; }
    try {
      if (isNew) await createM.mutateAsync(form);
      else await updateM.mutateAsync(form);
    } catch { setSaveError('Kayıt sırasında hata oluştu.'); }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">İndirme Merkezi</h1>
          <button
            onClick={() => { setForm({ ...EMPTY }); setIsNew(true); setSaveError(''); }}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
          >
            <FiPlus size={16} /> Yeni Ekle
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sol: Liste */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-700">Kayıtlar ({items.length})</h2>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" /></div>
            ) : items.length === 0 ? (
              <p className="text-center text-gray-400 py-10">Henüz kayıt yok</p>
            ) : (
              <ul className="divide-y divide-gray-50">
                {items.map(item => (
                  <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                    {item.logo ? (
                      <img src={item.logo} alt={item.name} className="h-10 w-10 object-contain rounded-lg border border-gray-100" />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center"><FiImage size={16} className="text-gray-400" /></div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 text-sm truncate">{item.name}</p>
                      <p className="text-xs text-gray-400 truncate">{item.downloadUrl || '—'}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setForm({ ...item }); setIsNew(false); setSaveError(''); }} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors"><FiEdit2 size={14} /></button>
                      <button onClick={() => setDeleteConfirm(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"><FiTrash2 size={14} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Sağ: Form */}
          {(isNew || form.id) && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-700">{isNew ? 'Yeni Kayıt' : 'Düzenle'}</h2>
                <button onClick={() => { setForm({ ...EMPTY }); setIsNew(false); }} className="text-gray-400 hover:text-gray-600"><FiX size={18} /></button>
              </div>

              {/* Logo */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Program Logosu</label>
                <div
                  onClick={() => logoRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 transition-colors"
                >
                  {form.logo ? (
                    <img src={form.logo} alt="logo" className="h-16 object-contain" />
                  ) : (
                    <>
                      <FiUpload size={24} className="text-gray-300 mb-2" />
                      <p className="text-xs text-gray-400">{uploading ? 'Yükleniyor...' : 'Logo seçin'}</p>
                    </>
                  )}
                </div>
                <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && uploadLogo(e.target.files[0])} />
                {form.logo && <button onClick={() => setForm(f => ({ ...f, logo: '' }))} className="text-xs text-red-400 hover:text-red-600 mt-1">Logoyu kaldır</button>}
              </div>

              {/* Program Adı */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Program Adı *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="Toya ERP Setup"
                />
              </div>

              {/* İndirme Linki */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">İndirme Linki</label>
                <input
                  value={form.downloadUrl}
                  onChange={e => setForm(f => ({ ...f, downloadUrl: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="https://..."
                />
              </div>

              {/* Sıra */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-1">Gösterim Sırası</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={e => setForm(f => ({ ...f, order: Number(e.target.value) }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              {saveError && <p className="text-red-500 text-xs mb-3">{saveError}</p>}
              {saved && <p className="text-green-500 text-xs mb-3">Kaydedildi!</p>}

              <button
                onClick={handleSave}
                disabled={createM.isPending || updateM.isPending}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium disabled:opacity-50"
              >
                <FiSave size={15} />
                {createM.isPending || updateM.isPending ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Silme onayı */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="font-semibold text-gray-800 mb-2">Kaydı Sil</h3>
            <p className="text-gray-500 text-sm mb-5">Bu kaydı silmek istediğinizden emin misiniz?</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors">İptal</button>
              <button onClick={() => deleteM.mutate(deleteConfirm)} className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors">Sil</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
