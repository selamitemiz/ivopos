import { useState, useRef, useCallback } from 'react';
import ToolLayout from '../../components/tools/ToolLayout';
import { FiUpload, FiDownload } from 'react-icons/fi';

type Status = 'idle' | 'processing' | 'done' | 'error';

export default function VideoDondurme() {
  const [src, setSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [angle, setAngle] = useState<0 | 90 | 180 | 270>(0);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = (file: File) => {
    setSrc(URL.createObjectURL(file));
    setFileName(file.name);
    setResultUrl(null);
    setStatus('idle');
    setProgress(0);
    setAngle(0);
  };

  const selectAngle = (deg: 0 | 90 | 180 | 270) => {
    setAngle(deg);
    setResultUrl(null);
    setStatus('idle');
  };

  const process = async () => {
    const video = videoRef.current;
    if (!video || !src) return;
    setStatus('processing');
    setProgress(0);
    setResultUrl(null);

    const rad = (angle * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const cw = Math.round(vw * cos + vh * sin);
    const ch = Math.round(vw * sin + vh * cos);

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d')!;

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
    const chunks: Blob[] = [];
    recorder.ondataavailable = e => e.data.size > 0 && chunks.push(e.data);

    recorder.start();
    video.currentTime = 0;
    await new Promise<void>(r => { video.onseeked = () => r(); });

    const fps = 30;
    const duration = video.duration;
    let currentTime = 0;

    const drawFrame = async () => {
      if (currentTime > duration) {
        recorder.stop();
        return;
      }
      video.currentTime = currentTime;
      await new Promise<void>(r => { video.onseeked = () => r(); });
      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate(rad);
      ctx.drawImage(video, -vw / 2, -vh / 2);
      ctx.restore();
      setProgress(Math.round((currentTime / duration) * 100));
      currentTime += 1 / fps;
      setTimeout(drawFrame, 0);
    };

    await drawFrame();
    await new Promise<void>(r => { recorder.onstop = () => r(); });
    const blob = new Blob(chunks, { type: 'video/webm' });
    setResultUrl(URL.createObjectURL(blob));
    setStatus('done');
    setProgress(100);
  };

  const download = () => {
    if (!resultUrl) return;
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = `dondurulmus-${angle}deg.webm`;
    a.click();
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('video/')) load(file);
  }, []);

  const isRotated = angle === 90 || angle === 270;

  return (
    <ToolLayout title="Video Döndürme" description="Videonuzu döndürün ve WebM formatında indirin. Tüm işlem tarayıcınızda gerçekleşir." icon="🎬">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Video Önizleme</h2>
          <div
            className="border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-orange-400 transition-colors overflow-hidden"
            style={{ minHeight: 220 }}
            onClick={() => !src && fileRef.current?.click()}
            onDrop={onDrop}
            onDragOver={e => e.preventDefault()}
          >
            {src ? (
              <div
                className="transition-transform duration-300 flex items-center justify-center"
                style={{
                  transform: `rotate(${angle}deg)`,
                  width: isRotated ? 160 : '100%',
                  maxWidth: isRotated ? 160 : '100%',
                }}
              >
                <video
                  ref={videoRef}
                  src={src}
                  controls
                  className="rounded-lg"
                  style={{ maxHeight: 180, maxWidth: '100%' }}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center py-10">
                <FiUpload size={32} className="text-gray-300 mb-3" />
                <p className="text-sm text-gray-400">Sürükle-bırak veya tıkla</p>
                <p className="text-xs text-gray-300 mt-1">MP4, WebM, MOV, AVI</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={e => e.target.files?.[0] && load(e.target.files[0])} />
          {fileName && <p className="text-xs text-gray-400 mt-2 text-center truncate">{fileName}</p>}
          {src && (
            <button onClick={() => { setSrc(null); setAngle(0); setStatus('idle'); setResultUrl(null); }} className="mt-2 w-full py-1.5 text-xs text-gray-400 hover:text-red-500 border border-gray-200 rounded-lg transition-colors">
              Değiştir
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-gray-700">Döndürme Açısı</h2>
          <p className="text-xs text-gray-400">Butona tıklayınca önizleme anında döner.</p>

          <div className="grid grid-cols-2 gap-2">
            {([0, 90, 180, 270] as const).map(deg => (
              <button
                key={deg}
                onClick={() => selectAngle(deg)}
                className={`py-3 rounded-xl text-sm font-medium border transition-all ${angle === deg ? 'bg-orange-500 border-orange-500 text-white shadow-md scale-[1.03]' : 'border-gray-200 text-gray-600 hover:border-orange-300 hover:text-orange-600'}`}
              >
                {deg === 0 ? 'Orijinal (0°)' : `${deg}°`}
              </button>
            ))}
          </div>

          {status === 'processing' && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Render ediliyor...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-gray-400">Video uzunluğuna bağlı olarak işlem uzun sürebilir.</p>
            </div>
          )}

          <button
            onClick={process}
            disabled={!src || status === 'processing' || angle === 0}
            className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white rounded-xl font-medium text-sm transition-colors"
          >
            {status === 'processing' ? `Render ediliyor... ${progress}%` : 'İndir için Render Et'}
          </button>

          {status === 'done' && resultUrl && (
            <button onClick={download} className="w-full py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2">
              <FiDownload size={15} /> WebM İndir ({angle}°)
            </button>
          )}

          {angle === 0 && src && (
            <p className="text-xs text-center text-gray-400">Döndürmek için yukarıdan bir açı seçin</p>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
