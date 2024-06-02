export interface Users {
	UserId: number;
	UserName: string;
	Password: string;
	Admin: string;
	Logged: string;
	AgentID: string;
	AgentPassword: string;
	AgentEmail: string;
	AgentPhoneMobile: string;
	AgentExtra1: string;
	AgentExtra2: string;
	AgentWarehouse: string;
}

export interface LoginUser {
	UserId: number;
	UserName: string;
	Password: string;
	Admin: string;
	Logged: string;
	AgentID: string;
	AgentPassword: string;
	AgentEmail: string;
	CustNum: string;
	AgentPhoneMobile: string;
	AgentExtra1: string;
	AgentExtra2: string;
	AgentWarehouse: string;
	HasMainGroup: number;
	AddProduct: number;
	IsHistFirst: number;
	ordon: number;
	hazaon: number;
	reton: number;
	ShowProfit: number;
	IgnorMinPrice: number;
	Email?: string;
}

export interface Submanagers {
	AdminAgent: string;
	Agent: string;
}

export type AdminTypes =
	| 'true'
	| 'false'
	| 'b2b'
	| 'b2bL'
	| 'b2bLM'
	| 'b2bM'
	| 'simple'
	| 'dashboard'
	| 'password'
	| 'melaket'
	| 'checker'
	| 'checkerM'
	| 'Catalog'
	| 'Mekabel'
	| 'b2bei'
	| 'b2bnh'
	| 'b2bp';
