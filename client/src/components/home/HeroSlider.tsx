import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/swiper-bundle.css';
import { Link } from 'react-router-dom';
import { useContent } from '../../hooks/useContent';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  bgColor: string;
  btn1Text: string;
  btn1Link: string;
  btn2Text: string;
  btn2Link: string;
}

export default function HeroSlider() {
  const { data } = useContent('hero');
  const slides: Slide[] = data?.slides || [];

  if (slides.length === 0) {
    return (
      <div className="relative flex items-center justify-center min-h-[600px] bg-[#0a2540] text-white">
        <div className="text-center px-4">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Her şirkete uygun Toya Yazılım ürünlerini keşfedin
          </h1>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="#solutions" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors">KEŞFET</Link>
            <Link to="/iletisim" className="border-2 border-white text-white hover:bg-white hover:text-[#0a2540] px-8 py-3 rounded-lg font-semibold text-lg transition-colors">TEKLİF AL</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Swiper
      modules={[Autoplay, Pagination, Navigation]}
      autoplay={{ delay: 5000, disableOnInteraction: false }}
      pagination={{ clickable: true }}
      navigation
      loop
      className="w-full"
    >
      {slides.map((slide) => (
        <SwiperSlide key={slide.id}>
          <div
            className="relative flex items-center justify-center min-h-[600px] md:min-h-[680px]"
            style={{
              background: slide.image
                ? `linear-gradient(rgba(10,37,64,0.7),rgba(10,37,64,0.7)) center/cover, url(${slide.image}) center/cover`
                : slide.bgColor || '#0a2540'
            }}
          >
            <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 drop-shadow-lg">
                {slide.title}
              </h1>
              {slide.subtitle && (
                <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-2xl mx-auto">
                  {slide.subtitle}
                </p>
              )}
              <div className="flex flex-wrap gap-4 justify-center">
                {slide.btn1Text && (
                  <Link to={slide.btn1Link} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors shadow-lg">
                    {slide.btn1Text}
                  </Link>
                )}
                {slide.btn2Text && (
                  <Link to={slide.btn2Link} className="border-2 border-white text-white hover:bg-white hover:text-[#0a2540] px-8 py-3 rounded-lg font-semibold text-lg transition-colors">
                    {slide.btn2Text}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
