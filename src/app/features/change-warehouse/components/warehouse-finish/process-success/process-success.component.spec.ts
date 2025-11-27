import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessSuccessComponent } from './process-success.component';

describe('ProcessSuccessComponent', () => {
  let component: ProcessSuccessComponent;
  let fixture: ComponentFixture<ProcessSuccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcessSuccessComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProcessSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
