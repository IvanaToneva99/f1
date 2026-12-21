import { Component, computed, input, output, signal } from '@angular/core';
import { formatPrice, isSellable, PhotoProduct, PosterVariant, stockLabel } from './catalog';

export interface PhotoOrder {
  product: PhotoProduct;
  variant?: PosterVariant;
}

@Component({
  selector: 'app-photo-card',
  templateUrl: './photo-card.html',
  styleUrl: './photo-card.css',
})
export class PhotoCard {
  readonly product = input.required<PhotoProduct>();
  readonly order = output<PhotoOrder>();

  protected readonly selected = signal(0);
  protected readonly variant = computed(() => this.product().variants[this.selected()] ?? null);
  protected readonly price = computed(() => formatPrice(this.product().price));
  protected readonly sellable = computed(() => {
    const product = this.product();
    const variant = this.variant();
    if (!product.available) {
      return false;
    }
    if (variant) {
      return isSellable(variant.stock, variant.available);
    }
    return isSellable(product.stock, product.available);
  });
  protected readonly availability = computed(() => {
    const product = this.product();
    const variant = this.variant();
    if (!product.available) {
      return 'Изчерпано';
    }
    if (variant) {
      return stockLabel(variant.stock, variant.available);
    }
    return stockLabel(product.stock, product.available);
  });

  protected choose(index: number): void {
    this.selected.set(index);
  }

  protected orderThis(): void {
    if (!this.sellable()) {
      return;
    }
    this.order.emit({ product: this.product(), variant: this.variant() ?? undefined });
  }
}
