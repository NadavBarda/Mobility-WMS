import { Component, inject, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  LikutBarcodeScanItem,
  LikutManualScanWeightToggle,
  LikutSubSQL,
  ScanHistoryItem,
  scanHistoryOriginSource,
} from '@interfaces/likut';
import { AlertService } from '@services/alert.service';
import { LikutScanService } from '@services/likut-scan.service';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { MAXIMUM_PACK_QUANTITY } from '@utils/constants-products';
import { validateNotSpecificValue } from '@utils/FormValidators';
import { formatNumberToMaxPrecision } from '@utils/functions';
import { Subject, map, combineLatest, takeUntil, BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-likut-task-manually-add-scan',
  templateUrl: './likut-task-manually-add-scan.component.html',
  styleUrls: [`./likut-task-manually-add-scan.component.scss`],
})
export class LikutTaskManuallyAddScanComponent implements OnInit, OnDestroy {
  _likutScan = inject(LikutScanService);
  private fb = inject(FormBuilder);
  private _ss = inject(StoreService);
  private _likut = inject(LikutService);
  private _alert = inject(AlertService);
  private dialogRef = inject(MatDialogRef<LikutTaskManuallyAddScanComponent>);

  readonly LIKUT_MIN_WEIGHT = +this._ss.CustomerInformation.LikutMinWeight;
  readonly LIKUT_MAX_WEIGHT =
    this._ss.CustomerInformation.LikutMaxWeight === '0'
      ? 30
      : +this._ss.CustomerInformation.LikutMaxWeight;

  constructor(
    @Inject(MAT_DIALOG_DATA)
    private data: { likut: LikutSubSQL; useOnlyOneScan?: boolean; isSurface?: boolean }
  ) {}

  private readonly MAX_PRECISION = 3;
  private readonly pattern = `^[0-9]+(\.[0-9]{0,${this.MAX_PRECISION}})?$`;
  private readonly validators = [
    Validators.required,
    Validators.max(MAXIMUM_PACK_QUANTITY),
    Validators.pattern(this.pattern),
    validateNotSpecificValue('0'),
  ];

  form = this.fb.group({
    quantity: [<string>null, this.validators],
    weight: [<string>null],
    packages: [<string>null],
  });

  readonly likut = this.data.likut;

  toggleMode$ = new BehaviorSubject<'weight' | 'packages'>('weight');

  submitQuantity$ = new Subject<boolean>();

  shouldUseMultiplierCalculator =
    this._ss.CustomerInformation.LikutScanner_CalculatorToggle === '1';

  useOnlyOneScan = false;
  total = 0;
  packSum = 0;
  isSurface: boolean;

  private readonly destroy$ = new Subject<void>();

