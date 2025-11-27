import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TextService } from '@services/text.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-warehouse-finish-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './warehouse-finish-header.component.html',
  styleUrls: ['./warehouse-finish-header.component.scss'],
})
export class WarehouseFinishHeaderComponent implements OnInit {
  textService = inject(TextService);
  location = inject(Location);
  ngOnInit(): void {
    return;
  }

  handleBackClick() {
    this.location.back();
  }
}
