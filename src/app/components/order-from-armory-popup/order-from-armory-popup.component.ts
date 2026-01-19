import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { finalize } from 'rxjs/operators';
import { StoreService } from '@services/store.service';
import { MatRadioModule } from '@angular/material/radio';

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
    HttpClientModule,
    MatRadioModule,
  ],
  templateUrl: './order-from-armory-popup.component.html',
  styleUrls: ['./order-from-armory-popup.component.scss'],
})
export class OrderFromArmoryPopupComponent {
  form: FormGroup;
  isLoading = false;
  clientEmail: string | null = null;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private storeService: StoreService,
    public dialogRef: MatDialogRef<OrderFromArmoryPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    const clientInfo = this.storeService.OneClientInfo;
    this.clientEmail = clientInfo?.CustEmail || clientInfo?.CustEMail || null;

    this.form = this.fb.group({
      emailOption: [this.clientEmail ? 'client' : 'manual', Validators.required],
      manualEmail: [''],
    });

    // Set initial validation
    this.updateValidity(this.form.get('emailOption')?.value);

    // Listen to changes
    this.form.get('emailOption')?.valueChanges.subscribe((option) => {
      this.updateValidity(option);
    });
  }

  private updateValidity(option: string) {
    const manualEmailControl = this.form.get('manualEmail');
    if (option === 'manual') {
      manualEmailControl?.setValidators([Validators.required, Validators.email]);
    } else {
      manualEmailControl?.clearValidators();
    }
    manualEmailControl?.updateValueAndValidity();
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSend(): void {
    if (!this.form.valid) {
      return;
    }
    const emailToSend =
      this.form.get('emailOption')?.value === 'client'
        ? this.clientEmail
        : this.form.get('manualEmail')?.value;

    if (!emailToSend) {
      return;
    }

    this.isLoading = true;

    const formData = {
      email: emailToSend,
      clientId: this.storeService.OneClientInfo?.ClientId,
      agentId: this.storeService.AgentIdConnected,
    };

    this.http
      .post('https://jsonplaceholder.typicode.com/posts', formData)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe((response) => this.dialogRef.close(true));
  }
}
