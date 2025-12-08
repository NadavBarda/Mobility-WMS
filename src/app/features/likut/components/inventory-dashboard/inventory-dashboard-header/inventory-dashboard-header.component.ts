import { Component, inject } from '@angular/core';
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
  private location = inject(Location);
  public inventoryDashboardService = inject(InventoryDashboardService);

  searchTerm: string = '';
  filteredItems$ = this.inventoryDashboardService.filteredItems$;

  exportExcel() {
    this.inventoryDashboardService.exportExcel();
  }
  onSearchChange() {
    this.inventoryDashboardService.search(this.searchTerm.trim());
  }

  goBack() {
    this.location.back();
  }

  clearSearch() {
    this.searchTerm = '';
    this.onSearchChange();
  }
}
