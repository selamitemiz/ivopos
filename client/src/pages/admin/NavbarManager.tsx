import { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { useContent, useUpdateContent } from '../../hooks/useContent';
import { FiUpload, FiSave, FiPlus, FiTrash2, FiChevronDown, FiChevronUp, FiEdit2, FiX, FiCheck, FiMenu } from 'react-icons/fi';
import api from '../../hooks/useApi';

interface ChildItem { label: string; link: string; }
interface MenuItem { label: string; link: string; children: ChildItem[]; }

function toSlug(t: string) {
  return t.toLowerCase()
    .replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u')
    .replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

export default function NavbarManager() {
  const { data, isLoading } = useContent('navbar');
  const update = useUpdateContent('navbar');
  const [local, setLocal] = useState<Record<string, unknown> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // editing state
  const [editingItem, setEditingItem] = useState<number | null>(null);
  const [editingChild, setEditingChild] = useState<{pi: number; ci: number} | null>(null);
  const [newItemLabel, setNewItemLabel] = useState('');
  const [newItemLink, setNewItemLink] = useState('');
  const [newChildLabel, setNewChildLabel] = useState<Record<number,string>>({});
  const [newChildLink, setNewChildLink] = useState<Record<number,string>>({});
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const working = { logoText: '', logo: '', phone: '', menuItems: [] as MenuItem[], ...(local || data || {}) };
  const items: MenuItem[] = (working.menuItems as MenuItem[]) || [];

  const set = (field: string, value: unknown) => setLocal({ ...working, [field]: value });
  const setItems = (newItems: MenuItem[]) => setLocal({ ...working, menuItems: newItems });

  const handleLogoUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData(); fd.append('image', file);
      const { data: img } = await api.post('/images', fd);
      set('logo', img.url);
    } finally { setUploading(false); }
  };

  const handleSave = async () => {
    setSaveError('');
    try {
      await update.mutateAsync(working);
      setLocal(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err: any) {
      setSaveError(err?.response?.data?.error || err?.message || 'Kayıt başarısız');
    }
  };

  // Menu item operations
  const addItem = () => {
    if (!newItemLabel.trim()) return;
    const link = newItemLink.trim() || `/sayfa/${toSlug(newItemLabel)}`;
    setItems([...items, { label: newItemLabel.trim(), link, children: [] }]);
    setNewItemLabel(''); setNewItemLink('');
  };

  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));

  const moveItem = (i: number, dir: -1 | 1) => {
    const arr = [...items];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    setItems(arr);
  };

  const updateItem = (i: number, field: keyof MenuItem, value: string) => {
    const arr = items.map((item, idx) => idx === i ? { ...item, [field]: value } : item);
    setItems(arr);
  };

  // Child item operations
  const addChild = (pi: number) => {
    const lbl = (newChildLabel[pi] || '').trim();
    if (!lbl) return;
    const lnk = (newChildLink[pi] || '').trim() || `/sayfa/${toSlug(lbl)}`;
    const arr = items.map((item, i) => i === pi
      ? { ...item, children: [...item.children, { label: lbl, link: lnk }] }
      : item);
    setItems(arr);
    setNewChildLabel(p => ({ ...p, [pi]: '' }));
    setNewChildLink(p => ({ ...p, [pi]: '' }));
  };

  const removeChild = (pi: number, ci: number) => {
    const arr = items.map((item, i) => i === pi
      ? { ...item, children: item.children.filter((_, idx) => idx !== ci) }
      : item);
    setItems(arr);
  };

  const updateChild = (pi: number, ci: number, field: keyof ChildItem, value: string) => {
    const arr = items.map((item, i) => i === pi
      ? { ...item, children: item.children.map((c, j) => j === ci ? { ...c, [field]: value } : c) }
      : item);
    setItems(arr);
  };

  const moveChild = (pi: number, ci: number, dir: -1 | 1) => {
    const arr = [...items];
    const children = [...arr[pi].children];
    const j = ci + dir;
    if (j < 0 || j >= children.length) return;
    [children[ci], children[j]] = [children[j], children[ci]];
    arr[pi] = { ...arr[pi], children };
    setItems(arr);
  };

  const toggleExpand = (i: number) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  if (isLoading) return <AdminLayout><div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" /></div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Navbar Yönetimi</h1>
          <button onClick={handleSave} disabled={update.isPending} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm disabled:opacity-50">
            <FiSave size={16} />{update.isPending ? 'Kaydediliyor...' : saved ? 'Kaydedildi!' : 'Kaydet'}
          </button>
        </div>

        {saveError && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">{saveError}</div>}

        {/* Logo & Temel Bilgiler */}
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-5 space-y-4">
          <h2 className="font-bold text-gray-700 text-sm uppercase tracking-wide text-gray-400">Logo & İletişim</h2>
          <div className="flex items-start gap-6">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Logo Görseli</label>
              <div
                className="w-36 h-14 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-orange-400 transition-colors overflow-hidden"
                onClick={() => fileRef.current?.click()}
              >
                {working.logo ? (
                  <img src={working.logo as string} alt="logo" className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className="text-center text-gray-400"><FiUpload size={18} className="mx-auto mb-0.5" /><p className="text-xs">Logo Yükle</p></div>
                )}
                {uploading && <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />}
              </div>
              {working.logo && <button onClick={() => set('logo', '')} className="text-xs text-red-500 mt-1">Kaldır</button>}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0])} />
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Logo Metni</label>
                <input type="text" value={working.logoText as string} onChange={(e) => set('logoText', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Telefon</label>
                <input type="tel" value={working.phone as string} onChange={(e) => set('phone', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Menü Öğeleri */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-700 text-sm uppercase tracking-wide text-gray-400">Menü Öğeleri</h2>
            <span className="text-xs text-gray-400">{items.length} öğe</span>
          </div>

          {/* Mevcut öğeler */}
          <div className="space-y-2 mb-5">
            {items.length === 0 && (
              <p className="text-center text-gray-400 text-sm py-6">Henüz menü öğesi yok. Aşağıdan ekleyin.</p>
            )}
            {items.map((item, pi) => {
              const isExpanded = expandedItems.has(pi);
              const isEditing = editingItem === pi;
              return (
                <div key={pi} className="border border-gray-200 rounded-xl overflow-hidden">
                  {/* Ana öğe satırı */}
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-gray-50">
                    <FiMenu size={14} className="text-gray-400 flex-shrink-0" />
                    {isEditing ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => updateItem(pi, 'label', e.target.value)}
                          className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-orange-400"
                          placeholder="Menü adı"
                        />
                        <input
                          type="text"
                          value={item.link}
                          onChange={(e) => updateItem(pi, 'link', e.target.value)}
                          className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-sm font-mono focus:outline-none focus:border-orange-400"
                          placeholder="/sayfa/erp"
                        />
                        <button onClick={() => setEditingItem(null)} className="p-1 text-green-500 hover:text-green-700"><FiCheck size={15} /></button>
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center gap-3 min-w-0">
                        <span className="font-medium text-sm text-gray-800 truncate">{item.label}</span>
                        <span className="text-xs text-gray-400 font-mono truncate">{item.link}</span>
                        {item.children.length > 0 && (
                          <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full flex-shrink-0">{item.children.length} alt</span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => moveItem(pi, -1)} disabled={pi === 0} className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"><FiChevronUp size={14} /></button>
                      <button onClick={() => moveItem(pi, 1)} disabled={pi === items.length - 1} className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"><FiChevronDown size={14} /></button>
                      <button onClick={() => { setEditingItem(isEditing ? null : pi); }} className={`p-1 transition-colors ${isEditing ? 'text-green-500' : 'text-gray-400 hover:text-blue-500'}`}><FiEdit2 size={14} /></button>
                      <button onClick={() => toggleExpand(pi)} className="p-1 text-gray-400 hover:text-gray-600">
                        {isExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                      </button>
                      <button onClick={() => removeItem(pi)} className="p-1 text-gray-400 hover:text-red-500"><FiTrash2 size={14} /></button>
                    </div>
                  </div>

                  {/* Alt öğeler */}
                  {isExpanded && (
                    <div className="px-4 py-3 border-t border-gray-100 space-y-2">
                      {item.children.length === 0 && (
                        <p className="text-xs text-gray-400 italic mb-2">Alt öğe yok — aşağıdan ekleyin</p>
                      )}
                      {item.children.map((child, ci) => {
                        const isEditingChild = editingChild?.pi === pi && editingChild?.ci === ci;
                        return (
                          <div key={ci} className="flex items-center gap-2 pl-4">
                            <div className="w-px h-4 bg-gray-200 flex-shrink-0" />
                            {isEditingChild ? (
                              <>
                                <input
                                  type="text"
                                  value={child.label}
                                  onChange={(e) => updateChild(pi, ci, 'label', e.target.value)}
                                  className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-orange-400"
                                />
                                <input
                                  type="text"
                                  value={child.link}
                                  onChange={(e) => updateChild(pi, ci, 'link', e.target.value)}
                                  className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-sm font-mono focus:outline-none focus:border-orange-400"
                                />
                                <button onClick={() => setEditingChild(null)} className="p-1 text-green-500 hover:text-green-700"><FiCheck size={14} /></button>
                              </>
                            ) : (
                              <>
                                <span className="flex-1 text-sm text-gray-600 truncate">{child.label}</span>
                                <span className="text-xs text-gray-400 font-mono truncate max-w-[140px]">{child.link}</span>
                                <div className="flex items-center gap-1">
                                  <button onClick={() => moveChild(pi, ci, -1)} disabled={ci === 0} className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"><FiChevronUp size={12} /></button>
                                  <button onClick={() => moveChild(pi, ci, 1)} disabled={ci === item.children.length - 1} className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"><FiChevronDown size={12} /></button>
                                  <button onClick={() => setEditingChild({ pi, ci })} className="p-1 text-gray-400 hover:text-blue-500"><FiEdit2 size={12} /></button>
                                  <button onClick={() => removeChild(pi, ci)} className="p-1 text-gray-400 hover:text-red-500"><FiX size={12} /></button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}

                      {/* Alt öğe ekle */}
                      <div className="flex items-center gap-2 pl-4 pt-2 border-t border-gray-100">
                        <div className="w-px h-4 bg-gray-200 flex-shrink-0" />
                        <input
                          type="text"
                          value={newChildLabel[pi] || ''}
                          onChange={(e) => setNewChildLabel(p => ({ ...p, [pi]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && addChild(pi)}
                          placeholder="Alt öğe adı"
                          className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-orange-400"
                        />
                        <input
                          type="text"
                          value={newChildLink[pi] || ''}
                          onChange={(e) => setNewChildLink(p => ({ ...p, [pi]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && addChild(pi)}
                          placeholder="/sayfa/alt-sayfa"
                          className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm font-mono focus:outline-none focus:border-orange-400"
                        />
                        <button
                          onClick={() => addChild(pi)}
                          disabled={!newChildLabel[pi]?.trim()}
                          className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium disabled:opacity-40"
                        >
                          <FiPlus size={13} /> Ekle
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Yeni ana öğe ekle */}
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Yeni Menü Öğesi Ekle</p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newItemLabel}
                onChange={(e) => setNewItemLabel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addItem()}
                placeholder="Menü adı (örn: ERP)"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
              />
              <input
                type="text"
                value={newItemLink}
                onChange={(e) => setNewItemLink(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addItem()}
                placeholder="Link (boş bırakılırsa otomatik)"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-orange-400"
              />
              <button
                onClick={addItem}
                disabled={!newItemLabel.trim()}
                className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40"
              >
                <FiPlus size={15} /> Ekle
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Link boş bırakılırsa <span className="font-mono text-orange-500">/sayfa/menu-adi</span> olarak otomatik oluşturulur.
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
