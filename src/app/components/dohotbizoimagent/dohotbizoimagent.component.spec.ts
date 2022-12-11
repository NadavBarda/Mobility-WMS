import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotbizoimagentComponent } from './dohotbizoimagent.component';

describe('DohotbizoimagentComponent', () => {
  let component: DohotbizoimagentComponent;
  let fixture: ComponentFixture<DohotbizoimagentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotbizoimagentComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotbizoimagentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
