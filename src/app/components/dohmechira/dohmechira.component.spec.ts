import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohmechiraComponent } from './dohmechira.component';

describe('DohmechiraComponent', () => {
  let component: DohmechiraComponent;
  let fixture: ComponentFixture<DohmechiraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohmechiraComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohmechiraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
