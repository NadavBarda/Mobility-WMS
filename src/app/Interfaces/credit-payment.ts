export type CreditParameters = {
	methodName: string;
	needsToProvideCVVAndIsraeliID: boolean;
	hasPayments: boolean;
	defaultPaymentLevels: PaymentLevel[];
	cardTypes: CardTypes;
	apiPayloadDetails: ApiPayloadDetails;
	apiEndpoint: string;
};

export const AllCards = ['mastercard', 'visa', 'americanExpress', 'diners', 'isracardDebit', 'isracardDirect'] as const;

export type CardProperties = { hebrewName: string } & ({ allowed: true; customPaymentLevels: PaymentLevel[] } | { allowed: false });
export type CardTypes = Record<typeof AllCards[number], CardProperties>;

export interface ApiPayloadDetails {
	staticParametersWithoutIDs: StaticParametersWithoutIds;
	dynamicParameters: DynamicParameters;
	emptyFields: string[];
}

export interface StaticParametersWithoutIds {
	PrmJ: number;
	EntryMode: string;
	Currency: number;
	TransType: string;
	PosNum: string;
	CashBackSum: number;
	Payment1: number;
	PaymentN: number;
}

export interface DynamicParameters {
	Payments: number;
	CreditTerms: number;
	Addendum1: string;
	CVV2: string;
	ID: string;
}

export interface PaymentLevel {
	payments: number;
	minCredit: number;
}
