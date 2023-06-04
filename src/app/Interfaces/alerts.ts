import { AllClients } from './all-clients';
import { Users } from './users';
import { AtLeast } from './util';

export type Alert = {
	ID: number;
	Msg: string;
	MsgType: MsgType;
	Active: '0' | '1' | '2';
	Extra1: string;
	Extra2: string;
	CreateDate: string;
	Company: number;
	Name: string;
	JSON: { clients?: AllClients[]; agents?: Users[]; time?: string; date?: { start: string; end: string } };
};

export interface AlertPostBody extends AtLeast<Alert, 'Msg'> {
	JSON: string;
}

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
