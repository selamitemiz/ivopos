import AdminLayout from './AdminLayout';
import { Link } from 'react-router-dom';
import { FiImage, FiLayers, FiMenu, FiSettings, FiArrowRight, FiFileText, FiMonitor } from 'react-icons/fi';

const cards = [
  { label: 'Hero Slider', desc: 'Ana sayfa slaytlarını düzenle', icon: FiImage, to: '/admin/hero', color: 'from-blue-500 to-blue-600' },
  { label: 'Çözüm Kartları', desc: 'Özellik kartlarını yönet', icon: FiLayers, to: '/admin/solutions', color: 'from-purple-500 to-purple-600' },
  { label: 'Sayfa Yönetimi', desc: 'Sınırsız derinlikte alt sayfalar', icon: FiFileText, to: '/admin/pages', color: 'from-teal-500 to-teal-600' },
  { label: 'Navbar', desc: 'Logo, menü ve telefonu düzenle', icon: FiMenu, to: '/admin/navbar', color: 'from-green-500 to-green-600' },
  { label: 'Görsel Kütüphanesi', desc: 'Tüm görselleri yönet', icon: FiImage, to: '/admin/images', color: 'from-orange-500 to-orange-600' },
  { label: 'Ana Sayfa Arayüzü', desc: 'Aktif temayı seç ve yayına al', icon: FiMonitor, to: '/admin/home-theme', color: 'from-pink-500 to-rose-600' },
  { label: 'Ayarlar', desc: 'Genel site ayarları', icon: FiSettings, to: '/admin/settings', color: 'from-gray-500 to-gray-600' }
];

export default function Dashboard() {
  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Dashboard</h1>
        <p className="text-gray-400 mb-8">Site içeriklerinizi buradan yönetebilirsiniz.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map(({ label, desc, icon: Icon, to, color }) => (
            <Link
              key={to}
              to={to}
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 group"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-4`}>
                <Icon size={20} className="text-white" />
              </div>
              <h3 className="font-bold text-gray-800 mb-1">{label}</h3>
              <p className="text-sm text-gray-400">{desc}</p>
              <div className="flex items-center gap-1 mt-4 text-orange-500 text-sm font-medium">
                Düzenle <FiArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
