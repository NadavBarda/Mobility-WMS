import { TestBed, ComponentFixture } from '@angular/core/testing';
import { DebugElement, Renderer2, Type } from '@angular/core';
import { FallbacksrcDirective } from './img-fallback.directive';
import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StoreService } from '../services/store.service';
import { ProductsComponent } from './../components/products/products.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { compress } from 'lz-string';
import { CustomerInformationGolSahar } from 'src/mocks';

describe('FallbacksrcDirective', () => {
  let de: DebugElement;
  let _ss: StoreService;
  let fixture: ComponentFixture<ProductsComponent>;

  let renderer2: Renderer2;

  beforeEach(async () => {
    localStorage.setItem(
      'CustomerInformation',
      compress(JSON.stringify(CustomerInformationGolSahar))
    );

    const storeServiceSpy = jasmine.createSpyObj<StoreService>('StoreService', [
      'CustomerInformation',
    ]);
    storeServiceSpy.CustomerInformation.and.returnValue(
      CustomerInformationGolSahar
    );

    await TestBed.configureTestingModule({
      declarations: [ProductsComponent],
      providers: [
        Renderer2,
        FormBuilder,
        StoreService,
        { provide: HttpClient, useClass: HttpClientTestingModule },
        { provide: Router, useClass: RouterTestingModule },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsComponent);

    de = fixture.debugElement;
    renderer2 = fixture.componentRef.injector.get<Renderer2>(Renderer2 as Type<Renderer2>);
  });

  xit('should create an instance', () => {
    const directive = new FallbacksrcDirective(_ss, renderer2, de);

    expect(directive).toBeTruthy();
  });
});
