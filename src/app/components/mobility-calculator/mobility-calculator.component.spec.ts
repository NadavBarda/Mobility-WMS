import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilityCalculatorComponent } from './mobility-calculator.component';

describe('MobilityCalculatorComponent', () => {
  let component: MobilityCalculatorComponent;
  let fixture: ComponentFixture<MobilityCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobilityCalculatorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobilityCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
