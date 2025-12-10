import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeWarehouseClientService } from '../../../services/change-warehouse-client.service';
import { StoreService } from 'src/app/services/store.service';
import { SideBarComponent } from 'src/app/shared/components/side-bar/side-bar.component';

@Component({
  selector: 'app-change-warehouse-client-header',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SideBarComponent],
  templateUrl: './change-warehouse-client-header.component.html',
  styleUrls: ['./change-warehouse-client-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeWarehouseClientHeaderComponent {
  public service = inject(ChangeWarehouseClientService);
  public storeService = inject(StoreService);
}
