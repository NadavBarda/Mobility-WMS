import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientGroupSalesReportComponent } from './client-group-sales-report.component';

describe('ClientGroupSalesReportComponent', () => {
  let component: ClientGroupSalesReportComponent;
  let fixture: ComponentFixture<ClientGroupSalesReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClientGroupSalesReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientGroupSalesReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
