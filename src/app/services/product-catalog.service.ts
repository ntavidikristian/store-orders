import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Product, ProductOrderType } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductCatalogService {
  private readonly http = inject(HttpClient);

  loadProducts(): Observable<Product[]> {
    return this.http.get<unknown>('/products.json').pipe(map(parseProducts));
  }
}

function parseProducts(payload: unknown): Product[] {
  if (!Array.isArray(payload)) {
    throw new Error('Ο κατάλογος προϊόντων δεν έχει έγκυρη μορφή.');
  }

  const ids = new Set<string>();
  return payload.map((entry: unknown, index: number) => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      throw new Error(`Το προϊόν ${index + 1} δεν έχει έγκυρη μορφή.`);
    }

    const value = entry as Record<string, unknown>;
    const orderTypes = value['orderTypes'];
    if (
      typeof value['id'] !== 'string' ||
      value['id'].trim() === '' ||
      typeof value['name'] !== 'string' ||
      value['name'].trim() === '' ||
      !Array.isArray(orderTypes) ||
      orderTypes.length === 0 ||
      !orderTypes.every(isProductOrderType) ||
      (value['category'] !== undefined && typeof value['category'] !== 'string')
    ) {
      throw new Error(`Το προϊόν ${index + 1} δεν έχει έγκυρα στοιχεία.`);
    }

    if (ids.has(value['id'])) {
      throw new Error(`Υπάρχει διπλό προϊόν με κωδικό ${value['id']}.`);
    }
    ids.add(value['id']);

    return {
      id: value['id'],
      name: value['name'],
      ...(value['category'] === undefined ? {} : { category: value['category'] }),
      orderTypes: [...new Set(orderTypes.filter(isProductOrderType))],
    };
  });
}

function isProductOrderType(value: unknown): value is ProductOrderType {
  return value === ProductOrderType.Package || value === ProductOrderType.Unit;
}
