import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeWarehouseClientComponent } from './change-warehouse-client.component';

describe('ChangeWarehouseClientComponent', () => {
  let component: ChangeWarehouseClientComponent;
  let fixture: ComponentFixture<ChangeWarehouseClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeWarehouseClientComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeWarehouseClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
