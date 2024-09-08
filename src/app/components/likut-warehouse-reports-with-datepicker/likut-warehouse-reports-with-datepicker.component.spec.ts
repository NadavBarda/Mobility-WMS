import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutWarehouseReportsWithDatepickerComponent } from './likut-warehouse-reports-with-datepicker.component';

describe('LikutWarehouseReportsWithDatepickerComponent', () => {
  let component: LikutWarehouseReportsWithDatepickerComponent;
  let fixture: ComponentFixture<LikutWarehouseReportsWithDatepickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutWarehouseReportsWithDatepickerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutWarehouseReportsWithDatepickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
