import { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import { FiChevronDown, FiChevronRight, FiPlus, FiEdit2, FiTrash2, FiSave, FiX, FiUpload, FiExternalLink, FiImage, FiCopy, FiCheck } from 'react-icons/fi';
import { Link } from 'react-router-dom';

interface PageNode {
  id: string; parentId: string | null; slug: string; title: string;
  body: string; image: string; images: string[];
  seoTitle: string; seoDescription: string; order: number;
  children?: PageNode[];
}

function toSlug(text: string) {
  return text.toLowerCase()
    .replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u')
    .replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

function buildPathMap(nodes: PageNode[], parentPath = ''): Record<string, string> {
  let map: Record<string, string> = {};
  for (const node of nodes) {
    const fullPath = parentPath ? `${parentPath}/${node.slug}` : node.slug;
    map[node.id] = fullPath;
    if (node.children?.length) map = { ...map, ...buildPathMap(node.children, fullPath) };
  }
  return map;
}

interface TreeNodeProps {
  node: PageNode; depth: number; pathMap: Record<string, string>;
  onEdit: (n: PageNode) => void; onAddChild: (parentId: string) => void;
  onDelete: (id: string, title: string) => void;
  expandedIds: Set<string>; toggleExpand: (id: string) => void;
  activeId: string;
}

function TreeNode({ node, depth, pathMap, onEdit, onAddChild, onDelete, expandedIds, toggleExpand, activeId }: TreeNodeProps) {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedIds.has(node.id);
  return (
    <div>
      <div
        className={`flex items-center gap-1 py-1.5 px-2 rounded-lg hover:bg-gray-50 group transition-colors ${activeId === node.id ? 'bg-orange-50' : ''}`}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
      >
        <button onClick={() => toggleExpand(node.id)}
          className={`w-5 h-5 flex items-center justify-center text-gray-400 flex-shrink-0 ${!hasChildren ? 'invisible' : ''}`}>
          {isExpanded ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
        </button>
        {node.image && <img src={node.image} alt="" className="w-5 h-5 rounded object-cover flex-shrink-0" />}
        <span className={`flex-1 text-sm truncate font-medium ${activeId === node.id ? 'text-orange-600' : 'text-gray-700'}`}>{node.title}</span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-1">
          <Link to={`/sayfa/${pathMap[node.id] || node.slug}`} target="_blank"
            className="p-1 text-gray-400 hover:text-orange-500" title="Görüntüle"><FiExternalLink size={12} /></Link>
          <button onClick={() => onEdit(node)} className="p-1 text-gray-400 hover:text-blue-500" title="Düzenle"><FiEdit2 size={12} /></button>
          <button onClick={() => onAddChild(node.id)} className="p-1 text-gray-400 hover:text-green-500" title="Alt Sayfa"><FiPlus size={12} /></button>
          <button onClick={() => onDelete(node.id, node.title)} className="p-1 text-gray-400 hover:text-red-500" title="Sil"><FiTrash2 size={12} /></button>
        </div>
      </div>
      {hasChildren && isExpanded && node.children!.map(child => (
        <TreeNode key={child.id} node={child} depth={depth + 1} pathMap={pathMap}
          onEdit={onEdit} onAddChild={onAddChild} onDelete={onDelete}
          expandedIds={expandedIds} toggleExpand={toggleExpand} activeId={activeId} />
      ))}
    </div>
  );
}

const EMPTY = { id: '', parentId: null as string | null, title: '', slug: '', body: '', image: '', images: [] as string[], seoTitle: '', seoDescription: '', order: 0 };

export default function PageManager() {
  const qc = useQueryClient();
  const coverRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [isNew, setIsNew] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const { data: tree = [], isLoading } = useQuery<PageNode[]>({
    queryKey: ['pages-tree'],
    queryFn: () => api.get('/pages').then(r => r.data)
  });

  const pathMap = buildPathMap(tree);

  const createM = useMutation({
    mutationFn: (d: typeof form) => api.post('/pages', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pages-tree'] }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  });
  const updateM = useMutation({
    mutationFn: (d: typeof form) => api.put(`/pages/${d.id}`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pages-tree'] }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  });
  const deleteM = useMutation({
    mutationFn: (id: string) => api.delete(`/pages/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pages-tree'] }); setDeleteConfirm(null); if (form.id === deleteConfirm?.id) setForm({ ...EMPTY }); }
  });

  const toggleExpand = (id: string) => setExpandedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const openEdit = (node: PageNode) => {
    setIsNew(false); setSaveError('');
    setForm({ id: node.id, parentId: node.parentId, title: node.title, slug: node.slug, body: node.body || '', image: node.image || '', images: node.images || [], seoTitle: node.seoTitle || '', seoDescription: node.seoDescription || '', order: node.order });
  };

  const openNew = (parentId: string | null = null) => {
    setIsNew(true); setSaveError('');
    setForm({ ...EMPTY, parentId });
    if (parentId) setExpandedIds(prev => new Set([...prev, parentId]));
  };

  const uploadCover = async (file: File) => {
    setUploadingCover(true);
    try { const fd = new FormData(); fd.append('image', file); const { data: img } = await api.post('/images', fd); setForm(f => ({ ...f, image: img.url })); }
    finally { setUploadingCover(false); }
  };

  const uploadGallery = async (files: FileList) => {
    setUploadingGallery(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) { const fd = new FormData(); fd.append('image', file); const { data: img } = await api.post('/images', fd); urls.push(img.url); }
      setForm(f => ({ ...f, images: [...f.images, ...urls] }));
    } finally { setUploadingGallery(false); }
  };

  const handleSave = async () => {
    if (!form.title || !form.slug) return;
    setSaveError('');
    try {
      if (isNew) { await createM.mutateAsync(form); setIsNew(false); }
      else await updateM.mutateAsync(form);
    } catch (err: unknown) { setSaveError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Kayıt başarısız'); }
  };

  const isPending = createM.isPending || updateM.isPending;
  const showForm = !!form.title || isNew;

  // Find parent label
  const findNode = (nodes: PageNode[], id: string): PageNode | null => {
    for (const n of nodes) { if (n.id === id) return n; const f = findNode(n.children || [], id); if (f) return f; } return null;
  };
  const parentLabel = form.parentId ? findNode(tree, form.parentId)?.title : null;

  const computedNavUrl = (() => {
    if (form.id && pathMap[form.id]) return `/sayfa/${pathMap[form.id]}`;
    if (!form.slug) return '';
    if (form.parentId && pathMap[form.parentId]) return `/sayfa/${pathMap[form.parentId]}/${form.slug}`;
    return `/sayfa/${form.slug}`;
  })();

  const handleCopy = () => {
    if (!computedNavUrl) return;
    navigator.clipboard.writeText(computedNavUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AdminLayout>
      <div className="flex gap-6 h-full">

        {/* Sol ağaç */}
        <div className="w-64 flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg font-bold text-gray-800">Sayfalar</h1>
            <button onClick={() => openNew()} className="flex items-center gap-1 text-xs bg-orange-500 hover:bg-orange-600 text-white px-2.5 py-1.5 rounded-lg">
              <FiPlus size={13} /> Yeni
            </button>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-2 max-h-[calc(100vh-140px)] overflow-y-auto">
            {isLoading
              ? <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" /></div>
              : tree.length === 0
                ? <p className="text-center text-gray-400 py-8 text-sm">Henüz sayfa yok</p>
                : tree.map(node => (
                  <TreeNode key={node.id} node={node} depth={0} pathMap={pathMap}
                    onEdit={openEdit} onAddChild={id => openNew(id)}
                    onDelete={(id, title) => setDeleteConfirm({ id, title })}
                    expandedIds={expandedIds} toggleExpand={toggleExpand} activeId={form.id} />
                ))
            }
          </div>
        </div>

        {/* Sağ form */}
        <div className="flex-1 min-w-0">
          {showForm ? (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div>
                  <h2 className="font-bold text-gray-800">{isNew ? 'Yeni Sayfa' : 'Sayfayı Düzenle'}</h2>
                  {parentLabel && <p className="text-xs text-gray-400 mt-0.5">Alt sayfa: <span className="font-medium text-gray-600">{parentLabel}</span></p>}
                </div>
                <div className="flex items-center gap-2">
                  {!isNew && form.id && (
                    <Link to={`/sayfa/${pathMap[form.id] || form.slug}`} target="_blank"
                      className="flex items-center gap-1 text-xs border border-gray-200 text-gray-500 px-3 py-1.5 rounded-lg hover:bg-gray-50">
                      <FiExternalLink size={12} /> Önizle
                    </Link>
                  )}
                  <button onClick={() => setForm({ ...EMPTY })} className="p-1.5 text-gray-400 hover:text-gray-600"><FiX size={16} /></button>
                  <button onClick={handleSave} disabled={isPending || !form.title || !form.slug}
                    className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                    <FiSave size={14} />{isPending ? 'Kaydediliyor...' : saved ? 'Kaydedildi!' : 'Kaydet'}
                  </button>
                </div>
              </div>

              {saveError && <div className="mx-5 mt-4 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">{saveError}</div>}

              {/* Tek form alanı */}
              <div className="p-5 space-y-4 max-h-[calc(100vh-160px)] overflow-y-auto">

                {/* Başlık + Slug */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Başlık *</label>
                    <input type="text" value={form.title}
                      onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: isNew ? toSlug(e.target.value) : f.slug }))}
                      placeholder="Sayfa başlığı"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Slug (URL)</label>
                    <input type="text" value={form.slug}
                      onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                      placeholder="url-slug"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-orange-400" />
                    {form.slug && <p className="text-xs text-orange-500 mt-1 font-mono">/sayfa/{pathMap[form.id] || form.slug}</p>}
                  </div>
                </div>

                {/* Kapak Görseli */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">Kapak Görseli</label>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 hover:border-orange-400 cursor-pointer flex items-center justify-center overflow-hidden flex-shrink-0 transition-colors"
                      onClick={() => coverRef.current?.click()}
                      style={form.image ? { backgroundImage: `url(${form.image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
                    >
                      {!form.image && (uploadingCover
                        ? <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                        : <FiImage size={20} className="text-gray-300" />
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <button onClick={() => coverRef.current?.click()} disabled={uploadingCover}
                        className="flex items-center gap-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg disabled:opacity-50">
                        <FiUpload size={12} />{uploadingCover ? 'Yükleniyor...' : 'Görsel Yükle'}
                      </button>
                      {form.image && <button onClick={() => setForm(f => ({ ...f, image: '' }))} className="text-xs text-red-400 hover:text-red-600">Kaldır</button>}
                    </div>
                  </div>
                  <input ref={coverRef} type="file" accept="image/*" className="hidden"
                    onChange={e => e.target.files?.[0] && uploadCover(e.target.files[0])} />
                </div>

                {/* İçerik */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">Sayfa İçeriği (HTML)</label>
                  <textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                    rows={10}
                    placeholder={'<h2>Başlık</h2>\n<p>İçerik metni...</p>\n<ul>\n  <li>Madde 1</li>\n</ul>'}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-orange-400 resize-none" />
                </div>

                {/* Galeri */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-semibold text-gray-500">
                      Galeri Görselleri {form.images.length > 0 && <span className="text-orange-500 ml-1">({form.images.length})</span>}
                    </label>
                    <button onClick={() => galleryRef.current?.click()} disabled={uploadingGallery}
                      className="flex items-center gap-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg disabled:opacity-50">
                      {uploadingGallery
                        ? <div className="w-3 h-3 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
                        : <FiUpload size={12} />}
                      Görsel Ekle
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {form.images.map((img, i) => (
                      <div key={i} className="relative w-14 h-14 group flex-shrink-0">
                        <img src={img} alt="" className="w-full h-full object-cover rounded-lg" />
                        <button onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <FiX size={10} />
                        </button>
                      </div>
                    ))}
                    <button onClick={() => galleryRef.current?.click()}
                      className="w-14 h-14 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-300 hover:border-orange-400 hover:text-orange-400 transition-colors">
                      <FiPlus size={18} />
                    </button>
                  </div>
                  <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden"
                    onChange={e => e.target.files && uploadGallery(e.target.files)} />
                </div>

                {/* Navbar URL */}
                {computedNavUrl && (
                  <div className="border border-orange-100 bg-orange-50 rounded-xl p-4">
                    <label className="block text-xs font-semibold text-orange-700 mb-2">Navbar URL</label>
                    <div className="flex items-center gap-2">
                      <input
                        readOnly
                        value={computedNavUrl}
                        className="flex-1 bg-white border border-orange-200 rounded-lg px-3 py-2 text-sm font-mono text-orange-700 focus:outline-none cursor-text select-all"
                        onClick={e => (e.target as HTMLInputElement).select()}
                      />
                      <button
                        onClick={handleCopy}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${copied ? 'bg-green-500 text-white' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}
                      >
                        {copied ? <><FiCheck size={13} /> Kopyalandı!</> : <><FiCopy size={13} /> Kopyala</>}
                      </button>
                    </div>
                    <p className="text-xs text-orange-500 mt-1.5">Bu URL'yi Navbar yönetiminde kullanabilirsiniz.</p>
                  </div>
                )}

                {/* SEO */}
                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide">SEO (İsteğe Bağlı)</label>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">SEO Başlığı</label>
                    <input type="text" value={form.seoTitle} onChange={e => setForm(f => ({ ...f, seoTitle: e.target.value }))}
                      placeholder={form.title || 'Sayfa başlığı kullanılır'}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Meta Açıklama</label>
                    <textarea value={form.seoDescription} onChange={e => setForm(f => ({ ...f, seoDescription: e.target.value }))}
                      placeholder="Kısa sayfa açıklaması (150 karakter önerilir)"
                      rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400 resize-none" />
                  </div>
                </div>

                {/* Sıra */}
                <div className="flex items-center gap-3 border-t border-gray-100 pt-4">
                  <label className="text-xs text-gray-500">Sıra</label>
                  <input type="number" min={0} value={form.order}
                    onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value) || 0 }))}
                    className="w-20 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-orange-400" />
                </div>

              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <div className="text-5xl mb-4">📄</div>
              <h3 className="text-lg font-bold text-gray-600 mb-2">Sayfa Seçin veya Oluşturun</h3>
              <p className="text-sm text-gray-400 mb-6">Sol listeden bir sayfaya tıklayın ya da yeni sayfa ekleyin.</p>
              <button onClick={() => openNew()} className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium">
                + Yeni Sayfa Ekle
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Silme onayı */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-gray-800 mb-2">Sayfayı Sil</h3>
            <p className="text-sm text-gray-500 mb-1">
              <span className="font-semibold">"{deleteConfirm.title}"</span> silinecek.
            </p>
            <p className="text-xs text-red-500 mb-6">Tüm alt sayfalar da kalıcı olarak silinir!</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg text-sm hover:bg-gray-50">İptal</button>
              <button onClick={() => deleteM.mutate(deleteConfirm.id)} disabled={deleteM.isPending}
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
