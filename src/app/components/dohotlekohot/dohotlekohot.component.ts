import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { compress, decompress } from 'lz-string';
import { BaseComponent } from '../base-component/base.component';
import { environment } from 'src/environments/environment';

@Component({
	selector: 'app-dohotlekohot',
	templateUrl: './dohotlekohot.component.html',
	styleUrls: ['./dohotlekohot.component.scss'],
})
export class DohotlekohotComponent extends BaseComponent implements OnInit {
	constructor(public override _ss: StoreService, public router: Router) {
		super(_ss);
	}

	ngOnInit(): void {
		window.scrollTo(0, 0);

		this._ss.OneClientInfo = null;
		this._ss.OneClientInfoDebt = null;
		this._ss.DocTypeName = null;
		this._ss.DocType = null;
		this._ss.AllOrdersDetailsClient = null;
		this._ss.SpecPriceSs = null;
		this._ss.VCust = null;
		this._ss.BackFromClientCard = false;
		this._ss.FromProductsToDohot = false;
		this._ss.MivzaA = null;
		this._ss.HearaNewOrder1 = '';
		this._ss.HearaNewOrder2 = '';
		this._ss.HearaNewOrder3 = '';
		this._ss.HearaNewOrder4 = '';
		this._ss.HearotHeadForTeuda = null;
	}

	public MoveToClients() {
		this.router.navigate(['clients']);
	}

	public BackToHome() {
		this.router.navigate(['home']);
	}

	public BackToDohot() {
		history.back();
	}
}
