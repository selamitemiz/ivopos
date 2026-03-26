import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../layout/Navbar';
import Footer from '../layout/Footer';

interface ToolLayoutProps {
  title: string;
  description: string;
  icon: string;
  children: ReactNode;
}

export const TOOLS = [
  { label: 'Resim Boyutlandırma', icon: '🖼️', to: '/araclar/resim-boyutlandirma' },
  { label: 'Arka Plan Temizleme', icon: '🪄', to: '/araclar/arka-plan-temizleme', badge: 'AI' },
  { label: 'Resim Kırpma', icon: '✂️', to: '/araclar/resim-kirpma' },
  { label: 'Resim Döndürme', icon: '🔄', to: '/araclar/resim-dondurme' },
  { label: 'Video Döndürme', icon: '🎬', to: '/araclar/video-dondurme' },
  { label: 'Resim → PDF', icon: '📄', to: '/araclar/resim-pdf' },
];

export default function ToolLayout({ title, description, icon, children }: ToolLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16 flex-1">
        <div className="bg-white border-b border-gray-100 py-8">
          <div className="max-w-5xl mx-auto px-4">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-3xl">{icon}</span>
              <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
            </div>
            <p className="text-gray-500 text-sm ml-12">{description}</p>
            <div className="flex gap-2 mt-4 flex-wrap">
              {TOOLS.map(t => (
                <Link
                  key={t.to}
                  to={t.to}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${t.to === `/araclar/${title.toLowerCase()}` ? 'bg-orange-50 border-orange-300 text-orange-600' : 'border-gray-200 text-gray-500 hover:border-orange-300 hover:text-orange-500'}`}
                >
                  {t.icon} {t.label}
                  {t.badge && <span className="bg-orange-500 text-white text-[10px] px-1 rounded">{t.badge}</span>}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-5xl mx-auto px-4 py-10">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
