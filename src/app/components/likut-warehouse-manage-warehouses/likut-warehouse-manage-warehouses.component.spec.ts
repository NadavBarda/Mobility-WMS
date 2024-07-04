import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutWarehouseManageWarehousesComponent } from './likut-warehouse-manage-warehouses.component';

describe('LikutWarehouseManageWarehousesComponent', () => {
  let component: LikutWarehouseManageWarehousesComponent;
  let fixture: ComponentFixture<LikutWarehouseManageWarehousesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutWarehouseManageWarehousesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutWarehouseManageWarehousesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
