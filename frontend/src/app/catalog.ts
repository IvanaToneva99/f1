export interface PosterVariant {
  id: string;
  name: string;
  paper: string;
  ink: string;
  accent: string;
  layout: 'stack' | 'split' | 'ribbon' | 'frame';
  stock: number;
  available: boolean;
}

export interface Poster {
  id: string;
  title: string;
  artTitle: string;
  circuit: string;
  code: string;
  year: string;
  track: string;
  description: string;
  price: number;
  stock: number;
  available: boolean;
  variants: PosterVariant[];
}

export interface PosterOrder {
  poster: Poster;
  variant: PosterVariant;
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('bg-BG', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}

export type ShopCategoryId = 'all' | 'posters' | 'cards' | 'toys' | 'models' | 'apparel';

export interface ShopCategory {
  id: ShopCategoryId;
  label: string;
  blurb: string;
  image?: string;
}

export const SHOP_CATEGORIES: ShopCategory[] = [
  { id: 'all', label: 'Всички', blurb: 'Постери, карти, играчки, модели и облекло.' },
  { id: 'posters', label: 'Постери', blurb: 'Рамкирани пистови принтове. Смени изданието като цвят.' },
  { id: 'cards', label: 'Карти', blurb: 'Колекционерски карти и запечатан пакет.', image: 'products/card-grid.jpg' },
  { id: 'toys', label: 'Играчки', blurb: 'Метални колички и каска.', image: 'products/toy-rosso.jpg' },
  { id: 'models', label: 'Модели', blurb: 'Макети за рафта.', image: 'products/model-green.jpg' },
  { id: 'apparel', label: 'Облекло', blurb: 'Шапки и тениски за състезателния ден.', image: 'products/cap-black.jpg' },
];

export interface PhotoProduct {
  id: string;
  category: Exclude<ShopCategoryId, 'all'>;
  title: string;
  description: string;
  price: number;
  image: string;
  alt: string;
  stock: number;
  available: boolean;
  variants: PosterVariant[];
}

export interface CatalogVariant {
  id: number;
  name: string;
  paper: string | null;
  ink: string | null;
  accent: string | null;
  layout: string | null;
  stock: number;
  available: boolean;
}

export interface CatalogProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  category: Exclude<ShopCategoryId, 'all'>;
  imageUrl: string | null;
  imageAlt: string | null;
  stock: number;
  available: boolean;
  artTitle: string | null;
  circuit: string | null;
  code: string | null;
  year: string | null;
  track: string | null;
  variants: CatalogVariant[];
}

export function isSellable(stock: number, available: boolean): boolean {
  return available && stock > 0;
}

export function stockLabel(stock: number, available: boolean): string {
  if (!isSellable(stock, available)) {
    return 'Изчерпано';
  }
  if (stock <= 3) {
    return stock === 1 ? 'Остава 1 бр.' : `Остават ${stock} бр.`;
  }
  return 'Налично';
}

export function toPoster(product: CatalogProduct): Poster {
  return {
    id: String(product.id),
    title: product.title,
    artTitle: product.artTitle ?? product.title,
    circuit: product.circuit ?? '',
    code: product.code ?? '',
    year: product.year ?? '',
    track: product.track ?? '',
    description: product.description,
    price: product.price,
    stock: product.stock,
    available: product.available,
    variants: product.variants.map((variant) => ({
      id: String(variant.id),
      name: variant.name,
      paper: variant.paper ?? '#111113',
      ink: variant.ink ?? '#f5f5f6',
      accent: variant.accent ?? '#e10600',
      layout: (variant.layout as PosterVariant['layout']) || 'stack',
      stock: variant.stock,
      available: variant.available,
    })),
  };
}

export function toPhoto(product: CatalogProduct): PhotoProduct {
  return {
    id: String(product.id),
    category: product.category,
    title: product.title,
    description: product.description,
    price: product.price,
    image: product.imageUrl ?? 'products/hero-night.jpg',
    alt: product.imageAlt ?? product.title,
    stock: product.stock,
    available: product.available,
    variants: product.variants.map((variant) => ({
      id: String(variant.id),
      name: variant.name,
      paper: variant.paper ?? '#111113',
      ink: variant.ink ?? '#f5f5f6',
      accent: variant.accent ?? '#e10600',
      layout: (variant.layout as PosterVariant['layout']) || 'stack',
      stock: variant.stock,
      available: variant.available,
    })),
  };
}

export function usesPosterArt(product: CatalogProduct): boolean {
  return product.category === 'posters' && !!product.track && product.variants.length > 0;
}
