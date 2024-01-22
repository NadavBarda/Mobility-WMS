import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { BehaviorSubject, map, Observable, Subject } from 'rxjs';
import { RallyanceReclamationRekStatuses } from 'src/app/Interfaces/reclamations';
import { TruckDistributionFinishBody } from 'src/app/Interfaces/truck-distribution';
import { LikutService } from 'src/app/services/likut.service';
import { OnlineStatusService } from 'src/app/services/online-status.service';
import { ReclamationService } from 'src/app/services/reclamation.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { UtilService, Time } from 'src/app/services/util.service';
@Component({
	selector: 'app-reclamation-finish',
	templateUrl: './reclamation-finish.component.html',
	styleUrls: ['./reclamation-finish.component.scss'],
})
export class ReclamationFinishComponent implements OnInit, OnDestroy, AfterViewInit {
	constructor(
		private _fb: FormBuilder,
		public _ss: StoreService,
		public _online: OnlineStatusService,
		public _likut: LikutService,
		public _text: TextService,
		public _truckLoading: TruckLoadingService,
		public _truckDistribution: TruckDistributionService,
		private _util: UtilService,
		public _reclamation: ReclamationService,
	) {}

	windowWidth = innerWidth;

	orderProcess = false;

	online = false;

	isSendingOrder = false;

	//! Changed date is necessary for SQL. doesn't know how to deal with datetime. check .ReadmeMD file note
	Date = new Date(new Date().getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds);

	form = this._fb.nonNullable.group({
		name: [''],
		remarks: [''],
		deliveryLine: [''],
		extras: this._fb.array([]),
	});

	destroy$ = new Subject<void>();
	imageArray = new Array(this._truckLoading.howManyPicturesCanAttach).fill(1).map((_, i) => i + 1);

	@ViewChild('imageInput') imageInput: ElementRef<HTMLInputElement>;

	selectedTask$ = this._reclamation.selectedTask$;
	rekID$ = this.selectedTask$.pipe(map(task => task?.RekID));
	clientName$ = this.selectedTask$.pipe(map(task => task?.Client_Name));
	productID$ = this.selectedTask$.pipe(map(task => task?.ProductId));
	productName$ = this.selectedTask$.pipe(map(() => 'product_name'));
	// productName$ = this.selectedTask$.pipe(map(task => task?.ProductName));
	sugTakala$ = this.selectedTask$.pipe(map(task => task?.SugTakala));
	agentRemark$ = this.selectedTask$.pipe(map(task => task?.AgentRemark));

	statusesEnum = this._reclamation.rallyanceReclamationRekStatusesDictionary;

	taskRekStatus$ = new BehaviorSubject<typeof RallyanceReclamationRekStatuses[number]>(this.statusesEnum.noStatus);
	isTaskPopupOpen$ = this.taskRekStatus$.pipe(map(status => status !== this.statusesEnum.noStatus));
	taskPopupTitle$ = this.taskRekStatus$.pipe(
		map(status => {
			switch (status) {
				case '1':
					return 'לא מאושר';
				case '2':
					return 'מאושר';
				case '3':
					return 'נשלח לתביעה';
				default:
					return '';
			}
		}),
	);

	taskPopupForApproved$ = this.taskRekStatus$.pipe(map(status => status === this.statusesEnum.approved));
	taskPopupForNotApproved$ = this.taskRekStatus$.pipe(map(status => status === this.statusesEnum.notApproved));
	taskPopupForSentForClaim$ = this.taskRekStatus$.pipe(map(status => status === this.statusesEnum.sentForClaim));

	ngOnInit() {
		window.scrollTo(0, 0);
	}

	ngAfterViewInit(): void {
		console.log('view init');
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	async handlePopulateInfo() {}

	BackToProducts() {
		history.back();
	}

	handleSaveOrBackButton() {
		this.BackToProducts();
	}

	handleSaveButton() {
		this.BackToProducts();
	}

	decideWhichMethodToUseForSend() {
		if (this.isSendingOrder) return;

		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}

		this.sendTruckDistributionTask();
	}

