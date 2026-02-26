import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { dateFormatValidator } from '@utils/FormValidators';

@Component({
  selector: 'app-edit-tokef-dialog',
  templateUrl: './edit-tokef-dialog.component.html',
  styleUrls: ['./edit-tokef-dialog.component.scss'],
})
export class EditTokefDialogComponent implements AfterViewInit {
  @ViewChild('firstInput') firstInput!: ElementRef<HTMLInputElement>;
  constructor(private dialogRef: MatDialogRef<EditTokefDialogComponent>) {}

  tokefForm = new FormControl('', [dateFormatValidator]);

  close(): void {
    this.dialogRef.close();
  }

  ngAfterViewInit(): void {
    this.dialogRef.afterOpened().subscribe(() => {
      // נותן לפוקוס להתבצע לאחר שהדיאלוג באמת פתוח
      setTimeout(() => this.firstInput.nativeElement.focus());
    });
  }

  saveTokef(): void {
    if (this.tokefForm.valid) {
      this.dialogRef.close(this.tokefForm.value);
    }
  }

  onDateInput(event: Event): void {
    let value = (event.target as HTMLInputElement).value;
    value = value.replace(/\D/g, ''); // הסר כל מה שאינו ספרה

    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    if (value.length > 5) {
      value = value.slice(0, 5) + '/' + value.slice(5);
    }

    this.tokefForm.setValue(value.slice(0, 8), { emitEvent: false });
  }

  tokefChange(event: Event) {
    console.log(event);
  }
}
