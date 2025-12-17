import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { SideBarItem } from '@interfaces/side-bar';
import { StoreService } from '@services/store.service';

@Component({
  selector: 'app-side-bar-item',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterModule, MatButtonModule],
  templateUrl: './side-bar-item.component.html',
  styleUrls: ['./side-bar-item.component.scss'],
})
export class SideBarItemComponent {
  @Input() item: SideBarItem;
  public store = inject(StoreService);

  handleAction(item: SideBarItem) {
    if (item.action) {
      item.action();
    }
    this.closeMenu();
  }

  closeMenu(): void {
    this.store.closeMenu();
  }
  get icon(): string {
    return this.item.icon || 'chevron_left';
  }
}
