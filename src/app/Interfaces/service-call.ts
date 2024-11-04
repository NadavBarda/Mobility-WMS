export type SerialNumSQL = {
	SerNum: string | null;
	ClientId: string | null;
	ProductId: string | null;
	ProductName: string | null;
};

export type ServiceCall = {
	DataString: string | null;
	ServiceCallNum: string | null;
	AgentID: string | null;
	ClientID: string | null;
	Status: number | null;
	TeudaType: number | null;
	PRIDocNum: string | null;
	PRIStatus: string | null;
	Extra1: string | null;
	Extra2: string | null;
	Extra3: string | null;
	Extra4: string | null;
	Extra5: string | null;
	ServiceCallDate: Date | null;
	ServiceCallRemark: string | null;
	PIC1: string | null;
	PIC2: string | null;
	PIC3: string | null;
	PIC4: string | null;
	PIC5: string | null;
	PIC6: string | null;
	Company: number | null;
};

export type ServiceCallPayloadBase = {
	ServiceCallNum: string;
	AgentID: string;
	ClientID: string;
	TeudaType: number;
	Extra1: string;
	Extra2: string;
	ServiceCallRemark: string;
	PIC1: string;
	PIC2: string;
	Company: number;
};

export type ServiceCallPayload = ServiceCallPayloadBase & {
	DataString: string;
};
