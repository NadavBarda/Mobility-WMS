import { AtLeast } from './util';

// Subject to change. Check with arik regarding sql table shape
export type Alert = {
	ID: number;
	Msg: string;
	MsgType: MsgType;
	CreateDate: string;
	Active: '0' | '1' | '2';
	Extra1: string;
	Extra2: string;
	Company: number;
	All: '0' | '1';
	Name: string;
	Start: string;
	End: string;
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
	moveToTeudaScreenFromHour = '8',
}

const baseMessageOptions = { clients: true, agents: true, timeSensitive: false };

export const MsgTypeOptions: Record<MsgType, typeof baseMessageOptions> = {
	[MsgType['enterProducts']]: { ...baseMessageOptions },
	[MsgType['afterUpdateLocal']]: { ...baseMessageOptions, clients: false },
	[MsgType['moveToTeudaScreen']]: { ...baseMessageOptions },
	[MsgType['clientCard']]: { ...baseMessageOptions },
	[MsgType['enterProductsFromHour']]: { ...baseMessageOptions, timeSensitive: true },
	[MsgType['moveToTeudaScreenFromHour']]: { ...baseMessageOptions, timeSensitive: true },
} as const;
