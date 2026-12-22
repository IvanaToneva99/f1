import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CatalogProduct } from './catalog';

export interface ProductDraft {
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  imageAlt: string;
  stock: number;
  available: boolean;
  artTitle: string;
  circuit: string;
  code: string;
  year: string;
  track: string;
  variants: {
    name: string;
    paper: string;
    ink: string;
    accent: string;
    layout: string;
    stock: number;
    available: boolean;
  }[];
}

@Injectable({ providedIn: 'root' })
export class ProductApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<CatalogProduct[]>('/api/products');
  }

  login(key: string) {
    return this.http.post<{ ok: boolean }>('/api/admin/session', { key });
  }

  create(key: string, draft: ProductDraft) {
    return this.http.post<CatalogProduct>('/api/admin/products', draft, { headers: this.headers(key) });
  }

  update(key: string, id: number, draft: ProductDraft) {
    return this.http.put<CatalogProduct>(`/api/admin/products/${id}`, draft, { headers: this.headers(key) });
  }

  remove(key: string, id: number) {
    return this.http.delete<void>(`/api/admin/products/${id}`, { headers: this.headers(key) });
  }

  removeMany(key: string, ids: number[]) {
    return this.http.post<void>('/api/admin/products/bulk-delete', { ids }, { headers: this.headers(key) });
  }

  upload(key: string, file: File) {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<{ url: string }>('/api/admin/uploads', body, { headers: this.headers(key) });
  }

  private headers(key: string): HttpHeaders {
    return new HttpHeaders({ 'X-Admin-Key': key });
  }
}
