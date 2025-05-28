import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTokefDialogComponent } from './edit-tokef-dialog.component';

describe('EditTokefDialogComponent', () => {
	let component: EditTokefDialogComponent;
	let fixture: ComponentFixture<EditTokefDialogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EditTokefDialogComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(EditTokefDialogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
