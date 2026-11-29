export enum ProductOrderType {
  Package = 'package',
  Unit = 'unit',
}

export interface Product {
  id: string;
  name: string;
  category?: string;
  orderTypes: ProductOrderType[];
}

export interface ProductQuantities {
  packageQuantity: number;
  unitQuantity: number;
}

export interface OrderItem extends ProductQuantities {
  productId: string;
  productName: string;
}

export interface OrderReviewData {
  items: OrderItem[];
  storeName: string;
  deliveryDate: string;
}

export interface QuantityChange {
  productId: string;
  orderType: ProductOrderType;
  quantity: number;
}
