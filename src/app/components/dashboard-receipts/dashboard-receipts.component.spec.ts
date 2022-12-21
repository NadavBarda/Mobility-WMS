import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardReceiptsComponent } from './dashboard-receipts.component';

describe('DashboardReceiptsComponent', () => {
  let component: DashboardReceiptsComponent;
  let fixture: ComponentFixture<DashboardReceiptsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DashboardReceiptsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardReceiptsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
