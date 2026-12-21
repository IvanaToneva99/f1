import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogProduct, formatPrice, SHOP_CATEGORIES, stockLabel } from './catalog';
import { ProductApi, ProductDraft } from './product-api';

const KEY_STORE = 'f1-admin-key';

function emptyDraft(): ProductDraft {
  return {
    title: '',
    description: '',
    price: 0,
    category: 'cards',
    imageUrl: '',
    imageAlt: '',
    stock: 1,
    available: true,
    artTitle: '',
    circuit: '',
    code: '',
    year: '',
    track: '',
    variants: [],
  };
}

@Component({
  selector: 'app-admin-page',
  imports: [FormsModule],
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.css',
})
export class AdminPage {
  private readonly api = inject(ProductApi);

  protected readonly categories = SHOP_CATEGORIES.filter((item) => item.id !== 'all');
  protected readonly keyInput = signal('');
  protected readonly key = signal(sessionStorage.getItem(KEY_STORE) ?? '');
  protected readonly products = signal<CatalogProduct[]>([]);
  protected readonly draft = signal<ProductDraft>(emptyDraft());
  protected readonly editingId = signal<number | null>(null);
  protected readonly message = signal('');
  protected readonly error = signal('');
  protected readonly busy = signal(false);

  constructor() {
    if (this.key()) {
      this.reload();
    }
  }

  protected login(): void {
    this.error.set('');
    this.api.login(this.keyInput()).subscribe({
      next: () => {
        sessionStorage.setItem(KEY_STORE, this.keyInput());
        this.key.set(this.keyInput());
        this.reload();
      },
      error: () => this.error.set('Грешен код за достъп.'),
    });
  }

  protected logout(): void {
    sessionStorage.removeItem(KEY_STORE);
    this.key.set('');
    this.products.set([]);
  }

  protected startCreate(): void {
    this.editingId.set(null);
    this.draft.set(emptyDraft());
    this.message.set('');
  }

  protected startEdit(product: CatalogProduct): void {
    this.editingId.set(product.id);
    this.draft.set({
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      imageUrl: product.imageUrl ?? '',
      imageAlt: product.imageAlt ?? '',
      stock: product.stock,
      available: product.available,
      artTitle: product.artTitle ?? '',
      circuit: product.circuit ?? '',
      code: product.code ?? '',
      year: product.year ?? '',
      track: product.track ?? '',
      variants: product.variants.map((variant) => ({
        name: variant.name,
        paper: variant.paper ?? '#111113',
        ink: variant.ink ?? '#f5f5f6',
        accent: variant.accent ?? '#e10600',
        layout: variant.layout ?? 'stack',
        stock: variant.stock,
        available: variant.available,
      })),
    });
    this.message.set('');
  }

  protected patch(partial: Partial<ProductDraft>): void {
    this.draft.update((current) => ({ ...current, ...partial }));
  }

  protected addVariant(): void {
    this.draft.update((current) => ({
      ...current,
      variants: [
        ...current.variants,
        { name: '', paper: '#111113', ink: '#f5f5f6', accent: '#e10600', layout: 'stack', stock: 1, available: true },
      ],
    }));
  }

  protected patchVariant(index: number, partial: Partial<ProductDraft['variants'][number]>): void {
    this.draft.update((current) => ({
      ...current,
      variants: current.variants.map((variant, i) => (i === index ? { ...variant, ...partial } : variant)),
    }));
  }

  protected removeVariant(index: number): void {
    this.draft.update((current) => ({
      ...current,
      variants: current.variants.filter((_, i) => i !== index),
    }));
  }

  protected onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.busy.set(true);
    this.api.upload(this.key(), file).subscribe({
      next: (result) => {
        this.patch({ imageUrl: result.url, imageAlt: this.draft().title || file.name });
        this.busy.set(false);
      },
      error: () => {
        this.error.set('Снимката не можа да се качи.');
        this.busy.set(false);
      },
    });
  }

  protected save(): void {
    const draft = this.draft();
    if (!draft.title.trim() || !draft.description.trim()) {
      this.error.set('Попълни име и описание.');
      return;
    }
    if (!draft.imageUrl.trim() && !draft.track.trim()) {
      this.error.set('Качи снимка на продукта.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    const editing = this.editingId();
    const request = editing ? this.api.update(this.key(), editing, draft) : this.api.create(this.key(), draft);
    request.subscribe({
      next: () => {
        this.startCreate();
        this.message.set(editing ? 'Продуктът е обновен.' : 'Продуктът е добавен.');
        this.reload();
        this.busy.set(false);
      },
      error: () => {
        this.error.set('Продуктът не можа да се запази.');
        this.busy.set(false);
      },
    });
  }

  protected remove(product: CatalogProduct): void {
    if (!confirm(`Да изтрия ли „${product.title}“?`)) {
      return;
    }
    this.api.remove(this.key(), product.id).subscribe({
      next: () => {
        this.message.set('Продуктът е изтрит.');
        if (this.editingId() === product.id) {
          this.startCreate();
        }
        this.reload();
      },
      error: () => this.error.set('Продуктът не можа да се изтрие.'),
    });
  }

  protected price(value: number): string {
    return formatPrice(value);
  }

  protected availability(product: CatalogProduct): string {
    return stockLabel(product.stock, product.available);
  }

  private reload(): void {
    this.api.list().subscribe({
      next: (products) => this.products.set(products),
      error: () => this.error.set('Продуктите не можаха да се заредят.'),
    });
  }
}
