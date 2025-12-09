import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeWarehouseClientService } from '../../../services/change-warehouse-client.service';
import { StoreService } from 'src/app/services/store.service';

@Component({
  selector: 'app-change-warehouse-client-header',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './change-warehouse-client-header.component.html',
  styleUrls: ['./change-warehouse-client-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeWarehouseClientHeaderComponent {
  public service = inject(ChangeWarehouseClientService);
  public storeService = inject(StoreService);

  currentDate: string = new Intl.DateTimeFormat('he-IL', {
    weekday: 'short',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).format(new Date());
}
