import { useQuery } from '@tanstack/react-query';
import api from '../hooks/useApi';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SEOHead from '../components/seo/SEOHead';
import type { Download } from '../types';
import { FiDownload } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';

export default function DownloadCenter() {
  const { t } = useTranslation();
  const { data: items = [], isLoading } = useQuery<Download[]>({
    queryKey: ['downloads'],
    queryFn: () => api.get('/downloads').then(r => r.data),
  });

  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead pageKey="/indirme-merkezi" title={t('downloads.title')} description="Toya Yazılım ürünlerini indirin" />
      <Navbar />
      <main className="pt-16 flex-1">
        <div className="py-14" style={{ background: 'linear-gradient(135deg, var(--color-secondary), var(--color-accent))' }}>
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-4xl font-bold text-white mb-3">{t('downloads.title')}</h1>
            <p className="text-white/70 text-lg">{t('downloads.subtitle')}</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-16">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-gray-400 py-20 text-lg">{t('downloads.noItem')}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {items.map(item => (
                <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center gap-4 hover:shadow-md transition-shadow">
                  {item.logo ? (
                    <img src={item.logo} alt={item.name} className="h-16 w-auto object-contain" />
                  ) : (
                    <div className="h-16 w-16 rounded-xl bg-gray-100 flex items-center justify-center">
                      <FiDownload size={28} className="text-gray-400" />
                    </div>
                  )}
                  <p className="font-semibold text-gray-800 text-center text-sm">{item.name}</p>
                  <a
                    href={item.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 transition-colors"
                  >
                    <FiDownload size={14} />
                    {t('downloads.btn')}
                  </a>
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

