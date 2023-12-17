import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { AdminTypes, LoginUser } from '../Interfaces/users';
import { LS_KEYS, StorageService } from './storage.service';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class UserService {
	agentEmail$ = new BehaviorSubject('');
	isTestUser$ = new BehaviorSubject(false);
	isAdmin$ = new BehaviorSubject(false);

	constructor(private router: Router, private _ss: StoreService, private _storage: StorageService) {
		this.handleInit();
	}

	updateEmail(email: string) {
		this.agentEmail$.next(email);
	}

	handleInit() {
		const emailFromStorage = this._storage.getAndParseFromLocalstorage('AgentEmail', { parseJSON: false });
		if (emailFromStorage) {
			this.updateEmail(emailFromStorage);
		}

		const admin = this._ss.Admin;
		if (admin) {
			this.isAdmin$.next(admin === 'true');
		}
	}

	updateTestUserState(newValue: boolean) {
		this.isTestUser$.next(newValue);
	}

	updateUserAndRouteIfNotLoggedIn() {
		if (!this.isLoggedIn()) {
			this.router.navigate(['login']);
			return false;
		}

		this.updateUserNameAndAgentId();
		return true;
	}

	updateUserParamsAndInfo(data: { verifiedUser: LoginUser }) {
		const { verifiedUser } = data;
		this.updateUserNameAndAgentId({ userName: verifiedUser.UserName, agentId: verifiedUser.AgentID });
	}

	updateUserNameAndAgentId(input: { userName?: string; agentId?: string } = {}) {
		this._ss.UserNameConnected = input?.userName ?? this._storage.getAndParseFromLocalstorage('UserName', { parseJSON: false });
		this._ss.AgentIdConnected = input?.agentId ?? this._storage.getAndParseFromLocalstorage('AgentId', { parseJSON: false });
	}

	refreshUserParams() {
		const emailFromStorage = this._storage.getAndParseFromLocalstorage('AgentEmail', { parseJSON: false });
		if (emailFromStorage) {
			this.updateEmail(emailFromStorage);
		}

		let admin = this._ss.Admin;
		admin ||= this._storage.getAndParseFromLocalstorage('Admin', { parseJSON: false }) as AdminTypes | null;
		if (admin) {
			this.isAdmin$.next(admin === 'true');
		}
	}

	isLoggedIn() {
		return this._storage.doesKeyExistInStorage('UserName') && this._storage.doesKeyExistInStorage('AgentId');
	}
}
