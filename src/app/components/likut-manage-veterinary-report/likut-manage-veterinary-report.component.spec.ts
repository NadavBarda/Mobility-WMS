import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutManageVeterinaryReportComponent } from './likut-manage-veterinary-report.component';

describe('LikutManageVeterinaryReportComponent', () => {
	let component: LikutManageVeterinaryReportComponent;
	let fixture: ComponentFixture<LikutManageVeterinaryReportComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [LikutManageVeterinaryReportComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(LikutManageVeterinaryReportComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
