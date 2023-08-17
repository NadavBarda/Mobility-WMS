import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { BehaviorSubject, Observable, Subject, Subscription } from 'rxjs';
import { OnlineStatusService } from 'src/app/services/online-status.service';
import { MatDialog } from '@angular/material/dialog';
import { Time, UtilService } from 'src/app/services/util.service';
import { SafeResourceUrl } from '@angular/platform-browser';
import { LikutService } from 'src/app/services/likut.service';
import SignaturePad from 'signature_pad';
import { LikutFinishBodyNewRoutes, LikutStatus } from 'src/app/Interfaces/likut';
import { TextService } from 'src/app/services/text.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { TruckLoadingFinishBody } from 'src/app/Interfaces/truck-loading';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { TruckDistributionFinishBody } from 'src/app/Interfaces/truck-distribution';

@Component({
	selector: 'app-likut-finish',
	templateUrl: './likut-finish.component.html',
	styleUrls: ['./likut-finish.component.scss'],
})
export class LikutFinishComponent implements OnInit, OnDestroy, AfterViewInit {
	constructor(
		private _router: Router,
		private _fb: FormBuilder,
		public _ss: StoreService,
		public _online: OnlineStatusService,
		public _likut: LikutService,
		public _text: TextService,
		public _truckLoading: TruckLoadingService,
		public _truckDistribution: TruckDistributionService,
		private _util: UtilService,
	) {}

	clientName = '';

	totalQuantities = 0;
	totalLinesProducts = 0;

	windowWidth = innerWidth;

	taskStatus = '0';

	orderProcess = false;

	online = false;

	isSendingOrder = false;

	//! Changed date is necessary for SQL. doesn't know how to deal with datetime. check .ReadmeMD file note
	Date = new Date(new Date().getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds);

	form = this._fb.nonNullable.group({
		name: [''],
		remarks: [''],
		deliveryLine: [''],
	});

	long = '0';

	alt = '0';

	destroy$ = new Subject<void>();

	location:
		| string
		| {
				latitude: number;
				longitude: number;
		  } = '';
	position: GeolocationPosition | null = null;
	toggle = false;
	currentPositionUrl: SafeResourceUrl | null = null;
	watchSubscription: Subscription | null = null;
	error: GeolocationPositionError | null = null;

	signaturePad: SignaturePad | undefined;

	worksInSinglesQuantity = this._ss.CustomerInformation.LikutType === '1' || this._ss.CustomerInformation.LikutType === '0';
	worksInPackQuantity = this._ss.CustomerInformation.LikutType === '2' || this._ss.CustomerInformation.LikutType === '0';

	isLikut = location.pathname.includes('likut');
	isTruckLoading = location.pathname.includes('truck-loading');
	isTruckDistribution = location.pathname.includes('truck-distribution');

	LoadID = new Date().getTime() + '000' + this._ss.AgentIdConnected;

	isMismatchedQuantityPopupOpen$ = new BehaviorSubject(false);

	async ngOnInit() {
		// if (!this._likut.likutOpened?.length ) {
		// 	return history.back();
		// }

		this._truckLoading.refreshAllAdminTypes();
		this._likut.refreshAllAdminTypes();

		this.online = window.navigator.onLine;

		this.handlePopulateInfo();

		window.scrollTo(0, 0);
	}

