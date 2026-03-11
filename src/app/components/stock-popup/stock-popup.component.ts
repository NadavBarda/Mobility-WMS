import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stock-popup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-popup.component.html',
  styleUrls: ['./stock-popup.component.scss'],
})
export class StockPopupComponent {
  @Input() productName: string = '';
  @Input() stockArray: any[] = [];
  @Input() show: boolean = false;

  @Output() readonly closePopupRequested = new EventEmitter<void>();

  onClose() {
    this.closePopupRequested.emit();
  }
}
