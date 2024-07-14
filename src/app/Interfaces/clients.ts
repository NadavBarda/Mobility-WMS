import { AllClients } from './SQL-morning-responses';

export interface AllClientsLocal extends AllClients {
	Failed?: boolean;
	Azmana?: string | boolean;
	Ahzara?: string | boolean;
	Azaha?: string | boolean;
	Exit?: string;
	Knisa?: string;
	hasOrderedToday?: boolean;
}
