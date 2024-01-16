import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Input } from '@angular/core';

@Component({
	selector: 'app-reclamation-popup-content',
	templateUrl: './reclamation-popup-content.component.html',
	styleUrls: ['./reclamation-popup-content.component.scss'],
})
export class ReclamationPopupContentComponent implements OnInit {
	@Input() product: any;
	@Output() submitted = new EventEmitter();
	constructor(private _fb: FormBuilder) {}

	mockReclamationReasons = [
		{ text: 'מוצר פגום', id: 0 },
		{ text: 'מוצר חסר', id: 1 },
	];

	form = this._fb.group({
		ID: ['', [Validators.required]],
		selectedReason: ['', [Validators.required]],
		remark: ['', [Validators.maxLength(200)]],
	});

	ngOnInit(): void {
		console.log('im alive!');
	}

	submit() {
		this.submitted.emit(this.form.value);
	}
}
