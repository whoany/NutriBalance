import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { User } from '../interfaces/interfaces';
@Injectable({ providedIn: 'root' })
export class HTTPService {
  private http = inject(HttpClient);
  request<T = User>(path: string, method = 'GET', body?: unknown) {
    return firstValueFrom(this.http.request<T>(method, '/api/' + path, { body }));
  }
}
