import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, map, Subject, take } from 'rxjs';
import { icons } from 'src/app/Interfaces/assets';
import { LikutDialogDataInput } from 'src/app/Interfaces/likut';
import { ButtonTextPipe } from 'src/app/Pipes/button-text.pipe';
import { AllLikutWarehouseActions, LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { MenuButtonComponent } from '../menu-button/menu-button.component';
import { ReportDashboardItemInput } from '../report-dashboard-item/report-dashboard-item.component';
import { LikutWarehouseDialogComponent } from './likut-warehouse-dialog.component';

const buttonPaths = ['/reprint', '/delete', '/create', '/transfer', '/inventory-scan'] as const;
type ButtonPaths = typeof buttonPaths[number];

type ButtonItemInput = Omit<Omit<ReportDashboardItemInput, 'text'>, 'path'> & { path: ButtonPaths };

const defaultButton = { ignoreClick: true };

const buttonTypesAll: Record<AllLikutWarehouseActions, ButtonItemInput> = {
	reprint: {
		...defaultButton,
		icon: 'pallet-reprint',
		path: '/reprint',
	},
	palletSendOut: {
		...defaultButton,
		icon: 'pallet-send-out',
		path: '/delete',
	},
	palletCreate: {
		...defaultButton,
		icon: 'create-pallet',
		path: '/create',
	},
	palletTransfer: {
		...defaultButton,
		icon: 'pallet-transfer',
		path: '/transfer',
	},
	inventoryScan: {
		...defaultButton,
		icon: 'inventory-scan',
		path: '/inventory-scan',
	},
};

const pathToButtonAndTitleTextID: Record<ButtonPaths, { button: string; title: string }> = {
	'/reprint': { button: 'pallet-reprint-confirm-button', title: 'pallet-reprint-title' },
	'/delete': { button: 'pallet-send-out-confirm-button', title: 'pallet-send-out-title' },
	'/create': { button: 'create-pallet-confirm-button', title: 'create-pallet-title' },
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

	readonly buttonPaths = buttonPaths;
	buttonsUserShouldSee: ButtonItemInput[] = [];

	iconDictionary = icons;

	destroy$ = new Subject<void>();

	buttonsAndText = ButtonTextPipe.prototype.transform;

	ngOnInit(): void {
		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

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

			default:
				break;
		}

		this.dialog.open(LikutWarehouseDialogComponent, {
			direction: 'rtl',
			width: '95vw',
			maxWidth: '95vw',
			data,
		});
	}

	getMainClass(icon: keyof typeof this.iconDictionary) {
		return { ['report-dashboard__item_' + icon]: true };
	}

	navigateBack() {
		return history.back();
	}
}
