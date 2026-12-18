import { UserService } from '../../shared/services/user.service';
import { Component, inject, signal, Output, EventEmitter } from '@angular/core';
import { RationService } from '../../shared/services/ration.service';
import { fmt } from '../../shared/interfaces/interfaces';
import { Icon } from '../../shared/components/icon/icon';
@Component({
  selector: 'block-ration',
  imports: [Icon],
  templateUrl: './block-ration.html',
  styleUrl: './block-ration.css',
})
export class BlockRation {
  @Output() choose = new EventEmitter<number>();
  ration = inject(RationService);
  users = inject(UserService);
  fmt = fmt;
  icons = ['sunrise', 'sun', 'moon', 'apple'];
  editing = signal('');
  async edit(id: string, weight: number) {
    if (await this.users.changeWeight(id, weight)) {
      this.editing.set('');
      this.users.notify('Масса обновлена');
    }
  }
  async remove(id: string) {
    if (await this.users.deleteEntry(id)) this.users.notify('Запись удалена');
  }
}
