import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapDistributionPopupComponent } from './map-distribution-popup.component';

describe('MapDistributionPopupComponent', () => {
  let component: MapDistributionPopupComponent;
  let fixture: ComponentFixture<MapDistributionPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MapDistributionPopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapDistributionPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
