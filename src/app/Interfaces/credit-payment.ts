export type CreditParameters = {
	methodName: string;
	needsToProvideCVVAndIsraeliID: boolean;
	defaultPaymentLevels: PaymentLevel[];
	cardTypes: CardTypes;
	apiPayloadDetails: ApiPayloadDetails;
	apiEndpoint: string;
};

export const AllCards = ['mastercard', 'visa', 'americanExpress', 'diners', 'isracard'] as const;

export type CardProperties = CardPropertiesAllowed | CardPropertiesNoAllowed;

export type CardPropertiesNoAllowed = { allowed: false };
export type CardPropertiesAllowed = { allowed: true; customPaymentLevels: PaymentLevel[] };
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
