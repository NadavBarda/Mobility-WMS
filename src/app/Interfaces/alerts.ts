import { AtLeast } from './util';

// Subject to change. Check with arik regarding sql table shape
export type Alert = {
	ID: number;
	ClientType: string;
	AgentType: string;
	Msg: string;
	MsgType: MsgType;
	CreateDate: string;
	Active: '0' | '1';
	Extra1: string;
	Extra2: string;
	company: number;
};

export interface AlertPostBody extends AtLeast<Alert, 'Msg'> {}

export enum MsgType {
	// empty = '0',
	enterProducts = '1',
	afterUpdateLocal = '2',
	moveToTeudaScreen = '3',
	clientCard = '4',
	// productPopupOpen = '5',
	// immediatePush = '6',
	enterProductsFromHour = '7',
}
