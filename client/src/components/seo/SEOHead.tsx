import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../hooks/useApi';

interface SeoMeta {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonical?: string;
  robots?: string;
}

interface Props {
  pageKey?: string;
  title?: string;
  description?: string;
  override?: Partial<SeoMeta>;
}

export default function SEOHead({ pageKey, title, description, override = {} }: Props) {
  const { data } = useQuery<SeoMeta>({
    queryKey: ['seo', pageKey],
    queryFn: () => api.get(`/seo/meta/${encodeURIComponent(pageKey!)}`).then((r) => r.data),
    staleTime: 1000 * 60 * 10,
    enabled: !!pageKey,
  });

  useEffect(() => {
    const meta: Partial<SeoMeta> = { ...data, ...override };
    if (title) meta.title = title;
    if (description) meta.description = description;

    if (meta.title) document.title = meta.title;

    const setMeta = (name: string, content: string, property = false) => {
      const attr = property ? 'property' : 'name';
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    if (meta.description) setMeta('description', meta.description);
    if (meta.keywords) setMeta('keywords', meta.keywords);
    if (meta.robots) setMeta('robots', meta.robots);
    if (meta.ogTitle) setMeta('og:title', meta.ogTitle, true);
    if (meta.ogDescription) setMeta('og:description', meta.ogDescription, true);
    if (meta.ogImage) setMeta('og:image', meta.ogImage, true);
    setMeta('og:type', 'website', true);

    if (meta.canonical) {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
      link.href = meta.canonical;
    }
  }, [data, override, title, description]);

  return null;
}
