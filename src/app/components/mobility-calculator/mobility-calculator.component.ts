import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { LikutManualScanWeightToggle } from '@interfaces/likut';
import {
  BehaviorSubject,
  filter,
  fromEvent,
  map,
  Observable,
  startWith,
  Subject,
  takeUntil,
  tap,
} from 'rxjs';

type ValidKeyNumber = '7' | '8' | '9' | '4' | '5' | '6' | '1' | '2' | '3';
type ValidKeyLastRow = 'backspace' | '0' | '.';

type ValidKeys = ValidKeyNumber | ValidKeyLastRow;
// prettier-ignore
const numbers: readonly ValidKeyNumber[] = [
	'7', '8', '9',
	'4', '5', '6',
	'1', '2', '3'
] as const;

const weightInitialState: LikutManualScanWeightToggle = {
  weight: '0',
  packages: '1',
} as const;

@Component({
  selector: 'app-mobility-calculator',
  templateUrl: './mobility-calculator.component.html',
  styleUrls: ['./mobility-calculator.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobilityCalculatorComponent implements OnInit, OnDestroy {
  constructor() {}

  @Input() useWithMultiplier = false;
  @Input() inputCurrentFocus$ = new BehaviorSubject<'weight' | 'packages'>('weight');
  @Input() resetNumber$: Observable<boolean> = new Subject<boolean>();
  @Input() totalWeight;
  @Input() totalPack;

  @Output() readonly numberChange = new EventEmitter<string>();
  @Output() readonly numberWithWeightChange = new EventEmitter<LikutManualScanWeightToggle>();

  numbers = numbers;

  lastRow = ['backspace', '0', '.'] as const;

  shouldAddMultiplierScreen = false;

  currentNumber$ = new BehaviorSubject<string>('0');

  currentNumbersWeight$ = new BehaviorSubject<LikutManualScanWeightToggle>({
    ...weightInitialState,
  });

  isWeightFocused$: Observable<boolean>;
  isPackagesFocused$: Observable<boolean>;

  destroy$ = new Subject<void>();

  isPackagesDirty = false;

  ngOnInit(): void {
    console.log('current weight: ' + this.currentNumbersWeight$.value.weight);
    this.shouldAddMultiplierScreen = Boolean(this.useWithMultiplier);
    this.currentNumber$
      .pipe(takeUntil(this.destroy$))
      .subscribe((val) => this.numberChange.emit(val));
    this.currentNumbersWeight$
      .pipe(takeUntil(this.destroy$))
      .subscribe((val) => this.numberWithWeightChange.emit(val));
    this.resetNumber$.pipe(takeUntil(this.destroy$)).subscribe((val) => this.resetState(val));
    this.isWeightFocused$ = this.inputCurrentFocus$.pipe(map((val) => val === 'weight'));
    this.isPackagesFocused$ = this.inputCurrentFocus$.pipe(map((val) => val === 'packages'));
    this.setupKeyboardListeners();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private getCurrentNumber(): string {
    if (this.shouldAddMultiplierScreen) {
      const currentFocus = this.inputCurrentFocus$.value;
      const currentNumbersWeight = this.currentNumbersWeight$.value;
      return currentNumbersWeight[currentFocus];
    }
    return this.currentNumber$.value;
  }

  private doesHaveDecimal(): boolean {
    const currentNumber = this.getCurrentNumber();
    return currentNumber.includes('.');
  }

  private getAddedNumber(number: string): string {
    const currentNumber = this.getCurrentNumber();
    if (
      this.shouldAddMultiplierScreen &&
      this.inputCurrentFocus$.value === 'packages' &&
      !this.isPackagesDirty
    ) {
      return number;
    }

    return currentNumber + number;
  }

  private setNumber(number: string) {
    if (this.shouldAddMultiplierScreen) {
      this.currentNumbersWeight$.next({
        ...this.currentNumbersWeight$.value,
        [this.inputCurrentFocus$.value]: number,
      });
      return;
    }
    this.currentNumber$.next(number);
  }

  private resetState(isNumberReset: boolean) {
    if (!isNumberReset) return;
    if (this.shouldAddMultiplierScreen) {
      this.isPackagesDirty = false;
      this.currentNumbersWeight$.next({ ...weightInitialState });
      return;
    }
    this.currentNumber$.next('0');
  }

  addNumber(number: string) {
    let addedNumber = this.getAddedNumber(number);

    if (number !== '.' && !this.doesHaveDecimal()) {
      addedNumber = String(Number(addedNumber));
    }
    if (this.shouldAddMultiplierScreen) {
      this.addNumberWithMultiple(number, addedNumber);
      return;
    }

    this.currentNumber$.next(addedNumber);
  }

  addDecimal() {
    if (this.doesHaveDecimal()) return;
    this.addNumber('.');
  }

  clear() {
    const maxLength = Math.max(this.getCurrentNumber().length - 1, 0);
    this.setNumber(this.getCurrentNumber().slice(0, maxLength).padStart(1, '0'));
  }

  addNumberWithMultiple(number: string, addedNumber: string) {
    const currentFocus = this.inputCurrentFocus$.value;
    if (number === '.' && currentFocus === 'packages') return;
    const currentNumbersWeight = this.currentNumbersWeight$.value;

    if (currentFocus === 'packages') {
      this.isPackagesDirty = true;
    }

    this.currentNumbersWeight$.next({
      ...currentNumbersWeight,
      [currentFocus]: addedNumber,
    });
  }

  setupKeyboardListeners() {
    fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(
        map(({ key }) => key.toLowerCase()),
        filter(
          (key) =>
            this.numbers.includes(key as ValidKeyNumber) ||
            this.lastRow.includes(key as ValidKeyLastRow)
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((key) => {
        const typedKey = key as ValidKeys;
        if (this.lastRow.includes(typedKey as ValidKeyLastRow)) {
          switch (typedKey) {
            case 'backspace':
              this.clear();
              return;
            case '.':
              this.addDecimal();
              return;
            case '0':
              this.addNumber('0');
              return;
          }
          return;
        }

        this.addNumber(key);
      });
  }
}
