import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram, FaYoutube } from 'react-icons/fa';
import { FiPhone, FiMail, FiMapPin } from 'react-icons/fi';
import { useContent } from '../../hooks/useContent';
import { useTranslation } from 'react-i18next';

interface FooterContent {
  logoText: string;
  logo: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  social: { facebook: string; twitter: string; linkedin: string; instagram: string; youtube: string };
  copyright: string;
}

export default function Footer() {
  const { data } = useContent('footer');
  const { t } = useTranslation();
  const c: FooterContent = data || {
    logoText: 'Toya Yazılım', logo: '', description: '', phone: '', email: '', address: '',
    social: { facebook: '#', twitter: '#', linkedin: '#', instagram: '#', youtube: '#' },
    copyright: '© 2024 Toya Yazılım'
  };

  return (
    <footer className="bg-[#0a2540] text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            {c.logo ? (
              <img src={c.logo} alt={c.logoText} className="h-10 mb-4 brightness-0 invert" />
            ) : (
              <div className="text-2xl font-bold mb-4">{c.logoText}</div>
            )}
            <p className="text-gray-300 text-sm leading-relaxed mb-6">{c.description}</p>
            <div className="flex gap-3">
              {c.social.facebook !== '#' && <a href={c.social.facebook} className="w-9 h-9 bg-white/10 hover:bg-orange-500 rounded-full flex items-center justify-center transition-colors"><FaFacebook size={16} /></a>}
              {c.social.twitter !== '#' && <a href={c.social.twitter} className="w-9 h-9 bg-white/10 hover:bg-orange-500 rounded-full flex items-center justify-center transition-colors"><FaTwitter size={16} /></a>}
              {c.social.linkedin !== '#' && <a href={c.social.linkedin} className="w-9 h-9 bg-white/10 hover:bg-orange-500 rounded-full flex items-center justify-center transition-colors"><FaLinkedin size={16} /></a>}
              {c.social.instagram !== '#' && <a href={c.social.instagram} className="w-9 h-9 bg-white/10 hover:bg-orange-500 rounded-full flex items-center justify-center transition-colors"><FaInstagram size={16} /></a>}
              {c.social.youtube !== '#' && <a href={c.social.youtube} className="w-9 h-9 bg-white/10 hover:bg-orange-500 rounded-full flex items-center justify-center transition-colors"><FaYoutube size={16} /></a>}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Ürünlerimiz</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              {['ERP Çözümleri', 'CRM', 'E-Dönüşüm', 'E-Ticaret', 'İnsan Kaynakları', 'Mobil Uygulama'].map(i => (
                <li key={i}><Link to="#" className="hover:text-orange-400 transition-colors">{i}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Kurumsal</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              {[['Hakkımızda', '/kurumsal'], ['Referanslarımız', '#'], ['Blog', '#'], ['İletişim', '/iletisim']].map(([label, to]) => (
                <li key={label}><Link to={to} className="hover:text-orange-400 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">İletişim</h4>
            <ul className="space-y-3 text-sm text-gray-300">
              {c.phone && <li className="flex items-center gap-2"><FiPhone size={14} /><a href={`tel:${c.phone}`} className="hover:text-orange-400">{c.phone}</a></li>}
              {c.email && <li className="flex items-center gap-2"><FiMail size={14} /><a href={`mailto:${c.email}`} className="hover:text-orange-400">{c.email}</a></li>}
              {c.address && <li className="flex items-start gap-2"><FiMapPin size={14} className="mt-0.5 flex-shrink-0" /><span>{c.address}</span></li>}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-sm text-gray-400">{c.copyright} {t('footer.rights')}</p>
          <Link to="/admin" className="text-xs text-gray-500 hover:text-gray-300 transition-colors">Admin Panel</Link>
        </div>
      </div>
    </footer>
  );
}
