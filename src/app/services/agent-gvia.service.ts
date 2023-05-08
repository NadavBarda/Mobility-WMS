import { Injectable } from '@angular/core';
import { Gvia } from '../Interfaces/gvia';

@Injectable({
	providedIn: 'root',
})
export class AgentGviaService {
	AgentsSalesAll: Gvia[] = [];
	AgentsSalesAllResponse: Gvia[] = [];
	AgentsSalesAllSecond: Gvia[] = [];
	AgentsSalesAllSecondObject: Record<string, Gvia[]> = {};

	constructor() {}
}
