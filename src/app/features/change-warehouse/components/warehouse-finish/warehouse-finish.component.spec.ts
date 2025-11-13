import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WarehouseFinishComponent } from './warehouse-finish.component';

describe('WarehouseFinishComponent', () => {
  let component: WarehouseFinishComponent;
  let fixture: ComponentFixture<WarehouseFinishComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WarehouseFinishComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WarehouseFinishComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
