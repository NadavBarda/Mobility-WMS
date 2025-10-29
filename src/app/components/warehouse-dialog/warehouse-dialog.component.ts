import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MekabelWarehouse } from '@interfaces/likut';
import { LikutService } from '@services/likut.service';
import { decompress } from 'lz-string';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-warehouse-dialog',
  templateUrl: './warehouse-dialog.component.html',
  styleUrls: ['./warehouse-dialog.component.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatInputModule,
    MatAutocompleteModule,
    MatDialogModule,
    MatButtonModule,
    CommonModule,
  ],
})
export class WarehouseDialogComponent implements OnInit {
  constructor(private dialogRef: MatDialogRef<WarehouseDialogComponent>) {}

  _likut = inject(LikutService);
  private _fb = inject(FormBuilder);
  private _router = inject(Router);

  form = this._fb.group({
    warehouse: [<MekabelWarehouse>null, Validators.required],
  });

  warehouses = localStorage.getItem('LikutMekabelWarehouses')
    ? JSON.parse(decompress(localStorage.getItem('LikutMekabelWarehouses')))
    : [];
  ngOnInit() {
    console.log(1);
  }

  goToChangeWarehouse() {
    this.closeDialog();
    // const result = {
    // 	warehouse: {
    // 		warehouseId: this.form.value.warehouse.warehouse,
    // 		WarehouseName: this.form.value.warehouse.WarehouseName,
    // 	},
    // 	supplier: {},
    // };
    // this._likut.handleUpdateOpenMekabelTaskWithSupplierAndWarehouseAndResolveIfShouldRouteToLikutMekabel(result);
    // this._router.navigate(['likut', 'tasks', 'mekabel'], { queryParams: { new: true } });
    // console.log(1545);

    this._router.navigate(['/change-warehouse'], {
      queryParams: { warehouse: this.form.value.warehouse },
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
