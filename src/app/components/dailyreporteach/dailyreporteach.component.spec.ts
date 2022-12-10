import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyreporteachComponent } from './dailyreporteach.component';

describe('DailyreporteachComponent', () => {
  let component: DailyreporteachComponent;
  let fixture: ComponentFixture<DailyreporteachComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DailyreporteachComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DailyreporteachComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
