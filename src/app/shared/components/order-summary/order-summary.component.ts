import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-summary.component.html',
  styleUrls: ['./order-summary.component.scss'],
})
export class OrderSummaryComponent {
  // --- Data from the first row ---
  @Input() teudaName: string = 'teudaName';
  @Input() clientName: string = 'clientName';
  @Input() referenceNumber: string | null;
  @Input() isOnline: boolean = true;

  // --- Data from the second row ---
  @Input() totalProducts: number = 10;
  @Input() totalQuantities: number = 12;
  @Input() totalPacks: number = 4;

  // --- Text labels ---
  // We pass these in so the component is fully reusable
  @Input() totalProductsText: string = 'Total Products';
  @Input() totalQuantityText: string = 'Total Quantity';
  @Input() totalPacksText: string = 'Total Packs';

  constructor() {}
}
