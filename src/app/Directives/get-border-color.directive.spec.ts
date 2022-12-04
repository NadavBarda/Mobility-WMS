import { HttpClient, HttpHandler } from '@angular/common/http';
import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsComponent } from '../components/products/products.component';
import { StoreService } from '../services/store.service';
import { GetBorderColorDirective } from './get-border-color.directive';

describe('GetBorderColorDirective', () => {
  let app: ProductsComponent;
  let _ss:StoreService;
  let de: DebugElement;
  let fixture: ComponentFixture<ProductsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductsComponent,StoreService,HttpClient,HttpHandler]
    });

    fixture = TestBed.createComponent(ProductsComponent);
    app = fixture.componentInstance;
    de = fixture.debugElement;
    _ss = TestBed.inject(StoreService)

  });
  it('should create an instance', () => {
    const directive = new GetBorderColorDirective(de,_ss);
    expect(directive).toBeTruthy();
  });
});
