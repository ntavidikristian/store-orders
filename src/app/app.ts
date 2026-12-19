import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import {
  MatDatepickerInputEvent,
  MatDatepickerIntl,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProductListComponent } from './components/product-list/product-list.component';
import { OrderReviewDialogComponent } from './components/order-review-dialog/order-review-dialog.component';
import { ProductCatalogService } from './services/product-catalog.service';
import { GreekDatepickerIntl } from './greek-datepicker-intl';
import {
  OrderItem,
  OrderReviewData,
  Product,
  ProductOrderType,
  ProductQuantities,
  QuantityChange,
} from './models/product.model';
import { formatDateForInput, nextWeekdayDate } from './utils/next-weekday-date';

@Component({
  imports: [
    MatButtonModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    ProductListComponent,
  ],
  selector: 'app-root',
  providers: [{ provide: MatDatepickerIntl, useClass: GreekDatepickerIntl }],
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly catalog = inject(ProductCatalogService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('storeNameInput') private storeNameInput?: ElementRef<HTMLInputElement>;
  @ViewChild('deliveryDateInput') private deliveryDateInput?: ElementRef<HTMLInputElement>;

  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly quantities = signal(new Map<string, ProductQuantities>());
  protected readonly storeName = signal('');
  protected readonly deliveryDate = signal<Date | null>(nextWeekdayDate());
  protected readonly reviewAttempted = signal(false);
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
  protected readonly orderDetailsComplete = computed(
    () => this.storeName().trim().length > 0 && this.deliveryDate() !== null,
  );
  protected readonly missingOrderDetails = computed(() => {
    const missing: string[] = [];
    if (this.storeName().trim().length === 0) {
      missing.push('όνομα καταστήματος');
    }
    if (this.deliveryDate() === null) {
      missing.push('ημερομηνία παράδοσης');
    }
    return missing.join(' και ');
  });
  protected readonly canAttemptReview = computed(
    () => this.orderItems().length > 0 && !this.loading() && this.loadError() === null,
  );
  protected readonly showStoreNameError = computed(
    () => this.reviewAttempted() && this.storeName().trim().length === 0,
  );
  protected readonly showDeliveryDateError = computed(
    () => this.reviewAttempted() && this.deliveryDate() === null,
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

  protected updateStoreName(event: Event): void {
    const input = event.target;
    if (input instanceof HTMLInputElement) {
      this.storeName.set(input.value);
    }
  }

  protected updateDeliveryDate(event: MatDatepickerInputEvent<Date>): void {
    this.deliveryDate.set(event.value);
  }

  protected clearSelections(): void {
    this.quantities.set(new Map());
  }

  protected reviewOrder(): void {
    const deliveryDate = this.deliveryDate();
    if (!this.canAttemptReview()) {
      return;
    }

    this.reviewAttempted.set(true);
    if (this.storeName().trim().length === 0) {
      this.storeNameInput?.nativeElement.focus();
      return;
    }
    if (deliveryDate === null) {
      this.deliveryDateInput?.nativeElement.focus();
      return;
    }

    const data: OrderReviewData = {
      items: this.orderItems(),
      storeName: this.storeName().trim(),
      deliveryDate: formatDateForInput(deliveryDate),
    };
    this.dialog.open(OrderReviewDialogComponent, {
      data,
      width: 'min(980px, 96vw)',
      maxWidth: '96vw',
    });
  }
}
