import { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiUpload, FiCheck } from 'react-icons/fi';
import type { Product, ProductCategory, ProductFeature } from '../../types';

function toSlug(t: string) {
  return t.toLowerCase()
    .replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u')
    .replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

const EMPTY: Omit<Product,'id'|'createdAt'|'updatedAt'> = {
  name:'', slug:'', categoryId:'', price:0, discountPrice:null,
  images:[], features:[], description:'', shortDescription:'', stock:0, tags:[], isActive:true
};

export default function ProductManager() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [featKey, setFeatKey] = useState('');
  const [featVal, setFeatVal] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [saved, setSaved] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string|null>(null);

  const { data: products = [] } = useQuery<Product[]>({ queryKey:['admin-products'], queryFn:()=>api.get('/products/admin/all').then(r=>r.data) });
  const { data: categories = [] } = useQuery<ProductCategory[]>({ queryKey:['categories-flat'], queryFn:()=>api.get('/categories/flat').then(r=>r.data) });

  const createM = useMutation({ mutationFn:(d:any)=>api.post('/products',d), onSuccess:()=>{qc.invalidateQueries({queryKey:['admin-products']});setSaved(true);setTimeout(()=>setSaved(false),2000);} });
  const updateM = useMutation({ mutationFn:(d:any)=>api.put(`/products/${d.id}`,d), onSuccess:()=>{qc.invalidateQueries({queryKey:['admin-products']});setSaved(true);setTimeout(()=>setSaved(false),2000);} });
  const deleteM = useMutation({ mutationFn:(id:string)=>api.delete(`/products/${id}`), onSuccess:()=>{qc.invalidateQueries({queryKey:['admin-products']});setDeleteConfirm(null);} });

  const e = editing;
  const set = (field:string, val:any) => setEditing(prev=>({...prev,[field]:val}));

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData(); fd.append('image',file);
      const {data:img} = await api.post('/images',fd);
      set('images',[...(e?.images||[]),img.url]);
    } finally { setUploading(false); }
  };

  const removeImage = (i:number) => set('images',(e?.images||[]).filter((_:string,idx:number)=>idx!==i));

  const addFeature = () => {
    if (!featKey||!featVal) return;
    set('features',[...(e?.features||[]),{label:featKey,value:featVal}]);
    setFeatKey(''); setFeatVal('');
  };
  const removeFeature = (i:number) => set('features',(e?.features||[]).filter((_:ProductFeature,idx:number)=>idx!==i));

  const addTag = () => {
    if (!tagInput.trim()) return;
    set('tags',[...(e?.tags||[]),tagInput.trim()]);
    setTagInput('');
  };
  const removeTag = (t:string) => set('tags',(e?.tags||[]).filter((x:string)=>x!==t));

  const handleSave = async () => {
    if (!e?.name||!e?.slug) return;
    if (isNew) await createM.mutateAsync(e);
    else await updateM.mutateAsync(e);
    setEditing(null);
  };

  return (
    <AdminLayout>
      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-5">
            <h1 className="text-2xl font-bold text-gray-800">Ürün Yönetimi</h1>
            <button onClick={()=>{setIsNew(true);setEditing({...EMPTY});}} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors">
              <FiPlus size={16}/> Yeni Ürün
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead><tr className="border-b border-gray-100"><th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Ürün</th><th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Fiyat</th><th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Stok</th><th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Durum</th><th className="px-5 py-3"></th></tr></thead>
              <tbody>
                {products.length===0&&<tr><td colSpan={5} className="text-center py-12 text-gray-400">Henüz ürün yok</td></tr>}
                {products.map(p=>(
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {p.images?.[0]?<img src={p.images[0]} alt={p.name} className="w-full h-full object-cover"/>:<span className="w-full h-full flex items-center justify-center text-lg">📦</span>}
                        </div>
                        <div><p className="font-medium text-gray-800 text-sm">{p.name}</p><p className="text-xs text-gray-400">/urun/{p.slug}</p></div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm">
                      <span className="font-bold text-orange-500">{(p.discountPrice||p.price).toLocaleString('tr-TR')} ₺</span>
                      {p.discountPrice&&<span className="text-xs text-gray-400 line-through ml-1">{p.price.toLocaleString('tr-TR')} ₺</span>}
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-600">{p.stock}</td>
                    <td className="px-5 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.isActive?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{p.isActive?'Aktif':'Pasif'}</span></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={()=>{setIsNew(false);setEditing({...p});}} className="p-1.5 text-gray-400 hover:text-blue-500 transition-colors"><FiEdit2 size={15}/></button>
                        <button onClick={()=>setDeleteConfirm(p.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"><FiTrash2 size={15}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {e&&(
          <div className="w-96 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm p-5 sticky top-6 max-h-[calc(100vh-80px)] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-gray-800">{isNew?'Yeni Ürün':'Ürün Düzenle'}</h2>
                <div className="flex gap-2">
                  <button onClick={()=>setEditing(null)} className="p-1.5 text-gray-400 hover:text-gray-600"><FiX size={16}/></button>
                  <button onClick={handleSave} disabled={createM.isPending||updateM.isPending} className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50">
                    <FiSave size={14}/>{saved?'Kaydedildi!':'Kaydet'}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Ürün Adı *</label>
                  <input type="text" value={e.name||''} onChange={v=>{set('name',v.target.value);if(isNew)set('slug',toSlug(v.target.value));}} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"/>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Slug *</label>
                  <input type="text" value={e.slug||''} onChange={v=>set('slug',v.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-orange-400"/>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Kategori</label>
                  <select value={e.categoryId||''} onChange={v=>set('categoryId',v.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    <option value="">Kategori seçin</option>
                    {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Fiyat (₺) *</label>
                    <input type="number" min="0" value={e.price||0} onChange={v=>set('price',parseFloat(v.target.value)||0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"/>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">İndirimli Fiyat (₺)</label>
                    <input type="number" min="0" value={e.discountPrice||''} onChange={v=>set('discountPrice',v.target.value?parseFloat(v.target.value):null)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"/>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Stok</label>
                  <input type="number" min="0" value={e.stock||0} onChange={v=>set('stock',parseInt(v.target.value)||0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"/>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Kısa Açıklama</label>
                  <textarea value={e.shortDescription||''} onChange={v=>set('shortDescription',v.target.value)} rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400 resize-none"/>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Detay Açıklama (HTML)</label>
                  <textarea value={e.description||''} onChange={v=>set('description',v.target.value)} rows={4} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-orange-400 resize-none"/>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 mb-2 block">Görseller</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(e.images||[]).map((img:string,i:number)=>(
                      <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden">
                        <img src={img} className="w-full h-full object-cover"/>
                        <button onClick={()=>removeImage(i)} className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"><FiX size={10}/></button>
                      </div>
                    ))}
                    <button onClick={()=>fileRef.current?.click()} className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-200 hover:border-orange-400 transition-colors flex items-center justify-center text-gray-400">
                      {uploading?<div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"/>:<FiUpload size={18}/>}
                    </button>
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e2=>e2.target.files?.[0]&&handleImageUpload(e2.target.files[0])}/>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 mb-2 block">Özellikler</label>
                  {(e.features||[]).map((f:ProductFeature,i:number)=>(
                    <div key={i} className="flex items-center gap-2 mb-1.5">
                      <span className="flex-1 text-xs bg-gray-50 px-2 py-1.5 rounded-lg text-gray-600">{f.label}: <strong>{f.value}</strong></span>
                      <button onClick={()=>removeFeature(i)} className="text-red-400 hover:text-red-600"><FiX size={14}/></button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input type="text" placeholder="Özellik" value={featKey} onChange={e2=>setFeatKey(e2.target.value)} className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-orange-400"/>
                    <input type="text" placeholder="Değer" value={featVal} onChange={e2=>setFeatVal(e2.target.value)} className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-orange-400"/>
                    <button onClick={addFeature} className="p-1.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600"><FiCheck size={14}/></button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 mb-2 block">Etiketler</label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {(e.tags||[]).map((t:string)=>(
                      <span key={t} className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full">
                        {t}<button onClick={()=>removeTag(t)} className="hover:text-red-500"><FiX size={10}/></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input type="text" placeholder="Etiket ekle" value={tagInput} onChange={e2=>setTagInput(e2.target.value)} onKeyDown={e2=>e2.key==='Enter'&&addTag()} className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-orange-400"/>
                    <button onClick={addTag} className="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-xs hover:bg-blue-600">Ekle</button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-gray-500">Aktif</label>
                  <button onClick={()=>set('isActive',!e.isActive)} className={`w-10 h-5 rounded-full transition-colors relative ${e.isActive?'bg-green-500':'bg-gray-300'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${e.isActive?'left-5':'left-0.5'}`}/>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {deleteConfirm&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-gray-800 mb-2">Ürünü Sil</h3>
            <p className="text-gray-500 text-sm mb-6">Bu ürünü kalıcı olarak silmek istediğinize emin misiniz?</p>
            <div className="flex gap-3">
              <button onClick={()=>setDeleteConfirm(null)} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg text-sm hover:bg-gray-50">İptal</button>
              <button onClick={()=>deleteM.mutate(deleteConfirm)} disabled={deleteM.isPending} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-lg text-sm disabled:opacity-50">Sil</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
