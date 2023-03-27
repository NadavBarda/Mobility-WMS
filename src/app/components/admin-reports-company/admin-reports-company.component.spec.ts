import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminReportsCompanyComponent } from './admin-reports-company.component';

describe('AdminReportsCompanyComponent', () => {
  let component: AdminReportsCompanyComponent;
  let fixture: ComponentFixture<AdminReportsCompanyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminReportsCompanyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminReportsCompanyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
