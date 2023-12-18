export interface CreditParameters {
	methodName: string;
	needsToProvideCVVAndIsraeliID: boolean;
	paymentLevels: PaymentLevel[];
	cardTypes: CardTypes;
	apiPayloadDetails: ApiPayloadDetails;
	apiEndpoint: string;
}

interface PaymentLevel {
	payments: number;
	minCredit: number;
}

export const AllCards = ['mastercard', 'visa', 'americanExpress', 'diners', 'isracardDebit'] as const;

type CardProperties = {
	allowed: boolean;
	customPaymentLevels?: CustomPaymentLevel[];
};

export interface CardTypes {
	[card in typeof AllCards[number]]: CardProperties;
}

export interface Mastercard {
	allowed: boolean;
	customPaymentLevels: CustomPaymentLevel[];
}

export interface CustomPaymentLevel {
	payments: number;
	minCredit: number;
}

export interface Visa {
	allowed: boolean;
}

export interface AmericanExpress {
	allowed: boolean;
}

export interface Diners {
	allowed: boolean;
}

export interface IsracardDebit {
	allowed: boolean;
}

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
