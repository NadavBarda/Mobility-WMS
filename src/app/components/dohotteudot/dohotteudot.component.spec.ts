import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotteudotComponent } from './dohotteudot.component';

describe('DohotteudotComponent', () => {
  let component: DohotteudotComponent;
  let fixture: ComponentFixture<DohotteudotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotteudotComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotteudotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
