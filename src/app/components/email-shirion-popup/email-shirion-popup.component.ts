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
import { UserService } from 'src/app/services/user.service';
import { Observable } from 'rxjs';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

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
    MatRadioModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './email-shirion-popup.component.html',
  styleUrls: ['./email-shirion-popup.component.scss'],
})
export class EmailShirionPopupComponent {
  private fb = inject(FormBuilder);
  private shirionService = inject(ShirionService);
  private storeService = inject(StoreService);
  public userService = inject(UserService);
  private bottomPopup = inject(BottomPopupService);
  public dialogRef = inject<MatDialogRef<EmailShirionPopupComponent>>(MatDialogRef);

  form: FormGroup;
  isLoading = false;
  clientHasEmail: string = '';
  agentEmail$: Observable<string> = this.userService.agentEmail$;
  windowWidth = window.innerWidth;

  constructor() {
    this.form = this.fb.group({
      emailRadio: ['user'],
      email: ['', Validators.email],
    });

    const clientEmail: string | false =
      this.storeService.OneClientInfo?.CustEMail ||
      this.storeService.OneClientInfo?.CustEmail ||
      false;

    if (clientEmail) {
      this.clientHasEmail = clientEmail;
      this.form.get('emailRadio')?.setValue('client');
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSend(): void {
    if (this.form.invalid) {
      return;
    }

    const radioValue = this.form.get('emailRadio')?.value;

    let email = '';

    if (radioValue === 'client') {
      email = this.clientHasEmail;
    } else if (radioValue === 'user') {
      email = this.userService.agentEmail$.value;
    } else if (radioValue === 'custom') {
      email = this.form.get('email')?.value;
      if (!email || this.form.get('email')?.invalid) {
        this.bottomPopup.show('נא להזין כתובת דוא"ל תקינה');
        return;
      }
    }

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
