import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { map, Observable } from 'rxjs';
import { startWith } from 'rxjs/operators';

@Component({
  selector: 'app-add-item-dialog',
  templateUrl: './add-item-dialog.component.html',
  styleUrls: ['./add-item-dialog.component.scss'],
})
export class AddItemDialogComponent implements OnInit {
  // stateControl = new FormControl('');
  // filteredStates!: Observable<string[]>;
  myForm = new FormGroup({
    product: new FormControl(''),
  });
  openDetailsPopup: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<AddItemDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    // this.filteredStates = this.stateControl.valueChanges.pipe(
    // 	startWith(''),
    // 	map(value => this._filter(value || '')),
    // );
  }

  ngOnInit(): void {
    console.log(1);
    console.log(this.myForm.controls.product.value);
  }

  private _filter(value: string): string[] {
    const filterValue = value;
    return this.data.allProd.Product_Name.filter((state) => state.includes(filterValue));
  }

  submit() {
    // if (this.myForm.invalid) {
    // 	return;
    // } else {
    // 	this.openDetailsPopup = true;
    // 	this.myForm.reset();
    // }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
