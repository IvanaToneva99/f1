import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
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
  imports: [PosterCard, PhotoCard, PosterFace],
  templateUrl: './shop-page.html',
  styleUrl: './shop-page.css',
})
export class ShopPage {
  private readonly api = inject(ProductApi);

  protected readonly categories = SHOP_CATEGORIES;
  protected readonly aisles = SHOP_CATEGORIES.filter((category) => category.id !== 'all');
  protected readonly category = signal<ShopCategoryId>('all');
  protected readonly products = signal<CatalogProduct[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly order = signal<ShopOrder | null>(null);
  protected readonly copied = signal(false);
  private readonly sheet = viewChild<ElementRef<HTMLDialogElement>>('sheet');

  protected readonly activeCategory = computed(
    () => this.categories.find((item) => item.id === this.category()) ?? this.categories[0],
  );

  protected readonly visible = computed(() =>
    this.products().filter((product) => this.category() === 'all' || product.category === this.category()),
  );

  protected readonly posters = computed(() => this.visible().filter(usesPosterArt).map(toPoster));

  protected readonly photos = computed(() =>
    this.visible()
      .filter((product) => !usesPosterArt(product))
      .map(toPhoto),
  );

  protected readonly count = computed(() => this.visible().length);

  constructor() {
    this.reload();
  }

  protected choose(id: ShopCategoryId): void {
    this.category.set(id);
  }

  protected openPoster(poster: Poster, variant: PosterVariant): void {
    this.copied.set(false);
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
    this.copied.set(false);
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
    this.copied.set(false);
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeOrder();
    }
  }

  protected message(current: ShopOrder): string {
    const detail = current.detail ? `, ${current.detail}` : '';
    return `Здравейте, искам да поръчам ${current.title}${detail}, ${formatPrice(current.price)}.`;
  }

  protected async copyMessage(current: ShopOrder): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.message(current));
      this.copied.set(true);
    } catch {
      this.copied.set(false);
    }
  }

  protected price(value: number): string {
    return formatPrice(value);
  }

  protected pieceLabel(total: number): string {
    return total === 1 ? '1 продукт' : `${total} продукта`;
  }

  private reload(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.list().subscribe({
      next: (products) => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Магазинът не може да зареди продуктите. Пусни сървъра и опитай отново.');
        this.loading.set(false);
      },
    });
  }
}
