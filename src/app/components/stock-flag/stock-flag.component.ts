import { Component, Input, OnInit } from '@angular/core';
import { Product } from 'src/app/Interfaces/product';
import { StoreService } from 'src/app/services/store.service';

@Component({
	selector: 'app-stock-flag',
	templateUrl: './stock-flag.component.html',
	styleUrls: ['./stock-flag.component.scss'],
})

// implements OnInit
export class StockFlagComponent {
	@Input() product: Product;
	@Input() Stock: number;
	@Input() ShowMlay: boolean = false;
	@Input() Admin: 'b2b' | 'b2bL' | 'b2bLM' | 'simple' | 'true' | 'false' | null;
	@Input() showArrivalDate: boolean = true;
	@Input() isB2BLeasing = false;
	@Input() isMoveStockInline = false;

	windowWidth = window.innerWidth;

	constructor(public _ss: StoreService) {}

	// ngOnInit(): void {}
}
