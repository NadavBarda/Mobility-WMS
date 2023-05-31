import { Component, OnInit } from '@angular/core';
import { DateAdapter } from '@angular/material/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { compress, decompress } from 'lz-string';
import { filter, fromEvent, merge } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IndexedDBService } from './services/indexed-db.service';
import { OnlineStatusService } from './services/online-status.service';
import { StoreService } from './services/store.service';

@Component({
	selector: 'app-root',
	styles: [''],
	template: `<router-outlet></router-outlet>
		<app-loading></app-loading>
		<a href="https://wa.me/{{ _ss.whatsappNumber$ | async | unformatPhoneNumber }}" *ngIf="_ss.hasWhatsappIcon$ | async" target="_blank" rel="noopener noreferrer">
			<img src="/assets/images/client-profile/whatsapp-icon.svg" class="whatsapp-icon" alt="image" [ngClass]="{ 'whatsapp-icon-moved': ['/clients', '/branches-lookup'].includes(_router.url) }" />
		</a> `,
})
export class AppComponent implements OnInit {
	router$;
	historyChange$;

	constructor(private _title: Title, public _ss: StoreService, public _router: Router, private _idb: IndexedDBService) {}

	async ngOnInit() {
		if (!this._ss.CustomerInformation) {
			const ls = await this._idb.getAllFromTable('customerInformation');

			if (ls) {
				this._ss.CustomerInformation = ls;
			}
		}

		if (this._ss.CustomerInformation?.MainColor && this._ss.CustomerInformation.MainColor !== '#f65944') {
			const root: HTMLElement = document.querySelector(':root');

			if (root) {
				root.style.setProperty('--main-color', this._ss.CustomerInformation.MainColor);
				root.style.setProperty('--main-color-alpha', this._ss.CustomerInformation.MainColor + '70');
			}
		}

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

		setInterval(async () => {
			if (!this._ss.CustomerInformation) return;

			if (this._ss.CustomerInformation.UpdateLogic === '2' || this._ss.CustomerInformation.UpdateLogic === '3') {
				this._ss.GetAllClients().subscribe(async (res: any) => {
					if (typeof res === 'string' || !res.recordset?.length) return;

					await this._idb.clearAndSaveNewSQLResponse('allClients', res.recordset);
				});
			}
		}, hour);

		setInterval(() => {
			if (!this._ss.CustomerInformation) return;

			if (this._ss.CustomerInformation.UpdateLogic === '2' || this._ss.CustomerInformation.UpdateLogic === '3') {
				this._ss.GetAllProducts().subscribe({
					next: async res => {
						if (typeof res === 'string' || !res.recordset?.length) return;

						await this._idb.clearAndSaveNewSQLResponse('allProducts', res.recordset);
					},
				});
			}
		}, hour + minute * 5);
	}
}
