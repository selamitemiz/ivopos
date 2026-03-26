import { useState, useRef, useCallback } from 'react';
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import ToolLayout from '../../components/tools/ToolLayout';
import { FiUpload, FiDownload } from 'react-icons/fi';

const RATIOS: { label: string; value: number | undefined }[] = [
  { label: 'Serbest', value: undefined },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:4', value: 3 / 4 },
  { label: '9:16', value: 9 / 16 },
];

export default function ResimKirpma() {
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const imgRef = useRef<HTMLImageElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = (file: File) => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    setCrop(undefined);
    setCompletedCrop(undefined);
  };

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
    const c = centerCrop(makeAspectCrop({ unit: '%', width: 80 }, aspect ?? 1, width, height), width, height);
    setCrop(c);
  };

  const download = () => {
    if (!completedCrop || !imgRef.current) return;
    const canvas = document.createElement('canvas');
    const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
    const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(
      imgRef.current,
      completedCrop.x * scaleX, completedCrop.y * scaleY,
      completedCrop.width * scaleX, completedCrop.height * scaleY,
      0, 0, canvas.width, canvas.height
    );
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'kirpilmis.png';
    a.click();
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) load(file);
  }, []);

  const changeAspect = (val: number | undefined) => {
    setAspect(val);
    if (imgRef.current && val) {
      const { width, height } = imgRef.current;
      const c = centerCrop(makeAspectCrop({ unit: '%', width: 80 }, val, width, height), width, height);
      setCrop(c);
    }
  };

  return (
    <ToolLayout title="Resim Kırpma" description="Resminizi istediğiniz alanda kırpın. Sabit oran veya serbest kırpma desteği." icon="✂️">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {RATIOS.map(r => (
            <button
              key={r.label}
              onClick={() => changeAspect(r.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${aspect === r.value ? 'bg-orange-500 border-orange-500 text-white' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {!src ? (
          <div
            className="border-2 border-dashed border-gray-200 rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 transition-colors"
            onClick={() => fileRef.current?.click()}
            onDrop={onDrop}
            onDragOver={e => e.preventDefault()}
          >
            <FiUpload size={36} className="text-gray-300 mb-3" />
            <p className="text-sm text-gray-400">Sürükle-bırak veya tıkla</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col items-center gap-4">
            <ReactCrop
              crop={crop}
              onChange={c => setCrop(c)}
              onComplete={c => setCompletedCrop(c)}
              aspect={aspect}
              className="max-h-[500px]"
            >
              <img ref={imgRef} src={src} alt="kırp" onLoad={onImageLoad} className="max-h-[500px] max-w-full" />
            </ReactCrop>
            <div className="flex gap-3 w-full max-w-sm">
              <button onClick={() => { setSrc(null); setCrop(undefined); }} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Değiştir</button>
              <button onClick={download} disabled={!completedCrop} className="flex-1 py-2 bg-green-500 hover:bg-green-600 disabled:opacity-40 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-1.5">
                <FiDownload size={14} /> PNG İndir
              </button>
            </div>
          </div>
        )}

        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && load(e.target.files[0])} />
      </div>
    </ToolLayout>
  );
}
