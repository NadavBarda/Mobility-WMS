import { Component, inject, OnInit } from '@angular/core';
import { StoreService } from '@services/store.service';

@Component({
	selector: 'app-prod-for-client',
	templateUrl: './prod-for-client.component.html',
	styleUrls: ['./prod-for-client.component.scss'],
})
export class ProdForClientComponent implements OnInit {
	constructor() {}

	_ss = inject(StoreService);

	ngOnInit(): void {
		console.log(this._ss.AgentIdConnected);
	}

	handleBack() {
		window.history.back();
	}
}
