import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../hooks/useApi';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SEOHead from '../components/seo/SEOHead';
import type { Product } from '../types';
import { FiChevronRight, FiShoppingCart, FiPackage, FiCheck } from 'react-icons/fi';
import { useState } from 'react';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [activeImg, setActiveImg] = useState(0);

  const { data: product, isLoading, isError } = useQuery<Product>({
    queryKey: ['product', slug],
    queryFn: () => api.get(`/products/slug/${slug}`).then((r) => r.data),
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-16 flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-16 flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">📦</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Ürün Bulunamadı</h1>
            <Link to="/urunler" className="text-orange-500 hover:underline">Tüm ürünlere dön</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead
        title={product.seoTitle || product.name}
        description={product.seoDescription || product.shortDescription}
      />
      <Navbar />
      <main className="pt-16 flex-1">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <nav className="flex items-center gap-1 text-sm text-gray-400 mb-8">
            <Link to="/" className="hover:text-orange-500 transition-colors">Ana Sayfa</Link>
            <FiChevronRight size={14} />
            <Link to="/urunler" className="hover:text-orange-500 transition-colors">Ürünler</Link>
            <FiChevronRight size={14} />
            <span className="text-gray-700">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden mb-3">
                {product.images?.[activeImg] ? (
                  <img
                    src={product.images[activeImg]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-8xl">📦</div>
                )}
              </div>
              {product.images && product.images.length > 1 && (
                <div className="flex gap-2 flex-wrap">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${activeImg === i ? 'border-orange-500' : 'border-transparent'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-start gap-3 mb-2">
                {product.tags?.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full font-medium">{tag}</span>
                ))}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>
              {product.shortDescription && (
                <p className="text-gray-500 text-base leading-relaxed mb-6">{product.shortDescription}</p>
              )}

              <div className="flex items-end gap-3 mb-6">
                {product.discountPrice ? (
                  <>
                    <span className="text-4xl font-bold" style={{ color: 'var(--color-primary)' }}>
                      {product.discountPrice.toLocaleString('tr-TR')} ₺
                    </span>
                    <span className="text-xl text-gray-400 line-through mb-1">
                      {product.price.toLocaleString('tr-TR')} ₺
                    </span>
                    <span className="px-2.5 py-1 bg-red-100 text-red-600 text-sm font-bold rounded-full mb-1">
                      %{Math.round((1 - product.discountPrice / product.price) * 100)} İndirim
                    </span>
                  </>
                ) : (
                  <span className="text-4xl font-bold" style={{ color: 'var(--color-primary)' }}>
                    {product.price.toLocaleString('tr-TR')} ₺
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 mb-6">
                <FiPackage size={16} className={product.stock > 0 ? 'text-green-500' : 'text-red-400'} />
                <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {product.stock > 0 ? `Stokta ${product.stock} adet` : 'Stok dışı'}
                </span>
              </div>

              <button
                disabled={product.stock === 0}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-xl text-white font-semibold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
                style={{ background: product.stock > 0 ? 'var(--color-primary)' : '#9ca3af' }}
              >
                <FiShoppingCart size={22} />
                {product.stock > 0 ? 'Teklif İste' : 'Stok Dışı'}
              </button>

              {product.features && product.features.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-bold text-gray-800 mb-4">Özellikler</h3>
                  <div className="space-y-2">
                    {product.features.map((f, i) => (
                      <div key={i} className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
                        <FiCheck size={15} className="text-green-500 flex-shrink-0" />
                        <span className="text-sm text-gray-500 flex-1">{f.label}</span>
                        <span className="text-sm font-semibold text-gray-800">{f.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {product.description && (
            <div className="mt-16 bg-white rounded-2xl shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Ürün Açıklaması</h2>
              <div
                className="prose prose-gray max-w-none"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
