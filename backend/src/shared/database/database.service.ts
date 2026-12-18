import { Injectable, OnModuleInit, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { fork, ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { Account, check } from './models';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private child?: ChildProcess;
  private key = randomBytes(32).toString('hex');
  private url = '';
  private pending: Promise<unknown> = Promise.resolve();


  async onModuleInit() {
    const child = fork(join(__dirname, 'json-server.js'), [], {
      env: { ...process.env, NUTRI_KEY: this.key },
      windowsHide: true,
    });
    this.child = child;
    const port = await new Promise<number>((resolve, reject) => {
      child.once('message', resolve);
      child.once('error', reject);
      child.once('exit', () => {
        this.url = '';
        reject(new Error('JSON Server не запустился. Проверьте JSON_PORT и файл данных.'));
      });
    });
    this.url = 'http://127.0.0.1:' + port + '/users';
    console.log('JSON Server запущен, порт ' + port);
  }

  onModuleDestroy() {
    this.child?.kill();
  }


  private async request<T>(path: string, method = 'GET', user?: Account): Promise<T> {
    try {
      if (!this.url) throw new Error();
      const res = await fetch(this.url + path, {
        method,
        headers: { authorization: 'Bearer ' + this.key, 'content-type': 'application/json' },
        body: user ? JSON.stringify(user) : undefined,
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error();
      return (await res.json()) as T;
    } catch {
      throw new ServiceUnavailableException('Хранилище недоступно. Проверьте JSON Server.');
    }
  }

  private write(task: () => Promise<Account>) {
    const result = this.pending.then(task);

    this.pending = result.catch(() => undefined);
    return result;
  }

  async find(email: string) {
    const rows = await this.request<Account[]>('?email=' + encodeURIComponent(email));
    return rows.find((user) => user.email === email);
  }

  all() {
    return this.request<Account[]>('');
  }

  get(id: string) {
    return this.request<Account>('/' + encodeURIComponent(id));
  }

  create(user: Account) {
    return this.write(async () => {
      const existing = await this.find(user.email);
      check(!existing, 'Этот адрес уже зарегистрирован');
      return this.request<Account>('', 'POST', user);
    });
  }

  change(id: string, edit: (user: Account) => void) {
    return this.write(async () => {
      const user = await this.get(id);
      edit(user);
      return this.request<Account>('/' + encodeURIComponent(id), 'PUT', user);
    });
  }

  async ping() {
    await this.request<Account[]>('?_limit=1');
  }
}
