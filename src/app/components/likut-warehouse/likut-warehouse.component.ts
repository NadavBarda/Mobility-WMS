import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, map, Subject, take } from 'rxjs';
import { icons } from 'src/app/Interfaces/assets';
import { LikutDialogDataInput } from 'src/app/Interfaces/likut';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { ReportDashboardItemInput } from '../report-dashboard-item/report-dashboard-item.component';
import { LikutWarehouseDialogComponent } from './likut-warehouse-dialog.component';

const buttonPaths = ['/reprint', '/delete', '/create', '/transfer'] as const;

// const iconsForWarehouse = ['create-pallet', 'products'] as const;

type ButtonItemInput = Omit<ReportDashboardItemInput, 'path'> & { path: typeof buttonPaths[number] };

@Component({
	selector: 'app-likut-warehouse',
	templateUrl: './likut-warehouse.component.html',
	styleUrls: ['./likut-warehouse.component.scss'],
})
export class LikutWarehouseComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public _likutWarehouse: LikutWarehouseService, private dialog: MatDialog, private _loading: LoadingService) {}

	readonly buttonPaths = buttonPaths;

	buttonTypes: Record<keyof typeof this._likutWarehouse.actionsAvailable, ButtonItemInput> = {
		reprint: {
			icon: 'pallet-reprint',
			path: '/reprint',
			text: 'הדפסת תוויות',
			ignoreClick: true,
		},
		palletSendOut: {
			icon: 'pallet-send-out',
			path: '/delete',
			text: 'הוצאת משטח',
			ignoreClick: true,
		},
		palletCreate: {
			icon: 'create-pallet',
			path: '/create',
			text: 'משטח חדש',
			ignoreClick: true,
		},
		palletTransfer: {
			icon: 'pallet-transfer',
			path: '/transfer',
			text: 'העברת משטח',
			ignoreClick: true,
		},
	};
	buttonsUserShoouldSee: ButtonItemInput[] = [];

	iconDictionary = icons;

	destroy$ = new Subject<void>();

	ngOnInit(): void {
		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		this._likutWarehouse.updateParameters();
		this._likutWarehouse.updateLocalData();
		const { actionsAvailable } = this._likutWarehouse;

		this.buttonsUserShoouldSee = Object.keys(actionsAvailable).reduce((p, c) => {
			if (actionsAvailable[c]) {
				p.push(this.buttonTypes[c]);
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

		const pathToTitleTextID = {
			'/reprint': 'pallet-reprint-title',
			'/delete': 'pallet-send-out-title',
			'/create': 'create-pallet-title',
			'/transfer': 'pallet-transfer-title',
		};

		const pathToButtonText = {
			'/reprint': 'pallet-reprint-confirm-button',
			'/delete': 'pallet-send-out-confirm-button',
			'/create': 'create-pallet-confirm-button',
			'/transfer': 'pallet-transfer-confirm-button',
		};

		// get title from observable, but before the switch statement
		this._likutWarehouse.buttonsAndText$.pipe(take(1)).subscribe(val => {
			data = { ...data, titleToDisplay: val[pathToTitleTextID[path]].main, buttonText: val[pathToButtonText[path]].main };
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

	handleOpenReprintDialog() {}

	getMainClass(icon: keyof typeof this.iconDictionary) {
		return { ['report-dashboard__item_' + icon]: true };
	}

	getStyle() {
		// if (this.maxWidth) return { 'max-width': `${this.maxWidth}px` };
		return null;
	}
	navigateBack() {
		return history.back();
	}
}
