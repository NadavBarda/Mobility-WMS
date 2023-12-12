import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NewReceiptBody, NewReceiptBodyWithClientName } from '../Interfaces/new-receipt-body';
import { BanksList } from '../Interfaces/SQL-reports-responses';
import { StorageService } from './storage.service';
import { StoreService } from './store.service';

export type Cheque = {
	bank: number;
	branch: number;
	accountNumber: number;
	chequeNumber: number;
	dueDate: Date;
	amount: number;
	remark: string;
};

@Injectable({
	providedIn: 'root',
})
export class ReceiptsService {
	receipts = [];

	isWritingNewReceipt = false;

	chequesArray: Cheque[] = [];

	receiptSent = false;

	sendingError = false;

	lastDocnumSent;

	receiptsWaitingToBeSent: NewReceiptBodyWithClientName[] = [];

	hasReceipts = false;
	adminCanDeleteAndEditReceipt = false;
	needsAtLeastOneHovCheckedToProduceReceipt = false;
	canProvideEmail = false;
	sendAllOpenReceiptsOnMorningDBUpdate = false;
	useBanksList = false;
	alertIfChequeIsFartherThanClosestDebt = false;

	emailForReceipt: null | string = null;

	readonly shouldOpenEmailPopup$ = new BehaviorSubject<boolean>(false);
	readonly emailOkToContinue$ = new BehaviorSubject<boolean>(false);

	constructor(private _storage: StorageService, private http: HttpClient, private _ss: StoreService) {
		this.refreshReceiptsParameters();
	}

	refreshReceiptsParameters() {
		if (!this._ss.CustomerInformation?.CanProduceReceipt) return;

		const produceReceiptParameter = this._ss.CustomerInformation.CanProduceReceipt.split('_');

		this.hasReceipts = produceReceiptParameter.includes('1');
		this.adminCanDeleteAndEditReceipt = this.hasReceipts && produceReceiptParameter.includes('2');
		this.needsAtLeastOneHovCheckedToProduceReceipt = this.hasReceipts && produceReceiptParameter.includes('3');
		this.canProvideEmail = this.hasReceipts && produceReceiptParameter.includes('4');
		this.sendAllOpenReceiptsOnMorningDBUpdate = this.hasReceipts && produceReceiptParameter.includes('5');
		this.useBanksList = this.hasReceipts && produceReceiptParameter.includes('6');
		this.alertIfChequeIsFartherThanClosestDebt = this.hasReceipts && produceReceiptParameter.includes('7');
	}

	async getAllReceipts(options) {
		const params = {};

		if (!this._ss.CustomerInformation && this._storage.doesKeyExistInStorage('CustomerInformation')) {
			this._ss.CustomerInformation = this._storage.getAndParseCustomerInformation();
		}
		if (!options.isAdmin) {
			params['AgentID'] = this._ss.AgentIdConnected;
		}

		return this.http.get(`${this._ss.CustomerInformation.CustServer}/mobil/get-all-receipts-trecipts/`, { params });
	}

	changeStatusOfReceipt(DocNum: string, TeudaStatus: number) {
		return this.http.get(`${this._ss.CustomerInformation.CustServer}/mobil/trecipts-status/${DocNum}/${TeudaStatus}`);
	}

	deleteReceipt(DocNum: string) {
		return this.http.get(`${this._ss.CustomerInformation.CustServer}/mobil/delete-from-trecipts/${DocNum}`);
	}

	getReceiptsFiltered(ClientId: string, AgentID?: string, company?: number) {
		ClientId = encodeURIComponent(ClientId);

		let queries = '';

		if (AgentID || company) {
			queries = '?';

			queries += AgentID ? `AgentID=${AgentID}` : ``;

			const cm = `company=${company}`;

			queries += company ? (AgentID ? `&${cm}` : cm) : '';
		}

		return this.http.get(`${this._ss.CustomerInformation.CustServer}/mobil/get-all-receipts/${ClientId}${queries}`);
	}

	postNewReceipt(body: NewReceiptBody) {
		return this.http.post(`${this._ss.CustomerInformation.CustServer}/mobil/post-new-receipt`, body);
	}

	handleEmailCheckAndEmitPopupOpenIfNeedBe(): boolean {
		const shouldStopAndOpenPopup = this.canProvideEmail && typeof this.emailForReceipt !== 'string';
		this.shouldOpenEmailPopup$.next(shouldStopAndOpenPopup);
		return !shouldStopAndOpenPopup;
	}

	getBanksList() {
		return this._ss.get<BanksList>(`mobil/get-bank-list`);
	}
}
