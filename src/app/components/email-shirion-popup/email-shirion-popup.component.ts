import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { finalize } from 'rxjs/operators';
import { ShirionService } from 'src/app/services/shirion.service';
import { StoreService } from 'src/app/services/store.service';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';

@Component({
  selector: 'app-email-shirion-popup',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './email-shirion-popup.component.html',
  styleUrls: ['./email-shirion-popup.component.scss'],
})
export class EmailShirionPopupComponent {
  private fb = inject(FormBuilder);
  private shirionService = inject(ShirionService);
  private storeService = inject(StoreService);
  private bottomPopup = inject(BottomPopupService);
  public dialogRef = inject<MatDialogRef<EmailShirionPopupComponent>>(MatDialogRef);

  form: FormGroup;
  isLoading = false;

  constructor() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSend(): void {
    if (this.form.invalid) {
      return;
    }

    const email = this.form.get('email')?.value;
    const agentId = this.storeService.AgentIdConnected;
    const clientId = this.storeService.OneClientInfo?.ClientId;

    if (!agentId || !clientId) {
      console.error('AgentID or ClientID missing');
      return;
    }

    this.isLoading = true;
    this.shirionService
      .sendShirion(agentId, clientId, email)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res) => {
          console.log('Shirion email sent successfully', res);
          this.bottomPopup.show('המייל נשלח בהצלחה');
          this.dialogRef.close(true);
        },
        error: (err) => {
          console.error('Error sending Shirion email', err);
          // Optionally handle error (e.g. show snackbar)
        },
      });
  }
}
