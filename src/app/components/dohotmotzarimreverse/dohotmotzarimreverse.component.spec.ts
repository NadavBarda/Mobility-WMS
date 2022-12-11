import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotmotzarimreverseComponent } from './dohotmotzarimreverse.component';

describe('DohotmotzarimreverseComponent', () => {
  let component: DohotmotzarimreverseComponent;
  let fixture: ComponentFixture<DohotmotzarimreverseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotmotzarimreverseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotmotzarimreverseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
