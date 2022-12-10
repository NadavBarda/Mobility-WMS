import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MismachimComponent } from './mismachim.component';

describe('MismachimComponent', () => {
  let component: MismachimComponent;
  let fixture: ComponentFixture<MismachimComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MismachimComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MismachimComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
