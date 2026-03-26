import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { FiHome, FiImage, FiLayers, FiMenu, FiSettings, FiLogOut, FiExternalLink, FiFileText, FiPackage, FiTag, FiGlobe, FiMessageSquare, FiSliders, FiAward, FiDownload } from 'react-icons/fi';

const nav = [
  { label: 'Dashboard', icon: FiHome, to: '/admin', group: 'Genel' },
  { label: 'Hero Slider', icon: FiImage, to: '/admin/hero', group: 'İçerik' },
  { label: 'Çözüm Kartları', icon: FiLayers, to: '/admin/solutions', group: 'İçerik' },
  { label: 'Sayfa Yönetimi', icon: FiFileText, to: '/admin/pages', group: 'İçerik' },
  { label: 'Referanslar', icon: FiAward, to: '/admin/references', group: 'İçerik' },
  { label: 'İndirme Merkezi', icon: FiDownload, to: '/admin/downloads', group: 'İçerik' },
  { label: 'Navbar', icon: FiMenu, to: '/admin/navbar', group: 'İçerik' },
  { label: 'Ürünler', icon: FiPackage, to: '/admin/products', group: 'Mağaza' },
  { label: 'Kategoriler', icon: FiTag, to: '/admin/categories', group: 'Mağaza' },
  { label: 'SEO Yönetimi', icon: FiGlobe, to: '/admin/seo', group: 'Pazarlama' },
  { label: 'Mesaj Kutusu', icon: FiMessageSquare, to: '/admin/chat', group: 'Pazarlama' },
  { label: 'Tema Editörü', icon: FiSliders, to: '/admin/theme', group: 'Görünüm' },
  { label: 'Görsel Kütüphanesi', icon: FiImage, to: '/admin/images', group: 'Görünüm' },
  { label: 'Ayarlar', icon: FiSettings, to: '/admin/settings', group: 'Sistem' },
];

const groups = ['Genel', 'İçerik', 'Mağaza', 'Pazarlama', 'Görünüm', 'Sistem'];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const username = useAuthStore((s) => s.username);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-[#0a2540] flex flex-col fixed h-full">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-white font-bold text-lg">Toya Admin</h1>
          <p className="text-gray-400 text-xs mt-1">{username}</p>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          {groups.map((group) => {
            const items = nav.filter((n) => n.group === group);
            if (!items.length) return null;
            return (
              <div key={group} className="mb-4">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-3 mb-1">{group}</p>
                {items.map(({ label, icon: Icon, to }) => {
                  const active = location.pathname === to;
                  return (
                    <Link
                      key={to}
                      to={to}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors mb-0.5 ${
                        active ? 'bg-orange-500 text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon size={16} />
                      {label}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <FiExternalLink size={16} />
            Siteyi Görüntüle
          </a>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:bg-red-500/20 hover:text-red-400 transition-colors"
          >
            <FiLogOut size={16} />
            Çıkış Yap
          </button>
        </div>
      </aside>

      <main className="ml-64 flex-1 p-8 min-h-screen">
        {children}
      </main>
    </div>
  );
}
