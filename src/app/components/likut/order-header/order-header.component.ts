import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

// Helper interface for text inputs
export interface OrderHeaderText {
  goBack: string;
}

@Component({
  selector: 'app-order-header',
  templateUrl: './order-header.component.html',
  styleUrls: ['./order-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush, // Great for performance
})
export class OrderHeaderComponent {
  // --- INPUTS (Data coming IN) ---

  /** The ID of the current warehouse */
  @Input() warehouseId: string;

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
