import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TruckDistributionDriversComponent } from './truck-distribution-drivers.component';

describe('TruckDistributionDriversComponent', () => {
  let component: TruckDistributionDriversComponent;
  let fixture: ComponentFixture<TruckDistributionDriversComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TruckDistributionDriversComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TruckDistributionDriversComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
