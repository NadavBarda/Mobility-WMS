import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { OnlineStatusService } from 'src/app/services/online-status.service';
import { MatDialog } from '@angular/material/dialog';
import { Time, UtilService } from 'src/app/services/util.service';
import { SafeResourceUrl } from '@angular/platform-browser';
import { LikutService } from 'src/app/services/likut.service';
import SignaturePad from 'signature_pad';
import { LikutExclusiveColumns, LikutFinishBody, LikutStatus } from 'src/app/Interfaces/likut';
import { TextService } from 'src/app/services/text.service';

@Component({
	selector: 'app-likut-finish',
	templateUrl: './likut-finish.component.html',
	styleUrls: ['./likut-finish.component.scss'],
})
export class LikutFinishComponent implements OnInit, OnDestroy, AfterViewInit {
	constructor(private _router: Router, private _fb: FormBuilder, public _ss: StoreService, public _online: OnlineStatusService, public _likut: LikutService, public _text: TextService) {}

	clientName = '';

	totalLikut = 0;

	windowWidth = innerWidth;

	likutStatus = '0';

	orderProcess = false;

	online;

	//! Changed date is necessary for SQL. doesn't know how to deal with datetime. check .ReadmeMD file note
	Date = new Date(new Date().getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds);

	form = this._fb.nonNullable.group({
		name: [''],
		remarks: [''],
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

	signaturePad: SignaturePad;

	worksInSinglesQuantity = this._ss.CustomerInformation.LikutType === '1' || this._ss.CustomerInformation.LikutType === '0';
	worksInPackQuantity = this._ss.CustomerInformation.LikutType === '2' || this._ss.CustomerInformation.LikutType === '0';

	async ngOnInit() {
		if (!this._likut.likutOpened?.length) {
			return history.back();
		}

		this.totalLikut = this._likut.likutOpened.reduce((p, c) => p + +c.LikutQty + +c.LikutPackQty, 0);

		this._likut.refreshAllAdminTypes();

		this.online = window.navigator.onLine;

		this.clientName = this._likut.likutOpened[0].Client_Name;

		this.likutStatus = this._likut.likutOpened[0].LikutStatus;

		window.scrollTo(0, 0);
	}

	ngAfterViewInit(): void {
		const canvas = document.querySelector('canvas');

		if (!canvas) return;

		this.signaturePad = new SignaturePad(canvas);

		const ctx = canvas.getContext('2d');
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

	BackToProducts() {
		history.back();
	}

	sendLikut() {
		const { name, remarks } = this.form.value;

		const isMelaket = this._likut.isMelaketAgent;
		const isChecker = this._likut.isCheckerAgent;

		const body: LikutFinishBody[] = this._likut.likutOpened.map(likut => ({
			payload: {
				LikutSignature: isMelaket ? this.signaturePad.toDataURL() : likut.LikutSignature,
				CheckerSignature: isChecker ? this.signaturePad.toDataURL() : '',
				LikutDate: isMelaket ? new Date(new Date().getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds).toISOString() : likut.LikutDate,
				AssignedTo: likut.AssignedTo,
				CheckerName: isChecker ? name || this._ss.UserNameConnected : '',
				MelaketName: isMelaket ? name || this._ss.UserNameConnected : likut.MelaketName,
				MelaketRemark: isMelaket ? remarks : likut.MelaketRemark,
				LikutCheckDate: isChecker ? new Date(new Date().getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds).toISOString() : '',
				CheckerRemark: isChecker ? remarks : '',
				LikutPackQty: likut.LikutPackQty || 0,
				LikutQty: likut.LikutQty || 0,
				LikutStatus: String(+likut.LikutStatus + 1) as LikutStatus,
				OpenedBy: null,
			},
			teudanum: likut.TeudaNum,
			productid: likut.ProductId,
		}));

		this._ss.patchAfterFinishLikut(body).subscribe({
			next: res => {
				if (typeof res === 'string') {
					alert(this._text.store.shared.couldntPatch);
					return;
				}
				this._likut.likutOpened = [];
				this.orderProcess = true;
			},
			error: () => {
				alert(this._text.store.shared.couldntPatch);
			},
		});
	}

	backToLikutClients() {
		this._router.navigate(['likut', 'clients']);
	}
}
