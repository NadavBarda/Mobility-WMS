import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class UserService {
	agentEmail$ = new BehaviorSubject('');
	isTestUser$ = new BehaviorSubject(false);

	constructor() {
		this.handleInit();
	}

	updateEmail(email: string) {
		this.agentEmail$.next(email);
	}

	handleInit() {
		const emailFromStorage = localStorage.getItem('AgentEmail');
		if (emailFromStorage) {
			this.updateEmail(emailFromStorage);
		}
	}

	updateTestUserState(newValue: boolean) {
		this.isTestUser$.next(newValue);
	}
}
