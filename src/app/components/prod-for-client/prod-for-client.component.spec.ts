import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProdForClientComponent } from './prod-for-client.component';

describe('ProdForClientComponent', () => {
	let component: ProdForClientComponent;
	let fixture: ComponentFixture<ProdForClientComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProdForClientComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(ProdForClientComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
