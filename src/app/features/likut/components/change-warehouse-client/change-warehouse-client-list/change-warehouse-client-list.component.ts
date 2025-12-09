import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChangeWarehouseClientService } from '../../../services/change-warehouse-client.service';

@Component({
  selector: 'app-change-warehouse-client-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './change-warehouse-client-list.component.html',
  styleUrls: ['./change-warehouse-client-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeWarehouseClientListComponent {
  public service = inject(ChangeWarehouseClientService);
}
