import { useQuery } from '@tanstack/react-query';
import api from '../hooks/useApi';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SEOHead from '../components/seo/SEOHead';
import type { Reference } from '../types';
import { useTranslation } from 'react-i18next';

export default function References() {
  const { t } = useTranslation();
  const { data: refs = [], isLoading } = useQuery<Reference[]>({
    queryKey: ['references'],
    queryFn: () => api.get('/references').then(r => r.data),
  });

  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead pageKey="/referanslar" title={t('references.title')} description="Toya Yazılım ile çalışan referans firmalarımız" />
      <Navbar />
      <main className="pt-16 flex-1">
        <div className="py-14" style={{ background: 'linear-gradient(135deg, var(--color-secondary), var(--color-accent))' }}>
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-4xl font-bold text-white mb-3">{t('references.title')}</h1>
            <p className="text-white/70 text-lg">{t('references.subtitle')}</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-16">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : refs.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <div className="text-6xl mb-4">🏢</div>
              <p className="text-lg font-medium">{t('references.noItem')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {refs.map(ref => (
                <div key={ref.id} className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 p-6 flex flex-col items-center text-center group">
                  <div className="h-16 w-full flex items-center justify-center mb-4">
                    {ref.logo ? (
                      <img src={ref.logo} alt={ref.companyName} className="max-h-16 max-w-full object-contain grayscale group-hover:grayscale-0 transition-all duration-300" />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center text-2xl text-gray-300">🏢</div>
                    )}
                  </div>
                  <p className="font-bold text-gray-800 text-sm mb-1">{ref.companyName}</p>
                  {ref.work && <p className="text-xs text-gray-400 leading-relaxed">{ref.work}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
