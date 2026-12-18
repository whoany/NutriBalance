import { Injectable } from '@angular/core';
import { portion, total, percent } from './calculation';
@Injectable({ providedIn: 'root' })
export class NutritionService {
  portion = portion;
  total = total;
  percent = percent;
}
