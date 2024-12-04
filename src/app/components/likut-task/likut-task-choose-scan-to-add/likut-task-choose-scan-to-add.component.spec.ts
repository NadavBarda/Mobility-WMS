import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutTaskChooseScanToAddComponent } from './likut-task-choose-scan-to-add.component';

describe('LikutTaskChooseScanToAddComponent', () => {
	let component: LikutTaskChooseScanToAddComponent;
	let fixture: ComponentFixture<LikutTaskChooseScanToAddComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [LikutTaskChooseScanToAddComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(LikutTaskChooseScanToAddComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
