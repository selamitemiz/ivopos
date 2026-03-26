import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiZap, FiShield, FiTrendingUp } from 'react-icons/fi';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SEOHead from '../components/seo/SEOHead';
import { useContent } from '../hooks/useContent';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  btn1Text: string;
  btn1Link: string;
  btn2Text: string;
  btn2Link: string;
}
interface Card {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string;
  slug: string;
}
interface StatItem {
  id: number;
  value: number;
  suffix: string;
  label: string;
}
interface CtaContent {
  title: string;
  btnText: string;
  btnLink: string;
}

const CARD_COLORS = [
  'from-indigo-500 to-indigo-600',
  'from-emerald-500 to-emerald-600',
  'from-amber-500 to-amber-600',
  'from-rose-500 to-rose-600',
  'from-sky-500 to-sky-600',
  'from-violet-500 to-violet-600',
];
const CARD_ICONS = ['⚙️', '📱', '👥', '🔗', '📊', '🏛️'];
const FEATURES = ['Hızlı kurulum', 'Bulut tabanlı', '7/24 destek', 'Güvenli altyapı'];
const FLOATING_CARDS = [
  { icon: <FiZap className="text-indigo-500" size={20} />, label: 'Hızlı Entegrasyon', val: '< 48 saat' },
  { icon: <FiShield className="text-emerald-500" size={20} />, label: 'Güvenlik', val: 'ISO 27001' },
  { icon: <FiTrendingUp className="text-amber-500" size={20} />, label: 'Verimlilik', val: '+40%' },
];

function CounterB({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const steps = 60;
        const increment = target / steps;
        let current = 0;
        const iv = setInterval(() => {
          current += increment;
          if (current >= target) { setCount(target); clearInterval(iv); }
          else setCount(Math.floor(current));
        }, 2000 / steps);
      }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);
  return (
    <div ref={ref} className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-emerald-500 bg-clip-text text-transparent">
      {count.toLocaleString('tr-TR')}{suffix}
    </div>
  );
}

