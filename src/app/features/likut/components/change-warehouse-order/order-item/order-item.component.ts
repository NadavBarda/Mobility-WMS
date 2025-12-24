import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderProduct } from 'src/app/Interfaces/likut/change-warehouse';

@Component({
  selector: 'app-order-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-item.component.html',
  styleUrls: ['./order-item.component.scss'],
})
export class OrderItemComponent {
  @Input() product!: OrderProduct;
  @Input() showRemove: boolean = false;
  @Input() isSelected: boolean = false;
  @Output() remove = new EventEmitter<OrderProduct>();

  onRemove() {
    this.remove.emit(this.product);
  }
}
