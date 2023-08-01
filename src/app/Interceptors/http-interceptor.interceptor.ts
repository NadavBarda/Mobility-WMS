import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpEventType, HttpResponse } from '@angular/common/http';
import { catchError, map, Observable, tap } from 'rxjs';
import { LoadingService } from '../services/loading.service';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
	constructor(private _loading: LoadingService) {}

	intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		if (!location.pathname.includes('alert') && !location.pathname.includes('likut') && !location.pathname.includes('truck-loading')) {
			return next.handle(request);
		}
		this._loading.changeLoadingStatuses({ isLoading: true });
		return next
			.handle(request)
			.pipe(
				catchError(err => {
					this._loading.changeLoadingStatuses({ isLoading: false });
					return err;
				}),
			)
			.pipe(
				map<HttpEvent<any>, any>((evt: HttpEvent<any>) => {
					if (evt instanceof HttpResponse) {
						this._loading.changeLoadingStatuses({ isLoading: false });
						this._loading.changeMessageBackToDefault();
					}
					return evt;
				}),
			);
	}
}
