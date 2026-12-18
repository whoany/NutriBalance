import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Icon } from '../../shared/components/icon/icon';
import { UserService } from '../../shared/services/user.service';
import type { ManagedUser } from '../../shared/interfaces/interfaces';

type Action = 'block' | 'unblock' | 'signout';

@Component({
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private http = inject(HttpClient);
  readonly users = inject(UserService);
  readonly accounts = signal<ManagedUser[] | null>(null);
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
    const rows = this.accounts() ?? [];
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
    const rows = this.accounts() ?? [];
    return rows.filter((account) => {
      if (status === 'blocked' && !account.blocked) return false;
      if (status === 'active' && account.blocked) return false;
      const nameAndEmail = account.name + ' ' + account.email;
      return nameAndEmail.toLowerCase().includes(text);
    });
  });

  constructor() {
    if (!this.passwordMode()) void this.refresh();
  }
  async refresh() {
    const accounts = await this.users.result(this.http.get<ManagedUser[]>('/api/admin/users'));
    if (accounts) this.accounts.set(accounts);
  }

  async savePassword() {
    const data = this.password.getRawValue();
    if (this.password.invalid || data.password !== data.confirm || data.current === data.password)
      return;
    if (await this.users.changePassword(data)) {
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
    const path = '/api/admin/users/' + encodeURIComponent(account.id);
    if (action === 'signout') {
      const result = await this.users.result(this.http.put(path + '/sessions', {}));
      if (result) this.users.notify('Сеансы завершены');
      return;
    }

    const blocked = action === 'block';
    const updated = await this.users.result(this.http.put<ManagedUser>(path + '/access', { blocked }));
    if (!updated) return;
    const rows = this.accounts() ?? [];
    this.accounts.set(rows.map((row) => (row.id === updated.id ? updated : row)));
    this.users.notify(blocked ? 'Аккаунт заблокирован' : 'Доступ восстановлен');
  }
}
