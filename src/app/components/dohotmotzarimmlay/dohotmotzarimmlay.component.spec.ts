import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotmotzarimmlayComponent } from './dohotmotzarimmlay.component';

describe('DohotmotzarimmlayComponent', () => {
  let component: DohotmotzarimmlayComponent;
  let fixture: ComponentFixture<DohotmotzarimmlayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotmotzarimmlayComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotmotzarimmlayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
