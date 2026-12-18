import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { Icon } from '../../shared/components/icon/icon';
@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, Icon],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  auth = inject(AuthService);
  users = this.auth.users;
  links = [
    ['/', 'chart-pie', 'Рацион'],
    ['/products', 'apple', 'Продукты'],
    ['/planner', 'wand-sparkles', 'Подбор'],
  ];
}
