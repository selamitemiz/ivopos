import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

const Home = lazy(() => import('../pages/Home'));
const Corporate = lazy(() => import('../pages/Corporate'));
const Contact = lazy(() => import('../pages/Contact'));
const Products = lazy(() => import('../pages/Products'));
const References = lazy(() => import('../pages/References'));
const AdminReferences = lazy(() => import('../pages/admin/ReferenceManager'));
const DownloadCenter = lazy(() => import('../pages/DownloadCenter'));
const AdminDownloads = lazy(() => import('../pages/admin/DownloadManager'));
const ProductDetail = lazy(() => import('../pages/ProductDetail'));
const DynamicPage = lazy(() => import('../pages/DynamicPage'));
const AdminLogin = lazy(() => import('../pages/admin/Login'));
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const AdminHero = lazy(() => import('../pages/admin/HeroManager'));
const AdminSolutions = lazy(() => import('../pages/admin/SolutionManager'));
const AdminNavbar = lazy(() => import('../pages/admin/NavbarManager'));
const AdminImages = lazy(() => import('../pages/admin/ImageLibrary'));
const AdminSettings = lazy(() => import('../pages/admin/Settings'));
const AdminPages = lazy(() => import('../pages/admin/PageManager'));
const AdminProducts = lazy(() => import('../pages/admin/ProductManager'));
const AdminCategories = lazy(() => import('../pages/admin/CategoryManager'));
const AdminSeo = lazy(() => import('../pages/admin/SeoManager'));
const AdminChat = lazy(() => import('../pages/admin/ChatInbox'));
const AdminTheme = lazy(() => import('../pages/admin/ThemeEditor'));
const AdminHomeTheme = lazy(() => import('../pages/admin/HomeThemeSelector'));
const ResimBoyutlandirma = lazy(() => import('../pages/tools/ResimBoyutlandirma'));
const ArkaPlanTemizleme = lazy(() => import('../pages/tools/ArkaPlanTemizleme'));
const ResimKirpma = lazy(() => import('../pages/tools/ResimKirpma'));
const ResimDondurme = lazy(() => import('../pages/tools/ResimDondurme'));
const VideoDondurme = lazy(() => import('../pages/tools/VideoDondurme'));
const ResimPDF = lazy(() => import('../pages/tools/ResimPDF'));

function Spinner() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function AppRouter() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/kurumsal" element={<Corporate />} />
        <Route path="/iletisim" element={<Contact />} />
        <Route path="/cozum/*" element={<DynamicPage />} />
        <Route path="/sayfa/*" element={<DynamicPage />} />
        <Route path="/urunler" element={<Products />} />
        <Route path="/referanslar" element={<References />} />
        <Route path="/indirme-merkezi" element={<DownloadCenter />} />
        <Route path="/urun/:slug" element={<ProductDetail />} />
        <Route path="/araclar/resim-boyutlandirma" element={<ResimBoyutlandirma />} />
        <Route path="/araclar/arka-plan-temizleme" element={<ArkaPlanTemizleme />} />
        <Route path="/araclar/resim-kirpma" element={<ResimKirpma />} />
        <Route path="/araclar/resim-dondurme" element={<ResimDondurme />} />
        <Route path="/araclar/video-dondurme" element={<VideoDondurme />} />
        <Route path="/araclar/resim-pdf" element={<ResimPDF />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/hero" element={<AdminHero />} />
          <Route path="/admin/solutions" element={<AdminSolutions />} />
          <Route path="/admin/navbar" element={<AdminNavbar />} />
          <Route path="/admin/images" element={<AdminImages />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/pages" element={<AdminPages />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/seo" element={<AdminSeo />} />
          <Route path="/admin/chat" element={<AdminChat />} />
          <Route path="/admin/theme" element={<AdminTheme />} />
          <Route path="/admin/references" element={<AdminReferences />} />
          <Route path="/admin/downloads" element={<AdminDownloads />} />
          <Route path="/admin/home-theme" element={<AdminHomeTheme />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
