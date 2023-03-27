import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminManageCompanyComponent } from './admin-manage-company.component';

describe('AdminManageCompanyComponent', () => {
  let component: AdminManageCompanyComponent;
  let fixture: ComponentFixture<AdminManageCompanyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminManageCompanyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminManageCompanyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
