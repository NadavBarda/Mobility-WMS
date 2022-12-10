import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotbizoimComponent } from './dohotbizoim.component';

describe('DohotbizoimComponent', () => {
  let component: DohotbizoimComponent;
  let fixture: ComponentFixture<DohotbizoimComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotbizoimComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotbizoimComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
