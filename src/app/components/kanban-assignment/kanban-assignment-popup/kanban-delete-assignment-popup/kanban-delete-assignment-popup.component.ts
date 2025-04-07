import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
	selector: 'app-kanban-delete-assignment-popup',
	templateUrl: './kanban-delete-assignment-popup.component.html',
	styleUrls: ['./kanban-delete-assignment-popup.component.scss'],
})
export class KanbanDeleteAssignmentPopupComponent {
	private fb = inject(FormBuilder);
	private dialogRef = inject(MatDialogRef<KanbanDeleteAssignmentPopupComponent>);

	form = this.fb.group({
		remark: ['', Validators.required],
	});

	constructor() {}

	deleteTask() {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}
		this.dialogRef.close(this.form.value);
	}
}
