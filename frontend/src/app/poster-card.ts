import { Component, computed, input, output, signal } from '@angular/core';
import { formatPrice, isSellable, Poster, PosterOrder, stockLabel } from './catalog';
import { PosterFace } from './poster-face';

@Component({
  selector: 'app-poster-card',
  imports: [PosterFace],
  templateUrl: './poster-card.html',
  styleUrl: './poster-card.css',
})
export class PosterCard {
  readonly poster = input.required<Poster>();
  readonly order = output<PosterOrder>();

  protected readonly selected = signal(0);
  protected readonly variant = computed(() => this.poster().variants[this.selected()]);
  protected readonly price = computed(() => formatPrice(this.poster().price));
  protected readonly sellable = computed(
    () => this.poster().available && isSellable(this.variant().stock, this.variant().available),
  );
  protected readonly availability = computed(() =>
    this.poster().available ? stockLabel(this.variant().stock, this.variant().available) : 'Изчерпано',
  );

  protected choose(index: number): void {
    this.selected.set(index);
  }

  protected orderThis(): void {
    if (!this.sellable()) {
      return;
    }
    this.order.emit({ poster: this.poster(), variant: this.variant() });
  }
}
