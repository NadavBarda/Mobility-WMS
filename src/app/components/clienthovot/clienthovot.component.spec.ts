import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienthovotComponent } from './clienthovot.component';

describe('ClienthovotComponent', () => {
  let component: ClienthovotComponent;
  let fixture: ComponentFixture<ClienthovotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClienthovotComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienthovotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
