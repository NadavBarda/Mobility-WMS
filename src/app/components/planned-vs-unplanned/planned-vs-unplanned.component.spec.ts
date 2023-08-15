import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlannedVsUnplannedComponent } from './planned-vs-unplanned.component';

describe('PlannedVsUnplannedComponent', () => {
  let component: PlannedVsUnplannedComponent;
  let fixture: ComponentFixture<PlannedVsUnplannedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PlannedVsUnplannedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlannedVsUnplannedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
