import { shouldDisplayDifferentLogo } from './functions';

let logo = 'logo';

const shanaTova = '_ShanaTova';

const hannukah = '-hannukah';

const isNewYear = shouldDisplayDifferentLogo('Rosh Hashana');

if (isNewYear) {
	logo += shanaTova;
}

logo += '.svg';

export const MOBILITY_LOGO_SHANATOVA = '/assets/images/logo_ShanaTova.svg';

export const MOBILITY_LOGO = `/assets/images/${logo}`;

if (isNewYear) {
	document.getElementById('favicon').setAttribute('href', MOBILITY_LOGO_SHANATOVA);
}

//@ts-ignore
window.logo = window.MOBILITY_LOGO = MOBILITY_LOGO;
