export type Alert = {
	ClientType: string;
	AgentType: string;
	Msg: string;
	MsgType: string;
	CreateDate: string;
	Active: string;
	Extra1: string;
	Extra2: string;
	company: number;
};

export type AlertPostBody = {
	ClientType?: string;
	AgentType?: string;
	Msg: string;
	MsgType?: string;
	Active?: string;
	Extra1?: string;
	Extra2?: string;
	company?: number;
};

export enum MsgType {
	empty = '0',
	enterProducts = '1',
	afterUpdateLocal = '2',
	productPopupOpen = '3',
	clientCard = '4',
	immediatePush = '5',
}
