import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportDashboardItemComponent } from './report-dashboard-item.component';

describe('ReportDashboardItemComponent', () => {
  let component: ReportDashboardItemComponent;
  let fixture: ComponentFixture<ReportDashboardItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportDashboardItemComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportDashboardItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
