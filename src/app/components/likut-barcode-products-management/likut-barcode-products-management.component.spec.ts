import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutBarcodeProductsManagementComponent } from './likut-barcode-products-management.component';

describe('LikutBarcodeProductsManagementComponent', () => {
  let component: LikutBarcodeProductsManagementComponent;
  let fixture: ComponentFixture<LikutBarcodeProductsManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutBarcodeProductsManagementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutBarcodeProductsManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
