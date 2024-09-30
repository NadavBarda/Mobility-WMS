import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotBizoimSalesComponent } from './dohot-bizoim-sales.component';

describe('DohotBizoimSalesComponent', () => {
  let component: DohotBizoimSalesComponent;
  let fixture: ComponentFixture<DohotBizoimSalesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DohotBizoimSalesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DohotBizoimSalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
