import { AfterViewInit, Component, inject, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import SignaturePad from 'signature_pad';
import { SignatureService } from 'src/app/services/signature.service';

@Component({
	selector: 'app-signature',
	template: `
		<div class="popup__signature-fullscreen__wrapper">
			<canvas id="signature" width="270" (mousedown)="signatureOK = true" (pointerdown)="signatureOK = true"></canvas>
			<button class="order-step__block-button" (click)="finalizeSignature()" [ngClass]="{ 'order-step__block-button_green': signatureOK }">אשר חתימה</button>
			<button class="order-step__block-button order-step__block-button_red" (click)="toggleSignaturePopupAndPrepareSignatureCanvas('close')">סגור</button>
		</div>
	`,
	styleUrls: ['./signature.component.scss'],
})
export class SignatureComponent implements OnInit, AfterViewInit {
	private _signature = inject(SignatureService);
	private matDialogRef = inject(MatDialogRef);

	isSignaturePopupOpen = false;
	signatureOK = false;

	signatureFinalized = false;

	signaturePad: SignaturePad | undefined;

	constructor() {}

	ngOnInit(): void {}

	ngAfterViewInit(): void {
		this.setupSignaturePad();
	}

	finalizeSignature() {
		this.signatureFinalized = true;
		// this.signatureFinalizedEvent.emit(this.signaturePad.toDataURL());
		this.toggleSignaturePopupAndPrepareSignatureCanvas('close');
	}

	toggleSignaturePopupAndPrepareSignatureCanvas(mode: 'open' | 'close') {
		if (mode === 'close') {
			if (this.signatureFinalized) {
				this.isSignaturePopupOpen = false;
				this.closePopup();
				return;
			}
			this.isSignaturePopupOpen = this.signatureOK = false;
			return;
		}

		if (mode === 'open') {
			if (this.signatureFinalized) {
				return;
			}
			this.isSignaturePopupOpen = true;

			setTimeout(() => {
				this.setupSignaturePad();
			}, 0);
		}
	}

	setupSignaturePad() {
		const canvas = document.getElementById('signature') as HTMLCanvasElement | null;

		if (!canvas) {
			this.isSignaturePopupOpen = false;
			return;
		}
		this.signaturePad = new SignaturePad(canvas, {
			backgroundColor: 'white',
      
		});

		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.strokeStyle = '#BADA55';
		ctx.lineJoin = 'round';
		ctx.lineCap = 'round';
	}

	closePopup() {
		this.matDialogRef.close();
	}
}
