import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import api from '../hooks/useApi';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { FiChevronRight, FiFolder, FiArrowRight } from 'react-icons/fi';

interface PageNode {
  id: string;
  parentId: string | null;
  slug: string;
  title: string;
  body: string;
  image: string;
  order: number;
  children?: PageNode[];
}

interface PageResponse {
  page: PageNode;
  children: PageNode[];
  siblings: PageNode[];
  breadcrumb: { id: string; title: string; slug: string }[];
  parent: PageNode | null;
}

function buildFullPath(breadcrumb: { slug: string }[]) {
  return breadcrumb.map((b) => b.slug).join('/');
}

export default function SolutionPage() {
  const params = useParams();
  const pathStr = params['*'] || '';
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery<PageResponse>({
    queryKey: ['page', pathStr],
    queryFn: () => api.get(`/pages/by-path?path=${pathStr}`).then((r) => r.data),
    retry: false
  });

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-24 flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-24 flex-1">
          <div className="max-w-3xl mx-auto px-4 py-20 text-center">
            <div className="text-8xl mb-6">🔍</div>
            <h1 className="text-4xl font-bold text-[#0a2540] mb-4">Sayfa Bulunamadı</h1>
            <p className="text-gray-400 mb-8">Aradığınız sayfa mevcut değil veya kaldırılmış olabilir.</p>
            <button
              onClick={() => navigate('/')}
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Ana Sayfaya Dön
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const { page, children, siblings, breadcrumb } = data;
  const cleanBody = DOMPurify.sanitize(page.body || '');

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="pt-16 flex-1">
        <div className="bg-gradient-to-r from-[#0a2540] to-[#0d3b6e] py-12">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex items-center gap-2 text-sm text-gray-300 mb-4 flex-wrap">
              <Link to="/" className="hover:text-white transition-colors">Anasayfa</Link>
              {breadcrumb.map((crumb, i) => {
                const crumbPath = breadcrumb.slice(0, i + 1).map((b) => b.slug).join('/');
                const isLast = i === breadcrumb.length - 1;
                return (
                  <span key={crumb.id} className="flex items-center gap-2">
                    <FiChevronRight size={14} />
                    {isLast ? (
                      <span className="text-white font-medium">{crumb.title}</span>
                    ) : (
                      <Link to={`/cozum/${crumbPath}`} className="hover:text-white transition-colors">
                        {crumb.title}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
            <h1 className="text-3xl md:text-4xl font-bold text-white">{page.title}</h1>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="flex gap-8">
            {(siblings.length > 0 || children.length > 0) && (
              <aside className="hidden lg:block w-64 flex-shrink-0">
                <div className="bg-white rounded-2xl shadow-sm p-4 sticky top-24">
                  {data.parent && (
                    <div className="mb-4 pb-4 border-b border-gray-100">
                      <Link
                        to={`/cozum/${buildFullPath(breadcrumb.slice(0, -1))}`}
                        className="text-xs text-gray-400 hover:text-orange-500 transition-colors flex items-center gap-1"
                      >
                        ← {data.parent.title}
                      </Link>
                    </div>
                  )}

                  {siblings.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Bu seviyedekiler</p>
                      <ul className="space-y-1">
                        {siblings.map((s) => {
                          const sibPath = [...breadcrumb.slice(0, -1).map((b) => b.slug), s.slug].join('/');
                          return (
                            <li key={s.id}>
                              <Link
                                to={`/cozum/${sibPath}`}
                                className="block px-3 py-2 text-sm text-gray-600 hover:bg-orange-50 hover:text-orange-500 rounded-lg transition-colors"
                              >
                                {s.title}
                              </Link>
                            </li>
                          );
                        })}
                        <li>
                          <Link
                            to={`/cozum/${pathStr}`}
                            className="block px-3 py-2 text-sm font-semibold text-orange-500 bg-orange-50 rounded-lg"
                          >
                            {page.title}
                          </Link>
                        </li>
                      </ul>
                    </div>
                  )}

                  {children.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Alt Sayfalar</p>
                      <ul className="space-y-1">
                        {children.map((child) => (
                          <li key={child.id}>
                            <Link
                              to={`/cozum/${pathStr}/${child.slug}`}
                              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-orange-50 hover:text-orange-500 rounded-lg transition-colors"
                            >
                              <FiFolder size={13} className="flex-shrink-0" />
                              {child.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </aside>
            )}

            <div className="flex-1 min-w-0">
              {page.image && (
                <img
                  src={page.image}
                  alt={page.title}
                  className="w-full h-64 object-cover rounded-2xl mb-8"
                />
              )}

              {cleanBody && (
                <div
                  className="prose prose-lg max-w-none text-gray-700 leading-relaxed mb-12
                    [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#0a2540] [&_h2]:mt-8 [&_h2]:mb-4
                    [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#0a2540] [&_h3]:mt-6 [&_h3]:mb-3
                    [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_li]:mb-1
                    [&_a]:text-orange-500 [&_a]:underline"
                  dangerouslySetInnerHTML={{ __html: cleanBody }}
                />
              )}

              {children.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-[#0a2540] mb-6">Alt Sayfalar</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {children.map((child) => (
                      <Link
                        key={child.id}
                        to={`/cozum/${pathStr}/${child.slug}`}
                        className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md border border-gray-100 hover:border-orange-200 transition-all group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center text-orange-500">
                              <FiFolder size={18} />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-800 group-hover:text-orange-500 transition-colors">
                                {child.title}
                              </h3>
                              <p className="text-xs text-gray-400 mt-0.5">/{child.slug}</p>
                            </div>
                          </div>
                          <FiArrowRight size={16} className="text-gray-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
