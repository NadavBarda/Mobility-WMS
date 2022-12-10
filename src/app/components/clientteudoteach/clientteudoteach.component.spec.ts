import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientteudoteachComponent } from './clientteudoteach.component';

describe('ClientteudoteachComponent', () => {
  let component: ClientteudoteachComponent;
  let fixture: ComponentFixture<ClientteudoteachComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientteudoteachComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientteudoteachComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
