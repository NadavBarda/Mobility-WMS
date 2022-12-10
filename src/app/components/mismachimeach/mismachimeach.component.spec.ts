import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MismachimeachComponent } from './mismachimeach.component';

describe('MismachimeachComponent', () => {
  let component: MismachimeachComponent;
  let fixture: ComponentFixture<MismachimeachComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MismachimeachComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MismachimeachComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
