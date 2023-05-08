import { AtLeast } from './util';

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
	empty = '0',
	enterProducts = '1',
	afterUpdateLocal = '2',
	productPopupOpen = '3',
	clientCard = '4',
	immediatePush = '5',
}
