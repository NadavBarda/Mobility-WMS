import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, ViewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-edit-eitur-dialog',
  templateUrl: './edit-eitur-dialog.component.html',
  styleUrls: ['./edit-eitur-dialog.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatButtonModule, MatDialogModule],
})
export class EditEiturDialogComponent {
  eiturForm = new FormControl('');

  constructor(
    private dialogRef: MatDialogRef<EditEiturDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { uuid: string; eitur: string }
  ) {
    if (data?.eitur) {
      this.eiturForm.setValue(data.eitur.replace(/\*/g, ''));
    }
  }

  close(): void {
    this.dialogRef.close({ submit: false, eitur: '' });
  }

  saveEitur(): void {
    this.dialogRef.close({ submit: true, eitur: this.eiturForm.value });
  }

  preventAsterisk(event: KeyboardEvent): void {
    if (event.key === '*') {
      event.preventDefault();
    }
  }
}
