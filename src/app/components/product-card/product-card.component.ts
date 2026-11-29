import { Component, input, output } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Product, ProductOrderType, QuantityChange } from '../../models/product.model';

@Component({
  selector: 'app-product-card',
  imports: [MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  readonly quantities = input.required<{ packageQuantity: number; unitQuantity: number }>();
  readonly quantityChanged = output<QuantityChange>();

  protected readonly orderType = ProductOrderType;

  protected onQuantityInput(orderType: ProductOrderType, event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const quantity = input.value === '' ? 0 : input.valueAsNumber;
    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      input.setCustomValidity('Εισαγάγετε ακέραιο αριθμό μηδέν ή μεγαλύτερο.');
      input.reportValidity();
      return;
    }
    input.setCustomValidity('');

    this.quantityChanged.emit({
      productId: this.product().id,
      orderType,
      quantity,
    });
  }
}
