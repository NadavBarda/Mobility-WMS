import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotdinamicagentComponent } from './dohotdinamicagent.component';

describe('DohotdinamicagentComponent', () => {
  let component: DohotdinamicagentComponent;
  let fixture: ComponentFixture<DohotdinamicagentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotdinamicagentComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotdinamicagentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
