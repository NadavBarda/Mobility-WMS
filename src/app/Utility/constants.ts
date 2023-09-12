import { isItHebrewNewYear } from './functions';


let logo = 'logo'

const shanaTova = '_ShanaTova'

const hannukah = '-hannukah'

if (isItHebrewNewYear()){
    logo += shanaTova;
}

logo+= '.svg';

export const MOBILITY_LOGO_SHANATOVA = "/assets/images/logo_ShanaTova.svg"

export const MOBILITY_LOGO = `/assets/images/${logo}`