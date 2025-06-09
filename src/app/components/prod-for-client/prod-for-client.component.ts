import { Component, inject, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { StoreService } from '@services/store.service';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';

@Component({
	selector: 'app-prod-for-client',
	templateUrl: './prod-for-client.component.html',
	styleUrls: ['./prod-for-client.component.scss'],
})
export class ProdForClientComponent implements OnInit {
	constructor(private router: Router) {}

	_ss = inject(StoreService);

	searchControl = new FormControl('');
	filteredUsers = [];
	prodForAgent: [{ ClientId: string; ClientName: string }];

	ngOnInit(): void {
		this._ss.getProductForAgent(this._ss.AgentIdConnected).subscribe(res => {
			this.prodForAgent = res['recordset'];
			this.filteredUsers = [...this.prodForAgent];
		});
		this.searchControl.valueChanges.subscribe(value => {
			const search = (value || '').toLowerCase().trim();
			this.filteredUsers = this.prodForAgent.filter(user => user.ClientName.toLowerCase().includes(search) || user.ClientId.toLowerCase().includes(search));
		});
	}

	OneTeuda(clientId) {
		this.router.navigate(['/prod-per-one-client', clientId]);
	}

	handleBack() {
		window.history.back();
	}
}
