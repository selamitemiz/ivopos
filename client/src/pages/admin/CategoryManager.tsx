import { useState } from 'react';
import AdminLayout from './AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import { FiPlus, FiEdit2, FiTrash2, FiSave, FiX } from 'react-icons/fi';
import type { ProductCategory } from '../../types';

function toSlug(t: string) {
  return t.toLowerCase()
    .replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u')
    .replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

export default function CategoryManager() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Partial<ProductCategory>|null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: categories = [] } = useQuery<ProductCategory[]>({ queryKey:['categories-flat'], queryFn:()=>api.get('/categories/flat').then(r=>r.data) });

  const createM = useMutation({ mutationFn:(d:any)=>api.post('/categories',d), onSuccess:()=>{qc.invalidateQueries({queryKey:['categories-flat']});setSaved(true);setTimeout(()=>setSaved(false),2000);setEditing(null);} });
  const updateM = useMutation({ mutationFn:(d:any)=>api.put(`/categories/${d.id}`,d), onSuccess:()=>{qc.invalidateQueries({queryKey:['categories-flat']});setSaved(true);setTimeout(()=>setSaved(false),2000);} });
  const deleteM = useMutation({ mutationFn:(id:string)=>api.delete(`/categories/${id}`), onSuccess:()=>qc.invalidateQueries({queryKey:['categories-flat']}) });

  const e = editing;
  const set = (f:string,v:any) => setEditing(prev=>({...prev,[f]:v}));

  const handleSave = async () => {
    if (!e?.name||!e?.slug) return;
    if (isNew) await createM.mutateAsync(e);
    else await updateM.mutateAsync(e);
    if (!isNew) setEditing(null);
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Kategori Yönetimi</h1>
          <button onClick={()=>{setIsNew(true);setEditing({name:'',slug:'',parentId:null,image:'',order:0});}} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium">
            <FiPlus size={16}/> Yeni Kategori
          </button>
        </div>

        {e&&(
          <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-700">{isNew?'Yeni Kategori':'Düzenle'}</h2>
              <button onClick={()=>setEditing(null)} className="text-gray-400 hover:text-gray-600"><FiX size={16}/></button>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Kategori Adı *</label>
                <input type="text" value={e.name||''} onChange={v=>{set('name',v.target.value);if(isNew)set('slug',toSlug(v.target.value));}} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"/>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Slug *</label>
                <input type="text" value={e.slug||''} onChange={v=>set('slug',v.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-orange-400"/>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Üst Kategori</label>
                <select value={e.parentId||''} onChange={v=>set('parentId',v.target.value||null)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Kök Kategori</option>
                  {categories.filter(c=>c.id!==e.id).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Sıra</label>
                <input type="number" value={e.order||0} onChange={v=>set('order',parseInt(v.target.value)||0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"/>
              </div>
            </div>
            <button onClick={handleSave} disabled={createM.isPending||updateM.isPending} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
              <FiSave size={15}/>{saved?'Kaydedildi!':'Kaydet'}
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-gray-100"><th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Kategori</th><th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Slug</th><th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Üst</th><th className="px-5 py-3"></th></tr></thead>
            <tbody>
              {categories.length===0&&<tr><td colSpan={4} className="text-center py-10 text-gray-400">Henüz kategori yok</td></tr>}
              {categories.map(c=>(
                <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-sm text-gray-700">{c.name}</td>
                  <td className="px-5 py-3 text-sm text-gray-400 font-mono">{c.slug}</td>
                  <td className="px-5 py-3 text-sm text-gray-400">{c.parentId?categories.find(x=>x.id===c.parentId)?.name||'-':'-'}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={()=>{setIsNew(false);setEditing({...c});}} className="p-1.5 text-gray-400 hover:text-blue-500"><FiEdit2 size={15}/></button>
                      <button onClick={()=>deleteM.mutate(c.id)} className="p-1.5 text-gray-400 hover:text-red-500"><FiTrash2 size={15}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