export default function HomeThemeB() {
  const heroData = useContent('hero');
  const solutionsData = useContent('solutions');
  const statsData = useContent('stats');
  const ctaData = useContent('cta');

  const slides: Slide[] = heroData.data?.slides || [];
  const hero = slides[0] || { title: 'İşletmenizi Geleceğe Taşıyın', subtitle: 'ERP, CRM, E-Dönüşüm ve daha fazlası ile dijital dönüşümünüzü hızlandırın', btn1Text: 'Keşfet', btn1Link: '#solutions', btn2Text: 'Teklif Al', btn2Link: '/iletisim', image: '', id: 0 };

  const cards: Card[] = solutionsData.data?.cards || [];
  const solutionsTitle: string = solutionsData.data?.title || 'Çözümlerimiz';
  const solutionsSubtitle: string = solutionsData.data?.subtitle || '';

  const stats: StatItem[] = statsData.data?.items || [];

  const cta: CtaContent = ctaData.data || { title: 'Toya Yazılım çözümlerinin şirketinize sağlayacağı faydaları öğrenmek ister misiniz?', btnText: 'Detaylı Bilgi Al', btnLink: '/iletisim' };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <SEOHead pageKey="/" />
      <Navbar />
      <main className="pt-16 flex-1">

        {/* HERO — Split Screen */}
        <section className="min-h-[640px] bg-gradient-to-br from-slate-50 via-indigo-50 to-emerald-50 flex items-center">
          <div className="max-w-7xl mx-auto px-4 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 py-16">
            <div className="flex flex-col justify-center">
              <span className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-full text-sm font-semibold mb-6 w-fit">
                <FiZap size={14} /> Yeni nesil yazılım çözümleri
              </span>
              <h1 className="text-4xl md:text-5xl xl:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                {hero.title.split(' ').map((w, i) => (
                  <span key={i} className={i % 5 === 2 ? 'bg-gradient-to-r from-indigo-600 to-emerald-500 bg-clip-text text-transparent' : ''}>{w} </span>
                ))}
              </h1>
              <p className="text-lg text-gray-500 mb-8 leading-relaxed max-w-lg">{hero.subtitle}</p>
              <div className="flex flex-wrap gap-3 mb-8">
                {FEATURES.map(f => (
                  <span key={f} className="flex items-center gap-1.5 text-sm text-gray-600 bg-white shadow-sm border border-gray-100 px-3 py-1.5 rounded-full">
                    <FiCheck size={13} className="text-emerald-500" /> {f}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to={hero.btn1Link || '#solutions'} className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white px-7 py-3.5 rounded-xl font-semibold text-base transition-all shadow-lg shadow-indigo-200 flex items-center gap-2">
                  {hero.btn1Text || 'Keşfet'} <FiArrowRight size={16} />
                </Link>
                <Link to={hero.btn2Link || '/iletisim'} className="border-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50 px-7 py-3.5 rounded-xl font-semibold text-base transition-colors">
                  {hero.btn2Text || 'Teklif Al'}
                </Link>
              </div>
            </div>

            <div className="hidden lg:flex items-center justify-center relative">
              {hero.image ? (
                <img src={hero.image} alt="hero" className="w-full max-h-[480px] object-cover rounded-3xl shadow-2xl" />
              ) : (
                <div className="w-full aspect-square max-w-md bg-gradient-to-br from-indigo-500 to-emerald-400 rounded-3xl shadow-2xl flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 70%, white 1px, transparent 1px), radial-gradient(circle at 70% 30%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                  <span className="text-9xl select-none">💼</span>
                </div>
              )}
              {FLOATING_CARDS.map((fc, i) => (
                <div
                  key={i}
                  className="absolute bg-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3 border border-gray-100 animate-pulse"
                  style={{ top: `${15 + i * 30}%`, right: i % 2 === 0 ? '-24px' : 'auto', left: i % 2 !== 0 ? '-24px' : 'auto', animationDelay: `${i * 0.7}s`, animationDuration: '3s' }}
                >
                  <div className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center">{fc.icon}</div>
                  <div>
                    <p className="text-xs text-gray-400 leading-none">{fc.label}</p>
                    <p className="text-sm font-bold text-gray-800 mt-0.5">{fc.val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SOLUTIONS */}
        <section id="solutions" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">{solutionsTitle}</h2>
              {solutionsSubtitle && <p className="text-gray-500 text-lg max-w-2xl mx-auto">{solutionsSubtitle}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cards.map((card, i) => {
                const to = card.slug ? `/cozum/${card.slug}` : (card.link || '#');
                return (
                  <Link
                    key={card.id}
                    to={to}
                    className="group bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    <div className={`w-14 h-14 bg-gradient-to-br ${CARD_COLORS[i % CARD_COLORS.length]} rounded-2xl flex items-center justify-center mb-4 text-2xl shadow-lg group-hover:scale-110 transition-transform`}>
                      {card.image
                        ? <img src={card.image} alt={card.title} className="w-full h-full object-cover rounded-2xl" />
                        : CARD_ICONS[i] || '💼'}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{card.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed flex-1">{card.description}</p>
                    <div className="flex items-center gap-1 mt-4 text-indigo-600 text-sm font-semibold group-hover:gap-2 transition-all">
                      Detaylı Bilgi <FiArrowRight size={14} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* STATS */}
        {stats.length > 0 && (
          <section className="py-20 bg-gradient-to-br from-slate-50 to-indigo-50">
            <div className="max-w-7xl mx-auto px-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map(item => (
                  <div key={item.id} className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <CounterB target={item.value} suffix={item.suffix} />
                    <p className="text-gray-500 mt-2 text-sm font-medium">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="py-20 bg-gradient-to-r from-indigo-600 to-emerald-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white max-w-2xl leading-snug">{cta.title}</h2>
            <Link
              to={cta.btnLink}
              className="flex-shrink-0 bg-white hover:bg-gray-50 text-indigo-700 px-8 py-4 rounded-xl font-bold text-base transition-colors shadow-xl whitespace-nowrap"
            >
              {cta.btnText}
            </Link>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
