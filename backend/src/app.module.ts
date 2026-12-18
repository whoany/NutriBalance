import { Module, Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { join } from 'node:path';
import { DatabaseService } from './shared/database/database.service';
import { AdminController } from './admin/admin.controller';
import { UsersController } from './users/users.controller';
import { UsersService } from './users/users.service';
import { ProductsController } from './products/products.controller';
import { RationsController } from './rations/rations.controller';

@Controller()
class PageController {
  constructor(private db: DatabaseService) {}

  @Get('api/health')
  async health() {
    await this.db.ping();
    return { status: 'ok' };
  }

  @Get('icons/sprite.svg')
  icons(@Res() res: Response) {
    res.sendFile('sprite.svg', { root: join(__dirname, '../../node_modules/lucide-static') });
  }
  @Get('{*path}')
  page(@Res() res: Response) {
    res.sendFile('index.html', { root: join(__dirname, '../../Angular/dist/browser') });
  }
}
@Module({
  controllers: [AdminController, UsersController, ProductsController, RationsController, PageController],
  providers: [UsersService, DatabaseService],
})
export class AppModule {}
