import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeWarehouseComponent } from './change-warehouse.component';

describe('ChangeWarehouseComponent', () => {
  let component: ChangeWarehouseComponent;
  let fixture: ComponentFixture<ChangeWarehouseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChangeWarehouseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeWarehouseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
