import { UserService } from '../../shared/services/user.service';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { percent } from '../../shared/services/calculation';
import { RationService } from '../../shared/services/ration.service';
import { localDate, displayDate, fmt, fields } from '../../shared/interfaces/interfaces';
import { BlockProduct } from '../../components/block-product/block-product';
import { BlockRation } from '../../components/block-ration/block-ration';
import { Icon } from '../../shared/components/icon/icon';
@Component({
  imports: [RouterLink, BlockProduct, BlockRation, Icon],
  templateUrl: './ration.html',
  styleUrl: './ration.css',
})
export class Ration {
  ration = inject(RationService);
  users = inject(UserService);
  fmt = fmt;
  percent = percent;
  fields = fields.slice(1);
  display = displayDate;
  now = localDate;
  shift(delta: number) {
    const d = new Date(this.ration.date() + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    if (d.getFullYear() >= 1000 && d.getFullYear() <= 9999) this.ration.date.set(localDate(d));
  }
  change(value: string) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '1000-01-01') this.ration.date.set(value);
  }
  width(n: number) {
    return Math.min(100, n);
  }
}
