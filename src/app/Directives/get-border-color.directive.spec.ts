import { HttpClient, HttpHandler } from '@angular/common/http';
import { DebugElement, Renderer2, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsComponent } from '../components/products/products.component';
import { StoreService } from '../services/store.service';
import { GetBorderColorDirective } from './get-border-color.directive';
import { compress } from 'lz-string';
import { CustomerInformationGolSahar } from 'src/mocks';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('GetBorderColorDirective', () => {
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

  it('should create an instance', () => {
    const directive = new GetBorderColorDirective(de, _ss);
    expect(directive).toBeTruthy();
  });
});
