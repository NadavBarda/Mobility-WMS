import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewReceiptImageComponent } from './new-receipt-image.component';

describe('NewReceiptImageComponent', () => {
	let component: NewReceiptImageComponent;
	let fixture: ComponentFixture<NewReceiptImageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [NewReceiptImageComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(NewReceiptImageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
