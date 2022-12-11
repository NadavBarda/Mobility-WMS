import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotComponent } from './dohot.component';

describe('DohotComponent', () => {
  let component: DohotComponent;
  let fixture: ComponentFixture<DohotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
