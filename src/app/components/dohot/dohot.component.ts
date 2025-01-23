import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BaseComponent } from '../base-component/base.component';
import { AllClients } from 'src/app/Interfaces/SQL-morning-responses';
import { icons } from 'src/app/Utility/assets';
import { LOGO_TO_DISPLAY } from 'src/startup';
import { UserService } from 'src/app/services/user.service';
import { environment } from 'src/environments/environment';
import { MismachimService } from 'src/app/services/mismachim.service';

type Icons = keyof typeof icons;

@Component({
	selector: 'app-dohot',
	templateUrl: './dohot.component.html',
	styleUrls: ['./dohot.component.scss'],
})
export class DohotComponent extends BaseComponent implements OnInit {
	_user = inject(UserService);
	private _router = inject(Router);
	private _mismachim = inject(MismachimService);
	constructor() {
		super();
	}

	public Loading = false;
	public Status;
	public Date = new Date();
	public Admin;
	history = history;

	isB2B = location.href.includes('b2b');

	isB2BL = false;
	isB2BLM = false;
	isActualAdmin = this._user.isAdmin$.value;

	client = null;

	logo = LOGO_TO_DISPLAY;

	canSeeB2BOrders = false;
	canSeeClientDocuments = false;

	normalDohotItems: { text: string; icon: Icons; path: string }[] = [
		{ icon: 'products', text: 'מוצרים', path: 'dohot-motzarim' },
		{ icon: 'performence', text: 'ביצועים', path: 'dohot-bizoim' },
		{ icon: 'customers', text: 'לקוחות', path: 'dohot-lekohot' },
		{ icon: 'certificates', text: 'תעודות', path: 'dohot-teudot' },
	];

	readonly adminItem = { icon: 'performence', text: 'דף מנהל', path: 'admin' } as const;
	readonly agentSeeDashboardItem = { icon: 'performence', text: 'תמונת מצב', path: 'mobilitydashbord' } as const;
	readonly b2bItems: { text: string; icon: 'products'; path: string }[] = [{ text: 'חובות', path: 'dohot-b2b', icon: 'products' }];

	async ngOnInit() {
		if (this.isB2B) {
			const ls = await this._storage.getAndParseFromStorage('AllClients');

			if (ls) {
				const allClients = ls;

				const client = allClients.find(client => client.ClientId === this._ss.AgentIdConnected);

				this.client = client || allClients[0];
			}
		}

		this.normalDohotItems = this.normalDohotItems.filter(item => !this._ss.blockPaths[item.path]);

		this._mismachim.allMismachimClient = [];

		this._ss.isMovingToDohot &&= false;

		this.Admin = this._storage.getAndParseFromLocalstorage('Admin', { parseJSON: false });

		if (this.Admin && this.Admin.includes('b2b')) {
			if (!this.isB2B) {
				this._router.navigate(['dohot-b2b'], { replaceUrl: true });
			}

			this.isB2BL = this.Admin === 'b2bL';
			this.isB2BLM = this.Admin === 'b2bLM';

			this.canSeeClientDocuments = this._ss.CustomerInformation.B2BCanSeeMismachim === '1';
			this.canSeeB2BOrders = this._ss.CustomerInformation.B2BOptions === '2';
		}

		if (!this._storage.doesKeyExistInStorage('AgentId')) {
			this._router.navigate(['clients']);
			return;
		}

		window.scrollTo(0, 0);

		this._storage
			.getAndParseFromStorage('AllProducts')
			.then(res => {
				if (res) {
					return;
				}

				this.Loading = true;
				setTimeout(() => {
					this.Status = '...מוריד נתונים';

					this._ss.GetAllProducts().subscribe({
						next: async res => {
							if (typeof res === 'string') {
								alert('ישנה תקלת תקשורת, אנא נסו שנית  מאוחר יותר');
								this._router.navigate(['home'], { replaceUrl: true });
								return;
							}

							await this._storage.storeLocalDBUpdate('AllProducts', res.recordset);
							await this._storage.storeLocalDBUpdate('lastupdate', this.Date.toISOString());
							this.Status = '...מבצע שמירה מקומית';
							setTimeout(() => {
								this.Loading = false;
							}, 4000);
						},
						error: () => {
							alert('ישנה תקלת תקשורת, אנא נסו שנית  מאוחר יותר');
							this._router.navigate(['home'], { replaceUrl: true });
						},
					});
				}, 500);
			})
			.catch(() => {
				alert('ישנה תקלה בקבלת נתונים, אנא נסה שנית מאוחר יותר');
				this._router.navigate(['home'], { replaceUrl: true });
			});
	}

	handleNavigation(route: 'debts' | 'branches' | 'dashboard' | 'mismachim') {
		if (route === 'branches') {
			this._router.navigate(['branches-lookup']);
			return;
		}
		if (route === 'dashboard') {
			this._router.navigate(['mobilitydashbord-B2B-autolux']);
			return;
		}

		if (!this.client) {
			alert('ישנה בעיה בקבלת נתוני לקוח, אנא נסה שנית מאוחר יותר');
			return;
		}

		this._ss.OneClientInfo = this.client;
		if (route === 'mismachim') {
			this._router.navigate(['mismachim']);
			return;
		}
		this._ss.AutoMoveHovot = 1;

		this._router.navigate(['client-card']);
	}

	public MoveToClients() {
		this._router.navigate(['clients']);
	}

	public BackToHome() {
		if (this._ss.FromProductsToDohot === true) {
			this._router.navigate(['products']);
		} else {
			this._router.navigate(['home']);
		}
	}

	public MoveToDohotDinamicAgent() {
		this._router.navigate(['dohot-dinamic-agent']);
	}

	public MoveToAdmin() {
		this._router.navigate(['admin']);
	}

	clearState() {
		this._ss.SaveTeudotDohot = null;
	}
}
