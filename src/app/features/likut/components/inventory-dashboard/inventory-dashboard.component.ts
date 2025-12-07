import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InventoryDashboardHeaderComponent } from './inventory-dashboard-header/inventory-dashboard-header.component';
import { HttpService } from 'src/app/shared/services/http.service';
import { InventoryDashboardService } from '../../services/inventory-dashboard.service';
import { TabulatorTableComponent } from '../../../../shared/components/tabulator-table/tabulator-table.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-inventory-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    InventoryDashboardHeaderComponent,
    TabulatorTableComponent,
    MatProgressSpinnerModule,
  ],
  templateUrl: './inventory-dashboard.component.html',
  styleUrls: ['./inventory-dashboard.component.scss'],
})
export class InventoryDashboardComponent implements OnInit {
  public httpService = inject(HttpService);
  inventoryDashboardService = inject(InventoryDashboardService);

  ngOnInit() {
    this.inventoryDashboardService.loadInventory();
  }
}
