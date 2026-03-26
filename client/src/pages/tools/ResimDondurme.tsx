import { useState, useRef, useCallback } from 'react';
import ToolLayout from '../../components/tools/ToolLayout';
import { FiUpload, FiDownload } from 'react-icons/fi';

export default function ResimDondurme() {
  const [src, setSrc] = useState<string | null>(null);
  const [angle, setAngle] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = (file: File) => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    setAngle(0);
    setResult(null);
  };

  const rotate = (deg: number) => setAngle(a => (a + deg + 360) % 360);

  const process = () => {
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      const rad = (angle * Math.PI) / 180;
      const cos = Math.abs(Math.cos(rad));
      const sin = Math.abs(Math.sin(rad));
      const w = Math.round(img.width * cos + img.height * sin);
      const h = Math.round(img.width * sin + img.height * cos);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.translate(w / 2, h / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      setResult(canvas.toDataURL('image/png'));
    };
    img.src = src;
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result;
    a.download = `dondurulmus-${angle}deg.png`;
    a.click();
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) load(file);
  }, []);

  return (
    <ToolLayout title="Resim Döndürme" description="Resminizi istediğiniz açıda döndürün." icon="🔄">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Resim Yükle</h2>
          <div
            className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 transition-colors min-h-[200px]"
            onClick={() => fileRef.current?.click()}
            onDrop={onDrop}
            onDragOver={e => e.preventDefault()}
          >
            {src ? (
              <img src={src} alt="kaynak" className="max-h-48 max-w-full object-contain rounded-lg transition-transform" style={{ transform: `rotate(${angle}deg)` }} />
            ) : (
              <>
                <FiUpload size={32} className="text-gray-300 mb-3" />
                <p className="text-sm text-gray-400">Sürükle-bırak veya tıkla</p>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && load(e.target.files[0])} />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-gray-700">Döndürme Ayarları</h2>

          <div className="flex gap-2">
            {[-90, 90, 180].map(deg => (
              <button key={deg} onClick={() => rotate(deg)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 transition-colors">
                {deg > 0 ? '+' : ''}{deg}°
              </button>
            ))}
            <button onClick={() => { setAngle(0); setResult(null); }} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-red-50 hover:border-red-300 hover:text-red-500 transition-colors">Sıfırla</button>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Serbest Açı: {angle}°</label>
            <input type="range" min={0} max={359} value={angle} onChange={e => setAngle(Number(e.target.value))} className="w-full accent-orange-500" />
          </div>

          <button onClick={process} disabled={!src} className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white rounded-xl font-medium text-sm transition-colors">
            Döndür & Önizle
          </button>

          {result && (
            <button onClick={download} className="w-full py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2">
              <FiDownload size={15} /> PNG İndir
            </button>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
