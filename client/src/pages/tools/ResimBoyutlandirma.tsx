import { useState, useRef, useCallback } from 'react';
import ToolLayout from '../../components/tools/ToolLayout';
import { FiUpload, FiDownload, FiLink } from 'react-icons/fi';

export default function ResimBoyutlandirma() {
  const [src, setSrc] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState({ w: 0, h: 0 });
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [keepRatio, setKeepRatio] = useState(true);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = (file: File) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setOriginalSize({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setSrc(url);
      setResult(null);
    };
    img.src = url;
  };

  const onWidthChange = (v: number) => {
    setWidth(v);
    if (keepRatio && originalSize.w) setHeight(Math.round(v * originalSize.h / originalSize.w));
  };
  const onHeightChange = (v: number) => {
    setHeight(v);
    if (keepRatio && originalSize.h) setWidth(Math.round(v * originalSize.w / originalSize.h));
  };

  const process = () => {
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
      setResult(canvas.toDataURL(format, quality / 100));
    };
    img.src = src;
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result;
    a.download = `resim-${width}x${height}.${format.split('/')[1]}`;
    a.click();
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) load(file);
  }, []);

  return (
    <ToolLayout title="Resim Boyutlandırma" description="Resminizi istediğiniz boyuta getirin, en-boy oranını koruyabilirsiniz." icon="🖼️">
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
              <img src={src} alt="kaynak" className="max-h-48 max-w-full object-contain rounded-lg" />
            ) : (
              <>
                <FiUpload size={32} className="text-gray-300 mb-3" />
                <p className="text-sm text-gray-400">Sürükle-bırak veya tıkla</p>
                <p className="text-xs text-gray-300 mt-1">PNG, JPG, WebP, GIF</p>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && load(e.target.files[0])} />
          {originalSize.w > 0 && <p className="text-xs text-gray-400 mt-2 text-center">Orijinal: {originalSize.w} × {originalSize.h} px</p>}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-gray-700">Boyut Ayarları</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Genişlik (px)</label>
              <input type="number" min={1} value={width} onChange={e => onWidthChange(Number(e.target.value))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Yükseklik (px)</label>
              <input type="number" min={1} value={height} onChange={e => onHeightChange(Number(e.target.value))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <div className={`w-10 h-6 rounded-full transition-colors ${keepRatio ? 'bg-orange-500' : 'bg-gray-200'}`} onClick={() => setKeepRatio(!keepRatio)}>
              <div className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${keepRatio ? 'translate-x-4.5' : 'translate-x-0.5'}`} style={{ transform: keepRatio ? 'translateX(18px)' : 'translateX(2px)' }} />
            </div>
            <span className="text-sm text-gray-600 flex items-center gap-1"><FiLink size={13} /> En-boy oranını koru</span>
          </label>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Format</label>
            <select value={format} onChange={e => setFormat(e.target.value as typeof format)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>

          {format !== 'image/png' && (
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Kalite: {quality}%</label>
              <input type="range" min={10} max={100} value={quality} onChange={e => setQuality(Number(e.target.value))} className="w-full accent-orange-500" />
            </div>
          )}

          <button
            onClick={process}
            disabled={!src}
            className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white rounded-xl font-medium text-sm transition-colors"
          >
            Boyutlandır
          </button>

          {result && (
            <div className="space-y-3">
              <img src={result} alt="sonuç" className="max-h-40 max-w-full mx-auto object-contain rounded-lg border border-gray-100" />
              <button onClick={download} className="w-full py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2">
                <FiDownload size={15} /> İndir
              </button>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
