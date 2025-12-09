import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SideBarItem } from '@interfaces/side-bar';
import { MatIconModule } from '@angular/material/icon';
import { StoreService } from 'src/app/services/store.service';
import { LOGO_TO_DISPLAY } from 'src/startup';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './side-bar.component.html',
  styleUrls: ['./side-bar.component.scss'],
})
export class SideBarComponent {
  @Output() readonly toggle = new EventEmitter<void>();

  @Input() width: string = '250px';
  @Input() items: SideBarItem[] = [];

  public _ss = inject(StoreService);
  public logo = LOGO_TO_DISPLAY;

  toggleMenu() {
    this.toggle.emit();
  }
}
