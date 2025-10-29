import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-warehouse',
  templateUrl: './warehouse.component.html',
  styleUrls: ['./warehouse.component.scss'],
  standalone: true,
})
export class WarehouseComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {
    console.log('WarehouseComponent ngOnInit');
  }
}
