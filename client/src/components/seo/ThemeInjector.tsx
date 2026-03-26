import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../hooks/useApi';
import type { ThemeContent } from '../../types';

export default function ThemeInjector() {
  const { data } = useQuery<{ content: ThemeContent }>({
    queryKey: ['content', 'theme'],
    queryFn: () => api.get('/content/theme').then((r) => r.data),
    staleTime: 1000 * 60 * 5
  });

  useEffect(() => {
    if (!data?.content) return;
    const { colors, typography, spacing } = data.content;
    const root = document.documentElement;

    if (colors) {
      root.style.setProperty('--color-primary', colors.primary);
      root.style.setProperty('--color-secondary', colors.secondary);
      root.style.setProperty('--color-accent', colors.accent);
      root.style.setProperty('--color-background', colors.background);
      root.style.setProperty('--color-surface', colors.surface);
      root.style.setProperty('--color-text', colors.text);
      root.style.setProperty('--color-text-muted', colors.textMuted);
    }
    if (typography) {
      root.style.setProperty('--font-family', typography.fontFamily);
      root.style.setProperty('--font-family-heading', typography.fontFamilyHeading);
      root.style.setProperty('--font-size-base', typography.fontSizeBase);
      root.style.setProperty('--line-height', typography.lineHeight);
    }
    if (spacing) {
      root.style.setProperty('--section-padding-y', spacing.sectionPaddingY);
      root.style.setProperty('--card-border-radius', spacing.cardBorderRadius);
      root.style.setProperty('--btn-border-radius', spacing.buttonBorderRadius);
    }

    if (data.content.favicon) {
      let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
      if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
      link.href = data.content.favicon;
    }
  }, [data]);

  return null;
}
