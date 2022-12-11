import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Clientactiv2Component } from './clientactiv2.component';

describe('Clientactiv2Component', () => {
  let component: Clientactiv2Component;
  let fixture: ComponentFixture<Clientactiv2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Clientactiv2Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Clientactiv2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
