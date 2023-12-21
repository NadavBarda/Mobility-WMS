import { Component, forwardRef, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
	selector: 'app-masked-input',
	template: `<input [value]="displayValue" (input)="onInput($event)" />`,
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => MaskedInputComponent),
			multi: true,
		},
	],
})
export class MaskedInputComponent implements ControlValueAccessor {
	@Input() mask: (value: string) => string;

	private _value: string;
	get value(): string {
		return this._value;
	}
	set value(value: string) {
		this._value = value;
		this.displayValue = this.mask ? this.mask(value) : value;
		this.onChange(value);
	}

	displayValue: string;

	onChange = (value: string) => {};
	onTouched = () => {};

	writeValue(value: string): void {
		this.value = value;
	}

	registerOnChange(fn: (value: string) => void): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: () => void): void {
		this.onTouched = fn;
	}

	onInput(event: Event): void {
		const value = (event.target as HTMLInputElement).value;
		this.value = value;
	}
}
