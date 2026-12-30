import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { StoreService } from '../services/store.service';
import { CreateOrderDto } from '../models/store.types';

@Controller('api')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'shophub-nestjs-backend',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('products')
  listProducts(@Query('category') category?: string, @Query('search') search?: string) {
    const products = this.storeService.getProducts({ category, search });
    return {
      data: products,
      categories: this.storeService.getCategories(),
      count: products.length,
    };
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return { data: this.storeService.getProductById(id) };
  }

  @Get('orders')
  listOrders() {
    const orders = this.storeService.getOrders();
    return { data: orders, count: orders.length };
  }

  @Post('orders')
  createOrder(@Body() dto: CreateOrderDto) {
    return { data: this.storeService.createOrder(dto) };
  }
}
