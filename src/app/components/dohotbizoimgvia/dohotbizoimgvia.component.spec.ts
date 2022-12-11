import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotbizoimgviaComponent } from './dohotbizoimgvia.component';

describe('DohotbizoimgviaComponent', () => {
  let component: DohotbizoimgviaComponent;
  let fixture: ComponentFixture<DohotbizoimgviaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotbizoimgviaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotbizoimgviaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
