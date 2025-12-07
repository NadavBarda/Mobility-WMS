import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryDashboardService } from '../../../services/inventory-dashboard.service';

@Component({
  selector: 'app-inventory-dashboard-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory-dashboard-header.component.html',
  styleUrls: ['./inventory-dashboard-header.component.scss'],
})
export class InventoryDashboardHeaderComponent {
  exportExcel() {
    this.inventoryDashboardService.exportExcel();
  }
  private location = inject(Location);
  public inventoryDashboardService = inject(InventoryDashboardService);

  searchTerm: string = '';

  onSearchChange() {
    this.searchTerm = this.searchTerm.trim();
    this.inventoryDashboardService.search(this.searchTerm);
  }

  goBack() {
    this.location.back();
  }

  clearSearch() {
    if (this.searchTerm === '') {
      return;
    }
    this.searchTerm = '';
    this.onSearchChange();
  }
}
