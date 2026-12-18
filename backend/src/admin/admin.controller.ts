import { Body, Controller, Get, Header, Param, Put, Req, NotFoundException } from '@nestjs/common';
import type { Request } from 'express';
import { Account, check } from '../shared/database/models';
import { DatabaseService } from '../shared/database/database.service';
import { UsersService } from '../users/users.service';

function summary(user: Account) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role ?? 'user',
    blocked: !!user.blocked,
    entries: user.entries.length,
    products: user.products.length,
  };
}

@Controller('api/admin/users')
export class AdminController {
  constructor(
    private db: DatabaseService,
    private users: UsersService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(@Req() req: Request) {
    await this.users.admin(req);
    const accounts = await this.db.all();
    return accounts.map(summary);
  }

  @Put(':id/access')
  async access(@Req() req: Request, @Param('id') id: string, @Body() data: { blocked: boolean }) {
    await this.users.admin(req);
    check(typeof data?.blocked === 'boolean');
    const account = await this.target(id);
    const updated = await this.db.change(account.id, (user) => {
      check(user.role !== 'admin', 'Нельзя блокировать администратора');
      user.blocked = data.blocked;
    });
    if (updated.blocked) this.users.revoke(updated.id);
    return summary(updated);
  }

  @Put(':id/sessions')
  async closeSessions(@Req() req: Request, @Param('id') id: string) {
    await this.users.admin(req);
    const account = await this.target(id);
    this.users.revoke(account.id);
    return summary(account);
  }

  private async target(id: string) {
    const accounts = await this.db.all();
    const user = accounts.find((account) => account.id === id);
    if (!user) throw new NotFoundException('Пользователь не найден');
    check(user.role !== 'admin', 'Действие недоступно для администратора');
    return user;
  }
}
