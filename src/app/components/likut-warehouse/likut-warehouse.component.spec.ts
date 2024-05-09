import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutWarehouseComponent } from './likut-warehouse.component';

describe('LikutWarehouseComponent', () => {
  let component: LikutWarehouseComponent;
  let fixture: ComponentFixture<LikutWarehouseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutWarehouseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutWarehouseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