  ngOnInit() {
    this.isSurface = this.data.isSurface;
    this.total = this._likutScan.getTotalCollected(this.likut, 0, 'quantity');
    // this._likutScan.likutBarcodeScansDisplay$.subscribe(value => {
    // 	this.packSum = value.reduce((sum, item) => sum + (item.packQty || 0), 0);
    // });
    this.packSum = this._likutScan.getTotalCollected(this.likut, 0, 'packQty');
    console.log('packSum ' + this.packSum);
    console.log('total ' + this.total);

    if (this.data.useOnlyOneScan != undefined) {
      this.useOnlyOneScan = this.data.useOnlyOneScan;
      this.shouldUseMultiplierCalculator = !this.useOnlyOneScan;
    }
    if (this.shouldUseMultiplierCalculator) {
      this.form.controls.quantity.disable();
      this.form.controls.quantity.clearValidators();
      this.form.controls.weight.setValidators(this.validators);
      this.form.controls.packages.setValidators(this.validators);
    }

    const weight1 = this.translateQuantityToFormattedNumber('weight');
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  close() {
    this.dialogRef.close();
  }

  async onSubmit() {
    // this.total = this._likutScan.getTotalCollected(this.likut);
    this.total = this._likutScan.getTotalCollected(this.likut, 0, 'quantity');

    if (this.form.invalid) {
      return;
    }

    if (this.useOnlyOneScan) {
      this.dialogRef.close(this.form.value);
      return;
    }

    const scansAdded: LikutBarcodeScanItem[] = [];

    if (this.shouldUseMultiplierCalculator) {
      const scans = this.registerSubmitWithMultiplier();
      console.log(scans);
      // this._likutScan.likutBarcodeScansDisplay$.subscribe(value => {
      // 	this.packSum = value.reduce((sum, item) => sum + (item.packQty || 0), 0);
      // });
      this.packSum = this._likutScan.getTotalCollected(this.likut, 0, 'packQty');

      scansAdded.push(...scans);
    } else {
      const scan = this.registerSubmit();
      scansAdded.push(scan);
    }

    // check quantities if likut total quantity is active
    if (this._likut.hasLikutCheckTotalQuantity) {
      // this.total = this._likutScan.getTotalCollected(this.likut);
      this.total = this._likutScan.getTotalCollected(this.likut, 0, 'quantity');
      if (!this.isSurface) {
        if (
          +this.form.value.weight < this.LIKUT_MIN_WEIGHT ||
          +this.form.value.weight > this.LIKUT_MAX_WEIGHT
        ) {
          const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
            `משקל חורג מהתווך האם ברצונך להמשיך?`
          );
          if (!confirmation) {
            for (const scan of scansAdded) {
              this._likutScan.handleRemoveFromScanHistory(scan.uuid);
            }
            return;
          }
        }
      }
      console.log(this.total);

      if (this._likutScan.handleShouldConfirmQuantityForTask(this.likut)) {
        const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
          `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
        );
        if (!confirmation) {
          for (const scan of scansAdded) {
            this._likutScan.handleRemoveFromScanHistory(scan.uuid);
          }
          return;
        }
      }
    }

    this.resolveCleanFormControls();

    this.updateQuantitySubmitted();
  }

  translateQuantityToFormattedNumber(controlName: 'quantity' | 'weight'): number {
    const quantity = +this.form.value[controlName];

    return +formatNumberToMaxPrecision(quantity, this.MAX_PRECISION);
  }

  cleanFormControl(controlName: keyof typeof this.form.controls) {
    this.form.controls[controlName].reset();
    this.form.controls[controlName].setErrors(null);
    this.form.controls[controlName].markAsPristine();
    this.form.controls[controlName].markAsUntouched();
  }

  registerSubmit(): LikutBarcodeScanItem {
    const weight = this.translateQuantityToFormattedNumber('quantity');

    return this._likutScan.addCustomBarcodeScan({
      quantity: weight,
      task: this.likut,
      source: scanHistoryOriginSource.popupScreen_Manual,
      barcode: '',
    });
  }

  registerSubmitWithMultiplier() {
    const weight = this.translateQuantityToFormattedNumber('weight');
    const packages = this.form.controls.packages.value;
    console.log(packages);
    const scans = [];

    if (!this.isSurface) {
      for (let i = 0; i < +this.form.controls.packages.value; i++) {
        const scan = this._likutScan.addCustomBarcodeScan({
          quantity: weight,
          task: this.likut,
          source: scanHistoryOriginSource.popupScreen_Manual,
          barcode: '',
        });
        scans.push(scan);
      }
    } else {
      const scan = this._likutScan.addCustomBarcodeScan({
        quantity: weight,
        task: this.likut,
        source: scanHistoryOriginSource.popupScreen_Manual,
        barcode: '',
        isSurface: this.isSurface,
        packSum: +packages,
      });
      console.log(scan);
    }

    return scans;
  }

  quantityChanged(newValue: string) {
    this.form.controls.quantity.setValue(newValue);
  }

  quantityWithWeightChanged(newValue: LikutManualScanWeightToggle) {
    this.form.controls.weight.setValue(newValue.weight);
    this.form.controls.packages.setValue(newValue.packages);
  }

  toggleBetweenModes(mode: 'weight' | 'packages') {
    this.toggleMode$.next(mode === 'weight' ? 'packages' : 'weight');
  }

  updateQuantitySubmitted() {
    this.submitQuantity$.next(true);

    if (this.shouldUseMultiplierCalculator) {
      this.toggleBetweenModes('packages');
    }
  }

  resolveCleanFormControls() {
    if (this.shouldUseMultiplierCalculator) {
      for (const control of ['weight', 'packages'] as const) {
        this.cleanFormControl(control);
      }
      return;
    }
    this.cleanFormControl('quantity');
  }
}
