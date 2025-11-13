import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-warehouse-finish-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './warehouse-finish-header.component.html',
  styleUrls: ['./warehouse-finish-header.component.scss'],
})
export class WarehouseFinishHeaderComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {
    return;
  }
}
