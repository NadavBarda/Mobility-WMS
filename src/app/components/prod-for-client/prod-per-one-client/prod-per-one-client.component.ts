import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { StoreService } from '@services/store.service';

@Component({
	selector: 'app-prod-per-one-client',
	templateUrl: './prod-per-one-client.component.html',
	styleUrls: ['./prod-per-one-client.component.scss'],
})
export class ProdPerOneClientComponent implements OnInit {
	constructor(private route: ActivatedRoute, private _ss: StoreService) {}
	clientId: string = '';
	products: [{ ProductId: string; ProductName: string; Active: number }];

	searchControl = new FormControl('');
	filteredProducts = [];

	ngOnInit(): void {
		this.clientId = this.route.snapshot.paramMap.get('clientId')!;
		this._ss.getProdPerOneAgent(this.clientId).subscribe(res => {
			this.products = res['recordset'];
			this.filteredProducts = [...this.products];
			console.log(res);
		});
		this.searchControl.valueChanges.subscribe(value => {
			const search = (value || '').toLowerCase().trim();
			this.filteredProducts = this.products.filter(user => user.ProductId.toLowerCase().includes(search) || user.ProductName.toLowerCase().includes(search));
		});
	}

	restart() {
		location.reload();
	}

	changeActive(change: boolean, product: any) {
		product.Active = change ? 1 : 0;
		const body = { ProductId: product.ProductId, Active: product.Active, ClientId: product.ClientId, MainClient: product.MainClient };
		console.log(body);
		this._ss.changeActiveProduct(body).subscribe(res => {
			console.log(res);
		});
	}

	handleBack() {
		window.history.back();
	}
}
