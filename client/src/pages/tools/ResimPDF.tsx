import { useState, useRef, useCallback } from 'react';
import ToolLayout from '../../components/tools/ToolLayout';
import { FiUpload, FiDownload, FiTrash2, FiArrowUp, FiArrowDown } from 'react-icons/fi';
import jsPDF from 'jspdf';

interface ImgItem {
  id: string;
  url: string;
  name: string;
  w: number;
  h: number;
}

export default function ResimPDF() {
  const [images, setImages] = useState<ImgItem[]>([]);
  const [generating, setGenerating] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadFiles = (files: FileList | File[]) => {
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        setImages(prev => [...prev, { id: Math.random().toString(36).slice(2), url, name: file.name, w: img.naturalWidth, h: img.naturalHeight }]);
      };
      img.src = url;
    });
  };

  const remove = (id: string) => setImages(prev => prev.filter(i => i.id !== id));
  const move = (id: string, dir: -1 | 1) => {
    setImages(prev => {
      const idx = prev.findIndex(i => i.id === id);
      const next = idx + dir;
      if (next < 0 || next >= prev.length) return prev;
      const arr = [...prev];
      [arr[idx], arr[next]] = [arr[next], arr[idx]];
      return arr;
    });
  };

  const generate = async () => {
    if (images.length === 0) return;
    setGenerating(true);
    try {
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageW = 210;
      const pageH = 297;
      const margin = 10;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;

      for (let i = 0; i < images.length; i++) {
        if (i > 0) pdf.addPage();
        const item = images[i];
        const ratio = item.w / item.h;
        let w = maxW;
        let h = w / ratio;
        if (h > maxH) { h = maxH; w = h * ratio; }
        const x = (pageW - w) / 2;
        const y = (pageH - h) / 2;

        await new Promise<void>(resolve => {
          const canvas = document.createElement('canvas');
          canvas.width = item.w;
          canvas.height = item.h;
          const ctx = canvas.getContext('2d')!;
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
            pdf.addImage(dataUrl, 'JPEG', x, y, w, h);
            resolve();
          };
          img.src = item.url;
        });
      }

      pdf.save('resimler.pdf');
    } finally {
      setGenerating(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    loadFiles(e.dataTransfer.files);
  }, []);

  return (
    <ToolLayout title="Resim → PDF" description="Birden fazla resmi sıralayıp tek bir PDF dosyasına dönüştürün." icon="📄">
      <div className="space-y-4">
        <div
          className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 transition-colors"
          onClick={() => fileRef.current?.click()}
          onDrop={onDrop}
          onDragOver={e => e.preventDefault()}
        >
          <FiUpload size={32} className="text-gray-300 mb-3" />
          <p className="text-sm text-gray-400">Resimleri sürükle-bırak veya tıkla</p>
          <p className="text-xs text-gray-300 mt-1">PNG, JPG, WebP — birden fazla seçebilirsiniz</p>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={e => e.target.files && loadFiles(e.target.files)} />

        {images.length > 0 && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-700">{images.length} Resim</h2>
              <button onClick={() => setImages([])} className="text-xs text-red-400 hover:text-red-600">Tümünü temizle</button>
            </div>

            {images.map((img, idx) => (
              <div key={img.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100">
                <img src={img.url} alt={img.name} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">{img.name}</p>
                  <p className="text-xs text-gray-400">{img.w} × {img.h} px</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => move(img.id, -1)} disabled={idx === 0} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500"><FiArrowUp size={14} /></button>
                  <button onClick={() => move(img.id, 1)} disabled={idx === images.length - 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500"><FiArrowDown size={14} /></button>
                  <button onClick={() => remove(img.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500"><FiTrash2 size={14} /></button>
                </div>
              </div>
            ))}

            <button
              onClick={generate}
              disabled={generating}
              className="w-full py-3 mt-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2"
            >
              <FiDownload size={15} />
              {generating ? 'PDF Oluşturuluyor...' : `${images.length} Resmi PDF'e Dönüştür`}
            </button>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
