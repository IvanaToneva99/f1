import { Component, computed, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import {
  CatalogProduct,
  formatPrice,
  PhotoProduct,
  Poster,
  PosterVariant,
  SHOP_CATEGORIES,
  ShopCategoryId,
  toPhoto,
  toPoster,
  usesPosterArt,
} from './catalog';
import { Contacts } from './contacts';
import { PhotoCard } from './photo-card';
import { PosterCard } from './poster-card';
import { PosterFace } from './poster-face';
import { ProductApi } from './product-api';

export interface ShopOrder {
  title: string;
  detail: string;
  price: number;
  image?: string;
  imageAlt?: string;
  poster?: Poster;
  variant?: PosterVariant;
}

@Component({
  selector: 'app-shop-page',
  imports: [PosterCard, PhotoCard, PosterFace, Contacts],
  templateUrl: './shop-page.html',
  styleUrl: './shop-page.css',
})
export class ShopPage {
  private readonly api = inject(ProductApi);

  protected readonly categories = SHOP_CATEGORIES;
  protected readonly category = signal<ShopCategoryId>('all');
  protected readonly products = signal<CatalogProduct[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly order = signal<ShopOrder | null>(null);
  protected readonly page = signal(1);
  protected readonly viewportWidth = signal(typeof window === 'undefined' ? 1200 : window.innerWidth);
  private readonly sheet = viewChild<ElementRef<HTMLDialogElement>>('sheet');
  private readonly catalog = viewChild<ElementRef<HTMLElement>>('catalog');

  protected readonly activeCategory = computed(
    () => this.categories.find((item) => item.id === this.category()) ?? this.categories[0],
  );

  protected readonly visible = computed(() =>
    this.products().filter((product) => this.category() === 'all' || product.category === this.category()),
  );

  protected readonly count = computed(() => this.visible().length);

  protected readonly pageSize = computed(() => {
    const width = this.viewportWidth();
    if (width <= 640) {
      return 4;
    }
    if (width <= 980) {
      return 6;
    }
    return 9;
  });

  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.count() / this.pageSize())));

  protected readonly currentPage = computed(() => Math.min(this.page(), this.pageCount()));

  protected readonly paged = computed(() => {
    const size = this.pageSize();
    const start = (this.currentPage() - 1) * size;
    return this.visible().slice(start, start + size);
  });

  protected readonly posters = computed(() => this.paged().filter(usesPosterArt).map(toPoster));

  protected readonly photos = computed(() =>
    this.paged()
      .filter((product) => !usesPosterArt(product))
      .map(toPhoto),
  );

  protected readonly pageItems = computed<(number | 'gap')[]>(() => {
    const total = this.pageCount();
    const current = this.currentPage();
    if (total <= 5) {
      return Array.from({ length: total }, (_, index) => index + 1);
    }

    const items: (number | 'gap')[] = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    if (start > 2) {
      items.push('gap');
    }
    for (let page = start; page <= end; page += 1) {
      items.push(page);
    }
    if (end < total - 1) {
      items.push('gap');
    }
    items.push(total);
    return items;
  });

  constructor() {
    this.reload();
  }

  @HostListener('window:resize')
  protected onResize(): void {
    this.viewportWidth.set(window.innerWidth);
    this.clampPage();
  }

  protected choose(id: ShopCategoryId): void {
    this.category.set(id);
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    const next = Math.min(Math.max(1, page), this.pageCount());
    if (next === this.currentPage()) {
      return;
    }
    this.page.set(next);
    this.catalog()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected openPoster(poster: Poster, variant: PosterVariant): void {
    this.order.set({
      title: poster.title,
      detail: `${variant.name} издание`,
      price: poster.price,
      poster,
      variant,
    });
    this.sheet()?.nativeElement.showModal();
  }

  protected openPhoto(product: PhotoProduct, variant?: PosterVariant): void {
    this.order.set({
      title: product.title,
      detail: variant ? `${variant.name} издание` : '',
      price: product.price,
      image: product.image,
      imageAlt: product.alt,
    });
    this.sheet()?.nativeElement.showModal();
  }

  protected closeOrder(): void {
    this.sheet()?.nativeElement.close();
  }

  protected onDialogClose(): void {
    this.order.set(null);
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeOrder();
    }
  }

  protected price(value: number): string {
    return formatPrice(value);
  }

  protected pieceLabel(total: number): string {
    return total === 1 ? '1 продукт' : `${total} продукта`;
  }

  protected rangeLabel(): string {
    const total = this.count();
    if (!total) {
      return '0 продукта';
    }
    if (total <= this.pageSize()) {
      return this.pieceLabel(total);
    }
    const start = (this.currentPage() - 1) * this.pageSize() + 1;
    const end = Math.min(total, this.currentPage() * this.pageSize());
    return `${start}–${end} от ${this.pieceLabel(total)}`;
  }

  private reload(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.list().subscribe({
      next: (products) => {
        this.products.set(products);
        this.loading.set(false);
        this.clampPage();
      },
      error: () => {
        this.error.set('Магазинът не може да зареди продуктите. Пусни сървъра и опитай отново.');
        this.loading.set(false);
      },
    });
  }

  private clampPage(): void {
    const max = this.pageCount();
    if (this.page() > max) {
      this.page.set(max);
    }
  }
}
