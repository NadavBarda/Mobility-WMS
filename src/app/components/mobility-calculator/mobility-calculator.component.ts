import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { BehaviorSubject, Observable, Subject, takeUntil } from 'rxjs';

@Component({
	selector: 'app-mobility-calculator',
	templateUrl: './mobility-calculator.component.html',
	styleUrls: ['./mobility-calculator.component.scss'],
})
export class MobilityCalculatorComponent implements OnInit, OnDestroy {
	constructor() {}

	currentNumber$ = new BehaviorSubject<string>('0');

	@Output() readonly numberChange = new EventEmitter<string>();

	@Input() resetNumber$: Observable<boolean> = new Subject<boolean>();

	destroy$ = new Subject<void>();
	ngOnInit(): void {
		this.currentNumber$.pipe(takeUntil(this.destroy$)).subscribe(val => this.numberChange.emit(val));
		this.resetNumber$.pipe(takeUntil(this.destroy$)).subscribe(val => (val ? this.currentNumber$.next('0') : null));
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	private doesHaveDecimal(): boolean {
		return this.currentNumber$.value.includes('.');
	}
	getNumber(number: string) {
		if (this.doesHaveDecimal()) {
			this.currentNumber$.next(this.currentNumber$.value + number);
			return;
		}
		this.currentNumber$.next(String(Number(this.currentNumber$.value + number)));
	}

	getOperation(operand: string) {}

	getDecimal() {
		if (this.doesHaveDecimal()) return;
		this.currentNumber$.next(this.currentNumber$.value + '.');
	}
	clear() {
		const maxLength = Math.max(this.currentNumber$.value.length - 1, 0);
		this.currentNumber$.next(this.currentNumber$.value.slice(0, maxLength).padStart(1, '0'));
	}
}
