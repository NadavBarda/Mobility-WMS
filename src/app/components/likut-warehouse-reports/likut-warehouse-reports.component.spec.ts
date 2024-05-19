import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutWarehouseReportsComponent } from './likut-warehouse-reports.component';

describe('LikutWarehouseReportsComponent', () => {
  let component: LikutWarehouseReportsComponent;
  let fixture: ComponentFixture<LikutWarehouseReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutWarehouseReportsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutWarehouseReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
