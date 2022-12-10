import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientactivComponent } from './clientactiv.component';

describe('ClientactivComponent', () => {
  let component: ClientactivComponent;
  let fixture: ComponentFixture<ClientactivComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClientactivComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientactivComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
