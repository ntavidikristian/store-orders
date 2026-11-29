import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProductListComponent } from './components/product-list/product-list.component';
import { OrderReviewDialogComponent } from './components/order-review-dialog/order-review-dialog.component';
import { ProductCatalogService } from './services/product-catalog.service';
import {
  OrderItem,
  Product,
  ProductOrderType,
  ProductQuantities,
  QuantityChange,
} from './models/product.model';

@Component({
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    ProductListComponent,
  ],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly catalog = inject(ProductCatalogService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly quantities = signal(new Map<string, ProductQuantities>());
  protected readonly orderItems = computed<OrderItem[]>(() =>
    this.products()
      .map((product) => {
        const quantity = this.quantities().get(product.id);
        return {
          productId: product.id,
          productName: product.name,
          packageQuantity: quantity?.packageQuantity ?? 0,
          unitQuantity: quantity?.unitQuantity ?? 0,
        };
      })
      .filter((item) => item.packageQuantity > 0 || item.unitQuantity > 0),
  );

  ngOnInit(): void {
    this.loadCatalog();
  }

  protected loadCatalog(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.catalog
      .loadProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this.products.set(products);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.loadError.set(
            error instanceof Error ? error.message : 'Παρακαλούμε δοκιμάστε ξανά.',
          );
        },
      });
  }

  protected updateQuantity(change: QuantityChange): void {
    if (!Number.isSafeInteger(change.quantity) || change.quantity < 0) {
      return;
    }

    const product = this.products().find((item) => item.id === change.productId);
    if (!product?.orderTypes.includes(change.orderType)) {
      return;
    }

    const nextQuantities = new Map(this.quantities());
    const current = nextQuantities.get(change.productId) ?? {
      packageQuantity: 0,
      unitQuantity: 0,
    };
    const updated: ProductQuantities = {
      ...current,
      [change.orderType === ProductOrderType.Package ? 'packageQuantity' : 'unitQuantity']:
        change.quantity,
    };

    if (updated.packageQuantity === 0 && updated.unitQuantity === 0) {
      nextQuantities.delete(change.productId);
    } else {
      nextQuantities.set(change.productId, updated);
    }

    this.quantities.set(nextQuantities);
  }

  protected clearSelections(): void {
    this.quantities.set(new Map());
  }

  protected reviewOrder(): void {
    const items = this.orderItems();
    if (items.length === 0) {
      return;
    }

    this.dialog.open(OrderReviewDialogComponent, {
      data: items,
      width: 'min(980px, 96vw)',
      maxWidth: '96vw',
    });
  }
}
