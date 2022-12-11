import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotteudoteachComponent } from './dohotteudoteach.component';

describe('DohotteudoteachComponent', () => {
  let component: DohotteudoteachComponent;
  let fixture: ComponentFixture<DohotteudoteachComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotteudoteachComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotteudoteachComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
