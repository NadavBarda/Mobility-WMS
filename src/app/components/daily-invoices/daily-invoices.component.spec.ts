import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyInvoicesComponent } from './daily-invoices.component';

describe('DailyInvoicesComponent', () => {
  let component: DailyInvoicesComponent;
  let fixture: ComponentFixture<DailyInvoicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DailyInvoicesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyInvoicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
