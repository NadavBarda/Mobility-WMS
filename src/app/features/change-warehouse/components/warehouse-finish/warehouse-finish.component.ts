import { Component } from '@angular/core';
import { WarehouseFinishHeaderComponent } from './warehouse-finish-header/warehouse-finish-header.component';

@Component({
  selector: 'app-warehouse-finish',
  templateUrl: './warehouse-finish.component.html',
  styleUrls: ['./warehouse-finish.component.scss'],
  standalone: true,
  imports: [WarehouseFinishHeaderComponent],
})
export class WarehouseFinishComponent {
  constructor() {}
}
