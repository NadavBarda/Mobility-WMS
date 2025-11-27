import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WarehouseFinishFormComponent } from './warehouse-finish-form.component';

describe('WarehouseFinishFormComponent', () => {
  let component: WarehouseFinishFormComponent;
  let fixture: ComponentFixture<WarehouseFinishFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WarehouseFinishFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WarehouseFinishFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