	ngAfterViewInit(): void {
		const canvas = document.querySelector('canvas');

		if (!canvas) return;

		this.signaturePad = new SignaturePad(canvas);

		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.strokeStyle = '#BADA55';
		ctx.lineJoin = 'round';
		ctx.lineCap = 'round';
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	async handlePopulateInfo() {
		if (this.isTruckLoading) {
			this.totalQuantities = this._truckLoading.truckLoadOpened.sub.reduce((p, c) => p + +(c.Quantity || 0) + +(c.PackQTY || 0), 0);
			this.totalLinesProducts = this._truckLoading.truckLoadOpened.sub.length;
			this.clientName = this._truckLoading.truckLoadOpened.task.clientName;
			this.taskStatus = this._truckLoading.truckLoadOpened.task.status;

			try {
				if (!this._truckLoading.deliveryLineChosen.UserID) {
					return await new Promise<void>((resolve, reject) => {
						this.pipeADestroyer(this._truckLoading.getDeliveryLinesList()).subscribe({
							next: async res => {
								if (typeof res === 'string' || !res.recordset.length) {
									return reject();
								}

								if (this._truckLoading.isBothMaamisAndNahag) {
									const haluka = res.recordset.find(line => line.UserID === this._ss.AgentIdConnected);
									if (!haluka) {
										return reject();
									}
									this._truckLoading.deliveryLineChosen = haluka;
									return;
								}

								this._truckLoading.truckDeliveryLines$.next(res.recordset);
								resolve();
							},
							error: () => {
								reject();
							},
						});
					});
				}
			} catch (err) {
				alert(this._text.store.taskConnectionError);
				history.back();
			}
			return;
		}

		if (this.isTruckDistribution) {
			const { sub, task } = this._truckDistribution.truckDistributionOpened;
			this.totalQuantities = sub.reduce((p, c) => p + +(c.Quantity || 0) + +(c.PackQTY || 0), 0);
			this.totalLinesProducts = sub.length;
			this.clientName = task.clientName;
			this.taskStatus = task.status;
			return;
		}

		this.totalQuantities = this._likut.likutOpenedNewRoutesState.sub.reduce((p, c) => p + +(c.LikutQty || 0) + +(c.LikutPackQty || 0), 0);
		this.totalLinesProducts = this._likut.likutOpenedNewRoutesState.sub.length;
		this.clientName = this._likut.likutOpenedNewRoutesState.task.clientName;
		this.taskStatus = this._likut.likutOpenedNewRoutesState.task.status;
	}

	BackToProducts() {
		history.back();
	}

	decideWhichMethodToUseForSend() {
		if (this.isSendingOrder) return;

		if (this.isLikut) {
			this.sendLikutNewRoutes();
			return;
		}

		this.sendTruckLoadingTask();
	}

	sendLikutNewRoutes() {
		if (!this.checkIfAnyQuantityIsMismatched('likut')) {
			this.isMismatchedQuantityPopupOpen$.next(true);
			return;
		}

		this.isMismatchedQuantityPopupOpen$.next(false);

		this.isSendingOrder = true;
		const { name, remarks } = this.form.value;

		const isMelaket = this._likut.isMelaketAgent;
		const isChecker = this._likut.isCheckerAgent;

		if (!this.signaturePad) return;

		let body: LikutFinishBodyNewRoutes[];

		const teudotArray = Object.values(this._likut.likutOpenedNewRoutesState.sub);

		body = teudotArray.map(likut => ({
			table: 'sub',
			TeudaNum: likut.TeudaNum,
			TeudaType: likut.TeudaType,
			ProductId: likut.ProductId,
			LStatus: String(Number(this.taskStatus) + 1),
			LikutPackQty: likut.LikutPackQty || 0,
			LikutQty: likut.LikutQty || 0,
		}));

		const QuantitiesMatch = !teudotArray.some(teuda => teuda.TeudaQuantity !== teuda.LikutQty || teuda.TeudaPackQuantity !== teuda.LikutPackQty);

		const taskBody: LikutFinishBodyNewRoutes[] = Object.values(this._likut.likutOpenedNewRoutesState.task.teudot).map(([task]) => ({
			table: 'main',
			TeudaNum: task.TeudaNum,
			TeudaType: task.TeudaType,
			MelaketName: isMelaket ? name || this._ss.UserNameConnected : task.MelaketName,
			CheckerName: isChecker ? name || this._ss.UserNameConnected : '',
			LikutSignature: isMelaket ? this.signaturePad.toDataURL() : task.LikutSignature || '',
			CheckerSignature: isChecker ? this.signaturePad.toDataURL() : '',
			LikutCheckDate: isChecker ? new Date(new Date().getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds).toISOString() : '',
			LikutDate: isMelaket
				? new Date(new Date().getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds).toISOString()
				: task.LikutDate || new Date(new Date().getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds).toISOString(),
			MelaketRemark: isMelaket ? remarks : task.MelaketRemark,
			CheckerRemark: isChecker ? remarks : '',
			LikutStatus: String(Number(this.taskStatus) + 1) as LikutStatus,
			QuantitiesMatch,
		}));

		this._ss.finishAndSendLikutNewRoute(body.concat(taskBody)).subscribe({
			next: res => {
				this.isSendingOrder = false;
				if (typeof res === 'string') {
					alert(this._text.store.couldntPatch);
					return;
				}
				this._likut.resetLikutState();
				this.orderProcess = true;
			},
			error: () => {
				alert(this._text.store.couldntPatch);
				this.isSendingOrder = false;
			},
		});
	}

	checkIfAnyQuantityIsMismatched(mode: 'likut' | 'truck-loading'): boolean {
		if (this.isMismatchedQuantityPopupOpen$.value) return true;
		if (mode === 'likut') {
			if (this.worksInSinglesQuantity) {
				const isOneSubQuantityNotEqual = this._likut.likutOpenedNewRoutesState.sub.some(sub => (sub.LikutQty || 0) !== sub.TeudaQuantity);
				if (isOneSubQuantityNotEqual) return false;
			}

			if (this.worksInPackQuantity) {
				const isOneSubQuantityNotEqual = this._likut.likutOpenedNewRoutesState.sub.some(sub => (sub.LikutPackQty || 0) !== sub.TeudaPackQuantity);
				if (isOneSubQuantityNotEqual) return false;
			}
			return true;
		}

		// TODO need to implement truck-loading
		return true;
	}

	sendTruckLoadingTask() {
		const { remarks } = this.form.value;

		if (!this.signaturePad) return;

		if (!this.form.controls.deliveryLine.value && !this._truckLoading.deliveryLineChosen.UserID) {
			alert('אנא בחר קו חלוקה');
			return;
		}

		this.isSendingOrder = true;
		let body: TruckLoadingFinishBody[];

		const teudotArray = Object.values(this._truckLoading.truckLoadOpened.sub);

		body = teudotArray.map(task => ({
			table: 'sub',
			DocNum: task.DocNum,
			ProductID: task.ProductID,
			LoadingStatus: String(Number(this.taskStatus) + 1),
		}));

		const haluka = this._truckLoading.deliveryLineChosen.UserID || this._truckLoading.truckDeliveryLines$.value.find(line => line.UserID === this.form.controls.deliveryLine.value).UserID;

		const taskBody: TruckLoadingFinishBody[] = Object.values(this._truckLoading.truckLoadOpened.task.teudot).map(task => ({
			table: 'main',
			DocNum: task.DocNum,
			DocID: task.DocID,
			Comment: remarks,
			Haluka: haluka,
			ImageName: this.image ? `${this.LoadID}.jpg` : '',
			SignatureString: this.signaturePad.toDataURL(),
			LoadDate: new Date(new Date().getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds).toISOString(),
			LoadingStatus: String(Number(this.taskStatus) + 1) as LikutStatus,
			LoadID: this.LoadID,
		}));

		this._truckLoading.finishTruckLoadingTask(body.concat(taskBody)).subscribe({
			next: res => {
				this.isSendingOrder = false;
				if (typeof res === 'string') {
					alert(this._text.store.couldntPatch);
					return;
				}
				this._truckLoading.resetTruckLoadingState();
				this.orderProcess = true;
			},
			error: () => {
				alert(this._text.store.couldntPatch);
				this.isSendingOrder = false;
			},
		});
	}
	sendTruckDistributionTask() {
		const { remarks } = this.form.value;

		if (!this.signaturePad) return;

		// if (!this.form.controls.deliveryLine.value && !this._truckLoading.deliveryLineChosen.UserID) {
		// 	alert('אנא בחר קו חלוקה');
		// 	return;
		// }

		this.isSendingOrder = true;
		let body: TruckDistributionFinishBody[];

		const teudotArray = Object.values(this._truckDistribution.truckDistributionOpened.sub);

		body = teudotArray.map(task => ({
			table: 'sub',
			DocNum: task.DocNum,
			ProductID: task.ProductID,
			PODStatus: String(Number(this.taskStatus) + 1),
			PODQuantity: task.PODQuantity,
			PODPackQTY: task.PODPackQTY,
		}));

		const haluka = this._truckLoading.deliveryLineChosen.UserID || this._truckLoading.truckDeliveryLines$.value.find(line => line.UserID === this.form.controls.deliveryLine.value).UserID;

		const taskBody: TruckDistributionFinishBody[] = Object.values(this._truckLoading.truckLoadOpened.task.teudot).map(task => ({
			table: 'main',
			DocNum: task.DocNum,
			DocID: task.DocID,
			Comment: remarks,
			Haluka: haluka,
			ImageName: this.image ? `${this.LoadID}.jpg` : '',
			SignatureString: this.signaturePad.toDataURL(),
			PODDate: new Date(new Date().getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds).toISOString(),
			PODStatus: String(Number(this.taskStatus) + 1) as LikutStatus,
			PODID: this.LoadID,
		}));

		this._truckDistribution.finishTruckDistributionTask(body.concat(taskBody)).subscribe({
			next: res => {
				this.isSendingOrder = false;
				if (typeof res === 'string') {
					alert(this._text.store.couldntPatch);
					return;
				}
				this._truckLoading.resetTruckLoadingState();
				this.orderProcess = true;
			},
			error: () => {
				alert(this._text.store.couldntPatch);
				this.isSendingOrder = false;
			},
		});
	}

	image: File;

	async setImage(event) {
		const input = event.target as HTMLInputElement;
		input.classList.remove('error');
		input.classList.add('uploading');
		const file = new File(event.target.files, `${this.LoadID}.jpg`, { type: event.target.files[0].type });
		console.log('await');
		const bool = await this._truckLoading.handleFileUpload(file);
		console.log('bool', bool);
		if (bool) {
			this.image = file;
		} else {
			input.classList.add('error');
		}

		input.classList.remove('uploading');
	}

	backToLikutClients() {
		let pathname = this.isTruckLoading ? 'truck-loading' : 'likut';
		this._router.navigate([pathname, 'clients']);
	}

	pipeADestroyer<T>(storeServiceMethod: Observable<T>) {
		return this._util.pipeASubjectDestoryer(storeServiceMethod, this.destroy$);
	}
}
