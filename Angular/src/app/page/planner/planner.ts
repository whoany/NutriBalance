import { ProductService } from '../../shared/services/product.service';
import { UserService } from '../../shared/services/user.service';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Icon } from '../../shared/components/icon/icon';
import { RationService } from '../../shared/services/ration.service';
import { fmt, meals, localDate, displayDate, fields } from '../../shared/interfaces/interfaces';
import {
  balanceOnly,
  estimate,
  limits,
  Parameters,
  levels,
  presets,
  Preset,
} from '../../shared/services/estimate';
import { generateMenu, Menu, Serving, recentProducts } from '../../shared/services/menu';

@Component({
  imports: [Icon, ReactiveFormsModule, RouterLink],
  templateUrl: './planner.html',
  styleUrl: './planner.css',
})
export class Planner {
  private router = inject(Router);
  private ration = inject(RationService);
  users = inject(UserService);
  private catalog = inject(ProductService);
  private user = this.users.user()!;
  readonly presets = presets;
  readonly levels = levels;
  readonly meals = meals;
  readonly fields = fields;
  readonly fmt = fmt;
  readonly variety = computed(() => {
    const ids = this.menu()?.dishes.flatMap((d) => d.items.map((i) => i.product.id)) ?? [];
    const unique = new Set(ids).size;
    return { unique, repeated: ids.length - unique };
  });
  readonly display = displayDate;
  readonly selectedDay = this.ration.date();
  private occupiedDates = new Set(this.user.entries.map((e) => e.date));
  readonly freeDay = this.findFreeDay();
  private selectedMode = signal<Preset>(this.user.preset ?? 'balance');
  readonly preset = computed(() => presets.find((p) => p.id === this.mode())!);
  readonly date = signal(this.freeDay);
  private seen: string[][] = [];
  readonly menu = signal<Menu | null>(null);
  readonly locks = signal<number[]>([]);
  readonly noNuts = signal(false);
  readonly vegetarian = signal(false);
  private initial: Parameters =
    this.users.parameters ??
    (this.user.demo
      ? { age: 28, weight: 65, height: 170, activity: 1, sex: 'female' }
      : { age: null, weight: null, height: null, activity: 1, sex: '' });
  readonly form = inject(FormBuilder).nonNullable.group({
    age: [this.initial.age],
    months: [this.initial.months === undefined ? 0 : this.initial.months],
    height: [this.initial.height],
    weight: [this.initial.weight],
    activity: [this.initial.activity],
    sex: [this.initial.sex],
  });
  private params = signal(this.initial);
  readonly age = computed(() => this.params().age);
  readonly balanceOnly = computed(() => balanceOnly(this.age()));
  readonly child = computed(() => {
    const age = this.age();
    return age !== null && age >= 0 && age < 19;
  });
  readonly infant = computed(() => this.age() === 0);
  readonly soft = computed(() => this.child() && this.age()! < 6);
  readonly range = computed(() => limits(this.age()));
  readonly mode = computed(() => (this.balanceOnly() ? 'balance' : this.selectedMode()));
  readonly result = computed(() => estimate(this.params(), this.mode()));
  readonly stats = computed(() => {
    const v = this.result();
    return typeof v === 'string' ? null : v;
  });
  readonly existing = computed(() => this.ration.entriesFor(this.date()));
  readonly recent = computed(() => recentProducts(this.users.user()?.entries ?? [], this.date()));
  readonly canShuffle = computed(() =>
    this.menu()?.dishes.some((d) => !d.existing && !this.locks().includes(d.meal)),
  );
  readonly canApply = computed(() => {
    const menu = this.menu();
    if (!menu || menu.warning) return false;
    return menu.dishes.some((dish) => !dish.existing);
  });
  readonly example = signal(this.user.demo && !this.users.parameters);
  readonly descriptions = [
    'В основном сидя, мало ходьбы',
    'Сидячая работа и регулярные прогулки',
    'Много ходьбы или физическая работа',
    'Интенсивная физическая нагрузка большую часть дня',
  ];
  readonly childDescriptions = [
    'Большую часть дня ребёнок проводит сидя',
    'Спокойные игры и ежедневные прогулки',
    'Подвижные игры и регулярные тренировки',
    'Продолжительные интенсивные нагрузки',
  ];
  readonly feedings = signal<{ time: string; note: string }[]>([]);
  addFeeding(time: HTMLInputElement, note: HTMLInputElement) {
    if (!time.value || !note.value.trim()) return;
    this.feedings.update((rows) =>
      [...rows, { time: time.value, note: note.value.trim() }].sort((a, b) =>
        a.time.localeCompare(b.time),
      ),
    );
    note.value = '';
    time.value = '';
    time.focus();
  }
  removeFeeding(index: number) {
    this.feedings.update((rows) => rows.filter((_, i) => i !== index));
  }
  downloadFeedings() {
    const rows = this.feedings().map((row) => row.time + '  ' + row.note);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob(['План кормлений\n', rows.join('\n')], { type: 'text/plain;charset=utf-8' }),
    );
    link.download = 'План кормлений.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      const params = this.form.getRawValue();
      this.params.set(params);
      this.users.parameters = params;
      this.example.set(false);
      this.refresh();
    });
    this.refresh();
  }
  private findFreeDay() {
    const date = new Date(this.selectedDay + 'T12:00:00');
    while (this.occupiedDates.has(localDate(date))) date.setDate(date.getDate() + 1);
    return date.getFullYear() <= 9999 ? localDate(date) : this.selectedDay;
  }
  setMode(value: Preset) {
    if (value !== this.mode()) {
      this.selectedMode.set(value);
      this.refresh();
    }
  }
  setDay(value: string) {
    this.date.set(value);
    this.refresh();
  }
  refresh(reshuffle = false, swap?: number) {
    const stats = this.stats();
    const day = this.date();
    if (!reshuffle) {
      this.locks.set([]);
      this.seen = meals.map(() => []);
    }
    if (!stats || !/^\d{4}-\d{2}-\d{2}$/.test(day) || day < '1000-01-01') {
      this.menu.set(null);
      return;
    }
    const recorded: Serving[][] = meals.map(() => []);
    for (const entry of this.existing()) {
      recorded[entry.meal].push({ product: entry.product, weight: entry.weight });
    }
    const preferences = {
      vegetarian: this.vegetarian(),
      noNuts: this.noNuts(),
      soft: this.soft(),
      recent: this.recent(),
    };
    const previous = reshuffle ? this.menu()?.dishes : [];
    const next = generateMenu(
      stats.goals,
      this.catalog.index(),
      recorded,
      preferences,
      previous,
      this.locks(),
      swap,
      this.seen,
    );
    if (reshuffle && next.warning) {
      this.users.notify('Нет другой точной комбинации. Прежнее меню сохранено на экране.');
      return;
    }
    this.menu.set(next);
    for (const dish of next.dishes) {
      const history = this.seen[dish.meal];
      if (!dish.existing && history.at(-1) !== dish.name) {
        if (history.includes(dish.name)) history.length = 0;
        history.push(dish.name);
      }
    }
  }
  toggleLock(meal: number) {
    this.locks.update((items) =>
      items.includes(meal) ? items.filter((i) => i !== meal) : [...items, meal],
    );
  }

  async saveGoals() {
    const stats = this.stats();
    if (!stats) return;
    const goals = { ...stats.goals, preset: this.mode() };
    const saved = await this.users.saveGoals(goals);
    if (saved) this.users.notify('Цели сохранены');
  }

  async saveMenu() {
    const stats = this.stats();
    const menu = this.menu();
    if (!stats || !menu || !this.canApply()) return;

    const items = [];
    for (const dish of menu.dishes) {
      if (dish.existing) continue;
      for (const serving of dish.items) {
        items.push({
          meal: dish.meal,
          productId: serving.product.id,
          weight: serving.weight,
        });
      }
    }

    const existing = this.existing().map((entry) => ({ id: entry.id, weight: entry.weight }));
    const date = this.date();
    const plan = { preset: this.mode(), date, goals: stats.goals, items, existing };
    const saved = await this.users.addPlan(plan);
    if (!saved) return;

    this.ration.date.set(date);
    this.users.notify('Цели сохранены, меню добавлено');
    await this.router.navigateByUrl('/');
  }
}
