import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotmotzarimComponent } from './dohotmotzarim.component';

describe('DohotmotzarimComponent', () => {
  let component: DohotmotzarimComponent;
  let fixture: ComponentFixture<DohotmotzarimComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotmotzarimComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotmotzarimComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
