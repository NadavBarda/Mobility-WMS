import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

// Helper interface for text inputs
export interface OrderHeaderText {
  goBack: string;
}

@Component({
  selector: 'app-change-warehouse-order-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './change-warehouse-order-header.component.html',
  styleUrls: ['./change-warehouse-order-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeWarehouseOrderHeaderComponent {
  // --- INPUTS (Data coming IN) ---

  /** Controls visibility of the 'Go Back' button */
  @Input() isMelaketAgent: boolean = false;

  /** All display text for the component */
  @Input() text: OrderHeaderText;

  /** The main title, e.g., 'Teuda Name' */
  @Input() teudaName: string;

  /** The client's name */
  @Input() clientName: string;

  /** Connection status */
  @Input() isOnline: boolean = true;

  // --- OUTPUTS (Events going OUT) ---

  /** Emits when 'Add Product' is clicked */
  @Output() addProductClick = new EventEmitter<void>();

  /** Emits when 'Go Back' is clicked */
  @Output() goBackClick = new EventEmitter<void>();
}
