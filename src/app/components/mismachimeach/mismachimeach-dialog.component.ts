import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MismachimeachComponent } from './mismachimeach.component';

@Component({
  selector: 'app-mismachimeach-dialog',
  standalone: true,
  imports: [CommonModule, MismachimeachComponent, MatDialogModule],
  template: `
    <div style="width: 100%; height: 100%; position: relative; background: #f8f9fa;">
      <button
        mat-dialog-close
        style="position: absolute; top: 10px; right: 10px; z-index: 999; font-size: 2rem; background: none; border: none; cursor: pointer;"
      >
        ×
      </button>
      <app-mismachimeach
        [mismachim]="data.mismachim"
        style="height: 100%; display: block; overflow-y: auto"
      ></app-mismachimeach>
    </div>
  `,
})
export class MismachimeachDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<MismachimeachDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { mismachim: any[] }
  ) {}
}
