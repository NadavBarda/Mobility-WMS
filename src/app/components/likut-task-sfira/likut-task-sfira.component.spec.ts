import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutTaskSfiraComponent } from './likut-task-sfira.component';

describe('LikutTaskSfiraComponent', () => {
	let component: LikutTaskSfiraComponent;
	let fixture: ComponentFixture<LikutTaskSfiraComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [LikutTaskSfiraComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(LikutTaskSfiraComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
