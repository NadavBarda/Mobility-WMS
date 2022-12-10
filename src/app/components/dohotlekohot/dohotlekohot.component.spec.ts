import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotlekohotComponent } from './dohotlekohot.component';

describe('DohotlekohotComponent', () => {
  let component: DohotlekohotComponent;
  let fixture: ComponentFixture<DohotlekohotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotlekohotComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotlekohotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
