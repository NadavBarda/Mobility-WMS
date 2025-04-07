import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeAgentPopupComponent } from './change-agent-popup.component';

describe('ChangeAgentPopupComponent', () => {
	let component: ChangeAgentPopupComponent;
	let fixture: ComponentFixture<ChangeAgentPopupComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChangeAgentPopupComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(ChangeAgentPopupComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
