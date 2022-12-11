import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotlekohothovotComponent } from './dohotlekohothovot.component';

describe('DohotlekohothovotComponent', () => {
  let component: DohotlekohothovotComponent;
  let fixture: ComponentFixture<DohotlekohothovotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DohotlekohothovotComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DohotlekohothovotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
