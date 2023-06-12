import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class LoadingService {
	loadingMessage$ = new BehaviorSubject('');
	isLoading$ = new BehaviorSubject<boolean>(false);

	constructor() {}

	private changeLoadingStatus(value: boolean) {
		this.isLoading$.next(value);
	}

	private changeLoadingMessage(message: string) {
		this.loadingMessage$.next(message);
	}

	changeLoadingStatuses(values: { isLoading?: boolean; newMessage?: string }) {
		const { isLoading, newMessage } = values;

		if (newMessage) {
			this.changeLoadingMessage(newMessage);
		}

		if (isLoading !== undefined) {
			this.changeLoadingStatus(isLoading);
		}
	}
}
