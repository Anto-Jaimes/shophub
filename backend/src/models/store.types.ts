export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  rating: number;
  badge?: string;
  imageEmoji: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  total: number;
  status: 'confirmed';
  createdAt: string;
}

export interface CreateOrderDto {
  customerName: string;
  customerEmail: string;
  items: { productId: string; quantity: number }[];
}
