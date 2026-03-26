import { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import { FiTrash2, FiUpload, FiCopy } from 'react-icons/fi';

interface ImageItem {
  id: string;
  filename: string;
  original_name: string;
  size: number;
  url: string;
  created_at: string;
}

export default function ImageLibrary() {
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: images = [], isLoading } = useQuery<ImageItem[]>({
    queryKey: ['images'],
    queryFn: () => api.get('/images').then((r) => r.data)
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/images/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['images'] })
  });

  const handleUpload = async (files: FileList) => {
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('image', file);
        await api.post('/images', fd);
      }
      qc.invalidateQueries({ queryKey: ['images'] });
    } finally {
      setUploading(false);
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(window.location.origin + url);
    setCopied(url);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  };

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Görsel Kütüphanesi</h1>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
          >
            <FiUpload size={16} />
            {uploading ? 'Yükleniyor...' : 'Görsel Yükle'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && handleUpload(e.target.files)} />
        </div>

        <div
          className="border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center mb-8 cursor-pointer hover:border-orange-400 transition-colors"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); e.dataTransfer.files && handleUpload(e.dataTransfer.files); }}
        >
          <FiUpload size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-400 text-sm">Dosyaları buraya sürükleyin veya tıklayarak seçin</p>
          <p className="text-gray-300 text-xs mt-1">JPG, PNG, WebP, GIF, SVG — Max 10MB</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-32"><div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : images.length === 0 ? (
          <p className="text-center text-gray-400 py-12">Henüz görsel yüklenmemiş</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {images.map((img) => (
              <div key={img.id} className="group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                <div className="aspect-square overflow-hidden bg-gray-100">
                  <img src={img.url} alt={img.original_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-2">
                  <p className="text-xs text-gray-500 truncate" title={img.original_name}>{img.original_name}</p>
                  <p className="text-xs text-gray-300">{formatSize(img.size)}</p>
                </div>
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() => copyUrl(img.url)}
                    className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-gray-700 hover:bg-orange-500 hover:text-white transition-colors"
                    title="URL'yi Kopyala"
                  >
                    {copied === img.url ? '✓' : <FiCopy size={14} />}
                  </button>
                  <button
                    onClick={() => deleteMutation.mutate(img.id)}
                    className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-gray-700 hover:bg-red-500 hover:text-white transition-colors"
                    title="Sil"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
