import { Component, inject, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { compress, decompress } from 'lz-string';
import { filter, fromEvent, merge } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AppStyleService } from './services/app-style.service';
import { StorageService } from './services/storage.service';
import { StoreService } from './services/store.service';

@Component({
	selector: 'app-root',
	styles: [''],
	template: `<router-outlet></router-outlet>
		<app-loading></app-loading>
		<a href="https://wa.me/{{ _ss.whatsappNumber$ | async | unformatPhoneNumber }}" *ngIf="_ss.hasWhatsappIcon$ | async" target="_blank" rel="noopener noreferrer">
			<img src="/assets/images/client-profile/whatsapp-icon.svg" class="whatsapp-icon" alt="image" [ngClass]="{ 'whatsapp-icon-moved': ['/branches-lookup'].includes(_router.url) }" />
		</a> `,
})
export class AppComponent implements OnInit {
	router$;
	historyChange$;

	_ss = inject(StoreService);
	_router = inject(Router);
	private _title = inject(Title);
	private _style = inject(AppStyleService);

	constructor(private _storage: StorageService) {}

	ngOnInit() {
		if (!this._ss.CustomerInformation && this._storage.doesKeyExistInStorage('CustomerInformation')) {
			const ls = this._storage.getAndParseCustomerInformation();

			if (ls) {
				this._ss.CustomerInformation = ls;
			}
		}

		this._style.handleInit();

		if (window.location.href.includes('test.')) {
			this._title.setTitle('Test Env');
		} else {
			this._title.setTitle(environment.production ? 'Mobility' : 'Localhost');
		}

		this.router$ = this._router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
			document.body.classList.remove('no-scroll');

			window.scrollTo(0, 0);

			this._ss.headerRelative = this._ss.headerAbsolute = this._ss.burgerMenuNoScroll = this._ss.burgerMenu = false;
		});

		const minute = 1000 * 60;

		const hour = minute * 60;

		setInterval(() => {
			if (!this._ss.CustomerInformation) return;

			if (this._ss.CustomerInformation.UpdateLogic === '2' || this._ss.CustomerInformation.UpdateLogic === '3') {
				this._ss.GetAllClients().subscribe(async res => {
					if (typeof res === 'string') return;

					await this._storage.storeLocalDBUpdate('AllClients', res.recordset);
				});
			}
		}, hour);

		setInterval(() => {
			if (!this._ss.CustomerInformation) return;

			if (this._ss.CustomerInformation.UpdateLogic === '2' || this._ss.CustomerInformation.UpdateLogic === '3') {
				this._ss.GetAllProducts().subscribe({
					next: async res => {
						if (typeof res === 'string') return;

						await this._storage.storeLocalDBUpdate('AllProducts', res.recordset);
					},
				});
			}
		}, hour + minute * 5);

		this._storage.getAndParseFromStorage('AllOrder').then(res => {
			if (!res) return;

			this._ss.allOpenOrders = res;

			console.log(this._ss.allOpenOrders);
		});
	}
}
