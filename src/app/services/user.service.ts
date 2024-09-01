import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { RALLYANCE_RECLAMATOR_ADMIN } from '../Interfaces/reclamations';
import { AdminTypes, LoginUser, Users } from '../Interfaces/users';
import { FormattedLog } from '../Utility/FormattedConsole';
import { LoadingService } from './loading.service';
import { LS_KEYS, StorageService } from './storage.service';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class UserService {
	private _loading = inject(LoadingService);
	agentEmail$ = new BehaviorSubject('');
	isTestUser$ = new BehaviorSubject(false);
	isAdmin$ = new BehaviorSubject(false);
	isRallyanceReclamator$ = new BehaviorSubject(false);
	isVanSaleUser$ = new BehaviorSubject(false);

	isCheckingUserLoggedStatus$ = new BehaviorSubject(false);
	lastTimeUserLoggedChecked: number = 0;

	constructor(private _ss: StoreService, private _storage: StorageService) {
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

		const admin: AdminTypes | null = this._ss.Admin || (localStorage.getItem('Admin') as AdminTypes | null);
		if (admin) {
			this.isAdmin$.next(admin === 'true' || admin.includes('true'));
			this.isRallyanceReclamator$.next(admin.toLowerCase().includes(RALLYANCE_RECLAMATOR_ADMIN));
			this.isVanSaleUser$.next(admin.toLowerCase().includes('vansale'));
			if (environment.development) {
				this.isVanSaleUser$.next(true);
				FormattedLog.log({ area: 'UserService', message: 'VanSaleUser is set to true in development mode' });
			}
		}
	}

	updateTestUserState(newValue: boolean) {
		this.isTestUser$.next(newValue);
	}

	updateUserParamsAndInfo(data: { verifiedUser: LoginUser }) {
		const { verifiedUser } = data;
		this._ss.UserNameConnected = verifiedUser.UserName;
		this._ss.AgentIdConnected = verifiedUser.AgentID;
	}

	refreshUserParams() {
		this.handleInit();
	}

	isLoggedIn() {
		return this._storage.doesKeyExistInStorage('UserName') && this._storage.doesKeyExistInStorage('AgentId');
	}

	shouldDisconnetUser(user: Users | { Logged: string }) {
		const { Logged } = user;
		return Logged === '2';
	}

	initiateUserLoggedStatusCheck() {
		if (this.isCheckingUserLoggedStatus$.value || !this._ss.AgentIdConnected || this.lastTimeUserLoggedChecked + 10000 > Date.now()) {
			return;
		}

		this.isCheckingUserLoggedStatus$.next(true);

		const agentId = this._ss.AgentIdConnected;

		this._ss.checkCurrentLoggedStatusForUser(agentId).subscribe({
			next: res => {
				this.isCheckingUserLoggedStatus$.next(false);
				if (typeof res === 'string' || typeof res.body === 'string' || !res.body.recordset.length) {
					return;
				}

				this.handleShouldDisconnectUser(res.body.recordset[0]);
			},
			error: err => {
				this._ss.GetAllAgents().subscribe({
					next: res => {
						this.isCheckingUserLoggedStatus$.next(false);
						if (typeof res === 'string') return;
						this.handleShouldDisconnectUser(res.recordset);
					},
					error: err => {
						this.isCheckingUserLoggedStatus$.next(false);
						console.log(err);
					},
				});
				return;
			},
		});
	}

	handleShouldDisconnectUser(input: Users | Users[] | { Logged: string }) {
		const user = Array.isArray(input) ? input.find(u => u.AgentID === this._ss.AgentIdConnected) : input;

		this.lastTimeUserLoggedChecked = Date.now();
		if (!this.shouldDisconnetUser(user)) return;
		this.isCheckingUserLoggedStatus$.next(true);

		// this.LoggoutPop = true;

		this._loading.changeLoadingStatuses({ isLoading: true, newMessage: 'הנך מנותק מהמערכת' });
		setTimeout(() => {
			this._storage.clearAllSavedData();
			location.reload();
		}, 500);
	}
}
