import { useState } from 'react';
import AdminLayout from './AdminLayout';
import { useContent, useUpdateContent } from '../../hooks/useContent';
import { FiCheck, FiMonitor } from 'react-icons/fi';

interface ThemeMeta {
  id: 'A' | 'B';
  name: string;
  tagline: string;
  description: string;
  colors: string[];
  colorLabels: string[];
  preview: string;
}

const THEMES: ThemeMeta[] = [
  {
    id: 'A',
    name: 'Kurumsal Koyu',
    tagline: 'Enterprise / B2B',
    description: 'Lacivert tonlar, tam ekran slider hero, güçlü kurumsal görünüm. Geleneksel yazılım firmaları için ideal.',
    colors: ['#0a2540', '#0d3b6e', '#f97316', '#ffffff'],
    colorLabels: ['Lacivert', 'Koyu Mavi', 'Turuncu', 'Beyaz'],
    preview: 'corporate',
  },
  {
    id: 'B',
    name: 'Modern Açık',
    tagline: 'SaaS / Startup',
    description: 'Indigo & yeşil gradient, split-screen hero, animasyonlu sayaçlar. Modern SaaS ürünleri için ideal.',
    colors: ['#6366f1', '#10b981', '#f59e0b', '#f8fafc'],
    colorLabels: ['Indigo', 'Yeşil', 'Amber', 'Açık'],
    preview: 'modern',
  },
];

function ThemePreview({ id }: { id: 'A' | 'B' }) {
  if (id === 'A') {
    return (
      <div className="w-full h-40 rounded-xl overflow-hidden bg-[#0a2540] flex flex-col">
        <div className="h-5 bg-[#0d3b6e] flex items-center gap-1.5 px-3">
          <div className="w-12 h-1.5 bg-white/30 rounded" />
          <div className="flex gap-1 ml-auto">
            {[1,2,3].map(i => <div key={i} className="w-6 h-1.5 bg-white/20 rounded" />)}
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-2 px-4">
          <div className="w-2/3 h-3 bg-white/60 rounded" />
          <div className="w-1/2 h-2 bg-white/30 rounded" />
          <div className="flex gap-2 mt-1">
            <div className="w-14 h-4 bg-orange-500 rounded" />
            <div className="w-14 h-4 bg-white/20 rounded border border-white/30" />
          </div>
        </div>
        <div className="h-8 bg-[#061828] grid grid-cols-3 gap-2 px-3 py-1.5">
          {[1,2,3].map(i => <div key={i} className="bg-[#0d3b6e] rounded h-full" />)}
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-40 rounded-xl overflow-hidden bg-slate-50 flex flex-col">
      <div className="h-5 bg-white border-b border-gray-100 flex items-center gap-1.5 px-3">
        <div className="w-12 h-1.5 bg-indigo-200 rounded" />
        <div className="flex gap-1 ml-auto">
          {[1,2,3].map(i => <div key={i} className="w-6 h-1.5 bg-gray-200 rounded" />)}
        </div>
      </div>
      <div className="flex-1 grid grid-cols-2 gap-2 px-3 py-2">
        <div className="flex flex-col justify-center gap-1.5">
          <div className="w-full h-2.5 bg-gray-800 rounded" />
          <div className="w-4/5 h-2 bg-gray-400 rounded" />
          <div className="flex gap-1.5 mt-1">
            <div className="w-12 h-3.5 bg-indigo-500 rounded-lg" />
            <div className="w-12 h-3.5 bg-white border border-indigo-200 rounded-lg" />
          </div>
        </div>
        <div className="flex items-center justify-center">
          <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-emerald-400 rounded-xl opacity-80" />
        </div>
      </div>
      <div className="h-8 bg-gradient-to-r from-indigo-500 to-emerald-500 flex items-center justify-center gap-3 px-3">
        <div className="w-20 h-2 bg-white/60 rounded" />
        <div className="w-14 h-3.5 bg-white rounded-lg ml-auto" />
      </div>
    </div>
  );
}

export default function HomeThemeSelector() {
  const layout = useContent('homeLayout');
  const update = useUpdateContent('homeLayout');
  const [toast, setToast] = useState(false);

  const activeTheme: 'A' | 'B' = layout.data?.activeTheme ?? 'A';

  const activate = async (id: 'A' | 'B') => {
    if (id === activeTheme) return;
    await update.mutateAsync({ activeTheme: id });
    setToast(true);
    setTimeout(() => setToast(false), 3000);
  };

  return (
    <AdminLayout>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><FiMonitor size={22} /> Ana Sayfa Arayüzü</h1>
            <p className="text-gray-400 text-sm mt-1">Ziyaretçilere gösterilecek tasarımı seçin. Değişiklik anında yayına girer.</p>
          </div>
          {toast && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-2.5 rounded-xl text-sm font-medium animate-bounce">
              <FiCheck size={16} /> Değişiklikler kaydedildi!
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {THEMES.map(theme => {
            const isActive = activeTheme === theme.id;
            return (
              <div
                key={theme.id}
                className={`bg-white rounded-2xl p-5 shadow-sm border-2 transition-all duration-200 ${isActive ? 'border-orange-500 shadow-orange-100 shadow-md' : 'border-gray-100 hover:border-gray-200'}`}
              >
                {isActive && (
                  <div className="flex justify-end mb-2">
                    <span className="inline-flex items-center gap-1.5 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      <FiCheck size={11} /> Yayında
                    </span>
                  </div>
                )}
                {!isActive && <div className="h-7 mb-2" />}

                <ThemePreview id={theme.id} />

                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1">
                    <h2 className="text-base font-bold text-gray-800">{theme.name}</h2>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{theme.tagline}</span>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed mb-4">{theme.description}</p>

                  <div className="flex gap-2 mb-4">
                    {theme.colors.map((c, i) => (
                      <div key={i} title={theme.colorLabels[i]} className="w-7 h-7 rounded-full border-2 border-white shadow-sm ring-1 ring-gray-200" style={{ backgroundColor: c }} />
                    ))}
                  </div>

                  {isActive ? (
                    <div className="w-full py-2.5 bg-orange-50 text-orange-600 rounded-xl text-sm font-semibold text-center border border-orange-200">
                      Aktif Tema
                    </div>
                  ) : (
                    <button
                      onClick={() => activate(theme.id)}
                      disabled={update.isPending}
                      className="w-full py-2.5 bg-gray-900 hover:bg-gray-800 disabled:opacity-40 text-white rounded-xl text-sm font-semibold transition-colors"
                    >
                      {update.isPending ? 'Uygulanıyor...' : 'Yayına Al'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-100 rounded-2xl p-4 text-sm text-blue-700">
          <strong>Not:</strong> Tema değişikliği anında yayına girer. Tüm içerikler (slaytlar, kartlar, istatistikler) her iki temada da aynı admin paneli verilerini kullanır.
        </div>
      </div>
    </AdminLayout>
  );
}
