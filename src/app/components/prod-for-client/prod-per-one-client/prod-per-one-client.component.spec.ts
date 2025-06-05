import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProdPerOneClientComponent } from './prod-per-one-client.component';

describe('ProdPerOneClientComponent', () => {
	let component: ProdPerOneClientComponent;
	let fixture: ComponentFixture<ProdPerOneClientComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProdPerOneClientComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(ProdPerOneClientComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
