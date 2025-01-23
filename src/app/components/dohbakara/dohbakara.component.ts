import { Component, OnInit, HostListener, Inject, inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { StorageService } from 'src/app/services/storage.service';

@Component({
	selector: 'app-dohbakara',
	templateUrl: './dohbakara.component.html',
	styleUrls: ['./dohbakara.component.scss'],
})
export class DohbakaraComponent implements OnInit {
	private _ss = inject(StoreService);
	private router = inject(Router);

	constructor(private _storage: StorageService) {}

	ngOnInit() {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (this._storage.doesKeyExistInStorage('CustomerInformation')) {
				this._ss.CustomerInformation = this._storage.getAndParseCustomerInformation();
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
	}

	public MoveToDohotMotzarim() {
		this.router.navigate(['dohot-motzarim']);
	}

	//=====================================================================================================================================================================================================================================================================>
	//=====================================================================================================================================================================================================================================================================>

	toogleInput = false;
	showFilterPopup = false;
	searchActive = false;
	showHideFilterPopup(value): void {
		this.showFilterPopup = value;
	}

	searchFocus(value): void {
		this.searchActive = value;
	}
}
