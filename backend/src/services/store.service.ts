import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import crypto from 'node:crypto';
import { CreateOrderDto, Order, OrderItem, Product } from '../models/store.types';

@Injectable()
export class StoreService {
  private products: Product[] = [
    {
      id: 'prod-1',
      name: 'Teclado Mecánico RGB 75%',
      description: 'Switches táctiles hot-swap, chasis de aluminio y conectividad inalámbrica tri-modo.',
      price: 119.99,
      category: 'Periféricos',
      stock: 14,
      rating: 4.9,
      badge: 'Top Ventas',
      imageEmoji: '⌨️',
    },
    {
      id: 'prod-2',
      name: 'Monitor 4K IPS 27" USB-C',
      description: 'Resolución UHD 3840x2160, 99% sRGB y carga Power Delivery de 90W por un solo cable.',
      price: 389.0,
      category: 'Monitores',
      stock: 8,
      rating: 4.8,
      badge: 'Nuevo',
      imageEmoji: '🖥️',
    },
    {
      id: 'prod-3',
      name: 'Audífonos ANC Pro Studio',
      description: 'Cancelación activa de ruido híbrida, 40 horas de batería y audio de alta resolución.',
      price: 179.5,
      category: 'Audio',
      stock: 20,
      rating: 4.7,
      imageEmoji: '🎧',
    },
    {
      id: 'prod-4',
      name: 'Mouse Ergonómico Inalámbrico',
      description: 'Sensor óptico 8000 DPI, rueda electromagnética silenciosa y soporte multidispositivo.',
      price: 89.99,
      category: 'Periféricos',
      stock: 25,
      rating: 4.8,
      imageEmoji: '🖱️',
    },
    {
      id: 'prod-5',
      name: 'Hub USB-C 11 en 1 Thunderbolt',
      description: 'HDMI 4K, Ethernet Gigabit, lector SD/microSD y 4 puertos USB 3.2 de alta velocidad.',
      price: 64.0,
      category: 'Accesorios',
      stock: 18,
      rating: 4.6,
      imageEmoji: '🔌',
    },
    {
      id: 'prod-6',
      name: 'Soporte Aluminio Ajustable Laptop',
      description: 'Diseño plegable ventilado compatible con laptops de 13" a 17" para postura ergonómica.',
      price: 42.5,
      category: 'Accesorios',
      stock: 30,
      rating: 4.9,
      badge: 'Popular',
      imageEmoji: '💻',
    },
  ];

  private orders: Order[] = [];

  getProducts(filters?: { category?: string; search?: string }): Product[] {
    let result = [...this.products];

    if (filters?.category && filters.category !== 'Todas') {
      result = result.filter(
        (p) => p.category.toLowerCase() === filters.category!.toLowerCase()
      );
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    return result;
  }

  getCategories(): string[] {
    return Array.from(new Set(this.products.map((p) => p.category)));
  }

  getProductById(id: string): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  getOrders(): Order[] {
    return this.orders;
  }

  createOrder(dto: CreateOrderDto): Order {
    if (!dto?.customerName?.trim() || !dto?.customerEmail?.trim()) {
      throw new BadRequestException('Customer name and email are required');
    }
    if (!Array.isArray(dto.items) || dto.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    const orderItems: OrderItem[] = [];
    let total = 0;

    for (const item of dto.items) {
      if (!item.quantity || item.quantity <= 0) {
        throw new BadRequestException('Item quantity must be greater than 0');
      }
      const product = this.getProductById(item.productId);
      if (product.stock < item.quantity) {
        throw new BadRequestException(`Insufficient stock for ${product.name}`);
      }
      const subtotal = Number((product.price * item.quantity).toFixed(2));
      total = Number((total + subtotal).toFixed(2));
      orderItems.push({
        productId: product.id,
        name: product.name,
        unitPrice: product.price,
        quantity: item.quantity,
        subtotal,
      });
    }

    // Deduct stock after full validation
    for (const item of dto.items) {
      const product = this.getProductById(item.productId);
      product.stock -= item.quantity;
    }

    const order: Order = {
      id: `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      customerName: dto.customerName.trim(),
      customerEmail: dto.customerEmail.trim(),
      items: orderItems,
      total,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    this.orders.unshift(order);
    return order;
  }
}
