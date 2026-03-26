export interface ProductCategory {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  image: string;
  order: number;
  children?: ProductCategory[];
}

export interface ProductFeature {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  price: number;
  discountPrice: number | null;
  images: string[];
  features: ProductFeature[];
  description: string;
  shortDescription: string;
  stock: number;
  isActive: boolean;
  tags: string[];
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SeoMeta {
  id: string;
  pageKey: string;
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonical: string;
  robots: string;
  jsonLd: unknown;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  visitorName: string;
  visitorEmail: string;
  message: string;
  reply: string;
  status: 'new' | 'read' | 'replied';
  createdAt: string;
  repliedAt: string | null;
}

export interface ThemeContent {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
  };
  typography: {
    fontFamily: string;
    fontFamilyHeading: string;
    fontSizeBase: string;
    h1: { size: string; weight: string };
    h2: { size: string; weight: string };
    h3: { size: string; weight: string };
    lineHeight: string;
  };
  spacing: {
    sectionPaddingY: string;
    cardBorderRadius: string;
    buttonBorderRadius: string;
  };
  logo: string;
  favicon: string;
}

export interface Reference {
  id: string;
  companyName: string;
  work: string;
  logo: string;
  order: number;
}

export interface Download {
  id: string;
  name: string;
  logo: string;
  downloadUrl: string;
  order: number;
}

export type BlockType = 'hero' | 'text' | 'image_text' | 'product_grid' | 'faq' | 'cta' | 'video' | 'references';

export interface PageBlock {
  id: string;
  type: BlockType;
  order: number;
  data: Record<string, unknown>;
}
