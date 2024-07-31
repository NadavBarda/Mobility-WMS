import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminGoalsReportComponent } from './admin-goals-report.component';

describe('AdminGoalsReportComponent', () => {
  let component: AdminGoalsReportComponent;
  let fixture: ComponentFixture<AdminGoalsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminGoalsReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminGoalsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