	sendTruckDistributionTask() {
		const { remarks } = this.form.value;

		// if (!this.signaturePad) return;

		this.isSendingOrder = true;
		let body: TruckDistributionFinishBody[];

		const teudotArray = Object.values(this._truckDistribution.truckDistributionOpened.sub);

		body = teudotArray.map(task => ({
			table: 'sub',
			DocNum: task.DocNum,
			ProductID: task.ProductID,
			PODStatus: this._truckDistribution.resolvePODStatus(task),
			PODQuantity: task.PODQuantity,
			PODPackQTY: task.PODPackQTY,
		}));

		// const haluka = this._truckLoading.deliveryLineChosen.UserID || this._truckLoading.truckDeliveryLines$.value.find(line => line.UserID === this.form.controls.deliveryLine.value).UserID;

		// const extras = Object.fromEntries(
		// 	Object.entries(this.controlsObject).map(entry => {
		// 		entry[1] = entry[1].value;
		// 		return entry;
		// 	}),
		// );

		// let Coordinates = {};

		// if (typeof this.location !== 'string') {
		// 	Coordinates = { Coordinates: JSON.stringify(this.location) };
		// }

		// const images: Record<Images, string> = Object.entries(this.images).reduce((p, c) => {
		// 	const num = c[0][c[0].length - 1];
		// 	p[c[0] as Images] = `${this.generatedTaskID}-${num}.jpg`;
		// 	return p;
		// }, {} as Record<Images, string>);

		// const taskBody: TruckDistributionFinishBody[] = Object.values(this._truckDistribution.truckDistributionOpened.task.teudot).map(task => ({
		// 	table: 'main',
		// 	DocNum: task.DocNum,
		// 	DocID: task.DocID,
		// 	Comment: remarks,
		// 	SignatureString: this.signatureState$.value.dataURL,
		// 	PODDate: translateDateForSQLServer().toISOString(),
		// 	PODStatus: String(Number(this.taskStatus) + 1) as TruckModeStatuses,
		// 	PODID: this.generatedTaskID,
		// 	...extras,
		// 	...Coordinates,
		// 	...images,
		// }));

		// this._truckDistribution.finishTruckDistributionTask(body.concat(taskBody)).subscribe({
		// 	next: res => {
		// 		this.isSendingOrder = false;
		// 		if (typeof res === 'string') {
		// 			alert(this._text.store.couldntPatch);
		// 			return;
		// 		}
		// 		this._truckDistribution.resetTruckDistributionState({ clearStored: true });
		// 		this.orderProcess = true;
		// 	},
		// 	error: () => {
		// 		alert(this._text.store.couldntPatch);
		// 		this.isSendingOrder = false;
		// 	},
		// });
	}

	async setImage(event: Event, number) {
		const input = event.target as HTMLInputElement;
		input.classList.remove('error');
		input.classList.add('uploading');
		const selectedFile = input.files[0];
		if (!selectedFile) {
			input.classList.add('error');
			return;
		}
		// let file = new File([selectedFile], `${this.generatedTaskID}-${number}.jpg`, { type: selectedFile.type });
		// if (this.isLikutMekabel) {
		let file = new File([selectedFile], `${this._likut.likutMekabelOpenedState.main.rows[0].TeudaNum}.jpg`, { type: selectedFile.type });
		// }
		let bool;

		try {
			bool = await this.resolveFileUploadHandler(file);
		} catch (err) {
			console.error(err);
			bool = false;
		}
		// if (bool) {
		// 	if (this.isLikutMekabel) {
		// 		this.likutMekabelImageUploaded = true;
		// 		input.classList.remove('uploading');
		// 		return;
		// 	}
		// 	this.images['ImageName' + number] = file;
		// } else {
		// 	input.classList.add('error');

		// 	if (this.isTruckDistribution) {
		// 		try {
		// 			await this._indexedDB.storeImage({ taskIdentifier: this._truckDistribution.truckDistributionOpened.task.storageKey, imageFile: file, uploaded: false });
		// 			// this.images['ImageName' + number] = file;
		// 			input.classList.remove('error');
		// 		} catch (err) {
		// 			alert('לא ניתן להעלות או לשמור תמונה');
		// 		}
		// 	}
		// }

		input.classList.remove('uploading');
	}

	async resolveFileUploadHandler(file: File): Promise<boolean> {
		// switch (this.pageMode$.value) {
		// 	case 'truck-distribution':
		// 		return await this._truckDistribution.handleFileUpload(file);
		// 	case 'truck-loading':
		// 		return await this._truckLoading.handleFileUpload(file);
		// 	case 'likut-mekabel':
		// 		return await this._likut.handleFileUploadLikutMekabel(file);

		// 	default:
		// 		return false;
		// }
		return Promise.resolve(false);
	}

	initiateSubscriptions() {}

	pipeADestroyer<T>(storeServiceMethod: Observable<T>) {
		return this._util.pipeASubjectDestoryer(storeServiceMethod, this.destroy$);
	}

	openTaskPopup(type: typeof RallyanceReclamationRekStatuses[number]) {
		this.taskRekStatus$.next(type);
	}

	cancelSendAndClosePopup() {
		this.taskRekStatus$.next(this.statusesEnum.noStatus);
	}
}

type Images = 'ImageName1' | 'ImageName2' | 'ImageName3' | 'ImageName4';
