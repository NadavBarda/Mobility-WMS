import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutBarcodeDefinitionsManagementComponent } from './likut-barcode-definitions-management.component';

describe('LikutBarcodeDefinitionsManagementComponent', () => {
  let component: LikutBarcodeDefinitionsManagementComponent;
  let fixture: ComponentFixture<LikutBarcodeDefinitionsManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutBarcodeDefinitionsManagementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutBarcodeDefinitionsManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
