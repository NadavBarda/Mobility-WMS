import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MekabelWarehouse } from '@interfaces/likut';
import { LikutService } from '@services/likut.service';
import { decompress } from 'lz-string';

@Component({
	selector: 'app-warehouse-dialog',
	templateUrl: './warehouse-dialog.component.html',
	styleUrls: ['./warehouse-dialog.component.scss'],
})
export class WarehouseDialogComponent implements OnInit {
	constructor(private dialogRef: MatDialogRef<WarehouseDialogComponent>) {}

	_likut = inject(LikutService);
	private _fb = inject(FormBuilder);
	private _router = inject(Router);

	form = this._fb.group({
		warehouse: [<MekabelWarehouse>null, Validators.required],
	});

	warehouses = JSON.parse(decompress(localStorage.getItem('LikutMekabelWarehouses')));
	ngOnInit(): void {
		console.log(this.warehouses);
	}

	async goToChangeWarehouse() {
		await this.closeDialog();
		await this._router.navigate(['/change-warehouse', { state: { warehouse: this.form.value.warehouse } }]);
	}

	closeDialog() {
		this.dialogRef.close();
	}
}
