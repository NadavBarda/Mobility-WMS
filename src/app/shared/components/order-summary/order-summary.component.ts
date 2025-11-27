import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LikutService } from '@services/likut.service';
import { OrderSummaryPair } from '@interfaces/likut';

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-summary.component.html',
  styleUrls: ['./order-summary.component.scss'],
})
export class OrderSummaryComponent {
  @Input() teudaName: string;
  @Input() referenceNumber: string | null;
  @Input() orderSummaryPair: OrderSummaryPair[] = null;

  private likutService = inject(LikutService);
  public clientName = this.likutService.likutWarehouseMove.main.clientName;

  trackByFn(_index: number, item: OrderSummaryPair): string {
    return item.key;
  }
}
