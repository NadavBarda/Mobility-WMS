import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KanbanDeleteAssignmentPopupComponent } from './kanban-delete-assignment-popup.component';

describe('KanbanDeleteAssignmentPopupComponent', () => {
	let component: KanbanDeleteAssignmentPopupComponent;
	let fixture: ComponentFixture<KanbanDeleteAssignmentPopupComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [KanbanDeleteAssignmentPopupComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(KanbanDeleteAssignmentPopupComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
