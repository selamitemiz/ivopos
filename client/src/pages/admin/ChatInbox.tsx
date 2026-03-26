import { useState } from 'react';
import AdminLayout from './AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import type { ChatMessage } from '../../types';
import { FiTrash2, FiSend, FiMail, FiCheck } from 'react-icons/fi';

export default function ChatInbox() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<ChatMessage|null>(null);
  const [reply, setReply] = useState('');
  const [filter, setFilter] = useState<'all'|'new'|'read'|'replied'>('all');

  const { data: messages = [] } = useQuery<ChatMessage[]>({
    queryKey: ['chat', filter],
    queryFn: () => api.get(`/chat${filter!=='all'?`?status=${filter}`:''}`).then(r=>r.data),
    refetchInterval: 15000
  });

  const { data: stats } = useQuery({ queryKey:['chat-stats'], queryFn:()=>api.get('/chat/stats').then(r=>r.data), refetchInterval: 15000 });

  const readM = useMutation({
    mutationFn:(id:string)=>api.put(`/chat/${id}/read`,{}),
    onSuccess:()=>qc.invalidateQueries({queryKey:['chat']})
  });

  const replyM = useMutation({
    mutationFn:({id,reply}:{id:string,reply:string})=>api.put(`/chat/${id}/reply`,{reply}),
    onSuccess:()=>{qc.invalidateQueries({queryKey:['chat']});setReply('');if(selected)setSelected({...selected,reply,status:'replied'});}
  });

  const deleteM = useMutation({
    mutationFn:(id:string)=>api.delete(`/chat/${id}`),
    onSuccess:()=>{qc.invalidateQueries({queryKey:['chat']});setSelected(null);}
  });

  const handleSelect = (msg: ChatMessage) => {
    setSelected(msg);
    setReply(msg.reply||'');
    if (msg.status==='new') readM.mutate(msg.id);
  };

  const statusColor = (s:string) => s==='new'?'bg-orange-100 text-orange-600':s==='replied'?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500';
  const statusLabel = (s:string) => s==='new'?'Yeni':s==='replied'?'Yanıtlandı':'Okundu';

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Mesaj Kutusu</h1>
          {stats&&<span className="bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{stats.new} yeni</span>}
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          {[{k:'all',l:'Tümü',v:stats?.total},{k:'new',l:'Yeni',v:stats?.new},{k:'read',l:'Okundu',v:stats?.read},{k:'replied',l:'Yanıtlandı',v:stats?.replied}].map(s=>(
            <button key={s.k} onClick={()=>setFilter(s.k as any)} className={`bg-white rounded-xl p-4 shadow-sm text-left border-2 transition-colors ${filter===s.k?'border-orange-400':'border-transparent'}`}>
              <p className="text-2xl font-bold text-gray-800">{s.v||0}</p>
              <p className="text-xs text-gray-400 mt-1">{s.l}</p>
            </button>
          ))}
        </div>

        <div className="flex gap-5">
          <div className="w-96 flex-shrink-0 space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
            {messages.length===0&&<p className="text-center text-gray-400 py-10">Mesaj yok</p>}
            {messages.map(m=>(
              <button key={m.id} onClick={()=>handleSelect(m)} className={`w-full text-left bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all border-2 ${selected?.id===m.id?'border-orange-400':'border-transparent'}`}>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm text-gray-800">{m.visitorName}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(m.status)}`}>{statusLabel(m.status)}</span>
                </div>
                <p className="text-xs text-gray-400 line-clamp-2">{m.message}</p>
                <p className="text-xs text-gray-300 mt-1">{new Date(m.createdAt).toLocaleString('tr-TR')}</p>
              </button>
            ))}
          </div>

          {selected?(
            <div className="flex-1 bg-white rounded-2xl shadow-sm p-6 flex flex-col">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{selected.visitorName}</h3>
                  {selected.visitorEmail&&<p className="text-sm text-gray-400">{selected.visitorEmail}</p>}
                  <p className="text-xs text-gray-300 mt-1">{new Date(selected.createdAt).toLocaleString('tr-TR')}</p>
                </div>
                <button onClick={()=>deleteM.mutate(selected.id)} className="text-red-400 hover:text-red-600 p-2 transition-colors"><FiTrash2 size={16}/></button>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 mb-5 flex-1">
                <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Mesaj</p>
                <p className="text-gray-700 text-sm leading-relaxed">{selected.message}</p>
              </div>

              {selected.reply&&(
                <div className="bg-blue-50 rounded-xl p-4 mb-4">
                  <p className="text-xs font-semibold text-blue-400 uppercase mb-2 flex items-center gap-1"><FiCheck size={12}/>Gönderilen Yanıt</p>
                  <p className="text-gray-700 text-sm">{selected.reply}</p>
                </div>
              )}

              <div className="border-t border-gray-100 pt-4">
                <textarea value={reply} onChange={e=>setReply(e.target.value)} placeholder="Yanıtınızı yazın..." rows={3} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400 resize-none mb-3"/>
                <button onClick={()=>replyM.mutate({id:selected.id,reply})} disabled={!reply.trim()||replyM.isPending} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
                  <FiSend size={14}/>Yanıt Gönder (Not Olarak Kaydet)
                </button>
                <p className="text-xs text-gray-400 mt-2">* Yanıt admin kaydına not olarak eklenir. E-posta göndermez.</p>
              </div>
            </div>
          ):(
            <div className="flex-1 bg-white rounded-2xl shadow-sm p-12 text-center">
              <FiMail size={40} className="mx-auto text-gray-200 mb-4"/>
              <p className="text-gray-400">Okumak için bir mesaj seçin</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
