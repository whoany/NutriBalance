import { Body, Controller, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import { Product, nutrients, check } from '../shared/database/models';
import { UsersService } from '../users/users.service';
@Controller('api/products')
export class ProductsController {
  constructor(private users: UsersService) {}
  @Post()
  create(@Req() req: Request, @Body() data: Product) {
    return this.users.change(req, (user) => {
      const name = data?.name;
      check(typeof name === 'string' && name.trim() && name.length <= 60, 'Введите название продукта');
      const title = name.trim();
      const products = this.users.products(user);
      const duplicate = products.some((product) => product.name.toLowerCase() === title.toLowerCase());
      check(!duplicate, 'Такой продукт уже есть в каталоге');

      user.products.unshift({ id: randomUUID(), name: title, ...nutrients(data) });
    });
  }
}
