import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  imports: [RouterLink],
  template:
    '<main class="wrap"><h1>404 · Страница не найдена</h1><a routerLink="/">Вернуться к рациону</a></main>',
})
export class ErrorPage {}
