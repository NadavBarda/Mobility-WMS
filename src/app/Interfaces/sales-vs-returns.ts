export namespace SalesVsReturns {
	export interface Main {
		agentname: string;
		agentcode: string;
		totreturn: number;
		totsale: number;
		ahuz: number;
		company: number;
		yy: number;
		ltotreturn?: number;
		ltotsale?: number;
	}

	export interface PerAgent extends Main {
		clientid: string;
		clientname: string;
	}

	export interface PerClient extends PerAgent {
		mm: number;
	}

	export interface PerMonth extends PerClient {
		productname: string;
		productid: string;
	}
}
