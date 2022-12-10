import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { compress } from 'lz-string';
import { StoreService } from 'src/app/services/store.service';
import { CustomerInformationGolSahar } from 'src/mocks';

import { MenuButtonComponent } from './menu-button.component';

describe('MenuButtonComponent', () => {
  let component: MenuButtonComponent;
  let fixture: ComponentFixture<MenuButtonComponent>;
  let localStore;

  beforeEach(async () => {
    localStore = {};

    spyOn(window.localStorage, 'getItem').and.callFake((key) => {
      return key in localStore ? localStore[key] : null
    });
    spyOn(window.localStorage, 'setItem').and.callFake(
      (key, value) => (localStore[key] = value + '')
    );
    spyOn(window.localStorage, 'clear').and.callFake(() => (localStore = {}));

    localStorage['CustomerInformation'] = compress(JSON.stringify(CustomerInformationGolSahar));

    const storeServiceSpy = jasmine.createSpyObj<StoreService>('StoreService', ['CustomerInformation']);
    storeServiceSpy.CustomerInformation.and.returnValue(CustomerInformationGolSahar);


    await TestBed.configureTestingModule({
      declarations: [MenuButtonComponent],
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [{ provide: StoreService, usevalue: storeServiceSpy }]
    }).compileComponents();


    fixture = TestBed.createComponent(MenuButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();



  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have access to customerinformation', () => {
    expect(component._ss.CustomerInformation).toBeTruthy();
  });


  //


});


