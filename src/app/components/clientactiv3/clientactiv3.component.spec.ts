import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Clientactiv3Component } from './clientactiv3.component';

describe('Clientactiv3Component', () => {
  let component: Clientactiv3Component;
  let fixture: ComponentFixture<Clientactiv3Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Clientactiv3Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Clientactiv3Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
