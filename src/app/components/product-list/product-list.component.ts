import { Component, input, output } from '@angular/core';
import { ProductCardComponent } from '../product-card/product-card.component';
import { Product, ProductQuantities, QuantityChange } from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  imports: [ProductCardComponent],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
})
export class ProductListComponent {
  readonly products = input.required<Product[]>();
  readonly quantities = input.required<Map<string, ProductQuantities>>();
  readonly quantityChanged = output<QuantityChange>();

  protected productQuantities(productId: string): ProductQuantities {
    return this.quantities().get(productId) ?? { packageQuantity: 0, unitQuantity: 0 };
  }
}
