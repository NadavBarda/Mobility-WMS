import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { StoreService } from 'src/app/services/store.service';
import { ChangeWarehouseClientService } from '../../services/change-warehouse-client.service';
import { ChangeWarehouseClientHeaderComponent } from './change-warehouse-client-header/change-warehouse-client-header.component';
import { ChangeWarehouseClientListComponent } from './change-warehouse-client-list/change-warehouse-client-list.component';
import { MatDialog } from '@angular/material/dialog';
import { WarehouseDialogComponent } from '@components/warehouse-dialog/warehouse-dialog.component';
import { Subject, takeUntil } from 'rxjs';
import { LikutService } from '@services/likut.service';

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
export class ChangeWarehouseClientComponent implements OnInit {
  private dialog = inject(MatDialog);
  private destroy$ = new Subject<void>();
  private likutService = inject(LikutService);

  public storeService = inject(StoreService);
  public service = inject(ChangeWarehouseClientService);

  ngOnInit(): void {
    this.service.fetchClient();
  }

  onReceiveToWarehouse() {
    this.service.onReceiveToWarehouse();
  }

  currentDate: string = new Intl.DateTimeFormat('he-IL', {
    weekday: 'short',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).format(new Date());

  openWarehousePopup() {
    const dialogRef = this.dialog.open(WarehouseDialogComponent);
    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        if (!result) return;
        void this.likutService.routeToChangWarehouse(result);
      });
  }
}
