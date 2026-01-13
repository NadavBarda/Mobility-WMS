import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-home-grid-item',
  templateUrl: './home-grid-item.component.html',
  styleUrls: ['./home-grid-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeGridItemComponent {
  @Input() icon: string = '';
  @Input() title: string = '';
}
