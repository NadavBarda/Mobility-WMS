import { Component, OnInit, inject, Input, EventEmitter, Output } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { CommonModule } from '@angular/common';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { changeWarehouseText } from '../../../change-warehouse.constants';
import { SignaturePadComponent } from '../../../../../shared/components/signature-pad/signature-pad.component';
import { WarehouseFinishData } from '@interfaces/warehouse-move';

@Component({
  selector: 'app-warehouse-finish-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, SignaturePadComponent],
  templateUrl: './warehouse-finish-form.component.html',
  styleUrls: ['./warehouse-finish-form.component.scss'],
})
export class WarehouseFinishFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private storeService = inject(StoreService);

  @Input() initialData: Partial<WarehouseFinishData> = {};
  @Output() save = new EventEmitter<WarehouseFinishData>();
  @Output() send = new EventEmitter<WarehouseFinishData>();

  public form!: FormGroup;
  public texts = changeWarehouseText.finish.form;

  ngOnInit() {
    this.form = this.fb.group({
      name: [
        this.initialData.name || this.storeService.UserNameConnected || '',
        Validators.required,
      ],
      remarks: [this.initialData.remarks || ''],
      signature: [this.initialData.signature || null, Validators.required],
    });
  }

  private validateAndGetData(): WarehouseFinishData | null {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return null;
    }
    return this.form.getRawValue();
  }

  onSaveClick() {
    const data = this.validateAndGetData();
    if (data) this.save.emit(data);
  }

  onSendClick() {
    const data = this.validateAndGetData();
    if (data) this.send.emit(data);
  }
}
