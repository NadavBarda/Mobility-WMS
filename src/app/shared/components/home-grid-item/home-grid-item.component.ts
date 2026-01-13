import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-home-grid-item',
  templateUrl: './home-grid-item.component.html',
  styleUrls: ['./home-grid-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, MatIconModule],
})
export class HomeGridItemComponent {
  @Input() icon: string = '';
  @Input() title: string = '';
}
