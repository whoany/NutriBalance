import { Body, Controller, Delete, Param, Post, Put, Req } from '@nestjs/common';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import {
  Account,
  Entry,
  Nutrients,
  Preset,
  check,
  validDate,
  updateGoals,
} from '../shared/database/models';
import { UsersService } from '../users/users.service';


interface Portion {
  productId: string;
  meal: number;
  weight: number;
}

interface ManualEntry extends Portion {
  date: string;
}

interface SavedPortion {
  id: string;
  weight: number;
}

interface Plan {
  date: string;
  preset: Preset;
  goals: Nutrients;
  items: Portion[];
  existing: SavedPortion[];
}

@Controller('api/rations')
export class RationsController {
  constructor(private users: UsersService) {}

  @Post()
  add(@Req() req: Request, @Body() data: ManualEntry) {
    return this.users.change(req, (user) => {
      check(validDate(data?.date));
      user.entries.push(this.createEntry(user, data.date, data));
    });
  }

  @Post('plan')
  plan(@Req() req: Request, @Body() plan: Plan) {
    return this.users.change(req, (user) => {
      check(validDate(plan?.date) && plan.preset);
      check(Array.isArray(plan.items) && plan.items.length >= 1 && plan.items.length <= 24);

      const saved = user.entries.filter((entry) => entry.date === plan.date);
      this.checkDay(saved, plan.existing);


      const additions: Entry[] = [];
      for (const item of plan.items) {
        const occupied = saved.some((entry) => entry.meal === item?.meal);
        check(!occupied, 'Приём пищи уже заполнен');
        additions.push(this.createEntry(user, plan.date, item));
      }

      updateGoals(user, plan.goals, plan.preset);
      user.entries.push(...additions);
    });
  }

  @Put(':id')
  edit(@Req() req: Request, @Param('id') id: string, @Body('weight') weight: number) {
    return this.users.change(req, (user) => {
      const entry = user.entries.find((entry) => entry.id === id);
      check(entry, 'Запись не найдена');
      this.checkWeight(weight);
      entry.weight = weight;
    });
  }

  @Delete(':id')
  remove(@Req() req: Request, @Param('id') id: string) {
    return this.users.change(req, (user) => {
      const index = user.entries.findIndex((entry) => entry.id === id);
      check(index !== -1, 'Запись не найдена');
      user.entries.splice(index, 1);
    });
  }

  private checkWeight(weight: number) {
    check(
      Number.isInteger(weight) && weight >= 1 && weight <= 10000,
      'Масса должна быть целым числом от 1 до 10 000 г',
    );
  }


  private createEntry(user: Account, date: string, item: Portion): Entry {
    check(item && [0, 1, 2, 3].includes(item.meal));
    const { productId, meal, weight } = item;
    const product = this.users.products(user).find((product) => product.id === productId);
    check(product, 'Продукт отсутствует в каталоге');
    this.checkWeight(weight);
    return { id: randomUUID(), date, meal, productId, weight };
  }


  private checkDay(saved: Entry[], existing: SavedPortion[]) {
    const message = 'Рацион изменился. Обновите страницу и повторите подбор.';
    check(Array.isArray(existing) && existing.length === saved.length, message);
    for (const entry of saved) {
      const previous = existing.find((row) => row?.id === entry.id);
      check(previous?.weight === entry.weight, message);
    }
  }
}
