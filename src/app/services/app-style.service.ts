import { Injectable } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { B2bService } from './b2b.service';
import { StoreService } from './store.service';

type ColorProperties = {
	mainColor: string;
	mainColorAlpha: string;
	textColor: 'black' | 'white';
};

@Injectable({
	providedIn: 'root',
})
export class AppStyleService {
	constructor(private _ss: StoreService, private _b2b: B2bService, private _icon: MatIconRegistry, private _sanitize: DomSanitizer) {}

	handleInit() {
		this.handleSetCSSVariablesBasedOnCustomerParameters();

		this.registerSVGIconForMaterialMatIconRegistry();

		if (this._ss.CompanyNum === 1) {
			this.updateCSSVariable({ variable: '--main-color', newValue: '#51115b' });
			this.updateCSSVariable({ variable: '--main-color-alpha', newValue: '#51115b70' });
			this.updateCSSVariable({ variable: '--secondary-color', newValue: 'white' });
		}
		if (this._ss.CompanyNum === 2) {
			this.updateCSSVariable({ variable: '--main-color', newValue: '#fa6a11' });
			this.updateCSSVariable({ variable: '--main-color-alpha', newValue: '#fa6a1170' });
			this.updateCSSVariable({ variable: '--secondary-color', newValue: 'white' });
		}
	}

	registerSVGIconForMaterialMatIconRegistry() {
		const envelopSvgLocation = '/assets/images/envelope-exclamation-fill.svg';
		// const chatIconSvgLocation = '/assets/images/shop-return/chat-icon.svg';
		this._icon.addSvgIcon('envelope-exclamation-fill', this._sanitize.bypassSecurityTrustResourceUrl(envelopSvgLocation));
		// this._icon.addSvgIcon('chat-icon', chatIconSvgLocation);
	}

	handleSetCSSVariablesBasedOnCustomerParameters() {
		const root: HTMLElement = document.querySelector(':root');

		if (!root || !this._ss.CustomerInformation) return;

		const { MainColorCompany2, MainColor } = this._ss.CustomerInformation;
		const useAlternativeColor = this._ss.CompanyNum > 1 && MainColorCompany2 && MainColorCompany2 !== '0';
		const mainColor = useAlternativeColor ? MainColorCompany2 : MainColor || '#f65944';

		const colorProperties: ColorProperties = {
			mainColor,
			mainColorAlpha: mainColor + '70',
			textColor: 'white',
		};

		if (this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._b2b.isB2BAgent$.value) {
			colorProperties.mainColor = '#4040fb';
			colorProperties.mainColorAlpha = colorProperties.mainColor + '70';
			colorProperties.textColor = 'white';
		}

		root.style.setProperty('--main-color', colorProperties.mainColor);
		root.style.setProperty('--main-color-alpha', colorProperties.mainColorAlpha);
		root.style.setProperty('--secondary-color', colorProperties.textColor);
	}

	updateCSSVariable(options: { variable: string; newValue: string | number }) {
		const { newValue, variable } = options;
		const root: HTMLElement = document.querySelector(':root');
		if (!root) return;

		root.style.setProperty(variable, String(newValue));
	}
}
