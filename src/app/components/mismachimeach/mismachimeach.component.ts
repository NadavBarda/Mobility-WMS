import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { MismachimService } from 'src/app/services/mismachim.service';
import { TextService } from 'src/app/services/text.service';
import { EmailRadioValues } from '../teuda/teuda.component';
import { UserService } from 'src/app/services/user.service';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { decompress } from 'lz-string';
import { Order } from 'src/app/Interfaces/order';
import { Mismachim, MismachimEach } from 'src/app/Interfaces/mismachim';
import { environment } from 'src/environments/environment';

@Component({
	selector: 'app-mismachimeach',
	templateUrl: './mismachimeach.component.html',
	styleUrls: ['./mismachimeach.component.scss'],
})
export class MismachimeachComponent implements OnInit {
	constructor(
		public _ss: StoreService,
		public router: Router,
		public _fb: FormBuilder,
		public _mismachim: MismachimService,
		public _text: TextService,
		public _user: UserService,
		public _device: DeviceInfoService,
	) {}

	public EachClientEachOrder: MismachimEach[] = [];

	OneClientInfo = this._ss.OneClientInfo;

	addressToDisplay =
		this._ss.OneClientInfo?.Address && this._ss.OneClientInfo?.CustCity
			? `${this._ss.OneClientInfo.Address}, ${this._ss.OneClientInfo.CustCity}`
			: this._ss.OneClientInfo?.Address || this._ss.OneClientInfo?.CustCity || '';
	// If both undefined for some reason

	doesPDFExistInServer = false;
	pdfFolderLookup = this._ss.CustomerInformation.PDFDirectory;
	pdfFilepath;

	history = history;

	showItemInPack = true;

	isEmailPickPopupOpen = false;

	clientHasEmail = false;

	windowWidth = window.innerWidth;

	emailRadios = new FormControl<EmailRadioValues>('custom');
	emailInput = new FormControl('', [Validators.required, Validators.email]);

	DocTypePerClient = [];

	canDuplicate = this._ss.CustomerInformation.CanDuplicateMismachim === '1' || environment.development;
	public PopDuplicate = false;
	public ConfirmPop = false;

	ngOnInit(): void {
		if (this._ss.OneClientInfo === null) {
			this.router.navigate(['clients']);
			return;
		}

		this.showItemInPack = this._ss.CustomerInformation.HideQuantityInPack !== '1';

		this.clientHasEmail = !!this.OneClientInfo.CustEMail || !!this.OneClientInfo.CustEmail || false;

		if (this.clientHasEmail) {
			this.emailRadios.setValue('client');
		}

		this._ss.GetOneTeudaAgentNew(this._mismachim.chosenMismachParameters, this._ss.OneClientInfo.company).subscribe(res => {
			if (typeof res === 'string') {
				alert('ישנה תקלת תקשורת, אנא נסה שנית או מאוחר יותר.');
				return;
			}

			this.EachClientEachOrder = res.recordset;
			if (this.canDuplicate && localStorage.getItem('AllDocTypesSave') !== null) {
				this.DocTypePerClient = [];
				const AllDocTypesSave = JSON.parse(decompress(localStorage.getItem('AllDocTypesSave'))) || [];

				const { DocCustCode: Client_Id, Company: company } = this.EachClientEachOrder[0];

				for (let x = 0; x < AllDocTypesSave.length; x++) {
					if (AllDocTypesSave[x].Company == company && AllDocTypesSave[x].ClientID == Client_Id) {
						this.DocTypePerClient.push(AllDocTypesSave[x]);
					}
				}
			}

			if (this._ss.CustomerInformation.CanSendEmail && this._ss.CustomerInformation.CanSendEmail.includes('4') && this.EachClientEachOrder?.[0]?.DocPicName) {
				this._ss.checkIfPDFExistInServer(this.pdfFolderLookup, this.EachClientEachOrder?.[0]?.DocPicName).subscribe({
					next: (value: any) => {
						this.doesPDFExistInServer = true;
						this.pdfFilepath = this.formatStringWithEncodedSlashes(value.pdf);
					},
				});
			}
		});
	}

