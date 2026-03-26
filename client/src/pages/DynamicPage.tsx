import { useState, useRef } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../hooks/useApi';
import { useAuthStore } from '../store/authStore';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SEOHead from '../components/seo/SEOHead';
import { FiChevronRight, FiChevronLeft, FiX, FiImage, FiUpload, FiPlus, FiSave } from 'react-icons/fi';

interface PageData {
  id: string; title: string; slug: string; body: string;
  image: string; images: string[]; parentId: string | null;
  seoTitle?: string; seoDescription?: string;
}
interface PageResponse {
  page: PageData; children: PageData[]; siblings: PageData[];
  breadcrumb: { id: string; title: string; slug: string }[];
  parent: PageData | null;
}

/* ── Lightbox ────────────────────────────────────────────── */
function Lightbox({ images, startIndex, onClose }: { images: string[]; startIndex: number; onClose: () => void }) {
  const [idx, setIdx] = useState(startIndex);
  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <button className="absolute top-4 right-4 text-white/70 hover:text-white" onClick={onClose}><FiX size={28} /></button>
      {images.length > 1 && (
        <button className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white bg-black/40 rounded-full p-2"
          onClick={(e) => { e.stopPropagation(); setIdx(i => (i - 1 + images.length) % images.length); }}>
          <FiChevronLeft size={28} />
        </button>
      )}
      <img src={images[idx]} alt="" className="max-h-[85vh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
      {images.length > 1 && (
        <button className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white bg-black/40 rounded-full p-2"
          onClick={(e) => { e.stopPropagation(); setIdx(i => (i + 1) % images.length); }}>
          <FiChevronRight size={28} />
        </button>
      )}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {images.map((_, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); setIdx(i); }}
            className={`w-2 h-2 rounded-full transition-colors ${i === idx ? 'bg-white' : 'bg-white/40'}`} />
        ))}
      </div>
    </div>
  );
}

