import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function Corporate() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="pt-24 flex-1">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold text-[#0a2540] mb-6">Hakkımızda</h1>
          <p className="text-gray-600 text-lg leading-relaxed mb-6">
            Toya Yazılım, 20 yılı aşkın tecrübesiyle işletmelerin dijital dönüşümüne liderlik etmektedir.
            ERP, CRM, E-Dönüşüm ve E-Ticaret alanlarında yenilikçi çözümler sunmaktayız.
          </p>
          <p className="text-gray-600 text-lg leading-relaxed">
            5000'i aşkın mutlu müşterimiz ve 150'den fazla uzman kadromuzla sektörde güvenilir bir çözüm ortağı olarak hizmet vermekteyiz.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
