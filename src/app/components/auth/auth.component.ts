import { Component, OnInit } from '@angular/core';
import { LOGO_TO_DISPLAY } from 'src/startup';
@Component({
	selector: 'app-auth',
	templateUrl: './auth.component.html',
	styleUrls: ['./auth.component.scss'],
})
export class AuthComponent implements OnInit {
	constructor() {}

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

	logo = '';

	ngOnInit(): void {
		this.logo = LOGO_TO_DISPLAY;
	}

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
