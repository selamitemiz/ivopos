import { useState, useRef, useCallback } from 'react';
import ToolLayout from '../../components/tools/ToolLayout';
import { FiUpload, FiDownload } from 'react-icons/fi';
import { removeBackground } from '@imgly/background-removal';

type Status = 'idle' | 'processing' | 'done' | 'error';

export default function ArkaPlanTemizleme() {
  const [src, setSrc] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = (file: File) => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    setResult(null);
    setStatus('idle');
    setProgress(0);
  };

  const process = async () => {
    if (!src) return;
    setStatus('processing');
    setProgress(0);
    setError('');
    try {
      const resp = await fetch(src);
      const blob = await resp.blob();
      const resultBlob = await removeBackground(blob, {
        progress: (_key: string, current: number, total: number) => {
          setProgress(Math.round((current / total) * 100));
        },
      });
      const url = URL.createObjectURL(resultBlob);
      setResult(url);
      setStatus('done');
    } catch (e) {
      setError('İşlem sırasında hata oluştu. Lütfen tekrar deneyin.');
      setStatus('error');
    }
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result;
    a.download = 'arka-plan-temizlenmis.png';
    a.click();
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) load(file);
  }, []);

  return (
    <ToolLayout title="Arka Plan Temizleme" description="Yapay zeka ile resminizin arka planını otomatik olarak kaldırın. Tüm işlem tarayıcınızda gerçekleşir." icon="🪄">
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
                <p className="text-xs text-gray-300 mt-1">PNG, JPG, WebP</p>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && load(e.target.files[0])} />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-gray-700">Sonuç</h2>

          {status === 'processing' && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Model yükleniyor & işleniyor...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-gray-400">İlk çalıştırmada model indirileceğinden biraz zaman alabilir.</p>
            </div>
          )}

          {status === 'done' && result && (
            <div className="space-y-3">
              <div className="rounded-xl overflow-hidden border border-gray-100" style={{ background: 'repeating-conic-gradient(#e5e7eb 0% 25%, white 0% 50%) 0 0 / 16px 16px' }}>
                <img src={result} alt="sonuç" className="max-h-48 max-w-full mx-auto object-contain" />
              </div>
              <button onClick={download} className="w-full py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2">
                <FiDownload size={15} /> Şeffaf PNG İndir
              </button>
            </div>
          )}

          {status === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">{error}</div>
          )}

          {status === 'idle' && (
            <div className="flex items-center justify-center h-32 text-gray-300 text-sm">Resim yükledikten sonra işlem başlatın</div>
          )}

          <button
            onClick={process}
            disabled={!src || status === 'processing'}
            className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white rounded-xl font-medium text-sm transition-colors"
          >
            {status === 'processing' ? 'İşleniyor...' : 'Arka Planı Kaldır'}
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
