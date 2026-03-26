import { useState, useRef } from 'react';
import { FiMessageCircle, FiX, FiSend } from 'react-icons/fi';
import api from '../../hooks/useApi';

const WHATSAPP_NUMBER = '905558727073';

interface Msg { role: 'user' | 'bot'; text: string; }

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'form' | 'chat'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [sending, setSending] = useState(false);
  const [sessionId] = useState(() => 'sess_' + Math.random().toString(36).slice(2));
  const endRef = useRef<HTMLDivElement>(null);

  const openWhatsApp = () => {
    const text = encodeURIComponent('Merhaba, bilgi almak istiyorum.');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank');
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !message) return;
    setMessages([{ role: 'user', text: message }]);
    submitMessage(message);
    setStep('chat');
    setMessage('');
  };

  const submitMessage = async (text: string) => {
    setSending(true);
    try {
      await api.post('/chat/send', { visitorName: name, visitorEmail: email, message: text, sessionId });
      setMessages(prev => [...prev, { role: 'bot', text: 'Mesajınız alındı. En kısa sürede yanıt vereceğiz. 👋' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'bot', text: 'Bir hata oluştu. Lütfen tekrar deneyin.' }]);
    } finally {
      setSending(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const text = message.trim();
    setMessage('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    await submitMessage(text);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

      {/* Mesaj kutusu */}
      {open && (
        <div className="w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col" style={{ height: '420px' }}>
          <div className="flex items-center justify-between px-4 py-3" style={{ background: 'var(--color-secondary)' }}>
            <div className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <FiMessageCircle size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold">Canlı Destek</p>
                <p className="text-xs text-white/70">Size nasıl yardımcı olabiliriz?</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white"><FiX size={18} /></button>
          </div>

          {step === 'form' ? (
            <form onSubmit={handleStart} className="flex-1 flex flex-col p-4 gap-3">
              <p className="text-sm text-gray-500">Mesaj göndermeden önce bilgilerinizi girin:</p>
              <input type="text" placeholder="Adınız *" value={name} onChange={e => setName(e.target.value)} required
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
              <input type="email" placeholder="E-posta (opsiyonel)" value={email} onChange={e => setEmail(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
              <textarea placeholder="Mesajınız *" value={message} onChange={e => setMessage(e.target.value)} required rows={3}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400 resize-none flex-1" />
              <button type="submit" className="py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 text-white transition-colors"
                style={{ background: 'var(--color-primary)' }}>
                <FiSend size={14} /> Gönder
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${m.role === 'user' ? 'text-white rounded-br-sm' : 'bg-gray-100 text-gray-700 rounded-bl-sm'}`}
                      style={m.role === 'user' ? { background: 'var(--color-primary)' } : {}}>
                      {m.text}
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <form onSubmit={handleSend} className="flex gap-2 p-3 border-t border-gray-100">
                <input type="text" value={message} onChange={e => setMessage(e.target.value)} placeholder="Mesaj yazın..." disabled={sending}
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400" />
                <button type="submit" disabled={sending || !message.trim()}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-white disabled:opacity-40 transition-colors"
                  style={{ background: 'var(--color-primary)' }}>
                  <FiSend size={14} />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Butonlar */}
      <div className="flex items-center gap-3">

        {/* WhatsApp butonu */}
        <button
          onClick={openWhatsApp}
          title="WhatsApp ile mesaj gönder"
          className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white transition-all hover:scale-105 hover:shadow-xl"
          style={{ background: '#25D366' }}
        >
          <WhatsAppIcon />
        </button>

        {/* Canlı destek butonu */}
        <button
          onClick={() => setOpen(!open)}
          title="Canlı destek"
          className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white transition-all hover:scale-105 hover:shadow-xl"
          style={{ background: 'var(--color-primary)' }}
        >
          {open ? <FiX size={22} /> : <FiMessageCircle size={22} />}
        </button>

      </div>
    </div>
  );
}
