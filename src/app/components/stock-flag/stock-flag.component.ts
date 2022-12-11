import { Component, Input, OnInit } from '@angular/core';
import { Product } from 'src/app/Interfaces/product';
import { StoreService } from 'src/app/services/store.service';

@Component({
  selector: 'app-stock-flag',
  templateUrl: './stock-flag.component.html',
  styleUrls: ['./stock-flag.component.css']
})
export class StockFlagComponent implements OnInit {

  @Input() product: Product;
  @Input() Stock: number;
  @Input() ShowMlay: boolean = false;

  constructor(public _ss:StoreService) { }

  ngOnInit(): void {
  }

}
