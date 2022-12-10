import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotlekohotbydateComponent } from './dohotlekohotbydate.component';

describe('DohotlekohotbydateComponent', () => {
  let component: DohotlekohotbydateComponent;
  let fixture: ComponentFixture<DohotlekohotbydateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotlekohotbydateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotlekohotbydateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
