import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'app-button',
	template: `
		<button mat-raised-button (click)="onClick()">
			<ng-content></ng-content>
		</button>
	`,
	// styleUrls: ['./button.component.scss'],
})
export class ButtonComponent implements OnInit {
	@Input() color: 'primary' | 'accent' | 'warn';
	@Input() type: 'submit' | 'button' = 'button';
	@Input() disabled = false;
	@Input() backgroundColor: string;

	@Output() clicked = new EventEmitter<void>();

	constructor() {}

	ngOnInit(): void {}

	onClick() {
		this.clicked.emit();
	}
}
