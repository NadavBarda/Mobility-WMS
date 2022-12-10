import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeudaComponent } from './teuda.component';

describe('TeudaComponent', () => {
  let component: TeudaComponent;
  let fixture: ComponentFixture<TeudaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TeudaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TeudaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
