import { HttpClient } from '@angular/common/http';
import { DebugElement, ElementRef, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductsComponent } from '../components/products/products.component';
import { GetBackgroundDirective } from './get-background.directive';



describe('GetBackgroundDirective', () => {
  let app: ProductsComponent;
  let de: DebugElement;
  let fixture: ComponentFixture<ProductsComponent>;
  let httpClientSpy: jasmine.SpyObj<HttpClient>;


  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductsComponent],
      providers: [
        { provide: HttpClient, useValue: httpClientSpy },
        { provide: ElementRef, useValue: ElementRef},
        { provide: ViewChild, useValue: ViewChild},
        { provide: DebugElement, useValue: DebugElement},
        { provide: Router, useValue: Router},
        { provide: FormBuilder, useValue: FormBuilder}
      ]
    });

    fixture = TestBed.createComponent(ProductsComponent);
    app = fixture.componentInstance;
    de = fixture.debugElement;

  });

  it('should create an instance', () => {

    const directive = new GetBackgroundDirective(de);
    expect(directive).toBeTruthy();

  });

});
