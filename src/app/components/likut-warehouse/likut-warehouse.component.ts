import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BehaviorSubject, map, Subject, take } from 'rxjs';
import { icons } from 'src/app/Utility/assets';
import { LikutDialogDataInput } from 'src/app/Interfaces/likut';
import { ButtonTextPipe } from 'src/app/Pipes/button-text.pipe';
import { AllLikutWarehouseActions, LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { MenuButtonComponent } from '../menu-button/menu-button.component';
import { ReportDashboardItemInput } from '../report-dashboard-item/report-dashboard-item.component';
import { LikutWarehouseDialogComponent } from './likut-warehouse-dialog.component';
import { environment } from 'src/environments/environment';
import { StorageService } from '@services/storage.service';
import { UserService } from '@services/user.service';

const buttonPaths = ['/reprint', '/delete', '/create', '/create-warehouse-w', '/transfer', '/inventory-scan', '/pallet-info'] as const;
type ButtonPaths = typeof buttonPaths[number];

type ButtonItemInput = { path: ButtonPaths; icon: keyof typeof icons };

const buttonTypesAll: Record<AllLikutWarehouseActions, ButtonItemInput> = {
	reprint: {
		icon: 'pallet-reprint',
		path: '/reprint',
	},
	palletSendOut: {
		icon: 'pallet-send-out',
		path: '/delete',
	},
	palletCreate: {
		icon: 'create-pallet',
		path: '/create',
	},
	palletCreateWarehouseW: {
		icon: 'create-warehouse-w',
		path: '/create-warehouse-w',
	},
	palletInfo: {
		icon: 'pallet-info',
		path: '/pallet-info',
	},
	palletTransfer: {
		icon: 'pallet-transfer',
		path: '/transfer',
	},
	inventoryScan: {
		icon: 'inventory-scan',
		path: '/inventory-scan',
	},
};

const pathToButtonAndTitleTextID: Record<ButtonPaths, { button: string; title: string }> = {
	'/reprint': { button: 'pallet-reprint-confirm-button', title: 'pallet-reprint-title' },
	'/delete': { button: 'pallet-send-out-confirm-button', title: 'pallet-send-out-title' },
	'/create': { button: 'create-pallet-confirm-button', title: 'create-pallet-title' },
	'/create-warehouse-w': { button: 'create-pallet-confirm-button', title: 'create-pallet-title' },
	'/pallet-info': { button: 'pallet-info-confirm-button', title: 'pallet-info-title' },
	'/transfer': { button: 'pallet-transfer-confirm-button', title: 'pallet-transfer-title' },
	'/inventory-scan': { button: 'inventory-scan-confirm-button', title: 'inventory-scan-title' },
};

@Component({
	selector: 'app-likut-warehouse',
	templateUrl: './likut-warehouse.component.html',
	styleUrls: ['./likut-warehouse.component.scss'],
	standalone: true,
	imports: [MenuButtonComponent, CommonModule],
})
export class LikutWarehouseComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public _likutWarehouse: LikutWarehouseService, private dialog: MatDialog) {}
	private _user = inject(UserService);
	private _storage = inject(StorageService);

	readonly buttonPaths = buttonPaths;
	buttonsUserShouldSee: ButtonItemInput[] = [];

	iconDictionary = icons;

	destroy$ = new Subject<void>();

	buttonsAndText = ButtonTextPipe.prototype.transform;

	ngOnInit(): void {
		if (!this._user.updateUserAndRouteIfNotLoggedIn()) {
			return;
		}

		this._likutWarehouse.updateParameters();
		this._likutWarehouse.updateLocalData();
		const { actionsAvailable } = this._likutWarehouse;

		const buttonTypes = structuredClone(buttonTypesAll);

		this.buttonsUserShouldSee = Object.keys(actionsAvailable).reduce((p, c) => {
			if (actionsAvailable[c]) {
				p.push(buttonTypes[c]);
			}
			return p;
		}, [] as ButtonItemInput[]);
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleButtonClick(path: typeof this.buttonPaths[number]) {
		let data: LikutDialogDataInput = {
			buttonText: '',
			titleToDisplay: '',
			mode: 'reprint',
		};

		// get title from observable, but before the switch statement
		this._likutWarehouse.buttonsAndText$.pipe(take(1)).subscribe(val => {
			const titleToDisplay = this.buttonsAndText(val[pathToButtonAndTitleTextID[path].title]);
			const buttonText = this.buttonsAndText(val[pathToButtonAndTitleTextID[path].button]);
			data = { ...data, titleToDisplay, buttonText };
		});

		switch (path) {
			case '/reprint':
				data = {
					...data,
					mode: 'reprint',
				};
				break;
			case '/delete':
				data = {
					...data,
					mode: 'delete-sendPalletOut',
				};
				break;
			case '/create':
				data = {
					...data,
					mode: 'create-chooseProduct',
				};
				break;
			case '/create-warehouse-w':
				data = {
					...data,
					mode: 'create-w-chooseProduct',
				};
				break;
			case '/transfer':
				data = {
					...data,
					mode: 'transfer-chooseWarehouse',
				};
				break;
			case '/inventory-scan':
				data = {
					...data,
					mode: 'inventory-scan',
				};
				break;
			case '/pallet-info':
				data = {
					...data,
					mode: 'pallet-info-choosePallet',
				};
				break;

			default:
				break;
		}

		let disableClose = true;
		if (environment.development) {
			disableClose = false;
		}

		this.dialog.open(LikutWarehouseDialogComponent, {
			direction: 'rtl',
			width: '95vw',
			maxWidth: '95vw',
			data,
			disableClose,
		});
	}

	getMainClass(icon: keyof typeof this.iconDictionary) {
		return { ['report-dashboard__item_' + icon]: true };
	}

	navigateBack() {
		return history.back();
	}
}
