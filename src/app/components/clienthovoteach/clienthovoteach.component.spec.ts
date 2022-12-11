import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienthovoteachComponent } from './clienthovoteach.component';

describe('ClienthovoteachComponent', () => {
  let component: ClienthovoteachComponent;
  let fixture: ComponentFixture<ClienthovoteachComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClienthovoteachComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienthovoteachComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
