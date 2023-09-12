import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { MOBILITY_LOGO } from 'src/app/Utility/constants';
@Component({
	selector: 'app-auth',
	templateUrl: './auth.component.html',
	styleUrls: ['./auth.component.scss'],
})
export class AuthComponent implements OnInit {
	blockType = {
		LoginForm: 'login-form',
		HelpForm: 'help-form',
		SuccessBlock: 'success-block',
		CallBlock: 'call-block',
	};
	showLoginForm = true;
	showHelpForm = false;
	showSuccessBlock = false;
	showCallBlock = false;

	logo=MOBILITY_LOGO;

	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) {}

	ngOnInit(): void {}

	showHideForm(): void {
		this.showHelpForm = !this.showHelpForm;
	}

	showHideBlock(value: string): void {
		this.showLoginForm = false;
		this.showHelpForm = false;
		this.showSuccessBlock = false;
		this.showCallBlock = false;

		switch (value) {
			case this.blockType.LoginForm:
				this.showLoginForm = true;
				break;

			case this.blockType.HelpForm:
				this.showHelpForm = true;
				break;

			case this.blockType.SuccessBlock:
				this.showSuccessBlock = true;
				break;

			case this.blockType.CallBlock:
				this.showCallBlock = true;
				break;
		}
	}
}
