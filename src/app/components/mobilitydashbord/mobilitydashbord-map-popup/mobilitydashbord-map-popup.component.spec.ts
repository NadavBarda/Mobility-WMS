import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilitydashbordMapPopupComponent } from './mobilitydashbord-map-popup.component';

describe('MobilitydashbordMapPopupComponent', () => {
	let component: MobilitydashbordMapPopupComponent;
	let fixture: ComponentFixture<MobilitydashbordMapPopupComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MobilitydashbordMapPopupComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(MobilitydashbordMapPopupComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
