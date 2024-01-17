export type ReclamationReasonsResponse = {
	FieldId: 'BODY' | 'LOCATION' | 'TAKALA' | 'ANS';
	ResonCode: string;
	ResonBody: string;
	Reason: string;
};

export type AllReclamationsResponse = {
	RekID: string;
	Status: number;
	CarNum: string;
	BODY: string;
	LOCATION: string;
	TAKALA: string;
	ANS: string;
	RDR: string;
	RDM: string;
	RDL: string;
	DOT: string;
	SN: string;
	PIC1: string;
	PIC2: string;
	PIC3: string;
	PIC4: string;
	ProductId: string;
	ProductQty: number;
	ClientId: string;
	CreateDate: Date;
	AgentId: string;
};

export type RallyanceReclamationReasons = {
	ID: string;
	Sug: string;
	Name: string;
};

export type RallyanceReclamationNewReclamationBody = {
	TeudaNum: string;
	ClientId: string;
	TeudaDate: string;
	ProductId: string;
	RekID: string;
	AgentRemark: string;
	SugTakala: string;
};

export type RallyanceReclamationNewReclamationFormValues = {
	RekID: string;
	SugTakala: string;
	AgentRemark: string;
};
