import { Component, OnInit, OnDestroy, Input, Output, LOCALE_ID, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { StoreService } from 'src/app/services/store.service';
import { ToNormalNumberPipe } from '../../Pipes/to-normal-number.pipe';
import { Subject, takeUntil } from 'rxjs';
import { DateAdapter } from '@angular/material/core';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { NewReceiptBodyWithClientName, ReceiptArray } from 'src/app/Interfaces/new-receipt-body';
import { compress, decompress } from 'lz-string';
import { UtilService } from 'src/app/services/util.service';

@Component({
	selector: 'app-new-receipt',
	templateUrl: './new-receipt.component.html',
	styleUrls: ['./new-receipt.component.scss'],
	providers: [{ provide: LOCALE_ID, useValue: 'en-IL' }],
})
export class NewReceiptComponent implements OnInit, OnDestroy {
	constructor(
		public _ss: StoreService,
		private _fb: FormBuilder,
		private _date: DateAdapter<any, 'he-IL'>,
		public _receipt: ReceiptsService,
		private _util: UtilService,
	) {}

	@Input() TotalSumDebtChecked: number;
	@Input() DebtArray: any[];
	@Output() closeMe = new EventEmitter<number>();

	refrenceNums;

	totalLeftToPay;

	receiptDocNum = new Date().getTime() + '00032' + this._ss.AgentIdConnected;

	form = this._fb.group({
		remarks: '',
		cash: ['', [Validators.min(0), Validators.max(1_000_000)]],
	});

	OneClientInfo = this._ss.OneClientInfo;

	windowWidth = innerWidth;

	shouldPadTop =
		this.OneClientInfo.Client_Name && this.OneClientInfo.Client_Name.length > (this.windowWidth > 768 ? 27 : 18);

	totalPaid = 0;

	mainScreen = true;

	isEdittingCheque = false;

	year = 31_104_000_000;

	dates = { min: new Date(new Date().getTime() - this.year), max: new Date(new Date().getTime() + this.year * 10) }; // 10 years max

	numReqControl = () => new FormControl<number>(null, { validators: [Validators.required, Validators.min(1)] });

	chequeForm = new FormGroup({
		bank: this.numReqControl(),
		branch: this.numReqControl(),
		accountNumber: this.numReqControl(),
		chequeNumber: this.numReqControl(),

		remark: new FormControl<string>('', { nonNullable: true }),

		dueDate: new FormControl<Date>(new Date(), {
			nonNullable: true,
			validators: [Validators.min(this.dates.min.getTime()), Validators.max(this.dates.max.getTime())],
		}),
		amount: new FormControl<number>(null, {
			validators: [Validators.required, Validators.min(1), Validators.max(1_000_000)],
		}),
	});

	destroy$ = new Subject<void>();

	ngOnInit(): void {
		this._date.setLocale('he-IL');

		this.totalLeftToPay = this.DebtArray.length ? this.TotalSumDebtChecked : 0;

		this.form.controls.cash.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
			this.renewTotals();
		});

		if (this.DebtArray.length) {
			this.refrenceNums = this.DebtArray.map(deb => deb.debtObject.DebtDocNum).join(', ') + '.';
		}

		if (this.OneClientInfo.CustAccountNum){
			this.chequeForm.controls.accountNumber.setValue(this.OneClientInfo.CustAccountNum)
		}

		if (this.OneClientInfo.CustBank){

			this.chequeForm.controls.bank.setValue(this.OneClientInfo.CustBank)
		}

		if (this.OneClientInfo.CustBranch){
			this.chequeForm.controls.branch.setValue(this.OneClientInfo.CustBranch)
		}

		console.log({ info: this.OneClientInfo, debts: this.DebtArray });
	}

	ngOnDestroy(): void {
		document.body.classList.remove('no-scroll');

		this.destroy$.next();
		this.destroy$.complete();
	}

	newCheque(val: boolean) {
		this.mainScreen = val;
		if (this._receipt.chequesArray.length){
			const lastCheque = this._receipt.chequesArray[this._receipt.chequesArray.length - 1];
			this.chequeForm.setValue({
				bank: lastCheque.bank,
				branch: lastCheque.branch,
				accountNumber: lastCheque.accountNumber,
				chequeNumber: Number(lastCheque.chequeNumber) + 1,
				remark: null,
				dueDate: new Date(),
				amount: null,
			});
		}
		if (this.isEdittingCheque) {
			this.chequeForm.reset();
			this.chequeIndex = -1;
			this.isEdittingCheque = false;
		}
	}

	fillInputWithRest(val: 'cash' | 'amount') {
		if (val === 'cash') {
			const { cash } = this.form.controls;
			cash.setValue((+cash.value || 0) + +this.totalLeftToPay + '');
		}
		if (val === 'amount') {
			const { amount } = this.chequeForm.controls;
			amount.setValue(this.totalLeftToPay);
		}
	}

	handleBack(val: 'main' | 'cheque') {
		if (val === 'main') {
			this.closeMe.emit(0);
			return;
		}
		if (val === 'cheque') {
			this.newCheque(true);
			return;
		}
	}

	formatNumber(val: 'cash' | 'amount') {
		const { cash } = this.form.controls;
		const { amount } = this.chequeForm.controls;

		if (val === 'cash' && cash.valid) {
			cash.setValue(new ToNormalNumberPipe().transform(cash.value));
		}

		if (val === 'amount' && amount.valid) {
			amount.setValue(+new ToNormalNumberPipe().transform(amount.value));
		}
	}

	handleChequeSubmit() {
		if (this.chequeForm.valid) {
			if (this.isEdittingCheque) {
				this.handleExistingChequeEdit();
				return;
			}

			const { value } = this.chequeForm;
			if (
				this._receipt.chequesArray.length &&
				!!this._receipt.chequesArray.find(chq => {
					return (
						value.accountNumber === chq.accountNumber &&
						value.bank === chq.bank &&
						value.branch === chq.branch &&
						value.chequeNumber === chq.chequeNumber
					);
				})
			) {
				alert('המחאה זו כבר קיימת ברשימה');
				return;
			}

			this._receipt.chequesArray.push(value as Required<typeof value>);
		} else {
			this.chequeForm.markAllAsTouched();
			return;
		}

		this.renewTotals();

		this.chequeForm.reset();

		this.mainScreen = !this.mainScreen;
	}

	deleteCheque(i: number) {
		const decision = confirm('האם אתה בטוח שתרצה למחוק המחאה זו? הפעולה אינה הפיכה');
		if (!decision) return;
		this._receipt.chequesArray.splice(i, 1);

		this.renewTotals();

		this.handleBack('cheque');
	}

	handleExistingChequeEdit() {
		// after form is valid
		const { value } = this.chequeForm;
		this._receipt.chequesArray[this.chequeIndex] = value as Required<typeof value>;

		this.renewTotals();
		this.newCheque(true);
	}

	renewTotals() {
		const chequesTotal = this._util.reduceArrayToNumber(this._receipt.chequesArray, 'amount');

		this.totalLeftToPay = this.totalLeftToPay === 0 ? 0 : this.totalLeftToPay - chequesTotal;

		this.totalPaid = chequesTotal;

		const { cash } = this.form.controls;

		if (cash.valid) {
			this.totalPaid = +cash.value + chequesTotal;
			this.totalLeftToPay = this.DebtArray.length ? this.TotalSumDebtChecked - this.totalPaid : 0;
		}
	}

	chequeIndex = -1;

	chipClicked(index: number) {
		this.chequeIndex = index;
		const cheque = this._receipt.chequesArray[this.chequeIndex];
		this.chequeForm.setValue(cheque);

		this.isEdittingCheque = true;

		this.mainScreen = !this.mainScreen;
	}

	handleNewReceipt() {
		if (this.totalLeftToPay !== 0) {
			const confirm = window.confirm('הוקש סכום שונה מסך כל החובות. האם להמשיך בהפקת הקבלה?');
			if (!confirm) return;
		}

		const { cash } = this.form.controls;

		let totalCash = 0;

		if (cash.valid) {
			totalCash += +cash.value;
		}

		const chequesTotal = this._util.reduceArrayToNumber(this._receipt.chequesArray, 'amount');

		const DocRemark = this.form.controls.remarks.value || '';

		const today = new Date()

		const receiptArray: ReceiptArray[] = [];

		const body = {
			DocNum: this.receiptDocNum,
			CreateDate: today,
			DocTotal: totalCash + chequesTotal,
			ClientID: this.OneClientInfo.ClientId,
			AgentID: this._ss.AgentIdConnected,
			Company: this._ss.CompanyNum || 1,
			TeudaStatus: this._ss.CustomerInformation.CanProduceReceipt === '2' ? 2 : 0,
			receiptArray,
		};

		if (totalCash) {
			body.receiptArray.push({
				Sug: 1,
				PayRemark: '',
				DocRemark,
				CheckNum: '0',
				Bank: '0',
				Snif: '0',
				AccountNum: '0',
				PayDate: today,
				PayTotal: totalCash,
				HeshNum: '0',
				HeshType: '0',
				HexhSUm: 0,
			});
		}

		// Server doesn't work with timezones, so we add 2 hours to the date
		// Adding 5, due to timezones
		const fiveHoursInMiliseconds = 5 * 60 * 60 * 1000

		for (const chq of this._receipt.chequesArray) {
			body.receiptArray.push({
				Sug: 2,
				PayRemark: chq.remark,
				DocRemark,
				CheckNum: chq.chequeNumber + '',
				Bank: chq.bank + '',
				Snif: chq.branch + '',
				AccountNum: chq.accountNumber + '',
				PayDate: new Date(chq.dueDate.getTime() + fiveHoursInMiliseconds),
				PayTotal: chq.amount,
				HeshNum: '0',
				HeshType: '0',
				HexhSUm: 0,
			});
		}

		for (const deb of this.DebtArray) {
			body.receiptArray.push({
				Sug: 3,
				PayRemark: '',
				DocRemark,
				CheckNum: '0',
				Bank: '0',
				Snif: '0',
				AccountNum: '0',
				PayDate: today,
				PayTotal: 0,
				HeshNum: deb.debtObject.DebtDocNum + '',
				HeshType: deb.debtObject.DebtDocType + '',
				HexhSUm: deb.debtObject.DebtDocOpenToPay,
			});
		}

		let arr = [];

		const previousReceipts = localStorage['receiptsToSend'];

		if (previousReceipts) {
			const parsed = JSON.parse(decompress(previousReceipts));
			arr.push(...parsed);
		}

		this._receipt.postNewReceipt(body).subscribe({
			next: (res: any) => {
				this._receipt.receiptSent = true;
				this._receipt.chequesArray = [];
				this._receipt.lastDocnumSent = this.receiptDocNum;
			},
			error: err => {
				if (err.msg === 'duplicate docnum detected') {
					this._receipt.chequesArray = [];
					this._receipt.lastDocnumSent = this.receiptDocNum;
					this._receipt.receiptSent = true;
					return;
				}

				const latestPreviousReceipts = localStorage['receiptsToSend'];

				if (latestPreviousReceipts) {
					const parsed: NewReceiptBodyWithClientName[] = JSON.parse(decompress(latestPreviousReceipts));

					arr = [...parsed.filter(parsd => parsd.DocNum !== this.receiptDocNum)];
				}

				console.log([...arr, body]);

				localStorage['receiptsToSend'] = compress(
					JSON.stringify([...arr, { ...body, Client_Name: this.OneClientInfo.Client_Name }]),
				);

				this.closeMe.emit(1);
			},
		});
	}

	// @HostListener('window:beforeunload', ['$event'])
	// beforeUnloadHander() {
	//   // or directly false
	//   return false

	// }
}
