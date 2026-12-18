import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomBytes } from 'node:crypto';
import { matches, setPassword } from './account';
import { Account, check } from '../shared/database/models';
import { catalog } from '../products/catalog';
import { DatabaseService } from '../shared/database/database.service';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService) {}
  private sessions = new Map<string, { user: Account; until: number }>();

  private token(req: Request) {
    const cookies = req.headers.cookie || '';
    for (const cookie of cookies.split(';')) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'nutri') return value || '';
    }
    return '';
  }

  private current(req: Request) {
    const session = this.sessions.get(this.token(req));
    if (!session || session.until < Date.now()) throw new UnauthorizedException('Войдите в приложение');
    return session.user;
  }

  revoke(id: string) {
    for (const [key, session] of this.sessions) {
      if (session.user.id === id) this.sessions.delete(key);
    }
  }

  private active(user: Account) {
    if (user.blocked) throw new UnauthorizedException('Доступ к аккаунту заблокирован');
  }

  async admin(req: Request) {
    const session = this.current(req);
    if (session.demo || session.role !== 'admin')
      throw new ForbiddenException('Требуются права администратора');
    const user = await this.db.get(session.id);
    this.active(user);
    if (user.role !== 'admin' || user.temporaryPassword || session.temporaryPassword)
      throw new ForbiddenException('Требуется действующий аккаунт администратора');
    return user;
  }

  async changePassword(req: Request, current: string, password: string) {
    const user = this.current(req);
    check(!user.demo);
    const updated = await this.db.change(user.id, (account) => {
      this.active(account);
      check(matches(account, current), 'Неверный текущий пароль');
      setPassword(account, password);
      delete account.temporaryPassword;
    });
    this.revoke(user.id);
    return updated;
  }

  start(req: Request, res: Response, user: Account) {
    this.active(user);
    this.end(req);
    for (const [key, value] of this.sessions) if (value.until < Date.now()) this.sessions.delete(key);
    const token = randomBytes(32).toString('hex');
    const maxAge = 12 * 3600 * 1000;
    this.sessions.set(token, { user, until: Date.now() + maxAge });
    res.cookie('nutri', token, {
      httpOnly: true,
      secure: process.env.RENDER === 'true',
      sameSite: 'strict',
      maxAge,
      path: '/',
    });
    return this.view(user);
  }

  end(req: Request) {
    this.sessions.delete(this.token(req));
  }

  async me(req: Request) {
    const user = this.current(req);
    if (user.demo) return this.view(user);
    const account = await this.db.get(user.id);
    this.active(account);
    return this.view(account);
  }

  async change(req: Request, edit: (user: Account) => void) {
    const user = this.current(req);
    if (user.demo) {
      edit(user);
      return this.view(user);
    }
    const updated = await this.db.change(user.id, (account) => {
      this.active(account);
      if (account.temporaryPassword) throw new ForbiddenException('Смените временный пароль');
      edit(account);
    });
    return this.view(updated);
  }

  products(user: Account) {
    return [...user.products, ...catalog];
  }

  view(user: Account) {
    const { name, email, goals, preset, entries, demo } = user;
    return {
      name,
      email,
      role: user.role ?? 'user',
      temporaryPassword: !!user.temporaryPassword,
      goals,
      preset,
      products: this.products(user),
      entries,
      demo: !!demo,
    };
  }
}
