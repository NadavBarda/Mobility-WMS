import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientteudotComponent } from './clientteudot.component';

describe('ClientteudotComponent', () => {
  let component: ClientteudotComponent;
  let fixture: ComponentFixture<ClientteudotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClientteudotComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientteudotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
