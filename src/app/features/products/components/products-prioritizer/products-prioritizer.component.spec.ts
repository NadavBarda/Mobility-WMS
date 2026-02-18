import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductsPrioritizerComponent } from './products-prioritizer.component';

describe('ProductsPrioritizerComponent', () => {
  let component: ProductsPrioritizerComponent;
  let fixture: ComponentFixture<ProductsPrioritizerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductsPrioritizerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsPrioritizerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
