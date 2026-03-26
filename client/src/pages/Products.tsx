import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../hooks/useApi';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SEOHead from '../components/seo/SEOHead';
import type { Product, ProductCategory } from '../types';
import { FiSearch, FiGrid, FiList, FiChevronRight } from 'react-icons/fi';

interface ProductsResponse { products: Product[]; total: number; }

function CategorySidebar({ categories, selectedId, onSelect }: { categories: ProductCategory[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <aside className="w-60 flex-shrink-0">
      <div className="bg-white rounded-2xl shadow-sm p-4 sticky top-24">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Kategoriler</p>
        <button onClick={() => onSelect('')} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors mb-1 ${!selectedId ? 'bg-orange-50 text-orange-600 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
          Tümü
        </button>
        {categories.map((cat) => (
          <button key={cat.id} onClick={() => onSelect(cat.id)} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors mb-1 ${selectedId === cat.id ? 'bg-orange-50 text-orange-600 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
            {cat.name}
          </button>
        ))}
      </div>
    </aside>
  );
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [q, setQ] = useState('');
  const categoryId = searchParams.get('cat') || '';
  const sort = searchParams.get('sort') || 'newest';

  const { data } = useQuery<ProductsResponse>({
    queryKey: ['products', categoryId, sort, q],
    queryFn: () => api.get(`/products?${new URLSearchParams({ categoryId, sort, q }).toString()}`).then((r) => r.data)
  });

  const { data: categories = [] } = useQuery<ProductCategory[]>({
    queryKey: ['categories-flat'],
    queryFn: () => api.get('/categories/flat').then((r) => r.data)
  });

  const products = data?.products || [];

  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead pageKey="/urunler" />
      <Navbar />
      <main className="pt-16 flex-1">
        <div className="bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)] py-10">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold text-white mb-1">Ürünlerimiz</h1>
            <p className="text-white/70 text-sm">Tüm ürün ve çözümlerimizi keşfedin</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-10 flex gap-8">
          <CategorySidebar categories={categories} selectedId={categoryId} onSelect={(id) => setSearchParams(id ? { cat: id } : {})} />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-6">
              <div className="relative flex-1 max-w-sm">
                <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Ürün ara..." value={q} onChange={(e) => setQ(e.target.value)} className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400" />
              </div>
              <select value={sort} onChange={(e) => setSearchParams({ cat: categoryId, sort: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none text-gray-600">
                <option value="newest">En Yeni</option>
                <option value="price_asc">Fiyat: Artan</option>
                <option value="price_desc">Fiyat: Azalan</option>
              </select>
              <div className="flex gap-1 ml-auto">
                <button onClick={() => setView('grid')} className={`p-2 rounded-lg ${view === 'grid' ? 'bg-orange-100 text-orange-500' : 'text-gray-400 hover:bg-gray-100'}`}><FiGrid size={18} /></button>
                <button onClick={() => setView('list')} className={`p-2 rounded-lg ${view === 'list' ? 'bg-orange-100 text-orange-500' : 'text-gray-400 hover:bg-gray-100'}`}><FiList size={18} /></button>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <div className="text-5xl mb-4">📦</div>
                <p className="font-medium">Ürün bulunamadı</p>
              </div>
            ) : (
              <div className={view === 'grid' ? 'grid grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-4'}>
                {products.map((p) => (
                  view === 'grid' ? (
                    <Link key={p.id} to={`/urun/${p.slug}`} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 group">
                      <div className="aspect-square overflow-hidden bg-gray-100">
                        {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center text-5xl">📦</div>}
                      </div>
                      <div className="p-4">
                        <p className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">{p.name}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {p.discountPrice ? (
                            <>
                              <span className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>{p.discountPrice.toLocaleString('tr-TR')} ₺</span>
                              <span className="text-sm text-gray-400 line-through">{p.price.toLocaleString('tr-TR')} ₺</span>
                            </>
                          ) : (
                            <span className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>{p.price.toLocaleString('tr-TR')} ₺</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ) : (
                    <Link key={p.id} to={`/urun/${p.slug}`} className="flex gap-4 bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all group">
                      <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 mb-1">{p.name}</p>
                        <p className="text-sm text-gray-400 line-clamp-2">{p.shortDescription}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {p.discountPrice ? (
                            <><span className="font-bold" style={{ color: 'var(--color-primary)' }}>{p.discountPrice.toLocaleString('tr-TR')} ₺</span><span className="text-sm text-gray-400 line-through">{p.price.toLocaleString('tr-TR')} ₺</span></>
                          ) : (
                            <span className="font-bold" style={{ color: 'var(--color-primary)' }}>{p.price.toLocaleString('tr-TR')} ₺</span>
                          )}
                        </div>
                      </div>
                      <FiChevronRight size={18} className="text-gray-300 group-hover:text-orange-500 transition-colors self-center" />
                    </Link>
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
