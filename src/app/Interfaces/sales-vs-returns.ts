export interface SalesVsReturns {
	agentname: string;
	agentcode: string;
	totreturn: number;
	totsale: number;
	ahuz: number;
	company: number;
	yy: number;
	ltotreturn?:number;
	ltotsale?:number;
}

export interface SalesVsReturnsPerAgent extends SalesVsReturns{
	clientid: string;
	clientname: string;
}

export interface SalesVsReturnsPerAgentPerClient extends SalesVsReturnsPerAgent {
	mm: number;
}

export interface SalesVsReturnsPerAgentPerClientPerMonth extends SalesVsReturnsPerAgentPerClient {
	productname: string;
	productid: string;
}
