import { AtLeast } from './util';

export type Alert = {
	ID: number;
	Msg: string;
	MsgType: typeof MsgType[keyof typeof MsgType]['msgType'];
	Active: '0' | '1' | '2';
	Extra1: string;
	Extra2: string;
	CreateDate: string;
	Company: number;
	Name: string;
	JSON: { clients?: string[]; agents?: string[]; time?: string; date?: { start: string; end: string }; block?: boolean };
};

// before JSON.parse()
export type AlertInDatabase = {
	[K in keyof Alert]: K extends 'JSON' ? string : Alert[K];
};

// export interface AlertInDatabase extends Omit<Alert, 'JSON'> {
// 	JSON: string;
// }

export interface AlertPostBody extends AtLeast<Alert, 'Msg'> {
	JSON: string;
}

const baseMessageOptions = { clients: true as const, agents: true as const, timeSensitive: false as const, onlyOnce: false as const, block: true as const };

export const MsgType = {
	afterUpdateLocal: { msgText: 'התראה לסוכן', msgType: '1000', options: { ...baseMessageOptions, clients: false as const, onlyOnce: true as const } as const } as const,
	clientCard: { msgText: 'כניסה לכרטיס לקוח', msgType: '2000', options: { ...baseMessageOptions } as const } as const,
	enterProducts: { msgText: 'התראה בהזמנת לקוח', msgType: '3000', options: { ...baseMessageOptions } as const },
	enterProductsFromHour: { msgText: 'התראה בהזמנת לקוח - מתוזמנת', msgType: '3010', options: { ...baseMessageOptions, timeSensitive: true as const } as const } as const,
	moveToTeudaScreen: { msgText: 'לפני סיום הזמנה', msgType: '4000', options: { ...baseMessageOptions } as const } as const,
	moveToTeudaScreenFromHour: { msgText: 'לפני סיום הזמנה - מתוזמנת', msgType: '4010', options: { ...baseMessageOptions, timeSensitive: true as const } as const } as const,
} as const;

type MsgTypeOptions = {
	[K in keyof typeof MsgType as typeof MsgType[K]['msgType']]: typeof MsgType[K]['options'];
};

type MsgTypeText = {
	[K in keyof typeof MsgType as typeof MsgType[K]['msgType']]: typeof MsgType[K]['msgText'];
};

export const MsgTypeOptions: MsgTypeOptions = Object.fromEntries(Object.values(MsgType).map(({ msgType, options }) => [msgType, options])) as MsgTypeOptions;

export const MsgTypeText: MsgTypeText = Object.fromEntries(Object.values(MsgType).map(({ msgType, msgText }) => [msgType, msgText])) as MsgTypeText;
