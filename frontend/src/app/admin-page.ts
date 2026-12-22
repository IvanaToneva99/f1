import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogProduct, formatPrice, SHOP_CATEGORIES, stockLabel } from './catalog';
import { ProductApi, ProductDraft } from './product-api';

const KEY_STORE = 'f1-admin-key';
const ACCEPTED_KEYS = new Set(['f1-admin', '1234']);

function normalizeKey(value: string): string {
  return value
    .trim()
    .replace(/^[`'"]+|[`'"]+$/g, '')
    .replace(/[‐‑‒–—―]/g, '-')
    .replace(/\s+/g, '');
}

function hasCyrillic(value: string): boolean {
  return /[\u0400-\u04FF]/.test(value);
}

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
export class AdminPage implements OnDestroy {
  private readonly api = inject(ProductApi);

  protected readonly categories = SHOP_CATEGORIES.filter((item) => item.id !== 'all');
  protected readonly keyInput = signal('');
  protected readonly key = signal('');
  protected readonly products = signal<CatalogProduct[]>([]);
  protected readonly selectedIds = signal<number[]>([]);
  protected readonly draft = signal<ProductDraft>(emptyDraft());
  protected readonly editingId = signal<number | null>(null);
  protected readonly message = signal('');
  protected readonly error = signal('');
  protected readonly busy = signal(false);

  constructor() {
    sessionStorage.removeItem(KEY_STORE);
  }

  ngOnDestroy(): void {
    this.logout();
  }

  protected login(): void {
    const typed = this.keyInput();
    const key = normalizeKey(typed);
    this.keyInput.set(key);
    this.error.set('');
    if (!key) {
      this.error.set('Въведи кода за достъп.');
      return;
    }
    if (hasCyrillic(typed) || hasCyrillic(key)) {
      this.error.set('Клавиатурата е на кирилица. Превключи на ENG и напиши 1234 или f1-admin.');
      return;
    }
    if (!ACCEPTED_KEYS.has(key)) {
      this.error.set('Грешен код. Напиши 1234 или f1-admin.');
      return;
    }
    this.api.login(key).subscribe({
      next: () => {
        this.key.set(key);
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.status === 401 ? 'Грешен код. Напиши 1234 или f1-admin.' : 'Входът не успя. Провери дали сървърът работи.');
      },
    });
  }

  protected logout(): void {
    sessionStorage.removeItem(KEY_STORE);
    this.key.set('');
    this.keyInput.set('');
    this.products.set([]);
    this.selectedIds.set([]);
    this.message.set('');
    this.error.set('');
  }

  protected selected(id: number): boolean {
    return this.selectedIds().includes(id);
  }

  protected allSelected(): boolean {
    const products = this.products();
    return products.length > 0 && products.every((product) => this.selected(product.id));
  }

  protected toggle(id: number, checked: boolean): void {
    this.selectedIds.update((current) => {
      if (checked) {
        return current.includes(id) ? current : [...current, id];
      }
      return current.filter((item) => item !== id);
    });
  }

  protected toggleAll(checked: boolean): void {
    this.selectedIds.set(checked ? this.products().map((product) => product.id) : []);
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
        this.selectedIds.update((current) => current.filter((id) => id !== product.id));
        if (this.editingId() === product.id) {
          this.startCreate();
        }
        this.reload();
      },
      error: () => this.error.set('Продуктът не можа да се изтрие.'),
    });
  }

  protected removeSelected(): void {
    const ids = this.selectedIds();
    if (!ids.length) {
      this.error.set('Избери поне един продукт.');
      return;
    }
    if (!confirm(ids.length === 1 ? 'Да изтрия ли избрания продукт?' : `Да изтрия ли ${ids.length} продукта?`)) {
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.api.removeMany(this.key(), ids).subscribe({
      next: () => {
        this.message.set(ids.length === 1 ? 'Продуктът е изтрит.' : 'Избраните продукти са изтрити.');
        if (this.editingId() && ids.includes(this.editingId()!)) {
          this.startCreate();
        }
        this.selectedIds.set([]);
        this.reload();
        this.busy.set(false);
      },
      error: () => {
        this.error.set('Избраните продукти не можаха да се изтрият.');
        this.busy.set(false);
      },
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
      next: (products) => {
        this.products.set(products);
        const ids = new Set(products.map((product) => product.id));
        this.selectedIds.update((current) => current.filter((id) => ids.has(id)));
      },
      error: () => this.error.set('Продуктите не можаха да се заредят.'),
    });
  }
}
