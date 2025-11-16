import { Component, OnInit, inject, Input, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { changeWarehouseText } from '../../../change-warehouse.constants';

export interface WarehouseFinishData {
  name: string;
  remarks: string;
}

@Component({
  selector: 'app-warehouse-finish-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule], // <-- Added ReactiveFormsModule
  templateUrl: './warehouse-finish-form.component.html',
  styleUrls: ['./warehouse-finish-form.component.scss'],
})
export class WarehouseFinishFormComponent implements OnInit {
  private fb = inject(FormBuilder);

  @Input() initialData: Partial<WarehouseFinishData> = {};

  @Output() save = new EventEmitter<WarehouseFinishData>();
  @Output() send = new EventEmitter<WarehouseFinishData>();

  public texts = changeWarehouseText.finish.form;
  public form!: FormGroup;

  constructor() {}

  ngOnInit() {
    this.form = this.fb.group({
      name: [this.initialData.name || '', Validators.required],
      remarks: [this.initialData.remarks || ''],
    });
  }

  onSaveClick() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return; // Stop if form is invalid
    }
    // 3. Emit the raw value for the parent to handle
    this.save.emit(this.form.getRawValue());
  }

  onSendClick() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    this.send.emit(this.form.getRawValue());
  }
}
