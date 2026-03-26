import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSlider from '../components/home/HeroSlider';
import SolutionCards from '../components/home/SolutionCards';
import StatsSection from '../components/home/StatsSection';
import CtaBanner from '../components/home/CtaBanner';
import SEOHead from '../components/seo/SEOHead';

export default function HomeThemeA() {
  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead pageKey="/" />
      <Navbar />
      <main className="pt-16 flex-1">
        <HeroSlider />
        <SolutionCards />
        <StatsSection />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
