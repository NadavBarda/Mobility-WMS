import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/services/alert.service';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { UtilService } from 'src/app/services/util.service';

type Task = { agent: string; id: string; lineNum: number; clientName: string };

@Component({
	selector: 'app-kanban-assignment',
	templateUrl: './kanban-assignment.component.html',
	styleUrls: ['./kanban-assignment.component.scss'],
})
export class KanbanAssignmentComponent implements OnInit {
	constructor(
		public _ss: StoreService,
		private router: Router,
		private _fb: FormBuilder,
		public _text: TextService,
		private _util: UtilService,
		public _device: DeviceInfoService,
		private _snackbar: MatSnackBar,
		private _alerts: AlertService,
		private _dialog: MatDialog,
	) {}

	windowWidth = innerWidth;

	startingArray: Task[] = [
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf1' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf2' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf3' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf4' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf5' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf6' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf7' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf8' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf9' },
		{ agent: 'none', id: '', lineNum: 1, clientName: 'asdf10' },
	];

	agents: { name: string; tasks: Task[] }[] = [
		{ name: 'סוכן 1', tasks: [] },
		{ name: 'סוכן 2', tasks: [] },
		{ name: 'סוכן 3', tasks: [] },
		{ name: 'סוכן 4', tasks: [] },
		{ name: 'סוכן 5', tasks: [] },
		{ name: 'סוכן 6', tasks: [] },
		{ name: 'סוכן 7', tasks: [] },
	];

	form = this._fb.nonNullable.group(
		this.agents.reduce((prev, curr) => {
			prev[curr.name] = new FormControl<boolean>(Math.random() > 0.5);
			return prev;
		}, {}),
	);

	ngOnInit(): void {}

	navigateBack() {
		history.back();
	}

	drop(event: CdkDragDrop<Task[]>) {
		if (event.previousContainer === event.container) {
			moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
		} else {
			transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
		}

		this._snackbar.open('משימות עודכנו', 'הבנתי', { direction: 'rtl', duration: 3000 });
	}

	toggleOpenTaskPopup() {
		this._alerts.customAlert('משימה');
	}
}
