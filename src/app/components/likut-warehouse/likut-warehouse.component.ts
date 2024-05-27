import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, map, Subject } from 'rxjs';
import { icons } from 'src/app/Interfaces/assets';
import { LikutDialogDataInput } from 'src/app/Interfaces/likut';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { ReportDashboardItemInput } from '../report-dashboard-item/report-dashboard-item.component';
import { LikutWarehouseDialogComponent } from './likut-warehouse-dialog.component';

const buttonPaths = ['/reprint', '/delete', '/create', '/transfer'] as const;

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
			icon: 'products',
			path: '/reprint',
			text: 'הדפסת תוויות',
			ignoreClick: true,
		},
		palletSendOut: {
			icon: 'products',
			path: '/delete',
			text: 'הוצאת משטח',
			ignoreClick: true,
		},
		palletCreate: {
			icon: 'products',
			path: '/create',
			text: 'משטח חדש',
			ignoreClick: true,
		},
		palletTransfer: {
			icon: 'products',
			path: '/transfer',
			text: 'העברת משטח',
			ignoreClick: true,
		},
	};
	// buttonsUserShoouldSee$ = this._likutWarehouse.actionsButtons$.pipe(
	// 	map( (actions) => {
	// 		actions.map( (action) => {
	// 			return this.buttonTypes[action];
	// 		})
	// 	})
	// )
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
		switch (path) {
			case '/reprint':
				data = {
					buttonText: 'שלח להדפסה',
					titleToDisplay: 'הדפסה חוזרת',
					mode: 'reprint',
				};
				break;
			case '/delete':
				data = {
					buttonText: 'הוצא',
					titleToDisplay: 'הוצאת משטח',
					mode: 'delete-sendPalletOut',
				};
				break;
			case '/create':
				data = {
					buttonText: 'המשך',
					titleToDisplay: 'בחר פריט',
					mode: 'create-chooseProduct',
				};
				break;
			case '/transfer':
				data = {
					buttonText: 'המשך',
					titleToDisplay: 'בחר מחסן',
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
