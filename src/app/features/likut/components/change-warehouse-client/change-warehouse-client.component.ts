import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { StoreService } from 'src/app/services/store.service';
import { ChangeWarehouseClientService } from '../../services/change-warehouse-client.service';
import { ChangeWarehouseClientHeaderComponent } from './change-warehouse-client-header/change-warehouse-client-header.component';
import { ChangeWarehouseClientListComponent } from './change-warehouse-client-list/change-warehouse-client-list.component';

@Component({
  selector: 'app-change-warehouse-client',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ChangeWarehouseClientHeaderComponent,
    ChangeWarehouseClientListComponent,
  ],
  templateUrl: './change-warehouse-client.component.html',
  styleUrls: ['./change-warehouse-client.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ChangeWarehouseClientService],
})
export class ChangeWarehouseClientComponent {
  public storeService = inject(StoreService);
  public service = inject(ChangeWarehouseClientService);

  onReceiveToWarehouse() {
    this.service.onReceiveToWarehouse();
  }
}
