import { Link } from 'react-router-dom';
import { useContent } from '../../hooks/useContent';
import { FiArrowRight } from 'react-icons/fi';

interface Card {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string;
  slug: string;
}

interface SolutionsContent {
  title: string;
  subtitle: string;
  cards: Card[];
}

const ICONS = ['⚙️', '📱', '👥', '🔗', '📊', '🏛️'];

export default function SolutionCards() {
  const { data } = useContent('solutions');
  const content: SolutionsContent = data || { title: '', subtitle: '', cards: [] };

  return (
    <section id="solutions" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-[#0a2540] mb-4">{content.title}</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">{content.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {content.cards.map((card, i) => {
            const to = card.slug ? `/cozum/${card.slug}` : (card.link || '#');
            return (
              <div
                key={card.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="h-48 bg-gradient-to-br from-[#0a2540] to-[#0d3b6e] flex items-center justify-center overflow-hidden">
                  {card.image ? (
                    <img src={card.image} alt={card.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-6xl">{ICONS[i] || '💼'}</span>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#0a2540] mb-3">{card.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-4">{card.description}</p>
                  <Link
                    to={to}
                    className="inline-flex items-center gap-2 text-orange-500 font-semibold text-sm group-hover:gap-3 transition-all"
                  >
                    Detaylı Bilgi <FiArrowRight size={16} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