	formatStringWithEncodedSlashes(str: string) {
		return str.replace(/\//g, '%2F').replace(/\\/g, '%5C');
	}

	handleClosePopup() {
		this.isEmailPickPopupOpen = this.emailSentSuccessfully = false;
	}

	loadingEmailSend = false;
	emailSentSuccessfully = false;

	handleSubmitEmail() {
		this.loadingEmailSend = true;

		let email = '';

		switch (this.emailRadios.value) {
			case 'client':
				email = this.OneClientInfo.CustEmail || this.OneClientInfo.CustEMail;
				break;
			case 'user':
				email = this._user.agentEmail$.value;
				break;
			case 'custom':
				email = this.emailInput.value;
				break;

			default:
				break;
		}

		this._ss.sendPDFThroughEmail(email, this.pdfFilepath, this.EachClientEachOrder[0].DocDocNum).subscribe({
			next: res => {
				this.loadingEmailSend = false;
				this.emailSentSuccessfully = true;
			},
			error: err => {
				alert('ישנה תקלת תקשורת, אנא נסה שנית או מאוחר יותר.');
				this.loadingEmailSend = false;
			},
		});
	}

	public BackToMismachim() {
		this.router.navigate(['mismachim']);
	}

	public DuplicateOrder(Type) {
		const AllOrder = [];

		const newDate = new Date();

		for (let x = 0; x < this.EachClientEachOrder.length; x++) {
			const original: MismachimEach = this.EachClientEachOrder[x];
			const order: Partial<Order> = {
				Stock: 0,
				ProductId: original.DocItemCode,
				Product_Name: original.DocItemName,
				Price: original.DocPrice,
				PermPrice: 0,
				ItemPack: 0,
				TeudaQuantity: original.DocQuantity,
				TeudaPackQuantity: original.DocPackQuantity,
				TeudaBonusQuantity: 0,
				YehidotPrice: original.DocQuantity * original.DocPrice,
				ArizotPrice: original.DocTotalRow - original.DocQuantity * original.DocPrice,
				NetPrice: original.DocPrice,
				ItemBarcode: '',
				TeudaItemRemark: original.DocItemRemark,
				TeudaRemark: original.DocRemark,
				ChangePrice: 0,
				ChangeDiscount: original.DocDiscount,
				ItemPicName: '',
				BD: 0,
				BP: 0,
				BM: 0,
				BS: 0,
				MinPrice: 0,
				qt: 0,
				PKD: 0,
				CPP: 0,
				Ptve: this._ss.VersionNumber,
				TeudaTotalRow: original.DocTotalRow,
				Duplicate: 'false',
				DuplicateOrder: 'true',
				IfChangePriceOrDisc: 0,
				PriceInInput: 0,
				TeudaNum: newDate.getTime() + '000' + this._ss.AgentIdConnected,
				TeudaCreateDate: newDate.toISOString(),
			};

			// if (this._ss.CustomerInformation.CopyRemark === '1') {
			// 	order.TeudaRemark = original.TeudaRemark;
			// 	order.TeudaRemark1 = original.TeudaRemark1;
			// 	order.TeudaRemark2 = original.TeudaRemark2;
			// 	order.TeudaRemark3 = original.TeudaRemark3;
			// 	order.TeudaRemark4 = original.TeudaRemark4;
			// 	order.TeudaRemark5 = '' + original.TeudaTotalSumBeforeVat;

			// 	if (this._ss.CustomerInformation.CustNum == '61') {
			// 		order.TeudaRemark5 = this._ss.roundNumberTo2Decimals(+order.TeudaRemark5 / 0.7);
			// 	}
			// }

			AllOrder.push(order);
		}

		localStorage.setItem('AllOrder' + this.EachClientEachOrder[0].DocCustCode + Type + (this._ss.CompanyNumForDuplicate || 1), JSON.stringify(AllOrder));

		this.ConfirmPop = true;
		this.PopDuplicate = false;
	}

	public Exit() {
		this.ConfirmPop = false;
	}

	public WatchOrderDuplicate() {
		this.router.navigate(['clients']);
	}
}
