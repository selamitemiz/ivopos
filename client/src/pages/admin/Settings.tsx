import { useState } from 'react';
import AdminLayout from './AdminLayout';
import { useContent, useUpdateContent } from '../../hooks/useContent';
import { FiSave } from 'react-icons/fi';

export default function Settings() {
  const footer = useContent('footer');
  const cta = useContent('cta');
  const updateFooter = useUpdateContent('footer');
  const updateCta = useUpdateContent('cta');
  const [localFooter, setLocalFooter] = useState<Record<string, unknown> | null>(null);
  const [localCta, setLocalCta] = useState<Record<string, unknown> | null>(null);
  const [saved, setSaved] = useState(false);

  const f = localFooter ?? footer.data ?? {};
  const c = localCta ?? cta.data ?? {};

  const setF = (field: string, value: unknown) => setLocalFooter({ ...f, [field]: value });
  const setSocial = (field: string, value: string) => setLocalFooter({ ...f, social: { ...((f.social as Record<string, string>) || {}), [field]: value } });
  const setC = (field: string, value: string) => setLocalCta({ ...c, [field]: value });

  const handleSave = async () => {
    await Promise.all([updateFooter.mutateAsync(f), updateCta.mutateAsync(c)]);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const social = (f.social as Record<string, string>) || {};

  return (
    <AdminLayout>
      <div className="max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Genel Ayarlar</h1>
          <button onClick={handleSave} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors">
            <FiSave size={16} />
            {saved ? 'Kaydedildi!' : 'Kaydet'}
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-gray-700">İletişim Bilgileri</h2>
            {[['Şirket Adı', 'logoText', 'text'], ['Telefon', 'phone', 'tel'], ['E-posta', 'email', 'email'], ['Adres', 'address', 'text'], ['Telif Hakkı', 'copyright', 'text']].map(([label, key, type]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                <input type={type} value={(f[key] as string) || ''} onChange={(e) => setF(key, e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-gray-700">Footer Açıklama</h2>
            <textarea value={(f.description as string) || ''} onChange={(e) => setF('description', e.target.value)} rows={3} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400 resize-none" />
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-gray-700">Sosyal Medya Linkleri</h2>
            {['facebook', 'twitter', 'linkedin', 'instagram', 'youtube'].map((platform) => (
              <div key={platform}>
                <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">{platform}</label>
                <input type="url" value={social[platform] || ''} onChange={(e) => setSocial(platform, e.target.value)} placeholder={`https://${platform}.com/...`} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-gray-700">CTA Banner</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Başlık Metni</label>
              <textarea value={(c.title as string) || ''} onChange={(e) => setC('title', e.target.value)} rows={2} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Buton Metni</label>
                <input type="text" value={(c.btnText as string) || ''} onChange={(e) => setC('btnText', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Buton Linki</label>
                <input type="text" value={(c.btnLink as string) || ''} onChange={(e) => setC('btnLink', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-orange-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
