import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WarehouseFinishHeaderComponent } from './warehouse-finish-header.component';

describe('WarehouseFinishHeaderComponent', () => {
  let component: WarehouseFinishHeaderComponent;
  let fixture: ComponentFixture<WarehouseFinishHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WarehouseFinishHeaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WarehouseFinishHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