/* ── Admin: Sayfa Oluştur Formu ──────────────────────────── */
function CreatePageForm({ pathStr, basePath }: { pathStr: string; basePath: string }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const coverRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const segments = pathStr.split('/').filter(Boolean);
  const slug = segments[segments.length - 1] || '';
  const defaultTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const [title, setTitle] = useState(defaultTitle);
  const [body, setBody] = useState('');
  const [image, setImage] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [error, setError] = useState('');

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/pages', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['page', pathStr] });
      navigate(0); // reload same URL
    }
  });

  const uploadCover = async (file: File) => {
    setUploadingCover(true);
    try { const { data: img } = await api.post('/images', Object.assign(new FormData(), { image: file })); setImage(img.url); }
    catch { /* try FormData properly */ } finally { setUploadingCover(false); }
  };

  const uploadCoverProper = async (file: File) => {
    setUploadingCover(true);
    try {
      const fd = new FormData(); fd.append('image', file);
      const { data: img } = await api.post('/images', fd);
      setImage(img.url);
    } finally { setUploadingCover(false); }
  };

  const uploadGallery = async (files: FileList) => {
    setUploadingGallery(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData(); fd.append('image', file);
        const { data: img } = await api.post('/images', fd);
        urls.push(img.url);
      }
      setImages(prev => [...prev, ...urls]);
    } finally { setUploadingGallery(false); }
  };

  const handleCreate = async () => {
    if (!title.trim()) { setError('Sayfa başlığı gerekli'); return; }
    setError('');

    // Resolve parentId from path segments
    let parentId: string | null = null;
    if (segments.length > 1) {
      try {
        const parentPath = segments.slice(0, -1).join('/');
        const { data } = await api.get(`/pages/by-path?path=${encodeURIComponent(parentPath)}`);
        parentId = data.page?.id || null;
      } catch { /* parent not found, create as root */ }
    }

    try {
      await createMutation.mutateAsync({ title: title.trim(), slug, body, image, images, parentId, order: 0 });
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Sayfa oluşturulamadı');
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="pt-16 flex-1">
        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-600 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <FiPlus size={12} /> Admin — Yeni Sayfa Oluştur
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Bu sayfa henüz oluşturulmadı
          </h1>
          <p className="text-gray-400 text-sm mb-8">
            <span className="font-mono text-orange-500">{basePath}/{pathStr}</span> adresinde içerik yok. Aşağıdaki formu doldurarak sayfayı oluşturun.
          </p>

          {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">{error}</div>}

          <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
            {/* Başlık */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Sayfa Başlığı *</label>
              <input
                type="text" value={title} onChange={e => setTitle(e.target.value)}
                placeholder="Başlık girin"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400"
              />
            </div>

            {/* Kapak görseli */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Kapak Görseli</label>
              <div
                className="relative h-48 rounded-xl border-2 border-dashed border-gray-200 cursor-pointer hover:border-orange-400 transition-colors flex items-center justify-center overflow-hidden"
                onClick={() => coverRef.current?.click()}
                style={image ? { backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
              >
                {!image && (
                  <div className="text-center text-gray-300">
                    <FiImage size={36} className="mx-auto mb-2" />
                    <p className="text-sm">Kapak görseli seçin</p>
                    <p className="text-xs mt-1 text-gray-200">Sayfa başlığının arkasında görünür</p>
                  </div>
                )}
                {uploadingCover && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
                {image && !uploadingCover && (
                  <div className="absolute bottom-3 right-3 flex gap-2">
                    <span className="bg-black/50 text-white text-xs px-2 py-1 rounded">Değiştir</span>
                  </div>
                )}
              </div>
              {image && <button onClick={() => setImage('')} className="text-xs text-red-500 mt-1">Görseli kaldır</button>}
              <input ref={coverRef} type="file" accept="image/*" className="hidden"
                onChange={e => e.target.files?.[0] && uploadCoverProper(e.target.files[0])} />
            </div>

            {/* Galeri görselleri */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-gray-700">Galeri Görselleri</label>
                <button
                  onClick={() => galleryRef.current?.click()}
                  disabled={uploadingGallery}
                  className="flex items-center gap-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                >
                  {uploadingGallery ? <div className="w-3 h-3 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" /> : <FiUpload size={12} />}
                  Görsel Ekle
                </button>
              </div>
              {images.length === 0 ? (
                <div
                  className="border-2 border-dashed border-gray-100 rounded-xl p-6 text-center cursor-pointer hover:border-orange-300 transition-colors"
                  onClick={() => galleryRef.current?.click()}
                >
                  <FiImage size={24} className="mx-auto text-gray-200 mb-1" />
                  <p className="text-xs text-gray-300">Birden fazla görsel ekleyebilirsiniz</p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {images.map((img, i) => (
                    <div key={i} className="relative aspect-square group">
                      <img src={img} alt="" className="w-full h-full object-cover rounded-xl" />
                      <button onClick={() => setImages(p => p.filter((_, j) => j !== i))}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <FiX size={10} />
                      </button>
                    </div>
                  ))}
                  <button onClick={() => galleryRef.current?.click()}
                    className="aspect-square border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center text-gray-300 hover:border-orange-400 hover:text-orange-400 transition-colors">
                    <FiPlus size={20} />
                  </button>
                </div>
              )}
              <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden"
                onChange={e => e.target.files && uploadGallery(e.target.files)} />
            </div>

            {/* İçerik */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Sayfa İçeriği (HTML)</label>
              <textarea
                value={body} onChange={e => setBody(e.target.value)}
                rows={8}
                placeholder={'<h2>Başlık</h2>\n<p>İçerik metni...</p>'}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-orange-400 resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Link to="/" className="flex-1 text-center border border-gray-200 text-gray-600 py-3 rounded-xl text-sm hover:bg-gray-50">
                İptal
              </Link>
              <button
                onClick={handleCreate}
                disabled={createMutation.isPending || !title.trim()}
                className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                <FiSave size={16} />
                {createMutation.isPending ? 'Oluşturuluyor...' : 'Sayfayı Oluştur'}
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

/* ── toSlug helper ───────────────────────────────────────── */
function toSlug(t: string) {
  return t.toLowerCase()
    .replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u')
    .replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

/* ── Admin: Inline Alt Sayfa Ekleme Kartı ────────────────── */
function AddChildCard({ parentId, pathStr, basePath, onAdded }: {
  parentId: string; pathStr: string; basePath: string; onAdded: () => void;
}) {
  const imgRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [image, setImage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData(); fd.append('image', file);
      const { data: img } = await api.post('/images', fd);
      setImage(img.url);
    } finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!title.trim()) { setError('Başlık gerekli'); return; }
    setSaving(true); setError('');
    try {
      await api.post('/pages', {
        title: title.trim(),
        slug: toSlug(title),
        image,
        images: [],
        body: '',
        parentId,
        order: 0,
      });
      setTitle(''); setImage(''); setOpen(false);
      onAdded();
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Kaydedilemedi');
    } finally { setSaving(false); }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="bg-white rounded-2xl border-2 border-dashed border-gray-200 hover:border-orange-400 transition-all hover:shadow-md group flex flex-col items-center justify-center gap-3 h-[268px]"
      >
        <div className="w-12 h-12 rounded-full bg-orange-50 group-hover:bg-orange-100 flex items-center justify-center transition-colors">
          <FiPlus size={22} className="text-orange-500" />
        </div>
        <span className="text-sm font-semibold text-gray-400 group-hover:text-orange-500 transition-colors">Alt Sayfa Ekle</span>
      </button>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-orange-200 overflow-hidden">
      {/* Görsel alanı */}
      <div
        className="h-44 bg-gray-50 border-b border-gray-100 flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors relative overflow-hidden"
        onClick={() => imgRef.current?.click()}
        style={image ? { backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
      >
        {!image && (
          <div className="text-center text-gray-300">
            <FiImage size={32} className="mx-auto mb-2" />
            <p className="text-xs">Görsel yükle</p>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="w-7 h-7 border-4 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {image && (
          <button
            onClick={(e) => { e.stopPropagation(); setImage(''); }}
            className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
          >
            <FiX size={12} />
          </button>
        )}
        <input ref={imgRef} type="file" accept="image/*" className="hidden"
          onChange={e => e.target.files?.[0] && uploadImage(e.target.files[0])} />
      </div>

      {/* Başlık + butonlar */}
      <div className="p-4 space-y-3">
        {error && <p className="text-xs text-red-500">{error}</p>}
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          placeholder="Sayfa başlığı..."
          autoFocus
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
        />
        <div className="flex gap-2">
          <button
            onClick={() => { setOpen(false); setTitle(''); setImage(''); setError(''); }}
            className="flex-1 border border-gray-200 text-gray-500 text-sm py-2 rounded-lg hover:bg-gray-50"
          >
            İptal
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !title.trim()}
            className="flex-1 flex items-center justify-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm py-2 rounded-lg font-medium disabled:opacity-50"
          >
            {saving
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><FiSave size={13} /> Kaydet</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Ana DynamicPage ─────────────────────────────────────── */
export default function DynamicPage() {
  const params = useParams();
  const location = useLocation();
  const { token } = useAuthStore();
  const qc = useQueryClient();
  const [lightbox, setLightbox] = useState<{ images: string[]; idx: number } | null>(null);

  const pathStr = params['*'] || '';
  const basePath = location.pathname.startsWith('/sayfa') ? '/sayfa' : '/cozum';

  const { data, isLoading, isError } = useQuery<PageResponse>({
    queryKey: ['page', pathStr],
    queryFn: () => api.get(`/pages/by-path?path=${encodeURIComponent(pathStr)}`).then(r => r.data),
    enabled: !!pathStr,
    retry: false,
  });

  const page = data?.page;
  const allImages = page ? [page.image, ...(page.images || [])].filter(Boolean) : [];

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-16 flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  // Sayfa bulunamadı — admin ise oluştur formu, değilse 404
  if (isError || !page) {
    if (token) return <CreatePageForm pathStr={pathStr} basePath={basePath} />;
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-16 flex-1 flex items-center justify-center">
          <div className="text-center py-24">
            <div className="text-6xl mb-4">📄</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Sayfa Bulunamadı</h1>
            <Link to="/" className="text-orange-500 hover:underline text-sm">Ana sayfaya dön</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const breadcrumb = data.breadcrumb || [];
  const children = data.children || [];
  const siblings = data.siblings || [];

  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead title={page.seoTitle || page.title} description={page.seoDescription} />
      <Navbar />
      <main className="pt-16 flex-1">
        {page.image && (
          <div className="h-64 md:h-80 relative overflow-hidden">
            <img src={page.image} alt={page.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8 max-w-7xl mx-auto">
              <h1 className="text-3xl md:text-4xl font-bold text-white">{page.title}</h1>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 py-8">
          {breadcrumb.length > 0 && (
            <nav className="flex items-center gap-1 text-sm text-gray-400 mb-6 flex-wrap">
              <Link to="/" className="hover:text-orange-500 transition-colors">Ana Sayfa</Link>
              {breadcrumb.map((crumb, i) => {
                const crumbPath = breadcrumb.slice(0, i + 1).map(c => c.slug).join('/');
                const isLast = i === breadcrumb.length - 1;
                return (
                  <span key={crumb.id} className="flex items-center gap-1">
                    <FiChevronRight size={14} />
                    {isLast
                      ? <span className="text-gray-700 font-medium">{crumb.title}</span>
                      : <Link to={`${basePath}/${crumbPath}`} className="hover:text-orange-500 transition-colors">{crumb.title}</Link>
                    }
                  </span>
                );
              })}
            </nav>
          )}

          {!page.image && <h1 className="text-3xl font-bold text-gray-900 mb-6">{page.title}</h1>}

          <div className="flex gap-8">
            {siblings.length > 0 && (
              <aside className="w-56 flex-shrink-0 hidden md:block">
                <div className="bg-white rounded-2xl shadow-sm p-4 sticky top-24">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Bu Bölüm</p>
                  {siblings.map(s => {
                    const sibPath = data.breadcrumb.slice(0, -1).map(c => c.slug).join('/');
                    const fullSibPath = sibPath ? `${sibPath}/${s.slug}` : s.slug;
                    return (
                      <Link key={s.id} to={`${basePath}/${fullSibPath}`}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-orange-50 hover:text-orange-600 transition-colors mb-0.5">
                        {s.image && <img src={s.image} alt="" className="w-6 h-6 rounded object-cover flex-shrink-0" />}
                        {s.title}
                      </Link>
                    );
                  })}
                </div>
              </aside>
            )}

            <div className="flex-1 min-w-0">
              {page.body && (
                <div className="prose prose-gray max-w-none mb-10
                  prose-h2:text-2xl prose-h2:font-bold prose-h2:text-gray-800 prose-h2:mt-8 prose-h2:mb-4
                  prose-h3:text-xl prose-h3:font-semibold prose-h3:text-gray-700
                  prose-p:text-gray-600 prose-p:leading-relaxed
                  prose-ul:text-gray-600 prose-li:mb-1
                  prose-a:text-orange-500 prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-gray-800 prose-img:rounded-xl"
                  dangerouslySetInnerHTML={{ __html: page.body }} />
              )}

              {allImages.length > 1 && (
                <div className="mb-10">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Görseller</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {allImages.map((img, i) => (
                      <button key={i} onClick={() => setLightbox({ images: allImages, idx: i })}
                        className="aspect-square rounded-xl overflow-hidden bg-gray-100 hover:opacity-90 transition-opacity">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(children.length > 0 || !!token) && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-5">Alt Sayfalar</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {children.map(child => {
                      const childPath = `${pathStr}/${child.slug}`;
                      return (
                        <Link key={child.id} to={`${basePath}/${childPath}`}
                          className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 group">
                          <div className="h-44 bg-gray-100 overflow-hidden">
                            {child.image
                              ? <img src={child.image} alt={child.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                              : <div className="w-full h-full flex items-center justify-center text-5xl text-gray-200">📄</div>
                            }
                          </div>
                          <div className="p-4">
                            <h3 className="font-semibold text-gray-800 mb-1">{child.title}</h3>
                            <span className="text-sm font-medium flex items-center gap-1 mt-2" style={{ color: 'var(--color-primary)' }}>
                              Detaylar <FiChevronRight size={14} />
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                    {!!token && (
                      <AddChildCard
                        parentId={page.id}
                        pathStr={pathStr}
                        basePath={basePath}
                        onAdded={() => qc.invalidateQueries({ queryKey: ['page', pathStr] })}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
      {lightbox && <Lightbox images={lightbox.images} startIndex={lightbox.idx} onClose={() => setLightbox(null)} />}
    </div>
  );
}
