import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiPhone, FiMenu, FiX, FiChevronDown, FiGlobe, FiTool } from 'react-icons/fi';
import { useContent } from '../../hooks/useContent';
import { useTranslation } from 'react-i18next';
import { TOOLS } from '../tools/ToolLayout';

interface MenuItem {
  label: string;
  link: string;
  children: { label: string; link: string }[];
}

interface NavbarContent {
  logoText: string;
  logo: string;
  phone: string;
  menuItems: MenuItem[];
}

const LANGS = [
  { code: 'tr', label: 'TR', flag: '🇹🇷' },
  { code: 'en', label: 'EN', flag: '🇬🇧' },
  { code: 'ar', label: 'AR', flag: '🇸🇦' },
];

export default function Navbar() {
  const { data } = useContent('navbar');
  const { t, i18n } = useTranslation();
  const content: NavbarContent = data || {
    logoText: 'Toya Yazılım',
    logo: '',
    phone: '0850 711 0 220',
    menuItems: []
  };

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toolsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMouseEnter = (label: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveMenu(label);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setActiveMenu(null), 150);
  };

  const changeLang = (code: string) => {
    i18n.changeLanguage(code);
    localStorage.setItem('toya_lang', code);
    setLangOpen(false);
    setMobileOpen(false);
  };

  const currentLang = LANGS.find(l => l.code === i18n.language) || LANGS[0];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm'}`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            {content.logo ? (
              <img src={content.logo} alt={content.logoText} className="h-10 w-auto" />
            ) : (
              <span className="text-xl font-bold text-[#0a2540]">{content.logoText}</span>
            )}
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {content.menuItems.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => item.children?.length ? handleMouseEnter(item.label) : undefined}
                onMouseLeave={handleMouseLeave}
              >
                <Link
                  to={item.link}
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-[#0a2540] rounded-md transition-colors"                >
                  {item.label}
                  {item.children?.length > 0 && <FiChevronDown size={14} />}
                </Link>

                {item.children?.length > 0 && activeMenu === item.label && (
                  <div className="absolute top-full left-0 bg-white shadow-xl rounded-lg border border-gray-100 py-2 min-w-[200px] z-50">
                    {item.children.map((child) => (
                      <Link
                        key={child.label}
                        to={child.link}
                        className="block px-4 py-2 text-sm text-gray-600 hover:bg-blue-50 hover:text-[#0a2540] transition-colors"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Araçlar Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => { if (toolsTimeoutRef.current) clearTimeout(toolsTimeoutRef.current); setToolsOpen(true); }}
              onMouseLeave={() => { toolsTimeoutRef.current = setTimeout(() => setToolsOpen(false), 150); }}
            >
              <button className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${location.pathname.startsWith('/araclar') ? 'text-orange-500' : 'text-gray-700 hover:text-[#0a2540]'}`}>
                <FiTool size={14} />
                Araçlar
                <FiChevronDown size={14} />
              </button>
              {toolsOpen && (
                <div className="absolute top-full left-0 bg-white shadow-xl rounded-xl border border-gray-100 py-2 min-w-[220px] z-50">
                  {TOOLS.map(tool => (
                    <Link
                      key={tool.to}
                      to={tool.to}
                      onClick={() => setToolsOpen(false)}
                      className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${location.pathname === tool.to ? 'bg-orange-50 text-orange-600 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-[#0a2540]'}`}
                    >
                      <span className="text-base">{tool.icon}</span>
                      {tool.label}
                      {'badge' in tool && tool.badge && <span className="ml-auto bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{tool.badge}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {/* Dil Seçici */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <FiGlobe size={14} />
                <span>{currentLang.flag} {currentLang.label}</span>
                <FiChevronDown size={12} />
              </button>
              {langOpen && (
                <div className="absolute top-full right-0 mt-1 bg-white shadow-xl rounded-lg border border-gray-100 py-1.5 min-w-[120px] z-50">
                  {LANGS.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => changeLang(lang.code)}
                      className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors ${i18n.language === lang.code ? 'bg-orange-50 text-orange-600 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a href={`tel:${content.phone}`} className="flex items-center gap-2 text-sm font-medium text-[#0a2540]">
              <FiPhone size={16} />
              {content.phone}
            </a>
          </div>

          <button
            className="lg:hidden p-2 text-gray-700"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 max-h-[80vh] overflow-y-auto">
          <div className="px-4 py-3 space-y-1">
            {content.menuItems.map((item) => (
              <div key={item.label}>
                <Link
                  to={item.link}
                  className="block px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-md"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
                {item.children?.map((child) => (
                  <Link
                    key={child.label}
                    to={child.link}
                    className="block px-6 py-2 text-sm text-gray-500 hover:bg-gray-50 rounded-md"
                    onClick={() => setMobileOpen(false)}
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            ))}
            <div className="pt-2 border-t border-gray-100">
              <p className="px-3 py-1 text-xs text-gray-400 font-medium uppercase tracking-wide flex items-center gap-1"><FiTool size={11} /> Araçlar</p>
              {TOOLS.map(tool => (
                <Link key={tool.to} to={tool.to} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  <span>{tool.icon}</span>{tool.label}
                  {'badge' in tool && tool.badge && <span className="ml-auto bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{tool.badge}</span>}
                </Link>
              ))}
            </div>
            <div className="pt-3 border-t border-gray-100">
              <a href={`tel:${content.phone}`} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#0a2540]">
                <FiPhone size={16} />
                {content.phone}
              </a>
            </div>
            {/* Mobil dil seçici */}
            <div className="pt-2 border-t border-gray-100">
              <p className="px-3 py-1 text-xs text-gray-400 font-medium uppercase tracking-wide">Dil / Language</p>
              <div className="flex gap-2 px-3 pt-1">
                {LANGS.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => changeLang(lang.code)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${i18n.language === lang.code ? 'border-orange-400 bg-orange-50 text-orange-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  >
                    {lang.flag} {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
