import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Icon } from '../../shared/components/icon/icon';
import { UserService } from '../../shared/services/user.service';
import { HTTPService } from '../../shared/services/http.service';
import type { ManagedUser } from '../../shared/interfaces/interfaces';

type Action = 'block' | 'unblock' | 'signout';

@Component({
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  readonly users = inject(UserService);
  private api = inject(HTTPService);
  readonly accounts = signal<ManagedUser[]>([]);
  readonly loaded = signal(false);
  readonly query = signal('');
  readonly status = signal('all');
  readonly passwordMode = signal(this.users.user()!.temporaryPassword);
  readonly pending = signal<{ account: ManagedUser; action: Action } | null>(null);
  readonly labels = { block: 'Заблокировать', unblock: 'Разблокировать', signout: 'Завершить сеансы' };
  readonly password = inject(FormBuilder).nonNullable.group({
    current: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(128)]],
    confirm: ['', Validators.required],
  });
  readonly stats = computed(() => {
    const rows = this.accounts();
    return [
      { label: 'Аккаунты', value: rows.length, icon: 'users' },
      { label: 'Заблокированы', value: rows.filter((u) => u.blocked).length, icon: 'lock-keyhole' },
      {
        label: 'Записи в дневниках',
        value: rows.reduce((n, u) => n + u.entries, 0),
        icon: 'notebook-text',
      },
      { label: 'Свои продукты', value: rows.reduce((n, u) => n + u.products, 0), icon: 'apple' },
    ];
  });
  readonly filtered = computed(() => {
    const text = this.query().trim().toLowerCase();
    const status = this.status();
    return this.accounts().filter(
      (u) =>
        (status === 'all' || (status === 'blocked') === u.blocked) &&
        (u.name + ' ' + u.email).toLowerCase().includes(text),
    );
  });

  constructor() {
    if (!this.passwordMode()) void this.refresh();
  }
  async refresh() {
    await this.run(async () => {
      const rows = await this.api.request<ManagedUser[]>('admin/users');
      this.accounts.set(rows);
      this.loaded.set(true);
    });
  }
  async run(task: () => Promise<void>) {
    if (this.users.busy()) return;
    this.users.busy.set(true);
    this.users.error.set('');
    try {
      await task();
    } catch (error) {
      this.users.handleError(error);
    } finally {
      this.users.busy.set(false);
    }
  }
  async savePassword() {
    const data = this.password.getRawValue();
    if (this.password.invalid || data.password !== data.confirm || data.current === data.password)
      return;
    if (await this.users.update('users/password', 'PUT', data)) {
      this.password.reset();
      this.passwordMode.set(false);
      this.users.notify('Пароль изменён');
      await this.refresh();
    }
  }
  ask(account: ManagedUser, action: Action, dialog: HTMLDialogElement) {
    this.pending.set({ account, action });
    dialog.showModal();
  }
  async confirm(dialog: HTMLDialogElement) {
    const pending = this.pending();
    if (!pending) return;
    dialog.close();
    const { account, action } = pending;
    await this.run(async () => {
      const sessions = action === 'signout';
      const updated = await this.api.request<ManagedUser>(
        'admin/users/' + encodeURIComponent(account.id) + (sessions ? '/sessions' : '/access'),
        'PUT',
        sessions ? {} : { blocked: action === 'block' },
      );
      this.accounts.update((rows) => rows.map((u) => (u.id === updated.id ? updated : u)));
      this.users.notify(
        sessions ? 'Сеансы завершены' : updated.blocked ? 'Аккаунт заблокирован' : 'Доступ восстановлен',
      );
    });
  }
}
