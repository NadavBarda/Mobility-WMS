import { Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output, SecurityContext } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { BottomPopupService } from '@services/bottom-popup.service';
import { ReclamationService } from '@services/reclamation.service';
import { ServiceCallService } from '@services/service-call.service';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { ServicesToCall } from '../image';

@Component({
	selector: 'app-mobility-image-upload',
	templateUrl: './mobility-image-upload.component.html',
	styleUrls: ['./mobility-image-upload.component.scss'],
})
export class MobilityImageUploadComponent implements OnInit, OnDestroy {
	private _bottomPopup = inject(BottomPopupService);
	private sanitizer = inject(DomSanitizer);
	private _reclamation = inject(ReclamationService);
	private _serviceCall = inject(ServiceCallService);
	constructor() {}

	@Input() index: number;

	@Input() imagePrefix: string = '';

	@Input() externalServiceToCall: ServicesToCall = 'reclamation';

	@Output() readonly finished = new EventEmitter<File>();

	@Output() readonly startedUploading = new EventEmitter<void>();

	image$ = new BehaviorSubject<{ file: File | null; preview: SafeUrl }>({ file: null, preview: '' });

	status$ = new BehaviorSubject<'idle' | 'uploading' | 'success' | 'error'>('idle');

	destroy$ = new Subject<void>();

	ngOnInit(): void {
		this.status$.pipe(takeUntil(this.destroy$)).subscribe(status => {
			if (status === 'success') {
				this.finished.emit(this.image$.value.file);
			}
		});
	}

	ngOnDestroy(): void {
		if (this.image$.value.preview) {
			URL.revokeObjectURL(this.image$.value.preview as string);
		}
		this.destroy$.next();
		this.destroy$.complete();
	}

	onFileSelected(event: Event) {
		if (!(event.target instanceof HTMLInputElement)) {
			throw new Error('event.target is not an HTMLInputElement');
		}
		const input = event.target;
		if (!input.files?.length) {
			return;
		}
		let file = input.files[0];
		const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
		if (!allowedTypes.includes(file.type)) {
			this.status$.next('error');
			this._bottomPopup.show('סוג תמונה אינו נתמך');
			return;
		}

		file = new File([file], `${this.imagePrefix}-${this.index + 1}.jpg`, { type: file.type });
		this.handleReadingAndUpload(file);
	}

	handleReadingAndUpload(file: File) {
		const reader = new FileReader();

		reader.onload = (e: ProgressEvent<FileReader>) => {
			const preview: string = typeof e.target.result === 'string' ? e.target.result : URL.createObjectURL(file);

			// if (environment.development) {
			// 	console.log('skipping upload in development');
			// 	const safePreview: SafeUrl = this.sanitizer.sanitize(SecurityContext.URL, preview);
			// 	this.image$.next({ file, preview: safePreview });
			// 	this.status$.next('success');
			// 	this._bottomPopup.show('תמונה עלתה בהצלחה!');

			// 	return;
			// }

			this.status$.next('uploading');
			this.uploadImageToServer(file)
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						const safePreview: SafeUrl = this.sanitizer.sanitize(SecurityContext.URL, preview);
						this.image$.next({ file, preview: safePreview });
						this.status$.next('success');
						this._bottomPopup.show('תמונה עלתה בהצלחה!');
					},
					error: err => {
						this.markAsError();
						console.error(err);
					},
				});
		};
		reader.readAsDataURL(file);
		this.status$.next('idle');
	}

	markAsError() {
		this.status$.next(this.image$.value.file ? 'idle' : 'error');

		this._bottomPopup.show('העלאת תמונה נכשלה');
	}

	uploadImageToServer(file: File) {
		if (!file) {
			throw new Error('no file');
		}
		// TODO make this generic, without importing the services
		switch (this.externalServiceToCall) {
			case 'reclamation':
				return this._reclamation.uploadImageToServer(file);
			case 'serviceCall':
				return this._serviceCall.uploadImageToServer(file);
			default:
				throw new Error('Invalid service to call');
		}
	}
}
