import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InventoryDashboardHeaderComponent } from './inventory-dashboard-header/inventory-dashboard-header.component';

@Component({
  selector: 'app-inventory-dashboard',
  standalone: true,
  imports: [CommonModule, InventoryDashboardHeaderComponent],
  templateUrl: './inventory-dashboard.component.html',
  styleUrls: ['./inventory-dashboard.component.scss'],
})
export class InventoryDashboardComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {
    console.log('InventoryDashboardComponent ngOnInit');
  }
}
