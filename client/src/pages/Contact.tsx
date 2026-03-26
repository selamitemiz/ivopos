import { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { FiPhone, FiMail, FiMapPin, FiCheck } from 'react-icons/fi';
import api from '../hooks/useApi';
import { useContent } from '../hooks/useContent';

export default function Contact() {
  const footer = useContent('footer');
  const f = footer.data || {};

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName || !form.message) {
      setError('Ad ve mesaj alanları zorunludur.');
      return;
    }
    setStatus('sending');
    setError('');
    try {
      await api.post('/chat/send', {
        visitorName: `${form.firstName} ${form.lastName}`.trim(),
        visitorEmail: form.email,
        message: `Telefon: ${form.phone}\n\n${form.message}`,
      });
      setStatus('success');
      setForm({ firstName: '', lastName: '', email: '', phone: '', message: '' });
    } catch {
      setStatus('error');
      setError('Mesaj gönderilemedi. Lütfen tekrar deneyin.');
    }
  };

  const phone = (f.phone as string) || '0850 711 0 220';
  const email = (f.email as string) || 'info@toyayazilim.com.tr';
  const address = (f.address as string) || 'İstanbul, Türkiye';

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="pt-24 flex-1">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold text-[#0a2540] mb-3">Bize Ulaşın</h1>
          <p className="text-gray-500 mb-12">Her türlü soru ve talebiniz için yanınızdayız.</p>

          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-xl font-bold text-[#0a2540] mb-6">İletişim Bilgileri</h2>
              <div className="space-y-5">
                <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                    <FiPhone size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Telefon</p>
                    <a href={`tel:${phone.replace(/\s/g, '')}`} className="font-medium hover:text-orange-500">{phone}</a>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                    <FiMail size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">E-posta</p>
                    <a href={`mailto:${email}`} className="font-medium hover:text-orange-500">{email}</a>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                    <FiMapPin size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Adres</p>
                    <p className="font-medium">{address}</p>
                  </div>
                </div>
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <h2 className="text-xl font-bold text-[#0a2540] mb-6">Mesaj Gönderin</h2>

              {status === 'success' && (
                <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
                  <FiCheck size={16} /> Mesajınız iletildi! En kısa sürede geri döneceğiz.
                </div>
              )}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">{error}</div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text" placeholder="Adınız *" value={form.firstName}
                  onChange={e => set('firstName', e.target.value)}
                  className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-orange-400 w-full"
                  required
                />
                <input
                  type="text" placeholder="Soyadınız" value={form.lastName}
                  onChange={e => set('lastName', e.target.value)}
                  className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-orange-400 w-full"
                />
              </div>
              <input
                type="email" placeholder="E-posta adresiniz" value={form.email}
                onChange={e => set('email', e.target.value)}
                className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-orange-400 w-full"
              />
              <input
                type="tel" placeholder="Telefon numaranız" value={form.phone}
                onChange={e => set('phone', e.target.value)}
                className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-orange-400 w-full"
              />
              <textarea
                placeholder="Mesajınız... *" rows={4} value={form.message}
                onChange={e => set('message', e.target.value)}
                className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-orange-400 w-full resize-none"
                required
              />
              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white py-3 rounded-lg font-semibold transition-colors"
              >
                {status === 'sending' ? 'Gönderiliyor...' : 'Gönder'}
              </button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
