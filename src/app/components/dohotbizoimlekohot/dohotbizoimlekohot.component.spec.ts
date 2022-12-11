import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotbizoimlekohotComponent } from './dohotbizoimlekohot.component';

describe('DohotbizoimlekohotComponent', () => {
  let component: DohotbizoimlekohotComponent;
  let fixture: ComponentFixture<DohotbizoimlekohotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotbizoimlekohotComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotbizoimlekohotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
