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
	JSON: { clients?: string[]; agents?: string[]; time?: string; date?: { start: string; end: string } };
};

export interface AlertInDatabase extends Omit<Alert, 'JSON'> {
	JSON: string;
}

export interface AlertPostBody extends AtLeast<Alert, 'Msg'> {
	JSON: string;
}

export enum MsgType {
	// empty = '0',
	enterProducts = '1',
	afterUpdateLocal = '2',
	moveToTeudaScreen = '3',
	clientCard = '4',
	enterProductsFromHour = '5',
	moveToTeudaScreenFromHour = '6',
	// productPopupOpen = '7',
	// immediatePush = '8',
}

export const text = [
	'', // 'ללא שימוש',
	'התראה בהזמנת לקוח',
	'התראה לסוכן',
	'לפני סיום הזמנה',
	'כניסה לכרטיס לקוח',
	'התראה בהזמנת לקוח - מתוזמנת',
	'לפני סיום הזמנה - מתוזמנת',
	'', //  'לחיצה על מוצר',
	'', //   'פוש למכשיר',
].map((text, i) => ({ text, val: String(i) }));

const baseMessageOptions = { clients: true, agents: true, timeSensitive: false, onlyOnce: false };

export const MsgTypeOptions: Record<MsgType, typeof baseMessageOptions> = {
	[MsgType['enterProducts']]: { ...baseMessageOptions },
	[MsgType['afterUpdateLocal']]: { ...baseMessageOptions, clients: false, onlyOnce: true },
	[MsgType['moveToTeudaScreen']]: { ...baseMessageOptions },
	[MsgType['clientCard']]: { ...baseMessageOptions },
	[MsgType['enterProductsFromHour']]: { ...baseMessageOptions, timeSensitive: true },
	[MsgType['moveToTeudaScreenFromHour']]: { ...baseMessageOptions, timeSensitive: true },
} as const;
