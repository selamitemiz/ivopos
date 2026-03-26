import { Link } from 'react-router-dom';
import { useContent } from '../../hooks/useContent';

interface CtaContent {
  title: string;
  btnText: string;
  btnLink: string;
}

export default function CtaBanner() {
  const { data } = useContent('cta');
  const c: CtaContent = data || { title: 'Toya Yazılım çözümlerinin şirketinize sağlayacağı faydaları öğrenmek ister misiniz?', btnText: 'Detaylı Bilgi Al', btnLink: '/iletisim' };

  return (
    <section className="bg-gradient-to-r from-[#0a2540] to-[#0d3b6e] py-16">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
        <h2 className="text-2xl md:text-3xl font-bold text-white max-w-2xl leading-snug">{c.title}</h2>
        <Link
          to={c.btnLink}
          className="flex-shrink-0 bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors shadow-lg whitespace-nowrap"
        >
          {c.btnText}
        </Link>
      </div>
    </section>
  );
}
