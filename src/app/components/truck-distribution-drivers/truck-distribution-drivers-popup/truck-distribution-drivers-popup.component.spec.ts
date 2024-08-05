import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TruckDistributionDriversPopupComponent } from './truck-distribution-drivers-popup.component';

describe('TruckDistributionDriversPopupComponent', () => {
  let component: TruckDistributionDriversPopupComponent;
  let fixture: ComponentFixture<TruckDistributionDriversPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TruckDistributionDriversPopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TruckDistributionDriversPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
