import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import {
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  FormControl,
  FormGroup,
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { Subject, takeUntil, finalize } from 'rxjs';
import { StoreService } from '@services/store.service';

// Define the form interface for Type Safety
interface OrderForm {
  emailOption: FormControl<string>;
  manualEmail: FormControl<string | null>;
}

@Component({
  selector: 'app-order-from-armory-popup',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
  ],
  templateUrl: './order-from-armory-popup.component.html',
  styleUrls: ['./order-from-armory-popup.component.scss'],
})
export class OrderFromArmoryPopupComponent implements OnInit, OnDestroy {
  form!: FormGroup<OrderForm>;
  isLoading = false;
  clientEmail: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private store: StoreService,
    public dialogRef: MatDialogRef<OrderFromArmoryPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.initClientData();
    this.initForm();
    this.listenToOptionChanges();
  }

  private initClientData(): void {
    const info = this.store.OneClientInfo;
    this.clientEmail = info?.CustEmail || info?.CustEMail || null;
  }

  private initForm(): void {
    const initialOption = this.clientEmail ? 'client' : 'manual';

    this.form = this.fb.group<OrderForm>({
      emailOption: this.fb.nonNullable.control(initialOption),
      manualEmail: this.fb.control('', this.getEmailValidators(initialOption)),
    });
  }

  private listenToOptionChanges(): void {
    this.form.controls.emailOption.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((option) => {
        const manualControl = this.form.controls.manualEmail;
        manualControl.setValidators(this.getEmailValidators(option));
        manualControl.updateValueAndValidity();
      });
  }

  private getEmailValidators(option: string) {
    return option === 'manual' ? [Validators.required, Validators.email] : [];
  }

  onSend(): void {
    if (this.form.invalid) return;

    const email =
      this.form.value.emailOption === 'client' ? this.clientEmail : this.form.value.manualEmail;

    this.isLoading = true;
    const payload = {
      email,
      clientId: this.store.OneClientInfo?.ClientId,
      agentId: this.store.AgentIdConnected,
    };

    this.http
      .post('YOUR_API_URL', payload)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(() => this.dialogRef.close(true));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
